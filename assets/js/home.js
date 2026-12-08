/* Ibarra Quezada Abogados · Home: interacción y animación.
   Sin dependencias. Todo respeta prefers-reduced-motion. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
  $$('.reveal, .split, #socioPhoto').forEach(function (el) { io.observe(el); });

  /* ─── Nav: superficie, ocultar al bajar, progreso de lectura ─── */
  var nav = $('#mainNav'), bar = $('#readProgress');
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

    // Barra fija de contacto en móvil: aparece pasado el hero, se oculta en el cierre
    if (dock) {
      var heroBottom = $('#inicio').getBoundingClientRect().bottom;
      var cierre = $('#contacto').getBoundingClientRect().top < window.innerHeight * 0.9;
      dock.classList.toggle('show', heroBottom < 80 && !cierre && !document.body.style.overflow);
    }

    parallax();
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
