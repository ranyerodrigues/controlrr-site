// v72: menu do celular e guia de quem chega por um link do Instagram.
// Lê só o endereço (?aba=, ?origem=, ?utm_content=). Sem cookie, sem pixel, nada é guardado nem enviado.
(function () {
  // Menu do celular
  var bt = document.getElementById('hd-mob-btn'), mn = document.getElementById('hd-mob');
  if (bt && mn) {
    var abre = function (on) { mn.hidden = !on; bt.setAttribute('aria-expanded', on ? 'true' : 'false'); bt.textContent = on ? 'Fechar' : 'Menu'; };
    bt.addEventListener('click', function () { abre(mn.hidden); });
    mn.addEventListener('click', function (e) { if (e.target.closest('a')) abre(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !mn.hidden) { abre(false); bt.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth > 1060 && !mn.hidden) abre(false); });
  }

  // Origem do contato: vai junto na mensagem do WhatsApp, só se a pessoa clicar
  var q = new URLSearchParams(location.search);
  var limpa = function (v) { return String(v || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40); };
  var org = limpa(q.get('origem')), cont = limpa(q.get('utm_content')), aba = limpa(q.get('aba'));
  var tag = org ? '\n[Origem: ' + org + (cont ? '/' + cont : '') + ']' : '';
  window.CRR_ORIGEM = tag;
  if (tag) ['c-wa', 'f-wa'].forEach(function (id) {
    var a = document.getElementById(id); if (!a || !/[?&]text=/.test(a.href)) return;
    var i = a.href.indexOf('text='); a.href = a.href.slice(0, i + 5) + encodeURIComponent(decodeURIComponent(a.href.slice(i + 5)) + tag);
  });

  // Guia: aparece para quem veio de um link com origem ou aba
  var ALVO = {
    minimo: { sel: '#minimo', msg: 'Coloque quanto vende e quanto gasta por mês e veja o mínimo para não ter prejuízo.' },
    preco: { tab: 'tb-1', sel: '#fp', msg: 'Mude a meta de lucro e veja o preço de venda que paga tudo.' },
    desconto: { tab: 'tb-1', sel: '#fd', msg: 'Mude o desconto e as unidades a mais e veja se o lucro sobe ou cai.' },
    pote: { tab: 'tb-2', sel: '#entregas [role=tablist]', msg: 'Mude o preço da promoção do Produto B e veja quando o pote para de transbordar.' },
    desvio: { tab: 'tb-3', sel: '#entregas [role=tablist]', msg: 'Mude o limite de aviso e veja quais custos do mês passaram do previsto.' }
  };
  var bar = document.getElementById('imersao');
  if (!bar) return;
  var vai = function (k, rola) {
    var a = ALVO[k]; if (!a) return;
    if (a.tab) { var t = document.getElementById(a.tab); if (t && t.getAttribute('aria-selected') !== 'true') t.click(); }
    var m = bar.querySelector('[data-im="msg"]'); if (m) m.textContent = a.msg;
    if (rola) { var el = document.querySelector(a.sel); if (el) el.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
  };
  bar.addEventListener('click', function (e) {
    var l = e.target.closest('[data-im-ir]');
    if (l) { e.preventDefault(); vai(l.getAttribute('data-im-ir'), true); return; }
    if (e.target.closest('[data-im="fechar"]')) bar.hidden = true;
  });
  if (!org && !ALVO[aba]) return;
  bar.hidden = false;
  if (ALVO[aba]) {
    var ir = function () { vai(aba, true); };
    if (document.readyState === 'complete') setTimeout(ir, 50); else window.addEventListener('load', function () { setTimeout(ir, 50); });
  }
})();
