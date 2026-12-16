/* Prueba de LOS EVENTOS AL AZAR (fase 12, parte 3): a lo sumo uno por piso (del 2 en adelante, no en la Cima);
   eclipse, festival y tormenta en un combate; el mercader ambulante y la sala de reto (contrarreloj; en los Andes
   el premio es el pichón de cóndor). Capturas de cada uno.
   Uso: node juegos/babel/build.js && node juegos/babel/test/eventos.js   (OUT=/tmp/ para las capturas) */
const { chromium } = require('./util');
const path = require('path');
const url = 'file://' + path.join(__dirname, 'index.html'), OUT = process.env.OUT || require('os').tmpdir() + '/';
const ok = (c, m) => { if (!c) { console.log('FALLA: ' + m); process.exitCode = 1; } else console.log('ok · ' + m); };
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true })).newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/willReadFrequently/.test(m.text())) errs.push(m.text()); });
  await p.goto(url); await p.waitForFunction(() => window.__babel && __babel.Main.ready);
  await p.evaluate(() => { localStorage.removeItem('bab_mascotas'); __babel.touch(true); __babel.Main.skip('guard', 'arch'); __babel.Game.setControl('human', 'ai'); });
  // 1 · cuántos eventos hay: a lo sumo uno por piso, nunca en el piso 1 ni en la Cima
  const st = await p.evaluate(() => { const out = { max: 0, p1: 0, cima: 0, kinds: {}, andesReto: 0, andes: 0 };
    for (let s = 1; s <= 300; s++) for (let n = 1; n <= 7; n++) { const P = __babel.Game.floorPlan(n, s), evs = P.seq.filter(x => x.ev || x.kind === 'reto' || x.kind === 'ambulante');
      out.max = Math.max(out.max, evs.length); if (n === 1) out.p1 += evs.length; if (n === 7) out.cima += evs.length; for (const e of evs) out.kinds[e.ev || e.kind] = (out.kinds[e.ev || e.kind] || 0) + 1;
      if (n === 4) { out.andes++; if (evs.some(e => e.kind === 'reto')) out.andesReto++; } } return out; });
  ok(st.max === 1 && st.p1 === 0 && st.cima === 0, 'a lo sumo un evento por piso; ninguno en el piso 1 ni en la Cima (' + JSON.stringify({ max: st.max, p1: st.p1, cima: st.cima }) + ')');
  ok(['eclipse', 'festival', 'tormenta', 'ambulante', 'reto'].every(k => st.kinds[k] > 0), 'salen los cinco (' + JSON.stringify(st.kinds) + ')');
  ok(st.andesReto > 40, 'en los Andes la sala de reto sale seguido (' + st.andesReto + ' de ' + st.andes + ')');
  // entrar a un combate con un evento dado
  const fightWith = ev => p.evaluate(ev => { const { Game } = __babel, G = Game.G; G.floor = Game.floorPlan(2, 99); const node = G.floor.seq.find(x => x.kind === 'fight'); node.ev = ev;
    Game.enterRoom(node.id); G.trans = null; __babel.Torre.showMap(0); G.heroes.forEach(h => { h.hp = 1; h.down = false; }); return { amb: G.room.ambient.slice(), ev: G.ev && G.ev.k }; }, ev);
  // 2 · eclipse
  let r = await fightWith('eclipse'); await p.waitForTimeout(1800);
  r = Object.assign(r, await p.evaluate(() => ({ amb: __babel.Game.G.room.ambient, b: __babel.Game.G.banner && __babel.Game.G.banner.s })));
  ok(r.ev === 'eclipse' && r.amb.every(v => v < 25) && /ECLIPSE/.test(r.b || ''), 'eclipse: la sala a oscuras y su letrero (' + JSON.stringify(r) + ')');
  await p.screenshot({ path: OUT + 'eventos-eclipse.png' });
  r = await p.evaluate(() => { const { Game } = __babel, G = Game.G, g0 = G.gold; G.foes = []; G.queue = []; G.wave = 9; Game.roomCleared(); __babel.Equipo.tick(0.016); return G.gold - g0; });
  ok(r >= 30, 'pasado el eclipse, +30 de oro (' + r + ')');
  // 3 · festival
  await fightWith('festival'); await p.waitForTimeout(1500);
  r = await p.evaluate(() => { const G = __babel.Game.G; __babel.Equipo.tick(0.016); const g0 = G.gold; G.gold += 10; __babel.Equipo.tick(0.016); return G.gold - g0; });
  ok(r === 20, 'festival: el oro de la sala vale doble (+10 → ' + r + ')');
  await p.screenshot({ path: OUT + 'eventos-festival.png' });
  // 4 · tormenta: caen rayos con aviso y pegan
  await fightWith('tormenta'); await p.waitForTimeout(400);
  r = await p.evaluate(async () => { const { Game } = __babel, G = Game.G; G.queue = []; const h = G.heroes[0];
    G.foes = [{ kind: 'golem', x: h.x + 120, y: h.y, vx: 0, vy: 0, face: -1, anim: 'idle', at: 0, hp: 500, max: 500, state: 'idle', t: 0, hurt: 0, last: [-9, -9], alpha: 1, r: 14, tele: null, mark: 0, slow: 0 }];
    return 1; });
  await p.waitForTimeout(4500);
  r = await p.evaluate(() => { const G = __babel.Game.G; return { hp: G.foes[0] ? Math.round(G.foes[0].hp) : -1 }; });
  ok(r.hp >= 0 && r.hp < 500, 'tormenta: un rayo le pega a la criatura (' + JSON.stringify(r) + ')');
  await p.screenshot({ path: OUT + 'eventos-tormenta.png' });
  // 5 · el mercader ambulante: una pieza legendaria, una sola vez
  r = await p.evaluate(() => { const { Game } = __babel, G = Game.G; for (let s = 1; s < 300; s++) { const P = Game.floorPlan(3, s), node = P.seq.find(x => x.kind === 'ambulante'); if (node) { G.floor = P; Game.enterRoom(node.id); G.trans = null; __babel.Torre.showMap(0); return { seed: s, npc: G.room.npcs[0] && G.room.npcs[0].name }; } } return null; });
  ok(r && /Yusuf/.test(r.npc), 'el mercader ambulante en su sala (' + JSON.stringify(r) + ')');
  await p.waitForTimeout(600); await p.screenshot({ path: OUT + 'eventos-ambulante.png' });
  r = await p.evaluate(() => { const { Game } = __babel, G = Game.G; G.gold = 2000; const it = G.room.inter.find(x => x.o.k === 'rare'), h = G.heroes[0]; h.x = it.x; h.y = it.y; const before = JSON.stringify(G.eq[0]) + G.bag[0].length; Game.press('ataque', 0);
    const all = Object.values(G.eq[0]).concat(G.bag[0]); return { leg: all.some(x => x.rar === 3), gold: G.gold, again: it.label() }; });
  ok(r.leg && r.gold < 2000 && r.again === null, 'compra una pieza legendaria y ya no hay más (' + JSON.stringify(r) + ')');
  // 6 · la sala de reto en los Andes: tres oleadas contra el reloj; si se gana, piezas y el pichón de cóndor
  const reto = () => p.evaluate(() => { const { Game } = __babel, G = Game.G; for (let s = 1; s < 400; s++) { const P = Game.floorPlan(4, s), node = P.seq.find(x => x.kind === 'reto'); if (node) { __babel.Llamas.olvida(); __babel.Torre.RS.id = null; G.floor = P; Game.enterRoom(node.id); G.trans = null; __babel.Torre.showMap(0); return { seed: s, reto: G.reto }; } } return null; });
  r = await reto(); ok(r && r.reto && r.reto.on && r.reto.t === 50, 'la sala de reto arranca con 50 segundos (' + JSON.stringify(r) + ')');
  await p.waitForTimeout(2500); await p.screenshot({ path: OUT + 'eventos-reto.png' });
  r = await p.evaluate(() => { const { Game } = __babel, G = Game.G; const n0 = [0, 1].map(i => Object.keys(G.eq[i]).length + G.bag[i].length); G.foes = []; G.queue = []; G.wave = 3; Game.roomCleared();
    const n1 = [0, 1].map(i => Object.keys(G.eq[i]).length + G.bag[i].length); return { won: G.reto.won, won2: G.room.retoWon, more: n1[0] > n0[0] && n1[1] > n0[1], b: G.banner && G.banner.s }; });
  ok(r.won && r.won2 && r.more && /RETO SUPERADO/.test(r.b || ''), 'reto superado: una pieza para cada uno (' + JSON.stringify(r) + ')');
  r = await p.evaluate(() => { const { Game } = __babel, G = Game.G, sp = G.room.petSpot; if (!sp) return null; const h = G.heroes[0]; h.x = sp.x; h.y = sp.y + 8; const it = G.room.inter.find(x => x.o.k === 'pet'); const lab = it.label(); Game.press('ataque', 0); return { lab, pet: G.pet[0] }; });
  ok(r && r.lab === 'ACERCARSE' && r.pet === 'condor', 'en los Andes, el premio del reto es el pichón de cóndor (' + JSON.stringify(r) + ')');
  // 7 · el reto perdido: se acaba el tiempo
  await reto(); await p.waitForTimeout(300);
  r = await p.evaluate(() => { const { Game } = __babel, G = Game.G; G.reto.t = 0.05; __babel.Equipo.tick(0.1); return { on: G.reto.on, won: G.reto.won, cl: G.cleared, b: G.banner && G.banner.s, pet: !!(G.room.petSpot && G.room.inter.find(x => x.o.k === 'pet').label()) }; });
  ok(!r.on && !r.won && r.cl && /TIEMPO/.test(r.b || '') && !r.pet, 'si se acaba el tiempo: nada de premio (' + JSON.stringify(r) + ')');
  ok(!errs.length, errs.length ? 'errores: ' + errs.slice(0, 5).join(' | ') : 'sin errores');
  await b.close();
})();
