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
})();

// Topo: o pote e os números flutuam devagar (CSS) e o palco inclina de leve seguindo o mouse.
(function () {
  var d = document.documentElement, p = document.getElementById('p3');
  if (!p || !d.classList.contains('fx') || !window.matchMedia || matchMedia('(hover: none)').matches) return;
  var c = p.querySelector('.p3-cena'), ks = p.querySelectorAll('.p3c[data-z]');
  p.addEventListener('mousemove', function (e) {
    if (innerWidth <= 900) return;
    var r = p.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    c.style.transform = 'rotateY(' + (x * 8) + 'deg) rotateX(' + (-y * 6) + 'deg)';
    Array.prototype.forEach.call(ks, function (k) { var z = Number(k.getAttribute('data-z')); k.style.translate = (x * z * .25) + 'px ' + (y * z * .2) + 'px'; });
  });
  p.addEventListener('mouseleave', function () { c.style.transform = ''; Array.prototype.forEach.call(ks, function (k) { k.style.translate = ''; }); });
})();

// v69 (protótipo): topo. Os lançamentos do mês caem soltos e entram na conta, linha por linha.
// Sem JavaScript ou com menos movimento, a conta já aparece pronta e as notas nem aparecem.
(function () {
  var d = document.documentElement, cg = document.getElementById('cg');
  if (!cg || !d.classList.contains('fx') || !cg.animate) return;
  var notas = cg.querySelectorAll('.cg-n'), bt = document.getElementById('cg-de-novo'), anims = [], timers = [];
  var linhas = ['cg-v', 'cg-var', 'cg-fix'], resto = cg.querySelectorAll('.cg-res,.cg-cem,.cg-cs,.cg-f');
  function limpa() { anims.forEach(function (a) { a.cancel(); }); anims = []; timers.forEach(clearTimeout); timers = []; }
  function mostra(el, atraso) {
    anims.push(el.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: atraso, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }));
  }
  function toca() {
    limpa(); cg.classList.add('cg-esp'); if (bt) bt.disabled = true;
    // 1. as notas caem bagunçadas
    Array.prototype.forEach.call(notas, function (n, i) {
      anims.push(n.animate([{ opacity: 0, transform: 'translateY(-60px) rotate(0deg)' }, { opacity: 1, transform: 'translateY(0) rotate(var(--r))' }],
        { duration: 650, delay: 80 * i, easing: 'cubic-bezier(.3,1.3,.5,1)', fill: 'both' }));
    });
    // 2. cada nota voa para a linha da conta a que pertence
    timers.push(setTimeout(function () {
      var fim = {};
      Array.prototype.forEach.call(notas, function (n, i) {
        var alvo = document.getElementById(n.getAttribute('data-to')).querySelector('b');
        var a = alvo.getBoundingClientRect(), b = n.getBoundingClientRect();
        var dx = (a.left + a.width / 2) - (b.left + b.width / 2), dy = (a.top + a.height / 2) - (b.top + b.height / 2);
        var atraso = 110 * i;
        anims.push(n.animate([{ opacity: 1, transform: 'translate(0,0) rotate(var(--r)) scale(1)' }, { opacity: 0, transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(0deg) scale(.5)' }],
          { duration: 620, delay: atraso, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'both' }));
        fim[n.getAttribute('data-to')] = atraso + 520;
      });
      cg.classList.remove('cg-esp');
      var t = 0;
      linhas.forEach(function (id) { t = fim[id]; mostra(document.getElementById(id), t); });
      Array.prototype.forEach.call(resto, function (el, i) { mostra(el, t + 250 + 220 * i); });
      timers.push(setTimeout(function () { if (bt) bt.disabled = false; }, t + 250 + 220 * resto.length + 400));
    }, 80 * notas.length + 1100));
  }
  if (bt) { bt.hidden = false; bt.addEventListener('click', toca); }
  // começa quando a conta aparece na tela (no celular ela fica abaixo do texto do topo)
  cg.classList.add('cg-esp');
  new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { o.disconnect(); toca(); } }, { threshold: .35 }).observe(cg);
})();
