/* =========================================================================
   LA ARENA (fase 14) — el duelo chico: uno contra uno con los cuatro
   oficios. Sale en dos sitios: el torneo de GameHub (Hub.onPlay, lo arma
   Main) y «practicar» con Gordafarid, la maestra de armas, en el
   campamento (amistoso: no se gana ni se pierde nada).

   · Rondas de 60 s: gana quien tumbe al otro o quien tenga más vida al
     acabarse el tiempo. Gana el duelo el primero en llegar a `need` rondas
     («al mejor de 3»). El que pierde la ronda elige un don de los Patronos
     (si empatan, uno cada uno): la siguiente pelea ya es distinta.
   · Golpes: los de siempre. Cada héroe lleva una «sombra» en G.foes
     (`e.duel`), que es el blanco del otro; los estados de los dones caen
     sobre ella y aquí se pasan al héroe (frenar, atrapar, quemar…).
   · Aguante: recibir varios golpes seguidos lo hace tambalear y enseguida
     queda cubierto un momento: nadie puede quedar atrapado sin salida.
   · Furia: sube al pegar y al recibir; llena, el botón PAREJA suelta la
     técnica del oficio (salto con escudo, andanada, cristal y estallido,
     salto con las espadas).
   · La reliquia: dos veces por ronda suena la campana y cae algo en el
     centro (vida, furia o cristal); se la lleva quien aguante ahí un
     instante, solo.

   G.duel = { ph: 'intro'|'pelea'|'ko'|'don'|'fin', t, clock, round, wins,
     need, modo: 'torneo'|'practica', furia, rel, gan (quién ganó la ronda:
     0, 1 o −1), fin (quién ganó todo), st (cuentas para el cierre) }
   El piso del duelo es uno inventado (90 + lugar): por eso en línea el otro
   aparato arma la misma sala sin mandar nada nuevo; el marcador va en `du`.
   ========================================================================= */
