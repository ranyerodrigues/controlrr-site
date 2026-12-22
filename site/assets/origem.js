/* v75: marca a origem na mensagem do WhatsApp quando a pessoa chega por um link com ?origem= ou ?utm_content=.
   Lê só o endereço; nada é guardado nem enviado. A marca aparece na mensagem, que a pessoa vê antes de enviar. */
(function () {
  var q = new URLSearchParams(location.search);
  var limpa = function (s) { return String(s || '').replace(/[^\w\/\-]/g, '').slice(0, 40); };
  var o = [limpa(q.get('origem')), limpa(q.get('utm_content'))].filter(Boolean).join('/');
  if (!o) return;
  window.CRR_ORIGEM = ' [Origem: ' + o + ']';
  document.querySelectorAll('a[data-wa]').forEach(function (a) {
    var i = a.href.indexOf('?text=');
    if (i < 0) return;
    var t = decodeURIComponent(a.href.slice(i + 6));
    a.href = a.href.slice(0, i) + '?text=' + encodeURIComponent(t + window.CRR_ORIGEM);
  });
})();
