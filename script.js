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

// Cada clique em "Falar conosco" é anunciado com o nome da viagem.
// O evento só fica registrado depois de ligar uma ferramenta (ex.: Google Tag Manager, que lê o dataLayer).
window.dataLayer = window.dataLayer || [];
document.addEventListener('click', function (e) {
  var link = e.target.closest('a[data-viagem]');
  if (link) window.dataLayer.push({ event: 'clique_whatsapp', viagem: link.dataset.viagem, local: link.dataset.local, pagina: location.pathname });
});
