/* Prueba de la Simurgh (jefe de Persia): vuela alta (no se le pega), los espejos que se giran con PAREJA y la
   encandilan hasta que cae, la máquina gira un espejo, plumas de fuego y picada con aviso, el ventarrón que suelta
   los espejos, la furia y el final (se inclina y da su pluma).
   Uso: node juegos/babel/build.js && node juegos/babel/test/simurgh.js   (OUT=/tmp/ para guardar capturas) */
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
  await p.evaluate(() => { __babel.touch(true); __babel.Main.skip('guard', 'arch'); __babel.Game.setControl('human', 'human');
    const G = __babel.Game.G; G.floor = __babel.Game.floorPlan(6, 5); __babel.Game.enterRoom(G.floor.bossId); G.trans = null; });
  ok(await until(() => { const e = SimurghJefe.boss(); return e && e.state === 'fly'; }), 'la Simurgh baja del cielo y vuela sobre el jardín');
  const st = await p.evaluate(() => { const G = __babel.Game.G, e = SimurghJefe.boss(); const hp = e.hp; G.heroes[0].x = e.x; G.heroes[0].y = e.y; __babel.Game.damage(e, 50, G.heroes[0], 0); return { hp0: hp, hp1: e.hp, mirrors: SimurghJefe.dbg.mirs().length }; });
  ok(st.hp0 === st.hp1 && st.mirrors === 4, 'en el aire no se le puede pegar; hay cuatro espejos (' + JSON.stringify(st) + ')');
  // PAREJA junto a un espejo: lo sostiene; el rayo la encandila y cae
  const mir = await p.evaluate(async () => { const G = __babel.Game.G, e = SimurghJefe.boss(), a = G.heroes[0], M = SimurghJefe.dbg.mirs()[1], s = SimurghJefe.dbg.holdSpot(M); e.cd = 99; e.gustT = 99;
    a.x = s.x; a.y = s.y; __babel.Game.press('pareja', 0); await new Promise(r => setTimeout(r, 100)); const held = M.vy;
    for (let i = 0; i < 900 && e.state !== 'down'; i++) { e.x = M.x - 40; e.y = M.y + 60; e.ang = 0; await new Promise(r => setTimeout(r, 16)); if (i === 60) { __babel.hold = true; await new Promise(r => setTimeout(r, 60)); window.__shot = true; } if (window.__shot && i === 61) __babel.hold = false; }
    return { held, st: e.state }; });
  ok(mir.held === 1 && mir.st === 'down', 'PAREJA en un espejo: el rayo la encandila y cae (' + JSON.stringify(mir) + ')');
  await freeze('simurgh-2-caida.png');
  const hit = await p.evaluate(() => { const G = __babel.Game.G, e = SimurghJefe.boss(), hp = e.hp; __babel.Game.damage(e, 40, G.heroes[1], 0); return e.hp < hp; });
  ok(hit, 'en el suelo sí se le pega');
  // la máquina gira un espejo cuando nadie lo hace
  await p.evaluate(() => { const G = __babel.Game.G, e = SimurghJefe.boss(); __babel.Game.press('pareja', 0); e.state = 'fly'; e.t = 0; e.blind = 0; e.cd = 99; e.gustT = 99; __babel.Game.setControl('human', 'ai'); const a = G.heroes[0]; a.x = 330; a.y = 380; });
  ok(await until(() => SimurghJefe.dbg.mirs().some(m => m.vy === 2), 10000), 'si nadie lo hace, la máquina gira un espejo');
  await p.waitForTimeout(600); await freeze('simurgh-3-rayo.png');
  // el ventarrón suelta los espejos
  const gu = await p.evaluate(async () => { const G = __babel.Game.G, e = SimurghJefe.boss(), b2 = G.heroes[1]; e.x = b2.x + 40; e.y = b2.y; e.state = 'fly'; e.gustT = 0; e.t = 0;
    for (let i = 0; i < 300 && e.state !== 'gustW'; i++) await new Promise(r => setTimeout(r, 16)); for (let i = 0; i < 200 && b2.mirror != null; i++) await new Promise(r => setTimeout(r, 16)); return b2.mirror == null; });
  ok(gu, 'el ventarrón suelta el espejo de quien está cerca');
  // plumas de fuego y picada (con aviso)
  await p.evaluate(() => { const e = SimurghJefe.boss(); __babel.Game.setControl('human', 'human'); e.state = 'plume'; e.t = 0; e.thrown = false; });
  ok(await until(() => __babel.Game.G.hazards.some(z => z.k === 'splume')), 'llueven plumas de fuego con aviso redondo');
  await until(() => __babel.Game.G.hazards.some(z => z.k === 'splume' && z.t > z.T - 0.2)); await freeze('simurgh-4-plumas.png');
  // furia y final
  await p.evaluate(() => { const e = SimurghJefe.boss(); e.hp = e.max * 0.45; e.state = 'fly'; e.t = 0; });
  ok(await until(() => SimurghJefe.boss().phase === 2), 'a mitad de vida, arde (furia)');
  await p.waitForTimeout(1200); await freeze('simurgh-5-furia.png');
  await p.evaluate(() => { const G = __babel.Game.G, e = SimurghJefe.boss(); e.state = 'down'; e.t = 0; e.inert = false; e.z = 0; e.hp = 1; __babel.Game.damage(e, 60, G.heroes[0], 0, { noCrit: true }); });
  await p.waitForTimeout(1500); await freeze('simurgh-6-pluma.png');
  const end = await until(() => __babel.Game.G.cleared, 12000), set = await p.evaluate(() => JSON.stringify([__babel.Game.G.eq, __babel.Game.G.bag]).includes('"simurgh"'));
  ok(end && set, 'se inclina y da su pluma: sala despejada y piezas de la Simurgh');
  const pc = await b.newPage({ viewport: { width: 1280, height: 720 } }); pc.on('pageerror', e => errs.push(e.message));
  await pc.goto(url); await pc.waitForFunction(() => window.__babel && __babel.Main.ready);
  await pc.evaluate(() => { __babel.Main.skip('dancer', 'alch'); __babel.Game.setControl('ai', 'ai'); const G = __babel.Game.G; G.floor = __babel.Game.floorPlan(6, 9); __babel.Game.enterRoom(G.floor.bossId); G.trans = null; });
  await pc.waitForTimeout(6500); await pc.screenshot({ path: OUT + 'simurgh-7-pc.png' });
  ok(!errs.length, errs.length ? 'errores: ' + errs.join(' | ') : 'sin errores');
  await b.close();
})();
