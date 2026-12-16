/* Prueba de la pantalla de equipo: el baúl del campamento la abre, tocar una pieza y PONER, Esc cierra.
   Uso: node juegos/babel/build.js && node juegos/babel/test/pantalla-equipo.js */
const { chromium } = require('./util');
const ok = (c, m) => { if (!c) { console.log('FALLA: ' + m); process.exitCode = 1; } else console.log('ok · ' + m); };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + require('path').join(__dirname, 'index.html')); await p.waitForFunction(() => window.__babel && __babel.Main.ready);
  await p.evaluate(() => { __babel.touch(true); __babel.Main.skip('guard', 'arch'); __babel.Game.setControl('human', 'ai'); });
  await p.waitForTimeout(1500);
  await p.evaluate(() => { const E = __babel.Equipo; for (let k = 0; k < 10; k++) E.drop(0, k < 4 ? 'sotano' : 'premio'); __babel.Game.G.itemCard = null; });
  // el baúl del campamento abre la pantalla
  await p.evaluate(() => { const G = __babel.Game.G, it = G.room.inter.find(x => x.o.k === 'baul'), h = G.heroes[0]; h.x = it.x; h.y = it.y; __babel.Game.press('ataque', 0); });
  ok(await p.evaluate(() => __babel.Equipo.isOpen()), 'el baúl abre la pantalla de equipo');
  await p.waitForTimeout(300); await p.screenshot({ path: (process.env.OUT || require('os').tmpdir() + '/') + 'equipo1.png' });
  // tocar la primera pieza de la mochila y ponerla
  const before = await p.evaluate(() => { const G = __babel.Game.G; return { it: G.bag[0][0] && G.bag[0][0].id, slot: G.bag[0][0] && G.bag[0][0].slot }; });
  // las casillas se miden con la misma cuenta que usa la pantalla
  const pos = await p.evaluate(() => { const r = __babel.Equipo.lay().grid[0]; return { gx: r.x + r.w / 2, gy: r.y + r.h / 2 }; });
  await p.touchscreen.tap(pos.gx, pos.gy); await p.waitForTimeout(400); await p.screenshot({ path: (process.env.OUT || require('os').tmpdir() + '/') + 'equipo2.png' });
  const btn = await p.evaluate(() => { const b = __babel.Equipo.lay().btns[0]; return { x: b.x + b.w / 2, y: b.y + b.h / 2 }; });
  await p.touchscreen.tap(btn.x, btn.y); await p.waitForTimeout(300);
  const after = await p.evaluate(slot => { const G = __babel.Game.G; return G.eq[0][slot] && G.eq[0][slot].id; }, before.slot);
  ok(after === before.it, 'tocar la pieza y PONER la deja puesta');
  await p.screenshot({ path: (process.env.OUT || require('os').tmpdir() + '/') + 'equipo3.png' });
  await p.keyboard.press('Escape'); ok(await p.evaluate(() => !__babel.Equipo.isOpen()), 'Esc cierra');
  console.log(errs.join(' | ') || 'sin errores'); await b.close(); })();
