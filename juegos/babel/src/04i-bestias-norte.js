/* =========================================================================
   CRIATURAS DEL NORTE (piso 5, Escandinavia) — se suman a Beast.DEF.
   · Guerrero de escarcha (draugr): un muerto de las sagas que no descansa;
     casco de anteojos de hierro (como el de Gjermundbu, sin cuernos: los
     vikingos no los usaban), barba de carámbanos, cota de malla, capa rota,
     escudo redondo pintado y hacha danesa. Ojos de hielo. Lento y duro.
   · Lobo de las nieves: gris con el lomo oscuro y el pecho claro, escarcha
     en el pelo y vaho al gruñir. Se agazapa y salta.
   ========================================================================= */
(() => {
  const R = Pal.R;
  R.iron = Col.ramp('#6c7684', 6, { lo: 0.08, hi: 0.86, shift: 8 });
  R.frost = Col.ramp('#9fdcf4', 5, { lo: 0.4, hi: 0.98, shift: 6 });
  R.corpse = Col.ramp('#7f93a0', 5, { lo: 0.15, hi: 0.8 });
  R.wolf = Col.ramp('#8a8a90', 6, { lo: 0.08, hi: 0.9, shift: 10 });
  R.cloak = Col.ramp('#3a4a6a', 5, { lo: 0.06, hi: 0.6 });
  const C = (n, i) => Pal.c(n, i);
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; };
  function stroke(g, pts, w, col) { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }

  /* ---------- guerrero de escarcha (draugr) ---------- */
  function draugr(g, P, mark) {
    const b = P.bob || 0, w = P.wind || 0, sl = P.slam || 0, ph = P.walk || 0, mv = P.move || 0;
    const lift = s => Math.max(0, Math.sin(ph + s)) * 3 * mv, sw = s => Math.cos(ph + s) * 4 * mv;
    // capa rota detrás
    g.fillStyle = lin(g, 0, -48, 0, -8, [C('cloak', 2), C('cloak', 1)]); g.beginPath(); g.moveTo(-8, -48 + b); g.quadraticCurveTo(-20 - w * 3, -30, -18, -8);
    for (let i = 0; i < 5; i++) g.lineTo(-18 + i * 4, i % 2 ? -12 : -6); g.lineTo(-2, -20); g.closePath(); g.fill(); g.strokeStyle = C('cloak', 0); g.lineWidth = 1; g.stroke();
    g.fillStyle = C('frost', 2); for (let i = 0; i < 5; i++) g.fillRect(-18 + i * 4, i % 2 ? -13 : -7, 2, 1);
    // piernas: calzas envueltas y botas de piel
    for (const [s, far] of [[PI, 1], [0, 0]]) { const x = (far ? -5 : 5) + sw(s), y = -lift(s);
      g.fillStyle = lin(g, x - 4, -22, x + 4, 0, [C('iron', far ? 1 : 3), C('iron', far ? 0 : 1)]); g.fillRect(x - 4, -22 + y + b * 0.3, 8, 18);
      for (let yy = -20; yy < -6; yy += 3) { g.fillStyle = C('iron', far ? 0 : 2); g.fillRect(x - 4, yy + y, 8, 1); }
      g.fillStyle = C('wolf', far ? 1 : 3); g.fillRect(x - 5, -6 + y, 10, 6); g.fillStyle = C('wolf', 5); g.fillRect(x - 5, -6 + y, 10, 1); }
    // brazo de atrás con el escudo redondo pintado
    const raise = w - sl * 0.2;
    const armB = [[-9, -46 + b], [-14, -36 + b], [-12, -28 + b]]; stroke(g, armB, 5, C('corpse', 0)); stroke(g, armB, 3.6, C('corpse', 2));
    g.save(); g.translate(-16, -34 + b);
    g.fillStyle = C('wood', 1); g.beginPath(); g.ellipse(0, 0, 8, 12, 0, 0, TAU); g.fill();
    g.save(); g.beginPath(); g.ellipse(0, 0, 7, 11, 0, 0, TAU); g.clip(); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? C('weave', 2) : C('bone', 3); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 14, i * PI / 2 - 0.3, (i + 1) * PI / 2 - 0.3); g.closePath(); g.fill(); }
    for (let x = -6; x < 7; x += 3) { g.fillStyle = 'rgba(30,18,10,0.3)'; g.fillRect(x, -12, 1, 24); } g.restore();
    g.strokeStyle = C('iron', 1); g.lineWidth = 1.4; g.beginPath(); g.ellipse(0, 0, 8, 12, 0, 0, TAU); g.stroke(); g.fillStyle = lin(g, -2, -2, 2, 2, [C('iron', 5), C('iron', 2)]); g.beginPath(); g.arc(0, 0, 2.6, 0, TAU); g.fill();
    g.fillStyle = C('frost', 4); g.fillRect(-7, -9, 3, 1); g.fillRect(-8, -5, 1, 3); g.restore();
    g.save(); g.translate(0, b + sl * 3); g.rotate(-w * 0.07 + sl * 0.16);
    // cota de malla hasta los muslos, cinturón
    g.beginPath(); g.moveTo(-11, -48); g.lineTo(11, -48); g.lineTo(14, -18); g.lineTo(-14, -18); g.closePath();
    g.fillStyle = lin(g, -12, -48, 12, -18, [C('iron', 4), C('iron', 3), C('iron', 2)]); g.fill(); g.strokeStyle = C('iron', 0); g.lineWidth = 1; g.stroke();
    for (let yy = -46; yy < -19; yy += 2) for (let xx = -12 + (yy % 4 ? 1 : 0); xx < 13; xx += 2) { g.fillStyle = C('iron', yy % 4 ? 1 : 5); g.fillRect(xx, yy, 1, 1); }
    g.fillStyle = C('leather', 1); g.fillRect(-12, -30, 24, 3); g.fillStyle = C('gold', 4); g.fillRect(-2, -30, 4, 3);
    g.fillStyle = C('frost', 3); g.fillRect(-11, -48, 6, 2); g.fillRect(6, -47, 5, 2);
    // cabeza: piel gris azulada, barba de carámbanos, casco de anteojos
    g.save(); g.translate(1, -50);
    g.fillStyle = C('corpse', 3); g.beginPath(); g.moveTo(-6, 0); g.lineTo(-6, -9); g.quadraticCurveTo(0, -13, 7, -9); g.lineTo(8, -2); g.lineTo(4, 1); g.closePath(); g.fill(); g.strokeStyle = C('corpse', 0); g.stroke();
    for (let i = 0; i < 6; i++) { const x = -3 + i * 2, L = 4 + (i % 3) * 2; g.fillStyle = i % 2 ? C('frost', 3) : C('frost', 4); g.fillRect(x, 0, 1, L); g.fillRect(x, 0, 2, 2); }
    g.fillStyle = lin(g, 0, -15, 0, -6, [C('iron', 5), C('iron', 2)]); g.beginPath(); g.moveTo(-7, -6); g.quadraticCurveTo(-7, -16, 1, -16); g.quadraticCurveTo(8, -16, 8, -6); g.closePath(); g.fill(); g.strokeStyle = C('iron', 0); g.stroke();
    g.fillStyle = C('iron', 1); g.fillRect(-7, -7, 16, 2); g.fillStyle = C('iron', 4); g.fillRect(2, -6, 6, 3); g.fillStyle = C('iron', 0); g.fillRect(3, -5, 2, 1); g.fillRect(6, -5, 2, 1);
    g.fillStyle = C('iron', 5); g.fillRect(0, -16, 2, 10); g.fillStyle = C('frost', 4); g.fillRect(-4, -15, 4, 1);
    g.restore();
    mark.eyes = [[5, -55 + b + sl * 3], [8, -55 + b + sl * 3]];
    g.restore();
    // brazo de adelante con el hacha danesa
    const armF = [[10, -46 + b], [16 + raise * 3, -36 + b - raise * 14], [15 + raise * 2 + sl * 12, -26 + b - raise * 24 + sl * 16]];
    stroke(g, armF, 6, C('corpse', 0)); stroke(g, armF, 4.6, C('corpse', 3)); stroke(g, armF.map(p => [p[0] - 0.8, p[1] - 0.8]), 1, C('frost', 3));
    g.fillStyle = C('iron', 2); g.fillRect(armF[1][0] - 3, armF[1][1] - 1, 6, 3);
    const hd = armF[2], ang = -0.3 - raise * 0.9 + sl * 1.7;
    g.save(); g.translate(hd[0], hd[1]); g.rotate(ang);
    g.fillStyle = C('wood', 1); g.fillRect(-1.2, -30, 2.4, 34); g.fillStyle = C('wood', 3); g.fillRect(-1.2, -30, 1, 34);
    g.fillStyle = lin(g, 0, -34, 10, -20, [C('iron', 5), C('iron', 3)]); g.beginPath(); g.moveTo(0, -32); g.quadraticCurveTo(10, -36, 12, -24); g.quadraticCurveTo(8, -20, 6, -18); g.lineTo(1, -22); g.closePath(); g.fill(); g.strokeStyle = C('iron', 0); g.stroke();
    g.fillStyle = C('frost', 4); g.fillRect(11, -31, 1, 6); g.fillStyle = C('iron', 6); g.fillRect(9, -33, 2, 1);
    g.restore();
  }

  /* ---------- lobo de las nieves ---------- */
  function lobo(g, P, mark) {
    const b = P.bob || 0, w = P.wind || 0, ln = P.lunge || 0, ph = P.walk || 0, mv = P.move || 0;
    g.save(); g.translate(-w * 3 + ln * 12, b + w * 3 - ln * 6);
    // cola tupida
    g.fillStyle = lin(g, -28, -26, -14, -16, [C('wolf', 2), C('wolf', 4)]); g.beginPath(); g.moveTo(-15, -22); g.quadraticCurveTo(-26, -26 - Math.sin(ph) * 2 - w * 3, -31, -18 - w * 4); g.quadraticCurveTo(-24, -14, -15, -17); g.closePath(); g.fill(); g.strokeStyle = C('wolf', 0); g.lineWidth = 1; g.stroke();
    g.fillStyle = C('frost', 4); g.fillRect(-30, -19 - w * 4, 2, 1);
    const leg = (x, s, far) => { const swg = Math.cos(ph + s) * 6 * mv - w * 2, lf = Math.max(0, Math.sin(ph + s)) * 3.5 * mv; const pts = [[x, -16], [x + swg * 0.3, -8 - lf], [x + swg, -1 - lf]];
      stroke(g, pts, far ? 3.6 : 4.4, C('wolf', 0)); stroke(g, pts, far ? 2.4 : 3.2, C('wolf', far ? 1 : 4)); g.fillStyle = C('wolf', far ? 1 : 2); g.fillRect(pts[2][0] - 1, pts[2][1] - 1, 4, 2); };
    leg(-11, PI, 1); leg(9, 0, 1);
    g.save(); g.rotate(-w * 0.12 - ln * 0.12);
    // cuerpo: lomo oscuro, pecho claro, escarcha en el pelo
    g.beginPath(); g.moveTo(-16, -20); g.quadraticCurveTo(-10, -30, 4, -28); g.quadraticCurveTo(14, -29, 17, -22); g.lineTo(14, -14); g.quadraticCurveTo(0, -12, -14, -15); g.closePath();
    g.fillStyle = lin(g, 0, -30, 0, -12, [C('wolf', 2), C('wolf', 3), C('wolf', 5)]); g.fill(); g.strokeStyle = C('wolf', 0); g.stroke();
    g.fillStyle = C('wolf', 1); g.beginPath(); g.moveTo(-14, -21); g.quadraticCurveTo(-4, -30, 10, -27); g.quadraticCurveTo(-2, -25, -14, -19); g.closePath(); g.fill();
    for (let i = 0; i < 6; i++) { g.fillStyle = C('frost', 3 + (i % 2)); g.fillRect(-12 + i * 4, -26 + Math.abs(i - 3), 2, 1); }
    // cabeza con hocico largo y orejas en punta
    g.save(); g.translate(16, -24 - w * 2);
    g.fillStyle = lin(g, 0, -8, 0, 6, [C('wolf', 4), C('wolf', 2)]); g.beginPath(); g.moveTo(-5, 3); g.lineTo(-6, -5); g.quadraticCurveTo(0, -9, 5, -5); g.lineTo(13, -1); g.lineTo(12, 3); g.closePath(); g.fill(); g.strokeStyle = C('wolf', 0); g.stroke();
    g.fillStyle = C('wolf', 1); g.beginPath(); g.moveTo(-4, -5); g.lineTo(-2, -12); g.lineTo(1, -6); g.closePath(); g.fill(); g.fillStyle = C('wolf', 3); g.fillRect(-2, -10, 1, 3);
    const open = Math.max(w > 0.4 ? 1 : 0, ln > 0.3 ? 2 : 0); g.fillStyle = C('ink', 0); g.fillRect(6, 2, 7, 1 + open); if (open) { g.fillStyle = C('bone', 4); g.fillRect(7, 2, 1, 2); g.fillRect(11, 2, 1, 2); g.fillStyle = C('weave', 2); g.fillRect(8, 3, 3, open - 1 || 1); }
    g.fillStyle = C('ink', 0); g.fillRect(12, -1, 2, 2); g.fillStyle = C('wolf', 5); g.fillRect(-4, 1, 6, 2);
    g.restore();
    mark.eyes = [[18, -29 - w * 2]];
    g.restore();
    leg(-8, PI + 1, 0); leg(12, 1, 0);
    g.restore();
  }

  Beast.DEF.draugr = { draw: draugr, pal: () => Pal.set('iron', 'frost', 'corpse', 'cloak', 'wood', 'weave', 'bone', 'leather', 'gold', 'wolf'), eye: [150, 230, 255], anims: {
    idle: { n: 4, f: t => ({ bob: Math.sin(t * TAU) * 0.7 }) },
    walk: { n: 6, f: t => ({ walk: t * TAU, move: 1, bob: -Math.abs(Math.sin(t * TAU)) * 1.4 }) },
    wind: { n: 3, f: t => ({ wind: 0.4 + t * 0.6, bob: -t }) },
    atk: { n: 3, f: t => ({ wind: Math.max(0, 1 - t * 2.5), slam: Math.min(1, t * 2.2), bob: 1 }) },
    hurt: { n: 1, f: () => ({ bob: 1, wind: -0.3 }) } } };
  Beast.DEF.lobo = { draw: lobo, pal: () => Pal.set('wolf', 'frost', 'bone', 'ink', 'weave'), eye: [255, 220, 120], anims: {
    idle: { n: 4, f: t => ({ bob: Math.sin(t * TAU) * 0.6, walk: t * 0.5 }) },
    walk: { n: 6, f: t => ({ walk: t * TAU, move: 1, bob: -Math.abs(Math.sin(t * TAU * 2)) * 1.4 }) },
    wind: { n: 3, f: t => ({ wind: 0.4 + t * 0.6 }) },
    atk: { n: 2, f: t => ({ lunge: 1 - t * 0.4 }) },
    hurt: { n: 1, f: () => ({ wind: -0.4, bob: 1 }) } } };
})();
