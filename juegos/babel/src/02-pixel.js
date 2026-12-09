/* =========================================================================
   PIXEL — el horneador de pixel art.
   Cada figura se dibuja con código (vectores, degradados) en un lienzo chico
   y luego se convierte en pixel art de verdad:
     1. alfa en todo o nada (bordes limpios),
     2. color llevado a la paleta del material con trama ordenada (dithering),
     3. luz de borde en los filos de arriba,
     4. contorno selectivo del color oscuro de cada material
        (más claro del lado de la luz, más oscuro del lado de la sombra),
     5. retoques pixel a pixel (ojos, brillos) con post().
   Se hornea una sola vez al cargar; en el juego solo se copian imágenes.
   ========================================================================= */
const Pix = (() => {
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => v / 16 - 0.47);
  const OUT_DARK = [22, 12, 30];
  function canvas(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }

  function nearestFn(pal) {
    const cache = new Map();
    return (r, g, b) => {
      const key = ((r >> 2) << 12) | ((g >> 2) << 6) | (b >> 2);
      let v = cache.get(key); if (v) return v;
      let best = pal[0], bd = 1e12;
      for (const p of pal) {
        const rm = (r + p[0]) / 2, dr = r - p[0], dg = g - p[1], db = b - p[2];
        const d = (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db;
        if (d < bd) { bd = d; best = p; }
      }
      cache.set(key, best); return best;
    };
  }

  /* o: { pal, dither (0..1), outline: true|'dark'|false, rim (0..1), rimCol, post(ctx), alpha (umbral) } */
  function bake(w, h, draw, o = {}) {
    const c = canvas(w, h), g = c.getContext('2d');
    g.save(); draw(g); g.restore();
    process(c, o);
    return c;
  }
  function process(c, o = {}) {
    const w = c.width, h = c.height, g = c.getContext('2d');
    const im = g.getImageData(0, 0, w, h), d = im.data, n = w * h;
    const th = o.alpha != null ? o.alpha : 118;
    const solid = new Uint8Array(n);
    for (let i = 0; i < n; i++) { if (d[i * 4 + 3] >= th) { solid[i] = 1; d[i * 4 + 3] = 255; } else { d[i * 4 + 3] = 0; } }
    // contraste horneado (sin costo en el juego)
    if (o.pop) { const k = 1 + o.pop; for (let i = 0; i < n; i++) { if (!solid[i]) continue; const j = i * 4, m = (d[j] + d[j + 1] + d[j + 2]) / 3;
      for (let c = 0; c < 3; c++) d[j + c] = clamp(128 + (d[j + c] - 128) * k + (d[j + c] - m) * o.pop * 0.6, 0, 255); } }
    // paleta + trama
    if (o.pal) {
      const near = nearestFn(o.pal), dz = (o.dither != null ? o.dither : 0.6) * 34;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x; if (!solid[i]) continue; const k = i * 4, b = BAYER[(y & 3) * 4 + (x & 3)] * dz;
        const p = near(clamp(d[k] + b, 0, 255), clamp(d[k + 1] + b, 0, 255), clamp(d[k + 2] + b, 0, 255));
        d[k] = p[0]; d[k + 1] = p[1]; d[k + 2] = p[2];
      }
    }
    // luz de borde (filos de arriba y de la izquierda)
    if (o.rim) {
      const rc = o.rimCol || [255, 240, 205], a = o.rim;
      const copy = new Uint8ClampedArray(d);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x; if (!solid[i]) continue;
        const up = y === 0 || !solid[i - w], left = x === 0 || !solid[i - 1];
        if (up || (left && o.rimLeft !== false)) { const k = i * 4, t = up ? a : a * 0.6;
          d[k] = lerp(copy[k], rc[0], t); d[k + 1] = lerp(copy[k + 1], rc[1], t); d[k + 2] = lerp(copy[k + 2], rc[2], t); }
      }
    }
    // contorno selectivo (por fuera)
    if (o.outline) {
      const dark = o.outline === 'dark', copy = new Uint8ClampedArray(d), oc = o.outCol || OUT_DARK;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const i = y * w + x; if (solid[i]) continue;
        let src = -1, lit = false;
        if (y < h - 1 && solid[i + w]) { src = i + w; lit = true; }
        else if (x < w - 1 && solid[i + 1]) { src = i + 1; lit = true; }
        else if (y > 0 && solid[i - w]) src = i - w;
        else if (x > 0 && solid[i - 1]) src = i - 1;
        if (src < 0) continue;
        const s = src * 4, k = i * 4, t = dark ? 0.86 : lit ? 0.62 : 0.88;
        d[k] = lerp(copy[s], oc[0], t); d[k + 1] = lerp(copy[s + 1], oc[1], t); d[k + 2] = lerp(copy[s + 2], oc[2], t); d[k + 3] = 255;
      }
    }
    g.putImageData(im, 0, 0);
    if (o.post) { g.imageSmoothingEnabled = false; o.post(g); }
    return c;
  }
  /* voltea en espejo (para mirar a la izquierda) */
  function flip(c) { const f = canvas(c.width, c.height), g = f.getContext('2d'); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return f; }
  /* silueta de un color (destello de golpe) */
  function tint(c, col) { const f = canvas(c.width, c.height), g = f.getContext('2d'); g.drawImage(c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return f; }
  /* pixel exacto */
  const px = (g, x, y, col, w = 1, h = 1) => { g.fillStyle = Array.isArray(col) ? Col.str(col) : col; g.fillRect(Math.round(x), Math.round(y), w, h); };

  /* ---------- letra de pixeles 5×7 (mayúsculas, números y signos) ---------- */
  const F = {
    A: [14, 17, 17, 31, 17, 17, 17], B: [30, 17, 17, 30, 17, 17, 30], C: [14, 17, 16, 16, 16, 17, 14], D: [30, 17, 17, 17, 17, 17, 30],
    E: [31, 16, 16, 30, 16, 16, 31], F: [31, 16, 16, 30, 16, 16, 16], G: [14, 17, 16, 23, 17, 17, 15], H: [17, 17, 17, 31, 17, 17, 17],
    I: [14, 4, 4, 4, 4, 4, 14], J: [7, 2, 2, 2, 2, 18, 12], K: [17, 18, 20, 24, 20, 18, 17], L: [16, 16, 16, 16, 16, 16, 31],
    M: [17, 27, 21, 21, 17, 17, 17], N: [17, 17, 25, 21, 19, 17, 17], O: [14, 17, 17, 17, 17, 17, 14], P: [30, 17, 17, 30, 16, 16, 16],
    Q: [14, 17, 17, 17, 21, 18, 13], R: [30, 17, 17, 30, 20, 18, 17], S: [15, 16, 16, 14, 1, 1, 30], T: [31, 4, 4, 4, 4, 4, 4],
    U: [17, 17, 17, 17, 17, 17, 14], V: [17, 17, 17, 17, 17, 10, 4], W: [17, 17, 17, 21, 21, 21, 10], X: [17, 17, 10, 4, 10, 17, 17],
    Y: [17, 17, 10, 4, 4, 4, 4], Z: [31, 1, 2, 4, 8, 16, 31], Ñ: [14, 0, 25, 21, 19, 17, 17],
    0: [14, 17, 19, 21, 25, 17, 14], 1: [4, 12, 4, 4, 4, 4, 14], 2: [14, 17, 1, 2, 4, 8, 31], 3: [31, 2, 4, 2, 1, 17, 14], 4: [2, 6, 10, 18, 31, 2, 2],
    5: [31, 16, 30, 1, 1, 17, 14], 6: [6, 8, 16, 30, 17, 17, 14], 7: [31, 1, 2, 4, 8, 8, 8], 8: [14, 17, 17, 14, 17, 17, 14], 9: [14, 17, 17, 15, 1, 2, 12],
    '!': [4, 4, 4, 4, 4, 0, 4], '¡': [4, 0, 4, 4, 4, 4, 4], '?': [14, 17, 1, 2, 4, 0, 4], '+': [0, 4, 4, 31, 4, 4, 0], '-': [0, 0, 0, 31, 0, 0, 0],
    '.': [0, 0, 0, 0, 0, 0, 4], ':': [0, 0, 4, 0, 0, 4, 0], '·': [0, 0, 0, 4, 0, 0, 0], '/': [1, 1, 2, 4, 8, 16, 16], ' ': [0, 0, 0, 0, 0, 0, 0], ',': [0, 0, 0, 0, 0, 4, 8],
    '%': [25, 26, 2, 4, 8, 11, 19], '(': [2, 4, 8, 8, 8, 4, 2], ')': [8, 4, 2, 2, 2, 4, 8], '×': [0, 17, 10, 4, 10, 17, 0], '¿': [4, 0, 4, 8, 16, 17, 14]
  };
  const ACC = { Á: 'A', É: 'E', Í: 'I', Ó: 'O', Ú: 'U', Ü: 'U' };
  function textW(s) { return s.length * 6 - 1; }
  /* t: texto; o: { col, shadow, outline, align }. Cada texto se dibuja una vez y se guarda (es mucho más rápido). */
  const tcache = new Map();
  function textImg(s, o) {
    const key = s + '|' + (o.col || '#fff') + '|' + (o.outline || '') + '|' + (o.shadow || '');
    let c = tcache.get(key); if (c) return c;
    const w = textW(s); c = canvas(w + 2, 11); const g = c.getContext('2d');
    const draw = (dx, dy, col) => { g.fillStyle = col; for (let i = 0; i < s.length; i++) { const ch = s[i], gl = F[ACC[ch] || ch] || F[' '];
      for (let r = 0; r < 7; r++) { const row = gl[r]; if (!row) continue; for (let cc = 0; cc < 5; cc++) if (row & (16 >> cc)) g.fillRect(1 + i * 6 + cc + dx, 2 + r + dy, 1, 1); }
      if (ACC[ch]) g.fillRect(1 + i * 6 + 2 + dx, dy, 2, 1); } };
    if (o.outline) for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [-1, 1]]) draw(dx, dy, o.outline);
    else if (o.shadow) draw(1, 1, o.shadow);
    draw(0, 0, o.col || '#fff');
    if (tcache.size > 400) tcache.delete(tcache.keys().next().value);
    tcache.set(key, c); return c;
  }
  function text(g, s, x, y, o = {}) {
    s = String(s).toUpperCase(); const w = textW(s);
    if (o.align === 'center') x -= Math.floor(w / 2); else if (o.align === 'right') x -= w;
    g.drawImage(textImg(s, o), Math.round(x) - 1, Math.round(y) - 2);
    return w;
  }
  return { canvas, bake, process, flip, tint, px, text, textW };
})();
