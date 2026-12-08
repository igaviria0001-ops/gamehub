/* =========================================================================
   CRIATURAS DE ANGKOR (piso 3) — se suman a Beast.DEF.
   · Macaco del templo: mono de cola larga, pelaje dorado y cara rosada, con un
     collar de cuentas robado a una ofrenda; salta y muerde (rápido, frágil).
   · Guardián yaksa: gigante de piedra de las puertas de Angkor Thom: corona
     escalonada, ojos saltones, colmillos, musgo en los hombros y una maza de
     piedra. Lento y duro.
   ========================================================================= */
(() => {
  const R = Pal.R;
  R.moss = Col.ramp('#4f7a2e', 6, { lo: 0.08, hi: 0.72, shift: 14 });
  R.khmer = Col.ramp('#7d7a64', 7, { lo: 0.08, hi: 0.8, shift: 8 });
  R.fur = Col.ramp('#9a6a34', 6, { lo: 0.08, hi: 0.8, shift: 14 });
  R.pink = Col.ramp('#e07a8e', 4, { lo: 0.4, hi: 0.9 });
  R.laterite = Col.ramp('#9c4a2c', 5, { lo: 0.1, hi: 0.66 });
  const C = (n, i) => Pal.c(n, i);
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; };
  function stroke(g, pts, w, col) { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }

  /* ---------- macaco del templo ---------- */
  function macaque(g, P, mark) {
    const b = P.bob || 0, w = P.wind || 0, ln = P.lunge || 0, ph = P.walk || 0, mv = P.move || 0;
    g.save(); g.translate(-w * 4 + ln * 10, b - ln * 6);
    // cola larga en S
    stroke(g, [[-8, -16], [-16, -20 - Math.sin(ph) * 2], [-20, -30], [-16, -36 + Math.sin(ph + 1) * 2]], 3, C('fur', 0)); stroke(g, [[-8, -16], [-16, -20 - Math.sin(ph) * 2], [-20, -30], [-16, -36 + Math.sin(ph + 1) * 2]], 1.8, C('fur', 2));
    // patas (cuatro, galope)
    const leg = (x, s, far) => { const sw = Math.cos(ph + s) * 5 * mv, lf = Math.max(0, Math.sin(ph + s)) * 3 * mv; const pts = [[x, -14], [x + sw * 0.4, -8 - lf], [x + sw, -1 - lf]];
      stroke(g, pts, far ? 3.2 : 3.8, C('fur', 0)); stroke(g, pts, far ? 2 : 2.6, C('fur', far ? 1 : 3)); g.fillStyle = C('pink', far ? 0 : 1); g.fillRect(pts[2][0] - 1, pts[2][1] - 1, 3, 2); };
    leg(-7, PI, 1); leg(6, 0, 1);
    // cuerpo encorvado
    g.save(); g.rotate(-w * 0.25 - ln * 0.1);
    g.beginPath(); g.ellipse(0, -17, 10, 7, -0.15, 0, TAU); g.fillStyle = lin(g, 0, -24, 0, -10, [C('fur', 5), C('fur', 3), C('fur', 2)]); g.fill(); g.strokeStyle = C('fur', 0); g.lineWidth = 1; g.stroke();
    g.fillStyle = C('fur', 4); g.beginPath(); g.ellipse(2, -20, 6, 3, -0.2, 0, TAU); g.fill();
    // collar de cuentas
    for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? C('gold', 4) : C('laterite', 3); g.fillRect(6 + i, -20 + Math.abs(i - 2), 2, 2); }
    // cabeza: corona de pelo, cara rosada, ojos
    g.fillStyle = C('fur', 4); g.beginPath(); g.ellipse(12, -24, 6, 5.4, 0, 0, TAU); g.fill(); g.strokeStyle = C('fur', 0); g.stroke();
    g.fillStyle = C('fur', 5); g.beginPath(); g.moveTo(8, -28); g.lineTo(11, -31); g.lineTo(14, -29); g.lineTo(16, -30); g.lineTo(16, -27); g.closePath(); g.fill();
    g.fillStyle = C('pink', 2); g.beginPath(); g.ellipse(14.5, -23, 3.6, 3.2, 0, 0, TAU); g.fill();
    g.fillStyle = C('pink', 1); g.fillRect(16, -21, 2, 1); g.fillStyle = C('fur', 0); g.fillRect(15 + (w > 0.3 ? 1 : 0), -20, 2, 1); // boca (enseña los dientes al prepararse)
    if (w > 0.3 || ln > 0.3) { g.fillStyle = '#ffffff'; g.fillRect(16, -20, 2, 1); }
    g.fillStyle = C('fur', 2); g.fillRect(8, -25, 2, 3); // oreja
    mark.eyes = [[14, -25 + b - ln * 6]];
    g.restore();
    leg(-5, PI + 1, 0); leg(8, 1, 0);
    g.restore();
  }

  /* ---------- guardián yaksa de piedra ---------- */
  function yaksha(g, P, mark) {
    const b = P.bob || 0, w = P.wind || 0, sl = P.slam || 0, ph = P.walk || 0, mv = P.move || 0;
    const lift = s => Math.max(0, Math.sin(ph + s)) * 3 * mv, sw = s => Math.cos(ph + s) * 4 * mv;
    for (const [s, far] of [[PI, 1], [0, 0]]) { const x = (far ? -6 : 6) + sw(s), y = -lift(s);
      g.fillStyle = lin(g, x - 6, -24, x + 6, 0, [C('khmer', far ? 2 : 4), C('khmer', far ? 1 : 2)]); g.fillRect(x - 6, -23 + y + b * 0.3, 12, 22);
      g.fillStyle = C('khmer', far ? 0 : 1); g.fillRect(x - 7, -4 + y, 14, 4); g.fillStyle = C('moss', 2); g.fillRect(x - 6, -6 + y, 5, 2); }
    // brazo de atrás
    const raise = w - sl * 0.2;
    const armB = [[-14, -48 + b], [-18 - raise * 2, -34 + b - raise * 10], [-15, -22 + b - raise * 8]];
    stroke(g, armB, 9, C('khmer', 0)); stroke(g, armB, 7.4, C('khmer', 2));
    g.save(); g.translate(0, b + sl * 3); g.rotate(-w * 0.07 + sl * 0.16);
    // sampot (faldón) con cinturón
    g.fillStyle = lin(g, 0, -28, 0, -16, [C('laterite', 3), C('laterite', 1)]); g.beginPath(); g.moveTo(-13, -28); g.lineTo(13, -28); g.lineTo(15, -16); g.lineTo(-15, -16); g.closePath(); g.fill(); g.strokeStyle = C('laterite', 0); g.lineWidth = 1; g.stroke();
    g.fillStyle = C('gold', 4); g.fillRect(-13, -30, 26, 3); g.fillStyle = C('gold', 6); for (let x = -11; x < 12; x += 5) g.fillRect(x, -29, 2, 1);
    // torso de piedra, ancho, con grietas y musgo
    g.beginPath(); g.moveTo(-14, -30); g.lineTo(14, -30); g.lineTo(18, -50); g.quadraticCurveTo(0, -56, -18, -50); g.closePath();
    g.fillStyle = lin(g, -16, -54, 16, -30, [C('khmer', 5), C('khmer', 4), C('khmer', 3), C('khmer', 2)]); g.fill(); g.strokeStyle = C('khmer', 0); g.stroke();
    g.strokeStyle = C('khmer', 1); g.beginPath(); g.moveTo(6, -50); g.lineTo(3, -44); g.lineTo(6, -39); g.lineTo(2, -33); g.stroke(); g.beginPath(); g.moveTo(-8, -46); g.lineTo(-5, -40); g.stroke();
    g.fillStyle = C('moss', 3); g.beginPath(); g.ellipse(-12, -50, 7, 3, 0.2, 0, TAU); g.fill(); g.fillStyle = C('moss', 4); g.fillRect(-15, -52, 5, 1); g.fillStyle = C('moss', 2); g.fillRect(12, -50, 5, 2);
    // collar de oro
    g.fillStyle = C('gold', 4); g.beginPath(); g.ellipse(0, -50, 10, 4.4, 0, 0, PI); g.fill(); g.fillStyle = C('gold', 6); g.fillRect(-6, -48, 3, 1);
    // cabeza: ojos saltones, colmillos, corona escalonada (mukuta)
    g.save(); g.translate(1, -52);
    g.fillStyle = lin(g, 0, -16, 0, 0, [C('khmer', 5), C('khmer', 3)]); g.beginPath(); g.moveTo(-8, 0); g.lineTo(-9, -11); g.quadraticCurveTo(0, -16, 10, -11); g.lineTo(11, -2); g.lineTo(5, 1); g.closePath(); g.fill(); g.strokeStyle = C('khmer', 0); g.stroke();
    g.fillStyle = C('khmer', 6); g.beginPath(); g.arc(4, -8, 2.6, 0, TAU); g.fill(); // ojo saltón (el brillo se pone aparte)
    g.fillStyle = C('khmer', 1); g.fillRect(1, -11, 7, 1); g.fillRect(5, -4, 6, 2); // ceño y boca
    g.fillStyle = C('bone', 4); g.fillRect(6, -4, 1, 3); g.fillRect(9, -4, 1, 3); // colmillos
    for (let i = 0; i < 4; i++) { const wi = 18 - i * 4; g.fillStyle = i % 2 ? C('gold', 5) : C('gold', 3); g.fillRect(-wi / 2 + 1, -14 - i * 4, wi, 4); }
    g.fillStyle = C('gold', 6); g.fillRect(0, -32, 2, 3);
    g.restore();
    mark.eyes = [[5, -60 + b + sl * 3]];
    g.restore();
    // brazo de adelante con la maza
    const armF = [[13, -48 + b], [18 + raise * 3, -34 + b - raise * 18], [16 + raise * 2 + sl * 14, -22 + b - raise * 28 + sl * 18]];
    stroke(g, armF, 10, C('khmer', 0)); stroke(g, armF, 8.2, C('khmer', 3)); stroke(g, armF.map(p => [p[0] - 1, p[1] - 1]), 2, C('khmer', 5));
    g.fillStyle = C('gold', 4); g.fillRect(armF[1][0] - 3, armF[1][1] - 1, 6, 3);
    const hd = armF[2], ang = -0.4 - raise * 0.8 + sl * 1.6;
    g.save(); g.translate(hd[0], hd[1]); g.rotate(ang);
    g.fillStyle = C('laterite', 1); g.fillRect(-1.5, -18, 3, 22);
    g.fillStyle = lin(g, -6, -28, 6, -16, [C('khmer', 5), C('khmer', 3)]); g.beginPath(); g.moveTo(-5, -16); g.lineTo(-6, -24); g.quadraticCurveTo(0, -31, 6, -24); g.lineTo(5, -16); g.closePath(); g.fill(); g.strokeStyle = C('khmer', 0); g.stroke();
    g.fillStyle = C('gold', 4); g.fillRect(-5, -17, 10, 2);
    g.restore();
  }

  Beast.DEF.macaque = { draw: macaque, pal: () => Pal.set('fur', 'pink', 'gold', 'laterite'), eye: [255, 190, 80], anims: {
    idle: { n: 4, f: t => ({ bob: Math.sin(t * TAU) * 0.6, walk: t * 0.6 }) },
    walk: { n: 6, f: t => ({ walk: t * TAU, move: 1, bob: -Math.abs(Math.sin(t * TAU * 2)) * 1.6 }) },
    wind: { n: 3, f: t => ({ wind: 0.4 + t * 0.6 }) },
    atk: { n: 2, f: t => ({ lunge: 1 - t * 0.5 }) },
    hurt: { n: 1, f: () => ({ wind: -0.4, bob: 1 }) } } };
  Beast.DEF.yaksha = { draw: yaksha, pal: () => Pal.set('khmer', 'moss', 'gold', 'laterite', 'bone'), eye: [255, 120, 60], anims: {
    idle: { n: 4, f: t => ({ bob: Math.sin(t * TAU) * 0.7 }) },
    walk: { n: 6, f: t => ({ walk: t * TAU, move: 1, bob: -Math.abs(Math.sin(t * TAU)) * 1.4 }) },
    wind: { n: 3, f: t => ({ wind: 0.4 + t * 0.6, bob: -t }) },
    atk: { n: 3, f: t => ({ wind: Math.max(0, 1 - t * 2.5), slam: Math.min(1, t * 2.2), bob: 1 }) },
    hurt: { n: 1, f: () => ({ bob: 1, wind: -0.3 }) } } };
})();
