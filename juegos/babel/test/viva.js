/* Prueba de BABEL VIVA (fase 12, parte 2): el altar de las maldiciones (proponer, confirmar, quitar; efectos y premio),
   el monje jardinero (preso en Angkor) y sus pociones (una por piso), y los premios graciosos al terminar un piso.
   Uso: node juegos/babel/build.js && node juegos/babel/test/viva.js   (OUT=/tmp/ para las capturas) */
const { chromium } = require('./util');
const path = require('path');
const url = 'file://' + path.join(__dirname, 'index.html'), OUT = process.env.OUT || require('os').tmpdir() + '/';
const ok = (c, m) => { if (!c) { console.log('FALLA: ' + m); process.exitCode = 1; } else console.log('ok · ' + m); };
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true })).newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/willReadFrequently/.test(m.text())) errs.push(m.text()); });
  await p.goto(url); await p.waitForFunction(() => window.__babel && __babel.Main.ready);
  await p.evaluate(() => { localStorage.removeItem('bab_habitantes'); __babel.touch(true); __babel.Main.skip('guard', 'arch'); __babel.Game.setControl('human', 'ai'); __babel.Torre.showMap(0); });
  await p.waitForFunction(() => !__babel.Game.G.trans, null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(300);
  // 1 · el altar de las maldiciones en el campamento
  let r = await p.evaluate(() => __babel.Game.G.room.inter.filter(x => x.o.k === 'maldicion').map(x => x.o.id));
  ok(r.length === 4, 'el altar tiene cuatro maldiciones (' + r.join(',') + ')');
  const touch = (id, who) => p.evaluate(([id, who]) => { const G = __babel.Game.G, it = G.room.inter.find(x => x.o.k === 'maldicion' && x.o.id === id), h = G.heroes[who]; G.ctrl[who] = 'human'; h.x = it.x; h.y = it.y; const lab = it.label(h); __babel.Game.press('ataque', who); return lab; }, [id, who]);
  // 2 · con la máquina de compañera: se propone y ella confirma sola
  await p.evaluate(() => { __babel.Game.G.ctrl[1] = 'ai'; }); let lab = await touch('veloces', 0); await p.evaluate(() => { __babel.Game.G.ctrl[1] = 'ai'; });
  ok(/MALDICIÓN · CRIATURAS VELOCES/.test(lab), 'letrero de la piedra: ' + lab);
  await p.waitForTimeout(1400); r = await p.evaluate(() => ({ on: __babel.Viva.on('veloces'), b: __babel.Game.G.banner && __babel.Game.G.banner.s }));
  ok(r.on && /MALDICIÓN ACEPTADA/.test(r.b || ''), 'la máquina confirma y la maldición queda (' + JSON.stringify(r) + ')');
  // 3 · los dos humanos: uno propone, el otro confirma; tocar otra vez la quita
  await touch('papel', 0); r = await p.evaluate(() => __babel.Viva.on('papel')); ok(!r, 'proponer solo no basta');
  lab = await touch('papel', 1); r = await p.evaluate(() => __babel.Viva.on('papel')); ok(/CONFIRMAR/.test(lab) && r, 'el otro confirma (' + lab + ')');
  await touch('veloces', 1); r = await p.evaluate(() => __babel.Viva.on('veloces')); ok(!r, 'tocarla otra vez la quita');
  await p.evaluate(() => { const G = __babel.Game.G; G.heroes[0].x = 560; G.heroes[0].y = 280; G.heroes[1].x = 520; G.heroes[1].y = 290; }); await p.waitForTimeout(500); await p.screenshot({ path: OUT + 'viva-altar.png' });
  // 4 · efectos: piel de papel (+25 % de daño recibido); +25 % de oro por maldición
  r = await p.evaluate(() => { const { Game, Viva } = __babel, G = Game.G; __babel.hold = true; Game.update(1 / 60); const h = G.heroes[0]; h.hp = 1; h.inv = 0; h.crystal = 0; h.pavo = 0; Game.hurtHero(h, 0.2, { x: h.x + 5, y: h.y }); const lost = 1 - h.hp;
    __babel.Equipo.tick(0.016); const g0 = G.gold; G.gold += 100; __babel.Equipo.tick(0.016); const g1 = G.gold; __babel.hold = false; return { lost: +lost.toFixed(3), oro: g1 - g0, n: Viva.nCurses() }; });
  ok(Math.abs(r.lost - 0.25 * 0.52) < 0.01, 'piel de papel: 25 % más de daño (en el piso 1 un golpe de 20 pega 10,4 y con ella 13) (' + r.lost + ')');
  ok(r.oro === 125 && r.n === 1, 'con una maldición, +100 de oro dan 125 (' + JSON.stringify(r) + ')');
  // 5 · el botín: con maldiciones, más peso a lo raro y a lo mítico
  r = await p.evaluate(() => { const w = __babel.Game.lootBias([50, 40, 9, 1, 0]); return w; }); ok(r[4] > 0 && r[3] > 1, 'con maldiciones puede salir mítico (' + r.join(',') + ')');
  // 6 · el monje jardinero preso en Angkor; sus pociones en el campamento
  r = await p.evaluate(() => { const { Game } = __babel, G = Game.G; const P = Game.floorPlan(3, 1234), node = P.seq.find(x => x.role === 'prisionero'); G.floor = P; Game.enterRoom(node.id); G.trans = null; G.foes = []; G.queue = []; G.cleared = true;
    const who = G.room.npcs[0].name, it = G.room.inter.find(x => /LIBERAR/.test(x.label() || '')), h = G.heroes[0]; h.x = it.x; h.y = it.y; Game.press('ataque', 0); return { who, hab: Object.assign({}, G.hab) }; });
  ok(/monje/i.test(r.who) && r.hab.monje === 2, 'en Angkor está preso Sopheak, el monje jardinero (' + r.who + ')');
  await p.evaluate(() => { const { Game } = __babel, G = Game.G; G.floor = Game.floorPlan(3, 1234); Game.enterRoom(0); G.trans = null; __babel.Torre.showMap(0); G.heroes[0].x = 300; G.heroes[0].y = 360; G.heroes[1].x = 340; G.heroes[1].y = 370; });
  await p.waitForTimeout(700); await p.screenshot({ path: OUT + 'viva-campamento.png' });
  r = await p.evaluate(() => { const G = __babel.Game.G, it = G.room.inter.find(x => x.o.k === 'pociones'); if (!it) return null; const h = G.heroes[0]; h.x = it.x; h.y = it.y; __babel.Game.press('ataque', 0); return __babel.Equipo.isOpen(); });
  ok(r === true, 'las pociones se abren');
  await p.waitForTimeout(300); await p.screenshot({ path: OUT + 'viva-pociones.png' });
  await p.keyboard.press('d'); await p.keyboard.press('j');
  r = await p.evaluate(() => { const { Game, Viva } = __babel, G = Game.G; return { pocion: G.pocion[0], open: __babel.Equipo.isOpen(), again: Viva.drink(0, 'raices'), loto: Viva.pot(G.heroes[0], 'loto') }; });
  ok(r.pocion && r.pocion.k === 'loto' && !r.open && r.again === false && r.loto, 'bebe el agua de loto; una sola por piso (' + JSON.stringify(r) + ')');
  // 7 · los premios graciosos al terminar el piso
  await p.evaluate(() => { const { Game, Viva } = __babel, G = Game.G; const S = Viva.stats(); S.recibe = [0.9, 0.1]; S.crit = [1, 9]; S.cae = [2, 0]; S.dano = [300, 200]; S.rueda = [4, 20]; Game.nextFloor(); });
  await p.waitForTimeout(400);
  r = await p.evaluate(() => { const A = __babel.Game.G.awards; return A ? { n: A.n, t: A.list.map(x => x.t) } : null; });
  ok(r && r.n === 3 && r.t[0] !== r.t[1], 'al llegar al piso siguiente, un premio distinto para cada uno (' + JSON.stringify(r) + ')');
  ok(r && /escudo humano|suelo/i.test(r.t[0]) && /Francotirador|Pies ligeros/.test(r.t[1]), 'premios que tienen que ver con el piso (' + (r && r.t.join(' / ')) + ')');
  await p.evaluate(() => { __babel.Torre.showMap(0); __babel.Torre.toggleMap(false); __babel.Game.G.awards.t = 1.2; __babel.Game.G.banner = null; }); await p.waitForTimeout(500); await p.screenshot({ path: OUT + 'viva-premios.png' });
  // 8 · lo del piso nuevo: las maldiciones y la poción del piso anterior ya no valen
  r = await p.evaluate(() => ({ n: __babel.Viva.nCurses(), loto: __babel.Viva.pot(__babel.Game.G.heroes[0], 'loto') })); ok(r.n === 0 && !r.loto, 'en el piso nuevo las maldiciones y la poción se acaban (' + JSON.stringify(r) + ')');
  // 9 · se guardan en la partida
  r = await p.evaluate(() => { const { Game, Viva } = __babel, G = Game.G; G.curse = { n: G.floor.n, on: { sed: 1 }, ask: null }; Viva.drink(1, 'jengibre'); __babel.Partidas.nueva(['guard', 'arch'], 'solo'); __babel.Partidas.write(); const s = __babel.Partidas.all()[0]; return { m: s.maldicion, p: s.pocion }; });
  ok(r.m && r.m.on.sed && r.p && r.p[1] && r.p[1].k === 'jengibre', 'la partida guarda las maldiciones y las pociones (' + JSON.stringify(r) + ')');
  ok(!errs.length, errs.length ? 'errores: ' + errs.slice(0, 5).join(' | ') : 'sin errores');
  await b.close();
})();
