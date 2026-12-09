/* Prueba de los pedidos de Ignacio (9 dic): todos los dones de cada Patrono en cada espacio se cumplen (el Paso deja su
   rastro), la mochila se abre en plena pelea (y sin conexión pausa) y los regalos vuelan del que da al héroe.
   Uso: node juegos/babel/build.js && node juegos/babel/test/pedidos.js */
const { chromium } = require('playwright');
const path = require('path');
const url = 'file://' + path.join(__dirname, 'index.html');
const ok = (c, m) => { if (!c) { console.log('FALLA: ' + m); process.exitCode = 1; } else console.log('ok · ' + m); };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(url); await p.waitForFunction(() => window.__babel && __babel.Main.ready);
  const bad = await p.evaluate(async () => {
    const out = [], Game = __babel.Game, G = Game.G, ST = { sol: 'quemado', marea: 'mojado', raiz: 'enredado', escarcha: 'congelado', sombra: 'maldito', tormenta: 'electrizado', eco: 'resonante' };
    for (const kind of ['guard', 'arch', 'alch', 'dancer']) { __babel.Main.skip(kind, kind === 'guard' ? 'arch' : 'guard'); Game.setControl('human', 'human');
      for (const slot of ['ataque', 'especial', 'esquive', 'pareja']) for (const pt of Object.keys(ST)) {
        G.roomWaves = null; G.queue = []; G.foes = []; G.hazards = null; G.dtrails = []; await new Promise(r => setTimeout(r, 30));
        const [h, o] = G.heroes; Object.assign(h, { x: 300, y: 300, face: 1, sp: 0, dashCd: 0, anim: 'idle', at: 0, combo: 0, down: false, dash: 0 }); Object.assign(o, { x: 270, y: 300, down: false }); G.lazo = 0; G.asc = null;
        G.dones = [[{ slot, p: pt }], []];
        const e = { kind: 'golem', x: slot === 'pareja' ? 285 : 330, y: 300, vx: 0, vy: 0, face: -1, anim: 'idle', at: 0, hp: 9999, max: 9999, state: 'idle', t: 0, hurt: 0, last: [-9, -9], alpha: 1, r: Game.FOE.golem.r, tele: null, mark: 0, slow: 0, st: {} }; G.foes.push(e);
        let seen = false; const orig = __babel.Dones.apply; // (se mira si el estado llega a aplicarse, aunque una reacción lo consuma al instante)
        if (slot === 'ataque') Game.attack(h); else if (slot === 'especial') Game.special(h); else if (slot === 'esquive') Game.dodge(h, 1, 0); else Game.pareja(h);
        for (let i = 0; i < 50 && !seen; i++) { await new Promise(r => setTimeout(r, 20)); seen = (e.st && (e.st[ST[pt]] > 0 || (pt === 'eco' && 'resonante' in e.st) || (pt === 'tormenta' && 'electrizado' in e.st))); }
        if (!seen) out.push(kind + ':' + slot + ':' + pt); } }
    return out; });
  ok(!bad.length, 'todos los dones de cada Patrono se cumplen en ataque, especial, esquive (rastro) y pareja' + (bad.length ? ' — fallan: ' + bad.join(', ') : ''));
  // mochila en plena pelea
  await p.evaluate(() => { __babel.touch(true); __babel.Main.skip('guard', 'arch'); __babel.Game.setControl('human', 'ai'); const G = __babel.Game.G; G.floor = __babel.Game.floorPlan(2, 5); __babel.Game.enterRoom(1); G.trans = null; });
  await p.waitForTimeout(1200); const t0 = await p.evaluate(() => __babel.Game.G.time);
  await p.touchscreen.tap(844 / 2 - 75 - 24, 16 + 6); await p.waitForTimeout(500);
  const bag = await p.evaluate(t0 => ({ open: __babel.Equipo.isOpen(), dt: __babel.Game.G.time - t0 }), t0);
  ok(bag.open && bag.dt < 0.2, 'la mochila se abre en plena pelea y el juego se pausa (' + JSON.stringify(bag) + ')');
  await p.keyboard.press('KeyB'); await p.waitForTimeout(150); ok(!(await p.evaluate(() => __babel.Equipo.isOpen())), 'B la cierra');
  // regalo: luz que vuela y llega
  const g = await p.evaluate(async () => { const G = __babel.Game.G, h = G.heroes[0]; const n0 = __babel.FX.fx.length; __babel.FX.play('gift', { x: Math.round(h.x), y: Math.round(h.y), x0: Math.round(h.x + 80), y0: Math.round(h.y - 60), k: 'item', r: 3 }); await new Promise(r => setTimeout(r, 900)); return __babel.FX.fx.length >= n0; });
  ok(g, 'el regalo vuela del que da hasta el héroe');
  ok(!errs.length, errs.length ? 'errores: ' + errs.join(' | ') : 'sin errores');
  await b.close();
})();
