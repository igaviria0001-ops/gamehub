/* Prueba de la forja: el herrero aparece en el campamento, forja una pieza del juego de un jefe vencido y mejora una puesta.
   Uso: node juegos/babel/build.js && node juegos/babel/test/forja.js */
const { chromium } = require('playwright');
const path = require('path');
const ok = (c, m) => { if (!c) { console.log('FALLA: ' + m); process.exitCode = 1; } else console.log('ok · ' + m); };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.join(__dirname, 'index.html')); await p.waitForFunction(() => window.__babel && __babel.Main.ready);
  await p.evaluate(() => { __babel.touch(true); __babel.Main.skip('guard', 'arch'); __babel.Game.setControl('human', 'ai'); });
  ok(await p.evaluate(() => __babel.Game.G.floor.seq.some(n => n.role === 'prisionero')), 'en el piso 1 siempre hay un prisionero (el herrero)');
  await p.evaluate(() => { const G = __babel.Game.G; G.herrero = true; G.vencidos = ['lamassu']; G.parts = 30; G.gold = 400; __babel.Game.enterRoom(0); G.trans = null; });
  await p.waitForTimeout(600);
  ok(await p.evaluate(() => __babel.Game.G.room.inter.some(x => x.o.k === 'forja')), 'el herrero y su yunque en el campamento');
  await p.evaluate(() => { const G = __babel.Game.G, it = G.room.inter.find(x => x.o.k === 'forja'), h = G.heroes[0]; h.x = it.x; h.y = it.y; __babel.Game.press('ataque', 0); });
  ok(await p.evaluate(() => __babel.Equipo.forgeOpen()), 'la forja se abre');
  await p.screenshot({ path: (process.env.OUT || require('os').tmpdir() + '/') + 'forja.png' });
  await p.keyboard.press('d'); await p.keyboard.press('j'); await p.waitForTimeout(200);
  const f = await p.evaluate(() => { const G = __babel.Game.G; const all = Object.values(G.eq[0]).concat(G.bag[0], G.baul[0]); return { lam: all.filter(i => i.set === 'lamassu' && i.rar === 2).length, parts: G.parts, gold: G.gold }; });
  ok(f.lam === 1 && f.parts === 22, 'forja una pieza épica del Lamassu (' + JSON.stringify(f) + ')');
  const up = await p.evaluate(() => { const E = __babel.Equipo, G = __babel.Game.G, slot = Object.keys(G.eq[0])[0]; const l0 = G.eq[0][slot].lvl || 0; E.act(0, 'mejorar', slot); return [l0, G.eq[0][slot].lvl]; });
  ok(up[1] === up[0] + 1, 'mejora una pieza puesta (' + up.join(' → ') + ')');
  await p.keyboard.press('Escape'); ok(await p.evaluate(() => !__babel.Equipo.forgeOpen()), 'Esc cierra la forja');
  ok(!errs.length, errs.length ? 'errores: ' + errs.join(' | ') : 'sin errores');
  await b.close();
})();
