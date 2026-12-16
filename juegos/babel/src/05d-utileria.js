/* =========================================================================
   UTILERÍA Y HABITANTES — lo que amuebla las salas que no son de combate:
   el puesto del mercader (uno por mundo), cofres, pedestales con mercancía,
   fuentes, altares de los Patronos, jaulas, losas con púas y los habitantes
   (un pintor de personajes con parámetros: túnica, piel, tocado, barba y lo
   que llevan en la mano, dos cuadros de animación).
   Todo se hornea una vez y se guarda (Util.get).
   ========================================================================= */
const Util = (() => {
  const C = (n, i) => Pal.c(n, i);
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; };
  const cache = {};
  const get = (key, make) => cache[key] || (cache[key] = make());
  Object.assign(Pal.R, {
    wool: Col.ramp('#b8343a', 5, { lo: 0.12, hi: 0.72, shift: -6 }),
    silk: Col.ramp('#d2473a', 5, { lo: 0.16, hi: 0.78, shift: 14 }),
    straw: Col.ramp('#c9a24e', 5, { lo: 0.16, hi: 0.86, shift: 8 }),
    blood: Col.ramp('#9a1f2e', 4, { lo: 0.1, hi: 0.6 }),
  });
  /* ---------- puesto del mercader ---------- */
  const STALL = { babilonia: { cloth: ['wool', 'lapis'], wood: 'wood' }, egipto: { cloth: ['linen', 'faience'], wood: 'wood' }, angkor: { cloth: ['silk', 'gold'], wood: 'straw' },
    andes: { cloth: ['wool', 'straw'], wood: 'wood' }, norte: { cloth: ['lapis', 'linen'], wood: 'wood' }, persia: { cloth: ['faience', 'silk'], wood: 'bronze' }, cima: { cloth: ['lapis', 'gold'], wood: 'stone' } };
  // part: 'back' = la pared de tela y los estantes (detrás del mercader) · 'front' = postes, mostrador y toldo
  function stall(world, part = 'front') {
    return get('stall' + world + part, () => Pix.bake(136, 120, g => {
      const S = STALL[world] || STALL.babilonia, [c1, c2] = S.cloth; g.translate(68, 116);
      if (part === 'back') {
        g.fillStyle = C(c1, 1); g.fillRect(-52, -84, 104, 46); for (let x = -50; x < 52; x += 8) { g.fillStyle = C(c1, 2); g.fillRect(x, -84, 3, 46); }
        g.fillStyle = C(S.wood, 2); g.fillRect(-50, -70, 26, 2); g.fillRect(24, -70, 26, 2);
        for (const x of [-46, -38, -30, 28, 36, 44]) { g.fillStyle = C(x < 0 ? 'clay' : 'lapis', 3); g.fillRect(x, -76, 5, 6); g.fillStyle = C('gold', 4); g.fillRect(x, -76, 5, 1); }
        return; }
      // alfombra al frente
      g.fillStyle = C('wool', 1); g.beginPath(); g.ellipse(0, -4, 60, 9, 0, 0, TAU); g.fill(); g.fillStyle = C(world === 'egipto' ? 'faience' : 'gold', 3); g.beginPath(); g.ellipse(0, -4, 52, 7, 0, 0, TAU); g.fill();
      g.fillStyle = C('wool', 2); g.beginPath(); g.ellipse(0, -4, 46, 6, 0, 0, TAU); g.fill(); for (let i = -3; i <= 3; i++) { g.fillStyle = C('gold', 4); g.fillRect(i * 12 - 1, -5, 3, 2); }
      // postes
      for (const x of [-56, 56]) { g.fillStyle = C(S.wood, 1); g.fillRect(x - 2, -100, 4, 94); g.fillStyle = C(S.wood, 3); g.fillRect(x - 2, -100, 1, 94); }
      // mostrador con mercancía
      g.fillStyle = lin(g, 0, -40, 0, -14, [C(S.wood, 3), C(S.wood, 1)]); g.fillRect(-52, -40, 104, 26); g.fillStyle = C(S.wood, 4); g.fillRect(-52, -40, 104, 2);
      for (let x = -48; x < 48; x += 12) { g.fillStyle = C(S.wood, 0); g.fillRect(x, -38, 1, 24); }
      g.fillStyle = C(c2, 3); g.fillRect(-52, -34, 104, 4); g.fillStyle = C('gold', 4); for (let x = -50; x < 52; x += 6) g.fillRect(x, -33, 2, 2);
      const goods = world === 'egipto' ? ['jar', 'scroll', 'grain', 'jar', 'scroll', 'grain'] : world === 'angkor' || world === 'persia' ? ['fruit', 'spice', 'fruit', 'spice', 'jar', 'fruit'] : world === 'andes' ? ['cloth', 'grain', 'jar', 'cloth', 'grain', 'jar'] : world === 'norte' ? ['seal', 'cloth', 'jar', 'seal', 'cloth', 'jar'] : ['jar', 'cloth', 'jar', 'cloth', 'seal', 'jar'];
      goods.forEach((k, i) => { const x = -42 + i * 17, y = -40;
        if (k === 'jar') { g.fillStyle = C('clay', 2 + (i % 2)); g.beginPath(); g.ellipse(x, y - 6, 5, 6, 0, 0, TAU); g.fill(); g.fillStyle = C('clay', 4); g.fillRect(x - 2, y - 14, 4, 3); g.fillStyle = C(world === 'egipto' ? 'faience' : 'lapis', 3); g.fillRect(x - 4, y - 7, 8, 1); }
        else if (k === 'cloth') { g.fillStyle = C(i % 4 ? 'wool' : 'lapis', 3); g.fillRect(x - 6, y - 7, 12, 7); g.fillStyle = C('gold', 4); g.fillRect(x - 6, y - 4, 12, 1); }
        else if (k === 'seal') { g.fillStyle = C('stone', 4); g.fillRect(x - 2, y - 10, 4, 10); g.fillStyle = C('stone', 2); g.fillRect(x - 2, y - 7, 4, 1); }
        else if (k === 'scroll') { g.fillStyle = C('linen', 4); g.fillRect(x - 6, y - 5, 12, 5); g.fillStyle = C('linen', 2); g.fillRect(x - 6, y - 5, 2, 5); g.fillRect(x + 4, y - 5, 2, 5); }
        else if (k === 'grain') { g.fillStyle = C('straw', 2); g.beginPath(); g.ellipse(x, y - 3, 6, 4, 0, 0, TAU); g.fill(); g.fillStyle = C('gold', 5); g.beginPath(); g.ellipse(x, y - 6, 5, 3, 0, PI, TAU); g.fill(); }
        else if (k === 'fruit') { for (let j = 0; j < 3; j++) { g.fillStyle = [C('silk', 3), C('gold', 4), C('leaf', 3)][j]; g.beginPath(); g.arc(x - 3 + j * 3, y - 3 - (j === 1 ? 3 : 0), 2.6, 0, TAU); g.fill(); } }
        else if (k === 'spice') { g.fillStyle = [C('silk', 2), C('gold', 3), C('straw', 3)][i % 3]; g.beginPath(); g.moveTo(x - 6, y); g.quadraticCurveTo(x, y - 12, x + 6, y); g.fill(); } });
      // toldo a rayas con flecos
      g.beginPath(); g.moveTo(-66, -90); g.lineTo(0, -114); g.lineTo(66, -90); g.lineTo(62, -82); g.lineTo(-62, -82); g.closePath(); g.save(); g.clip();
      for (let x = -68; x < 68; x += 10) { g.fillStyle = (Math.round((x + 68) / 10)) & 1 ? C(c1, 3) : C(c2, world === 'egipto' ? 4 : 3); g.fillRect(x, -116, 10, 36); }
      g.fillStyle = 'rgba(0,0,0,0.2)'; g.fillRect(-68, -90, 136, 8); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(-68, -114, 136, 6); g.restore();
      for (let x = -62; x <= 62; x += 6) { g.fillStyle = C(c2, 2); g.fillRect(x, -82, 3, 4 + (Math.round(x / 6) & 1) * 2); }
      g.fillStyle = C('gold', 5); g.fillRect(-2, -118, 4, 5);
      // lámpara colgada
      g.strokeStyle = C('bronze', 1); g.lineWidth = 1; g.beginPath(); g.moveTo(42, -82); g.lineTo(42, -70); g.stroke(); g.fillStyle = C('gold', 4); g.beginPath(); g.ellipse(42, -67, 4, 3, 0, 0, TAU); g.fill(); g.fillStyle = '#ffd890'; g.fillRect(41, -71, 2, 2);
    }, { pal: Pal.set('wool', 'lapis', 'linen', 'faience', 'silk', 'gold', 'wood', 'straw', 'clay', 'stone', 'leaf', 'bronze').concat([[255, 216, 144]]), dither: 0.25, outline: true, rim: 0.3 }));
  }
  /* ---------- habitantes: pintor con parámetros ---------- */
  // look: { robe, robe2, skin, hat: 'cono'|'peluca'|'turbante'|'rapado'|'tiara'|'velo', beard, hold: 'nada'|'rollo'|'baston'|'cesta'|'dados'|'cadenas'|'incienso'|'balanza', sash }
  function person(look, frame) {
    const key = 'npc' + JSON.stringify(look) + frame;
    return get(key, () => Pix.bake(48, 66, g => {
      g.translate(24, 64); const L = look, br = frame ? 0.8 : 0, arm = frame ? 1 : 0;
      // pies
      g.fillStyle = C(L.skin, 1); g.fillRect(-6, -3, 5, 3); g.fillRect(2, -3, 5, 3);
      // túnica larga con pliegues
      g.beginPath(); g.moveTo(-9, -36 + br); g.lineTo(9, -36 + br); g.lineTo(12, -2); g.lineTo(-12, -2); g.closePath();
      g.fillStyle = lin(g, -12, -36, 12, 0, [C(L.robe, 4), C(L.robe, 3), C(L.robe, 2)]); g.fill(); g.strokeStyle = C(L.robe, 0); g.lineWidth = 1; g.stroke();
      g.strokeStyle = C(L.robe, 1); for (const x of [-5, 0, 5]) { g.beginPath(); g.moveTo(x * 0.6, -30); g.lineTo(x * 1.1, -3); g.stroke(); }
      if (L.robe2) { g.fillStyle = C(L.robe2, 3); g.fillRect(-11, -8, 23, 3); g.beginPath(); g.moveTo(-9, -36 + br); g.lineTo(-3, -36 + br); g.lineTo(9, -6); g.lineTo(4, -6); g.closePath(); g.fill(); }
      if (L.mail) { for (let r = 0; r < 4; r++) for (let x = -8 + (r % 2); x < 8; x += 2) { g.fillStyle = C('steel', (x + r) % 4 ? 3 : 5); g.fillRect(x, -34 + br + r * 3, 1, 2); } }
      if (L.sash) { g.fillStyle = C(L.sash, 4); g.fillRect(-9, -24 + br, 18, 3); }
      // brazos
      const handY = -22 + br - arm * 3;
      g.strokeStyle = C(L.robe, 2); g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(-8, -33 + br); g.lineTo(-11, -20 + br); g.stroke(); g.beginPath(); g.moveTo(8, -33 + br); g.lineTo(11, handY); g.stroke();
      g.fillStyle = C(L.skin, 3); g.fillRect(-12, -20 + br, 3, 3); g.fillRect(10, handY - 1, 3, 3);
      // lo que lleva
      const hx = 12, hy = handY;
      if (L.hold === 'rollo') { g.fillStyle = C('linen', 5); g.fillRect(hx - 1, hy - 8, 4, 10); g.fillStyle = C('linen', 2); g.fillRect(hx - 1, hy - 8, 4, 1); }
      else if (L.hold === 'baston') { g.fillStyle = C('wood', 2); g.fillRect(hx, hy - 26, 2, 40); g.fillStyle = C('gold', 5); g.beginPath(); g.arc(hx + 1, hy - 28, 3, 0, TAU); g.fill(); }
      else if (L.hold === 'cesta') { g.fillStyle = C('straw', 3); g.fillRect(hx - 3, hy - 2, 9, 6); g.fillStyle = C('straw', 1); g.fillRect(hx - 3, hy + 1, 9, 1); g.fillStyle = C('silk', 3); g.fillRect(hx - 1, hy - 4, 3, 2); }
      else if (L.hold === 'dados') { g.fillStyle = C('bone', 5); g.fillRect(hx - 1, hy - 4, 4, 4); g.fillStyle = C('ink', 1); g.fillRect(hx, hy - 3, 1, 1); g.fillRect(hx + 2, hy - 1, 1, 1); }
      else if (L.hold === 'incienso') { g.fillStyle = C('bronze', 3); g.fillRect(hx - 2, hy, 6, 4); g.strokeStyle = 'rgba(220,220,230,0.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(hx + 1, hy - 1); g.quadraticCurveTo(hx + 4 - arm * 3, hy - 8, hx, hy - 14); g.stroke(); }
      else if (L.hold === 'balanza') { g.fillStyle = C('gold', 4); g.fillRect(hx, hy - 12, 1, 12); g.fillRect(hx - 6, hy - 12, 13, 1); g.fillRect(hx - 6, hy - 10 + arm, 4, 1); g.fillRect(hx + 4, hy - 10 - arm, 4, 1); }
      else if (L.hold === 'quipu') { g.fillStyle = C('wool', 4); g.fillRect(hx - 4, hy - 2, 10, 2); for (let k = 0; k < 5; k++) { g.fillStyle = C(k % 2 ? 'weave' : 'weave2', 3); g.fillRect(hx - 3 + k * 2, hy, 1, 7 + (k % 3)); g.fillStyle = C('bone', 4); g.fillRect(hx - 3 + k * 2, hy + 2 + (k % 3), 1, 1); } }
      // el huso de hilar (la tejedora): varilla, la bola de hilo y el tortero que gira; el hilo sube a la otra mano
      else if (L.hold === 'huso') { const sp = frame ? 1 : 0; g.strokeStyle = C('bone', 4); g.lineWidth = 1; g.beginPath(); g.moveTo(hx + 1, hy - 3); g.lineTo(hx - 9, hy - 2 - arm); g.stroke();
        g.fillStyle = C('wood', 3); g.fillRect(hx, hy - 2, 1, 16); g.fillStyle = C('weave2', 4); g.beginPath(); g.ellipse(hx + 0.5, hy + 5, 2.6, 4, 0, 0, TAU); g.fill(); g.fillStyle = C('weave2', 2); g.fillRect(hx - 1, hy + 3 + sp, 3, 1); g.fillRect(hx - 1, hy + 6 + sp, 3, 1);
        g.fillStyle = C('wood', 2); g.fillRect(hx - 3, hy + 11, 7, 2); g.fillStyle = C('weave', 3); g.fillRect(hx - 3 + sp * 4, hy + 11, 2, 1); }
      // el sable persa (la maestra de armas): alzado, la hoja curva brilla
      else if (L.hold === 'shamshir') { g.fillStyle = C('gold', 4); g.fillRect(hx - 3, hy - 2, 8, 2); g.fillStyle = C('leather', 2); g.fillRect(hx, hy, 2, 4); g.fillStyle = C('gold', 5); g.fillRect(hx, hy + 4, 2, 1);
        g.strokeStyle = C('steel', 2); g.lineWidth = 2.2; g.beginPath(); g.moveTo(hx + 1, hy - 2); g.quadraticCurveTo(hx + 1, hy - 18, hx + 8, hy - 25 + arm); g.stroke();
        g.strokeStyle = C('steel', 5); g.lineWidth = 0.8; g.beginPath(); g.moveTo(hx, hy - 4); g.quadraticCurveTo(hx, hy - 18, hx + 7, hy - 25 + arm); g.stroke(); }
      // el cayado de la cuidadora de bestias, con un cuervito posado en la punta
      else if (L.hold === 'cayado') { g.fillStyle = C('wood', 2); g.fillRect(hx, hy - 24, 2, 38); g.strokeStyle = C('wood', 3); g.lineWidth = 2; g.beginPath(); g.arc(hx - 2, hy - 24, 3, 0, PI, true); g.stroke();
        g.fillStyle = C('ink', 1); g.beginPath(); g.ellipse(hx - 5, hy - 29 + (frame ? 0.5 : 0), 2.6, 2, 0, 0, TAU); g.fill(); g.fillRect(hx - 9, hy - 29, 3, 1); g.fillStyle = C('bone', 4); g.fillRect(hx - 3, hy - 30, 2, 1); g.fillStyle = '#9ff6ff'; g.fillRect(hx - 4, hy - 30, 1, 1); }
      if (L.hold === 'cadenas') { g.fillStyle = C('steel', 3); for (let i = 0; i < 5; i++) g.fillRect(-11 + i * 5, -18 + br + (i % 2), 3, 2); }
      // cabeza
      g.fillStyle = C(L.skin, 3); g.beginPath(); g.ellipse(0, -43 + br, 6, 7, 0, 0, TAU); g.fill(); g.strokeStyle = C(L.skin, 0); g.stroke();
      g.fillStyle = C(L.skin, 4); g.fillRect(-3, -47 + br, 3, 2); g.fillStyle = C('ink', 0); g.fillRect(2, -44 + br, 2, 1); g.fillRect(-2, -44 + br, 2, 1);
      if (L.beard) { g.fillStyle = C(L.beard, 1); g.beginPath(); g.moveTo(-5, -40 + br); g.lineTo(5, -40 + br); g.lineTo(3, -31 + br); g.lineTo(-3, -31 + br); g.closePath(); g.fill(); g.fillStyle = C(L.beard, 3); for (let y = -39; y < -32; y += 2) g.fillRect(-3, y + br, 6, 1); }
      // tocado
      const hc = L.hatCol || 'gold';
      if (L.hat === 'cono') { g.fillStyle = C(hc, 3); g.beginPath(); g.moveTo(-7, -47 + br); g.lineTo(0, -60 + br); g.lineTo(7, -47 + br); g.closePath(); g.fill(); g.fillStyle = C(hc, 5); g.fillRect(-7, -48 + br, 14, 2); }
      else if (L.hat === 'peluca') { g.fillStyle = C('ink', 1); g.beginPath(); g.moveTo(-8, -38 + br); g.lineTo(-7, -50 + br); g.quadraticCurveTo(0, -54 + br, 7, -50 + br); g.lineTo(8, -38 + br); g.lineTo(5, -38 + br); g.lineTo(5, -46 + br); g.lineTo(-5, -46 + br); g.lineTo(-5, -38 + br); g.closePath(); g.fill(); g.fillStyle = C('gold', 4); g.fillRect(-7, -48 + br, 14, 1); }
      else if (L.hat === 'turbante') { g.fillStyle = C(hc, 4); g.beginPath(); g.ellipse(0, -49 + br, 8, 5, 0, 0, TAU); g.fill(); g.fillStyle = C(hc, 2); g.fillRect(-7, -49 + br, 14, 1); g.fillStyle = C('gold', 5); g.fillRect(-1, -53 + br, 2, 2); }
      else if (L.hat === 'tiara') { g.fillStyle = C('gold', 4); for (let i = 0; i < 3; i++) g.fillRect(-6 + i, -49 - i * 3 + br, 12 - i * 2, 3); g.fillStyle = C('gold', 6); g.fillRect(-1, -58 + br, 2, 2); }
      else if (L.hat === 'velo') { g.fillStyle = C(hc, 4); g.beginPath(); g.moveTo(-8, -36 + br); g.quadraticCurveTo(-9, -52 + br, 0, -52 + br); g.quadraticCurveTo(9, -52 + br, 8, -36 + br); g.lineTo(5, -36 + br); g.lineTo(5, -46 + br); g.lineTo(-5, -46 + br); g.lineTo(-5, -36 + br); g.closePath(); g.fill(); }
      else if (L.hat === 'rapado') { g.fillStyle = C(L.skin, 4); g.fillRect(-4, -50 + br, 8, 2); }
      // los Andes: chullo de lana con orejeras y borla; llautu, la cinta inca con flecos
      else if (L.hat === 'chullo') { g.fillStyle = C(hc, 3); g.beginPath(); g.arc(0, -46 + br, 7, PI, TAU); g.fill(); g.fillRect(-7, -46 + br, 3, 8); g.fillRect(4, -46 + br, 3, 8);
        g.fillStyle = C(hc, 1); for (let x = -6; x < 7; x += 3) g.fillRect(x, -48 + br, 2, 1); g.fillStyle = C('weave', 3); g.fillRect(-6, -46 + br, 12, 2); g.fillStyle = C('bone', 4); g.fillRect(-1, -55 + br, 2, 2); g.fillRect(-7, -38 + br, 2, 2); g.fillRect(5, -38 + br, 2, 2); }
      else if (L.hat === 'llauto') { g.fillStyle = C(hc, 3); g.fillRect(-7, -49 + br, 14, 3); g.fillStyle = C('gold', 5); for (let x = -6; x < 7; x += 3) g.fillRect(x, -48 + br, 1, 1); g.fillStyle = C('weave', 2); for (let x = -3; x < 4; x += 2) g.fillRect(x, -46 + br, 1, 3); }
      // el Norte: capucha de lana y gorro de piel
      else if (L.hat === 'capucha') { g.fillStyle = C(hc, 2); g.beginPath(); g.moveTo(-8, -34 + br); g.quadraticCurveTo(-10, -54 + br, 0, -55 + br); g.quadraticCurveTo(10, -54 + br, 8, -34 + br); g.lineTo(5, -34 + br); g.lineTo(5, -45 + br); g.quadraticCurveTo(0, -49 + br, -5, -45 + br); g.lineTo(-5, -34 + br); g.closePath(); g.fill(); g.fillStyle = C(hc, 4); g.fillRect(-6, -52 + br, 5, 2); }
      else if (L.hat === 'piel') { g.fillStyle = C(hc, 2); g.fillRect(-7, -52 + br, 14, 7); g.fillStyle = C(hc, 4); for (let x = -7; x < 7; x += 2) g.fillRect(x, -53 + br + (x % 4 ? 1 : 0), 1, 2); g.fillStyle = C(hc, 1); g.fillRect(-7, -46 + br, 14, 1); }
      // la Cima: diadema con una estrella de siete puntas
      // la montera del Cusco: ala ancha y plana con flecos de colores; debajo, dos trenzas largas
      else if (L.hat === 'montera') { g.fillStyle = C('hair', 1); g.fillRect(-7, -44 + br, 2, 15); g.fillRect(5, -44 + br, 2, 15); g.fillStyle = C('hair', 2); for (let y = -42; y < -30; y += 3) { g.fillRect(-7, y + br, 1, 1); g.fillRect(6, y + 1 + br, 1, 1); }
        g.fillStyle = C('weave2', 3); g.fillRect(-7, -30 + br, 2, 2); g.fillRect(5, -30 + br, 2, 2);
        g.fillStyle = C(hc, 1); g.beginPath(); g.ellipse(0, -49 + br, 11, 2.6, 0, 0, TAU); g.fill(); g.fillStyle = C(hc, 3); g.beginPath(); g.ellipse(0, -49.6 + br, 10.4, 1.9, 0, 0, TAU); g.fill();
        g.fillStyle = C(hc, 2); g.fillRect(-5, -54 + br, 10, 4); g.fillStyle = C('weave2', 4); g.fillRect(-5, -52 + br, 10, 1); g.fillStyle = C('bone', 5); g.fillRect(-1, -52 + br, 2, 1);
        for (let x = -10; x <= 10; x += 2) { g.fillStyle = C(x % 4 ? 'weave2' : 'bone', 4); g.fillRect(x, -47 + br, 1, 1 + (Math.abs(x) % 3 ? 1 : 0)); } }
      // el yelmo persa: casco en punta con penacho, protector de nariz y la cota de malla que cae a los lados
      else if (L.hat === 'yelmo') { g.fillStyle = C('steel', 2); g.fillRect(-8, -47 + br, 3, 11); g.fillRect(5, -47 + br, 3, 11); g.fillStyle = C('steel', 4); for (let y = -46; y < -36; y += 2) { g.fillRect(-7 + (y % 4 ? 1 : 0), y + br, 1, 1); g.fillRect(6 - (y % 4 ? 1 : 0), y + br, 1, 1); }
        g.fillStyle = C('steel', 3); g.beginPath(); g.moveTo(-7, -47 + br); g.quadraticCurveTo(-7, -54 + br, 0, -58 + br); g.quadraticCurveTo(7, -54 + br, 7, -47 + br); g.closePath(); g.fill();
        g.fillStyle = C('steel', 5); g.fillRect(-4, -54 + br, 2, 4); g.fillStyle = C('gold', 4); g.fillRect(-7, -48 + br, 14, 2); g.fillStyle = C('turq', 3); g.fillRect(-1, -48 + br, 2, 2);
        g.fillStyle = C('steel', 4); g.fillRect(0, -47 + br, 1, 4); g.fillStyle = C('wool', 3); g.fillRect(-1, -62 + br, 2, 4); g.fillStyle = C('wool', 4); g.fillRect(0, -64 + br, 3, 2); }
      else if (L.hat === 'estrella') { g.fillStyle = C(hc, 4); g.fillRect(-6, -49 + br, 12, 2); g.fillStyle = C(hc, 5); g.beginPath(); for (let k = 0; k < 14; k++) { const a = k / 14 * TAU - PI / 2, r = k % 2 ? 1.6 : 4; g.lineTo(Math.cos(a) * r, -53 + br + Math.sin(a) * r); } g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(-1, -54 + br, 1, 1); }
    }, { pal: Pal.set(look.robe, look.robe2 || look.robe, look.sash || look.robe, look.skin, look.beard || 'hair', look.hatCol || 'gold', 'gold', 'linen', 'wood', 'straw', 'bone', 'ink', 'bronze', 'steel', 'silk', ...(look.hold === 'quipu' || look.hat === 'chullo' || look.hat === 'llauto' || look.hat === 'montera' || look.hold === 'huso' ? ['wool', 'weave', 'weave2'] : []), ...(look.hat === 'yelmo' || look.hold === 'shamshir' ? ['wool', 'turq', 'leather'] : [])), dither: 0.2, outline: true, rim: 0.32 }));
  }
  /* los habitantes de cada mundo (nombre, aspecto, frases) */
  const PEOPLE = {
    babilonia: {
      mercader: { name: 'Nabu-zer, mercader de Ur', look: { robe: 'wool', robe2: 'lapis', skin: 'skin2', hat: 'cono', hatCol: 'wool', beard: 'hair', hold: 'balanza' },
        lines: ['¡Lana de Ur, sellos de Lagash! Para los que suben, precio de subida.', 'Todo lo que vendo lo bendijo Ishtar. O su sobrina.', '¿Oro? Lo acepto. ¿Partes de jefe? También.'] },
      escriba: { name: 'Iddin, escriba de tablillas', look: { robe: 'linen', robe2: 'gold', skin: 'skin2', hat: 'rapado', beard: 'hair', hold: 'rollo' } },
      sacerdote: { name: 'Sacerdotisa de Ishtar', look: { robe: 'lapis', robe2: 'gold', skin: 'skin2', hat: 'tiara', hold: 'incienso' } },
      prisionero: { name: 'Un constructor de la torre', look: { robe: 'clay', skin: 'skin2', hat: 'rapado', beard: 'hair', hold: 'cadenas' } },
      herrero: { name: 'Gimil, el herrero de bronce', look: { robe: 'leather', robe2: 'bronze', skin: 'skin2', hat: 'rapado', beard: 'hair', hold: 'baston', hatCol: 'bronze' } },
      apostador: { name: 'Ninurta, el de los dados', look: { robe: 'wool', skin: 'skin2', hat: 'turbante', hatCol: 'gold', beard: 'hair', hold: 'dados' } },
    },
    egipto: {
      mercader: { name: 'Meritamón, mercader del Nilo', look: { robe: 'linen', robe2: 'faience', skin: 'skin2', hat: 'peluca', hold: 'cesta' },
        lines: ['Grano, lino y amuletos. Todo pesado con la pluma de Maat.', 'Si la Esfinge pregunta, no le digan dónde compraron esto.', 'Los escarabajos no pagan. Ustedes sí.'] },
      escriba: { name: 'El embalsamador', look: { robe: 'linen', robe2: 'ink', skin: 'skin2', hat: 'rapado', hold: 'balanza' } },
      sacerdote: { name: 'Sacerdotisa de Isis', look: { robe: 'linen', robe2: 'gold', skin: 'skin2', hat: 'peluca', hold: 'incienso' } },
      prisionero: { name: 'Un obrero de las tumbas', look: { robe: 'linen', skin: 'skin2', hat: 'rapado', hold: 'cadenas' } },
      apostador: { name: 'Hori, jugador de senet', look: { robe: 'faience', robe2: 'gold', skin: 'skin2', hat: 'peluca', hold: 'dados' } },
    },
    angkor: {
      mercader: { name: 'Sok, vendedora de especias', look: { robe: 'silk', robe2: 'gold', skin: 'skin2', hat: 'velo', hatCol: 'silk', hold: 'cesta' },
        lines: ['Pimienta de Kampot, sal del lago. La selva da, yo cobro.', 'Los monos roban. Yo solo vendo caro.', 'Compren antes de que las raíces se coman la tienda.'] },
      escriba: { name: 'El tallador de piedra', look: { robe: 'straw', skin: 'skin2', hat: 'rapado', hold: 'baston' } },
      sacerdote: { name: 'Un monje del templo', look: { robe: 'gold', robe2: 'silk', skin: 'skin2', hat: 'rapado', hold: 'incienso' } },
      prisionero: { name: 'Una bailarina apsara', look: { robe: 'silk', robe2: 'gold', skin: 'skin2', hat: 'tiara', hold: 'cadenas' } },
      monje: { name: 'Sopheak, el monje jardinero', look: { robe: 'gold', robe2: 'silk', skin: 'skin2', hat: 'rapado', hold: 'cesta', sash: 'jade' } },
      apostador: { name: 'Vibol, el de las conchas', look: { robe: 'straw', robe2: 'silk', skin: 'skin2', hat: 'turbante', hatCol: 'silk', hold: 'dados' } },
    },
    andes: {
      mercader: { name: 'Quispe, mercader de la puna', look: { robe: 'weave', robe2: 'weave2', skin: 'skin2', hat: 'chullo', hatCol: 'weave2', hold: 'cesta' },
        lines: ['Papa de mil colores, coca y plata de Potosí. ¡Para el frío y el apuro!', 'Mis llamas cargaron esto montaña arriba. Ustedes pagan la subida.', 'Lo que no se paga en oro, se paga en lana. Pero prefiero oro.'] },
      escriba: { name: 'El quipucamayoc', look: { robe: 'wool', robe2: 'weave', skin: 'skin2', hat: 'llauto', hatCol: 'weave', hold: 'quipu' } },
      sacerdote: { name: 'Sacerdotisa del Inti', look: { robe: 'gold', robe2: 'weave', skin: 'skin2', hat: 'tiara', hold: 'incienso' } },
      prisionero: { name: 'Un chasqui perdido', look: { robe: 'weave2', robe2: 'weave', skin: 'skin2', hat: 'llauto', hatCol: 'weave2', hold: 'cadenas' } },
      apostador: { name: 'Huamán, el de la pichca', look: { robe: 'weave', skin: 'skin2', hat: 'chullo', hatCol: 'gold', hold: 'dados' } },
      tejedora: { name: 'Mama Qori, la tejedora', look: { robe: 'weave', robe2: 'weave2', skin: 'skin2', hat: 'montera', hatCol: 'wool', hold: 'huso', sash: 'weave2' } },
    },
    norte: {
      mercader: { name: 'Sigrun, mercader de ámbar', look: { robe: 'cloak', robe2: 'fur', skin: 'skin', hat: 'piel', hatCol: 'fur', hold: 'cesta' },
        lines: ['Ámbar del Báltico, pieles de zorro, hierro de las minas. ¡Y hidromiel!', 'El invierno es largo y mis precios también.', 'Lo que el lobo no se comió, se lo vendo yo.'] },
      escriba: { name: 'El maestro de runas', look: { robe: 'wool', robe2: 'cloak', skin: 'skin', hat: 'capucha', hatCol: 'cloak', beard: 'hair', hold: 'baston' } },
      sacerdote: { name: 'La völva', look: { robe: 'cloak', robe2: 'fur', skin: 'skin', hat: 'capucha', hatCol: 'fur', hold: 'baston' } },
      prisionero: { name: 'Un remero del drakkar', look: { robe: 'wool', skin: 'skin', beard: 'hair', hat: 'rapado', hold: 'cadenas' } },
      cuidadora: { name: 'Ylva, la cuidadora de bestias', look: { robe: 'cloak', robe2: 'fur', skin: 'skin', hat: 'piel', hatCol: 'fur', hold: 'cayado', sash: 'leather' } },
      apostador: { name: 'Bjarni, el de los dados de hueso', look: { robe: 'leather', robe2: 'fur', skin: 'skin', beard: 'hair', hat: 'piel', hatCol: 'fur', hold: 'dados' } },
    },
    persia: {
      mercader: { name: 'Bahram, mercader de alfombras', look: { robe: 'silk', robe2: 'turq', skin: 'skin2', hat: 'turbante', hatCol: 'turq', beard: 'hair', hold: 'cesta' },
        lines: ['Alfombras de Kashán, azafrán, granadas. Todo del jardín del Shah.', 'Esta alfombra no vuela. Esa otra… tampoco. Pero son preciosas.', 'Regatear es un arte. Pagar, también.'] },
      escriba: { name: 'El calígrafo de la corte', look: { robe: 'turq', robe2: 'gold', skin: 'skin2', hat: 'turbante', hatCol: 'linen', beard: 'hair', hold: 'rollo' } },
      sacerdote: { name: 'Guardiana del fuego sagrado', look: { robe: 'linen', robe2: 'gold', skin: 'skin2', hat: 'velo', hatCol: 'linen', hold: 'incienso' } },
      prisionero: { name: 'Un jardinero del Shah', look: { robe: 'turq', skin: 'skin2', hat: 'turbante', hatCol: 'linen', hold: 'cadenas' } },
      apostador: { name: 'Darío, el de las tablas', look: { robe: 'silk', robe2: 'gold', skin: 'skin2', hat: 'turbante', hatCol: 'gold', beard: 'hair', hold: 'dados' } },
      ambulante: { name: 'Yusuf, de la ruta de la seda', look: { robe: 'silk', robe2: 'gold', skin: 'skin2', hat: 'turbante', hatCol: 'violet', beard: 'hair', hold: 'cesta', sash: 'turq' } },
      maestra: { name: 'Gordafarid, la maestra de armas', look: { robe: 'turq', robe2: 'steel', skin: 'skin2', hat: 'yelmo', hatCol: 'steel', hold: 'shamshir', sash: 'gold', mail: 1 } },
    },
    cima: {
      mercader: { name: 'El mercader de estrellas', look: { robe: 'star', robe2: 'violet', skin: 'skin2', hat: 'estrella', hatCol: 'gold', hold: 'cesta' },
        lines: ['Polvo de estrellas, luz de luna en frasco. Lo último antes del cielo.', 'Aquí arriba el oro pesa menos. Por eso cobro más.', 'Si el Arquitecto pregunta, yo no les vendí nada.'] },
      escriba: { name: 'El aprendiz del Arquitecto', look: { robe: 'wool', robe2: 'gold', skin: 'skin2', hat: 'cono', hatCol: 'wool', beard: 'hair', hold: 'rollo' } },
      sacerdote: { name: 'La guardiana de la Cima', look: { robe: 'star', robe2: 'gold', skin: 'skin2', hat: 'estrella', hatCol: 'violet', hold: 'incienso' } },
      prisionero: { name: 'Un constructor de la torre', look: { robe: 'clay', skin: 'skin2', hat: 'rapado', beard: 'hair', hold: 'cadenas' } },
      apostador: { name: 'La que juega con la suerte', look: { robe: 'violet', robe2: 'star', skin: 'skin2', hat: 'velo', hatCol: 'star', hold: 'dados' } },
    },
  };
  /* ---------- objetos ---------- */
  // cofre grande: madera con flejes de bronce, clavos y borde de oro (abierto: tapa atrás y brillo adentro)
  const chest = (locked, open) => get('chest2' + locked + open, () => Pix.bake(48, 40, g => {
    g.translate(24, 38);
    g.fillStyle = lin(g, 0, -20, 0, 0, [C('wood', 3), C('wood', 1)]); g.fillRect(-19, -19, 38, 19);
    for (let x = -17; x < 18; x += 6) { g.fillStyle = C('wood', 0); g.fillRect(x, -19, 1, 19); }
    g.fillStyle = C('bronze', 3); for (const x of [-16, 12]) { g.fillRect(x, -19, 4, 19); g.fillStyle = C('gold', 5); g.fillRect(x + 1, -16, 1, 1); g.fillRect(x + 1, -9, 1, 1); g.fillRect(x + 1, -3, 1, 1); g.fillStyle = C('bronze', 3); }
    g.fillStyle = C('bronze', 2); g.fillRect(-19, -11, 38, 2); g.fillStyle = C('gold', 4); g.fillRect(-19, -1, 38, 1); g.fillRect(-19, -19, 1, 19); g.fillRect(18, -19, 1, 19);
    if (open) {
      g.fillStyle = C('wood', 0); g.fillRect(-18, -22, 36, 4); g.fillStyle = '#ffd860'; g.fillRect(-16, -23, 32, 3); g.fillStyle = '#fff2b0'; for (const x of [-12, -4, 6, 12]) g.fillRect(x, -24, 2, 1);
      g.fillStyle = lin(g, 0, -38, 0, -22, [C('wood', 2), C('wood', 4)]); g.fillRect(-19, -37, 38, 14); g.fillStyle = C('bronze', 3); g.fillRect(-16, -37, 4, 14); g.fillRect(12, -37, 4, 14); g.fillStyle = C('gold', 4); g.fillRect(-19, -24, 38, 1);
    } else {
      g.fillStyle = lin(g, 0, -32, 0, -19, [C('wood', 4), C('wood', 2)]); g.beginPath(); g.moveTo(-19, -19); g.lineTo(-19, -25); g.quadraticCurveTo(0, -35, 19, -25); g.lineTo(19, -19); g.closePath(); g.fill();
      g.fillStyle = C('bronze', 3); g.beginPath(); g.moveTo(-16, -19); g.lineTo(-16, -27); g.lineTo(-12, -28.5); g.lineTo(-12, -19); g.fill(); g.beginPath(); g.moveTo(12, -19); g.lineTo(12, -28.5); g.lineTo(16, -27); g.lineTo(16, -19); g.fill();
      g.fillStyle = C('gold', 4); g.fillRect(-19, -20, 38, 2); g.fillStyle = C('gold', 6); g.fillRect(-19, -20, 38, 1);
      g.fillStyle = locked ? C('steel', 4) : C('gold', 4); g.fillRect(-4, -21, 8, 9); g.fillStyle = locked ? C('steel', 2) : C('gold', 2); g.fillRect(-4, -13, 8, 1);
      g.fillStyle = C('ink', 0); g.fillRect(-1, -18, 2, 2); g.fillRect(-0.5, -16, 1, 2);
      if (locked) { g.strokeStyle = C('steel', 3); g.lineWidth = 1.4; g.beginPath(); g.arc(0, -22, 3, PI, TAU); g.stroke(); }
    }
  }, { pal: Pal.set('wood', 'bronze', 'gold', 'steel', 'ink').concat([[255, 216, 96], [255, 242, 176]]), dither: 0.2, outline: true, rim: 0.32 }));
  // montón de monedas y una vasija (el tesoro)
  const heap = k => get('heap' + k, () => Pix.bake(40, 20, g => {
    g.translate(20, 18); const q = mulberry(k * 31 + 7);
    g.fillStyle = '#7a4e10'; g.beginPath(); g.ellipse(0, -2, 17, 5, 0, 0, TAU); g.fill();
    for (let i = 0; i < 70; i++) { const a = q() * TAU, r = Math.sqrt(q()), x = Math.cos(a) * r * 16, h = (1 - r) * 9, y = -2 + Math.sin(a) * r * 4.5 - h;
      g.fillStyle = ['#c88a20', '#ffd24a', '#e8a830'][i % 3]; g.beginPath(); g.ellipse(x, y, 2.2, 1.2, 0, 0, TAU); g.fill(); if (q() < 0.3) { g.fillStyle = '#fff2b0'; g.fillRect(Math.round(x), Math.round(y - 1), 1, 1); } }
    if (k % 2) { g.fillStyle = '#d24a6a'; g.fillRect(-6, -9, 3, 3); g.fillStyle = '#ffffff'; g.fillRect(-6, -9, 1, 1); } else { g.fillStyle = '#45c4ea'; g.fillRect(5, -8, 3, 3); g.fillStyle = '#ffffff'; g.fillRect(5, -8, 1, 1); }
  }, { pal: [[122, 78, 16], [200, 138, 32], [232, 168, 48], [255, 210, 74], [255, 242, 176], [210, 74, 106], [69, 196, 234], [255, 255, 255]], dither: 0, outline: true, rim: 0.2 }));
  const urn = world => get('urn' + world, () => Pix.bake(22, 32, g => {
    g.translate(11, 31); const c = world === 'egipto' ? 'faience' : world === 'angkor' ? 'laterite' : 'clay';
    g.fillStyle = lin(g, -8, 0, 8, 0, [C(c, 4), C(c, 2)]); g.beginPath(); g.moveTo(-3, 0); g.quadraticCurveTo(-10, -10, -7, -18); g.quadraticCurveTo(-4, -24, -3, -26); g.lineTo(3, -26); g.quadraticCurveTo(4, -24, 7, -18); g.quadraticCurveTo(10, -10, 3, 0); g.closePath(); g.fill();
    g.fillStyle = C(c, 5); g.fillRect(-4, -29, 8, 3); g.fillStyle = C('gold', 4); g.fillRect(-8, -16, 16, 1); g.fillRect(-7, -12, 14, 1);
    g.fillStyle = C('ink', 1); for (let x = -6; x < 6; x += 3) g.fillRect(x, -14, 1, 1);
  }, { pal: Pal.set('clay', 'faience', 'laterite', 'gold', 'ink'), dither: 0.2, outline: true, rim: 0.3 }));
  // pedestal de la mercancía: columna de piedra con cojín
  const pedestal = () => get('pedestal2', () => Pix.bake(24, 32, g => {
    g.translate(12, 31);
    g.fillStyle = C('stone', 1); g.fillRect(-9, -4, 18, 4); g.fillStyle = C('stone', 3); g.fillRect(-9, -5, 18, 1);
    g.fillStyle = lin(g, -6, 0, 6, 0, [C('stone', 4), C('stone', 2)]); g.fillRect(-5, -20, 10, 16); for (const x of [-3, 0, 3]) { g.fillStyle = C('stone', 1); g.fillRect(x, -19, 1, 14); }
    g.fillStyle = C('stone', 4); g.fillRect(-8, -23, 16, 3); g.fillStyle = C('gold', 4); g.fillRect(-8, -23, 16, 1);
    g.fillStyle = C('wool', 2); g.beginPath(); g.ellipse(0, -25, 7.5, 2.8, 0, 0, TAU); g.fill(); g.fillStyle = C('wool', 4); g.fillRect(-4, -27, 6, 1); g.fillStyle = C('gold', 5); g.fillRect(-8, -25, 2, 2); g.fillRect(6, -25, 2, 2);
  }, { pal: Pal.set('stone', 'wool', 'gold'), dither: 0.2, outline: true, rim: 0.3 }));
  // íconos de mercancía (14×14)
  const ITEM_PAL = () => Pal.set('wool', 'gold', 'steel', 'glow', 'bronze', 'violet', 'linen').concat([[255, 255, 255], [255, 120, 120]]);
  const item = k => get('item' + k, () => Pix.bake(16, 16, g => {
    g.translate(8, 8);
    if (k === 'elixir') { g.fillStyle = 'rgba(255,90,90,1)'; g.beginPath(); g.arc(0, 2, 5, 0, TAU); g.fill(); g.fillStyle = C('linen', 4); g.fillRect(-2, -6, 4, 4); g.fillStyle = C('wood', 2); g.fillRect(-2, -7, 4, 2); g.fillStyle = '#ffffff'; g.fillRect(-3, 0, 2, 2); }
    else if (k === 'equipo') { g.fillStyle = C('steel', 4); g.beginPath(); g.arc(0, 0, 6, PI, TAU); g.fill(); g.fillRect(-6, 0, 12, 4); g.fillStyle = C('gold', 4); g.fillRect(-6, 0, 12, 1); g.fillStyle = C('wool', 3); g.fillRect(-1, -9, 2, 4); }
    else if (k === 'don') { g.fillStyle = C('gold', 5); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; g.fillRect(Math.round(Math.cos(a) * 5) - 1, Math.round(Math.sin(a) * 5) - 1, 2, 2); } g.beginPath(); g.arc(0, 0, 3, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(-1, -1, 2, 2); }
    else if (k === 'llave') { g.fillStyle = C('gold', 4); g.beginPath(); g.arc(-3, -3, 3, 0, TAU); g.fill(); g.fillStyle = C('gold', 2); g.fillRect(-4, -4, 2, 2); g.fillStyle = C('gold', 4); g.fillRect(-1, -1, 8, 2); g.fillRect(4, 1, 2, 3); g.fillRect(1, 1, 2, 2); }
    else if (k === 'incienso') { g.fillStyle = C('bronze', 3); g.fillRect(-4, 1, 8, 4); g.fillRect(-2, 5, 4, 1); g.strokeStyle = C('violet', 4); g.lineWidth = 1; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(3, -4, 0, -8); g.stroke(); }
  }, { pal: ITEM_PAL(), dither: 0, outline: true, rim: 0.3 }));
  // fuente de descanso (una por mundo)
  const fountain = world => get('fountain' + world, () => Pix.bake(64, 48, g => {
    const st = world === 'angkor' ? 'khmer' : world === 'egipto' ? 'sand' : 'stone'; g.translate(32, 46);
    g.fillStyle = C(st, 2); g.beginPath(); g.ellipse(0, -8, 28, 10, 0, 0, TAU); g.fill(); g.fillStyle = C(st, 4); g.beginPath(); g.ellipse(0, -10, 28, 10, 0, 0, TAU); g.fill();
    g.fillStyle = C('water', 2); g.beginPath(); g.ellipse(0, -11, 23, 7, 0, 0, TAU); g.fill(); g.fillStyle = C('water', 4); g.beginPath(); g.ellipse(-6, -13, 8, 2, 0, 0, TAU); g.fill();
    g.fillStyle = C(st, 3); g.fillRect(-4, -34, 8, 22); g.fillStyle = C(st, 5); g.fillRect(-4, -34, 2, 22);
    if (world === 'babilonia') { g.fillStyle = C('gold', 4); g.beginPath(); g.ellipse(0, -36, 6, 5, 0, 0, TAU); g.fill(); g.fillStyle = C('ink', 0); g.fillRect(1, -37, 2, 1); }
    else if (world === 'egipto') { g.fillStyle = C('lotus', 3); g.beginPath(); g.moveTo(-7, -34); g.lineTo(-3, -42); g.lineTo(0, -36); g.lineTo(3, -42); g.lineTo(7, -34); g.closePath(); g.fill(); }
    else { g.fillStyle = C(st, 4); for (let i = -2; i <= 2; i++) { g.beginPath(); g.ellipse(i * 3, -38 - Math.abs(i) * -1, 2, 3, 0, 0, TAU); g.fill(); } }
  }, { pal: Pal.set('stone', 'sand', 'khmer', 'water', 'gold', 'lotus', 'ink'), dither: 0.25, outline: true, rim: 0.3 }));
  // altar de un Patrono: piedra, emblema del color del dios y dos cuencos (oro y sangre)
  const altar = (col) => get('altar' + col, () => Pix.bake(60, 64, g => {
    g.translate(30, 62);
    g.fillStyle = C('stone', 2); g.fillRect(-22, -14, 44, 14); g.fillStyle = C('stone', 4); g.fillRect(-24, -16, 48, 3); g.fillStyle = C('stone', 1); g.fillRect(-22, -2, 44, 2);
    g.fillStyle = lin(g, 0, -56, 0, -16, [C('stone', 5), C('stone', 3)]); g.fillRect(-9, -50, 18, 34); g.fillStyle = C('stone', 6); g.fillRect(-9, -50, 2, 34);
    g.fillStyle = col; g.beginPath(); g.arc(0, -38, 7, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(-2, -41, 3, 2);
    g.fillStyle = C('stone', 4); g.fillRect(-12, -54, 24, 5);
    g.fillStyle = C('gold', 4); g.beginPath(); g.ellipse(-15, -18, 6, 3, 0, 0, TAU); g.fill(); g.fillStyle = C('gold', 6); g.fillRect(-17, -20, 4, 1);
    g.fillStyle = C('bronze', 2); g.beginPath(); g.ellipse(15, -18, 6, 3, 0, 0, TAU); g.fill(); g.fillStyle = C('blood', 2); g.beginPath(); g.ellipse(15, -19, 4.4, 1.8, 0, 0, TAU); g.fill();
  }, { pal: Pal.set('stone', 'gold', 'bronze', 'blood').concat([Col.hex(col), [255, 255, 255]]), dither: 0.25, outline: true, rim: 0.3 }));
  // jaula de bronce
  const cage = broken => get('cage' + broken, () => Pix.bake(40, 60, g => {
    g.translate(20, 58); g.fillStyle = C('bronze', 1); g.fillRect(-16, -4, 32, 4); g.fillRect(-16, -54, 32, 4); g.fillStyle = C('gold', 4); g.fillRect(-16, -54, 32, 1);
    for (let x = -14; x <= 14; x += 6) { if (broken && (x === -2 || x === 4)) { g.fillStyle = C('bronze', 3); g.fillRect(x, -50, 2, 8); g.fillRect(x, -12, 2, 8); continue; } g.fillStyle = C('bronze', 3); g.fillRect(x, -50, 2, 46); g.fillStyle = C('bronze', 5); g.fillRect(x, -50, 1, 46); }
  }, { pal: Pal.set('bronze', 'gold'), dither: 0, outline: true, rim: 0.3 }));
  // losa con púas (abajo, avisando, arriba)
  const spikes = state => get('spk' + state, () => Pix.bake(32, 24, g => {
    g.translate(16, 20); g.fillStyle = C('stone', 2); g.fillRect(-15, -8, 30, 10); g.fillStyle = C('stone', 3); g.fillRect(-15, -8, 30, 1);
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = -11 + i * 7 + j * 3, y = -5 + j * 4; g.fillStyle = C('ink', 0); g.fillRect(x, y, 3, 2);
      if (state > 0) { const h = state === 1 ? 2 : 9; g.fillStyle = C('steel', 4); g.beginPath(); g.moveTo(x, y + 1); g.lineTo(x + 1.5, y - h); g.lineTo(x + 3, y + 1); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(x + 1, y - h + 1, 1, 1); } }
  }, { pal: Pal.set('stone', 'steel', 'ink').concat([[255, 255, 255]]), dither: 0, outline: false }));
  // cuencos de ofrenda del santuario: brasero de oro y pila de sangre
  const bowl = type => get('bowl' + type, () => Pix.bake(30, 30, g => {
    g.translate(15, 28); g.fillStyle = C('stone', 2); g.fillRect(-4, -14, 8, 14); g.fillStyle = C('stone', 4); g.fillRect(-4, -14, 2, 14); g.fillStyle = C('stone', 1); g.fillRect(-8, -2, 16, 2);
    if (type === 'oro') { g.fillStyle = C('gold', 3); g.beginPath(); g.ellipse(0, -16, 11, 5, 0, 0, TAU); g.fill(); g.fillStyle = C('gold', 5); g.beginPath(); g.ellipse(0, -17, 9, 3.4, 0, 0, TAU); g.fill();
      for (const [x, y] of [[-4, -18], [2, -19], [5, -17], [-1, -16]]) { g.fillStyle = C('gold', 6); g.fillRect(x, y, 2, 1); } }
    else { g.fillStyle = C('bronze', 2); g.beginPath(); g.ellipse(0, -16, 11, 5, 0, 0, TAU); g.fill(); g.fillStyle = C('blood', 1); g.beginPath(); g.ellipse(0, -17, 9, 3.4, 0, 0, TAU); g.fill(); g.fillStyle = C('blood', 3); g.fillRect(-5, -18, 4, 1); }
  }, { pal: Pal.set('stone', 'gold', 'bronze', 'blood'), dither: 0.2, outline: true, rim: 0.3 }));
  // mesita del apostador con sus dados (o conchas en Angkor)
  const table = world => get('table' + world, () => Pix.bake(44, 26, g => {
    g.translate(22, 24); g.fillStyle = C('wood', 1); g.fillRect(-16, -10, 3, 10); g.fillRect(13, -10, 3, 10);
    g.fillStyle = lin(g, 0, -16, 0, -9, [C('wood', 4), C('wood', 2)]); g.fillRect(-19, -16, 38, 7); g.fillStyle = C(world === 'egipto' ? 'faience' : 'wool', 3); g.fillRect(-15, -15, 30, 4);
    if (world === 'egipto') for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? C('ink', 1) : C('bone', 5); g.fillRect(-13 + i * 6, -14, 4, 2); }
    else if (world === 'angkor') for (let i = 0; i < 4; i++) { g.fillStyle = C('bone', 5); g.beginPath(); g.ellipse(-9 + i * 6, -13.5, 2.2, 1.4, 0, 0, TAU); g.fill(); }
    else for (const x of [-6, 3]) { g.fillStyle = C('bone', 5); g.fillRect(x, -15, 4, 4); g.fillStyle = C('ink', 1); g.fillRect(x + 1, -14, 1, 1); g.fillRect(x + 2, -12, 1, 1); }
  }, { pal: Pal.set('wood', 'faience', 'wool', 'ink', 'bone'), dither: 0.2, outline: true, rim: 0.3 }));
  // íconos de las salas (puertas y mapa del piso), 14×14
  const SIGN_COL = { preso: '#ffc46a', eclipse: '#b08aff', festival: '#ffc840', tormenta: '#8ac8ff', reto: '#ff7a3a', ambulante: '#ffb0f0', final: '#fff2c0', fortuna: '#d07aff', sotano: '#b8a8e8', fight: '#ffb070', shop: '#ffd24a', shrine: '#ff9ae0', treasure: '#ffd24a', traps: '#ff6a5a', meet: '#9fe0ff', rest: '#7fd8ff', secret: '#c9a0ff', camp: '#ff9a40', boss: '#ff6a40', subida: '#9fe0ff' };
  const sign = k => get('sign' + k, () => Pix.bake(14, 14, g => {
    const c = SIGN_COL[k] || '#ffffff'; g.fillStyle = c; g.strokeStyle = c; g.lineCap = 'round';
    if (k === 'fight') { g.lineWidth = 1.6; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(7 - s * 5, 2); g.lineTo(7 + s * 4, 11); g.stroke(); g.fillRect(s < 0 ? 9 : 2, 9, 3, 1); } }
    else if (k === 'shop') { g.beginPath(); g.moveTo(1, 5); g.lineTo(7, 1); g.lineTo(13, 5); g.closePath(); g.fill(); g.fillRect(2, 5, 10, 1); g.fillStyle = '#c88a20'; g.beginPath(); g.ellipse(7, 10, 4, 3, 0, 0, TAU); g.fill(); g.fillStyle = '#fff2b0'; g.fillRect(6, 9, 2, 1); }
    else if (k === 'shrine') { g.fillRect(4, 9, 6, 4); g.fillRect(3, 8, 8, 1); g.beginPath(); g.moveTo(7, 1); g.quadraticCurveTo(11, 5, 7, 8); g.quadraticCurveTo(3, 5, 7, 1); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(6, 5, 2, 2); }
    else if (k === 'treasure') { g.fillStyle = '#a06a30'; g.fillRect(2, 6, 10, 6); g.fillStyle = c; g.fillRect(2, 5, 10, 2); g.fillRect(6, 7, 2, 3); g.fillStyle = '#fff2b0'; g.fillRect(3, 3, 2, 1); g.fillRect(9, 2, 1, 2); }
    else if (k === 'traps') { for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(1 + i * 3, 12); g.lineTo(2.5 + i * 3, 3 + (i % 2) * 2); g.lineTo(4 + i * 3, 12); g.closePath(); g.fill(); } g.fillRect(0, 12, 14, 1); }
    else if (k === 'meet') { g.beginPath(); g.arc(4.5, 5.5, 2.6, 0, TAU); g.fill(); g.beginPath(); g.moveTo(0, 13); g.quadraticCurveTo(0.5, 8.5, 4.5, 8.5); g.quadraticCurveTo(8.5, 8.5, 9, 13); g.closePath(); g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(7, 0, 7, 5.5, 2); g.fill(); g.beginPath(); g.moveTo(8.5, 5); g.lineTo(8, 7.5); g.lineTo(10.5, 5); g.fill(); g.fillStyle = '#2a3a50'; for (const x of [8.5, 10.5, 12.5]) g.fillRect(x - 0.5, 2.5, 1, 1); }
    else if (k === 'preso') { // alguien detrás de los barrotes
      g.fillStyle = '#f0d0a0'; g.beginPath(); g.arc(7, 6, 2.4, 0, TAU); g.fill(); g.beginPath(); g.moveTo(3, 13); g.quadraticCurveTo(3.4, 9, 7, 9); g.quadraticCurveTo(10.6, 9, 11, 13); g.closePath(); g.fill();
      g.fillStyle = c; g.fillRect(0, 0, 14, 2); g.fillRect(0, 12, 14, 2); for (const x of [0, 4, 9, 13]) g.fillRect(x, 1, 1, 12); g.fillStyle = '#8a5a20'; g.fillRect(0, 13, 14, 1); }
    else if (k === 'eclipse') { g.beginPath(); g.arc(7, 7, 5.5, 0, TAU); g.fill(); g.fillStyle = '#14081e'; g.beginPath(); g.arc(7.6, 6.6, 4.3, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(2, 8, 1, 2); g.fillStyle = c; for (const [x, y] of [[6, 0], [0, 6], [13, 7], [7, 13], [1, 1], [12, 12]]) g.fillRect(x, y, 1, 1); }
    else if (k === 'festival') { g.fillStyle = '#e8403a'; g.beginPath(); g.ellipse(7, 7.4, 4.6, 4.4, 0, 0, TAU); g.fill(); g.fillStyle = c; g.fillRect(4, 2, 6, 2); g.fillRect(4, 11, 6, 1); g.fillRect(6, 0, 2, 2); g.fillRect(6, 12, 2, 2); g.fillStyle = '#ffb0a0'; g.fillRect(4, 6, 1, 3); g.fillStyle = '#a02020'; g.fillRect(7, 4, 1, 7); }
    else if (k === 'tormenta') { g.fillStyle = '#a8b8d0'; g.beginPath(); g.arc(4.5, 5, 3, 0, TAU); g.arc(8.5, 4, 3.6, 0, TAU); g.arc(11, 6, 2.4, 0, TAU); g.fill(); g.fillRect(3, 5, 9, 3); g.fillStyle = '#ffe45a'; g.beginPath(); g.moveTo(8, 7); g.lineTo(4.5, 11); g.lineTo(7, 11); g.lineTo(5.5, 14); g.lineTo(10, 10); g.lineTo(7.6, 10); g.lineTo(9.5, 7); g.closePath(); g.fill(); g.fillStyle = c; g.fillRect(2, 10, 1, 2); g.fillRect(11, 10, 1, 2); }
    else if (k === 'rest') { g.fillStyle = '#6a8aa8'; g.beginPath(); g.ellipse(7, 11, 6.5, 2.6, 0, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(7, 10.5, 5, 1.8, 0, 0, TAU); g.fill(); g.fillRect(6, 4, 2, 6);
      g.lineWidth = 1.2; g.beginPath(); g.moveTo(7, 4); g.quadraticCurveTo(3, 2, 2.5, 8); g.moveTo(7, 4); g.quadraticCurveTo(11, 2, 11.5, 8); g.stroke(); g.fillStyle = '#ffffff'; g.fillRect(6, 1, 2, 2); }
    else if (k === 'secret') { g.lineWidth = 1.4; g.beginPath(); g.ellipse(7, 7, 6, 3.6, 0, 0, TAU); g.stroke(); g.beginPath(); g.arc(7, 7, 2.2, 0, TAU); g.fill(); }
    else if (k === 'sotano') { for (let i = 0; i < 4; i++) g.fillRect(2 + i * 2, 3 + i * 2.5, 10 - i * 2, 2); g.fillStyle = '#ffb040'; g.fillRect(11, 2, 2, 5); g.fillStyle = '#ffe080'; g.fillRect(11, 0, 2, 2); }
    else if (k === 'camp') { g.fillStyle = '#7a4a20'; g.fillRect(2, 11, 10, 2); g.fillStyle = c; g.beginPath(); g.moveTo(7, 2); g.quadraticCurveTo(12, 8, 7, 11); g.quadraticCurveTo(2, 8, 7, 2); g.fill(); g.fillStyle = '#ffe080'; g.fillRect(6, 7, 2, 3); }
    else if (k === 'boss') { g.fillStyle = '#e8dcc0'; g.beginPath(); g.ellipse(7, 7, 4.5, 4.5, 0, 0, TAU); g.fill(); g.fillRect(4, 9, 6, 3); g.fillStyle = '#ffd24a'; g.beginPath(); g.moveTo(3, 5); g.lineTo(0, 0); g.lineTo(5, 3); g.fill(); g.beginPath(); g.moveTo(11, 5); g.lineTo(14, 0); g.lineTo(9, 3); g.fill(); g.fillStyle = '#2a1010'; g.fillRect(4, 6, 2, 2); g.fillRect(8, 6, 2, 2); }
    else if (k === 'final') { for (let k2 = 0; k2 < 7; k2++) { const a = k2 / 7 * TAU - PI / 2, r = k2 % 2 ? 2.6 : 6.5; g.lineTo(7 + Math.cos(a) * 6.5, 7 + Math.sin(a) * 6.5); g.lineTo(7 + Math.cos(a + TAU / 14) * 2.6, 7 + Math.sin(a + TAU / 14) * 2.6); void r; } g.closePath(); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(6, 6, 2, 2); }
    else if (k === 'reto') { g.lineWidth = 1.4; g.beginPath(); g.moveTo(3, 1); g.lineTo(11, 1); g.lineTo(3, 13); g.lineTo(11, 13); g.closePath(); g.stroke(); g.fillRect(5, 10, 4, 2); g.fillRect(6, 4, 2, 2); }
    else if (k === 'ambulante') { g.beginPath(); g.ellipse(7, 9, 5, 3.4, 0, 0, TAU); g.fill(); g.fillRect(9, 3, 2, 6); g.fillRect(10, 2, 3, 2); g.fillRect(4, 11, 1, 3); g.fillRect(9, 11, 1, 3); g.fillRect(5, 5, 3, 2); }
    else if (k === 'fortuna') { g.lineWidth = 1.2; g.beginPath(); g.moveTo(7, 0.5); g.lineTo(13.5, 7); g.lineTo(7, 13.5); g.lineTo(0.5, 7); g.closePath(); g.stroke(); g.beginPath(); g.ellipse(7, 7, 4, 2.4, 0, 0, TAU); g.fill(); g.fillStyle = '#1a0420'; g.beginPath(); g.arc(7, 7, 1.4, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(6, 6, 1, 1); }
    else if (k === 'subida') { g.beginPath(); g.moveTo(7, 0); g.lineTo(13, 7); g.lineTo(9, 7); g.lineTo(9, 13); g.lineTo(5, 13); g.lineTo(5, 7); g.lineTo(1, 7); g.closePath(); g.fill(); }
  }, { dither: 0, outline: 'dark' }));
  // yunque del herrero con su fuego
  const anvil = () => get('anvil', () => Pix.bake(36, 26, g => { g.translate(18, 24);
    g.fillStyle = C('wood', 1); g.fillRect(-8, -8, 16, 8); g.fillStyle = C('wood', 3); g.fillRect(-8, -8, 16, 2);
    g.fillStyle = C('steel', 1); g.beginPath(); g.moveTo(-14, -16); g.lineTo(10, -16); g.quadraticCurveTo(17, -15, 16, -12); g.lineTo(6, -12); g.lineTo(4, -8); g.lineTo(-6, -8); g.lineTo(-8, -12); g.lineTo(-14, -12); g.closePath(); g.fill();
    g.fillStyle = C('steel', 4); g.fillRect(-14, -16, 24, 2); g.fillStyle = '#ff8a3a'; g.fillRect(-3, -18, 7, 2); g.fillStyle = '#ffe080'; g.fillRect(-1, -18, 3, 1);
  }, { pal: Pal.set('wood', 'steel').concat([[255, 138, 58], [255, 224, 128]]), dither: 0, outline: true, rim: 0.3 }));
  /* ---------- el telar de cintura de la tejedora (los Andes) ----------
     un poste con su travesaño y madejas teñidas colgando; la urdimbre tendida hasta la barra del pecho,
     la parte ya tejida con franjas y rombos (pallay), los palos de lizo; adelante tres ollas de tinte
     y una canasta con ovillos. El vapor de las ollas lo pone la sala (Habitantes). */
  const loom = () => get('loom', () => Pix.bake(92, 60, g => { g.translate(46, 56);
    // la urdimbre: hilos crudos del poste a la barra
    const A = [-34, -34], Bp = [18, -16], N = 9;
    for (let k = 0; k < N; k++) { const o = (k - (N - 1) / 2) * 1.1; g.strokeStyle = C('linen', k % 2 ? 4 : 3); g.lineWidth = 1; g.beginPath(); g.moveTo(A[0], A[1] + o * 0.8); g.lineTo(Bp[0], Bp[1] + o * 1.15); g.stroke(); }
    // lo ya tejido (de la barra hacia atrás): franjas a lo largo y rombos en la del medio
    const T0 = 0.48, P = t => [lerp(A[0], Bp[0], t), lerp(A[1], Bp[1], t)], h0 = 5.2, h1 = 6.1;
    const S = ['weave', 'weave2', 'hair', 'weave', 'jade', 'weave2', 'weave'];
    for (let k = 0; k < S.length; k++) { const a = P(T0), b = P(1), fa = (k / S.length - 0.5) * 2, fb = ((k + 1) / S.length - 0.5) * 2;
      g.fillStyle = C(S[k], S[k] === 'hair' ? 1 : 3); g.beginPath(); g.moveTo(a[0], a[1] + fa * h0); g.lineTo(b[0], b[1] + fa * h1); g.lineTo(b[0], b[1] + fb * h1); g.lineTo(a[0], a[1] + fb * h0); g.closePath(); g.fill(); }
    for (let t = T0 + 0.04; t < 0.98; t += 0.075) { const p = P(t); g.fillStyle = C('weave2', 5); g.fillRect(Math.round(p[0]), Math.round(p[1]) - 1, 1, 1); g.fillRect(Math.round(p[0]) - 1, Math.round(p[1]), 3, 1); g.fillRect(Math.round(p[0]), Math.round(p[1]) + 1, 1, 1); g.fillStyle = C('weave', 1); g.fillRect(Math.round(p[0]), Math.round(p[1]), 1, 1); }
    { const p = P(T0); g.fillStyle = C('bone', 5); g.fillRect(Math.round(p[0]), Math.round(p[1]) - 6, 1, 12); }
    // palos de lizo y la barra del pecho
    for (const t of [0.22, 0.34]) { const p = P(t); g.fillStyle = C('wood', 2); g.fillRect(Math.round(p[0]), Math.round(p[1]) - 7, 2, 13); g.fillStyle = C('wood', 4); g.fillRect(Math.round(p[0]), Math.round(p[1]) - 7, 1, 13); }
    g.fillStyle = C('wood', 2); g.fillRect(Bp[0], Bp[1] - 8, 3, 16); g.fillStyle = C('wood', 4); g.fillRect(Bp[0], Bp[1] - 8, 1, 16);
    g.strokeStyle = C('leather', 2); g.lineWidth = 2; g.beginPath(); g.moveTo(Bp[0] + 2, Bp[1] - 7); g.quadraticCurveTo(Bp[0] + 12, Bp[1] - 2, Bp[0] + 2, Bp[1] + 7); g.stroke();
    // el poste con su travesaño y las madejas
    g.fillStyle = C('wood', 1); g.fillRect(-38, -50, 5, 50); g.fillStyle = C('wood', 3); g.fillRect(-38, -50, 2, 50);
    g.fillStyle = C('wood', 2); g.fillRect(-44, -50, 22, 3); g.fillStyle = C('wood', 4); g.fillRect(-44, -50, 22, 1);
    [['weave', -42], ['weave2', -30], ['lapis', -25]].forEach(([c, x]) => { g.fillStyle = C(c, 2); g.beginPath(); g.ellipse(x, -40, 2.2, 7, 0, 0, TAU); g.fill(); g.fillStyle = C(c, 4); g.fillRect(x - 1, -45, 1, 10); g.fillStyle = C(c, 1); g.fillRect(x - 2, -34, 5, 1); });
    g.fillStyle = C('stone', 2); g.fillRect(-42, -2, 13, 3);
    // las ollas de tinte (rojo de cochinilla, azul de añil, amarillo de q'olle)
    [['weave', -24], ['lapis', -12], ['weave2', 0]].forEach(([c, x], i) => { const y = i === 1 ? -1 : 0;
      g.fillStyle = C('clay', 1); g.beginPath(); g.ellipse(x, y - 5, 6.4, 5.6, 0, 0, TAU); g.fill(); g.fillStyle = C('clay', 3); g.beginPath(); g.ellipse(x - 1.4, y - 6, 4.2, 4, 0, 0, TAU); g.fill();
      g.fillStyle = C('clay', 4); g.fillRect(x - 5, y - 11, 10, 2); g.fillStyle = C(c, 2); g.beginPath(); g.ellipse(x, y - 11, 4.4, 1.6, 0, 0, TAU); g.fill(); g.fillStyle = C(c, 4); g.fillRect(x - 2, y - 12, 3, 1);
      g.fillStyle = C(c, 3); g.fillRect(x + 3, y - 9, 1, 3); });
    // la canasta con ovillos
    g.fillStyle = C('straw', 1); g.beginPath(); g.ellipse(32, -4, 9, 5, 0, 0, TAU); g.fill(); g.fillStyle = C('straw', 3); g.fillRect(23, -9, 18, 6); g.fillStyle = C('straw', 2); for (let x = 24; x < 41; x += 3) g.fillRect(x, -9, 1, 6);
    [['weave', 27], ['jade', 32], ['weave2', 37], ['lapis', 31]].forEach(([c, x], i) => { const y = i === 3 ? -15 : -11; g.fillStyle = C(c, 2); g.beginPath(); g.arc(x, y, 3.2, 0, TAU); g.fill(); g.fillStyle = C(c, 4); g.fillRect(x - 2, y - 1, 3, 1); g.fillRect(x - 1, y - 2, 2, 1); });
  }, { pal: Pal.set('wood', 'linen', 'weave', 'weave2', 'jade', 'lapis', 'hair', 'bone', 'leather', 'clay', 'straw', 'stone'), dither: 0.12, outline: true, rim: 0.35 }));
  /* ---------- el armero de la maestra (Persia) ----------
     bastidor de madera tallada con un arco apuntado y azulejos; una lanza, la maza con cabeza de toro
     (la gorz de Rostam), un sable en su vaina y un arco colgados; un escudo redondo (sipar) apoyado, y el
     poste de práctica con su muñeco de paja y un yelmo viejo. */
  const armory = () => get('armory', () => Pix.bake(84, 66, g => { g.translate(42, 62);
    // el bastidor
    g.fillStyle = C('wood', 1); g.fillRect(-34, -46, 4, 46); g.fillRect(4, -46, 4, 46); g.fillStyle = C('wood', 3); g.fillRect(-34, -46, 1, 46); g.fillRect(4, -46, 1, 46);
    g.fillStyle = C('wood', 2); g.beginPath(); g.moveTo(-36, -44); g.lineTo(-36, -48); g.quadraticCurveTo(-13, -58, 10, -48); g.lineTo(10, -44); g.quadraticCurveTo(-13, -52, -36, -44); g.closePath(); g.fill();
    g.fillStyle = C('turq', 3); for (let x = -30; x < 6; x += 5) g.fillRect(x, -50 + Math.abs(x + 13) * 0.12, 2, 2); g.fillStyle = C('gold', 4); g.fillRect(-14, -54, 2, 2);
    g.fillStyle = C('wood', 2); g.fillRect(-36, -30, 46, 3); g.fillRect(-36, -12, 46, 3); g.fillStyle = C('wood', 4); g.fillRect(-36, -30, 46, 1); g.fillRect(-36, -12, 46, 1);
    // la lanza
    g.fillStyle = C('wood', 3); g.fillRect(-28, -60, 2, 60); g.fillStyle = C('steel', 4); g.beginPath(); g.moveTo(-27, -66); g.lineTo(-24.5, -58); g.lineTo(-29.5, -58); g.closePath(); g.fill(); g.fillStyle = C('wool', 3); g.fillRect(-29, -57, 4, 2);
    // la maza con cabeza de toro
    g.fillStyle = C('wood', 2); g.fillRect(-19, -40, 2, 38); g.fillStyle = C('steel', 3); g.beginPath(); g.ellipse(-18, -42, 4, 3.4, 0, 0, TAU); g.fill(); g.fillStyle = C('steel', 5); g.fillRect(-20, -44, 2, 1);
    g.fillStyle = C('steel', 4); g.fillRect(-23, -46, 2, 3); g.fillRect(-15, -46, 2, 3); g.fillStyle = C('gold', 4); g.fillRect(-19, -38, 2, 1);
    // el sable en su vaina, en diagonal
    g.strokeStyle = C('leather', 1); g.lineWidth = 3; g.beginPath(); g.moveTo(-10, -4); g.quadraticCurveTo(-11, -22, -2, -36); g.stroke(); g.strokeStyle = C('gold', 4); g.lineWidth = 1; g.beginPath(); g.moveTo(-11, -14); g.lineTo(-8, -14); g.moveTo(-9, -26); g.lineTo(-6, -26); g.stroke();
    g.fillStyle = C('gold', 4); g.fillRect(-4, -40, 6, 2); g.fillStyle = C('leather', 2); g.fillRect(-1, -45, 2, 5); g.fillStyle = C('gold', 5); g.fillRect(-1, -46, 2, 1);
    // el arco colgado del travesaño
    g.strokeStyle = C('wood', 3); g.lineWidth = 1.6; g.beginPath(); g.moveTo(2, -29); g.quadraticCurveTo(-4, -20, 2, -12); g.stroke(); g.strokeStyle = C('bone', 4); g.lineWidth = 0.6; g.beginPath(); g.moveTo(2, -29); g.lineTo(2, -12); g.stroke();
    // el escudo redondo (sipar), apoyado adelante
    const sx = 13, sy = -11; g.fillStyle = C('gold', 2); g.beginPath(); g.ellipse(sx, sy, 9.6, 10.4, 0, 0, TAU); g.fill(); g.fillStyle = C('turq', 2); g.beginPath(); g.ellipse(sx, sy, 8, 8.8, 0, 0, TAU); g.fill();
    g.fillStyle = C('turq', 4); g.beginPath(); g.ellipse(sx - 1.5, sy - 2, 5, 5, 0, 0, TAU); g.fill(); g.strokeStyle = C('gold', 4); g.lineWidth = 1; for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; g.beginPath(); g.moveTo(sx + Math.cos(a) * 3, sy + Math.sin(a) * 3.3); g.lineTo(sx + Math.cos(a) * 7, sy + Math.sin(a) * 7.6); g.stroke(); }
    g.fillStyle = C('gold', 5); g.beginPath(); g.arc(sx, sy, 2.4, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(sx - 1, sy - 2, 1, 1);
    // el poste de práctica: palo, brazos, muñeco de paja atado y un yelmo viejo
    g.fillStyle = C('wood', 1); g.fillRect(29, -44, 3, 44); g.fillStyle = C('wood', 3); g.fillRect(29, -44, 1, 44); g.fillStyle = C('wood', 2); g.fillRect(21, -34, 19, 2);
    g.fillStyle = C('straw', 2); g.beginPath(); g.ellipse(30.5, -26, 6, 9, 0, 0, TAU); g.fill(); g.fillStyle = C('straw', 4); g.beginPath(); g.ellipse(29, -28, 3.6, 6, 0, 0, TAU); g.fill();
    g.fillStyle = C('leather', 2); g.fillRect(24, -30, 13, 2); g.fillRect(24, -22, 13, 2); g.fillStyle = C('straw', 4); g.fillRect(36, -27, 2, 1); g.fillRect(23, -20, 2, 1);
    g.fillStyle = C('steel', 2); g.beginPath(); g.moveTo(25.5, -44); g.quadraticCurveTo(25.5, -51, 30.5, -53); g.quadraticCurveTo(35.5, -51, 35.5, -44); g.closePath(); g.fill(); g.fillStyle = C('steel', 4); g.fillRect(27, -50, 2, 4); g.fillStyle = C('gold', 3); g.fillRect(25, -45, 11, 1);
    g.fillStyle = C('stone', 2); g.fillRect(-38, -2, 76, 2);
  }, { pal: Pal.set('wood', 'steel', 'gold', 'turq', 'leather', 'straw', 'wool', 'bone', 'stone'), dither: 0.12, outline: true, rim: 0.4 }));
  /* ---------- el corral de la cuidadora (dos partes: el fondo con la paja, el bebedero y la percha; y la cerca de adelante con su puerta)
     así las mascotas que no van con nadie se ven adentro, entre las dos ---------- */
  const corral = part => get('corral' + part, () => Pix.bake(104, 54, g => { g.translate(52, 50);
    const post = (x, y, h) => { g.fillStyle = C('wood', 1); g.fillRect(x - 2, y - h, 4, h); g.fillStyle = C('wood', 3); g.fillRect(x - 2, y - h, 1, h); g.fillStyle = C('wood', 4); g.fillRect(x - 2, y - h, 4, 1); };
    const rail = (x0, y0, x1, y1) => { g.strokeStyle = C('wood', 2); g.lineWidth = 2.4; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = C('wood', 4); g.lineWidth = 0.8; g.beginPath(); g.moveTo(x0, y0 - 1); g.lineTo(x1, y1 - 1); g.stroke(); };
    if (part === 'back') {
      g.fillStyle = C('straw', 1); g.beginPath(); g.moveTo(-46, -34); g.lineTo(46, -34); g.lineTo(50, -2); g.lineTo(-50, -2); g.closePath(); g.fill();
      for (let i = 0; i < 90; i++) { const x = -46 + (i * 37 % 92), y = -32 + (i * 13 % 30); g.fillStyle = C('straw', 2 + (i % 3)); g.fillRect(x, y, 2 + (i % 2), 1); }
      for (const x of [-46, -15, 15, 46]) post(x, -32, 16); rail(-46, -44, 46, -44); rail(-46, -38, 46, -38);
      post(-48, -2, 14); post(48, -2, 14); rail(-46, -44, -48, -14); rail(46, -44, 48, -14);
      // percha para los que vuelan y el bebedero
      g.fillStyle = C('wood', 2); g.fillRect(-32, -48, 2, 18); g.fillRect(-38, -48, 14, 2); g.fillStyle = C('wood', 4); g.fillRect(-38, -48, 14, 1);
      g.fillStyle = C('wood', 1); g.fillRect(22, -16, 18, 6); g.fillStyle = C('lapis', 3); g.fillRect(23, -16, 16, 2); g.fillStyle = C('lapis', 5); g.fillRect(25, -16, 4, 1);
      g.fillStyle = C('clay', 2); g.beginPath(); g.ellipse(-8, -12, 5, 2.4, 0, 0, TAU); g.fill(); g.fillStyle = C('straw', 4); g.fillRect(-11, -14, 6, 1); }
    else { for (const x of [-48, -20, 20, 48]) post(x, 0, 14); rail(-48, -11, -24, -11); rail(-48, -5, -24, -5); rail(20, -11, 48, -11); rail(20, -5, 48, -5);
      // la puerta abierta (de tablas, con su cruz)
      g.fillStyle = C('wood', 2); g.beginPath(); g.moveTo(-20, -12); g.lineTo(-4, -18); g.lineTo(-4, -6); g.lineTo(-20, -1); g.closePath(); g.fill(); g.strokeStyle = C('wood', 4); g.lineWidth = 1; g.beginPath(); g.moveTo(-20, -12); g.lineTo(-4, -6); g.moveTo(-20, -1); g.lineTo(-4, -18); g.stroke();
      g.fillStyle = C('steel', 3); g.fillRect(-21, -10, 2, 2); g.fillRect(-21, -4, 2, 2);
      // runa tallada en el poste (el Norte)
      g.fillStyle = '#7ff0ff'; g.fillRect(48, -9, 1, 4); g.fillRect(47, -8, 1, 1); g.fillRect(49, -7, 1, 1); }
  }, { pal: Pal.set('wood', 'straw', 'lapis', 'clay', 'steel').concat([[127, 240, 255]]), dither: 0.12, outline: true, rim: 0.35 }));
  return { get, stall, person, PEOPLE, anvil, loom, armory, corral, chest, heap, urn, pedestal, item, fountain, altar, cage, spikes, bowl, table, sign, SIGN_COL };
})();
