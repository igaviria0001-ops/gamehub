/* =========================================================================
   LA INTERFAZ EN PIXEL ART (fase 13, Gráficos VI) — el juego de piezas con
   que se arman todas las pantallas, para que menús, letreros y mundo se
   vean de la misma mano.
   · Todo va en una rejilla de pixeles enteros (`IU.U` pixeles de pantalla
     por pixel de arte): los filos quedan nítidos en cualquier aparato.
   · Los marcos tienen las esquinas escalonadas, como un zigurat, filo de oro
     con luz de arriba a la izquierda y un fondo con trama (dithering).
     Se hornean una vez por tamaño y se guardan.
   · Los títulos son la letra de inscripción (Cinzel) llevada a pixeles, con
     metal y contorno. El texto corrido se queda en la letra lisa (Nunito):
     en un celular se tiene que leer sin acercarse.
   Medidas: todo en pixeles de pantalla (ya multiplicados por dpr).
     IU.marco(ctx, x, y, w, h, o)   ventana grande   o: { tono, alfa, mundo }
     IU.placa(ctx, x, y, w, h, o)   tarjeta          o: { c: color del filo, on, tono }
     IU.hueco(ctx, x, y, w, h, o)   casilla          o: { c, on, lleno }
     IU.boton(ctx, x, y, w, h, txt, o)  botón        o: { on, off, tam, c }
     IU.titulo(ctx, txt, x, y, tam, o)  título       o: { al, rampa, max }
     IU.regla(ctx, cx, y, w)        filete con estrella
     IU.txt(ctx, txt, x, y, tam, o) texto liso       o: { c, al, max, sombra }
     IU.parrafo(ctx, txt, x, y, tam, anchoMax, o) → alto usado
     IU.foco(ctx, x, y, w, h)       esquinas que laten (lo elegido)
     IU.icono(nombre)               íconos de 11 px (oro, parte, llave, vida…)
   ========================================================================= */
