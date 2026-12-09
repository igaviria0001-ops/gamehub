/* =========================================================================
   LAS REGLAS DE CADA MUNDO — cada mundo castiga al que pelea sin moverse,
   cada uno a su manera:
   · Egipto: arena movediza. En las salas de pelea hay pozos de arena que se
     arremolina; quedarse quieto encima hunde (cada vez más lento) y al fondo
     muerde. Rodar saca de un tirón. A las criaturas también las frena.
   · Angkor: la selva atrapa. Mientras dura la pelea, las raíces brotan bajo
     los pies de un héroe (el suelo se agrieta un momento antes): si no se
     aparta, lo enredan y lo hieren; rodar lo suelta. Las raíces se quedan un
     rato como matorral que estorba el paso, y si la sala se alarga brotan
     más seguido.
   Las raíces viajan en línea como peligros (k:'root'); el hundimiento va en
   la instantánea de cada héroe.
   Fase 11 — los pisos de arriba:
   · Andes: ráfagas de viento de lado. Un aviso (polvo y flechas en el borde)
     y luego 3 s de viento que empuja a todos, tuerce las flechas y alarga la
     rodada a favor del viento.
   · Norte: el frío congela al que se queda quieto lejos del fuego; moverse o
     acercarse a una canasta de fuego calienta. Congelado no se mueve hasta
     rodar (y duele un poco).
   · Persia: columnas de espejitos en las salas de pelea; las flechas rebotan
     en ellas y salen más fuertes (hasta tres rebotes).
   · La Cima: gravedad baja. La rodada se vuelve un salto largo (por el aire
     no te tocan) y todo lo que vuela cae más despacio.
   ========================================================================= */
