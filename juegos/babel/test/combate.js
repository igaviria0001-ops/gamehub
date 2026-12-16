// Prueba de combate: el jugador mueve y ataca; revisa que haya daño, caídas, oleadas y que no haya errores
const { chromium } = require('./util'), path = require('path');
(async () => {
  const b = await chromium.launch(), errs = [];
  const p = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')));
  await p.goto('file://' + path.join(__dirname, 'index.html')); await p.waitForTimeout(1200);
  await p.evaluate(() => { __babel.touch(true); __babel.Main.skip('guard'); __babel.Game.enterRoom(1); });
  // mover y atacar como jugador durante 12 s
  for (let i = 0; i < 60; i++) {
    await p.evaluate(i => { const G = __babel.Game.G, h = G.heroes[0], e = G.foes.find(f => f.state !== 'die'); const P = __babel.Game.Input.p[0];
      if (e) { const dx = e.x - h.x - Math.sign(e.x - h.x) * 30, dy = e.y - h.y, l = Math.hypot(dx, dy) || 1; P.mx = dx / l; P.my = dy / l; }
      __babel.Game.press(i % 23 === 22 ? 'especial' : i % 11 === 10 ? 'esquive' : 'ataque', 0); }, i);
    await p.waitForTimeout(200);
  }
  const r = await p.evaluate(() => { const G = __babel.Game.G; return { kills: G.kills, wave: G.wave, gold: G.gold, parts: G.parts, hp: G.heroes.map(h => +h.hp.toFixed(2)), lazo: Math.round(G.lazo), ctrl: G.ctrl }; });
  console.log(JSON.stringify(r));
  // caer y levantar
  await p.evaluate(() => { const G = __babel.Game.G; G.heroes[0].inv = 0; G.heroes[0].hp = 0.05; __babel.Game.hurtHero(G.heroes[0], 2, G.heroes[1]); });
  const d0 = await p.evaluate(() => __babel.Game.G.heroes[0].down);
  let sube = false; for (let i = 0; i < 40 && !sube; i++) { await p.waitForTimeout(300); sube = await p.evaluate(() => !__babel.Game.G.heroes[0].down); } // (quieto entre criaturas puede volver a caer: basta con que lo levante)
  const r2 = await p.evaluate(() => { const G = __babel.Game.G; return { down: G.heroes.map(h => h.down), revive: +G.heroes[0].revive.toFixed(2) }; });
  console.log('cayó:', d0, '· lo levantó:', sube, '· después', JSON.stringify(r2));
  // cada oficio como jugador: atacar, especial, pareja, rodar
  const res = {};
  for (const k of ['arch', 'alch', 'dancer']) {
    await p.reload(); await p.waitForTimeout(1200);
    await p.evaluate(k => { __babel.touch(true); __babel.Main.skip(k, 'guard', true); __babel.Game.enterRoom(1); }, k);
    await p.waitForTimeout(2500);
    for (let i = 0; i < 30; i++) { await p.evaluate(i => { const G = __babel.Game.G, h = G.heroes[0], e = G.foes.find(f => f.state !== 'die'); const P = __babel.Game.Input.p[0];
        if (e) { const want = h.kind === 'dancer' ? 24 : 90, dx = e.x - h.x - Math.sign(e.x - h.x) * want, dy = e.y - h.y, l = Math.hypot(dx, dy) || 1; P.mx = dx / l; P.my = dy / l; }
        if (i === 5) h.sp = 0; __babel.Game.press(i === 5 ? 'especial' : i === 12 ? 'pareja' : i % 9 === 8 ? 'esquive' : 'ataque', 0);
        if (i % 3 === 0) __babel.Game.press('ataque', 1); }, i); await p.waitForTimeout(220); }
    res[k] = await p.evaluate(() => { const G = __babel.Game.G; return { kills: G.kills, sp: G.heroes[0].sp > 0, anim: G.heroes[0].anim, shots: G.shots.length, pools: G.pools.length, caul: G.cauldrons.length }; });
  }
  console.log('oficios', JSON.stringify(res));
  console.log(errs.join('\n') || 'sin errores'); await b.close();
  if (errs.length || r.kills < 2 || !d0 || !sube || Object.values(res).some(v => v.kills < 1)) process.exit(1);
})();
