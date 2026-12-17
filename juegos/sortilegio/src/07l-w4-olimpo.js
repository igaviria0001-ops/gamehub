/* =========================================================================
   MUNDO 4 · c35 «La escalera del Olimpo» — nivel VERTICAL.
   Terrazas de mármol unidas por escaleras que flotan. La regla nueva: los
   ALTARES. El hilo encima de un altar un momento y el dios responde:
   Poseidón (ola que barre la terraza), Atenea (escudos), Hefesto (el hilo
   al rojo vivo), Zeus (rayos). Cada altar descansa 14 s.
   Bloques de piedra ruedan escalera abajo. Arriba, un rayo parte la última
   escalera y hay que correr.
   ========================================================================= */
(() => {
  const { rect, cellsRect, S, pop, snd, foes, say, wave, OBJS, hilo, distHilo, espejo, stuck } = W4, CX = 520, DIOS = { poseidon: ['Poseidón', '#8fe0ff', 'water'], atenea: ['Atenea', '#ffe9a0', 'light'], hefesto: ['Hefesto', '#ffb070', 'fire'], zeus: ['Zeus', '#c9b6ff', 'bolt'] };
  // terrazas: [y de arriba, y de abajo]; escaleras: [x0, x1, y0, y1]
  const TE = [[2220, 2540], [1660, 2000], [1100, 1440], [540, 880]], ES = [[400, 640, 2000, 2220], [640, 880, 1440, 1660], [160, 400, 880, 1100], [400, 640, 240, 540]];
  W4.OLI = { TE, ES, DIOS };
  Object.assign(CREATURES, {
    centinela: { name: 'Centinela de bronce', look: 'centinela', el: 'bolt', weak: 'water', hp: 78, r: 21, speed: 66, chase: 1, bite: 7, heavy: 1, team: 9, w4: 1, hurtK: (G, c, src) => (src.hilo || src.dot ? 1 : c.st.wet > 0 ? 1.25 : 0.6), onDie: (G, c) => { snd(G, 'shatter', c.x, c.y); G.events.push({ type: 'w4frag', x: c.x, y: c.y - 40, n: 20, r: 4 }); },
      tick(G, c, dt, m, d) { if (stuck(c)) { c.tele = c.jab = 0; return false; } if (!(c.tele > 0 || c.jab > 0)) W4.face(c, m); if (W4.thrust(G, c, dt, m, d, { t: 0.26, v: 360, reach: 70, dmg: 15, range: 170, cd: 2.6, tele: 0.8 })) return false; } },
    // el cíclope herrero: martillazo en círculo y yunques al rojo que caen con sombra
    ciclope: { name: 'Cíclope herrero', look: 'ciclope', el: 'fire', weak: 'water', hp: 430, r: 40, speed: 70, chase: 1, bite: 12, heavy: 1, team: 9, w4: 1, onDie: (G, c) => { snd(G, 'topple', c.x, c.y); G.events.push({ type: 'w4frag', x: c.x, y: c.y - 60, n: 40, r: 0 }); },
      tick(G, c, dt, m, d) { if (stuck(c)) { c.bash = 0; return false; } c.cd2 = (c.cd2 == null ? 2 : c.cd2) - dt; c.cd3 = (c.cd3 == null ? 3.5 : c.cd3) - dt; if (c.rest > 0) { c.rest -= dt; c.vx *= 0.85; c.vy *= 0.85; return false; }
        if (c.bash > 0) { c.bash -= dt; c.vx *= 0.7; c.vy *= 0.7; if (c.bash <= 0) { G.events.push({ type: 'w4slam', x: c.x, y: c.y, big: 0 }); G.fx.push({ type: 'flashRing', x: c.x, y: c.y, el: 'fire', r: 170 }); for (const q of G.mages) if (q.alive && hypot(q.x - c.x, (q.y - c.y) * 1.3) < 165) { q.hurt(G, 18 * (G.biteMul || 1), { by: -1, el: 'fire' }); q.knock(q.x - c.x, q.y - c.y, 620); } c.rest = 1.1; } return false; }
        if (c.tira > 0) { c.tira -= dt; c.vx *= 0.7; c.vy *= 0.7; if (c.tira <= 0) { c.rest = 0.8; } return false; } W4.face(c, m);
        if (c.cd2 <= 0 && d < 190) { c.cd2 = 3.4; c.bash = c.bashM = 0.95; return false; }
        if (c.cd3 <= 0 && d > 120) { c.cd3 = 6; c.tira = 0.6; const n = c.hp < c.maxHp / 2 ? 4 : 3; for (let k = 0; k < n; k++) { const q = G.mages[k % 2].alive ? G.mages[k % 2] : m, a = G.rng() * TAU, r = k < 2 ? 10 : 110 + G.rng() * 80; yunque(G, q.x + Math.cos(a) * r, q.y + Math.sin(a) * r * 0.8, 1.15 + k * 0.22); } snd(G, 'swingW', c.x, c.y); return false; } } },
  });
  // lo que cae del cielo con sombra: { x, y, t, T }. Vive en G.cs.cae (viaja en línea solo)
  function yunque(G, x, y, T, k = 0) { (G.cs.cae = G.cs.cae || []).push({ x: Math.round(x), y: Math.round(y), t: 0, T, k }); }
  W4.cae = yunque; W4.caeStep = function (G, dt, R = 74, dmg = 16, el = 'fire') { const L = G.cs.cae; if (!L || !L.length) return; for (let k = L.length - 1; k >= 0; k--) { const q = L[k]; q.t += dt; if (q.t < q.T) continue; L.splice(k, 1); G.events.push({ type: 'w4cae', x: q.x, y: q.y, k: q.k }); snd(G, 'topple', q.x, q.y); for (const m of G.mages) if (m.alive && hypot(m.x - q.x, (m.y - q.y) * 1.2) < R + m.r * 0.5) { m.hurt(G, dmg * (G.biteMul || 1), { by: -1, el }); m.knock(m.x - q.x, m.y - q.y, 420); } } };
  /* ---------- altar ---------- */
  OBJS.altar = { setup(G, o) { o.v = 0; o.wait = 0; },
    step(G, o, dt) { if (o.wait > 0) { o.wait = Math.max(0, o.wait - dt); return; } if (o.cuando && !o.cuando(G)) return; const H = hilo(G); if (H && H.k > 0.2 && distHilo(H, o.x, o.y) < 32) o.v += dt / 0.8; else o.v = Math.max(0, o.v - dt * 0.4); if (o.v < 1) return; o.v = 0; o.wait = 14; const [nm, col, el] = DIOS[o.dios], t = TE[o.te], en = foes(G).filter(u => u.y > t[0] - 120 && u.y < t[1] + 120);
      G.cs.dN = (G.cs.dN || 0) + 1; pop(G, o.x, o.y - 130, `¡${nm} responde!`, col, { big: true }); G.events.push({ type: 'w4dios', k: o.dios, x: o.x, y: o.y, te: o.te }); snd(G, o.dios === 'poseidon' ? 'ola' : o.dios === 'zeus' ? 'titan' : 'dawnW', o.x, o.y);
      if (o.dios === 'poseidon') { G.cs.pos = { te: o.te, t: 0 }; }
      if (o.dios === 'atenea') for (const m of G.mages) if (m.alive) { m.buff.shield = 45; m.buff.shieldT = 12; m.hp = Math.min(m.maxHp, m.hp + 25); }
      if (o.dios === 'hefesto') { G.cs.hEl = 'fire'; G.cs.hT = 9; G.cs.hX = 9; for (const u of en) u.hurt(G, 12, { by: 0, el: 'fire', hilo: 1 }); }
      if (o.dios === 'zeus') en.sort((a, b) => b.hp - a.hp).slice(0, 6).forEach((u, k) => { (G.cs.ray = G.cs.ray || []).push({ i: u.id, x: u.x, y: u.y, t: 0.25 + k * 0.16 }); }); } };
  /* ---------- escalera que flota; la última se desarma detrás de quien sube ---------- */
  OBJS.escala = { setup(G, o) { o.cells = cellsRect(G.T, o.rect[0], o.rect[1], o.rect[2] - 1, o.rect[3] - 1); for (const i of o.cells) G.T.base[i] = TT.BRIDGE; o.v = 0; },
    step(G, o, dt) { if (!o.cae || G.cs.st < 8) return; const y = o.v = Math.max(o.v === 0 ? o.rect[3] + 70 : o.v, 0) - (G.cs.st >= 8 ? 62 : 0) * dt; let ch = false; for (const i of o.cells) if (G.T.base[i] === TT.BRIDGE && Terrain.cy(G.T, i) > y + 20) { G.T.base[i] = TT.CHASM; ch = true; } if (ch) G.T.ver++; } };
  // bloque que rueda: avisa 1 s arriba, baja por su carril y aplasta
  OBJS.roca = { setup(G, o) { o.x0 = o.x; o.y0 = o.y; o.v = 0; o.wait = o.ini || 3; }, step(G, o, dt) { if (G.cs.st < o.de || G.cs.st > o.ha) { if (!(o.v >= 2)) { o.v = 0; return; } } if (o.v === 0) { o.wait -= dt; if (o.wait <= 0) { o.v = 1; o.wait = 1.1; const M = G.mages.filter(m => m.alive), q = M[(G.rng() * M.length) | 0]; if (q) o.x = clamp(q.x, o.x0 - 60, o.x0 + 60); o.y = o.y0; snd(G, 'creak', o.x, o.y); } } else if (o.v === 1) { o.wait -= dt; if (o.wait <= 0) { o.v = 2; } } else { o.y += 330 * dt; for (const u of G.units) if (u.alive && !(u.rkT && G.time - u.rkT < 1.2) && hypot(u.x - o.x, u.y - o.y) < 34 + u.r * 0.6) { u.rkT = G.time; if (u.isMage) { if (u.dash.t > 0) continue; u.hurt(G, 15 * (G.biteMul || 1), { by: -1, el: 'earth' }); } else u.hurt(G, 40, { by: 0, el: 'earth', hilo: 1 }); u.knock(u.x - o.x || 1, 0.6, 520); } if (o.y > o.yf) { G.events.push({ type: 'w4cae', x: o.x, y: o.y, k: 2 }); o.v = 0; o.y = o.y0; o.wait = o.cada + G.rng() * 2; } } } };
  const nube = (n, r, c) => ({ t: 'porton', look: 'nube', rect: r, cond: c });
  const AL = (d, te, x, y, extra) => Object.assign({ t: 'altar', dios: d, te, x, y }, extra);
  W4.LV.c35 = { id: 'c35', world: 4, name: 'La escalera del Olimpo', place: 'Sobre las nubes', kind: 'Batalla subiendo', theme: 'olimpo', W: 1040, H: 2700, par: 240,
    text: 'Suban terraza por terraza. Pasen el hilo por encima de un altar y el dios responde: Poseidón barre, Atenea protege, Hefesto enciende el hilo y Zeus lanza rayos. Cada altar descansa 14 segundos.',
    hint: 'El mejor momento para un altar es cuando más enemigos hay.',
    spawns: [[440, 2460], [600, 2460]], sources: [S(220, 2480, 'water'), S(820, 2480, 'light'), S(200, 1930, 'bolt'), S(840, 1930, 'fire'), S(840, 1380, 'water'), S(200, 1380, 'wind'), S(200, 820, 'earth'), S(840, 820, 'bolt')], checkpoints: [[520, 1900], [520, 1340], [520, 780]],
    paint(T) { T.base.fill(TT.CHASM); for (const [a, b] of TE) { rect(T, 130, a, 909, b - 1, TT.STONE); for (const [x, y] of [[130, a], [909, a], [130, b - 1], [909, b - 1]]) { const i = Terrain.idx(T, x, y); T.base[i] = TT.CHASM; } } P2(T); },
    props: [...TE.slice(0, 4).flatMap(([a], k) => [{ k: 'col', x: 160, y: a + 46, h: 150, r: 18, solid: 20 }, { k: 'col', x: 880, y: a + 46, h: k % 2 ? 90 : 150, r: 18, broken: k % 2, solid: 20 }])],
    objs: [...ES.map((r, k) => ({ t: 'escala', rect: [r[0], r[2], r[1], r[3]], cae: k === 3 })),
      nube(1, [400, 2200, 639, 2219], G => G.cs.st >= 2), nube(2, [640, 1640, 879, 1659], G => G.cs.st >= 4), nube(3, [160, 1080, 399, 1099], G => G.cs.st >= 6), nube(4, [400, 520, 639, 539], G => G.cs.st >= 8),
      AL('poseidon', 0, 520, 2370), AL('atenea', 1, 520, 1830), AL('poseidon', 2, 330, 1290), AL('hefesto', 2, 710, 1290), AL('zeus', 3, 520, 690),
      { t: 'roca', x: 520, y: 1690, yf: 2180, de: 2, ha: 2, cada: 2.2, ini: 0.5 }, { t: 'roca', x: 760, y: 1130, yf: 1960, de: 2.5, ha: 4, cada: 4.5, ini: 4 }, { t: 'roca', x: 280, y: 570, yf: 1400, de: 6, ha: 6, cada: 2.4, ini: 0.6 },
      { t: 'crumble', rect: [130, 540, 909, 879], time: 4.6 }, { t: 'exit', x: 520, y: 170, look: 'grieta' }],
    cam: () => ({ dy: -70, zk: 0.95 }),
    goal: G => G.cs.st >= 8,
    label: G => { const s = G.cs.st, a = G.objs.find(o => o.t === 'altar' && o.te === te(G)); return s >= 8 ? '¡Corran, que la escalera se parte!' : s === 2 || s === 4 || s === 6 ? 'Suban a la siguiente terraza · ojo con los bloques' : a && a.wait > 0 ? `El altar descansa: ${Math.ceil(a.wait)} s` : `Terraza ${te(G) + 1}/4 · pasen el hilo por el altar`; },
    go(G, m) { const s = G.cs.st; if (s >= 8) return [520, 190]; if (s === 2) return [520, 1930]; if (s === 4) return [760, 1370]; if (s === 6) return [280, 800]; return null; },
    job(G, m, els, pal, human, go) { if (!pal || G.cs.st >= 8) return null; const n = foes(G).length, k = te(G); if (n < 2 && !G.units.some(u => u.kind === 'ciclope')) return null; for (const o of G.objs) if (o.t === 'altar' && o.te === k && !(o.wait > 0) && hypot(pal.x - o.x, pal.y - o.y) < (human ? 230 : 420)) return espejo(G, m, pal, human, o.x, o.y, 84); return null; },
    update(G, dt) { const cs = G.cs; baranda(G); if (cs.hX > 0) cs.hX -= dt; W4.caeStep(G, dt);
      if (cs.pos) { const p = cs.pos, t = TE[p.te]; p.t += dt; const Y = t[0] - 60 + p.t * 420; for (const u of foes(G)) if (!(u.olT && G.time - u.olT < 3) && Math.abs(u.y - Y) < 40 && u.y > t[0] - 60 && u.y < t[1] + 60) { u.olT = G.time; u.hurt(G, u.kind === 'ciclope' ? 80 : 34, { by: 0, el: 'water', hilo: 1 }); u.knock(0, 1, u.kind === 'ciclope' ? 120 : 900); if (u.st) u.st.wet = Math.max(u.st.wet || 0, 5); if (u.kind === 'ciclope') { u.bash = u.tira = 0; u.stun(1.8); } if (u.sh > 0) W4.breakShield(G, u); } if (Y > t[1] + 120) cs.pos = null; }
      if (cs.ray) { for (let k = cs.ray.length - 1; k >= 0; k--) { const q = cs.ray[k]; q.t -= dt; if (q.t > 0) continue; cs.ray.splice(k, 1); const u = G.units.find(z => z.id === q.i && z.alive) || foes(G)[0]; if (u) { G.events.push({ type: 'w4rayo', x: u.x, y: u.y }); u.hurt(G, u.kind === 'ciclope' ? 60 : 48, { by: 0, el: 'bolt', hilo: 1 }); u.stun(1); if (u.sh > 0) W4.breakShield(G, u); } } if (!cs.ray.length) cs.ray = null; } },
    script(G, dt) { const cs = G.cs, N = () => foes(G).length, n = N(), M = G.mages.filter(m => m.alive), arr = M.length ? Math.max(...M.map(m => m.y)) : 9999, w = (K, L) => wave(G, K, L); cs.w = (cs.w || 0) + dt; const T4 = (k, ...q) => q.map(([x, y]) => [x, TE[k][0] + y]);
      if (cs.st === 0 && G.roundT > 1) { cs.st = 1; cs.w = 0; say(G, 'El Olimpo. Los dioses no bajan… pero si el hilo toca su altar, responden.'); w(['hoplita', 'hoplita', 'arquero'], T4(0, [360, 80], [680, 80], [520, 60])); }
      if (cs.st === 1 && !cs.a && n <= 1 && cs.w > 4) { cs.a = 1; w(['centinela', 'hoplita', 'hoplita', 'centinela'], T4(0, [300, 80], [460, 60], [580, 60], [740, 80])); }
      if (cs.st === 1 && cs.a && !N()) { cs.st = 2; pop(G, 520, 2180, '¡Se abre la escalera!', '#ffe08a', { big: true }); }
      if (cs.st === 2 && arr < 1990) { cs.st = 3; cs.w = 0; cs.a = 0; G.checkpoint = [520, 1900]; w(['arquero', 'arquero', 'centinela', 'hoplita'], T4(1, [250, 80], [790, 80], [520, 70], [400, 90])); say(G, 'Atenea cuida a los que piensan. ¡El hilo en su altar!'); }
      if (cs.st === 3 && !cs.a && n <= 1 && cs.w > 4) { cs.a = 1; w(['polemarca', 'arquero', 'centinela'], T4(1, [520, 80], [240, 90], [800, 90])); }
      if (cs.st === 3 && cs.a && !N()) { cs.st = 4; G.lives = Math.min(6, G.lives + 1); pop(G, 760, 1620, '¡Se abre la escalera!', '#ffe08a', { big: true }); }
      if (cs.st === 4 && arr < 1430) { cs.st = 5; cs.a = 0; cs.w = 0; G.checkpoint = [520, 1340]; w(['ciclope'], T4(2, [520, 90])); pop(G, 0, 0, '¡El Cíclope herrero!', '#ffb070', { big: true, screen: true }); say(G, 'Él forjó el rayo de Zeus. Le teme al agua: ¡Poseidón!'); G.events.push({ type: 'bossWarn', x: 520, y: 1190, el: 'fire' }); }
      if (cs.st === 5 && !cs.a && cs.w > 12) { cs.a = 1; w(['hoplita', 'arquero'], T4(2, [240, 80], [800, 80])); }
      if (cs.st === 5 && !G.units.some(u => u.alive && u.kind === 'ciclope') && !n) { cs.st = 6; cs.cae = null; G.lives = Math.min(6, G.lives + 1); pop(G, 280, 1060, '¡Se abre la escalera!', '#ffe08a', { big: true }); }
      if (cs.st === 6 && arr < 870) { cs.st = 7; cs.a = 0; cs.w = 0; G.checkpoint = [520, 780]; w(['centinela', 'centinela', 'arquero', 'arquero', 'hoplita'], T4(3, [380, 80], [660, 80], [230, 90], [810, 90], [520, 60])); say(G, 'La última terraza. ¡Que responda Zeus!'); }
      if (cs.st === 7 && !cs.a && n <= 2 && cs.w > 4) { cs.a = 1; w(['centinela', 'polemarca', 'hoplita', 'arquero'], T4(3, [300, 80], [520, 70], [660, 90], [800, 90])); }
      if (cs.st === 7 && cs.a && !N()) { cs.st = 8; cs.w = 0; const cr = G.objs.find(o => o.t === 'crumble'); cr.v = 0.001; G.events.push({ type: 'w4rayo', x: 520, y: 700, big: 1 }); snd(G, 'titan', 0, 0); pop(G, 0, 0, '¡CRONOS PARTE LA ESCALERA! ¡CORRAN!', '#ffd25a', { big: true, screen: true }); say(G, '¡Ese rayo no fue de Zeus! ¡Suban, suban!', 'ariadna', 0.2); }
      if (cs.st === 8) for (const m of M) if (m.y > 560 && G.objs.find(o => o.t === 'crumble').gone) { m.x = 480 + m.idx * 80; m.y = 200; m.vx = m.vy = 0; m.iframes = 1.5; } } };
  // barandas de mármol: nadie se cae de una terraza ni de las tres primeras escaleras
  function baranda(G) { for (const u of G.units) { if (!u.alive || (u.D && u.D.fly)) continue; const r = u.r * 0.5; for (let k = 0; k < 4; k++) { const [a, b] = TE[k], up = ES[k], dn = ES[k - 1]; if (k === 3 && G.cs.st >= 8) continue; if (u.y > a - 6 && u.y < b + 6) { u.x = clamp(u.x, 146 + r, 894 - r); if (!(u.x > up[0] + 6 && u.x < up[1] - 6) && u.y < a + 14) u.y = a + 14; if (!(dn && u.x > dn[0] + 6 && u.x < dn[1] - 6) && u.y > b - 10) u.y = b - 10; } else if ((k < 3 || G.cs.st < 8) && u.y > up[2] - 2 && u.y <= up[3] + 2) u.x = clamp(u.x, up[0] + 10 + r, up[1] - 10 - r); } } }
  function te(G) { const s = G.cs.st; return s < 2 ? 0 : s < 4 ? 1 : s < 6 ? 2 : 3; }
  function P2(T) { rect(T, 330, 100, 709, 239, TT.STONE); for (const [x, y] of [[330, 100], [709, 100], [330, 239], [709, 239]]) T.base[Terrain.idx(T, x, y)] = TT.CHASM; }
})();
