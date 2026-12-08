/* =========================================================================
   JUEGO — la simulación: héroes, criaturas, golpes, flechas, botín, Lazo y
   Ascensión doble. Unidades: pixeles de arte y segundos.
   Si nadie toca los controles, los dos héroes juegan solos (demostración).
   ========================================================================= */
const Game = (() => {
  const G = { room: null, heroes: [], foes: [], arrows: [], loot: [], ghosts: [], lazo: 0, asc: null, shake: 0, hitStop: 0, time: 0, userT: -99, spawnT: 0, kills: 0, gold: 0, parts: 0, autoAsc: 16 };
  const Input = { mx: 0, my: 0, keys: {} };
  const PCOL = [{ ring: [255, 196, 80], name: 'Guardián', hex: '#ffc450' }, { ring: [110, 200, 255], name: 'Arquera', hex: '#6ec8ff' }];
  const ADUR = { a1: 0.36, a2: 0.38, a3: 0.56, shoot: 0.44, cast: 0.4, block: 0.9, hurt: 0.28 };
  const AHIT = { a1: 0.45, a2: 0.5, a3: 0.58 };
  const ADMG = { a1: 14, a2: 16, a3: 30 };

  function hero(kind, x, y, id) {
    return { kind, id, x, y, vx: 0, vy: 0, face: id ? -1 : 1, anim: 'idle', at: 0, hp: 1, hurt: 0, cd: 0, combo: 0, comboT: 0, block: 0, spCd: 2, torCd: 4, z: 0, vz: 0, P: PCOL[id], hit: false, dash: 0, inv: 0 };
  }
  function start(room) {
    G.room = room; G.foes = []; G.arrows = []; G.loot = []; G.ghosts = []; G.lazo = 0; G.asc = null; FX.clear();
    const cx = room.RW / 2, cy = room.bounds[3] - 70;
    G.heroes = [hero('guard', cx - 30, cy, 0), hero('arch', cx + 34, cy + 12, 1)];
    for (let i = 0; i < 3; i++) spawn(i * 0.5);
    G.spawnT = 0;
  }
  function spawn(delay) {
    const R = G.room, kind = rnd() < 0.55 ? 'golem' : 'mush', fromGate = rnd() < 0.6;
    const x = fromGate ? R.RW / 2 + rr(-30, 30) : pick([R.bounds[0] + 10, R.bounds[1] - 10]), y = fromGate ? R.bounds[2] + 4 : rr(R.bounds[2] + 60, R.bounds[3] - 60);
    G.foes.push({ kind, x, y, vx: 0, vy: 0, face: x < R.RW / 2 ? 1 : -1, anim: 'walk', at: rr(0, 1), hp: kind === 'golem' ? 60 : 42, max: kind === 'golem' ? 60 : 42, state: 'enter', t: -(delay || 0), hurt: 0, last: [-9, -9], alpha: 0, r: kind === 'golem' ? 13 : 15, tele: null });
  }

  /* ---------- combate ---------- */
  function damage(e, amt, from, kb, opts = {}) {
    if (e.state === 'die' || e.state === 'enter') return;
    e.hp -= amt; e.hurt = 0.12; G.hitStop = Math.max(G.hitStop, opts.big ? 0.09 : 0.05); G.shake = Math.max(G.shake, opts.big ? 5 : 2.5);
    const a = Math.atan2(e.y - from.y, e.x - from.x); e.vx += Math.cos(a) * kb; e.vy += Math.sin(a) * kb * 0.6;
    if (e.state === 'wind' && opts.stagger) { e.state = 'rec'; e.t = 0; removeTele(e); }
    e.last[from.id] = G.time;
    if (Math.abs(e.last[0] - e.last[1]) < 1.2) { e.last = [-9, -9]; addLazo(8); FX.text(e.x, e.y - 58, '¡JUNTOS!', '#ffe39a'); }
    FX.text(e.x + rr(-6, 6), e.y - 44, Math.round(amt), opts.col || '#fff6e0', opts.big);
    const cols = e.kind === 'golem' ? ['#e0925e', '#a85a32', '#ffd0a0', '#6a3420'] : ['#3c8a7a', '#1f4f48', '#e8b84a', '#9fe0cc'];
    FX.burst(e.x, e.y, 22, 7, cols, 70);
    FX.add({ k: 'spark', x: e.x - (e.x - from.x) * 0.3, y: e.y - 24, life: 0.18, rot: rnd() });
    if (e.hp <= 0) { e.state = 'die'; e.t = 0; removeTele(e); G.kills++;
      FX.burst(e.x, e.y, 20, 26, cols, 110); FX.burst(e.x, e.y, 24, 8, ['#fff2c0', '#ffd27a'], 80, { add: true, g: 40, floor: false });
      FX.add({ k: 'ring', x: e.x, y: e.y, r0: 4, r1: 34, w: 3, col: 'rgba(255,220,150,A)', life: 0.35 });
      G.loot.push({ x: e.x, y: e.y, t: 0, kind: rnd() < 0.35 ? 'part' : 'gold', vz: 90, z: 6 }); addLazo(6); }
  }
  function addLazo(v) { if (!G.asc) G.lazo = Math.min(100, G.lazo + v); }
  function removeTele(e) { if (e.tele) { e.tele.life = 0; e.tele = null; } }
  function play(h, anim) { h.anim = anim; h.at = 0; h.hit = false; }
  function guardAttack(h) {
    if (h.anim in ADUR && h.anim !== 'block' && h.at < 0.62) { h.buffer = true; return; }
    if (h.cd > 0) { h.buffer = true; return; }
    const next = G.time - h.comboT < 0.55 ? (h.combo % 3) + 1 : 1; h.combo = next; h.comboT = G.time;
    play(h, 'a' + next); h.cd = next === 3 ? 0.18 : 0.08; h.buffer = false;
    const lunge = next === 3 ? 120 : 70; h.vx += h.face * lunge;
  }
  function resolveGuard(h) {
    const big = h.anim === 'a3', reach = big ? 56 : h.anim === 'a1' ? 54 : 50, depth = big ? 22 : 16;
    let any = false;
    for (const e of G.foes) { const dx = (e.x - h.x) * h.face, dy = Math.abs(e.y - h.y);
      if (dx > -10 && dx < reach && dy < depth + e.r * 0.4) { damage(e, ADMG[h.anim] * rr(0.9, 1.1), h, big ? 220 : 120, { big, stagger: true }); any = true; } }
    if (big) { G.shake = Math.max(G.shake, 4); FX.burst(h.x + h.face * 34, h.y, 0, 14, ['#e8d8b0', '#c8b080', '#a89060'], 60, { g: 200, size: 1 }); FX.add({ k: 'ring', x: h.x + h.face * 34, y: h.y, r0: 4, r1: 30, w: 2, col: 'rgba(255,230,170,A)', life: 0.3 }); }
    if (any) addLazo(2);
  }
  function shoot(a, tgt, power) {
    play(a, 'shoot'); a.face = Math.sign(tgt.x - a.x) || a.face; a.tgt = tgt; a.power = power || 9;
  }
  function releaseArrow(a) {
    const tgt = a.tgt && a.tgt.state !== 'die' ? a.tgt : null;
    const sx = a.x + a.face * 14, sy = a.y - 34;
    const tx = tgt ? tgt.x + tgt.vx * 0.12 : a.x + a.face * 200, ty = tgt ? tgt.y - 22 : sy;
    const ang = Math.atan2(ty - sy, tx - sx), sp = 430;
    G.arrows.push({ x: sx, y: sy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 0.9, power: a.power, from: a, px: sx, py: sy });
  }
  function tormenta(a) {
    const live = G.foes.filter(e => e.state !== 'die' && e.state !== 'enter'); if (!live.length) return false;
    let from = { x: a.x + a.face * 10, y: a.y - 46 }; const pts = [from], used = new Set();
    for (let k = 0; k < 5; k++) { let best = null, bd = 190; for (const e of live) { if (used.has(e)) continue; const d = Math.hypot(e.x - from.x, e.y - 24 - from.y); if (d < bd) { bd = d; best = e; } }
      if (!best) break; used.add(best); pts.push({ x: best.x, y: best.y - 24, e: best }); from = { x: best.x, y: best.y - 24 }; }
    if (pts.length < 2) return false;
    play(a, 'cast'); FX.add({ k: 'bolt', pts, life: 0.4, seed: ri(1, 9999) }); G.flash = 0.12;
    pts.slice(1).forEach((p, i) => setTimeout(() => { damage(p.e, 20, a, 60, { col: '#bfe8ff' }); addLazo(3);
      for (const pool of G.room.pools) if (Math.hypot((p.e.x - pool.x) / (pool.rx + 26), (p.e.y - pool.y) / (pool.ry + 18)) < 1) {
        FX.add({ k: 'pool', x: pool.x, y: pool.y, rx: pool.rx, ry: pool.ry, life: 0.55, seed: ri(1, 999) }); G.poolFlash = { p: pool, t: 0.5 };
        for (const o of G.foes) if (o !== p.e && Math.hypot((o.x - pool.x) / (pool.rx + 10), (o.y - pool.y) / (pool.ry + 8)) < 1) damage(o, 12, a, 30, { col: '#bfe8ff' }); } }, i * 50));
    G.shake = Math.max(G.shake, 3); return true;
  }
  function pareja() {
    const [g, a] = G.heroes;
    if (G.lazo >= 100) { ascension(); return; }
    if (dist(g, a) > 90) { a.goTo = { x: g.x - g.face * 34, y: g.y + 8, t: 1.2 }; return; }
    a.vault = { t: 0 }; g.block = 0.8; play(g, 'block'); FX.text((g.x + a.x) / 2, Math.min(g.y, a.y) - 72, 'SALTO DESDE EL ESCUDO', '#bfe8ff'); addLazo(10);
  }
  function ascension() { if (G.asc) return; G.lazo = 100; G.asc = { t: 0, hit: false }; }
  function dodge(h, dx, dy) { const l = Math.hypot(dx, dy) || 1; if (l < 0.1) { dx = h.face; dy = 0; } h.dash = 0.22; h.inv = 0.3; h.vx = dx / Math.hypot(dx, dy || 0.0001) * 260 || h.face * 260; h.vy = (dy / Math.hypot(dx, dy || 0.0001)) * 200 || 0; }

  /* ---------- botones (táctil y teclado) ---------- */
  function press(id) {
    G.userT = G.time; const g = G.heroes[0]; if (!g || G.asc) return;
    if (id === 'ataque') guardAttack(g);
    else if (id === 'especial') { if (g.spCd <= 0) { g.block = 1.1; play(g, 'block'); g.spCd = 2.5; FX.text(g.x, g.y - 72, 'MURO DE ESCUDO', '#ffe39a'); } }
    else if (id === 'esquive') dodge(g, Input.mx || g.face, Input.my);
    else if (id === 'pareja') pareja();
  }

  /* ---------- actualización ---------- */
  function update(real) {
    G.time += real;
    let dt = real;
    if (G.asc) { const A = G.asc; A.t += real;
      if (A.t > 1.15 && !A.hit) { A.hit = true; G.shake = 10; const c = mid();
        for (const e of G.foes) if (e.state !== 'die') { e.hp = 1; damage(e, 99, c, 260, { big: true, col: '#ffe9a8' }); }
        FX.add({ k: 'ring', x: c.x, y: c.y, r0: 10, r1: 300, w: 10, col: 'rgba(255,240,200,A)', life: 0.7 });
        FX.burst(c.x, c.y, 30, 50, ['#fff2c0', '#ffd27a', '#9fd8ff'], 220, { add: true, g: 60 }); }
      if (A.t > 2.7) { G.asc = null; G.lazo = 0; } }
    if (G.hitStop > 0) { G.hitStop -= real; dt = 0; }
    const sim = G.asc ? dt * (G.asc.t < 1.15 ? 0.15 : 0.5) : dt;
    G.shake = Math.max(0, G.shake - real * 22); if (G.flash > 0) G.flash -= real;
    if (G.poolFlash) { G.poolFlash.t -= real; if (G.poolFlash.t <= 0) G.poolFlash = null; }
    const R = G.room, [x0, x1, y0, y1] = R.bounds, [g, a] = G.heroes;
    const live = G.foes.filter(e => e.state !== 'die' && e.state !== 'enter');
    const nearest = h => { let b = null, bd = 1e9; for (const e of live) { const d = dist(e, h); if (d < bd) { bd = d; b = e; } } return [b, bd]; };
    // --- Guardián: jugador o automático
    let ix = Input.mx + (Input.keys.d ? 1 : 0) - (Input.keys.a ? 1 : 0), iy = Input.my + (Input.keys.s ? 1 : 0) - (Input.keys.w ? 1 : 0);
    if (Math.hypot(ix, iy) > 0.15) G.userT = G.time;
    const auto = G.time - G.userT > 3;
    if (auto && !G.asc) {
      const [e, d] = nearest(g);
      if (e) { const tx = e.x - Math.sign(e.x - g.x || 1) * 36, ty = e.y; ix = tx - g.x; iy = (ty - g.y) * 1.4; const l = Math.hypot(ix, iy); if (l > 8) { ix /= l; iy /= l; } else ix = iy = 0;
        if (d < 58 && Math.abs(e.y - g.y) < 16 && !(g.anim in ADUR)) { g.face = Math.sign(e.x - g.x) || g.face; guardAttack(g); }
        if (g.anim in ADUR && g.anim !== 'block' && g.at > 0.6 && g.combo < 3 && d < 60) guardAttack(g);
        if (g.spCd <= 0 && G.foes.some(o => o.state === 'wind' && dist(o, g) < 60)) { g.block = 1.1; play(g, 'block'); g.spCd = 4; g.face = Math.sign(live[0].x - g.x) || g.face; FX.text(g.x, g.y - 72, 'MURO DE ESCUDO', '#ffe39a'); } }
      else { ix = (R.RW / 2 - 40 - g.x) / 60; iy = (y1 - 70 - g.y) / 60; if (Math.hypot(ix, iy) < 0.2) ix = iy = 0; }
    }
    heroStep(g, ix, iy, sim, 92);
    // --- Arquera (por ahora siempre la máquina)
    let ax = 0, ay = 0;
    if (a.vault) { a.vault.t += sim; const p = a.vault.t / 0.8; a.z = Math.sin(Math.min(1, p) * PI) * 46;
      if (a.vault.t > 0.3 && !a.vault.shot) { a.vault.shot = true; live.slice(0, 3).forEach((e, i) => setTimeout(() => { if (e && e.state !== 'die') { a.tgt = e; a.power = 14; releaseArrow(a); } }, i * 70)); }
      if (p >= 1) { a.vault = null; a.z = 0; FX.burst(a.x, a.y, 0, 10, ['#e8dcc0', '#c8b890'], 50, { g: 200 }); } }
    else if (a.goTo) { ax = a.goTo.x - a.x; ay = a.goTo.y - a.y; const l = Math.hypot(ax, ay); if (l > 6) { ax /= l; ay /= l; } else ax = ay = 0; a.goTo.t -= sim; if (a.goTo.t < 0) a.goTo = null; }
    else if (!G.asc) {
      const [e, d] = nearest(a);
      if (e) { const away = Math.atan2(a.y - e.y, a.x - e.x), want = 120;
        ax = Math.cos(away) * (want - d) / 50; ay = Math.sin(away) * (want - d) / 50 + (g.y + 14 - a.y) / 160;
        const dg = dist(a, g); if (dg > 150) { ax += (g.x - a.x) / dg; ay += (g.y - a.y) / dg; }
        const l = Math.hypot(ax, ay); if (l > 1) { ax /= l; ay /= l; } if (l < 0.18) ax = ay = 0;
        if (!(a.anim in ADUR)) a.face = Math.sign(e.x - a.x) || a.face;
        a.cd -= sim; if (a.cd <= 0 && d < 240 && !(a.anim in ADUR)) { shoot(a, e); a.cd = 0.95; }
        a.torCd -= sim; if (a.torCd <= 0 && live.length >= 2 && !(a.anim in ADUR)) { a.torCd = tormenta(a) ? rr(6, 8) : 1; } }
      else { ax = (R.RW / 2 + 40 - a.x) / 60; ay = (y1 - 60 - a.y) / 60; if (Math.hypot(ax, ay) < 0.2) ax = ay = 0; }
    }
    heroStep(a, (a.anim in ADUR) ? ax * 0.25 : ax, (a.anim in ADUR) ? ay * 0.25 : ay, sim, 86);
    // hilo de luz: no se separan demasiado
    const dh = dist(g, a); if (dh > 300) { const k = (dh - 300) * 0.03; a.x += (g.x - a.x) / dh * k; a.y += (g.y - a.y) / dh * k; }
    for (const h of G.heroes) { h.x = clamp(h.x, x0, x1); h.y = clamp(h.y, y0, y1); if (h.hurt > 0) h.hurt -= real; if (h.inv > 0) h.inv -= sim; h.hp = Math.min(1, h.hp + real * 0.03); }
    // --- criaturas
    for (const e of G.foes) foeStep(e, sim, real);
    // separación
    const bodies = G.heroes.concat(G.foes.filter(e => e.state !== 'die'));
    for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) { const p = bodies[i], q = bodies[j], rp = p.r || 10, rq = q.r || 10;
      const dx = q.x - p.x, dy = (q.y - p.y) * 1.8, d = Math.hypot(dx, dy), m = rp + rq; if (d > 0 && d < m) { const k = (m - d) / d * 0.5; p.x -= dx * k * 0.5; q.x += dx * k * 0.5; p.y -= dy * k * 0.25; q.y += dy * k * 0.25; } }
    G.foes = G.foes.filter(e => !(e.state === 'die' && e.t > 0.45));
    G.spawnT -= sim; if (G.foes.length < 4 && G.spawnT <= 0) { spawn(0); G.spawnT = rr(0.6, 1.6); }
    // flechas
    for (const r of G.arrows) { r.px = r.x; r.py = r.y; r.x += r.vx * sim; r.y += r.vy * sim; r.life -= sim;
      if (sim > 0) FX.add({ k: 'trail', x0: r.px, y0: r.py, x1: r.x, y1: r.y, life: 0.12 });
      for (const e of G.foes) if (e.state !== 'die' && e.state !== 'enter' && Math.hypot(e.x - r.x, (e.y - 22) - r.y) < e.r + 4) { damage(e, r.power, r.from, 70); r.life = 0; FX.burst(r.x, r.y, 0, 5, ['#d8f0ff', '#ffffff'], 60, { add: true, g: 0, floor: false }); break; }
      if (r.x < 0 || r.x > R.RW || r.y < 0 || r.y > R.RH) r.life = 0; }
    G.arrows = G.arrows.filter(r => r.life > 0);
    // botín
    for (const l of G.loot) { l.t += sim; l.z += l.vz * sim; l.vz -= 300 * sim; if (l.z < 0) { l.z = 0; l.vz = Math.abs(l.vz) > 30 ? -l.vz * 0.4 : 0; }
      if (l.t > 1.1) { const h = dist(l, g) < dist(l, a) ? g : a; const k = Math.min(1, sim * 7); l.x += (h.x - l.x) * k; l.y += (h.y - l.y) * k;
        if (dist(l, h) < 8 && !l.got) { l.got = true; if (l.kind === 'part') G.parts++; else G.gold += 3; FX.text(h.x, h.y - 66, l.kind === 'part' ? '+1 PARTE' : '+3 ORO', l.kind === 'part' ? '#d9b8ff' : '#ffd767'); FX.burst(h.x, h.y, 20, 6, l.kind === 'part' ? ['#d9b8ff', '#ffffff'] : ['#ffd767', '#fff2c0'], 40, { add: true, g: 0, floor: false }); } } }
    G.loot = G.loot.filter(l => !l.got);
    // estelas del esquive
    for (const h of G.heroes) if (h.dash > 0 && sim > 0 && Math.random() < 0.6) G.ghosts.push({ x: h.x, y: h.y, z: h.z, kind: h.kind, anim: h.anim, at: h.at, face: h.face, t: 0, col: h.P.hex });
    for (const o of G.ghosts) o.t += real; G.ghosts = G.ghosts.filter(o => o.t < 0.25);
    // Lazo y Ascensión automática en la demostración
    addLazo(real * 1.5); G.autoAsc -= real;
    if (G.lazo >= 100 && !G.asc && auto && G.autoAsc < 0) { ascension(); G.autoAsc = 22; }
    // ambiente: polvo dorado en el aire
    if (Math.random() < 0.25) FX.part({ x: rr(R.bounds[0], R.bounds[1]), y: rr(R.bounds[2], R.bounds[3]), z: rr(10, 60), vx: rr(-3, 3), vy: 0, vz: rr(2, 6), g: 0, life: rr(2, 4), col: '#fff0c0', add: true, size: 1, floor: false, drag: 1 });
    for (const p of R.props) if (p.fire && Math.random() < 0.3) FX.part({ x: p.x + rr(-3, 3), y: p.y, z: 30, vx: rr(-6, 6), vy: 0, vz: rr(18, 40), g: -10, life: rr(0.5, 1), col: pick(['#ffb040', '#ff7a20', '#ffe080']), add: true, size: 1, floor: false, drag: 0.98 });
    FX.update(real);
  }
  function heroStep(h, ix, iy, dt, spd) {
    const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; }
    const busy = h.anim in ADUR;
    let tx = ix * spd * (busy ? 0.15 : 1), ty = iy * spd * 0.78 * (busy ? 0.15 : 1);
    if (h.dash > 0) { h.dash -= dt; tx = h.vx; ty = h.vy; } else { h.vx += (tx - h.vx) * Math.min(1, dt * 14); h.vy += (ty - h.vy) * Math.min(1, dt * 14); }
    h.x += h.vx * dt; h.y += h.vy * dt;
    if (h.cd > 0) h.cd -= dt; if (h.block > 0) h.block -= dt; if (h.spCd > 0) h.spCd -= dt;
    const moving = Math.hypot(h.vx, h.vy) > 12;
    if (!busy && Math.abs(ix) > 0.15) h.face = Math.sign(ix);
    if (busy) {
      h.at += dt / ADUR[h.anim];
      if (h.kind === 'guard' && AHIT[h.anim] && !h.hit && h.at >= AHIT[h.anim]) { h.hit = true; resolveGuard(h); }
      if (h.anim === 'shoot' && !h.hit && h.at >= 0.66) { h.hit = true; releaseArrow(h); }
      if (h.anim === 'block' && h.block > 0) h.at = Math.min(h.at, 0.9);
      if (h.at >= 1) { const buf = h.buffer; h.anim = moving ? 'walk' : 'idle'; h.at = 0; if (buf && h.kind === 'guard') guardAttack(h); }
    } else { const want = moving ? 'walk' : 'idle'; if (h.anim !== want) { h.anim = want; h.at = 0; } h.at += dt * (moving ? Math.hypot(h.vx, h.vy) / 62 : 0.9); }
  }
  function foeStep(e, sim, real) {
    e.t += sim; if (e.hurt > 0) e.hurt -= real; e.at += sim;
    e.x += e.vx * sim; e.y += e.vy * sim; const k = Math.pow(0.002, sim); e.vx *= k; e.vy *= k;
    if (e.state === 'enter') { e.alpha = clamp(e.t / 0.5, 0, 1); e.anim = 'walk'; e.y += 22 * sim; if (e.t > 0.5) { e.state = 'walk'; e.t = 0; } return; }
    if (e.state === 'die') { e.alpha = 1 - e.t / 0.45; return; }
    const [g, a] = G.heroes, tgt = dist(e, g) < dist(e, a) * 1.2 ? g : a, d = dist(e, tgt);
    const spd = e.kind === 'golem' ? 34 : 50, reach = e.kind === 'golem' ? 34 : 48;
    if (e.state === 'walk' || e.state === 'idle') {
      if (e.state === 'walk') e.face = Math.sign(tgt.x - e.x) || e.face;
      if (d > reach) { const kx = (tgt.x - Math.sign(tgt.x - e.x) * reach * 0.8 - e.x), ky = (tgt.y - e.y); const l = Math.hypot(kx, ky) || 1; e.x += kx / l * spd * sim; e.y += ky / l * spd * 0.8 * sim; e.anim = 'walk'; }
      else { e.anim = 'idle'; if (e.t > (e.kind === 'golem' ? 0.9 : 0.6)) { e.state = 'wind'; e.t = 0; e.at = 0; e.face = Math.sign(tgt.x - e.x) || e.face;
        e.tele = { k: 'tele', x: () => e.x + e.face * (e.kind === 'golem' ? 20 : 28), y: () => e.y, r: e.kind === 'golem' ? 18 : 22, life: 9 }; FX.add(e.tele); } } }
    else if (e.state === 'wind') { e.anim = 'wind'; if (e.t > (e.kind === 'golem' ? 0.62 : 0.5)) { e.state = 'atk'; e.t = 0; e.at = 0; removeTele(e); if (e.kind === 'mush') { e.vx = e.face * 230; e.vy = (tgt.y - e.y) * 1.2; } } }
    else if (e.state === 'atk') { e.anim = 'atk';
      const hx = e.x + e.face * (e.kind === 'golem' ? 20 : 22), hy = e.y;
      if (!e.struck && e.t > (e.kind === 'golem' ? 0.1 : 0.02)) { for (const h of G.heroes) { if (h.inv > 0 || h.z > 10) continue;
          if (Math.hypot(h.x - hx, (h.y - hy) * 1.6) < (e.kind === 'golem' ? 22 : 18)) {
            if (h.block > 0 && Math.sign(e.x - h.x) === h.face) { e.struck = true; FX.burst(h.x + h.face * 12, h.y, 30, 10, ['#ffe39a', '#ffffff'], 90, { add: true, g: 0, floor: false }); FX.text(h.x, h.y - 70, '¡BLOQUEO!', '#ffe39a'); e.vx = -e.face * 160; G.hitStop = 0.06; addLazo(5); }
            else { e.struck = true; h.hp = Math.max(0.2, h.hp - 0.08); h.hurt = 0.3; G.shake = Math.max(G.shake, 4); h.vx += e.face * 120; if (!(h.anim in ADUR) || h.anim === 'shoot') play(h, 'hurt'); } } }
        if (e.kind === 'golem' && !e.dust) { e.dust = true; G.shake = Math.max(G.shake, 3); FX.burst(hx, hy, 0, 10, ['#e8d8b0', '#c8a878'], 50, { g: 200 }); FX.add({ k: 'ring', x: hx, y: hy, r0: 3, r1: 22, w: 2, col: 'rgba(255,230,180,A)', life: 0.25 }); } }
      if (e.t > (e.kind === 'golem' ? 0.35 : 0.3)) { e.state = 'rec'; e.t = 0; e.struck = false; e.dust = false; } }
    else if (e.state === 'rec') { e.anim = 'idle'; if (e.t > 0.6) { e.state = 'walk'; e.t = 0; } }
    const [x0, x1, y0, y1] = G.room.bounds; e.x = clamp(e.x, x0 - 4, x1 + 4); e.y = clamp(e.y, y0 - 8, y1);
  }
  function mid() { const [g, a] = G.heroes; return { x: (g.x + a.x) / 2, y: (g.y + a.y) / 2, id: 2 }; }
  return { G, Input, start, update, press, tormenta: () => tormenta(G.heroes[1]), ascension, mid, ADUR, PCOL };
})();
