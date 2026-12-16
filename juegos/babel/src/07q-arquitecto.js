/* =========================================================================
   EL ARQUITECTO — jefe final, en la Cima.
   El coloso de diorita que trazó la torre. Tres fases:
   1 · Lo cubre un escudo que sostienen cuatro pilares (estelas con cuñas que
       brillan). Mientras el escudo esté arriba no se le puede pegar: hay que
       romper los pilares. Persigue al que tiene más cerca: UNO LO DISTRAE
       (se queda cerca y esquiva) y EL OTRO ROMPE LOS PILARES. Golpea con su
       vara de medir (aviso redondo) y LEVANTA MUROS de ladrillo vidriado
       (aviso en el suelo) que después DERRIBA (el muro tiembla y cae hacia
       un lado: aviso en franja).
   Sin escudo queda de rodillas un momento y se le pega. Al llegar a dos
   tercios (y a un tercio) vuelve a levantar los pilares y pasa de fase.
   2 · Además trae ECOS de los jefes de abajo: el Lamassu embiste, la Naga
       muerde desde el suelo, la Esfinge salta.
   3 · Y el Amaru escupe fuego, el Gran Lobo salta, la Simurgh deja caer plumas.
   Al vencerlo se desmorona: la Cima es vuestra (botín: la piedra angular).
   En línea: pilares = criaturas 'qpil'; muros 'qwall' y ecos 'qecho' viajan
   como peligros; dir = [escudo, fase].
   ========================================================================= */
