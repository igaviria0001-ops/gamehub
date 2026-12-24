// Wiki de GameHub · 7a0c969209. Funciona sin internet: lo que ya se abrió queda guardado en el aparato.
const CACHE = 'ghwiki-7a0c969209', BASE = new URL(self.registration.scope);
const PRE = ['./', 'datos/indice.json', 'img/galaxia.jpg', 'fuentes/bungee-latin-400-normal.woff2', 'fuentes/nunito-latin-600-normal.woff2', 'fuentes/nunito-latin-800-normal.woff2', 'fuentes/fredoka-latin-700-normal.woff2', 'fuentes/comfortaa-latin-700-normal.woff2', 'fuentes/macondo-latin-400-normal.woff2', 'fuentes/RussoOne-Regular.ttf', 'fuentes/cinzel-latin-800-normal.woff2'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRE.map(f => new Request(new URL(f, BASE).href, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ghwiki-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// ── Nunca «No se puede acceder a este sitio» (ERR_FAILED) ──
// Todas las apps de igaviria0001-ops.github.io comparten el mismo espacio de copias: cada una borra SOLO las suyas.
// Al abrir: primero la red; sin red, la copia; sin copia, espera a la red; sin nada, una página propia que se abre
// sola al volver la conexión. Si al aparato le borran la copia, se vuelve a armar sola con la siguiente visita con internet.
const SIN_RED = "<!doctype html><html lang=\"es\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"theme-color\" content=\"#05030c\"><title>Wiki de GameHub</title><style>html,body{margin:0;height:100%;background:#05030c;color:#f6f2ff;font:600 17px system-ui,sans-serif;display:grid;place-items:center;text-align:center}main{padding:24px;max-width:430px}h1{font:900 30px system-ui,sans-serif;margin:0 0 14px;color:#c9a2ff}p{opacity:.86;line-height:1.45;margin:8px 0}button{margin-top:16px;font:800 16px system-ui,sans-serif;color:#fff;border:0;border-radius:999px;padding:12px 28px;background:linear-gradient(90deg,#c9a2ff,#ff7ad9)}</style></head><body><main><h1>Wiki de GameHub</h1><p>Ahora no hay conexión, y este aparato todavía no tiene la copia para abrir Wiki de GameHub sin internet.</p><p>Se abre sola apenas vuelva la conexión.</p><button onclick=\"location.reload()\">Reintentar</button></main><script>addEventListener(\"online\",function(){location.reload()});setInterval(function(){if(navigator.onLine)location.reload()},8000)</script></body></html>";
const espera = ms => new Promise(ok => setTimeout(ok, ms));
const aTiempo = (p, ms) => Promise.race([p, espera(ms).then(() => { throw new Error('lento'); })]);
const nada = p => Promise.resolve().then(() => p).catch(() => undefined); // si el almacenamiento falla, se sigue sin copia
const entrega = r => (r && r.redirected) ? Response.redirect(r.url, 302) : r; // a una navegación no se le entrega una respuesta redirigida
const sinRed = () => new Response(SIN_RED, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
// vuelve a guardar lo que falte de la lista (uno por uno; sin red se deja para la próxima)
async function reparar(cache, lista) {
  try { const c = await caches.open(cache);
    for (const f of lista) { if (await c.match(f)) continue; const r = await fetch(f, { cache: 'no-cache' }); if (r.ok && !r.redirected) await c.put(f, r); }
  } catch (e) { /* sin red o sin espacio */ }
}
async function navegar(e, { copia, guardar, arreglar, tope }) {
  const url = e.request.url, net = fetch(url, { cache: 'no-cache', credentials: 'same-origin' }); net.catch(() => {});
  let mala;
  try { const r = tope ? await aTiempo(net, tope) : await net; if (r.status < 500) { if (r.ok && !r.redirected && guardar) { const cp = r.clone(); e.waitUntil(nada(guardar(cp))); } if (arreglar) e.waitUntil(nada(arreglar())); return entrega(r); } mala = r; } catch (err) { /* sin red */ }
  const c = await nada(copia()); if (c) return c;
  if (mala) return mala;
  if (tope) try { const r = await aTiempo(net, 30000); if (r.status < 500 && arreglar) e.waitUntil(nada(arreglar())); return entrega(r); } catch (err) { /* sin red */ }
  try { await espera(1500); return entrega(await aTiempo(fetch(url, { cache: 'reload', credentials: 'same-origin' }), 20000)); } catch (err) { /* nada */ }
  return sinRed();
}
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return; const url = new URL(req.url);
  if (url.origin !== location.origin || !url.pathname.startsWith(BASE.pathname)) return;
  const guarda = r => { if (r && r.ok && !r.redirected) { const c = r.clone(); caches.open(CACHE).then(k => k.put(req, c)).catch(() => {}); } return r; };
  if (/\/(img|fuentes)\//.test(url.pathname)) { e.respondWith(nada(caches.match(req)).then(r => r || fetch(req).then(guarda))); return; } // imágenes y letras: la copia del aparato
  if (req.mode === 'navigate') { e.respondWith(navegar(e, { tope: 3500, copia: async () => (await nada(caches.match(req, { ignoreSearch: true }))) || caches.match(new URL('./', BASE).href), guardar: r => caches.open(CACHE).then(k => k.put(req, r)), arreglar: () => reparar(CACHE, PRE.map(f => new URL(f, BASE).href)) })); return; }
  const net = fetch(req, { cache: 'no-cache' }); net.catch(() => {});
  e.respondWith(aTiempo(net, 3500).then(guarda).catch(async () => (await nada(caches.match(req, { ignoreSearch: true }))) || net));
});
