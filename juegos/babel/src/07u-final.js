/* =========================================================================
   EL FINAL — vencido el Arquitecto, la última puerta lleva a la cima de la
   torre. Los dos suben a la plataforma bajo las estrellas: la Piedra Angular
   baja del cielo a su pedestal, los sellos de los siete mundos suben y giran
   alrededor, un rayo de luz sale hacia el cielo («LA TORRE ESTÁ COMPLETA») y
   después los créditos con lo que hicieron (pisos, jefes, caídas, tiempo).
   Al terminar: se anota el logro (bab_logros: torres completadas, la mejor
   vez) y la partida se cierra (ya no se puede seguir: la torre es de ellos).
   Tocar (o J/1) después de los primeros segundos salta a los créditos; en
   los créditos, vuelve a la portada. En línea cada aparato ve lo mismo.
   ========================================================================= */
const Final = (() => {
  const G = Game.G, KEY = 'logros';
  const SEALS = [['BABILONIA', '#4a7ae8'], ['EGIPTO', '#ffd24a'], ['ANGKOR', '#3fd08a'], ['LOS ANDES', '#ff6a4a'], ['ESCANDINAVIA', '#9fe8ff'], ['PERSIA', '#2fd0c4'], ['LA CIMA', '#d090ff']];
  let stone = null, ped = null;
  const T0 = { banner: 0.8, drop: 2.4, hit: 4.4, seals: 5.2, beam: 9.6, credits: 12.5 };
  function art() {
    if (stone) return;
    stone = Pix.bake(26, 26, g => { g.translate(13, 13);
      g.fillStyle = Pal.c('marble', 2); g.beginPath(); g.moveTo(-10, -6); g.lineTo(0, -11); g.lineTo(10, -6); g.lineTo(10, 6); g.lineTo(0, 11); g.lineTo(-10, 6); g.closePath(); g.fill();
      g.fillStyle = Pal.c('marble', 4); g.beginPath(); g.moveTo(-10, -6); g.lineTo(0, -11); g.lineTo(10, -6); g.lineTo(0, -1); g.closePath(); g.fill();
      g.fillStyle = Pal.c('marble', 1); g.beginPath(); g.moveTo(0, -1); g.lineTo(10, -6); g.lineTo(10, 6); g.lineTo(0, 11); g.closePath(); g.fill();
      g.fillStyle = Pal.c('gold', 5); for (const [x, y] of [[-7, -1], [-5, 1], [-7, 3], [-4, 4], [3, 1], [5, 3], [7, 0], [4, 6]]) { g.fillRect(x, y, 2, 1); g.fillRect(x, y + 1, 1, 1); }
      g.fillStyle = '#ffffff'; g.fillRect(-1, -8, 2, 1);
    }, { pal: Pal.set('marble', 'gold').concat([[255, 255, 255]]), dither: 0.15, outline: true, rim: 0.5 });
    ped = Util.pedestal();
  }
  /* ---------- empezar ---------- */
  function start(puppet) {
    art(); const R = G.room, cx = R.RW / 2, cy = 236;
    G.fin = { t: 0, cx, cy, puppet: !!puppet, done: false, stats: stats() };
    for (const D of R.doors) D.open = false; G.cleared = true; G.foes = []; G.hazards = [];
    R.props.push({ x: cx, y: cy, img: ped, ox: 12, oy: 31, shadow: 12 }); R.solids.push({ x0: cx - 10, y0: cy - 6, x1: cx + 10, y1: cy + 1 });
    R.props.push({ x: cx, y: cy + 0.5, shadow: 0, draw: img => drawStone(img) });
    if (!puppet) G.heroes.forEach((h, i) => { h.goTo = { x: cx + (i ? 44 : -44), y: cy + 40, t: 3 }; });
    R.ambient = [64, 56, 104]; R.grade = { tint: [150, 120, 255], amt: 0.08, vig: 0.85 }; R.sun = false; // de noche, bajo las estrellas: así brilla la luz
  }
  Game.startFinal = start;
  function stats() {
    const L = Object.assign({ torres: 0, mejor: 0 }, Store.get(KEY, {}));
    return { t: Math.round(G.playT || 0), caidas: G.caidas || 0, oro: G.gold || 0, kinds: G.kinds.slice(), names: (typeof Hud !== 'undefined' && Hud.names) || null, torres: (L.torres || 0) + 1, mejor: L.mejor || 0 };
  }
  // se anota una sola vez: torres completadas y la mejor vez (en este aparato)
  function record() {
    const F = G.fin; if (!F || F.saved) return; F.saved = true;
    const L = Object.assign({ torres: 0, mejor: 0, lista: [] }, Store.get(KEY, {}));
    L.torres = (L.torres || 0) + 1; if (F.stats.t > 0 && (!L.mejor || F.stats.t < L.mejor)) L.mejor = F.stats.t;
    L.lista = (Array.isArray(L.lista) ? L.lista : []).concat([{ fecha: Date.now(), oficios: F.stats.kinds, tiempo: F.stats.t, caidas: F.stats.caidas }]).slice(-20);
    Store.set(KEY, L);
  }
  /* ---------- cada cuadro (los dos aparatos: el final es solo para mirar) ---------- */
  function tick(real) {
    const F = G.fin; if (!F) return; const t0 = F.t; F.t += real;
    const at = k => t0 < T0[k] && F.t >= T0[k];
    if (at('banner')) G.banner = { s: 'LA CIMA DE BABEL', t: 0, life: 2.6 };
    if (at('hit')) { G.shake = 12; G.flash = 0.5; FX.burst(F.cx, F.cy - 30, 30, 50, ['#ffffff', '#ffe9a8', '#d090ff'], 220, { add: true, g: 40 }); for (const r of [70, 130, 200]) FX.add({ k: 'ring', x: F.cx, y: F.cy, r0: 6, r1: r, w: 3, col: 'rgba(255,240,200,A)', life: 0.5 + r / 400 }); }
    if (at('beam')) { G.banner = { s: 'LA TORRE ESTÁ COMPLETA', t: 0, life: 3 }; G.shake = 8; G.flash = 0.35; if (!F.puppet) record(); }
    if (at('credits') && F.puppet) record();
    for (let i = 0; i < 7; i++) { const ts = T0.seals + i * 0.55; if (t0 < ts && F.t >= ts) { const [n, c] = SEALS[i], p = seal(i); FX.text(p.x, p.y - 30, n, c, true); FX.burst(p.x, p.y, 20, 14, [c, '#ffffff'], 90, { add: true, g: 0 }); } }
    if (Math.random() < 0.5 && F.t > T0.hit) { const a = Math.random() * TAU, r = 40 + Math.random() * 120; FX.cpart({ sh: 'star', x: F.cx + Math.cos(a) * r, y: F.cy + Math.sin(a) * r * 0.4, z: rr(0, 60), vx: 0, vy: 0, vz: rr(10, 40), g: 0, life: rr(0.6, 1.2), col: pick(['#ffffff', '#ffe9a8', '#d090ff']), add: true, floor: false, ph: Math.random() * 9 }); }
    // fuegos de colores arriba, mientras sube el rayo
    if (F.t > T0.beam && F.t < T0.beam + 9 && Math.floor(F.t / 0.55) !== Math.floor(t0 / 0.55)) { const x = F.cx + rr(-220, 220), y = F.cy + rr(-60, 30), c = pick(SEALS)[1]; FX.burst(x, y, rr(150, 230), 26, [c, '#ffffff', '#fff2c0'], 170, { add: true, g: 90, floor: false }); FX.add({ k: 'ring', x, y: y - 190, r0: 4, r1: 40, w: 2, col: 'rgba(255,240,210,A)', life: 0.4 }); }
    if (F.t > T0.beam && Math.random() < 0.8) FX.cpart({ sh: 'star', x: F.cx + rr(-8, 8), y: F.cy, z: rr(30, 200), vx: rr(-10, 10), vy: 0, vz: rr(80, 200), g: 0, life: rr(0.5, 1), col: pick(['#ffffff', '#fff2c0']), add: true, floor: false, ph: Math.random() * 9 });
  }
  // dónde está cada sello (giran alrededor de la piedra)
  function seal(i) { const F = G.fin, k = clamp((F.t - T0.seals - i * 0.55) / 1.2, 0, 1), a = i / 7 * TAU + F.t * 0.5, r = 92 * ease.out(k);
    return { x: F.cx + Math.cos(a) * r, y: F.cy + Math.sin(a) * r * 0.42, z: 30 + 50 * ease.out(k) + Math.sin(F.t * 2 + i) * 4, k }; }
  /* ---------- botones: saltar y volver ---------- */
  const ready = () => G.fin && G.fin.t > 4;
  function tap() {
    const F = G.fin; if (!F) return false; if (!ready()) return true;
    if (F.t < T0.credits) { F.t = T0.credits; if (!F.saved) record(); return true; }
    if (F.t > T0.credits + 2.5) finish(); return true;
  }
  function finish() {
    const F = G.fin; if (!F || F.done) return; F.done = true; record();
    if (typeof Partidas !== 'undefined' && Partidas.cur) Partidas.borrar(Partidas.cur.id); // la torre ya es de ellos: esta partida no sigue
    G.fin = null; Main.salir();
  }
  /* ---------- dibujo ---------- */
  function drawStone(img) {
    const F = G.fin; if (!F) return; const p = clamp((F.t - T0.drop) / (T0.hit - T0.drop), 0, 1), z = (1 - p * p) * 260 + 22 + (p >= 1 ? Math.sin(F.t * 2) * 3 : 0);
    if (F.t < T0.drop) return; img(stone, F.cx, F.cy - z, 13, 13);
  }
  function drawLow(g) {
    const F = G.fin; if (!F) return; const T = F.t;
    // la piedra brilla
    if (T > T0.drop) { const p = clamp((T - T0.drop) / (T0.hit - T0.drop), 0, 1), z = (1 - p * p) * 260 + 22; g.globalAlpha = 0.5; g.fillStyle = '#fff2c0'; g.beginPath(); g.arc(F.cx, F.cy - z, 10 + Math.sin(T * 6) * 2, 0, TAU); g.fill(); }
    // el rayo al cielo
    if (T > T0.beam) { const k = clamp((T - T0.beam) / 0.6, 0, 1), w = 10 + 6 * Math.sin(T * 9), top = -400;
      g.globalAlpha = 0.25 * k; g.fillStyle = '#d090ff'; g.fillRect(F.cx - w * 2, top, w * 4, F.cy - 22 - top); g.globalAlpha = 0.55 * k; g.fillStyle = '#fff2c0'; g.fillRect(F.cx - w / 2, top, w, F.cy - 22 - top); g.globalAlpha = 0.9 * k; g.fillStyle = '#ffffff'; g.fillRect(F.cx - 2, top, 4, F.cy - 22 - top); }
    // los sellos de los siete mundos
    SEALS.forEach(([, c], i) => { if (T < T0.seals + i * 0.55) return; const s = seal(i); g.globalAlpha = 0.3 * s.k; g.fillStyle = c; g.beginPath(); g.arc(s.x, s.y - s.z, 11, 0, TAU); g.fill(); g.globalAlpha = 0.85 * s.k; g.beginPath(); g.arc(s.x, s.y - s.z, 5, 0, TAU); g.fill(); g.globalAlpha = s.k; g.fillStyle = '#ffffff'; g.fillRect(Math.round(s.x) - 1, Math.round(s.y - s.z) - 1, 3, 3);
      if (T > T0.beam) { g.globalAlpha = 0.25 * s.k; g.strokeStyle = c; g.lineWidth = 1; g.beginPath(); g.moveTo(s.x, s.y - s.z); g.lineTo(F.cx, F.cy - 22); g.stroke(); } });
    g.globalAlpha = 1;
  }
  function lights(L) {
    const F = G.fin; if (!F) return; const T = F.t;
    if (T > T0.drop) L(F.cx, F.cy - 30, 160 + (T > T0.hit ? 120 : 0), [255, 236, 190], 0.8);
    if (T > T0.beam) L(F.cx, F.cy - 60, 420, [220, 170, 255], 0.7);
    SEALS.forEach(([, c], i) => { if (T < T0.seals + i * 0.55) return; const s = seal(i); L(s.x, s.y - s.z, 90, Col.hex(c), 0.6 * s.k); });
  }
  // los créditos (en pixeles de pantalla), encima de todo
  function drawTop(ctx, V) {
    const F = G.fin; if (!F || F.t < T0.credits) return; const a = clamp((F.t - T0.credits) / 1.2, 0, 1), d = V.dpr, W = V.Wd, H = V.Hd, cx = W / 2;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a;
    const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(8,4,18,0.55)'); gr.addColorStop(0.5, 'rgba(8,4,18,0.82)'); gr.addColorStop(1, 'rgba(8,4,18,0.55)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    const fs = Math.min(H * 0.13, W * 0.09), S = F.stats, mm = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
    ctx.textAlign = 'center'; ctx.font = `800 ${fs}px Cinzel, serif`; const tg = ctx.createLinearGradient(0, H * 0.12, 0, H * 0.24); tg.addColorStop(0, '#fff6d6'); tg.addColorStop(1, '#e0a040'); ctx.fillStyle = tg; ctx.fillText('BABEL', cx, H * 0.24);
    ctx.font = `800 ${fs * 0.26}px Cinzel, serif`; ctx.fillStyle = '#d8c0ff'; ctx.fillText('LA TORRE ES DE USTEDES', cx, H * 0.32);
    const NM = { guard: 'el Guardián', arch: 'la Arquera', alch: 'la Alquimista', dancer: 'la Danzante' }, who = S.names ? S.names.join(' y ') : (NM[S.kinds[0]] + ' y ' + NM[S.kinds[1]]);
    const lines = [['Subieron', who], ['Siete mundos', 'Babilonia · Egipto · Angkor · Los Andes · Escandinavia · Persia · La Cima'], ['Siete jefes', 'el Lamassu · la Esfinge · la Naga · el Amaru · el Gran Lobo · la Simurgh · el Arquitecto'],
      ['En la torre', (S.t ? mm(S.t) + ' de juego · ' : '') + S.caidas + (S.caidas === 1 ? ' caída' : ' caídas') + ' · ' + S.oro + ' de oro'], ['Torres completadas', String(S.torres) + (S.mejor && S.t && S.t <= S.mejor ? ' · ¡su mejor vez!' : '')]];
    const ls = Math.min(H * 0.032, W * 0.022), y0 = H * 0.42;
    lines.forEach(([k, v], i) => { const y = y0 + i * ls * 2.25, ai = clamp((F.t - T0.credits - 0.6 - i * 0.45) / 0.6, 0, 1); ctx.globalAlpha = a * ai;
      ctx.font = `800 ${ls * 0.8}px Nunito, sans-serif`; ctx.fillStyle = '#a898c8'; ctx.fillText(k.toUpperCase(), cx, y);
      let f2 = ls; ctx.font = `800 ${f2}px Nunito, sans-serif`; while (ctx.measureText(v).width > W * 0.9 && f2 > 8) { f2 -= 0.5; ctx.font = `800 ${f2}px Nunito, sans-serif`; } ctx.fillStyle = '#fff2d8'; ctx.fillText(v, cx, y + ls * 1.05); });
    ctx.globalAlpha = a * clamp((F.t - T0.credits - 3) / 0.8, 0, 1); ctx.font = `800 ${ls * 0.78}px Nunito, sans-serif`; ctx.fillStyle = '#c8b090'; ctx.fillText('Hecho para jugar con amigos · idea y pruebas: Ignacio · construido con Claude', cx, H * 0.9);
    if (F.t > T0.credits + 2.5) { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(F.t * 4); ctx.fillStyle = '#ffe9a8'; ctx.fillText(Hud.touch ? 'toca para volver' : 'J o 1 para volver', cx, H * 0.96); }
    ctx.restore(); void d;
  }
  return { start, tick, tap, finish, drawLow, lights, drawTop, active: () => !!G.fin, SEALS };
})();
