'use strict';
function crrGet(o,p){return p.split('.').reduce(function(a,k){return a==null?a:a[k]},o)}
function crrEsc(x){return String(x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
function crrRender(t,v){
t=t.replace(/<sc-for list="\{\{\s*([\w.]+)\s*\}\}" as="(\w+)"[^>]*>([\s\S]*?)<\/sc-for>/g,function(m,l,as,inner){var arr=crrGet(v,l)||[];return arr.map(function(it,i){
 return inner.replace(new RegExp('data-on-(\\w+)="'+as+'\\.','g'),function(mm,ev){return 'data-on-'+ev+'="'+l+'.'+i+'.'}).replace(new RegExp('\\{\\{\\s*'+as+'\\.([\\w.]+)\\s*\\}\\}','g'),function(mm,p){var r=crrGet(it,p);return typeof r==='function'?'':crrEsc(r)})}).join('')});
t=t.replace(/<sc-if value="\{\{\s*([\w.]+)\s*\}\}"[^>]*>([\s\S]*?)<\/sc-if>/g,function(m,k,inner){return crrGet(v,k)?inner:''});
return t.replace(/\{\{\s*([\w.$]+)\s*\}\}/g,function(m,k){var r=crrGet(v,k);return (r==null||typeof r==='function')?'':crrEsc(r)});}
var CRR_TPL={"simulador":"\n\u003cdiv style=\"max-width: 1200px; margin: 0 auto; padding: 96px 24px; display: flex; flex-direction: column; gap: 32px\">\n\u003cdiv style=\"display: flex; flex-wrap: wrap; justify-content: space-between; align-items: flex-end; gap: 16px 48px\">\n\u003cdiv style=\"flex: 1 1 560px; display: flex; flex-direction: column; gap: 12px\">\n\u003cp style=\"margin: 0; font-size: 14px; font-weight: 700; letter-spacing: 0.04em; color: #047857\">Simulador grátis\u003c/p>\n\u003ch2 style=\"margin: 0; font-family: Manrope, Inter, sans-serif; font-weight: 800; font-size: clamp(30px, 3.3vw, 44px); line-height: 1.08; letter-spacing: -0.02em; color: #14181A; text-wrap: balance\">Quanto sua empresa precisa faturar para não ter prejuízo?\u003c/h2>\n\u003c/div>\n\u003c/div>\n\u003cdiv style=\"display: flex; flex-direction: column; gap: 28px\">\n\u003cdiv class=\"sim-grid\">\n\u003cdiv class=\"sim-left\">\n\u003cdiv class=\"sim-strip\">\n\u003clabel class=\"sim-f\">\u003cspan>\u003cspan aria-hidden=\"true\" style=\"display: inline-block; width: 12px; height: 12px; border-radius: 3px; background: #14181A; margin-right: 8px; vertical-align: -1px\">\u003c/span>Faturamento médio por mês (R$)\u003c/span>\u003cspan class=\"sim-h\">Use a média dos últimos meses\u003c/span>\u003cinput class=\"sim-in\" type=\"number\" min=\"0\" step=\"1000\" value=\"{{ fat }}\" data-on-input=\"setFat\">\u003c/label>\n\u003clabel class=\"sim-f\">\u003cspan>\u003cspan aria-hidden=\"true\" style=\"display: inline-block; width: 12px; height: 12px; border-radius: 3px; background: #64748B; margin-right: 8px; vertical-align: -1px\">\u003c/span>Gasto a cada R$ 100 faturados\u003c/span>\u003cspan class=\"sim-h\">Mercadoria, imposto, taxa do cartão e comissão\u003c/span>\u003cinput class=\"sim-in\" type=\"number\" min=\"0\" max=\"99\" step=\"1\" value=\"{{ gasto }}\" data-on-input=\"setGasto\">\u003c/label>\n\u003clabel class=\"sim-f\">\u003cspan>\u003cspan aria-hidden=\"true\" style=\"display: inline-block; width: 12px; height: 12px; border-radius: 3px; background: #A8B4C2; margin-right: 8px; vertical-align: -1px\">\u003c/span>Gastos fixos por mês (R$)\u003c/span>\u003cspan class=\"sim-h\">Aluguel, salários, contador, energia e sistemas\u003c/span>\u003cinput class=\"sim-in\" type=\"number\" min=\"0\" step=\"500\" value=\"{{ fixos }}\" data-on-input=\"setFixos\">\u003c/label>\n\u003c/div>\n\u003cdiv class=\"sim-res\">\n\u003cdiv style=\"display: flex; flex-direction: column; gap: 2px\">\u003cspan style=\"font-size: 14px; font-weight: 600; color: #14181A\">Faturamento mínimo por mês\u003c/span>\u003cspan style=\"font-family: Manrope, Inter, sans-serif; font-weight: 800; font-size: 44px; line-height: 1.05; color: #047857; font-variant-numeric: tabular-nums\" class=\"cnt\">{{ pe }}\u003c/span>\u003cspan style=\"font-size: 13px; line-height: 1.45; color: #475569\">É o ponto de equilíbrio: abaixo dele, \u003cb style=\"color: #BE123C\">prejuízo\u003c/b>; acima, \u003cb style=\"color: #047857\">lucro\u003c/b>.\u003c/span>\u003c/div>\n\u003cdiv class=\"sim-stats\">\u003cdiv>\u003cspan>Margem a cada R$ 100\u003c/span>\u003cb>{{ sobra }}\u003c/b>\u003csmall>O que sobra para pagar os fixos\u003c/small>\u003c/div>\u003cdiv>\u003cspan>{{ resLabel }}\u003c/span>\u003cb style=\"color: {{ resColor }}\">{{ resVal }}\u003c/b>\u003csmall>{{ resSub }}\u003c/small>\u003c/div>\u003c/div>\n\u003c/div>\n\u003c/div>\n\u003cdiv class=\"sim-right\">\n\u003cdiv class=\"vtabs lt\" role=\"group\" aria-label=\"Tipo de gráfico\">\u003cbutton type=\"button\" class=\"vtab\" data-on-click=\"vt0\" aria-pressed=\"{{ vp0 }}\">Resultado do mês\u003c/button>\u003cbutton type=\"button\" class=\"vtab\" data-on-click=\"vt1\" aria-pressed=\"{{ vp1 }}\">Mês a mês\u003c/button>\u003c/div>\n\u003cdiv class=\"mon sim-panel\">\n\u003csc-if value=\"{{ cvpOn }}\" hint-placeholder=\"true\">\n\u003cdiv class=\"meta\">\n\u003cdiv class=\"meta-track\">\u003cdiv class=\"meta-fill\" style=\"width: {{ mtW }}; background: {{ mtC }}\">\u003c/div>\u003cdiv class=\"meta-mk\" style=\"left: {{ mtP }}\">\u003cspan>Faturamento mínimo\u003c/span>\u003c/div>\u003c/div>\n\u003cspan class=\"meta-t\" style=\"color: {{ mtC }}\">{{ mtTxt }}\u003c/span>\n\u003c/div>\n\u003cdiv class=\"wf\" role=\"img\" aria-label=\"{{ wfLabel }}\">\u003csc-for list=\"{{ wf }}\" as=\"b\" hint-placeholder-count=\"4\">\u003cdiv class=\"wf-col\">\u003cdiv class=\"wf-area\">\u003cdiv class=\"wf-zero\" style=\"top: {{ b.zt }}\">\u003c/div>\u003cdiv class=\"wf-bar\" style=\"top: {{ b.top }}; height: {{ b.h }}; background: {{ b.c }}\">\u003c/div>\u003cspan class=\"wf-v\" style=\"top: {{ b.vt }}; transform: {{ b.vtr }}; color: {{ b.vc }}\">{{ b.v }}\u003c/span>\u003cdiv class=\"wf-c\" style=\"top: {{ b.ct }}; display: {{ b.cd }}\">\u003c/div>\u003c/div>\u003cspan class=\"wf-n\">{{ b.n }}\u003c/span>\u003c/div>\u003c/sc-for>\u003c/div>\n\u003clabel style=\"display: block\">\u003cinput class=\"rng\" type=\"range\" min=\"0\" max=\"{{ xmaxV }}\" step=\"1000\" value=\"{{ fat }}\" data-on-input=\"setFat\" aria-label=\"Faturamento do mês, em reais\">\u003c/label>\n\u003c/sc-if>\n\u003csc-if value=\"{{ monOn }}\" hint-placeholder=\"false\">\n\u003cdiv style=\"display: flex; flex-wrap: wrap; gap: 8px 20px; font-size: 13px; color: #475569; margin-top: 14px\">\n\u003cspan style=\"display: flex; align-items: center; gap: 8px\">\u003cspan style=\"width: 22px; height: 0; border-top: 3px dashed #14181A\">\u003c/span>Faturamento mínimo\u003c/span>\n\u003c/div>\n\u003cdiv class=\"mes-wrap\" role=\"group\" aria-label=\"{{ chartLabel }}\" style=\"position: relative; flex: 1 1 auto; min-height: 300px; display: flex; gap: 10px; margin-top: 14px\">\n\u003cdiv style=\"position: relative; width: 52px; flex: none; font-size: 12px; color: #475569\">\n\u003cspan style=\"position: absolute; right: 0; top: -22px; font-size: 11px\">R$ mil\u003c/span>\n\u003csc-for list=\"{{ ticks }}\" as=\"t\" hint-placeholder-count=\"4\">\n\u003cspan style=\"position: absolute; right: 0; bottom: {{ t.b }}; transform: translateY(50%)\">{{ t.l }}\u003c/span>\n\u003c/sc-for>\n\u003c/div>\n\u003cdiv style=\"position: relative; flex: 1 1 auto; min-width: 0\">\n\u003csc-for list=\"{{ ticks }}\" as=\"t\" hint-placeholder-count=\"4\">\n\u003cdiv style=\"position: absolute; left: 0; right: 0; bottom: {{ t.b }}; border-top: 1px solid rgba(20,24,26,0.08)\">\u003c/div>\n\u003c/sc-for>\n\u003cdiv style=\"position: absolute; left: 0; right: 0; bottom: 0; height: {{ peH }}; background: rgba(251,113,133,0.12)\">\u003c/div>\n\u003cdiv style=\"position: absolute; inset: 0; display: flex; align-items: flex-end; gap: 6px\">\n\u003csc-for list=\"{{ months }}\" as=\"m\" hint-placeholder-count=\"12\">\n\u003cbutton type=\"button\" class=\"bar\" data-on-click=\"m.pick\" aria-pressed=\"{{ m.on }}\" aria-label=\"{{ m.lab }}\" style=\"flex: 1 1 0; min-width: 0; height: 100%; padding: 0; border: 0; background: none; cursor: pointer; display: flex; flex-direction: column; justify-content: flex-end; align-items: center; gap: 4px; opacity: {{ m.op }}\">\n\u003cspan class=\"mv\" style=\"--i: {{ m.k }}; font-size: 11px; font-weight: 700; color: #14181A; white-space: nowrap\">{{ m.v }}\u003c/span>\n\u003cspan class=\"barfill\" style=\"--i: {{ m.k }}; display: block; width: 100%; height: {{ m.h }}; border-radius: 5px 5px 0 0; background: {{ m.c }}; box-shadow: {{ m.sh }}\">\u003c/span>\n\u003c/button>\n\u003c/sc-for>\n\u003c/div>\n\u003cdiv style=\"position: absolute; left: 0; right: 0; bottom: {{ peH }}; border-top: 3px dashed #14181A; pointer-events: none\">\u003c/div>\n\u003c/div>\n\u003c/div>\n\u003cdiv style=\"display: flex; gap: 10px\">\n\u003cdiv style=\"width: 52px; flex: none\">\u003c/div>\n\u003cdiv style=\"flex: 1 1 auto; min-width: 0; display: flex; gap: 6px; font-size: 12px; color: #475569\">\n\u003csc-for list=\"{{ months }}\" as=\"m\" hint-placeholder-count=\"12\">\n\u003cspan class=\"mn\" style=\"flex: 1 1 0; min-width: 0; text-align: center; overflow: hidden\">\u003cspan class=\"mf\">{{ m.n }}\u003c/span>\u003cspan class=\"mi\">{{ m.i }}\u003c/span>\u003c/span>\n\u003c/sc-for>\n\u003c/div>\n\u003c/div>\n\u003c/sc-if>\n\u003c/div>\n\u003cdiv class=\"sim-act\">\n\u003cspan style=\"font-size: 13px; line-height: 1.45; color: #475569\">{{ hint }}\u003c/span>\n\u003cdiv style=\"display: flex; flex-direction: column; align-items: flex-start; gap: 6px\">\u003ca class=\"btn-v\" href=\"#contato\" style=\"background: #047857; color: #FFFFFF; text-decoration: none; font-weight: 700; font-size: 16px; padding: 14px 22px; border-radius: 12px; min-height: 50px; box-sizing: border-box; display: inline-flex; align-items: center\">Fazer a conta com meus números\u003c/a>\u003c/div>\n\u003c/div>\n\n\u003c/div>\n\u003c/div>\n\u003c/div>\n\u003c/div>\n"};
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
return {k:k,n:nomes[k],i:nomes[k].charAt(0),h:pc(v),v:mil(v),c:neg?'#BE123C':'#047857',on:on,op:(sel<0||on)?1:0.35,sh:on?'0 0 0 3px #14181A':'none',
lab:longos[k]+': faturamento de '+brl(v)+', '+(neg?'prejuízo de ':'lucro de ')+brl(Math.abs(lucro)),
pick:function(){self.setState({sel:self.state.sel===k?-1:k});}};});
var PS=[{label:'Comércio',fat:120000,gasto:68,fixos:34000},{label:'Serviços',fat:45000,gasto:30,fixos:28000},{label:'Indústria',fat:250000,gasto:62,fixos:85000},{label:'Alimentação',fat:80000,gasto:66,fixos:26000}];
var out={};var et=(typeof s.etab==='number')?s.etab:0;var ptb=(typeof s.ptab==='number')?s.ptab:2;[0,1,2,3].forEach(function(n){out['pc'+n]=ptb===n?'pon':'';out['pp'+n]=ptb===n;out['pt'+n]=function(){self.setState({ptab:n});};});var PH=[['Relatório do mês','Loja exemplo, outubro'],['Custo e preço','Produto A'],['Para onde vai o dinheiro','Produto A'],['Consumo e estoque','Semana de exemplo']];out.phK=PH[ptb][0];out.phT=PH[ptb][1];[0,1,2].forEach(function(n){out['ec'+n]=et===n?'eon':'';out['ep'+n]=et===n;out['et'+n]=function(){self.setState({etab:n});};});
out.presets=PS.map(function(x,k){var on=s.preset===k;return {label:x.label,on:on,bg:on?'#14181A':'#FFFFFF',fg:on?'#F6F7F8':'#14181A',bd:on?'#14181A':'#D5DBE1',pick:function(){self.setState({fat:x.fat,gasto:x.gasto,fixos:x.fixos,preset:k,sel:-1});}};});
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
out.curTxt='Suas vendas: '+(cr>=0?'lucro de ':'prejuízo de ')+brl(Math.abs(cr));out.curBg=cr>=0?'#10B981':'#FB7185';out.curFg='#0E1113';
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
out.wf=[wb(0,WF,'#14181A','R$ '+wk(WF)+' mil','Faturamento',false,WF,'#14181A'),
wb(WA,WF,'#64748B','−R$ '+wk(WV)+' mil','Custos variáveis',WA<0,WA,'#475569'),
wb(WS,WA,'#A8B4C2','−R$ '+wk(fx)+' mil','Gastos fixos',false,WS,'#475569'),
wb(Math.min(0,WS),Math.max(0,WS),WS>=0?'#047857':'#BE123C',(WS<0?'−':'')+'R$ '+wk(Math.abs(WS))+' mil',WS>=0?'Lucro':'Prejuízo',WS<0,null,WS>=0?'#047857':'#BE123C')];
out.wfLabel='Faturamento de '+brl(WF)+', menos '+brl(WV)+' de custos variáveis e '+brl(fx)+' de gastos fixos: '+(WS>=0?'lucro de ':'prejuízo de ')+brl(Math.abs(WS))+'.';
if(mc>0){var mmx=Math.max(WF,pe)*1.2;out.mtW=Math.round(WF/mmx*1000)/10+'%';out.mtP=Math.round(pe/mmx*1000)/10+'%';out.mtC=WF>=pe?'#047857':'#BE123C';out.mtTxt=WF>=pe?'R$ '+wk(WF-pe)+' mil acima do faturamento mínimo':'Faltam R$ '+wk(pe-WF)+' mil para o faturamento mínimo';}
else{out.mtW='100%';out.mtP='-200px';out.mtC='#BE123C';out.mtTxt='Com esse gasto a cada R$ 100, nenhum faturamento paga os fixos.';}
if(view===0){out.resLabel='Resultado do negócio';out.resVal=brl(cr);out.resColor=cr>=0?'#14181A':'#BE123C';out.resSub='É daqui que sai a sua retirada.';}
else if(sel<0){out.resLabel='Resultado no ano';out.resVal=brl(ano);out.resColor=ano>=0?'#14181A':'#BE123C';out.resSub='Soma dos 12 meses';}
else{var lm=lucros[sel];out.resLabel='Resultado em '+longos[sel];out.resVal=brl(lm);out.resColor=lm>=0?'#14181A':'#BE123C';out.resSub='Faturamento de R$ '+mil(vals[sel])+' mil no mês';}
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
