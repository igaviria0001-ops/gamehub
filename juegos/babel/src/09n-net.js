/* =========================================================================
   BABEL EN LÍNEA — adaptador entre la torre y NetPlay (src/00k-net.js, la base
   en línea de GameHub). Cada uno juega en su celular; si hay más en la sala,
   miran en vivo.
   · Anfitrión: juega de verdad. Las entradas del otro llegan por la red (palanca
     y contadores de botones: un toque nunca se pierde). Manda 20 veces por
     segundo una instantánea compacta (héroes, criaturas, jefe, flechas, botín,
     charcos, la Subida…) y, aparte, lo que casi no cambia (equipo, dones,
     puertas, tarjetas) solo cuando cambia. Los efectos (golpes, letreros,
     anillos) viajan como eventos; lo que es solo adorno (polvo, chispas,
     estelas, estados) lo hace cada aparato por su cuenta.
   · Remoto: no simula. Arma la misma sala, dibuja lo que llega interpolado y
     predice SU héroe (caminar y rodar responden ya; el anfitrión corrige suave).
   · Partidas en línea: el anfitrión guarda y le manda la copia al otro: los dos
     se quedan con la partida («Seguir una partida» la retoma, quien sea anfitrión).
   ========================================================================= */
const NetGame = (() => {
  const G = Game.G, ACT = ['ataque', 'especial', 'esquive', 'pareja'];
  const ST = ['quemado', 'mojado', 'electrizado', 'enredado', 'congelado', 'resonante', 'maldito', 'cegado', 'envenenado'];
  const NEUTRAL = { mx: 0, my: 0, c: null, h: false };
  const r1 = v => Math.round((+v || 0) * 10) / 10, r2 = v => Math.round((+v || 0) * 100) / 100;
  const on = () => NetPlay.on && !!G.net;
  const lerp = (a, b, k) => a + (b - a) * k;

  /* ---------- entradas ---------- */
  // remoto: cada botón es un contador (0..255); el anfitrión aprieta tantas veces como subió
  const cnt = [[0, 0, 0, 0], [0, 0, 0, 0]];
  const _press = Game.press, _release = Game.release;
  Game.press = (id, who) => {
    if (!(NetPlay.isClient && on())) return _press(id, who);
    const k = ACT.indexOf(id); if (k < 0 || NetPlay.local(who) < 0) return;
    if (id === 'ataque') { const h = G.heroes[who], it = h && Torre.nearInter(h); if (it && it.o && it.o.ui) { it.use(h); return; } } // el baúl, la forja, el telar, el patio de armas: la pantalla se abre en este aparato
    cnt[who][k] = (cnt[who][k] + 1) & 255; if (id === 'esquive') predDodge(who);
  };
  Game.release = (id, who) => { if (!(NetPlay.isClient && on())) return _release(id, who); };
  function readLocal(li) { const s = NetPlay.mine[li], P = Game.Input.p[s] || { mx: 0, my: 0 }; return { mx: r2(P.mx), my: r2(P.my), c: cnt[s] ? cnt[s].slice() : [0, 0, 0, 0], h: !!G.hold[s] }; }
  // anfitrión: lo que llega del otro aparato → su héroe (si se calla 4 s, la máquina lo cubre hasta que vuelva)
  const lastC = {}, stale = [0, 0];
  function hostInputs(real) {
    for (let s = 0; s < 2; s++) {
      if (!NetPlay.seats[s] || NetPlay.local(s) >= 0) continue;
      const r = NetPlay.input(s), P = Game.Input.p[s], h = G.heroes[s];
      if (!r || r === NEUTRAL || !Array.isArray(r.c)) {
        P.mx = P.my = 0; if (G.hold[s]) { G.hold[s] = false; _release('ataque', s); }
        stale[s] += real; if (stale[s] > 4 && G.ctrl[s] === 'human') { G.ctrl[s] = 'ai'; if (h) FX.text(h.x, h.y - 80, 'SIN SEÑAL · LA MÁQUINA LO CUBRE', '#ffb070', true); }
        continue;
      }
      if (G.ctrl[s] === 'ai') { G.ctrl[s] = 'human'; if (h) FX.text(h.x, h.y - 80, '¡VOLVIÓ!', '#9fe8ff', true); } stale[s] = 0;
      P.mx = clamp(+r.mx || 0, -1, 1); P.my = clamp(+r.my || 0, -1, 1);
      const L = lastC[s]; if (!L) lastC[s] = r.c.map(v => v & 255);
      else for (let k = 0; k < 4; k++) { let d = ((r.c[k] | 0) - L[k]) & 255; if (d > 3) d = 1; for (let n = 0; n < d; n++) _press(ACT[k], s); L[k] = (r.c[k] | 0) & 255; }
      const hd = !!r.h; if (G.hold[s] && !hd) _release('ataque', s); G.hold[s] = hd;
    }
  }

  /* ---------- efectos que viajan (golpes, letreros, anillos) ---------- */
  const enc = o => { const r = {}; for (const k in o) { let v = o[k]; if (typeof v === 'function') { try { v = v(); } catch (e) { continue; } }
    if (typeof v === 'number') r[k] = r1(v); else if (typeof v === 'string' || typeof v === 'boolean') r[k] = v;
    else if (Array.isArray(v) && v.length < 40) r[k] = v.map(q => (q && typeof q === 'object' ? { x: r1(q.x), y: r1(q.y) } : typeof q === 'number' ? r1(q) : q)); } return r; };
  const fwd = () => NetPlay.isHost && on();
  const ev = (k, a) => NetPlay.event({ k, j: JSON.stringify(a) });
  const _burst = FX.burst, _text = FX.text, _add = FX.add, _part = FX.part, _play = FX.play, _light = FX.light;
  FX.burst = (x, y, z, n, cols, sp, o) => { if (fwd()) ev('b', [r1(x), r1(y), r1(z), n, cols, r1(sp), o ? enc(o) : {}]); return _burst(x, y, z, n, cols, sp, o); };
  FX.text = (x, y, s, col, big) => { if (fwd()) ev('t', [r1(x), r1(y), String(s), col, !!big]); return _text(x, y, s, col, big); };
  FX.add = o => { if (fwd()) ev('a', [enc(o)]); return _add(o); };
  FX.part = o => { if (fwd()) ev('p', [enc(o)]); return _part(o); };
  // recetas (fase 9): viaja solo el nombre y unos números; cada aparato arma el efecto entero
  FX.play = (n, o) => { if (fwd()) ev('r', [String(n), o ? enc(o) : {}]); return _play(n, o); };
  FX.light = (x, y, r, c, a, life, o) => { if (fwd()) ev('l', [r1(x), r1(y), r1(r), Array.isArray(c) ? c.map(v => v | 0) : [255, 255, 255], r2(a), r2(life || 0.2)]); return _light(x, y, r, c, a, life, o); };
  function playEvent(e) {
    let a; try { a = JSON.parse(e.j); } catch (er) { return; } if (!Array.isArray(a)) return;
    if (e.k === 'b') _burst(a[0], a[1], a[2], Math.min(60, a[3] | 0), Array.isArray(a[4]) ? a[4] : ['#ffffff'], a[5], a[6] || {});
    else if (e.k === 't') _text(a[0], a[1], a[2], a[3], a[4]);
    else if (e.k === 'a' && a[0]) _add(a[0]);
    else if (e.k === 'p' && a[0]) _part(a[0]);
    else if (e.k === 'r' && typeof a[0] === 'string') _play(a[0], a[1] || {});
    else if (e.k === 'l') _light(a[0], a[1], a[2], Array.isArray(a[3]) ? a[3] : [255, 255, 255], a[4], a[5]);
  }

  /* ---------- instantánea (anfitrión) ---------- */
  let nid = 0; const idOf = o => o.nid || (o.nid = ++nid);
  const stMask = e => { const s = e.st; if (!s) return 0; let m = 0; ST.forEach((k, i) => { if (s[k] > 0) m |= 1 << i; }); return m; };
  function snap() {
    if (!on() || !G.floor || !G.room || G.demo) return null; const R = G.room;
    return {
      rm: [G.floor.n, G.floor.idx, G.roomN || 0, G.floor.seed || 0],
      h: G.heroes.map(h => [r1(h.x), r1(h.y), r1(h.z), h.face, h.anim, r2(h.at), r2(h.hp), h.down ? 1 : 0, r2(h.revive), r2(Math.max(0, h.hurt)), r2(Math.max(0, h.inv)), r2(Math.max(0, h.sp)), r2(Math.max(0, h.block)), r2(Math.max(0, h.crystal)), r2(Math.max(0, h.dash)), h.fly ? 1 : 0, Math.round(h.vx), Math.round(h.vy), r2(Math.max(0, h.dashCd)), r2(h.sink || 0), r2(Math.max(0, h.rooted || 0)), r2(h.cold || 0), r2(Math.max(0, h.frozen || 0)), r2(h.fall || 0)]),
      f: G.foes.map(e => [idOf(e), e.kind, e.boss ? 1 : 0, r1(e.x), r1(e.y), e.face, e.anim, r2(e.at), r2(e.t), Math.round(e.hp), Math.round(e.max), e.state, r2(e.alpha == null ? 1 : e.alpha), r2(Math.max(0, e.hurt)), r2(Math.max(0, e.mark || 0)), stMask(e), e.phase || 0, e.dir ? [r2(e.dir[0]), r2(e.dir[1])] : 0, Bravas.cod(e)]),
      s: G.shots.map(x => [idOf(x), x.k, r1(x.x), r1(x.y), r1(x.z || 0), Math.round(x.vx || 0), Math.round(x.vy || 0), r1(x.rot || 0), (x.pierce ? 1 : 0) | (x.bolt ? 2 : 0) | (x.amph ? 4 : 0)]),
      l: G.loot.map(x => [idOf(x), x.kind === 'part' ? 1 : 0, r1(x.x), r1(x.y), r1(x.z)]),
      p: G.pools.map(x => [r1(x.x), r1(x.y), r1(x.r), r2(x.t), r2(x.life), x.k === 'smoke' ? 1 : 0]),
      c: G.cauldrons.map(x => [r1(x.x), r1(x.y), r2(x.t), r2(x.life)]),
      z: (G.hazards || []).map(x => [idOf(x), x.k, r1(x.x), r1(x.y), r1(x.r || 0), r1(x.max || 0), Math.round(x.vx || 0), Math.round(x.vy || 0), r2(x.t || 0), r2(x.T || 0), x.boom === true ? 1 : x.boom || 0]),
      g: [r1(G.lazo), G.gold, G.parts, G.cleared ? 1 : 0, r2(G.shake), r2(Math.max(0, G.flash)), r2(Math.max(0, G.hurtFlash[0])), r2(Math.max(0, G.hurtFlash[1])), r2(Math.max(0, G.slow)), r2(G.wipe || 0), r2(G.rt || 0), G.keys || 0, Math.round(G.playT || 0), G.caidas || 0],
      a: G.asc ? [r2(G.asc.t), G.asc.hit ? 1 : 0] : 0,
      wd: G.wind ? [G.wind.dir, r2(G.wind.t), G.wind.warn, G.wind.T] : 0,
      q: G.ascReq ? [G.ascReq.by, r2(G.ascReq.t)] : 0,
      b: G.banner ? [G.banner.s, r2(G.banner.t), G.banner.life] : 0,
      tr: G.trans && G.trans.ph ? [Torre.PH.indexOf(G.trans.ph), r2(G.trans.t), G.trans.di == null ? -1 : G.trans.di].concat(G.trans.card ? [G.trans.card.k || '', G.trans.card.title || '', G.trans.card.sub || ''] : []) : 0,
      pf: G.poolFlash ? [R.pools.indexOf(G.poolFlash.p), r2(G.poolFlash.t)] : 0,
      tc: G.torch ? [G.torch.by, r1(G.torch.x), r1(G.torch.y), r1(G.torch.t)] : 0,
      u: G.sub ? [r1(G.sub.y), r1(G.sub.chain), r2(G.sub.prog), G.sub.jam == null ? -1 : G.sub.jam, G.sub.fixed, G.sub.done ? 1 : 0, r2(G.sub.t), Subida.KINDS.indexOf(G.sub.kind), r2(G.sub.a || 0), r2(G.sub.b || 0), r2(G.sub.after || 0)] : 0,
      du: typeof Arena !== 'undefined' && G.duel ? Arena.net() : 0,
      sl: NetPlay.slow('sl', { gear: G.gear, dones: G.dones, doors: (R.doors || []).map(d => [d.open ? 1 : 0, d.reward || '', d.to == null ? -1 : d.to, d.kind || '']), kinds: G.kinds, ctrl: G.ctrl,
        ll: Llamas.net(), mo: G.modo || null, ci: G.cierre ? Object.assign({}, G.cierre, { t: 0 }) : null, xr: G.xpRun || [0, 0], tal: G.tal, lv: Oficios.lvls(), hab: G.hab || {}, tej: G.tej || [{}, {}], pet: G.pet || [null, null], cu: G.curse || null, po: G.pocion || [null, null], aw: typeof Viva !== 'undefined' ? Viva.netAwards() : null, ev: typeof Viva !== 'undefined' ? Viva.netEv() : null, hb: G.herrero || (G.rescued || []).some(x => x.herrero) ? 1 : 0,
        ro: Torre.state(), path: G.floor.path, res: G.rescued || [], eq: G.eq, bag: G.bag, ic: G.itemCard ? { it: G.itemCard.it, who: G.itemCard.who, put: G.itemCard.put, kind: G.itemCard.kind } : null,
        bo: G.boonOffer ? { cards: G.boonOffer.cards, order: G.boonOffer.order, step: G.boonOffer.step } : null }),
    };
  }

  /* ---------- aplicar (remoto) ---------- */
  let roomN = -1, gearKey = ['', ''];
  const fmap = new Map(), smap = new Map(), lmap = new Map(), zmap = new Map();
  const byId = arr => { const m = new Map(); if (arr) for (const x of arr) m.set(x[0], x); return m; };
  function applySlow(sl) {
    if (!sl) return;
    if (Array.isArray(sl.kinds) && sl.kinds.length === 2) G.kinds = sl.kinds;
    if (Array.isArray(sl.gear)) { G.gear = sl.gear; G.heroes.forEach((h, i) => { const k = JSON.stringify(G.gear[i] || {}); if (k !== gearKey[i]) { gearKey[i] = k; h.spr = Hero.get(h.kind, i, G.gear[i] || {}); } }); }
    if (Array.isArray(sl.dones)) G.dones = sl.dones;
    if ('mo' in sl) G.modo = sl.mo || null; if (sl.ll) Llamas.fromNet(sl.ll); if ('ci' in sl) G.cierre = sl.ci ? G.cierre || Object.assign({}, sl.ci) : null;
    if (sl.xr) Oficios.fromHost(sl.xr, sl.lv); if (Array.isArray(sl.tal)) G.tal = sl.tal;
    if (typeof Habitantes !== 'undefined') Habitantes.fromHost(sl.hab, sl.tej); if (typeof Mascotas !== 'undefined') Mascotas.fromHost(sl.pet); if (typeof Viva !== 'undefined') { Viva.fromHost(sl.cu, sl.po, sl.aw); if (sl.ev) Viva.fromEv(sl.ev.ev, sl.ev.rt); } if ('hb' in sl) G.herrero = !!sl.hb; // (la tejedora, la maestra y el herrero: también en el campamento de este aparato)
    if (Array.isArray(sl.eq)) G.eq = sl.eq; if (Array.isArray(sl.bag)) G.bag = sl.bag;
    if (sl.ic && sl.ic.it && (!G.itemCard || G.itemCard.it.id !== sl.ic.it.id)) G.itemCard = Object.assign({ t: 0 }, sl.ic); else if ('ic' in sl && !sl.ic) G.itemCard = null;
    if (sl.ro) Torre.applyState(sl.ro); // lo usado en la sala (y la grieta rota: abre la puerta secreta)
    if (Array.isArray(sl.path) && G.floor) G.floor.path = sl.path.slice(-60);
    if (Array.isArray(sl.res)) G.rescued = sl.res;
    if (Array.isArray(sl.doors) && G.room && G.room.doors) sl.doors.forEach((d, i) => { const D = G.room.doors[i]; if (D) { if (!D.open && d[0]) D.openT = G.time; D.open = !!d[0]; D.reward = d[1] || null; if (d[2] >= 0) D.to = d[2]; if (d[3]) D.kind = d[3]; } });
    if (sl.bo && Array.isArray(sl.bo.cards)) { const O = G.boonOffer, same = O && O.step === sl.bo.step && JSON.stringify(O.cards) === JSON.stringify(sl.bo.cards); G.boonOffer = same ? O : { cards: sl.bo.cards, order: sl.bo.order, step: sl.bo.step, t: 0, sel: 0 }; }
    else if ('bo' in sl) G.boonOffer = null;
  }
  function apply(A, B, k) {
    if (!B || !B.rm) return;
    const [fn, idx, rn] = B.rm;
    if (rn !== roomN) { // sala nueva: se arma igual que en el anfitrión (sin criaturas: llegan por la red)
      roomN = rn; const seed = B.rm[3] || 0; if (!G.floor || G.floor.n !== fn || (seed && G.floor.seed !== seed)) G.floor = Game.floorPlan(fn, seed);
      Game.enterRoom(idx, null, false, true); fmap.clear(); smap.clear(); lmap.clear(); zmap.clear(); pred = null;
    }
    const same = A && A.rm && A.rm[2] === rn; if (!same) A = B; if (typeof Arena !== 'undefined') Arena.fromNet(B.du);
    if (B.sl) applySlow(B.sl);
    // héroes
    G.heroes.forEach((h, i) => { const a = A.h[i], b = B.h[i]; if (!b) return;
      const near = Math.abs(a[0] - b[0]) < 120 && Math.abs(a[1] - b[1]) < 120;
      h.x = near ? lerp(a[0], b[0], k) : b[0]; h.y = near ? lerp(a[1], b[1], k) : b[1]; h.z = near ? lerp(a[2], b[2], k) : b[2];
      h.face = b[3]; h.at = a[4] === b[4] && b[5] >= a[5] ? lerp(a[5], b[5], k) : b[5]; h.anim = b[4];
      h.hp = b[6]; h.down = !!b[7]; h.revive = b[8]; h.hurt = b[9]; h.inv = b[10]; h.sp = b[11]; h.block = b[12]; h.crystal = b[13]; h.dash = b[14]; h.fly = b[15] ? h.fly || {} : null; h.vx = b[16]; h.vy = b[17]; h.dashCd = b[18]; h.sink = b[19] || 0; h.rooted = b[20] || 0; h.cold = b[21] || 0; h.frozen = b[22] || 0; h.fall = b[23] || 0; });
    // criaturas y jefe
    const fa = byId(A.f), seen = new Set(), list = [];
    for (const b of B.f) { const id = b[0]; seen.add(id); let e = fmap.get(id);
      if (!e) { e = { nid: id, kind: b[1], boss: !!b[2], duel: /^rival[01]$/.test(b[1]) ? G.heroes[+b[1][5]] : undefined, title: Game.BOSS_TITLE[b[1]], r: b[2] ? 30 : (Game.FOE[b[1]] || { r: 12 }).r, st: {}, last: [-9, -9], tele: null }; fmap.set(id, e); }
      const a = fa.get(id) || b, near = Math.abs(a[3] - b[3]) < 140 && Math.abs(a[4] - b[4]) < 140;
      e.x = near ? lerp(a[3], b[3], k) : b[3]; e.y = near ? lerp(a[4], b[4], k) : b[4]; e.face = b[5]; e.anim = b[6];
      e.at = a[6] === b[6] && b[7] >= a[7] ? lerp(a[7], b[7], k) : b[7]; e.t = a[11] === b[11] && b[8] >= a[8] ? lerp(a[8], b[8], k) : b[8];
      e.hp = b[9]; e.max = b[10]; e.state = b[11]; e.alpha = lerp(a[12], b[12], k); e.hurt = b[13]; e.mark = b[14];
      const m = b[15]; for (let i = 0; i < ST.length; i++) e.st[ST[i]] = m & (1 << i) ? 1 : 0; e.phase = b[16]; e.dir = b[17] || null; e.br = Bravas.deCod(b[18]); list.push(e); }
    for (const id of [...fmap.keys()]) if (!seen.has(id)) fmap.delete(id);
    G.foes = list; G.boss = list.find(e => e.boss) || null;
    // flechas, frascos, botín y peligros del jefe: por número, a mitad de camino
    const lerpList = (Am, Bl, map, make, set) => { const sn = new Set(), out = []; const am = byId(Am);
      for (const b of Bl) { sn.add(b[0]); let o = map.get(b[0]); if (!o) map.set(b[0], (o = make(b))); set(o, am.get(b[0]) || b, b); out.push(o); }
      for (const id of [...map.keys()]) if (!sn.has(id)) map.delete(id); return out; };
    G.shots = lerpList(A.s, B.s, smap, b => ({ nid: b[0], k: b[1] }), (o, a, b) => { const px = o.x, py = o.y; o.x = lerp(a[2], b[2], k); o.y = lerp(a[3], b[3], k); o.z = lerp(a[4], b[4], k); o.vx = b[5]; o.vy = b[6]; o.rot = b[7]; o.pierce = !!(b[8] & 1); o.bolt = !!(b[8] & 2); o.amph = !!(b[8] & 4);
      if (o.k === 'arrow' && px != null && Math.hypot(o.x - px, o.y - py) < 80) FX.cadd({ k: 'trail', x0: px, y0: py, x1: o.x, y1: o.y, life: o.pierce ? 0.25 : 0.12 }); });
    G.loot = lerpList(A.l, B.l, lmap, b => ({ nid: b[0], kind: b[1] ? 'part' : 'gold' }), (o, a, b) => { o.x = lerp(a[2], b[2], k); o.y = lerp(a[3], b[3], k); o.z = lerp(a[4], b[4], k); });
    G.hazards = lerpList(A.z, B.z, zmap, b => ({ nid: b[0], k: b[1] }), (o, a, b) => { o.x = lerp(a[2], b[2], k); o.y = lerp(a[3], b[3], k); o.r = lerp(a[4], b[4], k); o.max = b[5]; o.vx = b[6]; o.vy = b[7]; o.t = lerp(a[8], b[8], k); o.T = b[9]; o.boom = b[10] === 2 ? 2 : !!b[10]; });
    G.pools = B.p.map(p => ({ x: p[0], y: p[1], r: p[2], t: p[3], life: p[4], k: p[5] ? 'smoke' : undefined }));
    G.cauldrons = B.c.map(c => ({ x: c[0], y: c[1], t: c[2], life: c[3] }));
    // lo del juego
    const g = B.g; G.lazo = lerp(A.g[0], g[0], k); G.gold = g[1]; G.parts = g[2]; G.cleared = !!g[3]; G.shake = Math.max(G.shake * 0.9, g[4]); G.flash = g[5];
    for (const i of [0, 1]) G.hurtFlash[i] = NetPlay.local(i) >= 0 ? g[6 + i] : 0; G.slow = g[8]; G.wipe = g[9];
    G.asc = B.a ? { t: B.a[0], hit: !!B.a[1] } : null; G.wind = Array.isArray(B.wd) ? { dir: B.wd[0], t: B.wd[1], warn: B.wd[2], T: B.wd[3] } : null; G.ascReq = B.q ? { by: B.q[0], t: B.q[1] } : null;
    G.banner = B.b ? { s: B.b[0], t: B.b[1], life: B.b[2] } : null;
    if (Array.isArray(B.tr)) { const tr = B.tr; G.trans = { ph: Torre.PH[tr[0]] || 'in', t: tr[1], di: tr[2], door: tr[2] >= 0 && G.room.doors ? G.room.doors[tr[2]] : null, card: tr.length > 3 ? { k: tr[3], title: tr[4], sub: tr[5] } : null, largo: tr.length > 3 && tr[3] === 'camp' && /^PISO \d/.test(String(tr[4])) }; } else G.trans = null;
    G.torch = B.tc ? { by: B.tc[0], x: B.tc[1], y: B.tc[2], t: B.tc[3] } : null;
    G.rt = A.g[10] != null && g[10] >= A.g[10] ? lerp(A.g[10], g[10], k) : g[10] || 0; G.keys = g[11] || 0; if (g[12] != null) { G.playT = g[12]; G.caidas = g[13] || 0; }
    G.poolFlash = B.pf && G.room.pools[B.pf[0]] ? { p: G.room.pools[B.pf[0]], t: B.pf[1] } : null;
    if (B.u && G.sub) { const u = B.u, S = G.sub; S.y = lerp(A.u ? A.u[0] : u[0], u[0], k); S.chain = lerp(A.u ? A.u[1] : u[1], u[1], k); S.prog = u[2]; S.jam = u[3] < 0 ? null : u[3]; S.fixed = u[4]; S.done = !!u[5]; S.t = u[6]; if (u[7] >= 0) S.kind = Subida.KINDS[u[7]]; S.a = u[8] || 0; S.b = u[9] || 0; S.after = u[10] || 0; }
  }

  /* ---------- predicción del héroe propio (remoto) ----------
     Caminar y rodar responden ya: una copia del héroe se mueve aquí con la misma cuenta del juego (velocidad, frenos al
     golpear, rodada) y es la que se ve. Al llegar una instantánea se compara con lo predicho para ese momento («un ping»
     atrás) y se corrige de a poquito; si pasó algo grande (lo empujaron, cayó, voló) se toma lo del anfitrión. */
  let pred = null; const PDT = 1 / 120;
  const BUSY = new Set(['a1', 'a2', 'a3', 'shoot', 'charge', 'rain', 'mark', 'brew', 'whirl', 'block', 'hurt']);
  function predDodge(seat) {
    const P = pred; if (!P || P.seat !== seat) return; const h = G.heroes[seat]; if (!h || h.down || h.fly || P.dashCd > 0) return;
    const inp = Game.Input.p[seat]; let dx = inp.mx, dy = inp.my, l = Math.hypot(dx, dy); if (l < 0.2) { dx = h.face; dy = 0; l = 1; }
    P.dash = 0.17; P.dashCd = 0.32; P.vx = dx / l * 340; P.vy = dy / l * 250; if (Math.abs(dx) > 0.2) P.face = Math.sign(dx); P.roll = 0; P.rollAt = performance.now();
  }
  function moveGhost(P, h, inp, anim, dt) {
    let ix = inp.mx || 0, iy = inp.my || 0; const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; }
    const busy = BUSY.has(anim), slow = !busy ? 1 : anim === 'whirl' ? 1 : anim === 'shoot' || anim === 'charge' ? 0.45 : anim === 'block' ? 0.35 : 0.2;
    const spd = ({ guard: 120, arch: 118, alch: 114, dancer: 132 }[h.kind] || 120) * (Game.heroSpd ? Game.heroSpd(h) : 1) * (anim === 'whirl' ? 0.8 : 1);
    if (P.dash > 0) { P.dash -= dt; P.roll += dt; } else { const kk = Math.min(1, dt * (busy ? 10 : 24)); P.vx += (ix * spd * slow - P.vx) * kk; P.vy += (iy * spd * 0.8 * slow - P.vy) * kk; }
    if (P.dashCd > 0) P.dashCd -= dt;
    P.x += P.vx * dt; P.y += P.vy * dt; const b = G.room.bounds; P.x = clamp(P.x, b[0], b[1]); P.y = clamp(P.y, b[2], b[3]);
    if (!busy && P.dash <= 0 && Math.abs(ix) > 0.15) P.face = Math.sign(ix);
  }
  function histAt(H, t) {
    if (!H.length || t < H[0].t - 250) return null; if (t <= H[0].t) return H[0];
    for (let i = H.length - 1; i >= 0; i--) if (H[i].t <= t) { const a = H[i], b = H[i + 1]; if (!b) return a; const q = (t - a.t) / Math.max(1e-6, b.t - a.t); return { x: lerp(a.x, b.x, q), y: lerp(a.y, b.y, q) }; }
    return null;
  }
  function predict(dt) {
    const seat = NetPlay.mine[0], h = G.heroes[seat], Lt = NetPlay.latest(); if (seat == null || !h || !Lt || !Lt.d || !Lt.d.h || !G.room) return;
    const sv = Lt.d.h[seat]; if (!sv) return;
    if (G.trans) { pred = null; return; } // cruzando una puerta: caminan solos (lo dice el anfitrión)
    const hard = () => { pred = { seat, x: sv[0], y: sv[1], vx: sv[16], vy: sv[17], face: sv[3], dash: 0, dashCd: sv[18], roll: 0, hist: [], lastN: Lt.n, acc: 0 }; };
    if (!pred || pred.seat !== seat || sv[7] || sv[15] || h.vault) { hard(); return; }
    if (Lt.n !== pred.lastN) { pred.lastN = Lt.n; const at = histAt(pred.hist, Lt.arr - NetPlay.rtt - 12);
      if (!at) hard(); else { const ex = sv[0] - at.x, ey = sv[1] - at.y; if (Math.hypot(ex, ey) > 70) { hard(); return; } const q = 0.25; pred.x += ex * q; pred.y += ey * q; for (const p of pred.hist) { p.x += ex * q; p.y += ey * q; } } }
    const inp = Game.Input.p[seat]; pred.acc += Math.min(0.1, dt); let n = 0; while (pred.acc >= PDT && n < 16) { moveGhost(pred, h, inp, sv[4], PDT); pred.acc -= PDT; n++; } if (n >= 16) pred.acc = 0;
    const now = performance.now(); pred.hist.push({ t: now, x: pred.x, y: pred.y }); while (pred.hist.length > 2 && now - pred.hist[0].t > 2000) pred.hist.shift();
    // se dibuja la copia: posición, rumbo, rodada y paso
    h.x = pred.x; h.y = pred.y; h.vx = pred.vx; h.vy = pred.vy;
    if (pred.dash > 0) { h.anim = 'roll'; h.at = Math.min(0.99, pred.roll / 0.22); h.dash = pred.dash; h.face = pred.face; }
    else if (!BUSY.has(sv[4]) && sv[4] !== 'roll') { const mv = Math.hypot(pred.vx, pred.vy) > 12, want = mv ? 'run' : 'idle'; if (h.anim !== want) h.at = 0; h.anim = want; pred.walk = (pred.walk || 0) + dt * (mv ? Math.hypot(pred.vx, pred.vy) / 70 : 0.9); h.at = pred.walk; h.face = pred.face; }
    else if (sv[4] === 'roll' && performance.now() - (pred.rollAt || 0) < 400) { h.anim = 'roll'; h.at = 0.99; }
    else pred.face = h.face;
  }

  /* ---------- un cuadro del remoto ---------- */
  let evQ = [];
  function clientStep(real) {
    G.time += real;
    const S = NetPlay.sample(); if (S) apply(S.a, S.b, S.k);
    if (NetPlay.pred && NetPlay.mine.length) predict(real);
    if (evQ.length) { const l = evQ; evQ = []; for (const e of l) playEvent(e); }
    // adornos que hace cada aparato: estelas, polvo, chispas, burbujas, estados, polvo del jefe, ayuda al levantar
    Game.cosmetic(real, real);
    for (const e of G.foes) { if (e.state === 'die') continue; Dones.fxFoe(e); if (e.boss) Boss.fxBoss(e); }
    for (const h of G.heroes) if (h.down) { const o = G.heroes[1 - h.id]; if (o && !o.down && dist(o, h) < 26 && Math.random() < 0.3) FX.cpart({ x: h.x + rr(-8, 8), y: h.y, z: 2, vx: 0, vy: 0, vz: rr(20, 40), g: 0, life: 0.7, col: o.P.hex, add: true, size: 1, floor: false, drag: 1 }); }
    if (G.banner) G.banner.t += real;
    FX.update(real);
  }

  /* ---------- el juego sin red queda igual ---------- */
  const _update = Game.update;
  Game.update = real => { if (on()) { if (NetPlay.isClient) return clientStep(real); hostInputs(real); } return _update(real); };
  // tarjetas de los Patronos: cada quien elige en su turno, en su aparato
  Game.netTake = c => {
    if (!on()) return false; const O = G.boonOffer; if (!O) return true; const p = O.order[O.step];
    if (NetPlay.local(p) < 0) return true; // no es mi turno: no hago nada
    if (NetPlay.isHost) return false; // mi turno y soy el anfitrión: normal
    NetPlay.send({ t: 'boon', i: O.cards.indexOf(c), step: O.step }, true, 'host'); return true;
  };

  /* ---------- arranque (sala de espera común de GameHub) ---------- */
  const KINDS = ['guard', 'arch', 'alch', 'dancer'];
  const ROLE = { guard: 'Lanza y escudo · aguanta adelante', arch: 'Arco · desde lejos', alch: 'Frascos y caldero · controla el suelo', dancer: 'Dos espadas · veloz' };
  const okKind = k => (KINDS.includes(k) ? k : null);
  NetPlay.gate({
    me(li, id) { const prev = Store.get('oficios', ['guard', 'arch']); return { k: okKind(id) || okKind(prev[li]) || okKind(prev[0]) || 'guard' }; },
    // elegir oficio antes de una partida nueva (en «Seguir una partida» el oficio viene de la partida guardada)
    pick: { key: 'k', what: 'tu oficio', list: () => (NetPlay.ev && NetPlay.ev.mode === 'seguir' ? [] : KINDS.map(k => ({ id: k, name: Game.NAMES[k], sub: ROLE[k], c1: '#ffd27a', c2: '#2f98ea' }))),
      art(cv, id, li) { const g = cv.getContext('2d'), fr = Hero.get(id, li, {}).idle[0].r, sc = cv.height / 76; g.imageSmoothingEnabled = false; g.drawImage(fr, Math.round(cv.width / 2 - Hero.OX * sc), Math.round(cv.height * 0.95 - Hero.OY * sc), fr.width * sc, fr.height * sc); } },
    make(want, ev) {
      const S = NetPlay.seats, k0 = okKind((want[0] || {}).k) || 'guard', k1 = okKind((want[1] || {}).k) || Game.PARTNER[k0];
      if (ev && ev.mode === 'arena') return { mode: 'arena', kinds: [k0, okKind((want[1] || {}).k) || 'dancer'], names: S.slice(0, 2).map(s => String((s && s.name) || '').slice(0, 20)), need: clamp((ev.rounds | 0) || 2, 1, 5), map: typeof ev.map === 'string' ? ev.map : 'zurkhaneh', go: true };
      const otro = ev && ev.mode === 'semana' ? Modos.arma({ k: 'semana' }, [k0, k1]) : ev && ev.mode === 'corto' ? Modos.arma({ k: 'corto', desde: Math.min(parseInt(ev.map, 10) || 1, Math.max(1, Math.min(5, Modos.alcance()))) }, [k0, k1]) : null; // (la torre de la semana y el ascenso corto: la partida ya viene armada)
      if (otro) return { mode: ev.mode, kinds: [k0, k1], names: S.slice(0, 2).map(s => String((s && s.name) || '').slice(0, 20)), pid: 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36), arranca: otro, save: null, go: true };
      return { mode: ev && ev.mode === 'seguir' ? 'seguir' : 'nueva', kinds: [k0, k1], names: S.slice(0, 2).map(s => String((s && s.name) || '').slice(0, 20)), pid: 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36), save: null, go: !(ev && ev.mode === 'seguir') };
    },
    apply(c) { reset(); start(c); },
  });
  function reset() { roomN = -1; gearKey = ['', '']; fmap.clear(); smap.clear(); lmap.clear(); zmap.clear(); pred = null; evQ = []; for (const k in lastC) delete lastC[k]; stale[0] = stale[1] = 0; G.net = false; }
  function start(c) {
    if (c.mode === 'arena') { // el duelo: sin equipo ni talentos; el anfitrión lleva el marcador
      Main.netBegin(c); Arena.torneo({ kinds: c.kinds, names: c.names, need: c.need, map: c.map, ctrl: ['human', 'human'], sale: () => Hub.exit() }, NetPlay.isClient); G.net = true; G.ctrl = ['human', 'human']; G.demo = false; if (NetPlay.isClient) { roomN = -1; G.foes = []; G.shots = []; } return; }
    if (!c.go) { Main.netBegin(c, { wait: true }); return; } // «Seguir una partida»: el anfitrión elige cuál
    const save = c.save && Array.isArray(c.save.kinds) ? c.save : null, ar = !save && c.arranca && Array.isArray(c.arranca.kinds) ? c.arranca : null, kinds = save ? save.kinds : c.kinds;
    Main.netBegin(c);
    if (NetPlay.isHost) { if (save) Partidas.abrir(save, { mode: 'linea', nombres: c.names }); else Partidas.nueva(kinds, 'linea', c.pid, Object.assign({ nombres: c.names }, ar ? { modo: ar.modo } : {})); }
    Game.startRun(kinds, save || ar, NetPlay.isClient);
    G.net = true; setTimeout(() => Modos.cuenta(), 1500); G.ctrl = ['human', 'human']; G.demo = false;
    if (NetPlay.isClient) { roomN = -1; G.foes = []; G.shots = []; G.loot = []; G.boss = null; G.boonOffer = null;
      for (const st of NetPlay.mine) { Oficios.tell(st); if (typeof Habitantes !== 'undefined') Habitantes.tell(st); if (typeof Mascotas !== 'undefined') Mascotas.tell(st); } } // mis talentos, mi nivel, mi tinte y mis habitantes al anfitrión
  }
  // el anfitrión elige: una partida guardada (si el otro era el J1 de esa partida, se cambian los lugares) o una nueva
  function choose(p) {
    if (!NetPlay.isHost || !NetPlay.cfg) return;
    if (!p) { NetPlay.again(c => Object.assign({}, c, { mode: 'nueva', save: null, go: true })); return; }
    let s = JSON.parse(JSON.stringify(p)); const names = NetPlay.cfg.names || [];
    if (s.nombres && s.nombres[0] === names[1] && s.nombres[1] === names[0] && names[0] !== names[1]) {
      const sw = a => (Array.isArray(a) && a.length === 2 ? [a[1], a[0]] : a); s.kinds = sw(s.kinds); s.gear = sw(s.gear); s.eq = sw(s.eq); s.mochila = sw(s.mochila); s.baul = sw(s.baul); s.dones = sw(s.dones); s.hp = sw(s.hp); s.nombres = sw(s.nombres);
    }
    NetPlay.again(c => Object.assign({}, c, { mode: 'seguir', save: s, kinds: s.kinds, pid: s.id, go: true }));
  }
  // el anfitrión guarda: copia para el otro
  Partidas.onWrite = p => { if (NetPlay.isHost && on()) NetPlay.send({ t: 'save', p }, true, '*'); };
  NetPlay.onMsg(d => {
    if (!d || typeof d !== 'object') return;
    if (d.t === 'boon' && NetPlay.isHost && on()) { const O = G.boonOffer; if (O && O.step === d.step && NetPlay.local(O.order[O.step]) < 0) { const c = O.cards[d.i | 0]; if (c) Dones.take(c, true); } return; }
    if (d.t === 'save' && NetPlay.isClient && d.p) { Partidas.store(d.p); return; }
  });

  return {
    seatsMax: 2, rate: 20, slowKeys: ['sl'], readLocal, snap, apply, choose,
    neutral: () => NEUTRAL,
    event(e) { evQ.push(e); if (evQ.length > 400) evQ.splice(0, evQ.length - 400); },
    get pred() { return pred; },
  };
})();
