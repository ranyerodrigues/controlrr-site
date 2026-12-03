'use strict';
function crrGet(o,p){return p.split('.').reduce(function(a,k){return a==null?a:a[k]},o)}
function crrEsc(x){return String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
function crrRender(t,v){
t=t.replace(/<sc-for list="\{\{\s*([\w.]+)\s*\}\}" as="(\w+)"[^>]*>([\s\S]*?)<\/sc-for>/g,function(m,l,as,inner){var arr=crrGet(v,l)||[];return arr.map(function(it,i){
 return inner.replace(new RegExp('data-on-(\\w+)="'+as+'\\.','g'),function(mm,ev){return 'data-on-'+ev+'="'+l+'.'+i+'.'}).replace(new RegExp('\\{\\{\\s*'+as+'\\.([\\w.]+)\\s*\\}\\}','g'),function(mm,p){var r=crrGet(it,p);return typeof r==='function'?'':crrEsc(r)})}).join('')});
t=t.replace(/<sc-if value="\{\{\s*([\w.]+)\s*\}\}"[^>]*>([\s\S]*?)<\/sc-if>/g,function(m,k,inner){return crrGet(v,k)?inner:''});
return t.replace(/\{\{\s*([\w.$]+)\s*\}\}/g,function(m,k){var r=crrGet(v,k);return (r==null||typeof r==='function')?'':crrEsc(r)});}
var CRR_TPL={"topo":"\n\u003cdiv class=\"orbs\" aria-hidden=\"true\">\u003cspan class=\"ob ob-g1\" data-px=\"0.12\">\u003c/span>\u003cspan class=\"ob ob-w\" data-px=\"0.06\">\u003c/span>\u003cspan class=\"ob ob-g2\" data-px=\"0.2\">\u003c/span>\u003cspan class=\"ob ob-disc\" data-px=\"0.04\">\u003c/span>\u003cspan class=\"ob ob-ring\" data-px=\"0.09\">\u003c/span>\u003c/div>\n\u003cdiv class=\"wrap tp\">\n\u003cdiv class=\"tp-txt rv\">\n\u003cp class=\"eyb\">Gestão de custos para pequenas e médias empresas\u003c/p>\n\u003ch1>Eu faço a conta do seu negócio.\u003c/h1>\n\u003cp class=\"lead\">Você continua cuidando das vendas. Eu organizo os números que você já tem e mostro, num painel simples, quanto sobra e o que fazer.\u003c/p>\n\u003cdiv class=\"tp-btn\">\n\u003ca class=\"btn-v\" href=\"#contato\">Agendar conversa grátis\u003c/a>\n\u003ca class=\"btn-o2\" href=\"#conta\">Ver como é a conta\u003c/a>\n\u003c/div>\n\u003cul class=\"tp-ok\">\n\u003cli>Primeira conversa sem custo\u003c/li>\n\u003cli>100% online\u003c/li>\n\u003cli>Dados em sigilo\u003c/li>\n\u003c/ul>\n\u003c/div>\n\u003cdiv class=\"tp-esc rv\">\n\u003cdiv class=\"tp-esc-h\">\u003ch2>Em que degrau você está?\u003c/h2>\u003cp>Cada degrau revela um número da sua empresa. Toque no degrau que você já domina.\u003c/p>\u003c/div>\n\u003col class=\"esc\">\n\u003cli class=\"d1\">\u003cbutton type=\"button\" class=\"esc-b\" data-esc=\"1\" aria-pressed=\"false\">\u003cspan class=\"esc-n\">1\u003c/span>\u003cb>Sei quanto vendi.\u003c/b>\u003cspan class=\"esc-v\">R$ 50.000\u003csmall>faturamento do mês\u003c/small>\u003c/span>\u003c/button>\u003c/li>\n\u003cli class=\"d2\">\u003cbutton type=\"button\" class=\"esc-b\" data-esc=\"2\" aria-pressed=\"false\">\u003cspan class=\"esc-n\">2\u003c/span>\u003cb>Sei quanto gastei.\u003c/b>\u003cspan class=\"esc-v\">R$ 45.500\u003csmall>custos variáveis + fixos\u003c/small>\u003c/span>\u003c/button>\u003c/li>\n\u003cli class=\"d3\">\u003cbutton type=\"button\" class=\"esc-b\" data-esc=\"3\" aria-pressed=\"false\">\u003cspan class=\"esc-n\">3\u003c/span>\u003cb>Sei quanto sobra de cada venda.\u003c/b>\u003cspan class=\"esc-v\">R$ 41\u003csmall>de cada R$ 100 (margem)\u003c/small>\u003c/span>\u003c/button>\u003c/li>\n\u003cli class=\"d4\">\u003cbutton type=\"button\" class=\"esc-b\" data-esc=\"4\" aria-pressed=\"false\">\u003cspan class=\"esc-n\">4\u003c/span>\u003cb>Sei quanto preciso vender para não ter prejuízo.\u003c/b>\u003cspan class=\"esc-v\">R$ 39 mil\u003csmall>faturamento mínimo\u003c/small>\u003c/span>\u003c/button>\u003c/li>\n\u003cli class=\"d5\">\u003cbutton type=\"button\" class=\"esc-b\" data-esc=\"5\" aria-pressed=\"false\">\u003cspan class=\"esc-n\">5\u003c/span>\u003cb>Decido preço, compra e promoção pelos números.\u003c/b>\u003cspan class=\"esc-v\">R$ 4.500\u003csmall>de resultado no mês\u003c/small>\u003c/span>\u003c/button>\u003c/li>\n\u003c/ol>\n\u003cdiv class=\"esc-out\" data-esc=\"out\" aria-live=\"polite\">\u003cp class=\"esc-msg\">É comum parar no degrau 2. Não é falta de esforço: é que ninguém fez a conta junto com você. \u003cb>Eu te levo até o 5.\u003c/b>\u003c/p>\u003c/div>\n\u003cp class=\"esc-ex\">Números do exemplo de uma loja, os mesmos da conta abaixo.\u003c/p>\n\u003c/div>\n\u003c/div>\n"};
function DCLogic(p){this.props=p||{};this.state={}}
DCLogic.prototype.setState=function(x){Object.assign(this.state,x);crrPaint()};
class Component extends DCLogic {
constructor(p){super(p);this.state={view:0,etab:0,fat:120000,gasto:68,fixos:34000,preset:0,sel:-1,ind:0.5,imp:6,tax:4,luc:20};}
renderVals() {
var s=this.state, self=this;
function num(x,d){var n=Number(x);return isFinite(n)?n:d;}
var fat=Math.max(0,num(s.fat,0)), g=Math.min(99,Math.max(0,num(s.gasto,0))), fx=Math.max(0,num(s.fixos,0));
var mc=(100-g)/100, pe=mc>0?fx/mc:0;
function brl(n){var r=Math.round(n);return (r<0?'−':'')+'R$ '+Math.abs(r).toLocaleString('pt-BR');}
function brl2(n){return 'R$ '+n.toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});}
function mil(n){var k=n/1000;return (k>=100?Math.round(k):Math.round(k*10)/10).toLocaleString('pt-BR');}
var f=[0.82,0.88,0.97,0.91,1.00,1.06,0.92,0.99,1.14,1.08,1.03,1.10];
var nomes=['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez'];
var longos=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
var vals=f.map(function(x){return fat*x;});
var top=Math.max(Math.max.apply(null,vals), pe, 1)*1.08;
var raw=top/5, e=Math.pow(10,Math.floor(Math.log10(raw))), st=[1,2,2.5,5,10].map(function(k){return k*e;}).filter(function(c){return c>=raw;})[0];
var ymax=Math.ceil(top/st)*st;
function pc(v){return Math.round(Math.max(0,Math.min(v,ymax))/ymax*1000)/10+'%';}
var ticks=[];for(var y=0;y<=ymax+0.1;y+=st){ticks.push({b:pc(y),l:mil(y)});}
var sel=(typeof s.sel==='number')?s.sel:-1, below=0, ano=0, lucros=[];
var months=vals.map(function(v,k){var lucro=v*mc-fx;lucros.push(lucro);ano+=lucro;var neg=lucro<0;if(neg)below++;var on=sel===k;
return {k:k,n:nomes[k],i:nomes[k].charAt(0),h:pc(v),v:mil(v),c:neg?'#BE123C':'#177245',on:on,op:(sel<0||on)?1:0.35,sh:on?'0 0 0 3px #111A15':'none',
lab:longos[k]+': faturamento de '+brl(v)+', '+(neg?'prejuízo de ':'lucro de ')+brl(Math.abs(lucro)),
pick:function(){self.setState({sel:self.state.sel===k?-1:k});}};});
var PS=[{label:'Comércio',fat:120000,gasto:68,fixos:34000},{label:'Serviços',fat:45000,gasto:30,fixos:28000},{label:'Indústria',fat:250000,gasto:62,fixos:85000},{label:'Alimentação',fat:80000,gasto:66,fixos:26000}];
var out={};var et=(typeof s.etab==='number')?s.etab:0;var ptb=(typeof s.ptab==='number')?s.ptab:2;[0,1,2,3].forEach(function(n){out['pc'+n]=ptb===n?'pon':'';out['pp'+n]=ptb===n;out['pt'+n]=function(){self.setState({ptab:n});};});var PH=[['Relatório do mês','Loja exemplo, outubro'],['Custo e preço','Produto A'],['Para onde vai o dinheiro','Produto A'],['Consumo e estoque','Semana de exemplo']];out.phK=PH[ptb][0];out.phT=PH[ptb][1];[0,1,2].forEach(function(n){out['ec'+n]=et===n?'eon':'';out['ep'+n]=et===n;out['et'+n]=function(){self.setState({etab:n});};});
out.presets=PS.map(function(x,k){var on=s.preset===k;return {label:x.label,on:on,bg:on?'#111A15':'#FFFFFF',fg:on?'#F6F7F8':'#111A15',bd:on?'#111A15':'#D5DBE1',pick:function(){self.setState({fat:x.fat,gasto:x.gasto,fixos:x.fixos,preset:k,sel:-1});}};});
var view=(s.view===1)?1:0;
out.cvpOn=view===0;out.monOn=view===1;out.vp0=view===0;out.vp1=view===1;
out.vt0=function(){self.setState({view:0});};out.vt1=function(){self.setState({view:1,sel:-1});};
function nice(r){var e=Math.pow(10,Math.floor(Math.log10(r)));return [1,2,2.5,5,10].map(function(k){return k*e;}).filter(function(c){return c>=r;})[0];}
function tc(x){return fx+x*g/100;}
var xm=Math.max(mc>0?pe*2:fat*1.5,fat*1.15,10000),xs=nice(xm/5),xmax=Math.ceil(xm/xs)*xs;
var ym=Math.max(xmax,tc(xmax))*1.02,ys=nice(ym/5),ymx=Math.ceil(ym/ys)*ys;
function X(v){return Math.round(v/xmax*10000)/100;}function Y(v){return Math.round((100-v/ymx*100)*100)/100;}function B(v){return Math.round(v/ymx*10000)/100+'%';}
var fy=Y(fx),ty=Y(tc(xmax)),ry=Y(xmax);
out.pFix='0,100 100,100 100,'+fy+' 0,'+fy;out.pVar='0,'+fy+' 100,'+fy+' 100,'+ty;
out.lFix='0,'+fy+' 100,'+fy;out.lTot='0,'+fy+' 100,'+ty;out.lRev='0,100 100,'+ry;
if(mc>0){var px=X(pe),py=Y(pe);out.pLoss='0,100 '+px+','+py+' 0,'+fy;out.pProf=px+','+py+' 100,'+ry+' 100,'+ty;out.peXn=px;out.peYn=py;out.peX=px+'%';out.peY=B(pe);out.peTx=px<28?'calc(-100% + 0px)':(px>72?'-100%':'-50%');out.peTx=px<28?'-10%':out.peTx;}
else{out.pLoss='0,100 100,'+ry+' 100,'+ty+' 0,'+fy;out.pProf='';out.peXn=-10;out.peYn=100;out.peX='-200px';out.peY='0%';out.peTx='0px';}
out.fxB=B(fx);out.totB=B(tc(xmax));out.revB=B(xmax);out.totDy='18px';out.revDy='-4px';
var cf=Math.min(fat,xmax),cr=fat*mc-fx,cx0=X(cf);
out.curX=cx0;out.curXp=cx0+'%';out.curTx=cx0>72?'-100%':(cx0<28?'0%':'-50%');
out.curTxt='Suas vendas: '+(cr>=0?'lucro de ':'prejuízo de ')+brl(Math.abs(cr));out.curBg=cr>=0?'#22A06B':'#FB7185';out.curFg='#0E1113';
out.cx=[];for(var v=0;v<=xmax+0.1;v+=xs){out.cx.push({x:X(v)+'%',l:mil(v),tx:v===0?'0%':(v>=xmax-0.1?'-100%':'-50%')});}
out.cy=[];for(var w=0;w<=ymx+0.1;w+=ys){out.cy.push({b:B(w),l:mil(w)});}
out.xmaxV=xmax;
out.cvpLabel='Ponto de equilíbrio em '+(mc>0?brl(pe):'nenhum valor')+' de vendas por mês. Com vendas de '+brl(fat)+', '+(cr>=0?'lucro de ':'prejuízo de ')+brl(Math.abs(cr))+'.';
out.pickX=function(e){var t=e&&e.target;var el=t&&t.closest?t.closest('.cvp-hit'):null;if(!el)return;var r=el.getBoundingClientRect();var q=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width));self.setState({fat:Math.round(q*xmax/1000)*1000,preset:-1});};
out.hint=view===0?'Arraste a barra para testar outro faturamento.':'Toque numa barra para ver o resultado do mês.';
var WF=fat,WV=WF*g/100,WA=WF-WV,WS=WA-fx,wmin=Math.min(0,WA,WS),whi=Math.max(WF,1),wlo=wmin<0?wmin-(whi-wmin)*0.12:0,wrg=(whi-wlo)||1;
function WT(v){return Math.round((whi-v)/wrg*10000)/100;}
function wk(v){return (Math.round(v/100)/10).toLocaleString('pt-BR',{maximumFractionDigits:1});}
function wb(a,b,c,lab,nm,neg,lvl,vc){var t=WT(Math.max(a,b)),h=Math.abs(a-b)/wrg*100;return {top:t+'%',h:'max(3px, '+(Math.round(h*100)/100)+'%)',c:c,v:lab,vc:vc,vt:(neg?Math.min(100,t+h):t)+'%',vtr:neg?'translateY(6px)':'translateY(calc(-100% - 6px))',ct:(lvl===null?0:WT(lvl))+'%',cd:lvl===null?'none':'block',zt:WT(0)+'%',n:nm};}
out.wf=[wb(0,WF,'#111A15','R$ '+wk(WF)+' mil','Faturamento',false,WF,'#111A15'),
wb(WA,WF,'#64748B','−R$ '+wk(WV)+' mil','Custos variáveis',WA<0,WA,'#475569'),
wb(WS,WA,'#A8B4C2','−R$ '+wk(fx)+' mil','Gastos fixos',false,WS,'#475569'),
wb(Math.min(0,WS),Math.max(0,WS),WS>=0?'#177245':'#BE123C',(WS<0?'−':'')+'R$ '+wk(Math.abs(WS))+' mil',WS>=0?'Lucro':'Prejuízo',WS<0,null,WS>=0?'#177245':'#BE123C')];
out.wfLabel='Faturamento de '+brl(WF)+', menos '+brl(WV)+' de custos variáveis e '+brl(fx)+' de gastos fixos: '+(WS>=0?'lucro de ':'prejuízo de ')+brl(Math.abs(WS))+'.';
if(mc>0){var mmx=Math.max(WF,pe)*1.2;out.mtW=Math.round(WF/mmx*1000)/10+'%';out.mtP=Math.round(pe/mmx*1000)/10+'%';out.mtC=WF>=pe?'#177245':'#BE123C';out.mtTxt=WF>=pe?'R$ '+wk(WF-pe)+' mil acima do faturamento mínimo':'Faltam R$ '+wk(pe-WF)+' mil para o faturamento mínimo';}
else{out.mtW='100%';out.mtP='-200px';out.mtC='#BE123C';out.mtTxt='Com esse gasto a cada R$ 100, nenhum faturamento paga os fixos.';}
if(view===0){out.resLabel='Resultado do negócio';out.resVal=brl(cr);out.resColor=cr>=0?'#111A15':'#BE123C';out.resSub='É daqui que sai a sua retirada.';}
else if(sel<0){out.resLabel='Resultado no ano';out.resVal=brl(ano);out.resColor=ano>=0?'#111A15':'#BE123C';out.resSub='Soma dos 12 meses';}
else{var lm=lucros[sel];out.resLabel='Resultado em '+longos[sel];out.resVal=brl(lm);out.resColor=lm>=0?'#111A15':'#BE123C';out.resSub='Faturamento de R$ '+mil(vals[sel])+' mil no mês';}
// Composição de custo do Produto A (entregas)
var ind=Math.max(0,num(s.ind,0)), imp=Math.max(0,num(s.imp,0)), tax=Math.max(0,num(s.tax,0)), luc=Math.max(0,num(s.luc,0));
var ins=6.20+2.10+1.30, mo=1.90, fxu=0.90, ctot=ins+mo+fxu+ind, pt=(imp+tax+luc)/100, ok=pt<0.95;
var preco=ok?ctot/(1-pt):0;
var parts=ok?[ins,mo,fxu+ind,preco*(imp+tax)/100,preco*luc/100].map(function(x){return x/preco*100;}):[0,0,0,0,0];
var fl=parts.map(Math.floor), rest=100-fl.reduce(function(a,b){return a+b;},0);
parts.map(function(x,k){return {k:k,r:x-Math.floor(x)};}).sort(function(a,b){return b.r-a.r;}).slice(0,ok?rest:0).forEach(function(o){fl[o.k]++;});
function r2(x){return Math.round(x*100)/100;}var impA=r2(preco*imp/100),taxA=r2(preco*tax/100),lucAbs=ok?r2(r2(preco)-r2(ctot)-impA-taxA):0;var absv=ok?[ins,mo,fxu+ind,impA+taxA,lucAbs]:[0,0,0,0,0];var mkv=ok?Math.round(r2(preco)/r2(ctot)*100)/100:0;out.kc=ok?(fl[0]+fl[1]+fl[2])+'% · '+brl2(ctot):'—';out.kp=ok?'100% · '+brl2(r2(preco)):'—';out.mkConta=ok?'preço '+brl2(r2(preco))+' ÷ custo do produto '+brl2(ctot)+' = '+mkv.toLocaleString('pt-BR',{minimumFractionDigits:2})+'×':'—';[1,2,3,4,5].forEach(function(n){out['w'+n]=fl[n-1]+'%';out['k'+n]=ok?fl[n-1]+'% · '+brl2(absv[n-1]):'—';});
Object.assign(out,{ind:s.ind,imp:s.imp,tax:s.tax,luc:s.luc,
setInd:function(e){self.setState({ind:e.target.value});},setImp:function(e){self.setState({imp:e.target.value});},
setTax:function(e){self.setState({tax:e.target.value});},setLuc:function(e){self.setState({luc:e.target.value});},
indR:brl2(ind),ctot:brl2(ctot),impR:ok?brl2(preco*imp/100):'—',taxR:ok?brl2(preco*tax/100):'—',lucR:ok?brl2(lucAbs):'—',preco:ok?brl2(preco):'—',
barLabel:'De cada R$ 100: insumos '+fl[0]+', mão de obra '+fl[1]+', fixos e indiretas '+fl[2]+', impostos e taxas '+fl[3]+', lucro '+fl[4],
mk:ok?mkv.toLocaleString('pt-BR',{minimumFractionDigits:2})+'×':'—',mkTxt:ok?'Preço ÷ custo de '+brl2(ctot):'',barTxt:ok?'No diagnóstico, mostro como chegar ao preço certo e se o lucro que você quer está sendo atingido.':'Impostos, taxas e lucro somam 95% ou mais da venda: não existe preço que feche essa conta.'});
return Object.assign(out, {
fat:s.fat, gasto:s.gasto, fixos:s.fixos,
setFat:function(e){self.setState({fat:e.target.value,preset:-1});},
setGasto:function(e){self.setState({gasto:e.target.value,preset:-1});},
setFixos:function(e){self.setState({fixos:e.target.value,preset:-1});},
sobra:'R$ '+Math.round(100-g),
pe: mc>0?brl(pe):'—', peK: mc>0?'R$ '+mil(pe)+' mil':'impossível', peH: mc>0?pc(pe):'0%',
months: months, ticks: ticks,
chartLabel: 'Faturamento de 12 meses comparado com o faturamento mínimo de '+brl(pe)+': '+below+' meses abaixo',
faqs:[
{q:'Qual a diferença entre a ControlRR, o contador e um sistema de gestão?',a:'O contador cuida das obrigações fiscais. O sistema guarda os dados, mas exige tempo para virar decisão. Eu uso os mesmos números para decidir com você preço, custo e foco.'},
{q:'A ControlRR faz contabilidade?',a:'Não. Trabalho junto com o seu contador, a partir dos mesmos números. Quando aparece um ponto fiscal, eu sinalizo e encaminho para ele.'},
{q:'Preciso ter um sistema de gestão?',a:'Não. Parto do que você já tem: extratos, notas, planilhas ou o sistema da loja.'},
{q:'Quanto custa?',a:'Depende do porte da empresa e da quantidade de produtos. Passo o valor depois da primeira conversa, antes de qualquer compromisso.'},
{q:'Meus dados ficam seguros?',a:'Sim. Uso os seus dados só no diagnóstico, com sigilo, e não divulgo nenhum número da sua empresa.'}]
});
}
}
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
