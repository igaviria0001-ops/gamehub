/* =========================================================================
   LA PORTADA (fase 13) — la torre entera al amanecer, en pixel art.
   Siete pisos redondos, cada uno con el arte de su mundo (ladrillo azul de
   Babilonia, arenisca del Nilo, la selva de Angkor, la piedra inca, la
   madera nevada del Norte, la loza turquesa de Persia y el mármol sin
   terminar de la Cima, de donde sube un rayo). El sol sale por detrás; las
   nubes rodean la torre; en el borde del acantilado, los dos héroes la miran.
   Se hornea por partes la primera vez (cielo, torre, nubes, acantilado) y
   luego cada cuadro solo copia imágenes y prende luces.
   Todo va en la rejilla de la interfaz (IU.U): el paisaje mide W×H pixeles de
   arte y se adapta al ancho del aparato.
   ========================================================================= */
const Portada = (() => {
  let S = null; const C = (n, i) => Pal.c(n, i), W7 = ['babilonia', 'egipto', 'angkor', 'andes', 'norte', 'persia', 'cima'];
  const HW = [126, 108, 91, 75, 60, 46, 33], HT = [46, 41, 37, 34, 31, 28, 25];
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(Array.isArray(s) ? s[0] : i / (st.length - 1), Array.isArray(s) ? s[1] : s)); return gr; };
  const R4 = (a, b, t) => Col.str(Col.mix(Col.hex(a), Col.hex(b), t));

  /* ---------- el cielo ---------- */
  function sky(W, H, sx, sy) {
    const c = Pix.canvas(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), d = im.data;
    const st = [[0, [13, 12, 42]], [0.2, [28, 22, 72]], [0.4, [72, 36, 104]], [0.56, [148, 56, 110]], [0.7, [222, 96, 92]], [0.82, [248, 152, 84]], [0.93, [255, 208, 128]], [1, [255, 232, 176]]];
    const BAY = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map(v => (v + 0.5) / 64 - 0.5), N = 30, hz = H * 0.84;
    const at = t => { t = clamp(t, 0, 1); for (let i = 1; i < st.length; i++) if (t <= st[i][0]) return Col.mix(st[i - 1][1], st[i][1], (t - st[i - 1][0]) / (st[i][0] - st[i - 1][0])); return st[st.length - 1][1]; };
    const lut = []; for (let i = 0; i <= N; i++) lut.push(at(i / N));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const dx = (x - sx) / W, dy = (y - sy) / H, r = Math.sqrt(dx * dx * 1.6 + dy * dy * 2.4), t = clamp(y / hz * 0.98 + Math.max(0, 0.34 - r) * 0.9 - Math.max(0, Math.abs(dx) - 0.35) * 0.3, 0, 1), i = clamp(Math.round(t * N + BAY[(y & 7) * 8 + (x & 7)] * 0.95), 0, N), k = lut[i], p = (y * W + x) * 4; d[p] = k[0]; d[p + 1] = k[1]; d[p + 2] = k[2]; d[p + 3] = 255; }
    g.putImageData(im, 0, 0);
    const q = mulberry(77); const stars = []; for (let i = 0; i < W * 0.26; i++) { const x = Math.floor(q() * W), y = Math.floor(Math.pow(q(), 1.7) * H * 0.46), b = q(); if (b < 0.72) { g.fillStyle = `rgba(230,226,255,${(0.25 + b * 0.5) * (1 - y / (H * 0.5))})`; g.fillRect(x, y, 1, 1); } else stars.push([x, y, q() * 6, 1 + q() * 2]); }
    // la vía láctea, apenas
    for (let i = 0; i < W * 0.9; i++) { const u = q(), x = u * W * 0.75, y = H * 0.36 - u * H * 0.4 + (q() + q() - 1) * H * 0.11; if (y < 0) continue; g.fillStyle = `rgba(200,180,255,${0.05 + q() * 0.14})`; g.fillRect(Math.floor(x), Math.floor(y), 1, 1); }
    return { c, stars };
  }
  /* ---------- nubes: montones redondos con la luz por debajo (el sol está abajo) ---------- */
  function cloud(w, h, seed, pal) {
    const q = mulberry(seed); return Pix.bake(w, h, g => { const n = Math.max(6, Math.round(w / 9)), P = [];
      for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, e = Math.sin(u * PI); P.push([w * 0.06 + u * w * 0.88, h * 0.72 - e * h * 0.26 * (0.5 + q()), (h * 0.12 + e * h * 0.26 * (0.6 + q() * 0.6))]); }
      const dr = (dx, dy, k, col) => { g.fillStyle = col; for (const [x, y, r] of P) { g.beginPath(); g.ellipse(x + dx, y + dy, r * 1.5 * k, r * k, 0, 0, TAU); g.fill(); } g.beginPath(); g.ellipse(w / 2 + dx, h * 0.78 + dy, w * 0.47 * k, h * 0.13 * k, 0, 0, TAU); g.fill(); };
      dr(0, 0, 1, pal[0]); dr(0, h * 0.05, 0.86, pal[1]); dr(-w * 0.01, h * 0.1, 0.66, pal[2]); dr(-w * 0.02, h * 0.15, 0.4, pal[3]);
    }, { pal: pal.map(p => Col.hex(p)), dither: 0.8, outline: false, alpha: 110 });
  }
  /* ---------- la torre ---------- */
  function tower() {
    const W = 330, base = 336, cx = W / 2, H = base + 14, win = [];
    const wall = [ // rampas de cada mundo: luz (izquierda, del sol) → sombra (derecha, fría)
      ['#8fb4ff', '#3f6cd6', '#23449c', '#172a66', '#0f1840'], ['#ffe6a8', '#e8b468', '#b8793e', '#744636', '#3c2438'], ['#d8e0a0', '#92a468', '#5f7650', '#38503f', '#1e2c34'], ['#f2e2c8', '#c0a68c', '#8a7468', '#574a52', '#2e283c'],
      ['#f0b878', '#a8683c', '#70402c', '#44282a', '#241a2a'], ['#b8fff0', '#4ad0c4', '#1f948e', '#16626c', '#0f3450'], ['#ffffff', '#e8dcf0', '#b4a4cc', '#7a6a9c', '#40345c']];
    const trim = ['#ffd24a', '#2ac0c8', '#6fb04a', '#d8402c', '#e8f2ff', '#ffc83a', '#ffd24a'];
    const c = Pix.canvas(W, H), G2 = c.getContext('2d'); let y = base;
    // el cerro donde se apoya: roca con filo de sol y un camino
    G2.drawImage(Pix.bake(W, H, g => { const yy = base + 6; g.fillStyle = '#2c1a3c'; g.beginPath(); g.ellipse(cx, yy + 4, HW[0] + 34, 24, 0, 0, TAU); g.fill(); g.fillStyle = lin(g, cx - 160, 0, cx + 160, 0, ['#e08a68', '#8a4a68', '#4c2c56', '#2c1a3c']); g.beginPath(); g.ellipse(cx, yy, HW[0] + 32, 21, 0, 0, TAU); g.fill(); }, { pal: ['#2c1a3c', '#e08a68', '#8a4a68', '#4c2c56', '#b46868', '#3c2248'].map(Col.hex), dither: 0.9, outline: false }), 0, 0);
    const tiers = []; for (let i = 0; i < 7; i++) { tiers.push({ i, yb: y, yt: y - HT[i], hw: HW[i] }); y -= HT[i]; }
    for (const T of tiers) { const { i, yb, yt, hw } = T, ry = hw * 0.13, w = wall[i], S5 = (x, k) => cx + x * k, at = a => [cx + hw * Math.sin(a), Math.cos(a)], drop = a => ry * Math.cos(a), h = yb - yt; void S5;
      const q = mulberry(900 + i * 31);
      const t = Pix.bake(W, H, g => {
        // cuerpo redondo: la luz viene de la izquierda y de atrás; a la derecha, sombra fría con un rebote
        const body = () => { g.beginPath(); g.moveTo(cx - hw, yt); g.lineTo(cx - hw, yb); g.ellipse(cx, yb, hw, ry, 0, PI, 0, true); g.lineTo(cx + hw, yt); g.ellipse(cx, yt, hw, ry, 0, 0, PI); g.closePath(); };
        body(); g.fillStyle = lin(g, cx - hw, 0, cx + hw, 0, [[0, w[0]], [0.1, w[1]], [0.36, w[2]], [0.7, w[3]], [0.93, w[4]], [1, w[3]]]); g.fill(); g.save(); g.clip();
        const arc = (yy, col, lw, dash) => { g.strokeStyle = col; g.lineWidth = lw || 1; if (dash) g.setLineDash(dash); g.beginPath(); g.ellipse(cx, yy, hw, ry, 0, 0, PI); g.stroke(); g.setLineDash([]); };
        // hiladas de la pared
        const courses = i === 3 ? 0 : i === 4 ? 0 : i === 2 ? 5 : 6; if (courses) for (let k = 1; k <= h / courses; k++) arc(yt + k * courses, 'rgba(10,6,30,0.17)', 1);
        if (i === 4) for (let a = -1.5; a < 1.5; a += 0.07) { const [x, z] = at(a); g.fillStyle = `rgba(20,8,16,${0.16 + 0.12 * (q() > 0.5)})`; g.fillRect(x, yt, 1, h + ry); void z; }
        if (i === 3) for (let k = 0; k < 46; k++) { const a = -1.45 + q() * 2.9, [x, z] = at(a), yy = yt + q() * h + drop(a); g.strokeStyle = 'rgba(20,12,30,0.34)'; g.lineWidth = 1; g.strokeRect(Math.round(x), Math.round(yy), Math.round((6 + q() * 5) * z + 1), 4 + Math.round(q() * 3)); g.fillStyle = 'rgba(255,240,220,0.1)'; g.fillRect(Math.round(x) + 1, Math.round(yy) + 1, 3, 1); }
        // franja de arriba y de abajo, del color del mundo
        const bt = yt + 5, bb = yb - 3; arc(bt, 'rgba(10,6,20,0.5)', 5); arc(bt, trim[i], i === 3 ? 4 : 2.4); if (i === 3) { arc(bt, '#f4e8d0', 2, [2, 3]); arc(bt, '#1c1830', 2, [1, 6]); } if (i === 1) { arc(bt, '#f2e2b8', 1.4, [2, 2]); } if (i === 5) arc(bt, '#1a3a9a', 1, [2, 2]); if (i === 0) arc(bt, '#fff2b0', 1, [1, 4]);
        arc(bb, 'rgba(10,6,20,0.42)', 4);
        const stair = i > 0 && i < 6 ? [i % 2 ? -0.95 : 0.95, i % 2 ? -0.28 : 0.28, i % 2 ? -0.6 : 0.6] : null; // la escalera que sube por fuera, una vez a cada lado
        // ventanas y puertas: cuántas caben según la vuelta; las del centro se ven de frente, las de los lados angostas
        const n = [11, 9, 9, 7, 7, 7, 5][i], ow = [12, 12, 10, 11, 9, 9, 8][i], oh = [22, 20, 18, 16, 14, 14, 12][i], yo = [12, 12, 11, 12, 10, 9, 8][i];
        for (let k = 0; k < n; k++) { const a = (k - (n - 1) / 2) * (2.7 / (n - 1 || 1)), [x, z] = at(a); if (z < 0.16) continue; const ww = ow * z, x0 = x - ww / 2, y0 = yt + yo + drop(a), y1 = y0 + oh, on = q() < 0.86; if (stair && Math.abs(a - stair[2]) < 0.2) continue;
          const shape = e => { g.beginPath();
            if (i === 1 || i === 3) { g.moveTo(x0 + ww * 0.14 - e, y0 - e); g.lineTo(x0 + ww * 0.86 + e, y0 - e); g.lineTo(x0 + ww + e, y1 + e); g.lineTo(x0 - e, y1 + e); }
            else if (i === 2) { g.moveTo(x0 - e, y1 + e); g.lineTo(x0 - e, y0 + 5 - e); g.lineTo(x0 + ww * 0.25, y0 + 5 - e); g.lineTo(x0 + ww * 0.25, y0 + 2 - e); g.lineTo(x, y0 - 1 - e); g.lineTo(x0 + ww * 0.75, y0 + 2 - e); g.lineTo(x0 + ww * 0.75, y0 + 5 - e); g.lineTo(x0 + ww + e, y0 + 5 - e); g.lineTo(x0 + ww + e, y1 + e); }
            else if (i === 5 || i === 4) { g.moveTo(x0 - e, y1 + e); g.lineTo(x0 - e, y0 + oh * 0.4); g.quadraticCurveTo(x0 - e, y0 + oh * 0.14, x, y0 - 1 - e); g.quadraticCurveTo(x0 + ww + e, y0 + oh * 0.14, x0 + ww + e, y0 + oh * 0.4); g.lineTo(x0 + ww + e, y1 + e); }
            else { g.moveTo(x0 - e, y1 + e); g.lineTo(x0 - e, y0 + ww / 2); g.ellipse(x, y0 + ww / 2, ww / 2 + e, ww / 2 + e, 0, PI, 0); g.lineTo(x0 + ww + e, y1 + e); } g.closePath(); };
          const sh = clamp((x - cx + hw) / hw / 2, 0, 1); shape(1.6); g.fillStyle = i === 0 ? R4('#ffd24a', '#7a4a1c', sh) : i === 4 ? R4('#d8603c', '#5a2420', sh) : i === 6 ? R4('#fff0c0', '#8a6a7c', sh) : i === 5 ? R4('#e8fff8', '#1f948e', sh) : R4(w[0], w[3], sh * 0.8); g.fill(); shape(0); g.fillStyle = on ? lin(g, 0, y0, 0, y1, ['#ffdf90', '#ff9a3c', '#a8401c']) : lin(g, 0, y0, 0, y1, [w[4], '#140c20']); g.fill();
          if (on) win.push([x, y0 + oh * 0.55, ww, q() * 9, i]); if (on && ww > 5) { g.fillStyle = 'rgba(40,10,10,0.5)'; g.fillRect(x - 0.5, y0 + 3, 1, oh); } }
        // adornos propios
        if (i === 0) for (let k = 0; k < 10; k++) { const a = (k - 4.5) * 0.3, [x, z] = at(a); if (z < 0.2) continue; g.fillStyle = '#ffe9a0'; g.beginPath(); g.ellipse(x, yb - 8 + drop(a) - 1, 2.2 * z, 2.2, 0, 0, TAU); g.fill(); }
        if (i === 1) for (let k = 0; k < 8; k++) { const a = (k - 3.5) * 0.34, [x, z] = at(a); g.fillStyle = R4('#f6d898', '#6a4438', clamp((x - cx + hw) / hw / 2, 0, 1)); g.fillRect(x - 1.6 * z, yt + 8 + drop(a), 3.2 * z, h - 10); g.fillStyle = '#2ac0c8'; g.fillRect(x - 2.4 * z, yt + 8 + drop(a), 4.8 * z, 2); }
        if (i === 2) { for (let k = 0; k < 4; k++) { const a = (k - 1.5) * 0.6, [x, z] = at(a), yy = yt + h * 0.62 + drop(a); g.fillStyle = 'rgba(210,220,170,0.45)'; g.beginPath(); g.ellipse(x, yy, 4 * z, 5, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(20,30,30,0.6)'; g.fillRect(x - 2.4 * z, yy - 1, 1.6 * z, 1); g.fillRect(x + 0.8 * z, yy - 1, 1.6 * z, 1); g.fillRect(x - 1.6 * z, yy + 2, 3.2 * z, 1); }
          for (let k = 0; k < 26; k++) { const a = -1.4 + q() * 2.8, [x, z] = at(a); g.fillStyle = ['#3c7a34', '#69a03c', '#25522e'][k % 3]; const L = 5 + q() * 20; for (let j = 0; j < L; j += 2) g.fillRect(x + Math.sin(j * 0.6 + k) * 1.2 * z, yt + 2 + drop(a) + j, 1.6, 2); } }
        if (i === 4) for (let k = 0; k < 9; k++) { const a = (k - 4) * 0.32, [x, z] = at(a); if (z < 0.25) continue; g.fillStyle = ['#c83a2a', '#e8dcc0', '#2a5aa0'][k % 3]; g.beginPath(); g.ellipse(x, yb - 6 + drop(a), 3.4 * z, 3.4, 0, 0, TAU); g.fill(); g.fillStyle = '#ffe6b0'; g.fillRect(x - 0.6, yb - 7 + drop(a), 1.4, 1.4); }
        if (i === 5) for (let k = 0; k < 14; k++) { const a = -1.35 + k * 0.207, [x, z] = at(a); g.fillStyle = k % 2 ? '#1a3a9a' : '#e8fff8'; g.beginPath(); g.moveTo(x, yb - 10 + drop(a)); g.lineTo(x + 2.4 * z, yb - 7 + drop(a)); g.lineTo(x, yb - 4 + drop(a)); g.lineTo(x - 2.4 * z, yb - 7 + drop(a)); g.closePath(); g.fill(); }
        if (stair) { const N = Math.round(h / 2.1); for (let k = 0; k <= N; k++) { const u = k / N, a = lerp(stair[0], stair[1], u), [x, z] = at(a), yy = yb - u * (h - 2) + drop(a) - 2, sw = 6 * z + 2, sh = clamp((x - cx + hw) / hw / 2, 0, 1); g.fillStyle = R4(w[3], w[4], sh); g.fillRect(x - sw / 2, yy, sw, 6); g.fillStyle = R4(w[0], w[2], sh); g.fillRect(x - sw / 2, yy - 1.6, sw, 2.2); } }
        g.restore();
      }, { pal: wall[i].map(Col.hex).concat(['#ffd24a', '#fff2b0', '#ffdf90', '#ff9a3c', '#a8401c', '#140c20', '#2ac0c8', '#f2e2b8', '#6fb04a', '#3c7a34', '#25522e', '#d8402c', '#f4e8d0', '#1c1830', '#e8f2ff', '#c83a2a', '#2a5aa0', '#1a3a9a', '#ffc83a', '#c8502c', '#7a4a1c', '#a87828', '#5a2420', '#8a6a7c', '#fff0c0'].map(Col.hex)), dither: 0.55, outline: true, rim: 0, pop: 0.06 });
      G2.drawImage(t, 0, 0);
      // la terraza: una losa redonda que sobresale (donde se apoya el piso de encima), con su baranda
      const nhw = i < 6 ? HW[i + 1] : 0;
      const ter = Pix.bake(W, H, g => { const e = hw + 4; g.fillStyle = w[3]; g.beginPath(); g.ellipse(cx, yt + 2, e, ry + 1.5, 0, 0, TAU); g.fill(); g.fillStyle = lin(g, cx - e, 0, cx + e, 0, [w[0], w[1], w[2], w[3]]); g.beginPath(); g.ellipse(cx, yt, e, ry + 1, 0, 0, TAU); g.fill();
        if (i === 4 || i === 2) { g.fillStyle = i === 4 ? lin(g, cx - e, 0, cx + e, 0, ['#ffffff', '#e4ecfa', '#a8b4dc', '#7480b0']) : lin(g, cx - e, 0, cx + e, 0, ['#b8d860', '#6fa040', '#3c7a3c', '#22503a']); g.beginPath(); g.ellipse(cx, yt - 1, e, ry + 1, 0, 0, TAU); g.fill(); }
        g.fillStyle = 'rgba(10,6,26,0.42)'; g.beginPath(); g.ellipse(cx + 8, yt, nhw + 9, (nhw + 9) * 0.13, 0, 0, TAU); g.fill(); // (sombra del piso de encima)
        for (let k = 0; k < 40; k++) { const a = -1.5 + k * 3 / 39, x = cx + e * Math.sin(a), yy = yt + (ry + 1) * Math.cos(a); if (i === 0) { if (k % 3 !== 2) { g.fillStyle = Math.sin(a) < 0 ? '#ffd24a' : '#a87828'; g.fillRect(x - 1, yy - 3 - (k % 3 === 0 ? 1 : 0), 2, 3); } }
          else if (i === 1 && k % 3 === 0) { g.fillStyle = w[1]; g.fillRect(x - 1, yy - 2, 2, 2); } else if (i === 3 && k % 4 === 0) { g.fillStyle = w[0]; g.fillRect(x - 1, yy - 4, 3, 4); } else if (i === 5 && k % 4 === 0) { g.fillStyle = '#ffd24a'; g.fillRect(x, yy - 3, 1, 3); } else if (i === 4 && k % 2) { g.fillStyle = Math.sin(a) < 0.2 ? '#ffffff' : '#a8b4dc'; g.fillRect(x, yy + 1, 1, 2 + (k * 7) % 4); } else if (i === 6 && k % 3 === 0) { g.fillStyle = w[0]; g.fillRect(x - 1, yy - 3 - (k * 5) % 4, 2, 3 + (k * 5) % 4); } }
      }, { pal: wall[i].map(Col.hex).concat(['#ffd24a', '#a87828', '#ffffff', '#e4ecfa', '#a8b4dc', '#7480b0', '#b8d860', '#6fa040', '#3c7a3c', '#22503a', '#140c20'].map(Col.hex)), dither: 0.5, outline: true, rim: 0.2 });
      G2.drawImage(ter, 0, 0);
      // cosas sobre las terrazas: palmas y obeliscos, árboles, llamas, pinos nevados, cúpulas, el andamio de la Cima
      const tops = Pix.bake(W, H, g => { const spot = a => [cx + (hw - 5) * Math.sin(a), yt + ry * Math.cos(a) * 0.86];
        const palm = (x, yy, s) => { g.strokeStyle = '#7a4a2a'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, yy); g.quadraticCurveTo(x + 1.5, yy - 7 * s, x, yy - 13 * s); g.stroke(); g.strokeStyle = '#3f8a3c'; g.lineWidth = 1.5; for (const b of [-2.8, -2.3, -1.6, -0.9, -0.3]) { g.beginPath(); g.moveTo(x, yy - 13 * s); g.quadraticCurveTo(x + Math.cos(b) * 5 * s, yy - 13 * s + Math.sin(b) * 5 * s - 2, x + Math.cos(b) * 8 * s, yy - 12 * s + Math.sin(b) * 3 * s + 2); g.stroke(); } };
        if (i === 0) for (const a of [-1.36, -1.12, 1.08, 1.34]) { const [x, yy] = spot(a); palm(x, yy, 1); }
        if (i === 1) for (const a of [-1.3, 1.26]) { const [x, yy] = spot(a); g.fillStyle = a < 0 ? '#ffe6a8' : '#8a5a48'; g.beginPath(); g.moveTo(x - 2, yy); g.lineTo(x - 1.2, yy - 16); g.lineTo(x, yy - 19); g.lineTo(x + 1.2, yy - 16); g.lineTo(x + 2, yy); g.closePath(); g.fill(); g.fillStyle = '#ffd24a'; g.fillRect(x - 1, yy - 19, 2, 3); }
        if (i === 2) for (const [a, s] of [[-1.38, 1.1], [-1.1, 0.8], [1.12, 0.9], [1.36, 1.2]]) { const [x, yy] = spot(a); g.fillStyle = '#5a3a2a'; g.fillRect(x - 1, yy - 8 * s, 2, 8 * s); g.fillStyle = a < 0 ? '#6fa040' : '#2c5c38'; for (const [dx, dy, r] of [[0, -12, 6], [-5, -9, 4], [5, -9, 4]]) { g.beginPath(); g.arc(x + dx * s, yy + dy * s, r * s, 0, TAU); g.fill(); } g.fillStyle = a < 0 ? '#b8d860' : '#3c7a3c'; g.beginPath(); g.arc(x - 2 * s, yy - 14 * s, 3 * s, 0, TAU); g.fill(); }
        if (i === 3) for (const a of [-1.28, 1.2]) { const [x, yy] = spot(a); g.fillStyle = '#f4e8d0'; g.fillRect(x - 4, yy - 5, 7, 4); g.fillRect(x + (a < 0 ? 2 : -5), yy - 10, 2, 6); g.fillRect(x + (a < 0 ? 2 : -6), yy - 11, 3, 2); g.fillRect(x - 4, yy - 2, 1, 3); g.fillRect(x + 2, yy - 2, 1, 3); g.fillStyle = '#d8402c'; g.fillRect(x - 2, yy - 6, 3, 2); }
        if (i === 4) for (const [a, s] of [[-1.34, 1], [-1.02, 0.8], [1.06, 0.9], [1.32, 1.1]]) { const [x, yy] = spot(a); for (let k = 0; k < 3; k++) { g.fillStyle = a < 0 ? '#4a7a60' : '#26404c'; g.beginPath(); g.moveTo(x - (5 - k) * s, yy - k * 5 * s); g.lineTo(x, yy - (8 + k * 5) * s); g.lineTo(x + (5 - k) * s, yy - k * 5 * s); g.closePath(); g.fill(); g.fillStyle = '#f4f8ff'; g.fillRect(x - (3 - k) * s, yy - (4 + k * 5) * s, (3 - k) * s, 1.6); } }
        if (i === 5) for (const a of [-1.18, 1.12]) { const [x, yy] = spot(a); g.fillStyle = '#e8fff8'; g.fillRect(x - 3, yy - 6, 6, 6); g.fillStyle = a < 0 ? '#4ad0c4' : '#16626c'; g.beginPath(); g.moveTo(x - 4, yy - 6); g.bezierCurveTo(x - 6, yy - 12, x - 1, yy - 13, x, yy - 17); g.bezierCurveTo(x + 1, yy - 13, x + 6, yy - 12, x + 4, yy - 6); g.closePath(); g.fill(); g.fillStyle = '#ffd24a'; g.fillRect(x, yy - 19, 1, 3); }
        if (i === 6) { // sin terminar: columnas a medias, un andamio y la grúa
          for (const [a, hh] of [[-1.1, 10], [-0.75, 14], [-0.3, 9], [0.2, 13], [0.66, 7], [1.05, 11]]) { const x = cx + (hw - 6) * Math.sin(a), yy = yt + ry * Math.cos(a) * 0.5; g.fillStyle = a < 0.1 ? '#ffffff' : '#b4a4cc'; g.fillRect(x - 2, yy - hh, 4, hh); g.fillStyle = '#ffd24a'; g.fillRect(x - 3, yy - hh, 6, 1.6); g.fillStyle = '#7a6a9c'; g.fillRect(x + 1, yy - hh + 2, 1, hh - 2); }
          g.strokeStyle = '#8a5a34'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(cx + 16, yt); g.lineTo(cx + 16, yt - 26); g.lineTo(cx - 6, yt - 32); g.moveTo(cx + 16, yt - 18); g.lineTo(cx + 4, yt - 29); g.moveTo(cx + 16, yt - 26); g.lineTo(cx + 24, yt - 22); g.stroke(); g.strokeStyle = '#e8dcc0'; g.lineWidth = 1; g.beginPath(); g.moveTo(cx - 6, yt - 32); g.lineTo(cx - 6, yt - 20); g.stroke(); g.fillStyle = '#e8dcf0'; g.fillRect(cx - 10, yt - 20, 8, 5); }
      }, { pal: ['#7a4a2a', '#3f8a3c', '#b8d860', '#6fa040', '#2c5c38', '#3c7a3c', '#5a3a2a', '#ffe6a8', '#8a5a48', '#ffd24a', '#f4e8d0', '#d8402c', '#4a7a60', '#26404c', '#f4f8ff', '#e8fff8', '#4ad0c4', '#16626c', '#ffffff', '#b4a4cc', '#7a6a9c', '#8a5a34', '#e8dcc0'].map(Col.hex), dither: 0.2, outline: true, rim: 0.25 });
      G2.drawImage(tops, 0, 0); }
    // la puerta grande de abajo y la escalinata que sube desde la tierra
    const door = Pix.bake(W, H, g => { const yy = base + HW[0] * 0.13; g.fillStyle = '#23449c'; g.fillRect(cx - 21, yy - 43, 42, 43); g.fillStyle = '#3f6cd6'; g.fillRect(cx - 21, yy - 43, 12, 43); g.fillStyle = '#ffd24a'; g.fillRect(cx - 23, yy - 45, 46, 3); for (let k = 0; k < 6; k++) g.fillRect(cx - 22 + k * 8, yy - 49, 4, 4); g.fillRect(cx - 21, yy - 38, 42, 1);
      g.fillStyle = '#ffe9a0'; g.beginPath(); g.moveTo(cx - 12, yy); g.lineTo(cx - 12, yy - 22); g.arc(cx, yy - 22, 12, PI, 0); g.lineTo(cx + 12, yy); g.closePath(); g.fill(); g.fillStyle = lin(g, 0, yy - 32, 0, yy, ['#ffdf90', '#ff9a3c', '#a8401c']); g.beginPath(); g.moveTo(cx - 9, yy); g.lineTo(cx - 9, yy - 21); g.arc(cx, yy - 21, 9, PI, 0); g.lineTo(cx + 9, yy); g.closePath(); g.fill();
      for (const s of [-1, 1]) { g.fillStyle = '#ffe9a0'; g.beginPath(); g.ellipse(cx + s * 16.5, yy - 26, 2.2, 2.2, 0, 0, TAU); g.fill(); g.fillRect(cx + s * 16.5 - 2, yy - 15, 4, 4); } }, { pal: ['#23449c', '#3f6cd6', '#ffd24a', '#ffe9a0', '#ffdf90', '#ff9a3c', '#a8401c'].map(Col.hex), dither: 0.5, outline: true, rim: 0.2 });
    G2.drawImage(door, 0, 0);
    return { c, win, W, H, cx, base, topY: tiers[6].yt, tiers };
  }
  /* ---------- lejanías: cordillera, ciudad y el río que refleja el sol ---------- */
  function land(W, H, hz, sx) {
    const q = mulberry(41);
    return Pix.bake(W, H, g => {
      for (const [y0, amp, col, st] of [[hz + 2, 26, '#8a4a7c', 46], [hz + 5, 17, '#643a70', 30]]) { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); let x = 0, y = y0 - amp * q(); g.lineTo(0, y); while (x < W) { x += st * (0.4 + q() * 0.8); y = y0 - amp * (0.15 + q() * 0.85); g.lineTo(x, y); } g.lineTo(W, H); g.closePath(); g.fill(); }
      g.fillStyle = lin(g, 0, hz, 0, H, ['#5a3866', '#3a2450', '#1c1234']); g.fillRect(0, hz + 4, W, H);
      // la ciudad de abajo: casas cuadradas, palmas, lucecitas
      for (let k = 0; k < W / 5; k++) { const x = q() * W, yy = hz + 5 + Math.pow(q(), 1.5) * (H - hz) * 0.5, s = 0.5 + (yy - hz) / (H - hz) * 1.6, w = (5 + q() * 8) * s, h = (3 + q() * 6) * s; g.fillStyle = q() < 0.5 ? '#4c2e5c' : '#3a2450'; g.fillRect(x, yy - h, w, h); g.fillStyle = '#a85c78'; g.fillRect(x, yy - h, w, 1); g.fillRect(x, yy - h, 1, h); if (q() < 0.5) { g.fillStyle = '#ffb45a'; g.fillRect(x + w * 0.5, yy - h * 0.55, 1.4, 1.4); } }
      // el río
      g.fillStyle = lin(g, 0, hz + 4, 0, H, ['#ffd890', '#f09a78', '#8a4a88', '#3a2a66']); g.beginPath(); g.moveTo(sx - 5, hz + 4); g.bezierCurveTo(sx + 34, hz + 16, sx - 80, hz + 26, sx - 40, H); g.lineTo(sx + 70, H); g.bezierCurveTo(sx - 10, hz + 34, sx + 70, hz + 20, sx + 4, hz + 4); g.closePath(); g.fill();
      for (let k = 0; k < 60; k++) { const yy = hz + 6 + q() * (H - hz), x = sx - 30 + q() * 60; g.fillStyle = '#ffe9b0'; g.fillRect(x, yy, 3 + q() * 7, 1); }
    }, { pal: ['#8a4a7c', '#643a70', '#5a3866', '#3a2450', '#1c1234', '#4c2e5c', '#a85c78', '#ffb45a', '#ffd890', '#f09a78', '#8a4a88', '#3a2a66', '#ffe9b0'].map(Col.hex), dither: 0.8, outline: false });
  }
  /* ---------- el acantilado de adelante, con pasto, flores, una estela rota y palmas ---------- */
  function cliff(W, H, x1) {
    const q = mulberry(12), top = x => H - 52 + Math.sin(x * 0.021) * 4 + Math.sin(x * 0.07 + 1) * 1.6 - Math.max(0, (W * 0.16 - x)) * 0.28 + Math.max(0, x - x1 + 26) * Math.max(0, x - x1 + 26) * 0.05;
    return { top, c: Pix.bake(W, H, g => {
      g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= x1 + 26; x += 2) g.lineTo(x, top(x)); g.lineTo(x1 + 26, H); g.closePath(); g.fillStyle = lin(g, 0, H - 56, 0, H, ['#5a3a58', '#3a2444', '#1c1028']); g.fill(); g.save(); g.clip();
      // rocas grandes apiladas, cada una con su luz arriba a la derecha (el sol está de ese lado)
      for (let r = 0; r < 5; r++) for (let x = -20 - (r % 2) * 16; x < x1 + 30;) { const w = 24 + q() * 34, yy = top(x + w / 2) + 5 + r * 12, h = 12 + q() * 5, k = r / 5; g.fillStyle = '#1c1028'; g.beginPath(); g.roundRect(x, yy, w, h + 3, 5); g.fill(); g.fillStyle = R4('#573654', '#24142e', k + q() * 0.25); g.beginPath(); g.roundRect(x + 1, yy + 1, w - 2, h, 4); g.fill();
        if (k < 0.7) { g.fillStyle = R4('#b06a62', '#3a2444', k * 1.3); g.beginPath(); g.roundRect(x + w * 0.3, yy + 1, w * 0.62, 2.4, 1.2); g.fill(); } for (let j = 0; j < 3; j++) { g.fillStyle = '#2a1836'; g.fillRect(x + 4 + q() * (w - 10), yy + 4 + q() * (h - 6), 2 + q() * 4, 1); } x += w + 1; } g.restore();
      // tierra y pasto: matas de distinto alto, unas flores y el filo de sol
      for (let x = 0; x < x1 + 18; x++) { const yy = top(x), n = (x * 7919 + 13) % 11, m = Math.sin(x * 0.19) + Math.sin(x * 0.073 + 2); g.fillStyle = '#4a3040'; g.fillRect(x, yy, 1, 5); g.fillStyle = '#34482e'; g.fillRect(x, yy - 1, 1, 3); if (m > -0.5) { const hh = 2 + (n % 4) + (m > 0.9 ? 3 : 0); g.fillStyle = n % 3 === 0 ? '#86a04a' : n % 3 === 1 ? '#55743c' : '#3c5634'; g.fillRect(x, yy - hh, 1, hh); if (n === 4) { g.fillStyle = '#ffd08a'; g.fillRect(x, yy - hh - 1, 1, 1); } if (n === 7 && m > 0.4) { g.fillStyle = '#e8584a'; g.fillRect(x - 1, yy - hh - 2, 2, 2); } } else { g.fillStyle = '#c07a64'; g.fillRect(x, yy - 1, 1, 1); } }
    }, { pal: ['#5a3a58', '#3a2444', '#1c1028', '#2a1836', '#6e4a60', '#b06a62', '#4a3040', '#34482e', '#86a04a', '#55743c', '#3c5634', '#ffd08a', '#e8584a', '#c07a64', '#24142e', '#573654'].map(Col.hex), dither: 0.5, outline: false }) };
  }
  // palma grande en contraluz (adelante, a la izquierda), con cinco cuadros de viento
  function palmF(f) { return Pix.bake(150, 190, g => { const sw = Math.sin(f / 5 * TAU) * 2.4, tx = 84 + sw, ty = 52; g.strokeStyle = '#24142e'; g.lineWidth = 8; g.lineCap = 'round'; g.beginPath(); g.moveTo(58, 190); g.quadraticCurveTo(56, 110, tx, ty); g.stroke(); g.strokeStyle = '#a05a50'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(61, 190); g.quadraticCurveTo(59, 110, tx + 2.6, ty); g.stroke(); for (let k = 0; k < 15; k++) { const u = k / 15, X = (1 - u) * (1 - u) * 58 + 2 * u * (1 - u) * 56 + u * u * tx, Y = (1 - u) * (1 - u) * 190 + 2 * u * (1 - u) * 110 + u * u * ty; g.fillStyle = '#4a2a40'; g.fillRect(X - 3.5, Y, 6, 1.6); }
    for (const [a, L, b] of [[-3.0, 62, 22], [-2.55, 60, 12], [-2.05, 48, 4], [-1.3, 46, 4], [-0.75, 58, 10], [-0.2, 64, 24], [0.25, 50, 34], [-3.45, 50, 34]]) { const ex = tx + Math.cos(a) * L + sw * 1.5, ey = ty + Math.sin(a) * L * 0.62 + b, mx = tx + Math.cos(a) * L * 0.5, my = ty + Math.sin(a) * L * 0.85 - 5; for (let u = 0.06; u < 1; u += 0.045) { const x = (1 - u) * (1 - u) * tx + 2 * u * (1 - u) * mx + u * u * ex, y = (1 - u) * (1 - u) * ty + 2 * u * (1 - u) * my + u * u * ey, r = (1 - u * 0.75) * 15; g.strokeStyle = u < 0.5 ? '#24142e' : '#3a2038'; g.lineWidth = 1.7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 4 + sw * 0.3, y + r); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 6, y + r * 0.55); g.stroke(); } g.strokeStyle = Math.cos(a) > 0 ? '#e88a5c' : '#7a3c50'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(mx, my, ex, ey); g.stroke(); }
    g.fillStyle = '#5a2c34'; for (const [dx, dy] of [[-4, 5], [3, 7], [0, 10]]) { g.beginPath(); g.arc(tx + dx, ty + dy, 3.4, 0, TAU); g.fill(); } }, { pal: ['#24142e', '#3a2038', '#a05a50', '#4a2a40', '#e88a5c', '#7a3c50', '#5a2c34'].map(Col.hex), dither: 0, outline: false, alpha: 120 }); }

  /* ---------- hornear por partes (para no trabar la carga) ---------- */
  function build() {
    const V = Render.V, U = IU.U(), W = Math.ceil(V.Wd / U), H = Math.ceil(V.Hd / U); if (S && S.W === W && S.H === H) return S;
    const keep = S, hz = Math.round(H * 0.79), tx = Math.round(W * (W / H > 2 ? 0.735 : 0.725)), sx = tx - 92, sy = hz - 16;
    S = { W, H, hz, tx, sx, sy, U, step: 0, T: keep && keep.T, palm: keep && keep.palm, birds: [0, 1, 2, 3, 4, 5, 6].map(i => ({ x: i * 17, y: (i % 3) * 7 + i, p: i * 1.3 })) };
    S.cv = Pix.canvas(W, H); return S;
  }
  const STEPS = [() => { S.sky = sky(S.W, S.H, S.sx, S.sy); }, () => { if (!S.T) S.T = tower(); }, () => { S.land = land(S.W, S.H, S.hz, S.sx); S.cl = cliff(S.W, S.H, Math.round(S.W * 0.545)); },
    () => { const lit = ['#7a3c78', '#b8567e', '#f08a72', '#ffd08a'], far = ['#5a3478', '#8a4482', '#c8627c', '#f29a78'], near = ['#3a2258', '#5c306a', '#94487c', '#e07c74']; S.cloud = [cloud(190, 44, 5, lit), cloud(140, 34, 9, lit), cloud(230, 50, 21, near), cloud(110, 26, 33, far), cloud(160, 32, 47, far), cloud(90, 22, 61, far)]; },
    () => { if (!S.palm) S.palm = [0, 1, 2, 3, 4].map(palmF); }];
  function ready() { build(); return S.step >= STEPS.length; }
  function bakeStep() { build(); if (S.step < STEPS.length) { STEPS[S.step](); S.step++; return false; } return true; }
  function bakeAll() { while (!bakeStep()); }

  // la torre a oscuras (los pisos que todavía no alcanzan), una sola vez
  function torreOscura() { if (S.T.osc) return S.T.osc; const c = Pix.canvas(S.T.W, S.T.H), g = c.getContext('2d'); g.drawImage(S.T.c, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(12,8,40,0.8)'; g.fillRect(0, 0, S.T.W, S.T.H); return (S.T.osc = c); }
  // banderín en la orilla de un piso (el de ellos, de oro; el del récord, celeste)
  function bandera(g, x, y, col, t, alto) { g.fillStyle = '#1a1028'; g.fillRect(x - 1, y - alto - 1, 3, alto + 2); g.fillStyle = '#e8d8b0'; g.fillRect(x, y - alto, 1, alto); for (let k = 0; k < 17; k++) { const w = Math.round(Math.sin(t * 5 - k * 0.45) * (k * 0.12)), h = k > 12 ? 9 - (k - 12) * 1.4 : 9; g.fillStyle = '#1a1028'; g.fillRect(x + 1 + k, y - alto + w - 1, 1, Math.max(2, h + 2)); g.fillStyle = k % 6 < 1 ? '#ffffff' : col; g.fillRect(x + 1 + k, y - alto + w, 1, Math.max(1, h)); } }
  /* ---------- cada cuadro ---------- */
  function draw(ctx, o = {}) {
    build(); while (S.step < Math.min(STEPS.length, 2)) bakeStep(); if (S.step < STEPS.length) bakeStep();
    const { W, H, hz, tx, sx, sy, U } = S, t = performance.now() / 1000, g = S.cv.getContext('2d'); g.imageSmoothingEnabled = false; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    const px = Math.sin(t * 0.13) * 5, T = S.T, ty0 = Math.round(H * 0.95 - 8 - T.base - Math.max(0, (H - 372)) * 0.1), bx = Math.round(tx - T.cx - px * 0.35);
    g.drawImage(S.sky.c, 0, 0); for (const [x, y, p, s] of S.sky.stars) { const a = 0.35 + 0.65 * Math.abs(Math.sin(t * s * 0.7 + p)); g.globalAlpha = a * (1 - y / (H * 0.52)); g.fillStyle = '#fff6ff'; g.fillRect(x, y, 1, 1); if (a > 0.93) { g.globalAlpha *= 0.5; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } } g.globalAlpha = 1;
    // el sol con su corona y los rayos que giran despacio
    g.globalCompositeOperation = 'lighter'; const gl = FX.glow('#ffb060'); g.globalAlpha = 0.85; g.drawImage(gl, sx - 150, sy - 150, 300, 300); g.globalAlpha = 0.9; g.drawImage(FX.glow('#fff0c0'), sx - 58, sy - 58, 116, 116);
    g.globalAlpha = 1; for (let k = 0; k < 11; k++) { const a = -PI + (k + 0.5) / 11 * PI + Math.sin(t * 0.1 + k) * 0.05, L = H * (0.75 + 0.16 * Math.sin(t * 0.3 + k * 2)), wd = 0.045 + 0.02 * Math.sin(k * 3.1); const gr = g.createRadialGradient(sx, sy, 10, sx, sy, L); gr.addColorStop(0, 'rgba(255,200,120,0.17)'); gr.addColorStop(1, 'rgba(255,160,120,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + Math.cos(a - wd) * L, sy + Math.sin(a - wd) * L); g.lineTo(sx + Math.cos(a + wd) * L, sy + Math.sin(a + wd) * L); g.closePath(); g.fill(); }
    g.globalCompositeOperation = 'source-over'; g.fillStyle = '#fff4cc'; g.beginPath(); g.arc(sx, sy, 17, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(sx - 1, sy - 1, 13, 0, TAU); g.fill();
    const cl = (i, x, y, sp, al) => { if (!S.cloud) return; const c = S.cloud[i], w = W + c.width + 60, xx = ((x + t * sp) % w + w) % w - c.width - 30; g.globalAlpha = al; g.drawImage(c, Math.round(xx), Math.round(y)); g.globalAlpha = 1; };
    cl(3, 40, H * 0.2, 1.6, 0.8); cl(4, W * 0.5, H * 0.31, 2.2, 0.85); cl(5, W * 0.8, H * 0.12, 1.2, 0.65); cl(3, W * 0.75, H * 0.47, 2.6, 0.9); cl(5, W * 0.2, H * 0.42, 2, 0.8);
    if (S.land) g.drawImage(S.land, 0, 0);
    // el rayo que sube de la Cima
    const ry = ty0 + T.topY - 6; g.globalCompositeOperation = 'lighter'; for (const [w, a] of [[26, 0.1], [13, 0.2], [5, 0.55]]) { const ww = w * (0.85 + 0.15 * Math.sin(t * 3 + w)); const gr = g.createLinearGradient(0, 0, 0, ry); gr.addColorStop(0, `rgba(255,240,200,${a * 0.35})`); gr.addColorStop(1, `rgba(255,236,190,${a})`); g.fillStyle = gr; g.fillRect(Math.round(bx + T.cx - ww / 2), 0, Math.round(ww), ry); } g.globalCompositeOperation = 'source-over';
    // sombra de aire alrededor de la torre (la despega del cielo) y la torre
    const Z = o.torre, subT = Z ? clamp(Z.hasta * (Z.sube == null ? 1 : Z.sube), 0, 7) : 7, nh = Math.floor(subT), corte = Z ? (nh >= 7 ? -60 : lerp(nh > 0 ? T.tiers[nh - 1].yt : T.base + 14, T.tiers[Math.min(6, nh)].yt, subT - nh)) : 0;
    if (o.noche) { g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgb(104,92,168)'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; } // (el cierre de una subida: la misma escena, ya de noche)
    if (Z) { g.drawImage(torreOscura(), bx, ty0); g.save(); g.beginPath(); g.rect(0, ty0 + corte, W, H); g.clip(); g.drawImage(T.c, bx, ty0); g.restore(); } else g.drawImage(T.c, bx, ty0);
    g.globalCompositeOperation = 'lighter'; for (const [x, y, w, p, i] of T.win) { if (Z && y < corte) continue; const f = 0.55 + 0.3 * Math.sin(t * 2.2 + p * 3) + 0.15 * Math.sin(t * 7.3 + p * 7); g.globalAlpha = f * 0.55; const r = 5 + w * 0.9; g.drawImage(FX.glow(i === 6 ? '#ffe9b0' : '#ff9a40'), bx + x - r, ty0 + y - r, r * 2, r * 2); }
    if (!Z || nh >= 7) { g.globalAlpha = 0.6 + 0.2 * Math.sin(t * 2); g.drawImage(FX.glow('#fff0c8'), bx + T.cx - 40, ry - 34, 80, 68); } g.globalAlpha = 0.6; g.drawImage(FX.glow('#ffb050'), bx + T.cx - 30, ty0 + T.base - 24, 60, 50);
    g.globalAlpha = 0.5; g.drawImage(gl, bx + T.cx - HW[0] - 70, ty0 + T.base - 120, 130, 170); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; // (el sol se come el filo izquierdo)
    if (Z) { const A = T.tiers[clamp(Z.aqui, 1, 7) - 1], X = bx + T.cx, yA = ty0 + A.yt, listo = subT >= Math.min(Z.aqui, Z.hasta) - 0.02; // el piso donde quedaron: aro de luz, bandera; y la marca del récord, si es otro
      if (listo) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 + 0.2 * Math.sin(t * 3); g.drawImage(FX.glow('#ffd070'), X - A.hw - 40, yA - 16, A.hw * 2 + 80, A.yb - A.yt + 44); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; bandera(g, Math.round(X + A.hw * 0.72), Math.round(yA + 6), '#ffc440', t, 30); }
      if (Z.rec && Z.rec !== Z.aqui) { const B = T.tiers[clamp(Z.rec, 1, 7) - 1], yB = ty0 + B.yt; bandera(g, Math.round(X - B.hw * 0.78), Math.round(yB + 6), '#6ec8ff', t + 2, 24); } }
    // nubes que pasan por delante de la torre, a dos alturas, y la bruma del pie
    cl(1, W * 0.55, ty0 + T.tiers[4].yb - 18, 3.4, 0.95); cl(0, W * 0.95, ty0 + T.tiers[2].yb - 26, 4.2, 0.96); cl(3, W * 0.3, ty0 + T.tiers[5].yt - 14, 2.8, 0.85); cl(2, W * 0.72, ty0 + T.base - 8, 3, 1); cl(2, W * 0.1, ty0 + T.base - 2, 2.4, 1); cl(0, W * 0.4, ty0 + T.base + 2, 3.6, 1);
    // pájaros
    { const bxx = ((t * 9) % (W + 260)) - 130, byy = H * 0.3 + Math.sin(t * 0.3) * 14; g.fillStyle = '#1c1030'; for (const b of S.birds) { const x = Math.round(bxx + b.x), y = Math.round(byy + b.y + Math.sin(t + b.p) * 2), f = Math.sin(t * 8 + b.p) > 0; g.fillRect(x, y, 2, 1); g.fillRect(x - 2, y - (f ? 1 : 0), 2, 1); g.fillRect(x + 2, y - (f ? 1 : 0), 2, 1); if (f) { g.fillRect(x - 3, y - 2, 1, 1); g.fillRect(x + 4, y - 2, 1, 1); } } }
    // el borde de adelante con los dos héroes, el brasero y la palma
    if (S.cl) { const x1 = Math.round(W * 0.545); g.drawImage(S.cl.c, Math.round(px * 0.5) - 3, 0); g.drawImage(S.cl.c, 0, 0, 4, H, 0, 0, 4, H);
      if (o.heroes !== false) { const ks = o.kinds || (() => { const a = Store.get('oficios', ['guard', 'arch']); return Array.isArray(a) && a.length === 2 && Game.NAMES[a[0]] && Game.NAMES[a[1]] ? a : ['guard', 'arch']; })();
        const off = Math.round(px * 0.5) - 3; [[x1 - 66, 0], [x1 - 20, 1]].forEach(([x, i]) => { const k = ks[i], spr = Hero.get(k, i, (o.gear || [])[i] || {}), fr = spr.idle[Math.floor(t * 5 + i * 2) % spr.idle.length].r, yy = Math.round(S.cl.top(x)) + 1; g.fillStyle = 'rgba(10,4,16,0.4)'; g.beginPath(); g.ellipse(x + off, yy, 13, 3, 0, 0, TAU); g.fill();
          g.drawImage(fr, x + off - Hero.OX, yy - Hero.OY); // filo de sol: la silueta corrida un pixel, encendida
          g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.16; g.drawImage(FX.glow('#ffb060'), x + off + 2, yy - 70, 40, 70); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; });
        // chispas del brasero entre los dos
        const fx = x1 - 112 + off, fy = Math.round(S.cl.top(x1 - 112)) + 1, st = Util.bowl('oro'); g.drawImage(st, fx - 15, fy - 28); const fl = Room.fireFrames()[Math.floor(t * 10) % 8] || Room.fireFrames()[0]; if (fl) g.drawImage(fl, Math.round(fx - fl.width / 2), Math.round(fy - 22 - fl.height + 6)); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 + 0.1 * Math.sin(t * 9); g.drawImage(FX.glow('#ff9a40'), fx - 46, fy - 74, 92, 92); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      if (S.palm) g.drawImage(S.palm[Math.floor(t * 3.2) % 5], Math.round(-34 + px), H - 190); }
    // pétalos y chispas que lleva el viento
    for (let k = 0; k < 22; k++) { const sp = 14 + (k * 7) % 15, x = ((k * 97 + t * sp) % (W + 20)) - 10, y = ((k * 53 + t * (3 + k % 4)) % (H * 0.8)) + H * 0.16 + Math.sin(t * 1.4 + k) * 5; g.fillStyle = k % 3 ? '#ffd0a0' : '#ffffff'; g.globalAlpha = 0.35 + 0.35 * Math.sin(t * 2 + k); g.fillRect(Math.round(x), Math.round(y), k % 4 ? 1 : 2, 1); } g.globalAlpha = 1;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false; ctx.drawImage(S.cv, 0, 0, W * U, H * U);
    // penumbra a la izquierda para que el título y los botones se lean
    if (o.lado !== false) { const gr = ctx.createLinearGradient(0, 0, W * U * 0.6, 0); gr.addColorStop(0, 'rgba(8,4,20,0.62)'); gr.addColorStop(0.55, 'rgba(8,4,20,0.34)'); gr.addColorStop(1, 'rgba(8,4,20,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W * U, H * U); }
    return { U, cx: bx + T.cx, y0: ty0, tiers: T.tiers }; // (para tocar un piso de la torre)
  }
  return { draw, ready, bakeStep, bakeAll, W7, get S() { return S; } };
})();
