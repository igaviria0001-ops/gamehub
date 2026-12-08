/* =========================================================================
   ARRANQUE — hornea todo, arma la sala, corre el ciclo y muestra la portada
   encima de la partida de demostración. En el celular se elige el héroe
   tocando su lado; el otro lo maneja la máquina (hasta que llegue el juego
   en línea). En el PC, J1 empieza con cualquier tecla y J2 entra con las
   flechas cuando quiera.
   ========================================================================= */
const Main = (() => {
  const cv = document.getElementById('game');
  let intro = 1, introT = 0, last = performance.now(), ready = false;
  function boot() {
    Hero.init(); Beast.init();
    const room = Room.build();
    Render.init(cv); resize();
    Game.start(room); Game.setControl('ai', 'ai'); Hud.bind(cv);
    cv.addEventListener('pointerdown', e => {
      if (intro !== 1) return; e.stopImmediatePropagation();
      const pr = pill(); if (Math.abs(e.clientX - pr.x) < pr.w / 2 && Math.abs(e.clientY - pr.y) < pr.h / 2 + 6) { begin(0, true, true); goFull(); return; }
      const pick = e.clientX < innerWidth / 2 ? 0 : 1; begin(pick, true, false); goFull();
    }, true);
    addEventListener('keydown', e => { if (intro !== 1) return; begin(e.code.startsWith('Arrow') || /^Numpad/.test(e.code) ? 1 : 0, false, false); }, true);
    ready = true; requestAnimationFrame(frame);
  }
  const pill = () => ({ x: innerWidth / 2, y: innerHeight * 0.66, w: Math.min(250, innerWidth * 0.28), h: 38 });
  function begin(who, touch, two) {
    intro = 2; introT = 0; Hud.local = who; Hud.split = !!two; Store.set('heroe', who);
    if (touch) Hud.setTouch(true);
    if (two) Game.setControl('human', 'human'); else Game.setControl(who === 0 ? 'human' : 'ai', who === 1 ? 'human' : 'ai');
    Game.G.heroes.forEach(h => { h.goTo = null; });
  }
  function goFull() { try { const el = document.documentElement; if (matchMedia('(pointer: coarse)').matches && el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {}); } catch (_) {} }
  function resize() { Render.resize(innerWidth, innerHeight); Hud.relayout(); }
  function frame(now) {
    const real = Math.min(0.05, (now - last) / 1000); last = now;
    Hud.update(); Game.update(real); Render.draw(real);
    const ctx = cv.getContext('2d');
    if (intro) drawIntro(ctx, real); else if (!Game.G.asc) Hud.draw(ctx);
    requestAnimationFrame(frame);
  }
  function drawIntro(ctx, real) {
    const V = Render.V, W = V.Wd, H = V.Hd, touch = Hud.touch; introT += real;
    let a = 1; if (intro === 2) { a = Math.max(0, 1 - introT / 0.5); if (a <= 0) { intro = 0; return; } }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false;
    const vg = ctx.createLinearGradient(0, 0, 0, H); vg.addColorStop(0, `rgba(6,4,12,${0.8 * a})`); vg.addColorStop(0.5, `rgba(6,4,12,${0.45 * a})`); vg.addColorStop(1, `rgba(6,4,12,${0.85 * a})`);
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    const fs = Math.min(H * 0.17, W * 0.1); ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center';
    ctx.font = `800 ${fs}px Cinzel, serif`; ctx.letterSpacing = `${fs * 0.08}px`;
    const ty = H * 0.25, gr = ctx.createLinearGradient(0, ty - fs, 0, ty); gr.addColorStop(0, '#fff6d6'); gr.addColorStop(0.5, '#ffd27a'); gr.addColorStop(1, '#b8741e');
    ctx.shadowColor = 'rgba(255,170,60,0.55)'; ctx.shadowBlur = fs * 0.35; ctx.fillStyle = gr; ctx.fillText('BABEL', W / 2, ty); ctx.shadowBlur = 0; ctx.letterSpacing = '0px';
    ctx.font = `800 ${Math.max(12 * V.dpr, fs * 0.16)}px Nunito, sans-serif`; ctx.fillStyle = '#e9dcc0'; ctx.fillText('Suban juntos la torre', W / 2, ty + fs * 0.4);
    // los dos héroes para elegir
    const sc = Math.max(2, Math.round(H / 150)), cy = H * 0.8;
    for (const i of [0, 1]) {
      const x = W * (i ? 0.72 : 0.28), fr = Hero.sets[i ? 'arch' : 'guard'].idle[Math.floor(Game.G.time * 6) % 6], col = Game.PCOL[i];
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * 0.5; const gw = H * 0.32; ctx.drawImage(FX.glow(col.hex), x - gw, cy - gw * 1.3, gw * 2, gw * 1.8); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a;
      ctx.save(); ctx.translate(Math.round(x), Math.round(cy)); if (i) ctx.scale(-1, 1); ctx.drawImage(fr.r, -Hero.OX * sc, -Hero.OY * sc, fr.r.width * sc, fr.r.height * sc); ctx.restore();
      ctx.font = `800 ${Math.max(14 * V.dpr, fs * 0.2)}px Cinzel, serif`; ctx.fillStyle = col.hex; ctx.fillText(col.name.toUpperCase(), x, cy + fs * 0.32);
      ctx.font = `800 ${Math.max(10 * V.dpr, fs * 0.12)}px Nunito, sans-serif`; ctx.fillStyle = '#d9ccae'; ctx.fillText(i ? 'Arco, tormenta y distancia' : 'Lanza, escudo y aguante', x, cy + fs * 0.52);
    }
    const p = 0.6 + 0.4 * Math.sin(Game.G.time * 3);
    ctx.globalAlpha = a * p; ctx.font = `800 ${Math.max(13 * V.dpr, fs * 0.17)}px Nunito, sans-serif`; ctx.fillStyle = '#ffe9a8';
    ctx.fillText(touch ? 'Toca tu héroe' : 'J1: cualquier tecla · J2: las flechas', W / 2, H * 0.52);
    if (touch) { const pr = pill(), d = V.dpr, x = pr.x * d, y = pr.y * d, w = pr.w * d, h = pr.h * d; ctx.globalAlpha = a;
      ctx.fillStyle = 'rgba(20,14,30,0.85)'; ctx.strokeStyle = '#e8b54d'; ctx.lineWidth = 2 * d; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.stroke();
      ctx.font = `800 ${13 * d}px Nunito, sans-serif`; ctx.fillStyle = '#ffe9a8'; ctx.textBaseline = 'middle'; ctx.fillText('Dos en este celular', x, y + d); ctx.textBaseline = 'alphabetic'; }
    ctx.globalAlpha = a * 0.55; ctx.font = `800 ${Math.max(9 * V.dpr, fs * 0.1)}px Nunito, sans-serif`; ctx.fillStyle = '#c9b48a';
    ctx.fillText('Fase 2 · combate ágil · versión ' + GAME_META.version, W / 2, H * 0.97);
    ctx.restore();
  }
  addEventListener('resize', resize);
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(boot);
  return { skip(who = 0, two = false) { begin(who, Hud.touch, two); intro = 0; }, get ready() { return ready; } };
})();
window.__babel = { Game, Render, Hud, FX, Main, touch: v => Hud.setTouch(v) };
