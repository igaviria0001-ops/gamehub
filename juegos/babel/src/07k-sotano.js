/* =========================================================================
   LOS SÓTANOS — algunas salas secretas esconden una escalera hacia abajo.
   Abajo hay oscuridad de verdad y una sola antorcha (dura unos 3 minutos):
   quien la lleva alumbra; se le pasa al compañero con PAREJA; si su dueño cae,
   queda en el suelo y hay que recogerla. Los soportes de la pared se encienden
   con la antorcha (le cuesta 15 s) y esa parte queda iluminada.
   Las criaturas de la sombra salen de lo oscuro: solo avanzan a oscuras; la
   luz las hace retroceder y las deja expuestas (+60 % de daño).
   Dos cuartos: el primero lleva al segundo, donde está el tesoro (una pieza
   mejor de lo que hay arriba). De ahí se sube a las salas que siguen.
   Cada mundo, su sótano: la cisterna bajo los jardines (Babilonia), la tumba
   pintada (Egipto), el cenote turquesa (Angkor), la mina de plata con el Tío
   (los Andes), la cueva de hielo con el guerrero congelado (el Norte), el
   qanat con sus pozos de luz —a su luz no entran las sombras— (Persia) y la
   bóveda de las estrellas (la Cima).
   En línea: la antorcha va en la instantánea (tc); los soportes encendidos y
   el tesoro, en lo usado de la sala.
   ========================================================================= */
