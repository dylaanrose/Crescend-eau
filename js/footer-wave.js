// Vagues du pied de page : le tracé s’anime dans le SVG (SMIL). Ce module le met en pause
// en mouvement réduit, et tant que le pied de page est hors de l’écran (rien à calculer pour rien).
export function initFooterWave() {
  const svg = document.querySelector('.ftr__wave svg');
  if (!svg || typeof svg.pauseAnimations !== 'function') return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { svg.pauseAnimations(); return; }
  svg.pauseAnimations();
  new IntersectionObserver((entries) => {
    entries.forEach((entry) => (entry.isIntersecting ? svg.unpauseAnimations() : svg.pauseAnimations()));
  }).observe(svg);
}
