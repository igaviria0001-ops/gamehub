// GameHub · versión 9cf41cdb9e (2026-12-19)
// Funciona sin internet. Los juegos y las imágenes salen de la copia guardada en el aparato (se abren al instante, aunque los datos estén lentos);
// la portada se pide primero a la red (máximo 4 s) para enterarse de las versiones nuevas. Al instalar una versión nueva solo se baja lo que cambió.
// El progreso de los juegos NO vive aquí: está en el almacenamiento del navegador y ninguna versión lo toca.
const CACHE = 'gamehub-9cf41cdb9e', FILES = {"./":"f04d358d1d97","index.html":"f04d358d1d97","manifest.webmanifest":"b222bece28ca","games/tira-y-afloja.html":"94d810408428","games/ventolera.html":"a5051621e364","games/sortilegio.html":"2c68dec71b70","games/vertigo.html":"adf98d7e1abd","games/babel.html":"e4e19bbd5fae","assets/galaxia.jpg":"d907f08098ce","assets/enlace.jpg":"a839f59209e0","favicon.ico":"534efbcdfdf4","assets/shots/app-narrow.jpg":"ebafcaa6e2c3","assets/shots/app-wide.jpg":"6e9425e1cdbe","assets/shots/babel-arena.jpg":"529cb4cc13b0","assets/shots/babel-babilonia.jpg":"c95d42169ee6","assets/shots/babel-campamento.jpg":"dc663ae73a4a","assets/shots/babel-lamassu.jpg":"1c7bbd6ae781","assets/shots/babel-subida.jpg":"a5f64c891581","assets/shots/sorti-cano.jpg":"e3667412ad0a","assets/shots/sorti-ciudad.jpg":"eeb0268b8778","assets/shots/sorti-medusa.jpg":"bf4eebacba38","assets/shots/sorti-paramo.jpg":"6c9f03b99f86","assets/shots/sorti-reloj.jpg":"ae1e59640bc1","assets/shots/sorti-volcan.jpg":"688f9b044fbc","assets/shots/tya-arte.jpg":"78098c27f125","assets/shots/tya-bus.jpg":"63a10abe1ce0","assets/shots/tya-cafeteria.jpg":"8d341cf6da93","assets/shots/tya-profe.jpg":"6142aa16203a","assets/shots/vento-capadocia.jpg":"21e0302233f1","assets/shots/vento-cartagena.jpg":"62519060b4e0","assets/shots/vento-cocora.jpg":"169ad15ce510","assets/shots/vento-medellin.jpg":"b13c65650db3","assets/shots/vertigo-egipto.jpg":"a34c0a8497ef","assets/shots/vertigo-guatape.jpg":"2224769fc357","assets/shots/vertigo-santorini.jpg":"e1e9a1683d6f","assets/shots/vertigo-tokio.jpg":"9a6eb71f2925","assets/icons/icon-180.png":"6f6e096233b6","assets/icons/icon-192.png":"bd659f6aee34","assets/icons/icon-32.png":"465f7bb52be0","assets/icons/icon-512.png":"d8a80ab4e37c","assets/icons/icon-64.png":"364572f2b7a5","assets/icons/icon-maskable-512.png":"70d3feae0024"}, BASE = new URL(self.registration.scope);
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
