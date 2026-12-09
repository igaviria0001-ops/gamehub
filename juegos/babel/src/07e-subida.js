/* =========================================================================
   LA SUBIDA — vencido el jefe, el piso del jefe se suelta y sube como un
   ascensor por dentro de la torre (unos 50 segundos). Criaturas saltan a la
   plataforma. Tres veces se traba uno de los tornos de la cadena: los dos
   tienen que ir juntos a ese torno y apretar PAREJA para destrabarlo.
   Mientras está trabado no se sube y llegan más criaturas.
   ========================================================================= */
const Subida = (() => {
  const G = Game.G;
  let facade = null, winch = null, cog = null;
  /* ---------- arte ---------- */
  function bakeArt() {
    // fachada interior de la torre que pasa hacia abajo detrás de la plataforma
    const W = 672, H = 240;
    facade = Pix.bake(W, H, g => {
      const q = mulberry(5);
      g.fillStyle = Pal.c('stone', 1); g.fillRect(0, 0, W, H);
      for (let y = 0, row = 0; y < H; y += 10, row++) for (let x = -(row % 2) * 12; x < W; x += 24) {
        g.fillStyle = Pal.c('stone', q() < 0.18 ? 0 : q() < 0.85 ? 1 : 2); g.fillRect(x + 1, y + 1, 22, 8); g.fillStyle = Pal.c('stone', 3); g.fillRect(x + 1, y + 1, 22, 1); }
      // cornisas que marcan los pisos
      for (const y of [0, 120]) { g.fillStyle = Pal.c('stone', 0); g.fillRect(0, y + 6, W, 3); g.fillStyle = Pal.c('stone', 3); g.fillRect(0, y, W, 6); g.fillStyle = Pal.c('stone', 4); g.fillRect(0, y, W, 1);
        g.fillStyle = Pal.c('glaze', 2); for (let x = 4; x < W; x += 16) g.fillRect(x, y + 2, 8, 2); }
      // ventanas con luz de antorcha
      for (let k = 0; k < 9; k++) { const x = 40 + k * 76 + (q() - 0.5) * 20, y = k % 2 ? 40 : 160;
        g.fillStyle = Pal.c('stone', 0); g.fillRect(x - 12, y - 4, 24, 40);
        g.fillStyle = '#0c0a14'; g.beginPath(); g.moveTo(x - 9, y + 34); g.lineTo(x - 9, y + 8); g.arc(x, y + 8, 9, PI, 0); g.lineTo(x + 9, y + 34); g.closePath(); g.fill();
        g.fillStyle = '#ff9a40'; g.fillRect(x - 6, y + 14, 12, 20); g.fillStyle = '#ffd890'; g.fillRect(x - 3, y + 20, 6, 14);
        g.fillStyle = Pal.c('gold', 3); g.fillRect(x - 12, y + 34, 24, 2); }
      // enredaderas
      for (let i = 0; i < 8; i++) { const x = q() * W, y = q() * H; for (let k = 0; k < 26; k++) { g.fillStyle = Pal.c('leaf', 1 + (k % 3)); g.fillRect(Math.round(x + Math.sin(k * 0.6) * 4 + (q() - 0.5) * 6), Math.round(y + k * 2), 3, 2); } }
    }, { pal: Pal.set('stone', 'gold', 'leaf', 'glaze').concat([[12, 10, 20], [255, 154, 64], [255, 216, 144]]), dither: 0.25, outline: false, alpha: 1, pop: 0.12 });
    // torno de bronce: base de piedra, dos postes y el tambor con la cadena
    winch = Pix.bake(34, 30, g => {
      g.fillStyle = Pal.c('stone', 1); g.fillRect(2, 20, 30, 9); g.fillStyle = Pal.c('stone', 3); g.fillRect(2, 20, 30, 2); g.fillStyle = Pal.c('glaze', 2); g.fillRect(4, 24, 26, 2);
      for (const x of [5, 26]) { g.fillStyle = Pal.c('bronze', 2); g.fillRect(x, 6, 4, 15); g.fillStyle = Pal.c('bronze', 4); g.fillRect(x, 6, 1, 15); g.fillStyle = Pal.c('gold', 4); g.fillRect(x - 1, 5, 6, 2); }
      g.fillStyle = Pal.c('wood', 2); g.fillRect(9, 9, 16, 9); g.fillStyle = Pal.c('wood', 3); g.fillRect(9, 9, 16, 2);
      g.fillStyle = Pal.c('steel', 2); for (let x = 10; x < 25; x += 3) g.fillRect(x, 11, 2, 6); g.fillStyle = Pal.c('steel', 4); for (let x = 10; x < 25; x += 3) g.fillRect(x, 11, 1, 2);
    }, { pal: Pal.set('stone', 'bronze', 'gold', 'wood', 'steel', 'glaze'), dither: 0, outline: true, rim: 0.3 });
    // rueda dentada del costado, 4 cuadros girando
    cog = [0, 1, 2, 3].map(f => Pix.bake(16, 16, g => {
      g.translate(8, 8); g.rotate(f * PI / 16);
      g.fillStyle = Pal.c('gold', 2); for (let k = 0; k < 8; k++) { g.save(); g.rotate(k * PI / 4); g.fillRect(-1.5, -7.5, 3, 3); g.restore(); }
      g.beginPath(); g.arc(0, 0, 5.4, 0, TAU); g.fill(); g.fillStyle = Pal.c('gold', 4); g.beginPath(); g.arc(0, 0, 4, 0, TAU); g.fill();
      g.fillStyle = Pal.c('bronze', 1); g.beginPath(); g.arc(0, 0, 1.6, 0, TAU); g.fill();
    }, { pal: Pal.set('gold', 'bronze'), dither: 0, outline: true, rim: 0.4 }));
  }
  /* ---------- empezar ---------- */
  function start(puppet) {
    if (!facade) bakeArt();
    const R = G.room, [x0, x1, y0, y1] = R.bounds;
    const dev = [{ x: x0 + 46, y: y0 + 70 }, { x: x1 - 46, y: y0 + 70 }, { x: R.RW / 2, y: y0 + 16 }];
    G.sub = { t: 0, T: 48, prog: 0, jamAt: [0.24, 0.53, 0.8], jam: null, fixed: 0, spawnT: 2.5, done: false, y: 0, chain: 0, dev };
    dev.forEach((d, i) => R.props.push({ x: d.x, y: d.y, img: winch, ox: 17, oy: 27, shadow: 16, draw: (img) => drawDevice(img, i) }));
    for (const D of R.doors) D.open = false; G.cleared = false;
    if (puppet) return;
    G.banner = { s: 'LA SUBIDA', t: 0, life: 2.4 }; G.shake = 6;
    FX.text(R.RW / 2, y0 + 120, 'SI SE TRABA UN TORNO: LOS DOS + PAREJA', '#9fe8ff', true);
  }
  Game.startSubida = start;
  Game.onFloorEnd = () => { const n = G.floor.n + 1, w = { babilonia: 'Babilonia', egipto: 'Egipto', angkor: 'Angkor', andes: 'Los Andes', norte: 'Escandinavia', persia: 'Persia', cima: 'La Cima' }[Game.floorPlan(n, G.floor.seed).world];
    G.trans = { ph: 'out', t: 0, door: null, fn: () => Game.nextFloor(), card: { k: 'camp', title: 'PISO ' + n, sub: w + ' · el campamento' } }; };
  /* ---------- cada cuadro ---------- */
  function update(sim, real) {
    const S = G.sub; if (!S || S.done && S.t > S.T + 9) return;
    const jammed = S.jam != null, R = G.room;
    if (!jammed && !S.done) { S.t += sim; S.prog = Math.min(1, S.t / S.T); }
    const v = jammed ? 0 : S.done ? Math.max(0, 70 - (S.t - S.T) * 60) : 70;
    S.y += sim * v; S.chain += sim * v * 0.6; if (S.done) S.t += sim; if (v > 20) G.shake = Math.max(G.shake, 0.7);
    if (!jammed && !S.done && S.fixed < 3 && S.prog >= S.jamAt[S.fixed]) { S.jam = S.fixed; G.shake = 9; G.banner = { s: '¡SE TRABÓ UN TORNO!', t: 0, life: 1.8 };
      const d = S.dev[S.jam]; FX.burst(d.x, d.y, 18, 16, ['#ffb040', '#ffe080', '#ffffff'], 140, { add: true, g: 300 }); FX.add({ k: 'ring', x: d.x, y: d.y, r0: 4, r1: 40, w: 3, col: 'rgba(255,140,60,A)', life: 0.4 }); }
    // la máquina va al torno trabado
    if (S.jam != null) { const d = S.dev[S.jam];
      for (const h of G.heroes) if (G.ctrl[h.id] === 'ai' && !h.down && dist(h, d) > 30) h.goTo = { x: d.x + (h.id ? 16 : -16), y: d.y + 12, t: 0.4 };
      if (G.heroes.every(h => G.ctrl[h.id] === 'ai' || h.down) && G.heroes.every(h => h.down || dist(h, d) < 44)) { S.aiFix = (S.aiFix || 0) + sim; if (S.aiFix > 0.6) { S.aiFix = 0; fix(); } }
    }
    // criaturas que saltan a la plataforma
    if (!S.done) { S.spawnT -= sim; const alive = G.foes.filter(f => f.state !== 'die').length;
      if (S.spawnT <= 0 && alive < (jammed ? 6 : 4)) { S.spawnT = jammed ? rr(1.2, 2) : rr(2.4, 3.6); drop(); } }
    if (S.prog >= 1 && !jammed && !S.done) { S.done = true; S.t = S.T; G.banner = { s: '¡LLEGARON AL PISO ' + (G.floor.n + 1) + '!', t: 0, life: 3 }; Game.addLazo(25);
      G.foes.forEach(f => { if (f.state !== 'die') { f.hp = 1; Game.damage(f, 99, Game.mid(), 200, { big: true }); } }); G.shake = 6;
      Game.later(3, () => { if (Game.onFloorEnd) Game.onFloorEnd(); }); }
    void real;
  }
  // lo que solo se ve (cada aparato por su cuenta): polvo que cae (se siente que la plataforma sube) y chispas del torno trabado
  function cosmetic(real, sim) {
    const S = G.sub, R = G.room; if (!S || !sim) return; const v = S.jam != null ? 0 : S.done ? Math.max(0, 70 - (S.t - S.T) * 60) : 70;
    if (v > 5 && Math.random() < 0.6) FX.cpart({ x: rr(R.bounds[0], R.bounds[1]), y: rr(R.bounds[2], R.bounds[3]), z: rr(120, 200), vx: rr(-4, 4), vy: 0, vz: -v * rr(3, 4.5), g: 0, life: 0.7, col: pick(['rgba(255,240,210,0.55)', 'rgba(200,190,170,0.5)']), add: true, vstreak: 4, floor: false, drag: 1 });
    if (S.jam != null && Math.random() < 0.3) { const d = S.dev[S.jam]; FX.cpart({ x: d.x + rr(-8, 8), y: d.y, z: rr(14, 22), vx: rr(-40, 40), vy: rr(-10, 10), vz: rr(40, 120), g: 400, life: 0.4, col: pick(['#ffb040', '#fff0a0']), add: true, floor: false }); }
    void real;
  }
  function drop() {
    const R = G.room, [A, B] = Game.foesOf(), kind = rnd() < 0.55 ? A : B, F = Game.FOE[kind], x = rr(R.bounds[0] + 30, R.bounds[1] - 30), y = rr(R.bounds[2] + 40, R.bounds[3] - 30);
    FX.add({ k: 'tele', x: () => x, y: () => y, r: 18, life: 0.55 });
    Game.later(0.55, () => { if (!G.sub || G.sub.done) return; const hp = F.hp * Game.hpMul();
      G.foes.push({ kind, x, y, vx: 0, vy: 0, face: x < R.RW / 2 ? 1 : -1, anim: 'walk', at: 0, hp, max: hp, state: 'enter', t: 0.3, hurt: 0, last: [-9, -9], alpha: 0.6, r: F.r, tele: null, mark: 0, slow: 0 });
      G.shake = Math.max(G.shake, 3); FX.burst(x, y, 0, 14, ['#e8d8b0', '#c8a878'], 80, { g: 300 }); FX.add({ k: 'ring', x, y, r0: 4, r1: 30, w: 2, col: 'rgba(232,216,176,A)', life: 0.3 }); });
  }
  function fix() {
    const S = G.sub; if (!S || S.jam == null) return false; const d = S.dev[S.jam];
    if (!G.heroes.every(h => h.down || dist(h, d) < 50)) { FX.text(d.x, d.y - 44, 'LOS DOS JUNTOS', '#ffe9a8'); return true; }
    S.jam = null; S.fixed++; Game.addLazo(18); G.shake = 6; G.slow = 0.25; FX.text(d.x, d.y - 50, '¡DESTRABADO!', '#9fe8ff', true);
    FX.burst(d.x, d.y, 20, 26, ['#9fe8ff', '#ffffff', '#ffe9a8'], 130, { add: true, g: 60 }); FX.add({ k: 'ring', x: d.x, y: d.y, r0: 4, r1: 56, w: 3, col: 'rgba(160,230,255,A)', life: 0.45 });
    for (const e of Game.crowd(d.x, d.y, 70)) Game.damage(e, 14, Game.mid(), 260, { big: true });
    return true;
  }
  // PAREJA junto al torno trabado lo destraba (si no, Pareja hace lo de siempre)
  Game.parejaHook = h => { const S = G.sub; if (S && S.jam != null && dist(h, S.dev[S.jam]) < 64) return fix(); return false; };
  /* ---------- dibujo ---------- */
  // la pared del fondo se vuelve la fachada que pasa
  function drawBack(ctx, V, sx, sy) {
    const S = G.sub, H = 240, top = Math.min(V.cy - 20, -20), bot = Room.WALL - 10;
    ctx.save(); ctx.beginPath(); ctx.rect(sx(0), sy(top), Math.round(672 * V.s), sy(bot) - sy(top)); ctx.clip();
    const off = ((S.y % H) + H) % H;
    for (let y = bot - H + off - H * 2; y < bot + H; y += H) if (y + H > top) ctx.drawImage(facade, sx(0), sy(y), Math.round(672 * V.s), Math.round(H * V.s));
    // borde de la plataforma
    ctx.restore();
    ctx.fillStyle = '#1a1010'; ctx.fillRect(sx(0), sy(bot - 4), Math.round(672 * V.s), Math.round(6 * V.s));
    ctx.fillStyle = Pal.c('bronze', 3); ctx.fillRect(sx(0), sy(bot - 4), Math.round(672 * V.s), Math.round(2 * V.s));
    ctx.fillStyle = Pal.c('gold', 4); for (let x = 8; x < 672; x += 24) ctx.fillRect(sx(x), sy(bot - 5), Math.round(3 * V.s), Math.round(3 * V.s));
  }
  // cada torno con su cadena hacia arriba, ordenado por profundidad con los demás
  function drawDevice(img, i) {
    const S = G.sub, d = S.dev[i], jam = S.jam === i, V = Render.V, ctx = Render.ctx;
    const shake = jam ? Math.round(Math.sin(G.time * 50)) : 0;
    // cadena
    const s = V.s, x = Math.round((d.x + shake - V.cx) * s), yb = Math.round((d.y - 16 - V.cy) * s), yt = Math.round((Math.min(V.cy, -40) - V.cy) * s - 10);
    const L = 6 * s, off = ((S.chain % 6) + 6) % 6 * s;
    for (let y = yb + off - L * 2, k = 0; y > yt; y -= L, k++) { if (y > yb) continue; const a = k % 2;
      ctx.fillStyle = '#2a2230'; ctx.fillRect(x - (a ? 1 : 2) * s, y - L, (a ? 2 : 4) * s, L + s);
      ctx.fillStyle = a ? '#8a8aa0' : '#b8b8cc'; ctx.fillRect(x - (a ? 0 : 1) * s, y - L + s, (a ? 1 : 2) * s, L - s); }
    img(winch, d.x + shake, d.y, 17, 27);
    const fr = Math.floor(S.chain / 3) % 4; img(cog[jam ? 0 : ((fr % 4) + 4) % 4], d.x - 17 + shake, d.y - 13, 8, 8);
  }
  function glow(glowAt) {
    const S = G.sub; if (!S) return;
    S.dev.forEach((d, i) => { if (S.jam === i) glowAt('#ff6a30', d.x, d.y - 14, 30 + 5 * Math.sin(G.time * 12), 0.85); else if (i < S.fixed) glowAt('#7fd8ff', d.x, d.y - 14, 16, 0.45); });
  }
  function lights(L) {
    const S = G.sub; if (!S) return;
    S.dev.forEach((d, i) => { if (S.jam === i) L(d.x, d.y - 10, 120, [255, 120, 60], 0.6 + 0.2 * Math.sin(G.time * 12)); });
  }
  // franjas de luz de las ventanas que pasan hacia abajo por la plataforma (en el mapa de luz, a media resolución)
  function bands(lg, ox, oy, w, h) {
    const S = G.sub; if (!S) return; const P = 230;
    for (let k = -1; k < 4; k++) { const wy = (S.y % P) + k * P - 60, Y = (wy - oy) / 2; if (Y < -60 || Y > h + 60) continue;
      const gr = lg.createLinearGradient(0, Y - 34, 0, Y + 34); gr.addColorStop(0, 'rgba(255,160,80,0)'); gr.addColorStop(0.5, 'rgba(255,170,90,0.42)'); gr.addColorStop(1, 'rgba(255,160,80,0)');
      lg.fillStyle = gr; lg.fillRect(0, Y - 34, w, 68); }
    void ox;
  }
  // aviso encima del torno trabado (en pixeles de pantalla)
  function drawTop(ctx, V) {
    const S = G.sub; if (!S || S.jam == null) return; const d = S.dev[S.jam], s = V.s;
    const near = G.heroes.filter(h => !h.down && dist(h, d) < 50).length, need = G.heroes.filter(h => !h.down).length;
    const y = d.y - 52 + Math.sin(G.time * 6) * 2;
    ctx.save(); ctx.setTransform(s, 0, 0, s, Math.round((d.x - V.cx) * s), Math.round((y - V.cy) * s));
    Pix.text(ctx, near >= need ? '¡PAREJA!' : 'LOS DOS AQUÍ ' + near + '/' + need, 0, 0, { col: near >= need ? '#9fe8ff' : '#ffb070', outline: '#140c14', align: 'center' });
    ctx.restore();
  }
  // medidor de la subida (arriba en el centro)
  function drawHud(ctx, V) {
    const S = G.sub; if (!S) return; const u = V.s, w = Math.round(Math.min(150, V.LW * 0.3)), x = Math.round(V.LW / 2 - w / 2), y = 60;
    ctx.save(); ctx.setTransform(u, 0, 0, u, 0, 0); ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = 'rgba(10,6,16,0.8)'; ctx.fillRect(x - 1, y - 1, w + 2, 6); ctx.fillStyle = '#3a2a1c'; ctx.fillRect(x, y, w, 4);
    ctx.fillStyle = '#5fb8ff'; ctx.fillRect(x, y, Math.round(w * S.prog), 4); ctx.fillStyle = '#d8f4ff'; ctx.fillRect(x, y, Math.round(w * S.prog), 1);
    S.jamAt.forEach((p, i) => { ctx.fillStyle = i < S.fixed ? '#9fe8ff' : S.jam === i ? '#ff7040' : '#c9b48a'; ctx.fillRect(Math.round(x + w * p) - 1, y - 2, 3, 8); });
    Pix.text(ctx, 'PISO ' + G.floor.n, x - 5, y - 3, { col: '#e9dcc0', outline: '#140c14', align: 'right' });
    Pix.text(ctx, 'PISO ' + (G.floor.n + 1), x + w + 5, y - 3, { col: '#ffe9a8', outline: '#140c14' });
    ctx.restore();
  }
  return { start, update, fix, cosmetic, drawBack, glow, lights, bands, drawTop, drawHud };
})();
