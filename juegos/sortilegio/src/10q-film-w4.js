/* =========================================================================
   CINEMÁTICAS DEL MUNDO 4 — «El Hilo del Destino».
   · gota: la transición del Mundo 3 al 4 (45 s). La cámara sigue siempre a
     la misma gota: tintero → caída → silueta raspada del ánfora → Cronos →
     corta el hilo → el ánfora estalla → el hilo se amarra a los magos y los
     mete en el mundo, de figura negra a todo color. Se entiende sin sonido.
   · conexion: lo mismo, con 8 s del final del Mundo 3 por delante. Es para
     quien ya había vencido al Borrón antes de que existiera el Mundo 4.
   Las piezas de cerámica están en 10o-anfora.js.
   ========================================================================= */
const FilmW4 = (() => {
  const { E, cl, seg, rnd, embers, shake, sumi } = Film.lib, A = Anfora, S = A.S, INK = A.INK;
  // cuadro de 760×470 que cubre la pantalla; `z` acerca, (cx, cy) es a dónde mira
  function view(x, W, H, cx, cy, z, f) { const k = Math.max(W / 760, H / 470) * z; x.save(); x.translate(W / 2, H / 2); x.scale(k, k); x.translate(-cx, -cy); f(k); x.restore(); }
  const fade = (x, W, H, a, col = '#000') => { if (a <= 0) return; x.save(); x.globalAlpha = Math.min(1, a); x.fillStyle = col; x.fillRect(0, 0, W, H); x.restore(); };
  const lerp1 = (a, b, k) => a + (b - a) * k;
  const chars = () => { const G = Game.G, c = (G && G.mode === 'camp' && G.chars) || Game.cfg.chars || ['candela', 'yuma']; return c.slice(0, 2); };
  const skins = () => { const G = Game.G; return (G && G.mode === 'camp' && G.skins) || (typeof Vestidor !== 'undefined' ? chars().map((c, p) => Vestidor.V.eq(p, 'skin', c)) : [0, 0]); };

  /* ---------- 1 · la repisa: falta una gota ---------- */
  const shelf = () => A.MAKE.shelf ? A.S.shelf : null;
  A.MAKE.shelf = () => A.mk(1000, 620, 1.6, x => { x.translate(120, 75);
    const g = x.createLinearGradient(-120, -75, 880, 545); g.addColorStop(0, '#33201e'); g.addColorStop(0.5, '#20141a'); g.addColorStop(1, '#0e0910'); x.fillStyle = g; x.fillRect(-120, -75, 1000, 620);
    // pared de piedra, apenas
    const R = A.rng(21); x.strokeStyle = 'rgba(255,210,160,.045)'; x.lineWidth = 2; for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) x.strokeRect(-120 + c * 130 - (r % 2) * 60, -75 + r * 72, 128, 70);
    for (let k = 0; k < 900; k++) { x.fillStyle = `rgba(${R() < 0.5 ? '0,0,0' : '255,220,180'},.03)`; x.fillRect(-120 + R() * 1000, -75 + R() * 620, 3 + R() * 10, 2 + R() * 6); }
    // objetos tapados, en lo oscuro
    A.covered(x, 120, 408, 62, 150, 0); A.covered(x, 262, 409, 48, 104, 1); A.covered(x, 792, 409, 70, 182, 1);
    // repisa de abajo
    const plank = (X, Y, w, h, a, b) => { const q = x.createLinearGradient(0, Y, 0, Y + h); q.addColorStop(0, a); q.addColorStop(1, b); x.fillStyle = q; x.fillRect(X, Y, w, h); x.fillStyle = 'rgba(255,220,170,.4)'; x.fillRect(X, Y, w, 2.5); x.strokeStyle = 'rgba(30,12,6,.45)'; x.lineWidth = 1.6; for (let k = 0; k < 4; k++) { const y0 = Y + 9 + k * h * 0.23; x.beginPath(); x.moveTo(X, y0); for (let q2 = 1; q2 <= 8; q2++) x.quadraticCurveTo(X + w * (q2 - 0.5) / 8, y0 + (R() - 0.5) * 7, X + w * q2 / 8, y0 + (R() - 0.5) * 4); x.stroke(); } x.fillStyle = 'rgba(0,0,0,.4)'; x.fillRect(X, Y + h, w, 9); };
    plank(-120, 406, 1000, 46, '#7c4a2a', '#2c170d'); x.fillStyle = '#120a08'; x.fillRect(-120, 461, 1000, 90);
    x.fillStyle = 'rgba(0,0,0,.5)'; x.beginPath(); x.ellipse(566, 421, 92, 12, 0, 0, TAU); x.fill(); x.drawImage(S.ampGap, 560 - 130 * 0.86, 260 - 200 * 0.86, 260 * 0.86, 400 * 0.86);
    // repisa de arriba: el pergamino sellado y el tintero
    plank(-120, 172, 606, 40, '#9c6236', '#4c2a16');
    x.save(); x.translate(150, 143); x.rotate(-0.03); x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(0, 30, 120, 7, 0, 0, TAU); x.fill(); const p = x.createLinearGradient(0, -26, 0, 26); p.addColorStop(0, '#fff6e0'); p.addColorStop(0.5, '#ead6ac'); p.addColorStop(1, '#a8875a'); x.fillStyle = p; x.fillRect(-110, -25, 220, 50); x.strokeStyle = 'rgba(120,80,40,.4)'; x.lineWidth = 1; x.beginPath(); x.moveTo(-110, -9); x.lineTo(110, -9); x.moveTo(-110, 13); x.lineTo(110, 13); x.stroke(); for (const d of [-1, 1]) { const q = x.createLinearGradient(0, -30, 0, 30); q.addColorStop(0, '#7a3a20'); q.addColorStop(0.4, '#3a1a12'); q.addColorStop(1, '#1a0a08'); x.fillStyle = q; x.fillRect(d * 117 - 9, -30, 18, 60); x.fillStyle = '#e8b84a'; x.fillRect(d * 117 - 10, -20, 20, 3); x.fillRect(d * 117 - 10, 17, 20, 3); } x.fillStyle = '#c8281e'; x.fillRect(-12, -27, 24, 54); x.beginPath(); x.arc(0, 0, 15, 0, TAU); x.fillStyle = '#e23a2a'; x.fill(); x.strokeStyle = '#8a1a12'; x.lineWidth = 1.6; x.stroke(); x.strokeStyle = '#fff2e0'; x.lineWidth = 2; x.beginPath(); x.arc(0, 0, 8.6, -0.4, TAU * 0.86); x.stroke(); x.restore();
    x.save(); x.translate(352, 160); x.fillStyle = 'rgba(0,0,0,.4)'; x.beginPath(); x.ellipse(0, 13, 82, 12, 0, 0, TAU); x.fill(); x.fillStyle = '#17131a'; x.beginPath(); x.ellipse(0, 7, 74, 19, 0, 0, TAU); x.fill(); const w = x.createLinearGradient(-74, -18, 74, 18); w.addColorStop(0, '#5a5262'); w.addColorStop(1, '#2a242e'); x.fillStyle = w; x.beginPath(); x.ellipse(0, -1, 74, 19, 0, 0, TAU); x.fill(); x.fillStyle = '#08060a'; x.beginPath(); x.ellipse(0, 0, 55, 12.6, 0, 0, TAU); x.fill(); x.fillStyle = 'rgba(190,200,255,.34)'; x.beginPath(); x.ellipse(-16, -4, 20, 3, -0.08, 0, TAU); x.fill();
    // la tapa, mal puesta
    x.translate(-26, -13); x.rotate(-0.13); x.fillStyle = '#1c161f'; x.beginPath(); x.ellipse(0, 4, 50, 12, 0, 0, TAU); x.fill(); x.fillStyle = '#5c5264'; x.beginPath(); x.ellipse(0, 0, 50, 12, 0, 0, TAU); x.fill(); x.strokeStyle = 'rgba(232,184,74,.75)'; x.lineWidth = 1.6; x.beginPath(); x.ellipse(0, 0, 41, 9, 0, 0, TAU); x.stroke(); x.fillStyle = '#e8b84a'; x.beginPath(); x.arc(0, -4, 5, 0, TAU); x.fill(); x.restore();
  });
  // el hilito de tinta: del tintero al borde de la repisa (k de 0 a 1)
  const TRK = [[404, 163], [424, 168], [446, 170], [466, 172], [482, 176], [488, 190], [488, 206]];
  function trickle(x, k) { const n = TRK.length - 1, f = cl(k) * n, pts = TRK.slice(0, Math.floor(f) + 1); if (f < n) { const i = Math.floor(f), u = f - i; pts.push([lerp1(TRK[i][0], TRK[i + 1][0], u), lerp1(TRK[i][1], TRK[i + 1][1], u)]); } if (pts.length < 2) return pts[0]; for (const [w, c] of [[9, '#08060a'], [2, 'rgba(150,150,190,.5)']]) { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(p[0], p[1] - (w < 4 ? 2 : 0)) : x.moveTo(p[0], p[1] - (w < 4 ? 2 : 0))); x.stroke(); } return pts[pts.length - 1]; }
  function s1(x, W, H, t) { // t: 0 a 7
    const push = E.inOut(seg(t, 0.4, 5)), in2 = E.inOut(seg(t, 5.2, 6.95)), z = 1.02 + push * 0.12 + in2 * in2 * 3.2, cx = lerp1(lerp1(360, 400, push), 488, in2), cy = lerp1(lerp1(242, 232, push), 238, in2), fl = 0.5 + 0.5 * Math.sin(t * 7.3) * Math.sin(t * 3.1);
    view(x, W, H, cx, cy, z, () => {
      x.drawImage(S.shelf, -120, -75, 1000, 620); A.glow(x, 250, 20, 430, '255,170,90', 0.26 + fl * 0.05); A.glow(x, 560, 270, 230, '255,170,90', 0.16 + fl * 0.04);
      // Sumi, junto al tintero: dormita, se da cuenta y salta
      const wake = seg(t, 3.5, 3.9), up = E.back(wake); x.save(); sumi(x, 262, 138 - up * 22 + (1 - wake) * 10, 0.3, wake > 0 ? t : t * 0.35, t > 4 && t < 5.7); x.restore();
      const tr = seg(t, 1.2, 4.6); if (tr > 0) trickle(x, tr);
      const gr = seg(t, 4.5, 6.3); if (gr > 0) { const wob = Math.sin(t * 9) * 0.04 * gr; A.glow(x, 488, 214 + gr * 8, 34, '255,200,90', 0.5 * gr); A.drop(x, 488, 206 + gr * 17, 3 + gr * 9.5, { sx: 1 - wob, sy: 1 + wob + gr * 0.1 }); }
      embersIn(x, t);
    });
    fade(x, W, H, 1 - seg(t, 0, 1.4)); fade(x, W, H, seg(t, 6.82, 7), '#0a0608');
  }
  // polvo que flota en la luz
  function embersIn(x, t) { x.save(); x.globalCompositeOperation = 'lighter'; for (let k = 0; k < 26; k++) { const p = (t * (0.03 + rnd(k, 1) * 0.04) + rnd(k, 2)) % 1, a = Math.sin(p * Math.PI) * 0.5; x.fillStyle = `rgba(255,214,150,${a.toFixed(3)})`; x.beginPath(); x.arc(60 + rnd(k, 3) * 640 + Math.sin(t * 0.8 + k) * 10, 40 + rnd(k, 4) * 340 - p * 40, 0.8 + rnd(k, 5) * 1.1, 0, TAU); x.fill(); } x.restore(); }

  /* ---------- 2 · la caída ---------- */
  function s2(x, W, H, t) { // 0 a 6
    const f = seg(t, 5.2, 6), near = E.inOut(seg(t, 0, 5.3)) * 0.55 + f * f * 1.6;
    view(x, W, H, 380, 235, 1, () => {
      const g = x.createLinearGradient(0, -60, 0, 530); g.addColorStop(0, '#22161a'); g.addColorStop(0.55, '#4a2818'); g.addColorStop(1, '#9a5426'); x.fillStyle = g; x.fillRect(-200, -100, 1160, 680);
      const s = 1.5 + near * 1.5, Y = 700 - near * 190; x.save(); x.globalAlpha = 0.95; x.imageSmoothingQuality = 'high'; x.drawImage(S.ampBlur, 380 - 130 * s, Y - 200 * s, 260 * s, 400 * s); x.restore();
      A.glow(x, 380, 260, 330, '255,190,110', 0.36);
      // el aire que sube
      x.save(); x.lineCap = 'round'; for (let k = 0; k < 34; k++) { const sp = 0.5 + rnd(k, 2) * 0.9, p = (t * sp * (0.8 + f * 5) + rnd(k, 3)) % 1, X = 60 + rnd(k, 4) * 640, L = 40 + rnd(k, 5) * 90 + f * 160; if (Math.abs(X - 380) < 90) continue; x.strokeStyle = `rgba(255,226,190,${(0.05 + rnd(k, 6) * 0.13) * Math.sin(p * Math.PI)})`; x.lineWidth = 1 + rnd(k, 7) * 2; const Y2 = 520 - p * 620; x.beginPath(); x.moveTo(X, Y2); x.lineTo(X, Y2 + L); x.stroke(); } x.restore();
      const r = 92 + E.out(seg(t, 0, 1)) * 10 - f * 66, wob = Math.sin(t * 3.4) * 0.03, dy = Math.sin(t * 1.3) * 5 + f * f * 130; A.drop(x, 380, 262 + dy, r, { sx: 1 - wob - f * 0.22, sy: 1 + wob + f * 0.3, t, worlds: [E.out(seg(t, 0.7, 1.7)), E.out(seg(t, 1.9, 2.9)), E.out(seg(t, 3.1, 4.1))].map(v => v * (1 - f)) });
      // destello que recorre la gota cada vez que aparece un mundo
      for (const t0 of [0.9, 2.1, 3.3]) { const p = seg(t, t0, t0 + 0.7); if (p > 0 && p < 1) A.glow(x, 380 - 70 + p * 140, 240 + dy, 46, '255,244,210', Math.sin(p * Math.PI) * 0.4); }
    });
    fade(x, W, H, 1 - seg(t, 0, 0.35), '#0a0608');
  }

  /* ---------- 3 · la tinta encuentra la silueta raspada ---------- */
  const FX0 = 380, FY0 = 408, FS = 0.5; // dónde está parado el gigante en el muro y su escala
  const giant = (x, f) => { x.save(); x.translate(FX0, FY0); x.scale(FS, FS); x.translate(-390, -738); f(); x.restore(); };
  const LEN = [70, 170, 40, 120, 210, 60, 150, 30, 190, 90, 130, 50];
  function inkMask(x, k, t) { // recorta lo que ya cubrió la tinta: baja con chorros redondos
    const y0 = 120 + k * 640; x.beginPath(); x.moveTo(90, 60); x.lineTo(720, 60); for (let X = 720; X >= 90; X -= 6) { const w = Math.floor(X / 46), q = (X / 46) % 1, L = LEN[w % 12] * (0.35 + 0.65 * Math.min(1, k * 2)) * (0.9 + 0.1 * Math.sin(t * 3 + w)); x.lineTo(X, y0 + L * Math.pow(Math.sin(q * Math.PI), 0.45)); } x.closePath(); }
  const soldiers = (x, t, o = {}) => { for (const d of [-1, 1]) { const back = (o.back || 0) * 34; x.save(); x.translate(FX0 - d * (288 + back), 404); x.scale(d * (o.turn && o.turn > 0.5 ? 1 : 1) * 2.15, 2.15); if (o.tremble) x.translate(Math.sin(t * 40 + d) * o.tremble, 0); x.globalAlpha *= 1; x.drawImage(d < 0 ? S.hop2 : S.hop0, -66, -112, 150, 120); if (o.dead) { x.globalAlpha = o.dead * 0.5; x.globalCompositeOperation = 'source-atop'; } x.restore(); } };
  const thread = (x, t, cut = 0, cxh = 441) => { const wave = X => 428 + Math.sin(X * 0.02 + t * 1.2) * 3; if (!cut) { A.gold(x, c => { for (let X = -60; X <= 820; X += 20) X < -50 ? c.moveTo(X, wave(X)) : c.lineTo(X, wave(X)); }, 5); return; }
    // cortado: las puntas se recogen como un resorte y se apagan
    const gap = E.out(seg(cut, 0, 0.5)) * 150 + cut * 22, dim = Math.max(0.15, 1 - cut * 0.34); for (const d of [-1, 1]) A.gold(x, c => { const X1 = cxh + d * gap; c.moveTo(d < 0 ? -60 : 820, 428); for (let q = 0; q <= 14; q++) { const X = lerp1(d < 0 ? -60 : 820, X1, q / 14); c.lineTo(X, 428 + Math.sin(q * 0.9 - cut * 10) * 7 * Math.exp(-cut * 1.2) * (q / 14)); } c.quadraticCurveTo(X1 - d * 20, 428 - 18 + Math.sin(cut * 6) * 10, X1 - d * 8, 452); }, 5, dim); };
  function s3(x, W, H, t) { // 0 a 8
    const hit = seg(t, 0, 0.5), k = E.inOut(seg(t, 0.5, 5.6)), z = 1.42 - E.inOut(seg(t, 0.3, 6.2)) * 0.46, cy = lerp1(150, 262, E.inOut(seg(t, 0.2, 5.8))), [sx, sy] = shake(5 * (1 - hit), t);
    view(x, W, H, 384 + sx, cy + sy, z, () => {
      x.drawImage(S.wall, 0, 0, 760, 470); x.drawImage(S.wall, 760, 0, 760, 470); x.drawImage(S.wall, -760, 0, 760, 470); thread(x, t); soldiers(x, t);
      giant(x, () => { x.drawImage(S.scraped, 0, 0, 760, 740); x.save(); inkMask(x, k, t); x.clip(); x.drawImage(S.inked, 0, 0, 760, 740); x.restore();
        // filo húmedo
        if (k > 0 && k < 1) { x.save(); x.clip(A.path(A.SIL)); x.strokeStyle = 'rgba(210,200,255,.35)'; x.lineWidth = 5; inkMask(x, k, t); x.stroke(); x.restore(); } });
      // el chorro que cae y lo que salpica
      const pour = 1 - seg(t, 4.6, 5.6); if (pour > 0) { x.strokeStyle = INK; x.lineWidth = 16 * pour; x.lineCap = 'round'; x.beginPath(); x.moveTo(390, -40); x.quadraticCurveTo(394 + Math.sin(t * 5) * 3, 70, 386, 146); x.stroke(); x.strokeStyle = 'rgba(170,170,220,.35)'; x.lineWidth = 2; x.beginPath(); x.moveTo(386, -40); x.quadraticCurveTo(389 + Math.sin(t * 5) * 3, 70, 382, 140); x.stroke(); }
      const sp = seg(t, 0, 0.9); if (sp < 1) { x.fillStyle = INK; for (let q = 0; q < 34; q++) { const a = -Math.PI * rnd(q, 1), v = 60 + rnd(q, 2) * 190, px = 386 + Math.cos(a) * v * sp, py = 146 + Math.sin(a) * v * sp + 240 * sp * sp; x.beginPath(); x.arc(px, py, (2 + rnd(q, 3) * 6) * (1 - sp * 0.6), 0, TAU); x.fill(); } }
      // el ojo
      const eye = seg(t, 6.1, 6.5); if (eye > 0) giant(x, () => { const b = eye < 1 ? E.back(eye) : 1; A.glow(x, 436, 256, 110 * b, '255,180,60', 0.85); x.fillStyle = '#ffe9a0'; x.beginPath(); x.ellipse(436, 256, 14, 7 * b, -0.12, 0, TAU); x.fill(); x.fillStyle = '#7a1a0a'; x.beginPath(); x.ellipse(438, 256, 2.6, 5.6 * b, 0, 0, TAU); x.fill(); });
    });
    fade(x, W, H, (1 - seg(t, 0, 0.16)) * 0.9, '#fff2e0');
  }

  /* ---------- 4 · Cronos corta el hilo ---------- */
  const CR = (() => { const R = A.rng(31), L = []; for (let k = 0; k < 11; k++) { let a = 441, b = 426, an = -Math.PI * (0.06 + k / 10 * 0.88); const p = [[a, b]]; for (let j = 0; j < 22; j++) { an += (R() - 0.5) * 1.3 + (-Math.PI * (0.06 + k / 10 * 0.88) - an) * 0.4; const d = 12 + R() * 20; a += Math.cos(an) * d * 1.25; b += Math.sin(an) * d; p.push([a, b]); if (j > 3 && R() < 0.22) { const s = R() < 0.5 ? 1 : -1, a1 = a + Math.cos(an + s) * 18, b1 = b + Math.sin(an + s) * 18; p.push([a1, b1], [a1 + Math.cos(an + s * 0.4) * 20, b1 + Math.sin(an + s * 0.4) * 20], [a1, b1], [a, b]); } } L.push(p); } return L; })();
  function s4(x, W, H, t) { // 0 a 8
    const wake = E.out(seg(t, 0, 1.6)), lift = E.inOut(seg(t, 1.5, 3.3)), hit = 4.15, sw = seg(t, 3.75, hit), dn = sw * sw * sw, cut = Math.max(0, t - hit), arm = lerp1(lerp1(0, -0.62, lift), 1.5, dn) - (cut > 0 ? Math.exp(-cut * 5) * Math.sin(cut * 30) * 0.05 : 0);
    const q = cut > 0 ? 13 * Math.exp(-cut * 2.4) + 2.4 * seg(cut, 0.6, 3.6) * 1.6 : lift * 0.8, [sx, sy] = shake(q, t), z = 0.96 + (cut > 0 ? 0.14 * Math.exp(-cut * 2) : dn * 0.14), cyy = lerp1(262, 244, lift) + dn * 46;
    view(x, W, H, 384 + sx + dn * 14, cyy + sy, z, () => {
      x.fillStyle = INK; x.fillRect(-800, 466, 2400, 300); for (const X of [-760, 0, 760]) x.drawImage(S.wall, X, 0, 760, 470); thread(x, t, cut > 0 ? cut : 0); soldiers(x, t, { back: E.out(seg(t, 1.6, 2.6)), tremble: t > 1.6 ? 0.7 : 0 });
      // al despegarse de la pared deja su hueco
      giant(x, () => { x.save(); x.globalAlpha = 0.5 * wake; x.translate(16, 12); x.drawImage(S.inked, 0, 0, 760, 740); x.restore(); const br = Math.sin(t * 1.6) * 0.008; x.save(); x.translate(390, 738); x.scale(1 + br + wake * 0.04 + lift * 0.03, 1 - br + wake * 0.04 + lift * 0.05); x.translate(-390, -738); if (wake < 1) x.drawImage(S.inked, 0, 0, 760, 740); x.globalAlpha = wake; A.cronos(x, arm, 1); x.restore(); });
      // estela de la hoz
      if (sw > 0 && cut < 0.35) { const a0 = -0.62, al = cut > 0 ? 1 - cut / 0.35 : 1; giant(x, () => { x.save(); x.globalCompositeOperation = 'lighter'; x.translate(270, 400); for (let k = 0; k < 10; k++) { const aa = lerp1(a0, arm, k / 10); x.save(); x.rotate(aa); x.globalAlpha = al * 0.05 * (k + 1) / 2; x.translate(-270, -400); A.P(x, A.HOZ, '#ffcf6a'); x.restore(); } x.restore(); }); }
      if (cut > 0) { // el golpe: chispas, aro y grietas que suben
        const f = Math.exp(-cut * 3); A.glow(x, 441, 426, 90 + f * 260, '255,214,120', 0.35 + f * 0.65); x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; for (let k = 0; k < 44; k++) { const a = -Math.PI * rnd(k, 1), v = 90 + rnd(k, 2) * 330, u = cut * (0.8 + rnd(k, 3) * 0.6); if (u > 1.3) continue; const px = 441 + Math.cos(a) * v * u, py = 426 + Math.sin(a) * v * u + 260 * u * u; x.strokeStyle = `rgba(255,${190 + rnd(k, 4) * 60 | 0},110,${1 - u / 1.3})`; x.lineWidth = 2.4; x.beginPath(); x.moveTo(px, py); x.lineTo(px - Math.cos(a) * 16, py - Math.sin(a) * 16 - 520 * u * 0.03); x.stroke(); }
        const rr = E.out(seg(cut, 0, 0.7)); if (rr < 1) { x.strokeStyle = `rgba(255,236,180,${1 - rr})`; x.lineWidth = 10 * (1 - rr) + 1; x.beginPath(); x.ellipse(441, 426, rr * 420, rr * 150, 0, 0, TAU); x.stroke(); } x.restore();
        const cr = seg(cut, 0.25, 3.2); CR.forEach((p, i) => { const n = Math.max(2, Math.floor(p.length * cl(cr * 1.5 - i * 0.03))); for (const [w, c] of [[4.2, '#1c0803'], [1.5 + 2 * seg(cut, 2, 3.8), `rgba(255,224,140,${0.2 + 0.8 * seg(cut, 1.8, 3.6)})`]]) { x.strokeStyle = c; x.lineWidth = w; x.lineJoin = 'miter'; x.beginPath(); for (let k = 0; k < n; k++) k ? x.lineTo(p[k][0], p[k][1]) : x.moveTo(p[k][0], p[k][1]); x.stroke(); } }); }
    });
    // cuadro de impacto, un instante
    if (cut > 0 && cut < 0.09) fade(x, W, H, 0.92, '#fff6dc'); fade(x, W, H, seg(t, 7.35, 8), '#fff2cc');
  }

  /* ---------- 5 · el ánfora estalla ---------- */
  const POS = [[146, 160, 0.98, -0.3], [376, 146, 0.92, 0.12], [610, 162, 1, 0.34], [168, 318, 1, 0.22], [392, 328, 0.92, -0.16], [616, 314, 0.98, -0.28]];
  function s5(x, W, H, t) { // 0 a 7
    const o = E.out(seg(t, 0, 2.2)), drift = t * 0.012, [sx, sy] = shake(9 * Math.exp(-t * 1.6), t);
    view(x, W, H, 380 + sx, 235 + sy, 1.02 + t * 0.012, () => {
      const g = x.createRadialGradient(380, 235, 20, 380, 235, 470); g.addColorStop(0, '#8a5622'); g.addColorStop(0.45, '#33181a'); g.addColorStop(1, '#0a060b'); x.fillStyle = g; x.fillRect(-300, -200, 1360, 870); A.glow(x, 380, 235, 360, '255,196,100', 0.55 + 0.3 * Math.exp(-t * 2));
      // rayos de luz desde el centro
      x.save(); x.globalCompositeOperation = 'lighter'; x.translate(380, 235); x.rotate(t * 0.03); for (let k = 0; k < 14; k++) { x.rotate(TAU / 14); x.fillStyle = `rgba(255,214,140,${0.05 + 0.03 * Math.sin(t * 2 + k)})`; x.beginPath(); x.moveTo(0, 0); x.lineTo(620, -34 - (k % 3) * 14); x.lineTo(620, 34); x.fill(); } x.restore();
      for (let k = 0; k < 70; k++) { const a = rnd(k, 1) * TAU, v = 120 + rnd(k, 2) * 460, r = v * o + t * 5, s = 3 + rnd(k, 3) * 8, px = 380 + Math.cos(a) * r, py = 235 + Math.sin(a) * r * 0.72; x.save(); x.translate(px, py); x.rotate(a * 3 + t * (0.5 + rnd(k, 4))); x.fillStyle = k % 3 ? '#d9793a' : INK; x.beginPath(); x.moveTo(-s, -s * 0.5); x.lineTo(s * 0.8, -s); x.lineTo(s, s * 0.7); x.fill(); x.restore(); }
      POS.forEach(([X, Y, s, r], i) => { const e = E.out(seg(t, i * 0.05, 1.9 + i * 0.06)), px = lerp1(380, X, e), py = lerp1(235, Y, e) + Math.sin(t * 0.9 + i * 1.7) * 5; x.save(); x.translate(px, py); A.shard(x, i, s * (0.25 + 0.75 * e), r + (1 - e) * (i % 2 ? 5 : -5) + Math.sin(t * 0.5 + i) * 0.05 + drift, t); x.restore(); });
      // la punta suelta del hilo busca a alguien
      const u = seg(t, 2.6, 6.6); if (u > 0) { const F = v => [-80 + v * 900, 250 + Math.sin(v * 7 + t * 1.5) * 52 * (0.4 + v * 0.6) - v * 30]; A.gold(x, c => { for (let k = 0; k <= 46; k++) { const p = F(k / 46 * E.inOut(u)); k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } }, 5); const e = F(E.inOut(u)); A.glow(x, e[0], e[1], 44, '255,226,140', 0.9); }
    });
    // de los pedazos se despiertan dos: Ténaro, del Hades; Icaria, del cielo. Siguen el hilo
    if (!chars().some(c => c === 'tenaro' || c === 'icaria')) view(x, W, H, 380, 235, 1.02 + t * 0.012, () => { [['tenaro', 172, 336, 236, 250, 1, 1.5], ['icaria', 612, 140, 520, 238, -1, 2.1]].forEach(([c, x0, y0, x1, y1, d, t0], i) => { const a = E.back(seg(t, t0, t0 + 1)), b = E.inOut(seg(t, 5 + i * 0.2, 6.5 + i * 0.1)); if (a <= 0 || b >= 1) return; const X = lerp1(lerp1(x0, x1, a), 380, b), Y = lerp1(lerp1(y0, y1, a), 244, b) - Math.sin(Math.min(1, a) * Math.PI) * 46 + Math.sin(t * 1.8 + i) * 5 * (1 - b), s = (0.3 + 0.75 * a) * (1 - b * 0.8); A.glow(x, X, Y - 40 * s, 92 * s, i ? '255,226,140' : '196,67,166', 0.7); x.save(); x.globalAlpha = 1 - seg(b, 0.75, 1); try { ArtMage.figureOnly(x, c, X, Y, s, t, d, 0); } catch (e) { /* nada */ } x.restore(); }); });
    fade(x, W, H, 1 - seg(t, 0, 0.9), '#fff2cc'); fade(x, W, H, seg(t, 6.5, 7), '#0a060b');
  }

  /* ---------- 6 · el hilo los amarra y los mete al mundo ---------- */
  const off = document.createElement('canvas'); off.width = 380; off.height = 420;
  // el mago, de todo color a figura negra del ánfora (n de 0 a 1)
  function magePot(x, cid, sk, X, Y, s, t, dir, n) {
    const q = off.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1; q.clearRect(0, 0, 380, 420); const w = s * 380 / 2.6, h = s * 420 / 2.6;
    if (n < 1) { x.save(); x.globalAlpha = 1 - n; try { ArtMage.figureOnly(x, cid, X, Y, s, t, dir, sk || 0, 0.5); } catch (e) { /* nada */ } x.restore(); }
    if (n > 0) { try { ArtMage.figureOnly(q, cid, 190, 360, 2.6, t, dir, sk || 0); } catch (e) { /* nada */ } q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'destination-in'; q.drawImage(off, 0, 0); q.drawImage(off, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = INK; q.globalAlpha = 0.93; q.fillRect(0, 0, 380, 420); q.globalAlpha = 1; x.save(); x.globalAlpha = n; x.drawImage(off, X - w / 2, Y - h * 360 / 420, w, h); x.restore(); }
  }
  const RIM = 'M300 40L420 14L540 34L668 20L742 120L716 220L750 320L690 420L560 450L440 430L330 452L262 360L286 250L250 150z';
  function s6(x, W, H, t) { // 0 a 9+
    const ch = chars(), sk = skins(), T1 = 5.0; // T1: cruzan la grieta
    if (t < T1) {
      const bind = seg(t, 0.4, 1.7), pull = E.inOut(seg(t, 2.5, 4.9)), [sx, sy] = shake(t > 2.4 ? 2.2 : 0, t), n = E.inOut(seg(t, 2.9, 4.1));
      view(x, W, H, lerp1(330, 470, pull) + sx, 235 + sy, 1 + pull * pull * 1.5, () => {
        const g = x.createRadialGradient(500, 235, 30, 500, 235, 560); g.addColorStop(0, '#5a341a'); g.addColorStop(0.4, '#24121a'); g.addColorStop(1, '#08050a'); x.fillStyle = g; x.fillRect(-300, -200, 1360, 870);
        const op = E.back(seg(t, 0.2, 1.4)); x.save(); x.translate(500, 235); x.scale(0.3 + 0.7 * op, 0.3 + 0.7 * op); x.translate(-500, -235); const rim = A.path(RIM); A.glow(x, 500, 235, 400, '255,210,130', 0.6); x.save(); x.clip(rim); vista(x, 236, -20, 530, 510, t + 2, 1); x.restore(); x.strokeStyle = '#e58a48'; x.lineWidth = 15; x.lineJoin = 'round'; x.stroke(rim); x.strokeStyle = INK; x.lineWidth = 4; x.stroke(rim); x.restore();
        ch.forEach((cid, i) => { const X0 = i ? 112 : 170, Y0 = i ? 420 : 262, X = lerp1(X0, 470 + i * 24, pull), Y = lerp1(Y0, 300 + i * 30, pull) - Math.sin(pull * Math.PI) * 40, s = lerp1(1.18, 0.62, pull); x.save(); x.translate(X, Y); x.rotate(pull * 0.35); x.translate(-X, -Y); magePot(x, cid, sk[i], X, Y, s, t, 1, n); x.restore();
          // el hilo llega, da vueltas en la muñeca y se tensa
          const hx = X + 26 * s, hy = Y - 62 * s, ten = seg(t, 1.7, 2.4), from = [560, 236]; A.gold(x, c => { for (let q = 0; q <= 26; q++) { const u = q / 26 * bind, sag = (1 - ten) * Math.sin(u * Math.PI) * 60 + Math.sin(u * 9 + t * 6) * 7 * (1 - ten); c[q ? 'lineTo' : 'moveTo'](lerp1(from[0], hx, u), lerp1(from[1], hy, u) + sag); } }, 4.4); if (bind >= 1) { A.gold(x, c => { for (let q = 0; q <= 16; q++) { const a = q / 16 * TAU * 2 * seg(t, 1.6, 2.2); c[q ? 'lineTo' : 'moveTo'](hx + Math.cos(a) * 9 * s, hy + Math.sin(a) * 4.4 * s + q * 0.4); } }, 2.6); A.glow(x, hx, hy, 30, '255,230,150', 0.55 + 0.3 * Math.sin(t * 9)); } });
      });
      fade(x, W, H, 1 - seg(t, 0, 0.5), '#0a060b'); fade(x, W, H, seg(t, 4.55, T1), '#fff6dc'); return;
    }
    const v = t - T1; amanecer(x, W, H, v, 0.83); w4title(x, W, H, seg(v, 2.3, 3.4), t, undefined, undefined, 0.3, 0.42); fade(x, W, H, 1 - seg(v, 0, 0.7), '#fff6dc');
  }
  // a todo color: Delos al amanecer, y ellos que caen (la misma escena sigue viva en la bienvenida)
  function amanecer(x, W, H, v, yk) {
    const ch = chars(), sk = skins(), t = v + 5; vista(x, 0, 0, W, H, v, 0); const k = Math.min(W, H);
    ch.forEach((cid, i) => { const f = seg(v, 0.5 + i * 0.22, 1.5 + i * 0.22), land = f >= 1, X = W * (0.36 + i * 0.13), Yg = H * yk, Y = lerp1(-H * 0.2, Yg, f * f), s = k / 420; if (f <= 0) return; x.save(); if (!land) { x.globalCompositeOperation = 'lighter'; const g = x.createLinearGradient(0, Y - H * 0.5, 0, Y); g.addColorStop(0, 'rgba(255,210,110,0)'); g.addColorStop(1, 'rgba(255,220,140,.7)'); x.fillStyle = g; x.fillRect(X - 3 * s, Y - H * 0.5, 6 * s, H * 0.5); x.globalCompositeOperation = 'source-over'; } const sq = land ? 1 - 0.12 * Math.exp(-(v - 1.5 - i * 0.22) * 7) : 1.06; x.translate(X, Y); x.scale(1, sq); x.translate(-X, -Y); try { ArtMage.figureOnly(x, cid, X, Y, s, t, i ? -1 : 1, sk[i] || 0, land ? 0.7 : 0); } catch (e) { /* nada */ } x.restore(); const d = v - 1.5 - i * 0.22; if (d > 0 && d < 0.8) { x.save(); x.globalAlpha = (1 - d / 0.8) * 0.7; x.fillStyle = '#fff2dc'; for (let q = 0; q < 12; q++) { const a = q / 12 * TAU; x.beginPath(); x.ellipse(X + Math.cos(a) * (20 + d * 120) * s, Yg + Math.sin(a) * (6 + d * 20) * s, (10 - d * 8) * s, (5 - d * 4) * s, 0, 0, TAU); x.fill(); } x.restore(); } });
    if (v > 1.7) { const xs = [0, 1].map(i => W * (0.36 + i * 0.13) + (i ? -1 : 1) * 24 * k / 420), y = H * yk - 62 * k / 420; A.gold(x, c => { for (let q = 0; q <= 20; q++) { const u = q / 20; c[q ? 'lineTo' : 'moveTo'](lerp1(xs[0], xs[1], u), y + Math.sin(u * Math.PI) * 16 * k / 420 + Math.sin(u * 12 + t * 5) * 1.6); } }, 3.4 * k / 420, seg(v, 1.7, 2.2)); }
  }
  // título del mundo: letras de oro y el hilo que se dibuja debajo
  function w4title(x, W, H, a, t, small = 'MUNDO 4', big = 'El Hilo del Destino', yk = 0.3, xk = 0.5) {
    if (a <= 0) return; const s = Math.min(W * 0.072, H * 0.13), y = H * yk, CX = W * xk; x.save(); x.globalAlpha = E.out(a); x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(CX, y); x.scale(1, 0.36); const g0 = x.createRadialGradient(0, 0, 0, 0, 0, W * 0.4); g0.addColorStop(0, 'rgba(60,30,70,.42)'); g0.addColorStop(0.6, 'rgba(60,30,70,.2)'); g0.addColorStop(1, 'rgba(60,30,70,0)'); x.fillStyle = g0; x.fillRect(-W * 0.4, -W * 0.4, W * 0.8, W * 0.8); x.restore();
    x.font = fontB(Math.max(12, s * 0.3), 900); x.fillStyle = '#ffe6b0'; x.fillText(small.split('').join('\u200a'), CX, y - s * 0.86); x.font = fontT(s); const w = x.measureText(big).width; x.lineWidth = Math.max(3, s * 0.1); x.lineJoin = 'round'; x.strokeStyle = 'rgba(60,28,12,.85)'; x.strokeText(big, CX, y); const g = x.createLinearGradient(0, y - s * 0.5, 0, y + s * 0.5); g.addColorStop(0, '#fffbe8'); g.addColorStop(0.5, '#ffd97a'); g.addColorStop(1, '#d8922a'); x.fillStyle = g; x.fillText(big, CX, y); x.restore();
    const u = E.inOut(cl(a * 1.2 - 0.1)); if (u > 0) A.gold(x, c => { for (let q = 0; q <= 40; q++) { const v = q / 40 * u; c[q ? 'lineTo' : 'moveTo'](CX - w * 0.56 + w * 1.12 * v, y + s * 0.78 + Math.sin(v * 9 + t * 1.6) * s * 0.06); } }, Math.max(2, s * 0.05), a);
  }

  /* ---------- Delos al amanecer (vista de lejos, en capas) ---------- */
  const column = (x, X, Y, h, r, broken) => { const g = x.createLinearGradient(X - r, 0, X + r, 0); g.addColorStop(0, '#fff2dc'); g.addColorStop(0.32, '#fffaf0'); g.addColorStop(0.66, '#dcc6ba'); g.addColorStop(1, '#8f7890'); x.fillStyle = '#e6d4c2'; x.fillRect(X - r * 1.4, Y - r * 0.4, r * 2.8, r * 0.7); x.fillStyle = g; x.beginPath(); x.moveTo(X - r, Y); x.lineTo(X - r * 0.8, Y - h); if (broken) { x.lineTo(X - r * 0.2, Y - h - r * 0.7); x.lineTo(X + r * 0.2, Y - h + r * 0.2); } x.lineTo(X + r * 0.8, Y - h + (broken ? r * 0.5 : 0)); x.lineTo(X + r, Y); x.fill(); x.strokeStyle = 'rgba(120,86,110,.35)'; x.lineWidth = Math.max(0.6, r * 0.08); for (let k = -2; k <= 2; k++) { x.beginPath(); x.moveTo(X + k * r * 0.36, Y); x.lineTo(X + k * r * 0.3, Y - h + 4); x.stroke(); } if (!broken) { x.fillStyle = g; x.beginPath(); x.moveTo(X - r * 0.8, Y - h); x.lineTo(X - r * 1.35, Y - h - r * 0.6); x.lineTo(X + r * 1.35, Y - h - r * 0.6); x.lineTo(X + r * 0.8, Y - h); x.fill(); x.fillStyle = '#fff6e8'; x.fillRect(X - r * 1.5, Y - h - r * 1.1, r * 3, r * 0.55); } };
  // león de Delos: sentado, de perfil, con la boca abierta
  const lion = (x, X, Y, s, d) => { x.save(); x.translate(X, Y); x.scale(s * d, s); const g = x.createLinearGradient(-30, -70, 30, 0); g.addColorStop(0, '#fff8ea'); g.addColorStop(0.55, '#ecd8c6'); g.addColorStop(1, '#a48a98'); x.fillStyle = g; x.strokeStyle = 'rgba(110,76,90,.55)'; x.lineWidth = 1.6; x.lineJoin = 'round'; x.fillStyle = '#e2cfbe'; x.fillRect(-44, -6, 92, 16); x.strokeRect(-44, -6, 92, 16); x.fillStyle = g; x.beginPath(); x.moveTo(-38, -6); x.quadraticCurveTo(-46, -34, -22, -46); x.quadraticCurveTo(2, -58, 10, -78); x.quadraticCurveTo(14, -98, 32, -96); x.quadraticCurveTo(46, -94, 47, -84); x.lineTo(41, -80); x.lineTo(46, -75); x.quadraticCurveTo(40, -70, 32, -70); x.quadraticCurveTo(28, -52, 30, -36); x.lineTo(34, -6); x.lineTo(20, -6); x.lineTo(16, -32); x.quadraticCurveTo(6, -24, 8, -6); x.lineTo(-4, -6); x.quadraticCurveTo(-8, -22, -18, -20); x.quadraticCurveTo(-24, -14, -20, -6); x.closePath(); x.fill(); x.stroke(); x.beginPath(); for (let k = 0; k < 5; k++) { x.moveTo(14 + k * 2, -84 + k * 5); x.quadraticCurveTo(8 + k * 2, -74 + k * 6, 14 + k * 3, -64 + k * 6); } x.moveTo(34, -88); x.lineTo(37, -88); x.stroke(); x.restore(); };
  A.MAKE.vFar = () => A.mk(1000, 560, 1.5, x => {
    const g = x.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, '#4a78c0'); g.addColorStop(0.4, '#9ab4dc'); g.addColorStop(0.72, '#f6c8b8'); g.addColorStop(1, '#ffe2b4'); x.fillStyle = g; x.fillRect(0, 0, 1000, 330); const R = A.rng(17);
    x.save(); for (let k = 0; k < 46; k++) { const X = R() * 1100 - 50, Y = 40 + R() * 220, w = 60 + R() * 170, al = 0.1 + R() * 0.22; const q = x.createLinearGradient(0, Y - 10, 0, Y + 10); q.addColorStop(0, `rgba(255,246,232,${al})`); q.addColorStop(1, `rgba(236,150,150,${al * 0.7})`); x.fillStyle = q; x.beginPath(); x.ellipse(X, Y, w, 5 + R() * 9, 0, 0, TAU); x.fill(); } x.restore();
    // islas lejanas
    for (const [X, w, h, c] of [[120, 190, 44, '#a890b8'], [820, 260, 62, '#9a84b4'], [560, 130, 26, '#b8a0c0']]) { x.fillStyle = c; x.beginPath(); x.moveTo(X - w, 332); x.quadraticCurveTo(X - w * 0.5, 330 - h * 0.5, X - w * 0.2, 330 - h); x.quadraticCurveTo(X, 330 - h * 0.7, X + w * 0.2, 330 - h * 0.86); x.quadraticCurveTo(X + w * 0.6, 330 - h * 0.2, X + w, 332); x.fill(); }
    const m = x.createLinearGradient(0, 328, 0, 560); m.addColorStop(0, '#f4c8a8'); m.addColorStop(0.1, '#8cc4cc'); m.addColorStop(0.42, '#2f9cb4'); m.addColorStop(1, '#15587e'); x.fillStyle = m; x.fillRect(0, 328, 1000, 232);
  });
  A.MAKE.vNear = () => A.mk(1000, 560, 1.5, x => { // terraza, templo y leones
    const R = A.rng(5); x.fillStyle = '#7c8a5a'; x.beginPath(); x.moveTo(560, 420); x.quadraticCurveTo(640, 330, 760, 322); x.quadraticCurveTo(900, 316, 1010, 330); x.lineTo(1010, 560); x.lineTo(500, 560); x.fill(); for (let k = 0; k < 260; k++) { const X = 600 + R() * 400, Y = 340 + R() * 120; x.strokeStyle = ['#a8b070', '#5e7048', '#c8c084'][(R() * 3) | 0]; x.lineWidth = 1.6; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + (R() - 0.5) * 8, Y - 5 - R() * 8); x.stroke(); }
    // templo
    for (let q = 0; q < 3; q++) { x.fillStyle = ['#d8c4b4', '#ead8c8', '#f8ecdc'][q]; x.fillRect(688 - q * -8, 356 - q * 8, 280 - q * 16, 9); } for (let k = 0; k < 7; k++) column(x, 718 + k * 37, 340, 108, 10.5, 0); x.fillStyle = '#f6e8d8'; x.fillRect(698, 212, 262, 16); x.fillStyle = '#d2bcae'; x.fillRect(698, 224, 262, 5); for (let k = 0; k < 14; k++) { x.fillStyle = k % 2 ? '#3a78a0' : '#c8553a'; x.fillRect(704 + k * 18, 215, 10, 8); } x.beginPath(); x.moveTo(690, 212); x.lineTo(829, 160); x.lineTo(968, 212); x.closePath(); const pg = x.createLinearGradient(690, 0, 968, 0); pg.addColorStop(0, '#fffaf0'); pg.addColorStop(1, '#b8a2ac'); x.fillStyle = pg; x.fill(); x.beginPath(); x.moveTo(722, 206); x.lineTo(829, 168); x.lineTo(936, 206); x.closePath(); x.fillStyle = '#3a6f94'; x.fill(); x.fillStyle = '#f0c860'; x.beginPath(); for (let q = 0; q < 16; q++) { const a = q / 16 * TAU, r = q % 2 ? 6 : 14; x.lineTo(829 + Math.cos(a) * r, 194 + Math.sin(a) * r * 0.8); } x.fill();
    // terraza de mármol en perspectiva, con greca
    const tg = x.createLinearGradient(0, 400, 0, 560); tg.addColorStop(0, '#fff2e0'); tg.addColorStop(1, '#c8aea8'); x.fillStyle = tg; x.beginPath(); x.moveTo(60, 416); x.lineTo(900, 416); x.lineTo(1080, 570); x.lineTo(-120, 570); x.closePath(); x.fill(); x.save(); x.clip(); x.strokeStyle = 'rgba(150,110,120,.4)'; x.lineWidth = 1.4; for (let k = 0; k <= 16; k++) { const u = k / 16; x.beginPath(); x.moveTo(60 + 840 * u, 416); x.lineTo(-120 + 1200 * u, 570); x.stroke(); } for (let k = 1; k < 7; k++) { const y = 416 + 154 * Math.pow(k / 7, 1.5); x.beginPath(); x.moveTo(-120, y); x.lineTo(1080, y); x.stroke(); } A.meander(x, 420, 15, 40, 930, '#f6ead6', '#256f8c');
    x.globalCompositeOperation = 'multiply'; for (const X of [170, 300, 430, 560]) { const q = x.createLinearGradient(X, 430, X + 220, 520); q.addColorStop(0, 'rgba(120,92,150,.5)'); q.addColorStop(1, 'rgba(120,92,150,0)'); x.fillStyle = q; x.beginPath(); x.moveTo(X - 20, 430); x.lineTo(X + 26, 426); x.lineTo(X + 250, 500); x.lineTo(X + 170, 520); x.fill(); } x.restore(); x.fillStyle = '#a88e94'; x.fillRect(58, 410, 846, 6); x.fillStyle = '#fffaf0'; x.fillRect(58, 406, 846, 5);
    for (const [X, s] of [[170, 0.78], [300, 0.78], [430, 0.78], [560, 0.78]]) lion(x, X, 404, s, 1); column(x, 70, 412, 190, 17, 0); column(x, 118, 412, 92, 17, 1);
  });
  A.MAKE.vBranch = () => A.mk(420, 260, 1.5, x => { const br = (X, Y, a0, L, n, sc) => { x.save(); x.translate(X, Y); x.rotate(a0); x.scale(sc, sc); x.strokeStyle = '#3a2c20'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(L * 0.5, -30, L, 10); x.stroke(); for (let k = 0; k < n; k++) { const u = 0.12 + k / n * 0.9, px = L * u, py = -60 * u * (1 - u) + 10 * u * u, d = k % 2 ? 1 : -1; x.save(); x.translate(px, py); x.rotate(d * (0.75 + (k * 0.37) % 0.5)); const g = x.createLinearGradient(0, 0, 60, 0); g.addColorStop(0, '#2f4030'); g.addColorStop(1, k % 3 ? '#7a8f62' : '#a8b684'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(30, -13, 64, 0); x.quadraticCurveTo(30, 11, 0, 0); x.fill(); if (k % 4 === 1) { x.fillStyle = '#3b2a44'; x.beginPath(); x.ellipse(12, 12, 8, 11, 0.3, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.arc(9, 8, 2.4, 0, TAU); x.fill(); } x.restore(); } x.restore(); }; br(-10, 250, -0.55, 330, 22, 1); br(-10, 190, -0.2, 220, 14, 0.9); });
  function vista(x, X, Y, W, H, t, flat) {
    const k = Math.max(W / 1000, H / 560) * 1.04, ox = X + W / 2, oy = Y + H / 2, pan = flat ? 0 : (1 - E.out(seg(t, 0, 6))) * 34; x.save(); x.beginPath(); x.rect(X, Y, W, H); x.clip();
    const lay = (c, par, dy = 0) => x.drawImage(c, ox - 500 * k + pan * par * k, oy - 280 * k + dy * k, 1000 * k, 560 * k); lay(S.vFar, 0.3);
    const px = (a, b) => [ox + (a - 500) * k + pan * 0.3 * k, oy + (b - 280) * k], [sx, sy] = px(250, 312 - Math.min(26, t * 4)); A.glow(x, sx, sy, 300 * k, '255,190,120', 0.34); A.glow(x, sx, sy, 70 * k, '255,240,200', 0.6); x.fillStyle = '#fffbe6'; x.beginPath(); x.arc(sx, sy, 20 * k, 0, TAU); x.fill();
    // brillo del sol en el agua y olitas
    x.save(); x.globalCompositeOperation = 'lighter'; for (let q = 0; q < 70; q++) { const u = Math.pow(rnd(q, 1), 1.4), [a, b] = px(250 + (rnd(q, 2) - 0.5) * (50 + u * 420), 334 + u * 90), tw = 0.5 + 0.5 * Math.sin(t * (2 + rnd(q, 3) * 3) + q); x.fillStyle = `rgba(255,236,190,${(0.16 + 0.5 * (1 - u)) * tw})`; x.fillRect(a, b, (8 + u * 26) * k, (1.2 + u * 1.6) * k); } for (let q = 0; q < 40; q++) { const [a, b] = px(rnd(q, 5) * 1000, 350 + rnd(q, 6) * 66), w = (10 + rnd(q, 7) * 26) * k; x.strokeStyle = `rgba(200,250,250,${0.1 + 0.12 * Math.sin(t * 1.5 + q)})`; x.lineWidth = 1.4 * k; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + w / 2, b - 3 * k, a + w, b); x.stroke(); } x.restore();
    lay(S.vNear, 1);
    // gaviotas, rayos del sol y la rama cerca de la cámara
    x.strokeStyle = 'rgba(70,60,90,.8)'; x.lineWidth = 2 * k; x.lineCap = 'round'; for (let q = 0; q < 5; q++) { const [a, b] = px(430 + q * 36 + t * 9, 120 + (q % 3) * 22 - t * 2), f = Math.sin(t * 6 + q) * 5 * k; x.beginPath(); x.moveTo(a - 10 * k, b - f); x.quadraticCurveTo(a - 4 * k, b - 4 * k, a, b); x.quadraticCurveTo(a + 4 * k, b - 4 * k, a + 10 * k, b - f); x.stroke(); }
    x.save(); x.globalCompositeOperation = 'lighter'; x.translate(sx, sy); for (let q = 0; q < 7; q++) { x.save(); x.rotate(-0.5 + q * 0.2 + Math.sin(t * 0.3 + q) * 0.02); const g = x.createLinearGradient(0, 0, 900 * k, 0); g.addColorStop(0, 'rgba(255,226,170,0)'); g.addColorStop(0.12, 'rgba(255,220,160,.1)'); g.addColorStop(1, 'rgba(255,226,170,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(900 * k, -36 * k); x.lineTo(900 * k, 36 * k); x.fill(); x.restore(); } x.restore();
    if (!flat) { const s = k * 0.9, sway = Math.sin(t * 0.9) * 0.02; x.save(); x.translate(X + pan * 2.2 * k, Y + H); x.rotate(sway); x.drawImage(S.vBranch, 0, -260 * s, 420 * s, 260 * s); x.restore(); x.save(); x.translate(X + W - pan * 2.2 * k, Y); x.rotate(Math.PI + sway); x.scale(0.9, 0.9); x.drawImage(S.vBranch, 0, -260 * s, 420 * s, 260 * s); x.restore(); }
    x.restore();
  }

  /* ---------- montaje ---------- */
  const CUTS = [[0, 7, s1], [7, 13, s2], [13, 21, s3], [21, 29, s4], [29, 36, s5], [36, 46, s6]];
  const lv = n => () => Music.setLevel(n);
  const CUES = [{ t: 0, fn: lv(1) }, { t: 6.6, fn: lv(0) }, { t: 13.4, fn: lv(1) }, { t: 19, fn: lv(2) }, { t: 28.6, fn: lv(1) }, { t: 35.6, fn: lv(0) }, { t: 38, fn: lv(1) }, { t: 40.6, fn: lv(3) }, { t: 1.4, sfx: 'drip' }, { t: 3.5, sfx: 'pluck' }, { t: 4.0, say: ['sumi', '¡Falta una gota!'] }, { t: 6.7, sfx: 'hush' }, { t: 7.9, sfx: 'harp', }, { t: 9.1, sfx: 'harp' }, { t: 10.3, sfx: 'harp' }, { t: 12.2, sfx: 'fallW' }, { t: 13.0, sfx: 'splashW' }, { t: 14.6, sfx: 'ink' }, { t: 15.2, say: ['sumi', 'No solo el papel guarda mundos…'] }, { t: 19.1, sfx: 'titan' }, { t: 22.5, sfx: 'stoneW' }, { t: 24.7, sfx: 'swingW' }, { t: 25.15, sfx: 'cutW' }, { t: 26.6, sfx: 'crack' }, { t: 27.8, sfx: 'crack' }, { t: 29.0, sfx: 'boom' }, { t: 31.4, sfx: 'harp' }, { t: 37.6, sfx: 'harp' }, { t: 38.5, sfx: 'tense' }, { t: 39.0, say: ['ariadna', '¡No suelten el hilo!'] }, { t: 41.0, sfx: 'dawnW' }, { t: 42.5, sfx: 'landW' }, { t: 43.3, sfx: 'harp' }];
  const run = (x, W, H, t) => { for (const [a, b, f] of CUTS) if (t < b) { f(x, W, H, t - a); return; } };
  Film.FILMS.gota = { dur: 46, music: 'gota', level: 1, cues: CUES, draw: (x, W, H, t) => run(x, W, H, t), jobs: () => ['ampGap', 'cBody', 'cArm', 'cHead', 'hop0', 'hop2', 'wall', 'scraped', 'inked', 'r1', 'r2', 'r3', 'ampBlur', 'shelf', 'vFar', 'vNear', 'vBranch'].map(k => () => S[k]), free: () => A.forget(['vFar', 'vNear', 'vBranch']) };
  // para quien ya había pasado el Mundo 3: antes, el pedacito final (el Borrón se agrieta, la tinta vuelve y el pergamino se cierra)
  const RE = 8.6, fin = () => Film.FILMS.final;
  Film.FILMS.conexion = { dur: RE + 46, music: 'wa', level: 2, jobs: Film.FILMS.gota.jobs, free: Film.FILMS.gota.free, cues: [{ t: 0.3, sfx: 'crack' }, { t: 2.4, sfx: 'boom' }, { t: 3.0, say: ['borron', '¡No! ¡No me borren a mí…!'] }, { t: 6.6, sfx: 'scroll' }, { t: RE - 0.4, fn: () => Music.setStyle('gota') }, ...CUES.map(q => Object.assign({}, q, { t: q.t + RE }))],
    draw(x, W, H, t, c) { if (t >= RE) return run(x, W, H, t - RE); if (t < 6.5) { fin().draw(x, W, H, t, c); recap(x, W, H, t); return; }
      const k = E.inOut(seg(t, 6.5, 7.9)), { scroll, landscape } = Film.lib; x.fillStyle = '#0d0a10'; x.fillRect(0, 0, W, H); scroll(W / 2, H / 2, W * 0.86, H * 0.62, 1 - k, (X, Y, w, h) => landscape(X, Y, w, h, t, 1)); recap(x, W, H, t); fade(x, W, H, seg(t, 8, RE)); } };
  function recap(x, W, H, t) { const a = Math.min(seg(t, 0.2, 0.8), 1 - seg(t, 7.4, 8)); if (a <= 0) return; x.save(); x.globalAlpha = a; x.font = fontB(Math.max(11, H * 0.024), 900); x.textAlign = 'left'; x.textBaseline = 'middle'; const m = Math.max(18, W * 0.03), y = H * 0.07 + Math.max(20, H * 0.045), s = 'ASÍ TERMINÓ EL MUNDO 3'; x.fillStyle = 'rgba(13,10,16,.6)'; x.fillRect(m - 10, y - H * 0.026, x.measureText(s).width + 20, H * 0.052); x.fillStyle = '#ffe6b0'; x.fillText(s, m, y); x.restore(); }
  /* ---------- «¡Nuevo mago!»: sale de la sombra, abre su poder y se queda ---------- */
  function nuevos(L) {
    const D = 4.2, cues = []; L.forEach((c, i) => cues.push({ t: i * D + 0.2, sfx: 'hush' }, { t: i * D + 1.15, sfx: i % 2 ? 'dawnW' : 'harp' }, { t: i * D + 1.2, sfx: 'landW' }, { t: i * D + 1.5, fn: () => { try { Voice.shout && Voice.shout(c, 'fuse'); } catch (e) { /* nada */ } } }));
    return { key: 'nuevos', dur: L.length * D + 0.3, music: 'gota', level: 3, bars: false, cues, jobs: () => L.map(c => () => { try { const q = document.createElement('canvas').getContext('2d'); ArtMage.figureOnly(q, c, 0, 0, 1, 0, 1, 0); } catch (e) { /* nada */ } }), draw(x, W, H, t) {
      const i = Math.min(L.length - 1, Math.floor(t / D)), u = t - i * D, c = L[i], C = CHARS[c], [e1, e2] = C.hands.map(e => ELEMENTS[e]), k = Math.min(W / 640, H / 360), X = W * (W > H ? 0.36 : 0.5), Y = H * 0.86, on = E.out(seg(u, 1.1, 1.6)), s = 2.7 * k * (0.94 + 0.06 * E.back(seg(u, 1.1, 1.7)));
      const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, '#0c0818'); g.addColorStop(1, '#05030a'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.save(); x.globalCompositeOperation = 'lighter'; x.translate(X, Y - 60 * s); for (let q = 0; q < 16; q++) { x.save(); x.rotate(q / 16 * TAU + t * 0.12); const Ec = q % 2 ? e1 : e2; x.fillStyle = `rgba(${Ec.light.join(',')},${0.07 + on * 0.13})`; x.beginPath(); x.moveTo(0, 0); x.lineTo(W, -W * 0.06); x.lineTo(W, W * 0.06); x.fill(); x.restore(); } x.restore();
      for (const [Ec, d] of [[e1, -1], [e2, 1]]) A.glow(x, X + d * 60 * s, Y - 50 * s, 120 * s, Ec.light.join(','), 0.35 + on * 0.4); if (on > 0) { if (c === 'tenaro') ArtM4.put(x, 'temploG', X, Y + 6 * k, 1.5 * k * on, on * 0.9); if (c === 'icaria') ArtM4.put(x, 'solG', X, Y - 66 * s, 1.25 * k * on, on); }
      x.save(); x.strokeStyle = `rgba(255,226,150,${0.3 + on * 0.4})`; x.lineWidth = 2 * k; for (const r of [60, 50]) { x.beginPath(); x.ellipse(X, Y, r * s * 0.9, r * s * 0.26, 0, 0, TAU); x.stroke(); } x.restore();
      magePot(x, c, 0, X, Y, s, t, 1, 1 - on); if (u > 0.5 && on < 1) for (const d of [-1, 1]) { const b = seg(u, 0.5, 0.7); A.glow(x, X + (d * 4.2 + 3) * s, Y - 71 * s, 9 * s * b, '255,240,200', 0.9); x.fillStyle = '#fff'; x.beginPath(); x.ellipse(X + (d * 4.2 + 3) * s, Y - 71 * s, 2.6 * s, 1.6 * s * b, 0, 0, TAU); x.fill(); }
      const f = u > 1.1 ? Math.exp(-(u - 1.1) * 5) : 0; fade(x, W, H, f * 0.85, '#fff6dc'); // destello
      const tx = W > H ? W * 0.72 : W * 0.5, ty = W > H ? H * 0.42 : H * 0.16, a = E.out(seg(u, 1.3, 1.8)); if (a > 0) { x.save(); x.globalAlpha = a; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = fontB(17 * k, 900); x.fillStyle = '#ffe6b0'; x.fillText('¡NUEVO MAGO!', tx + (1 - a) * 40, ty - 48 * k); x.font = fontT(62 * k); x.lineWidth = 6 * k; x.lineJoin = 'round'; x.strokeStyle = 'rgba(30,14,10,.9)'; x.strokeText(C.name, tx + (1 - a) * 40, ty); x.fillStyle = '#ffd97a'; x.fillText(C.name, tx + (1 - a) * 40, ty); x.font = fontB(16 * k, 700); x.fillStyle = '#f4e6c8'; x.fillText(C.title, tx, ty + 42 * k); C.hands.forEach((e, q) => { const X2 = tx + (q ? 1 : -1) * 44 * k, Y2 = ty + 82 * k; A.glow(x, X2, Y2, 34 * k, ELEMENTS[e].light.join(','), 0.8); HUD.icon(x, e, X2, Y2, 13 * k, '#ffffff'); x.font = fontB(12.5 * k, 800); x.fillStyle = ELEMENTS[e].c0; x.fillText(ELEMENTS[e].name, X2, Y2 + 28 * k); }); x.restore(); }
      fade(x, W, H, 1 - seg(u, 0, 0.35)); fade(x, W, H, seg(u, D - 0.25, D)); } };
  }
  // la bienvenida: la última imagen de la transición se queda viva detrás de los botones
  let bg = 0;
  function welcome(cv) { cancelAnimationFrame(bg); const x = cv.getContext('2d'), t0 = performance.now(); let last = 0; const loop = now => { if (!cv.isConnected || cv.closest('.screen').hidden) { A.forget(); return; } bg = requestAnimationFrame(loop); if (now - last < 30) return; last = now; const d = Math.min(1.5, devicePixelRatio || 1), W = innerWidth, H = innerHeight; if (cv.width !== Math.round(W * d) || cv.height !== Math.round(H * d)) { cv.width = Math.round(W * d); cv.height = Math.round(H * d); } x.setTransform(d, 0, 0, d, 0, 0); const v = (now - t0) / 1000; amanecer(x, W, H, v + 5, H < 520 ? 0.8 : 0.76); w4title(x, W, H, seg(v, 0.2, 1.2), v, 'EL HILO DEL DESTINO', 'Bienvenidos al Mundo 4', 0.22, 0.5); }; bg = requestAnimationFrame(loop); }
  return { nuevos, welcome, amanecer, view, fade, vista, w4title, column, lion, magePot, chars, skins, CUTS };
})();
