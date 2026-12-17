/* =========================================================================
   MUNDO 4 · c34 «No mires atrás» — escolta por el Aqueronte.
   Eurídice camina sobre el hilo tenso, en la mitad de los dos. La regla: si
   alguno QUIERE devolverse mientras ella camina (no cuenta que lo empujen),
   ella se va borrando; si insiste ~0,9 s, vuelve al último farol.
   Las ánimas la agarran y la jalan hacia atrás: hay que pasarles el hilo.
   La barca de Caronte es piso de verdad que se mueve (celdas de puente).
   ========================================================================= */
(() => {
  const { rect, isla, P, cellsRect, S, pop, snd, foes, say, wave, OBJS, hilo, distHilo, net } = W4, RX = [1240, 1800], BW = 240, BH = 160, BY = 340;
  Object.assign(CREATURES, {
    anima: { name: 'Ánima', look: 'anima', el: 'shadow', weak: 'light', hp: 30, r: 15, speed: 88, chase: 1, bite: 3, fly: 1, team: 9, w4: 1, onDie: (G, c) => { snd(G, 'hush', c.x, c.y); G.events.push({ type: 'w4alma', x: c.x, y: c.y - 30 }); },
      tick(G, c, dt, m, d) { if (W4.stuck(c)) { c.ag = 0; return false; } const e = G.objs.find(o => o.t === 'euri'); if (e && !(e.wait > 0) && e.v > 0) { const l = hypot(e.x - c.x, e.y - c.y); if (c.ag) { c.x = e.x + Math.cos(c.x * 0.1 + c.agA) * 22; c.y = e.y + Math.sin(c.agA) * 16 + 2; c.vx = c.vy = 0; return false; } if (l < 30) { c.ag = 1; c.agA = G.rng() * 6.28; snd(G, 'hush', c.x, c.y); if ((G.cs.agN = (G.cs.agN || 0) + 1) <= 2) pop(G, e.x, e.y - 100, '¡La agarraron! Pásenles el hilo', '#c9b6ff', { small: true }); return false; } if (l < 620) { c.faceA = Math.atan2(e.y - c.y, e.x - c.x); const k = 1 - Math.exp(-3 * dt), w = Math.sin(G.time * 3 + c.x * 0.02) * 30; c.vx += ((e.x - c.x) / l * 92 - (e.y - c.y) / l * w - c.vx) * k; c.vy += ((e.y - c.y) / l * 92 + (e.x - c.x) / l * w - c.vy) * k; c.x += c.vx * dt; c.y += c.vy * dt; return false; } } c.ag = 0; c.faceA = Math.atan2(m.y - c.y, m.x - c.x); } },
    sombra: Object.assign({}, CREATURES.hoplita, { name: 'Sombra del Hades', look: 'sombra', el: 'shadow', weak: 'light', hp: 38, onDie: (G, c) => { snd(G, 'hush', c.x, c.y); G.events.push({ type: 'w4alma', x: c.x, y: c.y - 30, n: 2 }); } }),
  });
  /* ---------- Eurídice ---------- */
  const libre = (G, x, y) => { const i = Terrain.idx(G.T, x, y); return i >= 0 && G.T.base[i] !== TT.CHASM && !Terrain.solid(G.T, i); };
  OBJS.euri = { setup(G, o) { o.v = 0; o.wait = 0; o.glow = 0; o.lx = o.x; o.ly = o.y; o.mv = 0; G.w4mx = [0, 0]; },
    step(G, o, dt) { const cs = G.cs, M = G.mages.filter(m => m.alive); if (cs.st >= 9) return; if (cs.st < 1) return; if (o.v <= 0) o.v = 0.01; if (o.v < 1) o.v = Math.min(1, o.v + dt / 1.4);
      if (o.wait > 0) { o.wait -= dt; if (o.wait <= 0) { o.x = o.lx; o.y = o.ly; o.v = 0.01; cs.mira = 0; } return; }
      const H = hilo(G), ags = foes(G).filter(u => u.ag).length, ab = G.objs.find(q => q.t === 'barca'), bordo = ab.moving; o.walk = 0;
      if (M.length === 2 && H && H.k > 0.12) { const mx = (M[0].x + M[1].x) / 2, my = (M[0].y + M[1].y) / 2, d = distHilo(H, o.x, o.y), l = hypot(mx - o.x, my - o.y); o.cerca = d < 210 && l < 420 ? 1 : 0;
        if (o.cerca && !ags && !bordo) { const tx = Math.max(o.x, mx - 8), v = 122, dx = tx - o.x, dy = my - o.y, q = hypot(dx, dy); if (q > 6) { const a = Math.min(v * dt, q), X = o.x + dx / q * a, Y = o.y + dy / q * a; if (libre(G, X, Y)) { o.x = X; o.y = Y; } else if (libre(G, X, o.y)) o.x = X; else if (libre(G, o.x, Y)) o.y = Y; o.walk = 1; } } } else o.cerca = 0;
      if (ags && !bordo) { const X = o.x - Math.min(2, ags) * 22 * dt; if (X > o.lx - 60 && libre(G, X, o.y)) o.x = X; }
      o.tilt = o.walk ? 1 : 0;
      // la mirada: solo si ella camina con ustedes, y solo si alguien QUIERE devolverse
      const back = !bordo && o.cerca ? M.filter(m => !m.ctrl && !(m.dash.t > 0) && G.w4mx[m.idx] < -0.35 && m.x > o.x - 120).length : 0; const m0 = cs.mira || 0; cs.mira = clamp(m0 + (back ? dt / (back > 1 ? 0.7 : 0.95) : -dt / 0.8), 0, 1);
      if (cs.mira > 0.25 && m0 <= 0.25 && (cs.avN = (cs.avN || 0) + 1) <= 5) { pop(G, o.x, o.y - 110, '¡No te devuelvas!', '#ff9ac0', { big: true }); snd(G, 'tense', o.x, o.y); }
      if (cs.mira >= 1) { G.events.push({ type: 'w4alma', x: o.x, y: o.y - 40, n: 5 }); snd(G, 'canto', o.x, o.y); pop(G, 0, 0, 'Miraron atrás…', '#c9b6ff', { big: true, screen: true }); say(G, (cs.perd = (cs.perd || 0) + 1) === 1 ? 'Volvió al último farol. Vayan por ella… y no volteen.' : 'Otra vez. Despacio. Ella los sigue.', 'ariadna', 0.5); o.wait = 1.6; o.v = 0; for (const u of foes(G)) u.ag = 0; cs.mira = 0; }
      for (const f of G.objs) if (f.t === 'farolito' && !f.lit && o.x > f.x - 46) { f.lit = true; o.lx = f.x; o.ly = f.y0; G.checkpoint = [f.x, f.y0]; snd(G, 'harp', f.x, f.y); pop(G, f.x, f.y - 130, 'Farol encendido', '#ffe08a', { small: true }); } } };
  OBJS.farolito = { setup(G, o) { o.lit = !!o.lit0; o.y0 = o.py || o.y + 60; }, step() {} };
  /* ---------- la barca de Caronte: celdas de puente que corren con ella ---------- */
  const celdas = (G, o) => { const s = new Set(); for (const i of cellsRect(G.T, o.x + 18, o.y + 14, o.x + BW - 18, o.y + BH - 14)) if (Terrain.cx(G.T, i) > RX[0] && Terrain.cx(G.T, i) < RX[1]) s.add(i); return s; };
  const pisar = (G, o) => { const n = celdas(G, o); let ch = false; for (const i of o._c || []) if (!n.has(i)) { G.T.base[i] = TT.CHASM; ch = true; } for (const i of n) if (G.T.base[i] !== TT.BRIDGE) { G.T.base[i] = TT.BRIDGE; ch = true; } o._c = n; if (ch) G.T.ver++; };
  OBJS.barca = { setup(G, o) { o.y = BY; o.x = RX[0] - 8; o.moving = false; o.done = false; o._c = null; pisar(G, o); },
    step(G, o, dt) { const cs = G.cs, e = G.objs.find(q => q.t === 'euri'), M = G.mages.filter(m => m.alive), en = u => u.x > o.x - 4 && u.x < o.x + BW + 4 && u.y > o.y - 8 && u.y < o.y + BH + 8; if (cs.st < 2) return;
      if (!o.done && !o.moving) { const ok = M.length && M.every(en) && e && en(e) && !(e.wait > 0); cs.bd = ok ? (cs.bd || 0) + dt : 0; if (cs.bd > 0.7) { o.moving = true; cs.st = 3; cs.w = 0; snd(G, 'creak', o.x, o.y); } }
      if (o.moving) { const v = 84 * Math.min(1, (cs.w || 0) / 1.2 + 0.15), dx = Math.min(v * dt, RX[1] - BW + 8 - o.x); for (const m of M) if (en(m) || (m.x > o.x - 30 && m.x < o.x + BW + 30)) { m.x += dx; m.x = clamp(m.x, o.x + 26, o.x + BW - 26); m.y = clamp(m.y, o.y + 24, o.y + BH - 24); } if (e) e.x = clamp(e.x + dx, o.x + 40, o.x + BW - 40); for (const u of foes(G)) if (!u.D.fly && en(u)) u.x += dx; o.x += dx; pisar(G, o); if (o.x >= RX[1] - BW + 7) { o.moving = false; o.done = true; snd(G, 'landW', o.x, o.y); } } } };
  const camY = x => (x < 1240 ? 420 : x < 1800 ? 420 : x < 2620 ? 420 + Math.sin((x - 1800) / 820 * TAU) * 118 : 420);
  W4.camHades = camY;
  W4.LV.c34 = { id: 'c34', world: 4, name: 'No mires atrás', place: 'A orillas del Aqueronte', kind: 'Escolta', theme: 'hades', W: 3480, H: 840, par: 210,
    text: 'Lleven a Eurídice hasta la luz. Camina sobre el hilo, en la mitad de los dos: avancen juntos, uno arriba y otro abajo. Si alguno se devuelve mientras ella camina, se desvanece hasta el último farol.',
    hint: 'Pueden subir, bajar o quedarse quietos: lo único prohibido es devolverse.',
    spawns: [[330, 340], [330, 500]], sources: [S(240, 280, 'light'), S(240, 570, 'fire'), S(1000, 250, 'earth'), S(1000, 590, 'plant'), S(1900, 560, 'light'), S(2500, 300, 'bolt')],
    paint(T) { T.base.fill(TT.CHASM); isla(T, 640, 420, 560, 300, TT.GRASS); P(T, (x, y) => (x > 120 && x < 1240 && Math.abs(y - 420 - Math.sin(x / 160) * 22) < 74 ? TT.STONE : null)); rect(T, 1100, 320, 1239, 520, TT.STONE);
      P(T, (x, y) => (x >= 1800 && x < 2700 && Math.abs(y - camY(x)) < 140 ? (Math.abs(y - camY(x)) < 78 ? TT.STONE : TT.GRASS) : null)); rect(T, 1801, 310, 1900, 530, TT.STONE); rect(T, 2600, 290, 3360, 550, TT.STONE); isla(T, 2700, 420, 120, 190, TT.GRASS); rect(T, 2600, 300, 3360, 540, TT.STONE); },
    props: [{ k: 'cipres', x: 300, y: 205 }, { k: 'cipres', x: 560, y: 170, s: 1.15 }, { k: 'cipres', x: 900, y: 190 }, { k: 'cipres', x: 420, y: 690 }, { k: 'cipres', x: 820, y: 680, s: 1.1 }, { k: 'estela', x: 690, y: 250, solid: 20 }, { k: 'estela', x: 500, y: 610, solid: 20 }, { k: 'estela', x: 1060, y: 240, solid: 20 }, { k: 'cipres', x: 2110, y: 420, s: 0.9 }, { k: 'estela', x: 2340, y: 520, solid: 20 }, { k: 'cipres', x: 2660, y: 250, s: 0.9 }],
    objs: [{ t: 'euri', x: 470, y: 420 }, { t: 'barca', x: 0, y: 0 }, { t: 'farolito', x: 470, y: 330, py: 420, lit0: 1 }, { t: 'farolito', x: 1130, y: 330, py: 420 }, { t: 'farolito', x: 1860, y: 330, py: 420 }, { t: 'farolito', x: 2420, y: 250, py: 320 }, { t: 'farolito', x: 2840, y: 316, py: 420 }, { t: 'exit', x: 3290, y: 420, look: 'dia' }],
    goal: G => G.cs.st >= 10, autoWin: true,
    label: G => { const s = G.cs.st, e = G.objs[0], b = G.objs[1]; return e.wait > 0 || (s > 0 && s < 9 && !e.cerca) ? 'Vayan por Eurídice: pónganla en la mitad del hilo' : foes(G).some(u => u.ag) ? '¡La agarraron! Pásenles el hilo a las ánimas' : s < 2 ? 'Avancen juntos con ella · no se devuelvan' : !b.done ? (b.moving ? 'Cuídenla en la barca' : 'Súbanse los tres a la barca') : s < 9 ? (s >= 6 ? '¡Ya casi! No miren atrás' : 'Avancen juntos con ella · no se devuelvan') : '¡La luz!'; },
    job(G, m, els, pal, human, go) { const e = G.objs[0], b = G.objs[1], s = G.cs.st; if (s < 1 || s >= 9) return null; const side = human ? (pal.y >= e.y ? -1 : 1) : m.idx ? 1 : -1; if (e.wait > 0) return go(e.lx + 40, e.ly + side * 80); if (b.moving) return go(b.x + BW * 0.5, b.y + BH / 2 + side * 46); if (!b.done && e.x > 1130) return go(b.x + BW * 0.55, b.y + BH / 2 + side * 46); if (foes(G).some(u => u.ag)) return null; const X = human ? clamp(pal.x, e.x + 10, e.x + 130) : e.x + 80; return go(Math.max(X, e.cerca ? m.x - 10 : 0), camY(Math.min(X, 3300)) + side * (X > 1800 && X < 2600 ? 84 : 92)); },
    script(G, dt) { const cs = G.cs, e = G.objs[0], n = foes(G).length; cs.w = (cs.w || 0) + dt; cs.luz = clamp((e.x - 2560) / 640, 0, 1); const an = (N, L) => wave(G, Array(N).fill('anima'), L);
      if (cs.st === 0 && G.roundT > 1) { cs.st = 1; say(G, 'Ella es Eurídice. Camina sobre el hilo… si ustedes no miran atrás.'); }
      if (cs.st === 1 && !cs.a1 && e.x > 640) { cs.a1 = 1; wave(G, ['sombra', 'sombra'], [[960, 360], [960, 490]]); an(2, [[800, 120], [800, 720]]); }
      if (cs.st === 1 && !cs.a2 && e.x > 900) { cs.a2 = 1; an(3, [[1080, 150], [1080, 700], [700, 130]]); }
      if (cs.st === 1 && e.x > 1120) { cs.st = 2; say(G, 'La barca de Caronte. Súbanse los tres: hoy no cobra.'); }
      if (cs.st === 3) { if (!cs.b1 && cs.w > 1.2) { cs.b1 = 1; an(3, [[1560, 130], [1620, 720], [1300, 110]]); } if (!cs.b2 && cs.w > 4) { cs.b2 = 1; an(3, [[1800, 200], [1800, 640], [1420, 740]]); } if (G.objs[1].done) { cs.st = 4; G.lives = Math.min(6, G.lives + 1); say(G, 'Al otro lado. Se oye… ¿viento?'); } }
      if (cs.st === 4 && e.x > 1980) { cs.st = 5; wave(G, ['sombra', 'sombra', 'sombra'], [[2260, 420], [2330, 330], [2330, 420]]); an(2, [[2000, 720], [2160, 760]]); }
      if (cs.st === 5 && !cs.c1 && e.x > 2330) { cs.c1 = 1; an(4, [[2560, 160], [2200, 130], [2620, 700], [2180, 720]]); wave(G, ['sombra'], [[2660, 420]]); }
      if (cs.st === 5 && e.x > 2620) { cs.st = 6; cs.w = 0; say(G, '¡La luz! No volteen, oigan lo que oigan.'); }
      // las sombras imitan su voz para que volteen (desde atrás)
      if (cs.st === 6) { const V = ['…espérenme…', '…¿siguen ahí?…', '…mírenme…', '…ya no estoy…']; if (cs.w > 2.4) { cs.w = 0; cs.vz = (cs.vz || 0) + 1; pop(G, e.x - 260, e.y - 60 + (cs.vz % 2) * 90, V[(cs.vz - 1) % 4], '#b9a8ee', { small: true }); snd(G, 'canto', e.x - 260, e.y); if (cs.vz <= 4) an(cs.vz % 2 ? 2 : 1, [[e.x - 420, 260], [e.x - 420, 590]]); } if (e.x > 3180) { cs.st = 9; cs.w = 0; cs.mira = 0; for (const u of foes(G)) u.hurt(G, 999, { by: 0, el: 'light', hilo: 1, dot: 1 }); snd(G, 'dawnW', 0, 0); pop(G, 0, 0, '¡EURÍDICE VUELVE!', '#ffe08a', { big: true, screen: true }); say(G, 'Nadie miró atrás. Esta vez… nadie.', 'ariadna', 0.8); G.events.push({ type: 'w4luz' }); } }
      if (cs.st === 9 && cs.w > 5) cs.st = 10; } };
})();
