/* =========================================================================
   INTERFAZ — retratos, vida, el hilo del Lazo, la palanca y los botones,
   todo en el mismo pixel art del juego.
   Celular, uno solo: palanca flotante a la izquierda, botones en arco a la
     derecha; el otro héroe lo maneja la máquina.
   Celular, dos en uno («split»): cada uno su mitad. J1 palanca en el borde
     izquierdo y botones hacia el centro; J2 en espejo a la derecha.
   Mantener ATAQUE apretado sigue atacando.
   Teclado (PC), dos en un teclado:
     J1 (Guardián): WASD mover · J ataque · K especial · L esquive · I pareja.
     J2 (Arquera): flechas · 1 o , ataque · 2 o . especial · 3 o - esquive · 0 o M pareja.
   ========================================================================= */
const Hud = (() => {
  let u = 1, dpr = 1, W = 0, H = 0, safeL = 0, safeR = 0, touchUI = matchMedia('(pointer: coarse)').matches, local = 0, split = false;
  const B = {}; let L = null;
  const sticks = [{ id: null, ox: 0, oy: 0, mx: 0, my: 0 }, { id: null, ox: 0, oy: 0, mx: 0, my: 0 }];
  const pressedT = {}, holdPtr = new Map();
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
    const S = Math.max(8, Math.round(r * 1.3));
    return Pix.bake(S, S, g => {
      const c = S / 2; g.translate(c, c); g.lineCap = 'round';
      if (kind === 'ataque') { g.rotate(-0.8); g.fillStyle = C('wood', 3); g.fillRect(-S * 0.42, -1, S * 0.7, 2.2); g.fillStyle = C('gold', 5); g.beginPath(); g.moveTo(S * 0.22, -S * 0.12); g.lineTo(S * 0.46, 0); g.lineTo(S * 0.22, S * 0.12); g.closePath(); g.fill(); }
      if (kind === 'disparo') { g.strokeStyle = C('wood', 3); g.lineWidth = Math.max(1.4, S * 0.08); g.beginPath(); g.arc(-S * 0.08, 0, S * 0.34, -1.2, 1.2); g.stroke(); g.strokeStyle = C('bone', 4); g.lineWidth = 1; g.beginPath(); g.moveTo(-S * 0.08 + Math.cos(-1.2) * S * 0.34, Math.sin(-1.2) * S * 0.34); g.lineTo(-S * 0.08 + Math.cos(1.2) * S * 0.34, Math.sin(1.2) * S * 0.34); g.stroke(); g.fillStyle = '#d8f0ff'; g.fillRect(-S * 0.3, -1, S * 0.66, 2); g.beginPath(); g.moveTo(S * 0.42, 0); g.lineTo(S * 0.3, -S * 0.08); g.lineTo(S * 0.3, S * 0.08); g.closePath(); g.fill(); }
      if (kind === 'tormenta') { g.fillStyle = '#bfe8ff'; g.beginPath(); g.moveTo(S * 0.08, -S * 0.42); g.lineTo(-S * 0.2, S * 0.04); g.lineTo(-S * 0.02, S * 0.04); g.lineTo(-S * 0.1, S * 0.42); g.lineTo(S * 0.22, -S * 0.06); g.lineTo(S * 0.03, -S * 0.06); g.closePath(); g.fill(); }
      if (kind === 'especial') { g.fillStyle = C('lapis', 3); g.beginPath(); g.ellipse(0, 0, S * 0.3, S * 0.38, 0, 0, TAU); g.fill(); g.strokeStyle = C('gold', 5); g.lineWidth = 1.4; g.stroke(); g.fillStyle = C('bone', 3); g.fillRect(-1, -1, 2, 2); }
      if (kind === 'esquive') { g.strokeStyle = '#d8f0ff'; g.lineWidth = Math.max(1.4, S * 0.09); g.beginPath(); g.arc(0, 0, S * 0.28, -2.6, 1.1); g.stroke(); g.fillStyle = '#d8f0ff'; g.beginPath(); g.moveTo(S * 0.16, S * 0.36); g.lineTo(S * 0.38, S * 0.16); g.lineTo(S * 0.06, S * 0.12); g.closePath(); g.fill(); }
      if (kind === 'frasco') { g.fillStyle = '#e8dcc0'; g.fillRect(-S * 0.08, -S * 0.42, S * 0.16, S * 0.2); g.fillStyle = C('jade', 3); g.beginPath(); g.ellipse(0, S * 0.08, S * 0.26, S * 0.28, 0, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(-S * 0.14, -S * 0.02, 1.5, S * 0.16); }
      if (kind === 'espadas') { for (const s2 of [-1, 1]) { g.save(); g.rotate(s2 * 0.6); g.fillStyle = C('steel', 4); g.beginPath(); g.moveTo(0, -S * 0.42); g.quadraticCurveTo(S * 0.12 * s2, -S * 0.1, 0, S * 0.18); g.lineTo(-S * 0.06 * s2, S * 0.18); g.closePath(); g.fill(); g.fillStyle = C('gold', 5); g.fillRect(-S * 0.1, S * 0.18, S * 0.2, 1.6); g.restore(); } }
      if (kind === 'lluvia') { g.fillStyle = '#e6f4ff'; for (const [x, y] of [[-0.24, -0.3], [0, -0.1], [0.24, -0.34], [-0.12, 0.12], [0.16, 0.1]]) { g.fillRect(S * x, S * y - S * 0.14, 1.4, S * 0.24); g.fillRect(S * x - 1, S * y + S * 0.08, 3.4, 1.4); } }
      if (kind === 'caldero') { g.fillStyle = C('bronze', 3); g.beginPath(); g.ellipse(0, S * 0.08, S * 0.34, S * 0.24, 0, 0, TAU); g.fill(); g.fillStyle = C('jade', 4); g.beginPath(); g.ellipse(0, -S * 0.08, S * 0.28, S * 0.08, 0, 0, TAU); g.fill(); g.fillStyle = '#c8ffd8'; for (const x of [-0.12, 0.06, 0.18]) g.fillRect(S * x, -S * 0.36 + x * 6, 1.6, 1.6); }
      if (kind === 'torbellino') { g.strokeStyle = '#ffe6c0'; g.lineWidth = Math.max(1.4, S * 0.08); g.beginPath(); g.arc(0, 0, S * 0.32, 0.3, PI * 1.6); g.stroke(); g.beginPath(); g.arc(0, 0, S * 0.16, PI, PI * 2.6); g.stroke(); }
      if (kind === 'usar') { g.fillStyle = '#ffe9a8'; g.beginPath(); g.moveTo(-S * 0.1, S * 0.4); g.lineTo(-S * 0.1, -S * 0.12); g.quadraticCurveTo(-S * 0.1, -S * 0.26, S * 0.02, -S * 0.26); g.lineTo(S * 0.02, -S * 0.38); g.quadraticCurveTo(S * 0.1, -S * 0.46, S * 0.16, -S * 0.36); g.lineTo(S * 0.16, -S * 0.06); g.lineTo(S * 0.3, -S * 0.04); g.quadraticCurveTo(S * 0.38, S * 0.1, S * 0.3, S * 0.24); g.lineTo(S * 0.2, S * 0.4); g.closePath(); g.fill();
        g.fillStyle = '#c8a060'; g.fillRect(-S * 0.04, -S * 0.08, S * 0.04, S * 0.2); g.fillRect(S * 0.08, -S * 0.08, S * 0.04, S * 0.2); }
      if (kind === 'pareja') { g.lineWidth = Math.max(1.4, S * 0.09); g.strokeStyle = '#ffd470'; g.beginPath(); g.arc(-S * 0.11, 0, S * 0.2, 0, TAU); g.stroke(); g.strokeStyle = '#7fd0ff'; g.beginPath(); g.arc(S * 0.11, 0, S * 0.2, 0, TAU); g.stroke(); }
    }, { pal: Pal.set('wood', 'gold', 'lapis', 'bone', 'jade', 'steel', 'bronze').concat([[216, 240, 255], [255, 212, 112], [127, 208, 255], [191, 232, 255], [232, 220, 192], [230, 244, 255], [255, 230, 192], [200, 255, 216], [255, 255, 255]]), dither: 0, outline: 'dark', alpha: 100 });
  }
  function stickBase(r) {
    const S = r * 2 + 4;
    return Pix.bake(S, S, g => { const c = S / 2; g.fillStyle = 'rgba(12,10,20,0.55)'; g.beginPath(); g.arc(c, c, r, 0, TAU); g.fill(); g.strokeStyle = C('gold', 3); g.lineWidth = 1.5; g.beginPath(); g.arc(c, c, r - 1, 0, TAU); g.stroke();
      for (let k = 0; k < 4; k++) { const a = k * PI / 2; g.fillStyle = C('gold', 5); g.beginPath(); g.moveTo(c + Math.cos(a) * (r - 4), c + Math.sin(a) * (r - 4)); g.lineTo(c + Math.cos(a + 0.12) * (r - 9), c + Math.sin(a + 0.12) * (r - 9)); g.lineTo(c + Math.cos(a - 0.12) * (r - 9), c + Math.sin(a - 0.12) * (r - 9)); g.closePath(); g.fill(); } },
      { pal: Pal.set('gold').concat([[12, 10, 20]]), dither: 0, outline: false, alpha: 60 });
  }
  function portrait(h) {
    const S = 30, kind = h.kind;
    return Pix.bake(S + 4, S + 4, g => {
      g.fillStyle = C('gold', 2); g.fillRect(0, 0, S + 4, S + 4); g.fillStyle = C('gold', 5); g.fillRect(1, 1, S + 2, 1); g.fillRect(1, 1, 1, S + 2);
      g.fillStyle = h.id ? 'rgb(16,34,64)' : 'rgb(56,22,34)'; g.fillRect(2, 2, S, S);
      const fr = h.spr.idle[0].r; g.drawImage(fr, Hero.OX - 15 + 2, Hero.OY - 70, S, S, 2, 2, S, S);
      for (const [x, y] of [[0, 0], [S + 2, 0], [0, S + 2], [S + 2, S + 2]]) { g.fillStyle = C('gold', 6); g.fillRect(x, y, 2, 2); }
    }, { outline: false, alpha: 10 });
  }
  /* un juego de controles: palanca + 4 botones (en espejo si el ataque queda a la izquierda de la palanca) */
  function controls(who, stickX, attackX, Rb, Rs) {
    const rs = Rb * 0.62, cy = H - Rb - 18, d = Rb + rs + 8, dir = attackX > stickX ? 1 : -1;
    return { who, Rs, stick: { x: stickX, y: H - Rs - 20 },
      btn: [{ id: 'ataque', x: attackX, y: cy, r: Rb, big: true }, { id: 'especial', x: attackX - dir * d, y: cy + Rb * 0.18, r: rs }, { id: 'esquive', x: attackX - dir * d * 0.74, y: cy - d * 0.72, r: rs }, { id: 'pareja', x: attackX - dir * Rb * 0.05, y: cy - d * 1.02, r: rs }] };
  }
  function layout() {
    dpr = Render.V.dpr; W = Render.V.W; H = Render.V.H; u = Render.V.s;
    const css = getComputedStyle(document.documentElement); safeL = parseFloat(css.getPropertyValue('--sal')) || 0; safeR = parseFloat(css.getPropertyValue('--sar')) || 0;
    const k = dpr / u;
    L = { k, sets: [] };
    if (split) { const Rb = clamp(H * 0.085, 28, 40), Rs = clamp(H * 0.115, 38, 54), gap = clamp(W * 0.085, 50, 90);
      L.sets.push(controls(0, Rs + 14 + safeL, W / 2 - Rb - gap, Rb, Rs), controls(1, W - Rs - 14 - safeR, W / 2 + Rb + gap, Rb, Rs)); }
    else { const Rb = clamp(H * 0.115, 34, 52), Rs = clamp(H * 0.14, 44, 66); L.sets.push(controls(local, Rs + 22 + safeL, W - Rb - 22 - safeR, Rb, Rs)); }
    for (const S of L.sets) for (const b of S.btn) { const key = (b.big ? 'big' : 'small') + Math.round(b.r * k); if (!B[key]) B[key] = disc(Math.round(b.r * k), b.big ? 'big' : 'small'); b.disc = key; }
    for (const S of L.sets) { const kk = 'st' + Math.round(S.Rs * k); if (!B[kk]) B[kk] = stickBase(Math.round(S.Rs * k)); S.base = kk; const nk = 'small' + Math.round(S.Rs * 0.42 * k); if (!B[nk]) B[nk] = disc(Math.round(S.Rs * 0.42 * k), 'small'); S.knob = nk; }
  }
  const ICON = { guard: ['ataque', 'especial', 'ATAQUE', 'ESCUDO'], arch: ['disparo', 'lluvia', 'DISPARO', 'LLUVIA'], alch: ['frasco', 'caldero', 'FRASCO', 'CALDERO'], dancer: ['espadas', 'torbellino', 'ESPADAS', 'TORBELLINO'] };
  // el arma de otro tipo en el botón de ataque: su ícono del equipo, grande y nítido
  function weaponIcon(kind, wt, r) { const k = 'w_' + kind + wt + r; if (B[k]) return B[k]; if (typeof Iconos === 'undefined') return null;
    const src = Iconos.of({ slot: 'weapon', wt, w: 'babilonia', rar: 1 }, kind), S = Math.max(8, Math.round(r * 1.3)), c = Pix.canvas(S, S), g = c.getContext('2d'), sc = Math.max(1, Math.floor(S / src.width));
    g.imageSmoothingEnabled = false; g.drawImage(src, Math.round((S - src.width * sc) / 2), Math.round((S - src.height * sc) / 2), src.width * sc, src.height * sc); return (B[k] = c); }
  function getIcon(name, r) { const k = 'i_' + name + r; return B[k] || (B[k] = icon(name, r)); }
  // una gema por don (apagada si ese espacio está vacío; la del don dúo, de dos colores) y el medallón de cada jugador en el cordón del Lazo
  const lag = [null, null], blag = { e: null, v: 1 };
  const gema = c => { const k = 'g_' + c; return B[k] || (B[k] = Pix.bake(9, 9, g => { const col = c === 'duo' ? '#ffe9a8' : c || '#3a3044'; g.fillStyle = col; g.beginPath(); g.moveTo(4.5, 0.6); g.lineTo(8.2, 4.5); g.lineTo(4.5, 8.4); g.lineTo(0.8, 4.5); g.closePath(); g.fill(); if (c === 'duo') { g.fillStyle = '#7fd0ff'; g.fillRect(4.5, 1, 4, 7); } if (c) { g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillRect(3, 3, 2, 1); g.fillRect(3, 3, 1, 2); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(5, 6, 1, 1); g.fillRect(4, 7, 1, 1); } }, { dither: 0, outline: 'dark', alpha: 120 })); };
  const medalla = s => B['md' + s] || (B['md' + s] = Pix.bake(11, 11, g => { const r = Game.PCOL[s].ring; g.fillStyle = C('gold', 4); g.beginPath(); g.arc(5.5, 5.5, 4.6, 0, TAU); g.fill(); g.fillStyle = Col.str(r); g.beginPath(); g.arc(5.5, 5.5, 3.1, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(4, 4, 2, 1); g.fillRect(4, 4, 1, 2); }, { dither: 0, outline: 'dark' }));
  function portraitOf(h) { const k = 'p_' + h.kind + h.id; return B[k] || (B[k] = portrait(h));
  }

  /* ---------- dibujo ---------- */
  function draw(ctx) {
    if (!L) layout();
    const G = Game.G, k = L.k, T = G.time, hw = W * k, hh = H * k;
    ctx.setTransform(u, 0, 0, u, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false;
    const P = (x, y, c) => ctx.drawImage(c, Math.round(x), Math.round(y));
    // a cada lado, su héroe: retrato con marco, nombre, vida, la carga del especial y las gemas de sus dones
    const top = 6, side = 8 + safeL * k, NG = '#140c14', gold = i => Pal.c('gold', i);
    if (G.duel) Arena.hud(ctx, { hw, hh, u, safeL: safeL * k, safeR: safeR * k }); else {
    for (const i of [0, 1]) {
      const h = G.heroes[i], right = i === 1, px = right ? hw - 8 - safeR * k - 34 : side;
      if (h.down) ctx.globalAlpha = 0.45; P(px, top, portraitOf(h)); ctx.globalAlpha = 1;
      const bw = Math.round(Math.min(92, hw * 0.17)), bx = right ? px - 5 - bw : px + 39, by = top + 11;
      const q0 = API.net && API.names && API.names[i] ? API.names[i].toUpperCase().slice(0, 12) + ' ·' : h.P.name, nv = G.floor && !G.demo && typeof Oficios !== 'undefined' ? ' · NV ' + Oficios.lvl(i) : '', ia = G.ctrl[i] === 'ai' && !G.demo ? ' · IA' : '', cabe = hw / 2 - Math.min(150, hw * 0.3) / 2 - (touchUI ? (right ? 52 : 89) * k : 16) - 39 - side; // (sin montarse en el Lazo ni en los botones)
      Pix.text(ctx, [q0 + ' ' + h.name + nv + ia, q0 + ' ' + h.name + ia, q0 + ' ' + h.name, h.name].find(s => Pix.textW(s) <= cabe) || h.name, right ? bx + bw : bx, top + 1, { col: '#f6ead0', outline: NG, align: right ? 'right' : 'left' });
      // la vida: canal hundido con filo de oro, y detrás la vida que se acaba de perder (se vacía despacio)
      const hp = clamp(h.hp, 0, 1); lag[i] = lag[i] == null || lag[i] < hp ? hp : Math.max(hp, lag[i] - 0.006); const low2 = hp < 0.3 && !h.down, fw = Math.round(bw * hp), lw2 = Math.round(bw * lag[i]), X = w => (right ? bx + bw - w : bx);
      ctx.fillStyle = NG; ctx.fillRect(bx - 2, by - 2, bw + 4, 11); ctx.fillStyle = gold(4); ctx.fillRect(bx - 1, by - 2, bw + 2, 1); ctx.fillStyle = gold(2); ctx.fillRect(bx - 1, by + 8, bw + 2, 1); ctx.fillStyle = gold(5); ctx.fillRect(bx - 3, by - 1, 2, 9); ctx.fillRect(bx + bw + 1, by - 1, 2, 9); ctx.fillStyle = gold(2); ctx.fillRect(bx - 3, by + 6, 2, 2); ctx.fillRect(bx + bw + 1, by + 6, 2, 2);
      ctx.fillStyle = '#341620'; ctx.fillRect(bx, by, bw, 7); ctx.fillStyle = '#f2d08a'; ctx.fillRect(X(lw2), by, lw2, 7); const pul = low2 ? 0.5 + 0.5 * Math.sin(T * 9) : 0;
      ctx.fillStyle = low2 && pul > 0.5 ? '#ff5a44' : '#cc3a34'; ctx.fillRect(X(fw), by, fw, 7); ctx.fillStyle = '#ff9a78'; ctx.fillRect(X(fw), by, fw, 2); ctx.fillStyle = '#ffd0b0'; ctx.fillRect(X(fw), by, fw, 1); ctx.fillStyle = '#84202a'; ctx.fillRect(X(fw), by + 5, fw, 2);
      ctx.fillStyle = 'rgba(20,12,20,0.42)'; for (let x = 1; x < 10; x++) ctx.fillRect(bx + Math.round(bw * x / 10), by, 1, 7);
      // la carga del especial (se llena y brilla) y las gemas de sus dones: golpe, poder, paso, lazo y bendición (y los dúo)
      const spf = 1 - clamp(h.sp / Game.SPCD[h.kind], 0, 1), sw = 26, sy = by + 12, sx0 = right ? bx + bw - sw : bx; ctx.fillStyle = NG; ctx.fillRect(sx0 - 1, sy, sw + 2, 5); ctx.fillStyle = '#2c2238'; ctx.fillRect(sx0, sy + 1, sw, 3);
      ctx.fillStyle = spf >= 1 ? Col.str(h.P.ring) : '#8a7c98'; ctx.fillRect(right ? sx0 + sw - Math.round(sw * spf) : sx0, sy + 1, Math.round(sw * spf), 3); if (spf >= 1) { ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.fillRect(sx0, sy + 1, sw, 1); }
      if (G.floor && !G.demo) { const D = G.dones[i] || []; ['ataque', 'especial', 'esquive', 'pareja', 'pasivo'].forEach((sl, n) => { const dn = D.find(q => !q.duo && q.slot === sl), x = right ? bx + bw - sw - 10 - n * 9 : bx + sw + 4 + n * 9; P(x, sy - 2, gema(dn ? (Dones.PAT[dn.p] || {}).col : null)); });
        const nd = D.filter(q => q.duo).length; for (let n = 0; n < Math.min(4, nd); n++) P(right ? bx + bw - sw - 10 - (5 + n) * 9 : bx + sw + 4 + (5 + n) * 9, sy - 2, gema('duo')); }
    }
    // el Lazo: un cordón de dos hilos que sale de los medallones de cada uno y se junta en el medio
    const lw = Math.round(Math.min(150, hw * 0.3)), lx = Math.round(hw / 2 - lw / 2), ly = top + 9, full = G.lazo >= 100, fw = Math.round(lw / 2 * G.lazo / 100);
    ctx.fillStyle = NG; ctx.fillRect(lx - 1, ly - 3, lw + 2, 7); ctx.fillStyle = gold(2); ctx.fillRect(lx, ly - 3, lw, 1); ctx.fillRect(lx, ly + 3, lw, 1); ctx.fillStyle = '#241a30'; ctx.fillRect(lx, ly - 2, lw, 5);
    for (const s of [0, 1]) { const c1 = Col.str(Game.PCOL[s].ring), c2 = Col.str(Col.mix(Game.PCOL[s].ring, [20, 10, 24], 0.45)); for (let q = 0; q < fw; q++) { const x = s ? lx + lw - 1 - q : lx + q, w1 = Math.round(Math.sin(q * 0.55 - T * 4) * 1.4), fr = q === fw - 1; ctx.fillStyle = c2; ctx.fillRect(x, ly - w1, 1, 1); ctx.fillStyle = fr ? '#ffffff' : c1; ctx.fillRect(x, ly + w1, 1, 1); if ((q + ((T * 24) | 0)) % 13 === 0) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x, ly + w1, 1, 1); } } }
    if (full) { const p = 0.5 + 0.5 * Math.sin(T * 8); ctx.fillStyle = `rgba(255,244,210,${0.35 + p * 0.5})`; ctx.fillRect(lx, ly - 2, lw, 5); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + 0.25 * p; ctx.drawImage(FX.glow('#ffd890'), lx - 10, ly - 18, lw + 20, 36); ctx.restore(); }
    for (const [x, s] of [[lx - 6, 0], [lx + lw + 5, 1]]) P(x - 5, ly - 5, medalla(s));
    // las llamas de la subida cuelgan del cordón (y el nombre del Lazo va en el hueco del medio)
    const brilla = (c, x, y, r, a) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.drawImage(FX.glow(c), x - r, y - r, r * 2, r * 2); ctx.restore(); }, hay = typeof Cierre !== 'undefined' && Cierre.hud(ctx, hw / 2, ly + 7, P, brilla), dy = hay ? 5 : 0;
    Pix.text(ctx, full ? '¡LAZO LISTO! · PAREJA' : 'LAZO', hw / 2, hay ? ly - 3 : ly + 7, { col: full ? '#fff6d8' : 'rgba(233,220,192,0.75)', outline: NG, align: 'center' });
    // lo que llevan entre los dos: oro, partes de jefe, llaves y maldiciones, cada cosa con su ícono
    { const R = [['oro', G.gold], ['parte', G.parts]].concat(G.keys ? [['llave', G.keys]] : [], typeof Viva !== 'undefined' && Viva.nCurses() ? [['maldicion', Viva.nCurses()]] : []); let w = -6; for (const [, n] of R) w += 15 + Pix.textW(String(n)) + 6; let x = Math.round(hw / 2 - w / 2); const y = ly + 20 + dy;
      for (const [ic, n] of R) { P(x, y - 3, IU.icono(ic)); x += 15; Pix.text(ctx, String(n), x, y, { col: ic === 'maldicion' ? '#d8a0ff' : '#f2dfa8', outline: NG }); x += Pix.textW(String(n)) + 6; } }
    // dónde están (al llegar y con la sala en calma; en plena pelea no estorba)
    if (!G.sub && (G.floor && !G.demo ? G.cleared || (G.rt || 0) < 5 : true)) Pix.text(ctx, `PISO ${G.room.n} · ${G.room.name}`, hw / 2, ly + 32 + dy, { col: '#c9b48a', outline: NG, align: 'center' });
    if (typeof Sotano !== 'undefined') Sotano.hud(ctx, hw / 2, ly + 43 + dy);
    if (G.boss && G.boss.state !== 'enter') { const e = G.boss, bw = Math.round(Math.min(240, hw * 0.42)), bx = Math.round(hw / 2 - bw / 2), by = Math.round(hh - (touchUI ? 20 : 30)), f = clamp(e.hp / e.max, 0, 1), br = e.phase === 2 || e.phase === 3; if (blag.e !== e.kind || blag.v < f) { blag.e = e.kind; blag.v = f; } else blag.v = Math.max(f, blag.v - 0.004);
      ctx.fillStyle = NG; ctx.fillRect(bx - 4, by - 4, bw + 8, 14); ctx.fillStyle = gold(5); ctx.fillRect(bx - 3, by - 3, bw + 6, 1); ctx.fillStyle = gold(3); ctx.fillRect(bx - 3, by - 2, 1, 10); ctx.fillRect(bx + bw + 2, by - 2, 1, 10); ctx.fillStyle = gold(1); ctx.fillRect(bx - 3, by + 8, bw + 6, 1);
      ctx.fillStyle = '#2a1420'; ctx.fillRect(bx, by, bw, 6); ctx.fillStyle = '#fff0c8'; ctx.fillRect(bx, by, Math.round(bw * blag.v), 6); ctx.fillStyle = br ? '#f0702a' : '#e0a83c'; ctx.fillRect(bx, by, Math.round(bw * f), 6); ctx.fillStyle = br ? '#ffc080' : '#fff2c0'; ctx.fillRect(bx, by, Math.round(bw * f), 1); ctx.fillStyle = br ? '#9a3018' : '#96621c'; ctx.fillRect(bx, by + 4, Math.round(bw * f), 2);
      ctx.fillStyle = NG; for (const q of [0.25, 0.5, 0.75]) ctx.fillRect(Math.round(bx + bw * q), by, 1, 6); for (const x of [bx - 8, bx + bw + 8]) P(x - 7, by - 4, Util.sign('boss'));
      Pix.text(ctx, e.title || Game.BOSS_TITLE[e.kind] || 'EL LAMASSU · GUARDIÁN DE LA PUERTA', hw / 2, by - 13, { col: '#ffe2a0', outline: NG, align: 'center' }); } else blag.e = null; }
    if (G.duel && (G.duel.ph === 'fin' || G.duel.ph === 'don')) return;
    if (!touchUI) {
      if (G.boonOffer) return; if (G.duel && (G.duel.round > 1 || (G.duel.ph === 'pelea' && G.duel.t > 8))) return;
      if (API.net) { // en línea: solo los de este aparato, bajo su lado de la pantalla
        const KT = ['WASD · J K L I · B MOCHILA', 'FLECHAS · 1 2 3 0 · N MOCHILA'];
        for (const li of [0, 1]) { const s = API.seatOf(li); if (s < 0) continue; Pix.text(ctx, (li ? 'TÚ (J2 DEL TECLADO): ' : 'TÚ: ') + KT[li], s ? hw * 0.75 : hw * 0.25, hh - 12, { col: s ? 'rgba(160,214,255,0.8)' : 'rgba(255,214,140,0.8)', outline: '#140c14', align: 'center' }); }
        return; }
      if (G.floor && !G.demo && G.playT > 120 && !(G.cleared && G.floor.seq[G.floor.idx].kind === 'camp')) return; // (las teclas se recuerdan al empezar y en los campamentos; después no estorban)
      if (G.duel) { Pix.text(ctx, 'J1: WASD · J K L · I FURIA', hw * 0.25, hh - 12, { col: 'rgba(255,214,140,0.85)', outline: '#140c14', align: 'center' }); Pix.text(ctx, 'J2: FLECHAS · 1 2 3 · 0 FURIA', hw * 0.75, hh - 12, { col: 'rgba(160,214,255,0.85)', outline: '#140c14', align: 'center' }); return; }
      Pix.text(ctx, 'J1: WASD · J K L I · B MOCHILA · TAB MAPA', hw * 0.25, hh - 12, { col: 'rgba(255,214,140,0.8)', outline: '#140c14', align: 'center' });
      Pix.text(ctx, G.ctrl[1] === 'human' ? 'J2: FLECHAS · 1 2 3 0 · N MOCHILA' : 'J2: TOCA LAS FLECHAS PARA ENTRAR', hw * 0.75, hh - 12, { col: 'rgba(160,214,255,0.8)', outline: '#140c14', align: 'center' }); return; }
    if (split) { ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(Math.round(hw / 2), Math.round(hh * 0.55), 1, Math.round(hh * 0.4)); }
    const near = dist(G.heroes[0], G.heroes[1]) < 90;
    for (const S of L.sets) {
      const st = sticks[S.who], me = G.heroes[S.who], IC = ICON[me.kind], B0 = B[S.base], Kn = B[S.knob];
      const sp = st.id != null ? { x: st.ox, y: st.oy } : S.stick;
      ctx.globalAlpha = st.id != null ? 1 : 0.7; P(sp.x * k - B0.width / 2, sp.y * k - B0.height / 2, B0);
      P((sp.x + st.mx * S.Rs * 0.55) * k - Kn.width / 2, (sp.y + st.my * S.Rs * 0.55) * k - Kn.height / 2, Kn); ctx.globalAlpha = 1;
      if (split) Pix.text(ctx, S.who ? 'J2' : 'J1', sp.x * k, sp.y * k - S.Rs * k - 9, { col: Col.str(me.P.ring), outline: '#140c14', align: 'center' });
      for (const b of S.btn) {
        const hot = b.id === 'pareja' && (G.duel ? G.duel.furia[S.who] >= 100 : near || G.lazo >= 100), pr = (pressedT[S.who + b.id] || 0) > T || (b.id === 'ataque' && G.hold[S.who]);
        const use = b.id === 'ataque' && typeof Torre !== 'undefined' && Torre.nearInter(me);
        const wt = (G.gear && G.gear[S.who] && G.gear[S.who].wt) | 0, wIc = b.id === 'ataque' && !use && wt ? weaponIcon(me.kind, wt, Math.round(b.r * k)) : null; // (otro tipo de arma: su dibujo en el botón)
        const c = B[b.disc], ic = wIc || getIcon(use ? 'usar' : b.id === 'ataque' ? IC[0] : b.id === 'especial' ? IC[1] : b.id, Math.round(b.r * k));
        const x = b.x * k, y = b.y * k + (pr ? 1 : 0);
        if (hot) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter'; const r = b.r * dpr * 1.9; ctx.globalAlpha = 0.5 + 0.3 * Math.sin(T * 6); ctx.drawImage(FX.glow(G.lazo >= 100 ? '#ffe0a0' : '#8fd8ff'), b.x * dpr - r, b.y * dpr - r, r * 2, r * 2); ctx.restore(); }
        ctx.globalAlpha = pr ? 0.8 : 0.92; P(x - c.width / 2, y - c.height / 2, c); P(x - ic.width / 2, y - ic.height / 2, ic); ctx.globalAlpha = 1;
        if (b.id === 'especial' && me.sp > 0) { const f = clamp(me.sp / Game.SPCD[me.kind], 0, 1); ctx.fillStyle = 'rgba(8,6,14,0.62)'; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, b.r * k - 1, -PI / 2, -PI / 2 + TAU * f); ctx.closePath(); ctx.fill(); }
        if (use) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'lighter'; const r = b.r * dpr * 1.7; ctx.globalAlpha = 0.45 + 0.25 * Math.sin(T * 6); ctx.drawImage(FX.glow('#ffe0a0'), b.x * dpr - r, b.y * dpr - r, r * 2, r * 2); ctx.restore(); }
        if (!split || b.big) { const lab = use ? 'USAR' : b.id === 'ataque' ? (wt && typeof Equipo !== 'undefined' ? Equipo.WNAME[me.kind][wt].toUpperCase() : IC[2]) : b.id === 'especial' ? IC[3] : b.id === 'pareja' && G.duel ? 'FURIA' : b.id.toUpperCase();
          Pix.text(ctx, lab, x, y + b.r * k + 3, { col: hot ? '#cdeeff' : '#e9dcc0', outline: '#140c14', align: 'center' }); }
      }
    }
  }

  /* ---------- entrada ---------- */
  function setOf(x) { if (!L) return null; if (!split) return L.sets[0]; return L.sets[x < W / 2 ? 0 : 1]; }
  function hitBtn(S, x, y) { for (const b of S.btn) if (Math.hypot(x - b.x, y - b.y) < b.r * 1.25) return b.id; return null; }
  function bind(cv) {
    cv.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' && !touchUI) { touchUI = true; L = null; }
      if (!touchUI) return; if (!L) layout();
      if (typeof Torre !== 'undefined' && Game.G.floor && !Game.G.boonOffer) { // el mapa del piso: tocar el Lazo o el oro arriba (o el botón del mapa) lo abre; tocar con el mapa abierto lo cierra
        if (Torre.mapHit(e.clientX, e.clientY)) return;
        if (Game.G.floor.rows && !Game.G.trans && e.clientY < 56 && Math.abs(e.clientX - W / 2) < 62) { Torre.toggleMap(true); return; } }
      const S = setOf(e.clientX); if (!S) return;
      const id = hitBtn(S, e.clientX, e.clientY), who = S.who;
      if (id) { pressedT[who + id] = Game.G.time + 0.12; Game.press(id, who); if (id === 'ataque') { Game.G.hold[who] = true; holdPtr.set(e.pointerId, who); } return; }
      const st = sticks[who], zone = split ? (who === 0 ? e.clientX < W * 0.26 : e.clientX > W * 0.74) : e.clientX < W * 0.48;
      if (zone && st.id == null) { st.id = e.pointerId; st.ox = e.clientX; st.oy = e.clientY; st.mx = st.my = 0; try { cv.setPointerCapture(e.pointerId); } catch (_) {} }
    });
    cv.addEventListener('pointermove', e => {
      sticks.forEach((st, i) => { if (e.pointerId !== st.id) return; const S = L.sets.find(s => s.who === i) || L.sets[0];
        let dx = (e.clientX - st.ox) / (S.Rs * 0.8), dy = (e.clientY - st.oy) / (S.Rs * 0.8); const l = Math.hypot(dx, dy);
        if (l > 1.35) { st.ox += (dx / l) * (l - 1.35) * S.Rs * 0.8; st.oy += (dy / l) * (l - 1.35) * S.Rs * 0.8; dx = dx / l * 1.35; dy = dy / l * 1.35; }
        const m = Math.min(1, Math.hypot(dx, dy) / 0.6), a = Math.atan2(dy, dx), on = Math.hypot(dx, dy) > 0.08;
        st.mx = on ? Math.cos(a) * m : 0; st.my = on ? Math.sin(a) * m : 0; });
    });
    const up = e => { for (const st of sticks) if (e.pointerId === st.id) { st.id = null; st.mx = st.my = 0; } if (holdPtr.has(e.pointerId)) { const w = holdPtr.get(e.pointerId); Game.G.hold[w] = false; holdPtr.delete(e.pointerId); Game.release('ataque', w); } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    const K1 = { j: 'ataque', ' ': 'ataque', k: 'especial', l: 'esquive', i: 'pareja' };
    const K2 = { Numpad1: 'ataque', Comma: 'ataque', Numpad2: 'especial', Period: 'especial', Numpad3: 'esquive', Slash: 'esquive', Minus: 'esquive', Numpad0: 'pareja', KeyM: 'pareja' };
    // teclado: J1 (WASD…) y J2 (flechas…) son los jugadores de ESTE aparato; en línea cada uno va a su puesto (seatOf)
    addEventListener('keydown', e => { const k = e.key.toLowerCase(), G = Game.G, s0 = API.seatOf(0), s1 = API.seatOf(1); Game.Input.keys[k] = true; Game.Input.keys[e.code] = true;
      if (K2[e.code] || e.code.startsWith('Arrow')) e.preventDefault();
      if (e.code === 'Tab') { e.preventDefault(); if (!e.repeat && typeof Torre !== 'undefined' && G.floor) Torre.toggleMap(); return; }
      if (e.repeat) return;
      if (!API.net) {
        if (K1[k] || ('wasd'.includes(k) && k.length === 1)) { if (G.ctrl[0] !== 'human') Game.setControl('human', G.ctrl[1]); }
        if (K2[e.code] || e.code.startsWith('Arrow')) { if (G.ctrl[1] !== 'human') { Game.setControl(G.ctrl[0], 'human'); FX.text(G.heroes[1].x, G.heroes[1].y - 70, '¡J2 ENTRA!', '#9fd8ff'); } }
      }
      if (K1[k] && s0 >= 0) { pressedT[s0 + K1[k]] = G.time + 0.12; Game.press(K1[k], s0); if (K1[k] === 'ataque') G.hold[s0] = true; }
      if (K2[e.code] && s1 >= 0) { pressedT[s1 + K2[e.code]] = G.time + 0.12; Game.press(K2[e.code], s1); if (K2[e.code] === 'ataque') G.hold[s1] = true; } });
    addEventListener('keyup', e => { const k = e.key.toLowerCase(), s0 = API.seatOf(0), s1 = API.seatOf(1); Game.Input.keys[k] = false; Game.Input.keys[e.code] = false;
      if (K1[k] === 'ataque' && s0 >= 0) { Game.G.hold[s0] = false; Game.release('ataque', s0); } if (K2[e.code] === 'ataque' && s1 >= 0) { Game.G.hold[s1] = false; Game.release('ataque', s1); } });
  }
  /* cada cuadro: palancas y teclas → movimiento de cada jugador */
  function update() {
    const k = Game.Input.keys, P = Game.Input.p;
    P[0].mx = P[0].my = P[1].mx = P[1].my = 0;
    const add = (i, x, y) => { P[i].mx += x; P[i].my += y; };
    if (split) { add(0, sticks[0].mx, sticks[0].my); add(1, sticks[1].mx, sticks[1].my); } else add(local, sticks[local].mx, sticks[local].my);
    const s0 = API.seatOf(0), s1 = API.seatOf(1);
    if (s0 >= 0) add(s0, (k.d ? 1 : 0) - (k.a ? 1 : 0), (k.s ? 1 : 0) - (k.w ? 1 : 0));
    if (s1 >= 0) add(s1, (k.ArrowRight ? 1 : 0) - (k.ArrowLeft ? 1 : 0), (k.ArrowDown ? 1 : 0) - (k.ArrowUp ? 1 : 0));
    for (const p of P) { const l = Math.hypot(p.mx, p.my); if (l > 1) { p.mx /= l; p.my /= l; } }
  }
  const API = { draw, layout, bind, update, portraitOf, gema, setTouch(v) { touchUI = v; L = null; }, relayout() { L = null; },
    // en línea: qué puesto juega cada jugador de este aparato (−1 = nadie) y si es partida en línea
    seatOf: i => i, net: false, names: null,
    get touch() { return touchUI; }, get local() { return local; }, set local(v) { if (local !== v) { local = v; sticks[1 - v].id = null; } L = null; },
    get split() { return split; }, set split(v) { split = v; L = null; } };
  return API;
})();
