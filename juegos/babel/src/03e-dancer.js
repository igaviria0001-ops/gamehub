/* =========================================================================
   DANZANTE — dos espadas curvas, combos rápidos, torbellino. Veloz, cuerpo
   a cuerpo.
   Niveles: 0 cinta, top corto y pantalón suelto · 1 del Lamassu (joya de
   frente con lapislázuli, espadas de oro) · 2 mítico (diadema de plata de
   estrellas y espadas de cristal violeta).
   ========================================================================= */
(() => {
  const { limb, line, ell, lin, poly, key, runPose, rollPose, skeleton, smear, boot, cape, eyeAt, mixp, rot } = Hero;
  const D = { hipY: -25, torso: 15.5, thigh: 13, shin: 13, upper: 8.5, fore: 8 };
  const BL = t => (t === 2 ? 'violet' : t === 1 ? 'gold' : 'steel');
  function blade(g, h, ang, t, M, mark) {
    const m = BL(t), c = Math.cos(ang), s = Math.sin(ang);
    line(g, [[h[0] - c * 3, h[1] - s * 3], [h[0] + c * 1.5, h[1] + s * 1.5]], 2.2, M.c(t === 2 ? 'mythic' : 'gold', 2));
    g.save(); g.translate(h[0], h[1]); g.rotate(ang);
    poly(g, [[1.5, -1.6], [8, -2.6], [15, -1.6], [19, 1.4], [14, 0.6], [8, 0.9], [1.5, 1.2]], lin(g, 0, -3, 0, 2, [M.c(m, 5), M.c(m, 3), M.c(m, 1)]), M.c(m, 0));
    g.fillStyle = M.c(m, 5); g.fillRect(4, -2, 9, 1);
    g.fillStyle = M.c(t === 1 ? 'lapis' : 'gold', 4); g.fillRect(0, -2.5, 1.6, 5);
    g.restore();
    if (t === 2 && mark) mark.glow = (mark.glow || []).concat([[Math.round(h[0] + c * 16), Math.round(h[1] + s * 16), [240, 220, 255]]]);
  }
  // chakram: aro de filo con empuñadura de cuero (se lleva uno en cada mano)
  function chakram(g, h, ang, t, M, mark) {
    const m = BL(t), c = Math.cos(ang), s = Math.sin(ang), x = h[0] + c * 4, y = h[1] + s * 4;
    ell(g, x, y, 6.2, 5.6, M.c(m, 0)); ell(g, x, y, 5.6, 5, M.c(m, 3)); ell(g, x, y, 3.4, 3, M.c(t === 2 ? 'star' : 'skin', 1));
    g.strokeStyle = M.c(m, 5); g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, 4.8, 4.3, 0, PI * 1.05, PI * 1.7); g.stroke();
    g.fillStyle = M.c('leather', 2); g.fillRect(Math.round(h[0] - 1), Math.round(h[1] - 1.5), 3, 3); g.fillStyle = M.c(t === 1 ? 'lapis' : 'gold', 4); g.fillRect(Math.round(x + 3.5), Math.round(y - 1), 2, 2);
    if (t === 2 && mark) mark.glow = (mark.glow || []).concat([[Math.round(x - 4), Math.round(y - 2), [240, 220, 255]]]);
  }
  // abanico de guerra: varillas de acero y tela de seda abierta en media luna
  function fan(g, h, ang, t, M, mark) {
    const m = BL(t), silk = t === 2 ? 'mythic' : t === 1 ? 'jade' : 'crimson', R = 11, a0 = ang - 1.0, a1 = ang + 0.7;
    g.beginPath(); g.moveTo(h[0], h[1]); for (let k = 0; k <= 8; k++) { const a = lerp(a0, a1, k / 8); g.lineTo(h[0] + Math.cos(a) * R, h[1] + Math.sin(a) * R); } g.closePath();
    g.fillStyle = lin(g, h[0], h[1] - R, h[0], h[1] + R, [M.c(silk, 4), M.c(silk, 2)]); g.fill(); g.strokeStyle = M.c(silk, 0); g.lineWidth = 0.8; g.stroke();
    for (let k = 0; k <= 4; k++) { const a = lerp(a0, a1, k / 4); line(g, [h, [h[0] + Math.cos(a) * (R + 1), h[1] + Math.sin(a) * (R + 1)]], 0.8, M.c(m, k % 2 ? 2 : 4)); }
    g.strokeStyle = M.c(t === 2 ? 'violet' : 'gold', 4); g.lineWidth = 1; g.beginPath(); for (let k = 0; k <= 8; k++) { const a = lerp(a0, a1, k / 8); const p = [h[0] + Math.cos(a) * (R - 2), h[1] + Math.sin(a) * (R - 2)]; k ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.stroke();
    void mark;
  }
  // urumi: la espada látigo, hoja larga y flexible que ondula
  function urumi(g, h, ang, t, M, mark) {
    const m = BL(t), L = 30, pts = [];
    for (let k = 0; k <= 10; k++) { const u = k / 10, a = ang + Math.sin(u * 4 + ang * 3) * 0.12 * u + u * 0.35; pts.push([h[0] + Math.cos(a) * L * u, h[1] + Math.sin(a) * L * u]); }
    line(g, pts, 2, M.c(m, 0)); line(g, pts, 1.1, M.c(m, 4)); line(g, pts.slice(0, 6), 0.6, M.c(m, 6), [-0.3, -0.4]);
    line(g, [[h[0] - Math.cos(ang) * 3, h[1] - Math.sin(ang) * 3], h], 2.4, M.c(t === 2 ? 'mythic' : 'gold', 2)); g.fillStyle = M.c(t === 1 ? 'lapis' : 'gold', 4); g.fillRect(Math.round(h[0]) - 1, Math.round(h[1]) - 2, 2, 4);
    if (t === 2 && mark) { const e = pts[pts.length - 1]; mark.glow = (mark.glow || []).concat([[Math.round(e[0]), Math.round(e[1]), [240, 220, 255]]]); }
  }
  function draw(g, P, mark, M) {
    const S = skeleton(P, D), tc = M.tier('chest'), tw = M.tier('weapon');
    // pañuelo largo que vuela (la «capa» de la Danzante)
    cape(g, S, P, M, { torso: D.torso, len: -4 });
    // coleta alta
    const [hx, hy] = S.head, pw = (P.cape || 0) * 0.8 + Math.sin(P.wave || 0);
    line(g, [[hx - 3, hy - 7], [hx - 9 - pw, hy - 6], [hx - 13 - pw * 1.5, hy - 1], [hx - 14 - pw * 2, hy + 5]], 3.2, M.c('hair', 1)); line(g, [[hx - 3, hy - 7], [hx - 9 - pw, hy - 6], [hx - 13 - pw * 1.5, hy - 1]], 1, M.c('hair', 3), [-0.5, -0.8]);
    // brazo de atrás con su espada
    limb(g, [S.shB, S.armB.j, S.armB.e], 3, M.c('skin', 2), M.c('skin', 3), M.c('skin', 0));
    g.fillStyle = M.c('gold', 4); const bb = mixp(S.armB.j, S.armB.e, 0.7); g.fillRect(Math.round(bb[0]) - 1, Math.round(bb[1]) - 1, 3, 2);
    if (!P.tuck && M.wt % 4 !== 3) [blade, chakram, fan, blade][M.wt % 4](g, S.armB.e, P.bB != null ? P.bB : -0.6, tw, M, null, 1);
    // pierna de atrás (pantalón suelto)
    const pant = tc === 2 ? 'star' : M.dy('linen', 'L');
    limb(g, [S.hipB, S.legB.j, S.legB.e], 5.2, M.c(pant, tc === 2 ? 1 : 1), M.c(pant, 2), M.c(pant, 0)); boot(g, S.legB, 1, M, M.tier('feet'));
    // torso: top corto, vientre, faja
    M.at('chest'); g.save(); g.translate(S.hip[0], S.hip[1]); g.rotate(S.lean);
    const top = tc === 2 ? 'mythic' : tc === 1 ? 'jade' : M.dy('crimson');
    poly(g, [[-5.5, -1], [5.5, -1], [5.8, -7], [-5.6, -7]], lin(g, 0, -7, 0, -1, [M.c('skin', 3), M.c('skin', 2)]));
    g.fillStyle = M.c('skin', 1); g.fillRect(0, -5, 1, 2);
    poly(g, [[-5.8, -7], [6, -7], [6.6, -D.torso + 1], [0, -D.torso - 1.5], [-5.5, -D.torso + 1]], lin(g, -5, -D.torso, 6, -7, [M.c(top, 4), M.c(top, 3), M.c(top, 1)]), M.c(top, 0));
    g.fillStyle = M.c(tc === 2 ? 'violet' : 'gold', 4); g.fillRect(-5.6, -7.6, 12, 1); for (let x = -4; x < 6; x += 3) g.fillRect(x, -6.6, 1, 1);
    poly(g, [[-6.5, -1.5], [6.5, -1.5], [7, 2], [-7, 2]], M.c('cape', 3), M.c('cape', 1));
    poly(g, [[-6, 1], [-9 - (P.cape || 0) * 0.8, 9], [-6.5 - (P.cape || 0) * 0.6, 10], [-4, 2]], M.c('cape', 2));
    g.restore();
    limb(g, [S.hipF, S.legF.j, S.legF.e], 5.4, M.c(pant, 2), M.c(pant, 3), M.c(pant, 0)); boot(g, S.legF, 0, M, M.tier('feet'));
    M.at('head');
    // cabeza
    line(g, [[S.neck[0], S.neck[1] + 1], [hx - 0.5, hy + 3]], 3.4, M.c('skin', 2));
    ell(g, hx + 1.2, hy + 0.4, 5.4, 6, M.c('skin', 3)); ell(g, hx + 3, hy + 2.8, 2.6, 2.2, M.c('skin', 2)); g.fillStyle = M.c('skin', 4); g.fillRect(Math.round(hx + 5), Math.round(hy + 0.6), 1, 1);
    poly(g, [[hx - 5, hy + 3], [hx - 6, hy - 4], [hx - 2, hy - 7.6], [hx + 4, hy - 7], [hx + 6.6, hy - 3], [hx + 3, hy - 4], [hx - 1, hy - 3.4], [hx - 2, hy + 2]], lin(g, hx, hy - 8, hx, hy + 2, [M.c('hair', 3), M.c('hair', 1)]));
    const th = M.tier('head');
    if (th === 0) { line(g, [[hx - 5.5, hy - 4], [hx + 6, hy - 4.6]], 1.6, M.c('cape', 3)); line(g, [[hx - 5.5, hy - 4], [hx - 9 - pw, hy - 1]], 1.4, M.c('cape', 2)); }
    else { line(g, [[hx - 5.5, hy - 4.6], [hx + 6, hy - 5]], 1.2, M.c(th === 2 ? 'mythic' : 'gold', 4)); ell(g, hx + 3.5, hy - 4.4, 1.4, 1.6, M.c(th === 2 ? 'violet' : 'lapis', 3)); if (th === 2) mark.glow = (mark.glow || []).concat([[Math.round(hx + 3), Math.round(hy - 5), [240, 220, 255]]]); }
    g.fillStyle = M.c('gold', 5); g.fillRect(Math.round(hx - 3), Math.round(hy - 7), 2, 2);
    eyeAt(mark, hx + 3, hy + 0.2); M.at(null);
    // brazo de adelante con su espada
    limb(g, [S.shF, S.armF.j, S.armF.e], 3, M.c('skin', 3), M.c('skin', 4), M.c('skin', 1));
    g.fillStyle = M.c('gold', 5); const bf = mixp(S.armF.j, S.armF.e, 0.7); g.fillRect(Math.round(bf[0]) - 1, Math.round(bf[1]) - 1, 3, 2);
    if (!P.tuck) [blade, chakram, fan, urumi][M.wt % 4](g, S.armF.e, P.bF != null ? P.bF : -0.3, tw, M, mark, 0);
    if (P.smear) smear(g, P.smear.at === 'b' ? S.armB.e : P.smear.at === 'hip' ? Hero.add(S.hip, [0, -8]) : S.armF.e, Object.assign({ col: tw === 2 ? [225, 200, 255] : [255, 238, 200] }, P.smear));
  }
  const base = { lean: 0.08, fF: [5, 0], fB: [-5, 0], hB: [-4, -20], hF: [8, -22], bB: -0.4, bF: 0.2, cape: 0.8 };
  Hero.OF.dancer = { name: 'Danzante', pal: ['skin', 'hair', 'linen', 'crimson', 'jade', 'steel'], draw, anims: {
    idle: { n: 6, f: t => { const s = Math.sin(t * TAU); return Object.assign({}, base, { bob: s * 1.1 + 0.6, hB: [-4, -20 + s], hF: [8, -22 + s], wave: t * TAU }); } },
    run: { n: 8, f: t => { const r = runPose(t, { lean: 0.32, stride: 9, lift: 5 }); return Object.assign(r, { hB: [-2 - r.swing * 5, -22 + r.bob], hF: [8 + r.swing * 4, -23 + r.bob], bB: -1.6, bF: -1.3, cape: 6 }); } },
    roll: { n: 5, f: t => rollPose(t) },
    a1: { n: 4, f: t => key([
      Object.assign({ t: 0, bob: 0, wave: 0 }, base),
      { t: 0.25, bob: 0.6, lean: -0.1, fF: [5, 0], fB: [-6, 0], hB: [-4, -20], hF: [2, -36], bF: -2, cape: 1, wave: 1 },
      { t: 0.5, bob: 1.6, lean: 0.36, fF: [11, 0], fB: [-7, 0], hB: [-4, -22], hF: [16, -22], bF: 0.6, cape: 3.5, wave: 2, smear: { k: 'arc', a0: -2.2, a1: 0.8, r0: 10, r1: 26 } },
      { t: 1, bob: 0.6, lean: 0.12, fF: [7, 0], fB: [-6, 0], hB: [-4, -20], hF: [8, -22], cape: 1, wave: 3 }], t) },
    a2: { n: 4, f: t => key([
      Object.assign({ t: 0, bob: 0, wave: 0 }, base),
      { t: 0.25, bob: 0.4, lean: 0.05, fF: [6, 0], fB: [-5, 0], hB: [-8, -34], hF: [6, -20], bB: -2.4, cape: 1, wave: 1 },
      { t: 0.5, bob: 1.8, lean: 0.38, fF: [12, 0], fB: [-6, 0], hB: [14, -18], hF: [4, -24], bB: 0.9, cape: 3.5, wave: 2, smear: { k: 'arc', at: 'b', a0: -2.6, a1: 0.9, r0: 10, r1: 26 } },
      { t: 1, bob: 0.6, lean: 0.12, fF: [7, 0], fB: [-6, 0], hB: [-4, -20], hF: [8, -22], cape: 1, wave: 3 }], t) },
    a3: { n: 6, f: t => { const p = t; const sp = Math.min(1, p * 1.4);
      const P = key([
        Object.assign({ t: 0, bob: 0, wave: 0 }, base),
        { t: 0.2, bob: 3, lean: 0.1, fF: [6, 0], fB: [-6, 0], hB: [-10, -18], hF: [12, -18], bB: PI, bF: 0, cape: 1, wave: 1 },
        { t: 0.55, hipY: -33, bob: -2, lean: 0.2, fF: [6, -6], fB: [-4, -4], hB: [-14, -28], hF: [16, -28], bB: PI, bF: 0, cape: 4, wave: 2, smear: { k: 'arc', at: 'hip', a0: -1, a1: TAU * 0.7, r0: 25, r1: 30 } },
        { t: 0.8, hipY: -24, bob: 3, lean: 0.3, fF: [11, 0], fB: [-8, 0], hB: [-12, -16], hF: [16, -18], bB: PI - 0.4, bF: 0.4, cape: 3, wave: 3 },
        { t: 1, bob: 0.6, lean: 0.12, fF: [7, 0], fB: [-6, 0], hB: [-4, -20], hF: [8, -22], cape: 1, wave: 4 }], t); void sp; return P; } },
    whirl: { n: 4, f: t => { const s = t * TAU, k = Math.cos(s); return { bob: -1, lean: 0.1, fF: [6, 0], fB: [-6, 0], hB: [-14 * k, -26], hF: [14 * k, -26], bB: k > 0 ? PI : 0, bF: k > 0 ? 0 : PI, cape: 5, wave: s * 2, smear: { k: 'arc', at: 'hip', a0: s, a1: s + PI * 1.3, r0: 26, r1: 31 } }; } },
    hurt: { n: 2, f: t => ({ bob: 1, lean: -0.34 + t * 0.1, tilt: -0.3, fF: [5, 0], fB: [-5, 0], hB: [-6, -24], hF: [4, -28], bB: -1, bF: -0.8, cape: 1.5, wave: t * 2 }) }
  } };
})();
