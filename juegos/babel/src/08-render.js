/* =========================================================================
   DIBUJO — el mundo en pixel art agrandado nítido, y encima la luz moderna:
   mapa de luz suave (multiplica), brillos aditivos, rayos de sol, color de
   cine y viñeta. La cámara se mueve suave (sin saltos de pixel).
   ========================================================================= */
const Render = (() => {
  const V = { W: 0, H: 0, dpr: 1, Wd: 0, Hd: 0, s: 1, LW: 0, LH: 0, cx: 0, cy: 0 };
  let cv, ctx, fxc, fxg, lc, lg, gc, gg, pc, pg, tc, tg, spr = {};
  function init(canvas) {
    cv = canvas; ctx = cv.getContext('2d');
    fxc = Pix.canvas(8, 8); fxg = fxc.getContext('2d'); lc = Pix.canvas(8, 8); lg = lc.getContext('2d');
    gc = Pix.canvas(8, 8); gg = gc.getContext('2d'); pc = Pix.canvas(8, 8); pg = pc.getContext('2d'); tc = Pix.canvas(8, 8); tg = tc.getContext('2d');
    if (typeof Poderes !== 'undefined') Poderes.init();
    // piezas pequeñas
    spr.coin = [0, 1, 2, 3].map(f => Pix.bake(8, 8, g => { const w = [3, 2, 1, 2][f]; g.fillStyle = Pal.c('gold', 4); g.beginPath(); g.ellipse(4, 4, w + 0.4, 3.4, 0, 0, TAU); g.fill(); g.fillStyle = Pal.c('gold', 6); g.fillRect(4 - Math.min(1, w - 1), 2, 1, 2); }, { pal: Pal.set('gold'), dither: 0, outline: true }));
    spr.part = Pix.bake(9, 11, g => { g.fillStyle = '#b98cff'; g.beginPath(); g.moveTo(4.5, 0.5); g.lineTo(8.5, 5.5); g.lineTo(4.5, 10.5); g.lineTo(0.5, 5.5); g.closePath(); g.fill(); g.fillStyle = '#e8d8ff'; g.fillRect(3, 3, 2, 3); }, { pal: [[90, 50, 170], [150, 100, 240], [185, 140, 255], [232, 216, 255]], dither: 0, outline: true });
    spr.shadow = {};
    spr.ring = [0, 1].map(i => Pix.bake(40, 16, g => { g.strokeStyle = Col.str(Game.PCOL[i].ring); g.lineWidth = 1.2; g.beginPath(); g.ellipse(20, 8, 16, 6, 0, 0, TAU); g.stroke(); g.fillStyle = Col.str(Game.PCOL[i].ring); g.fillRect(i ? 3 : 35, 7, 2, 2); }, { dither: 0, outline: false, alpha: 90 }));
    // ánfora que vuela (la Alquimista con ánforas) y el chakram que gira (4 cuadros)
    spr.amph = Pix.bake(11, 14, g => { g.fillStyle = Pal.c('clay', 3); g.beginPath(); g.moveTo(4, 1); g.lineTo(7, 1); g.lineTo(7, 3); g.lineTo(10, 6); g.lineTo(9, 10); g.lineTo(6, 13); g.lineTo(5, 13); g.lineTo(2, 10); g.lineTo(1, 6); g.lineTo(4, 3); g.closePath(); g.fill();
      g.fillStyle = Pal.c('clay', 4); g.fillRect(3, 5, 2, 4); g.fillStyle = Pal.c('clay', 1); g.fillRect(7, 6, 2, 4); g.fillStyle = Pal.c('hair', 1); g.fillRect(1, 8, 9, 1); g.fillStyle = '#8fffb0'; g.fillRect(4, 0, 3, 1); }, { pal: Pal.set('clay', 'hair').concat([[143, 255, 176]]), dither: 0, outline: true });
    spr.chak = [0, 1, 2, 3].map(f => Pix.bake(15, 15, g => { g.translate(7.5, 7.5); g.rotate(f * PI / 8);
      g.fillStyle = Pal.c('steel', 2); g.beginPath(); g.arc(0, 0, 6.4, 0, TAU); g.arc(0, 0, 3.6, 0, TAU, true); g.fill();
      g.fillStyle = Pal.c('steel', 5); for (let k = 0; k < 8; k++) { g.save(); g.rotate(k * PI / 4); g.fillRect(4.6, -0.5, 2.6, 1); g.restore(); }
      g.fillStyle = Pal.c('gold', 4); g.fillRect(-1, -6, 2, 2); }, { pal: Pal.set('steel', 'gold'), dither: 0, outline: true, rim: 0.4 }));
    spr.flask = ['jade', 'violet', 'cyan'].map(k => Pix.bake(7, 9, g => { const c = k === 'cyan' ? '#8fe8ff' : Pal.c(k, 3); g.fillStyle = '#e8dcc0'; g.fillRect(2, 0, 3, 3); g.fillStyle = c; g.beginPath(); g.ellipse(3.5, 5.5, 3, 3, 0, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(2, 4, 1, 2); }, { dither: 0, outline: true }));
    spr.caldron = Pix.bake(26, 22, g => { g.fillStyle = Pal.c('bronze', 1); g.beginPath(); g.ellipse(13, 13, 11, 8, 0, 0, TAU); g.fill(); g.fillStyle = Pal.c('bronze', 3); g.beginPath(); g.ellipse(13, 12, 10, 7, 0, PI, TAU); g.fill();
      g.fillStyle = Pal.c('jade', 3); g.beginPath(); g.ellipse(13, 7, 9, 3, 0, 0, TAU); g.fill(); g.fillStyle = Pal.c('jade', 5); g.fillRect(9, 6, 3, 1); g.fillStyle = Pal.c('bronze', 0); for (const x of [5, 13, 21]) g.fillRect(x - 1, 18, 2, 4); g.fillStyle = Pal.c('gold', 4); g.fillRect(3, 9, 20, 1); }, { pal: Pal.set('bronze', 'jade', 'gold'), dither: 0, outline: true, rim: 0.3 });
    spr.rew = {
      don: Pix.bake(14, 14, g => { g.fillStyle = '#ffd24a'; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; g.fillRect(Math.round(7 + Math.cos(a) * 5.5) - 1, Math.round(7 + Math.sin(a) * 5.5) - 1, 2, 2); } g.beginPath(); g.arc(7, 7, 3.4, 0, TAU); g.fill(); g.fillStyle = '#fff6d0'; g.fillRect(6, 5, 2, 2); }, { dither: 0, outline: 'dark' }),
      oro: Pix.bake(14, 14, g => { for (const [x, y] of [[4, 9], [10, 9], [7, 5]]) { g.fillStyle = '#c88a20'; g.beginPath(); g.ellipse(x, y + 1, 3.6, 2.4, 0, 0, TAU); g.fill(); g.fillStyle = '#ffd24a'; g.beginPath(); g.ellipse(x, y, 3.6, 2.4, 0, 0, TAU); g.fill(); g.fillStyle = '#fff2b0'; g.fillRect(x - 1, y - 1, 2, 1); } }, { dither: 0, outline: 'dark' }),
      salud: Pix.bake(14, 14, g => { g.fillStyle = '#e83a4a'; g.beginPath(); g.moveTo(7, 12); g.bezierCurveTo(0, 7, 1, 1, 7, 4); g.bezierCurveTo(13, 1, 14, 7, 7, 12); g.fill(); g.fillStyle = '#ffb0b8'; g.fillRect(4, 4, 2, 2); }, { dither: 0, outline: 'dark' }),
      equipo: Pix.bake(14, 14, g => { g.fillStyle = '#b98cff'; g.beginPath(); g.moveTo(2, 9); g.quadraticCurveTo(2, 2, 7, 2); g.quadraticCurveTo(12, 2, 12, 9); g.lineTo(10, 9); g.lineTo(10, 12); g.lineTo(4, 12); g.lineTo(4, 9); g.closePath(); g.fill(); g.fillStyle = '#2a1a40'; g.fillRect(5, 7, 4, 2); g.fillStyle = '#efe0ff'; g.fillRect(4, 3, 3, 1); }, { dither: 0, outline: 'dark' }),
      subida: Pix.bake(14, 14, g => { g.fillStyle = '#9fe0ff'; g.beginPath(); g.moveTo(7, 0); g.lineTo(13, 7); g.lineTo(9, 7); g.lineTo(9, 13); g.lineTo(5, 13); g.lineTo(5, 7); g.lineTo(1, 7); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(6, 3, 2, 2); }, { dither: 0, outline: 'dark' }),
      jefe: Pix.bake(14, 14, g => { g.fillStyle = '#e8dcc0'; g.beginPath(); g.ellipse(7, 7, 4.5, 4.5, 0, 0, TAU); g.fill(); g.fillRect(4, 9, 6, 3); g.fillStyle = '#ffd24a'; g.beginPath(); g.moveTo(3, 5); g.lineTo(0, 0); g.lineTo(5, 3); g.fill(); g.beginPath(); g.moveTo(11, 5); g.lineTo(14, 0); g.lineTo(9, 3); g.fill(); g.fillStyle = '#2a1010'; g.fillRect(4, 6, 2, 2); g.fillRect(8, 6, 2, 2); }, { dither: 0, outline: 'dark' }) };
    spr.glyph = Pix.bake(9, 9, g => { g.fillStyle = '#ffe9a8'; for (const [x, y, r] of [[2, 2, 0], [6, 2, 0], [4, 6, 1.57]]) { g.save(); g.translate(x, y); g.rotate(r); g.beginPath(); g.moveTo(-2, -2); g.lineTo(2, 0); g.lineTo(-2, 2); g.closePath(); g.fill(); g.restore(); } }, { dither: 0, outline: false, alpha: 60 });
  }
  function shadowSpr(rx) { rx = Math.round(rx); if (spr.shadow[rx]) return spr.shadow[rx]; const ry = Math.max(2, Math.round(rx * 0.36));
    return (spr.shadow[rx] = Pix.bake(rx * 2 + 2, ry * 2 + 2, g => { g.fillStyle = '#000'; g.beginPath(); g.ellipse(rx + 1, ry + 1, rx, ry, 0, 0, TAU); g.fill(); }, { dither: 0, outline: false })); }

  // si el aparato no da (el presupuesto de efectos tocó fondo), la pantalla baja de 3x a 2x una vez: el pixel art casi no cambia
  // calidad: 'alta' (todos los pixeles), 'media' (3 por pixel de arte), 'baja' (2 por pixel de arte) o 'auto' (empieza alta y baja por pasos)
  let modoQ = 'auto', nivel = 0, malT = 0;
  function resize(w, h) {
    const d0 = window.devicePixelRatio || 1, chico = modoQ === 'baja' || (modoQ === 'auto' && nivel >= 2), medio = modoQ === 'media' || (modoQ === 'auto' && nivel === 1);
    V.W = w; V.H = h; V.dpr = chico ? Math.min(d0, 680 / h) : medio ? Math.min(d0, 1020 / h) : Math.min(d0, 3);
    V.Wd = Math.round(w * V.dpr); V.Hd = Math.round(h * V.dpr);
    cv.width = V.Wd; cv.height = V.Hd;
    const ideal = V.Hd / 340; V.s = V.dpr >= 2 || chico || medio ? Math.max(1, ideal) : Math.max(1, Math.round(ideal)); V.LW = V.Wd / V.s; V.LH = V.Hd / V.s;
    fxc.width = gc.width = pc.width = Math.ceil(V.LW) + 2; fxc.height = gc.height = pc.height = Math.ceil(V.LH) + 2;
    lc.width = Math.ceil(V.LW / 2) + 2; lc.height = Math.ceil(V.LH / 2) + 2;
  }
  let camX = null, camY = null;
  function camera(real) {
    const G = Game.G, R = G.room, m = Game.mid();
    const hs = G.heroes, lvx = (hs[0].vx + hs[1].vx) / 2, lvy = (hs[0].vy + hs[1].vy) / 2;
    const tx = m.x + clamp(lvx * 0.22, -40, 40) - V.LW / 2, ty = m.y + clamp(lvy * 0.18, -24, 24) - V.LH * 0.62;
    if (camX == null) { camX = tx; camY = ty; }
    camX += (tx - camX) * Math.min(1, real * 4); camY += (ty - camY) * Math.min(1, real * 4);
    let cx = V.LW >= R.RW ? (R.RW - V.LW) / 2 : clamp(camX, 0, R.RW - V.LW);
    let cy = V.LH >= R.RH ? (R.RH - V.LH) / 2 : clamp(camY, -8, R.RH - V.LH);
    if (G.duel && typeof Hud !== 'undefined' && Hud.touch && Hud.split) cy = R.RH - V.LH + 40; // (dos en un celular: la arena sube para que los botones no la tapen)
    const sh = G.shake; if (sh > 0) { cx += (Math.random() - 0.5) * sh * 0.6; cy += (Math.random() - 0.5) * sh * 0.6; }
    V.cx = cx; V.cy = cy;
  }
  const sx = x => Math.round((x - V.cx) * V.s), sy = y => Math.round((y - V.cy) * V.s);
  let amul = 1; // transparencia de todo lo que se dibuja ahora (los héroes al cruzar una puerta)
  function img(c, x, y, ox, oy, a) { const A = (a != null ? a : 1) * amul; if (A !== 1) ctx.globalAlpha = A; ctx.drawImage(c, sx(Math.round(x - ox)), sy(Math.round(y - oy)), Math.round(c.width * V.s), Math.round(c.height * V.s)); if (A !== 1) ctx.globalAlpha = 1; }
  /* lienzo chico del mundo (misma rejilla que el arte): fn dibuja en coordenadas del mundo; si devuelve false, no se pega */
  function low(c, g, fn, comp) {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    const x0 = Math.floor(V.cx), y0 = Math.floor(V.cy); g.setTransform(1, 0, 0, 1, -x0, -y0);
    if (fn(g) === false) return;
    ctx.globalCompositeOperation = comp || 'source-over'; ctx.drawImage(c, Math.round((x0 - V.cx) * V.s), Math.round((y0 - V.cy) * V.s), c.width * V.s, c.height * V.s); ctx.globalCompositeOperation = 'source-over';
  }
  /* silueta de un color encima de un cuadro (estados: hielo, agua, maldición, destellos) */
  function tinted(c, col, a, x, y, ox, oy, comp) {
    if (a <= 0.01) return; if (tc.width !== c.width || tc.height !== c.height) { tc.width = c.width; tc.height = c.height; } else tg.clearRect(0, 0, tc.width, tc.height);
    tg.globalCompositeOperation = 'source-over'; tg.drawImage(c, 0, 0); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = col; tg.fillRect(0, 0, tc.width, tc.height);
    ctx.globalCompositeOperation = comp || 'source-over'; ctx.globalAlpha = a * amul; ctx.drawImage(tc, sx(Math.round(x - ox)), sy(Math.round(y - oy)), Math.round(c.width * V.s), Math.round(c.height * V.s)); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  const api = { get ctx() { return ctx; }, V, sx: x => sx(x), sy: y => sy(y), img: (...a) => img(...a), glowAt: (...a) => glowAt(...a), tinted, low, shadowSpr: r => shadowSpr(r) };
  function frameOf(set, anim, at, loop) { const fr = set[anim] || set.idle, n = fr.length, k = Math.floor((at || 0) * n); return fr[loop ? ((k % n) + n) % n : clamp(k, 0, n - 1)]; }

  function draw(real) {
    if (modoQ === 'auto' && nivel < 2 && FX.budget <= 0.45) { malT += real; if (malT > 1.5) { const d1 = V.dpr; malT = 0; nivel++; resize(V.W, V.H); if (V.dpr > d1 * 0.9 && nivel < 2) { nivel = 2; resize(V.W, V.H); } FX.budget = 0.7; if (typeof Hud !== 'undefined') Hud.relayout(); } } else malT = 0;
    const G = Game.G, R = G.room, T = G.time;
    camera(real);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false; ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#0a0810'; ctx.fillRect(0, 0, V.Wd, V.Hd);
    ctx.drawImage(R.bg, sx(0), sy(0), R.RW * V.s, R.RH * V.s);
    if (G.sub) Subida.drawBack(ctx, V, sx, sy);
    // agua viva de los estanques
    for (const p of R.pools) for (let k = 0; k < 7; k++) { const a = T * 0.6 + k * 2.1, x = p.x + Math.cos(a * (0.7 + k * 0.05) + k) * p.rx * 0.6, y = p.y + 2 + Math.sin(a * 0.9 + k * 1.3) * p.ry * 0.45;
      ctx.fillStyle = k % 3 ? 'rgba(200,245,255,0.75)' : 'rgba(255,255,255,0.9)'; ctx.fillRect(sx(Math.round(x)), sy(Math.round(y)), V.s * (k % 2 ? 3 : 2), V.s); }
    if (G.poolFlash) { const p = G.poolFlash.p; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = G.poolFlash.t * 1.4; ctx.drawImage(FX.glow('#7fd0ff'), sx(p.x - p.rx * 1.3), sy(p.y - p.ry * 1.6), p.rx * 2.6 * V.s, p.ry * 3.2 * V.s); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    // puertas: la reja sube al abrirse; abierta, encima la señal de lo que hay detrás (combate y su premio, mercader, santuario…)
    if (!G.sub) for (const D of R.doors || []) { const top = 34 + (54 - D.w) * 0.9, bx = D.x - D.w, bw = D.w * 2, bot = Room.WALL;
      const lift = D.open ? clamp((T - (D.openT == null ? -9 : D.openT)) / 0.9, 0, 1) : 0, e = lift * lift * (3 - 2 * lift);
      if (e < 1 && !D.secret) { ctx.save(); ctx.setTransform(V.s, 0, 0, V.s, Math.round(-V.cx * V.s), Math.round(-V.cy * V.s)); ctx.beginPath(); ctx.rect(bx, top, bw, bot - top); ctx.clip();
        ctx.fillStyle = `rgba(10,6,14,${0.55 * (1 - e)})`; ctx.fillRect(bx + 2, top + D.w * 0.5, bw - 4, bot - top - D.w * 0.5);
        ctx.translate(0, -Math.round(e * (bot - top)));
        for (let x = bx + 4; x < bx + bw - 3; x += 6) { ctx.fillStyle = '#4a3a2a'; ctx.fillRect(x, top + D.w * 0.15, 2, bot - top - D.w * 0.15 + 2); ctx.fillStyle = '#8a6a40'; ctx.fillRect(x, top + D.w * 0.15, 1, bot - top - D.w * 0.15 + 2); ctx.fillStyle = '#c8a060'; ctx.fillRect(x, bot - 1, 2, 3); }
        for (const y of [top + D.w * 0.55, bot - 14]) { ctx.fillStyle = '#4a3a2a'; ctx.fillRect(bx + 3, y, bw - 6, 2); ctx.fillStyle = '#7a5a34'; ctx.fillRect(bx + 3, y, bw - 6, 1); }
        ctx.restore(); }
      if (!D.open || lift < 0.55) continue;
      const fa = clamp((lift - 0.55) / 0.3, 0, 1), y = top + Math.min(D.w * 0.7, 26) + Math.sin(T * 3 + D.x) * 2;
      if (D.kind && typeof Util !== 'undefined') {
        const fight = D.kind === 'fight' && D.reward, ic = fight ? spr.rew[D.reward] : D.kind === 'boss' ? spr.rew.jefe : D.kind === 'subida' ? spr.rew.subida : Util.sign(D.kind), col = Util.SIGN_COL[D.kind] || '#ffd890';
        ctx.globalCompositeOperation = 'lighter'; glowAt(col, D.x, y, 20, (0.45 + 0.2 * Math.sin(T * 4)) * fa); ctx.globalCompositeOperation = 'source-over';
        const dn = fight && G.floor && G.floor.seq && D.to != null ? G.floor.seq[D.to] : null, dev = dn && dn.ev; // (el cielo de esa sala: eclipse, festival, tormenta)
        if (dev) { ctx.globalCompositeOperation = 'lighter'; glowAt(Util.SIGN_COL[dev], D.x, y - 15, 16, 0.5 * fa); ctx.globalCompositeOperation = 'source-over'; img(Util.sign(dev), D.x, y - 15, 7, 7, fa); }
        if (fight) { img(Util.sign('fight'), D.x - 8, y, 7, 7, fa); img(ic, D.x + 8, y, 7, 7, fa); } else img(ic, D.x, y, 7, 7, fa);
        const lab = fight ? Game.REWARDS[D.reward] : D.secret ? '¿?' : (Torre.KN[D.kind] || '');
        ctx.save(); ctx.globalAlpha = fa; ctx.setTransform(V.s, 0, 0, V.s, sx(D.x), sy(y + 10)); Pix.text(ctx, lab, 0, 0, { col: '#ffe9a8', outline: '#140c14', align: 'center' }); const sub2 = dev ? Torre.EV_LAB[dev] : D.kind === 'preso' && G.floor ? Torre.preso(G.floor).corto : D.kind === 'fight' && !D.reward && Llamas.ganada(D.to) ? 'YA GANADA' : null; if (sub2) Pix.text(ctx, sub2, 0, 9, { col: Util.SIGN_COL[dev || D.kind], outline: '#140c14', align: 'center' }); ctx.restore(); }
      else if (D.reward) { const ic = spr.rew[D.reward]; ctx.globalCompositeOperation = 'lighter'; glowAt(D.reward === 'jefe' ? '#ff6a40' : '#ffd890', D.x, y, 22, 0.6 + 0.2 * Math.sin(T * 4)); ctx.globalCompositeOperation = 'source-over';
        img(ic, D.x, y, 7, 7); ctx.save(); ctx.setTransform(V.s, 0, 0, V.s, sx(D.x), sy(y + 10)); Pix.text(ctx, Game.REWARDS[D.reward], 0, 0, { col: '#ffe9a8', outline: '#140c14', align: 'center' }); ctx.restore(); } }
    // en el suelo: charcos de la Alquimista, quemaduras, escarcha, círculos de los poderes, la Ascensión (lienzo chico)
    if (typeof Poderes !== 'undefined') low(gc, gg, g => { if (typeof AmaruJefe !== 'undefined') AmaruJefe.drawGround(g); if (G.sub) Subida.drawGround(g); const n = Poderes.drawGround(g, api); return Bravas.suelo(g) > 0 ? true : n; });
    if (typeof Torre !== 'undefined') Torre.drawLow(img);
    if (typeof Reglas !== 'undefined') Reglas.drawLow(ctx, V, sx, sy);
    // sombras y aros de los jugadores (en el suelo)
    for (const p of R.props) if (p.shadow !== 0) img(shadowSpr(p.shadow || 12), p.x, p.y, p.shadow || 12, 4, 0.3);
    const ha = h => (typeof Torre !== 'undefined' ? Torre.heroAlpha(h) : 1) * (h.fall > 0 ? Math.max(0, 1 - h.fall) : 1);
    for (const h of G.heroes) { img(shadowSpr(11 - h.z * 0.08), h.x, h.y, 11, 4, 0.42 * ha(h)); }
    for (const e of G.foes) if (!e.boss && !e.duel && (e.state !== 'enter' || e.alpha > 0.3)) img(shadowSpr((Game.FOE[e.kind] || Game.FOE.golem).shadow), e.x, e.y, (Game.FOE[e.kind] || Game.FOE.golem).shadow, 6, 0.3 * (e.alpha == null ? 1 : e.alpha));
    ctx.globalCompositeOperation = 'lighter'; for (const h of G.heroes) img(spr.ring[h.id], h.x, h.y + 1, 20, 8, 0.85 * ha(h)); ctx.globalCompositeOperation = 'source-over';
    // todo lo que tiene altura, ordenado por profundidad
    const list = [];
    for (const p of R.props) list.push({ y: p.y, k: 'prop', o: p });
    for (const h of G.heroes) list.push({ y: h.y, k: 'hero', o: h });
    for (const e of G.foes) if (!e.duel) list.push({ y: e.y, k: 'foe', o: e });
    for (const l of G.loot) list.push({ y: l.y, k: 'loot', o: l });
    for (const c of G.cauldrons) list.push({ y: c.y, k: 'cauldron', o: c });
    if (typeof Reglas !== 'undefined') for (const o of Reglas.depthItems()) list.push({ y: o.y, k: 'prop', o });
    if (typeof Sotano !== 'undefined') for (const o of Sotano.depthItems()) list.push({ y: o.y, k: 'prop', o });
    if (typeof Poderes !== 'undefined') for (const o of Poderes.depthItems()) list.push({ y: o.y, k: 'prop', o });
    if (typeof AmaruJefe !== 'undefined') for (const o of AmaruJefe.depthItems()) list.push({ y: o.y, k: 'prop', o });
    if (typeof LoboJefe !== 'undefined') for (const o of LoboJefe.depthItems()) list.push({ y: o.y, k: 'prop', o });
    if (typeof SimurghJefe !== 'undefined') for (const o of SimurghJefe.depthItems()) list.push({ y: o.y, k: 'prop', o });
    if (typeof ArqJefe !== 'undefined') for (const o of ArqJefe.depthItems()) list.push({ y: o.y, k: 'prop', o });
    if (G.sub) for (const o of Subida.depthItems()) list.push({ y: o.y, k: 'prop', o });
    if (typeof Mascotas !== 'undefined') for (const o of Mascotas.depthItems()) list.push({ y: o.y, k: 'prop', o });
    if (typeof Arena !== 'undefined' && G.duel) for (const o of Arena.depthItems()) list.push({ y: o.y, k: 'prop', o });
    list.sort((a, b) => a.y - b.y);
    for (const it of list) {
      const o = it.o;
      if (it.k === 'prop') { if (o.draw) { o.draw(img, api); continue; } img(o.img, o.x, o.y, o.ox, o.oy); const FR = o.star && R.starFire ? R.starFire : R.fire; if (o.fire === 'camp') { for (const [dx, dy, k] of [[-6, -1, 0], [6, 0, 2], [0, -3, 4]]) img(R.fire[Math.floor(T * 11 + k) % 6], o.x + dx, o.y + dy - 4, 9, 25); } else if (o.fire) img(FR[Math.floor(T * 11 + o.x) % 6], o.x, o.y - (o.fireY || 22), 9, 25); }
      else if (it.k === 'hero') { const a = ha(o), cl = typeof Torre !== 'undefined' && Torre.heroClip(o); if (a <= 0.02) continue;
        if (a < 1 || cl) { ctx.save(); if (cl) { ctx.beginPath(); ctx.rect(sx(cl[0]), sy(cl[1]), cl[2] * V.s, cl[3] * V.s); ctx.clip(); } amul = a; drawHero(o); amul = 1; ctx.restore(); } else drawHero(o); }
      else if (it.k === 'foe') drawFoe(o);
      else if (it.k === 'cauldron') { const a = Math.min(1, (o.life - o.t) / 0.4, o.t / 0.15); img(shadowSpr(12), o.x, o.y, 12, 4, 0.35 * a); img(spr.caldron, o.x, o.y - Math.max(0, 0.15 - o.t) * 80, 13, 20, a); }
      else { const b = Math.sin(T * 6 + o.x) * 1.5; if (o.kind === 'part') img(spr.part, o.x, o.y - o.z - 4 + b, 4, 10); else img(spr.coin[Math.floor(T * 10 + o.x) % 4], o.x, o.y - o.z - 2 + b, 4, 7); }
    }
    if (typeof Torre !== 'undefined') Torre.drawDarts(ctx, V, sx, sy);
    // proyectiles
    ctx.save(); ctx.setTransform(V.s, 0, 0, V.s, Math.round(-V.cx * V.s), Math.round(-V.cy * V.s));
    for (const r of G.shots) {
      if (r.k === 'arrow') { const l = Math.hypot(r.vx, r.vy), dx = r.vx / l, dy = r.vy / l, n = r.pierce ? 15 : 11;
        for (let i = 0; i < n; i++) { ctx.fillStyle = i < 2 ? (r.pierce ? '#ffffff' : '#e6f4ff') : i > n - 3 ? '#e8e0cc' : r.pierce ? '#9fd8ff' : '#a07a4a'; ctx.fillRect(Math.round(r.x - dx * i), Math.round(r.y - dy * i), 1, r.bolt ? 2 : 1); }
        if (r.bolt) { ctx.fillStyle = '#c8d4e0'; ctx.fillRect(Math.round(r.x - 1), Math.round(r.y - 1), 3, 3); } }
      else if (r.k === 'dart') { const l = Math.hypot(r.vx, r.vy) || 1, dx = r.vx / l, dy = r.vy / l; for (let i = 0; i < 6; i++) { ctx.fillStyle = i < 2 ? '#d8ff9a' : i > 4 ? '#ff8a6a' : '#7a5a34'; ctx.fillRect(Math.round(r.x - dx * i), Math.round(r.y - dy * i), 1, 1); } }
      else if (r.k === 'gust') { const f = Math.sign(r.vx) || 1, a = Math.min(1, (r.life || 0.4) / 0.2);
        for (let k = 0; k < 3; k++) { ctx.globalAlpha = (0.85 - k * 0.25) * a; ctx.fillStyle = k ? '#cfe8ff' : '#ffffff'; const x = Math.round(r.x - f * k * 5);
          for (let j = -6; j <= 6; j++) ctx.fillRect(x + Math.round(f * (36 - j * j) / 12), Math.round(r.y - 22 + j * 1.4), 1, 1); } ctx.globalAlpha = 1; }
      else if (r.k === 'rain') { ctx.fillStyle = '#e8e0cc'; for (let i = 0; i < 7; i++) ctx.fillRect(Math.round(r.x), Math.round(r.y - r.z - i), 1, 1); ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(r.x), Math.round(r.y - r.z), 1, 1); }
    }
    ctx.restore();
    for (const r of G.shots) if (r.k === 'ring') { img(shadowSpr(6), r.x, r.y + 24, 6, 3, 0.3); img(spr.chak[Math.floor((r.rot || 0) * 1.3) % 4], r.x, r.y, 7.5, 7.5); }
    for (const r of G.shots) if (r.k === 'flask' || r.k === 'crystal') { img(shadowSpr(r.amph ? 6 : 3), r.x, r.y, r.amph ? 6 : 3, 2, 0.3); const f = r.amph ? spr.amph : spr.flask[r.k === 'crystal' ? 2 : 0];
      ctx.save(); ctx.translate(sx(r.x), sy(r.y - r.z)); ctx.rotate(Math.round((r.rot || 0) / (PI / 2)) * PI / 2); ctx.drawImage(f, -f.width / 2 * V.s, -f.height / 2 * V.s, f.width * V.s, f.height * V.s); ctx.restore(); }
    // encima (lienzo chico, mezcla normal): humo, vapor, esquirlas, pedazos, gotas
    low(pc, pg, g => { const n = FX.drawShapes(g, false), u = typeof Poderes !== 'undefined' && Poderes.drawOver(g, api); return n || u ? true : false; });
    FX.drawParts(ctx, V, false);
    // luz
    lightMap(T);
    ctx.globalCompositeOperation = 'multiply'; ctx.imageSmoothingEnabled = true;
    ctx.drawImage(lc, Math.round((Math.floor(V.cx / 2) * 2 - V.cx) * V.s), Math.round((Math.floor(V.cy / 2) * 2 - V.cy) * V.s), lc.width * 2 * V.s, lc.height * 2 * V.s);
    ctx.imageSmoothingEnabled = false;
    // capa de efectos en pixel art (aditiva, después de la luz: los poderes brillan también a oscuras)
    low(fxc, fxg, g => { FX.drawLow(g); Bravas.drawLow(g); Boss.drawLow(g); EsfingeJefe.drawLow(g); NagaJefe.drawLow(g); AmaruJefe.drawLow(g); LoboJefe.drawLow(g); SimurghJefe.drawLow(g); ArqJefe.drawLow(g); if (G.sub) Subida.drawLow(g); if (G.fin && typeof Final !== 'undefined') Final.drawLow(g); if (typeof Poderes !== 'undefined') Poderes.drawAdd(g, api); FX.drawShapes(g, true); }, 'lighter');
    // brillos aditivos
    ctx.globalCompositeOperation = 'lighter';
    if (typeof Poderes !== 'undefined') Poderes.glow(glowAt, api);
    if (G.sub) Subida.glow(glowAt);
    for (const p of R.props) if (p.fire) { const f = 0.85 + 0.15 * Math.sin(T * 13 + p.x), camp = p.fire === 'camp'; glowAt(p.star ? '#8fa8ff' : '#ff9a40', p.x, p.y - (camp ? 14 : (p.fireY || 22) + 8), (camp ? 60 : 34) * f, 0.9); glowAt(p.star ? '#e0e8ff' : '#ffd080', p.x, p.y - (camp ? 16 : (p.fireY || 22) + 10), camp ? 20 : 12, 0.8); }
    for (const e of G.foes) { if (e.state === 'die' || e.boss || e.duel) continue; const fr = frameOf(Beast.sets[e.kind], 'idle', 0, true); const eyes = fr.eyes || [];
      for (const [ex, ey] of eyes) glowAt((Game.FOE[e.kind] || Game.FOE.golem).eye, e.x + (e.face > 0 ? ex + 1 : -ex - 1), e.y + ey, 7, 0.8 * (e.alpha == null ? 1 : e.alpha)); }
    for (const l of G.loot) glowAt(l.kind === 'part' ? '#a070ff' : '#ffc850', l.x, l.y - l.z - 6, 10, 0.7);
    if (typeof Torre !== 'undefined') Torre.glow(glowAt);
    for (const r of G.shots) { if (r.k === 'arrow') glowAt(r.pierce ? '#e0f6ff' : '#9fd8ff', r.x, r.y, r.pierce ? 10 : 6, 0.6); else if (r.k === 'flask') glowAt('#7fffb0', r.x, r.y - r.z, 8, 0.7); else if (r.k === 'dart') glowAt('#b8ff80', r.x, r.y, 5, 0.5); else if (r.k === 'ring') glowAt('#ffe6a0', r.x, r.y, 9, 0.45); else if (r.k === 'gust') glowAt('#cfe8ff', r.x, r.y - 22, 12, 0.35); else if (r.k === 'crystal') glowAt('#9fe8ff', r.x, r.y - r.z, 9, 0.8); }
    for (const o of FX.fx) { if (o.k === 'bolt') for (const p of o.pts) glowAt('#6fb8ff', p.x, p.y, 40, 0.9 * (1 - o.t / o.life)); if (o.k === 'spark') glowAt('#fff0c0', o.x, o.y, 14, 1 - o.t / o.life); }
    FX.drawParts(ctx, V, true);
    // rayos de sol que entran en diagonal
    if (R.sun && FX.budget > 0.6) sunShafts(T); // (si el aparato va lento, sin rayos de sol)
    ctx.globalCompositeOperation = 'source-over'; Bravas.senales(img, glowAt, ctx);
    if (G.sub) Subida.drawTop(ctx, V);
    if (typeof AmaruJefe !== 'undefined') AmaruJefe.drawTop(ctx, V);
    if (typeof SimurghJefe !== 'undefined') SimurghJefe.drawTop(ctx, V);
    if (typeof LoboJefe !== 'undefined') LoboJefe.drawFog(ctx, V); // la ventisca del Gran Lobo tapa el mundo, no los textos ni los botones
    if (!Render.foto) FX.drawTexts(ctx, V);
    grade(R);
    if (Render.foto) return; // (el álbum: el cuadro limpio, sin letreros ni barras)
    if (typeof Torre !== 'undefined') Torre.drawTop(ctx, V, sx, sy);
    for (const i of [0, 1]) if (G.hurtFlash[i] > 0 && G.ctrl[i] === 'human') { const vg = ctx.createRadialGradient(V.Wd / 2, V.Hd / 2, Math.min(V.Wd, V.Hd) * 0.35, V.Wd / 2, V.Hd / 2, Math.max(V.Wd, V.Hd) * 0.7); vg.addColorStop(0, 'rgba(160,0,0,0)'); vg.addColorStop(1, `rgba(170,10,20,${G.hurtFlash[i] * 1.2})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, V.Wd, V.Hd); }
    if (G.sub) Subida.drawHud(ctx, V);
    if (G.boss && G.boss.kind === 'sphinx') EsfingeJefe.drawHud(ctx, V);
    if (G.banner && !Render.quiet) banner(G.banner);
    if (G.flash > 0) { ctx.fillStyle = `rgba(200,230,255,${G.flash * 1.2})`; ctx.fillRect(0, 0, V.Wd, V.Hd); }
    if (typeof Poderes !== 'undefined') Poderes.screen(ctx, V);
  }
  function glowAt(col, x, y, r, a) { ctx.globalAlpha = a; ctx.drawImage(FX.glow(col), sx(x - r), sy(y - r), r * 2 * V.s, r * 2 * V.s); ctx.globalAlpha = 1; }
  const LOOP = { idle: 1, run: 1, charge: 1, whirl: 5, brew: 2 };
  function heroFrame(h, anim, at) { const set = h.spr, lp = LOOP[anim]; return frameOf(set, anim, lp && lp > 1 ? at * lp : at, !!lp || !(anim in Game.ADUR)); }
  function drawHero(h) {
    const G = Game.G, set = h.spr;
    if (h.down) {
      const fr = set.hurt[1]; ctx.save(); ctx.translate(sx(h.x), sy(h.y - 3)); ctx.rotate(h.face > 0 ? -PI / 2 : PI / 2); const c = h.face > 0 ? fr.r : fr.l;
      ctx.drawImage(c, (h.face > 0 ? -Hero.OX + 4 : -(Hero.FW - Hero.OX) - 4) * V.s, (-Hero.OY + 30) * V.s, c.width * V.s, c.height * V.s); ctx.restore(); if (G.duel) return;
      const o = G.heroes[1 - h.id], col = Col.str(o.P.ring);
      ctx.lineWidth = Math.max(2, V.s); ctx.strokeStyle = 'rgba(20,12,20,0.7)'; ctx.beginPath(); ctx.arc(sx(h.x), sy(h.y - 24), 9 * V.s, 0, TAU); ctx.stroke();
      ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(sx(h.x), sy(h.y - 24), 9 * V.s, -PI / 2, -PI / 2 + TAU * h.revive); ctx.stroke();
      ctx.save(); ctx.setTransform(V.s, 0, 0, V.s, sx(h.x), sy(h.y - 28)); Pix.text(ctx, '+', 0, 0, { col, outline: '#140c14', align: 'center' }); ctx.restore();
      return;
    }
    const fr = heroFrame(h, h.anim, h.at);
    let rise = h.z - (h.sink || 0) * 14; if (G.asc) rise += Math.min(1, G.asc.t / 0.35) * 18 * (G.asc.t < 2.3 ? 1 : Math.max(0, (2.7 - G.asc.t) / 0.4));
    for (const o of G.ghosts) if (o.h === h) { const gf = heroFrame(h, o.anim, o.at); ctx.globalCompositeOperation = 'lighter'; drawFlip(gf.w, o.x, o.y - o.z, o.face, 0.35 * (1 - o.t / 0.25)); ctx.globalCompositeOperation = 'source-over'; }
    const blink = h.hurt > 0 && Math.floor(G.time * 30) % 2 === 0;
    img(h.face > 0 ? fr.r : fr.l, h.x, h.y - rise, h.face > 0 ? Hero.OX : Hero.FW - Hero.OX, Hero.OY, h.inv > 0 && !blink && h.hurt <= 0 && h.dash <= 0 && !h.fly ? 0.75 : null);
    if (blink) drawFlip(fr.w, h.x, h.y - rise, h.face, 0.7);
    if (h.block > 0) { ctx.globalCompositeOperation = 'lighter'; glowAt('#ffd070', h.x + h.face * 12, h.y - 30, 26, 0.35 + 0.15 * Math.sin(G.time * 20)); ctx.globalCompositeOperation = 'source-over'; }
    if (h.crystal > 0) { ctx.globalCompositeOperation = 'lighter'; drawFlip(fr.w, h.x, h.y - rise, h.face, 0.18 + 0.1 * Math.sin(G.time * 8)); glowAt('#9fe8ff', h.x, h.y - 28 - rise, 30, 0.35); ctx.globalCompositeOperation = 'source-over'; }
    if (h.anim === 'charge') { ctx.globalCompositeOperation = 'lighter'; glowAt('#cfeeff', h.x + h.face * 22, h.y - 34, 10 + 4 * Math.sin(G.time * 30), 0.9); ctx.globalCompositeOperation = 'source-over'; }
    if (G.duel) { const e = Arena.sombraDe(h.id); if (e && !h.down && typeof Poderes !== 'undefined') Poderes.foeOver(e, h.face > 0 ? fr.r : fr.l, h.face > 0 ? Hero.OX : Hero.FW - Hero.OX, Hero.OY + rise, api); }
    if (typeof Poderes !== 'undefined') Poderes.heroOver(h, fr, rise, api);
  }
  function drawFlip(c, x, y, face, a) { ctx.save(); ctx.globalAlpha = a * amul; ctx.translate(sx(x), sy(y)); ctx.scale(face, 1); ctx.drawImage(c, -Hero.OX * V.s, -Hero.OY * V.s, c.width * V.s, c.height * V.s); ctx.restore(); }
  function drawBoss(e) {
    if (e.kind === 'sphinx') return drawArt(e, Esfinge);
    if (e.kind === 'naga') return NagaJefe.drawBody(img, e);
    if (e.kind === 'nhead') return NagaJefe.drawHead(img, e);
    if (e.kind === 'amaru') return;
    if (e.kind === 'fenrir') return drawArt(e, GranLobo);
    if (e.kind === 'simurgh') return SimurghJefe.drawBird(img, e, (x, y, a) => img(shadowSpr(46), x, y, 46, 8, a));
    if (e.kind === 'arq') return drawArt(e, Arquitecto);
    if (e.kind === 'qpil') return ArqJefe.drawPillar(img, e);
    if (e.kind === 'ahead') return AmaruJefe.drawHead(img, e, (x, y, a) => img(shadowSpr(18), x, y, 18, 6, a));
    const S = Lamassu.init()[e.phase === 2 ? 'g' : 'n'], loopy = e.anim === 'walk' || e.anim === 'idle' || e.anim === 'charge' || e.anim === 'stun' || e.anim === 'wind';
    const fr = frameOf(S, e.anim, loopy ? e.at * (e.anim === 'charge' ? 3 : 1.2) : e.t / (e.anim === 'die' ? 2 : e.anim === 'rear' ? 0.75 : 0.6), loopy);
    const a = e.alpha == null ? 1 : clamp(e.alpha, 0, 1), ox = e.face > 0 ? Lamassu.OX : Lamassu.FW - Lamassu.OX;
    img(shadowSpr(40), e.x, e.y, 40, 8, 0.4 * a);
    if (!(typeof Poderes !== 'undefined' && Poderes.bossBody(e, fr, ox, Lamassu.OY, 0, a, api))) img(e.face > 0 ? fr.r : fr.l, e.x, e.y, ox, Lamassu.OY, a);
    if (e.hurt > 0) img(e.face > 0 ? fr.wr : fr.wl, e.x, e.y, ox, Lamassu.OY, Math.min(1, e.hurt / 0.12) * 0.7);
    if (typeof Poderes !== 'undefined' && e.state !== 'die') Poderes.foeOver(e, e.face > 0 ? fr.r : fr.l, ox, Lamassu.OY, api);
  }
  // jefe con su módulo de arte (Esfinge…): LOOP = animaciones en bucle (velocidad), DUR = las de una vez (segundos)
  function drawArt(e, A) {
    const S = A.init()[e.phase >= 2 ? 'g' : 'n'], lp = A.LOOP[e.anim], fr = lp ? frameOf(S, e.anim, e.at * lp, true) : frameOf(S, e.anim, e.t / (A.DUR[e.anim] || 0.6), false);
    const a = e.alpha == null ? 1 : clamp(e.alpha, 0, 1), ox = e.face > 0 ? A.OX : A.FW - A.OX, lift = e.anim === 'leap' ? Math.sin(Math.min(1, e.t / 0.55) * PI) * 40 : 0;
    img(shadowSpr(Math.max(24, 46 - lift * 0.3)), e.x, e.y, Math.max(24, 46 - lift * 0.3), 8, 0.4 * a);
    if (!(typeof Poderes !== 'undefined' && Poderes.bossBody(e, fr, ox, A.OY, lift, a, api))) img(e.face > 0 ? fr.r : fr.l, e.x, e.y - lift, ox, A.OY, a);
    if (e.hurt > 0) img(e.face > 0 ? fr.wr : fr.wl, e.x, e.y - lift, ox, A.OY, Math.min(1, e.hurt / 0.12) * 0.7);
    if (typeof Poderes !== 'undefined' && e.state !== 'die') Poderes.foeOver(e, e.face > 0 ? fr.r : fr.l, ox, A.OY + lift, api);
  }
  function drawFoe(e) {
    if (e.boss) return drawBoss(e);
    const set = Beast.sets[e.kind], loopy = e.anim === 'walk' || e.anim === 'idle';
    const dur = e.anim === 'wind' ? (Game.FOE[e.kind] || Game.FOE.golem).wa : e.anim === 'atk' ? 0.3 : 1;
    const fr = loopy ? frameOf(set, e.anim, e.at * (e.anim === 'walk' ? 1.4 : 0.8), true) : frameOf(set, e.anim, e.t / dur, false);
    const a = e.alpha == null ? 1 : clamp(e.alpha, 0, 1), ox = e.face > 0 ? Beast.OX : Beast.FW - Beast.OX;
    const dy = e.state === 'enter' ? (1 - a) * 8 : 0;
    if (e.state === 'die' && typeof Poderes !== 'undefined' && Poderes.foeDie(e, fr, ox, Beast.OY, api)) return; // se deshace en pixeles
    img(e.face > 0 ? fr.r : fr.l, e.x, e.y + dy, ox, Beast.OY, a);
    if (e.hurt > 0) img(e.face > 0 ? fr.wr : fr.wl, e.x, e.y, ox, Beast.OY, Math.min(1, e.hurt / 0.12) * 0.9);
    if (typeof Poderes !== 'undefined' && e.state !== 'die') Poderes.foeOver(e, e.face > 0 ? fr.r : fr.l, ox, Beast.OY, api);
    if (e.br && e.state !== 'die') Bravas.over(e, img, glowAt, ctx);
    if (e.mark > 0 && e.state !== 'die') { const y = e.y - (Game.FOE[e.kind] || Game.FOE.golem).markY + Math.sin(Game.G.time * 6) * 1.5; ctx.save(); ctx.setTransform(V.s, 0, 0, V.s, sx(e.x), sy(y)); ctx.fillStyle = '#ff6a4a'; ctx.fillRect(-1, -3, 2, 1); ctx.fillRect(-3, -1, 1, 2); ctx.fillRect(2, -1, 1, 2); ctx.fillRect(-1, 2, 2, 1); ctx.fillStyle = '#ffe0d0'; ctx.fillRect(0, 0, 1, 1); ctx.restore(); }
    if (e.state !== 'die' && e.hp < e.max) { const w = 22, x = Math.round(e.x - w / 2), y = Math.round(e.y + 4); ctx.fillStyle = 'rgba(20,10,16,0.8)'; ctx.fillRect(sx(x - 1), sy(y - 1), (w + 2) * V.s, 3 * V.s); ctx.fillStyle = '#e04a3a'; ctx.fillRect(sx(x), sy(y), Math.max(0, Math.round(w * e.hp / e.max)) * V.s, V.s); ctx.fillStyle = '#ff9a7a'; ctx.fillRect(sx(x), sy(y), Math.max(0, Math.round(w * e.hp / e.max)) * V.s, Math.max(1, V.s >> 1)); }
  }
  function lightMap(T) {
    const G = Game.G, R = G.room, w = lc.width, h = lc.height, ox = Math.floor(V.cx / 2) * 2, oy = Math.floor(V.cy / 2) * 2;
    const dim = G.asc ? Math.min(1, G.asc.t / 0.35) * (G.asc.t > 2.3 ? Math.max(0, (2.7 - G.asc.t) / 0.4) : 1) * 0.55 : 0; // la Ascensión oscurece la sala
    lg.globalCompositeOperation = 'source-over'; lg.fillStyle = Col.str((G.sub ? R.ambient.map(v => Math.round(v * Subida.amb())) : R.ambient).map(v => v * (1 - dim))); lg.fillRect(0, 0, w, h);
    lg.globalCompositeOperation = 'lighter';
    const L = (x, y, r, c, a) => { const X = (x - ox) / 2, Y = (y - oy) / 2, rr2 = r / 2; if (!(X >= -rr2 && Y >= -rr2 && X <= w + rr2 && Y <= h + rr2)) return; /* (también descarta una luz sin lugar) */
      const gr = lg.createRadialGradient(X, Y, 0, X, Y, rr2); gr.addColorStop(0, Col.str(c, a)); gr.addColorStop(1, Col.str(c, 0)); lg.fillStyle = gr; lg.fillRect(X - rr2, Y - rr2, rr2 * 2, rr2 * 2); };
    for (const l of R.lights) L(l.x, l.y, l.r * (l.flick ? 0.92 + 0.08 * Math.sin(T * 12 + l.x) : 1), l.c, l.a);
    for (const hh of G.heroes) L(hh.x, hh.y - 24, 70, hh.P.ring, 0.22);
    for (const o of FX.fx) { if (o.k === 'bolt') for (const p of o.pts) L(p.x, p.y, 130, [120, 190, 255], 0.8 * (1 - o.t / o.life)); }
    if (G.poolFlash) { const p = G.poolFlash.p; L(p.x, p.y, 140, [120, 200, 255], G.poolFlash.t * 1.6); }
    if (G.sub) { Subida.lights(L); Subida.bands(lg, ox, oy, w, h); }
    if (G.fin && typeof Final !== 'undefined') Final.lights(L);
    if (typeof Sotano !== 'undefined') Sotano.lights(L);
    for (const c of G.cauldrons) L(c.x, c.y - 8, 90, [120, 255, 160], 0.45); for (const p of G.pools) if (p.k !== 'smoke') L(p.x, p.y, p.r * 2.4, [80, 220, 130], 0.25);
    FX.drawLights(L); Bravas.lights(L); if (typeof Poderes !== 'undefined') Poderes.lights(L); if (typeof AmaruJefe !== 'undefined') AmaruJefe.lights(L); if (typeof LoboJefe !== 'undefined') LoboJefe.lights(L); if (typeof SimurghJefe !== 'undefined') SimurghJefe.lights(L); if (typeof ArqJefe !== 'undefined') ArqJefe.lights(L);
  }
  function sunShafts(T) {
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 4; i++) { const x = 90 + i * 150 + Math.sin(T * 0.2 + i) * 6, y0 = Room.WALL - 20, y1 = Room.FRONT;
      const g0 = ctx.createLinearGradient(0, sy(y0), 0, sy(y1)); const a = 0.09 + 0.03 * Math.sin(T * 0.5 + i * 2);
      g0.addColorStop(0, `rgba(255,226,160,${a})`); g0.addColorStop(1, 'rgba(255,226,160,0)'); ctx.fillStyle = g0;
      ctx.beginPath(); ctx.moveTo(sx(x), sy(y0)); ctx.lineTo(sx(x + 34), sy(y0)); ctx.lineTo(sx(x + 34 + 110), sy(y1)); ctx.lineTo(sx(x + 60), sy(y1)); ctx.closePath(); ctx.fill(); }
  }
  function grade(R) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (FX.budget > 0.6) { ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = Col.str(R.grade.tint, R.grade.amt * 4); ctx.fillRect(0, 0, V.Wd, V.Hd); } // (el tono de color: lo primero que se apaga si va lento)
    ctx.globalCompositeOperation = 'source-over';
    const vg = ctx.createRadialGradient(V.Wd / 2, V.Hd / 2, Math.min(V.Wd, V.Hd) * 0.42, V.Wd / 2, V.Hd / 2, Math.max(V.Wd, V.Hd) * 0.72);
    vg.addColorStop(0, 'rgba(8,4,14,0)'); vg.addColorStop(1, `rgba(8,4,14,${R.grade.vig})`); ctx.fillStyle = vg; ctx.fillRect(0, 0, V.Wd, V.Hd);
  }
  function banner(b) { // el letrero grande: letra de inscripción en pixeles, sobre una franja oscura con su filete
    const p = b.t / b.life, a = clamp(Math.min(b.t / 0.16, (b.life - b.t) / Math.max(0.2, b.life * 0.22)), 0, 1), W = V.Wd, H = V.Hd, u = IU.U(), y = Math.round(H * 0.3); if (a <= 0) return; void p;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a;
    const tam = Math.min(H * 0.078, W * 0.044) / V.dpr, fs = tam * V.dpr, gw = W * 0.5, gr = ctx.createLinearGradient(W / 2 - gw, 0, W / 2 + gw, 0); gr.addColorStop(0, 'rgba(10,6,14,0)'); gr.addColorStop(0.3, 'rgba(10,6,14,0.62)'); gr.addColorStop(0.7, 'rgba(10,6,14,0.62)'); gr.addColorStop(1, 'rgba(10,6,14,0)');
    ctx.fillStyle = gr; ctx.fillRect(0, y - fs * 1.12, W, fs * 1.62); IU.regla(ctx, W / 2, y - fs * 1.12, W * 0.72 * (0.6 + 0.4 * a)); IU.regla(ctx, W / 2, y + fs * 0.5, W * 0.72 * (0.6 + 0.4 * a));
    IU.titulo(ctx, b.s, W / 2 + (b.t < 0.16 ? (1 - a) * 24 * V.dpr : 0), y, tam, { max: W * 0.92 }); ctx.restore(); void u;
  }

  function calidad(q) { modoQ = q; nivel = 0; malT = 0; FX.limites(q === 'alta' ? 1 : 0.45, q === 'baja' ? 0.45 : q === 'media' ? 0.8 : 1); if (V.W) resize(V.W, V.H); }
  return { init, resize, calidad, get nivel() { return nivel; }, draw, V, rewIcon: r => spr.rew[r], get ctx() { return ctx; } };
})();
