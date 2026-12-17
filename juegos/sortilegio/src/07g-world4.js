/* =========================================================================
   MUNDO 4 — «El Hilo del Destino» (campaña, niveles c27–c36).
   Grecia de los mitos dentro de un ánfora rota. Aquí viven:
   · EL HILO DE ORO que une a los dos magos (solo en este mundo):
     1. frena y corta al enemigo que lo cruza (y rompe escudos de barro);
     2. toma el elemento de un hechizo CARGADO (o de una fusión) por 4 s;
     3. se engancha en las columnas: uno a cada lado y a jalar, se tumban;
     4. (jefes) pasarlo tres veces = nudo.
     No jala ni frena a los magos. Muy lejos se adelgaza y deja de servir.
     Es el mejor camino, no el único: una columna también cae a hechizos.
   · las figuras de ánfora (hoplitas, arqueros, polemarca) que se quiebran;
   · los objetos: columna (se tumba y queda de puente), derrumbe (un pedazo
     de suelo que se parte y cae al mar; su hueco ya viene pintado: Warm);
   · Ariadna, que guía; y los niveles.
   Todo entra por Camp.EXT y viaja en línea por la cuadrícula, los objetos
   (OBJ_DYN) y G.cs. Plan completo: MUNDO4.md.
   ========================================================================= */
