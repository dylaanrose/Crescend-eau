// Vagues du pied de page : trois lignes fines qui ondulent comme de vrais rubans d’eau.
// Chaque ligne additionne trois ondes de longueurs d’onde, de vitesses, de sens et de phases tirés au hasard à chaque
// chargement, modulées le long de la ligne (elles se creusent et s’apaisent par endroits) : rien ne se répète, les lignes
// se rapprochent, se croisent et s’écartent. Le tracé est lissé (courbes de Catmull-Rom) et seul l’attribut « d » change.
// Sans JavaScript ou en mouvement réduit, le tracé écrit dans le HTML reste affiché ; hors écran, rien ne tourne.
const W = 960;                 // largeur du viewBox ; la hauteur est de 140
const SEGMENTS = 16;           // points d’échantillonnage le long de la ligne
const CENTERS = [64, 76, 88];  // hauteur moyenne de chaque ligne : rapprochées
const AMPLITUDES = [9, 6, 4];  // amplitude des trois ondes d’une ligne (cumul ≈ 19 sur 140)
const TAU = Math.PI * 2;
const rand = (min, max) => min + Math.random() * (max - min);
const sign = () => (Math.random() < 0.5 ? -1 : 1);
const wave = (k, a) => ({ k: k * rand(0.8, 1.25), a, speed: sign() * rand(0.35, 0.9), phase: rand(0, TAU) });

const makeLine = (center) => ({
  center,
  waves: [wave(1, AMPLITUDES[0]), wave(1.7, AMPLITUDES[1]), wave(2.6, AMPLITUDES[2])],
  envelope: wave(0.8, 1), // module l’amplitude le long de la ligne : 0,5 à 1
});

const heightAt = (line, u, t) => {
  const e = 0.75 + 0.25 * Math.sin(line.envelope.k * u * TAU + line.envelope.speed * 0.6 * t + line.envelope.phase);
  return line.center + e * line.waves.reduce((sum, w) => sum + w.a * Math.sin(w.k * u * TAU + w.speed * t + w.phase), 0);
};

// Courbe lisse passant par tous les points (Catmull-Rom converti en Bézier).
const smooth = (pts) => {
  let d = `M${pts[0][0]} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += ` C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)},${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)},${p2[0]} ${p2[1].toFixed(1)}`;
  }
  return d;
};

export function initFooterWave() {
  const paths = [...document.querySelectorAll('.ftr__wave path')];
  if (!paths.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const lines = paths.map((path, i) => ({ path, line: makeLine(CENTERS[i] ?? 76) }));

  const draw = (t) => lines.forEach(({ path, line }) => {
    const pts = Array.from({ length: SEGMENTS + 1 }, (_, i) => [(W * i) / SEGMENTS, heightAt(line, i / SEGMENTS, t)]);
    path.setAttribute('d', smooth(pts));
  });

  let frame = 0;
  const loop = (now) => { draw(now / 1000); frame = requestAnimationFrame(loop); };
  new IntersectionObserver((entries) => {
    const visible = entries.some((entry) => entry.isIntersecting);
    if (visible && !frame) frame = requestAnimationFrame(loop);
    if (!visible && frame) { cancelAnimationFrame(frame); frame = 0; }
  }).observe(document.querySelector('.ftr__wave'));
}
