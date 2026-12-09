/* =========================================================================
   LA NAGA DE SIETE CABEZAS — jefe de Angkor (piso 3).
   El cuerpo enroscado no se puede herir: hay que cortarle las cabezas, cada
   una con su vida (la del medio, con corona, aguanta más). La barra del jefe
   es la suma de las siete.
   · Mordida: una cabeza se echa atrás (los ojos brillan y una línea marca el
     suelo) y se lanza contra un héroe; al fallar queda tendida en el suelo un
     momento: ahí recibe críticos.
   · Coletazo: la cola golpea un lado de la sala y una ola de losas cruza el
     suelo de punta a punta: hay que rodar a través.
   · Con cuatro cabezas cortadas se enfurece: muerden de a dos, escupen veneno
     que deja charcos y la selva brota bajo los pies.
   En línea las cabezas son criaturas más (dir = [número, altura]) y los
   avisos, la ola y los charcos viajan como peligros.
   ========================================================================= */
const NagaJefe = (() => {
  const G = Game.G, BX = 336, BY = 184, HEAD_HP = 500;
  const home = i => ({ x: BX + (i - 3) * 48, y: 206 + Math.abs(i - 3) * 8, z: 60 - Math.abs(i - 3) * 7 });
  const anchor = i => ({ x: BX + (i - 3) * 9, y: 194, z: 88 - Math.abs(i - 3) * 2 }); // donde nace el cuello (la base dorada del cuerpo)
  const heads = () => G.foes.filter(e => e.kind === 'nhead');
  const bodyOf = () => G.foes.find(e => e.kind === 'naga');
  Game.BOSS_TITLE.naga = 'LA NAGA · SIETE CABEZAS';

  function start() {
    const R = G.room; G.hazards = [];
    const body = { kind: 'naga', boss: true, inert: true, title: Game.BOSS_TITLE.naga, x: BX, y: BY, face: 1, anim: 'idle', at: 0, t: 0, hp: 1, max: 1, state: 'enter', phase: 1, hurt: 0, last: [-9, -9], alpha: 0, r: 40, st: {}, cd: 3, tailT: 9, spitT: 5 };
    G.foes.push(body); G.boss = body;
    for (let i = 0; i < 7; i++) { const h = home(i), max = Math.round(HEAD_HP * (i === 3 ? 1.5 : 1) * Game.hpMul() / 1.7);
      G.foes.push({ kind: 'nhead', boss: true, hi: i, king: i === 3, x: h.x, y: h.y + 40, z: 0, face: 1, anim: 'idle', at: rr(0, 1), t: -0.15 * Math.abs(i - 3), hp: max, max, state: 'enter', hurt: 0, last: [-9, -9], alpha: 0, r: 15, st: {}, dir: [i, 0] }); }
    syncBody(body);
    R.solids = (R.solids || []).concat([{ x0: BX - 140, y0: 120, x1: BX + 140, y1: BY - 6 }]);
    G.banner = { s: 'LA NAGA DE SIETE CABEZAS', t: 0, life: 2.6 }; G.shake = 8;
    FX.burst(BX, BY - 30, 10, 40, ['#3f8f6a', '#a8b848', '#6a4a30'], 160, { g: 200 });
  }
  function syncBody(b) { const hs = heads(); b.max = hs.reduce((s, h) => s + h.max, 0); b.hp = Math.max(0, hs.reduce((s, h) => s + (h.inert ? 0 : Math.max(0, h.hp)), 0)); }

  /* ---------- cada criatura de la Naga ---------- */
  function step(e, sim, real) {
    e.t += sim; e.at += sim; if (e.hurt > 0) e.hurt -= real;
    if (e.kind === 'naga') return bodyStep(e, sim);
    const H = home(e.hi), rage = (bodyOf() || {}).phase === 2;
    if (e.state === 'enter') { const p = clamp(e.t / 1.2, 0, 1); e.alpha = p; e.x = H.x; e.y = H.y + (1 - p) * 30; e.z = H.z * p; if (p >= 1) { e.state = 'idle'; e.t = 0; } }
    else if (e.state === 'idle') { e.x = H.x + Math.sin(e.at * 1.3 + e.hi) * 4; e.y = H.y; e.z = H.z + Math.sin(e.at * 2 + e.hi * 0.7) * 3; e.anim = 'idle'; }
    else if (e.state === 'wind') { const p = clamp(e.t / e.wT, 0, 1); e.anim = 'open'; e.z = H.z + 16 * ease.out(p); e.x = lerp(e.sx, H.x + (H.x - e.tx) * 0.08, p); e.y = H.y - 6 * p;
      if (e.t >= e.wT) { e.state = 'atk'; e.t = 0; e.sx = e.x; e.sy = e.y; e.sz = e.z; G.shake = Math.max(G.shake, 2); } }
    else if (e.state === 'atk') { const p = clamp(e.t / 0.2, 0, 1); e.x = lerp(e.sx, e.tx, ease.in(p)); e.y = lerp(e.sy, e.ty, ease.in(p)); e.z = lerp(e.sz, 5, ease.in(p)); e.anim = 'open';
      if (p >= 1) { e.state = 'stun'; e.t = 0; e.stunT = rage ? 0.95 : 1.35; G.shake = Math.max(G.shake, 5);
        FX.burst(e.x, e.y, 4, 16, ['#6a6a50', '#a8a888', '#4f7a2e'], 110, { g: 220 }); FX.add({ k: 'ring', x: e.x, y: e.y, r0: 4, r1: 30, w: 3, col: 'rgba(200,255,150,A)', life: 0.3 });
        for (const h of G.heroes) if (!h.down && Math.hypot(h.x - e.x, (h.y - e.y) * 1.6) < 26) Game.hurtHero(h, rage ? 0.26 : 0.22, { x: e.x, y: e.y - 2 }); } }
    else if (e.state === 'stun') { e.anim = 'dazed'; e.z = Math.max(4, e.z - sim * 40); if (e.t >= (e.stunT || 1.2)) { e.state = 'back'; e.t = 0; e.sx = e.x; e.sy = e.y; e.sz = e.z; } }
    else if (e.state === 'back') { const p = clamp(e.t / 0.55, 0, 1); e.x = lerp(e.sx, H.x, ease.io(p)); e.y = lerp(e.sy, H.y, ease.io(p)); e.z = lerp(e.sz, H.z, ease.io(p)); e.anim = 'idle'; if (p >= 1) { e.state = 'idle'; e.t = 0; } }
    else if (e.state === 'dead') { e.anim = 'dead'; e.z = Math.max(2, e.z - sim * 60); e.x = lerp(e.x, H.x + (e.hi - 3) * 16, sim * 2); e.y = lerp(e.y, H.y - 4, sim * 2); }
    e.dir = [e.hi, Math.round(e.z)];
    if (e.mark > 0) e.mark -= sim;
  }
  function bodyStep(b, sim) {
    if (b.state === 'enter') { b.alpha = clamp(b.t / 0.8, 0, 1); if (b.t > 1.4) { b.state = 'idle'; b.t = 0; } return; }
    syncBody(b);
    if (b.state === 'die') { b.anim = 'die'; if (b.t > 2.6 && !b.rewarded) { b.rewarded = true; reward(b); } return; }
    const hs = heads(), alive = hs.filter(h => !h.inert), R = G.room;
    if (!alive.length) { b.state = 'die'; b.t = 0; G.slow = 1.2; G.flash = 0.4; G.shake = 14; G.banner = { s: '¡LA NAGA CAE!', t: 0, life: 2.6 }; G.hazards = []; return; }
    if (b.phase === 1 && alive.length <= 3) { b.phase = 2; b.cd = 1.2; G.banner = { s: '¡LA NAGA SE ENFURECE!', t: 0, life: 2.2 }; G.shake = 10; FX.burst(BX, BY - 60, 30, 40, ['#ff5a3c', '#ffcf40', '#3f8f6a'], 160, { add: true, g: 60 }); }
    const rage = b.phase === 2, heroes = G.heroes.filter(h => !h.down);
    if (!heroes.length) return;
    // mordidas
    b.cd -= sim;
    if (b.cd <= 0) { const free = alive.filter(h => h.state === 'idle'), n = rage && free.length > 1 && rnd() < 0.6 ? 2 : 1;
      for (let k = 0; k < n && free.length; k++) { const hd = free.splice(Math.floor(rnd() * free.length), 1)[0], tg = heroes.length > 1 && k === 1 ? heroes[1] : heroes.reduce((a, c) => (dist(c, hd) < dist(a, hd) ? c : a));
        const H = home(hd.hi), dx = tg.x - H.x, dy = tg.y - H.y, l = Math.hypot(dx, dy), reach = 250, tx = l > reach ? H.x + dx / l * reach : tg.x, ty = l > reach ? H.y + dy / l * reach : tg.y;
        hd.state = 'wind'; hd.t = 0; hd.wT = rage ? 0.62 : 0.85; hd.sx = hd.x; hd.tx = clamp(tx, R.bounds[0], R.bounds[1]); hd.ty = clamp(ty, R.bounds[2] + 60, R.bounds[3]);
        G.hazards.push({ k: 'naim', x: hd.x, y: hd.y, vx: Math.round(hd.tx), vy: Math.round(hd.ty), t: 0, T: hd.wT, r: 0, max: 0, by: hd }); }
      b.cd = rage ? rr(1.3, 1.9) : rr(2.0, 2.9); }
    // coletazo: una ola de losas cruza la sala
    b.tailT -= sim;
    if (b.tailT <= 0) { const left = rnd() < 0.5; G.hazards.push({ k: 'tail', x: left ? R.bounds[0] - 14 : R.bounds[1] + 14, y: (R.bounds[2] + R.bounds[3]) / 2, vx: left ? 1 : -1, vy: 0, t: -1.0, T: 0, r: 0, max: 0, hit: new Set() });
      G.banner = { s: '¡COLETAZO! · RUEDA A TRAVÉS', t: 0, life: 1.4 }; b.tailT = rage ? rr(7, 9) : rr(10, 13); }
    // veneno (furiosa): dos escupitajos que dejan charco
    if (rage) { b.spitT -= sim; if (b.spitT <= 0) { b.spitT = rr(4, 5.5); for (const h of heroes) { const src = pick(alive); G.hazards.push({ k: 'spit', x: src.x, y: src.y, vx: Math.round(h.x + rr(-14, 14)), vy: Math.round(h.y + rr(-6, 6)), t: 0, T: 0.7, r: 0, max: src.z || 40 }); } }
      if (Math.random() < sim * 0.35 && heroes.length) { const h = pick(heroes); G.hazards.push({ k: 'root', x: clamp(h.x, R.bounds[0] + 10, R.bounds[1] - 10), y: clamp(h.y, R.bounds[2] + 70, R.bounds[3] - 6), r: 17, t: 0, T: 1.05, max: 10, boom: false }); } }
    // la máquina rueda a través de la ola
    for (const z of G.hazards) if (z.k === 'tail' && z.t > 0) for (const h of G.heroes) if (G.ctrl[h.id] === 'ai' && !h.down && h.dashCd <= 0 && Math.abs(h.x - z.x) < 46 && Math.sign(h.x - z.x) === z.vx) Game.dodge(h, z.vx, 0);
  }
  /* ---------- peligros ---------- */
  function update(sim) {
    if (!G.hazards) return; const R = G.room;
    for (const z of G.hazards) {
      if (z.k === 'naim') { z.t += sim; if (z.by && z.by.state !== 'wind') z.dead = true; else if (z.by) { z.x = z.by.x; z.y = z.by.y; } z.dead = z.dead || z.t > z.T + 0.05; }
      else if (z.k === 'tail') { z.t += sim; if (z.t > 0) { z.x += z.vx * 340 * sim; if (Math.random() < 0.5) G.shake = Math.max(G.shake, 2.5);
          for (const h of G.heroes) if (!h.down && !z.hit.has(h) && Math.abs(h.x - z.x) < 9 && h.z < 6 && h.inv <= 0) { z.hit.add(h); if (Game.hurtHero(h, 0.2, { x: z.x - z.vx * 20, y: h.y })) { h.vx += z.vx * 160; G.shake = 6; } } }
        z.dead = z.x < R.bounds[0] - 40 || z.x > R.bounds[1] + 40; }
      else if (z.k === 'spit') { z.t += sim; if (z.t >= z.T) { z.k = 'venom'; z.x = z.vx; z.y = z.vy; z.t = 0; z.T = 4.5; z.r = 26; z.tick = 0; FX.burst(z.x, z.y, 4, 14, ['#8fe04a', '#c8ff7a', '#3f8f2a'], 90, { g: 200 }); } }
      else if (z.k === 'venom') { z.t += sim; z.tick = (z.tick || 0) - sim; if (z.tick <= 0) { z.tick = 0.5; for (const h of G.heroes) if (!h.down && h.z < 4 && Math.hypot(h.x - z.x, (h.y - z.y) * 2) < z.r) { const inv = h.inv; h.inv = 0; Game.hurtHero(h, 0.045, { x: z.x, y: z.y }); h.inv = Math.min(h.inv, Math.max(inv, 0.1)); h.hurt = 0.1; } }
        z.dead = z.t > z.T; }
    }
  }
  // una cabeza cortada
  const prevHit = Game.onBossHit;
  Game.onBossHit = e => {
    if (e.kind !== 'nhead') return prevHit && prevHit(e);
    if (e.inert) return; e.inert = true; e.state = 'dead'; e.t = 0; e.hp = 0; G.shake = 10; G.slow = 0.5; G.hitStop = 0.12;
    FX.burst(e.x, e.y - e.z, 20, 40, ['#3f8f6a', '#8fe0a0', '#ffcf40', '#ffffff'], 160, { add: true, g: 120 }); FX.add({ k: 'ring', x: e.x, y: e.y, r0: 6, r1: 60, w: 4, col: 'rgba(160,255,190,A)', life: 0.45 });
    const left = heads().filter(h => !h.inert).length; FX.text(e.x, e.y - 90, left ? `¡CABEZA CORTADA! · QUEDAN ${left}` : '¡LA ÚLTIMA!', '#c8ffd8', true); Game.addLazo(10);
    for (let i = 0; i < 3; i++) G.loot.push({ x: e.x + rr(-12, 12), y: e.y + rr(-4, 8), t: 0, kind: i ? 'gold' : 'part', vz: rr(80, 150), z: 12 });
  };
  function reward(b) {
    G.parts += 8; G.gold += 100; G.boss = null;
    for (let i = 0; i < 14; i++) G.loot.push({ x: b.x + rr(-60, 60), y: b.y + 30 + rr(-10, 20), t: 0, kind: i < 6 ? 'part' : 'gold', vz: rr(80, 160), z: 10 });
    if (typeof Equipo !== 'undefined') Equipo.bossDrop('naga'); else
    for (const [i, h] of G.heroes.entries()) { const slot = (G.gear[i].cape || 0) < 1 ? 'cape' : (G.gear[i].hands || 0) < 1 ? 'hands' : null;
      if (slot) { G.gear[i] = Object.assign({}, G.gear[i], { [slot]: 1 }); h.spr = Hero.get(h.kind, i, G.gear[i]); FX.text(h.x, h.y - 80, slot === 'cape' ? 'CAPA DE ESCAMAS DE LA NAGA' : 'BRAZALES DE LA NAGA', '#c8ffd8', true); } }
    G.foes = G.foes.filter(e => e.kind !== 'naga' && e.kind !== 'nhead');
    Game.roomCleared();
  }

  /* ---------- dibujo ---------- */
  function drawBody(img, e) {
    const S = Naga.init(), a = e.alpha == null ? 1 : clamp(e.alpha, 0, 1), breathe = Math.round(Math.sin((e.at || 0) * 1.6) * 1);
    const sink = e.state === 'die' ? Math.min(1, e.t / 2.4) : 0;
    img(S.body, e.x, e.y + breathe + sink * 20, Naga.BOX, Naga.BOY, a * (1 - sink * 0.6));
  }
  function drawHead(img, e) {
    const S = Naga.init(), a = e.alpha == null ? 1 : clamp(e.alpha, 0, 1), i = e.dir ? e.dir[0] : e.hi, z = e.dir ? e.dir[1] : e.z || 0, A = anchor(i), b = bodyOf();
    if (!b || b.state === 'die' && b.t > 2) return;
    const rage = b && b.phase === 2, hx = e.x, hy = e.y - z, ax = A.x, ay = A.y - A.z + (b && b.state === 'die' ? Math.min(1, b.t / 2.4) * 20 : 0);
    // el cuello: trozos a lo largo de una curva desde el cuerpo hasta la cabeza
    const cx = (ax + hx) / 2 + (hx - ax) * 0.15, cy = Math.min(ay, hy) - 12, L = Math.hypot(hx - ax, hy - ay), n = Math.max(4, Math.ceil(L / 5));
    const na = e.anim === 'dead' ? a * 0.82 : a;
    for (let k = 0; k <= n; k++) { const t = k / n, u = 1 - t, x = u * u * ax + 2 * u * t * cx + t * t * hx, y = u * u * ay + 2 * u * t * cy + t * t * hy; img(S.seg[k % 6 === 3 ? 1 : 0], x, y + 4, 9, 8, na); }
    const f = e.anim === 'dead' ? 'dead' : e.anim === 'open' ? 'open' : 'idle', H = S.head(i === 3, f, rage);
    img(H.c, hx, hy + 10, Naga.HOX, Naga.HOY, a);
    if (e.hurt > 0) img(H.w, hx, hy + 10, Naga.HOX, Naga.HOY, Math.min(1, e.hurt / 0.12) * 0.8);
  }
  // en la capa de efectos (aditiva, pixel art): línea de la mordida, ola del coletazo, escupitajo y charcos de veneno
  function drawLow(g) {
    if (!G.hazards) return; const R = G.room, T = G.time;
    for (const z of G.hazards) {
      if (z.k === 'naim') { const p = clamp(z.t / (z.T || 0.8), 0, 1), n = 16; g.fillStyle = `rgba(255,${Math.round(200 - 120 * p)},80,${0.35 + 0.5 * p})`;
        for (let k = 0; k <= n; k++) { if ((k + Math.floor(T * 12)) % 3 === 0) continue; const x = lerp(z.x, z.vx, k / n), y = lerp(z.y, z.vy, k / n); g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2); }
        g.strokeStyle = `rgba(255,140,80,${0.5 + 0.4 * p})`; g.lineWidth = 1; g.beginPath(); g.ellipse(z.vx, z.vy, 14 + 10 * (1 - p), 6 + 4 * (1 - p), 0, 0, TAU); g.stroke(); }
      else if (z.k === 'tail') { if (z.t < 0) { const sx = z.vx > 0 ? R.bounds[0] : R.bounds[1], a = 0.4 + 0.4 * Math.sin(T * 20); g.fillStyle = `rgba(255,160,90,${a})`; g.fillRect(sx - 2, R.bounds[2], 4, R.bounds[3] - R.bounds[2]); continue; }
        for (let y = R.bounds[2]; y < R.bounds[3]; y += 3) { const w = 4 + Math.sin(y * 0.3 + T * 30) * 2; g.fillStyle = 'rgba(255,220,160,0.75)'; g.fillRect(Math.round(z.x - w / 2), y, Math.round(w), 2); }
        g.fillStyle = 'rgba(255,170,90,0.35)'; g.fillRect(Math.round(z.x - z.vx * 26), R.bounds[2], 22, R.bounds[3] - R.bounds[2]); }
      else if (z.k === 'spit') { const p = clamp(z.t / z.T, 0, 1), x = lerp(z.x, z.vx, p), y = lerp(z.y, z.vy, p) - Math.sin(p * PI) * 50 - (1 - p) * (z.max || 40); g.fillStyle = 'rgba(160,255,90,0.95)'; g.fillRect(Math.round(x) - 2, Math.round(y) - 2, 4, 4); g.fillStyle = 'rgba(80,200,60,0.5)'; g.fillRect(Math.round(x) - 4, Math.round(y) - 1, 8, 2);
        g.strokeStyle = 'rgba(160,255,90,0.5)'; g.beginPath(); g.ellipse(z.vx, z.vy, 22, 9, 0, 0, TAU); g.stroke(); }
      else if (z.k === 'venom') { const a = Math.min(1, (z.T - z.t) / 0.6, z.t / 0.2); g.fillStyle = `rgba(90,200,60,${0.35 * a})`; g.beginPath(); g.ellipse(z.x, z.y, z.r, z.r * 0.45, 0, 0, TAU); g.fill();
        g.fillStyle = `rgba(190,255,120,${0.8 * a})`; for (let k = 0; k < 6; k++) { const an = T * 1.4 + k * 1.1, rr2 = z.r * (0.2 + 0.12 * k); g.fillRect(Math.round(z.x + Math.cos(an) * rr2), Math.round(z.y + Math.sin(an) * rr2 * 0.45), 1, 1); } }
    }
  }
  // adornos (cada aparato): polvo de la ola, burbujas del veneno, ojos que brillan
  function cosmetic() {
    if (!G.hazards) return;
    for (const z of G.hazards) { if (z.k === 'tail' && z.t > 0 && Math.random() < 0.9) FX.cpart({ x: z.x + rr(-6, 6), y: rr(G.room.bounds[2], G.room.bounds[3]), z: 2, vx: z.vx * rr(20, 80), vy: 0, vz: rr(30, 90), g: 300, life: 0.5, col: pick(['#8a8070', '#c8b890', '#6e6556']), size: 2, floor: true, drag: 1 });
      if (z.k === 'venom' && Math.random() < 0.15) FX.cpart({ x: z.x + rr(-z.r * 0.7, z.r * 0.7), y: z.y + rr(-6, 6), z: 1, vx: 0, vy: 0, vz: rr(8, 20), g: 0, life: 0.6, col: '#b8ff7a', add: true, size: 1, floor: false, drag: 1 }); }
  }
  Game.startNaga = start;
  return { start, step, update, drawBody, drawHead, drawLow, cosmetic, heads };
})();
