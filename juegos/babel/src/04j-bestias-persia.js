/* =========================================================================
   CRIATURAS DE PERSIA (piso 6) — se suman a Beast.DEF.
   · Guardián del jardín: un Inmortal como los de los relieves de Persépolis:
     túnica larga de pliegues con rosetas, tiara estriada, barba y pelo en
     rizos, carcaj a la espalda y lanza larga con la granada de oro en la
     punta de abajo. Lento y duro: embiste con la lanza.
   · Pavo real de cristal: un adorno del jardín que cobró vida; cuerpo de
     vidrio turquesa con facetas, copete de tres plumas y la cola que se
     abre en abanico de ojos antes de lanzarse.
   ========================================================================= */
(() => {
  const R = Pal.R;
  R.tile = Col.ramp('#1aa0b0', 6, { lo: 0.08, hi: 0.86, shift: 10 });
  R.cobalt = Col.ramp('#2a40b8', 5, { lo: 0.08, hi: 0.72 });
  R.glass = Col.ramp('#3ab8d8', 6, { lo: 0.15, hi: 0.98, shift: 8 });
  R.robe = Col.ramp('#6a2a8a', 6, { lo: 0.06, hi: 0.74 });
  R.saffron = Col.ramp('#e8a020', 5, { lo: 0.2, hi: 0.9 });
  const C = (n, i) => Pal.c(n, i);
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; };
  function stroke(g, pts, w, col) { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }
  function rosette(g, x, y, c1, c2) { g.fillStyle = c1; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); g.fillStyle = c2; g.fillRect(x, y, 1, 1); }

  /* ---------- guardián del jardín (Inmortal) ---------- */
  function inmortal(g, P, mark) {
    const b = P.bob || 0, w = P.wind || 0, th = P.slam || 0, ph = P.walk || 0, mv = P.move || 0;
    const lift = s => Math.max(0, Math.sin(ph + s)) * 2.4 * mv, sw = s => Math.cos(ph + s) * 3.6 * mv;
    // carcaj a la espalda
    g.save(); g.translate(-8, -40 + b); g.rotate(-0.35); g.fillStyle = lin(g, -3, 0, 3, 0, [C('saffron', 1), C('saffron', 3)]); g.fillRect(-3, -6, 6, 20); g.fillStyle = C('gold', 4); g.fillRect(-3, -6, 6, 2); g.fillRect(-3, 6, 6, 1);
    for (let i = 0; i < 3; i++) { g.fillStyle = C('bone', 4); g.fillRect(-2 + i * 2, -10, 1, 4); } g.restore();
    // pies bajo la túnica (zapatos con cordones)
    for (const [s, far] of [[PI, 1], [0, 0]]) { const x = (far ? -4 : 4) + sw(s), y = -lift(s); g.fillStyle = C('saffron', far ? 0 : 2); g.fillRect(x - 3, -3 + y, 8, 3); g.fillStyle = C('saffron', 4); g.fillRect(x - 2, -3 + y, 5, 1); }
    // brazo de atrás (sostiene la lanza desde abajo)
    const pull = w - th * 0.6;
    const armB = [[-7, -44 + b], [-5 - pull * 4, -34 + b], [2 - pull * 6 + th * 8, -30 + b]]; stroke(g, armB, 5, C('robe', 0)); stroke(g, armB, 3.8, C('robe', 2));
    g.save(); g.translate(0, b);
    // túnica larga de pliegues con rosetas
    g.beginPath(); g.moveTo(-9, -46); g.lineTo(9, -46); g.lineTo(13, -3); g.lineTo(-13, -3); g.closePath();
    g.fillStyle = lin(g, -12, -46, 12, -3, [C('robe', 4), C('robe', 3), C('robe', 1)]); g.fill(); g.strokeStyle = C('robe', 0); g.lineWidth = 1; g.stroke();
    for (let x = -10; x <= 10; x += 3) { g.strokeStyle = C('robe', x < 0 ? 2 : 1); g.beginPath(); g.moveTo(x * 0.7, -30); g.lineTo(x * 1.2, -4); g.stroke(); }
    for (let yy = -42; yy < -8; yy += 7) for (let xx = -6 + (yy % 2 ? 3 : 0); xx < 8; xx += 6) rosette(g, xx, yy, C('saffron', 3), C('gold', 6));
    g.fillStyle = C('gold', 3); g.fillRect(-12, -6, 24, 2); g.fillStyle = C('saffron', 3); g.fillRect(-9, -31, 18, 3); g.fillStyle = C('gold', 6); g.fillRect(-2, -31, 4, 3);
    // cabeza: barba de rizos, pelo en rizos, tiara estriada
    g.save(); g.translate(1, -48);
    g.fillStyle = C('skin2', 3); g.beginPath(); g.moveTo(-4, 0); g.lineTo(-5, -9); g.quadraticCurveTo(1, -12, 7, -8); g.lineTo(7, -3); g.lineTo(4, 0); g.closePath(); g.fill(); g.strokeStyle = C('skin2', 0); g.stroke();
    g.fillStyle = C('hair', 1); g.beginPath(); g.moveTo(-1, -2); g.lineTo(7, -2); g.lineTo(6, 6); g.lineTo(0, 7); g.closePath(); g.fill();
    for (let yy = -1; yy < 7; yy += 2) for (let xx = 0; xx < 7; xx += 2) { g.fillStyle = C('hair', 3); g.fillRect(xx + (yy % 4 ? 1 : 0), yy, 1, 1); }
    g.fillStyle = C('hair', 1); g.fillRect(-6, -8, 5, 9); for (let yy = -7; yy < 1; yy += 2) { g.fillStyle = C('hair', 3); g.fillRect(-5, yy, 1, 1); g.fillRect(-3, yy + 1, 1, 1); }
    g.fillStyle = C('skin2', 1); g.fillRect(3, -6, 3, 1); g.fillStyle = C('skin2', 4); g.fillRect(5, -9, 2, 1);
    g.fillStyle = lin(g, 0, -18, 0, -9, [C('saffron', 4), C('saffron', 2)]); g.beginPath(); g.moveTo(-6, -9); g.lineTo(-5, -18); g.lineTo(7, -18); g.lineTo(7, -9); g.closePath(); g.fill(); g.strokeStyle = C('saffron', 0); g.stroke();
    for (let x = -4; x < 7; x += 2) { g.fillStyle = C('saffron', 1); g.fillRect(x, -17, 1, 7); } g.fillStyle = C('gold', 5); g.fillRect(-6, -10, 13, 1);
    g.restore();
    mark.eyes = [[6, -55 + b]];
    g.restore();
    // la lanza larga (con la granada de oro abajo) y el brazo de adelante
    const hx = 10 - pull * 7 + th * 14, hy = -32 + b - pull * 2;
    const armF = [[8, -44 + b], [12 - pull * 3, -38 + b], [hx, hy]]; stroke(g, armF, 5.4, C('robe', 0)); stroke(g, armF, 4.2, C('robe', 3));
    g.fillStyle = C('skin2', 3); g.fillRect(hx - 1, hy - 1, 3, 3);
    g.save(); g.translate(hx, hy); g.rotate(-0.06 + w * 0.08 - th * 0.08);
    g.fillStyle = C('wood', 1); g.fillRect(-26, -1, 56, 2); g.fillStyle = C('wood', 3); g.fillRect(-26, -1, 56, 1);
    g.fillStyle = lin(g, 30, -3, 40, 3, [C('iron', 5), C('iron', 2)]); g.beginPath(); g.moveTo(30, -3); g.lineTo(41, 0); g.lineTo(30, 3); g.closePath(); g.fill(); g.strokeStyle = C('iron', 0); g.stroke();
    g.fillStyle = lin(g, -32, -3, -26, 3, [C('gold', 6), C('gold', 2)]); g.beginPath(); g.arc(-29, 0, 3.4, 0, TAU); g.fill(); g.fillStyle = C('gold', 4); g.fillRect(-33, -1, 2, 2);
    g.restore();
  }

  /* ---------- pavo real de cristal ---------- */
  function pavo(g, P, mark) {
    const b = P.bob || 0, w = P.wind || 0, ln = P.lunge || 0, ph = P.walk || 0, mv = P.move || 0;
    g.save(); g.translate(-w * 2 + ln * 14, b - ln * 4);
    // la cola: arrastrada al caminar; en abanico de ojos al prepararse
    const fan = Math.max(0, w);
    for (let i = 0; i < 9; i++) { const a = PI + 0.15 - i * 0.05 + fan * (-0.95 + i * 0.24), L = 22 + fan * 6 - Math.abs(i - 4) * fan * 0.8, x0 = -8, y0 = -16;
      const x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L * (fan > 0.2 ? 1 : 0.3) - (1 - fan) * 2;
      stroke(g, [[x0, y0], [x1, y1]], 3.2, C('tile', 1)); stroke(g, [[x0, y0], [x1, y1]], 1.6, C('tile', 3));
      g.fillStyle = C('saffron', 3); g.beginPath(); g.ellipse(x1, y1, 2.4, 2, a, 0, TAU); g.fill(); g.fillStyle = C('cobalt', 2); g.fillRect(Math.round(x1) - 1, Math.round(y1) - 1, 2, 2); g.fillStyle = C('glass', 5); g.fillRect(Math.round(x1), Math.round(y1) - 1, 1, 1); }
    // patas finas
    for (const [s, far] of [[PI, 1], [0, 0]]) { const swg = Math.cos(ph + s) * 4 * mv, lf = Math.max(0, Math.sin(ph + s)) * 2.5 * mv, x = far ? -2 : 3;
      stroke(g, [[x, -13], [x + swg * 0.5, -6 - lf], [x + swg, -1 - lf]], 1.8, C('gold', far ? 1 : 3)); g.fillStyle = C('gold', 2); g.fillRect(x + swg - 1, -1 - lf, 4, 1); }
    g.save(); g.rotate(-w * 0.08 - ln * 0.15);
    // cuerpo de vidrio facetado
    g.beginPath(); g.moveTo(-10, -16); g.quadraticCurveTo(-6, -26, 4, -24); g.quadraticCurveTo(10, -22, 9, -15); g.quadraticCurveTo(0, -10, -10, -16); g.closePath();
    g.fillStyle = lin(g, -8, -26, 8, -12, [C('glass', 5), C('glass', 3), C('cobalt', 2)]); g.fill(); g.strokeStyle = C('cobalt', 0); g.lineWidth = 1; g.stroke();
    g.strokeStyle = C('glass', 5); g.beginPath(); g.moveTo(-6, -22); g.lineTo(0, -18); g.lineTo(6, -21); g.moveTo(0, -18); g.lineTo(-2, -13); g.stroke();
    g.fillStyle = '#ffffff'; g.fillRect(-4, -23, 3, 1); g.fillRect(2, -21, 1, 1);
    // cuello largo, cabeza con copete y pico
    const nk = [[5, -21], [9 + ln * 3, -30], [10 + ln * 6, -38 + ln * 6]]; stroke(g, nk, 4.4, C('cobalt', 0)); stroke(g, nk, 3.2, C('cobalt', 3)); stroke(g, nk.map(p => [p[0] - 0.7, p[1]]), 1, C('glass', 5));
    g.save(); g.translate(nk[2][0], nk[2][1]);
    g.fillStyle = C('cobalt', 3); g.beginPath(); g.ellipse(0, 0, 3.6, 3, 0, 0, TAU); g.fill(); g.strokeStyle = C('cobalt', 0); g.stroke();
    g.fillStyle = C('bone', 5); g.fillRect(1, 0, 3, 1); g.fillStyle = C('gold', 3); g.beginPath(); g.moveTo(3, -1); g.lineTo(7, 0.5); g.lineTo(3, 1.5); g.closePath(); g.fill();
    for (let i = 0; i < 3; i++) { const a = -PI / 2 - 0.5 + i * 0.35; stroke(g, [[0, -2], [Math.cos(a) * 6, -2 + Math.sin(a) * 6]], 1, C('glass', 4)); g.fillStyle = C('saffron', 4); g.fillRect(Math.round(Math.cos(a) * 6) - 1, Math.round(-2 + Math.sin(a) * 6) - 1, 2, 2); }
    g.restore();
    mark.eyes = [[nk[2][0] + 1, nk[2][1] - 1]];
    g.restore();
    g.restore();
  }

  Beast.DEF.inmortal = { draw: inmortal, pal: () => Pal.set('robe', 'saffron', 'gold', 'skin2', 'hair', 'bone', 'wood', 'iron'), eye: [255, 214, 140], anims: {
    idle: { n: 4, f: t => ({ bob: Math.sin(t * TAU) * 0.6 }) },
    walk: { n: 6, f: t => ({ walk: t * TAU, move: 1, bob: -Math.abs(Math.sin(t * TAU)) * 1.1 }) },
    wind: { n: 3, f: t => ({ wind: 0.4 + t * 0.6 }) },
    atk: { n: 3, f: t => ({ wind: Math.max(0, 1 - t * 3), slam: Math.min(1, t * 2.4) }) },
    hurt: { n: 1, f: () => ({ bob: 1, wind: -0.3 }) } } };
  Beast.DEF.pavo = { draw: pavo, pal: () => Pal.set('glass', 'tile', 'cobalt', 'saffron', 'gold', 'bone'), eye: [255, 240, 160], anims: {
    idle: { n: 4, f: t => ({ bob: Math.sin(t * TAU) * 0.6, walk: t * 0.4 }) },
    walk: { n: 6, f: t => ({ walk: t * TAU, move: 1, bob: -Math.abs(Math.sin(t * TAU * 2)) * 1.2 }) },
    wind: { n: 3, f: t => ({ wind: 0.4 + t * 0.6 }) },
    atk: { n: 2, f: t => ({ lunge: 1 - t * 0.4, wind: 0.6 - t * 0.6 }) },
    hurt: { n: 1, f: () => ({ wind: -0.3, bob: 1 }) } } };
})();
