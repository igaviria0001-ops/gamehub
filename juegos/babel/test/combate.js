// Prueba de combate: el jugador mueve y ataca; revisa que haya daño, caídas, oleadas y que no haya errores
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const b = await chromium.launch(), errs = [];
  const p = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')));
  await p.goto('file://' + path.join(__dirname, 'index.html')); await p.waitForTimeout(1200);
  await p.evaluate(() => { __babel.touch(true); __babel.Main.skip(0); });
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
  await p.evaluate(() => { const G = __babel.Game.G; G.heroes[0].inv = 0; __babel.Game.hurtHero(G.heroes[0], 2, G.heroes[1]); });
  const d0 = await p.evaluate(() => __babel.Game.G.heroes[0].down);
  await p.waitForTimeout(7000);
  const r2 = await p.evaluate(() => { const G = __babel.Game.G; return { down: G.heroes.map(h => h.down), revive: +G.heroes[0].revive.toFixed(2) }; });
  console.log('cayó:', d0, '· después', JSON.stringify(r2));
  // la Arquera como jugadora: disparo y tormenta
  await p.reload(); await p.waitForTimeout(1200);
  await p.evaluate(() => { __babel.touch(true); __babel.Main.skip(1); });
  await p.waitForTimeout(3000);
  let arrows = 0;
  for (let i = 0; i < 10; i++) { arrows += await p.evaluate(() => { __babel.Game.press('ataque', 1); return __babel.Game.G.arrows.length; }); await p.waitForTimeout(450); }
  const tor = await p.evaluate(() => { __babel.Game.G.heroes[1].sp = 0; __babel.Game.press('especial', 1); return __babel.Game.G.heroes[1].sp > 0; });
  console.log('arquera: flechas vistas', arrows, '· tormenta', tor, '· control', JSON.stringify(await p.evaluate(() => __babel.Game.G.ctrl)));
  console.log(errs.join('\n') || 'sin errores'); await b.close();
  if (errs.length || r.kills < 2 || !d0 || r2.down[0]) process.exit(1);
})();
