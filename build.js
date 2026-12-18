// Arma GameHub en docs/ (lista para GitHub Pages):
//   docs/index.html            la portada (fuentes, estilo y código incrustados)
//   docs/games/<juego>.html    cada juego, construido desde juegos/<juego>/ con su propio build.js
//   docs/assets/…              galaxia, fotos e íconos
//   docs/manifest.webmanifest, docs/sw.js, docs/version.json   app instalable, sin internet y con avisos de versión nueva
// Uso: node build.js            (todo)   ·   node build.js --solo-app   (sin reconstruir los juegos)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const ROOT = __dirname, OUT = path.join(ROOT, 'docs');
const GAMES = [['tira-y-afloja', 'tira-y-afloja'], ['ventolera', 'ventolera'], ['sortilegio', 'sortilegio'], ['vertigo', 'vertigo'], ['babel', 'babel']]; // babel: en construcción (solo en la sala en línea)
const soloApp = process.argv.includes('--solo-app');
const srcDir = id => process.env['SRC_' + id.replace(/-/g, '_').toUpperCase()] || path.join(ROOT, 'juegos', id);
fs.mkdirSync(path.join(OUT, 'games'), { recursive: true });

// 1) los juegos: el enlace con la colección es el mismo archivo en todos
if (!soloApp) for (const [id] of GAMES) {
  const dir = srcDir(id);
  fs.copyFileSync(path.join(ROOT, 'shared', 'hub-link.js'), path.join(dir, 'src', '00h-hub.js'));
  fs.copyFileSync(path.join(ROOT, 'shared', 'fullscreen.js'), path.join(dir, 'src', '00i-fs.js'));
  fs.copyFileSync(path.join(ROOT, 'shared', 'vestidor.js'), path.join(dir, 'src', '00j-vest.js'));
  fs.copyFileSync(path.join(ROOT, 'shared', 'netplay.js'), path.join(dir, 'src', '00k-net.js'));
  execFileSync(process.execPath, [path.join(dir, 'build.js'), path.join(OUT, 'games', id + '.html')], { stdio: 'inherit' });
}

// 2) la portada
const A = path.join(ROOT, 'assets');
const b64 = f => fs.readFileSync(path.join(A, 'fonts', f)).toString('base64');
const ff = (fam, file, w, fmt = 'woff2') => `@font-face { font-family: "${fam}"; font-style: normal; font-weight: ${w}; font-display: swap; src: url(data:font/${fmt};base64,${b64(file)}) format("${fmt === 'ttf' ? 'truetype' : fmt}"); }`;
const fonts = [ff('Bungee', 'bungee-latin-400-normal.woff2', 400), ff('Nunito', 'nunito-latin-600-normal.woff2', 600), ff('Nunito', 'nunito-latin-800-normal.woff2', 800), ff('Nunito', 'nunito-latin-800-normal.woff2', 900),
  ff('Fredoka', 'fredoka-latin-700-normal.woff2', 700), ff('Comfortaa', 'comfortaa-latin-700-normal.woff2', 700), ff('Macondo', 'macondo-latin-400-normal.woff2', 400), ff('Russo One', 'RussoOne-Regular.ttf', 400, 'ttf'), ff('Cinzel', 'cinzel-latin-800-normal.woff2', 800)].join('\n');
const read = f => fs.readFileSync(path.join(ROOT, 'app', f), 'utf8');

// 3) galaxia, fotos e íconos
const copyDir = (from, to) => { fs.mkdirSync(to, { recursive: true }); for (const f of fs.readdirSync(from)) fs.copyFileSync(path.join(from, f), path.join(to, f)); };
copyDir(path.join(A, 'shots'), path.join(OUT, 'assets', 'shots'));
copyDir(path.join(A, 'icons'), path.join(OUT, 'assets', 'icons'));
fs.copyFileSync(path.join(A, 'galaxia.jpg'), path.join(OUT, 'assets', 'galaxia.jpg'));
// vista previa al compartir (WhatsApp, Telegram…) y favicon (tools/enlace.js); el favicon también en la raíz del repositorio
fs.copyFileSync(path.join(A, 'enlace.jpg'), path.join(OUT, 'assets', 'enlace.jpg'));
fs.copyFileSync(path.join(A, 'favicon.ico'), path.join(OUT, 'favicon.ico'));
fs.copyFileSync(path.join(A, 'favicon.ico'), path.join(ROOT, 'favicon.ico'));
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');

// versión: huella de todo lo que se publica (cambia sola cuando cambia cualquier cosa)
const crypto = require('crypto'), hash = crypto.createHash('sha1');
const assetFiles = ['assets/galaxia.jpg', 'assets/enlace.jpg', 'favicon.ico', ...fs.readdirSync(path.join(OUT, 'assets', 'shots')).map(f => 'assets/shots/' + f), ...fs.readdirSync(path.join(OUT, 'assets', 'icons')).map(f => 'assets/icons/' + f)];
for (const f of ['index.html', 'app.css', 'catalog.js', 'torneo.js', 'net.js', 'online.js', 'app.js']) hash.update(read(f));
hash.update(fonts);
for (const f of [...GAMES.map(([id]) => `games/${id}.html`), ...assetFiles]) hash.update(fs.readFileSync(path.join(OUT, f)));
const ver = hash.digest('hex').slice(0, 10), today = new Date().toISOString().slice(0, 10);
const BUILD = { v: ver, date: today };

