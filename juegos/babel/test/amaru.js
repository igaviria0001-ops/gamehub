/* Prueba del Amaru (jefe de los Andes): la quebrada y sus puentes, los ataques con aviso, el puente que se corta
   y la caída, sostener la soga con PAREJA (y que la máquina la sostenga), la orilla que arde (furioso) y la muerte.
   Uso: node juegos/babel/build.js && node juegos/babel/test/amaru.js   (OUT=/tmp/ para guardar capturas) */
const { chromium } = require('./util');
const path = require('path');
const url = 'file://' + path.join(__dirname, 'index.html'), OUT = process.env.OUT || require('os').tmpdir() + '/';
const ok = (c, m) => { if (!c) { console.log('FALLA: ' + m); process.exitCode = 1; } else console.log('ok · ' + m); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/willReadFrequently/.test(m.text())) errs.push(m.text()); });
  await p.goto(url); await p.waitForFunction(() => window.__babel && __babel.Main.ready);
  await p.evaluate(() => { __babel.touch(true); __babel.Main.skip('guard', 'arch'); __babel.Game.setControl('ai', 'ai');
    const G = __babel.Game.G; G.floor = __babel.Game.floorPlan(4, 5); __babel.Game.enterRoom(G.floor.bossId); G.trans = null; });
  await p.waitForTimeout(2800);
  const st = await p.evaluate(() => { const G = __babel.Game.G; return { gorge: !!G.room.gorge, heads: G.foes.filter(e => e.kind === 'ahead').map(e => e.el).join(','), br: AmaruJefe.dbg.brs().length, solids: G.room.solids.filter(s => s.gorge).length, boss: G.boss && G.boss.title }; });
  ok(st.gorge && st.heads === 'fire,ice' && st.br === 3 && st.solids === 4, 'la quebrada con tres puentes y las dos cabezas (' + JSON.stringify(st) + ')');
  await p.screenshot({ path: OUT + 'amaru-1-entrada.png' });
  // —— la máquina pelea sola un rato (mordidas, alientos, brasas)
  await p.waitForTimeout(6000);
  const hp0 = await p.evaluate(() => __babel.Game.G.boss.hp / __babel.Game.G.boss.max);
  ok(hp0 < 1, 'la pareja de la máquina le pega (vida ' + (hp0 * 100).toFixed(0) + ' %)');
  // —— aliento de fuego congelado en el aire para la foto
  const shot = async (name, fn, secs) => { await p.evaluate(fn); await p.waitForTimeout(secs * 1000); await p.evaluate(() => { __babel.hold = true; }); await p.waitForTimeout(120); await p.screenshot({ path: OUT + name }); await p.evaluate(() => { __babel.hold = false; }); };
  await p.evaluate(() => { const G = __babel.Game.G; G.boss.cd = 99; G.boss.cutT = 99; for (const e of AmaruJefe.heads()) if (e.state !== 'dead') { e.state = 'idle'; e.t = 0; } G.hazards = G.hazards.filter(z => z.k === 'brg'); });
  const until = async (fn, ms = 6000) => { for (let i = 0; i < ms / 50 && !(await p.evaluate(fn)); i++) await p.waitForTimeout(50); };
  await p.evaluate(() => AmaruJefe.dbg.begin(0, 'breath')); await until(() => __babel.Game.G.hazards.some(z => z.k === 'abr' && z.t > z.T + 0.5));
  await shot('amaru-2-aliento.png', () => 0, 0);
  ok(await p.evaluate(() => __babel.Game.G.hazards.some(z => z.k === 'abr' || z.k === 'apatch')), 'el aliento de fuego (con aviso en el suelo) deja brasas');
  await p.waitForTimeout(1200);
  await p.evaluate(() => AmaruJefe.dbg.begin(1, 'spit')); await until(() => __babel.Game.G.hazards.some(z => z.k === 'aspk' && z.boom));
  await shot('amaru-3-carambanos.png', () => 0, 0.05);
  ok(await p.evaluate(() => __babel.Game.G.hazards.some(z => z.k === 'aspk')), 'la cabeza de hielo hace brotar carámbanos con aviso');
  await p.waitForTimeout(1500);
  // —— cortar un puente con un héroe encima: cae y un cóndor lo devuelve
  const fall = await p.evaluate(async () => { const G = __babel.Game.G, h = G.heroes[1], B = AmaruJefe.dbg.brs(); for (const e of AmaruJefe.heads()) if (e.state !== 'dead') { e.state = 'idle'; e.t = 0; }
    G.boss.cd = 99; h.hp = 1; __babel.Game.setControl('ai', 'human'); h.x = B[1].x; h.y = (G.room.gorge.y0 + G.room.gorge.y1) / 2; h.inv = 0;
    AmaruJefe.dbg.cut(); let fell = false, cutI = -1; for (let i = 0; i < 900; i++) { h.x = B[1].x; h.y = (G.room.gorge.y0 + G.room.gorge.y1) / 2; h.vx = h.vy = 0; await new Promise(r => setTimeout(r, 16)); if (h.fall > 0) { fell = true; break; } }
    cutI = AmaruJefe.dbg.brs().findIndex((z, k) => k === 1 && z.max === 2);
    for (let i = 0; i < 600 && h.fall > 0; i++) await new Promise(r => setTimeout(r, 16));
    return { fell, cutI, hp: h.hp, side: AmaruJefe.dbg.sideOf(h), y: Math.round(h.y) }; });
  ok(fall.fell && fall.cutI === 1 && fall.hp < 1 && fall.side !== 2, 'el puente cortado deja caer al que estaba encima y vuelve a una orilla (' + JSON.stringify(fall) + ')');
  await p.screenshot({ path: OUT + 'amaru-4-cortado.png' });
  // —— PAREJA junto a la estaca: sostiene la soga; al soltarla, el que está encima cae
  const rope = await p.evaluate(async () => { const G = __babel.Game.G, [a, h] = G.heroes, z = AmaruJefe.dbg.brs()[1], s = AmaruJefe.dbg.holdSpot(z, 1);
    __babel.Game.setControl('human', 'human'); a.x = s.x; a.y = s.y; a.inv = 0; __babel.Game.press('pareja', 0); await new Promise(r => setTimeout(r, 150));
    const held = z.vy, gap = !G.room.solids.some(q => q.gorge && z.x > q.x0 && z.x < q.x1);
    h.x = z.x; h.y = G.room.gorge.y1 + 6; h.fall = 0; h.hp = 1; const K = __babel.Game.Input.keys; K.ArrowUp = true;
    for (let i = 0; i < 400 && h.y > G.room.gorge.y0 - 4; i++) { h.x = z.x; await new Promise(r => setTimeout(r, 16)); }
    const crossed = h.y < G.room.gorge.y0; K.ArrowUp = false;
    h.x = z.x; h.y = (G.room.gorge.y0 + G.room.gorge.y1) / 2; await new Promise(r => setTimeout(r, 60)); __babel.Game.press('pareja', 0); await new Promise(r => setTimeout(r, 120));
    return { held, gap, crossed, fell: h.fall > 0, after: z.vy, pinned: Math.round(a.x - s.x) }; });
  ok(rope.held === 11 && rope.gap && rope.crossed, 'PAREJA en la estaca: el puente cortado vuelve a estar arriba y el otro cruza (' + JSON.stringify(rope) + ')');
  ok(rope.fell && rope.after === 0, 'al soltar la soga, el que estaba encima cae');
  await p.waitForTimeout(1200);
  // —— la máquina sostiene la soga cuando el jugador empuja hacia el puente cortado, y la suelta cuando ya cruzó
  const help = await p.evaluate(async () => { const G = __babel.Game.G, [a, h] = G.heroes, z = AmaruJefe.dbg.brs()[1];
    __babel.Game.setControl('human', 'ai'); for (const q of [a, h]) { q.fall = 0; q.down = false; q.hp = 1; } a.x = z.x; a.y = G.room.gorge.y1 + 8; h.x = z.x + 90; h.y = G.room.gorge.y1 + 40;
    const K = __babel.Game.Input.keys; K.w = true; let held = 0;
    for (let i = 0; i < 400 && !held; i++) { a.inv = h.inv = 0.5; a.hp = h.hp = 1; a.down = h.down = false; await new Promise(r => setTimeout(r, 16)); held = z.vy; }
    for (let i = 0; i < 400 && a.y > G.room.gorge.y0 - 8; i++) { a.x = z.x; a.inv = h.inv = 0.5; a.hp = h.hp = 1; a.down = h.down = false; // (aquí se mira la soga, no los golpes del jefe)
      await new Promise(r => setTimeout(r, 16)); }
    K.w = false; let freed = false; for (let i = 0; i < 150 && !freed; i++) { await new Promise(r => setTimeout(r, 16)); freed = !z.vy; }
    return { held, crossed: a.y < G.room.gorge.y0, freed }; });
  ok(help.held === 12 && help.crossed && help.freed, 'la máquina sostiene la soga mientras el jugador cruza, y después la suelta (' + JSON.stringify(help) + ')');
  // —— furioso: la orilla arde; la máquina cruza a la otra
  await p.evaluate(() => { const G = __babel.Game.G; __babel.Game.setControl('ai', 'ai'); for (const e of AmaruJefe.heads()) e.hp = e.max * 0.3; for (const h of G.heroes) { h.hp = 1; h.down = false; h.fall = 0; h.x = 300 + h.id * 60; h.y = G.room.gorge.y1 + 50; } });
  await p.waitForTimeout(600);
  ok(await p.evaluate(() => __babel.Game.G.boss.phase === 2), 'a mitad de vida el Amaru se enfurece');
  await p.evaluate(() => { const G = __babel.Game.G; G.hazards = G.hazards.filter(z => z.k !== 'aevac' && z.k !== 'apatch'); for (const z of AmaruJefe.dbg.brs()) { z.max = 0; z.vy = 0; } for (const h of G.heroes) { h.rope = null; h.frozen = 0; } for (const e of AmaruJefe.heads()) { e.state = 'idle'; e.t = 0; } G.boss.evacT = 99; G.boss.cutT = 99; AmaruJefe.dbg.evac(); });
  await p.waitForTimeout(1500); await p.screenshot({ path: OUT + 'amaru-5-aviso.png' });
  for (let i = 0; i < 60 && !(await p.evaluate(() => { const z = __babel.Game.G.hazards.find(q => q.k === 'aevac'); return !z || z.t > z.T + 0.4; })); i++) await p.waitForTimeout(100);
  const ev = await p.evaluate(() => { const G = __babel.Game.G, z = G.hazards.find(q => q.k === 'aevac'); return { on: !!z && z.t > z.T, side: z && z.vy, heroes: G.heroes.map(h => AmaruJefe.dbg.sideOf(h)) }; });
  await p.screenshot({ path: OUT + 'amaru-6-orilla.png' });
  ok(ev.on && ev.heroes.every(s => s !== ev.side), 'la orilla arde y los dos de la máquina cruzaron a tiempo (' + JSON.stringify(ev) + ')');
  // —— muerte: las dos cabezas caen, los puentes se vuelven a tejer, piezas del Amaru
  await p.evaluate(() => { const G = __babel.Game.G; for (const e of AmaruJefe.heads()) { e.hp = 1; __babel.Game.damage(e, 50, G.heroes[0], 0, { noCrit: true }); } });
  for (let i = 0; i < 30 && !(await p.evaluate(() => __babel.Game.G.cleared)); i++) await p.waitForTimeout(400);
  for (let i = 0; i < 40 && !(await p.evaluate(() => AmaruJefe.dbg.brs().every(z => z.max === 0))); i++) await p.waitForTimeout(200);
  const end = await p.evaluate(() => { const G = __babel.Game.G, eq = (G.eq || []).concat(G.bag || []); return { cl: G.cleared, br: AmaruJefe.dbg.brs().map(z => z.max).join(''), set: JSON.stringify(eq).includes('"amaru"'), solids: G.room.solids.filter(s => s.gorge).length }; });
  ok(end.cl && end.br === '000' && end.set && end.solids === 4, 'el Amaru cae: puentes tejidos de nuevo y piezas de su juego (' + JSON.stringify(end) + ')');
  await p.screenshot({ path: OUT + 'amaru-7-fin.png' });
  // —— PC
  const pc = await b.newPage({ viewport: { width: 1280, height: 720 } }); pc.on('pageerror', e => errs.push(e.message));
  await pc.goto(url); await pc.waitForFunction(() => window.__babel && __babel.Main.ready);
  await pc.evaluate(() => { __babel.Main.skip('dancer', 'alch'); __babel.Game.setControl('ai', 'ai'); const G = __babel.Game.G; G.floor = __babel.Game.floorPlan(4, 9); __babel.Game.enterRoom(G.floor.bossId); G.trans = null; });
  await pc.waitForTimeout(7000); await pc.screenshot({ path: OUT + 'amaru-8-pc.png' });
  ok(!errs.length, errs.length ? 'errores: ' + errs.join(' | ') : 'sin errores');
  await b.close();
})();
