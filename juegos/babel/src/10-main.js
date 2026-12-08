/* =========================================================================
   ARRANQUE Y PORTADA — hornea todo, arma la sala, corre el ciclo.
   Portada encima de la partida de demostración:
     1 · título: «Jugar» (tú y un compañero de la máquina) o «Dos en este
         celular» (cada uno su mitad). En el PC, cualquier tecla.
     2 · elegir oficio: cuatro tarjetas. En «Dos», elige J1 y luego J2.
         En el PC: A/D o flechas para mover, J o Enter para elegir.
   ========================================================================= */
const Main = (() => {
  const cv = document.getElementById('game');
  const KINDS = ['guard', 'arch', 'alch', 'dancer'];
  const ROLE = { guard: 'Lanza y escudo · aguanta adelante', arch: 'Arco · desde lejos', alch: 'Frascos y caldero · controla el suelo', dancer: 'Dos espadas · veloz' };
  let stage = 1, fade = 0, last = performance.now(), ready = false, two = false, picker = 0, picks = [], sel = 0;
  function boot() {
    Hero.get('guard', 0, {}); Beast.init();
    const room = Room.build();
    Render.init(cv); resize();
    Game.start(room, ['guard', 'arch']); Game.setControl('ai', 'ai'); Hud.bind(cv);
    cv.addEventListener('pointerdown', onTap, true);
    addEventListener('keydown', onKey, true);
    ready = true; requestAnimationFrame(frame);
  }
  /* ---------- zonas tocables (en px css) ---------- */
  const pills = () => { const w = Math.min(230, innerWidth * 0.26), y = innerHeight * 0.66; return [{ id: 'solo', x: innerWidth / 2 - w * 0.58, y, w, h: 42, s: 'Jugar' }, { id: 'dos', x: innerWidth / 2 + w * 0.58, y, w, h: 42, s: 'Dos en este celular' }]; };
  const cards = () => { const n = 4, gap = 10, w = Math.min(170, (innerWidth - 40 - gap * 3) / n), h = Math.min(innerHeight * 0.62, w * 1.45), x0 = innerWidth / 2 - (w * n + gap * (n - 1)) / 2;
    return KINDS.map((k, i) => ({ k, x: x0 + i * (w + gap), y: innerHeight * 0.26, w, h })); };
  function onTap(e) {
    if (!stage && Game.G.boonOffer) { e.stopImmediatePropagation(); Dones.tap(e.clientX, e.clientY); return; }
    if (!stage) return; e.stopImmediatePropagation(); goFull(); Hud.setTouch(true);
    if (stage === 1) { for (const p of pills()) if (Math.abs(e.clientX - p.x) < p.w / 2 && Math.abs(e.clientY - p.y) < p.h / 2 + 8) { two = p.id === 'dos'; stage = 2; picker = 0; picks = []; return; } return; }
    if (stage === 2) for (const c of cards()) if (e.clientX > c.x && e.clientX < c.x + c.w && e.clientY > c.y && e.clientY < c.y + c.h) { choose(c.k); return; }
  }
  function onKey(e) {
    if (!stage && Game.G.boonOffer) { if (Dones.key(e)) { e.stopImmediatePropagation(); e.preventDefault(); } return; }
    if (!stage) return;
    if (stage === 1) { two = false; stage = 2; picker = 0; picks = []; Hud.setTouch(false); e.stopImmediatePropagation(); return; }
    const k = e.key.toLowerCase();
    if (k === 'a' || e.code === 'ArrowLeft') sel = (sel + 3) % 4; else if (k === 'd' || e.code === 'ArrowRight') sel = (sel + 1) % 4;
    else if (k === 'j' || k === 'enter' || k === ' ') choose(KINDS[sel]);
    e.stopImmediatePropagation(); e.preventDefault();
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
    Game.startRun([k0, k1]);
  }
  function goFull() { try { const el = document.documentElement; if (matchMedia('(pointer: coarse)').matches && el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {}); } catch (_) {} }
  function resize() { Render.resize(innerWidth, innerHeight); Hud.relayout(); }
  function frame(now) {
    const real = Math.min(0.05, (now - last) / 1000); last = now;
    Hud.update(); Game.update(real); Dones.tick(real); Render.draw(real);
    const ctx = cv.getContext('2d');
    if (stage) drawMenu(ctx); else { if (!Game.G.asc) Hud.draw(ctx); Dones.draw(ctx); if (Game.G.trans) { const t = Game.G.trans.t, a = t < 0.4 ? t / 0.4 : Math.max(0, 1 - (t - 0.4) / 0.4); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(6,4,12,${a})`; ctx.fillRect(0, 0, cv.width, cv.height); } if (fade > 0) { fade -= real; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = `rgba(6,4,12,${fade * 1.4})`; ctx.fillRect(0, 0, cv.width, cv.height); } }
    requestAnimationFrame(frame);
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
      if (Hud.touch || matchMedia('(pointer: coarse)').matches) for (const p of pills()) { const x = p.x * d, y = p.y * d, w = p.w * d, h = p.h * d;
        ctx.fillStyle = p.id === 'solo' ? 'rgba(120,70,20,0.9)' : 'rgba(20,14,30,0.88)'; ctx.strokeStyle = '#e8b54d'; ctx.lineWidth = 2 * d; rrect(ctx, x - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.stroke();
        ctx.font = `800 ${14 * d}px Nunito, sans-serif`; ctx.fillStyle = '#ffe9a8'; ctx.textBaseline = 'middle'; ctx.fillText(p.s, x, y + d); ctx.textBaseline = 'alphabetic'; }
      else { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(T * 3); ctx.font = `800 ${15 * d}px Nunito, sans-serif`; ctx.fillStyle = '#ffe9a8'; ctx.fillText('Presiona una tecla', W / 2, H * 0.68); ctx.globalAlpha = 1; }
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
    ctx.globalAlpha = 0.5; ctx.font = `800 ${9 * d}px Nunito, sans-serif`; ctx.fillStyle = '#c9b48a'; ctx.fillText('Fase 4 · la torre · versión ' + GAME_META.version, W / 2, H * 0.975); ctx.globalAlpha = 1;
  }
  function wrap(ctx, s, x, y, mw, lh) { const words = s.split(' '); let line = '', yy = y; for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > mw && line) { ctx.fillText(line, x, yy); line = w; yy += lh; } else line = t; } if (line) ctx.fillText(line, x, yy); }
  addEventListener('resize', resize);
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(boot);
  return { skip(k0 = 'guard', k1, isTwo = false) { two = isTwo; picks = [k0, k1 || Game.PARTNER[k0]]; begin(picks[0], picks[1]); }, get ready() { return ready; } };
})();
window.__babel = { Game, Render, Hud, FX, Main, Hero, Dones, touch: v => Hud.setTouch(v) };
