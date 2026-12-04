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

// Movimento contido: números que contam e o pote que enche ao rolar.
// Tudo depende da classe fx (só com movimento permitido); sem ela o conteúdo aparece pronto.
(function () {
  var d = document.documentElement;
  if (!d.classList.contains('fx')) return;
  var each = function (sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); };

  // 1. Valores da escada e do relatório contam até o número quando aparecem.
  function conta(el) {
    var n = el.firstChild;
    if (!n || n.nodeType !== 3) return;
    var m = n.nodeValue.match(/^(\D*?)(\d[\d.]*)(.*)$/);
    if (!m) return;
    var alvo = Number(m[2].replace(/\./g, '')), final = n.nodeValue, t0 = null;
    function passo(t) {
      t0 = t0 || t;
      var p = Math.min(1, (t - t0) / 1100), v = Math.round(alvo * (1 - Math.pow(1 - p, 3)));
      n.nodeValue = p < 1 ? m[1] + v.toLocaleString('pt-BR') + m[3] : final;
      if (p < 1) requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }
  var cio = new IntersectionObserver(function (itens) {
    itens.forEach(function (it) { if (it.isIntersecting) { conta(it.target); cio.unobserve(it.target); } });
  }, { threshold: 0.6 });
  each('.esc-v, .rl-k b', function (el) { cio.observe(el); });

  // 2. Pote enche conforme a rolagem.
  d.classList.add('sc');
  var potes = Array.prototype.slice.call(document.querySelectorAll('.pote'));
  function prog(el, ini, fim) {
    var r = el.getBoundingClientRect(), vh = window.innerHeight;
    return Math.max(0, Math.min(1, (vh * ini - r.top) / (vh * (ini - fim))));
  }
  var pedido = false;
  function atualiza() {
    pedido = false;
    potes.forEach(function (p) {
      var k = prog(p, 0.95, 0.4), cam = p.querySelectorAll('.pl'), on = 0;
      Array.prototype.forEach.call(cam, function (c, i) {
        if (k >= (i + 1) / (cam.length + 1)) c.classList.add('on');
        if (c.classList.contains('on')) on++;
      });
      if (on === cam.length) p.classList.add('cheio');
    });
  }
  function pede() { if (!pedido) { pedido = true; requestAnimationFrame(atualiza); } }
  window.addEventListener('scroll', pede, { passive: true });
  window.addEventListener('resize', pede);
  atualiza();
})();
