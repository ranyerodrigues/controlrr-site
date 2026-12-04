// Gera o site publicável (index.html + runtime) a partir do canvas Main.dc.html
const fs = require('fs');
const SRC = process.argv[2], OUT = process.argv[3];
const src = fs.readFileSync(SRC, 'utf8');
const js = src.split('data-dc-script')[1].split('>').slice(1).join('>').split('</script>')[0];
let body = src.split('<x-dc>')[1].split('</x-dc>')[0];
const helmet = body.match(/<helmet>([\s\S]*?)<\/helmet>/)[1];
body = body.replace(/<helmet>[\s\S]*?<\/helmet>/, '');
// 0. trava: cada seção precisa abrir e fechar o mesmo número de <div>
for (const m of body.matchAll(/<section id="([\w-]+)"[\s\S]*?<\/section>/g)) {
  let d = 0, min = 0;
  for (const t of m[0].matchAll(/<div\b|<\/div>/g)) { d += t[0] === '</div>' ? -1 : 1; if (d < min) min = d; }
  if (d !== 0 || min < 0) throw new Error('Seção "' + m[1] + '" com <div> desbalanceado (saldo ' + d + ', mínimo ' + min + ')');
}

// 1. eventos -> atributos de dados
body = body.replace(/\sonClick="\{\{\s*([\w.]+)\s*\}\}"/g, ' data-on-click="$1"');
body = body.replace(/\sonChange="\{\{\s*([\w.]+)\s*\}\}"/g, ' data-on-input="$1"');

// 2. ajustes de publicação
const R = (a, b, n = 1) => { const c = body.split(a).length - 1; if (c !== n) throw new Error('match ' + c + ': ' + a.slice(0, 70)); body = body.split(a).join(b); };
R('/_blob/4c652dffb3ae1dfcbd0c1537fd2f0731', 'assets/logo-controlrr-negativo.svg', 1);
R('/_blob/24c467417c48468e616e6dea6b0b7657', 'assets/logo-controlrr.svg', 1);
R('<form style="', '<form id="form-contato" name="contato" method="POST" action="obrigado.html" data-netlify="true" netlify-honeypot="bot-field" style="');
R('<label style="display: flex; flex-direction: column; gap: 6px; font-size: 14px; font-weight: 600">Seu nome',
  '<input type="hidden" name="form-name" value="contato"><p hidden><label>Não preencha<input name="bot-field"></label></p><label style="display: flex; flex-direction: column; gap: 6px; font-size: 14px; font-weight: 600">Seu nome');
R('<input class="fin" type="text" autocomplete="name">', '<input class="fin" type="text" name="nome" autocomplete="name" maxlength="80" required>');
R('<input class="fin" type="text" placeholder="Ex.: loja de materiais">', '<input class="fin" type="text" name="empresa" placeholder="Ex.: loja de materiais" maxlength="120">');
R('<input class="fin" type="tel" placeholder="(31) 9 0000-0000">', '<input class="fin" type="tel" name="whatsapp" autocomplete="tel" inputmode="tel" placeholder="(31) 9 0000-0000" pattern="[0-9()+ .-]{10,20}" title="Telefone com DDD, só números e sinais" maxlength="20" required>');
R('<textarea class="fin" rows="3"></textarea>', '<textarea class="fin" name="mensagem" rows="3" maxlength="1000"></textarea>');
R('<input type="checkbox" style="', '<input type="checkbox" name="consentimento" value="sim" required style="');
R('<button class="btn-v" type="button" style="background: #111A15; color: #F6F7F8; border: 0;', '<button class="btn-v" type="submit" style="background: #111A15; color: #F6F7F8; border: 0;');
// contato: WhatsApp escondido até configurar; agendar leva ao formulário
R('<a class="btn-v" href="#contato" style="background: #111A15; color: #F6F7F8; text-decoration: none; font-weight: 700; padding: 14px 22px; border-radius: 12px; min-height: 50px; box-sizing: border-box; display: inline-flex; align-items: center">Falar no WhatsApp</a>',
  '<a class="btn-v" id="c-wa" hidden href="#contato" target="_blank" rel="noopener noreferrer" style="background: #111A15; color: #F6F7F8; text-decoration: none; font-weight: 700; padding: 14px 22px; border-radius: 12px; min-height: 50px; box-sizing: border-box; display: inline-flex; align-items: center">Falar no WhatsApp</a>');
