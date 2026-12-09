/* Prueba de la torre: jefe Lamassu → puertas a La Subida → Subida con tornos
   trabados → piso 2, y partidas guardadas (varias, recargar, seguir una).
   Uso: node juegos/babel/build.js && node juegos/babel/test/torre.js
   (abre test/index.html con file://; usa NODE_PATH y PLAYWRIGHT_BROWSERS_PATH como las otras). */
const { chromium } = require('playwright');
const path = require('path');
const url = 'file://' + path.join(__dirname, 'index.html');
const ok = (c, m) => { if (!c) { console.log('FALLA: ' + m); process.exitCode = 1; } else console.log('ok · ' + m); };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(url); await p.waitForFunction(() => window.__babel && __babel.Main.ready);
  // 1 · el jefe
  await p.evaluate(() => { __babel.touch(true); __babel.Main.skip('guard', 'arch'); __babel.Game.setControl('ai', 'ai'); __babel.Game.enterRoom(__babel.Game.G.floor.bossId); });
  const seen = new Set();
  for (let i = 0; i < 12; i++) { await p.waitForTimeout(700); const s = await p.evaluate(() => { const e = __babel.Game.G.boss; return e ? e.state : 'none'; }); seen.add(s); if (i === 8) await p.evaluate(() => { __babel.Game.G.boss.hp = 3; }); }
  for (let i = 0; i < 10 && !(await p.evaluate(() => __babel.Game.G.cleared)); i++) await p.waitForTimeout(600);
  ok(seen.size >= 3, 'el Lamassu cambia de ataque: ' + [...seen].join(', '));
  const after = await p.evaluate(() => { const G = __babel.Game.G; return { cleared: G.cleared, door: G.room.doors.map(d => d.reward).join(','), weapon: [0, 1].every(i => Object.values(G.eq[i]).some(it => it.set === 'lamassu')) ? 1 : 0 }; });
  ok(after.cleared && /subida/.test(after.door), 'jefe vencido: puertas a La Subida (' + after.door + ')');
  ok(after.weapon >= 1, 'una pieza del juego del Lamassu para cada uno');
  // 2 · la Subida (acortada)
  await p.evaluate(() => { __babel.Game.setControl('human', 'ai'); __babel.Game.G.subForce = 'tornos'; __babel.Game.enterRoom(__babel.Game.G.floor.subidaId); __babel.Game.G.subForce = null; const S = __babel.Game.G.sub; S.T = 6; S.jamAt = [0.3, 0.6, 0.85]; });
  let jams = 0;
  for (let i = 0; i < 26; i++) { await p.waitForTimeout(500);
    jams += await p.evaluate(() => { const G = __babel.Game.G, S = G.sub; if (!S || S.jam == null) return 0; const d = S.dev[S.jam];
      G.heroes.forEach(h => { h.x = d.x + (h.id ? 10 : -10); h.y = d.y + 10; }); __babel.Game.pareja(G.heroes[0]); return S.jam == null ? 1 : 0; }); }
  await p.waitForTimeout(1500);
  const f2 = await p.evaluate(() => { const G = __babel.Game.G; return { n: G.floor.n, idx: G.floor.idx, kind: G.room.kind }; });
  ok(jams === 3, 'tres tornos trabados y destrabados con Pareja');
  ok(f2.n === 2 && f2.idx === 0, 'La Subida lleva al piso 2 (campamento)');
  // 3 · partidas
  await p.evaluate(() => { __babel.Main.skip('alch', 'dancer', true); __babel.Game.enterRoom(2); }); await p.waitForTimeout(1200);
  const list = await p.evaluate(() => __babel.Partidas.all().map(x => x.mode + ':' + x.piso + ':' + x.idx));
  ok(list.length >= 2 && list[0] === 'dos:1:2' && list.includes('solo:2:0'), 'dos partidas guardadas: ' + list.join(' '));
  await p.reload(); await p.waitForFunction(() => window.__babel && __babel.Main.ready);
  const cont = await p.evaluate(() => { const L = __babel.Partidas.all(); __babel.Main.continuar(L.find(x => x.mode === 'solo')); const G = __babel.Game.G; return [G.floor.n, G.floor.idx, G.kinds.join('+'), G.ctrl.join('+')].join(' '); });
  ok(/^2 0 guard\+arch human\+ai$/.test(cont), 'seguir la partida guardada tras recargar (' + cont + ')');
  await p.evaluate(() => { __babel.Main.stage = 4; }); await p.waitForTimeout(200);
  const paused = await p.evaluate(async () => { const t = __babel.Game.G.time; await new Promise(r => setTimeout(r, 400)); return __babel.Game.G.time === t; });
  ok(paused, 'la pausa detiene el juego');
  await p.evaluate(() => __babel.Main.salir()); await p.waitForTimeout(200);
  ok(await p.evaluate(() => __babel.Main.stage === 3 && __babel.Game.G.demo), 'guardar y salir vuelve a la lista de partidas');
  ok(!errs.length, errs.length ? 'errores: ' + errs.join(' | ') : 'sin errores');
  await b.close();
})();
