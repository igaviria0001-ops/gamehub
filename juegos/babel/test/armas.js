/* Prueba de los TIPOS DE ARMA (pedido de Ignacio: «que cada tipo se vea y se juegue distinto»): los 16 tipos
   (4 por oficio) pegan, y cada uno hace lo suyo — el tridente arrastra y frena, la alabarda parte el piso, la guadaña
   barre atrás, los chakrams vuelven, los abanicos empujan, el urumi llega lejos, el incensario deja humo, la cerbatana
   envenena, las ánforas dejan charco grande, el arco largo atraviesa, la ballesta recarga y el arco escita tira tres.
   Uso: node juegos/babel/build.js && node juegos/babel/test/armas.js   (OUT=/tmp/ para la hoja de dibujos) */
const { chromium } = require('./util');
const path = require('path');
const url = 'file://' + path.join(__dirname, 'index.html'), OUT = process.env.OUT || require('os').tmpdir() + '/';
const ok = (c, m) => { if (!c) { console.log('FALLA: ' + m); process.exitCode = 1; } else console.log('ok · ' + m); };
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 844, height: 390 } })).newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/willReadFrequently/.test(m.text())) errs.push(m.text()); });
  await p.goto(url); await p.waitForFunction(() => window.__babel && __babel.Main.ready);
  // cada prueba: el héroe 0 con el arma, muñecos quietos alrededor, un golpe (o el fuerte) y lo que pasó
  const run = (kind, wt, big, setup) => p.evaluate(async ([kind, wt, big, setup]) => {
    const { Game, Equipo } = __babel, G = Game.G; __babel.Main.skip(kind, kind === 'guard' ? 'arch' : 'guard'); Game.setControl('human', 'human'); Game.enterRoom(0); G.trans = null;
    G.eq[0] = { weapon: Equipo.make('jardines', 'weapon', 1, wt) }; Equipo.sync(0); const h = G.heroes[0], o = G.heroes[1]; o.x = 100; o.y = 380; h.x = 336; h.y = 300; h.face = 1; h.anim = 'idle'; h.cd = 0;
    const dummy = (dx, dy) => { const e = { kind: 'golem', x: h.x + dx, y: h.y + (dy || 0), vx: 0, vy: 0, face: -1, anim: 'idle', at: 0, hp: 5000, max: 5000, state: 'stun', t: 0, hurt: 0, last: [-9, -9], alpha: 1, r: 13, tele: null, mark: 0, slow: 0 }; G.foes.push(e); return e; };
    const F = (setup || [[40, 0]]).map(([dx, dy]) => dummy(dx, dy)); const hp0 = F.map(e => e.hp), x0 = F.map(e => e.x);
    if (big) { h.combo = 2; h.comboT = G.time; } Game.attack(h);
    const out = { shots: [], pools: 0, smoke: 0, maxRing: 0, reload: 0 };
    const t0 = G.time, mx = F.map(() => 0); for (let i = 0; i < 600 && G.time - t0 < 1.25; i++) { await new Promise(r => setTimeout(r, 20)); F.forEach((e, k) => { mx[k] = Math.max(mx[k], e.slow || 0); }); // (1,25 s de juego, tarde lo que tarde la máquina)
      for (const s of G.shots) { if (!out.shots.includes(s.k + (s.amph ? '+amph' : '') + (s.bolt ? '+bolt' : ''))) out.shots.push(s.k + (s.amph ? '+amph' : '') + (s.bolt ? '+bolt' : '')); if (s.k === 'ring') out.maxRing = Math.max(out.maxRing, Math.abs(s.x - h.x)); }
      out.arrows = Math.max(out.arrows || 0, G.shots.filter(s => s.k === 'arrow').length); out.pools = Math.max(out.pools, G.pools.length); out.smoke = Math.max(out.smoke, G.pools.filter(q => q.k === 'smoke').length); out.reload = Math.max(out.reload, h.reloadT || 0);
      if (G.shots.some(s => s.k === 'arrow' && s.pierceN > 0)) out.pierceN = 1; out.vx = F.map((e, k) => Math.max((out.vx || [])[k] || 0, Math.round(e.vx))); }
    out.dmg = F.map((e, k) => Math.round(hp0[k] - e.hp)); out.dx = F.map((e, k) => Math.round(e.x - x0[k])); out.slow = mx.map(v => +v.toFixed(2)); out.ven = F.map(e => !!(e.st && e.st.envenenado > 0)); out.blind = F.map(e => !!(e.st && e.st.cegado > 0));
    out.ringBack = !G.shots.some(s => s.k === 'ring'); out.anim = h.anim; out.wpn = Game.wpn(h); G.foes = []; G.shots = []; G.pools = []; return out; }, [kind, wt, big, setup]);
  // GUARDIÁN
  let r = await run('guard', 0, false); ok(r.wpn === 'lanza' && r.dmg[0] > 0, 'lanza: pega (' + r.dmg + ')');
  r = await run('guard', 1, false, [[40, 0], [40, 24]]); ok(r.wpn === 'tridente' && r.dmg[0] > 0 && r.dmg[1] > 0, 'tridente: pega más ancho (' + r.dmg + ')');
  r = await run('guard', 1, true, [[50, 0]]); ok(r.dmg[0] > 0 && r.dx[0] < 0 && r.slow[0] > 0, 'tridente: el golpe fuerte arrastra y frena (dx ' + r.dx + ', freno ' + r.slow + ')');
  r = await run('guard', 2, true, [[40, 0], [110, 0]]); ok(r.wpn === 'alabarda' && r.dmg[1] > 0, 'alabarda: el golpe fuerte parte el piso y alcanza lejos (' + r.dmg + ')');
  r = await run('guard', 3, false, [[-20, 0]]); ok(r.wpn === 'guadana' && r.dmg[0] > 0, 'guadaña: barre también atrás (' + r.dmg + ')');
  r = await run('guard', 3, true, [[0, -40], [-50, 0]]); ok(r.dmg[0] > 0 && r.dmg[1] > 0, 'guadaña: el fuerte, en círculo (' + r.dmg + ')');
  // DANZANTE
  r = await run('dancer', 0, false); ok(r.wpn === 'espadas' && r.dmg[0] > 0, 'espadas: pegan (' + r.dmg + ')');
  r = await run('dancer', 1, false, [[90, -2]]); ok(r.wpn === 'chakram' && r.shots.includes('ring') && r.dmg[0] > 0 && r.ringBack && r.maxRing > 60, 'chakram: sale, pega y vuelve (' + r.dmg + ', llegó a ' + Math.round(r.maxRing) + ' px)');
  r = await run('dancer', 2, false, [[60, 0]]); ok(r.wpn === 'abanicos' && r.shots.includes('gust') && r.vx[0] > 60, 'abanicos: la ráfaga empuja (velocidad ' + r.vx + ')');
  r = await run('dancer', 3, false, [[72, 0]]); ok(r.wpn === 'urumi' && r.dmg[0] > 0, 'urumi: llega lejos (' + r.dmg + ')');
  // ALQUIMISTA
  r = await run('alch', 0, false, [[80, 0]]); ok(r.wpn === 'frascos' && r.shots.includes('flask') && r.pools >= 1, 'frascos: charco de veneno (' + r.dmg + ')');
  r = await run('alch', 1, false, [[36, 0]]); ok(r.wpn === 'incensario' && r.dmg[0] > 0 && r.smoke >= 1, 'incensario: pega de cerca y deja humo (' + r.dmg + ', humo ' + r.smoke + ')');
  r = await run('alch', 2, false, [[120, 0]]); ok(r.wpn === 'cerbatana' && r.shots.includes('dart') && r.ven[0], 'cerbatana: el dardo envenena (' + r.dmg + ')');
  r = await run('alch', 3, false, [[100, 0], [130, 10]]); ok(r.wpn === 'anforas' && r.shots.includes('flask+amph') && r.dmg[0] > 0 && r.dmg[1] > 0, 'ánforas: golpe y charco grandes (' + r.dmg + ')');
  // ARQUERA
  r = await run('arch', 0, false, [[150, 0]]); ok(r.wpn === 'arco' && r.dmg[0] > 0, 'arco: la flecha pega (' + r.dmg + ')');
  r = await run('arch', 1, false, [[120, 0], [170, 0]]); ok(r.wpn === 'largo' && r.pierceN && r.dmg[0] > 0 && r.dmg[1] > 0, 'arco largo: la flecha atraviesa a uno (' + r.dmg + ')');
  r = await run('arch', 3, false, [[140, 0]]); ok(r.wpn === 'escita' && r.arrows >= 3, 'arco escita: tres flechas en abanico (' + r.arrows + ')');
  const cb = await p.evaluate(async () => { const { Game, Equipo } = __babel, G = Game.G; __babel.Main.skip('arch', 'guard'); Game.setControl('human', 'human'); Game.enterRoom(0); G.trans = null;
    G.eq[0] = { weapon: Equipo.make('jardines', 'weapon', 1, 2) }; Equipo.sync(0); const h = G.heroes[0]; h.x = 300; h.y = 300; let rl = 0, bolt = false;
    for (let i = 0; i < 3; i++) { Game.attack(h); for (let k = 0; k < 30 && h.anim === 'shoot'; k++) { await new Promise(r => setTimeout(r, 20)); if (G.shots.some(s => s.bolt)) bolt = true; } await new Promise(r => setTimeout(r, 40)); }
    rl = h.reloadT || 0; return { rl: +rl.toFixed(2), bolt, wpn: Game.wpn(h) }; });
  ok(cb.wpn === 'ballesta' && cb.bolt && cb.rl > 0, 'ballesta: virotes y recarga a los tres (' + JSON.stringify(cb) + ')');
  // los dibujos: 16 armas en la hoja
  const url2 = await p.evaluate(() => { const H = __babel.Hero, c = document.createElement('canvas'), S = 2; c.width = 8 * 128 * S; c.height = 4 * 104 * S; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = '#5a5248'; g.fillRect(0, 0, c.width, c.height);
    ['guard', 'arch', 'alch', 'dancer'].forEach((k, r) => { for (let w = 0; w < 4; w++) { const set = H.get(k, 0, { weapon: 1, wt: w }); [['idle', 0], [k === 'arch' ? 'shoot' : 'a2', 2]].forEach(([a, f], j) => g.drawImage(set[a][Math.min(f, set[a].length - 1)].r, (w * 2 + j) * 128 * S, r * 104 * S, 128 * S, 104 * S)); } });
    return c.toDataURL(); });
  require('fs').writeFileSync(OUT + 'armas-hoja.png', Buffer.from(url2.split(',')[1], 'base64'));
  { const fr = await p.evaluate(() => { const { Game, Modos, Main } = __babel, G = Game.G, h0 = window.__babel.hold; window.__babel.hold = true; Main.stage = 0; const s = Modos.corta(['dancer', 'alch'], 3); s.modo = null; if (s.eq[1].weapon) s.eq[1].weapon.wt = 0; Game.startRun(s.kinds, s); G.demo = false; Game.setControl('ai', 'ai'); G.demo = false; G.trans = null; Game.enterRoom(G.floor.seq.find(x => x.kind === 'boss').id); G.trans = null; let mal = 0, fr = 0; for (let i = 0; i < 1500; i++) { Game.update(1 / 60); for (const q of G.shots.concat(G.pools)) { if (q.k === 'flask') fr++; if (!Number.isFinite(q.x + q.y)) mal++; } } window.__babel.hold = h0; return [mal, fr]; }); ok(fr[0] === 0 && fr[1] > 0, 'la Alquimista le atina a la Naga: ningún frasco sale sin rumbo (' + fr.join(' de ') + ')'); }
  ok(!errs.length, errs.length ? 'errores: ' + errs.slice(0, 3).join(' | ') : 'sin errores');
  await b.close();
})();