R('<a class="btn-o2" href="#contato" style="border: 1.5px solid #111A15; color: #111A15; text-decoration: none; font-weight: 600; padding: 14px 22px;',
  '<a class="btn-v" id="c-ag" href="#form-contato" style="background: #111A15; border: 1.5px solid #111A15; color: #F6F7F8; text-decoration: none; font-weight: 700; padding: 14px 22px;');
R('<a class="fwa" href="#contato"', '<a class="fwa" id="f-wa" hidden target="_blank" rel="noopener noreferrer" href="#contato"');

// 3. motor de template (o mesmo no Node e no navegador)
const ENGINE = `function crrGet(o,p){return p.split('.').reduce(function(a,k){return a==null?a:a[k]},o)}
function crrEsc(x){return String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
function crrRender(t,v){
t=t.replace(/<sc-for list="\\{\\{\\s*([\\w.]+)\\s*\\}\\}" as="(\\w+)"[^>]*>([\\s\\S]*?)<\\/sc-for>/g,function(m,l,as,inner){var arr=crrGet(v,l)||[];return arr.map(function(it,i){
 return inner.replace(new RegExp('data-on-(\\\\w+)="'+as+'\\\\.','g'),function(mm,ev){return 'data-on-'+ev+'="'+l+'.'+i+'.'}).replace(new RegExp('\\\\{\\\\{\\\\s*'+as+'\\\\.([\\\\w.]+)\\\\s*\\\\}\\\\}','g'),function(mm,p){var r=crrGet(it,p);return typeof r==='function'?'':crrEsc(r)})}).join('')});
t=t.replace(/<sc-if value="\\{\\{\\s*([\\w.]+)\\s*\\}\\}"[^>]*>([\\s\\S]*?)<\\/sc-if>/g,function(m,k,inner){return crrGet(v,k)?inner:''});
return t.replace(/\\{\\{\\s*([\\w.$]+)\\s*\\}\\}/g,function(m,k){var r=crrGet(v,k);return (r==null||typeof r==='function')?'':crrEsc(r)});}`;
eval(ENGINE);
global.DCLogic = class { constructor(p) { this.props = p || {}; this.state = {}; } setState(x) { Object.assign(this.state, x); } };
const C = eval(js + ';Component');
const vals = new C({}).renderVals();

