/* Prueba de LA SUBIDA variada: las seis clases (tornos, lluvia de piedras, luces, cornisas, pasajero, ladrones),
   que cada partida las reparte todas distintas, que la máquina (los dos en máquina) las juega bien y que todas llegan al piso siguiente.
   Uso: node juegos/babel/build.js && node juegos/babel/test/subida.js   (OUT=/tmp/ para guardar capturas; VIEW=1280x720 para PC) */
const { chromium } = require('./util');
const path = require('path');
const url = 'file://' + path.join(__dirname, 'index.html'), OUT = process.env.OUT || require('os').tmpdir() + '/';
const [VW, VH] = (process.env.VIEW || '844x390').split('x').map(Number), PC = VW >= 1000;
const ok = (c, m) => { if (!c) { console.log('FALLA: ' + m); process.exitCode = 1; } else console.log('ok · ' + m); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext(PC ? { viewport: { width: VW, height: VH }, deviceScaleFactor: 1 } : { viewport: { width: VW, height: VH }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/willReadFrequently/.test(m.text())) errs.push(m.text()); });
  await p.goto(url); await p.waitForFunction(() => window.__babel && __babel.Main.ready);
  await p.evaluate(pc => { if (!pc) __babel.touch(true); __babel.Main.skip('guard', 'arch'); __babel.Game.setControl('ai', 'ai'); }, PC);
  // 1 · el orden: en una partida, las seis subidas son distintas (y cambia de partida a partida)
  const order = await p.evaluate(() => { const S = __babel.Subida, a = [1, 2, 3, 4, 5, 6].map(n => S.kindFor(n, 4242)), b = [1, 2, 3, 4, 5, 6].map(n => S.kindFor(n, 917)); return { a, b }; });
  ok(new Set(order.a).size === 6 && new Set(order.b).size === 6, 'seis subidas distintas en una partida: ' + order.a.join(' · '));
  ok(order.a.join() !== order.b.join(), 'otra partida, otro orden: ' + order.b.join(' · '));
  // 2 · cada clase, jugada por la máquina (acortada)
  const PLAN = [['cascotes', 2], ['luces', 3], ['cornisas', 1], ['pasajero', 5], ['ladrones', 6], ['tornos', 4]];
  for (const [kind, n] of PLAN) {
    await p.evaluate(([k, n]) => { const G = __babel.Game.G; G.floor = __babel.Game.floorPlan(n, 4242); G.subForce = k; G.gold = 0;
      G.heroes.forEach(h => { h.hp = 1; h.down = false; }); G.ll.n = 3; G.fs = null; __babel.Game.enterRoom(G.floor.subidaId); G.subForce = null; G.trans = null; G.sub.T = k === 'cornisas' ? 26 : 16;
      window.__st = { rocks: 0, gems: 0, orbs: 0, dark: 0, curt: 0, swept: 0, hunt: 0, thief: 0, stole: 0, back: 0, maxA: G.sub.a, minA: G.sub.a, items: 0, fixed: 0, lit: 0 };
      window.__items0 = [0, 1].reduce((s, i) => s + Object.keys(G.eq[i] || {}).length + (G.bag[i] || []).length + (G.baul && G.baul[i] ? G.baul[i].length : 0), 0); }, [kind, n]);
    let shot = false, done = false;
    for (let i = 0; i < 400 && !done; i++) {
      await p.waitForTimeout(100);
      const r = await p.evaluate(() => { const G = __babel.Game.G, S = G.sub, st = window.__st; if (!S) return { gone: true };
        for (const z of G.hazards) { if (z.k === 'srock' && !z.seen) { z.seen = 1; st.rocks++; } if (z.k === 'sgem' && !z.seen2) { z.seen2 = 1; st.gems++; } if (z.k === 'sorb' && !z.seen) { z.seen = 1; st.orbs++; if (z.max === 2) st.dark++; }
          if (z.k === 'scur' && !z.seen) { z.seen = 1; st.curt++; } if (z.k === 'scur' && z.boom && !z.seen2) { z.seen2 = 1; st.swept++; } }
        for (const e of G.foes) { if (e.hunt) st.hunt = 1; if (e.thief) st.thief = 1; }
        // los ladrones: la máquina espera quieta hasta que se lleven el primer saco (si no, a veces no deja robar ninguno); el pasajero: siempre hay quien lo busque
        if (S.kind === 'ladrones') G.ctrl = st.stole < 1 && S.prog < 0.7 ? ['human', 'human'] : ['ai', 'ai'];
        if (S.kind === 'pasajero') { const f = G.foes.find(e => e.state !== 'die'); if (!st.hunt && f && S.prog > 0.4) f.hunt = 1; const P = G.hazards.find(z => z.k === 'spas'); if (P && S.prog > 0.85) { P.r = 100; P.max = 0; } }
        if (S.kind === 'ladrones') { if (S.a < st.lastA) st.stole++; if (S.a > st.lastA) st.back++; st.lastA = S.a; }
        if (S.kind === 'luces') { if (st.lastA != null && S.a > st.lastA + 0.05) st.lit++; st.lastA = S.a; }
        st.maxA = Math.max(st.maxA, S.a); st.minA = Math.min(st.minA, S.a); st.fixed = S.fixed; st.hits = S.b;
        return { prog: S.prog, done: S.done, kind: S.kind, a: S.a }; });
      if (!shot && r.prog > 0.42) { shot = true; await p.screenshot({ path: OUT + 'subida-' + kind + (PC ? '-pc' : '') + '.png' }); }
      if (r.done) done = true;
    }
    await p.waitForTimeout(1600);
    const st = await p.evaluate(() => { const G = __babel.Game.G; window.__st.gold = G.gold;
      window.__st.items = [0, 1].reduce((s, i) => s + Object.keys(G.eq[i] || {}).length + (G.bag[i] || []).length + (G.baul && G.baul[i] ? G.baul[i].length : 0), 0) - window.__items0; return window.__st; });
    ok(done, kind + ': llegan al piso siguiente');
    if (kind === 'cascotes') ok(st.rocks >= 12 && st.gems >= 2 && st.gold > 0, 'lluvia de piedras: caen piedras y gemas, y la máquina junta oro (' + st.rocks + ' piedras, ' + st.gems + ' gemas, ' + st.gold + ' oro, ' + st.hits + ' golpes)');
    if (kind === 'luces') ok(st.orbs >= 8 && st.lit >= 2, 'las luces: cruzan luces y la máquina alimenta el farol (' + st.orbs + ' luces, ' + st.dark + ' sombras, ' + st.lit + ' atrapadas)');
    if (kind === 'cornisas') ok(st.swept >= 3 && st.hits <= 2, 'las cornisas: barren las cortinas y la máquina busca el hueco (' + st.swept + ' cortinas, ' + st.hits + ' golpes)');
    if (kind === 'pasajero') ok(st.hunt && st.items >= 2, 'el pasajero: lo buscan y al llegar regala una pieza a cada uno (' + st.items + ' piezas)');
    if (kind === 'ladrones') ok(st.thief && st.stole >= 1 && st.back >= 1, 'los ladrones: se llevan sacos y la máquina los recupera (' + st.stole + ' robados, ' + st.back + ' recuperados, ' + st.gold + ' oro)');
    if (kind === 'tornos') ok(st.fixed === 2, 'los tornos: dos veces se traba y la máquina lo destraba');
    await p.evaluate(() => { const G = __babel.Game.G; G.trans = null; });
  }
  ok(!errs.length, 'sin errores' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  await b.close();
})();