const Arena = (() => {
  const G = Game.G, MAX = 330, RONDA = 60, PHS = ['intro', 'pelea', 'ko', 'don', 'fin'], MODOS = ['torneo', 'practica'], RELS = ['vida', 'furia', 'cristal'];
  const LUGARES = [
    { id: 'zurkhaneh', n: 'La Zurkhaneh', w: 'persia' }, { id: 'ishtar', n: 'La Puerta de Ishtar', w: 'babilonia' }, { id: 'karnak', n: 'Karnak', w: 'egipto' }, { id: 'taprohm', n: 'Ta Prohm', w: 'angkor' },
    { id: 'sacsay', n: 'Sacsayhuamán', w: 'andes' }, { id: 'urnes', n: 'La iglesia de Urnes', w: 'norte' }, { id: 'cima', n: 'La Cima', w: 'cima' } ];
  // lo que pega y lo que aguanta cada oficio aquí (medido con muchos duelos de la máquina contra la máquina)
  const K = { guard: { pega: 0.81, vida: 1.05 }, arch: { pega: 0.89, vida: 0.97 }, alch: { pega: 1.11, vida: 1.02 }, dancer: { pega: 1.04, vida: 1.11 } };
  const online = () => typeof NetPlay !== 'undefined' && NetPlay.on && G.net, client = () => online() && NetPlay.isClient;
  let cfg = null, back = null, nuevo = true;
  const num = id => Math.max(0, LUGARES.findIndex(l => l.id === id));
  const plan = (n, seed) => { const L = LUGARES[clamp(n - 90, 0, LUGARES.length - 1)]; return { n, world: L.w, arena: L.id, lugar: L.n, idx: 0, seed: (seed >>> 0) || 1, seq: [{ id: 0, kind: 'arena', next: [] }], path: [0] }; };
  /* ---------- el lugar ---------- */
  function sala(F) {
    if (F.arena === 'zurkhaneh') return Zurkhaneh.build();
    const R = Room.build('boss', 900 + F.n, 1, F.world, { plain: true }); R.name = F.lugar; R.vitor = 0; R.campana = 0; R.centro = { x: R.RW / 2, y: (R.bounds[2] + R.bounds[3]) / 2 + 6 };
    // la gente del lugar mira desde los lados de la puerta
    const L = Util.PEOPLE[F.world], roles = ['mercader', 'escriba', 'sacerdote', 'apostador'].filter(r => L && L[r]); const flips = new Map(), flip = c => { let f = flips.get(c); if (!f) flips.set(c, (f = Pix.flip(c))); return f; };
    roles.forEach((r, i) => { const x = R.RW / 2 + [-226, -186, 186, 226][i], y = R.bounds[2] + [2, -3, -3, 2][i], f = i < 2 ? 1 : -1; R.props.push({ x, y, shadow: 9, draw: img => { const fr = Util.person(L[r].look, Math.floor(G.time / (R.vitor > 0 ? 0.18 : 0.6) + i) % 2), z = R.vitor > 0 ? Math.abs(Math.sin(G.time * 9 + i * 1.7)) * 5 * Math.min(1, R.vitor) : 0; img(f > 0 ? fr : flip(fr), x, y - z, 24, 64); } }); });
    return R;
  }
  /* ---------- empezar ---------- */
  // el duelo del torneo (o suelto): sin equipo ni talentos, los dos iguales
  function torneo(o, puppet) {
    back = null; cfg = { kinds: o.kinds.slice(0, 2), names: o.names || null, need: clamp(o.need | 0 || 2, 1, 5), modo: 'torneo', map: o.map || 'zurkhaneh', sale: o.sale || null, alFin: o.alFin || null, ctrl: o.ctrl || ['human', 'human'], evt: !!o.evt };
    Game.start(Game.G.room || Room.build(), cfg.kinds); G.queue = []; G.waveT = 1e9; G.gold = 0; G.parts = 0; G.gear = [{}, {}]; G.dones = [[], []]; G.keys = 0; G.boonOffer = null; G.itemCard = null; G.curse = null; G.pocion = [null, null]; G.stats = null; G.awards = null; G.playT = 0; G.lazo = 0;
    if (typeof Habitantes !== 'undefined') Habitantes.load(null); G.hab = {}; if (typeof Equipo !== 'undefined') Equipo.load(null); if (typeof Oficios !== 'undefined') Oficios.load(); G.tal = [[0, 0], [0, 0]]; G.pet = [null, null];
    Game.setControl(cfg.ctrl[0], cfg.ctrl[1]); G.demo = false; nuevo = true;
    G.floor = plan(90 + num(cfg.map), 1 + Math.floor(Math.random() * 1e6)); Game.enterRoom(0, null, false, !!puppet);
  }
  // practicar con la maestra: se guarda dónde estaban y al terminar vuelven al campamento tal como lo dejaron
  function practica(o = {}) {
    if (G.duel || !G.floor || (G.trans && G.trans.ph) || client()) return false;
    cfg = { kinds: G.kinds.slice(), names: null, need: 1, modo: 'practica', map: o.map || 'zurkhaneh', ctrl: G.ctrl.slice() }; nuevo = true;
    back = { floor: G.floor, idx: G.floor.idx, sala: Torre.saveData().sala, lazo: G.lazo, stats: G.stats, dones: JSON.parse(JSON.stringify(G.dones)), gold: G.gold, parts: G.parts, rt: G.rt, playT: G.playT || 0 };
    G.trans = { ph: 'dark', t: 0, door: null, fn: () => { G.floor = plan(90 + num(cfg.map), 7); Game.enterRoom(0); }, card: { k: 'fight', title: 'LA ZURKHANEH', sub: 'Duelo amistoso con Gordafarid: aquí nadie pierde nada' } };
    return true;
  }
  function volver() {
    const B = back; if (!B) return; back = null;
    G.trans = { ph: 'dark', t: 0, door: null, fn: () => { G.duel = null; G.boonOffer = null; G.floor = B.floor; G.dones = B.dones; G.gold = B.gold; G.parts = B.parts; G.stats = B.stats; Torre.recordar(B.idx, B.sala); Game.enterRoom(B.idx, null, true); G.lazo = B.lazo; G.stats = B.stats; G.rt = B.rt || 0; G.playT = B.playT; G.banner = null; }, card: { k: 'camp', title: 'CAMPAMENTO', sub: 'Piso ' + B.floor.n } };
  }
  // (lo llama enterRoom al armar el piso del duelo)
  function armar() {
    const R = G.room; if (!cfg) cfg = { kinds: G.kinds, names: null, need: 2, modo: 'torneo', map: 'zurkhaneh', ctrl: G.ctrl };
    G.duel = { ph: 'intro', t: 0, clock: RONDA, round: 1, wins: [0, 0], need: cfg.need, modo: cfg.modo, furia: [0, 0], rel: null, relN: 0, gan: -1, fin: null, st: { dano: [0, 0], golpes: [0, 0], esq: [0, 0], combo: [0, 0] } };
    G.cleared = false; G.roomWaves = null; G.queue = []; G.banner = null; mente = [{}, {}]; void R; ronda();
  }
  function ronda() {
    const D = G.duel, R = G.room, c = centro(), lej = Math.min(124, (R.bounds[1] - R.bounds[0]) * 0.28);
    D.ph = 'intro'; D.t = 0; D.clock = RONDA; D.rel = null; D.relN = 0; D.gan = -1; D.toque = false;
    G.shots = []; G.pools = []; G.cauldrons = []; G.dtrails = []; G.loot = []; G.ghosts = []; G.slow = 0; G.hold = G.hold || [false, false];
    G.heroes.forEach((h, i) => { h.x = c.x + (i ? lej : -lej); h.y = c.y; h.vx = h.vy = 0; h.face = i ? -1 : 1; h.anim = 'idle'; h.at = 0; h.hp = 1; h.down = false; h.revive = 0; h.hurt = 0; h.inv = 0; h.sp = 1.2; h.dash = 0; h.dashCd = 0; h.block = 0; h.crystal = 0; h.vault = null; h.fly = null; h.z = 0; h.combo = 0; h.buffer = false; h.reloadT = 0; h.bolts = 0; h.stg = 0; h.serie = 0; h.rooted = 0; h.frozen = 0; h.cold = 0; h.sink = 0; h.goTo = null; D.furia[i] = Math.min(60, D.furia[i] * 0.6); });
    G.foes = G.heroes.map((h, i) => ({ kind: 'rival' + i, duel: h, x: h.x, y: h.y, z: 0, vx: 0, vy: 0, face: h.face, anim: 'idle', at: 0, hp: MAX, max: MAX, state: 'walk', t: 0, hurt: 0, last: [-9, -9], alpha: 1, r: 10, tele: null, mark: 0, slow: 0, st: {}, xpGiven: true, inert: true }));
  }
  const centro = () => G.room.centro || { x: G.room.RW / 2, y: (G.room.bounds[2] + G.room.bounds[3]) / 2 };
  const sombraDe = i => G.foes.find(e => e.kind === 'rival' + i);

  /* ---------- un golpe entre héroes (viene de Game.damage) ---------- */
  function golpe(e, amt, from, kb, opts = {}) {
    const h = e.duel, D = G.duel; if (!D || D.ph !== 'pelea' || h.down) return;
    const goteo = !!(opts.noHook && opts.noCrit && opts.tiny); // (quemaduras y veneno: no se esquivan)
    if (from.id === h.id) { if (!goteo) return; from = G.heroes[1 - h.id]; } if (from.id !== 0 && from.id !== 1) return;
    if (!goteo && (h.inv > 0 || h.z > 14 || h.fly)) { if (h.dash > 0 && !(G.time - (h.esqT || -9) < 0.5)) { h.esqT = G.time; D.st.esq[h.id]++; furia(h.id, 4); FX.text(h.x, h.y - 70, '¡ESQUIVA!', '#bfe8ff'); } return; }
    if (!goteo && h.block > 0 && h.kind === 'guard' && Math.sign(from.x - h.x) === h.face) { // el muro de escudo para lo que viene de frente
      if (!(G.time - (h.blkT || -9) < 0.18)) { h.blkT = G.time; FX.play('blockhit', { x: h.x + h.face * 16, y: h.y, f: h.face }); FX.text(h.x, h.y - 70, '¡BLOQUEO!', '#ffe39a'); furia(h.id, 9); G.hitStop = Math.max(G.hitStop, 0.05); if (dist(from, h) < 76) { from.vx += h.face * 260; from.anim = 'hurt'; from.at = 0; } } return; }
    amt = Game.dmgMod ? Game.dmgMod(e, from, amt, opts) : amt; if (opts.noHook) amt *= 0.48; if (e.st && e.st.maldito > 0) amt *= 0.89; let crit = false;
    if (!goteo && !opts.noCrit && (opts.crit || (!opts.tiny && Math.sign(from.x - h.x) === -h.face))) { crit = true; amt *= 1.3 * (Game.critMul ? Game.critMul(from) : 1); }
    if (e.mark > 0) amt *= 1.25; amt *= K[from.kind].pega / K[h.kind].vida; if (Game.hurtMod) amt = Game.hurtMod(h, amt);
    if (!goteo && h.crystal > 0) { h.crystal = 0; h.inv = 0.4; FX.burst(h.x, h.y, 30, 14, ['#bfefff', '#ffffff', '#9fd8ff'], 90, { add: true, g: 60 }); FX.text(h.x, h.y - 70, '¡CRISTAL!', '#bfefff'); return; }
    const antes = h.hp * MAX; amt = Math.min(amt, antes + 0.5); h.hp = Math.max(0, h.hp - amt / MAX); e.hp = Math.max(1, h.hp * MAX);
    D.st.dano[from.id] += Math.min(amt, antes); furia(from.id, amt * 0.42); furia(h.id, amt * 0.58);
    const a = Math.atan2(h.y - from.y, h.x - from.x);
    if (!goteo) { D.st.golpes[from.id]++; h.hurt = opts.tiny ? 0.1 : 0.24; G.hitStop = Math.max(G.hitStop, opts.tiny ? 0.012 : crit ? 0.085 : opts.big ? 0.07 : 0.035); G.shake = Math.max(G.shake, opts.tiny ? 0.6 : crit ? 4.4 : opts.big ? 4 : 1.8); G.hurtFlash[h.id] = opts.tiny ? Math.max(G.hurtFlash[h.id], 0.08) : 0.22;
      const km = opts.big ? 0.95 : 0.6; h.vx += Math.cos(a) * kb * km; h.vy += Math.sin(a) * kb * km * 0.6;
      // serie: cuántos le pega sin que el otro conteste
      from.serie = G.time - (from.serieT || -9) < 1.3 ? (from.serie || 0) + 1 : 1; from.serieT = G.time; h.serie = 0; D.st.combo[from.id] = Math.max(D.st.combo[from.id], from.serie);
      // aguante: un golpe fuerte o muchos seguidos lo hacen tambalear; después queda cubierto un instante
      h.stg = (h.stg || 0) + amt; const fuerte = opts.big && !opts.tiny; if ((fuerte || h.stg > 34) && h.anim !== 'roll') { h.stg = 0; h.inv = Math.max(h.inv, 0.42); h.block = 0; if (h.anim !== 'whirl') Game.play(h, 'hurt'); if (fuerte && G.room.vitor < 0.7) G.room.vitor = 0.7; }
      if (crit) FX.text(h.x, h.y - 78, '¡CRÍTICO!', '#ffd23a'); }
    if (!opts.tiny || crit || goteo) FX.text(h.x + rr(-6, 6), h.y - 58, '-' + Math.max(1, Math.round(amt / MAX * 100)), crit ? '#ffd23a' : opts.col || '#ffb0a0', opts.big || crit);
    if (Game.onHit && !opts.noHook) Game.onHit(e, from, opts, amt);
    const pat = opts.slot && Game.patOf ? Game.patOf(from, opts.slot) : null;
    if (!goteo) FX.play('hit', { x: h.x, y: h.y, h: 30, a, f: e.kind, b: opts.big ? 1 : 0, c: crit ? 1 : 0, t: opts.tiny && !crit ? 1 : 0, p: pat || '' });
    if (h.hp <= 0) caer(h, from);
  }
  const furia = (i, v) => { const D = G.duel; if (D) { const a = D.furia[i]; D.furia[i] = Math.min(100, a + v); if (a < 100 && D.furia[i] >= 100) { const h = G.heroes[i]; FX.text(h.x, h.y - 86, '¡FURIA LISTA!', '#ffd890', true); FX.burst(h.x, h.y - 24, 10, 16, ['#ffd890', '#ff8a4a', '#ffffff'], 90, { add: true, g: -20 }); } } };
  function caer(h, from) {
    const D = G.duel; h.hp = 0; h.down = true; h.anim = 'hurt'; h.at = 1; h.revive = 0; h.vx = h.vy = 0;
    G.slow = 1; G.shake = 9; G.hitStop = Math.max(G.hitStop, 0.14); G.room.vitor = 3; FX.burst(h.x, h.y, 12, 22, ['#e8d8b0', '#c8a878', '#ffffff'], 90, { g: 200 }); FX.add({ k: 'ring', x: h.x, y: h.y, r0: 6, r1: 70, w: 4, col: 'rgba(255,226,160,A)', life: 0.5 });
    cierra(G.heroes[1 - h.id].down ? -1 : from.id, 'ko'); void D;
  }
  function cierra(g, como) { const D = G.duel; D.ph = 'ko'; D.t = 0; D.gan = g; D.como = como; if (g >= 0) D.wins[g]++; D.rel = null; G.foes.forEach(e => { e.inert = true; e.st = {}; }); G.shots = []; }

  /* ---------- la sombra sigue a su héroe y le pasa lo que le cae ---------- */
  function sombra(e, sim, real) {
    const h = e.duel, D = G.duel, s = e.st || (e.st = {}); e.x = h.x; e.y = h.y; e.z = h.z; e.face = h.face; e.t = 0; e.hp = Math.max(1, h.hp * MAX); e.inert = h.down || !D || D.ph !== 'pelea'; e.noAtk = false;
    if (e.hurt > 0) e.hurt -= real; if (e.mark > 0) e.mark -= sim; if (e.slow > 0) e.slow -= sim;
    if (e.vx || e.vy) { if (!(h.inv > 0)) { h.vx += e.vx * 0.5; h.vy += e.vy * 0.5; } e.vx = e.vy = 0; } // (la marea empuja, el manto atrae)
    // atrapar y congelar no se encadenan: después de un rato el cuerpo se suelta solo y por un momento no lo agarran otra vez
    for (const [k, tope, libre] of [['enredado', 0.45, 3.4], ['congelado', 1.5, 2.2], ['cegado', 1.4, 2]]) { const a = '_a' + k, n = '_n' + k; if (s[k] > 0) { if (G.time < (e[n] || 0)) s[k] = 0; else if ((e[a] = (e[a] || 0) + sim) > tope) { s[k] = 0; e[a] = 0; e[n] = G.time + libre; } } else e[a] = 0; }
    if (h.stg > 0) h.stg = Math.max(0, h.stg - sim * 14);
  }
  // cuánto lo frenan (sirve igual en los dos aparatos: sale de los estados de su sombra)
  function freno(h) { if (!G.duel) return 1; const e = sombraDe(h.id); if (!e) return 1; const s = e.st || {}; if (s.enredado > 0) return 0; return (s.mojado > 0 ? 0.78 : 1) * (s.congelado > 0 ? 0.55 : 1) * (e.slow > 0 ? 0.78 : 1) * (Dones.frio && Dones.frio(1 - h.id) && dist(G.heroes[0], G.heroes[1]) < 50 ? 0.8 : 1); }
  const prevSpd = Game.heroSpd; Game.heroSpd = h => (prevSpd ? prevSpd(h) : 1) * freno(h);

  /* ---------- la técnica de furia (el botón PAREJA) ---------- */
  const prevPar = Game.parejaHook; Game.parejaHook = h => { if (!G.duel) return prevPar ? prevPar(h) : false; tecnica(h); return true; };
  function tecnica(h) {
    const D = G.duel, o = G.heroes[1 - h.id]; if (D.ph !== 'pelea' || h.down || h.fly) return; if (D.furia[h.id] < 100) { FX.text(h.x, h.y - 70, 'FURIA ' + Math.floor(D.furia[h.id]) + ' %', '#c8a888'); return; }
    D.furia[h.id] = 0; h.face = Math.sign(o.x - h.x) || h.face; if (Game.onEvent) Game.later(0.35, () => { if (G.duel === D && D.ph === 'pelea') Game.onEvent('pareja', h); }); G.room.vitor = Math.max(G.room.vitor || 0, 0.8);
    FX.add({ k: 'ring', x: h.x, y: h.y, r0: 34, r1: 4, w: 3, col: 'rgba(255,200,110,A)', life: 0.3 }); FX.play('nova', { x: h.x, y: h.y, r: 30, p: 'sol' });
    if (h.kind === 'guard' || h.kind === 'dancer') { const g = h.kind === 'guard', dx = o.x - h.x, dy = o.y - h.y, l = Math.hypot(dx, dy) || 1, m = Math.min(l, 190); h.block = 0; h.fly = { t: 0, T: g ? 0.46 : 0.34, x0: h.x, y0: h.y, x1: h.x + dx / l * m, y1: h.y + dy / l * m }; Game.play(h, 'a3'); h.hit = true; h.inv = 0.5; FX.text(h.x, h.y - 78, g ? '¡CAE EL ESCUDO!' : '¡SALTO DE ESPADAS!', '#ffe0a0', true);
      FX.add({ k: 'ring', x: h.fly.x1, y: h.fly.y1, r0: 44, r1: 30, w: 2, col: 'rgba(255,120,70,A)', life: g ? 0.46 : 0.34 }); }
    else if (h.kind === 'arch') { Game.play(h, 'shoot'); h.hit = true; h.at = 0.5; FX.text(h.x, h.y - 78, '¡ANDANADA!', '#bfe8ff', true);
      for (let i = 0; i < 6; i++) Game.later(0.06 + i * 0.07, () => { if (h.down || !G.duel) return; const sx = h.x + h.face * 14, sy = h.y - 30, an = Math.atan2(o.y - 22 - sy, o.x - sx) + (i - 2.5) * 0.085 * (i % 2 ? 1 : -1); G.shots.push({ k: 'arrow', x: sx, y: sy, vx: Math.cos(an) * 520, vy: Math.sin(an) * 520, life: 0.9, power: 10, from: h, px: sx, py: sy, pierce: true, hitSet: new Set(), slot: 'pareja' }); }); }
    else { Game.play(h, 'a2'); h.hit = true; h.crystal = 7; FX.text(h.x, h.y - 78, '¡CRISTAL Y ESTALLIDO!', '#bfffd8', true);
      [[0, 0], [-30, 12], [30, -10], [0, 22]].forEach(([dx, dy], i) => G.shots.push({ k: 'flask', x: h.x, y: h.y, z: 40, x0: h.x, y0: h.y, tx: o.x + o.vx * 0.25 + dx, ty: o.y + o.vy * 0.25 + dy, t: 0, T: 0.42 + i * 0.07, from: h, big: true, slot: 'pareja' })); }
  }

  /* ---------- la reliquia de la campana ---------- */
  const CAE = 0.8, RT = [42, 20];
  function reliquia(sim) {
    const D = G.duel; if (!D.rel && D.relN < RT.length && D.clock <= RT[D.relN]) { const c = centro(), k = pick(RELS.filter(x => x !== D.relU)); D.relN++; D.relU = k; D.rel = { k, t: 0, x: c.x, y: c.y, p: 0, by: -1 }; G.room.campana = 1.5; FX.text(c.x, c.y - 92, '¡LA CAMPANA!', '#ffe9a8', true); }
    const L = D.rel; if (!L) return; L.t += sim; if (L.t < CAE) return; if (!L.cayo) { L.cayo = true; G.shake = Math.max(G.shake, 3); FX.play('slam', { x: L.x, y: L.y, r: 26 }); }
    const c = G.heroes.filter(h => !h.down && Math.hypot(h.x - L.x, (h.y - L.y) * 1.5) < 24); if (c.length === 1) { const h = c[0]; if (L.by !== h.id) { L.by = h.id; L.p = 0; } L.p += sim / 0.65; } else L.p = Math.max(0, L.p - sim * (c.length ? 0 : 1.2));
    if (L.p >= 1) { const h = G.heroes[L.by]; D.rel = null; G.room.vitor = Math.max(G.room.vitor || 0, 0.8); FX.play('gift', { x: Math.round(h.x), y: Math.round(h.y), x0: Math.round(L.x), y0: Math.round(L.y), k: 'dye', c: RCOL[L.k] });
      if (L.k === 'vida') { h.hp = Math.min(1, h.hp + 0.2); FX.text(h.x, h.y - 80, '+20 VIDA', '#ff9a9a', true); } else if (L.k === 'furia') furia(h.id, 55); else { h.crystal = 9; FX.text(h.x, h.y - 80, 'CUBIERTO DE CRISTAL', '#bfefff', true); } }
    else if (L.t > 12) { FX.burst(L.x, L.y, 10, 12, ['#c8b8a0', '#ffffff'], 40, { add: true, g: 20 }); D.rel = null; }
  }
  const RCOL = { vida: '#ff6a6a', furia: '#ffb040', cristal: '#9fe8ff' }, RN = { vida: 'VIDA', furia: 'FURIA', cristal: 'CRISTAL' };

  /* ---------- las rondas ---------- */
  const DUR_INTRO = D => (D.round === 1 ? 3.1 : 2.1);
  function step(real) {
    const D = G.duel, R = G.room; if (!D) return; G.rt = (G.rt || 0) + real; G.lazo = 0; if (G.trans && G.trans.ph) return; D.t += real; animo(real);
    if (D.ph === 'intro') { if (D.t > DUR_INTRO(D)) { D.ph = 'pelea'; D.t = 0; G.foes.forEach(e => { e.inert = false; }); } }
    else if (D.ph === 'pelea') { const sim = G.hitStop > 0 ? 0 : G.slow > 0 ? real * 0.3 : real; D.clock = Math.max(0, D.clock - sim); reliquia(sim);
      if (D.ph === 'pelea' && D.clock <= 0) { const [a, b] = G.heroes, d = a.hp - b.hp; G.room.vitor = 2; G.slow = 0.4; cierra(Math.abs(d) < 0.005 ? -1 : d > 0 ? 0 : 1, 'tiempo'); } }
    else if (D.ph === 'ko') { if (D.t > 2.9) { const tope = D.need * 2 - 1, w = D.wins, done = w[0] >= D.need || w[1] >= D.need || (D.round >= tope && w[0] !== w[1]) || D.round >= tope + 1; if (done) final(); else if (D.modo === 'practica') { D.round++; ronda(); } else ofrecer(); } }
    else if (D.ph === 'don') { if (!G.boonOffer) { D.round++; ronda(); } }
    void R;
  }
  const animo = real => { const R = G.room; if (R.vitor > 0) R.vitor = Math.max(0, R.vitor - real); if (R.campana > 0) R.campana = Math.max(0, R.campana - real); };
  function ofrecer() { const D = G.duel; D.ph = 'don'; D.t = 0; for (const h of G.heroes) { h.down = false; h.anim = 'idle'; h.at = 0; h.hp = Math.max(h.hp, 0.3); h.vx = h.vy = 0; }
    D.nuevo = D.gan >= 0 ? 1 - D.gan : -1; if (D.gan >= 0) Dones.offerFor(1 - D.gan); else { Dones.offerFor(0); if (G.boonOffer) G.boonOffer.order = [0, 1]; } }
  function final() { const D = G.duel, w = D.wins; D.ph = 'fin'; D.t = 0; D.fin = w[0] === w[1] ? -1 : w[0] > w[1] ? 0 : 1; G.room.vitor = 4; for (const h of G.heroes) { h.vx = h.vy = 0; if (h.down && h.id !== 1 - D.fin) h.down = false; }
    if (D.modo === 'torneo' && online() && NetPlay.isHost) NetPlay.send({ t: 'res', r: { winner: D.fin, mode: 'duel', wins: w.slice(), names: [nombre(0), nombre(1)] } }, true, '*'); // (el torneo en línea lo anota solo)
    if (D.modo === 'torneo' && cfg && cfg.alFin) cfg.alFin(D.fin, w.join(' – ')); }

  /* ---------- la máquina en el duelo ---------- */
  let mente = [{}, {}];
  const prevNav = Game.aiNav; Game.aiNav = (h, o, sim) => (G.duel ? nav(h, o, sim) : prevNav ? prevNav(h, o, sim) : null);
  function nav(h, o, sim) {
    const D = G.duel; if (D.ph !== 'pelea' || h.down || o.down) return [0, 0]; const M = mente[h.id] || (mente[h.id] = {}), wp = Game.wpn(h), B = G.room.bounds, dx = o.x - h.x, dy = o.y - h.y, d = Math.hypot(dx, dy * 1.2), busy = Game.busy(h), P = Math.max(0.01, sim);
    h.aiCd -= sim; M.t = (M.t || 0) - sim; if (M.t <= 0) { M.t = rr(0.5, 1.2); M.s = rnd() < 0.5 ? -1 : 1; M.aire = rnd() < 0.3; M.osado = rnd() < 0.5; }
    // ver venir el golpe: una decisión por golpe (a veces reacciona, a veces no)
    const pega = /^a\d$/.test(o.anim) || o.anim === 'shoot' || o.anim === 'charge' || o.anim === 'whirl', clave = pega ? o.anim + (o.combo | 0) + Math.floor(G.time * 1.1) : ''; if (clave !== M.vio) { M.vio = clave; M.reac = pega && rnd() < 0.4; }
    const cerca = o.kind === 'arch' ? d < 260 : o.kind === 'alch' ? d < 190 : d < 74, frasco = G.shots.some(s => s.k === 'flask' && s.from !== h && Math.hypot(s.tx - h.x, s.ty - h.y) < 26 && s.t > 0.16) || (o.fly && Math.hypot(o.fly.x1 - h.x, o.fly.y1 - h.y) < 46);
    if (((M.reac && cerca && o.at > 0.1) || (frasco && rnd() < P * 6)) && !busy) { M.reac = false; if (h.kind === 'guard' && h.sp <= 0 && !frasco) { h.face = Math.sign(dx) || h.face; Game.special(h); } else if (h.dashCd <= 0) { const a = Math.atan2(dy, dx) + (PI / 2) * M.s + (d < 60 ? 0.5 * M.s : 0); Game.dodge(h, Math.cos(a), Math.sin(a)); } }
    if (D.furia[h.id] >= 100 && !busy && rnd() < P * (h.kind === 'alch' ? 2 : 1.6) && (h.kind === 'arch' ? d < 250 : h.kind === 'alch' ? d < 190 : d < 170)) Game.pareja(h);
    let ax = 0, ay = 0; const ir = (x, y, f = 1) => { const l = Math.hypot(x - h.x, y - h.y); if (l > 6) { ax = (x - h.x) / l * f; ay = (y - h.y) / l * f; } };
    const L = D.rel, quiere = L && L.t > 0.4 && (h.hp < 0.8 || L.k !== 'vida') && (M.osado || Math.hypot(h.x - L.x, h.y - L.y) < Math.hypot(o.x - L.x, o.y - L.y) + 20);
    const melee = (h.kind === 'guard' || h.kind === 'dancer' || wp === 'incensario') && wp !== 'chakram';
    if (melee) {
      const reach = wp === 'urumi' ? 60 : wp === 'alabarda' ? 46 : h.kind === 'dancer' ? 30 : 42; if (h.kind === 'dancer' && h.sp <= 0 && d < 42 && !busy && rnd() < P * 3) Game.special(h);
      if (quiere && d > 60) ir(L.x, L.y); else if (M.aire && d < 110 && h.aiCd > -0.6) { ax = -Math.sign(dx) * 0.7; ay = M.s * 0.7; } else { const tx = o.x - Math.sign(dx || 1) * reach * 0.85; ir(tx, o.y); }
      if (d > 86 && h.dashCd <= 0 && !busy && rnd() < P * (d < 170 ? 2.6 : 1.6)) { Game.dodge(h, dx, dy); M.emb = G.time; }
      if (M.emb && G.time - M.emb > 0.12 && G.time - M.emb < 0.32 && d < reach + 34) { M.emb = 0; h.face = Math.sign(dx) || h.face; Game.attack(h); }
      if (d < reach + 20 && Math.abs(dy) < 16 && !busy && h.aiCd <= 0) { h.face = Math.sign(dx) || h.face; Game.attack(h); h.aiCd = rr(0.1, 0.5); M.sigue = rnd() < 0.75; }
      if (busy && /^a\d/.test(h.anim) && h.at > 0.5 && h.combo < 3 && d < reach + 26 && M.sigue) Game.attack(h);
    } else {
      const want = wp === 'chakram' ? 90 : wp === 'cerbatana' ? 130 : h.kind === 'alch' ? 104 : 148; if (h.sp <= 0 && !busy) { if (h.kind === 'arch' && d < 220 && rnd() < P * 1.2) Game.special(h); else if (h.kind === 'alch' && h.hp < 0.72 && d > 60) Game.special(h); }
      if (quiere) ir(L.x, L.y); else { const f = clamp((d - want) / 46, -1, 1); ax = dx / (d || 1) * f; ay = dy / (d || 1) * f + M.s * 0.55; }
      if (d < 52 && h.dashCd <= 0 && !busy && rnd() < P * 3) Game.dodge(h, -dx, -dy + M.s * 30);
      if (!busy) h.face = Math.sign(dx) || h.face; if (h.aiCd <= 0 && d < (h.kind === 'alch' ? 185 : 250) && !busy) { Game.attack(h); h.aiCd = h.kind === 'alch' ? rr(0.4, 0.75) : rr(0.45, 0.85); if (h.kind === 'arch' && h.dash > 0) h.aiCd = 0.3; }
    }
    // no dejarse arrinconar
    const c = centro(), mx = (B[1] - B[0]) / 2, my = (B[3] - B[2]) / 2, bx = (h.x - c.x) / mx, by = (h.y - (B[2] + B[3]) / 2) / my; if (!quiere) { if (Math.abs(bx) > 0.72) ax -= Math.sign(bx) * 0.8; if (Math.abs(by) > 0.7) ay -= Math.sign(by) * 0.7; }
    const l = Math.hypot(ax, ay); if (l > 1) { ax /= l; ay /= l; } return [ax, ay];
  }

  /* ---------- en línea: el marcador va en la instantánea ---------- */
  function net() { const D = G.duel; if (!D) return 0; const r = v => Math.round(v * 100) / 100, L = D.rel; return [PHS.indexOf(D.ph), r(D.t), r(D.clock), D.round, D.wins[0], D.wins[1], D.need, Math.round(D.furia[0]), Math.round(D.furia[1]), MODOS.indexOf(D.modo), D.gan, D.fin == null ? -2 : D.fin, L ? [RELS.indexOf(L.k), r(L.x), r(L.y), r(L.t), r(L.p), L.by] : 0, D.ph === 'fin' ? D.st : 0, D.como === 'tiempo' ? 1 : 0, D.nuevo == null ? -1 : D.nuevo]; }
  function fromNet(a) {
    if (!Array.isArray(a)) { G.duel = null; return; } const D = G.duel || (G.duel = { st: { dano: [0, 0], golpes: [0, 0], esq: [0, 0], combo: [0, 0] } }), ph = PHS[a[0]] || 'intro', R = G.room;
    if (D.ph !== ph && ph === 'ko' && R) R.vitor = 3; if (a[12] && !D.rel && R) R.campana = 1.5;
    Object.assign(D, { ph, t: a[1], clock: a[2], round: a[3], wins: [a[4], a[5]], need: a[6], furia: [a[7], a[8]], modo: MODOS[a[9]] || 'torneo', gan: a[10], fin: a[11] === -2 ? null : a[11], rel: a[12] ? { k: RELS[a[12][0]], x: a[12][1], y: a[12][2], t: a[12][3], p: a[12][4], by: a[12][5] } : null, como: a[14] ? 'tiempo' : 'ko', nuevo: a[15] }); if (a[13]) D.st = a[13];
  }

  /* =====================================================================
     DIBUJO — la reliquia en el suelo, la barra de arriba y los letreros
     ===================================================================== */
  const relImg = {};
  function relSpr(k) { return relImg[k] || (relImg[k] = Pix.bake(26, 34, g => { g.translate(13, 32); const C = (n, i) => Pal.c(n, i), c = RCOL[k];
    g.fillStyle = C('gold', 2); g.fillRect(-7, -4, 14, 4); g.fillStyle = C('gold', 4); g.fillRect(-8, -5, 16, 2); g.fillRect(-4, -8, 8, 3); g.fillStyle = C('gold', 6); g.fillRect(-8, -5, 16, 1);
    if (k === 'vida') { g.fillStyle = C('clay', 2); g.beginPath(); g.ellipse(0, -15, 8, 8, 0, 0, TAU); g.fill(); g.fillStyle = C('clay', 4); g.beginPath(); g.ellipse(-2, -17, 4, 5, 0, 0, TAU); g.fill(); g.fillStyle = C('clay', 3); g.fillRect(-3, -27, 6, 6); g.fillStyle = C('gold', 4); g.fillRect(-5, -28, 10, 2); g.fillStyle = c; g.fillRect(-3, -17, 6, 3); g.fillRect(-1, -19, 2, 7); }
    else if (k === 'furia') { g.fillStyle = C('bronze', 2); g.beginPath(); g.ellipse(0, -11, 9, 5, 0, 0, TAU); g.fill(); g.fillStyle = '#ff7a20'; g.beginPath(); g.moveTo(-7, -12); g.quadraticCurveTo(-8, -22, 0, -30); g.quadraticCurveTo(0, -22, 5, -24); g.quadraticCurveTo(9, -16, 7, -12); g.closePath(); g.fill(); g.fillStyle = '#ffd060'; g.beginPath(); g.moveTo(-4, -12); g.quadraticCurveTo(-4, -19, 0, -23); g.quadraticCurveTo(5, -17, 4, -12); g.closePath(); g.fill(); g.fillStyle = C('bronze', 4); g.fillRect(-9, -12, 18, 2); }
    else { g.fillStyle = '#5ab8e0'; g.beginPath(); g.moveTo(0, -31); g.lineTo(7, -20); g.lineTo(4, -9); g.lineTo(-4, -9); g.lineTo(-7, -20); g.closePath(); g.fill(); g.fillStyle = '#bff0ff'; g.beginPath(); g.moveTo(0, -31); g.lineTo(-7, -20); g.lineTo(-2, -18); g.closePath(); g.fill(); g.fillStyle = '#8fd8f4'; g.fillRect(-2, -18, 3, 9); g.fillStyle = '#ffffff'; g.fillRect(-4, -21, 2, 2); }
  }, { pal: Pal.set('gold', 'clay', 'bronze').concat([[255, 106, 106], [255, 122, 32], [255, 208, 96], [90, 184, 224], [191, 240, 255], [143, 216, 244], [255, 255, 255]]), dither: 0.1, outline: true, rim: 0.4 })); }
  function depthItems() {
    const D = G.duel, L = D && D.rel; if (!L) return []; const z = L.t < CAE ? Math.pow(1 - L.t / CAE, 2) * 190 : Math.sin(G.time * 3) * 1.5 + 2, a = L.t < CAE ? L.t / CAE : 1;
    return [{ y: L.y, draw: (img, api) => { const c = api.ctx; img(api.shadowSpr(10), L.x, L.y, 10, 4, 0.4 * a); c.save(); c.globalCompositeOperation = 'lighter'; api.glowAt(RCOL[L.k], L.x, L.y - 14 - z, 24 + Math.sin(G.time * 5) * 3, 0.75 * a); c.restore(); img(relSpr(L.k), L.x, L.y - z, 13, 32, a);
      const s = api.V.s; c.save(); c.lineWidth = Math.max(2, s * 1.5); c.strokeStyle = 'rgba(20,12,20,0.55)'; c.beginPath(); c.ellipse(api.sx(L.x), api.sy(L.y), 24 * s, 16 * s, 0, 0, TAU); c.stroke(); c.lineWidth = Math.max(1, s); c.strokeStyle = RCOL[L.k]; c.globalAlpha = 0.55 + 0.3 * Math.sin(G.time * 6); c.beginPath(); c.ellipse(api.sx(L.x), api.sy(L.y), 24 * s, 16 * s, 0, 0, TAU); c.stroke(); if (L.p > 0 && L.by >= 0) { c.globalAlpha = 1; c.lineWidth = Math.max(2, s * 2.2); c.strokeStyle = Game.PCOL[L.by].hex; c.beginPath(); c.ellipse(api.sx(L.x), api.sy(L.y), 24 * s, 16 * s, 0, -PI / 2, -PI / 2 + TAU * Math.min(1, L.p)); c.stroke(); } c.restore(); } }];
  }
  const nombre = i => { const n = cfg && cfg.names ? cfg.names : Hud.net ? Hud.names : null; return n && n[i] ? String(n[i]) : 'J' + (i + 1); };
  /* la barra de arriba: la vida de cada uno hacia el reloj del medio, las rondas ganadas, la furia y los dones */
  const lag = [1, 1];
  function hud(ctx, m) { // ctx ya está en pixeles de arte (u); m = { hw, hh, safeL, safeR, u }
    const D = G.duel, T = G.time, { hw, u } = m, NG = '#140c14', gold = i => Pal.c('gold', i), P = (x, y, c) => ctx.drawImage(c, Math.round(x), Math.round(y)), mid = Math.round(hw / 2), q = 26;
    for (const i of [0, 1]) {
      const h = G.heroes[i], R = i === 1, px = R ? hw - 8 - m.safeR - 34 : 8 + m.safeL, x0 = R ? mid + q + 8 : px + 40, x1 = R ? px - 6 : mid - q - 8, bw = Math.round(x1 - x0), by = 16, fr = D.furia[i] / 100, full = fr >= 1;
      if (h.down) ctx.globalAlpha = 0.5; P(px, 6, Hud.portraitOf(h)); ctx.globalAlpha = 1; const nm = nombre(i).toUpperCase().slice(0, 14) + ' · ' + h.name; Pix.text(ctx, nm + (G.ctrl[i] === 'ai' ? ' · IA' : ''), R ? x1 : x0, 7, { col: Col.str(Col.mix(h.P.ring, [255, 255, 255], 0.35)), outline: NG, align: R ? 'right' : 'left' });
      const hp = clamp(h.hp, 0, 1); lag[i] = lag[i] < hp ? hp : Math.max(hp, lag[i] - 0.006); const low = hp < 0.28 && !h.down, pul = low && Math.sin(T * 10) > 0, A = w => (R ? x0 : x1 - w), fw = Math.round(bw * hp), lw = Math.round(bw * lag[i]);
      ctx.fillStyle = NG; ctx.fillRect(x0 - 2, by - 2, bw + 4, 13); ctx.fillStyle = gold(5); ctx.fillRect(x0 - 1, by - 2, bw + 2, 1); ctx.fillStyle = gold(2); ctx.fillRect(x0 - 1, by + 10, bw + 2, 1); ctx.fillStyle = gold(4); ctx.fillRect(x0 - 3, by - 1, 2, 11); ctx.fillRect(x1 + 1, by - 1, 2, 11);
      ctx.fillStyle = '#341620'; ctx.fillRect(x0, by, bw, 9); ctx.fillStyle = '#f6e0a0'; ctx.fillRect(A(lw), by, lw, 9); const c = pul ? ['#ff6a50', '#ffb090', '#a02a2a'] : hp > 0.5 ? ['#5ab84a', '#b8f090', '#2a6a34'] : hp > 0.28 ? ['#e0a030', '#ffe090', '#8a5a18'] : ['#d03a34', '#ff9a78', '#84202a']; ctx.fillStyle = c[0]; ctx.fillRect(A(fw), by, fw, 9); ctx.fillStyle = c[1]; ctx.fillRect(A(fw), by, fw, 2); ctx.fillStyle = c[2]; ctx.fillRect(A(fw), by + 7, fw, 2);
      ctx.fillStyle = 'rgba(20,12,20,0.35)'; for (let k = 1; k < 10; k++) ctx.fillRect(Math.round(x0 + bw * k / 10), by, 1, 9);
      // furia (se llena desde afuera) y los dones que ha elegido
      const fy = by + 14, fW = Math.round(bw * 0.56), fx = R ? x1 - fW : x0, w = Math.round(fW * Math.min(1, fr)); ctx.fillStyle = NG; ctx.fillRect(fx - 1, fy - 1, fW + 2, 6); ctx.fillStyle = '#2c2030'; ctx.fillRect(fx, fy, fW, 4); ctx.fillStyle = full ? (Math.sin(T * 12) > 0 ? '#fff0b0' : '#ffb040') : '#c8642a'; ctx.fillRect(R ? fx + fW - w : fx, fy, w, 4); ctx.fillStyle = full ? '#ffffff' : '#f0a050'; ctx.fillRect(R ? fx + fW - w : fx, fy, w, 1);
      Pix.text(ctx, full ? '¡FURIA! · PAREJA' : 'FURIA', R ? x1 : x0, fy + 8, { col: full ? '#ffe9a8' : '#c8a888', outline: NG, align: R ? 'right' : 'left' });
      (G.dones[i] || []).slice(0, 6).forEach((dn, n) => P(R ? x0 + 2 + n * 10 : x1 - 10 - n * 10, fy - 2, Hud.gema(dn.duo ? 'duo' : (Dones.PAT[dn.p] || {}).col)));
      // rondas ganadas: medallas a los lados del reloj
      for (let k = 0; k < D.need; k++) { const x = R ? mid + q + 10 + k * 11 : mid - q - 10 - k * 11, on = D.wins[i] > k; ctx.fillStyle = NG; ctx.beginPath(); ctx.arc(x, 42, 4.6, 0, TAU); ctx.fill(); ctx.fillStyle = on ? Col.str(h.P.ring) : '#3a2c40'; ctx.beginPath(); ctx.arc(x, 42, 3.3, 0, TAU); ctx.fill(); if (on) { ctx.fillStyle = '#ffffff'; ctx.fillRect(Math.round(x) - 2, 40, 2, 1); } }
    }
    // el reloj: un medallón de azulejo con los segundos
    { const s = Math.ceil(D.clock), prisa = D.ph === 'pelea' && s <= 10, md = IU.get('reloj' + (prisa ? 1 : 0), () => Pix.bake(54, 44, g => { g.translate(27, 21); const o = (r, c) => { g.fillStyle = c; g.beginPath(); for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + PI / 8; g.lineTo(Math.cos(a) * r * 1.18, Math.sin(a) * r); } g.closePath(); g.fill(); }; o(20, '#0b0612'); o(19, Pal.c('gold', 5)); o(17, Pal.c('gold', 2)); o(16, prisa ? '#7a1a20' : '#1a3a6a'); o(13, prisa ? '#3a0c14' : '#101a38'); }, { dither: 0, outline: false, alpha: 100 })); P(mid - 27, 3, md);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); const d = Render.V.dpr, b = prisa ? 1 + 0.12 * (1 - (D.clock % 1)) : 1; IU.titulo(ctx, String(s), mid * u, 31 * u, 16.5 * u / d * b, { rampa: prisa ? 'fuego' : 'oro' }); ctx.restore(); Pix.text(ctx, D.modo === 'practica' ? 'AMISTOSO' : 'RONDA ' + D.round, mid, 50, { col: '#e9dcc0', outline: NG, align: 'center' }); }
    if (D.rel && D.rel.t < 2.4) Pix.text(ctx, 'RELIQUIA EN EL CENTRO: ' + RN[D.rel.k], mid, Hud.touch ? 92 : 62, { col: RCOL[D.rel.k], outline: NG, align: 'center' });
  }
  /* letreros grandes y el cierre (en pixeles de pantalla, encima de todo) */
  function drawTop(ctx) {
    const D = G.duel; if (!D || (G.trans && G.trans.ph)) return; const V = Render.V, W = V.Wd, H = V.Hd, d = V.dpr, tam = Math.min(H * 0.15, W * 0.085) / d; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    const franja = (y, h, a) => { const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(8,4,14,0)'); g.addColorStop(0.25, `rgba(8,4,14,${0.66 * a})`); g.addColorStop(0.75, `rgba(8,4,14,${0.66 * a})`); g.addColorStop(1, 'rgba(8,4,14,0)'); ctx.fillStyle = g; ctx.fillRect(0, y - h * 0.78, W, h * 1.3); IU.regla(ctx, W / 2, y - h * 0.78, W * 0.7); IU.regla(ctx, W / 2, y + h * 0.52, W * 0.7); };
    const golpeL = (s, t, o = {}) => { const e = 1 - Math.pow(1 - clamp(t / 0.22, 0, 1), 3), a = clamp(t / 0.12, 0, 1) * clamp((o.vida - t) / 0.25, 0, 1); if (a <= 0) return; ctx.globalAlpha = a; franja(H * 0.4, tam * d, 1); IU.titulo(ctx, s, W / 2, H * 0.4, tam * (1 + (1 - e) * 0.7) * (o.k || 1), { max: W * 0.92, sombra: true, rampa: o.rampa }); if (o.sub) IU.txt(ctx, o.sub, W / 2, H * 0.4 + tam * d * 0.4, Math.max(11, tam * 0.2), { c: o.c || '#f2dfb0', al: 'center', max: W * 0.8 }); ctx.globalAlpha = 1; };
    if (D.ph === 'intro') { const dur = DUR_INTRO(D), q = D.round === 1 ? 1.5 : 0.1;
      if (D.round === 1 && D.t < 1.6) golpeL(nombre(0) + ' contra ' + nombre(1), D.t, { vida: 1.6, k: 0.74, sub: G.room.name }); else golpeL(D.modo === 'practica' ? 'Duelo amistoso' : D.need * 2 - 1 === D.round || (D.wins[0] === D.need - 1 && D.wins[1] === D.need - 1) ? 'Última ronda' : 'Ronda ' + D.round, D.t - q, { vida: dur - q + 0.05, sub: D.round === 1 ? 'Tumba al otro o ten más vida cuando acabe el tiempo' : D.nuevo >= 0 ? 'Cuidado: ' + nombre(D.nuevo) + ' estrena un don' : 'Los dos estrenan un don' }); }
    else if (D.ph === 'pelea') { if (D.t < 0.8) golpeL('¡A pelear!', D.t, { vida: 0.8, rampa: 'fuego' }); }
    else if (D.ph === 'ko') { const g = D.gan; golpeL(g < 0 ? '¡Empate!' : D.como === 'tiempo' ? '¡Tiempo!' : D.t < 1.05 ? '¡Derribado!' : '¡Ronda para ' + nombre(g) + '!', D.como === 'ko' && D.t >= 1.05 && g >= 0 ? D.t - 1.05 : D.t, { vida: D.como === 'ko' && D.t < 1.05 && g >= 0 ? 1.06 : 2.9, rampa: g === 1 ? 'celeste' : 'oro', k: 0.86, sub: g < 0 ? 'Un don para cada uno' : D.como === 'tiempo' ? nombre(g) + ' tenía más vida' : '' }); }
    ctx.restore(); if (D.ph === 'fin') drawFin(ctx);
  }
  /* ---------- el cierre del duelo ---------- */
  const botones = () => { const D = G.duel; if (client()) return []; return D.modo === 'practica' ? [{ id: 'otra', s: 'Otra vez' }, { id: 'volver', s: 'Al campamento', main: true }] : cfg && cfg.evt ? [{ id: 'salir', s: 'Continuar torneo', main: true }] : online() ? (NetPlay.ev && NetPlay.ev.tour ? [{ id: 'salir', s: 'Volver al torneo', main: true }] : [{ id: 'otra', s: 'Revancha' }, { id: 'salir', s: 'Volver a la sala', main: true }]) : [{ id: 'otra', s: 'Revancha' }, { id: 'salir', s: 'Salir', main: true }]; };
  function lay() { const W = innerWidth, H = innerHeight, m = Menus.M(), w = Math.min(560 * m, W * 0.9), h = Math.min(318 * m, H * 0.88), x = W / 2 - w / 2, y = H / 2 - h / 2, B = botones(), bw = Math.min(190 * m, (w - 40 * m) / Math.max(1, B.length)), g = 12 * m, x0 = W / 2 - (bw * B.length + g * (B.length - 1)) / 2; return { x, y, w, h, m, B: B.map((b, i) => Object.assign(b, { x: x0 + i * (bw + g), y: y + h - 50 * m, w: bw, h: 36 * m })) }; }
  function drawFin(ctx) {
    const D = G.duel, e = 1 - Math.pow(1 - clamp((D.t - 0.5) / 0.45, 0, 1), 3); if (e <= 0) return; const V = Render.V, d = V.dpr, L = lay(), m = L.m, x = L.x * d, y = L.y * d + (1 - e) * 30 * d, w = L.w * d, h = L.h * d, u = IU.U(), g = D.fin, cx = x + w / 2, col = g >= 0 ? Game.PCOL[g].hex : '#e8c878';
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = e; IU.telon(ctx, col, 0.5 * e); IU.marco(ctx, x, y, w, h, { c: col, tono: 'noche' }); IU.cresta(ctx, cx, y + 3 * u, col);
    IU.titulo(ctx, g < 0 ? 'Empate' : '¡Gana ' + nombre(g) + '!', cx, y + 46 * m * d, 27 * m, { max: w * 0.8, rampa: g === 1 ? 'celeste' : 'oro', sombra: true }); IU.regla(ctx, cx, y + 55 * m * d, w * 0.6); IU.titulo(ctx, D.wins.join(' – '), cx, y + 100 * m * d, 31 * m, {}); IU.txt(ctx, D.modo === 'practica' ? 'Nadie perdió nada' : 'rondas', cx, y + 115 * m * d, 10 * m, { c: '#a892bc', al: 'center' });
    for (const i of [0, 1]) { const hx = x + w * (i ? 0.84 : 0.16), pie = y + h - 78 * m * d, gan = g === i, sp = G.heroes[i].spr; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = e * (gan ? 0.6 : 0.22); const r = 74 * m * d; ctx.drawImage(FX.glow(Game.PCOL[i].hex), hx - r, pie - r * 1.35, r * 2, r * 2); ctx.restore();
      IU.heroe(ctx, sp, hx, pie, 150 * m * d, { izq: i === 1, anim: gan && Math.floor(G.time / 1.1) % 2 && sp.a3 ? 'a3' : 'idle', f: gan && Math.floor(G.time / 1.1) % 2 ? Math.min(0.99, (G.time / 1.1) % 1 * 1.6) * (sp.a3 || sp.idle).length : null, luz: gan ? Game.PCOL[i].hex : '#8a7ac0' }); IU.txt(ctx, nombre(i), hx, pie + 15 * m * d, 12 * m, { c: Game.PCOL[i].hex, al: 'center', max: w * 0.28 }); IU.txt(ctx, Game.NAMES[G.heroes[i].kind], hx, pie + 27 * m * d, 9.5 * m, { c: '#b8a4c8', al: 'center' }); }
    const S = D.st, F = [['Daño', v => Math.round(S.dano[v] / MAX * 100)], ['Golpes', v => S.golpes[v]], ['Mejor seguidilla', v => S.combo[v]], ['Esquives', v => S.esq[v]]]; F.forEach(([n, f], i) => { const yy = y + (139 + i * 19) * m * d, a = f(0), b = f(1); IU.txt(ctx, n, cx, yy, 10.5 * m, { c: '#cdbfe0', al: 'center' }); IU.txt(ctx, a, cx - 74 * m * d, yy, 13 * m, { c: a > b ? '#ffe9a8' : '#a892bc', al: 'center' }); IU.txt(ctx, b, cx + 74 * m * d, yy, 13 * m, { c: b > a ? '#ffe9a8' : '#a892bc', al: 'center' }); });
    for (const b of L.B) { IU.boton(ctx, b.x * d, b.y * d + (1 - e) * 30 * d, b.w * d, b.h * d, b.s, { on: b.main, tam: 13.5 * m }); } if (!L.B.length) IU.txt(ctx, 'El anfitrión decide qué sigue', cx, y + h - 26 * m * d, 11 * m, { c: '#cdb9d8', al: 'center' }); else if (!Hud.touch) IU.txt(ctx, L.B.length > 1 ? 'J o Enter: ' + L.B[1].s.toLowerCase() + ' · K: ' + L.B[0].s.toLowerCase() : 'J o Enter: seguir', cx, y + h + 14 * m * d, 10 * m, { c: '#cdb9d8', al: 'center' });
    ctx.restore(); ctx.globalAlpha = 1;
  }
  const ui = () => !!(G.duel && G.duel.ph === 'fin' && !(G.trans && G.trans.ph));
  function act(id) { const D = G.duel; if (!ui() || D.t < 1) return; if (id === 'volver') volver(); else if (id === 'salir') { if (cfg && cfg.sale) cfg.sale(); } else if (id === 'otra') { D.wins = [0, 0]; D.round = 1; D.fin = null; D.furia = [0, 0]; D.st = { dano: [0, 0], golpes: [0, 0], esq: [0, 0], combo: [0, 0] }; if (D.modo !== 'practica') G.dones = [[], []]; ronda(); } }
  function tap(x, y) { for (const b of lay().B) if (x >= b.x - 4 && x <= b.x + b.w + 4 && y >= b.y - 4 && y <= b.y + b.h + 4) { act(b.id); return; } }
  function key(e) { const B = botones(), k = e.key.toLowerCase(), c = e.code; if (!B.length) return; if (k === 'j' || k === 'enter' || k === ' ' || c === 'Numpad1' || c === 'Comma') act(B[B.length - 1].id); else if ((k === 'k' || c === 'Numpad2' || c === 'Period') && B.length > 1) act(B[0].id); else if (k === 'escape') act(B[B.length - 1].id); }
  return { LUGARES, MAX, K, plan, sala, armar, torneo, practica, volver, golpe, sombra, step, animo, nav, depthItems, hud, drawTop, ui, tap, key, act, lay, net, fromNet, nombre, sombraDe, freno, get cfg() { return cfg; }, set cfg(v) { cfg = v; }, get back() { return back; } };
})();
