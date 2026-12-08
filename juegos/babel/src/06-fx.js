/* =========================================================================
   EFECTOS — partículas de pixel, capa de efectos en pixel art (rayos, arcos,
   anillos), mapa de luz suave encima, brillos y números de daño.
   Todo se guarda en coordenadas del mundo (pixeles de arte).
   ========================================================================= */
const FX = (() => {
  let parts = [], fx = [], texts = [];
  const glowCache = {};
  function glow(col) { // degradado radial listo para copiar (brillos aditivos)
    if (glowCache[col]) return glowCache[col];
    const c = Pix.canvas(64, 64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    const [r, gg, b] = Col.hex(col);
    gr.addColorStop(0, `rgba(${r},${gg},${b},1)`); gr.addColorStop(0.3, `rgba(${r},${gg},${b},0.5)`); gr.addColorStop(1, `rgba(${r},${gg},${b},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return (glowCache[col] = c);
  }
  /* partícula: x,y,z (altura), velocidades, vida, tamaño en pixeles, color, aditiva, gravedad */
  function part(o) { if (parts.length > 500) parts.shift(); parts.push(Object.assign({ z: 0, vz: 0, g: 0, size: 1, add: false, life: 0.6, drag: 0.9, floor: true }, o, { max: o.life || 0.6 })); }
  function burst(x, y, z, n, cols, sp, o = {}) {
    for (let i = 0; i < n; i++) { const a = rnd() * TAU, s = rr(0.3, 1) * sp;
      part(Object.assign({ x, y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.55, vz: rr(0.2, 1) * sp * 0.9, g: 420, col: pick(cols), size: ri(1, 2), life: rr(0.35, 0.8) }, o)); }
  }
  function text(x, y, s, col, big) { for (const t of texts) if (t.t < 0.35 && Math.abs(t.x - x) < 30 && Math.abs(t.y - y) < 9) y = Math.min(y, t.y - 9); texts.push({ x, y, s: String(s), col, t: 0, life: 0.9, big, vx: rr(-12, 12) }); }
  function add(o) { fx.push(Object.assign({ t: 0 }, o)); }

  function update(dt) {
    for (const p of parts) {
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vz -= p.g * dt;
      if (p.floor && p.z < 0) { p.z = 0; p.vz *= -0.35; p.vx *= 0.6; p.vy *= 0.6; }
      const k = Math.pow(p.drag, dt * 60); p.vx *= k; p.vy *= k;
    }
    parts = parts.filter(p => p.life > 0);
    for (const o of fx) o.t += dt; fx = fx.filter(o => o.t < o.life);
    for (const t of texts) { t.t += dt; t.x += t.vx * dt; } texts = texts.filter(t => t.t < t.life);
  }

  /* ---------- capa de efectos en pixel art (aditiva) ---------- */
  function jag(q, x0, y0, x1, y1, n, amp) { const pts = [[x0, y0]]; for (let i = 1; i < n; i++) { const t = i / n, nx = -(y1 - y0), ny = x1 - x0, l = Math.hypot(nx, ny) || 1, o = (q() - 0.5) * amp; pts.push([lerp(x0, x1, t) + nx / l * o, lerp(y0, y1, t) + ny / l * o]); } pts.push([x1, y1]); return pts; }
  const fv = v => (typeof v === 'function' ? v() : v); // (en línea los avisos llegan con números, no con funciones)
  function drawLow(g) { // g ya está en coordenadas del mundo
    for (const o of fx) { const p = o.t / o.life;
      if (o.k === 'bolt') { const q = mulberry(o.seed + Math.floor(o.t * 30)); g.lineCap = 'round';
        for (let i = 1; i < o.pts.length; i++) { const A = o.pts[i - 1], B = o.pts[i], pts = jag(q, A.x, A.y, B.x, B.y, 8, 22);
          for (const [lw, col] of [[4, `rgba(60,120,255,${0.5 * (1 - p)})`], [2, `rgba(150,210,255,${1 - p})`], [1, `rgba(255,255,255,${1 - p})`]]) { g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); pts.forEach(([x, y], k) => (k ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); } } }
      else if (o.k === 'ring') { const r = lerp(o.r0 || 6, o.r1 || 60, ease.out(p)); g.strokeStyle = o.col.replace('A', (1 - p).toFixed(2)); g.lineWidth = Math.max(1, (o.w || 4) * (1 - p)); g.beginPath(); g.ellipse(o.x, o.y, r, r * 0.45, 0, 0, TAU); g.stroke(); }
      else if (o.k === 'spark') { g.fillStyle = `rgba(255,240,200,${1 - p})`; const r = 2 + p * 10; for (let k = 0; k < 4; k++) { const a = k * PI / 2 + o.rot; g.fillRect(Math.round(o.x + Math.cos(a) * r), Math.round(o.y + Math.sin(a) * r), 1, 1); } g.fillRect(Math.round(o.x) - 1, Math.round(o.y), 3, 1); g.fillRect(Math.round(o.x), Math.round(o.y) - 1, 1, 3); }
      else if (o.k === 'pool') { const q = mulberry(o.seed + Math.floor(o.t * 20)); g.strokeStyle = `rgba(170,230,255,${1 - p})`; g.lineWidth = 1;
        for (let k = 0; k < 6; k++) { const a = q() * TAU, b = q() * TAU, pts = jag(q, o.x + Math.cos(a) * o.rx * 0.8, o.y + Math.sin(a) * o.ry * 0.7, o.x + Math.cos(b) * o.rx * 0.8, o.y + Math.sin(b) * o.ry * 0.7, 5, 8); g.beginPath(); pts.forEach(([x, y], k2) => (k2 ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); } }
      else if (o.k === 'tele') { const a = 0.35 + 0.35 * Math.sin(o.t * 30); g.strokeStyle = o.col === 'blue' ? `rgba(140,210,255,${a})` : `rgba(255,70,50,${a})`; g.lineWidth = 1; g.beginPath(); g.ellipse(fv(o.x), fv(o.y), o.r, o.r * 0.42, 0, 0, TAU); g.stroke(); }
      else if (o.k === 'trail') { g.strokeStyle = `rgba(160,220,255,${0.5 * (1 - p)})`; g.lineWidth = 1; g.beginPath(); g.moveTo(o.x0, o.y0); g.lineTo(o.x1, o.y1); g.stroke(); }
    }
  }
  /* partículas: cuadritos de pixel */
  function drawParts(ctx, V, add) {
    for (const p of parts) { if (!!p.add !== add) continue; const a = clamp(p.life / p.max * 1.6, 0, 1);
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
  function clear() { parts = []; fx = []; texts = []; }
  // cpart/cadd: lo mismo, pero «solo se ve aquí» (en línea no se reenvía: cada aparato lo hace por su cuenta)
  return { part, burst, text, add, update, drawLow, drawParts, drawTexts, glow, clear, cpart: part, cadd: add, get fx() { return fx; }, get parts() { return parts; } };
})();
