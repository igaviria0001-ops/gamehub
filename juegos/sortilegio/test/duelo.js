// DUELO — mide quién le gana a quién: personas simuladas (test/persona.js) y niveles de la máquina.
//   A=habil B=4 R=4 node test/duelo.js            → persona hábil contra Maestro, todos los magos de los dos lados
//   A=3 B=4 CA=tatacoa CB=yuma,tota ARENAS=paramo,cano R=10
// A y B: «nuevo», «normal», «habil» (persona) o 0–4 (nivel de la máquina). CA/CB: magos de cada lado. R: rondas por pareja.
// («4v» = el Maestro de antes del 16 dic 2026, que hoy es el compañero de la campaña.)
// MODE=tejo|hunt|altar|sumo: en otros modos (MUESTRA=60: solo unas parejas al azar).
// POR=A|B: tabla por mago de ese lado. PRE: código que corre antes (para probar números sin compilar). HTML: otra versión compilada.
const { chromium } = require('playwright');
const path = require('path');
const { MANOS, instala } = require('./persona.js');
(async () => {
  const E = process.env, browser = await chromium.launch(), page = await (await browser.newContext({ viewport: { width: 400, height: 300 } })).newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await page.goto('file://' + (E.HTML ? path.resolve(E.HTML) : path.resolve(__dirname, 'index.html'))); await page.waitForTimeout(600);
  await page.evaluate(instala); if (E.PRE) await page.evaluate(E.PRE);
  const list = v => (v ? v.split(',') : null);
  const r = await page.evaluate(([MANOS, A, B, CA, CB, R, ARS, MUESTRA, MODE]) => {
    Game.G.paused = true; const C = CHAR_ORDER, as = CA || C, bs = CB || C, arenas = ARS || ARENA_ORDER; let pairs = []; for (const a of as) for (const b of bs) if (a !== b) pairs.push([a, b]);
    if (MUESTRA) { const q = makeRng(7); pairs = pairs.map(p => [q(), p]).sort((x, y) => x[0] - y[0]).map(p => p[1]).slice(0, MUESTRA); }
    const pc = [{}, {}], add = (k, c, w) => { const o = (pc[k][c] = pc[k][c] || [0, 0]); o[0] += w; o[1]++; }; let win = 0, n = 0; const len = [], st = [0, 1].map(() => ({ dmg: 0, casts: 0, fusions: 0, absorbs: 0, hp: 0, dash: 0, graze: 0, mueve: 0, gran: 0, t: 0 })), t0 = performance.now(); let ar = 0;
    const put = (k, v) => { if (MANOS[v]) { Game.G.mages[k].ctrl = null; Persona.pon(k, MANOS[v]); } else { Persona.pon(k, null); const M = v === '4v' ? 0 : 1, b = +v[0] >= 4 && M && typeof Maestro !== 'undefined' ? new Maestro(Game.G.mages[k].cid) : new Bot(+v[0]); Game.G.mages[k].ctrl = b; Game.G.mages[k].dmgOut = BOT_LV[b.lv].dmg; } };
    for (let r = 0; r < R; r++) for (const [a, b] of pairs) {
      const sw = (r + ar) % 2, ka = sw ? 1 : 0, kb = 1 - ka, chars = sw ? [b, a] : [a, b]; Game.start(MODE, 2, { chars, wins: 1, arena: arenas[ar++ % arenas.length] }); const G = Game.G; G.paused = true; put(ka, A); put(kb, B); G.introT = 0; G.countT = 0.1;
      Game.tap = e => { if (e.type === 'dash') st[e.who === ka ? 0 : 1].dash++; };
      let t = 0; while (G.state !== 'roundEnd' && t < (MODE === 'duel' ? 90 : 240)) { Game.advance(0.25); t += 0.25; if (G.state === 'play') { st[0].mueve += G.mages[ka].moving * 0.25; st[1].mueve += G.mages[kb].moving * 0.25; } }
      const w = G.roundWinner === ka ? 1 : G.roundWinner === kb ? 0 : 0.5; win += w; n++; add(0, a, w); add(1, b, 1 - w); len.push(G.roundT);
      for (const [k, q] of [[ka, 0], [kb, 1]]) { const m = G.mages[k], s = st[q]; s.dmg += m.stats.dmg; s.casts += m.stats.casts; s.fusions += m.stats.fusions; s.absorbs += m.stats.absorbs; s.graze += m.stats.grazes; s.gran += m.stats.gran; s.hp += m.hp / m.maxHp; s.t += G.roundT; }
    }
    Game.tap = null; len.sort((a, b) => a - b); const por = k => Object.fromEntries(Object.entries(pc[k]).map(([c, v]) => [c, Math.round(v[0] / v[1] * 100)]));
    return { gana: +(win / n * 100).toFixed(1), n, err: +(100 * Math.sqrt(0.25 / n)).toFixed(1), dura: Math.round(len[len.length >> 1]), porA: por(0), porB: por(1), st: st.map(s => ({ dps: +(s.dmg / s.t).toFixed(1), castMin: Math.round(s.casts / s.t * 60), fusMin: +(s.fusions / s.t * 60).toFixed(1), gran: +(s.gran / n).toFixed(2), bebe: +(s.absorbs / n).toFixed(2), esqMin: +(s.dash / s.t * 60).toFixed(1), roces: +(s.graze / n).toFixed(1), vel: Math.round(s.mueve / s.t), vida: Math.round(s.hp / n * 100) })), s: Math.round((performance.now() - t0) / 1000) };
  }, [MANOS, E.A || 'habil', E.B || '4', list(E.CA), list(E.CB), +(E.R || 1), list(E.ARENAS), +(E.MUESTRA || 0), E.MODE || 'duel']);
  const fmt = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([c, v]) => c + ' ' + v).join(' · ');
  console.log(`${E.A || 'habil'} gana ${r.gana} % (±${r.err}) a ${E.B || 4} · n ${r.n} · ronda ${r.dura} s · ${r.s} s de cómputo`);
  if (!E.POR || /A/.test(E.POR)) console.log('  por mago de A:', fmt(r.porA)); if (!E.POR || /B/.test(E.POR)) console.log('  por mago de B:', fmt(r.porB));
  if ((E.A || 'habil') === (E.B || '4') && !E.CA && !E.CB) console.log('  los dos lados juntos:', fmt(Object.fromEntries(Object.keys(r.porA).map(c => [c, Math.round((r.porA[c] + r.porB[c]) / 2)]))));
  if (E.ST) for (const s of r.st) console.log('  ', JSON.stringify(s));
  if (errors.length) console.log('ERR', errors.slice(0, 3).join(' | ')); await browser.close();
})();
