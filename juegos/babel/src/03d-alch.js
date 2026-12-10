/* =========================================================================
   ALQUIMISTA — frascos que caen en arco y dejan charcos; caldero que cura.
   Controla el suelo.
   Niveles: 0 abrigo de viaje, gafas de bronce y turbante · 1 del Lamassu
   (diadema y lentes de lapislázuli, delantal de jade) · 2 mítico (capucha
   de estrellas, lentes y frascos violeta que brillan).
   ========================================================================= */
(() => {
  const { limb, line, ell, lin, poly, key, runPose, rollPose, skeleton, smear, boot, bracer, cape, eyeAt, mixp } = Hero;
  const D = { hipY: -25, torso: 16.5, thigh: 13, shin: 12.5, upper: 8.5, fore: 8 };
  const LIQ = t => (t === 2 ? 'violet' : t === 1 ? 'lapis' : 'jade');
  function flask(g, x, y, t, M, mark, s = 1) {
    const liq = LIQ(t);
    ell(g, x, y + 1.5 * s, 3.4 * s, 3.6 * s, M.c(t === 1 ? 'gold' : 'linen', t === 1 ? 2 : 1));
    ell(g, x, y + 1.5 * s, 2.8 * s, 3 * s, M.c(liq, 3)); g.fillStyle = M.c(liq, 4); g.fillRect(Math.round(x - 1), Math.round(y + 0.5 * s), 1, 2);
    g.fillStyle = M.c('linen', 3); g.fillRect(Math.round(x - 1), Math.round(y - 3.5 * s), 2, 2.5 * s); g.fillStyle = M.c('wood', 2); g.fillRect(Math.round(x - 1), Math.round(y - 4.5 * s), 2, 1.2);
    if (mark) mark.glow = (mark.glow || []).concat([[Math.round(x + 1), Math.round(y + 1), t === 2 ? [240, 220, 255] : t === 1 ? [190, 220, 255] : [200, 255, 220]]]);
  }
  // incensario de bronce colgado de tres eslabones, con brasas que se ven por los calados
  function censer(g, x, y, t, M, mark) {
    const met = t === 2 ? 'mythic' : t === 1 ? 'gold' : 'bronze';
    for (let i = 0; i < 3; i++) { g.fillStyle = M.c('steel', i % 2 ? 2 : 4); g.fillRect(Math.round(x - 0.5 + i * 0.6), Math.round(y + 1 + i * 2.4), 1.4, 2); }
    const cx = x + 2, cy = y + 11;
    ell(g, cx, cy, 4.4, 3.8, M.c(met, 0)); ell(g, cx, cy, 3.8, 3.2, M.c(met, 3)); ell(g, cx - 1, cy - 1, 1.6, 1.2, M.c(met, 5));
    poly(g, [[cx - 3, cy - 2.6], [cx, cy - 5.5], [cx + 3, cy - 2.6]], M.c(met, 2)); g.fillStyle = M.c(met, 5); g.fillRect(Math.round(cx - 0.5), Math.round(cy - 6.5), 1, 1);
    g.fillStyle = '#ffb040'; for (const [dx, dy] of [[-2, 0], [1, 1], [-0.5, 2]]) g.fillRect(Math.round(cx + dx), Math.round(cy + dy), 1, 1);
    if (mark) mark.glow = (mark.glow || []).concat([[Math.round(cx + 1), Math.round(cy + 1), [255, 200, 120]]]);
  }
  // cerbatana: caña larga con anillos (apunta adelante)
  function blowgun(g, x, y, t, M, mark) {
    const a = [x - 6, y + 4], b = [x + 15, y - 3], ring = t === 2 ? 'violet' : t === 1 ? 'gold' : 'jade';
    line(g, [a, b], 2.6, M.c('wood', 0)); line(g, [a, b], 1.6, M.c('wood', 3)); line(g, [a, b], 0.6, M.c('wood', 4), [-0.3, -0.5]);
    for (const k of [0.15, 0.55, 0.92]) { const p = mixp(a, b, k); g.fillStyle = M.c(ring, 3); g.fillRect(Math.round(p[0]) - 1, Math.round(p[1]) - 1, 2, 3); }
    g.fillStyle = M.c('red', 3); g.fillRect(Math.round(a[0]) - 1, Math.round(a[1]) - 1, 2, 2);
    void mark;
  }
  // ánfora de barro con asas y banda pintada (más grande que un frasco)
  function amphora(g, x, y, t, M, mark) {
    const c = t === 2 ? 'star' : 'clay', band = t === 2 ? 'violet' : t === 1 ? 'gold' : 'hair';
    poly(g, [[x - 1.5, y - 6], [x + 1.5, y - 6], [x + 1.5, y - 4], [x + 4.5, y - 1], [x + 4, y + 4], [x + 1, y + 7], [x - 1, y + 7], [x - 4, y + 4], [x - 4.5, y - 1], [x - 1.5, y - 4]],
      lin(g, x - 4, 0, x + 4, 0, [M.c(c, 4), M.c(c, 3), M.c(c, 1)]), M.c(c, 0));
    g.strokeStyle = M.c(c, 1); g.lineWidth = 1; g.beginPath(); g.moveTo(x - 1.5, y - 5); g.quadraticCurveTo(x - 5, y - 5, x - 3.5, y - 1.5); g.moveTo(x + 1.5, y - 5); g.quadraticCurveTo(x + 5, y - 5, x + 3.5, y - 1.5); g.stroke();
    g.fillStyle = M.c(band, 3); g.fillRect(Math.round(x - 4), Math.round(y + 1), 8, 1); g.fillStyle = M.c(LIQ(t), 4); g.fillRect(Math.round(x - 1), Math.round(y - 7), 2, 1);
    if (mark) mark.glow = (mark.glow || []).concat([[Math.round(x), Math.round(y - 7), t === 2 ? [240, 220, 255] : [200, 255, 220]]]);
  }
  function draw(g, P, mark, M) {
    const S = skeleton(P, D), tc = M.tier('chest'), tw = M.tier('weapon');
    cape(g, S, P, M, { torso: D.torso, len: 3 });
    limb(g, [S.shB, S.armB.j, S.armB.e], 3.2, M.c(M.dy('cloth'), 1), M.c(M.dy('cloth'), 2), M.c(M.dy('cloth'), 0)); bracer(g, S.armB, 1, M, M.tier('hands'));
    if (P.flaskB && !P.tuck && M.wt % 4 !== 2) [flask, flask, flask, amphora][M.wt % 4](g, S.armB.e[0], S.armB.e[1] - 3, tw, M, null);
    if (P.ladle) { line(g, [S.armB.e, Hero.add(S.armB.e, [10, 9])], 1.4, M.c('wood', 2)); ell(g, S.armB.e[0] + 10, S.armB.e[1] + 9, 2, 1.2, M.c('bronze', 3)); }
    limb(g, [S.hipB, S.legB.j, S.legB.e], 4, M.c(M.dy('cloth'), 0), M.c(M.dy('cloth'), 1), M.c('hair', 0)); boot(g, S.legB, 1, M, M.tier('feet'));
    // abrigo: faldones de adelante y atrás
    M.at('chest'); g.save(); g.translate(S.hip[0], S.hip[1]); g.rotate(S.lean);
    const sw = Math.sin((P.wave || 0) * 0.7) * 1 + (P.coat || 0), coat = tc === 2 ? 'star' : M.dy('cloth');
    poly(g, [[-7, -3], [6, -3], [7 + sw, 13], [1 + sw, 14], [-8 + sw * 1.4, 12]], lin(g, 0, -3, 0, 14, [M.c(coat, 3), M.c(coat, 2), M.c(coat, 1)]), M.c(coat, 0));
    g.strokeStyle = M.c('cape', 3); g.lineWidth = 1; g.beginPath(); g.moveTo(-8 + sw * 1.4, 12); g.lineTo(7 + sw, 13); g.stroke();
    // torso con delantal y bandolera de frascos
    const ap = tc === 2 ? 'star' : tc === 1 ? 'jade' : 'leather';
    poly(g, [[-6.5, 0], [6.5, 0], [7.5, -8], [6.5, -D.torso + 1], [0, -D.torso - 1.5], [-6, -D.torso + 1], [-7.5, -8]], lin(g, -6, -D.torso, 7, 0, [M.c(coat, 4), M.c(coat, 3), M.c(coat, 2)]), M.c(coat, 0));
    poly(g, [[-3, -D.torso + 3], [5, -D.torso + 3], [6, 1], [-4, 1]], lin(g, 0, -D.torso, 0, 1, [M.c(ap, 4), M.c(ap, 2)]), M.c(ap, 0));
    if (tc >= 1) { g.fillStyle = M.c(tc === 2 ? 'violet' : 'gold', 4); g.fillRect(-3, -D.torso + 3, 9, 1); g.fillRect(-4, 0, 10, 1); }
    line(g, [[-6, -D.torso + 1.5], [6, -2]], 2.2, M.c('leather', 1));
    for (let i = 0; i < 3; i++) { const x = -3.5 + i * 3.6, y = -D.torso + 3.2 + i * 2.6; g.fillStyle = M.c(i === 1 ? 'red' : LIQ(tw), 3); g.fillRect(Math.round(x), Math.round(y), 2, 3); g.fillStyle = M.c('linen', 4); g.fillRect(Math.round(x), Math.round(y) - 1, 2, 1); }
    g.fillStyle = M.c('leather', 1); g.fillRect(-7, -3, 14, 2.6); g.fillStyle = M.c('gold', 4); g.fillRect(-2, -3.4, 3, 3.2);
    // bolsa al costado
    poly(g, [[3, -2], [8.5, -2], [9, 4], [3.5, 4.5]], M.c('leather', 2), M.c('leather', 0)); g.fillStyle = M.c('gold', 5); g.fillRect(5, -1, 2, 1);
    g.restore();
    limb(g, [S.hipF, S.legF.j, S.legF.e], 4.2, M.c(M.dy('cloth'), 1), M.c(M.dy('cloth'), 2), M.c('hair', 0)); boot(g, S.legF, 0, M, M.tier('feet'));
    M.at(null); M.at('head'); head(g, S, P, mark, M); M.at(null);
    limb(g, [S.shF, S.armF.j, S.armF.e], 3.2, M.c(M.dy('cloth'), 2), M.c(M.dy('cloth'), 3), M.c(M.dy('cloth'), 0)); bracer(g, S.armF, 0, M, M.tier('hands'));
    if (P.flaskF !== false && !P.tuck) [flask, censer, blowgun, amphora][M.wt % 4](g, S.armF.e[0] + 1, S.armF.e[1] - 3, tw, M, mark);
    if (P.smear) smear(g, S.armF.e, Object.assign({ col: M.tier('weapon') === 2 ? [220, 190, 255] : [190, 255, 210] }, P.smear));
  }
  function head(g, S, P, mark, M) {
    const [hx, hy] = S.head, t = M.tier('head');
    line(g, [[S.neck[0], S.neck[1] + 1], [hx - 0.5, hy + 3]], 3.8, M.c('skin', 2));
    ell(g, hx + 1.2, hy + 0.6, 5.6, 6, M.c('skin', 4)); ell(g, hx + 3, hy + 3, 2.8, 2.4, M.c('skin', 3));
    // barba corta
    poly(g, [[hx - 1, hy + 2], [hx + 5.5, hy + 2.5], [hx + 4.5, hy + 6.2], [hx + 0.5, hy + 6.4]], M.c('hair', 1)); g.fillStyle = M.c('hair', 2); g.fillRect(Math.round(hx + 1), Math.round(hy + 4), 3, 1);
    if (t === 2) { poly(g, [[hx + 5.5, hy - 5], [hx - 2, hy - 10.5], [hx - 8, hy - 5], [hx - 11, hy + 2], [hx - 8, hy + 6], [hx - 2, hy + 4], [hx - 1, hy - 3], [hx + 5, hy - 2]], lin(g, hx, hy - 10, hx - 6, hy + 6, [M.c('star', 4), M.c('star', 3), M.c('star', 1)]), M.c('star', 0)); }
    else { // turbante envuelto
      const tb = t === 1 ? 'jade' : 'linen';
      poly(g, [[hx - 6, hy - 1], [hx - 7, hy - 6], [hx - 3, hy - 9.5], [hx + 3, hy - 9.6], [hx + 6.5, hy - 6], [hx + 6, hy - 2], [hx + 1, hy - 3.6]], lin(g, hx, hy - 10, hx, hy - 1, [M.c(tb, 4), M.c(tb, 3), M.c(tb, 1)]), M.c(tb, 0));
      g.strokeStyle = M.c(tb, 2); g.lineWidth = 1; g.beginPath(); g.moveTo(hx - 6, hy - 3); g.quadraticCurveTo(hx, hy - 9, hx + 6, hy - 5); g.stroke(); g.beginPath(); g.moveTo(hx - 5.5, hy - 6.5); g.quadraticCurveTo(hx + 1, hy - 4, hx + 6, hy - 3); g.stroke();
      line(g, [[hx - 6, hy - 2], [hx - 10 - (P.cape || 0) * 0.6, hy + 4], [hx - 9 - (P.cape || 0), hy + 9]], 2, M.c(tb, 2));
      if (t === 1) { g.fillStyle = M.c('gold', 5); g.fillRect(Math.round(hx - 1), Math.round(hy - 8), 3, 2); g.fillStyle = M.c('lapis', 3); g.fillRect(Math.round(hx), Math.round(hy - 7.5), 1, 1); } }
    // gafas sobre la frente
    const gl = t === 2 ? 'violet' : t === 1 ? 'lapis' : 'jade', fr = t === 2 ? 'mythic' : 'bronze';
    line(g, [[hx - 5, hy - 3.6], [hx + 5.5, hy - 3.2]], 1.4, M.c(fr, 1));
    for (const x of [hx + 1.5, hx + 4.8]) { ell(g, x, hy - 3.4, 2, 1.8, M.c(fr, 3)); ell(g, x, hy - 3.4, 1.2, 1.1, M.c(gl, 3)); }
    if (t === 2) mark.glow = (mark.glow || []).concat([[Math.round(hx + 1), Math.round(hy - 4), [235, 210, 255]], [Math.round(hx + 5), Math.round(hy - 4), [235, 210, 255]]]);
    eyeAt(mark, hx + 3.2, hy + 0.6);
  }
  const base = { lean: 0.03, fF: [4, 0], fB: [-4, 0], hB: [-2, -24], hF: [8, -26], cape: 0.5 };
  Hero.OF.alch = { name: 'Alquimista', pal: ['cloth', 'jade', 'linen', 'wood', 'red', 'hair', 'bronze'], draw, anims: {
    idle: { n: 6, f: t => { const s = Math.sin(t * TAU); return Object.assign({}, base, { bob: s * 0.7, hF: [8, -26 + Math.sin(t * TAU * 2) * 1.2], wave: t * TAU }); } },
    run: { n: 8, f: t => { const r = runPose(t, { lean: 0.2, stride: 7.5 }); return Object.assign(r, { hB: [1 - r.swing * 4, -24 + r.bob], hF: [9 + r.swing * 3, -26 + r.bob], coat: -2 }); } },
    roll: { n: 5, f: t => Object.assign(rollPose(t), { flaskF: false }) },
    a1: { n: 5, f: t => key([
      Object.assign({ t: 0, bob: 0, wave: 0 }, base),
      { t: 0.3, bob: 1.2, lean: -0.08, fF: [5, 0], fB: [-6, 0], hB: [-4, -24], hF: [-4, -16], cape: 1, wave: 1 },
      { t: 0.55, bob: 0.4, lean: 0.2, fF: [8, 0], fB: [-6, 0], hB: [-4, -26], hF: [14, -40], flaskF: false, cape: 2, wave: 2, smear: { k: 'arc', a0: 1.6, a1: -0.9, ccw: true, r0: 6, r1: 14 } },
      { t: 1, bob: 0, lean: 0.03, fF: [4, 0], fB: [-4, 0], hB: [-2, -24], hF: [8, -26], cape: 0.6, wave: 3 }], t) },
    a2: { n: 5, f: t => key([
      Object.assign({ t: 0, bob: 0, wave: 0 }, base),
      { t: 0.3, bob: 0.4, lean: -0.2, fF: [4, 0], fB: [-7, 0], hB: [-3, -26], hF: [-6, -44], cape: 1, wave: 1 },
      { t: 0.55, bob: 1.4, lean: 0.3, fF: [9, 0], fB: [-6, 0], hB: [-4, -24], hF: [15, -30], flaskF: false, cape: 2.5, wave: 2, smear: { k: 'arc', a0: -2.4, a1: 0.2, r0: 6, r1: 16 } },
      { t: 1, bob: 0, lean: 0.03, fF: [4, 0], fB: [-4, 0], hB: [-2, -24], hF: [8, -26], cape: 0.6, wave: 3 }], t) },
    a3: { n: 6, f: t => key([
      Object.assign({ t: 0, bob: 0, wave: 0, flaskB: true }, base),
      { t: 0.25, bob: 2, lean: -0.25, fF: [4, 0], fB: [-7, 0], hB: [-10, -40], hF: [-5, -42], flaskB: true, cape: 1, wave: 1 },
      { t: 0.5, bob: 1.6, lean: 0.35, fF: [10, 0], fB: [-6, 0], hB: [12, -36], hF: [16, -32], flaskF: false, flaskB: false, cape: 3.5, wave: 2, smear: { k: 'arc', a0: -2.6, a1: 0.1, r0: 8, r1: 20 } },
      { t: 0.75, bob: 1, lean: 0.25, fF: [10, 0], fB: [-6, 0], hB: [10, -30], hF: [14, -28], flaskF: false, cape: 2, wave: 3 },
      { t: 1, bob: 0, lean: 0.03, fF: [4, 0], fB: [-4, 0], hB: [-2, -24], hF: [8, -26], cape: 0.6, wave: 4 }], t) },
    brew: { n: 4, f: t => { const s = Math.sin(t * TAU); return { bob: 3, lean: 0.25, fF: [7, 0], fB: [-6, 0], hB: [8 + s * 3, -18 + Math.cos(t * TAU) * 2], hF: [10, -24], ladle: true, flaskF: false, cape: 1, wave: t * TAU }; } },
    hurt: { n: 2, f: t => ({ bob: 1, lean: -0.32 + t * 0.1, tilt: -0.3, fF: [5, 0], fB: [-5, 0], hB: [-6, -26], hF: [4, -30], cape: 1.5, wave: t * 2 }) }
  } };
})();
