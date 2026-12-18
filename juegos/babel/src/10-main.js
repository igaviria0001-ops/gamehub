/* =========================================================================
   ARRANQUE — hornea todo, arma la sala, corre el ciclo y lleva los menús.
   Los menús se miden y se dibujan en 09q-menus (sobre la escena de
   09p-portada); aquí se decide qué pasa con cada toque y cada tecla:
     1 · título: Seguir, Nueva partida (tú y un compañero de la máquina),
         Dos en este aparato (cada uno su lado) y Partidas.
     2 · elegir oficio: tocar un nicho lo muestra; otra vez (o el botón) lo
         elige. Abajo, quién acompaña. En «Dos», elige J1 y luego J2.
     3 · partidas guardadas: se desliza con el dedo para verlas todas; tocar
         una (y soltar sin mover) la sigue; ✕ dos veces la borra.
     4 · pausa (Esc o el botón de arriba): seguir, mapa, mochila, salir.
     5 · en línea, «Seguir una partida»: el anfitrión elige cuál (o una nueva).
     6 · en línea, el remoto espera a que el anfitrión elija.
     9 · la subida de esa partida terminó: desde qué piso vuelven a salir (Cierre).
   ========================================================================= */
const Main = (() => {
  const cv = document.getElementById('game');
  const KINDS = Menus.KINDS;
  let stage = 1, stT = 0, fade = 0, last = performance.now(), ready = false, two = false, online = null;
  const st = { embedded: false, online: null, two: false, picker: 0, picks: [], sel: 0, socio: null, msel: 0, lsel: 0, lscroll: 0, lpos: 0, lpres: null, delId: null, t: 0, selT: 0 };
  const embedded = typeof Hub !== 'undefined' && Hub.embedded;
  const state = () => { st.embedded = embedded; st.online = online; st.two = two; st.t = (performance.now() - stT) / 1000; return st; };
  function go(n) { if (n === 3 || n === 5) { st.lpos = st.lscroll; st.lpres = null; } if (stage !== n) { stage = n; stT = performance.now(); } }
  function boot() {
    Hero.get('guard', 0, {}); Beast.init(); Lamassu.init();
    const room = Room.build();
    Render.init(cv); Render.calidad(Opciones.q); resize();
    Game.start(room, ['guard', 'arch']); Game.setControl('ai', 'ai'); Hud.bind(cv);
    cv.addEventListener('pointerdown', onTap, true); cv.addEventListener('pointermove', onDrag); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
    addEventListener('keydown', onKey, true); cv.addEventListener('pointermove', onMove); cv.addEventListener('wheel', onWheel, { passive: true });
    stT = performance.now(); ready = true; requestAnimationFrame(frame);
    if (typeof Hub !== 'undefined') Hub.ready();
  }
  /* ---------- botones sobre el juego (pausa y mochila) ---------- */
  const satTop = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0;
  const pauseBtn = () => { const V = Render.V; if (Game.G.duel) return { x: innerWidth / 2, y: 74 * V.s / V.dpr + satTop(), r: 13 }; const half = Math.min(150, V.LW * 0.3) / 2 * V.s / V.dpr; return { x: innerWidth / 2 + half + 34, y: 20 + satTop(), r: 14 }; };
  // la mochila: se abre en cualquier momento (botón junto a la pausa en el celular, B / N en el teclado); sin conexión pausa el juego
  const bagBtn = () => { const b = pauseBtn(), V = Render.V, half = Math.min(150, V.LW * 0.3) / 2 * V.s / V.dpr; return { x: innerWidth / 2 - half - 34, y: b.y, r: b.r }; };
  const mapBtn = () => { const b = bagBtn(); return { x: b.x - b.r * 2 - 9, y: b.y, r: b.r }; };
  function canBag() { const G = Game.G; return !stage && !G.duel && !G.asc && !G.boonOffer && !(G.trans && G.trans.ph) && !Equipo.isOpen(); }
  function openBag(li) { const G = Game.G, s = li == null ? [0, 1].find(i => G.ctrl[i] === 'human' && (!G.net || typeof NetPlay === 'undefined' || NetPlay.local(i) >= 0)) : Hud.seatOf(li);
    if (s == null || s < 0 || G.ctrl[s] !== 'human' || !canBag()) return false; Equipo.open(s); return true; }
  /* ---------- tocar (o el ratón) ---------- */
  function onTap(e) {
    if (!stage && typeof Final !== 'undefined' && Final.active()) { e.stopImmediatePropagation(); Final.tap(); return; } // el final: tocar salta / vuelve
    if ((!stage && Cierre.ui()) || stage === 9) { e.stopImmediatePropagation(); if (e.pointerType !== 'mouse') Hud.setTouch(true); Cierre.tap(e.clientX, e.clientY); return; } // (el cierre de una subida, o escoger desde dónde volver)
    if (!stage && Equipo.isOpen()) { e.stopImmediatePropagation(); if (Album.isOpen()) toma(e, { album: 1 }); else Equipo.tap(e.clientX, e.clientY); return; }
    if (!stage && Modos.ui()) { e.stopImmediatePropagation(); Modos.tap(e.clientX, e.clientY); return; } // (el final del ascenso corto)
    if (!stage && Arena.ui()) { e.stopImmediatePropagation(); Arena.tap(e.clientX, e.clientY); return; } // (el cierre de un duelo)
    if (!stage && Game.G.boonOffer) { e.stopImmediatePropagation(); Dones.tap(e.clientX, e.clientY); return; }
    if (!stage) { const b = pauseBtn(), m2 = bagBtn(), m3 = mapBtn(); if (Hud.touch && !Torre.mapOpen && canBag() && Game.G.floor && Game.G.floor.rows && Math.hypot(e.clientX - m3.x, e.clientY - m3.y) < m3.r + 5) { e.stopImmediatePropagation(); Torre.toggleMap(true); return; } if (Hud.touch && Math.hypot(e.clientX - b.x, e.clientY - b.y) < b.r + 8) { e.stopImmediatePropagation(); go(4); } else if (Hud.touch && Math.hypot(e.clientX - m2.x, e.clientY - m2.y) < m2.r + 8 && openBag()) e.stopImmediatePropagation(); return; }
    e.stopImmediatePropagation(); if (e.pointerType !== 'mouse') { goFull(); Hud.setTouch(true); }
    if (Album.isOpen()) { toma(e, { album: 1 }); return; }
    if (stage === 6) return;
    if (enLista()) { toma(e, { b: Menus.hit(stage, state(), e.clientX, e.clientY), pos0: st.lpos, rueda: Math.abs(st.lpos - st.lscroll) > 0.15 }); return; }
    Opciones.x = e.clientX; const b = Menus.hit(stage, state(), e.clientX, e.clientY); if (!b) { st.delId = null; return; }
    act(b);
  }
  /* ---------- deslizar: en la lista de partidas y en el álbum el toque cuenta al SOLTAR. Si el dedo se movió, la lista lo sigue y no se abre nada ---------- */
  let ges = null; const ROCE = 9, enLista = () => stage === 3 || stage === 5; // (ROCE: cuánto puede temblar un dedo sin que sea deslizar)
  function toma(e, g) { if ((ges && !e.isPrimary) || (e.pointerType === 'mouse' && e.button)) return; ges = Object.assign({ id: e.pointerId, stage, x0: e.clientX, y0: e.clientY, bx: 0, x: e.clientX, t: performance.now(), tm: 0, v: 0, mov: false }, g); try { cv.setPointerCapture(e.pointerId); } catch (_) { /* nada */ } }
  function onDrag(e) {
    const g = ges; if (!g || e.pointerId !== g.id) return; if (g.stage !== stage) { ges = null; return; } const now = performance.now();
    if (!g.mov) { if (Math.hypot(e.clientX - g.x0, e.clientY - g.y0) <= ROCE) return; g.mov = true; g.bx = g.x = e.clientX; g.tm = now; st.delId = null; if (e.pointerType === 'mouse') cv.style.cursor = 'grabbing'; }
    if (now > g.tm) { g.v = g.v * 0.4 + (e.clientX - g.x) / (now - g.tm) * 0.6; g.x = e.clientX; g.tm = now; } if (g.album) return;
    const L = Menus.lay(stage, state()), p = g.pos0 - (e.clientX - g.bx) / L.paso; st.lpos = p < 0 ? p * 0.3 : p > L.max ? L.max + (p - L.max) * 0.3 : p; } // (en las puntas cede un poco y vuelve)
  function onUp(e) {
    const g = ges; if (!g || e.pointerId !== g.id) return; ges = null; st.lpres = null; if (g.mov) cv.style.cursor = ''; if (g.stage !== stage) return; const quieto = performance.now() - g.tm > 90, dx = e.clientX - g.x0, sale = e.type === 'pointercancel';
    if (g.album) { if (sale || !Album.isOpen()) return; if (!g.mov) Album.tap(g.x0, g.y0); else if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - g.y0)) Album.desliza(dx < 0 ? 1 : -1); return; }
    if (g.mov) { const L = Menus.lay(stage, state()), d = (g.bx - e.clientX) / L.paso, de = Math.round(g.pos0); let q = Math.round(st.lpos - (quieto || sale ? 0 : g.v * 200 / L.paso)); if (q === de && Math.abs(d) > 0.18) q += Math.sign(d); st.lscroll = clamp(q, 0, L.max); return; }
    if (sale) return; if (!g.b) { st.delId = null; return; } if (g.rueda && g.b.id === 'card') return; act(g.b); } // (tocar una lista que todavía se mueve no abre nada)
  function listaTick(real) { const now = performance.now(); st.lpres = ges && !ges.mov && !ges.rueda && ges.b && ges.b.id === 'card' && now - ges.t > 90 ? ges.b.i : null; if (ges && ges.mov && !ges.album) return; const f = st.lscroll - st.lpos; st.lpos = Math.abs(f) < 0.003 ? st.lscroll : st.lpos + f * (1 - Math.exp(-real * 13)); }
  const abrirModos = () => { st.modoSel = 0; st.modoDos = !!st.modoDos; st.modoPiso = clamp(st.modoPiso || Math.min(5, Modos.alcance()), 1, Math.min(5, Modos.alcance())); go(7); };
  const nuevaPartida = (dos, modo) => { two = !!dos; st.modo = modo || null; st.picker = 0; st.picks = []; st.socio = null; const L = Store.get('oficios', null); st.sel = Array.isArray(L) && KINDS.includes(L[0]) ? KINDS.indexOf(L[0]) : 0; go(2); stT = performance.now(); };
  const abrirLista = n => { st.lsel = Partidas.all().length ? 1 : 0; st.lscroll = 0; st.delId = null; go(n || 3); };
  function act(b) { // un botón de los menús, venga del dedo, del ratón o del teclado
    const id = b.id; Son.fx(id === 'volver' ? 'atras' : b.off ? 'nope' : id === 'of' || id === 'mas' || id === 'menos' || id === 'antes' || id === 'quien' || id === 'socio' || id === 'op' ? 'mover' : 'elegir', 0.4, { min: 0.02, var: 0.04 }); if (stage === 8) { if (id === 'volver') go(st.opDe || 1); else Opciones.toca(b); return; } if (id === 'opciones') { st.opDe = stage; st.opSel = 0; go(8); return; } if (id !== 'borrar') st.delId = id === 'card' ? st.delId : null;
    if (stage === 1) { if (id === 'hub') Hub.exit(); else if (id === 'wiki') Hub.wiki(); else if (id === 'album') Album.open(); else if (id === 'seguir') { const L = Partidas.all(); if (L.length > 1) abrirLista(); else if (L[0]) continuar(L[0]); /* con varias guardadas, se elige cuál */ } else if (id === 'partidas') abrirLista(); else if (id === 'modos') abrirModos(); else nuevaPartida(id === 'dos'); }
    else if (stage === 7) { if (id === 'volver') go(1); else if (id === 'quien') st.modoDos = !st.modoDos; else if (id === 'menos') st.modoPiso = Math.max(1, st.modoPiso - 1); else if (id === 'mas') st.modoPiso = Math.min(Math.min(5, Modos.alcance()), st.modoPiso + 1);
      else if (id === 'corto') nuevaPartida(st.modoDos, { k: 'corto', desde: st.modoPiso }); else if (id === 'semana') nuevaPartida(st.modoDos, { k: 'semana' }); }
    else if (stage === 2) {
      if (id === 'of') { if (st.sel === b.i && st.tocado === b.i + ':' + st.picker) choose(b.k); else { st.sel = b.i; st.selT = performance.now() / 1000; st.tocado = b.i + ':' + st.picker; } }
      else if (id === 'elegir') choose(KINDS[st.sel]); else if (id === 'socio') cambiaSocio(); else if (id === 'volver') atras(); }
    else if (stage === 3 || stage === 5) {
      if (id === 'volver') go(1); else if (id === 'sala') Hub.exit(); else if (id === 'antes') st.lscroll--; else if (id === 'mas') st.lscroll++;
      else if (id === 'borrar') borra(b.it);
      else if (id === 'card') { st.delId = null; if (stage === 5) { if (b.it.fin) aCierre(b.it); else NetGame.choose(b.it.nueva ? null : b.it); } else if (b.it.nueva) nuevaPartida(false); else continuar(b.it); } }
    else if (stage === 4) { if (id === 'seguir') go(0); else if (id === 'salir') salir(); else if (id === 'mapa') { go(0); Torre.toggleMap(true); } else if (id === 'mochila') { go(0); openBag(); } }
  }
  function borra(it) { if (!it || it.nueva) return; if (st.delId === it.id) { Partidas.borrar(it.id); st.delId = null; st.lsel = Math.max(0, st.lsel - 1); if (!Partidas.all().length) go(1); } else st.delId = it.id; }
  function cambiaSocio() { if (two) return; const k = KINDS[st.sel], c = st.socio || Game.PARTNER[k]; st.socio = KINDS[(KINDS.indexOf(c) + 1) % 4]; }
  function atras() { if (two && st.picker) { st.picker = 0; st.picks = []; } else { if (st.duelo) { Hub.leave(); st.duelo = null; two = false; } if (st.modo) { st.modo = null; go(7); } else go(1); } }
  function onKey(e) {
    if (!stage && typeof Final !== 'undefined' && Final.active() && !e.repeat && ['KeyJ', 'Digit1', 'Numpad1', 'Enter', 'Space', 'Comma'].includes(e.code)) { e.stopImmediatePropagation(); e.preventDefault(); Final.tap(); return; }
    if ((!stage && Cierre.ui()) || stage === 9) { if (!['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key) && !/^F\d/.test(e.key)) { e.stopImmediatePropagation(); e.preventDefault(); if (stage === 9) Hud.setTouch(false); Cierre.key(e); } return; }
    if (!stage && Equipo.isOpen()) { if (['KeyB', 'KeyN'].includes(e.code)) { Equipo.close(); e.stopImmediatePropagation(); e.preventDefault(); return; } if (Equipo.key(e)) { e.stopImmediatePropagation(); e.preventDefault(); } return; }
    if (!stage && Modos.ui() && !e.repeat) { e.stopImmediatePropagation(); e.preventDefault(); Modos.key(e); return; }
    if (!stage && Arena.ui() && !e.repeat) { e.stopImmediatePropagation(); e.preventDefault(); Arena.key(e); return; }
    if (!stage && Game.G.boonOffer) { if (Dones.key(e)) { e.stopImmediatePropagation(); e.preventDefault(); } return; }
    if (!stage) { if (e.code === 'Escape' || e.code === 'KeyP') { go(4); e.preventDefault(); e.stopImmediatePropagation(); } else if ((e.code === 'KeyB' && openBag(0)) || (e.code === 'KeyN' && openBag(1))) { e.preventDefault(); e.stopImmediatePropagation(); } return; }
    const k = e.key.toLowerCase(), ok = k === 'j' || k === 'enter' || k === ' ' || e.code === 'Numpad1' || e.code === 'NumpadEnter', esc = e.code === 'Escape'; e.stopImmediatePropagation();
    const iz = k === 'a' || e.code === 'ArrowLeft', de = k === 'd' || e.code === 'ArrowRight', ar = k === 'w' || e.code === 'ArrowUp', ab = k === 's' || e.code === 'ArrowDown';
    if (Album.isOpen()) { e.preventDefault(); Album.key(e); return; }
    if (stage === 6 || ['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key) || /^F\d/.test(e.key)) return;
    e.preventDefault(); if (stage !== 4 && stage !== 8) Hud.setTouch(false); if (iz || de || ar || ab) Son.fx('mover', 0.32, { min: 0.03 });
    if (stage === 1) { const B = Menus.lay(1, state()).filter(b => b.k != null), n = B.length; if (esc) { if (embedded && !online) Hub.exit(); return; }
      if (ar || iz) st.msel = (st.msel + n - 1) % n; else if (ab || de) st.msel = (st.msel + 1) % n; else if (ok) act(B[Math.min(st.msel, n - 1)]); return; }
    if (stage === 8) { const L = Menus.lay(8, state()).filter(b => b.id === 'fila'), n = L.length; if (ar) st.opSel = ((st.opSel || 0) + n - 1) % n; else if (ab) st.opSel = ((st.opSel || 0) + 1) % n; else if (iz || de || ok) Opciones.mueve(L[clamp(st.opSel || 0, 0, n - 1)].k, iz ? -1 : 1); else if (esc) { go(st.opDe || 1); Son.fx('atras', 0.4); return; } Son.fx('mover', 0.35); return; }
    if (stage === 7) { if (iz || de) st.modoSel = 1 - st.modoSel; else if (ar) { if (!st.modoSel) act({ id: 'mas' }); } else if (ab) { if (!st.modoSel) act({ id: 'menos' }); } else if (ok) act({ id: st.modoSel ? 'semana' : 'corto' }); else if (k === 'k') act({ id: 'quien' }); else if (esc) go(1); return; }
    if (stage === 2) { if (iz) { st.sel = (st.sel + 3) % 4; st.selT = performance.now() / 1000; } else if (de) { st.sel = (st.sel + 1) % 4; st.selT = performance.now() / 1000; } else if (ok) choose(KINDS[st.sel]); else if (k === 'k') cambiaSocio(); else if (esc) atras(); return; }
    if (stage === 3 || stage === 5) { const L = Menus.lay(stage, state()), n = L.items.length; if (esc) { if (stage === 5) Hub.exit(); else go(1); return; }
      if (iz || ar) { st.lsel = (st.lsel + n - 1) % n; st.delId = null; } else if (de || ab) { st.lsel = (st.lsel + 1) % n; st.delId = null; }
      else if (ok) { act({ id: 'card', it: L.items[clamp(st.lsel, 0, n - 1)] }); return; } else if ((e.code === 'Delete' || e.code === 'Backspace') && stage === 3) borra(L.items[st.lsel]);
      if (st.lsel < st.lscroll) st.lscroll = st.lsel; else if (st.lsel >= st.lscroll + L.vis) st.lscroll = st.lsel - L.vis + 1; return; }
    if (stage === 4) { if (esc || ok) go(0); else if (k === 'q' || e.code === 'Delete') salir(); else if (k === 'm') { go(0); Torre.toggleMap(true); } else if (k === 'o') act({ id: 'opciones' }); }
  }
  function onMove(e) { if (ges && ges.mov) return; if (e.pointerType !== 'mouse' || !stage) { if (stage === 0 && cv.style.cursor) cv.style.cursor = ''; return; } const b = Menus.hit(stage, state(), e.clientX, e.clientY); cv.style.cursor = b ? 'pointer' : ''; if (!b) return; if (stage === 1 && b.k != null) st.msel = b.k; else if ((stage === 3 || stage === 5) && b.id === 'card') st.lsel = b.i; else if (stage === 7 && (b.id === 'corto' || b.id === 'semana')) st.modoSel = b.id === 'semana' ? 1 : 0; }
  function onWheel(e) { if (stage !== 3 && stage !== 5) return; const s = Math.sign(e.deltaY || e.deltaX); if (s) st.lscroll += s; }
  function choose(kind) {
    st.picks[st.picker] = kind;
    if (two && st.picker === 0) { st.picker = 1; st.sel = KINDS.indexOf(st.duelo && st.duelo.prev ? st.duelo.prev[1] : Game.PARTNER[kind]); st.selT = performance.now() / 1000; return; }
    if (!two) st.picks[1] = st.socio || Game.PARTNER[kind];
    if (st.duelo) duelo(st.picks[0], st.picks[1]); else begin(st.picks[0], st.picks[1]);
  }
  /* ---------- una prueba del torneo de GameHub: el duelo de la Arena (no toca nada guardado) ---------- */
  function hubPlay(ev) {
    if (online) return; const L = Store.get('oficios', null), prev = Array.isArray(L) && KINDS.includes(L[0]) && KINDS.includes(L[1]) ? L : ['guard', 'dancer'];
    st.duelo = { ev, prev, names: [ev.p1 || 'J1', ev.p2 || 'J2'], need: clamp(ev.rounds | 0 || 2, 1, 5), map: ev.map, lugar: (Arena.LUGARES.find(l => l.id === ev.map) || Arena.LUGARES[0]).n }; two = true; st.picker = 0; st.picks = [];
    if (ev.chars === 'random') { const a = KINDS.slice().sort(() => Math.random() - 0.5); duelo(a[0], a[1]); } else if (ev.chars === 'keep') duelo(prev[0], prev[1]);
    else { st.sel = KINDS.indexOf(prev[0]); st.socio = null; go(2); stT = performance.now(); }
  }
  function duelo(k0, k1) { const D = st.duelo; go(0); fade = 0.5; Hud.local = 0; Hud.split = true;
    Arena.torneo({ kinds: [k0, k1], names: D.names, need: D.need, map: D.map, evt: !!(Hub.ev), alFin: (w, score) => { Hub.result(w, { score }); Hub.release(); }, sale: () => { Hub.exit(); portada(); } }); }
  function portada() { st.duelo = null; two = false; Hud.split = false; go(1); fade = 0.4; Game.start(Room.build(), Game.G.kinds); Game.setControl('ai', 'ai'); }
  function begin(k0, k1) {
    go(0); fade = 0.5; Store.set('oficios', [k0, k1]);
    Hud.local = 0; Hud.split = two;
    Game.setControl('human', two ? 'human' : 'ai');
    const m = st.modo, ar = m ? Modos.arma(m, [k0, k1]) : null; st.modo = null;
    Partidas.nueva([k0, k1], two ? 'dos' : 'solo', null, ar ? { modo: ar.modo } : null);
    Game.startRun([k0, k1], ar || undefined);
  }
  // la subida de esa partida ya terminó: primero se escoge desde qué piso vuelven a subir
  let deStage = 3; function aCierre(p) { deStage = stage === 9 ? deStage : stage || 3; Cierre.abre(p.fin, p, true); go(9); fade = 0.35; }
  function continuar(p) {
    if (p.fin) { aCierre(p); return; }
    two = p.mode === 'dos'; go(0); fade = 0.5; Hud.local = 0; Hud.split = two;
    Game.setControl('human', two ? 'human' : 'ai');
    Partidas.abrir(p); Game.startRun(p.kinds, p);
  }
  function salir() {
    if (Game.G.duel || (Game.G.floor && Game.G.floor.arena)) { if (online) { Hub.exit(); return; } if (Arena.back) { go(0); Arena.volver(); } else { Hub.leave(); portada(); } return; } // (del duelo: al campamento o a la portada)
    Partidas.write(); if (online) { Hub.exit(); return; } if (Partidas.all().length) abrirLista(); else go(1); fade = 0.4;
    Game.start(Room.build(), Game.G.kinds); Game.setControl('ai', 'ai');
  }
  /* ---------- en línea (lo arma NetGame con la cfg del anfitrión) ---------- */
  function netBegin(cfg, opts) {
    online = cfg; two = false; fade = 0.5; Hud.net = true; Hud.names = Array.isArray(cfg.names) ? cfg.names : null;
    const mine = NetPlay.mine; Hud.seatOf = i => (i < mine.length ? mine[i] : -1); Hud.local = mine.length ? mine[0] : 0; Hud.split = mine.length > 1;
    if (opts && opts.wait) { st.lsel = 0; st.lscroll = 0; go(NetPlay.isHost ? 5 : 6); return; }
    go(0); Game.setControl('human', 'human');
  }
  function goFull() { if (typeof FS !== 'undefined' && FS.autoEnter) { FS.autoEnter(); return; } try { const el = document.documentElement; if (matchMedia('(pointer: coarse)').matches && el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {}); } catch (_) {} }
  function resize() { Render.resize(innerWidth, innerHeight); Hud.relayout(); }
  let errN = 0;
  function frame(now) {
    // un error en un cuadro no detiene el juego (se avisa una vez)
    try { step(now); } catch (e) { if (errN++ < 3) { console.error(e); if (typeof Hub !== 'undefined' && Hub.embedded) try { window.parent.postMessage({ hub: 'gamehub', source: GAME_META.id, event: 'error', msg: String(e && e.message || e) }, '*'); } catch (_) { /* nada */ } } }
    requestAnimationFrame(frame);
  }
  function step(now) {
    const real = Math.min(0.05, (now - last) / 1000); last = now; FX.frameTime(real);
    const menu = stage !== 0 && stage !== 4 && !(stage === 8 && st.opDe === 4); Render.quiet = (stage !== 0 && !(online && (stage === 4 || stage === 8))) || Equipo.isOpen(); Hud.update();
    if (stage === 9) { const c = cv.getContext('2d'); Game.G.time += real; Cierre.draw(c, real); telonFin(c, real); Son.mira(real, true); return; }
    if (menu) { const c = cv.getContext('2d'); Game.G.time += real; if (enLista()) listaTick(real); Menus.draw(c, stage, state()); Album.draw(c, real); telonFin(c, real); Son.mira(real, true); return; } // (en los menús solo corre la escena de la portada: el celular descansa)
    if (((stage !== 4 && stage !== 8) || online) && !(window.__babel && window.__babel.hold) && !((Equipo.isOpen() || Modos.ui() || Cierre.ui()) && !online)) { try { Game.update(real); Dones.tick(real); Equipo.tick(real); Partidas.tick(); Modos.tick(); Cierre.tick(real); Album.mira(real); } catch (e) { if (errN++ < 3) console.error(e); } Album.toma(cv); }
    if (stage === 0 && Cierre.ui()) { const c = cv.getContext('2d'); Cierre.estado(); Cierre.draw(c, real); telonFin(c, real); Son.mira(real, true); return; } // (sin llamas: la pantalla de cierre lo cubre todo)
    Render.draw(real); // (si la lógica falla, la imagen igual se dibuja: nunca se queda pegada)
    const ctx = cv.getContext('2d');
    if (stage === 4 || stage === 8) { Hud.draw(ctx); Menus.draw(ctx, stage, state()); } else { if (!Game.G.asc && !Game.G.fin && !Equipo.isOpen()) Hud.draw(ctx); Equipo.drawCard(ctx); Dones.draw(ctx); Torre.drawMap(ctx); Arena.drawTop(ctx); Torre.drawTrans(ctx); Modos.draw(ctx, real); if (typeof Final !== 'undefined') Final.drawTop(ctx, Render.V); Equipo.draw(ctx); if (Hud.touch && !Game.G.fin && !Game.G.asc && !Game.G.boonOffer && !Torre.mapOpen && !(Game.G.trans && Game.G.trans.ph === 'dark')) { if (!Equipo.isOpen()) { if (!Arena.ui()) drawPauseBtn(ctx); if (!Game.G.duel) drawBagBtn(ctx); } } }
    Album.aviso(ctx, real); telonFin(ctx, real); Son.mira(real);
  }
  function telonFin(ctx, real) { if (!(fade > 0)) return; fade -= real; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = `rgba(6,4,12,${clamp(fade * 2.2, 0, 1)})`; ctx.fillRect(0, 0, cv.width, cv.height); }
  // los botones redondos de arriba (celular): mapa y mochila a la izquierda del Lazo, pausa a la derecha
  function roundBtn(ctx, b, kind) { const d = Render.V.dpr, u = IU.U(), n = Math.round(b.r * d / u) * 2 + 1, c = IU.get('rb|' + kind + n, () => { const S = n + 2, c = S / 2, q = n / 26; return Pix.bake(S, S, g => { const G7 = i => Pal.c('gold', i);
      g.fillStyle = Col.str(IU.NEG); g.beginPath(); g.arc(c, c, n / 2, 0, TAU); g.fill(); const r = g.createLinearGradient(0, 0, 0, S); r.addColorStop(0, G7(5)); r.addColorStop(0.5, G7(3)); r.addColorStop(1, G7(1)); g.fillStyle = r; g.beginPath(); g.arc(c, c, n / 2 - 1, 0, TAU); g.fill(); const f = g.createLinearGradient(0, 0, 0, S); f.addColorStop(0, '#403058'); f.addColorStop(1, '#1a1228'); g.fillStyle = f; g.beginPath(); g.arc(c, c, n / 2 - 2.6, 0, TAU); g.fill();
      g.translate(c, c); g.scale(q, q);
      if (kind === 'pausa') { g.fillStyle = '#ffe9a8'; g.fillRect(-5, -6, 4, 12); g.fillRect(1, -6, 4, 12); }
      else if (kind === 'mochila') { g.strokeStyle = '#6a4024'; g.lineWidth = 2; g.beginPath(); g.arc(0, -5, 3.4, PI, TAU); g.stroke(); g.fillStyle = '#8a5a32'; g.fillRect(-7, -4, 14, 11); g.fillStyle = '#b87f48'; g.fillRect(-7, -5, 14, 5); g.fillStyle = '#d8a468'; g.fillRect(-7, -5, 14, 1); g.fillStyle = '#ffd45a'; g.fillRect(-1.5, -1.5, 3, 4); }
      else { g.fillStyle = '#e8d3a0'; g.beginPath(); g.moveTo(-7, -5); g.lineTo(-2.4, -7); g.lineTo(2.4, -5); g.lineTo(7, -7); g.lineTo(7, 5); g.lineTo(2.4, 7); g.lineTo(-2.4, 5); g.lineTo(-7, 7); g.closePath(); g.fill(); g.fillStyle = '#b89a64'; g.fillRect(-2.8, -6, 1, 11); g.fillRect(2, -5, 1, 11); g.fillStyle = '#c8303a'; g.fillRect(3.6, -4, 2.4, 2.4); g.fillRect(-5.6, 1, 2, 2); g.fillRect(-3, 0, 2, 1); g.fillRect(0, -1, 2, 1); } }, { dither: 0.3, outline: false }); });
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 0.92; IU.dib(ctx, c, b.x * d - c.width * u / 2, b.y * d - c.height * u / 2, u); ctx.globalAlpha = 1; }
  const drawBagBtn = ctx => { roundBtn(ctx, bagBtn(), 'mochila'); if (Game.G.floor && Game.G.floor.rows) roundBtn(ctx, mapBtn(), 'mapa'); };
  const drawPauseBtn = ctx => roundBtn(ctx, pauseBtn(), 'pausa');
  addEventListener('resize', () => { if (ready) resize(); });
  // las dos letras tienen que estar listas antes de hornear títulos (si algo falla, arranca igual)
  (document.fonts && document.fonts.load ? Promise.all([document.fonts.load('800 24px Cinzel', 'BABELáñ'), document.fonts.load('800 12px Nunito', 'áñ')]).catch(() => {}) : Promise.resolve()).then(boot);
  Hub.onPlay(ev => { const f = () => (ready ? hubPlay(ev) : setTimeout(f, 60)); f(); });
  return { deCierre() { go(deStage); fade = 0.35; }, netBegin, hubPlay, get online() { return online; }, skip(k0 = 'guard', k1, isTwo = false) { two = isTwo; st.picks = [k0, k1 || Game.PARTNER[k0]]; begin(st.picks[0], st.picks[1]); }, continuar, salir, state, set stage(v) { if (v === 3 || v === 5) abrirLista(v); go(v); }, get stage() { return stage; }, get ready() { return ready; } };
})();
window.__babel = { IU, Mapa, Llamas, Bravas, Cierre, Arena, Modos, Son, Opciones, Portada, Menus, Album, Game, Render, Hud, FX, Poderes, Main, Hero, Dones, Boss, Subida, Final: typeof Final !== 'undefined' ? Final : null, Partidas, Torre, Suerte, Util, Equipo, Oficios, Habitantes: typeof Habitantes !== 'undefined' ? Habitantes : null, Mascotas: typeof Mascotas !== 'undefined' ? Mascotas : null, Viva: typeof Viva !== 'undefined' ? Viva : null, NetGame: typeof NetGame !== 'undefined' ? NetGame : null, touch: v => Hud.setTouch(v) };
