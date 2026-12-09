/* =========================================================================
   JEFE DEL PISO 2 · LA ESFINGE — su comportamiento (cooperativo de verdad).
   · Salto: se agacha (círculo rojo donde va a caer) y salta; al caer, onda.
   · Aliento de arena: abre la boca (cono marcado en el suelo) y sopla arena
     que empuja y quema poco a poco. Rodar hacia un lado lo esquiva.
   · EL ACERTIJO (lo suyo): levanta la cabeza y muestra dos jeroglíficos;
     aparecen cuatro losas con jeroglíficos en el suelo. Cada héroe se para en
     una de las dos que pidió (uno en cada una) antes de que se acabe el
     tiempo → la Esfinge queda rendida y todo golpe es crítico. Si fallan, su
     juicio: rayos de los ojos que barren la sala.
   · A la mitad de la vida: la arena se levanta (sus ojos arden), el acertijo
     llega más seguido y con él un enjambre de escarabajos.
   Las losas y los jeroglíficos viajan como «peligros» (G.hazards) para que en
   línea el otro los vea: k='plate' (max = jeroglífico, boom = encendida) y
   k='ask' (max = jeroglífico pedido).
   ========================================================================= */
const EsfingeJefe = (() => {
  const G = Game.G, HP = 3200;
  const GLYPHS = ['ankh', 'ojo', 'sol', 'ave'];
  function start() {
    const R = G.room;
    const e = { kind: 'sphinx', title: 'LA ESFINGE · GUARDIANA DEL ACERTIJO', x: R.RW / 2, y: R.bounds[2] + 70, vx: 0, vy: 0, face: 1, anim: 'idle', at: 0, hp: HP, max: HP, state: 'enter', t: 0, hurt: 0, last: [-9, -9], alpha: 0, r: 32, tele: null, mark: 0, slow: 0, boss: true, cd: 1.4, phase: 1, riddleT: 9 };
    G.foes.push(e); G.boss = e; G.hazards = [];
    G.banner = { s: 'LA ESFINGE DESPIERTA', t: 0, life: 2.4 }; G.shake = 6;
    for (let i = 0; i < 40; i++) FX.part({ x: e.x + rr(-60, 60), y: e.y + rr(-10, 10), z: rr(0, 60), vx: rr(-30, 30), vy: 0, vz: rr(20, 80), g: 120, life: rr(0.6, 1.4), col: pick(['#e8c890', '#d4a46a', '#ffe9b0']), floor: true });
  }
  Game.startSphinx = start;
  const target = e => { const hs = G.heroes.filter(h => !h.down); if (!hs.length) return null; return hs.length > 1 && dist(e, hs[1]) < dist(e, hs[0]) * (0.7 + rnd() * 0.6) ? hs[1] : hs[0]; };
  function set(e, st) { e.state = st; e.t = 0; e.at = 0; e.hitDone = false; }
  function choose(e) {
    const opts = ['leap', 'breath', 'leap']; let a; do { a = pick(opts); } while (a === e.lastAtk && rnd() < 0.7); e.lastAtk = a;
    const t = target(e); if (!t) return set(e, 'idle'); e.face = Math.sign(t.x - e.x) || e.face;
    if (a === 'leap') { set(e, 'crouch'); e.to = { x: t.x, y: t.y }; G.hazards.push({ k: 'aim', x: t.x, y: t.y, r: 46, t: 0, T: 0.7 }); }
    else { set(e, 'bwind'); }
  }
  /* ---------- el acertijo ---------- */
  function riddle(e) {
    const R = G.room, [x0, x1, y0, y1] = R.bounds, cx = (x0 + x1) / 2;
    set(e, 'riddle'); e.x = clamp(e.x, cx - 120, cx + 120); e.y = y0 + 64;
    const order = GLYPHS.map((_, i) => i).sort(() => rnd() - 0.5), spots = [[cx - 210, y0 + 120], [cx - 110, y0 + 176], [cx + 110, y0 + 176], [cx + 210, y0 + 120]];
    const need = G.heroes.filter(h => !h.down).length >= 2 ? 2 : 1, ask = order.slice(0, 4).sort(() => rnd() - 0.5).slice(0, need);
    G.hazards = G.hazards.filter(z => z.k !== 'plate' && z.k !== 'ask');
    spots.forEach((p, i) => G.hazards.push({ k: 'plate', x: p[0], y: p[1], r: 26, max: order[i], t: 0, T: e.phase === 2 ? 6 : 7, boom: false }));
    ask.forEach((gl, i) => G.hazards.push({ k: 'ask', x: e.x + (i - (ask.length - 1) / 2) * 30, y: e.y - 136, max: gl, t: 0, T: 0 }));
    e.ask = ask; G.banner = { s: 'EL ACERTIJO DE LA ESFINGE', t: 0, life: 2 };
    FX.text(cx, y0 + 100, need === 2 ? 'UNO EN CADA JEROGLÍFICO QUE PIDE' : 'PÁRATE EN EL JEROGLÍFICO QUE PIDE', '#ffe9a8', true);
    if (e.phase === 2) for (let i = 0; i < 3; i++) Game.later(0.8 + i * 0.4, () => { const k = 'scarab', F = Game.FOE[k], hp = F.hp * Game.hpMul(); G.foes.push({ kind: k, x: rr(x0 + 30, x1 - 30), y: rr(y0 + 60, y1 - 30), vx: 0, vy: 0, face: 1, anim: 'walk', at: 0, hp, max: hp, state: 'enter', t: 0, hurt: 0, last: [-9, -9], alpha: 0, r: F.r, tele: null, mark: 0, slow: 0 }); });
  }
  function riddleStep(e, sim) {
    const plates = G.hazards.filter(z => z.k === 'plate'); if (!plates.length) return;
    const T = plates[0].T; for (const z of plates) z.t += sim;
    const live = G.heroes.filter(h => !h.down);
    // la máquina va a la losa que falta (la que no tiene ya su compañero)
    for (const h of live) if (G.ctrl[h.id] === 'ai') { const mate = live.find(o => o !== h); const want = e.ask.map(gl => plates.find(z => z.max === gl)).filter(Boolean).sort((a, b) => (mate ? dist(b, mate) - dist(a, mate) : dist(a, h) - dist(b, h)))[0]; if (want) h.goTo = { x: want.x, y: want.y, t: 0.4 }; }
    // ¿cada jeroglífico pedido tiene a alguien encima (y distinto)?
    const used = new Set(); let ok = 0;
    for (const gl of e.ask) { const z = plates.find(q => q.max === gl); const h = z && live.find(q => !used.has(q) && Math.hypot(q.x - z.x, (q.y - z.y) * 1.6) < z.r + 6); z.boom = !!h; if (h) { used.add(h); ok++; } }
    for (const z of plates) if (!e.ask.includes(z.max)) z.boom = live.some(q => Math.hypot(q.x - z.x, (q.y - z.y) * 1.6) < z.r + 6) ? 2 : false; // pisada equivocada
    if (ok >= e.ask.length) { // ¡respuesta correcta!
      G.hazards = G.hazards.filter(z => z.k !== 'plate' && z.k !== 'ask'); set(e, 'stun'); e.stunT = 5.5; G.shake = 10; G.slow = 0.5; Game.addLazo(25);
      G.banner = { s: '¡RESPUESTA CORRECTA!', t: 0, life: 2 }; FX.burst(e.x, e.y - 60, 40, 40, ['#ffe9a8', '#9fe8ff', '#ffffff'], 160, { add: true, g: 40 }); FX.text(e.x, e.y - 150, 'LA ESFINGE SE RINDE · ¡TODO GOLPE ES CRÍTICO!', '#ffe9a8', true);
    } else if (plates[0].t >= T) { // fallaron: el juicio
      G.hazards = G.hazards.filter(z => z.k !== 'plate' && z.k !== 'ask'); set(e, 'judge'); G.banner = { s: '¡EL JUICIO DE LA ESFINGE!', t: 0, life: 1.8 };
      const R = G.room, [x0, x1, y0, y1] = R.bounds, n = e.phase === 2 ? 3 : 2;
      for (let i = 0; i < n; i++) { const down = i % 2 === 0; G.hazards.push({ k: 'beam', x: down ? x0 : x1, y: y0 + 30 + i * 60, vx: down ? 1 : -1, vy: 0, r: 0, max: 0, t: -0.6 - i * 0.5, T: 2.2, boom: false }); }
    }
  }
  /* ---------- cada cuadro ---------- */
  function step(e, sim, real) {
    e.t += sim; e.at += sim; if (e.hurt > 0) e.hurt -= real;
    const R = G.room, [x0, x1, y0, y1] = R.bounds;
    if (e.state === 'enter') { e.alpha = clamp(e.t / 1, 0, 1); e.anim = 'idle'; if (e.t > 2.2) set(e, 'idle'); return; }
    if (e.state === 'die') { e.anim = 'die'; e.dieT = (e.dieT || 0) + real; e.t = e.dieT; e.alpha = e.t < 1.8 ? 1 : Math.max(0, 1 - (e.t - 1.8) / 0.8);
      if (Math.random() < 0.6) FX.part({ x: e.x + rr(-60, 60), y: e.y, z: rr(10, 70), vx: rr(-20, 20), vy: 0, vz: rr(-10, 10), g: 200, life: rr(0.6, 1.2), col: pick(['#e8c890', '#d4a46a', '#b8864a']), floor: true });
      if (e.t > 2.6 && !e.done) { e.done = true; reward(e); } return; }
    if (e.hp <= e.max / 2 && e.phase === 1) { e.phase = 2; e.riddleT = Math.min(e.riddleT, 3); G.banner = { s: '¡LA ARENA SE LEVANTA!', t: 0, life: 2 }; G.shake = 8; FX.burst(e.x, e.y, 40, 30, ['#ffe0a0', '#ffffff'], 140, { add: true, g: 60 }); }
    const t = target(e);
    if (e.state === 'idle') { e.anim = 'walk'; e.cd -= sim; e.riddleT -= sim;
      if (t) { e.face = Math.sign(t.x - e.x) || e.face; const dx = t.x - e.x, dy = t.y - e.y, l = Math.hypot(dx, dy) || 1; if (l > 90) { e.x += dx / l * 30 * sim; e.y += dy / l * 22 * sim; } else e.anim = 'idle'; }
      if (e.riddleT <= 0) { e.riddleT = e.phase === 2 ? rr(14, 17) : rr(18, 22); riddle(e); }
      else if (e.cd <= 0) { e.cd = e.phase === 2 ? rr(0.5, 0.9) : rr(0.9, 1.4); choose(e); } }
    else if (e.state === 'crouch') { e.anim = 'crouch'; if (e.t > (e.phase === 2 ? 0.55 : 0.7)) { set(e, 'leap'); e.from = { x: e.x, y: e.y }; } }
    else if (e.state === 'leap') { e.anim = 'leap'; const p = Math.min(1, e.t / 0.55); e.x = lerp(e.from.x, e.to.x, p); e.y = lerp(e.from.y, e.to.y, p); e.face = Math.sign(e.to.x - e.from.x) || e.face;
      if (p >= 1) { set(e, 'land'); G.shake = 12; G.hitStop = 0.06; G.hazards = G.hazards.filter(z => z.k !== 'aim');
        for (const h of G.heroes) if (!h.down && Math.hypot(h.x - e.x, (h.y - e.y) * 1.6) < 48 && h.z < 6 && Game.hurtHero(h, 0.28, e)) { const a = Math.atan2(h.y - e.y, h.x - e.x); h.vx += Math.cos(a) * 260; h.vy += Math.sin(a) * 180; }
        G.hazards.push({ k: 'ring', x: e.x, y: e.y, r: 12, sp: 190, max: e.phase === 2 ? 150 : 110, hit: new Set() });
        FX.burst(e.x, e.y, 0, 30, ['#e8c890', '#d4a46a', '#fff0c0'], 160, { g: 260 }); } }
    else if (e.state === 'land') { e.anim = 'land'; if (e.t > 0.45) set(e, 'idle'); }
    else if (e.state === 'bwind') { e.anim = 'breath'; e.at = 0; if (!e.hitDone) { e.hitDone = true; G.hazards.push({ k: 'cone', x: e.x + e.face * 70, y: e.y, vx: e.face, vy: 0, r: 190, max: 0.42, t: 0, T: 0.7 }); } if (e.t > 0.7) set(e, 'breath'); }
    else if (e.state === 'breath') { e.anim = 'breath';
      const cone = G.hazards.find(z => z.k === 'cone'); if (cone) { cone.boom = true; cone.t = 0.7 + e.t; }
      if (Math.random() < 0.9) for (let k = 0; k < 2; k++) { const a = (rnd() - 0.5) * 0.8; FX.part({ x: e.x + e.face * 74, y: e.y - 4, z: rr(30, 60), vx: e.face * Math.cos(a) * rr(180, 260), vy: Math.sin(a) * 140, vz: rr(-30, 10), g: 0, life: rr(0.5, 0.9), col: pick(['#e8c890', '#ffe0a0', '#c89a5a']), floor: false, drag: 0.97, streak: true }); }
      if (Math.floor(e.t / 0.25) !== Math.floor((e.t - sim) / 0.25)) for (const h of G.heroes) { if (h.down) continue; const dx = (h.x - (e.x + e.face * 70)) * e.face, dy = h.y - e.y;
        if (dx > 0 && dx < 190 && Math.abs(dy) < dx * 0.42 + 10) { Game.hurtHero(h, 0.07, e); h.vx += e.face * 120; } }
      if (e.t > (e.phase === 2 ? 1.5 : 1.2)) { G.hazards = G.hazards.filter(z => z.k !== 'cone'); set(e, 'idle'); } }
    else if (e.state === 'riddle') { e.anim = 'riddle'; riddleStep(e, sim); }
    else if (e.state === 'stun') { e.anim = 'stun'; if (Math.random() < 0.2) FX.add({ k: 'spark', x: e.x + rr(-30, 40), y: e.y - rr(60, 100), life: 0.25, rot: rnd() }); if (e.t > (e.stunT || 1.5)) { e.stunT = 0; set(e, 'idle'); } }
    else if (e.state === 'judge') { e.anim = 'riddle'; if (!G.hazards.some(z => z.k === 'beam')) set(e, 'idle'); }
    e.x = clamp(e.x, x0 + 30, x1 - 30); e.y = clamp(e.y, y0 + 8, y1);
  }
  /* peligros propios: marca del salto, cono, losas, jeroglíficos pedidos y rayos del juicio */
  function update(sim) {
    if (!G.hazards) return; const R = G.room;
    for (const z of G.hazards) {
      if (z.k === 'aim') { z.t += sim; z.dead = z.t > z.T + 0.6; }
      else if (z.k === 'beam') { z.t += sim; if (z.t > 0) { z.x += z.vx * 260 * sim; for (const h of G.heroes) if (!h.down && Math.abs(h.x - z.x) < 8 && Math.abs(h.y - z.y) < 70 && h.inv <= 0) { if (Game.hurtHero(h, 0.3, z)) { G.shake = 6; } } }
        z.dead = z.x < -20 || z.x > R.RW + 20; }
    }
  }
  function reward(e) {
    G.parts += 7; G.gold += 80; G.boss = null;
    for (let i = 0; i < 12; i++) G.loot.push({ x: e.x + rr(-40, 40), y: e.y + rr(-10, 10), t: 0, kind: i < 5 ? 'part' : 'gold', vz: rr(80, 160), z: 10 });
    if (typeof Equipo !== 'undefined') Equipo.bossDrop('esfinge'); else
    for (const [i, h] of G.heroes.entries()) { const slot = (G.gear[i].head || 0) < 1 ? 'head' : (G.gear[i].chest || 0) < 1 ? 'chest' : null;
      if (slot) { G.gear[i] = Object.assign({}, G.gear[i], { [slot]: 1 }); h.spr = Hero.get(h.kind, i, G.gear[i]); FX.text(h.x, h.y - 80, slot === 'head' ? 'TOCADO DE LA ESFINGE' : 'PECHERA DE LA ESFINGE', '#ffe9a8', true); } }
    Game.roomCleared();
  }
  /* ---------- dibujo de sus peligros (capa de efectos en pixel art) ---------- */
  function glyph(g, k, x, y, col) {
    g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 1;
    if (k === 0) { g.beginPath(); g.ellipse(x, y - 3, 2.6, 3, 0, 0, TAU); g.stroke(); g.fillRect(x - 0.5, y, 2, 7); g.fillRect(x - 4, y + 1, 9, 2); }
    else if (k === 1) { g.beginPath(); g.ellipse(x, y, 5, 2.6, 0, 0, TAU); g.stroke(); g.fillRect(x - 1, y - 1, 2, 2); g.fillRect(x - 5, y - 4, 10, 1); g.fillRect(x - 2, y + 3, 1, 4); }
    else if (k === 2) { g.beginPath(); g.arc(x, y, 4.4, 0, TAU); g.stroke(); g.fillRect(x - 1, y - 1, 2, 2); }
    else { g.beginPath(); g.moveTo(x - 5, y + 5); g.lineTo(x - 2, y - 2); g.lineTo(x + 3, y - 4); g.lineTo(x + 2, y); g.lineTo(x + 5, y + 5); g.closePath(); g.fill(); }
  }
  function drawLow(g) {
    const e = G.boss; if (!e || e.kind !== 'sphinx') return;
    for (const z of G.hazards || []) {
      if (z.k === 'aim') { const a = 0.35 + 0.3 * Math.sin(z.t * 30); g.strokeStyle = `rgba(255,70,50,${a + 0.2})`; g.lineWidth = 1; g.beginPath(); g.ellipse(z.x, z.y, z.r * Math.min(1, z.t / 0.5), z.r * 0.45 * Math.min(1, z.t / 0.5), 0, 0, TAU); g.stroke(); g.fillStyle = `rgba(255,70,40,${a * 0.25})`; g.fill(); }
      else if (z.k === 'cone') { const a = z.boom ? 0.3 : 0.2 + 0.2 * Math.sin(z.t * 30); g.fillStyle = z.boom ? `rgba(255,220,150,${a})` : `rgba(255,70,50,${a})`; g.beginPath(); g.moveTo(z.x, z.y); g.lineTo(z.x + z.vx * z.r, z.y - z.r * z.max); g.lineTo(z.x + z.vx * z.r, z.y + z.r * z.max); g.closePath(); g.fill(); if (!z.boom) { g.strokeStyle = `rgba(255,90,60,${a + 0.3})`; g.stroke(); } }
      else if (z.k === 'plate') { const lit = z.boom === true, wrong = z.boom === 2, p = Math.min(1, z.t / 0.3), left = Math.max(0, 1 - z.t / z.T);
        g.fillStyle = lit ? 'rgba(160,240,255,0.6)' : wrong ? 'rgba(255,90,60,0.5)' : 'rgba(255,220,140,0.42)'; g.beginPath(); g.ellipse(z.x, z.y, z.r * p, z.r * 0.48 * p, 0, 0, TAU); g.fill();
        g.strokeStyle = lit ? '#bff4ff' : '#ffe0a0'; g.lineWidth = 1; g.beginPath(); g.ellipse(z.x, z.y, z.r * p, z.r * 0.48 * p, 0, 0, TAU); g.stroke();
        g.strokeStyle = 'rgba(255,240,200,0.9)'; g.beginPath(); g.ellipse(z.x, z.y, z.r + 3, (z.r + 3) * 0.48, 0, -PI / 2, -PI / 2 + TAU * left); g.stroke();
        g.save(); g.translate(z.x, z.y - 1); g.scale(1.6, 1); glyph(g, z.max, 1, 1, 'rgba(60,20,0,0.8)'); glyph(g, z.max, 0, 0, lit ? '#ffffff' : '#fff6d8'); g.restore(); }
      else if (z.k === 'ask') { const y = z.y + Math.sin((G.time + z.max) * 3) * 2; g.fillStyle = 'rgba(255,220,140,0.35)'; g.beginPath(); g.arc(z.x, y, 10, 0, TAU); g.fill(); glyph(g, z.max, z.x, y, '#ffffff'); }
      else if (z.k === 'beam') { if (z.t < 0) { g.strokeStyle = `rgba(255,70,50,${0.3 + 0.3 * Math.sin(z.t * 40)})`; g.lineWidth = 1; g.beginPath(); g.moveTo(0, z.y); g.lineTo(G.room.RW, z.y); g.stroke(); }
        else { g.fillStyle = 'rgba(255,230,160,0.85)'; g.fillRect(Math.round(z.x) - 3, z.y - 70, 6, 140); g.fillStyle = '#ffffff'; g.fillRect(Math.round(z.x) - 1, z.y - 70, 2, 140); } }
    }
    // los ojos arden durante el acertijo y en la segunda fase
    if (e.state === 'riddle' || e.state === 'judge' || e.phase === 2) { g.fillStyle = e.state === 'riddle' ? '#bff4ff' : '#ffb060'; g.fillRect(Math.round(e.x + e.face * 72), Math.round(e.y - 118 + (e.state === 'riddle' ? -6 : 0)), 3, 2); }
  }
  // lo que pide la Esfinge, arriba en la pantalla (siempre a la vista, también en el celular)
  function drawHud(ctx, V) {
    const asks = (G.hazards || []).filter(z => z.k === 'ask'); if (!asks.length) return; const u = V.s, cx = Math.round(V.LW / 2), y = 64;
    ctx.save(); ctx.setTransform(u, 0, 0, u, 0, 0); ctx.imageSmoothingEnabled = false;
    const w = 40 + asks.length * 26; ctx.fillStyle = 'rgba(14,8,6,0.78)'; ctx.fillRect(cx - w / 2, y - 4, w, 26); ctx.fillStyle = '#e8b54d'; ctx.fillRect(cx - w / 2, y - 4, w, 1); ctx.fillRect(cx - w / 2, y + 21, w, 1);
    Pix.text(ctx, 'PIDE', cx - w / 2 + 6, y + 5, { col: '#ffe9a8', outline: '#140c14' });
    asks.forEach((z, i) => { const x = cx - w / 2 + 44 + i * 26, plate = (G.hazards || []).find(q => q.k === 'plate' && q.max === z.max), lit = plate && plate.boom === true;
      ctx.fillStyle = lit ? 'rgba(140,230,255,0.5)' : 'rgba(255,220,140,0.25)'; ctx.fillRect(x - 10, y - 1, 20, 20); ctx.save(); ctx.translate(x, y + 9); ctx.scale(1.4, 1.4); glyph(ctx, z.max, 0, 0, lit ? '#ffffff' : '#ffe9a8'); ctx.restore(); });
    ctx.restore();
  }
  // tormenta de arena en la segunda fase (adorno: cada aparato lo hace)
  function cosmetic() { const e = G.boss; if (!e || e.kind !== 'sphinx' || e.phase !== 2 || e.state === 'die') return; const R = G.room;
    for (let k = 0; k < 2; k++) FX.cpart({ x: R.bounds[0] - 10, y: rr(R.bounds[2], R.bounds[3]), z: rr(0, 60), vx: rr(160, 260), vy: rr(-10, 10), vz: rr(-6, 6), g: 0, life: rr(2, 3), col: pick(['rgba(255,220,150,0.6)', 'rgba(220,170,100,0.55)']), streak: true, floor: false, drag: 1 }); }
  return { start, step, update, drawLow, drawHud, cosmetic, HP };
})();
