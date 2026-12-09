/* =========================================================================
   JEFE · EL LAMASSU — su comportamiento. Se pelea en la sala del jefe del
   piso 1. Todo ataque avisa antes (línea, anillo o círculo en el suelo) y
   rodar a tiempo lo atraviesa. Al chocar contra el muro tras la embestida
   queda aturdido: ahí cualquier golpe es crítico.
   Suelta partes (cuerno, pluma) y a veces armas del Lamassu.
   ========================================================================= */
const Boss = (() => {
  const G = Game.G;
  const HP = 2600;
  function start() {
    const R = G.room;
    const e = { kind: 'lamassu', x: R.RW / 2, y: R.bounds[2] + 60, vx: 0, vy: 0, face: 1, anim: 'idle', at: 0, hp: HP, max: HP, state: 'enter', t: 0, hurt: 0, last: [-9, -9], alpha: 0, r: 30, tele: null, mark: 0, slow: 0, boss: true, cd: 1.2, phase: 1, seq: 0 };
    G.foes.push(e); G.boss = e; G.hazards = [];
    G.banner = { s: 'EL LAMASSU DESPIERTA', t: 0, life: 2.4 }; G.shake = 6;
    for (let i = 0; i < 30; i++) FX.part({ x: e.x + rr(-40, 40), y: e.y + rr(-10, 10), z: rr(0, 80), vx: rr(-20, 20), vy: 0, vz: rr(10, 60), g: 60, life: rr(0.6, 1.4), col: pick(['#e8dcc0', '#cdb68a', '#ffe9a0']), floor: true });
  }
  Game.startBoss = start;
  const target = e => { const hs = G.heroes.filter(h => !h.down); if (!hs.length) return null; return hs.length > 1 && dist(e, hs[1]) < dist(e, hs[0]) * (0.7 + rnd() * 0.6) ? hs[1] : hs[0]; };
  function set(e, st) { e.state = st; e.t = 0; e.at = 0; e.hitDone = false; }
  /* elige el siguiente ataque, sin repetir el mismo dos veces seguidas */
  function choose(e) {
    const opts = ['charge', 'rear', 'wings']; if (e.phase === 2) opts.push('seal', 'charge');
    let a; do { a = pick(opts); } while (a === e.lastAtk && rnd() < 0.8); e.lastAtk = a;
    const t = target(e); if (!t) return set(e, 'idle');
    e.face = Math.sign(t.x - e.x) || e.face;
    if (a === 'charge') { set(e, 'cwind'); const ang = Math.atan2(t.y - e.y, t.x - e.x); e.dir = [Math.cos(ang), Math.sin(ang) * 0.8]; e.face = Math.sign(e.dir[0]) || e.face; }
    else if (a === 'rear') set(e, 'rear');
    else if (a === 'wings') set(e, 'wings');
    else if (a === 'seal') { set(e, 'seal'); for (const h of G.heroes) if (!h.down) G.hazards.push({ k: 'seal', x: h.x, y: h.y, t: 0, T: 1.1, r: 22 }); }
  }
  function step(e, sim, real) {
    e.t += sim; e.at += sim; if (e.hurt > 0) e.hurt -= real;
    const R = G.room, [x0, x1, y0, y1] = R.bounds;
    if (e.state === 'enter') { e.alpha = clamp(e.t / 0.8, 0, 1); e.anim = 'idle'; if (e.t > 2) set(e, 'idle'); return; }
    if (e.state === 'die') { e.anim = 'die'; e.dieT = (e.dieT || 0) + real; e.t = e.dieT; e.alpha = e.t < 1.6 ? 1 : Math.max(0, 1 - (e.t - 1.6) / 0.8); if (e.t > 2.4 && !e.done) { e.done = true; reward(e); } return; }
    if (e.hp <= e.max / 2 && e.phase === 1) { e.phase = 2; G.banner = { s: '¡EL GUARDIÁN SE ENFURECE!', t: 0, life: 2 }; G.shake = 8; FX.burst(e.x, e.y, 40, 30, ['#ffe9a0', '#ffffff'], 140, { add: true, g: 60 }); }
    const t = target(e);
    if (e.state === 'idle') { e.anim = 'walk'; e.cd -= sim;
      if (t) { e.face = Math.sign(t.x - e.x) || e.face; const dx = t.x - e.x, dy = t.y - e.y, l = Math.hypot(dx, dy) || 1; if (l > 80) { e.x += dx / l * 28 * sim; e.y += dy / l * 22 * sim; } else e.anim = 'idle'; }
      if (e.cd <= 0) { e.cd = e.phase === 2 ? rr(0.4, 0.8) : rr(0.8, 1.3); choose(e); } }
    else if (e.state === 'cwind') { e.anim = 'wind'; fxBoss(e);
      if (e.t > (e.phase === 2 ? 0.7 : 0.95)) { set(e, 'charge'); G.shake = 4; } }
    else if (e.state === 'charge') { e.anim = 'charge'; const sp = e.phase === 2 ? 380 : 330; e.x += e.dir[0] * sp * sim; e.y += e.dir[1] * sp * sim;
      fxBoss(e);
      for (const h of G.heroes) if (!h.down && Math.hypot(h.x - e.x, (h.y - e.y) * 1.6) < 34 && Game.hurtHero(h, 0.3, e)) { h.vx += e.dir[0] * 260; h.vy += e.dir[1] * 200; G.shake = 8; }
      const hitWall = e.x < x0 + 20 || e.x > x1 - 20 || e.y < y0 + 10 || e.y > y1 - 4;
      if (hitWall || e.t > 1.3) { e.x = clamp(e.x, x0 + 20, x1 - 20); e.y = clamp(e.y, y0 + 10, y1 - 4);
        if (hitWall) { set(e, 'stun'); G.shake = 12; G.hitStop = 0.1; FX.burst(e.x + e.face * 30, e.y, 30, 24, ['#e8dcc0', '#cdb68a', '#a08060'], 150, { g: 260 }); FX.text(e.x, e.y - 120, '¡ATURDIDO!', '#ffe9a8', true); }
        else set(e, 'idle'); } }
    else if (e.state === 'stun') { e.anim = 'stun'; if (Math.random() < 0.2) FX.add({ k: 'spark', x: e.x + rr(-20, 30), y: e.y - rr(90, 120), life: 0.25, rot: rnd() }); if (e.t > (e.stunT || 1.5)) { e.stunT = 0; set(e, 'idle'); } }
    else if (e.state === 'rear') { e.anim = 'rear'; if (e.t > 0.75) { set(e, 'slam'); G.shake = 10; G.hazards.push({ k: 'ring', x: e.x + e.face * 26, y: e.y, r: 10, sp: 170, max: 150, hit: new Set() });
        if (e.phase === 2) Game.later(0.35, () => G.hazards.push({ k: 'ring', x: e.x + e.face * 26, y: e.y, r: 10, sp: 200, max: 170, hit: new Set() }));
        FX.burst(e.x + e.face * 26, e.y, 0, 26, ['#e8dcc0', '#cdb68a'], 140, { g: 260 }); } }
    else if (e.state === 'slam') { e.anim = 'slam'; if (e.t > 0.6) set(e, 'idle'); }
    else if (e.state === 'wings') { e.anim = 'wings';
      if (e.t > 0.4 && !e.hitDone) { e.hitDone = true; G.shake = 5;
        for (const h of G.heroes) if (!h.down) { const a = Math.atan2(h.y - e.y, h.x - e.x), d = dist(h, e); if (d < 160) { h.vx += Math.cos(a) * 220; h.vy += Math.sin(a) * 160; } }
        const tt = target(e); if (tt) { const base = Math.atan2(tt.y - e.y, tt.x - e.x), n = e.phase === 2 ? 9 : 6; for (let i = 0; i < n; i++) { const a = base + (i - (n - 1) / 2) * 0.16; G.hazards.push({ k: 'feather', x: e.x + e.face * 10, y: e.y - 40, vx: Math.cos(a) * 210, vy: Math.sin(a) * 210, life: 1.6 }); } }
        for (let i = 0; i < 40; i++) FX.part({ x: e.x + rr(-60, 60), y: e.y + rr(-20, 20), z: rr(0, 40), vx: rr(-140, 140), vy: rr(-60, 60), vz: rr(0, 20), g: 0, life: rr(0.3, 0.7), col: '#fff4d8', add: true, streak: true, floor: false, drag: 0.95 }); }
      if (e.t > 0.9) set(e, 'idle'); }
    else if (e.state === 'seal') { e.anim = 'idle'; if (e.t > 1.4) set(e, 'idle'); }
    e.x = clamp(e.x, x0 + 16, x1 - 16); e.y = clamp(e.y, y0 + 8, y1);
  }
  /* peligros: anillos de choque, plumas y sellos */
  function update(sim) {
    if (!G.hazards) return;
    for (const z of G.hazards) {
      if (z.k === 'ring') { z.r += z.sp * sim; for (const h of G.heroes) { if (h.down || z.hit.has(h)) continue; const d = Math.hypot(h.x - z.x, (h.y - z.y) * 2.2); if (Math.abs(d - z.r) < 7) { z.hit.add(h); if (h.z < 6 && Game.hurtHero(h, 0.2, z)) G.shake = 5; } } z.dead = z.r > z.max; }
      else if (z.k === 'feather') { z.x += z.vx * sim; z.y += z.vy * sim; z.life -= sim; for (const h of G.heroes) if (!h.down && Math.hypot(h.x - z.x, (h.y - 30) - z.y) < 10) { if (Game.hurtHero(h, 0.1, z)) z.life = 0; } z.dead = z.life <= 0 || z.x < 0 || z.x > G.room.RW; }
      else if (z.k === 'seal') { z.t += sim; if (z.t >= z.T && !z.boom) { z.boom = true; G.shake = 6; for (const h of G.heroes) if (!h.down && Math.hypot(h.x - z.x, (h.y - z.y) * 2) < z.r + 4) Game.hurtHero(h, 0.24, z);
          FX.burst(z.x, z.y, 0, 20, ['#ffe9a0', '#ffffff', '#ffc24a'], 120, { add: true, g: -60, floor: false }); } z.dead = z.t > z.T + 0.4; }
    }
    G.hazards = G.hazards.filter(z => !z.dead);
  }
  function reward(e) {
    G.parts += 6; G.gold += 60; G.boss = null;
    for (let i = 0; i < 10; i++) G.loot.push({ x: e.x + rr(-30, 30), y: e.y + rr(-10, 10), t: 0, kind: i < 4 ? 'part' : 'gold', vz: rr(80, 160), z: 10 });
    if (typeof Equipo !== 'undefined') Equipo.bossDrop('lamassu'); else for (const [i, h] of G.heroes.entries()) { if ((G.gear[i].weapon || 0) < 1) { G.gear[i] = Object.assign({}, G.gear[i], { weapon: 1 }); h.spr = Hero.get(h.kind, i, G.gear[i]); FX.text(h.x, h.y - 80, 'ARMA DEL LAMASSU', '#ffe9a8', true); } }
    Game.roomCleared();
  }
  /* al morir */
  const _dmg = Game.damage;
  Game.onBossHit = e => { if (e.hp <= 0 && e.state !== 'die') { e.state = 'die'; e.t = 0; e.dieT = 0; G.slow = 1.2; G.flash = 0.4; G.shake = 14; G.banner = { s: e.kind === 'sphinx' ? '¡LA ESFINGE SE DESHACE EN ARENA!' : '¡EL LAMASSU CAE!', t: 0, life: 2.6 }; G.hazards = []; } };
  void _dmg;
  /* ---------- dibujo (capa de efectos en pixel art) ---------- */
  // polvo de las pezuñas (lo hace cada aparato; en línea no viaja)
  function fxBoss(e) {
    if (e.state === 'cwind' && Math.random() < 0.4) FX.cpart({ x: e.x + e.face * 30, y: e.y, z: 0, vx: -e.face * rr(20, 60), vy: rr(-10, 10), vz: rr(10, 40), g: 200, life: 0.5, col: '#d8c49a', floor: true });
    if (e.state === 'charge' && Math.random() < 0.6) FX.cpart({ x: e.x - e.face * 30, y: e.y, z: 2, vx: -e.face * 40, vy: 0, vz: 20, g: 120, life: 0.5, col: '#d8c49a', floor: true });
  }
  function drawLow(g) {
    const e = G.boss;
    if (e && e.state === 'cwind') { const a = 0.25 + 0.25 * Math.sin(e.t * 26), L = 420, w = 34, ang = Math.atan2(e.dir[1], e.dir[0]);
      g.save(); g.translate(e.x, e.y); g.rotate(ang); g.fillStyle = `rgba(255,60,40,${a * 0.5})`; g.fillRect(0, -w / 2, L, w); g.strokeStyle = `rgba(255,90,60,${a + 0.2})`; g.lineWidth = 1; g.strokeRect(0, -w / 2, L, w);
      for (let x = 20; x < L; x += 26) { g.fillStyle = `rgba(255,150,120,${a + 0.2})`; g.beginPath(); g.moveTo(x, -6); g.lineTo(x + 8, 0); g.lineTo(x, 6); g.fill(); } g.restore(); }
    if (e && e.state === 'rear') { const a = 0.3 + 0.3 * Math.sin(e.t * 30); g.strokeStyle = `rgba(255,80,60,${a + 0.2})`; g.lineWidth = 1; g.beginPath(); g.ellipse(e.x + e.face * 26, e.y, 150 * Math.min(1, e.t / 0.6), 150 * 0.45 * Math.min(1, e.t / 0.6), 0, 0, TAU); g.stroke(); }
    for (const z of G.hazards || []) {
      if (z.k === 'ring') { const a = 1 - z.r / z.max; g.strokeStyle = `rgba(255,230,170,${0.9 * a + 0.1})`; g.lineWidth = 3; g.beginPath(); g.ellipse(z.x, z.y, z.r, z.r * 0.45, 0, 0, TAU); g.stroke(); g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 1; g.stroke(); }
      else if (z.k === 'feather') { const l = Math.hypot(z.vx, z.vy), dx = z.vx / l, dy = z.vy / l; for (let i = 0; i < 7; i++) { g.fillStyle = i < 2 ? '#ffffff' : '#ffd24a'; g.fillRect(Math.round(z.x - dx * i), Math.round(z.y - dy * i), 1, 1); } g.fillStyle = 'rgba(255,210,90,0.5)'; g.fillRect(Math.round(z.x - dy * 2), Math.round(z.y + dx * 2), 1, 1); }
      else if (z.k === 'seal') { const p = Math.min(1, z.t / z.T), a = z.boom ? 1 - (z.t - z.T) / 0.4 : 0.4 + 0.4 * Math.sin(z.t * 20);
        g.strokeStyle = z.boom ? `rgba(255,255,230,${a})` : `rgba(255,200,90,${a})`; g.lineWidth = 1; g.beginPath(); g.ellipse(z.x, z.y, z.r, z.r * 0.45, 0, 0, TAU); g.stroke();
        for (let k = 0; k < 6; k++) { const ang = k / 6 * TAU + z.t * 2; g.fillStyle = `rgba(255,220,140,${a})`; g.fillRect(Math.round(z.x + Math.cos(ang) * z.r * 0.7), Math.round(z.y + Math.sin(ang) * z.r * 0.3), 2, 1); }
        if (!z.boom) { g.fillStyle = `rgba(255,120,60,${0.15 + p * 0.2})`; g.beginPath(); g.ellipse(z.x, z.y, z.r * p, z.r * 0.45 * p, 0, 0, TAU); g.fill(); }
        else { g.fillStyle = `rgba(255,250,220,${a * 0.8})`; g.fillRect(Math.round(z.x - 6), Math.round(z.y - 140), 12, 140); } }
    }
  }
  return { start, step, update, drawLow, HP, fxBoss };
})();
