// Seu mínimo: três perguntas, uma resposta. Nada é enviado; só o botão do WhatsApp leva os números, se a pessoa clicar.
(function () {
  var sec = document.getElementById('minimo');
  if (!sec) return;
  var q = function (k) { return sec.querySelector('[data-mn="' + k + '"]'); };
  var iv = q('v'), ifx = q('f'), ic = q('c'), co = q('co'), pe = q('pe'), st = q('st'), wa = q('wa');
  function num(el) { return Math.max(0, Number(String(el.value || '').replace(/\D/g, '')) || 0); }
  function brl(n) { return 'R$ ' + Math.round(n).toLocaleString('pt-BR'); }
  var cfg = window.CRR_CONTATO || {}, w = String(cfg.whatsapp || '').replace(/\D/g, '');
  function conta() {
    var v = num(iv), f = num(ifx), c = Math.min(95, Math.max(0, Number(ic.value) || 0)), m = (100 - c) / 100;
    co.textContent = 'R$ ' + c; ic.setAttribute('aria-valuetext', 'R$ ' + c + ' de cada R$ 100');
    var min = f / m, d = v - min;
    pe.textContent = brl(min);
    st.classList.toggle('ok', d >= 0); st.classList.toggle('no', d < 0);
    st.textContent = d >= 0 ? 'Você está ' + brl(d) + ' acima do mínimo.' : 'Faltam ' + brl(-d) + ' por mês: hoje o mês fecha no prejuízo.';
    if (w) {
      var t = 'Olá! Fiz a conta no site da ControlRR.\nVendo por mês: ' + brl(v) + '\nGasto fixo por mês: ' + brl(f) + '\nDe cada R$ 100, vão R$ ' + c + ' para mercadoria, imposto e cartão.\nMeu mínimo deu ' + brl(min) + '. Quero conferir esse número.';
      wa.href = 'https://wa.me/' + w + '?text=' + encodeURIComponent(t); wa.target = '_blank'; wa.rel = 'noopener noreferrer';
    }
  }
  [iv, ifx].forEach(function (el) {
    el.addEventListener('input', conta);
    el.addEventListener('blur', function () { el.value = num(el).toLocaleString('pt-BR'); });
  });
  ic.addEventListener('input', conta);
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

// Estoque e compras em cartões: dias de estoque contra o prazo de entrega. O controle avança os dias. Nada é enviado.
(function () {
  var raiz = document.getElementById('ek');
  if (!raiz) return;
  var T = 15;
  var cards = Array.prototype.slice.call(raiz.querySelectorAll('[data-es="r"]'));
  var sl = raiz.querySelector('[data-es="dia"]'), slo = raiz.querySelector('[data-es="diao"]');
  function dias(x) { return x + (x === 1 ? ' dia' : ' dias'); }
  function w(x) { return (Math.round(x * 100) / 100) + '%'; }
  function q(r, k) { return r.querySelector('[data-es="' + k + '"]'); }
  function refaz() {
    var dd = Number(sl.value);
    cards.forEach(function (r) {
      var e = Number(r.getAttribute('data-e')), c = Number(r.getAttribute('data-c')), d = Number(r.getAttribute('data-d'));
      var resta = Math.max(0, e - c * dd), s = Math.floor(resta / c), cls, a, m;
      if (s < d) { cls = 'cm-1'; a = 'Comprar hoje'; m = 'Vai faltar por ' + dias(d - s) + '.'; }
      else if (s === d) { cls = 'cm-1'; a = 'Comprar hoje'; m = 'Chega no limite.'; }
      else if (s > 30) { cls = 'cm-3'; a = 'Não comprar'; m = 'Parado para ' + dias(s) + '.'; }
      else { cls = 'cm-2'; a = 'Comprar em ' + dias(s - d); m = 'Dá tempo: chega antes de acabar.'; }
      r.classList.remove('cm-1', 'cm-2', 'cm-3'); r.classList.add(cls);
      q(r, 'saldo').textContent = dias(s);
      q(r, 'conta').textContent = resta.toLocaleString('pt-BR') + ' un ÷ ' + c + ' por dia';
      var sw = Math.min(s, T) / T * 100, ts = q(r, 'ts'), tg = q(r, 'tg');
      ts.style.width = w(sw);
      tg.style.left = w(sw); tg.style.width = w(s < d ? (d - s) / T * 100 : 0); tg.hidden = s >= d;
      var ac = q(r, 'acao'); ac.querySelector('b').textContent = a; ac.querySelector('small').textContent = m;
    });
    var t = dd === 0 ? 'Hoje' : 'Daqui a ' + dias(dd);
    slo.textContent = t; sl.setAttribute('aria-valuetext', t);
  }
  sl.addEventListener('input', refaz);
  refaz();
})();

// Custo e preço em etiquetas: o que sobra de cada venda. Impostos e cartão 9%; estrutura 32% do preço (como no pote).
// O controle muda o preço da promoção do Produto B; abaixo de R$ 108,47 cada venda dá prejuízo (64 ÷ 0,59).
(function () {
  var raiz = document.getElementById('et');
  if (!raiz) return;
  var IMP = 0.09, EST = 0.32;
  var tags = Array.prototype.slice.call(raiz.querySelectorAll('[data-et="t"]'));
  var sl = raiz.querySelector('[data-et="pb"]'), slo = raiz.querySelector('[data-et="pbo"]'), tot = raiz.querySelector('[data-et="tot"]');
  function rs(n) {
    var a = Math.abs(n), s = Math.round(a * 100) % 100 === 0 ? a.toLocaleString('pt-BR', { maximumFractionDigits: 0 }) : a.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (n < 0 ? '−' : '') + 'R$ ' + s;
  }
  function w(x) { return (Math.round(x * 100) / 100) + '%'; }
  function q(t, k) { return t.querySelector('[data-et="' + k + '"]'); }
  function refaz() {
    var meses = [];
    tags.forEach(function (t) {
      var p = t.hasAttribute('data-b') ? Number(sl.value) : Number(t.getAttribute('data-p'));
      var c = Number(t.getAttribute('data-c')), n = Number(t.getAttribute('data-q'));
      var im = p * IMP, es = p * EST, lu = Math.round((p - c - im - es) * 100) / 100, mes = Math.round(lu * n);
      meses.push(mes);
      t.classList.toggle('no', lu < 0);
      q(t, 'p').textContent = rs(p);
      q(t, 'r').innerHTML = (lu >= 0 ? 'Sobra ' : 'Perde ') + '<b>' + rs(Math.abs(lu)) + '</b> por venda';
      q(t, 'm').textContent = n + ' vendas no mês: ' + rs(mes);
      var esc = Math.max(p, c + es + im) || 1;
      var h = '<i class="hb c-p" style="width: ' + w(c / esc * 100) + '"></i><i class="hb c-e" style="width: ' + w(es / esc * 100) + '"></i><i class="hb c-i" style="width: ' + w(im / esc * 100) + '"></i>';
      if (lu > 0) h += '<i class="hb c-l" style="width: ' + w(lu / esc * 100) + '"></i>';
      h += '<span class="cp-mk' + (lu < 0 ? ' cp-mk-r' : '') + '" style="left: ' + w(p / esc * 100) + '"></span>';
      q(t, 'bar').innerHTML = h;
    });
    var soma = meses.reduce(function (a, b) { return a + b; }, 0);
    tot.innerHTML = 'No mês: ' + rs(meses[0]) + meses.slice(1).map(function (m) { return (m < 0 ? ' − ' : ' + ') + rs(Math.abs(m)); }).join('') + ' = <b>' + rs(Math.abs(soma)) + '</b> de ' + (soma < 0 ? 'prejuízo.' : 'lucro.');
    slo.textContent = rs(Number(sl.value)); sl.setAttribute('aria-valuetext', rs(Number(sl.value)));
  }
  sl.addEventListener('input', refaz);
  refaz();
})();

// Entregas em abas: uma resposta por vez. Sem JavaScript, as quatro aparecem uma embaixo da outra.
(function () {
  var lista = document.querySelector('#entregas [role="tablist"]');
  if (!lista) return;
  var abas = Array.prototype.slice.call(lista.querySelectorAll('[role="tab"]'));
  var paineis = abas.map(function (a) { return document.getElementById(a.getAttribute('aria-controls')); });
  function abre(i, foco) {
    abas.forEach(function (a, k) {
      var on = k === i;
      a.setAttribute('aria-selected', on ? 'true' : 'false');
      a.tabIndex = on ? 0 : -1;
      if (paineis[k]) paineis[k].hidden = !on;
    });
    if (foco) abas[i].focus();
  }
  lista.addEventListener('click', function (e) { var b = e.target.closest('[role="tab"]'); if (b) abre(abas.indexOf(b)); });
  lista.addEventListener('keydown', function (e) {
    var i = abas.indexOf(document.activeElement); if (i < 0) return;
    var n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: abas.length - 1 }[e.key];
    if (n === undefined) return;
    e.preventDefault(); abre((n + abas.length) % abas.length, true);
  });
  document.documentElement.classList.add('tabs-on');
  abre(0);
})();
