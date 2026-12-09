// Fase 10 (Gráficos V): los mundos de los pisos 4 a 7 (Andes, Norte, Persia, la Cima) con sus criaturas.
// node juegos/babel/test/mundos.js  → capturas juegos/babel/test/shots/mundo-*.png y comprobaciones
// En la nube: NODE_PATH=/opt/npm-tools/node_modules PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const OUT = path.join(__dirname, 'shots'); fs.mkdirSync(OUT, { recursive: true });
const only = process.argv.slice(2);
(async () => {
  const b = await chromium.launch(); const errs = []; let bad = 0;
  const ok = (c, s) => { console.log((c ? 'ok' : 'FALLA') + ' · ' + s); if (!c) bad++; };
  for (const [w, h, d, tag, touch] of [[844, 390, 3, 'cel', true], [1280, 720, 1, 'pc', false]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: d, hasTouch: touch, isMobile: touch });
    p.on('pageerror', e => errs.push(tag + ' ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(tag + ' consola ' + m.text()); });
    await p.goto('file://' + path.join(__dirname, 'index.html')); await p.waitForTimeout(1200);
    await p.evaluate(t => { __babel.touch(t); __babel.FX.frameTime = () => {}; __babel.Main.skip('guard', 'arch'); }, touch);
    for (const [piso, world] of [[4, 'andes'], [5, 'norte'], [6, 'persia'], [7, 'cima']]) {
      if (only.length && !only.includes(world)) continue;
      const r = await p.evaluate(n => { const B = __babel, G = B.Game.G; G.floor = B.Game.floorPlan(n, 11); const f = G.floor.seq.findIndex(s => s.kind === 'fight'); B.Game.enterRoom(f); B.Game.setControl('human', 'human');
        G.queue = []; G.foes = []; G.roomWaves = [[['golem', 0]], [['golem', 0]]]; G.wave = 1; G.cleared = false; G.trans = null; G.banner = null;
        const R = G.room, cx = R.RW / 2, cy = R.bounds[3] - 120, ks = B.Game.foesOf();
        G.heroes[0].x = cx - 50; G.heroes[0].y = cy + 50; G.heroes[1].x = cx + 50; G.heroes[1].y = cy + 54; G.heroes.forEach(h => { h.vx = h.vy = 0; h.anim = 'idle'; });
        ks.concat(ks).forEach((k, i) => { const F = B.Game.FOE[k]; G.foes.push({ kind: k, x: cx - 105 + i * 70, y: cy - 6 + (i % 2) * 10, vx: 0, vy: 0, face: i < 2 ? 1 : -1, anim: i % 2 ? 'walk' : 'idle', at: i * 0.3, hp: F.hp, max: F.hp, state: 'idle', t: -99, hurt: 0, last: [-9, -9], alpha: 1, r: F.r, tele: null, mark: 0, slow: 0, st: {}, echo: R.id === 'cima' }); });
        B.hold = true; for (let i = 0; i < 30; i++) B.Game.update(1 / 60); return { id: R.id, foes: ks, world: G.floor.world }; }, piso);
      ok(r.id === world && r.world === world, `piso ${piso}: la sala es de ${world} (${r.id}) con ${r.foes.join(' y ')}`);
      await p.waitForTimeout(150); await p.screenshot({ path: path.join(OUT, `mundo-${world}-${tag}.png`) });
      if (tag === 'cel') { // el ataque de cada una y el campamento
        await p.evaluate(() => { const G = __babel.Game.G; G.foes.forEach((e, i) => { e.state = i % 2 ? 'wind' : 'atk'; e.t = 0.1; e.anim = e.state; }); for (let i = 0; i < 4; i++) __babel.Game.update(1 / 60); });
        await p.waitForTimeout(120); await p.screenshot({ path: path.join(OUT, `mundo-${world}-ataque.png`) });
        await p.evaluate(() => { const B = __babel, G = B.Game.G; B.Game.enterRoom(0); for (let i = 0; i < 60; i++) B.Game.update(1 / 60); });
        await p.waitForTimeout(120); await p.screenshot({ path: path.join(OUT, `mundo-${world}-campamento.png`) }); }
      await p.evaluate(() => { __babel.hold = false; });
    }
    // y que se pueda jugar un rato en cada mundo sin errores (las máquinas pelean)
    if (tag === 'cel' && !only.length) for (const piso of [4, 5, 6, 7]) await p.evaluate(n => { const B = __babel, G = B.Game.G; G.floor = B.Game.floorPlan(n, 5); B.Game.enterRoom(G.floor.seq.findIndex(s => s.kind === 'fight')); B.Game.setControl('ai', 'ai'); for (let i = 0; i < 600; i++) B.Game.update(1 / 60); }, piso);
    await p.close();
  }
  ok(!errs.length, 'sin errores' + (errs.length ? ': ' + [...new Set(errs)].slice(0, 6).join(' | ') : ''));
  await b.close(); process.exit(bad ? 1 : 0);
})();
