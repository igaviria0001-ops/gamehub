// PUNTERÍA — ¿le da cada poder a alguien que camina normal (sin esquivar a propósito)? Una persona (teclado, apuntado de persona) lanza
// cada hechizo a distintas distancias, parada o caminando para cualquier lado; el rival pasea: cambia de rumbo cada 0,4–1,3 s.
// Uso: N=120 node test/punteria.js   (FILTRO=Plasma,Brasa · DASH=1 el rival además esquiva como una persona · CAMPO=1 con los obstáculos del páramo)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const E = process.env, browser = await chromium.launch(), page = await (await browser.newContext({ viewport: { width: 400, height: 300 } })).newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message)); await page.goto('file://' + (E.HTML ? path.resolve(E.HTML) : path.resolve(__dirname, 'index.html'))); await page.waitForTimeout(600); if (E.PRE) await page.evaluate(E.PRE);
  const r = await page.evaluate(([N, F, CAMPO, DASH]) => {
    Game.G.paused = true; const L = []; for (const el of EL) for (const lv of [0, 1]) if (!['wall'].includes(SPELLS[el][lv].kind)) L.push({ n: SPELLS[el][lv].name, S: SPELLS[el][lv], els: [el, el === 'fire' ? 'water' : 'fire'], lv }); for (const k of FUSION_ORDER) L.push({ n: FUSIONS[k].name, S: FUSIONS[k], els: k.split('+'), lv: 2 });
    const aim0 = Mage.prototype.aim; Mage.prototype.aim = function (...a) { const r = aim0.apply(this, a); if (this.casting) this._ultA = r.ang; return r; };
    const cast0 = Spells.cast; Spells.cast = function (G, m, ...a) { m._ultA = null; return cast0(G, m, ...a); };
    const R = makeRng(11), read0 = Input.read; let ins = [null, null]; Input.read = i => ins[i] || read0(i); const out = [], dueño = { 'fire+bolt': 'galeras', 'wind+plant': 'yoshino' };
    const rumbo = () => { const k = (R() * 9) | 0; return k === 8 ? [0, 0] : [Math.cos(k * Math.PI / 4), Math.sin(k * Math.PI / 4)]; };
    for (const q of L) { if (F && !F.some(f => q.n.includes(f))) continue; const bins = [[0, 0], [0, 0], [0, 0]]; let hits = 0, dmg = 0, err = 0, ne = 0;
      for (let t = 0; t < N; t++) {
        Game.start('duel', 2, { chars: [dueño[q.els.join('+')] || 'yuma', 'candela'], wins: 1, arena: 'paramo' }); const G = Game.G; G.paused = true; G.introT = 0; G.countT = 0; G.state = 'play'; G.runeT = 99; const T = G.T; if (!CAMPO) { for (let i = 0; i < T.n; i++) { T.base[i] = TT.DIRT; T.wall[i] = 0; } G.sources = []; }
        const [m, u] = G.mages; m.hands.forEach((h, k) => { h.el = h.nat = q.els[k]; }); m.hp = m.maxHp = u.hp = u.maxHp = 9999; const S = q.S, far = Math.min(430, ({ proj: S.speed * S.life * 0.9, cone: 170, frost: S.range, wave: S.range, beam: 430, prism: S.len, sunray: S.len, comet: S.dist, thorns: S.len, sandstorm: 150, bloom: 100, mines: 190, wisps: 230 })[S.kind] || S.range || 400), near = Math.min(110, far * 0.6);
        const d = near + (far - near) * R(), a = R() * TAU, cx = T.W / 2, cy = T.H / 2; m.x = cx - Math.cos(a) * d / 2; m.y = cy - Math.sin(a) * d / 2; u.x = cx + Math.cos(a) * d / 2; u.y = cy + Math.sin(a) * d / 2;
        let mv = [0, 0], uv = rumbo(), mt = 0, ut = 0.4 + R() * 0.9; const im = { mx: 0, my: 0, h: [false, false], dash: false }, iu = { mx: 0, my: 0, h: [false, false], dash: false }; ins = [im, iu]; if (R() < 0.75) mv = rumbo(); mt = 0.4 + R();
        Game.tap = e => { if (e.type === 'cast' && e.who === 0) { const A = m._ultA; if (A != null) { const er = Math.abs(angDiff(A, Math.atan2(u.y - m.y, u.x - m.x))); ne++; if (er > 0.5) err++; } else { ne++; err += 1; } } };
        let got = 0, t0 = 0.35, hold = q.lv === 1 ? HOLD_FULL * (m.tr.chargeMul || 1) + 0.05 : 0.1, dd = 0; const hu = u.hurt; u.hurt = function (G2, v, src) { if (src && src.by === 0 && !src.dot) { got += v; } else if (src && src.by === 0 && src.el !== 'mist') dd += v; return hu.call(this, G2, 0.0001, src); }; m.hurt = () => 0;
        const fin = S.kind === 'storm' || S.kind === 'bog' || S.kind === 'turret' || S.kind === 'sunflower' || S.kind === 'tesla' || S.kind === 'cloud' ? 5 : 2.6;
        for (let s = 0; s < fin * 120; s++) { const tt = s / 120; mt -= 1 / 120; ut -= 1 / 120; if (mt <= 0) { mt = 0.4 + R() * 0.9; mv = rumbo(); } if (ut <= 0) { ut = 0.4 + R() * 0.9; uv = rumbo(); }
          const bx = Math.min(u.x, T.W - u.x), by = Math.min(u.y, T.H - u.y); if (bx < 90) uv = [u.x < 300 ? 1 : -1, uv[1]]; if (by < 90) uv = [uv[0], u.y < 300 ? 1 : -1];
          im.mx = mv[0]; im.my = mv[1]; iu.mx = uv[0]; iu.my = uv[1]; iu.dash = false; if (DASH && tt > t0 + hold) { for (const s2 of G.spells) if (s2.team === 0 && !s2._dv && s2.age > 0.3 && R() < 0.02) { s2._dv = 1; iu.dash = true; } }
          const on = tt >= t0 && tt < t0 + hold; im.h[0] = on; im.h[1] = on && q.lv === 2; Game.step(1 / 120); }
        const ok = got > 0.5 || dd > 4; if (ok) hits++; dmg += got + dd; const b = bins[Math.min(2, Math.floor((d - near) / (far - near + 0.01) * 3))]; b[1]++; if (ok) b[0]++; }
      out.push([q.n, Math.round(hits / N * 100), ...bins.map(b => Math.round(b[0] / Math.max(1, b[1]) * 100)), +(dmg / N).toFixed(1), q.els.slice(0, q.lv === 2 ? 2 : 1).join('+'), q.S.kind, ne + ' tiros']); }
    return out.sort((a, b) => a[1] - b[1]);
  }, [+(E.N || 100), E.FILTRO ? E.FILTRO.split(',') : null, !!E.CAMPO, !!E.DASH]);
  console.log('poder'.padEnd(22), '%le da', 'cerca', 'medio', 'lejos', 'daño/tiro'); for (const q of r) console.log(q[0].padEnd(22), String(q[1]).padStart(5), String(q[2]).padStart(6), String(q[3]).padStart(5), String(q[4]).padStart(5), String(q[5]).padStart(8), ' ', q[6], q[7]);
  console.log('ERR', errors.slice(0, 3).join(' | ') || 'ninguno'); await browser.close();
})();
