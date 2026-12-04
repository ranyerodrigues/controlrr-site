// Conta em 5 passos da ControlRR: refaz a conta no navegador quando a pessoa troca os números. Nada é enviado.
(function () {
  var raiz = document.getElementById('ct');
  if (!raiz) return;
  var sec = raiz.closest('section') || document;
  var ins = {}, outs = {};
  Array.prototype.forEach.call(sec.querySelectorAll('[data-k]'), function (el) { ins[el.getAttribute('data-k')] = el; });
  Array.prototype.forEach.call(sec.querySelectorAll('[data-o]'), function (el) { outs[el.getAttribute('data-o')] = el; });
  var padrao = {}; Object.keys(ins).forEach(function (k) { padrao[k] = ins[k].value; });
  var pct = { v1: 1, v2: 1, v3: 1 };

  function num(k) {
    var t = String(ins[k].value || '');
    if (pct[k]) return Math.max(0, parseFloat(t.replace(/[^\d,.]/g, '').replace(',', '.')) || 0);
    return Math.max(0, Number(t.replace(/\D/g, '')) || 0);
  }
  function brl(n) { return 'R$ ' + Math.round(n).toLocaleString('pt-BR'); }
  function sinal(n) { return (n < 0 ? '−' : '') + brl(Math.abs(n)); }
  function p0(n) { return n > 999 ? 'mais de 999%' : Math.round(n).toLocaleString('pt-BR') + '%'; }
  function txt(k, s) { if (outs[k]) outs[k].textContent = s; }
  function html(k, s) { if (outs[k]) outs[k].innerHTML = s; }
  function abc(chaves, val, saida) {
    var ord = chaves.slice().sort(function (a, b) { return val[b] - val[a]; });
    ord.forEach(function (k, i) { txt(saida[chaves.indexOf(k)], 'ABC'.charAt(i)); });
  }

  function conta() {
    var fat = num('fat'), v = { v1: num('v1'), v2: num('v2'), v3: num('v3') }, f = { f1: num('f1'), f2: num('f2'), f3: num('f3') };
    var vp = v.v1 + v.v2 + v.v3, cv = fat * vp / 100, mg = fat - cv, mgp = 100 - vp, fx = f.f1 + f.f2 + f.f3, res = mg - fx;
    var pe = mgp > 0 ? fx / (mgp / 100) : Infinity;
    html('cv', brl(cv) + '<em>' + p0(vp) + ' do faturamento</em>');
    txt('v1r', brl(fat * v.v1 / 100)); txt('v2r', brl(fat * v.v2 / 100)); txt('v3r', brl(fat * v.v3 / 100));
    txt('mg', sinal(mg) + ' · ' + p0(mgp));
    html('fx', brl(fx) + '<em>' + (fat ? p0(fx / fat * 100) + ' do faturamento' : '') + '</em>');
    ['f1', 'f2', 'f3'].forEach(function (k) { txt(k + 'r', fat ? p0(f[k] / fat * 100) + ' do faturamento' : ''); });
    abc(['v1', 'v2', 'v3'], v, ['va', 'vb', 'vc']); abc(['f1', 'f2', 'f3'], f, ['fa', 'fb', 'fc']);
    html('res', sinal(res) + '<em>' + (fat ? p0(res / fat * 100) + ' do faturamento' : '') + '</em>');
    outs.res.classList.toggle('neg', res < 0);
    var box = outs.cmpbox;
    if (isFinite(pe)) {
      txt('pe', brl(pe));
      var d = fat - pe;
      txt('cmp', d >= 0 ? 'Seu faturamento está ' + brl(d) + ' acima do mínimo.' : 'Seu faturamento está ' + brl(-d) + ' abaixo do mínimo: o mês fecha no prejuízo.');
      box.classList.toggle('no', d < 0); box.classList.toggle('ok', d >= 0);
      html('sig', '<b>Isso significa:</b> abaixo de ' + brl(pe) + ' por mês, o negócio tem prejuízo. Acima disso, começa a lucrar.');
    } else {
      txt('pe', 'sem mínimo');
      txt('cmp', 'Os custos variáveis comem todo o faturamento: não há venda que pague os gastos fixos.');
      box.classList.add('no'); box.classList.remove('ok');
      html('sig', '<b>Isso significa:</b> do jeito que está, quanto mais vende, mais perde. O preço ou os custos variáveis precisam mudar.');
    }
    var peMerc = v.v1 < 100 ? fx / (1 - v.v1 / 100) : Infinity;
    if (isFinite(pe) && isFinite(peMerc) && v.v2 + v.v3 > 0) {
      html('err', '<b>Erro comum:</b> contar só a mercadoria e esquecer imposto e cartão. A conta daria ' + brl(peMerc) + ', ' + brl(pe - peMerc) + ' abaixo do valor real.');
    } else {
      html('err', '<b>Erro comum:</b> contar só a mercadoria e esquecer imposto e cartão. Isso faz o mínimo parecer menor do que é.');
    }
    // a cada R$ 100
    var b1 = outs.b1, b2 = outs.b2, b3 = outs.b3, c100 = b1.parentNode;
    if (fat > 0) {
      var a = Math.round(cv / fat * 100), b = Math.round(fx / fat * 100), r = 100 - a - b;
      if (r >= 0) {
        c100.classList.remove('neg');
        b1.style.width = a + '%'; b2.style.width = b + '%'; b3.style.width = r + '%';
        b1.firstChild.textContent = 'R$ ' + a; b2.firstChild.textContent = 'R$ ' + b; b3.firstChild.textContent = 'R$ ' + r;
        txt('c100t', 'R$ ' + a + ' vão para custos variáveis, R$ ' + b + ' para gastos fixos e sobram R$ ' + r + '.');
      } else {
        c100.classList.add('neg');
        var t = a + b;
        b1.style.width = (a / t * 100) + '%'; b2.style.width = (b / t * 100) + '%'; b3.style.width = '0%';
        b1.firstChild.textContent = 'R$ ' + a; b2.firstChild.textContent = 'R$ ' + b; b3.firstChild.textContent = '';
        txt('c100t', 'Os custos somam R$ ' + t + ': faltam R$ ' + (-r) + ' em cada R$ 100 vendidos.');
      }
    }
  }
  Object.keys(ins).forEach(function (k) {
    ins[k].addEventListener('input', conta);
    ins[k].addEventListener('blur', function () { if (!pct[k]) ins[k].value = num(k).toLocaleString('pt-BR'); });
  });
  if (outs.reset) outs.reset.addEventListener('click', function () { Object.keys(ins).forEach(function (k) { ins[k].value = padrao[k]; }); conta(); });
  conta();
})();

