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
  for (const page of ['index.html', 'simulador.html', 'privacidade.html', 'obrigado.html', '404.html']) {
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
    if (page === 'simulador.html') {
      await p.evaluate(() => document.getElementById('simulador').scrollIntoView()); await p.waitForTimeout(800);
      await p.fill('[data-on-input="setFixos"]', '12000'); await p.dispatchEvent('[data-on-input="setFixos"]', 'change');
      await p.click('[data-on-click="vt1"]');
    }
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

  // 2. Conta do simulador, na página própria (valores conferidos à mão)
  const p = await b.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 1000 } });
  await p.goto(BASE + '/simulador.html');
  await p.evaluate(() => document.getElementById('simulador').scrollIntoView()); await p.waitForTimeout(1500);
  const txt = () => p.evaluate(() => document.querySelector('#simulador').innerText);
  confere(/Resultado do negócio\s*R\$ 4\.400/.test(await txt()), 'simulador: exemplo padrão dá R$ 4.400');
  await p.fill('[data-on-input="setFat"]', '75000'); await p.dispatchEvent('[data-on-input="setFat"]', 'change'); await p.waitForTimeout(300);
  confere(/Resultado do negócio\s*−R\$ 10\.000/.test(await txt()), 'simulador: faturamento de R$ 75.000 dá −R$ 10.000');
  await p.focus('.rng');
  await p.evaluate(() => { const r = document.querySelector('.rng'); r.value = '90000'; r.dispatchEvent(new Event('input', { bubbles: true })); }); await p.waitForTimeout(150);
  confere(/Resultado do negócio\s*−R\$ 5\.200/.test(await txt()) && await p.evaluate(() => document.querySelector('[data-on-input="setFat"]').value) === '90000', 'simulador: régua em R$ 90.000 dá −R$ 5.200 e atualiza o campo');
  await p.reload(); await p.evaluate(() => document.getElementById('simulador').scrollIntoView()); await p.waitForTimeout(800);
  await p.click('[data-on-click="vt1"]'); await p.waitForTimeout(200);
  confere(await p.evaluate(() => document.querySelectorAll('.barfill').length) === 12, 'simulador: visão mensal mostra 12 meses');
  await p.click('#simulador [data-on-click="months.0.pick"]');
  // conta: 120.000 x 0,82 (sazonalidade de janeiro) x 32% (sobra após gastos variáveis) - 34.000 de fixos = -2.512
  confere(/Resultado em janeiro\s*−R\$ 2\.512/.test(await txt()), 'simulador: janeiro no exemplo padrão dá −R$ 2.512');
  await p.close();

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
  confere((await o('va')) === 'B' && (await o('vb')) === 'A', 'conta: a classificação ABC se reordena pelo valor');
  await q.click('#conta [data-o="reset"]'); await q.waitForTimeout(100);
  confere((await o('res')).startsWith('R$ 4.500'), 'conta: "Voltar ao exemplo" restaura os valores');
  const rel = await q.evaluate(() => document.querySelector('#entregas .rl').innerText);
  confere(/R\$ 39\.024/.test(rel) && /R\$ 61\.538/.test(rel) && /R\$ 4\.500/.test(rel), 'relatório: mesmos números da conta (equilíbrio R$ 39.024; 15% de resultado pede R$ 61.538)');
  const empresaObrig = await q.evaluate(() => document.querySelector('input[name=empresa]').required);
  confere(!empresaObrig, 'formulário: empresa e segmento é opcional (menos atrito)');
  const links = await q.evaluate(() => [...document.querySelectorAll('a[href="#simulador"]')].length);
  confere(links === 0, 'início: nenhum link aponta para um simulador que não está mais na página');
  const secoes = await q.evaluate(() => [...document.querySelectorAll('section')].map(x => x.id).join(','));
  confere(secoes === 'topo,degraus,conta,entregas,como,sobre,contato', 'início: blocos na ordem do guia (' + secoes + ')');
  const degraus = await q.evaluate(() => document.querySelectorAll('#degraus .esc li').length);
  confere(degraus === 5, 'início: escada com 5 degraus');
  await q.screenshot({ path: path.join(OUT, 'computador.png'), fullPage: true });
  await q.close();

  // 4. Celular: nada vaza para os lados
  for (const pg of ['index.html', 'simulador.html']) for (const w of [375, 390]) {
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

  // 5. Efeitos de rolagem: rodam com movimento e ficam desligados para quem pediu menos movimento
  const fxp = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await fxp.goto(BASE + '/index.html'); await fxp.waitForTimeout(300);
  const antes = await fxp.evaluate(() => [document.documentElement.classList.contains('fx'), document.querySelectorAll('#entregas .wg.in').length]);
  await fxp.evaluate(() => document.getElementById('entregas').scrollIntoView()); await fxp.waitForTimeout(1600);
  const depois = await fxp.evaluate(() => [document.querySelectorAll('#entregas .wg.in').length, getComputedStyle(document.querySelector('.dn-s')).strokeDasharray]);
  confere(antes[0] && antes[1] === 0 && depois[0] >= 2 && !/^0(px)?,? /.test(depois[1]), 'efeitos: painéis aparecem e gráficos se montam ao rolar (' + depois[0] + ' painéis, rosca ' + depois[1] + ')');
  await fxp.close();
  const rm = await b.newPage({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } });
  await rm.goto(BASE + '/index.html'); await rm.waitForTimeout(300);
  confere(!(await rm.evaluate(() => document.documentElement.classList.contains('fx'))), 'efeitos: desligados para quem pediu menos movimento');
  await rm.close();

  await b.close(); server.close();
  avisos.forEach(a => console.log('AVISO   ' + a));
  console.log(falhas.length ? '\n' + falhas.length + ' teste(s) falharam.' : '\nTodos os testes passaram.');
  process.exit(falhas.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
