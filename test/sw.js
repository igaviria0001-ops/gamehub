// Prueba del service worker (docs/sw.js) sin navegador: se le simulan la red y la copia del aparato.
// Lo importante: GameHub NUNCA debe terminar en «No se puede acceder a este sitio · ERR_FAILED» (eso pasa cuando el
// service worker entrega un error o nada). Casos: sin copia y sin red, sin copia y red lenta, con copia y sin red,
// red que redirige, almacenamiento que falla, copia que se vuelve a armar sola, instalar copiando de la versión anterior.
// Uso: node test/sw.js   (VIEJO=ruta/a/otro-sw.js para ver cómo le iba a una versión anterior)
const fs = require('fs'), path = require('path');
const SW = fs.readFileSync(process.env.VIEJO || path.join(__dirname, '..', 'docs', 'sw.js'), 'utf8');
const ORIGEN = 'https://ejemplo.test', SCOPE = ORIGEN + '/gamehub/docs/';
const RAPIDO = 50; // los relojes del service worker corren 50 veces más rápido (4 s → 80 ms)
const reloj = (fn, ms) => setTimeout(fn, ms / RAPIDO);

function almacen({ rota = false } = {}) {
  const cajas = new Map();
  const caja = () => { const m = new Map(); return {
    m, async match(req, o = {}) { const u = typeof req === 'string' ? new URL(req, SCOPE).href : req.url; if (m.has(u)) return m.get(u).clone(); if (o.ignoreSearch) { const b = u.split('?')[0]; for (const [k, v] of m) if (k.split('?')[0] === b) return v.clone(); } },
    async put(req, r) { const u = typeof req === 'string' ? req : req.url; m.set(u, r.clone ? r.clone() : r); },
    async keys() { return [...m.keys()].map(url => ({ url })); } }; };
  return { cajas,
    async open(n) { if (rota) throw new Error('almacenamiento roto'); if (!cajas.has(n)) cajas.set(n, caja()); return cajas.get(n); },
    async keys() { if (rota) throw new Error('almacenamiento roto'); return [...cajas.keys()]; },
    async delete(n) { return cajas.delete(n); },
    async match(req, o) { if (rota) throw new Error('almacenamiento roto'); for (const c of cajas.values()) { const r = await c.match(req, o); if (r) return r; } } };
}
// red simulada: modo 'ok' | 'caida' | 'lenta' (tarda ms) | 'nunca' | 'redirige'
function red(modo, ms = 6000, marca = 'red:') {
  const pedidos = [];
  const f = (req) => { const u = typeof req === 'string' ? req : req.url; pedidos.push(u);
    const resp = () => { const r = new Response('<!doctype html><title>GameHub</title>' + marca + u, { status: 200, headers: { 'Content-Type': 'text/html' } });
      if (modo === 'redirige') Object.defineProperty(r, 'redirected', { value: true }), Object.defineProperty(r, 'url', { value: u + 'final/' }); return r; };
    if (modo === 'caida') return Promise.reject(new TypeError('Failed to fetch'));
    if (modo === 'nunca') return new Promise(() => {});
    if (modo === 'lenta') return new Promise(ok => reloj(() => ok(resp()), ms));
    return Promise.resolve(resp()); };
  f.pedidos = pedidos; return f;
}
function cargar(cajas, fetchFn) {
  const oyentes = {};
  const self = { registration: { scope: SCOPE }, addEventListener: (t, fn) => { oyentes[t] = fn; }, skipWaiting: async () => {}, clients: { claim: async () => {} } };
  new Function('self', 'caches', 'fetch', 'location', 'setTimeout', SW)(self, cajas, fetchFn, new URL(SCOPE), reloj);
  return oyentes;
}
async function evento(oy, tipo, extra = {}) {
  const pend = []; let resp;
  const e = Object.assign({ waitUntil: p => pend.push(p), respondWith: p => { resp = p; } }, extra);
  oy[tipo](e);
  let r; try { r = await resp; } catch (err) { r = 'ERROR'; }
  await Promise.allSettled(pend); await Promise.allSettled(pend); // waitUntil puede agregar más mientras tanto
  return r;
}
const nav = (oy, u = SCOPE) => evento(oy, 'fetch', { request: { method: 'GET', url: u, mode: 'navigate' } });
// lo que vería la persona: ERR_FAILED si llega un error, nada, o Response.error()
const muestra = async r => { if (!r || r === 'ERROR' || !(r instanceof Response) || r.type === 'error') return 'ERR_FAILED'; if (r.status >= 300 && r.status < 400) return 'va a ' + r.headers.get('Location'); const t = await r.text(); return r.status + (t.includes('Ahora no hay conexión') ? ' página sin red' : t.includes('red:') ? ' desde la red' : t.includes('copia:') ? ' desde la copia' : ' ???'); };

async function instalada(cajas, fetchFn) { const oy = cargar(cajas, fetchFn); await evento(oy, 'install'); await evento(oy, 'activate'); return oy; }
let fallas = 0;
const prueba = (nombre, obtenido, esperado) => { const ok = esperado instanceof RegExp ? esperado.test(obtenido) : obtenido === esperado; if (!ok) fallas++; console.log((ok ? 'OK    ' : 'FALLA ') + nombre + ' → ' + obtenido + (ok ? '' : '  (se esperaba ' + esperado + ')')); };

