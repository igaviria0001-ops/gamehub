/* =========================================================================
   EL AMARU — jefe de los Andes (piso 4).
   La sala es una quebrada: la terraza del fondo y la de adelante, y entre
   las dos el vacío con un mar de nubes abajo. Tres puentes de soga (como el
   Q'eswachaka, que los quechuas vuelven a tejer cada año) la cruzan.
   El Amaru, la serpiente de dos cabezas, sube de las nubes: la cabeza de
   fuego y la de hielo. Cada una tiene su vida; la barra es la suma.
   · Mordida: la cabeza se echa atrás (una línea marca el suelo) y se lanza
     sobre la orilla; al fallar queda tendida un momento: ahí van los críticos.
   · Aliento: sube al medio de la quebrada y escupe un chorro en abanico
     (aviso en el suelo). El fuego quema; el hielo congela (rodar rompe el hielo).
   · Brasas (fuego) y carámbanos (hielo): con aviso redondo en el suelo.
   · Corta un puente: el fuego corre por la soga o la escarcha la cubre, desde
     el medio hacia las orillas; quien siga encima cae al abismo (un cóndor lo
     devuelve, con un buen golpe). Nunca corta el último puente.
   · PAREJA junto a la estaca de un puente cortado: uno SOSTIENE LA SOGA y el
     puente vuelve a estar arriba mientras el otro cruza. Si la suelta con
     alguien encima, ese alguien cae. La máquina sabe hacerlo.
   · Furioso (mitad de la vida o una cabeza muerta): ataques más seguidos y la
     orilla entera arde o se viene una avalancha: hay que cruzar a la otra.
     La cabeza que queda sola escupe fuego y hielo.
   En línea las cabezas son criaturas más (dir = [cabeza, altura]); los
   puentes, avisos, chorros y orillas viajan como peligros (k = 'brg', 'abr'…).
   ========================================================================= */
