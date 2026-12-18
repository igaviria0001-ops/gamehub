// uso: node /tmp/explora.js <juego> NOMBRE [NOMBRE…]  → muestra la forma de cada constante
const { chromium } = require('playwright');
(async () => {
  const [g, ...names] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 960, height: 540 } });
  p.on('pageerror', e => console.error('ERR', e.message));
  await p.goto('file://' + process.cwd() + '/juegos/' + g + '/test/index.html');
  await p.waitForTimeout(1500);
  const out = await p.evaluate((names) => {
    const seen = new WeakSet();
    const enc = (v, d) => {
      if (v === null || typeof v !== 'object') return typeof v === 'function' ? 'ƒ' : v;
      if (seen.has(v)) return '↺'; seen.add(v);
      if (d > 3) return Array.isArray(v) ? `[…${v.length}]` : '{…}';
      if (Array.isArray(v)) return v.slice(0, 40).map(x => enc(x, d + 1));
      const o = {}; for (const k of Object.keys(v).slice(0, 60)) o[k] = enc(v[k], d + 1); return o;
    };
    const r = {}; for (const n of names) { try { r[n] = enc(eval(n), 0); } catch (e) { r[n] = 'ERR ' + e.message; } } return r;
  }, names);
  console.log(JSON.stringify(out, null, 1).slice(0, +process.env.MAX || 20000));
  await b.close();
})();
