// Capturas de BABEL en celular (844×390 a 3x) y PC (1280×720)
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
const OUT = path.join(__dirname, 'shots'); fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [w, h, d, tag, touch] of [[844, 390, 3, 'cel', true], [1280, 720, 1, 'pc', false]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: d, hasTouch: touch, isMobile: touch });
    p.on('pageerror', e => errs.push(tag + ' ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(tag + ' consola ' + m.text()); });
    await p.goto('file://' + path.join(__dirname, 'index.html')); await p.waitForTimeout(1500);
    await p.screenshot({ path: path.join(OUT, tag + '-portada.png') });
    if (tag === 'cel') { await p.mouse.click(844 / 2 - 60, 390 * 0.66); await p.waitForTimeout(400); await p.screenshot({ path: path.join(OUT, 'cel-elegir.png') }); }
    await p.evaluate(t => { __babel.touch(t); __babel.Main.skip('guard'); __babel.Game.enterRoom(2); }, touch);
    await p.waitForTimeout(5000); await p.screenshot({ path: path.join(OUT, tag + '-juego.png') });
    await p.waitForTimeout(2600); await p.screenshot({ path: path.join(OUT, tag + '-juego2.png') });
    if (tag === 'cel') { await p.evaluate(() => { const G = __babel.Game.G; G.heroes[1].inv = 0; __babel.Game.hurtHero(G.heroes[1], 2, G.heroes[0]); G.banner = { s: 'OLEADA 2 DE 3', t: 0.5, life: 1.6 }; }); await p.waitForTimeout(400); await p.screenshot({ path: path.join(OUT, tag + '-caido.png') });
      await p.evaluate(() => __babel.Game.ascension()); await p.waitForTimeout(700); await p.screenshot({ path: path.join(OUT, tag + '-ascension.png') });
      await p.waitForTimeout(3000); await p.evaluate(() => { const h = __babel.Game.G.heroes[1]; h.sp = 0; __babel.Game.setControl('human', 'human'); __babel.Game.press('especial', 1); }); await p.waitForTimeout(700); await p.screenshot({ path: path.join(OUT, tag + '-lluvia.png') }); }
    if (tag === 'cel') { await p.reload(); await p.waitForTimeout(1300); await p.screenshot({ path: path.join(OUT, 'cel-portada.png') }); await p.evaluate(() => { __babel.touch(true); __babel.Main.skip('alch', 'dancer', true); __babel.Game.enterRoom(1); }); await p.waitForTimeout(3500); await p.screenshot({ path: path.join(OUT, 'cel-dos.png') }); }
    const fps = await p.evaluate(() => new Promise(r => { let n = 0; const t0 = performance.now(); (function f() { n++; if (performance.now() - t0 < 1000) requestAnimationFrame(f); else r(n); })(); }));
    console.log(tag, 'cuadros por segundo (sin tarjeta gráfica):', fps);
  }
  console.log(errs.join('\n') || 'sin errores'); await b.close();
})();
