/* =========================================================================
   JUEGO — la simulación: héroes, criaturas, golpes, flechas, botín, oleadas,
   caer y levantar al compañero, Lazo y Ascensión doble.
   Unidades: pixeles de arte y segundos.
   Cada héroe lo maneja una persona ('human') o la máquina ('ai').
   En la portada los dos los maneja la máquina (demostración).
   ========================================================================= */
const Game = (() => {
  const G = { room: null, heroes: [], foes: [], arrows: [], loot: [], ghosts: [], lazo: 0, asc: null, shake: 0, hitStop: 0, time: 0,
    kills: 0, gold: 0, parts: 0, wave: 0, waveT: 0, toSpawn: 0, banner: null, ctrl: ['ai', 'ai'], demo: true, hurtFlash: [0, 0], autoAsc: 16, hold: [false, false], slow: 0 };
  const Input = { p: [{ mx: 0, my: 0 }, { mx: 0, my: 0 }], keys: {} };
  const PCOL = [{ ring: [255, 196, 80], name: 'Guardián', hex: '#ffc450' }, { ring: [110, 200, 255], name: 'Arquera', hex: '#6ec8ff' }];
  const ADUR = { a1: 0.26, a2: 0.28, a3: 0.42, shoot: 0.28, cast: 0.34, block: 0.7, hurt: 0.22 };
  const AHIT = { a1: 0.45, a2: 0.5, a3: 0.58 };
  const ADMG = { a1: 14, a2: 16, a3: 30 };
  const SPCD = { guard: 3.2, arch: 6 }; // recarga del especial
  const FOE = { golem: { hp: 64, r: 13, spd: 44, reach: 34, wind: 0.55, dmg: 0.16, atk: 0.32 }, mush: { hp: 42, r: 15, spd: 66, reach: 48, wind: 0.42, dmg: 0.11, atk: 0.28 } };
  const WAVES = [[['golem', 2], ['mush', 2]], [['mush', 4], ['golem', 1]], [['golem', 3], ['mush', 4]]];

  function hero(kind, x, y, id) {
    return { kind, id, x, y, vx: 0, vy: 0, face: id ? -1 : 1, anim: 'idle', at: 0, hp: 1, hurt: 0, cd: 0, combo: 0, comboT: 0, block: 0, sp: 0, z: 0, P: PCOL[id], hit: false, dash: 0, dashCd: 0, inv: 0, down: false, revive: 0, r: 10, aiCd: 0.6 };
  }
  function start(room) {
    G.room = room; G.foes = []; G.arrows = []; G.loot = []; G.ghosts = []; G.lazo = 0; G.asc = null; G.banner = null; FX.clear();
    const cx = room.RW / 2, cy = room.bounds[3] - 80;
    G.heroes = [hero('guard', cx - 30, cy, 0), hero('arch', cx + 34, cy + 12, 1)];
    G.wave = 0; nextWave(1.2);
  }
  function setControl(c0, c1) { G.ctrl = [c0, c1]; G.demo = c0 === 'ai' && c1 === 'ai'; }
  /* ---------- oleadas ---------- */
  function nextWave(delay) {
    G.wave++; if (G.wave > WAVES.length) G.wave = 1;
    const list = []; for (const [k, n] of WAVES[G.wave - 1]) for (let i = 0; i < n; i++) list.push(k);
    G.queue = list.sort(() => rnd() - 0.5); G.waveT = delay || 0;
    G.banner = { s: 'OLEADA ' + G.wave + ' DE ' + WAVES.length, t: 0, life: 1.6 };
  }
  function spawn(kind) {
    const R = G.room, F = FOE[kind], fromGate = rnd() < 0.55;
    const x = fromGate ? R.RW / 2 + rr(-30, 30) : pick([R.bounds[0] + 8, R.bounds[1] - 8]), y = fromGate ? R.bounds[2] + 2 : rr(R.bounds[2] + 50, R.bounds[3] - 50);
    G.foes.push({ kind, x, y, vx: 0, vy: 0, face: x < R.RW / 2 ? 1 : -1, anim: 'walk', at: rr(0, 1), hp: F.hp, max: F.hp, state: 'enter', t: 0, hurt: 0, last: [-9, -9], alpha: 0, r: F.r, tele: null });
    FX.burst(x, y, 4, 10, ['#d8c49a', '#b89a6a'], 40, { g: 120 });
  }

  /* ---------- combate ---------- */
  function damage(e, amt, from, kb, opts = {}) {
    if (e.state === 'die' || e.state === 'enter') return;
    let crit = false;
    if ((from.id === 0 || from.id === 1) && !opts.noCrit && (e.state === 'wind' || Math.sign(from.x - e.x) === -e.face || opts.crit)) { crit = true; amt *= 1.5; }
    e.hp -= amt; e.hurt = 0.12; G.hitStop = Math.max(G.hitStop, crit ? 0.1 : opts.big ? 0.08 : 0.045); G.shake = Math.max(G.shake, crit ? 5 : opts.big ? 4.5 : 2.2);
    if (crit) { FX.text(e.x, e.y - 70, '¡CRÍTICO!', '#ffd23a'); FX.add({ k: 'ring', x: e.x, y: e.y - 24, r0: 2, r1: 22, w: 2, col: 'rgba(255,230,120,A)', life: 0.2 }); }
    const a = Math.atan2(e.y - from.y, e.x - from.x), km = e.kind === 'golem' ? (opts.big ? 0.6 : 0.3) : 0.8; e.vx += Math.cos(a) * kb * km; e.vy += Math.sin(a) * kb * km * 0.6;
    if (e.state === 'wind' && opts.stagger && (opts.big || e.kind !== 'golem')) { e.state = 'rec'; e.t = 0; removeTele(e); FX.text(e.x, e.y - 62, '¡INTERRUMPIDO!', '#ffd27a'); }
    if (from.id === 0 || from.id === 1) { e.last[from.id] = G.time;
      if (Math.abs(e.last[0] - e.last[1]) < 1.2) { e.last = [-9, -9]; addLazo(8); FX.text(e.x, e.y - 58, '¡JUNTOS!', '#ffe39a'); } }
    FX.text(e.x + rr(-6, 6), e.y - 44, Math.round(amt), crit ? '#ffd23a' : opts.col || '#fff6e0', opts.big || crit);
    const cols = e.kind === 'golem' ? ['#e0925e', '#a85a32', '#ffd0a0', '#6a3420'] : ['#3c8a7a', '#1f4f48', '#e8b84a', '#9fe0cc'];
    FX.burst(e.x, e.y, 22, 7, cols, 70);
    FX.add({ k: 'spark', x: e.x - (e.x - from.x) * 0.3, y: e.y - 24, life: 0.18, rot: rnd() });
    if (e.hp <= 0) { e.state = 'die'; e.t = 0; removeTele(e); G.kills++;
      FX.burst(e.x, e.y, 20, 26, cols, 110); FX.burst(e.x, e.y, 24, 8, ['#fff2c0', '#ffd27a'], 80, { add: true, g: 40, floor: false });
      FX.add({ k: 'ring', x: e.x, y: e.y, r0: 4, r1: 34, w: 3, col: 'rgba(255,220,150,A)', life: 0.35 });
      G.loot.push({ x: e.x, y: e.y, t: 0, kind: rnd() < 0.3 ? 'part' : 'gold', vz: 90, z: 6 }); addLazo(6);
      if (!G.queue.length && !G.foes.some(f => f !== e && f.state !== 'die')) { G.slow = 0.45; G.shake = 7; } }
  }
  function hurtHero(h, amt, from) {
    if (h.down || h.inv > 0 || h.z > 10 || G.asc) return false;
    const lost = Math.min(amt, h.hp); h.hp = Math.max(0, h.hp - amt); h.hurt = 0.35; h.inv = 0.45; G.shake = Math.max(G.shake, 4); G.hurtFlash[h.id] = 0.35;
    h.vx += Math.sign(h.x - from.x || 1) * 120; FX.text(h.x, h.y - 66, '-' + Math.round(lost * 100), '#ff8a7a');
    if (h.hp <= 0) { h.down = true; h.revive = 0; h.anim = 'hurt'; h.at = 1; FX.text(h.x, h.y - 76, '¡CAÍDO!', '#ff9a8a', true); FX.burst(h.x, h.y, 10, 12, ['#e8d8b0', '#c8a878'], 60, { g: 200 }); }
    else if (!(h.anim in ADUR) || h.anim === 'shoot' || h.anim === 'cast') play(h, 'hurt');
    return true;
  }
  function addLazo(v) { if (!G.asc) G.lazo = Math.min(100, G.lazo + v); }
  function removeTele(e) { if (e.tele) { e.tele.life = 0; e.tele = null; } }
  function play(h, anim) { h.anim = anim; h.at = 0; h.hit = false; }
  const busy = h => h.anim in ADUR;
  function nearestFoe(h, maxD, cone) {
    let b = null, bd = maxD || 1e9;
    for (const e of G.foes) { if (e.state === 'die' || e.state === 'enter') continue; const dx = e.x - h.x, d = Math.hypot(dx, (e.y - h.y) * 1.3);
      if (cone && Math.sign(dx) !== h.face && Math.abs(dx) > 14) continue; if (d < bd) { bd = d; b = e; } }
    return b;
  }
  /* ataque del Guardián: combo de tres golpes */
  function guardAttack(h) {
    const running = h.dash > 0 || G.time - (h.dashEnd || -9) < 0.14;
    if (!running && busy(h) && h.anim !== 'block' && h.anim !== 'hurt' && h.at < 0.45) { h.buffer = true; return; }
    if (!running && h.cd > 0) { h.buffer = true; return; }
    const t = nearestFoe(h, 80); if (t) h.face = Math.sign(t.x - h.x) || h.face;
    if (running) { h.dash = 0; h.combo = 1; h.comboT = G.time; play(h, 'a1'); h.dashStrike = true; h.vx = h.face * 300; h.cd = 0.06; h.buffer = false; FX.add({ k: 'ring', x: h.x, y: h.y, r0: 2, r1: 16, w: 2, col: 'rgba(255,220,150,A)', life: 0.18 }); return; }
    const next = G.time - h.comboT < 0.5 ? (h.combo % 3) + 1 : 1; h.combo = next; h.comboT = G.time; h.dashStrike = false;
    play(h, 'a' + next); h.cd = next === 3 ? 0.12 : 0.04; h.buffer = false; h.vx += h.face * (next === 3 ? 150 : 90);
  }
  function resolveGuard(h) {
    const big = h.anim === 'a3', reach = big ? 56 : h.anim === 'a1' ? 54 : 50, depth = big ? 22 : 16;
    let any = false;
    for (const e of G.foes) { const dx = (e.x - h.x) * h.face, dy = Math.abs(e.y - h.y);
      if (dx > -10 && dx < reach + (h.dashStrike ? 10 : 0) && dy < depth + e.r * 0.4) { damage(e, ADMG[h.anim] * rr(0.9, 1.1) * (h.dashStrike ? 1.5 : 1), h, big || h.dashStrike ? 220 : 120, { big: big || h.dashStrike, stagger: true, crit: h.dashStrike }); any = true; } }
    if (big) { G.shake = Math.max(G.shake, 4); FX.burst(h.x + h.face * 34, h.y, 0, 14, ['#e8d8b0', '#c8b080', '#a89060'], 60, { g: 200, size: 1 }); FX.add({ k: 'ring', x: h.x + h.face * 34, y: h.y, r0: 4, r1: 30, w: 2, col: 'rgba(255,230,170,A)', life: 0.3 }); }
    if (any) addLazo(2);
  }
  /* disparo de la Arquera: apunta sola a la criatura más cercana hacia donde mira */
  function archAttack(a) {
    const running = a.dash > 0 || G.time - (a.dashEnd || -9) < 0.14;
    if (!running && busy(a) && a.anim !== 'hurt') { if (a.at > 0.55) a.buffer = true; return; }
    const t = nearestFoe(a, 260, true) || nearestFoe(a, 160);
    a.tgt = t; if (t) a.face = Math.sign(t.x - a.x) || a.face; a.power = 9; a.buffer = false;
    if (running) { a.dash = 0; a.power = 13; a.crit = true; play(a, 'shoot'); a.at = 0.6; return; }
    a.crit = false; play(a, 'shoot');
  }
  function releaseArrow(a) {
    const tgt = a.tgt && a.tgt.state !== 'die' ? a.tgt : null;
    const sx = a.x + a.face * 14, sy = a.y - 34;
    const tx = tgt ? tgt.x + tgt.vx * 0.12 : a.x + a.face * 200, ty = tgt ? tgt.y - 22 : sy;
    const ang = Math.atan2(ty - sy, tx - sx), sp = 430;
    G.arrows.push({ x: sx, y: sy, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, life: 0.9, power: a.power, from: a, px: sx, py: sy, crit: a.crit });
  }
  function tormenta(a) {
    const live = G.foes.filter(e => e.state !== 'die' && e.state !== 'enter'); if (!live.length) return false;
    let from = { x: a.x + a.face * 10, y: a.y - 46 }; const pts = [from], used = new Set();
    for (let k = 0; k < 5; k++) { let best = null, bd = 190; for (const e of live) { if (used.has(e)) continue; const d = Math.hypot(e.x - from.x, e.y - 24 - from.y); if (d < bd) { bd = d; best = e; } }
      if (!best) break; used.add(best); pts.push({ x: best.x, y: best.y - 24, e: best }); from = { x: best.x, y: best.y - 24 }; }
    if (pts.length < 2) return false;
    play(a, 'cast'); FX.add({ k: 'bolt', pts, life: 0.4, seed: ri(1, 9999) }); G.flash = 0.12;
    pts.slice(1).forEach((p, i) => later(i * 0.05, () => { damage(p.e, 20, a, 60, { col: '#bfe8ff' }); addLazo(3);
      for (const pool of G.room.pools) if (Math.hypot((p.e.x - pool.x) / (pool.rx + 26), (p.e.y - pool.y) / (pool.ry + 18)) < 1) {
        FX.add({ k: 'pool', x: pool.x, y: pool.y, rx: pool.rx, ry: pool.ry, life: 0.55, seed: ri(1, 999) }); G.poolFlash = { p: pool, t: 0.5 };
        for (const o of G.foes) if (o !== p.e && Math.hypot((o.x - pool.x) / (pool.rx + 10), (o.y - pool.y) / (pool.ry + 8)) < 1) damage(o, 12, a, 30, { col: '#bfe8ff' }); } }));
    G.shake = Math.max(G.shake, 3); return true;
  }
  /* temporizadores en tiempo de juego (respetan la pausa y la cámara lenta) */
  let timers = [];
  function later(t, fn) { timers.push({ t, fn }); }
  function special(h) {
    if (h.sp > 0 || h.down) return;
    if (h.kind === 'guard') { h.block = 1.1; play(h, 'block'); h.sp = SPCD.guard; FX.text(h.x, h.y - 72, 'MURO DE ESCUDO', '#ffe39a'); }
    else if (tormenta(h)) h.sp = SPCD.arch; else FX.text(h.x, h.y - 66, 'SIN BLANCO', '#bfe8ff');
  }
  function pareja(by) {
    const [g, a] = G.heroes;
    if (G.lazo >= 100) { ascension(); return; }
    if (g.down || a.down) return;
    if (dist(g, a) > 90) { const o = G.heroes[1 - by.id]; if (G.ctrl[o.id] === 'ai') o.goTo = { x: by.x - by.face * 30, y: by.y + 6, t: 1.4 }; FX.text(by.x, by.y - 66, '¡VEN!', by.P.hex); return; }
    a.vault = { t: 0 }; g.block = 0.8; play(g, 'block'); FX.text((g.x + a.x) / 2, Math.min(g.y, a.y) - 72, 'SALTO DESDE EL ESCUDO', '#bfe8ff'); addLazo(10);
  }
  function ascension() { if (G.asc) return; G.lazo = 100; G.asc = { t: 0, hit: false }; }
  function dodge(h, dx, dy) {
    if (h.dashCd > 0 || h.down) return; let l = Math.hypot(dx, dy); if (l < 0.2) { dx = h.face; dy = 0; l = 1; }
    h.dash = 0.17; h.dashCd = 0.32; h.inv = Math.max(h.inv, 0.26); h.vx = dx / l * 340; h.vy = dy / l * 250; if (Math.abs(dx) > 0.2) h.face = Math.sign(dx); h.buffer = false;
    if (busy(h) && h.anim !== 'block') { h.anim = 'walk'; h.at = 0; }
    FX.burst(h.x, h.y, 2, 6, ['#e8d8b0', '#c8b890'], 40, { g: 200 });
  }

  /* ---------- botones: quién = 0 Guardián, 1 Arquera ---------- */
  function press(id, who) {
    const h = G.heroes[who]; if (!h || G.asc || h.down) return;
    if (G.ctrl[who] !== 'human') return;
    const inp = Input.p[who];
    if (id === 'ataque') (h.kind === 'guard' ? guardAttack : archAttack)(h);
    else if (id === 'especial') special(h);
    else if (id === 'esquive') dodge(h, inp.mx, inp.my);
    else if (id === 'pareja') pareja(h);
  }

  /* ---------- la máquina como compañero ---------- */
  function ai(h, sim) {
    const o = G.heroes[1 - h.id], R = G.room, [, , , y1] = R.bounds;
    if (h.goTo) { let ax = h.goTo.x - h.x, ay = h.goTo.y - h.y; const l = Math.hypot(ax, ay); h.goTo.t -= sim; if (l < 8 || h.goTo.t < 0) h.goTo = null; return l > 6 ? [ax / l, ay / l] : [0, 0]; }
    if (o.down) { const l = dist(h, o); if (l > 14) return [(o.x - h.x) / l, (o.y - h.y) / l]; return [0, 0]; }
    const e = nearestFoe(h);
    if (!e) { const tx = R.RW / 2 + (h.id ? 40 : -40), ty = y1 - 70; const ax = (tx - h.x) / 60, ay = (ty - h.y) / 60; return Math.hypot(ax, ay) < 0.2 ? [0, 0] : [ax, ay]; }
    const d = dist(e, h);
    if (h.kind === 'guard') {
      let ax = e.x - Math.sign(e.x - h.x || 1) * 36 - h.x, ay = (e.y - h.y) * 1.4; const l = Math.hypot(ax, ay); if (l > 8) { ax /= l; ay /= l; } else ax = ay = 0;
      h.aiCd -= sim;
      if (d < 58 && Math.abs(e.y - h.y) < 16 && !busy(h) && h.aiCd <= 0) { h.face = Math.sign(e.x - h.x) || h.face; guardAttack(h); h.aiCd = 0.05; }
      if (busy(h) && h.anim !== 'block' && h.at > 0.6 && h.combo < 3 && d < 60) guardAttack(h);
      if (h.sp <= 0 && G.foes.some(f => f.state === 'wind' && dist(f, h) < 60)) { h.face = Math.sign(e.x - h.x) || h.face; special(h); }
      return [ax, ay];
    }
    const away = Math.atan2(h.y - e.y, h.x - e.x), want = 120;
    let ax = Math.cos(away) * (want - d) / 50, ay = Math.sin(away) * (want - d) / 50 + (o.y + 14 - h.y) / 160;
    const dg = dist(h, o); if (dg > 150) { ax += (o.x - h.x) / dg; ay += (o.y - h.y) / dg; }
    const l = Math.hypot(ax, ay); if (l > 1) { ax /= l; ay /= l; } if (l < 0.18) ax = ay = 0;
    if (!busy(h)) h.face = Math.sign(e.x - h.x) || h.face;
    h.aiCd -= sim; if (h.aiCd <= 0 && d < 240 && !busy(h)) { archAttack(h); h.aiCd = 0.95; }
    if (h.sp <= 0 && G.foes.filter(f => f.state !== 'die' && f.state !== 'enter').length >= 2 && !busy(h)) { special(h); if (h.sp <= 0) h.sp = 1; }
    if (G.foes.some(f => f.state === 'atk' && dist(f, h) < 40) && h.dashCd <= 0 && rnd() < 0.5) dodge(h, Math.cos(away), Math.sin(away));
    return [ax, ay];
  }

  /* ---------- actualización ---------- */
  function update(real) {
    G.time += real;
    let dt = real;
    if (G.asc) { const A = G.asc; A.t += real;
      if (A.t > 1.15 && !A.hit) { A.hit = true; G.shake = 10; const c = mid();
        for (const e of G.foes) if (e.state !== 'die') { e.hp = 1; damage(e, 99, c, 260, { big: true, col: '#ffe9a8' }); }
        for (const h of G.heroes) if (h.down) { h.down = false; h.hp = 0.5; h.anim = 'idle'; }
        FX.add({ k: 'ring', x: c.x, y: c.y, r0: 10, r1: 300, w: 10, col: 'rgba(255,240,200,A)', life: 0.7 });
        FX.burst(c.x, c.y, 30, 50, ['#fff2c0', '#ffd27a', '#9fd8ff'], 220, { add: true, g: 60 }); }
      if (A.t > 2.7) { G.asc = null; G.lazo = 0; } }
    if (G.hitStop > 0) { G.hitStop -= real; dt = 0; }
    if (G.slow > 0) G.slow -= real;
    const sim = G.asc ? dt * (G.asc.t < 1.15 ? 0.15 : 0.5) : G.slow > 0 ? dt * 0.3 : dt;
    G.shake = Math.max(0, G.shake - real * 22); if (G.flash > 0) G.flash -= real;
    for (const i of [0, 1]) if (G.hurtFlash[i] > 0) G.hurtFlash[i] -= real;
    if (G.poolFlash) { G.poolFlash.t -= real; if (G.poolFlash.t <= 0) G.poolFlash = null; }
    for (const t of timers) t.t -= sim; const due = timers.filter(t => t.t <= 0); timers = timers.filter(t => t.t > 0); due.forEach(t => t.fn());
    if (G.banner) { G.banner.t += real; if (G.banner.t > G.banner.life) G.banner = null; }
    const R = G.room, [x0, x1, y0, y1] = R.bounds;
    // --- héroes
    for (const h of G.heroes) {
      let ix = 0, iy = 0;
      if (h.down) { reviveStep(h, sim); continue; }
      if (G.ctrl[h.id] === 'human') { const p = Input.p[h.id]; ix = p.mx; iy = p.my; }
      else if (!G.asc) [ix, iy] = ai(h, sim);
      if (h.vault) { h.vault.t += sim; const p = h.vault.t / 0.8; h.z = Math.sin(Math.min(1, p) * PI) * 46;
        if (h.vault.t > 0.3 && !h.vault.shot) { h.vault.shot = true; G.foes.filter(e => e.state !== 'die' && e.state !== 'enter').slice(0, 3).forEach((e, i) => later(i * 0.07, () => { if (e.state !== 'die') { h.tgt = e; h.power = 14; releaseArrow(h); } })); }
        if (p >= 1) { h.vault = null; h.z = 0; FX.burst(h.x, h.y, 0, 10, ['#e8dcc0', '#c8b890'], 50, { g: 200 }); } ix = iy = 0; }
      if (G.hold[h.id] && G.ctrl[h.id] === 'human' && !G.asc && (!busy(h) || (h.anim !== 'block' && h.at > 0.5))) (h.kind === 'guard' ? guardAttack : archAttack)(h);
      heroStep(h, ix, iy, sim, h.kind === 'guard' ? 122 : 118);
    }
    const [g, a] = G.heroes;
    const dh = dist(g, a); if (dh > 300 && !g.down && !a.down) { const k = (dh - 300) * 0.03; a.x += (g.x - a.x) / dh * k; a.y += (g.y - a.y) / dh * k; }
    for (const h of G.heroes) { h.x = clamp(h.x, x0, x1); h.y = clamp(h.y, y0, y1); if (h.hurt > 0) h.hurt -= real; if (h.inv > 0) h.inv -= sim; if (h.sp > 0) h.sp -= sim; if (h.dashCd > 0) h.dashCd -= sim; }
    if (g.down && a.down) { if (!G.wipe) { G.wipe = 2.5; G.banner = { s: 'CAYERON LOS DOS', t: 0, life: 2.4 }; } }
    if (G.wipe) { G.wipe -= real; if (G.wipe <= 0) { G.wipe = 0; for (const h of G.heroes) { h.down = false; h.hp = 1; h.anim = 'idle'; } G.foes = []; G.wave = 0; nextWave(1); } }
    // --- criaturas y oleadas
    for (const e of G.foes) foeStep(e, sim, real);
    G.waveT -= sim;
    if (G.queue.length && G.waveT <= 0 && G.foes.filter(e => e.state !== 'die').length < 6) { spawn(G.queue.shift()); G.waveT = rr(0.25, 0.7); }
    if (!G.queue.length && !G.foes.length && !G.clearT) { G.clearT = 2.2; G.banner = { s: '¡SALA DESPEJADA!', t: 0, life: 2 }; addLazo(15); }
    if (G.clearT) { G.clearT -= real; if (G.clearT <= 0) { G.clearT = 0; nextWave(0.5); } }
    // separación
    const bodies = G.heroes.filter(h => !h.down).concat(G.foes.filter(e => e.state !== 'die'));
    for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) { const p = bodies[i], q = bodies[j], m = p.r + q.r;
      const dx = q.x - p.x, dy = (q.y - p.y) * 1.8, d = Math.hypot(dx, dy); if (d > 0 && d < m) { const k = (m - d) / d * 0.5; p.x -= dx * k * 0.5; q.x += dx * k * 0.5; p.y -= dy * k * 0.25; q.y += dy * k * 0.25; } }
    G.foes = G.foes.filter(e => !(e.state === 'die' && e.t > 0.45));
    // flechas
    for (const r of G.arrows) { r.px = r.x; r.py = r.y; r.x += r.vx * sim; r.y += r.vy * sim; r.life -= sim;
      if (sim > 0) FX.add({ k: 'trail', x0: r.px, y0: r.py, x1: r.x, y1: r.y, life: 0.12 });
      for (const e of G.foes) if (e.state !== 'die' && e.state !== 'enter' && Math.hypot(e.x - r.x, (e.y - 22) - r.y) < e.r + 4) { damage(e, r.power, r.from, 70, { crit: r.crit }); r.life = 0; FX.burst(r.x, r.y, 0, 5, ['#d8f0ff', '#ffffff'], 60, { add: true, g: 0, floor: false }); break; }
      if (r.x < 0 || r.x > R.RW || r.y < 0 || r.y > R.RH) r.life = 0; }
    G.arrows = G.arrows.filter(r => r.life > 0);
    // botín
    for (const l of G.loot) { l.t += sim; l.z += l.vz * sim; l.vz -= 300 * sim; if (l.z < 0) { l.z = 0; l.vz = Math.abs(l.vz) > 30 ? -l.vz * 0.4 : 0; }
      if (l.t > 1.1) { const hs = G.heroes.filter(h => !h.down); if (!hs.length) continue; const h = hs.length > 1 && dist(l, hs[1]) < dist(l, hs[0]) ? hs[1] : hs[0]; const k = Math.min(1, sim * 7); l.x += (h.x - l.x) * k; l.y += (h.y - l.y) * k;
        if (dist(l, h) < 8 && !l.got) { l.got = true; if (l.kind === 'part') G.parts++; else G.gold += 3; FX.text(h.x, h.y - 66, l.kind === 'part' ? '+1 PARTE' : '+3 ORO', l.kind === 'part' ? '#d9b8ff' : '#ffd767'); FX.burst(h.x, h.y, 20, 6, l.kind === 'part' ? ['#d9b8ff', '#ffffff'] : ['#ffd767', '#fff2c0'], 40, { add: true, g: 0, floor: false }); } } }
    G.loot = G.loot.filter(l => !l.got);
    // estelas del esquive
    for (const h of G.heroes) if (h.dash > 0 && sim > 0 && Math.random() < 0.7) G.ghosts.push({ x: h.x, y: h.y, z: h.z, kind: h.kind, anim: h.anim, at: h.at, face: h.face, t: 0, col: h.P.hex });
    for (const o of G.ghosts) o.t += real; G.ghosts = G.ghosts.filter(o => o.t < 0.25);
    // Lazo; en la demostración la Ascensión sale sola
    addLazo(real * (G.demo ? 1.5 : 0.6)); G.autoAsc -= real;
    if (G.lazo >= 100 && !G.asc && G.demo && G.autoAsc < 0) { ascension(); G.autoAsc = 22; }
    // ambiente
    if (Math.random() < 0.25) FX.part({ x: rr(R.bounds[0], R.bounds[1]), y: rr(R.bounds[2], R.bounds[3]), z: rr(10, 60), vx: rr(-3, 3), vy: 0, vz: rr(2, 6), g: 0, life: rr(2, 4), col: '#fff0c0', add: true, size: 1, floor: false, drag: 1 });
    for (const p of R.props) if (p.fire && Math.random() < 0.3) FX.part({ x: p.x + rr(-3, 3), y: p.y, z: 30, vx: rr(-6, 6), vy: 0, vz: rr(18, 40), g: -10, life: rr(0.5, 1), col: pick(['#ffb040', '#ff7a20', '#ffe080']), add: true, size: 1, floor: false, drag: 0.98 });
    FX.update(real);
  }
  function reviveStep(h, sim) {
    const o = G.heroes[1 - h.id];
    if (!o.down && dist(o, h) < 26) { h.revive += sim / 1.6; if (Math.random() < 0.3) FX.part({ x: h.x + rr(-8, 8), y: h.y, z: 2, vx: 0, vy: 0, vz: rr(20, 40), g: 0, life: 0.7, col: o.P.hex, add: true, size: 1, floor: false, drag: 1 }); }
    else h.revive = Math.max(0, h.revive - sim * 0.25);
    if (h.revive >= 1) { h.down = false; h.hp = 0.45; h.inv = 1.2; h.anim = 'idle'; h.at = 0; FX.text(h.x, h.y - 70, '¡DE PIE!', o.P.hex, true); FX.add({ k: 'ring', x: h.x, y: h.y, r0: 4, r1: 40, w: 3, col: 'rgba(255,240,200,A)', life: 0.4 }); addLazo(12); }
  }
  function heroStep(h, ix, iy, dt, spd) {
    const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; }
    const b = busy(h);
    const slow = !b ? 1 : h.anim === 'shoot' ? 0.45 : h.anim === 'block' ? 0.35 : 0.2;
    let tx = ix * spd * slow, ty = iy * spd * 0.8 * slow;
    if (h.dash > 0) { h.dash -= dt; tx = h.vx; ty = h.vy; if (h.dash <= 0) h.dashEnd = G.time; } else { const k = Math.min(1, dt * (b ? 10 : 24)); h.vx += (tx - h.vx) * k; h.vy += (ty - h.vy) * k; }
    h.x += h.vx * dt; h.y += h.vy * dt;
    if (h.cd > 0) h.cd -= dt; if (h.block > 0) h.block -= dt;
    const moving = Math.hypot(h.vx, h.vy) > 12;
    if (!b && Math.abs(ix) > 0.15) h.face = Math.sign(ix);
    if (b) {
      h.at += dt / ADUR[h.anim];
      if (h.kind === 'guard' && AHIT[h.anim] && !h.hit && h.at >= AHIT[h.anim]) { h.hit = true; resolveGuard(h); }
      if (h.anim === 'shoot' && !h.hit && h.at >= 0.62) { h.hit = true; releaseArrow(h); }
      if (h.anim === 'block' && h.block > 0) h.at = Math.min(h.at, 0.9);
      if (h.at >= 1) { const buf = h.buffer; h.anim = moving ? 'walk' : 'idle'; h.at = 0; if (buf) (h.kind === 'guard' ? guardAttack : archAttack)(h); }
    } else { const want = moving ? 'walk' : 'idle'; if (h.anim !== want) { h.anim = want; h.at = 0; } h.at += dt * (moving ? Math.hypot(h.vx, h.vy) / 62 : 0.9); }
  }
  function foeStep(e, sim, real) {
    const F = FOE[e.kind];
    e.t += sim; if (e.hurt > 0) e.hurt -= real; e.at += sim;
    e.x += e.vx * sim; e.y += e.vy * sim; const k = Math.pow(0.002, sim); e.vx *= k; e.vy *= k;
    if (e.state === 'enter') { e.alpha = clamp(e.t / 0.5, 0, 1); e.anim = 'walk'; if (e.y < G.room.bounds[2] + 30) e.y += 30 * sim; if (e.t > 0.5) { e.state = 'walk'; e.t = 0; } return; }
    if (e.state === 'die') { e.alpha = 1 - e.t / 0.45; return; }
    const live = G.heroes.filter(h => !h.down); if (!live.length) { e.anim = 'idle'; return; }
    const tgt = live.length > 1 ? (dist(e, live[0]) < dist(e, live[1]) * 1.2 ? live[0] : live[1]) : live[0], d = dist(e, tgt);
    if (e.state === 'walk' || e.state === 'idle') {
      e.face = Math.sign(tgt.x - e.x) || e.face;
      if (d > F.reach) { const kx = (tgt.x - Math.sign(tgt.x - e.x) * F.reach * 0.8 - e.x), ky = (tgt.y - e.y); const l = Math.hypot(kx, ky) || 1; e.x += kx / l * F.spd * sim; e.y += ky / l * F.spd * 0.8 * sim; e.anim = 'walk'; }
      else { e.anim = 'idle'; if (e.t > (e.kind === 'golem' ? 0.9 : 0.6)) { e.state = 'wind'; e.t = 0; e.at = 0;
        e.tele = { k: 'tele', x: () => e.x + e.face * (e.kind === 'golem' ? 20 : 28), y: () => e.y, r: e.kind === 'golem' ? 18 : 22, life: 9 }; FX.add(e.tele); } } }
    else if (e.state === 'wind') { e.anim = 'wind'; if (e.t > F.wind) { e.state = 'atk'; e.t = 0; e.at = 0; removeTele(e); if (e.kind === 'mush') { e.vx = e.face * 230; e.vy = (tgt.y - e.y) * 1.2; } } }
    else if (e.state === 'atk') { e.anim = 'atk';
      const hx = e.x + e.face * (e.kind === 'golem' ? 20 : 22), hy = e.y;
      if (!e.struck && e.t > (e.kind === 'golem' ? 0.1 : 0.02)) { for (const h of G.heroes) {
          if (Math.hypot(h.x - hx, (h.y - hy) * 1.6) < (e.kind === 'golem' ? 22 : 18)) {
            if (h.block > 0 && Math.sign(e.x - h.x) === h.face && !h.down) { e.struck = true; FX.burst(h.x + h.face * 12, h.y, 30, 10, ['#ffe39a', '#ffffff'], 90, { add: true, g: 0, floor: false }); FX.text(h.x, h.y - 70, '¡BLOQUEO!', '#ffe39a'); e.vx = -e.face * 160; e.state = 'rec'; e.t = -0.4; G.hitStop = 0.06; addLazo(5); break; }
            else if (hurtHero(h, F.dmg, e)) e.struck = true; } }
        if (e.kind === 'golem' && !e.dust) { e.dust = true; G.shake = Math.max(G.shake, 3); FX.burst(hx, hy, 0, 10, ['#e8d8b0', '#c8a878'], 50, { g: 200 }); FX.add({ k: 'ring', x: hx, y: hy, r0: 3, r1: 22, w: 2, col: 'rgba(255,230,180,A)', life: 0.25 }); } }
      if (e.t > F.atk) { e.state = 'rec'; e.t = 0; e.struck = false; e.dust = false; } }
    else if (e.state === 'rec') { e.anim = 'idle'; if (e.t > 0.6) { e.state = 'walk'; e.t = 0; e.struck = false; } }
    const [x0, x1, y0, y1] = G.room.bounds; e.x = clamp(e.x, x0 - 4, x1 + 4); e.y = clamp(e.y, y0 - 8, y1);
  }
  function mid() { const [g, a] = G.heroes; return { x: (g.x + a.x) / 2, y: (g.y + a.y) / 2, id: 2 }; }
  return { G, Input, start, update, press, setControl, hurtHero, tormenta: () => tormenta(G.heroes[1]), ascension, mid, ADUR, PCOL, SPCD, busy };
})();
