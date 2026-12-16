/* =========================================================================
   ARRANQUE — hornea todo, arma la sala, corre el ciclo y lleva los menús.
   Los menús se miden y se dibujan en 09q-menus (sobre la escena de
   09p-portada); aquí se decide qué pasa con cada toque y cada tecla:
     1 · título: Seguir, Nueva partida (tú y un compañero de la máquina),
         Dos en este aparato (cada uno su lado) y Partidas.
     2 · elegir oficio: tocar un nicho lo muestra; otra vez (o el botón) lo
         elige. Abajo, quién acompaña. En «Dos», elige J1 y luego J2.
     3 · partidas guardadas: tocar una para seguirla; ✕ dos veces la borra.
     4 · pausa (Esc o el botón de arriba): seguir, mapa, mochila, salir.
     5 · en línea, «Seguir una partida»: el anfitrión elige cuál (o una nueva).
     6 · en línea, el remoto espera a que el anfitrión elija.
   ========================================================================= */
const Main = (() => {
  const cv = document.getElementById('game');
  const KINDS = Menus.KINDS;
  let stage = 1, stT = 0, fade = 0, last = performance.now(), ready = false, two = false, online = null;
  const st = { embedded: false, online: null, two: false, picker: 0, picks: [], sel: 0, socio: null, msel: 0, lsel: 0, lscroll: 0, delId: null, t: 0, selT: 0 };
  const embedded = typeof Hub !== 'undefined' && Hub.embedded;
  const state = () => { st.embedded = embedded; st.online = online; st.two = two; st.t = (performance.now() - stT) / 1000; return st; };
  function go(n) { if (stage !== n) { stage = n; stT = performance.now(); } }
  function boot() {
    Hero.get('guard', 0, {}); Beast.init(); Lamassu.init();
    const room = Room.build();
    Render.init(cv); resize();
    Game.start(room, ['guard', 'arch']); Game.setControl('ai', 'ai'); Hud.bind(cv);
    cv.addEventListener('pointerdown', onTap, true);
    addEventListener('keydown', onKey, true); cv.addEventListener('pointermove', onMove); cv.addEventListener('wheel', onWheel, { passive: true });
    stT = performance.now(); ready = true; requestAnimationFrame(frame);
    if (typeof Hub !== 'undefined') Hub.ready();
  }
  /* ---------- botones sobre el juego (pausa y mochila) ---------- */
  const satTop = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0;
  const pauseBtn = () => { const V = Render.V, half = Math.min(150, V.LW * 0.3) / 2 * V.s / V.dpr; return { x: innerWidth / 2 + half + 34, y: 20 + satTop(), r: 14 }; };
  // la mochila: se abre en cualquier momento (botón junto a la pausa en el celular, B / N en el teclado); sin conexión pausa el juego
  const bagBtn = () => { const b = pauseBtn(), V = Render.V, half = Math.min(150, V.LW * 0.3) / 2 * V.s / V.dpr; return { x: innerWidth / 2 - half - 34, y: b.y, r: b.r }; };
  const mapBtn = () => { const b = bagBtn(); return { x: b.x - b.r * 2 - 9, y: b.y, r: b.r }; };
  function canBag() { const G = Game.G; return !stage && !G.asc && !G.boonOffer && !(G.trans && G.trans.ph) && !Equipo.isOpen(); }
  function openBag(li) { const G = Game.G, s = li == null ? [0, 1].find(i => G.ctrl[i] === 'human' && (!G.net || typeof NetPlay === 'undefined' || NetPlay.local(i) >= 0)) : Hud.seatOf(li);
    if (s == null || s < 0 || G.ctrl[s] !== 'human' || !canBag()) return false; Equipo.open(s); return true; }
  /* ---------- tocar (o el ratón) ---------- */
  function onTap(e) {
    if (!stage && typeof Final !== 'undefined' && Final.active()) { e.stopImmediatePropagation(); Final.tap(); return; } // el final: tocar salta / vuelve
    if (!stage && Equipo.isOpen()) { e.stopImmediatePropagation(); Equipo.tap(e.clientX, e.clientY); return; }
    if (!stage && Game.G.boonOffer) { e.stopImmediatePropagation(); Dones.tap(e.clientX, e.clientY); return; }
    if (!stage) { const b = pauseBtn(), m2 = bagBtn(), m3 = mapBtn(); if (Hud.touch && !Torre.mapOpen && canBag() && Game.G.floor && Game.G.floor.rows && Math.hypot(e.clientX - m3.x, e.clientY - m3.y) < m3.r + 5) { e.stopImmediatePropagation(); Torre.toggleMap(true); return; } if (Hud.touch && Math.hypot(e.clientX - b.x, e.clientY - b.y) < b.r + 8) { e.stopImmediatePropagation(); go(4); } else if (Hud.touch && Math.hypot(e.clientX - m2.x, e.clientY - m2.y) < m2.r + 8 && openBag()) e.stopImmediatePropagation(); return; }
    e.stopImmediatePropagation(); if (e.pointerType !== 'mouse') { goFull(); Hud.setTouch(true); }
    if (Album.isOpen()) { Album.tap(e.clientX, e.clientY); return; }
    if (stage === 6) return;
    const b = Menus.hit(stage, state(), e.clientX, e.clientY); if (!b) { st.delId = null; return; }
    act(b);
  }
  const nuevaPartida = dos => { two = !!dos; st.picker = 0; st.picks = []; st.socio = null; const L = Store.get('oficios', null); st.sel = Array.isArray(L) && KINDS.includes(L[0]) ? KINDS.indexOf(L[0]) : 0; go(2); stT = performance.now(); };
  const abrirLista = n => { st.lsel = Partidas.all().length ? 1 : 0; st.lscroll = 0; st.delId = null; go(n || 3); };
  function act(b) { // un botón de los menús, venga del dedo, del ratón o del teclado
    const id = b.id; if (id !== 'borrar') st.delId = id === 'card' ? st.delId : null;
    if (stage === 1) { if (id === 'hub') Hub.exit(); else if (id === 'album') Album.open(); else if (id === 'seguir') { const p = Partidas.all()[0]; if (p) continuar(p); } else if (id === 'partidas') abrirLista(); else nuevaPartida(id === 'dos'); }
    else if (stage === 2) {
      if (id === 'of') { if (st.sel === b.i && st.tocado === b.i + ':' + st.picker) choose(b.k); else { st.sel = b.i; st.selT = performance.now() / 1000; st.tocado = b.i + ':' + st.picker; } }
      else if (id === 'elegir') choose(KINDS[st.sel]); else if (id === 'socio') cambiaSocio(); else if (id === 'volver') atras(); }
    else if (stage === 3 || stage === 5) {
      if (id === 'volver') go(1); else if (id === 'sala') Hub.exit(); else if (id === 'antes') st.lscroll--; else if (id === 'mas') st.lscroll++;
      else if (id === 'borrar') borra(b.it);
      else if (id === 'card') { st.delId = null; if (stage === 5) NetGame.choose(b.it.nueva ? null : b.it); else if (b.it.nueva) nuevaPartida(false); else continuar(b.it); } }
    else if (stage === 4) { if (id === 'seguir') go(0); else if (id === 'salir') salir(); else if (id === 'mapa') { go(0); Torre.toggleMap(true); } else if (id === 'mochila') { go(0); openBag(); } }
  }
  function borra(it) { if (!it || it.nueva) return; if (st.delId === it.id) { Partidas.borrar(it.id); st.delId = null; st.lsel = Math.max(0, st.lsel - 1); if (!Partidas.all().length) go(1); } else st.delId = it.id; }
  function cambiaSocio() { if (two) return; const k = KINDS[st.sel], c = st.socio || Game.PARTNER[k]; st.socio = KINDS[(KINDS.indexOf(c) + 1) % 4]; }
  function atras() { if (two && st.picker) { st.picker = 0; st.picks = []; } else go(1); }
  function onKey(e) {
    if (!stage && typeof Final !== 'undefined' && Final.active() && !e.repeat && ['KeyJ', 'Digit1', 'Numpad1', 'Enter', 'Space', 'Comma'].includes(e.code)) { e.stopImmediatePropagation(); e.preventDefault(); Final.tap(); return; }
    if (!stage && Equipo.isOpen()) { if (['KeyB', 'KeyN'].includes(e.code)) { Equipo.close(); e.stopImmediatePropagation(); e.preventDefault(); return; } if (Equipo.key(e)) { e.stopImmediatePropagation(); e.preventDefault(); } return; }
    if (!stage && Game.G.boonOffer) { if (Dones.key(e)) { e.stopImmediatePropagation(); e.preventDefault(); } return; }
    if (!stage) { if (e.code === 'Escape' || e.code === 'KeyP') { go(4); e.preventDefault(); e.stopImmediatePropagation(); } else if ((e.code === 'KeyB' && openBag(0)) || (e.code === 'KeyN' && openBag(1))) { e.preventDefault(); e.stopImmediatePropagation(); } return; }
    const k = e.key.toLowerCase(), ok = k === 'j' || k === 'enter' || k === ' ' || e.code === 'Numpad1' || e.code === 'NumpadEnter', esc = e.code === 'Escape'; e.stopImmediatePropagation();
    const iz = k === 'a' || e.code === 'ArrowLeft', de = k === 'd' || e.code === 'ArrowRight', ar = k === 'w' || e.code === 'ArrowUp', ab = k === 's' || e.code === 'ArrowDown';
    if (Album.isOpen()) { e.preventDefault(); Album.key(e); return; }
    if (stage === 6 || ['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key) || /^F\d/.test(e.key)) return;
    e.preventDefault(); if (stage !== 4) Hud.setTouch(false);
    if (stage === 1) { const B = Menus.lay(1, state()).filter(b => b.k != null), n = B.length; if (esc) { if (embedded && !online) Hub.exit(); return; }
      if (ar || iz) st.msel = (st.msel + n - 1) % n; else if (ab || de) st.msel = (st.msel + 1) % n; else if (ok) act(B[Math.min(st.msel, n - 1)]); return; }
    if (stage === 2) { if (iz) { st.sel = (st.sel + 3) % 4; st.selT = performance.now() / 1000; } else if (de) { st.sel = (st.sel + 1) % 4; st.selT = performance.now() / 1000; } else if (ok) choose(KINDS[st.sel]); else if (k === 'k') cambiaSocio(); else if (esc) atras(); return; }
    if (stage === 3 || stage === 5) { const L = Menus.lay(stage, state()), n = L.items.length; if (esc) { if (stage === 5) Hub.exit(); else go(1); return; }
      if (iz || ar) { st.lsel = (st.lsel + n - 1) % n; st.delId = null; } else if (de || ab) { st.lsel = (st.lsel + 1) % n; st.delId = null; }
      else if (ok) { act({ id: 'card', it: L.items[clamp(st.lsel, 0, n - 1)] }); return; } else if ((e.code === 'Delete' || e.code === 'Backspace') && stage === 3) borra(L.items[st.lsel]);
      if (st.lsel < st.lscroll) st.lscroll = st.lsel; else if (st.lsel >= st.lscroll + L.vis) st.lscroll = st.lsel - L.vis + 1; return; }
    if (stage === 4) { if (esc || ok) go(0); else if (k === 'q' || e.code === 'Delete') salir(); else if (k === 'm') { go(0); Torre.toggleMap(true); } }
  }
  function onMove(e) { if (e.pointerType !== 'mouse' || !stage) { if (stage === 0 && cv.style.cursor) cv.style.cursor = ''; return; } const b = Menus.hit(stage, state(), e.clientX, e.clientY); cv.style.cursor = b ? 'pointer' : ''; if (!b) return; if (stage === 1 && b.k != null) st.msel = b.k; else if ((stage === 3 || stage === 5) && b.id === 'card') st.lsel = b.i; }
  function onWheel(e) { if (stage !== 3 && stage !== 5) return; const s = Math.sign(e.deltaY || e.deltaX); if (s) st.lscroll += s; }
  function choose(kind) {
    st.picks[st.picker] = kind;
    if (two && st.picker === 0) { st.picker = 1; st.sel = KINDS.indexOf(Game.PARTNER[kind]); st.selT = performance.now() / 1000; return; }
    if (!two) st.picks[1] = st.socio || Game.PARTNER[kind];
    begin(st.picks[0], st.picks[1]);
  }
  function begin(k0, k1) {
    go(0); fade = 0.5; Store.set('oficios', [k0, k1]);
    Hud.local = 0; Hud.split = two;
    Game.setControl('human', two ? 'human' : 'ai');
    Partidas.nueva([k0, k1], two ? 'dos' : 'solo');
    Game.startRun([k0, k1]);
  }
  function continuar(p) {
    two = p.mode === 'dos'; go(0); fade = 0.5; Hud.local = 0; Hud.split = two;
    Game.setControl('human', two ? 'human' : 'ai');
    Partidas.abrir(p); Game.startRun(p.kinds, p);
  }
  function salir() {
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
    const menu = stage !== 0 && stage !== 4; Render.quiet = (stage !== 0 && !(online && stage === 4)) || Equipo.isOpen(); Hud.update();
    if (menu) { const c = cv.getContext('2d'); Game.G.time += real; Menus.draw(c, stage, state()); Album.draw(c, real); telonFin(c, real); return; } // (en los menús solo corre la escena de la portada: el celular descansa)
    if ((stage !== 4 || online) && !(window.__babel && window.__babel.hold) && !(Equipo.isOpen() && !online)) { try { Game.update(real); Dones.tick(real); Equipo.tick(real); Partidas.tick(); Album.mira(real); } catch (e) { if (errN++ < 3) console.error(e); } Album.toma(cv); } Render.draw(real); // (si la lógica falla, la imagen igual se dibuja: nunca se queda pegada)
    const ctx = cv.getContext('2d');
    if (stage === 4) { Hud.draw(ctx); Menus.draw(ctx, 4, state()); } else { if (!Game.G.asc && !Game.G.fin && !Equipo.isOpen()) Hud.draw(ctx); Equipo.drawCard(ctx); Dones.draw(ctx); Torre.drawMap(ctx); Torre.drawTrans(ctx); if (typeof Final !== 'undefined') Final.drawTop(ctx, Render.V); Equipo.draw(ctx); if (Hud.touch && !Game.G.fin && !Game.G.asc && !Game.G.boonOffer && !Torre.mapOpen && !(Game.G.trans && Game.G.trans.ph === 'dark')) { if (!Equipo.isOpen()) { drawPauseBtn(ctx); drawBagBtn(ctx); } } }
    Album.aviso(ctx, real); telonFin(ctx, real);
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
  return { netBegin, get online() { return online; }, skip(k0 = 'guard', k1, isTwo = false) { two = isTwo; st.picks = [k0, k1 || Game.PARTNER[k0]]; begin(st.picks[0], st.picks[1]); }, continuar, salir, state, set stage(v) { if (v === 3 || v === 5) abrirLista(v); go(v); }, get stage() { return stage; }, get ready() { return ready; } };
})();
window.__babel = { IU, Portada, Menus, Album, Game, Render, Hud, FX, Poderes, Main, Hero, Dones, Boss, Subida, Final: typeof Final !== 'undefined' ? Final : null, Partidas, Torre, Suerte, Util, Equipo, Oficios, Habitantes: typeof Habitantes !== 'undefined' ? Habitantes : null, Mascotas: typeof Mascotas !== 'undefined' ? Mascotas : null, Viva: typeof Viva !== 'undefined' ? Viva : null, NetGame: typeof NetGame !== 'undefined' ? NetGame : null, touch: v => Hud.setTouch(v) };