const AmaruJefe = (() => {
  const G = Game.G, HEAD_HP = 2150, BW = 13, UP = 0, WARN = 1, CUT = 2, WEAVE = 3, BREATH = 1.2, HA = 0.23;
  const Z = () => G.room && G.room.gorge;
  const midY = () => (Z().y0 + Z().y1) / 2;
  const heads = () => G.foes.filter(e => e.kind === 'ahead');
  const bodyOf = () => G.foes.find(e => e.kind === 'amaru');
  const brs = () => (G.hazards || []).filter(z => z.k === 'brg').sort((a, b) => a.x - b.x);
  const elOf = e => ((e.dir ? e.dir[0] : e.hi) ? 'ice' : 'fire');
  const isUp = z => z.max === UP || z.max === WARN || (z.max === CUT && !!z.vy) || (z.max === WEAVE && z.t >= z.T);
  const safeUp = z => z.max === UP || (z.max === CUT && !!z.vy) || (z.max === WEAVE && z.t >= z.T);
  const sideOf = p => { const g = Z(); return p.y <= g.y0 + 1 ? 0 : p.y >= g.y1 - 1 ? 1 : 2; }; // en el filo mismo cuenta como orilla
  const sideP = p => { const s = sideOf(p); return s === 2 ? (p.y < midY() ? 0 : 1) : s; };
  const onBridge = (h, z) => Math.abs(h.x - z.x) < BW + 3 && h.y > Z().y0 - 1 && h.y < Z().y1 + 1;
  const holdSpot = (z, end) => ({ x: z.x + 31, y: end === 0 ? Z().y0 - 9 : Z().y1 + 12 });
  const postTop = (z, end, s) => ({ x: z.x + s * 19, y: end === 0 ? Z().y0 - 16 : Z().y1 - 5 });
  const live = () => G.heroes.filter(h => !h.down && !h.fall);
  const active = () => !!(G.room && G.room.gorge);
  const angD = (a, b) => { let d = a - b; while (d > PI) d -= TAU; while (d < -PI) d += TAU; return d; };
  const norm = (x, y) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
  Game.BOSS_TITLE.amaru = 'EL AMARU · SERPIENTE DE DOS CABEZAS';

  function start() {
    const R = G.room, g = Z(); G.hazards = [];
    g.br.forEach((x, i) => G.hazards.push({ k: 'brg', i, x, y: midY(), r: 0, max: UP, vx: 0, vy: 0, t: 0, T: 0 }));
    const body = { kind: 'amaru', boss: true, inert: true, title: Game.BOSS_TITLE.amaru, x: R.RW / 2, y: midY(), face: 1, anim: 'idle', at: 0, t: 0, hp: 1, max: 1, state: 'enter', phase: 1, hurt: 0, last: [-9, -9], alpha: 1, r: 1, st: {}, cd: 3.4, cutT: 11, evacT: 5, turn: 0, evN: 0 };
    G.foes.push(body); G.boss = body;
    ['fire', 'ice'].forEach((el, i) => { const max = Math.round(HEAD_HP * Game.hpMul() / 2.05), x = i ? 452 : 220;
      G.foes.push({ kind: 'ahead', boss: true, el, hi: i, x, y: g.y1 - 7, z: -70, face: i ? -1 : 1, anim: 'idle', at: rr(0, 2), t: -0.5 * i, hp: max, max, state: 'enter', hurt: 0, last: [-9, -9], alpha: 1, r: 17, st: {}, dir: [i, -70], side: 1, hx: x, elNow: el }); });
    syncBody(body);
    G.banner = { s: 'EL AMARU', t: 0, life: 2.6 }; G.shake = 9;
  }
  function syncBody(b) { const hs = heads(); b.max = hs.reduce((s, h) => s + h.max, 0); b.hp = Math.max(0, hs.reduce((s, h) => s + (h.inert ? 0 : Math.max(0, h.hp)), 0)); }
  const set = (e, st) => { e.state = st; e.t = 0; };
  const nearest = e => live().reduce((a, c) => (!a || Math.hypot(c.x - e.x, (c.y - e.y) * 1.4) < Math.hypot(a.x - e.x, (a.y - e.y) * 1.4) ? c : a), null);
  // dónde flota una cabeza: sobre el vacío, pegada a la orilla que mira; las dos no se amontonan
  function hoverX(e, x) { const o = heads().find(h => h !== e && !h.inert), RW = G.room.RW; let v = clamp(x + (e.hi ? 34 : -34), 70, RW - 70);
    if (o && Math.abs(v - o.hx) < 96) v = clamp(o.hx + (v < o.hx ? -96 : 96), 70, RW - 70); if (o && Math.abs(v - o.hx) < 96) v = clamp(o.hx + (v < o.hx ? 96 : -96), 70, RW - 70); return v; }
  function glide(e, x, y, z, T, next) { set(e, 'move'); e.sx = e.x; e.sy = e.y; e.sz = e.z; e.mx = x; e.my = y; e.mz = z; e.mT = T; e.next = next || null; }

  /* ---------- cada cabeza ---------- */
  function step(e, sim, real) {
    e.t += sim; e.at += sim; if (e.hurt > 0) e.hurt -= real;
    if (e.kind === 'amaru') return bodyStep(e, sim);
    const b = bodyOf(), rage = b && b.phase === 2, g = Z(); if (!g) return;
    const hovY = () => (e.side ? g.y1 - 7 : g.y0 + 7);
    if (e.state === 'enter') { const p = clamp(e.t / 1.6, 0, 1); e.z = lerp(-70, 44, ease.out(p)); e.anim = p > 0.7 && p < 1 ? 'open' : 'idle'; if (e.t > 2) set(e, 'idle'); }
    else if (e.state === 'idle') { e.x = lerp(e.x, e.hx + Math.sin(e.at * 0.9 + e.hi * 2) * 9, sim * 3); e.y = lerp(e.y, hovY(), sim * 4); e.z = lerp(e.z, 44 + Math.sin(e.at * 2.1 + e.hi) * 4, sim * 4); e.anim = 'idle';
      const t = nearest(e); if (t && Math.abs(t.x - e.x) > 10) e.face = Math.sign(t.x - e.x); }
    else if (e.state === 'move') { const p = clamp(e.t / e.mT, 0, 1), k = ease.io(p); e.x = lerp(e.sx, e.mx, k); e.y = lerp(e.sy, e.my, k); e.z = lerp(e.sz, e.mz, k) + Math.sin(p * PI) * 10; e.anim = 'idle';
      if (Math.abs(e.mx - e.sx) > 6) e.face = Math.sign(e.mx - e.sx); if (p >= 1) { const n = e.next; e.next = null; if (n) n(); else set(e, 'idle'); } }
    else if (e.state === 'wind') { const p = clamp(e.t / e.wT, 0, 1); e.anim = 'open'; e.z = 44 + 20 * ease.out(p); e.x = e.sx - (e.tx - e.sx) * 0.1 * p; e.face = Math.sign(e.tx - e.x) || e.face;
      if (p >= 1) { set(e, 'atk'); e.sx = e.x; e.sy = e.y; e.sz = e.z; G.shake = Math.max(G.shake, 2); } }
    else if (e.state === 'atk') { const p = clamp(e.t / 0.2, 0, 1); e.x = lerp(e.sx, e.tx, ease.in(p)); e.y = lerp(e.sy, e.ty, ease.in(p)); e.z = lerp(e.sz, 7, ease.in(p)); e.anim = 'open';
      if (p >= 1) { set(e, 'stun'); e.stunT = rage ? 0.95 : 1.35; G.shake = Math.max(G.shake, 6); FX.play('slam', { x: e.x, y: e.y, r: 34 });
        for (const h of live()) if (Math.hypot(h.x - e.x, (h.y - e.y) * 1.6) < 28) { const hit = Game.hurtHero(h, rage ? 0.27 : 0.22, { x: e.x, y: e.y - 2 }); if (hit && e.elNow === 'ice') freeze(h, 0.8); }
        if (e.elNow === 'fire') G.hazards.push({ k: 'apatch', x: e.x, y: e.y, r: 20, max: 1, t: 0, T: 2.6, vx: 0, vy: 0 }); } }
    else if (e.state === 'stun') { e.anim = 'idle'; e.z = Math.max(5, e.z - sim * 40); if (e.t >= (e.stunT || 1.2)) { set(e, 'back'); e.sx = e.x; e.sy = e.y; e.sz = e.z; } }
    else if (e.state === 'back') { const p = clamp(e.t / 0.6, 0, 1); e.x = lerp(e.sx, e.hx, ease.io(p)); e.y = lerp(e.sy, hovY(), ease.io(p)); e.z = lerp(e.sz, 44, ease.io(p)); e.anim = 'idle'; if (p >= 1) set(e, 'idle'); }
    else if (e.state === 'breathW') { const p = clamp(e.t / e.wT, 0, 1); e.anim = p > 0.45 ? 'open' : 'idle'; e.z = lerp(e.sz, 62, ease.out(p)); if (p >= 1) set(e, 'breath'); }
    else if (e.state === 'breath') { e.anim = 'open'; e.z = 62 + Math.sin(e.t * 30) * 1; if (e.t > BREATH) set(e, 'idle'); }
    else if (e.state === 'spitW') { const p = clamp(e.t / 0.6, 0, 1); e.anim = p > 0.5 ? 'open' : 'idle'; e.z = 44 + 12 * Math.sin(p * PI); if (p >= 1) { spit(e, rage); set(e, 'spit'); } }
    else if (e.state === 'spit') { e.anim = e.t < 0.3 ? 'open' : 'idle'; if (e.t > 0.5) set(e, 'idle'); }
    else if (e.state === 'cutW') { e.anim = 'open'; e.z = lerp(e.z, 54, sim * 4); const z = brs().find(q => q.i === e.cutI); if (z) e.face = Math.sign(z.x - e.x) || e.face; if (!z || z.max !== WARN) set(e, 'idle'); }
    else if (e.state === 'evacW') { e.anim = 'open'; e.z = lerp(e.z, 78, sim * 3); const ev = (G.hazards || []).find(z => z.k === 'aevac'); e.y = lerp(e.y, midY(), sim * 3); if (!ev) set(e, 'idle'); }
    else if (e.state === 'rec') { e.anim = 'idle'; e.z = lerp(e.z, 30, sim * 4); if (e.t > 0.55) { set(e, 'back'); e.sx = e.x; e.sy = e.y; e.sz = e.z; } } // golpe fuerte que interrumpe la mordida
    else if (e.state === 'dead') { e.anim = 'dead'; e.z -= sim * (e.t < 0.6 ? 10 : 46); e.y = lerp(e.y, midY(), sim); if (e.z < -90) e.z = -90; }
    else if (e.state !== 'dead' && e.t > 0.6) { set(e, 'back'); e.sx = e.x; e.sy = e.y; e.sz = e.z; } // cualquier otro estado (de otro módulo): vuelve a su sitio
    e.dir = [e.hi, Math.round(e.z)];
    if (e.mark > 0) e.mark -= sim;
  }
  // los ataques: cada uno arranca con la cabeza llegando a su sitio
  function begin(e, act) {
    const b = bodyOf(), rage = b.phase === 2, g = Z(), tg = nearest(e); if (!tg) return;
    const ts = sideP(tg), RW = G.room.RW, other = heads().find(h => h !== e && !h.inert);
    if (!other && act !== 'bite') e.elNow = rnd() < 0.5 ? 'fire' : 'ice'; else if (other) e.elNow = e.el; // sola: fuego y hielo
    if (act === 'bite') { e.side = ts; e.hx = hoverX(e, tg.x); glide(e, e.hx, ts ? g.y1 - 7 : g.y0 + 7, 44, 0.55, () => {
        const t = live().includes(tg) ? tg : nearest(e); if (!t) return set(e, 'idle');
        const dx = t.x - e.x, dy = t.y - e.y, l = Math.hypot(dx, dy), reach = 150, s = sideP(t);
        let tx = l > reach ? e.x + dx / l * reach : t.x, ty = l > reach ? e.y + dy / l * reach : t.y; ty = s ? Math.max(ty, g.y1 + 10) : Math.min(ty, g.y0 - 10);
        ty = clamp(ty, G.room.bounds[2] + 4, G.room.bounds[3] - 2); tx = clamp(tx, G.room.bounds[0], G.room.bounds[1]);
        set(e, 'wind'); e.wT = rage ? 0.62 : 0.85; e.sx = e.x; e.tx = tx; e.ty = ty;
        G.hazards.push({ k: 'alunge', x: e.x, y: e.y, vx: Math.round(tx), vy: Math.round(ty), t: 0, T: e.wT, r: 0, max: 0, by: e }); }); }
    else if (act === 'breath') { e.side = ts; const x = clamp(tg.x + (tg.x < RW / 2 ? 70 : -70) * (rnd() < 0.5 ? 1 : -1), 80, RW - 80); e.hx = hoverX(e, x);
      glide(e, e.hx, midY() + (ts ? 8 : -8), 50, 0.6, () => { const t = live().includes(tg) ? tg : nearest(e); if (!t) return set(e, 'idle');
        set(e, 'breathW'); e.wT = rage ? 0.75 : 0.95; e.sz = e.z; e.face = Math.sign(t.x - e.x) || e.face;
        const ox = e.x + e.face * 20, oy = e.y, a0 = Math.atan2(t.y - oy, t.x - ox);
        G.hazards.push({ k: 'abr', x: Math.round(ox), y: Math.round(oy), vx: Math.round(a0 * 1000), vy: rage ? 215 : 195, r: Math.round(e.z), max: e.elNow === 'ice' ? 2 : 1, t: 0, T: e.wT, a0, sw: (rnd() < 0.5 ? -1 : 1) * 0.32, by: e, hit: new Map() }); }); }
    else { e.side = ts; e.hx = hoverX(e, tg.x); glide(e, e.hx, ts ? g.y1 - 7 : g.y0 + 7, 44, 0.5, () => set(e, 'spitW')); }
  }
  // brasas (fuego: tres bolas que dejan fuego en el suelo) o carámbanos (hielo: filas que brotan hacia cada héroe)
  function spit(e, rage) {
    const g = Z(), hs = live(); if (!hs.length) return;
    if (e.elNow === 'fire') { const tg = hs.map(h => ({ x: h.x + rr(-10, 10), y: h.y + rr(-5, 5) })); while (tg.length < (rage ? 4 : 3)) { const s = rnd() < 0.5 ? 0 : 1; tg.push({ x: rr(60, G.room.RW - 60), y: s ? rr(g.y1 + 14, G.room.bounds[3] - 8) : rr(G.room.bounds[2] + 6, g.y0 - 10) }); }
      tg.forEach((p, i) => G.hazards.push({ k: 'aball', x: e.x + e.face * 22, y: e.y, vx: Math.round(p.x), vy: Math.round(p.y), t: -0.12 * i, T: 0.8, r: 0, max: Math.round(e.z) })); }
    else for (const h of hs) { const s = sideP(h), x0 = clamp(e.x, h.x - 90, h.x + 90), y0 = s ? g.y1 + 8 : g.y0 - 8, n = rage ? 5 : 4;
      for (let k = 0; k < n; k++) { const u = (k + 1) / n; G.hazards.push({ k: 'aspk', x: Math.round(lerp(x0, h.x, u) + rr(-3, 3)), y: Math.round(lerp(y0, h.y, u) + rr(-3, 3)), r: 13, max: 2, t: -0.13 * k, T: 0.72, vx: 0, vy: 0, boom: false }); } }
  }
  function freeze(h, T) { if (h.down || h.fall) return; if (!(h.frozen > 0)) FX.text(h.x, h.y - 70, '¡CONGELADO! · RUEDA', '#c8eeff'); h.frozen = Math.max(h.frozen || 0, T); G.shake = Math.max(G.shake, 3); }
  function tick(h, amt, from) { const inv = h.inv; h.inv = 0; const r = Game.hurtHero(h, amt, from); h.inv = Math.min(h.inv, Math.max(inv, 0.1)); h.hurt = Math.min(h.hurt, 0.12); return r; }

  /* ---------- el cuerpo: decide quién ataca y cuándo ---------- */
  function bodyStep(b, sim) {
    if (b.state === 'enter') { if (b.t > 2) { b.state = 'idle'; b.t = 0; } return; }
    syncBody(b);
    if (b.state === 'die') { if (b.t > 2.6 && !b.rewarded) { b.rewarded = true; reward(b); } return; }
    const alive = heads().filter(h => !h.inert);
    if (!alive.length) return die(b);
    if (b.phase === 1 && (b.hp <= b.max * 0.5 || alive.length < 2)) { b.phase = 2; b.cd = 1.4; b.evacT = 3.5; b.cutT = Math.min(b.cutT, 6);
      G.banner = { s: alive.length < 2 ? '¡LA CABEZA QUE QUEDA ESCUPE FUEGO Y HIELO!' : '¡EL AMARU SE ENFURECE!', t: 0, life: 2.4 }; G.shake = 10;
      for (const h of alive) FX.play('nova', { x: h.x, y: h.y, r: 70 }); }
    const rage = b.phase === 2, heroes = live(); if (!heroes.length) return;
    const ev = G.hazards.find(z => z.k === 'aevac'), busyCut = G.hazards.some(z => z.k === 'brg' && z.max === WARN);
    if (rage && !ev && !busyCut) { b.evacT -= sim; if (b.evacT <= 0) { evac(b, alive); b.evacT = rr(16, 19); } }
    if (!ev && !busyCut) { b.cutT -= sim; if (b.cutT <= 0) b.cutT = cut(b, alive) ? (rage ? rr(8, 10) : rr(13, 16)) : 2.5; }
    b.cd -= sim * (ev ? 0.35 : 1);
    if (b.cd <= 0) { const free = alive.filter(h => h.state === 'idle');
      if (free.length) { const n = rage && free.length > 1 && rnd() < 0.35 ? 2 : 1;
        for (let k = 0; k < n; k++) { const hd = free[(b.turn + k) % free.length], r = rnd(); begin(hd, r < 0.42 ? 'bite' : r < 0.76 ? 'breath' : 'spit'); }
        b.turn++; b.cd = rage ? rr(1.5, 2.1) : rr(2.3, 3.0); } else b.cd = 0.3; }
    // las que esperan se acomodan del lado de los héroes
    for (const hd of alive) if (hd.state === 'idle' && hd.t > 0.8) { const t = nearest(hd); if (!t) continue; const s = sideP(t);
      if (s !== hd.side) { hd.side = s; hd.hx = hoverX(hd, t.x); glide(hd, hd.hx, s ? Z().y1 - 7 : Z().y0 + 7, 44, 0.8); } else hd.hx = lerp(hd.hx, hoverX(hd, t.x), sim * 0.7); }
  }
  // cortar un puente: nunca el último que queda arriba
  function cut(b, alive) {
    const B = brs(), ups = B.filter(z => z.max === UP); if (ups.length < 2) return false;
    const on = ups.filter(z => G.heroes.some(h => !h.down && onBridge(h, z))), c = live()[0] || G.heroes[0];
    const z = on.length ? pick(on) : ups.reduce((a, q) => (Math.abs(q.x - c.x) < Math.abs(a.x - c.x) ? q : a));
    const free = alive.filter(h => h.state === 'idle'); if (!free.length) return false;
    const hd = free.reduce((a, h) => (Math.abs(h.x - z.x) < Math.abs(a.x - z.x) ? h : a)), sx = z.x + (hd.x < z.x ? -48 : 48);
    glide(hd, clamp(sx, 60, G.room.RW - 60), midY(), 54, 0.6, () => { if (z.max !== UP) return set(hd, 'idle');
      set(hd, 'cutW'); hd.cutI = z.i; z.max = WARN; z.t = 0; z.T = b.phase === 2 ? 1.45 : 1.75; z.vx = hd.elNow === 'ice' ? 2 : 1;
      G.banner = { s: hd.elNow === 'ice' ? '¡LA ESCARCHA ROMPE EL PUENTE!' : '¡EL FUEGO CORRE POR LA SOGA!', t: 0, life: 1.6 }; });
    return true;
  }
  // furioso: una orilla entera arde o se cubre de avalancha
  function evac(b, alive) {
    const g = Z(), n = [0, 0]; for (const h of live()) n[sideP(h)]++;
    const s = n[0] > n[1] ? 0 : 1, el = b.evN++ % 2 ? 2 : 1, R = G.room;
    G.hazards.push({ k: 'aevac', x: R.RW / 2, y: s ? (g.y1 + R.bounds[3]) / 2 : (R.bounds[2] + g.y0) / 2, vx: 0, vy: s, max: el, t: 0, T: 4, r: 3.6, tick: 0 });
    G.banner = { s: (el === 1 ? '¡LA ORILLA VA A ARDER!' : '¡AVALANCHA!') + ' · CRUZA AL OTRO LADO', t: 0, life: 3 };
    const hd = alive.find(h => h.state === 'idle') || alive[0]; if (hd) { glide(hd, clamp(R.RW / 2 + (hd.hi ? 90 : -90), 80, R.RW - 80), midY(), 70, 0.7, () => set(hd, 'evacW')); hd.elNow = el === 1 ? 'fire' : 'ice'; }
  }
  function die(b) {
    const last = heads().filter(h => h.state === 'dead').sort((a, c) => a.t - c.t)[0] || b; b.x = last.x; b.y = last.y; b.state = 'die'; b.t = 0; G.slow = 1.2; G.flash = 0.4; G.shake = 14;
    G.banner = { s: '¡EL AMARU CAE AL MAR DE NUBES!', t: 0, life: 2.8 }; G.hazards = G.hazards.filter(z => z.k === 'brg');
    for (const h of G.heroes) if (h.rope) release(h);
  }
  function reward(b) {
    const R = G.room, g = Z(); G.parts += 9; G.gold += 120; G.boss = null;
    for (let i = 0; i < 16; i++) G.loot.push({ x: R.RW / 2 + rr(-80, 80), y: g.y1 + 30 + rr(0, 40), t: 0, kind: i < 7 ? 'part' : 'gold', vz: rr(80, 160), z: 10 });
    if (typeof Equipo !== 'undefined') Equipo.bossDrop('amaru');
    G.foes = G.foes.filter(e => e.kind !== 'amaru' && e.kind !== 'ahead');
    for (const z of brs()) if (z.max === CUT || z.max === WARN) { z.max = WEAVE; z.t = 0; z.T = 1.6; z.vy = 0; }
    FX.text(R.RW / 2, g.y0 - 30, 'LOS PUENTES SE VUELVEN A TEJER', '#ffe0a0', true);
    Game.roomCleared();
  }
  // una cabeza muerta: cae a las nubes
  const prevHit = Game.onBossHit;
  Game.onBossHit = e => {
    if (e.kind !== 'ahead') return prevHit && prevHit(e);
    if (e.inert) return; e.inert = true; set(e, 'dead'); e.hp = 0; G.shake = 12; G.slow = 0.6; G.hitStop = 0.14;
    FX.play('headcut', { x: e.x, y: e.y, z: (e.z || 0) + 20 });
    const other = heads().find(h => h !== e && !h.inert); FX.text(e.x, e.y - 90, other ? '¡UNA CABEZA MENOS!' : '¡LA ÚLTIMA!', e.el === 'fire' ? '#ffc890' : '#c8eeff', true); Game.addLazo(12);
    const g = Z(), s = sideP(nearest(e) || { y: g.y1 + 20 }); for (let i = 0; i < 4; i++) G.loot.push({ x: clamp(e.x + rr(-16, 16), 60, G.room.RW - 60), y: s ? g.y1 + 18 + rr(0, 10) : g.y0 - 14 - rr(0, 8), t: 0, kind: i ? 'gold' : 'part', vz: rr(80, 150), z: 12 });
  };

  /* ---------- sostener la soga ---------- */
  function grab(h, z, end) { if (h.rope) release(h); z.vy = (h.id + 1) + 10 * end; h.rope = { i: z.i, end, t: 0, mv: 0 }; h.anim = 'idle'; h.at = 0; h.combo = 0; h.hit = true; FX.text(h.x, h.y - 70, '¡SOSTENGO LA SOGA!', '#ffe0a0'); }
  function release(h) { const z = h.rope && brs().find(q => q.i === h.rope.i); h.rope = null; if (!z) return; z.vy = 0; if (z.max === CUT) drop(z); }
  function drop(z) { for (const h of G.heroes) if (!h.down && !h.fall && h.z < 8 && onBridge(h, z)) fall(h); }
  function fall(h) { if (h.rope) release(h); h.fall = 0.001; h.inv = 9; h.vx = h.vy = 0; h.frozen = 0; FX.text(h.x, h.y - 60, '¡AL ABISMO!', '#ffd0a0', true); G.shake = Math.max(G.shake, 4); }
  function land(h) {
    const g = Z(), o = G.heroes[1 - h.id], s = o && !o.down && !o.fall ? sideP(o) : (h.y < midY() ? 0 : 1);
    h.fall = 0; h.z = 0; h.y = s ? g.y1 + 16 : g.y0 - 14; h.x = clamp(h.x, G.room.bounds[0] + 10, G.room.bounds[1] - 10); h.inv = 0;
    Game.hurtHero(h, 0.16, { x: h.x, y: h.y - 30 }); h.inv = Math.max(h.inv, 1.2);
    FX.play('land', { x: h.x, y: h.y }); FX.text(h.x, h.y - 74, 'UN CÓNDOR TE DEVUELVE', '#e8ecf4');
  }
  const prevPar = Game.parejaHook;
  Game.parejaHook = h => {
    if (active() && G.hazards && !h.fall) {
      if (h.rope) { release(h); return true; }
      const z = brs().find(q => q.max === CUT && !q.vy && (dist(h, holdSpot(q, 0)) < 26 || dist(h, holdSpot(q, 1)) < 26));
      if (z) { grab(h, z, dist(h, holdSpot(z, 0)) < dist(h, holdSpot(z, 1)) ? 0 : 1); return true; } }
    return prevPar ? prevPar(h) : false;
  };

  /* ---------- la máquina conoce la pelea ---------- */
  function crossTo(h, want, gx) {
    const g = Z(), s = sideOf(h);
    if (s === 2) { const z = brs().find(q => Math.abs(h.x - q.x) < BW + 4), tx = z ? z.x : h.x; return [clamp((tx - h.x) * 0.15, -0.5, 0.5), want === 0 ? -1 : 1]; }
    const ups = brs().filter(safeUp); if (!ups.length) return null;
    const z = ups.reduce((a, c) => (Math.abs(h.x - c.x) + Math.abs(gx - c.x) < Math.abs(h.x - a.x) + Math.abs(gx - a.x) ? c : a)), ey = s === 0 ? g.y0 - 7 : g.y1 + 7;
    if (Math.abs(h.x - z.x) > 4) return norm(z.x - h.x, ey - h.y);
    return [(z.x - h.x) * 0.2, want === 0 ? -1 : 1];
  }
  function escape(h) {
    for (const z of G.hazards || []) {
      if (z.k === 'abr' && z.t < z.T + BREATH) { const a = z.vx / 1000, ha = HA + 0.14, dx = h.x - z.x, dy = h.y - z.y, d = Math.hypot(dx, dy);
        if (d < z.vy + 12) { const da = angD(Math.atan2(dy, dx), a); if (Math.abs(da) < ha) { const pa = a + (da >= 0 ? 1 : -1) * PI / 2; return [Math.cos(pa), Math.sin(pa)]; } } }
      else if ((z.k === 'aspk' && z.t < z.T) || z.k === 'apatch') { const dx = h.x - z.x, dy = (h.y - z.y) * 1.5, d = Math.hypot(dx, dy); if (d < z.r + 10) return norm(dx || 1, dy); }
      else if (z.k === 'aball' && z.t > 0) { const dx = h.x - z.vx, dy = (h.y - z.vy) * 1.5, d = Math.hypot(dx, dy); if (d < 30) return norm(dx || 1, dy); }
      else if (z.k === 'alunge') { const dx = h.x - z.vx, dy = (h.y - z.vy) * 1.5, d = Math.hypot(dx, dy); if (d < 34) { if (z.t > z.T - 0.22 && h.dashCd <= 0) Game.dodge(h, ...norm(dx || 1, dy)); return norm(dx || 1, dy); } }
    }
    return null;
  }
  function helpTarget(h, o) {
    if (G.ctrl[o.id] !== 'human' || o.down || o.fall || !(o.amPush > 0.22)) return null;
    // (el compañero puede estar a medio paso, metido un pelo en el vacío antes de que lo empuje el filo: se mira la orilla más cercana)
    if (brs().some(q => isUp(q) && onBridge(o, q)) || sideOf(h) === 2) return null; const so = sideP(o), sh = sideP(h);
    const z = brs().find(q => q.max === CUT && !q.vy && Math.abs(o.x - q.x) < 44 && Math.abs(o.y - (so ? Z().y1 : Z().y0)) < 34); if (!z) return null;
    return dist(h, holdSpot(z, sh)) < 300 ? { z, end: sh } : null;
  }
  const prevNav = Game.aiNav;
  Game.aiNav = (h, o, sim) => {
    if (!active() || !G.hazards) return prevNav ? prevNav(h, o, sim) : null; if (h.fall) return [0, 0];
    const g = Z(), sH = sideOf(h), B = brs();
    if (h.rope) { const z = B.find(q => q.i === h.rope.i); h.rope.t += sim; const so = sideOf(o);
      const crossed = o.down || o.fall || (so !== 2 && so !== h.rope.from && h.rope.t > 0.4), away = so !== 2 && z && Math.abs(o.x - z.x) > 90 && h.rope.t > 1.4;
      if (!z || crossed || away || h.rope.t > 8) release(h); else return [0, 0]; }
    const esc = escape(h); if (esc) return esc;
    if (sH === 2) { const z = B.find(q => onBridge(h, q)); if (z && z.max === WARN) return [clamp((z.x - h.x) * 0.1, -0.4, 0.4), h.y - g.y0 < g.y1 - h.y ? -1 : 1]; }
    const ev = G.hazards.find(z => z.k === 'aevac');
    let want = null;
    if (ev && sideOf(h) !== 1 - ev.vy) want = 1 - ev.vy; // la orilla en peligro (o el puente): a la otra
    else if (o.down && !o.fall) want = sideP(o);
    else if (!o.fall && o.amSide !== 2 && o.amSideT > 1.2 && !(ev && o.amSide === ev.vy)) want = o.amSide;
    const hp = helpTarget(h, o);
    if (hp && !(ev && sH === ev.vy && ev.t > ev.T)) { const s = holdSpot(hp.z, hp.end); if (dist(h, s) < 7) { grab(h, hp.z, hp.end); h.rope.from = sideOf(o); return [0, 0]; } return norm(s.x - h.x, s.y - h.y); }
    if (want != null && want !== sH) { const v = crossTo(h, want, want === sideP(o) ? o.x : h.x); if (v) return v; }
    if (!G.foes.some(e => !e.inert && e.state !== 'die' && e.state !== 'dead' && e.state !== 'enter') && !o.down) {
      if (sideP(o) === sH) { const tx = o.x + (h.id ? 26 : -26), ty = o.y + 6, d = Math.hypot(tx - h.x, ty - h.y); return d > 18 ? [(tx - h.x) / d, (ty - h.y) / d] : [0, 0]; }
      const v = crossTo(h, sideP(o), o.x); if (v) return v; }
    return null;
  };

  /* ---------- peligros, puentes, caídas ---------- */
  function update(sim) {
    if (!active() || !G.hazards) return; const g = Z(), R = G.room;
    for (const h of G.heroes) { const s = sideOf(h); if (s === h.amSide) h.amSideT = (h.amSideT || 0) + sim; else { h.amSide = s; h.amSideT = 0; }
      // la máquina ayuda si el jugador empuja hacia el vacío junto a un puente cortado
      const p = G.ctrl[h.id] === 'human' && Game.Input.p[h.id], so = sideOf(h);
      const nearCut = p && so !== 2 && brs().some(q => q.max === CUT && !q.vy && Math.abs(h.x - q.x) < 44 && Math.abs(h.y - (so ? g.y1 : g.y0)) < 34);
      h.amPush = nearCut && (so ? p.my < -0.35 : p.my > 0.35) ? (h.amPush || 0) + sim : Math.max(0, (h.amPush || 0) - sim * 2);
      // el que vuela (Pareja de la Bailarina) no aterriza en el vacío
      if (h.fly && !h.fly.am && h.fly.y1 > g.y0 - 2 && h.fly.y1 < g.y1 + 2 && !brs().some(q => isUp(q) && Math.abs(h.fly.x1 - q.x) < BW)) { h.fly.am = true; h.fly.y1 = h.fly.y1 < midY() ? g.y0 - 10 : g.y1 + 10; }
      if (h.fall > 0) { h.fall += sim / 0.75; h.z = -h.fall * 80; h.vx = h.vy = 0; if (h.fall >= 1) land(h); }
      else if (!h.down && !h.fly && h.z < 6 && h.y > g.y0 + 1 && h.y < g.y1 - 1 && !brs().some(q => isUp(q) && Math.abs(h.x - q.x) < BW + 3)) fall(h);
      if (h.rope) { const z = brs().find(q => q.i === h.rope.i);
        if (G.ctrl[h.id] !== 'ai') h.rope.t += sim;
        if (!z || z.max !== CUT || h.down || h.fall || h.dash > 0 || (h.rope.t > 0.15 && /^a\d|shoot|charge|brew|whirl|mark/.test(h.anim))) release(h);
        else { const s2 = holdSpot(z, h.rope.end); h.x = s2.x; h.y = s2.y; h.vx = h.vy = 0; h.face = -1; if (h.anim === 'run') h.anim = 'idle';
          if (p) { h.rope.mv = Math.hypot(p.mx, p.my) > 0.5 ? h.rope.mv + sim : 0; if (h.rope.mv > 0.3) release(h); } } } }
    for (const z of G.hazards) {
      if (z.k === 'brg') { z.t += sim;
        if (z.max === WARN && z.t >= z.T) { z.max = CUT; z.t = 0; drop(z); G.shake = Math.max(G.shake, 6); FX.text(z.x, g.y0 - 24, '¡SE CORTÓ EL PUENTE!', z.vx === 2 ? '#c8eeff' : '#ffb070', true); }
        if (z.max === WEAVE && z.t >= z.T) { z.max = UP; z.t = 0; z.vx = 0; } }
      else if (z.k === 'alunge') { z.t += sim; if (z.by && z.by.state !== 'wind') z.dead = true; else if (z.by) { z.x = z.by.x; z.y = z.by.y; } z.dead = z.dead || z.t > z.T + 0.05; }
      else if (z.k === 'abr') { z.t += sim; const e = z.by;
        if (e && (e.inert || (e.state !== 'breathW' && e.state !== 'breath'))) z.dead = true;
        if (e && !z.dead) { z.x = Math.round(e.x + e.face * 20); z.y = Math.round(e.y); z.r = Math.round(e.z); }
        if (z.t >= z.T && !z.dead) { const u = clamp((z.t - z.T) / BREATH, 0, 1), a = z.a0 + z.sw * Math.sin(u * PI - PI / 2); z.vx = Math.round(a * 1000);
          const ha = HA, L = z.vy * Math.min(1, (z.t - z.T) / 0.18);
          for (const h of live()) { const dx = h.x - z.x, dy = h.y - z.y, d = Math.hypot(dx, dy); if (d > L || Math.abs(angD(Math.atan2(dy, dx), a)) > ha + 8 / Math.max(20, d)) continue;
            const last = z.hit.get(h) || -9; if (z.t - last < (z.max === 1 ? 0.28 : 9)) continue; z.hit.set(h, z.t);
            if (z.max === 1) tick(h, 0.055, { x: z.x, y: z.y }); else { tick(h, 0.09, { x: z.x, y: z.y }); freeze(h, 1.15); } }
          if (z.max === 1 && Math.floor((z.t - z.T) / 0.3) !== Math.floor((z.t - z.T - sim) / 0.3)) { const px = z.x + Math.cos(a) * L * rr(0.6, 0.95), py = z.y + Math.sin(a) * L * rr(0.6, 0.95);
            if (py < g.y0 - 4 || py > g.y1 + 4) G.hazards.push({ k: 'apatch', x: Math.round(px), y: Math.round(py), r: 16, max: 1, t: 0, T: 2.4, vx: 0, vy: 0 }); } }
        if (z.t > z.T + BREATH + 0.1) z.dead = true; }
      else if (z.k === 'aball') { z.t += sim; if (z.t >= z.T) { z.dead = true; const onGorge = z.vy > g.y0 - 2 && z.vy < g.y1 + 2;
          if (!onGorge) G.hazards.push({ k: 'apatch', x: z.vx, y: z.vy, r: 22, max: 1, t: 0, T: 3.2, vx: 0, vy: 0 });
          for (const h of live()) if (Math.hypot(h.x - z.vx, (h.y - z.vy) * 1.6) < 20) Game.hurtHero(h, 0.14, { x: z.vx, y: z.vy - 4 }); } }
      else if (z.k === 'apatch') { z.t += sim; z.tick = (z.tick || 0) - sim; if (z.tick <= 0) { z.tick = 0.4; for (const h of live()) if (h.z < 4 && Math.hypot(h.x - z.x, (h.y - z.y) * 1.6) < z.r) tick(h, 0.045, { x: z.x, y: z.y }); } z.dead = z.t > z.T; }
      else if (z.k === 'aspk') { z.t += sim; if (z.t >= z.T && !z.boom) { z.boom = true; for (const h of live()) if (h.z < 8 && Math.hypot(h.x - z.x, (h.y - z.y) * 1.6) < z.r + 4) { if (Game.hurtHero(h, 0.15, { x: z.x, y: z.y + 4 })) freeze(h, 0.75); } }
        z.dead = z.t > z.T + 0.6; }
      else if (z.k === 'aevac') { z.t += sim; if (z.t >= z.T) { z.tick -= sim; if (z.tick <= 0) { z.tick = 0.35; for (const h of live()) if (sideOf(h) === z.vy) { tick(h, z.max === 1 ? 0.06 : 0.05, { x: h.x, y: h.y - 1 }); if (z.max === 2 && !(h.frozen > 0) && !h.iceHit) { h.iceHit = true; freeze(h, 0.7); } } } }
        if (z.t > z.T + z.r) { z.dead = true; for (const h of G.heroes) h.iceHit = false; } }
    }
    G.hazards = G.hazards.filter(z => !z.dead);
    // lo que no se pisa: la quebrada, menos los puentes que estén arriba
    const mask = brs().map(z => (isUp(z) ? 1 : 0)), key = mask.join('');
    if (R._gk !== key) { R._gk = key; R.solids = (R.solids || []).filter(s => !s.gorge).concat(Andes.gorgeSolids(mask)); }
  }

  /* ---------- dibujo ---------- */
  const pline = (g, x0, y0, x1, y1, c, every) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let i = 0; i <= n; i++) { if (every && i % every) continue; g.fillStyle = typeof c === 'function' ? c(i) : c; g.fillRect(Math.round(lerp(x0, x1, i / n)), Math.round(lerp(y0, y1, i / n)), 1, 1); } };
  const rope = i => ((i >> 1) & 1 ? '#c8a050' : '#8a6430');
  function anchorOf(e) { const face = e.face || 1; e._ax = e._ax == null ? e.x - face * 18 : lerp(e._ax, e.x - face * 18, 0.05); return { x: e._ax, y: Z().y1 - 10 }; }
  // el cuerpo que se enrosca allá abajo y el mar de nubes que se mueve despacio (capa del suelo, antes de los puentes)
  function drawGround(g) {
    if (!active()) return; const Zg = Z(), T = G.time, RW = G.room.RW, S = Amaru.init(), hs = heads().filter(e => (e.dir ? e.dir[1] : e.z) > -88);
    if (hs.length) { const a0 = anchorOf(hs[0]), a1 = hs[1] ? anchorOf(hs[1]) : { x: a0.x + (a0.x < RW / 2 ? 260 : -260), y: a0.y }, m = (a0.x + a1.x) / 2, sp = Math.max(220, Math.abs(a1.x - a0.x)) * Math.sign(a1.x - a0.x || 1) / 2;
      // los anillos del cuerpo asoman entre las nubes como jorobas (lo de abajo queda tapado por las nubes)
      const xa = m - sp, xb = m + sp, n = Math.max(10, Math.round(Math.abs(xb - xa) / 6)), ph = Math.sin(T * 0.6) * 0.5;
      for (let k = 0; k <= n; k++) { const t = k / n, x = lerp(xa, xb, t), hump = Math.sin(3 * PI * t + ph), y = Zg.y1 + 8 - 22 * Math.max(0, hump), al = clamp((Zg.y1 - 3 - y) / 8, 0, 1); if (al <= 0.03) continue;
        const el = t < 0.5 ? elOf(hs[0]) : hs[1] ? elOf(hs[1]) : elOf(hs[0]), sg = S.seg(el, k % 6 === 3 ? 1 : 0, true, xb > xa ? 1 : -1);
        g.globalAlpha = al * 0.9; g.drawImage(sg, Math.round(x - 10), Math.round(y - 9)); }
      g.globalAlpha = 1; }
    for (let i = 0; i < 14; i++) { const x = ((i * 71 + T * (3 + (i % 3))) % (RW + 120)) - 60, y = Zg.y1 - 3 + Math.sin(i * 1.7) * 3; g.fillStyle = 'rgba(226,234,246,0.5)'; g.beginPath(); g.ellipse(Math.round(x), Math.round(y), 30 + (i % 4) * 6, 5, 0, 0, TAU); g.fill();
      g.fillStyle = 'rgba(250,252,255,0.45)'; g.beginPath(); g.ellipse(Math.round(x - 6), Math.round(y - 3), 12 + (i % 3) * 4, 2, 0, 0, TAU); g.fill(); }
    const list = brs(), B = list.length ? list : Zg.br.map((x, i) => ({ k: 'brg', i, x, max: UP, vy: 0, vx: 0, t: 0, T: 0 }));
    B.forEach((z, k) => bridge(g, z, T, z.i != null ? z.i : k)); // (en línea los puentes llegan sin número: se cuentan de izquierda a derecha)
  }
  function bridge(g, z, T, I) {
    const Zg = Z(), x = z.x, y0 = Zg.y0 - 3, y1 = Zg.y1 + 3, L = y1 - y0, held = !!z.vy, st = z.max;
    if (st === CUT && !held) return hanging(g, z, T, I);
    const w = st === WEAVE ? clamp(z.t / (z.T || 1), 0, 1) : 1, p = st === WARN ? clamp(z.t / (z.T || 1), 0, 1) : 0, el = z.vx, sh = st === WARN && p > 0.55 ? (Math.floor(T * 28) % 2 ? 1 : -1) : 0, sagK = held ? 2 : 5, rail = held ? 4 : 9;
    const show = u => !(st === WEAVE && Math.min(u, 1 - u) * 2 > w), dmg = u => st === WARN && Math.abs(u - 0.5) * 2 < p, front = u => st === WARN && Math.abs(Math.abs(u - 0.5) * 2 - p) < 0.06;
    const sag = u => Math.round(Math.sin(u * PI) * sagK), bx = x + sh;
    // el piso: palitos tejidos (de largo y color desparejo), con rendijas por donde se ve el vacío
    for (let yy = y0; yy <= y1; yy += 3) { const u = (yy - y0) / L; if (!show(u)) continue; const py = yy + sag(u), q = mulberry(yy * 13 + I * 97), wl = 11 + Math.round(q() * 2), wr = 11 + Math.round(q() * 2), d = dmg(u), f = front(u);
      let c0 = ['#b08a48', '#c49a52', '#a07c40', '#bc9450'][Math.floor(q() * 4)], c1 = '#5e4422', c2 = '#e6c680';
      if (d) { if (el === 2) { c0 = q() < 0.5 ? '#cfe8f6' : '#b4dcf2'; c1 = '#6f9cc0'; c2 = '#ffffff'; } else { c0 = q() < 0.5 ? '#3a2418' : '#4a2c1c'; c1 = '#1c1210'; c2 = (yy * 7 + Math.floor(T * 14)) % 5 < 2 ? '#ffb040' : '#6a3a20'; } }
      if (f) { c0 = el === 2 ? '#ffffff' : '#ffe9a0'; c2 = '#ffffff'; }
      g.fillStyle = c1; g.fillRect(bx - wl, py + 1, wl + wr, 1); g.fillStyle = c0; g.fillRect(bx - wl, py - 1, wl + wr, 2); g.fillStyle = c2; g.fillRect(bx - wl + 2 + Math.round(q() * 8), py - 1, 4 + Math.round(q() * 4), 1);
      if (d && el === 2 && q() < 0.35) { g.fillStyle = '#ffffff'; const sx = bx + (q() < 0.5 ? -wl - 1 : wr); g.fillRect(sx, py - 3, 1, 3); } }
    // las sogas gruesas del piso y los pasamanos (dos hilos: sombra abajo, luz arriba); entre ellos, la red en zigzag
    for (const s of [-1, 1]) { const ex = bx + s * 14;
      for (let yy = y0; yy <= y1; yy++) { const u = (yy - y0) / L; if (!show(u)) continue; const fy = yy + sag(u), hy = yy + Math.round(Math.sin(u * PI) * rail) - 15, d = dmg(u), f = front(u);
        const lt = d ? (el === 2 ? '#f2fbff' : ((yy + Math.floor(T * 20)) % 4 ? '#4a2a18' : '#ffa040')) : f ? '#ffffff' : rope(yy), dk = d ? (el === 2 ? '#8fbad8' : '#1c1210') : '#4a3418';
        g.fillStyle = dk; g.fillRect(ex, fy + 1, 1, 1); g.fillRect(ex + s, hy + 1, 1, 1); g.fillStyle = lt; g.fillRect(ex, fy, 1, 1); g.fillRect(ex + s, hy, 1, 1);
        const k = yy % 8; if (k < 4 && yy + 1 <= y1) { const ny = Math.round(lerp(hy + 2, fy - 1, k / 4)); g.fillStyle = d ? (el === 2 ? 'rgba(230,248,255,0.8)' : 'rgba(40,24,16,0.8)') : 'rgba(120,88,40,0.75)'; g.fillRect(ex + (k < 2 ? 0 : s), ny, 1, 1); } }
      if (show(0)) pline(g, ex + s, y0 - 15, x + s * 19, Zg.y0 - 16, rope);
      if (show(1)) pline(g, ex + s, y1 - 15, x + s * 19, Zg.y1 - 5, rope); }
    // la soga tensa que sostiene un héroe (brilla un poco: así se ve quién sostiene)
    if (held) { const id = (z.vy % 10) - 1, end = Math.floor(z.vy / 10), h = G.heroes[id]; if (h) { const pt = postTop(z, end, 1); pline(g, pt.x, pt.y + 2, h.x - 7, h.y - 20 - (h.z || 0), i => (i % 4 < 2 ? '#ffe080' : '#b08030')); } }
  }
  // un puente cortado: la mitad del fondo cuelga por la pared de la quebrada; de este lado quedan cabos sueltos
  function hanging(g, z, T, I) {
    const Zg = Z(), x = z.x, top = Zg.y0 - 1, el = z.vx, n = 15, fresh = Math.max(0, 1 - z.t / 4);
    for (let k = 0; k < n; k++) { if (k > 6 && k % 4 === 3) continue; const yy = top + k * 3, sw = Math.sin(T * 1.5 + I * 2 + k * 0.22) * k * 0.16, wd = Math.round(24 - k * 0.7), a = 1 - k / n * 0.75;
      const dmg = k / n > 0.45; g.globalAlpha = a; g.fillStyle = dmg ? (el === 2 ? '#a8d0ea' : '#3a2418') : k & 1 ? '#a8824a' : '#8e6c3c'; g.fillRect(Math.round(x + sw - wd / 2), yy, wd, 2); g.fillStyle = '#4a3418'; g.fillRect(Math.round(x + sw - wd / 2), yy + 2, wd, 1);
      if (dmg && el === 1 && fresh > 0 && (k * 7 + Math.floor(T * 14)) % 6 === 0) { g.fillStyle = '#ffa040'; g.fillRect(Math.round(x + sw + ri(-6, 6)), yy, 1, 1); } }
    g.globalAlpha = 1;
    for (const s of [-1, 1]) { const b = { x: x + s * 12 + Math.sin(T * 1.5 + I * 2 + 2) * 2, y: top + n * 3 + 2 }; pline(g, x + s * 19, Zg.y0 - 16, b.x, b.y, rope);
      pline(g, x + s * 19, Zg.y1 - 5, x + s * 15 + Math.sin(T * 2 + s) * 1, Zg.y1 + 2, rope); }
  }
  function drawHead(img, e, shadow) {
    const Zg = Z(); if (!Zg) return; const S = Amaru.init(), a = e.alpha == null ? 1 : clamp(e.alpha, 0, 1), z = e.dir ? e.dir[1] : e.z || 0, b = bodyOf(), rage = b && b.phase === 2, el = elOf(e), face = e.face || 1;
    if (z <= -88) return;
    const hx = e.x, hy = e.y - z, A = anchorOf(e), ups = brs().filter(isUp), dead = e.anim === 'dead';
    if (shadow && (e.y > Zg.y1 + 2 || e.y < Zg.y0 - 2)) shadow(e.x, e.y, Math.max(0.15, 0.45 - z * 0.006) * a);
    // el cuello en tres dimensiones: nace abajo, en lo hondo de la quebrada, y sube hasta la cabeza; si la cabeza está sobre
    // una orilla, el cuello se arquea por encima del filo. Lo que queda bajo el suelo y detrás del filo de adelante no se ve.
    const ayw = clamp(e.y, Zg.y0 + 12, Zg.y1 - 12), az = -50, out = e.y > Zg.y1 + 2 || e.y < Zg.y0 - 2;
    const cxw = A.x + (hx - A.x) * 0.3, cyw = out ? (e.y > Zg.y1 ? Zg.y1 + 2 : Zg.y0 - 2) : lerp(ayw, e.y, 0.6), czw = Math.max(lerp(az, z, 0.55), out ? 34 : -99);
    const n = Math.max(9, Math.ceil((Math.hypot(hx - A.x, e.y - ayw) + Math.abs(z - az)) / 5));
    for (let k = 0; k < n; k++) { const t = k / n, u = 1 - t, q = (p0, p1, p2) => u * u * p0 + 2 * u * t * p1 + t * t * p2;
      const x = q(A.x, cxw, hx), yw = q(ayw, cyw, e.y), zz = q(az, czw, z), y = yw - zz;
      if (zz < 0 && y > Zg.y1 - 1) continue;
      if (zz < 0 && ups.some(q2 => Math.abs(x - q2.x) < 15 && y > Zg.y0 - 4)) continue;
      const deep = zz < -14, fade = deep ? clamp((Zg.y1 - 5 - y) / 9, 0, 1) : 1; if (fade <= 0.03) continue;
      img(S.seg(el, k % 5 === 2 ? 1 : 0, deep, face), x, y, 10, 9, a * fade * (dead ? 0.85 : 1)); }
    const f = dead ? 'dead' : e.anim === 'open' ? 'open' : 'idle', H = S.head(el, f, rage && !dead), ox = face > 0 ? Amaru.HOX : Amaru.W - Amaru.HOX, fade = dead ? clamp((z + 88) / 30, 0, 1) : 1;
    img(face > 0 ? H.r : H.l, hx, hy, ox, Amaru.HOY, a * fade);
    if (e.hurt > 0) img(face > 0 ? H.wr : H.wl, hx, hy, ox, Amaru.HOY, Math.min(1, e.hurt / 0.12) * 0.8 * fade);
  }
  // capa de efectos (aditiva, pixel art): avisos, chorros, brasas, carámbanos por brotar, orillas en peligro
  function drawLow(g) {
    if (!active() || !G.hazards) return; const T = G.time, R = G.room, Zg = Z();
    for (const z of G.hazards) {
      if (z.k === 'alunge') { const p = clamp(z.t / (z.T || 0.8), 0, 1), n = 18; g.fillStyle = `rgba(255,${Math.round(210 - 120 * p)},90,${0.35 + 0.5 * p})`;
        for (let k = 0; k <= n; k++) { if ((k + Math.floor(T * 12)) % 3 === 0) continue; g.fillRect(Math.round(lerp(z.x, z.vx, k / n)) - 1, Math.round(lerp(z.y, z.vy, k / n)) - 1, 2, 2); }
        g.strokeStyle = `rgba(255,150,90,${0.5 + 0.4 * p})`; g.lineWidth = 1; g.beginPath(); g.ellipse(z.vx, z.vy, 16 + 10 * (1 - p), 7 + 4 * (1 - p), 0, 0, TAU); g.stroke(); }
      else if (z.k === 'abr') { const a = z.vx / 1000, ha = HA, ice = z.max === 2;
        if (z.t < z.T) { const p = clamp(z.t / z.T, 0, 1), L = z.vy, c = ice ? '170,230,255' : '255,160,80';
          for (const s of [-1, 1]) for (let d = 10; d < L; d += 4) { if ((d / 4 + Math.floor(T * 14)) % 3 === 0) continue; g.fillStyle = `rgba(${c},${0.3 + 0.5 * p})`; g.fillRect(Math.round(z.x + Math.cos(a + s * ha) * d), Math.round(z.y + Math.sin(a + s * ha) * d), 1, 1); }
          g.fillStyle = `rgba(${c},${0.06 + 0.1 * p})`; g.beginPath(); g.moveTo(z.x, z.y); g.arc(z.x, z.y, L, a - ha, a + ha); g.closePath(); g.fill(); }
        else { const u = clamp((z.t - z.T) / BREATH, 0, 1), L = z.vy * Math.min(1, (z.t - z.T) / 0.18), fade = u > 0.85 ? (1 - u) / 0.15 : 1;
          for (let r = 0; r < 26; r++) { const q = mulberry(r * 31 + Math.floor(T * 30)), d = L * Math.sqrt(q()), an = a + (q() - 0.5) * 2 * ha * Math.min(1, d / 30 + 0.3), x = z.x + Math.cos(an) * d, y = z.y + Math.sin(an) * d - 6 * (1 - d / L);
            g.fillStyle = ice ? (q() < 0.5 ? `rgba(220,248,255,${0.8 * fade})` : `rgba(120,200,255,${0.6 * fade})`) : (q() < 0.4 ? `rgba(255,240,160,${0.85 * fade})` : `rgba(255,${Math.round(90 + q() * 80)},40,${0.7 * fade})`);
            const sz = d < L * 0.3 ? 3 : 2; g.fillRect(Math.round(x), Math.round(y), sz, sz); }
          g.fillStyle = ice ? `rgba(150,220,255,${0.16 * fade})` : `rgba(255,140,60,${0.18 * fade})`; g.beginPath(); g.moveTo(z.x, z.y); g.arc(z.x, z.y, L, a - ha, a + ha); g.closePath(); g.fill();
          // el chorro baja de la boca (en el aire) hasta el suelo donde pega
          const mx = z.x + Math.cos(a) * 6, my = z.y - (z.r || 50) + 4, cx = z.x + Math.cos(a) * L * 0.62, cy = z.y + Math.sin(a) * L * 0.62;
          // el alma del chorro: una lengua gruesa y brillante que tiembla
          for (let k = 0; k <= 24; k++) { const f = k / 24, x = lerp(mx, cx, f) + Math.sin(T * 30 + k * 1.7) * (1 + f * 3), y = lerp(my, cy, f * f * 0.4 + f * 0.6) + Math.cos(T * 26 + k) * f * 2, w = 2 + Math.round(f * 4);
            g.fillStyle = ice ? `rgba(120,200,255,${0.55 * fade})` : `rgba(255,110,30,${0.6 * fade})`; g.fillRect(Math.round(x - w / 2) - 1, Math.round(y - w / 2) - 1, w + 2, w + 2);
            g.fillStyle = ice ? `rgba(255,255,255,${0.9 * fade})` : `rgba(255,246,190,${0.95 * fade})`; g.fillRect(Math.round(x - w / 4), Math.round(y - w / 4), Math.max(1, Math.round(w / 2)), Math.max(1, Math.round(w / 2))); }
          for (let r = 0; r < 90; r++) { const q = mulberry(r * 53 + 7), d = L * (0.25 + 0.75 * Math.sqrt(q())), an = a + (q() - 0.5) * 2 * ha, gx = z.x + Math.cos(an) * d, gy = z.y + Math.sin(an) * d, f = ((T * (2.2 + q()) + q()) % 1);
            const x = lerp(mx, gx, f) + Math.sin(T * 20 + r) * f * 2, y = lerp(my, gy, f * f * 0.4 + f * 0.6), sz = f < 0.3 ? 2 : f < 0.7 ? 3 : 4;
            g.fillStyle = ice ? (q() < 0.45 ? `rgba(255,255,255,${0.9 * fade})` : `rgba(140,215,255,${0.75 * fade})`) : (f < 0.35 ? `rgba(255,250,210,${0.95 * fade})` : q() < 0.5 ? `rgba(255,190,70,${0.85 * fade})` : `rgba(255,${Math.round(80 + q() * 50)},30,${0.75 * fade})`);
            g.fillRect(Math.round(x), Math.round(y), sz, sz); }
          g.fillStyle = ice ? `rgba(255,255,255,${0.8 * fade})` : `rgba(255,248,200,${0.9 * fade})`; g.fillRect(Math.round(mx) - 2, Math.round(my) - 2, 5, 5); } }
      else if (z.k === 'aball') { if (z.t < 0) continue; const p = clamp(z.t / z.T, 0, 1), x = lerp(z.x, z.vx, p), y = lerp(z.y, z.vy, p) - Math.sin(p * PI) * 54 - (1 - p) * (z.max || 40);
        g.fillStyle = 'rgba(255,240,170,0.95)'; g.fillRect(Math.round(x) - 2, Math.round(y) - 2, 4, 4); g.fillStyle = 'rgba(255,120,40,0.6)'; g.fillRect(Math.round(x) - 3, Math.round(y) - 1, 6, 3);
        g.strokeStyle = `rgba(255,150,70,${0.35 + 0.4 * p})`; g.lineWidth = 1; g.beginPath(); g.ellipse(z.vx, z.vy, 20, 8, 0, 0, TAU); g.stroke(); }
      else if (z.k === 'apatch') { const a = Math.min(1, (z.T - z.t) / 0.6, z.t / 0.15); g.fillStyle = `rgba(255,110,40,${0.22 * a})`; g.beginPath(); g.ellipse(z.x, z.y, z.r, z.r * 0.42, 0, 0, TAU); g.fill();
        for (let k = 0; k < 9; k++) { const q = mulberry(k * 17 + Math.floor(T * 10) + Math.round(z.x)), an = q() * TAU, rr2 = z.r * Math.sqrt(q()) * 0.9, x = z.x + Math.cos(an) * rr2, y = z.y + Math.sin(an) * rr2 * 0.42, h = 2 + Math.round(q() * 5 * a);
          g.fillStyle = `rgba(255,${Math.round(150 + q() * 90)},70,${0.8 * a})`; g.fillRect(Math.round(x), Math.round(y) - h, 1, h); g.fillStyle = `rgba(255,250,200,${0.7 * a})`; g.fillRect(Math.round(x), Math.round(y) - h, 1, 1); } }
      else if (z.k === 'aspk' && z.t < z.T) { if (z.t < 0) continue; const p = clamp(z.t / z.T, 0, 1); g.strokeStyle = `rgba(190,240,255,${0.3 + 0.55 * p})`; g.lineWidth = 1; g.beginPath(); g.ellipse(z.x, z.y, z.r * (1.3 - 0.3 * p), z.r * 0.45 * (1.3 - 0.3 * p), 0, 0, TAU); g.stroke();
        g.fillStyle = `rgba(230,250,255,${0.5 * p})`; for (let k = 0; k < 4; k++) { const an = k * 1.57 + 0.4; pline(g, z.x, z.y, z.x + Math.cos(an) * z.r * p, z.y + Math.sin(an) * z.r * 0.45 * p, g.fillStyle); } }
      else if (z.k === 'aevac') { const s = z.vy, ice = z.max === 2, x0 = R.bounds[0] - 14, x1 = R.bounds[1] + 14, y0 = s ? Zg.y1 + 2 : R.bounds[2] - 10, y1 = s ? R.bounds[3] + 8 : Zg.y0 - 2, c = ice ? '170,230,255' : '255,130,50';
        if (z.t < z.T) { const p = z.t / z.T, pulse = 0.5 + 0.5 * Math.sin(T * (7 + p * 12));
          g.fillStyle = `rgba(${c},${(0.05 + 0.2 * p) * (0.6 + 0.4 * pulse)})`; g.fillRect(x0, y0, x1 - x0, y1 - y0);
          g.fillStyle = `rgba(${c},${0.45 + 0.45 * pulse})`; g.fillRect(x0, y0, x1 - x0, 2); g.fillRect(x0, y1 - 2, x1 - x0, 2);
          for (let x = x0 + (Math.floor(T * 40) % 14); x < x1; x += 14) pline(g, x, y1 - 2, x + 10, y0 + 2, `rgba(${c},${0.15 + 0.3 * p})`, 2);
          // ya empiezan: lengüitas de fuego o copos que caen, cada vez más
          for (let k = 0; k < Math.round(40 * p); k++) { const q = mulberry(k * 29 + Math.floor(T * 10)), x = lerp(x0, x1, q()), y = lerp(y0 + 4, y1, q());
            if (ice) { g.fillStyle = 'rgba(240,252,255,0.8)'; g.fillRect(Math.round(x), Math.round(y - ((T * 90 + k * 23) % 40)), 1, 1); } else { const h = 2 + Math.round(q() * 4); g.fillStyle = 'rgba(255,170,60,0.8)'; g.fillRect(Math.round(x), Math.round(y) - h, 1, h); } } }
        else { const u = (z.t - z.T) / z.r, fade = Math.min(1, (1 - u) / 0.15, (z.t - z.T) / 0.2); g.fillStyle = `rgba(${c},${0.26 * fade})`; g.fillRect(x0, y0, x1 - x0, y1 - y0);
          if (ice) for (let k = 0; k < 150; k++) { const q = mulberry(k * 13 + 5), x = lerp(x0, x1, q()), y = lerp(y0 + 4, y1, q()), fall = (T * (120 + q() * 80) + k * 37) % 70, big = q() < 0.2;
            g.fillStyle = `rgba(240,252,255,${0.85 * fade})`; g.fillRect(Math.round(x + Math.sin(T * 3 + k) * 3), Math.round(y - 70 + fall), big ? 3 : 2, big ? 3 : 2); if (big) { g.fillStyle = `rgba(150,210,255,${0.7 * fade})`; g.fillRect(Math.round(x + Math.sin(T * 3 + k) * 3) + 1, Math.round(y - 70 + fall) + 3, 1, 1); } }
          else for (let k = 0; k < 140; k++) { const q = mulberry(k * 13 + 5), x = Math.round(lerp(x0, x1, q())), y = Math.round(lerp(y0 + 6, y1, q())), fl = 0.6 + 0.4 * Math.sin(T * (9 + q() * 8) + k), h = Math.round((5 + q() * 9) * fl * fade);
            for (let j = 0; j < h; j++) { const t = j / Math.max(1, h), w = t < 0.5 ? 2 : 1; g.fillStyle = t < 0.25 ? `rgba(255,250,210,${0.9 * fade})` : t < 0.6 ? `rgba(255,190,60,${0.85 * fade})` : `rgba(255,${Math.round(110 - 60 * t)},30,${0.75 * fade})`; g.fillRect(x + Math.round(Math.sin(T * 12 + k + j * 0.6) * t * 1.5), y - j, w, 1); } } } }
      else if (z.k === 'brg' && z.max === WARN) { const p = clamp(z.t / (z.T || 1), 0, 1), L = (Zg.y1 - Zg.y0 + 6) * p, m = (Zg.y0 + Zg.y1) / 2, ice = z.vx === 2, pulse = 0.7 + 0.3 * Math.sin(T * 24);
        g.fillStyle = ice ? `rgba(170,230,255,${0.3 * pulse})` : `rgba(255,140,60,${0.34 * pulse})`; g.fillRect(z.x - 15, Math.round(m - L / 2), 30, Math.round(L));
        for (const s of [-1, 1]) { const fy = Math.round(m + s * L / 2); g.fillStyle = ice ? 'rgba(240,252,255,0.95)' : 'rgba(255,230,140,0.95)'; g.fillRect(z.x - 15, fy - 1, 30, 2); g.fillStyle = ice ? 'rgba(150,220,255,0.5)' : 'rgba(255,120,40,0.6)'; g.fillRect(z.x - 17, fy - 3, 34, 6); } }
    }
  }
  // los carámbanos que brotan van ordenados por profundidad, como todo lo que tiene altura
  function depthItems() {
    if (!active() || !G.hazards) return []; const S = Amaru.init(), out = [];
    for (const z of G.hazards) if (z.k === 'aspk' && z.t >= z.T) { const u = z.t - z.T, a = Math.min(1, u / 0.05, (0.6 - u) / 0.18); if (a <= 0) continue; const rise = Math.round(Math.max(0, 1 - u / 0.07) * 14);
      out.push({ y: z.y, draw: img => img(S.spike, z.x, z.y + rise, 13, 32, a) }); }
    return out;
  }
  // en cada aparato: brasas del chorro, chispas de la soga que arde, nubes, cóndores, la cabeza que cae
  const seen = new WeakMap();
  function cosmetic() {
    if (!active()) return; const Zg = Z(), T = G.time, P = k => Math.random() < k * FX.budget;
    for (const z of G.hazards || []) {
      const prev = seen.get(z); seen.set(z, z.k === 'aspk' ? !!z.boom : z.max);
      if (z.k === 'brg') {
        if (prev === WARN && z.max === CUT) { const ice = z.vx === 2; for (let k = 0; k < 14; k++) FX.cpart({ sh: 'chunk', x: z.x + rr(-12, 12), y: rr(Zg.y0, Zg.y1), z: rr(0, 6), vx: rr(-30, 30), vy: rr(-10, 10), vz: rr(20, 80), g: 260, life: rr(0.8, 1.3), col: ice ? pick(['#e8f6ff', '#a8d0ea', '#ffffff']) : pick(['#3a2418', '#8e6c3c', '#ff9a3a']), size: ri(2, 3), floor: false, drag: 0.4 });
          FX.cburst(z.x, (Zg.y0 + Zg.y1) / 2, 4, 14, ice ? ['#ffffff', '#bfefff'] : ['#ffd27a', '#ff7a2a'], 110, { add: true, g: 40, floor: false }); }
        if (z.max === WARN) { const p = clamp(z.t / (z.T || 1), 0, 1), L = (Zg.y1 - Zg.y0) * p, m = (Zg.y0 + Zg.y1) / 2;
          if (P(0.9)) FX.cpart({ x: z.x + rr(-13, 13), y: m + rr(-L / 2, L / 2), z: rr(0, 12), vx: rr(-8, 8), vy: 0, vz: z.vx === 2 ? rr(-6, 6) : rr(20, 50), g: z.vx === 2 ? 0 : -20, life: rr(0.3, 0.6), col: z.vx === 2 ? pick(['#ffffff', '#cfefff']) : pick(['#ffd27a', '#ff8a3a', '#ffefb0']), add: true, size: ri(1, 2), floor: false, drag: 1, sh: z.vx === 2 ? 'star' : undefined, ph: rnd() * 9 });
          const hd = heads().find(e => e.state === 'cutW' || (e.anim === 'open' && Math.abs(e.x - z.x) < 70)); if (hd && P(0.8)) { const mx = hd.x + hd.face * 22, my = hd.y - (hd.dir ? hd.dir[1] : hd.z) + 4, t = rnd();
            FX.cpart({ x: lerp(mx, z.x, t), y: lerp(hd.y, m, t), z: lerp(my < 0 ? 0 : hd.y - my, 4, t), vx: (z.x - mx) * 0.6, vy: 0, vz: 0, g: 0, life: 0.25, col: z.vx === 2 ? '#dff6ff' : '#ffb050', add: true, size: 2, floor: false, drag: 1 }); } }
        if (z.max === CUT && z.vx === 1 && z.t < 3 && P(0.25)) FX.cpart({ x: z.x + rr(-10, 10), y: Zg.y0 + rr(4, 30), z: 0, vx: 0, vy: 0, vz: rr(10, 30), g: -10, life: 0.5, col: '#ff9a3a', add: true, size: 1, floor: false, drag: 1 });
        if (z.max === WEAVE && P(0.6)) FX.cpart({ sh: 'star', x: z.x + rr(-14, 14), y: rr(Zg.y0, Zg.y1), z: rr(0, 10), vx: 0, vy: 0, vz: rr(6, 20), g: 0, col: '#ffe0a0', add: true, life: 0.5, floor: false, ph: rnd() * 9 }); }
      else if (z.k === 'abr' && z.t >= z.T) { const a = z.vx / 1000, L = z.vy, ice = z.max === 2; for (let k = 0; k < 2; k++) if (P(0.9)) { const d = rr(10, L), an = a + rr(-1, 1) * HA;
          FX.cpart({ x: z.x + Math.cos(an) * d, y: z.y + Math.sin(an) * d, z: rr(2, 16), vx: Math.cos(an) * 60, vy: Math.sin(an) * 30, vz: ice ? 0 : rr(20, 60), g: ice ? 80 : -30, life: rr(0.25, 0.5), col: ice ? pick(['#ffffff', '#bfefff', '#8fd0ff']) : pick(['#ffe08a', '#ff8a3a', '#ff5a2a']), add: true, size: ri(1, 3), floor: false, drag: 1, sh: ice ? 'shard' : 'flame' }); } }
      else if (z.k === 'aspk' && z.boom && !prev) FX.cburst(z.x, z.y, 6, 10, ['#ffffff', '#cfefff', '#8fd0ff'], 80, { add: true, g: 160, floor: true });
      else if (z.k === 'apatch' && P(0.35)) FX.cpart({ sh: 'flame', x: z.x + rr(-z.r * 0.7, z.r * 0.7), y: z.y + rr(-5, 5), z: 1, vx: 0, vy: 0, vz: rr(14, 30), g: -10, life: rr(0.35, 0.6), col: pick(['#ffd27a', '#ff8a3a']), add: true, size: 2, floor: false, drag: 1 });
      else if (z.k === 'aball' && z.t > 0 && P(0.7)) { const p = clamp(z.t / z.T, 0, 1), x = lerp(z.x, z.vx, p), y = lerp(z.y, z.vy, p); FX.cpart({ x, y, z: Math.sin(p * PI) * 54 + (1 - p) * (z.max || 40), vx: 0, vy: 0, vz: 0, g: 0, life: 0.3, col: pick(['#ffd27a', '#ff7a2a']), add: true, size: 2, floor: false, drag: 1 }); }
      else if (z.k === 'aevac' && z.t >= z.T) { const s = z.vy, R = G.room, y0 = s ? Zg.y1 + 4 : R.bounds[2], y1 = s ? R.bounds[3] : Zg.y0 - 4;
        for (let k = 0; k < 3; k++) if (P(0.9)) { if (z.max === 1) FX.cpart({ sh: 'flame', x: rr(R.bounds[0], R.bounds[1]), y: rr(y0, y1), z: 0, vx: 0, vy: 0, vz: rr(20, 50), g: -20, life: rr(0.4, 0.8), col: pick(['#ffd27a', '#ff8a3a', '#ff5a2a']), add: true, size: ri(2, 3), floor: false, drag: 1 });
          else FX.cpart({ sh: 'chunk', x: rr(R.bounds[0], R.bounds[1]), y: rr(y0, y1), z: rr(60, 120), vx: rr(-20, 20), vy: 0, vz: -rr(40, 80), g: 300, life: 0.8, col: pick(['#ffffff', '#dff4ff', '#a8d0ea']), size: ri(2, 4), floor: true, drag: 0.6 }); } }
    }
    for (const e of heads()) { const prev = seen.get(e); seen.set(e, e.state); const z = e.dir ? e.dir[1] : e.z || 0, el = elOf(e), mx = e.x + e.face * 26, my = e.y - z + 2;
      if (e.state === 'enter' && prev !== 'enter') for (let k = 0; k < 16; k++) FX.cpart({ x: e.x + rr(-20, 20), y: Zg.y1 - 8, z: 0, vx: rr(-40, 40), vy: 0, vz: rr(30, 90), g: 40, life: rr(0.8, 1.4), col: pick(['#ffffff', '#e8eef6', '#d0dcec']), size: ri(3, 5), floor: false, drag: 0.8, sh: 'puff' });
      if (e.state === 'dead') { if (P(0.4) && z > -80) FX.cpart({ x: e.x + rr(-10, 10), y: e.y, z: Math.max(0, z), vx: 0, vy: 0, vz: rr(10, 30), g: 0, life: 0.6, col: el === 'fire' ? '#ff8a3a' : '#bfefff', add: true, size: 1, floor: false, drag: 1 }); continue; }
      if (e.state === 'stun' && P(0.5)) FX.cpart({ sh: 'star', x: e.x + Math.cos(T * 6) * 14, y: e.y, z: z + 20 + Math.sin(T * 6) * 4, vx: 0, vy: 0, vz: 0, g: 0, col: '#fff0a0', add: true, life: 0.25, floor: false, ph: rnd() * 9 });
      if (e.state === 'breathW' || e.state === 'evacW') { if (P(0.8)) FX.cpart({ x: mx + rr(-3, 3), y: e.y, z: e.y - my + rr(-2, 2), vx: rr(-10, 10), vy: 0, vz: rr(-10, 10), g: 0, life: 0.3, col: el === 'fire' ? pick(['#ffe08a', '#ff8a3a']) : pick(['#ffffff', '#bfefff']), add: true, size: 2, floor: false, drag: 1 }); }
      else if (P(0.12)) FX.cpart({ x: mx, y: e.y, z: e.y - my, vx: e.face * rr(8, 20), vy: 0, vz: el === 'fire' ? rr(10, 25) : rr(-6, 4), g: el === 'fire' ? -10 : 20, life: 0.6, col: el === 'fire' ? '#ff9a4a' : '#dff6ff', add: el === 'fire', size: 1, floor: false, drag: 1, sh: el === 'fire' ? undefined : 'puff' }); }
    for (const h of G.heroes) { if (h.fall > 0 && !h._amF) { h._amF = true; FX.cburst(h.x, h.y, 0, 10, ['#ffffff', '#e8eef6'], 70, { g: 40, floor: false }); } if (!(h.fall > 0) && h._amF) { h._amF = false; FX.cburst(h.x, h.y, 20, 12, ['#3a3030', '#e8e0d0', '#ffffff'], 90, { g: 120, floor: true }); } }
    if (P(0.25)) FX.cpart({ x: pick([252, 420]) + rr(-4, 4), y: Zg.y0 + 2, z: -rr(40, 50), vx: rr(-10, 10), vy: 0, vz: rr(4, 14), g: 0, life: 1, col: '#e8f4ff', size: 2, floor: false, drag: 1, sh: 'puff', r: 3, r1: 7, al: 0.4 });
  }
  function lights(L) {
    if (!active()) return; const Zg = Z();
    for (const e of heads()) { if (e.state === 'dead') continue; const z = e.dir ? e.dir[1] : e.z || 0, el = elOf(e), op = e.anim === 'open', br = e.state === 'breath'; L(e.x + e.face * 14, e.y - z + 4, br ? 160 : op ? 110 : 70, el === 'fire' ? [255, 150, 70] : [150, 210, 255], br ? 1 : op ? 0.7 : 0.4); }
    for (const z of G.hazards || []) {
      if (z.k === 'abr' && z.t >= z.T) { const a = z.vx / 1000; L(z.x + Math.cos(a) * z.vy * 0.55, z.y + Math.sin(a) * z.vy * 0.55, 150, z.max === 2 ? [160, 220, 255] : [255, 140, 60], 0.9); }
      else if (z.k === 'apatch') L(z.x, z.y - 6, 60, [255, 140, 60], 0.6 * Math.min(1, (z.T - z.t) / 0.6));
      else if (z.k === 'brg' && z.max === WARN) L(z.x, (Zg.y0 + Zg.y1) / 2, 90, z.vx === 2 ? [170, 220, 255] : [255, 140, 60], 0.7);
      else if (z.k === 'aevac' && z.t >= z.T) for (let k = 0; k < 4; k++) L(G.room.RW * (k + 0.5) / 4, z.y, 200, z.max === 2 ? [190, 225, 255] : [255, 130, 50], 0.6);
      else if (z.k === 'aball' && z.t > 0) { const p = clamp(z.t / z.T, 0, 1); L(lerp(z.x, z.vx, p), lerp(z.y, z.vy, p) - Math.sin(p * PI) * 54, 50, [255, 160, 80], 0.7); }
    }
  }
  // avisos en pantalla: «PAREJA: SOSTENER LA SOGA» junto a la estaca de un puente cortado
  function drawTop(ctx, V) {
    if (!active() || !G.hazards) return; const s = V.s;
    const say = (x, y, txt, col) => { ctx.save(); ctx.setTransform(s, 0, 0, s, Math.round((x - V.cx) * s), Math.round((y - V.cy) * s)); Pix.text(ctx, txt, 0, 0, { col, outline: '#140c14', align: 'center' }); ctx.restore(); };
    for (const h of G.heroes) { if (h.down || h.fall || G.ctrl[h.id] === 'ai') continue;
      if (h.rope) { say(h.x, h.y - 64 + Math.sin(G.time * 5) * 1.5, 'SOSTIENES LA SOGA · CAMINA PARA SOLTAR', '#ffe0a0'); continue; }
      for (const z of brs()) if (z.max === CUT && !z.vy) for (const end of [0, 1]) { const p = holdSpot(z, end); if (dist(h, p) < 46) say(p.x, p.y - 34 + Math.sin(G.time * 6) * 1.5, 'PAREJA: SOSTENER LA SOGA', '#9fe8ff'); } }
  }
  Game.startAmaru = start;
  // para las pruebas: forzar un ataque, un corte o la orilla en peligro
  const dbg = { begin: (i, act) => { const e = heads().filter(h => !h.inert)[i]; if (e) begin(e, act); }, cut: () => cut(bodyOf(), heads().filter(h => !h.inert)), evac: () => evac(bodyOf(), heads().filter(h => !h.inert)), holdSpot, sideOf, brs };
  return { start, step, update, drawGround, drawHead, drawLow, depthItems, cosmetic, lights, drawTop, heads, active, dbg };
})();
