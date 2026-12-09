/* =========================================================================
   SALA DE PERSIA (piso 6) — un jardín persa como en las miniaturas (el
   chahar bagh de Isfahán o Kashán): fachada de azulejos turquesa y cobalto
   con estrellas de lacería (girih), banda de caligrafía, cornisa de
   mocárabes, paneles de espejitos (ayeneh-kari) que destellan, puertas de
   arco apuntado; suelo de losas de barro cocido con estrellas de azulejo, el
   paseo central con su canal de agua, estanques octogonales con su chorro,
   cipreses y rosales.
   ========================================================================= */
const Persia = (() => {
  const RW = 672, RH = 416, CAP = 18, WALL = 118, FRONT = 398, SIDE = 22;
  const C = (n, i) => Pal.c(n, i);
  Object.assign(Pal.R, { brick: Col.ramp('#c8865a', 6, { lo: 0.12, hi: 0.86, shift: 14 }), cypress: Col.ramp('#2a5a34', 5, { lo: 0.05, hi: 0.5 }), rose: Col.ramp('#d8466a', 4, { lo: 0.3, hi: 0.82 }),
    mirror: Col.ramp('#b8c8d8', 4, { lo: 0.5, hi: 0.99 }), pwater: Col.ramp('#2aa0c0', 5, { lo: 0.12, hi: 0.84 }) });
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; };
  // estrella de ocho puntas (la de los azulejos)
  function star8(g, x, y, r, col, inner) { g.fillStyle = col; g.beginPath(); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, rr2 = k % 2 ? r * 0.62 : r; g.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } g.closePath(); g.fill(); if (inner) { g.fillStyle = inner; g.beginPath(); g.arc(x, y, r * 0.3, 0, TAU); g.fill(); } }
  /* ---------- piezas horneadas ---------- */
  function cypressSprite(seed) {
    return Pix.bake(30, 128, g => { const q = mulberry(seed); g.translate(15, 124);
      g.fillStyle = C('wood', 1); g.fillRect(-2, -10, 4, 10);
      g.fillStyle = lin(g, -10, 0, 10, 0, [C('cypress', 1), C('cypress', 3), C('cypress', 2)]); g.beginPath(); g.moveTo(0, -122); g.quadraticCurveTo(-12, -70, -9, -14); g.quadraticCurveTo(0, -8, 9, -14); g.quadraticCurveTo(12, -70, 0, -122); g.closePath(); g.fill();
      for (let i = 0; i < 40; i++) { const y = -18 - q() * 100, w = 9 * Math.sin((y + 122) / 108 * PI * 0.9); g.fillStyle = C('cypress', q() < 0.5 ? 0 : 4); g.fillRect(Math.round((q() - 0.5) * w * 1.6), Math.round(y), 2, 1); } },
      { pal: Pal.set('cypress', 'wood'), dither: 0.35, outline: true, rim: 0.3 });
  }
  function roseSprite(seed) {
    return Pix.bake(30, 22, g => { const q = mulberry(seed); g.translate(15, 20);
      for (let i = 0; i < 16; i++) { g.fillStyle = C('cypress', 2 + (i % 2)); g.beginPath(); g.ellipse((q() - 0.5) * 22, -4 - q() * 10, 4, 3, q() * 3, 0, TAU); g.fill(); }
      for (let i = 0; i < 7; i++) { const x = (q() - 0.5) * 20, y = -6 - q() * 10; g.fillStyle = C('rose', 1); g.beginPath(); g.arc(x, y, 2.2, 0, TAU); g.fill(); g.fillStyle = C('rose', 3); g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 1); } },
      { pal: Pal.set('cypress', 'rose'), dither: 0.2, outline: true, rim: 0.3 });
  }
  // farol de latón en su pie
  function lanternSprite() {
    return Pix.bake(20, 46, g => { g.translate(10, 44);
      g.fillStyle = C('gold', 1); g.fillRect(-6, -3, 12, 3); g.fillStyle = lin(g, -2, 0, 2, 0, [C('gold', 2), C('gold', 5)]); g.fillRect(-1.5, -30, 3, 27);
      g.fillStyle = C('gold', 3); g.beginPath(); g.moveTo(-6, -30); g.lineTo(6, -30); g.lineTo(4, -40); g.lineTo(0, -44); g.lineTo(-4, -40); g.closePath(); g.fill();
      for (let i = -4; i <= 4; i += 2) { g.fillStyle = C('saffron', 4); g.fillRect(i, -38, 1, 2); } g.fillStyle = C('gold', 6); g.fillRect(-1, -44, 2, 2); },
      { pal: Pal.set('gold', 'saffron'), dither: 0.2, outline: true, rim: 0.3 });
  }
  /* ---------- el fondo ---------- */
  function paint(g, spec) {
    const q = mulberry(spec.seed * 13 + 3), rr = (a, b) => a + (b - a) * q(), ri = (a, b) => Math.floor(rr(a, b + 1));
    g.fillStyle = Col.str(Pal.R.void[0]); g.fillRect(0, 0, RW, RH);
    // cornisa de mocárabes
    g.fillStyle = C('brick', 3); g.fillRect(0, CAP - 4, RW, 16);
    for (let row = 0; row < 3; row++) for (let x = (row % 2) * 5; x < RW; x += 10) { const y = CAP - 4 + row * 5; g.fillStyle = C('brick', 5 - row); g.beginPath(); g.moveTo(x, y + 5); g.quadraticCurveTo(x + 5, y - 2, x + 10, y + 5); g.closePath(); g.fill(); g.fillStyle = C('tile', 3); g.fillRect(x + 4, y + 2, 2, 2); }
    // banda de caligrafía (blanco sobre cobalto)
    g.fillStyle = C('cobalt', 1); g.fillRect(0, CAP + 12, RW, 13); g.fillStyle = C('gold', 4); g.fillRect(0, CAP + 12, RW, 1); g.fillRect(0, CAP + 24, RW, 1);
    for (let x = 4; x < RW - 6; x += ri(5, 9)) { g.fillStyle = C('bone', 5); const h = ri(3, 9); g.fillRect(x, CAP + 22 - h, 1, h); if (q() < 0.4) g.fillRect(x, CAP + 21, ri(3, 6), 1); if (q() < 0.2) g.fillRect(x + 1, CAP + 15, 2, 1); }
    // la fachada: paneles de lacería turquesa
    g.fillStyle = C('tile', 1); g.fillRect(0, CAP + 25, RW, WALL - CAP - 25);
    for (let y = CAP + 32; y < WALL - 22; y += 16) for (let x = ((y / 16 | 0) % 2) * 8; x < RW; x += 16) { star8(g, x, y, 6, C('tile', 3), C('gold', 4)); g.fillStyle = C('cobalt', 2); g.fillRect(x + 7, y + 7, 2, 2); }
    for (let y = CAP + 26; y < WALL - 20; y += 8) { g.fillStyle = 'rgba(255,255,255,0.05)'; g.fillRect(0, y, RW, 1); }
    const free = x => !spec.doors.some(d => Math.abs(x - d.x) < d.w + 24);
    // paneles de espejitos entre las puertas (destellan con la vida del lugar)
    spec.mirrors = [];
    for (let x = 70; x < RW - 50; x += 96) { if (!free(x)) continue; const y0 = CAP + 34, w = 30, h = 44;
      g.fillStyle = C('gold', 2); g.beginPath(); g.moveTo(x - w / 2 - 2, y0 + h + 2); g.lineTo(x - w / 2 - 2, y0 + 10); g.quadraticCurveTo(x, y0 - 10, x + w / 2 + 2, y0 + 10); g.lineTo(x + w / 2 + 2, y0 + h + 2); g.closePath(); g.fill();
      g.save(); g.beginPath(); g.moveTo(x - w / 2, y0 + h); g.lineTo(x - w / 2, y0 + 11); g.quadraticCurveTo(x, y0 - 7, x + w / 2, y0 + 11); g.lineTo(x + w / 2, y0 + h); g.closePath(); g.clip();
      for (let yy = y0 - 8; yy < y0 + h; yy += 3) for (let xx = x - w / 2 + ((yy / 3 | 0) % 2) * 1.5; xx < x + w / 2; xx += 3) { g.fillStyle = C('mirror', ri(0, 3)); g.fillRect(xx, yy, 2, 2); }
      g.restore(); spec.mirrors.push({ x, y: y0 + h / 2, w, h }); star8(g, x, y0 + h - 10, 5, C('gold', 5), C('cobalt', 1)); }
    // zócalo de azulejos hexagonales
    g.fillStyle = C('cobalt', 1); g.fillRect(0, WALL - 16, RW, 16); for (let x = 0; x < RW; x += 8) { g.fillStyle = C(((x / 8) | 0) % 3 ? 'tile' : 'bone', ((x / 8) | 0) % 3 ? 3 : 4); g.beginPath(); g.moveTo(x + 4, WALL - 14); g.lineTo(x + 8, WALL - 11); g.lineTo(x + 8, WALL - 5); g.lineTo(x + 4, WALL - 2); g.lineTo(x, WALL - 5); g.lineTo(x, WALL - 11); g.closePath(); g.fill(); }
    g.fillStyle = C('gold', 3); g.fillRect(0, WALL - 16, RW, 1);
    // puertas de arco apuntado con marco de azulejo y enjutas con arabescos
    for (const D of spec.doors) { const aw = D.w, top = 30 + (54 - aw) * 0.9, apex = top - 16;
      g.fillStyle = C('cobalt', 1); g.fillRect(D.x - aw - 14, apex - 6, aw * 2 + 28, WALL - apex + 6); g.fillStyle = C('gold', 4); g.strokeStyle = C('gold', 4); g.lineWidth = 1; g.strokeRect(D.x - aw - 13.5, apex - 5.5, aw * 2 + 27, WALL - apex + 5);
      for (let i = 0; i < 6; i++) { g.strokeStyle = C('tile', 3); g.beginPath(); g.arc(D.x - aw - 4 + i * 2, apex + 2, 4, PI, TAU); g.stroke(); g.beginPath(); g.arc(D.x + aw + 4 - i * 2, apex + 2, 4, PI, TAU); g.stroke(); }
      const arch = (inset, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(D.x - aw - inset, WALL); g.lineTo(D.x - aw - inset, top + 6); g.quadraticCurveTo(D.x - aw - inset, apex + 4 - inset, D.x, apex - inset); g.quadraticCurveTo(D.x + aw + inset, apex + 4 - inset, D.x + aw + inset, top + 6); g.lineTo(D.x + aw + inset, WALL); g.closePath(); g.fill(); };
      arch(8, C('bone', 4)); arch(6, C('tile', 3)); arch(3, C('gold', 3)); arch(0, '#08060e');
      for (let i = 0; i < 5; i++) { const y = WALL - 4 - i * 6, w = aw - 4 - i * 4; g.fillStyle = Col.str(Col.mix(Pal.R.brick[1], [8, 6, 14], 0.4 + i * 0.12)); g.fillRect(D.x - w, y, w * 2, 3); }
      star8(g, D.x, apex - 14, 4, C('gold', 5), C('rose', 2)); }
    // suelo: estrellas y cruces (el embaldosado de Kashán): estrellas de azulejo turquesa y cruces de barro cocido, en rejilla recta
    g.fillStyle = C('brick', 3); g.fillRect(SIDE, WALL, RW - SIDE * 2, FRONT - WALL);
    const T2 = 26, TH = 16;
    for (let y = WALL + TH / 2, row = 0; y < FRONT + TH; y += TH, row++) for (let x = SIDE + T2 / 2; x < RW - SIDE + T2; x += T2) {
      const cell = (row + Math.round(x / T2)) % 2;
      if (cell) { g.fillStyle = C('brick', q() < 0.3 ? 2 : 4); g.beginPath(); g.moveTo(x - T2 * 0.46, y); g.lineTo(x - 3, y - TH * 0.18); g.lineTo(x, y - TH * 0.48); g.lineTo(x + 3, y - TH * 0.18); g.lineTo(x + T2 * 0.46, y); g.lineTo(x + 3, y + TH * 0.18); g.lineTo(x, y + TH * 0.48); g.lineTo(x - 3, y + TH * 0.18); g.closePath(); g.fill(); g.fillStyle = C('brick', 5); g.fillRect(x - 2, y - TH * 0.4, 4, 1); }
      else { g.save(); g.translate(x, y); g.scale(1, TH / T2); star8(g, 0, 0, T2 * 0.47, C('cobalt', 1)); star8(g, 0, 0, T2 * 0.4, C(q() < 0.75 ? 'tile' : 'cobalt', q() < 0.75 ? 3 : 3)); star8(g, 0, 0, T2 * 0.18, C('bone', 4), C('gold', 4)); g.restore();
        g.fillStyle = C('tile', 5); g.fillRect(x - 5, y - 4, 3, 1); } }
    g.fillStyle = lin(g, 0, WALL, 0, FRONT, ['rgba(255,240,220,0.06)', 'rgba(40,10,0,0.08)']); g.fillRect(SIDE, WALL, RW - SIDE * 2, FRONT - WALL);
    // el paseo central con su canal de agua (jub) y bordes de azulejo
    const gx = RW / 2, pw = 46;
    for (let y = WALL; y < FRONT; y += 14) for (let x = gx - pw; x < gx + pw; x += 23) { g.fillStyle = C('bone', q() < 0.7 ? 4 : 3); g.fillRect(x + 1, y + 1, 22, 13); g.fillStyle = C('brick', 3); g.fillRect(x, y + 13, 23, 1); g.fillRect(x, y, 1, 14); }
    g.fillStyle = C('tile', 2); g.fillRect(gx - 5, WALL, 10, FRONT - WALL); g.fillStyle = lin(g, gx - 3, 0, gx + 3, 0, [C('pwater', 1), C('pwater', 3), C('pwater', 2)]); g.fillRect(gx - 3, WALL, 6, FRONT - WALL);
    for (let y = WALL; y < FRONT; y += 9) { g.fillStyle = C('pwater', 4); g.fillRect(gx - 2 + (y % 2), y, 2, 1); }
    for (const sx of [gx - pw - 4, gx + pw]) { g.fillStyle = C('cobalt', 1); g.fillRect(sx, WALL, 4, FRONT - WALL); for (let y = WALL; y < FRONT; y += 6) { g.fillStyle = (y / 6 | 0) % 2 ? C('tile', 3) : C('gold', 4); g.fillRect(sx + 1, y + 1, 2, 3); } }
    // estanques octogonales (hauz) con borde de piedra y azulejo
    for (const p of spec.pools) { const oct = (rx, ry, col) => { g.fillStyle = col; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + PI / 8; g.lineTo(p.x + Math.cos(a) * rx, p.y + Math.sin(a) * ry); } g.closePath(); g.fill(); };
      oct(p.rx + 8, p.ry + 6, C('bone', 2)); oct(p.rx + 6, p.ry + 5, C('bone', 4)); oct(p.rx + 3, p.ry + 2.5, C('tile', 3));
      g.save(); g.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + PI / 8; g.lineTo(p.x + Math.cos(a) * p.rx, p.y + Math.sin(a) * p.ry); } g.closePath(); g.clip();
      g.fillStyle = lin(g, 0, p.y - p.ry, 0, p.y + p.ry, [C('pwater', 1), C('pwater', 2), C('pwater', 3)]); g.fillRect(p.x - p.rx, p.y - p.ry, p.rx * 2, p.ry * 2);
      g.fillStyle = C('pwater', 0); g.fillRect(p.x - p.rx, p.y - p.ry, p.rx * 2, 3); g.restore();
      g.fillStyle = C('bone', 4); g.fillRect(p.x - 2, p.y - 2, 4, 3); g.fillStyle = C('pwater', 4); g.fillRect(p.x - 1, p.y - 8, 2, 6); }
    // medallón del jefe: el gran girih de oro
    for (const [mx, my, big] of spec.medals) { if (!big) continue; g.save(); g.translate(mx, my); g.scale(1, 0.55);
      star8(g, 0, 0, 40, C('cobalt', 1)); star8(g, 0, 0, 34, C('tile', 3)); star8(g, 0, 0, 22, C('gold', 4), C('rose', 2)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; star8(g, Math.cos(a) * 28, Math.sin(a) * 28, 4, C('gold', 5)); } g.restore(); }
    // pétalos de rosa caídos
    for (let i = 0; i < 40; i++) { const x = Math.round(rr(SIDE + 6, RW - SIDE - 6)), y = Math.round(rr(WALL + 6, FRONT - 6)); g.fillStyle = q() < 0.7 ? C('rose', ri(1, 3)) : C('cypress', 3); g.fillRect(x, y, 2, 1); }
    g.fillStyle = lin(g, 0, WALL, 0, WALL + 26, ['rgba(30,10,20,0.45)', 'rgba(30,10,20,0)']); g.fillRect(0, WALL, RW, 26);
    // muros laterales de ladrillo con frisos de azulejo
    for (const [x0, w] of [[0, SIDE], [RW - SIDE, SIDE]]) {
      g.fillStyle = lin(g, x0, 0, x0 + w, 0, x0 ? [C('brick', 2), C('brick', 4), C('brick', 1)] : [C('brick', 1), C('brick', 4), C('brick', 2)]); g.fillRect(x0, CAP, w, RH - CAP);
      for (let y = CAP; y < RH; y += 8) { g.fillStyle = C('brick', 1); g.fillRect(x0, y, w, 1); } for (let y = WALL; y < RH; y += 40) { g.fillStyle = C('tile', 3); g.fillRect(x0 + 3, y, w - 6, 6); g.fillStyle = C('gold', 4); g.fillRect(x0 + 3, y, w - 6, 1); }
      g.fillStyle = lin(g, x0 ? x0 - 16 : w, 0, x0 ? x0 : w + 16, 0, x0 ? ['rgba(30,10,20,0)', 'rgba(30,10,20,0.35)'] : ['rgba(30,10,20,0.35)', 'rgba(30,10,20,0)']); g.fillRect(x0 ? x0 - 16 : w, WALL, 16, FRONT - WALL);
    }
    g.fillStyle = lin(g, 0, FRONT, 0, RH, [C('brick', 4), C('brick', 3), C('brick', 1)]); g.fillRect(0, FRONT, RW, RH - FRONT);
    g.fillStyle = C('gold', 4); g.fillRect(0, FRONT, RW, 1); for (let x = 4; x < RW; x += 12) star8(g, x, FRONT + 8, 3, C('tile', 3));
    Room.stairs(g, 'brick', 'gold');
  }
  function makeSpec(kind, seed, nDoors) {
    const q = mulberry(seed + 3800); const r = (a, b) => a + (b - a) * q();
    const doors = Room.doorsFor(kind, nDoors);
    const pools = []; if (kind === 'fight') { const n = q() < 0.5 ? 2 : 3; for (let i = 0; i < n; i++) pools.push({ x: Math.round(r(110, RW - 110)), y: Math.round(r(WALL + 70, FRONT - 50)), rx: Math.round(r(28, 40)), ry: Math.round(r(13, 18)) });
      pools.forEach(p => { if (Math.abs(p.x - RW / 2) < 110) p.x += p.x < RW / 2 ? -115 : 115; }); }
    const medals = kind === 'boss' ? [[RW / 2, 270, true]] : [];
    return { kind, seed, doors, pools, medals };
  }
  let statics = null;
  function build(kind = 'fight', seed = 77, nDoors = 2) {
    const spec = makeSpec(kind, seed, nDoors);
    const bg = Pix.canvas(RW, RH), g = bg.getContext('2d');
    paint(g, spec);
    Pix.process(bg, { pal: Pal.set('brick', 'tile', 'cobalt', 'gold', 'bone', 'cypress', 'rose', 'mirror', 'pwater', 'saffron').concat(Pal.R.void, [[10, 6, 14], [24, 12, 22], [44, 22, 30]]), dither: 0.35, alpha: 1, pop: 0.16 });
    if (!statics) statics = { fire: Room.fireFrames(), cyp: [cypressSprite(2), cypressSprite(6)], roses: [roseSprite(1), roseSprite(5)], lantern: lanternSprite(), camp: Room.campSprite() };
    const S = statics, props = [], lights = [];
    const lantern = (x, y) => { props.push({ x, y, img: S.lantern, ox: 10, oy: 44, fire: true, fireY: 38, shadow: 7 }); lights.push({ x, y: y - 36, r: 130, c: [255, 190, 100], a: 0.9, flick: true }); };
    const cyp = (x, y, k) => props.push({ x, y, img: S.cyp[k], ox: 15, oy: 124, shadow: 10 });
    const rose = (x, y, k) => props.push({ x, y, img: S.roses[k], ox: 15, oy: 20, shadow: 10 });
    cyp(40, WALL + 26, 0); cyp(RW - 40, WALL + 26, 1); cyp(38, FRONT - 2, 1); cyp(RW - 38, FRONT - 2, 0);
    rose(64, WALL + 30, 0); rose(RW - 64, WALL + 30, 1); rose(66, FRONT - 6, 1); rose(RW - 66, FRONT - 6, 0);
    if (kind === 'boss') { lantern(124, WALL + 34); lantern(RW - 124, WALL + 34); lantern(112, FRONT - 34); lantern(RW - 112, FRONT - 34); }
    else if (spec.doors.length === 2) { lantern(RW / 2 - 64, WALL + 28); lantern(RW / 2 + 64, WALL + 28); lantern(150, 358); lantern(RW - 150, 358); }
    else if (spec.doors.length === 3) { lantern(RW / 2 - 102, WALL + 28); lantern(RW / 2 + 102, WALL + 28); lantern(150, 358); lantern(RW - 150, 358); }
    else { lantern(RW / 2 - 140, WALL + 28); lantern(RW / 2 + 140, WALL + 28); lantern(150, 358); lantern(RW - 150, 358); }
    if (kind === 'camp') { props.push({ x: RW / 2, y: 290, img: S.camp, ox: 30, oy: 20, fire: 'camp', shadow: 22 }); lights.push({ x: RW / 2, y: 280, r: 210, c: [255, 150, 70], a: 1, flick: true }); }
    lights.push({ x: RW / 2, y: WALL + 110, r: 320, c: [255, 230, 190], a: 0.28 });
    for (const D of spec.doors) lights.push({ x: D.x, y: WALL - 20, r: 90, c: [120, 220, 255], a: 0.22 });
    return { id: 'persia', kind, name: 'Persia', n: 6, RW, RH, bg, props, lights, pools: spec.pools, fire: S.fire, mirrors: spec.mirrors, doors: spec.doors.map(d => Object.assign({ open: kind === 'camp', reward: null }, d)),
      bounds: [SIDE + 14, RW - SIDE - 14, WALL + 14, FRONT - 6], ambient: kind === 'boss' ? [176, 150, 150] : [196, 170, 160], sun: true,
      grade: { tint: [255, 200, 150], amt: 0.06, vig: 0.6 }, spawn: { x: RW / 2, y: WALL + 10 } };
  }
  return { build };
})();
