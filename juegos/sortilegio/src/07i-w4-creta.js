/* =========================================================================
   MUNDO 4 · CRETA — c28 «El laberinto» (Cnosos).
   El laberinto se arma con cuadras de 5×5 celdas: una lista dice por dónde
   se pasa. Ahí caza el Minotauro (Asterión, el hermano de Ariadna): camina
   por el camino más corto hacia el más cercano y, si lo ve en línea recta,
   avisa y embiste. De frente casi nada le duele. Se le gana con maña:
   · que se estrelle contra una columna roja, o cruzarle el hilo mientras
     corre: queda en el piso unos segundos y ahí sí le duele;
   · ya en el piso, pasarle el hilo tres veces: queda amarrado y recuerda.
   ========================================================================= */
(() => {
  const { rect, cellsRect, S, pop, snd, foes, say, wave, OBJS, segD, distHilo, hilo } = W4, BL = 200, cen = (c, r) => [c * BL + 120, r * BL + 120];
  /* ---------- camino más corto por la cuadrícula hacia un punto (lo usan el Minotauro y las pistas de oro) ---------- */
  function camino(G, x0, y0, x1, y1) {
    const T = G.T, s = Terrain.idx(T, x1, y1), g = Terrain.idx(T, x0, y0); if (s < 0 || g < 0) return null; const prev = new Int32Array(T.n).fill(-1), q = [s]; prev[s] = s; const libre = i => !Terrain.solid(T, i) && T.base[i] !== TT.CHASM;
    for (let h = 0; h < q.length; h++) { const i = q[h]; if (i === g) break; const c = i % T.cols, r = (i / T.cols) | 0; for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const c2 = c + dc, r2 = r + dr; if (c2 < 0 || r2 < 0 || c2 >= T.cols || r2 >= T.rows) continue; const j = r2 * T.cols + c2; if (prev[j] >= 0 || (!libre(j) && j !== g)) continue; if (dc && dr && (!libre(r * T.cols + c2) || !libre(r2 * T.cols + c))) continue; prev[j] = i; q.push(j); } }
    if (prev[g] < 0) return null; const P = []; for (let i = g; i !== s; i = prev[i]) P.push(i); P.push(s); return P;
  }
  W4.camino = camino;
  const recto = (G, x0, y0, x1, y1, w = 20) => { let ok = true; const l = hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / l * w, ny = (x1 - x0) / l * w; for (const s of [-1, 1]) Terrain.forLine(G.T, x0 + nx * s, y0 + ny * s, x1 + nx * s, y1 + ny * s, i => { if (Terrain.solid(G.T, i)) { ok = false; return false; } }); return ok; };
  W4.recto = recto;
  /* ---------- objetos ---------- */
  // portón: se cierra con «muro» indestructible (no toca el piso pintado, así que no congela). look: 'bronce' | 'pared'
  OBJS.porton = { setup(G, o) { o.cells = cellsRect(G.T, ...o.rect); o.open = false; for (const i of o.cells) { G.T.wall[i] = 1e6; G.T.wallT[i] = 1e6; } G.cellLook = G.cellLook || new Map(); for (const i of o.cells) G.cellLook.set(i, 'porton'); },
    step(G, o) { if (!o.open && o.cond(G)) { o.open = true; for (const i of o.cells) { G.T.wall[i] = 0; G.T.wallT[i] = 0; } G.T.ver++; const x = Terrain.cx(G.T, o.cells[o.cells.length >> 1]), y = Terrain.cy(G.T, o.cells[o.cells.length >> 1]); snd(G, 'topple', x, y); if (o.look === 'pared') { G.events.push({ type: 'w4slam', x, y, big: 0 }); G.events.push({ type: 'w4frag', x, y, n: 30, r: 2 }); } else pop(G, x, y - 60, '¡Se abrió!', '#9fe07a', { big: true }); } else if (!o.open) for (const i of o.cells) { G.T.wall[i] = 1e6; G.T.wallT[i] = 1e6; }
      if (o.open && o.cierra && o.cierra(G)) { o.open = false; o.cierra = null; o.cond = o.cond2; snd(G, 'topple', 0, 0); } } };
  // cuernos de consagración: se encienden dejando el hilo encima un momento (o a punta de hechizos)
  OBJS.cuernos = { setup(G, o) { o.lit = false; o.v = 0; }, step(G, o, dt) { if (o.lit) return; const H = hilo(G); if (H && H.k > 0.2 && distHilo(H, o.x, o.y) < 34) o.v += dt / 0.9; else o.v = Math.max(0, o.v - dt * 0.25); for (const s of G.spells) if (!s.dead && s.team === 0 && s.cu !== o.x && hypot(s.x - o.x, s.y - o.y) < 34 + (s.r || 12)) { s.cu = o.x; o.v += 0.3; } if (o.v >= 1) { o.lit = true; G.checkpoint = [o.x, o.y + 60]; snd(G, 'knot', o.x, o.y); G.fx.push({ type: 'flashRing', x: o.x, y: o.y, el: 'light', r: 120 }); G.fx.push({ type: 'flashRing', x: o.x, y: o.y, el: 'fire', r: 80 }); pop(G, o.x, o.y - 90, '¡Cuernos encendidos!', '#ffe08a', { big: true }); } } };
  // columna minoica: si el Minotauro se estrella contra ella, se quiebra y él queda en el piso
  OBJS.colroja = { setup(G, o) { o.gone = false; o.r = 22; }, step(G, o) { if (o.gone) return; for (const u of G.units) if (u.alive && !(u.jab > 0 && u.kind === 'minotauro')) { const d = hypot(u.x - o.x, (u.y - o.y) * 1.2), R = o.r + u.r * 0.6; if (d < R && d > 0.01) { u.x = o.x + (u.x - o.x) / d * R; u.y = o.y + (u.y - o.y) / d * R; } } } };
  /* ---------- el Minotauro ---------- */
  const cae = (G, c, t, txt) => { c.caido = t; c.jab = c.tele = 0; c.vx *= 0.15; c.vy *= 0.15; c.ndS = 0; snd(G, 'topple', c.x, c.y); G.events.push({ type: 'quake', x: c.x, y: c.y }); pop(G, c.x, c.y - 130, txt, '#ffd25a', { big: true }); if ((G.cs.mc = (G.cs.mc || 0) + 1) === 1) say(G, '¡Ahora! Pásenle el hilo tres veces.', 'ariadna', 0.5); };
  Object.assign(CREATURES, { minotauro: { name: 'El Minotauro', look: 'minotauro', el: 'earth', weak: null, hp: 330, r: 30, speed: 152, chase: 1, bite: 15, heavy: 1, team: 9, w4: 1, jefecito: 1,
    hurtK: (G, c, src) => { const k = c.caido > 0 ? 1 : src.hilo ? 0.3 : 0.1; if (c.hp < 130 && G.cs.st < 4) return 0; if (k < 0.2 && !src.dot && (!c.toldT || G.time - c.toldT > 6)) { c.toldT = G.time; if ((G.cs.mt = (G.cs.mt || 0) + 1) <= 3) pop(G, c.x, c.y - 130, 'Casi no le duele: ¡que se estrelle!', '#ffd9a0', { small: true }); } return k; },
    nudo: (G, c) => c.caido > 0 && !c.paz, onNudo(G, c, n) { c.caido = Math.max(c.caido, 2.2); if (n >= 3) recuerda(G, c); }, onDie(G, c) { G.cs.mw = 1; },
    onHilo(G, c, H) { if (c.paz) return true; if (c.jab > 0 && H.k > 0.3) { if (c.hp > 150) c.hurt(G, 24, { by: 0, el: 'light', hilo: 1 }); cae(G, c, 3.4, '¡Tropezó con el hilo!'); } return true; },
    tick(G, c, dt, m, d) {
      c.stunI = c.st.stun; c.st.root = 0; if (c.st.slow > 0) c.st.slowF = Math.max(c.st.slowF, 0.7); if (c.paz) { c.paz += dt; c.vx = c.vy = 0; if (c.paz > 4.2) { c.alive = false; G.cs.mw = 1; } return false; }
      if (c.caido > 0) { c.caido -= dt; c.vx = c.vy = 0; if (c.caido <= 0) { c.rest = 0.5; snd(G, 'titan', c.x, c.y); } return false; }
      if (c.rest > 0) { c.rest -= dt; c.vx *= 0.85; c.vy *= 0.85; c.x += c.vx * dt; c.y += c.vy * dt; c.collide(G.T); return false; }
      if (c.tele > 0) { c.tele -= dt; if (c.tele > 0.28) c.ja = Math.atan2(m.y + (m.vy || 0) * 0.15 - c.y, m.x + (m.vx || 0) * 0.15 - c.x); c.faceA = c.ja; c.vx = c.vy = 0; if (c.tele <= 0) { c.jab = 1.05; c.hit = 0; G.events.push({ type: 'dash', who: -1, x: c.x, y: c.y }); } return false; }
      if (c.jab > 0) { c.jab -= dt; const v = 640, dx = Math.cos(c.ja), dy = Math.sin(c.ja); c.vx = dx * v; c.vy = dy * v; const nx = c.x + c.vx * dt, ny = c.y + c.vy * dt, i = Terrain.idx(G.T, nx + dx * 26, ny + dy * 26);
        for (const o of G.objs) if (o.t === 'colroja' && !o.gone && hypot(nx - o.x, ny - o.y) < o.r + c.r) { o.gone = true; snd(G, 'shatter', o.x, o.y); G.events.push({ type: 'w4frag', x: o.x, y: o.y - 40, n: 34, r: 3 }); G.events.push({ type: 'w4slam', x: o.x, y: o.y, big: 0 }); cae(G, c, 4.4, '¡Se estrelló!'); return false; }
        if (i < 0 || Terrain.solid(G.T, i)) { c.jab = 0; c.rest = 1.15; G.events.push({ type: 'quake', x: c.x, y: c.y }); snd(G, 'topple', c.x, c.y); if (i >= 0 && G.T.wall[i] > 0 && G.T.wall[i] < 1e5) G.T.wall[i] = 0; return false; } c.x = nx; c.y = ny;
        for (const q of G.mages) if (q.alive && !(c.hit & (1 << q.idx)) && hypot(q.x - c.x, q.y - c.y) < c.r + q.r + 8) { c.hit |= 1 << q.idx; q.hurt(G, 20 * (G.biteMul || 1), { by: -1, el: 'earth' }); q.knock(dx, dy, 620); } if (c.jab <= 0) c.rest = 0.8; return false; }
      c.cd2 = (c.cd2 == null ? 1.6 : c.cd2) - dt; if (c.cd2 <= 0 && d < 560 && d > 70 && !m.fake && recto(G, c.x, c.y, m.x, m.y, 18)) { c.cd2 = 2.7 + G.rng(); c.tele = c.teleM = 0.85; c.ja = Math.atan2(m.y - c.y, m.x - c.x); snd(G, 'bufido', c.x, c.y); return false; }
      // camina por el laberinto hacia el más cercano
      c.navT = (c.navT || 0) - dt; if (c.navT <= 0 || !c.nav) { c.navT = 0.35; c.nav = camino(G, c.x, c.y, m.x, m.y); } let tx = m.x, ty = m.y; if (c.nav && c.nav.length > 2) { let k = 1; while (k < Math.min(c.nav.length - 1, 5) && recto(G, c.x, c.y, Terrain.cx(G.T, c.nav[k + 1]), Terrain.cy(G.T, c.nav[k + 1]), 22)) k++; tx = Terrain.cx(G.T, c.nav[k]); ty = Terrain.cy(G.T, c.nav[k]); }
      const l = hypot(tx - c.x, ty - c.y) || 1, sp = 152 * (c.st.slow > 0 ? c.st.slowF : 1) * (d < 60 ? 0.2 : 1), k = 1 - Math.exp(-7 * dt); c.vx += ((tx - c.x) / l * sp - c.vx) * k; c.vy += ((ty - c.y) / l * sp - c.vy) * k; c.x += c.vx * dt; c.y += c.vy * dt; c.collide(G.T); if (hypot(c.vx, c.vy) > 20) c.faceA = Math.atan2(c.vy, c.vx);
      if (d < c.r + m.r + 6 && (!c.biteT || G.time - c.biteT > 1.1)) { c.biteT = G.time; c.golpe = 0.3; m.hurt(G, 13 * (G.biteMul || 1), { by: -1, el: 'earth' }); m.knock(m.x - c.x, m.y - c.y, 460); } if (c.golpe > 0) c.golpe -= dt; return false; } } });
  function recuerda(G, c) { c.paz = 0.01; c.caido = 99; c.untargetable = true; c.spawnT = 0; G.events.push({ type: 'w4estrellas', x: c.x, y: c.y, k: 'tauro' }); snd(G, 'dawnW', c.x, c.y); say(G, 'Asterión… hermano. Ya puedes descansar.', 'ariadna', 0.8); }

  /* ---------- c28 ---------- */
  const H0 = [[0, 1, 2, 4, 5, 6, 8, 9, 10], [1, 3, 4, 5, 6, 7, 9], [0, 2, 8, 10], [0, 1, 2, 3, 7, 8, 9, 10], [1, 2, 8, 9], [0, 2, 3, 4, 5, 6, 7, 8, 10], [0, 1, 3, 4, 5, 6, 8, 9, 10]];
  const V0 = { 0: [0, 1, 2, 3, 4, 5], 1: [1, 4], 2: [0, 2, 5], 3: [0, 1, 3, 4], 4: [0, 5], 5: [5], 6: [0, 5], 7: [0, 5], 8: [0, 1, 4], 9: [1, 5], 10: [0, 1, 4], 11: [0, 1, 4, 5] }, patio = (c, r) => c >= 4 && c <= 7 && r >= 2 && r <= 4;
  const pared = (c, r) => { const cb = c % 5 === 0, rb = r % 5 === 0; if (!cb && !rb) return false; if (c === 0 || r === 0 || c === 60 || r === 35) return true; const C = Math.floor(c / 5), R = Math.floor(r / 5); if (cb && rb) return !(C >= 5 && C <= 7 && R >= 3 && R <= 4); if (cb) { if (patio(C - 1, R) && patio(C, R)) return false; return !H0[R].includes(C - 1); } if (patio(C, R - 1) && patio(C, R)) return false; return !(V0[C] || []).includes(R - 1) && !(C === 1 && R === 3); };
  const props = []; for (let r = 1; r < 35; r++) for (let c = 1; c < 60; c++) if (pared(c, r) && !pared(c, r + 1) && c % 5 !== 0 && (c * 7 + r * 13) % 13 === 2) props.push({ k: 'antorcha', x: c * 40 + 20, y: r * 40 + 34, dy: 4, luz: 190, lz: 10, lc: [255, 160, 70] });
  for (const [c, r, s] of [[0, 0, 1], [3, 2, 0.9], [8, 0, 1], [11, 2, 0.9], [0, 6, 0.9], [7, 6, 1], [11, 6, 1], [3, 5, 0.8], [8, 4, 0.9]]) { const [x, y] = cen(c, r); props.push({ k: 'pithos', x: x - 62, y: y - 50, s, solid: 18 }); props.push({ k: 'pithos', x: x - 28, y: y - 62, s: s * 0.8, solid: 15 }); }
  W4.LV.c28 = { id: 'c28', world: 4, name: 'El laberinto', place: 'Cnosos, bajo el palacio', kind: 'Persecución', theme: 'cnosos', W: 2440, H: 1440, par: 260, dark: 0,
    text: 'Enciendan los tres cuernos dejando el hilo sobre ellos, uno a cada lado. El Minotauro los caza: no peleen de frente. Que embista y se estrelle contra una columna roja, o que tropiece con el hilo. En el piso, pásenle el hilo tres veces.',
    hint: 'Pónganse detrás de una columna roja: él embiste en línea recta.',
    spawns: [[120, 690], [120, 760]], sources: [S(320, 1120, 'fire'), S(920, 320, 'water'), S(1720, 320, 'earth'), S(1920, 1120, 'plant'), S(1010, 720, 'light'), S(1430, 720, 'wind')],
    paint(T) { for (let i = 0; i < T.n; i++) T.base[i] = pared(i % T.cols, (i / T.cols) | 0) ? TT.ROCK : TT.STONE; }, props, pared,
    objs: [{ t: 'cuernos', x: cen(2, 0)[0], y: cen(2, 0)[1] }, { t: 'cuernos', x: cen(10, 0)[0], y: cen(10, 0)[1] }, { t: 'cuernos', x: cen(5, 6)[0], y: cen(5, 6)[1] },
      { t: 'porton', rect: [240, 600, 400, 640], look: 'pared', cond: G => G.cs.st >= 1 }, { t: 'porton', rect: [800, 640, 840, 800], look: 'bronce', cond: G => G.cs.st >= 2, cierra: G => G.cs.st === 4, cond2: G => G.cs.st >= 5 }, { t: 'porton', rect: [1600, 640, 1640, 800], look: 'bronce', cond: G => G.cs.st >= 5 },
      ...[[960, 580], [1220, 540], [1480, 580], [960, 880], [1220, 910], [1480, 880], cen(2, 3), cen(1, 5), cen(9, 1), cen(8, 5), cen(3, 1)].map(([x, y]) => ({ t: 'colroja', x, y })), { t: 'exit', x: cen(11, 3)[0], y: cen(11, 3)[1], look: 'grieta' }],
    goal: G => G.cs.st >= 5,
    label: G => { const n = G.objs.filter(o => o.t === 'cuernos' && o.lit).length, M = G.units.find(u => u.kind === 'minotauro'); return G.cs.st < 2 ? `Enciendan los cuernos con el hilo (${n}/3)${G.cs.st ? ' · ¡y que no los alcance!' : ''}` : G.cs.st < 4 ? '¡Se abrió el patio del centro! Entren' : G.cs.st < 5 ? (M && M.caido > 0 ? `¡Pásenle el hilo! (${M.nd || 0}/3)` : 'Que se estrelle contra una columna roja') : 'Sigan el hilo hasta la salida'; },
    pista: G => { if (G.cs.st < 2) { const a = G.mages.find(m => m.alive); if (!a) return null; const L = G.objs.filter(o => o.t === 'cuernos' && !o.lit).sort((p, q) => hypot(p.x - a.x, p.y - a.y) - hypot(q.x - a.x, q.y - a.y)); return L[0] && [L[0].x, L[0].y]; } return G.cs.st < 4 ? [1220, 720] : G.cs.st >= 5 ? cen(11, 3) : null; },
    go(G, m) { if (G.cs.st < 2) { const o = G.objs.find(q => q.t === 'cuernos' && !q.lit); return o ? [o.x, o.y] : null; } if (G.cs.st < 4) return [1220, 720]; return null; },
    // el compañero: al otro lado de los cuernos; en el patio, con una columna entre él y el toro; y si cae, a cruzarlo
    job(G, m, els, pal, human, go) {
      const M = G.units.find(u => u.kind === 'minotauro' && u.alive && !u.paz); if (M && M.caido > 0 && pal && hypot(M.x - m.x, M.y - m.y) < 620) { const s = ((m.idx ? 1 : -1) * (Math.floor(G.time / 1.1) % 2 ? 1 : -1)), v = human ? 0 : 60; if (human) { const px = M.x * 2 - pal.x, py = M.y * 2 - pal.y, l = hypot(px - M.x, py - M.y) || 1; return go(M.x + (px - M.x) / l * 110, M.y + (py - M.y) / l * 110); } return go(M.x + s * 95, M.y + (m.idx ? 105 : -105)); }
      const C = G.objs.filter(o => o.t === 'cuernos' && !o.lit && pal && hypot(o.x - pal.x, o.y - pal.y) < 240)[0]; if (C && G.cs.st < 2) { const a0 = human ? Math.atan2(C.y - pal.y, C.x - pal.x) : m.idx ? 0.3 : Math.PI + 0.3; for (const da of [0, 0.5, -0.5, 1, -1]) { const x = C.x + Math.cos(a0 + da) * 70, y = C.y + Math.sin(a0 + da) * 70, i = Terrain.idx(G.T, x, y); if (i >= 0 && !Terrain.solid(G.T, i)) return go(x, y); } }
      if (M && !(M.caido > 0) && hypot(M.x - m.x, M.y - m.y) < 520) { const L = G.objs.filter(o => o.t === 'colroja' && !o.gone).sort((a, b) => hypot(a.x - m.x, a.y - m.y) - hypot(b.x - m.x, b.y - m.y))[0]; if (L && hypot(L.x - m.x, L.y - m.y) < 420) { const l = hypot(L.x - M.x, L.y - M.y) || 1; return go(L.x + (L.x - M.x) / l * 96, L.y + (L.y - M.y) / l * 96); } }
      return null; },
    script(G, dt) {
      const cs = G.cs, n = G.objs.filter(o => o.t === 'cuernos' && o.lit).length, L = G.mages.filter(m => m.alive), M = G.units.find(u => u.kind === 'minotauro' && u.alive);
      if (cs.st === 0 && G.roundT > 1 && !cs.s0) { cs.s0 = 1; say(G, 'El hilo deja rastro en el piso: así nadie se pierde aquí.'); say(G, 'Dejen el hilo sobre los cuernos blancos, uno a cada lado.', 'ariadna', 6); }
      if (cs.st === 0 && (n >= 1 || G.roundT > 26)) { cs.st = 1; const c = new Creature(G, 'minotauro', cen(1, 2)[0], cen(1, 2)[1]); c.faceA = Math.PI / 2; c.rest = 1.4; G.units.push(c); snd(G, 'titan', c.x, c.y); pop(G, 0, 0, '¡EL MINOTAURO!', '#ff7a5a', { big: true, screen: true }); say(G, '¡Corran! Que embista y se estrelle.', 'ariadna', 1.2); }
      if (cs.st >= 1 && cs.st < 4) { if (n === 1 && !cs.w1) { cs.w1 = 1; } if (n === 2 && !cs.w2) { cs.w2 = 1; const a = L[0]; if (a) wave(G, ['hoplita', 'arquero'], [[a.x + 60, a.y], [a.x - 60, a.y]]); } }
      if (cs.st === 1 && n >= 3) { cs.st = 2; say(G, 'Se abrió el patio del centro. ¡Ahí hay columnas!'); }
      if (cs.st === 2 && L.length && L.every(m => m.x > 880 && m.x < 1580 && m.y > 440 && m.y < 1010)) { cs.st = 4; G.checkpoint = [1220, 720]; if (M) { M.x = 900; M.y = 720; M.caido = 0; M.rest = 0.9; M.jab = M.tele = 0; M.hp = Math.max(M.hp, 260); M.nav = null; } else { const c = new Creature(G, 'minotauro', 900, 720); c.rest = 1; G.units.push(c); } G.events.push({ type: 'w4slam', x: 860, y: 720, big: 0 }); say(G, 'No hay salida sin él. ¡Usen las columnas!', 'ariadna', 0.5); }
      if (cs.st === 4 && !cs.mw && !G.objs.some(o => o.t === 'colroja' && !o.gone && o.x > 840 && o.x < 1600 && o.y > 440 && o.y < 1010)) { const L2 = G.objs.filter(o => o.t === 'colroja' && o.gone && o.x > 840 && o.x < 1600 && o.y > 440 && o.y < 1010); for (const o of L2) if (!G.units.some(u => hypot(u.x - o.x, u.y - o.y) < 70)) o.gone = false; pop(G, 1220, 640, 'El hilo vuelve a armar las columnas', '#ffe08a', { small: true }); }
      if (cs.st === 4 && cs.mw) { cs.st = 5; G.lives = Math.min(G.lives + 1, 6); say(G, 'La salida está al oriente. Afuera espera el mar.', 'ariadna', 1.5); }
    } };
})();
