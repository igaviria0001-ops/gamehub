/* =========================================================================
   EFECTOS — partículas de pixel, capa de efectos en pixel art (rayos, arcos,
   anillos), luces que duran un momento, brillos y números de daño.
   Todo se guarda en coordenadas del mundo (pixeles de arte).

   Fase 9 (Gráficos IV): las partículas tienen forma (chispa con estela,
   esquirla que gira, bocanada de humo, llama, gota, hoja, estrella) y se
   dibujan en los lienzos chicos del mundo, así quedan en la misma rejilla de
   pixeles que el arte. Las «recetas» (FX.play) arman un efecto entero con un
   solo aviso: en línea viaja un mensaje corto y cada aparato lo dibuja.
   El presupuesto (FX.budget) baja solo si el aparato no da.
   ========================================================================= */
const FX = (() => {
  let parts = [], fx = [], texts = [], lights = [];
  const glowCache = {}, recipes = {};
  let budget = 1, slowT = 0, fastT = 0, tope = 1, piso = 0.45; // (tope y piso: lo que deja la opción Calidad)
  function glow(col) { // degradado radial listo para copiar (brillos aditivos)
    if (glowCache[col]) return glowCache[col];
    const c = Pix.canvas(64, 64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    const [r, gg, b] = Col.hex(col);
    gr.addColorStop(0, `rgba(${r},${gg},${b},1)`); gr.addColorStop(0.3, `rgba(${r},${gg},${b},0.5)`); gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (glowCache[col] = c);
  }
  /* partícula: x,y,z (altura), velocidades, vida, tamaño en pixeles, color, aditiva, gravedad.
     sh (forma): 'spark' chispa con estela · 'shard' esquirla que gira · 'puff' bocanada (r, r1) · 'flame' llama
                 'drop' gota · 'leaf' hoja · 'star' destello de cuatro puntas · 'chunk' pedazo que cae y se queda */
  const CAP = 900;
  function part(o) { if (parts.length > CAP * budget) parts.splice(0, parts.length - CAP * budget + 1);
    parts.push(Object.assign({ z: 0, vz: 0, g: 0, size: 1, add: false, life: 0.6, drag: 0.9, floor: true }, o, { max: o.life || 0.6 })); }
  function burst(x, y, z, n, cols, sp, o = {}) {
    n = Math.max(1, Math.round(n * (budget < 1 ? 0.5 + budget * 0.5 : 1)));
    for (let i = 0; i < n; i++) { const a = rnd() * TAU, s = rr(0.3, 1) * sp;
      part(Object.assign({ x, y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.55, vz: rr(0.2, 1) * sp * 0.9, g: 420, col: pick(cols), size: ri(1, 2), life: rr(0.35, 0.8) }, o)); }
  }
  function text(x, y, s, col, big) { for (const t of texts) if (t.t < 0.35 && Math.abs(t.x - x) < 30 && Math.abs(t.y - y) < 9) y = Math.min(y, t.y - 9); texts.push({ x, y, s: String(s), col, t: 0, life: 0.9, big, vx: rr(-12, 12) }); }
  function add(o) { fx.push(Object.assign({ t: 0 }, o)); }
  /* luz que dura un momento (ilumina la sala: reacciones, golpes fuertes, rayos) — c = [r,g,b] */
  function light(x, y, r, c, a, life, o) { if (lights.length > 60) lights.shift(); lights.push(Object.assign({ x, y, r, c, a, t: 0, life: life || 0.2 }, o)); }
  /* recetas: un efecto entero con un solo aviso (en línea viaja solo el aviso) */
  function recipe(n, f) { recipes[n] = f; }
  function play(n, o) { const f = recipes[n]; if (!f) return; try { f(o || {}); } catch (e) { if (typeof console !== 'undefined') console.warn('FX', n, e); } }

  function update(dt) {
    for (const p of parts) {
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= p.g * dt * (FX.lowG && p.g > 0 ? 0.4 : 1);
      if (p.floor && p.z < 0) { p.z = 0; if (p.sh === 'chunk') { p.vz = Math.abs(p.vz) > 40 ? -p.vz * 0.3 : 0; p.vx *= 0.4; p.vy *= 0.4; } else { p.vz *= -0.35; p.vx *= 0.6; p.vy *= 0.6; } }
      const k = Math.pow(p.drag, dt * 60); p.vx *= k; p.vy *= k; if (p.spin) p.rot = (p.rot || 0) + p.spin * dt;
    }
    parts = parts.filter(p => p.life > 0);
    for (const o of fx) o.t += dt; fx = fx.filter(o => o.t < o.life);
    for (const l of lights) l.t += dt; lights = lights.filter(l => l.t < l.life);
    for (const t of texts) { t.t += dt; t.x += t.vx * dt; } texts = texts.filter(t => t.t < t.life);
  }
  /* presupuesto: si los cuadros tardan, menos partículas (vuelve solo cuando el aparato da) */
  function frameTime(real) {
    if (real > 1 / 40) { slowT += real; fastT = 0; if (slowT > 1.2 && budget > piso) { budget = Math.max(piso, budget - 0.15); slowT = 0; } }
    else { fastT += real; slowT = Math.max(0, slowT - real * 0.5); if (fastT > 4 && budget < tope) { budget = Math.min(tope, budget + 0.15); fastT = 0; } }
  }

  /* ---------- capa de efectos en pixel art (aditiva) ---------- */
  function jag(q, x0, y0, x1, y1, n, amp) { const pts = [[x0, y0]]; for (let i = 1; i < n; i++) { const t = i / n, nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny) || 1, o = (q() - 0.5) * amp * Math.sin(t * PI) * 1.6; pts.push([lerp(x0, x1, t) + nx / l * o, lerp(y0, y1, t) + ny / l * o]); } pts.push([x1, y1]); return pts; }
  const fv = v => (typeof v === 'function' ? v() : v); // (en línea los avisos llegan con números, no con funciones)
  const stroke = (g, pts) => { g.beginPath(); pts.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
  /* rayo con ramas: núcleo blanco, halo azul; las ramas salen de los quiebres */
  function bolt(g, q, A, B, p, o) {
    const d = Math.hypot(B.x - A.x, B.y - A.y), n = Math.max(4, Math.round(d / 9)), pts = jag(q, A.x, A.y, B.x, B.y, n, Math.min(26, 8 + d * 0.12));
    const col = o.col || [120, 180, 255], a = 1 - p;
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = Col.str(col, 0.35 * a); g.lineWidth = 5; stroke(g, pts);
    g.strokeStyle = Col.str(Col.mix(col, [255, 255, 255], 0.55), a); g.lineWidth = 2; stroke(g, pts);
    g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 1; stroke(g, pts);
    for (let i = 2; i < pts.length - 1; i += 2) if (q() < 0.5) { const [x, y] = pts[i], ang = Math.atan2(B.y - A.y, B.x - A.x) + (q() < 0.5 ? -1 : 1) * rr(0.6, 1.2), L = rr(8, 18);
      const br = jag(q, x, y, x + Math.cos(ang) * L, y + Math.sin(ang) * L, 3, 6); g.strokeStyle = Col.str(Col.mix(col, [255, 255, 255], 0.4), 0.8 * a); g.lineWidth = 1; stroke(g, br); }
  }
  /* media luna (golpe, torbellino): banda entre r0 y r1, el filo de adelante más claro */
  function crescent(g, x, y, r0, r1, a0, a1, col, al, squash) {
    const sq = squash || 0.62, n = Math.max(6, Math.ceil(Math.abs(a1 - a0) * r1 / 5));
    for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, b0 = lerp(a0, a1, t0), b1 = lerp(a0, a1, t1), w = Math.pow(t1, 1.6);
      const rin = lerp(r1 - 1, r0, w);
      g.fillStyle = Col.str(Col.mix(col, [255, 255, 255], w * 0.6), al * (0.25 + 0.75 * w)); g.beginPath();
      g.moveTo(x + Math.cos(b0) * r1, y + Math.sin(b0) * r1 * sq); g.lineTo(x + Math.cos(b1) * r1, y + Math.sin(b1) * r1 * sq);
      g.lineTo(x + Math.cos(b1) * rin, y + Math.sin(b1) * rin * sq); g.lineTo(x + Math.cos(b0) * lerp(r1 - 1, r0, Math.pow(t0, 1.6)), y + Math.sin(b0) * lerp(r1 - 1, r0, Math.pow(t0, 1.6)) * sq); g.closePath(); g.fill(); }
  }
  function drawLow(g) { // g ya está en coordenadas del mundo
    for (const o of fx) { const p = o.t / o.life;
      if (o.k === 'bolt') { const q = mulberry(o.seed + Math.floor(o.t * 30)); for (let i = 1; i < o.pts.length; i++) bolt(g, q, o.pts[i - 1], o.pts[i], p, o);
        for (const P of o.pts) { g.fillStyle = `rgba(255,255,255,${1 - p})`; g.fillRect(Math.round(P.x) - 1, Math.round(P.y), 3, 1); g.fillRect(Math.round(P.x), Math.round(P.y) - 1, 1, 3); } }
      else if (o.k === 'sky') { const q = mulberry(o.seed + Math.floor(o.t * 24)); bolt(g, q, { x: o.x + (o.dx || 0), y: o.y - (o.h || 220) }, { x: o.x, y: o.y }, p, o); }
      else if (o.k === 'ring') { const r = lerp(o.r0 || 6, o.r1 || 60, ease.out(p)); g.strokeStyle = o.col.replace('A', (1 - p).toFixed(2)); g.lineWidth = Math.max(1, (o.w || 4) * (1 - p)); g.beginPath(); g.ellipse(o.x, o.y, r, r * 0.45, 0, 0, TAU); g.stroke(); }
      else if (o.k === 'spark') { g.fillStyle = `rgba(255,240,200,${1 - p})`; const r = 2 + p * 10; for (let k = 0; k < 4; k++) { const a = k * PI / 2 + o.rot; g.fillRect(Math.round(o.x + Math.cos(a) * r), Math.round(o.y + Math.sin(a) * r), 1, 1); } g.fillRect(Math.round(o.x) - 1, Math.round(o.y), 3, 1); g.fillRect(Math.round(o.x), Math.round(o.y) - 1, 1, 3); }
      else if (o.k === 'star') { // destello de impacto: cuatro puntas largas y cuatro cortas
        const s = (o.s || 8) * (p < 0.25 ? 0.6 + p * 1.6 : 1 - (p - 0.25) * 0.9), a = 1 - p * p, c = o.c ? Col.hex(o.c) : [255, 230, 170], x = Math.round(o.x), y = Math.round(o.y), rot = o.rot || 0;
        for (const [L, w, al] of [[s, 1, 1], [s * 0.45, 1, 0.8]]) for (let k = 0; k < 4; k++) { const ang = rot + k * PI / 2 + (L < s ? PI / 4 : 0);
          for (let i = 0; i <= L; i++) { const f = 1 - i / (L + 1); g.fillStyle = Col.str(Col.mix(c, [255, 255, 255], f * f), a * al * (0.35 + 0.65 * f)); g.fillRect(Math.round(x + Math.cos(ang) * i), Math.round(y + Math.sin(ang) * i * 0.8), w, w); } }
        g.fillStyle = `rgba(255,255,255,${a})`; g.fillRect(x - 1, y - 1, 3, 3); }
      else if (o.k === 'cut') { // tajo del crítico: una raya que se abre y se apaga
        const a = 1 - p, L = (o.L || 40) * Math.min(1, p * 6), ang = o.ang || -0.5, cx = o.x, cy = o.y;
        g.strokeStyle = `rgba(255,240,190,${0.5 * a})`; g.lineWidth = 3 * (1 - p) + 1; g.beginPath(); g.moveTo(cx - Math.cos(ang) * L / 2, cy - Math.sin(ang) * L / 2); g.lineTo(cx + Math.cos(ang) * L / 2, cy + Math.sin(ang) * L / 2); g.stroke();
        g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - Math.cos(ang) * L / 2, cy - Math.sin(ang) * L / 2); g.lineTo(cx + Math.cos(ang) * L / 2, cy + Math.sin(ang) * L / 2); g.stroke(); }
      else if (o.k === 'arc') { if (o.draw) o.draw(g, p, o); }
      else if (o.k === 'cres') { const tw = ease.out(Math.min(1, p * 2.2)); crescent(g, o.x, o.y, o.r0, o.r1, o.a0, lerp(o.a0, o.a1, tw), Col.hex(o.c || '#ffe6b0'), (o.a || 0.8) * (1 - p), o.sq); }
      else if (o.k === 'pool') { const q = mulberry(o.seed + Math.floor(o.t * 20)); g.strokeStyle = `rgba(170,230,255,${1 - p})`; g.lineWidth = 1;
        for (let k = 0; k < 6; k++) { const a = q() * TAU, b = q() * TAU, pts = jag(q, o.x + Math.cos(a) * o.rx * 0.8, o.y + Math.sin(a) * o.ry * 0.7, o.x + Math.cos(b) * o.rx * 0.8, o.y + Math.sin(b) * o.ry * 0.7, 5, 8); stroke(g, pts); } }
      else if (o.k === 'tele') { const a = 0.35 + 0.35 * Math.sin(o.t * 30); g.strokeStyle = o.col === 'blue' ? `rgba(140,210,255,${a})` : `rgba(255,70,50,${a})`; g.lineWidth = 1; g.beginPath(); g.ellipse(fv(o.x), fv(o.y), o.r, o.r * 0.42, 0, 0, TAU); g.stroke(); }
      else if (o.k === 'trail') { g.strokeStyle = o.c ? Col.str(Col.hex(o.c), 0.55 * (1 - p)) : `rgba(160,220,255,${0.5 * (1 - p)})`; g.lineWidth = 1; g.beginPath(); g.moveTo(o.x0, o.y0); g.lineTo(o.x1, o.y1); g.stroke(); }
    }
  }
  /* ---------- partículas con forma, en el lienzo chico (misma rejilla que el arte) ---------- */
  const DISC = []; for (let r = 0; r <= 24; r++) { const rows = []; for (let y = -r; y <= r; y++) rows.push([y, Math.round(Math.sqrt(Math.max(0, r * r - y * y + r * 0.8)))]); DISC.push(rows); }
  function disc(g, x, y, r, sq) { r = clamp(Math.round(r), 0, 24); x = Math.round(x); y = Math.round(y); const s = sq || 1; for (const [dy, w] of DISC[r]) { const yy = Math.round(dy * s); g.fillRect(x - w, y + yy, w * 2 + 1, 1); } }
  function drawShapes(g, add) {
    let n = 0;
    for (const p of parts) { if (!p.sh || !!p.add !== add) continue; n++;
      const f = clamp(p.life / p.max, 0, 1), a = clamp(f * 1.8, 0, 1), x = Math.round(p.x), y = Math.round(p.y - p.z);
      if (p.sh === 'spark') { const L = clamp(Math.hypot(p.vx, p.vy - p.vz) * 0.035, 1, 7), l = Math.hypot(p.vx, p.vy - p.vz) || 1, dx = p.vx / l, dy = (p.vy - p.vz) / l;
        for (let i = 0; i < L; i++) { g.fillStyle = Col.str(Col.mix(p.rgb || (p.rgb = Col.hex(p.col)), [255, 255, 255], i ? 0 : 0.7), a * (1 - i / (L + 1))); g.fillRect(Math.round(x - dx * i), Math.round(y - dy * i), 1, 1); } }
      else if (p.sh === 'shard') { const r = p.rot || 0, c = Math.cos(r), s = Math.sin(r), L = p.size + 1; g.fillStyle = p.col; g.globalAlpha = a;
        for (let i = -L; i <= L; i++) g.fillRect(Math.round(x + c * i), Math.round(y + s * i * 0.8), 1, 1);
        g.fillStyle = '#ffffff'; g.fillRect(Math.round(x + c * L), Math.round(y + s * L * 0.8), 1, 1); g.globalAlpha = 1; }
      else if (p.sh === 'puff') { const r = lerp(p.r1 != null ? p.r1 : (p.r || 3) * 2.2, p.r || 3, f); g.fillStyle = p.col; g.globalAlpha = (p.al != null ? p.al : 0.6) * clamp(f * 2.2, 0, 1) * Math.min(1, (1 - f) * 8 + 0.2); disc(g, x, y, r, p.sq || 0.8);
        if (p.hi) { g.fillStyle = p.hi; g.globalAlpha *= 0.7; disc(g, x - r * 0.3, y - r * 0.35, r * 0.45, p.sq || 0.8); } g.globalAlpha = 1; }
      else if (p.sh === 'flame') { const k = 1 - f, col = k < 0.25 ? '#fff4c0' : k < 0.5 ? '#ffc040' : k < 0.75 ? '#ff7a20' : '#c83a18', r = Math.max(0, Math.round((p.size || 2) * (1 - k * 0.7)));
        g.globalAlpha = a; g.fillStyle = col; disc(g, x, y, r, 1); g.fillRect(x, y - r - 1, 1, 1 + (k < 0.5 ? 1 : 0)); g.globalAlpha = 1; }
      else if (p.sh === 'drop') { g.globalAlpha = a; g.fillStyle = p.col; g.fillRect(x, y - 1, 1, 2); g.fillStyle = '#ffffff'; g.fillRect(x, y - 1, 1, 1); g.globalAlpha = 1; }
      else if (p.sh === 'leaf') { const r = p.rot || 0; g.globalAlpha = a; g.fillStyle = p.col; g.fillRect(x, y, Math.abs(Math.cos(r)) > 0.5 ? 2 : 1, Math.abs(Math.cos(r)) > 0.5 ? 1 : 2); g.globalAlpha = 1; }
      else if (p.sh === 'star') { const tw = 0.5 + 0.5 * Math.sin((p.life + (p.ph || 0)) * 22), L = tw > 0.6 ? 2 : 1; g.globalAlpha = a; g.fillStyle = p.col;
        g.fillRect(x - L, y, L * 2 + 1, 1); g.fillRect(x, y - L, 1, L * 2 + 1); g.fillStyle = '#ffffff'; g.fillRect(x, y, 1, 1); g.globalAlpha = 1; }
      else if (p.sh === 'chunk') { g.globalAlpha = Math.min(1, f * 3); g.fillStyle = p.col; const s = p.size; g.fillRect(x, y - s + 1, s, s); if (p.dk) { g.fillStyle = p.dk; g.fillRect(x, y, s, 1); } g.globalAlpha = 1; }
    }
    return n;
  }
  /* partículas: cuadritos de pixel (a resolución completa) */
  function drawParts(ctx, V, add) {
    for (const p of parts) { if (p.sh || !!p.add !== add) continue; const a = clamp(p.life / p.max * 1.6, 0, 1);
      ctx.globalAlpha = a; ctx.fillStyle = p.col;
      const sx = Math.round((p.x - V.cx) * V.s), sy = Math.round((p.y - p.z - V.cy) * V.s), sz = p.size * V.s;
      if (p.streak) ctx.fillRect(sx, sy, sz * 6, sz); else if (p.vstreak) ctx.fillRect(sx, sy, sz, sz * p.vstreak); else ctx.fillRect(sx, sy, sz, sz); }
    ctx.globalAlpha = 1;
  }
  function drawTexts(ctx, V) {
    for (const t of texts) { const p = t.t / t.life, up = ease.out(Math.min(1, p * 2)) * 18 + p * 6, pop = p < 0.12 ? 1 + (0.12 - p) * 5 : 1;
      ctx.save(); ctx.globalAlpha = p > 0.7 ? 1 - (p - 0.7) / 0.3 : 1;
      const u = V.s * (t.big ? 2 : 1) * pop; ctx.setTransform(u, 0, 0, u, Math.round((t.x - V.cx) * V.s), Math.round((t.y - up - V.cy) * V.s));
      Pix.text(ctx, t.s, 0, -4, { col: t.col, outline: '#1a0e14', align: 'center' }); ctx.restore(); }
  }
  /* luces del momento en el mapa de luz (L = la función de Render) */
  function drawLights(L) { for (const l of lights) { const p = l.t / l.life, k = l.pulse ? Math.sin(p * PI) : 1 - p * p; L(l.x, l.y, l.r * (l.grow ? 0.6 + 0.4 * p : 1), l.c, l.a * k); } }
  function clear() { parts = []; fx = []; texts = []; lights = []; }
  // cpart/cadd/cburst/ctext/clight: lo mismo, pero «solo se ve aquí» (en línea no se reenvía: cada aparato lo hace por su cuenta)
  return { part, burst, text, add, light, play, recipe, update, frameTime, drawLow, drawShapes, drawParts, drawTexts, drawLights, glow, clear, crescent, disc, bolt, jag,
    limites(a, b) { piso = a; tope = b; budget = clamp(budget, piso, tope); if (a === b) budget = a; },
    cpart: part, cadd: add, cburst: burst, ctext: text, clight: light, get fx() { return fx; }, get parts() { return parts; }, get budget() { return budget; }, set budget(v) { budget = v; } };
})();
