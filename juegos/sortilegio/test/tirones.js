// TIRONES — ¿algo se pinta de golpe en plena partida? Celular simulado (CPU ×4). Para cada escena: después de la entrada, ningún cuadro
// debe crear lienzos grandes (más de 120 000 puntos), y los momentos que antes congelaban (cambio de estación, puente, puerta) no deben
// pasar de 2,5 veces el cuadro normal más 60 ms (el margen es de la máquina de la nube, sin tarjeta gráfica).
// Uso: node test/tirones.js            ·  SOLO=c11 node test/tirones.js  ·  HTML=otra.html para comparar versiones
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const browser = await chromium.launch(), file = process.env.HTML ? path.resolve(process.env.HTML) : path.resolve(__dirname, 'index.html'); let mal = 0;
  const E = [['c11 baja el puente de luz', { camp: 10 }, 'door'], ['c2 se abre la puerta', { camp: 1 }, 'door'], ['c5 baja el puente', { camp: 4 }, 'door'], ['Itsukushima cambia la estación', { duel: 'miyajima' }, 'season'], ['c19 cambia la estación', { camp: 18 }, 'season'], ['c19 se abre la cerca', { camp: 18 }, 'door'], ['c22 baja el puente', { camp: 21 }, 'door'], ['Páramo, duelo', { duel: 'paramo' }, ''], ['Islas, tormenta', { duel: 'islas' }, '']];
  E.push(['c27 jugando (hilo y hoplitas)', { camp: 26 }, ''], ['c27 se arma el puente', { camp: 26 }, 'door'], ['c27 se parte el piso', { camp: 26 }, 'crumble']);
  if (process.env.MAS) E.push(...process.env.MAS.split(',').map(n => ['c' + (+n + 1), { camp: +n }, '']));
  if (process.env.ARENAS) E.push(...process.env.ARENAS.split(',').map(a => ['duelo en ' + a, { duel: a }, 'evento'])); // ARENAS=delos,argo… con su evento andando
  for (const [name, what, act] of E) {
    if (process.env.SOLO && !process.env.SOLO.split(',').some(q => name.includes(q))) continue;
    const ctx = await browser.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1.6, isMobile: true, hasTouch: true }), page = await ctx.newPage(), errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.addInitScript(() => { window.__big = []; const P = HTMLCanvasElement.prototype, g = P.getContext; P.getContext = function (...a) { const c = this; if (!c.__v) { c.__v = 1; Promise.resolve().then(() => { if (c.width * c.height > 120000) window.__big.push(c.width + 'x' + c.height); }); } return g.apply(c, a); }; });
    await page.goto('file://' + file); await page.waitForTimeout(500);
    const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    const r = await page.evaluate(async ([what, act]) => {
      const seen = performance.now(); Game.setQuality('media', true); const chars = ['candela', 'yuma'];
      if (what.camp != null) Game.start('camp', 0, { level: what.camp, chars }); else Game.start('duel', 0, { arena: what.duel, chars, level: 1 }); UI.show(null, false); const G = Game.G; G.paused = false;
      const cv = document.getElementById('game').getContext('2d'), oR = Art.render; let ms = 0; Art.render = function (...a) { const t = performance.now(), q = oR.apply(this, a); cv.getImageData(0, 0, 1, 1); ms += performance.now() - t; return q; };
      const frame = () => new Promise(q => requestAnimationFrame(q)); let n = 0; while ((G.state !== 'play' || (typeof Warm !== 'undefined' && Warm.left)) && n++ < 900) { if (typeof Warm !== 'undefined') Warm.step(G, 400); await frame(); }
      const warm = Math.round(performance.now() - seen); for (const m of G.mages) m.maxHp = m.hp = 99999; G.T.fire.fill(0); await frame(); window.__big.length = 0;
      const L = [], go = async k => { for (let i = 0; i < k; i++) { ms = 0; await frame(); L.push(ms); } }; await go(14); const base = L.slice(2).sort((a, b) => a - b)[6]; const from = L.length;
      if (act === 'evento') G.ev.next = 0.05;
      if (act === 'door') { const o = G.objs.find(q => (q.t === 'door' || q.t === 'bridge') && !q.open); o.cond = () => true; } if (act === 'crumble') { const o = G.objs.find(q => q.t === 'crumble'); G.cs.st = 5; G.objs[5].down = true; G.mages.forEach((m, i) => { m.ctrl = null; m.x = 2300 + i * 80; m.y = 440; }); for (const i of G.objs[5].cells) G.T.base[i] = TT.BRIDGE; Game.cam.x = 2200; o.v = o.time - 0.35; } if (act === 'season') { const p = G.sea.panels[Seasons.panelAt(G, Game.cam.x)]; Seasons.set(G, p.k, SEASON_ORDER[(SEASON_ORDER.indexOf(p.s) + 1) % 4]); }
      await go(act === 'crumble' ? 60 : act ? 26 : 60); return { base: Math.round(base), peor: Math.round(Math.max(...L.slice(from))), big: window.__big.slice(), warm, st: G.state };
    }, [what, act]);
    const ok = !r.big.length && r.peor < r.base * 2.5 + 60 && !errs.length; if (!ok) mal++;
    console.log((ok ? 'OK  ' : 'MAL ') + name.padEnd(34) + ` normal ${r.base} ms · peor ${r.peor} ms · lienzos grandes en plena partida: ${r.big.length ? r.big.join(' ') : 0} · listo a los ${(r.warm / 1000).toFixed(1)} s` + (errs.length ? ' · ' + errs[0] : ''));
    await ctx.close();
  }
  await browser.close(); process.exitCode = mal ? 1 : 0;
})();