// Relatório do mês: troca o que o gráfico mostra (resultado, faturamento e mínimo, custos variáveis, gastos fixos).
(function () {
  var sel = document.querySelector('[data-rl="sel"]'), box = document.querySelector('[data-rl="box"]');
  if (!sel || !box) return;
  var tit = document.querySelector('[data-rl="tit"]'), nt = document.querySelector('[data-rl="nt"]');
  var meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun'];
  var fat = [36, 42, 38, 50, 44, 47], fixo = 16, mgp = 0.41, pe = fixo / mgp;
  var series = {
    res: { t: 'Resultado mês a mês (mil R$)', v: fat.map(function (f) { return f * mgp - fixo; }), n: 'Janeiro e março ficaram no prejuízo; abril foi o melhor mês.' },
    fat: { t: 'Faturamento (mil R$) e mínimo de R$ 39 mil (linha)', v: fat, linha: pe, n: 'Abaixo da linha de R$ 39 mil, o mês fecha no prejuízo: foi o que aconteceu em janeiro e março.' },
    cv: { t: 'Custos variáveis (mil R$)', v: fat.map(function (f) { return f * 0.59; }), n: 'Sobem e descem com as vendas: são sempre 59% do faturamento.' },
    fx: { t: 'Gastos fixos (mil R$)', v: fat.map(function () { return fixo; }), n: 'R$ 16 mil todo mês, vendendo muito ou pouco. É por isso que existe um faturamento mínimo.' }
  };
  function f1(n) { return (Math.round(n * 10) / 10).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
  function desenha(k) {
    var s = series[k], v = s.v, W = 300, H = 160, top = 22, bot = 122, x0 = 8, bw = 30, gap = (W - 2 * x0 - 6 * bw) / 5;
    var max = Math.max.apply(null, v.concat(s.linha || 0)), min = Math.min(0, Math.min.apply(null, v));
    var y = function (val) { return top + (max - val) / (max - min) * (bot - top); };
    var z = y(0), out = '';
    out += '<line x1="0" x2="' + W + '" y1="' + z + '" y2="' + z + '" class="rl-z"/>';
    if (s.linha) { var yl = y(s.linha); out += '<line x1="0" x2="' + W + '" y1="' + yl + '" y2="' + yl + '" class="rl-pe"/>'; }
    v.forEach(function (val, i) {
      var x = x0 + i * (bw + gap), yv = y(val), h = Math.abs(z - yv);
      var cls = k === 'res' ? (val < 0 ? 'b-neg' : 'b-pos') : k === 'fat' ? (val < pe ? 'b-neg' : 'b-pos') : k === 'cv' ? 'b-cv' : 'b-fx';
      if (i === 3 && (k === 'res' || k === 'fat')) cls += ' b-top';
      out += '<rect class="rb ' + cls + '" x="' + x + '" y="' + Math.min(yv, z) + '" width="' + bw + '" height="' + Math.max(h, 1) + '" rx="5" style="transition-delay:' + (i * 0.06) + 's"/>';
      var dentro = h > 24, ty = val < 0 ? (dentro ? z + h - 7 : z + h + 11) : (dentro ? yv + 14 : yv - 5);
      out += '<text class="rl-tv' + (dentro ? ' rl-tvi' : '') + (dentro && /b-(fx|neg|pos)/.test(cls) && !/b-top/.test(cls) ? ' rl-tvd' : '') + '" x="' + (x + bw / 2) + '" y="' + ty + '" text-anchor="middle">' + (val < 0 ? '−' : '') + f1(Math.abs(val)) + '</text>';
      out += '<text class="rl-tm" x="' + (x + bw / 2) + '" y="' + (H - 6) + '" text-anchor="middle">' + meses[i] + '</text>';
    });
    box.innerHTML = '<svg class="rl-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + s.t + ': ' + v.map(function (val, i) { return meses[i] + ' ' + f1(val); }).join(', ') + '">' + out + '</svg>';
    tit.textContent = s.t; nt.textContent = s.n;
  }
  sel.addEventListener('change', function () { desenha(sel.value); });
  desenha(sel.value);
})();

// Escada do topo: a pessoa toca no degrau que domina e vê o que já sabe e o que falta.
(function () {
  var esc = document.querySelector('#topo .esc'), out = document.querySelector('[data-esc="out"]');
  if (!esc || !out) return;
  var msgs = {
    1: 'Você sabe quanto vende. <b>Falta saber para onde vai o dinheiro</b>: quanto gasta com cada coisa.',
    2: 'Você sabe quanto vende e quanto gasta. <b>Falta saber quanto sobra de cada venda</b>: é aí que a conta costuma esconder o prejuízo.',
    3: 'Você conhece a sua margem. <b>Falta transformar isso no faturamento mínimo</b> que o mês precisa para não dar prejuízo.',
    4: 'Você sabe o seu mínimo. <b>Falta usar os números para decidir</b> preço, compra e promoção, e ver o resultado aparecer.',
    5: 'Você já decide pelos números. <b>O acompanhamento mensal ajuda a manter assim</b>, mês a mês.'
  };
  var itens = Array.prototype.slice.call(esc.querySelectorAll('li'));
  esc.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-esc]'); if (!b) return;
    var n = Number(b.getAttribute('data-esc'));
    esc.classList.add('sel');
    itens.forEach(function (li, i) {
      li.classList.toggle('sabe', i + 1 < n); li.classList.toggle('aqui', i + 1 === n);
      li.querySelector('button').setAttribute('aria-pressed', String(i + 1 === n));
    });
    out.innerHTML = '<p class="esc-msg">' + msgs[n] + (n < 5 ? ' <a href="#contato">Eu te levo até o 5.</a>' : ' <a href="#contato">Quero o acompanhamento.</a>') + '</p>';
  });
})();

