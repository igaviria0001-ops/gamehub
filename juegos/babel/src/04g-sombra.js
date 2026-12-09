/* =========================================================================
   CRIATURA DE LA SOMBRA — vive en los sótanos. Un manto de humo violeta que
   flota, con jirones que ondean, la capucha vacía con dos ojos fríos y un
   brazo largo de garras. Solo avanza a oscuras: la luz la frena, la hace
   retroceder y la deja expuesta.
   ========================================================================= */
(() => {
  const R = Pal.R;
  R.shade = Col.ramp('#3a2a5a', 6, { lo: 0.03, hi: 0.5, shift: -10 });
  const C = (n, i) => Pal.c(n, i);
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; };
  function stroke(g, pts, w, col) { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }
  function sombra(g, P, mark) {
    const b = P.bob || 0, w = P.wind || 0, ln = P.lunge || 0, t = P.t || 0;
    g.save(); g.translate(ln * 9 - w * 3, -7 + b);
    // jirones de abajo, ondeando
    g.fillStyle = C('shade', 1); g.beginPath(); g.moveTo(-10, -18);
    for (let i = 0; i <= 7; i++) { const x = -10 + i * 2.9, y = 2 + Math.sin(t * TAU * 2 + i * 1.3) * 2.2 + (i % 2) * 3 - Math.abs(i - 3.5) * 0.6; g.lineTo(x - ln * i * 0.5, y); }
    g.lineTo(10, -18); g.closePath(); g.fill();
    // el manto
    g.fillStyle = lin(g, 0, -44, 0, -4, [C('shade', 4), C('shade', 2), C('shade', 1)]); g.beginPath(); g.moveTo(-11, -6); g.quadraticCurveTo(-13, -30, -5, -41); g.quadraticCurveTo(3, -47, 10, -37); g.quadraticCurveTo(13, -22, 11, -6); g.closePath(); g.fill();
    g.strokeStyle = C('shade', 0); g.lineWidth = 1; g.stroke();
    g.fillStyle = C('shade', 5); g.fillRect(-4, -42, 5, 1); g.fillRect(-8, -34, 1, 8); // borde de luz fría
    // pliegues
    g.strokeStyle = C('shade', 1); for (const x of [-6, -1, 5]) { g.beginPath(); g.moveTo(x, -30); g.quadraticCurveTo(x + 1, -18, x - 1, -7); g.stroke(); }
    // capucha vacía
    g.fillStyle = C('shade', 0); g.beginPath(); g.ellipse(4, -33, 5, 6.5, 0.25, 0, TAU); g.fill();
    mark.eyes = [[2, -34], [6, -33]];
    // brazo y garras
    const ax = 9 - w * 5 + ln * 7, ay = -24 - w * 9 + ln * 4;
    stroke(g, [[3, -28], [ax - 2, ay + 2], [ax + 4, ay]], 4, C('shade', 0)); stroke(g, [[3, -28], [ax - 2, ay + 2], [ax + 4, ay]], 2.6, C('shade', 3));
    for (let k = 0; k < 3; k++) stroke(g, [[ax + 4, ay], [ax + 9, ay - 3 + k * 3 + w * 2]], 1, C('violet', 5));
    // humo que se desprende
    g.fillStyle = C('shade', 3); for (let k = 0; k < 3; k++) { const a = t * TAU + k * 2.1; g.fillRect(Math.round(-6 + Math.cos(a) * 8), Math.round(-44 - k * 3 + Math.sin(a) * 2), 2, 2); }
    g.restore();
  }
  Beast.DEF.sombra = { draw: sombra, pal: () => Pal.set('shade', 'violet'), eye: [200, 245, 255], anims: {
    idle: { n: 4, f: t => ({ bob: Math.sin(t * TAU) * 1.4, t }) },
    walk: { n: 6, f: t => ({ bob: Math.sin(t * TAU) * 1.8, t }) },
    wind: { n: 3, f: t => ({ wind: 0.4 + t * 0.6, t }) },
    atk: { n: 2, f: t => ({ lunge: 1 - t * 0.4, t }) },
    hurt: { n: 1, f: () => ({ wind: -0.4, bob: 1, t: 0.3 }) } } };
})();
