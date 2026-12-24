// Prueba común del service worker de cualquier app de igaviria0001-ops.github.io (GameHub, wiki, Elite, teleprompter, coach, Trotamundos, cubo, La Planilla), sin navegador.
// Uso: node test/sw-apps.js <ruta/sw.js> <scope>   p. ej. node test/sw-apps.js docs/wiki/sw.js https://igaviria0001-ops.github.io/gamehub/docs/wiki/
// Revisa: nunca ERR_FAILED (sin copia y sin red, almacenamiento roto, red que redirige), abre la copia sin red,
// vuelve a armar la copia si se la borran, y al actualizarse NO borra las copias de las otras apps del mismo sitio.
const fs = require('fs');
process.on('unhandledRejection', (e) => { if (e instanceof SyntaxError) { console.log('FALLA sintaxis', e.message); process.exit(1); } }); // en el navegador un error suelto del service worker no tumba nada
const [, , ARCH, SCOPE] = process.argv;
const SW = fs.readFileSync(ARCH, 'utf8'), SWURL = new URL('sw.js', SCOPE).href, ORIGEN = new URL(SCOPE).origin;
const RAPIDO = 50, reloj = (fn, ms) => setTimeout(fn, (ms || 0) / RAPIDO);
const abs = u => new URL(typeof u === 'string' ? u : u.url, SWURL).href;
function almacen({ rota = false } = {}) {
  const cajas = new Map();
  const caja = () => { const m = new Map(); const c = {
    m, async match(req, o = {}) { const u = abs(req); if (m.has(u)) return m.get(u).clone(); if (o.ignoreSearch) { const b = u.split('?')[0]; for (const [k, v] of m) if (k.split('?')[0] === b) return v.clone(); } },
    async put(req, r) { m.set(abs(req), r.clone()); },
    async add(req) { const r = await globalFetch(abs(req)); if (!r.ok) throw new TypeError('bad'); m.set(abs(req), r); },
    async addAll(l) { for (const x of l) await c.add(x); },
    async keys() { return [...m.keys()].map(url => ({ url })); }, async delete(req) { return m.delete(abs(req)); } }; return c; };
  const chk = () => { if (rota) throw new Error('almacenamiento roto'); };
  return { cajas,
    async open(n) { chk(); if (!cajas.has(n)) cajas.set(n, caja()); return cajas.get(n); },
    async has(n) { chk(); return cajas.has(n); }, async keys() { chk(); return [...cajas.keys()]; }, async delete(n) { chk(); return cajas.delete(n); },
    async match(req, o) { chk(); for (const c of cajas.values()) { const r = await c.match(req, o); if (r) return r; } } };
}
let globalFetch;
function red(modo, ms = 6000, marca = 'red:') {
  const f = (req) => { const u = abs(req);
    const resp = () => { const r = new Response('<!doctype html><title>app</title>' + marca + u, { status: 200, headers: { 'Content-Type': 'text/html' } });
      if (modo === 'redirige') { Object.defineProperty(r, 'redirected', { value: true }); Object.defineProperty(r, 'url', { value: u + 'final/' }); } return r; };
    if (modo === 'caida') return Promise.reject(new TypeError('Failed to fetch'));
    if (modo === 'nunca') return new Promise(() => {});
    if (modo === 'lenta') return new Promise(ok => reloj(() => ok(resp()), ms));
    return Promise.resolve(resp()); };
  return f;
}
function cargar(cajas, fetchFn) {
  globalFetch = fetchFn; const oy = {};
  const self = { registration: { scope: SCOPE }, addEventListener: (t, fn) => { oy[t] = fn; }, skipWaiting: async () => {}, clients: { claim: async () => {}, matchAll: async () => [] }, location: new URL(SWURL) };
  self.self = self;
  new Function('self', 'caches', 'fetch', 'location', 'setTimeout', 'clients', SW)(self, cajas, fetchFn, new URL(SWURL), reloj, self.clients);
  return oy;
}
async function evento(oy, tipo, extra = {}) {
  if (!oy[tipo]) return undefined;
  const pend = []; let resp;
  const e = Object.assign({ waitUntil: p => pend.push(Promise.resolve(p)), respondWith: p => { resp = p; } }, extra);
  try { oy[tipo](e); } catch (err) { return 'ERROR'; }
  let r; try { r = await resp; } catch (err) { r = 'ERROR'; }
  for (let i = 0; i < 4; i++) await Promise.allSettled(pend);
  await new Promise(ok => setTimeout(ok, 30));
  return r;
}
const nav = (oy, u = SCOPE) => evento(oy, 'fetch', { request: { method: 'GET', url: u, mode: 'navigate', headers: new Headers() } });
const muestra = async r => { if (!r || r === 'ERROR' || !(r instanceof Response) || r.type === 'error') return 'ERR_FAILED'; if (r.status >= 300 && r.status < 400) return 'redirige'; let t = ''; try { t = await r.text(); } catch (e) { return 'ERR_FAILED (cuerpo ya leído)'; } return r.status + (t.includes('red:') ? ' red' : t.includes('copia:') ? ' copia' : ' página propia'); };
async function instalada(c) { const oy = cargar(c, red('ok', 0, 'copia:')); await evento(oy, 'install'); await evento(oy, 'activate'); await nav(oy); return oy; }
let fallas = 0; const P = (n, ok, d) => { if (!ok) fallas++; console.log((ok ? 'OK    ' : 'FALLA ') + n + ' → ' + d); };
(async () => {
  { const c = almacen(); await instalada(c); const oy = cargar(c, red('caida')); const m = await muestra(await nav(oy)); P('con copia y sin red abre la copia', m === '200 copia', m); }
  { const c = almacen(); await instalada(c); c.cajas.clear(); const oy = cargar(c, red('caida')); const m = await muestra(await nav(oy)); P('sin copia y sin red: nunca ERR_FAILED', m !== 'ERR_FAILED', m); }
  { const c = almacen(); await instalada(c); c.cajas.clear(); const oy = cargar(c, red('lenta', 6000)); const m = await muestra(await nav(oy)); P('sin copia y red lenta: abre', m === '200 red', m); }
  { const c = almacen(); await instalada(c); c.cajas.clear(); const oy = cargar(c, red('ok', 0, 'copia:')); await nav(oy);
    const oy2 = cargar(c, red('caida')); const m = await muestra(await nav(oy2)); P('copia borrada: se arma sola y luego abre sin red', m === '200 copia', m); }
  { const oy = cargar(almacen({ rota: true }), red('caida')); const m = await muestra(await nav(oy)); P('almacenamiento roto y sin red: nunca ERR_FAILED', m !== 'ERR_FAILED', m);
    const oy2 = cargar(almacen({ rota: true }), red('ok')); const m2 = await muestra(await nav(oy2)); P('almacenamiento roto con red: abre', m2 === '200 red', m2); }
  { const c = almacen(); await instalada(c); const oy = cargar(c, red('redirige')); const m = await muestra(await nav(oy, SCOPE + 'x')); P('red que redirige: no ERR_FAILED', m === 'redirige', m); }
  { const c = almacen(); const otras = { 'gamehub-abc': ORIGEN + '/gamehub/docs/', 'ghwiki-abc': ORIGEN + '/gamehub/docs/wiki/', 'elite-sport-abc': ORIGEN + '/elite-sport/', 'tmd-abc': ORIGEN + '/trotamundos/', 'fotos-tmd': ORIGEN + '/trotamundos/fotos/a.jpg', 'lp-2020': ORIGEN + '/la-planilla/', 'lp-fonts': 'https://fonts.gstatic.com/x', 'cubo-3d': ORIGEN + '/cubo/', 'assets': ORIGEN + '/coach/models/a', 'shell-otro': ORIGEN + '/otra-app/', 'tp-shell-abc': ORIGEN + '/teleprompter/', 'coach-shell-abc': ORIGEN + '/coach/' };
    for (const [n, u] of Object.entries(otras)) if (!u.startsWith(SCOPE)) (await c.open(n)).put(u, new Response('x'));
    const antes = [...c.cajas.keys()]; await instalada(c); const borradas = antes.filter(n => !c.cajas.has(n));
    P('al actualizarse no borra copias de las otras apps', borradas.length === 0, borradas.length ? 'borró ' + borradas.join(', ') : 'intactas (' + antes.length + ')'); }
  console.log(fallas ? fallas + ' fallas' : 'OK todo');
  process.exit(fallas ? 1 : 0);
})();