const Sotano = (() => {
  const G = Game.G, RW = 672, WALL = 118, TORCH = 180;
  const NAME = { babilonia: 'LA CISTERNA BAJO LOS JARDINES', egipto: 'LA TUMBA PINTADA', angkor: 'EL CENOTE TURQUESA', andes: 'LA MINA DE PLATA', norte: 'LA CUEVA DE HIELO', persia: 'EL QANAT', cima: 'LA BÓVEDA DE LAS ESTRELLAS' };
  Game.FOE.sombra = { hp: 74, r: 11, spd: 86, reach: 44, wind: 0.36, dmg: 0.15, atk: 0.26, wait: 0.5, type: 'lunger', shadow: 10, eye: '#c8f4ff', markY: 52, wa: 0.4, cols: ['#3a2a5a', '#7a5ab0', '#c8f4ff', '#120a1e'] };
  const C = (n, i) => Pal.c(n, i);
  let art = null;
  function bake() {
    if (art) return art;
    const sconce = lit => Pix.bake(20, 26, g => { g.translate(10, 24);
      g.fillStyle = C('bronze', 1); g.fillRect(-1, -14, 2, 14); g.fillRect(-6, -4, 12, 2); g.fillStyle = C('bronze', 3); g.fillRect(-1, -14, 1, 14);
      g.fillStyle = C('bronze', 2); g.beginPath(); g.moveTo(-6, -18); g.lineTo(6, -18); g.lineTo(3, -13); g.lineTo(-3, -13); g.closePath(); g.fill(); g.fillStyle = C('gold', 4); g.fillRect(-6, -18, 12, 1);
      if (!lit) { g.fillStyle = C('wood', 1); g.fillRect(-2, -21, 4, 4); } }, { pal: Pal.set('bronze', 'gold', 'wood'), dither: 0, outline: true, rim: 0.3 });
    const torch = Pix.bake(10, 20, g => { g.translate(5, 19); g.fillStyle = C('wood', 2); g.fillRect(-1, -14, 3, 14); g.fillStyle = C('wood', 4); g.fillRect(-1, -14, 1, 14); g.fillStyle = C('bronze', 3); g.fillRect(-2, -16, 5, 3); }, { pal: Pal.set('wood', 'bronze'), dither: 0, outline: true, rim: 0.3 });
    const column = world => Pix.bake(30, 90, g => { g.translate(15, 88); const st = world === 'egipto' ? 'sand' : world === 'angkor' ? 'khmer' : world === 'andes' ? 'andstone' : world === 'norte' ? 'pine' : world === 'persia' ? 'tile' : world === 'cima' ? 'marble' : 'glaze';
      g.fillStyle = C(st, 1); g.fillRect(-11, -6, 22, 6); g.fillStyle = Col.str(Col.mix(Pal.R[st][2], [10, 8, 20], 0.2)); g.fillRect(-8, -82, 16, 76);
      for (let y = -80; y < -6; y += 6) { g.fillStyle = C(st, 1); g.fillRect(-8, y, 16, 1); if ((y / 6) % 2) g.fillRect(0, y, 1, 6); else { g.fillRect(-4, y, 1, 6); g.fillRect(4, y, 1, 6); } }
      g.fillStyle = C(st, 3); g.fillRect(-8, -82, 2, 76); g.fillStyle = C(st, 2); g.fillRect(-12, -88, 24, 6); g.fillStyle = C('gold', 3); g.fillRect(-12, -88, 24, 1);
      g.fillStyle = 'rgba(20,40,40,0.5)'; g.fillRect(-8, -16, 16, 10); }, { pal: Pal.set('glaze', 'sand', 'khmer', 'gold', 'andstone', 'pine', 'tile', 'marble'), dither: 0.25, outline: true, rim: 0.25 });
    const sarco = Pix.bake(70, 40, g => { g.translate(35, 38);
      g.fillStyle = C('stone', 1); g.fillRect(-32, -12, 64, 12); g.fillStyle = C('gold', 3); g.beginPath(); g.moveTo(-30, -12); g.quadraticCurveTo(-34, -22, -24, -26); g.lineTo(24, -26); g.quadraticCurveTo(34, -22, 30, -12); g.closePath(); g.fill();
      g.fillStyle = C('gold', 5); g.fillRect(-22, -25, 44, 2); g.fillStyle = C('faience', 3); for (let x = -18; x < 20; x += 6) g.fillRect(x, -22, 3, 8); g.fillStyle = C('ink', 1); g.beginPath(); g.ellipse(-26, -19, 5, 6, 0, 0, TAU); g.fill();
      g.fillStyle = C('gold', 4); g.beginPath(); g.ellipse(-26, -19, 4, 5, 0, 0, TAU); g.fill(); g.fillStyle = C('ink', 0); g.fillRect(-28, -21, 1, 1); g.fillRect(-25, -21, 1, 1); }, { pal: Pal.set('stone', 'gold', 'faience', 'ink'), dither: 0.2, outline: true, rim: 0.3 });
    // los Andes: el Tío de la mina (dueño del cerro: cuernos, ojos de vidrio, ofrendas de coca a sus pies) y la vagoneta en sus rieles
    const tio = Pix.bake(34, 44, g => { g.translate(17, 42);
      g.fillStyle = C('clay', 1); g.fillRect(-12, -8, 24, 8); g.fillStyle = C('clay', 3); g.fillRect(-12, -9, 24, 2);
      g.fillStyle = C('clay', 2); g.beginPath(); g.ellipse(0, -18, 9, 11, 0, 0, TAU); g.fill(); g.fillStyle = C('clay', 3); g.fillRect(-6, -26, 5, 12);
      g.fillStyle = C('clay', 3); g.beginPath(); g.ellipse(0, -32, 7, 7, 0, 0, TAU); g.fill();
      for (const sx of [-1, 1]) { g.fillStyle = C('bone', 4); g.beginPath(); g.moveTo(sx * 4, -37); g.lineTo(sx * 9, -44); g.lineTo(sx * 6, -36); g.closePath(); g.fill(); }
      g.fillStyle = '#ffe080'; g.fillRect(-4, -34, 2, 2); g.fillRect(2, -34, 2, 2); g.fillStyle = C('crimson', 3); g.fillRect(-3, -29, 6, 1);
      g.fillStyle = C('weave', 3); g.fillRect(-9, -12, 18, 3); g.fillStyle = C('weave2', 3); for (let x = -8; x < 9; x += 3) g.fillRect(x, -12, 1, 3);
      g.fillStyle = C('leaf', 3); for (const [x, y] of [[-9, -3], [-5, -2], [6, -3], [9, -2]]) g.fillRect(x, y, 3, 2); g.fillStyle = C('bone', 4); g.fillRect(2, -4, 1, 3);
    }, { pal: Pal.set('clay', 'bone', 'crimson', 'weave', 'weave2', 'leaf').concat([[255, 224, 128]]), dither: 0.2, outline: true, rim: 0.3 });
    const cart = Pix.bake(40, 30, g => { g.translate(20, 28);
      g.fillStyle = C('wood', 1); g.beginPath(); g.moveTo(-16, -20); g.lineTo(16, -20); g.lineTo(13, -6); g.lineTo(-13, -6); g.closePath(); g.fill();
      g.fillStyle = C('wood', 3); g.fillRect(-16, -20, 32, 2); g.fillStyle = C('steel', 2); g.fillRect(-15, -14, 30, 2); g.fillRect(-15, -9, 30, 1);
      g.fillStyle = C('steel', 4); for (let x = -12; x < 14; x += 5) { g.beginPath(); g.arc(x, -21, 2.4, PI, TAU); g.fill(); } g.fillStyle = '#e8eef8'; g.fillRect(-6, -23, 2, 1); g.fillRect(4, -22, 2, 1);
      for (const x of [-9, 9]) { g.fillStyle = C('steel', 1); g.beginPath(); g.arc(x, -4, 4, 0, TAU); g.fill(); g.fillStyle = C('steel', 3); g.beginPath(); g.arc(x, -4, 1.6, 0, TAU); g.fill(); }
    }, { pal: Pal.set('wood', 'steel').concat([[232, 238, 248]]), dither: 0.2, outline: true, rim: 0.3 });
    // el Norte: un guerrero congelado dentro de un bloque de hielo
    const frozen = Pix.bake(36, 52, g => { g.translate(18, 50);
      g.fillStyle = 'rgba(150,210,240,0.85)'; g.beginPath(); g.moveTo(-15, 0); g.lineTo(-16, -38); g.lineTo(-8, -48); g.lineTo(10, -46); g.lineTo(16, -34); g.lineTo(15, 0); g.closePath(); g.fill();
      g.fillStyle = 'rgba(40,70,110,0.9)'; g.beginPath(); g.ellipse(0, -30, 5, 6, 0, 0, TAU); g.fill(); g.fillRect(-6, -24, 12, 18); g.fillRect(-5, -6, 4, 5); g.fillRect(1, -6, 4, 5);
      g.fillStyle = 'rgba(90,110,140,0.95)'; g.fillRect(-6, -37, 12, 4); g.fillRect(-1, -37, 2, 9); g.fillStyle = 'rgba(160,140,90,0.9)'; g.fillRect(7, -26, 2, 20); g.fillRect(5, -30, 6, 5);
      g.fillStyle = 'rgba(235,250,255,0.95)'; g.fillRect(-13, -36, 2, 26); g.fillRect(-9, -44, 6, 2); g.fillRect(10, -30, 2, 12);
    }, { pal: Pal.set('frost', 'iron', 'cloak', 'gold').concat([[235, 250, 255], [40, 70, 110]]), dither: 0.1, outline: true, rim: 0.4, alpha: 1 });
    art = { sconce: [sconce(0), sconce(1)], torch, column: {}, sarco, tio, cart, frozen };
    for (const w of ['babilonia', 'egipto', 'angkor', 'andes', 'norte', 'persia', 'cima']) art.column[w] = column(w);
    return art;
  }

  /* ---------- la antorcha y la luz ---------- */
  const torchPos = () => { const T = G.torch; if (!T) return null; if (T.by >= 0) { const h = G.heroes[T.by]; return { x: h.x + h.face * 9, y: h.y }; } return { x: T.x, y: T.y }; };
  const torchR = () => { const T = G.torch; if (!T || T.t <= 0) return 0; return 150 * (0.45 + 0.55 * Math.min(1, T.t / 40)); };
  function isLit(x, y) {
    const R = G.room; if (!R || !R.dark) return true;
    const p = torchPos(), r = torchR(); if (p && r && Math.hypot(x - p.x, (y - p.y) * 1.3) < r * 0.62) return true;
    for (const s of R.sconces || []) if (G.room && s.slot != null && Torre.RS.u[s.slot] && Math.hypot(x - s.x, (y - (WALL + 40)) * 1.3) < 130) return true;
    for (const w of R.wells || []) if (Math.hypot(x - w.x, (y - w.y) * 1.8) < 44) return true;
    return false;
  }
  function lights(L) {
    const R = G.room; if (!R || !R.dark) return; const T = G.time;
    const p = torchPos(), r = torchR(); if (p && r) { const f = 0.9 + 0.1 * Math.sin(T * 13) + 0.05 * Math.sin(T * 31); L(p.x, p.y - 26, r * 2 * f, [255, 160, 80], 1); L(p.x, p.y - 26, r * 0.9, [255, 220, 160], 0.6); }
    for (const s of R.sconces || []) if (Torre.RS.u[s.slot]) L(s.x, WALL - 10, 280 * (0.94 + 0.06 * Math.sin(T * 11 + s.x)), [255, 150, 70], 1);
    if (R.shaft) L(R.shaft.x, R.shaft.y, 220, [140, 230, 220], 0.55);
    for (const w of R.wells || []) L(w.x, w.y - 10, 130 * (0.95 + 0.05 * Math.sin(T * 2 + w.x)), G.floor && G.floor.world === 'cima' ? [200, 170, 255] : [255, 236, 190], 0.6);
  }

  /* ---------- amueblar ---------- */
  function furnish(R, sp, F, q) {
    const A = bake(); R.dark = true; R.sun = false; R.ambient = [16, 14, 26]; R.grade = Object.assign({}, R.grade, { tint: [120, 110, 200], amt: 0.07, vig: 0.9 });
    R.props = R.props.filter(p => !p.fire); R.lights = []; R.sconces = [];
    if (!G.torch) G.torch = { by: (G.trans && G.trans.by) || 0, x: 0, y: 0, t: TORCH };
    const g = R.bg.getContext('2d');
    g.fillStyle = 'rgba(6,4,12,0.5)'; g.fillRect(0, 0, RW, 416);
    if (F.world === 'babilonia') { // la cisterna: agua quieta entre columnas de ladrillo vidriado
      R.pools = [{ x: 200, y: 250, rx: 84, ry: 30 }, { x: 472, y: 250, rx: 84, ry: 30 }];
      for (const p of R.pools) { g.fillStyle = '#0a1820'; g.beginPath(); g.ellipse(p.x, p.y, p.rx + 6, p.ry + 4, 0, 0, TAU); g.fill(); g.fillStyle = '#1c3a48'; g.beginPath(); g.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, TAU); g.fill(); g.fillStyle = '#2c5a68'; g.beginPath(); g.ellipse(p.x - 10, p.y - 6, p.rx * 0.6, p.ry * 0.4, 0, 0, TAU); g.fill(); }
      for (const x of [120, 280, 392, 552]) for (const y of [178, 330]) R.props.push({ x, y, img: A.column.babilonia, ox: 15, oy: 88, shadow: 12 });
    } else if (F.world === 'egipto') { // la tumba: el muro pintado con dioses y ofrendas
      for (let x = 30, k = 0; x < RW - 30; x += 22, k++) { if (R.doors.some(d => Math.abs(d.x - x) < d.w + 12)) continue; const y = 52, col = ['#c84a2e', '#2aa8b8', '#e8b84a', '#2c55b0'][k % 4];
        g.fillStyle = '#e8d8b0'; g.fillRect(x - 9, y - 2, 18, 44); g.fillStyle = col; g.fillRect(x - 3, y + 12, 6, 18); g.fillStyle = '#5a3a20'; g.beginPath(); g.arc(x, y + 8, 3.5, 0, TAU); g.fill(); g.fillStyle = '#1a1a2a'; g.fillRect(x - 4, y + 4, 8, 3);
        g.fillStyle = '#5a3a20'; g.fillRect(x - 2, y + 30, 1, 8); g.fillRect(x + 1, y + 30, 1, 8); g.fillStyle = '#e8b84a'; g.fillRect(x - 9, y - 2, 18, 2); g.fillRect(x - 9, y + 40, 18, 2); if (k % 3 === 0) { g.fillStyle = '#c84a2e'; g.fillRect(x + 4, y + 10, 4, 2); } }
      if (sp.step === 2) { R.props.push({ x: RW / 2 - 130, y: 200, img: A.sarco, ox: 35, oy: 38, shadow: 26 }, { x: RW / 2 + 130, y: 200, img: Pix.flip(A.sarco), ox: 35, oy: 38, shadow: 26 }); }
    } else if (F.world === 'andes') { // la mina de plata: vigas de madera, vetas que brillan, rieles, la vagoneta y el Tío
      const vein = (x, y, L) => { let a = q() * TAU; g.strokeStyle = '#b8c4d8'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < L; k += 6) { a += (q() - 0.5) * 1.2; x += Math.cos(a) * 6; y += Math.sin(a) * 3; g.lineTo(x, y); } g.stroke(); g.strokeStyle = '#eef4ff'; g.lineWidth = 1; g.stroke(); };
      for (let i = 0; i < 14; i++) vein(30 + q() * (RW - 60), 20 + q() * 90, 30 + q() * 50);
      for (let i = 0; i < 8; i++) vein(40 + q() * (RW - 80), 150 + q() * 220, 20 + q() * 30);
      // rieles de lado a lado
      for (const y of [306, 318]) { g.fillStyle = '#2a2030'; g.fillRect(0, y, RW, 3); g.fillStyle = '#9aa6ba'; g.fillRect(0, y, RW, 1); }
      for (let x = 6; x < RW; x += 16) { g.fillStyle = '#4a3020'; g.fillRect(x, 302, 8, 22); g.fillStyle = '#6a4a30'; g.fillRect(x, 302, 8, 2); }
      // vigas
      for (const x of [60, 200, 472, 612]) { g.fillStyle = '#3a2414'; g.fillRect(x - 5, 10, 10, WALL - 6); g.fillStyle = '#6a4424'; g.fillRect(x - 5, 10, 3, WALL - 6); }
      g.fillStyle = '#4a2e18'; g.fillRect(0, 10, RW, 8); g.fillStyle = '#7a5030'; g.fillRect(0, 10, RW, 2);
      R.props.push({ x: 150, y: 312, img: A.cart, ox: 20, oy: 28, shadow: 16 }, { x: RW - 96, y: 196, img: A.tio, ox: 17, oy: 42, shadow: 14 });
      R.solids.push({ x0: 134, y0: 304, x1: 166, y1: 316 }, { x0: RW - 110, y0: 186, x1: RW - 82, y1: 198 });
      R.glints = [[RW - 100, 162], [RW - 92, 162]];
    } else if (F.world === 'norte') { // la cueva de hielo: piso de hielo con grietas, carámbanos arriba, cristales y un guerrero en el hielo
      const gr = g.createLinearGradient(0, WALL, 0, 416); gr.addColorStop(0, 'rgba(120,180,220,0.35)'); gr.addColorStop(1, 'rgba(60,110,160,0.25)'); g.fillStyle = gr; g.fillRect(0, WALL, RW, 416 - WALL);
      for (let i = 0; i < 26; i++) { let x = q() * RW, y = WALL + 20 + q() * 260; g.strokeStyle = 'rgba(220,245,255,0.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (q() - 0.5) * 30; y += (q() - 0.5) * 12; g.lineTo(x, y); } g.stroke(); }
      for (let x = 4; x < RW; x += 9 + q() * 8) { const L = 10 + q() * 34; g.fillStyle = 'rgba(200,240,255,0.9)'; g.beginPath(); g.moveTo(x - 3, 8); g.lineTo(x + 3, 8); g.lineTo(x, 8 + L); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(x - 1, 9, 1, L * 0.6); }
      for (let i = 0; i < 9; i++) { const x = 30 + q() * (RW - 60), y = WALL - 4 - q() * 40, h = 14 + q() * 20; g.fillStyle = 'rgba(120,200,240,0.9)'; g.beginPath(); g.moveTo(x - 5, y); g.lineTo(x, y - h); g.lineTo(x + 5, y); g.closePath(); g.fill(); g.fillStyle = 'rgba(230,250,255,0.95)'; g.fillRect(x - 1, y - h + 4, 1, h - 6); }
      R.props.push({ x: 120, y: 200, img: A.frozen, ox: 18, oy: 50, shadow: 14 }); R.solids.push({ x0: 104, y0: 190, x1: 136, y1: 202 });
      R.lights.push({ x: 120, y: 170, r: 90, c: [120, 200, 255], a: 0.35 });
    } else if (F.world === 'persia') { // el qanat: el canal de agua cruza la sala bajo bóvedas de ladrillo; los pozos de luz alumbran desde arriba
      for (let x = 0; x < RW; x += 84) { g.strokeStyle = '#5a3a24'; g.lineWidth = 4; g.beginPath(); g.arc(x + 42, WALL - 6, 40, PI, TAU); g.stroke(); g.strokeStyle = '#8a5a34'; g.lineWidth = 1; g.stroke(); }
      const cy = 262; g.fillStyle = '#3a2a1c'; g.fillRect(0, cy - 16, RW, 32); g.fillStyle = '#0e2a34'; g.fillRect(0, cy - 12, RW, 24);
      const wg = g.createLinearGradient(0, cy - 12, 0, cy + 12); wg.addColorStop(0, '#1a6a7a'); wg.addColorStop(1, '#0a3440'); g.fillStyle = wg; g.fillRect(0, cy - 10, RW, 20);
      for (let x = 0; x < RW; x += 12) { g.fillStyle = '#8a6a4a'; g.fillRect(x, cy - 16, 10, 3); g.fillRect(x + 6, cy + 13, 10, 3); }
      R.pools = [{ x: RW / 2, y: cy, rx: RW / 2, ry: 9 }]; R.solids.push({ x0: 0, y0: cy - 9, x1: 150, y1: cy + 9 }, { x0: 214, y0: cy - 9, x1: 458, y1: cy + 9 }, { x0: 522, y0: cy - 9, x1: RW, y1: cy + 9 });
      for (const x of [182, 490]) { g.fillStyle = '#6a4a30'; g.fillRect(x - 32, cy - 14, 64, 28); g.fillStyle = '#9a7a52'; for (let k = 0; k < 64; k += 8) g.fillRect(x - 32 + k, cy - 14, 6, 28); } // dos puentecitos
      R.wells = [{ x: 120, y: 330 }, { x: RW / 2, y: 196 }, { x: RW - 120, y: 330 }];
      for (const w of R.wells) { const gw = g.createRadialGradient(w.x, w.y, 2, w.x, w.y, 40); gw.addColorStop(0, 'rgba(255,240,200,0.4)'); gw.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gw; g.beginPath(); g.ellipse(w.x, w.y, 40, 17, 0, 0, TAU); g.fill(); }
    } else if (F.world === 'cima') { // la bóveda de las estrellas: piso oscuro con estrellas y piedras que flotan
      g.fillStyle = 'rgba(14,8,30,0.6)'; g.fillRect(0, 0, RW, 416);
      for (let i = 0; i < 260; i++) { g.fillStyle = q() < 0.2 ? '#ffffff' : q() < 0.5 ? '#c8b8ff' : '#8a7ac8'; g.fillRect(Math.round(q() * RW), Math.round(q() * 416), 1, 1); }
      g.strokeStyle = 'rgba(200,170,255,0.35)'; g.lineWidth = 1; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(RW / 2, 262, 90 + k * 60, 36 + k * 24, 0, 0, TAU); g.stroke(); }
      R.wells = [{ x: RW / 2, y: 262 }];
    } else { // el cenote: agua turquesa en un pozo de roca, raíces que cuelgan y un hilo de luz desde arriba
      R.pools = [{ x: RW / 2, y: 262, rx: 150, ry: 50 }]; const p = R.pools[0];
      g.fillStyle = '#2a3a2a'; g.beginPath(); g.ellipse(p.x, p.y + 4, p.rx + 10, p.ry + 8, 0, 0, TAU); g.fill();
      const gr = g.createRadialGradient(p.x, p.y, 4, p.x, p.y, p.rx); gr.addColorStop(0, '#5fe0d0'); gr.addColorStop(0.6, '#1f9a9a'); gr.addColorStop(1, '#0a3a40'); g.fillStyle = gr; g.save(); g.translate(p.x, p.y); g.scale(1, p.ry / p.rx); g.beginPath(); g.arc(0, 0, p.rx, 0, TAU); g.fill(); g.restore();
      R.shaft = { x: p.x, y: p.y - 10 }; R.beam = { x: p.x, y: p.y - 10 };
      for (let i = 0; i < 9; i++) { const x = 60 + i * 70 + (q() - 0.5) * 20; g.strokeStyle = '#3a2a18'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, 18); for (let y = 18; y < 120 + q() * 60; y += 8) g.lineTo(x + Math.sin(y * 0.1 + i) * 4, y); g.stroke(); }
    }
    // soportes para la antorcha en el muro del fondo
    for (const x of [96, 236, 436, 576]) { if (R.doors.some(d => Math.abs(d.x - x) < d.w + 26)) continue; const s = { x, slot: null }; R.sconces.push(s); }
    R.sconces.forEach(s => { s.slot = Torre.slot(s); R.props.push({ x: s.x, y: WALL + 1, shadow: 0, draw: img => { const lit = !!Torre.RS.u[s.slot]; img(A.sconce[lit ? 1 : 0], s.x, WALL - 20, 10, 24); if (lit) img(R.fire[Math.floor(G.time * 11 + s.x) % 6], s.x, WALL - 40, 9, 25); } });
      Torre.inter(R, { x: s.x, y: R.bounds[2] + 8, r: 40, o: s, label: h => (Torre.RS.u[s.slot] || !G.torch || G.torch.by !== h.id || G.torch.t < 20 ? null : 'ENCENDER EL SOPORTE (−15 S DE ANTORCHA)'), sub: () => 'Esta parte queda iluminada', use: h => {
        if (Torre.RS.u[s.slot] || !G.torch || G.torch.by !== h.id) return; Torre.RS.u[s.slot] = 1; G.torch.t -= 15; Game.play(h, 'a1'); FX.burst(s.x, WALL - 40, 20, 16, ['#ffb040', '#ffe080'], 70, { add: true, g: -40 }); } }); });
    // la antorcha en el suelo se recoge
    Torre.inter(R, { get x() { return G.torch && G.torch.by < 0 ? G.torch.x : -999; }, get y() { return G.torch && G.torch.by < 0 ? G.torch.y : -999; }, r: 30, o: { k: 'torch' }, label: () => (G.torch && G.torch.by < 0 ? 'TOMAR LA ANTORCHA' : null), sub: () => '', use: h => { if (G.torch && G.torch.by < 0) G.torch.by = h.id; } });
    // el tesoro del sótano (segundo cuarto)
    if (sp.step === 2) { const cx = RW / 2, cy = 214, o = Torre.slot({ k: 'chest', x: cx, y: cy });
      R.props.push({ x: cx, y: cy, shadow: 16, draw: img => img(Util.chest(false, !!Torre.RS.u[o.slot]), cx, cy, 24, 38) }); R.solids.push({ x0: cx - 18, y0: cy - 10, x1: cx + 18, y1: cy + 1 });
      Torre.inter(R, { x: cx, y: cy + 8, r: 30, o, label: () => (Torre.RS.u[o.slot] ? null : 'ABRIR EL TESORO DEL SÓTANO'), sub: () => 'Una pieza mejor que las de arriba', use: h => openTreasure(o, h, cx, cy) });
      R.glints = [[cx, cy]]; }
    R.name = NAME[F.world] || R.name;
    G.shadeT = 2.5;
  }
  function openTreasure(o, h, cx, cy) {
    if (Torre.RS.u[o.slot]) return; Torre.RS.u[o.slot] = 1; Game.play(h, 'a1'); G.shake = 5;
    if (typeof Equipo !== 'undefined') { Equipo.drop(h.id, 'sotano'); for (let k = 0; k < 14; k++) G.loot.push({ x: cx + rr(-10, 10), y: cy + rr(-4, 8), t: rr(0, 0.4), kind: k < 3 ? 'part' : 'gold', vz: rr(90, 160), z: 10 }); FX.burst(cx, cy - 14, 10, 30, ['#d9b8ff', '#ffffff', '#ffd767'], 130, { add: true, g: 60 }); return; }
    const i = h.id, gear = G.gear[i], slots = ['head', 'chest', 'cape', 'hands', 'feet', 'weapon'], up = slots.filter(s => (gear[s] || 0) === 1), s0 = up.length ? pick(up) : pick(slots.filter(s => (gear[s] || 0) < 2).concat(['weapon']));
    G.gear[i] = Object.assign({}, gear, { [s0]: Math.min(2, (gear[s0] || 0) + 1) }); h.spr = Hero.get(h.kind, i, G.gear[i]);
    const SN = { head: 'CASCO', chest: 'PECHO', cape: 'CAPA', hands: 'BRAZALES', feet: 'BOTAS', weapon: 'ARMA' }; FX.text(h.x, h.y - 80, SN[s0] + (G.gear[i][s0] === 2 ? ' MÍTICO' : ' NUEVO'), '#d9b8ff', true);
    for (let k = 0; k < 14; k++) G.loot.push({ x: cx + rr(-10, 10), y: cy + rr(-4, 8), t: rr(0, 0.4), kind: k < 3 ? 'part' : 'gold', vz: rr(90, 160), z: 10 });
    FX.burst(cx, cy - 14, 10, 30, ['#d9b8ff', '#ffffff', '#ffd767'], 130, { add: true, g: 60 }); FX.add({ k: 'ring', x: cx, y: cy, r0: 4, r1: 50, w: 3, col: 'rgba(220,190,255,A)', life: 0.5 });
  }
  function start(sp) {
    Game.roomCleared(true); G.banner = { s: NAME[G.floor.world] || 'EL SÓTANO', t: 0, life: 2.6 };
    if (sp.step === 1) FX.text(RW / 2, 300, 'PAREJA: PASAR LA ANTORCHA', '#ffd890', true);
  }

  /* ---------- cada cuadro (anfitrión) ---------- */
  function step(sim) {
    const R = G.room; if (!R || !R.dark) { if (G.torch && G.floor && G.room && !G.room.dark && !G.trans) G.torch = null; return; }
    const T = G.torch; if (!T) return;
    if (T.t > 0) { T.t -= sim; if (T.t <= 0) { T.t = 0; G.banner = { s: 'LA ANTORCHA SE APAGÓ', t: 0, life: 2.2 }; } else if (T.t < 30 && Math.floor(T.t) !== Math.floor(T.t + sim) && Math.floor(T.t) % 10 === 0) FX.text(G.heroes[Math.max(0, T.by)].x, G.heroes[Math.max(0, T.by)].y - 80, '¡LA ANTORCHA SE APAGA!', '#ffb070', true); }
    if (T.by >= 0 && G.heroes[T.by].down) { const h = G.heroes[T.by]; T.x = h.x; T.y = h.y + 4; T.by = -1; FX.text(h.x, h.y - 60, 'SE CAYÓ LA ANTORCHA', '#ffb070'); }
    // la máquina recoge la antorcha caída
    if (T.by < 0) for (const h of G.heroes) if (G.ctrl[h.id] === 'ai' && !h.down) { if (Math.hypot(h.x - T.x, h.y - T.y) < 20) T.by = h.id; else h.goTo = { x: T.x, y: T.y, t: 0.3 }; }
    // criaturas de la sombra que salen de lo oscuro
    const n = G.foes.filter(e => e.kind === 'sombra' && e.state !== 'die').length, cap = R.node.step === 2 ? 5 : 4;
    G.shadeT -= sim * (T.t <= 0 ? 2 : 1);
    if (G.shadeT <= 0 && n < cap) { G.shadeT = rr(2.6, 4);
      for (let k = 0; k < 20; k++) { const x = rr(R.bounds[0] + 10, R.bounds[1] - 10), y = rr(R.bounds[2] + 20, R.bounds[3] - 10);
        if (isLit(x, y) || G.heroes.some(h => Math.hypot(h.x - x, h.y - y) < 130)) continue;
        const F = Game.FOE.sombra, hp = F.hp * Game.hpMul(); G.foes.push({ kind: 'sombra', x, y, vx: 0, vy: 0, face: x < RW / 2 ? 1 : -1, anim: 'walk', at: rr(0, 1), hp, max: hp, state: 'enter', t: 0, hurt: 0, last: [-9, -9], alpha: 0, r: F.r, tele: null, mark: 0, slow: 0 });
        FX.burst(x, y, 10, 10, ['#3a2a5a', '#7a5ab0'], 40, { g: -20 }); break; } }
  }
  // las sombras: a la luz retroceden, no atacan y se ven a medias
  const prevFoe = Game.onFoeStep;
  Game.onFoeStep = (e, sim) => { if (prevFoe) prevFoe(e, sim); if (e.kind !== 'sombra' || e.state === 'enter') return;
    const lit = isLit(e.x, e.y); e.lit = lit;
    if (lit) { e.spdMul = -0.55; if (e.state === 'walk' || e.state === 'idle') e.t = 0; if (e.state === 'wind') { e.state = 'rec'; e.t = 0; if (e.tele) { e.tele.life = 0; e.tele = null; } } e.alpha = Math.max(0.45, (e.alpha || 1) - sim * 3); }
    else { e.spdMul = (e.spdMul || 1) * (G.torch && G.torch.t <= 0 ? 1.3 : 1); e.alpha = Math.min(1, (e.alpha || 0.45) + sim * 3); } };
  const prevDmg = Game.dmgMod;
  Game.dmgMod = (e, from, amt, opts) => { amt = prevDmg ? prevDmg(e, from, amt, opts) : amt; return e.kind === 'sombra' && e.lit ? amt * 1.6 : amt; };
  // PAREJA pasa la antorcha (si el compañero está cerca)
  const prevPar = Game.parejaHook;
  Game.parejaHook = h => { if (G.room && G.room.dark && G.torch && G.torch.by === h.id) { const o = G.heroes[1 - h.id]; if (!o.down && dist(h, o) < 120) { G.torch.by = o.id; FX.text(o.x, o.y - 76, 'LA ANTORCHA PASA', '#ffd890'); return true; } }
    return prevPar ? prevPar(h) : false; };

  /* ---------- dibujo ---------- */
  function depthItems() {
    const out = [], R = G.room; if (!R || !R.dark || !G.torch) return out; const A = bake(), p = torchPos(), T = G.torch;
    out.push({ y: (T.by >= 0 ? G.heroes[T.by].y : T.y) + 1, draw: img => { const up = T.by >= 0 ? 30 : 4; img(A.torch, p.x, p.y - up + 18, 5, 19); if (T.t > 0) img(R.fire[Math.floor(G.time * 12) % 6], p.x, p.y - up, 9, 25, 0.5 + 0.5 * Math.min(1, T.t / 30)); } });
    return out;
  }
  function glow(glowAt) {
    const R = G.room; if (!R || !R.dark) return; const p = torchPos(), r = torchR(), T = G.time;
    if (p && r) { const up = G.torch.by >= 0 ? 30 : 4; glowAt('#ff9a40', p.x, p.y - up - 8, 30 * (0.9 + 0.1 * Math.sin(T * 14)), 0.9); glowAt('#ffe0a0', p.x, p.y - up - 10, 10, 0.9); }
    for (const s of R.sconces || []) if (Torre.RS.u[s.slot]) glowAt('#ff9a40', s.x, WALL - 46, 30, 0.85);
    for (const e of G.foes) if (e.kind === 'sombra' && e.state !== 'die') { const fr = Beast.sets.sombra && Beast.sets.sombra.idle[0], ey = fr && fr.eyes ? fr.eyes : [[2, -34], [6, -33]]; for (const [ex, eyy] of ey) glowAt('#c8f4ff', e.x + (e.face > 0 ? ex + 1 : -ex - 1), e.y + eyy, 6, 0.9 * (e.alpha == null ? 1 : e.alpha)); }
  }
  // la barrita de la antorcha (junto al nombre del piso)
  function hud(ctx, x, y) {
    const T = G.torch; if (!T || !G.room || !G.room.dark) return; const w = 60, f = clamp(T.t / TORCH, 0, 1);
    ctx.fillStyle = '#140c14'; ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, 5); ctx.fillStyle = '#3a2410'; ctx.fillRect(x - w / 2, y, w, 3);
    ctx.fillStyle = f < 0.17 ? (Math.floor(G.time * 6) % 2 ? '#ff6a3a' : '#ffb070') : '#ffb040'; ctx.fillRect(x - w / 2, y, Math.round(w * f), 3);
    Pix.text(ctx, 'ANTORCHA', x, y + 5, { col: '#ffd890', outline: '#140c14', align: 'center' });
  }
  return { furnish, start, step, lights, depthItems, glow, hud, isLit, NAME, torchPos };
})();
