// Ibarra Quezada Abogados: comportamiento compartido de las páginas de práctica
// (mismo patrón que el script inline de index.html)

function openMobileNav(){
  document.getElementById('mobileNav').classList.add('open');
  document.getElementById('mobileOverlay').classList.add('open');
  document.body.style.overflow='hidden';
}
function closeMobileNav(){
  document.getElementById('mobileNav').classList.remove('open');
  document.getElementById('mobileOverlay').classList.remove('open');
  document.body.style.overflow='';
}

// Menú como en el inicio: transparente con logo claro sobre secciones oscuras,
// fondo claro con logo oscuro sobre secciones claras.
const OSCURAS = '.practica-hero, .section-demo, .section-enfoque, .section-formas, .section-cta-final, footer, .footer-bottom';
function tonoMenu() {
  const nav = document.getElementById('mainNav');
  if (!nav) return;
  nav.classList.toggle('scrolled', window.scrollY > 40);
  const y = nav.offsetHeight / 2;
  let oscuro = true;
  for (const el of document.querySelectorAll('body > section, body > footer, body > .footer-bottom')) {
    const r = el.getBoundingClientRect();
    if (r.top <= y && r.bottom > y) { oscuro = el.matches(OSCURAS); break; }
  }
  nav.classList.toggle('on-negro', oscuro);
  nav.classList.toggle('on-crema', !oscuro);
}
window.addEventListener('scroll', tonoMenu, { passive: true });
window.addEventListener('resize', tonoMenu);
tonoMenu();

const practicaObserver = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); practicaObserver.unobserve(e.target); } });
}, { threshold: 0.1 });
document.querySelectorAll('.fade-up').forEach(el => practicaObserver.observe(el));

function toggleFaq(el) {
  const item = el.parentElement;
  item.classList.toggle('open');
}