(async () => {
  // 1. sin copia (borrada) y sin red
  { const c = almacen(); await instalada(c, red('ok', 0, 'copia:')); c.cajas.clear(); const oy = cargar(c, red('caida'));
    prueba('Sin copia y sin red: GameHub muestra su página, no ERR_FAILED', await muestra(await nav(oy)), '503 página sin red'); }
  // 2. sin copia y red lenta (6 s): espera a la red
  { const c = almacen(); await instalada(c, red('ok', 0, 'copia:')); c.cajas.clear(); const oy = cargar(c, red('lenta', 6000));
    prueba('Sin copia y red lenta (6 s): espera y abre', await muestra(await nav(oy)), '200 desde la red'); }
  // 3. sin copia y red que nunca contesta: su página (no se queda colgado para siempre)
  { const c = almacen(); await instalada(c, red('ok', 0, 'copia:')); c.cajas.clear(); const oy = cargar(c, red('nunca'));
    prueba('Sin copia y red que no contesta: su página', await muestra(await nav(oy)), '503 página sin red'); }
  // 4. con copia y sin red: la copia (igual que antes)
  { const c = almacen(); await instalada(c, red('ok', 0, 'copia:')); const oy = cargar(c, red('caida'));
    prueba('Con copia y sin red: abre la copia', await muestra(await nav(oy)), '200 desde la copia');
    prueba('Con copia y sin red, con código de sala: abre la copia', await muestra(await nav(oy, SCOPE + '?sala=ABCD')), '200 desde la copia'); }
  // 5. con copia y red lenta: la copia a los 4 s (igual que antes)
  { const c = almacen(); await instalada(c, red('ok', 0, 'copia:')); const oy = cargar(c, red('lenta', 9000));
    prueba('Con copia y red lenta: abre la copia', await muestra(await nav(oy)), '200 desde la copia'); }
  // 6. con red: siempre lo más nuevo (igual que antes)
  { const c = almacen(); await instalada(c, red('ok', 0, 'copia:')); const oy = cargar(c, red('ok'));
    prueba('Con red: abre lo más nuevo de la red', await muestra(await nav(oy)), '200 desde la red'); }
  // 7. red que redirige (p. ej. una carpeta sin «/» al final): al navegador se le manda la dirección final
  { const c = almacen(); await instalada(c, red('ok', 0, 'copia:')); const oy = cargar(c, red('redirige'));
    prueba('Red que redirige: el navegador va a la dirección final', await muestra(await nav(oy, SCOPE + 'prueba')), /^va a https:\/\/ejemplo\.test\/gamehub\/docs\/pruebafinal\/$/); }
  // 8. almacenamiento del aparato que falla
  { const c = almacen(); const oy = cargar(Object.assign(almacen({ rota: true })), red('caida'));
    prueba('Almacenamiento roto y sin red: su página', await muestra(await nav(oy)), '503 página sin red');
    const oy2 = cargar(almacen({ rota: true }), red('lenta', 6000));
    prueba('Almacenamiento roto y red lenta: abre', await muestra(await nav(oy2)), '200 desde la red');
    const oy3 = cargar(almacen({ rota: true }), red('ok'));
    const r = await evento(oy3, 'fetch', { request: { method: 'GET', url: SCOPE + 'games/sortilegio.html', mode: 'cors' } });
    prueba('Almacenamiento roto: el juego se baja de la red', await muestra(r), '200 desde la red'); void c; }
  // 9. si borran la copia, se vuelve a armar sola con la primera visita con internet
  { const c = almacen(); const oy0 = await instalada(c, red('ok', 0, 'copia:')); void oy0; const nombre = [...c.cajas.keys()][0], total = c.cajas.get(nombre).m.size;
    c.cajas.clear(); const oy = cargar(c, red('ok', 0, 'copia:')); await nav(oy);
    const ahora = c.cajas.get(nombre) ? c.cajas.get(nombre).m.size : 0;
    prueba('Copia borrada: se vuelve a armar sola (' + total + ' archivos)', String(ahora), String(total));
    const oy2 = cargar(c, red('caida'));
    prueba('…y después abre sin internet', await muestra(await nav(oy2)), '200 desde la copia');
    const r = await evento(oy2, 'fetch', { request: { method: 'GET', url: SCOPE + 'games/sortilegio.html', mode: 'cors' } });
    prueba('…y los juegos también abren sin internet', await muestra(r), '200 desde la copia'); }
  // 10. instalar una versión nueva copia de la anterior lo que no cambió (no gasta datos)
  { const c = almacen(); await instalada(c, red('ok', 0, 'copia:')); const viejo = [...c.cajas.keys()][0]; const k = [...c.cajas.get(viejo).m.keys()];
    c.cajas.set('gamehub-otra', c.cajas.get(viejo)); c.cajas.delete(viejo); const f = red('caida');
    const oy = cargar(c, f); await evento(oy, 'install'); await evento(oy, 'activate');
    prueba('Versión nueva: copia lo que no cambió, sin bajar nada', String(f.pedidos.length) + ' pedidos, ' + c.cajas.get(viejo).m.size + ' archivos', '0 pedidos, ' + k.length + ' archivos');
    prueba('…y borra solo la copia vieja de GameHub', [...c.cajas.keys()].join(','), viejo); }
  // 11. lo de otras apps del mismo sitio no se toca
  { const c = almacen(); (await c.open('shell-teleprompter')).put(ORIGEN + '/teleprompter/', new Response('x')); await instalada(c, red('ok', 0, 'copia:'));
    prueba('Copias de otras apps del mismo sitio: intactas', String(c.cajas.has('shell-teleprompter')), 'true'); }
  console.log(fallas ? fallas + ' fallas' : 'OK: el service worker nunca termina en ERR_FAILED');
  process.exit(fallas ? 1 : 0);
})();
