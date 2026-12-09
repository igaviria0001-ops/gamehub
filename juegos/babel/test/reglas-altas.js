// Fase 11: las reglas de los pisos de arriba (viento, frío, espejos, gravedad baja).
// node juegos/babel/test/reglas-altas.js  (capturas en test/shots/regla-*.png)
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const OUT = path.join(__dirname, 'shots'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch(); const errs = []; let bad = 0;
  const ok = (c, s) => { console.log((c ? 'ok' : 'FALLA') + ' · ' + s); if (!c) bad++; };
  const p = await b.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('consola ' + m.text()); });
  await p.goto('file://' + path.join(__dirname, 'index.html')); await p.waitForTimeout(1200);
  await p.evaluate(() => { __babel.touch(true); __babel.FX.frameTime = () => {}; __babel.Main.skip('guard', 'arch'); });
  const room = n => p.evaluate(n => { const B = __babel, G = B.Game.G; G.floor = B.Game.floorPlan(n, 21); B.Game.enterRoom(G.floor.seq.findIndex(s => s.kind === 'fight')); B.Game.setControl('human', 'human'); B.hold = true;
    G.queue = []; G.foes = []; const R = G.room, k = B.Game.foesOf()[0], F = B.Game.FOE[k]; G.roomWaves = [[[k, 0]], [[k, 0]]]; G.wave = 1; G.cleared = false; G.trans = null; G.banner = null;
    G.foes.push({ kind: k, x: R.RW / 2, y: R.bounds[2] + 30, vx: 0, vy: 0, face: 1, anim: 'idle', at: 0, hp: 9999, max: 9999, state: 'idle', t: -999, hurt: 0, last: [-9, -9], alpha: 1, r: F.r, tele: null, mark: 0, slow: 0, st: {} });
    G.heroes.forEach((h, i) => { h.x = R.RW / 2 + (i ? 60 : -60); h.y = R.bounds[3] - 70; h.vx = h.vy = 0; h.anim = 'idle'; h.hp = 1; }); return R.id; }, n);
  const run = (n) => p.evaluate(n => { for (let i = 0; i < n; i++) __babel.Game.update(1 / 60); }, n);
  // Andes: el viento empuja
  ok(await room(4) === 'andes', 'piso 4 es los Andes');
  await p.evaluate(() => { const G = __babel.Game.G; G.wind = { dir: 1, t: 1.15, warn: 1.1, T: 3.2 }; G._x0 = G.heroes[0].x; });
  await run(50); const dx = await p.evaluate(() => { const G = __babel.Game.G; return G.heroes[0].x - G._x0; });
  ok(dx > 20, `el viento empuja al héroe (${Math.round(dx)} px en 0,8 s)`); await p.waitForTimeout(150); await p.screenshot({ path: path.join(OUT, 'regla-viento.png') });
  // Norte: el frío congela al que se queda quieto
  ok(await room(5) === 'norte', 'piso 5 es Escandinavia');
  await p.evaluate(() => { const G = __babel.Game.G; G.heroes.forEach(h => { h.x = G.room.RW / 2 + (h.id ? 40 : -40); h.y = G.room.bounds[2] + 120; }); });
  let frozen = false; for (let i = 0; i < 12 && !frozen; i++) { await run(60); frozen = await p.evaluate(() => __babel.Game.G.heroes[0].frozen > 0); }
  ok(frozen, 'quieto lejos del fuego, se congela'); await p.waitForTimeout(150); await p.screenshot({ path: path.join(OUT, 'regla-frio.png') });
  const thaw = await p.evaluate(() => { const B = __babel, G = B.Game.G, h = G.heroes[0]; B.Game.dodge(h, 1, 0); for (let i = 0; i < 6; i++) B.Game.update(1 / 60); return h.frozen; });
  ok(thaw <= 0, 'rodar rompe el hielo');
  // Persia: las flechas rebotan en las columnas de espejos
  ok(await room(6) === 'persia', 'piso 6 es Persia');
  const nP = await p.evaluate(() => (__babel.Game.G.room.mpillars || []).length); ok(nP >= 2, `hay ${nP} columnas de espejos`);
  const bounced = await p.evaluate(() => { const B = __babel, G = B.Game.G, P = G.room.mpillars[0], a = G.heroes[1];
    G.shots.push({ k: 'arrow', x: P.x - 60, y: P.y - 30, vx: 430, vy: 0, life: 0.9, power: 9, from: a, px: P.x - 60, py: P.y - 30, crit: false, pierce: false, hitSet: new Set(), slot: 'ataque' }); const s = G.shots[G.shots.length - 1];
    for (let i = 0; i < 20; i++) B.Game.update(1 / 60); return { b: s.bounces || 0, vx: Math.round(s.vx) }; });
  ok(bounced.b >= 1 && bounced.vx < 0, `la flecha rebota (${JSON.stringify(bounced)})`); await p.waitForTimeout(150); await p.screenshot({ path: path.join(OUT, 'regla-espejos.png') });
  // la Cima: la rodada es un salto
  ok(await room(7) === 'cima', 'piso 7 es la Cima');
  const z = await p.evaluate(() => { const B = __babel, G = B.Game.G, h = G.heroes[0]; B.Game.dodge(h, 1, 0); let m = 0; for (let i = 0; i < 14; i++) { B.Game.update(1 / 60); m = Math.max(m, h.z); } return Math.round(m); });
  ok(z > 14, `en la Cima la rodada sube (${z} px)`); await p.waitForTimeout(100); await p.screenshot({ path: path.join(OUT, 'regla-cima.png') });
  ok(!errs.length, 'sin errores' + (errs.length ? ': ' + [...new Set(errs)].slice(0, 5).join(' | ') : ''));
  await b.close(); process.exit(bad ? 1 : 0);
})();
