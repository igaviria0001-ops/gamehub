// Fase 9 (Gráficos IV): capturas de los poderes y efectos, y que no haya errores.
// node juegos/babel/test/efectos.js [escena…]  → juegos/babel/test/shots/fx-*.png
// En la nube: NODE_PATH=/opt/npm-tools/node_modules PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const OUT = path.join(__dirname, 'shots'); fs.mkdirSync(OUT, { recursive: true });
const only = process.argv.slice(2);
const MOB = [844, 390, 3], PC = [1280, 720, 1];
(async () => {
  const b = await chromium.launch(); const errs = []; let fails = 0;
  async function page(vp) {
    const p = await b.newPage({ viewport: { width: vp[0], height: vp[1] }, deviceScaleFactor: vp[2], hasTouch: vp === MOB, isMobile: vp === MOB });
    p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.text()); });
    await p.goto('file://' + path.join(__dirname, 'index.html')); await p.waitForTimeout(1200);
    await p.evaluate(() => { const B = __babel; B.FX.frameTime = () => {}; B.FX.budget = 1; });
    return p;
  }
  // arma una sala con criaturas quietas en fila; deja todo congelado (hold) para avanzar a mano
  const SETUP = `(o => { const B = __babel, G = B.Game.G; B.touch(o.touch); B.Main.skip(o.k0 || 'guard', o.k1, false);
    G.floor = B.Game.floorPlan(o.piso || 1, 7); B.Game.enterRoom(o.sala || 2); B.Game.setControl('human', 'human');
    G.queue = []; G.foes = []; G.roomWaves = [[['golem', 0]], [['golem', 0]], [['golem', 0]], [['golem', 0]]]; G.wave = 1; G.cleared = false; G.trans = null; G.banner = null;
    const R = G.room, cx = R.RW / 2, cy = R.bounds[3] - 120;
    G.heroes[0].x = cx - 60; G.heroes[0].y = cy + 40; G.heroes[1].x = cx + 60; G.heroes[1].y = cy + 44; G.heroes.forEach(h => { h.vx = h.vy = 0; h.anim = 'idle'; h.inv = 0; });
    (o.foes || []).forEach((k, i) => { const F = B.Game.FOE[k]; G.foes.push({ kind: k, x: cx + (i - (o.foes.length - 1) / 2) * (o.gap || 52), y: cy - 10 + (i % 2) * 14, vx: 0, vy: 0, face: i % 2 ? -1 : 1, anim: 'idle', at: i * 0.3, hp: F.hp * 9, max: F.hp * 9, state: 'idle', t: -99, hurt: 0, last: [-9, -9], alpha: 1, r: F.r, tele: null, mark: 0, slow: 0, st: {} }); });
    B.hold = true; })`;
  const run = (p, n, dt = 1 / 60) => p.evaluate(([n, dt]) => { const B = __babel; for (let i = 0; i < n; i++) { B.Game.update(dt); } }, [n, dt]);
  const shot = async (p, name) => { await p.waitForTimeout(120); await p.screenshot({ path: path.join(OUT, 'fx-' + name + '.png') }); console.log('  ·', name); };
  const scenes = {
    // los siete estados (y ciego) en fila
    async estados(vp, tag) { const p = await page(vp);
      await p.evaluate(SETUP + `({ touch: ${vp === MOB}, foes: ['golem', 'mush', 'golem', 'mush', 'golem', 'mush', 'golem', 'mush'], gap: 50 })`);
      await p.evaluate(() => { const G = __babel.Game.G; ['quemado', 'mojado', 'electrizado', 'enredado', 'congelado', 'resonante', 'maldito', 'cegado'].forEach((s, i) => { G.foes[i].st = { [s]: 99 }; }); });
      await run(p, 40); await shot(p, 'estados-' + tag); await p.close(); },
    // golpes: normal, fuerte, crítico, con Patrono
    async golpes(vp, tag) { const p = await page(vp);
      await p.evaluate(SETUP + `({ touch: ${vp === MOB}, foes: ['golem', 'mush', 'golem', 'mush'], gap: 70 })`);
      await p.evaluate(() => { const B = __babel, G = B.Game.G, h = G.heroes[0]; G.dones[0] = [{ p: 'sol', slot: 'ataque' }];
        B.Game.damage(G.foes[0], 5, h, 0, {}); B.Game.damage(G.foes[1], 5, h, 0, { big: true }); B.Game.damage(G.foes[2], 5, h, 0, { crit: true, big: true }); B.Game.damage(G.foes[3], 5, h, 0, { slot: 'ataque', big: true }); });
      await run(p, 4); await shot(p, 'golpes-' + tag); await p.close(); },
    // especiales de los cuatro oficios
    async especiales(vp, tag) { const p = await page(vp);
      await p.evaluate(SETUP + `({ touch: ${vp === MOB}, k0: 'guard', k1: 'arch', foes: ['golem', 'mush', 'golem'], gap: 60 })`);
      await p.evaluate(() => { const B = __babel, G = B.Game.G; B.Game.special(G.heroes[0]); B.Game.special(G.heroes[1]); });
      await run(p, 34); await shot(p, 'muro-lluvia-' + tag);
      await run(p, 50); await shot(p, 'lluvia2-' + tag);
      await p.evaluate(SETUP + `({ touch: ${vp === MOB}, k0: 'alch', k1: 'dancer', foes: ['golem', 'mush', 'golem'], gap: 60 })`);
      await p.evaluate(() => { const B = __babel, G = B.Game.G; G.heroes[1].x = G.foes[1].x; G.heroes[1].y = G.foes[1].y + 20; B.Game.special(G.heroes[0]); B.Game.special(G.heroes[1]); B.Game.attack(G.heroes[0]); });
      await run(p, 20); await shot(p, 'caldero-torbellino-' + tag);
      await run(p, 14); await shot(p, 'caldero2-' + tag); await p.close(); },
    // reacciones y dones dúo
    async reacciones(vp, tag) { const p = await page(vp);
      await p.evaluate(SETUP + `({ touch: ${vp === MOB}, foes: ['golem', 'mush', 'golem', 'mush', 'golem', 'mush'], gap: 62 })`);
      await p.evaluate(() => { const B = __babel, G = B.Game.G, D = B.Dones, h = G.heroes[0], f = G.foes;
        G.dones = [[{ duo: D.DUO.find(d => d.id === 'bosque'), p: 'duo' }, { p: 'sol', slot: 'pasivo' }], [{ duo: D.DUO.find(d => d.id === 'vapor'), p: 'duo' }, { duo: D.DUO.find(d => d.id === 'granizo'), p: 'duo' }]];
        f[0].st = { enredado: 2 }; D.apply(f[0], 'quemado', h);
        f[1].st = { mojado: 2 }; D.apply(f[1], 'electrizado', h);
        f[2].st = { congelado: 2 }; B.Game.damage(f[2], 5, h, 0, { big: true });
        f[3].st = { mojado: 3 }; D.apply(f[3], 'quemado', h);
        f[5].st = { congelado: 3 }; D.apply(f[5], 'electrizado', h); });
      await run(p, 9); await shot(p, 'reacciones-' + tag); await run(p, 30); await shot(p, 'reacciones2-' + tag); await p.close(); },
    // caídas: se deshacen en pixeles
    async caidas(vp, tag) { const p = await page(vp);
      await p.evaluate(SETUP + `({ touch: ${vp === MOB}, piso: 1, foes: ['golem', 'mush', 'golem', 'mush'], gap: 70 })`);
      await p.evaluate(() => { const B = __babel, G = B.Game.G; G.foes.forEach(e => { e.hp = 1; B.Game.damage(e, 99, G.heroes[0], 0, { big: true }); }); });
      await run(p, 9); await shot(p, 'caidas-' + tag); await run(p, 18); await shot(p, 'caidas2-' + tag);
      for (const [piso, ks] of [[2, ['jackal', 'scarab', 'jackal']], [3, ['yaksha', 'macaque', 'yaksha']]]) {
        await p.evaluate(SETUP + `({ touch: ${vp === MOB}, piso: ${piso}, foes: ${JSON.stringify(ks)}, gap: 80 })`);
        await p.evaluate(() => { const B = __babel, G = B.Game.G; G.foes.forEach(e => { e.hp = 1; B.Game.damage(e, 99, G.heroes[0], 0, { big: true }); }); });
        await run(p, 12); await shot(p, 'caidas-p' + piso + '-' + tag); }
      await p.close(); },
    // un jefe que cae
    async jefe(vp, tag) { const p = await page(vp);
      await p.evaluate(SETUP + `({ touch: ${vp === MOB}, foes: [] })`);
      await p.evaluate(() => { const B = __babel, G = B.Game.G; B.Game.startBoss(); });
      await run(p, 200); await p.evaluate(() => { const B = __babel, G = B.Game.G, e = G.boss; e.hp = 1; B.Game.damage(e, 99, G.heroes[0], 0, { big: true }); });
      await run(p, 50); await shot(p, 'jefe-cae-' + tag); await run(p, 60); await shot(p, 'jefe-cae2-' + tag); await p.close(); },
    // la Ascensión doble en los tres mundos
    async ascension(vp, tag) { const p = await page(vp);
      for (const [piso, d0, d1] of [[1, 'sol', 'tormenta'], [2, 'marea', 'escarcha'], [3, 'raiz', 'sombra']]) {
        await p.evaluate(SETUP + `({ touch: ${vp === MOB}, piso: ${piso}, foes: ['golem', 'mush', 'golem', 'mush'], gap: 70 })`);
        await p.evaluate(([a, b]) => { const B = __babel, G = B.Game.G; G.dones = [[{ p: a, slot: 'ataque' }, { p: a, slot: 'especial' }], [{ p: b, slot: 'ataque' }]]; B.Game.ascension(); }, [d0, d1]);
        await run(p, 45); await shot(p, 'asc-p' + piso + '-' + tag); await run(p, 42); await shot(p, 'asc-golpe-p' + piso + '-' + tag); }
      await p.close(); },
    // botín, rayo de rareza, subir de nivel, aura mítica
    async botin(vp, tag) { const p = await page(vp);
      await p.evaluate(SETUP + `({ touch: ${vp === MOB}, foes: [] })`);
      await p.evaluate(() => { const B = __babel, G = B.Game.G, [a, b] = G.heroes; B.FX.play('beam', { x: a.x, y: a.y, r: 4 }); B.FX.play('levelup', { x: b.x, y: b.y, i: 1 });
        for (let i = 0; i < 8; i++) G.loot.push({ x: G.room.RW / 2 + (i - 4) * 14, y: a.y - 40, t: 0, kind: i % 3 ? 'gold' : 'part', vz: 0, z: 0 });
        G.eq[0] = Object.assign({}, G.eq[0], { cape: { id: 'x1', slot: 'cape', set: 'naga', rar: 4, lvl: 0, n: 'x' }, chest: { id: 'x2', slot: 'chest', set: 'naga', rar: 4, lvl: 0, n: 'x' } }); });
      await run(p, 40); await shot(p, 'botin-' + tag); await p.close(); },
    // muchos efectos a la vez: cuadros por segundo
    async carga(vp, tag) { const p = await page(vp);
      await p.evaluate(SETUP + `({ touch: ${vp === MOB}, foes: ['golem', 'mush', 'golem', 'mush', 'golem', 'mush', 'golem', 'mush'], gap: 44 })`);
      await p.evaluate(() => { const B = __babel, G = B.Game.G; ['quemado', 'mojado', 'electrizado', 'enredado', 'congelado', 'resonante', 'maldito', 'quemado'].forEach((s, i) => { G.foes[i].st = { [s]: 99 }; }); B.hold = false; B.Game.setControl('ai', 'ai'); G.heroes.forEach(h => h.inv = 0); });
      const fps = await p.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(); (function f() { n++; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else r(Math.round(n / 3)); })(); }));
      console.log('  · carga', tag, fps, 'cuadros/s (sin tarjeta gráfica), partículas', await p.evaluate(() => __babel.FX.parts.length)); await shot(p, 'carga-' + tag); await p.close(); },
  };
  for (const [name, fn] of Object.entries(scenes)) { if (only.length && !only.includes(name)) continue; console.log(name);
    for (const [vp, tag] of [[MOB, 'cel'], [PC, 'pc']]) { if (tag === 'pc' && !['estados', 'especiales', 'ascension', 'carga', 'reacciones'].includes(name)) continue;
      try { await fn(vp, tag); } catch (e) { fails++; console.log('  ✗', name, tag, e.message.split('\n')[0]); } } }
  const bad = errs.filter(e => !/favicon|GL Driver|GPU stall|willReadFrequently/i.test(e));
  console.log(bad.length ? 'ERRORES:\n' + [...new Set(bad)].slice(0, 12).join('\n') : 'sin errores'); await b.close(); process.exit(bad.length || fails ? 1 : 0);
})();
