/* Prueba de LO IMPORTANTE SIEMPRE TOCA (pedido 10-A): recorre muchas semillas y TODOS los caminos de cada piso.
   1 · lo «siempre» se ofrece por cualquier camino (prisionero con oficio, mercader, fuente, grieta, la Viajera, el
       evento, los santuarios seguros y los tres encuentros);
   2 · los eventos no se repiten en una partida y salen de 3 a 5; la Viajera ofrece dos decisiones distintas;
   3 · las partidas guardadas de antes (semillas menores) conservan su mapa exacto;
   4 · la mala suerte acumulada: lo raro nunca falta más de dos partidas seguidas;
   5 · en el juego de verdad: la cuenta se anota al pasar de piso, una sola vez; señales de las puertas (captura).
   Uso: node juegos/babel/build.js && node juegos/babel/test/garantias.js   (OUT=/tmp/ para las capturas · N=semillas) */
const { chromium } = require('playwright');
const path = require('path');
const url = 'file://' + (process.env.HTML || path.join(__dirname, 'index.html')), OUT = process.env.OUT || require('os').tmpdir() + '/', N = +(process.env.N || 400);
const ok = (c, m) => { if (!c) { console.log('FALLA: ' + m); process.exitCode = 1; } else console.log('ok · ' + m); };
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/willReadFrequently/.test(m.text())) errs.push(m.text()); });
  await p.goto(url); await p.waitForFunction(() => window.__babel && __babel.Main.ready);
  const r = await p.evaluate(N => { const { Game, Suerte } = __babel, bad = [], cnt = { paths: 0, ev: {}, per: [], off: {} }, fail = (s, n, m) => { if (bad.length < 12) bad.push(s + '/p' + n + ': ' + m); };
    const pres = o => o.kind === 'meet' && o.role === 'prisionero';
    for (let i = 0; i < N; i++) { const s = (Suerte.BASE + 1 + i * 733331) >>> 0, evs = [], vias = [], meets = new Set(); let shr = 0;
      for (let n = 1; n <= 7; n++) { const F = Game.floorPlan(n, s), Q = F.seq, main = Q.filter(o => o.row >= 1 && o.row <= 5 && o.kind !== 'secret' && o.kind !== 'sotano');
        if (JSON.stringify(Game.floorPlan(n, s)) !== JSON.stringify(F)) fail(s, n, 'el mapa no sale igual dos veces');
        // la forma del mapa: toda sala tiene entrada y salida a la fila siguiente, de una a tres puertas
        for (const o of main) { if (!main.concat(Q[0]).some(a => a.next.includes(o.id))) fail(s, n, 'sala sin entrada ' + o.id); if (!o.next.length || o.next.length > 3 || new Set(o.next).size !== o.next.length || o.next.some(id => Q[id].row !== o.row + 1)) fail(s, n, 'puertas raras en ' + o.id); }
        const kinds = { preso: main.filter(pres), shop: main.filter(o => o.kind === 'shop'), rest: main.filter(o => o.kind === 'rest'), via: main.filter(o => o.kind === 'fortuna'), ev: main.filter(o => o.ev || o.kind === 'reto' || o.kind === 'ambulante'), shrine: main.filter(o => o.kind === 'shrine'), grieta: main.filter(o => o.secret != null) };
        const evk = [...new Set(kinds.ev.map(o => o.ev || o.kind))]; if (evk.length > 1) fail(s, n, 'dos eventos en un piso'); if (evk.length && (n === 1 || n === 7)) fail(s, n, 'evento en el piso 1 o en la Cima'); evs.push(...evk);
        if (kinds.via.length > 1) fail(s, n, 'dos Viajeras'); vias.push(...kinds.via.map(o => o.offer));
        for (const o of main) if (o.kind === 'meet' && !pres(o)) meets.add(o.role);
        const need = ['shop', 'rest', 'grieta'].concat([1, 3, 4, 5, 6].includes(n) ? ['preso'] : [], kinds.via.length ? ['via'] : [], evk.length ? ['ev'] : []);
        if (Suerte.destino(s).shrine.includes(n)) { need.push('shrine'); shr++; }
        // todos los caminos
        const walk = (o, seen) => { const see = new Set(seen); if (o.secret != null) see.add('grieta'); for (const id of o.next) { const x = Q[id]; for (const k of need) if (k !== 'grieta' && kinds[k].includes(x)) see.add(k); }
          if (Q[o.next[0]].kind === 'boss') { cnt.paths++; for (const k of need) if (!see.has(k)) fail(s, n, 'por un camino no se ofrece: ' + k); return; } for (const id of o.next) walk(Q[id], see); };
        walk(Q[0], new Set()); }
      if (new Set(evs).size !== evs.length) fail(s, 0, 'evento repetido en la partida: ' + evs); if (evs.length < 3 || evs.length > 5) fail(s, 0, 'eventos en la partida: ' + evs.length);
      cnt.per.push(evs.length); for (const e of evs) cnt.ev[e] = (cnt.ev[e] || 0) + 1;
      if (vias.length !== 2 || vias[0] === vias[1]) fail(s, 0, 'la Viajera: ' + vias); if (meets.size !== 3) fail(s, 0, 'encuentros: ' + [...meets]); if (shr !== 2) fail(s, 0, 'santuarios seguros: ' + shr); }
    cnt.media = cnt.per.reduce((a, x) => a + x, 0) / N; delete cnt.per; return { bad, cnt }; }, N);
  ok(!r.bad.length, r.bad.length ? r.bad.join(' | ') : `en ${N} partidas y ${r.cnt.paths} caminos, lo importante se ofrece siempre; eventos por partida ${r.cnt.media.toFixed(1)} sin repetir (${JSON.stringify(r.cnt.ev)})`);
  // 3 · las partidas de antes conservan su mapa (suma de control sacada de la versión 0.25)
  const h = await p.evaluate(() => { let h = 2166136261; for (let s = 1; s <= 200; s++) for (let n = 1; n <= 7; n++) { const F = __babel.Game.floorPlan(n, 1 + s * 19999991 % 3999999998); const t = JSON.stringify([F.seq, F.rows, F.bossId, F.subidaId]); for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619) >>> 0; } return h; });
  if (process.env.HASH) console.log('hash', h); else ok(h === 2733894137, 'las partidas guardadas de antes conservan su mapa exacto (' + h + ')');
  // 4 · la mala suerte acumulada: un jugador que escoge puertas al azar y encuentra las grietas, 80 partidas seguidas
  const luck = await p.evaluate(() => { const { Game, Suerte } = __babel; localStorage.removeItem('bab_suerte'); localStorage.removeItem('bab_mascotas'); const G = Game.G, d0 = G.demo; G.demo = false; const run = {}, worst = {}, seen = {};
    for (let i = 0; i < 80; i++) { const s = Suerte.semilla(), got = new Set();
      for (let n = 1; n <= 7; n++) { const F = Game.floorPlan(n, s); let c = F.seq[0]; F.path = [0]; while (c.kind !== 'boss') { if (c.secret != null && !F.path.includes(c.secret)) { F.path.push(c.secret); const x = F.seq[c.secret]; c = F.seq[x.next[Math.floor(Math.random() * x.next.length)]]; } else c = F.seq[c.next[Math.floor(Math.random() * c.next.length)]]; F.path.push(c.id); }
        for (const k of Suerte.ofrecido(F)) got.add(k); Suerte.cerrar(F); }
      for (const k in Suerte.COSAS) { if (got.has(k)) { run[k] = 0; seen[k] = (seen[k] || 0) + 1; } else { run[k] = (run[k] || 0) + 1; worst[k] = Math.max(worst[k] || 0, run[k]); } } }
    G.demo = d0; localStorage.removeItem('bab_suerte'); return { worst, seen }; });
  const W = luck.worst, main = ['eclipse', 'festival', 'tormenta', 'ambulante', 'reto', 'condor', 'cofre', 'trato', 'rueda', 'sot1', 'sot3', 'sot5'];
  ok(main.every(k => (W[k] || 0) <= 2), 'lo raro nunca falta más de dos partidas seguidas (peor racha: ' + JSON.stringify(W) + ')');
  ok(['sot2', 'sot4', 'sot6', 'sot7', 'sec2', 'sec6'].every(k => (W[k] || 0) <= 4), 'los demás sótanos y las secretas con mascota, a lo sumo cuatro (' + JSON.stringify(luck.seen) + ')');
  // un jugador sin suerte: todo debe → la semilla nueva trae lo que más pesa
  const due = await p.evaluate(() => { const { Suerte } = __babel; localStorage.setItem('bab_suerte', JSON.stringify({ v: 1, sinVer: { condor: 2, eclipse: 2 }, runs: [] })); let n = 0; for (let i = 0; i < 40; i++) { const T = Suerte.trae(Suerte.destino(Suerte.semilla())); if (T.has('condor') && T.has('eclipse')) n++; } localStorage.setItem('bab_suerte', '{"roto":1}'); const s = Suerte.semilla(); localStorage.removeItem('bab_suerte'); return { n, s: s >= Suerte.BASE && s < 4294967296 }; });
  ok(due.n === 40 && due.s, 'con dos partidas sin el cóndor y sin eclipse, la siguiente trae los dos (40 de 40); con la llave rota también arranca');
  // 5 · en el juego: la cuenta se anota al pasar de piso, una sola vez
  await p.evaluate(() => { __babel.touch(false); __babel.Main.skip('guard', 'arch'); __babel.Game.setControl('human', 'ai'); });
  const g = await p.evaluate(() => { const { Game, Suerte } = __babel, G = Game.G, s = G.floor.seed; const a = localStorage.getItem('bab_suerte'); G.floor.path = [0, G.floor.rows[1][0], G.floor.rows[2][0], G.floor.rows[3][0], G.floor.rows[4][0], G.floor.rows[5][0], G.floor.bossId, G.floor.subidaId];
    Game.nextFloor(); const d1 = JSON.parse(localStorage.getItem('bab_suerte')); Suerte.cerrar(Game.floorPlan(1, s)); const d2 = JSON.parse(localStorage.getItem('bab_suerte'));
    return { nueva: Suerte.nueva(s), antes: a, n: d1.runs[0] && d1.runs[0].n, sot1: d1.sinVer.sot1, igual: JSON.stringify(d1) === JSON.stringify(d2), piso: G.floor.n }; });
  ok(g.nueva && g.n === 1 && g.sot1 === 1 && g.igual && g.piso === 2, 'al pasar de piso se anota una sola vez (' + JSON.stringify(g) + ')');
  // las señales: la puerta de un prisionero con oficio y la de un evento se ven distintas
  const sh = async (n, want, name) => { const c = await p.evaluate(([n, want]) => { const { Game, Suerte, Torre } = __babel, G = Game.G; for (let i = 1; i < 4000; i++) { const F = Game.floorPlan(n, Suerte.BASE + i * 977); const host = F.seq.find(o => o.row >= 1 && o.next.some(id => (want === 'preso' ? Torre.doorKind(F.seq[id]) === 'preso' : F.seq[id].ev === want))); if (!host) continue;
      G.floor = F; F.path = [0, host.id]; Game.enterRoom(host.id); G.trans = null; Torre.showMap(0); G.foes = []; G.queue = []; G.roomWaves = null; Game.roomCleared(true); G.banner = null; G.boonOffer = null; G.heroes.forEach((h, k) => { h.x = 336 + k * 40; h.y = 210; }); const id = host.next.find(id => (want === 'preso' ? Torre.doorKind(F.seq[id]) === 'preso' : F.seq[id].ev === want)); return { k: G.room.doors.map(d => d.kind), card: Torre.cardFor(id) }; } return null; }, [n, want]); await p.waitForTimeout(1500); await p.screenshot({ path: OUT + name + '.png' }); return c; };
  const c1 = await sh(4, 'preso', 'garantias-preso'); ok(c1 && c1.k.includes('preso') && /Mama Qori/.test(c1.card.sub) && /PRESO/.test(c1.card.title), 'la puerta de la tejedora presa lo dice (' + JSON.stringify(c1) + ')');
  const c2 = await sh(2, 'eclipse', 'garantias-eclipse'); ok(c2 && /eclipse/.test(c2.card.sub), 'la puerta del eclipse lo dice (' + JSON.stringify(c2) + ')');
  await sh(3, 'festival', 'garantias-festival'); await sh(5, 'tormenta', 'garantias-tormenta');
  ok(!errs.length, errs.length ? 'errores: ' + errs.slice(0, 5).join(' | ') : 'sin errores');
  await b.close();
})();
