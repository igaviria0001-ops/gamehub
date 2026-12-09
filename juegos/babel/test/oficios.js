/* Prueba del nivel y los talentos del oficio (fase 8): matar da experiencia, subir de nivel da un punto,
   la pestaña TALENTOS lo gasta, el talento cambia el daño y todo queda guardado aparte (bab_oficios_nivel).
   Uso: node juegos/babel/build.js && node juegos/babel/test/oficios.js */
const { chromium } = require('playwright');
const ok = (c, m) => { if (!c) { console.log('FALLA: ' + m); process.exitCode = 1; } else console.log('ok · ' + m); };
const OUT = process.env.OUT || require('os').tmpdir() + '/';
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + require('path').join(__dirname, 'index.html')); await p.waitForFunction(() => window.__babel && __babel.Main.ready);
  await p.evaluate(() => { localStorage.removeItem('bab_oficios_nivel'); __babel.touch(true); __babel.Main.skip('guard', 'arch'); __babel.Game.setControl('human', 'ai'); });
  await p.waitForTimeout(1200);
  const L0 = await p.evaluate(() => [__babel.Oficios.info(0), __babel.Oficios.info(1)].map(i => i.lvl + '/' + i.pts));
  ok(L0.join() === '1/0,1/0', 'oficios nuevos: nivel 1 sin puntos (' + L0 + ')');
  // matar criaturas da experiencia (al que dio el golpe)
  const seed = 7;
  await p.evaluate(seed => { const G = __babel.Game.G; G.floor = __babel.Game.floorPlan(1, seed); const n = G.floor.seq.find(n => n.kind === 'fight'); __babel.Game.enterRoom(n.id, n.reward); G.trans = null; }, seed);
  await p.waitForTimeout(1500);
  const xp0 = await p.evaluate(() => __babel.Oficios.rec('guard').xp);
  let killed = 0;
  for (let k = 0; k < 30 && !(await p.evaluate(() => __babel.Game.G.cleared)); k++) {
    killed += await p.evaluate(() => { const G = __babel.Game.G; let n = 0; G.foes.forEach(f => { if (f.state !== 'die' && !f.inert && f.hp > 0) { f.hp = 1; __babel.Game.damage(f, 99, G.heroes[0], 0); if (f.hp <= 0) n++; } }); return n; });
    await p.waitForTimeout(500);
  }
  const xp1 = await p.evaluate(() => ({ g: __babel.Oficios.rec('guard').xp, a: __babel.Oficios.rec('arch').xp, run: __babel.Game.G.xpRun.slice(), cl: __babel.Game.G.cleared }));
  ok(killed > 0 && xp1.g - xp0 >= killed * 6, `el guardián gana experiencia por cada criatura (${killed} → ${xp1.g - xp0} xp)`);
  ok(xp1.cl && xp1.a >= 10, 'sala despejada: los dos ganan experiencia (arquera ' + xp1.a + ', despejada ' + xp1.cl + ')');
  // subir de nivel da un punto y lo anuncia
  await p.evaluate(() => __babel.Oficios.gain(0, 700));
  const L1 = await p.evaluate(() => __babel.Oficios.info(0));
  ok(L1.lvl >= 4 && L1.pts === L1.lvl - 1, `nivel ${L1.lvl} con ${L1.pts} puntos`);
  ok(await p.evaluate(() => __babel.Oficios.lvl(0)) === L1.lvl, 'el nivel se ve en la barra de arriba');
  // la pestaña TALENTOS de la pantalla de equipo
  await p.evaluate(() => { const G = __babel.Game.G, n = G.floor.seq[0]; __babel.Game.enterRoom(n.id, null); G.trans = null; });
  await p.waitForTimeout(600);
  await p.evaluate(() => { const G = __babel.Game.G; G.itemCard = null; const it = G.room.inter.find(x => x.o.k === 'baul'); if (!it) return; const h = G.heroes[0]; h.x = it.x; h.y = it.y; h.anim = 'idle'; __babel.Game.press('ataque', 0); });
  ok(await p.evaluate(() => __babel.Equipo.isOpen()), 'el baúl abre la pantalla de equipo');
  await p.keyboard.press('k'); await p.keyboard.press('k'); await p.waitForTimeout(300);
  await p.screenshot({ path: OUT + 'talentos1.png' });
  const dmg = async () => p.evaluate(() => { const G = __babel.Game.G, h = G.heroes[0], e = { hp: 999, max: 999, x: h.x + 20, y: h.y, kind: 'x' }; return __babel.Game.dmgMod ? __babel.Game.dmgMod(e, h, 10, {}) : 10; });
  const d0 = await dmg();
  // dos puntos a la Lanza (tecla E) y uno a la Muralla tocando su «+»
  await p.keyboard.press('e'); await p.keyboard.press('e'); await p.waitForTimeout(200);
  const plus = await p.evaluate(() => { const W = innerWidth, H = innerHeight, m = Math.min(W / 844, H / 390), cell = Math.round(46 * m), gap = Math.round(6 * m), topY = H * 0.17, gx = W * 0.66, gy = topY + 26 * m; return { x: gx + 40 * m, y: gy + 40 * m }; });
  await p.touchscreen.tap(plus.x, plus.y); await p.waitForTimeout(300);
  const T = await p.evaluate(() => ({ tal: __babel.Oficios.rec('guard').tal, g: __babel.Game.G.tal[0], pts: __babel.Oficios.info(0).pts }));
  ok(T.tal[1] === 2 && T.g[1] === 2, 'la tecla E pone puntos en la segunda rama (' + JSON.stringify(T) + ')');
  ok(T.tal[0] === 1, 'tocar el «+» pone un punto en la primera rama');
  await p.screenshot({ path: OUT + 'talentos2.png' });
  const d1 = await dmg();
  ok(d1 > d0 * 1.07, `la Lanza sube el daño (${d0.toFixed(2)} → ${d1.toFixed(2)})`);
  const hurt = await p.evaluate(() => __babel.Game.hurtMod(__babel.Game.G.heroes[0], 1));
  ok(hurt < 1, 'la Muralla baja el daño recibido (' + hurt.toFixed(3) + ')');
  // no se gastan puntos que no hay
  await p.evaluate(() => { for (let k = 0; k < 20; k++) __babel.Oficios.spend(0, 1); });
  const T2 = await p.evaluate(() => __babel.Oficios.info(0));
  ok(T2.pts >= 0 && T2.tal[1] <= 5, 'no se gastan puntos de más (' + JSON.stringify(T2.tal) + ', quedan ' + T2.pts + ')');
  await p.keyboard.press('Escape');
  // queda guardado aparte de las partidas: una carrera nueva lo conserva
  await p.reload(); await p.waitForFunction(() => window.__babel && __babel.Main.ready);
  await p.evaluate(() => { __babel.touch(true); __babel.Main.skip('guard', 'dancer'); });
  await p.waitForTimeout(800);
  const R = await p.evaluate(() => ({ g: __babel.Oficios.info(0), d: __babel.Oficios.info(1), tal: __babel.Game.G.tal }));
  ok(R.g.lvl === L1.lvl && R.tal[0][1] === T2.tal[1] && R.d.lvl === 1, `otra carrera: el guardián sigue en nivel ${R.g.lvl} con sus talentos; la bailarina empieza en 1`);
  console.log(errs.join(' | ') || 'sin errores'); await b.close(); })();
