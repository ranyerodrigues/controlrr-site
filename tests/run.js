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
  const t = await q.evaluate(() => document.body.innerText + ' ' + [...document.querySelectorAll('[role=tabpanel][hidden]')].map(e => e.textContent).join(' '));

  const secoes = await q.evaluate(() => [...document.querySelectorAll('main section')].map(x => x.id).join(','));
  confere(secoes === 'vaza,orcamento,metodo,pacotes,quem,perguntas,contato', 'início: blocos na ordem (' + secoes + ')');
  confere(await q.evaluate(() => document.querySelectorAll('h1').length === 1 && /margem que você orçou/.test(document.querySelector('h1').innerText)), 'início: um único título principal, sobre a margem orçada');

  // v81: exemplo da reforma de clínica: os números batem entre si e com as folhas do método
  const n2 = x => parseFloat(String(x).replace(/[^\d,−-]/g, '').replace('−', '-').replace(',', '.'));
  const ex = await q.evaluate(() => [...document.querySelectorAll('#exemplo .k b')].map(x => x.innerText).concat([...document.querySelectorAll('.vzl .tt strong')].map(x => x.innerText)));
  const [orc, real, a, pz, cp] = ex.map(x => Math.abs(num(x)));
  confere(orc === 32400 && real === 10800 && orc - real === a + pz + cp && a === 6400 && pz === 7200 && cp === 8000 && orc / 180000 === 0.18 && real / 180000 === 0.06, 'exemplo: R$ 32.400 (18%) − R$ 10.800 (6%) = 6.400 + 7.200 + 8.000 (' + ex.join(' | ') + ')');
  const tb = id => q.evaluate(id => [...document.querySelectorAll('#' + id + ' tbody tr')].map(r => [...r.cells].map(c => c.textContent.trim())), id);
  const [fp, fh, fc, fr, fb, bm, pxr, cx, dg] = await Promise.all(['f-prod', 'f-hora', 'f-custo', 'f-risco', 'f-bdi', 'f-bm', 'pxr', 'f-margem', 'f-diag'].map(tb));
  const corpo = r => r.slice(0, -1), sx = (r, i) => corpo(r).reduce((s, l) => s + n2(l[i]), 0), ul = (r, i) => n2(r[r.length - 1][i]);
  const okProd = corpo(fp).every(l => Math.round(n2(l[1]) * n2(l[2])) === n2(l[3])) && sx(fp, 3) === 2000 && ul(fp, 3) === 2000;
  const okHora = corpo(fh).every(l => Math.abs(n2(l[1]) / 220 - n2(l[2])) < 1e-9 && Math.abs(n2(l[2]) * 1.7 + 3 - n2(l[3])) < 1e-9 && Math.round(n2(l[3]) * n2(l[4])) === n2(l[5])) && sx(fh, 4) === 2000 && sx(fh, 5) === 44080 && ul(fh, 5) === 44080 && /22,04/.test(fh[3][0]);
  const okCusto = corpo(fc).slice(1).every(l => Math.round(n2(l[2]) * n2(l[3])) === n2(l[4])) && n2(fc[1][4]) === 44080 && sx(fc, 4) === 147600 && ul(fc, 4) === 147600;
  const okBdi = sx(fr, 1) === 3600 && n2(fb[2][2]) === 3600 && n2(fb[0][2]) === 147600 && sx(fb, 2) === 180000 && ul(fb, 2) === 180000 && Math.round(147600 / 0.82) === 180000 && corpo(fb).reduce((s, l) => s + n2(l[1]), 0) === 100;
  confere(okProd && okHora && okCusto && okBdi, 'método: 2.000 h; custo da hora por função (média 22,04) = 44.080; custo 147.600; contingência 3.600 pelo mapa de riscos; preço 180.000');
  const okBm = corpo(bm).every(l => n2(l[2]) + n2(l[3]) + n2(l[4]) === n2(l[1])) && sx(bm, 1) === 180000 && sx(bm, 2) === 45000 && sx(bm, 3) === 81000 && sx(bm, 4) === 54000 && ul(bm, 2) === 45000 && ul(bm, 3) === 81000 && ul(bm, 4) === 54000 && Math.round(45000 * 0.82) === 36900 && /42\.750/.test(t) && /36\.900/.test(t);
  confere(okBm, 'medição: cada item soma até o contratado; mês a mês 45.000 + 81.000 + 54.000 = 180.000; mês 1 sem BDI = 36.900; 42.750 a faturar');
  const grupos = [72520, 44080, 16000, 6000, 9000];
  const okPxr = corpo(pxr).every((l, i) => n2(l[1]) === grupos[i] * 0.25 && n2(l[2]) - n2(l[1]) === n2(l[3])) && sx(pxr, 1) === 36900 && sx(pxr, 2) === 48252 && ul(pxr, 3) === 11352 && /R\$ 11\.352/.test(t);
  confere(okPxr, 'previsto x realizado do mês 1: orçado × 25%, total previsto = valor agregado 36.900, desvio de R$ 11.352');
  const marcados = await q.evaluate(() => [...document.querySelectorAll('#pxr tbody tr')].filter(r => r.cells[3].classList.contains('al')).map(r => r.cells[0].innerText));
  const esperados = corpo(pxr).filter(r => (n2(r[2]) - n2(r[1])) / n2(r[1]) > 0.05).map(r => r[0]);
  confere(marcados.join() === esperados.join(), 'previsto x realizado: marcados só os desvios acima de 5% (' + marcados.join(', ') + ')');
  const va = await q.evaluate(() => [...document.querySelectorAll('#va dd')].map(d => d.innerText));
  const VA = 36900, CR = 48252, ANT = 9000, IDC = VA / (CR - ANT), MP = (180000 - 147600 / IDC) / 180000;
  confere(num(va[0]) === VA && num(va[1]) === CR && va[2] === (VA / CR).toFixed(2).replace('.', ',') && va[3] === IDC.toFixed(2).replace('.', ',') && new RegExp((MP * 100).toFixed(1).replace('.', ',') + '%').test(t), 'valor agregado: VA 36.900, CR 48.252, desempenho 0,76 bruto e 0,94 sem a compra antecipada, margem projetada 12,8% (' + va.join(' | ') + ')');
  const le = await q.evaluate(() => document.querySelector('#leitura').textContent);
  confere(9000 + 4000 === 13000 && /9\.000/.test(le) && /4\.000/.test(le) && /91%/.test(le) && Math.round(500 / 550 * 100) === 91 && 2000 * 0.25 === 500 && Math.round(550 * 22.04) === 12122 && 30 + 20 === 50 && /pleito/.test(le), 'leitura: material = 9.000 antecipado + 4.000 fora do orçamento; produtividade 91% (500 h entregues, 550 pagas; 30 h do cliente, 20 h internas)');
  const cxr = await q.evaluate(() => { const o = {}; document.querySelectorAll('#f-margem tr[data-l]').forEach(r => { o[r.dataset.l] = [...r.cells].slice(1).map(c => c.textContent.trim()); }); return o; });
  const bmMes = [45000, 81000, 54000];
  const cxOk = (() => { let c = 0, m = 0, a = 0, ok = true; for (let i = 0; i < 3; i++) { const ci = n2(cxr.c[i]), mi = n2(cxr.m[i]); c += ci; m += mi; a += mi - ci; ok = ok && mi === bmMes[i] && n2(cxr.mr[i]) === mi - ci && n2(cxr.ma[i]) === a && Math.abs(n2(cxr.mp[i]) - Math.round(a / m * 1000) / 10) < 0.051 && Math.abs(n2(cxr.cpc[i]) - Math.round(c / 147.6) / 10) < 0.051 && n2(cxr.mpc[i]) === Math.round(m / 1800); } return ok && c === 147600 && m === 180000 && a === 32400; })();
  confere(cxOk && !/Recebido|Caixa acumulado/.test(t), 'receita x custo: medido igual ao boletim; margem do mês, acumulada e % batem; fecha em 32.400 (18%); sem recebido nem caixa');
  const cas = await q.evaluate(() => [...document.querySelectorAll('.g-cascata text.v')].map(x => x.textContent));
  const cv = cas.map(n2);
  confere(cv.length === 6 && cv[0] === 32400 && cv[0] + cv[1] + cv[2] + cv[3] + cv[4] === cv[5] && cv[5] === 10800 && cv[1] + cv[2] === -6400 && cv[3] === -7200 && cv[4] === -8000, 'onde vaza: cascata 32.400 − 8.400 + 2.000 − 7.200 − 8.000 = 10.800 (' + cas.join(' ') + ')');
  const dgv = await q.evaluate(() => [...document.querySelectorAll('#f-diag tr[data-v]')].map(r => [r.dataset.v, r.cells[1].textContent.trim(), r.cells[2].textContent.trim()]));
  const dgn = dgv.map(r => n2(r[1]));
  confere(dgn.reduce((x, y) => x + y, 0) === -21600 && n2(ul(dg, 1)) === -21600 && dgv.every(r => (r[0] === 'up') === (n2(r[1]) > 0)) && dgv.filter(r => r[2] === 'Cliente').reduce((x, r) => x + n2(r[1]), 0) === -13200 && dgn[0] === 2000 && dgn[1] === -8400 && dgn[2] + dgn[3] === -7200 && dgn[4] === -8000, 'lições: ganhos (+2.000) e oportunidades com os sinais da cascata; total −21.600; −13.200 do cliente');
  confere(!/(Techint|Usiminas|Ternium|Vale S|Petrobras|Yara|Galvani|Enarsa|Viracopos|siderurgia)/i.test(html), 'quem conduz: nenhum empregador, cliente, projeto ou siderurgia citado');
  confere(!/Vale do Aço|Grande BH|Belo Horizonte/.test(html) && /todo o Brasil/.test(html) && /30 minutos online/.test(t), 'região: atendimento online para todo o Brasil, sem citar a região');
  const pkts = await q.evaluate(() => [...document.querySelectorAll('.met-lista .mg')].map(g => g.querySelector('.pkt').innerText.toLowerCase() + ':' + g.querySelectorAll('[role=tab]').length).join('|'));
  confere(pkts === 'revisão de orçamento:5|acompanhamento mensal:3|piloto e diagnóstico:1', 'método: 9 folhas agrupadas pelo pacote em que entram (' + pkts + ')');
  confere(!/Para onde foram|id="vazamentos"/.test(html) && await q.evaluate(() => document.querySelector('.topo').nextElementSibling.id === 'orcamento'), 'topo: sem sobra do cartão antigo entre o topo e o Orçamento');
  const vt = await q.evaluate(() => [...document.querySelectorAll('.vzl .tt strong')].map(x => x.textContent));
  confere(vt.map(x => Math.abs(num(x))).join() === '6400,7200,8000', 'onde vaza: total de cada causa bate com a cascata e com o topo (' + vt.join(' ') + ')');
  const ct = await q.evaluate(() => [...document.querySelectorAll('a[href^="mailto:"]')].map(a => a.href));
  confere(ct.length >= 2 && ct.every(h => /subject=/.test(h) && /WhatsApp%20para%20retorno/.test(h)) && !(await q.evaluate(() => /linkedin/i.test(document.body.innerHTML))) , 'contato: e-mail abre com roteiro (empresa, WhatsApp, mensagem); LinkedIn fica fora enquanto não houver endereço');
  // Pacotes: três, sem preço, piloto vira etapa do diagnóstico
  const pk = await q.evaluate(() => [...document.querySelectorAll('#pacotes .pk h3')].map(h => h.innerText));
  confere(pk.join('|') === 'Revisão de orçamento|Piloto: Raio-X de uma obra|Diagnóstico de margem por obra|Acompanhamento mensal', 'pacotes: revisão de orçamento, piloto, diagnóstico e acompanhamento (' + pk.join(' / ') + ')');
  const pkb = await q.evaluate(() => [...document.querySelectorAll('#pacotes .pk')].map(c => { const a = c.querySelector('a[data-wa]'); return a ? decodeURIComponent(a.href).indexOf(c.querySelector('h3').innerText) > 0 : false; }));
  confere(pkb.length === 4 && pkb.every(Boolean), 'pacotes: cada um tem botão de WhatsApp com mensagem pronta citando o próprio pacote');
  const pkt = await q.evaluate(() => document.querySelector('#pacotes').innerText);
  confere(!/R\$/.test(pkt) && (pkt.match(/Valor sob consulta/g) || []).length === 4, 'pacotes: nenhum preço publicado, os quatro com valor sob consulta');
  confere(/primeira etapa do diagnóstico/.test(pkt) && /3 últimas obras encerradas e 1 obra em andamento/.test(pkt) && /Até 3 obras abertas/.test(pkt) && /Mínimo de 3 meses/.test(pkt), 'pacotes: escopo igual ao da proposta (piloto vira etapa; 3 + 1 obras; até 3 obras; mínimo de 3 meses)');
  confere(/encaminho ao seu contador/.test(html) && (t.replace('Você garante que a margem vai melhorar?', '').match(/.{0,30}garant\w*/gi) || []).every(m => /\b(não|sem)\b/i.test(m)) && /garantia de resultado/.test(t) && /apoia as suas decisões/.test(t), 'conteúdo: sem promessa de resultado (garantia só negada), apoio à decisão; tema fiscal vai ao contador');
  confere(/5\s+setores/.test(t) && !/siderurgia/i.test(t) && !/Ranye/.test(html) && !/Primavera|Power BI|Six Sigma/.test(t), 'quem conduz: 5 setores, sem siderurgia, sem nome e sem certificação de ferramenta');
  // v92: medição anônima (Umami): script no próprio site, só conta no domínio, CSP libera só o envio para gateway.umami.is
  const um = await q.evaluate(() => { const e = document.querySelector('script[data-website-id]'); return e ? [e.getAttribute('src'), e.dataset.domains, e.dataset.hostUrl || ''] : []; });
  const cspIdx = fs.readFileSync(path.join(SITE, '_headers'), 'utf8').match(/connect-src ([^;]*)/)[1];
  confere(um[0] === 'assets/umami.js' && um[1] === 'controlrr.com.br' && um[2] === '' && cspIdx === "'self' https://gateway.umami.is" && fs.existsSync(path.join(SITE, 'assets/medicao.js')) && /Umami/.test(fs.readFileSync(path.join(SITE, 'privacidade.html'), 'utf8')), 'medição: Umami hospedado no site, só no domínio, CSP libera só o envio para gateway.umami.is e a política cita a medição');
  confere(!/\b(nós|nosso|nossa|fazemos|oferecemos)\b/i.test(t), 'voz: primeira pessoa do singular (sem "nós")');

  // Cores: só a paleta e as derivadas documentadas
  const cores = html.match(/#[0-9A-Fa-f]{6}\b/g).map(c => c.toUpperCase());
  // v76: superfícies papel e pedra, escuro verde-petróleo, tinta e cinzas novos; verdes, coral e âmbar da marca.
  const PALETA = ['#FFFFFF', '#F9F7F4', '#EEEDE9', '#DCE0DE', '#D2D1CB', '#072B20', '#0E3A2D', '#1E4A3C', '#12241E', '#56655E', '#9FB5AB', '#C8D6CF', '#0C7A4C', '#083B2A', '#1DA86A', '#7FBF9C', '#C8EDD7', '#E8573A', '#B23E22', '#FCE9E4', '#C98A12', '#8A5A00'];
  const fora = [...new Set(cores.filter(c => PALETA.indexOf(c) < 0))];
  confere(fora.length === 0, 'visual: só cores da paleta (' + (fora.join(' ') || 'nenhuma fora') + ')');

  // Contato e acessibilidade
  const was = await q.evaluate(() => [...document.querySelectorAll('a[data-wa]')].map(a => a.href));
  confere(was.length >= 8 && was.every(h => h.indexOf('https://wa.me/' + WA + '?text=') === 0) && !was.some(h => /Origem/.test(decodeURIComponent(h))), 'contato: ' + was.length + ' botões de WhatsApp no número configurado, sem origem quando não vem de link');
  const est = await q.evaluate(() => ({ skip: document.querySelector('a.pular').getAttribute('href'), main: document.querySelector('main').id, form: document.querySelectorAll('form').length, ig: !!document.querySelector('#contato a[href^="https://www.instagram.com/controlrr.consultoria"]'), mail: !!document.querySelector('#contato a[href^="mailto:controlrr.consultoria@gmail.com"]'), alt: [...document.querySelectorAll('img')].every(i => i.hasAttribute('alt') && (i.alt || i.closest('.paises, .ajuda'))), ld: (() => { try { return JSON.parse(document.querySelector('script[type="application/ld+json"]').textContent)['@type']; } catch (e) { return ''; } })() }));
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
  confere(est.form === 1 && est.ig && est.mail, 'contato: com Instagram e e-mail; um só formulário, o Monte a sua mensagem');
  const mt = await q.evaluate(() => { const f = document.getElementById('monta'); return { act: f.getAttribute('action'), met: f.getAttribute('method'), base: f.dataset.waBase, labels: [...f.querySelectorAll('input,select')].every(i => i.closest('label')) }; });
  confere(mt.act === null && mt.met === null && mt.base === 'https://wa.me/' + WA && mt.labels && fs.readFileSync(path.join(SITE, 'assets/contato.js'), 'utf8').includes('preventDefault'), 'contato (v93): Monte a sua mensagem só abre o WhatsApp, sem envio ao site, cada campo com rótulo');
  confere(est.ld === 'ProfessionalService' && /<link rel="canonical" href="https:\/\/controlrr\.com\.br\/">/.test(html), 'busca: canonical no domínio e dados estruturados válidos');
  await q.screenshot({ path: path.join(OUT, 'computador.png'), fullPage: true });
  await q.close();

  // 4. Origem do contato: só quando vem de link
  const o = await b.newPage({ reducedMotion: 'reduce' });
  await o.goto(BASE + '/index.html?origem=ig&utm_content=reel-margem');
  const or = await o.evaluate(() => [...document.querySelectorAll('a[data-wa]')].map(a => decodeURIComponent(a.href).endsWith('[Origem: ig/reel-margem]')));
  await o.goto(BASE + '/index.html?origem=<script>');
  const suja = await o.evaluate(() => decodeURIComponent(document.querySelector('a[data-wa]').href));
  confere(or.length >= 8 && or.every(Boolean) && !/<|>/.test(suja), 'origem: marca a mensagem quando vem de link e limpa caracteres estranhos');
  await o.close();

  // 4b. Movimento: com animação ligada, todo bloco fica 100% visível ao chegar na tela
  const mv = await b.newPage({ viewport: { width: 1440, height: 900 } });
  await mv.goto(BASE + '/index.html'); await mv.evaluate(() => document.fonts.ready);
  const blocos = await mv.evaluate(() => document.querySelectorAll('[data-rev]').length);
  const invis = [];
  for (let i = 0; i < blocos; i++) {
    await mv.evaluate(i => document.querySelectorAll('[data-rev]')[i].scrollIntoView({ block: 'center' }), i);
    await mv.waitForTimeout(1500);
    const op = await mv.evaluate(i => { const e = document.querySelectorAll('[data-rev]')[i]; return getComputedStyle(e).opacity + '|' + e.innerText.slice(0, 20); }, i);
    if (!op.startsWith('1|')) invis.push(op);
  }
  const contou = await mv.evaluate(() => [...document.querySelectorAll('[data-conta]')].every(e => e.textContent === e.getAttribute('data-conta')));
  confere(await mv.evaluate(() => document.documentElement.classList.contains('mv')) && invis.length === 0 && contou, 'movimento: ' + blocos + ' blocos entram ao rolar e terminam 100% visíveis, números terminam no valor certo' + (invis.length ? ' (' + invis[0] + ')' : ''));
  await mv.goto(BASE + '/index.html?movimento=0');
  confere(!(await mv.evaluate(() => document.documentElement.classList.contains('mv'))), 'movimento: ?movimento=0 desliga');
  await mv.close();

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
