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
