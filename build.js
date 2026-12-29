// Arma GameHub en docs/ (lista para GitHub Pages):
//   docs/index.html            la portada (fuentes, estilo y código incrustados)
//   docs/games/<juego>.html    cada juego, construido desde juegos/<juego>/ con su propio build.js
//   docs/assets/…              galaxia, fotos e íconos
//   docs/manifest.webmanifest, docs/sw.js, docs/version.json   app instalable, sin internet y con avisos de versión nueva
//   docs/sin-internet.json     la lista de todo lo que hay que tener guardado para jugar sin internet (la lee shared/sin-internet.js)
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
const read = f => fs.readFileSync(path.join(ROOT, f === 'sin-internet.js' ? 'shared' : 'app', f), 'utf8');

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
for (const f of ['index.html', 'app.css', 'catalog.js', 'torneo.js', 'net.js', 'online.js', 'sin-internet.js', 'app.js']) hash.update(read(f));
hash.update(fonts);
hash.update(fs.readFileSync(__filename)); // también este archivo: si cambia el service worker de abajo, cambia la versión y los aparatos lo reciben (solo bajan lo que cambió)
for (const f of [...GAMES.map(([id]) => `games/${id}.html`), ...assetFiles]) hash.update(fs.readFileSync(path.join(OUT, f)));
const ver = hash.digest('hex').slice(0, 10), today = new Date().toISOString().slice(0, 10);
const BUILD = { v: ver, date: today };

const js = ['catalog.js', 'torneo.js', 'net.js', 'online.js', 'sin-internet.js', 'app.js'].map(f => `/* ===== ${f} ===== */\n` + read(f)).join('\n').replace("/*__BUILD__*/ { v: 'dev', date: '' }", () => JSON.stringify(BUILD));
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
// lo mismo, con el peso de cada archivo: así la app sabe qué le falta y cuánto pesa (Ajustes → Jugar sin internet)
fs.writeFileSync(path.join(OUT, 'sin-internet.json'), JSON.stringify({ v: ver, caja: 'gamehub-' + ver, archivos: Object.fromEntries(files.filter(f => f !== './').map(f => [f, [huellas[f], fs.statSync(path.join(OUT, f)).size]])) }));
// página propia para cuando no hay red ni copia guardada (antes salía «No se puede acceder a este sitio · ERR_FAILED» de Chrome)
const SIN_RED = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#05030c"><title>GameHub</title>`
  + `<style>html,body{margin:0;height:100%;background:radial-gradient(ellipse at 30% 20%,#2a1252 0,#05030c 62%);color:#f6f2ff;font:600 17px system-ui,sans-serif;display:grid;place-items:center;text-align:center}`
  + `main{padding:24px;max-width:430px}h1{font:900 36px system-ui,sans-serif;letter-spacing:.1em;margin:0 0 14px;background:linear-gradient(90deg,#c9a2ff,#ff7ad9,#7ab8ff);-webkit-background-clip:text;background-clip:text;color:transparent}`
  + `p{opacity:.86;line-height:1.45;margin:8px 0}button{margin-top:16px;font:800 16px system-ui,sans-serif;color:#fff;border:0;border-radius:999px;padding:12px 28px;background:linear-gradient(90deg,#a95cff,#ff5ab4)}</style></head>`
  + `<body><main><h1>GAMEHUB</h1><p>Ahora no hay conexión, y este aparato todavía no tiene la copia para abrir GameHub sin internet.</p><p>Se abre solo apenas vuelva la conexión.</p><button onclick="location.reload()">Reintentar</button></main>`
  + `<script>addEventListener("online",function(){location.reload()});setInterval(function(){if(navigator.onLine)location.reload()},8000)</script></body></html>`;
