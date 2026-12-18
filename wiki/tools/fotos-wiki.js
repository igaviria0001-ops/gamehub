// Fotos de la wiki para revisarla: node wiki/tools/fotos-wiki.js "#/ruta" [más rutas]  (servidor en :8765 sirviendo docs/)
const { chromium } = require('playwright');
(async () => {
  const rutas = process.argv.slice(2).length ? process.argv.slice(2) : ['#/'];
  const b = await chromium.launch();
  const tams = (process.env.TAM || 'pc,cel').split(',');
  for (const t of tams) {
    const [W, H, mob] = t === 'pc' ? [1360, 860, false] : t === 'cel' ? [390, 844, true] : [844, 390, true];
    const ctx = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, isMobile: mob, hasTouch: mob });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    for (const r of rutas) {
      await p.goto('http://localhost:8765/wiki/' + r); await p.waitForTimeout(900);
      if (process.env.BUSCA) { await p.click('#abrirBuscar'); await p.fill('#q', process.env.BUSCA); await p.waitForTimeout(400); }
      const name = `/tmp/wiki-${t}-${r.replace(/[^a-z0-9]+/gi, '_') || 'inicio'}${process.env.BUSCA ? '-busca' : ''}.jpg`;
      await p.screenshot({ path: name, type: 'jpeg', quality: 72, fullPage: !!process.env.FULL });
      console.log(name, errs.length ? 'ERR ' + errs.join(' | ') : '');
    }
    await ctx.close();
  }
  await b.close();
})();
