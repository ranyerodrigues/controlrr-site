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
      var t = 'Olá! Fiz a conta no site da ControlRR.\nVendo por mês: ' + brl(v) + '\nGasto fixo por mês: ' + brl(f) + '\nDe cada R$ 100, vão R$ ' + c + ' para mercadoria, imposto e cartão.\nMeu mínimo deu ' + brl(min) + '. Quero conferir esse número.' + (window.CRR_ORIGEM || '');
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

// Previsto x realizado: desvio de cada custo do mês e um limite de aviso. Nada é enviado.
(function () {
  var raiz = document.getElementById('pr');
  if (!raiz) return;
  var rows = Array.prototype.slice.call(raiz.querySelectorAll('[data-pr="r"]'));
  var lim = raiz.querySelector('[data-pr="lim"]'), limo = raiz.querySelector('[data-pr="limo"]'), al = raiz.querySelector('[data-pr="al"]');
  function rs(v) { return 'R$ ' + Math.round(v).toLocaleString('pt-BR'); }
  function pc(x) { var t = (Math.round(x * 10) / 10).toLocaleString('pt-BR'); return (x > 0 ? '+' : '') + t + '%'; }
  function refaz() {
    var L = Number(lim.value), n = 0, soma = 0;
    rows.forEach(function (r) {
      var p = Number(r.getAttribute('data-p')), v = Number(r.getAttribute('data-r')), d = v - p, x = d / p * 100;
      var st = x > L ? 'no' : (d === 0 ? 'ok' : 'at');
      r.classList.remove('no', 'ok', 'at'); r.classList.add(st);
      r.querySelector('[data-pr="st"]').textContent = st === 'no' ? 'acima do limite' : st === 'ok' ? 'no previsto' : 'dentro do limite';
      r.querySelector('[data-pr="d"]').textContent = (d > 0 ? '+' : '') + rs(d) + ' (' + pc(x) + ')';
      r.querySelector('[data-pr="bar"]').style.width = Math.min(x / 30, 1) * 100 + '%';
      if (st === 'no') { n++; soma += d; }
    });
    limo.textContent = L + '%'; lim.setAttribute('aria-valuetext', L + '%');
    al.innerHTML = n === 0 ? 'Nenhuma conta passou do limite.' : '<b>' + n + (n === 1 ? ' conta' : ' contas') + '</b> ' + (n === 1 ? 'passou' : 'passaram') + ' do limite: ' + rs(soma) + ' acima do previsto.';
  }
  lim.addEventListener('input', refaz);
  refaz();
})();

