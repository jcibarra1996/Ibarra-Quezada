/* Ibarra Quezada Abogados · Demostración de revisión de contrato.
   Lente que recorre el documento y señala cláusulas con riesgo. Sin dependencias. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ═══ Lente de revisión sobre el contrato ═══ */
  var doc = $('#doc'), base = $('#docBase');
  if (doc && base) {
    var rev = base.cloneNode(true);
    rev.id = ''; rev.className = 'doc-layer rev'; rev.setAttribute('aria-hidden', 'true');
    doc.insertBefore(rev, $('#lens'));
    var lens = $('#lens'), label = $('#lensLabel'), tally = $('#tally'), hint = $('#docHint');
    var flagsBase = $$('.flag', base), flagsRev = $$('.flag', rev);
    var seen = {}, lw, lh, W, H, x = 0, y = 0, gx = 0, gy = 0, userActive = false, idleTimer, tourIdx = 0, tourTimer;

    if (!finePointer) hint.textContent = 'Toque el documento para revisar';

    function measure() {
      W = doc.clientWidth; H = doc.clientHeight;
      lw = Math.round(Math.min(Math.max(W * 0.5, 180), 300));
      lh = Math.round(Math.max(H * 0.085, 54));
      doc.style.setProperty('--lw', lw + 'px'); doc.style.setProperty('--lh', lh + 'px');
    }
    function apply() {
      var l = Math.max(0, Math.min(W - lw, x)), t = Math.max(0, Math.min(H - lh, y));
      lens.style.setProperty('--lx', l + 'px'); lens.style.setProperty('--ly', t + 'px');
      rev.style.clipPath = 'inset(' + t + 'px ' + (W - l - lw) + 'px ' + (H - t - lh) + 'px ' + l + 'px)';
      // ¿Qué cláusula señalada está bajo la lente?
      var hit = -1, best = 0;
      flagsBase.forEach(function (f, i) {
        var rects = f.getClientRects(), d = doc.getBoundingClientRect();
        for (var k = 0; k < rects.length; k++) {
          var r = rects[k];
          var ox = Math.min(l + lw, r.right - d.left) - Math.max(l, r.left - d.left);
          var oy = Math.min(t + lh, r.bottom - d.top) - Math.max(t, r.top - d.top);
          if (ox > 0 && oy > 0 && ox * oy > best) { best = ox * oy; hit = i; }
        }
      });
      flagsRev.forEach(function (f, i) { f.classList.toggle('on', i === hit); });
      var note = hit >= 0 ? flagsBase[hit].dataset.note : '';
      if (label.dataset.note !== note) {
        label.dataset.note = note;
        label.innerHTML = note ? '<b>' + romano(hit) + '</b>' + note : '';
      }
      // La etiqueta nunca se sale del documento
      label.style.left = Math.min(-1, W - l - label.offsetWidth) + 'px';
      if (hit >= 0 && !seen[hit]) { seen[hit] = 1; tally.textContent = Object.keys(seen).length; }
    }
    function romano(i) { return ['PRIMERA', 'SEGUNDA', 'TERCERA', 'CUARTA', 'QUINTA', 'SÉPTIMA'][i] || ''; }

    // Movimiento con inercia hacia el objetivo
    var raf = null;
    function animate() {
      x += (gx - x) * (reduce ? 1 : 0.26); y += (gy - y) * (reduce ? 1 : 0.26);
      apply();
      if (Math.abs(gx - x) > 0.4 || Math.abs(gy - y) > 0.4) raf = requestAnimationFrame(animate); else raf = null;
    }
    function goTo(nx, ny) { gx = nx; gy = ny; if (!raf) raf = requestAnimationFrame(animate); }

    // Recorrido automático entre las cláusulas señaladas
    function tour() {
      clearTimeout(tourTimer);
      if (userActive) return;
      var f = flagsBase[tourIdx % flagsBase.length], d = doc.getBoundingClientRect(), r = f.getClientRects()[0];
      if (r) goTo(r.left - d.left - 14, r.top - d.top - (lh - r.height) / 2);
      tourIdx++;
      tourTimer = setTimeout(tour, reduce ? 3000 : 1600);
    }
    function pointer(e) {
      var d = doc.getBoundingClientRect();
      userActive = true; clearTimeout(tourTimer); clearTimeout(idleTimer);
      goTo(e.clientX - d.left - lw / 2, e.clientY - d.top - lh / 2);
      idleTimer = setTimeout(function () { userActive = false; tour(); }, 3500);
    }
    doc.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') pointer(e); });
    doc.addEventListener('pointerdown', pointer);
    doc.addEventListener('mouseleave', function () { clearTimeout(idleTimer); idleTimer = setTimeout(function () { userActive = false; tour(); }, 900); });

    function init() { measure(); x = gx = W * 0.08; y = gy = H * 0.1; apply(); setTimeout(tour, 800); }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(init); else window.addEventListener('load', init);
    window.addEventListener('resize', function () { measure(); apply(); });
    // Pausar el recorrido cuando el hero no está a la vista
    new IntersectionObserver(function (en) {
      if (en[0].isIntersecting) { if (!userActive) tour(); } else clearTimeout(tourTimer);
    }).observe(doc);
  }
})();