const js = ['catalog.js', 'torneo.js', 'net.js', 'online.js', 'app.js'].map(f => `/* ===== ${f} ===== */\n` + read(f)).join('\n').replace("/*__BUILD__*/ { v: 'dev', date: '' }", () => JSON.stringify(BUILD));
const html = read('index.html').replace('/*__FONTS__*/', () => fonts).replace('/*__CSS__*/', () => read('app.css')).replace('/*__JS__*/', () => js);
fs.writeFileSync(path.join(OUT, 'index.html'), html);
fs.writeFileSync(path.join(OUT, 'version.json'), JSON.stringify(BUILD));

// 4) app instalable, sin internet y que siempre trae lo nuevo sin tocar el progreso
const manifest = { id: './', name: 'GameHub', short_name: 'GameHub', description: 'Cinco juegos para dos en un solo lugar, y un torneo combinado para jugar con los amigos.', lang: 'es', dir: 'ltr', start_url: './', scope: './',
  display: 'fullscreen', display_override: ['fullscreen', 'standalone'], orientation: 'any', background_color: '#05030c', theme_color: '#05030c', categories: ['games', 'entertainment'],
  icons: [{ src: 'assets/icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'assets/icons/icon-512.png', sizes: '512x512', type: 'image/png' }, { src: 'assets/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }] };
if (fs.existsSync(path.join(OUT, 'assets', 'shots', 'app-wide.jpg'))) manifest.screenshots = [{ src: 'assets/shots/app-wide.jpg', sizes: '1280x720', type: 'image/jpeg', form_factor: 'wide', label: 'La portada de GameHub' }, ...(fs.existsSync(path.join(OUT, 'assets', 'shots', 'app-narrow.jpg')) ? [{ src: 'assets/shots/app-narrow.jpg', sizes: '720x1280', type: 'image/jpeg', label: 'GameHub en el celular' }] : [])];
fs.writeFileSync(path.join(OUT, 'manifest.webmanifest'), JSON.stringify(manifest, null, 2));
const files = ['./', 'index.html', 'manifest.webmanifest', ...GAMES.map(([id]) => `games/${id}.html`), ...assetFiles];
// huella de cada archivo: en cada versión nueva solo se descarga lo que cambió (lo demás se copia de la versión anterior que ya está en el aparato)
const huellas = {}; for (const f of files) { const p = path.join(OUT, f === './' ? 'index.html' : f); huellas[f] = crypto.createHash('sha1').update(fs.readFileSync(p)).digest('hex').slice(0, 12); }
fs.writeFileSync(path.join(OUT, 'sw.js'), `// GameHub · versión ${ver} (${today})
// Funciona sin internet. Los juegos y las imágenes salen de la copia guardada en el aparato (se abren al instante, aunque los datos estén lentos);
// la portada se pide primero a la red (máximo 4 s) para enterarse de las versiones nuevas. Al instalar una versión nueva solo se baja lo que cambió.
// El progreso de los juegos NO vive aquí: está en el almacenamiento del navegador y ninguna versión lo toca.
const CACHE = 'gamehub-${ver}', FILES = ${JSON.stringify(huellas)}, BASE = new URL(self.registration.scope);
const llave = f => new URL(f + (f.includes('?') ? '&' : '?') + 'h=' + FILES[f], BASE).href;
self.addEventListener('install', e => { e.waitUntil((async () => {
  const c = await caches.open(CACHE), viejas = (await caches.keys()).filter(k => /^(gamehub|parche)-/.test(k) && k !== CACHE);
  await Promise.all(Object.keys(FILES).map(async f => { const k = llave(f);
    for (const v of viejas) { const r = await (await caches.open(v)).match(k); if (r) return c.put(k, r); } // igual que antes: se copia, no se baja
    const r = await fetch(new Request(new URL(f, BASE).href, { cache: 'reload' })); if (!r.ok) throw new Error(f + ' ' + r.status); await c.put(k, r); }));
  await self.skipWaiting(); })()); });
// solo se borran copias viejas de GameHub (otras apps del mismo sitio no se tocan)
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => /^(gamehub|parche)-/.test(k) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const guardado = f => caches.open(CACHE).then(c => c.match(llave(f)));
const aTiempo = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('lento')), ms))]);
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== location.origin || !url.pathname.startsWith(BASE.pathname)) return;
  if (url.pathname.endsWith('/version.json')) return;
  if (url.pathname.startsWith(BASE.pathname + 'wiki/')) return; // la wiki tiene su propio sw.js
  let rel = url.pathname.slice(BASE.pathname.length); if (rel === '') rel = './';
  if (req.mode !== 'navigate' && FILES[rel]) { e.respondWith(guardado(rel).then(r => r || fetch(req, { cache: 'no-cache' }))); return; } // juegos e imágenes: la copia del aparato
  const net = req.mode === 'navigate' ? fetch(url.href, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(req, { cache: 'no-cache' });
  e.respondWith(aTiempo(net, 4000).catch(() => guardado(rel === './' || req.mode === 'navigate' ? 'index.html' : rel).then(r => r || caches.match(req, { ignoreSearch: true })).then(r => r || (req.mode === 'navigate' ? guardado('./') : Response.error()))));
});
`);
const kb = f => (fs.statSync(path.join(OUT, f)).size / 1024).toFixed(0) + ' KB';
console.log('OK docs/index.html', kb('index.html'), '·', GAMES.map(([id]) => `${id} ${kb('games/' + id + '.html')}`).join(' · '), '· versión', ver);
