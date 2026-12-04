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

// Esferas do topo: movimento leve ao rolar (paralaxe), só com movimento permitido.
(function () {
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var obs = Array.prototype.slice.call(document.querySelectorAll('.orbs .ob'));
  if (!obs.length) return;
  var pedido = false;
  function mexe() {
    pedido = false;
    var y = window.scrollY || 0;
    if (y > 1200) return;
    obs.forEach(function (o) { o.style.transform = 'translate3d(0,' + (y * Number(o.getAttribute('data-px') || 0)).toFixed(1) + 'px,0)'; });
  }
  window.addEventListener('scroll', function () { if (!pedido) { pedido = true; requestAnimationFrame(mexe); } }, { passive: true });
})();

// Movimento imersivo: rolagem suave, títulos palavra por palavra, números que contam e partes ligadas à rolagem.
// Tudo depende da classe fx (só com movimento permitido); sem ela o conteúdo aparece pronto.
(function () {
  var d = document.documentElement;
  if (!d.classList.contains('fx')) return;
  var each = function (sel, fn) { Array.prototype.forEach.call(document.querySelectorAll(sel), fn); };

  // 1. Rolagem suave só no computador (mouse ou trackpad); no celular fica a rolagem nativa.
  var lenis = null;
  if (window.Lenis && matchMedia('(pointer:fine)').matches) {
    lenis = new window.Lenis({ lerp: 0.1, anchors: { offset: -90 } });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(performance.now());
  }

  // 2. Títulos revelados palavra por palavra.
  function quebra(h) {
    var i = 0;
    Array.prototype.slice.call(h.childNodes).forEach(function (n) {
      if (n.nodeType !== 3 || !n.nodeValue.trim()) return;
      var frag = document.createDocumentFragment();
      n.nodeValue.split(/(\s+)/).forEach(function (p) {
        if (!p) return;
        if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
        var w = document.createElement('span'), s = document.createElement('span');
        w.className = 'wd'; s.textContent = p; s.style.setProperty('--i', i++); w.appendChild(s); frag.appendChild(w);
      });
      n.parentNode.replaceChild(frag, n);
    });
  }
  var hio = new IntersectionObserver(function (itens) {
    itens.forEach(function (it) { if (it.isIntersecting) { it.target.classList.add('ws-in'); hio.unobserve(it.target); } });
  }, { threshold: 0.3 });
  each('h1, h2', function (h) { quebra(h); hio.observe(h); });

  // 3. Valores da escada e do relatório contam até o número quando aparecem.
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

  // 4. Pote enche e escada sobe conforme a rolagem.
  d.classList.add('sc');
  var potes = Array.prototype.slice.call(document.querySelectorAll('.pote'));
  var escadas = Array.prototype.slice.call(document.querySelectorAll('.tp-esc .esc'));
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
    escadas.forEach(function (e) {
      // Escada já visível ao abrir (computador): sobe com os primeiros 360 px de rolagem.
      // Escada abaixo da dobra (celular): sobe enquanto atravessa a tela.
      var li = e.querySelectorAll('li'), y = window.scrollY || 0;
      if (e._topo == null) e._topo = e.getBoundingClientRect().top + y < window.innerHeight * 0.7;
      var k = e._topo ? Math.min(1, y / 360) : prog(e, 0.8, 0.3);
      var nivel = Math.ceil(k * li.length);
      Array.prototype.forEach.call(li, function (l, i) { l.classList.toggle('sobe', i < nivel); });
    });
  }
  function pede() { if (!pedido) { pedido = true; requestAnimationFrame(atualiza); } }
  if (lenis) lenis.on('scroll', pede);
  window.addEventListener('scroll', pede, { passive: true });
  window.addEventListener('resize', pede);
  atualiza();
})();
