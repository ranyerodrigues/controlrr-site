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
    if (tot) tot.innerHTML = 'No mês: vendas de <b>' + rs(vendas, 0) + '</b> e ' + (res < 0 ? 'prejuízo' : 'lucro') + ' de <b>' + rs(Math.abs(res), 0) + '</b> (' + (vendas ? pc(Math.abs(res) / vendas * 100) : '—') + ')' + '.';
    var e = caixa.querySelector('[data-cp="est"]'); if (e) e.textContent = vendas ? pc(est * 100) : '—';
  }
  ins.forEach(function (i) { i.addEventListener('input', refaz); });
  var bt = caixa.querySelector('[data-cp="reset"]');
  if (bt) bt.addEventListener('click', function () { ins.forEach(function (i, k) { i.value = padrao[k]; }); refaz(); });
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
