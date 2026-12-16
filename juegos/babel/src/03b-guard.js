/* =========================================================================
   GUARDIÁN — lanza y escudo. Aguanta adelante.
   Niveles de equipo: 0 bronce y cresta roja · 1 del Lamassu (oro, lapislázuli,
   alas en el casco) · 2 mítico (metal de estrellas, cresta violeta que brilla).
   ========================================================================= */
(() => {
  const { limb, line, ell, lin, poly, key, runPose, rollPose, skeleton, smear, boot, bracer, cape, eyeAt, mixp } = Hero;
  const D = { hipY: -26, torso: 17, thigh: 13.5, shin: 13, upper: 9, fore: 8.5 };
  const MET = t => (t === 2 ? 'mythic' : t === 1 ? 'gold' : 'bronze');
  function draw(g, P, mark, M) {
    const S = skeleton(P, D), tc = M.tier('chest'), tw = M.tier('weapon');
    cape(g, S, P, M, { torso: D.torso });
    // brazo de atrás (lanza)
    limb(g, [S.shB, S.armB.j, S.armB.e], 3.4, M.c('skin', 2), M.c('skin', 3), M.c('skin', 0));
    const cl = M.dy('crimson'); limb(g, [S.shB, mixp(S.shB, S.armB.j, 0.6)], 4, M.c(cl, 1), M.c(cl, 2), M.c(cl, 0));
    M.at('weapon'); if (!P.tuck) [spear, trident, halberd, scythe][M.wt % 4](g, S.armB.e, P.spear != null ? P.spear : -1.15, tw, M);
    M.at(null); bracer(g, S.armB, 1, M, M.tier('hands'));
    // pierna de atrás
    limb(g, [S.hipB, S.legB.j, S.legB.e], 4.2, M.c('skin', 1), M.c('skin', 2), M.c('skin', 0)); boot(g, S.legB, 1, M, M.tier('feet'));
    // túnica, faldellín y coraza
    M.at('chest');
    g.save(); g.translate(S.hip[0], S.hip[1]); g.rotate(S.lean);
    const sk = P.skirt || 0;
    poly(g, [[-7, -2], [7, -2], [8.5 + sk, 11], [0, 12.5], [-8 + sk, 11]], lin(g, 0, -2, 0, 11, [M.c(cl, 3), M.c(cl, 2), M.c(cl, 1)]), M.c(cl, 0));
    g.fillStyle = M.c('gold', 4); g.fillRect(-7.5 + sk, 10, 15.5, 1);
    for (let i = -3; i <= 3; i++) { const x = i * 2.3, sw = Math.sin((P.wave || 0) * 0.5 + i) * 0.6 + sk;
      poly(g, [[x - 1.2, -2], [x + 1.2, -2], [x + 1.3 + sw, 7], [x - 1.1 + sw, 7]], i % 2 ? M.c('leather', 2) : M.c('leather', 3)); g.fillStyle = M.c(MET(tc), 4); g.fillRect(x - 1 + sw, 6, 2, 1); }
    const m = MET(tc);
    poly(g, [[-6.5, 0], [6.5, 0], [8, -8], [7.5, -D.torso + 1], [0, -D.torso - 2], [-6.5, -D.torso + 1.5], [-7.8, -8]], lin(g, -6, -D.torso, 7, 0, [M.c(m, 5), M.c(m, 3), M.c(m, 2), M.c(m, 1)]), M.c(m, 0));
    if (tc === 0) { for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const x = Math.round(-5 + k * 3.4 + (r % 2) * 1.7), y = Math.round(-14 + r * 3.2); g.fillStyle = M.c(m, 0); g.fillRect(x, y, 2, 1); g.fillStyle = M.c(m, 4); g.fillRect(x, y - 1, 1, 1); } }
    else if (tc === 1) { for (let r = 0; r < 3; r++) { g.fillStyle = M.c('gold', 1); g.fillRect(-6, -13 + r * 4, 13, 1); } ell(g, 1, -9, 3, 3, M.c('lapis', 2)); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; g.fillStyle = M.c('bone', 4); g.fillRect(Math.round(1 + Math.cos(a) * 2.2), Math.round(-9 + Math.sin(a) * 2.2), 1, 1); } }
    else { g.strokeStyle = M.c('violet', 3); g.lineWidth = 1; g.beginPath(); g.moveTo(-3, -14); g.lineTo(1, -10); g.lineTo(-2, -6); g.moveTo(3, -13); g.lineTo(5, -8); g.stroke(); mark.glow = [[Math.round(S.hip[0] + 1), Math.round(S.hip[1] - 10), [214, 180, 255]]]; }
    g.fillStyle = M.c(m, 6); g.beginPath(); g.ellipse(3.5, -D.torso + 5, 2.6, 2, 0, 0, TAU); g.fill();
    g.fillStyle = M.c('leather', 1); g.fillRect(-7, -3, 14, 3); g.fillStyle = M.c('gold', 4); g.fillRect(1, -3.5, 4, 4); g.fillStyle = M.c('gold', 6); g.fillRect(2, -3, 1, 1);
    g.restore(); M.at(null);
    // pierna de adelante
    limb(g, [S.hipF, S.legF.j, S.legF.e], 4.4, M.c('skin', 2), M.c('skin', 3), M.c('skin', 0)); boot(g, S.legF, 0, M, M.tier('feet'));
    M.at('head'); head(g, S, P, mark, M);
    // hombrera
    M.at('chest'); g.save(); g.translate(S.shF[0], S.shF[1]); g.rotate(S.lean + 0.2);
    g.fillStyle = lin(g, 0, -4, 0, 4, [M.c(m, 6), M.c(m, 4), M.c(m, 1)]); g.beginPath(); g.ellipse(0, 0.5, 5.2, 4, 0, PI * 0.95, PI * 2.05); g.closePath(); g.fill(); g.strokeStyle = M.c(m, 0); g.lineWidth = 1; g.stroke();
    if (tc === 1) { g.fillStyle = M.c('gold', 6); poly(g, [[-1, -3], [7, -7], [3, -2]], M.c('gold', 5)); }
    g.restore(); M.at(null);
    // brazo de adelante + escudo
    limb(g, [S.shF, S.armF.j, S.armF.e], 3.4, M.c('skin', 3), M.c('skin', 4), M.c('skin', 1));
    limb(g, [S.shF, mixp(S.shF, S.armF.j, 0.6)], 4.2, M.c(cl, 2), M.c(cl, 3), M.c(cl, 0));
    bracer(g, S.armF, 0, M, M.tier('hands'));
    M.at('weapon'); if (!P.tuck) shield(g, S.armF.e, P.shieldOut || 0, S.lean, tw, M); else shield(g, Hero.add(S.hip, [6, -6]), 0, 0.6, tw, M); M.at(null);
    ell(g, S.shF[0] - 1, S.shF[1] - 1.5, 1.8, 1.8, M.c('gold', 5));
    if (P.smear) smear(g, P.smear.k === 'thrust' ? S.armB.e : S.armB.e, Object.assign({ a: P.spear }, P.smear));
  }
  function head(g, S, P, mark, M) {
    const [hx, hy] = S.head, t = M.tier('head'), m = MET(t);
    line(g, [[S.neck[0], S.neck[1] + 1], [hx - 0.5, hy + 3]], 4, M.c('skin', 1));
    ell(g, hx + 0.8, hy + 0.5, 6, 6.4, M.c('skin', 3)); ell(g, hx + 2.8, hy + 3, 3.2, 2.6, M.c('skin', 2)); g.fillStyle = M.c('skin', 4); g.fillRect(Math.round(hx + 5), Math.round(hy + 1), 1, 1);
    poly(g, [[hx - 6.5, hy + 3], [hx - 7.6, hy - 6], [hx - 3, hy - 8.6], [hx + 3.5, hy - 8.4], [hx + 7.2, hy - 4.5], [hx + 7.2, hy - 1.5], [hx + 4.2, hy - 1.6], [hx + 3.6, hy + 4.5], [hx + 0.6, hy + 5.4], [hx - 0.4, hy - 0.5], [hx - 3, hy + 6], [hx - 6.8, hy + 5]],
      lin(g, hx - 6, hy - 8, hx + 4, hy + 5, [M.c(m, 6), M.c(m, 4), M.c(m, 2), M.c(m, 1)]), M.c(m, 0));
    g.fillStyle = M.c(m, 6); g.fillRect(Math.round(hx - 3), Math.round(hy - 7), 4, 1);
    g.strokeStyle = t === 1 ? M.c('lapis', 2) : M.c(m, 1); g.lineWidth = t === 1 ? 1.6 : 1; g.beginPath(); g.moveTo(hx - 6.6, hy - 1); g.quadraticCurveTo(hx + 1, hy - 3, hx + 7, hy - 1.8); g.stroke();
    // cresta
    const cw = Math.sin(P.wave || 0) * 0.8 + (P.cape || 0) * 0.3, cc = t === 2 ? 'violet' : t === 1 ? 'bone' : M.dy('red'); // (el penacho de crin también se tiñe)
    if (!(t === 1 && M.gear && M.gear.look && M.gear.look.head)) {
    poly(g, [[hx + 5, hy - 7.5], [hx + 2, hy - 15], [hx - 6 - cw, hy - 13 + cw * 0.5], [hx - 11 - cw * 1.5, hy - 9], [hx - 11 - cw * 2, hy - 2], [hx - 8, hy - 8], [hx - 4, hy - 8.2]],
      lin(g, hx, hy - 15, hx - 6, hy - 4, [M.c(cc, 4), M.c(cc, 3), M.c(cc, 1)]));
    g.strokeStyle = M.c(cc, 4); g.lineWidth = 1; g.beginPath(); g.moveTo(hx + 3, hy - 10.5); g.quadraticCurveTo(hx - 2, hy - 13.5, hx - 7, hy - 11.5); g.stroke(); }
    const propio = t === 1 && M.gear && M.gear.look && M.gear.look.head; // (el casco de otro mundo trae su propia forma: sin alas ni penacho)
    if (t === 1 && !propio) { for (const s of [0, 1]) poly(g, [[hx - 5, hy - 4 + s], [hx - 13, hy - 10 + s * 3], [hx - 11, hy - 5 + s * 2], [hx - 14, hy - 4 + s * 3], [hx - 7, hy - 1 + s]], M.c('gold', 5 - s), M.c('gold', 1)); }
    if (t === 2) { mark.glow = (mark.glow || []).concat([[Math.round(hx - 3), Math.round(hy - 12), [240, 220, 255]], [Math.round(hx - 7), Math.round(hy - 10), [214, 180, 255]]]); }
    eyeAt(mark, hx + 2.6, hy + 0.2);
  }
  function spear(g, h, ang, t, M) {
    const L1 = 34, L0 = 13, cx = Math.cos(ang), sy = Math.sin(ang), a = [h[0] - cx * L0, h[1] - sy * L0], b = [h[0] + cx * L1, h[1] + sy * L1];
    const shaft = t === 2 ? 'mythic' : 'wood';
    line(g, [a, b], 2.8, M.c(shaft, 0)); line(g, [a, b], 1.6, M.c(shaft, t === 2 ? 3 : 2)); line(g, [a, b], 0.7, M.c(shaft, 4), [-0.4, -0.6]);
    if (t >= 1) for (let k = 0.3; k < 0.95; k += 0.22) { const p = mixp(a, b, k); g.fillStyle = M.c(t === 2 ? 'violet' : 'lapis', 3); g.fillRect(Math.round(p[0]) - 1, Math.round(p[1]) - 1, 2, 2); }
    g.save(); g.translate(b[0], b[1]); g.rotate(ang);
    const tip = t === 2 ? 'violet' : 'gold';
    poly(g, [[-1, -2.6], [5, -3.4], [11, 0], [5, 3.4], [-1, 2.6]], lin(g, 0, -3, 0, 3, [M.c(tip, 4), M.c(tip, 3), M.c(tip, 1)]));
    g.fillStyle = M.c(tip, 4); g.fillRect(1, -1, 7, 1);
    if (t === 1) { poly(g, [[-1, -2], [-6, -7], [-2, -2.5]], M.c('gold', 5)); poly(g, [[-1, 2], [-6, 7], [-2, 2.5]], M.c('gold', 4)); }
    g.fillStyle = M.c('gold', 2); g.fillRect(-2.5, -1.6, 2.5, 3.2); g.fillStyle = M.c(t === 2 ? 'violet' : 'red', 3); g.fillRect(-4, -1.2, 1.5, 2.4);
    g.restore();
    g.fillStyle = M.c(t === 2 ? 'mythic' : 'bronze', 2); g.beginPath(); g.arc(a[0], a[1], 1.4, 0, TAU); g.fill();
  }
  // el asta de las armas largas (madera, o metal de estrellas si es mítica)
  function shaft(g, a, b, t, M) {
    const sh = t === 2 ? 'mythic' : 'wood';
    line(g, [a, b], 2.8, M.c(sh, 0)); line(g, [a, b], 1.6, M.c(sh, t === 2 ? 3 : 2)); line(g, [a, b], 0.7, M.c(sh, 4), [-0.4, -0.6]);
    g.fillStyle = M.c(t === 2 ? 'mythic' : 'bronze', 2); g.beginPath(); g.arc(a[0], a[1], 1.4, 0, TAU); g.fill();
  }
  const ends = (h, ang, L1, L0) => { const cx = Math.cos(ang), sy = Math.sin(ang); return [[h[0] - cx * L0, h[1] - sy * L0], [h[0] + cx * L1, h[1] + sy * L1]]; };
  // tridente: tres puntas de bronce con púas, travesaño y borla
  function trident(g, h, ang, t, M) {
    const [a, b] = ends(h, ang, 32, 13), met = t === 2 ? 'violet' : t === 1 ? 'gold' : 'bronze'; shaft(g, a, b, t, M);
    g.save(); g.translate(b[0], b[1]); g.rotate(ang);
    g.fillStyle = M.c(met, 1); g.fillRect(-1, -5.5, 3, 11); g.fillStyle = M.c(met, 4); g.fillRect(-1, -5.5, 1, 11);
    for (const [y, L] of [[-5, 9], [0, 13], [5, 9]]) { poly(g, [[1, y - 1], [L - 2, y - 1], [L + 1, y], [L - 2, y + 1], [1, y + 1]], lin(g, 0, y - 1, 0, y + 1, [M.c(met, 5), M.c(met, 2)]));
      poly(g, [[L - 3, y - 1], [L - 5, y + (y < 0 ? -3 : y > 0 ? 3 : -2.5)], [L - 6, y - 0.5]], M.c(met, 3)); }
    g.fillStyle = M.c(met, 6); g.fillRect(3, -1, 8, 1);
    g.fillStyle = M.c(t === 2 ? 'violet' : 'red', 3); g.fillRect(-4, -1.3, 2.5, 2.6); g.fillStyle = M.c(t === 2 ? 'violet' : 'red', 2); g.fillRect(-5, 1, 2, 3);
    g.restore();
  }
  // alabarda: hoja de hacha en media luna, punta y gancho atrás
  function halberd(g, h, ang, t, M) {
    const [a, b] = ends(h, ang, 36, 14), met = t === 2 ? 'violet' : t === 1 ? 'gold' : 'steel'; shaft(g, a, b, t, M);
    g.save(); g.translate(b[0], b[1]); g.rotate(ang);
    poly(g, [[-1, -2], [7, -1.4], [12, 0], [7, 1.4], [-1, 2]], lin(g, 0, -2, 0, 2, [M.c(met, 5), M.c(met, 2)]));
    // la hoja: ancha, recta del lado del asta y con el filo curvo afuera
    poly(g, [[-8, -1.6], [-10, -6], [-11.5, -12], [-6, -13.6], [0, -13.4], [3, -12], [1.5, -6], [1, -1.6]], lin(g, 0, -14, 0, -1, [M.c(met, 5), M.c(met, 3), M.c(met, 2)]), M.c(met, 0));
    g.fillStyle = M.c(met, 1); g.fillRect(-7, -4, 7, 2); g.fillStyle = M.c(met, 6); g.beginPath(); g.moveTo(-11, -11.8); g.lineTo(-6, -13.2); g.lineTo(2.4, -11.8); g.lineTo(2.4, -11); g.lineTo(-6, -12.3); g.lineTo(-10.6, -11); g.closePath(); g.fill();
    poly(g, [[-3, 1.5], [-6, 6], [-2.5, 4], [0, 1.5]], M.c(met, 2));
    g.fillStyle = M.c(t === 1 ? 'lapis' : 'gold', 4); g.fillRect(-2, -3, 3, 6); if (t >= 1) { g.fillStyle = M.c(t === 2 ? 'violet' : 'lapis', 3); g.fillRect(-4, -8, 2, 2); }
    g.restore();
  }
  // guadaña: hoja larga y curva al costado de la punta, con su anilla
  function scythe(g, h, ang, t, M) {
    const [a, b] = ends(h, ang, 34, 12), met = t === 2 ? 'violet' : t === 1 ? 'gold' : 'steel'; shaft(g, a, b, t, M);
    g.save(); g.translate(b[0], b[1]); g.rotate(ang);
    poly(g, [[0, -2], [0, 2.5], [-4, 8], [-10, 14], [-17, 17], [-11, 12.5], [-5.5, 6], [-2.4, 1.5]], lin(g, 0, 0, -16, 16, [M.c(met, 5), M.c(met, 3), M.c(met, 1)]), M.c(met, 0));
    g.strokeStyle = M.c(met, 6); g.lineWidth = 1; g.beginPath(); g.moveTo(0.4, 2.4); g.quadraticCurveTo(-4, 9.5, -15.5, 16.4); g.stroke();
    g.fillStyle = M.c(t === 1 ? 'lapis' : t === 2 ? 'violet' : 'bronze', 3); g.fillRect(-2, -2.5, 4, 5); g.fillStyle = M.c('gold', 5); g.fillRect(-1, -2.5, 1, 5);
    g.restore();
  }
  function shield(g, h, out, lean, t, M) {
    const x = h[0] + 2 + out * 3, y = h[1] - 2, face = t === 2 ? 'star' : t === 1 ? 'gold' : 'lapis', rim = t === 2 ? 'mythic' : 'gold';
    g.save(); g.translate(x, y); g.rotate(lean * 0.4);
    ell(g, 1.2, 1, 7.8, 10.8, M.c(face, 0));
    g.fillStyle = lin(g, -6, -9, 6, 9, [M.c(face, 4), M.c(face, 3), M.c(face, 2), M.c(face, 1)]); g.beginPath(); g.ellipse(0, 0, 7.2, 10.2, 0, 0, TAU); g.fill();
    g.strokeStyle = M.c(rim, 4); g.lineWidth = 1.8; g.stroke(); g.strokeStyle = M.c(rim, 6); g.lineWidth = 1; g.beginPath(); g.ellipse(0, 0, 7.2, 10.2, 0, PI * 1.05, PI * 1.6); g.stroke();
    if (t === 0) { for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; ell(g, Math.cos(a) * 2.6, Math.sin(a) * 3.4, 1.1, 1.1, M.c('bone', 3)); } ell(g, 0, 0, 1.9, 2.2, M.c('gold', 5)); }
    else if (t === 1) { poly(g, [[-4, 3], [-3, -2], [0, -4], [3, -3], [4, 1], [2, 4], [-2, 4]], M.c('gold', 2)); ell(g, 1.5, -2, 2.4, 2.4, M.c('gold', 1)); g.fillStyle = M.c('lapis', 3); g.fillRect(-1, 4, 2, 2); }
    else { g.fillStyle = '#ffffff'; for (const [sx, sy] of [[-3, -5], [2, -2], [-1, 3], [3, 5], [-4, 1]]) g.fillRect(sx, sy, 1, 1); ell(g, 0, 0, 2, 2.4, M.c('violet', 3)); }
    g.restore();
  }
  const base = { lean: 0.04, fF: [4, 0], fB: [-5, 0], hB: [2, -27], hF: [7, -30], spear: -1.1, cape: 0.5, wave: 0 };
  Hero.OF.guard = { name: 'Guardián', pal: ['crimson', 'bronze', 'red', 'wood'], draw, anims: {
    idle: { n: 6, f: t => { const s = Math.sin(t * TAU); return Object.assign({}, base, { bob: s * 0.7, hB: [2, -27 + s * 0.6], hF: [7, -30 + s * 0.5], spear: -1.18, wave: t * TAU }); } },
    run: { n: 8, f: t => { const r = runPose(t); return Object.assign(r, { hB: [4 - r.swing * 4, -27 + r.bob], hF: [9 + r.swing * 2, -30 + r.bob], spear: -0.55, skirt: -1 }); } },
    roll: { n: 5, f: t => Object.assign(rollPose(t), { spear: 0.2 }) },
    a1: { n: 5, f: t => key([
      Object.assign({ t: 0, bob: 0 }, base),
      { t: 0.22, bob: 0.8, lean: -0.14, fF: [5, 0], fB: [-8, 0], hB: [-9, -28], hF: [8, -31], spear: -0.12, cape: 1, wave: 1 },
      { t: 0.42, bob: 1.4, lean: 0.34, fF: [12, 0], fB: [-8, 0], hB: [17, -30], hF: [5, -28], spear: -0.05, cape: 3.5, wave: 2, smear: { k: 'thrust', len: 52 } },
      { t: 0.68, bob: 1, lean: 0.28, fF: [12, 0], fB: [-8, 0], hB: [15, -30], hF: [5, -28], spear: -0.05, cape: 2.5, wave: 3 },
      { t: 1, bob: 0, lean: 0.06, fF: [5, 0], fB: [-5, 0], hB: [3, -27], hF: [7, -30], spear: -0.9, cape: 0.8, wave: 4 }], t) },
    a2: { n: 5, f: t => key([
      Object.assign({ t: 0, bob: 0 }, base),
      { t: 0.25, bob: 0.4, lean: -0.18, fF: [4, 0], fB: [-6, 0], hB: [-6, -39], hF: [9, -31], spear: -2.5, cape: 1, wave: 1 },
      { t: 0.48, bob: 1.8, lean: 0.3, fF: [11, 0], fB: [-6, 0], hB: [13, -24], hF: [3, -28], spear: 0.45, cape: 3.5, wave: 2, smear: { k: 'arc', a0: -2.4, a1: 0.5, r0: 18, r1: 46 } },
      { t: 0.72, bob: 1.4, lean: 0.24, fF: [10, 0], fB: [-6, 0], hB: [10, -22], hF: [3, -28], spear: 0.6, cape: 2.5, wave: 3 },
      { t: 1, bob: 0, lean: 0.06, fF: [5, 0], fB: [-5, 0], hB: [3, -27], hF: [7, -30], spear: -0.9, cape: 0.8, wave: 4 }], t) },
    a3: { n: 6, f: t => key([
      Object.assign({ t: 0, bob: 0 }, base),
      { t: 0.16, bob: 4, lean: -0.05, fF: [5, 0], fB: [-6, 0], hB: [0, -26], hF: [7, -28], spear: -1.3, cape: 0.5, wave: 1 },
      { t: 0.36, hipY: -34, bob: -2, lean: -0.22, fF: [6, -7], fB: [-5, -5], hB: [-3, -52], hF: [8, -41], spear: -1.75, cape: 2, wave: 2 },
      { t: 0.54, hipY: -24, bob: 4, lean: 0.44, fF: [13, 0], fB: [-8, 0], hB: [19, -18], hF: [6, -24], spear: 0.5, cape: 4.5, wave: 3, smear: { k: 'arc', a0: -1.9, a1: 0.55, r0: 18, r1: 50 } },
      { t: 0.78, hipY: -24, bob: 4, lean: 0.4, fF: [13, 0], fB: [-8, 0], hB: [18, -17], hF: [6, -24], spear: 0.55, cape: 3, wave: 4 },
      { t: 1, hipY: -26, bob: 0, lean: 0.06, fF: [5, 0], fB: [-5, 0], hB: [3, -27], hF: [7, -30], spear: -0.9, cape: 0.8, wave: 5 }], t) },
    block: { n: 2, f: t => ({ bob: 2.5, lean: 0.12, fF: [9, 0], fB: [-8, 0], hB: [-2, -24], hF: [12, -30], spear: -1.35, shieldOut: 1.5, cape: 1 + t, wave: t * 3 }) },
    hurt: { n: 2, f: t => ({ bob: 1, lean: -0.32 + t * 0.1, tilt: -0.3, fF: [5, 0], fB: [-6, 0], hB: [-4, -27], hF: [4, -32], spear: -1.5, cape: 1.5, wave: t * 2 }) }
  } };
})();
