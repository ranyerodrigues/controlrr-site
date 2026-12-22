/* v77: movimento leve. As seções entram ao rolar, a barra do exemplo cresce, os números contam até o valor e os
   desvios da tabela acendem em sequência. Desligado com prefers-reduced-motion ou ?movimento=0.
   Sem JavaScript (ou desligado), tudo aparece parado e completo. */
(function () {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]movimento=0\b/.test(location.search)) return;
  var raiz = document.documentElement;
  raiz.classList.add('mv');
  var conta = function (el) {
    var alvo = el.getAttribute('data-conta'), m = alvo.match(/^(\D*)([\d.]+)(.*)$/);
    if (!m) return;
    var n = Number(m[2].replace(/\./g, '')), t0 = null, dur = 900;
    var fmt = function (v) { return m[1] + Math.round(v).toLocaleString('pt-BR') + m[3]; };
    el.textContent = fmt(0);
    var passo = function (t) {
      if (!t0) t0 = t;
      var p = Math.min(1, (t - t0) / dur);
      el.textContent = fmt(n * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(passo); else el.textContent = alvo;
    };
    requestAnimationFrame(passo);
  };
  var liga = function (el) {
    el.classList.add('on');
    el.querySelectorAll('[data-conta]').forEach(conta);
  };
  var els = document.querySelectorAll('[data-rev]');
  if (!('IntersectionObserver' in window)) { els.forEach(liga); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { liga(e.target); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  els.forEach(function (el) { io.observe(el); });
})();
