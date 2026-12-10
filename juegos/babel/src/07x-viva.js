/* =========================================================================
   BABEL VIVA (fase 12) — lo que hace que cada subida sea distinta:
   · MALDICIONES VOLUNTARIAS: en el campamento hay un altar oscuro con cuatro
     piedras. Una maldición se acepta tocando su piedra y la confirma el otro
     (la máquina confirma sola); dura todo el piso. Criaturas veloces (+25 %
     de rapidez), piel de papel (+25 % de daño recibido), sed (toda curación
     cura la mitad) y tinieblas (salas más oscuras). Cada una da +25 % de oro
     y mejor botín; con maldiciones las piezas también pueden salir míticas.
   · EL MONJE JARDINERO (Sopheak, presa en Angkor, se queda en el
     campamento como los demás habitantes): sus pociones para empezar la
     subida, una por héroe en cada piso: té de raíces (vida poco a poco),
     agua de loto azul (+15 % de daño), polvo de laterita (−15 % de daño
     recibido) y jengibre (+12 % de velocidad y esquive más seguido).
   · PREMIOS GRACIOSOS: al llegar al piso siguiente, una tarjeta para cada
     uno según lo que pasó en el piso (el escudo humano, el rescatista, más
     veces en el suelo, francotirador, la aplanadora, pies ligeros…). Solo
     para reírse: no dan ventaja.
   En una partida: G.curse = { n: piso, on: {id:1}, ask: {id, by, t} },
   G.pocion = [{k, n}, {k, n}], G.stats (lo de este piso), G.awards (las
   tarjetas). En línea: el anfitrión decide y manda todo en «sl»; el otro
   pide su poción con 'pocion'.
   ========================================================================= */
