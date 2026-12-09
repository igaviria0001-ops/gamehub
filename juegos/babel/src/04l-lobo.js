/* =========================================================================
   JEFE DEL PISO 5 · EL GRAN LOBO (Fenrir) — dibujo y animaciones.
   El lobo de los nórdicos que los dioses no pudieron atar: enorme, pelaje
   gris de tormenta con las puntas escarchadas, gorguera espesa en el cuello,
   ojos de oro. Lleva el collar de hierro con runas y los eslabones rotos de
   las cadenas que ya partió (Leyding y Dromi), y en una pata trasera el cabo
   deshilachado de Gleipnir, la cinta mágica que brilla.
   Hojas: n (en la ventisca) y g (herido, en su cueva: ojos que arden, runas
   del collar encendidas, escarcha viva en el lomo).
   Cuadro 256×156, pies en (126, 146); mira a la derecha.
   ========================================================================= */
const GranLobo = (() => {
  const FW = 256, FH = 156, OX = 126, OY = 146;
  const R = Pal.R;
  R.fen = Col.ramp('#5a6478', 7, { lo: 0.05, hi: 0.88, shift: 14 });   // pelaje de tormenta
  R.fenB = Col.ramp('#b8c2d2', 4, { lo: 0.45, hi: 0.96 });              // pecho y vientre claros
  R.fenI = Col.ramp('#5c6470', 5, { lo: 0.08, hi: 0.8, shift: 6 });     // hierro del collar y cadenas
  const C = (n, i) => Pal.c(n, i);
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; };
  function stroke(g, pts, w, col) { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }
  function poly(g, pts, fill) { g.fillStyle = fill; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); }
  // mechones de pelo: dientes de sierra a lo largo de una curva (lomo, gorguera, cola)
  function tufts(g, pts, len, col, dir) { g.fillStyle = col; for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], mx = (x0 + x1) / 2, my = (y0 + y1) / 2, dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l * dir, ny = dx / l * dir;
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(mx + nx * len - dx * 0.25, my + ny * len - dy * 0.25); g.lineTo(x1, y1); g.closePath(); g.fill(); } }
  // una pata: muslo, caña y pata con garras (far = la del otro lado, en sombra). hind: corvejón hacia atrás
  function leg(g, top, mid, low, paw, far, W) {
    const sh = far ? 1 : 3, c = C('fen', sh), cd = C('fen', far ? 0 : 1);
    g.fillStyle = c; g.beginPath(); g.moveTo(top[0] - W, top[1]); g.lineTo(top[0] + W, top[1]); g.lineTo(mid[0] + W * 0.6, mid[1]); g.lineTo(low[0] + W * 0.38, low[1]); g.lineTo(paw[0] + 5, paw[1] - 5); g.lineTo(paw[0] - 4, paw[1] - 5); g.lineTo(low[0] - W * 0.38, low[1]); g.lineTo(mid[0] - W * 0.6, mid[1]); g.closePath(); g.fill();
    if (!far) { g.fillStyle = C('fen', 4); g.beginPath(); g.moveTo(top[0] + W * 0.2, top[1]); g.lineTo(top[0] + W * 0.8, top[1]); g.lineTo(mid[0] + W * 0.45, mid[1]); g.lineTo(mid[0] + W * 0.1, mid[1]); g.closePath(); g.fill(); }
    g.fillStyle = cd; g.beginPath(); g.ellipse(paw[0] + 2, paw[1] - 3, 8, 4, 0, 0, TAU); g.fill();
    g.fillStyle = C('fen', far ? 2 : 4); g.beginPath(); g.ellipse(paw[0] + 1, paw[1] - 5, 6, 2.2, 0, PI, TAU); g.fill();
    g.fillStyle = C('fenB', far ? 0 : 1); for (let i = 0; i < 3; i++) g.fillRect(Math.round(paw[0] + 5 + i * 2), Math.round(paw[1] - 2), 1, 2); // garras
  }
  function draw(g, P, mark) {
    const b = P.bob || 0, ph = P.walk || 0, mv = P.move || 0, run = P.run || 0, cr = P.crouch || 0, lift = P.lift || 0, hd = P.head || 0, mouth = P.mouth || 0, lie = P.lie || 0, glow = P.glow, t = P.t || 0;
    g.save(); g.translate(0, -lift);
    const sw = s => Math.cos(ph + s) * (10 + run * 8) * mv, up = s => Math.max(0, Math.sin(ph + s)) * (5 + run * 5) * mv;
    const body = -58 + b + cr * 14 + lie * 30, stretch = run * Math.sin(ph) * 4, L = lie ? 0.3 : 1;
    const hip = [-42 - stretch, body + 2], sho = [30 + stretch, body - 4];
    // la cola, espesa
    const tw = Math.sin(t * TAU) * 5, tl = lie ? 6 : 0;
    const tail = [[-58, body - 4], [-78, body + 2 + tw * 0.3 + tl], [-94, body + 10 + tw + tl], [-104, body + 22 + tw * 0.6 + tl]];
    stroke(g, tail, 14, C('fen', 0)); stroke(g, tail, 11, C('fen', 2)); stroke(g, tail.slice(0, 3), 5, C('fen', 4));
    tufts(g, tail, 5, C('fen', 2), 1); g.fillStyle = C('fenB', 2); g.beginPath(); g.ellipse(tail[3][0] - 1, tail[3][1] + 2, 5, 7, 0.4, 0, TAU); g.fill();
    // patas del otro lado
    leg(g, [hip[0] + 6, body + 8], [hip[0] + 14 + sw(PI) * 0.3, body + 26 * L], [hip[0] - 2 + sw(PI) * 0.6, -18 * L - up(PI) * 0.6], [hip[0] + 2 + sw(PI), -up(PI) - lie * 4], 1, 11);
    leg(g, [sho[0] - 4, body + 10], [sho[0] - 2 + sw(0) * 0.4, body + 32 * L], [sho[0] + sw(0) * 0.7, -14 * L - up(0) * 0.7], [sho[0] + 4 + sw(0), -up(0) - lie * 4], 1, 10);
    // el cuerpo: grupa baja, lomo que sube a la cruz, pecho hondo, cintura recogida
    g.fillStyle = lin(g, 0, body - 30, 0, body + 30, [C('fen', 4), C('fen', 3), C('fen', 2), C('fen', 1)]);
    g.beginPath(); g.moveTo(hip[0] - 12, body - 18); g.quadraticCurveTo(-14, body - 26, sho[0] - 6, body - 32); g.quadraticCurveTo(sho[0] + 10, body - 36, sho[0] + 18, body - 24);
    g.quadraticCurveTo(sho[0] + 34, body - 6, sho[0] + 26, body + 18); g.quadraticCurveTo(sho[0] + 18, body + 32, sho[0] + 2, body + 30); g.quadraticCurveTo(-8, body + 10, hip[0] + 14, body + 22);
    g.quadraticCurveTo(hip[0] - 4, body + 28, hip[0] - 20, body + 8); g.quadraticCurveTo(hip[0] - 24, body - 10, hip[0] - 12, body - 18); g.closePath(); g.fill();
    // la montura oscura del lomo (como los lobos de verdad)
    g.fillStyle = C('fen', 1); g.beginPath(); g.moveTo(hip[0] - 8, body - 17); g.quadraticCurveTo(-14, body - 25, sho[0] - 6, body - 31); g.quadraticCurveTo(sho[0] + 4, body - 22, sho[0] - 8, body - 12); g.quadraticCurveTo(-12, body - 8, hip[0] - 2, body - 6); g.closePath(); g.fill();
    // pecho y vientre claros
    g.fillStyle = C('fenB', 1); g.beginPath(); g.moveTo(sho[0] + 26, body + 4); g.quadraticCurveTo(sho[0] + 22, body + 28, sho[0] + 2, body + 29); g.quadraticCurveTo(-6, body + 12, hip[0] + 16, body + 20); g.quadraticCurveTo(-2, body + 6, sho[0] + 10, body + 16); g.closePath(); g.fill();
    // la luz del lomo y mechones cortos (no púas): pelo de invierno con puntas escarchadas
    stroke(g, [[hip[0] - 10, body - 19], [-14, body - 26], [sho[0] - 6, body - 32], [sho[0] + 12, body - 30]], 1.4, C('fen', 5));
    const back = []; for (let i = 0; i <= 12; i++) { const u = i / 12; back.push([lerp(hip[0] - 14, sho[0] + 12, u), body - 18 - Math.sin(u * PI * 0.9) * 10 - u * 6 + (i % 2) * 1.5]); }
    tufts(g, back, 3.5, C('fen', 3), -1); for (let i = 1; i < back.length; i += 2) { g.fillStyle = glow ? 'rgb(190,235,255)' : C('fenB', 3); g.fillRect(Math.round(back[i][0]), Math.round(back[i][1]) - 2, 1, 1); }
    // capas de pelo en el flanco (trazos curvos claros y oscuros)
    for (let i = 0; i < 16; i++) { const u = (i * 0.37) % 1, v = (i * 0.61) % 1, x = lerp(hip[0] + 4, sho[0] + 2, u), y = body - 16 + v * 26; g.strokeStyle = i % 3 ? C('fen', 2) : C('fen', 4); g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 3, y + 2, x + 2, y + 6); g.stroke(); }
    // el anca (muslo grande) y el hombro, con luz arriba
    g.fillStyle = lin(g, hip[0] - 14, body - 16, hip[0] + 14, body + 22, [C('fen', 4), C('fen', 3), C('fen', 2)]); g.beginPath(); g.ellipse(hip[0] + 2, body + 2, 21, 20, -0.2, 0, TAU); g.fill();
    stroke(g, [[hip[0] - 14, body - 8], [hip[0] - 4, body - 16], [hip[0] + 10, body - 14]], 1.2, C('fen', 5));
    g.fillStyle = lin(g, sho[0], body - 18, sho[0], body + 22, [C('fen', 4), C('fen', 2)]); g.beginPath(); g.ellipse(sho[0] + 6, body + 2, 14, 20, 0.15, 0, TAU); g.fill();
    g.fillStyle = 'rgba(10,12,24,0.22)'; g.beginPath(); g.ellipse(-6, body + 14, 24, 5, 0, 0, TAU); g.fill();
    // el cabo de Gleipnir (cinta mágica deshilachada) en la pata de atrás
    const gl = [[hip[0] - 4, body + 22], [hip[0] - 12, body + 30], [hip[0] - 22, body + 26 + Math.sin(t * TAU) * 3], [hip[0] - 30, body + 32]];
    stroke(g, gl, 2, glow ? 'rgb(255,240,170)' : C('gold', 4)); mark.glow = (mark.glow || []).concat(gl.slice(1).map(p => [Math.round(p[0]), Math.round(p[1]), glow ? 'rgb(255,250,210)' : 'rgb(255,226,140)']));
    // patas de este lado
    leg(g, [hip[0] - 2, body + 6], [hip[0] + 10 + sw(0) * 0.3, body + 28 * L], [hip[0] - 6 + sw(0) * 0.6, -18 * L - up(0) * 0.6], [hip[0] - 2 + sw(0), -up(0) - lie * 4], 0, 13);
    leg(g, [sho[0] + 4, body + 10], [sho[0] + 6 + sw(PI) * 0.4, body + 34 * L], [sho[0] + 8 + sw(PI) * 0.7, -14 * L - up(PI) * 0.7], [sho[0] + 12 + sw(PI), -up(PI) - lie * 4], 0, 12);
    // el cuello y la cabeza (head: + baja, − sube; aullido = cabeza al cielo)
    const nx = sho[0] + 18, ny = body - 18 + hd * 16 + lie * 6, ang = -0.15 + hd * 0.5 - (P.howl || 0) * 0.95;
    g.save(); g.translate(nx, ny); g.rotate(ang); g.scale(1.22, 1.22);
    // gorguera: melena espesa alrededor del cuello
    g.fillStyle = lin(g, -20, -16, 10, 30, [C('fen', 4), C('fen', 2)]); g.beginPath(); g.ellipse(-6, 6, 21, 26, 0.2, 0, TAU); g.fill();
    const ruff = []; for (let i = 0; i <= 12; i++) { const a = -2.4 + i * 0.3; ruff.push([-6 + Math.cos(a) * 23, 6 + Math.sin(a) * 28]); } tufts(g, ruff, 6, C('fen', 3), 1); tufts(g, ruff.slice(0, 6), 3, C('fen', 5), 1);
    g.fillStyle = C('fenB', 2); g.beginPath(); g.ellipse(6, 14, 9, 14, -0.3, 0, TAU); g.fill(); tufts(g, [[2, 2], [10, 10], [12, 22], [6, 30]], 5, C('fenB', 1), -1);
    // el collar de hierro con runas y los eslabones rotos que cuelgan
    g.strokeStyle = C('fenI', 0); g.lineWidth = 7; g.beginPath(); g.ellipse(-2, 6, 12, 22, 0.25, -1.9, 1.5); g.stroke(); g.strokeStyle = C('fenI', 3); g.lineWidth = 4; g.stroke(); g.strokeStyle = C('fenI', 4); g.lineWidth = 1; g.beginPath(); g.ellipse(-2, 5, 12, 22, 0.25, -1.9, 0.4); g.stroke();
    for (let k = 0; k < 3; k++) { const ry = -10 + k * 10; g.fillStyle = glow ? 'rgb(140,220,255)' : C('fenI', 0); g.fillRect(-6, ry, 2, 1); g.fillRect(-5, ry + 1, 1, 3); g.fillRect(-6, ry + 3, 2, 1); if (glow) mark.glow.push([Math.round(nx - 5), Math.round(ny + ry + 2), 'rgb(160,230,255)']); }
    const sw2 = Math.sin(t * TAU + 1) * 2;
    for (let k = 0; k < 4; k++) { const cx = -3 + sw2 * k * 0.5, cy = 22 + k * 6; g.strokeStyle = C('fenI', 0); g.lineWidth = 3; g.beginPath(); g.ellipse(cx, cy, k % 2 ? 2 : 3.5, k % 2 ? 4 : 3, 0, k === 3 ? 0.7 : 0, k === 3 ? TAU - 1 : TAU); g.stroke(); g.strokeStyle = C('fenI', k === 3 ? 2 : 4); g.lineWidth = 1.4; g.stroke(); }
    // la cabeza: cráneo ancho, hocico largo, orejas de punta
    const hx = 18, hy = -10, op = mouth;
    poly(g, [[hx - 6, hy - 12], [hx - 2, hy - 32], [hx + 6, hy - 14]], C('fen', 2)); poly(g, [[hx - 3, hy - 14], [hx - 1, hy - 27], [hx + 3, hy - 15]], C('fen', 0)); // oreja de atrás
    g.fillStyle = lin(g, hx, hy - 16, hx, hy + 10, [C('fen', 4), C('fen', 3), C('fen', 2)]); g.beginPath(); g.ellipse(hx + 4, hy - 2, 15, 12, 0, 0, TAU); g.fill();
    poly(g, [[hx + 2, hy - 10], [hx + 9, hy - 34], [hx + 14, hy - 11]], C('fen', 3)); poly(g, [[hx + 5, hy - 12], [hx + 9, hy - 28], [hx + 11, hy - 12]], C('fen', 1)); // oreja de adelante
    // hocico (arriba) y quijada (gira al abrir)
    g.fillStyle = lin(g, hx + 10, hy - 8, hx + 10, hy + 4, [C('fen', 4), C('fen', 3)]); g.beginPath(); g.moveTo(hx + 10, hy - 8); g.quadraticCurveTo(hx + 26, hy - 8, hx + 38, hy - 3); g.lineTo(hx + 38, hy + 1); g.lineTo(hx + 12, hy + 3); g.closePath(); g.fill();
    g.fillStyle = C('fen', 1); g.beginPath(); g.ellipse(hx + 8, hy - 5, 7, 3.5, -0.1, 0, TAU); g.fill(); g.fillStyle = C('fen', 5); g.fillRect(hx + 15, hy - 8, 13, 1); g.fillStyle = C('fenB', 2); g.beginPath(); g.ellipse(hx + 2, hy + 4, 7, 4, 0, 0, TAU); g.fill();
    g.fillStyle = C('ink', 0); g.beginPath(); g.ellipse(hx + 38, hy - 2, 3, 2.4, 0, 0, TAU); g.fill(); // la nariz
    g.save(); g.translate(hx + 12, hy + 3); g.rotate(op * 0.55);
    if (op > 0.05) { g.fillStyle = 'rgb(110,20,30)'; g.beginPath(); g.moveTo(0, -1); g.lineTo(26, -4); g.lineTo(24, 2); g.lineTo(0, 3); g.closePath(); g.fill(); g.fillStyle = 'rgb(200,70,80)'; g.fillRect(4, -1, 14, 2); }
    g.fillStyle = C('fen', 2); g.beginPath(); g.moveTo(-4, 0); g.lineTo(24, 0); g.lineTo(22, 4); g.lineTo(0, 6); g.closePath(); g.fill(); g.fillStyle = C('fenB', 1); g.fillRect(2, 3, 16, 2);
    if (op > 0.05) { g.fillStyle = 'rgb(250,248,236)'; for (const x of [20, 14]) { g.beginPath(); g.moveTo(x - 1, 0); g.lineTo(x + 1, 0); g.lineTo(x, -4); g.closePath(); g.fill(); } }
    g.restore();
    if (op > 0.05) { g.fillStyle = 'rgb(250,248,236)'; for (const x of [hx + 34, hx + 27]) { g.beginPath(); g.moveTo(x - 1, hy + 1); g.lineTo(x + 1, hy + 1); g.lineTo(x, hy + 6); g.closePath(); g.fill(); } }
    // el ojo de oro (furioso: arde)
    if (lie && P.dead) { g.fillStyle = C('ink', 0); g.fillRect(hx + 7, hy - 5, 6, 1); }
    else { g.fillStyle = C('fen', 0); g.fillRect(hx + 5, hy - 8, 9, 2); g.fillStyle = glow ? 'rgb(255,250,200)' : 'rgb(255,200,70)'; g.beginPath(); g.ellipse(hx + 9, hy - 5, 3, 1.8, -0.15, 0, TAU); g.fill(); g.fillStyle = C('ink', 0); g.fillRect(hx + 9, hy - 6, 1, 2);
      mark.eye = [Math.round(nx + Math.cos(ang) * (hx + 9) - Math.sin(ang) * (hy - 5)), Math.round(ny + Math.sin(ang) * (hx + 9) + Math.cos(ang) * (hy - 5))]; }
    // las mejillas peludas
    tufts(g, [[hx - 6, hy + 4], [hx, hy + 9], [hx + 8, hy + 8]], 4, C('fen', 3), 1);
    g.restore();
    // aliento helado (furioso)
    if (glow && !lie) { g.fillStyle = 'rgba(200,240,255,0.55)'; g.beginPath(); g.ellipse(nx + 56, ny - 6, 6, 3, 0, 0, TAU); g.fill(); }
    g.restore();
  }
  const ANIM = {
    idle: { n: 4, f: t => ({ bob: Math.sin(t * TAU) * 1.2, t }) },
    walk: { n: 6, f: t => ({ walk: t * TAU, move: 1, bob: -Math.abs(Math.sin(t * TAU * 2)) * 2, head: 0.25, t }) },
    run: { n: 6, f: t => ({ walk: t * TAU, move: 1.2, run: 1, bob: -Math.abs(Math.sin(t * TAU)) * 5, head: 0.1, t }) },
    crouch: { n: 2, f: t => ({ crouch: 0.5 + t * 0.5, head: 0.45, mouth: 0.25, t }) },
    leap: { n: 2, f: t => ({ lift: 18 + t * 8, walk: 2.2 + t, move: 1.4, run: 1, head: -0.15, mouth: 0.7, t }) },
    bite: { n: 3, f: t => ({ head: 0.25 - Math.sin(t * PI) * 0.3, mouth: Math.sin(t * PI) * 1.1, crouch: 0.2, t }) },
    howl: { n: 3, f: t => ({ howl: 0.7 + t * 0.3, mouth: 0.6 + t * 0.3, bob: -2, t }) },
    stun: { n: 2, f: t => ({ lie: 1, head: 0.6, bob: t, mouth: 0.3, t }) },
    hurt: { n: 1, f: () => ({ head: -0.25, bob: 2, mouth: 0.4 }) },
    die: { n: 3, f: t => ({ lie: 1, head: 0.7 + t * 0.2, bob: t * 4, dead: t > 0.5, t }) }
  };
  let sets = null;
  function init() {
    if (sets) return sets; sets = { n: {}, g: {} };
    const pal = Pal.set('fen', 'fenB', 'fenI', 'gold', 'ink').concat([[110, 20, 30], [200, 70, 80], [250, 248, 236], [255, 200, 70], [255, 250, 200], [190, 235, 255], [140, 220, 255], [255, 240, 170]]);
    for (const glow of [false, true]) { const S = glow ? sets.g : sets.n;
      for (const a in ANIM) { S[a] = []; for (let i = 0; i < ANIM[a].n; i++) { const P = Object.assign(ANIM[a].f(i / ANIM[a].n), { glow }), mark = {};
        const c = Pix.bake(FW, FH, g => { g.translate(OX, OY); draw(g, P, mark); }, { pal, dither: 0.3, outline: true, rim: 0.4,
          post: g => { for (const [x, y, col] of mark.glow || []) Pix.px(g, OX + x, OY + y, col, 1, 1); if (mark.eye) Pix.px(g, OX + mark.eye[0], OY + mark.eye[1], glow ? 'rgb(255,255,230)' : 'rgb(255,220,120)', 2, 1); } });
        S[a].push({ r: c, l: Pix.flip(c), wr: Pix.tint(c, '#f4f8ff'), wl: Pix.flip(Pix.tint(c, '#f4f8ff')), eye: mark.eye }); } } }
    return sets;
  }
  // un carámbano que cae del techo de la cueva
  let iceC = null;
  function ice() { return iceC || (iceC = Pix.bake(12, 32, g => { g.translate(6, 30); g.fillStyle = lin(g, -4, 0, 4, 0, ['rgb(150,200,235)', 'rgb(235,248,255)', 'rgb(120,170,215)']); g.beginPath(); g.moveTo(-5, -30); g.lineTo(5, -30); g.lineTo(1, 0); g.lineTo(-1, 0); g.closePath(); g.fill();
    g.fillStyle = 'rgb(255,255,255)'; g.fillRect(-2, -28, 1, 18); g.fillStyle = 'rgb(120,170,215)'; g.fillRect(2, -26, 1, 10); }, { pal: [[150, 200, 235], [235, 248, 255], [120, 170, 215], [255, 255, 255], [190, 225, 245]], dither: 0, outline: true, rim: 0.3 })); }
  const LOOP = { idle: 1.1, walk: 1.3, run: 2.2, stun: 1.5, leap: 2, howl: 1.2 }, DUR = { crouch: 0.5, bite: 0.42, hurt: 0.2, die: 2.2 };
  return { init, ice, FW, FH, OX, OY, ANIM, LOOP, DUR };
})();
