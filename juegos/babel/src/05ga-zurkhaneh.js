/* =========================================================================
   LA ZURKHANEH (fase 14) — la «casa de la fuerza» de Persia (Yazd, Kashán,
   Isfahán), donde los pahlevanes entrenan desde hace siglos: es la arena de
   los duelos y donde practica Gordafarid, la maestra de armas.
   Un salón de ladrillo con cúpula; en el medio el gowd, el foso de ocho
   lados con borde de azulejo turquesa y piso de tarima en anillos con la
   gran estrella; al fondo el sardam, el puesto del morshed, que marca el
   ritmo con el tombak y hace sonar la campana; mazas (mil), escudos de
   madera (sang) y el arco de hierro con cadenas (kabbadeh); los que miran,
   de pie en las galerías, saltan con cada golpe bueno.
   La sala trae `oct` (el foso de ocho lados: nadie sale de ahí) y `grada`
   (los que miran: {x, y, look, s}); `R.vitor` (segundos) los hace saltar.
   ========================================================================= */
const Zurkhaneh = (() => {
  const RW = 672, RH = 416, CAP = 14, WALL = 112, SIDE = 18;
  const CX = RW / 2, CY = 268, RX = 258, RY = 104, KX = 86, KY = 40; // el foso: centro, medio ancho, medio alto y las esquinas cortadas
  const C = (n, i) => Pal.c(n, i);
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; };
  const octo = (k, dy = 0, ax = 0, ay = 0) => { const rx = RX * k + ax, ry = RY * k + ay, kx = KX * k + ax * 0.34, ky = KY * k + ay * 0.38; return [[-rx + kx, -ry], [rx - kx, -ry], [rx, -ry + ky], [rx, ry - ky], [rx - kx, ry], [-rx + kx, ry], [-rx, ry - ky], [-rx, -ry + ky]].map(([x, y]) => [CX + x, CY + dy + y]); };
  const poly = (g, P) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  function star8(g, x, y, r, col, inner) { g.fillStyle = col; g.beginPath(); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU, q = k % 2 ? r * 0.62 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); if (inner) { g.fillStyle = inner; g.beginPath(); g.arc(x, y, r * 0.3, 0, TAU); g.fill(); } }

  /* ---------- piezas ---------- */
  // las mazas de entrenar (mil): barriles de madera con mango, de a tres contra un soporte
  const clubs = () => Pix.bake(44, 52, g => { g.translate(22, 50);
    g.fillStyle = C('wood', 0); g.fillRect(-20, -22, 40, 3); g.fillStyle = C('wood', 2); g.fillRect(-20, -22, 40, 1); for (const x of [-19, 16]) { g.fillStyle = C('wood', 1); g.fillRect(x, -24, 3, 24); }
    [-11, 0, 11].forEach((x, i) => { const t = (i - 1) * 0.05; g.save(); g.translate(x, 0); g.rotate(t);
      g.fillStyle = lin(g, -6, 0, 6, 0, [C('wood', 4), C('wood', 3), C('wood', 1)]); g.beginPath(); g.moveTo(-2, -36); g.quadraticCurveTo(-7, -26, -6, -2); g.lineTo(6, -2); g.quadraticCurveTo(7, -26, 2, -36); g.closePath(); g.fill();
      g.fillStyle = C('tile', 3); g.fillRect(-6, -14, 12, 3); g.fillStyle = C('gold', 4); g.fillRect(-6, -15, 12, 1); g.fillRect(-6, -11, 12, 1); g.fillStyle = C('wood', 3); g.fillRect(-1.5, -44, 3, 9); g.fillStyle = C('wood', 4); g.beginPath(); g.arc(0, -45, 2.4, 0, TAU); g.fill(); g.restore(); }); },
    { pal: Pal.set('wood', 'tile', 'gold'), dither: 0.25, outline: true, rim: 0.35 });
  // los sang: dos puertas de madera pesadas con su asa y una estrella pintada
  const sang = s => Pix.bake(34, 50, g => { g.translate(17, 48); g.rotate(s * 0.07);
    g.fillStyle = lin(g, -13, 0, 13, 0, [C('wood', 4), C('wood', 2)]); g.beginPath(); g.moveTo(-12, 0); g.lineTo(-12, -36); g.quadraticCurveTo(0, -46, 12, -36); g.lineTo(12, 0); g.closePath(); g.fill();
    g.strokeStyle = C('gold', 4); g.lineWidth = 1; g.beginPath(); g.moveTo(-9, -3); g.lineTo(-9, -34); g.quadraticCurveTo(0, -42, 9, -34); g.lineTo(9, -3); g.closePath(); g.stroke();
    g.fillStyle = C('wood', 0); g.fillRect(-4, -16, 8, 7); g.fillStyle = C('wood', 4); g.fillRect(-4, -14, 8, 2); star8(g, 0, -27, 6, C('tile', 3), C('gold', 5)); for (const y of [-6, -20]) for (const x of [-8, 7]) { g.fillStyle = C('gold', 5); g.fillRect(x, y, 1, 1); } },
    { pal: Pal.set('wood', 'gold', 'tile'), dither: 0.25, outline: true, rim: 0.3 });
  // farol grande de latón calado, colgado de su pie
  const lamp = () => Pix.bake(26, 64, g => { g.translate(13, 62);
    g.fillStyle = C('gold', 1); g.beginPath(); g.ellipse(0, -2, 8, 2.6, 0, 0, TAU); g.fill(); g.fillStyle = lin(g, -2, 0, 2, 0, [C('gold', 2), C('gold', 5), C('gold', 2)]); g.fillRect(-1.5, -40, 3, 38); g.fillStyle = C('gold', 4); for (const y of [-12, -26]) { g.beginPath(); g.ellipse(0, y, 3, 2, 0, 0, TAU); g.fill(); }
    g.fillStyle = C('gold', 3); g.beginPath(); g.moveTo(-8, -40); g.quadraticCurveTo(-10, -48, -5, -54); g.lineTo(0, -61); g.lineTo(5, -54); g.quadraticCurveTo(10, -48, 8, -40); g.closePath(); g.fill();
    for (let y = -52; y < -41; y += 3) for (let x = -6 + (y % 2 ? 1 : 0); x < 7; x += 3) { g.fillStyle = C('saffron', 4); g.fillRect(x, y, 1, 2); } g.fillStyle = C('gold', 6); g.fillRect(-8, -41, 16, 1); g.fillRect(-1, -62, 2, 2); },
    { pal: Pal.set('gold', 'saffron'), dither: 0.2, outline: true, rim: 0.4 });
  // la baranda del sardam (tapa las piernas del morshed), con el tombak encima
  const sardam = () => Pix.bake(96, 44, g => { g.translate(48, 42);
    g.fillStyle = lin(g, -44, 0, 44, 0, [C('brick', 4), C('brick', 3), C('brick', 2)]); g.beginPath(); g.moveTo(-44, 0); g.lineTo(-44, -22); g.lineTo(-30, -27); g.lineTo(30, -27); g.lineTo(44, -22); g.lineTo(44, 0); g.closePath(); g.fill();
    g.fillStyle = C('cobalt', 1); g.fillRect(-30, -23, 60, 19); for (let y = -21; y < -5; y += 8) for (let x = -26 + ((y + 21) / 8 % 2) * 4; x < 30; x += 8) star8(g, x, y + 2, 3.4, C('tile', 3), C('gold', 5)); for (const s of [-1, 1]) { g.fillStyle = C('tile', 2); g.beginPath(); g.moveTo(s * 42, -4); g.lineTo(s * 42, -19); g.lineTo(s * 32, -22); g.lineTo(s * 32, -4); g.closePath(); g.fill(); g.fillStyle = C('gold', 4); g.fillRect(s * 37 - 1, -15, 2, 6); }
    g.fillStyle = C('gold', 5); g.beginPath(); g.moveTo(-45, -22); g.lineTo(-30, -28); g.lineTo(30, -28); g.lineTo(45, -22); g.lineTo(45, -20); g.lineTo(30, -25); g.lineTo(-30, -25); g.lineTo(-45, -20); g.closePath(); g.fill(); g.fillStyle = C('gold', 2); g.fillRect(-44, -2, 88, 2); },
    { pal: Pal.set('brick', 'cobalt', 'tile', 'gold'), dither: 0.25, outline: true, rim: 0.3 });
  const tombak = f => Pix.bake(26, 26, g => { g.translate(13, 24); g.rotate(-0.12);
    g.fillStyle = lin(g, -8, 0, 8, 0, [C('clay', 4), C('clay', 2)]); g.beginPath(); g.moveTo(-9, -18); g.quadraticCurveTo(-7, -8, -3, -6); g.lineTo(-5, 0); g.lineTo(5, 0); g.lineTo(3, -6); g.quadraticCurveTo(7, -8, 9, -18); g.closePath(); g.fill();
    g.fillStyle = C('bone', 4); g.beginPath(); g.ellipse(0, -18, 9, 3, 0, 0, TAU); g.fill(); g.fillStyle = C('bone', 2); g.beginPath(); g.ellipse(0, -18, 3, 1.2, 0, 0, TAU); g.fill(); g.fillStyle = C('tile', 3); g.fillRect(-8, -14, 16, 1); g.fillStyle = C('gold', 4); g.fillRect(-7, -12, 14, 1);
    g.fillStyle = C('skin2', 3); g.fillRect(f ? -7 : -8, f ? -22 : -20, 4, 3); g.fillRect(f ? 3 : 4, f ? -20 : -23, 4, 3); }, { pal: Pal.set('clay', 'bone', 'tile', 'gold', 'skin2'), dither: 0.2, outline: true, rim: 0.3 });
  const bell = () => Pix.bake(18, 22, g => { g.translate(9, 2); g.fillStyle = C('bronze', 2); g.fillRect(-1, 0, 2, 4); g.fillStyle = lin(g, -7, 0, 7, 0, [C('gold', 5), C('gold', 3), C('bronze', 2)]); g.beginPath(); g.moveTo(-2, 4); g.quadraticCurveTo(-6, 6, -6, 12); g.lineTo(-8, 16); g.lineTo(8, 16); g.lineTo(6, 12); g.quadraticCurveTo(6, 6, 2, 4); g.closePath(); g.fill(); g.fillStyle = C('gold', 6); g.fillRect(-4, 7, 1, 6); g.fillStyle = C('bronze', 1); g.fillRect(-7, 14, 14, 1); g.fillStyle = C('bronze', 3); g.fillRect(-1, 16, 2, 3); }, { pal: Pal.set('gold', 'bronze'), dither: 0.2, outline: true, rim: 0.3 });
  // las cabezas de los que miran de este lado (de espaldas, abajo): hombros y turbante
  const nuca = (robe, hat, k) => Pix.bake(40, 34, g => { g.translate(20, 34); g.fillStyle = lin(g, 0, -16, 0, 0, [C(robe, 3), C(robe, 1)]); g.beginPath(); g.moveTo(-19, 0); g.quadraticCurveTo(-17, -14, -6, -15); g.lineTo(6, -15); g.quadraticCurveTo(17, -14, 19, 0); g.closePath(); g.fill(); g.fillStyle = C('skin2', 1); g.fillRect(-4, -18, 8, 5); g.fillStyle = C('hair', 1); g.beginPath(); g.ellipse(0, -22, 7, 7, 0, 0, TAU); g.fill();
    if (k !== 2) { g.fillStyle = C(hat, 3); g.beginPath(); g.ellipse(0, -26, 9, 6, 0, 0, TAU); g.fill(); g.fillStyle = C(hat, 1); for (const y of [-27, -24]) g.fillRect(-8, y, 16, 1); g.fillStyle = C(hat, 4); g.fillRect(-6, -30, 8, 1); } else { g.fillStyle = C('gold', 4); g.fillRect(-6, -25, 12, 1); } }, { pal: Pal.set(robe, hat, 'skin2', 'hair', 'gold'), dither: 0.3, outline: true, rim: 0.3 });

  /* ---------- el salón ---------- */
  function paint(g, seed) {
    const q = mulberry(seed * 31 + 5), rr = (a, b) => a + (b - a) * q();
    g.fillStyle = Col.str(Pal.R.void[0]); g.fillRect(0, 0, RW, RH);
    /* el muro: ladrillo con dibujo de ladrillos vidriados (hazarbaf) */
    g.fillStyle = C('brick', 2); g.fillRect(0, 0, RW, WALL);
    for (let y = 0, r = 0; y < WALL; y += 5, r++) for (let x = -(r % 2) * 5; x < RW; x += 10) { const d = (Math.round(x / 10) + r) % 12, e = ((Math.round(x / 10) - r) % 12 + 12) % 12, v = d === 0 || e === 0; g.fillStyle = v ? C('tile', 3) : C('brick', q() < 0.22 ? 2 : q() < 0.5 ? 3 : 4); g.fillRect(x + 1, y + 1, 9, 4); g.fillStyle = v ? C('tile', 5) : C('brick', 5); g.fillRect(x + 1, y + 1, 9, 1); }
    // arranque de la cúpula: mocárabes y la banda de caligrafía
    for (let row = 0; row < 3; row++) for (let x = (row % 2) * 7; x < RW + 14; x += 14) { const y = row * 5; g.fillStyle = C('brick', 5 - row); g.beginPath(); g.moveTo(x - 7, y + 7); g.quadraticCurveTo(x, y - 4, x + 7, y + 7); g.closePath(); g.fill(); g.fillStyle = C(row % 2 ? 'cobalt' : 'tile', 3); g.fillRect(x - 1, y + 2, 2, 3); }
    g.fillStyle = C('cobalt', 1); g.fillRect(0, CAP + 4, RW, 14); g.fillStyle = C('gold', 4); g.fillRect(0, CAP + 3, RW, 1); g.fillRect(0, CAP + 18, RW, 1);
    for (let x = 5; x < RW - 8; x += Math.floor(rr(5, 10))) { const h = Math.floor(rr(3, 10)); g.fillStyle = C('bone', 4); g.fillRect(x, CAP + 15 - h, 1, h); if (q() < 0.45) g.fillRect(x, CAP + 14, Math.floor(rr(3, 7)), 1); if (q() < 0.22) g.fillRect(x + 1, CAP + 7, 2, 1); }
    /* los arcos: el del sardam en el centro y tres nichos a cada lado */
    const arco = (x, w, y0, yb) => { g.beginPath(); g.moveTo(x - w, yb); g.lineTo(x - w, y0 + w * 0.5); g.quadraticCurveTo(x - w, y0 + 3, x, y0 - 7); g.quadraticCurveTo(x + w, y0 + 3, x + w, y0 + w * 0.5); g.lineTo(x + w, yb); g.closePath(); };
    const nicho = (x, w, y0, col) => { g.fillStyle = C('cobalt', 1); arco(x, w + 6, y0 - 6, WALL); g.fill(); g.fillStyle = C('gold', 4); arco(x, w + 5, y0 - 5, WALL); g.fill(); g.fillStyle = C('tile', 3); arco(x, w + 4, y0 - 4, WALL); g.fill(); g.fillStyle = C('gold', 2); arco(x, w + 1, y0 - 1, WALL); g.fill(); g.fillStyle = col; arco(x, w, y0, WALL); g.fill(); };
    for (const [x, k] of [[70, 0], [158, 1], [246, 2], [RW - 246, 3], [RW - 158, 4], [RW - 70, 5]]) {
      nicho(x, 24, 48, lin(g, 0, 42, 0, WALL, ['#1a0e18', C('brick', 0), C('brick', 1)]));
      if (k === 0 || k === 5) { // retrato de un pahleván, en su marco
        g.fillStyle = C('gold', 4); g.fillRect(x - 13, 58, 26, 32); g.fillStyle = C('gold', 2); g.fillRect(x - 12, 59, 24, 30); g.fillStyle = C('bone', 3); g.fillRect(x - 11, 60, 22, 28); g.fillStyle = C('skin2', 3); g.fillRect(x - 4, 64, 8, 9); g.fillStyle = C('hair', 1); g.fillRect(x - 5, 62, 10, 3); g.fillRect(x - 5, 70, 10, 2); g.fillStyle = C('skin2', 3); g.beginPath(); g.moveTo(x - 9, 88); g.lineTo(x - 8, 75); g.lineTo(x + 8, 75); g.lineTo(x + 9, 88); g.closePath(); g.fill(); g.fillStyle = C(k ? 'crimson' : 'tile', 2); g.fillRect(x - 8, 83, 16, 5); }
      else if (k === 1 || k === 4) { // el kabbadeh: arco de hierro con su cadena de discos
        g.strokeStyle = C('steel', 3); g.lineWidth = 2.4; g.beginPath(); g.arc(x, 92, 19, PI + 0.35, TAU - 0.35); g.stroke(); g.strokeStyle = C('steel', 5); g.lineWidth = 0.8; g.beginPath(); g.arc(x, 91, 19.6, PI + 0.5, TAU - 0.8); g.stroke(); for (let i = 0; i <= 8; i++) { const t = i / 8, xx = x - 18 + 36 * t, yy = 86 + Math.sin(t * PI) * 13; g.fillStyle = C('steel', i % 2 ? 2 : 4); g.beginPath(); g.arc(xx, yy, 2.2, 0, TAU); g.fill(); } }
      else { // tapiz con la estrella
        g.fillStyle = C('crimson', 2); g.fillRect(x - 15, 56, 30, 44); g.fillStyle = C('gold', 4); g.fillRect(x - 15, 56, 30, 1); g.strokeStyle = C('gold', 3); g.lineWidth = 1; g.strokeRect(x - 12.5, 59.5, 25, 37); star8(g, x, 78, 11, C('cobalt', 2)); star8(g, x, 78, 8, C('gold', 4), C('crimson', 3)); for (let i = -14; i < 15; i += 3) { g.fillStyle = C('gold', 3); g.fillRect(x + i, 100, 1, 4); } } }
    // el arco del morshed: fondo de espejitos y oro
    nicho(CX, 46, 34, '#140a16'); g.save(); arco(CX, 46, 34, WALL); g.clip(); for (let y = 26; y < WALL; y += 4) for (let x = CX - 48 + ((y / 4) % 2) * 2; x < CX + 48; x += 4) { const t = q(), d = Math.hypot(x - CX, (y - 70) * 1.1) / 60; g.fillStyle = t < 0.2 ? C('mirror', 3) : t < 0.55 - d * 0.3 ? C('mirror', 1) : t < 0.8 ? C('tile', 1) : C('cobalt', 1); g.fillRect(x, y, 3, 3); } g.fillStyle = 'rgba(20,8,22,0.42)'; g.fillRect(CX - 50, 20, 100, 100); star8(g, CX, 60, 17, C('gold', 2)); star8(g, CX, 60, 14, C('gold', 5), C('crimson', 3)); star8(g, CX, 60, 9, C('cobalt', 2), C('gold', 6)); g.restore();
    // zócalo
    g.fillStyle = C('cobalt', 1); g.fillRect(0, WALL - 8, RW, 8); for (let x = 2; x < RW; x += 10) { g.fillStyle = C('tile', 3); g.beginPath(); g.moveTo(x + 4, WALL - 7); g.lineTo(x + 8, WALL - 4); g.lineTo(x + 4, WALL - 1); g.lineTo(x, WALL - 4); g.closePath(); g.fill(); } g.fillStyle = C('gold', 4); g.fillRect(0, WALL - 8, RW, 1);

    /* la galería alrededor del foso: ladrillo en espiga y alfombras */
    g.fillStyle = C('brick', 2); g.fillRect(0, WALL, RW, RH - WALL);
    for (let y = WALL, r = 0; y < RH; y += 6, r++) for (let x = -12 + (r % 4) * 6; x < RW; x += 24) { g.fillStyle = C('brick', q() < 0.3 ? 3 : 4); g.fillRect(x, y + 1, 11, 5); g.fillStyle = C('brick', q() < 0.5 ? 3 : 2); g.fillRect(x + 12, y + 1, 11, 5); g.fillStyle = C('brick', 5); g.fillRect(x, y + 1, 11, 1); }
    g.fillStyle = lin(g, 0, WALL, 0, WALL + 30, ['rgba(22,8,18,0.6)', 'rgba(22,8,18,0)']); g.fillRect(0, WALL, RW, 30);
    const rug = (x, y, w, h, a, b) => { g.fillStyle = C(a, 1); g.fillRect(x, y, w, h); g.fillStyle = C('gold', 4); g.fillRect(x + 2, y + 2, w - 4, h - 4); g.fillStyle = C(a, 2); g.fillRect(x + 3, y + 3, w - 6, h - 6); const v = h > w; for (let k = 0, n = Math.floor((v ? h : w) / 22); k < n; k++) star8(g, v ? x + w / 2 : x + (k + 0.5) * w / n, v ? y + (k + 0.5) * h / n : y + h / 2, Math.min(w, h) * 0.3, C(b, 3), C('gold', 5)); g.fillStyle = C('bone', 4); if (v) for (let k = x + 1; k < x + w; k += 3) { g.fillRect(k, y - 2, 1, 2); g.fillRect(k, y + h, 1, 2); } else for (let k = y + 1; k < y + h; k += 3) { g.fillRect(x - 2, k, 2, 1); g.fillRect(x + w, k, 2, 1); } };
    rug(112, 128, 150, 22, 'crimson', 'cobalt'); rug(RW - 262, 128, 150, 22, 'crimson', 'cobalt'); rug(27, 196, 30, 146, 'cobalt', 'tile'); rug(RW - 57, 196, 30, 146, 'cobalt', 'tile');

    /* el borde del foso: franja de azulejo con estrellas, entre dos filos de oro */
    poly(g, octo(1, 1, 22, 15)); g.fillStyle = 'rgba(24,8,16,0.5)'; g.fill();
    poly(g, octo(1, 0, 20, 13)); g.fillStyle = C('gold', 2); g.fill(); poly(g, octo(1, -1, 20, 13)); g.fillStyle = C('gold', 5); g.fill();
    poly(g, octo(1, 0, 18, 11.5)); g.fillStyle = C('cobalt', 1); g.fill();
    { const P = octo(1, 0, 10, 6.4); for (let i = 0; i < 8; i++) { const [x0, y0] = P[i], [x1, y1] = P[(i + 1) % 8], L = Math.hypot(x1 - x0, (y1 - y0) * 1.6), n = Math.max(2, Math.round(L / 15)); for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; g.save(); g.translate(x, y); g.scale(1, 0.72); star8(g, 0, 0, 6.6, C(k % 2 ? 'tile' : 'bone', k % 2 ? 3 : 4), C(k % 2 ? 'gold' : 'cobalt', k % 2 ? 5 : 2)); g.restore(); } } }
    poly(g, octo(1, 0, 3, 2)); g.fillStyle = C('gold', 5); g.fill(); poly(g, octo(1, 0, 2, 1)); g.fillStyle = C('gold', 2); g.fill();
    /* el foso: la cara de adentro (se ve la del fondo y las de las esquinas) y la tarima, más abajo */
    const PIT = 15; poly(g, octo(1)); g.save(); g.clip(); g.fillStyle = C('tile', 1); g.fillRect(CX - RX, CY - RY, RX * 2, RY * 2);
    for (let x = CX - RX; x < CX + RX; x += 12) { const dx = Math.abs(x + 6 - CX), over = Math.max(0, dx - (RX - KX)), y = CY - RY + over * KY / KX; g.fillStyle = C('tile', 2 + (Math.round(x / 12) & 1)); g.fillRect(x, y, 12, PIT); g.fillStyle = C('tile', 4); g.fillRect(x, y + 1, 12, 1); g.fillStyle = C('cobalt', 2); g.fillRect(x + 4, y + 5, 4, 5); g.fillStyle = C('gold', 4); g.fillRect(x + 5, y + 7, 2, 1); g.fillStyle = C('tile', 0); g.fillRect(x, y + PIT - 2, 12, 2); g.fillRect(x, y, 1, PIT); }
    g.restore();
    const piso = k => { const P = octo(k, 0); P[0][1] += PIT * k; P[1][1] += PIT * k; P[2][1] += PIT * k; P[7][1] += PIT * k; return P; };
    poly(g, piso(1)); g.save(); g.clip(); g.fillStyle = C('wood', 1); g.fillRect(0, 0, RW, RH);
    const miel = ['#6a3f20', '#8a5428', '#a96a34', '#c08244', '#d39a58'];
    const tonos = [2, 3, 2, 3, 1, 3, 2]; [1, 0.87, 0.74, 0.61, 0.48, 0.35, 0.22].forEach((k, i) => { const P = piso(k), Q = piso(Math.max(0.02, k - 0.13)); // anillos de tarima: cada lado con sus tablas
      for (let s = 0; s < 8; s++) { const a = P[s], b = P[(s + 1) % 8], c = Q[(s + 1) % 8], d = Q[s], L = Math.hypot(b[0] - a[0], (b[1] - a[1]) * 1.7), n = Math.max(1, Math.round(L / 34)); for (let j = 0; j < n; j++) { const t0 = j / n, t1 = (j + 1) / n, m = (u, v, t) => [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]; const z = clamp(tonos[i] + (q() < 0.3 ? 1 : q() < 0.3 ? -1 : 0), 0, 4); poly(g, [m(a, b, t0), m(a, b, t1), m(d, c, t1), m(d, c, t0)]); g.fillStyle = miel[z]; g.fill(); g.strokeStyle = 'rgba(60,28,14,0.75)'; g.lineWidth = 0.8; g.stroke();
        const h0 = m(m(a, b, t0), m(d, c, t0), 0.5), h1 = m(m(a, b, t1), m(d, c, t1), 0.5); g.strokeStyle = 'rgba(255,220,160,0.16)'; g.lineWidth = 0.7; g.beginPath(); g.moveTo(h0[0], h0[1]); g.lineTo(h1[0], h1[1]); g.stroke(); } } });
    for (const k of [0.87, 0.48]) { poly(g, piso(k)); g.strokeStyle = C('gold', 3); g.lineWidth = 1.6; g.stroke(); poly(g, piso(k - 0.016)); g.strokeStyle = C('cobalt', 2); g.lineWidth = 2; g.stroke(); poly(g, piso(k - 0.032)); g.strokeStyle = C('gold', 4); g.lineWidth = 0.9; g.stroke(); }
    // la gran estrella incrustada
    const MY = CY + PIT * 0.5; g.save(); g.translate(CX, MY); g.scale(1, 0.5); star8(g, 0, 0, 88, C('cobalt', 1)); star8(g, 0, 0, 83, C('gold', 4)); star8(g, 0, 0, 79, C('tile', 2)); star8(g, 0, 0, 58, C('bone', 4)); star8(g, 0, 0, 54, C('cobalt', 2)); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; star8(g, Math.cos(a) * 60, Math.sin(a) * 60, 9, C('gold', 5), C('crimson', 3)); } star8(g, 0, 0, 34, C('gold', 4)); star8(g, 0, 0, 29, C('crimson', 2)); star8(g, 0, 0, 17, C('gold', 5), C('tile', 3)); g.restore();
    // desgaste: marcas de pies y de mazas
    for (let i = 0; i < 70; i++) { const x = rr(CX - RX + 40, CX + RX - 40), y = rr(CY - RY + 34, CY + RY - 10); g.fillStyle = q() < 0.6 ? 'rgba(50,22,10,0.28)' : 'rgba(255,226,170,0.22)'; g.fillRect(Math.round(x), Math.round(y), Math.floor(rr(2, 7)), 1); }
    g.fillStyle = lin(g, 0, CY - RY + PIT, 0, CY - RY + PIT + 26, ['rgba(30,10,12,0.6)', 'rgba(30,10,12,0)']); g.fillRect(0, CY - RY, RW, PIT + 26);
    g.fillStyle = lin(g, CX - RX, 0, CX - RX + 34, 0, ['rgba(30,10,12,0.45)', 'rgba(30,10,12,0)']); g.fillRect(CX - RX, 0, 34, RH); g.restore();
    /* los muros de los lados y el zaguán de adelante */
    for (const x0 of [0, RW - SIDE]) { g.fillStyle = lin(g, x0, 0, x0 + SIDE, 0, x0 ? [C('brick', 1), C('brick', 3), C('brick', 1)] : [C('brick', 1), C('brick', 3), C('brick', 2)]); g.fillRect(x0, WALL - 8, SIDE, RH); for (let y = WALL; y < RH; y += 6) { g.fillStyle = C('brick', 1); g.fillRect(x0, y, SIDE, 1); } for (let y = WALL + 14; y < RH; y += 44) { g.fillStyle = C('tile', 3); g.fillRect(x0 + 3, y, SIDE - 6, 12); g.fillStyle = C('gold', 4); g.fillRect(x0 + 3, y, SIDE - 6, 1); g.fillRect(x0 + 3, y + 11, SIDE - 6, 1); star8(g, x0 + SIDE / 2, y + 6, 4, C('bone', 4), C('cobalt', 1)); } const s0 = x0 ? x0 - 18 : SIDE; g.fillStyle = lin(g, s0, 0, s0 + 18, 0, x0 ? ['rgba(24,8,16,0)', 'rgba(24,8,16,0.5)'] : ['rgba(24,8,16,0.5)', 'rgba(24,8,16,0)']); g.fillRect(s0, WALL, 18, RH - WALL); }
    g.fillStyle = lin(g, 0, RH - 18, 0, RH, ['rgba(16,6,12,0)', 'rgba(16,6,12,0.75)']); g.fillRect(0, RH - 18, RW, 18);
  }

  /* ---------- la sala ---------- */
  const LOOKS = [{ robe: 'turq', robe2: 'gold', skin: 'skin2', hat: 'turbante', hatCol: 'linen', beard: 'hair' }, { robe: 'linen', robe2: 'crimson', skin: 'skin2', hat: 'turbante', hatCol: 'gold', beard: 'hair', sash: 'crimson' }, { robe: 'silk', robe2: 'gold', skin: 'skin2', hat: 'velo', hatCol: 'silk' }, { robe: 'lapis', robe2: 'linen', skin: 'skin2', hat: 'turbante', hatCol: 'silk', beard: 'hair' }, { robe: 'wool', robe2: 'turq', skin: 'skin2', hat: 'rapado', beard: 'hair', sash: 'gold' }, { robe: 'linen', robe2: 'turq', skin: 'skin2', hat: 'velo', hatCol: 'linen' }, { robe: 'clay', robe2: 'gold', skin: 'skin2', hat: 'turbante', hatCol: 'turq', beard: 'hair' }, { robe: 'turq', robe2: 'steel', skin: 'skin2', hat: 'yelmo', hatCol: 'steel', hold: 'shamshir', sash: 'gold', mail: 1 }];
  let st = null;
  const flips = new Map(); const flip = c => { let f = flips.get(c); if (!f) flips.set(c, (f = Pix.flip(c))); return f; };
  function build() {
    if (!st) { const bg = Pix.canvas(RW, RH); paint(bg.getContext('2d'), 7); Pix.process(bg, { pal: Pal.set('brick', 'tile', 'cobalt', 'gold', 'bone', 'mirror', 'crimson', 'wood', 'steel', 'skin2', 'hair').concat(Pal.R.void, [[10, 6, 14], [24, 12, 22], [44, 22, 30], [106, 63, 32], [138, 84, 40], [169, 106, 52], [192, 130, 68], [211, 154, 88], [226, 178, 116], [74, 40, 22]]), dither: 0.35, alpha: 1, pop: 0.16 });
      st = { bg, clubs: clubs(), sang: [sang(-1), sang(1)], lamp: lamp(), sardam: sardam(), tombak: [tombak(0), tombak(1)], bell: bell(), nucas: [nuca('turq', 'linen', 0), nuca('silk', 'gold', 1), nuca('linen', 'linen', 2), nuca('lapis', 'silk', 0), nuca('clay', 'turq', 1)], fire: Room.fireFrames() }; }
    const props = [], lights = [], R = { id: 'zurkhaneh', kind: 'arena', name: 'La Zurkhaneh', n: 0, RW, RH, bg: st.bg, props, lights, pools: [], fire: st.fire, doors: [], bounds: [CX - RX + 12, CX + RX - 12, CY - RY + 27, CY + RY - 6], oct: { cx: CX, cy: CY + 10, rx: RX - 12, ry: RY - 16, kx: KX - 4, ky: KY - 8 },
      ambient: [172, 146, 142], sun: true, grade: { tint: [255, 206, 150], amt: 0.07, vig: 0.66 }, spawn: { x: CX, y: CY }, centro: { x: CX, y: CY + 12 }, vitor: 0, campana: 0 };
    const salto = i => (R.vitor > 0 ? Math.abs(Math.sin(Game.G.time * 9 + i * 1.7)) * 5 * Math.min(1, R.vitor) : 0);
    // los que miran: al fondo (a los dos lados del sardam), a los costados y, de espaldas, de este lado
    const alFondo = [[128, 152, 0], [168, 148, 2], [208, 152, 3], [248, 149, 7], [RW - 248, 149, 4], [RW - 208, 152, 5], [RW - 168, 148, 1], [RW - 128, 152, 6], [42, 238, 4], [40, 300, 1], [RW - 42, 238, 3], [RW - 40, 300, 2]];
    alFondo.forEach(([x, y, k], i) => { const face = x < CX ? 1 : -1; props.push({ x, y, shadow: 9, draw: img => { const fr = Util.person(LOOKS[k], Math.floor(Game.G.time / (R.vitor > 0 ? 0.18 : 0.6) + i) % 2); img(face > 0 ? fr : flip(fr), x, y - salto(i), 24, 64); } }); });
    for (let i = 0; i < 9; i++) { const x = 60 + i * 69 + (i % 2) * 8; if (Math.abs(x - CX) < 24) continue; props.push({ x, y: RH + 20, shadow: 0, draw: img => img(st.nucas[(i * 2) % 5], x, RH + 8 - salto(i + 3), 20, 34) }); }
    // el morshed en su puesto: sacude el tombak y, cuando suena la campana, la jala
    props.push({ x: CX - 4, y: 131, shadow: 0, draw: img => img(Util.person({ robe: 'linen', robe2: 'gold', skin: 'skin2', hat: 'turbante', hatCol: 'crimson', beard: 'bone' }, Math.floor(Game.G.time / 0.3) % 2), CX - 4, 136, 24, 64) });
    props.push({ x: CX, y: 138, img: st.sardam, ox: 48, oy: 42, shadow: 0 }, { x: CX - 6, y: 139, shadow: 0, draw: img => img(st.tombak[Math.floor(Game.G.time / 0.15) % 2], CX - 4, 120, 13, 24) });
    props.push({ x: CX + 26, y: 139.5, shadow: 0, draw: (img, api) => { const a = R.campana > 0 ? Math.sin(R.campana * 22) * 0.5 * Math.min(1, R.campana) : 0; const V = api.V, c = api.ctx; c.save(); c.translate(api.sx(CX + 26), api.sy(64)); c.rotate(a); c.drawImage(st.bell, -9 * V.s, 0, 18 * V.s, 22 * V.s); c.restore(); } });
    // las mazas y los escudos, contra el muro y en las esquinas de la galería
    props.push({ x: 84, y: 146, img: st.clubs, ox: 22, oy: 50, shadow: 14 }, { x: RW - 84, y: 146, img: st.clubs, ox: 22, oy: 50, shadow: 14 }, { x: 46, y: 372, img: st.sang[0], ox: 17, oy: 48, shadow: 12 }, { x: 76, y: 392, img: st.sang[1], ox: 17, oy: 48, shadow: 12 }, { x: RW - 46, y: 372, img: st.sang[1], ox: 17, oy: 48, shadow: 12 }, { x: RW - 76, y: 392, img: st.sang[0], ox: 17, oy: 48, shadow: 12 });
    const farol = (x, y) => { props.push({ x, y, img: st.lamp, ox: 13, oy: 62, fire: true, fireY: 56, shadow: 8 }); lights.push({ x, y: y - 48, r: 150, c: [255, 184, 96], a: 0.95, flick: true }); };
    farol(CX - 66, 146); farol(CX + 66, 146); farol(48, 186); farol(RW - 48, 186);
    lights.push({ x: CX, y: CY, r: 300, c: [255, 226, 170], a: 0.6 }, { x: CX, y: 74, r: 90, c: [255, 200, 120], a: 0.5 }, { x: 60, y: 380, r: 130, c: [255, 170, 90], a: 0.4 }, { x: RW - 60, y: 380, r: 130, c: [255, 170, 90], a: 0.4 });
    return R;
  }
  return { build };
})();
