// Hace las imágenes de la wiki con el arte de cada juego (sin copiar nada de afuera):
//   · retratos y atuendos: con la misma vista previa del vestidor de cada juego (personaje + atuendo)
//   · escenarios: arranca una partida del torneo en ese mapa y toma la foto
// Uso: node build.js  y luego  node wiki/tools/imagenes.js [juego…]   (SOLO=vest|esc para hacer solo una parte)
// Sale en wiki/img/<juego>/*.webp
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..'), OUT = path.join(__dirname, '..', 'img'), TMP = '/tmp/wiki-img';

const JOBS = {
  sortilegio: { W: 420, H: 460, wait: 6500, vestSlots: ['skin'], char: 'mago-', esc: { mode: 'duel', maps: ['rio', 'miyajima', 'arashiyama', 'fushimi', 'shirakawa', 'islas', 'templo', 'coliseo', 'huesos', 'delos', 'argo', 'olimpia', 'troya'] } },
  ventolera: { W: 560, H: 360, wait: 6000, vestSlots: ['paint', 'trail'], char: 'piloto-', esc: { mode: 'duel', maps: ['bogota'] } },
  'tira-y-afloja': { W: 380, H: 380, wait: 5000, vestSlots: ['flavor', 'acc'], esc: { mode: 'caneca', maps: ['pupitre', 'gimnasio', 'laboratorio', 'biblioteca'] } },
  vertigo: { W: 640, H: 400, vestSlots: ['paint'], char: 'piloto-', vestFilter: it => !it.char || /\.0$/.test(it.id), wait: 11000, esc: { mode: 'quick', maps: ['venecia', 'halong', 'canon', 'islandia', 'amazonas', 'dorado'] }, esc2: { mode: 'battle', maps: ['coliseo', 'uyuni', 'totumo'] } },
  babel: { esc: { mode: 'arena', maps: ['zurkhaneh', 'ishtar', 'karnak', 'taprohm', 'sacsay', 'urnes', 'cima'] }, wait: 6500 },
};

// la página del juego con dos ganchos: guarda la configuración del vestidor y la función que arranca una partida del torneo
function harness(id) {
  let html = fs.readFileSync(path.join(ROOT, 'juegos', id, 'test', 'index.html'), 'utf8');
  const hook = `\n;try { Vest.create = (o => cfg => { window.__vcfg = cfg; return o(cfg); })(Vest.create); } catch (e) {}\ntry { Hub.onPlay = (o => f => { window.__hubPlay = f; return o(f); })(Hub.onPlay.bind(Hub)); } catch (e) {}\n`;
  const a = html.indexOf('/* ===== 00j-vest.js ===== */'), b = html.indexOf('/* ===== ', a + 10);
  if (a < 0 || b < 0) throw new Error(id + ': no encontré el vestidor en la página');
  html = html.slice(0, b) + hook + html.slice(b);
  const f = path.join(TMP, id + '.html'); fs.writeFileSync(f, html); return f;
}
const toWebp = (src, dst, w) => execFileSync('python3', ['-c', `
import sys
from PIL import Image
im = Image.open(sys.argv[1]); w = int(sys.argv[3])
if w and im.width > w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
im.save(sys.argv[2], 'WEBP', quality=74, method=5)`, src, dst, String(w || 0)]);

(async () => {
  fs.mkdirSync(TMP, { recursive: true });
  const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(JOBS), SOLO = process.env.SOLO;
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const id of ids) {
    const J = JOBS[id], dir = path.join(OUT, id); fs.mkdirSync(dir, { recursive: true });
    const file = harness(id);
    // 1) retratos y atuendos
    if (J.vestSlots && SOLO !== 'esc') {
      const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => console.error(id, 'ERR', e.message));
      await p.goto('file://' + file); await p.waitForFunction(() => window.__vcfg, null, { timeout: 60000 }); await p.waitForTimeout(J.wait ? 3000 : 1200);
      const items = await p.evaluate(slots => window.__vcfg.items.filter(i => slots.includes(i.slot)).map(i => ({ id: i.id, slot: i.slot, char: i.char || null })), J.vestSlots);
      let n = 0;
      for (const it of items.filter(J.vestFilter || (() => true))) {
        const data = await p.evaluate(({ it, W, H }) => {
          const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
          const full = window.__vcfg.items.find(i => i.id === it.id);
          try { window.__vcfg.preview(x, W, H, 1.35, 0, { [it.slot]: it.id }, full, false); } catch (e) { return 'ERR ' + e.message; }
          return cv.toDataURL('image/png');
        }, { it, W: J.W, H: J.H });
        if (!data.startsWith('data:')) { console.log(id, it.id, data); continue; }
        const png = path.join(TMP, `${id}-${it.id}.png`); fs.writeFileSync(png, Buffer.from(data.split(',')[1], 'base64'));
        toWebp(png, path.join(dir, `vest-${it.id.replace(/\./g, '-')}.webp`), J.W);
        if (J.char && it.char && /\.0$/.test(it.id)) fs.copyFileSync(path.join(dir, `vest-${it.id.replace(/\./g, '-')}.webp`), path.join(dir, `${J.char}${it.char}.webp`));
        n++;
      }
      console.log(id, 'vestidor:', n, 'imágenes');
      await p.close();
    }
    // 2) escenarios
    if (SOLO !== 'vest') for (const E of [J.esc, J.esc2].filter(Boolean)) for (const map of E.maps) {
      const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
      await p.goto('file://' + file); await p.waitForFunction(() => window.__hubPlay, null, { timeout: 60000 }); await p.waitForTimeout(1500);
      await p.evaluate(({ mode, map }) => window.__hubPlay({ id: 'wiki', game: '', mode, map, rounds: 3, chars: 'random', title: 'Wiki', p1: 'J1', p2: 'J2', opts: {} }), { mode: E.mode, map });
      await p.waitForTimeout(J.wait || 3500);
      const jpg = path.join(TMP, `${id}-esc-${map}.jpg`); await p.screenshot({ path: jpg, type: 'jpeg', quality: 88 });
      toWebp(jpg, path.join(dir, `esc-${map}.webp`), 960);
      console.log(id, 'escenario', map, errs.length ? 'errores: ' + errs.slice(0, 2).join(' | ') : 'OK');
      await p.close();
    }
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
