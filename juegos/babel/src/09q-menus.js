/* =========================================================================
   LOS MENÚS (fase 13) — portada, elegir oficio, partidas y pausa, con las
   piezas de IU sobre la escena de la Portada. Aquí solo se mide y se dibuja;
   qué pasa al tocar lo decide Main (10-main).
   `lay(stage, st)` devuelve lo tocable en px css ({ id, x, y, w, h, … } con
   la esquina de arriba a la izquierda) y `draw(ctx, stage, st)` lo pinta.
   st: { embedded, online, two, picker, picks, sel, socio, msel, lsel,
         lscroll, delId, t (segundos desde que se abrió la pantalla) }
   ========================================================================= */
const Menus = (() => {
  const KINDS = ['guard', 'arch', 'alch', 'dancer'];
  const OF = {
    guard: { r: 'Aguanta adelante y cubre al otro', a: 'Lanza y escudo', e: 'Muro de escudo: para los golpes', p: 'Salto desde el escudo', q: [4, 2, 2, 5] },
    arch: { r: 'Pega desde lejos, sin dejarse tocar', a: 'Arco; mantén para cargar', e: 'Lluvia de flechas en un círculo', p: 'Marca a una criatura para los dos', q: [3, 5, 4, 2] },
    alch: { r: 'Controla el suelo y cura', a: 'Frascos que dejan charcos', e: 'Caldero que cura a los dos', p: 'Cubre al otro de cristal', q: [3, 4, 2, 3] },
    dancer: { r: 'La más veloz: entra, corta y sale', a: 'Dos espadas, golpes seguidos', e: 'Torbellino que lo barre todo', p: 'Lanza al otro contra el grupo', q: [4, 1, 5, 2] },
  };
  const FURIA = { guard: 'Cae con el escudo sobre el otro', arch: 'Andanada de seis flechas', alch: 'Se cubre de cristal y llueven frascos', dancer: 'Salto con las dos espadas' };
  const Q = [['fuerza', 'Fuerza', '#ff8a5a'], ['alcance', 'Alcance', '#7fd0ff'], ['rapidez', 'Rapidez', '#a8f07a'], ['aguante', 'Aguante', '#6a9aff']];
  const MODO = { solo: ['maquina', 'Con la máquina'], dos: ['dos', 'Dos en un aparato'], linea: ['linea', 'En línea'] };
  const WN = { babilonia: 'Babilonia', egipto: 'Egipto', angkor: 'Angkor', andes: 'Los Andes', norte: 'Escandinavia', persia: 'Persia', cima: 'La Cima' }, WK = Object.keys(WN);
  const worldOf = p => WK[clamp((p.piso || 1) - 1, 0, 6)];
  const sat = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0, sal = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sal')) || 0;
  const M = () => clamp(Math.min(innerWidth / 844, innerHeight / 390), 0.78, 2);

  /* ---------- medidas ---------- */
  function lay(stage, st) {
    const W = innerWidth, H = innerHeight, m = M(), out = [];
    if (stage === 1) { // portada: botones apilados bajo el título
      const L = Partidas.all(), ids = L.length ? ['seguir', 'nueva', 'dos', 'partidas', 'modos'] : ['nueva', 'dos', 'modos'], nf = Album.fotos().length, h = (L.length ? 33 : 40) * m, gap = 7 * m, w = Math.min(236 * m, W * 0.4), cx = Math.max(W * 0.25, sal() + 16 + w / 2), y0 = H * 0.46;
      const T = { seguir: ['Seguir', L.length > 1 ? 'Elige cuál de tus ' + L.length + ' partidas' : L.length ? Partidas.lugar(L[0]) + ' · ' + Game.NAMES[L[0].kinds[0]] : ''], nueva: [L.length ? 'Nueva partida' : 'Jugar', L.length ? '' : 'Con un compañero de la máquina'], dos: [Hud.touch ? 'Dos en este celular' : 'Dos en este teclado', L.length ? '' : 'Cada uno con su lado'], partidas: ['Partidas', L.length + (L.length === 1 ? ' guardada' : ' guardadas')], modos: ['La torre de la semana y más', ''] };
      let y = y0; ids.forEach((id, i) => { const hh = id === 'seguir' ? h * 1.2 : h, half = L.length && (i === 2 || i === 3), w1 = w * 0.6 - gap / 2; out.push({ id, x: cx - w / 2 + (half && i === 3 ? w1 + gap : 0), y, w: half ? (i === 3 ? w - w1 - gap : w1) : w, h: hh, s: T[id][0], sub: T[id][1], main: i === 0, k: i }); if (!(half && i === 2)) y += hh + gap; });
      out.push({ id: 'opciones', x: W - 12 - (nf || L.length ? 224 : 112) * m, y: 10 + sat(), w: 112 * m, h: 34 * m, s: 'Opciones', k: ids.length + (nf || L.length ? 1 : 0) });
      if (nf || L.length) out.push({ id: 'album', x: W - 12 - 104 * m, y: 10 + sat(), w: 104 * m, h: 34 * m, s: 'Álbum', k: ids.length });
      { const o = out.find(b => b.id === 'opciones'); out.push({ id: 'wiki', x: o.x - 42 * m, y: 10 + sat(), w: 34 * m, h: 34 * m, s: '?' }); } // la wiki (otra pestaña), sin número de tecla para no cambiar el orden del menú
      if (st.embedded && !st.online) out.push({ id: 'hub', x: 12 + sal(), y: 10 + sat(), w: 104, h: 30, s: '⌂ GameHub' });
      return out;
    }
    if (stage === 8) { const F = Opciones.filas(), w = Math.min(470 * m, W * 0.92), fh = Math.min(43 * m, (H * 0.9 - 112 * m) / F.length), h = 74 * m + fh * F.length + 52 * m, x = W / 2 - w / 2, y = Math.max(8, H / 2 - h / 2); out.push({ id: 'ventana', x, y, w, h, quieto: true });
      F.forEach((f, i) => { const fy = y + 66 * m + i * fh; out.push({ id: 'fila', k: f.k, f, i, x: x + 20 * m, y: fy, w: w - 40 * m, h: fh - 5 * m, quieto: true }); if (f.tipo === 'barra') out.push({ id: 'op', k: f.k, barra: 1, x: x + w - 226 * m, y: fy, w: 200 * m, h: fh - 5 * m }); else out.push({ id: 'op', k: f.k, x: x + w - 226 * m, y: fy, w: 200 * m, h: fh - 5 * m, s: f.valor }); });
      out.push({ id: 'volver', x: W / 2 - 80 * m, y: y + h - 46 * m, w: 160 * m, h: 35 * m, s: 'Listo', main: true }); return out; }
    if (stage === 7) { // otros modos: dos tableros lado a lado
      const tw = Math.min(W * 0.94 - sal() * 2, 1000 * Math.max(1, m * 0.8)), g = 14 * m, pw = (tw - g) / 2, x0 = W / 2 - tw / 2, y = H * 0.165, h = H * 0.67, by = H * 0.955 - 38 * m;
      out.push({ id: 'tabla1', x: x0, y, w: pw, h, quieto: true }, { id: 'tabla2', x: x0 + pw + g, y, w: pw, h, quieto: true });
      out.push({ id: 'menos', x: x0 + 18 * m, y: y + h * 0.36, w: 34 * m, h: 44 * m, s: '‹', off: (st.modoPiso || 1) <= 1 }, { id: 'mas', x: x0 + pw - 52 * m, y: y + h * 0.36, w: 34 * m, h: 44 * m, s: '›', off: (st.modoPiso || 1) >= Math.min(5, Modos.alcance()) });
      out.push({ id: 'corto', x: x0 + pw / 2 - 100 * m, y: y + h - 50 * m, w: 200 * m, h: 36 * m, s: 'Subir tres pisos', main: true }, { id: 'semana', x: x0 + pw + g + pw / 2 - 100 * m, y: y + h - 50 * m, w: 200 * m, h: 36 * m, s: 'Subir la de esta semana', main: true });
      out.push({ id: 'volver', x: x0, y: by, w: 110 * m, h: 36 * m, s: 'Volver' }, { id: 'quien', x: x0 + tw - 250 * m, y: by, w: 250 * m, h: 36 * m, s: st.modoDos ? (Hud.touch ? 'Dos en este celular' : 'Dos en este teclado') : 'Con la máquina' });
      return out; }
    if (stage === 2) { // cuatro nichos a la izquierda y la hoja del oficio a la derecha
      const x0 = Math.max(16, sal() + 8), full = Math.min(W - x0 * 2, 1180 * Math.max(1, m * 0.8)), x1 = (W - full) / 2, pw = full * 0.33, gap = 9 * m, nw = (full - pw - gap * 4) / 4, y = H * 0.17, nh = H * 0.79 - 46 * m;
      KINDS.forEach((k, i) => out.push({ id: 'of', k, i, x: x1 + i * (nw + gap), y, w: nw, h: nh }));
      const px = x1 + 4 * (nw + gap); out.push({ id: 'hoja', x: px, y, w: pw, h: H * 0.79 - 46 * m, quieto: true });
      const by = H * 0.96 - 40 * m; out.push({ id: 'volver', x: x1, y: by, w: 104 * m, h: 38 * m, s: 'Volver' });
      if (!st.two) out.push({ id: 'socio', x: x1 + 4 * (nw + gap) - gap - 236 * m, y: by, w: 236 * m, h: 38 * m });
      out.push({ id: 'elegir', x: px, y: by, w: pw, h: 38 * m, s: st.duelo ? (st.picker ? '¡A pelear!' : 'Listo') : st.two && !st.picker ? 'Elegir para J1' : st.two ? 'Elegir para J2' : 'Subir la torre', main: true });
      return out;
    }
    if (stage === 3 || stage === 5) { // tarjetas ilustradas de lado a lado
      const items = (stage === 5 ? [{ nueva: true }].concat(Partidas.all().filter(p => p.mode === 'linea')) : [{ nueva: true }].concat(Partidas.all()));
      const cw = 226 * m, ch = H * 0.64, gap = 14 * m, vis = Math.max(1, Math.floor((W - 90 * m + gap) / (cw + gap))), y = H * 0.185; out.items = items; out.vis = vis; st.lscroll = clamp(st.lscroll, 0, Math.max(0, items.length - vis));
      const n = Math.min(vis, items.length), x0 = W / 2 - (n * cw + (n - 1) * gap) / 2, pos = st.lpos == null ? st.lscroll : st.lpos; out.paso = cw + gap; out.max = Math.max(0, items.length - vis);
      // (la lista sigue al dedo: «pos» es dónde va, en tarjetas; la que entra o sale por un lado aparece o se desvanece)
      for (let i = Math.max(0, Math.floor(pos) - 1); i < Math.min(items.length, Math.ceil(pos) + vis + 1); i++) { const it = items[i], al = clamp(1 - Math.max(0, pos - i, i - pos - vis + 1) * 1.5, 0, 1), x = x0 + (i - pos) * (cw + gap); if (al < 0.03 && out.max) continue; out.push({ id: 'card', it, i, al: out.max ? al : 1, x, y, w: cw, h: ch }); if (!it.nueva && stage === 3) out.push({ id: 'borrar', it, i, al: out.max ? al : 1, x: x + cw - 35 * m, y: y + 6 * m, w: 29 * m, h: 27 * m }); }
      const by = H * 0.96 - 38 * m; out.push({ id: stage === 5 ? 'sala' : 'volver', x: W / 2 - 80 * m, y: by, w: 160 * m, h: 36 * m, s: stage === 5 ? 'Volver a la sala' : 'Volver' });
      if (items.length > vis) { out.push({ id: 'antes', x: Math.max(6, x0 - 40 * m), y: y + ch / 2 - 26 * m, w: 32 * m, h: 52 * m, s: '‹', off: st.lscroll <= 0 }); out.push({ id: 'mas', x: Math.min(W - 38 * m, x0 + n * cw + (n - 1) * gap + 8 * m), y: y + ch / 2 - 26 * m, w: 32 * m, h: 52 * m, s: '›', off: st.lscroll >= items.length - vis }); }
      return out;
    }
    if (stage === 4) out.push({ id: 'opciones', x: W / 2 - 60 * m, y: H / 2 + (Game.G.duel ? 108 : 130) * m, w: 120 * m, h: 30 * m, s: 'Opciones' });
    if (stage === 4 && Game.G.duel) { const w = 300 * m, h = 190 * m, x = W / 2 - w / 2, y = H / 2 - h / 2 + 6 * m, bw = w - 64 * m, bx = W / 2 - bw / 2; out.push({ id: 'ventana', x, y, w, h, quieto: true }, { id: 'seguir', x: bx, y: y + 90 * m, w: bw, h: 38 * m, s: 'Seguir peleando', main: true }, { id: 'salir', x: bx, y: y + 135 * m, w: bw, h: 34 * m, s: st.online ? 'Volver a la sala' : Game.G.duel.modo === 'practica' ? 'Volver al campamento' : 'Salir del duelo' }); return out; }
    if (stage === 4) { const w = 300 * m, h = 236 * m, x = W / 2 - w / 2, y = H / 2 - h / 2 + 6 * m; out.push({ id: 'ventana', x, y, w, h, quieto: true });
      const bw = w - 64 * m, bx = W / 2 - bw / 2; out.push({ id: 'seguir', x: bx, y: y + 92 * m, w: bw, h: 38 * m, s: 'Seguir jugando', main: true }, { id: 'mapa', x: bx, y: y + 137 * m, w: bw / 2 - 4 * m, h: 34 * m, s: 'El mapa' }, { id: 'mochila', x: bx + bw / 2 + 4 * m, y: y + 137 * m, w: bw / 2 - 4 * m, h: 34 * m, s: 'La mochila' }, { id: 'salir', x: bx, y: y + 178 * m, w: bw, h: 34 * m, s: st.online ? 'Volver a la sala' : 'Guardar y salir' }); }
    return out;
  }
  const hit = (stage, st, x, y) => { const L = lay(stage, st); let best = null; for (const b of L) if (!b.quieto && x >= b.x - 3 && x <= b.x + b.w + 3 && y >= b.y - 3 && y <= b.y + b.h + 3) best = !best || b.w * b.h < best.w * best.h ? b : best; return best; };

  /* ---------- la viñeta de un mundo: su puerta de verdad, recortada de la sala ---------- */
  const VW = 226, VH = 112, vig = new Map(); let pend = null;
  function vineta(w) { if (vig.has(w)) return vig.get(w); if (!pend) pend = w; return null; } // (se arma de a una por cuadro: no traba la lista)
  function tick() { if (!pend) return; const w = pend; pend = null; try { const R = Room.build('fight', 5, 1, w), c = Pix.canvas(VW, VH), g = c.getContext('2d'), ox = Math.round(R.RW / 2 - VW / 2), oy = 24; g.imageSmoothingEnabled = false; g.drawImage(R.bg, -ox, -oy);
      for (const p of R.props.slice().sort((a, b) => a.y - b.y)) if (p.img && p.img.width) g.drawImage(p.img, Math.round(p.x - p.ox - ox), Math.round(p.y - p.oy - oy));
      g.globalCompositeOperation = 'multiply'; const a = R.ambient || [150, 140, 170], k = v => Math.min(255, Math.round(v * 0.75 + 92)); g.fillStyle = `rgb(${k(a[0])},${k(a[1])},${k(a[2])})`; g.fillRect(0, 0, VW, VH); g.globalCompositeOperation = 'lighter'; const gl = g.createRadialGradient(VW / 2, VH * 0.62, 4, VW / 2, VH * 0.62, VW * 0.5); gl.addColorStop(0, 'rgba(255,190,110,0.34)'); gl.addColorStop(1, 'rgba(255,150,90,0)'); g.fillStyle = gl; g.fillRect(0, 0, VW, VH); g.globalCompositeOperation = 'source-over';
      const v = g.createLinearGradient(0, VH * 0.6, 0, VH); v.addColorStop(0, 'rgba(10,5,18,0)'); v.addColorStop(1, 'rgba(10,5,18,0.72)'); g.fillStyle = v; g.fillRect(0, 0, VW, VH); vig.set(w, c); } catch (e) { console.error(e); vig.set(w, Pix.canvas(VW, VH)); } }
  /* ---------- el nicho de un oficio: arco de ladrillo vidriado con filo de oro ---------- */
  function nicho(aw, ah, on, col) { return IU.get(`n|${aw}|${ah}|${on ? 1 : 0}|${col}`, () => { const k = Col.hex(col), q = mulberry(aw * 7 + ah), fr = 9, C = (n, i) => Pal.c(n, i);
    return Pix.bake(aw, ah, g => { const G = i => Col.str(Pal.R.gold[i]), bar = 34; // (bar: la placa del nombre, abajo)
      g.fillStyle = Col.str(IU.NEG); g.fillRect(0, 0, aw, ah); // ladrillo azul
      for (let y = 1, r = 0; y < ah - 1; y += 7, r++) for (let x = -(r % 2) * 7; x < aw; x += 14) { const t = q(); g.fillStyle = C('lapis', t < 0.2 ? 1 : t < 0.85 ? 2 : 3); g.fillRect(x + 1, y, 13, 6); g.fillStyle = C('lapis', 4); g.fillRect(x + 1, y, 13, 1); g.fillStyle = C('lapis', 0); g.fillRect(x + 1, y + 5, 13, 1); }
      const r = aw / 2 - fr, y0 = 12, yb = ah - bar, arch = e => { g.beginPath(); g.moveTo(fr - e, yb + (e ? 0 : 0)); g.lineTo(fr - e, y0 + r); g.ellipse(aw / 2, y0 + r, r + e, r + e, 0, PI, 0); g.lineTo(aw - fr + e, yb); g.closePath(); };
      arch(4); g.fillStyle = Col.str(IU.NEG); g.fill(); arch(3); g.fillStyle = G(on ? 5 : 3); g.fill(); arch(1.6); g.fillStyle = G(1); g.fill(); arch(0);
      const gr = g.createLinearGradient(0, y0, 0, yb); gr.addColorStop(0, '#0c0716'); gr.addColorStop(0.55, Col.str(Col.mix([26, 16, 44], k, on ? 0.3 : 0.1))); gr.addColorStop(1, Col.str(Col.mix([52, 34, 66], k, on ? 0.5 : 0.18))); g.fillStyle = gr; g.fill(); g.save(); g.clip();
      for (let b = 0; b < 3; b++) { g.fillStyle = `rgba(255,236,190,${on ? 0.1 : 0.04})`; g.beginPath(); g.moveTo(aw / 2 - 4 - b * 4, y0); g.lineTo(aw / 2 + 4 + b * 4, y0); g.lineTo(aw * 0.82 + b * 4, yb); g.lineTo(aw * 0.18 - b * 4, yb); g.closePath(); g.fill(); }
      g.fillStyle = C('stone' in Pal.R ? 'stone' : 'linen', 2); g.beginPath(); g.ellipse(aw / 2, yb - 5, aw * 0.36, 7, 0, 0, TAU); g.fill(); g.fillStyle = C('stone' in Pal.R ? 'stone' : 'linen', 4); g.beginPath(); g.ellipse(aw / 2, yb - 7, aw * 0.36, 6.4, 0, 0, TAU); g.fill(); g.strokeStyle = G(on ? 5 : 3); g.lineWidth = 1; g.beginPath(); g.ellipse(aw / 2, yb - 7, aw * 0.3, 5, 0, 0, TAU); g.stroke(); g.restore();
      // rosetas en las esquinas y la placa del nombre
      for (const x of [9, aw - 10]) { g.fillStyle = G(5); for (let j = 0; j < 8; j++) { g.beginPath(); g.ellipse(x + Math.cos(j * PI / 4) * 3, 10 + Math.sin(j * PI / 4) * 3, 1.5, 1.5, 0, 0, TAU); g.fill(); } g.fillStyle = C('crimson', 3); g.fillRect(x - 1, 9, 3, 3); }
      g.fillStyle = Col.str(IU.NEG); g.fillRect(0, yb, aw, bar); g.fillStyle = G(on ? 5 : 3); g.fillRect(1, yb + 1, aw - 2, 1); g.fillRect(1, ah - 3, aw - 2, 1); const g2 = g.createLinearGradient(0, yb, 0, ah); g2.addColorStop(0, on ? '#8a4a1e' : '#3a2a54'); g2.addColorStop(1, on ? '#4a2212' : '#1c1230'); g.fillStyle = g2; g.fillRect(2, yb + 3, aw - 4, bar - 7);
      g.fillStyle = G(on ? 6 : 4); g.fillRect(0, 0, aw, 1); g.fillRect(0, 0, 1, ah); g.fillStyle = G(2); g.fillRect(aw - 1, 0, 1, ah); g.fillRect(0, ah - 1, aw, 1);
    }, { pal: Pal.set('lapis', 'gold', 'crimson', ...('stone' in Pal.R ? ['stone'] : ['linen'])).concat([IU.NEG, [12, 7, 22], [26, 16, 44], [52, 34, 66], Col.mix([26, 16, 44], k, 0.3), Col.mix([52, 34, 66], k, 0.5), Col.mix([52, 34, 66], k, 0.18), [138, 74, 30], [74, 34, 18], [58, 42, 84], [28, 18, 48]]), dither: 0.5 }); }); }

  const easeOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  /* ---------- pintar ---------- */
  function draw(ctx, stage, st) {
    const V = Render.V, W = V.Wd, H = V.Hd, d = V.dpr, m = M(), T = performance.now() / 1000, u = IU.U(), L = lay(stage, st); tick();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.textBaseline = 'alphabetic';
    if (stage !== 4 && !(stage === 8 && st.opDe === 4)) Portada.draw(ctx, { lado: stage === 1 || stage === 6, heroes: stage === 1 || stage === 6 });
    if (stage === 1) drawTitle(ctx, L, st, W, H, d, m, T, u);
    else if (stage === 7) drawModos(ctx, L, st, W, H, d, m, T, u);
    else if (stage === 2) drawOficio(ctx, L, st, W, H, d, m, T, u);
    else if (stage === 3 || stage === 5) drawPartidas(ctx, L, stage, st, W, H, d, m, T, u);
    else if (stage === 6) { const cx = W * 0.25; IU.titulo(ctx, 'BABEL', cx, H * 0.36, Math.min(innerHeight * 0.22, innerWidth * 0.12), { grande: true, sombra: true }); IU.regla(ctx, cx, H * 0.43, W * 0.32); ctx.globalAlpha = 0.65 + 0.35 * Math.sin(T * 3); IU.txt(ctx, 'El anfitrión está eligiendo la partida…', cx, H * 0.52, 13 * m, { c: '#ffe9a8', al: 'center', max: W * 0.44 }); ctx.globalAlpha = 1; }
    else if (stage === 4) drawPausa(ctx, L, st, W, H, d, m);
    else if (stage === 8) drawOpciones(ctx, L, st, W, H, d, m, u);
    if (stage !== 4 && stage !== 8) { ctx.globalAlpha = 0.6; IU.txt(ctx, 'Versión ' + GAME_META.version, W - 10 * d, H - 7 * d, 8.5, { c: '#e9d6b8', al: 'right' }); ctx.globalAlpha = 1; }
  }
  function drawTitle(ctx, L, st, W, H, d, m, T, u) {
    const cx = (L[0].x + L[0].w / 2) * d, e = easeOut(st.t / 0.9), tam = Math.min(innerHeight * 0.235, innerWidth * 0.118);
    const R = IU.titulo(ctx, 'BABEL', cx, H * 0.315 - (1 - e) * 26 * d, tam, { grande: true, sombra: true });
    // un destello que cruza las letras cada tanto (solo sobre el metal)
    { const p = (T % 6) / 1.1; if (p < 1 && R.c) { const k = R.c, b = IU.get('brillo', () => Pix.canvas(4, 4)); if (b.width !== k.width || b.height !== k.height) { b.width = k.width; b.height = k.height; } const g = b.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, b.width, b.height); g.drawImage(k, 0, 0); g.globalCompositeOperation = 'source-in'; const x = -30 + p * (k.width + 60), gr = g.createLinearGradient(x - 16, 0, x + 16, 10); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,240,0.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, b.width, b.height); ctx.globalCompositeOperation = 'lighter'; IU.dib(ctx, b, R.x, R.y, u); ctx.globalCompositeOperation = 'source-over'; } }
    IU.regla(ctx, cx, H * 0.365, Math.min(W * 0.4, 300 * m * d)); { const R = Llamas.record(), s = R.cima ? 'Torre completa · la Cima es de ustedes' : `Su récord: piso ${R.piso} · ${WN[WK[R.piso - 1]]}`; if (R.piso > 1 || R.cima) { const a = IU.txt(ctx, s, cx + 8 * u, H * 0.425, 13 * m, { c: '#ffd890', al: 'center' }); ctx.font = `800 ${13 * m * d}px Nunito, sans-serif`; IU.ico(ctx, 'corona', cx - ctx.measureText(s).width / 2 - 3 * u, H * 0.425 - 4.5 * m * d, 1); void a; } else IU.txt(ctx, 'Suban juntos la torre', cx, H * 0.425, 13.5 * m, { c: '#ffe9c4', al: 'center' }); }
    for (const b of L) { if (b.id === 'hub' || b.id === 'album' || b.id === 'opciones' || b.id === 'wiki') { if (b.id === 'wiki') ctx.globalAlpha = 0.82; IU.boton(ctx, b.x * d, b.y * d, b.w * d, b.h * d, b.s, { tam: (b.id === 'hub' ? 12 : b.id === 'wiki' ? 15 * m : 13 * m) }); ctx.globalAlpha = 1; if (b.k != null && !Hud.touch && st.msel === b.k) IU.foco(ctx, b.x * d, b.y * d, b.w * d, b.h * d); continue; }
      const a = easeOut((st.t - 0.15 - b.k * 0.07) / 0.5), x = b.x * d - (1 - a) * 40 * d, on = !Hud.touch && st.msel === b.k; ctx.globalAlpha = a; IU.boton(ctx, x, b.y * d, b.w * d, b.h * d, '', { on: b.main });
      const two = b.sub && b.w > 150 * m, s1 = (b.main ? 16 : b.w < 150 * m ? 12 : 14) * m, y = (b.y + b.h / 2) * d; IU.txt(ctx, b.s, x + b.w * d / 2, y + (two ? -1 : 4.8) * m * d, s1, { c: b.main ? '#fff4d6' : '#f2dfb0', al: 'center', max: b.w * d - 24 * u }); if (two) IU.txt(ctx, b.sub, x + b.w * d / 2, y + 12.5 * m * d, 9.5 * m, { c: b.main ? '#ffd9a0' : '#b8a4c8', al: 'center', max: b.w * d - 34 * u }); ctx.globalAlpha = 1;
      if (on && a > 0.95) IU.foco(ctx, x, b.y * d, b.w * d, b.h * d); }
    if (!Hud.touch) IU.txt(ctx, 'W / S: mover · J o Enter: elegir · o con el ratón', cx, H - 12 * d, 9.5 * m, { c: '#cdb9d8', al: 'center' });
  }
  function drawOficio(ctx, L, st, W, H, d, m, T, u) {
    IU.telon(ctx, '#ff9a50', 0.56); const pc = Game.PCOL[st.picker], k = KINDS[st.sel], I = OF[k], e = easeOut(st.t / 0.4);
    if (st.duelo) IU.txt(ctx, `La Arena · ${st.duelo.lugar} · al mejor de ${st.duelo.need * 2 - 1} · rondas de 60 segundos`, W / 2, H * 0.152, 10 * m, { c: '#e0c8a8', al: 'center', max: W * 0.8 });
    IU.titulo(ctx, st.duelo ? st.duelo.names[st.picker] + ', elige tu oficio' : st.two ? (st.picker ? 'J2 · Elige tu oficio' : 'J1 · Elige tu oficio') : 'Elige tu oficio', W / 2, H * (st.duelo ? 0.105 : 0.115), (st.duelo ? 23 : 25) * m, { max: W * 0.9, rampa: st.picker ? 'celeste' : 'oro', sombra: true });
    for (const b of L) { const x = b.x * d, w = b.w * d, h = b.h * d, y = b.y * d + (1 - e) * 18 * d;
      if (b.id === 'of') { const on = b.i === st.sel, yy = y - (on ? 3 * d : 0), c = nicho(Math.max(40, Math.round(w / u)), Math.max(80, Math.round(h / u)), on, pc.hex); IU.dib(ctx, c, x, yy, u);
        const spr = Hero.get(b.k, st.picker, {}), pie = yy + h - 41 * u; let anim = 'idle', f = null; // el elegido muestra sus golpes
        if (on) { const seq = b.k === 'arch' ? [['idle', 0.9], ['shoot', 0.42], ['shoot', 0.42], ['rain', 0.6]] : [['idle', 0.9], ['a1', 0.3], ['a2', 0.32], ['a3', 0.5], ['idle', 0.5], [{ guard: 'block', alch: 'brew', dancer: 'whirl' }[b.k], 0.9]]; let tot = 0; for (const s of seq) tot += s[1]; let q = (T - (st.selT || 0)) % tot; for (const [n, s] of seq) { if (q < s) { if (spr[n]) { anim = n; f = n === 'idle' ? (T * 6) % spr.idle.length : q / s * spr[n].length; } break; } q -= s; } }
        ctx.save(); ctx.beginPath(); ctx.rect(x + 3 * u, yy, w - 6 * u, h - 34 * u); ctx.clip(); const alto = Math.max(60 * u, Math.min(h * 0.6, 72 * u * 2, w * 1.3)); IU.heroe(ctx, spr, x + w / 2, pie, alto, { anim, f, luz: on ? pc.hex : '#8a7ac0' }); ctx.restore(); if (!on) { ctx.fillStyle = 'rgba(8,4,18,0.2)'; ctx.fillRect(x + u, yy + u, w - 2 * u, h - 2 * u); }
        IU.titulo(ctx, Game.NAMES[b.k], x + w / 2, yy + h - 12.5 * u, Math.min(14.5 * m, b.w * 0.135), { max: w - 10 * u, rampa: on ? 'oro' : 'plata' });
        if (st.two && st.picker && st.picks[0] === b.k) { IU.placa(ctx, x + w / 2 - 34 * d * m, yy + 8 * u, 68 * d * m, 20 * d * m, { c: Game.PCOL[0].hex, tono: 'oro' }); IU.txt(ctx, st.duelo ? String(st.duelo.names[0]).slice(0, 9) : 'Es J1', x + w / 2, yy + 8 * u + 14 * d * m, 10.5 * m, { c: '#ffe9a8', al: 'center' }); }
        if (on) IU.foco(ctx, x, yy, w, h, pc.hex); }
      else if (b.id === 'hoja') { IU.marco(ctx, x, y, w, h, { c: pc.hex }); const p = 17 * u, X = x + p, MW = w - p * 2; let yy = y + p + 15 * m * d; const R = typeof Oficios !== 'undefined' && Oficios.rec ? Oficios.rec(k) : { xp: 0 }, lv = typeof Oficios !== 'undefined' && Oficios.levelOf ? Oficios.levelOf(R.xp).lvl : 1;
        IU.titulo(ctx, Game.NAMES[k], X, yy, 18 * m, { al: 'left', rampa: st.picker ? 'celeste' : 'oro', max: MW * 0.7 }); IU.txt(ctx, 'Nivel ' + lv, x + w - p, yy, 11 * m, { c: '#ffe9a8', al: 'right' }); yy += 15 * m * d; yy += IU.parrafo(ctx, I.r, X, yy + 2 * m * d, 11 * m, MW, { c: '#cdbfe0' }) + 7 * m * d;
        const bh = 6 * u, lw = 62 * m * d, row = Math.min(20 * m * d, (h * 0.34) / 4); Q.forEach(([ic, n, col], i) => { const by = yy + i * row; IU.ico(ctx, ic, X + 6.5 * u, by + bh / 2, 1); IU.txt(ctx, n, X + 16 * u, by + bh / 2 + 3.6 * m * d, 9.5 * m, { c: '#e6d8bc' }); IU.barra(ctx, X + lw + 14 * u, by, MW - lw - 15 * u, bh, I.q[i] / 5, col, { partes: 5 }); }); yy += row * 4 + 4 * m * d; IU.regla(ctx, x + w / 2, yy, MW * 0.8); yy += 18 * m * d;
        const F = [['Ataque', I.a, '#ffb48a'], ['Especial', I.e, '#8fd8ff'], st.duelo ? ['Furia', FURIA[k], '#ffb060'] : ['Pareja', I.p, '#ffe08a']]; for (const [t, s, c] of F) { if (yy > y + h - p) break; IU.txt(ctx, t, X, yy, 10.5 * m, { c }); const ww = 55 * m * d, used = IU.parrafo(ctx, s, X + ww, yy, 10.5 * m, MW - ww, { c: '#efe4c8', maxL: 2, lh: 1.15 }); yy += used + 7 * m * d; } }
      else if (b.id === 'socio') { IU.boton(ctx, x, b.y * d, w, h, ''); const sk = st.socio || Game.PARTNER[k], p = Hud.portraitOf({ kind: sk, id: 1, spr: Hero.get(sk, 1, {}) }), ps = Math.max(1, Math.floor((h - 8 * u) / 34)); ctx.drawImage(p, Math.round(x + 14 * u), Math.round(b.y * d + h / 2 - 17 * ps), 34 * ps, 34 * ps); const tx = x + 14 * u + 34 * ps + 7 * u; IU.txt(ctx, 'Te acompaña: ' + Game.NAMES[sk], tx, b.y * d + h / 2 - 1 * m * d, 11.5 * m, { c: '#cfe9ff', max: x + w - tx - 12 * u }); IU.txt(ctx, Hud.touch ? 'Toca para cambiar' : 'K: cambiar', tx, b.y * d + h / 2 + 11.5 * m * d, 9 * m, { c: '#a08ab8', max: x + w - tx - 12 * u }); }
      else IU.boton(ctx, x, b.y * d, w, h, b.s, { on: b.main, tam: 14 * m }); }
    if (!Hud.touch) IU.txt(ctx, 'A / D: mover · J o Enter: elegir · Esc: volver', W / 2, H - 5 * d, 9, { c: '#cdb9d8', al: 'center' });
  }
  /* ---------- otros modos: el ascenso corto y la torre de la semana ---------- */
  function drawModos(ctx, L, st, W, H, d, m, T, u) {
    IU.telon(ctx, '#ffa050', 0.58); const e = easeOut(st.t / 0.4), A = L.find(b => b.id === 'tabla1'), B = L.find(b => b.id === 'tabla2'), S = Modos.semana(), P = st.modoPiso || 1, dy = (1 - e) * 20 * d; ctx.globalAlpha = e; IU.titulo(ctx, 'Otras subidas', W / 2, H * 0.115, 25 * m, { sombra: true });
    const marco = (b, c, on) => { IU.marco(ctx, b.x * d, b.y * d + dy, b.w * d, b.h * d, { c }); if (on && !Hud.touch) IU.foco(ctx, b.x * d, b.y * d + dy, b.w * d, b.h * d, c); };
    // ascenso corto: tres puertas de mundo en escalera
    { const x = A.x * d, y = A.y * d + dy, w = A.w * d, h = A.h * d, cx = x + w / 2; marco(A, '#ffb860', st.modoSel === 0); IU.titulo(ctx, 'Ascenso corto', cx, y + 30 * m * d, 19 * m); IU.txt(ctx, 'Tres pisos seguidos, para un rato', cx, y + 45 * m * d, 10.5 * m, { c: '#cdbfe0', al: 'center', max: w * 0.86 });
      const vw = Math.min((w - 130 * m * d) / 3, h * 0.36 * 226 / 112), vh = vw * 112 / 226, g = 6 * m * d, x0 = cx - (vw * 3 + g * 2) / 2, y0 = y + h * 0.36 + 22 * m * d - vh / 2; for (let k = 0; k < 3; k++) { const n = P + k, wd = WK[n - 1], v = vineta(wd), X = x0 + k * (vw + g), Y = y0 + (1 - k) * 9 * m * d; IU.placa(ctx, X - 3 * u, Y - 3 * u, vw + 6 * u, vh + 6 * u, { c: IU.MUNDO[wd], on: k === 0 }); if (v) { ctx.imageSmoothingEnabled = false; ctx.drawImage(v, X, Y, vw, vh); } IU.txt(ctx, n + ' · ' + WN[wd], X + vw / 2, Y + vh + 15 * m * d, 9.5 * m, { c: '#f2dfb0', al: 'center', max: vw + g }); }
      const al = Modos.alcance(), yy = y + h - 82 * m * d; IU.txt(ctx, P === 1 ? 'Empiezan en el piso 1, sin nada' : `Empiezan en el piso ${P} con piezas, dones y oro de esa altura`, cx, yy, 10.5 * m, { c: '#f2dfb0', al: 'center', max: w * 0.9 }); IU.txt(ctx, al < 5 ? `Han llegado al piso ${al}: lleguen más alto y podrán empezar más arriba` : 'Pueden empezar en cualquier piso hasta el 5', cx, yy + 14 * m * d, 9.5 * m, { c: '#a892bc', al: 'center', max: w * 0.9 }); }
    // la torre de la semana: la maldición y la tabla
    { const x = B.x * d, y = B.y * d + dy, w = B.w * d, h = B.h * d, cx = x + w / 2, c = S.curse.col, M = Modos.marcas(S.id); marco(B, c, st.modoSel === 1); IU.titulo(ctx, 'La torre de la semana', cx, y + 30 * m * d, 19 * m, { max: w * 0.9 }); IU.txt(ctx, `La misma torre para todos · desde el ${S.desde} · ${S.queda}`, cx, y + 45 * m * d, 10.5 * m, { c: '#cdbfe0', al: 'center', max: w * 0.9 });
      const px = x + 18 * u, pw = w - 36 * u, py = y + 56 * m * d, ph = 30 * m * d; IU.hueco(ctx, px, py, pw, ph, { c }); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 + 0.15 * Math.sin(T * 3); ctx.drawImage(FX.glow(c), px - 4 * u, py - ph * 0.5, ph * 2, ph * 2); ctx.restore(); ctx.globalAlpha = e; IU.ico(ctx, 'maldicion', px + ph * 0.6, py + ph / 2, 1); IU.txt(ctx, S.curse.n + ': ' + S.curse.d.charAt(0).toLowerCase() + S.curse.d.slice(1), px + ph * 1.15, py + ph / 2 + 4 * m * d, 11 * m, { c: '#f4e4ff', max: pw - ph * 1.4 });
      const ty = py + ph + 17 * m * d, fh = Math.min(17.5 * m * d, (y + h - 60 * m * d - ty) / 5); IU.txt(ctx, 'Las mejores marcas', px, ty, 10 * m, { c: '#ffe9a8' }); IU.txt(ctx, 'pisos · tiempo', px + pw, ty, 9 * m, { c: '#a892bc', al: 'right' });
      if (!M.length) { IU.parrafo(ctx, 'Todavía nadie sube esta semana. Las marcas de sus amigos llegan solas cuando juegan en línea con ellos.', cx, ty + 24 * m * d, 10.5 * m, pw * 0.9, { c: '#b8a4c8', al: 'center' }); }
      M.slice(0, Math.max(2, Math.min(5, Math.floor((y + h - 56 * m * d - ty) / fh)))).forEach((r, i) => { const Y = ty + (i + 1) * fh, nm = r.n && r.n.some(Boolean) ? r.n.filter(Boolean).join(' y ') : r.m === 'solo' ? 'Con la máquina' : 'Los dos', col = r.de ? '#9fd8ff' : '#f2dfb0'; IU.titulo(ctx, (i + 1) + '', px + 6 * u, Y, 11 * m, { rampa: i ? 'plata' : 'oro' }); IU.txt(ctx, nm + ' · ' + r.k.map(k => Game.NAMES[k]).join(' y '), px + 16 * u, Y, 10 * m, { c: col, max: pw * 0.66 }); IU.txt(ctx, (r.p >= 7 ? '¡Cima!' : r.p + (r.p === 1 ? ' piso' : ' pisos')) + ' · ' + Modos.reloj(r.t), px + pw, Y, 10.5 * m, { c: '#ffe9a8', al: 'right' }); }); }
    for (const b of L) if (!b.quieto) IU.boton(ctx, b.x * d, b.y * d + (b.id === 'volver' || b.id === 'quien' ? 0 : dy), b.w * d, b.h * d, b.s, { on: b.main, off: b.off, tam: (b.s.length < 2 ? 21 : 13) * m }); ctx.globalAlpha = 1;
    if (!Hud.touch) IU.txt(ctx, 'A / D: cuál · W / S: piso · K: con quién · J o Enter: elegir oficio · Esc: volver', W / 2, H - 5 * d, 9, { c: '#cdb9d8', al: 'center' });
  }
  /* ---------- opciones: sonido, calidad y pantalla ---------- */
  function drawOpciones(ctx, L, st, W, H, d, m, u) {
    IU.telon(ctx, '#ffb060', 0.6); const b0 = L[0], x = b0.x * d, y = b0.y * d, w = b0.w * d; IU.marco(ctx, x, y, w, b0.h * d, {}); IU.cresta(ctx, W / 2, y + 3 * u); IU.titulo(ctx, 'Opciones', W / 2, y + 40 * m * d, 23 * m); IU.regla(ctx, W / 2, y + 50 * m * d, w * 0.6);
    for (const b of L) { if (b.id === 'fila') { const f = b.f, on = !Hud.touch && (st.opSel || 0) === b.i, yy = (b.y + b.h / 2) * d; IU.txt(ctx, f.n, b.x * d, yy + (f.sub ? -1 : 4.5) * m * d, 13 * m, { c: on ? '#fff2c8' : '#f2dfb0' }); if (f.sub) IU.txt(ctx, f.sub, b.x * d, yy + 11 * m * d, 9 * m, { c: '#a892bc', max: b.w * d - 214 * m * d }); if (on) IU.foco(ctx, b.x * d - 6 * u, b.y * d, b.w * d + 12 * u, b.h * d); }
      else if (b.id === 'op' && b.barra) { const v = Opciones.valor(b.k), bx = b.x * d + 16 * m * d, bw = b.w * d - 62 * m * d, by = (b.y + b.h / 2) * d - 5 * u; IU.barra(ctx, bx, by, bw, 10 * u, v, b.k === 'musica' ? '#e8b54d' : '#5ac0e0', { partes: 10 }); const px = bx + bw * v; ctx.fillStyle = Col.str(IU.NEG); ctx.fillRect(Math.round(px - 4 * u), Math.round(by - 3 * u), 8 * u, 16 * u); ctx.fillStyle = '#ffe9a8'; ctx.fillRect(Math.round(px - 3 * u), Math.round(by - 2 * u), 6 * u, 14 * u); ctx.fillStyle = '#b8802a'; ctx.fillRect(Math.round(px - 3 * u), Math.round(by + 10 * u), 6 * u, 2 * u); IU.txt(ctx, v > 0 ? Math.round(v * 100) + ' %' : 'No', bx + bw + 40 * m * d, by + 9 * u, 11 * m, { c: '#f2dfb0', al: 'right' }); }
      else if (b.id === 'op' || b.id === 'volver') IU.boton(ctx, b.x * d, b.y * d, b.w * d, b.h * d, b.s, { on: b.main, tam: 12.5 * m }); }
    if (!Hud.touch) IU.txt(ctx, 'W / S: cuál · A / D: cambiar · Esc: volver', W / 2, (b0.y + b0.h) * d + 15 * m * d, 10 * m, { c: '#cdb9d8', al: 'center' });
  }
  function torreMini(ctx, x, y, h, piso, u) { // los siete pisos: encendidos los ya subidos
    const n = 7, bh = Math.floor(h / n / u) * u; for (let i = 0; i < n; i++) { const w = (17 - i * 2) * u, yy = y + h - (i + 1) * bh, on = i < piso, now = i === piso - 1; ctx.fillStyle = Col.str(IU.NEG); ctx.fillRect(Math.round(x - w / 2) - u, Math.round(yy) - u, w + 2 * u, bh + u); ctx.fillStyle = on ? IU.MUNDO[WK[i]] : '#352a48'; ctx.fillRect(Math.round(x - w / 2), Math.round(yy), w, bh - u); if (on) { ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.fillRect(Math.round(x - w / 2), Math.round(yy), w, u); }
      if (now) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 + 0.3 * Math.sin(performance.now() / 260); ctx.drawImage(FX.glow('#ffe0a0'), x - w, yy - 7 * u, w * 2, bh + 14 * u); ctx.restore(); ctx.fillStyle = '#fff2c0'; ctx.fillRect(Math.round(x - w / 2) - 5 * u, Math.round(yy + bh / 2 - 2 * u), 2 * u, 3 * u); } } }
  function drawPartidas(ctx, L, stage, st, W, H, d, m, T, u) {
    IU.telon(ctx, '#b070ff', 0.6); IU.titulo(ctx, stage === 5 ? 'Partidas en línea' : 'Partidas', W / 2, H * 0.12, 26 * m, { sombra: true });
    for (const b of L) { const x = b.x * d, w = b.w * d, h = b.h * d, n = b.i != null ? b.i - st.lscroll : 0, e0 = easeOut((st.t - n * 0.07) / 0.45), e = e0 * (b.al == null ? 1 : b.al), y = b.y * d + (1 - e0) * 24 * d;
      if (b.id === 'card') { const on = (!Hud.touch && b.i === st.lsel) || b.i === st.lpres; ctx.globalAlpha = e;
        if (b.it.nueva) { IU.placa(ctx, x, y, w, h, { c: '#e8b54d', on, tono: 'noche' }); const cx = x + w / 2, cy = y + h * 0.4, r = 25 * m * d; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = e * (0.4 + 0.15 * Math.sin(T * 3)); ctx.drawImage(FX.glow('#ffc860'), cx - r * 2.6, cy - r * 2.6, r * 5.2, r * 5.2); ctx.restore(); const q = Math.round(r / u) * u, t2 = 4 * u; for (const [c, o] of [[Col.str(IU.NEG), u], ['#ffd27a', 0]]) { ctx.fillStyle = c; ctx.fillRect(Math.round(cx - q / 2 - o), Math.round(cy - t2 / 2 - o), q + o * 2, t2 + o * 2); ctx.fillRect(Math.round(cx - t2 / 2 - o), Math.round(cy - q / 2 - o), t2 + o * 2, q + o * 2); } ctx.fillStyle = '#fff6d0'; ctx.fillRect(Math.round(cx - q / 2), Math.round(cy - t2 / 2), q, u);
          IU.titulo(ctx, 'Nueva', cx, y + h * 0.68, 19 * m); IU.parrafo(ctx, stage === 5 ? 'Con los oficios que eligieron' : 'Otra torre, otro camino', cx, y + h * 0.77, 10.5 * m, w - 30 * u, { c: '#cdbfe0', al: 'center' }); }
        else { const it = b.it, wd = worldOf(it), acc = IU.MUNDO[wd]; IU.placa(ctx, x, y, w, h, { c: acc, on }); const b4 = (on ? 5 : 4) * u, vw = w - b4 * 2, vh = Math.min(h * 0.47, vw * VH / VW), v = vineta(wd), vx = x + b4, vy = y + b4;
          if (v) { ctx.save(); ctx.beginPath(); ctx.rect(vx, vy, vw, vh); ctx.clip(); ctx.imageSmoothingEnabled = false; const s = vw / VW; ctx.drawImage(v, vx, vy + (vh - VH * s), vw, VH * s);
            [[0.4, 0], [0.6, 1]].forEach(([fx, i]) => IU.heroe(ctx, Hero.get(it.kinds[i], i, (it.gear || [])[i] || {}), vx + vw * fx, vy + vh - 7 * u, 72 * Math.max(1, Math.floor(vh / 88)), { f: (T * 6 + i * 2) % 6 | 0, izq: i === 1 })); ctx.restore(); }
          else { ctx.fillStyle = '#140c20'; ctx.fillRect(vx, vy, vw, vh); }
          ctx.fillStyle = Col.str(IU.NEG); ctx.fillRect(vx, vy + vh, vw, u); ctx.fillStyle = acc; ctx.fillRect(vx, vy + vh + u, vw, u);
          const p = 11 * u, X = x + p; let yy = vy + vh + 19 * m * d; const lug = Partidas.lugar(it).split(' · '); IU.titulo(ctx, lug[0] + ' · ' + WN[wd], X, yy, 15 * m, { al: 'left', max: w - p * 2 - 26 * u }); yy += 14.5 * m * d; IU.txt(ctx, it.fin ? 'La subida terminó aquí' : lug[1] || '', X, yy, 11 * m, { c: it.fin ? '#ffb48a' : '#efe4c8', max: w - p * 2 - 26 * u });
          const md = MODO[it.mode] || MODO.solo, nm = (it.modo ? (it.modo.k === 'semana' ? 'Semana · ' : `Corto ${it.modo.desde}–${it.modo.hasta} · `) : '') + (it.mode === 'linea' && it.nombres ? it.nombres.join(' y ') : md[1]); yy += 15.5 * m * d; IU.ico(ctx, md[0], X + 6 * u, yy - 3.6 * m * d, 1); IU.txt(ctx, nm, X + 15 * u, yy, 10 * m, { c: '#bfe0ff', max: w - p * 2 - 40 * u });
          yy += 15 * m * d; { const q = it.llamas || {}, n = (q.i | 0) || 1; IU.ico(ctx, 'corona', X + 6 * u, yy - 3.6 * m * d, 1); IU.txt(ctx, `Récord: piso ${Llamas.recordDe(it)} · ${n > 1 ? 'subida ' + n : 'primera subida'}`, X + 15 * u, yy, 10 * m, { c: '#ffd890', max: w - p * 2 - 40 * u });
            const max = it.modo && it.modo.k === 'corto' ? 2 : 3, nl = it.fin ? 0 : it.llamas ? clamp(it.llamas.n | 0, 0, max) : max; for (let j = 0; j < max; j++) IU.dib(ctx, Cierre.lampara(j < nl, Math.floor(T * 9 + j * 2) % 6), vx + (5 + j * 15) * u, vy + 4 * u, u); } // (las llamas que les quedan) const mn = Math.floor((it.tiempo || 0) / 60); if (mn > 0 && yy + 30 * m * d < y + h - 12 * m * d) { yy += 15 * m * d; IU.ico(ctx, 'reloj', X + 6 * u, yy - 3.6 * m * d, 1); IU.txt(ctx, mn < 60 ? mn + ' min jugados' : Math.floor(mn / 60) + ' h ' + (mn % 60) + ' min jugados', X + 15 * u, yy, 9.5 * m, { c: '#a08ab8', max: w - p * 2 - 40 * u }); }
          yy = y + h - 12 * m * d; let xx = X; for (const [ic, n2] of [['oro', it.oro || 0], ['parte', it.partes || 0]]) { IU.ico(ctx, ic, xx + 6 * u, yy - 3.6 * m * d, 1); xx += 14 * u; ctx.font = `800 ${10.5 * m * d}px Nunito, sans-serif`; IU.txt(ctx, n2, xx, yy, 10.5 * m, { c: '#f2dfb0' }); xx += ctx.measureText(String(n2)).width + 8 * u; }
          IU.txt(ctx, Partidas.hace(it.t), x + w - p - 24 * u, yy, 9.5 * m, { c: '#a08ab8', al: 'right' }); torreMini(ctx, x + w - p - 8 * u, vy + vh + 12 * u, h - (vy + vh - y) - 26 * u, it.piso || 1, u); }
        ctx.globalAlpha = 1; if (on && e > 0.95) IU.foco(ctx, x, y, w, h); }
      else if (b.id === 'borrar') { const q = st.delId === b.it.id; if (q) { const bw = 86 * m * d; IU.boton(ctx, x + w - bw, y, bw, h, '¿Borrar?', { on: 1, c: '#d8303a', tam: 11 * m }); } else { ctx.globalAlpha = e * 0.9; IU.boton(ctx, x, y, w, h, '', { c: '#a02a3a' }); const cx = x + w / 2, cy = y + h / 2 - u / 2, r = 3; ctx.fillStyle = '#ffd8d0'; for (let k = -r; k <= r; k++) { ctx.fillRect(Math.round(cx + k * u - u / 2), Math.round(cy + k * u - u / 2), u, u); ctx.fillRect(Math.round(cx + k * u - u / 2), Math.round(cy - k * u - u / 2), u, u); } ctx.globalAlpha = 1; } }
      else IU.boton(ctx, x, b.y * d, w, h, b.s, { tam: (b.id === 'antes' || b.id === 'mas' ? 22 : 13.5) * m, off: b.off }); }
    if (stage === 5 && L.items.length < 2) IU.txt(ctx, 'En este aparato no hay partidas en línea guardadas todavía.', W / 2, H * 0.87 - 6 * d, 10.5 * m, { c: '#cdb9d8', al: 'center' });
    if (Hud.touch && L.max) IU.txt(ctx, 'Desliza para ver las demás · toca una para seguirla', W / 2, H - 4 * d, 9, { c: '#cdb9d8', al: 'center' });
    if (!Hud.touch) IU.txt(ctx, stage === 5 ? 'A / D: elegir · Enter: seguir · Esc: volver a la sala' : 'A / D: elegir · Enter: seguir · Supr dos veces: borrar · Esc: volver', W / 2, H - 4 * d, 9, { c: '#cdb9d8', al: 'center' });
  }
  function drawPausa(ctx, L, st, W, H, d, m) {
    IU.telon(ctx, '#ffb060', 0.55); const G = Game.G, b0 = L.find(b => b.id === 'ventana'), x = b0.x * d, y = b0.y * d, w = b0.w * d, u = IU.U(), e = easeOut(st.t / 0.25); ctx.save(); ctx.translate(0, (1 - e) * 14 * d); ctx.globalAlpha = e;
    IU.marco(ctx, x, y, w, b0.h * d, {}); IU.cresta(ctx, W / 2, y + 3 * u); IU.titulo(ctx, 'Pausa', W / 2, y + 42 * m * d, 25 * m); IU.regla(ctx, W / 2, y + 52 * m * d, w * 0.6);
    if (G.duel) { IU.txt(ctx, `${G.room.name} · ronda ${G.duel.round} · ${G.duel.wins.join(' – ')}`, W / 2, y + 72 * m * d, 11 * m, { c: '#f2dfb0', al: 'center' }); for (const b of L) if (!b.quieto) IU.boton(ctx, b.x * d, b.y * d, b.w * d, b.h * d, b.s, { on: b.main, tam: (b.main ? 14.5 : 12.5) * m }); ctx.restore(); ctx.globalAlpha = 1; return; }
    const F = G.floor, mins = Math.floor((G.playT || 0) / 60); if (F) IU.txt(ctx, `Piso ${F.n} · ${WN[F.world]} · ${mins < 1 ? 'recién empiezan' : mins + ' min'}${Llamas.hay ? ` · ${G.ll.n} de ${G.ll.max} llamas` : ''}`, W / 2, y + 69 * m * d, 11 * m, { c: '#f2dfb0', al: 'center' });
    IU.txt(ctx, st.online ? 'En línea el juego sigue: tu compañero no se detiene' : 'La partida se guarda sola en cada sala', W / 2, y + 83 * m * d, 9.5 * m, { c: '#a08ab8', al: 'center', max: w - 40 * u });
    for (const b of L) if (!b.quieto) IU.boton(ctx, b.x * d, b.y * d, b.w * d, b.h * d, b.s, { on: b.main, tam: (b.main ? 14.5 : 12.5) * m });
    if (!Hud.touch) IU.txt(ctx, st.online ? 'Esc: seguir · Q: volver a la sala' : 'Esc: seguir · Q: guardar y salir', W / 2, y + b0.h * d + 16 * m * d, 10 * m, { c: '#cdb9d8', al: 'center' });
    ctx.restore(); ctx.globalAlpha = 1;
  }
  return { KINDS, OF, lay, hit, draw, vineta, tick, WN, worldOf, torreMini, M };
})();
