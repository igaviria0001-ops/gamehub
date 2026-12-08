/* =========================================================================
   ARRANQUE — hornea todo, arma la sala, corre el ciclo y muestra la portada
   encima de la partida de demostración.
   ========================================================================= */
const Main = (() => {
  const cv = document.getElementById('game');
  let intro = 1, introT = 0, last = performance.now(), ready = false;
  function boot() {
    Hero.init(); Beast.init();
    const room = Room.build();
    Render.init(cv); resize();
    Game.start(room); Hud.bind(cv);
    cv.addEventListener('pointerdown', () => { if (intro === 1) { intro = 2; introT = 0; goFull(); } }, true);
    addEventListener('keydown', () => { if (intro === 1) { intro = 2; introT = 0; } }, true);
    ready = true; requestAnimationFrame(frame);
  }
  function goFull() { try { const el = document.documentElement; if (matchMedia('(pointer: coarse)').matches && el.requestFullscreen && !document.fullscreenElement) el.requestFullscreen().then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => {})).catch(() => {}); } catch (_) {} }
  function resize() { Render.resize(innerWidth, innerHeight); Hud.relayout(); }
  function frame(now) {
    const real = Math.min(0.05, (now - last) / 1000); last = now;
    Game.update(real); Render.draw(real);
    const ctx = cv.getContext('2d');
    if (intro) drawIntro(ctx, real); else if (!Game.G.asc) Hud.draw(ctx);
    requestAnimationFrame(frame);
  }
  function drawIntro(ctx, real) {
    const V = Render.V, W = V.Wd, H = V.Hd; introT += real;
    let a = 1; if (intro === 2) { a = Math.max(0, 1 - introT / 0.6); if (a <= 0) { intro = 0; return; } }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over';
    const vg = ctx.createLinearGradient(0, 0, 0, H); vg.addColorStop(0, `rgba(6,4,12,${0.75 * a})`); vg.addColorStop(0.55, `rgba(6,4,12,${0.35 * a})`); vg.addColorStop(1, `rgba(6,4,12,${0.8 * a})`);
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    const fs = Math.min(H * 0.2, W * 0.12); ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center';
    ctx.font = `800 ${fs}px Cinzel, serif`; ctx.letterSpacing = `${fs * 0.08}px`;
    const gr = ctx.createLinearGradient(0, H * 0.34 - fs, 0, H * 0.34); gr.addColorStop(0, '#fff6d6'); gr.addColorStop(0.5, '#ffd27a'); gr.addColorStop(1, '#b8741e');
    ctx.shadowColor = 'rgba(255,170,60,0.55)'; ctx.shadowBlur = fs * 0.35; ctx.fillStyle = gr; ctx.fillText('BABEL', W / 2, H * 0.36); ctx.shadowBlur = 0;
    ctx.letterSpacing = '0px'; ctx.font = `800 ${Math.max(12 * V.dpr, fs * 0.17)}px Nunito, sans-serif`; ctx.fillStyle = '#e9dcc0';
    ctx.fillText('Suban juntos la torre', W / 2, H * 0.36 + fs * 0.42);
    const p = 0.6 + 0.4 * Math.sin(Game.G.time * 3);
    ctx.globalAlpha = a * p; ctx.font = `800 ${Math.max(13 * V.dpr, fs * 0.19)}px Nunito, sans-serif`; ctx.fillStyle = '#ffe9a8';
    ctx.fillText(matchMedia('(pointer: coarse)').matches ? 'Toca para jugar' : 'Haz clic o presiona una tecla', W / 2, H * 0.8);
    ctx.globalAlpha = a * 0.6; ctx.font = `800 ${Math.max(10 * V.dpr, fs * 0.11)}px Nunito, sans-serif`; ctx.fillStyle = '#c9b48a';
    ctx.fillText('Fase 1 · motor visual · versión ' + GAME_META.version, W / 2, H * 0.92);
    ctx.restore();
  }
  addEventListener('resize', resize);
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(boot);
  return { skip() { intro = 0; }, get ready() { return ready; } };
})();
window.__babel = { Game, Render, Hud, FX, Main, touch: v => Hud.setTouch(v) };
