/* =========================================================================
   LA CIMA (piso 7) — lo alto de la Torre de Babel, de noche: una plataforma
   de mármol blanco con incrustaciones de oro (la estrella de siete puntas,
   una por cada piso), el borde roto y, alrededor, el cielo estrellado con
   ruinas de todos los pisos flotando: un trozo de la Puerta de Ishtar, una
   columna egipcia, un rostro del Bayon, una puerta inca, un poste de
   dragón nórdico y un arco de azulejos persas. Las puertas son marcos de
   oro que se abren sobre las estrellas; los «estanques» son pozos de cielo.
   ========================================================================= */
const Cima = (() => {
  const RW = 672, RH = 416, CAP = 18, WALL = 118, FRONT = 398, SIDE = 22;
  const C = (n, i) => Pal.c(n, i);
  Object.assign(Pal.R, { marble: Col.ramp('#d8d2c8', 6, { lo: 0.3, hi: 0.98, shift: 8 }), cosmos: Col.ramp('#1a1640', 5, { lo: 0.03, hi: 0.36, shift: 10 }), nebula: Col.ramp('#7a4ab8', 4, { lo: 0.2, hi: 0.66 }) });
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; };
  function stars(g, q, x0, y0, w, h, n) { for (let i = 0; i < n; i++) { const x = Math.round(x0 + q() * w), y = Math.round(y0 + q() * h), v = q(); g.fillStyle = v < 0.1 ? '#ffffff' : v < 0.4 ? C('marble', 5) : C('nebula', 3); g.fillRect(x, y, 1, 1); if (v < 0.04) { g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } } }
  /* las ruinas flotantes (dibujadas en el fondo, con un brillo de borde) */
  function ruin(g, k, x, y) { g.save(); g.translate(x, y);
    const rim = () => { g.fillStyle = 'rgba(200,190,255,0.35)'; };
    if (k === 0) { // un trozo de la Puerta de Ishtar con su león
      g.fillStyle = C('glaze', 2); g.beginPath(); g.moveTo(-22, -10); g.lineTo(18, -14); g.lineTo(24, 6); g.lineTo(-4, 12); g.lineTo(-20, 6); g.closePath(); g.fill();
      for (let yy = -10; yy < 10; yy += 4) { g.fillStyle = C('glaze', 1); g.fillRect(-20, yy, 42, 1); } g.fillStyle = C('gold', 4); g.fillRect(-8, -4, 14, 5); g.fillRect(-7, 1, 2, 3); g.fillRect(3, 1, 2, 3); g.fillRect(5, -7, 4, 4); rim(); g.fillRect(-20, -11, 38, 1); }
    else if (k === 1) { // columna egipcia papiriforme, inclinada
      g.rotate(0.35); g.fillStyle = lin(g, -6, 0, 6, 0, [C('sand', 2), C('sand', 4), C('sand', 3)]); g.fillRect(-6, -26, 12, 40); g.fillStyle = C('sand', 5); g.beginPath(); g.moveTo(-10, -26); g.quadraticCurveTo(0, -38, 10, -26); g.closePath(); g.fill();
      for (let yy = -20; yy < 12; yy += 8) { g.fillStyle = C('faience', 3); g.fillRect(-6, yy, 12, 2); } rim(); g.fillRect(-6, -26, 1, 40); }
    else if (k === 2) { // rostro del Bayon
      g.fillStyle = lin(g, 0, -16, 0, 16, [C('khmer', 5), C('khmer', 3)]); g.beginPath(); g.ellipse(0, 0, 13, 16, 0, 0, TAU); g.fill(); g.fillStyle = C('khmer', 1); g.fillRect(-8, -3, 5, 1); g.fillRect(3, -3, 5, 1); g.fillRect(-1, 0, 2, 6);
      g.beginPath(); g.strokeStyle = C('khmer', 1); g.moveTo(-5, 10); g.quadraticCurveTo(0, 13, 5, 10); g.stroke(); for (let i = 0; i < 3; i++) { g.fillStyle = C('khmer', 4 - i % 2); g.fillRect(-10 + i * 2, -19 - i * 3, 20 - i * 4, 3); } rim(); g.fillRect(-12, -6, 1, 12); }
    else if (k === 3) { // puerta trapezoidal inca
      g.fillStyle = C('andstone', 3); g.fillRect(-20, -22, 40, 36); g.fillStyle = '#100c18'; g.beginPath(); g.moveTo(-6, -14); g.lineTo(6, -14); g.lineTo(9, 14); g.lineTo(-9, 14); g.closePath(); g.fill();
      for (const [xx, yy] of [[-18, -20], [8, -20], [-18, -2], [10, 0]]) { g.fillStyle = C('andstone', 5); g.fillRect(xx, yy, 8, 1); } g.fillStyle = C('andstone', 1); g.fillRect(-20, 13, 40, 2); rim(); g.fillRect(-20, -23, 40, 1); }
    else if (k === 4) { // poste de dragón nórdico
      g.rotate(-0.25); g.fillStyle = lin(g, -4, 0, 4, 0, [C('pine', 1), C('pine', 3)]); g.fillRect(-4, -10, 8, 34); g.fillStyle = C('pine', 3); g.beginPath(); g.moveTo(-4, -10); g.quadraticCurveTo(0, -26, 14, -28); g.lineTo(10, -20); g.lineTo(4, -12); g.closePath(); g.fill();
      g.fillStyle = C('runepaint', 2); g.fillRect(10, -27, 2, 1); for (let yy = -6; yy < 22; yy += 5) { g.fillStyle = C('pine', 4); g.fillRect(-3, yy, 6, 1); } rim(); g.fillRect(-4, -10, 1, 34); }
    else { // arco de azulejos persa
      g.fillStyle = C('cobalt', 1); g.fillRect(-18, -24, 36, 38); g.fillStyle = C('tile', 3); g.beginPath(); g.moveTo(-12, 14); g.lineTo(-12, -6); g.quadraticCurveTo(-12, -18, 0, -22); g.quadraticCurveTo(12, -18, 12, -6); g.lineTo(12, 14); g.closePath(); g.fill();
      g.fillStyle = '#0c0818'; g.beginPath(); g.moveTo(-8, 14); g.lineTo(-8, -4); g.quadraticCurveTo(-8, -14, 0, -17); g.quadraticCurveTo(8, -14, 8, -4); g.lineTo(8, 14); g.closePath(); g.fill(); g.fillStyle = C('gold', 4); g.fillRect(-18, -24, 36, 1); rim(); g.fillRect(-18, -24, 1, 38); }
    g.restore();
  }
  // fuego de estrellas: las llamas de siempre, llevadas al azul y blanco
  function starFire(frames) { return frames.map(c => { const n = Pix.canvas(c.width, c.height), g = n.getContext('2d'); g.drawImage(c, 0, 0); const im = g.getImageData(0, 0, n.width, n.height), d = im.data;
    for (let i = 0; i < d.length; i += 4) { const r = d[i], gg = d[i + 1], b = d[i + 2]; d[i] = Math.min(255, b * 0.6 + gg * 0.35); d[i + 1] = Math.min(255, gg * 0.8 + 30); d[i + 2] = Math.min(255, r + 20); } g.putImageData(im, 0, 0); return n; }); }
  /* ---------- piezas horneadas ---------- */
  function stumpSprite(seed) {
    return Pix.bake(28, 46, g => { const q = mulberry(seed); g.translate(14, 44);
      g.fillStyle = C('marble', 2); g.fillRect(-11, -5, 22, 5); g.fillStyle = lin(g, -8, 0, 8, 0, [C('marble', 2), C('marble', 5), C('marble', 3)]);
      g.beginPath(); g.moveTo(-8, -5); g.lineTo(-8, -26 - q() * 8); g.lineTo(-3, -30 - q() * 10); g.lineTo(2, -24 - q() * 6); g.lineTo(8, -32 - q() * 8); g.lineTo(8, -5); g.closePath(); g.fill();
      for (let x = -6; x < 8; x += 4) { g.fillStyle = C('marble', 1); g.fillRect(x, -24, 1, 19); } g.fillStyle = C('gold', 4); g.fillRect(-9, -8, 18, 2); },
      { pal: Pal.set('marble', 'gold'), dither: 0.25, outline: true, rim: 0.4, rimCol: [220, 210, 255] });
  }
  // brasero de fuego de estrellas (llama blanca azulada)
  function brazierSprite() {
    return Pix.bake(24, 34, g => { g.translate(12, 32);
      g.fillStyle = C('gold', 2); g.fillRect(-7, -3, 14, 3); g.fillStyle = lin(g, -3, 0, 3, 0, [C('gold', 2), C('gold', 5)]); g.fillRect(-2, -20, 4, 17);
      g.fillStyle = lin(g, -9, 0, 9, 0, [C('gold', 1), C('gold', 5), C('gold', 2)]); g.beginPath(); g.moveTo(-9, -26); g.lineTo(9, -26); g.lineTo(5, -20); g.lineTo(-5, -20); g.closePath(); g.fill(); g.fillStyle = C('gold', 6); g.fillRect(-8, -26, 16, 1); },
      { pal: Pal.set('gold'), dither: 0.2, outline: true, rim: 0.3 });
  }
  /* ---------- el fondo ---------- */
  function paint(g, spec) {
    const q = mulberry(spec.seed * 17 + 9), rr = (a, b) => a + (b - a) * q(), ri = (a, b) => Math.floor(rr(a, b + 1));
    // el cielo: de noche, con nebulosa y estrellas, en todo el fondo
    g.fillStyle = lin(g, 0, 0, 0, RH, [C('cosmos', 0), C('cosmos', 1), C('cosmos', 2), C('cosmos', 1)]); g.fillRect(0, 0, RW, RH);
    for (let i = 0; i < 9; i++) { const x = rr(0, RW), y = rr(0, WALL + 20), r = rr(30, 80); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(122,74,184,0.28)'); gr.addColorStop(1, 'rgba(122,74,184,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    stars(g, q, 0, 0, RW, RH, 380);
    // las ruinas de los seis pisos, flotando detrás de la plataforma
    const spots = [[70, 52], [180, 34], [300, 62], [420, 30], [540, 56], [620, 28]].map(([x, y]) => [x + rr(-12, 12), y + rr(-6, 6)]);
    spots.forEach(([x, y], k) => { if (spec.doors.some(d => Math.abs(x - d.x) < d.w + 20) && y > 40) y -= 16; ruin(g, (k + spec.seed) % 6, x, y); });
    // la plataforma de mármol (el borde de atrás, roto en almenas)
    g.fillStyle = C('marble', 1); g.fillRect(SIDE - 6, WALL - 18, RW - SIDE * 2 + 12, 18);
    for (let x = SIDE - 6; x < RW - SIDE + 6; x += 14) { const h = ri(6, 16); g.fillStyle = C('marble', 3); g.fillRect(x, WALL - 18 - h, 12, h); g.fillStyle = C('marble', 5); g.fillRect(x, WALL - 18 - h, 12, 1); g.fillStyle = C('marble', 1); g.fillRect(x + 11, WALL - 18 - h, 1, h); }
    g.fillStyle = C('gold', 3); g.fillRect(SIDE - 6, WALL - 3, RW - SIDE * 2 + 12, 2);
    // las puertas: marcos de oro que se abren sobre las estrellas
    for (const D of spec.doors) { const aw = D.w, top = 30 + (54 - aw) * 0.9;
      g.fillStyle = C('gold', 2); g.fillRect(D.x - aw - 8, top - 8, aw * 2 + 16, WALL - top + 8); g.fillStyle = C('gold', 4); g.fillRect(D.x - aw - 8, top - 8, aw * 2 + 16, 2);
      g.fillStyle = lin(g, 0, top, 0, WALL, [C('cosmos', 0), C('nebula', 0), C('cosmos', 1)]); g.fillRect(D.x - aw, top, aw * 2, WALL - top); stars(g, q, D.x - aw, top, aw * 2, WALL - top, 18);
      for (let i = 0; i < 3; i++) { g.fillStyle = C('gold', 5); g.fillRect(D.x - aw - 6 + i * 2, top - 6 + i * 2, 1, WALL - top - i * 2); g.fillRect(D.x + aw + 5 - i * 2, top - 6 + i * 2, 1, WALL - top - i * 2); }
      g.fillStyle = C('gold', 5); g.beginPath(); for (let k = 0; k < 14; k++) { const a = k / 14 * TAU - PI / 2, r = k % 2 ? 2.4 : 5.5; g.lineTo(D.x + Math.cos(a) * r, top - 14 + Math.sin(a) * r); } g.closePath(); g.fill(); }
    // el suelo: mármol en grandes losas, vetas, juntas de oro
    // tablero de mármol claro y mármol gris perla, con vetas y juntas finas de oro
    for (let y = WALL, row = 0; y < FRONT; y += 26, row++) for (let x = SIDE, col = 0; x < RW - SIDE; x += 40, col++) {
      const dark = (row + col) % 2, base = dark ? 3 : 5; g.fillStyle = C('marble', base); g.fillRect(x, y, 40, 26);
      g.fillStyle = lin(g, x, y, x + 40, y + 26, ['rgba(255,255,255,0.14)', 'rgba(0,0,0,0)', 'rgba(40,30,80,0.12)']); g.fillRect(x, y, 40, 26);
      g.strokeStyle = C('marble', dark ? 2 : 3); g.lineWidth = 1; g.beginPath(); g.moveTo(x + rr(2, 14), y + rr(2, 24)); g.quadraticCurveTo(x + rr(14, 26), y + rr(2, 24), x + rr(26, 38), y + rr(2, 24)); g.stroke();
      g.fillStyle = C('gold', 4); g.fillRect(x, y, 40, 1); g.fillRect(x, y, 1, 26); g.fillStyle = C('marble', 6); g.fillRect(x + 1, y + 1, 38, 1); }
    // la estrella de siete puntas incrustada (una punta por piso)
    const sx = RW / 2, sy = 262; g.strokeStyle = C('gold', 4); g.lineWidth = 2; g.beginPath(); for (let k = 0; k <= 7; k++) { const a = (k * 3 / 7) * TAU - PI / 2; const x = sx + Math.cos(a) * 120, y = sy + Math.sin(a) * 120 * 0.45; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    g.strokeStyle = C('gold', 5); g.lineWidth = 1; g.beginPath(); g.ellipse(sx, sy, 128, 58, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(sx, sy, 136, 62, 0, 0, TAU); g.stroke();
    // pozos de cielo (los estanques de la Cima)
    for (const p of spec.pools) { g.fillStyle = C('gold', 3); g.beginPath(); g.ellipse(p.x, p.y + 1, p.rx + 5, p.ry + 4, 0, 0, TAU); g.fill(); g.fillStyle = C('marble', 2); g.beginPath(); g.ellipse(p.x, p.y, p.rx + 3, p.ry + 2.5, 0, 0, TAU); g.fill();
      g.save(); g.beginPath(); g.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, TAU); g.clip(); g.fillStyle = lin(g, 0, p.y - p.ry, 0, p.y + p.ry, [C('cosmos', 0), C('nebula', 0), C('cosmos', 2)]); g.fillRect(p.x - p.rx, p.y - p.ry, p.rx * 2, p.ry * 2); stars(g, q, p.x - p.rx, p.y - p.ry, p.rx * 2, p.ry * 2, 26); g.restore(); }
    // medallón del jefe: el sello del Arquitecto (un ojo en un zigurat)
    for (const [mx, my, big] of spec.medals) { if (!big) continue; for (let i = 0; i < 4; i++) { g.fillStyle = C('gold', 2 + i); g.fillRect(mx - 40 + i * 9, my + 8 - i * 7, 80 - i * 18, 7); } g.fillStyle = C('marble', 5); g.beginPath(); g.ellipse(mx, my - 22, 8, 4, 0, 0, TAU); g.fill(); g.fillStyle = C('cosmos', 1); g.fillRect(mx - 2, my - 24, 4, 4); }
    g.fillStyle = lin(g, 0, WALL, 0, WALL + 24, ['rgba(10,8,30,0.45)', 'rgba(10,8,30,0)']); g.fillRect(0, WALL, RW, 24);
    // los bordes de la plataforma: rotos, y el cielo por debajo
    for (const [x0, w] of [[0, SIDE], [RW - SIDE, SIDE]]) {
      g.fillStyle = C('cosmos', 1); g.fillRect(x0, WALL - 18, w, RH - WALL + 18); stars(g, q, x0, WALL, w, RH - WALL, 30);
      const ex = x0 ? x0 : w - 7; for (let y = WALL - 18; y < FRONT; y += 9) { g.fillStyle = C('marble', 2 + ((y / 9 | 0) % 2)); g.fillRect(ex + ri(-1, 1), y, 7, 9); } g.fillStyle = C('gold', 3); g.fillRect(x0 ? x0 : w - 1, WALL, 1, FRONT - WALL);
      g.fillStyle = lin(g, x0 ? x0 - 16 : w, 0, x0 ? x0 : w + 16, 0, x0 ? ['rgba(10,8,30,0)', 'rgba(10,8,30,0.4)'] : ['rgba(10,8,30,0.4)', 'rgba(10,8,30,0)']); g.fillRect(x0 ? x0 - 16 : w, WALL, 16, FRONT - WALL);
    }
    g.fillStyle = C('cosmos', 1); g.fillRect(0, FRONT, RW, RH - FRONT); stars(g, q, 0, FRONT + 4, RW, RH - FRONT, 40);
    for (let x = 0; x < RW; x += 12) { g.fillStyle = C('marble', 3 + ((x / 12 | 0) % 2)); g.fillRect(x, FRONT - 1, 12, 4 + ri(0, 3)); } g.fillStyle = C('gold', 4); g.fillRect(0, FRONT - 1, RW, 1);
    Room.stairs(g, 'marble', 'gold');
  }
  function makeSpec(kind, seed, nDoors) {
    const q = mulberry(seed + 4500); const r = (a, b) => a + (b - a) * q();
    const doors = Room.doorsFor(kind, nDoors);
    const pools = []; if (kind === 'fight') { const n = q() < 0.5 ? 2 : 3; for (let i = 0; i < n; i++) pools.push({ x: Math.round(r(110, RW - 110)), y: Math.round(r(WALL + 70, FRONT - 50)), rx: Math.round(r(26, 40)), ry: Math.round(r(12, 17)) });
      pools.forEach(p => { if (Math.abs(p.x - RW / 2) < 110) p.x += p.x < RW / 2 ? -115 : 115; }); }
    const medals = kind === 'boss' ? [[RW / 2, 270, true]] : [];
    return { kind, seed, doors, pools, medals };
  }
  let statics = null;
  function build(kind = 'fight', seed = 77, nDoors = 2) {
    const spec = makeSpec(kind, seed, nDoors);
    const bg = Pix.canvas(RW, RH), g = bg.getContext('2d');
    paint(g, spec);
    Pix.process(bg, { pal: Pal.set('marble', 'cosmos', 'nebula', 'gold', 'glaze', 'sand', 'faience', 'khmer', 'andstone', 'pine', 'runepaint', 'cobalt', 'tile').concat(Pal.R.void, [[6, 4, 20], [16, 12, 40]]), dither: 0.35, alpha: 1, pop: 0.14 });
    if (!statics) statics = { fire: Room.fireFrames(), starFire: starFire(Room.fireFrames()), stumps: [stumpSprite(2), stumpSprite(7)], br: brazierSprite(), camp: Room.campSprite() };
    const S = statics, props = [], lights = [];
    const brazier = (x, y) => { props.push({ x, y, img: S.br, ox: 12, oy: 32, fire: true, fireY: 24, shadow: 8, star: true }); lights.push({ x, y: y - 28, r: 140, c: [180, 200, 255], a: 0.9, flick: true }); };
    const stump = (x, y, k) => props.push({ x, y, img: S.stumps[k], ox: 14, oy: 44, shadow: 11 });
    stump(46, WALL + 28, 0); stump(RW - 46, WALL + 28, 1); stump(44, FRONT - 8, 1); stump(RW - 44, FRONT - 8, 0);
    if (kind === 'boss') { brazier(124, WALL + 34); brazier(RW - 124, WALL + 34); brazier(112, FRONT - 34); brazier(RW - 112, FRONT - 34); }
    else if (spec.doors.length === 2) { brazier(RW / 2 - 64, WALL + 28); brazier(RW / 2 + 64, WALL + 28); brazier(150, 358); brazier(RW - 150, 358); }
    else if (spec.doors.length === 3) { brazier(RW / 2 - 102, WALL + 28); brazier(RW / 2 + 102, WALL + 28); brazier(150, 358); brazier(RW - 150, 358); }
    else { brazier(RW / 2 - 140, WALL + 28); brazier(RW / 2 + 140, WALL + 28); brazier(150, 358); brazier(RW - 150, 358); }
    if (kind === 'camp') { props.push({ x: RW / 2, y: 290, img: S.camp, ox: 30, oy: 20, fire: 'camp', shadow: 22 }); lights.push({ x: RW / 2, y: 280, r: 210, c: [255, 160, 90], a: 1, flick: true }); }
    lights.push({ x: RW / 2, y: 262, r: 300, c: [200, 190, 255], a: 0.3 });
    for (const D of spec.doors) lights.push({ x: D.x, y: WALL - 20, r: 90, c: [170, 150, 255], a: 0.3 });
    return { id: 'cima', kind, name: 'La Cima', n: 7, RW, RH, bg, props, lights, pools: spec.pools, fire: S.fire, starFire: S.starFire, doors: spec.doors.map(d => Object.assign({ open: kind === 'camp', reward: null }, d)),
      bounds: [SIDE + 14, RW - SIDE - 14, WALL + 14, FRONT - 6], ambient: kind === 'boss' ? [120, 116, 160] : [136, 132, 176], sun: false,
      grade: { tint: [170, 160, 255], amt: 0.07, vig: 0.72 }, spawn: { x: RW / 2, y: WALL + 10 } };
  }
  return { build };
})();
