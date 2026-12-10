/* =========================================================================
   PODERES Y EFECTOS (fase 9 · Gráficos IV) — cómo se ve todo lo que pega.
   · Golpes: destello de cuatro puntas, chispas con estela, pedazos del color
     de la criatura; el crítico abre un tajo de luz. El golpe toma el color del
     Patrono del don de ataque.
   · Especiales de los cuatro oficios con anticipación, impacto y resto:
     Muro de escudo (domo de luz con rosetas), Lluvia de flechas (andanada que
     sube, círculo de puntería, flechas clavadas), Caldero (círculo alquímico,
     vapor, motas que curan) y Torbellino (dos medialunas que giran).
   · Los siete estados con su capa: llamas, agua, chispas, raíces, hielo,
     ondas y maldición. Reacciones con luz que ilumina la sala.
   · Caídas: las criaturas se deshacen en sus propios pixeles (barro en
     pedazos, arena que vuela, piedra, ceniza); los jefes se rajan de luz.
   · Botín que brilla, rayo de rareza, subir de nivel, auras míticas.
   Todo lo que sale del estado (héroes, criaturas) lo dibuja cada aparato por
   su cuenta; lo que pasa una vez viaja como receta (FX.play) en línea.
   ========================================================================= */
const Poderes = (() => {
  const PC = { sol: '#ffc24a', marea: '#45c4ea', tormenta: '#a8d8ff', raiz: '#7ccf5a', escarcha: '#c4f2ff', eco: '#f28ad8', sombra: '#a274e8' };
  const PRGB = {}; for (const k in PC) PRGB[k] = Col.hex(PC[k]);
  const S = {}; let ready = false;
  let decals = [], overs = [], blooms = [], dt = 0.016;
  const bloom = (x, y, r, c, a, life) => { if (blooms.length > 40) blooms.shift(); blooms.push({ x, y, r, c, a, t: 0, life }); };
  const GG = () => Game.G;
  const hgt = e => (Game.FOE[e.kind] || {}).markY || (e.boss ? 86 : 50);
  const patOf = (h, slot) => { if (typeof Dones === 'undefined' || !h || (h.id !== 0 && h.id !== 1)) return null; const d = Dones.has(h, slot); return d && !d.duo ? d.p : null; };
  const eqOf = h => { const G = GG(); return G.eq && G.eq[h.id] || {}; };
  const rarOf = (h, slot) => { const it = eqOf(h)[slot]; return it ? it.rar || 0 : -1; };
  const MYTH = ['#ff6fd8', '#c98cff', '#5a8dff'];
  const mythCol = t => { const k = (Math.sin(t * 2.2) + 1) / 2; return Col.mix(Col.hex(MYTH[0]), Col.hex(MYTH[2]), k); };

  /* ---------- dibujos chicos que se hornean una vez ---------- */
  function tongue(g, x, y, w, h, lean) { g.beginPath(); g.moveTo(x - w, y); g.quadraticCurveTo(x - w * 1.1, y - h * 0.55, x + lean, y - h); g.quadraticCurveTo(x + w * 1.1, y - h * 0.55, x + w, y); g.closePath(); g.fill(); }
  function init() {
    if (ready) return; ready = true; if (typeof Ascension !== 'undefined') Ascension.init();
    // llamas chicas (sobre las criaturas que arden)
    S.flame = [0, 1, 2, 3, 4, 5].map(f => Pix.bake(9, 14, g => { const q = mulberry(f * 7 + 3), l = Math.sin(f / 6 * TAU) * 1.4;
      g.fillStyle = '#c8381a'; tongue(g, 4.5, 13.5, 3.8, 11 + q() * 2, l); g.fillStyle = '#ff8a24'; tongue(g, 4.5, 13.5, 2.8, 8.5 + q() * 1.5, l * 0.7);
      g.fillStyle = '#ffd860'; tongue(g, 4.5, 13.5, 1.7, 5.5 + q(), l * 0.3); g.fillStyle = '#fff6d0'; g.fillRect(4, 10, 1, 3); }, { dither: 0, outline: false, alpha: 110 }));
    // raíces que enredan (tres cuadros: brotan)
    const leaf = Col.ramp('#4f8a2a', 5, { lo: 0.08, hi: 0.72 }), wood = Col.ramp('#6a4424', 4, { lo: 0.08, hi: 0.5 });
    S.roots = [0, 1, 2].map(f => Pix.bake(42, 36, g => { const q = mulberry(11 + f), k = (f + 1) / 3, by = 29; g.lineCap = 'round';
      const vine = (x0, top, sw, ph) => { const pts = []; for (let t = 0; t <= 1.001; t += 0.1) pts.push([x0 + Math.sin(t * 5 + ph) * sw * t, by + 2 - (by + 2 - top) * t]);
        for (const [lw, c] of [[3.2, wood[0]], [2.2, leaf[1]], [1, leaf[3]]]) { g.strokeStyle = Col.str(c); g.lineWidth = lw; g.beginPath(); pts.forEach(([x, y], i2) => (i2 ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); }
        if (k > 0.4) { const [lx, ly] = pts[Math.round(pts.length * 0.6)]; g.fillStyle = Col.str(leaf[3]); g.beginPath(); g.ellipse(lx + 2, ly, 2.6, 1.3, -0.5, 0, TAU); g.fill(); g.fillStyle = Col.str(leaf[4]); g.fillRect(lx + 1, ly - 1, 2, 1); } };
      for (let i = 0; i < 7; i++) { const a0 = PI * (0.08 + i * 0.14), x0 = 21 + Math.cos(a0) * 16, top = by - (8 + q() * 18) * k; vine(x0, top, 3 + q() * 3, q() * 6); }
      g.strokeStyle = Col.str(wood[1]); g.lineWidth = 3.4; g.beginPath(); g.ellipse(21, by, 17, 4.5 * k + 1.5, 0, 0.12, PI - 0.12); g.stroke();
      g.strokeStyle = Col.str(leaf[2]); g.lineWidth = 1.6; g.beginPath(); g.ellipse(21, by - 0.6, 16, 4 * k + 1.5, 0, 0.3, PI - 0.3); g.stroke();
      for (let i = 0; i < 4 * k; i++) { g.fillStyle = Col.str(leaf[4]); g.fillRect(8 + i * 8 + q() * 3, by + 2 + q() * 2, 2, 1); }
    }, { pal: leaf.concat(wood), dither: 0, outline: 'dark', rim: 0.35 }));
    // costra de hielo a los pies (dos variantes)
    const ice = Col.ramp('#8fd8f0', 6, { lo: 0.25, hi: 0.98, shift: 8 });
    S.ice = [0, 1].map(f => Pix.bake(44, 30, g => { const q = mulberry(31 + f * 9);
      for (let i = 0; i < 9; i++) { const x = 6 + i * 4 + (q() - 0.5) * 3, h = 8 + q() * 16 * (1 - Math.abs(i - 4) / 6), w = 2.5 + q() * 2, lean = (q() - 0.5) * 6, y = 27 - Math.abs(i - 4) * 0.6;
        g.fillStyle = Col.str(ice[2]); g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + lean, y - h); g.lineTo(x + w, y); g.closePath(); g.fill();
        g.fillStyle = Col.str(ice[4]); g.beginPath(); g.moveTo(x - w * 0.2, y); g.lineTo(x + lean, y - h); g.lineTo(x + w * 0.7, y - 1); g.closePath(); g.fill(); }
      g.fillStyle = Col.str(ice[1]); g.beginPath(); g.ellipse(22, 27, 19, 3, 0, 0, TAU); g.fill(); g.fillStyle = Col.str(ice[5]); g.fillRect(9, 26, 6, 1); g.fillRect(25, 25, 4, 1);
    }, { pal: ice, dither: 0.3, outline: true, rim: 0.6, rimCol: [255, 255, 255] }));
    // flecha clavada (lo que queda de la lluvia)
    S.arrow = Pix.bake(5, 11, g => { g.fillStyle = '#7a5230'; g.fillRect(2, 3, 1, 8); g.fillStyle = '#f2ead8'; g.fillRect(1, 0, 1, 3); g.fillRect(3, 0, 1, 3); g.fillStyle = '#c8b8a0'; g.fillRect(2, 1, 1, 2); }, { dither: 0, outline: 'dark' });
    // esquirlas de cristal (el frasco de cristal que cubre al compañero)
    S.crys = [0, 1, 2].map(f => Pix.bake(7, 11, g => { g.fillStyle = '#9fe8ff'; g.beginPath(); g.moveTo(3.5, 0); g.lineTo(6.5, 4 + f); g.lineTo(3.5, 10.5); g.lineTo(0.5, 4 + f); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(3, 2, 1, 4); },
      { pal: Col.ramp('#7fd0ff', 5, { lo: 0.3, hi: 0.98 }), dither: 0, outline: true, rim: 0.5 }));
  }

  /* ---------- recetas (lo que pasa una vez) ---------- */
  const R = FX.recipe;
  // golpe: x,y (pie), h (altura), a (ángulo del golpe), f (criatura), b grande, c crítico, t chico, p Patrono
  R('hit', o => {
    const big = !!o.b, crit = !!o.c, tiny = !!o.t, col = o.p ? PC[o.p] : null, z = o.h || 22, x = o.x, y = o.y - z, a0 = o.a != null ? o.a : rnd() * TAU;
    const F = Game.FOE[o.f], cols = F ? F.cols : o.f === 'lamassu' ? ['#c8803a', '#e8b868', '#7a4a24'] : o.f === 'sphinx' ? ['#e8c890', '#c89a58', '#fff0c8'] : ['#c8b890', '#8a7a5a'];
    if (!tiny) { FX.cadd({ k: 'star', x: Math.round(x + rr(-2, 2)), y: Math.round(y + rr(-2, 2)), s: crit ? 19 : big ? 13 : 9, rot: rnd() < 0.5 ? 0 : PI / 4, c: col || (crit ? '#ffd23a' : '#ffe6b0'), life: crit ? 0.24 : big ? 0.17 : 0.12 });
      bloom(x, y, crit ? 34 : big ? 24 : 15, col || (crit ? '#ffd860' : '#fff0d0'), crit ? 1 : 0.8, crit ? 0.2 : 0.12); }
    const n = Math.round((tiny ? 1 : crit ? 10 : big ? 7 : 4) * (0.5 + FX.budget * 0.5));
    for (let i = 0; i < n; i++) { const a = a0 + rr(-0.9, 0.9), s = rr(110, 240) * (crit ? 1.25 : 1); FX.cpart({ sh: 'spark', x, y: o.y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.5, vz: rr(-20, 100), g: 320, col: col || (crit ? '#ffe070' : '#fff0c8'), add: true, life: rr(0.12, 0.3), drag: 0.86, floor: false }); }
    FX.cburst(o.x, o.y, z, tiny ? 2 : big ? 9 : 6, cols, 80, { g: 380 });
    if (big || crit) { FX.cadd({ k: 'ring', x: o.x, y: o.y, r0: 3, r1: crit ? 30 : 22, w: 2, col: crit ? 'rgba(255,230,120,A)' : 'rgba(255,236,190,A)', life: 0.25 });
      for (let i = 0; i < 2; i++) FX.cpart({ sh: 'puff', x: o.x + rr(-8, 8), y: o.y + 1, z: 2, vx: rr(-30, 30), vy: rr(-6, 6), vz: rr(4, 14), g: 0, r: 2, r1: 6, col: '#d8c8a8', al: 0.45, life: 0.5, drag: 0.9, floor: false }); }
    if (crit) FX.cadd({ k: 'cut', x: Math.round(x), y: Math.round(y), ang: a0 + PI / 2 + rr(-0.5, 0.5), L: 48, life: 0.22 });
    if (o.p && !tiny) patronSpray(o.p, o.x, o.y, z, crit ? 8 : 4);
    if (!tiny) FX.clight(x, o.y, crit ? 100 : big ? 64 : 36, col ? PRGB[o.p] : [255, 220, 160], crit ? 0.85 : 0.5, crit ? 0.2 : 0.1);
  });
  // chispas del Patrono (golpes con don, novas)
  function patronSpray(p, x, y, z, n) {
    for (let i = 0; i < n; i++) { const a = rnd() * TAU, s = rr(30, 90);
      if (p === 'sol') FX.cpart({ sh: 'flame', x: x + rr(-6, 6), y, z: z + rr(-6, 6), vx: Math.cos(a) * s * 0.4, vy: 0, vz: rr(30, 70), g: -20, size: ri(1, 2), add: true, life: rr(0.3, 0.55), drag: 0.92, floor: false });
      else if (p === 'marea') FX.cpart({ sh: 'drop', x, y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.4, vz: rr(40, 110), g: 380, col: pick(['#7fd8ff', '#c8f2ff', '#45c4ea']), life: rr(0.35, 0.6), drag: 0.95 });
      else if (p === 'tormenta') FX.cpart({ sh: 'spark', x, y, z, vx: Math.cos(a) * s * 2, vy: Math.sin(a) * s, vz: rr(-60, 60), g: 0, col: pick(['#bfe8ff', '#ffffff', '#6fb8ff']), add: true, life: rr(0.08, 0.18), drag: 0.8, floor: false });
      else if (p === 'raiz') FX.cpart({ sh: 'leaf', x, y, z, vx: Math.cos(a) * s * 0.6, vy: Math.sin(a) * s * 0.3, vz: rr(30, 80), g: 120, col: pick(['#7ccf5a', '#4f9a2a', '#b8e070']), spin: rr(-12, 12), life: rr(0.5, 0.9), drag: 0.94 });
      else if (p === 'escarcha') FX.cpart({ sh: 'shard', x, y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.4, vz: rr(30, 90), g: 300, col: pick(['#c4f2ff', '#ffffff', '#8fd8f0']), size: 1, spin: rr(-14, 14), rot: rnd() * TAU, add: true, life: rr(0.3, 0.55), drag: 0.93 });
      else if (p === 'eco') FX.cpart({ sh: 'star', x: x + Math.cos(a) * 8, y, z: z + Math.sin(a) * 8, vx: Math.cos(a) * 20, vy: 0, vz: Math.sin(a) * 20, g: 0, col: pick(['#f28ad8', '#ffc8f0']), add: true, life: rr(0.25, 0.45), drag: 0.9, floor: false, ph: rnd() * 9 });
      else if (p === 'sombra') FX.cpart({ sh: 'puff', x: x + rr(-5, 5), y, z: z + rr(-6, 6), vx: Math.cos(a) * 12, vy: 0, vz: rr(10, 26), g: 0, r: 2, r1: 5, col: '#24122e', hi: '#7a4ac8', al: 0.7, life: rr(0.4, 0.7), drag: 0.95, floor: false });
    }
  }
  // nova de un Patrono (don de especial, esquive o pareja): x,y,r,p
  // el Paso de un Patrono (don de esquive): la rodada deja un rastro de su elemento que dura un rato (x0,y0 → x1,y1; p)
  R('dtrail', o => {
    const p = o.p, L = Math.hypot(o.x1 - o.x0, o.y1 - o.y0), n = Math.max(3, Math.ceil(L / 10));
    decals.push({ k: 'path', x0: o.x0, y0: o.y0, x1: o.x1, y1: o.y1, p, t: 0, life: 2.3 });
    for (let k = 0; k <= n; k++) { const u = k / n, x = lerp(o.x0, o.x1, u), y = lerp(o.y0, o.y1, u); patronSpray(p, x, y, 2, 2);
      if (p === 'sol') decals.push({ k: 'scorch', x, y, r: 9, t: 0, life: 2.3 }); else if (p === 'escarcha') decals.push({ k: 'frost', x, y, r: 10, t: 0, life: 2.3 }); else if (p === 'marea') decals.push({ k: 'wet', x, y, r: 11, t: 0, life: 2.3 }); }
    FX.cadd({ k: 'ring', x: o.x0, y: o.y0, r0: 4, r1: 30, w: 2, col: Col.str(PRGB[p] || [255, 255, 255], 'A'), life: 0.3 });
  });
  R('nova', o => {
    const p = o.p, c = PC[p] || '#ffffff', r = o.r || 40, x = o.x, y = o.y;
    FX.cadd({ k: 'ring', x, y, r0: 4, r1: r, w: 3, col: Col.str(PRGB[p] || [255, 255, 255], 'A'), life: 0.38 });
    FX.cadd({ k: 'ring', x, y, r0: 2, r1: r * 0.6, w: 2, col: 'rgba(255,255,255,A)', life: 0.22 });
    patronSpray(p, x, y, 6, Math.round(10 * (0.5 + FX.budget * 0.5)));
    if (p === 'raiz') for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + rr(-0.3, 0.3); overs.push({ k: 'thorn', x: x + Math.cos(a) * r * 0.55, y: y + Math.sin(a) * r * 0.3, t: 0, life: 0.7, h: rr(8, 14), c: 'root', lean: Math.cos(a) * 3 }); }
    if (p === 'escarcha') { decals.push({ k: 'frost', x, y, r: r * 0.8, t: 0, life: 2.5 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + rr(-0.3, 0.3); overs.push({ k: 'thorn', x: x + Math.cos(a) * r * 0.5, y: y + Math.sin(a) * r * 0.28, t: 0, life: 0.8, h: rr(7, 12), c: 'ice', lean: Math.cos(a) * 3 }); } }
    if (p === 'sol') decals.push({ k: 'scorch', x, y, r: r * 0.6, t: 0, life: 2 });
    if (p === 'marea') decals.push({ k: 'wet', x, y, r: r * 0.8, t: 0, life: 2.2 });
    if (p === 'tormenta') for (let i = 0; i < 3; i++) { const a = rnd() * TAU; FX.cadd({ k: 'bolt', pts: [{ x, y: y - 12 }, { x: x + Math.cos(a) * r * 0.8, y: y + Math.sin(a) * r * 0.35 }], life: 0.16, seed: ri(1, 9999) }); }
    if (p === 'eco') for (let i = 1; i <= 3; i++) FX.cadd({ k: 'ring', x, y, r0: 2, r1: r * (0.5 + i * 0.3), w: 2, col: 'rgba(242,138,216,A)', life: 0.3 + i * 0.12 });
    FX.clight(x, y - 10, r * 2.4, PRGB[p] || [255, 255, 255], 0.7, 0.3);
  });
  // estado recién puesto: un toque chico del Patrono
  R('st', o => { const p = { quemado: 'sol', mojado: 'marea', electrizado: 'tormenta', enredado: 'raiz', congelado: 'escarcha', resonante: 'eco', maldito: 'sombra' }[o.s]; if (p) patronSpray(p, o.x, o.y, o.h || 24, 5); });
  // reacción: la enredadera arde (b = Bosque ardiente)
  R('blaze', o => {
    const x = o.x, y = o.y, r = o.r || 30, n = Math.round((o.b ? 34 : 22) * (0.5 + FX.budget * 0.5));
    for (let i = 0; i < n; i++) { const a = rnd() * TAU, d = rnd() * r * 0.7; FX.cpart({ sh: 'flame', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.4, z: rr(0, 8), vx: rr(-10, 10), vy: 0, vz: rr(50, 140), g: -30, size: ri(2, 3), add: true, life: rr(0.35, 0.75), drag: 0.93, floor: false }); }
    FX.cadd({ k: 'cres', x, y, r0: r - 6, r1: r, a0: 0, a1: TAU, c: '#ff9a30', a: 0.9, sq: 0.45, life: 0.45 }); bloom(x, y - 16, r * 1.4, '#ff9a40', 1, 0.5);
    FX.cadd({ k: 'ring', x, y, r0: 4, r1: r + 8, w: 3, col: 'rgba(255,170,80,A)', life: 0.35 });
    decals.push({ k: 'scorch', x, y, r: r * 0.8, t: 0, life: 3.5 });
    FX.clight(x, y - 20, o.b ? 240 : 170, [255, 150, 60], 0.95, 0.6, { pulse: true });
  });
  // reacción: el hielo estalla en cristales
  R('shatter', o => {
    const x = o.x, y = o.y, n = Math.round(20 * (0.5 + FX.budget * 0.5));
    for (let i = 0; i < n; i++) { const a = rnd() * TAU, s = rr(80, 200); FX.cpart({ sh: 'shard', x, y, z: rr(8, 30), vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.45, vz: rr(40, 160), g: 420, col: pick(['#c4f2ff', '#ffffff', '#8fd8f0', '#5ab0e0']), size: ri(1, 3), spin: rr(-20, 20), rot: rnd() * TAU, life: rr(0.45, 0.9), drag: 0.95, add: rnd() < 0.4 }); }
    for (let i = 0; i < 4; i++) FX.cpart({ sh: 'puff', x: x + rr(-10, 10), y, z: rr(4, 14), vx: rr(-20, 20), vy: 0, vz: rr(4, 12), g: 0, r: 3, r1: 9, col: '#dff6ff', al: 0.45, life: 0.8, drag: 0.92, floor: false });
    FX.cadd({ k: 'star', x, y: y - 20, s: 16, c: '#c4f2ff', life: 0.22 }); FX.cadd({ k: 'ring', x, y, r0: 4, r1: 36, w: 3, col: 'rgba(196,242,255,A)', life: 0.35 }); bloom(x, y - 20, 40, '#c4f2ff', 1, 0.3);
    decals.push({ k: 'frost', x, y, r: 30, t: 0, life: 3 });
    FX.clight(x, y - 16, 160, [170, 230, 255], 0.9, 0.4);
  });
  // rayos en cadena: pts (puntos), w mojados, d Tempestad, c 'eco' (Retumbo)
  R('zap', o => {
    const pts = o.pts || []; if (pts.length < 2) return; const col = o.c === 'eco' ? [220, 150, 255] : o.d ? [160, 220, 255] : [120, 180, 255];
    FX.cadd({ k: 'bolt', pts, life: o.d ? 0.4 : 0.32, seed: ri(1, 9999), col });
    pts.forEach((P, i) => { if (!i) return; FX.cadd({ k: 'star', x: Math.round(P.x), y: Math.round(P.y), s: o.d ? 10 : 7, c: o.c === 'eco' ? '#e8c8ff' : '#bfe8ff', life: 0.18 });
      for (let k = 0; k < 3; k++) { const a = rnd() * TAU; FX.cpart({ sh: 'spark', x: P.x, y: P.y + 22, z: 22, vx: Math.cos(a) * 140, vy: Math.sin(a) * 70, vz: rr(-40, 80), g: 200, col: '#d8f0ff', add: true, life: rr(0.1, 0.2), drag: 0.85, floor: false }); }
      FX.clight(P.x, P.y + 10, 120, col, 0.8, 0.3); });
  });
  // eco: el golpe resuena
  R('echo', o => { FX.cadd({ k: 'ring', x: o.x, y: o.y - 20, r0: 2, r1: 20, w: 2, col: 'rgba(242,138,216,A)', life: 0.28 }); FX.cadd({ k: 'ring', x: o.x, y: o.y - 20, r0: 2, r1: 12, w: 1, col: 'rgba(255,220,250,A)', life: 0.2 });
    FX.cadd({ k: 'star', x: o.x, y: o.y - 22, s: 6, c: '#f28ad8', life: 0.14 }); FX.clight(o.x, o.y - 10, 60, PRGB.eco, 0.5, 0.2); });
  /* --- los ocho dones dúo nuevos --- */
  R('steam', o => { const x = o.x, y = o.y, n = Math.round(12 * (0.5 + FX.budget * 0.5)); // Vapor
    for (let i = 0; i < n; i++) { const a = rnd() * TAU, d = rr(0, 26); FX.cpart({ sh: 'puff', x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.4, z: rr(4, 26), vx: Math.cos(a) * rr(10, 30), vy: 0, vz: rr(8, 24), g: 0, r: ri(3, 5), r1: ri(9, 14), col: '#e4ecf0', hi: '#ffffff', al: 0.55, life: rr(1, 1.6), drag: 0.96, floor: false }); }
    for (let i = 0; i < 6; i++) FX.cpart({ sh: 'star', x: x + rr(-20, 20), y, z: rr(10, 30), vx: 0, vy: 0, vz: 10, g: 0, col: '#fff4d0', add: true, life: rr(0.4, 0.8), floor: false, ph: rnd() * 9 });
    decals.push({ k: 'wet', x, y, r: 30, t: 0, life: 2.5 }); FX.clight(x, y - 16, 130, [255, 240, 220], 0.6, 0.6, { pulse: true }); });
  R('hail', o => { const pts = o.pts || []; const A = pts[0]; if (!A) return; // Granizo
    for (let i = 1; i < pts.length; i++) { const B = pts[i], dx = B.x - A.x, dy = B.y - A.y, l = Math.hypot(dx, dy) || 1;
      for (let k = 0; k < 4; k++) FX.cpart({ sh: 'spark', x: A.x, y: A.y, z: 24, vx: dx / l * 420 + rr(-30, 30), vy: dy / l * 420 + rr(-20, 20), vz: 0, g: 0, col: pick(['#ffffff', '#c4f2ff']), add: true, life: l / 420, drag: 1, floor: false });
      FX.cadd({ k: 'star', x: Math.round(B.x), y: Math.round(B.y - 22), s: 9, c: '#c4f2ff', life: 0.18 }); decals.push({ k: 'frost', x: B.x, y: B.y, r: 18, t: 0, life: 2 }); }
    FX.cadd({ k: 'ring', x: A.x, y: A.y, r0: 4, r1: 30, w: 2, col: 'rgba(196,242,255,A)', life: 0.3 }); FX.clight(A.x, A.y - 20, 150, [180, 230, 255], 0.8, 0.35); });
  R('rod', o => { FX.cadd({ k: 'sky', x: o.x, y: o.y - 18, dx: rr(-18, 18), h: 200, life: 0.22, seed: ri(1, 9999), col: [150, 210, 255] }); // Pararrayos
    FX.cadd({ k: 'star', x: Math.round(o.x), y: Math.round(o.y - 18), s: 12, c: '#bfe8ff', life: 0.18 }); decals.push({ k: 'scorch', x: o.x, y: o.y, r: 12, t: 0, life: 2 });
    for (let k = 0; k < 6; k++) { const a = rnd() * TAU; FX.cpart({ sh: 'spark', x: o.x, y: o.y, z: 6, vx: Math.cos(a) * 160, vy: Math.sin(a) * 60, vz: rr(30, 120), g: 300, col: '#d8f0ff', add: true, life: rr(0.12, 0.25), drag: 0.85 }); }
    FX.clight(o.x, o.y - 30, 200, [150, 200, 255], 1, 0.2); });
  R('mangrove', o => { const G = GG(); patronSpray('marea', o.x, o.y, 6, 8); patronSpray('raiz', o.x, o.y, 6, 6); // Manglar
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; overs.push({ k: 'thorn', x: o.x + Math.cos(a) * 16, y: o.y + Math.sin(a) * 6, t: 0, life: 1.4, h: rr(10, 18), c: 'root', lean: Math.cos(a) * 4 }); }
    for (const h of G.heroes) if (!h.down) for (let i = 0; i < 6; i++) FX.cpart({ sh: 'star', x: h.x + rr(-8, 8), y: h.y, z: rr(0, 20), vx: 0, vy: 0, vz: rr(30, 60), g: 0, col: pick(['#9fffc0', '#7fd8ff']), add: true, life: rr(0.5, 0.9), floor: false, ph: rnd() * 9 });
    decals.push({ k: 'wet', x: o.x, y: o.y, r: 26, t: 0, life: 3 }); FX.clight(o.x, o.y - 10, 120, [120, 230, 200], 0.6, 0.5); });
  R('polar', o => { FX.cadd({ k: 'star', x: Math.round(o.x), y: Math.round(o.y - 30), s: 12, c: '#d8b8ff', life: 0.22 }); FX.cadd({ k: 'ring', x: o.x, y: o.y, r0: 3, r1: 24, w: 2, col: 'rgba(200,180,255,A)', life: 0.3 }); // Noche polar
    for (let i = 0; i < 6; i++) FX.cpart({ sh: 'shard', x: o.x, y: o.y, z: 24, vx: rr(-90, 90), vy: rr(-30, 30), vz: rr(40, 120), g: 300, col: pick(['#c4f2ff', '#b89aff']), size: 2, spin: rr(-15, 15), add: true, life: 0.5, drag: 0.95 }); FX.clight(o.x, o.y - 20, 110, [190, 170, 255], 0.7, 0.3); });
  R('lament', o => { const pts = o.pts || []; // Lamento: la maldición se contagia
    for (let i = 1; i <= 3; i++) FX.cadd({ k: 'ring', x: o.x, y: o.y, r0: 4, r1: 30 + i * 14, w: 2, col: i % 2 ? 'rgba(162,116,232,A)' : 'rgba(242,138,216,A)', life: 0.35 + i * 0.1 });
    for (const P of pts) { FX.cadd({ k: 'trail', x0: o.x, y0: o.y - 24, x1: P.x, y1: P.y - 24, c: '#a274e8', life: 0.4 }); patronSpray('sombra', P.x, P.y, 26, 4); }
    FX.clight(o.x, o.y - 10, 140, [160, 100, 230], 0.7, 0.45); });
  R('bell', o => { const x = o.x, y = o.y; // Campana del Sol
    FX.cadd({ k: 'cres', x, y, r0: 26, r1: 34, a0: 0, a1: TAU, c: '#ffd060', a: 0.95, sq: 0.45, life: 0.4 });
    FX.cadd({ k: 'ring', x, y, r0: 6, r1: 42, w: 4, col: 'rgba(255,214,110,A)', life: 0.45 }); FX.cadd({ k: 'ring', x, y: y - 26, r0: 2, r1: 16, w: 2, col: 'rgba(255,240,200,A)', life: 0.3 });
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; FX.cpart({ sh: 'flame', x: x + Math.cos(a) * 30, y: y + Math.sin(a) * 13, z: 2, vx: Math.cos(a) * 20, vy: 0, vz: rr(20, 60), g: -10, size: 2, add: true, life: rr(0.3, 0.6), drag: 0.92, floor: false }); }
    FX.clight(x, y - 20, 190, [255, 200, 90], 0.9, 0.45, { pulse: true }); });
  /* --- especiales y técnicas --- */
  R('blockhit', o => { const x = o.x, y = o.y; FX.cadd({ k: 'star', x: Math.round(x), y: Math.round(y - 22), s: 10, c: '#ffe39a', life: 0.16 });
    for (let k = 0; k < 7; k++) { const a = (o.f > 0 ? PI : 0) + rr(-1, 1); FX.cpart({ sh: 'spark', x, y, z: 22, vx: Math.cos(a) * rr(120, 220), vy: Math.sin(a) * 60, vz: rr(-30, 90), g: 300, col: pick(['#ffe39a', '#ffffff']), add: true, life: rr(0.12, 0.26), drag: 0.86, floor: false }); }
    const G = GG(), h = G.heroes.find(q => q.kind === 'guard' && Math.abs(q.x - x) < 40); if (h) h._ripple = G.time;
    FX.clight(x, y - 20, 90, [255, 220, 140], 0.7, 0.2); });
  R('volley', o => { decals.push({ k: 'volley', x: o.x, y: o.y, r: o.r || 40, t: 0, life: 1.5, p: o.p || null }); FX.clight(o.x, o.y, 140, o.p ? PRGB[o.p] : [140, 200, 255], 0.5, 1.4, { pulse: true }); });
  // las armas nuevas (fusión de la forja): cada una con su golpe que se ve
  R('wpn', o => {
    const x = o.x, y = o.y, f = o.f || 1, big = !!o.b, k = o.k;
    if (k === 'tridente') { const c = '#ffd890'; for (const dy of [-6, 0, 6]) { const L = (o.r || 58) - Math.abs(dy) * 0.6, yy = y - 24 + dy * 0.5;
        FX.cadd({ k: 'arc', life: 0.18, draw: (g, p) => { g.globalAlpha = 0.9 * (1 - p); g.fillStyle = c; const x0 = x + f * 10, x1 = x + f * (10 + L * ease.out(Math.min(1, p * 3))); g.fillRect(Math.round(Math.min(x0, x1)), Math.round(yy + dy * 0.4), Math.round(Math.abs(x1 - x0)), 1); g.fillStyle = '#ffffff'; g.fillRect(Math.round(x1) - 1, Math.round(yy + dy * 0.4) - 1, 2, 3); } }); }
      if (big) for (let i = 0; i < 8; i++) FX.cpart({ sh: 'spark', x: x + f * rr(30, 60), y: y + rr(-10, 10), z: rr(10, 30), vx: -f * rr(80, 160), vy: 0, vz: rr(-10, 20), g: 0, col: pick(['#ffd890', '#ffffff']), add: true, life: 0.3, floor: false }); }
    else if (k === 'alabarda') { FX.cadd({ k: 'cres', x: x + f * 10, y: y - 26, r0: 24, r1: 40, a0: f > 0 ? -2.2 : -0.95 + PI, a1: f > 0 ? 0.9 : PI + 2.2, c: '#e8f0ff', a: 0.95, sq: 0.8, life: 0.22 });
      for (let i = 0; i < (big ? 14 : 6); i++) FX.cpart({ sh: 'spark', x: x + f * rr(30, 56), y: y + rr(-6, 6), z: rr(4, 30), vx: f * rr(40, 140), vy: rr(-20, 20), vz: rr(20, 90), g: 300, col: pick(['#ffffff', '#ffe0a0']), add: true, life: 0.35 }); }
    else if (k === 'guadana') { const r = o.r || 64;
      if (big) { FX.cadd({ k: 'cres', x, y: y - 6, r0: r - 14, r1: r, a0: 0, a1: TAU, c: '#c8ffb0', a: 0.85, sq: 0.42, life: 0.32 }); FX.cadd({ k: 'ring', x, y, r0: 10, r1: r + 6, w: 2, col: 'rgba(200,255,176,A)', life: 0.3 });
        for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; FX.cpart({ sh: 'leaf', x: x + Math.cos(a) * r * 0.8, y: y + Math.sin(a) * r * 0.35, z: rr(6, 20), vx: -Math.sin(a) * 90, vy: Math.cos(a) * 30, vz: rr(10, 40), g: 120, col: pick(['#4a3a50', '#8a7aa0', '#c8ffb0']), spin: rr(-12, 12), life: 0.6 }); } }
      else FX.cadd({ k: 'cres', x: x - f * 6, y: y - 22, r0: 30, r1: 48, a0: f > 0 ? -1.9 : PI - 1.25, a1: f > 0 ? 1.25 : PI + 1.9, c: '#d8ffc8', a: 0.85, sq: 0.7, life: 0.22 }); }
    else if (k === 'urumi') { const L = (o.r || 78) * (big ? 1 : 1), pts = [];
      FX.cadd({ k: 'arc', life: 0.24, draw: (g, p) => { g.globalAlpha = 0.95 * (1 - p); const n = 26;
        if (big) { for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + p * 6, rr2 = L * (0.55 + 0.45 * Math.sin(i * 0.7 + p * 9) * 0.3 + 0.45); g.fillStyle = i % 3 ? '#e8f0ff' : '#ffffff'; g.fillRect(Math.round(x + Math.cos(a) * rr2 * 0.9), Math.round(y - 20 + Math.sin(a) * rr2 * 0.38), 1, 1); } return; }
        for (let i = 0; i <= n; i++) { const u = i / n, w = Math.sin(u * 7 - p * 30) * 4 * u; g.fillStyle = u > 0.85 ? '#ffffff' : '#c8d8ec'; g.fillRect(Math.round(x + f * (8 + u * L * ease.out(Math.min(1, p * 3)))), Math.round(y - 26 + w), 2, 1); } } });
      void pts; }
    else if (k === 'abanicos') { for (let i = 0; i < 8; i++) FX.cpart({ sh: 'puff', x: x + f * rr(10, 30), y: y + rr(-6, 6), z: rr(12, 30), vx: f * rr(60, 140), vy: 0, vz: rr(-6, 6), g: 0, r: 1, r1: 3, col: '#e8f4ff', al: 0.6, life: 0.35, floor: false, drag: 1 }); }
    else if (k === 'incensario') { for (let i = 0; i < (big ? 14 : 8); i++) FX.cpart({ sh: 'puff', x: x + f * rr(18, 40), y: y + rr(-8, 8), z: rr(4, 26), vx: rr(-20, 20), vy: 0, vz: rr(6, 20), g: 0, r: 2, r1: 7, col: '#8a80a0', hi: '#d8d0ec', al: 0.7, life: rr(0.6, 1.1), floor: false, drag: 1 }); }
  });
  // la alabarda parte el piso: una grieta que corre hacia adelante con polvo y piedras
  R('quake', o => {
    const x0 = o.x, y = o.y, f = o.f || 1;
    decals.push({ k: 'crack', x0, y, f, t: 0, life: 1.6 });
    for (let i = 0; i < 6; i++) { const x = x0 + f * i * 20; FX.cadd({ k: 'arc', life: 0.05 + i * 0.05, draw: (g, p, A) => { if (p > 0.95 && !A.done) { A.done = true; FX.cburst(x, y, 2, 6, ['#c8b8a0', '#8a7a68', '#e8dcc8'], 70, { g: 320 }); } } }); }
    bloom(x0 + f * 50, y - 6, 60, '#ffe0a0', 0.6, 0.3);
  });
  R('rainhit', o => { overs.push({ k: 'arrow', x: o.x, y: o.y, t: 0, life: 1.6, tilt: ri(-1, 1) }); FX.cburst(o.x, o.y, 0, 3, ['#e8dcc0', '#c8b890'], 30, { g: 200 });
    FX.cadd({ k: 'star', x: Math.round(o.x), y: Math.round(o.y - 2), s: 4, c: o.p ? PC[o.p] : '#cfeeff', life: 0.09 }); if (o.p) patronSpray(o.p, o.x, o.y, 2, 2); });
  R('splash', o => { const x = o.x, y = o.y, r = o.r || 24, n = Math.round((o.b ? 16 : 11) * (0.5 + FX.budget * 0.5)), p = o.p;
    for (let i = 0; i < n; i++) { const a = rnd() * TAU, s = rr(40, 110); FX.cpart({ sh: 'drop', x, y, z: 2, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.4, vz: rr(60, 150), g: 420, col: pick(['#7fe8a8', '#c8ffd8', '#3fae7a']), life: rr(0.35, 0.6), drag: 0.97 }); }
    for (let i = 0; i < 3; i++) FX.cpart({ sh: 'puff', x: x + rr(-r * 0.5, r * 0.5), y, z: 4, vx: rr(-10, 10), vy: 0, vz: rr(8, 20), g: 0, r: 2, r1: 7, col: '#9fe8b8', hi: '#e0fff0', al: 0.45, life: rr(0.6, 1), drag: 0.94, floor: false });
    FX.cadd({ k: 'cres', x, y, r0: r - 4, r1: r + 2, a0: 0, a1: TAU, c: p ? PC[p] : '#96ffbe', a: 0.7, sq: 0.45, life: 0.3 }); FX.cadd({ k: 'star', x: Math.round(x), y: Math.round(y - 6), s: o.b ? 10 : 7, c: '#c8ffd8', life: 0.14 });
    if (p) patronSpray(p, x, y, 4, 5); FX.clight(x, y - 6, 110, [120, 255, 170], 0.7, 0.3); });
  R('slam', o => { const x = o.x, y = o.y, r = o.r || 46; FX.cadd({ k: 'ring', x, y, r0: 4, r1: r, w: 4, col: 'rgba(255,230,180,A)', life: 0.35 }); FX.cadd({ k: 'star', x: Math.round(x), y: Math.round(y - 4), s: 12, c: '#ffe6b0', life: 0.16 });
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; FX.cpart({ sh: 'puff', x: x + Math.cos(a) * 8, y: y + Math.sin(a) * 3, z: 1, vx: Math.cos(a) * 70, vy: Math.sin(a) * 26, vz: rr(4, 16), g: 0, r: 2, r1: 7, col: '#d8c8a8', al: 0.5, life: 0.55, drag: 0.9, floor: false }); }
    FX.cburst(x, y, 0, 10, ['#e8d8b0', '#c8b080'], 90, { g: 200 }); FX.clight(x, y - 10, 140, [255, 220, 170], 0.7, 0.25); });
  R('revive', o => { const c = Game.PCOL[o.i] || Game.PCOL[0], col = c.hex; FX.cadd({ k: 'ring', x: o.x, y: o.y, r0: 4, r1: 44, w: 3, col: Col.str(c.ring, 'A'), life: 0.5 });
    for (let i = 0; i < 18; i++) FX.cpart({ sh: 'star', x: o.x + rr(-12, 12), y: o.y, z: rr(0, 10), vx: 0, vy: 0, vz: rr(40, 110), g: 0, col: pick([col, '#ffffff', '#fff2c0']), add: true, life: rr(0.5, 1), floor: false, ph: rnd() * 9 });
    decals.push({ k: 'beam', x: o.x, y: o.y, r: 12, t: 0, life: 0.8, c: col }); FX.clight(o.x, o.y - 30, 160, c.ring, 0.9, 0.6, { pulse: true }); });
  R('levelup', o => { const c = Game.PCOL[o.i] || Game.PCOL[0];
    decals.push({ k: 'beam', x: o.x, y: o.y, r: 16, t: 0, life: 1.3, c: '#ffe9a8' }); decals.push({ k: 'glyph', x: o.x, y: o.y, r: 30, t: 0, life: 1.4, c: '#ffe9a8' });
    for (let i = 0; i < 3; i++) FX.cadd({ k: 'ring', x: o.x, y: o.y - i * 14, r0: 6, r1: 40 - i * 6, w: 3, col: 'rgba(255,233,168,A)', life: 0.5 + i * 0.15 });
    for (let i = 0; i < 26; i++) { const a = rnd() * TAU; FX.cpart({ sh: 'star', x: o.x + Math.cos(a) * rr(4, 20), y: o.y + Math.sin(a) * 6, z: rr(0, 20), vx: 0, vy: 0, vz: rr(40, 130), g: 0, col: pick(['#ffe9a8', '#ffffff', c.hex]), add: true, life: rr(0.6, 1.2), floor: false, ph: rnd() * 9 }); }
    FX.clight(o.x, o.y - 30, 220, [255, 230, 160], 1, 1, { pulse: true }); });
  // rayo de rareza (pieza de equipo nueva): r = rareza 0..4
  const RARC = ['#b4c3d8', '#53b0ff', '#c574ff', '#ffc53d', '#ff6fd8'];
  // un regalo: una luz sale del que da (sacerdotisa, mercader, cofre, fuente, altar… o el cielo) y vuela en arco hasta el héroe;
  // al llegar: columna de luz, anillo, estrellas y el sello de lo que es (pieza: color de su rareza; don: su Patrono; vida, llave, lazo)
  R('gift', o => {
    const k = o.k || 'item', r = clamp(o.r | 0, 0, 4), c = k === 'item' ? RARC[r] : k === 'boon' ? (PC[o.p] || '#ffe9a8') : k === 'heal' ? '#ff9ab0' : k === 'key' ? '#ffd24a' : k === 'dye' && /^#[0-9a-f]{6}$/i.test(o.c || '') ? o.c : '#ffe9a8';
    const x0 = o.x0 == null ? o.x : o.x0, y0 = o.y0 == null ? o.y - 170 : o.y0, cc = Col.hex(c), trail = [];
    FX.cburst(x0, y0, 10, 10, [c, '#ffffff'], 70, { add: true, g: 0, floor: false }); FX.clight(x0, y0, 70, cc, 0.8, 0.4);
    FX.cadd({ k: 'arc', life: 0.55, draw: (g, p, A) => { const u = ease.io(Math.min(1, p / 0.92)), x = lerp(x0, o.x, u), y = lerp(y0, o.y - 30, u) - Math.sin(u * PI) * 46;
      trail.push([x, y]); if (trail.length > 9) trail.shift();
      trail.forEach(([tx, ty], i) => { g.globalAlpha = (i + 1) / trail.length * 0.7; g.fillStyle = c; g.fillRect(Math.round(tx) - 1, Math.round(ty) - 1, 2, 2); });
      const X = Math.round(x), Y = Math.round(y), sp = 7 + Math.round(Math.sin(p * 40) * 2);
      g.globalAlpha = 0.35; g.fillStyle = c; g.fillRect(X - 6, Y - 6, 13, 13); g.globalAlpha = 0.7; g.fillRect(X - 4, Y - 4, 9, 9); g.fillRect(X - sp, Y, sp * 2 + 1, 1); g.fillRect(X, Y - sp, 1, sp * 2 + 1);
      g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.fillRect(X - 2, Y - 2, 5, 5); FX.clight(x, y, 60, cc, 0.9, 0.06);
      if (Math.random() < 0.6) FX.cpart({ sh: 'star', x, y: o.y, z: o.y - y, vx: 0, vy: 0, vz: rr(-10, 10), g: 0, col: pick([c, '#ffffff']), add: true, life: 0.35, floor: false, ph: rnd() * 9 });
      if (p >= 0.92 && !A.done) { A.done = true; arrive(); } } });
    function arrive() { const x = o.x, y = o.y;
      decals.push({ k: 'beam', x, y, r: 9 + r * 3, t: 0, life: 1.1 + r * 0.25, c, myth: k === 'item' && r === 4 });
      FX.cadd({ k: 'ring', x, y, r0: 4, r1: 46, w: 3, col: Col.str(cc, 'A'), life: 0.5 }); FX.cadd({ k: 'ring', x, y, r0: 2, r1: 26, w: 2, col: 'rgba(255,255,255,A)', life: 0.3 });
      FX.cadd({ k: 'star', x: Math.round(x), y: Math.round(y - 34), s: 16, c: '#ffffff', life: 0.22 });
      for (let i = 0; i < 14 + r * 5; i++) FX.cpart({ sh: 'star', x: x + rr(-12, 12), y, z: rr(0, 40), vx: 0, vy: 0, vz: rr(30, 90), g: 0, col: k === 'item' && r === 4 ? pick(MYTH) : pick([c, '#ffffff']), add: true, life: rr(0.5, 1.1), floor: false, ph: rnd() * 9 });
      if (k === 'boon') patronSpray(o.p, x, y, 20, 14); if (k === 'heal') FX.cburst(x, y, 20, 16, ['#ff8a9a', '#ffd0d8', '#ffffff'], 60, { add: true, g: -20, floor: false });
      FX.clight(x, y - 30, 130 + r * 30, cc, 1, 1.1, { pulse: true }); }
  });
  R('beam', o => { const r = clamp(o.r | 0, 0, 4), c = RARC[r]; decals.push({ k: 'beam', x: o.x, y: o.y, r: 8 + r * 3, t: 0, life: 1.2 + r * 0.25, c, myth: r === 4 });
    for (let i = 0; i < 10 + r * 6; i++) FX.cpart({ sh: 'star', x: o.x + rr(-10, 10), y: o.y, z: rr(0, 30), vx: 0, vy: 0, vz: rr(30, 90), g: 0, col: r === 4 ? pick(MYTH) : pick([c, '#ffffff']), add: true, life: rr(0.6, 1.3), floor: false, ph: rnd() * 9 });
    FX.clight(o.x, o.y - 30, 120 + r * 30, Col.hex(c), 0.8, 1.2, { pulse: true }); });
  // cofre que se abre: luz que sale de adentro, monedas que saltan, destellos
  R('chest', o => { const x = o.x, y = o.y; decals.push({ k: 'beam', x, y: y - 6, r: 12, t: 0, life: 0.9, c: '#ffd767' }); bloom(x, y - 14, 30, '#ffe08a', 1, 0.4);
    for (let i = 0; i < 9; i++) { const a = -PI / 2 + rr(-0.9, 0.9); FX.cpart({ sh: 'spark', x, y, z: 14, vx: Math.cos(a) * rr(40, 90), vy: rr(-10, 10), vz: rr(120, 220), g: 380, col: pick(['#ffd767', '#fff2c0']), add: true, life: rr(0.4, 0.7), drag: 0.97 }); }
    for (let i = 0; i < 14; i++) FX.cpart({ sh: 'star', x: x + rr(-10, 10), y, z: rr(10, 40), vx: rr(-20, 20), vy: 0, vz: rr(20, 70), g: 0, col: pick(['#ffd767', '#ffffff', '#fff2c0']), add: true, life: rr(0.5, 1), floor: false, ph: rnd() * 9 });
    FX.cadd({ k: 'ring', x, y, r0: 4, r1: 36, w: 3, col: 'rgba(255,220,140,A)', life: 0.4 }); FX.clight(x, y - 20, 170, [255, 210, 120], 0.9, 0.7, { pulse: true }); });
  // una cabeza de la Naga cortada: escamas de jade que vuelan
  R('headcut', o => { const x = o.x, y = o.y, z = o.z || 30, n = Math.round(26 * (0.5 + FX.budget * 0.5));
    for (let i = 0; i < n; i++) { const a = rnd() * TAU, s = rr(60, 180); FX.cpart({ sh: 'chunk', x, y, z: z + rr(-6, 6), vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.4, vz: rr(40, 160), g: 460, size: ri(1, 2), col: pick(['#3f8f6a', '#8fe0a0', '#2a6a4a', '#ffcf40']), dk: '#14382a', life: rr(0.8, 1.5), drag: 0.95 }); }
    for (let i = 0; i < 10; i++) FX.cpart({ sh: 'drop', x, y, z, vx: rr(-80, 80), vy: rr(-20, 20), vz: rr(40, 140), g: 420, col: pick(['#7fe8a8', '#c8ffd8']), life: rr(0.4, 0.7), drag: 0.97 });
    FX.cadd({ k: 'star', x: Math.round(x), y: Math.round(y - z), s: 18, c: '#c8ffd8', life: 0.25 }); FX.cadd({ k: 'ring', x, y, r0: 6, r1: 60, w: 4, col: 'rgba(160,255,190,A)', life: 0.45 });
    bloom(x, y - z, 40, '#a8ffc8', 1, 0.3); FX.clight(x, y - z, 220, [150, 255, 190], 1, 0.5); decals.push({ k: 'wet', x, y, r: 26, t: 0, life: 3 }); });
  // flecha que rebota en una columna de espejos
  R('mirror', o => { FX.cadd({ k: 'star', x: Math.round(o.x), y: Math.round(o.y - (o.z || 30)), s: 10 + (o.n || 1) * 2, c: '#e8f6ff', life: 0.18 }); bloom(o.x, o.y - (o.z || 30), 26, '#d8f0ff', 1, 0.2);
    for (let i = 0; i < 6; i++) FX.cpart({ sh: 'star', x: o.x + rr(-8, 8), y: o.y, z: (o.z || 30) + rr(-12, 12), vx: rr(-30, 30), vy: 0, vz: rr(-20, 30), g: 0, col: pick(['#ffffff', '#c8e8ff', '#ffe8a0']), add: true, life: rr(0.3, 0.5), floor: false, ph: rnd() * 9 });
    FX.clight(o.x, o.y - 30, 110, [210, 235, 255], 0.8, 0.2); });
  // caer de un salto en la Cima: polvo de estrellas
  R('land', o => { FX.cadd({ k: 'ring', x: o.x, y: o.y, r0: 3, r1: 20, w: 2, col: 'rgba(200,190,255,A)', life: 0.3 });
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; FX.cpart({ sh: 'star', x: o.x + Math.cos(a) * 6, y: o.y + Math.sin(a) * 2, z: 1, vx: Math.cos(a) * 40, vy: Math.sin(a) * 14, vz: rr(10, 30), g: 0, col: pick(['#d8c8ff', '#ffffff']), add: true, life: rr(0.3, 0.6), floor: false, ph: rnd() * 9 }); } });
  R('pick', o => { const gold = !o.k; FX.cadd({ k: 'ring', x: o.x, y: o.y, r0: 2, r1: 12, w: 1, col: gold ? 'rgba(255,215,103,A)' : 'rgba(217,184,255,A)', life: 0.2 });
    for (let i = 0; i < 5; i++) FX.cpart({ sh: 'star', x: o.x + rr(-6, 6), y: o.y, z: rr(10, 30), vx: rr(-20, 20), vy: 0, vz: rr(20, 60), g: 0, col: gold ? pick(['#ffd767', '#fff2c0']) : pick(['#d9b8ff', '#ffffff']), add: true, life: rr(0.3, 0.5), floor: false, ph: rnd() * 9 }); });

  /* ---------- lo que sale del estado: cada aparato lo hace por su cuenta ---------- */
  const SW = { // geometría del golpe (la misma estela que el dibujo, en coordenadas del cuadro: pies = 0,0)
    guard: { a1: { th: 1, c: [17, -30], ang: -0.05, len: 54 }, a2: { c: [13, -24], r0: 18, r1: 48, a0: -2.4, a1: 0.5 }, a3: { c: [19, -18], r0: 18, r1: 52, a0: -1.9, a1: 0.55 } },
    dancer: { a1: { c: [16, -22], r0: 10, r1: 28, a0: -2.2, a1: 0.8 }, a2: { c: [14, -18], r0: 10, r1: 28, a0: -2.6, a1: 0.9 }, a3: { c: [0, -43], r0: 24, r1: 32, a0: -1, a1: TAU * 0.7 } } };
  const AH = { guard: { a1: 0.42, a2: 0.48, a3: 0.54 }, dancer: { a1: 0.5, a2: 0.5, a3: 0.55 } };
  function swingCol(h) { const p = patOf(h, 'ataque'); if (p) return PC[p]; const r = rarOf(h, 'weapon'); if (r === 4) return rgbHex(mythCol(GG().time)); if (r === 3) return '#ffc53d'; return null; }
  const rgbHex = c => '#' + c.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  function swingK(h) { if (!AH[h.kind] || !/^a[123]$/.test(h.anim)) return -1; const k = (h.at - AH[h.kind][h.anim] + 0.1) / 0.42; return k >= 0 && k <= 1 ? k : -1; }
  function heroLift(h) { const G = GG(); let rise = h.z - (h.sink || 0) * 14; if (G.asc) rise += Math.min(1, G.asc.t / 0.35) * 18 * (G.asc.t < 2.3 ? 1 : Math.max(0, (2.7 - G.asc.t) / 0.4)); return rise; }
  function age(o, key, on) { const T = GG().time; o._a = o._a || {}; if (on) { if (!o._a[key]) o._a[key] = T || 1e-6; return T - o._a[key]; } o._a[key] = 0; return -1; }

  function cosmetic(real) {
    const G = GG(); dt = real; if (!ready) return;
    for (const d of decals) d.t += real; decals = decals.filter(d => d.t < d.life);
    for (const o of overs) o.t += real; overs = overs.filter(o => o.t < o.life);
    for (const o of blooms) o.t += real; blooms = blooms.filter(o => o.t < o.life);
    if (!G.room) return; const B = FX.budget, P = (rate) => Math.random() < rate * real * B;
    // los rastros del Paso (antes esto iba arriba de P y fallaba en cada cuadro: la pantalla se congelaba al rodar con el don) siguen vivos: llamas, gotas, chispas, hojas, escarcha, ecos o sombra a lo largo de la rodada
    for (const d of decals) if (d.k === 'path' && d.t < d.life - 0.3 && P(0.55)) { const u = rnd(), x = lerp(d.x0, d.x1, u) + rr(-3, 3), y = lerp(d.y0, d.y1, u) + rr(-2, 2);
      if (d.p === 'sol') FX.cpart({ sh: 'flame', x, y, z: 1, vx: rr(-6, 6), vy: 0, vz: rr(18, 40), g: -20, size: ri(1, 2), add: true, life: rr(0.35, 0.6), drag: 0.92, floor: false }); else patronSpray(d.p, x, y, 1, 1); }
    // golpes con don o arma legendaria/mítica: chispas a lo largo de la estela
    for (const h of G.heroes) { if (h.down) continue; const k = swingK(h), p = patOf(h, 'ataque');
      if (k >= 0 && k < 0.5 && (p || rarOf(h, 'weapon') >= 3)) { const g = SW[h.kind][h.anim], c = [h.x + h.face * g.c[0], h.y - heroLift(h) + g.c[1]];
        const a = g.th ? null : lerp(g.a0, g.a1, rnd()), ang = a == null ? 0 : h.face > 0 ? a : PI - a, r = g.th ? rr(10, g.len) : rr(g.r0, g.r1);
        const x = g.th ? c[0] + h.face * r : c[0] + Math.cos(ang) * r, y = g.th ? c[1] : c[1] + Math.sin(ang) * r;
        if (Math.random() < 0.7) { if (p) patronSpray(p, x, h.y, h.y - y, 1); else FX.cpart({ sh: 'star', x, y: h.y, z: h.y - y, vx: 0, vy: 0, vz: rr(10, 30), g: 0, col: rarOf(h, 'weapon') === 4 ? pick(MYTH) : '#ffe08a', add: true, life: rr(0.25, 0.45), floor: false, ph: rnd() * 9 }); } }
      // Lluvia de flechas: la andanada sube
      if (h.kind === 'arch') { if (h.anim === 'rain' && h.at > 0.42) { if (!h._volley) { h._volley = true; const p2 = patOf(h, 'especial');
          for (let i = 0; i < 7; i++) FX.cpart({ sh: 'spark', x: h.x + h.face * rr(6, 12), y: h.y, z: 36, vx: h.face * rr(10, 40), vy: 0, vz: rr(420, 560), g: 0, col: p2 ? PC[p2] : pick(['#ffffff', '#cfeeff']), add: true, life: 0.3, drag: 1, floor: false }); } } else h._volley = false; }
      // Torbellino: polvo que sale volando
      if (h.anim === 'whirl' && P(40)) { const a = rnd() * TAU; FX.cpart({ sh: 'puff', x: h.x + Math.cos(a) * 26, y: h.y + Math.sin(a) * 10, z: 1, vx: Math.cos(a) * 60, vy: Math.sin(a) * 22, vz: rr(2, 10), g: 0, r: 1, r1: 5, col: '#d8c8a8', al: 0.45, life: 0.45, drag: 0.9, floor: false }); }
      // aura mítica: chispas que suben del cuerpo; la capa mítica deja polvo de estrellas al correr
      const eq = eqOf(h); let nm = 0; for (const s in eq) if (eq[s] && eq[s].rar === 4) nm++;
      if (nm && P(1.2 * nm)) FX.cpart({ sh: 'star', x: h.x + rr(-9, 9), y: h.y, z: rr(6, 44) + heroLift(h), vx: 0, vy: 0, vz: rr(8, 22), g: 0, col: pick(MYTH), add: true, life: rr(0.5, 0.9), floor: false, ph: rnd() * 9 });
      if (eq.cape && eq.cape.rar === 4 && Math.hypot(h.vx, h.vy) > 40 && P(26)) FX.cpart({ sh: 'star', x: h.x - h.face * rr(6, 12), y: h.y, z: rr(14, 30) + heroLift(h), vx: -h.vx * 0.1, vy: 0, vz: rr(-4, 6), g: 0, col: pick(['#c98cff', '#5a8dff', '#ffffff', '#ff6fd8']), add: true, life: rr(0.5, 1), floor: false, ph: rnd() * 9 });
      if (eq.cape && eq.cape.rar === 3 && Math.hypot(h.vx, h.vy) > 40 && P(14)) FX.cpart({ sh: 'star', x: h.x - h.face * rr(6, 12), y: h.y, z: rr(14, 30), vx: 0, vy: 0, vz: rr(0, 8), g: 0, col: pick(['#ffc53d', '#fff2c0']), add: true, life: rr(0.4, 0.7), floor: false, ph: rnd() * 9 });
      if (h.crystal > 0 && P(8)) FX.cpart({ sh: 'star', x: h.x + rr(-10, 10), y: h.y, z: rr(4, 44), vx: 0, vy: 0, vz: 6, g: 0, col: pick(['#bfefff', '#ffffff']), add: true, life: 0.4, floor: false, ph: rnd() * 9 });
    }
    // frascos en el aire: estela de humo verde
    for (const s of G.shots) if ((s.k === 'flask' || s.k === 'crystal') && P(50)) FX.cpart({ sh: 'puff', x: s.x, y: s.y, z: s.z || 20, vx: 0, vy: 0, vz: 6, g: 0, r: 1, r1: 3, col: s.k === 'crystal' ? '#bfefff' : '#9fe8b8', al: 0.5, life: 0.35, drag: 1, floor: false });
    // caldero: vapor que sube
    for (const c of G.cauldrons) if (P(9)) FX.cpart({ sh: 'puff', x: c.x + rr(-5, 5), y: c.y, z: 16, vx: rr(-4, 4), vy: 0, vz: rr(14, 24), g: 0, r: 2, r1: 6, col: '#b8f0cc', hi: '#ffffff', al: 0.35, life: rr(0.9, 1.4), drag: 0.98, floor: false });
    // charcos: burbujas
    for (const p of G.pools) if (p.k === 'smoke') { if (P(14)) FX.cpart({ sh: 'puff', x: p.x + rr(-p.r * 0.7, p.r * 0.7), y: p.y + rr(-p.r * 0.25, p.r * 0.25), z: rr(0, 10), vx: rr(-6, 6), vy: 0, vz: rr(6, 16), g: 0, r: 3, r1: 8, col: '#7a7090', hi: '#d0c8e4', al: 0.6, life: rr(0.8, 1.3), drag: 1, floor: false }); }
      else if (P(6)) FX.cpart({ sh: 'puff', x: p.x + rr(-p.r * 0.6, p.r * 0.6), y: p.y + rr(-p.r * 0.2, p.r * 0.2), z: 0, vx: 0, vy: 0, vz: 8, g: 0, r: 1, r1: 2, col: '#8fffb8', al: 0.7, life: 0.4, drag: 1, floor: false });
    // botín: destellos
    for (const l of G.loot) if (P(3)) FX.cpart({ sh: 'star', x: l.x + rr(-3, 3), y: l.y, z: (l.z || 0) + rr(2, 8), vx: 0, vy: 0, vz: 4, g: 0, col: l.kind === 'part' ? '#e8d8ff' : '#fff2c0', add: true, life: 0.35, floor: false, ph: rnd() * 9 });
    // ecos de la Cima: polvo de estrellas que se les escapa
    for (const e of G.foes) if (e.state !== 'die' && isEcho(e) && P(5)) FX.cpart({ sh: 'star', x: e.x + rr(-8, 8), y: e.y, z: rr(6, hgt(e)), vx: 0, vy: 0, vz: rr(10, 24), g: 0, col: pick(['#b8a8ff', '#ffffff']), add: true, life: rr(0.4, 0.8), floor: false, ph: rnd() * 9 });
    worldLife(G.room, real, P);
    // jefes cayendo: estallidos de luz
    for (const e of G.foes) if (e.boss && e.state === 'die' && (e.t || 0) < 1.7 && P(7)) { const H = e.kind === 'naga' ? 40 : 60, x = e.x + rr(-34, 34), z = rr(10, H + 20);
      FX.cadd({ k: 'star', x: Math.round(x), y: Math.round(e.y - z), s: ri(8, 14), c: '#fff0c0', life: 0.2 }); FX.cburst(x, e.y, z, 6, ['#fff2c0', '#ffd27a'], 90, { add: true, g: 60, floor: false }); FX.clight(x, e.y - z, 120, [255, 220, 150], 0.8, 0.25); }
    if (typeof Ascension !== 'undefined') Ascension.cosmetic(real);
  }
  /* ---------- la vida de cada lugar (mundos de la fase 10) ---------- */
  function worldLife(R, real, P) {
    if (!R) return; const X = () => rr(R.bounds[0], R.bounds[1]), Y = () => rr(R.bounds[2], R.bounds[3]), W = R.RW;
    if (R.id === 'andes') { // nubes que pasan bajo el borde y por los lados; polvo dorado de la puna
      if (P(1.4)) FX.cpart({ sh: 'puff', x: rr(-30, W + 30), y: R.RH - 2, z: rr(0, 8), vx: rr(5, 12), vy: 0, vz: 0, g: 0, r: 7, r1: 13, col: '#ffffff', al: 0.55, life: rr(5, 8), floor: false, drag: 1 });
      if (P(0.8)) { const left = Math.random() < 0.5; FX.cpart({ sh: 'puff', x: left ? rr(0, 20) : rr(W - 20, W), y: Y(), z: 0, vx: 0, vy: rr(-4, 4), vz: 0, g: 0, r: 5, r1: 10, col: '#f4f8ff', al: 0.5, life: rr(4, 7), floor: false, drag: 1 }); }
      if (P(1)) FX.cpart({ x: X(), y: Y(), z: rr(4, 30), vx: rr(10, 22), vy: rr(-2, 2), vz: rr(-2, 2), g: 0, col: '#e8d090', size: 1, life: rr(2, 4), floor: false, drag: 1 }); }
    else if (R.id === 'norte' && !R.inCave) { // nieve que cae
      if (P(18)) FX.cpart({ x: X() - 20, y: Y() - 40, z: rr(70, 130), vx: rr(2, 10), vy: rr(0, 4), vz: -rr(12, 24), g: 0, col: Math.random() < 0.7 ? '#ffffff' : '#c8e0f4', size: Math.random() < 0.15 ? 2 : 1, life: rr(5, 8), floor: true, drag: 1 }); }
    else if (R.id === 'persia') { // pétalos de rosa y destellos en los espejos
      if (P(1.6)) FX.cpart({ sh: 'leaf', x: X(), y: Y() - 40, z: rr(60, 110), vx: rr(6, 16), vy: rr(1, 5), vz: -rr(8, 14), g: 0, col: pick(['#d8466a', '#f08aa0', '#ffffff']), spin: rr(-6, 6), life: rr(4, 6), floor: true, drag: 1 });
      if (R.mirrors && R.mirrors.length && P(4)) { const m = pick(R.mirrors); FX.cpart({ sh: 'star', x: m.x + rr(-m.w / 2, m.w / 2), y: Room.WALL + 1, z: Room.WALL + 1 - (m.y + rr(-m.h / 2, m.h / 2)), vx: 0, vy: 0, vz: 0, g: 0, col: pick(['#ffffff', '#d8f0ff', '#ffe8a0']), add: true, life: rr(0.3, 0.6), floor: false, ph: rnd() * 9 }); } }
    else if (R.id === 'cima') { // estrellas que titilan, motas que suben, una estrella fugaz de vez en cuando
      if (P(6)) FX.cpart({ sh: 'star', x: rr(0, W), y: Room.WALL + 1, z: rr(20, Room.WALL), vx: 0, vy: 0, vz: 0, g: 0, col: pick(['#ffffff', '#d8c8ff', '#b8d8ff']), add: true, life: rr(0.4, 1), floor: false, ph: rnd() * 9 });
      if (P(2)) FX.cpart({ x: X(), y: Y(), z: 0, vx: rr(-3, 3), vy: 0, vz: rr(8, 18), g: 0, col: pick(['#b8a8ff', '#ffe9a8']), add: true, size: 1, life: rr(2, 4), floor: false, drag: 1 });
      if (P(0.25)) { const x = rr(0, W), sp = rr(220, 320); FX.cpart({ sh: 'spark', x, y: Room.WALL + 1, z: rr(70, 110), vx: -sp, vy: 0, vz: -sp * 0.35, g: 0, col: '#ffffff', add: true, life: rr(0.5, 0.8), drag: 1, floor: false }); } }
  }
  // partículas de cada estado (lo llama Dones.fxFoe: anfitrión y remoto)
  function stateFx(e) {
    const s = e.st; if (!s || !ready) return; const H = hgt(e), B = FX.budget, P = rate => Math.random() < rate * dt * B, w = e.boss ? 24 : 9;
    if (s.quemado > 0 && P(18)) FX.cpart({ sh: Math.random() < 0.6 ? 'flame' : 'spark', x: e.x + rr(-w, w), y: e.y, z: rr(H * 0.2, H * 0.85), vx: rr(-6, 6), vy: 0, vz: rr(30, 60), g: -20, size: ri(1, 2), col: '#ffb040', add: true, life: rr(0.3, 0.55), floor: false, drag: 0.95 });
    if (s.mojado > 0 && P(7)) FX.cpart({ sh: 'drop', x: e.x + rr(-w, w), y: e.y, z: rr(H * 0.3, H * 0.8), vx: 0, vy: 0, vz: -10, g: 260, col: pick(['#7fd8ff', '#c8f2ff']), life: 0.5, floor: true });
    if (s.electrizado > 0 && P(10)) FX.cpart({ sh: 'spark', x: e.x + rr(-w, w), y: e.y, z: rr(H * 0.2, H), vx: rr(-120, 120), vy: 0, vz: rr(-80, 80), g: 0, col: pick(['#ffffff', '#bfe8ff']), add: true, life: 0.08, floor: false, drag: 0.8 });
    if (s.enredado > 0 && P(2)) FX.cpart({ sh: 'leaf', x: e.x + rr(-w, w), y: e.y, z: rr(4, 16), vx: rr(-10, 10), vy: 0, vz: rr(10, 30), g: 80, col: pick(['#7ccf5a', '#b8e070']), spin: rr(-10, 10), life: 0.8 });
    if (s.congelado > 0 && P(8)) FX.cpart({ sh: 'star', x: e.x + rr(-w, w), y: e.y, z: rr(4, H), vx: 0, vy: 0, vz: rr(-6, 6), g: 0, col: pick(['#ffffff', '#c4f2ff']), add: true, life: rr(0.3, 0.6), floor: false, ph: rnd() * 9 });
    if (s.maldito > 0 && P(9)) FX.cpart({ sh: 'puff', x: e.x + rr(-w, w), y: e.y, z: rr(H * 0.2, H * 0.9), vx: rr(-4, 4), vy: 0, vz: rr(14, 26), g: 0, r: 1, r1: 4, col: '#1e0e28', hi: '#6a3ab8', al: 0.75, life: rr(0.5, 0.8), floor: false, drag: 0.97 });
    if (s.envenenado > 0 && P(8)) FX.cpart({ sh: 'puff', x: e.x + rr(-w, w), y: e.y, z: rr(H * 0.3, H * 0.9), vx: rr(-3, 3), vy: 0, vz: rr(14, 26), g: 0, r: 1, r1: 2, col: '#7ad040', hi: '#d8ff9a', al: 0.85, life: rr(0.4, 0.7), floor: false, drag: 1 });
    if (s.cegado > 0 && P(5)) FX.cpart({ sh: 'puff', x: e.x + rr(-w, w), y: e.y, z: rr(H * 0.6, H), vx: rr(-6, 6), vy: 0, vz: 8, g: 0, r: 2, r1: 5, col: '#eef4f6', al: 0.5, life: 0.7, floor: false, drag: 0.97 });
  }

  /* ---------- suelo ---------- */
  function ell(g, x, y, rx, ry, a0, a1) { g.beginPath(); g.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), 0, a0 || 0, a1 == null ? TAU : a1); }
  // anillo en el suelo que se lee sobre piso claro u oscuro: sombra oscura debajo y la línea de color encima
  function ringP(g, x, y, r, col, a, w) { r = Math.max(0.5, r); g.globalAlpha = 0.45 * a; g.strokeStyle = '#140a18'; g.lineWidth = (w || 1) + 2; ell(g, x, y + 1, r, r * 0.42); g.stroke(); g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = w || 1; ell(g, x, y, r, r * 0.42); g.stroke(); }
  function drawGround(g) {
    if (!ready) return false; const G = GG(), T = G.time; let used = false;
    // charcos venenosos de la Alquimista
    for (const p of G.pools) if (p.k === 'smoke') { const a = Math.min(1, (p.life - p.t) / 0.5) * Math.min(1, p.t / 0.15), sc = 0.7 + 0.3 * Math.min(1, p.t / 0.25); used = true;
      g.globalAlpha = 0.35 * a; g.fillStyle = '#3a3448'; FX.disc(g, p.x, p.y, p.r * sc, 0.45); g.globalAlpha = 0.3 * a; g.fillStyle = '#8a80a0'; FX.disc(g, p.x - 2, p.y - 1, p.r * sc * 0.7, 0.4); }
    for (const p of G.pools) { if (p.k === 'smoke') continue; const a = Math.min(1, (p.life - p.t) / 0.5) * Math.min(1, p.t / 0.12), sc = 0.6 + 0.4 * Math.min(1, p.t / 0.18); used = true;
      g.globalAlpha = 0.75 * a; g.fillStyle = '#1c5a3a'; FX.disc(g, p.x, p.y, p.r * sc, 0.45); g.fillStyle = '#2f8a58'; FX.disc(g, p.x, p.y - 1, p.r * sc - 2, 0.45);
      g.globalAlpha = 0.6 * a; g.fillStyle = '#5fd890'; FX.disc(g, p.x - p.r * 0.25, p.y - 2, p.r * sc * 0.4, 0.35);
      g.globalAlpha = a; g.fillStyle = '#b8ffd8'; for (let k = 0; k < 6; k++) { const ang = T * 0.7 + k * 1.3, r2 = p.r * sc * (0.25 + 0.11 * k); g.fillRect(Math.round(p.x + Math.cos(ang) * r2), Math.round(p.y + Math.sin(ang) * r2 * 0.42), (k % 2) + 1, 1); } }
    // círculo alquímico bajo el caldero (muestra dónde cura)
    for (const c of G.cauldrons) { const a = Math.min(1, (c.life - c.t) / 0.4, c.t / 0.25), r = 44 * (0.7 + 0.3 * ease.out(Math.min(1, c.t / 0.3))), col = PC[patOf(c.by, 'especial')] || '#7fffb0', rot = T * 0.6; used = true;
      g.globalAlpha = 0.16 * a; g.fillStyle = col; FX.disc(g, c.x, c.y, r, 0.42); ringP(g, c.x, c.y, r, col, 0.95 * a, 2); ringP(g, c.x, c.y, r - 6, col, 0.8 * a, 1); g.globalAlpha = 0.8 * a; g.strokeStyle = col; g.lineWidth = 1;
      g.beginPath(); for (let k = 0; k <= 3; k++) { const an = rot + k * TAU / 3; const x = c.x + Math.cos(an) * (r - 5), y = c.y + Math.sin(an) * (r - 5) * 0.42; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      g.beginPath(); for (let k = 0; k <= 3; k++) { const an = -rot + PI + k * TAU / 3; const x = c.x + Math.cos(an) * (r - 5), y = c.y + Math.sin(an) * (r - 5) * 0.42; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      g.globalAlpha = 0.9 * a; g.fillStyle = col; for (let k = 0; k < 12; k++) { const an = rot * 0.5 + k / 12 * TAU; g.fillRect(Math.round(c.x + Math.cos(an) * (r - 2.5)), Math.round(c.y + Math.sin(an) * (r - 2.5) * 0.42), k % 3 ? 1 : 2, 1); }
      if (c.t < 0.35) { const k = c.t / 0.35; g.globalAlpha = 0.8 * (1 - k); g.strokeStyle = '#c8ffd8'; g.lineWidth = 2; ell(g, c.x, c.y, 10 + k * 40, (10 + k * 40) * 0.42); g.stroke(); } }
    for (const d of decals) { const p = d.t / d.life, a = Math.min(1, d.t / 0.1) * (1 - p * p); used = true;
      if (d.k === 'path') { const c = PC[d.p] || '#ffffff', L = Math.hypot(d.x1 - d.x0, d.y1 - d.y0), n = Math.max(2, Math.ceil(L / 2)); g.globalAlpha = 0.35 * a; g.fillStyle = c;
        for (let k = 0; k <= n; k++) { const u = k / n, x = lerp(d.x0, d.x1, u), y = lerp(d.y0, d.y1, u), w = 4 + Math.sin(u * PI) * 3; g.fillRect(Math.round(x - w), Math.round(y - 1), Math.round(w * 2), 3); }
        g.globalAlpha = 0.85 * a; for (let k = 0; k <= n; k += 2) { const u = k / n; if ((k + Math.floor(T * 12)) % 4 === 0) continue; g.fillRect(Math.round(lerp(d.x0, d.x1, u)), Math.round(lerp(d.y0, d.y1, u)), 1, 1); } continue; }
      if (d.k === 'scorch') { g.globalAlpha = 0.55 * a; g.fillStyle = '#1a0c06'; FX.disc(g, d.x, d.y, d.r, 0.4); g.globalAlpha = 0.4 * a; g.fillStyle = '#3a1a0a'; FX.disc(g, d.x + 1, d.y - 1, d.r * 0.6, 0.4);
        const q = mulberry((d.x * 7 + d.y) | 0); g.globalAlpha = a * (0.5 + 0.5 * Math.sin(T * 9 + d.x)); g.fillStyle = '#ff8a30'; for (let k = 0; k < 5; k++) g.fillRect(Math.round(d.x + (q() - 0.5) * d.r * 1.4), Math.round(d.y + (q() - 0.5) * d.r * 0.5), 1, 1); }
      else if (d.k === 'crack') { const L = Math.min(1, d.t / 0.3) * 120, q = mulberry((d.x0 | 0) * 3 + 7); let yy = d.y; g.globalAlpha = 0.85 * a; g.fillStyle = '#1a120c';
        for (let i = 0; i < L; i += 2) { yy += (q() - 0.5) * 2.2; yy = clamp(yy, d.y - 4, d.y + 4); g.fillRect(Math.round(d.x0 + d.f * i), Math.round(yy), 2, 1 + (i % 7 === 0 ? 1 : 0)); if (q() < 0.12) g.fillRect(Math.round(d.x0 + d.f * i), Math.round(yy + (q() < 0.5 ? -2 : 2)), 1, 2); }
        g.globalAlpha = 0.5 * a; g.fillStyle = '#e8c890'; for (let i = 0; i < L; i += 6) g.fillRect(Math.round(d.x0 + d.f * i), Math.round(d.y - 1), 1, 1); }
      else if (d.k === 'frost') { g.globalAlpha = 0.5 * a; g.fillStyle = '#c8eeff'; FX.disc(g, d.x, d.y, d.r, 0.4); g.globalAlpha = 0.6 * a; g.fillStyle = '#ffffff';
        const q = mulberry((d.x * 3 + d.y) | 0); for (let k = 0; k < 7; k++) { const an = q() * TAU, l = d.r * (0.4 + q() * 0.6); for (let i = 0; i < l; i += 2) g.fillRect(Math.round(d.x + Math.cos(an) * i), Math.round(d.y + Math.sin(an) * i * 0.4), 1, 1); } }
      else if (d.k === 'wet') { g.globalAlpha = 0.35 * a; g.fillStyle = '#2a6a9a'; FX.disc(g, d.x, d.y, d.r, 0.4); g.globalAlpha = 0.5 * a; g.fillStyle = '#9fe0ff'; g.fillRect(Math.round(d.x - d.r * 0.4), Math.round(d.y - 1), Math.round(d.r * 0.5), 1); }
      else if (d.k === 'volley') { const r = d.r * (0.85 + 0.15 * ease.out(Math.min(1, d.t / 0.2))), col = d.p ? PC[d.p] : '#9fd8ff', rot = T * 1.8, f = d.t > d.life - 0.4 ? (d.life - d.t) / 0.4 : 1;
        g.globalAlpha = 0.14 * f; g.fillStyle = col; FX.disc(g, d.x, d.y, r, 0.42); ringP(g, d.x, d.y, r, col, f, 2); ringP(g, d.x, d.y, r * 0.66, col, 0.7 * f, 1);
        g.globalAlpha = 0.9 * f; g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); g.moveTo(d.x - r * 0.3, d.y); g.lineTo(d.x + r * 0.3, d.y); g.moveTo(d.x, d.y - r * 0.13); g.lineTo(d.x, d.y + r * 0.13); g.stroke();
        g.globalAlpha = 0.9 * f; g.fillStyle = col; for (let k = 0; k < 4; k++) { const an = rot + k * PI / 2, x = d.x + Math.cos(an) * (r + 3), y = d.y + Math.sin(an) * (r + 3) * 0.42, ix = -Math.cos(an), iy = -Math.sin(an) * 0.42;
          for (let i = 0; i < 4; i++) g.fillRect(Math.round(x + ix * i - iy * (2 - i * 0.5)), Math.round(y + iy * i + ix * (2 - i * 0.5)), 1, 1), g.fillRect(Math.round(x + ix * i + iy * (2 - i * 0.5)), Math.round(y + iy * i - ix * (2 - i * 0.5)), 1, 1); }
        for (let k = 0; k < 16; k++) { const an = -rot * 0.5 + k / 16 * TAU; g.fillRect(Math.round(d.x + Math.cos(an) * r * 0.85), Math.round(d.y + Math.sin(an) * r * 0.85 * 0.42), 1, 1); } }
      else if (d.k === 'glyph') { const r = d.r * ease.out(Math.min(1, d.t / 0.3)); ringP(g, d.x, d.y, r, d.c, 0.9 * (1 - p), 2); ringP(g, d.x, d.y, r * 0.6, d.c, 0.7 * (1 - p), 1); g.globalAlpha = 0.8 * (1 - p); g.strokeStyle = d.c; g.lineWidth = 1;
        g.beginPath(); for (let k = 0; k <= 8; k++) { const an = k / 8 * TAU * 3 + T; const x = d.x + Math.cos(an) * r * (k % 2 ? 0.6 : 1), y = d.y + Math.sin(an) * r * (k % 2 ? 0.6 : 1) * 0.42; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    }
    g.globalAlpha = 1;
    if (typeof Ascension !== 'undefined' && Ascension.ground(g)) used = true;
    return used;
  }
  /* ---------- encima (mezcla normal): flechas clavadas, púas de raíz y hielo ---------- */
  // púas de raíz o de hielo que brotan del suelo (se hornean por altura y se cambian al crecer)
  const THC = {};
  function thornSpr(kind, h, lean) {
    h = clamp(Math.round(h / 2) * 2, 2, 40); lean = clamp(Math.round(lean), -6, 6); const key = kind + h + '_' + lean; if (THC[key]) return THC[key];
    const ice = kind === 'ice', W = 12 + Math.abs(lean) * 2, pal = ice ? Col.ramp('#8fd8f0', 6, { lo: 0.25, hi: 0.98, shift: 8 }) : Col.ramp('#5a8a2a', 5, { lo: 0.08, hi: 0.7 }).concat(Col.ramp('#6a4424', 4, { lo: 0.08, hi: 0.5 }));
    return (THC[key] = Pix.bake(W, h + 4, g => { const bx = W / 2, by = h + 2, w = ice ? 3.4 : 2.8;
      g.fillStyle = ice ? Col.str(pal[2]) : Col.str(pal[6]); g.beginPath(); g.moveTo(bx - w, by); g.quadraticCurveTo(bx + lean * 0.3 - w * 0.4, by - h * 0.5, bx + lean, by - h); g.quadraticCurveTo(bx + lean * 0.3 + w * 0.5, by - h * 0.5, bx + w, by); g.closePath(); g.fill();
      g.fillStyle = ice ? Col.str(pal[5]) : Col.str(pal[3]); g.beginPath(); g.moveTo(bx - w * 0.3, by); g.quadraticCurveTo(bx + lean * 0.3 - w * 0.1, by - h * 0.5, bx + lean, by - h); g.lineTo(bx + w * 0.2, by - 1); g.closePath(); g.fill();
      if (!ice && h > 10) { g.fillStyle = Col.str(pal[2]); g.beginPath(); g.ellipse(bx + lean * 0.5 + 2.5, by - h * 0.55, 2.4, 1.2, -0.4, 0, TAU); g.fill(); } },
      { pal, dither: 0, outline: true, rim: ice ? 0.6 : 0.3, rimCol: ice ? [255, 255, 255] : [230, 255, 180] }));
  }
  function depthItems() {
    if (!ready) return []; const out = [];
    for (const o of overs) { const p = o.t / o.life;
      if (o.k === 'arrow') out.push({ y: o.y, draw: img => img(S.arrow, o.x + o.tilt, o.y, 2, 10, p > 0.7 ? (1 - p) / 0.3 : 1) });
      else if (o.k === 'thorn') { const up = p < 0.2 ? ease.back(p / 0.2) : p > 0.75 ? 1 - (p - 0.75) / 0.25 : 1, h = o.h * up; if (h < 2) continue; const c = thornSpr(o.c, h, o.lean || 0);
        out.push({ y: o.y, draw: img => img(c, o.x, o.y, c.width / 2, c.height - 2) }); } }
    if (typeof Ascension !== 'undefined') for (const o of Ascension.depthItems()) out.push(o);
    return out;
  }
  function drawOver(g) { if (!ready) return false; const G = GG(); let used = false;
    if (G.room && G.room.id === 'andes') used = condor(g, G.time, G.room.RW) || used;
    if (typeof Ascension !== 'undefined' && G.asc) { Ascension.over(g); used = true; }
    return used; }
  // un cóndor que planea por el cielo de los Andes de vez en cuando
  function condor(g, T, W) {
    const per = 16, t = (T % per) / per; if (t > 0.55) return false; const k = t / 0.55, x = Math.round(lerp(-40, W + 40, k)), y = Math.round(24 + Math.sin(k * 5) * 6), fl = Math.sin(T * 2.2), span = 16;
    g.fillStyle = '#16141c'; g.fillRect(x - 4, y - 1, 9, 3); g.fillRect(x + 4, y - 2, 3, 2);
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + s * span * 0.5, y - 2 - fl * 2); g.lineTo(x + s * span, y - fl * 4); g.lineTo(x + s * span * 0.8, y + 1 - fl * 3); g.lineTo(x + s * 3, y + 2); g.closePath(); g.fill(); }
    g.fillStyle = '#f0f0f0'; g.fillRect(x + 3, y - 1, 2, 1); g.fillStyle = '#8a8a90'; g.fillRect(x - 10, y - fl * 2, 4, 1); g.fillRect(x + 7, y - fl * 2, 4, 1);
    return true;
  }
  /* ---------- aditivo (lienzo chico): estelas de golpe, Muro de escudo, Torbellino, flechas que caen, estados ---------- */
  function drawAdd(g) {
    if (!ready) return; const G = GG(), T = G.time;
    for (const h of G.heroes) { if (h.down) continue; const rise = heroLift(h), face = h.face;
      // estela del golpe con luz (del color del Patrono, legendaria o mítica)
      const k = swingK(h); if (k >= 0) { const geo = SW[h.kind][h.anim], col = swingCol(h) || '#ffe6b0', al = (swingCol(h) ? 0.85 : 0.45) * (1 - k), cx = h.x + face * geo.c[0], cy = h.y - rise + geo.c[1];
        if (geo.th) { const L = geo.len * Math.min(1, k * 4 + 0.4), x0 = cx + face * 6, x1 = cx + face * L, c = Col.hex(col);
          for (let i = 0; i <= Math.abs(x1 - x0); i++) { const f = i / Math.abs(x1 - x0 || 1); g.fillStyle = Col.str(Col.mix(c, [255, 255, 255], f * 0.7), al * (0.3 + 0.7 * f)); const xx = Math.round(x0 + face * i); g.fillRect(xx, Math.round(cy - 1), 1, f > 0.5 ? 3 : 2); } }
        else { const m = a => (face > 0 ? a : PI - a); FX.crescent(g, cx, cy, geo.r0 + 1, geo.r1 + 2, m(geo.a0), m(geo.a1), Col.hex(col), al, 1); } }
      // Muro de escudo: un domo de luz con rosetas delante del Guardián
      if (h.kind === 'guard') { const ag = age(h, 'blk', h.block > 0); if (ag >= 0) wall(g, h, ag, T); }
      // Torbellino: dos medialunas que giran alrededor de la Danzante
      if (h.anim === 'whirl') { const s = h.at * 5 * TAU, cx = h.x, cy = h.y - rise - 14, col = Col.hex(PC[patOf(h, 'especial')] || '#ffe8c8'), fade = h.at > 0.85 ? (1 - h.at) / 0.15 : Math.min(1, h.at / 0.08);
        FX.crescent(g, cx, cy, 22, 34, s, s + PI * 0.85, col, 0.9 * fade, 0.42); FX.crescent(g, cx, cy, 22, 34, s + PI, s + PI * 1.85, col, 0.9 * fade, 0.42);
        g.globalAlpha = 0.5 * fade; g.strokeStyle = Col.str(col); g.lineWidth = 1; for (let i = 0; i < 3; i++) { const a0 = -s * 0.6 + i * TAU / 3; g.beginPath(); g.ellipse(cx, h.y, 36, 15, 0, a0, a0 + 1.1); g.stroke(); } g.globalAlpha = 1; }
      // cristal que cubre al compañero
      if (h.crystal > 0) { const n = 3; for (let i = 0; i < n; i++) { const a = T * 2.4 + i / n * TAU, x = h.x + Math.cos(a) * 15, z = 22 + Math.sin(a * 1.3) * 10, y = h.y - rise - z + Math.sin(a) * 4;
        g.globalAlpha = Math.sin(a) > 0 ? 0.9 : 0.45; g.drawImage(S.crys[i % 3], Math.round(x - 3), Math.round(y - 5)); } g.globalAlpha = 1; }
    }
    // flechas de la lluvia: rayas largas que caen
    for (const s of G.shots) if (s.k === 'rain') { const x = Math.round(s.x), y = Math.round(s.y - s.z); for (let i = 0; i < 12; i++) { g.fillStyle = `rgba(200,236,255,${0.7 * (1 - i / 12)})`; g.fillRect(x, y - i, 1, 1); } g.fillStyle = '#ffffff'; g.fillRect(x, y, 1, 2); }
    // estados en las criaturas (lo que brilla): chispas que saltan, ondas del eco, marca de la Arquera
    for (const e of G.foes) { if (e.state === 'die' || e.inert) continue; const s = e.st || {}, H = hgt(e), w = e.boss ? 26 : 10;
      if (s.electrizado > 0) { const q = mulberry(((e.nid || e.x) | 0) + Math.floor(T * 18) * 31); for (let i = 0; i < (e.boss ? 4 : 3); i++) { const x0 = e.x + (q() - 0.5) * w * 2.4, y0 = e.y - 4 - q() * H * 0.9, an = q() * TAU, L = 10 + q() * 14, x1 = x0 + Math.cos(an) * L, y1 = y0 + Math.sin(an) * L;
        const pts = FX.jag(q, x0, y0, x1, y1, 4, 7); g.strokeStyle = 'rgba(90,160,255,0.5)'; g.lineWidth = 3; g.beginPath(); pts.forEach(([x, y], k2) => (k2 ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke();
        g.strokeStyle = `rgba(230,245,255,${0.7 + q() * 0.3})`; g.lineWidth = 1; g.beginPath(); pts.forEach(([x, y], k2) => (k2 ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); } }
      if (s.resonante > 0) for (let i = 0; i < 3; i++) { const ph = ((T * 1.4 + i / 3) % 1), r = 8 + ph * (e.boss ? 44 : 24); g.globalAlpha = 0.85 * (1 - ph); g.strokeStyle = i % 2 ? '#ffc8f0' : '#f28ad8'; g.lineWidth = ph < 0.4 ? 2 : 1; g.beginPath(); g.ellipse(e.x, e.y - H * 0.5, r, r * 0.85, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; }
      if (s.cegado > 0) for (let i = 0; i < 3; i++) { const a = T * 5 + i / 3 * TAU, x = Math.round(e.x + Math.cos(a) * 10), y = Math.round(e.y - H * 0.95 - 2 + Math.sin(a) * 3); g.fillStyle = Math.sin(a) > 0 ? '#ffffff' : '#fff0a0'; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); }
      if (e.mark > 0) { const cx = Math.round(e.x), cy = Math.round(e.y - H * 0.5), r = 9 + Math.sin(T * 8) * 1.5, rot = T * 2; g.strokeStyle = 'rgba(255,90,70,0.9)'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.stroke();
        g.fillStyle = '#ffb0a0'; for (let k = 0; k < 4; k++) { const a = rot + k * PI / 2; for (let i = 0; i < 3; i++) g.fillRect(Math.round(cx + Math.cos(a) * (r + 1 + i)), Math.round(cy + Math.sin(a) * (r + 1 + i)), 1, 1); } g.fillStyle = '#ffffff'; g.fillRect(cx, cy, 1, 1); }
      if (e.boss && e.state === 'die') { /* (los rayos del jefe que cae van en bossRays) */ }
    }
    for (const e of G.foes) if (e.boss && e.state === 'die') bossRays(g, e, T);
    if (G.room && G.room.id === 'norte' && !G.room.inCave) aurora(g, T, G.room.RW);
    if (typeof Ascension !== 'undefined') Ascension.add(g);
  }
  /* Muro de escudo: un domo de luz delante del Guardián, con rosetas babilonias y un filo brillante; sube con un rebote y,
     al parar un golpe, una onda lo recorre */
  // la aurora del Norte: tres cintas que ondulan en el cielo
  function aurora(g, T, W) {
    const cols = [[64, 232, 160], [120, 255, 200], [170, 110, 255]];
    for (let i = 0; i < 3; i++) { const y0 = 12 + i * 9, c = cols[i];
      for (let x = 0; x < W; x += 2) { const y = y0 + Math.sin(x * 0.011 + T * 0.35 + i * 1.7) * 7 + Math.sin(x * 0.03 - T * 0.6) * 2, h = 10 + Math.sin(x * 0.02 + T * 0.5 + i) * 5, a = (0.12 + 0.1 * Math.sin(x * 0.015 + T * 0.8 + i * 2)) * (i === 2 ? 0.7 : 1);
        g.fillStyle = Col.str(c, a); g.fillRect(x, Math.round(y), 2, Math.round(h)); g.fillStyle = Col.str(c, a * 1.6); g.fillRect(x, Math.round(y + h - 2), 2, 1); } }
  }
  function wall(g, h, ag, T) {
    const face = h.face, rise = Math.min(1, ag / 0.16), up = rise < 1 ? ease.back(rise) : 1, end = h.block < 0.2 ? h.block / 0.2 : 1, H = 50 * up, col = Col.hex(PC[patOf(h, 'especial')] || '#ffcc60'), hi = Col.mix(col, [255, 255, 255], 0.65);
    const rip = h._ripple && T - h._ripple < 0.4 ? (T - h._ripple) / 0.4 : -1, cx = h.x + face * 2, cy = h.y + 2, RX = 26, RY = 20, N = 15;
    for (let i = -N; i <= N; i++) { const th = i / N * 1.25, x = Math.round(cx + face * Math.cos(th) * RX), y = Math.round(cy + Math.sin(th) * RY), edge = Math.abs(i) / N, fres = edge * edge;
      for (let z = 0; z < H; z++) { const zt = z / 50, top = z >= Math.floor(H) - 1, band = Math.max(0, 1 - Math.abs(((z - ag * 60) % 50 + 50) % 50 - 25) / 3);
        const gx = (i + N) % 5, gz = Math.round(z) % 10, ros = (gx === 2 && (gz === 4 || gz === 3 || gz === 5)) || (gz === 4 && (gx === 1 || gx === 3)), dot = gx === 0 && gz === 9;
        const rw = rip >= 0 ? Math.max(0, 1 - Math.abs(Math.hypot(i / N * 26, z - 22) - rip * 40) / 5) * (1 - rip) : 0;
        let a = (0.12 + fres * 0.5 + band * 0.3 + rw * 0.8) * (0.55 + 0.45 * (1 - zt)); if (ros) a += 0.45; if (dot) a += 0.3; if (top || Math.abs(i) === N) a = 1; a *= end; if (a < 0.06) continue;
        g.fillStyle = Col.str(top || ros || rw > 0.3 ? hi : col, Math.min(1, a)); g.fillRect(x, y - z, 1, 1); } }
    g.globalAlpha = end; g.strokeStyle = Col.str(hi); g.lineWidth = 1; g.beginPath(); g.ellipse(cx, cy, RX, RY, 0, face > 0 ? -1.25 : PI - 1.25, face > 0 ? 1.25 : PI + 1.25); g.stroke(); g.globalAlpha = 1;
  }
  function bossRays(g, e, T) {
    const t = e.t || 0, k = Math.min(1, t / 1.6), fade = t > 1.6 ? Math.max(0, 1 - (t - 1.6) / 0.5) : 1; if (fade <= 0) return;
    const cx = e.x, cy = e.y - (e.kind === 'naga' ? 34 : 52), n = 9, q = mulberry(7);
    for (let i = 0; i < n; i++) { const a = q() * TAU + T * 0.15 * (i % 2 ? 1 : -1), L = (40 + q() * 90) * k, w = 0.06 + q() * 0.05;
      g.fillStyle = `rgba(255,236,180,${0.35 * fade * (0.6 + 0.4 * Math.sin(T * 9 + i))})`; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a - w) * L, cy + Math.sin(a - w) * L); g.lineTo(cx + Math.cos(a + w) * L, cy + Math.sin(a + w) * L); g.closePath(); g.fill(); }
  }

  /* ---------- sobre cada criatura (a resolución completa, en su lugar de profundidad) ---------- */
  // en la Cima las criaturas son ecos de los otros pisos
  const isEcho = e => !e.boss && (e.echo || (GG().room && GG().room.id === 'cima'));
  function foeOver(e, c, ox, oy, api) {
    if (!ready) return; const s = e.st || {}, G = GG(), T = G.time, H = hgt(e);
    if (isEcho(e)) { api.tinted(c, '#3a2a8a', 0.42, e.x, e.y, ox, oy); api.tinted(c, '#b8a8ff', 0.16 + 0.1 * Math.sin(T * 4 + e.x * 0.1), e.x, e.y, ox, oy, 'lighter'); }
    const ag = {}; for (const k of ['quemado', 'mojado', 'electrizado', 'enredado', 'congelado', 'resonante', 'maldito']) ag[k] = age(e, k, s[k] > 0);
    if (s.mojado > 0) { api.tinted(c, '#2a80d8', 0.3, e.x, e.y, ox, oy); api.tinted(c, '#9fe0ff', 0.1 + 0.05 * Math.sin(T * 4 + e.x), e.x, e.y, ox, oy, 'lighter'); }
    if (s.maldito > 0) { api.tinted(c, '#1c0a2c', 0.36 + 0.08 * Math.sin(T * 5), e.x, e.y, ox, oy); api.tinted(c, '#a274e8', 0.08 + 0.08 * Math.sin(T * 7), e.x, e.y, ox, oy, 'lighter'); }
    if (s.congelado > 0) { const k = Math.min(1, ag.congelado / 0.15); api.tinted(c, '#bfeaff', 0.55 * k, e.x, e.y, ox, oy); api.tinted(c, s.maldito > 0 ? '#b89aff' : '#ffffff', (0.12 + 0.08 * Math.sin(T * 6)) * k, e.x, e.y, ox, oy, 'lighter');
      if (!e.boss) api.img(S.ice[((e.nid || 0) | 0) % 2], e.x, e.y + 3, 22, 28, k); }
    if (s.quemado > 0) { api.tinted(c, '#ff6a10', 0.07 + 0.06 * Math.sin(T * 17 + e.x), e.x, e.y, ox, oy, 'lighter'); api.tinted(c, '#3a1008', 0.18, e.x, e.y, ox, oy);
      const n = e.boss ? 5 : 3, sp = e.boss ? 30 : 8; for (let i = 0; i < n; i++) { const fx = e.x + (i - (n - 1) / 2) * sp * 0.9 + Math.sin(T * 3 + i) * 2, fy = e.y - H * (0.25 + ((i * 0.37) % 1) * 0.55); api.img(S.flame[Math.floor(T * 14 + i * 2) % 6], fx, fy, 4, 13); } }
    if (s.electrizado > 0) { const fl = Math.floor(T * 24 + e.x) % 3; api.tinted(c, fl === 0 ? '#ffffff' : '#6fb8ff', fl === 0 ? 0.55 : 0.16, e.x, e.y, ox, oy, 'lighter'); }
    if (s.enredado > 0 && !e.boss) { const f = Math.min(2, Math.floor(ag.enredado / 0.07)); api.img(S.roots[f], e.x, e.y + 3, 21, 30); }
    if (s.maldito > 0 && !e.boss) { const sg = Dones.sigil('sombra'), y = e.y - H * 0.92 - 6 + Math.sin(T * 4) * 1.5; api.img(sg, e.x, y, 9, 9, 0.75 + 0.25 * Math.sin(T * 6)); }
  }
  /* ---------- sobre cada héroe: aura de las piezas míticas ---------- */
  function heroOver(h, fr, rise, api) {
    if (!ready || h.down) return; const G = GG(), eq = eqOf(h), c = h.face > 0 ? fr.r : fr.l, ox = h.face > 0 ? Hero.OX : Hero.FW - Hero.OX;
    if (h.cold > 0.05 || h.frozen > 0) { const k = h.frozen > 0 ? 1 : h.cold; api.tinted(c, '#a8dcf4', 0.42 * k, h.x, h.y - rise, ox, Hero.OY); if (h.frozen > 0) api.tinted(c, '#ffffff', 0.1 + 0.05 * Math.sin(G.time * 6), h.x, h.y - rise, ox, Hero.OY, 'lighter');
      if (h.cold > 0.5 && h.frozen <= 0 && Math.floor(G.time * 4) % 2 === 0) api.img(Dones.sigil('escarcha'), h.x, h.y - 84 - rise, 9, 9, 0.9); }
    const chest = eq.chest && eq.chest.rar === 4, head = eq.head && eq.head.rar === 4;
    if (chest || head) api.tinted(c, Col.str(mythCol(G.time)), 0.1 + 0.06 * Math.sin(G.time * 3), h.x, h.y - rise, ox, Hero.OY, 'lighter');
    if (h.crystal > 0) api.tinted(c, '#9fe8ff', 0.16 + 0.08 * Math.sin(G.time * 8), h.x, h.y - rise, ox, Hero.OY, 'lighter');
  }
  /* ---------- caídas: la criatura se deshace en sus pixeles ---------- */
  const PXD = new WeakMap();
  function pixData(c) { let d = PXD.get(c); if (d) return d; const im = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < im.length; i += 4) if (im[i] > 0) n++; d = { w: c.width, h: c.height, d: im, n }; PXD.set(c, d); return d; }
  const DIE = { golem: 'clay', mush: 'ash', scarab: 'shell', jackal: 'sand', macaque: 'ash', yaksha: 'stone', sombra: 'shade', lamassu: 'bronze', sphinx: 'sand',
    bronce: 'ash', puma: 'stone', draugr: 'frost', lobo: 'ash', inmortal: 'sand', pavo: 'glass' };
  /* la criatura se deshace: cada bloque de pixeles (del tamaño del paso) sale con su color, así al principio se ve la figura
     entera y después se desarma: el barro y la piedra se desmoronan en pedazos que caen al piso, la arena se la lleva el
     viento, la ceniza sube, la sombra se disuelve en humo */
  function dissolve(e, c, ox, oy, lift, target) {
    const D = pixData(c), st = clamp(Math.ceil(Math.sqrt(D.n / ((target || 240) * FX.budget))), 1, 4), style = isEcho(e) ? 'echo' : DIE[e.kind] || 'ash', G = GG();
    const away = e._kd != null ? e._kd : (G.heroes[0] ? Math.sign(e.x - (G.heroes[0].x + G.heroes[1].x) / 2) || 1 : 1);
    let top = D.h, bot = 0; for (let y = 0; y < D.h; y += st) for (let x = 0; x < D.w; x += st) if (D.d[(y * D.w + x) * 4 + 3]) { if (y < top) top = y; if (y > bot) bot = y; }
    const hh = Math.max(1, bot - top);
    for (let y = 0; y < D.h; y += st) for (let x = 0; x < D.w; x += st) { const i = (y * D.w + x) * 4; if (!D.d[i + 3]) continue;
      const col = Col.str([D.d[i], D.d[i + 1], D.d[i + 2]]), wx = e.x - ox + x, z = oy - y - st + 1 + (lift || 0), up = 1 - (y - top) / hh, dx = (x - ox) / 24;
      if (style === 'clay' || style === 'stone' || style === 'bronze') FX.cpart({ sh: 'chunk', x: wx, y: e.y + rr(-3, 3), z, vx: dx * rr(10, 40) + away * rr(0, 30) * up, vy: rr(-14, 14), vz: rr(-10, 50) * up, g: 520, size: st, col, dk: style === 'clay' ? '#5a2a14' : style === 'stone' ? '#3a3a30' : '#5a3818', life: rr(1.1, 1.9), drag: 0.95 });
      else if (style === 'sand') FX.cpart({ sh: 'chunk', x: wx, y: e.y + rr(-3, 3), z, vx: away * rr(20, 90) * (0.4 + up) + dx * 10, vy: rr(-6, 6), vz: rr(-6, 20), g: 90, size: Math.max(1, st - 1), col: Math.random() < 0.45 ? pick(['#e8c890', '#d8b070', '#f4dca8']) : col, life: rr(0.5, 1.2), drag: 0.97, floor: true });
      else if (style === 'frost') FX.cpart({ sh: 'chunk', x: wx, y: e.y + rr(-3, 3), z, vx: dx * rr(14, 50) + away * rr(0, 26) * up, vy: rr(-10, 10), vz: rr(0, 50) * up, g: 480, size: st, col: Math.random() < 0.35 ? pick(['#c8eeff', '#9fdcf4', '#ffffff']) : col, dk: '#3a5a7a', life: rr(0.9, 1.6), drag: 0.95 });
      else if (style === 'glass') FX.cpart({ sh: 'shard', x: wx, y: e.y, z, vx: dx * rr(40, 110), vy: rr(-20, 20), vz: rr(30, 140), g: 460, size: Math.max(1, st - 1), spin: rr(-18, 18), rot: rnd() * TAU, col, add: Math.random() < 0.3, life: rr(0.5, 1), drag: 0.96 });
      else if (style === 'echo') FX.cpart({ sh: Math.random() < 0.3 ? 'star' : 'chunk', x: wx, y: e.y, z, vx: dx * 10, vy: 0, vz: rr(14, 50) + up * 20, g: -20, size: st, col: pick(['#b8a8ff', '#8a7aff', '#ffffff', '#d8c8ff']), add: true, life: rr(0.5, 1), drag: 0.96, floor: false, ph: rnd() * 9 });
      else if (style === 'shade') FX.cpart({ sh: 'puff', x: wx, y: e.y, z, vx: dx * 16, vy: 0, vz: rr(14, 40) * (0.5 + up), g: 0, r: 1, r1: 3, col: '#1a1028', hi: '#6a5aa8', al: 0.7, life: rr(0.4, 0.8), drag: 0.96, floor: false });
      else if (style === 'shell') FX.cpart({ sh: 'chunk', x: wx, y: e.y, z, vx: dx * rr(30, 80), vy: rr(-12, 12), vz: rr(30, 110), g: 420, size: st, col, dk: '#0c3a34', life: rr(0.6, 1.1), drag: 0.95 });
      else FX.cpart({ sh: 'chunk', x: wx, y: e.y, z, vx: dx * rr(6, 20) + away * rr(0, 14), vy: rr(-6, 6), vz: rr(16, 46) + up * 30, g: -24, size: st, col, life: rr(0.45, 0.95) * (0.6 + up * 0.6), drag: 0.97, floor: false }); // ceniza que sube
      if (Math.random() < 0.08) FX.cpart({ sh: 'spark', x: wx, y: e.y, z, vx: dx * 60, vy: 0, vz: rr(40, 120), g: 200, col: '#fff2c0', add: true, life: rr(0.15, 0.3), drag: 0.9, floor: false });
    }
    const gold = style === 'bronze' || style === 'shell';
    for (let i = 0; i < (e.boss ? 30 : 6); i++) FX.cpart({ sh: 'star', x: e.x + rr(-12, 12) * (e.boss ? 3 : 1), y: e.y, z: rr(4, oy * 0.6), vx: rr(-30, 30), vy: 0, vz: rr(20, 70), g: 0, col: gold ? pick(['#ffd767', '#fff2c0']) : pick(['#fff2c0', '#ffffff']), add: true, life: rr(0.4, 0.9), floor: false, ph: rnd() * 9 });
    if (style === 'frost') for (let i = 0; i < 5; i++) FX.cpart({ sh: 'puff', x: e.x + rr(-12, 12), y: e.y, z: rr(4, oy * 0.5), vx: rr(-20, 20), vy: 0, vz: rr(4, 16), g: 0, r: 2, r1: 8, col: '#dff4ff', al: 0.5, life: rr(0.7, 1.1), drag: 0.92, floor: false });
    if (style === 'clay' || style === 'stone' || style === 'sand') for (let i = 0; i < 4; i++) FX.cpart({ sh: 'puff', x: e.x + rr(-12, 12), y: e.y + 2, z: 2, vx: rr(-30, 30), vy: rr(-5, 5), vz: rr(4, 14), g: 0, r: 2, r1: 8, col: style === 'sand' ? '#e8d0a0' : style === 'stone' ? '#b8b4a0' : '#c8a080', al: 0.5, life: rr(0.6, 1), drag: 0.9, floor: false });
    FX.cadd({ k: 'ring', x: e.x, y: e.y, r0: 4, r1: e.boss ? 90 : 30, w: 2, col: 'rgba(255,226,170,A)', life: 0.35 });
    bloom(e.x, e.y - oy * 0.35, e.boss ? 90 : 26, '#fff0d0', 0.9, e.boss ? 0.5 : 0.18);
    FX.clight(e.x, e.y - oy * 0.4, e.boss ? 320 : 90, [255, 220, 160], 0.9, e.boss ? 0.8 : 0.3);
  }
  function foeDie(e, fr, ox, oy, api) {
    if (!ready) return false; const G = GG(), c = e.face > 0 ? fr.r : fr.l;
    if (!e._dz) { e._dz = G.time || 1e-6; dissolve(e, c, ox, oy, 0, e.kind === 'scarab' ? 140 : 250); }
    const k = (G.time - e._dz) / 0.1; if (k < 1) api.img(e.face > 0 ? fr.wr : fr.wl, e.x, e.y, ox, oy, k < 0.4 ? 1 : (1 - k) / 0.6);
    return true;
  }
  // jefes: se rajan de luz; a los 1,6 s se deshacen (true = ya no se dibuja el cuerpo)
  function bossBody(e, fr, ox, oy, lift, a, api) {
    if (!ready || e.state !== 'die') return false; const t = e.t || 0, c = e.face > 0 ? fr.r : fr.l;
    if (t < 1.6) { api.img(c, e.x, e.y - lift, ox, oy, a); api.tinted(c, '#fff0c0', (0.15 + 0.15 * Math.sin(t * 20)) * Math.min(1, t / 0.6), e.x, e.y - lift, ox, oy, 'lighter'); return true; }
    if (!e._dz) { e._dz = GG().time || 1e-6; dissolve(e, c, ox, oy, lift, 520); }
    const k = (GG().time - e._dz) / 0.15; if (k < 1) api.img(e.face > 0 ? fr.wr : fr.wl, e.x, e.y - lift, ox, oy, 1 - k);
    return true;
  }
  /* ---------- luces y brillos ---------- */
  function lights(L) {
    if (!ready) return; const G = GG(), T = G.time;
    for (const h of G.heroes) { if (h.down) continue; if (h.kind === 'guard' && h.block > 0) L(h.x + h.face * 16, h.y - 20, 110, Col.hex(PC[patOf(h, 'especial')] || '#ffd070'), 0.55);
      if (h.anim === 'whirl') L(h.x, h.y - 16, 90, Col.hex(PC[patOf(h, 'especial')] || '#ffe8c8'), 0.4);
      const k = swingK(h), sc = k >= 0 ? swingCol(h) : null; if (sc) L(h.x + h.face * 24, h.y - 26, 80, Col.hex(sc), 0.5 * (1 - k)); }
    for (const e of G.foes) { if (e.state === 'die') { if (e.boss && (e.t || 0) < 2.2) L(e.x, e.y - 40, 260 * Math.min(1, (e.t || 0) / 1.2), [255, 220, 150], 0.7); continue; } const s = e.st; if (!s) continue; const H = hgt(e);
      if (s.quemado > 0) L(e.x, e.y - H * 0.4, e.boss ? 140 : 60, [255, 140, 50], 0.55 + 0.15 * Math.sin(T * 15 + e.x));
      if (s.electrizado > 0) L(e.x, e.y - H * 0.5, e.boss ? 120 : 50, [140, 200, 255], Math.floor(T * 20 + e.x) % 3 ? 0.25 : 0.6);
      if (s.congelado > 0) L(e.x, e.y - H * 0.4, e.boss ? 110 : 46, [170, 230, 255], 0.35); }
    if (G.room && G.room.id === 'norte' && !G.room.inCave) { L(G.room.RW / 2 + Math.sin(T * 0.25) * 220, Room.WALL + 30, 340, [110, 255, 190], 0.16 + 0.07 * Math.sin(T * 0.7)); L(G.room.RW / 2 - Math.sin(T * 0.2) * 180, Room.WALL + 60, 260, [170, 120, 255], 0.08 + 0.05 * Math.sin(T * 0.9)); }
    if (typeof Ascension !== 'undefined') Ascension.lights(L);
  }
  function glow(glowAt) {
    if (!ready) return; const G = GG(), T = G.time;
    for (const s of G.shots) if (s.k === 'rain') glowAt('#cfeeff', s.x, s.y - s.z, 5, 0.6);
    for (const o of blooms) { const p = o.t / o.life; glowAt(o.c, o.x, o.y, o.r * (0.7 + 0.5 * p), o.a * (1 - p) * (1 - p)); }
    for (const e of G.foes) { if (e.state === 'die' || !e.st) continue; const H = hgt(e);
      if (e.st.quemado > 0) glowAt('#ff9a40', e.x, e.y - H * 0.45, e.boss ? 40 : 18, 0.45 + 0.15 * Math.sin(T * 13 + e.x));
      if (e.st.maldito > 0) glowAt('#a274e8', e.x, e.y - H - 10, 8, 0.6); }
    for (const d of decals) if (d.k === 'beam') { const p = d.t / d.life, a = (p < 0.15 ? p / 0.15 : 1 - (p - 0.15) / 0.85) * 0.9, c = d.myth ? rgbHex(mythCol(T * 2)) : d.c;
      for (let i = 0; i < 6; i++) glowAt(c, d.x, d.y - i * 24, d.r * (1.6 - i * 0.12), a * (1 - i * 0.12)); glowAt('#ffffff', d.x, d.y - 12, d.r * 0.8, a * 0.6); }
    if (typeof Ascension !== 'undefined') Ascension.glow(glowAt);
  }
  function screen(ctx, V) {
    const G = GG(), W = G.wind;
    if (W && !G.asc) { const on = W.t > W.warn && W.t < W.warn + W.T, warn = W.t <= W.warn, a = warn ? 0.5 + 0.5 * Math.sin(W.t * 18) : on ? Math.min(1, (W.warn + W.T - W.t) / 0.4) : 0;
      if (a > 0.02) { ctx.setTransform(1, 0, 0, 1, 0, 0); const s = Math.max(2, Math.round(V.Hd / 110)), x0 = W.dir > 0 ? V.Wd * 0.06 : V.Wd * 0.94, y = V.Hd * 0.5;
        ctx.globalAlpha = a; for (let k = 0; k < 3; k++) { const x = x0 + W.dir * k * s * 4 + (on ? W.dir * ((G.time * 60) % (s * 4)) : 0); ctx.fillStyle = k === 1 ? '#ffffff' : '#c8dcf0';
          for (let i = 0; i < 4; i++) { ctx.fillRect(Math.round(x + W.dir * i * s), Math.round(y - (3 - i) * s), s, s); ctx.fillRect(Math.round(x + W.dir * i * s), Math.round(y + (3 - i) * s), s, s); } }
        ctx.globalAlpha = 1; } }
    if (typeof Ascension !== 'undefined') Ascension.screen(ctx, V);
  }
  function clear() { decals = []; overs = []; blooms = []; }
  return { init, PC, PRGB, cosmetic, depthItems, thornSpr, iceImg: () => S.ice[0], stateFx, drawGround, drawOver, drawAdd, foeOver, heroOver, foeDie, bossBody, lights, glow, screen, clear, patronSpray, dissolve, decals: () => decals, overs: () => overs, push: (k, o) => (k === 'decal' ? decals : overs).push(o) };
})();
