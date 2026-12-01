// Vagues du pied de page : trois lignes dont la forme ondule lentement et de façon irrégulière.
// Chaque point du tracé suit deux sinusoïdes de rythmes et de phases tirés au hasard à chaque chargement :
// rien ne se répète, les lignes se rapprochent, se croisent et s’écartent. Seul l’attribut « d » change.
// Sans JavaScript ou en mouvement réduit, le tracé écrit dans le HTML reste affiché ; hors écran, rien ne tourne.
const CENTERS = [72, 80, 88];     // hauteur moyenne de chaque ligne (viewBox de 140 de haut) : lignes rapprochées
const SWING = [5, 20, 20, 20, 20, 5]; // amplitude d’un point : départ, 4 points de contrôle, arrivée (volontairement modeste)
const rand = (min, max) => min + Math.random() * (max - min);
const wobble = () => ({ f1: rand(0.25, 0.6), p1: rand(0, 6.28), f2: rand(0.5, 1), p2: rand(0, 6.28) });

export function initFooterWave() {
  const paths = [...document.querySelectorAll('.ftr__wave path')];
  if (!paths.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const lines = paths.map((path, i) => ({ path, y: CENTERS[i] ?? 80, points: SWING.map(wobble) }));

  const draw = (t) => lines.forEach(({ path, y, points }) => {
    const [a, c1, c2, c3, c4, b] = points.map((w, k) => y + SWING[k] * (0.62 * Math.sin(w.f1 * t + w.p1) + 0.38 * Math.sin(w.f2 * t + w.p2)));
    path.setAttribute('d', `M0 ${a.toFixed(1)} C 160 ${c1.toFixed(1)}, 320 ${c2.toFixed(1)}, 480 ${c3.toFixed(1)} S 800 ${c4.toFixed(1)}, 960 ${b.toFixed(1)}`);
  });

  let frame = 0;
  const loop = (now) => { draw(now / 1000); frame = requestAnimationFrame(loop); };
  new IntersectionObserver((entries) => {
    const visible = entries.some((entry) => entry.isIntersecting);
    if (visible && !frame) frame = requestAnimationFrame(loop);
    if (!visible && frame) { cancelAnimationFrame(frame); frame = 0; }
  }).observe(document.querySelector('.ftr__wave'));
}
