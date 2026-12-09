/* =========================================================================
   PISO 1 · BABILONIA — la sala pintada en pixel art.
   Muro del fondo de ladrillo vidriado azul cobalto con leones dorados y
   rosetas (como la puerta de Ishtar), puerta en arco, jardines colgantes,
   suelo de losas de caliza con la vía procesional, estanques, palmeras,
   lamassus y braseros. El fondo se pinta una sola vez al entrar.
   ========================================================================= */
const Room = (() => {
  const RW = 672, RH = 416, CAP = 18, WALL = 118, FRONT = 398, SIDE = 22;
  const C = (n, i) => Pal.c(n, i);
  Object.assign(Pal.R, {
    lime: Col.ramp('#cdb68a', 6, { lo: 0.13, hi: 0.93, shift: 16 }),
    glaze: Col.ramp('#2457c4', 6, { lo: 0.07, hi: 0.78 }),
    leaf: Col.ramp('#4f8f3a', 5, { lo: 0.1, hi: 0.7 }),
    flower: Col.ramp('#e690b6', 3, { lo: 0.55, hi: 0.9 }),
    water: Col.ramp('#2a96a6', 5, { lo: 0.12, hi: 0.78 }),
    stone: Col.ramp('#6e6556', 6, { lo: 0.06, hi: 0.62 }),
    terra: Col.ramp('#b0623c', 5, { lo: 0.12, hi: 0.7 }),
    void: [[10, 8, 16], [18, 14, 26]]
  });
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; };

  /* ---------- piezas horneadas ---------- */
  function lionSprite() {
    return Pix.bake(46, 26, g => {
      g.translate(2, 2);
      const body = lin(g, 0, 0, 0, 22, [C('gold', 5), C('gold', 4), C('gold', 2)]);
      g.fillStyle = body;
      g.beginPath(); g.moveTo(6, 9); g.quadraticCurveTo(10, 4, 22, 5); g.quadraticCurveTo(30, 4, 33, 8); g.lineTo(33, 15); g.quadraticCurveTo(20, 17, 7, 15); g.closePath(); g.fill();
      for (const [x, y] of [[8, 14], [13, 14], [27, 14], [31, 14]]) { g.fillRect(x, y, 3, 7); g.fillRect(x - 0.5, y + 6, 4, 1.5); }
      g.beginPath(); g.moveTo(6, 10); g.quadraticCurveTo(0, 8, 1, 2); g.lineTo(3, 2); g.quadraticCurveTo(3, 7, 7, 8); g.fill();
      g.fillStyle = C('gold', 3); g.beginPath(); g.ellipse(35, 9, 7.5, 7.5, 0, 0, TAU); g.fill();
      g.fillStyle = C('gold', 5); g.beginPath(); g.ellipse(37.5, 9, 4.5, 4.2, 0, 0, TAU); g.fill();
      g.fillStyle = C('gold', 2); g.fillRect(40, 10, 3, 2);
      g.strokeStyle = C('gold', 1); g.lineWidth = 1; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(35, 9, 5 + i * 1.3, 1.6, 4.6); g.stroke(); }
    }, { pal: Pal.set('gold'), dither: 0, outline: 'dark', outCol: [8, 18, 60], rim: 0.25, post: g => { Pix.px(g, 41, 9, [40, 20, 10]); } });
  }
  function rosetteBand(g, y, x0, x1) {
    g.fillStyle = C('glaze', 0); g.fillRect(x0, y - 5, x1 - x0, 10);
    g.fillStyle = C('gold', 4); g.fillRect(x0, y - 5, x1 - x0, 1); g.fillRect(x0, y + 4, x1 - x0, 1);
    for (let x = x0 + 7; x < x1 - 3; x += 14) {
      g.fillStyle = C('bone', 4); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; g.fillRect(Math.round(x + Math.cos(a) * 2.6), Math.round(y + Math.sin(a) * 2.6), 1, 1); }
      g.fillStyle = C('gold', 4); g.fillRect(x - 1, y - 1, 2, 2);
    }
  }
  function lamassuSprite() {
    return Pix.bake(64, 84, g => {
      g.translate(32, 80);
      g.fillStyle = C('lime', 1); g.fillRect(-28, -10, 56, 10); g.fillStyle = C('lime', 3); g.fillRect(-28, -10, 56, 2);
      // cuerpo de toro alado
      const st = lin(g, 0, -62, 0, -10, [C('lime', 4), C('lime', 3), C('lime', 2)]);
      g.fillStyle = st; g.beginPath(); g.moveTo(-22, -10); g.lineTo(-22, -40); g.quadraticCurveTo(-14, -48, 8, -46); g.lineTo(18, -46); g.lineTo(20, -10); g.closePath(); g.fill();
      g.fillStyle = C('lime', 2); for (const x of [-20, -13, 10, 15]) g.fillRect(x, -26, 5, 16);
      // ala con plumas
      g.fillStyle = C('lime', 4); g.beginPath(); g.moveTo(-22, -40); g.quadraticCurveTo(-24, -70, 4, -74); g.lineTo(10, -46); g.closePath(); g.fill();
      g.strokeStyle = C('lime', 2); g.lineWidth = 1; for (let r = 0; r < 5; r++) { g.beginPath(); g.moveTo(-20 + r, -44 - r * 5.5); g.lineTo(6 - r, -46 - r * 5.5); g.stroke(); }
      // cabeza humana con barba y corona
      g.fillStyle = C('lime', 4); g.beginPath(); g.ellipse(16, -56, 7, 8, 0, 0, TAU); g.fill();
      g.fillStyle = C('stone', 3); g.beginPath(); g.moveTo(10, -52); g.lineTo(22, -52); g.lineTo(20, -40); g.lineTo(12, -40); g.closePath(); g.fill();
      g.strokeStyle = C('stone', 1); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(12 + i * 2.5, -51); g.lineTo(12.5 + i * 2.5, -41); g.stroke(); }
      g.fillStyle = C('gold', 4); g.fillRect(9, -70, 14, 9); g.fillStyle = C('gold', 2); g.fillRect(9, -64, 14, 1); g.fillRect(9, -67, 14, 1);
      g.fillStyle = C('stone', 0); g.fillRect(18, -58, 2, 1);
    }, { pal: Pal.set('lime', 'stone', 'gold'), dither: 0.3, outline: true, rim: 0.2 });
  }
  function palmSprite(seed) {
    const q = mulberry(seed);
    return Pix.bake(96, 120, g => {
      g.translate(48, 116);
      // macetero de terracota
      g.fillStyle = lin(g, -14, -18, 14, 0, [C('terra', 3), C('terra', 2), C('terra', 1)]); g.beginPath(); g.moveTo(-14, -18); g.lineTo(14, -18); g.lineTo(11, 0); g.lineTo(-11, 0); g.closePath(); g.fill();
      g.fillStyle = C('terra', 4); g.fillRect(-15, -20, 30, 3); g.fillStyle = C('glaze', 2); g.fillRect(-12, -12, 24, 3); g.fillStyle = C('gold', 4); for (let x = -10; x < 11; x += 5) g.fillRect(x, -11, 2, 1);
      // tronco
      for (let i = 0; i < 12; i++) { const y = -20 - i * 6.2, x = Math.sin(i * 0.28) * 3; g.fillStyle = i % 2 ? C('wood', 2) : C('wood', 3); g.beginPath(); g.ellipse(x, y, 4.6 - i * 0.12, 3.6, 0, 0, TAU); g.fill(); g.fillStyle = C('wood', 1); g.fillRect(x - 4, y + 1, 8, 1); }
      const cx = Math.sin(11 * 0.28) * 3, cy = -92;
      for (let i = 0; i < 9; i++) {
        const a = -PI / 2 + (i / 8 - 0.5) * 3.4 + (q() - 0.5) * 0.2, len = 30 + q() * 10, droop = 14 + q() * 6;
        g.save(); g.translate(cx, cy); g.rotate(a + PI / 2);
        g.lineCap = 'round';
        for (let k = 1; k <= 14; k++) { const t = k / 14, x = len * t, y = droop * t * t, L = (1 - t) * 8 + 3;
          for (const sd of [-1, 1]) { g.strokeStyle = C('leaf', sd < 0 ? (k % 2 ? 4 : 3) : (k % 2 ? 2 : 1)); g.lineWidth = 1.6;
            g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y + sd * L * 0.55 + L * 0.5); g.stroke(); } }
        g.strokeStyle = C('leaf', 1); g.lineWidth = 1.3; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(len * 0.5, droop * 0.2, len, droop); g.stroke();
        g.restore();
      }
      g.fillStyle = C('gold', 3); for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(cx + q() * 8 - 4, cy + 3 + q() * 5, 2, 0, TAU); g.fill(); }
    }, { pal: Pal.set('terra', 'wood', 'leaf', 'glaze', 'gold'), dither: 0.3, outline: true, rim: 0.25 });
  }
  function brazierSprite() {
    return Pix.bake(28, 34, g => {
      g.translate(14, 32);
      g.strokeStyle = C('bronze', 1); g.lineWidth = 2; for (const x of [-7, 0, 7]) { g.beginPath(); g.moveTo(x * 0.4, -16); g.lineTo(x, 0); g.stroke(); }
      g.fillStyle = lin(g, -11, 0, 11, 0, [C('bronze', 1), C('gold', 4), C('bronze', 2), C('bronze', 1)]);
      g.beginPath(); g.moveTo(-11, -22); g.lineTo(11, -22); g.quadraticCurveTo(9, -14, 0, -13); g.quadraticCurveTo(-9, -14, -11, -22); g.closePath(); g.fill();
      g.fillStyle = C('red', 0); g.fillRect(-10, -24, 20, 3); g.fillStyle = C('red', 3); g.fillRect(-7, -24, 14, 1);
    }, { pal: Pal.set('bronze', 'gold', 'red'), dither: 0.2, outline: true, rim: 0.3 });
  }
  /* fuego en pixel art: 6 cuadros */
  function fireFrames() {
    const out = [];
    for (let f = 0; f < 6; f++) out.push(Pix.bake(18, 26, g => {
      g.translate(9, 25);
      for (let i = 0; i < 4; i++) { const ph = f / 6 * TAU + i * 1.7, h = 13 + Math.sin(ph) * 3 + (3 - i) * 2.2, w = 6 - i * 1.1, ox = Math.sin(ph * 1.3 + i) * 1.5;
        g.fillStyle = ['#c0301a', '#f06a1a', '#ffb53a', '#fff2b0'][i];
        g.beginPath(); g.moveTo(ox - w, 0); g.quadraticCurveTo(ox - w * 0.8, -h * 0.55, ox + Math.sin(ph) * 2, -h); g.quadraticCurveTo(ox + w * 0.8, -h * 0.55, ox + w, 0); g.closePath(); g.fill(); }
    }, { pal: [[150, 30, 20], [192, 48, 26], [240, 106, 26], [255, 181, 58], [255, 242, 176], [255, 255, 230]], dither: 0, outline: false }));
    return out;
  }

  /* ---------- el fondo ---------- */
  function paint(g, spec) {
    rnd = mulberry(spec.seed || 77);
    g.fillStyle = Col.str(Pal.R.void[0]); g.fillRect(0, 0, RW, RH);
    // remate del muro visto desde arriba
    g.fillStyle = lin(g, 0, 0, 0, CAP, [C('stone', 2), C('stone', 3), C('stone', 2)]); g.fillRect(0, 0, RW, CAP);
    for (let x = 0; x < RW; x += 24) { g.fillStyle = C('stone', 1); g.fillRect(x, 0, 1, CAP); }
    g.fillStyle = C('gold', 3); g.fillRect(0, CAP - 2, RW, 1); g.fillStyle = C('stone', 4); g.fillRect(0, 0, RW, 1);
    // muro de ladrillo vidriado
    for (let y = CAP, row = 0; y < WALL; y += 6, row++) for (let x = -(row % 2) * 6; x < RW; x += 12) {
      const v = rnd(); g.fillStyle = C('glaze', v < 0.15 ? 1 : v < 0.75 ? 2 : 3); g.fillRect(x + 1, y + 1, 11, 5);
      if (rnd() < 0.3) { g.fillStyle = C('glaze', 4); g.fillRect(x + 2 + ri(0, 6), y + 1, ri(2, 4), 1); }
      g.fillStyle = C('glaze', 0); g.fillRect(x, y, 12, 1); g.fillRect(x, y, 1, 6);
    }
    // sombra del remate sobre el muro y luz baja
    g.fillStyle = lin(g, 0, CAP, 0, CAP + 14, ['rgba(5,6,24,0.55)', 'rgba(5,6,24,0)']); g.fillRect(0, CAP, RW, 14);
    rosetteBand(g, CAP + 10, 0, RW); rosetteBand(g, WALL - 22, 0, RW);
    // friso de leones
    const lion = lionSprite(), lionL = Pix.flip(lion), gx = RW / 2;
    void gx; for (let x = 18; x < RW - 40; x += 60) { const d0 = spec.doors.find(d => Math.abs(x + 23 - d.x) < d.w + 40); if (d0) continue; const near = spec.doors.reduce((b, d) => Math.abs(d.x - x) < Math.abs(b.x - x) ? d : b, spec.doors[0]); g.drawImage(x + 23 < near.x ? lion : lionL, x, CAP + 26); }
    // zócalo de caliza
    g.fillStyle = C('lime', 2); g.fillRect(0, WALL - 12, RW, 12); g.fillStyle = C('lime', 4); g.fillRect(0, WALL - 12, RW, 2); g.fillStyle = C('lime', 1); g.fillRect(0, WALL - 2, RW, 2);
    for (let x = 0; x < RW; x += 30) { g.fillStyle = C('lime', 1); g.fillRect(x, WALL - 10, 1, 8); }
    // las puertas en arco
    for (const D of spec.doors) { const ax = D.x, aw = D.w, top = CAP + 16 + (54 - aw) * 0.9;
    g.fillStyle = C('gold', 3); g.beginPath(); g.moveTo(ax - aw - 8, WALL); g.lineTo(ax - aw - 8, top + aw); g.arc(ax, top + aw, aw + 8, PI, 0); g.lineTo(ax + aw + 8, WALL); g.closePath(); g.fill();
    g.fillStyle = C('glaze', 3); g.beginPath(); g.moveTo(ax - aw - 4, WALL); g.lineTo(ax - aw - 4, top + aw); g.arc(ax, top + aw, aw + 4, PI, 0); g.lineTo(ax + aw + 4, WALL); g.closePath(); g.fill();
    for (let a = PI; a <= TAU + 0.01; a += PI / 12) { g.fillStyle = C('bone', 4); g.fillRect(Math.round(ax + Math.cos(a) * (aw + 6)), Math.round(top + aw + Math.sin(a) * (aw + 6)), 2, 2); }
    g.fillStyle = lin(g, 0, top, 0, WALL, ['#07060e', '#140f22', '#2a1c2e']); g.beginPath(); g.moveTo(ax - aw, WALL); g.lineTo(ax - aw, top + aw); g.arc(ax, top + aw, aw, PI, 0); g.lineTo(ax + aw, WALL); g.closePath(); g.fill();
    // escalones que suben al fondo de la puerta (profundidad)
    for (let i = 0; i < 5; i++) { const y = WALL - 4 - i * 7, w = aw - 6 - i * 6; g.fillStyle = Col.str(Col.mix(Pal.R.lime[1], [14, 10, 24], 0.35 + i * 0.13)); g.fillRect(ax - w, y, w * 2, 4); g.fillStyle = Col.str(Col.mix(Pal.R.lime[3], [14, 10, 24], 0.35 + i * 0.13)); g.fillRect(ax - w, y, w * 2, 1); } }
    // jardines colgantes
    for (const vx of [40, 120, 196, 476, 552, 632]) {
      const len = ri(34, 60);
      for (let i = 0; i < len * 1.6; i++) { const t = rnd(), y = CAP - 4 + t * len, x = vx + (rnd() - 0.5) * (16 - t * 8);
        g.fillStyle = C('leaf', ri(1, 4)); g.fillRect(Math.round(x), Math.round(y), ri(2, 4), ri(2, 3)); }
      for (let i = 0; i < 7; i++) { g.fillStyle = C('flower', ri(0, 2)); g.fillRect(Math.round(vx + (rnd() - 0.5) * 14), Math.round(CAP + rnd() * len * 0.8), 2, 2); }
    }
    // suelo de losas de caliza (cuadradas, vistas en tres cuartos)
    g.fillStyle = C('lime', 3); g.fillRect(SIDE, WALL, RW - SIDE * 2, FRONT - WALL);
    for (let i = 0; i < 26; i++) { const x = rr(SIDE, RW - SIDE), y = rr(WALL, FRONT), r = rr(20, 60); const gr = g.createRadialGradient(x, y, 0, x, y, r); const dark = rnd() < 0.6;
      gr.addColorStop(0, dark ? 'rgba(120,88,52,0.16)' : 'rgba(255,248,226,0.18)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    for (let y = WALL; y < FRONT; y += 20) for (let x = SIDE; x < RW - SIDE; x += 32) {
      const v = rnd(); if (v < 0.12) { g.fillStyle = C('lime', 2); g.globalAlpha = 0.35; g.fillRect(x + 1, y + 1, 31, 19); g.globalAlpha = 1; } else if (v > 0.9) { g.fillStyle = C('lime', 4); g.globalAlpha = 0.5; g.fillRect(x + 1, y + 1, 31, 19); g.globalAlpha = 1; }
      g.fillStyle = C('lime', 4); g.fillRect(x + 1, y + 1, 30, 1);
      g.fillStyle = C('lime', 2); g.fillRect(x, y + 19, 32, 1); g.fillRect(x, y, 1, 20);
      g.fillStyle = C('lime', 1); g.fillRect(x, y + 19, 1, 1);
      for (let k = 0; k < 4; k++) { g.fillStyle = C('lime', rnd() < 0.5 ? 2 : 4); g.fillRect(x + ri(3, 28), y + ri(3, 16), 1, 1); }
      if (rnd() < 0.14) { g.fillStyle = C('lime', 2); let cx = x + ri(4, 26), cy = y + ri(3, 10); for (let k = 0; k < 7; k++) { g.fillRect(cx, cy, 1, 1); cx += ri(-1, 1); cy += 1; } }
    }
    // cenefa de ladrillo vidriado al pie de los muros
    const band = (x, y, w, h) => { g.fillStyle = C('glaze', 1); g.fillRect(x, y, w, h); g.fillStyle = C('glaze', 3); g.fillRect(x, y, w, 1);
      for (let i = 0; i < (w > h ? w : h); i += 10) { const px = w > h ? x + i + 4 : x + Math.floor(w / 2) - 1, py = w > h ? y + Math.floor(h / 2) - 1 : y + i + 4; g.fillStyle = C('gold', 4); g.fillRect(px, py, 2, 2); g.fillStyle = C('gold', 6); g.fillRect(px, py, 1, 1); } };
    band(SIDE, WALL, RW - SIDE * 2, 7); band(SIDE, WALL, 6, FRONT - WALL); band(RW - SIDE - 6, WALL, 6, FRONT - WALL); band(SIDE, FRONT - 6, RW - SIDE * 2, 6);
    // losas rotas con tierra y cascajo
    for (let i = 0; i < 9; i++) { const x = rr(SIDE + 30, RW - SIDE - 30), y = rr(WALL + 30, FRONT - 20); if (Math.abs(x - RW / 2) < 70) continue;
      g.fillStyle = C('terra', 0); g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) g.lineTo(x + Math.cos(k) * rr(4, 9), y + Math.sin(k) * rr(2, 5)); g.closePath(); g.fill();
      for (let k = 0; k < 5; k++) { g.fillStyle = C('lime', ri(1, 3)); g.fillRect(Math.round(x + rr(-7, 7)), Math.round(y + rr(-3, 4)), ri(1, 2), 1); } }
    // piedritas
    for (let i = 0; i < 70; i++) { const x = Math.round(rr(SIDE + 8, RW - SIDE - 8)), y = Math.round(rr(WALL + 10, FRONT - 8)); g.fillStyle = C('lime', 1); g.fillRect(x, y + 1, 2, 1); g.fillStyle = C('lime', 5); g.fillRect(x, y, 1, 1); }
    // pétalos y hojas caídas cerca de las enredaderas, palmeras y estanques
    for (const [cx, cy, n] of [[48, WALL + 20, 30], [RW - 48, WALL + 20, 30], [44, FRONT - 20, 24], [RW - 44, FRONT - 20, 24]].concat(spec.pools.map(p => [p.x, p.y, 24]))) for (let i = 0; i < n; i++) {
      const x = Math.round(cx + rr(-38, 38)), y = Math.round(cy + rr(-14, 16)); if (y < WALL + 2 || y > FRONT - 2) continue; g.fillStyle = rnd() < 0.55 ? C('flower', ri(0, 2)) : C('leaf', ri(2, 4)); g.fillRect(x, y, rnd() < 0.5 ? 2 : 1, 1); }
    // polvo acumulado al pie del muro
    for (let x = SIDE; x < RW - SIDE; x += 2) if (rnd() < 0.5) { g.fillStyle = C('lime', 4); g.fillRect(x, WALL + 7 + ri(0, 2), 2, 1); }
    // vía procesional (centro) con bordes de lapislázuli
    const pw = 52;
    for (let y = WALL; y < FRONT; y += 12) for (let x = gx - pw; x < gx + pw; x += 26) { g.fillStyle = C('lime', rnd() < 0.7 ? 4 : 3); g.fillRect(x + 1, y + 1, 25, 11); g.fillStyle = C('lime', 2); g.fillRect(x, y + 11, 26, 1); g.fillRect(x, y, 1, 12); }
    for (const sx of [gx - pw - 7, gx + pw]) { g.fillStyle = C('glaze', 2); g.fillRect(sx, WALL, 7, FRONT - WALL); g.fillStyle = C('glaze', 4); g.fillRect(sx, WALL, 1, FRONT - WALL);
      for (let y = WALL + 5; y < FRONT; y += 10) { g.fillStyle = C('gold', 4); g.fillRect(sx + 2, y, 3, 3); g.fillStyle = C('gold', 6); g.fillRect(sx + 2, y, 1, 1); } }
    // medallones de mosaico (estrella de ocho puntas en lapislázuli y oro)
    for (const [mx, my, big] of spec.medals) { if (!big && Math.abs(mx - gx) < 80) continue; if (big) { g.save(); g.translate(mx, my); g.scale(2.6, 2.6); g.translate(-mx, -my); }
      g.fillStyle = C('lime', 1); g.beginPath(); g.ellipse(mx, my + 1, 17, 10, 0, 0, TAU); g.fill();
      g.fillStyle = C('glaze', 2); g.beginPath(); g.ellipse(mx, my, 16, 9.5, 0, 0, TAU); g.fill();
      g.fillStyle = C('gold', 4); g.beginPath(); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, r = k % 2 ? 6 : 13; g.lineTo(mx + Math.cos(a) * r, my + Math.sin(a) * r * 0.58); } g.closePath(); g.fill();
      g.fillStyle = C('glaze', 1); g.beginPath(); g.ellipse(mx, my, 4.5, 2.7, 0, 0, TAU); g.fill(); g.fillStyle = C('gold', 6); g.fillRect(mx - 1, my - 1, 2, 1);
      g.strokeStyle = C('gold', 3); g.lineWidth = 1; g.beginPath(); g.ellipse(mx, my, 16, 9.5, 0, 0, TAU); g.stroke(); if (big) g.restore(); }
    // estanques (en la regla del piso, el agua conduce el rayo)
    for (const p of spec.pools) {
      g.fillStyle = C('lime', 1); g.beginPath(); g.ellipse(p.x, p.y + 2, p.rx + 5, p.ry + 4, 0, 0, TAU); g.fill();
      g.fillStyle = C('lime', 4); g.beginPath(); g.ellipse(p.x, p.y, p.rx + 5, p.ry + 4, 0, 0, TAU); g.fill();
      g.fillStyle = C('glaze', 1); g.beginPath(); g.ellipse(p.x, p.y + 1, p.rx, p.ry, 0, 0, TAU); g.fill();
      g.fillStyle = lin(g, 0, p.y - p.ry, 0, p.y + p.ry, [C('water', 1), C('water', 2), C('water', 3)]); g.beginPath(); g.ellipse(p.x, p.y + 2, p.rx - 1, p.ry - 1.5, 0, 0, TAU); g.fill();
      g.fillStyle = C('water', 0); g.beginPath(); g.ellipse(p.x, p.y - p.ry + 3, p.rx - 3, 2, 0, 0, TAU); g.fill();
      for (let k = 0; k < 4; k++) { g.fillStyle = C('leaf', 3); g.beginPath(); g.ellipse(p.x + (rnd() - 0.5) * p.rx, p.y + (rnd() - 0.2) * p.ry * 0.7, 3, 1.6, 0, 0, TAU); g.fill(); g.fillStyle = C('flower', 1); g.fillRect(Math.round(p.x + (rnd() - 0.5) * p.rx), Math.round(p.y + (rnd() - 0.2) * p.ry * 0.6), 2, 1); }
    }
    // sombra al pie del muro
    g.fillStyle = lin(g, 0, WALL, 0, WALL + 26, ['rgba(40,20,10,0.5)', 'rgba(40,20,10,0)']); g.fillRect(0, WALL, RW, 26);
    // muros laterales y parapeto de adelante (vistos desde arriba)
    for (const [x0, w] of [[0, SIDE], [RW - SIDE, SIDE]]) {
      g.fillStyle = lin(g, x0, 0, x0 + w, 0, x0 ? [C('stone', 2), C('stone', 3), C('stone', 1)] : [C('stone', 1), C('stone', 3), C('stone', 2)]); g.fillRect(x0, CAP, w, RH - CAP);
      for (let y = CAP; y < RH; y += 20) { g.fillStyle = C('stone', 1); g.fillRect(x0, y, w, 1); }
      g.fillStyle = C('gold', 3); g.fillRect(x0 ? x0 : x0 + w - 1, CAP, 1, RH - CAP);
      g.fillStyle = lin(g, x0 ? x0 - 16 : w, 0, x0 ? x0 : w + 16, 0, x0 ? ['rgba(40,20,10,0)', 'rgba(40,20,10,0.4)'] : ['rgba(40,20,10,0.4)', 'rgba(40,20,10,0)']); g.fillRect(x0 ? x0 - 16 : w, WALL, 16, FRONT - WALL);
    }
    g.fillStyle = lin(g, 0, FRONT, 0, RH, [C('stone', 3), C('stone', 2), C('stone', 1)]); g.fillRect(0, FRONT, RW, RH - FRONT);
    g.fillStyle = C('gold', 3); g.fillRect(0, FRONT, RW, 1); g.fillStyle = C('stone', 4); g.fillRect(0, FRONT + 1, RW, 1);
    for (let x = 12; x < RW; x += 24) { g.fillStyle = C('stone', 1); g.fillRect(x, FRONT + 2, 1, RH - FRONT); }
    stairs(g, 'lime', 'gold');
  }
  /* puertas del muro del fondo: 1, 2 o 3 (las salas del mapa del piso tienen tantas como caminos salen de ellas) */
  function doorsFor(kind, n) {
    if (kind === 'boss' || n <= 1) return [{ x: RW / 2, w: 54 }];
    if (n === 2) return [{ x: RW / 2 - 150, w: 40 }, { x: RW / 2 + 150, w: 40 }];
    return [{ x: RW / 2 - 204, w: 34 }, { x: RW / 2, w: 34 }, { x: RW / 2 + 204, w: 34 }];
  }
  /* la escalera de entrada en el parapeto de adelante: por ahí suben los héroes al llegar a cada sala */
  function stairs(g, ramp, trim) {
    const R = Pal.R[ramp], top = R.length - 1, x0 = RW / 2 - 30, w = 60, dark = [7, 6, 12];
    g.fillStyle = '#07060c'; g.fillRect(x0, FRONT - 1, w, RH - FRONT + 1);
    for (let i = 0; i < 4; i++) { const y = FRONT + 1 + Math.round(i * 4.4), k = 0.12 + i * 0.22, ins = i;
      g.fillStyle = Col.str(Col.mix(R[Math.min(top, 3)], dark, k)); g.fillRect(x0 + 2 + ins, y, w - 4 - ins * 2, 4);
      g.fillStyle = Col.str(Col.mix(R[top], dark, k)); g.fillRect(x0 + 2 + ins, y, w - 4 - ins * 2, 1);
      g.fillStyle = Col.str(Col.mix(R[0], dark, k)); g.fillRect(x0 + 2 + ins, y + 3, w - 4 - ins * 2, 1); }
    for (const px of [x0 - 7, x0 + w + 1]) { g.fillStyle = Col.str(R[1]); g.fillRect(px, FRONT - 10, 6, RH - FRONT + 10); g.fillStyle = Col.str(R[Math.min(top, 3)]); g.fillRect(px + 1, FRONT - 10, 4, RH - FRONT + 10);
      g.fillStyle = Col.str(R[top]); g.fillRect(px - 1, FRONT - 13, 8, 4); g.fillStyle = C(trim, 4); g.fillRect(px - 1, FRONT - 13, 8, 1); g.fillStyle = Col.str(R[0]); g.fillRect(px - 1, FRONT - 9, 8, 1); }
  }
  /* una sala: 'camp' (campamento), 'fight' (combate), 'hall' (sala sin criaturas: mercader, santuario…) o 'boss' (el jefe) */
  function makeSpec(kind, seed, nDoors) {
    const q = mulberry(seed); const r = (a, b) => a + (b - a) * q();
    const doors = doorsFor(kind, nDoors);
    const pools = []; if (kind === 'fight') { const n = q() < 0.5 ? 2 : 3; for (let i = 0; i < n; i++) pools.push({ x: Math.round(r(110, RW - 110)), y: Math.round(r(WALL + 70, FRONT - 50)), rx: Math.round(r(30, 46)), ry: Math.round(r(14, 20)) });
      pools.forEach(p => { if (Math.abs(p.x - RW / 2) < 100) p.x += p.x < RW / 2 ? -110 : 110; }); }
    const medals = kind === 'boss' ? [[RW / 2, 270, true]] : [0, 1, 2, 3].map(() => [Math.round(r(100, RW - 100)), Math.round(r(WALL + 40, FRONT - 40))]).filter(m => !pools.some(p => Math.hypot(m[0] - p.x, (m[1] - p.y) * 2) < p.rx + 26));
    return { kind, seed, doors, pools, medals };
  }
  let fire = null, statics = null;
  function build(kind = 'fight', seed = 77, nDoors = 2, world, opt) {
    if (world === 'egipto' && typeof Egipto !== 'undefined') return Egipto.build(kind, seed, nDoors);
    if (world === 'angkor' && typeof Angkor !== 'undefined') return Angkor.build(kind, seed, nDoors);
    if (world === 'andes' && typeof Andes !== 'undefined') return Andes.build(kind, seed, nDoors, opt);
    if (world === 'norte' && typeof Norte !== 'undefined') return Norte.build(kind, seed, nDoors, opt);
    if (world === 'persia' && typeof Persia !== 'undefined') return Persia.build(kind, seed, nDoors);
    if (world === 'cima' && typeof Cima !== 'undefined') return Cima.build(kind, seed, nDoors);
    const spec = makeSpec(kind, seed, nDoors);
    const bg = Pix.canvas(RW, RH), g = bg.getContext('2d');
    paint(g, spec);
    Pix.process(bg, { pal: Pal.set('lime', 'glaze', 'gold', 'leaf', 'flower', 'water', 'stone', 'terra', 'bone').concat(Pal.R.void, [[7, 6, 14], [20, 15, 34], [42, 28, 46]]), dither: 0.35, alpha: 1, pop: 0.18 });
    if (!statics) statics = { fire: fireFrames(), lam: lamassuSprite(), palms: [palmSprite(3), palmSprite(9)], br: brazierSprite(), camp: campSprite() };
    fire = statics.fire;
    const S = statics, props = [], lights = [];
    const brazier = (x, y) => { props.push({ x, y, img: S.br, ox: 14, oy: 32, fire: true, shadow: 10 }); lights.push({ x, y: y - 26, r: 140, c: [255, 156, 64], a: 1, flick: true }); };
    const palmAt = (x, y, k) => props.push({ x, y, img: S.palms[k], ox: 48, oy: 116, shadow: 16 });
    if (spec.doors.length === 1 && kind !== 'boss') props.push({ x: RW / 2 - 92, y: WALL + 18, img: S.lam, ox: 32, oy: 80, shadow: 28 }, { x: RW / 2 + 92, y: WALL + 18, img: Pix.flip(S.lam), ox: 32, oy: 80, shadow: 28 });
    palmAt(48, WALL + 30, 0); palmAt(RW - 48, WALL + 30, 1); palmAt(44, FRONT - 6, 1); palmAt(RW - 44, FRONT - 6, 0);
    if (kind === 'boss') { brazier(120, WALL + 30); brazier(RW - 120, WALL + 30); brazier(110, FRONT - 30); brazier(RW - 110, FRONT - 30); }
    else if (spec.doors.length === 2) { brazier(RW / 2 - 60, WALL + 26); brazier(RW / 2 + 60, WALL + 26); brazier(150, 360); brazier(RW - 150, 360); }
    else if (spec.doors.length === 3) { brazier(RW / 2 - 102, WALL + 26); brazier(RW / 2 + 102, WALL + 26); brazier(150, 360); brazier(RW - 150, 360); }
    else { brazier(RW / 2 - 132, WALL + 26); brazier(RW / 2 + 132, WALL + 26); brazier(150, 360); brazier(RW - 150, 360); }
    if (kind === 'camp') { props.push({ x: RW / 2, y: 290, img: S.camp, ox: 30, oy: 20, fire: 'camp', shadow: 22 }); lights.push({ x: RW / 2, y: 280, r: 210, c: [255, 150, 70], a: 1, flick: true }); }
    lights.push({ x: RW / 2, y: WALL + 120, r: 300, c: [255, 236, 200], a: 0.28 });
    for (const D of spec.doors) lights.push({ x: D.x, y: WALL - 20, r: 90, c: [255, 120, 80], a: 0.3 });
    return { id: 'babilonia', kind, name: 'Babilonia', n: 1, RW, RH, bg, props, lights, pools: spec.pools, fire, doors: spec.doors.map(d => Object.assign({ open: kind === 'camp', reward: null }, d)),
      bounds: [SIDE + 14, RW - SIDE - 14, WALL + 14, FRONT - 6], ambient: kind === 'boss' ? [170, 140, 140] : [188, 160, 146], sun: true,
      grade: { tint: [255, 196, 120], amt: 0.06, vig: 0.62 }, spawn: { x: RW / 2, y: WALL + 10 } };
  }
  /* fogata del campamento: piedras y leña (el fuego se dibuja encima) */
  function campSprite() {
    return Pix.bake(60, 30, g => { g.translate(30, 20);
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.fillStyle = C('stone', 2 + (i % 2)); g.beginPath(); g.ellipse(Math.cos(a) * 15, Math.sin(a) * 6, 5, 3.4, 0, 0, TAU); g.fill(); }
      g.fillStyle = C('wood', 1); g.save(); g.rotate(0.3); g.fillRect(-12, -2, 24, 4); g.restore(); g.save(); g.rotate(-0.35); g.fillRect(-11, -2, 22, 4); g.restore();
      g.fillStyle = C('terra', 0); g.beginPath(); g.ellipse(0, 0, 8, 3, 0, 0, TAU); g.fill();
      for (const [x, y, w] of [[-26, 4, 14], [14, 6, 14]]) { g.fillStyle = C('terra', 2); g.fillRect(x, y, w, 5); g.fillStyle = C('linen', 3); g.fillRect(x, y, w, 2); } },
      { pal: Pal.set('stone', 'wood', 'terra', 'linen'), dither: 0.2, outline: true, rim: 0.25 });
  }
  return { build, RW, RH, WALL, FRONT, doorsFor, stairs, fireFrames: () => (statics ? statics.fire : fireFrames()), campSprite };
})();
