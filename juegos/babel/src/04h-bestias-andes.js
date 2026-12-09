/* =========================================================================
   CRIATURAS DE LOS ANDES (piso 4) — se suman a Beast.DEF.
   · Guerrero de bronce: soldado inca con el unku de damero blanco y negro y
     su canesú rojo (la túnica militar de verdad), disco de bronce en el
     pecho, orejeras de oro, casco con abanico de plumas, escudo cuadrado
     tejido y la porra estrellada (champi) de bronce. Lento y duro.
   · Puma de piedra: felino tallado en granito como los de Tiwanaku, con
     incrustaciones de turquesa que brillan y la grada escalonada en el lomo.
     Se agazapa y salta.
   ========================================================================= */
(() => {
  const R = Pal.R;
  R.andstone = Col.ramp('#8a7f6e', 7, { lo: 0.08, hi: 0.86, shift: 10 });
  R.weave = Col.ramp('#b8302a', 6, { lo: 0.08, hi: 0.76 });
  R.weave2 = Col.ramp('#e0a030', 5, { lo: 0.2, hi: 0.9 });
  R.turq = Col.ramp('#2fb0a4', 5, { lo: 0.12, hi: 0.86 });
  R.ink = R.ink || Col.ramp('#22263a', 4, { lo: 0.05, hi: 0.4 });
  const C = (n, i) => Pal.c(n, i);
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; };
  function stroke(g, pts, w, col) { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }

  /* ---------- guerrero de bronce ---------- */
  function bronce(g, P, mark) {
    const b = P.bob || 0, w = P.wind || 0, sl = P.slam || 0, ph = P.walk || 0, mv = P.move || 0;
    const lift = s => Math.max(0, Math.sin(ph + s)) * 3 * mv, sw = s => Math.cos(ph + s) * 4.5 * mv;
    // piernas desnudas con flecos rojos bajo la rodilla y ojotas
    for (const [s, far] of [[PI, 1], [0, 0]]) { const x = (far ? -4 : 5) + sw(s), y = -lift(s);
      stroke(g, [[x * 0.4, -24 + b * 0.3], [x, -2 + y]], far ? 4.6 : 5.4, C('skin2', 0)); stroke(g, [[x * 0.4, -24 + b * 0.3], [x, -2 + y]], far ? 3.4 : 4.2, C('skin2', far ? 1 : 3));
      g.fillStyle = C('weave', far ? 1 : 3); g.fillRect(x - 3, -11 + y, 6, 2); g.fillStyle = C('weave2', far ? 1 : 3); g.fillRect(x - 3, -9 + y, 1, 2); g.fillRect(x, -9 + y, 1, 2);
      g.fillStyle = C('leather', far ? 0 : 1); g.fillRect(x - 3, -2 + y, 8, 2); }
    // brazo de atrás con el escudo cuadrado tejido
    const raise = w - sl * 0.2;
    const armB = [[-8, -44 + b], [-13, -34 + b - raise * 4], [-12, -26 + b - raise * 4]];
    stroke(g, armB, 4.4, C('skin2', 0)); stroke(g, armB, 3.2, C('skin2', 1));
    g.save(); g.translate(-15, -34 + b - raise * 4); g.rotate(-0.08);
    g.fillStyle = C('leather', 0); g.fillRect(-9, -10, 14, 20); g.fillStyle = C('weave', 2); g.fillRect(-8, -9, 12, 18);
    for (let yy = -8; yy < 8; yy += 4) for (let xx = -7; xx < 3; xx += 4) { g.fillStyle = (xx + yy) % 8 === 0 ? C('weave2', 3) : C('bone', 4); g.fillRect(xx, yy, 2, 2); }
    g.fillStyle = C('weave2', 2); g.fillRect(-8, -9, 12, 1); g.fillRect(-8, 8, 12, 1); for (let yy = 10; yy < 15; yy += 2) { g.fillStyle = C('weave', 3); g.fillRect(-7 + yy % 4, yy, 1, 3); }
    g.restore();
    g.save(); g.translate(0, b + sl * 3); g.rotate(-w * 0.06 + sl * 0.14);
    // unku: damero blanco y negro con canesú rojo (la túnica de los soldados del inca)
    g.beginPath(); g.moveTo(-10, -46); g.lineTo(10, -46); g.lineTo(13, -16); g.lineTo(-13, -16); g.closePath(); g.save(); g.clip();
    for (let yy = -46; yy < -16; yy += 4) for (let xx = -14; xx < 14; xx += 4) { g.fillStyle = ((xx + yy) / 4) % 2 ? C('ink', 1) : C('bone', 4); g.fillRect(xx, yy, 4, 4); }
    g.fillStyle = C('weave', 3); g.beginPath(); g.moveTo(-11, -46); g.lineTo(11, -46); g.lineTo(0, -34); g.closePath(); g.fill(); g.fillStyle = C('weave', 5); g.fillRect(-9, -46, 18, 1);
    g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(4, -46, 10, 30); g.restore();
    g.strokeStyle = C('ink', 0); g.lineWidth = 1; g.beginPath(); g.moveTo(-10, -46); g.lineTo(10, -46); g.lineTo(13, -16); g.lineTo(-13, -16); g.closePath(); g.stroke();
    g.fillStyle = C('weave', 2); g.fillRect(-13, -18, 26, 2); for (let x = -12; x < 13; x += 3) { g.fillStyle = C('weave2', 3); g.fillRect(x, -17, 1, 1); }
    // disco de bronce en el pecho
    g.fillStyle = lin(g, -4, -42, 4, -34, [C('gold', 5), C('gold', 3), C('gold', 1)]); g.beginPath(); g.arc(0, -38, 4.4, 0, TAU); g.fill(); g.strokeStyle = C('gold', 0); g.stroke(); g.fillStyle = C('gold', 6); g.fillRect(-2, -41, 2, 1);
    // cabeza: pelo negro corto, orejera de oro, casco de bronce con abanico de plumas
    g.save(); g.translate(1, -47);
    g.fillStyle = C('skin2', 3); g.beginPath(); g.moveTo(-5, 0); g.lineTo(-6, -8); g.quadraticCurveTo(0, -12, 7, -8); g.lineTo(7, -2); g.lineTo(4, 1); g.closePath(); g.fill(); g.strokeStyle = C('skin2', 0); g.lineWidth = 1; g.stroke();
    g.fillStyle = C('skin2', 1); g.fillRect(5, -3, 3, 1); g.fillStyle = C('skin2', 4); g.fillRect(4, -7, 2, 1);
    g.fillStyle = C('hair', 1); g.fillRect(-6, -8, 5, 7); g.fillStyle = C('gold', 4); g.beginPath(); g.arc(-3, -4, 2.2, 0, TAU); g.fill(); g.fillStyle = C('gold', 6); g.fillRect(-4, -5, 1, 1);
    g.fillStyle = lin(g, 0, -15, 0, -8, [C('gold', 5), C('gold', 2)]); g.beginPath(); g.moveTo(-7, -8); g.quadraticCurveTo(0, -17, 8, -8); g.closePath(); g.fill(); g.strokeStyle = C('gold', 0); g.stroke();
    g.fillStyle = C('gold', 6); g.fillRect(-3, -13, 5, 1);
    for (let i = 0; i < 7; i++) { const a = -PI / 2 - 0.9 + i * 0.3, L = 9 + (i % 2) * 3; g.strokeStyle = i % 3 === 0 ? C('weave', 3) : i % 3 === 1 ? C('weave2', 3) : C('turq', 3); g.lineWidth = 2; g.beginPath(); g.moveTo(0, -14); g.lineTo(Math.cos(a) * L, -14 + Math.sin(a) * L); g.stroke(); }
    g.restore();
    mark.eyes = [[6, -52 + b + sl * 3]];
    g.restore();
    // brazo de adelante con la porra estrellada
    const armF = [[9, -44 + b], [15 + raise * 3, -34 + b - raise * 14], [14 + raise * 2 + sl * 12, -24 + b - raise * 24 + sl * 16]];
    stroke(g, armF, 5.4, C('skin2', 0)); stroke(g, armF, 4.2, C('skin2', 3)); stroke(g, armF.map(p => [p[0] - 0.8, p[1] - 0.8]), 1, C('skin2', 4));
    g.fillStyle = C('gold', 4); g.fillRect(armF[1][0] - 2, armF[1][1] - 1, 5, 2);
    const hd = armF[2], ang = -0.3 - raise * 0.9 + sl * 1.7;
    g.save(); g.translate(hd[0], hd[1]); g.rotate(ang);
    g.fillStyle = C('wood', 1); g.fillRect(-1.2, -26, 2.4, 30); g.fillStyle = C('wood', 3); g.fillRect(-1.2, -26, 1, 30);
    g.fillStyle = C('weave', 3); g.fillRect(-1.6, -4, 3.2, 3);
    g.save(); g.translate(0, -28); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; g.fillStyle = C('gold', 2 + (i % 2) * 2); g.beginPath(); g.moveTo(Math.cos(a - 0.3) * 3, Math.sin(a - 0.3) * 3); g.lineTo(Math.cos(a) * 7.5, Math.sin(a) * 7.5); g.lineTo(Math.cos(a + 0.3) * 3, Math.sin(a + 0.3) * 3); g.closePath(); g.fill(); }
    g.fillStyle = lin(g, -4, -4, 4, 4, [C('gold', 6), C('gold', 3)]); g.beginPath(); g.arc(0, 0, 3.6, 0, TAU); g.fill(); g.restore();
    g.restore();
  }

  /* ---------- puma de piedra ---------- */
  function puma(g, P, mark) {
    const b = P.bob || 0, w = P.wind || 0, ln = P.lunge || 0, ph = P.walk || 0, mv = P.move || 0;
    g.save(); g.translate(-w * 3 + ln * 12, b + w * 3 - ln * 7);
    // cola larga con la punta escalonada
    stroke(g, [[-16, -20], [-24, -18 - Math.sin(ph) * 2], [-29, -26], [-26, -34 + Math.sin(ph + 1) * 2]], 4, C('andstone', 0)); stroke(g, [[-16, -20], [-24, -18 - Math.sin(ph) * 2], [-29, -26], [-26, -34 + Math.sin(ph + 1) * 2]], 2.6, C('andstone', 3));
    g.fillStyle = C('turq', 3); g.fillRect(-28, -37 + Math.round(Math.sin(ph + 1) * 2), 3, 3);
    const leg = (x, s, far) => { const swg = Math.cos(ph + s) * 6 * mv - w * 2, lf = Math.max(0, Math.sin(ph + s)) * 3.5 * mv; const pts = [[x, -17], [x + swg * 0.3, -9 - lf], [x + swg, -1 - lf]];
      stroke(g, pts, far ? 5 : 6, C('andstone', 0)); stroke(g, pts, far ? 3.6 : 4.6, C('andstone', far ? 2 : 4)); g.fillStyle = C('andstone', far ? 1 : 3); g.fillRect(pts[2][0] - 2, pts[2][1] - 1, 5, 2); };
    leg(-12, PI, 1); leg(10, 0, 1);
    // cuerpo de piedra tallada, con la grada escalonada (chakana) en el lomo
    g.save(); g.rotate(-w * 0.12 - ln * 0.12);
    g.beginPath(); g.moveTo(-18, -22); g.quadraticCurveTo(-14, -30, 0, -29); g.quadraticCurveTo(14, -30, 18, -24); g.lineTo(16, -14); g.quadraticCurveTo(0, -11, -16, -14); g.closePath();
    g.fillStyle = lin(g, 0, -30, 0, -12, [C('andstone', 5), C('andstone', 4), C('andstone', 2)]); g.fill(); g.strokeStyle = C('andstone', 0); g.lineWidth = 1; g.stroke();
    g.fillStyle = C('andstone', 1); g.fillRect(-10, -16, 18, 1); g.fillRect(-14, -20, 2, 4);
    for (let i = 0; i < 4; i++) { g.fillStyle = C('andstone', 6); g.fillRect(-8 + i * 3, -29 - (i < 2 ? i : 3 - i), 3, 1); }
    for (const [x, y] of [[-10, -22], [-3, -21], [4, -22]]) { g.fillStyle = C('turq', 2); g.fillRect(x, y, 4, 2); g.fillStyle = C('turq', 4); g.fillRect(x + 1, y, 2, 1); }
    // cabeza: hocico ancho, orejas redondas, fauces que se abren
    g.save(); g.translate(18, -26 - w * 2);
    g.fillStyle = lin(g, 0, -8, 0, 6, [C('andstone', 6), C('andstone', 3)]); g.beginPath(); g.moveTo(-6, 4); g.lineTo(-7, -5); g.quadraticCurveTo(0, -10, 7, -5); g.lineTo(10, -1); g.lineTo(9, 4); g.closePath(); g.fill(); g.strokeStyle = C('andstone', 0); g.stroke();
    g.fillStyle = C('andstone', 2); g.fillRect(-6, -9, 4, 4); g.fillStyle = C('andstone', 1); g.fillRect(-5, -8, 2, 2);
    const open = Math.max(w > 0.4 ? 1 : 0, ln > 0.3 ? 2 : 0); g.fillStyle = C('ink', 0); g.fillRect(4, 2, 6, 1 + open); if (open) { g.fillStyle = C('bone', 4); g.fillRect(5, 2, 1, 2); g.fillRect(8, 2, 1, 2); }
    g.fillStyle = C('turq', 3); g.fillRect(-2, -3, 3, 1); g.fillStyle = C('andstone', 1); g.fillRect(8, -2, 2, 1);
    g.restore();
    mark.eyes = [[19, -31 - w * 2]];
    g.restore();
    leg(-9, PI + 1, 0); leg(13, 1, 0);
    g.restore();
  }

  Beast.DEF.bronce = { draw: bronce, pal: () => Pal.set('skin2', 'weave', 'weave2', 'bone', 'ink', 'gold', 'leather', 'hair', 'wood', 'turq'), eye: [255, 214, 120], anims: {
    idle: { n: 4, f: t => ({ bob: Math.sin(t * TAU) * 0.7 }) },
    walk: { n: 6, f: t => ({ walk: t * TAU, move: 1, bob: -Math.abs(Math.sin(t * TAU)) * 1.4 }) },
    wind: { n: 3, f: t => ({ wind: 0.4 + t * 0.6, bob: -t }) },
    atk: { n: 3, f: t => ({ wind: Math.max(0, 1 - t * 2.5), slam: Math.min(1, t * 2.2), bob: 1 }) },
    hurt: { n: 1, f: () => ({ bob: 1, wind: -0.3 }) } } };
  Beast.DEF.puma = { draw: puma, pal: () => Pal.set('andstone', 'turq', 'bone', 'ink'), eye: [255, 200, 80], anims: {
    idle: { n: 4, f: t => ({ bob: Math.sin(t * TAU) * 0.6, walk: t * 0.5 }) },
    walk: { n: 6, f: t => ({ walk: t * TAU, move: 1, bob: -Math.abs(Math.sin(t * TAU * 2)) * 1.4 }) },
    wind: { n: 3, f: t => ({ wind: 0.4 + t * 0.6 }) },
    atk: { n: 2, f: t => ({ lunge: 1 - t * 0.4 }) },
    hurt: { n: 1, f: () => ({ wind: -0.4, bob: 1 }) } } };
})();