// Estoque e compras: dias de saldo e o que fazer, refeitos quando a pessoa troca os números. Nada é enviado.
(function () {
  var raiz = document.getElementById('ek');
  if (!raiz) return;
  var linhas = Array.prototype.slice.call(raiz.querySelectorAll('[data-es="r"]'));
  var ins = Array.prototype.slice.call(raiz.querySelectorAll('input[data-es]'));
  var padrao = ins.map(function (i) { return i.value; });
  function n(r, k) { return Math.max(0, Number(String(r.querySelector('[data-es="' + k + '"]').value).replace(/\D/g, '')) || 0); }
  function dias(x) { return x + (x === 1 ? ' dia' : ' dias'); }
  function refaz(r) {
    var e = n(r, 'est'), c = n(r, 'con'), d = n(r, 'ent'), cls, a, m, s;
    if (!c) { s = null; cls = 'cm-3'; a = 'Sem consumo'; m = 'Nada saiu do estoque.'; }
    else {
      s = Math.floor(e / c);
      if (s < d) { cls = 'cm-1'; a = 'Comprar hoje'; m = 'Vai faltar por ' + dias(d - s) + '.'; }
      else if (s === d) { cls = 'cm-1'; a = 'Comprar hoje'; m = 'Chega no limite.'; }
      else if (s > 30) { cls = 'cm-3'; a = 'Não comprar'; m = 'Parado para ' + dias(s) + '.'; }
      else { cls = 'cm-2'; a = 'Comprar em ' + dias(s - d); m = 'Dá tempo: chega antes de acabar.'; }
    }
    r.classList.remove('cm-1', 'cm-2', 'cm-3'); r.classList.add(cls);
    r.querySelector('[data-es="saldo"]').textContent = s === null ? '—' : dias(s);
    var ac = r.querySelector('[data-es="acao"]');
    ac.querySelector('b').textContent = a; ac.querySelector('small').textContent = m;
  }
  ins.forEach(function (i) { i.addEventListener('input', function () { refaz(i.closest('[data-es="r"]')); }); });
  var rs = raiz.parentNode.querySelector('[data-es="reset"]');
  if (rs) rs.addEventListener('click', function () { ins.forEach(function (i, k) { i.value = padrao[k]; }); linhas.forEach(refaz); });
  linhas.forEach(refaz);
})();

