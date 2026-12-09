/* =========================================================================
   LA SIMURGH — jefe de Persia (piso 6).
   Vuela muy alto sobre el jardín (no se le alcanza: solo se ve su sombra
   enorme en el suelo) y desde arriba lanza plumas de fuego (aviso redondo),
   cruza en picada (aviso en línea) y aletea un ventarrón que empuja.
   En el jardín hay cuatro espejos grandes sobre pedestales de azulejo. Con
   PAREJA junto a un espejo, un héroe lo SOSTIENE y lo gira: el espejo
   refleja el sol hacia la Simurgh. Con el rayo encima un rato, se encandila
   y cae al suelo: ahí el otro le pega (y el del espejo también, si lo
   suelta). Dos espejos a la vez la encandilan el doble de rápido. El
   ventarrón suelta los espejos de quien esté cerca.
   Furiosa (mitad de la vida): las plumas arden, tarda más en encandilarse,
   más plumas y más ventarrones. Al vencerla se posa y se inclina: os da su
   pluma (como a Zal en el Shahnameh).
   En línea: los espejos viajan como peligros 'smir' (max = hacia dónde
   mira, vy = quién lo sostiene, r = rayo encendido); dir = [encandilada×100, altura].
   ========================================================================= */
const SimurghJefe = (() => {
  const G = Game.G, HP = 4900, FLY = 40, RANGE = 250;
  const SPOTS = [[168, 200], [504, 200], [150, 346], [522, 346]];
  Game.BOSS_TITLE.simurgh = 'LA SIMURGH · EL AVE SABIA';
  const boss = () => G.foes.find(e => e.kind === 'simurgh');
  const active = () => !!(G.room && G.room.id === 'persia' && G.room.kind === 'boss');
  const live = () => G.heroes.filter(h => !h.down);
  const mirs = () => (G.hazards || []).filter(z => z.k === 'smir');
  const set = (e, st) => { e.state = st; e.t = 0; };
  const clampB = (x, y) => { const B = G.room.bounds; return [clamp(x, B[0] + 30, B[1] - 30), clamp(y, 210, B[3] - 40)]; };
  const zOf = e => (e.dir ? e.dir[1] : e.z || 0);
  const holdSpot = m => ({ x: m.x + (m.x < G.room.RW / 2 ? 22 : -22), y: m.y + 6 });

  function start() {
    const R = G.room; G.hazards = [];
    SPOTS.forEach(([x, y], i) => G.hazards.push({ k: 'smir', i, x, y, r: 0, max: i % 2 ? 5 : 7, vx: 0, vy: 0, t: 0, T: 0 }));
    R.solids = (R.solids || []).filter(s => !s.smir).concat(SPOTS.map(([x, y]) => ({ x0: x - 10, y0: y - 6, x1: x + 10, y1: y + 3, smir: true })));
    const max = Math.round(HP * Game.hpMul() / 2.75);
    const e = { kind: 'simurgh', boss: true, title: Game.BOSS_TITLE.simurgh, x: R.RW / 2, y: 260, z: 160, vx: 0, vy: 0, face: 1, anim: 'fly', at: 0, t: 0, hp: max, max, state: 'enter', phase: 1, hurt: 0, last: [-9, -9], alpha: 1, r: 36, st: {}, blind: 0, cd: 2.5, gustT: 11, inert: true, dir: [0, 160] };
    G.foes.push(e); G.boss = e; G.banner = { s: 'LA SIMURGH', t: 0, life: 2.6 };
  }

  /* ---------- la Simurgh ---------- */
  function step(e, sim, real) {
    e.t += sim; e.at += sim; if (e.hurt > 0) e.hurt -= real; if (e.mark > 0) e.mark -= sim;
    const rage = e.phase === 2, hs = live();
    const need = rage ? 3.0 : 2.2; // segundos de rayo (con dos espejos, la mitad)
    if (e.state === 'die') { e.anim = e.t < 1.2 ? 'perch' : 'bow'; e.inert = true; e.z = Math.max(0, e.z - sim * 120); if (e.t > 2.8 && !e.rewarded) { e.rewarded = true; reward(e); } fin(e); return; }
    if (e.phase === 1 && e.hp <= e.max * 0.5 && e.state !== 'down') { e.phase = 2; G.banner = { s: '¡LA SIMURGH ARDE! · MÁS PLUMAS DE FUEGO', t: 0, life: 2.4 }; G.shake = 8; FX.play('nova', { x: e.x, y: e.y - 60, r: 120 }); }
    // los rayos de los espejos que la tocan
    const beams = mirs().filter(m => m.r).length; if (['fly', 'plume', 'gustW', 'diveW'].includes(e.state)) { e.blind += sim * beams; if (!beams) e.blind = Math.max(0, e.blind - sim * 0.6); }
    if (e.blind >= need && ['fly', 'plume', 'gustW', 'diveW'].includes(e.state)) { set(e, 'fall'); e.blind = 0; G.hazards = G.hazards.filter(z => z.k === 'smir'); G.banner = { s: '¡ENCANDILADA! · ¡AHORA!', t: 0, life: 1.6 }; }
    switch (e.state) {
      case 'enter': { e.inert = true; e.anim = 'fly'; e.z = lerp(160, FLY, ease.out(clamp(e.t / 1.6, 0, 1))); e.x = G.room.RW / 2 + Math.sin(e.t * 1.4) * 40; if (e.t > 1.8) { set(e, 'fly'); e.cd = 1.5; } break; }
      case 'fly': { e.inert = true; e.anim = 'fly'; e.z = lerp(e.z, FLY + Math.sin(e.at * 1.3) * 6, sim * 3);
        const hc = hs.length ? hs.reduce((a, h) => ({ x: a.x + h.x / hs.length, y: a.y + h.y / hs.length }), { x: 0, y: 0 }) : { x: G.room.RW / 2, y: 280 }, c = { x: lerp(hc.x, G.room.RW / 2, 0.45), y: lerp(hc.y, 280, 0.4) }; // ronda sobre los héroes, pero tirando al centro del jardín
        e.ang = (e.ang || 0) + sim * (rage ? 0.7 : 0.5); const [tx, ty] = clampB(c.x + Math.cos(e.ang) * 150, c.y - 30 + Math.sin(e.ang) * 50); e.x = lerp(e.x, tx, sim * 1.2); e.y = lerp(e.y, ty, sim * 1.2); e.face = Math.cos(e.ang + PI / 2) > 0 ? 1 : -1;
        e.cd -= sim; e.gustT -= sim;
        if (e.gustT <= 0 && mirs().some(m => m.vy)) { set(e, 'gustW'); e.gustT = rage ? rr(8, 10) : rr(11, 14); }
        else if (e.cd <= 0 && hs.length) { if (rnd() < 0.58) { set(e, 'plume'); } else { const h = pick(hs); set(e, 'diveW'); const dx = h.x - e.x, dy = h.y - e.y, l = Math.hypot(dx, dy) || 1; e.dx = dx / l; e.dy = dy / l; e.face = Math.sign(dx) || e.face;
            const B = G.room.bounds; let ex = h.x, ey = h.y; for (let k = 0; k < 120; k++) { ex += e.dx * 5; ey += e.dy * 4; if (ex < B[0] || ex > B[1] || ey < B[2] || ey > B[3]) break; }
            G.hazards.push({ k: 'sline', x: Math.round(e.x), y: Math.round(e.y), vx: Math.round(ex), vy: Math.round(ey), t: 0, T: 0.95, r: 0, max: 0 }); e.ex = ex; e.ey = ey; }
          e.cd = rage ? rr(1.5, 2.2) : rr(2.2, 3.0); } break; }
      case 'plume': { e.anim = 'shriek'; e.inert = true; if (e.t > 0.35 && !e.thrown) { e.thrown = true; plumes(e, rage); } if (e.t > 0.9) { e.thrown = false; set(e, 'fly'); } break; }
      case 'gustW': { e.anim = 'shriek'; e.inert = true; if (e.t > 0.9 && !e.blew) { e.blew = true; gust(e); } if (e.t > 1.3) { e.blew = false; set(e, 'fly'); } break; }
      case 'diveW': { e.anim = 'fly'; e.inert = true; e.z = lerp(e.z, FLY + 24, sim * 3); if (e.t > 0.95) { set(e, 'dive'); e.sx = e.x; e.sy = e.y; e.hitSet = new Set(); } break; }
      case 'dive': { e.anim = 'dive'; e.inert = false; const p = clamp(e.t / 0.75, 0, 1); e.x = lerp(e.sx, e.ex, ease.io(p)); e.y = lerp(e.sy, e.ey, ease.io(p)); e.z = FLY * (1 - Math.sin(p * PI)) * 0.9 + 6;
        for (const h of live()) if (!e.hitSet.has(h) && Math.hypot(h.x - e.x, (h.y - e.y) * 1.6) < 34 && e.z < 30) { e.hitSet.add(h); if (Game.hurtHero(h, 0.22, { x: e.x - e.dx * 20, y: e.y })) { h.vx += e.dx * 200; h.vy += e.dy * 120; } }
        if (p >= 1) { set(e, 'fly'); const [x, y] = clampB(e.x, e.y); e.x = x; e.y = y; } break; }
      case 'fall': { e.anim = 'dive'; e.inert = false; e.z = Math.max(0, e.z - sim * 160); if (e.z <= 0) { set(e, 'down'); G.shake = 10; FX.play('slam', { x: e.x, y: e.y, r: 70 }); } break; }
      case 'down': { e.anim = 'down'; e.inert = false; e.z = 0; if (e.t > (rage ? 3.0 : 3.6)) set(e, 'rise'); break; }
      case 'rise': { e.anim = 'fly'; e.inert = e.t > 0.3; e.z = lerp(0, FLY, ease.out(clamp(e.t / 0.9, 0, 1))); if (e.t > 0.9) { set(e, 'fly'); e.cd = 1.2; } break; }
      case 'stun': { set(e, 'down'); break; } // (la Ascensión la tumba igual que los espejos)
      default: if (e.t > 0.6) set(e, 'fly');
    }
    fin(e);
  }
  function fin(e) { e.dir = [Math.round(clamp(e.blind / (e.phase === 2 ? 3.0 : 2.2), 0, 1) * 100), Math.round(e.z)]; }
  // plumas de fuego: caen donde están los héroes y alrededor (aviso redondo)
  function plumes(e, rage) {
    const R = G.room, hs = live(), spots = hs.map(h => [h.x + rr(-10, 10), h.y + rr(-5, 5)]); const n = rage ? 9 : 6;
    while (spots.length < n) spots.push([rr(R.bounds[0] + 20, R.bounds[1] - 20), rr(R.bounds[2] + 20, R.bounds[3] - 10)]);
    spots.forEach(([x, y], i) => G.hazards.push({ k: 'splume', x: Math.round(x), y: Math.round(y), r: 16, max: rage ? 1 : 0, t: -0.1 * i, T: 0.9, vx: 0, vy: 0, boom: false }));
  }
  // el ventarrón: empuja a todos lejos de su sombra y suelta los espejos de quien esté cerca
  function gust(e) {
    G.shake = 8; FX.play('nova', { x: e.x, y: e.y, r: 150 }); G.banner = { s: '¡VENTARRÓN!', t: 0, life: 1.2 };
    for (const h of live()) { const dx = h.x - e.x, dy = h.y - e.y, l = Math.hypot(dx, dy) || 1; if (l < 260) { h.vx += dx / l * 320; h.vy += dy / l * 180; if (h.mirror != null) release(h); } }
  }
  function update(sim) {
    if (!active() || !G.hazards) return; const e = boss();
    for (const h of G.heroes) if (h.mirror != null) { const m = mirs().find(q => q.i === h.mirror), p = G.ctrl[h.id] === 'human' && Game.Input.p[h.id];
      if (!m || h.down || h.dash > 0 || /^a\d|shoot|charge|brew|whirl|mark/.test(h.anim) && (h.mT || 0) > 0.15) { release(h); continue; }
      h.mT = (h.mT || 0) + sim; const s = holdSpot(m); h.x = s.x; h.y = s.y; h.vx = h.vy = 0; if (h.anim === 'run') h.anim = 'idle'; h.face = Math.sign(m.x - h.x) || h.face;
      if (p) { h.mMv = Math.hypot(p.mx, p.my) > 0.5 ? (h.mMv || 0) + sim : 0; if (h.mMv > 0.3) release(h); } }
    for (const z of G.hazards) {
      if (z.k === 'smir') { const held = !!z.vy; z.r = 0;
        if (e && e.state !== 'die') { const a = Math.atan2(e.y - z.y, e.x - z.x), d = Math.hypot(e.x - z.x, e.y - z.y);
          if (held) { z.max = ((Math.round(a / (TAU / 8)) % 8) + 8) % 8; if (d < RANGE && ['fly', 'plume', 'gustW', 'diveW'].includes(e.state)) z.r = 1; } } }
      else if (z.k === 'sline') { z.t += sim; z.dead = z.t > z.T + 0.1; }
      else if (z.k === 'splume') { z.t += sim; if (z.t >= z.T && !z.boom) { z.boom = true; for (const h of live()) if (Math.hypot(h.x - z.x, (h.y - z.y) * 1.6) < z.r + 4 && h.z < 10) Game.hurtHero(h, 0.14, { x: z.x, y: z.y - 2 });
          if (z.max) G.hazards.push({ k: 'apatch', x: z.x, y: z.y, r: 14, max: 1, t: 0, T: 1.6, vx: 0, vy: 0 }); }
        z.dead = z.t > z.T + 0.45; }
      else if (z.k === 'apatch') { z.t += sim; z.tick = (z.tick || 0) - sim; if (z.tick <= 0) { z.tick = 0.4; for (const h of live()) if (h.z < 4 && Math.hypot(h.x - z.x, (h.y - z.y) * 1.6) < z.r) { const inv = h.inv; h.inv = 0; Game.hurtHero(h, 0.04, { x: z.x, y: z.y }); h.inv = Math.min(h.inv, Math.max(inv, 0.1)); } } z.dead = z.t > z.T; }
    }
    G.hazards = G.hazards.filter(z => !z.dead);
  }
  function grab(h, m) { if (h.mirror != null) release(h); h.mirror = m.i; m.vy = h.id + 1; h.mT = 0; h.mMv = 0; h.anim = 'idle'; h.combo = 0; FX.text(h.x, h.y - 70, '¡GIRO EL ESPEJO!', '#fff0b0'); }
  function release(h) { const m = mirs().find(q => q.i === h.mirror); h.mirror = null; if (m) { m.vy = 0; m.r = 0; } }
  const prevPar = Game.parejaHook;
  Game.parejaHook = h => {
    if (active() && G.hazards && boss()) { if (h.mirror != null) { release(h); return true; }
      const m = mirs().find(q => !q.vy && dist(h, holdSpot(q)) < 30); if (m) { grab(h, m); return true; } }
    return prevPar ? prevPar(h) : false;
  };
  const prevHit = Game.onBossHit;
  Game.onBossHit = e => {
    if (e.kind !== 'simurgh') return prevHit && prevHit(e);
    if (e.state === 'die') return; set(e, 'die'); e.hp = 0; e.inert = true; G.slow = 1; G.flash = 0.3; G.shake = 10; G.hitStop = 0.15;
    G.banner = { s: 'LA SIMURGH SE INCLINA · OS DA SU PLUMA', t: 0, life: 3 }; G.hazards = G.hazards.filter(z => z.k === 'smir'); for (const h of G.heroes) if (h.mirror != null) release(h);
  };
  function reward(e) {
    G.parts += 11; G.gold += 160; G.boss = null;
    for (let i = 0; i < 18; i++) G.loot.push({ x: e.x + rr(-70, 70), y: e.y + rr(0, 30), t: 0, kind: i < 8 ? 'part' : 'gold', vz: rr(80, 160), z: 10 });
    if (typeof Equipo !== 'undefined') Equipo.bossDrop('simurgh');
    G.foes = G.foes.filter(f => f.kind !== 'simurgh');
    Game.roomCleared();
  }

  /* ---------- la máquina conoce la pelea ---------- */
  const prevNav = Game.aiNav;
  Game.aiNav = (h, o, sim) => {
    const e = boss(); if (!active() || !e) return prevNav ? prevNav(h, o, sim) : null;
    // esquivar plumas y la picada
    for (const z of G.hazards) {
      if (z.k === 'splume' && !z.boom && z.t > -0.2) { const dx = h.x - z.x, dy = (h.y - z.y) * 1.5, d = Math.hypot(dx, dy); if (d < z.r + 12 && h.mirror == null) { const l = d || 1; return [dx / l || 1, dy / l]; } }
      if (z.k === 'sline' && h.mirror == null) { const ax = z.vx - z.x, ay = z.vy - z.y, L2 = ax * ax + ay * ay || 1, u = clamp(((h.x - z.x) * ax + (h.y - z.y) * ay) / L2, 0, 1), px = z.x + ax * u, py = z.y + ay * u, d = Math.hypot(h.x - px, h.y - py);
        if (d < 34) { const l = Math.hypot(ax, ay) || 1, s = ((h.x - px) * -ay + (h.y - py) * ax) >= 0 ? 1 : -1; return [-ay / l * s, ax / l * s]; } }
    }
    const flying = ['fly', 'plume', 'gustW', 'diveW', 'enter', 'rise'].includes(e.state);
    if (h.mirror != null) { if (!flying) { release(h); return null; } return [0, 0]; }
    if (!flying) return null; // en el suelo: a pegarle (lo de siempre)
    // si nadie sostiene un espejo, la máquina va al espejo más cerca de la Simurgh; si el compañero ya sostiene uno, espera bajo su sombra
    const anyHeld = mirs().some(m => m.vy), partnerHolds = o && o.mirror != null;
    if (!anyHeld || (!partnerHolds && h.id === 1)) { const free = mirs().filter(m => !m.vy && Math.hypot(e.x - m.x, e.y - m.y) < RANGE - 20); if (free.length) { const m = free.reduce((a, c) => (dist(h, holdSpot(c)) < dist(h, holdSpot(a)) ? c : a)), s = holdSpot(m), d = dist(h, s);
        if (d < 8) { grab(h, m); return [0, 0]; } return [(s.x - h.x) / d, (s.y - h.y) / d]; } }
    const tx = e.x + (h.id ? 30 : -30), ty = e.y + 10, d = Math.hypot(tx - h.x, ty - h.y); return d > 16 ? [(tx - h.x) / d, (ty - h.y) / d] : [0, 0];
  };

  /* ---------- dibujo ---------- */
  function drawBird(img, e, shadow) {
    const S = Simurgh.init()[e.phase === 2 ? 'g' : 'n'], A = Simurgh, lp = A.LOOP[e.anim], list = S[e.anim] || S.fly;
    const fr = lp ? list[Math.floor(e.at * lp * list.length) % list.length] : list[Math.min(list.length - 1, Math.floor((e.t / (A.DUR[e.anim] || 0.6)) * list.length))];
    const z = zOf(e), a = e.alpha == null ? 1 : clamp(e.alpha, 0, 1), ox = e.face > 0 ? A.OX : A.FW - A.OX;
    if (shadow) shadow(e.x, e.y, Math.max(0.12, 0.4 - z * 0.004) * a);
    img(e.face > 0 ? fr.r : fr.l, e.x, e.y - z, ox, A.OY, a);
    if (e.hurt > 0) img(e.face > 0 ? fr.wr : fr.wl, e.x, e.y - z, ox, A.OY, Math.min(1, e.hurt / 0.12) * 0.7);
  }
  // los espejos van ordenados por profundidad; las plumas que caen también
  function depthItems() {
    if (!active() || !G.hazards) return []; const out = [], M = Simurgh.mirror(), P = Simurgh.plume();
    for (const z of G.hazards) {
      if (z.k === 'smir') out.push({ y: z.y, draw: img => img(M[((z.max | 0) % 8 + 8) % 8], z.x, z.y, 20, 62) });
      else if (z.k === 'splume' && z.t > z.T - 0.4 && z.t < z.T) { const p = clamp((z.t - (z.T - 0.4)) / 0.4, 0, 1); out.push({ y: z.y, draw: img => img(P, z.x + (1 - p) * 30, z.y - (1 - p) * 170, 5, 20) }); }
    }
    return out;
  }
  // capa aditiva: el rayo del espejo, avisos de plumas y de picada, brasas
  function drawLow(g) {
    if (!active() || !G.hazards) return; const T = G.time, e = boss();
    for (const z of G.hazards) {
      if (z.k === 'smir' && z.r && e) { const sx = z.x, sy = z.y - 44, ex = e.x, ey = e.y - zOf(e) - 120, n = 40, w = 0.6 + 0.4 * Math.sin(T * 30);
        for (let k = 0; k <= n; k++) { const u = k / n, x = lerp(sx, ex, u), y = lerp(sy, ey, u); g.fillStyle = `rgba(255,248,210,${0.85 * w})`; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); g.fillStyle = 'rgba(255,220,120,0.35)'; g.fillRect(Math.round(x) - 3, Math.round(y) - 3, 7, 7); }
        g.fillStyle = 'rgba(255,255,240,0.9)'; g.beginPath(); g.arc(sx, sy, 5 + Math.sin(T * 20) * 1.5, 0, TAU); g.fill(); }
      else if (z.k === 'splume' && !z.boom && z.t >= 0) { const p = clamp(z.t / z.T, 0, 1); g.strokeStyle = `rgba(255,170,80,${0.35 + 0.55 * p})`; g.lineWidth = 1; g.beginPath(); g.ellipse(z.x, z.y, z.r * (1.4 - 0.4 * p), z.r * 0.45 * (1.4 - 0.4 * p), 0, 0, TAU); g.stroke();
        g.fillStyle = `rgba(255,140,60,${0.1 + 0.2 * p})`; g.beginPath(); g.ellipse(z.x, z.y, z.r * p, z.r * 0.45 * p, 0, 0, TAU); g.fill(); }
      else if (z.k === 'sline') { const p = clamp(z.t / z.T, 0, 1), n = 24; g.fillStyle = `rgba(255,${Math.round(220 - 100 * p)},120,${0.35 + 0.5 * p})`; for (let k = 0; k <= n; k++) { if ((k + Math.floor(T * 14)) % 3 === 0) continue; g.fillRect(Math.round(lerp(z.x, z.vx, k / n)) - 1, Math.round(lerp(z.y, z.vy, k / n)) - 1, 3, 2); } }
      else if (z.k === 'apatch') { const a = Math.min(1, (z.T - z.t) / 0.5, z.t / 0.15); for (let k = 0; k < 6; k++) { const q = mulberry(k * 17 + Math.floor(T * 10) + Math.round(z.x)), an = q() * TAU, r2 = z.r * Math.sqrt(q()) * 0.9, x = z.x + Math.cos(an) * r2, y = z.y + Math.sin(an) * r2 * 0.42, h = 2 + Math.round(q() * 4 * a);
        g.fillStyle = `rgba(255,${Math.round(150 + q() * 90)},70,${0.8 * a})`; g.fillRect(Math.round(x), Math.round(y) - h, 1, h); } }
    }
    // cuánto le falta para encandilarse (anillo de luz sobre la sombra)
    if (e && e.dir && e.dir[0] > 0 && !['down', 'die', 'fall'].includes(e.state)) { const k = e.dir[0] / 100; g.strokeStyle = `rgba(255,245,200,${0.4 + 0.5 * k})`; g.lineWidth = 2; g.beginPath(); g.ellipse(e.x, e.y, 46, 16, 0, -PI / 2, -PI / 2 + TAU * k); g.stroke(); }
  }
  const seen = new WeakMap();
  function cosmetic() {
    if (!active()) return; const e = boss(), P = k => Math.random() < k * FX.budget;
    for (const z of G.hazards || []) if (z.k === 'splume') { const was = seen.get(z); seen.set(z, !!z.boom); if (z.boom && !was) { FX.cburst(z.x, z.y, 4, 12, ['#ffe08a', '#ff8a3a', '#fff0c0'], 110, { add: true, g: 160, floor: true }); FX.cadd({ k: 'ring', x: z.x, y: z.y, r0: 3, r1: 20, w: 2, col: 'rgba(255,200,120,A)', life: 0.3 }); } }
    if (!e) return; const z = zOf(e);
    for (const m of mirs()) if (m.r && P(0.6)) FX.cpart({ sh: 'star', x: m.x + rr(-6, 6), y: m.y, z: 44 + rr(-6, 6), vx: 0, vy: 0, vz: 0, g: 0, col: '#fff6d0', add: true, life: 0.25, floor: false, ph: rnd() * 9 });
    if (e.state !== 'down' && e.state !== 'die' && P(e.phase === 2 ? 0.9 : 0.4)) FX.cpart({ sh: e.phase === 2 ? 'flame' : 'spark', x: e.x - e.face * rr(20, 90), y: e.y, z: z + rr(80, 140), vx: -e.face * rr(10, 40), vy: 0, vz: rr(-20, 10), g: 40, life: rr(0.4, 0.8), col: pick(['#ffd27a', '#ff8a3a', '#7fe8e0']), add: true, size: 2, floor: false, drag: 1 });
    if (e.state === 'down' && P(0.5)) FX.cpart({ sh: 'star', x: e.x + e.face * 60 + Math.cos(G.time * 6) * 16, y: e.y, z: 70 + Math.sin(G.time * 6) * 4, vx: 0, vy: 0, vz: 0, g: 0, col: '#fff0a0', add: true, life: 0.25, floor: false, ph: rnd() * 9 });
    if (e.state === 'die' && P(0.6)) FX.cpart({ sh: 'leaf', x: e.x + rr(-60, 60), y: e.y, z: rr(60, 140), vx: rr(-20, 20), vy: 0, vz: -rr(10, 30), g: 20, life: 1.4, col: pick(['#ffd27a', '#7fe8e0', '#ff8a3a']), size: 2, floor: true, drag: 1 });
  }
  function lights(L) {
    if (!active()) return; const e = boss(); if (!e) return; const z = zOf(e);
    L(e.x, e.y - z - 110, 140, e.phase === 2 ? [255, 160, 80] : [255, 220, 160], e.phase === 2 ? 0.8 : 0.45);
    for (const m of mirs()) if (m.r) L(m.x, m.y - 44, 90, [255, 245, 200], 0.9);
  }
  function drawTop(ctx, V) {
    if (!active() || !G.hazards || !boss()) return; const s = V.s;
    const say = (x, y, txt, col) => { ctx.save(); ctx.setTransform(s, 0, 0, s, Math.round((x - V.cx) * s), Math.round((y - V.cy) * s)); Pix.text(ctx, txt, 0, 0, { col, outline: '#140c14', align: 'center' }); ctx.restore(); };
    for (const h of G.heroes) { if (h.down || G.ctrl[h.id] === 'ai') continue;
      if (mirs().some(m => m.vy === h.id + 1)) { say(h.x, h.y - 64 + Math.sin(G.time * 5) * 1.5, 'GIRAS EL ESPEJO · CAMINA PARA SOLTAR', '#fff0b0'); continue; }
      for (const m of mirs()) if (!m.vy && dist(h, holdSpot(m)) < 50) say(m.x, m.y - 76 + Math.sin(G.time * 6) * 1.5, 'PAREJA: GIRAR EL ESPEJO', '#9fe8ff'); }
  }
  Game.startSimurgh = start;
  const dbg = { holdSpot, mirs, grab: (h, i) => grab(G.heroes[h], mirs()[i]) };
  return { start, step, update, drawBird, depthItems, drawLow, cosmetic, lights, drawTop, boss, dbg };
})();
