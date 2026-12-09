/* =========================================================================
   EL GRAN LOBO (Fenrir) — jefe del Norte (piso 5).
   Primera parte, en el patio de la iglesia: se levanta una ventisca y solo
   se ve un círculo alrededor de cada héroe (juntos, el círculo es más
   grande). El lobo ronda escondido en la nieve (no se le puede pegar), y
   caza al que se queda solo: primero brillan sus ojos y una línea marca el
   salto. Si los dos están ESPALDA CON ESPALDA (juntos), el salto rebota y
   queda aturdido: ahí van los críticos. Si no, muerde. A ratos aúlla:
   la ventisca se cierra y salen lobos de las nieves.
   Herido (mitad de la vida) huye a su cueva dejando huellas que brillan:
   hay que seguirlo. Adentro (la misma sala por dentro: Norte.cave) pelea a
   la vista: carga en línea recta (aviso) y se estrella contra la pared,
   salta, muerde y aúlla para que caigan carámbanos del techo (aviso
   redondo). Al vencerlo, Gleipnir, la cinta mágica, lo vuelve a atar.
   En línea: dir = [en la cueva, ventisca×100]; avisos, carámbanos y la
   entrada a la cueva viajan como peligros ('lline', 'lice', 'lcave').
   ========================================================================= */