const IU = (() => {
  const G7 = i => Pal.R.gold[clamp(i, 0, 6)], rgb = h => (Array.isArray(h) ? h : Col.hex(h));
  const V = () => Render.V, U = () => Math.max(1, Math.round(V().s));
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16 - 0.5);
  const TONOS = { noche: [[44, 32, 66], [17, 11, 28]], brasa: [[66, 34, 26], [22, 10, 14]], telar: [[62, 30, 40], [20, 10, 18]], agua: [[24, 52, 66], [8, 16, 28]], hielo: [[36, 48, 78], [11, 14, 30]], selva: [[34, 56, 40], [10, 20, 16]], vino: [[74, 22, 36], [26, 8, 18]], oro: [[96, 62, 22], [44, 24, 12]], papel: [[232, 214, 170], [206, 178, 126]] };
  const MUNDO = { babilonia: '#4a78d8', egipto: '#2ac0c8', angkor: '#5ac07a', andes: '#e0603a', norte: '#8ab8f0', persia: '#2ad0c0', cima: '#b08af0' };
  const cache = new Map();
  function get(key, make) { let c = cache.get(key); if (c) { cache.delete(key); cache.set(key, c); return c; } c = make(); cache.set(key, c); if (cache.size > 260) cache.delete(cache.keys().next().value); return c; }

  /* ---------- el horno de marcos ----------
     forma: rectángulo con las cuatro esquinas escalonadas (esc: pasos de n px).
     anillos: de afuera hacia adentro, [luz, sombra] (arriba-izquierda / abajo-derecha) o un color parejo.
     relleno(x, y) → color con trama. */
  function horno(w, h, esc, rings, fill, alfa) {
    const c = Pix.canvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data, n = esc.length;
    const cut = (x, y) => { const i = Math.min(x, w - 1 - x), j = Math.min(y, h - 1 - y); return i < 0 || j < 0 || (j < n && i < esc[j]); }; // fuera de la forma
    const K = rings.length, put = (p, col, a) => { d[p] = col[0]; d[p + 1] = col[1]; d[p + 2] = col[2]; d[p + 3] = a; };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (cut(x, y)) continue; const p = (y * w + x) * 4; let k = 0, lit = true;
      const edge = Math.min(x, w - 1 - x, y, h - 1 - y) < K + n + esc[0];
      if (edge) { for (k = 0; k < K; k++) { const q = k + 1, L = cut(x - q, y), T = cut(x, y - q), R = cut(x + q, y), B = cut(x, y + q), D1 = cut(x - q, y - q), D2 = cut(x + q, y + q), D3 = cut(x - q, y + q), D4 = cut(x + q, y - q); if (L || T || R || B || D1 || D2 || D3 || D4) { lit = T || L || (D1 && !B && !R); if ((R && T) || (L && B)) lit = y < h / 2; break; } } }
      else k = K;
      if (k < K) { const r = rings[k]; if (!r) { put(p, fill(x, y), alfa); continue; } put(p, Array.isArray(r[0]) ? (lit ? r[0] : r[1]) : r, 255); }
      else put(p, fill(x, y), alfa);
    }
    g.putImageData(im, 0, 0); return c;
  }
  // fondo con trama: de arriba (A) a abajo (B), más claro al centro; motivo: estrellitas en diagonal apenas más claras
  function trama(w, h, A, B, o = {}) {
    const N = o.pasos || 7; return (x, y) => { let t = y / Math.max(1, h - 1); if (o.centro !== false) { const cx = (x / w - 0.5) * 2, cy = (y / h - 0.42) * 2; t = t * 0.72 + Math.min(1, cx * cx * 0.5 + cy * cy * 0.35) * 0.42; }
      t = clamp(Math.round(t * N + BAY[(y & 3) * 4 + (x & 3)] * 0.95) / N, 0, 1); let k = 0;
      if (o.motivo) { const m = 18, u = ((x + (Math.floor(y / m) % 2 ? m / 2 : 0)) % m) - m / 2 | 0, v = (y % m) - m / 2 | 0; if ((u === 0 && Math.abs(v) <= 2) || (v === 0 && Math.abs(u) <= 2) || (Math.abs(u) === 1 && Math.abs(v) === 1)) k = o.motivo; }
      return [0, 1, 2].map(i => clamp(Math.round(A[i] + (B[i] - A[i]) * t + k), 0, 255)); };
  }
  const NEG = [11, 6, 18];
  function dib(ctx, c, x, y, u) { ctx.imageSmoothingEnabled = false; ctx.drawImage(c, Math.round(x), Math.round(y), c.width * u, c.height * u); }
  const enArte = (w, u) => Math.max(8, Math.round(w / u));

  /* ---------- la ventana grande ---------- */
  function marco(ctx, x, y, w, h, o = {}) {
    const u = U(), aw = enArte(w, u), ah = enArte(h, u), tono = o.tono || 'noche', al = o.alfa == null ? 246 : Math.round(o.alfa * 255), acc = o.c || null;
    const c = get(`m|${aw}|${ah}|${tono}|${al}|${acc}`, () => { const [A, B] = TONOS[tono] || TONOS.noche, ac = acc ? rgb(acc) : G7(3);
      const cv = horno(aw, ah, [9, 9, 9, 6, 6, 6, 3, 3, 3], [NEG, [G7(5), G7(2)], [G7(4), G7(1)], [Col.mix(ac, NEG, 0.35), Col.mix(ac, NEG, 0.6)], NEG, null, [Col.mix(A, [255, 255, 255], 0.1), Col.mix(B, NEG, 0.2)]], trama(aw, ah, A, B, { motivo: 7 }), al), g = cv.getContext('2d');
      // clavos de oro en las esquinas y en la mitad de los lados largos
      const clavo = (cx, cy) => { g.fillStyle = Col.str(NEG); g.fillRect(cx - 2, cy - 2, 5, 5); g.fillStyle = Col.str(G7(3)); g.fillRect(cx - 1, cy - 2, 3, 5); g.fillRect(cx - 2, cy - 1, 5, 3); g.fillStyle = Col.str(G7(6)); g.fillRect(cx - 1, cy - 1, 1, 1); g.fillStyle = Col.str(ac); g.fillRect(cx, cy, 1, 1); };
      for (const [cx, cy] of [[12, 12], [aw - 13, 12], [12, ah - 13], [aw - 13, ah - 13]]) clavo(cx, cy);
      return cv; });
    dib(ctx, c, x, y, u); return c;
  }
  /* ---------- la cresta: un adorno para el borde de arriba de una ventana (disco con alas y rosetas) ---------- */
  function cresta(ctx, cx, y, col) {
    const u = U(), c = get('cresta|' + (col || ''), () => Pix.bake(74, 20, g => { g.translate(37, 10); const C = i => Col.str(G7(i)), ac = col ? rgb(col) : Pal.R.lapis[3];
      for (const s of [-1, 1]) { for (let k = 0; k < 9; k++) { g.fillStyle = C(k % 2 ? 3 : 4); g.beginPath(); g.moveTo(s * (5 + k * 3), -3 + k * 0.4); g.lineTo(s * (9 + k * 3), -2 + k * 0.5); g.lineTo(s * (7 + k * 3), 6 - k * 0.4); g.lineTo(s * (4 + k * 3), 5 - k * 0.4); g.closePath(); g.fill(); } g.fillStyle = C(5); g.beginPath(); g.moveTo(s * 5, -4); g.lineTo(s * 34, -1); g.lineTo(s * 34, 0.6); g.lineTo(s * 5, -2); g.closePath(); g.fill(); }
      g.fillStyle = C(2); g.beginPath(); g.arc(0, 0, 8.4, 0, TAU); g.fill(); g.fillStyle = C(5); g.beginPath(); g.arc(0, 0, 7.2, 0, TAU); g.fill(); g.fillStyle = Col.str(ac); g.beginPath(); g.arc(0, 0, 5.4, 0, TAU); g.fill();
      g.fillStyle = C(6); for (let k = 0; k < 8; k++) { g.save(); g.rotate(k * PI / 4); g.beginPath(); g.moveTo(-1.1, -1); g.lineTo(0, -4.8); g.lineTo(1.1, -1); g.closePath(); g.fill(); g.restore(); }
    }, { pal: Pal.set('gold').concat([col ? rgb(col) : Pal.R.lapis[3]], [Col.mix(col ? rgb(col) : Pal.R.lapis[3], NEG, 0.5)]), dither: 0, outline: true, rim: 0.3 }));
    dib(ctx, c, cx - c.width * u / 2, y - c.height * u / 2, u);
  }
  /* ---------- tarjetas, casillas y botones ---------- */
  function placa(ctx, x, y, w, h, o = {}) {
    const u = U(), aw = enArte(w, u), ah = enArte(h, u), tono = o.tono || 'noche', col = o.c || '#c8963a', on = o.on ? 1 : 0, al = o.alfa == null ? 244 : Math.round(o.alfa * 255);
    const c = get(`p|${aw}|${ah}|${tono}|${col}|${on}|${al}`, () => { const [A, B] = TONOS[tono] || TONOS.noche, k = rgb(col), hi = Col.mix(k, [255, 250, 225], on ? 0.55 : 0.28), lo = Col.mix(k, NEG, on ? 0.15 : 0.45);
      return horno(aw, ah, [4, 4, 2, 2], on ? [NEG, [hi, k], [k, lo], NEG] : [NEG, [hi, lo], NEG], trama(aw, ah, Col.mix(A, k, on ? 0.22 : 0.08), Col.mix(B, k, on ? 0.08 : 0.02), { motivo: 0 }), al); });
    dib(ctx, c, x, y, u); return c;
  }
  function hueco(ctx, x, y, w, h, o = {}) {
    const u = U(), aw = enArte(w, u), ah = enArte(h, u), col = o.c || '#7a6238', on = o.on ? 1 : 0, ll = o.lleno ? 1 : 0;
    const c = get(`h|${aw}|${ah}|${col}|${on}|${ll}`, () => { const k = rgb(col), hi = Col.mix(k, [255, 250, 225], on ? 0.5 : 0.2), lo = Col.mix(k, NEG, 0.45), A = ll ? Col.mix([34, 26, 50], k, 0.16) : [20, 14, 30], B = ll ? Col.mix([20, 14, 32], k, 0.34) : [28, 20, 42];
      const cv = horno(aw, ah, [3, 2, 1], on ? [NEG, [[255, 248, 214], G7(4)], [hi, k], NEG] : ll ? [NEG, [hi, lo], NEG] : [NEG, [lo, Col.mix(k, NEG, 0.6)], NEG], trama(aw, ah, A, B, { centro: false, pasos: 5 }), 250), g = cv.getContext('2d');
      const r = on ? 4 : 3; g.fillStyle = 'rgba(5,2,10,0.5)'; g.fillRect(r, r, aw - r * 2, 2); g.fillRect(r, r, 2, ah - r * 2); return cv; }); // (sombra de adentro: se ve hundida)
    dib(ctx, c, x, y, u); return c;
  }
  function boton(ctx, x, y, w, h, txt, o = {}) {
    const u = U(), aw = enArte(w, u), ah = enArte(h, u), k = o.off ? 'off' : o.on ? 'on' : 'no', pr = o.hundido ? 1 : 0, acc = o.c || '';
    const c = get(`b|${aw}|${ah}|${k}|${pr}|${acc}`, () => { const face = k === 'on' ? [[206, 120, 40], [128, 54, 22]] : k === 'off' ? [[50, 42, 58], [30, 24, 38]] : [[66, 48, 92], [32, 22, 50]], A = acc && k !== 'off' ? Col.mix(rgb(acc), face[0], k === 'on' ? 0.25 : 0.6) : face[0], B = acc && k !== 'off' ? Col.mix(Col.mix(rgb(acc), NEG, 0.5), face[1], k === 'on' ? 0.25 : 0.6) : face[1];
      const lu = k === 'off' ? [[96, 84, 100], [56, 46, 64]] : [G7(k === 'on' ? 6 : 5), G7(2)];
      const cv = horno(aw, ah, [5, 3, 2, 1, 1], [NEG, lu, k === 'off' ? [60, 50, 68] : [G7(3), G7(1)], NEG], trama(aw, ah, pr ? B : A, pr ? A : B, { centro: false, pasos: 5 }), 255), g = cv.getContext('2d');
      if (!pr) { g.fillStyle = `rgba(255,240,205,${k === 'off' ? 0.06 : 0.22})`; g.fillRect(5, 4, aw - 10, 1); g.fillStyle = 'rgba(8,3,14,0.4)'; g.fillRect(5, ah - 6, aw - 10, 2); }
      if (aw > 60 && k !== 'off') for (const sx of [8, aw - 9]) { const cy = ah >> 1; g.fillStyle = Col.str(NEG); g.fillRect(sx - 2, cy - 2, 5, 5); g.fillStyle = Col.str(G7(4)); g.fillRect(sx - 1, cy - 1, 3, 3); g.fillStyle = Col.str(G7(6)); g.fillRect(sx - 1, cy - 1, 1, 1); }
      return cv; });
    dib(ctx, c, x, y, u);
    if (txt) { const d = V().dpr, t = (o.tam || Math.min(15, h / d * 0.42)) * d, mx = w - (aw > 60 ? 30 : 14) * u; txtFit(ctx, txt, x + w / 2, y + h / 2 + t * 0.36 + (pr ? u : 0), t, { c: o.off ? '#8a7c78' : o.on ? '#fff4d6' : '#f2dfb0', al: 'center', max: mx }); }
    return c;
  }
  /* ---------- letras ---------- */
  function txtFit(ctx, s, x, y, t, o = {}) { // t: tamaño en px de pantalla
    let fs = t; const ff = o.f || 'Nunito, sans-serif', w = o.w || 800; ctx.font = `${w} ${fs}px ${ff}`; if (o.max) while (ctx.measureText(s).width > o.max && fs > t * 0.55) { fs -= Math.max(0.5, t * 0.03); ctx.font = `${w} ${fs}px ${ff}`; }
    ctx.textAlign = o.al || 'left'; ctx.textBaseline = 'alphabetic'; if (o.sombra !== false) { ctx.fillStyle = o.somb || 'rgba(8,4,14,0.85)'; const k = Math.max(1, fs * 0.075); ctx.fillText(s, x, y + k); ctx.fillText(s, x + k * 0.6, y + k * 0.6); }
    ctx.fillStyle = o.c || '#efe4c8'; ctx.fillText(s, x, y); return fs; }
  const txt = (ctx, s, x, y, tam, o = {}) => txtFit(ctx, String(s), x, y, tam * V().dpr, o);
  function lineas(ctx, s, t, mw, f) { ctx.font = `800 ${t}px ${f || 'Nunito, sans-serif'}`; const out = []; let l = ''; for (const w of String(s).split(' ')) { const q = l ? l + ' ' + w : w; if (ctx.measureText(q).width > mw && l) { out.push(l); l = w; } else l = q; } if (l) out.push(l); return out; }
  function parrafo(ctx, s, x, y, tam, mw, o = {}) { const t = tam * V().dpr, L = lineas(ctx, s, t, mw), lh = t * (o.lh || 1.24), n = o.maxL ? Math.min(o.maxL, L.length) : L.length; for (let i = 0; i < n; i++) txtFit(ctx, L[i], x, y + i * lh, t, o); return n * lh; }
  // rampas de metal para los títulos
  const RAMPAS = { fuego: [[255, 246, 210], [255, 206, 110], [250, 128, 48], [186, 52, 30], [255, 170, 80], [214, 84, 36]], oro: [[255, 250, 224], [255, 226, 140], [236, 170, 62], [186, 108, 34], [255, 206, 108], [206, 130, 44]], plata: [[255, 255, 255], [220, 232, 248], [164, 184, 214], [104, 124, 160], [206, 222, 246], [140, 160, 194]], celeste: [[236, 252, 255], [160, 220, 255], [82, 160, 226], [38, 96, 160], [146, 212, 250], [74, 140, 200]],
    brasa: [[255, 240, 200], [255, 190, 110], [240, 120, 50], [170, 60, 30], [255, 170, 90], [200, 90, 40]], jade: [[240, 255, 220], [176, 236, 140], [92, 180, 96], [44, 110, 70], [160, 226, 130], [80, 150, 84]], agua: [[236, 255, 250], [150, 240, 226], [60, 184, 180], [24, 112, 124], [130, 228, 216], [50, 150, 152]], rosa: [[255, 244, 240], [255, 196, 170], [236, 120, 110], [160, 54, 70], [255, 178, 156], [200, 84, 88]], morado: [[250, 240, 255], [214, 180, 255], [152, 104, 224], [92, 52, 150], [200, 164, 250], [126, 80, 190]] };
  function letrero(s, px, ramp, grande) { // la letra de inscripción llevada a pixeles
    return get(`t|${s}|${px}|${ramp}|${grande ? 1 : 0}`, () => { const R = RAMPAS[ramp] || RAMPAS.oro, m = Pix.canvas(4, 4).getContext('2d'), f = `800 ${px}px Cinzel, serif`, ls = px * (grande ? 0.07 : 0.045); m.font = f;
      let w = 0; const xs = []; for (const ch of s) { xs.push(w); w += m.measureText(ch).width + ls; } const pad = grande ? 5 : 3, cw = Math.ceil(w) + pad * 2, ch2 = Math.ceil(px * 1.3) + pad * 2, base = Math.round(px * 1.0) + pad;
      const c = Pix.canvas(cw, ch2), g = c.getContext('2d'); g.font = f; g.fillStyle = '#fff'; [...s].forEach((ch, i) => g.fillText(ch, pad + xs[i], base));
      const im = g.getImageData(0, 0, cw, ch2), d = im.data, n = cw * ch2, on = new Uint8Array(n); for (let i = 0; i < n; i++) on[i] = d[i * 4 + 3] > 112 ? 1 : 0;
      const top = base - px * 0.72, cap = px * 0.72, at = (x, y) => x >= 0 && y >= 0 && x < cw && y < ch2 && on[y * cw + x]; d.fill(0);
      const put = (x, y, col, a = 255) => { const p = (y * cw + x) * 4; d[p] = col[0]; d[p + 1] = col[1]; d[p + 2] = col[2]; d[p + 3] = a; };
      const gor = grande ? 2 : 1;
      for (let y = 0; y < ch2; y++) for (let x = 0; x < cw; x++) { if (on[y * cw + x]) continue; let k = 9; for (let dy = -gor - 1; dy <= gor; dy++) for (let dx = -gor; dx <= gor; dx++) if (at(x + dx, y + dy)) k = Math.min(k, Math.max(Math.abs(dx), dy < 0 ? Math.abs(dy) - (grande ? 1 : 0) : dy)); if (k <= gor) put(x, y, grande && k === 1 ? [70, 30, 18] : [16, 8, 20]); }
      for (let y = 0; y < ch2; y++) for (let x = 0; x < cw; x++) { if (!on[y * cw + x]) continue; const t = clamp((y - top) / cap, 0, 1) + BAY[(y & 3) * 4 + (x & 3)] * 0.14;
        let col = t < 0.16 ? R[0] : t < 0.36 ? R[1] : t < 0.52 ? R[2] : t < 0.6 ? R[3] : t < 0.82 ? R[4] : R[5];
        if (!at(x, y - 1) || !at(x - 1, y)) col = Col.mix(col, [255, 255, 255], 0.42); else if (!at(x, y + 1) || !at(x + 1, y)) col = Col.mix(col, [60, 20, 10], 0.36); put(x, y, col.map(Math.round)); }
      g.putImageData(im, 0, 0); c.base = base; c.pad = pad; return c; });
  }
  // título en pixeles; y = línea de base; tam en px css. Devuelve { w, c, x, y }
  function titulo(ctx, s, x, y, tam, o = {}) {
    const u = o.u || U(), d = V().dpr; let px = Math.max(9, Math.round(tam * d / u)), c = letrero(s, px, o.rampa || 'oro', o.grande); while (o.max && c.width * u > o.max && px > 9) c = letrero(s, --px, o.rampa || 'oro', o.grande);
    const w = c.width * u, x0 = o.al === 'left' ? x - c.pad * u : o.al === 'right' ? x - w + c.pad * u : x - w / 2; if (o.sombra) { ctx.globalAlpha *= 0.5; ctx.drawImage(Pix.tint(c, '#05020a'), Math.round(x0) + 2 * u, Math.round(y - c.base * u) + 3 * u, w, c.height * u); ctx.globalAlpha /= 0.5; }
    dib(ctx, c, x0, y - c.base * u, u); return { w: w - c.pad * 2 * u, x: x0, y: y - c.base * u, c, u };
  }
  function regla(ctx, cx, y, w, col) { const u = U(), aw = enArte(w, u) | 1, k = col ? rgb(col) : G7(4), c = get(`r|${aw}|${col || ''}`, () => { const c = Pix.canvas(aw, 9), g = c.getContext('2d'), m = aw >> 1;
      for (let x = 0; x < aw; x++) { const q = 1 - Math.abs(x - m) / m, a = clamp(q * 2.2, 0, 1); if (a < 0.999 && BAY[(x & 3)] + 0.5 > a) continue; g.fillStyle = Col.str(NEG); g.fillRect(x, 3, 1, 3); g.fillStyle = Col.str(Col.mix(k, NEG, 0.15)); g.fillRect(x, 4, 1, 1); }
      for (const [dx, r] of [[0, 4], [-11, 2], [11, 2]]) for (let j = -r; j <= r; j++) { const n = r - Math.abs(j); g.fillStyle = Col.str(NEG); g.fillRect(m + dx - n, 4 + j, n * 2 + 1, 1); if (n > 0) { g.fillStyle = Col.str(j < 0 ? Col.mix(k, [255, 255, 255], 0.5) : k); g.fillRect(m + dx - n + 1, 4 + j, n * 2 - 1, 1); } } return c; });
    dib(ctx, c, cx - c.width * u / 2, y - 4 * u, u); }
  /* ---------- lo elegido: cuatro esquinas que laten ---------- */
  function foco(ctx, x, y, w, h, col) { const u = U(), q = Math.round((1 + 0.6 * Math.sin((Game.G.time || 0) * 5)) * u), L = 6 * u, t = 2 * u; x = Math.round(x) - q - u; y = Math.round(y) - q - u; w = Math.round(w) + (q + u) * 2; h = Math.round(h) + (q + u) * 2;
    const dr = (c, e) => { ctx.fillStyle = c; for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const cx = sx ? x + w : x, cy = sy ? y + h : y, k = sx ? -1 : 1, j = sy ? -1 : 1; ctx.fillRect(Math.min(cx, cx + k * L) - e, Math.min(cy, cy + j * t) - e, L + e * 2, t + e * 2); ctx.fillRect(Math.min(cx, cx + k * t) - e, Math.min(cy, cy + j * L) - e, t + e * 2, L + e * 2); } };
    dr('rgb(16,8,20)', u); dr(col || '#fff2c0', 0); }
  /* ---------- íconos chicos (11×11) ---------- */
  const IC = {
    oro: g => { g.fillStyle = '#b8741e'; g.beginPath(); g.arc(5.5, 6, 4.6, 0, TAU); g.fill(); g.fillStyle = '#ffd24a'; g.beginPath(); g.arc(5.2, 5.4, 4, 0, TAU); g.fill(); g.fillStyle = '#c88a20'; g.fillRect(5, 3, 1, 5); g.fillRect(4, 4, 3, 1); g.fillRect(4, 6, 3, 1); g.fillStyle = '#fff6c8'; g.fillRect(3, 3, 1, 2); },
    parte: g => { g.fillStyle = '#7a4ab0'; g.beginPath(); g.moveTo(5.5, 0.5); g.lineTo(10, 4); g.lineTo(8, 10.5); g.lineTo(3, 10.5); g.lineTo(1, 4); g.closePath(); g.fill(); g.fillStyle = '#d9b8ff'; g.beginPath(); g.moveTo(5.5, 1); g.lineTo(7, 4.5); g.lineTo(5, 9.5); g.lineTo(2, 4); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(4, 3, 1, 2); },
    llave: g => { g.strokeStyle = '#ffd24a'; g.lineWidth = 1.6; g.beginPath(); g.arc(3.4, 4, 2.3, 0, TAU); g.stroke(); g.fillStyle = '#ffd24a'; g.fillRect(5, 4, 5, 1.6); g.fillRect(8, 5, 1.4, 2.6); g.fillRect(6, 5, 1.2, 1.8); },
    vida: g => { g.fillStyle = '#e0403a'; g.beginPath(); g.arc(3.5, 4, 2.6, 0, TAU); g.arc(7.5, 4, 2.6, 0, TAU); g.fill(); g.beginPath(); g.moveTo(1, 5); g.lineTo(5.5, 10.4); g.lineTo(10, 5); g.closePath(); g.fill(); g.fillStyle = '#ffb0a0'; g.fillRect(2, 3, 2, 1); },
    maldicion: g => { g.fillStyle = '#b060e0'; g.beginPath(); g.arc(5.5, 4.6, 4, 0, TAU); g.fill(); g.fillRect(3.4, 7, 4.4, 3); g.fillStyle = '#1a0420'; g.fillRect(3, 4, 2, 2); g.fillRect(6, 4, 2, 2); g.fillRect(5, 7, 1, 1); g.fillRect(4, 9, 1, 1); g.fillRect(6, 9, 1, 1); },
    fuerza: g => { g.save(); g.translate(5.5, 5.5); g.rotate(0.78); g.fillStyle = '#e8f0ff'; g.fillRect(-1, -5.5, 2, 7); g.fillStyle = '#ffd24a'; g.fillRect(-3, 1, 6, 1.4); g.fillStyle = '#a06a30'; g.fillRect(-0.8, 2, 1.6, 3.4); g.restore(); },
    alcance: g => { g.fillStyle = '#9fe0ff'; g.fillRect(1, 5, 7, 1.4); g.beginPath(); g.moveTo(10.6, 5.6); g.lineTo(7, 2.8); g.lineTo(7, 8.6); g.closePath(); g.fill(); g.fillRect(0, 3, 1.4, 5); },
    rapidez: g => { g.fillStyle = '#b8ff8a'; for (const x of [0, 4]) { g.beginPath(); g.moveTo(x + 1, 1); g.lineTo(x + 5.6, 5.5); g.lineTo(x + 1, 10); g.lineTo(x + 1, 7); g.lineTo(x + 2.4, 5.5); g.lineTo(x + 1, 4); g.closePath(); g.fill(); } },
    aguante: g => { g.fillStyle = '#4a78d8'; g.beginPath(); g.moveTo(1, 1); g.lineTo(10, 1); g.lineTo(10, 5); g.quadraticCurveTo(9.6, 9, 5.5, 10.6); g.quadraticCurveTo(1.4, 9, 1, 5); g.closePath(); g.fill(); g.fillStyle = '#ffd24a'; g.fillRect(5, 2, 1.4, 7); g.fillRect(2.4, 4, 6.4, 1.4); },
    nivel: g => { g.fillStyle = '#ffe9a8'; for (let k = 0; k < 5; k++) { g.save(); g.translate(5.5, 5.6); g.rotate(k * TAU / 5); g.beginPath(); g.moveTo(-1.9, 0); g.lineTo(0, -5.2); g.lineTo(1.9, 0); g.closePath(); g.fill(); g.restore(); } },
    reloj: g => { g.fillStyle = '#e8d39a'; g.beginPath(); g.arc(5.5, 5.5, 4.8, 0, TAU); g.fill(); g.fillStyle = '#3a2a40'; g.beginPath(); g.arc(5.5, 5.5, 3.4, 0, TAU); g.fill(); g.fillStyle = '#ffe9a8'; g.fillRect(5, 3, 1, 3); g.fillRect(5, 5, 3, 1); },
    corona: g => { g.fillStyle = '#ffd24a'; g.beginPath(); g.moveTo(0.6, 3); g.lineTo(3, 6); g.lineTo(5.5, 1.4); g.lineTo(8, 6); g.lineTo(10.4, 3); g.lineTo(9.4, 9.6); g.lineTo(1.6, 9.6); g.closePath(); g.fill(); g.fillStyle = '#e0403a'; g.fillRect(5, 7, 1.4, 1.4); },
    maquina: g => { g.fillStyle = '#b08a5a'; g.fillRect(2, 3, 7, 6); g.fillStyle = '#ffe9a8'; g.fillRect(3, 5, 1.6, 1.6); g.fillRect(6.6, 5, 1.6, 1.6); g.fillStyle = '#6a4a2a'; g.fillRect(4, 8, 3, 1); g.fillRect(5, 1, 1, 2); g.fillStyle = '#ff9a4a'; g.fillRect(4.4, 0, 2, 1.4); },
    dos: g => { g.fillStyle = '#ffc040'; g.beginPath(); g.arc(3.2, 3.4, 2, 0, TAU); g.fill(); g.fillRect(1, 6, 4.4, 4); g.fillStyle = '#5ab8ff'; g.beginPath(); g.arc(7.8, 3.4, 2, 0, TAU); g.fill(); g.fillRect(5.8, 6, 4.4, 4); },
    linea: g => { g.strokeStyle = '#7fe8c8'; g.lineWidth = 1.3; for (const r of [2.4, 4.6]) { g.beginPath(); g.arc(5.5, 8.6, r, -2.4, -0.74); g.stroke(); } g.beginPath(); g.arc(5.5, 8.6, 6.8, -2.4, -0.74); g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(4.8, 7.8, 1.6, 1.6); },
    cofre: g => { g.fillStyle = '#8a5a2c'; g.fillRect(1, 4, 9, 6); g.fillStyle = '#b07a3c'; g.fillRect(1, 2, 9, 2); g.fillStyle = '#ffd24a'; g.fillRect(1, 4, 9, 1); g.fillRect(5, 4, 1.4, 3); },
  };
  const icono = n => get('i|' + n, () => Pix.bake(13, 13, g => { g.translate(1, 1); (IC[n] || (() => {}))(g); }, { dither: 0, outline: 'dark', alpha: 110 }));
  function ico(ctx, n, x, y, k) { const u = (k || 1) * U(), c = icono(n); dib(ctx, c, x - c.width * u / 2, y - c.height * u / 2, u); return c.width * u; }
  // barra (vida, experiencia, cualidades): hundida, con brillo arriba y filo de oro
  function barra(ctx, x, y, w, h, f, col, o = {}) { const u = U(), X = Math.round(x), Y = Math.round(y), W = Math.round(w / u) * u, H = Math.max(3, Math.round(h / u)) * u, k = rgb(col); f = clamp(f, 0, 1);
    ctx.fillStyle = Col.str(NEG); ctx.fillRect(X - u, Y, W + 2 * u, H); ctx.fillRect(X, Y - u, W, H + 2 * u); ctx.fillStyle = Col.str(Col.mix(k, NEG, 0.78)); ctx.fillRect(X, Y, W, H);
    const fw = Math.round(W * f / u) * u; if (fw > 0) { ctx.fillStyle = Col.str(k); ctx.fillRect(X, Y, fw, H); ctx.fillStyle = Col.str(Col.mix(k, [255, 255, 255], 0.5)); ctx.fillRect(X, Y, fw, u); ctx.fillStyle = Col.str(Col.mix(k, NEG, 0.35)); ctx.fillRect(X, Y + H - u, fw, u); }
    if (o.partes) { ctx.fillStyle = 'rgba(11,6,18,0.65)'; for (let i = 1; i < o.partes; i++) ctx.fillRect(X + Math.round(W * i / o.partes / u) * u, Y, u, H); } }
  // globo de papiro (lo que dice un habitante) y su pico
  const globo = (w, h) => get(`gl|${w}|${h}`, () => horno(w, h, [4, 2, 1, 1], [[58, 34, 40], [[255, 250, 230], [214, 186, 140]]], trama(w, h, [250, 240, 214], [232, 212, 172], { centro: false, pasos: 5 }), 250));
  const pico = () => get('pico', () => Pix.bake(11, 8, g => { g.fillStyle = 'rgb(58,34,40)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(11, 0); g.lineTo(5.5, 8); g.closePath(); g.fill(); g.fillStyle = 'rgb(232,212,172)'; g.beginPath(); g.moveTo(1.4, 0); g.lineTo(9.6, 0); g.lineTo(5.5, 6); g.closePath(); g.fill(); }, { dither: 0, outline: false, alpha: 128 }));
  /* telón: oscurece lo que hay detrás de una pantalla, con un brillo del color de la pantalla y la franja tejida de arriba */
  function telon(ctx, col, a = 0.8) { const v = V(); ctx.fillStyle = `rgba(7,4,12,${a})`; ctx.fillRect(0, 0, v.Wd, v.Hd); if (!col) return; const g = ctx.createRadialGradient(v.Wd * 0.5, v.Hd * 1.05, 0, v.Wd * 0.5, v.Hd * 1.05, v.Wd * 0.6), k = rgb(col); g.addColorStop(0, `rgba(${k[0]},${k[1]},${k[2]},0.2)`); g.addColorStop(1, `rgba(${k[0]},${k[1]},${k[2]},0)`); ctx.fillStyle = g; ctx.fillRect(0, 0, v.Wd, v.Hd); }
  // el héroe grande en su nicho (con luz de su color y la sombra)
  function heroe(ctx, spr, cx, pie, alto, o = {}) { const v = V(), anim = spr[o.anim || 'idle'] || spr.idle, f = anim[Math.min(anim.length - 1, Math.floor((o.f == null ? (Game.G.time * 6) % anim.length : o.f)))], fr = o.izq ? f.l : f.r, sc = Math.max(1, Math.floor(alto / 72));
    if (o.luz) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.34; const gw = 46 * sc; ctx.drawImage(FX.glow(o.luz), cx - gw, pie - 34 * sc - gw, gw * 2, gw * 2); ctx.restore(); }
    if (o.sombra !== false) { ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.beginPath(); ctx.ellipse(cx, pie, 17 * sc, 4.6 * sc, 0, 0, TAU); ctx.fill(); }
    ctx.imageSmoothingEnabled = false; ctx.drawImage(fr, Math.round(cx - Hero.OX * sc), Math.round(pie - Hero.OY * sc), fr.width * sc, fr.height * sc); void v; return sc; }
  return { globo, pico, U, marco, placa, hueco, boton, titulo, letrero, regla, cresta, txt, txtFit, lineas, parrafo, foco, icono, ico, barra, telon, heroe, trama, horno, dib, TONOS, MUNDO, RAMPAS, NEG, get };
})();