// Custo e preço em três potes: a altura do pote é o preço; as camadas são produto, estrutura (32% do preço, como no pote),
// impostos e cartão (9%) e o que sobra. Se o custo passa da borda, transborda. O controle muda o preço da promoção do B.
// Potes do tamanho do preço (abas 1 e 2): o custo, a estrutura e os impostos enchem; o que sobra fica no alto.
var Pote = (function () {
  var N = 0, IMP = 0.09, EST = 0.32, K = 1.1, B0 = 290, X = 30, W = 140, RX = 70, RY = 12, COL = ['#083B2A', '#7FBF9C', '#BFC9C4'];
  function rs(n) {
    var a = Math.abs(n), s = Math.round(a * 100) % 100 === 0 ? a.toLocaleString('pt-BR', { maximumFractionDigits: 0 }) : a.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (n < 0 ? '−' : '') + 'R$ ' + s;
  }
  function f(v) { return String(Math.round(v * 10) / 10); }
  function cyl(y0, y1, c) {
    return '<ellipse cx="' + (X + RX) + '" cy="' + f(y0) + '" rx="' + RX + '" ry="' + RY + '" fill="' + c + '"/><rect x="' + X + '" y="' + f(y1) + '" width="' + W + '" height="' + f(y0 - y1) + '" fill="' + c + '"/><ellipse cx="' + (X + RX) + '" cy="' + f(y1) + '" rx="' + RX + '" ry="' + RY + '" fill="' + c + '"/>';
  }
  function lucro(p, c) { return Math.round((p - c - p * IMP - p * EST) * 100) / 100; }
  function svg(p, c) {
    var lu = lucro(p, c), im = p * IMP, es = p * EST, rim = B0 - p * K, s = '', y = B0, id = 'pqc' + (N++);
    [c, es, im].forEach(function (v, i) { var y1 = Math.max(rim, y - v * K); if (y1 < y) s += cyl(y, y1, COL[i]); y = y1; });
    if (lu > 0) s += cyl(y, y - lu * K, '#1DA86A');
    var yt = lu > 0 ? y - lu * K : y;
    s += '<path d="M' + X + ' ' + f(yt) + ' V' + B0 + ' A' + RX + ' ' + RY + ' 0 0 0 ' + (X + W) + ' ' + B0 + ' V' + f(yt) + ' Z" fill="url(#luz3d)"/>';
    // v69: o que enche fica num grupo recortado, para o pote poder encher de baixo para cima (efeitos.js)
    s = '<defs><clipPath id="' + id + '"><rect class="pq-cr" x="0" y="-60" width="200" height="380"/></clipPath></defs><g class="pq-enche" clip-path="url(#' + id + ')">' + s + '</g>';
    s += '<path d="M' + X + ' ' + f(rim) + ' V' + B0 + ' A' + RX + ' ' + RY + ' 0 0 0 ' + (X + W) + ' ' + B0 + ' V' + f(rim) + '" fill="none" stroke="#BFC9C4" stroke-width="2"/>';
    s += '<ellipse cx="' + (X + RX) + '" cy="' + f(rim) + '" rx="' + RX + '" ry="' + RY + '" fill="none" stroke="#101914" stroke-width="2"/>';
    if (lu < 0) {
      var top = B0 - (c + es + im) * K;
      s += '<g class="pq-trans"><path d="M' + X + ' ' + f(rim) + ' V' + f(top) + ' A' + RX + ' ' + RY + ' 0 0 1 ' + (X + W) + ' ' + f(top) + ' V' + f(rim) + '" fill="#FCE9E4" stroke="#E8573A" stroke-width="2" stroke-dasharray="6 4"/><ellipse cx="' + (X + RX) + '" cy="' + f(top) + '" rx="' + RX + '" ry="' + RY + '" fill="#FCE9E4" stroke="#E8573A" stroke-width="2" stroke-dasharray="6 4"/>';
      s += '<text x="' + (X + RX) + '" y="' + f(top - 22) + '" text-anchor="middle" class="pq-t">transborda ' + rs(-lu) + '</text></g>';
    }
    return '<svg class="pq" viewBox="0 0 200 310" aria-hidden="true">' + s + '</svg>';
  }
  return { IMP: IMP, EST: EST, rs: rs, lucro: lucro, svg: svg };
})();

