// Medusa sola, grande, en varias poses: node test/medgal.js [TAG=antes] → test/shots/medgal-<TAG>.jpg
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
(async () => { const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1600, height: 900 } })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')));
  await p.goto('file://' + path.resolve(__dirname, 'index.html')); await p.waitForTimeout(600);
  const u = await p.evaluate(() => { const P = [
      ['quieta', { t: 1.2, mir: 1, flap: 0.05, ojo: 0.55, brI: [-78, -24], brD: [78, -24] }],
      ['mira', { t: 1.5, mir: 1, flap: -0.35, ojo: 1, vib: 2, brI: [-100, -160], brD: [100, -160] }],
      ['serpientes', { t: 2, mir: 1, flap: 0.1, ojo: 0.6, vib: 1.5, brI: [-60, -190], brD: [60, -190] }],
      ['izq', { t: 2.4, mir: -1, flap: 0.12, ojo: 0.55, lean: -0.3, brI: [-78, -24], brD: [78, -24] }],
      ['piedra', { t: 1, ston: 1, mir: 1, flap: 0.05, ojo: 0, brI: [-78, -24], brD: [78, -24] }],
      ['paz', { t: 1, mir: 1, flap: 0, paz: 1, brI: [-30, -60], brD: [30, -60] }],
    ], c = document.createElement('canvas'); c.width = 1800; c.height = 1000; const x = c.getContext('2d'); x.fillStyle = '#5e6e48'; x.fillRect(0, 0, c.width, c.height);
    P.forEach(([n, o], i) => { x.save(); x.translate(150 + (i % 3) * 600, 400 + Math.floor(i / 3) * 520); x.scale(1.3, 1.3); try { ArtMedusa.dib(x, o); } catch (e) { x.fillStyle = 'red'; x.fillText(e.message, 0, 0); } x.restore(); x.fillStyle = '#fff'; x.font = '22px sans-serif'; x.fillText(n, 20 + (i % 3) * 600, 30 + Math.floor(i / 3) * 520); });
    return c.toDataURL('image/jpeg', 0.88); });
  fs.writeFileSync(path.join(__dirname, 'shots', `medgal-${process.env.TAG || 'antes'}.jpg`), Buffer.from(u.split(',')[1], 'base64')); console.log('ERR', errs.slice(0, 4).join(' | ') || 'ninguno'); await b.close(); })();
