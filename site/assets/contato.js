/* v93: "Monte a sua mensagem" no Contato. Junta as respostas num texto e abre o WhatsApp com ele pronto.
   Nada é enviado ao site nem guardado: a pessoa vê o texto no WhatsApp antes de mandar. */
(function () {
  var f = document.getElementById('monta');
  if (!f) return;
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = function (n) { return String((f.elements[n] || {}).value || '').trim().slice(0, 60); };
    var linhas = ['Olá! Vim pelo site da ControlRR e quero marcar a conversa online de 30 minutos.'];
    if (v('empresa')) linhas.push('Empresa: ' + v('empresa'));
    if (v('obra')) linhas.push('Tipo de obra: ' + v('obra'));
    if (v('peso')) linhas.push('O que mais pesa hoje: ' + v('peso'));
    if (v('equipe')) linhas.push('Pessoas na equipe: ' + v('equipe'));
    var texto = linhas.join('\n') + (window.CRR_ORIGEM || '');
    if (window.umami && typeof window.umami.track === 'function') window.umami.track('monte sua mensagem', { obra: v('obra') || '-', peso: v('peso') || '-' });
    location.href = f.getAttribute('data-wa-base') + '?text=' + encodeURIComponent(texto);
  });
})();
