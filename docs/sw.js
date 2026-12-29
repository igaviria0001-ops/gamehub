// GameHub · versión 7d0403e6cd (2026-12-29)
// Funciona sin internet. Los juegos y las imágenes salen de la copia guardada en el aparato (se abren al instante, aunque los datos estén lentos);
// la portada se pide primero a la red (máximo 4 s) para enterarse de las versiones nuevas. Al instalar una versión nueva solo se baja lo que cambió.
// Nunca se rinde con un error: si no hay copia, espera a la red; si tampoco hay red, muestra su propia página y se abre sola al volver la conexión.
// Si al aparato le borran la copia, la vuelve a armar sola la próxima vez que haya internet.
// El progreso de los juegos NO vive aquí: está en el almacenamiento del navegador y ninguna versión lo toca.
const CACHE = 'gamehub-7d0403e6cd', FILES = {"./":"64987a264981","index.html":"64987a264981","manifest.webmanifest":"b222bece28ca","games/tira-y-afloja.html":"94d810408428","games/ventolera.html":"a5051621e364","games/sortilegio.html":"2c68dec71b70","games/vertigo.html":"adf98d7e1abd","games/babel.html":"e4e19bbd5fae","assets/galaxia.jpg":"d907f08098ce","assets/enlace.jpg":"a839f59209e0","favicon.ico":"534efbcdfdf4","assets/shots/app-narrow.jpg":"ebafcaa6e2c3","assets/shots/app-wide.jpg":"6e9425e1cdbe","assets/shots/babel-arena.jpg":"529cb4cc13b0","assets/shots/babel-babilonia.jpg":"c95d42169ee6","assets/shots/babel-campamento.jpg":"dc663ae73a4a","assets/shots/babel-lamassu.jpg":"1c7bbd6ae781","assets/shots/babel-subida.jpg":"a5f64c891581","assets/shots/sorti-cano.jpg":"e3667412ad0a","assets/shots/sorti-ciudad.jpg":"eeb0268b8778","assets/shots/sorti-medusa.jpg":"bf4eebacba38","assets/shots/sorti-paramo.jpg":"6c9f03b99f86","assets/shots/sorti-reloj.jpg":"ae1e59640bc1","assets/shots/sorti-volcan.jpg":"688f9b044fbc","assets/shots/tya-arte.jpg":"78098c27f125","assets/shots/tya-bus.jpg":"63a10abe1ce0","assets/shots/tya-cafeteria.jpg":"8d341cf6da93","assets/shots/tya-profe.jpg":"6142aa16203a","assets/shots/vento-capadocia.jpg":"21e0302233f1","assets/shots/vento-cartagena.jpg":"62519060b4e0","assets/shots/vento-cocora.jpg":"169ad15ce510","assets/shots/vento-medellin.jpg":"b13c65650db3","assets/shots/vertigo-egipto.jpg":"a34c0a8497ef","assets/shots/vertigo-guatape.jpg":"2224769fc357","assets/shots/vertigo-santorini.jpg":"e1e9a1683d6f","assets/shots/vertigo-tokio.jpg":"9a6eb71f2925","assets/icons/icon-180.png":"6f6e096233b6","assets/icons/icon-192.png":"bd659f6aee34","assets/icons/icon-32.png":"465f7bb52be0","assets/icons/icon-512.png":"d8a80ab4e37c","assets/icons/icon-64.png":"364572f2b7a5","assets/icons/icon-maskable-512.png":"70d3feae0024"}, BASE = new URL(self.registration.scope), SIN_RED = "<!doctype html><html lang=\"es\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><meta name=\"theme-color\" content=\"#05030c\"><title>GameHub</title><style>html,body{margin:0;height:100%;background:radial-gradient(ellipse at 30% 20%,#2a1252 0,#05030c 62%);color:#f6f2ff;font:600 17px system-ui,sans-serif;display:grid;place-items:center;text-align:center}main{padding:24px;max-width:430px}h1{font:900 36px system-ui,sans-serif;letter-spacing:.1em;margin:0 0 14px;background:linear-gradient(90deg,#c9a2ff,#ff7ad9,#7ab8ff);-webkit-background-clip:text;background-clip:text;color:transparent}p{opacity:.86;line-height:1.45;margin:8px 0}button{margin-top:16px;font:800 16px system-ui,sans-serif;color:#fff;border:0;border-radius:999px;padding:12px 28px;background:linear-gradient(90deg,#a95cff,#ff5ab4)}</style></head><body><main><h1>GAMEHUB</h1><p>Ahora no hay conexión, y este aparato todavía no tiene la copia para abrir GameHub sin internet.</p><p>Se abre solo apenas vuelva la conexión.</p><button onclick=\"location.reload()\">Reintentar</button></main><script>addEventListener(\"online\",function(){location.reload()});setInterval(function(){if(navigator.onLine)location.reload()},8000)</script></body></html>";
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
self.addEventListener('message', e => { if (e.data && e.data.tipo === 'hola' && e.ports[0]) e.ports[0].postMessage({ v: '7d0403e6cd' }); }); // shared/sin-internet.js pregunta quién está mandando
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
