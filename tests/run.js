// Testes do site da ControlRR (v75: página principal para empresas de obra).
// Sobe um servidor local com a pasta site/, abre as páginas no Chromium e reprova (exit 1)
// se algo sair do esperado. Capturas de tela ficam em test-results/.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const RAIZ = path.join(__dirname, '..');
const SITE = path.join(RAIZ, 'site');
const OUT = path.join(RAIZ, 'test-results');
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain', '.xml': 'application/xml' };

const server = http.createServer((req, res) => {
  let f = path.join(SITE, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(SITE)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});

const falhas = [];
function confere(ok, msg) { console.log((ok ? 'OK    ' : 'FALHOU') + '  ' + msg); if (!ok) falhas.push(msg); }
const num = s => Number(String(s).replace(/[^\d−-]/g, '').replace('−', '-'));

(async () => {
  await new Promise(r => server.listen(0, r));
  const BASE = 'http://localhost:' + server.address().port;
  const CSP = fs.readFileSync(path.join(SITE, '_headers'), 'utf8').match(/Content-Security-Policy: (.*)/)[1].replace(' upgrade-insecure-requests', '');
  const WA = String(JSON.parse(fs.readFileSync(path.join(RAIZ, 'config', 'contato.json'), 'utf8')).whatsapp || '').replace(/\D/g, '');
  const b = await chromium.launch();

  // 1. Segurança e erros em todas as páginas (CSP aplicada como no Netlify)
  for (const page of ['index.html', 'privacidade.html', '404.html']) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const p = await ctx.newPage();
    const csp = [], errs = [], ext = [], n404 = [];
    await p.route('**/*', async r => {
      const u = r.request().url();
      if (!u.startsWith(BASE)) { ext.push(u); return r.abort(); }
      const resp = await r.fetch();
      if (resp.status() >= 400) n404.push(u);
      await r.fulfill({ response: resp, headers: { ...resp.headers(), 'content-security-policy': CSP } });
    });
    p.on('console', m => { if (/Content Security Policy|Refused/.test(m.text())) csp.push(m.text().slice(0, 160)); });
    p.on('pageerror', e => errs.push(e.message));
    await p.goto(BASE + '/' + page); await p.waitForTimeout(600);
    if (page === 'index.html') {
      const fonts = await p.evaluate(async () => { await document.fonts.ready; return [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/"/g, '')); });
      confere(fonts.includes('DM Sans') && fonts.includes('DM Mono'), 'fontes DM Sans e DM Mono carregadas (v76)');
      const robots = await p.evaluate(() => (document.querySelector('meta[name=robots]') || {}).content || '');
      confere(!/noindex/.test(robots), 'início: sem noindex');
    }
    confere(errs.length === 0, page + ': sem erros de JavaScript' + (errs.length ? ' (' + errs[0] + ')' : ''));
    confere(csp.length === 0, page + ': sem bloqueios da política de segurança' + (csp.length ? ' (' + csp[0] + ')' : ''));
    confere(ext.length === 0, page + ': nenhuma chamada para sites externos' + (ext.length ? ' (' + ext[0] + ')' : ''));
    confere(n404.length === 0, page + ': nenhum arquivo faltando' + (n404.length ? ' (' + n404[0] + ')' : ''));
    await ctx.close();
  }

  // 2. Páginas antigas levam para a principal
  for (const pg of ['obras.html', 'simulador.html']) {
    const h = fs.readFileSync(path.join(SITE, pg), 'utf8');
    confere(/http-equiv="refresh" content="0; url=\.\/"/.test(h) && /noindex/.test(h), pg + ': redireciona para a página principal, sem indexar');
  }
  const sm = fs.readFileSync(path.join(SITE, 'sitemap.xml'), 'utf8');
  confere((sm.match(/<loc>/g) || []).length === 1 && /<loc>https:\/\/controlrr\.com\.br\/<\/loc>/.test(sm), 'sitemap: só a página principal');

  // 3. Conteúdo da página principal
  const html = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  const q = await b.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await q.goto(BASE + '/index.html'); await q.evaluate(() => document.fonts.ready);
  const t = await q.evaluate(() => document.body.innerText);

  const secoes = await q.evaluate(() => [...document.querySelectorAll('main section')].map(x => x.id).join(','));
  confere(secoes === 'vaza,sinal,pacotes,como,quem,perguntas,contato', 'início: blocos na ordem (' + secoes + ')');
  confere(await q.evaluate(() => document.querySelectorAll('h1').length === 1 && /margem que você orçou/.test(document.querySelector('h1').innerText)), 'início: um único título principal, sobre a margem orçada');

  // Exemplo do galpão: os números batem entre si
  const ex = await q.evaluate(() => [...document.querySelectorAll('#exemplo .k b')].map(x => x.innerText).concat([...document.querySelectorAll('#vazamentos b')].map(x => x.innerText)));
  const [orc, real, a, pz, cp] = ex.map(num);
  confere(orc === 54000 && real === 18000 && orc - real === a + pz + cp && a === 14000 && pz === 12000 && cp === 10000 && orc / 300000 === 0.18 && real / 300000 === 0.06, 'exemplo: R$ 54.000 (18%) − R$ 18.000 (6%) = 14.000 + 12.000 + 10.000 (' + ex.join(' | ') + ')');
  const pxr = await q.evaluate(() => [...document.querySelectorAll('#pxr tbody tr')].map(r => [...r.cells].map(c => c.innerText)));
  const linhas = pxr.slice(0, -1), tot = pxr[pxr.length - 1];
  const okLinhas = linhas.every(r => num(r[2]) - num(r[1]) === num(r[3]));
  const okOrcado = linhas.map(r => num(r[1])).join() === [120000, 75000, 30000, 12000, 9000].map(v => Math.round(v * 0.22)).join();
  const soma = i => linhas.reduce((s, r) => s + num(r[i]), 0);
  confere(okLinhas && okOrcado && soma(1) === num(tot[1]) && soma(2) === num(tot[2]) && num(tot[3]) === 8880 && /R\$ 8\.880/.test(t), 'previsto x realizado do mês 1: orçado × 22%, desvios e total de R$ 8.880 batem');
  const marcados = await q.evaluate(() => [...document.querySelectorAll('#pxr tbody tr')].filter(r => r.cells[3].classList.contains('al')).map(r => r.cells[0].innerText));
  const esperados = linhas.filter(r => (num(r[2]) - num(r[1])) / num(r[1]) > 0.05).map(r => r[0]);
  confere(marcados.join() === esperados.join(), 'previsto x realizado: marcados só os desvios acima de 5% (' + marcados.join(', ') + ')');

  // Pacotes: três, sem preço, piloto vira etapa do diagnóstico
  const pk = await q.evaluate(() => [...document.querySelectorAll('#pacotes .pk h3')].map(h => h.innerText));
  confere(pk.join('|') === 'Piloto: Raio-X de uma obra|Diagnóstico de margem por obra|Acompanhamento mensal', 'pacotes: piloto, diagnóstico e acompanhamento (' + pk.join(' / ') + ')');
  const pkt = await q.evaluate(() => document.querySelector('#pacotes').innerText);
  confere(!/R\$/.test(pkt) && (pkt.match(/Valor sob consulta/g) || []).length === 3, 'pacotes: nenhum preço publicado, os três com valor sob consulta');
  confere(/primeira etapa do diagnóstico/.test(pkt) && /3 últimas obras encerradas e 1 obra em andamento/.test(pkt) && /Até 3 obras abertas/.test(pkt) && /Mínimo de 3 meses/.test(pkt), 'pacotes: escopo igual ao da proposta (piloto vira etapa; 3 + 1 obras; até 3 obras; mínimo de 3 meses)');
  confere(/encaminho ao seu contador/.test(t) && !/garant/i.test(t) && /não é promessa de resultado/.test(t), 'conteúdo: sem promessa de resultado; tema fiscal vai ao contador');
  confere(/4 setores/.test(t) && !/siderurgia/i.test(t) && !/Ranye/.test(html), 'quem conduz: 4 setores, sem siderurgia e sem nome');
  confere(!/\b(nós|nosso|nossa|fazemos|oferecemos)\b/i.test(t), 'voz: primeira pessoa do singular (sem "nós")');

  // Cores: só a paleta e as derivadas documentadas
  const cores = html.match(/#[0-9A-Fa-f]{6}\b/g).map(c => c.toUpperCase());
  // v76: superfícies papel e pedra, escuro verde-petróleo, tinta e cinzas novos; verdes, coral e âmbar da marca.
  const PALETA = ['#FFFFFF', '#F9F7F4', '#EEEDE9', '#DCE0DE', '#D2D1CB', '#072B20', '#0E3A2D', '#1E4A3C', '#12241E', '#56655E', '#9FB5AB', '#C8D6CF', '#0C7A4C', '#083B2A', '#1DA86A', '#7FBF9C', '#C8EDD7', '#E8573A', '#B23E22', '#FCE9E4', '#C98A12', '#8A5A00'];
  const fora = [...new Set(cores.filter(c => PALETA.indexOf(c) < 0))];
  confere(fora.length === 0, 'visual: só cores da paleta (' + (fora.join(' ') || 'nenhuma fora') + ')');

  // Contato e acessibilidade
  const was = await q.evaluate(() => [...document.querySelectorAll('a[data-wa]')].map(a => a.href));
  confere(was.length === 3 && was.every(h => h.indexOf('https://wa.me/' + WA + '?text=') === 0) && !was.some(h => /Origem/.test(decodeURIComponent(h))), 'contato: 3 botões de WhatsApp no número configurado, sem origem quando não vem de link');
  const est = await q.evaluate(() => ({ skip: document.querySelector('a.pular').getAttribute('href'), main: document.querySelector('main').id, form: document.querySelectorAll('form').length, ig: !!document.querySelector('#contato a[href^="https://www.instagram.com/controlrr.consultoria"]'), mail: !!document.querySelector('#contato a[href="mailto:controlrr.consultoria@gmail.com"]'), alt: [...document.querySelectorAll('img')].every(i => i.alt), ld: (() => { try { return JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@type']; } catch (e) { return ''; } })() }));
  confere(est.skip === '#conteudo' && est.main === 'conteudo', 'acessibilidade: "Pular para o conteúdo" leva ao <main>');
  confere(est.alt, 'acessibilidade: toda imagem tem texto alternativo');
  const contraste = await q.evaluate(() => {
    const rgb = c => c.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); });
    const lum = c => { const [r, g, b] = rgb(c); return .2126 * r + .7152 * g + .0722 * b; };
    const fundo = el => { while (el) { const b = getComputedStyle(el).backgroundColor; if (b && !/rgba\(0, 0, 0, 0\)|transparent/.test(b)) return b; el = el.parentElement; } return 'rgb(255,255,255)'; };
    const ruins = [];
    document.querySelectorAll('main p, main li, main td, main th, main span, main small, main summary, main h1, main h2, main h3, footer span, header a').forEach(e => {
      if (!e.innerText || !e.innerText.trim() || e.offsetParent === null) return;
      const a = lum(getComputedStyle(e).color), b = lum(fundo(e)); const r = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
      if (r < 4.5) ruins.push(e.innerText.trim().slice(0, 30) + ' ' + r.toFixed(2));
    });
    return ruins;
  });
  confere(contraste.length === 0, 'acessibilidade: contraste de texto de pelo menos 4,5 (' + (contraste.slice(0, 3).join(' | ') || 'ok') + ')');
  confere(est.form === 0 && est.ig && est.mail, 'contato: sem formulário, com Instagram e e-mail');
  confere(est.ld === 'ProfessionalService' && /<link rel="canonical" href="https:\/\/controlrr\.com\.br\/">/.test(html), 'busca: canonical no domínio e dados estruturados válidos');
  await q.screenshot({ path: path.join(OUT, 'computador.png'), fullPage: true });
  await q.close();

  // 4. Origem do contato: só quando vem de link
  const o = await b.newPage({ reducedMotion: 'reduce' });
  await o.goto(BASE + '/index.html?origem=ig&utm_content=reel-margem');
  const or = await o.evaluate(() => [...document.querySelectorAll('a[data-wa]')].map(a => decodeURIComponent(a.href).endsWith('[Origem: ig/reel-margem]')));
  await o.goto(BASE + '/index.html?origem=<script>');
  const suja = await o.evaluate(() => decodeURIComponent(document.querySelector('a[data-wa]').href));
  confere(or.length === 3 && or.every(Boolean) && !/<|>/.test(suja), 'origem: marca a mensagem quando vem de link e limpa caracteres estranhos');
  await o.close();

  // 5. Endereço do GitHub Pages (/controlrr-site/): links relativos e segurança por <meta>
  for (const pg of ['index.html', 'privacidade.html', '404.html']) {
    const h = fs.readFileSync(path.join(SITE, pg), 'utf8');
    confere(!/(href|src)="\//.test(h) && !/url\(\//.test(h), pg + ': links relativos (funcionam dentro de /controlrr-site/)');
    confere(/<meta http-equiv="Content-Security-Policy" content="[^"]*script-src 'self'/.test(h), pg + ': política de segurança também por <meta>');
  }

  // 6. Celular: nada vaza para os lados e o botão de contato fica no topo
  for (const w of [375, 390]) {
    const m = await b.newPage({ viewport: { width: w, height: 844 }, reducedMotion: 'reduce', isMobile: true, hasTouch: true });
    await m.goto(BASE + '/index.html'); await m.evaluate(() => document.fonts.ready);
    const larg = await m.evaluate(() => document.documentElement.scrollWidth);
    const cta = await m.evaluate(() => { const a = document.querySelector('header a.cta'); const r = a.getBoundingClientRect(); return r.width > 0 && r.right <= innerWidth; });
    confere(larg <= w && cta, 'celular ' + w + ' px: sem rolagem lateral (' + larg + ') e botão de contato visível no topo');
    if (w === 390) await m.screenshot({ path: path.join(OUT, 'celular.png'), fullPage: true });
    await m.close();
  }

  await b.close(); server.close();
  console.log(falhas.length ? '\n' + falhas.length + ' teste(s) falharam.' : '\nTodos os testes passaram.');
  process.exit(falhas.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
