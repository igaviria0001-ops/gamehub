/* =========================================================================
   INTERFAZ — retratos, vida, el hilo del Lazo, la palanca y los botones,
   todo dibujado en el mismo pixel art del juego (escala de la pantalla).
   Táctil: palanca flotante a la izquierda, botones en arco a la derecha.
   Teclado (PC), dos en un teclado:
     J1 (Guardián): WASD mover · J ataque · K especial · L esquive · I pareja.
     J2 (Arquera): flechas · 1 o , ataque · 2 o . especial · 3 o - esquive · 0 o M pareja
     (los números del teclado numérico).
   ========================================================================= */
const Hud = (() => {
  let u = 1, dpr = 1, W = 0, H = 0, safeL = 0, safeR = 0, touchUI = matchMedia('(pointer: coarse)').matches, local = 0;
  const B = {}; let L = null;
  const stick = { id: null, ox: 0, oy: 0, x: 0, y: 0, mx: 0, my: 0 };
  const pressedT = {};
  const C = (n, i) => Pal.c(n, i);

  /* ---------- piezas horneadas al cambiar el tamaño ---------- */
  function disc(r, kind) {
    const S = r * 2 + 4;
    return Pix.bake(S, S, g => {
      const c = S / 2;
      g.fillStyle = 'rgba(10,8,16,0.85)'; g.beginPath(); g.arc(c, c + 1, r, 0, TAU); g.fill();
      const rim = g.createLinearGradient(0, c - r, 0, c + r); rim.addColorStop(0, C('gold', 5)); rim.addColorStop(0.5, C('gold', 3)); rim.addColorStop(1, C('bronze', 1));
      g.fillStyle = rim; g.beginPath(); g.arc(c, c, r, 0, TAU); g.fill();
      const inner = g.createRadialGradient(c - r * 0.3, c - r * 0.35, 1, c, c, r * 0.86);
      if (kind === 'big') { inner.addColorStop(0, C('crimson', 4)); inner.addColorStop(1, C('crimson', 1)); } else { inner.addColorStop(0, 'rgb(64,52,90)'); inner.addColorStop(1, 'rgb(22,16,36)'); }
      g.fillStyle = inner; g.beginPath(); g.arc(c, c, r - Math.max(2, r * 0.12), 0, TAU); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.22)'; g.beginPath(); g.ellipse(c - r * 0.25, c - r * 0.45, r * 0.45, r * 0.18, -0.4, 0, TAU); g.fill();
    }, { pal: Pal.set('gold', 'bronze', 'crimson').concat([[10, 8, 16], [22, 16, 36], [40, 32, 62], [64, 52, 90], [110, 96, 140], [255, 255, 255]]), dither: 0.5, outline: false, alpha: 100 });
  }
  function icon(kind, r) {
    const S = Math.round(r * 1.3);
    return Pix.bake(S, S, g => {
      const c = S / 2; g.translate(c, c); g.lineCap = 'round';
      if (kind === 'ataque') { g.rotate(-0.8); g.fillStyle = C('wood', 3); g.fillRect(-S * 0.42, -1, S * 0.7, 2.2); g.fillStyle = C('gold', 5); g.beginPath(); g.moveTo(S * 0.22, -S * 0.12); g.lineTo(S * 0.46, 0); g.lineTo(S * 0.22, S * 0.12); g.closePath(); g.fill(); }
      if (kind === 'disparo') { g.strokeStyle = C('wood', 3); g.lineWidth = Math.max(1.4, S * 0.08); g.beginPath(); g.arc(-S * 0.08, 0, S * 0.34, -1.2, 1.2); g.stroke(); g.strokeStyle = C('bone', 4); g.lineWidth = 1; g.beginPath(); g.moveTo(-S * 0.08 + Math.cos(-1.2) * S * 0.34, Math.sin(-1.2) * S * 0.34); g.lineTo(-S * 0.08 + Math.cos(1.2) * S * 0.34, Math.sin(1.2) * S * 0.34); g.stroke(); g.fillStyle = '#d8f0ff'; g.fillRect(-S * 0.3, -1, S * 0.66, 2); g.beginPath(); g.moveTo(S * 0.42, 0); g.lineTo(S * 0.3, -S * 0.08); g.lineTo(S * 0.3, S * 0.08); g.closePath(); g.fill(); }
      if (kind === 'tormenta') { g.fillStyle = '#bfe8ff'; g.beginPath(); g.moveTo(S * 0.08, -S * 0.42); g.lineTo(-S * 0.2, S * 0.04); g.lineTo(-S * 0.02, S * 0.04); g.lineTo(-S * 0.1, S * 0.42); g.lineTo(S * 0.22, -S * 0.06); g.lineTo(S * 0.03, -S * 0.06); g.closePath(); g.fill(); }
      if (kind === 'especial') { g.fillStyle = C('lapis', 3); g.beginPath(); g.ellipse(0, 0, S * 0.3, S * 0.38, 0, 0, TAU); g.fill(); g.strokeStyle = C('gold', 5); g.lineWidth = 1.4; g.stroke(); g.fillStyle = C('bone', 3); g.fillRect(-1, -1, 2, 2); }
      if (kind === 'esquive') { g.strokeStyle = '#d8f0ff'; g.lineWidth = Math.max(1.4, S * 0.09); g.beginPath(); g.arc(0, 0, S * 0.28, -2.6, 1.1); g.stroke(); g.fillStyle = '#d8f0ff'; g.beginPath(); g.moveTo(S * 0.16, S * 0.36); g.lineTo(S * 0.38, S * 0.16); g.lineTo(S * 0.06, S * 0.12); g.closePath(); g.fill(); }
      if (kind === 'pareja') { g.lineWidth = Math.max(1.4, S * 0.09); g.strokeStyle = '#ffd470'; g.beginPath(); g.arc(-S * 0.11, 0, S * 0.2, 0, TAU); g.stroke(); g.strokeStyle = '#7fd0ff'; g.beginPath(); g.arc(S * 0.11, 0, S * 0.2, 0, TAU); g.stroke(); }
    }, { pal: Pal.set('wood', 'gold', 'lapis', 'bone').concat([[216, 240, 255], [255, 212, 112], [127, 208, 255]]), dither: 0, outline: 'dark', alpha: 100 });
  }
  function stickBase(r) {
    const S = r * 2 + 4;
    return Pix.bake(S, S, g => { const c = S / 2; g.fillStyle = 'rgba(12,10,20,0.55)'; g.beginPath(); g.arc(c, c, r, 0, TAU); g.fill(); g.strokeStyle = C('gold', 3); g.lineWidth = 1.5; g.beginPath(); g.arc(c, c, r - 1, 0, TAU); g.stroke();
      for (let k = 0; k < 4; k++) { const a = k * PI / 2; g.fillStyle = C('gold', 5); g.beginPath(); g.moveTo(c + Math.cos(a) * (r - 4), c + Math.sin(a) * (r - 4)); g.lineTo(c + Math.cos(a + 0.12) * (r - 9), c + Math.sin(a + 0.12) * (r - 9)); g.lineTo(c + Math.cos(a - 0.12) * (r - 9), c + Math.sin(a - 0.12) * (r - 9)); g.closePath(); g.fill(); } },
      { pal: Pal.set('gold').concat([[12, 10, 20]]), dither: 0, outline: false, alpha: 60 });
  }
  function portrait(kind) {
    const S = 30;
    return Pix.bake(S + 4, S + 4, g => {
      g.fillStyle = C('gold', 2); g.fillRect(0, 0, S + 4, S + 4); g.fillStyle = C('gold', 5); g.fillRect(1, 1, S + 2, 1); g.fillRect(1, 1, 1, S + 2);
      g.fillStyle = kind === 'guard' ? 'rgb(56,22,34)' : 'rgb(16,34,64)'; g.fillRect(2, 2, S, S);
      const fr = Hero.sets[kind].idle[0].r; g.drawImage(fr, Hero.OX - 15 + (kind === 'guard' ? 1 : 2), Hero.OY - 70, S, S, 2, 2, S, S);
      for (const [x, y] of [[0, 0], [S + 2, 0], [0, S + 2], [S + 2, S + 2]]) { g.fillStyle = C('gold', 6); g.fillRect(x, y, 2, 2); }
    }, { outline: false, alpha: 10 });
  }
  function layout() {
    dpr = Render.V.dpr; W = Render.V.W; H = Render.V.H; u = Render.V.s;
    const css = getComputedStyle(document.documentElement); safeL = parseFloat(css.getPropertyValue('--sal')) || 0; safeR = parseFloat(css.getPropertyValue('--sar')) || 0;
    const k = dpr / u, Rb = clamp(H * 0.115, 34, 52), rs = Rb * 0.62, Rs = clamp(H * 0.14, 44, 66);
    const cx = W - Rb - 22 - safeR, cy = H - Rb - 20, d = Rb + rs + 9;
    L = { k, Rb, rs, Rs,
      stick: { x: Rs + 22 + safeL, y: H - Rs - 22 },
      btn: [{ id: 'ataque', label: 'ATAQUE', x: cx, y: cy, r: Rb, big: true }, { id: 'especial', label: 'ESPECIAL', x: cx - d, y: cy + Rb * 0.18, r: rs }, { id: 'esquive', label: 'ESQUIVE', x: cx - d * 0.74, y: cy - d * 0.72, r: rs }, { id: 'pareja', label: 'PAREJA', x: cx - Rb * 0.05, y: cy - d * 1.02, r: rs }] };
    B.big = disc(Math.round(Rb * k), 'big'); B.small = disc(Math.round(rs * k), 'small');
    for (const b of L.btn) B['i_' + b.id] = icon(b.id, Math.round(b.r * k));
    B.i_ataque_arch = icon('disparo', Math.round(L.btn[0].r * k)); B.i_especial_arch = icon('tormenta', Math.round(L.btn[1].r * k));
    B.stick = stickBase(Math.round(Rs * k)); B.knob = disc(Math.round(Rs * 0.42 * k), 'small');
    B.pG = portrait('guard'); B.pA = portrait('arch');
  }

  /* ---------- dibujo ---------- */
  function draw(ctx) {
    if (!L) layout();
    const G = Game.G, k = L.k, T = G.time, hw = W * k, hh = H * k;
    ctx.setTransform(u, 0, 0, u, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false;
    const P = (x, y, c) => ctx.drawImage(c, Math.round(x), Math.round(y));
    // retratos y vida
    const top = 6, side = 8 + safeL * k;
    for (const i of [0, 1]) {
      const h = G.heroes[i], right = i === 1, px = right ? hw - side - safeR * k - 34 + safeL * k : side;
      if (h.down) ctx.globalAlpha = 0.45; P(px, top, right ? B.pA : B.pG); ctx.globalAlpha = 1;
      const bw = Math.round(Math.min(78, hw * 0.16)), bx = right ? px - 4 - bw : px + 38, by = top + 12;
      Pix.text(ctx, h.P.name, right ? bx + bw : bx, top + 2, { col: '#f6ead0', outline: '#140c14', align: right ? 'right' : 'left' });
      ctx.fillStyle = '#140c14'; ctx.fillRect(bx - 1, by - 1, bw + 2, 7); ctx.fillStyle = '#3a1c24'; ctx.fillRect(bx, by, bw, 5);
      const fw = Math.round(bw * h.hp); ctx.fillStyle = '#c83a34'; ctx.fillRect(right ? bx + bw - fw : bx, by, fw, 5); ctx.fillStyle = '#ff8a6a'; ctx.fillRect(right ? bx + bw - fw : bx, by, fw, 1); ctx.fillStyle = '#8a2028'; ctx.fillRect(right ? bx + bw - fw : bx, by + 4, fw, 1);
      ctx.fillStyle = 'rgba(20,12,20,0.5)'; for (let x = 8; x < bw; x += 8) ctx.fillRect(bx + x, by, 1, 5);
      ctx.fillStyle = Pal.c('gold', 4); ctx.fillRect(bx - 2, by - 1, 1, 7); ctx.fillRect(bx + bw + 1, by - 1, 1, 7);
      for (let j = 0; j < 3; j++) { const gx = right ? bx + bw - 4 - j * 8 : bx + 2 + j * 8, gy = by + 9, on = j < 2; ctx.fillStyle = on ? Col.str(h.P.ring) : 'rgba(255,255,255,0.2)'; ctx.fillRect(gx + 1, gy, 2, 1); ctx.fillRect(gx, gy + 1, 4, 2); ctx.fillRect(gx + 1, gy + 3, 2, 1); if (on) { ctx.fillStyle = '#fff'; ctx.fillRect(gx + 1, gy + 1, 1, 1); } }
    }
    // el Lazo
    const lw = Math.round(Math.min(150, hw * 0.3)), lx = Math.round(hw / 2 - lw / 2), ly = top + 10, full = G.lazo >= 100, fw = Math.round(lw / 2 * G.lazo / 100);
    ctx.fillStyle = '#140c14'; ctx.fillRect(lx - 1, ly - 2, lw + 2, 5); ctx.fillStyle = '#2a2030'; ctx.fillRect(lx, ly - 1, lw, 3);
    ctx.fillStyle = Col.str(Game.PCOL[0].ring); ctx.fillRect(lx, ly - 1, fw, 3); ctx.fillStyle = Col.str(Game.PCOL[1].ring); ctx.fillRect(lx + lw - fw, ly - 1, fw, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; for (let x = 0; x < fw; x += 4) { ctx.fillRect(lx + x + ((T * 20) | 0) % 4, ly - 1, 1, 1); ctx.fillRect(lx + lw - x - 1 - ((T * 20) | 0) % 4, ly - 1, 1, 1); }
    if (full) { const p = 0.5 + 0.5 * Math.sin(T * 8); ctx.fillStyle = `rgba(255,244,210,${0.5 + p * 0.5})`; ctx.fillRect(lx, ly - 1, lw, 3); }
    for (const [x, c] of [[lx - 3, Game.PCOL[0].ring], [lx + lw - 2, Game.PCOL[1].ring]]) { ctx.fillStyle = '#140c14'; ctx.fillRect(x - 1, ly - 4, 7, 9); ctx.fillStyle = Col.str(c); ctx.fillRect(x, ly - 3, 5, 7); ctx.fillStyle = '#fff'; ctx.fillRect(x + 1, ly - 2, 1, 2); }
    Pix.text(ctx, full ? 'LAZO LISTO' : 'LAZO', hw / 2, ly + 6, { col: full ? '#ffe9a8' : '#e9dcc0', outline: '#140c14', align: 'center' });
    Pix.text(ctx, `PISO ${G.room.n} · ${G.room.name}`, hw / 2, ly + 16, { col: '#c9b48a', outline: '#140c14', align: 'center' });
    // botín
    Pix.text(ctx, `ORO ${G.gold}   PARTES ${G.parts}`, hw / 2, hh - (touchUI ? 10 : 12), { col: '#e8d39a', outline: '#140c14', align: 'center' });
    if (!touchUI) { Pix.text(ctx, 'J1: WASD · J K L I', hw * 0.25, hh - 12, { col: 'rgba(255,214,140,0.8)', outline: '#140c14', align: 'center' });
      Pix.text(ctx, G.ctrl[1] === 'human' ? 'J2: FLECHAS · 1 2 3 0' : 'J2: TOCA LAS FLECHAS PARA ENTRAR', hw * 0.75, hh - 12, { col: 'rgba(160,214,255,0.8)', outline: '#140c14', align: 'center' }); return; }
    // palanca
    const sp = stick.id != null ? { x: stick.ox, y: stick.oy } : L.stick;
    ctx.globalAlpha = stick.id != null ? 1 : 0.7; P(sp.x * k - B.stick.width / 2, sp.y * k - B.stick.height / 2, B.stick);
    const kx = (sp.x + stick.mx * L.Rs * 0.55) * k, ky = (sp.y + stick.my * L.Rs * 0.55) * k; P(kx - B.knob.width / 2, ky - B.knob.height / 2, B.knob); ctx.globalAlpha = 1;
    // botones
    const near = dist(G.heroes[0], G.heroes[1]) < 90;
    for (const b of L.btn) {
      const me = G.heroes[local], arch = me.kind === 'arch';
      const hot = b.id === 'pareja' && (near || G.lazo >= 100), pr = (pressedT[b.id] || 0) > T, c = b.big ? B.big : B.small, ic = (arch && B['i_' + b.id + '_arch']) || B['i_' + b.id];
      const x = b.x * k, y = b.y * k + (pr ? 1 : 0);
      if (hot) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter'; const r = b.r * dpr * 1.9; ctx.globalAlpha = 0.5 + 0.3 * Math.sin(T * 6); ctx.drawImage(FX.glow(G.lazo >= 100 ? '#ffe0a0' : '#8fd8ff'), b.x * dpr - r, b.y * dpr - r, r * 2, r * 2); ctx.restore(); }
      ctx.globalAlpha = pr ? 0.8 : 0.92; P(x - c.width / 2, y - c.height / 2, c); P(x - ic.width / 2, y - ic.height / 2, ic); ctx.globalAlpha = 1;
      if (b.id === 'especial' && me.sp > 0) { const f = clamp(me.sp / Game.SPCD[me.kind], 0, 1); ctx.fillStyle = 'rgba(8,6,14,0.62)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, b.r * k - 1, -PI / 2, -PI / 2 + TAU * f); ctx.closePath(); ctx.fill(); }
      const lab = arch && b.id === 'ataque' ? 'DISPARO' : arch && b.id === 'especial' ? 'TORMENTA' : b.id === 'especial' ? 'ESCUDO' : b.label;
      Pix.text(ctx, lab, x, y + b.r * k + 3, { col: hot ? '#cdeeff' : '#e9dcc0', outline: '#140c14', align: 'center' });
    }
  }

  /* ---------- entrada ---------- */
  function hitBtn(x, y) { if (!L) return null; for (const b of L.btn) if (Math.hypot(x - b.x, y - b.y) < b.r * 1.22) return b.id; return null; }
  function bind(cv) {
    const ptrs = new Map();
    cv.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' && !touchUI) { touchUI = true; }
      const id = hitBtn(e.clientX, e.clientY);
      if (id && touchUI) { pressedT[id] = Game.G.time + 0.12; Game.press(id, local); ptrs.set(e.pointerId, 'btn'); return; }
      if (touchUI && e.clientX < W * 0.48 && stick.id == null) { stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; stick.mx = stick.my = 0; ptrs.set(e.pointerId, 'stick'); try { cv.setPointerCapture(e.pointerId); } catch (_) {} }
    });
    cv.addEventListener('pointermove', e => {
      if (e.pointerId !== stick.id) return;
      let dx = (e.clientX - stick.ox) / (L.Rs * 0.8), dy = (e.clientY - stick.oy) / (L.Rs * 0.8); const l = Math.hypot(dx, dy);
      if (l > 1.35) { stick.ox += (dx / l) * (l - 1.35) * L.Rs * 0.8; stick.oy += (dy / l) * (l - 1.35) * L.Rs * 0.8; dx = dx / l * 1.35; dy = dy / l * 1.35; }
      const m = Math.min(1, Math.hypot(dx, dy) / 0.75), a = Math.atan2(dy, dx), on = Math.hypot(dx, dy) > 0.1;
      stick.mx = on ? Math.cos(a) * m : 0; stick.my = on ? Math.sin(a) * m : 0;
    });
    const up = e => { if (e.pointerId === stick.id) { stick.id = null; stick.mx = stick.my = 0; } ptrs.delete(e.pointerId); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    const K1 = { j: 'ataque', ' ': 'ataque', k: 'especial', l: 'esquive', i: 'pareja' };
    const K2 = { Numpad1: 'ataque', Comma: 'ataque', Numpad2: 'especial', Period: 'especial', Numpad3: 'esquive', Slash: 'esquive', Minus: 'esquive', Numpad0: 'pareja', KeyM: 'pareja' };
    addEventListener('keydown', e => { if (e.repeat) return; const k = e.key.toLowerCase(); Game.Input.keys[k] = true; Game.Input.keys[e.code] = true;
      const G = Game.G;
      if (K1[k] || 'wasd'.includes(k) && k.length === 1) { if (G.ctrl[0] !== 'human') Game.setControl('human', G.ctrl[1]); }
      if (K2[e.code] || e.code.startsWith('Arrow')) { if (G.ctrl[1] !== 'human') { Game.setControl(G.ctrl[0], 'human'); FX.text(G.heroes[1].x, G.heroes[1].y - 70, '¡J2 ENTRA!', '#9fd8ff'); } e.preventDefault(); }
      if (K1[k]) { pressedT[K1[k]] = G.time + 0.12; Game.press(K1[k], 0); }
      if (K2[e.code]) Game.press(K2[e.code], 1); });
    addEventListener('keyup', e => { Game.Input.keys[e.key.toLowerCase()] = false; Game.Input.keys[e.code] = false; });
  }
  /* cada cuadro: palanca y teclas → movimiento de cada jugador */
  function update() {
    const k = Game.Input.keys, P = Game.Input.p;
    const k1 = [(k.d ? 1 : 0) - (k.a ? 1 : 0), (k.s ? 1 : 0) - (k.w ? 1 : 0)], k2 = [(k.ArrowRight ? 1 : 0) - (k.ArrowLeft ? 1 : 0), (k.ArrowDown ? 1 : 0) - (k.ArrowUp ? 1 : 0)];
    const st = [stick.mx, stick.my];
    const add = (i, v) => { P[i].mx += v[0]; P[i].my += v[1]; };
    P[0].mx = P[0].my = P[1].mx = P[1].my = 0;
    add(local, st); add(0, k1); add(1, k2);
    for (const p of P) { const l = Math.hypot(p.mx, p.my); if (l > 1) { p.mx /= l; p.my /= l; } }
  }
  return { draw, layout, bind, update, setTouch(v) { touchUI = v; }, relayout() { L = null; }, get touch() { return touchUI; }, get local() { return local; }, set local(v) { local = v; } };
})();
