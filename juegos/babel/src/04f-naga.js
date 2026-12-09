/* =========================================================================
   LA NAGA DE SIETE CABEZAS — arte. Serpiente sagrada de Angkor, enroscada al
   fondo de la sala: escamas de jade, vientre crema, bandas de oro y musgo de
   siglos. Siete cabezas de cobra con capucha abierta, de frente (forman el
   abanico de las balaustradas jemer); la del medio lleva corona.
   Piezas: cuerpo enroscado, segmento de cuello (se repite a lo largo de una
   curva), cabezas (quieta, boca abierta, muerta) y su destello blanco.
   ========================================================================= */
const Naga = (() => {
  const R = Pal.R;
  R.nagaS = Col.ramp('#3f8f6a', 7, { lo: 0.06, hi: 0.8, shift: 12 });
  R.nagaB = Col.ramp('#d8c890', 5, { lo: 0.3, hi: 0.94 });
  const C = (n, i) => Pal.c(n, i);
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; };
  const PAL = () => Pal.set('nagaS', 'nagaB', 'gold', 'moss', 'ink').concat([[255, 207, 64], [255, 90, 60], [255, 255, 255], [120, 20, 30], [40, 8, 14]]);
  let S = null;
  /* cabeza de cobra de frente, con capucha. f: 'idle' | 'open' | 'dead' */
  function head(king, f, rage) {
    return Pix.bake(40, 36, g => {
      g.translate(20, 30); const dead = f === 'dead', hy = dead ? 4 : 0;
      // capucha
      const hr = dead ? 10 : 16, vr = dead ? 9 : 14;
      g.fillStyle = lin(g, -hr, 0, hr, 0, [C('nagaS', 2), C('nagaS', dead ? 2 : 4), C('nagaS', 1)]); g.beginPath(); g.ellipse(0, -14 + hy, hr, vr, 0, 0, TAU); g.fill();
      g.strokeStyle = C('nagaS', 0); g.lineWidth = 1; g.stroke();
      // escamas de la capucha (arquitos) y ojos falsos de oro
      for (let y = -24; y < -4; y += 4) for (let x = -hr + 3; x < hr - 2; x += 5) { if (((x + 20) / 5 + (y + 24) / 4) % 2 < 1) continue; g.strokeStyle = C('nagaS', dead ? 1 : 2); g.beginPath(); g.arc(x, y + hy, 2, 0.2, PI - 0.2); g.stroke(); }
      if (!dead) for (const s of [-1, 1]) { g.fillStyle = C('gold', 4); g.beginPath(); g.ellipse(s * 9, -16, 3, 2.4, 0, 0, TAU); g.fill(); g.fillStyle = C('ink', 1); g.fillRect(s * 9 - 1, -17, 2, 2); }
      // vientre del cuello (franja crema con chevrones)
      g.fillStyle = C('nagaB', dead ? 1 : 3); g.beginPath(); g.moveTo(-5, -10 + hy); g.lineTo(5, -10 + hy); g.lineTo(4, 4); g.lineTo(-4, 4); g.closePath(); g.fill();
      for (let y = -8; y < 4; y += 3) { g.fillStyle = C('nagaB', 1); g.fillRect(-4, y + hy * 0.5, 8, 1); }
      // la cabeza
      const by = -24 + hy;
      g.fillStyle = lin(g, 0, by - 7, 0, by + 8, [C('nagaS', dead ? 2 : 5), C('nagaS', 3)]); g.beginPath(); g.ellipse(0, by, 7, 8, 0, 0, TAU); g.fill(); g.strokeStyle = C('nagaS', 0); g.stroke();
      g.fillStyle = C('nagaS', 6); g.fillRect(-3, by - 6, 4, 2);
      if (dead) { g.fillStyle = C('ink', 1); g.fillRect(-4, by - 1, 3, 1); g.fillRect(1, by - 1, 3, 1); }
      else { const eye = rage ? '#ff5a3c' : '#ffcf40'; g.fillStyle = eye; g.fillRect(-5, by - 2, 3, 3); g.fillRect(2, by - 2, 3, 3); g.fillStyle = C('ink', 0); g.fillRect(-4, by - 2, 1, 3); g.fillRect(3, by - 2, 1, 3); g.fillStyle = '#ffffff'; g.fillRect(-5, by - 2, 1, 1); g.fillRect(2, by - 2, 1, 1); }
      g.fillStyle = C('ink', 1); g.fillRect(-2, by + 4, 1, 1); g.fillRect(1, by + 4, 1, 1);
      if (f === 'open') { g.fillStyle = 'rgb(120,20,30)'; g.beginPath(); g.ellipse(0, by + 9, 5, 4, 0, 0, TAU); g.fill(); g.fillStyle = 'rgb(40,8,14)'; g.beginPath(); g.ellipse(0, by + 10, 3, 2.4, 0, 0, TAU); g.fill();
        g.fillStyle = '#ffffff'; g.fillRect(-4, by + 6, 1, 4); g.fillRect(3, by + 6, 1, 4); g.fillStyle = 'rgb(255,90,60)'; g.fillRect(0, by + 11, 1, 4); g.fillRect(-1, by + 15, 1, 1); g.fillRect(1, by + 15, 1, 1); }
      // corona de la cabeza del medio
      if (king) { g.fillStyle = C('gold', dead ? 2 : 4); g.fillRect(-6, by - 9, 12, 3); for (const x of [-5, -1, 3]) { g.beginPath(); g.moveTo(x, by - 9); g.lineTo(x + 1, by - 14); g.lineTo(x + 2, by - 9); g.fill(); } g.fillStyle = C('gold', 6); g.fillRect(-5, by - 9, 10, 1); g.fillStyle = '#ff5a3c'; g.fillRect(-1, by - 8, 2, 1); }
      // musgo viejo en la capucha
      if (!dead) { g.fillStyle = C('moss', 3); g.fillRect(-hr + 2, -8, 3, 2); g.fillRect(hr - 5, -6, 2, 2); }
    }, { pal: PAL(), dither: 0.15, outline: true, rim: 0.35 });
  }
  /* un trozo de cuello: escamas por fuera, franja de vientre por delante */
  function seg(k) {
    return Pix.bake(18, 16, g => {
      g.translate(9, 8); g.fillStyle = lin(g, -8, 0, 8, 0, [C('nagaS', 2), C('nagaS', 4), C('nagaS', 2)]); g.beginPath(); g.ellipse(0, 0, 8, 7, 0, 0, TAU); g.fill();
      g.fillStyle = C('nagaB', 3); g.fillRect(-3, -6, 6, 13); g.fillStyle = C('nagaB', 1); g.fillRect(-3, -1, 6, 1);
      for (const [x, y] of [[-6, -3], [5, -2], [-6, 2], [5, 3]]) { g.strokeStyle = C('nagaS', 1); g.beginPath(); g.arc(x, y, 1.6, 0.2, PI - 0.2); g.stroke(); }
      if (k) { g.fillStyle = C('gold', 4); g.fillRect(-8, -1, 16, 2); }
    }, { pal: PAL(), dither: 0, outline: true, rim: 0.3 });
  }
  /* el cuerpo enroscado al fondo (anillos de escamas, bandas de oro, musgo y raíces) */
  function body() {
    return Pix.bake(300, 120, g => {
      g.translate(150, 112); const q = mulberry(41);
      const coil = (cx, cy, rx, ry, w, a0, a1) => {
        const pts = []; for (let a = a0; a <= a1 + 1e-6; a += 0.06) pts.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
        const path = () => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); };
        g.lineCap = 'round'; g.lineJoin = 'round';
        path(); g.strokeStyle = C('nagaS', 0); g.lineWidth = w + 2; g.stroke();
        path(); g.strokeStyle = C('nagaS', 2); g.lineWidth = w; g.stroke();
        path(); g.strokeStyle = C('nagaS', 4); g.lineWidth = w * 0.55; g.stroke();
        g.save(); g.translate(0, -w * 0.22); path(); g.strokeStyle = C('nagaS', 5); g.lineWidth = w * 0.18; g.stroke(); g.restore();
        // escamas y bandas
        pts.forEach((p, i) => { if (i % 3) return; for (const o of [-w * 0.28, 0, w * 0.28]) { g.strokeStyle = C('nagaS', 2); g.lineWidth = 1; g.beginPath(); g.arc(p[0], p[1] + o, 2, 0.2, PI - 0.2); g.stroke(); }
          if (i % 18 === 0) { g.fillStyle = C('gold', 4); g.fillRect(Math.round(p[0]) - 1, Math.round(p[1] - w / 2), 3, w); g.fillStyle = C('gold', 6); g.fillRect(Math.round(p[0]) - 1, Math.round(p[1] - w / 2), 1, w); } });
        // vientre crema por abajo
        g.save(); g.translate(0, w * 0.34); path(); g.strokeStyle = C('nagaB', 2); g.lineWidth = w * 0.2; g.stroke(); g.restore();
      };
      // de atrás hacia adelante
      coil(-70, -60, 62, 26, 24, PI * 1.0, PI * 2.0);
      coil(70, -58, 64, 26, 24, PI * 1.0, PI * 2.0);
      coil(0, -40, 110, 30, 28, PI * 0.95, PI * 2.05);
      coil(-40, -22, 90, 22, 30, 0, PI);
      coil(50, -18, 88, 20, 30, 0, PI * 0.95);
      // la cola que asoma y se enrosca
      coil(118, -30, 20, 14, 14, -PI * 0.5, PI * 0.9);
      // musgo y raíces de siglos
      for (let i = 0; i < 26; i++) { const x = (q() - 0.5) * 240, y = -20 - q() * 60; g.fillStyle = C('moss', 2 + Math.floor(q() * 3)); g.beginPath(); g.ellipse(x, y, 3 + q() * 5, 1.6 + q() * 1.4, 0, 0, TAU); g.fill(); }
      g.strokeStyle = C('ink', 1); g.lineWidth = 1.4; for (let i = 0; i < 4; i++) { let x = -110 + i * 70, y = -8; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (q() - 0.3) * 8; y -= 6 + q() * 4; g.lineTo(x, y); } g.stroke(); }
      // donde nacen los siete cuellos (base dorada)
      g.fillStyle = C('gold', 3); g.beginPath(); g.ellipse(0, -78, 46, 9, 0, 0, TAU); g.fill(); g.fillStyle = C('gold', 5); g.beginPath(); g.ellipse(0, -80, 40, 6, 0, 0, TAU); g.fill();
      g.fillStyle = C('nagaS', 3); g.beginPath(); g.ellipse(0, -82, 34, 6, 0, 0, TAU); g.fill();
    }, { pal: PAL(), dither: 0.25, outline: true, rim: 0.3 });
  }
  function init() {
    if (S) return S;
    const H = {}; for (const king of [0, 1]) for (const rage of [0, 1]) for (const f of ['idle', 'open', 'dead']) { const c = head(!!king, f, !!rage); H[king + f + rage] = { c, w: Pix.tint(c, '#ffffff') }; }
    S = { head: (king, f, rage) => H[(king ? 1 : 0) + f + (rage ? 1 : 0)], seg: [seg(0), seg(1)], body: body() };
    S.bodyW = Pix.tint(S.body, '#ffffff');
    return S;
  }
  return { init, HOX: 20, HOY: 30, BOX: 150, BOY: 112 };
})();
