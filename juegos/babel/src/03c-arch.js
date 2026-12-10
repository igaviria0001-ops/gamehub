/* =========================================================================
   ARQUERA — arco, flechas rápidas, lluvia de flechas. Desde lejos.
   Niveles: 0 capucha y cuero · 1 del Lamassu (diadema de oro, túnica de
   jade) · 2 mítico (capucha de estrellas, arco de cristal violeta).
   ========================================================================= */
(() => {
  const { limb, line, ell, lin, poly, key, runPose, rollPose, skeleton, boot, bracer, cape, eyeAt, mixp } = Hero;
  const D = { hipY: -25, torso: 16, thigh: 13, shin: 12.5, upper: 8.5, fore: 8 };
  function draw(g, P, mark, M) {
    const S = skeleton(P, D), tc = M.tier('chest'), tw = M.tier('weapon');
    cape(g, S, P, M, { torso: D.torso, len: 5 });
    // carcaj
    g.save(); const q = S.T(-4, -D.torso + 6); g.translate(q[0], q[1]); g.rotate(S.lean - 0.45);
    g.fillStyle = M.c('leather', 1); g.fillRect(-2.2, -6, 4.4, 15); g.fillStyle = M.c('leather', 3); g.fillRect(-2.2, -6, 1.4, 15); g.fillStyle = M.c(tc === 2 ? 'mythic' : 'gold', 4); g.fillRect(-2.2, -6, 4.4, 1.2); g.fillRect(-2.2, 4, 4.4, 1);
    for (let i = 0; i < 3; i++) poly(g, [[-1.5 + i * 1.6, -6], [-2.4 + i * 1.6, -10.5], [-0.2 + i * 1.6, -9.5]], i === 1 ? M.c(tw === 2 ? 'violet' : 'red', 3) : M.c('bone', 3));
    g.restore();
    limb(g, [S.shB, S.armB.j, S.armB.e], 3, M.c('skin2', 2), M.c('skin2', 3), M.c('skin2', 0)); bracer(g, S.armB, 1, M, M.tier('hands'));
    limb(g, [S.hipB, S.legB.j, S.legB.e], 4, M.c(M.dy('hair', 'D'), 1), M.c(M.dy('hair', 'D'), 2), M.c(M.dy('hair', 'D'), 0)); boot(g, S.legB, 1, M, M.tier('feet'));
    // túnica
    M.at('chest'); g.save(); g.translate(S.hip[0], S.hip[1]); g.rotate(S.lean);
    const tun = tc === 2 ? 'mythic' : tc === 1 ? 'jade' : M.dy('leather');
    poly(g, [[-6.2, 4], [6.4, 4], [7.2, -8], [6, -D.torso + 1], [0, -D.torso - 2], [-5.5, -D.torso + 1], [-7, -8]], lin(g, -5, -D.torso, 6, 4, [M.c(tun, 4), M.c(tun, 3), M.c(tun, 2)]), M.c(tun, 0));
    g.strokeStyle = M.c(tun, 1); g.lineWidth = 1; g.beginPath(); g.moveTo(0.5, -D.torso + 2); g.lineTo(1, 3); g.stroke();
    if (tc >= 1) { g.fillStyle = M.c(tc === 2 ? 'violet' : 'gold', 4); for (let y = -12; y < 3; y += 3) g.fillRect(1, y, 1, 1); g.fillRect(-6, 3, 13, 1); }
    g.fillStyle = M.c('cape', 2); g.fillRect(-6.5, -2.6, 13, 2.6); g.fillStyle = M.c('gold', 5); g.fillRect(2, -3, 3, 3);
    poly(g, [[-5, -D.torso + 1], [1, -D.torso + 4.5], [6, -D.torso + 1], [5.5, -D.torso - 1], [0, -D.torso + 1.5], [-4.5, -D.torso - 1]], M.c('linen', 3)); g.fillStyle = M.c('linen', 4); g.fillRect(-1, -D.torso + 1, 4, 1);
    g.restore();
    const pa = M.dy('hair', 'D'); limb(g, [S.hipF, S.legF.j, S.legF.e], 4.2, M.c(pa, 2), M.c(pa, 3), M.c(pa, 0)); boot(g, S.legF, 0, M, M.tier('feet'));
    M.at(null); M.at('head'); head(g, S, P, mark, M); M.at(null);
    limb(g, [S.shF, S.armF.j, S.armF.e], 3, M.c('skin2', 3), M.c('skin2', 4), M.c('skin2', 1)); bracer(g, S.armF, 0, M, M.tier('hands'));
    M.at('weapon'); if (!P.tuck) [bow, longbow, crossbow, recurve][M.wt % 4](g, S.armF.e, S.armB.e, P.draw || 0, P.arrow, tw, M, mark); M.at(null);
    if (P.point) { ell(g, S.armF.e[0] + 2, S.armF.e[1] - 1, 1.6, 1.6, M.c('skin2', 4)); }
  }
  function head(g, S, P, mark, M) {
    const [hx, hy] = S.head, t = M.tier('head'), hood = t === 2 ? 'star' : 'cape';
    line(g, [[S.neck[0], S.neck[1] + 1], [hx - 0.5, hy + 3]], 3.6, M.c('skin2', 1));
    poly(g, [[hx + 5, hy - 6.5], [hx - 2, hy - 11], [hx - 7.5, hy - 5.5], [hx - 12 - (P.cape || 0) * 0.6, hy - 1], [hx - 9.5, hy + 4], [hx - 4, hy + 7.5], [hx + 3.5, hy + 6]], lin(g, hx, hy - 10, hx - 6, hy + 6, [M.c(hood, 4), M.c(hood, 3), M.c(hood, 1)]), M.c(hood, 0));
    ell(g, hx + 1.4, hy + 0.6, 5.2, 5.8, M.c('skin2', 3)); ell(g, hx + 3.2, hy + 3, 2.6, 2.2, M.c('skin2', 2)); g.fillStyle = M.c('skin2', 4); g.fillRect(Math.round(hx + 5), Math.round(hy + 1), 1, 1);
    poly(g, [[hx - 2.5, hy - 4.5], [hx + 3, hy - 6.5], [hx + 6, hy - 2.6], [hx + 2, hy - 2.8], [hx - 1, hy + 1.5]], M.c('hair', 2)); g.fillStyle = M.c('hair', 3); g.fillRect(Math.round(hx + 1), Math.round(hy - 4.6), 2, 1);
    g.strokeStyle = M.c(hood, t === 2 ? 4 : 5); g.lineWidth = 1.4; g.beginPath(); g.moveTo(hx - 3, hy + 6.5); g.quadraticCurveTo(hx - 4.4, hy - 4, hx + 1, hy - 7); g.quadraticCurveTo(hx + 5, hy - 7.5, hx + 6, hy - 4); g.stroke();
    if (t === 1) { g.strokeStyle = M.c('gold', 5); g.lineWidth = 1.2; g.beginPath(); g.moveTo(hx - 3, hy - 4.5); g.quadraticCurveTo(hx + 2, hy - 6.6, hx + 6, hy - 3.6); g.stroke(); poly(g, [[hx - 4, hy - 6], [hx - 10, hy - 11], [hx - 6, hy - 5]], M.c('gold', 5)); g.fillStyle = M.c('lapis', 3); g.fillRect(Math.round(hx + 2), Math.round(hy - 6), 2, 1); }
    if (t === 2) mark.glow = [[Math.round(hx + 1), Math.round(hy - 6), [235, 210, 255]], [Math.round(hx - 6), Math.round(hy - 3), [255, 255, 255]], [Math.round(hx - 9), Math.round(hy + 2), [200, 170, 255]]];
    line(g, [[hx - 4, hy + 5], [hx - 7 - (P.cape || 0) * 0.5, hy + 10], [hx - 6 - (P.cape || 0), hy + 14]], 2, M.c('hair', 1));
    eyeAt(mark, hx + 3, hy + 0.2);
  }
  function bow(g, h, pull, draw, arrow, t, M, mark) {
    const top = [h[0] - 1, h[1] - 14], bot = [h[0] - 1, h[1] + 14], wood = t === 2 ? 'violet' : t === 1 ? 'gold' : 'wood';
    g.lineCap = 'round'; g.strokeStyle = M.c(wood, 0); g.lineWidth = 2.8; g.beginPath(); g.moveTo(top[0] - 3, top[1] - 1); g.quadraticCurveTo(h[0] + 7, h[1] - 9, h[0] + 1.5, h[1]); g.quadraticCurveTo(h[0] + 7, h[1] + 9, bot[0] - 3, bot[1] + 1); g.stroke();
    g.strokeStyle = M.c(wood, 3); g.lineWidth = 1.4; g.stroke();
    g.fillStyle = M.c(t === 1 ? 'lapis' : 'gold', 5); g.fillRect(top[0] - 4, top[1] - 2, 2, 2); g.fillRect(bot[0] - 4, bot[1], 2, 2); g.fillStyle = M.c('leather', 1); g.fillRect(h[0] - 0.5, h[1] - 2, 3, 4);
    const sx = draw > 0.05 ? pull[0] : top[0] - 2.5, sy = draw > 0.05 ? pull[1] : h[1];
    g.strokeStyle = t === 2 ? M.c('violet', 4) : M.c('linen', 4); g.lineWidth = 0.8; g.beginPath(); g.moveTo(top[0] - 3, top[1] - 1); g.lineTo(sx, sy); g.lineTo(bot[0] - 3, bot[1] + 1); g.stroke();
    if (arrow && draw > 0.05) { line(g, [[sx, sy], [h[0] + 10, h[1]]], 1.1, M.c('wood', 3)); poly(g, [[h[0] + 13, h[1]], [h[0] + 9, h[1] - 1.6], [h[0] + 9, h[1] + 1.6]], arrow === 'glow' ? '#e8f6ff' : M.c('steel', 4)); g.fillStyle = M.c('red', 3); g.fillRect(sx - 1, sy - 1.5, 3, 3);
      if (arrow === 'glow') mark.glow = (mark.glow || []).concat([[Math.round(h[0] + 12), Math.round(h[1]), [255, 255, 255]]]); }
  }
  // la flecha puesta (de la cuerda a la mano)
  function nock(g, sx, sy, h, arrow, M, mark, len = 10) {
    line(g, [[sx, sy], [h[0] + len, h[1]]], 1.1, M.c('wood', 3)); poly(g, [[h[0] + len + 3, h[1]], [h[0] + len - 1, h[1] - 1.6], [h[0] + len - 1, h[1] + 1.6]], arrow === 'glow' ? '#e8f6ff' : M.c('steel', 4));
    g.fillStyle = M.c('red', 3); g.fillRect(Math.round(sx), Math.round(sy) - 1, 2, 2);
    if (arrow === 'glow') mark.glow = (mark.glow || []).concat([[Math.round(h[0] + len + 2), Math.round(h[1]), [255, 255, 255]]]);
  }
  // arco largo: alto como ella, madera oscura con empuñadura de lino
  function longbow(g, h, pull, draw, arrow, t, M, mark) {
    const top = [h[0] - 2, h[1] - 20], bot = [h[0] - 2, h[1] + 20], wood = t === 2 ? 'violet' : t === 1 ? 'gold' : 'hair';
    g.lineCap = 'round'; g.strokeStyle = M.c(wood, 0); g.lineWidth = 2.6; g.beginPath(); g.moveTo(top[0] - 4, top[1]); g.quadraticCurveTo(h[0] + 8, h[1] - 12, h[0] + 1.5, h[1]); g.quadraticCurveTo(h[0] + 8, h[1] + 12, bot[0] - 4, bot[1]); g.stroke();
    g.strokeStyle = M.c(wood, 3); g.lineWidth = 1.2; g.stroke();
    g.fillStyle = M.c('linen', 4); g.fillRect(h[0] - 0.5, h[1] - 3, 3, 6); g.fillStyle = M.c(t === 1 ? 'lapis' : 'gold', 5); g.fillRect(top[0] - 5, top[1] - 1, 2, 2); g.fillRect(bot[0] - 5, bot[1] - 1, 2, 2);
    const sx = draw > 0.05 ? pull[0] - 2 : top[0] - 3.5, sy = draw > 0.05 ? pull[1] : h[1];
    g.strokeStyle = t === 2 ? M.c('violet', 4) : M.c('linen', 4); g.lineWidth = 0.8; g.beginPath(); g.moveTo(top[0] - 4, top[1]); g.lineTo(sx, sy); g.lineTo(bot[0] - 4, bot[1]); g.stroke();
    if (arrow && draw > 0.05) nock(g, sx, sy, h, arrow, M, mark, 13);
  }
  // ballesta: culata de madera, arco corto de metal adelante, cuerda que se tensa con la nuez
  function crossbow(g, h, pull, draw, arrow, t, M, mark) {
    const met = t === 2 ? 'violet' : t === 1 ? 'gold' : 'steel', y = h[1] - 1;
    poly(g, [[h[0] - 9, y + 1], [h[0] - 9, y - 2.5], [h[0] + 12, y - 1.5], [h[0] + 12, y + 1]], lin(g, 0, y - 2, 0, y + 1, [M.c('wood', 3), M.c('wood', 1)]), M.c('wood', 0));
    poly(g, [[h[0] - 9, y + 1], [h[0] - 12, y + 5], [h[0] - 7, y + 5], [h[0] - 5, y + 1]], M.c('wood', 2), M.c('wood', 0));
    g.lineCap = 'round'; g.strokeStyle = M.c(met, 0); g.lineWidth = 2.4; g.beginPath(); g.moveTo(h[0] + 7, y - 9); g.quadraticCurveTo(h[0] + 13, y, h[0] + 7, y + 9); g.stroke(); g.strokeStyle = M.c(met, 4); g.lineWidth = 1.1; g.stroke();
    const nx = draw > 0.05 || arrow ? h[0] + 1 : h[0] + 8;
    g.strokeStyle = M.c('linen', 4); g.lineWidth = 0.8; g.beginPath(); g.moveTo(h[0] + 7, y - 9); g.lineTo(nx, y - 1); g.lineTo(h[0] + 7, y + 9); g.stroke();
    g.fillStyle = M.c(t === 1 ? 'lapis' : 'gold', 4); g.fillRect(h[0] - 1, y - 2.5, 3, 2); g.fillRect(h[0] + 11, y - 2, 2, 3);
    if (arrow) { line(g, [[nx, y - 2], [h[0] + 15, y - 2]], 1.4, M.c('wood', 3)); poly(g, [[h[0] + 18, y - 2], [h[0] + 14, y - 4], [h[0] + 14, y]], arrow === 'glow' ? '#e8f6ff' : M.c('steel', 4));
      if (arrow === 'glow') mark.glow = (mark.glow || []).concat([[Math.round(h[0] + 17), Math.round(y - 2), [255, 255, 255]]]); }
    void pull;
  }
  // arco escita: corto, de cuerno, con las puntas vueltas hacia adelante y bandas rojas
  function recurve(g, h, pull, draw, arrow, t, M, mark) {
    const top = [h[0] - 1, h[1] - 11], bot = [h[0] - 1, h[1] + 11], horn = t === 2 ? 'violet' : t === 1 ? 'gold' : 'bone';
    g.lineCap = 'round'; g.strokeStyle = M.c(horn, 0); g.lineWidth = 2.8; g.beginPath(); g.moveTo(top[0] + 2, top[1] - 3); g.quadraticCurveTo(top[0] - 4, top[1] + 1, h[0] + 4, h[1] - 5); g.lineTo(h[0] + 1.5, h[1]); g.lineTo(h[0] + 4, h[1] + 5); g.quadraticCurveTo(bot[0] - 4, bot[1] - 1, bot[0] + 2, bot[1] + 3); g.stroke();
    g.strokeStyle = M.c(horn, 3); g.lineWidth = 1.3; g.stroke();
    g.fillStyle = M.c('red', 3); g.fillRect(h[0] + 1, h[1] - 6, 2, 2); g.fillRect(h[0] + 1, h[1] + 4, 2, 2); g.fillStyle = M.c('leather', 1); g.fillRect(h[0] - 0.5, h[1] - 2, 3, 4);
    const sx = draw > 0.05 ? pull[0] + 2 : top[0] - 2, sy = draw > 0.05 ? pull[1] : h[1];
    g.strokeStyle = t === 2 ? M.c('violet', 4) : M.c('linen', 4); g.lineWidth = 0.8; g.beginPath(); g.moveTo(top[0] - 1.5, top[1] - 1); g.lineTo(sx, sy); g.lineTo(bot[0] - 1.5, bot[1] + 1); g.stroke();
    if (arrow && draw > 0.05) { nock(g, sx, sy - 1.5, h, arrow, M, mark, 9); nock(g, sx, sy + 1.5, h, false, M, mark, 9); }
  }
  const base = { lean: 0.02, fF: [4, 0], fB: [-4, 0], hB: [-1, -24], hF: [7, -27], cape: 0.5 };
  Hero.OF.arch = { name: 'Arquera', pal: ['skin2', 'hair', 'linen', 'wood', 'red', 'steel', 'jade'], draw, anims: {
    idle: { n: 6, f: t => { const s = Math.sin(t * TAU); return Object.assign({}, base, { bob: s * 0.7, hB: [-1, -24 + s * 0.5], hF: [7, -27 + s * 0.4], wave: t * TAU }); } },
    run: { n: 8, f: t => { const r = runPose(t, { lean: 0.22 }); return Object.assign(r, { hB: [1 - r.swing * 4, -24 + r.bob], hF: [9 + r.swing * 3, -27 + r.bob] }); } },
    roll: { n: 5, f: t => rollPose(t) },
    shoot: { n: 5, f: t => key([
      Object.assign({ t: 0, bob: 0, draw: 0, arrow: false, wave: 0 }, base),
      { t: 0.3, bob: 0.6, lean: -0.06, fF: [6, 0], fB: [-6, 0], hB: [1, -36], hF: [13, -34], draw: 1, arrow: true, cape: 1, wave: 1 },
      { t: 0.62, bob: 0.6, lean: -0.08, fF: [6, 0], fB: [-6, 0], hB: [1, -36], hF: [13, -34], draw: 1, arrow: true, cape: 1, wave: 2 },
      { t: 0.7, bob: 0.4, lean: 0, fF: [6, 0], fB: [-6, 0], hB: [-5, -37], hF: [13, -34], draw: 0, arrow: false, cape: 1.3, wave: 3 },
      { t: 1, bob: 0, lean: 0.02, fF: [4, 0], fB: [-4, 0], hB: [-1, -25], hF: [8, -28], draw: 0, arrow: false, cape: 0.6, wave: 4 }], t) },
    charge: { n: 2, f: t => ({ bob: 1.2, lean: -0.1, fF: [7, 0], fB: [-7, 0], hB: [0, -36], hF: [13, -34], draw: 1, arrow: 'glow', cape: 1 + t * 0.5, wave: t * 2 }) },
    rain: { n: 4, f: t => key([
      Object.assign({ t: 0, bob: 0, draw: 0, wave: 0 }, base),
      { t: 0.4, bob: 1, lean: -0.3, fF: [5, 0], fB: [-6, 0], hB: [-2, -44], hF: [8, -48], draw: 1, arrow: true, cape: 1, wave: 1 },
      { t: 0.7, bob: 0.4, lean: -0.25, fF: [5, 0], fB: [-6, 0], hB: [-6, -46], hF: [8, -48], draw: 0, arrow: false, cape: 2, wave: 2 },
      { t: 1, bob: 0, lean: 0.02, fF: [4, 0], fB: [-4, 0], hB: [-1, -25], hF: [8, -28], draw: 0, cape: 0.6, wave: 3 }], t) },
    mark: { n: 3, f: t => ({ bob: 0.5, lean: 0.1, fF: [6, 0], fB: [-5, 0], hB: [-3, -26], hF: [15, -32], point: true, cape: 1, wave: t * 3 }) },
    hurt: { n: 2, f: t => ({ bob: 1, lean: -0.34 + t * 0.1, tilt: -0.3, fF: [5, 0], fB: [-5, 0], hB: [-6, -26], hF: [4, -30], cape: 1.5, wave: t * 2 }) }
  } };
})();