const Reglas = (() => {
  const G = Game.G;
  let warned = {};
  /* ---------- amueblar (los dos aparatos igual) ---------- */
  function furnish(R, sp, F, q) {
    R.sands = null; R.mpillars = null; G.rootT = 3.5; G.wind = null; G.windT = 4.5; FX.lowG = R.id === 'cima'; for (const h of G.heroes) { h.sink = 0; h.rooted = 0; h.inSand = false; h.cold = 0; h.frozen = 0; h.leap = 0; }
    const fightish = sp.kind === 'fight' || (sp.kind === 'meet' && sp.role === 'prisionero');
    if (F.world === 'egipto' && fightish) {
      const n = q() < 0.5 ? 2 : 3, list = [];
      for (let i = 0; i < 60 && list.length < n; i++) { const z = { x: Math.round(120 + q() * (R.RW - 240)), y: Math.round(R.bounds[2] + 60 + q() * (R.bounds[3] - R.bounds[2] - 110)), rx: Math.round(44 + q() * 18), ry: Math.round(17 + q() * 6) };
        if (Math.abs(z.x - R.RW / 2) < 70) continue; if (list.some(o => Math.abs(o.x - z.x) < o.rx + z.rx + 20 && Math.abs(o.y - z.y) < o.ry + z.ry + 20)) continue;
        if ((R.pools || []).some(p => Math.abs(p.x - z.x) < p.rx + z.rx + 10 && Math.abs(p.y - z.y) < p.ry + z.ry + 10)) continue; list.push(z); }
      R.sands = list; paintSands(R);
    }
    if (F.world === 'persia' && fightish) { // columnas de espejitos (las flechas rebotan)
      const n = q() < 0.5 ? 2 : 3, list = [];
      for (let i = 0; i < 60 && list.length < n; i++) { const z = { x: Math.round(110 + q() * (R.RW - 220)), y: Math.round(R.bounds[2] + 50 + q() * (R.bounds[3] - R.bounds[2] - 100)), r: 9 };
        if (Math.abs(z.x - R.RW / 2) < 80) continue; if (list.some(o => Math.hypot(o.x - z.x, o.y - z.y) < 90)) continue;
        if ((R.pools || []).some(p => Math.abs(p.x - z.x) < p.rx + 26 && Math.abs(p.y - z.y) < p.ry + 22)) continue; list.push(z); }
      R.mpillars = list; R.solids = R.solids || [];
      for (const z of list) { R.props.push({ x: z.x, y: z.y, img: mirrorPillar(), ox: 12, oy: 58, shadow: 11 }); R.solids.push({ x0: z.x - 9, y0: z.y - 6, x1: z.x + 9, y1: z.y + 3 }); }
    }
  }
  /* columna de espejitos persa (ayeneh-kari): facetas de espejo, base y capitel de oro */
  let mpImg = null;
  function mirrorPillar() {
    if (mpImg) return mpImg; const C = (n, i) => Pal.c(n, i);
    return (mpImg = Pix.bake(24, 60, g => { g.translate(12, 58);
      g.fillStyle = C('gold', 2); g.fillRect(-10, -5, 20, 5); g.fillStyle = C('gold', 4); g.fillRect(-10, -5, 20, 1); g.fillStyle = C('cobalt', 1); g.fillRect(-8, -8, 16, 3);
      g.fillStyle = C('mirror', 1); g.fillRect(-7, -48, 14, 40);
      for (let y = -48; y < -8; y += 3) for (let x = -7 + ((y / 3) & 1); x < 7; x += 3) { const k = (x * 7 + y * 13) & 3; g.fillStyle = C('mirror', k === 0 ? 3 : k === 1 ? 2 : k === 2 ? 1 : 0); g.fillRect(x, y, 2, 2); }
      g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(-6, -46, 2, 36); g.fillStyle = 'rgba(20,30,60,0.35)'; g.fillRect(3, -48, 4, 40);
      g.fillStyle = C('gold', 3); g.fillRect(-10, -54, 20, 6); g.fillStyle = C('gold', 5); g.fillRect(-10, -54, 20, 1); g.fillStyle = C('tile', 3); g.fillRect(-8, -52, 16, 2);
      g.fillStyle = C('gold', 4); g.beginPath(); g.moveTo(-6, -54); g.quadraticCurveTo(0, -62, 6, -54); g.closePath(); g.fill(); },
      { pal: Pal.set('gold', 'cobalt', 'mirror', 'tile'), dither: 0, outline: true, rim: 0.4 }));
  }
  function paintSands(R) {
    const g = R.bg.getContext('2d');
    for (const z of R.sands) {
      g.save(); g.translate(z.x, z.y); g.scale(1, z.ry / z.rx);
      const gr = g.createRadialGradient(0, 0, 2, 0, 0, z.rx + 6); gr.addColorStop(0, 'rgb(120,78,34)'); gr.addColorStop(0.35, 'rgb(168,118,58)'); gr.addColorStop(0.8, 'rgb(208,160,92)'); gr.addColorStop(1, 'rgba(214,170,104,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, z.rx + 6, 0, TAU); g.fill();
      // espiral de arena que se arremolina hacia el centro
      g.strokeStyle = 'rgba(90,56,20,0.55)'; g.lineWidth = 1.4;
      for (let k = 0; k < 3; k++) { g.beginPath(); for (let a = 0; a < TAU * 1.6; a += 0.12) { const r = z.rx * (1 - a / (TAU * 1.7)); g.lineTo(Math.cos(a + k * 2.1) * r, Math.sin(a + k * 2.1) * r); } g.stroke(); }
      g.strokeStyle = 'rgba(240,206,140,0.35)'; g.lineWidth = 1;
      for (let k = 0; k < 3; k++) { g.beginPath(); for (let a = 0.3; a < TAU * 1.5; a += 0.12) { const r = z.rx * (1 - a / (TAU * 1.7)) + 2; g.lineTo(Math.cos(a + k * 2.1) * r, Math.sin(a + k * 2.1) * r); } g.stroke(); }
      g.fillStyle = 'rgb(70,42,16)'; g.beginPath(); g.arc(0, 0, 4, 0, TAU); g.fill(); g.restore();
      // piedritas al borde
      for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + 0.3; g.fillStyle = i % 2 ? '#8a6a40' : '#e8c890'; g.fillRect(Math.round(z.x + Math.cos(a) * (z.rx + 4)), Math.round(z.y + Math.sin(a) * (z.ry + 2)), 2, 1); }
    }
  }
  const inSand = (o, R) => R.sands && R.sands.find(z => ((o.x - z.x) / z.rx) ** 2 + ((o.y - z.y) / z.ry) ** 2 < 1);
  /* ---------- cada cuadro (anfitrión) ---------- */
  function step(sim) {
    const R = G.room; if (!R || !R.node) return;
    windStep(R, sim); coldStep(R, sim); mirrorStep(R, sim); leapStep(R, sim);
    if (R.sands) {
      for (const h of G.heroes) { if (h.down || h.fly || h.vault) { h.sink = 0; continue; }
        const z = inSand(h, R); h.inSand = !!z;
        if (!z) { h.sink = Math.max(0, (h.sink || 0) - sim * 2); continue; }
        if (h.dash > 0) { if (h.sink > 0.3) FX.burst(h.x, h.y, 4, 10, ['#d8b070', '#a07840'], 70, { g: 200 }); h.sink = 0; continue; }
        if (G.ctrl[h.id] === 'ai' && h.sink > 0.55 && h.dashCd <= 0) { const a = rr(0, TAU); Game.dodge(h, Math.cos(a), Math.sin(a)); continue; }
        const v = Math.hypot(h.vx, h.vy); h.sink = clamp((h.sink || 0) + (v < 40 ? sim * 0.65 : -sim * 0.35), 0, 1);
        if (h.sink > 0.35 && !warned.sand) { warned.sand = true; FX.text(h.x, h.y - 80, '¡LA ARENA HUNDE AL QUE SE QUEDA QUIETO!', '#ffd890', true); }
        if (h.sink >= 1) { h.sinkHurt = (h.sinkHurt || 0) - sim; if (h.sinkHurt <= 0) { h.sinkHurt = 1; if (Game.hurtHero(h, 0.07, { x: h.x, y: h.y - 1 })) FX.text(h.x, h.y - 70, '¡RUEDA PARA SALIR!', '#ffd890'); } }
      }
      for (const e of G.foes) if (!e.boss && e.state !== 'die' && inSand(e, R)) e.slow = Math.max(e.slow || 0, 0.12);
    }
    if (G.floor && G.floor.world === 'angkor' && G.roomWaves && !G.cleared && Game.live().length) {
      G.rootT = (G.rootT == null ? 4 : G.rootT) - sim;
      if (G.rootT <= 0) { const hs = G.heroes.filter(h => !h.down); if (hs.length) { const h = pick(hs); G.hazards = G.hazards || [];
          G.hazards.push({ k: 'root', x: clamp(h.x + h.vx * 0.25, R.bounds[0] + 10, R.bounds[1] - 10), y: clamp(h.y + h.vy * 0.25, R.bounds[2] + 10, R.bounds[3] - 6), r: 17, t: 0, T: 1.05, max: 12, boom: false });
          if (!warned.root) { warned.root = true; FX.text(h.x, h.y - 84, '¡LA SELVA ATRAPA AL QUE SE QUEDA QUIETO!', '#b8f08a', true); } }
        G.rootT = Math.max(2.3, 6.2 - (G.rt || 0) * 0.07) * rr(0.8, 1.2); }
    }
    if (G.hazards) for (const z of G.hazards) if (z.k === 'root') {
      z.t += sim;
      if (!z.boom && z.t >= z.T) { z.boom = true; G.shake = Math.max(G.shake, 4); FX.burst(z.x, z.y, 4, 16, ['#6a4a30', '#4f7a2e', '#a8b848'], 110, { g: 220 });
        for (const h of G.heroes) if (!h.down && h.z < 6 && Math.hypot(h.x - z.x, (h.y - z.y) * 1.8) < z.r + 4 && h.inv <= 0) { if (Game.hurtHero(h, 0.1, { x: z.x, y: z.y - 1 })) { h.rooted = 1.3; FX.text(h.x, h.y - 70, '¡ENREDADO!', '#b8f08a'); } }
        z.solid = { x0: z.x - z.r + 3, y0: z.y - 7, x1: z.x + z.r - 3, y1: z.y + 2 }; if (R.solids) R.solids.push(z.solid); }
      if (z.t > z.max) { z.dead = true; if (z.solid && R.solids) R.solids = R.solids.filter(s => s !== z.solid); FX.burst(z.x, z.y, 6, 10, ['#6a4a30', '#8a6a40'], 50, { g: 160 }); }
    }
    for (const h of G.heroes) if (h.rooted > 0) { h.rooted -= sim; if (h.dash > 0 || h.down) { if (h.dash > 0) FX.burst(h.x, h.y, 6, 10, ['#6a4a30', '#4f7a2e'], 80, { g: 200 }); h.rooted = 0; } }
    if (G.hazards && G.cleared) for (const z of G.hazards) if (z.k === 'root' && z.max > z.t + 2) z.max = z.t + 2; // al despejar se secan
  }
  const fighting = () => !!(G.roomWaves && !G.cleared && Game.live().length);
  // aviso de una regla, centrado sobre los dos (que no se salga de la pantalla)
  const hint = (s, col) => { const m = Game.mid(); FX.text(m.x, Math.min(G.heroes[0].y, G.heroes[1].y) - 92, s, col, true); };
  /* ---------- Andes: el viento ---------- */
  function windStep(R, sim) {
    if (R.id !== 'andes' || R.gorge) { G.wind = null; return; } // en la quebrada del Amaru no sopla: la pelea ya tiene bastante
    if (!G.wind) { if (!fighting()) return; G.windT = (G.windT == null ? 5 : G.windT) - sim; if (G.windT <= 0) G.wind = { dir: rnd() < 0.5 ? -1 : 1, t: 0, warn: 1.1, T: 3.2 }; return; }
    const W = G.wind; W.t += sim; const on = W.t > W.warn && W.t < W.warn + W.T, f = W.dir;
    if (on) {
      if (!warned.wind) { warned.wind = true; hint('¡VIENTO! TUERCE FLECHAS Y EMPUJA', '#e8f4ff'); }
      for (const h of G.heroes) if (!h.down && !h.fly) { const with_ = Math.sign(h.vx) === f, push = h.dash > 0 ? (with_ ? 230 : 60) : h.z > 4 ? 170 : 44; h.x += f * push * sim; }
      for (const e of G.foes) if (!e.boss && e.state !== 'die' && !e.inert) e.x += f * (Game.brute(e) ? 14 : 36) * sim;
      for (const s of G.shots) { if (s.k === 'arrow') s.vx += f * 480 * sim; else if (s.k === 'flask' || s.k === 'crystal') { s.tx += f * 50 * sim; s.x0 += f * 30 * sim; } }
    }
    if (W.t > W.warn + W.T) { G.wind = null; G.windT = rr(5, 8); }
  }
  /* ---------- Norte: el frío ---------- */
  function coldStep(R, sim) {
    if (R.id !== 'norte') { // fuera del norte no hay frío, pero el aliento del Amaru también congela: se derrite solo o rodando
      for (const h of G.heroes) { h.cold = 0; if (!(h.frozen > 0)) continue; if (h.down) { h.frozen = 0; continue; } h.frozen -= sim;
        if (h.dash > 0) { h.frozen = 0; FX.play('shatter', { x: h.x, y: h.y }); } else if (G.ctrl[h.id] === 'ai' && h.frozen > 0.2 && h.dashCd <= 0) Game.dodge(h, rr(-1, 1), rr(-1, 1)); }
      return; }
    const fires = R.props.filter(p => p.fire);
    for (const h of G.heroes) { if (h.down) { h.cold = 0; h.frozen = 0; continue; }
      const warm = fires.some(p => Math.hypot(p.x - h.x, (p.y - h.y) * 1.4) < (p.fire === 'camp' ? 70 : 50)), still = Math.hypot(h.vx, h.vy) < 35 && h.dash <= 0;
      if (h.frozen > 0) { h.frozen -= sim; if (h.dash > 0) { h.frozen = 0; FX.play('shatter', { x: h.x, y: h.y }); } continue; }
      h.cold = clamp((h.cold || 0) + (warm ? -sim * 0.9 : still && fighting() ? sim * 0.21 : -sim * 0.28), 0, 1);
      if (h.cold > 0.55 && !warned.cold) { warned.cold = true; hint('¡QUIETO TE CONGELAS! MUÉVETE O BUSCA EL FUEGO', '#c8eeff'); }
      if (h.cold >= 1) { h.frozen = 1.3; h.cold = 0.55; FX.text(h.x, h.y - 70, '¡CONGELADO! · RUEDA', '#c8eeff'); Game.hurtHero(h, 0.06, { x: h.x, y: h.y - 1 }); h.inv = 0; G.shake = Math.max(G.shake, 3); }
      if (G.ctrl[h.id] === 'ai' && h.frozen > 0.2 && h.dashCd <= 0) Game.dodge(h, rr(-1, 1), rr(-1, 1)); }
  }
  /* ---------- Persia: las flechas rebotan en las columnas de espejos ---------- */
  function mirrorStep(R, sim) {
    if (!R.mpillars) return;
    for (const s of G.shots) { if (s.k !== 'arrow') continue;
      for (const P of R.mpillars) { const fy = s.y + 30, dx = s.x - P.x, dy = (fy - P.y) * 1.4, d = Math.hypot(dx, dy); if (d > P.r + 2 || (s.bounces || 0) >= 3 || s.lastP === P && G.time - (s.lastPT || 0) < 0.15) continue;
        const nx = dx / (d || 1), ny = dy / (d || 1), dot = s.vx * nx + s.vy * ny; if (dot >= 0) continue;
        s.vx -= 2 * dot * nx; s.vy -= 2 * dot * ny * 0.7; s.x = P.x + nx * (P.r + 3); s.bounces = (s.bounces || 0) + 1; s.lastP = P; s.lastPT = G.time; s.power *= 1.3; s.crit = true; s.life = Math.max(s.life, 0.5); s.hitSet = new Set();
        FX.play('mirror', { x: P.x, y: P.y, z: 30, n: s.bounces }); if (!warned.mirror) { warned.mirror = true; hint('¡LAS FLECHAS REBOTAN EN LOS ESPEJOS!', '#d8f0ff'); } } }
  }
  /* ---------- la Cima: la rodada es un salto largo ---------- */
  function leapStep(R, sim) {
    for (const h of G.heroes) { if (!(h.leap > 0)) continue; h.leap -= sim; if (h.vault || h.fly) { h.leap = 0; continue; }
      const p = 1 - h.leap / 0.44; h.z = Math.sin(clamp(p, 0, 1) * PI) * 22; if (h.leap <= 0) { h.leap = 0; h.z = 0; FX.play('land', { x: h.x, y: h.y }); } }
  }
  // adornos (cada aparato): arena que salpica alrededor del que se hunde
  function cosmetic() {
    windFx(1 / 60);
    if (G.room && G.room.mpillars && Math.random() < 0.08) { const P = pick(G.room.mpillars); FX.cpart({ sh: 'star', x: P.x + rr(-6, 6), y: P.y + 1, z: rr(14, 50), vx: 0, vy: 0, vz: 0, g: 0, col: pick(['#ffffff', '#d8f0ff']), add: true, life: rr(0.3, 0.6), floor: false, ph: rnd() * 9 }); }
    for (const h of G.heroes) { if (h.sink > 0.08 && Math.random() < 0.5) FX.cpart({ x: h.x + rr(-9, 9), y: h.y + rr(-2, 3), z: 1, vx: rr(-14, 14), vy: rr(-4, 4), vz: rr(10, 34), g: 160, life: 0.5, col: pick(['#d8b070', '#a07840', '#f0d090']), size: 1, floor: true, drag: 1 });
      if (h.cold > 0.35 && !h.down && Math.random() < 0.08 + h.cold * 0.1) FX.cpart({ sh: 'puff', x: h.x + h.face * 6, y: h.y, z: 36, vx: h.face * 10, vy: 0, vz: 8, g: 0, r: 1, r1: 3, col: '#e8f4ff', al: 0.6, life: 0.6, floor: false, drag: 0.95 });
      if (h.frozen > 0 && Math.random() < 0.3) FX.cpart({ sh: 'star', x: h.x + rr(-9, 9), y: h.y, z: rr(4, 44), vx: 0, vy: 0, vz: 0, g: 0, col: '#ffffff', add: true, life: 0.4, floor: false, ph: rnd() * 9 });
      if (h.rooted > 0 && Math.random() < 0.2) FX.cpart({ x: h.x + rr(-8, 8), y: h.y, z: rr(4, 20), vx: 0, vy: 0, vz: -rr(4, 10), g: 40, life: 0.6, col: pick(['#7ccf5a', '#a8b848']), size: 1, floor: true, drag: 1 }); }
  }
  // velocidad: la arena frena (más cuanto más hundido), las raíces sujetan, el hielo congela y el frío entorpece
  const prevSpd = Game.heroSpd;
  Game.heroSpd = h => (prevSpd ? prevSpd(h) : 1) * (h.rooted > 0 || h.frozen > 0 ? 0 : 1) * (h.inSand || h.sink > 0 ? 0.72 * (1 - 0.55 * (h.sink || 0)) : 1) * (1 - 0.25 * Math.max(0, (h.cold || 0) - 0.5));
  // el viento en las ráfagas (cada aparato): polvo y rayas que cruzan la sala
  function windFx(real) {
    const W = G.wind, R = G.room; if (!W || !R) return; const on = W.t > W.warn && W.t < W.warn + W.T, B = FX.budget;
    const n = on ? 26 : W.t < W.warn ? 4 : 0;
    if (Math.random() < n * real * B * 2) { const x0 = W.dir > 0 ? R.bounds[0] - 30 : R.bounds[1] + 30; FX.cpart({ sh: 'spark', x: x0, y: rr(R.bounds[2], R.bounds[3]), z: rr(2, 60), vx: W.dir * rr(380, 520), vy: rr(-10, 10), vz: rr(-6, 6), g: 0, col: pick(['#ffffff', '#e8f0ff', '#f0e8d0']), add: true, life: rr(0.8, 1.3), drag: 1, floor: false }); }
    if (on && Math.random() < 10 * real * B) FX.cpart({ x: rr(R.bounds[0], R.bounds[1]), y: rr(R.bounds[2], R.bounds[3]), z: 1, vx: W.dir * rr(120, 200), vy: rr(-10, 10), vz: rr(10, 30), g: 80, col: pick(['#c8a870', '#a88c70', '#e8d090']), size: 1, life: rr(0.5, 1), drag: 0.98 });
  }
  /* ---------- dibujo ---------- */
  // en el suelo: ondas de la arena y el aviso de las raíces (grietas que se abren)
  function drawLow(ctx, V, sx, sy) {
    const R = G.room, T = G.rt || 0; if (!R) return;
    if (R.sands) for (const z of R.sands) for (let k = 0; k < 3; k++) { const p = ((T * 0.35 + k / 3) % 1), rx = z.rx * (1 - p), a = 0.35 * Math.sin(p * PI);
      ctx.strokeStyle = `rgba(250,220,160,${a})`; ctx.lineWidth = Math.max(1, V.s * 0.8); ctx.beginPath(); ctx.ellipse(sx(z.x), sy(z.y), rx * V.s, rx * z.ry / z.rx * V.s, 0, 0, TAU); ctx.stroke(); }
    if (G.hazards) for (const z of G.hazards) if (z.k === 'root' && !z.boom) { const p = clamp(z.t / z.T, 0, 1);
      ctx.fillStyle = `rgba(30,18,8,${0.25 + 0.35 * p})`; ctx.beginPath(); ctx.ellipse(sx(z.x), sy(z.y), z.r * V.s * (0.5 + 0.5 * p), z.r * 0.45 * V.s * (0.5 + 0.5 * p), 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = `rgba(200,255,140,${0.4 + 0.4 * Math.sin(T * 20)})`; ctx.lineWidth = Math.max(1, V.s); ctx.beginPath();
      for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.4; ctx.moveTo(sx(z.x), sy(z.y)); ctx.lineTo(sx(z.x + Math.cos(a) * z.r * p), sy(z.y + Math.sin(a) * z.r * 0.45 * p)); } ctx.stroke(); }
  }
  // las raíces que brotaron (cosas con altura: se ordenan con el resto)
  let rootImg = null;
  function rootSprite() {
    if (rootImg) return rootImg;
    const C = (n, i) => Pal.c(n, i);
    rootImg = [0, 1].map(k => Pix.bake(44, 40, g => { g.translate(22, 38); const q = mulberry(17 + k * 5);
      for (let i = 0; i < 7; i++) { let x = (q() - 0.5) * 26, y = 0, a = -PI / 2 + (q() - 0.5) * 1.6; const w0 = 3 + q() * 2.5;
        for (let s = 0; s < 9; s++) { const w = w0 * (1 - s / 10); const nx = x + Math.cos(a) * 3.6, ny = y + Math.sin(a) * 3.6; g.strokeStyle = C('bark', 0); g.lineWidth = w + 1.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke();
          g.strokeStyle = C('bark', 2 + (s % 2)); g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(nx, ny); g.stroke(); x = nx; y = ny; a += (q() - 0.5) * 0.7 + (x > 0 ? 0.08 : -0.08); }
        if (q() < 0.6) { g.fillStyle = C('moss', 3 + (i % 2)); g.beginPath(); g.ellipse(x, y, 3, 1.8, a, 0, TAU); g.fill(); } }
      g.fillStyle = C('moss', 2); for (let i = 0; i < 8; i++) g.fillRect(Math.round((q() - 0.5) * 30), Math.round(-q() * 6), 2, 1);
    }, { pal: Pal.set('bark', 'moss'), dither: 0.2, outline: true, rim: 0.3 }));
    return rootImg;
  }
  function depthItems() {
    const out = []; if (!G.hazards) return out;
    for (const z of G.hazards) if (z.k === 'root' && (z.boom || z.t >= z.T)) { const grow = clamp((z.t - z.T) / 0.18, 0, 1), fade = clamp((z.max - z.t) / 1.2, 0, 1);
      out.push({ y: z.y, draw: img => { const s = rootSprite()[Math.round(z.x) % 2]; img(s, z.x, z.y, 22, 38, fade * (0.25 + 0.75 * grow)); } }); }
    for (const h of G.heroes) if (h.rooted > 0 && !h.down) out.push({ y: h.y + 1, draw: img => img(rootSprite()[1], h.x, h.y + 4, 22, 38, Math.min(1, h.rooted * 2) * 0.9) });
    for (const h of G.heroes) if (h.frozen > 0 && !h.down && typeof Poderes !== 'undefined') out.push({ y: h.y + 1, draw: img => img(Poderes.iceImg(), h.x, h.y + 3, 22, 28, Math.min(1, h.frozen * 3)) });
    return out;
  }
  return { furnish, step, cosmetic, drawLow, depthItems, inSand, reset() { warned = {}; } };
})();
