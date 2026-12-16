/* Prueba de LA VIAJERA DE LAS MIL PUERTAS (pedido de Ignacio: la suerte, ocasional): aparece en dos pisos por partida,
   ofrece una decisión (cofre maldito, trato o rueda), hay que tocar dos veces, y cada salida hace lo que dice.
   Uso: node juegos/babel/build.js && node juegos/babel/test/viajera.js   (OUT=/tmp/ para las capturas) */
const { chromium } = require('./util');
const path = require('path');
const url = 'file://' + path.join(__dirname, 'index.html'), OUT = process.env.OUT || require('os').tmpdir() + '/';
const ok = (c, m) => { if (!c) { console.log('FALLA: ' + m); process.exitCode = 1; } else console.log('ok · ' + m); };
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true })).newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/willReadFrequently/.test(m.text())) errs.push(m.text()); });
  await p.goto(url); await p.waitForFunction(() => window.__babel && __babel.Main.ready);
  await p.evaluate(() => { __babel.touch(true); __babel.Main.skip('guard', 'arch'); __babel.Game.setControl('human', 'ai'); });
  // 1 · en qué pisos aparece: dos por partida, uno del 2 o 3 y otro del 4 al 6, nunca en el 1 ni en la Cima
  const where = await p.evaluate(() => { const out = []; for (const seed of [11, 222, 3333, 44444, 98765]) { const fl = []; for (let n = 1; n <= 7; n++) { const P = __babel.Game.floorPlan(n, seed); if (P.seq.some(x => x.kind === 'fortuna')) fl.push(n); } out.push(fl.join('')); } return out; });
  ok(where.every(s => s.length === 2 && /^[23][456]$/.test(s)), 'la Viajera sale en dos pisos por partida (' + where.join(' · ') + ')');
  // entrar a la sala de la Viajera con una oferta dada
  const enter = offer => p.evaluate(offer => { const { Game } = __babel, G = Game.G; for (let n = 2; n <= 6; n++) { const P = Game.floorPlan(n, 11); const node = P.seq.find(x => x.kind === 'fortuna'); if (node) { node.offer = offer; __babel.Llamas.olvida(); __babel.Torre.RS.id = null; G.floor = P; G.gold = 100; G.parts = 0;
        G.heroes.forEach(h => { h.hp = 1; h.down = false; }); Game.enterRoom(node.id); G.trans = null; const it = G.room.inter.find(x => x.o.k === 'fortuna'); const h = G.heroes[0]; h.x = it.x; h.y = it.y; return { n, id: node.id, label: it.label() }; } } return null; }, offer);
  const press = () => p.evaluate(() => { const G = __babel.Game.G, it = G.room.inter.find(x => x.o.k === 'fortuna'), h = G.heroes[0]; h.x = it.x; h.y = it.y; __babel.Game.press('ataque', 0); return it.label(); });
  const items = () => p.evaluate(() => { const G = __babel.Game.G; return [0, 1].reduce((s, i) => s + Object.keys(G.eq[i] || {}).length + (G.bag[i] || []).length + (G.baul && G.baul[i] ? G.baul[i].length : 0), 0); });
  // 2 · el cofre maldito, con suerte
  let e = await enter('cofre'); ok(e && /COFRE MALDITO/.test(e.label), 'la sala tiene a la Viajera y su cofre (' + (e && e.label) + ')');
  await p.waitForTimeout(700); await p.screenshot({ path: OUT + 'viajera-cofre.png' });
  let n0 = await items(); let l1 = await press(); ok(/SEGURO/.test(l1), 'la primera vez ella explica y pregunta (' + l1 + ')');
  await p.evaluate(() => { window.__mr = Math.random; Math.random = () => 0.2; }); await press(); await p.evaluate(() => { Math.random = window.__mr; }); await p.waitForTimeout(600);
  let r = await p.evaluate(() => ({ b: __babel.Game.G.banner && __babel.Game.G.banner.s, cl: __babel.Game.G.cleared })); ok(r.b === '¡TESORO!' && (await items()) === n0 + 1, 'con suerte: ¡tesoro! y una pieza (' + JSON.stringify(r) + ')');
  // 3 · el cofre maldito, sin suerte: la maldición (puertas cerradas y criaturas)
  e = await enter('cofre'); await press(); await p.evaluate(() => { window.__mr = Math.random; Math.random = () => 0.9; }); await press(); await p.evaluate(() => { Math.random = window.__mr; }); await p.waitForTimeout(1600);
  r = await p.evaluate(() => { const G = __babel.Game.G; return { b: G.banner && G.banner.s, cl: G.cleared, waves: G.roomWaves ? G.roomWaves.length : 0, doors: G.room.doors.filter(d => d.open).length, foes: G.foes.length + G.queue.length, rew: G.reward }; });
  ok(!r.cl && r.waves >= 1 && r.doors === 0 && r.foes > 0 && r.rew === 'equipo', 'sin suerte: ¡maldición! se cierran las puertas y salen criaturas (y si sobreviven, una pieza) (' + JSON.stringify(r) + ')');
  await p.screenshot({ path: OUT + 'viajera-maldicion.png' });
  // 4 · el trato: media vida de los dos y una pieza a cada uno
  e = await enter('trato'); await p.waitForTimeout(500); await p.screenshot({ path: OUT + 'viajera-trato.png' }); n0 = await items();
  await press(); await press(); await p.waitForTimeout(1600);
  r = await p.evaluate(() => ({ hp: __babel.Game.G.heroes.map(h => +h.hp.toFixed(2)) })); ok(r.hp.every(v => v <= 0.5) && (await items()) === n0 + 2, 'el trato: media vida de los dos y una pieza a cada uno (' + JSON.stringify(r) + ')');
  // 5 · la rueda: gira y cae; con «oro ×2» el oro se duplica
  e = await enter('rueda'); await p.waitForTimeout(400);
  await press(); await p.evaluate(() => { window.__mr = Math.random; Math.random = () => 0.01; }); await press(); await p.evaluate(() => { Math.random = window.__mr; }); await p.waitForTimeout(1500);
  await p.screenshot({ path: OUT + 'viajera-rueda.png' }); await p.waitForTimeout(2600);
  r = await p.evaluate(() => ({ g: __babel.Game.G.gold, b: __babel.Game.G.banner && __babel.Game.G.banner.s })); ok(r.g >= 200 && r.b === 'ORO ×2', 'la rueda gira y cae en «oro ×2»: el oro se duplica (' + JSON.stringify(r) + ')');
  // 6 · siempre se puede no aceptar: si no se vuelve a tocar, el «¿seguro?» se apaga solo
  e = await enter('trato'); await press(); await p.waitForTimeout(4600); const lab = await p.evaluate(() => __babel.Game.G.room.inter.find(x => x.o.k === 'fortuna').label());
  ok(/ACEPTAR EL TRATO/.test(lab), 'si no se confirma, se puede seguir sin aceptar (' + lab + ')');
  ok(!errs.length, errs.length ? 'errores: ' + errs.slice(0, 3).join(' | ') : 'sin errores');
  await b.close();
})();
