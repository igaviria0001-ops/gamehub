/* =========================================================================
   JEFE FINAL · EL ARQUITECTO — dibujo y animaciones.
   El que trazó la torre. Hecho como las estatuas de Gudea de Lagash (el
   príncipe sumerio retratado como arquitecto, con el plano de un templo en
   las rodillas): un coloso de diorita negra pulida, gorro redondo de lana
   rizada, ojos grandes incrustados, manto terciado sobre el hombro izquierdo
   con fleco, el brazo derecho desnudo. Lleva la vara de medir (regla de oro
   con sus marcas) y la tablilla de barro con el plano de Babel, que brilla.
   Por las grietas de la piedra le corre luz de estrellas (la Cima).
   Hojas: n (fase 1) y g (fases 2 y 3: las grietas y los ojos arden).
   Cuadro 220×210, pies en (104, 200); mira a la derecha.
   También: el pilar del escudo (estela con cuñas que brillan; 4 estados de
   daño) y el bloque de ladrillo vidriado de los muros que levanta.
   ========================================================================= */
const Arquitecto = (() => {
  const FW = 220, FH = 210, OX = 104, OY = 200;
  const R = Pal.R;
  R.dio = Col.ramp('#2c3236', 7, { lo: 0.03, hi: 0.62, shift: 30 });   // diorita: negro verdoso pulido
  R.clay = Col.ramp('#b07a4a', 5, { lo: 0.18, hi: 0.82 });              // la tablilla de barro
  R.glaze = Col.ramp('#2a4ea8', 5, { lo: 0.1, hi: 0.8, shift: -8 });    // ladrillo vidriado azul
  const C = (n, i) => Pal.c(n, i);
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; };
  function stroke(g, pts, w, col) { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }
  const STAR = 'rgb(255,226,140)', STAR2 = 'rgb(200,170,255)';
  // grieta de luz de estrellas (se marca para brillar)
  function vein(g, pts, glow, mark) { stroke(g, pts, glow ? 1.6 : 1, glow ? STAR : 'rgb(150,130,90)'); if (glow) mark.glow = (mark.glow || []).concat(pts.map(p => [Math.round(p[0]), Math.round(p[1])])); }
  function draw(g, P, mark) {
    const b = P.bob || 0, ph = P.walk || 0, mv = P.move || 0, glow = P.glow, rod = P.rod || 0, tab = P.tab || 0, kneel = P.kneel || 0, t = P.t || 0;
    g.save(); g.translate(0, b + kneel * 14);
    const step = s => Math.sin(ph + s) * 7 * mv, lift = s => Math.max(0, Math.cos(ph + s)) * 4 * mv;
    // pies (asoman bajo el manto)
    for (const [s, far] of [[PI, 1], [0, 0]]) { g.fillStyle = C('dio', far ? 1 : 3); g.beginPath(); g.ellipse(4 + step(s) + (far ? -10 : 6), -4 - lift(s), 12, 5, 0, 0, TAU); g.fill(); g.fillStyle = C('dio', far ? 2 : 5); g.fillRect(Math.round(10 + step(s) + (far ? -10 : 6)), Math.round(-8 - lift(s)), 6, 2); }
    // el manto: falda larga con pliegues y fleco en el borde
    const hem = -8 - kneel * 4, waist = -76;
    g.fillStyle = lin(g, -30, waist, 30, hem, [C('dio', 3), C('dio', 2), C('dio', 1)]); g.beginPath(); g.moveTo(-26, waist); g.lineTo(28, waist); g.lineTo(36 + step(0) * 0.3, hem); g.lineTo(-34 + step(PI) * 0.3, hem); g.closePath(); g.fill();
    for (let i = 0; i < 6; i++) { const x0 = -20 + i * 9; stroke(g, [[x0, waist + 6], [x0 - 4 + i, hem - 6]], 1, C('dio', i % 2 ? 1 : 4)); }
    g.fillStyle = C('dio', 4); g.fillRect(-34, hem - 7, 70, 3); for (let x = -33; x < 36; x += 3) { g.fillStyle = C('dio', x % 6 ? 2 : 5); g.fillRect(x, hem - 4, 2, 5); }
    // el torso: el manto terciado sobre el hombro izquierdo (el de atrás), el pecho y el brazo derecho desnudos
    g.fillStyle = lin(g, -24, -124, 24, -72, [C('dio', 5), C('dio', 3), C('dio', 2)]); g.beginPath(); g.moveTo(-24, waist); g.quadraticCurveTo(-28, -112, -14, -124); g.lineTo(18, -124); g.quadraticCurveTo(30, -110, 26, waist); g.closePath(); g.fill();
    g.fillStyle = C('dio', 2); g.beginPath(); g.moveTo(-24, waist); g.lineTo(-22, -122); g.lineTo(-8, -124); g.lineTo(22, waist + 4); g.closePath(); g.fill(); // el paño cruzado
    for (let i = 0; i < 4; i++) stroke(g, [[-20 + i * 6, -116 + i * 4], [-6 + i * 8, waist + 2]], 1, C('dio', 4));
    g.fillStyle = C('dio', 5); g.beginPath(); g.ellipse(14, -110, 8, 6, 0, 0, TAU); g.fill(); // el pecho desnudo pulido
    // las vetas de estrellas
    vein(g, [[-14, -100], [-8, -92], [-11, -82], [-4, -74]], glow, mark); vein(g, [[10, -60], [16, -44], [12, -30], [18, -18]], glow, mark); vein(g, [[-20, -40], [-26, -26]], glow, mark);
    // la tablilla con el plano de la torre (brazo de atrás); tab sube la tablilla sobre la cabeza
    const tx = lerp(-18, 6, tab), ty = lerp(-96, -172, tab);
    stroke(g, [[-20, -118], [-26 + tab * 10, lerp(-96, -150, tab)], [tx - 2, ty + 10]], 9, C('dio', 2));
    g.save(); g.translate(tx, ty); g.rotate(-0.2 + tab * 0.2);
    g.fillStyle = C('clay', 2); g.fillRect(-16, -12, 32, 24); g.fillStyle = C('clay', 3); g.fillRect(-15, -11, 30, 22); g.fillStyle = C('clay', 4); g.fillRect(-15, -11, 30, 2);
    const pc = glow || tab > 0.5 ? STAR : C('clay', 1); // el plano: la torre vista de arriba, cuadrados uno dentro de otro
    g.strokeStyle = pc; g.lineWidth = 1; for (let k = 0; k < 4; k++) g.strokeRect(-11 + k * 3, -8 + k * 2.2, 22 - k * 6, 16 - k * 4.4); g.fillStyle = pc; g.fillRect(-1, -2, 2, 2);
    if (glow || tab > 0.5) mark.plan = [Math.round(tx), Math.round(ty)];
    g.restore();
    // la cabeza: cuello, cara serena de ojos grandes, gorro redondo de lana rizada
    const hx = 6, hy = -138;
    g.fillStyle = C('dio', 3); g.fillRect(hx - 6, hy + 8, 12, 10);
    g.fillStyle = lin(g, hx - 12, hy - 10, hx + 12, hy + 12, [C('dio', 5), C('dio', 3)]); g.beginPath(); g.ellipse(hx, hy, 12, 14, 0, 0, TAU); g.fill();
    g.fillStyle = C('dio', 2); g.beginPath(); g.ellipse(hx - 11, hy + 1, 3, 5, 0, 0, TAU); g.fill(); // oreja
    g.fillStyle = C('dio', 6); g.fillRect(hx + 7, hy - 4, 2, 8); g.fillStyle = C('dio', 1); g.fillRect(hx + 8, hy + 6, 3, 1); // nariz y boca
    g.fillStyle = C('dio', 0); g.fillRect(hx + 1, hy - 4, 9, 2); g.fillStyle = glow ? 'rgb(255,250,220)' : 'rgb(230,226,210)'; g.beginPath(); g.ellipse(hx + 6, hy - 1, 3.6, 2.2, 0, 0, TAU); g.fill();
    g.fillStyle = glow ? STAR : C('dio', 0); g.fillRect(hx + 6, hy - 2, 2, 2); mark.eye = [hx + 7, hy - 1];
    // el gorro: ala gruesa redonda y copa de rizos (bolitas en filas)
    g.fillStyle = C('dio', 2); g.beginPath(); g.ellipse(hx, hy - 10, 17, 6, 0, 0, TAU); g.fill(); g.fillStyle = C('dio', 3); g.beginPath(); g.ellipse(hx, hy - 15, 14, 8, 0, PI, TAU); g.fill();
    for (let r = 0; r < 3; r++) for (let k = -5; k <= 5; k++) { const x = hx + k * 2.8 + (r % 2) * 1.4, y = hy - 12 - r * 3; if (Math.abs(k) > 5 - r) continue; g.fillStyle = C('dio', 5); g.fillRect(Math.round(x), Math.round(y), 2, 2); }
    // el brazo derecho desnudo con la vara de medir (rod: 0 = de pie, 1 = arriba, 2 = golpe abajo adelante)
    const ang = rod < 1 ? lerp(-PI / 2, -PI * 0.85, rod) : lerp(-PI * 0.85, 0.12, Math.min(1, rod - 1)), sx = 18, sy = -116, L = 92;
    const ex = sx + Math.cos(ang + PI / 2) * 22 * 0.6 + 6, ey = sy + 24 - rod * 4;
    stroke(g, [[sx, sy], [ex, ey]], 11, C('dio', 4)); stroke(g, [[sx + 2, sy - 2], [ex + 2, ey - 2]], 3, C('dio', 6));
    const r0x = ex - Math.cos(ang) * 26, r0y = ey - Math.sin(ang) * 26, r1x = ex + Math.cos(ang) * (L - 26), r1y = ey + Math.sin(ang) * (L - 26);
    stroke(g, [[r0x, r0y], [r1x, r1y]], 5, C('gold', 2)); stroke(g, [[r0x, r0y], [r1x, r1y]], 3, C('gold', 4));
    for (let k = 1; k < 9; k++) { const u = k / 9, mx = lerp(r0x, r1x, u), my = lerp(r0y, r1y, u); g.fillStyle = C('gold', 1); g.fillRect(Math.round(mx - Math.sin(ang) * 2), Math.round(my + Math.cos(ang) * 2), 1, 1); }
    g.fillStyle = glow ? STAR : C('gold', 6); g.beginPath(); g.arc(r1x, r1y, 3.5, 0, TAU); g.fill(); mark.rodTip = [Math.round(r1x), Math.round(r1y)];
    g.fillStyle = C('dio', 3); g.beginPath(); g.ellipse(ex, ey, 6, 5, 0, 0, TAU); g.fill(); // el puño
    if (P.crack) for (let i = 0; i < 18 * P.crack; i++) { g.fillStyle = i % 2 ? STAR2 : C('dio', 6); g.fillRect(-30 + (i * 37) % 60, -150 + (i * 53) % 140, 2, 2); }
    g.restore();
  }
  const ANIM = {
    idle: { n: 4, f: t => ({ bob: Math.sin(t * TAU) * 1.2, t }) },
    walk: { n: 6, f: t => ({ walk: t * TAU, move: 1, bob: -Math.abs(Math.sin(t * TAU)) * 2, rod: 0.15, t }) },
    lift: { n: 2, f: t => ({ rod: 0.6 + t * 0.4, bob: -1, t }) },
    slam: { n: 3, f: t => ({ rod: 1.3 + t * 0.7, bob: t * 3, t }) },
    raise: { n: 2, f: t => ({ tab: 0.7 + t * 0.3, rod: 0.2, bob: -2, t }) },
    stun: { n: 2, f: t => ({ kneel: 1, rod: 1.9, bob: t, t }) },
    hurt: { n: 1, f: () => ({ bob: 2, rod: 0.4 }) },
    die: { n: 3, f: t => ({ kneel: 1, rod: 2, crack: 0.3 + t * 0.7, t }) }
  };
  let sets = null;
  function init() {
    if (sets) return sets; sets = { n: {}, g: {} };
    const pal = Pal.set('dio', 'clay', 'gold').concat([[255, 226, 140], [200, 170, 255], [150, 130, 90], [255, 250, 220], [230, 226, 210]]);
    for (const glow of [false, true]) { const S = glow ? sets.g : sets.n;
      for (const a in ANIM) { S[a] = []; for (let i = 0; i < ANIM[a].n; i++) { const P = Object.assign(ANIM[a].f(i / ANIM[a].n), { glow }), mark = {};
        const c = Pix.bake(FW, FH, g => { g.translate(OX, OY); draw(g, P, mark); }, { pal, dither: 0.3, outline: true, rim: 0.4,
          post: g => { for (const [x, y] of mark.glow || []) Pix.px(g, OX + x, OY + y, STAR, 1, 1); if (glow && mark.eye) Pix.px(g, OX + mark.eye[0], OY + mark.eye[1], 'rgb(255,255,235)', 2, 1); } });
        S[a].push({ r: c, l: Pix.flip(c), wr: Pix.tint(c, '#fff4e0'), wl: Pix.flip(Pix.tint(c, '#fff4e0')), rodTip: mark.rodTip, plan: mark.plan }); } } }
    return sets;
  }
  // el pilar del escudo: estela de diorita con cuñas que brillan y una estrella arriba; k = daño (0 entero … 3 casi roto), 4 = roto
  let pil = null;
  function pillar(k) {
    if (!pil) { pil = []; for (let d = 0; d <= 4; d++) pil.push(Pix.bake(32, 76, g => { g.translate(16, 74);
      if (d === 4) { g.fillStyle = C('dio', 2); g.beginPath(); g.moveTo(-11, 0); g.lineTo(-10, -16); g.lineTo(-4, -22); g.lineTo(2, -15); g.lineTo(7, -20); g.lineTo(10, -12); g.lineTo(11, 0); g.closePath(); g.fill(); g.fillStyle = C('dio', 4); g.fillRect(-9, -15, 14, 2);
        for (let i = 0; i < 6; i++) { g.fillStyle = C('dio', 3); g.fillRect(-14 + i * 5, -2 - (i % 2) * 2, 3, 2); } return; }
      g.fillStyle = C('dio', 1); g.fillRect(-12, -6, 24, 6); g.fillStyle = C('dio', 3); g.fillRect(-12, -6, 24, 1);
      g.fillStyle = lin(g, -9, 0, 9, 0, [C('dio', 4), C('dio', 3), C('dio', 1)]); g.beginPath(); g.moveTo(-9, -6); g.lineTo(-8, -58); g.lineTo(0, -64); g.lineTo(8, -58); g.lineTo(9, -6); g.closePath(); g.fill();
      for (let r = 0; r < 7; r++) for (let c = 0; c < 3; c++) { const x = -6 + c * 5, y = -52 + r * 6; if (d >= 2 && (r + c) % 3 === 0) continue; g.fillStyle = STAR2; g.fillRect(x, y, 2, 1); g.fillRect(x, y + 1, 1, 2); }
      g.fillStyle = STAR; g.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU - PI / 2, r = i % 2 ? 2.5 : 6; i ? g.lineTo(Math.cos(a) * r, -66 + Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, -66 + Math.sin(a) * r); } g.closePath(); g.fill();
      if (d >= 1) stroke(g, [[-8, -44], [-2, -36], [-5, -26]], 1, C('dio', 0)); if (d >= 2) stroke(g, [[8, -30], [2, -20], [5, -10]], 1, C('dio', 0)); if (d >= 3) { stroke(g, [[-3, -60], [1, -50], [-2, -40], [3, -30]], 1.4, C('dio', 0)); g.fillStyle = C('dio', 2); g.fillRect(4, -50, 4, 3); }
    }, { pal: Pal.set('dio').concat([[255, 226, 140], [200, 170, 255]]), dither: 0.2, outline: true, rim: 0.4 })); }
    return pil[clamp(k | 0, 0, 4)];
  }
  // bloque del muro: ladrillo vidriado azul con estrellas de oro (como la puerta de Ishtar, pero con el cielo de la Cima)
  let blk = null;
  function block() { return blk || (blk = Pix.bake(18, 34, g => { g.translate(9, 32);
    g.fillStyle = C('glaze', 3); g.fillRect(-9, -32, 18, 6); g.fillStyle = C('glaze', 4); g.fillRect(-9, -32, 18, 1); // la cara de arriba
    g.fillStyle = lin(g, 0, -26, 0, 0, [C('glaze', 2), C('glaze', 1)]); g.fillRect(-9, -26, 18, 26);
    for (let y = -26; y < 0; y += 6) { g.fillStyle = C('glaze', 0); g.fillRect(-9, y, 18, 1); const off = ((y + 26) / 6) % 2 ? 0 : 6; g.fillRect(-9 + off, y, 1, 6); g.fillRect(-3 + off, y, 1, 6); }
    g.fillStyle = C('gold', 5); g.fillRect(-1, -17, 2, 2); g.fillRect(-2, -16, 4, 1); g.fillRect(-1, -18, 1, 4);
  }, { pal: Pal.set('glaze', 'gold'), dither: 0.15, outline: true, rim: 0.3 })); }
  const LOOP = { idle: 1, walk: 0.9, stun: 1.2, raise: 1.4 }, DUR = { lift: 0.5, slam: 0.35, hurt: 0.2, die: 2.2 };
  return { init, pillar, block, FW, FH, OX, OY, ANIM, LOOP, DUR };
})();