const W4 = (() => {
  const P = (T, f) => { for (let i = 0; i < T.n; i++) { const v = f(Terrain.cx(T, i), Terrain.cy(T, i)); if (v != null) T.base[i] = v; } };
  const rect = (T, x0, y0, x1, y1, type) => P(T, (x, y) => (x >= x0 && x <= x1 && y >= y0 && y <= y1 ? type : null));
  const isla = (T, cx, cy, rx, ry, type) => P(T, (x, y) => (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + Math.sin(x / 61 + cy) * 0.06 + Math.cos(y / 47 + cx) * 0.06 < 1 ? type : null));
  const cellsRect = (T, x0, y0, x1, y1) => { const L = []; for (let i = 0; i < T.n; i++) { const x = Terrain.cx(T, i), y = Terrain.cy(T, i); if (x >= x0 && x <= x1 && y >= y0 && y <= y1) L.push(i); } return L; };
  const S = (x, y, el) => ({ x, y, el });
  const pop = (G, x, y, text, color = '#ffe9a0', o = {}) => G.pops.push(Object.assign({ x, y, text, t: 0, color }, o));
  const snd = (G, k, x, y) => G.events.push({ type: 'w4', k, x, y });
  const foes = G => G.units.filter(u => u instanceof Creature && u.alive && u.team === 9);
  const net = G => G.net && typeof NetPlay !== 'undefined' && NetPlay.on && !NetPlay.isHost;
  const on = G => !!(G.L && G.L.world === 4 && G.mode === 'camp');
  function wave(G, kinds, spots) { kinds.forEach((k, j) => { let [x, y] = spots[j % spots.length]; x += (G.rng() - 0.5) * 50; y += (G.rng() - 0.5) * 50; const [sx, sy] = Arena.safeNear(G, x, y); G.units.push(new Creature(G, k, sx, sy)); }); }
  function say(G, text, who = 'ariadna', delay = 0) { if (G.attract || net(G)) return; (G.w4q = G.w4q || []).push({ t: G.time + delay, who, text }); }

  /* =================== EL HILO =================== */
  const FULL = 560, MAX = 700; // hasta 560 va entero; de ahí a 700 se adelgaza; más lejos no existe
  const segD = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1); return [hypot(px - ax - dx * t, py - ay - dy * t), t]; };
  // los puntos del hilo en el piso: de un mago al otro, pasando por la columna enganchada
  function hilo(G) {
    if (!on(G) || (G.cs && G.cs.corte > 0)) return null; const [a, b] = G.mages; if (!a || !b || !a.alive || !b.alive) return null;
    const c = G.objs && G.cs && G.cs.hook >= 0 ? G.objs[G.cs.hook] : null, pts = c ? [[a.x, a.y], [c.x, c.y], [b.x, b.y]] : [[a.x, a.y], [b.x, b.y]];
    let len = 0; for (let k = 1; k < pts.length; k++) len += hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
    const lg = G.L.n >= 30 ? 90 : 0, k = clamp((MAX + lg - len) / (MAX - FULL), 0, 1); return { pts, len, k, el: G.cs && G.cs.hT > 0 ? G.cs.hEl : null, hook: c };
  }
  const distHilo = (H, x, y) => { let d = 1e9; for (let k = 1; k < H.pts.length; k++) d = Math.min(d, segD(x, y, H.pts[k - 1][0], H.pts[k - 1][1], H.pts[k][0], H.pts[k][1])[0]); return d; };
  function tint(G, el, who) { const cs = G.cs; if (!ELEMENTS[el]) return; if (cs.hEl !== el || !(cs.hT > 3)) { snd(G, 'hilo', 0, 0); cs.hN = (cs.hN || 0) + 1; if (cs.hN <= 4) { const m = G.mages[who]; if (m) pop(G, m.x, m.y - 84, 'Hilo de ' + ELEMENTS[el].name.toLowerCase(), ELEMENTS[el].c0, { small: true }); } } cs.hEl = el; cs.hT = 4; }
  function hiloStep(G, dt) {
    const cs = G.cs; if (cs.hT > 0) cs.hT -= dt; const H = hilo(G); if (!H || H.k <= 0.02) { cs.hook = -1; return; }
    const [a, b] = G.mages, el = H.el;
    for (const u of G.units) {
      if (u.isMage || !u.alive || u.team !== 9 || u.spawnT > 0 || u.untargetable) continue; if (u.D && u.D.nudo) nudo(G, u, H); if (distHilo(H, u.x, u.y) > u.r + 9) continue; if (u.D && u.D.onHilo && u.D.onHilo(G, u, H)) continue;
      u.slow(0.45, 0.5); if (u.hiloT && G.time - u.hiloT < 0.8) continue; u.hiloT = G.time; const by = hypot(a.x - u.x, a.y - u.y) < hypot(b.x - u.x, b.y - u.y) ? a : b;
      if (u.sh > 0) breakShield(G, u); u.hurt(G, (el ? 13 : 8) * (cs.hX > 0 ? 1.7 : 1) * (0.5 + 0.5 * H.k), { by: by.idx, el: el || 'light', hilo: 1 }); snd(G, 'zing', u.x, u.y); G.fx.push({ type: 'flashRing', x: u.x, y: u.y, el: el || 'light', r: 44 });
      if (!u.alive) continue;
      if (el === 'fire') u.burn(G, 2.2, by.idx); else if (el === 'water') { u.st.wet = Math.max(u.st.wet || 0, 4); u.slow(1.6, 0.45); } else if (el === 'wind') { const n = norm(G, u, H); u.knock(n[0], n[1], 460); } else if (el === 'earth') u.stun(0.7); else if (el === 'plant') u.root(1.1); else if (el === 'bolt') u.stun(0.35); else if (el === 'light') { u.st.blind = Math.max(u.st.blind || 0, 1.2); u.stun(0.25); } else if (el === 'shadow') { u.st.hex = Math.max(u.st.hex || 0, 2.5); u.slow(1.8, 0.6); }
    }
    // lo que el hilo con fuego prende al pasar
    if (el === 'fire') for (const o of G.objs) if (o.t === 'brazier' && !o.lit && distHilo(H, o.x, o.y) < 44) { o.lit = true; G.events.push({ type: 'brazierLit', x: o.x, y: o.y }); G.fx.push({ type: 'boom', x: o.x, y: o.y - 20, r: 50, el: 'fire' }); }
    // engancharse en una columna: el hilo la toca por el medio y los dos quedan uno a cada lado
    if (!(cs.hook >= 0)) { const j = G.objs.findIndex(o => ((o.t === 'columna' && !o.down && !(o.fall > 0)) || (o.gancho && o.gancho(G))) && (() => { const [d, t] = segD(o.x, o.y, a.x, a.y, b.x, b.y); return d < o.r + 8 && t > 0.1 && t < 0.9; })()); if (j >= 0 && H.k > 0.3) { cs.hook = j; const o = G.objs[j]; snd(G, 'hook', o.x, o.y); G.fx.push({ type: 'flashRing', x: o.x, y: o.y, el: 'light', r: 80 }); if (!cs.hookTold) { cs.hookTold = 1; pop(G, o.x, o.y - (o.h || 120) - 20, o.gancho ? o.avisa || '¡Amarrados!' : '¡Enganchada! Ahora jalen los dos', '#ffe9a0', { big: true }); } } }
    else if (G.objs[cs.hook].gancho) { const o = G.objs[cs.hook], [d] = segD(o.x, o.y, a.x, a.y, b.x, b.y); if (!o.gancho(G) || d > 120) { cs.hook = -1; return; } // amarrarse (mástil, ónfalo…): firmes mientras el hilo lo abrace; algunos además se jalan
      if (o.jala && o.jala(G)) { const pr = m => (m.x - o.x) * o.dx + (m.y - o.y) * o.dy, f = clamp((Math.min(pr(a), pr(b)) + Math.max(pr(a), pr(b)) * 0.5 - 24) / 70, 0, 1); o.pull = f; const t0 = o.tilt || 0; o.tilt = Math.min(1, t0 + dt * f / (o.peso || 6)); if (Math.floor(o.tilt * 12) !== Math.floor(t0 * 12)) snd(G, 'creak', o.x, o.y); } else o.pull = 0; }
    else { const o = G.objs[cs.hook], pr = m => (m.x - o.x) * o.dx + (m.y - o.y) * o.dy, pa = pr(a), pb = pr(b); if (o.down || o.fall > 0 || Math.min(pa, pb) < -70) { cs.hook = -1; return; }
      const f = clamp((Math.min(pa, pb) + Math.max(pa, pb) * 0.5 - 24) / 66, 0, 1); o.pull = f; if (f > 0) { const t0 = o.tilt; o.tilt += dt * f / (o.peso || 1.9); if (Math.floor(o.tilt * 4) !== Math.floor(t0 * 4)) { snd(G, 'creak', o.x, o.y); G.fx.push({ type: 'rubble', x: o.x, y: o.y, soft: 1 }); } } }
  }
  // NUDO: cada vez que el hilo le pasa de lado a lado a un gigante es una vuelta (tres lo amarran)
  function nudo(G, u, H) { const A = H.pts[0], B = H.pts[H.pts.length - 1], [d, t] = segD(u.x, u.y, A[0], A[1], B[0], B[1]), l = hypot(B[0] - A[0], B[1] - A[1]) || 1, s = ((u.x - A[0]) * (B[1] - A[1]) - (u.y - A[1]) * (B[0] - A[0])) / l, ok = t > 0.02 && t < 0.98 && d < u.r + 130; if (!ok) { u.ndS = 0; return; } const z = Math.abs(s) < u.r * 0.35 ? 0 : Math.sign(s); if (!z) return; if (u.ndS && z !== u.ndS && u.D.nudo(G, u)) { u.nd = (u.nd || 0) + 1; u.ndT = G.time; snd(G, 'knot', u.x, u.y); G.fx.push({ type: 'flashRing', x: u.x, y: u.y, el: 'light', r: 90 }); pop(G, u.x, u.y - u.r * 3.4, ['', '¡Una vuelta!', '¡Dos vueltas!', '¡AMARRADO!'][Math.min(3, u.nd)], '#ffe08a', { big: true }); if (u.D.onNudo) u.D.onNudo(G, u, u.nd); } u.ndS = z; }
  const norm = (G, u, H) => { const [p, q] = [H.pts[0], H.pts[H.pts.length - 1]], nx = -(q[1] - p[1]), ny = q[0] - p[0], l = hypot(nx, ny) || 1, s = (u.x - p[0]) * nx + (u.y - p[1]) * ny >= 0 ? 1 : -1; return [nx / l * s, ny / l * s]; };
  function breakShield(G, u) { u.sh = 0; u.shT = 0; u.tele = 0; u.stun(0.7); snd(G, 'shatter', u.x, u.y); G.events.push({ type: 'w4frag', x: u.x, y: u.y - 30, n: 9, r: 1 }); if (u.kind === 'polemarca' || (G.cs.shN = (G.cs.shN || 0) + 1) <= 3) pop(G, u.x, u.y - 92, '¡Escudo roto!', '#ffd9a0', { small: u.kind !== 'polemarca' }); }

  /* =================== FIGURAS DE ÁNFORA =================== */
  const face = (c, m) => { c.faceA = Math.atan2(m.y - c.y, m.x - c.x); };
  const front = (G, c, src) => { const m = src.by >= 0 ? G.mages[src.by] : null; return !!m && Math.abs(angDiff(c.faceA || 0, Math.atan2(m.y - c.y, m.x - c.x))) < 1.2; };
  const shieldK = (G, c, src) => { if (!(c.sh > 0) || src.dot || src.hilo) return 1; if (!front(G, c, src)) return 1.35; c.blockT = 0.25; if (!c.toldT || G.time - c.toldT > 5) { c.toldT = G.time; if ((G.cs.blN = (G.cs.blN || 0) + 1) <= 4) pop(G, c.x, c.y - 92, 'El escudo lo cubre: ¡pásenle el hilo!', '#ffd9a0', { small: true }); } return 0.22; };
  // lanzazo: se planta, avisa con una raya en el piso y embiste en línea recta
  function thrust(G, c, dt, m, d, o) {
    c.cd2 = (c.cd2 == null ? 1 + G.rng() : c.cd2) - dt;
    if (c.tele > 0) { c.tele -= dt; c.vx *= 0.8; c.vy *= 0.8; if (c.tele <= 0) { c.jab = o.t; c.hit = 0; G.events.push({ type: 'dash', who: -1, x: c.x, y: c.y }); } return true; }
    if (c.jab > 0) { c.jab -= dt; c.vx = Math.cos(c.ja) * o.v; c.vy = Math.sin(c.ja) * o.v; const nx = c.x + c.vx * dt, ny = c.y + c.vy * dt, i = Terrain.idx(G.T, nx + Math.cos(c.ja) * 18, ny + Math.sin(c.ja) * 18); if (i >= 0 && G.T.base[i] !== TT.CHASM && !Terrain.solid(G.T, i)) { c.x = nx; c.y = ny; } else c.jab = 0;
      const tx = c.x + Math.cos(c.ja) * o.reach, ty = c.y + Math.sin(c.ja) * o.reach; for (const q of G.mages) if (q.alive && !(c.hit & (1 << q.idx)) && segD(q.x, q.y, c.x, c.y, tx, ty)[0] < q.r + 12) { c.hit |= 1 << q.idx; q.hurt(G, o.dmg * (G.biteMul || 1), { by: -1, el: 'earth' }); q.knock(Math.cos(c.ja), Math.sin(c.ja), 340); } if (c.jab <= 0) { c.vx *= 0.2; c.vy *= 0.2; c.rest = 0.45; } return true; }
    if (c.rest > 0) { c.rest -= dt; c.vx *= 0.85; c.vy *= 0.85; return true; }
    if (c.cd2 <= 0 && d < o.range && !m.fake) { c.cd2 = o.cd + G.rng() * 0.8; c.tele = c.teleM = o.tele; c.ja = c.faceA; return true; }
    return false;
  }
  const stuck = c => c.st.stun > 0 || c.st.frozen > 0 || c.st.root > 0;
  const crack = (G, c) => { snd(G, 'shatter', c.x, c.y); G.events.push({ type: 'w4frag', x: c.x, y: c.y - 34, n: c.kind === 'polemarca' ? 30 : 15, r: 0 }); };
  Object.assign(CREATURES, {
    hoplita: { name: 'Hoplita de barro', look: 'hoplita', el: 'earth', weak: null, hp: 32, r: 17, speed: 92, chase: 1, bite: 6, team: 9, w4: 1, onDie: crack, hurtK: shieldK,
      tick(G, c, dt, m, d) { if (c.sh == null) c.sh = 1; if (c.blockT > 0) c.blockT -= dt; if (stuck(c)) { c.tele = c.jab = 0; return false; } if (!(c.tele > 0 || c.jab > 0)) face(c, m); if (thrust(G, c, dt, m, d, { t: 0.22, v: 430, reach: 46, dmg: 11, range: 175, cd: 2.3, tele: 0.62 })) return false; } },
    arquero: { name: 'Arquero de barro', look: 'arquero', el: 'fire', weak: null, hp: 18, r: 15, speed: 96, chase: 1, bite: 4, team: 9, w4: 1, onDie: crack,
      tick(G, c, dt, m, d) { if (stuck(c)) { c.tele = 0; return false; } c.cd2 = (c.cd2 == null ? 1.4 + G.rng() : c.cd2) - dt;
        if (c.tele > 0) { if (c.tele > 0.3) c.ja = Math.atan2(m.y - c.y, m.x - c.x); c.faceA = c.ja; c.tele -= dt; c.vx *= 0.8; c.vy *= 0.8; if (c.tele <= 0) { G.spells.push({ t: 'proj', id: -70, age: 0, S: { dmg: 8, speed: 520, r: 10, life: 1.3 }, by: -1, team: 9, el: 'fire', x: c.x + Math.cos(c.ja) * 26, y: c.y + Math.sin(c.ja) * 26, vx: Math.cos(c.ja) * 520, vy: Math.sin(c.ja) * 520, r: 10, life: 1.3, dmg: 8, power: 1, size: 1 }); G.events.push({ type: 'cast', who: -1, el: 'fire', kind: 'proj', x: c.x, y: c.y, level: 1 }); } return false; }
        face(c, m); if (c.cd2 <= 0 && d < 520 && !m.fake) { c.cd2 = 3 + G.rng(); c.tele = c.teleM = 0.95; c.ja = c.faceA; return false; }
        if (d < 250) { const k = 1 - Math.exp(-6 * dt); c.vx += ((c.x - m.x) / d * 90 - c.vx) * k; c.vy += ((c.y - m.y) / d * 90 - c.vy) * k; const i = Terrain.idx(G.T, c.x + c.vx * 0.3, c.y + c.vy * 0.3); if (i < 0 || G.T.base[i] === TT.CHASM) c.vx = c.vy = 0; c.x += c.vx * dt; c.y += c.vy * dt; return false; } if (d < 400) { c.vx *= 0.9; c.vy *= 0.9; return false; } } },
    // el que manda: escudo que se vuelve a armar, embestida larga y un golpe de escudo alrededor
    polemarca: { name: 'Polemarca', look: 'polemarca', el: 'earth', weak: null, hp: 230, r: 27, speed: 82, chase: 1, bite: 10, team: 9, heavy: 1, w4: 1, onDie: crack, hurtK: shieldK,
      tick(G, c, dt, m, d) { if (c.sh == null) c.sh = 1; if (c.blockT > 0) c.blockT -= dt; if (c.sh <= 0) { c.shT = (c.shT || 0) + dt; if (c.shT > 8) { c.sh = 1; c.shT = 0; pop(G, c.x, c.y - 120, 'El escudo se vuelve a armar', '#ffd9a0', { small: true }); } } if (stuck(c)) { c.tele = c.jab = c.bash = 0; return false; }
        if (c.bash > 0) { c.bash -= dt; c.vx *= 0.7; c.vy *= 0.7; if (c.bash <= 0) { G.fx.push({ type: 'flashRing', x: c.x, y: c.y, el: 'earth', r: 120 }); snd(G, 'topple', c.x, c.y); for (const q of G.mages) if (q.alive && hypot(q.x - c.x, q.y - c.y) < 118) { q.hurt(G, 12 * (G.biteMul || 1), { by: -1, el: 'earth' }); q.knock(q.x - c.x, q.y - c.y, 560); } c.rest = 0.7; } return false; }
        if (!(c.tele > 0 || c.jab > 0)) face(c, m); c.cd3 = (c.cd3 == null ? 4 : c.cd3) - dt; if (c.cd3 <= 0 && d < 125 && !(c.tele > 0 || c.jab > 0)) { c.cd3 = 5; c.bash = c.bashM = 0.8; return false; }
        if (thrust(G, c, dt, m, d, { t: 0.42, v: 620, reach: 62, dmg: 15, range: 330, cd: 2.8, tele: 0.75 })) return false; } },
  });

  /* =================== OBJETOS =================== */
  // columna: { t:'columna', x, y, h, r, dx, dy, rect:[…celdas del puente…], peso, big }
  const OBJS = {}; // objetos de los demás niveles: { setup(G, o), step(G, o, dt) }
  function setup(G, o) {
    if (OBJS[o.t] && OBJS[o.t].setup && G.L.world === 4) OBJS[o.t].setup(G, o);
    if (o.t === 'columna') { o.tilt = 0; o.pull = 0; o.fall = 0; o.down = false; o.cells = cellsRect(G.T, ...o.rect); }
    if (o.t === 'crumble') { o.cells = cellsRect(G.T, ...o.rect).filter(i => G.T.base[i] !== TT.CHASM); o.v = 0; o.gone = false; }
  }
  const FALL = o => (o.big ? 1.5 : 0.95);
  function step(G, o, dt) {
    if (!on(G)) return; const T = G.T; if (OBJS[o.t] && OBJS[o.t].step) OBJS[o.t].step(G, o, dt);
    if (o.t === 'columna' && !o.down) {
      if (!(o.fall > 0)) { // los hechizos pesados también la empujan (plan B)
        for (const s of G.spells) if (!s.dead && s.team === 0 && s.t !== 'mine' && !(s.w4c && s.w4c === o.x) && hypot(s.x - o.x, s.y - o.y) < o.r + (s.r || 16) + 14) { s.w4c = o.x; o.tilt += (0.07 + 0.002 * (s.dmg || 10)) / (o.big ? 2 : 1); G.fx.push({ type: 'rubble', x: o.x, y: o.y, soft: 1 }); }
        if (!(o.pull > 0) && o.tilt > 0 && o.tilt < 1) o.tilt = Math.max(0, o.tilt - dt * 0.05); o.pull = 0;
        if (o.tilt >= 1) { o.tilt = 1; o.fall = 0.001; if (G.cs.hook >= 0 && G.objs[G.cs.hook] === o) G.cs.hook = -1; snd(G, 'creak', o.x, o.y); G.events.push({ type: 'w4col', x: o.x, y: o.y, big: o.big ? 1 : 0 }); }
      } else { o.fall += dt; if (o.fall >= FALL(o)) { o.down = true; for (const i of o.cells) T.base[i] = TT.BRIDGE; T.ver++; snd(G, 'topple', o.x, o.y); G.events.push({ type: 'w4slam', x: o.x + o.dx * o.h * 0.6, y: o.y + o.dy * o.h * 0.6, big: o.big ? 1 : 0 }); pop(G, o.x + o.dx * 90, o.y - 70, '¡Cayó de puente!', '#9fe07a', { big: true });
          for (const u of G.units) if (u.alive && !u.isMage && u.team === 9 && segD(u.x, u.y, o.x, o.y, o.x + o.dx * o.h, o.y + o.dy * o.h)[0] < o.r + u.r + 10) { if (u.sh > 0) breakShield(G, u); u.hurt(G, 60, { by: 0, el: 'earth', hilo: 1 }); } } }
    }
    if (o.t === 'crumble' && !o.gone && o.v > 0) { o.v += dt; if (o.v >= o.time) { o.gone = true; for (const i of o.cells) T.base[i] = TT.CHASM; T.ver++; Warm.open(G, o); G.events.push({ type: 'w4crumble', x: Terrain.cx(T, o.cells[o.cells.length >> 1]), y: Terrain.cy(T, o.cells[o.cells.length >> 1]) }); snd(G, 'topple', 0, 0); } }
  }
  // lo que está a punto de pegar, para que el compañero lo esquive: { age: hace cuánto avisa, f(x, y): ¿pega ahí? }
  function zonas(G) {
    const Z = [], circ = (x, y, R, age) => Z.push({ age, f: (a, b) => hypot(a - x, (b - y) * 1.2) < R + 22 }), linea = (x, y, a, L, w, age) => { const c = Math.cos(a), s = Math.sin(a); Z.push({ age, f: (px, py) => { const dx = px - x, dy = py - y, al = dx * c + dy * s; return al > -30 && al < L && Math.abs(-dx * s + dy * c) < w + 20; } }); };
    for (const u of G.units) { if (!u.alive || u.team !== 9 || u.isMage) continue; if (typeof u.tele === 'number' && u.tele > 0 && u.ja != null) linea(u.x, u.y, u.ja, u.kind === 'minotauro' ? 620 : u.kind === 'arquero' ? 470 : u.kind === 'polemarca' ? 330 : 170, u.kind === 'minotauro' ? 34 : 18, (u.teleM || 0.6) - u.tele); if (u.bash > 0) circ(u.x, u.y, u.kind === 'ciclope' ? 168 : 118, (u.bashM || 0.8) - u.bash); if (u.D && u.D.zonas) u.D.zonas(G, u, circ, linea, Z); }
    for (const q of (G.cs && G.cs.cae) || []) if (q.T - q.t < 1.2) circ(q.x, q.y, 76, 1.2 - (q.T - q.t)); if (G.cs && G.cs.rk) for (const q of G.cs.rk) circ(q.x, q.y, q.r || 50, 1);
    for (const o of G.objs || []) if (o.t === 'roca' && o.v >= 1) linea(o.x, o.y, Math.PI / 2, 420, 34, 1); return Z;
  }
  function start(G, L) { G.w4z = null;  G.w4q = null; G.w4v = null; if (L.world !== 4) return; G.cs.hook = -1; G.cs.hT = 0; G.cs.st = 0; if (L.bite) G.biteMul = L.bite; if (L.start) L.start(G); }
  function update(G, dt) {
    if (!on(G)) return; if (G.w4q) for (let k = G.w4q.length - 1; k >= 0; k--) if (G.time >= G.w4q[k].t) { const q = G.w4q.splice(k, 1)[0]; G.events.push({ type: 'say', who: q.who, text: q.text }); }
    hiloStep(G, dt); G.w4z = !net(G) && G.mages.some(m => m.ctrl) ? zonas(G) : null;
    // columnas y adornos macizos: no se atraviesan
    if (G.L.update) G.L.update(G, dt);
    for (const p of G.L.props || []) if (p.solid && !p.gone) for (const u of G.units) if (u.alive && !u.D?.fly) { const d = hypot(u.x - p.x, (u.y - p.y) * 1.25), R = p.solid + u.r * 0.7; if (d < R && d > 0.01) { u.x = p.x + (u.x - p.x) / d * R; u.y = p.y + (u.y - p.y) / d * R; } }
    for (const o of G.objs) if (o.t === 'columna' && !o.down) for (const u of G.units) if (u.alive) { const d = hypot(u.x - o.x, (u.y - o.y) * 1.25), R = o.r + u.r * 0.6; if (d < R && d > 0.01) { u.x = o.x + (u.x - o.x) / d * R; u.y = o.y + (u.y - o.y) / d * R; } }
    G.aimSpots = (G.aimSpots || []).concat(G.objs.filter(o => o.t === 'columna' && !o.down && !(o.fall > 0)).map(o => ({ x: o.x, y: o.y - 10, vx: 0, vy: 0, r: 18, st: { hidden: 0 }, spot: true, w4c: 1 })));
  }
  function onEvent(G, e) {
    if (!on(G) || net(G)) return;
    if (e.type === 'cast' && e.who >= 0 && !e.fusion && e.level >= 2 && G.mages[e.who]) tint(G, e.el, e.who);
    if (e.type === 'fusionCast' && e.who >= 0) { const q = e.key.split('+'); tint(G, q[q.length - 1], e.who); }
  }

  /* =================== EL COMPAÑERO =================== */
  // ir al punto espejo del otro mago, al otro lado de la columna (así el hilo siempre la abraza)
  function job(G, m, els) {
    if (!on(G)) return null; const pal = G.mages.find(q => q !== m && q.alive), human = pal && !pal.ctrl, go = (x, y) => ({ o: { x, y: y + 10, t: 'go' }, d: 0, el: '_' });
    const col = G.objs.find(o => o.t === 'columna' && !o.down && !(o.fall > 0) && (!o.when || o.when(G)));
    if (col && pal && hypot(pal.x - col.x, pal.y - col.y) < (human ? 330 : 900)) {
      const nx = -col.dy, ny = col.dx, pr = (pal.x - col.x) * col.dx + (pal.y - col.y) * col.dy, sd = (pal.x - col.x) * nx + (pal.y - col.y) * ny;
      let s, f; if (human) { s = sd >= 0 ? -1 : 1; f = clamp(pr, -60, 85); if (G.cs.hook >= 0 && pr > 0) f = Math.max(f, 62); } else { s = m.idx ? 1 : -1; const me = (m.x - col.x) * nx + (m.y - col.y) * ny, ok = me * s > 45 && sd * -s > 45; f = G.cs.hook >= 0 ? 72 : ok ? 60 : -40; }
      return go(col.x + col.dx * f + nx * s * 92, col.y + col.dy * f + ny * s * 92);
    }
    if (G.L.job) { const j = G.L.job(G, m, els, pal, human, go); if (j) return j; }
    if (G.L.go && !human) { const p = G.L.go(G, m); if (p) return go(p[0], p[1] + (m.idx ? 50 : -50)); }
    return null;
  }
  function plan(G, m) { if (!on(G)) return null; const pal = G.mages.find(q => q !== m && q.alive); const R = m.ctrl && m.ctrl.reach ? m.ctrl.reach(G, m) : null; /* solo lo que se alcanza a pie: un pebetero al otro lado del mar no cuenta */ if (G.objs.some(o => o.t === 'brazier' && !o.lit && pal && hypot(o.x - m.x, o.y - m.y) < 620 && (!R || R[Terrain.idx(G.T, o.x, o.y)])) && !G.mages.some(q => q.alive && q.hands.some(h => h.el === 'fire'))) return { need: ['fire'] }; return G.L.plan ? G.L.plan(G, m) : null; }
  // en pelea: ponerse al otro lado del escudo que el compañero tiene al frente, para que el hilo lo corte
  function flank(G, m) {
    if (!on(G)) return null; const pal = G.mages.find(q => q !== m && q.alive); if (!pal) return null; let t = null, bd = 420; for (const u of foes(G)) if (u.sh > 0 && !(u.spawnT > 0)) { const d = hypot(u.x - pal.x, u.y - pal.y); if (d < bd) { bd = d; t = u; } } if (!t) return null;
    const H = hilo(G); if (H && H.k > 0.4 && distHilo(H, t.x, t.y) < 60) { const n = norm(G, t, H); return [m.x + n[0] * 90, m.y + n[1] * 90]; } // ya casi lo toca: barrer hacia él
    const l = hypot(t.x - pal.x, t.y - pal.y) || 1; return [t.x + (t.x - pal.x) / l * 130, t.y + (t.y - pal.y) / l * 130];
  }

  /* =================== NIVEL 27 · EL ÁNFORA ROTA (Delos) =================== */
  const A0 = [[700, 330], [760, 450], [700, 570], [560, 280], [560, 620]], B0 = [[1600, 330], [1640, 450], [1600, 580], [1450, 240], [1450, 660]], D0 = [[2960, 340], [3010, 450], [2960, 560], [2840, 300], [2840, 600]];
  const C27 = { id: 'c27', world: 4, name: 'El ánfora rota', place: 'Delos, al amanecer', kind: 'Ingenio y lucha', theme: 'delos', W: 3160, H: 900, par: 230,
    text: 'El hilo de oro los une. Pásenlo por los enemigos: corta, frena y les rompe el escudo. En las columnas, uno a cada lado y a jalar: caen y quedan de puente. Un hechizo cargado tiñe el hilo con su elemento.',
    hint: 'El hilo rompe los escudos de barro: rodeen al hoplita, uno a cada lado.',
    spawns: [[330, 400], [330, 510]], sources: [S(230, 250, 'water'), S(250, 660, 'bolt'), S(1250, 640, 'fire'), S(1330, 270, 'wind'), S(2740, 645, 'plant'), S(2970, 650, 'light')], checkpoints: [[1130, 450], [1960, 450], [2700, 450]],
    paint(T) {
      T.base.fill(TT.CHASM); isla(T, 480, 450, 420, 350, TT.GRASS); rect(T, 130, 290, 870, 610, TT.STONE);
      isla(T, 1410, 450, 350, 340, TT.GRASS); rect(T, 1070, 390, 1190, 510, TT.STONE); rect(T, 1190, 420, 1500, 480, TT.DIRT); rect(T, 1480, 330, 1750, 570, TT.STONE);
      isla(T, 2060, 450, 185, 280, TT.GRASS); rect(T, 1910, 320, 2210, 580, TT.STONE);
      isla(T, 2870, 450, 270, 330, TT.GRASS); rect(T, 2630, 300, 3070, 600, TT.STONE);
      for (const [x, y] of [[260, 170], [640, 740], [380, 740], [1250, 190], [1500, 720], [1330, 740], [1620, 220], [2060, 220], [2900, 730], [2740, 190]]) { const i = Terrain.idx(T, x, y); if (i >= 0 && T.base[i] === TT.GRASS) T.base[i] = TT.BUSH; }
    },
    props: [ // adornos (los macizos no se atraviesan); las sombras largas se pintan en el piso
      ...[0, 1, 2, 3].map(k => ({ k: 'leon', x: 300 + k * 150, y: 262, s: 0.92 })), { k: 'col', x: 160, y: 330, h: 150, r: 20, solid: 22 }, { k: 'col', x: 160, y: 580, h: 74, r: 20, broken: 1, solid: 22 }, { k: 'col', x: 838, y: 262, h: 150, r: 20, solid: 22 },
      { k: 'col', x: 1500, y: 320, h: 150, r: 20, solid: 22 }, { k: 'col', x: 1620, y: 320, h: 96, r: 20, broken: 1, solid: 22 }, { k: 'col', x: 1500, y: 590, h: 150, r: 20, solid: 22 }, { k: 'col', x: 1720, y: 590, h: 60, r: 20, broken: 1, solid: 22 }, { k: 'anfora', x: 1660, y: 300, s: 1 }, { k: 'anfora', x: 1570, y: 618, s: 0.8 },
      { k: 'templo', x: 2880, y: 290, s: 1 }, { k: 'col', x: 2668, y: 622, h: 72, r: 20, broken: 1, solid: 22 }, { k: 'col', x: 3040, y: 620, h: 110, r: 20, broken: 1, solid: 22 }, { k: 'anfora', x: 3070, y: 560, s: 1 } ],
    mosaic: [{ x: 480, y: 450, r: 118, k: 'sol' }, { x: 2880, y: 450, r: 96, k: 'sol' }], greca: [[140, 300, 860, 600], [2640, 310, 3060, 590]],
    objs: [
      { t: 'columna', x: 762, y: 440, h: 312, r: 29, dx: 1, dy: 0, rect: [880, 410, 1070, 470], when: G => G.cs.st >= 2 },
      { t: 'brazier', x: 1290, y: 420 - 130 }, { t: 'brazier', x: 1430, y: 600 }, { t: 'brazier', x: 1590, y: 450 },
      { t: 'bridge', rect: [1750, 410, 1910, 470], under: TT.CHASM, look: 'losas', cond: G => G.objs.filter(o => o.t === 'brazier').every(o => o.lit) },
      { t: 'columna', x: 2090, y: 440, h: 560, r: 38, dx: 1, dy: 0, rect: [2210, 410, 2640, 470], peso: 2.8, big: 1, when: G => G.cs.st >= 4 },
      { t: 'crumble', rect: [1880, 120, 2230, 780], time: 6 },
      { t: 'exit', x: 3000, y: 450, look: 'grieta' },
    ],
    goal: G => G.cs.st >= 9,
    label: G => { const s = G.cs.st, col = G.objs[0], br = G.objs.filter(o => o.t === 'brazier'), n = br.filter(o => o.lit).length, big = G.objs[5]; return s < 2 ? 'Pásenles el hilo: corta y rompe escudos' : !col.down ? (G.cs.hook >= 0 ? '¡Jalen los dos hacia el mar!' : 'Uno a cada lado de la columna y jalen hacia el mar') : n < 3 ? `Prendan los pebeteros (${n}/3): fuego, o el hilo teñido de fuego` : !big.down ? (G.cs.st < 4 ? 'Crucen el puente de losas' : G.cs.hook >= 0 ? '¡Está pesada! ¡Jalen los dos!' : 'Tumben la columna gigante hacia el otro lado') : s < 7 ? '¡Corran, que se cae todo!' : s < 9 ? 'Venzan al Polemarca: rómpanle el escudo con el hilo' : '¡Entren juntos a la grieta!'; },
    go(G, m) { const c = G.objs; if (G.cs.st < 2) return null; if (!c[0].down) return [c[0].x - 60, 440]; const b = c.find(o => o.t === 'brazier' && !o.lit); if (b) { const pal = G.mages.find(q => q !== m && q.alive && q.hands.some(h => h.el === 'fire')); return pal || !m.hands.some(h => h.el === 'fire') ? [b.x + 60, b.y + 60] : null; } if (G.cs.st < 4) return [2000, 450]; if (!c[5].down) return [2060, 450]; return G.cs.st < 9 ? [2760, 450] : null; },
    script(G, dt) {
      const cs = G.cs, n = () => foes(G).length, ahead = Math.max(...G.mages.filter(m => m.alive).map(m => m.x), 0), back = Math.min(...G.mages.filter(m => m.alive).map(m => m.x), 9999), big = G.objs[5], cr = G.objs[6];
      if (cs.st === 0 && G.roundT > 1.2) { cs.st = 1; cs.w = 1; say(G, '¡Las figuras del ánfora olvidaron quiénes eran! Pásenles el hilo.'); wave(G, ['hoplita', 'hoplita'], A0); }
      if (cs.st === 1 && cs.w === 1 && !n()) { cs.w = 2; wave(G, ['hoplita', 'arquero', 'hoplita', 'arquero'], A0); }
      else if (cs.st === 1 && cs.w === 2 && !n()) { cs.st = 2; say(G, 'Esa columna: uno a cada lado… ¡y jalen hacia el mar!', 'ariadna', 0.4); }
      if (cs.st === 1 && G.objs[0].down) cs.st = 2;
      if (cs.st === 2 && ahead > 1180) { cs.st = 3; say(G, 'Un hechizo cargado tiñe el hilo. Con fuego, prende los pebeteros al pasar.'); wave(G, ['hoplita', 'hoplita', 'arquero'], B0); cs.w = 3; }
      if (cs.st === 3 && cs.w === 3 && G.objs.filter(o => o.t === 'brazier' && o.lit).length >= 2 && n() < 3) { cs.w = 4; wave(G, ['hoplita', 'hoplita'], B0); }
      if (cs.st === 3 && ahead > 1930) { cs.st = 4; say(G, 'Esa columna sostenía el cielo de Delos. ¡Túmbenla!'); wave(G, ['hoplita', 'arquero', 'hoplita'], [[2160, 330], [2080, 240], [2160, 580]]); }
      if (cs.st === 4 && big.down) { cs.st = 5; cr.v = 0.001; say(G, '¡El mármol se parte! ¡Corran!', 'ariadna', 0.2); pop(G, 0, 0, '¡EL PISO SE PARTE! ¡CORRAN!', '#ffd25a', { big: true, screen: true }); wave(G, ['arquero'], [[2900, 450]]); }
      // el puente se desarma detrás de ellos, tambor por tambor
      if (cs.st >= 5 && cr.gone && !(cs.bx > 2640)) { cs.bx = Math.max(cs.bx || 2190, 2190) + 150 * dt; let ch = false; for (const i of big.cells) if (G.T.base[i] === TT.BRIDGE && Terrain.cx(G.T, i) < cs.bx) { G.T.base[i] = TT.CHASM; ch = true; } if (ch) G.T.ver++; }
      // el que se cayó (o se quedó) sale del mar al otro lado
      if (cs.st >= 5 && cr.gone) for (const m of G.mages) if (m.alive && m.x < (cs.bx || 2190) - 30 && m.x < 2600) { const i = Terrain.idx(G.T, m.x, m.y); if (i < 0 || G.T.base[i] !== TT.BRIDGE) { G.events.push({ type: 'w4splash', x: m.x, y: m.y }); m.x = 2690; m.y = 430 + m.idx * 50; m.vx = m.vy = 0; m.iframes = 1.5; m.stun(0.4); } }
      if (cs.st >= 5 && cr.gone) for (const u of foes(G)) if (u.x < 2600 && u.x < (cs.bx || 0)) u.hurt(G, 999, { by: -1, el: 'fall', hilo: 1, dot: 1 });
      if (cs.st === 5 && back > 2620) { cs.st = 7; cs.w = 5; G.checkpoint = [2700, 450]; say(G, 'Cronos ya sabe que están aquí. ¡Juntos!'); wave(G, ['hoplita', 'hoplita', 'arquero'], D0); }
      if (cs.st === 7 && cs.w === 5 && n() <= 1) { cs.w = 6; cs.st = 8; pop(G, 0, 0, '¡El Polemarca!', '#ff9a5a', { big: true, screen: true }); wave(G, ['polemarca', 'hoplita'], [[2980, 450], [2880, 300]]); G.events.push({ type: 'bossWarn', x: 2980, y: 450, el: 'earth' }); }
      if (cs.st === 8 && cs.w === 6 && !n()) { cs.st = 9; say(G, 'La grieta se abre. El hilo sigue por ahí… hacia Creta.'); }
    } };
  Camp.EXT.start.push(start); Camp.EXT.setup.push(setup); Camp.EXT.step.push(step); Camp.EXT.plan.push(plan); Camp.EXT.job.push(job); Camp.EXT.update.push(update); Camp.EXT.event.push(onEvent);
  Camp.EXT.draw.push((x, G, list) => { if (on(G) && typeof ArtW4 !== 'undefined') ArtW4.objects(x, G, list); });
  // ¿están amarrados a algo firme? (olas, cantos y remolinos no los mueven)
  const firmes = G => !!(G.cs && G.cs.hook >= 0 && G.objs[G.cs.hook] && G.objs[G.cs.hook].gancho);
  // al otro lado de un punto, frente al compañero (para amarrarse o jalar)
  function espejo(G, m, pal, human, x, y, R = 80) { const a0 = human ? Math.atan2(y - pal.y, x - pal.x) : m.idx ? Math.PI / 2 : -Math.PI / 2; for (const da of [0, 0.4, -0.4, 0.8, -0.8]) { const X = x + Math.cos(a0 + da) * R, Y = y + Math.sin(a0 + da) * R, i = Terrain.idx(G.T, X, Y); if (i >= 0 && !Terrain.solid(G.T, i) && G.T.base[i] !== TT.CHASM) return { o: { x: X, y: Y + 10, t: 'go' }, d: 0, el: '_' }; } return null; }
  // barrer: ponerse de modo que el hilo cruce a u de un lado al otro (y vuelta); así se le hacen los nudos a un gigante
  function barrer(G, m, pal, u, human) { const d = hypot(u.x - pal.x, u.y - pal.y) || 1, a = Math.atan2(u.y - pal.y, u.x - pal.x), s = -(u.ndS || (m.idx ? 1 : -1)), al = Math.atan2(u.r + 64, Math.max(90, d)), R = Math.min(430, d + 120); for (const q of [s, -s]) { const X = pal.x + Math.cos(a - q * al) * R, Y = pal.y + Math.sin(a - q * al) * R, i = Terrain.idx(G.T, X, Y); if (i >= 0 && !Terrain.solid(G.T, i) && G.T.base[i] !== TT.CHASM) return { o: { x: X, y: Y + 10, t: 'go' }, d: 0, el: '_' }; } return null; }
  return { firmes, barrer, espejo, P, rect, isla, cellsRect, S, pop, snd, foes, net, say, hiloStep, breakShield, norm, face, front, shieldK, thrust, stuck, crack, OBJS, hilo, distHilo, segD, on, flank, tint, wave, FULL, MAX, FALL, LV: { c27: C27 } };
})();
