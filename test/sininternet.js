// JUGAR SIN INTERNET: se abre GameHub una vez con wifi, se corta la red de verdad (el servidor deja de responder) y se usa todo.
// Uso: node test/sininternet.js      (levanta su propio servidor, con las mismas carpetas de GitHub Pages: /gamehub/docs/…)
//  1. la primera visita guarda los 5 juegos y la wiki completa, sin haber abierto la wiki   2. sin red: portada, los 5 juegos, torneo, aviso en «En línea»,
//     TODAS las páginas de la wiki con TODAS sus fotos, el buscador y las direcciones cortas   3. sale una versión nueva: solo se baja lo que cambió
//  4. con datos móviles la wiki espera permiso   5. quien venía de la versión anterior conserva su progreso y no vuelve a bajar lo que ya tenía
//  6. si la instalación se corta a medias, sigue donde iba   7. si el servidor entrega algo de la versión anterior, se nota y se corrige
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto'), { execSync } = require('child_process');
const RAIZ = path.join(__dirname, '..'), T = { html: 'text/html; charset=utf-8', js: 'application/javascript', json: 'application/json', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', ico: 'image/x-icon', woff2: 'font/woff2', ttf: 'font/ttf', webmanifest: 'application/manifest+json' };
let caido = false, pide = [], tapa = {}, atrasado = {}, lee = null, muere = null; // atrasado: ruta → contenido viejo, salvo que se pida con ?baja (como un CDN que no se ha enterado) · tapa: ruta → otro contenido · lee: otra carpeta · muere: ruta → sí/no responde
const srv = http.createServer((q, s) => {
  const u = new URL(q.url, 'http://x'); let f = decodeURIComponent(u.pathname).replace(/^\/gamehub\//, ''); if (f === '' || f.endsWith('/')) f += 'index.html';
  if (caido || (muere && muere(f))) return q.socket.destroy();
  const p = path.join(lee || RAIZ, f); if (!u.pathname.startsWith('/gamehub/') || !(f in tapa || (fs.existsSync(p) && fs.statSync(p).isFile()))) { s.writeHead(404); return s.end('no'); }
  const b = f in atrasado && !u.searchParams.has('baja') ? atrasado[f] : f in tapa ? tapa[f] : fs.readFileSync(p); pide.push(f + u.search); s.writeHead(200, { 'content-type': T[f.split('.').pop()] || 'application/octet-stream', 'content-length': b.length, 'cache-control': 'max-age=600' }); s.end(b);
}).listen(0, '127.0.0.1');
const wait = ms => new Promise(r => setTimeout(r, ms)), leeJ = f => JSON.parse(fs.readFileSync(path.join(RAIZ, f), 'utf8'));
let fallas = 0; const P = (n, ok, d = '') => { if (!ok) fallas++; console.log((ok ? 'OK    ' : 'FALLA ') + n + (d !== '' ? ' → ' + d : '')); };
(async () => {
  await wait(100); const SITIO = `http://localhost:${srv.address().port}/gamehub/`, U = SITIO + 'docs/', NJ = Object.keys(leeJ('docs/sin-internet.json').archivos).length, NW = Object.keys(leeJ('docs/wiki/sin-internet.json').archivos).length;
  const b = await chromium.launch({ args: ['--disable-gpu'] }), errs = [];
  const nuevo = async cel => { const c = await b.newContext({ viewport: { width: 480, height: 270 } }); await c.addInitScript(() => { try { localStorage.setItem('vtg_gq', '0'); } catch (e) { /* nada */ } }); if (cel) await c.addInitScript(() => Object.defineProperty(navigator, 'connection', { value: Object.assign(new EventTarget(), { type: 'cellular', saveData: false }) })); return c; };
  const abre = async (c, u = U) => { const p = await c.newPage(); p.on('pageerror', e => errs.push(e.message)); await p.goto(u); return p; };
  const est = p => p.evaluate(() => { const s = GAMEHUB.Sin; return { j: s.J.estado, jn: s.J.hechos, w: s.W.estado, wn: s.W.hechos, listo: s.listo() }; });
  const hasta = async (p, fn, ms = 90000) => { const t = Date.now(); let s; do { s = await est(p); if (fn(s)) return s; await wait(300); } while (Date.now() - t < ms); return s; };
  const corta = async (c, si) => { caido = si; if (si) srv.closeAllConnections(); await c.setOffline(si); };
  try {
    // 1
    let c = await nuevo(), p = await abre(c), s = await hasta(p, x => x.listo);
    P('primera visita: todo guardado, sin abrir la wiki', s.listo && s.jn === NJ && s.wn === NW, `juegos ${s.jn}/${NJ}, wiki ${s.wn}/${NW}`);
    P('…sin bajar los juegos dos veces', pide.filter(x => /^docs\/games\//.test(x)).length === 5, pide.filter(x => /^docs\/games\//.test(x)).length + ' pedidos');
    // 2
    pide = []; await corta(c, true); await p.reload(); await wait(1500);
    P('sin red: abre la portada', await p.evaluate(() => document.querySelectorAll('.slice').length === 5));
    P('sin red: las fotos de la portada se ven', await p.evaluate(async () => { const l = GAMEHUB.GAMES.flatMap(g => g.shots.map(x => `assets/shots/${x}.jpg`)); return (await Promise.all(l.map(async f => { const i = new Image(); i.src = f; try { await i.decode(); return true; } catch (e) { return false; } }))).every(Boolean); }));
    const abiertos = []; for (const id of ['tira-y-afloja', 'ventolera', 'sortilegio', 'vertigo', 'babel']) { await p.evaluate(id => GAMEHUB.Launcher.open(id), id); try { await p.waitForSelector('#stage.ready', { timeout: 120000 }); abiertos.push(id); } catch (e) { /* no abrió */ } await p.evaluate(() => GAMEHUB.Launcher.close()); await wait(500); }
    P('sin red: abren los 5 juegos', abiertos.length === 5, abiertos.join(', '));
    await p.evaluate(() => GAMEHUB.go('torneo')); await wait(300); P('sin red: el torneo', await p.evaluate(() => document.querySelector('#v-torneo').textContent.length > 100));
    await p.evaluate(() => GAMEHUB.go('online')); await wait(300); P('sin red: En línea explica que no hay internet', await p.evaluate(() => { const n = document.querySelector('#on-sinred'); return !!n && !n.hidden; }));
    await p.evaluate(() => GAMEHUB.go('ajustes')); await wait(600); P('sin red: Ajustes dice que está listo', await p.evaluate(() => /LISTO/.test(document.querySelector('#sinred').textContent)));
    const w = await abre(c, U + 'wiki/?desde=gamehub#/gamehub'); await w.waitForSelector('.cuerpo, article, h1', { timeout: 15000 }); await wait(600);
    const r = await w.evaluate(async () => {
      const urls = __wiki.IX.docs.filter(d => !d.p).map(d => d.u), malas = new Set(), vistas = new Set(); let vacias = [];
      const prueba = async src => { if (vistas.has(src)) return; vistas.add(src); const i = new Image(); i.src = src; try { await i.decode(); } catch (e) { malas.add(src); } };
      for (const u of ['', ...urls]) { location.hash = '#/' + u; await new Promise(x => setTimeout(x, 45)); const m = document.querySelector('#contenido'); if (!m || m.textContent.trim().length < 60 || /Sin conexión|No se pudo/.test(m.textContent)) vacias.push(u); await Promise.all([...m.querySelectorAll('img')].map(i => prueba(i.src))); }
      return { n: urls.length, fotos: vistas.size, malas: [...malas], vacias, busca: __wiki.search('bengalas').list.length }; });
    P(`sin red: las ${r.n} páginas de la wiki`, !r.vacias.length, r.vacias.slice(0, 5).join(', ')); P(`sin red: sus ${r.fotos} fotos`, r.fotos > 200 && !r.malas.length, r.malas.slice(0, 4).join(', ')); P('sin red: el buscador', r.busca > 0);
    await w.goto(SITIO + '?sala=ABCDE#online'); await wait(800); P('sin red: la dirección corta de GameHub', /\/docs\/.*sala=ABCDE.*#online/.test(w.url()), w.url().replace(SITIO, '…/'));
    await w.goto(SITIO + 'wiki/#/sortilegio'); await wait(800); P('sin red: la dirección corta de la wiki', w.url().startsWith(U + 'wiki/') && w.url().endsWith('#/sortilegio'), w.url().replace(SITIO, '…/'));
    await w.close(); P('de verdad no hubo red', !pide.length, pide.length + ' pedidos');
    // 3
    await corta(c, false); await p.close(); const jw = leeJ('docs/wiki/sin-internet.json'), una = Object.keys(jw.archivos).find(f => /^img\/sortilegio\//.test(f)), otra = fs.readFileSync(path.join(RAIZ, 'docs/wiki', Object.keys(jw.archivos).find(f => /^img\/ventolera\//.test(f))));
    const h0 = jw.archivos[una][0], h1 = crypto.createHash('sha1').update(otra).digest('hex').slice(0, 12); jw.v += 'x'; jw.archivos[una] = [h1, otra.length];
    tapa = { ['docs/wiki/' + una]: otra, 'docs/wiki/sin-internet.json': Buffer.from(JSON.stringify(jw)), 'docs/wiki/sw.js': Buffer.from(fs.readFileSync(path.join(RAIZ, 'docs/wiki/sw.js'), 'utf8').replace(h0, h1)) }; pide = [];
    p = await abre(c); await wait(4500); s = await hasta(p, x => x.listo); await wait(1000);
    const bajo = pide.filter(x => /^docs\/(wiki|games|assets)\//.test(x) && !/sw\.js|sin-internet\.json/.test(x)); P('wiki nueva: solo se baja lo que cambió', s.listo && bajo.length === 1 && bajo[0].includes(una), bajo.join(', '));
    P('…y sin copias viejas', (await p.evaluate(async f => (await (await caches.open('ghwiki-archivos')).keys()).filter(r => r.url.includes(f)).length, una)) === 1); tapa = {}; await c.close();
    // 4
    c = await nuevo(true); pide = []; p = await abre(c); s = await hasta(p, x => x.j === 'listo' && x.w === 'datos'); await wait(1500);
    P('con datos móviles la wiki espera permiso', s.w === 'datos' && !pide.some(x => x.includes('baja=')), `${s.wn} de ${NW} (los textos)`);
    await p.evaluate(() => GAMEHUB.go('ajustes')); await p.click('[data-sin=datos]'); s = await hasta(p, x => x.listo); P('…y al dárselo se completa', s.listo); await c.close();
    // 5
    const V = process.env.VIEJA || 'cb6f3eb', dir = fs.mkdtempSync('/tmp/gh-vieja-'); let hay = true; try { execSync(`git archive ${V} docs index.html wiki/index.html | tar -x -C ${dir}`, { cwd: RAIZ, stdio: 'pipe', shell: '/bin/bash' }); hay = fs.existsSync(dir + '/docs/index.html'); } catch (e) { hay = false; }
    if (!hay) console.log('(sin la versión anterior en este clon: se salta la prueba de actualizar)');
    else {
      lee = dir; c = await nuevo(); p = await abre(c); await p.evaluate(() => navigator.serviceWorker.ready); await p.evaluate(() => localStorage.setItem('srt_camp', JSON.stringify({ done: [1, 2] }))); let q = await abre(c, U + 'wiki/#/sortilegio'); await wait(3500); await q.reload(); await wait(2500);
      const tenia = await q.evaluate(async () => (await (await caches.open((await caches.keys()).find(k => k.startsWith('ghwiki-')))).keys()).filter(r => r.url.includes('/img/sortilegio/')).length); await q.close(); await p.close();
      lee = null; pide = []; p = await abre(c); s = await hasta(p, x => x.listo); await wait(1000); const re = pide.filter(x => /img\/sortilegio\//.test(x)).length, total = Object.keys(leeJ('docs/wiki/sin-internet.json').archivos).filter(f => /^img\/sortilegio\//.test(f)).length;
      P('viene de la versión anterior: queda completa', s.listo); P('…aprovecha lo que ya tenía de la wiki', tenia > 0 && re <= total - tenia, `tenía ${tenia} fotos, bajó ${re} de ${total}`);
      P('…y de los juegos', !pide.some(x => /^docs\/games\//.test(x)), pide.filter(x => /^docs\/games\//.test(x)).join(', ')); P('…con su progreso', await p.evaluate(() => localStorage.getItem('srt_camp') === JSON.stringify({ done: [1, 2] })));
      P('…sin cajas viejas', (await p.evaluate(async () => (await caches.keys()).filter(k => /^(gamehub|ghwiki)-/.test(k)))).length === 2); await c.close(); fs.rmSync(dir, { recursive: true, force: true });
    }
    // 6
    c = await nuevo(); pide = []; let n = 0; muere = f => /^docs\/games\/(vertigo|babel)/.test(f) || (/^docs\/assets\/shots/.test(f) && ++n > 12); p = await abre(c); await wait(4000); const primero = pide.filter(x => /^docs\/games\//.test(x)).map(x => x.split('?')[0]); await p.close(); muere = null; pide = []; p = await abre(c); s = await hasta(p, x => x.listo); const segundo = pide.filter(x => /^docs\/games\//.test(x)).map(x => x.split('?')[0]);
    P('instalación cortada a medias: sigue donde iba', s.listo && primero.length === 3 && !segundo.some(x => primero.includes(x)), `primero ${primero.length} juegos, después ${segundo.length}`); await c.close();
    // 7
    atrasado = { 'docs/wiki/datos/sortilegio.json': Buffer.from('{"viejo":1}'), 'docs/assets/shots/tya-bus.jpg': Buffer.from('foto vieja') }; c = await nuevo(); p = await abre(c); s = await hasta(p, x => x.listo); atrasado = {};
    P('el servidor dio archivos viejos: se notan y se bajan bien', await p.evaluate(async () => { const c = await caches.open('ghwiki-archivos'), k = (await c.keys()).find(r => r.url.includes('datos/sortilegio.json')), g = await caches.open((await caches.keys()).find(x => x.startsWith('gamehub-'))), f = (await g.keys()).find(r => r.url.includes('tya-bus')); return !('viejo' in await (await c.match(k)).json()) && (await (await g.match(f)).arrayBuffer()).byteLength > 1000; })); await c.close();
  } catch (e) { P('la prueba se cayó', false, e.message); }
  P('sin errores de la página', !errs.length, errs.slice(0, 3).join(' | '));
  await b.close(); srv.close(); srv.closeAllConnections(); console.log(fallas ? fallas + ' fallas' : 'OK todo'); process.exit(fallas ? 1 : 0);
})();
