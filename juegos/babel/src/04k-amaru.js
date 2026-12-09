/* =========================================================================
   EL AMARU — arte. La serpiente de dos cabezas de los Andes: vive en lo
   hondo de las quebradas, sube con el agua y con el arcoíris. Una cabeza es
   de fuego (escamas carmesí, cresta de plumas de oro, como el sol) y la otra
   de hielo (escamas de glaciar, cresta blanca, carámbanos en la quijada).
   Las dos llevan el collar de tocapus (los cuadritos tejidos de los incas) y
   el zigzag dorado del lomo. Cabezas de perfil (miran a izquierda o derecha).
   Piezas: cabeza (quieta, boca abierta, muerta; y furiosa en la fase 2), su
   destello blanco, trozos de cuello (cerca y en lo hondo), trozos grandes del
   cuerpo que se enrosca en el fondo de la quebrada, y la estaca de piedra
   donde se amarran las sogas de los puentes.
   ========================================================================= */
const Amaru = (() => {
  const R = Pal.R;
  R.amaF = Col.ramp('#b8282a', 7, { lo: 0.07, hi: 0.86, shift: 22 });  // escamas de fuego: carmesí a naranja dorado
  R.amaI = Col.ramp('#2a6fb0', 7, { lo: 0.07, hi: 0.92, shift: -14 }); // escamas de hielo: azul de glaciar a celeste
  R.amaB = Col.ramp('#e6d2a0', 5, { lo: 0.32, hi: 0.96 });              // vientre (fuego)
  R.amaS = Col.ramp('#dff4ff', 4, { lo: 0.62, hi: 1 });                 // nieve y escarcha (vientre del hielo)
  R.amaRope = Col.ramp('#c8a050', 5, { lo: 0.18, hi: 0.9, shift: 8 }); // soga de paja (ichu)
  R.amaSt = Col.ramp('#8a7f6e', 6, { lo: 0.1, hi: 0.86, shift: 10 });  // piedra andina
  const C = (n, i) => Pal.c(n, i);
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; };
  const PAL = () => Pal.set('amaF', 'amaI', 'amaB', 'amaS', 'gold', 'ink', 'amaRope', 'amaSt').concat([[120, 20, 30], [40, 8, 14], [255, 90, 60], [255, 255, 255], [255, 214, 80], [170, 240, 255], [255, 250, 220], [38, 150, 140], [210, 60, 40]]);
  // cada cabeza: escamas, vientre, plumas (raíz → punta), ojo y el color del zigzag
  const EL = {
    fire: { s: 'amaF', b: 'amaB', fe: () => [C('amaF', 2), C('amaF', 4), C('gold', 5), C('gold', 6)], eye: 'rgb(255,214,80)', eyeR: 'rgb(255,250,220)', zz: () => C('gold', 5), tile: 'rgb(210,60,40)', glow: 'rgb(255,214,80)' },
    ice: { s: 'amaI', b: 'amaS', fe: () => [C('amaI', 2), C('amaI', 4), C('amaS', 1), C('amaS', 3)], eye: 'rgb(170,240,255)', eyeR: 'rgb(255,255,255)', zz: () => C('amaS', 2), tile: 'rgb(38,150,140)', glow: 'rgb(170,240,255)' },
  };
  const W = 64, H = 50, HOX = 16, HOY = 33; // la cabeza mira a la derecha; el origen es donde nace del cuello
  let S = null;

  /* la cabeza de perfil. f: 'idle' | 'open' | 'dead' */
  function head(el, f, rage) {
    const E = EL[el], dead = f === 'dead', open = f === 'open' || dead, sc = i => C(E.s, i), bc = i => C(E.b, i);
    return Pix.bake(W, H, g => {
      g.translate(HOX, HOY); g.lineCap = 'round'; g.lineJoin = 'round';
      // 1. la cresta de plumas (detrás del cráneo): cinco plumas anchas que barren hacia atrás y se curvan en la punta;
      //    furiosa, más largas y erizadas; muerta, caídas. Detrás, un cuerno corto hacia atrás (como las orejas del Amaru tallado)
      const fe = [[-5, -4, -2.8, 18], [-2, -9, -2.6, 21], [2, -12, -2.4, 22], [7, -15, -2.18, 20], [12, -16, -1.98, 16]];
      fe.forEach(([x, y, a, L0], k) => {
        const ang = dead ? a - 0.45 : a + (rage ? 0.12 : 0), L = L0 + (rage ? 4 : 0), ux = Math.cos(ang), uy = Math.sin(ang), nx = -uy, ny = ux, bend = dead ? -1 : 3, st = E.fe();
        const sp = t => [x + ux * L * t + nx * bend * t * t, y + uy * L * t + ny * bend * t * t];
        const N = 8, left = [], right = [];
        for (let i = 0; i <= N; i++) { const t = i / N, [px, py] = sp(t), w = 3.2 * Math.pow(Math.sin(PI * Math.min(0.96, t * 0.9 + 0.06)), 0.7) * (1 - 0.25 * t); left.push([px + nx * w, py + ny * w]); right.push([px - nx * w, py - ny * w]); }
        const [tx, ty] = sp(1); g.fillStyle = lin(g, x, y, tx, ty, st);
        g.beginPath(); left.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); right.reverse().forEach(p => g.lineTo(p[0], p[1])); g.closePath(); g.fill();
        // barbas de la pluma y el raquis
        g.strokeStyle = el === 'fire' ? C('amaF', 1) : C('amaI', 1); g.lineWidth = 1;
        for (let i = 2; i < N - 1; i += 2) { const [px, py] = sp(i / N), [qx, qy] = sp((i + 1) / N); g.beginPath(); g.moveTo(px, py); g.lineTo(qx + nx * 2.4, qy + ny * 2.4); g.stroke(); }
        g.beginPath(); for (let i = 0; i <= N - 1; i++) { const [px, py] = sp(i / N); i ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke();
        // la mancha (un ojo de color cerca de la punta, como en los mantos de plumas incas)
        const [ex, ey] = sp(0.74); g.fillStyle = el === 'fire' ? C('amaF', 1) : C('amaI', 1); g.beginPath(); g.ellipse(ex, ey, 2, 1.6, ang, 0, TAU); g.fill(); g.fillStyle = st[3]; g.fillRect(Math.round(ex), Math.round(ey) - 1, 1, 1);
      });
      { const ha = dead ? -2.9 : -2.55; g.fillStyle = lin(g, 14, -15, 14 + Math.cos(ha) * 12, -15 + Math.sin(ha) * 12, [C('gold', 3), C('gold', 5), 'rgb(255,250,220)']);
        g.beginPath(); g.moveTo(11, -14); g.quadraticCurveTo(12 + Math.cos(ha) * 7, -17 + Math.sin(ha) * 7 - 2, 14 + Math.cos(ha) * 13, -15 + Math.sin(ha) * 13); g.lineTo(17, -15); g.closePath(); g.fill(); }
      // 2. el arranque del cuello
      g.fillStyle = lin(g, -8, -10, 8, 10, [sc(5), sc(3), sc(2)]); g.beginPath(); g.ellipse(0, 1, 9, 11, 0, 0, TAU); g.fill();
      g.fillStyle = bc(2); g.beginPath(); g.ellipse(5, 4, 3.5, 8, 0, -PI / 2, PI / 2); g.fill();
      // 3. la quijada de abajo (gira en la bisagra); con la boca abierta se ve adentro: rojo hondo, colmillos y la lengua partida
      const ja = open ? (dead ? 0.4 : 0.56) : 0, hx = 16, hy = 1;
      const J = (px, py) => [hx + px * Math.cos(ja) - py * Math.sin(ja), hy + px * Math.sin(ja) + py * Math.cos(ja)];
      if (open) {
        const [ax, ay] = J(27, -1), [bx, by] = J(0, 0);
        g.fillStyle = 'rgb(120,20,30)'; g.beginPath(); g.moveTo(hx, hy); g.lineTo(43, -1); g.lineTo(ax, ay); g.lineTo(bx, by); g.closePath(); g.fill();
        const [cx, cy] = J(12, 2); g.fillStyle = 'rgb(40,8,14)'; g.beginPath(); g.ellipse((cx + 30) / 2, (cy + 1) / 2, 7, 2.6, ja * 0.5, 0, TAU); g.fill();
        // la lengua
        const [t0x, t0y] = J(6, 2), [t1x, t1y] = J(dead ? 34 : 30, dead ? 5 : 0); g.strokeStyle = 'rgb(255,90,60)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(t0x, t0y); g.quadraticCurveTo((t0x + t1x) / 2, (t0y + t1y) / 2 - 3, t1x, t1y); g.stroke();
        g.lineWidth = 1; g.beginPath(); g.moveTo(t1x, t1y); g.lineTo(t1x + 3, t1y - 2); g.moveTo(t1x, t1y); g.lineTo(t1x + 3, t1y + 2); g.stroke();
        // colmillos de abajo
        g.fillStyle = 'rgb(255,250,220)'; for (const px of [21, 14]) { const [fx, fy] = J(px, -1); g.beginPath(); g.moveTo(fx - 1, fy); g.lineTo(fx + 1, fy); g.lineTo(fx, fy - 4); g.closePath(); g.fill(); }
      }
      { const P = [J(0, 0), J(26, -1), J(22, 2), J(8, 5), J(-5, 5)];
        g.fillStyle = lin(g, 0, P[0][1] - 2, 0, P[3][1] + 2, [bc(2), bc(1), sc(2)]); g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill();
        for (let k = 2; k < 6; k += 2) { const [x0, y0] = J(k * 4 - 2, 1), [x1, y1] = J(k * 4 - 3, 4); g.strokeStyle = bc(0); g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
        // del hielo cuelgan carámbanos; del fuego, unas barbas de llama
        if (el === 'ice' && !dead) for (const [px, py, l] of [[5, 7, 6], [11, 6, 5], [17, 4, 4]]) { const [x, y] = J(px, py); g.fillStyle = C('amaS', 2); g.beginPath(); g.moveTo(x - 1.5, y); g.lineTo(x + 1.5, y); g.lineTo(x, y + l); g.closePath(); g.fill(); g.fillStyle = 'rgb(255,255,255)'; g.fillRect(Math.round(x) - 1, Math.round(y), 1, 2); }
        if (el === 'fire' && !dead) for (const [px, py, l] of [[4, 7, 6], [10, 6, 5]]) { const [x, y] = J(px, py); g.fillStyle = C('gold', 5); g.beginPath(); g.moveTo(x - 2, y); g.quadraticCurveTo(x - 3, y + l * 0.6, x - 5, y + l); g.quadraticCurveTo(x, y + l * 0.5, x + 2, y); g.closePath(); g.fill(); g.fillStyle = 'rgb(255,250,220)'; g.fillRect(Math.round(x) - 1, Math.round(y) + 1, 1, 2); }
      }
      // 4. el cráneo: nuca, frente, hocico largo (entre felino y serpiente)
      g.fillStyle = lin(g, 0, -17, 0, 4, [sc(5), sc(4), sc(3), sc(2)]);
      g.beginPath(); g.moveTo(-3, -8); g.quadraticCurveTo(4, -20, 18, -19); g.quadraticCurveTo(27, -18, 32, -12); g.quadraticCurveTo(38, -10, 41, -10); g.quadraticCurveTo(46, -10, 45, -5); g.quadraticCurveTo(45, -1, 42, -1); g.lineTo(31, 0); g.lineTo(16, 2); g.quadraticCurveTo(7, 8, -3, 6); g.closePath(); g.fill();
      // la nariz enroscada (como en las tallas de Chavín)
      g.strokeStyle = sc(5); g.lineWidth = 1; g.beginPath(); g.arc(42.5, -8.5, 2, PI * 0.9, PI * 2.2); g.stroke(); g.fillStyle = sc(6); g.fillRect(42, -11, 2, 1);
      // luz de arriba (cielo de altura) y sombra bajo el pómulo
      g.strokeStyle = sc(6); g.lineWidth = 1; g.beginPath(); g.moveTo(2, -13); g.quadraticCurveTo(10, -17, 18, -16); g.stroke(); g.beginPath(); g.moveTo(31, -13); g.quadraticCurveTo(36, -11, 40, -11); g.stroke();
      g.strokeStyle = sc(1); g.beginPath(); g.moveTo(4, 3); g.quadraticCurveTo(10, 2, 15, 1); g.stroke();
      // escamas de la mejilla
      for (let y = -9; y < 1; y += 3) for (let x = 2; x < 16; x += 4) { if ((x + y) % 2) continue; g.strokeStyle = sc(2); g.beginPath(); g.arc(x + (y % 2 ? 2 : 0), y, 1.6, 0.2, PI - 0.2); g.stroke(); }
      // los colmillos de arriba
      g.fillStyle = 'rgb(255,250,220)'; for (const [x, l] of [[41, 4], [35, 3]]) { g.beginPath(); g.moveTo(x - 1, -1); g.lineTo(x + 1, -1); g.lineTo(x, -1 + l); g.closePath(); g.fill(); }
      // 5. el collar de tocapus (cuadritos tejidos)
      for (let k = 0; k < 4; k++) { const y = -10 + k * 4; g.fillStyle = k % 2 ? E.tile : C('gold', 4); g.fillRect(-3, y, 4, 4); g.fillStyle = C('ink', 1); g.fillRect(-2, y + 1, 2, 2); g.fillStyle = k % 2 ? C('gold', 6) : E.tile; g.fillRect(-2, y + 1, 1, 1); }
      g.fillStyle = C('gold', 5); g.fillRect(-4, -11, 1, 17); g.fillRect(1, -11, 1, 17);
      // 6. la ceja, el ojo, la nariz
      g.strokeStyle = sc(1); g.lineWidth = 2; g.beginPath(); g.moveTo(19, -14); g.quadraticCurveTo(26, -14, 31, -11); g.stroke();
      if (dead) { g.strokeStyle = C('ink', 0); g.lineWidth = 1; g.beginPath(); g.moveTo(22, -9); g.lineTo(29, -7); g.stroke(); g.beginPath(); g.moveTo(24, -10); g.lineTo(27, -6); g.moveTo(27, -10); g.lineTo(24, -6); g.stroke(); }
      else { if (rage) { g.strokeStyle = E.eyeR; g.lineWidth = 1; g.beginPath(); g.moveTo(22, -8); g.lineTo(14, -11); g.stroke(); }
        g.fillStyle = rage ? E.eyeR : E.eye; g.beginPath(); g.ellipse(25.5, -8, 3.4, 2.3, 0.15, 0, TAU); g.fill();
        g.fillStyle = C('ink', 0); g.fillRect(25, -10, 1, 4); g.fillStyle = 'rgb(255,255,255)'; g.fillRect(23, -9, 1, 1); }
      g.fillStyle = C('ink', 0); g.fillRect(40, -6, 2, 1);
      // 7. el zigzag del lomo (escalonado andino) por la frente y el hocico
      g.fillStyle = E.zz(); for (let k = 0; k <= 12; k++) { const t = k / 12, x = lerp(17, 38, t), y = t < 0.6 ? lerp(-17.5, -14, t / 0.6) : lerp(-14, -10.5, (t - 0.6) / 0.4) + (k % 2 ? 1 : 0); g.fillRect(Math.round(x), Math.round(y), 1, 1); }
      // 8. furiosa: grietas que brillan (brasas o escarcha viva)
      if (rage && !dead) { g.strokeStyle = E.glow; g.lineWidth = 1; g.beginPath(); g.moveTo(5, -5); g.lineTo(10, -3); g.lineTo(13, -7); g.moveTo(8, -12); g.lineTo(12, -10); g.moveTo(31, -6); g.lineTo(36, -5); g.stroke(); }
    }, { pal: PAL(), dither: 0.15, outline: true, rim: 0.35 });
  }
  /* un trozo de cuello, de perfil (el vientre hacia donde mira la cabeza). k: 1 = anillo de tocapus; deep: lo hondo (más oscuro y azulado) */
  function seg(el, k, deep) {
    const E = EL[el], d = deep ? 2 : 0;
    return Pix.bake(20, 18, g => {
      g.translate(10, 9); const sc = i => C(E.s, Math.max(0, i - d));
      g.fillStyle = lin(g, -9, -8, 9, 8, [sc(5), sc(3), sc(1)]); g.beginPath(); g.ellipse(0, 0, 9, 8, 0, 0, TAU); g.fill();
      g.fillStyle = C(E.b, deep ? 0 : 2); g.beginPath(); g.ellipse(4.5, 0.5, 3.6, 7.2, 0, -PI / 2, PI / 2); g.fill();
      g.fillStyle = C(E.b, 0); for (let y = -5; y <= 5; y += 3) g.fillRect(4, y, 4, 1);
      for (const [x, y] of [[-6, -3], [-2, -5], [-5, 2], [-1, -1], [-3, 5]]) { g.strokeStyle = sc(2); g.lineWidth = 1; g.beginPath(); g.arc(x, y, 1.6, 0.2, PI - 0.2); g.stroke(); }
      if (!deep) { g.fillStyle = E.zz(); g.fillRect(-7, -2, 1, 1); g.fillRect(-6, -1, 1, 1); g.fillRect(-7, 0, 1, 1); g.fillRect(-6, 1, 1, 1); }
      if (k) { g.fillStyle = C('gold', deep ? 2 : 4); g.fillRect(-9, -2, 18, 3); g.fillStyle = C('ink', 1); for (let x = -8; x < 8; x += 4) g.fillRect(x, -1, 2, 1); g.fillStyle = E.tile; g.fillRect(-2, -1, 1, 1); g.fillRect(6, -1, 1, 1); }
    }, { pal: PAL(), dither: 0, outline: true, rim: deep ? 0 : 0.3 });
  }
  /* un trozo grande del cuerpo, en lo hondo de la quebrada (el anillo que se enrosca entre las nubes) */
  function bodySeg(el) {
    const E = EL[el];
    return Pix.bake(30, 24, g => {
      g.translate(15, 12); const sc = i => C(E.s, Math.max(0, i - 1));
      g.fillStyle = lin(g, 0, -11, 0, 11, [sc(4), sc(2), sc(0)]); g.beginPath(); g.ellipse(0, 0, 14, 11, 0, 0, TAU); g.fill();
      g.fillStyle = C(E.b, 1); g.beginPath(); g.ellipse(0, 6, 11, 4, 0, 0, PI); g.fill();
      for (const [x, y] of [[-8, -4], [-3, -6], [3, -6], [8, -4], [-5, 0], [1, -1], [6, 0]]) { g.strokeStyle = sc(1); g.lineWidth = 1; g.beginPath(); g.arc(x, y, 2, 0.2, PI - 0.2); g.stroke(); }
      g.fillStyle = C('gold', 2); for (let x = -10; x <= 10; x += 4) g.fillRect(x, -9 + (x / 4 & 1), 2, 1);
    }, { pal: PAL(), dither: 0.2, outline: true, rim: 0 });
  }
  /* la estaca: piedra tallada con la soga de paja enrollada y anudada */
  function stake() {
    return Pix.bake(14, 26, g => {
      g.translate(7, 24);
      g.fillStyle = lin(g, -5, 0, 5, 0, [C('amaSt', 3), C('amaSt', 5), C('amaSt', 2)]); g.beginPath(); g.moveTo(-5, 0); g.lineTo(-4, -18); g.quadraticCurveTo(0, -23, 4, -18); g.lineTo(5, 0); g.closePath(); g.fill();
      g.fillStyle = C('amaSt', 6); g.fillRect(-2, -19, 3, 1); g.fillStyle = C('amaSt', 1); g.fillRect(-4, -2, 9, 2);
      for (let y = -15; y <= -8; y += 2) { g.fillStyle = C('amaRope', y % 4 ? 3 : 2); g.fillRect(-5, y, 10, 2); g.fillStyle = C('amaRope', 4); g.fillRect(-4 + ((y / 2) & 1), y, 2, 1); g.fillRect(1 + ((y / 2) & 1), y, 2, 1); }
      g.fillStyle = C('amaRope', 2); g.fillRect(4, -11, 2, 3); g.fillRect(5, -8, 1, 4); g.fillStyle = C('amaRope', 4); g.fillRect(5, -11, 1, 1);
      g.fillStyle = 'rgb(210,60,40)'; g.fillRect(-1, -6, 2, 2); g.fillStyle = C('gold', 5); g.fillRect(-1, -6, 1, 1);
    }, { pal: PAL(), dither: 0.1, outline: true, rim: 0.3 });
  }
  /* los carámbanos que brotan del suelo (la cabeza de hielo) */
  function spike() {
    return Pix.bake(26, 34, g => {
      g.translate(13, 32); g.scale(1.3, 1.3);
      const sp = (x, h, w, a) => { g.save(); g.translate(x, 0); g.rotate(a); g.fillStyle = lin(g, -w, 0, w, 0, [C('amaS', 1), C('amaS', 3), C('amaI', 4)]); g.beginPath(); g.moveTo(-w, 0); g.lineTo(-w * 0.3, -h * 0.7); g.lineTo(0, -h); g.lineTo(w, 0); g.closePath(); g.fill();
        g.fillStyle = 'rgb(255,255,255)'; g.fillRect(-1, Math.round(-h + 3), 1, Math.round(h - 6)); g.fillStyle = C('amaI', 3); g.fillRect(1, -Math.round(h * 0.45), 1, Math.round(h * 0.3)); g.restore(); };
      sp(-5, 12, 3, -0.35); sp(5, 15, 3, 0.28); sp(0, 22, 4.2, 0.02);
      g.fillStyle = C('amaI', 3); g.fillRect(-8, -2, 16, 2); g.fillStyle = C('amaS', 2); g.fillRect(-7, -2, 5, 1); g.fillRect(3, -2, 3, 1);
    }, { pal: PAL(), dither: 0.1, outline: true, rim: 0.4 });
  }
  function init() {
    if (S) return S;
    const Hd = {};
    for (const el of ['fire', 'ice']) for (const rage of [0, 1]) for (const f of ['idle', 'open', 'dead']) {
      const c = head(el, f, !!rage), w = Pix.tint(c, '#ffffff'); Hd[el + f + rage] = { r: c, l: Pix.flip(c), wr: w, wl: Pix.flip(w) }; }
    const SG = {}; for (const el of ['fire', 'ice']) for (const k of [0, 1]) for (const d of [0, 1]) { const c = seg(el, k, d); SG[el + k + d] = { r: c, l: Pix.flip(c) }; }
    S = { head: (el, f, rage) => Hd[el + f + (rage ? 1 : 0)], seg: (el, k, deep, face) => SG[el + (k ? 1 : 0) + (deep ? 1 : 0)][face < 0 ? 'l' : 'r'], body: { fire: bodySeg('fire'), ice: bodySeg('ice') }, stake: stake(), spike: spike() };
    return S;
  }
  return { init, W, H, HOX, HOY, EL };
})();
