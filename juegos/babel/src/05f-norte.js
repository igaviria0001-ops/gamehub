/* =========================================================================
   SALA DEL NORTE (piso 5, Escandinavia) — el patio de una iglesia de madera
   (como Borgund o Urnes) en una noche de invierno: arriba, el cielo con la
   aurora; la fachada de tablones oscuros con la banda de nudos tallados,
   escudos redondos colgados, piedras rúnicas pintadas; portadas con marco
   de dragones entrelazados y carámbanos en el alero. Suelo de nieve
   pisada con la pasarela de tablas al centro, estanques congelados y
   pinos cargados de nieve.
   ========================================================================= */
const Norte = (() => {
  const RW = 672, RH = 416, CAP = 18, WALL = 118, FRONT = 398, SIDE = 22;
  const C = (n, i) => Pal.c(n, i);
  Object.assign(Pal.R, { pine: Col.ramp('#5a3a22', 6, { lo: 0.06, hi: 0.66, shift: 10 }), snowg: Col.ramp('#c8d8ea', 6, { lo: 0.42, hi: 0.99, shift: 8 }),
    night: Col.ramp('#18203a', 4, { lo: 0.04, hi: 0.3 }), aurora: Col.ramp('#40e8a0', 4, { lo: 0.3, hi: 0.86 }), needle: Col.ramp('#2a5a40', 5, { lo: 0.06, hi: 0.5 }), runepaint: Col.ramp('#c83a2a', 4, { lo: 0.25, hi: 0.7 }) });
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; };
  // banda de nudos entrelazados (estilo Urnes, simplificado a pixel)
  function knots(g, x0, y0, w, h, dark, light) { g.fillStyle = dark; g.fillRect(x0, y0, w, h);
    for (let x = x0; x < x0 + w; x += 8) { g.strokeStyle = light; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y0 + h - 2); g.bezierCurveTo(x + 2, y0 + 1, x + 6, y0 + 1, x + 8, y0 + h - 2); g.stroke(); g.beginPath(); g.moveTo(x, y0 + 2); g.bezierCurveTo(x + 2, y0 + h - 1, x + 6, y0 + h - 1, x + 8, y0 + 2); g.stroke(); } }
  /* ---------- piezas horneadas ---------- */
  function pineSprite(seed) {
    return Pix.bake(64, 128, g => { const q = mulberry(seed); g.translate(32, 124);
      g.fillStyle = C('pine', 1); g.fillRect(-3, -24, 6, 24);
      for (let i = 0; i < 7; i++) { const y = -18 - i * 14, w = 30 - i * 3.6;
        g.fillStyle = C('needle', 1 + (i % 2)); g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(-w * 0.4, y - 10, 0, y - 22); g.quadraticCurveTo(w * 0.4, y - 10, w, y); g.quadraticCurveTo(0, y - 4, -w, y); g.closePath(); g.fill();
        g.fillStyle = C('snowg', 4); g.beginPath(); g.moveTo(-w * 0.9, y - 1); g.quadraticCurveTo(-w * 0.4, y - 9, -2, y - 18); g.lineTo(w * 0.3, y - 12); g.quadraticCurveTo(-w * 0.2, y - 5, -w * 0.9, y - 1); g.closePath(); g.fill();
        g.fillStyle = C('snowg', 5); g.fillRect(-w * 0.6, y - 4, w * 0.5, 1); for (let k = 0; k < 3; k++) { g.fillStyle = C('needle', 0); g.fillRect(-w + q() * w * 2, y - 2, 1, 2); } } },
      { pal: Pal.set('pine', 'needle', 'snowg'), dither: 0.3, outline: true, rim: 0.35, rimCol: [220, 240, 255] });
  }
  // piedra rúnica: la serpiente que da la vuelta con la banda de runas, pintada de rojo
  function runestoneSprite() {
    return Pix.bake(36, 56, g => { g.translate(18, 54);
      g.fillStyle = lin(g, -14, -50, 14, 0, [C('stone', 4), C('stone', 3), C('stone', 1)]); g.beginPath(); g.moveTo(-14, 0); g.quadraticCurveTo(-16, -30, -8, -48); g.quadraticCurveTo(2, -54, 10, -46); g.quadraticCurveTo(16, -28, 14, 0); g.closePath(); g.fill(); g.strokeStyle = C('stone', 0); g.lineWidth = 1; g.stroke();
      g.strokeStyle = C('runepaint', 2); g.lineWidth = 2.6; g.beginPath(); g.moveTo(-9, -2); g.quadraticCurveTo(-12, -30, -5, -42); g.quadraticCurveTo(2, -48, 7, -42); g.quadraticCurveTo(12, -28, 9, -6); g.stroke();
      for (let y = -38; y < -6; y += 4) { g.fillStyle = C('bone', 4); g.fillRect(-9 + (y % 8 ? 0 : 1), y, 1, 2); g.fillRect(8, y + 1, 1, 2); }
      g.fillStyle = C('runepaint', 3); g.beginPath(); g.ellipse(-4, -42, 3, 2, -0.5, 0, TAU); g.fill(); g.fillStyle = C('stone', 0); g.fillRect(-4, -43, 1, 1);
      g.strokeStyle = C('runepaint', 1); g.lineWidth = 1; g.beginPath(); g.moveTo(-3, -30); g.lineTo(3, -18); g.moveTo(3, -30); g.lineTo(-3, -18); g.stroke();
      g.fillStyle = C('snowg', 4); g.beginPath(); g.ellipse(1, -49, 8, 3, -0.1, 0, TAU); g.fill(); g.fillRect(-15, -3, 30, 3); },
      { pal: Pal.set('stone', 'runepaint', 'bone', 'snowg'), dither: 0.25, outline: true, rim: 0.35, rimCol: [220, 240, 255] });
  }
  // canasta de fuego de hierro sobre trípode
  function basketSprite() {
    return Pix.bake(24, 42, g => { g.translate(12, 40);
      g.strokeStyle = C('iron', 1); g.lineWidth = 2; for (const dx of [-7, 0, 7]) { g.beginPath(); g.moveTo(dx, 0); g.lineTo(dx * 0.3, -24); g.stroke(); }
      g.fillStyle = C('iron', 1); g.beginPath(); g.moveTo(-9, -32); g.lineTo(9, -32); g.lineTo(5, -24); g.lineTo(-5, -24); g.closePath(); g.fill();
      for (let x = -8; x < 9; x += 3) { g.fillStyle = C('iron', 4); g.fillRect(x, -32, 1, 7); } g.fillStyle = C('iron', 5); g.fillRect(-9, -32, 18, 1);
      g.fillStyle = C('snowg', 4); g.fillRect(-9, -1, 18, 2); }, { pal: Pal.set('iron', 'snowg'), dither: 0.2, outline: true, rim: 0.3 });
  }
  /* ---------- el fondo ---------- */
  function paint(g, spec) {
    const q = mulberry(spec.seed * 11 + 5), rr = (a, b) => a + (b - a) * q(), ri = (a, b) => Math.floor(rr(a, b + 1));
    // cielo de noche con estrellas (la aurora se dibuja viva encima)
    g.fillStyle = lin(g, 0, 0, 0, 64, [C('night', 0), C('night', 1), C('night', 2)]); g.fillRect(0, 0, RW, 64);
    for (let i = 0; i < 90; i++) { g.fillStyle = q() < 0.2 ? '#ffffff' : C('snowg', 2); g.fillRect(ri(0, RW), ri(0, 56), 1, 1); }
    for (let i = 0; i < 3; i++) { const y0 = rr(10, 30); g.strokeStyle = 'rgba(64,232,160,0.25)'; g.lineWidth = rr(6, 12); g.beginPath(); for (let x = -10; x <= RW + 10; x += 20) { const y = y0 + Math.sin(x * 0.012 + i * 2) * 8; x < 0 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
    // fachada de tablones verticales
    g.fillStyle = C('pine', 0); g.fillRect(0, 48, RW, WALL - 48);
    for (let x = 0; x < RW; x += 9) { const v = q(); g.fillStyle = lin(g, x, 0, x + 9, 0, [C('pine', v < 0.3 ? 1 : 2), C('pine', v < 0.3 ? 2 : 3), C('pine', 1)]); g.fillRect(x, 60, 8, WALL - 60);
      g.fillStyle = C('pine', 0); g.fillRect(x + 8, 60, 1, WALL - 60); if (q() < 0.3) { g.fillStyle = C('pine', 1); g.beginPath(); g.ellipse(x + 4, rr(70, WALL - 10), 1.6, 3, 0, 0, TAU); g.fill(); } }
    // alero con nieve y carámbanos, y la banda de nudos tallados
    g.fillStyle = C('pine', 1); g.fillRect(0, 48, RW, 12); knots(g, 0, 50, RW, 9, C('pine', 1), C('pine', 4));
    g.fillStyle = C('snowg', 3); g.fillRect(0, 44, RW, 5); for (let x = 0; x < RW; x += 6) { g.fillStyle = C('snowg', 4); g.beginPath(); g.ellipse(x + 3, 46, 4, 2.5, 0, 0, TAU); g.fill(); }
    for (let x = 3; x < RW; x += ri(5, 9)) { const L = ri(3, 10); g.fillStyle = C('snowg', 5); g.fillRect(x, 60, 1, L); g.fillStyle = C('snowg', 3); g.fillRect(x + 1, 60, 1, Math.max(1, L - 3)); }
    const free = x => !spec.doors.some(d => Math.abs(x - d.x) < d.w + 22);
    // escudos redondos colgados (cada uno pintado distinto)
    const PAINT = [['weave', 'bone'], ['frost', 'cloak'], ['weave2', 'ink'], ['runepaint', 'snowg']];
    for (let x = 56, k = 0; x < RW - 40; x += 46, k++) { if (!free(x)) continue; const [a, b] = PAINT[(k + spec.seed) % 4], y = 84;
      g.fillStyle = C('wood', 1); g.beginPath(); g.arc(x, y, 12, 0, TAU); g.fill();
      g.save(); g.beginPath(); g.arc(x, y, 11, 0, TAU); g.clip(); for (let i = 0; i < (k % 2 ? 2 : 4); i++) { g.fillStyle = i % 2 ? C(b, 3) : C(a, 3); g.beginPath(); g.moveTo(x, y); g.arc(x, y, 14, i * TAU / (k % 2 ? 2 : 4) + 0.3, (i + 1) * TAU / (k % 2 ? 2 : 4) + 0.3); g.closePath(); g.fill(); }
      for (let dx = -10; dx < 11; dx += 4) { g.fillStyle = 'rgba(30,16,8,0.25)'; g.fillRect(x + dx, y - 12, 1, 24); } g.restore();
      g.strokeStyle = C('iron', 2); g.lineWidth = 1.4; g.beginPath(); g.arc(x, y, 12, 0, TAU); g.stroke(); g.fillStyle = C('iron', 4); g.beginPath(); g.arc(x, y, 3, 0, TAU); g.fill(); g.fillStyle = C('iron', 5); g.fillRect(x - 1, y - 2, 1, 1);
      g.fillStyle = C('snowg', 4); g.fillRect(x - 6, y - 12, 9, 1); }
    // zócalo de piedra
    g.fillStyle = C('stone', 1); g.fillRect(0, WALL - 9, RW, 9); for (let x = 0; x < RW; x += 16) { g.fillStyle = C('stone', 3); g.fillRect(x + 1, WALL - 8, 14, 7); g.fillStyle = C('stone', 4); g.fillRect(x + 1, WALL - 8, 14, 1); }
    // portadas con marco de dragones entrelazados
    for (const D of spec.doors) { const aw = D.w, top = 34 + (54 - aw) * 0.9;
      g.fillStyle = C('pine', 1); g.beginPath(); g.moveTo(D.x - aw - 12, WALL); g.lineTo(D.x - aw - 12, top + 4); g.quadraticCurveTo(D.x, top - 26, D.x + aw + 12, top + 4); g.lineTo(D.x + aw + 12, WALL); g.closePath(); g.fill();
      for (const sx of [-1, 1]) { g.strokeStyle = C('pine', 4); g.lineWidth = 2; g.beginPath(); for (let y = WALL - 4; y > top + 2; y -= 6) { const x = D.x + sx * (aw + 6) + Math.sin(y * 0.4) * 3; y === WALL - 4 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
        g.strokeStyle = C('pine', 2); g.lineWidth = 1; g.beginPath(); for (let y = WALL - 4; y > top + 2; y -= 6) { const x = D.x + sx * (aw + 6) - Math.sin(y * 0.4) * 3; y === WALL - 4 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); }
      g.fillStyle = '#06080e'; g.beginPath(); g.moveTo(D.x - aw, WALL); g.lineTo(D.x - aw, top + 8); g.quadraticCurveTo(D.x, top - 14, D.x + aw, top + 8); g.lineTo(D.x + aw, WALL); g.closePath(); g.fill();
      for (let i = 0; i < 5; i++) { const y = WALL - 4 - i * 6, w = aw - 4 - i * 4; g.fillStyle = Col.str(Col.mix(Pal.R.pine[1], [8, 10, 16], 0.4 + i * 0.12)); g.fillRect(D.x - w, y, w * 2, 3); }
      // cabezas de dragón en las puntas del arco (como en las stavkirker)
      for (const sx of [-1, 1]) { const hx = D.x + sx * (aw + 10), hy = top - 2; g.fillStyle = C('pine', 3); g.beginPath(); g.moveTo(hx, hy + 6); g.quadraticCurveTo(hx + sx * 4, hy - 6, hx + sx * 12, hy - 8); g.lineTo(hx + sx * 9, hy - 3); g.lineTo(hx + sx * 4, hy + 6); g.closePath(); g.fill();
        g.fillStyle = C('runepaint', 2); g.fillRect(hx + sx * 9 - 1, hy - 7, 2, 1); g.fillStyle = C('snowg', 4); g.fillRect(hx + sx * 2, hy - 4, 5, 1); }
      g.fillStyle = C('snowg', 4); g.beginPath(); g.ellipse(D.x, top - 12, aw * 0.6, 3, 0, 0, TAU); g.fill(); }
    // suelo de nieve pisada: claros y huellas, tierra que asoma
    g.fillStyle = C('snowg', 3); g.fillRect(0, WALL, RW, FRONT - WALL);
    for (let i = 0; i < 46; i++) { const x = rr(SIDE, RW - SIDE), y = rr(WALL, FRONT), r = rr(20, 60); g.fillStyle = q() < 0.6 ? C('snowg', 4) : C('snowg', 2); g.globalAlpha = 0.5; g.beginPath(); g.ellipse(x, y, r, r * 0.22, 0, 0, TAU); g.fill(); g.globalAlpha = 1; g.fillStyle = C('snowg', 5); g.fillRect(x - r * 0.5, y - r * 0.22, r * 0.6, 1); }
    for (const D of spec.doors) { let x = D.x, y = WALL + 4; g.fillStyle = C('snowg', 2); g.globalAlpha = 0.55; for (let k = 0; k < 30; k++) { x = lerp(x, RW / 2, 0.06) + rr(-2, 2); y += 9; g.beginPath(); g.ellipse(x, y, 9, 3, 0, 0, TAU); g.fill(); } g.globalAlpha = 1; }
    for (let i = 0; i < 18; i++) { const x = rr(SIDE + 10, RW - SIDE - 10), y = rr(WALL + 10, FRONT - 10); g.fillStyle = C('pine', 1); g.beginPath(); g.ellipse(x, y, rr(4, 10), rr(1.5, 3), 0, 0, TAU); g.fill(); g.fillStyle = C('snowg', 1); g.fillRect(x - 3, y - 1, 5, 1); }
    for (let i = 0; i < 40; i++) { const x = rr(SIDE + 10, RW - SIDE - 10), y = rr(WALL + 10, FRONT - 10); g.fillStyle = C('snowg', 1); g.fillRect(x, y, 2, 1); g.fillRect(x + 4, y + 3, 2, 1); }
    // pasarela de tablas al centro, con nieve en los bordes
    const gx = RW / 2, pw = 46;
    g.fillStyle = C('pine', 0); g.fillRect(gx - pw - 2, WALL, pw * 2 + 4, FRONT - WALL);
    for (let y = WALL; y < FRONT; y += 9) { const v = q(); g.fillStyle = C('pine', v < 0.3 ? 2 : v < 0.8 ? 3 : 4); g.fillRect(gx - pw, y + 1, pw * 2, 7); g.fillStyle = C('pine', 5); g.fillRect(gx - pw, y + 1, pw * 2, 1); g.fillStyle = C('iron', 2); g.fillRect(gx - pw + 6, y + 4, 1, 1); g.fillRect(gx + pw - 7, y + 4, 1, 1);
      if (q() < 0.4) { g.fillStyle = C('snowg', 4); g.fillRect(gx - pw + ri(0, 60), y + 2, ri(6, 18), 2); } }
    for (const sx of [gx - pw - 4, gx + pw]) for (let y = WALL; y < FRONT; y += 5) { g.fillStyle = C('snowg', 4 + (y % 10 ? 0 : 1)); g.beginPath(); g.ellipse(sx + 2, y, 4, 3, 0, 0, TAU); g.fill(); }
    // estanques congelados: hielo con grietas y reflejos
    for (const p of spec.pools) {
      g.fillStyle = C('snowg', 5); g.beginPath(); g.ellipse(p.x, p.y + 1, p.rx + 6, p.ry + 5, 0, 0, TAU); g.fill();
      g.fillStyle = lin(g, 0, p.y - p.ry, 0, p.y + p.ry, [C('frost', 2), C('frost', 1), C('cloak', 2)]); g.beginPath(); g.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, TAU); g.fill();
      g.strokeStyle = C('frost', 4); g.lineWidth = 1; for (let k = 0; k < 5; k++) { const a = rr(0, TAU); g.beginPath(); g.moveTo(p.x + Math.cos(a) * p.rx * 0.2, p.y + Math.sin(a) * p.ry * 0.2); g.lineTo(p.x + Math.cos(a + 0.3) * p.rx * 0.6, p.y + Math.sin(a + 0.3) * p.ry * 0.6); g.lineTo(p.x + Math.cos(a) * p.rx * 0.9, p.y + Math.sin(a) * p.ry * 0.9); g.stroke(); }
      g.fillStyle = '#ffffff'; g.fillRect(p.x - p.rx * 0.5, p.y - p.ry * 0.5, p.rx * 0.4, 1); g.fillRect(p.x + p.rx * 0.2, p.y + p.ry * 0.2, p.rx * 0.2, 1); }
    // medallón del jefe: el gran nudo tallado (para el Gran Lobo) en la losa de piedra
    for (const [mx, my, big] of spec.medals) { if (!big) continue; g.fillStyle = C('stone', 2); g.beginPath(); g.ellipse(mx, my, 54, 26, 0, 0, TAU); g.fill(); g.fillStyle = C('stone', 3); g.beginPath(); g.ellipse(mx, my - 1, 50, 23, 0, 0, TAU); g.fill();
      g.strokeStyle = C('runepaint', 2); g.lineWidth = 2; for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; g.beginPath(); g.ellipse(mx + Math.cos(a) * 14, my + Math.sin(a) * 7, 18, 9, a, 0, TAU); g.stroke(); }
      g.strokeStyle = C('bone', 4); g.lineWidth = 1; g.beginPath(); g.ellipse(mx, my, 44, 20, 0, 0, TAU); g.stroke(); }
    g.fillStyle = lin(g, 0, WALL, 0, WALL + 26, ['rgba(10,16,34,0.5)', 'rgba(10,16,34,0)']); g.fillRect(0, WALL, RW, 26);
    if (spec.kind === 'boss' && !spec.plain) caveMouth(g, rr, ri);
    // lados: bancos de nieve y troncos
    for (const [x0, w] of [[0, SIDE], [RW - SIDE, SIDE]]) {
      g.fillStyle = lin(g, x0, 0, x0 + w, 0, x0 ? [C('snowg', 3), C('snowg', 4), C('snowg', 2)] : [C('snowg', 2), C('snowg', 4), C('snowg', 3)]); g.fillRect(x0, WALL - 10, w, RH - WALL + 10);
      for (let y = WALL; y < RH; y += 4) { g.fillStyle = C('snowg', ((y / 4) | 0) % 5 ? 3 : 5); g.fillRect(x0 + (x0 ? 0 : w - 3), y, 3, 3); }
      g.fillStyle = lin(g, x0 ? x0 - 16 : w, 0, x0 ? x0 : w + 16, 0, x0 ? ['rgba(10,16,34,0)', 'rgba(10,16,34,0.3)'] : ['rgba(10,16,34,0.3)', 'rgba(10,16,34,0)']); g.fillRect(x0 ? x0 - 16 : w, WALL, 16, FRONT - WALL);
    }
    // adelante: cerca de estacas con nieve
    g.fillStyle = lin(g, 0, FRONT, 0, RH, [C('snowg', 4), C('snowg', 3), C('snowg', 2)]); g.fillRect(0, FRONT, RW, RH - FRONT);
    for (let x = 4; x < RW; x += 10) { g.fillStyle = C('pine', 2); g.fillRect(x, FRONT - 4, 5, 14); g.fillStyle = C('pine', 4); g.fillRect(x, FRONT - 4, 1, 14); g.fillStyle = C('snowg', 5); g.fillRect(x - 1, FRONT - 6, 7, 3); }
    g.fillStyle = C('pine', 1); g.fillRect(0, FRONT + 2, RW, 2);
    Room.stairs(g, 'pine', 'iron');
  }
  /* la boca de la cueva del Gran Lobo: peñasco nevado que rompe la fachada, con carámbanos, huesos y huellas */
  const MOUTH = { x: 548, y: WALL + 6, w: 30 };
  function caveMouth(g, rr, ri) {
    const { x, w } = MOUTH, top = 36, base = WALL + 8;
    g.fillStyle = C('stone', 1); g.beginPath(); g.moveTo(x - 86, base); g.quadraticCurveTo(x - 80, top + 30, x - 40, top + 8); g.quadraticCurveTo(x, top - 10, x + 44, top + 6); g.quadraticCurveTo(x + 84, top + 26, x + 92, base); g.closePath(); g.fill();
    for (let i = 0; i < 26; i++) { const px = x + rr(-78, 82), py = rr(top + 6, base - 6), r = rr(6, 14); g.fillStyle = C('stone', ri(1, 3)); g.beginPath(); g.ellipse(px, py, r, r * 0.7, rr(-0.5, 0.5), 0, TAU); g.fill(); g.fillStyle = C('stone', 4); g.fillRect(Math.round(px - r * 0.5), Math.round(py - r * 0.6), Math.round(r * 0.6), 1); }
    // nieve encima del peñasco
    g.fillStyle = C('snowg', 4); g.beginPath(); g.moveTo(x - 70, top + 26); g.quadraticCurveTo(x - 40, top + 2, x, top - 6); g.quadraticCurveTo(x + 46, top + 2, x + 80, top + 24); g.quadraticCurveTo(x + 30, top + 12, x, top + 6); g.quadraticCurveTo(x - 36, top + 12, x - 70, top + 26); g.fill();
    // la boca: arco oscuro que se hunde
    g.fillStyle = lin(g, 0, base - 46, 0, base, ['#05070e', '#0b1020', '#141a2c']); g.beginPath(); g.moveTo(x - w, base); g.quadraticCurveTo(x - w - 4, base - 40, x, base - 48); g.quadraticCurveTo(x + w + 4, base - 40, x + w, base); g.closePath(); g.fill();
    g.strokeStyle = C('stone', 4); g.lineWidth = 2; g.beginPath(); g.moveTo(x - w, base); g.quadraticCurveTo(x - w - 4, base - 40, x, base - 48); g.quadraticCurveTo(x + w + 4, base - 40, x + w, base); g.stroke();
    for (let i = 0; i < 9; i++) { const ix = x - w + 6 + i * (2 * w - 12) / 8, l = rr(5, 12), iy = base - 46 + Math.abs(ix - x) * 0.55; g.fillStyle = C('frost', 3); g.beginPath(); g.moveTo(ix - 2, iy); g.lineTo(ix + 2, iy); g.lineTo(ix, iy + l); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(Math.round(ix) - 1, Math.round(iy), 1, 2); }
    // huesos y un eslabón roto a la entrada
    g.fillStyle = C('bone', 4); g.fillRect(x - 24, base + 2, 10, 2); g.fillRect(x - 25, base + 1, 2, 4); g.fillRect(x - 15, base + 1, 2, 4); g.fillRect(x + 16, base + 6, 8, 2);
    g.strokeStyle = C('iron', 2); g.lineWidth = 2; g.beginPath(); g.ellipse(x + 34, base + 4, 5, 3, 0.3, 0.5, TAU - 0.4); g.stroke();
  }
  /* la cueva del lobo (segunda fase): paredes de hielo azul, el techo con carámbanos, un hueco por donde entra la luna,
     el suelo de nieve dura con huesos y los eslabones gigantes de las cadenas que rompió */
  function paintCave(g, spec) {
    const q = mulberry(spec.seed * 13 + 9), rr = (a, b) => a + (b - a) * q(), ri = (a, b) => Math.floor(rr(a, b + 1));
    g.fillStyle = '#05070e'; g.fillRect(0, 0, RW, RH);
    // la pared del fondo: hielo en columnas, con vetas claras
    g.fillStyle = lin(g, 0, 0, 0, WALL, [C('night', 0), C('cloak', 1), C('frost', 0)]); g.fillRect(0, 0, RW, WALL);
    for (let x = -10; x < RW; x += ri(14, 26)) { const w = rr(10, 22), top = rr(8, 40); g.fillStyle = lin(g, x, 0, x + w, 0, [C('cloak', 2), C('frost', 1), C('cloak', 1)]); g.beginPath(); g.moveTo(x, WALL); g.lineTo(x + w * 0.2, top); g.lineTo(x + w * 0.7, top - rr(4, 10)); g.lineTo(x + w, WALL); g.closePath(); g.fill();
      g.fillStyle = C('frost', 3); g.fillRect(Math.round(x + w * 0.35), Math.round(top + 4), 1, Math.round((WALL - top) * 0.6)); }
    // carámbanos del techo
    for (let x = 0; x < RW; x += ri(6, 14)) { const l = rr(6, 26); g.fillStyle = C('frost', ri(1, 3)); g.beginPath(); g.moveTo(x - 3, 0); g.lineTo(x + 3, 0); g.lineTo(x, l); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(x, 1, 1, Math.round(l * 0.4)); }
    // la salida (el túnel) donde la torre pone su puerta
    for (const D of spec.doors) { g.fillStyle = lin(g, 0, WALL - 60, 0, WALL, ['#020306', '#0a0e18']); g.beginPath(); g.moveTo(D.x - D.w, WALL); g.quadraticCurveTo(D.x - D.w, WALL - 56, D.x, WALL - 62); g.quadraticCurveTo(D.x + D.w, WALL - 56, D.x + D.w, WALL); g.closePath(); g.fill();
      g.strokeStyle = C('frost', 2); g.lineWidth = 2; g.stroke(); }
    // el suelo: nieve dura y hielo, con charcos helados y piedras
    g.fillStyle = lin(g, 0, WALL, 0, FRONT, [C('cloak', 2), C('snowg', 1), C('snowg', 2)]); g.fillRect(SIDE, WALL, RW - SIDE * 2, FRONT - WALL);
    for (let i = 0; i < 60; i++) { const x = rr(SIDE + 10, RW - SIDE - 10), y = rr(WALL + 10, FRONT - 10); g.fillStyle = C('snowg', ri(1, 3)); g.beginPath(); g.ellipse(x, y, rr(8, 22), rr(3, 7), 0, 0, TAU); g.fill(); }
    for (let i = 0; i < 5; i++) { const x = rr(90, RW - 90), y = rr(WALL + 50, FRONT - 40), rx = rr(22, 40); g.fillStyle = lin(g, 0, y - 8, 0, y + 8, [C('frost', 2), C('frost', 1)]); g.beginPath(); g.ellipse(x, y, rx, rx * 0.36, 0, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(Math.round(x - rx * 0.4), Math.round(y - 2), Math.round(rx * 0.3), 1); }
    for (let i = 0; i < 30; i++) { const x = rr(SIDE + 10, RW - SIDE - 10), y = rr(WALL + 12, FRONT - 8); g.fillStyle = C('stone', ri(1, 3)); g.beginPath(); g.ellipse(x, y, rr(2, 6), rr(1.5, 3), 0, 0, TAU); g.fill(); }
    // huesos esparcidos
    for (let i = 0; i < 12; i++) { const x = rr(80, RW - 80), y = rr(WALL + 30, FRONT - 20), a = rr(-0.6, 0.6), l = rr(8, 16); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = C('bone', 3); g.fillRect(-l / 2, -1, l, 2); g.fillStyle = C('bone', 4); g.fillRect(-l / 2 - 1, -2, 2, 4); g.fillRect(l / 2 - 1, -2, 2, 4); g.restore(); }
    // los eslabones gigantes de Leyding y Dromi, rotos en el suelo
    for (const [cx, cy, a] of [[150, 300, 0.3], [178, 312, -0.2], [520, 250, 0.5], [548, 262, -0.4], [566, 250, 1.2]]) { g.save(); g.translate(cx, cy); g.rotate(a);
      g.strokeStyle = C('iron', 0); g.lineWidth = 7; g.beginPath(); g.ellipse(0, 0, 16, 9, 0, 0.3, TAU - 0.1); g.stroke(); g.strokeStyle = C('iron', 2); g.lineWidth = 4; g.stroke(); g.strokeStyle = C('iron', 4); g.lineWidth = 1; g.beginPath(); g.ellipse(0, -1, 16, 9, 0, PI + 0.3, TAU - 0.2); g.stroke(); g.restore(); }
    // la luz de la luna que entra por un hueco del techo (mancha clara en el suelo)
    g.fillStyle = 'rgba(220,236,255,0.18)'; g.beginPath(); g.ellipse(RW / 2, 270, 90, 34, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(240,248,255,0.14)'; g.beginPath(); g.ellipse(RW / 2, 270, 56, 20, 0, 0, TAU); g.fill();
    // paredes de los lados (roca) y el borde de adelante
    for (const [x0, w] of [[0, SIDE + 6], [RW - SIDE - 6, SIDE + 6]]) { g.fillStyle = lin(g, x0, 0, x0 + w, 0, x0 ? [C('stone', 2), C('stone', 1), C('night', 0)] : [C('night', 0), C('stone', 1), C('stone', 2)]); g.fillRect(x0, WALL - 10, w, RH);
      for (let y = WALL; y < RH; y += ri(10, 18)) { g.fillStyle = C('stone', 3); g.fillRect(x0 + (x0 ? 1 : w - 4), y, 3, 1); } }
    g.fillStyle = lin(g, 0, FRONT, 0, RH, [C('stone', 2), C('stone', 1), '#05070e']); g.fillRect(0, FRONT, RW, RH - FRONT);
    for (let x = -4; x < RW; x += ri(10, 20)) { g.fillStyle = C('stone', ri(2, 3)); g.beginPath(); g.ellipse(x, FRONT + 2, rr(8, 14), rr(4, 7), 0, 0, TAU); g.fill(); g.fillStyle = C('snowg', 3); g.fillRect(x - 5, FRONT - 3, 10, 2); }
    g.fillStyle = lin(g, 0, WALL, 0, WALL + 30, ['rgba(4,6,14,0.6)', 'rgba(4,6,14,0)']); g.fillRect(0, WALL, RW, 30);
  }
  function crystalSprite(k) {
    return Pix.bake(28, 34, g => { g.translate(14, 32); const sp = (x, h, w, a) => { g.save(); g.translate(x, 0); g.rotate(a); g.fillStyle = lin(g, -w, 0, w, 0, [C('frost', 1), C('frost', 4), C('cloak', 2)]); g.beginPath(); g.moveTo(-w, 0); g.lineTo(-w * 0.6, -h * 0.8); g.lineTo(0, -h); g.lineTo(w * 0.6, -h * 0.8); g.lineTo(w, 0); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(-1, Math.round(-h + 3), 1, Math.round(h * 0.6)); g.restore(); };
      sp(-7, 12 + k * 2, 3.4, -0.4); sp(6, 15, 3.4, 0.35); sp(0, 24 + k * 3, 5, 0.05); g.fillStyle = C('stone', 2); g.fillRect(-10, -2, 20, 3); }, { pal: Pal.set('frost', 'cloak', 'stone'), dither: 0.1, outline: true, rim: 0.4 });
  }
  function makeSpec(kind, seed, nDoors) {
    const q = mulberry(seed + 3100); const r = (a, b) => a + (b - a) * q();
    const doors = Room.doorsFor(kind, nDoors);
    const pools = []; if (kind === 'fight') { const n = q() < 0.5 ? 2 : 3; for (let i = 0; i < n; i++) pools.push({ x: Math.round(r(110, RW - 110)), y: Math.round(r(WALL + 70, FRONT - 50)), rx: Math.round(r(30, 46)), ry: Math.round(r(13, 19)) });
      pools.forEach(p => { if (Math.abs(p.x - RW / 2) < 110) p.x += p.x < RW / 2 ? -115 : 115; }); }
    const medals = kind === 'boss' ? [[RW / 2, 300, true]] : [];
    return { kind, seed, doors, pools, medals };
  }
  let statics = null;
  function build(kind = 'fight', seed = 77, nDoors = 2, opt) {
    const spec = makeSpec(kind, seed, nDoors); spec.plain = !!(opt && opt.plain); // (la Subida: el piso del jefe, pero sin la quebrada ni la cueva)
    const bg = Pix.canvas(RW, RH), g = bg.getContext('2d');
    paint(g, spec);
    Pix.process(bg, { pal: Pal.set('pine', 'snowg', 'night', 'aurora', 'needle', 'runepaint', 'stone', 'iron', 'frost', 'cloak', 'wood', 'weave', 'weave2', 'bone', 'ink').concat(Pal.R.void, [[8, 10, 18], [20, 24, 40]]), dither: 0.35, alpha: 1, pop: 0.16 });
    if (!statics) statics = { fire: Room.fireFrames(), pines: [pineSprite(4), pineSprite(9)], rune: runestoneSprite(), basket: basketSprite(), camp: Room.campSprite() };
    const S = statics, props = [], lights = [];
    const basket = (x, y) => { props.push({ x, y, img: S.basket, ox: 12, oy: 40, fire: true, fireY: 32, shadow: 9 }); lights.push({ x, y: y - 34, r: 150, c: [255, 160, 80], a: 1, flick: true }); };
    const pine = (x, y, k) => props.push({ x, y, img: S.pines[k], ox: 32, oy: 124, shadow: 18 });
    pine(40, WALL + 26, 0); pine(RW - 40, WALL + 26, 1); pine(38, FRONT - 2, 1); pine(RW - 38, FRONT - 2, 0);
    if (spec.doors.length === 1 && kind !== 'boss') props.push({ x: RW / 2 - 92, y: WALL + 22, img: S.rune, ox: 18, oy: 54, shadow: 14 }, { x: RW / 2 + 92, y: WALL + 22, img: Pix.flip(S.rune), ox: 18, oy: 54, shadow: 14 });
    else props.push({ x: 120, y: FRONT - 40, img: S.rune, ox: 18, oy: 54, shadow: 14 });
    if (kind === 'boss') { basket(124, WALL + 34); basket(430, WALL + 34); basket(112, FRONT - 34); basket(RW - 112, FRONT - 34); } // (a la derecha del fondo está la boca de la cueva)
    else if (spec.doors.length === 2) { basket(RW / 2 - 64, WALL + 28); basket(RW / 2 + 64, WALL + 28); basket(170, 358); basket(RW - 150, 358); }
    else if (spec.doors.length === 3) { basket(RW / 2 - 102, WALL + 28); basket(RW / 2 + 102, WALL + 28); basket(170, 358); basket(RW - 150, 358); }
    else { basket(RW / 2 - 140, WALL + 28); basket(RW / 2 + 140, WALL + 28); basket(170, 358); basket(RW - 150, 358); }
    if (kind === 'camp') { props.push({ x: RW / 2, y: 290, img: S.camp, ox: 30, oy: 20, fire: 'camp', shadow: 22 }); lights.push({ x: RW / 2, y: 280, r: 220, c: [255, 150, 70], a: 1, flick: true }); }
    // la aurora ilumina desde arriba (verde que se mueve: la anima Poderes con la vida del lugar)
    lights.push({ x: RW / 2, y: WALL + 40, r: 380, c: [120, 255, 200], a: 0.22, aurora: true });
    for (const D of spec.doors) lights.push({ x: D.x, y: WALL - 20, r: 80, c: [255, 180, 110], a: 0.2 });
    return { id: 'norte', kind, name: 'Escandinavia', n: 5, RW, RH, bg, props, lights, pools: spec.pools, fire: S.fire, doors: spec.doors.map(d => Object.assign({ open: kind === 'camp', reward: null }, d)),
      bounds: [SIDE + 14, RW - SIDE - 14, WALL + 14, FRONT - 6], ambient: kind === 'boss' ? [112, 128, 160] : [124, 140, 172], sun: false,
      grade: { tint: [160, 200, 255], amt: 0.06, vig: 0.7 }, spawn: { x: RW / 2, y: WALL + 10 }, mouth: kind === 'boss' && !spec.plain ? MOUTH : null, cave: kind === 'boss' && !spec.plain ? caveOf(spec, S) : null };
  }
  // la cueva (la misma sala por dentro: se cambia el fondo, la utilería y las luces cuando el lobo huye y lo siguen)
  function caveOf(spec, S) {
    const bg = Pix.canvas(RW, RH), g = bg.getContext('2d'); paintCave(g, spec);
    Pix.process(bg, { pal: Pal.set('snowg', 'night', 'stone', 'iron', 'frost', 'cloak', 'bone', 'ink').concat(Pal.R.void, [[5, 7, 14], [10, 14, 24], [2, 3, 6]]), dither: 0.35, alpha: 1, pop: 0.18 });
    if (!S.crys) S.crys = [crystalSprite(0), crystalSprite(2)];
    const props = [], lights = [];
    for (const [x, y, k] of [[70, 170, 0], [RW - 70, 190, 1], [96, 372, 1], [RW - 92, 360, 0], [250, 150, 1], [430, 146, 0]]) { props.push({ x, y, img: S.crys[k], ox: 14, oy: 32, shadow: 10 }); lights.push({ x, y: y - 16, r: 120, c: [120, 200, 255], a: 0.75 }); }
    lights.push({ x: RW / 2, y: 270, r: 200, c: [210, 228, 255], a: 0.75 });
    return { bg, props, lights, ambient: [62, 74, 110], grade: { tint: [140, 180, 255], amt: 0.1, vig: 0.85 } };
  }
  return { build, MOUTH };
})();
