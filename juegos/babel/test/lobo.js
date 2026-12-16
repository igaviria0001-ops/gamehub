/* Prueba del Gran Lobo (jefe del Norte): la ventisca, espalda con espalda, el salto que muerde al que está solo,
   el aullido (lobos de las nieves), la huida a la cueva (y que la máquina lo siga), la carga y los carámbanos, y Gleipnir.
   Uso: node juegos/babel/build.js && node juegos/babel/test/lobo.js   (OUT=/tmp/ para guardar capturas) */
const { chromium } = require('./util');
const path = require('path');
const url = 'file://' + path.join(__dirname, 'index.html'), OUT = process.env.OUT || require('os').tmpdir() + '/';
const ok = (c, m) => { if (!c) { console.log('FALLA: ' + m); process.exitCode = 1; } else console.log('ok · ' + m); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/willReadFrequently/.test(m.text())) errs.push(m.text()); });
  const until = async (fn, ms = 8000) => { for (let i = 0; i < ms / 50 && !(await p.evaluate(fn)); i++) await p.waitForTimeout(50); return p.evaluate(fn); };
  await p.goto(url); await p.waitForFunction(() => window.__babel && __babel.Main.ready);
  await p.evaluate(() => { __babel.touch(true); __babel.Main.skip('guard', 'arch'); __babel.Game.setControl('ai', 'ai');
    const G = __babel.Game.G; G.floor = __babel.Game.floorPlan(5, 5); __babel.Game.enterRoom(G.floor.bossId); G.trans = null; });
  const st = await until(() => { const e = LoboJefe.boss(); return e && e.state === 'prowl' && e.storm > 0.5; });
  ok(st, 'el Gran Lobo entra, aúlla y se levanta la ventisca');
  await p.waitForTimeout(1500);
  const tog = await p.evaluate(() => { const [a, b] = __babel.Game.G.heroes; return Math.round(Math.hypot(a.x - b.x, a.y - b.y)); });
  ok(tog < 70, 'la máquina se pone espalda con espalda en la ventisca (distancia ' + tog + ')');
  await p.screenshot({ path: OUT + 'lobo-1-ventisca.png' });
  // salto sobre los dos juntos: rebota y queda aturdido
  const par = await p.evaluate(async () => { const G = __babel.Game.G, e = LoboJefe.boss(), [a, b] = G.heroes; __babel.Game.setControl('human', 'human'); a.x = 300; a.y = 330; b.x = 330; b.y = 332; e.x = 470; e.y = 300; e.tg = 0; e.state = 'stalk'; e.t = 0;
    for (let i = 0; i < 300 && e.state !== 'stun' && e.state !== 'bite' && e.state !== 'linger'; i++) { a.x = 300; a.y = 330; b.x = 330; b.y = 332; await new Promise(r => setTimeout(r, 16)); } return { st: e.state, hp: a.hp }; });
  ok(par.st === 'stun' && par.hp === 1, 'juntos, el salto rebota: el lobo queda aturdido (' + JSON.stringify(par) + ')');
  await until(() => LoboJefe.boss().state !== 'stun'); await p.evaluate(() => { __babel.hold = true; }); await p.waitForTimeout(80); await p.evaluate(() => { __babel.hold = false; });
  // salto sobre uno solo: muerde
  const solo = await p.evaluate(async () => { const G = __babel.Game.G, e = LoboJefe.boss(), [a, b] = G.heroes; a.hp = 1; a.inv = 0; b.x = 120; b.y = 200; a.x = 420; a.y = 340; e.x = 560; e.y = 300; e.tg = 0; e.state = 'stalk'; e.t = 0;
    for (let i = 0; i < 300 && a.hp === 1; i++) { a.x = 420; a.y = 340; b.x = 120; b.y = 200; await new Promise(r => setTimeout(r, 16)); } return { hp: +a.hp.toFixed(2), st: e.state }; });
  ok(solo.hp < 1, 'solo, el salto le pega (' + JSON.stringify(solo) + ')');
  // aullido: lobos de las nieves y la ventisca se cierra
  await p.evaluate(() => { const e = LoboJefe.boss(); __babel.Game.setControl('ai', 'ai'); e.state = 'prowl'; e.t = 0; e.howlT = 0; });
  const howl = await until(() => __babel.Game.G.foes.some(f => f.kind === 'lobo') || __babel.Game.G.queue.includes('lobo'));
  ok(howl, 'al aullar salen lobos de las nieves');
  // herido: huye a la cueva; la máquina lo sigue y entran
  await p.evaluate(() => { const e = LoboJefe.boss(); e.hp = e.max * 0.45; e.state = 'linger'; e.inert = false; e.t = 0; });
  await until(() => LoboJefe.boss().state === 'flee', 4000); await p.waitForTimeout(700); await p.screenshot({ path: OUT + 'lobo-2-huye.png' });
  const cave = await until(() => __babel.Game.G.room.inCave, 20000);
  ok(cave, 'herido huye a su cueva, deja huellas, y la máquina lo sigue adentro');
  await p.waitForTimeout(2500); await p.screenshot({ path: OUT + 'lobo-3-cueva.png' });
  // la carga contra la pared y los carámbanos
  const ch = await p.evaluate(async () => { const G = __babel.Game.G, e = LoboJefe.boss(), [a, b] = G.heroes; __babel.Game.setControl('human', 'human'); for (const h of G.heroes) { h.down = false; h.hp = 1; h.inv = 99; } a.x = 200; a.y = 300; b.x = 470; b.y = 200; e.x = 500; e.y = 300; e.state = 'circle'; e.t = 0; e.prT = 0; G.hazards = []; e.hp = Math.max(e.hp, e.max * 0.4);
    const orig = Math.random; let k = 0; Math.random = () => (k++ < 3 ? 0.1 : orig()); let seen = false;
    for (let i = 0; i < 900 && !(seen && e.state === 'stun'); i++) { if (!seen && ['stalk', 'howl', 'bite', 'leap'].includes(e.state)) { e.state = 'circle'; e.t = 0; e.prT = 0; G.hazards = []; } await new Promise(r => setTimeout(r, 16)); if (e.state === 'chargeW' || e.state === 'charge') seen = true; } Math.random = orig;
    return { seen, st: e.state, ice: G.hazards.some(z => z.k === 'lice') }; });
  ok(ch.seen && ch.st === 'stun' && ch.ice, 'en la cueva carga, se estrella contra la pared y caen carámbanos (' + JSON.stringify(ch) + ')');
  await p.waitForTimeout(500); await p.evaluate(() => { __babel.hold = true; }); await p.waitForTimeout(80); await p.screenshot({ path: OUT + 'lobo-4-carambanos.png' }); await p.evaluate(() => { __babel.hold = false; });
  // Gleipnir: vencido, lo vuelve a atar; piezas de su juego
  await p.evaluate(() => { const G = __babel.Game.G, e = LoboJefe.boss(); __babel.Game.setControl('ai', 'ai'); e.state = 'stun'; e.t = 0; e.inert = false; e.hp = 1; __babel.Game.damage(e, 60, G.heroes[0], 0, { noCrit: true }); });
  await p.waitForTimeout(900); await p.screenshot({ path: OUT + 'lobo-5-gleipnir.png' });
  const end = await until(() => __babel.Game.G.cleared, 12000);
  const set = await p.evaluate(() => JSON.stringify([__babel.Game.G.eq, __babel.Game.G.bag]).includes('"lobo"'));
  ok(end && set, 'Gleipnir lo vuelve a atar: sala despejada y piezas del Gran Lobo');
  // PC
  const pc = await b.newPage({ viewport: { width: 1280, height: 720 } }); pc.on('pageerror', e => errs.push(e.message));
  await pc.goto(url); await pc.waitForFunction(() => window.__babel && __babel.Main.ready);
  await pc.evaluate(() => { __babel.Main.skip('dancer', 'alch'); __babel.Game.setControl('ai', 'ai'); const G = __babel.Game.G; G.floor = __babel.Game.floorPlan(5, 9); __babel.Game.enterRoom(G.floor.bossId); G.trans = null; });
  await pc.waitForTimeout(6500); await pc.screenshot({ path: OUT + 'lobo-6-pc.png' });
  ok(!errs.length, errs.length ? 'errores: ' + errs.join(' | ') : 'sin errores');
  await b.close();
})();
