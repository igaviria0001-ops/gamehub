/* =========================================================================
   ARRANQUE Y PORTADA — hornea todo, arma la sala, corre el ciclo.
   Portada encima de la partida de demostración:
     1 · título: «Jugar» (tú y un compañero de la máquina) o «Dos en este
         celular» (cada uno su mitad). En el PC, cualquier tecla.
     2 · elegir oficio: cuatro tarjetas. En «Dos», elige J1 y luego J2.
         En el PC: A/D o flechas para mover, J o Enter para elegir.
     3 · partidas guardadas: tocar una para seguirla; ✕ dos veces la borra.
         En el PC: W/S o flechas, Enter para seguir, Supr dos veces borra.
     4 · pausa (Esc o el botón de arriba): seguir o guardar y salir.
     5 · en línea, «Seguir una partida»: el anfitrión elige cuál (o una nueva).
     6 · en línea, el remoto espera a que el anfitrión elija.
   ========================================================================= */
const Main = (() => {
  const cv = document.getElementById('game');
  const KINDS = ['guard', 'arch', 'alch', 'dancer'];
  const ROLE = { guard: 'Lanza y escudo · aguanta adelante', arch: 'Arco · desde lejos', alch: 'Frascos y caldero · controla el suelo', dancer: 'Dos espadas · veloz' };
  let stage = 1, fade = 0, last = performance.now(), ready = false, two = false, picker = 0, picks = [], sel = 0, lsel = 0, lscroll = 0, delId = null, online = null;
  const embedded = typeof Hub !== 'undefined' && Hub.embedded;
  function boot() {
    Hero.get('guard', 0, {}); Beast.init(); Lamassu.init();
    const room = Room.build();
    Render.init(cv); resize();
    Game.start(room, ['guard', 'arch']); Game.setControl('ai', 'ai'); Hud.bind(cv);
    cv.addEventListener('pointerdown', onTap, true);
    addEventListener('keydown', onKey, true);
    ready = true; requestAnimationFrame(frame);
    if (typeof Hub !== 'undefined') Hub.ready();
  }
  /* ---------- zonas tocables (en px css) ---------- */
  const pills = () => { const saved = Partidas.all().length > 0, ids = saved ? ['partidas', 'solo', 'dos'] : ['solo', 'dos'], S = { partidas: 'Partidas', solo: saved ? 'Nueva: jugar' : 'Jugar', dos: 'Dos en este celular' };
    const w = Math.min(210, innerWidth * (saved ? 0.24 : 0.26)), gap = 14, y = innerHeight * 0.66, x0 = innerWidth / 2 - (ids.length * w + (ids.length - 1) * gap) / 2 + w / 2;
    return ids.map((id, i) => ({ id, x: x0 + i * (w + gap), y, w, h: 42, s: S[id] })); };
  /* lista de partidas: filas de 52 px; en el PC la primera fila es «Nueva partida» */
  const rows = () => { const list = Partidas.all(), pc = !Hud.touch, items = stage === 5 ? [{ nueva: true }].concat(list.filter(p => p.mode === 'linea')) : (pc ? [{ nueva: true }] : []).concat(list);
    const w = Math.min(560, innerWidth * 0.74), h = 50, gap = 8, y0 = innerHeight * 0.2, vis = Math.max(1, Math.floor((innerHeight * 0.62) / (h + gap)));
    lscroll = clamp(lscroll, 0, Math.max(0, items.length - vis));
    return { items, vis, all: items.slice(lscroll, lscroll + vis).map((it, i) => ({ it, i: lscroll + i, x: innerWidth / 2 - w / 2, y: y0 + i * (h + gap), w, h })), more: items.length > vis }; };
  const listBtns = () => { const y = innerHeight * 0.9, R = rows(); const b = [stage === 5 ? { id: 'sala', x: innerWidth / 2, y, w: 180, h: 36, s: 'Volver a la sala' } : { id: 'volver', x: innerWidth / 2, y, w: 150, h: 36, s: 'Volver' }];
    if (R.more) { b.push({ id: 'arriba', x: innerWidth / 2 - 130, y, w: 60, h: 36, s: '▲' }); b.push({ id: 'abajo', x: innerWidth / 2 + 130, y, w: 60, h: 36, s: '▼' }); } return b; };
  // la mochila: se abre en cualquier momento (botón junto a la pausa en el celular, B / N en el teclado); sin conexión pausa el juego
  const bagBtn = () => { const b = pauseBtn(), V = Render.V, half = Math.min(150, V.LW * 0.3) / 2 * V.s / V.dpr; return { x: innerWidth / 2 - half - 24, y: b.y, r: b.r }; };
  function canBag() { const G = Game.G; return !stage && !G.asc && !G.boonOffer && !(G.trans && G.trans.ph) && !Equipo.isOpen(); }
  function openBag(li) { const G = Game.G, s = li == null ? [0, 1].find(i => G.ctrl[i] === 'human' && (!G.net || typeof NetPlay === 'undefined' || NetPlay.local(i) >= 0)) : Hud.seatOf(li);
    if (s == null || s < 0 || G.ctrl[s] !== 'human' || !canBag()) return false; Equipo.open(s); return true; }
  const pauseBtn = () => { const V = Render.V, half = Math.min(150, V.LW * 0.3) / 2 * V.s / V.dpr; return { x: innerWidth / 2 + half + 24, y: 16 + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0), r: 13 }; };
  const pausePills = () => { const w = Math.min(220, innerWidth * 0.3), y = innerHeight * 0.55; return [{ id: 'seguir', x: innerWidth / 2 - w * 0.56, y, w, h: 42, s: 'Seguir' }, { id: 'salir', x: innerWidth / 2 + w * 0.56, y, w, h: 42, s: online ? 'Volver a la sala' : 'Guardar y salir' }]; };
  const hubBtn = () => ({ x: 62, y: 24 + (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat')) || 0), w: 104, h: 30, s: '⌂ GameHub' });
  const inside = (e, p) => Math.abs(e.clientX - p.x) < p.w / 2 && Math.abs(e.clientY - p.y) < p.h / 2 + 6;
  const cards = () => { const n = 4, gap = 10, w = Math.min(170, (innerWidth - 40 - gap * 3) / n), h = Math.min(innerHeight * 0.62, w * 1.45), x0 = innerWidth / 2 - (w * n + gap * (n - 1)) / 2;
    return KINDS.map((k, i) => ({ k, x: x0 + i * (w + gap), y: innerHeight * 0.26, w, h })); };
  function onTap(e) {
    if (!stage && typeof Final !== 'undefined' && Final.active()) { e.stopImmediatePropagation(); Final.tap(); return; } // el final: tocar salta / vuelve
    if (!stage && Equipo.isOpen()) { e.stopImmediatePropagation(); Equipo.tap(e.clientX, e.clientY); return; }
    if (!stage && Game.G.boonOffer) { e.stopImmediatePropagation(); Dones.tap(e.clientX, e.clientY); return; }
    if (!stage) { const b = pauseBtn(), m2 = bagBtn(); if (Hud.touch && Math.hypot(e.clientX - b.x, e.clientY - b.y) < b.r + 8) { e.stopImmediatePropagation(); stage = 4; } else if (Hud.touch && Math.hypot(e.clientX - m2.x, e.clientY - m2.y) < m2.r + 8 && openBag()) e.stopImmediatePropagation(); return; }
    e.stopImmediatePropagation(); goFull(); Hud.setTouch(true);
    if (stage === 1 && embedded && !online && inside(e, hubBtn())) { Hub.exit(); return; }
    if (stage === 6) return;
    if (stage === 1) { for (const p of pills()) if (inside(e, p)) { if (p.id === 'partidas') { stage = 3; lscroll = 0; delId = null; } else { two = p.id === 'dos'; stage = 2; picker = 0; picks = []; } return; } return; }
    if (stage === 2) for (const c of cards()) if (e.clientX > c.x && e.clientX < c.x + c.w && e.clientY > c.y && e.clientY < c.y + c.h) { choose(c.k); return; }
    if (stage === 3 || stage === 5) {
      for (const b of listBtns()) if (inside(e, b)) { if (b.id === 'volver') stage = 1; else if (b.id === 'sala') Hub.exit(); else lscroll += b.id === 'abajo' ? 1 : -1; delId = null; return; }
      for (const r of rows().all) if (e.clientX > r.x && e.clientX < r.x + r.w && e.clientY > r.y && e.clientY < r.y + r.h) {
        if (stage === 5) { NetGame.choose(r.it.nueva ? null : r.it); return; }
        if (r.it.nueva) { two = false; stage = 2; picker = 0; picks = []; return; }
        if (e.clientX > r.x + r.w - r.h && stage === 3) { if (delId === r.it.id) { Partidas.borrar(r.it.id); delId = null; if (!Partidas.all().length) stage = 1; } else delId = r.it.id; return; }
        continuar(r.it); return; }
      delId = null; return; }
    if (stage === 4) for (const p of pausePills()) if (inside(e, p)) { if (p.id === 'seguir') stage = 0; else salir(); return; }
  }
  function onKey(e) {
    if (!stage && typeof Final !== 'undefined' && Final.active() && !e.repeat && ['KeyJ', 'Digit1', 'Numpad1', 'Enter', 'Space', 'Comma'].includes(e.code)) { e.stopImmediatePropagation(); e.preventDefault(); Final.tap(); return; }
    if (!stage && Equipo.isOpen()) { if (['KeyB', 'KeyN'].includes(e.code)) { Equipo.close(); e.stopImmediatePropagation(); e.preventDefault(); return; } if (Equipo.key(e)) { e.stopImmediatePropagation(); e.preventDefault(); } return; }
    if (!stage && Game.G.boonOffer) { if (Dones.key(e)) { e.stopImmediatePropagation(); e.preventDefault(); } return; }
    if (!stage) { if (e.code === 'Escape' || e.code === 'KeyP') { stage = 4; e.preventDefault(); e.stopImmediatePropagation(); } else if ((e.code === 'KeyB' && openBag(0)) || (e.code === 'KeyN' && openBag(1))) { e.preventDefault(); e.stopImmediatePropagation(); } return; }
    const k = e.key.toLowerCase(); e.stopImmediatePropagation();
    if (stage === 6) return;
    if (stage === 1 && embedded && !online && e.code === 'Escape') { Hub.exit(); return; }
    if (stage === 1) { Hud.setTouch(false); if (Partidas.all().length) { stage = 3; lsel = 0; lscroll = 0; delId = null; } else { two = false; stage = 2; picker = 0; picks = []; } return; }
    e.preventDefault();
    if (stage === 2) {
      if (k === 'a' || e.code === 'ArrowLeft') sel = (sel + 3) % 4; else if (k === 'd' || e.code === 'ArrowRight') sel = (sel + 1) % 4;
      else if (k === 'j' || k === 'enter' || k === ' ') choose(KINDS[sel]); else if (e.code === 'Escape') stage = 1; return; }
    if (stage === 3 || stage === 5) { const R = rows(), n = R.items.length;
      if (stage === 5 && (k === 'j' || k === 'enter' || k === ' ')) { const it = R.items[lsel]; NetGame.choose(it && !it.nueva ? it : null); return; }
      if (stage === 5 && e.code === 'Escape') { Hub.exit(); return; }
      if (k === 'w' || e.code === 'ArrowUp') { lsel = (lsel + n - 1) % n; delId = null; } else if (k === 's' || e.code === 'ArrowDown') { lsel = (lsel + 1) % n; delId = null; }
      else if (k === 'j' || k === 'enter' || k === ' ') { const it = R.items[lsel]; if (it.nueva) { two = false; stage = 2; picker = 0; picks = []; } else continuar(it); }
      else if ((e.code === 'Delete' || e.code === 'Backspace') && stage === 3) { const it = R.items[lsel]; if (it && !it.nueva) { if (delId === it.id) { Partidas.borrar(it.id); delId = null; lsel = Math.max(0, lsel - 1); } else delId = it.id; } }
      else if (e.code === 'Escape') stage = 1;
      if (lsel < lscroll) lscroll = lsel; else if (lsel >= lscroll + R.vis) lscroll = lsel - R.vis + 1; return; }
    if (stage === 4) { if (e.code === 'Escape' || k === 'j' || k === 'enter') stage = 0; else if (k === 'q' || e.code === 'Delete') salir(); }
  }
  function choose(kind) {
    picks[picker] = kind;
    if (two && picker === 0) { picker = 1; sel = KINDS.indexOf(Game.PARTNER[kind]); return; }
    if (!two) picks[1] = Game.PARTNER[kind];
    begin(picks[0], picks[1]);
  }
  function begin(k0, k1) {
    stage = 0; fade = 0.5; Store.set('oficios', [k0, k1]);
    Hud.local = 0; Hud.split = two;
    Game.setControl('human', two ? 'human' : 'ai');
    Partidas.nueva([k0, k1], two ? 'dos' : 'solo');
    Game.startRun([k0, k1]);
  }
  function continuar(p) {
    two = p.mode === 'dos'; stage = 0; fade = 0.5; Hud.local = 0; Hud.split = two;
    Game.setControl('human', two ? 'human' : 'ai');
    Partidas.abrir(p); Game.startRun(p.kinds, p);
  }
  function salir() {
    Partidas.write(); if (online) { Hub.exit(); return; } stage = Partidas.all().length ? 3 : 1; lscroll = 0; lsel = 0; delId = null; fade = 0.4;
    Game.start(Room.build(), Game.G.kinds); Game.setControl('ai', 'ai');
  }
  /* ---------- en línea (lo arma NetGame con la cfg del anfitrión) ---------- */
  function netBegin(cfg, opts) {
    online = cfg; two = false; fade = 0.5; Hud.net = true; Hud.names = Array.isArray(cfg.names) ? cfg.names : null;
    const mine = NetPlay.mine; Hud.seatOf = i => (i < mine.length ? mine[i] : -1); Hud.local = mine.length ? mine[0] : 0; Hud.split = mine.length > 1;
    if (opts && opts.wait) { stage = NetPlay.isHost ? 5 : 6; lsel = 0; lscroll = 0; return; }
    stage = 0; Game.setControl('human', 'human');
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
    Render.quiet = (stage !== 0 && !(online && stage === 4)) || Equipo.isOpen(); Hud.update(); if ((stage !== 4 || online) && !(window.__babel && window.__babel.hold) && !(Equipo.isOpen() && !online)) { try { Game.update(real); Dones.tick(real); Equipo.tick(real); Partidas.tick(); } catch (e) { if (errN++ < 3) console.error(e); } } Render.draw(real); // (si la lógica falla, la imagen igual se dibuja: nunca se queda pegada)
    const ctx = cv.getContext('2d');
    if (stage === 4) { Hud.draw(ctx); drawMenu(ctx); } else if (stage) drawMenu(ctx); else { if (!Game.G.asc && !Game.G.fin) Hud.draw(ctx); Equipo.drawCard(ctx); Dones.draw(ctx); Torre.drawMap(ctx); Torre.drawTrans(ctx); if (typeof Final !== 'undefined') Final.drawTop(ctx, Render.V); Equipo.draw(ctx); if (Hud.touch && !Game.G.fin) { drawPauseBtn(ctx); if (!Equipo.isOpen()) drawBagBtn(ctx); } if (fade > 0) { fade -= real; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(6,4,12,${fade * 1.4})`; ctx.fillRect(0, 0, cv.width, cv.height); } }
  }
  function rrect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function drawMenu(ctx) {
    const V = Render.V, W = V.Wd, H = V.Hd, d = V.dpr, T = Game.G.time;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false;
    const vg = ctx.createLinearGradient(0, 0, 0, H); vg.addColorStop(0, 'rgba(6,4,12,0.82)'); vg.addColorStop(0.5, 'rgba(6,4,12,0.5)'); vg.addColorStop(1, 'rgba(6,4,12,0.88)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); ctx.textAlign = 'center';
    if (stage === 1) {
      const fs = Math.min(H * 0.17, W * 0.1), ty = H * 0.3;
      ctx.font = `800 ${fs}px Cinzel, serif`; ctx.letterSpacing = `${fs * 0.08}px`;
      const gr = ctx.createLinearGradient(0, ty - fs, 0, ty); gr.addColorStop(0, '#fff6d6'); gr.addColorStop(0.5, '#ffd27a'); gr.addColorStop(1, '#b8741e');
      ctx.shadowColor = 'rgba(255,170,60,0.55)'; ctx.shadowBlur = fs * 0.35; ctx.fillStyle = gr; ctx.fillText('BABEL', W / 2, ty); ctx.shadowBlur = 0; ctx.letterSpacing = '0px';
      ctx.font = `800 ${Math.max(12 * d, fs * 0.16)}px Nunito, sans-serif`; ctx.fillStyle = '#e9dcc0'; ctx.fillText('Suban juntos la torre', W / 2, ty + fs * 0.4);
      if (embedded && !online) pill(ctx, hubBtn(), d, false);
      if (Hud.touch || matchMedia('(pointer: coarse)').matches) for (const p of pills()) { const x = p.x * d, y = p.y * d, w = p.w * d, h = p.h * d;
        ctx.fillStyle = p.id === pills()[0].id ? 'rgba(120,70,20,0.9)' : 'rgba(20,14,30,0.88)'; ctx.strokeStyle = '#e8b54d'; ctx.lineWidth = 2 * d; rrect(ctx, x - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.stroke();
        ctx.font = `800 ${14 * d}px Nunito, sans-serif`; ctx.fillStyle = '#ffe9a8'; ctx.textBaseline = 'middle'; ctx.fillText(p.s, x, y + d); ctx.textBaseline = 'alphabetic'; }
      else { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(T * 3); ctx.font = `800 ${15 * d}px Nunito, sans-serif`; ctx.fillStyle = '#ffe9a8'; ctx.fillText('Presiona una tecla', W / 2, H * 0.68); ctx.globalAlpha = 1; }
    } else if (stage === 3 || stage === 5) drawList(ctx, d, W, H);
    else if (stage === 6) {
      ctx.font = `800 ${Math.min(H * 0.12, W * 0.08)}px Cinzel, serif`; ctx.fillStyle = '#ffd27a'; ctx.fillText('BABEL', W / 2, H * 0.4);
      ctx.globalAlpha = 0.6 + 0.4 * Math.sin(T * 3); ctx.font = `800 ${13 * d}px Nunito, sans-serif`; ctx.fillStyle = '#ffe9a8'; ctx.fillText('El anfitrión está eligiendo la partida…', W / 2, H * 0.52); ctx.globalAlpha = 1;
    }
    else if (stage === 4) {
      ctx.fillStyle = 'rgba(6,4,12,0.45)'; ctx.fillRect(0, 0, W, H);
      ctx.font = `800 ${Math.min(H * 0.1, 40 * d)}px Cinzel, serif`; ctx.fillStyle = '#ffd27a'; ctx.fillText('Pausa', W / 2, H * 0.36);
      ctx.font = `800 ${11 * d}px Nunito, sans-serif`; ctx.fillStyle = '#c9b48a'; ctx.fillText(online ? 'En línea el juego sigue: tu compañero no se detiene' : 'La partida se guarda sola en cada sala', W / 2, H * 0.43);
      for (const p of pausePills()) pill(ctx, p, d, p.id === 'seguir');
      if (!Hud.touch) { ctx.font = `800 ${10 * d}px Nunito, sans-serif`; ctx.fillStyle = '#c9b48a'; ctx.fillText(online ? 'Esc: seguir · Q: volver a la sala' : 'Esc: seguir · Q: guardar y salir', W / 2, H * 0.68); }
    } else {
      const col = Game.PCOL[picker];
      ctx.font = `800 ${Math.min(H * 0.07, 30 * d)}px Cinzel, serif`; ctx.fillStyle = col.hex;
      ctx.fillText(two ? `${picker ? 'J2' : 'J1'}: elige tu oficio` : 'Elige tu oficio', W / 2, H * 0.17);
      if (!two) { ctx.font = `800 ${11 * d}px Nunito, sans-serif`; ctx.fillStyle = '#c9b48a'; ctx.fillText('Tu compañero de la máquina toma el que mejor combina', W / 2, H * 0.22); }
      cards().forEach((c, i) => {
        const x = c.x * d, y = c.y * d, w = c.w * d, h = c.h * d, on = (!Hud.touch && i === sel) || picks[0] === c.k && picker === 1;
        ctx.fillStyle = 'rgba(16,12,26,0.9)'; ctx.strokeStyle = on ? col.hex : picks[0] === c.k ? Game.PCOL[0].hex : 'rgba(232,181,77,0.6)'; ctx.lineWidth = (on ? 3 : 1.5) * d; rrect(ctx, x, y, w, h, 12 * d); ctx.fill(); ctx.stroke();
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.4; const gw = w * 0.6; ctx.drawImage(FX.glow(col.hex), x + w / 2 - gw, y + h * 0.42 - gw, gw * 2, gw * 2); ctx.restore();
        const st = Hero.get(c.k, picker, {}), fr = st.idle[Math.floor(T * 6) % 6].r, sc = Math.max(1, Math.floor(h * 0.62 / 70));
        ctx.drawImage(fr, Math.round(x + w / 2 - Hero.OX * sc), Math.round(y + h * 0.66 - Hero.OY * sc), fr.width * sc, fr.height * sc);
        ctx.font = `800 ${Math.min(16 * d, w * 0.13)}px Cinzel, serif`; ctx.fillStyle = '#f6e2b0'; ctx.fillText(Game.NAMES[c.k].toUpperCase(), x + w / 2, y + h * 0.8);
        ctx.font = `800 ${Math.min(10.5 * d, w * 0.075)}px Nunito, sans-serif`; ctx.fillStyle = '#cdbf9e'; wrap(ctx, ROLE[c.k], x + w / 2, y + h * 0.88, w * 0.86, 12 * d);
      });
    }
    ctx.globalAlpha = 0.5; ctx.font = `800 ${9 * d}px Nunito, sans-serif`; ctx.fillStyle = '#c9b48a'; ctx.fillText('En construcción · versión ' + GAME_META.version, W / 2, H * 0.975); ctx.globalAlpha = 1;
  }
  function pill(ctx, p, d, main) { const x = p.x * d, y = p.y * d, w = p.w * d, h = p.h * d;
    ctx.fillStyle = main ? 'rgba(120,70,20,0.9)' : 'rgba(20,14,30,0.88)'; ctx.strokeStyle = '#e8b54d'; ctx.lineWidth = 2 * d; rrect(ctx, x - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.stroke();
    ctx.font = `800 ${14 * d}px Nunito, sans-serif`; ctx.fillStyle = '#ffe9a8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(p.s, x, y + d); ctx.textBaseline = 'alphabetic'; }
  const MODE = { solo: 'Con la máquina', dos: 'Dos en este celular', linea: 'En línea' };
  function drawList(ctx, d, W, H) {
    ctx.font = `800 ${Math.min(H * 0.07, 30 * d)}px Cinzel, serif`; ctx.fillStyle = '#ffd27a'; ctx.fillText(stage === 5 ? 'Partidas en línea' : 'Partidas', W / 2, H * 0.13);
    const R = rows();
    for (const r of R.all) { const x = r.x * d, y = r.y * d, w = r.w * d, h = r.h * d, on = !Hud.touch && r.i === lsel, it = r.it;
      ctx.fillStyle = on ? 'rgba(46,30,14,0.95)' : 'rgba(16,12,26,0.9)'; ctx.strokeStyle = on ? '#ffd27a' : 'rgba(232,181,77,0.5)'; ctx.lineWidth = (on ? 2.5 : 1.2) * d; rrect(ctx, x, y, w, h, 10 * d); ctx.fill(); ctx.stroke();
      ctx.textAlign = 'left';
      if (it.nueva) { ctx.font = `800 ${15 * d}px Nunito, sans-serif`; ctx.fillStyle = '#ffe9a8'; ctx.fillText(stage === 5 ? '+   Partida nueva (con los oficios que eligieron)' : '+   Nueva partida', x + 18 * d, y + h / 2 + 5 * d); ctx.textAlign = 'center'; continue; }
      const sc = Math.max(1, Math.floor((h - 10 * d) / 34)), ps = 34 * sc;
      it.kinds.forEach((k, i) => { const spr = Hero.get(k, i, (it.gear || [])[i] || {}); ctx.drawImage(Hud.portraitOf({ kind: k, id: i, spr }), Math.round(x + 6 * d + i * (ps + 4 * d)), Math.round(y + (h - ps) / 2), ps, ps); });
      const tx = x + 14 * d + ps * 2 + 4 * d;
      ctx.font = `800 ${Math.min(15 * d, h * 0.32)}px Cinzel, serif`; ctx.fillStyle = '#f6e2b0'; ctx.fillText(Partidas.lugar(it), tx, y + h * 0.45);
      ctx.font = `800 ${10.5 * d}px Nunito, sans-serif`; ctx.fillStyle = '#c9b48a';
      const md = it.mode === 'linea' && it.nombres ? 'En línea: ' + it.nombres.join(' y ') : MODE[it.mode] || '';
      ctx.fillText(`${md} · ${Game.NAMES[it.kinds[0]]} y ${Game.NAMES[it.kinds[1]]} · ${Partidas.hace(it.t)}`, tx, y + h * 0.78);
      ctx.textAlign = 'right'; ctx.fillStyle = '#e8d39a'; ctx.fillText(`Oro ${it.oro || 0} · Partes ${it.partes || 0}`, x + w - h - 8 * d, y + h * 0.45);
      const dx = x + w - h, del = delId === it.id; if (stage === 5) continue; ctx.fillStyle = del ? 'rgba(170,30,40,0.95)' : 'rgba(60,20,24,0.6)'; rrect(ctx, dx + 6 * d, y + 6 * d, h - 12 * d, h - 12 * d, 8 * d); ctx.fill();
      ctx.textAlign = 'center'; ctx.fillStyle = '#ffd0d0'; ctx.font = `800 ${(del ? 9 : 14) * d}px Nunito, sans-serif`; ctx.fillText(del ? '¿Borrar?' : '✕', dx + h / 2, y + h / 2 + (del ? 3 : 5) * d); }
    for (const b of listBtns()) pill(ctx, b, d, false);
    if (!Hud.touch) { ctx.font = `800 ${10 * d}px Nunito, sans-serif`; ctx.fillStyle = '#c9b48a'; ctx.textAlign = 'center'; ctx.fillText(stage === 5 ? 'W/S elegir · Enter seguir · Esc volver a la sala' : 'W/S elegir · Enter seguir · Supr dos veces borra · Esc volver', W / 2, H * 0.83); }
    if (stage === 5 && rows().items.length < 2) { ctx.font = `800 ${11 * d}px Nunito, sans-serif`; ctx.fillStyle = '#c9b48a'; ctx.textAlign = 'center'; ctx.fillText('En este aparato no hay partidas en línea guardadas todavía.', W / 2, H * 0.5); }
    ctx.textAlign = 'center';
  }
  function drawBagBtn(ctx) { const b = bagBtn(), d = Render.V.dpr, x = b.x * d, y = b.y * d, r = b.r * d;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 0.8; ctx.fillStyle = 'rgba(16,12,26,0.85)'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.strokeStyle = '#c9a45a'; ctx.lineWidth = 1.5 * d; ctx.stroke();
    // una mochila de cuero con hebilla de oro
    ctx.fillStyle = '#8a5a32'; ctx.fillRect(x - 5 * d, y - 3 * d, 10 * d, 8 * d); ctx.fillStyle = '#b07a44'; ctx.fillRect(x - 5 * d, y - 4 * d, 10 * d, 3 * d); ctx.strokeStyle = '#6a4024'; ctx.lineWidth = 1.4 * d; ctx.beginPath(); ctx.arc(x, y - 4 * d, 3 * d, PI, TAU); ctx.stroke();
    ctx.fillStyle = '#ffd45a'; ctx.fillRect(x - 1 * d, y - 1 * d, 2 * d, 2 * d); ctx.globalAlpha = 1; }
  function drawPauseBtn(ctx) { const b = pauseBtn(), d = Render.V.dpr, x = b.x * d, y = b.y * d, r = b.r * d;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 0.75; ctx.fillStyle = 'rgba(16,12,26,0.85)'; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.strokeStyle = '#c9a45a'; ctx.lineWidth = 1.5 * d; ctx.stroke();
    ctx.fillStyle = '#ffe9a8'; ctx.fillRect(x - 4 * d, y - 5 * d, 3 * d, 10 * d); ctx.fillRect(x + 1 * d, y - 5 * d, 3 * d, 10 * d); ctx.globalAlpha = 1; }
  function wrap(ctx, s, x, y, mw, lh) { const words = s.split(' '); let line = '', yy = y; for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > mw && line) { ctx.fillText(line, x, yy); line = w; yy += lh; } else line = t; } if (line) ctx.fillText(line, x, yy); }
  addEventListener('resize', resize);
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(boot);
  return { netBegin, get online() { return online; }, skip(k0 = 'guard', k1, isTwo = false) { two = isTwo; picks = [k0, k1 || Game.PARTNER[k0]]; begin(picks[0], picks[1]); }, continuar, salir, set stage(v) { stage = v; }, get stage() { return stage; }, get ready() { return ready; } };
})();
window.__babel = { Game, Render, Hud, FX, Poderes, Main, Hero, Dones, Boss, Subida, Final: typeof Final !== 'undefined' ? Final : null, Partidas, Torre, Suerte, Util, Equipo, Oficios, Habitantes: typeof Habitantes !== 'undefined' ? Habitantes : null, Mascotas: typeof Mascotas !== 'undefined' ? Mascotas : null, Viva: typeof Viva !== 'undefined' ? Viva : null, NetGame: typeof NetGame !== 'undefined' ? NetGame : null, touch: v => Hud.setTouch(v) };
