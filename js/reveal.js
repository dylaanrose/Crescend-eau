// Animations au défilement : les blocs en dessous de l’écran apparaissent quand ils y arrivent (fondu + montée, en
// cascade dans une même rangée). Fonctionne sur tous les navigateurs (le défilement piloté en CSS n’existe pas sur Safari).
// Les blocs déjà visibles au chargement ne sont jamais masqués ; sans JavaScript ou en mouvement réduit, tout reste affiché.
const TARGETS = '.reveal-wipe, .sec-head, .crescendo__step, .steprow, .tile, .pcard, .pledge, .proj, .band, .stat, .box, .quote, .fact';
const CLEAN_AFTER = 1800; // ms : fin de la plus longue animation, on rend alors la main aux survols du composant

export function initReveal() {
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const vh = window.innerHeight;
  const waiting = [...document.querySelectorAll(TARGETS)].filter((el) => !el.closest('[data-scrolly], form') && el.getBoundingClientRect().top > vh * 0.92);
  if (!waiting.length) return;

  const rank = new Map(); // rang dans la rangée : décale l’entrée des blocs voisins
  waiting.forEach((el) => {
    const n = rank.get(el.parentNode) || 0;
    rank.set(el.parentNode, n + 1);
    el.style.setProperty('--i', Math.min(n, 5));
    el.classList.add('reveal--wait');
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      observer.unobserve(el);
      el.classList.add('is-in');
      setTimeout(() => { el.classList.remove('reveal--wait', 'is-in'); el.style.removeProperty('--i'); }, CLEAN_AFTER);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  waiting.forEach((el) => observer.observe(el));
}