// seções interativas: guardar o miolo como template
const DYN = ['topo', 'simulador'];
const tpls = {};
for (const id of DYN) {
  const start = body.indexOf('<section id="' + id + '"');
  if (start < 0) continue; // seção não existe nesta página
  const open = body.indexOf('>', start) + 1;
  const end = body.indexOf('</section>', open);
  tpls[id] = body.slice(open, end);
}
const staticBody = crrRender(body, vals);
if (/\{\{|<sc-/.test(staticBody)) throw new Error('template residue');

const path = require('path');
const DIR = path.dirname(OUT);
// cada página tem o seu script: index.html -> app.js; simulador.html -> app-simulador.js
const PAGE = path.basename(OUT, '.html');
const APP = PAGE === 'index' ? 'app.js' : 'app-' + PAGE + '.js';
// Endereço publicado hoje (GitHub Pages). Quando o domínio controlrr.com.br estiver no ar, troque só esta linha.
const SITE_URL = 'https://ranyerodrigues.github.io/controlrr-site/';
// A política de segurança do _headers só vale no Netlify; no GitHub Pages ela entra por <meta>.
// frame-ancestors não funciona em <meta>; upgrade-insecure-requests atrapalharia o teste local (o Pages já força https).
const CSP_META = fs.readFileSync(path.join(__dirname, '..', 'site', '_headers'), 'utf8')
  .match(/Content-Security-Policy: (.*)/)[1].split(';').map(x => x.trim()).filter(x => x && !/^(frame-ancestors|upgrade-insecure-requests)/.test(x)).join('; ');
const META = PAGE === 'simulador'
  ? { t: 'Simulador de faturamento mínimo · ControlRR', d: 'Descubra quanto sua empresa precisa faturar para não ter prejuízo. Três números aproximados, nada é enviado.', u: SITE_URL + 'simulador.html' }
  : { t: 'ControlRR · Gestão de custos para pequenas e médias empresas', d: 'Descubra quanto sobra de cada venda. Diagnóstico de custos e preços para pequenas e médias empresas, 100% online.', u: SITE_URL };
const FONTFACE = `@font-face{font-family:'Manrope';font-style:normal;font-weight:200 800;font-display:swap;src:url(assets/fonts/manrope-latin-wght-normal.woff2) format('woff2')}
@font-face{font-family:'Inter';font-style:normal;font-weight:100 900;font-display:swap;src:url(assets/fonts/inter-latin-wght-normal.woff2) format('woff2')}`;
const helmetLocal = helmet.replace(/<link[^>]*fonts\.googleapis[^>]*>/g, '');
if (/https?:\/\//.test(helmetLocal.replace(/xmlns="[^"]*"/g,''))) throw new Error('external url in helmet');
const head = `<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${CSP_META}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${META.t}</title>
<meta name="description" content="${META.d}">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="theme-color" content="#111A15">
<meta property="og:title" content="ControlRR · Gestão de custos">
<meta property="og:description" content="Você vende bem. Mas sabe quanto sobra? Diagnóstico de custos e preços para pequenas e médias empresas.">
<meta property="og:image" content="${SITE_URL}assets/og-image.png">
<meta property="og:url" content="${META.u}">
<link rel="icon" href="assets/simbolo.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/apple-touch-icon.png">
<link rel="preload" href="assets/fonts/manrope-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/inter-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>${FONTFACE}</style>
${helmetLocal}
<style>[hidden]{display:none!important}html{scroll-behavior:smooth}section,form{scroll-margin-top:16px}@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}*{transition:none!important;animation:none!important}}</style>`;

const APP_JS = `'use strict';
${ENGINE}
var CRR_TPL=${JSON.stringify(tpls).replace(/</g, '\\u003c')};
function DCLogic(p){this.props=p||{};this.state={}}
DCLogic.prototype.setState=function(x){Object.assign(this.state,x);crrPaint()};
${js.replace('class Component extends DCLogic {', 'class Component extends DCLogic {').trim()}
var crrC=new Component({}),crrV=null;
function crrPaint(){var a=document.activeElement,key=a&&(a.getAttribute('data-on-input')||a.getAttribute('data-on-click'));
crrV=crrC.renderVals();Object.keys(CRR_TPL).forEach(function(id){var s=document.getElementById(id);if(s)s.innerHTML=crrRender(CRR_TPL[id],crrV)});
if(key){var n=document.querySelector('[data-on-input="'+key+'"],[data-on-click="'+key+'"]');if(n){if(a.getAttribute('data-on-input')){n.replaceWith(a);a.focus({preventScroll:true})}else n.focus({preventScroll:true})}}}
crrV=crrC.renderVals();
document.addEventListener('click',function(e){var t=e.target.closest('[data-on-click]');if(!t)return;var f=crrGet(crrV,t.getAttribute('data-on-click'));if(typeof f==='function')f(e)});
document.addEventListener('input',function(e){var t=e.target.closest('[data-on-input]');if(!t)return;var f=crrGet(crrV,t.getAttribute('data-on-input'));if(typeof f==='function')f({target:t})});
(function(){var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;if(rm||!('IntersectionObserver' in window))return;
function fmt(n,t){var neg=/^[−-]/.test(t);return (neg?'−':'')+'R$ '+Math.round(n).toLocaleString('pt-BR');}
function count(el){var t=el.textContent.trim(),v=Number(t.replace(/[^0-9]/g,''));if(!v)return;var t0=null,d=900;
function step(ts){if(!t0)t0=ts;var p=Math.min(1,(ts-t0)/d),e=1-Math.pow(1-p,3);el.textContent=fmt(v*e,t);if(p<1)requestAnimationFrame(step);else el.textContent=t;}requestAnimationFrame(step);}
var seen=new WeakSet();var io=new IntersectionObserver(function(es){es.forEach(function(en){if(!en.isIntersecting)return;var el=en.target;io.unobserve(el);
if(el.id==='simulador'){el.classList.add('anim');setTimeout(function(){el.classList.remove('anim')},1600);var c=el.querySelector('.cnt');if(c)count(c);}else count(el);});},{threshold:.35});
var sim=document.getElementById('simulador');if(sim)io.observe(sim);var ph=document.querySelector('#topo .ph-act');if(ph){var box=ph.parentNode;box.classList.add('ph-anim');}document.querySelectorAll('#topo .cnt').forEach(function(e){io.observe(e)});})();
`;
// contato vem de config/contato.json (vazio = botão escondido)
let CONTATO = {whatsapp:'', agenda:''};
const CFG = path.join(__dirname, '..', 'config', 'contato.json');
if (fs.existsSync(CFG)) CONTATO = Object.assign(CONTATO, JSON.parse(fs.readFileSync(CFG, 'utf8')));
const CFG_JS = `/* CONFIGURAÇÃO DE CONTATO DA CONTROLRR
   Preencha e publique. Vazio = botão escondido.
   whatsapp: só números, com DDI e DDD. Ex.: '5531900000000'
   agenda: link https completo (Calendly, Google Agenda etc.) */
/* CONFIGURAÇÃO DE CONTATO: preencha e publique. Vazio = botão escondido. */
var CRR_CONTATO=${JSON.stringify(CONTATO)};
(function(){var w=String(CRR_CONTATO.whatsapp).replace(/\\D/g,''),a=String(CRR_CONTATO.agenda);
if(w){var u='https://wa.me/'+w+'?text='+encodeURIComponent('Olá! Vim pelo site da ControlRR e quero entender melhor os números do meu negócio.');['c-wa','f-wa'].forEach(function(id){var e=document.getElementById(id);if(e){e.href=u;e.hidden=false}});var g0=document.getElementById('c-ag');if(g0){g0.classList.remove('btn-v');g0.classList.add('btn-o2');g0.style.background='transparent';g0.style.borderColor='#111A15';g0.style.color='#111A15';g0.style.fontWeight='600'}}
if(/^https:\\/\\//.test(a)){var g=document.getElementById('c-ag');if(g){g.href=a;g.target='_blank';g.rel='noopener noreferrer';g.textContent='Agendar conversa grátis'}}
// O GitHub Pages não recebe formulário (só o Netlify). Lá, o envio vira mensagem de WhatsApp ou um aviso com outro canal.
var fm=document.getElementById('form-contato');if(fm&&/(^|\\.)github\\.io$/.test(location.hostname)){fm.addEventListener('submit',function(e){e.preventDefault();var d=new FormData(fm);
if(w){var t='Olá! Vim pelo site da ControlRR.\\nNome: '+d.get('nome')+(d.get('empresa')?'\\nEmpresa: '+d.get('empresa'):'')+(d.get('mensagem')?'\\nO que mais preocupa: '+d.get('mensagem'):'');window.open('https://wa.me/'+w+'?text='+encodeURIComponent(t),'_blank','noopener');return}
var av=document.getElementById('form-aviso');if(!av){av=document.createElement('p');av.id='form-aviso';av.setAttribute('role','status');av.style.cssText='margin:0;padding:14px 16px;border-radius:12px;background:#FDF3E1;color:#101914;font-size:15px;line-height:1.5;border:1px solid #C98A12';
av.appendChild(document.createTextNode('O envio por este formulário ainda não está ativo. Enquanto isso, fale comigo pelo Instagram: '));var l=document.createElement('a');l.href='https://www.instagram.com/controlrr.consultoria/';l.target='_blank';l.rel='noopener noreferrer';l.textContent='@controlrr.consultoria';l.style.color='#083B2A';l.style.fontWeight='700';av.appendChild(l);fm.appendChild(av)}av.scrollIntoView({block:'nearest'})})}
var fw=document.getElementById('f-wa'),ct=document.getElementById('contato');if(w&&fw&&ct&&'IntersectionObserver' in window){new IntersectionObserver(function(es){fw.hidden=es[0].isIntersecting}).observe(ct)}})();
`;
fs.mkdirSync(path.join(DIR,'assets'),{recursive:true});
fs.writeFileSync(path.join(DIR,'assets',APP), APP_JS);
fs.writeFileSync(path.join(DIR,'assets','contato.js'), CFG_JS);
const scripts = `<script src="assets/${APP}"></script>\n<script src="assets/contato.js"></script>\n<script src="assets/lenis.min.js"></script>\n<script src="assets/efeitos.js"></script>\n<script src="assets/conta.js"></script>`;
fs.writeFileSync(OUT, `<!doctype html>\n<html lang="pt-BR">\n<head>\n${head}\n</head>\n<body>\n${staticBody}\n${scripts}\n</body>\n</html>\n`);
console.log('ok', fs.statSync(OUT).size);
