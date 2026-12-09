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
   ========================================================================= */
const Reglas = (() => {
  const G = Game.G;
  let warned = {};
  /* ---------- amueblar (los dos aparatos igual) ---------- */
  function furnish(R, sp, F, q) {
    R.sands = null; G.rootT = 3.5; for (const h of G.heroes) { h.sink = 0; h.rooted = 0; h.inSand = false; }
    const fightish = sp.kind === 'fight' || (sp.kind === 'meet' && sp.role === 'prisionero');
    if (F.world === 'egipto' && fightish) {
      const n = q() < 0.5 ? 2 : 3, list = [];
      for (let i = 0; i < 60 && list.length < n; i++) { const z = { x: Math.round(120 + q() * (R.RW - 240)), y: Math.round(R.bounds[2] + 60 + q() * (R.bounds[3] - R.bounds[2] - 110)), rx: Math.round(44 + q() * 18), ry: Math.round(17 + q() * 6) };
        if (Math.abs(z.x - R.RW / 2) < 70) continue; if (list.some(o => Math.abs(o.x - z.x) < o.rx + z.rx + 20 && Math.abs(o.y - z.y) < o.ry + z.ry + 20)) continue;
        if ((R.pools || []).some(p => Math.abs(p.x - z.x) < p.rx + z.rx + 10 && Math.abs(p.y - z.y) < p.ry + z.ry + 10)) continue; list.push(z); }
      R.sands = list; paintSands(R);
    }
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
  // adornos (cada aparato): arena que salpica alrededor del que se hunde
  function cosmetic() {
    for (const h of G.heroes) { if (h.sink > 0.08 && Math.random() < 0.5) FX.cpart({ x: h.x + rr(-9, 9), y: h.y + rr(-2, 3), z: 1, vx: rr(-14, 14), vy: rr(-4, 4), vz: rr(10, 34), g: 160, life: 0.5, col: pick(['#d8b070', '#a07840', '#f0d090']), size: 1, floor: true, drag: 1 });
      if (h.rooted > 0 && Math.random() < 0.2) FX.cpart({ x: h.x + rr(-8, 8), y: h.y, z: rr(4, 20), vx: 0, vy: 0, vz: -rr(4, 10), g: 40, life: 0.6, col: pick(['#7ccf5a', '#a8b848']), size: 1, floor: true, drag: 1 }); }
  }
  // velocidad: la arena frena (más cuanto más hundido) y las raíces sujetan
  const prevSpd = Game.heroSpd;
  Game.heroSpd = h => (prevSpd ? prevSpd(h) : 1) * (h.rooted > 0 ? 0 : 1) * (h.inSand || h.sink > 0 ? 0.72 * (1 - 0.55 * (h.sink || 0)) : 1);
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
    return out;
  }
  return { furnish, step, cosmetic, drawLow, depthItems, inSand, reset() { warned = {}; } };
})();