// Formação do preço de venda: preço = custo ÷ (1 − estrutura − impostos − meta de lucro).
(function () {
  var raiz = document.getElementById('fp');
  if (!raiz) return;
  var C = 44, q = function (k) { return raiz.querySelector('[data-fp="' + k + '"]'); };
  var sl = q('meta'), rs = Pote.rs;
  function n2(v) { return v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function refaz() {
    var L = Number(sl.value) / 100, d = 1 - Pote.EST - Pote.IMP - L, p = Math.round(C / d * 100) / 100;
    q('svg').innerHTML = Pote.svg(p, C).replace('0 0 200 310', '0 100 200 210');
    q('es').textContent = rs(Math.round(p * Pote.EST * 100) / 100);
    q('im').textContent = rs(Math.round(p * Pote.IMP * 100) / 100);
    q('lu').textContent = rs(Pote.lucro(p, C));
    q('lp').textContent = sl.value + '%';
    q('p').textContent = rs(p);
    q('conta').innerHTML = '<b>A conta:</b> preço = custo ÷ (1 − estrutura − impostos − meta) = 44 ÷ ' + n2(d) + ' = <b>' + rs(p) + '</b>, um mark-up de ' + n2(p / C) + ' sobre o custo.';
    q('metao').textContent = sl.value + '%'; sl.setAttribute('aria-valuetext', sl.value + '%');
  }
  sl.addEventListener('input', refaz);
  refaz();
})();

// Desconto fora do plano: vende mais, fatura mais e pode lucrar menos. A estrutura do Produto A (R$ 6.400) não muda com o desconto.
(function () {
  var raiz = document.getElementById('fd');
  if (!raiz) return;
  var P = 100, C = 44, Q0 = 200, EST = Pote.EST * P * Q0, MC0 = P * (1 - Pote.IMP) - C, LU0 = Q0 * MC0 - EST;
  var q = function (k) { return raiz.querySelector('[data-fd="' + k + '"]'); }, rs = Pote.rs;
  var sd = q('d'), sv = q('v');
  function un(n) { return n.toLocaleString('pt-BR') + (Math.abs(n) === 1 ? ' unidade' : ' unidades'); }
  function refaz() {
    var d = Number(sd.value) / 100, v = Number(sv.value) / 100;
    var p = Math.round(P * (1 - d) * 100) / 100, mc = Math.round((p * (1 - Pote.IMP) - C) * 100) / 100, n = Math.round(Q0 * (1 + v));
    var rec = Math.round(p * n), lu = Math.round(n * mc - EST), dr = rec - P * Q0, dl = lu - LU0;
    q('p').textContent = rs(p); q('q').textContent = n.toLocaleString('pt-BR'); q('rec').textContent = rs(rec); q('mc').textContent = rs(mc);
    var c = q('lu'); c.textContent = rs(lu); c.className = dl < 0 ? 'no' : 'ok';
    var vd = q('vd'), t;
    if (d === 0) t = '<b>Sem desconto, cada venda deixa os mesmos R$ 47.</b>' + (n > Q0 ? ' Vender mais só aumenta o lucro.' : '');
    else if (mc <= 0) t = '<b>Com esse desconto, a venda não paga nem o produto e os impostos.</b> Vender mais só aumenta o prejuízo.';
    else {
      var emp = Math.ceil(Q0 * MC0 / mc), a = n - Q0;
      t = '<b>' + (a > 0 ? 'Vendeu ' + un(a) + ' a mais, f' : 'F') + 'aturou ' + rs(Math.abs(dr)) + (dr >= 0 ? ' a mais' : ' a menos') + ' e lucrou ' + rs(Math.abs(dl)) + (dl < 0 ? ' a menos.' : ' a mais.') + '</b> ' + (dl < 0 ? 'Para empatar, precisaria vender ' + un(emp) + ' (' + (emp - Q0) + ' a mais).' : 'Aqui o volume compensou: o mínimo para empatar era ' + un(emp) + '.');
    }
    vd.innerHTML = t; vd.className = 'fd-v ' + (dl < 0 ? 'no' : 'ok');
    q('do').textContent = sd.value + '%'; sd.setAttribute('aria-valuetext', sd.value + '%');
    q('vo').textContent = sv.value + '%'; sv.setAttribute('aria-valuetext', sv.value + '%');
  }
  sd.addEventListener('input', refaz); sv.addEventListener('input', refaz);
  refaz();
})();

// Rentabilidade por produto: três potes do tamanho do preço; o preço da promoção do B é simulável.
(function () {
  var raiz = document.getElementById('et');
  if (!raiz) return;
  var rs = Pote.rs;
  var cards = Array.prototype.slice.call(raiz.querySelectorAll('[data-et="t"]'));
  var sl = raiz.querySelector('[data-et="pb"]'), slo = raiz.querySelector('[data-et="pbo"]'), tot = raiz.querySelector('[data-et="tot"]');
  function q(t, k) { return t.querySelector('[data-et="' + k + '"]'); }
  function refaz() {
    var meses = [];
    cards.forEach(function (t) {
      var p = t.hasAttribute('data-b') ? Number(sl.value) : Number(t.getAttribute('data-p'));
      var c = Number(t.getAttribute('data-c')), n = Number(t.getAttribute('data-q'));
      var lu = Pote.lucro(p, c);
      meses.push(Math.round(lu * n));
      t.classList.toggle('no', lu < 0);
      q(t, 'svg').innerHTML = Pote.svg(p, c);
      q(t, 'p').textContent = rs(p);
      q(t, 'r').textContent = (lu >= 0 ? 'Sobra ' : 'Perde ') + rs(Math.abs(lu)) + ' por venda';
      q(t, 'm').textContent = rs(Math.round(lu / p * 100)) + ' de cada R$ 100';
    });
    var soma = meses.reduce(function (a, b) { return a + b; }, 0);
    tot.innerHTML = 'No mês: ' + rs(meses[0]) + meses.slice(1).map(function (m) { return (m < 0 ? ' − ' : ' + ') + rs(Math.abs(m)); }).join('') + ' = <b>' + rs(Math.abs(soma)) + '</b> de ' + (soma < 0 ? 'prejuízo.' : 'lucro.');
    slo.textContent = rs(Number(sl.value)); sl.setAttribute('aria-valuetext', rs(Number(sl.value)));
  }
  sl.addEventListener('input', refaz);
  refaz();
})();

// Entregas em abas: uma resposta por vez. Sem JavaScript, as três aparecem uma embaixo da outra.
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
