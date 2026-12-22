/* v78: abas do método (Produtividade, Custo da hora, Custo da obra, BDI e preço, Contrato e acompanhamento).
   Sem JavaScript, as cinco folhas aparecem uma abaixo da outra. Setas do teclado trocam de aba. */
(function () {
  var lista = document.querySelector('#metodo [role="tablist"]');
  if (!lista) return;
  var abas = [].slice.call(lista.querySelectorAll('[role="tab"]'));
  var mostra = function (aba, foco) {
    abas.forEach(function (a) {
      var sel = a === aba;
      a.setAttribute('aria-selected', sel ? 'true' : 'false');
      a.tabIndex = sel ? 0 : -1;
      document.getElementById(a.getAttribute('aria-controls')).hidden = !sel;
    });
    if (foco) aba.focus();
  };
  document.getElementById('metodo').classList.add('js-abas');
  abas.forEach(function (a, i) {
    a.addEventListener('click', function () { mostra(a); });
    a.addEventListener('keydown', function (e) {
      var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? abas.length - 1 : null;
      if (j === null) return;
      e.preventDefault();
      mostra(abas[(j + abas.length) % abas.length], true);
    });
  });
  mostra(abas[0]);
})();
