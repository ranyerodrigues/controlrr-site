// Driver do site da ControlRR: serve site/ num servidor local e executa passos no Chromium.
// Uso (a partir da raiz do repositório):
//   node .claude/skills/run-controlrr-site/driver.mjs [--page index.html] [--mobile] [--motion]
//        [--fill 'seletor=valor'] [--click 'seletor'] [--key 'Tecla'] [--text 'seletor']
//        [--shot arquivo.png] [--sel 'seletor'] [--full] [--serve]
// Os passos rodam na ordem em que aparecem. --sel limita a próxima --shot a um elemento.
import http from 'http';
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const SITE = path.join(ROOT, 'site');
const require = createRequire(path.join(ROOT, 'package.json'));
const { chromium } = require('playwright');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain' };

const server = http.createServer((req, res) => {
  let f = path.join(SITE, decodeURIComponent(req.url.split('?')[0]));
  if (!f.startsWith(SITE)) { res.writeHead(403); return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
  if (!fs.existsSync(f)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});

const a = process.argv.slice(2);
const opt = n => { const i = a.indexOf(n); return i >= 0 ? a[i + 1] : null; };
const port = a.includes('--serve') ? (+opt('--port') || 8080) : 0;
await new Promise(r => server.listen(port, r));
const BASE = 'http://localhost:' + server.address().port;
if (a.includes('--serve')) { console.log('servindo site/ em ' + BASE + ' (Ctrl-C para parar)'); await new Promise(() => {}); }

const mobile = a.includes('--mobile');
const b = await chromium.launch();
const ctx = await b.newContext(mobile
  ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
  : { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const p = await ctx.newPage();
if (!a.includes('--motion')) await p.emulateMedia({ reducedMotion: 'reduce' });
const errs = [], ext = [];
p.on('pageerror', e => errs.push(e.message));
await p.route('**/*', r => { const u = r.request().url(); if (!u.startsWith(BASE)) { ext.push(u); return r.abort(); } return r.continue(); });
await p.goto(BASE + '/' + (opt('--page') || 'index.html'));
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(600);

let sel = null;
for (let i = 0; i < a.length; i++) {
  const v = a[i + 1];
  if (a[i] === '--fill') { const k = v.lastIndexOf('='); await p.fill(v.slice(0, k), v.slice(k + 1)); console.log('fill ' + v); }
  else if (a[i] === '--click') { await p.click(v); console.log('click ' + v); }
  else if (a[i] === '--key') { await p.keyboard.press(v); console.log('key ' + v); }
  else if (a[i] === '--text') { console.log('text ' + v + ' => ' + (await p.locator(v).first().innerText()).replace(/\s+/g, ' ').trim()); }
  else if (a[i] === '--sel') sel = v;
  else if (a[i] === '--shot') {
    await p.waitForTimeout(300);
    const out = path.resolve(v); fs.mkdirSync(path.dirname(out), { recursive: true });
    if (sel) { await p.locator(sel).first().scrollIntoViewIfNeeded(); await p.locator(sel).first().screenshot({ path: out }); }
    else await p.screenshot({ path: out, fullPage: a.includes('--full') });
    console.log('shot ' + out + (sel ? ' (' + sel + ')' : '')); sel = null;
  }
}
console.log(errs.length ? 'ERROS JS: ' + errs.join(' | ') : 'sem erros de JavaScript');
if (ext.length) console.log('chamadas externas bloqueadas: ' + ext.join(', '));
await b.close(); server.close();
process.exit(errs.length ? 1 : 0);