const Viva = (() => {
  const G = Game.G;
  const CURSES = [
    { id: 'veloces', n: 'Criaturas veloces', d: 'Las criaturas corren un 25 % más', col: '#ff8a4a' },
    { id: 'papel', n: 'Piel de papel', d: 'Reciben un 25 % más de daño', col: '#ff4a6a' },
    { id: 'sed', n: 'Sed', d: 'Toda curación cura la mitad', col: '#6ab8ff' },
    { id: 'tinieblas', n: 'Tinieblas', d: 'Las salas son más oscuras', col: '#a070ff' } ];
  const POCIONES = [
    { id: 'raices', n: 'Té de raíces', d: 'Te curas poco a poco todo el piso', col: '#7ccf5a' },
    { id: 'loto', n: 'Agua de loto azul', d: '+15 % de daño todo el piso', col: '#5a8aff' },
    { id: 'laterita', n: 'Polvo de laterita', d: '−15 % de daño recibido todo el piso', col: '#e0703a' },
    { id: 'jengibre', n: 'Jengibre del monje', d: '+12 % de velocidad y esquive más seguido', col: '#ffc840' } ];
  const online = () => typeof NetPlay !== 'undefined' && NetPlay.on && G.net;
  const hostSide = () => !online() || NetPlay.isHost;
  const isLocal = i => !online() || NetPlay.local(i) >= 0;
  const floorN = () => (G.floor ? G.floor.n : 0);
  /* ---------- maldiciones ---------- */
  const on = id => !!(G.curse && G.curse.n === floorN() && G.curse.on && G.curse.on[id]);
  const nCurses = () => CURSES.filter(c => on(c.id)).length;
  function cur() { if (!G.curse || G.curse.n !== floorN()) G.curse = { n: floorN(), on: {}, ask: null }; return G.curse; }
  function touch(id, h) { // tocar una piedra: proponer, confirmar o quitar
    const C = cur(), c = CURSES.find(x => x.id === id); if (!c || !h) return;
    if (C.on[id]) { delete C.on[id]; C.ask = null; G.banner = { s: 'SE LEVANTA LA MALDICIÓN · ' + c.n.toUpperCase(), t: 0, life: 2 }; FX.burst(h.x, h.y - 30, 14, 14, ['#ffffff', c.col], 60, { add: true, g: -20 }); return; }
    if (C.ask && C.ask.id === id && C.ask.by !== h.id && G.time - C.ask.t < 9) { C.on[id] = 1; C.ask = null; accepted(c); return; }
    C.ask = { id, by: h.id, t: G.time }; const o = G.heroes[1 - h.id];
    FX.text(h.x, h.y - 84, (o ? Game.PCOL[o.id].name : 'EL OTRO') + ' DEBE CONFIRMAR', c.col, true);
    if (o && G.ctrl[o.id] === 'ai') Game.later(0.9, () => { const C2 = cur(); if (C2.ask && C2.ask.id === id && C2.ask.by === h.id) { C2.on[id] = 1; C2.ask = null; accepted(c); } });
  }
  function accepted(c) { G.banner = { s: 'MALDICIÓN ACEPTADA · ' + c.n.toUpperCase() + ' · +25 % DE ORO Y MEJOR BOTÍN', t: 0, life: 2.8 }; G.shake = 5;
    for (const h of G.heroes) { FX.burst(h.x, h.y - 30, 20, 20, [c.col, '#2a0a2a', '#ffffff'], 90, { add: true, g: 30 }); FX.add({ k: 'ring', x: h.x, y: h.y, r0: 40, r1: 4, w: 3, col: 'rgba(160,80,220,A)', life: 0.45 }); } }
  // los efectos
  const prevStep = Game.onFoeStep; Game.onFoeStep = (e, sim) => { if (prevStep) prevStep(e, sim); if (on('veloces') && !e.boss) e.spdMul = (e.spdMul || 1) * 1.25; };
  const prevHurt = Game.hurtMod; Game.hurtMod = (h, amt) => { amt = prevHurt ? prevHurt(h, amt) : amt; return amt * (on('papel') ? 1.25 : 1) * (pot(h, 'laterita') ? 0.85 : 1); };
  const prevDmg = Game.dmgMod; Game.dmgMod = (e, from, amt, opts) => { amt = prevDmg ? prevDmg(e, from, amt, opts) : amt; return (from.id === 0 || from.id === 1) && pot(from, 'loto') ? amt * 1.15 : amt; };
  const prevSpd = Game.heroSpd; Game.heroSpd = h => (prevSpd ? prevSpd(h) : 1) * (pot(h, 'jengibre') ? 1.12 : 1);
  const prevDodge = Game.dodgeMod; Game.dodgeMod = h => (prevDodge ? prevDodge(h) : 1) * (pot(h, 'jengibre') ? 1.1 : 1);
  function darken(R) { if (!R || R.tinieblas || R.dark || !on('tinieblas') || (G.floor && G.floor.seq[G.floor.idx] && G.floor.seq[G.floor.idx].kind === 'camp')) return; R.tinieblas = true; R.ambient = R.ambient.map(v => Math.round(v * 0.55)); R.grade = Object.assign({}, R.grade, { vig: Math.min(0.95, (R.grade.vig || 0.6) + 0.15) }); }
  // el botín: con maldiciones, mejor (y puede salir mítico)
  Game.lootBias = w => { const n = nCurses(); if (!n) return w; w = w.slice(); w[2] += 4 * n; w[3] += 3 * n; w[4] += 1.5 * n; return w; };
  /* ---------- pociones ---------- */
  const pot = (h, k) => { const P = G.pocion && G.pocion[h.id]; return !!(P && P.k === k && P.n === floorN()); };
  function drink(i, k) { const h = G.heroes[i], p = POCIONES.find(x => x.id === k); if (!h || !p) return false; G.pocion = G.pocion || [null, null];
    if (G.pocion[i] && G.pocion[i].n === floorN()) return false; G.pocion[i] = { k, n: floorN() };
    FX.play('gift', { x: Math.round(h.x), y: Math.round(h.y), x0: 246, y0: 340, k: 'dye', c: p.col }); FX.text(h.x, h.y - 88, p.n.toUpperCase(), p.col, true); return true; }
  if (typeof NetPlay !== 'undefined') NetPlay.onMsg(d => { if (d && d.t === 'pocion' && NetPlay.isHost && G.net && (d.who === 0 || d.who === 1) && NetPlay.local(d.who) < 0) drink(d.who, String(d.k)); });
  /* ---------- premios graciosos: lo que pasa en el piso ---------- */
  const blank = () => ({ n: floorN(), dano: [0, 0], recibe: [0, 0], cae: [0, 0], levanta: [0, 0], crit: [0, 0], rueda: [0, 0], oro: [0, 0] });
  function S() { if (!G.stats || G.stats.n !== floorN()) G.stats = blank(); return G.stats; }
  const prevHit = Game.onHit; Game.onHit = (e, from, opts, amt) => { if (prevHit) prevHit(e, from, opts, amt); if (from.id === 0 || from.id === 1) S().dano[from.id] += amt || 0; };
  const prevCrit = Game.critMul; Game.critMul = h => { if (h && (h.id === 0 || h.id === 1)) S().crit[h.id]++; return prevCrit ? prevCrit(h) : 1; };
  const prevEv = Game.onEvent; Game.onEvent = (k, h) => { if (prevEv) prevEv(k, h); if (k === 'esquive' && h) S().rueda[h.id]++; };
  const prevPre = Game.preHurt; Game.preHurt = (h, amt, from) => { if (prevPre && prevPre(h, amt, from)) return true; if (h.id === 0 || h.id === 1) S().recibe[h.id] += Math.min(amt, h.hp); return false; };
  const AW = [
    { k: 'recibe', t: 'El escudo humano', s: 'Recibió más golpes que nadie' }, { k: 'levanta', t: 'El rescatista', s: 'Levantó al compañero del suelo' },
    { k: 'cae', t: 'Más veces en el suelo', s: 'El piso le gustó de cerca' }, { k: 'crit', t: 'Francotirador', s: 'Golpes críticos por montones' },
    { k: 'dano', t: 'La aplanadora', s: 'Hizo más daño que nadie' }, { k: 'rueda', t: 'Pies ligeros', s: 'Rodó como si el suelo quemara' } ];
  function awards() { const St = G.stats; if (!St || St.n < 1) return null; const out = [null, null], used = {};
    // a cada uno, el premio donde más se le nota (comparado con el otro); nunca el mismo para los dos
    const score = (i, a) => { const v = St[a.k] || [0, 0], m = v[i], o = v[1 - i]; return m <= 0 ? -1 : (m + 1) / (o + 1) + m * 1e-4; };
    const order = [0, 1].map(i => AW.map(a => ({ a, s: score(i, a) })).sort((x, y) => y.s - x.s)); const first = order[0][0].s >= order[1][0].s ? 0 : 1;
    for (const i of [first, 1 - first]) { const c = order[i].find(x => !used[x.a.k] && x.s > 0) || { a: { k: 'calma', t: 'El paseo tranquilo', s: 'Un piso sin sobresaltos' } }; used[c.a.k] = 1; out[i] = { t: c.a.t, s: c.a.s, k: c.a.k }; }
    return { n: St.n, list: out, t: -5 }; } // (esperan a que se cierre el mapa del piso nuevo)
  // cuando el piso termina (se llega al campamento del siguiente): las tarjetas
  function onFloorEnd() { if (!hostSide()) return; const A = awards(); if (A) G.awards = A; }
  /* ---------- el campamento: el altar de las maldiciones y el huerto del monje ---------- */
  const C = (n, i) => Pal.c(n, i);
  let art = null;
  function bake() { if (art) return art;
    const stone = (col, st) => Pix.bake(16, 26, g => { g.translate(8, 24); g.fillStyle = C('stone', 1); g.beginPath(); g.moveTo(-6, 0); g.lineTo(-5, -16); g.lineTo(0, -21); g.lineTo(5, -16); g.lineTo(6, 0); g.closePath(); g.fill();
      g.fillStyle = C('stone', 3); g.fillRect(-4, -16, 2, 15); g.fillStyle = st ? col : C('stone', 0); const sig = [[0, -15], [-2, -12], [2, -12], [0, -9], [0, -6]]; for (const [x, y] of sig) g.fillRect(x, y, 1, 2); if (st) { g.fillRect(-2, -9, 5, 1); } }, { pal: Pal.set('stone').concat(st ? [Col.hex(col), [255, 255, 255]] : []), dither: 0, outline: true, rim: 0.3 });
    const huerto = Pix.bake(84, 46, g => { g.translate(42, 42);
      g.fillStyle = C('wood', 1); g.fillRect(-40, -10, 44, 10); g.fillStyle = C('wood', 3); g.fillRect(-40, -10, 44, 2); g.fillStyle = C('clay', 1); g.fillRect(-38, -12, 40, 3);
      for (let i = 0; i < 9; i++) { const x = -36 + i * 4.4, h = 5 + (i * 7 % 5); g.strokeStyle = C('leaf', 2 + (i % 2)); g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, -12); g.quadraticCurveTo(x + 2, -12 - h * 0.6, x + (i % 2 ? 3 : -2), -12 - h); g.stroke(); g.fillStyle = C('leaf', 4); g.fillRect(Math.round(x + (i % 2 ? 2 : -3)), Math.round(-12 - h), 2, 1); }
      g.fillStyle = C('silk', 4); g.fillRect(-28, -20, 2, 2); g.fillRect(-14, -18, 2, 2);
      // la repisa de bambú con las cuatro pociones
      g.fillStyle = C('straw', 2); g.fillRect(8, -30, 3, 30); g.fillRect(36, -30, 3, 30); g.fillStyle = C('straw', 3); g.fillRect(6, -24, 36, 3); g.fillRect(6, -10, 36, 3); g.fillStyle = C('straw', 4); g.fillRect(6, -24, 36, 1);
      [['leaf', 12], ['lapis', 20], ['clay', 28], ['gold', 35]].forEach(([c, x], k) => { const y = -24; g.fillStyle = C(c, 2); g.beginPath(); g.ellipse(x, y - 4, 3, 3.6, 0, 0, TAU); g.fill(); g.fillStyle = C(c, 4); g.fillRect(x - 1, y - 6, 1, 2); g.fillStyle = C('bone', 4); g.fillRect(x - 1, y - 10, 2, 3); g.fillStyle = C('wood', 2); g.fillRect(x - 1, y - 11, 2, 1); void k; });
      g.fillStyle = C('stone', 2); g.beginPath(); g.ellipse(24, -14, 5, 3, 0, 0, TAU); g.fill(); g.fillStyle = C('stone', 4); g.fillRect(21, -16, 6, 1); g.fillStyle = C('wood', 3); g.fillRect(25, -21, 2, 6);
    }, { pal: Pal.set('wood', 'clay', 'leaf', 'straw', 'lapis', 'gold', 'bone', 'stone', 'silk'), dither: 0.1, outline: true, rim: 0.35 });
    art = { stones: CURSES.map(c => [stone(c.col, 0), stone(c.col, 1)]), huerto }; return art; }
  function camp(R, F, T) {
    const A = bake();
    // el altar de las maldiciones (siempre está)
    const ax = 588, ay = 196; R.props.push({ x: ax, y: ay, img: Util.altar('#5a1a7a'), ox: 30, oy: 62, shadow: 24 }); T.solid(R, ax - 24, ay - 14, ax + 24, ay + 2);
    R.lights.push({ x: ax, y: ay - 36, r: 130, c: [150, 70, 210], a: 0.55 });
    const pos = [[548, 232], [574, 242], [602, 242], [628, 232]];
    CURSES.forEach((c, k) => { const [x, y] = pos[k];
      R.props.push({ x, y, shadow: 7, draw: (img, api) => { const st = on(c.id) ? 1 : 0, ask = G.curse && G.curse.ask && G.curse.ask.id === c.id && G.curse.n === floorN();
        img(A.stones[k][st], x, y, 8, 24); if (st || ask) { api.ctx.save(); api.ctx.globalCompositeOperation = 'lighter'; api.glowAt(c.col, x, y - 12, st ? 16 : 10 + Math.sin(G.time * 10) * 4, st ? 0.55 : 0.4); api.ctx.restore(); } } });
      T.solid(R, x - 5, y - 4, x + 5, y + 1);
      T.inter(R, { x, y: y + 10, r: 15, o: { k: 'maldicion', id: c.id }, label: h => { const Cc = G.curse && G.curse.n === floorN() ? G.curse : null; return on(c.id) ? 'QUITAR · ' + c.n.toUpperCase() : Cc && Cc.ask && Cc.ask.id === c.id && Cc.ask.by !== h.id ? 'CONFIRMAR · ' + c.n.toUpperCase() : 'MALDICIÓN · ' + c.n.toUpperCase(); },
        sub: () => c.d + ' · +25 % de oro y mejor botín · los dos aceptan', use: h => touch(c.id, h) }); });
    // el huerto del monje jardinero
    if (G.hab && G.hab.monje) { const hx = 226, hy = 376; R.props.push({ x: hx, y: hy, img: A.huerto, ox: 42, oy: 42, shadow: 30 }); T.solid(R, hx - 40, hy - 10, hx + 2, hy + 1); T.solid(R, hx + 6, hy - 6, hx + 40, hy + 1);
      const n = T.npc(R, 'angkor', 'monje', hx - 48, hy - 8, { greet: true, lines: ['Una poción para empezar la subida. Solo una: el resto lo ponen ustedes.', 'El loto azul da fuerza; la laterita, piel de piedra.', 'Las raíces curan despacio, como todo lo bueno.'] });
      T.inter(R, { x: hx + 20, y: hy + 10, r: 40, o: { k: 'pociones', ui: 1 }, label: h => (G.pocion && G.pocion[h.id] && G.pocion[h.id].n === floorN() ? null : 'LAS POCIONES'), sub: () => n.name + ' · una por piso', use: h => { if (isLocal(h.id) && G.ctrl[h.id] === 'human') open(h.id); else if (G.ctrl[h.id] === 'ai') drink(h.id, pick(POCIONES).id); } });
      R.lights.push({ x: hx + 20, y: hy - 30, r: 80, c: [180, 255, 160], a: 0.3 }); }
  }
  /* ---------- la pantalla de las pociones ---------- */
  const flasks = {};
  function flask(p) { if (flasks[p.id]) return flasks[p.id]; const rp = 'poc_' + p.id; Pal.R[rp] = Col.ramp(p.col, 5, { lo: 0.12, hi: 0.9 });
    return (flasks[p.id] = Pix.bake(18, 24, g => { g.translate(9, 22);
      g.fillStyle = 'rgba(220,235,255,0.9)'; g.beginPath(); g.arc(0, -8, 7.5, 0, TAU); g.fill(); g.fillRect(-2.5, -20, 5, 7);
      g.fillStyle = Pal.c(rp, 2); g.beginPath(); g.arc(0, -8, 6.4, -0.2, PI + 0.2); g.fill(); g.fillStyle = Pal.c(rp, 3); g.fillRect(-6, -9, 12, 2); g.fillStyle = Pal.c(rp, 1); g.beginPath(); g.arc(0, -8, 6.4, 0.5, PI - 0.5); g.fill();
      g.fillStyle = Pal.c(rp, 4); g.fillRect(-3, -6, 1, 1); g.fillRect(2, -4, 1, 1); g.fillRect(0, -7, 1, 1);
      g.fillStyle = '#ffffff'; g.fillRect(-4, -13, 2, 3); g.fillRect(-5, -10, 1, 2);
      g.fillStyle = Pal.c('wood', 2); g.fillRect(-3, -23, 6, 3); g.fillStyle = Pal.c('wood', 4); g.fillRect(-3, -23, 6, 1); g.fillStyle = Pal.c('bone', 4); g.fillRect(-3, -17, 6, 1);
    }, { pal: Pal.R[rp].concat(Pal.set('wood', 'bone'), [[220, 235, 255], [255, 255, 255]]), dither: 0.1, outline: true, rim: 0.5 })); }
  let UI = null;
  function open(who) { if (typeof Torre !== 'undefined') { Torre.toggleMap(false); Torre.showMap(0); } UI = { who, i: 0 }; }
  function lay() { const W = innerWidth, H = innerHeight, m = Math.min(W / 844, H / 390), cw = Math.min(150 * m, (W * 0.9 - 30 * m) / 4), ch = 150 * m, x0 = W / 2 - (cw * 4 + 30 * m) / 2, y0 = H / 2 - ch / 2 + 10 * m;
    return { W, H, m, cards: POCIONES.map((p, k) => ({ id: p.id, x: x0 + k * (cw + 10 * m), y: y0, w: cw, h: ch })), done: { x: W - 96 * m - 10, y: 10, w: 96 * m, h: 30 * m } }; }
  function choose(id) { const i = UI.who; if (online() && NetPlay.isClient) NetPlay.send({ t: 'pocion', who: i, k: id }, true, 'host'); else drink(i, id); UI = null; }
  const inR = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  function tap(x, y) { const L = lay(); if (inR(x, y, L.done)) { UI = null; return; } L.cards.forEach((c, k) => { if (inR(x, y, c)) { if (UI.i === k) choose(c.id); else UI.i = k; } }); }
  function key(e) { const k = e.key.toLowerCase(), c = e.code; if (c === 'Escape' || k === 'l' || c === 'Numpad3' || c === 'Digit3') { UI = null; return; }
    if (k === 'a' || c === 'ArrowLeft') UI.i = (UI.i + 3) % 4; else if (k === 'd' || c === 'ArrowRight') UI.i = (UI.i + 1) % 4; else if (k === 'j' || k === ' ' || k === 'enter' || c === 'Numpad1' || c === 'Comma' || c === 'Digit1') choose(POCIONES[UI.i].id); }
  function draw(ctx) { const L = lay(), d = Render.V.dpr, W = L.W * d, H = L.H * d, m = L.m, fd = d * clamp(m, 1, 1.6), T = G.time;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(6,12,8,0.9)'; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center'; ctx.font = `800 ${Math.min(21 * fd, H * 0.06)}px Cinzel, serif`; ctx.fillStyle = '#c8f0a8'; ctx.fillText('Las pociones de Sopheak', W / 2, (L.cards[0].y - 34 * m) * d);
    ctx.font = `800 ${10 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#9ab890'; ctx.fillText(`Para ${Game.PCOL[UI.who].name} · ${G.heroes[UI.who].name} · una sola, dura todo el piso · ${Hud.touch ? 'toca dos veces para beberla' : 'J o 1 para beberla'}`, W / 2, (L.cards[0].y - 16 * m) * d);
    L.cards.forEach((c, k) => { const p = POCIONES[k], sel = UI.i === k;
      ctx.fillStyle = sel ? 'rgba(24,40,24,0.97)' : 'rgba(14,22,14,0.92)'; ctx.beginPath(); ctx.roundRect(c.x * d, c.y * d, c.w * d, c.h * d, 12 * d); ctx.fill(); ctx.lineWidth = (sel ? 3 : 1.3) * d; ctx.strokeStyle = sel ? '#fff2c0' : p.col; ctx.stroke();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = sel ? 0.5 + 0.15 * Math.sin(T * 5) : 0.25; ctx.drawImage(FX.glow(p.col), (c.x + c.w * 0.15) * d, (c.y + 6 * m) * d, c.w * 0.7 * d, c.w * 0.7 * d); ctx.restore();
      // el frasco
      const fl = flask(p), sc = Math.max(2, Math.floor(c.w * 0.42 * d / fl.width)), bob = sel ? Math.sin(T * 4) * 2 * d : 0; ctx.imageSmoothingEnabled = false;
      ctx.drawImage(fl, Math.round((c.x + c.w / 2) * d - fl.width * sc / 2), Math.round((c.y + 10 * m) * d + bob), fl.width * sc, fl.height * sc);
      ctx.font = `800 ${11.5 * fd}px Cinzel, serif`; ctx.fillStyle = sel ? '#ffe9a8' : '#e0f0d0'; ctx.fillText(p.n, (c.x + c.w / 2) * d, (c.y + c.h - 36 * m) * d);
      ctx.font = `800 ${8.5 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#b8d0b0'; const ws = p.d.split(' '); let line = '', yy = c.y + c.h - 22 * m; for (const w of ws) { const tr = line ? line + ' ' + w : w; if (ctx.measureText(tr).width > (c.w - 12 * m) * d && line) { ctx.fillText(line, (c.x + c.w / 2) * d, yy * d); yy += 11 * m; line = w; } else line = tr; } ctx.fillText(line, (c.x + c.w / 2) * d, yy * d); });
    const B = L.done; ctx.fillStyle = 'rgba(120,70,20,0.95)'; ctx.beginPath(); ctx.roundRect(B.x * d, B.y * d, B.w * d, B.h * d, B.h * d / 2); ctx.fill(); ctx.strokeStyle = '#e8b54d'; ctx.lineWidth = 1.5 * d; ctx.stroke(); ctx.font = `800 ${12 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#ffe9a8'; ctx.fillText('Ahora no', (B.x + B.w / 2) * d, (B.y + B.h / 2 + 4 * m) * d);
    ctx.restore(); }
  if (typeof Equipo !== 'undefined') { const _o = Equipo.isOpen, _d = Equipo.draw, _t = Equipo.tap, _k = Equipo.key, _c = Equipo.close, _tk = Equipo.tick;
    Equipo.isOpen = () => _o() || !!UI; Equipo.draw = ctx => { _d(ctx); if (UI) draw(ctx); }; Equipo.tap = (x, y) => { if (!UI) return _t(x, y); tap(x, y); return true; };
    Equipo.key = e => { if (!UI) return _k(e); key(e); return true; }; Equipo.close = () => { _c(); UI = null; }; Equipo.tick = real => { _tk(real); tick(real); }; }
  /* ---------- cada cuadro ---------- */
  let lastHp = [1, 1], lastGold = 0, goldAcc = 0, lastDown = [false, false], lastN = 0, lastRoom = -1;
  function tick(real) {
    if (!G.floor || !G.heroes || G.demo) return; const n = floorN();
    if (lastN && n !== lastN) onFloorEnd();
    if (G.awards) { G.awards.t += real; if (G.awards.t > 7) G.awards = null; }
    evTick(real); retoTick(real); festTick();
    if (!hostSide()) { lastN = n; return; }
    // al cargar o al cambiar de sala solo se toma la cuenta (la curación del campamento y el oro guardado no cuentan)
    if (!lastN || G.roomN !== lastRoom) { lastN = n; lastRoom = G.roomN; lastGold = G.gold; for (const h of G.heroes) { lastHp[h.id] = h.hp; lastDown[h.id] = h.down; } return; } lastN = n;
    for (const h of G.heroes) { const i = h.id;
      // el té de raíces: vida poco a poco
      if (pot(h, 'raices') && !h.down && h.hp < 1) h.hp = Math.min(1, h.hp + real * 0.006);
      // la sed: toda curación cura la mitad (se mira cuánto subió la vida desde el cuadro anterior)
      if (on('sed') && !h.down && !lastDown[i] && h.hp > lastHp[i]) h.hp = lastHp[i] + (h.hp - lastHp[i]) * 0.5;
      if (lastDown[i] && !h.down) S().levanta[1 - i]++; if (!lastDown[i] && h.down) S().cae[i]++;
      lastHp[i] = h.hp; lastDown[i] = h.down; }
    // el oro: +25 % por cada maldición
    const k = nCurses(); if (G.gold > lastGold && k) { goldAcc += (G.gold - lastGold) * 0.25 * k; const add = Math.floor(goldAcc); if (add > 0) { goldAcc -= add; G.gold += add; } } lastGold = G.gold;
  }
  // los premios en pantalla (encima del juego, debajo de los botones)
  function drawAwards(ctx, V) { const A = G.awards; if (!A || !A.list || G.trans || Render.quiet) return; const d = V.dpr, W = V.Wd, H = V.Hd, t = A.t, a = clamp(Math.min(t / 0.35, (7 - t) / 0.5), 0, 1); if (a <= 0) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; const cw = Math.min(W * 0.3, 250 * d), ch = 92 * d, y = H * 0.3;
    ctx.textAlign = 'center'; ctx.font = `800 ${Math.min(16 * d, H * 0.045)}px Cinzel, serif`; ctx.fillStyle = '#ffe9a8'; ctx.fillText('Premios del piso ' + A.n, W / 2, y - 10 * d);
    A.list.forEach((p, i) => { if (!p) return; const x = W / 2 + (i ? 8 * d : -cw - 8 * d), pop = ease.back(clamp((t - 0.2 - i * 0.25) / 0.4, 0, 1)), col = Game.PCOL[i].hex;
      ctx.save(); ctx.translate(x + cw / 2, y + ch / 2); ctx.scale(pop, pop); ctx.rotate((i ? 1 : -1) * 0.03); ctx.translate(-cw / 2, -ch / 2);
      ctx.fillStyle = 'rgba(16,10,24,0.94)'; ctx.beginPath(); ctx.roundRect(0, 0, cw, ch, 12 * d); ctx.fill(); ctx.lineWidth = 2 * d; ctx.strokeStyle = col; ctx.stroke();
      const pt = typeof Hud !== 'undefined' && Hud.portraitOf && G.heroes[i] ? Hud.portraitOf(G.heroes[i]) : null; if (pt) { const s = (ch - 24 * d) / pt.height; ctx.imageSmoothingEnabled = false; ctx.drawImage(pt, 12 * d, 12 * d, pt.width * s, pt.height * s); }
      ctx.textAlign = 'left'; ctx.font = `800 ${9 * d}px Nunito, sans-serif`; ctx.fillStyle = col; ctx.fillText(Game.PCOL[i].name + ' · ' + G.heroes[i].name, ch - 2 * d, 24 * d);
      let fs = 14; ctx.font = `800 ${fs * d}px Cinzel, serif`; while (ctx.measureText(p.t).width > cw - ch - 6 * d && fs > 8) { fs -= 0.5; ctx.font = `800 ${fs * d}px Cinzel, serif`; } ctx.fillStyle = '#ffe9a8'; ctx.fillText(p.t, ch - 2 * d, 48 * d);
      fs = 9.5; ctx.font = `800 ${fs * d}px Nunito, sans-serif`; while (ctx.measureText(p.s).width > cw - ch - 6 * d && fs > 7) { fs -= 0.5; ctx.font = `800 ${fs * d}px Nunito, sans-serif`; } ctx.fillStyle = '#c8b8a0'; ctx.fillText(p.s, ch - 2 * d, 66 * d);
      ctx.restore(); });
    ctx.restore(); }
  if (typeof Torre !== 'undefined') { const _dt = Torre.drawTop; Torre.drawTop = (ctx, V, sx, sy) => { _dt(ctx, V, sx, sy); evDraw(ctx, V, sx, sy); drawAwards(ctx, V); }; }
  /* =====================================================================
     LOS EVENTOS AL AZAR (a lo sumo uno por piso; los pone Torre.plan con la semilla):
     · eclipse (un combate): todo a oscuras; solo brillan los ojos y los Patronos. Paga +30 de oro.
     · festival (un combate): faroles, guirnaldas y papelitos; todo el oro de la sala vale doble.
     · tormenta (un combate): lluvia, y rayos que caen con aviso (a criaturas y a héroes).
     · mercader ambulante (sala): una pieza legendaria, una sola vez, cara.
     · sala de reto (sala): tres oleadas contra el reloj (50 s). Si ganan: una pieza de las
       buenas para cada uno (y en los Andes, el pichón de cóndor). Si no: se acaba el tiempo y nada.
     En línea: G.ev (el evento de la sala) y G.reto viajan en «sl»; los rayos con la receta 'rayo'.
     ===================================================================== */
  const EVN = { eclipse: '¡ECLIPSE! · SOLO BRILLAN LOS OJOS', festival: '¡FESTIVAL! · TODO EL ORO VALE DOBLE', tormenta: '¡TORMENTA! · CUIDADO CON LOS RAYOS' };
  const evHere = () => (G.ev && G.room && G.ev.room === G.roomN ? G.ev.k : null);
  const prevRoom2 = Game.onRoom; Game.onRoom = i => { if (prevRoom2) prevRoom2(i); const sp = G.floor && G.floor.seq[i], R = G.room; G.ev = null; if (!sp || !R) return;
    if (sp.ev && EVN[sp.ev]) { G.ev = { k: sp.ev, room: G.roomN, paid: false }; if (!G.cleared) Game.later(1.4, () => { if (evHere() === sp.ev) G.banner = { s: EVN[sp.ev], t: 0, life: 2.6 }; }); } };
  function dress(R, k) { // cómo se ve la sala (en cada aparato, sale de la semilla)
    if (k === 'eclipse') { R.ambient = [10, 8, 20]; R.sun = false; R.lights = R.lights.map(l => Object.assign({}, l, { a: l.a * 0.3 })); R.grade = Object.assign({}, R.grade, { tint: [120, 80, 200], amt: 0.1, vig: 0.95 }); }
    else if (k === 'tormenta') { R.ambient = R.ambient.map((v, j) => Math.round(v * 0.42 + [0, 6, 22][j])); R.sun = false; R.lights = R.lights.map(l => Object.assign({}, l, { a: l.a * 0.7 })); R.grade = Object.assign({}, R.grade, { tint: [110, 150, 230], amt: 0.16, vig: Math.max(R.grade.vig || 0.6, 0.85) }); }
    else if (k === 'festival') { R.lights.push({ x: 140, y: 170, r: 160, c: [255, 120, 80], a: 0.5, flick: true }, { x: 336, y: 160, r: 180, c: [255, 210, 90], a: 0.5, flick: true }, { x: 532, y: 170, r: 160, c: [120, 200, 255], a: 0.5, flick: true });
      const cols = ['#e8403a', '#ffc840', '#3ab0e8', '#7ad85a', '#e86ad8'], g = R.bg.getContext('2d');
      // guirnaldas de banderitas de lado a lado (pintadas en el fondo, sobre el muro)
      for (const [y0, sag] of [[132, 16], [150, 12]]) for (let x = 30; x < R.RW - 30; x += 9) { const u = (x - 30) / (R.RW - 60), y = y0 + Math.sin(u * PI * 3) * sag * 0.3 + Math.sin(u * PI) * sag * 0.2;
        g.fillStyle = cols[(x / 9 | 0) % cols.length]; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 7, y); g.lineTo(x + 3.5, y + 7); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(x, y, 7, 1); }
      R.lanterns = [140, 236, 336, 436, 532].map((x, k2) => ({ x, y: 150 + (k2 % 2) * 10, c: cols[k2] })); }
  }
  FX.recipe('rayo', o => { if (o.w) { FX.add({ k: 'ring', x: o.x, y: o.y, r0: 28, r1: 6, w: 2, col: 'rgba(160,200,255,A)', life: 0.9 }); FX.add({ k: 'ring', x: o.x, y: o.y, r0: 30, r1: 30, w: 1, col: 'rgba(255,255,255,A)', life: 0.9 }); return; }
    FX.add({ k: 'bolt', pts: [{ x: o.x + rr(-20, 20), y: o.y - 200 }, { x: o.x + rr(-14, 14), y: o.y - 110 }, { x: o.x + rr(-8, 8), y: o.y - 40 }, { x: o.x, y: o.y }], life: 0.22, seed: ri(1, 9999) });
    FX.burst(o.x, o.y, 20, 20, ['#ffffff', '#9fd8ff', '#5a8aff'], 120, { add: true, g: 100 }); FX.add({ k: 'ring', x: o.x, y: o.y, r0: 4, r1: 40, w: 3, col: 'rgba(200,230,255,A)', life: 0.35 }); G.flash = Math.max(G.flash || 0, 0.18); G.shake = Math.max(G.shake, 5); });
  let stormT = 2;
  function evTick(real) {
    darken(G.room); const k = evHere(), R = G.room; if (!k || !R) return; if (!R.evDressed) { R.evDressed = true; dress(R, k); } // (en cada aparato)
    // lo que se ve (cada aparato): lluvia, papelitos
    if (k === 'tormenta') { for (let n2 = Math.round(real * 140 * (FX.budget || 1)); n2 > 0; n2--) FX.cpart({ sh: 'drop', x: rr(R.bounds[0] - 40, R.bounds[1]), y: rr(R.bounds[2] - 20, R.bounds[3]), z: rr(60, 140), vx: 70, vy: 0, vz: -420, g: 0, life: 0.32, col: pick(['#9fc8ff', '#cfe4ff', '#7aa8e8']), size: 1, floor: true, drag: 1 });
      if (rnd() < real * 0.35) G.flash = Math.max(G.flash || 0, 0.08); } // (lluvia en diagonal y relámpagos lejanos)
    if (k === 'festival' && rnd() < real * 14 * (FX.budget || 1)) FX.cpart({ sh: 'leaf', x: rr(R.bounds[0], R.bounds[1]), y: rr(R.bounds[2], R.bounds[3]), z: 120, vx: rr(-10, 10), vy: 0, vz: -rr(20, 40), g: 6, spin: rr(-10, 10), life: rr(2, 3), col: pick(['#e8403a', '#ffc840', '#3ab0e8', '#7ad85a', '#e86ad8']), floor: true, drag: 0.99 });
    if (!hostSide() || G.cleared) { if (G.cleared && !G.ev.paid && hostSide() && k === 'eclipse') { G.ev.paid = true; G.gold += 30; FX.text(R.RW / 2, R.bounds[2] + 80, '+30 ORO · EL ECLIPSE PASÓ', '#d0b0ff', true); } return; }
    if (k === 'tormenta') { stormT -= real; if (stormT <= 0) { stormT = rr(1.8, 2.8); const fs = Game.live(), e = fs.length && rnd() < 0.7 ? pick(fs) : null, h = pick(G.heroes.filter(x => !x.down)) || G.heroes[0];
        const x = clamp((e ? e.x : h.x + rr(-60, 60)), R.bounds[0] + 10, R.bounds[1] - 10), y = clamp((e ? e.y : h.y + rr(-40, 40)), R.bounds[2] + 10, R.bounds[3] - 10);
        FX.play('rayo', { x: Math.round(x), y: Math.round(y), w: 1 });
        Game.later(0.9, () => { if (evHere() !== 'tormenta') return; FX.play('rayo', { x: Math.round(x), y: Math.round(y), w: 0 });
          for (const f of Game.crowd(x, y, 36)) Game.damage(f, 40, { x, y, id: -1 }, 120, { big: true, col: '#cfe8ff' });
          for (const hh of G.heroes) if (!hh.down && Math.hypot(hh.x - x, (hh.y - y) * 1.4) < 30) Game.hurtHero(hh, 0.14, { x, y }); }); } }
  }
  // el festival: todo el oro de la sala vale doble (se suma lo que sube)
  let festGold = null;
  function festTick() { if (!hostSide()) return; if (evHere() !== 'festival') { festGold = null; return; } if (festGold == null) festGold = G.gold; if (G.gold > festGold) { const add = G.gold - festGold; G.gold += add; FX.text(G.heroes[0].x, G.heroes[0].y - 100, '¡x2!', '#ffc840'); } festGold = G.gold; }
  // las faroles del festival (cuelgan y se mecen), y el reloj del reto
  function evDraw(ctx, V, sx, sy) { const R = G.room; if (!R) return;
    if (evHere() === 'festival' && R.lanterns) { const T = G.time; for (const L of R.lanterns) { const sw = Math.sin(T * 1.6 + L.x) * 2, x = sx(L.x + sw), y = sy(L.y), s = V.s;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(FX.glow(L.c), x - 18 * s, y - 14 * s, 36 * s, 36 * s); ctx.restore();
      ctx.fillStyle = L.c; ctx.fillRect(x - 4 * s, y, 8 * s, 10 * s); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(x - 3 * s, y + s, 2 * s, 8 * s); ctx.fillStyle = '#3a2410'; ctx.fillRect(x - 4 * s, y - s, 8 * s, s); ctx.fillRect(x - 4 * s, y + 10 * s, 8 * s, s); ctx.fillRect(x - 0.5 * s, y - 6 * s, s, 5 * s); } }
    const Rt = G.reto; if (Rt && Rt.room === G.roomN && Rt.on) { const d = V.dpr, t = Math.max(0, Rt.t), urg = t < 10, txt = Math.floor(t / 60) + ':' + String(Math.ceil(t % 60) === 60 ? 59 : Math.floor(t % 60)).padStart(2, '0');
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.textAlign = 'right'; const X = V.Wd - 16 * d, Y = V.Hd * 0.3, fs = (urg ? 28 + Math.sin(G.time * 12) * 2 : 26) * d; ctx.font = `800 ${fs}px Cinzel, serif`; // (a la derecha, bajo el retrato: nada lo tapa)
      ctx.lineWidth = 5 * d; ctx.strokeStyle = '#140c14'; ctx.strokeText(txt, X, Y); ctx.fillStyle = urg ? '#ff6a4a' : '#ffe9a8'; ctx.fillText(txt, X, Y);
      ctx.font = `800 ${9 * d}px Nunito, sans-serif`; ctx.lineWidth = 3 * d; const t2 = 'RETO · OLEADA ' + Math.min(G.wave, 3) + ' DE 3'; ctx.strokeText(t2, X, Y + 14 * d); ctx.fillStyle = '#e8d39a'; ctx.fillText(t2, X, Y + 14 * d); ctx.restore(); } }
  /* ---------- la sala de reto y el mercader ambulante ---------- */
  const prevSpecial = Game.startSpecial;
  Game.startSpecial = sp => { if (sp.kind === 'reto') { G.roomWaves = Game.wavesFor(3); Game.nextWave(1.6); G.reto = { room: G.roomN, t: 50, on: true, won: false }; G.banner = { s: 'SALA DE RETO · TRES OLEADAS EN 50 SEGUNDOS', t: 0, life: 2.6 }; return true; }
    if (sp.kind === 'ambulante') { G.banner = { s: 'EL MERCADER AMBULANTE', t: 0, life: 2.2 }; Game.roomCleared(true); return true; }
    return prevSpecial ? prevSpecial(sp) : false; };
  const prevClear = Game.onCleared;
  Game.onCleared = () => { if (prevClear) prevClear(); const Rt = G.reto; if (!Rt || !Rt.on || Rt.room !== G.roomN || !hostSide()) return; Rt.on = false;
    if (Rt.t > 0) { Rt.won = true; if (G.room) G.room.retoWon = true; G.banner = { s: '¡RETO SUPERADO! · CON ' + Math.ceil(Rt.t) + ' SEGUNDOS DE SOBRA', t: 0, life: 3 }; G.slow = 0.5;
      if (typeof Equipo !== 'undefined') { Game.giftFrom(G.room.RW / 2, 170); for (const i of [0, 1]) Equipo.drop(i, 'sotano'); } } };
  function retoTick(real) { const Rt = G.reto; if (!Rt || Rt.room !== G.roomN) return; if (G.room && Rt.won) G.room.retoWon = true; if (!Rt.on || !hostSide()) return; Rt.t -= real;
    if (Rt.t <= 0) { Rt.on = false; G.banner = { s: '¡SE ACABÓ EL TIEMPO!', t: 0, life: 2.4 }; for (const e of G.foes) if (e.state !== 'die') { e.hp = 0; e.state = 'die'; e.t = 0; } G.queue = []; G.roomWaves = null; Game.roomCleared(true); } }
  function furnishEv(R, sp, F, q, T) {
    if (sp.kind === 'reto') { // el reloj de arena gigante al fondo y dos braseros de más
      const cx = R.RW / 2, cy = 190; R.props.push({ x: cx, y: cy, shadow: 18, draw: (img, api) => { const ctx = api.ctx, s = api.V.s, x = api.sx(cx), y = api.sy(cy), Rt = G.reto, f = Rt && Rt.room === G.roomN ? clamp(Rt.t / 50, 0, 1) : 1;
        ctx.fillStyle = '#5a3a1a'; ctx.fillRect(x - 14 * s, y - 52 * s, 28 * s, 4 * s); ctx.fillRect(x - 14 * s, y - 4 * s, 28 * s, 4 * s); ctx.fillRect(x - 13 * s, y - 50 * s, 3 * s, 48 * s); ctx.fillRect(x + 10 * s, y - 50 * s, 3 * s, 48 * s);
        ctx.fillStyle = 'rgba(200,230,255,0.35)'; ctx.beginPath(); ctx.moveTo(x - 9 * s, y - 48 * s); ctx.lineTo(x + 9 * s, y - 48 * s); ctx.lineTo(x + s, y - 27 * s); ctx.lineTo(x + 9 * s, y - 4 * s); ctx.lineTo(x - 9 * s, y - 4 * s); ctx.lineTo(x - s, y - 27 * s); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#e8c070'; const top = f * 18 * s; ctx.beginPath(); ctx.moveTo(x - top / 2, y - 28 * s - top); ctx.lineTo(x + top / 2, y - 28 * s - top); ctx.lineTo(x, y - 28 * s); ctx.closePath(); ctx.fill();
        const bot = (1 - f) * 18 * s; ctx.beginPath(); ctx.moveTo(x - bot / 2 - 2 * s, y - 4 * s); ctx.lineTo(x + bot / 2 + 2 * s, y - 4 * s); ctx.lineTo(x, y - 4 * s - bot); ctx.closePath(); ctx.fill(); if (f > 0 && f < 1) ctx.fillRect(x - 0.5 * s, y - 28 * s, s, 24 * s);
        ctx.fillStyle = '#ffe9a8'; ctx.fillRect(x - 13 * s, y - 52 * s, 26 * s, s); } });
      T.solid(R, cx - 14, cy - 6, cx + 14, cy + 1); R.lights.push({ x: cx, y: cy - 30, r: 150, c: [255, 200, 120], a: 0.6 }); }
    if (sp.kind === 'ambulante') { const sx = 220, sy = 236, m = T.npc(R, 'persia', 'ambulante', sx, sy - 14, { greet: true, lines: ['Vengo de muy lejos y me voy mañana. Lo que ven, lo ven una sola vez.', 'Seda, especias… y esto. Esto no lo tiene nadie.', 'El precio es alto porque el camino fue largo.'] });
      R.props.push({ x: sx, y: sy - 24, img: Util.stall('persia', 'back'), ox: 68, oy: 92, shadow: 0 }, { x: sx, y: sy, img: Util.stall('persia'), ox: 68, oy: 116, shadow: 50 }); T.solid(R, sx - 56, sy - 30, sx + 56, sy + 2);
      T.rug(R, 430, 282, 150, 44, 'persia');
      const o = T.slot({ k: 'rare' }), x = 430, y = 284, cost = T.price(150, F), slot0 = Equipo.SLOTS[Math.floor(q() * Equipo.SLOTS.length)];
      R.props.push({ x, y, shadow: 9, draw: (img, api) => { img(Util.pedestal(), x, y, 12, 31); if (!Torre.RS.u[o.slot]) { api.ctx.save(); api.ctx.globalCompositeOperation = 'lighter'; api.glowAt('#ffc53d', x, y - 34, 18 + Math.sin(G.time * 3) * 3, 0.55); api.ctx.restore(); img(Util.item('equipo'), x, y - 36 + Math.sin((G.rt || 0) * 2.4) * 1.6, 8, 8); } } });
      T.solid(R, x - 9, y - 6, x + 9, y + 1); R.lights.push({ x, y: y - 30, r: 120, c: [255, 200, 90], a: 0.8 });
      T.inter(R, { x, y: y + 6, r: 28, o, label: () => (Torre.RS.u[o.slot] ? null : `COMPRAR LO RARO · ${cost} ORO`), sub: () => 'Una pieza legendaria · solo hoy', use: h => {
        if (Torre.RS.u[o.slot]) return; if (G.gold < cost) { FX.text(x, y - 40, 'FALTA ORO', '#ff9a8a'); return; } G.gold -= cost; Torre.RS.u[o.slot] = 1; Game.play(h, 'a1'); Game.giftFrom(m.x, m.y - 34);
        const cur = G.eq[h.id] && G.eq[h.id].weapon; Equipo.give(h.id, Equipo.make(Equipo.WORLD_SET[F.world] || 'jardines', slot0, 3, slot0 === 'weapon' && cur ? cur.wt | 0 : 0), 'ambulante'); } });
      R.ambient = R.ambient.map(v => Math.round(v * 0.8)); R.grade = Object.assign({}, R.grade, { tint: [255, 160, 220], amt: 0.08 }); }
  }
  // guardar y seguir: las maldiciones y las pociones de este piso; en línea: lo que manda el anfitrión
  const saveData = () => ({ maldicion: G.curse && G.curse.n === floorN() ? { n: G.curse.n, on: G.curse.on } : null, pocion: G.pocion || null });
  function load(save) { G.curse = save && save.maldicion && typeof save.maldicion === 'object' ? { n: save.maldicion.n | 0, on: Object.assign({}, save.maldicion.on || {}), ask: null } : null;
    G.pocion = save && Array.isArray(save.pocion) ? save.pocion.slice(0, 2) : [null, null]; G.stats = null; G.awards = null; lastN = 0; }
  function fromEv(ev, rt) { if (ev !== undefined) G.ev = ev && EVN[ev.k] ? { k: ev.k, room: G.roomN, paid: true } : null; if (rt !== undefined) G.reto = rt ? Object.assign({}, rt, { room: G.roomN }) : null; }
  const netEv = () => ({ ev: G.ev && G.ev.room === G.roomN ? { k: G.ev.k } : null, rt: G.reto && G.reto.room === G.roomN ? { t: Math.round(G.reto.t * 10) / 10, on: G.reto.on, won: G.reto.won } : null });
  function fromHost(c, p, a) { if (c !== undefined) G.curse = c; if (Array.isArray(p)) G.pocion = p; if (a && a.list && (!G.awards || G.awards.n !== a.n)) G.awards = Object.assign({}, a, { t: -5 }); else if (a === null && G.awards && G.awards.t > 0.5) G.awards = null; }
  const netAwards = () => (G.awards ? { n: G.awards.n, list: G.awards.list } : null);
  Game.curseN = nCurses;
  return { CURSES, POCIONES, on, nCurses, touch, drink, pot, camp, awards, open, saveData, load, fromHost, netAwards, furnishEv, fromEv, netEv, evHere, isOpen: () => !!UI, get ui() { return UI; }, stats: () => S() };
})();
