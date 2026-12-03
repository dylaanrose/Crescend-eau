// Chiffres clés : montent jusqu’à leur valeur quand leur bandeau (.stats, ou toute zone marquée data-counters)
// entre à l’écran. Ils partent de 60 % de la valeur : un « 0 agents » affiché même un instant serait faux.
// Sans JavaScript ou en mouvement réduit, les valeurs finales écrites dans le HTML restent affichées.
const DURATION = 1600; // ms
const format = (n) => n.toLocaleString('fr-FR').replace(/\s/g, '\u00a0'); // 5 200 : espace insécable

export function initCounters() {
  const zones = [...document.querySelectorAll('.stats, [data-counters]')];
  if (!zones.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const run = (zone) => {
    const numbers = [...zone.querySelectorAll('[data-count-to]')];
    const start = performance.now();
    const frame = (now) => {
      const progress = Math.min(1, (now - start) / DURATION);
      const eased = 1 - Math.pow(1 - progress, 3);
      numbers.forEach((el) => { el.textContent = format(Math.round(el.dataset.countTo * (0.6 + 0.4 * eased))); });
      if (progress < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);
      run(entry.target);
    });
  }, { threshold: 0.4 });
  zones.forEach((zone) => observer.observe(zone));
}
