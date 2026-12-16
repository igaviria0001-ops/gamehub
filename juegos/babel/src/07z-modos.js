/* =========================================================================
   OTROS MODOS (fase 14)
   · ASCENSO CORTO: tres pisos seguidos empezando en cualquiera al que ya se
     haya llegado (bab_alcance = { v: 1, piso }). Se arranca con lo que
     tendrían a esa altura: piezas de los pisos de abajo, dones, oro y
     partes. Al terminar el tercero sale el cierre; si quieren, siguen
     subiendo y queda como una partida normal.
   · LA TORRE DE LA SEMANA: la misma torre (misma semilla) y la misma
     maldición para todo el mundo, cambia cada lunes. No hay nada que
     descargar: todo sale del número de la semana. La marca es cuántos
     pisos y en cuánto tiempo:
       bab_semana = { v: 1, marcas: { semana: [ marca, … ] } }
       marca = { id (de la partida), p: pisos terminados, t: segundos,
                 c: caídas, k: [oficios], n: [nombres], m: modo, f: fecha, de }
     Las marcas de los amigos llegan solas al jugar en línea con ellos
     (cada aparato manda las suyas) y quedan en la misma tabla (`de` = de
     quién son).
   En una partida: G.modo = null | { k: 'corto', desde, hasta } |
   { k: 'semana', id, c: maldición }. Se guarda en la partida (`modo`) y
   viaja en línea en «sl». G.cierre = la tarjeta del final del ascenso corto.
   ========================================================================= */
