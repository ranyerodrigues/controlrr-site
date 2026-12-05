'use strict';
function crrGet(o,p){return p.split('.').reduce(function(a,k){return a==null?a:a[k]},o)}
function crrEsc(x){return String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
function crrRender(t,v){
t=t.replace(/<sc-for list="\{\{\s*([\w.]+)\s*\}\}" as="(\w+)"[^>]*>([\s\S]*?)<\/sc-for>/g,function(m,l,as,inner){var arr=crrGet(v,l)||[];return arr.map(function(it,i){
 return inner.replace(new RegExp('data-on-(\\w+)="'+as+'\\.','g'),function(mm,ev){return 'data-on-'+ev+'="'+l+'.'+i+'.'}).replace(new RegExp('\\{\\{\\s*'+as+'\\.([\\w.]+)\\s*\\}\\}','g'),function(mm,p){var r=crrGet(it,p);return typeof r==='function'?'':crrEsc(r)})}).join('')});
t=t.replace(/<sc-if value="\{\{\s*([\w.]+)\s*\}\}"[^>]*>([\s\S]*?)<\/sc-if>/g,function(m,k,inner){return crrGet(v,k)?inner:''});
return t.replace(/\{\{\s*([\w.$]+)\s*\}\}/g,function(m,k){var r=crrGet(v,k);return (r==null||typeof r==='function')?'':crrEsc(r)});}
var CRR_TPL={"topo":"\n\u003cdiv class=\"wrap tp\">\n\u003cdiv class=\"tp-txt rv\">\n\u003ch1>Eu faço \u003cspan class=\"h1b\">a conta\u003c/span> do seu negócio.\u003c/h1>\n\u003cp class=\"lead\">Estruturo os custos e formo os preços da sua empresa, para você saber quanto sobra em cada venda e onde agir.\u003c/p>\n\u003cdiv class=\"tp-btn\">\n\u003ca class=\"btn-v\" href=\"#contato\">Pedir conversa grátis\u003c/a>\n\u003ca class=\"btn-o2\" href=\"#minimo\">Calcular meu mínimo\u003c/a>\n\u003c/div>\n\u003cul class=\"tp-ok\">\n\u003cli>Primeira conversa sem custo\u003c/li>\n\u003cli>100% online\u003c/li>\n\u003cli>Dados em sigilo\u003c/li>\n\u003c/ul>\n\u003c/div>\n\u003cdiv class=\"tp-rel\" id=\"p3\" role=\"group\" aria-label=\"Exemplo do relatório do mês de uma loja: o preço do Produto A num pote de quatro camadas e os principais números do mês\">\n\u003cdiv class=\"p3-cena\">\n\u003cdiv class=\"p3-chao\" aria-hidden=\"true\">\u003c/div>\n\u003cdiv class=\"p3-p\">\u003csvg class=\"p3-pote\" viewBox=\"0 0 300 420\" aria-hidden=\"true\">\u003cdefs>\u003cclipPath id=\"p3-cl\">\u003cpath d=\"M50 60 V360 A100 18 0 0 0 250 360 V60 Z\"/>\u003c/clipPath>\u003clinearGradient id=\"p3-vidro\" x1=\"0\" x2=\"1\">\u003cstop offset=\"0\" stop-color=\"#FFFFFF\" stop-opacity=\".35\"/>\u003cstop offset=\".1\" stop-color=\"#FFFFFF\" stop-opacity=\".04\"/>\u003cstop offset=\".85\" stop-color=\"#FFFFFF\" stop-opacity=\"0\"/>\u003cstop offset=\"1\" stop-color=\"#FFFFFF\" stop-opacity=\".3\"/>\u003c/linearGradient>\u003c/defs>\u003cg clip-path=\"url(#p3-cl)\">\u003cellipse cx=\"150\" cy=\"360.0\" rx=\"100\" ry=\"18\" fill=\"#083B2A\"/>\u003crect x=\"50\" y=\"228.0\" width=\"200\" height=\"132.0\" fill=\"#083B2A\"/>\u003cellipse cx=\"150\" cy=\"228.0\" rx=\"100\" ry=\"18\" fill=\"#7FBF9C\"/>\u003crect x=\"50\" y=\"132.0\" width=\"200\" height=\"96.0\" fill=\"#7FBF9C\"/>\u003cellipse cx=\"150\" cy=\"132.0\" rx=\"100\" ry=\"18\" fill=\"#BFC9C4\"/>\u003crect x=\"50\" y=\"105.0\" width=\"200\" height=\"27.0\" fill=\"#BFC9C4\"/>\u003cellipse cx=\"150\" cy=\"105.0\" rx=\"100\" ry=\"18\" fill=\"#1DA86A\"/>\u003crect x=\"50\" y=\"60.0\" width=\"200\" height=\"45.0\" fill=\"#1DA86A\"/>\u003crect x=\"50\" y=\"60\" width=\"200\" height=\"318\" fill=\"url(#luz3d)\"/>\u003c/g>\u003cellipse cx=\"150\" cy=\"60.0\" rx=\"100\" ry=\"18\" fill=\"#1DA86A\"/>\u003cellipse cx=\"150\" cy=\"60.0\" rx=\"100\" ry=\"18\" fill=\"#FFFFFF\" opacity=\".22\"/>\u003cpath d=\"M44 46 V360 A106 21 0 0 0 256 360 V46\" fill=\"url(#p3-vidro)\" stroke=\"#FFFFFF\" stroke-opacity=\".9\" stroke-width=\"1.5\"/>\u003cellipse cx=\"150\" cy=\"46\" rx=\"106\" ry=\"21\" fill=\"#FFFFFF\" fill-opacity=\".35\" stroke=\"#FFFFFF\" stroke-width=\"2\"/>\u003crect x=\"66\" y=\"70\" width=\"10\" height=\"260\" rx=\"5\" fill=\"#FFFFFF\" opacity=\".35\"/>\u003c/svg>\u003c/div>\n\u003cdiv class=\"p3c p3-1\" data-z=\"60\">\u003cspan>Faturamento de abril\u003c/span>\u003cb>R$ 50.000\u003c/b>\u003csmall>28% acima do mínimo\u003c/small>\u003c/div>\n\u003cdiv class=\"p3c p3-2\" data-z=\"90\">\u003cspan>Resultado do mês\u003c/span>\u003cb>R$ 4.500\u003c/b>\u003csmall>9% do faturamento\u003c/small>\u003c/div>\n\u003cdiv class=\"p3c p3-3\" data-z=\"40\">\u003cspan>Ponto de equilíbrio\u003c/span>\u003cb>R$ 39.024\u003c/b>\u003csmall>mínimo para não ter prejuízo\u003c/small>\u003c/div>\n\u003cdiv class=\"p3c p3-4 p3r\" data-z=\"70\">\u003cspan>Produto B, na promoção\u003c/span>\u003cb>−R$ 2.100\u003c/b>\u003csmall>perdidos no mês\u003c/small>\u003c/div>\n\u003cp class=\"p3c p3-5\" data-z=\"110\">\u003cspan>Fazer primeiro\u003c/span>\u003cb>Rever a promoção do Produto B\u003c/b>\u003c/p>\n\u003c/div>\n\u003c/div>\n\u003c/div>\n"};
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
return {k:k,n:nomes[k],i:nomes[k].charAt(0),h:pc(v),v:mil(v),c:neg?'#B23E22':'#0C7A4C',on:on,op:(sel<0||on)?1:0.35,sh:on?'0 0 0 3px #101914':'none',
lab:longos[k]+': faturamento de '+brl(v)+', '+(neg?'prejuízo de ':'lucro de ')+brl(Math.abs(lucro)),
pick:function(){self.setState({sel:self.state.sel===k?-1:k});}};});
var PS=[{label:'Comércio',fat:120000,gasto:68,fixos:34000},{label:'Serviços',fat:45000,gasto:30,fixos:28000},{label:'Indústria',fat:250000,gasto:62,fixos:85000},{label:'Alimentação',fat:80000,gasto:66,fixos:26000}];
var out={};var et=(typeof s.etab==='number')?s.etab:0;var ptb=(typeof s.ptab==='number')?s.ptab:2;[0,1,2,3].forEach(function(n){out['pc'+n]=ptb===n?'pon':'';out['pp'+n]=ptb===n;out['pt'+n]=function(){self.setState({ptab:n});};});var PH=[['Relatório do mês','Loja exemplo, outubro'],['Custo e preço','Produto A'],['Para onde vai o dinheiro','Produto A'],['Consumo e estoque','Semana de exemplo']];out.phK=PH[ptb][0];out.phT=PH[ptb][1];[0,1,2].forEach(function(n){out['ec'+n]=et===n?'eon':'';out['ep'+n]=et===n;out['et'+n]=function(){self.setState({etab:n});};});
out.presets=PS.map(function(x,k){var on=s.preset===k;return {label:x.label,on:on,bg:on?'#101914':'#FFFFFF',fg:on?'#F2F5F3':'#101914',bd:on?'#101914':'#DDE4E0',pick:function(){self.setState({fat:x.fat,gasto:x.gasto,fixos:x.fixos,preset:k,sel:-1});}};});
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
out.curTxt='Suas vendas: '+(cr>=0?'lucro de ':'prejuízo de ')+brl(Math.abs(cr));out.curBg=cr>=0?'#1DA86A':'#E8573A';out.curFg='#101914';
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
out.wf=[wb(0,WF,'#101914','R$ '+wk(WF)+' mil','Faturamento',false,WF,'#101914'),
wb(WA,WF,'#5B6760','−R$ '+wk(WV)+' mil','Custos variáveis',WA<0,WA,'#5B6760'),
wb(WS,WA,'#BFC9C4','−R$ '+wk(fx)+' mil','Gastos fixos',false,WS,'#5B6760'),
wb(Math.min(0,WS),Math.max(0,WS),WS>=0?'#0C7A4C':'#B23E22',(WS<0?'−':'')+'R$ '+wk(Math.abs(WS))+' mil',WS>=0?'Lucro':'Prejuízo',WS<0,null,WS>=0?'#0C7A4C':'#B23E22')];
out.wfLabel='Faturamento de '+brl(WF)+', menos '+brl(WV)+' de custos variáveis e '+brl(fx)+' de gastos fixos: '+(WS>=0?'lucro de ':'prejuízo de ')+brl(Math.abs(WS))+'.';
if(mc>0){var mmx=Math.max(WF,pe)*1.2;out.mtW=Math.round(WF/mmx*1000)/10+'%';out.mtP=Math.round(pe/mmx*1000)/10+'%';out.mtC=WF>=pe?'#0C7A4C':'#B23E22';out.mtTxt=WF>=pe?'R$ '+wk(WF-pe)+' mil acima do faturamento mínimo':'Faltam R$ '+wk(pe-WF)+' mil para o faturamento mínimo';}
else{out.mtW='100%';out.mtP='-200px';out.mtC='#B23E22';out.mtTxt='Com esse gasto a cada R$ 100, nenhum faturamento paga os fixos.';}
if(view===0){out.resLabel='Resultado do negócio';out.resVal=brl(cr);out.resColor=cr>=0?'#101914':'#B23E22';out.resSub='É daqui que sai a sua retirada.';}
else if(sel<0){out.resLabel='Resultado no ano';out.resVal=brl(ano);out.resColor=ano>=0?'#101914':'#B23E22';out.resSub='Soma dos 12 meses';}
else{var lm=lucros[sel];out.resLabel='Resultado em '+longos[sel];out.resVal=brl(lm);out.resColor=lm>=0?'#101914':'#B23E22';out.resSub='Faturamento de R$ '+mil(vals[sel])+' mil no mês';}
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
{q:'Qual a diferença entre a ControlRR, o contador e um sistema de gestão?',a:'O contador cuida das obrigações fiscais. O sistema guarda os dados, mas não diz o que fazer com eles. Eu uso os mesmos números para estruturar seus custos e preços e decidir com você.'},
{q:'A ControlRR faz contabilidade?',a:'Não. Trabalho junto com o seu contador, a partir dos mesmos números. Quando aparece um ponto fiscal, eu sinalizo e encaminho para ele.'},
{q:'Para que tipo de empresa é?',a:'Pequenas e médias empresas de comércio, serviço ou indústria, e quem vende por contrato ou projeto. Se você vende bem mas não sabe quanto sobra, é para você.'},
{q:'O que preciso ter para começar?',a:'Os números que você já tem: extratos, notas, planilhas ou relatórios do sistema. Não precisa estar organizado; organizar é parte do trabalho.'},
{q:'Por onde começo: custos ou preços?',a:'Pelos custos. Sem saber quanto cada produto custa de verdade, o preço vira palpite. Com os custos estruturados, a formação de preços fica rápida e segura.'},
{q:'Qual a diferença entre custeio por absorção e custeio variável?',a:'No variável, cada produto carrega só o que varia com a venda, e os fixos ficam à parte: é o melhor para decidir preço e promoção. Na absorção, os fixos também são divididos entre os produtos: mostra o custo cheio. Uso os dois, cada um para a sua pergunta.'},
{q:'Preço com mark-up sobre o custo não basta?',a:'Ajuda, mas um mark-up igual para tudo esconde produto que dá prejuízo. Eu calculo a margem de contribuição de cada um e simulo cenários antes de você mudar o preço.'},
{q:'O que fica com a empresa depois do trabalho?',a:'Os custos classificados, os centros de custos, a planilha de preços e uma rotina de fechamento mensal que você consegue manter. Se quiser, acompanho os números todo mês.'},
{q:'Meus dados ficam seguros?',a:'Sim. Uso os seus dados só no trabalho contratado, com sigilo, e não divulgo nenhum número da sua empresa.'}]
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
