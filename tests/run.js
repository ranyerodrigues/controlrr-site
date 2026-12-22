// Testes do site da ControlRR. Sobe um servidor local com a pasta site/,
// abre as páginas no Chromium e reprova (exit 1) se algo sair do esperado.
// Capturas de tela ficam em test-results/ para conferência visual.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const SITE = path.join(__dirname, '..', 'site');
const OUT = path.join(__dirname, '..', 'test-results');
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain' };

const server = http.createServer((req, res) => {
  let f = path.join(SITE, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(SITE)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});

const falhas = [];
const avisos = [];
function confere(ok, msg) { console.log((ok ? 'OK    ' : 'FALHOU') + '  ' + msg); if (!ok) falhas.push(msg); }

(async () => {
  await new Promise(r => server.listen(0, r));
  const BASE = 'http://localhost:' + server.address().port;
  const CSP = fs.readFileSync(path.join(SITE, '_headers'), 'utf8').match(/Content-Security-Policy: (.*)/)[1].replace(' upgrade-insecure-requests', '');
  const b = await chromium.launch();

  // 1. Segurança e erros em todas as páginas (CSP aplicada como no Netlify)
  for (const page of ['index.html', 'privacidade.html', '404.html', 'obras.html']) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    const csp = [], errs = [], ext = [];
    await p.route('**/*', async r => {
      const u = r.request().url();
      if (!u.startsWith(BASE)) { ext.push(u); return r.abort(); }
      const resp = await r.fetch();
      await r.fulfill({ response: resp, headers: { ...resp.headers(), 'content-security-policy': CSP } });
    });
    p.on('console', m => { if (/Content Security Policy|Refused/.test(m.text())) csp.push(m.text().slice(0, 160)); });
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE + '/' + page); await p.waitForTimeout(1200);
    if (page === 'index.html') {
      const fonts = await p.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/"/g, '')); });
      confere(fonts.includes('Manrope') && fonts.includes('Inter'), 'fontes Manrope e Inter carregadas');
      const robots = await p.evaluate(() => (document.querySelector('meta[name=robots]') || {}).content || '');
      if (/noindex/.test(robots)) avisos.push('O site está com noindex: o Google não vai indexar até isso ser retirado.');
    }
    confere(errs.length === 0, page + ': sem erros de JavaScript' + (errs.length ? ' (' + errs[0] + ')' : ''));
    confere(csp.length === 0, page + ': sem bloqueios da política de segurança' + (csp.length ? ' (' + csp[0] + ')' : ''));
    confere(ext.length === 0, page + ': nenhuma chamada para sites externos' + (ext.length ? ' (' + ext[0] + ')' : ''));
    await ctx.close();
  }

  // 2. A página antiga do simulador leva para o seu mínimo
  const sim = fs.readFileSync(path.join(SITE, 'simulador.html'), 'utf8');
  confere(/url=index\.html#minimo/.test(sim), 'simulador.html antigo redireciona para o seu mínimo');

  // 3. Página inicial: blocos na ordem
  const q = await b.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 1000 } });
  await q.goto(BASE + '/index.html'); await q.waitForTimeout(800);
  confere(await q.evaluate(() => !document.querySelector('#conta, a[href="#conta"]')), 'início: sem a conta em 5 passos e sem links para ela');
  // seu mínimo: três perguntas, uma resposta (16.000 ÷ 41% = 39.024)
  const mn = k => q.evaluate(k => document.querySelector('#minimo [data-mn="' + k + '"]').textContent.trim(), k);
  const waCfg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'config', 'contato.json'), 'utf8')).whatsapp;
  confere((await mn('pe')) === 'R$ 39.024' && (await mn('st')) === 'Você está R$ 10.976 acima do mínimo.' && (await mn('co')) === 'R$ 59', 'mínimo: exemplo dá R$ 39.024 e R$ 10.976 acima (16.000 ÷ 41%)');
  await q.fill('#minimo [data-mn="v"]', '30000');
  confere((await mn('st')) === 'Faltam R$ 9.024 por mês: hoje o mês fecha no prejuízo.', 'mínimo: vendendo R$ 30.000 faltam R$ 9.024');
  await q.locator('#minimo [data-mn="c"]').fill('70');
  confere((await mn('pe')) === 'R$ 53.333' && (await mn('co')) === 'R$ 70', 'mínimo: com R$ 70 de cada R$ 100, o mínimo vira R$ 53.333 (16.000 ÷ 30%)');
  const mnWa = await q.evaluate(() => decodeURIComponent(document.querySelector('#minimo [data-mn="wa"]').href));
  confere(waCfg ? (mnWa.indexOf('wa.me/' + waCfg) > 0 && /Vendo por mês: R\$ 30\.000/.test(mnWa) && /Meu mínimo deu R\$ 53\.333/.test(mnWa)) : /#contato$/.test(mnWa), 'mínimo: botão leva os números para o WhatsApp (ou ao contato, sem número configurado)');
  const mnLinks = await q.evaluate(() => ['header a[href="#minimo"]', '#topo a[href="#minimo"]', 'footer a[href="#minimo"]'].map(x => !!document.querySelector(x)).join());
  confere(mnLinks === 'true,true,true', 'mínimo: menu, botão do topo e rodapé levam até ele');
  // entregas em abas: uma aberta por vez, troca por clique e pelas setas do teclado
  const ab0 = await q.evaluate(() => [...document.querySelectorAll('#entregas [role="tabpanel"]')].map(p => p.hidden ? 0 : 1).join(''));
  await q.click('#tb-3');
  const ab1 = await q.evaluate(() => [...document.querySelectorAll('#entregas [role="tabpanel"]')].map(p => p.hidden ? 0 : 1).join('') + document.querySelector('#tb-3').getAttribute('aria-selected'));
  await q.keyboard.press('ArrowRight');
  const ab2 = await q.evaluate(() => document.activeElement.id + (document.getElementById('en-1').hidden ? '' : ':1'));
  confere(ab0 === '100' && ab1 === '001true' && ab2 === 'tb-1:1', 'entregas: três exemplos, um aberto por vez, funcionam pelo teclado (' + ab0 + ' ' + ab1 + ' ' + ab2 + ')');
  const nomes = await q.evaluate(() => [...document.querySelectorAll('#entregas .wg h3')].map(h => h.textContent));
  const itens = await q.evaluate(() => [...document.querySelectorAll('#servicos .sv-l li')].map(l => l.textContent.toLowerCase()).join('|'));
  confere(nomes.length === 3 && nomes.every(n => itens.indexOf(n.toLowerCase()) >= 0), 'entregas: cada exemplo tem o nome de um item dos serviços (' + nomes.join(' / ') + ')');
  const topo = await q.evaluate(() => ({ rel: document.querySelector('#topo .tp-rel').innerText, orbs: document.querySelectorAll('.orbs, .ob').length, bot: document.querySelectorAll('#problema button').length }));
  confere(/R\$ 50\.000/.test(topo.rel) && /R\$ 4\.500/.test(topo.rel) && /R\$ 39\.024/.test(topo.rel) && /R\$ 2\.100/.test(topo.rel) && topo.orbs === 0, 'topo: relatório de exemplo com os números da conta e sem esferas decorativas');
  const escv = await q.evaluate(() => [...document.querySelectorAll('#problema .esc-v')].map(v => v.firstChild.textContent.trim()));
  confere(escv.join('|') === 'R$ 50.000|R$ 45.500|R$ 20.500|R$ 39 mil|R$ 4.500' && 50000 - 45500 === 4500 && 20500 - 16000 === 4500 && topo.bot === 0, 'problema: escada estática com os números da conta (50.000 − 45.500 = 4.500)');
  const cores = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8').match(/#[0-9A-Fa-f]{6}\b/g).map(c => c.toUpperCase());
  const PALETA = ['#F2F5F3', '#FFFFFF', '#083B2A', '#0C7A4C', '#1DA86A', '#7FBF9C', '#C8EDD7', '#E8F7EE', '#E8573A', '#C98A12', '#101914', '#5B6760', '#DDE4E0', '#FCE9E4', '#FAF0DC', '#B23E22', '#8A5A00', '#BFC9C4'];
  const fora = [...new Set(cores.filter(c => PALETA.indexOf(c) < 0))];
  confere(fora.length === 0, 'visual: só cores da paleta e das derivadas documentadas (' + (fora.join(' ') || 'nenhuma fora') + ')');
  const sv = await q.evaluate(() => [...document.querySelectorAll('#servicos .sv-c')].map(c => c.querySelector('h3').textContent + ':' + c.querySelectorAll('.sv-l li').length).join('|'));
  confere(sv === 'Gestão e estruturação de custos:5|Formação de preços e rentabilidade:5', 'serviços: custos (principal, 5 itens) e preços (5 itens, sem análise de mark-up desde 20/12) (' + sv + ')');
  const semForm = await q.evaluate(() => [document.querySelectorAll('form').length, /1 dia útil|custa caro não gerenciar/.test(document.body.innerText), !!document.querySelector('#contato a[href^="https://www.instagram.com/controlrr.consultoria"]')]);
  confere(semForm[0] === 0 && !semForm[1] && semForm[2], 'contato: sem formulário, com Instagram; sem "1 dia útil" e sem o slogan antigo');
  const links = await q.evaluate(() => [...document.querySelectorAll('a[href="#simulador"], a[href="simulador.html"]')].length);
  confere(links === 0, 'início: nenhum link aponta para um simulador que não está mais na página');
  const secoes = await q.evaluate(() => [...document.querySelectorAll('section')].map(x => x.id).join(','));
  confere(secoes === 'topo,problema,minimo,servicos,entregas,como,sobre,contato', 'início: blocos na ordem do guia (' + secoes + ')');
  const degraus = await q.evaluate(() => document.querySelectorAll('#problema .pb-esc li').length);
  confere(degraus === 5, 'início: escada com 5 degraus no bloco do problema');
  await q.screenshot({ path: path.join(OUT, 'computador.png'), fullPage: true });
  await q.close();

  // 3b. Endereço do GitHub Pages (/controlrr-site/): links relativos, segurança por <meta> e contato que não falha calado
  for (const pg of ['index.html', 'privacidade.html', '404.html', 'obras.html']) {
    const h = fs.readFileSync(path.join(SITE, pg), 'utf8');
    confere(!/href="\/"/.test(h) && !/action="\//.test(h), pg + ': links e formulário relativos (funcionam dentro de /controlrr-site/)');
    confere(/<meta http-equiv="Content-Security-Policy" content="[^"]*script-src 'self'/.test(h), pg + ': política de segurança também por <meta> (o GitHub Pages ignora o _headers)');
  }
  const a11y = await b.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
  await a11y.goto(BASE + '/index.html');
  const est = await a11y.evaluate(() => ({ skip: (document.querySelector('a.skip') || {}).getAttribute && document.querySelector('a.skip').getAttribute('href'), main: !!document.querySelector('main#conteudo #topo'), meio: !!document.querySelector('.cta-meio a[href="#contato"]'), ig: !!document.querySelector('footer a[href^="https://www.instagram.com/controlrr.consultoria"]'), agendar: [...document.querySelectorAll('a')].filter(a => !a.hidden && /Agendar/.test(a.textContent)).length }));
  confere(est.skip === '#conteudo' && est.main, 'acessibilidade: "Pular para o conteúdo" leva ao <main>');
  confere(est.meio, 'início: chamada para conversa no meio da página, depois das entregas');
  confere(est.ig, 'rodapé: Instagram é um link');
  confere(est.agendar === 0, 'contato: sem agenda configurada, nenhum botão promete "Agendar" (' + est.agendar + ')');
  await a11y.close();
  const gh = await b.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
  await gh.route('https://teste.github.io/**', async r => { const resp = await gh.request.fetch(BASE + new URL(r.request().url()).pathname.replace('/controlrr-site', '')); await r.fulfill({ response: resp }); });
  const ghp = await gh.newPage();
  await ghp.goto('https://teste.github.io/controlrr-site/index.html');
  const WA = String(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'config', 'contato.json'), 'utf8')).whatsapp || '').replace(/\D/g, '');
  if (WA) {
    const wa = await ghp.evaluate(() => [document.getElementById('c-wa'), document.getElementById('f-wa')].map((e, i) => e && (i === 1 || !e.hidden) && e.href).join('|'));
    confere(wa.split('|').every(h => h && h.indexOf('https://wa.me/' + WA) === 0), 'contato: botão de WhatsApp visível e os dois apontando para o número configurado');
  }
  await gh.close();

  // 4. Celular: nada vaza para os lados
  for (const pg of ['index.html']) for (const w of [375, 390]) {
    const m = await b.newPage({ reducedMotion: 'reduce', viewport: { width: w, height: 844 } });
    await m.goto(BASE + '/' + pg); await m.waitForTimeout(800);
    const sw = await m.evaluate(() => document.documentElement.scrollWidth);
    confere(sw <= w, pg + ' no celular ' + w + ' px: sem rolagem lateral (largura ' + sw + ')');
    if (w === 390) {
      const hh = await m.evaluate(() => Math.round(document.querySelector('header').getBoundingClientRect().height));
      confere(hh <= 100, pg + ' no celular: cabeçalho compacto, um só botão de agendar na tela (' + hh + ' px)');
    }
    if (w === 390) await m.screenshot({ path: path.join(OUT, 'celular-' + pg.replace('.html', '') + '.png'), fullPage: true });
    await m.close();
  }

  // 4b. Previsto x realizado: desvios e limite de aviso
  const ek = await b.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
  await ek.goto(BASE + '/index.html'); await ek.click('#tb-3');
  const pr = async () => ek.evaluate(() => [...document.querySelectorAll('#pr [data-pr="r"]')].map(r => r.classList.contains('no') ? 'no' : r.classList.contains('ok') ? 'ok' : 'at').join(',') + '#' + document.querySelector('#pr [data-pr="al"]').textContent);
  const pr0 = await pr();
  const soma = await ek.evaluate(() => [...document.querySelectorAll('#pr [data-pr="r"]')].reduce((a, r) => [a[0] + +r.dataset.p, a[1] + +r.dataset.r], [0, 0]).join('|'));
  confere(soma === '43250|45500' && pr0 === 'no,ok,no,ok,ok,no#3 contas passaram do limite: R$ 2.250 acima do previsto.', 'previsto x realizado: R$ 43.250 x R$ 45.500 (= 29.500 + 16.000); 3 contas acima de 5% (' + pr0 + ')');
  await ek.locator('#pr [data-pr="lim"]').fill('10');
  const pr1 = await pr();
  confere(pr1 === 'at,ok,no,ok,ok,no#2 contas passaram do limite: R$ 750 acima do previsto.', 'previsto x realizado: limite de 10% deixa cartão e contas (' + pr1 + ')');
  await ek.locator('#pr [data-pr="lim"]').fill('30');
  const pr2 = await pr();
  confere(/Nenhuma conta/.test(pr2), 'previsto x realizado: limite de 30% não avisa nada');
  await ek.close();

  // 4c. Custo e preço em etiquetas: os produtos somam o resultado do exemplo
  const cp = await b.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
  await cp.goto(BASE + '/index.html'); await cp.click('#tb-2');
  const etLe = () => cp.evaluate(() => [...document.querySelectorAll('#et [data-et="t"]')].map(t => (t.classList.contains('no') ? 'no|' : 'ok|') + t.querySelector('[data-et="r"]').textContent + '|' + t.querySelector('[data-et="m"]').textContent).join(';') + '#' + document.querySelector('[data-et="tot"]').textContent);
  const et0 = await etLe();
  confere(et0 === 'ok|Sobra R$ 15 por venda|R$ 15 de cada R$ 100;no|Perde R$ 16,80 por venda|−R$ 21 de cada R$ 100;ok|Sobra R$ 36 por venda|R$ 18 de cada R$ 100#No mês: R$ 3.000 − R$ 2.100 + R$ 3.600 = R$ 4.500 de lucro.' && await cp.evaluate(() => /transborda R\$ 16,80/.test(document.querySelector('#et .no svg').textContent)), 'custo e preço: três potes; A sobra R$ 15, B transborda R$ 16,80, C sobra R$ 36; no mês R$ 4.500 (' + et0 + ')');
  await cp.locator('#et [data-et="pb"]').fill('108');
  const et1 = await etLe();
  await cp.locator('#et [data-et="pb"]').fill('109');
  const et2 = await etLe();
  // 108 × 0,59 − 64 = −0,28; 109 × 0,59 − 64 = 0,31 (mínimo 64 ÷ 0,59 = 108,47)
  confere(/;no\|Perde R\$ 0,28 por venda/.test(et1) && /;ok\|Sobra R\$ 0,31 por venda\|R\$ 0 de cada R\$ 100;/.test(et2) && /= R\$ 6\.639 de lucro\.$/.test(et2), 'custo e preço: a promoção do B a R$ 108 ainda perde; a R$ 109 já sobra (mínimo R$ 108,47)');
  // Formação do preço: 44 ÷ (1 − 0,32 − 0,09 − 0,15) = 100; desconto de 10% com 20% a mais de unidades lucra R$ 304 a menos
  await cp.click('#tb-1');
  const fpLe = () => cp.evaluate(() => ['c', 'es', 'im', 'lu', 'p'].map(k => document.querySelector('#fp [data-fp="' + k + '"]').textContent).join('|'));
  const fp0 = await fpLe();
  confere(fp0 === 'R$ 44|R$ 32|R$ 9|R$ 15|R$ 100', 'preço para a meta: 44 + 32 + 9 + 15 = R$ 100 (' + fp0 + ')');
  await cp.locator('#fp [data-fp="meta"]').fill('0');
  const fp1 = await fpLe();
  confere(/\|R\$ 74,58$/.test(fp1), 'preço para a meta: sem lucro, o mínimo é R$ 74,58 (' + fp1 + ')');
  const fdLe = () => cp.evaluate(() => ['p', 'q', 'rec', 'mc', 'lu'].map(k => document.querySelector('#fd [data-fd="' + k + '"]').textContent).join('|') + '#' + document.querySelector('#fd [data-fd="vd"]').textContent);
  const fd0 = await fdLe();
  // 90 × 0,91 − 44 = 37,90; 240 × 37,90 − 6.400 = 2.696; empate 200 × 47 ÷ 37,90 = 248,02 → 249
  confere(fd0 === 'R$ 90|240|R$ 21.600|R$ 37,90|R$ 2.696#Vendeu 40 unidades a mais, faturou R$ 1.600 a mais e lucrou R$ 304 a menos. Para empatar, precisaria vender 249 unidades (49 a mais).', 'desconto fora do plano: fatura R$ 1.600 a mais e lucra R$ 304 a menos (' + fd0 + ')');
  await cp.locator('#fd [data-fd="v"]').fill('30');
  const fd1 = await fdLe();
  confere(/lucrou R\$ 454 a mais\. Aqui o volume compensou/.test(fd1), 'desconto fora do plano: com 30% a mais de unidades, o volume compensa (' + fd1 + ')');
  await cp.close();

  // 5. Efeitos de rolagem: rodam com movimento e ficam desligados para quem pediu menos movimento
  const fxp = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await fxp.goto(BASE + '/index.html'); await fxp.waitForTimeout(300);
  // v71: as seções entram ao rolar, mas o conteúdo precisa ficar 100% visível quando chega na tela
  const op = async sel => { await fxp.locator(sel).first().scrollIntoViewIfNeeded(); await fxp.waitForTimeout(1500); return fxp.evaluate(s => { let e = document.querySelector(s), o = 1; while (e) { o *= +getComputedStyle(e).opacity; e = e.parentElement; } return o; }, sel); };
  const fxOn = await fxp.evaluate(() => document.documentElement.classList.contains('fx'));
  const vis = [await op('#en-1'), await op('#como h2'), await op('#como li'), await op('#contato h2')];
  confere(fxOn && vis.every(v => v === 1), 'efeitos: seções ficam visíveis ao chegar na tela (' + vis.join(',') + ')');
  const imersivo = await fxp.evaluate(() => [!!window.Lenis, document.querySelectorAll('h1 .wd').length, document.querySelector('h1').textContent.replace(/\s+/g, ' ').trim()]);
  confere(!imersivo[0] && imersivo[1] === 0 && imersivo[2] === 'Eu faço a conta do seu negócio.', 'efeitos: sem rolagem forçada nem título por palavra');
  await fxp.close();
  // 6. v72: link do Instagram abre a aba certa, mostra o guia e leva a origem ao WhatsApp; sem origem, nada aparece
  const ig = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await ig.goto(BASE + '/index.html?aba=pote&origem=ig&utm_content=reel-pote'); await ig.waitForTimeout(800);
  const igr = await ig.evaluate(() => [!document.getElementById('imersao').hidden, document.getElementById('tb-2').getAttribute('aria-selected'), decodeURIComponent(document.getElementById('c-wa').href).endsWith('[Origem: ig/reel-pote]')]);
  await ig.goto(BASE + '/index.html'); await ig.waitForTimeout(300);
  const igl = await ig.evaluate(() => [document.getElementById('imersao').hidden, decodeURIComponent(document.getElementById('c-wa').href).includes('Origem')]);
  confere(igr[0] && igr[1] === 'true' && igr[2] && igl[0] && !igl[1], 'links do Instagram: abrem a aba, mostram o guia e marcam a origem só quando vêm do link (' + igr + '|' + igl + ')');
  await ig.setViewportSize({ width: 390, height: 844 }); await ig.click('#hd-mob-btn');
  const mo = await ig.evaluate(() => [!document.getElementById('hd-mob').hidden, document.getElementById('hd-mob-btn').getAttribute('aria-expanded')]);
  await ig.click('#hd-mob a[href="#sobre"]');
  confere(mo[0] && mo[1] === 'true' && await ig.evaluate(() => document.getElementById('hd-mob').hidden), 'menu do celular abre e fecha ao escolher uma seção');
  await ig.close();
  const rm = await b.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
  await rm.goto(BASE + '/index.html'); await rm.waitForTimeout(300);
  confere(!(await rm.evaluate(() => document.documentElement.classList.contains('fx') || document.querySelectorAll('.wd').length > 0 || document.documentElement.classList.contains('lenis'))), 'efeitos: desligados para quem pediu menos movimento');
  await rm.close();

  await b.close(); server.close();
  avisos.forEach(a => console.log('AVISO   ' + a));
  console.log(falhas.length ? '\n' + falhas.length + ' teste(s) falharam.' : '\nTodos os testes passaram.');
  process.exit(falhas.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
