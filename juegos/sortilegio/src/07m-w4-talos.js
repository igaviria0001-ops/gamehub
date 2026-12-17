/* =========================================================================
   MUNDO 4 · JEFES — fábrica común y c29 «Talos».
   Los jefes no mueren: al quedar sin vida recuerdan quiénes eran (`paz`) y
   suben al cielo como constelación; a los 4 s se acaba la pelea.

   TALOS: gigante de bronce. De pie casi nada le duele: hay que pasarle el
   hilo TRES veces por las piernas; cae y queda a la vista el clavo del
   talón. Tres caídas, y cada vez se levanta distinto:
     1. pisotones y rocas · 2. al rojo vivo (el agua lo enfría: frágil y
     con dos vueltas basta) · 3. además salta.
   ========================================================================= */
(() => {
  const { rect, isla, S, pop, snd, foes, say, wave, barrer, hilo } = W4, solo = G => (G.players === 1 ? 0.75 : 1);
  /* ---------- fábrica de jefes ---------- */
  W4.jefe = function (G, k, x, y, o = {}) {
    const D = Camp.BOSS[k], b = new Unit(x, y, D.r, 9); Object.assign(b, { w4: 1, w4boss: k, boss: k, D, idx: -1, hp: D.hp * solo(G), maxHp: D.hp * solo(G), shield: 0, maxShield: 0, t: 0, phase: 0, knockMul: 0, el: D.el, keep: true, paz: 0, nd: 0 }, o);
    b.stun = () => {}; b.root = () => {}; b.slow = () => {};
    b.hurt = function (G2, dmg, src = {}) { if (!this.alive || dmg <= 0 || this.paz > 0 || this.inmune) return 0; const d = dmg * (this.hurtK ? this.hurtK(G2, src) : 1); if (d <= 0) return 0; const v0 = this.hp; this.hp = Math.max(this.piso || 0, this.hp - d); this.flash = 0.1; if (src.by >= 0 && G2.mages[src.by]) { G2.mages[src.by].stats.dmg += d; G2.mages[src.by].gainEmb(G2, d * 0.3); }
      G2.events.push({ type: 'hurt', x: this.x + (this.hx || 0), y: this.y - 40 + (this.hy || 0), dmg: d, el: src.el, dot: !!src.dot, who: -1, unit: this }); if (this.onHurt) this.onHurt(G2, v0 - this.hp, src);
      if (this.hp <= 0 && !(this.paz > 0)) { if (this.onZero && this.onZero(G2) === false) return d; W4.paz(G2, this); } return d; };
    return b;
  };
  W4.paz = function (G, b, cons) { b.paz = 0.01; b.tele = null; b.untargetable = true; b.hp = 0; G.cs.cae = null; for (const u of foes(G)) if (u !== b && !u.boss) u.hurt(G, 999, { by: 0, el: 'light', hilo: 1, dot: 1 }); G.spells = G.spells.filter(s => s.team !== 9); G.slow = 1.2; G.events.push({ type: 'bossDown', x: b.x, y: b.y, k: b.boss }); snd(G, 'dawnW', b.x, b.y); for (const m of G.mages) if (m.alive) m.iframes = 6; };
  W4.pazStep = function (G, b, dt, k) { b.paz += dt; b.vx = b.vy = 0; if (b.paz > 1.5 && !b.ast) { b.ast = 1; G.events.push({ type: 'w4estrellas', x: b.x, y: b.y - 120, k }); } if (b.paz > 4.6) b.alive = false; };
  // cámara de jefe: de más lejos y tan arriba como haga falta para que se le vea la cabeza, sin sacar a los magos
  W4.camJefe = (G, v, zk, alto) => { if (isTouch()) zk *= 0.86; const b = G.boss, hh = v.vis(v.z * zk); let dy = -70; if (b) { const top = b.y - alto - 60; dy = clamp(top + hh - v.y, -300, 0); dy = Math.max(dy, v.y1 + 110 - hh - v.y); } return { zk, dy, arr: 300 }; };
  const cerca = (G, b) => { let t = null, bd = 1e9; for (const m of G.mages) if (m.alive && !(m.st.hidden > 0)) { const d = hypot(m.x - b.x, m.y - b.y); if (d < bd) { bd = d; t = m; } } return [t, bd]; }; W4.cerca = cerca;
  // golpe en círculo (elipse) con aviso ya dado
  W4.golpe = function (G, x, y, R, dmg, kn, el = 'earth') { for (const m of G.mages) if (m.alive && hypot(m.x - x, (m.y - y) * 1.25) < R + m.r * 0.4) { m.hurt(G, dmg * (G.biteMul || 1), { by: -1, el }); m.knock(m.x - x || 1, m.y - y, kn); } };
  // onda que crece: G.cs.on = [{x,y,r,R,v,dmg,h}] (se pasa con el impulso o quedándose lejos)
  W4.onda = (G, x, y, R, v = 400, dmg = 10, el = 'earth') => { (G.cs.on = G.cs.on || []).push({ x: Math.round(x), y: Math.round(y), r: 60, R, v, dmg, h: 0, el }); };
  W4.ondaStep = function (G, dt) { const L = G.cs.on; if (!L) return; for (let k = L.length - 1; k >= 0; k--) { const q = L[k]; q.r += q.v * dt; for (const m of G.mages) if (m.alive && !(q.h & (1 << m.idx))) { const d = hypot(m.x - q.x, (m.y - q.y) * 1.25); if (Math.abs(d - q.r) < 20) { if (m.dash.t > 0 || m.buff.wings > 0) continue; q.h |= 1 << m.idx; m.hurt(G, q.dmg * (G.biteMul || 1), { by: -1, el: q.el }); m.knock(m.x - q.x || 1, m.y - q.y, 330); } } if (q.r > q.R) L.splice(k, 1); } if (!L.length) G.cs.on = null; };

  /* ---------- Talos ---------- */
  Camp.BOSS.talos = { name: 'Talos', hp: 800, r: 58, look: 'talos', el: 'fire', w4: 1, nudo: (G, b) => !(b.cae > 0 || b.paz > 0 || b.salto || b.nace > 0), onNudo: (G, b) => { const n = b.frio > 0 ? 2 : 3; if (b.nd >= n) tumba(G, b); else b.bamb = 0.5; }, onHilo: (G, b) => b.cae > 0 ? false : true,
    zonas(G, b, circ, linea, Z) { const w = b.tele; if (w && w.k === 'pis') circ(w.x, w.y, 112, w.max - w.t); if (w && w.k === 'bar') Z.push({ age: w.max - w.t, f: (x, y) => Math.abs(x - b.x) < 390 && y > b.y - 10 && y < b.y + 196 }); if (b.salto && b.salto.t > 0.7) circ(b.salto.x, b.salto.y, 180, b.salto.t - 0.5); if (b.hot > 0.7) circ(b.x, b.y, 60, 1); } };
  function tumba(G, b) { b.nd = 0; b.ndS = 0; b.tele = null; b.cae = 0.001; b.dir = b.x > G.T.W / 2 ? -1 : 1; b.caeT = 0; b.hp0 = b.hp; b.piso = Math.max(0, b.maxHp * (b.phase === 0 ? 0.64 : b.phase === 1 ? 0.3 : 0)); snd(G, 'creak', b.x, b.y); pop(G, b.x, b.y - 400, '¡SE CAE!', '#ffe08a', { big: true }); G.slow = 0.7; }
  function talosStep(G, b, dt) {
    const cs = G.cs; b.t += dt; if (b.flash > 0) b.flash -= dt; if (b.paz > 0) return W4.pazStep(G, b, dt, 'gigante'); if (b.nace > 0) { b.nace -= dt; return; } if (b.bamb > 0) b.bamb -= dt; if (b.frio > 0) { b.frio -= dt; if (b.frio <= 0) pop(G, b.x, b.y - 400, 'Se vuelve a calentar', '#ff9a5a', { small: true }); }
    const hot = b.phase > 0 && !(b.frio > 0); b.hot = b.hot == null ? 0 : b.hot + ((hot ? 1 : 0) - b.hot) * Math.min(1, dt * 2);
    if (b.cae > 0) { const c0 = b.cae; b.cae += dt; if (c0 < 1.05 && b.cae >= 1.05) { G.events.push({ type: 'w4slam', x: b.x + b.dir * 260, y: b.y, big: 1 }); snd(G, 'topple', b.x, b.y); for (const u of foes(G)) if (u !== b && !(u.D && u.D.fly)) { if (u.sh > 0) W4.breakShield(G, u); u.hurt(G, 60, { by: 0, el: 'earth', hilo: 1 }); } pop(G, b.x, b.y - 90, '¡El clavo del talón!', '#ffe08a', { big: true }); if (b.phase === 0) say(G, '¡Su vida está en el talón! ¡Péguenle al clavo!', 'ariadna', 0.2); }
      if (b.cae > 1.05 && b.cae < 100 && (b.hp <= b.piso + 1 || b.cae > 10.5)) { const ok = b.hp <= b.piso + 1; b.sube = 0.001; b.cae = 100; if (ok && b.hp > 0) { b.phase = Math.min(2, b.phase + 1); b.piso = 0; } snd(G, 'creak', b.x, b.y); }
      if (b.cae >= 100) { b.sube += dt; if (b.sube > 1.15) { b.cae = 0; b.sube = 0; b.cd = 1.4; b.piso = 0; G.events.push({ type: 'w4slam', x: b.x, y: b.y, big: 0 }); if (b.phase === 1 && !cs.f1) { cs.f1 = 1; pop(G, 0, 0, '¡AL ROJO VIVO!', '#ff9a5a', { big: true, screen: true }); say(G, 'Se calentó. El agua lo enfría: así se vuelve frágil.', 'ariadna', 0.5); } if (b.phase === 2 && !cs.f2) { cs.f2 = 1; pop(G, 0, 0, '¡Talos salta!', '#ff9a5a', { big: true, screen: true }); say(G, '¡Última vuelta! Miren su sombra cuando salte.', 'ariadna', 0.4); } } }
      return; }
    const [m, d] = cerca(G, b); if (!m) return; b.cd = (b.cd == null ? 2.4 : b.cd) - dt; b.mir = clamp((m.x - b.x) / 300, -1, 1);
    if (b.salto) { const s = b.salto; s.t += dt; if (s.t < 0.5) return; if (s.t < 1.75) { const u = (s.t - 0.5) / 1.25, k = 1 - Math.exp(-3 * dt); if (u < 0.55) { s.x += (m.x - s.x) * k; s.y += (m.y - s.y) * k; s.x = clamp(s.x, 300, G.T.W - 300); s.y = clamp(s.y, 400, G.T.H - 190); } b.x += (s.x - b.x) * Math.min(1, dt * 5); b.y += (s.y - b.y) * Math.min(1, dt * 5); return; } b.x = s.x; b.y = s.y; b.salto = null; b.cd = 2.2; b.aga = 0.6; G.events.push({ type: 'w4slam', x: b.x, y: b.y, big: 1 }); W4.golpe(G, b.x, b.y, 175, 22, 700); W4.onda(G, b.x, b.y, 480, 400, 8); return; }
    if (b.aga > 0) b.aga -= dt;
    if (b.tele) { b.tele.t -= dt; const w = b.tele; if (w.t <= 0) { b.tele = null; b.post = w.k; b.postT = 0.5; if (w.k === 'pis') { W4.golpe(G, w.x, w.y, 112, 17, 560); if (b.phase) W4.onda(G, w.x, w.y, 380, 360, 7); G.events.push({ type: 'w4slam', x: w.x, y: w.y, big: 0 }); if (b.hot > 0.6) Terrain.forCircle(G.T, w.x, w.y, 70, i => { if (G.T.base[i] !== TT.CHASM && G.T.base[i] !== TT.ROCK) G.T.fire[i] = Math.max(G.T.fire[i], 3.2); }); b.pie = { x: w.x, y: w.y, l: w.l, t: 0.5 }; }
        if (w.k === 'bar') { for (const q of G.mages) if (q.alive && Math.abs(q.x - b.x) < 370 && q.y > b.y + 6 && q.y < b.y + 176 && !(q.dash.t > 0)) { q.hurt(G, 15 * (G.biteMul || 1), { by: -1, el: b.hot > 0.6 ? 'fire' : 'earth' }); q.knock(w.s, 0.25, 760); } snd(G, 'swingW', b.x, b.y); for (const u of foes(G)) if (u !== b && Math.abs(u.x - b.x) < 370 && u.y > b.y && u.y < b.y + 176) u.hurt(G, 40, { by: 0, el: 'earth', hilo: 1 }); } }
      return; }
    if (b.postT > 0) { b.postT -= dt; return; } if (b.pie) { b.pie.t -= dt; if (b.pie.t <= 0) b.pie = null; }
    // camina despacio hacia el más cercano (o hacia el centro si se va a la orilla)
    const tx = clamp(m.x, 330, G.T.W - 330), ty = clamp(m.y - 40, 420, G.T.H - 210), l = hypot(tx - b.x, ty - b.y) || 1, v = (b.frio > 0 ? 34 : 56 + b.phase * 14) * (l > 120 ? 1 : 0); b.vx += ((tx - b.x) / l * v - b.vx) * Math.min(1, dt * 3); b.vy += ((ty - b.y) / l * v - b.vy) * Math.min(1, dt * 3); b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.hot > 0.7 && d < 74 && !(m.qT && G.time - m.qT < 0.9)) { m.qT = G.time; m.hurt(G, 7 * (G.biteMul || 1), { by: -1, el: 'fire' }); m.knock(m.x - b.x || 1, m.y - b.y, 300); }
    if (b.cd > 0) return; const r = G.rng(), lt = b.ult; let k = d < 260 ? (m.y > b.y + 10 && Math.abs(m.x - b.x) < 330 && r < 0.45 ? 'bar' : 'pis') : r < 0.45 ? 'roc' : 'pis'; if (k === lt && k !== 'pis') k = 'pis'; if (b.phase === 2 && (b.nS = (b.nS || 0) + 1) % 4 === 0) k = 'sal'; b.ult = k; b.cd = (b.frio > 0 ? 2.5 : 1.9) - b.phase * 0.18;
    if (k === 'pis') { const a = Math.atan2(m.y + m.vy * 0.35 - b.y, m.x + m.vx * 0.35 - b.x), R = Math.min(230, hypot(m.x - b.x, m.y - b.y)); b.tele = { k, t: 1, max: 1, x: b.x + Math.cos(a) * R, y: b.y + Math.sin(a) * R * 0.9, l: Math.cos(a) >= 0 ? 1 : -1 }; G.events.push({ type: 'bossWarn', x: b.x, y: b.y, el: 'earth' }); }
    else if (k === 'bar') { b.tele = { k, t: 0.95, max: 0.95, s: m.x > b.x ? -1 : 1 }; G.events.push({ type: 'bossWarn', x: b.x, y: b.y, el: 'wind' }); }
    else if (k === 'sal') { b.salto = { t: 0, x: b.x, y: b.y }; G.events.push({ type: 'bossWarn', x: b.x, y: b.y, el: 'earth' }); snd(G, 'creak', b.x, b.y); }
    else { b.tele = { k, t: 0.9, max: 0.9 }; const n = 3 + b.phase; for (let j = 0; j < n; j++) { const q = G.mages[j % 2].alive ? G.mages[j % 2] : m, a = G.rng() * TAU, R = j < 2 ? 14 : 120 + G.rng() * 90; W4.cae(G, clamp(q.x + Math.cos(a) * R, 190, G.T.W - 190), clamp(q.y + Math.sin(a) * R * 0.8, 290, G.T.H - 130), 1.5 + j * 0.2, 1); } G.events.push({ type: 'bossWarn', x: b.x, y: b.y, el: 'earth' }); } }
  function spawn(G) { const b = W4.jefe(G, 'talos', 1180, 560, { nace: 1.2, cae: 0, phase: 0, hot: 0, frio: 0 });
    b.hurtK = (G2, src) => { if (b.cae > 1.05 && b.cae < 100) return src.hilo ? 1 : 1.25; if (b.phase > 0 && !(b.frio > 0) && (src.el === 'water') && !src.dot) { b.agua = (b.agua || 0) + 1; if (b.agua >= 3) { b.agua = 0; b.frio = 9; snd(G2, 'hush', b.x, b.y); G2.fx.push({ type: 'flashRing', x: b.x, y: b.y, el: 'water', r: 150 }); pop(G2, b.x, b.y - 400, '¡Frío y frágil! Con dos vueltas cae', '#9fe8ff', { big: true }); } } if (!b.told && !src.dot && !src.hilo) { b.told = 1; pop(G2, b.x, b.y - 400, '¡Es de bronce! Pásenle el hilo por las piernas', '#ffd9a0', { big: true }); } return b.frio > 0 ? 0.4 : 0.14; };
    b.update = function (G2, dt) { talosStep(G2, this, dt); }; G.boss = b; G.units.push(b); return b; }
  Camp.EXT.spawn.push((G, k) => (k === 'talos' ? (spawn(G), true) : false));
  Camp.EXT.boss.push((G, m, B) => (B.w4 ? (B.boss === 'talos' && B.phase > 0 && !(B.frio > 0) && !(B.cae > 0) ? { prefer: 'water' } : {}) : undefined));
  const E0 = [[420, 420], [420, 860], [1600, 420], [1600, 860]];
  W4.LV.c29 = { id: 'c29', world: 4, name: 'Talos', place: 'Puerto de Creta, al mediodía', kind: 'Jefe', theme: 'puerto', W: 2000, H: 1160, par: 210, boss: 'talos',
    text: 'Un gigante de bronce cuida la isla. De pie casi nada le duele: pásenle el hilo TRES veces por las piernas y cae. En el piso, péguenle al clavo del talón. Si se pone al rojo, el agua lo enfría.',
    hint: 'Crucen el hilo entre los dos por sus piernas: uno de cada lado, y vuelta.',
    spawns: [[560, 620], [560, 760]], sources: [S(300, 400, 'water'), S(300, 920, 'bolt'), S(1700, 400, 'earth'), S(1700, 920, 'water'), S(1000, 1030, 'light'), S(700, 320, 'wind')],
    paint(T) { T.base.fill(TT.CHASM); rect(T, 160, 250, 1839, 1040, TT.STONE); isla(T, 1000, 640, 920, 470, TT.STONE); rect(T, 160, 250, 1839, 330, TT.DIRT); rect(T, 340, 1040, 460, 1150, TT.DIRT); rect(T, 1540, 1040, 1660, 1150, TT.DIRT); for (let i = 0; i < T.n; i++) { const y = Terrain.cy(T, i); if (y < 250) T.base[i] = TT.CHASM; } },
    props: [...[0, 1, 2, 3, 4, 5, 6].map(k => ({ k: 'casa' + (k % 3), x: 280 + k * 240, y: 262 + (k % 2) * 6 })), { k: 'anforas', x: 1560, y: 340, solid: 26 }, { k: 'anforas', x: 520, y: 344, solid: 26 }, { k: 'bolardo', x: 360, y: 1030 }, { k: 'bolardo', x: 444, y: 1030 }, { k: 'bolardo', x: 1560, y: 1030 }, { k: 'bolardo', x: 1644, y: 1030 }, { k: 'red', x: 230, y: 660, solid: 24 }, { k: 'red', x: 1770, y: 660, solid: 24 }],
    objs: [], goal: G => G.boss && !G.boss.alive, autoWin: true, cam: (G, v) => W4.camJefe(G, v, 0.78, 520),
    label: G => { const b = G.boss; if (!b) return ''; return b.paz > 0 ? 'Talos recuerda…' : b.cae > 1 && b.cae < 100 ? '¡Al clavo del talón, con todo!' : b.cae > 0 ? '¡Se cae!' : `Pásenle el hilo por las piernas (${b.nd || 0}/${b.frio > 0 ? 2 : 3})${b.phase > 0 && !(b.frio > 0) ? ' · el agua lo enfría' : ''}`; },
    job(G, m, els, pal, human) { const b = G.boss; if (!b || !pal || b.cae > 0 || b.paz > 0 || b.nace > 0 || b.salto) return null; if (b.tele && b.tele.k === 'pis' && hypot(m.x - b.tele.x, m.y - b.tele.y) < 150) return null; if (hypot(pal.x - b.x, pal.y - b.y) > 470) return null; return barrer(G, m, pal, b, human); },
    update(G, dt) { W4.caeStep(G, dt, 70, 12, 'earth'); W4.ondaStep(G, dt); },
    script(G, dt) { const cs = G.cs, b = G.boss; if (!b) return; if (!cs.hi && G.roundT > 0.6) { cs.hi = 1; say(G, 'Talos le daba tres vueltas a Creta cada día. Denle ustedes tres… con el hilo.'); } if (b.paz > 0) { if (!cs.adios) { cs.adios = 1; say(G, 'Ya lo recuerda: él cuidaba esta isla. Y nos presta un poco de su hilo.', 'ariadna', 1); } return; } cs.ad = (cs.ad == null ? 14 : cs.ad) - dt; if (cs.ad <= 0 && !(b.cae > 0) && foes(G).filter(u => !u.boss).length < 2) { cs.ad = 20; wave(G, b.phase ? ['hoplita', 'arquero'] : ['hoplita', 'hoplita'], [E0[(G.rng() * 4) | 0], E0[(G.rng() * 4) | 0]]); } } };
})();
