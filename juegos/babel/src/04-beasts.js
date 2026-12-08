/* =========================================================================
   CRIATURAS — dibujo y horneado de las criaturas de cada piso.
   Babilonia: el gólem de barro (soldado de arcilla con escritura cuneiforme
   y ojos de lapislázuli) y la cría de mušḫuššu (el dragón de la puerta de
   Ishtar: cabeza de serpiente con cuerno, patas de león delante y de águila
   detrás, cola con aguijón).
   ========================================================================= */
const Beast = (() => {
  const FW = 96, FH = 84, OX = 46, OY = 76;
  const C = (n, i) => Pal.c(n, i);
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; };
  function stroke(g, pts, w, col) { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }

  /* ---------- gólem de barro ---------- */
  function golem(g, P, mark) {
    const b = P.bob || 0, w = P.wind || 0, sl = P.slam || 0, ph = P.walk || 0;
    const lift = s => Math.max(0, Math.sin(ph + s)) * 3 * (P.move || 0), sw = s => Math.cos(ph + s) * 5 * (P.move || 0);
    // piernas (gruesas, de adobe)
    for (const [s, far] of [[PI, 1], [0, 0]]) {
      const x = (far ? -5 : 5) + sw(s), y = -lift(s);
      g.fillStyle = lin(g, x - 5, -22, x + 5, 0, [C('clay', far ? 2 : 3), C('clay', far ? 1 : 2)]); g.fillRect(x - 5, -21 + y + b * 0.3, 10, 20);
      g.fillStyle = C('clay', far ? 0 : 1); g.fillRect(x - 6, -4 + y, 12, 4); g.fillStyle = C('clay', far ? 1 : 4); g.fillRect(x - 5, -21 + y, 10, 1);
    }
    // brazo de atrás
    const raise = w * 1 - sl * 0.2;
    const armB = [[-12, -44 + b], [-15 - raise * 2, -30 + b - raise * 22], [-14 - raise * 2 + sl * 18, -18 + b - raise * 24 + sl * 22]];
    stroke(g, armB, 8, C('clay', 0)); stroke(g, armB, 6.4, C('clay', 2));
    // cuerpo
    g.save(); g.translate(0, b + sl * 3); g.rotate(-w * 0.08 + sl * 0.18);
    g.beginPath(); g.moveTo(-13, -22); g.lineTo(13, -22); g.lineTo(16, -46); g.quadraticCurveTo(0, -52, -16, -46); g.closePath();
    g.fillStyle = lin(g, -14, -50, 14, -20, [C('clay', 4), C('clay', 3), C('clay', 2), C('clay', 1)]); g.fill(); g.strokeStyle = C('clay', 0); g.lineWidth = 1; g.stroke();
    // escritura cuneiforme incisa
    g.fillStyle = C('clay', 1);
    for (let r = 0; r < 4; r++) for (let k = 0; k < 5; k++) { const x = -10 + k * 5 + (r % 2) * 2, y = -42 + r * 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 3, y + 1); g.lineTo(x, y + 2); g.closePath(); g.fill(); }
    g.fillStyle = C('clay', 5); g.fillRect(-14, -47, 12, 1);
    // gema de lapislázuli en el pecho
    g.fillStyle = C('lapis', 2); g.beginPath(); g.moveTo(0, -38); g.lineTo(3.5, -34); g.lineTo(0, -30); g.lineTo(-3.5, -34); g.closePath(); g.fill(); g.fillStyle = C('lapis', 5); g.fillRect(-1, -36, 1, 2);
    // grieta
    g.strokeStyle = C('clay', 0); g.lineWidth = 1; g.beginPath(); g.moveTo(8, -46); g.lineTo(5, -40); g.lineTo(7, -35); g.lineTo(4, -29); g.stroke();
    // cabeza
    g.beginPath(); g.moveTo(-7, -49); g.lineTo(8, -49); g.lineTo(9, -61); g.quadraticCurveTo(0, -65, -8, -61); g.closePath(); g.fillStyle = lin(g, 0, -64, 0, -48, [C('clay', 4), C('clay', 2)]); g.fill(); g.strokeStyle = C('clay', 0); g.stroke();
    g.fillStyle = C('clay', 0); g.fillRect(-1, -58, 9, 3);
    mark.eyes = [[2, -57], [6, -57]].map(([x, y]) => [x, y + b + sl * 3]);
    g.restore();
    // brazo de adelante
    const armF = [[11, -44 + b], [15 + raise * 2, -30 + b - raise * 24], [13 + raise + sl * 16, -17 + b - raise * 28 + sl * 24]];
    stroke(g, armF, 9, C('clay', 0)); stroke(g, armF, 7.4, C('clay', 3)); stroke(g, armF.map(p => [p[0] - 1, p[1] - 1]), 2, C('clay', 4));
    const fist = armF[2]; g.fillStyle = C('clay', 2); g.beginPath(); g.arc(fist[0], fist[1], 5, 0, TAU); g.fill(); g.strokeStyle = C('clay', 0); g.stroke();
  }

  /* ---------- cría de mušḫuššu ---------- */
  function mush(g, P, mark) {
    const b = P.bob || 0, w = P.wind || 0, ln = P.lunge || 0, ph = P.walk || 0, mv = P.move || 0;
    g.save(); g.translate(-w * 5 + ln * 8, b + w * 2);
    const leg = (x, s, far, eagle) => { const sw = Math.cos(ph + s) * 6 * mv, lf = Math.max(0, Math.sin(ph + s)) * 3 * mv;
      const pts = eagle ? [[x, -20], [x - 4 + sw * 0.5, -10 - lf], [x + sw, -1 - lf]] : [[x, -20], [x + 2 + sw * 0.5, -10 - lf], [x + sw, -1 - lf]];
      stroke(g, pts, 5.5, C('teal', 0)); stroke(g, pts, 4, C('teal', far ? 1 : 3));
      g.fillStyle = eagle ? C('gold', far ? 2 : 4) : C('teal', far ? 1 : 2); g.fillRect(pts[2][0] - 2.5, pts[2][1] - 1, 6, 2);
      if (eagle) { g.fillStyle = C('bone', 4); g.fillRect(pts[2][0] + 3, pts[2][1], 1, 1); } };
    leg(-13, PI, 1, true); leg(9, 0, 1, false);
    // cola con aguijón
    const tw = Math.sin((P.t || 0) * TAU) * 2;
    stroke(g, [[-17, -24], [-27, -28 + tw], [-33, -38 + tw * 1.5], [-30, -45 + tw]], 4.5, C('teal', 0)); stroke(g, [[-17, -24], [-27, -28 + tw], [-33, -38 + tw * 1.5], [-30, -45 + tw]], 3, C('teal', 2));
    g.fillStyle = C('gold', 4); g.beginPath(); g.moveTo(-31, -44 + tw); g.lineTo(-25, -49 + tw); g.lineTo(-28, -42 + tw); g.closePath(); g.fill();
    // cuerpo escamado
    g.beginPath(); g.moveTo(-19, -26); g.bezierCurveTo(-18, -36, 8, -38, 15, -30); g.quadraticCurveTo(18, -22, 12, -17); g.quadraticCurveTo(-4, -13, -18, -18); g.closePath();
    g.fillStyle = lin(g, 0, -37, 0, -14, [C('teal', 4), C('teal', 3), C('teal', 2)]); g.fill(); g.strokeStyle = C('teal', 0); g.lineWidth = 1; g.stroke();
    g.fillStyle = C('gold', 3); g.beginPath(); g.moveTo(-16, -18); g.quadraticCurveTo(-2, -14, 12, -18); g.quadraticCurveTo(-2, -17, -16, -20); g.closePath(); g.fill();
    for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) { const x = -14 + k * 5 + r * 2.5, y = -31 + r * 5; g.fillStyle = C('teal', 1); g.fillRect(Math.round(x), Math.round(y), 2, 1); g.fillStyle = C('teal', 5); g.fillRect(Math.round(x), Math.round(y) - 1, 1, 1); }
    // cresta dorsal
    for (let k = 0; k < 5; k++) { const x = -12 + k * 5; g.fillStyle = C('gold', 3 + (k % 2)); g.beginPath(); g.moveTo(x, -33 - (k === 2 ? 1 : 0)); g.lineTo(x + 2, -38); g.lineTo(x + 4, -33); g.closePath(); g.fill(); }
    leg(-9, 0, 0, true); leg(11, PI, 0, false);
    // cuello y cabeza de serpiente
    const hx = 22 + ln * 4, hy = -40 + w * 3 - ln * 1;
    stroke(g, [[12, -28], [17, -34], [hx - 3, hy + 2]], 7, C('teal', 0)); stroke(g, [[12, -28], [17, -34], [hx - 3, hy + 2]], 5.4, C('teal', 3));
    g.save(); g.translate(hx, hy); g.rotate(-0.12 + w * 0.15 - ln * 0.2);
    g.beginPath(); g.moveTo(-5, -4); g.quadraticCurveTo(4, -7, 11, -2); g.lineTo(12, 0.5); g.lineTo(-4, 4); g.closePath(); g.fillStyle = lin(g, 0, -7, 0, 4, [C('teal', 5), C('teal', 3)]); g.fill(); g.strokeStyle = C('teal', 0); g.lineWidth = 1; g.stroke();
    const open = Math.max(w, ln) * 4; g.fillStyle = C('teal', 2); g.beginPath(); g.moveTo(-3, 3); g.lineTo(11, 1 + open * 0.3); g.lineTo(9, 3.5 + open); g.lineTo(-3, 5); g.closePath(); g.fill();
    if (open > 1) { g.fillStyle = C('red', 2); g.beginPath(); g.moveTo(0, 2.5); g.lineTo(10, 1.5); g.lineTo(8, 1.5 + open); g.closePath(); g.fill(); g.fillStyle = C('bone', 4); g.fillRect(7, 1.6, 1, 1.4); g.fillRect(4, 1.9, 1, 1.4); }
    // cuerno y cresta de la cabeza
    g.fillStyle = C('gold', 5); g.beginPath(); g.moveTo(-2, -5); g.quadraticCurveTo(-4, -13, 2, -15); g.quadraticCurveTo(-1, -10, 2, -5.5); g.closePath(); g.fill();
    g.fillStyle = C('gold', 3); g.beginPath(); g.moveTo(-5, -3); g.lineTo(-10, -6); g.lineTo(-6, 0); g.closePath(); g.fill();
    g.restore();
    mark.eyes = [[Math.round(hx + 3 - w * 5 + ln * 8 + ln * 4 * 0), Math.round(hy - 3 + b + w * 2)]];
    g.restore();
  }

  const DEF = {
    golem: { draw: golem, pal: () => Pal.set('clay', 'lapis'), eye: [120, 196, 255], anims: {
      idle: { n: 4, f: t => ({ bob: Math.sin(t * TAU) * 0.8 }) },
      walk: { n: 6, f: t => ({ walk: t * TAU, move: 1, bob: -Math.abs(Math.sin(t * TAU)) * 1.5 }) },
      wind: { n: 3, f: t => ({ wind: 0.4 + t * 0.6, bob: -t }) },
      atk: { n: 3, f: t => ({ wind: Math.max(0, 1 - t * 2.5), slam: Math.min(1, t * 2.2), bob: 1 }) },
      hurt: { n: 1, f: () => ({ bob: 1, wind: -0.3 }) }
    } },
    mush: { draw: mush, pal: () => Pal.set('teal', 'gold', 'red', 'bone'), eye: [255, 214, 90], anims: {
      idle: { n: 4, f: t => ({ bob: Math.sin(t * TAU) * 0.6, t }) },
      walk: { n: 6, f: t => ({ walk: t * TAU, move: 1, bob: -Math.abs(Math.sin(t * TAU * 2)) * 0.8, t }) },
      wind: { n: 3, f: t => ({ wind: 0.4 + t * 0.6, t }) },
      atk: { n: 2, f: t => ({ lunge: 1 - t * 0.4, t }) },
      hurt: { n: 1, f: () => ({ wind: -0.4 }) }
    } }
  };
  const sets = {};
  function init() {
    for (const id in DEF) {
      const D = DEF[id], pal = D.pal().concat([[255, 255, 255], D.eye]); sets[id] = {};
      for (const a in D.anims) { const A = D.anims[a]; sets[id][a] = [];
        for (let i = 0; i < A.n; i++) { const P = A.f(i / A.n), mark = {};
          const c = Pix.bake(FW, FH, g => { g.translate(OX, OY); D.draw(g, P, mark); }, { pal, dither: 0.3, outline: true, rim: 0.28,
            post: g => { for (const [x, y] of mark.eyes || []) { Pix.px(g, OX + x, OY + y, D.eye, 2, 1); } } });
          sets[id][a].push({ r: c, l: Pix.flip(c), wr: Pix.tint(c, '#fff8e8'), wl: Pix.flip(Pix.tint(c, '#fff8e8')), eyes: mark.eyes }); } }
    }
  }
  return { init, sets, FW, FH, OX, OY, DEF };
})();
