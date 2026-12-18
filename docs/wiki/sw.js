// Wiki de GameHub · 81c2013618. Funciona sin internet: lo que ya se abrió queda guardado en el aparato.
const CACHE = 'ghwiki-81c2013618', BASE = new URL(self.registration.scope);
const PRE = ['./', 'datos/indice.json', 'img/galaxia.jpg', 'fuentes/bungee-latin-400-normal.woff2', 'fuentes/nunito-latin-600-normal.woff2', 'fuentes/nunito-latin-800-normal.woff2', 'fuentes/fredoka-latin-700-normal.woff2', 'fuentes/comfortaa-latin-700-normal.woff2', 'fuentes/macondo-latin-400-normal.woff2', 'fuentes/RussoOne-Regular.ttf', 'fuentes/cinzel-latin-800-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRE.map(f => new Request(new URL(f, BASE).href, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ghwiki-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
const aTiempo = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('lento')), ms))]);
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return; const url = new URL(req.url);
  if (url.origin !== location.origin || !url.pathname.startsWith(BASE.pathname)) return;
  const guarda = r => { if (r && r.ok) { const c = r.clone(); caches.open(CACHE).then(k => k.put(req, c)); } return r; };
  if (/\/(img|fuentes)\//.test(url.pathname)) { e.respondWith(caches.match(req).then(r => r || fetch(req).then(guarda))); return; } // imágenes y letras: la copia del aparato
  e.respondWith(aTiempo(fetch(req, { cache: 'no-cache' }), 3500).then(guarda).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match(new URL('./', BASE).href) : Response.error()))));
});
