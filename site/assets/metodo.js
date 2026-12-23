/* v83: método em lista. Cada botão abre a sua folha ao lado; setas do teclado andam pela lista.
   Sem JavaScript, todas as folhas aparecem em sequência. */
(function () {
  var m = document.querySelector('.met');
  if (!m) return;
  var bs = [].slice.call(m.querySelectorAll('[role="tab"]'));
  var painel = function (b) { return document.getElementById(b.getAttribute('aria-controls')); };
  var abre = function (b, foco) {
    bs.forEach(function (x) {
      var on = x === b;
      x.setAttribute('aria-selected', on ? 'true' : 'false');
      x.tabIndex = on ? 0 : -1;
      painel(x).hidden = !on;
    });
    if (foco) b.focus();
  };
  m.classList.add('js');
  bs.forEach(function (b, i) {
    b.addEventListener('click', function () {
      abre(b);
      if (matchMedia('(max-width: 900px)').matches) painel(b).scrollIntoView({ block: 'start' });
    });
    b.addEventListener('keydown', function (e) {
      var d = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : 0;
      if (d) { e.preventDefault(); abre(bs[(i + d + bs.length) % bs.length], true); }
    });
  });
  abre(bs[0]);
})();

/* v93: no celular, a lista "O que inclui" de cada pacote começa fechada (no computador fica aberta; sem JavaScript, aberta). */
(function () {
  if (!matchMedia('(max-width: 640px)').matches) return;
  document.querySelectorAll('#pacotes details.inc').forEach(function (d) { d.open = false; });
})();
