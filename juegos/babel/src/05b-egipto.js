/* =========================================================================
   SALA DE EGIPTO (piso 2) — sala hipóstila de un templo del Imperio Nuevo
   (Karnak, Abu Simbel): muro de arenisca con relieves pintados (registros de
   jeroglíficos, cartuchos reales), cornisa de garganta con franjas azules,
   verdes y rojas, disco solar alado sobre cada puerta (portadas en forma de
   pilono), columnas papiriformes en las esquinas, esfinges guardianas,
   losas de arenisca con arena que entra con el viento, la vía de caliza con
   borde de fayenza turquesa y estanques sagrados de lotos azules.
   Mismas medidas que Babilonia (RW, RH, WALL, FRONT): todo lo demás encaja.
   ========================================================================= */
const Egipto = (() => {
  const RW = 672, RH = 416, CAP = 18, WALL = 118, FRONT = 398, SIDE = 22;
  const C = (n, i) => Pal.c(n, i);
  Object.assign(Pal.R, {
    papyrus: Col.ramp('#5a9a46', 5, { lo: 0.12, hi: 0.72, shift: 12 }),
    lotus: Col.ramp('#5f7fe0', 4, { lo: 0.3, hi: 0.86 }),
  });
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; };

  /* ---------- jeroglíficos (pictogramas chiquitos pintados) ---------- */
  function glyph(g, k, x, y, col) {
    g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 1;
    switch (k % 9) {
      case 0: g.beginPath(); g.ellipse(x + 2, y + 1.5, 1.6, 1.6, 0, 0, TAU); g.stroke(); g.fillRect(x + 2, y + 3, 1, 4); g.fillRect(x, y + 4, 5, 1); break; // ankh
      case 1: g.fillRect(x, y + 2, 6, 1); g.beginPath(); g.ellipse(x + 3, y + 2, 2.4, 1.4, 0, 0, TAU); g.stroke(); g.fillRect(x + 3, y + 2, 1, 1); g.fillRect(x + 1, y + 4, 1, 2); break; // ojo
      case 2: g.beginPath(); g.moveTo(x, y + 6); g.lineTo(x + 2, y + 1); g.lineTo(x + 5, y); g.lineTo(x + 4, y + 3); g.lineTo(x + 6, y + 6); g.fill(); break; // ave
      case 3: for (let i = 0; i < 3; i++) { g.fillRect(x + i * 2, y + (i % 2), 1, 1); g.fillRect(x + i * 2 + 1, y + 1 - (i % 2), 1, 1); } break; // agua
      case 4: g.beginPath(); g.arc(x + 3, y + 3, 2.2, 0, TAU); g.fill(); break; // sol
      case 5: g.fillRect(x + 1, y, 1, 7); g.fillRect(x + 2, y + 1, 2, 1); g.fillRect(x + 3, y + 2, 1, 1); break; // junco
      case 6: g.fillRect(x, y + 5, 6, 2); g.fillRect(x + 1, y + 3, 4, 2); break; // pan
      case 7: g.beginPath(); g.moveTo(x, y + 6); g.quadraticCurveTo(x + 3, y - 1, x + 6, y + 6); g.stroke(); break; // cuerda
      default: g.fillRect(x + 2, y, 2, 7); g.fillRect(x, y + 2, 6, 1); // djed
    }
  }
  function cartouche(g, x, y, h, q) {
    g.fillStyle = C('gold', 5); g.beginPath(); g.roundRect(x - 5, y, 10, h, 5); g.fill(); g.strokeStyle = C('ochre', 1); g.lineWidth = 1; g.stroke();
    g.fillStyle = C('ochre', 2); g.fillRect(x - 5, y + h, 10, 2);
    for (let i = 0; i < Math.floor((h - 4) / 8); i++) glyph(g, Math.floor(q() * 9), x - 3, y + 3 + i * 8, i % 2 ? C('faience', 2) : C('ochre', 1));
  }

  /* ---------- piezas horneadas ---------- */
  // columna papiriforme: fuste con bandas pintadas y capitel de papiro abierto
  function columnSprite(seed) {
    return Pix.bake(48, 124, g => {
      const q = mulberry(seed); g.translate(24, 122);
      g.fillStyle = lin(g, -12, 0, 12, 0, [C('sand', 2), C('sand', 5), C('sand', 4), C('sand', 2)]); g.beginPath(); g.moveTo(-12, 0); g.lineTo(-10, -92); g.lineTo(10, -92); g.lineTo(12, 0); g.closePath(); g.fill();
      g.fillStyle = C('sand', 1); g.fillRect(-14, -3, 28, 3); g.fillStyle = C('sand', 3); g.fillRect(-14, -4, 28, 1);
      for (const y of [-16, -60, -84]) { g.fillStyle = C('faience', 2); g.fillRect(-11, y, 22, 3); g.fillStyle = C('ochre', 2); g.fillRect(-11, y + 3, 22, 2); g.fillStyle = C('gold', 4); g.fillRect(-11, y - 1, 22, 1); }
      for (let i = 0; i < 4; i++) glyph(g, Math.floor(q() * 9), -4, -54 + i * 9, C('ochre', 1));
      // capitel de papiro: campana abierta con hojas pintadas
      g.beginPath(); g.moveTo(-10, -92); g.quadraticCurveTo(-22, -104, -20, -114); g.lineTo(20, -114); g.quadraticCurveTo(22, -104, 10, -92); g.closePath();
      g.fillStyle = lin(g, 0, -114, 0, -92, [C('papyrus', 3), C('papyrus', 2), C('sand', 3)]); g.fill();
      for (let i = -3; i <= 3; i++) { g.strokeStyle = i % 2 ? C('faience', 3) : C('ochre', 2); g.lineWidth = 1.4; g.beginPath(); g.moveTo(i * 2.4, -93); g.quadraticCurveTo(i * 5.6, -104, i * 5.8, -113); g.stroke(); }
      g.fillStyle = C('sand', 4); g.fillRect(-15, -120, 30, 6); g.fillStyle = C('sand', 6); g.fillRect(-15, -120, 30, 1);
    }, { pal: Pal.set('sand', 'faience', 'ochre', 'gold', 'papyrus'), dither: 0.25, outline: true, rim: 0.28 });
  }
  // esfinge echada con nemes a rayas
  function sphinxSprite() {
    return Pix.bake(70, 60, g => {
      g.translate(6, 56);
      g.fillStyle = C('sand', 1); g.fillRect(0, -8, 62, 8); g.fillStyle = C('sand', 3); g.fillRect(0, -9, 62, 2); g.fillStyle = C('faience', 2); g.fillRect(2, -5, 58, 1);
      g.fillStyle = lin(g, 0, -30, 0, -8, [C('sand', 5), C('sand', 3)]); g.beginPath(); g.moveTo(4, -9); g.quadraticCurveTo(4, -26, 18, -26); g.lineTo(40, -24); g.quadraticCurveTo(46, -18, 46, -9); g.closePath(); g.fill();
      g.fillRect(40, -12, 20, 4); g.fillStyle = C('sand', 2); g.fillRect(44, -9, 16, 1); // patas delanteras
      // cabeza con nemes
      g.fillStyle = lin(g, 0, -46, 0, -22, [C('gold', 5), C('gold', 3)]); g.beginPath(); g.moveTo(34, -24); g.lineTo(36, -40); g.quadraticCurveTo(44, -48, 52, -40); g.lineTo(54, -24); g.closePath(); g.fill();
      g.fillStyle = C('faience', 2); for (let y = -38; y < -24; y += 3) g.fillRect(35, y, 19, 1);
      g.fillStyle = C('sand', 4); g.fillRect(41, -38, 9, 12); g.fillStyle = C('ochre', 1); g.fillRect(47, -34, 2, 1); g.fillStyle = C('ink', 1); g.fillRect(44, -24, 3, 4); // cara y barba
      g.fillStyle = C('gold', 6); g.fillRect(45, -44, 2, 3); // uraeus
    }, { pal: Pal.set('sand', 'gold', 'faience', 'ochre', 'ink'), dither: 0.25, outline: true, rim: 0.3 });
  }
  // brasero de ofrendas: pie alto de bronce con cuenco
  function brazierSprite() {
    return Pix.bake(24, 40, g => {
      g.translate(12, 38);
      g.fillStyle = C('bronze', 1); g.fillRect(-6, -2, 12, 2); g.fillStyle = lin(g, -2, 0, 2, 0, [C('bronze', 1), C('gold', 4), C('bronze', 2)]); g.fillRect(-2, -24, 4, 22);
      g.fillStyle = lin(g, -10, 0, 10, 0, [C('bronze', 1), C('gold', 5), C('bronze', 2), C('bronze', 1)]); g.beginPath(); g.moveTo(-10, -30); g.lineTo(10, -30); g.quadraticCurveTo(8, -22, 0, -22); g.quadraticCurveTo(-8, -22, -10, -30); g.closePath(); g.fill();
      g.fillStyle = C('faience', 3); g.fillRect(-9, -29, 18, 1); g.fillStyle = C('ochre', 0); g.fillRect(-8, -31, 16, 2);
    }, { pal: Pal.set('bronze', 'gold', 'faience', 'ochre'), dither: 0.2, outline: true, rim: 0.3 });
  }
  // vasija canópica / ánfora junto a los muros
  function jarSprite(k) {
    return Pix.bake(14, 22, g => {
      g.translate(7, 21);
      g.fillStyle = lin(g, -6, 0, 6, 0, k ? [C('ochre', 2), C('ochre', 4), C('ochre', 1)] : [C('sand', 2), C('sand', 5), C('sand', 2)]); g.beginPath(); g.moveTo(-3, 0); g.quadraticCurveTo(-7, -9, -4, -16); g.lineTo(4, -16); g.quadraticCurveTo(7, -9, 3, 0); g.closePath(); g.fill();
      g.fillStyle = k ? C('ink', 2) : C('gold', 4); g.beginPath(); g.ellipse(0, -17, 3.6, 3, 0, 0, TAU); g.fill(); g.fillStyle = C('faience', 3); g.fillRect(-5, -10, 10, 1);
    }, { pal: Pal.set('sand', 'ochre', 'gold', 'faience', 'ink'), dither: 0.2, outline: true, rim: 0.3 });
  }
  // matas de papiro junto al agua
  function papyrusSprite(seed) {
    return Pix.bake(44, 54, g => {
      const q = mulberry(seed); g.translate(22, 52);
      for (let i = 0; i < 8; i++) { const x = (q() - 0.5) * 16, h = 28 + q() * 18, lean = (q() - 0.5) * 14, tx = x + lean, ty = -h;
        g.strokeStyle = C('papyrus', 1 + (i % 2)); g.lineWidth = 1.6; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + lean * 0.3, -h * 0.6, tx, ty); g.stroke();
        // umbela: abanico de filamentos verdes con puntas claras
        for (let k = -3; k <= 3; k++) { const a = -PI / 2 + k * 0.32 + lean * 0.02; g.strokeStyle = C('papyrus', 2 + (k & 1)); g.lineWidth = 1; g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx + Math.cos(a) * 7, ty + Math.sin(a) * 6); g.stroke(); g.fillStyle = C('papyrus', 4); g.fillRect(Math.round(tx + Math.cos(a) * 7), Math.round(ty + Math.sin(a) * 6), 1, 1); } }
      g.fillStyle = C('papyrus', 0); g.beginPath(); g.ellipse(0, -1, 10, 3, 0, 0, TAU); g.fill();
    }, { pal: Pal.set('papyrus'), dither: 0.15, outline: true, rim: 0.3 });
  }
  /* ---------- el fondo ---------- */
  function paint(g, spec) {
    const q = mulberry(spec.seed * 7 + 3), rr = (a, b) => a + (b - a) * q(), ri = (a, b) => Math.floor(rr(a, b + 1));
    g.fillStyle = Col.str(Pal.R.void[0]); g.fillRect(0, 0, RW, RH);
    // muro de arenisca: hiladas de sillares
    for (let y = CAP, row = 0; y < WALL; y += 12, row++) for (let x = -(row % 2) * 22; x < RW; x += 44) {
      g.fillStyle = C('sand', q() < 0.15 ? 2 : q() < 0.8 ? 3 : 4); g.fillRect(x + 1, y + 1, 43, 11); g.fillStyle = C('sand', 5); g.fillRect(x + 1, y + 1, 43, 1); g.fillStyle = C('sand', 1); g.fillRect(x, y + 11, 44, 1); }
    // registros de jeroglíficos y cartuchos entre las puertas
    const free = x => !spec.doors.some(d => Math.abs(x - d.x) < d.w + 22);
    for (const y0 of [58, 84]) { g.fillStyle = C('ochre', 2); g.fillRect(SIDE, y0 - 2, RW - SIDE * 2, 1);
      for (let x = SIDE + 6; x < RW - SIDE - 8; x += 9) if (free(x)) glyph(g, ri(0, 8), x, y0 + 2, q() < 0.25 ? C('faience', 2) : C('ochre', 1)); }
    for (let x = 70; x < RW - 60; x += 116) if (free(x)) cartouche(g, x, 54, 50, q);
    // zócalo con banda de lotos
    g.fillStyle = C('sand', 2); g.fillRect(0, WALL - 14, RW, 14); g.fillStyle = C('faience', 2); g.fillRect(0, WALL - 14, RW, 2);
    for (let x = 4; x < RW; x += 12) { g.fillStyle = C('lotus', 2); g.beginPath(); g.moveTo(x, WALL - 3); g.lineTo(x + 3, WALL - 10); g.lineTo(x + 6, WALL - 3); g.fill(); g.fillStyle = C('papyrus', 2); g.fillRect(x + 7, WALL - 6, 3, 3); }
    // cornisa de garganta: franjas pintadas y bocel
    g.fillStyle = C('sand', 2); g.fillRect(0, CAP - 2, RW, 18);
    for (let x = 0; x < RW; x += 6) { g.fillStyle = [C('faience', 2), C('sand', 5), C('papyrus', 2), C('sand', 5), C('ochre', 2), C('sand', 5)][(x / 6) % 6]; g.fillRect(x, CAP, 4, 12); }
    g.fillStyle = C('gold', 4); g.fillRect(0, CAP + 12, RW, 2); for (let x = 0; x < RW; x += 4) { g.fillStyle = C('ochre', 1); g.fillRect(x, CAP + 14, 2, 2); }
    // puertas en forma de pilono, con disco solar alado encima
    for (const D of spec.doors) {
      const aw = D.w, top = 34 + (54 - aw) * 0.9;
      g.fillStyle = C('sand', 1); g.fillRect(D.x - aw - 10, top - 10, aw * 2 + 20, WALL - top + 10);
      g.fillStyle = lin(g, 0, top - 10, 0, WALL, [C('sand', 4), C('sand', 3)]); g.fillRect(D.x - aw - 8, top - 8, aw * 2 + 16, WALL - top + 8);
      for (let i = 0; i < 3; i++) { g.fillStyle = i % 2 ? C('faience', 2) : C('ochre', 2); g.fillRect(D.x - aw - 8 + i * 2, top - 8, 1, WALL - top + 8); g.fillRect(D.x + aw + 7 - i * 2, top - 8, 1, WALL - top + 8); }
      g.fillStyle = '#0c0a14'; g.fillRect(D.x - aw, top, aw * 2, WALL - top);
      for (let i = 0; i < 5; i++) { const y = WALL - 4 - i * 6, w = aw - 4 - i * 5; g.fillStyle = Col.str(Col.mix(Pal.R.sand[1], [12, 10, 20], 0.4 + i * 0.12)); g.fillRect(D.x - w, y, w * 2, 3); }
      // disco solar alado (Behedety)
      const sy = top - 16; g.fillStyle = C('gold', 5); g.beginPath(); g.arc(D.x, sy, 5, 0, TAU); g.fill(); g.fillStyle = C('ochre', 3); g.beginPath(); g.arc(D.x, sy, 3, 0, TAU); g.fill();
      for (const s of [-1, 1]) for (let f = 0; f < 4; f++) { g.fillStyle = [C('faience', 3), C('gold', 4), C('faience', 2), C('lotus', 2)][f]; g.fillRect(s < 0 ? D.x - 8 - (26 - f * 4) : D.x + 8, sy - 3 + f * 2, 26 - f * 4, 2); }
      for (const s of [-1, 1]) { g.fillStyle = C('gold', 6); g.fillRect(D.x + s * 6 - 1, sy - 7, 2, 4); }
    }
    // suelo: losas grandes de arenisca, cada una con su bisel (luz arriba a la izquierda, sombra abajo a la derecha)
    for (let y = WALL, row = 0; y < FRONT; y += 22, row++) for (let x = SIDE - (row % 2) * 26; x < RW - SIDE; x += 52) {
      const v = q(), base = v < 0.1 ? 2 : v < 0.55 ? 3 : v < 0.9 ? 4 : 5, warm = q() < 0.12;
      g.fillStyle = warm ? Col.str(Col.mix(Pal.R.sand[base], Pal.R.ochre[3], 0.25)) : C('sand', base); g.fillRect(x + 1, y + 1, 51, 21);
      g.fillStyle = lin(g, x, y, x + 50, y + 22, ['rgba(255,240,200,0.12)', 'rgba(0,0,0,0)', 'rgba(60,26,6,0.16)']); g.fillRect(x + 1, y + 1, 51, 21);
      g.fillStyle = C('sand', 0); g.fillRect(x, y + 21, 52, 1); g.fillRect(x, y, 1, 22); g.fillStyle = C('sand', 1); g.fillRect(x + 1, y + 20, 51, 1); g.fillRect(x + 51, y + 1, 1, 20);
      g.fillStyle = C('sand', Math.min(6, base + 2)); g.fillRect(x + 1, y + 1, 50, 1); g.fillRect(x + 1, y + 1, 1, 19);
      if (q() < 0.16) { g.strokeStyle = C('sand', 1); g.lineWidth = 1; g.beginPath(); g.moveTo(x + rr(4, 20), y + 2); g.lineTo(x + rr(16, 34), y + rr(8, 14)); g.lineTo(x + rr(26, 46), y + 20); g.stroke(); }
      if (q() < 0.2) for (let k = 0; k < 4; k++) { g.fillStyle = C('sand', base - 1); g.fillRect(Math.round(x + rr(4, 46)), Math.round(y + rr(4, 18)), ri(1, 3), 1); } // picaduras
    }
    // manchas suaves de luz y desgaste
    for (let i = 0; i < 26; i++) { const x = rr(SIDE, RW - SIDE), y = rr(WALL, FRONT), r = rr(14, 40); const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, q() < 0.4 ? 'rgba(255,236,190,0.14)' : 'rgba(90,44,14,0.2)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
    // arena que entra con el viento: dunitas con ondas junto a muros y rincones
    const drift = (cx, cy, rx, ry) => {
      g.save(); g.translate(cx, cy); g.scale(1, ry / rx); const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx);
      gr.addColorStop(0, Col.str(Pal.R.sand[5])); gr.addColorStop(0.65, Col.str(Pal.R.sand[5], 0.7)); gr.addColorStop(1, Col.str(Pal.R.sand[5], 0)); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore();
      for (let k = 0; k < 6; k++) { const yy = cy - ry * 0.5 + k * ry * 0.2; g.strokeStyle = Col.str(Pal.R.sand[3], 0.45); g.lineWidth = 1; g.beginPath(); for (let x = cx - rx * 0.6; x < cx + rx * 0.6; x += 4) g.lineTo(x, yy + Math.sin(x * 0.18 + k) * 1.2); g.stroke(); } };
    drift(70, WALL + 22, 70, 18); drift(RW - 80, WALL + 20, 80, 16); drift(60, FRONT - 20, 60, 18); drift(RW - 60, FRONT - 24, 64, 20);
    for (let i = 0; i < 4; i++) drift(rr(120, RW - 120), rr(WALL + 60, FRONT - 40), rr(24, 44), rr(8, 12));
    // vía de caliza pulida con borde de fayenza
    const gx = RW / 2, pw = 52;
    for (let y = WALL; y < FRONT; y += 14) for (let x = gx - pw; x < gx + pw; x += 26) { g.fillStyle = C('bone', q() < 0.7 ? 3 : 2); g.fillRect(x + 1, y + 1, 25, 13); g.fillStyle = C('bone', 1); g.fillRect(x, y + 13, 26, 1); g.fillRect(x, y, 1, 14); }
    for (const sx of [gx - pw - 7, gx + pw]) { g.fillStyle = C('faience', 2); g.fillRect(sx, WALL, 7, FRONT - WALL); g.fillStyle = C('faience', 4); g.fillRect(sx, WALL, 1, FRONT - WALL);
      for (let y = WALL + 4; y < FRONT; y += 12) { g.fillStyle = C('gold', 4); g.fillRect(sx + 2, y, 3, 3); g.fillStyle = C('lotus', 2); g.fillRect(sx + 2, y + 6, 3, 2); } }
    // estanques sagrados: rectángulos de piedra con lotos azules
    for (const p of spec.pools) {
      g.fillStyle = C('sand', 1); g.beginPath(); g.roundRect(p.x - p.rx - 6, p.y - p.ry - 5, (p.rx + 6) * 2, (p.ry + 5) * 2 + 2, 4); g.fill();
      g.fillStyle = C('sand', 5); g.beginPath(); g.roundRect(p.x - p.rx - 6, p.y - p.ry - 5, (p.rx + 6) * 2, (p.ry + 5) * 2, 4); g.fill();
      g.fillStyle = C('faience', 1); g.beginPath(); g.roundRect(p.x - p.rx, p.y - p.ry, p.rx * 2, p.ry * 2, 3); g.fill();
      g.fillStyle = lin(g, 0, p.y - p.ry, 0, p.y + p.ry, [C('water', 1), C('water', 2), C('water', 3)]); g.beginPath(); g.roundRect(p.x - p.rx + 2, p.y - p.ry + 3, p.rx * 2 - 4, p.ry * 2 - 4, 2); g.fill();
      for (let k = 0; k < 6; k++) { const lx = p.x + (q() - 0.5) * p.rx * 1.5, ly = p.y + (q() - 0.3) * p.ry * 1.1; g.fillStyle = C('papyrus', 2); g.beginPath(); g.ellipse(lx, ly, 3.4, 1.8, 0, 0.3, TAU - 0.3); g.fill();
        if (k % 2) { g.fillStyle = C('lotus', 3); g.fillRect(Math.round(lx) - 1, Math.round(ly) - 3, 3, 2); g.fillStyle = C('lotus', 1); g.fillRect(Math.round(lx), Math.round(ly) - 4, 1, 1); } }
    }
    // medallón (en la sala del jefe: el disco solar alado de Ra en mosaico)
    for (const [mx, my, big] of spec.medals) { if (!big && Math.abs(mx - gx) < 80) continue; const s = big ? 2.4 : 1;
      g.save(); g.translate(mx, my); g.scale(s, s);
      g.fillStyle = C('sand', 2); g.beginPath(); g.ellipse(0, 1, 17, 9.5, 0, 0, TAU); g.fill(); g.fillStyle = C('faience', 1); g.beginPath(); g.ellipse(0, 0, 16, 9, 0, 0, TAU); g.fill();
      for (let f = 0; f < 3; f++) for (const sd of [-1, 1]) { g.fillStyle = [C('gold', 4), C('faience', 3), C('lotus', 2)][f]; g.beginPath(); g.ellipse(sd * (6 + f * 2.5), -1 + f * 1.8, 8 - f * 1.5, 1.3, sd * -0.15, 0, TAU); g.fill(); }
      g.fillStyle = C('gold', 5); g.beginPath(); g.ellipse(0, 0, 4, 2.6, 0, 0, TAU); g.fill(); g.fillStyle = C('ochre', 3); g.beginPath(); g.ellipse(0, 0, 2.4, 1.5, 0, 0, TAU); g.fill();
      g.strokeStyle = C('gold', 3); g.lineWidth = 0.8; g.beginPath(); g.ellipse(0, 0, 16, 9, 0, 0, TAU); g.stroke(); g.restore(); }
    // tiestos, papiros sueltos y granos de arena
    for (let i = 0; i < 10; i++) { const x = rr(SIDE + 30, RW - SIDE - 30), y = rr(WALL + 24, FRONT - 16); if (Math.abs(x - gx) < 70) continue; g.fillStyle = C('ochre', ri(1, 3)); g.fillRect(Math.round(x), Math.round(y), ri(2, 4), 2); g.fillStyle = C('ochre', 4); g.fillRect(Math.round(x), Math.round(y), 1, 1); }
    for (let i = 0; i < 90; i++) { const x = Math.round(rr(SIDE + 6, RW - SIDE - 6)), y = Math.round(rr(WALL + 8, FRONT - 6)); g.fillStyle = C('sand', q() < 0.5 ? 2 : 6); g.fillRect(x, y, 1, 1); }
    // sombra al pie del muro
    g.fillStyle = lin(g, 0, WALL, 0, WALL + 26, ['rgba(50,24,8,0.5)', 'rgba(50,24,8,0)']); g.fillRect(0, WALL, RW, 26);
    // muros laterales y parapeto (arenisca con franja pintada)
    for (const [x0, w] of [[0, SIDE], [RW - SIDE, SIDE]]) {
      g.fillStyle = lin(g, x0, 0, x0 + w, 0, x0 ? [C('sand', 2), C('sand', 4), C('sand', 1)] : [C('sand', 1), C('sand', 4), C('sand', 2)]); g.fillRect(x0, CAP, w, RH - CAP);
      for (let y = CAP; y < RH; y += 22) { g.fillStyle = C('sand', 1); g.fillRect(x0, y, w, 1); }
      g.fillStyle = C('faience', 2); g.fillRect(x0 ? x0 + 2 : x0 + w - 4, CAP, 2, RH - CAP); g.fillStyle = C('gold', 3); g.fillRect(x0 ? x0 : x0 + w - 1, CAP, 1, RH - CAP);
      g.fillStyle = lin(g, x0 ? x0 - 16 : w, 0, x0 ? x0 : w + 16, 0, x0 ? ['rgba(50,24,8,0)', 'rgba(50,24,8,0.4)'] : ['rgba(50,24,8,0.4)', 'rgba(50,24,8,0)']); g.fillRect(x0 ? x0 - 16 : w, WALL, 16, FRONT - WALL);
    }
    g.fillStyle = lin(g, 0, FRONT, 0, RH, [C('sand', 4), C('sand', 3), C('sand', 1)]); g.fillRect(0, FRONT, RW, RH - FRONT);
    g.fillStyle = C('gold', 3); g.fillRect(0, FRONT, RW, 1); g.fillStyle = C('faience', 2); g.fillRect(0, FRONT + 2, RW, 2);
    for (let x = 8; x < RW; x += 10) glyph(g, Math.floor(q() * 9), x, FRONT + 6, C('ochre', 1));
    Room.stairs(g, 'bone', 'faience');
  }
  function makeSpec(kind, seed, nDoors) {
    const q = mulberry(seed + 900); const r = (a, b) => a + (b - a) * q();
    const doors = Room.doorsFor(kind, nDoors);
    const pools = []; if (kind === 'fight') { const n = q() < 0.5 ? 1 : 2; for (let i = 0; i < n; i++) pools.push({ x: Math.round(r(130, RW - 130)), y: Math.round(r(WALL + 80, FRONT - 56)), rx: Math.round(r(34, 46)), ry: Math.round(r(14, 18)) });
      pools.forEach(p => { if (Math.abs(p.x - RW / 2) < 110) p.x += p.x < RW / 2 ? -120 : 120; }); if (pools.length === 2 && Math.abs(pools[0].x - pools[1].x) < 110) pools[1].x = RW - pools[0].x; }
    const medals = kind === 'boss' ? [[RW / 2, 270, true]] : [0, 1, 2].map(() => [Math.round(r(110, RW - 110)), Math.round(r(WALL + 50, FRONT - 40))]).filter(m => !pools.some(p => Math.abs(m[0] - p.x) < p.rx + 30 && Math.abs(m[1] - p.y) < p.ry + 20));
    return { kind, seed, doors, pools, medals };
  }
  let statics = null;
  function build(kind = 'fight', seed = 77, nDoors = 2) {
    const spec = makeSpec(kind, seed, nDoors);
    const bg = Pix.canvas(RW, RH), g = bg.getContext('2d');
    paint(g, spec);
    Pix.process(bg, { pal: Pal.set('sand', 'faience', 'ochre', 'gold', 'papyrus', 'lotus', 'water', 'bone', 'ink').concat(Pal.R.void, [[12, 10, 20], [30, 20, 26], [56, 36, 30]]), dither: 0.35, alpha: 1, pop: 0.16 });
    if (!statics) statics = { fire: Room.fireFrames(), col: [columnSprite(4), columnSprite(11)], sph: sphinxSprite(), br: brazierSprite(), jars: [jarSprite(0), jarSprite(1)], pap: [papyrusSprite(2), papyrusSprite(7)], camp: Room.campSprite() };
    const S = statics, props = [], lights = [];
    const brazier = (x, y) => { props.push({ x, y, img: S.br, ox: 12, oy: 38, fire: true, fireY: 29, shadow: 8 }); lights.push({ x, y: y - 32, r: 150, c: [255, 160, 70], a: 1, flick: true }); };
    const column = (x, y, k) => props.push({ x, y, img: S.col[k], ox: 24, oy: 122, shadow: 16 });
    if (spec.doors.length === 1 && kind !== 'boss') props.push({ x: RW / 2 - 104, y: WALL + 22, img: S.sph, ox: 35, oy: 56, shadow: 28 }, { x: RW / 2 + 104, y: WALL + 22, img: Pix.flip(S.sph), ox: 35, oy: 56, shadow: 28 });
    column(46, WALL + 28, 0); column(RW - 46, WALL + 28, 1); column(44, FRONT - 4, 1); column(RW - 44, FRONT - 4, 0);
    if (kind === 'boss') { brazier(124, WALL + 34); brazier(RW - 124, WALL + 34); brazier(112, FRONT - 30); brazier(RW - 112, FRONT - 30); }
    else if (spec.doors.length === 2) { brazier(RW / 2 - 62, WALL + 28); brazier(RW / 2 + 62, WALL + 28); brazier(150, 362); brazier(RW - 150, 362); }
    else if (spec.doors.length === 3) { brazier(RW / 2 - 102, WALL + 28); brazier(RW / 2 + 102, WALL + 28); brazier(150, 362); brazier(RW - 150, 362); }
    else { brazier(RW / 2 - 140, WALL + 28); brazier(RW / 2 + 140, WALL + 28); brazier(150, 362); brazier(RW - 150, 362); }
    for (const [x, y, k] of [[86, WALL + 16, 0], [98, WALL + 20, 1], [RW - 92, WALL + 18, 1], [RW - 80, FRONT - 14, 0]]) props.push({ x, y, img: S.jars[k], ox: 7, oy: 21, shadow: 5 });
    for (const p of spec.pools) props.push({ x: p.x + p.rx + 4, y: p.y + 2, img: S.pap[0], ox: 22, oy: 52, shadow: 8 }, { x: p.x - p.rx - 4, y: p.y - p.ry + 4, img: S.pap[1], ox: 22, oy: 52, shadow: 8 });
    if (kind === 'camp') { props.push({ x: RW / 2, y: 290, img: S.camp, ox: 30, oy: 20, fire: 'camp', shadow: 22 }); lights.push({ x: RW / 2, y: 280, r: 210, c: [255, 150, 70], a: 1, flick: true }); }
    lights.push({ x: RW / 2, y: WALL + 120, r: 300, c: [255, 226, 180], a: 0.26 });
    for (const D of spec.doors) lights.push({ x: D.x, y: WALL - 20, r: 90, c: [255, 170, 90], a: 0.3 });
    return { id: 'egipto', kind, name: 'Egipto', n: 2, RW, RH, bg, props, lights, pools: spec.pools, fire: S.fire, doors: spec.doors.map(d => Object.assign({ open: kind === 'camp', reward: null }, d)),
      bounds: [SIDE + 14, RW - SIDE - 14, WALL + 14, FRONT - 6], ambient: kind === 'boss' ? [150, 120, 108] : [166, 138, 116], sun: true,
      grade: { tint: [255, 206, 130], amt: 0.08, vig: 0.6 }, spawn: { x: RW / 2, y: WALL + 10 } };
  }
  return { build };
})();
