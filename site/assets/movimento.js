// Protótipo "site animado" (só com ?movimento=1 no endereço). Tudo some sem JavaScript ou com menos movimento.
(function () {
  var d = document.documentElement;
  d.classList.add('mvp');
  var raf = window.requestAnimationFrame.bind(window);
  function cl(x) { return Math.max(0, Math.min(1, x)); }
  function todos(s, f) { Array.prototype.forEach.call(document.querySelectorAll(s), f); }

  // 1. barra de progresso
  var prog = document.createElement('div'); prog.className = 'mv-prog'; prog.setAttribute('aria-hidden', 'true'); document.body.appendChild(prog);

  // 2. entrada ao rolar, com atraso em cascata dentro de cada grupo
  var grupos = ['#problema .sh,#problema .pb-h', '#minimo .sh', '#servicos .sh', '#servicos .sv-c', '#entregas .sh', '.tabs', '#entregas .wg', '.cta-meio-in', '#como .sh', '#como .cw-d>div', '#sobre .sh', '#sobre .qc-m', '#sobre details', '#contato .sh', '#contato .ct-b'];
  var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('mv-in'); io.unobserve(e.target); } }); }, { threshold: .15, rootMargin: '0px 0px -8% 0px' });
  grupos.forEach(function (s) { todos(s, function (el, i) { el.classList.add('mv-r'); el.style.transitionDelay = (i % 4) * 90 + 'ms'; io.observe(el); }); });

  // 3. títulos: cada palavra acende conforme o título sobe na tela
  var titulos = [];
  todos('section .h2', function (h) {
    var ws = h.textContent.trim().split(/\s+/);
    h.setAttribute('aria-label', h.textContent.trim());
    h.innerHTML = ws.map(function (w) { return '<span class="mv-w" aria-hidden="true">' + w + '</span>'; }).join(' ');
    titulos.push({ h: h, ws: h.querySelectorAll('.mv-w') });
  });

  // 4 e 5. luz do mouse no topo e brilho nos cartões
  var topo = document.getElementById('topo');
  if (topo && matchMedia('(hover: hover)').matches) {
    topo.addEventListener('mousemove', function (e) { var r = topo.getBoundingClientRect(); topo.style.setProperty('--mx', (e.clientX - r.left) + 'px'); topo.style.setProperty('--my', (e.clientY - r.top) + 'px'); });
    todos('.sv-c, .wg, #como ol li, .cw-d>div, .cg-p', function (c) {
      c.classList.add('mv-g');
      c.addEventListener('mousemove', function (e) { var r = c.getBoundingClientRect(); c.style.setProperty('--gx', (e.clientX - r.left) + 'px'); c.style.setProperty('--gy', (e.clientY - r.top) + 'px'); });
    });
    // 6. botão principal acompanha o mouse alguns pixels
    todos('.btn-v', function (b) {
      b.addEventListener('mousemove', function (e) { var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - r.left) / r.width - .5) * 10 + 'px,' + ((e.clientY - r.top) / r.height - .5) * 8 + 'px)'; });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
  }

  // 7. Como funciona: linha de progresso e passos acendendo
  var cw = document.querySelector('#como .cw-p'), passos = cw ? cw.querySelectorAll('li') : [], linha;
  if (cw) { linha = document.createElement('span'); linha.className = 'mv-linha'; linha.setAttribute('aria-hidden', 'true'); linha.innerHTML = '<i></i>'; cw.appendChild(linha); }

  // 8. menu escuro sobre a seção escura; 9. escada sobe com a rolagem
  var hd = document.querySelector('.hd'), como = document.getElementById('como'), degraus = document.querySelectorAll('.pb-esc li');

  var pendente = false;
  function quadro() {
    pendente = false;
    var H = innerHeight, max = document.documentElement.scrollHeight - H;
    prog.style.transform = 'scaleX(' + (max > 0 ? scrollY / max : 0) + ')';
    titulos.forEach(function (t) {
      var r = t.h.getBoundingClientRect(), p = cl((H * .92 - r.top) / (H * .45)), n = t.ws.length;
      Array.prototype.forEach.call(t.ws, function (w, i) { w.style.opacity = .18 + .82 * cl(p * n - i); });
    });
    if (cw) {
      var r = cw.getBoundingClientRect(), p = cl((H * .75 - r.top) / (r.height + H * .25));
      linha.firstChild.style.transform = 'scaleX(' + p + ')';
      Array.prototype.forEach.call(passos, function (li, i) { li.classList.toggle('mv-on', p >= (i + .5) / passos.length); });
    }
    if (hd && como) { var rc = como.getBoundingClientRect(); hd.classList.toggle('mv-escuro', rc.top < 60 && rc.bottom > 60); }
    Array.prototype.forEach.call(degraus, function (li, i) {
      var r = li.getBoundingClientRect(), p = cl((H - r.top) / (H * .35));
      li.style.transform = 'translateY(' + (1 - p) * (40 + i * 12) + 'px)'; li.style.opacity = .2 + .8 * p;
    });
  }
  function pede() { if (!pendente) { pendente = true; raf(quadro); } }
  addEventListener('scroll', pede, { passive: true }); addEventListener('resize', pede);
  quadro();
})();
