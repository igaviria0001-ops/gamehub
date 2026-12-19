/* =========================================================================
   TORNEO COMBINADO — la lógica (sin pantallas).
   Formatos:
   · serie: dos jugadores, al mejor de N pruebas.
   · liga: todos contra todos (1 o 2 vueltas), cada cruce al mejor de 1 o 3;
     puntos por ganar/empatar/perder y, si se quiere, final entre los 2 primeros.
   · elim: eliminatoria con llaves (los que sobran pasan directo), tercer puesto opcional.
   · rey: rey de la pista — el que gana se queda; el primero en llegar a X victorias gana.
   Cada cruce se juega en «pruebas»: una partida de un juego, en un modo y un escenario.
   La prueba se sortea justo antes de jugarla, según el banco de juegos y las reglas.
   De a varios (torneo en línea con 3 o más): cada prueba la juegan todos los que quepan en el
   juego (o los que diga la regla «jugadores por prueba»). Los cruces pasan a ser grupos: fechas
   de la liga, grupos de la eliminatoria (pasa la mitad de arriba) y el rey contra la fila.
   ========================================================================= */
const Torneo = (() => {
  const rnd = n => Math.floor(Math.random() * n);
  const pick = a => a[rnd(a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const need = bo => Math.floor(bo / 2) + 1;

  // ---------- armar ----------
  function create(cfg) {
    const T = {
      v: 1, id: 't' + Date.now().toString(36), name: cfg.name || 'Copa Galaxia', created: Date.now(),
      format: cfg.format, players: cfg.players.map((p, i) => ({ id: 'p' + i, name: p.name.trim() || 'Jugador ' + (i + 1), color: p.color })),
      rules: Object.assign({}, cfg.rules), pool: JSON.parse(JSON.stringify(cfg.pool)),
      matches: [], events: [], cur: null, done: false, champion: null, podium: [], last: { game: null, map: {}, mode: {} },
      stats: {}, king: null, queue: [], kingWins: {},
    };
    if (cfg.online) T.online = true;
    const ids = shuffle(T.players.map(p => p.id)), R = T.rules, G = T.group = groupSize(T);
    if (T.format === 'serie') T.matches.push(match(T, ids[0], ids[1], R.bestOf, 'Serie'));
    else if (G && T.format === 'liga') {
      // fechas de a G: si no caben todos, descansan por turnos (cada uno descansa las mismas veces)
      const n = ids.length, sit = n - G;
      for (let leg = 0; leg < R.legs; leg++) for (let r = 0; r < n; r++) {
        const k = leg * n + r, out = new Set(); for (let j = 0; j < sit; j++) out.add((r * sit + j) % n);
        let ps = ids.filter((_, i) => !out.has(i)); const rot = k % ps.length; ps = ps.slice(rot).concat(ps.slice(0, rot));
        T.matches.push(match(T, ps[0], ps[1], R.bestOf, 'Fecha ' + (k + 1), { round: k, ps }));
      }
      if (R.final) T.matches.push(match(T, null, null, R.final, 'Final', { final: true, fsize: Math.max(2, Math.min(G, n - 1)) }));
    } else if (G && T.format === 'elim') heats(T, ids, 0);
    else if (T.format === 'liga') {
      const L = ids.slice(); if (L.length % 2) L.push(null);
      const n = L.length, rounds = [];
      for (let r = 0; r < n - 1; r++) {
        const pairs = []; for (let i = 0; i < n / 2; i++) { const a = L[i], b = L[n - 1 - i]; if (a && b) pairs.push(r % 2 ? [b, a] : [a, b]); }
        rounds.push(pairs); L.splice(1, 0, L.pop());
      }
      rounds.forEach((pairs, r) => pairs.forEach(([a, b]) => T.matches.push(match(T, a, b, R.bestOf, 'Fecha ' + (r + 1), { round: r }))));
      if (R.legs === 2) rounds.forEach((pairs, r) => pairs.forEach(([a, b]) => T.matches.push(match(T, b, a, R.bestOf, 'Fecha ' + (rounds.length + r + 1), { round: rounds.length + r }))));
      if (R.final) T.matches.push(match(T, null, null, R.final, 'Final', { final: true }));
    } else if (T.format === 'elim') {
      let size = 1; while (size < ids.length) size *= 2;
      const slots = ids.concat(new Array(size - ids.length).fill(null));
      // los que pasan directo quedan repartidos (uno por cruce)
      const seeded = []; for (let i = 0; i < size / 2; i++) seeded.push(slots[i], slots[size - 1 - i]);
      let prev = [], round = 0, total = Math.log2(size);
      for (let i = 0; i < size / 2; i++) prev.push(match(T, seeded[2 * i], seeded[2 * i + 1], R.bestOf, roundName(round, total), { round }));
      T.matches.push(...prev);
      while (prev.length > 1) {
        round++; const next = [];
        for (let i = 0; i < prev.length; i += 2) next.push(match(T, null, null, round === total - 1 ? R.finalBestOf || R.bestOf : R.bestOf, roundName(round, total), { round, from: [prev[i].id, prev[i + 1].id] }));
        if (round === total - 1 && R.third && prev.length === 2) T.matches.push(match(T, null, null, R.bestOf, 'Tercer puesto', { round, third: true, fromL: [prev[0].id, prev[1].id] }));
        T.matches.push(...next); prev = next;
      }
      // el tercer puesto se juega antes de la final
      const fi = T.matches.findIndex(m => m.stage === 'Final'), ti = T.matches.findIndex(m => m.third);
      if (fi >= 0 && ti > fi) { const [t] = T.matches.splice(ti, 1); T.matches.splice(fi, 0, t); }
      for (const m of T.matches) if (m.round === 0 && (!m.a || !m.b)) { m.done = true; m.bye = true; m.winner = m.a || m.b; }
      resolve(T);
    } else if (T.format === 'rey') {
      T.queue = ids.slice(1); T.king = ids[0]; T.players.forEach(p => { T.kingWins[p.id] = 0; });
      T.matches.push(G ? reyMatch(T, 1) : match(T, T.king, T.queue[0], 1, 'Desafío 1', { rey: true }));
    }
    T.players.forEach(p => { T.stats[p.id] = { w: 0, l: 0, d: 0, pts: 0, played: 0, mw: 0, ml: 0, md: 0, games: {} }; });
    return T;
  }
  // ---------- de a varios ----------
  // cuántos caben en un juego y modo en línea (local siempre son 2)
  function seatsFor(g, mode) { const N = g && g.net; if (!N) return 2; let s = N.seats || 2; const x = (N.extra || []).find(e => e.id === mode); if (x && x.seats) s = x.seats; if (N.max && N.max[mode]) s = Math.min(s, N.max[mode]); return s; }
  function poolMax(T) { let s = 2; for (const g of GAMES) { const P = T.pool[g.id]; if (P && P.on) for (const M of g.modes) if (P.modes[M.id]) s = Math.max(s, seatsFor(g, M.id)); } return s; }
  // jugadores por prueba: 0 = duelos (como siempre: local, serie, 2 jugadores o la regla «de a dos»)
  function groupSize(T) {
    const n = T.players.length; if (!T.online || T.format === 'serie' || n < 3) return 0;
    const s = T.rules.size == null ? 'max' : String(T.rules.size), cap = s === 'max' ? poolMax(T) : +s || 2;
    return cap >= 3 ? Math.min(cap, n) : 0;
  }
  // puntos de la liga según el puesto: 1.º gana, último pierde, los del medio en escalera (empate total = empate)
  const posPts = (T, pos, size, tiedAll) => { const R = T.rules; return tiedAll ? R.ptsD : pos === 0 ? R.ptsW : pos >= size - 1 ? R.ptsL : Math.max(R.ptsL, Math.min(R.ptsW - 1, size - 1 - pos)); };
  // ordena por puestos; los que empatan quedan juntos en el mismo grupo
  function groupsBy(ids, key) {
    const s = ids.slice().sort((a, b) => { const A = key(a), B = key(b); for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) return B[i] - A[i]; return 0; });
    const out = []; for (const id of s) { const L = out[out.length - 1]; if (L && key(L[0]).join() === key(id).join()) L.push(id); else out.push([id]); } return out;
  }
  // eliminatoria de a varios: grupos de hasta G; pasa la mitad de arriba de cada grupo; cuando quedan G o menos, la final
  function heats(T, ids, round) {
    const G = T.group, R = T.rules, n = ids.length;
    if (n <= G) { T.matches.push(match(T, ids[0], ids[1], R.finalBestOf || R.bestOf, 'Final', { round, ps: ids.slice() })); return; }
    const h = Math.ceil(n / G), size = Math.floor(n / h), extra = n % h; let i = 0;
    for (let k = 0; k < h; k++) { const sz = size + (k < extra ? 1 : 0), ps = ids.slice(i, i + sz); i += sz;
      T.matches.push(match(T, ps[0], ps[1], R.bestOf, `Ronda ${round + 1} · grupo ${'ABCDEFGH'[k]}`, { round, ps, heat: true, adv: Math.ceil(sz / 2) })); }
  }
  // rey de la pista de a varios: el rey contra los primeros de la fila
  function reyMatch(T, k) { const ps = [T.king].concat(T.queue.slice(0, T.group - 1)); return match(T, ps[0], ps[1], 1, 'Desafío ' + k, { rey: true, ps }); }
  // quiénes juegan esta prueba: todos los del grupo que quepan en el juego; si no caben, juegan los que menos han jugado
  function seat(T, ev, m, g, mode) {
    const cap = Math.min(seatsFor(g, mode), m.ps.length), idx = m.events.indexOf(ev.id), k = idx >= 0 ? idx : m.events.length;
    let ps = m.ps.slice();
    if (cap < ps.length) {
      if (m.rey) ps = ps.slice(0, cap);
      else { const pl = id => (m.played && m.played[id]) || 0, r = {}; ps.forEach(id => { r[id] = Math.random(); });
        const keep = ps.slice().sort((a, b) => pl(a) - pl(b) || T.stats[a].played - T.stats[b].played || r[a] - r[b]).slice(0, cap); ps = ps.filter(id => keep.includes(id)); }
    }
    if (!m.rey) { const rot = k % ps.length; ps = ps.slice(rot).concat(ps.slice(0, rot)); }
    ev.ps = ps; ev.j1 = ps[0]; ev.j2 = ps[1]; ev.wait = m.ps.filter(id => !ps.includes(id));
  }
  function roundName(r, total) { const left = total - r; return left === 1 ? 'Final' : left === 2 ? 'Semifinal' : left === 3 ? 'Cuartos de final' : left === 4 ? 'Octavos de final' : 'Ronda ' + (r + 1); }
  // id de cruce sin repetir (las llaves se arman de a varios antes de guardarse: el número solo no bastaba y, muy de vez en
  // cuando, dos cruces salían con el mismo id y la prueba se anotaba en el que no era)
  const madeIds = new Set();
  function matchId(T, extra) { let id; do { id = 'm' + (T.matches.length + 1 + (extra && extra.final ? 900 : 0) + (extra && extra.third ? 800 : 0)) + '_' + rnd(1e4); } while (madeIds.has(id) || T.matches.some(m => m.id === id)); madeIds.add(id); return id; }
  function match(T, a, b, bestOf, stage, extra) { return Object.assign({ id: matchId(T, extra), a, b, bestOf: bestOf || 1, stage, wins: {}, draws: 0, events: [], done: false, winner: null }, extra || {}); }
  // llena los cruces que dependen de otros (eliminatoria y final de la liga)
  function resolve(T) {
    const byId = id => T.matches.find(m => m.id === id);
    if (T.group) {
      const fin = T.matches.find(m => m.final);
      if (T.format === 'liga' && fin && !fin.ps && T.matches.filter(x => !x.final).every(x => x.done)) { const ps = standings(T).map(r => r.id).slice(0, fin.fsize || 2); fin.ps = ps; fin.a = ps[0]; fin.b = ps[1]; }
      if (T.format === 'elim') {
        const last = Math.max(...T.matches.map(m => m.round)), cur = T.matches.filter(m => m.round === last);
        if (cur.length && cur.every(m => m.done) && !cur.some(m => m.stage === 'Final')) {
          const lists = cur.map(m => m.order.flat().slice(0, m.adv)), adv = [];
          for (let i = 0; lists.some(l => l[i]); i++) lists.forEach(l => { if (l[i]) adv.push(l[i]); });
          heats(T, adv, last + 1);
        }
      }
      return;
    }
    for (const m of T.matches) {
      if (m.from && (!m.a || !m.b)) { const A = byId(m.from[0]), B = byId(m.from[1]); if (A.done && !m.a) m.a = A.winner; if (B.done && !m.b) m.b = B.winner; }
      if (m.fromL && (!m.a || !m.b)) { const A = byId(m.fromL[0]), B = byId(m.fromL[1]); if (A.done && !m.a) m.a = A.a === A.winner ? A.b : A.a; if (B.done && !m.b) m.b = B.a === B.winner ? B.b : B.a; }
      if (m.final && T.format === 'liga' && !m.a && T.matches.filter(x => !x.final).every(x => x.done)) { const st = standings(T); m.a = st[0].id; m.b = st[1] ? st[1].id : null; }
    }
    // en la eliminatoria, un cruce con un solo jugador (porque el otro venía de un «pasa directo» vacío) se resuelve solo
    for (const m of T.matches) if (m.from && !m.done) { const A = byId(m.from[0]), B = byId(m.from[1]); if (A.done && B.done && (!m.a || !m.b) && (m.a || m.b)) { m.done = true; m.bye = true; m.winner = m.a || m.b; } }
  }

  // ---------- tabla ----------
  function standings(T) {
    const rows = T.players.map(p => Object.assign({ id: p.id, name: p.name, color: p.color }, T.stats[p.id]));
    if (T.format === 'rey') rows.forEach(r => { r.pts = T.kingWins[r.id] || 0; });
    rows.sort((a, b) => b.pts - a.pts || (b.w - b.l) - (a.w - a.l) || b.w - a.w || a.l - b.l || a.name.localeCompare(b.name));
    return rows;
  }

  // ---------- siguiente cruce y siguiente prueba ----------
  function nextMatch(T) {
    if (T.done) return null;
    resolve(T);
    return T.matches.find(m => !m.done && m.a && m.b) || null;
  }
  function curEvent(T) { return T.cur ? T.events.find(e => e.id === T.cur) : null; }
  // sortea la prueba (o deja que alguien elija el juego, según las reglas)
  function makeEvent(T, m, forcedGame) {
    const R = T.rules, games = GAMES.filter(g => T.pool[g.id] && T.pool[g.id].on && enabledModes(T, g).length);
    if (!games.length) return null;
    const k = m.events.length, swap = R.swapSides && k % 2 === 1;
    const ev = { id: 'e' + (T.events.length + 1), match: m.id, n: T.events.length + 1, j1: swap ? m.b : m.a, j2: swap ? m.a : m.b, status: 'ready', winner: null, chars: R.chars };
    let g = forcedGame ? GAME[forcedGame] : null;
    if (!g) {
      if ((R.order === 'pierde' || R.order === 'turnos') && games.length > 1) {
        ev.status = 'choose'; ev.chooser = chooser(T, m); T.events.push(ev); m.events.push(ev.id); T.cur = ev.id; return ev;
      }
      g = chooseGame(T, games, m);
    }
    fill(T, ev, g); T.events.push(ev); m.events.push(ev.id); T.cur = ev.id;
    return ev;
  }
  function chooser(T, m) {
    if (m.ps) { if (T.rules.order === 'turnos') return m.ps[m.events.length % m.ps.length]; const sc = id => (m.wins[id] || 0) * 1000 + (T.stats[id].pts || 0), lo = Math.min(...m.ps.map(sc)); return pick(m.ps.filter(id => sc(id) === lo)); }
    if (T.rules.order === 'turnos') return m.events.length % 2 === 0 ? m.a : m.b;
    const wa = m.wins[m.a] || 0, wb = m.wins[m.b] || 0;
    if (wa !== wb) return wa < wb ? m.a : m.b;
    const lastEv = m.events.length ? T.events.find(e => e.id === m.events[m.events.length - 1]) : null;
    if (lastEv && lastEv.winner && lastEv.winner !== 'draw') return lastEv.winner === m.a ? m.b : m.a;
    const sa = T.stats[m.a], sb = T.stats[m.b];
    if (sa.pts !== sb.pts) return sa.pts < sb.pts ? m.a : m.b;
    return Math.random() < 0.5 ? m.a : m.b;
  }
  function chooseGame(T, games, m) {
    const R = T.rules, last = T.last.game;
    if (R.order === 'rotar') { const order = GAMES.filter(g => games.includes(g)), i = order.findIndex(g => g.id === last); return order[(i + 1) % order.length]; }
    let pool = games; if (R.noRepeat && games.length > 1 && last) pool = games.filter(g => g.id !== last);
    // de a varios: casi siempre un juego donde quepan todos; los de menos puestos salen de vez en cuando
    if (m && m.ps && m.ps.length > 2) { const fit = pool.filter(g => enabledModes(T, g).some(M => seatsFor(g, M.id) >= m.ps.length)); if (fit.length && fit.length < pool.length && Math.random() < 0.8) pool = fit; }
    return pick(pool);
  }
  function enabledModes(T, g) { const P = T.pool[g.id]; return g.modes.filter(m => P.modes[m.id] && enabledMaps(T, g, m.id).length); }
  function enabledMaps(T, g, mode) { const P = T.pool[g.id], M = g.modes.find(x => x.id === mode); const list = mapsFor(g, mode); if (M && (M.map || M.maps === 'arenas')) return list.filter(([id]) => M.map || !P.arenas || P.arenas[id] !== false); return list.filter(([id]) => P.maps[id]); }
  // modo, escenario y reglas dentro de un juego
  function fill(T, ev, g) {
    const P = T.pool[g.id], R = T.rules, modes = enabledModes(T, g);
    let mpool = modes; const lm = T.last.mode[g.id]; if (modes.length > 1 && lm) mpool = modes.filter(m => m.id !== lm);
    const mt = T.matches.find(x => x.id === ev.match);
    if (mt && mt.ps && mt.ps.length > 2) { const fit = mpool.filter(x => seatsFor(g, x.id) >= mt.ps.length); if (fit.length && fit.length < mpool.length && Math.random() < 0.85) mpool = fit; }
    const M = pick(mpool);
    const maps = enabledMaps(T, g, M.id); let pool = maps; const lmap = T.last.map[g.id];
    if (R.noRepeatMap && maps.length > 1 && lmap) pool = maps.filter(([id]) => id !== lmap);
    const map = pick(pool)[0];
    ev.game = g.id; ev.mode = M.id; ev.map = map; ev.status = 'ready';
    ev.rounds = M.len ? M.len[LEN_IDX[P.len || 'normal']] : null;
    ev.opts = Object.assign({}, P.opts || {});
    if (mt && mt.ps) seat(T, ev, mt, g, M.id);
  }
  // otra vez el sorteo (mismo cruce, misma prueba)
  function reroll(T, sameGame) {
    const ev = curEvent(T); if (!ev || ev.status === 'done') return null;
    if (sameGame && ev.game) { fill(T, ev, GAME[ev.game]); return ev; }
    const games = GAMES.filter(g => T.pool[g.id] && T.pool[g.id].on && enabledModes(T, g).length);
    const others = games.filter(g => g.id !== ev.game);
    fill(T, ev, pick(others.length ? others : games)); return ev;
  }
  function chooseFor(T, gameId) { const ev = curEvent(T); if (!ev) return null; fill(T, ev, GAME[gameId]); return ev; }

  // ---------- resultado de una prueba ----------
  // w = id del jugador que ganó, o 'draw'
  // order (de a varios) = puestos: [[id del 1.º], [los que empataron 2.º…], …]
  function record(T, evId, w, info, order) {
    const ev = T.events.find(e => e.id === evId); if (!ev || ev.status === 'done') return null;
    const m = T.matches.find(x => x.id === ev.match);
    if (ev.ps && m.ps) return recordGroup(T, ev, m, w, info, order);
    ev.status = 'done'; ev.winner = w; ev.at = Date.now(); ev.info = info || null;
    T.last.game = ev.game; T.last.map[ev.game] = ev.map; T.last.mode[ev.game] = ev.mode;
    const sa = T.stats[m.a], sb = T.stats[m.b];
    [m.a, m.b].forEach(id => { const s = T.stats[id]; s.played++; s.games[ev.game] = s.games[ev.game] || { w: 0, p: 0 }; s.games[ev.game].p++; });
    if (w === 'draw') { m.draws++; sa.d++; sb.d++; }
    else { m.wins[w] = (m.wins[w] || 0) + 1; const lo = w === m.a ? m.b : m.a; T.stats[w].w++; T.stats[lo].l++; T.stats[w].games[ev.game].w++; }
    T.cur = null;
    settle(T, m, w);
    return ev;
  }
  function settle(T, m, w) {
    const R = T.rules, wa = m.wins[m.a] || 0, wb = m.wins[m.b] || 0, n = need(m.bestOf), played = m.events.length;
    if (T.format === 'rey') {
      const king = T.king, ch = m.a === king ? m.b : m.a;
      if (w !== 'draw') T.kingWins[w] = (T.kingWins[w] || 0) + 1;
      m.done = true; m.winner = w === 'draw' ? null : w;
      const newKing = w === ch ? ch : king, loser = newKing === king ? ch : king;
      T.queue = T.queue.filter(id => id !== ch); T.queue.push(loser); T.king = newKing;
      T.stats[w === 'draw' ? king : newKing].streak = (w === 'draw' ? T.stats[king].streak || 0 : newKing === king ? (T.stats[king].streak || 0) + 1 : 1);
      if (newKing !== king) T.stats[king].streak = 0;
      T.players.forEach(p => { T.stats[p.id].pts = T.kingWins[p.id] || 0; });
      const champ = T.players.find(p => (T.kingWins[p.id] || 0) >= R.kingGoal);
      if (champ) return finish(T, champ.id);
      T.matches.push(match(T, T.king, T.queue[0], 1, 'Desafío ' + (T.matches.length + 1), { rey: true }));
      return;
    }
    let decided = null, isDraw = false;
    if (wa >= n) decided = m.a; else if (wb >= n) decided = m.b;
    else if (T.format === 'liga' && !m.final && m.bestOf === 1 && w === 'draw') isDraw = true;
    // en la liga, si se alargó mucho con empates, se decide por lo que haya
    else if (T.format === 'liga' && !m.final && played >= m.bestOf + 2) { if (wa > wb) decided = m.a; else if (wb > wa) decided = m.b; else isDraw = true; }
    if (!decided && !isDraw) return;
    m.done = true; m.winner = decided;
    const A = T.stats[m.a], B = T.stats[m.b];
    if (isDraw) { A.md++; B.md++; if (!m.final) { A.pts += R.ptsD; B.pts += R.ptsD; } }
    else { const lo = decided === m.a ? m.b : m.a; T.stats[decided].mw++; T.stats[lo].ml++; if (T.format === 'liga' && !m.final) { T.stats[decided].pts += R.ptsW; T.stats[lo].pts += R.ptsL; } }
    if (T.format === 'serie') return finish(T, decided);
    if (T.format === 'elim' && m.stage === 'Final') return finish(T, decided, m);
    resolve(T);
    if (T.format === 'liga' && T.matches.every(x => x.done)) { const fin = T.matches.find(x => x.final); return finish(T, fin ? fin.winner : standings(T)[0].id, fin); }
  }
  function recordGroup(T, ev, m, w, info, order) {
    const ps = ev.ps;
    if (!Array.isArray(order) || !order.length) order = w && w !== 'draw' && ps.includes(w) ? [[w], ps.filter(id => id !== w)] : [ps.slice()];
    const seen = new Set(); order = order.map(l => (Array.isArray(l) ? l : [l]).filter(id => ps.includes(id) && !seen.has(id) && seen.add(id))).filter(l => l.length);
    const rest = ps.filter(id => !seen.has(id)); if (rest.length) order.push(rest);
    w = order[0].length === 1 ? order[0][0] : 'draw';
    ev.status = 'done'; ev.winner = w; ev.order = order; ev.at = Date.now(); ev.info = info || null;
    T.last.game = ev.game; T.last.map[ev.game] = ev.map; T.last.mode[ev.game] = ev.mode;
    m.played = m.played || {}; m.mp = m.mp || {};
    let pos = 0;
    order.forEach(l => { l.forEach(id => { const s = T.stats[id]; s.played++; s.games[ev.game] = s.games[ev.game] || { w: 0, p: 0 }; s.games[ev.game].p++;
      m.played[id] = (m.played[id] || 0) + 1; m.mp[id] = (m.mp[id] || 0) + (ps.length - 1 - pos);
      if (w === 'draw' && pos === 0) s.d++; else if (id === w) { s.w++; s.games[ev.game].w++; } else s.l++; }); pos += l.length; });
    if (w === 'draw') m.draws++; else m.wins[w] = (m.wins[w] || 0) + 1;
    T.cur = null;
    settleGroup(T, m, ev, w);
    return ev;
  }
  function settleGroup(T, m, ev, w) {
    const R = T.rules;
    if (T.format === 'rey') {
      const king = T.king, ord = ev.order.flat(), nk = w !== 'draw' ? w : king;
      if (w !== 'draw') T.kingWins[w] = (T.kingWins[w] || 0) + 1;
      m.done = true; m.winner = w === 'draw' ? null : w; m.order = ev.order;
      // los que jugaron y no quedaron de rey van al final de la fila, en el orden en que terminaron
      T.queue = T.queue.filter(id => !ord.includes(id)).concat(ord.filter(id => id !== nk));
      if (nk === king) T.stats[king].streak = (T.stats[king].streak || 0) + (w === 'draw' ? 0 : 1); else { T.stats[king].streak = 0; T.stats[nk].streak = 1; }
      T.king = nk; T.players.forEach(p => { T.stats[p.id].pts = T.kingWins[p.id] || 0; });
      const champ = T.players.find(p => (T.kingWins[p.id] || 0) >= R.kingGoal);
      if (champ) return finish(T, champ.id);
      T.matches.push(reyMatch(T, T.matches.length + 1));
      return;
    }
    // el grupo se decide cuando alguien llega a las victorias que pide (o en la liga de una prueba, a la primera),
    // pero solo cuando ya jugaron todos los del grupo (si un juego era de menos puestos, falta el que esperó)
    const played = m.events.length, all = m.ps.every(id => m.played[id]), top = Math.max(0, ...m.ps.map(id => m.wins[id] || 0));
    const ok = top >= need(m.bestOf) || played >= m.bestOf + 2 || T.format === 'liga' && !m.final && m.bestOf === 1;
    if (!(all && ok) && played < m.bestOf + 5) return;
    m.order = groupsBy(m.ps, id => [m.wins[id] || 0, m.mp[id] || 0]);
    m.done = true; m.winner = m.order[0].length === 1 ? m.order[0][0] : null;
    const tied = m.order.length === 1; let pos = 0;
    m.order.forEach(l => { l.forEach(id => { const s = T.stats[id]; if (pos === 0 && !m.winner) s.md++; else if (id === m.winner) s.mw++; else s.ml++;
      if (T.format === 'liga' && !m.final) s.pts += posPts(T, pos, m.ps.length, tied); }); pos += l.length; });
    if (T.format === 'elim' && m.stage === 'Final') return finish(T, m.winner || m.order[0][0], m);
    resolve(T);
    if (T.format === 'liga' && T.matches.every(x => x.done)) { const fin = T.matches.find(x => x.final); return finish(T, fin ? fin.winner || fin.order[0][0] : standings(T)[0].id, fin); }
  }
  function finish(T, champId, finalMatch) {
    T.done = true; T.champion = champId; T.cur = null; T.ended = Date.now();
    if (T.group && T.format !== 'rey') { const fo = finalMatch && finalMatch.order ? finalMatch.order.flat() : [], st = standings(T).map(r => r.id); T.podium = fo.concat(st.filter(id => !fo.includes(id))).slice(0, 3); if (T.podium[0] !== champId) T.podium = [champId].concat(T.podium.filter(id => id !== champId)).slice(0, 3); return; }
    if (T.format === 'liga') { const st = standings(T).map(r => r.id); if (finalMatch && finalMatch.winner) { const ru = finalMatch.a === champId ? finalMatch.b : finalMatch.a; T.podium = [champId, ru].concat(st.filter(id => id !== champId && id !== ru)).slice(0, 3); } else T.podium = st.slice(0, 3); }
    else if (T.format === 'elim') { const fm = finalMatch || T.matches.find(m => m.stage === 'Final'), third = T.matches.find(m => m.third); T.podium = [champId, fm ? (fm.a === champId ? fm.b : fm.a) : null, third && third.done ? third.winner : null].filter(Boolean); }
    else if (T.format === 'rey') T.podium = standings(T).map(r => r.id).slice(0, 3);
    else { const m = T.matches[0]; T.podium = [champId, m.a === champId ? m.b : m.a]; }
  }
  // un resultado manual se puede corregir mientras sea el último que se anotó
  function undo(T) {
    if (T.group) return false;
    const done = T.events.filter(e => e.status === 'done'); if (!done.length || T.format === 'rey' || T.format === 'elim') return false;
    const ev = done[done.length - 1], m = T.matches.find(x => x.id === ev.match);
    if (m.done || T.done) return false;
    const w = ev.winner; [m.a, m.b].forEach(id => { const s = T.stats[id]; s.played--; s.games[ev.game].p--; });
    if (w === 'draw') { m.draws--; T.stats[m.a].d--; T.stats[m.b].d--; } else { m.wins[w]--; const lo = w === m.a ? m.b : m.a; T.stats[w].w--; T.stats[lo].l--; T.stats[w].games[ev.game].w--; }
    ev.status = 'ready'; ev.winner = null; T.cur = ev.id; return true;
  }
  // cuántas pruebas faltan (aprox.) para la barra de avance
  function progress(T) {
    const played = T.events.filter(e => e.status === 'done').length;
    let total;
    if (T.format === 'rey') total = Math.max(played + 1, T.players.length * T.rules.kingGoal - (T.players.length - 1));
    else total = T.matches.reduce((a, m) => a + (m.bye ? 0 : m.done ? m.events.filter(id => (T.events.find(e => e.id === id) || {}).status === 'done').length : Math.max(m.events.length, need(m.bestOf) + (m.bestOf > 1 ? 1 : 0))), 0);
    return { played, total: Math.max(total, played) };
  }
  return { create, nextMatch, makeEvent, curEvent, reroll, chooseFor, record, standings, progress, undo, need, enabledModes, enabledMaps, shuffle, seatsFor, groupSize };
})();
