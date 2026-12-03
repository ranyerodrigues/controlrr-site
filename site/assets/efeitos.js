// Efeitos de rolagem da ControlRR: aparecem só com JavaScript e se a pessoa não pediu menos movimento.
(function () {
  var d = document.documentElement;
  if (!('IntersectionObserver' in window)) return;
  // No celular, a barra fixa de agendar só aparece depois que o botão do topo sai da tela.
  var barra = document.querySelector('.mcta'), botoes = document.querySelector('.tp-btn');
  if (barra && botoes) {
    new IntersectionObserver(function (e) { barra.classList.toggle('mc-off', e[0].isIntersecting); }).observe(botoes);
  }
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  d.classList.add('fx');
  function conta(el) {
    var alvo = Number(el.getAttribute('data-count')), pre = el.getAttribute('data-pre') || '', t0 = null;
    function passo(t) {
      t0 = t0 || t;
      var p = Math.min(1, (t - t0) / 1000), v = Math.round(alvo * (1 - Math.pow(1 - p, 3)));
      el.textContent = pre + v.toLocaleString('pt-BR');
      if (p < 1) requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }
  var io = new IntersectionObserver(function (itens) {
    itens.forEach(function (it) {
      if (!it.isIntersecting) return;
      it.target.classList.add('in');
      io.unobserve(it.target);
      Array.prototype.forEach.call(it.target.querySelectorAll('[data-count]'), conta);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  Array.prototype.forEach.call(document.querySelectorAll('.rv'), function (el) { io.observe(el); });
})();
