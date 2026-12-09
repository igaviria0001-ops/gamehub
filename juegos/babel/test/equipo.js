/* Prueba del equipo (fase 8): partidas viejas → piezas, dar piezas, efectos, guardar y recargar.
   Uso: node juegos/babel/build.js && node juegos/babel/test/equipo.js */
const { chromium } = require('playwright');
const ok = (c, m) => { if (!c) { console.log('FALLA: ' + m); process.exitCode = 1; } else console.log('ok · ' + m); };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + require('path').join(__dirname, 'index.html')); await p.waitForFunction(() => window.__babel && __babel.Main.ready);
  // partida vieja con gear por niveles → piezas
  await p.evaluate(() => { localStorage.setItem('bab_partidas', JSON.stringify({ v: 1, list: [{ id: 'pviejo', mode: 'solo', kinds: ['guard', 'arch'], creada: 1, t: 1, piso: 2, idx: 2, cleared: true, oro: 50, partes: 3, gear: [{ weapon: 1, head: 2 }, { cape: 1 }], dones: [[], []], lazo: 0, hp: [1, 1] }] })); });
  await p.reload(); await p.waitForFunction(() => window.__babel && __babel.Main.ready);
  const mig = await p.evaluate(() => { __babel.touch(true); __babel.Main.continuar(__babel.Partidas.all()[0]); const G = __babel.Game.G; return { eq0: Object.values(G.eq[0]).map(i => i.slot + ':' + i.set + ':' + i.rar), eq1: Object.values(G.eq[1]).map(i => i.slot + ':' + i.rar), gear: JSON.stringify(G.gear) }; });
  ok(mig.eq0.length === 2 && mig.eq0.some(x => x.startsWith('head') && x.endsWith(':4')) && mig.eq1.length === 1, 'partida vieja: sus niveles se vuelven piezas ' + JSON.stringify(mig));
  // dar piezas
  await p.evaluate(() => { __babel.Game.setControl('human', 'ai'); for (let k = 0; k < 14; k++) __babel.Equipo.drop(0, 'premio'); });
  const st = await p.evaluate(() => { const G = __babel.Game.G; return { eq: Object.keys(G.eq[0]).length, bag: G.bag[0].length, baul: G.baul[0].length, gear: JSON.stringify(G.gear[0]) }; });
  ok(st.eq >= 5 && st.bag <= 8, 'las piezas se ponen solas o van a la mochila (' + JSON.stringify(st) + ')');
  await p.waitForTimeout(400); await p.screenshot({ path: (process.env.OUT || require('os').tmpdir() + '/') + 'equipo-tarjeta.png' });
  // efectos: el pecho reduce el daño
  const red = await p.evaluate(() => { const G = __babel.Game.G, h = G.heroes[0]; G.eq[0].chest = __babel.Equipo.make('nilo', 'chest', 4); h.hp = 1; h.inv = 0; h.crystal = 0; __babel.Game.hurtHero(h, 0.2, { x: h.x + 10, y: h.y }); return 1 - h.hp; });
  ok(red < 0.2 && red > 0.15, 'un peto mítico baja el daño (' + red.toFixed(3) + ' de 0.2)');
  // guardar y recargar
  await p.evaluate(() => __babel.Partidas.write()); await p.reload(); await p.waitForFunction(() => window.__babel && __babel.Main.ready);
  const back = await p.evaluate(() => { __babel.Main.continuar(__babel.Partidas.all()[0]); const G = __babel.Game.G; return { eq: Object.keys(G.eq[0]).length, bag: G.bag[0].length }; });
  ok(back.eq >= 5, 'al recargar sigue todo puesto (' + JSON.stringify(back) + ')');
  console.log(errs.join(' | ') || 'sin errores'); await b.close(); })();