const LoboJefe = (() => {
  const G = Game.G, HP = 4600, BACK = 58; // BACK: a esta distancia los dos héroes están «espalda con espalda»
  Game.BOSS_TITLE.fenrir = 'EL GRAN LOBO · FENRIR';
  const boss = () => G.foes.find(e => e.kind === 'fenrir');
  const active = () => !!(G.room && G.room.id === 'norte' && G.room.cave && G.room.kind === 'boss');
  const live = () => G.heroes.filter(h => !h.down && !h.fall);
  const mid = () => { const hs = live(); if (!hs.length) return { x: G.room.RW / 2, y: 280 }; return { x: hs.reduce((s, h) => s + h.x, 0) / hs.length, y: hs.reduce((s, h) => s + h.y, 0) / hs.length }; };
  const together = () => { const [a, b] = G.heroes; return !a.down && !b.down && dist(a, b) < BACK; };
  const set = (e, st) => { e.state = st; e.t = 0; };
  const inCave = () => !!(G.room && G.room.inCave);
  const clampB = (x, y) => { const B = G.room.bounds; return [clamp(x, B[0] + 6, B[1] - 6), clamp(y, B[2] + 10, B[3] - 4)]; };
  function toCave(R) { if (!R || R.inCave || !R.cave) return; R.inCave = true; R.bg = R.cave.bg; R.props = R.cave.props; R.lights = R.cave.lights; R.ambient = R.cave.ambient; R.grade = R.cave.grade; R.mouth = null; }

  function start() {
    const R = G.room, M = R.mouth; G.hazards = [];
    const max = Math.round(HP * Game.hpMul() / 2.4);
    const e = { kind: 'fenrir', boss: true, title: Game.BOSS_TITLE.fenrir, x: M.x, y: M.y + 10, vx: 0, vy: 0, face: -1, anim: 'walk', at: 0, t: 0, hp: max, max, state: 'enter', phase: 1, hurt: 0, last: [-9, -9], alpha: 0, r: 30, st: {}, storm: 0, howlT: 12, dir: [0, 0] };
    G.foes.push(e); G.boss = e;
    G.banner = { s: 'EL GRAN LOBO', t: 0, life: 2.6 };
  }

  /* ---------- el lobo ---------- */
  function step(e, sim, real) {
    e.t += sim; e.at += sim; if (e.hurt > 0) e.hurt -= real;
    const R = G.room, hs = live(), c = mid(), cave = inCave();
    // la ventisca sube en la primera parte y se va al huir
    const want = e.phase === 1 && e.state !== 'enter' && e.state !== 'die' ? (e.thick > 0 ? 1 : 0.86) : 0; e.storm = lerp(e.storm, want, sim * (want ? 0.8 : 1.6)); if (e.thick > 0) e.thick -= sim;
    e.dir = [cave ? 1 : 0, Math.round(e.storm * 100) + (e.thick > 0 ? 200 : 0)]; // (en línea: ventisca y si se cerró con el aullido)
    if (e.mark > 0) e.mark -= sim;
    if (e.state === 'die') { e.anim = 'die'; e.inert = true; if (e.t > 2.6 && !e.rewarded) { e.rewarded = true; reward(e); } return; }
    if (!hs.length) { e.anim = 'idle'; return; }
    // herido: huye a su cueva (una sola vez)
    if (e.phase === 1 && e.hp <= e.max * 0.5 && !['flee', 'gone', 'enter'].includes(e.state)) { e.phase = 2; set(e, 'flee'); e.inert = true; G.queue = []; for (const f of G.foes) if (f !== e && f.state !== 'die') { f.hp = 1; Game.damage(f, 99, G.heroes[0], 0, { noHook: true }); }
      G.banner = { s: '¡HUYE HERIDO A SU CUEVA! · SÍGANLO', t: 0, life: 2.8 }; G.hazards = G.hazards.filter(z => z.k === 'lcave'); return; }
    const tgt = () => { const [a, b] = hs; if (!b) return a; return a.hp < b.hp - 0.2 ? a : b.hp < a.hp - 0.2 ? b : (rnd() < 0.5 ? a : b); };
    const goTo = (x, y, spd) => { const dx = x - e.x, dy = y - e.y, l = Math.hypot(dx, dy); if (l > 2) { e.x += dx / l * Math.min(l, spd * sim); e.y += dy / l * Math.min(l, spd * sim * 0.8); if (Math.abs(dx) > 3) e.face = Math.sign(dx); } return l; };
    switch (e.state) {
      case 'enter': { e.alpha = clamp(e.t / 0.9, 0, 1); e.anim = e.t < 1.4 ? 'walk' : 'howl'; if (e.t < 1.4) goTo(R.mouth ? R.mouth.x - 40 : e.x, (R.mouth ? R.mouth.y : 140) + 70, 60);
        if (e.t > 1.4 && e.t - sim <= 1.4) { G.shake = 8; FX.play('nova', { x: e.x, y: e.y - 40, r: 90 }); }
        if (e.t > 2.8) { e.inert = true; set(e, 'prowl'); e.ang = Math.atan2(e.y - c.y, e.x - c.x); e.prT = rr(2.2, 3.2); } break; }
      // ---- primera parte: en la ventisca
      case 'prowl': { e.inert = true; e.anim = 'run'; e.ang += sim * 0.9 * (e.dirS || 1); const r = 165, [tx, ty] = clampB(c.x + Math.cos(e.ang) * r, c.y + Math.sin(e.ang) * r * 0.62); goTo(tx, ty, 210);
        e.howlT -= sim; if (e.howlT <= 0) { set(e, 'howl'); e.howlT = rr(14, 17); break; }
        if (e.t > e.prT) { const h = tgt(); e.tg = h.id; set(e, 'stalk'); e.face = Math.sign(h.x - e.x) || e.face;
          G.hazards.push({ k: 'lline', x: e.x, y: e.y, vx: Math.round(h.x), vy: Math.round(h.y), t: 0, T: 0.9, r: 0, max: 1, by: e }); } break; }
      case 'stalk': { e.anim = 'crouch'; const h = G.heroes[e.tg]; e.face = Math.sign(h.x - e.x) || e.face; const z = G.hazards.find(q => q.k === 'lline' && q.by === e); if (z) { z.vx = Math.round(h.x); z.vy = Math.round(h.y); }
        if (e.t > 0.9) { set(e, 'leap'); e.inert = false; e.sx = e.x; e.sy = e.y; const dx = h.x - e.x, dy = h.y - e.y, l = Math.hypot(dx, dy) || 1; [e.tx, e.ty] = clampB(h.x - dx / l * 18, h.y - dy / l * 6); if (z) z.dead = true; } break; }
      case 'leap': { const p = clamp(e.t / 0.45, 0, 1); e.anim = 'leap'; e.x = lerp(e.sx, e.tx, ease.io(p)); e.y = lerp(e.sy, e.ty, ease.io(p));
        if (p >= 1) land(e); break; }
      case 'bite': { e.anim = 'bite'; const h = G.heroes[e.tg]; if (h && Math.abs(h.x - e.x) > 8) e.face = Math.sign(h.x - e.x);
        if (e.t > 0.25 && !e.hitA) { e.hitA = true; snap(e, 0.15); } if (e.t > 0.6 && !e.hitB) { e.hitB = true; snap(e, 0.15); } if (e.t > 0.9) { set(e, 'linger'); e.hitA = e.hitB = false; } break; }
      case 'linger': { e.anim = 'idle'; if (e.t > (cave ? 0.5 : 1.0)) { if (cave) pickCave(e); else { set(e, 'retreat'); e.ang = Math.atan2(e.y - c.y, e.x - c.x); } } break; }
      case 'retreat': { e.anim = 'run'; const [tx, ty] = clampB(c.x + Math.cos(e.ang) * 170, c.y + Math.sin(e.ang) * 105); const l = goTo(tx, ty, 240); if (e.t > 0.35) e.inert = true; if (l < 10 || e.t > 1.4) { set(e, 'prowl'); e.prT = rr(1.8, 3); e.dirS = rnd() < 0.5 ? 1 : -1; } break; }
      case 'howl': { e.anim = 'howl'; e.inert = !cave;
        if (e.t > 0.4 && !e.howled) { e.howled = true; G.shake = 7; FX.play('nova', { x: e.x, y: e.y - 50, r: 110 });
          if (cave) icicles(e); else { e.thick = 4.5; G.banner = { s: '¡AÚLLA! · LA VENTISCA SE CIERRA', t: 0, life: 2 }; if (G.foes.filter(f => f.kind === 'lobo' && f.state !== 'die').length < 2) G.queue.push('lobo', 'lobo'); } }
        if (e.t > 1.3) { e.howled = false; if (cave) pickCave(e); else { set(e, 'prowl'); e.prT = rr(1.5, 2.4); } } break; }
      case 'stun': { e.anim = 'stun'; e.inert = false; if (e.t > (e.stunT || 1.4)) { if (cave) pickCave(e); else { set(e, 'retreat'); e.ang = Math.atan2(e.y - c.y, e.x - c.x); } } break; }
      // ---- huye a la cueva
      case 'flee': { e.anim = 'run'; e.inert = true; const M = R.mouth || { x: 548, y: 124 }; const l = goTo(M.x, M.y + 4, 230);
        if (Math.floor(e.t / 0.12) !== Math.floor((e.t - sim) / 0.12) && l > 20) G.hazards.push({ k: 'lpaw', x: Math.round(e.x + rr(-4, 4)), y: Math.round(e.y + rr(-3, 3)), r: 0, max: e.face, t: 0, T: 30, vx: 0, vy: 0 });
        if (l < 6) { e.alpha = Math.max(0, e.alpha - sim * 3); if (e.alpha <= 0) set(e, 'gone'); } break; }
      case 'gone': { e.alpha = 0; e.inert = true; const M = R.mouth;
        if (M && G.heroes.some(h => !h.down && Math.abs(h.x - M.x) < 34 && h.y < M.y + 34)) enterCave(e); break; }
      // ---- segunda parte: en la cueva, a la vista
      case 'cave': { e.alpha = 1; e.anim = e.t < 1.1 ? 'howl' : 'idle'; e.inert = e.t < 1.1; if (e.t > 1.6) pickCave(e); break; }
      case 'circle': { e.anim = 'run'; e.inert = false; e.ang += sim * 1.1 * (e.dirS || 1); const [tx, ty] = clampB(c.x + Math.cos(e.ang) * 130, c.y + Math.sin(e.ang) * 80); goTo(tx, ty, 190); if (e.t > e.prT) attackCave(e); break; }
      case 'chargeW': { e.anim = 'crouch'; const z = G.hazards.find(q => q.k === 'lline' && q.by === e); if (e.t > 0.85) { set(e, 'charge'); e.hitSet = new Set(); if (z) z.dead = true; } break; }
      case 'charge': { e.anim = 'run'; e.inert = false; const sp = 430, nx = e.x + e.cdx * sp * sim, ny = e.y + e.cdy * sp * sim * 0.8, B = R.bounds;
        e.x = nx; e.y = ny; e.face = Math.sign(e.cdx) || e.face;
        for (const h of live()) if (!e.hitSet.has(h) && Math.hypot(h.x - e.x, (h.y - e.y) * 1.6) < 30) { e.hitSet.add(h); const o = G.heroes[1 - h.id];
          if (o && !o.down && dist(o, h) < BACK) { parry(e, h); return; } if (Game.hurtHero(h, 0.24, { x: e.x - e.cdx * 20, y: e.y })) { h.vx += e.cdx * 220; h.vy += e.cdy * 120; G.shake = Math.max(G.shake, 6); } }
        if (e.x < B[0] + 4 || e.x > B[1] - 4 || e.y < B[2] + 6 || e.y > B[3] - 2) { [e.x, e.y] = clampB(e.x, e.y); set(e, 'stun'); e.stunT = 1.3; G.shake = 12; FX.play('slam', { x: e.x + e.cdx * 30, y: e.y, r: 60 }); FX.text(e.x, e.y - 90, '¡SE ESTRELLA!', '#c8eeff', true); icicles(e, 4); }
        break; }
    }
    if (e.state !== 'gone' && e.state !== 'flee' && e.state !== 'enter') e.alpha = 1;
  }
  // el salto cae: ¿estaban espalda con espalda?
  function land(e) {
    const h = G.heroes[e.tg], o = G.heroes[1 - e.tg];
    G.shake = Math.max(G.shake, 6); FX.play('slam', { x: e.x, y: e.y, r: 40 });
    if (h && o && !h.down && !o.down && !o.fall && dist(h, o) < BACK && dist(h, e) < 60) return parry(e, h);
    for (const q of live()) if (Math.hypot(q.x - e.x, (q.y - e.y) * 1.6) < 34) { if (Game.hurtHero(q, 0.24, { x: e.x, y: e.y - 4 })) { q.vx += Math.sign(q.x - e.x || 1) * 160; } }
    if (h && !h.down && dist(h, e) < 70) { set(e, 'bite'); e.hitA = e.hitB = false; } else set(e, 'linger');
  }
  function parry(e, h) {
    set(e, 'stun'); e.stunT = 1.7; e.inert = false; const a = Math.atan2(e.y - h.y, e.x - h.x); [e.x, e.y] = clampB(e.x + Math.cos(a) * 34, e.y + Math.sin(a) * 20);
    G.shake = 10; G.hitStop = 0.12; FX.play('slam', { x: h.x, y: h.y, r: 54 }); FX.text((G.heroes[0].x + G.heroes[1].x) / 2, Math.min(G.heroes[0].y, G.heroes[1].y) - 80, '¡ESPALDA CON ESPALDA!', '#ffe39a', true); Game.addLazo(8);
    for (const q of G.heroes) if (!q.down) q.inv = Math.max(q.inv, 0.4);
  }
  function snap(e, dmg) { const fx = e.x + e.face * 46; FX.play('slam', { x: fx, y: e.y, r: 22 }); for (const h of live()) if (Math.hypot(h.x - fx, (h.y - e.y) * 1.6) < 34) Game.hurtHero(h, dmg, { x: e.x, y: e.y - 4 }); }
  function enterCave(e) {
    G.hazards = G.hazards.filter(z => z.k !== 'lpaw'); G.hazards.push({ k: 'lcave', x: 0, y: 0, r: 0, max: 1, t: 0, T: 0, vx: 0, vy: 0 });
    const R = G.room; toCave(R); G.flash = 0.6; G.shake = 6;
    G.heroes.forEach((h, i) => { h.x = R.RW / 2 + (i ? 26 : -26); h.y = R.bounds[3] - 34; h.vx = h.vy = 0; h.face = i ? -1 : 1; h.frozen = 0; h.rope = null; });
    e.x = R.RW / 2; e.y = R.bounds[2] + 70; e.face = 1; e.alpha = 1; set(e, 'cave');
    G.banner = { s: 'LA CUEVA DEL LOBO', t: 0, life: 2.4 };
  }
  // en la cueva: rondar, saltar, cargar, aullar (carámbanos)
  function pickCave(e) { set(e, 'circle'); e.inert = false; e.prT = rr(0.9, 1.6); e.dirS = rnd() < 0.5 ? 1 : -1; e.ang = Math.atan2(e.y - mid().y, e.x - mid().x); }
  function attackCave(e) {
    const hs = live(); if (!hs.length) return pickCave(e); const h = pick(hs), r = rnd(); e.tg = h.id;
    if (r < 0.4) { set(e, 'chargeW'); const dx = h.x - e.x, dy = h.y - e.y, l = Math.hypot(dx, dy) || 1; e.cdx = dx / l; e.cdy = dy / l; e.face = Math.sign(dx) || e.face;
      const B = G.room.bounds; let ex = e.x, ey = e.y; for (let k = 0; k < 200; k++) { ex += e.cdx * 6; ey += e.cdy * 4.8; if (ex < B[0] || ex > B[1] || ey < B[2] || ey > B[3]) break; }
      G.hazards.push({ k: 'lline', x: e.x, y: e.y, vx: Math.round(ex), vy: Math.round(ey), t: 0, T: 0.85, r: 0, max: 2, by: e }); }
    else if (r < 0.75) { set(e, 'stalk'); e.face = Math.sign(h.x - e.x) || e.face; G.hazards.push({ k: 'lline', x: e.x, y: e.y, vx: Math.round(h.x), vy: Math.round(h.y), t: 0, T: 0.75, r: 0, max: 1, by: e }); }
    else { set(e, 'howl'); }
  }
  // carámbanos que caen del techo (aviso redondo); n = cuántos
  function icicles(e, n) {
    const R = G.room, hs = live(), spots = hs.map(h => [h.x + rr(-8, 8), h.y + rr(-4, 4)]); while (spots.length < (n || 7)) spots.push([rr(R.bounds[0] + 20, R.bounds[1] - 20), rr(R.bounds[2] + 20, R.bounds[3] - 10)]);
    spots.forEach(([x, y], i) => G.hazards.push({ k: 'lice', x: Math.round(x), y: Math.round(y), r: 15, max: 0, t: -0.12 * i, T: 0.95, vx: 0, vy: 0, boom: false }));
  }
  function update(sim) {
    if (!active() || !G.hazards) return;
    for (const z of G.hazards) {
      if (z.k === 'lline') { z.t += sim; if (z.by && !['stalk', 'chargeW'].includes(z.by.state)) z.dead = true; else if (z.by && z.max === 1) { z.x = Math.round(z.by.x); z.y = Math.round(z.by.y); } }
      else if (z.k === 'lice') { z.t += sim; if (z.t >= z.T && !z.boom) { z.boom = true; for (const h of live()) if (Math.hypot(h.x - z.x, (h.y - z.y) * 1.6) < z.r + 4) Game.hurtHero(h, 0.18, { x: z.x, y: z.y - 2 }); } z.dead = z.t > z.T + 0.5; }
      else if (z.k === 'lpaw') { z.t += sim; z.dead = z.t > z.T; }
    }
    G.hazards = G.hazards.filter(z => !z.dead);
  }
  const prevHit = Game.onBossHit;
  Game.onBossHit = e => {
    if (e.kind !== 'fenrir') return prevHit && prevHit(e);
    if (e.state === 'die') return; set(e, 'die'); e.hp = 0; e.inert = true; G.slow = 1.2; G.flash = 0.4; G.shake = 14; G.hitStop = 0.15;
    G.banner = { s: '¡GLEIPNIR VUELVE A ATAR AL GRAN LOBO!', t: 0, life: 2.8 }; G.hazards = G.hazards.filter(z => z.k === 'lcave'); G.queue = [];
    for (const f of G.foes) if (f !== e && f.state !== 'die') { f.hp = 1; Game.damage(f, 99, G.heroes[0], 0, { noHook: true }); }
  };
  function reward(e) {
    G.parts += 10; G.gold += 140; G.boss = null;
    for (let i = 0; i < 16; i++) G.loot.push({ x: e.x + rr(-60, 60), y: e.y + rr(0, 30), t: 0, kind: i < 7 ? 'part' : 'gold', vz: rr(80, 160), z: 10 });
    if (typeof Equipo !== 'undefined') Equipo.bossDrop('lobo');
    G.foes = G.foes.filter(f => f.kind !== 'fenrir');
    Game.roomCleared();
  }

  /* ---------- la máquina conoce la pelea ---------- */
  const prevNav = Game.aiNav;
  Game.aiNav = (h, o, sim) => {
    const e = boss();
    if (!active() || !e) return prevNav ? prevNav(h, o, sim) : null;
    const R = G.room;
    if (e.state === 'flee' || e.state === 'gone') { const M = R.mouth; if (!M) return null; const dx = M.x - h.x, dy = M.y + 14 - h.y, l = Math.hypot(dx, dy); return l > 8 ? [dx / l, dy / l] : [0, 0]; }
    // esquivar: la línea de la carga, los carámbanos
    for (const z of G.hazards) {
      if (z.k === 'lice' && !z.boom) { const dx = h.x - z.x, dy = (h.y - z.y) * 1.5, d = Math.hypot(dx, dy); if (d < z.r + 12) { const l = d || 1; return [dx / l, dy / l]; } }
      if (z.k === 'lline' && z.max === 2) { const ax = z.vx - z.x, ay = z.vy - z.y, L2 = ax * ax + ay * ay || 1, u = clamp(((h.x - z.x) * ax + (h.y - z.y) * ay) / L2, 0, 1), px = z.x + ax * u, py = z.y + ay * u, d = Math.hypot(h.x - px, h.y - py);
        if (d < 34 && !(o && !o.down && dist(h, o) < BACK)) { const l = Math.hypot(ax, ay) || 1, s = ((h.x - px) * -ay + (h.y - py) * ax) >= 0 ? 1 : -1; if (z.t > z.T - 0.25 && h.dashCd <= 0) Game.dodge(h, -ay / l * s, ax / l * s); return [-ay / l * s, ax / l * s]; } }
    }
    // en la ventisca, o cuando se viene un salto: espalda con espalda con el compañero
    const hidden = ['prowl', 'stalk', 'howl', 'retreat', 'enter'].includes(e.state) && !inCave(), threat = e.state === 'stalk' || e.state === 'chargeW';
    if ((hidden || threat) && o && !o.down && !o.fall) { const tx = o.x + (h.x < o.x ? -20 : 20), ty = o.y + 2, d = Math.hypot(tx - h.x, ty - h.y);
      if (d > 10) return [(tx - h.x) / d, (ty - h.y) / d]; h.face = Math.sign(h.x - o.x) || h.face; return [0, 0]; }
    return null;
  };

  /* ---------- dibujo ---------- */
  // avisos: la línea del salto (llega hasta el héroe) y de la carga (hasta la pared); carámbanos por caer
  function drawLow(g) {
    if (!active() || !G.hazards) return; const T = G.time;
    for (const z of G.hazards) {
      if (z.k === 'lice' && !z.boom && z.t >= 0) { const p = clamp(z.t / z.T, 0, 1); g.strokeStyle = `rgba(190,240,255,${0.35 + 0.55 * p})`; g.lineWidth = 1; g.beginPath(); g.ellipse(z.x, z.y, z.r * (1.4 - 0.4 * p), z.r * 0.5 * (1.4 - 0.4 * p), 0, 0, TAU); g.stroke();
        g.fillStyle = `rgba(160,220,255,${0.12 + 0.2 * p})`; g.beginPath(); g.ellipse(z.x, z.y, z.r * p, z.r * 0.5 * p, 0, 0, TAU); g.fill(); }
      else if (z.k === 'lpaw') { const a = Math.min(1, (z.T - z.t) / 4) * (0.5 + 0.3 * Math.sin(T * 3 + z.x)); g.fillStyle = `rgba(150,220,255,${0.6 * a})`; const f = z.max || 1;
        g.fillRect(z.x - 1, z.y, 3, 2); for (const [dx, dy] of [[-2, -2], [0, -3], [2, -3], [3, -1]]) g.fillRect(z.x + dx * f, z.y + dy, 1, 1); }
    }
  }
  // la ventisca: niebla blanca sobre todo, con un claro alrededor de cada héroe (juntos, uno grande); encima, los ojos del lobo y el aviso del salto
  let fc = null, fg = null;
  function drawFog(ctx, V) {
    const e = boss(); if (!active()) return; const dv = e && e.dir ? e.dir[1] : 0, storm = (dv % 200) / 100, thickOn = dv >= 200; if (storm < 0.02 && !(e && e.state === 'gone')) return;
    const s = V.s, W = Math.ceil(V.Wd / 4), H = Math.ceil(V.Hd / 4), T = G.time;
    if (storm >= 0.02) {
      if (!fc) { fc = document.createElement('canvas'); fg = fc.getContext('2d'); } if (fc.width !== W || fc.height !== H) { fc.width = W; fc.height = H; }
      fg.globalCompositeOperation = 'source-over'; fg.clearRect(0, 0, W, H); const gr = fg.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, `rgba(196,210,228,${0.93 * storm})`); gr.addColorStop(1, `rgba(222,232,244,${0.9 * storm})`); fg.fillStyle = gr; fg.fillRect(0, 0, W, H);
      fg.globalCompositeOperation = 'destination-out'; const thick = thickOn ? 0.72 : 1;
      const hole = (x, y, r) => { const X = (x - V.cx) * s / 4, Y = (y - 26 - V.cy) * s / 4, Rr = r * s / 4 * thick, rg = fg.createRadialGradient(X, Y, Rr * 0.45, X, Y, Rr); rg.addColorStop(0, 'rgba(0,0,0,1)'); rg.addColorStop(1, 'rgba(0,0,0,0)'); fg.fillStyle = rg; fg.fillRect(X - Rr, Y - Rr, Rr * 2, Rr * 2); };
      const [a, b] = G.heroes; if (!a.down && !b.down && dist(a, b) < BACK + 20) hole((a.x + b.x) / 2, (a.y + b.y) / 2, 118); else for (const h of G.heroes) hole(h.x, h.y, h.down ? 50 : 72);
      if (e && !['prowl', 'stalk', 'howl', 'retreat', 'enter', 'flee', 'gone'].includes(e.state)) hole(e.x, e.y, 70); // a la vista cuando ataca o queda aturdido
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(fc, 0, 0, W * 4, H * 4); ctx.imageSmoothingEnabled = false;
      // copos que pasan de lado
      ctx.fillStyle = `rgba(255,255,255,${0.7 * storm})`; for (let i = 0; i < 90; i++) { const q = mulberry(i * 7 + 3), x = ((q() * V.Wd + T * (260 + q() * 200) * s / 3) % (V.Wd + 40)) - 20, y = ((q() * V.Hd + T * (60 + q() * 60) * s / 3) % (V.Hd + 20)) - 10, l = (3 + q() * 6) * s / 2;
        ctx.fillRect(Math.round(x), Math.round(y), Math.round(l), Math.max(1, Math.round(s / 2))); }
      ctx.restore();
    }
    // los ojos que brillan en la niebla, y el aviso del salto por encima de todo
    if (e && e.state !== 'gone' && e.state !== 'die' && storm > 0.15) { const ex = e.x + e.face * 62, ey = e.y - 82, k = e.state === 'stalk' ? 1 : 0.55, X = (ex - V.cx) * s, Y = (ey - V.cy) * s;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(X, Y, 0, X, Y, 16 * s * k); rg.addColorStop(0, `rgba(255,214,110,${0.9 * k})`); rg.addColorStop(1, 'rgba(255,200,80,0)'); ctx.fillStyle = rg; ctx.fillRect(X - 16 * s, Y - 16 * s, 32 * s, 32 * s);
      ctx.fillStyle = `rgba(255,246,200,${k})`; ctx.fillRect(Math.round(X - 3 * s), Math.round(Y), Math.round(2 * s), Math.round(s)); ctx.fillRect(Math.round(X + 2 * s), Math.round(Y), Math.round(2 * s), Math.round(s)); ctx.restore(); }
    for (const z of G.hazards || []) if (z.k === 'lline') { const p = clamp(z.t / (z.T || 0.9), 0, 1), n = 22; ctx.save(); ctx.setTransform(s, 0, 0, s, Math.round(-V.cx * s), Math.round(-V.cy * s)); ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = z.max === 2 ? `rgba(150,220,255,${0.4 + 0.5 * p})` : `rgba(255,${Math.round(200 - 110 * p)},80,${0.4 + 0.5 * p})`;
      for (let k = 0; k <= n; k++) { if ((k + Math.floor(T * 14)) % 3 === 0) continue; ctx.fillRect(Math.round(lerp(z.x, z.vx, k / n)) - 1, Math.round(lerp(z.y, z.vy, k / n)) - 1, 2, 2); }
      if (z.max === 1) { ctx.strokeStyle = `rgba(255,150,90,${0.5 + 0.4 * p})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(z.vx, z.vy, 20 + 10 * (1 - p), 8 + 4 * (1 - p), 0, 0, TAU); ctx.stroke(); }
      ctx.restore(); }
  }
  // los carámbanos que caen (ordenados por profundidad)
  function depthItems() {
    if (!active() || !G.hazards) return []; const S = GranLobo.ice(), out = [];
    for (const z of G.hazards) if (z.k === 'lice' && z.t > z.T - 0.35 && z.t < z.T + 0.45) { const fallP = clamp((z.t - (z.T - 0.35)) / 0.35, 0, 1), h = (1 - fallP) * 150, a = z.t > z.T ? Math.max(0, 1 - (z.t - z.T) / 0.45) : 1;
      out.push({ y: z.y, draw: img => img(S, z.x, z.y - h + (z.t > z.T ? 4 : 0), 6, 30, a) }); }
    return out;
  }
  // en cada aparato: la cueva (si ya entraron), escarcha del aliento, carámbanos que estallan, Gleipnir que lo ata
  const seen = new WeakMap();
  function cosmetic() {
    if (!active()) return; const R = G.room, e = boss(), P = k => Math.random() < k * FX.budget;
    if ((G.hazards || []).some(z => z.k === 'lcave') || (e && e.dir && e.dir[0])) toCave(R);
    for (const z of G.hazards || []) { if (z.k === 'lice') { const was = seen.get(z); seen.set(z, !!z.boom); if (z.boom && !was) { FX.cburst(z.x, z.y, 6, 14, ['#ffffff', '#cfefff', '#8fd0ff'], 110, { add: true, g: 200, floor: true }); FX.cadd({ k: 'ring', x: z.x, y: z.y, r0: 3, r1: 22, w: 2, col: 'rgba(200,240,255,A)', life: 0.3 }); } } }
    if (!e) return;
    const was = seen.get(e); seen.set(e, e.state);
    if (e.state === 'die' && e.t < 2.2) { if (P(0.8)) { const a = rnd() * TAU, r = rr(20, 60); FX.cpart({ sh: 'star', x: e.x + Math.cos(a) * r, y: e.y, z: 30 + Math.sin(a) * 26, vx: -Math.sin(a) * 40, vy: 0, vz: Math.cos(a) * 30, g: 0, col: '#ffe8a0', add: true, life: 0.5, floor: false, ph: rnd() * 9 }); }
      if (was !== 'die') for (let k = 0; k < 3; k++) FX.cadd({ k: 'ring', x: e.x, y: e.y - 20 - k * 16, r0: 70, r1: 10, w: 2, col: 'rgba(255,230,150,A)', life: 0.9 + k * 0.2 }); }
    if (e.state === 'stun' && P(0.5)) FX.cpart({ sh: 'star', x: e.x + e.face * 50 + Math.cos(G.time * 6) * 14, y: e.y, z: 60 + Math.sin(G.time * 6) * 4, vx: 0, vy: 0, vz: 0, g: 0, col: '#fff0a0', add: true, life: 0.25, floor: false, ph: rnd() * 9 });
    if (e.phase === 2 && e.alpha > 0.5 && e.state !== 'die' && P(0.35)) FX.cpart({ sh: 'puff', x: e.x + e.face * 76, y: e.y, z: 70, vx: e.face * 18, vy: 0, vz: rr(-4, 6), g: 0, life: 0.7, col: '#dff4ff', size: 2, floor: false, drag: 1, r: 2, r1: 6, al: 0.45 });
    if ((e.state === 'run' || e.anim === 'run') && e.alpha > 0.5 && P(0.6)) FX.cpart({ sh: 'puff', x: e.x - e.face * 30, y: e.y, z: 2, vx: -e.face * rr(10, 30), vy: 0, vz: rr(10, 25), g: 40, life: 0.5, col: '#eef4ff', size: 2, floor: true, drag: 1, r: 2, r1: 6, al: 0.5 });
  }
  function lights(L) {
    if (!active()) return; const e = boss(); if (!e || e.alpha < 0.3 || e.state === 'gone') return;
    L(e.x + e.face * 62, e.y - 80, e.state === 'stalk' ? 90 : 50, [255, 200, 90], e.phase === 2 ? 0.8 : 0.5);
    for (const z of G.hazards || []) if (z.k === 'lice' && !z.boom && z.t > 0) L(z.x, z.y - 10, 50, [160, 220, 255], 0.5 * clamp(z.t / z.T, 0, 1));
  }
  Game.startLobo = start;
  const dbg = { toCave: () => { const e = boss(); if (e) enterCave(e); }, parry: () => { const e = boss(); if (e) parry(e, G.heroes[0]); } };
  return { start, step, update, drawLow, drawFog, depthItems, cosmetic, lights, boss, dbg };
})();