const Modos = (() => {
  const G = Game.G, LUNES = Date.UTC(2024, 0, 1, 5), SEM = 7 * 864e5; // (lunes 1 de enero de 2024 a medianoche en Colombia)
  const online = () => typeof NetPlay !== 'undefined' && NetPlay.on && G.net, client = () => online() && NetPlay.isClient;
  const WK = ['babilonia', 'egipto', 'angkor', 'andes', 'norte', 'persia', 'cima'];
  /* ---------- la semana ---------- */
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  function semana(id) {
    const now = Math.floor((Date.now() - LUNES) / SEM); if (id == null) id = now; const q = mulberry((Math.imul(id + 77, 2654435761) ^ 0x51ab3c) | 0); q(); q();
    const seed = Suerte.BASE + Math.floor(q() * (4294967295 - Suerte.BASE)), ant = Math.floor(mulberry((Math.imul(id + 76, 40503) ^ 9) | 0)() * 4), c = Viva.CURSES[(ant + id) % 4], d = new Date(LUNES + id * SEM), left = Math.max(0, LUNES + (id + 1) * SEM - Date.now()), dias = Math.floor(left / 864e5), hs = Math.floor(left / 36e5);
    return { id, seed, c: c.id, curse: c, hoy: id === now, desde: d.getUTCDate() + ' ' + MES[d.getUTCMonth()], queda: dias >= 2 ? 'quedan ' + dias + ' días' : hs >= 2 ? 'quedan ' + hs + ' horas' : 'se acaba ya' };
  }
  const libro = () => { const d = Object.assign({ v: 1, marcas: {} }, Store.get('semana', {})); if (!d.marcas || typeof d.marcas !== 'object') d.marcas = {}; return d; };
  const mejor = (a, b) => b.p - a.p || a.t - b.t || a.c - b.c;
  const marcas = id => { const L = libro().marcas[id == null ? semana().id : id]; return Array.isArray(L) ? L.slice().sort(mejor) : []; };
  function anotar(id, m) { // una por partida (se queda la mejor); las 12 mejores de cada semana y las últimas 6 semanas
    if (!m || typeof m.id !== 'string' || !(m.p > 0) || !(m.t > 0)) return -1; const d = libro(), L = (Array.isArray(d.marcas[id]) ? d.marcas[id] : []).filter(x => x && x.id), i = L.findIndex(x => x.id === m.id); if (i >= 0) { if (mejor(m, L[i]) < 0) L[i] = m; } else L.push(m); L.sort(mejor); d.marcas[id] = L.slice(0, 12);
    for (const k of Object.keys(d.marcas).sort((a, b) => b - a).slice(6)) delete d.marcas[k]; Store.set('semana', d); return d.marcas[id].findIndex(x => x.id === m.id);
  }
  /* ---------- hasta dónde han llegado ---------- */
  function alcance() { const d = Object.assign({ v: 1, piso: 1 }, Store.get('alcance', {})); let n = +d.piso || 1; for (const p of Partidas.all()) n = Math.max(n, p.piso || 1); return clamp(n, 1, 7); }
  function llegue(n) { const d = Object.assign({ v: 1, piso: 1 }, Store.get('alcance', {})); if (n > (+d.piso || 1)) { d.piso = n; Store.set('alcance', d); } }
  /* ---------- la partida con que arranca cada modo (la misma forma que una guardada) ---------- */
  function corta(kinds, desde) {
    desde = clamp(desde | 0 || 1, 1, 5); const semilla = Suerte.semilla(), b = desde - 1, SL = ['weapon', 'chest', 'head', 'feet', 'hands', 'cape'], P = Object.keys(Dones.PAT), eq = [{}, {}], dones = [[], []];
    for (const i of [0, 1]) { const sl = SL.slice().sort(() => rnd() - 0.5), ds = Dones.SLOTS.slice().sort(() => rnd() - 0.5), pt = P.slice().sort(() => rnd() - 0.5), n = Math.min(6, Math.round(b * 1.4));
      for (let k = 0; k < n; k++) { const w = WK[Math.min(b - 1, Math.floor(k / 1.4))], s = sl[k], it = Equipo.make(Equipo.WORLD_SET[w], s, rnd() < 0.16 * b ? 2 : rnd() < 0.6 ? 1 : 0, s === 'weapon' ? Math.floor(rnd() * 4) : 0); eq[i][s] = it; }
      for (let k = 0; k < Math.min(4, b); k++) dones[i].push({ p: pt[k], slot: ds[k] }); }
    return { kinds: kinds.slice(), piso: desde, idx: 0, semilla, oro: 55 * b, partes: 4 * b, eq, dones, lazo: 20 * b, cleared: true, modo: { k: 'corto', desde, hasta: desde + 2 } };
  }
  const semanal = kinds => { const S = semana(); return { kinds: kinds.slice(), piso: 1, idx: 0, semilla: S.seed, oro: 0, partes: 0, eq: [{}, {}], dones: [[], []], lazo: 0, cleared: true, modo: { k: 'semana', id: S.id, c: S.c } }; };
  const arma = (m, kinds) => (m.k === 'corto' ? corta(kinds, m.desde) : semanal(kinds));
  function load(save) { const m = save && save.modo; G.modo = m && (m.k === 'corto' || m.k === 'semana') ? Object.assign({}, m) : null; G.cierre = null; pisoV = 0; }
  const saveData = () => (G.modo ? { modo: G.modo } : {});
  const maldicion = id => !!(G.modo && G.modo.k === 'semana' && G.modo.c === id);
  /* ---------- lo que pasa al cambiar de piso (en los dos aparatos) ---------- */
  let pisoV = 0;
  const yo = () => { const N = typeof Hud !== 'undefined' && Hud.net && Hud.names ? Hud.names : null; return N ? N.map(x => String(x || '').slice(0, 14)) : null; };
  function marca(p) { const c = Partidas.cur, M = G.modo; if (!M || M.k !== 'semana' || p < 1) return -1; const id = (c && c.id) || 'l' + (G.floor.seed % 1e6) + G.kinds.join(''); return anotar(M.id, { id, p, t: Math.round(G.playT || 0), c: G.caidas || 0, k: G.kinds.slice(), n: yo(), m: online() ? 'linea' : G.ctrl[1] === 'ai' ? 'solo' : 'dos', f: Date.now() }); }
  const reloj = s => { const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, q = Math.floor(s % 60), z = v => String(v).padStart(2, '0'); return h ? h + ':' + z(m) + ':' + z(q) : m + ':' + z(q); };
  function tick() {
    if (!G.floor || G.floor.arena || G.demo) return; const n = G.floor.n;
    if (pisoV && n === pisoV + 1) { llegue(n); if (G.modo && G.modo.k === 'semana') { const i = marca(n - 1); if (i >= 0 && !client()) Game.later(1.6, () => { G.banner = { s: `PISO ${n - 1} EN ${reloj(G.playT || 0)} · ${i + 1}.º DE LA SEMANA`, t: 0, life: 3.2 }; }); } }
    if (G.fin && G.fin.saved && pisoV < 8) { llegue(7); marca(7); pisoV = 8; return; } if (pisoV !== 8 || n < 7) pisoV = n;
  }
  /* ---------- el final del ascenso corto ---------- */
  const prevEnd = Game.onFloorEnd;
  Game.onFloorEnd = () => { const M = G.modo; if (G.cierre) return; if (M && M.k === 'corto' && G.floor.n >= M.hasta && G.floor.n < 7) { llegue(G.floor.n + 1); G.cierre = { t: 0, desde: M.desde, hasta: M.hasta, tiempo: Math.round(G.playT || 0), caidas: G.caidas || 0, oro: G.gold, kills: G.kills || 0 }; return; } prevEnd(); };
  function sigue() { G.cierre = null; G.modo = null; if (Partidas.cur) delete Partidas.cur.modo; prevEnd(); } // (queda como una partida normal y pasan al piso siguiente)
  const ui = () => !!G.cierre;
  const BT = () => (client() ? [] : [{ id: 'sigue', s: 'Seguir subiendo' }, { id: 'fin', s: 'Terminar aquí', main: true }]);
  function lay() { const W = innerWidth, H = innerHeight, m = Menus.M(), w = Math.min(600 * m, W * 0.92), h = Math.min(320 * m, H * 0.9), x = W / 2 - w / 2, y = H / 2 - h / 2, B = BT(), bw = Math.min(200 * m, w / 2 - 34 * m), g = 12 * m, x0 = W / 2 - (bw * 2 + g) / 2; return { x, y, w, h, m, B: B.map((b, i) => Object.assign(b, { x: x0 + i * (bw + g), y: y + h - 52 * m, w: bw, h: 37 * m })) }; }
  function act(id) { if (!G.cierre || G.cierre.t < 1) return; if (id === 'sigue') sigue(); else { G.cierre = null; G.modo = null; if (Partidas.cur) delete Partidas.cur.modo; G.floor = Game.floorPlan(G.floor.n + 1, G.floor.seed); Game.enterRoom(0); Main.salir(); } } // (se guarda en el campamento del piso siguiente, por si quieren seguir otro día)
  function tap(x, y) { for (const b of lay().B) if (x >= b.x - 4 && x <= b.x + b.w + 4 && y >= b.y - 4 && y <= b.y + b.h + 4) { act(b.id); return; } }
  function key(e) { const k = e.key.toLowerCase(), c = e.code; if (client()) return; if (k === 'j' || k === 'enter' || k === ' ' || c === 'Numpad1' || c === 'Comma') act('fin'); else if (k === 'k' || c === 'Numpad2' || c === 'Period') act('sigue'); }
  function draw(ctx, real) {
    const C = G.cierre; if (!C) return; C.t += real; const e = 1 - Math.pow(1 - clamp(C.t / 0.5, 0, 1), 3), V = Render.V, d = V.dpr, L = lay(), m = L.m, u = IU.U(), x = L.x * d, y = L.y * d + (1 - e) * 28 * d, w = L.w * d, h = L.h * d, cx = x + w / 2;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = e; IU.telon(ctx, '#ffb060', 0.7 * e); IU.marco(ctx, x, y, w, h, {}); IU.cresta(ctx, cx, y + 3 * u);
    IU.titulo(ctx, '¡Ascenso completo!', cx, y + 45 * m * d, 25 * m, { max: w * 0.86, sombra: true }); IU.regla(ctx, cx, y + 54 * m * d, w * 0.6);
    const vw = Math.min(150 * m * d, (w - 70 * m * d) / 3), vh = vw * 112 / 226, gx = 10 * m * d, x0 = cx - (vw * 3 + gx * 2) / 2; for (let k = 0; k < 3; k++) { const n = C.desde + k, wd = WK[n - 1], v = Menus.vineta(wd), X = x0 + k * (vw + gx), Y = y + 70 * m * d; Menus.tick(); IU.placa(ctx, X - 4 * u, Y - 4 * u, vw + 8 * u, vh + 8 * u, { c: IU.MUNDO[wd] }); if (v) { ctx.imageSmoothingEnabled = false; ctx.drawImage(v, X, Y, vw, vh); } IU.txt(ctx, 'Piso ' + n + ' · ' + Menus.WN[wd], X + vw / 2, Y + vh + 17 * m * d, 10.5 * m, { c: '#f2dfb0', al: 'center', max: vw }); }
    const yy = y + 70 * m * d + vh + 48 * m * d, D = [['reloj', 'Tiempo', reloj(C.tiempo)], ['vida', 'Caídas', C.caidas], ['oro', 'Oro', C.oro]]; D.forEach(([ic, n, v], k) => { const X = cx + (k - 1) * w * 0.27; IU.ico(ctx, ic, X, yy - 16 * m * d, 1.3); IU.titulo(ctx, String(v), X, yy + 10 * m * d, 17 * m, {}); IU.txt(ctx, n, X, yy + 23 * m * d, 9.5 * m, { c: '#a892bc', al: 'center' }); });
    for (const b of L.B) IU.boton(ctx, b.x * d, b.y * d, b.w * d, b.h * d, b.s, { on: b.main, tam: 13.5 * m }); if (!L.B.length) IU.txt(ctx, 'El anfitrión decide si siguen', cx, y + h - 26 * m * d, 11 * m, { c: '#cdb9d8', al: 'center' }); else if (!Hud.touch) IU.txt(ctx, 'J o Enter: terminar · K: seguir subiendo', cx, y + h + 14 * m * d, 10 * m, { c: '#cdb9d8', al: 'center' });
    ctx.restore(); ctx.globalAlpha = 1;
  }
  /* ---------- en línea: cada aparato le manda al otro sus marcas de la semana ---------- */
  function cuenta() { if (!online()) return; const S = semana(), N = Hud.names || [], me = (NetPlay.mine || [])[0], de = String(N[me] || '').slice(0, 14), L = marcas(S.id).filter(x => !x.de).slice(0, 4).map(x => Object.assign({}, x, { n: x.n || (x.m === 'solo' ? [de] : null) })); if (L.length) NetPlay.send({ t: 'marcas', id: S.id, de, l: L }, true, NetPlay.isHost ? '*' : 'host'); }
  if (typeof NetPlay !== 'undefined') NetPlay.onMsg(d => { if (!d || d.t !== 'marcas' || !Array.isArray(d.l) || d.id !== semana().id) return; const OK = Menus.KINDS;
    for (const x of d.l.slice(0, 4)) { if (!x || typeof x.id !== 'string' || x.id.length > 40 || !Array.isArray(x.k) || !x.k.every(k => OK.includes(k)) || marcas(d.id).some(y => y.id === x.id && !y.de)) continue; anotar(d.id, { id: x.id, p: clamp(x.p | 0, 1, 7), t: Math.max(1, x.t | 0), c: Math.max(0, x.c | 0), k: x.k.slice(0, 2), n: Array.isArray(x.n) ? x.n.slice(0, 2).map(s => String(s).slice(0, 14)) : null, m: ['solo', 'dos', 'linea'].includes(x.m) ? x.m : 'solo', f: x.f | 0, de: String(d.de || 'amigo').slice(0, 14) }); } });
  return { semana, marcas, anotar, alcance, llegue, arma, corta, semanal, load, saveData, maldicion, tick, ui, tap, key, act, draw, cuenta, reloj, WK };
})();