// Custo e preço: preço, custo e vendas por produto. Impostos e cartão 9% (6% + 3% da conta);
// estrutura = gastos fixos (R$ 16.000) ÷ vendas do mês. Lucro total = o resultado da conta.
(function () {
  var raiz = document.getElementById('cpr');
  if (!raiz) return;
  var FIXOS = 16000, IMP = 0.09;
  var linhas = Array.prototype.slice.call(raiz.querySelectorAll('[data-cp="r"]'));
  var ins = Array.prototype.slice.call(raiz.querySelectorAll('input[data-cp]'));
  var padrao = ins.map(function (i) { return i.value; });
  var caixa = raiz.parentNode;
  function v(r, k) {
    var t = String(r.querySelector('[data-cp="' + k + '"]').value).replace(/[^\d,.]/g, '');
    if (t.indexOf(',') >= 0) t = t.replace(/\./g, '').replace(',', '.');
    return Math.max(0, Number(t) || 0);
  }
  function rs(n, dec) { return (n < 0 ? '−' : '') + 'R$ ' + Math.abs(n).toLocaleString('pt-BR', { minimumFractionDigits: dec, maximumFractionDigits: dec }); }
  function pc(n) { return (n < 0 ? '−' : '') + Math.round(Math.abs(n)).toLocaleString('pt-BR') + '%'; }
  function w(x) { return (Math.round(x * 100) / 100) + '%'; }
  function refaz() {
    var d = linhas.map(function (r) { return { r: r, p: v(r, 'pr'), c: v(r, 'cu'), q: v(r, 've') }; });
    var vendas = d.reduce(function (a, x) { return a + x.p * x.q; }, 0);
    var est = vendas > 0 ? FIXOS / vendas : 0;
    var total = 0;
    d.forEach(function (x) {
      var r = x.r, im = x.p * IMP, es = x.p * est, lu = x.p - x.c - im - es, mes = lu * x.q, cls, a, m;
      total += x.p * x.q - x.c * x.q - im * x.q;
      var lu$ = r.querySelector('[data-cp="lu"]'), lp = r.querySelector('[data-cp="lp"]');
      if (!x.p) { cls = 'cm-3'; a = 'Informe o preço'; m = 'Sem preço não há conta.'; lu$.textContent = '—'; lp.textContent = ''; }
      else {
        var pct = lu / x.p * 100;
        lu$.textContent = rs(lu, 2); lp.textContent = pc(pct) + ' do preço';
        if (lu < 0) { cls = 'cm-1'; a = 'Rever o preço'; m = x.q ? 'Perde ' + rs(-mes, 0) + ' no mês.' : 'Perde ' + rs(-lu, 2) + ' por unidade.'; }
        else if (pct < 10) { cls = 'cm-3'; a = 'Atenção'; m = 'Sobra pouco: ' + rs(mes, 0) + ' no mês.'; }
        else { cls = 'cm-2'; a = 'Manter'; m = 'Deixa ' + rs(mes, 0) + ' no mês.'; }
      }
      r.classList.remove('cm-1', 'cm-2', 'cm-3'); r.classList.add(cls);
      var ac = r.querySelector('[data-cp="acao"]'); ac.querySelector('b').textContent = a; ac.querySelector('small').textContent = m;
      // barra: produto, estrutura, impostos e lucro; a marca mostra onde fica o preço
      var custo = x.c + es + im, esc = Math.max(x.p, custo) || 1;
      var h = '<i class="hb c-p" style="width: ' + w(x.c / esc * 100) + '"></i><i class="hb c-e" style="width: ' + w(es / esc * 100) + '"></i><i class="hb c-i" style="width: ' + w(im / esc * 100) + '"></i>';
      if (lu > 0) h += '<i class="hb c-l" style="width: ' + w(lu / esc * 100) + '"></i>';
      h += '<span class="cp-mk' + (lu < 0 ? ' cp-mk-r' : '') + '" style="left: ' + w(x.p / esc * 100) + '"></span>';
      r.querySelector('[data-cp="bar"]').innerHTML = h;
    });
    var res = total - FIXOS;
    var tot = caixa.querySelector('[data-cp="tot"]');
    if (tot) tot.innerHTML = 'No mês: vendas de <b>' + rs(vendas, 0) + '</b> e ' + (res < 0 ? 'prejuízo' : 'lucro') + ' de <b>' + rs(Math.abs(res), 0) + '</b> (' + (vendas ? pc(Math.abs(res) / vendas * 100) : '—') + ')' + (Math.round(vendas) === 50000 && Math.round(res) === 4500 ? ', os mesmos números da conta em 5 passos.' : '.');
    var e = caixa.querySelector('[data-cp="est"]'); if (e) e.textContent = vendas ? pc(est * 100) : '—';
  }
  ins.forEach(function (i) { i.addEventListener('input', refaz); });
  var bt = caixa.querySelector('[data-cp="reset"]');
  if (bt) bt.addEventListener('click', function () { ins.forEach(function (i, k) { i.value = padrao[k]; }); refaz(); });
  refaz();
})();
