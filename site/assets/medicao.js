/* v92: medição anônima com o Umami (sem cookie, sem dado pessoal; o script do Umami fica em assets/umami.js e só conta em controlrr.com.br).
   Eventos: clique em WhatsApp e e-mail (com o lugar do botão) e chegada às seções Pacotes e Contato (fim da página). */
(function () {
  var conta = function (nome, dados) { if (window.umami && typeof window.umami.track === 'function') window.umami.track(nome, dados); };
  var lugar = function (el) {
    if (el.closest('header')) return 'menu';
    var pk = el.closest('#pacotes .pk');
    if (pk) return 'pacote: ' + pk.querySelector('h3').textContent.trim();
    var s = el.closest('section, footer');
    return s ? (s.id || s.className.split(' ')[0] || 'pagina') : 'pagina';
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    if (a.hasAttribute('data-wa')) conta('whatsapp', { lugar: lugar(a) });
    else if (/^mailto:/i.test(a.getAttribute('href'))) conta('email', { lugar: lugar(a) });
    else if (/instagram\.com/i.test(a.href)) conta('instagram', { lugar: lugar(a) });
  });
  if (!('IntersectionObserver' in window)) return;
  [['pacotes', 'chegou a pacotes'], ['contato', 'chegou ao fim']].forEach(function (par) {
    var el = document.getElementById(par[0]);
    if (!el) return;
    var io = new IntersectionObserver(function (ent) {
      if (ent[0].isIntersecting) { conta(par[1]); io.disconnect(); }
    }, { threshold: 0.25 });
    io.observe(el);
  });
})();