const ArqJefe = (() => {
  const G = Game.G, HP = 4400, PIL = [[150, 196], [522, 196], [150, 350], [522, 350]], VIOLET = '#b890ff';
  Game.BOSS_TITLE.arq = 'EL ARQUITECTO DE BABEL';
  const boss = () => G.foes.find(e => e.kind === 'arq');
  const pils = () => G.foes.filter(e => e.kind === 'qpil');
  const active = () => !!(G.room && G.room.id === 'cima' && G.room.kind === 'boss');
  const live = () => G.heroes.filter(h => !h.down);
  const set = (e, st) => { e.state = st; e.t = 0; };
  const clampB = (x, y) => { const B = G.room.bounds; return [clamp(x, B[0] + 20, B[1] - 20), clamp(y, B[2] + 30, B[3] - 10)]; };
  const ECHO = { 1: 'lamassu', 2: 'naga', 3: 'esfinge', 4: 'amaru', 5: 'lobo', 6: 'simurgh' };

  function start() {
    const R = G.room; G.hazards = [];
    const max = Math.round(HP * Game.hpMul() / 3.1);
    const e = { kind: 'arq', boss: true, title: Game.BOSS_TITLE.arq, x: R.RW / 2, y: 236, vx: 0, vy: 0, face: 1, anim: 'idle', at: 0, t: 0, hp: max, max, state: 'enter', phase: 1, hurt: 0, last: [-9, -9], alpha: 0, r: 34, st: {}, shield: true, inert: true, cd: 2.5, wallT: 5, echoT: 6, dir: [1, 1] };
    G.foes.push(e); G.boss = e; pillars(); G.banner = { s: 'EL ARQUITECTO', t: 0, life: 2.8 };
  }
  function pillars() { const ph = (boss() || {}).phase || 1, hp = Math.round(520 * Game.hpMul() / 3.1 * (1 + (ph - 1) * 0.25));
    G.foes = G.foes.filter(f => f.kind !== 'qpil');
    PIL.forEach(([x, y], i) => G.foes.push({ kind: 'qpil', boss: true, pi: i, x, y, face: 1, anim: 'idle', at: 0, t: 0, hp, max: hp, state: 'idle', hurt: 0, last: [-9, -9], alpha: 1, r: 14, st: {}, dir: [i, 0] }));
    const R = G.room; R.solids = (R.solids || []).filter(s => !s.qpil).concat(PIL.map(([x, y]) => ({ x0: x - 10, y0: y - 6, x1: x + 10, y1: y + 3, qpil: true }))); }
  // ¿a quién persigue? al que lo tenga cerca (el que lo distrae); si nadie, al que está rompiendo pilares
  function target(e) { const hs = live(); if (!hs.length) return null; const near = hs.filter(h => dist(h, e) < 110); if (near.length) return near.reduce((a, c) => (dist(c, e) < dist(a, e) ? c : a));
    const pl = pils().filter(p => !p.inert); if (e.shield && pl.length) return hs.reduce((a, c) => (Math.min(...pl.map(p => dist(p, c))) < Math.min(...pl.map(p => dist(p, a))) ? c : a));
    return hs.reduce((a, c) => (dist(c, e) < dist(a, e) ? c : a)); }

  /* ---------- el coloso ---------- */
  function step(e, sim, real) {
    e.t += sim; e.at += sim; if (e.hurt > 0) e.hurt -= real; if (e.mark > 0) e.mark -= sim;
    if (e.kind === 'qpil') { e.dir = [e.pi, e.inert ? 1 : 0]; return; }
    e.dir = [e.shield ? 1 : 0, e.phase];
    if (e.state === 'die') { e.anim = 'die'; e.inert = true; if (e.t > 2.8 && !e.rewarded) { e.rewarded = true; reward(e); } return; }
    // umbrales de fase: sin escudo, al llegar a 2/3 y a 1/3 vuelve a levantar los pilares
    const th = e.phase === 1 ? 0.66 : e.phase === 2 ? 0.33 : -1;
    if (!e.shield && th > 0 && e.hp <= e.max * th && e.state !== 'rebuild') { e.hp = Math.max(e.hp, e.max * th); set(e, 'rebuild'); e.inert = true; G.hazards = G.hazards.filter(z => z.k !== 'qecho'); }
    if (!e.shield && e.state !== 'rebuild' && e.state !== 'stun') { e.openT = (e.openT || 0) + sim; if (e.openT > 14) { set(e, 'rebuild'); e.inert = true; e.same = true; } }
    // pegarle al escudo: rebota (y se ve)
    if (e.shield) for (const h of live()) if (/^a\d|whirl/.test(h.anim) && dist(h, e) < 64 && G.time - (e.shT || -9) > 1.6) { e.shT = G.time; FX.play('nova', { x: e.x, y: e.y - 60, r: 60 }); FX.text(e.x, e.y - 150, '¡ESCUDO! · ROMPAN LOS PILARES', '#d8c0ff', true); }
    const tg = target(e);
    switch (e.state) {
      case 'enter': { e.alpha = clamp(e.t / 1.2, 0, 1); e.anim = e.t < 1.6 ? 'raise' : 'idle'; if (e.t > 2.2) set(e, 'walk'); break; }
      case 'walk': { e.anim = 'walk'; e.inert = e.shield; if (tg) { const dx = tg.x - e.x, dy = tg.y - e.y, l = Math.hypot(dx, dy); if (l > 60) { e.x += dx / l * 38 * sim; e.y += dy / l * 30 * sim; } else e.anim = 'idle'; if (Math.abs(dx) > 6) e.face = Math.sign(dx); [e.x, e.y] = clampB(e.x, e.y); }
        e.cd -= sim; e.wallT -= sim; if (e.phase >= 2) e.echoT -= sim;
        if (e.echoT <= 0) { echo(e); e.echoT = e.phase === 3 ? rr(4.2, 5.4) : rr(6, 7.5); }
        else if (e.wallT <= 0) { set(e, 'raise'); e.wallT = e.phase === 3 ? rr(7, 9) : rr(9, 12); }
        else if (e.cd <= 0 && tg && dist(tg, e) < 150) { set(e, 'lift'); e.face = Math.sign(tg.x - e.x) || e.face; const [x, y] = clampB(e.x + e.face * 70, e.y + clamp(tg.y - e.y, -30, 30)); G.hazards.push({ k: 'qslam', x: Math.round(x), y: Math.round(y), r: 44, max: 0, t: 0, T: 0.85, vx: 0, vy: 0 }); e.cd = e.phase === 3 ? rr(1.6, 2.2) : rr(2.3, 3); }
        break; }
      case 'lift': { e.anim = 'lift'; if (e.t > 0.85) { set(e, 'slam'); const z = G.hazards.find(q => q.k === 'qslam'); if (z) { z.dead = true; G.shake = 9; FX.play('slam', { x: z.x, y: z.y, r: 60 }); for (const h of live()) if (Math.hypot(h.x - z.x, (h.y - z.y) * 1.6) < z.r + 4) Game.hurtHero(h, 0.26, { x: z.x, y: z.y - 4 }); } } break; }
      case 'slam': { e.anim = 'slam'; if (e.t > 0.5) set(e, 'walk'); break; }
      case 'raise': { e.anim = 'raise'; if (e.t > 0.6 && !e.raised) { e.raised = true; walls(e); } if (e.t > 1.2) { e.raised = false; set(e, 'walk'); } break; }
      case 'stun': { e.anim = 'stun'; e.inert = false; if (e.t > 2.2) set(e, 'walk'); break; }
      case 'rebuild': { e.anim = 'raise'; e.inert = true; if (e.t > 1.6) { if (!e.same) { e.phase++; G.banner = { s: e.phase === 2 ? 'FASE 2 · LOS ECOS DE LA TORRE' : 'FASE 3 · TODA LA TORRE CONTRA USTEDES', t: 0, life: 2.6 }; } e.same = false; e.shield = true; e.openT = 0; pillars(); FX.play('nova', { x: e.x, y: e.y - 80, r: 160 }); G.shake = 8; set(e, 'walk'); e.echoT = 2.5; } break; }
      default: if (e.t > 0.8) set(e, 'walk');
    }
  }
  // muros: uno que separa a los dos y otro junto al que lo distrae (aviso en el suelo; después tiemblan y caen hacia un lado)
  function walls(e) {
    const hs = live(), R = G.room; if (!hs.length) return; const n = e.phase === 3 ? 3 : 2, made = [];
    for (let i = 0; i < n; i++) { const h = hs[i % hs.length], vert = rnd() < 0.5, L = vert ? rr(60, 90) : rr(80, 130);
      let x = h.x + (vert ? (rnd() < 0.5 ? -36 : 36) : rr(-20, 20)), y = h.y + (vert ? rr(-10, 10) : (rnd() < 0.5 ? -30 : 30));
      if (i === 0 && hs.length > 1) { const [a, b] = hs; x = (a.x + b.x) / 2; y = (a.y + b.y) / 2; }
      [x, y] = clampB(x, y); if (made.some(m => Math.hypot(m[0] - x, m[1] - y) < 50)) continue; made.push([x, y]);
      G.hazards.push({ k: 'qwall', x: Math.round(x), y: Math.round(y), r: Math.round(L / 2), max: 0, vx: vert ? 1 : 0, vy: rnd() < 0.5 ? -1 : 1, t: 0, T: 0.8 }); }
    G.shake = 5;
  }
  // un eco de un jefe de abajo
  function echo(e) {
    const pool = e.phase === 3 ? [1, 2, 3, 4, 5, 6] : [1, 2, 3], type = pick(pool), hs = live(), R = G.room, B = R.bounds; if (!hs.length) return; const h = pick(hs);
    if (type === 1 || type === 5) { const left = rnd() < 0.5, y = clamp(h.y, B[2] + 20, B[3] - 10), x0 = left ? B[0] - 30 : B[1] + 30, x1 = left ? B[1] + 30 : B[0] - 30;
      if (type === 5) G.hazards.push({ k: 'qecho', max: 5, x: Math.round(x0), y: Math.round(clamp(h.y - 40, B[2] + 10, B[3])), vx: Math.round(h.x), vy: Math.round(h.y), t: 0, T: 0.95, r: 0 });
      else G.hazards.push({ k: 'qecho', max: 1, x: Math.round(x0), y: Math.round(y), vx: Math.round(x1), vy: Math.round(y), t: 0, T: 1.0, r: 0 }); }
    else if (type === 2 || type === 6) { const n = type === 2 ? 3 : 7; for (let i = 0; i < n; i++) { const p = i < hs.length ? hs[i] : null, [x, y] = p ? [p.x + rr(-8, 8), p.y + rr(-4, 4)] : clampB(rr(B[0], B[1]), rr(B[2], B[3]));
        G.hazards.push({ k: 'qecho', max: type, x: Math.round(x), y: Math.round(y), vx: 0, vy: 0, t: -0.15 * i, T: 0.9, r: 20 }); } }
    else if (type === 3) { const [x, y] = [h.x, h.y]; G.hazards.push({ k: 'qecho', max: 3, x: Math.round(x), y: Math.round(y), vx: Math.round(x < R.RW / 2 ? B[1] : B[0]), vy: Math.round(y - 30), t: 0, T: 1.0, r: 40 }); }
    else if (type === 4) { const left = h.x > R.RW / 2, ox = left ? B[0] - 10 : B[1] + 10, oy = clamp(h.y, B[2] + 30, B[3] - 20), a = Math.atan2(h.y - oy, h.x - ox);
      G.hazards.push({ k: 'qecho', max: 4, x: Math.round(ox), y: Math.round(oy), vx: Math.round(a * 1000), vy: 260, t: 0, T: 1.0, r: 0, hit: new Set() }); }
    FX.text(e.x, e.y - 160, '¡UN ECO DE ' + { 1: 'L LAMASSU', 2: ' LA NAGA', 3: ' LA ESFINGE', 4: 'L AMARU', 5: 'L GRAN LOBO', 6: ' LA SIMURGH' }[type].toUpperCase() + '!', '#d8c0ff', true);
  }
  function update(sim) {
    if (!active() || !G.hazards) return; const R = G.room;
    for (const z of G.hazards) {
      if (z.k === 'qslam') { z.t += sim; if (z.t > 2) z.dead = true; }
      else if (z.k === 'qwall') { z.t += sim;
        if (z.max === 0 && z.t >= z.T) { z.max = 1; z.t = 0; z.T = 4.2; }
        else if (z.max === 1 && z.t >= z.T) { z.max = 2; z.t = 0; z.T = 0.9; }
        else if (z.max === 2 && z.t >= z.T) { z.max = 3; z.t = 0; z.T = 0.45; G.shake = Math.max(G.shake, 7); const s = z.vy;
          for (const h of live()) { const inX = z.vx ? Math.abs(h.y - z.y) < z.r && (h.x - z.x) * s > -4 && (h.x - z.x) * s < 46 : Math.abs(h.x - z.x) < z.r && (h.y - z.y) * s > -4 && (h.y - z.y) * s < 40; if (inX) Game.hurtHero(h, 0.22, { x: z.x, y: z.y }); } }
        else if (z.max === 3 && z.t >= z.T) z.dead = true; }
      else if (z.k === 'qecho') { z.t += sim; const T = z.T;
        if (z.max === 1 && z.t > T) { const p = clamp((z.t - T) / 0.6, 0, 1), x = lerp(z.x, z.vx, p); for (const h of live()) if (!(z.hit || (z.hit = new Set())).has(h) && Math.abs(h.x - x) < 30 && Math.abs(h.y - z.y) < 22) { z.hit.add(h); Game.hurtHero(h, 0.22, { x: x - Math.sign(z.vx - z.x) * 20, y: z.y }); } if (p >= 1) z.dead = true; }
        else if (z.max === 5 && z.t > T) { const p = clamp((z.t - T) / 0.42, 0, 1); if (p >= 1 && !z.boom) { z.boom = true; FX.play('slam', { x: z.vx, y: z.vy, r: 40 }); for (const h of live()) if (Math.hypot(h.x - z.vx, (h.y - z.vy) * 1.6) < 30) Game.hurtHero(h, 0.22, { x: z.vx, y: z.vy - 2 }); } if (z.t > T + 0.8) z.dead = true; }
        else if ((z.max === 2 || z.max === 6 || z.max === 3) && z.t >= T && !z.boom) { z.boom = true; if (z.max === 3) FX.play('slam', { x: z.x, y: z.y, r: 50 }); for (const h of live()) if (Math.hypot(h.x - z.x, (h.y - z.y) * 1.6) < z.r + 4) Game.hurtHero(h, z.max === 3 ? 0.24 : 0.18, { x: z.x, y: z.y - 2 }); }
        else if (z.max === 4 && z.t > T) { const a = z.vx / 1000; for (const h of live()) { if (z.hit.has(h)) continue; const dx = h.x - z.x, dy = h.y - z.y, d = Math.hypot(dx, dy); let da = Math.atan2(dy, dx) - a; while (da > PI) da -= TAU; while (da < -PI) da += TAU; if (d < z.vy && Math.abs(da) < 0.24) { z.hit.add(h); Game.hurtHero(h, 0.2, { x: z.x, y: z.y }); } } if (z.t > T + 1) z.dead = true; }
        if ((z.max === 2 || z.max === 6 || z.max === 3) && z.t > T + 0.5) z.dead = true; }
    }
    G.hazards = G.hazards.filter(z => !z.dead);
    // los muros de pie son sólidos
    const ws = G.hazards.filter(z => z.k === 'qwall' && (z.max === 1 || z.max === 2)), key = ws.map(z => z.x + ',' + z.y).join(';');
    if (R._wk !== key) { R._wk = key; R.solids = (R.solids || []).filter(s => !s.qwall).concat(ws.map(z => z.vx ? { x0: z.x - 8, y0: z.y - z.r, x1: z.x + 8, y1: z.y + z.r, qwall: true } : { x0: z.x - z.r, y0: z.y - 7, x1: z.x + z.r, y1: z.y + 4, qwall: true })); }
  }
  const prevHit = Game.onBossHit;
  Game.onBossHit = e => {
    if (e.kind === 'qpil') { if (e.inert) return; e.inert = true; e.state = 'dead'; e.hp = 0; G.shake = 8; FX.play('headcut', { x: e.x, y: e.y, z: 40 }); Game.addLazo(6);
      const R = G.room; R.solids = (R.solids || []).filter(s => !(s.qpil && Math.abs(s.x0 + 10 - e.x) < 2 && Math.abs(s.y0 + 6 - e.y) < 2));
      const left = pils().filter(p => !p.inert).length, b = boss(); FX.text(e.x, e.y - 90, left ? '¡UN PILAR MENOS! · QUEDAN ' + left : '¡SIN ESCUDO!', '#ffe9a8', true);
      if (!left && b) { b.shield = false; b.inert = false; b.openT = 0; set(b, 'stun'); G.slow = 0.5; FX.play('nova', { x: b.x, y: b.y - 80, r: 180 }); } return; }
    if (e.kind !== 'arq') return prevHit && prevHit(e);
    if (e.phase < 3 || e.shield) { e.hp = Math.max(1, e.hp); return; }
    if (e.state === 'die') return; set(e, 'die'); e.hp = 0; e.inert = true; G.slow = 1.4; G.flash = 0.5; G.shake = 16; G.hitStop = 0.2;
    G.banner = { s: '¡EL ARQUITECTO CAE! · LA CIMA ES DE USTEDES', t: 0, life: 3.2 }; G.hazards = []; for (const p of pils()) p.inert = true;
  };
  function reward(e) {
    G.parts += 14; G.gold += 220; G.boss = null; G.piedraAngular = true;
    for (let i = 0; i < 22; i++) G.loot.push({ x: e.x + rr(-80, 80), y: e.y + rr(0, 40), t: 0, kind: i < 10 ? 'part' : 'gold', vz: rr(80, 170), z: 10 });
    if (typeof Equipo !== 'undefined') Equipo.bossDrop('arquitecto');
    G.foes = G.foes.filter(f => f.kind !== 'arq' && f.kind !== 'qpil'); G.room.solids = (G.room.solids || []).filter(s => !s.qpil && !s.qwall);
    FX.text(e.x, e.y - 120, 'LA PIEDRA ANGULAR', '#ffe9a8', true);
    Game.roomCleared();
  }

  /* ---------- la máquina conoce la pelea ---------- */
  const prevNav = Game.aiNav;
  Game.aiNav = (h, o, sim) => {
    const e = boss(); if (!active() || !e || e.state === 'die') return prevNav ? prevNav(h, o, sim) : null;
    const away = (x, y) => { const dx = h.x - x, dy = (h.y - y) * 1.5, l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
    for (const z of G.hazards) {
      if (z.k === 'qslam' && Math.hypot(h.x - z.x, (h.y - z.y) * 1.6) < z.r + 12) return away(z.x, z.y);
      if (z.k === 'qwall' && z.max === 2) { const s = z.vy, inS = z.vx ? Math.abs(h.y - z.y) < z.r + 6 && (h.x - z.x) * s > -6 && (h.x - z.x) * s < 52 : Math.abs(h.x - z.x) < z.r + 6 && (h.y - z.y) * s > -6 && (h.y - z.y) * s < 46; if (inS) return z.vx ? [s, 0] : [0, s]; }
      if (z.k === 'qecho' && !z.boom && (z.max === 2 || z.max === 3 || z.max === 6) && z.t > -0.1 && Math.hypot(h.x - z.x, (h.y - z.y) * 1.6) < z.r + 12) return away(z.x, z.y);
      if (z.k === 'qecho' && z.max === 1 && z.t < z.T + 0.3 && Math.abs(h.y - z.y) < 30) return [0, h.y < z.y ? -1 : 1];
      if (z.k === 'qecho' && z.max === 5 && z.t < z.T && Math.hypot(h.x - z.vx, (h.y - z.vy) * 1.6) < 40) return away(z.vx, z.vy);
    }
    if (!e.shield) return null; // sin escudo: a pegarle
    // con escudo: uno distrae y el otro rompe pilares (la máquina hace lo que el compañero no está haciendo)
    const pl = pils().filter(p => !p.inert); if (!pl.length) return null;
    const oDistracts = o && !o.down && dist(o, e) < 120, distract = !oDistracts && (G.ctrl[o.id] === 'human' ? Math.min(...pl.map(p => dist(p, o))) < 70 : h.id === 0);
    if (distract) { const tx = e.x + (e.x < 200 ? 78 : e.x > 472 ? -78 : h.x < e.x ? -78 : 78), ty = e.y + 12, d = Math.hypot(tx - h.x, ty - h.y); if (d > 12) return [(tx - h.x) / d, (ty - h.y) / d]; h.face = Math.sign(e.x - h.x) || h.face; return [0, 0]; }
    return null; // romper pilares: la máquina ya va al más cercano (el coloso con escudo no cuenta como blanco)
  };

  /* ---------- dibujo ---------- */
  function drawPillar(img, e) { const k = e.dir && e.dir[1] ? 4 : clamp(Math.floor((1 - e.hp / e.max) * 4), 0, 3); img(Arquitecto.pillar(k), e.x, e.y, 16, 74, e.alpha == null ? 1 : e.alpha); if (e.hurt > 0 && k < 4) img(Arquitecto.pillar(k), e.x, e.y - 1, 16, 74, 0.5); }
  // los muros (bloques en fila, ordenados por profundidad) y los ecos (siluetas violetas de los jefes de abajo)
  function depthItems() {
    if (!active() || !G.hazards) return []; const out = [], BL = Arquitecto.block();
    for (const z of G.hazards) {
      if (z.k === 'qwall' && z.max >= 1) { const n = Math.max(2, Math.round(z.r * 2 / 16)), shake = z.max === 2 ? (Math.floor(G.time * 30) % 2 ? 1 : -1) : 0, fall = z.max === 3 ? clamp(z.t / z.T, 0, 1) : 0, rise = z.max === 1 ? clamp(z.t / 0.25, 0, 1) : 1;
        for (let i = 0; i < n; i++) { const u = (i + 0.5) / n - 0.5, x = z.vx ? z.x : z.x + u * z.r * 2, y = z.vx ? z.y + u * z.r * 2 : z.y, dx = z.vx ? z.vy * fall * 30 : 0, dy = z.vx ? 0 : z.vy * fall * 26;
          out.push({ y: y + dy, draw: img => img(BL, x + dx + shake, y + dy + (1 - rise) * 20 + fall * 12, 9, 32, (1 - fall) * rise) }); } }
      else if (z.k === 'qecho') { const d = echoDraw(z); if (d) out.push(d); }
    }
    return out;
  }
  function echoDraw(z) {
    const T = z.T, ghost = (c, x, y, ox, oy, a) => (img, api) => { if (!api) return; api.tinted(c, VIOLET, 0.85 * a, x, y, ox, oy, 'lighter'); img(c, x, y, ox, oy, 0.25 * a); };
    if (z.max === 1 && z.t > T - 0.2) { const p = clamp((z.t - T) / 0.6, 0, 1), x = lerp(z.x, z.vx, p), S = Lamassu.init().n, fr = S.charge ? S.charge[Math.floor(G.time * 10) % S.charge.length] : S.walk[0], f = z.vx > z.x ? 1 : -1;
      return { y: z.y, draw: ghost(f > 0 ? fr.r : fr.l, x, z.y, f > 0 ? Lamassu.OX : Lamassu.FW - Lamassu.OX, Lamassu.OY, Math.min(1, (z.t - T + 0.2) / 0.2) * (1 - Math.max(0, p - 0.8) / 0.2)) }; }
    if (z.max === 5 && z.t > T - 0.15) { const p = clamp((z.t - T) / 0.42, 0, 1), x = lerp(z.x, z.vx, p), y = lerp(z.y, z.vy, p), S = GranLobo.init().n, fr = S.leap[0], f = z.vx > z.x ? 1 : -1;
      return { y, draw: ghost(f > 0 ? fr.r : fr.l, x, y - Math.sin(p * PI) * 40, f > 0 ? GranLobo.OX : GranLobo.FW - GranLobo.OX, GranLobo.OY, Math.max(0, 1 - Math.max(0, z.t - T - 0.5) / 0.3)) }; }
    if (z.max === 2 && z.t > T - 0.25 && z.t < T + 0.5) { const H = Naga.init().head(false, z.t > T - 0.08 ? 'open' : 'idle', true), up = clamp((z.t - T + 0.25) / 0.25, 0, 1);
      return { y: z.y, draw: ghost(H.c, z.x, z.y - up * 22, Naga.HOX, Naga.HOY, Math.min(1, up * 2) * (z.t > T ? 1 - (z.t - T) / 0.5 : 1)) }; }
    if (z.max === 3 && z.t > T - 0.5 && z.t < T + 0.5) { const p = clamp((z.t - T + 0.5) / 0.5, 0, 1), S = Esfinge.init().n, fr = (S.leap || S.walk)[0], x = lerp(z.vx, z.x, p), y = lerp(z.vy, z.y, p), f = z.x > z.vx ? 1 : -1;
      return { y, draw: ghost(f > 0 ? fr.r : fr.l, x, y - Math.sin(p * PI) * 50, f > 0 ? Esfinge.OX : Esfinge.FW - Esfinge.OX, Esfinge.OY, z.t > T ? 1 - (z.t - T) / 0.5 : 1) }; }
    if (z.max === 4 && z.t > T - 0.6) { const H = Amaru.init().head('fire', 'open', true), f = Math.cos(z.vx / 1000) > 0 ? 1 : -1;
      return { y: z.y, draw: ghost(f > 0 ? H.r : H.l, z.x + f * 10, z.y - 40, f > 0 ? Amaru.HOX : Amaru.W - Amaru.HOX, Amaru.HOY, Math.min(1, (z.t - T + 0.6) / 0.3) * Math.max(0, 1 - Math.max(0, z.t - T - 0.7) / 0.3)) }; }
    if (z.max === 6 && z.t > T - 0.35 && z.t < T) { const p = clamp((z.t - T + 0.35) / 0.35, 0, 1), P = Simurgh.plume(); return { y: z.y, draw: ghost(P, z.x + (1 - p) * 26, z.y - (1 - p) * 150, 5, 20, 1) }; }
    return null;
  }
  // capa aditiva: el escudo y los rayos de los pilares, avisos (golpe, muros, ecos)
  function drawLow(g) {
    if (!active()) return; const T = G.time, e = boss(); if (!e) return; const z0 = G.hazards || [];
    if (e.dir && e.dir[0] && e.state !== 'die') { const pul = 0.6 + 0.4 * Math.sin(T * 4);
      for (const p of pils()) if (!p.dir || !p.dir[1]) { const sx = p.x, sy = p.y - 66, ex = e.x, ey = e.y - 110, n = 26; for (let k = 0; k <= n; k++) { if ((k + Math.floor(T * 16)) % 4 === 0) continue; const u = k / n; g.fillStyle = `rgba(200,170,255,${0.55 * pul})`; g.fillRect(Math.round(lerp(sx, ex, u)) - 1, Math.round(lerp(sy, ey, u) - Math.sin(u * PI) * 16) - 1, 2, 2); } }
      g.strokeStyle = `rgba(210,180,255,${0.45 * pul})`; g.lineWidth = 2; g.beginPath(); g.ellipse(e.x, e.y - 76, 54, 86, 0, 0, TAU); g.stroke();
      for (let k = 0; k < 12; k++) { const a = k / 12 * TAU + T * 0.4, x = e.x + Math.cos(a) * 54, y = e.y - 76 + Math.sin(a) * 86; g.fillStyle = `rgba(255,236,180,${0.7 * pul})`; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); }
      g.fillStyle = `rgba(180,140,255,${0.08 * pul})`; g.beginPath(); g.ellipse(e.x, e.y - 76, 54, 86, 0, 0, TAU); g.fill(); }
    for (const z of z0) {
      if (z.k === 'qslam') { const p = clamp(z.t / z.T, 0, 1); g.strokeStyle = `rgba(255,220,140,${0.4 + 0.5 * p})`; g.lineWidth = 1; g.beginPath(); g.ellipse(z.x, z.y, z.r * (1.3 - 0.3 * p), z.r * 0.42 * (1.3 - 0.3 * p), 0, 0, TAU); g.stroke(); g.fillStyle = `rgba(255,200,120,${0.1 + 0.18 * p})`; g.beginPath(); g.ellipse(z.x, z.y, z.r * p, z.r * 0.42 * p, 0, 0, TAU); g.fill(); }
      else if (z.k === 'qwall') { const vert = z.vx, s = z.vy;
        if (z.max === 0) { const p = clamp(z.t / z.T, 0, 1); g.fillStyle = `rgba(150,180,255,${0.25 + 0.4 * p})`; if (vert) g.fillRect(z.x - 2, z.y - z.r, 4, z.r * 2); else g.fillRect(z.x - z.r, z.y - 2, z.r * 2, 4); }
        if (z.max === 2) { const a = 0.2 + 0.25 * Math.sin(T * 24); g.fillStyle = `rgba(255,120,90,${a})`; if (vert) g.fillRect(s > 0 ? z.x : z.x - 46, z.y - z.r, 46, z.r * 2); else g.fillRect(z.x - z.r, s > 0 ? z.y : z.y - 40, z.r * 2, 40); } }
      else if (z.k === 'qecho' && z.t >= 0 && z.t < z.T) { const p = clamp(z.t / z.T, 0, 1), c = `rgba(200,170,255,${0.35 + 0.5 * p})`;
        if (z.max === 1) { g.fillStyle = c; for (let x = Math.min(z.x, z.vx); x < Math.max(z.x, z.vx); x += 5) if ((x / 5 + Math.floor(T * 14)) % 3) g.fillRect(Math.round(x), z.y - 1, 3, 2); }
        else if (z.max === 5) { g.fillStyle = c; for (let k = 0; k <= 20; k++) if ((k + Math.floor(T * 14)) % 3) g.fillRect(Math.round(lerp(z.x, z.vx, k / 20)), Math.round(lerp(z.y, z.vy, k / 20)), 2, 2); g.strokeStyle = c; g.beginPath(); g.ellipse(z.vx, z.vy, 22, 9, 0, 0, TAU); g.stroke(); }
        else if (z.max === 4) { const a = z.vx / 1000; g.fillStyle = `rgba(200,170,255,${0.08 + 0.12 * p})`; g.beginPath(); g.moveTo(z.x, z.y); g.arc(z.x, z.y, z.vy, a - 0.24, a + 0.24); g.closePath(); g.fill(); }
        else { g.strokeStyle = c; g.lineWidth = 1; g.beginPath(); g.ellipse(z.x, z.y, z.r * (1.3 - 0.3 * p), z.r * 0.45 * (1.3 - 0.3 * p), 0, 0, TAU); g.stroke(); } }
      else if (z.k === 'qecho' && z.max === 4 && z.t >= z.T && z.t < z.T + 1) { const a = z.vx / 1000, L = z.vy * Math.min(1, (z.t - z.T) / 0.2); for (let r = 0; r < 50; r++) { const q = mulberry(r * 29 + Math.floor(T * 30)), d = L * Math.sqrt(q()), an = a + (q() - 0.5) * 0.48; g.fillStyle = q() < 0.4 ? 'rgba(255,240,220,0.85)' : 'rgba(200,150,255,0.7)'; g.fillRect(Math.round(z.x + Math.cos(an) * d), Math.round(z.y + Math.sin(an) * d), 3, 3); } }
    }
  }
  const seen = new WeakMap();
  function cosmetic() {
    if (!active()) return; const e = boss(), P = k => Math.random() < k * FX.budget;
    for (const z of G.hazards || []) if (z.k === 'qwall') { const was = seen.get(z); seen.set(z, z.max); if (z.max === 1 && was === 0) FX.cburst(z.x, z.y, 4, 16, ['#8aa0d0', '#c8d0e8', '#2a4ea8'], 90, { g: 220, floor: true });
      if (z.max === 3 && was === 2) for (let k = 0; k < 14; k++) FX.cpart({ sh: 'chunk', x: z.x + (z.vx ? 0 : rr(-z.r, z.r)), y: z.y + (z.vx ? rr(-z.r, z.r) : 0), z: rr(4, 26), vx: z.vx ? z.vy * rr(40, 120) : rr(-30, 30), vy: z.vx ? 0 : z.vy * rr(30, 90), vz: rr(20, 80), g: 300, life: rr(0.6, 1.1), col: pick(['#2a4ea8', '#4a72c8', '#d8b860']), size: ri(2, 3), floor: true, drag: 0.6 }); }
    if (!e) return;
    if (e.state === 'stun' && P(0.5)) FX.cpart({ sh: 'star', x: e.x + Math.cos(G.time * 5) * 22, y: e.y, z: 150 + Math.sin(G.time * 5) * 5, vx: 0, vy: 0, vz: 0, g: 0, col: '#fff0a0', add: true, life: 0.25, floor: false, ph: rnd() * 9 });
    if (e.phase >= 2 && e.state !== 'die' && P(0.5)) FX.cpart({ sh: 'star', x: e.x + rr(-24, 24), y: e.y, z: rr(20, 150), vx: 0, vy: 0, vz: rr(6, 20), g: 0, col: pick(['#ffe8a0', '#c8a8ff']), add: true, life: 0.6, floor: false, ph: rnd() * 9 });
  }
  function lights(L) {
    if (!active()) return; const e = boss(); if (!e) return;
    if (e.dir && e.dir[0]) L(e.x, e.y - 76, 180, [190, 160, 255], 0.55);
    for (const p of pils()) if (!p.dir || !p.dir[1]) L(p.x, p.y - 66, 70, [210, 180, 255], 0.6);
    if (e.phase >= 2) L(e.x, e.y - 130, 90, [255, 230, 160], 0.5);
  }
  Game.startArq = start;
  const dbg = { pils, breakAll: () => { for (const p of pils()) if (!p.inert) { p.hp = 1; Game.damage(p, 99, G.heroes[0], 0, { noCrit: true }); } }, echo: t => { const e = boss(); if (e) { const o = Math.random; Math.random = () => 0.999; e.phase = Math.max(e.phase, t > 3 ? 3 : 2); echo(e); Math.random = o; } }, walls: () => walls(boss()) };
  return { start, step, update, drawPillar, depthItems, drawLow, cosmetic, lights, boss, dbg };
})();
