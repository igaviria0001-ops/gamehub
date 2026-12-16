/* =========================================================================
   LAS PANTALLAS DE LOS PUESTOS (fase 13) — lo que comparten la mochila, la
   forja, el telar, el patio de armas, el corral y el huerto: el telón, el
   título con su letra y su color, el botón «Listo», el cuadro del héroe
   (grande, frente a la puerta del mundo donde van) y las medidas.
   Medidas en px css; el dibujo las pasa a pixeles de pantalla.
   ========================================================================= */
const Taller = (() => {
  const G = Game.G, css = n => parseFloat(getComputedStyle(document.documentElement).getPropertyValue(n)) || 0;
  /* reparto: héroe a la izquierda (parte p del ancho) y el trabajo a la derecha */
  function base(p) {
    const W = innerWidth, H = innerHeight, m = Math.min(W / 844, H / 390), sl = Math.max(12, css('--sal')), sr = Math.max(12, css('--sar')), y = 56 * m, h = H - y - (Hud.touch ? 10 : 24), w = W - sl - sr, gap = 8 * m;
    const A = { x: sl, y, w: w * p - gap / 2, h }, B = { x: sl + w * p + gap / 2, y, w: w * (1 - p) - gap / 2, h };
    return { W, H, m, A, B, cab: { x: sl + 4 * m, y: 31 * m }, done: { id: 'listo', x: W - sr - 104 * m, y: 11 * m, w: 104 * m, h: 34 * m } };
  }
  const oro = () => [['oro', G.gold], ['parte', G.parts]];
  // telón, título, subtítulo con lo que tienen y el botón de salir
  function cabeza(ctx, L, o) {
    const d = Render.V.dpr, m = L.m, u = IU.U(); ctx.textBaseline = 'alphabetic'; IU.telon(ctx, o.c, 0.84);
    const t = IU.titulo(ctx, o.titulo, L.cab.x * d, L.cab.y * d, 22 * m, { al: 'left', rampa: o.rampa || 'oro', sombra: true }); let x = L.cab.x * d; const y = (L.cab.y + 16 * m) * d;
    if (o.recursos) { for (const [ic, n] of oro()) { IU.ico(ctx, ic, x + 6 * u, y - 3.6 * m * d, 1); x += 14 * u; IU.txt(ctx, n, x, y, 10.5 * m, { c: '#f2dfa8' }); x += ctx.measureText(String(n)).width + 9 * u; } }
    if (o.sub) IU.txt(ctx, o.sub, x, y, 10.5 * m, { c: '#bca8d0', max: (L.done.x * d - x) * 0.96 });
    IU.boton(ctx, L.done.x * d, L.done.y * d, L.done.w * d, L.done.h * d, o.salir || 'Listo', { on: 1, tam: 13.5 * m });
    if (!Hud.touch && o.teclas) IU.txt(ctx, o.teclas, Render.V.Wd / 2, Render.V.Hd - 7 * d, 9.5, { c: '#a892bc', al: 'center' }); return t;
  }
  // el cuadro del héroe: marco, la puerta del mundo detrás (en penumbra) y él adelante con su luz
  function cuadro(ctx, P, i, gear, o = {}) {
    const d = Render.V.dpr, u = IU.U(), x = P.x * d, y = P.y * d, w = P.w * d, h = P.h * d, hero = G.heroes[i], b = 8 * u, wd = (G.floor && G.floor.world) || 'babilonia'; IU.marco(ctx, x, y, w, h, { c: o.c || Game.PCOL[i].hex, alfa: 1 });
    Menus.tick(); const v = Menus.vineta(wd), iw = w - b * 2, ih = h - b * 2; ctx.save(); ctx.beginPath(); ctx.rect(x + b, y + b, iw, ih); ctx.clip();
    if (v) { const s = Math.max(iw / v.width, ih / v.height) * 1.02; ctx.imageSmoothingEnabled = false; ctx.globalAlpha = 0.62; ctx.drawImage(v, x + w / 2 - v.width * s / 2, y + h / 2 - v.height * s * 0.5, v.width * s, v.height * s); ctx.globalAlpha = 1; }
    const g = ctx.createRadialGradient(x + w / 2, y + h * 0.5, h * 0.1, x + w / 2, y + h * 0.5, w * 0.62); g.addColorStop(0, 'rgba(10,5,18,0.15)'); g.addColorStop(1, 'rgba(10,5,18,0.86)'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    const pie = y + h * (o.pie || 0.8), alto = Math.min(h * (o.alto || 0.66), w * 0.95); IU.heroe(ctx, Hero.get(hero.kind, i, gear), o.cx == null ? x + w / 2 : o.cx * d, pie, alto, { luz: o.luz || Game.PCOL[i].hex }); if (o.extra) o.extra(Math.max(1, Math.floor(alto / 72)), pie);
    ctx.restore(); return { pie, sc: Math.max(1, Math.floor(alto / 72)) };
  }
  // título y líneas de lo elegido, en su lugar; devuelve la y donde terminó
  function detalle(ctx, x, y, mw, m, D) { const d = Render.V.dpr; let yy = y; if (D.t) { IU.titulo(ctx, D.t, x, yy, 14.5 * m, { al: 'left', max: mw, rampa: D.rampa || 'oro' }); yy += 16 * m * d; }
    for (const [s, c, tam] of D.l || []) if (s) yy += IU.parrafo(ctx, s, x, yy, (tam || 10.5) * m, mw, { c, maxL: D.maxL || 2, lh: 1.18 }) + 3.5 * m * d; return yy; }
  function costo(ctx, x, y, m, c, can) { const u = IU.U(), d = Render.V.dpr; IU.txt(ctx, 'Cuesta', x, y, 10.5 * m, { c: '#bca8d0' }); let xx = x + ctx.measureText('Cuesta').width + 7 * u; for (const [ic, n, have] of [['parte', c.p, G.parts], ['oro', c.o, G.gold]]) if (n) { IU.ico(ctx, ic, xx + 6 * u, y - 3.6 * m * d, 1); xx += 14 * u; IU.txt(ctx, n, xx, y, 11.5 * m, { c: have >= n ? '#a8f09a' : '#ff9a8a' }); xx += ctx.measureText(String(n)).width + 8 * u; } void can; }
  function candado(ctx, x, y, u) { const c = IU.get('candado', () => Pix.bake(11, 12, g => { g.strokeStyle = '#c8b890'; g.lineWidth = 1.6; g.beginPath(); g.arc(5.5, 5, 2.6, PI, TAU); g.stroke(); g.fillRect(0, 0, 0, 0); g.fillStyle = '#c8b890'; g.fillRect(2, 5, 7, 5); g.fillStyle = '#4a3a50'; g.fillRect(5, 6, 1, 3); }, { dither: 0, outline: 'dark', alpha: 100 })); IU.dib(ctx, c, x, y, u); }
  // puntos de una rama: cinco gemas
  function puntos(ctx, x, y, n, col, u) { for (let p = 0; p < 5; p++) { const c = IU.get('pt|' + (p < n ? col : '0'), () => Pix.bake(9, 9, g => { g.fillStyle = p < n ? col : '#2c2238'; g.beginPath(); g.moveTo(4.5, 0.6); g.lineTo(8.2, 4.5); g.lineTo(4.5, 8.4); g.lineTo(0.8, 4.5); g.closePath(); g.fill(); if (p < n) { g.fillStyle = '#ffffff'; g.fillRect(3, 3, 2, 1); g.fillRect(3, 3, 1, 2); } }, { dither: 0, outline: 'dark' })); IU.dib(ctx, c, x + p * 10 * u, y, u); } }
  return { base, cabeza, cuadro, detalle, costo, candado, puntos };
})();
