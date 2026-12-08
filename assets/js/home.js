/* Ibarra Quezada Abogados · Home: interacción y animación.
   Sin dependencias. Todo respeta prefers-reduced-motion. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ─── Menú móvil (funciones globales: las usan los onclick del HTML) ─── */
  window.openMobileNav = function () {
    $('#mobileNav').classList.add('open');
    document.body.style.overflow = 'hidden';
  };
  window.closeMobileNav = function () {
    $('#mobileNav').classList.remove('open');
    document.body.style.overflow = '';
  };

  /* ─── Titulares partidos por palabra ─── */
  $$('.split').forEach(function (el) {
    var i = 0;
    (function walk(node) {
      $$(':scope > *', node).forEach(walk);
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType !== 3 || !n.textContent.trim()) return;
        var frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
          var w = document.createElement('span'); w.className = 'w';
          var s = document.createElement('span'); s.textContent = part; s.style.setProperty('--i', i++);
          w.appendChild(s); frag.appendChild(w);
        });
        node.replaceChild(frag, n);
      });
    })(el);
  });

  /* ─── Revelado al entrar en pantalla ─── */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal, .split, .decl-item, #socioPhoto, #firma').forEach(function (el) { io.observe(el); });

  /* ─── Nav: superficie, ocultar al bajar, progreso de lectura, indicador de cláusula ─── */
  var nav = $('#mainNav'), bar = $('#readProgress'), ci = $('#clauseIndicator'), ciText = $('#ciText');
  var sections = $$('main section[data-clause]');
  var lastY = window.scrollY, ticking = false, dock = $('#mDock');

  function surfaceAt(y) {
    for (var i = 0; i < sections.length; i++) {
      var r = sections[i].getBoundingClientRect();
      if (r.top <= y && r.bottom > y) return sections[i];
    }
    return null;
  }
  function onScroll() {
    ticking = false;
    var y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? y / h : 0) + ')';
    nav.classList.toggle('scrolled', y > 40);
    nav.classList.toggle('hide', y > 500 && y > lastY + 4 && !document.body.style.overflow);
    if (y < lastY - 4) nav.classList.remove('hide');
    document.documentElement.classList.toggle('nav-hidden', nav.classList.contains('hide'));
    lastY = y;

    var under = surfaceAt(nav.offsetHeight / 2);
    var footerTop = $('footer').getBoundingClientRect().top;
    var negro = footerTop < nav.offsetHeight || (under ? under.classList.contains('s-negro') : true);
    nav.classList.toggle('on-negro', negro);
    nav.classList.toggle('on-crema', !negro);

    var mid = surfaceAt(window.innerHeight * 0.55);
    if (mid && ciText.textContent !== mid.dataset.clause) ciText.textContent = mid.dataset.clause;
    ci.classList.toggle('show', y > window.innerHeight * 0.6 && footerTop > window.innerHeight * 0.7);

    // Barra fija de contacto en móvil: aparece pasado el hero, se oculta en el cierre
    if (dock) {
      var heroBottom = $('#inicio').getBoundingClientRect().bottom;
      var cierre = $('#contacto').getBoundingClientRect().top < window.innerHeight * 0.9;
      dock.classList.toggle('show', heroBottom < 80 && !cierre && !document.body.style.overflow);
    }

    parallax();
    metodo();
  }
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ─── Parallax suave en fotografía ─── */
  var plx = $$('[data-parallax]');
  function parallax() {
    if (reduce) return;
    plx.forEach(function (img) {
      var r = img.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var p = (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight;
      img.style.transform = 'translate3d(0,' + (p * parseFloat(img.dataset.parallax) * -100) + '%,0)';
    });
  }

  /* ─── Método IQ: bloques apilados que se activan con cada paso ─── */
  var steps = $$('.step'), slabs = $$('.slab'), current = -1;
  function metodo() {
    if (!steps.length) return;
    var line = window.innerHeight * 0.55, idx = -1;
    steps.forEach(function (s, i) { if (s.getBoundingClientRect().top < line) idx = i; });
    if (idx === current) return;
    current = idx;
    steps.forEach(function (s, i) { s.classList.toggle('active', i === idx); });
    $$('#mSteps span').forEach(function (s, i) { s.classList.toggle('active', i === idx); s.classList.toggle('done', i < idx); });
    slabs.forEach(function (s, i) {
      s.classList.toggle('active', i === idx);
      s.classList.toggle('done', i < idx);
    });
  }

  /* ─── Firma del socio: el trazo mide su propio largo para dibujarse completo ─── */
  var fp = $('#firmaPath');
  if (fp && fp.getTotalLength) fp.style.setProperty('--len', Math.ceil(fp.getTotalLength()) + 1);

  /* ─── Etapas: paneles que se expanden ─── */
  var etapas = $$('.etapa');
  function activar(el) {
    etapas.forEach(function (e) { var on = e === el; e.classList.toggle('active', on); e.setAttribute('aria-selected', on); });
  }
  etapas.forEach(function (el) {
    el.addEventListener('click', function () { activar(el); });
    el.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); activar(el); } });
    if (finePointer) el.addEventListener('mouseenter', function () { activar(el); });
  });

  /* ─── FAQ ─── */
  $$('.faq-q').forEach(function (q) {
    q.addEventListener('click', function () {
      var item = q.parentElement, open = !item.classList.contains('open');
      item.classList.toggle('open', open);
      q.setAttribute('aria-expanded', open);
    });
  });

  /* ─── Carruseles deslizables (móvil) ─── */
  $$('[data-carousel]').forEach(function (track) {
    var items = track.children.length;
    var meta = document.createElement('div');
    meta.className = 'carousel-meta'; meta.setAttribute('aria-hidden', 'true');
    meta.innerHTML = '<span class="ct">01 / ' + ('0' + items).slice(-2) + '</span><span class="bar"><i style="width:' + (100 / items) + '%"></i></span><span>Deslice</span>';
    track.parentNode.insertBefore(meta, track.nextSibling);
    var ct = $('.ct', meta), bi = $('i', meta);
    function upd() {
      var max = track.scrollWidth - track.clientWidth;
      var p = max > 0 ? track.scrollLeft / max : 0;
      var n = Math.min(items, Math.round(p * (items - 1)) + 1);
      ct.textContent = ('0' + n).slice(-2) + ' / ' + ('0' + items).slice(-2);
      bi.style.transform = 'translateX(' + (p * (items - 1) * 100) + '%)';
    }
    track.addEventListener('scroll', function () { requestAnimationFrame(upd); }, { passive: true });
  });

  onScroll();
})();
