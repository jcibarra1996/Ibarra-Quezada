// Medición con Vercel Web Analytics (sin cookies). Eventos de conversión:
// clic_telefono, clic_whatsapp y descarga_brochure. El envío del formulario
// (lead_enviado) se registra en index.html al confirmar el envío.
(function () {
  function evento(nombre) {
    if (typeof window.va === 'function') window.va('event', { name: nombre });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (href.indexOf('tel:') === 0) evento('clic_telefono');
    else if (href.indexOf('wa.me/') !== -1) evento('clic_whatsapp');
    else if (/brochure[^/]*\.pdf/i.test(href)) evento('descarga_brochure');
  }, true);
})();
