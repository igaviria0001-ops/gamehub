/* =========================================================================
   CRIATURAS DE EGIPTO (piso 2) — se suman a Beast.DEF y se hornean igual.
   · Escarabajo sagrado: caparazón de esmalte verde azulado con borde de oro,
     cuernos del clípeo, seis patas; al prepararse levanta los élitros y deja
     ver las alas doradas. Vienen en enjambre, rápidos y frágiles.
   · Guardián chacal: guerrero de la necrópolis con cabeza negra de chacal,
     orejas altas, collar ancho (wesekh) de oro y fayenza, faldellín de lino y
     el khopesh (espada curva) en alto. Lento, aguanta y golpea fuerte.
   ========================================================================= */
(() => {
  const R = Pal.R;
  R.ink = Col.ramp('#22263a', 6, { lo: 0.04, hi: 0.56, shift: -8 });
  R.scarab = Col.ramp('#1d8a7a', 6, { lo: 0.06, hi: 0.78, shift: 22 });
  R.faience = Col.ramp('#2aa8b8', 6, { lo: 0.1, hi: 0.86 });
  R.sand = Col.ramp('#d4a46a', 7, { lo: 0.16, hi: 0.92, shift: 10 });
  R.ochre = Col.ramp('#b8482e', 6, { lo: 0.1, hi: 0.76 });
  const C = (n, i) => Pal.c(n, i);
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; };
  function stroke(g, pts, w, col) { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }

  /* ---------- escarabajo sagrado ---------- */
  function scarab(g, P, mark) {
    const b = P.bob || 0, w = P.wind || 0, ln = P.lunge || 0, ph = P.walk || 0, mv = P.move || 0, tw = P.tw || 0;
    g.save(); g.translate(-w * 3 + ln * 9, b);
    // patas (tres de atrás, en sombra)
    const leg = (x, s, far) => { const sw = Math.cos(ph + s) * 4 * mv + Math.sin(tw + s) * 0.6, lf = Math.max(0, Math.sin(ph + s)) * 2 * mv;
      const pts = [[x, -7], [x + (x < 0 ? -4 : 4) + sw * 0.4, -5 - lf], [x + (x < 0 ? -6 : 7) + sw, -1 - lf * 0.5]];
      stroke(g, pts, far ? 1.6 : 2.2, C('ink', 0)); stroke(g, pts, far ? 1 : 1.3, C('ink', far ? 1 : 3)); };
    for (const [x, s] of [[-8, 0], [-1, 2], [6, 4]]) leg(x, s, 1);
    // alas doradas (al prepararse se abren los élitros)
    if (w > 0.2) { g.fillStyle = C('gold', 4); g.beginPath(); g.moveTo(-4, -14 - w * 4); g.quadraticCurveTo(-16, -22 - w * 8, -20, -12); g.quadraticCurveTo(-10, -12, -4, -11); g.closePath(); g.fill(); g.fillStyle = C('gold', 6); g.fillRect(-14, -17 - Math.round(w * 5), 6, 1); }
    // cuerpo: abdomen y élitros con brillo de esmalte
    g.save(); g.translate(0, -9); g.rotate(-w * 0.35);
    g.beginPath(); g.ellipse(-2, 0, 12, 7.5, 0, PI, TAU); g.lineTo(10, 2); g.quadraticCurveTo(-2, 5, -14, 2); g.closePath();
    g.fillStyle = lin(g, 0, -8, 0, 4, [C('scarab', 5), C('scarab', 3), C('scarab', 1)]); g.fill(); g.strokeStyle = C('ink', 0); g.lineWidth = 1; g.stroke();
    g.strokeStyle = C('gold', 4); g.beginPath(); g.ellipse(-2, 0, 11, 6.5, 0, PI + 0.15, TAU - 0.1); g.stroke(); // borde de oro
    g.strokeStyle = C('scarab', 0); g.beginPath(); g.moveTo(-2, -7); g.lineTo(-2, 2); g.stroke(); // la sutura de los élitros
    g.fillStyle = C('violet', 4); g.fillRect(-9, -5, 5, 1); g.fillStyle = '#ffffff'; g.fillRect(-7, -6, 3, 1); // reflejo irisado
    // cabeza con el clípeo dentado y cuernos
    g.fillStyle = C('scarab', 2); g.beginPath(); g.ellipse(11, -1, 4.5, 3.6, 0, 0, TAU); g.fill(); g.strokeStyle = C('ink', 0); g.stroke();
    g.fillStyle = C('gold', 3); for (const [x, y] of [[14, -3], [15, -1], [14, 1]]) g.fillRect(x, y, 2, 1);
    stroke(g, [[13, -3], [17, -7 - w * 3], [19, -6 - w * 3]], 1, C('ink', 1)); // antena
    mark.eyes = [[11, -10 + b]];
    g.restore();
    // patas de adelante
    for (const [x, s] of [[-6, 1], [1, 3], [8, 5]]) leg(x, s, 0);
    g.restore();
  }

  /* ---------- guardián chacal ---------- */
  function jackal(g, P, mark) {
    const b = P.bob || 0, w = P.wind || 0, sl = P.slam || 0, ph = P.walk || 0, mv = P.move || 0;
    const lift = s => Math.max(0, Math.sin(ph + s)) * 3 * mv, sw = s => Math.cos(ph + s) * 5 * mv;
    // piernas oscuras con sandalias
    for (const [s, far] of [[PI, 1], [0, 0]]) { const x = (far ? -4 : 4) + sw(s), y = -lift(s);
      stroke(g, [[x * 0.6, -24 + b * 0.4], [x + 1, -12 + y], [x, -2 + y]], far ? 5 : 5.6, C('ink', 0)); stroke(g, [[x * 0.6, -24 + b * 0.4], [x + 1, -12 + y], [x, -2 + y]], far ? 3.6 : 4.2, C('ink', far ? 1 : 2));
      g.fillStyle = C('sand', far ? 2 : 4); g.fillRect(x - 3, -2 + y, 8, 2); }
    // brazo de atrás
    const raise = w - sl * 0.3;
    const armB = [[-8, -42 + b], [-12 - raise * 2, -32 + b - raise * 6], [-10 + sl * 6, -24 + b - raise * 4]];
    stroke(g, armB, 5, C('ink', 0)); stroke(g, armB, 3.6, C('ink', 2)); g.fillStyle = C('gold', 3); g.fillRect(armB[1][0] - 2, armB[1][1] - 1, 4, 3); // brazalete
    g.save(); g.translate(0, b + sl * 2); g.rotate(-w * 0.06 + sl * 0.14);
    // faldellín de lino (shendyt) con pliegues y cinturón
    g.beginPath(); g.moveTo(-9, -27); g.lineTo(10, -27); g.lineTo(12, -15); g.lineTo(3, -13); g.lineTo(-10, -15); g.closePath();
    g.fillStyle = lin(g, 0, -27, 0, -13, [C('linen', 4), C('linen', 2)]); g.fill(); g.strokeStyle = C('linen', 0); g.lineWidth = 1; g.stroke();
    g.strokeStyle = C('linen', 1); for (const x of [-5, -1, 3, 7]) { g.beginPath(); g.moveTo(x, -26); g.lineTo(x + 1.5, -14); g.stroke(); }
    g.fillStyle = C('gold', 4); g.fillRect(-9, -29, 19, 3); g.fillStyle = C('faience', 3); for (let x = -7; x < 9; x += 4) g.fillRect(x, -28, 2, 1);
    g.fillStyle = C('gold', 3); g.fillRect(0, -26, 3, 9); g.fillStyle = C('ochre', 3); g.fillRect(1, -24, 1, 6); // el delantal
    // torso
    g.beginPath(); g.moveTo(-9, -29); g.lineTo(9, -29); g.lineTo(11, -45); g.quadraticCurveTo(0, -49, -11, -45); g.closePath();
    g.fillStyle = lin(g, -10, -48, 10, -30, [C('ink', 3), C('ink', 2), C('ink', 1)]); g.fill(); g.strokeStyle = C('ink', 0); g.stroke();
    // collar ancho (wesekh): franjas de oro y fayenza
    for (const [r, col] of [[10.5, C('gold', 4)], [8.5, C('faience', 3)], [6.5, C('gold', 5)], [4.6, C('ochre', 3)]]) { g.fillStyle = col; g.beginPath(); g.ellipse(0, -45, r, r * 0.62, 0, 0, PI); g.fill(); }
    g.fillStyle = C('gold', 6); g.fillRect(-6, -42, 3, 1);
    // cabeza de chacal: hocico largo, orejas altas, ojo de oro
    g.save(); g.translate(1, -48);
    g.fillStyle = C('ink', 2); g.beginPath(); g.moveTo(-5, 0); g.lineTo(-6, -9); g.quadraticCurveTo(-2, -14, 3, -11); g.lineTo(13, -7); g.lineTo(14, -5); g.lineTo(5, -3); g.lineTo(2, 1); g.closePath(); g.fill(); g.strokeStyle = C('ink', 0); g.stroke();
    g.fillStyle = C('ink', 4); g.fillRect(-3, -11, 5, 1); g.fillRect(4, -9, 7, 1);
    for (const [x, tall] of [[-4, 13], [0, 12]]) { g.fillStyle = C('ink', 2); g.beginPath(); g.moveTo(x - 1.6, -10); g.lineTo(x + 0.6, -10 - tall); g.lineTo(x + 3, -9); g.closePath(); g.fill(); g.strokeStyle = C('ink', 0); g.stroke(); g.fillStyle = C('gold', 3); g.fillRect(x + 0.4, -12 - tall * 0.5, 1, 4); }
    g.fillStyle = C('gold', 4); g.fillRect(-6, -2, 9, 2); // franja dorada del tocado
    g.restore();
    mark.eyes = [[5, -56 + b + sl * 2]];
    g.restore();
    // brazo de adelante con el khopesh: en alto al prepararse, tajo hacia adelante al golpear
    const armF = [[8, -42 + b], [13 + raise * 2 + sl * 4, -34 + b - raise * 8], [15 + raise * 1 + sl * 12, -30 + b - raise * 16 + sl * 4]];
    stroke(g, armF, 5.4, C('ink', 0)); stroke(g, armF, 4, C('ink', 3)); g.fillStyle = C('gold', 4); g.fillRect(armF[1][0] - 2, armF[1][1] - 1, 4, 3);
    const hnd = armF[2], ang = -0.25 - raise * 1.1 + sl * 1.9;
    g.save(); g.translate(hnd[0], hnd[1]); g.rotate(ang);
    g.fillStyle = C('bronze', 1); g.fillRect(-2, -1, 4, 7); g.fillStyle = C('gold', 4); g.fillRect(-2, -2, 4, 2); // empuñadura y guarda
    // hoja: recta hacia arriba y luego la hoz hacia adelante
    g.beginPath(); g.moveTo(-2, -2); g.lineTo(-2.2, -11); g.quadraticCurveTo(-1, -20, 8, -20); g.quadraticCurveTo(11, -19, 10, -16); g.quadraticCurveTo(4, -17, 2.4, -12); g.lineTo(2, -2); g.closePath();
    g.fillStyle = lin(g, -3, -20, 10, -2, [C('gold', 4), C('gold', 3), C('bronze', 3)]); g.fill(); g.strokeStyle = C('bronze', 0); g.lineWidth = 1; g.stroke();
    g.fillStyle = C('gold', 5); g.fillRect(-2, -11, 1, 8); g.fillRect(1, -19, 5, 1); g.fillStyle = C('bronze', 2); g.fillRect(1, -11, 1, 8);
    g.restore();
    if (sl > 0.3) { g.strokeStyle = 'rgba(255,240,190,0.9)'; g.lineWidth = 2; g.beginPath(); g.arc(12, -30, 22, -1.9 + sl * 0.5, -0.1 + sl * 0.7); g.stroke(); }
  }

  Beast.DEF.scarab = { draw: scarab, pal: () => Pal.set('scarab', 'gold', 'ink', 'violet'), eye: [140, 255, 214], anims: {
    idle: { n: 4, f: t => ({ tw: t * TAU, bob: Math.sin(t * TAU) * 0.4 }) },
    walk: { n: 6, f: t => ({ walk: t * TAU, move: 1, bob: -Math.abs(Math.sin(t * TAU * 2)) * 0.6 }) },
    wind: { n: 3, f: t => ({ wind: 0.4 + t * 0.6 }) },
    atk: { n: 2, f: t => ({ lunge: 1 - t * 0.4 }) },
    hurt: { n: 1, f: () => ({ wind: -0.3, bob: 1 }) } } };
  Beast.DEF.jackal = { draw: jackal, pal: () => Pal.set('ink', 'gold', 'linen', 'faience', 'ochre', 'sand', 'wood', 'bronze'), eye: [255, 207, 64], anims: {
    idle: { n: 4, f: t => ({ bob: Math.sin(t * TAU) * 0.8 }) },
    walk: { n: 6, f: t => ({ walk: t * TAU, move: 1, bob: -Math.abs(Math.sin(t * TAU)) * 1.4 }) },
    wind: { n: 3, f: t => ({ wind: 0.4 + t * 0.6, bob: -t * 0.6 }) },
    atk: { n: 3, f: t => ({ wind: Math.max(0, 1 - t * 2.5), slam: Math.min(1, t * 2.2), bob: 0.6 }) },
    hurt: { n: 1, f: () => ({ bob: 1, wind: -0.3 }) } } };
})();
