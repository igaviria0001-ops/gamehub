/* =========================================================================
   SALA DE ANGKOR (piso 3) — un templo jemer tragado por la selva (Angkor Wat,
   Ta Prohm, Bayon): muro de arenisca gris verdosa con un friso de apsaras
   bailando, cornisa de pétalos de loto, portadas de gopura con su torre
   escalonada, el rostro sereno del Bayon tallado entre las puertas y raíces
   de ficus estrangulador que bajan por el muro hasta el suelo. Losas con
   musgo en las juntas, hojas caídas, la calzada con barandas de naga (la
   serpiente de siete cabezas) y estanques de lotos rosados.
   ========================================================================= */
const Angkor = (() => {
  const RW = 672, RH = 416, CAP = 18, WALL = 118, FRONT = 398, SIDE = 22;
  const C = (n, i) => Pal.c(n, i);
  Object.assign(Pal.R, { pond: Col.ramp('#2f7a5e', 5, { lo: 0.1, hi: 0.66 }), bark: Col.ramp('#6a4a30', 5, { lo: 0.08, hi: 0.6 }) });
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; };
  function stroke(g, pts, w, col) { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }
  // una raíz que serpentea (con grosor que se afina)
  function root(g, q, x, y, ang, len, w) {
    let a = ang; const pts = [[x, y]];
    for (let i = 0; i < len; i += 6) { a += (q() - 0.5) * 0.5; x += Math.cos(a) * 6; y += Math.sin(a) * 6; pts.push([x, y]); }
    for (let i = 1; i < pts.length; i++) { const k = 1 - i / pts.length, ww = Math.max(1, w * k);
      stroke(g, [pts[i - 1], pts[i]], ww + 1.2, C('bark', 0)); stroke(g, [pts[i - 1], pts[i]], ww, C('bark', 2)); if (ww > 2) stroke(g, [[pts[i - 1][0] - 0.6, pts[i - 1][1] - ww * 0.3], [pts[i][0] - 0.6, pts[i][1] - ww * 0.3]], 1, C('bark', 4)); }
    return pts[pts.length - 1];
  }
  /* apsara chiquita del friso (bailarina celestial) */
  function apsara(g, x, y, k) {
    g.fillStyle = C('khmer', 4); g.fillRect(x - 1, y - 9, 3, 3); // cabeza
    g.fillStyle = C('khmer', 4); g.fillRect(x - 1, y - 12, 3, 2); g.fillRect(x, y - 14, 1, 2); g.fillStyle = C('khmer', 5); g.fillRect(x - 1, y - 12, 1, 5); // tocado y luz de borde
    g.fillStyle = C('khmer', 3); g.fillRect(x - 1, y - 6, 3, 5); // cuerpo
    const s = k % 2 ? 1 : -1; g.fillRect(x + 2, y - 6 - (k % 3), 3, 1); g.fillRect(x - 4, y - 4 + (k % 2), 3, 1); // brazos
    g.fillRect(x - 2 + s, y - 1, 2, 4); g.fillRect(x + 1 + s * 2, y, 2, 3); // piernas en paso de danza
    g.fillStyle = C('khmer', 2); g.fillRect(x - 1, y - 1, 4, 1);
  }
  /* ---------- piezas horneadas ---------- */
  // ficus estrangulador: tronco de raíces trenzadas y algo de follaje
  function figSprite(seed) {
    return Pix.bake(70, 130, g => {
      const q = mulberry(seed); g.translate(35, 126);
      for (let i = 0; i < 6; i++) root(g, q, (q() - 0.5) * 8, -60 - q() * 30, PI / 2 + (q() - 0.5) * 1.4, 50 + q() * 30, 6);
      g.fillStyle = lin(g, -12, 0, 12, 0, [C('bark', 1), C('bark', 3), C('bark', 2)]); g.beginPath(); g.moveTo(-10, -50); g.quadraticCurveTo(-14, -90, -6, -124); g.lineTo(8, -124); g.quadraticCurveTo(14, -90, 10, -50); g.closePath(); g.fill();
      for (let i = 0; i < 5; i++) stroke(g, [[-8 + i * 4, -52], [-7 + i * 4 + (q() - 0.5) * 4, -90], [-5 + i * 3, -122]], 1, C('bark', i % 2 ? 0 : 4));
      for (let i = 0; i < 26; i++) { const a = q() * TAU, r = 10 + q() * 24; g.fillStyle = C('moss', 1 + Math.floor(q() * 4)); g.beginPath(); g.ellipse(Math.cos(a) * r, -112 + Math.sin(a) * r * 0.5, 5 + q() * 4, 3 + q() * 2, a, 0, TAU); g.fill(); }
    }, { pal: Pal.set('bark', 'moss'), dither: 0.3, outline: true, rim: 0.3 });
  }
  // león guardián (singha) sobre su pedestal
  function singhaSprite() {
    return Pix.bake(44, 64, g => {
      g.translate(22, 62);
      g.fillStyle = C('khmer', 2); g.fillRect(-16, -10, 32, 10); g.fillStyle = C('khmer', 4); g.fillRect(-16, -11, 32, 2); g.fillStyle = C('moss', 2); g.fillRect(-14, -3, 9, 3);
      g.fillStyle = lin(g, 0, -50, 0, -10, [C('khmer', 5), C('khmer', 3)]); g.beginPath(); g.moveTo(-12, -11); g.lineTo(-10, -32); g.quadraticCurveTo(-4, -40, 6, -36); g.lineTo(12, -24); g.lineTo(12, -11); g.closePath(); g.fill();
      g.beginPath(); g.ellipse(4, -44, 10, 9, 0, 0, TAU); g.fill(); // melena
      g.fillStyle = C('khmer', 4); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; g.fillRect(Math.round(4 + Math.cos(a) * 8), Math.round(-44 + Math.sin(a) * 7), 2, 2); }
      g.fillStyle = C('khmer', 6); g.fillRect(6, -47, 4, 3); g.fillStyle = C('khmer', 0); g.fillRect(8, -46, 2, 1); g.fillRect(9, -40, 4, 2); // ojo y fauces
      g.fillStyle = C('moss', 3); g.fillRect(-8, -30, 6, 2);
    }, { pal: Pal.set('khmer', 'moss'), dither: 0.25, outline: true, rim: 0.3 });
  }
  // lámpara de aceite en pedestal de piedra
  function lampSprite() {
    return Pix.bake(22, 40, g => {
      g.translate(11, 38);
      g.fillStyle = C('khmer', 2); g.fillRect(-7, -4, 14, 4); g.fillStyle = lin(g, -4, 0, 4, 0, [C('khmer', 2), C('khmer', 5), C('khmer', 3)]); g.fillRect(-4, -24, 8, 20);
      for (const y of [-24, -14]) { g.fillStyle = C('khmer', 5); g.fillRect(-6, y, 12, 2); }
      g.fillStyle = lin(g, -8, 0, 8, 0, [C('laterite', 1), C('gold', 4), C('laterite', 2)]); g.beginPath(); g.moveTo(-8, -29); g.lineTo(8, -29); g.quadraticCurveTo(6, -24, 0, -24); g.quadraticCurveTo(-6, -24, -8, -29); g.closePath(); g.fill();
    }, { pal: Pal.set('khmer', 'laterite', 'gold'), dither: 0.2, outline: true, rim: 0.3 });
  }
  // cabezas de la naga (abanico de siete) al final de cada baranda
  function nagaSprite() {
    return Pix.bake(52, 58, g => {
      g.translate(26, 56);
      g.fillStyle = lin(g, -7, 0, 7, 0, [C('khmer', 2), C('khmer', 5), C('khmer', 3)]); g.fillRect(-7, -18, 14, 18); // cuello
      for (let y = -16; y < -2; y += 3) { g.fillStyle = C('khmer', 2); g.fillRect(-6, y, 12, 1); }
      // la capucha en abanico
      g.beginPath(); g.moveTo(-7, -16); g.quadraticCurveTo(-24, -22, -22, -38); g.quadraticCurveTo(0, -56, 22, -38); g.quadraticCurveTo(24, -22, 7, -16); g.closePath();
      g.fillStyle = lin(g, 0, -54, 0, -16, [C('khmer', 5), C('khmer', 4), C('khmer', 2)]); g.fill(); g.strokeStyle = C('khmer', 0); g.lineWidth = 1; g.stroke();
      for (let i = -3; i <= 3; i++) { const a = -PI / 2 + i * 0.36; g.strokeStyle = C('khmer', 2); g.beginPath(); g.moveTo(0, -18); g.lineTo(Math.cos(a) * 16, -34 + Math.sin(a) * 12 + 6); g.stroke(); }
      // siete cabezas sobre el borde
      for (let i = -3; i <= 3; i++) { const a = -PI / 2 + i * 0.36, x = Math.cos(a) * 19, y = -36 + Math.sin(a) * 14;
        g.fillStyle = lin(g, 0, y - 5, 0, y + 4, [C('khmer', 6), C('khmer', 4)]); g.beginPath(); g.ellipse(x, y, 3.8, 4.6, a + PI / 2, 0, TAU); g.fill(); g.strokeStyle = C('khmer', 0); g.stroke();
        g.fillStyle = C('khmer', 0); g.fillRect(Math.round(x - 2), Math.round(y - 1), 1, 1); g.fillRect(Math.round(x + 1), Math.round(y - 1), 1, 1); }
      g.fillStyle = C('gold', 4); g.fillRect(-1, -56, 2, 3); g.fillStyle = C('moss', 3); g.fillRect(-14, -24, 7, 3); g.fillStyle = C('moss', 2); g.fillRect(-6, -4, 8, 3);
    }, { pal: Pal.set('khmer', 'gold', 'moss'), dither: 0.25, outline: true, rim: 0.3 });
  }
  // flor de loto rosada (para los estanques)
  function lotusFlower(g, x, y) { g.fillStyle = C('pink', 2); g.beginPath(); g.moveTo(x - 3, y); g.lineTo(x - 1, y - 4); g.lineTo(x, y - 2); g.lineTo(x + 1, y - 4); g.lineTo(x + 3, y); g.closePath(); g.fill(); g.fillStyle = C('pink', 3); g.fillRect(x, y - 4, 1, 2); }

  /* ---------- el fondo ---------- */
  function paint(g, spec) {
    const q = mulberry(spec.seed * 5 + 11), rr = (a, b) => a + (b - a) * q(), ri = (a, b) => Math.floor(rr(a, b + 1));
    g.fillStyle = Col.str(Pal.R.void[0]); g.fillRect(0, 0, RW, RH);
    // muro: sillares grises verdosos, irregulares, con musgo
    for (let y = CAP, row = 0; y < WALL; y += 13, row++) for (let x = -(row % 2) * 18 - ri(0, 6); x < RW; x += ri(30, 42)) {
      const w = 42; g.fillStyle = C('khmer', q() < 0.2 ? 2 : q() < 0.8 ? 3 : 4); g.fillRect(x + 1, y + 1, w, 12); g.fillStyle = C('khmer', 5); g.fillRect(x + 1, y + 1, w, 1); g.fillStyle = C('khmer', 1); g.fillRect(x, y + 12, w + 1, 1); g.fillRect(x, y, 1, 13);
      if (q() < 0.3) { g.fillStyle = C('moss', ri(1, 3)); g.beginPath(); g.ellipse(x + rr(6, 36), y + 12, rr(4, 10), 2.5, 0, 0, TAU); g.fill(); } }
    const free = x => !spec.doors.some(d => Math.abs(x - d.x) < d.w + 20);
    // friso de apsaras bailando (bajorrelieve)
    g.fillStyle = C('khmer', 2); g.fillRect(SIDE, 64, RW - SIDE * 2, 24); g.fillStyle = C('khmer', 5); g.fillRect(SIDE, 64, RW - SIDE * 2, 1); g.fillStyle = C('khmer', 1); g.fillRect(SIDE, 87, RW - SIDE * 2, 1);
    for (let x = SIDE + 8, k = 0; x < RW - SIDE - 6; x += 12, k++) if (free(x)) apsara(g, x, 84, k);
    // rostros del Bayon entre las puertas
    const faceAt = x => { g.save(); g.translate(x, 40);
      g.fillStyle = lin(g, 0, -22, 0, 22, [C('khmer', 5), C('khmer', 3)]); g.beginPath(); g.ellipse(0, 2, 15, 19, 0, 0, TAU); g.fill(); g.strokeStyle = C('khmer', 1); g.lineWidth = 1; g.stroke();
      for (let i = 0; i < 3; i++) { g.fillStyle = C('khmer', 4 - i % 2); g.fillRect(-12 + i * 2, -22 - i * 4, 24 - i * 4, 4); }
      g.fillStyle = C('khmer', 1); g.fillRect(-9, -2, 6, 1); g.fillRect(3, -2, 6, 1); g.fillRect(-9, -5, 6, 1); g.fillRect(3, -5, 6, 1); // cejas y ojos cerrados
      g.fillStyle = C('khmer', 2); g.fillRect(-1, 0, 2, 8); g.fillStyle = C('khmer', 1); g.beginPath(); g.moveTo(-6, 12); g.quadraticCurveTo(0, 16, 6, 12); g.stroke(); // nariz y sonrisa
      g.fillStyle = C('moss', 2); g.beginPath(); g.ellipse(-10, 14, 5, 3, 0.4, 0, TAU); g.fill(); g.restore(); };
    for (const x of [110, RW / 2, RW - 110]) if (free(x)) faceAt(x);
    // cornisa de pétalos de loto
    g.fillStyle = C('khmer', 2); g.fillRect(0, CAP - 2, RW, 12);
    for (let x = 0; x < RW; x += 8) { g.fillStyle = C('khmer', 4); g.beginPath(); g.moveTo(x, CAP + 10); g.quadraticCurveTo(x + 4, CAP - 4, x + 8, CAP + 10); g.fill(); g.fillStyle = C('khmer', 6); g.fillRect(x + 3, CAP + 1, 2, 2); }
    g.fillStyle = C('khmer', 1); g.fillRect(0, CAP + 10, RW, 2);
    // zócalo
    g.fillStyle = C('laterite', 0); g.fillRect(0, WALL - 12, RW, 12); g.fillStyle = C('laterite', 2); g.fillRect(0, WALL - 12, RW, 1);
    for (let x = 0; x < RW; x += 14) { g.fillStyle = C('laterite', 0); g.fillRect(x, WALL - 11, 1, 11); }
    // portadas de gopura: dintel tallado y torre escalonada en punta
    for (const D of spec.doors) {
      const aw = D.w, top = 34 + (54 - aw) * 0.9;
      g.fillStyle = C('khmer', 2); g.beginPath(); g.moveTo(D.x - aw - 12, WALL); g.lineTo(D.x - aw - 12, top - 4); for (let i = 0; i < 4; i++) { const w = aw + 12 - i * (aw / 4); g.lineTo(D.x - w, top - 4 - i * 6); g.lineTo(D.x - w + 3, top - 10 - i * 6); } g.lineTo(D.x, top - 36); for (let i = 3; i >= 0; i--) { const w = aw + 12 - i * (aw / 4); g.lineTo(D.x + w - 3, top - 10 - i * 6); g.lineTo(D.x + w, top - 4 - i * 6); } g.lineTo(D.x + aw + 12, WALL); g.closePath(); g.fill();
      g.strokeStyle = C('khmer', 5); g.lineWidth = 1; g.stroke();
      g.fillStyle = '#0a0c0e'; g.fillRect(D.x - aw, top, aw * 2, WALL - top);
      for (let i = 0; i < 5; i++) { const y = WALL - 4 - i * 6, w = aw - 4 - i * 5; g.fillStyle = Col.str(Col.mix(Pal.R.khmer[1], [10, 12, 14], 0.4 + i * 0.12)); g.fillRect(D.x - w, y, w * 2, 3); }
      g.fillStyle = C('khmer', 4); g.fillRect(D.x - aw - 6, top - 6, aw * 2 + 12, 6); // dintel
      for (let x = D.x - aw - 4; x < D.x + aw + 4; x += 5) { g.fillStyle = C('khmer', 6); g.fillRect(x, top - 5, 2, 2); g.fillStyle = C('khmer', 2); g.fillRect(x + 2, top - 3, 2, 2); }
      g.fillStyle = C('gold', 4); g.fillRect(D.x - 1, top - 38, 2, 4);
    }
    // raíces de ficus que bajan por el muro y entran al suelo
    for (const x0 of [rr(40, 120), rr(RW - 140, RW - 50), rr(230, 440)]) { if (!free(x0)) continue; for (let i = 0; i < 3; i++) root(g, q, x0 + rr(-10, 10), CAP + 4, PI / 2 + rr(-0.5, 0.5), rr(90, 170), rr(3, 5)); }
    // suelo: losas desiguales con musgo en las juntas
    for (let y = WALL, row = 0; y < FRONT; y += 20, row++) for (let x = SIDE - (row % 2) * 20 - ri(0, 8); x < RW - SIDE; x += 40) {
      const v = q(), base = v < 0.15 ? 2 : v < 0.6 ? 3 : v < 0.92 ? 4 : 5; g.fillStyle = C('khmer', base); g.fillRect(x + 1, y + 1, 39, 19);
      g.fillStyle = lin(g, x, y, x + 40, y + 20, ['rgba(230,240,210,0.1)', 'rgba(0,0,0,0)', 'rgba(10,20,6,0.18)']); g.fillRect(x + 1, y + 1, 39, 19);
      g.fillStyle = C('khmer', 0); g.fillRect(x, y + 19, 40, 1); g.fillRect(x, y, 1, 20); g.fillStyle = C('khmer', Math.min(6, base + 2)); g.fillRect(x + 1, y + 1, 38, 1);
      if (q() < 0.45) { g.fillStyle = C('moss', ri(1, 3)); g.fillRect(x + ri(0, 30), y + 18, ri(4, 12), 2); }
      if (q() < 0.25) { g.fillStyle = C('moss', ri(2, 4)); g.beginPath(); g.ellipse(x + rr(6, 34), y + rr(4, 16), rr(3, 8), rr(2, 4), 0, 0, TAU); g.fill(); }
      if (q() < 0.1) { g.strokeStyle = C('khmer', 1); g.lineWidth = 1; g.beginPath(); g.moveTo(x + rr(4, 16), y + 2); g.lineTo(x + rr(14, 26), y + rr(8, 12)); g.lineTo(x + rr(22, 36), y + 18); g.stroke(); } }
    // humedad y sombras de la selva
    for (let i = 0; i < 24; i++) { const x = rr(SIDE, RW - SIDE), y = rr(WALL, FRONT), r = rr(16, 44); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, q() < 0.35 ? 'rgba(220,240,180,0.12)' : 'rgba(10,30,10,0.22)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    // raíces que cruzan el suelo
    for (let i = 0; i < 4; i++) root(g, q, rr(SIDE + 10, RW - SIDE - 10), rr(WALL + 4, WALL + 20), PI / 2 + rr(-0.9, 0.9), rr(40, 90), rr(3, 4.5));
    // calzada con baranda de naga
    const gx = RW / 2, pw = 50;
    for (let y = WALL; y < FRONT; y += 16) for (let x = gx - pw; x < gx + pw; x += 25) { g.fillStyle = C('khmer', q() < 0.7 ? 5 : 4); g.fillRect(x + 1, y + 1, 24, 15); g.fillStyle = C('khmer', 2); g.fillRect(x, y + 15, 25, 1); g.fillRect(x, y, 1, 16); if (q() < 0.2) { g.fillStyle = C('moss', 2); g.fillRect(x + 2, y + 14, 6, 2); } }
    for (const sx of [gx - pw - 9, gx + pw + 1]) { g.fillStyle = C('khmer', 1); g.fillRect(sx, WALL, 8, FRONT - WALL); g.fillStyle = lin(g, sx, 0, sx + 8, 0, [C('khmer', 3), C('khmer', 6), C('khmer', 3)]); g.fillRect(sx + 1, WALL, 6, FRONT - WALL - 4);
      for (let y = WALL + 3; y < FRONT - 6; y += 5) { g.fillStyle = C('khmer', 2); g.fillRect(sx + 2, y, 4, 1); } // escamas
      for (let y = WALL + 20; y < FRONT - 8; y += 30) { g.fillStyle = C('khmer', 2); g.fillRect(sx - 1, y, 10, 4); } }
    // estanques de lotos (orillas naturales)
    for (const p of spec.pools) {
      g.fillStyle = C('moss', 1); g.beginPath(); g.ellipse(p.x, p.y + 2, p.rx + 6, p.ry + 5, 0, 0, TAU); g.fill();
      g.fillStyle = C('khmer', 3); g.beginPath(); g.ellipse(p.x, p.y, p.rx + 5, p.ry + 4, 0, 0, TAU); g.fill();
      g.fillStyle = lin(g, 0, p.y - p.ry, 0, p.y + p.ry, [C('pond', 1), C('pond', 2), C('pond', 3)]); g.beginPath(); g.ellipse(p.x, p.y + 1, p.rx, p.ry, 0, 0, TAU); g.fill();
      g.fillStyle = C('pond', 0); g.beginPath(); g.ellipse(p.x, p.y - p.ry + 3, p.rx - 4, 2, 0, 0, TAU); g.fill();
      for (let k = 0; k < 7; k++) { const lx = p.x + (q() - 0.5) * p.rx * 1.4, ly = p.y + (q() - 0.3) * p.ry; g.fillStyle = C('moss', 3); g.beginPath(); g.ellipse(lx, ly, 4, 2, 0, 0.4, TAU - 0.2); g.fill(); if (k % 2) lotusFlower(g, Math.round(lx + 2), Math.round(ly)); }
    }
    // medallón (en la sala del jefe: la flor de loto de piedra, grande)
    for (const [mx, my, big] of spec.medals) { if (!big && Math.abs(mx - gx) < 80) continue; const s = big ? 2.4 : 1;
      g.save(); g.translate(mx, my); g.scale(s, s * 0.55);
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.fillStyle = i % 2 ? C('khmer', 5) : C('khmer', 4); g.beginPath(); g.ellipse(Math.cos(a) * 9, Math.sin(a) * 9, 6, 3, a, 0, TAU); g.fill(); }
      g.fillStyle = C('gold', 4); g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.fill(); g.fillStyle = C('khmer', 2); g.beginPath(); g.arc(0, 0, 2.6, 0, TAU); g.fill(); g.restore(); }
    // hojas caídas y semillas
    for (let i = 0; i < 70; i++) { const x = Math.round(rr(SIDE + 6, RW - SIDE - 6)), y = Math.round(rr(WALL + 6, FRONT - 6)); const c = q(); g.fillStyle = c < 0.4 ? C('moss', ri(2, 4)) : c < 0.7 ? C('gold', 2) : C('laterite', 2); g.fillRect(x, y, ri(1, 3), 1); g.fillRect(x + 1, y + 1, 1, 1); }
    // sombra al pie del muro
    g.fillStyle = lin(g, 0, WALL, 0, WALL + 28, ['rgba(8,16,8,0.55)', 'rgba(8,16,8,0)']); g.fillRect(0, WALL, RW, 28);
    // muros laterales y parapeto
    for (const [x0, w] of [[0, SIDE], [RW - SIDE, SIDE]]) {
      g.fillStyle = lin(g, x0, 0, x0 + w, 0, x0 ? [C('khmer', 2), C('khmer', 4), C('khmer', 1)] : [C('khmer', 1), C('khmer', 4), C('khmer', 2)]); g.fillRect(x0, CAP, w, RH - CAP);
      for (let y = CAP; y < RH; y += 18) { g.fillStyle = C('khmer', 1); g.fillRect(x0, y, w, 1); if (q() < 0.4) { g.fillStyle = C('moss', 2); g.fillRect(x0 + 2, y - 3, w - 4, 3); } }
      g.fillStyle = lin(g, x0 ? x0 - 18 : w, 0, x0 ? x0 : w + 18, 0, x0 ? ['rgba(8,16,8,0)', 'rgba(8,16,8,0.45)'] : ['rgba(8,16,8,0.45)', 'rgba(8,16,8,0)']); g.fillRect(x0 ? x0 - 18 : w, WALL, 18, FRONT - WALL);
    }
    g.fillStyle = lin(g, 0, FRONT, 0, RH, [C('khmer', 4), C('khmer', 3), C('khmer', 1)]); g.fillRect(0, FRONT, RW, RH - FRONT);
    g.fillStyle = C('khmer', 6); g.fillRect(0, FRONT, RW, 1); for (let x = 6; x < RW; x += 16) { g.fillStyle = C('khmer', 2); g.fillRect(x, FRONT + 4, 10, 6); g.fillStyle = C('moss', 2); if (q() < 0.4) g.fillRect(x, FRONT + 9, 6, 2); }
    Room.stairs(g, 'khmer', 'gold');
  }
  function makeSpec(kind, seed, nDoors) {
    const q = mulberry(seed + 1700); const r = (a, b) => a + (b - a) * q();
    const doors = Room.doorsFor(kind, nDoors);
    const pools = []; if (kind === 'fight') { const n = q() < 0.5 ? 2 : 3; for (let i = 0; i < n; i++) pools.push({ x: Math.round(r(110, RW - 110)), y: Math.round(r(WALL + 70, FRONT - 50)), rx: Math.round(r(28, 44)), ry: Math.round(r(13, 19)) });
      pools.forEach(p => { if (Math.abs(p.x - RW / 2) < 110) p.x += p.x < RW / 2 ? -115 : 115; }); }
    const medals = kind === 'boss' ? [[RW / 2, 270, true]] : [];
    return { kind, seed, doors, pools, medals };
  }
  let statics = null;
  function build(kind = 'fight', seed = 77, nDoors = 2) {
    const spec = makeSpec(kind, seed, nDoors);
    const bg = Pix.canvas(RW, RH), g = bg.getContext('2d');
    paint(g, spec);
    Pix.process(bg, { pal: Pal.set('khmer', 'moss', 'bark', 'laterite', 'pond', 'pink', 'gold').concat(Pal.R.void, [[8, 12, 10], [18, 26, 20], [34, 42, 32]]), dither: 0.35, alpha: 1, pop: 0.18 });
    if (!statics) statics = { fire: Room.fireFrames(), figs: [figSprite(3), figSprite(8)], lion: singhaSprite(), lamp: lampSprite(), naga: nagaSprite(), camp: Room.campSprite() };
    const S = statics, props = [], lights = [];
    const lamp = (x, y) => { props.push({ x, y, img: S.lamp, ox: 11, oy: 38, fire: true, fireY: 28, shadow: 8 }); lights.push({ x, y: y - 32, r: 140, c: [255, 170, 80], a: 1, flick: true }); };
    const fig = (x, y, k) => props.push({ x, y, img: S.figs[k], ox: 35, oy: 126, shadow: 18 });
    if (spec.doors.length === 1 && kind !== 'boss') props.push({ x: RW / 2 - 96, y: WALL + 20, img: S.lion, ox: 22, oy: 62, shadow: 16 }, { x: RW / 2 + 96, y: WALL + 20, img: Pix.flip(S.lion), ox: 22, oy: 62, shadow: 16 });
    fig(40, WALL + 26, 0); fig(RW - 40, WALL + 26, 1); fig(36, FRONT - 2, 1); fig(RW - 36, FRONT - 2, 0);
    props.push({ x: RW / 2 - 55, y: FRONT - 4, img: S.naga, ox: 26, oy: 56, shadow: 12 }, { x: RW / 2 + 55, y: FRONT - 4, img: Pix.flip(S.naga), ox: 26, oy: 56, shadow: 12 });
    if (kind === 'boss') { lamp(124, WALL + 34); lamp(RW - 124, WALL + 34); lamp(112, FRONT - 34); lamp(RW - 112, FRONT - 34); }
    else if (spec.doors.length === 2) { lamp(RW / 2 - 64, WALL + 28); lamp(RW / 2 + 64, WALL + 28); lamp(150, 358); lamp(RW - 150, 358); }
    else if (spec.doors.length === 3) { lamp(RW / 2 - 102, WALL + 28); lamp(RW / 2 + 102, WALL + 28); lamp(150, 358); lamp(RW - 150, 358); }
    else { lamp(RW / 2 - 140, WALL + 28); lamp(RW / 2 + 140, WALL + 28); lamp(150, 358); lamp(RW - 150, 358); }
    if (kind === 'camp') { props.push({ x: RW / 2, y: 290, img: S.camp, ox: 30, oy: 20, fire: 'camp', shadow: 22 }); lights.push({ x: RW / 2, y: 280, r: 210, c: [255, 150, 70], a: 1, flick: true }); }
    // claros de luz que atraviesan la selva
    for (const [x, y] of [[180, 200], [480, 300], [300, 340]]) lights.push({ x, y, r: 110, c: [230, 255, 190], a: 0.16 });
    for (const D of spec.doors) lights.push({ x: D.x, y: WALL - 20, r: 90, c: [255, 190, 110], a: 0.26 });
    return { id: 'angkor', kind, name: 'Angkor', n: 3, RW, RH, bg, props, lights, pools: spec.pools, fire: S.fire, doors: spec.doors.map(d => Object.assign({ open: kind === 'camp', reward: null }, d)),
      bounds: [SIDE + 14, RW - SIDE - 14, WALL + 14, FRONT - 6], ambient: kind === 'boss' ? [130, 140, 128] : [146, 156, 136], sun: true,
      grade: { tint: [200, 255, 170], amt: 0.06, vig: 0.66 }, spawn: { x: RW / 2, y: WALL + 10 } };
  }
  return { build };
})();
