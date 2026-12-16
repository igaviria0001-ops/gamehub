/* =========================================================================
   HÉROES · esqueleto común, materiales, equipo por capas y horneado.
   Cada oficio (03b…03e) registra su dibujo y sus animaciones en Hero.OF.
   Un héroe se hornea según su oficio, su jugador (color de la capa: J1 oro,
   J2 celeste) y su equipo (cada pieza en un nivel: 0 inicial, 1 del
   Lamassu, 2 mítico). Las animaciones son rápidas, con anticipación,
   golpe con estela (smear) y seguimiento.
   ========================================================================= */
const Hero = (() => {
  const FW = 128, FH = 104, OX = 56, OY = 94;
  const OF = {};
  Object.assign(Pal.R, {
    mythic: Col.ramp('#9ea4ea', 7, { lo: 0.1, hi: 0.96, shift: 12 }),
    star: Col.ramp('#2c2468', 5, { lo: 0.05, hi: 0.5 }),
    violet: Col.ramp('#a46cff', 5, { lo: 0.3, hi: 0.92 }),
    jade: Col.ramp('#3fae7a', 6, { lo: 0.1, hi: 0.85 }),
    cloth: Col.ramp('#5a4a6e', 5, { lo: 0.08, hi: 0.6 })
  });
  /* los tintes de la tejedora (colores de tintes de verdad de cada cultura): una rampa para la tela, una oscura
     (pantalones) y una clara. Los nombres, de dónde salen y cómo se ganan están en 07v-habitantes. */
  const TINTE = { cochinilla: ['#b4183c'], anil: ['#2b3a8c'], chilca: ['#4f8a2c'], qolle: ['#dca21c', 14], babilonia: ['#1f45c8'], egipcio: ['#1b93b8'], jade: ['#2a9c6c'],
    amaru: ['#e2521c', 16], aurora: ['#22c49a', 40], azafran: ['#f0901a', 14], noche: ['#33246e', 26], purpura: ['#74185e'], oro: ['#d8a43a', 18] };
  const hexOf = c => '#' + c.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  for (const id in TINTE) { const [hx, sh] = TINTE[id], c = Col.hex(hx), o = sh != null ? { shift: sh } : {};
    Pal.R['tinte_' + id] = Col.ramp(hx, 6, Object.assign({ lo: 0.09, hi: 0.8 }, o));
    Pal.R['tinteD_' + id] = Col.ramp(hexOf(c.map(v => v * 0.6)), 5, Object.assign({ lo: 0.05, hi: 0.46 }, o));
    Pal.R['tinteL_' + id] = Col.ramp(hexOf(Col.mix(c, [255, 255, 255], 0.38)), 5, Object.assign({ lo: 0.3, hi: 0.93 }, o)); }
  const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const mixp = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  function ik(a, b, l1, l2, bend) {
    let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
    const mx = l1 + l2 - 0.05; if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; b = [a[0] + dx, a[1] + dy]; }
    const ang = Math.atan2(dy, dx), A = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d || 1), -1, 1));
    const j = ang - bend * A; return { j: [a[0] + Math.cos(j) * l1, a[1] + Math.sin(j) * l1], e: b };
  }
  function line(g, pts, w, col, off) { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => { const x = p[0] + (off ? off[0] : 0), y = p[1] + (off ? off[1] : 0); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }
  /* miembro con volumen: borde oscuro, color, brillo arriba-izquierda */
  function limb(g, pts, w, base, hi, dark) { line(g, pts, w + 1.3, dark); line(g, pts, w, base); line(g, pts, Math.max(1, w * 0.34), hi, [-0.6, -0.7]); }
  function ell(g, x, y, rx, ry, fill, a = 0) { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), a, 0, TAU); g.fill(); }
  function lin(g, x0, y0, x1, y1, st) { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; }
  function poly(g, pts, fill, stroke, lw) { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1; g.stroke(); } }
  const key = (ks, t) => {
    let a = ks[0], b = ks[ks.length - 1];
    for (let i = 0; i < ks.length - 1; i++) if (t >= ks[i].t && t <= ks[i + 1].t) { a = ks[i]; b = ks[i + 1]; break; }
    const u = b.t === a.t ? 0 : ease.io((t - a.t) / (b.t - a.t)), o = {};
    for (const k in a) { if (k === 't') continue; const va = a[k], vb = b[k] != null ? b[k] : va;
      o[k] = Array.isArray(va) ? [lerp(va[0], vb[0], u), lerp(va[1], vb[1], u)] : typeof va === 'number' ? lerp(va, vb, u) : (u < 0.5 ? va : vb); }
    return o;
  };
  /* correr: zancada larga, el cuerpo inclinado, rebote marcado */
  function runPose(t, o = {}) {
    const p = t * TAU, st = o.stride || 8, lf = o.lift || 4.5;
    return { fF: [Math.cos(p) * st + 2, -Math.max(0, Math.sin(p)) * lf], fB: [Math.cos(p + PI) * st, -Math.max(0, Math.sin(p + PI)) * lf],
      bob: -Math.abs(Math.sin(p)) * 2 + 1, lean: o.lean != null ? o.lean : 0.24, swing: Math.cos(p), wave: p * 2, cape: 5 };
  }
  /* rodar: el cuerpo encogido da una vuelta completa */
  function rollPose(t) { return { roll: t * TAU, hipY: -17, bob: 0, lean: 0.5, fF: [5, -6], fB: [-1, -4], tuck: 1, cape: 3, wave: t * 6 }; }
  function skeleton(P, D) {
    const hip = [P.hipX || 0, (P.hipY != null ? P.hipY : D.hipY) + (P.bob || 0)], lean = P.lean || 0;
    const T = (x, y) => add(hip, rot(x, y, lean));
    const neck = T(0.5, -D.torso), shF = T(1.5, -D.torso + 2), shB = T(-1.5, -D.torso + 2.5), hipF = T(1.2, 0), hipB = T(-1.2, 0.5);
    const head = add(neck, rot(1, -7, lean * 0.6 + (P.tilt || 0)));
    const fF = P.tuck ? add(hip, [5, 10]) : P.fF, fB = P.tuck ? add(hip, [-1, 11]) : P.fB;
    const legF = ik(hipF, fF, D.thigh, D.shin, 1), legB = ik(hipB, fB, D.thigh, D.shin, 1);
    const hF = P.tuck ? add(hip, [8, -8]) : P.hF, hB = P.tuck ? add(hip, [4, -6]) : P.hB;
    const armF = ik(shF, hF, D.upper, D.fore, -1), armB = ik(shB, hB, D.upper, D.fore, P.bendB || -1);
    return (ultS = { hip, lean, T, neck, shF, shB, head, legF, legB, armF, armB, hipF, hipB });
  }
  /* estela del golpe (smear), dentro del cuadro: se vuelve pixel art con el resto */
  function smear(g, c, m) {
    if (!m) return;
    if (m.k === 'thrust') { const a = m.a, h = c; g.fillStyle = 'rgba(255,240,200,0.95)'; g.beginPath();
      g.moveTo(h[0] + Math.cos(a) * 8 - Math.sin(a) * 2.4, h[1] + Math.sin(a) * 8 + Math.cos(a) * 2.4); g.lineTo(h[0] + Math.cos(a) * (m.len || 48), h[1] + Math.sin(a) * (m.len || 48)); g.lineTo(h[0] + Math.cos(a) * 8 + Math.sin(a) * 2.4, h[1] + Math.sin(a) * 8 - Math.cos(a) * 2.4); g.closePath(); g.fill(); return; }
    const r0 = m.r0 || 16, r1 = m.r1 || 40, col = m.col || [255, 236, 190];
    g.fillStyle = Col.str(col, 0.9); g.beginPath(); g.arc(c[0], c[1], r1, m.a0, m.a1, m.ccw); g.arc(c[0], c[1], r0, m.a1, m.a0, !m.ccw); g.closePath(); g.fill();
    const am = m.a0 + (m.a1 - m.a0) * 0.55; g.fillStyle = 'rgba(255,255,245,1)'; g.beginPath(); g.arc(c[0], c[1], r1, am, m.a1, m.ccw); g.arc(c[0], c[1], r1 - 3.5, m.a1, am, !m.ccw); g.closePath(); g.fill();
  }
  /* ---------- piezas comunes ---------- */
  function boot(g, L, far, M, tier) {
    if (M.at) M.at('feet'); const a = L.j, b = L.e, mat = tier === 2 ? 'mythic' : tier === 1 ? 'gold' : 'leather', base = tier === 0 ? 2 : 3;
    line(g, [mixp(a, b, 0.4), [b[0], b[1] - 1]], 5, M.c(mat, far ? base - 2 : base));
    line(g, [mixp(a, b, 0.4), [b[0], b[1] - 1]], 1.2, M.c(mat, far ? base - 1 : base + 2), [-1.4, 0]);
    poly(g, [[b[0] - 2.8, b[1] - 3], [b[0] + 3.2, b[1] - 2.4], [b[0] + 5.6, b[1] - 0.8], [b[0] + 4.8, b[1] + 0.5], [b[0] - 3, b[1] + 0.5]], M.c(mat, far ? base - 2 : base - 1));
    const cuff = mixp(a, b, 0.4); g.fillStyle = M.c(tier ? (tier === 2 ? 'violet' : 'lapis') : 'leather', far ? 2 : 4); g.fillRect(cuff[0] - 2.6, cuff[1] - 0.6, 5.2, 1.6);
    if (tier === 2 && !far) { g.fillStyle = M.c('violet', 4); g.fillRect(b[0] + 2, b[1] - 2, 1, 1); }
    if (M.at) M.at(null);
  }
  function bracer(g, A, far, M, tier) {
    if (M.at) M.at('hands'); const e = A.e, j = A.j, m = mixp(j, e, 0.62), mat = tier === 2 ? 'mythic' : tier === 1 ? 'gold' : 'leather';
    line(g, [mixp(j, e, 0.35), mixp(j, e, 0.9)], 4.2, M.c(mat, far ? 1 : 3)); g.fillStyle = M.c(mat, far ? 2 : 5); g.fillRect(m[0] - 1, m[1] - 1, 2, 1);
    if (M.at) M.at(null); ell(g, e[0], e[1], 2, 2, M.c('skin', far ? 2 : 3));
  }
  /* capa larga, con pliegues; el ribete cambia con el nivel de la capa */
  function cape(g, S, P, M, o = {}) {
    const c = P.cape || 0, w = P.wave || 0, top = o.top || 0, len = o.len || 0;
    const ca = S.T(-3.5, -o.torso + 1 + top), cb = S.T(3, -o.torso + top);
    const bx = -12 - c * 1.3 - len * 0.3, by = -7 + len + Math.sin(w) * 1.2;
    const tip = [S.hip[0] - 2 - c * 0.35, S.hip[1] + 15 + len];
    g.beginPath(); g.moveTo(cb[0], cb[1]); g.lineTo(ca[0], ca[1]);
    g.bezierCurveTo(ca[0] - 5 - c * 0.4, ca[1] + 10, bx + 2, by - 8 + Math.sin(w + 1) * 1.5, bx, by);
    g.quadraticCurveTo(bx + 6, by + 3 + Math.sin(w + 2), tip[0], tip[1]);
    g.quadraticCurveTo(S.hip[0] + 1, S.hip[1] - 4, cb[0], cb[1]); g.closePath();
    const tier = M.tier('cape'); if (M.at) M.at('cape');
    g.fillStyle = tier === 2 ? lin(g, 0, ca[1], 0, by, [M.c('star', 3), M.c('star', 1), M.c('star', 0)]) : lin(g, 0, ca[1], 0, by + 4, [M.c('cape', 4), M.c('cape', 2), M.c('cape', 1)]); g.fill();
    if (tier === 2) { g.save(); g.clip(); const q = mulberry(7); for (let i = 0; i < 14; i++) { g.fillStyle = i % 3 ? M.c('violet', 4) : '#ffffff'; g.fillRect(Math.round(lerp(bx, cb[0], q())), Math.round(lerp(ca[1], by + 6, q())), 1, 1); } g.restore(); }
    if (M.weave && M.weave !== 'liso') { g.save(); g.clip(); weave(g, M, tier, ca, [ca[0] - 5 - c * 0.4, ca[1] + 10], [bx + 2, by - 8 + Math.sin(w + 1) * 1.5], [bx, by], [bx + 6, by + 3 + Math.sin(w + 2)], tip); g.restore(); } // el tejido de la tejedora
    g.strokeStyle = tier === 2 ? M.c('star', 4) : M.c('cape', 5); g.lineWidth = 1;
    for (const k of [0.3, 0.6]) { g.beginPath(); g.moveTo(lerp(ca[0], cb[0], k) - 2, ca[1] + 5); g.quadraticCurveTo(lerp(bx, tip[0], k) - 1, lerp(ca[1], by, 0.6), lerp(bx, tip[0], k), lerp(by, tip[1], k) - 2); g.stroke(); }
    g.strokeStyle = tier === 2 ? M.c('violet', 3) : tier === 1 ? M.c('gold', 5) : M.c('cape', 6); g.lineWidth = tier ? 1.4 : 1;
    g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + 6, by + 3 + Math.sin(w + 2), tip[0], tip[1]); g.stroke();
    if (tier === 1) for (let k = 0.2; k < 1; k += 0.3) { const x = lerp(bx, tip[0], k), y = lerp(by, tip[1], k) - 1; g.fillStyle = M.c('lapis', 3); g.fillRect(Math.round(x), Math.round(y), 2, 1); }
    if (M.at) M.at(null);
  }
  /* el tejido de la capa (la tejedora de los Andes): una franja tejida junto al ruedo, o un motivo en el paño.
     El paño sigue siendo del color del jugador; los hilos son del tinte de la ropa (o de oro si no hay tinte). */
  function weave(g, M, tier, ca, c1, c2, B, H1, tip) {
    const A = k => (tier === 2 ? M.c('violet', 2 + k) : M.dyed ? M.c('dye', 2 + k) : M.c('gold', 3 + k)), Bn = k => M.c('bone', 3 + k);
    // el borde de afuera (del hombro al ruedo) y el ruedo, como una línea de puntos con su largo
    const cub = t => { const u = 1 - t; return [0, 1].map(i => u * u * u * ca[i] + 3 * u * u * t * c1[i] + 3 * u * t * t * c2[i] + t * t * t * B[i]); };
    const qua = t => { const u = 1 - t; return [0, 1].map(i => u * u * B[i] + 2 * u * t * H1[i] + t * t * tip[i]); };
    const P = []; for (let i = 0; i <= 28; i++) P.push(cub(i / 28)); for (let i = 1; i <= 14; i++) P.push(qua(i / 14));
    const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
    const tot = L[L.length - 1];
    const at = (s, off) => { s = clamp(s, 0, tot); let i = 1; while (i < P.length - 1 && L[i] < s) i++;
      const a = P[i - 1], b = P[i], k = (s - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]), tx = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tx, ty) || 1;
      return [lerp(a[0], b[0], k) + ty / l * off, lerp(a[1], b[1], k) - tx / l * off]; }; // hacia adentro de la capa
    const px = (p, c) => { g.fillStyle = c; g.fillRect(Math.round(p[0]), Math.round(p[1]), 1, 1); };
    const s0 = 4, run = (step, fn) => { for (let s = s0; s <= tot; s += step) fn(s); };
    const line = (off, c, every) => run(every || 1, s => px(at(s, off), c));
    const plus = (p, cc, ce) => { px(p, cc); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) px([p[0] + dx, p[1] + dy], ce); };
    const k = M.weave;
    if (k === 'tocapu') { line(1, A(1)); run(3, s => { const c = Math.round(s / 3) % 2 ? A(2) : Bn(1); for (const o of [2.5, 3.5]) { px(at(s, o), c); px(at(s + 1, o), c); } px(at(s + 2, 3), A(0)); }); line(5, A(1)); }
    else if (k === 'escalonado') { line(1, A(1)); const st = [0, 1, 2, 3, 2, 1]; run(1, s => { px(at(s, 2.5 + st[Math.round(s / 2) % 6] * 0.8), A(2)); if (Math.round(s) % 4 === 2) px(at(s, 6), Bn(1)); }); }
    else if (k === 'chakana') { line(1, A(1)); line(2.2, Bn(0), 2); const c = at(tot * 0.42, 4.5), cx = Math.round(c[0]), cy = Math.round(c[1]);
      ['..aaa..', '..aba..', 'aaabaaa', 'abbbbba', 'aaabaaa', '..aba..', '..aaa..'].forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') { g.fillStyle = ch === 'a' ? A(1) : Bn(1); g.fillRect(cx - 3 + x, cy - 3 + y, 1, 1); } })); }
    else if (k === 'roseta') { line(1, A(1)); run(5, s => plus(at(s + 2, 3.5), Bn(2), A(2))); line(6, A(0), 2); }
    else if (k === 'ondas') { run(1, s => { px(at(s, 2.6 + Math.sin(s * 0.9) * 1.3), A(2)); px(at(s, 5.4 + Math.sin(s * 0.9 + PI) * 1.1), Bn(1)); }); line(0.6, A(0)); }
    else if (k === 'loto') { line(1, A(1)); run(4, s => { px(at(s + 2, 2.2), A(2)); px(at(s + 1, 3.4), A(2)); px(at(s + 3, 3.4), A(2)); px(at(s + 2, 3.8), Bn(2)); px(at(s + 2, 5), A(1)); }); }
    else if (k === 'nudos') { run(1, s => { const a = Math.sin(s * 0.7) * 1.8, over = Math.floor(s * 0.7 / PI) % 2, pa = at(s, 3.5 + a), pb = at(s, 3.5 - a); if (over) { px(pb, Bn(1)); px(pa, A(2)); } else { px(pa, A(2)); px(pb, Bn(1)); } }); line(0.6, A(0)); line(6.4, A(0)); }
    else if (k === 'girih') { line(1, A(1)); run(5, s => { const p = at(s + 2, 4); plus(p, Bn(2), A(2)); for (const [dx, dy] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) px([p[0] + dx * 2, p[1] + dy * 2], A(1)); }); line(7, A(1)); }
    else if (k === 'estrellas') { const q = mulberry(23); line(1, A(1)); for (let i = 0; i < 18; i++) { const p = at(lerp(s0, tot, q()), lerp(2, 9, q())); if (i % 5 === 0) plus(p, '#ffffff', A(1)); else px(p, i % 3 ? A(2) : '#ffffff'); } }
  }
  /* ojo: pixel exacto después del horneado */
  function eyeAt(mark, x, y) { mark.eye = [Math.round(x), Math.round(y)]; }

  /* ---------- materiales del héroe ---------- */
  /* el aspecto de cada pieza según el mundo donde salió (pedido de Ignacio): mientras se dibuja una pieza (M.at(espacio)),
     sus materiales «de nivel 1» se cambian por los del mundo — oro y loza del Nilo, jade de Angkor, plata y tejidos
     andinos, hierro, escarcha y piel del Norte, oro y turquesa de Persia, metal de estrellas de la Cima */
  const WL = {
    egipto: { gold: 'gold', bronze: 'gold', lapis: 'faience', crimson: 'linen', red: 'faience', bone: 'linen', jade: 'faience', leather: 'linen' },
    angkor: { gold: 'gold', bronze: 'gold', lapis: 'jade', crimson: 'silk', red: 'silk', bone: 'jade', jade: 'jade' },
    andes: { gold: 'steel', bronze: 'steel', lapis: 'turq', crimson: 'weave', red: 'weave', bone: 'gold', jade: 'weave', leather: 'weave' },
    norte: { gold: 'iron', bronze: 'iron', lapis: 'frost', crimson: 'cloak', red: 'cloak', bone: 'fur', jade: 'fur', leather: 'fur' },
    persia: { gold: 'gold', bronze: 'gold', lapis: 'turq', crimson: 'turq', red: 'silk', bone: 'silk', jade: 'turq' },
    cima: { gold: 'mythic', bronze: 'mythic', lapis: 'violet', crimson: 'violet', red: 'violet', bone: 'star', jade: 'star', leather: 'star' } };
  /* la FORMA propia de cada mundo (pedido de Ignacio: no solo los colores): encima de la pieza van el tocado y las hombreras de allá.
     Nemes con cobra de Egipto, corona escalonada de Angkor, plumas y disco de plata de los Andes, piel y alas de cuervo del Norte,
     yelmo en punta con penacho de Persia, aro de estrellas de la Cima. hx, hy: la cabeza; a, b: los hombros */
  function tocado(g, w, hx, hy, P, M) {
    const c = (n, i) => Pal.c(n, i), v = (P.cape || 0) * 0.3 + Math.sin(P.wave || 0) * 0.7, R = (x, y, q, h, k) => { g.fillStyle = k; g.fillRect(Math.round(hx + x), Math.round(hy + y), q, h); };
    if (w === 'egipto') { poly(g, [[hx - 5, hy - 8], [hx - 9, hy - 1], [hx - 11 - v * 0.4, hy + 9], [hx - 5, hy + 8], [hx - 3.5, hy - 1]], c('faience', 2), c('faience', 0)); for (let k = 0; k < 5; k++) line(g, [[hx - 8.4 - k * 0.5, hy - 2 + k * 2.4], [hx - 4.2, hy - 1.6 + k * 2.3]], 1, c('gold', 5)); line(g, [[hx - 6, hy - 6], [hx + 6, hy - 6.4]], 1.8, c('gold', 5)); poly(g, [[hx + 4, hy - 6], [hx + 5.4, hy - 13], [hx + 8, hy - 12], [hx + 6.6, hy - 9.5], [hx + 7, hy - 6]], c('gold', 4), c('gold', 1)); R(6, -13, 2, 2, c('faience', 4)); }
    else if (w === 'angkor') { for (let k = 0; k < 4; k++) { const q = 6.4 - k * 1.5, y = hy - 8 - k * 3.2; poly(g, [[hx - q - 0.5, y + 1.6], [hx - q + 1.6, y - 1.6], [hx + q - 1.6, y - 1.6], [hx + q + 0.5, y + 1.6]], c('gold', 5 - (k % 2)), c('gold', 1)); R(-1, -9 - k * 3.2, 2, 1, c(k % 2 ? 'silk' : 'jade', 3)); } line(g, [[hx, hy - 19], [hx, hy - 23.5]], 1.4, c('gold', 5)); R(-1, -24, 2, 2, c('gold', 6)); poly(g, [[hx - 5, hy - 6], [hx - 10, hy - 12], [hx - 8, hy - 4]], c('gold', 4), c('gold', 1)); }
    else if (w === 'andes') { [[-3, -19, 'weave'], [0, -22, 'bone'], [3, -19, 'weave']].forEach(([x, y, n], i) => { poly(g, [[hx + x * 0.5 - 1, hy - 8], [hx + x - 2 - v, hy + y + 4], [hx + x - v, hy + y], [hx + x + 1.6 - v, hy + y + 5], [hx + x * 0.5 + 1.2, hy - 8]], c(n, i === 1 ? 4 : 3), c(n, 0)); }); line(g, [[hx - 6, hy - 6.4], [hx + 6.4, hy - 6.8]], 2.4, c('weave', 2)); for (let x = -5; x < 6; x += 3) R(x, -8, 1, 2, c('gold', 5)); ell(g, hx + 5, hy - 8, 2.6, 2.6, c('steel', 5)); R(4, -9, 2, 1, c('steel', 5)); line(g, [[hx - 5.6, hy - 3], [hx - 7, hy + 8 + v]], 1.4, c('weave', 3)); }
    else if (w === 'norte') { poly(g, [[hx - 4, hy - 7], [hx - 13 - v, hy - 17], [hx - 9, hy - 9.5], [hx - 15 - v, hy - 11], [hx - 9, hy - 5], [hx - 5, hy - 3.6]], c('iron', 2), c('iron', 0)); line(g, [[hx - 6, hy - 7.5], [hx - 11 - v, hy - 14.5]], 1, c('iron', 4)); line(g, [[hx - 7, hy - 4.6], [hx + 6.4, hy - 5.2]], 3.4, c('fur', 2)); for (let x = -7; x < 7; x += 2) { R(x, -8 + (x % 4 ? 1 : 0), 1, 2, c('fur', 4)); R(x + 1, -3, 1, 2, c('fur', 1)); } line(g, [[hx + 5.6, hy - 4], [hx + 5.8, hy + 1]], 1.6, c('iron', 4)); }
    else if (w === 'persia') { poly(g, [[hx - 6.6, hy - 5], [hx - 5.4, hy - 10], [hx, hy - 17], [hx + 5, hy - 10], [hx + 6.6, hy - 5.4]], lin(g, hx - 5, hy - 12, hx + 5, hy - 5, [c('steel', 5), c('steel', 3), c('steel', 1)]), c('steel', 0)); line(g, [[hx, hy - 17], [hx, hy - 22]], 1.4, c('gold', 5)); poly(g, [[hx, hy - 20], [hx - 5 - v, hy - 24], [hx - 9 - v * 1.6, hy - 19], [hx - 4, hy - 19]], c('silk', 3), c('silk', 0)); line(g, [[hx - 6.8, hy - 5], [hx + 6.8, hy - 5.4]], 1.8, c('gold', 5)); R(0, -7, 2, 2, c('turq', 3)); for (let y = -3; y < 6; y += 2) for (let x = -8; x < -4; x += 2) R(x + (y % 4 ? 1 : 0), y, 1, 1, c('steel', 4)); }
    else if (w === 'cima') { const a0 = (P.wave || 0) * 0.5; for (let k = 0; k < 7; k++) { const a = a0 + k / 7 * TAU, x = Math.cos(a) * 10, y = -13 + Math.sin(a) * 3.2; R(x - 1, y - 1, 3, 1, c('star', 3)); R(x, y - 2, 1, 3, c('star', Math.sin(a) > 0 ? 5 : 3)); } g.strokeStyle = c('mythic', 4); g.lineWidth = 1; g.beginPath(); g.ellipse(hx, hy - 13, 10, 3.2, 0, 0, TAU); g.stroke(); }
    else if (w === 'babilonia') { for (const s of [0, 1]) { g.strokeStyle = c('gold', 5 - s); g.lineWidth = 1.5; g.beginPath(); g.moveTo(hx + 4 - s * 2, hy - 7 - s * 2.6); g.quadraticCurveTo(hx + 9 - s, hy - 9 - s * 3, hx + 7.4 - s, hy - 13 - s * 3); g.stroke(); } }
  }
  function hombros(g, w, a, lean, M) {
    const c = (n, i) => Pal.c(n, i); g.save(); g.translate(a[0], a[1]); g.rotate(lean); const R = (x, y, q, h, k) => { g.fillStyle = k; g.fillRect(Math.round(x), Math.round(y), q, h); };
    if (w === 'egipto') { for (let k = 0; k < 3; k++) { g.strokeStyle = c(k === 1 ? 'faience' : 'gold', k === 1 ? 3 : 5); g.lineWidth = 1.5; g.beginPath(); g.arc(-4, -4, 5 + k * 1.7, 0.1, 2); g.stroke(); } }
    else if (w === 'angkor') { poly(g, [[-4, 0], [-3, -5], [3, -10], [4, -4], [8, -6], [5, 1]], c('gold', 4), c('gold', 1)); R(0, -4, 2, 2, c('jade', 3)); }
    else if (w === 'andes') { poly(g, [[-4, -3], [4, -3], [5, 4], [-4, 4]], c('weave', 2), c('weave', 0)); R(-2, -1, 2, 2, c('gold', 5)); R(1, -1, 2, 2, c('bone', 4)); R(-2, 2, 2, 1, c('bone', 4)); R(1, 2, 2, 1, c('gold', 5)); }
    else if (w === 'norte') { ell(g, 0, -2, 6.4, 4, c('fur', 2)); for (let x = -6; x < 6; x += 2) { R(x, -6 + Math.abs(x) * 0.4, 1, 3, c('fur', 4)); R(x + 1, 0, 1, 3, c('fur', 1)); } }
    else if (w === 'persia') { ell(g, 0, 0, 5.2, 5, c('steel', 2)); ell(g, 0, -0.4, 4.2, 4, c('steel', 4)); ell(g, 0, 0, 2, 2, c('gold', 5)); R(-2, -3, 2, 1, '#ffffff'); }
    else if (w === 'cima') { poly(g, [[-4, 1], [0, -9], [4, 1]], c('mythic', 3), c('mythic', 1)); R(0, -8, 1, 5, c('star', 5)); R(-2, -4, 5, 1, c('star', 4)); }
    g.restore();
  }
  let ultS = null; // (el esqueleto del último cuadro dibujado: dice dónde quedaron la cabeza y los hombros)
  const LOOK_PAL = ['linen', 'jade', 'faience', 'silk', 'turq', 'weave', 'iron', 'frost', 'cloak', 'fur'];
  function materials(player, gear) {
    const map = { cape: player ? 'capeJ2' : 'capeJ1' }, look = (gear && gear.look) || null; let cur = null;
    // el tinte de la tejedora: la tela de cada oficio (M.dy) se dibuja con la rampa del tinte (normal, oscura para pantalones, clara)
    const dye = gear && gear.dye && Pal.R['tinte_' + gear.dye] ? gear.dye : null;
    if (dye) { map.dye = 'tinte_' + dye; map.dyeD = 'tinteD_' + dye; map.dyeL = 'tinteL_' + dye; }
    const M = { tier: s => (gear && gear[s]) || 0, wt: (gear && gear.wt) || 0, player, gear, at: s => { cur = s; }, dyed: !!dye, weave: (gear && gear.weave) || null,
      dy: (n, v) => (dye ? 'dye' + (v || '') : n) };
    M.c = (n, i) => { let k = map[n] || n; if (cur && look && look[cur] && M.tier(cur) === 1) { const R = WL[look[cur]]; if (R && R[n] && Pal.R[R[n]]) k = R[n]; } return Pal.c(k, i); };
    return M;
  }
  const cache = new Map();
  function get(kind, player, gear) {
    gear = Object.assign({ head: 0, chest: 0, cape: 0, hands: 0, feet: 0, weapon: 0 }, gear || {}); if (!gear.wt) delete gear.wt; if (gear.look && !Object.keys(gear.look).length) delete gear.look; // (tipo de arma y aspecto de cada pieza)
    if (!gear.dye || gear.dye === 'natural' || !Pal.R['tinte_' + gear.dye]) delete gear.dye; if (!gear.weave || gear.weave === 'liso') delete gear.weave; // (tinte y tejido de la tejedora)
    const k = kind + player + JSON.stringify(gear); if (cache.has(k)) return cache.get(k);
    const O = OF[kind], M = materials(player, gear), out = {};
    const pal = Pal.set(...O.pal, player ? 'capeJ2' : 'capeJ1', 'gold', 'lapis', 'leather', 'mythic', 'star', 'violet', 'skin', 'bone', 'steel', 'bronze', 'wood', 'clay', ...(gear.look ? LOOK_PAL.filter(n => Pal.R[n]) : []), ...(gear.dye ? ['tinte_' + gear.dye, 'tinteD_' + gear.dye, 'tinteL_' + gear.dye] : [])).concat([[255, 236, 190], [255, 255, 240], [200, 240, 255]], O.extra || []);
    for (const name in O.anims) {
      const A = O.anims[name]; out[name] = [];
      for (let i = 0; i < A.n; i++) {
        const P = A.f(i / A.n), mark = {};
        const c = Pix.bake(FW, FH, g => { g.translate(OX, OY);
          if (P.roll) { g.translate(0, -15); g.rotate(P.roll); g.translate(0, 15); }
          O.draw(g, P, mark, M); const L = gear.look, K = ultS; if (K && K.head) { if (gear.head === 1) tocado(g, (L && L.head) || 'babilonia', K.head[0], K.head[1], P, M); if (L && L.chest && gear.chest === 1 && K.shF) hombros(g, L.chest, K.shF, (K.lean || 0) + 0.2, M); } }, {
          pal, dither: 0.28, outline: true, rim: 0.42,
          post: g => { if (mark.eye && !P.roll) { const [x, y] = mark.eye; Pix.px(g, OX + x, OY + y - 1, [24, 14, 26], 1, 2); Pix.px(g, OX + x - 1, OY + y - 2, [40, 24, 30], 2, 1); Pix.px(g, OX + x + 1, OY + y - 1, [255, 246, 230], 1, 1); }
            if (mark.glow) for (const [x, y, col] of mark.glow) Pix.px(g, OX + x, OY + y, col, 1, 1); } });
        out[name].push({ r: c, l: Pix.flip(c), w: Pix.tint(c, '#fff') });
      }
    }
    cache.set(k, out); return out;
  }
  const H = { FW, FH, OX, OY, OF, get, rot, add, mixp, ik, line, limb, ell, lin, poly, key, runPose, rollPose, skeleton, smear, boot, bracer, cape, eyeAt, TINTE, weave };
  return H;
})();
