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
  for (const page of ['index.html', 'privacidade.html', 'obrigado.html', '404.html']) {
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

  // 2. A página antiga do simulador leva para a conta da página inicial
  const sim = fs.readFileSync(path.join(SITE, 'simulador.html'), 'utf8');
  confere(/url=index\.html#conta/.test(sim), 'simulador.html antigo redireciona para a conta da página inicial');

  // 3. Página inicial: blocos na ordem e a conta em 5 passos fecha
  const q = await b.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 1000 } });
  await q.goto(BASE + '/index.html'); await q.waitForTimeout(800);
  // conta interativa: valores do exemplo, conferidos à mão
  const o = async k => q.evaluate(k => { const el = document.querySelector('#conta [data-o="' + k + '"]'); return el ? el.innerText.replace(/\s+/g, ' ').trim() : ''; }, k);
  confere((await o('cv')).startsWith('R$ 29.500') && (await o('mg')) === 'R$ 20.500 · 41%' && (await o('fx')).startsWith('R$ 16.000'), 'conta: custos variáveis R$ 29.500, margem R$ 20.500 (41%), fixos R$ 16.000');
  confere((await o('pe')) === 'R$ 39.024' && (await o('res')).startsWith('R$ 4.500') && /10\.976 acima/.test(await o('cmp')), 'conta: equilíbrio R$ 39.024 (16.000 ÷ 41%), resultado R$ 4.500, R$ 10.976 acima do mínimo');
  confere(/R\$ 32\.000, R\$ 7\.024/.test(await o('err')), 'conta: erro comum (16.000 ÷ 50% = R$ 32.000) bate');
  const c100 = await q.evaluate(() => ['b1', 'b2', 'b3'].map(k => parseFloat(document.querySelector('#conta [data-o="' + k + '"]').style.width)));
  confere(c100.join() === '59,32,9', 'conta: a cada R$ 100, R$ 59 + R$ 32 + R$ 9 = R$ 100');
  await q.fill('#conta [data-k="fat"]', '30000'); await q.waitForTimeout(100);
  confere((await o('res')).startsWith('−R$ 3.700') && /abaixo do mínimo/.test(await o('cmp')), 'conta: com R$ 30.000 de faturamento o resultado vira −R$ 3.700 (30.000 × 41% − 16.000)');
  await q.fill('#conta [data-k="v2"]', '60'); await q.waitForTimeout(100);
  confere((await o('cmp')).length > 0 && await q.evaluate(() => !document.querySelector('#conta .abc, #conta [data-o="sig"], #conta [data-o="c100t"]')), 'conta: enxuta, sem letras ABC, sem quadro "Isso significa" e sem texto repetido na barra');
  await q.click('#conta [data-o="reset"]'); await q.waitForTimeout(100);
  confere((await o('res')).startsWith('R$ 4.500'), 'conta: "Voltar ao exemplo" restaura os valores');
  // entregas em abas: uma aberta por vez, troca por clique e pelas setas do teclado
  const ab0 = await q.evaluate(() => [...document.querySelectorAll('#entregas [role="tabpanel"]')].map(p => p.hidden ? 0 : 1).join(''));
  await q.click('#tb-4');
  const ab1 = await q.evaluate(() => [...document.querySelectorAll('#entregas [role="tabpanel"]')].map(p => p.hidden ? 0 : 1).join('') + document.querySelector('#tb-4').getAttribute('aria-selected'));
  await q.keyboard.press('ArrowRight');
  const ab2 = await q.evaluate(() => document.activeElement.id + (document.getElementById('en-1').hidden ? '' : ':1'));
  confere(ab0 === '1000' && ab1 === '0001true' && ab2 === 'tb-1:1', 'entregas: abas abrem uma resposta por vez e funcionam pelo teclado (' + ab0 + ' ' + ab1 + ' ' + ab2 + ')');
  await q.click('#tb-4');
  const rel = await q.evaluate(() => document.querySelector('#entregas .rl').innerText);
  confere(/R\$ 39\.024/.test(rel) && /R\$ 61\.538/.test(rel) && /R\$ 4\.500/.test(rel), 'relatório: mesmos números da conta (equilíbrio R$ 39.024; 15% de resultado pede R$ 61.538)');
  const opcoes = [];
  for (const v of ['res', 'fat', 'cv', 'fx']) { await q.selectOption('[data-rl="sel"]', v); opcoes.push(await q.evaluate(() => document.querySelectorAll('[data-rl="box"] .rb').length)); }
  await q.selectOption('[data-rl="sel"]', 'fat');
  const linha = await q.evaluate(() => document.querySelectorAll('[data-rl="box"] .rl-pe').length);
  confere(opcoes.join() === '6,6,6,6' && linha === 1, 'relatório: a lista troca o gráfico (resultado, faturamento com o mínimo, custos variáveis, gastos fixos)');
  const topo = await q.evaluate(() => ({ rel: document.querySelector('#topo .tp-rel').innerText, orbs: document.querySelectorAll('.orbs, .ob').length, bot: document.querySelectorAll('#problema button').length }));
  confere(/R\$ 50\.000/.test(topo.rel) && /R\$ 4\.500/.test(topo.rel) && /R\$ 39\.024/.test(topo.rel) && /R\$ 2\.100/.test(topo.rel) && topo.orbs === 0, 'topo: relatório de exemplo com os números da conta e sem esferas decorativas');
  const escv = await q.evaluate(() => [...document.querySelectorAll('#problema .esc-v')].map(v => v.firstChild.textContent.trim()));
  confere(escv.join('|') === 'R$ 50.000|R$ 45.500|R$ 41|R$ 39 mil|R$ 4.500' && 50000 - 45500 === 4500 && topo.bot === 0, 'problema: escada estática com os números da conta (50.000 − 45.500 = 4.500)');
  const cores = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8').match(/#[0-9A-Fa-f]{6}\b/g).map(c => c.toUpperCase());
  const PALETA = ['#F2F5F3', '#FFFFFF', '#083B2A', '#0C7A4C', '#1DA86A', '#7FBF9C', '#C8EDD7', '#E8F7EE', '#E8573A', '#C98A12', '#101914', '#5B6760', '#DDE4E0', '#FCE9E4', '#FAF0DC', '#B23E22', '#8A5A00', '#BFC9C4'];
  const fora = [...new Set(cores.filter(c => PALETA.indexOf(c) < 0))];
  confere(fora.length === 0, 'visual: só cores da paleta e das derivadas documentadas (' + (fora.join(' ') || 'nenhuma fora') + ')');
  const empresaObrig = await q.evaluate(() => document.querySelector('input[name=empresa]').required);
  confere(!empresaObrig, 'formulário: empresa e segmento é opcional (menos atrito)');
  const links = await q.evaluate(() => [...document.querySelectorAll('a[href="#simulador"], a[href="simulador.html"]')].length);
  confere(links === 0, 'início: nenhum link aponta para um simulador que não está mais na página');
  const secoes = await q.evaluate(() => [...document.querySelectorAll('section')].map(x => x.id).join(','));
  confere(secoes === 'topo,problema,entregas,conta,como,sobre,contato', 'início: blocos na ordem do guia (' + secoes + ')');
  const degraus = await q.evaluate(() => document.querySelectorAll('#problema .pb-esc li').length);
  confere(degraus === 5, 'início: escada com 5 degraus no bloco do problema');
  await q.screenshot({ path: path.join(OUT, 'computador.png'), fullPage: true });
  await q.close();

  // 3b. Endereço do GitHub Pages (/controlrr-site/): links relativos, segurança por <meta> e contato que não falha calado
  for (const pg of ['index.html', 'privacidade.html', 'obrigado.html', '404.html']) {
    const h = fs.readFileSync(path.join(SITE, pg), 'utf8');
    confere(!/href="\/"/.test(h) && !/action="\//.test(h), pg + ': links e formulário relativos (funcionam dentro de /controlrr-site/)');
    confere(/<meta http-equiv="Content-Security-Policy" content="[^"]*script-src 'self'/.test(h), pg + ': política de segurança também por <meta> (o GitHub Pages ignora o _headers)');
  }
  const a11y = await b.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
  await a11y.goto(BASE + '/index.html');
  const est = await a11y.evaluate(() => ({ skip: (document.querySelector('a.skip') || {}).getAttribute && document.querySelector('a.skip').getAttribute('href'), main: !!document.querySelector('main#conteudo #topo'), meio: !!document.querySelector('.cta-meio a[href="#contato"]'), ig: !!document.querySelector('footer a[href^="https://www.instagram.com/controlrr.consultoria"]'), agendar: [...document.querySelectorAll('a')].filter(a => !a.hidden && /Agendar/.test(a.textContent)).length }));
  confere(est.skip === '#conteudo' && est.main, 'acessibilidade: "Pular para o conteúdo" leva ao <main>');
  confere(est.meio, 'início: chamada para conversa no meio da página, depois da conta');
  confere(est.ig, 'rodapé: Instagram é um link');
  confere(est.agendar === 0, 'contato: sem agenda configurada, nenhum botão promete "Agendar" (' + est.agendar + ')');
  await a11y.close();
  const gh = await b.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
  await gh.route('https://teste.github.io/**', async r => { const resp = await gh.request.fetch(BASE + new URL(r.request().url()).pathname.replace('/controlrr-site', '')); await r.fulfill({ response: resp }); });
  const ghp = await gh.newPage();
  let postou = false; ghp.on('request', r => { if (r.method() === 'POST') postou = true; });
  await ghp.goto('https://teste.github.io/controlrr-site/index.html');
  await ghp.fill('input[name=nome]', 'Teste'); await ghp.fill('input[name=whatsapp]', '31900000000'); await ghp.check('input[name=consentimento]');
  const WA = String(JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'config', 'contato.json'), 'utf8')).whatsapp || '').replace(/\D/g, '');
  if (WA) {
    await gh.route('https://wa.me/**', r => r.fulfill({ status: 200, contentType: 'text/plain', body: 'ok' }));
    const [pop] = await Promise.all([ghp.waitForEvent('popup', { timeout: 3000 }).catch(() => null), ghp.click('#form-contato button[type=submit]')]);
    const u = pop ? decodeURIComponent(pop.url()) : '';
    confere(!postou && u.indexOf('https://wa.me/' + WA) === 0 && /Nome: Teste/.test(u), 'formulário no GitHub Pages: vira mensagem de WhatsApp para ' + WA + ' com o nome preenchido');
    const wa = await ghp.evaluate(() => [document.getElementById('c-wa'), document.getElementById('f-wa')].map((e, i) => e && (i === 1 || !e.hidden) && e.href).join('|'));
    confere(wa.split('|').every(h => h && h.indexOf('https://wa.me/' + WA) === 0), 'contato: botão de WhatsApp visível e os dois apontando para o número configurado');
  } else {
    await ghp.click('#form-contato button[type=submit]'); await ghp.waitForTimeout(300);
    const aviso = await ghp.evaluate(() => { const a = document.getElementById('form-aviso'); return a ? a.textContent : ''; });
    confere(!postou && /ainda não está ativo/.test(aviso) && /@controlrr\.consultoria/.test(aviso), 'formulário no GitHub Pages: não envia para o nada, avisa e mostra outro canal');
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

  // 4b. Estoque e compras: dias de saldo e decisão mudam com os números
  const ek = await b.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
  await ek.goto(BASE + '/index.html'); await ek.click('#tb-3');
  const ek0 = await ek.evaluate(() => Array.from(document.querySelectorAll('#ek [data-es="r"]')).map(r => r.querySelector('[data-es="saldo"]').textContent + '|' + r.querySelector('[data-es="acao"] b').textContent).join(';'));
  confere(ek0 === '2 dias|Comprar hoje;8 dias|Comprar em 2 dias;45 dias|Não comprar', 'estoque: exemplo certo (' + ek0 + ')');
  await ek.fill('#ek [data-es="r"]:nth-of-type(2) input[data-es="est"]', '200');
  const ek1 = await ek.evaluate(() => { const r = document.querySelectorAll('#ek [data-es="r"]')[0]; return r.querySelector('[data-es="saldo"]').textContent + '|' + r.querySelector('[data-es="acao"] b').textContent; });
  confere(ek1 === '10 dias|Comprar em 5 dias', 'estoque: 200 un ÷ 20 por dia = 10 dias, entrega 5, comprar em 5 dias (' + ek1 + ')');
  await ek.click('#entregas [data-es="reset"]');
  const ek2 = await ek.evaluate(() => document.querySelector('#ek [data-es="saldo"]').textContent);
  confere(ek2 === '2 dias', 'estoque: voltar ao exemplo restaura os números');
  await ek.close();

  // 4c. Custo e preço: os produtos somam as vendas e o resultado da conta
  const cp = await b.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
  await cp.goto(BASE + '/index.html'); await cp.click('#tb-2');
  const cpLe = () => cp.evaluate(() => [...document.querySelectorAll('#cpr [data-cp="r"]')].map(r => r.querySelector('[data-cp="lu"]').textContent + '|' + r.querySelector('[data-cp="acao"] b').textContent + '|' + r.querySelector('[data-cp="acao"] small').textContent).join(';') + '#' + document.querySelector('[data-cp="tot"]').textContent + '#' + document.querySelector('[data-cp="est"]').textContent);
  const cp0 = await cpLe();
  confere(cp0 === 'R$ 15,00|Manter|Deixa R$ 3.000 no mês.;−R$ 16,80|Rever o preço|Perde R$ 2.100 no mês.;R$ 36,00|Manter|Deixa R$ 3.600 no mês.#No mês: vendas de R$ 50.000 e lucro de R$ 4.500 (9%), os mesmos números da conta em 5 passos.#32%', 'custo e preço: A R$ 15, B −R$ 16,80, C R$ 36; vendas R$ 50.000 e lucro R$ 4.500 como na conta (' + cp0 + ')');
  await cp.locator('#cpr [data-cp="r"]').nth(1).locator('[data-cp="pr"]').fill('110');
  const cp1 = await cpLe();
  // vendas 53.750; estrutura 16.000 ÷ 53.750 = 29,77%; B: 110 − 64 − 9,90 − 32,74 = 3,36 × 125 = R$ 419; A: 100 − 44 − 9 − 29,77 = 17,23
  confere(/^R\$ 17,23\|Manter.*;R\$ 3,36\|Atenção\|Sobra pouco: R\$ 419 no mês\./.test(cp1) && /vendas de R\$ 53\.750/.test(cp1) && /#30%$/.test(cp1), 'custo e preço: B a R$ 110 sai do prejuízo, sobra pouco (R$ 3,36) e a estrutura cai para 30% (' + cp1 + ')');
  await cp.click('#entregas [data-cp="reset"]');
  confere((await cpLe()) === cp0, 'custo e preço: voltar ao exemplo restaura os números');
  const pote = await cp.evaluate(() => document.querySelector('.pote').getAttribute('aria-label'));
  confere(/R\$ 100/.test(pote) && /44%/.test(pote) && /32%/.test(pote) && /9%/.test(pote) && /15%/.test(pote) && 44 + 32 + 9 + 15 === 100, 'pote: Produto A de R$ 100 = 44 + 32 + 9 + 15');
  await cp.close();

  // 5. Efeitos de rolagem: rodam com movimento e ficam desligados para quem pediu menos movimento
  const fxp = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await fxp.goto(BASE + '/index.html'); await fxp.waitForTimeout(300);
  const antes = await fxp.evaluate(() => [document.documentElement.classList.contains('fx'), document.querySelectorAll('#entregas .wg.in').length]);
  await fxp.evaluate(() => document.getElementById('entregas').scrollIntoView()); await fxp.waitForTimeout(1600);
  const depois = await fxp.evaluate(() => [document.querySelectorAll('#entregas .wg.in').length, getComputedStyle(document.querySelector('.pote .pl:last-child')).opacity]);
  confere(antes[0] && antes[1] === 0 && depois[0] >= 1 && depois[1] === '1', 'efeitos: painel aparece e o pote enche ao rolar (' + depois[0] + ' painel)');
  const imersivo = await fxp.evaluate(() => [!!window.Lenis, document.querySelectorAll('h1 .wd').length, document.querySelector('h1').textContent.replace(/\s+/g, ' ').trim(), document.querySelectorAll('.pote .pl.on').length]);
  confere(!imersivo[0] && imersivo[1] === 0 && imersivo[2] === 'Eu faço a conta do seu negócio.' && imersivo[3] === 4, 'efeitos: sem rolagem forçada nem título por palavra; pote cheio ao rolar');
  await fxp.click('#tb-4'); await fxp.evaluate(() => document.querySelector('.rl-k').scrollIntoView({ block: 'center' })); await fxp.waitForTimeout(1500);
  const kpis = await fxp.evaluate(() => Array.from(document.querySelectorAll('.rl-k b')).map(b => b.textContent).join('|'));
  confere(kpis.indexOf('R$ 50.000') >= 0 && kpis.indexOf('R$ 39.024') >= 0, 'efeitos: números do relatório terminam no valor certo (' + kpis + ')');
  await fxp.close();
  const rm = await b.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
  await rm.goto(BASE + '/index.html'); await rm.waitForTimeout(300);
  confere(!(await rm.evaluate(() => document.documentElement.classList.contains('fx') || document.querySelectorAll('.wd').length > 0 || document.documentElement.classList.contains('lenis'))), 'efeitos: desligados para quem pediu menos movimento');
  await rm.close();

  await b.close(); server.close();
  avisos.forEach(a => console.log('AVISO   ' + a));
  console.log(falhas.length ? '\n' + falhas.length + ' teste(s) falharam.' : '\nTodos os testes passaram.');
  process.exit(falhas.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
