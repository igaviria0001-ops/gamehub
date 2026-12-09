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
  await p.keyboard.press('k'); await p.keyboard.press('k'); await p.keyboard.press('d'); await p.keyboard.press('j'); await p.waitForTimeout(200); // (mesa FORJAR)
  const f = await p.evaluate(() => { const G = __babel.Game.G; const all = Object.values(G.eq[0]).concat(G.bag[0], G.baul[0]); return { lam: all.filter(i => i.set === 'lamassu' && i.rar === 2).length, parts: G.parts, gold: G.gold }; });
  ok(f.lam === 1 && f.parts === 22, 'forja una pieza épica del Lamassu (' + JSON.stringify(f) + ')');
  const up = await p.evaluate(() => { const E = __babel.Equipo, G = __babel.Game.G, slot = Object.keys(G.eq[0])[0]; const l0 = G.eq[0][slot].lvl || 0; E.act(0, 'mejorar', slot); return [l0, G.eq[0][slot].lvl]; });
  ok(up[1] === up[0] + 1, 'mejora una pieza puesta (' + up.join(' → ') + ')');
  // FUNDIR: dos armas → un arma de otro tipo (no se sabe cuál); la rareza sí se sabe; se revela grande
  await p.keyboard.press('k'); // (mesa FUNDIR)
  const fu = await p.evaluate(() => { const E = __babel.Equipo, G = __babel.Game.G; G.parts = 20; G.gold = 300; G.floor.world = 'babilonia';
    const a = E.make('jardines', 'weapon', 1, 0), b = E.make('lamassu', 'weapon', 1, 1); b.w = 'egipto'; b.tr = ['egipto']; G.bag[0] = [a, b];
    E.act(0, 'fundir', 'bag:0', 'bag:1'); const all = G.bag[0].concat(Object.values(G.eq[0])), f = all.find(x => x.fus);
    return f ? { wt: f.wt, rar: f.rar, tr: f.tr.join('+'), gone: !all.includes(a) && !all.includes(b), parts: G.parts } : null; });
  ok(fu && fu.wt !== 0 && fu.wt !== 1 && fu.rar === 2 && fu.gone && fu.parts === 16, 'fundir dos armas da un arma de OTRO tipo, una rareza más (' + JSON.stringify(fu) + ')');
  ok(fu && fu.tr === 'babilonia+egipto', 'la fundida lleva los dos rasgos (' + (fu && fu.tr) + ')');
  await p.waitForTimeout(300); ok(await p.evaluate(() => { const E = __babel.Equipo; return E.forgeOpen(); }), 'la forja sigue abierta y muestra lo que salió');
  await p.screenshot({ path: (process.env.OUT || require('os').tmpdir() + '/') + 'forja-fundida.png' });
  const arm = await p.evaluate(() => { const E = __babel.Equipo, G = __babel.Game.G; const h1 = E.make('nilo', 'head', 0), h2 = E.make('selva', 'head', 0); h1.w = 'egipto'; h1.tr = ['egipto']; h2.w = 'angkor'; h2.tr = ['angkor']; G.bag[0] = [h1, h2];
    E.act(0, 'fundir', 'bag:0', 'bag:1'); const f = G.bag[0].concat(Object.values(G.eq[0])).find(x => x.fus && x.slot === 'head'); return f ? { rar: f.rar, tr: f.tr.join('+'), set: f.set } : null; });
  ok(arm && arm.rar === 1 && arm.tr === 'egipto+angkor' && ['nilo', 'selva'].includes(arm.set), 'dos cascos: uno nuevo con los dos rasgos y el juego de uno (' + JSON.stringify(arm) + ')');
  const bad = await p.evaluate(() => { const E = __babel.Equipo, G = __babel.Game.G; const a = E.make('nilo', 'head', 0), b = E.make('selva', 'feet', 0); G.bag[0] = [a, b]; E.act(0, 'fundir', 'bag:0', 'bag:1'); return G.bag[0].length; });
  ok(bad === 2, 'no se funden piezas de espacios distintos');
  await p.keyboard.press('Escape'); await p.keyboard.press('Escape'); ok(await p.evaluate(() => !__babel.Equipo.forgeOpen()), 'Esc cierra la forja');
  ok(!errs.length, errs.length ? 'errores: ' + errs.join(' | ') : 'sin errores');
  await b.close();
})();
