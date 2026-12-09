/* =========================================================================
   SALA DE LOS ANDES (piso 4) — una terraza inca en lo alto (Machu Picchu,
   Saqsaywaman, Ollantaytambo): muro de piedras poligonales encajadas sin
   mezcla, puertas y nichos trapezoidales (la forma inca), tejidos con
   tocapus colgados entre las puertas, el cielo frío con los picos nevados
   arriba del muro, losas de granito con la chakana (la cruz escalonada)
   incrustada, canales de agua con sus baños de piedra y, adelante, el borde
   de la terraza con las nubes por debajo.
   ========================================================================= */
const Andes = (() => {
  const RW = 672, RH = 416, CAP = 18, WALL = 118, FRONT = 398, SIDE = 22;
  const C = (n, i) => Pal.c(n, i);
  // la sala del jefe (el Amaru): una quebrada cruza la sala de lado a lado; tres puentes de soga la cruzan
  const GORGE = { y0: 200, y1: 278, br: [168, 336, 504], hw: 14 };
  // lo que no se pisa: la quebrada, menos los puentes que estén arriba (up[i])
  function gorgeSolids(up) { const out = [], Z = GORGE; let x = 0;
    Z.br.forEach((bx, i) => { if (up && !up[i]) return; out.push({ x0: x, y0: Z.y0, x1: bx - Z.hw, y1: Z.y1, gorge: true }); x = bx + Z.hw; });
    out.push({ x0: x, y0: Z.y0, x1: RW, y1: Z.y1, gorge: true }); return out; }
  Object.assign(Pal.R, { sky: Col.ramp('#6fa8d8', 5, { lo: 0.35, hi: 0.92, shift: 6 }), snow: Col.ramp('#e8eef6', 4, { lo: 0.6, hi: 0.99 }),
    ichu: Col.ramp('#c8a850', 5, { lo: 0.2, hi: 0.84 }), andwater: Col.ramp('#3a8ab8', 5, { lo: 0.12, hi: 0.8 }),
    andfloor: Col.ramp('#a88c70', 7, { lo: 0.12, hi: 0.86, shift: 14 }), puna: Col.ramp('#6a8a3a', 5, { lo: 0.1, hi: 0.66 }) });
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; };
  // chakana: la cruz andina escalonada
  function chakana(g, x, y, s, col, hole) { g.fillStyle = col; for (const [w, h] of [[3, 1], [2, 2], [1, 3]]) { g.fillRect(x - w * s, y - h * s, w * 2 * s, h * 2 * s); } if (hole) { g.fillStyle = hole; g.fillRect(x - s * 0.6, y - s * 0.6, s * 1.2, s * 1.2); } }
  // tocapu: cuadradito tejido con su dibujo
  function tocapu(g, x, y, k) { const c = [C('weave', 3), C('weave2', 3), C('ink', 1), C('turq', 3), C('bone', 4)];
    g.fillStyle = c[k % 5]; g.fillRect(x, y, 6, 6); g.fillStyle = c[(k + 2) % 5];
    if (k % 4 === 0) { g.fillRect(x + 1, y + 1, 4, 1); g.fillRect(x + 1, y + 4, 4, 1); } else if (k % 4 === 1) { g.fillRect(x + 2, y + 1, 2, 4); g.fillRect(x + 1, y + 2, 4, 2); } else if (k % 4 === 2) { for (let i = 0; i < 3; i++) g.fillRect(x + 1 + i, y + 1 + i * 1.5, 2, 1); } else { g.fillRect(x + 1, y + 1, 2, 2); g.fillRect(x + 3, y + 3, 2, 2); } }
  /* ---------- piezas horneadas ---------- */
  // brasero inca de piedra (una columna con su cuenco)
  function brazierSprite() {
    return Pix.bake(24, 40, g => { g.translate(12, 38);
      g.fillStyle = C('andstone', 2); g.fillRect(-8, -4, 16, 4); g.fillStyle = lin(g, -5, 0, 5, 0, [C('andstone', 2), C('andstone', 5), C('andstone', 3)]); g.fillRect(-5, -24, 10, 20);
      g.fillStyle = C('andstone', 1); g.fillRect(-5, -14, 10, 1); g.fillStyle = C('andstone', 6); g.fillRect(-4, -23, 2, 8);
      g.fillStyle = lin(g, -9, 0, 9, 0, [C('andstone', 1), C('andstone', 4), C('andstone', 2)]); g.beginPath(); g.moveTo(-9, -30); g.lineTo(9, -30); g.lineTo(6, -24); g.lineTo(-6, -24); g.closePath(); g.fill();
      chakana(g, 0, -12, 1, C('gold', 4)); }, { pal: Pal.set('andstone', 'gold'), dither: 0.2, outline: true, rim: 0.3 });
  }
  // mata de ichu (paja dorada de la puna)
  function ichuSprite(seed) {
    return Pix.bake(30, 26, g => { const q = mulberry(seed); g.translate(15, 24);
      for (let i = 0; i < 26; i++) { const a = -PI / 2 + (q() - 0.5) * 1.6, L = 10 + q() * 12; g.strokeStyle = C('ichu', 1 + Math.floor(q() * 4)); g.lineWidth = 1; g.beginPath(); g.moveTo((q() - 0.5) * 8, 0); g.quadraticCurveTo(Math.cos(a) * L * 0.4, Math.sin(a) * L * 0.6, Math.cos(a) * L, Math.sin(a) * L); g.stroke(); } },
      { pal: Pal.set('ichu'), dither: 0, outline: 'dark', alpha: 80 });
  }
  // huanca: piedra sagrada tallada con escalones (como el Intihuatana)
  function huancaSprite() {
    return Pix.bake(40, 46, g => { g.translate(20, 44);
      g.fillStyle = lin(g, -16, -40, 16, 0, [C('andstone', 5), C('andstone', 3), C('andstone', 1)]);
      g.beginPath(); g.moveTo(-17, 0); g.lineTo(-17, -12); g.lineTo(-11, -12); g.lineTo(-11, -20); g.lineTo(-4, -20); g.lineTo(-4, -40); g.lineTo(4, -42); g.lineTo(6, -20); g.lineTo(12, -20); g.lineTo(12, -10); g.lineTo(17, -10); g.lineTo(17, 0); g.closePath(); g.fill(); g.strokeStyle = C('andstone', 0); g.lineWidth = 1; g.stroke();
      g.fillStyle = C('andstone', 6); g.fillRect(-17, -12, 6, 1); g.fillRect(-11, -20, 7, 1); g.fillRect(-4, -40, 3, 20); g.fillStyle = C('turq', 3); g.fillRect(-1, -30, 2, 2); }, { pal: Pal.set('andstone', 'turq'), dither: 0.25, outline: true, rim: 0.35 });
  }
  /* ---------- el fondo ---------- */
  function paint(g, spec) {
    const q = mulberry(spec.seed * 7 + 41), rr = (a, b) => a + (b - a) * q(), ri = (a, b) => Math.floor(rr(a, b + 1));
    // cielo de altura y picos nevados (arriba del muro)
    g.fillStyle = lin(g, 0, 0, 0, WALL, [C('sky', 2), C('sky', 3), C('sky', 4)]); g.fillRect(0, 0, RW, WALL);
    const peak = (x0, x1, h, col, snowc) => { g.fillStyle = col; g.beginPath(); g.moveTo(x0, 60); let x = x0; const pts = []; while (x < x1) { const y = 60 - h * (0.4 + q() * 0.6); pts.push([x, y]); x += rr(20, 46); } pts.push([x1, 60]); pts.forEach(p => g.lineTo(p[0], p[1])); g.lineTo(x1, 70); g.lineTo(x0, 70); g.closePath(); g.fill();
      g.fillStyle = snowc; for (let i = 0; i < pts.length - 1; i++) { const [px, py] = pts[i]; g.beginPath(); g.moveTo(px - 8, py + 9); g.lineTo(px, py); g.lineTo(px + 9, py + 8); g.lineTo(px + 3, py + 6); g.closePath(); g.fill(); } };
    peak(-20, RW + 20, 48, C('sky', 1), C('snow', 2)); peak(-30, RW + 30, 30, Col.str(Col.mix(Pal.R.andstone[2], Pal.R.sky[1], 0.5)), C('snow', 3));
    for (let i = 0; i < 6; i++) { const x = rr(0, RW), y = rr(10, 40); g.fillStyle = 'rgba(255,255,255,0.55)'; g.beginPath(); g.ellipse(x, y, rr(20, 40), rr(3, 6), 0, 0, TAU); g.fill(); }
    // muro de piedras poligonales encajadas (sin mezcla), con su almohadillado
    g.fillStyle = C('andstone', 0); g.fillRect(0, 40, RW, WALL - 40);
    const free = x => !spec.doors.some(d => Math.abs(x - d.x) < d.w + 22);
    for (let y = 44, row = 0; y < WALL - 6; y += 19, row++) for (let x = -ri(0, 20); x < RW; ) { const w = rr(22, 40), h = rr(16, 21), sk = rr(-3, 3), top = y + rr(-2, 2);
      g.fillStyle = C('andstone', q() < 0.25 ? 2 : q() < 0.85 ? 3 : 4); g.beginPath(); g.moveTo(x + 2, top + 2); g.lineTo(x + w * 0.5 + sk, top); g.lineTo(x + w - 1, top + 3); g.lineTo(x + w, top + h - 3); g.lineTo(x + w * 0.6, top + h); g.lineTo(x + 1, top + h - 1); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,250,235,0.16)'; g.beginPath(); g.ellipse(x + w * 0.42, top + h * 0.38, w * 0.32, h * 0.24, -0.2, 0, TAU); g.fill();
      g.strokeStyle = C('andstone', 5); g.lineWidth = 1; g.beginPath(); g.moveTo(x + 3, top + h - 2); g.lineTo(x + 2, top + 3); g.lineTo(x + w * 0.5 + sk, top + 1); g.stroke();
      x += w + 1; }
    // nichos trapezoidales con tejidos colgados (tocapus y flecos)
    for (let x = 60; x < RW - 40; x += 92) { if (!free(x)) continue; const top = 58, bw = 16, tw = 11, h = 40;
      g.fillStyle = '#1a1410'; g.beginPath(); g.moveTo(x - tw, top); g.lineTo(x + tw, top); g.lineTo(x + bw, top + h); g.lineTo(x - bw, top + h); g.closePath(); g.fill();
      g.fillStyle = C('andstone', 1); g.fillRect(x - tw - 2, top - 3, tw * 2 + 4, 3);
      if ((x / 92 | 0) % 2 === 0) { for (let yy = top + 2, k = ri(0, 4); yy < top + h - 6; yy += 7, k++) for (let xx = x - 9; xx < x + 9; xx += 7) tocapu(g, xx, yy, k + (xx > x ? 1 : 0)); g.fillStyle = C('weave', 2); for (let xx = x - 10; xx < x + 10; xx += 2) g.fillRect(xx, top + h - 6, 1, 4); }
      else { g.fillStyle = lin(g, x - 6, 0, x + 6, 0, [C('gold', 2), C('gold', 5), C('gold', 3)]); g.beginPath(); g.ellipse(x, top + h - 9, 6, 7, 0, 0, TAU); g.fill(); g.fillStyle = C('gold', 6); g.fillRect(x - 2, top + h - 14, 2, 3); } }
    // friso de tejido corrido bajo la cornisa (una franja de tocapus)
    g.fillStyle = C('weave', 1); g.fillRect(0, 40, RW, 10); for (let x = 2, k = 0; x < RW; x += 7, k++) tocapu(g, x, 42, k);
    g.fillStyle = C('weave2', 3); g.fillRect(0, 40, RW, 1); g.fillRect(0, 49, RW, 1);
    // zócalo
    g.fillStyle = C('andstone', 1); g.fillRect(0, WALL - 8, RW, 8); g.fillStyle = C('andstone', 4); g.fillRect(0, WALL - 8, RW, 1);
    // puertas trapezoidales de doble jamba
    for (const D of spec.doors) { const aw = D.w, top = 34 + (54 - aw) * 0.9, tw = aw * 0.72;
      g.fillStyle = C('andstone', 2); g.beginPath(); g.moveTo(D.x - tw - 12, top - 10); g.lineTo(D.x + tw + 12, top - 10); g.lineTo(D.x + aw + 14, WALL); g.lineTo(D.x - aw - 14, WALL); g.closePath(); g.fill(); g.strokeStyle = C('andstone', 5); g.lineWidth = 1; g.stroke();
      g.fillStyle = C('andstone', 4); g.beginPath(); g.moveTo(D.x - tw - 6, top - 5); g.lineTo(D.x + tw + 6, top - 5); g.lineTo(D.x + aw + 7, WALL); g.lineTo(D.x - aw - 7, WALL); g.closePath(); g.fill();
      g.fillStyle = '#0c0a10'; g.beginPath(); g.moveTo(D.x - tw, top); g.lineTo(D.x + tw, top); g.lineTo(D.x + aw, WALL); g.lineTo(D.x - aw, WALL); g.closePath(); g.fill();
      for (let i = 0; i < 5; i++) { const y = WALL - 4 - i * 6, w = aw - 4 - i * 4; g.fillStyle = Col.str(Col.mix(Pal.R.andstone[1], [12, 10, 16], 0.4 + i * 0.12)); g.fillRect(D.x - w, y, w * 2, 3); }
      g.fillStyle = C('andstone', 5); g.fillRect(D.x - tw - 12, top - 12, tw * 2 + 24, 4); chakana(g, D.x, top - 18, 2, C('gold', 4), C('andstone', 1)); }
    // suelo: losas poligonales de andesita (como las calles de Cusco), con pasto de la puna en las juntas
    g.fillStyle = C('puna', 1); g.fillRect(SIDE, WALL, RW - SIDE * 2, FRONT - WALL);
    const cw = 30, chh = 18, pts = []; for (let j = 0; j <= Math.ceil((FRONT - WALL) / chh) + 1; j++) { pts.push([]); for (let i = 0; i <= Math.ceil((RW - SIDE * 2) / cw) + 1; i++) pts[j].push([SIDE + i * cw + (j % 2) * cw * 0.5 + rr(-8, 8), WALL + j * chh + rr(-5, 5)]); }
    for (let j = 0; j < pts.length - 1; j++) for (let i = 0; i < pts[j].length - 1; i++) { const a = pts[j][i], b = pts[j][i + 1], c = pts[j + 1][i + 1], d = pts[j + 1][i], v = q(), base = v < 0.12 ? 2 : v < 0.55 ? 3 : v < 0.88 ? 4 : 5;
      const ins = (p, o) => [lerp(p[0], o[0], 0.06), lerp(p[1], o[1], 0.1)], cx = (a[0] + b[0] + c[0] + d[0]) / 4, cy = (a[1] + b[1] + c[1] + d[1]) / 4, P = [a, b, c, d].map(p => ins(p, [cx, cy]));
      g.fillStyle = C('andfloor', base); g.beginPath(); P.forEach((p, k) => (k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,246,230,0.14)'; g.beginPath(); g.ellipse(cx - 3, cy - 2, 9, 4, -0.1, 0, TAU); g.fill();
      g.strokeStyle = C('andfloor', Math.min(6, base + 2)); g.lineWidth = 1; g.beginPath(); g.moveTo(P[3][0], P[3][1]); g.lineTo(P[0][0], P[0][1]); g.lineTo(P[1][0], P[1][1]); g.stroke();
      g.strokeStyle = C('andfloor', 0); g.beginPath(); g.moveTo(P[1][0], P[1][1]); g.lineTo(P[2][0], P[2][1]); g.lineTo(P[3][0], P[3][1]); g.stroke();
      if (q() < 0.18) { g.fillStyle = C('puna', ri(2, 3)); g.fillRect(Math.round(P[2][0] - ri(2, 6)), Math.round(P[2][1] - 1), ri(3, 7), 2); } }
    for (let i = 0; i < 26; i++) { const x = rr(SIDE + 8, RW - SIDE - 8), y = rr(WALL + 8, FRONT - 8); g.fillStyle = C('puna', ri(2, 4)); for (let k = 0; k < 5; k++) g.fillRect(Math.round(x + rr(-4, 4)), Math.round(y + rr(-2, 1)), 1, ri(2, 3)); }
    // calzada central: losas claras con chakanas de turquesa incrustadas
    const gx = RW / 2, pw = 48;
    for (let y = WALL; y < FRONT; y += 18) for (let x = gx - pw; x < gx + pw; x += 24) { g.fillStyle = C('andstone', q() < 0.6 ? 6 : 5); g.fillRect(x + 1, y + 1, 23, 17); g.fillStyle = C('andstone', 3); g.fillRect(x, y + 17, 24, 1); g.fillRect(x, y, 1, 18); }
    for (let y = WALL + 30; y < FRONT - 20; y += 54) { chakana(g, gx, y, 3, C('andstone', 2)); chakana(g, gx, y, 2, C('turq', 3), C('gold', 4)); }
    for (const sx of [gx - pw - 4, gx + pw]) { g.fillStyle = C('weave', 2); g.fillRect(sx, WALL, 4, FRONT - WALL); for (let y = WALL; y < FRONT; y += 6) { g.fillStyle = (y / 6 | 0) % 2 ? C('weave2', 3) : C('ink', 1); g.fillRect(sx + 1, y, 2, 3); } }
    // baños de piedra con su canal de agua (como Tipón)
    for (const p of spec.pools) { const x0 = p.x - p.rx, y0 = p.y - p.ry, w = p.rx * 2, h = p.ry * 2;
      g.fillStyle = C('andstone', 1); g.fillRect(x0 - 6, y0 - 4, w + 12, h + 10); g.fillStyle = C('andstone', 5); g.fillRect(x0 - 6, y0 - 4, w + 12, 2); g.fillStyle = C('andstone', 3); g.fillRect(x0 - 4, y0 - 2, w + 8, h + 6);
      g.fillStyle = lin(g, 0, y0, 0, y0 + h, [C('andwater', 1), C('andwater', 2), C('andwater', 3)]); g.fillRect(x0, y0, w, h + 2);
      g.fillStyle = C('andwater', 0); g.fillRect(x0, y0, w, 2); g.fillStyle = C('andwater', 4); for (let k = 0; k < 4; k++) g.fillRect(x0 + ri(4, w - 14), y0 + ri(5, h - 2), ri(4, 10), 1);
      g.fillStyle = C('andstone', 2); g.fillRect(p.x - 3, y0 - 14, 6, 12); g.fillStyle = C('andwater', 3); g.fillRect(p.x - 1, y0 - 12, 2, 12); g.fillStyle = C('snow', 2); g.fillRect(p.x - 1, y0 - 2, 2, 2); }
    // medallón del jefe: el sol inca (Inti) en oro sobre la losa
    for (const [mx, my, big] of spec.medals) { if (!big) continue; g.save(); g.translate(mx, my); g.scale(2.2, 2.2 * 0.55);
      for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.fillStyle = i % 2 ? C('gold', 3) : C('gold', 5); g.beginPath(); g.moveTo(Math.cos(a - 0.12) * 9, Math.sin(a - 0.12) * 9); g.lineTo(Math.cos(a) * (i % 2 ? 15 : 19), Math.sin(a) * (i % 2 ? 15 : 19)); g.lineTo(Math.cos(a + 0.12) * 9, Math.sin(a + 0.12) * 9); g.closePath(); g.fill(); }
      g.fillStyle = C('gold', 4); g.beginPath(); g.arc(0, 0, 9, 0, TAU); g.fill(); g.fillStyle = C('gold', 2); g.fillRect(-4, -2, 2, 2); g.fillRect(2, -2, 2, 2); g.fillRect(-2, 3, 4, 1); g.restore(); }
    // polvo, piedritas y matas de paja en las juntas
    for (let i = 0; i < 50; i++) { const x = Math.round(rr(SIDE + 6, RW - SIDE - 6)), y = Math.round(rr(WALL + 6, FRONT - 6)); g.fillStyle = q() < 0.6 ? C('andfloor', ri(1, 2)) : C('ichu', ri(1, 3)); g.fillRect(x, y, ri(1, 2), 1); }
    g.fillStyle = lin(g, 0, WALL, 0, WALL + 26, ['rgba(14,12,24,0.5)', 'rgba(14,12,24,0)']); g.fillRect(0, WALL, RW, 26);
    // a los lados: muros bajos de terraza y, más allá, el abismo con nubes
    for (const [x0, w] of [[0, SIDE], [RW - SIDE, SIDE]]) {
      g.fillStyle = lin(g, 0, WALL, 0, RH, [C('sky', 3), C('sky', 4), C('snow', 1)]); g.fillRect(x0, WALL, w, RH - WALL);
      for (let y = WALL + 10; y < RH; y += 26) { g.fillStyle = 'rgba(255,255,255,0.8)'; g.beginPath(); g.ellipse(x0 + w / 2 + rr(-6, 6), y, rr(10, 16), rr(4, 7), 0, 0, TAU); g.fill(); }
      const ex = x0 ? x0 : w - 6; g.fillStyle = C('andstone', 2); g.fillRect(ex, WALL - 2, 6, FRONT - WALL + 4); g.fillStyle = C('andstone', 5); g.fillRect(ex, WALL - 2, 6, 2);
      for (let y = WALL; y < FRONT; y += 14) { g.fillStyle = C('andstone', 1); g.fillRect(ex, y, 6, 1); }
      g.fillStyle = lin(g, x0 ? x0 - 16 : w, 0, x0 ? x0 : w + 16, 0, x0 ? ['rgba(20,24,40,0)', 'rgba(20,24,40,0.32)'] : ['rgba(20,24,40,0.32)', 'rgba(20,24,40,0)']); g.fillRect(x0 ? x0 - 16 : w, WALL, 16, FRONT - WALL);
    }
    if (spec.kind === 'boss' && !spec.plain) gorge(g, rr, ri, q);
    // adelante: el borde de la terraza y las nubes por debajo
    g.fillStyle = lin(g, 0, FRONT, 0, RH, [C('sky', 3), C('snow', 1), C('snow', 2)]); g.fillRect(0, FRONT, RW, RH - FRONT);
    for (let x = -10; x < RW + 10; x += 22) { g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.ellipse(x + rr(-6, 6), FRONT + 12 + rr(-2, 3), rr(14, 22), rr(5, 8), 0, 0, TAU); g.fill(); }
    g.fillStyle = C('andstone', 3); g.fillRect(0, FRONT - 2, RW, 5); g.fillStyle = C('andstone', 6); g.fillRect(0, FRONT - 2, RW, 1); g.fillStyle = C('andstone', 1); g.fillRect(0, FRONT + 3, RW, 1);
    for (let x = 6; x < RW; x += 16) { g.fillStyle = C('andstone', 2); g.fillRect(x, FRONT - 1, 1, 4); }
    Room.stairs(g, 'andstone', 'gold');
  }
  /* la quebrada del Amaru: la cara de la terraza del fondo (muro inca y roca viva) que baja hasta un mar de
     nubes, dos cascadas, paja y lianas que cuelgan, el filo de roca de este lado y las losas de los puentes */
  function gorge(g, rr, ri, q) {
    const { y0: Y0, y1: Y1, br } = GORGE, FH = 30;
    g.fillStyle = lin(g, 0, Y0, 0, Y1, [C('ink', 0), C('ink', 1), C('sky', 1), C('sky', 3)]); g.fillRect(0, Y0, RW, Y1 - Y0);
    // el muro de contención inca, piedra sobre piedra, cada vez más en sombra
    for (let y = Y0, row = 0; y < Y0 + FH; y += 8, row++) for (let x = -ri(0, 12); x < RW; ) { const w = rr(12, 22), h = rr(7, 9.4), dk = (y - Y0) / FH, base = clamp(Math.round(4.4 - dk * 3.2 + rr(-0.6, 0.6)), 1, 5);
      g.fillStyle = C('andstone', base); g.beginPath(); g.moveTo(x + 1, y + rr(0, 1.4)); g.lineTo(x + w - 1, y + rr(0, 1.4)); g.lineTo(x + w - rr(0, 2), y + h); g.lineTo(x + rr(0, 2), y + h); g.closePath(); g.fill();
      g.fillStyle = C('andstone', Math.min(6, base + 2)); g.fillRect(Math.round(x + 2), y + 1, Math.max(1, Math.round(w - 5)), 1);
      if (q() < 0.16) { g.fillStyle = C('puna', ri(1, 3)); g.fillRect(Math.round(x + w - 2), y + 6, 3, 2); } x += w; }
    // la roca viva: vetas
    for (let y = Y0 + FH; y < Y0 + FH + 24; y += 3) for (let x = -10; x < RW; x += ri(8, 20)) { g.fillStyle = C('andstone', ri(0, 2)); g.fillRect(x, y + ri(-1, 1), ri(5, 18), 2); }
    g.fillStyle = lin(g, 0, Y0, 0, Y0 + 60, ['rgba(10,10,22,0)', 'rgba(10,10,22,0.6)']); g.fillRect(0, Y0, RW, 60);
    // el mar de nubes allá abajo
    for (let i = 0; i < 46; i++) { const x = rr(-30, RW + 30), y = rr(Y0 + 44, Y1 + 6), a = 0.25 + 0.6 * clamp((y - Y0 - 40) / 40, 0, 1);
      g.fillStyle = `rgba(214,226,242,${a.toFixed(2)})`; g.beginPath(); g.ellipse(x, y, rr(18, 38), rr(4, 8), 0, 0, TAU); g.fill();
      g.fillStyle = `rgba(250,252,255,${(a * 0.7).toFixed(2)})`; g.beginPath(); g.ellipse(x - 4, y - 3, rr(8, 16), rr(2, 3.5), 0, 0, TAU); g.fill(); }
    // dos cascadas que salen de canales del borde
    for (const wx of [252, 420]) { g.fillStyle = C('andwater', 1); g.fillRect(wx - 3, Y0 - 6, 6, 6); g.fillStyle = lin(g, 0, Y0, 0, Y0 + 56, [C('andwater', 3), C('andwater', 4), 'rgba(232,240,250,0.2)']); g.fillRect(wx - 2, Y0, 5, 56);
      g.fillStyle = 'rgba(255,255,255,0.85)'; for (let k = 0; k < 9; k++) g.fillRect(wx - 2 + ri(0, 4), Y0 + ri(2, 50), 1, ri(4, 9));
      g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(wx, Y0 + 54, 12, 4, 0, 0, TAU); g.fill(); g.fillStyle = C('andwater', 4); g.fillRect(wx - 2, Y0 - 5, 5, 1); }
    // paja y lianas que cuelgan del filo del fondo
    for (let i = 0; i < 40; i++) { const x = ri(0, RW), l = ri(3, 12); g.fillStyle = C(q() < 0.5 ? 'puna' : 'ichu', ri(1, 3)); g.fillRect(x, Y0, 1, l); if (l > 7) g.fillRect(x + 1, Y0 + l - 2, 1, 2); }
    // el filo de la terraza del fondo
    g.fillStyle = C('andstone', 5); g.fillRect(0, Y0 - 3, RW, 3); g.fillStyle = C('andstone', 6); g.fillRect(0, Y0 - 3, RW, 1);
    for (let x = ri(4, 14); x < RW; x += ri(14, 26)) { g.fillStyle = C('andstone', 3); g.fillRect(x, Y0 - 3, 1, 3); }
    // el filo de este lado: sombra hacia adentro, piedras del borde, matas de ichu que asoman
    g.fillStyle = lin(g, 0, Y1 - 10, 0, Y1, ['rgba(10,10,22,0)', 'rgba(10,10,22,0.55)']); g.fillRect(0, Y1 - 10, RW, 10);
    for (let x = -4; x < RW; ) { const w = rr(8, 18), h = rr(3, 6), y = Y1 - rr(0, 1.5);
      g.fillStyle = C('andstone', 3); g.beginPath(); g.moveTo(x, y + 1); g.lineTo(x + 2, y - 1); g.lineTo(x + w - 2, y - 1); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.closePath(); g.fill();
      g.fillStyle = C('andstone', 5); g.fillRect(Math.round(x + 2), Math.round(y - 1), Math.round(w - 4), 1); g.fillStyle = C('andstone', 1); g.fillRect(Math.round(x), Math.round(y + h - 1), Math.round(w), 1); x += w; }
    for (let i = 0; i < 22; i++) { const x = ri(10, RW - 10); for (let k = 0; k < 5; k++) { g.fillStyle = C('ichu', ri(2, 4)); const a = -PI / 2 + rr(-0.9, 0.9), l = rr(3, 7); for (let t = 0; t < l; t++) g.fillRect(Math.round(x + Math.cos(a) * t), Math.round(Y1 + 2 + Math.sin(a) * t), 1, 1); } }
    // las losas donde arrancan los puentes, con una chakana tallada
    for (const bx of br) for (const yy of [Y0 - 16, Y1 + 3]) { g.fillStyle = C('andstone', 2); g.fillRect(bx - 21, yy - 1, 42, 14); g.fillStyle = C('andstone', 4); g.fillRect(bx - 20, yy, 40, 12); g.fillStyle = C('andstone', 6); g.fillRect(bx - 20, yy, 40, 1);
      g.fillStyle = C('andstone', 2); g.fillRect(bx - 20, yy + 11, 40, 1); chakana(g, bx, yy + 6, 1, C('andstone', 2)); }
  }
  function makeSpec(kind, seed, nDoors) {
    const q = mulberry(seed + 2400); const r = (a, b) => a + (b - a) * q();
    const doors = Room.doorsFor(kind, nDoors);
    const pools = []; if (kind === 'fight') { const n = q() < 0.5 ? 2 : 3; for (let i = 0; i < n; i++) pools.push({ x: Math.round(r(110, RW - 110)), y: Math.round(r(WALL + 70, FRONT - 50)), rx: Math.round(r(26, 40)), ry: Math.round(r(11, 16)) });
      pools.forEach(p => { if (Math.abs(p.x - RW / 2) < 110) p.x += p.x < RW / 2 ? -115 : 115; }); }
    const medals = kind === 'boss' ? [[RW / 2, 336, true]] : [];
    return { kind, seed, doors, pools, medals };
  }
  let statics = null;
  function build(kind = 'fight', seed = 77, nDoors = 2, opt) {
    const spec = makeSpec(kind, seed, nDoors); spec.plain = !!(opt && opt.plain); // (la Subida: el piso del jefe, pero sin la quebrada ni la cueva)
    const bg = Pix.canvas(RW, RH), g = bg.getContext('2d');
    paint(g, spec);
    Pix.process(bg, { pal: Pal.set('andstone', 'andfloor', 'puna', 'sky', 'snow', 'weave', 'weave2', 'turq', 'gold', 'ichu', 'andwater', 'ink', 'bone').concat(Pal.R.void, [[12, 10, 16], [26, 22, 30], [44, 38, 40]]), dither: 0.35, alpha: 1, pop: 0.16 });
    if (!statics) statics = { fire: Room.fireFrames(), br: brazierSprite(), ichu: [ichuSprite(3), ichuSprite(7), ichuSprite(12)], huanca: huancaSprite(), camp: Room.campSprite() };
    const S = statics, props = [], lights = [];
    const brazier = (x, y) => { props.push({ x, y, img: S.br, ox: 12, oy: 38, fire: true, fireY: 30, shadow: 9 }); lights.push({ x, y: y - 32, r: 130, c: [255, 170, 90], a: 0.85, flick: true }); };
    const ichu = (x, y, k) => props.push({ x, y, img: S.ichu[k % 3], ox: 15, oy: 24, shadow: 9 });
    ichu(44, WALL + 30, 0); ichu(RW - 44, WALL + 30, 1); ichu(42, FRONT - 6, 2); ichu(RW - 42, FRONT - 6, 0); ichu(70, FRONT - 14, 1); ichu(RW - 70, FRONT - 12, 2);
    if (spec.doors.length === 1 && kind !== 'boss') props.push({ x: RW / 2 - 92, y: WALL + 20, img: S.huanca, ox: 20, oy: 44, shadow: 16 }, { x: RW / 2 + 92, y: WALL + 20, img: Pix.flip(S.huanca), ox: 20, oy: 44, shadow: 16 });
    if (kind === 'boss') { brazier(124, WALL + 34); brazier(RW - 124, WALL + 34); brazier(112, FRONT - 34); brazier(RW - 112, FRONT - 34);
      // las estacas de piedra donde se amarran las sogas de cada puente (dos en cada orilla)
      const st = Amaru.init().stake; for (const bx of GORGE.br) for (const y of [GORGE.y0 - 4, GORGE.y1 + 7]) for (const s of [-1, 1]) props.push({ x: bx + s * 19, y, img: st, ox: 7, oy: 24, shadow: 6, stake: true });
      lights.push({ x: RW / 2, y: GORGE.y1 - 10, r: 300, c: [190, 210, 255], a: 0.22 }); }
    else if (spec.doors.length === 2) { brazier(RW / 2 - 64, WALL + 28); brazier(RW / 2 + 64, WALL + 28); brazier(150, 358); brazier(RW - 150, 358); }
    else if (spec.doors.length === 3) { brazier(RW / 2 - 102, WALL + 28); brazier(RW / 2 + 102, WALL + 28); brazier(150, 358); brazier(RW - 150, 358); }
    else { brazier(RW / 2 - 140, WALL + 28); brazier(RW / 2 + 140, WALL + 28); brazier(150, 358); brazier(RW - 150, 358); }
    if (kind === 'camp') { props.push({ x: RW / 2, y: 290, img: S.camp, ox: 30, oy: 20, fire: 'camp', shadow: 22 }); lights.push({ x: RW / 2, y: 280, r: 210, c: [255, 150, 70], a: 1, flick: true }); }
    // la luz fría y limpia de la altura
    lights.push({ x: RW / 2, y: WALL + 110, r: 340, c: [230, 240, 255], a: 0.3 });
    for (const D of spec.doors) lights.push({ x: D.x, y: WALL - 20, r: 90, c: [255, 200, 130], a: 0.22 });
    return { id: 'andes', kind, name: 'Andes', n: 4, RW, RH, bg, props, lights, pools: spec.pools, fire: S.fire, doors: spec.doors.map(d => Object.assign({ open: kind === 'camp', reward: null }, d)),
      bounds: [SIDE + 14, RW - SIDE - 14, WALL + 14, FRONT - 6], ambient: kind === 'boss' ? [170, 176, 196] : [196, 200, 214], sun: true,
      grade: { tint: [190, 220, 255], amt: 0.05, vig: 0.56 }, spawn: { x: RW / 2, y: WALL + 10 },
      gorge: kind === 'boss' && !spec.plain ? GORGE : null, solids: kind === 'boss' && !spec.plain ? gorgeSolids() : undefined };
  }
  return { build, GORGE, gorgeSolids };
})();
