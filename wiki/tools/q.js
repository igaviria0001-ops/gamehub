// node /tmp/q.js <juego> "<expresión JS que devuelve algo serializable>"
const { chromium } = require('playwright');
(async () => {
  const [g, expr] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 960, height: 540 } });
  p.on('pageerror', e => console.error('ERR', e.message));
  await p.goto('file://' + process.cwd() + '/juegos/' + g + '/test/index.html');
  await p.waitForTimeout(+process.env.WAIT || 1200);
  const r = await p.evaluate(expr => { const v = (0, eval)(expr); return typeof v === 'string' ? v : JSON.stringify(v, (k, x) => typeof x === 'function' ? undefined : x); }, expr);
  console.log(r);
  await b.close();
})();
