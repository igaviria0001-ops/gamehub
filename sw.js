// GameHub · la puerta. Las direcciones cortas …/gamehub/ y …/gamehub/wiki/ solo llevan a docs/ y a docs/wiki/, pero quedan por fuera de
// los service workers de la app y de la wiki: sin internet terminaban en «No se puede acceder a este sitio». Este lleva directo, con o sin red.
// No guarda nada en el aparato y no toca ninguna otra dirección. Lo registra la portada (app/app.js). La sala (?sala=CÓDIGO) se conserva.
const BASE = new URL(self.registration.scope);
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || e.request.mode !== 'navigate') return;
  const u = new URL(e.request.url); if (u.origin !== BASE.origin || !u.pathname.startsWith(BASE.pathname)) return;
  const va = { '': 'docs/', 'index.html': 'docs/', 'wiki': 'docs/wiki/', 'wiki/': 'docs/wiki/', 'wiki/index.html': 'docs/wiki/' }[u.pathname.slice(BASE.pathname.length)];
  if (va) e.respondWith(Response.redirect(new URL(va + u.search, BASE).href, 302)); // lo que va después de # lo conserva el navegador
});
