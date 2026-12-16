/* =========================================================================
   PINTAR ANTES, NO DURANTE — el suelo de un mapa tarda medio segundo en
   pintarse en un celular. Si eso pasa en plena pelea, el juego se congela.
   Aquí se pinta todo por pedacitos, antes de que haga falta:
   · las estaciones que el mapa puede llegar a tener (Mundo 3) y sus árboles;
   · cómo queda el suelo cuando se abre cada puerta o baja cada puente: se
     guarda solo ese pedazo, y al abrirse se pega encima del suelo.
   Mientras corre la entrada o el conteo se trabaja más por cuadro; en plena
   partida, apenas un poquito. Si algo hace falta ya, se termina de una vez
   (como antes). Al cambiar de mapa se suelta lo que ya no se usa.
   Lo que pinta son generadores (ArtGround.paint, ArtInk.paint): cada `yield`
   es un punto donde se puede parar y seguir en el próximo cuadro.
   ========================================================================= */
const Warm = (() => {
  const MARGIN = 84; let jobs = [], lastT = null, recent = [];
  const finish = g => { let r; do r = g.next(); while (!r.done); return r.value; };
  const add = (T, key, gen, done, now) => jobs.push({ T, key, gen, done, now });
  // lo que hace falta ya mismo: si iba por la mitad se termina; si no, se pinta de una vez
  function sync(G, key, mk) {
    watch(G); const k = jobs.findIndex(j => j.key === key); if (k < 0) return finish(mk());
    const j = jobs.splice(k, 1)[0]; return finish(j.gen);
  }
  const isDoor = o => (o.t === 'door' || o.t === 'bridge' || o.t === 'crumble') && o.cells, opened = o => o.open || o.gone;
  const doorsOf = G => (G.objs || []).filter(o => isDoor(o) && o.t !== 'crumble' && !opened(o));
  const openTo = o => (o.t === 'door' ? TT.STONE : TT.BRIDGE); // crumble (Mundo 4): una isla entera que se parte y cae; no hay nada que pintar, solo se borra
  const boxOf = (T, cells) => { let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (const i of cells) { const x = (i % T.cols) * CELL, y = ((i / T.cols) | 0) * CELL; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + CELL); y1 = Math.max(y1, y + CELL); } x0 = Math.max(0, x0 - MARGIN); y0 = Math.max(0, y0 - MARGIN); return { x: x0, y: y0, w: Math.min(T.W, x1 + MARGIN) - x0, h: Math.min(T.H, y1 + MARGIN) - y0 }; };
  const crop = (src, b, k) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(b.w * k)); c.height = Math.max(1, Math.ceil(b.h * k)); c.getContext('2d').drawImage(src, -Math.round(b.x * k), -Math.round(b.y * k)); return c; };
  const paste = (dst, p, b, k) => { if (!dst || !p) return; const x = dst.getContext('2d'), X = Math.round(b.x * k), Y = Math.round(b.y * k); x.save(); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; x.clearRect(X, Y, p.width, p.height); x.drawImage(p, X, Y); x.restore(); };
  // al llegar a un mapa nuevo: qué se va a necesitar
  function watch(G) {
    if (!G.T || G.T === lastT) return; lastT = G.T; jobs = []; const T = G.T;
    recent = [G.arena, ...recent.filter(a => a !== G.arena)].slice(0, 2);
    for (const k in ArtGround.cache) if (!recent.includes(k)) delete ArtGround.cache[k];
    for (const set of [ArtInk.cache, ArtInk.fields]) for (const k in set) if (!recent.some(a => k.startsWith(a + '|') || k.startsWith(a + ':'))) delete set[k];
    plan(G, T);
  }
  function plan(G, T) {
    const ink = ArtInk.on(G), doors = doorsOf(G), base = ink ? T.base0 || T.base : T.base, th = THEMES[G.A.theme] || THEMES.paramo;
    const same = (b, b2) => (ink ? (b === TT.BUSH ? TT.GRASS : b === TT.BRIDGE ? TT.DEEP : b) === (b2 === TT.BRIDGE ? TT.DEEP : b2) : ArtGround.typeOf(th, b) === ArtGround.typeOf(th, b2));
    const need = doors.filter(o => { o.patch = null; return (o.repaint = o.cells.some(i => !same(base[i], openTo(o)))); });
    let B2 = null; if (need.length) { B2 = base.slice(); for (const o of need) for (const i of o.cells) B2[i] = openTo(o); }
    const cut = (c, name) => { for (const o of need) { const b = o.box || (o.box = boxOf(T, o.cells)), k = c.S, q = { img: crop(c, b, k), k }; for (const m of ['waterMask', 'lavaMask']) if (c[m]) q[m] = crop(c[m], b, c[m].width / T.W); (o.patch = o.patch || {})[name] = q; } };
    if (!ink) { if (!ArtGround.cache[G.arena]) add(T, 'g|' + G.arena, ArtGround.paint(G, T.base), c => { ArtGround.cache[G.arena] = c; }, 1);
      if (B2) add(T, 'open|' + G.arena, ArtGround.paint(G, B2), c => cut(c, 'g')); return; }
    const now = new Set(ArtInk.panelsOf(G).map(p => ArtInk.seasonOfPanel(G, p))), can = G.sea && (G.sea.rot || G.sea.toriis.some(t => !t.solo)) ? SEASON_ORDER : [...now];
    // en duelo la estación rota: primero la que sigue
    const first = [...now][0], k0 = SEASON_ORDER.indexOf(first), list = can.slice().sort((a, b) => ((SEASON_ORDER.indexOf(a) - k0 + 4) % 4) - ((SEASON_ORDER.indexOf(b) - k0 + 4) % 4));
    const kinds = (th.trees || ['pine']).filter((k, i, A) => A.indexOf(k) === i); if (G.cellLook && [...G.cellLook.values()].includes('bamboo') && !kinds.includes('bamboo')) kinds.push('bamboo');
    const bushes = T.base.includes(TT.BUSH) || !!(T.base0 && T.base0.includes(TT.BUSH));
    for (const s of list) { const key = ArtInk.keyOf(G, s); if (!ArtInk.cache[key]) add(T, 'i|' + key, ArtInk.paint(G, s, base), c => { ArtInk.cache[key] = c; }, now.has(s));
      if (bushes) add(T, 'trees|' + s, (function* () { for (const k of kinds) for (let v = 0; v < 3; v++) { ArtInk.treeSpr(k, s, v); yield; } })(), () => {}); }
    if (B2) for (const s of list) add(T, 'open|' + s, ArtInk.paint(G, s, B2), c => cut(c, s));
  }
  // se abrió una puerta o bajó un puente: se pega su pedazo
  function open(G, o) {
    o._w = 1; if (o.t === 'crumble') { const c = ArtGround.cache[G.arena]; if (c) { const b = boxOf(G.T, o.cells); c.getContext('2d').clearRect(b.x + 44, b.y + 44, b.w - 88, b.h - 4); } return; }
    const T = G.T, ink = ArtInk.on(G); watch(G); if (ink) for (const i of o.cells) T.base0[i] = T.base[i];
    if (!o.repaint) return;
    const put = (c, name) => { const q = o.patch && o.patch[name]; if (!q) return false; paste(c, q.img, o.box, q.k); for (const m of ['waterMask', 'lavaMask']) if (c[m] && q[m]) paste(c[m], q[m], o.box, c[m].width / T.W); return true; };
    if (!ink) { const c = ArtGround.cache[G.arena]; if (!c) return; if (!put(c, 'g')) { const k = jobs.findIndex(j => j.key === 'open|' + G.arena); if (k >= 0) { const j = jobs.splice(k, 1)[0]; j.done(finish(j.gen)); put(c, 'g'); } else { ArtGround.cache[G.arena] = null; } } return; }
    // tinta: cada estación ya pintada recibe su pedazo; las que falten se pintan con el suelo nuevo
    let missing = false; for (const s of SEASON_ORDER) { const key = ArtInk.keyOf(G, s), c = ArtInk.cache[key]; if (c) { if (!put(c, s)) { delete ArtInk.cache[key]; missing = true; } } else missing = true; }
    if (missing) { jobs = []; plan(G, T); }
  }
  // (el invitado en línea no abre las puertas él mismo: cuando le llega que una se abrió, se repinta su pedazo)
  function step(G, ms) { watch(G); if (G.objs) for (const o of G.objs) if (isDoor(o) && opened(o) && !o._w) open(G, o); if (!jobs.length) return; const t0 = performance.now(); while (jobs.length && performance.now() - t0 < ms) { const j = jobs[0], r = j.gen.next(); if (r.done) { jobs.shift(); if (j.T === G.T) j.done(r.value); } } }
  // ¿falta algo para poder mostrar el mapa? (mientras tanto el juego espera y se ve un aro que se llena: wait)
  function need(G) { watch(G); return jobs.some(j => j.now); }
  let n0 = 0; function wait(G, ctx) {
    const left = () => jobs.reduce((s, j) => s + (j.now ? 1 : 0), 0); step(G, 40); const c = ctx.canvas, W = c.width, H = c.height, R = H * 0.04, t = performance.now() / 1000; if (G.attract || !left()) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#05060e'; ctx.fillRect(0, 0, W, H); ctx.lineCap = 'round'; ctx.lineWidth = R * 0.16; ctx.strokeStyle = 'rgba(232,184,74,.2)'; ctx.beginPath(); ctx.arc(W / 2, H / 2, R, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#ffd97a'; ctx.beginPath(); ctx.arc(W / 2, H / 2, R, t * 5, t * 5 + 1.9); ctx.stroke(); }
  // olvidar lo pintado de un mapa (se vuelve a armar desde cero)
  function forget(arena) { delete ArtGround.cache[arena]; for (const set of [ArtInk.cache, ArtInk.fields]) for (const k in set) if (k.startsWith(arena + '|') || k.startsWith(arena + ':')) delete set[k]; }
  return { sync, step, open, forget, need, wait, get left() { return jobs.length; } };
})();
