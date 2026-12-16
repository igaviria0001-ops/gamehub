/* =========================================================================
   LAS LLAMAS A LA VISTA Y EL CIERRE DE LA SUBIDA (pedido 12)
   · lampara(estado, cuadro): la lámpara de barro con su llama. Salen en tres
     lugares con el mismo dibujo: arriba, bajo el Lazo; en el campamento,
     delante de la hoguera; y grandes, en la tarjeta que dice que se apagó una.
   · El atajo: un montacargas de madera en el campamento (aparece cuando ya
     habían llegado a la sala del jefe).
   · El cierre: de noche, la torre con los pisos que alcanzaron encendidos y
     su bandera en el más alto; a la izquierda, hasta dónde llegaron, qué los
     detuvo, cuánto faltaba, un consejo y lo que se quedan. La misma pantalla
     deja escoger desde qué piso volver a subir (la torre se toca) y arma la
     postal para presumir.
   Se usa en dos partes: dentro del juego (G.fs, al quedarse sin llamas) y
   desde los menús (pantalla 9), al seguir una partida cuya subida terminó.
   ========================================================================= */
const Cierre = (() => {
  const G = Game.G, WK = ['babilonia', 'egipto', 'angkor', 'andes', 'norte', 'persia', 'cima'], C = (n, i) => Pal.c(n, i);
  const online = () => typeof NetPlay !== 'undefined' && NetPlay.on && G.net, client = () => online() && NetPlay.isClient;

  /* ---------- la lámpara: plato de barro con filo de bronce y la llama encima (seis cuadros); apagada, la mecha y un hilo de humo ---------- */
  const LW = 13, LH = 17, lamp = {};
  function lampara(on, f) { const k = (on ? 'l' : 'a') + (on ? f % 6 : 0); return lamp[k] || (lamp[k] = Pix.bake(LW, LH, g => { const cx = 6.5, b = 13;
      g.fillStyle = C('clay', 1); g.beginPath(); g.moveTo(0.8, b - 1); g.quadraticCurveTo(2, b + 3, cx, b + 3); g.quadraticCurveTo(11, b + 3, 12.2, b - 1); g.closePath(); g.fill(); g.fillStyle = C('clay', 3); g.fillRect(2, b, 4, 1); g.fillStyle = C('gold', on ? 5 : 2); g.fillRect(1, b - 2, 11, 1.4); g.fillStyle = C('gold', on ? 6 : 3); g.fillRect(2, b - 2, 4, 1);
      if (!on) { g.fillStyle = '#2a1c24'; g.fillRect(6, b - 5, 1, 3); g.fillStyle = '#6a4a4a'; g.fillRect(6, b - 5, 1, 1); return; }
      const s = [0, 0.7, 1.2, 0.3, -0.7, -1.1][f], h = [10.6, 11.4, 10.2, 11, 11.6, 10.4][f], fl = (w, hh, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(cx - w, b - 4.4); g.quadraticCurveTo(cx - w * 1.1, b - 2 - hh * 0.5, cx + s, b - 2 - hh); g.quadraticCurveTo(cx + w * 1.15, b - 2 - hh * 0.45, cx + w, b - 4.2); g.quadraticCurveTo(cx, b - 0.6, cx - w, b - 4.4); g.closePath(); g.fill(); };
      fl(4.2, h, '#e8541c'); fl(3.2, h * 0.82, '#ff9a2a'); fl(2.1, h * 0.6, '#ffd860'); fl(1, h * 0.38, '#fffbe0');
    }, { pal: Pal.set('clay', 'gold').concat(['#e8541c', '#ff9a2a', '#ffd860', '#fffbe0', '#2a1c24', '#6a4a4a'].map(Col.hex)), dither: 0, outline: 'dark', alpha: 110 })); }
  // humo de la que se acaba de apagar: motas que suben y se abren
  function humo(ctx, x, y, t, u, a) { for (let k = 0; k < 7; k++) { const q = (t * 0.55 + k / 7) % 1, r = 1 + q * 2.6; ctx.globalAlpha = a * (1 - q) * 0.55; ctx.fillStyle = k % 2 ? '#a99cb8' : '#7a6e8c'; ctx.fillRect(Math.round(x + Math.sin(q * 5 + k) * (1 + q * 4) * u - r * u / 2), Math.round(y - q * 20 * u), Math.round(r) * u, Math.round(r) * u); } ctx.globalAlpha = 1; }

  /* ---------- arriba, colgadas del cordón del Lazo (px de arte; la llama que cambió salta un momento) ---------- */
  function hud(ctx, cx, y, P, glow) { const L = G.ll; if (!L || !G.floor || !G.floor.rows || G.demo || G.duel) return false; const T = G.time, n = L.max, dx = 17, x0 = cx - (n - 1) * dx / 2, Q = G.llT && G.llT.t < 1.6 ? G.llT : null;
    for (let i = 0; i < n; i++) { const on = i < L.n, x = x0 + i * dx, q = Q && Q.i === i ? Q : null, salto = q ? Math.sin(Math.min(1, q.t / 0.35) * PI) * 5 : 0, baja = L.n === 1 && i === 0 ? Math.sin(T * 7) * 0.6 : 0; ctx.fillStyle = '#140c14'; ctx.fillRect(Math.round(x) - 1, y - 3, 3, 4); ctx.fillStyle = C('gold', 3); ctx.fillRect(Math.round(x), y - 3, 1, 4);
      if (on || (q && q.k === 'si')) glow(q ? '#ffe0a0' : L.n === 1 ? '#ff5a2a' : '#ff9a3a', x, y + 6, (q ? 20 : 12) + baja, q ? 0.9 : 0.5 + 0.1 * Math.sin(T * 6 + i)); P(x - LW / 2, y - 1 - salto + baja, lampara(on, Math.floor(T * 9 + i * 2) % 6)); if (q && q.k === 'no') humo(ctx, x, y + 2, q.t, 1, 1 - q.t / 1.6); }
    return true; }
  function tick(real) { if (G.llT) { G.llT.t += real; if (G.llT.t > 1.6) G.llT = null; } }

  /* ---------- la tarjeta: se apagó una llama (sobre negro, mientras despiertan en el campamento) ---------- */
  function velas(ctx, cx, cy, n, max, t, u, perdida) { const s = u * 4, dx = (LW + 7) * s; for (let i = 0; i < max; i++) { const x = cx + (i - (max - 1) / 2) * dx, era = i === perdida && t < 0.75, on = i < n || era, tiem = i === perdida && t < 0.75 ? Math.sin(t * 60) * u : 0; if (on) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= (era ? 0.7 - t * 0.5 : 0.62) + 0.08 * Math.sin(t * 9 + i); const r = 26 * s * 0.5; ctx.drawImage(FX.glow('#ff9a3a'), x - r, cy - r * 1.1, r * 2, r * 2); ctx.restore(); }
      IU.dib(ctx, lampara(on, Math.floor(t * 9 + i * 2) % 6), x - LW * s / 2 + tiem, cy - LH * s / 2, s); if (i === perdida && t >= 0.75) { ctx.save(); humo(ctx, x, cy - 1 * s, t, u * 2, clamp(2.6 - t, 0, 1)); ctx.restore(); } } }
  function tarjeta(ctx, T, W, H, d, u) { const c = /^llama(\d)(\d)$/.exec(T.card.k), m = Menus.M(), t = T.ph === 'dark' ? T.t : 3, n = +c[1], max = +c[2], a = ctx.globalAlpha; velas(ctx, W / 2, H * 0.34, n, max, t, u, n); ctx.globalAlpha = a * clamp((t - 0.6) / 0.4, 0, 1); IU.titulo(ctx, 'Se apagó una llama', W / 2, H * 0.62, 25 * m, { rampa: 'fuego', max: W * 0.86 }); IU.regla(ctx, W / 2, H * 0.655, 250 * m * d); const P = String(T.card.sub || '').split(' · '); IU.txt(ctx, P.slice(0, 2).join(' · '), W / 2, H * 0.73, 13 * m, { c: '#ffe2b0', al: 'center', max: W * 0.88 }); if (P[2]) IU.txt(ctx, P[2], W / 2, H * 0.79, 11 * m, { c: '#d09a7a', al: 'center' }); }

  /* ---------- en el campamento: las lámparas delante de la hoguera y el montacargas ---------- */
  let lift = null;
  const monta = () => lift || (lift = Pix.bake(60, 78, g => { g.translate(30, 74); // dos postes con su viga, la polea, la soga y la plataforma que sube
    for (const s of [-1, 1]) { g.fillStyle = C('wood', 1); g.fillRect(s * 22 - 3, -68, 6, 68); g.fillStyle = C('wood', 3); g.fillRect(s * 22 - 3, -68, 2, 68); g.fillStyle = C('rope' in Pal.R ? 'rope' : 'straw', 3); for (const y of [-56, -30, -10]) g.fillRect(s * 22 - 3, y, 6, 2); g.fillStyle = C('stone', 2); g.fillRect(s * 22 - 5, -3, 10, 5); g.fillStyle = C('stone', 4); g.fillRect(s * 22 - 5, -3, 10, 1); }
    g.fillStyle = C('wood', 2); g.fillRect(-28, -72, 56, 6); g.fillStyle = C('wood', 4); g.fillRect(-28, -72, 56, 1.6); g.fillStyle = C('gold', 3); for (const x of [-26, 23]) g.fillRect(x, -71, 3, 4);
    g.fillStyle = C('bronze', 2); g.beginPath(); g.arc(0, -62, 6, 0, TAU); g.fill(); g.fillStyle = C('bronze', 4); g.beginPath(); g.arc(-0.6, -62.6, 4, 0, TAU); g.fill(); g.fillStyle = C('bronze', 1); g.beginPath(); g.arc(0, -62, 1.6, 0, TAU); g.fill();
    g.fillStyle = C('straw', 3); g.fillRect(-6, -62, 1.6, 34); g.fillRect(5, -62, 1.6, 34); g.strokeStyle = C('straw', 2); g.lineWidth = 1.2; g.beginPath(); g.moveTo(-5, -28); g.lineTo(-17, -10); g.moveTo(5.6, -28); g.lineTo(17, -10); g.stroke();
    g.fillStyle = C('wood', 1); g.fillRect(-20, -9, 40, 7); for (let x = -19; x < 19; x += 8) { g.fillStyle = C('wood', 3 + ((x / 8) & 1)); g.fillRect(x, -9, 7, 4); } g.fillStyle = C('gold', 4); g.fillRect(-20, -5, 40, 1);
    g.fillStyle = C('crimson', 2); g.beginPath(); g.moveTo(-9, -50); g.lineTo(9, -50); g.lineTo(9, -34); g.lineTo(0, -30); g.lineTo(-9, -34); g.closePath(); g.fill(); g.fillStyle = C('crimson', 4); g.fillRect(-9, -50, 18, 1.4); g.fillStyle = C('gold', 5); g.fillRect(-5, -46, 3, 4); g.fillRect(2, -46, 3, 4); g.fillRect(-5, -40, 10, 2); g.fillRect(-1, -42, 2, 2); // (el tapiz con la cara del jefe)
  }, { pal: Pal.set('wood', 'stone', 'gold', 'bronze', 'straw', 'crimson'), dither: 0.25, outline: true, rim: 0.4 }));
  const AX = 252, AY = 236; // (entre la forja y el camino: en el celular no lo tapan los botones)
  function camp(R, T, atajo) {
    const fy = 290, cx = R.RW / 2; for (let i = 0; i < 3; i++) { const x = cx + (i - 1) * 25, y = fy + 20 + (i === 1 ? 6 : 0); R.props.push({ x, y, shadow: 6, draw: (img, api) => { const L = G.ll; if (!L || i >= L.max) return; const on = i < L.n; img(lampara(on, Math.floor(G.time * 9 + i * 2) % 6), x, y, LW / 2, LH - 1); if (on) { api.ctx.save(); api.ctx.globalCompositeOperation = 'lighter'; api.glowAt('#ff9a3a', x, y - 9, 15 + Math.sin(G.time * 7 + i) * 1.5, 0.6); api.ctx.restore(); } } }); }
    // el atajo: se ve cuando ya habían llegado al jefe
    R.props.push({ x: AX, y: AY, shadow: 0, draw: (img, api) => { if (!Llamas.hayAtajo()) return; img(monta(), AX, AY, 30, 74); api.ctx.save(); api.ctx.globalCompositeOperation = 'lighter'; api.glowAt('#ffb060', AX, AY - 40, 34 + Math.sin(G.time * 2.4) * 3, 0.35); api.ctx.restore(); } });
    R.solids.push({ get x0() { return Llamas.hayAtajo() ? AX - 26 : -99; }, get x1() { return Llamas.hayAtajo() ? AX - 19 : -98; }, y0: AY - 5, y1: AY + 2 }, { get x0() { return Llamas.hayAtajo() ? AX + 19 : -99; }, get x1() { return Llamas.hayAtajo() ? AX + 26 : -98; }, y0: AY - 5, y1: AY + 2 });
    T.inter(R, { x: AX, y: AY + 4, r: 32, o: { k: 'atajo' }, label: () => (Llamas.hayAtajo() ? 'EL ATAJO AL JEFE' : null), sub: () => 'Directo a su puerta, tal como están', use: h => atajo(h, AX, AY - 6) });
  }
  FX.recipe('llama', o => { const c = o.k === 'rec' ? ['#fff2c0', '#ffd24a', '#ffffff'] : ['#ffd860', '#ff9a2a', '#fff2c0', '#e8541c']; Bravas.chispas(o.x, o.y, 14, 34, c, 110, { add: true, g: -30 }); for (const r of [30, 64]) FX.cadd({ k: 'ring', x: o.x, y: o.y, r0: 4, r1: r, w: 3, col: 'rgba(255,200,110,A)', life: 0.5 + r / 200 }); FX.clight(o.x, o.y - 20, 240, [255, 180, 90], 1, 0.7);
    for (let k = 0; k < 16; k++) FX.cpart({ sh: 'flame', x: o.x + rr(-16, 16), y: o.y + rr(-4, 4), z: rr(2, 20), vx: rr(-10, 10), vy: 0, vz: rr(40, 90), g: -20, r: 3, life: rr(0.5, 0.9), col: pick(c), add: true, floor: false, drag: 0.97 }); });

  /* =====================================================================
     EL CIERRE Y «¿DESDE DÓNDE VUELVEN A SUBIR?»
     ===================================================================== */
  let S = null; // { D: lo que pasó, p: la partida, pag: 'cierre' | 'elige', desde, hasta, sel, t, menu }
  const ui = () => !!G.fs;
  function abre(D, p, menu) { const h = p ? Llamas.hasta(p) : 1; S = { D, p, pag: menu ? 'elige' : 'cierre', desde: h, hasta: h, sel: 0, t: menu ? 9 : 0, tp: 0, menu: !!menu, son: 0 }; return S; }
  const partida = () => { const id = Partidas.cur && Partidas.cur.id; return Partidas.all().find(x => x.id === id) || null; };
  function estado() { if (G.fs && (!S || S.D !== G.fs || S.menu)) abre(G.fs, client() ? null : partida()); return S; }
  const fijo = () => S && S.D.modo && (S.D.modo.k === 'semana' || S.D.modo.k === 'corto'); // (la semana y el ascenso corto vuelven a salir del mismo piso)
  function lay() { const W = innerWidth, H = innerHeight, m = Menus.M(), w = Math.min(W * 0.45, 560 * m), x = Math.max(16, W * 0.03), out = [], h = 36 * m, y = H - h - 14 * m, g = 8 * m; if (!S) return out;
    if (S.pag === 'cierre') { if (client()) out.push({ id: 'postal', s: 'La postal', x, y, w: 110 * m, h }); else { const a = w * 0.5, b = (w - a - g * 2) / 2; out.push({ id: 'otra', s: 'Volver a subir', x, y, w: a, h, main: 1 }, { id: 'postal', s: 'La postal', x: x + a + g, y, w: b, h }, { id: 'salir', s: 'Salir', x: x + a + b + g * 2, y, w: b, h }); } }
    else { const a = w * 0.6; out.push({ id: 'subir', s: fijo() ? 'Subir otra vez' : `Subir desde el piso ${S.desde}`, x, y, w: a, h, main: 1 }, { id: 'volver', s: 'Volver', x: x + a + g, y, w: w - a - g, h }); if (S.hasta > 1 && !fijo()) { const yy = H * 0.47; out.push({ id: 'menos', s: '‹', x, y: yy, w: 34 * m, h: 48 * m, off: S.desde <= 1 }, { id: 'mas', s: '›', x: x + w - 34 * m, y: yy, w: 34 * m, h: 48 * m, off: S.desde >= S.hasta }); } }
    return out; }
  const hit = (x, y) => lay().find(b => !b.off && x >= b.x - 4 && x <= b.x + b.w + 4 && y >= b.y - 4 && y <= b.y + b.h + 4) || null;
  function tap(x, y) { if (!S) return; if (S.pag === 'cierre' && S.t < 3.4) { S.t = Math.max(S.t, 3.4); return; } const b = hit(x, y); if (b) { act(b.id); return; } if (S.pag === 'elige' && !fijo()) { const n = pisoEn(x, y); if (n) { S.desde = clamp(n, 1, S.hasta); Son.fx('mover', 0.35); } } }
  function key(e) { if (!S || e.repeat) return; const k = e.key.toLowerCase(), c = e.code; if (S.pag === 'cierre' && S.t < 3.4) { S.t = 3.4; return; } const ok = k === 'j' || k === 'enter' || k === ' ' || c === 'Numpad1' || c === 'Comma';
    if (S.pag === 'cierre') { if (ok) act(client() ? 'postal' : 'otra'); else if (k === 'k' || c === 'Numpad2' || c === 'Period') act('postal'); else if (c === 'Escape' && !client()) act('salir'); return; }
    if (ok) act('subir'); else if (c === 'Escape' || k === 'l') act('volver'); else if (['a', 's'].includes(k) || c === 'ArrowLeft' || c === 'ArrowDown') act('menos'); else if (['d', 'w'].includes(k) || c === 'ArrowRight' || c === 'ArrowUp') act('mas'); }
  function act(id) { if (!S || S.ido) return; Son.fx(id === 'menos' || id === 'mas' ? 'mover' : id === 'volver' || id === 'salir' ? 'atras' : 'elegir', 0.4);
    if (id === 'postal') postal(); else if (id === 'salir') { S = null; G.fs = null; Main.salir(); } else if (id === 'otra') { if (client()) return; if (fijo() || S.hasta <= 1) { sube(); return; } S.pag = 'elige'; S.tp = 0; } else if (id === 'volver') { if (S.menu) { S = null; Main.deCierre(); } else { S.pag = 'cierre'; S.tp = 0; } }
    else if (id === 'menos') S.desde = Math.max(1, S.desde - 1); else if (id === 'mas') S.desde = Math.min(S.hasta, S.desde + 1); else if (id === 'subir') sube(); }
  function sube() { const p = S.p; if (!p) return; const q = Llamas.otra(p, S.desde); S = null; G.fs = null; if (Main.online) NetGame.choose(q); else Main.continuar(q); }

  /* ---------- dibujo ---------- */
  let geo = null; // dónde quedó cada piso de la torre (para tocarla)
  function pisoEn(x, y) { if (!geo) return 0; const d = Render.V.dpr, X = x * d / geo.U, Y = y * d / geo.U; if (Math.abs(X - geo.cx) > 150) return 0; for (const t of geo.tiers) if (Y <= geo.y0 + t.yb + 4 && Y >= geo.y0 + t.yt - 2) return t.i + 1; return 0; }
  const num = v => String(v);
  function draw(ctx, real, limpio) {
    if (!S) return; if (!limpio) { S.t += real; S.tp += real; } const D = S.D, V = Render.V, W = V.Wd, H = V.Hd, d = V.dpr, m = Menus.M(), u = IU.U(), T = S.t; Menus.tick();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (S.pag === 'cierre' && T < 3) { ctx.fillStyle = '#06040c'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = clamp(Math.min(T / 0.3, (3 - T) / 0.4), 0, 1); velas(ctx, W / 2, H * 0.36, 0, D.modo && D.modo.k === 'corto' ? 2 : 3, T, u, 0); ctx.globalAlpha *= clamp((T - 0.8) / 0.4, 0, 1); IU.titulo(ctx, 'Se apagó la última llama', W / 2, H * 0.64, 25 * m, { rampa: 'fuego', max: W * 0.86 }); ctx.globalAlpha = 1;
      if (!S.son) { S.son = 1; Son.nota('cuerno', 45, 0.3); Son.perc('gong', 0.4); } return; }
    const elige = S.pag === 'elige', a = clamp((T - 3) / 0.7, 0, 1), n = elige ? S.desde : D.piso; if (S.son < 2 && !elige) { S.son = 2; if (D.nuevo) { Son.fx('nivel', 0.5); [0, 4, 7, 12, 16].forEach((s, k) => Son.nota('arpa', 62 + s, 0.24, { t: k * 0.09 })); } else Son.nota('campana', 57, 0.3); }
    geo = Portada.draw(ctx, { lado: true, heroes: !elige, kinds: D.kinds, gear: D.gear, noche: 1, torre: { hasta: elige ? S.hasta : D.piso, aqui: n, rec: elige ? D.rec : D.nuevo ? 0 : D.rec, sube: elige ? 1 : clamp((T - 3.2) / 1.6, 0, 1), elige } });
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); if (!limpio && a < 1) { ctx.fillStyle = `rgba(6,4,12,${1 - a})`; ctx.fillRect(0, 0, W, H); }
    { const gr = ctx.createLinearGradient(0, 0, W * 0.56, 0); gr.addColorStop(0, 'rgba(8,4,20,0.72)'); gr.addColorStop(0.8, 'rgba(8,4,20,0.5)'); gr.addColorStop(1, 'rgba(8,4,20,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W * 0.56, H); }
    const L = lay(), x0 = Math.max(16, innerWidth * 0.03) * d, w = Math.min(innerWidth * 0.45, 560 * m) * d, cx = x0 + w / 2, e = clamp((S.pag === 'cierre' ? T - 3.2 : S.tp) / 0.5, 0, 1), k = t => clamp((S.pag === 'cierre' ? T - 3.2 - t : 9) / 0.45, 0, 1), al = t => { ctx.globalAlpha = limpio ? 1 : k(t); };
    if (elige) pintaElige(ctx, L, x0, w, cx, H, d, m, u, limpio ? 1 : e); else {
      const M = D.modo, wd = D.mundo || WK[D.piso - 1], yT = H * 0.175; al(0); IU.txt(ctx, M && M.k === 'semana' ? 'La torre de la semana' : M && M.k === 'corto' ? 'Ascenso corto' : D.i > 1 ? `Subida número ${D.i}` : 'La subida terminó', cx, H * 0.075, 11 * m, { c: '#c8b0dc', al: 'center' });
      IU.titulo(ctx, `Llegaron al piso ${D.piso}`, cx, yT, 29 * m, { max: w, sombra: true }); al(0.25); IU.titulo(ctx, Menus.WN[wd], cx, yT + 21 * m * d, 16 * m, { rampa: 'celeste', max: w });
      // el récord: nuevo (con su corona encendida) o el que siguen persiguiendo
      const yR = yT + 43 * m * d; al(0.5); if (D.nuevo) { const p = 0.5 + 0.5 * Math.sin(T * 5), rw = 170 * m * d, rh = 22 * m * d; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.35 + 0.25 * p; ctx.drawImage(FX.glow('#ffc850'), cx - rw * 0.8, yR - rh * 1.6, rw * 1.6, rh * 2.8); ctx.restore(); IU.placa(ctx, cx - rw / 2, yR - rh * 0.72, rw, rh, { c: '#ffc850', on: 1, tono: 'oro' }); IU.ico(ctx, 'corona', cx - rw / 2 + 14 * u, yR - rh * 0.22, 1); IU.txt(ctx, '¡Nuevo récord!', cx + 6 * u, yR + 0.5 * m * d, 13 * m, { c: '#fff4cc', al: 'center' }); }
      else { const s = M && M.k === 'semana' ? (D.puesto ? `Van ${D.puesto}.º esta semana` : 'Todavía sin marca esta semana') : M && M.k === 'corto' ? `Salieron del piso ${M.desde} · la meta era terminar el ${M.hasta}` : `Su récord: piso ${D.rec} · ${Menus.WN[WK[D.rec - 1]]}`; IU.txt(ctx, s, cx, yR, 12.5 * m, { c: '#ffd890', al: 'center', max: w }); }
      al(0.7); IU.regla(ctx, cx, yR + 15 * m * d, w * 0.8); let y = yR + 34 * m * d; const quien = D.quien.charAt(0).toUpperCase() + D.quien.slice(1), pl = /^(los|las) /.test(D.quien); y += IU.parrafo(ctx, `${pl ? 'Los detuvieron ' + D.quien : D.quien.startsWith('el ') || D.quien.startsWith('la ') ? 'Los detuvo ' + D.quien : quien}. ${D.falta}.`, cx, y, 12 * m, w * 0.96, { c: '#f4e8d0', al: 'center' }) + 5 * m * d;
      // números de la subida
      al(0.95); const Q = [['reloj', Modos.reloj(D.tiempo), 'de subida'], ['vida', num(D.caidas), D.caidas === 1 ? 'caída' : 'caídas'], ['fuerza', num(D.kills), 'vencidas'], ['oro', num(D.oro), 'de oro']]; Q.forEach(([ic, v, s], q) => { const X = x0 + w * (q + 0.5) / 4, Y = y + 11 * m * d; IU.ico(ctx, ic, X - 20 * m * d, Y - 1 * m * d, 1); IU.txt(ctx, v, X - 11 * m * d, Y + 3.5 * m * d, 12.5 * m, { c: '#ffe9a8' }); IU.txt(ctx, s, X, Y + 15 * m * d, 8.5 * m, { c: '#a892bc', al: 'center' }); }); y += 35 * m * d;
      // el consejo
      al(1.2); { const t = 10.5 * m, LN = IU.lineas(ctx, D.tip, t * d, w - 48 * m * d), h = LN.length * t * d * 1.22 + 13 * m * d; IU.placa(ctx, x0, y, w, h, { c: '#8a6ac0' }); IU.ico(ctx, 'nivel', x0 + 15 * m * d, y + h / 2, 1.3); LN.forEach((s, q) => IU.txtFit(ctx, s, x0 + 32 * m * d, y + 7 * m * d + t * d * (0.95 + q * 1.22), t * d, { c: '#e6dcf6' })); y += h + 15 * m * d; }
      // lo que se quedan
      const G2 = (D.legado || []).map((q, i) => q && Object.assign({ i }, q)).filter(Boolean); if (G2.length && !(M && M.k === 'semana')) { al(1.5); IU.txt(ctx, 'Se quedan con', x0, y + 2 * m * d, 9.5 * m, { c: '#a892bc' }); G2.forEach((q, j) => { const cel = 24 * m * d, X = x0 + (j * w) / 2, Y = y + 6 * m * d, col = Equipo.RAR[q.r].c; IU.hueco(ctx, X, Y, cel, cel, { c: col, lleno: 1 }); const ic = Equipo.iconOf(q.it, D.kinds[q.i]); if (ic) { const sc = Math.max(1, Math.floor((cel - 4 * u) / ic.width)); ctx.imageSmoothingEnabled = false; ctx.drawImage(ic, Math.round(X + cel / 2 - ic.width * sc / 2), Math.round(Y + cel / 2 - ic.height * sc / 2), ic.width * sc, ic.height * sc); } IU.txt(ctx, q.n, X + cel + 5 * m * d, Y + cel * 0.44, 10 * m, { c: col, max: w / 2 - cel - 12 * m * d }); IU.txt(ctx, Game.PCOL[q.i].name + ' · ' + Equipo.RAR[q.r].n.toLowerCase(), X + cel + 5 * m * d, Y + cel * 0.86, 8.5 * m, { c: '#a892bc' }); }); }
      ctx.globalAlpha = 1; }
    if (limpio) { IU.txt(ctx, 'BABEL · suban juntos la torre', x0, H - 16 * m * d, 12 * m, { c: '#ffe2a0' }); const N = D.nombres && D.nombres.some(Boolean) ? D.nombres.filter(Boolean).join(' y ') : Game.NAMES[D.kinds[0]] + ' y ' + Game.NAMES[D.kinds[1]]; IU.txt(ctx, N + ' · ' + new Date(D.f || Date.now()).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }), x0, H - 33 * m * d, 11 * m, { c: '#cdbfe0' }); }
    else { const ab = elige ? e : clamp((T - 4.6) / 0.4, 0, 1); ctx.globalAlpha = ab; for (const b of L) IU.boton(ctx, b.x * d, b.y * d, b.w * d, b.h * d, b.s, { on: b.main, off: b.off, tam: (b.s.length < 2 ? 21 : 12.5) * m }); if (client()) IU.txt(ctx, 'El anfitrión decide si vuelven a subir', (L[0].x + L[0].w + 12 * m) * d, (L[0].y + L[0].h * 0.62) * d, 11 * m, { c: '#cdb9d8' }); if (!Hud.touch && !client()) IU.txt(ctx, elige ? (S.hasta > 1 && !fijo() ? 'A / D: piso · J: subir · Esc: volver' : 'J: subir · Esc: volver') : 'J: volver a subir · K: la postal · Esc: salir', W - 12 * d, H - 10 * d, 9.5 * m, { c: '#cdb9d8', al: 'right' }); if (S.aviso > performance.now()) { ctx.globalAlpha = 1; IU.txt(ctx, 'La postal quedó guardada', W * 0.73, 24 * m * d, 12 * m, { c: '#ffe9a8', al: 'center' }); } ctx.globalAlpha = 1; }
    ctx.restore(); ctx.globalAlpha = 1;
  }
  function pintaElige(ctx, L, x0, w, cx, H, d, m, u, e) {
    const D = S.D, n = S.desde, wd = WK[n - 1], b = n - 1; ctx.globalAlpha = e; IU.titulo(ctx, fijo() ? 'Otra vez' : '¿Desde dónde suben?', cx, H * 0.13, 25 * m, { max: w, sombra: true }); IU.txt(ctx, fijo() ? (D.modo.k === 'semana' ? 'La misma torre para todos: siempre desde el piso 1' : `Ascenso corto: del piso ${D.modo.desde} al ${D.modo.hasta}`) : `Su récord es el piso ${D.rec}` + (S.hasta > 1 ? ` · pueden salir hasta del ${S.hasta}` : ' · al llegar al 4 podrán salir más arriba'), cx, H * 0.13 + 17 * m * d, 10.5 * m, { c: '#cdbfe0', al: 'center', max: w }); IU.regla(ctx, cx, H * 0.13 + 29 * m * d, w * 0.8);
    const vw = Math.min(w - 92 * m * d, 250 * m * d), vh = vw * 112 / 226, X = cx - vw / 2, Y = H * 0.27, v = Menus.vineta(wd); IU.placa(ctx, X - 4 * u, Y - 4 * u, vw + 8 * u, vh + 8 * u, { c: IU.MUNDO[wd], on: 1 }); if (v) { ctx.imageSmoothingEnabled = false; ctx.drawImage(v, X, Y, vw, vh); [0, 1].forEach(i => { const spr = Hero.get(D.kinds[i], i, (D.gear || [])[i] || {}); IU.heroe(ctx, spr, X + vw * (i ? 0.58 : 0.42), Y + vh - 7 * u, 72 * Math.max(1, Math.floor(vh / 88)), { izq: i === 1 }); }); }
    let y = Y + vh + 24 * m * d; IU.titulo(ctx, `Piso ${n} · ${Menus.WN[wd]}`, cx, y, 17 * m, { max: w }); y += 18 * m * d;
    const max = D.modo && D.modo.k === 'corto' ? 2 : 3, txt = n === 1 ? 'Desde abajo salen sin nada, pero cada sala de camino los hace más fuertes.' : `Salen con piezas, dones, ${55 * b} de oro y ${4 * b} partes: lo típico de esta altura.`; y += IU.parrafo(ctx, txt, cx, y, 11 * m, w * 0.94, { c: '#f4e8d0', al: 'center' }) + 5 * m * d;
    const G2 = (D.legado || []).filter(Boolean); if (G2.length && !(D.modo && D.modo.k === 'semana')) { y += IU.parrafo(ctx, 'Llevan lo que se quedaron: ' + G2.map(q => q.n).join(' y ') + '.', cx, y, 10 * m, w * 0.94, { c: '#b8a4c8', al: 'center' }) + 4 * m * d; }
    const s = u * 2, dx = (LW + 4) * s; for (let i = 0; i < max; i++) IU.dib(ctx, lampara(true, Math.floor(performance.now() / 110 + i * 2) % 6), cx + (i - (max - 1) / 2) * dx - LW * s / 2, Math.min(y + 2 * m * d, H - 52 * m * d - LH * s - 4 * m * d), s); ctx.globalAlpha = 1; }

  /* ---------- la postal: la misma pantalla, sin botones, con los nombres y la fecha ---------- */
  async function postal() { try { const cv = Render.ctx.canvas, c = Pix.canvas(cv.width, cv.height), t0 = S.t, pag = S.pag; S.t = 60; S.pag = 'cierre'; draw(cv.getContext('2d'), 0, true); c.getContext('2d').drawImage(cv, 0, 0); S.t = t0; S.pag = pag;
      const bl = await new Promise(r => c.toBlob(r, 'image/png')); if (!bl) return; const nom = `BABEL-piso-${S.D.piso}.png`, file = typeof File !== 'undefined' ? new File([bl], nom, { type: 'image/png' }) : null;
      if (file && Hud.touch && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: 'BABEL', text: `¡Llegamos al piso ${S.D.piso} de BABEL!` }); return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = nom; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); if (S) S.aviso = performance.now() + 2600; } catch (e) { /* (cancelaron el compartir) */ } }
  return { lampara, hud, tick, tarjeta, camp, ui, estado, abre, draw, tap, key, act, lay, pisoEn, get S() { return S; }, LW, LH };
})();
