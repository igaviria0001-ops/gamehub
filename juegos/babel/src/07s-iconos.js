/* =========================================================================
   ÍCONOS DEL EQUIPO (pedido de Ignacio: «que se vean todos distintos, más
   detallados y visibles»). 22×22 en pixel art con su contorno:
   · armas: una por tipo y oficio (lanza, tridente, alabarda, guadaña; arco,
     arco largo, ballesta, arco escita; frascos, incensario, cerbatana,
     ánforas; espadas, chakrams, abanicos, urumi), con el metal del mundo;
   · armaduras: cada espacio con la forma y los colores del mundo de donde
     salió (bronce y lapislázuli de Babilonia, oro y loza del Nilo, jade de
     Angkor, plata y tocapus de los Andes, hierro y piel del Norte, oro y
     turquesa de Persia, metal de estrellas de la Cima).
   Iconos.of(it, kind) → lienzo (se guarda en caché).
   ========================================================================= */
const Iconos = (() => {
  const S = 22, cache = new Map();
  // materiales de cada mundo: m metal, a adorno, c tela, g gema
  const LOOK = {
    babilonia: { m: 'bronze', a: 'lapis', c: 'crimson', g: 'lapis' }, egipto: { m: 'gold', a: 'faience', c: 'linen', g: 'faience' },
    angkor: { m: 'gold', a: 'jade', c: 'silk', g: 'jade' }, andes: { m: 'steel', a: 'crimson', c: 'weave', g: 'turq' },
    norte: { m: 'iron', a: 'fur', c: 'cloak', g: 'frost' }, persia: { m: 'gold', a: 'turq', c: 'silk', g: 'turq' },
    cima: { m: 'mythic', a: 'violet', c: 'star', g: 'violet' } };
  const C = (n, i) => Pal.c(n, i);
  const poly = (g, pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); };
  const ln = (g, a, b, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  const PAL = () => Pal.set('wood', 'steel', 'gold', 'bronze', 'crimson', 'leather', 'lapis', 'linen', 'clay', 'bone', 'jade', 'faience', 'silk', 'weave', 'turq', 'iron', 'fur', 'cloak', 'frost', 'mythic', 'violet', 'star', 'hair').concat([[255, 255, 255], [255, 236, 190]]);
  function of(it, kind) {
    if (!it) return null; const w = it.w || 'babilonia', key = it.slot === 'weapon' ? 'w' + kind + (it.wt | 0) + w + (it.rar >= 4 ? 'm' : '') : it.slot + w;
    if (cache.has(key)) return cache.get(key);
    const L = LOOK[w] || LOOK.babilonia, myth = it.rar >= 4;
    const c = Pix.bake(S, S, g => { g.translate(11, 11); if (it.slot === 'weapon') weapon(g, kind, it.wt | 0, myth ? LOOK.cima : L); else armor(g, it.slot, w, L); }, { pal: PAL(), dither: 0, outline: true, rim: 0.45 });
    cache.set(key, c); return c;
  }
  /* ---------- armas (en diagonal, la punta arriba a la derecha) ---------- */
  function weapon(g, kind, wt, L) {
    const m = L.m;
    if (kind === 'guard') { g.rotate(-PI / 4);
      ln(g, [-11, 0], [6, 0], 2, C('wood', 2)); ln(g, [-11, 0], [6, 0], 0.8, C('wood', 4));
      if (wt === 0) { poly(g, [[5, -2.5], [12, 0], [5, 2.5]], C(m, 4)); g.fillStyle = C(L.a, 3); g.fillRect(3, -1.5, 2, 3); }
      else if (wt === 1) { g.fillStyle = C(m, 2); g.fillRect(5, -5, 2, 10); for (const y of [-4.5, 0, 4.5]) { poly(g, [[6, y - 0.8], [11 + (y ? 0 : 2), y - 0.6], [12 + (y ? 0 : 2), y], [11 + (y ? 0 : 2), y + 0.6], [6, y + 0.8]], C(m, 4)); } }
      else if (wt === 2) { poly(g, [[5, -1.5], [11, 0], [5, 1.5]], C(m, 4)); poly(g, [[0, -1], [-1, -6], [1, -9], [6, -8.5], [6, -1]], C(m, 3)); ln(g, [-1, -6], [1.5, -8.8], 1, C(m, 5)); poly(g, [[1, 1], [-1, 5], [3, 1]], C(m, 2)); }
      else { g.fillStyle = C(L.a, 3); g.fillRect(3, -1.5, 3, 3); poly(g, [[5, -1], [5, 1.5], [1, 6], [-5, 9.5], [-1, 5.5], [3, 0.5]], C(m, 4)); ln(g, [5, 1.2], [-4, 8.8], 0.8, C(m, 5)); } }
    else if (kind === 'arch') {
      if (wt === 2) { g.rotate(-PI / 5); poly(g, [[-9, -1.5], [7, -1.5], [7, 1.5], [-6, 1.5], [-9, 4]], C('wood', 3)); ln(g, [5, -8], [5, 8], 1.8, C(m, 3)); ln(g, [5, -8], [-1, 0], 0.6, C('linen', 4)); ln(g, [5, 8], [-1, 0], 0.6, C('linen', 4)); poly(g, [[7, -0.5], [11, -0.5], [9, -2]], C('steel', 4)); }
      else { g.rotate(-PI / 4); const R = wt === 1 ? 11 : wt === 3 ? 7 : 9;
        g.strokeStyle = C(wt === 3 ? 'bone' : wt === 1 ? 'hair' : 'wood', 2); g.lineWidth = 2; g.beginPath(); g.moveTo(-2, -R); g.quadraticCurveTo(6, 0, -2, R); g.stroke();
        if (wt === 3) { ln(g, [-2, -R], [0, -R - 2.5], 1.6, C('bone', 3)); ln(g, [-2, R], [0, R + 2.5], 1.6, C('bone', 3)); g.fillStyle = C('crimson', 3); g.fillRect(1, -4, 2, 2); g.fillRect(1, 2, 2, 2); }
        ln(g, [-2, -R], [-2, R], 0.6, C('linen', 4)); ln(g, [-6, 0], [9, 0], 1, C('wood', 3)); poly(g, [[9, -1.5], [12, 0], [9, 1.5]], C('steel', 4)); g.fillStyle = C(m, 4); g.fillRect(2, -1, 2, 2); } }
    else if (kind === 'alch') {
      if (wt === 0) { for (const [x, y, l] of [[-4, 2, 'jade'], [4, -2, 'violet']]) { g.fillStyle = C('linen', 2); g.beginPath(); g.arc(x, y + 2, 4.2, 0, TAU); g.fill(); g.fillStyle = C(l, 3); g.beginPath(); g.arc(x, y + 2, 3.4, 0, TAU); g.fill(); g.fillStyle = C('linen', 4); g.fillRect(x - 1, y - 4, 2, 3); g.fillStyle = C('wood', 2); g.fillRect(x - 1, y - 5, 2, 1.4); g.fillStyle = '#ffffff'; g.fillRect(x - 2, y + 1, 1, 2); } }
      else if (wt === 1) { for (let i = 0; i < 4; i++) { g.fillStyle = C('steel', i % 2 ? 2 : 4); g.fillRect(-6 + i * 1.6, -9 + i * 2.6, 1.6, 2); } g.fillStyle = C(m, 3); g.beginPath(); g.arc(1, 4, 6, 0, TAU); g.fill(); g.fillStyle = C(m, 5); g.beginPath(); g.arc(-1, 2, 2.4, 0, TAU); g.fill(); poly(g, [[-3, -1], [1, -5], [5, -1]], C(m, 2)); g.fillStyle = '#ffb040'; g.fillRect(0, 5, 2, 1); g.fillRect(3, 3, 1, 1); g.fillRect(-2, 6, 1, 1); }
      else if (wt === 2) { g.rotate(-PI / 4); ln(g, [-10, 0], [10, 0], 2.6, C('wood', 2)); ln(g, [-10, 0], [10, 0], 1, C('wood', 4)); for (const x of [-7, 0, 7]) { g.fillStyle = C(L.a === 'fur' ? 'jade' : L.a, 3); g.fillRect(x, -1.5, 1.6, 3); } poly(g, [[11, 0], [14, -1], [14, 1]], C('jade', 4)); }
      else { poly(g, [[-2, -9], [2, -9], [2, -6], [6, -2], [5, 4], [1, 9], [-1, 9], [-5, 4], [-6, -2], [-2, -6]], C('clay', 3)); g.fillStyle = C('clay', 4); g.fillRect(-4, -2, 2, 6); g.fillStyle = C('hair', 1); g.fillRect(-5, 2, 10, 1); g.fillStyle = C(m, 4); g.fillRect(-5, -1, 10, 1); ln(g, [-2, -7], [-6, -6], 1, C('clay', 2)); ln(g, [2, -7], [6, -6], 1, C('clay', 2)); } }
    else { // la Danzante
      if (wt === 0) { for (const k of [-1, 1]) { g.save(); g.rotate(k * 0.45 - PI / 2 + (k > 0 ? 0.1 : 0)); poly(g, [[-1, -1], [6, -1.6], [12, -0.6], [14, 1.4], [10, 0.6], [5, 1], [-1, 1]], C(m === 'bronze' ? 'steel' : m, 4)); g.fillStyle = C(L.a, 3); g.fillRect(-3, -1.5, 2, 3); g.restore(); } }
      else if (wt === 1) { for (const [x, y] of [[-3, 3], [3, -3]]) { g.strokeStyle = C(m === 'bronze' ? 'steel' : m, 3); g.lineWidth = 2.4; g.beginPath(); g.arc(x, y, 5.2, 0, TAU); g.stroke(); g.strokeStyle = C('steel', 5); g.lineWidth = 0.8; g.beginPath(); g.arc(x, y, 6.2, PI * 1.1, PI * 1.6); g.stroke(); g.fillStyle = C(L.a, 3); g.fillRect(x - 1, y - 6, 2, 2); } }
      else if (wt === 2) { for (let k = 0; k <= 6; k++) { const a = -PI * 0.95 + k / 6 * PI * 0.9; ln(g, [0, 7], [Math.cos(a) * 11, 7 + Math.sin(a) * 11], 1, C('steel', k % 2 ? 2 : 4)); } g.fillStyle = C(L.c === 'star' ? 'violet' : 'crimson', 3); g.beginPath(); g.moveTo(0, 7); for (let k = 0; k <= 12; k++) { const a = -PI * 0.95 + k / 12 * PI * 0.9; g.lineTo(Math.cos(a) * 10, 7 + Math.sin(a) * 10); } g.closePath(); g.fill(); g.fillStyle = C(m, 4); for (let k = 0; k <= 12; k += 2) { const a = -PI * 0.95 + k / 12 * PI * 0.9; g.fillRect(Math.cos(a) * 9, 7 + Math.sin(a) * 9, 1, 1); } }
      else { g.strokeStyle = C('steel', 4); g.lineWidth = 1.2; g.beginPath(); g.moveTo(-8, 8); for (let k = 0; k <= 20; k++) { const u = k / 20; g.lineTo(-8 + u * 18, 8 - u * 16 + Math.sin(u * 9) * 2.4); } g.stroke(); ln(g, [-10, 10], [-7, 7], 2.4, C(m, 3)); } }
  }
  /* ---------- armaduras: la forma y el adorno según el mundo ---------- */
  function armor(g, slot, w, L) {
    const m = L.m, a = L.a, c = L.c;
    if (slot === 'head') {
      if (w === 'egipto') { poly(g, [[-7, -6], [7, -6], [8, 2], [6, 9], [3, 9], [3, 2], [-3, 2], [-3, 9], [-6, 9], [-8, 2]], C(m, 3)); for (let y = -4; y < 9; y += 3) { g.fillStyle = C(a, 3); g.fillRect(-7, y, 3, 1); g.fillRect(4, y, 3, 1); } g.fillStyle = C(m, 5); g.fillRect(-6, -6, 12, 2); poly(g, [[-1, -9], [1, -9], [1, -6], [-1, -6]], C(a, 4)); }
      else if (w === 'angkor') { for (let k = 0; k < 4; k++) poly(g, [[-7 + k * 1.5, 2 - k * 3.5], [7 - k * 1.5, 2 - k * 3.5], [6 - k * 1.5, -1 - k * 3.5], [-6 + k * 1.5, -1 - k * 3.5]], C(m, k % 2 ? 2 : 4)); g.fillStyle = C(a, 3); g.fillRect(-1, -2, 2, 2); g.fillRect(-1, -9, 2, 2); poly(g, [[-1, -13], [1, -13], [0, -16]], C(m, 5)); g.fillStyle = C(m, 3); g.fillRect(-7, 2, 14, 3); }
      else if (w === 'andes') { g.fillStyle = C(m, 3); g.fillRect(-7, 0, 14, 5); g.fillStyle = C(m, 5); g.fillRect(-7, 0, 14, 1); for (let x = -6; x < 7; x += 3) { g.fillStyle = C(c, (x / 3) % 2 ? 2 : 4); g.fillRect(x, 2, 2, 2); } for (let k = 0; k < 7; k++) { const an = -PI * 0.85 + k / 6 * PI * 0.7; ln(g, [0, 0], [Math.cos(an) * 10, Math.sin(an) * 11], 2, C(k % 2 ? a : 'gold', 3)); } }
      else if (w === 'norte') { g.fillStyle = C(m, 3); g.beginPath(); g.arc(0, 2, 7.5, PI, TAU); g.fill(); g.fillStyle = C(m, 5); g.fillRect(-1, -5, 2, 7); g.fillStyle = C(m, 2); g.fillRect(-7, 2, 14, 3); g.strokeStyle = C(m, 4); g.lineWidth = 1.2; g.beginPath(); g.arc(-3, 5, 2.2, PI, TAU); g.arc(3, 5, 2.2, PI, TAU); g.stroke(); g.fillStyle = C(a, 3); g.fillRect(-8, 1, 16, 2); }
      else if (w === 'persia') { g.fillStyle = C(m, 3); g.beginPath(); g.moveTo(-7, 3); g.quadraticCurveTo(-7, -7, 0, -10); g.quadraticCurveTo(7, -7, 7, 3); g.closePath(); g.fill(); for (let x = -6; x <= 6; x += 2) { g.fillStyle = C('steel', 3 + (x % 4 ? 1 : 0)); g.fillRect(x, 3, 1, 6); } g.fillStyle = C(a, 3); g.fillRect(-1, -6, 2, 6); ln(g, [0, -10], [4, -15], 1.8, C(a, 4)); g.fillStyle = C(m, 5); g.fillRect(-7, 2, 14, 1); }
      else if (w === 'cima') { g.fillStyle = C(m, 3); g.fillRect(-7, 1, 14, 3); for (let k = 0; k < 5; k++) { const x = -6 + k * 3; poly(g, [[x - 1.5, 1], [x, -5 - (k === 2 ? 4 : 0)], [x + 1.5, 1]], C(m, k === 2 ? 5 : 4)); } g.fillStyle = C(a, 3); g.fillRect(-1, -2, 2, 2); g.fillStyle = '#ffffff'; g.fillRect(-6, -8, 1, 1); g.fillRect(6, -6, 1, 1); }
      else { g.fillStyle = C(m, 3); g.beginPath(); g.moveTo(-7, 4); g.lineTo(-6, -2); g.lineTo(0, -10); g.lineTo(6, -2); g.lineTo(7, 4); g.closePath(); g.fill(); g.fillStyle = C(m, 5); g.fillRect(-2, -7, 2, 10); g.fillStyle = C(a, 3); g.fillRect(-7, 2, 14, 2); poly(g, [[0, -10], [-5, -14], [-9, -9], [-3, -9]], C(c, 3)); } }
    else if (slot === 'chest') {
      poly(g, [[-8, -8], [8, -8], [7, 9], [-7, 9]], C(w === 'andes' ? c : w === 'norte' ? 'iron' : m, w === 'andes' ? 3 : 2));
      if (w === 'egipto') { g.fillStyle = C(m, 4); g.beginPath(); g.arc(0, -8, 9, 0, PI); g.fill(); for (let r = 3; r < 9; r += 2) { g.strokeStyle = C(r % 4 === 1 ? a : m, 3); g.lineWidth = 1; g.beginPath(); g.arc(0, -8, r, 0.1, PI - 0.1); g.stroke(); } }
      else if (w === 'angkor') { for (let y = -6; y < 9; y += 3) for (let x = -6 + (y % 2 ? 1 : 0); x < 7; x += 3) { g.fillStyle = C(a, (x + y) % 2 ? 2 : 4); g.fillRect(x, y, 2, 2); } g.fillStyle = C(m, 4); g.fillRect(-8, -8, 16, 2); }
      else if (w === 'andes') { for (let y = -6; y < 9; y += 4) for (let x = -6; x < 7; x += 4) { g.fillStyle = C((x + y) % 8 ? 'gold' : 'linen', 3); g.fillRect(x, y, 3, 3); g.fillStyle = C(a, 3); g.fillRect(x + 1, y + 1, 1, 1); } }
      else if (w === 'norte') { for (let y = -7; y < 9; y += 2) for (let x = -7 + (y % 4 ? 1 : 0); x < 8; x += 2) { g.fillStyle = C('iron', 4); g.fillRect(x, y, 1, 1); } g.fillStyle = C(a, 3); g.fillRect(-9, -9, 18, 3); g.fillStyle = C(a, 4); for (let x = -8; x < 9; x += 2) g.fillRect(x, -10, 1, 2); }
      else if (w === 'persia') { for (let y = -6; y < 9; y += 4) for (let x = -6; x < 7; x += 4) { g.fillStyle = C(a, 3); g.fillRect(x, y, 3, 3); g.fillStyle = C(m, 5); g.fillRect(x + 1, y + 1, 1, 1); } g.fillStyle = C(m, 4); g.fillRect(-8, -8, 16, 1); }
      else if (w === 'cima') { g.fillStyle = C(c, 2); g.fillRect(-7, -7, 14, 15); g.fillStyle = '#ffffff'; for (const [x, y] of [[-4, -4], [2, -2], [-2, 3], [4, 5], [-5, 6]]) g.fillRect(x, y, 1, 1); g.fillStyle = C(a, 3); g.fillRect(-1, -8, 2, 17); }
      else { for (let y = -6; y < 9; y += 3) for (let x = -7 + (y % 2 ? 1 : 0); x < 7; x += 3) { g.fillStyle = C(m, 4); g.fillRect(x, y, 2, 2); } g.fillStyle = C(a, 3); g.fillRect(-1, -8, 2, 17); g.fillRect(-8, -1, 16, 2); } }
    else if (slot === 'cape') {
      poly(g, [[-5, -9], [5, -9], [9, 9], [-9, 9]], C(w === 'cima' ? 'star' : w === 'norte' ? 'cloak' : c === 'weave' ? 'crimson' : c === 'linen' ? 'faience' : c, 3));
      g.fillStyle = C(m, 4); g.fillRect(-5, -9, 10, 2);
      if (w === 'norte') { g.fillStyle = C('fur', 3); g.fillRect(-6, -10, 12, 3); g.fillStyle = C('fur', 4); for (let x = -6; x < 6; x += 2) g.fillRect(x, -11, 1, 2); }
      else if (w === 'andes') { for (let x = -8; x < 9; x += 3) { g.fillStyle = C(x % 2 ? 'gold' : 'weave', 3); g.fillRect(x, 6, 2, 2); } }
      else if (w === 'cima') { g.fillStyle = '#ffffff'; for (const [x, y] of [[-3, -3], [2, 0], [-5, 5], [5, 6], [0, 4]]) g.fillRect(x, y, 1, 1); }
      else { g.fillStyle = C(a, 3); g.fillRect(-8, 7, 16, 2); g.fillStyle = C(m, 5); for (let x = -7; x < 8; x += 3) g.fillRect(x, 7, 1, 1); } }
    else if (slot === 'hands') {
      g.fillStyle = C(w === 'norte' ? 'leather' : m, 3); g.fillRect(-6, -6, 10, 12); g.fillRect(4, -3, 3, 5); g.fillStyle = C(w === 'norte' ? 'leather' : m, 5); g.fillRect(-6, -6, 2, 12);
      g.fillStyle = C(a, 3); g.fillRect(-6, 3, 10, 3); if (w === 'norte') { g.fillStyle = C('fur', 4); g.fillRect(-7, 5, 12, 2); } else { g.fillStyle = C(L.g, 4); g.fillRect(-2, 4, 2, 1); } }
    else if (slot === 'feet') {
      if (w === 'egipto') { poly(g, [[-6, 4], [8, 4], [8, 7], [-6, 7]], C('leather', 3)); ln(g, [-4, 4], [-1, -6], 1.4, C(m, 4)); ln(g, [2, 4], [-1, -6], 1.4, C(m, 4)); g.fillStyle = C(a, 3); g.fillRect(-2, -2, 2, 2); }
      else { g.fillStyle = C(w === 'norte' ? 'fur' : 'leather', 3); g.fillRect(-5, -8, 6, 12); g.fillRect(-5, 2, 11, 5); g.fillStyle = C(m, 4); g.fillRect(-5, -1, 6, 2); g.fillStyle = C(a, 3); g.fillRect(-5, -8, 6, 2); if (w === 'andes') { g.fillStyle = C('weave', 4); g.fillRect(-4, -5, 1, 1); g.fillRect(-1, -5, 1, 1); } if (w === 'cima') { g.fillStyle = '#ffffff'; g.fillRect(-3, -4, 1, 1); } } }
    else { // amuleto
      g.strokeStyle = C(m, 4); g.lineWidth = 1; g.beginPath(); g.arc(0, -4, 6, PI * 0.15, PI * 0.85, true); g.stroke();
      if (w === 'egipto') { g.fillStyle = C(m, 4); g.beginPath(); g.arc(0, 4, 4, 0, TAU); g.fill(); g.fillStyle = C(a, 3); g.fillRect(-3, 3, 6, 2); g.fillStyle = '#ffffff'; g.fillRect(-1, 3, 2, 1); }
      else if (w === 'andes') { poly(g, [[-5, 1], [5, 1], [5, 3], [3, 3], [3, 5], [1, 5], [1, 7], [-1, 7], [-1, 5], [-3, 5], [-3, 3], [-5, 3]], C(m, 4)); g.fillStyle = C(L.g, 3); g.fillRect(-1, 2, 2, 2); }
      else if (w === 'norte') { poly(g, [[-2, 0], [2, 0], [1, 8], [-1, 8]], C('bone', 4)); g.fillStyle = C(L.g, 3); g.fillRect(-1, 1, 2, 2); }
      else if (w === 'cima') { for (let k = 0; k < 7; k++) { const an = k / 7 * TAU - PI / 2; ln(g, [0, 4], [Math.cos(an) * 5, 4 + Math.sin(an) * 5], 1, C(m, 5)); } g.fillStyle = C(a, 3); g.fillRect(-1, 3, 2, 2); }
      else { g.fillStyle = C(L.g, 3); g.beginPath(); g.arc(0, 4, 4, 0, TAU); g.fill(); g.fillStyle = C(L.g, 5); g.fillRect(-2, 2, 2, 2); g.fillStyle = C(m, 4); g.fillRect(-1, -1, 2, 2); } }
  }
  return { of, LOOK };
})();
