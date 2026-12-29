// Menu do celular
(function () {
  var botao = document.querySelector('.abre-menu');
  if (!botao) return;
  var menu = document.getElementById('menu');
  function abrir(sim) {
    menu.classList.toggle('aberto', sim);
    botao.setAttribute('aria-expanded', sim);
  }
  botao.addEventListener('click', function () { abrir(!menu.classList.contains('aberto')); });
  document.addEventListener('click', function (e) {
    if (!botao.contains(e.target) && (!menu.contains(e.target) || e.target.closest('a'))) abrir(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && menu.classList.contains('aberto')) { abrir(false); botao.focus(); }
  });
})();

// Topo: passa pelos países sozinho. Dá para escolher um país ou pausar.
(function () {
  var topo = document.getElementById('topo');
  if (!topo) return; // as páginas dos países têm uma foto só
  var slides = [].slice.call(topo.querySelectorAll('.slide'));
  var abas = [].slice.call(topo.querySelectorAll('.aba'));
  var destinos = [].slice.call(topo.querySelectorAll('.destino'));
  var pausa = topo.querySelector('.pausa');
  var TEMPO = 6000;
  var atual = 0, pedido = 0, relogio = null;
  var parado = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // As fotos dos outros países só são baixadas depois que a página abre.
  function carregar(slide) {
    slide.querySelectorAll('[data-srcset]').forEach(function (s) { s.srcset = s.dataset.srcset; s.removeAttribute('data-srcset'); });
    slide.querySelectorAll('[data-src]').forEach(function (i) { i.src = i.dataset.src; i.removeAttribute('data-src'); });
    return Promise.all([].map.call(slide.querySelectorAll('img'), function (i) { return i.decode().catch(function () {}); }));
  }
  function mostrar(n) {
    var meu = ++pedido;
    clearTimeout(relogio);
    carregar(slides[n]).then(function () {
      if (meu !== pedido) return;
      atual = n;
      slides.forEach(function (s, i) { s.classList.toggle('ativa', i === n); });
      abas.forEach(function (a, i) { a.setAttribute('aria-pressed', i === n); });
      destinos.forEach(function (d, i) { d.hidden = i !== n; });
      agendar();
    });
  }
  function agendar() {
    clearTimeout(relogio);
    if (!parado && !document.hidden) relogio = setTimeout(function () { mostrar((atual + 1) % slides.length); }, TEMPO);
  }
  function parar(sim) {
    parado = sim;
    topo.classList.toggle('parado', sim);
    pausa.setAttribute('aria-label', sim ? 'Continuar a troca de fotos' : 'Pausar a troca de fotos');
    agendar();
  }
  abas.forEach(function (a, i) { a.addEventListener('click', function () { parar(true); mostrar(i); }); });
  pausa.addEventListener('click', function () { parar(!parado); });
  document.addEventListener('visibilitychange', agendar);
  parar(parado);
  addEventListener('load', function () { slides.forEach(carregar); });
})();

// Galerias: as setas passam uma foto por vez (no celular também dá para arrastar).
document.querySelectorAll('.galeria').forEach(function (g) {
  var trilho = g.querySelector('.trilho');
  var total = trilho.children.length;
  g.querySelectorAll('button').forEach(function (b) {
    b.addEventListener('click', function () {
      var atual = Math.round(trilho.scrollLeft / trilho.clientWidth);
      var proxima = (atual + Number(b.dataset.passo) + total) % total;
      var calma = matchMedia('(prefers-reduced-motion: reduce)').matches;
      trilho.scrollTo({ left: proxima * trilho.clientWidth, behavior: calma ? 'auto' : 'smooth' });
    });
  });
});

// O que provar: abre um prato por vez, ao passar o mouse, tocar ou usar o teclado.
document.querySelectorAll('.pratos').forEach(function (lista) {
  var pratos = [].slice.call(lista.children);
  function medir() {
    pratos.forEach(function (p) { p.style.setProperty('--texto-alto', p.querySelector('p').offsetHeight + 'px'); });
  }
  function abrir(prato) {
    pratos.forEach(function (p) {
      p.classList.toggle('aberto', p === prato);
      p.querySelector('button').setAttribute('aria-expanded', p === prato);
    });
    medir();
  }
  pratos.forEach(function (p) {
    p.querySelector('button').addEventListener('click', function () { abrir(p); });
    p.addEventListener('pointerenter', function (e) {
      if (e.pointerType === 'mouse' && matchMedia('(min-width:1000px)').matches) abrir(p);
    });
    p.addEventListener('transitionend', function (e) { if (e.propertyName === 'flex-grow') medir(); });
  });
  addEventListener('resize', medir);
  medir();
});

// Ícones animados: tocam quando o bloco aparece na tela e de novo ao passar o mouse ou tocar.
(function () {
  var cartoes = [].slice.call(document.querySelectorAll('.cartao, [data-anima]'));
  if (!cartoes.length || !window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  function tocar(c) {
    var i = c.querySelector('.icone');
    i.classList.remove('anima');
    i.getBoundingClientRect(); // faz a animação recomeçar do zero
    i.classList.add('anima');
  }
  var olho = new IntersectionObserver(function (vistos) {
    vistos.filter(function (v) { return v.isIntersecting; }).forEach(function (v, n) {
      olho.unobserve(v.target);
      setTimeout(function () {
        v.target.classList.remove('espera');
        v.target.classList.add('toca');
        tocar(v.target);
      }, n * 130);
    });
  }, { threshold: 0.2 });
  cartoes.forEach(function (c) {
    if (c.getBoundingClientRect().top > innerHeight) c.classList.add('espera');
    olho.observe(c);
    c.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') tocar(c); });
    c.addEventListener('click', function () { tocar(c); });
  });
})();

// Cada clique em "Falar conosco" é anunciado com o nome da viagem.
// O evento só fica registrado depois de ligar uma ferramenta (ex.: Google Tag Manager, que lê o dataLayer).
window.dataLayer = window.dataLayer || [];
document.addEventListener('click', function (e) {
  var link = e.target.closest('a[data-viagem]');
  if (link) window.dataLayer.push({ event: 'clique_whatsapp', viagem: link.dataset.viagem, local: link.dataset.local, pagina: location.pathname });
});
