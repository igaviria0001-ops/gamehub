/* Lo común de las pruebas de BABEL: el mismo chromium de Playwright, pero las esperas (`waitForTimeout`) cuentan
   tiempo DE JUEGO además del reloj. En una máquina lenta (o con varias pruebas a la vez) el juego avanza más despacio
   que el reloj; antes algunas pruebas fallaban por eso. Si el juego está en pausa o en un menú, espera solo el reloj. */
const pw = require('playwright');
const hora = p => p.evaluate(() => (window.__babel && __babel.Game && !__babel.hold ? __babel.Game.G.time : null)).catch(() => null);
function firme(p) {
  if (p.__firme) return p; p.__firme = true; const w = p.waitForTimeout.bind(p);
  p.waitForTimeout = async ms => {
    const t0 = ms >= 300 ? await hora(p) : null; await w(ms); if (t0 == null) return;
    const fin = Date.now() + ms * 8 + 3000; let last = -1, quieto = 0;
    while (Date.now() < fin) { const t = await hora(p); if (t == null || t < t0 || t - t0 >= ms / 1000 * 0.95) return; quieto = t === last ? quieto + 1 : 0; if (quieto > 5) return; last = t; await w(70); } };
  return p;
}
const chromium = { launch: async o => { const b = await pw.chromium.launch(o), nc = b.newContext.bind(b), np = b.newPage.bind(b);
  b.newContext = async q => { const c = await nc(q), cp = c.newPage.bind(c); c.newPage = async () => firme(await cp()); return c; }; b.newPage = async q => firme(await np(q)); return b; } };
module.exports = { chromium, firme };
