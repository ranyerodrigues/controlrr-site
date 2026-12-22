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

// v70: as abas de "O que você recebe" mostram o serviço acontecendo quando a pessoa abre a aba.
// Rentabilidade: cada pote enche de baixo para cima; o do Produto B transborda. Previsto x realizado: os desvios aparecem
// conta por conta e as que passaram do limite acendem. Sem JavaScript ou com menos movimento, tudo aparece pronto.
(function () {
  var d = document.documentElement;
  if (!d.classList.contains('fx') || !document.body.animate || !window.MutationObserver) return;
  var EZ = 'cubic-bezier(.2,.8,.2,1)';
  function surge(el, atraso) { return el.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: atraso, easing: EZ, fill: 'backwards' }); }
  function potes() {
    var cards = document.querySelectorAll('#et .pq-c');
    Array.prototype.forEach.call(cards, function (c, i) {
      var t0 = 250 * i, r = c.querySelector('.pq-cr'), tr = c.querySelector('.pq-trans'), fim = t0 + 1100;
      if (r) r.animate([{ transform: 'translateY(380px)' }, { transform: 'translateY(0)' }], { duration: 1100, delay: t0, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'backwards' });
      if (tr) {
        tr.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: fim, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'backwards' });
        c.querySelector('.pq-s').animate([{ transform: 'none' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(-3px)' }, { transform: 'none' }], { duration: 420, delay: fim + 380 });
        fim += 400;
      }
      Array.prototype.forEach.call(c.querySelectorAll('[data-et="r"],[data-et="m"]'), function (e) { surge(e, fim); });
    });
    var tot = document.querySelector('#et [data-et="tot"]'); if (tot) surge(tot, 250 * cards.length + 1500);
  }
  function desvios() {
    var linhas = document.querySelectorAll('#pr .pr-r'), t = 0;
    Array.prototype.forEach.call(linhas, function (l, i) {
      t = 180 * i;
      var bar = l.querySelector('.pr-b i'), dv = l.querySelector('.pr-d');
      surge(l, t);
      if (bar) bar.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 600, delay: t + 200, easing: EZ, fill: 'backwards' });
      if (dv) surge(dv, t + 650);
      if (l.classList.contains('no')) {
        l.animate([{ backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%' }], { duration: 500, delay: t + 650, easing: EZ, fill: 'backwards' });
        l.animate([{ boxShadow: '0 0 0 0 rgba(232,87,58,.45)' }, { boxShadow: '0 0 0 10px rgba(232,87,58,0)' }], { duration: 700, delay: t + 700 });
      }
    });
    Array.prototype.forEach.call(document.querySelectorAll('#pr .pr-tot,#pr .pr-al'), function (e, i) { surge(e, t + 1100 + 250 * i); });
  }
  [['en-2', potes], ['en-3', desvios]].forEach(function (par) {
    var p = document.getElementById(par[0]); if (!p) return;
    new MutationObserver(function () { if (!p.hidden) par[1](); }).observe(p, { attributes: true, attributeFilter: ['hidden'] });
  });
})();

// v71: site animado ligado por padrão (aprovado pelo Ranye). ?movimento=0 desliga, para comparar.
(function () {
  if (/[?&]movimento=0\b/.test(location.search) || !document.documentElement.classList.contains('fx')) return;
  var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'assets/movimento.css'; document.head.appendChild(l);
  var s = document.createElement('script'); s.src = 'assets/movimento.js'; document.body.appendChild(s);
})();
