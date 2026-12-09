/* =========================================================================
   JEFE DEL PISO 6 · LA SIMURGH — dibujo y animaciones.
   El ave sabia de Persia (la del Shahnameh, la que crió a Zal): enorme,
   plumaje de las miniaturas persas — pecho de azafrán y carmesí, alas de
   turquesa y cobalto con escamas de oro, cresta de plumas de oro y una
   cola larguísima de plumas que flotan, cada una con su ojo como el pavo
   real. Garras de león. Hojas: n (normal) y g (furiosa: las plumas arden).
   Poses: vuela (aleteo), planea en picada, chilla (alas abiertas), cae
   encandilada al suelo, se posa, y se inclina al final (os da su pluma).
   Cuadro 364×236; el punto de apoyo (pies) en (214, 226); dibujada a 1,22; mira a la derecha.
   ========================================================================= */
const Simurgh = (() => {
  const FW = 364, FH = 236, OX = 214, OY = 226, SC = 1.22;
  const R = Pal.R;
  R.simB = Col.ramp('#c8402a', 6, { lo: 0.1, hi: 0.86, shift: 26 });   // pecho: carmesí a azafrán
  R.simW = Col.ramp('#1f7f8c', 6, { lo: 0.08, hi: 0.86, shift: -10 }); // alas: cobalto a turquesa
  R.simT = Col.ramp('#2f9a6a', 5, { lo: 0.1, hi: 0.8, shift: 14 });    // cola: esmeralda
  const C = (n, i) => Pal.c(n, i);
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; };
  function stroke(g, pts, w, col) { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }
  // una pluma: elipse larga girada, con el raquis claro; burn = borde de fuego
  function feather(g, x, y, a, L, w, c0, c1, burn) {
    g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = lin(g, 0, 0, L, 0, [c0, c1]); g.beginPath(); g.ellipse(L / 2, 0, L / 2, w, 0, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(255,240,200,0.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(2, 0); g.lineTo(L - 3, 0); g.stroke();
    if (burn) { g.fillStyle = 'rgb(255,170,60)'; g.beginPath(); g.ellipse(L - 2, 0, 3, w * 0.9, 0, 0, TAU); g.fill(); g.fillStyle = 'rgb(255,240,170)'; g.fillRect(L - 3, -1, 2, 2); }
    g.restore();
  }
  // un ala en abanico desde el hombro: up = ángulo del ala (−: arriba), spread = cuánto se abre; far = la de atrás (en sombra)
  function wing(g, sx, sy, up, spread, far, burn, fold) {
    const k = far ? 0 : 1, L = (fold ? 50 : 92) * (far ? 0.9 : 1), n = 9;
    // plumas largas (primarias y secundarias), de atrás hacia adelante
    for (let i = n - 1; i >= 0; i--) { const u = i / (n - 1), a = up + (u - 0.15) * spread, len = L * (0.55 + 0.45 * Math.pow(1 - Math.abs(u - 0.75), 1.4)), bx = sx - u * 26, by = sy + u * 4;
      feather(g, bx, by, a + PI * 0.98, len, 5.2, C('simW', far ? 1 : 2), C('simW', far ? 2 : 4), burn && u > 0.5); }
    // las cobijas (plumas cortas con escamas de oro)
    for (let i = 0; i < 7; i++) { const u = i / 6, a = up + (u - 0.1) * spread * 0.9; feather(g, sx - u * 22, sy + u * 3, a + PI, L * 0.42, 6, C('simW', 3 - k), C('simB', far ? 2 : 4), false); }
    // banda de escamas doradas junto al hueso del ala
    g.fillStyle = C('gold', far ? 2 : 4); for (let i = 0; i < 6; i++) { const u = i / 5, a = up + (u - 0.1) * spread * 0.6 + PI, r = 12; g.beginPath(); g.arc(sx - u * 20 + Math.cos(a) * r, sy + u * 3 + Math.sin(a) * r, 2.6, 0, TAU); g.fill(); }
  }
  // la cola: plumas largas que flotan, cada una con su ojo (pavo real)
  function tail(g, x, y, t, burn, drop) {
    for (let k = 0; k < 6; k++) { const pts = [], L = 92 + k * 9, base = -0.08 + k * 0.07 + drop * 0.9;
      for (let i = 0; i <= 10; i++) { const u = i / 10, a = PI + base + Math.sin(t * TAU + k * 0.9 + u * 3) * 0.12 * u; pts.push([x + Math.cos(a) * L * u, y + Math.sin(a) * L * u * (1 - drop * 0.3) + drop * u * u * 30]); }
      stroke(g, pts, 3, C('simT', 0)); stroke(g, pts, 2, C('simT', 2 + (k % 2))); const [ex, ey] = pts[10];
      for (let i = 3; i < 10; i += 2) { const [px, py] = pts[i]; g.fillStyle = C('simT', 3); g.fillRect(Math.round(px) - 1, Math.round(py) - 2, 2, 4); }
      g.fillStyle = burn ? 'rgb(255,150,60)' : C('simT', 1); g.beginPath(); g.ellipse(ex, ey, 7, 5, 0.3, 0, TAU); g.fill();
      g.fillStyle = C('gold', 5); g.beginPath(); g.ellipse(ex, ey, 4.6, 3.4, 0.3, 0, TAU); g.fill(); g.fillStyle = 'rgb(20,40,90)'; g.beginPath(); g.ellipse(ex + 0.5, ey, 2.4, 1.8, 0.3, 0, TAU); g.fill(); g.fillStyle = 'rgb(120,220,230)'; g.fillRect(Math.round(ex), Math.round(ey) - 1, 1, 1); }
  }
  // garra de león
  function claw(g, x, y, down) { g.fillStyle = C('simB', 2); g.beginPath(); g.ellipse(x, y, 6, 4, 0, 0, TAU); g.fill(); g.fillStyle = C('gold', 4); for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x + 2 + i * 3, y + 1); g.lineTo(x + 4 + i * 3, y + (down ? 6 : 4)); g.lineTo(x + 5 + i * 3, y + 1); g.closePath(); g.fill(); } }
  function draw(g, P, mark) {
    const t = P.t || 0, flap = P.flap || 0, burn = P.glow, by = P.by != null ? P.by : -98, bodyA = P.tilt || 0, ground = P.ground || 0, head = P.head || 0, beak = P.beak || 0;
    g.save(); g.scale(SC, SC); g.translate(0, by); g.rotate(bodyA);
    // ala de atrás
    if (!P.fold) wing(g, 6, -10, ground ? 0.55 : -1.25 + flap * 1.1, ground ? -1.0 : 1.3, true, burn, false);
    // cola
    tail(g, -34, 4, t, burn, ground);
    // patas (garras de león): recogidas al volar, abajo al posarse
    if (P.legs) { const ly = 40 + P.legs * 30; // patas de león: muslo peludo, caña fuerte, zarpa con garras de oro
      for (const [x, c] of [[-6, 1], [10, 3]]) { g.fillStyle = C('simB', c + 1); g.beginPath(); g.ellipse(x, 18, 9, 10, 0, 0, TAU); g.fill(); stroke(g, [[x, 22], [x - 2, ly - 10], [x, ly]], 8, C('simB', c)); stroke(g, [[x + 1, 24], [x - 1, ly - 10]], 2, C('simB', c + 2));
        for (let k = 0; k < 3; k++) { g.fillStyle = C('simB', c + 1); g.beginPath(); g.moveTo(x - 8 + k * 3, 14 + k * 4); g.lineTo(x - 12 + k * 2, 20 + k * 4); g.lineTo(x - 5 + k * 3, 18 + k * 4); g.closePath(); g.fill(); } claw(g, x, ly + 2, true); } }
    else { claw(g, -4, 20, false); claw(g, 8, 20, false); }
    // el cuerpo: pecho de azafrán, lomo carmesí, escamas
    g.fillStyle = lin(g, 0, -22, 0, 22, [C('simB', 2), C('simB', 3), C('simB', 5)]); g.beginPath(); g.moveTo(-40, 2); g.quadraticCurveTo(-20, -22, 18, -18); g.quadraticCurveTo(40, -14, 42, 4); g.quadraticCurveTo(34, 24, 6, 22); g.quadraticCurveTo(-26, 18, -40, 2); g.closePath(); g.fill();
    for (let y = -12; y < 18; y += 5) for (let x = -26; x < 34; x += 6) { if (((x + y) / 5 | 0) % 2) continue; g.strokeStyle = C('simB', y > 4 ? 4 : 1); g.lineWidth = 1; g.beginPath(); g.arc(x + (y % 2 ? 3 : 0), y, 2.4, 0.2, PI - 0.2); g.stroke(); }
    g.fillStyle = C('gold', 4); g.fillRect(-30, 0, 56, 2); for (let x = -28; x < 26; x += 6) { g.fillStyle = C('simW', 3); g.fillRect(x, 0, 2, 2); }
    // el cuello y la cabeza (head: + baja; − sube), pico curvo, cresta de oro con ojos
    g.save(); g.translate(34, -10); g.rotate(-0.5 + head);
    g.fillStyle = lin(g, 0, -8, 0, 8, [C('simB', 3), C('simB', 5)]); g.beginPath(); g.moveTo(-6, -8); g.quadraticCurveTo(14, -16, 28, -10); g.lineTo(30, 4); g.quadraticCurveTo(12, 8, -4, 10); g.closePath(); g.fill();
    for (let i = 0; i < 4; i++) { g.strokeStyle = C('simB', 1); g.beginPath(); g.arc(4 + i * 6, -2 + (i % 2), 2.6, 0.3, PI - 0.3); g.stroke(); }
    g.translate(32, -4); g.rotate(0.5);
    for (let k = 0; k < 4; k++) { const a = -2.4 - k * 0.22 - (P.crest || 0), L = 20 + k * 4; const ex = Math.cos(a) * L, ey = Math.sin(a) * L; stroke(g, [[0, -6], [ex * 0.5, ey * 0.5 - 6 - 3], [ex, ey - 6]], 2, C('gold', 3 + (k % 2)));
      g.fillStyle = burn ? 'rgb(255,170,60)' : C('simW', 4); g.beginPath(); g.ellipse(ex, ey - 6, 3.4, 2.4, a, 0, TAU); g.fill(); g.fillStyle = C('gold', 6); g.fillRect(Math.round(ex), Math.round(ey) - 7, 1, 1); }
    g.fillStyle = lin(g, -6, -12, 6, 10, [C('simB', 4), C('simB', 2)]); g.beginPath(); g.ellipse(0, 0, 11, 10, 0, 0, TAU); g.fill();
    // pico (de arriba y de abajo, que se abre)
    g.fillStyle = C('gold', 5); g.beginPath(); g.moveTo(8, -5); g.quadraticCurveTo(22, -6, 24, 2); g.quadraticCurveTo(18, -1, 9, 1); g.closePath(); g.fill(); g.fillStyle = C('gold', 2); g.fillRect(14, 0, 8, 1);
    g.save(); g.translate(9, 2); g.rotate(beak * 0.5); g.fillStyle = C('gold', 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(12, 1); g.lineTo(0, 4); g.closePath(); g.fill(); g.restore();
    // el ojo con kohl (encandilada: cerrado y con estrellitas)
    if (P.daze) { g.strokeStyle = C('ink', 0); g.lineWidth = 1; g.beginPath(); g.arc(2, -2, 3, 0.2, PI - 0.2); g.stroke(); }
    else { g.fillStyle = C('ink', 0); g.fillRect(-4, -4, 11, 2); g.fillStyle = burn ? 'rgb(255,250,210)' : 'rgb(255,214,110)'; g.beginPath(); g.ellipse(2, -3, 3, 2.2, 0, 0, TAU); g.fill(); g.fillStyle = C('ink', 0); g.fillRect(2, -4, 1, 2); g.fillStyle = '#ffffff'; g.fillRect(1, -4, 1, 1); mark.eye = true; }
    g.restore();
    // ala de adelante
    if (!P.fold) wing(g, 12, -6, ground ? 0.25 : -1.15 + flap * 1.15, ground ? -1.1 : 1.25, false, burn, false);
    else wing(g, 8, -6, -0.2, 0.5, false, burn, true);
    g.restore();
  }
  const ANIM = {
    fly: { n: 6, f: t => ({ flap: (Math.sin(t * TAU) + 1) / 2 * 1.2 - 0.1, by: -98 - Math.sin(t * TAU) * 3, t }) },
    dive: { n: 2, f: t => ({ flap: 0.95, tilt: 0.35, by: -80, crest: 0.4, beak: 0.6, t }) },
    shriek: { n: 3, f: t => ({ flap: -0.35 + t * 0.1, head: -0.5, beak: 1, crest: -0.3, by: -100, t }) },
    down: { n: 2, f: t => ({ ground: 1, by: -30 - t, head: 0.9, daze: true, t }) },
    perch: { n: 2, f: t => ({ fold: true, legs: 1, by: -84 - t, head: 0.1, t }) },
    bow: { n: 2, f: t => ({ fold: true, legs: 1, by: -80, head: 0.7 + t * 0.2, t }) },
    hurt: { n: 1, f: () => ({ flap: 0.4, head: -0.3, beak: 0.8, by: -96 }) },
    die: { n: 2, f: t => ({ fold: true, legs: 1, by: -80, head: 0.85, t }) }
  };
  let sets = null;
  function init() {
    if (sets) return sets; sets = { n: {}, g: {} };
    const pal = Pal.set('simB', 'simW', 'simT', 'gold', 'ink').concat([[255, 170, 60], [255, 240, 170], [20, 40, 90], [120, 220, 230], [255, 214, 110], [255, 250, 210], [255, 255, 255]]);
    for (const glow of [false, true]) { const S = glow ? sets.g : sets.n;
      for (const a in ANIM) { S[a] = []; for (let i = 0; i < ANIM[a].n; i++) { const P = Object.assign(ANIM[a].f(i / ANIM[a].n), { glow }), mark = {};
        const c = Pix.bake(FW, FH, g => { g.translate(OX, OY); draw(g, P, mark); }, { pal, dither: 0.25, outline: true, rim: 0.4 });
        S[a].push({ r: c, l: Pix.flip(c), wr: Pix.tint(c, '#fff6e0'), wl: Pix.flip(Pix.tint(c, '#fff6e0')) }); } } }
    return sets;
  }
  // una pluma de fuego que cae (las brasas de la Simurgh) y el espejo grande del jardín (marco de oro, base de azulejos)
  let fth = null, mir = null;
  function plume() { return fth || (fth = Pix.bake(10, 22, g => { g.translate(5, 20); feather(g, 0, 0, -PI / 2, 20, 3.4, C('simB', 4), 'rgb(255,220,120)', true); }, { pal: Pal.set('simB', 'gold').concat([[255, 170, 60], [255, 240, 170], [255, 220, 120]]), dither: 0, outline: true, rim: 0.3 })); }
  function mirror() { if (mir) return mir; const out = [];
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU;
      out.push(Pix.bake(40, 64, g => { g.translate(20, 62);
        // la base: pedestal de azulejos turquesa con estrella de ocho puntas
        g.fillStyle = C('simW', 2); g.fillRect(-12, -14, 24, 14); g.fillStyle = C('simW', 4); g.fillRect(-12, -14, 24, 2); g.fillStyle = C('gold', 4); g.fillRect(-13, -16, 26, 3); for (let x = -10; x < 10; x += 5) { g.fillStyle = C('gold', 3); g.fillRect(x, -9, 3, 3); }
        g.fillStyle = C('gold', 3); g.fillRect(-2, -30, 4, 16);
        // el espejo: un óvalo que gira (se ve más ancho o más angosto según hacia dónde mira)
        const w = 4 + Math.abs(Math.cos(a)) * 11, side = Math.sin(a) >= -0.2 ? 1 : 0; // la cara que refleja se ve cuando mira hacia acá (o de lado)
        g.fillStyle = C('gold', 2); g.beginPath(); g.ellipse(0, -44, w + 3, 17, 0, 0, TAU); g.fill(); g.fillStyle = C('gold', 5); g.beginPath(); g.ellipse(0, -44, w + 2, 16, 0, 0, TAU); g.fill();
        g.fillStyle = side ? lin(g, -w, -58, w, -30, ['rgb(240,250,255)', 'rgb(170,200,225)', 'rgb(110,140,175)']) : C('gold', 3); g.beginPath(); g.ellipse(0, -44, w, 14, 0, 0, TAU); g.fill();
        if (side) { g.fillStyle = 'rgb(255,255,255)'; g.fillRect(Math.round(-w * 0.4), -54, 2, 8); }
      }, { pal: Pal.set('simW', 'gold').concat([[240, 250, 255], [170, 200, 225], [110, 140, 175], [255, 255, 255]]), dither: 0.1, outline: true, rim: 0.3 })); }
    return (mir = out); }
  const LOOP = { fly: 1.6, dive: 2, shriek: 1.4, down: 1.2, perch: 1, bow: 0.6 }, DUR = { hurt: 0.2, die: 2.2 };
  return { init, plume, mirror, FW, FH, OX, OY, ANIM, LOOP, DUR };
})();