fs.writeFileSync(path.join(OUT, 'sw.js'), `// GameHub · versión ${ver} (${today})
// Funciona sin internet. Los juegos y las imágenes salen de la copia guardada en el aparato (se abren al instante, aunque los datos estén lentos);
// la portada se pide primero a la red (máximo 4 s) para enterarse de las versiones nuevas. Al instalar una versión nueva solo se baja lo que cambió.
// Nunca se rinde con un error: si no hay copia, espera a la red; si tampoco hay red, muestra su propia página y se abre sola al volver la conexión.
// Si al aparato le borran la copia, la vuelve a armar sola la próxima vez que haya internet.
// El progreso de los juegos NO vive aquí: está en el almacenamiento del navegador y ninguna versión lo toca.
const CACHE = 'gamehub-${ver}', FILES = ${JSON.stringify(huellas)}, BASE = new URL(self.registration.scope), SIN_RED = ${JSON.stringify(SIN_RED)};
const llave = f => new URL(f + (f.includes('?') ? '&' : '?') + 'h=' + FILES[f], BASE).href;
self.addEventListener('install', e => { e.waitUntil((async () => {
  const c = await caches.open(CACHE), viejas = (await caches.keys()).filter(k => /^(gamehub|parche)-/.test(k) && k !== CACHE);
  await Promise.all(Object.keys(FILES).map(async f => { const k = llave(f); if (await c.match(k)) return; // si la descarga se cortó a medias, sigue donde iba
    for (const v of viejas) { const r = await (await caches.open(v)).match(k); if (r) return c.put(k, r); } // igual que antes: se copia, no se baja
    const r = await fetch(new Request(new URL(f, BASE).href, { cache: 'reload' })); if (!r.ok) throw new Error(f + ' ' + r.status); await c.put(k, r); }));
  await self.skipWaiting(); })()); });
// solo se borran copias viejas de GameHub (otras apps del mismo sitio no se tocan)
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => /^(gamehub|parche)-/.test(k) && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
const nada = p => p.catch(() => undefined); // si el almacenamiento del aparato falla, se sigue como si no hubiera copia
const guardado = f => nada(caches.open(CACHE).then(c => c.match(llave(f))));
const enCualquiera = req => nada(caches.match(req, { ignoreSearch: true }));
const espera = ms => new Promise(ok => setTimeout(ok, ms));
const aTiempo = (p, ms) => Promise.race([p, espera(ms).then(() => { throw new Error('lento'); })]);
const sinRed = () => new Response(SIN_RED, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
// a una navegación no se le puede entregar una respuesta redirigida (Chrome la convierte en ERR_FAILED): se le dice al navegador que vaya a la dirección final
const entrega = r => r.redirected ? Response.redirect(r.url, 302) : r;
// vuelve a armar la copia si al aparato le falta algo (una sola a la vez, archivo por archivo; sin red se deja para la próxima)
let reparando = null;
const reparar = () => reparando || (reparando = (async () => {
  try { const c = await caches.open(CACHE), hay = new Set((await c.keys()).map(r => r.url));
    for (const f of Object.keys(FILES)) { const k = llave(f); if (hay.has(k)) continue;
      const r = await fetch(new Request(new URL(f, BASE).href, { cache: 'no-cache' })); if (r.ok && !r.redirected) await c.put(k, r); }
  } catch (e) { /* sin red o sin espacio: se intenta otra vez después */ } finally { reparando = null; } })());
async function portada(e, url, rel) {
  const net = fetch(url.href, { cache: 'no-cache', credentials: 'same-origin' }); net.catch(() => {});
  try { const r = await aTiempo(net, 4000); if (r.status < 500) { e.waitUntil(reparar()); return entrega(r); } } catch (err) { /* lenta o sin red */ }
  const copia = rel === './' || rel === 'index.html' ? await guardado('index.html') : (await enCualquiera(e.request)) || (await guardado('index.html'));
  if (copia) return copia;
  try { const r = await aTiempo(net, 30000); if (r.status < 500) e.waitUntil(reparar()); return entrega(r); } catch (err) { /* sin copia: se le dio más tiempo a la red */ }
  try { const r = await aTiempo(fetch(url.href, { cache: 'reload', credentials: 'same-origin' }), 15000); e.waitUntil(reparar()); return entrega(r); } catch (err) { /* nada */ }
  return sinRed();
}
self.addEventListener('message', e => { if (e.data && e.data.tipo === 'hola' && e.ports[0]) e.ports[0].postMessage({ v: '${ver}' }); }); // shared/sin-internet.js pregunta quién está mandando
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== location.origin || !url.pathname.startsWith(BASE.pathname)) return;
  if (url.pathname.endsWith('/version.json') || url.pathname.endsWith('/sin-internet.json') || url.searchParams.has('baja')) return; // lo que siempre va directo a la red
  if (url.pathname.startsWith(BASE.pathname + 'wiki/')) return; // la wiki tiene su propio sw.js
  let rel = url.pathname.slice(BASE.pathname.length); if (rel === '') rel = './';
  if (req.mode === 'navigate') { e.respondWith(portada(e, url, rel)); return; }
  if (FILES[rel]) { e.respondWith((async () => { // juegos e imágenes: la copia del aparato
    const c = await guardado(rel); if (c) return c;
    const r = await fetch(req, { cache: 'no-cache' }); if (r.ok && !r.redirected) { const k = r.clone(); e.waitUntil(nada(caches.open(CACHE).then(cc => cc.put(llave(rel), k)))); } return r; })()); return; }
  const net = fetch(req, { cache: 'no-cache' }); net.catch(() => {});
  e.respondWith(aTiempo(net, 4000).catch(async () => (await enCualquiera(req)) || net));
});
`);
const kb = f => (fs.statSync(path.join(OUT, f)).size / 1024).toFixed(0) + ' KB';
console.log('OK docs/index.html', kb('index.html'), '·', GAMES.map(([id]) => `${id} ${kb('games/' + id + '.html')}`).join(' · '), '· versión', ver);
