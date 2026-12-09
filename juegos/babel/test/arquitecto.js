/* Prueba del Arquitecto (jefe final, la Cima): el escudo de los cuatro pilares, uno distrae y el otro rompe pilares
   (la máquina también), el golpe de la vara, los muros que levanta y derriba, las tres fases con los ecos de los jefes
   de abajo y el final (la piedra angular).
   Uso: node juegos/babel/build.js && node juegos/babel/test/arquitecto.js   (OUT=/tmp/ para guardar capturas) */
const { chromium } = require('playwright');
const path = require('path');
const url = 'file://' + path.join(__dirname, 'index.html'), OUT = process.env.OUT || require('os').tmpdir() + '/';
const ok = (c, m) => { if (!c) { console.log('FALLA: ' + m); process.exitCode = 1; } else console.log('ok · ' + m); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/willReadFrequently/.test(m.text())) errs.push(m.text()); });
  const until = async (fn, ms = 8000) => { for (let i = 0; i < ms / 50 && !(await p.evaluate(fn)); i++) await p.waitForTimeout(50); return p.evaluate(fn); };
  const freeze = async name => { await p.evaluate(() => { __babel.hold = true; }); await p.waitForTimeout(90); await p.screenshot({ path: OUT + name }); await p.evaluate(() => { __babel.hold = false; }); };
  await p.goto(url); await p.waitForFunction(() => window.__babel && __babel.Main.ready);
  await p.evaluate(() => { __babel.touch(true); __babel.Main.skip('guard', 'arch'); __babel.Game.setControl('ai', 'ai');
    const G = __babel.Game.G; G.floor = __babel.Game.floorPlan(7, 5); __babel.Game.enterRoom(G.floor.bossId); G.trans = null; });
  ok(await until(() => { const e = ArqJefe.boss(); return e && e.state === 'walk' && ArqJefe.dbg.pils().length === 4; }), 'el Arquitecto se levanta con su escudo y cuatro pilares');
  const sh = await p.evaluate(() => { const G = __babel.Game.G, e = ArqJefe.boss(), hp = e.hp; G.heroes[0].x = e.x + 30; G.heroes[0].y = e.y; __babel.Game.damage(e, 80, G.heroes[0], 0); return hp === e.hp; });
  ok(sh, 'con el escudo arriba no se le puede pegar');
  // la máquina se reparte: uno distrae, el otro rompe pilares
  await p.waitForTimeout(4000);
  const roles = await p.evaluate(() => { const G = __babel.Game.G, e = ArqJefe.boss(), P = ArqJefe.dbg.pils(); return G.heroes.map(h => ({ boss: Math.round(Math.hypot(h.x - e.x, h.y - e.y)), pil: Math.round(Math.min(...P.map(q => Math.hypot(h.x - q.x, h.y - q.y)))) })); });
  ok(roles.some(r => r.boss < 140) && roles.some(r => r.pil < 60), 'la máquina se reparte: uno lo distrae y el otro rompe pilares (' + JSON.stringify(roles) + ')');
  await freeze('arq-1-escudo.png');
  // muros: se levantan (sólidos) y caen
  await p.evaluate(() => { __babel.Game.setControl('human', 'human'); ArqJefe.dbg.walls(); });
  ok(await until(() => __babel.Game.G.room.solids.some(s => s.qwall)), 'levanta muros de ladrillo (no se pueden atravesar)');
  await p.waitForTimeout(300); await freeze('arq-2-muros.png');
  ok(await until(() => __babel.Game.G.hazards.some(z => z.k === 'qwall' && z.max === 3), 9000), 'y después los derriba (aviso en franja)');
  // sin pilares: sin escudo, de rodillas; a 2/3 vuelve a levantarlos (fase 2)
  await p.evaluate(() => ArqJefe.dbg.breakAll());
  ok(await p.evaluate(() => { const e = ArqJefe.boss(); return !e.shield && e.state === 'stun'; }), 'rotos los pilares, cae el escudo y queda de rodillas');
  await freeze('arq-3-sin-escudo.png');
  await p.evaluate(() => { const G = __babel.Game.G, e = ArqJefe.boss(); __babel.Game.damage(e, e.max * 0.4, G.heroes[0], 0, { noCrit: true }); });
  ok(await until(() => { const e = ArqJefe.boss(); return e.phase === 2 && e.shield && ArqJefe.dbg.pils().filter(q => !q.inert).length === 4; }), 'a dos tercios vuelve a levantar los pilares: fase 2');
  await p.evaluate(() => ArqJefe.dbg.echo(2)); ok(await until(() => __babel.Game.G.hazards.some(z => z.k === 'qecho')), 'fase 2: trae ecos de los jefes de abajo');
  await until(() => __babel.Game.G.hazards.some(z => z.k === 'qecho' && z.t > z.T - 0.1)); await freeze('arq-4-eco.png');
  // fase 3 y el final
  await p.evaluate(() => { const G = __babel.Game.G, e = ArqJefe.boss(); ArqJefe.dbg.breakAll(); __babel.Game.damage(e, e.max * 0.5, G.heroes[0], 0, { noCrit: true }); });
  ok(await until(() => ArqJefe.boss().phase === 3), 'a un tercio: fase 3');
  await p.evaluate(() => ArqJefe.dbg.echo(4)); await until(() => __babel.Game.G.hazards.some(z => z.k === 'qecho' && z.t > z.T - 0.1)); await freeze('arq-5-eco3.png');
  await p.evaluate(() => { const G = __babel.Game.G, e = ArqJefe.boss(); ArqJefe.dbg.breakAll(); e.state = 'stun'; e.t = 0; e.hp = 1; __babel.Game.damage(e, 99, G.heroes[0], 0, { noCrit: true }); });
  await p.waitForTimeout(800); await freeze('arq-6-cae.png');
  const end = await until(() => __babel.Game.G.cleared, 12000), fin = await p.evaluate(() => ({ piedra: !!__babel.Game.G.piedraAngular, set: JSON.stringify([__babel.Game.G.eq, __babel.Game.G.bag]).includes('"arquitecto"') }));
  ok(end && fin.piedra && fin.set, 'el Arquitecto cae: la piedra angular y piezas de su juego (' + JSON.stringify(fin) + ')');
  const pc = await b.newPage({ viewport: { width: 1280, height: 720 } }); pc.on('pageerror', e => errs.push(e.message));
  await pc.goto(url); await pc.waitForFunction(() => window.__babel && __babel.Main.ready);
  await pc.evaluate(() => { __babel.Main.skip('dancer', 'alch'); __babel.Game.setControl('ai', 'ai'); const G = __babel.Game.G; G.floor = __babel.Game.floorPlan(7, 9); __babel.Game.enterRoom(G.floor.bossId); G.trans = null; });
  await pc.waitForTimeout(7000); await pc.screenshot({ path: OUT + 'arq-7-pc.png' });
  ok(!errs.length, errs.length ? 'errores: ' + errs.join(' | ') : 'sin errores');
  await b.close();
})();
