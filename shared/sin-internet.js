// =========================================================================
// SIN INTERNET — baja y guarda en el aparato TODO lo que una app necesita, para usarla en modo avión.
// Lo usan la portada de GameHub, la wiki y Trotamundos (allá es una copia: src/js/85-sininternet-motor.js).
//   · Cada carpeta publicada trae un sin-internet.json que arma su build.js: { v, caja, archivos: { ruta: [huella, bytes] } }.
//   · Cada archivo se guarda con su huella (…?h=huella): cuando sale una versión nueva solo se baja lo que cambió.
//   · Se comprueba la huella de lo que llega: nada queda guardado a medias, ni dañado, ni cambiado por la página de un wifi con clave.
//   · Si se corta la red o se cierra la app, sigue donde iba. Con dos pestañas abiertas baja una sola.
// El service worker de cada app es el que entrega estas copias; aquí solo se bajan y se cuentan.
// =========================================================================
const SinInternet = (() => {
  'use strict';
  const espera = ms => new Promise(ok => setTimeout(ok, ms));
  const sePuede = (() => { try { return typeof caches !== 'undefined' && !!(window.crypto && crypto.subtle) && 'serviceWorker' in navigator; } catch (e) { return false; } })();
  const huella = async buf => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1', buf)), x => x.toString(16).padStart(2, '0')).join('').slice(0, 12);
  // 'sin' (no hay) · 'datos' (celular o ahorro de datos) · 'wifi' · 'nose' (iPhone y computadores no lo dicen)
  function red() {
    if (navigator.onLine === false) return 'sin';
    const c = navigator.connection || {};
    if (c.saveData || c.type === 'cellular') return 'datos';
    return c.type === 'wifi' || c.type === 'ethernet' ? 'wifi' : 'nose';
  }
  const mb = b => b <= 0 ? '0 MB' : b < 1e6 ? '1 MB' : Math.round(b / 1e6) + ' MB';
  // el service worker que manda en esta página ya debe entender «?baja» (uno viejo guardaría cada archivo dos veces)
  const pregunta = (sw, msg, ms) => new Promise(ok => {
    const c = new MessageChannel(), t = setTimeout(() => ok(null), ms);
    c.port1.onmessage = e => { clearTimeout(t); ok(e.data); };
    try { sw.postMessage(msg, [c.port2]); } catch (e) { clearTimeout(t); ok(null); }
  });
  async function swListo() {
    for (let i = 0; i < 30; i++) {
      const sw = navigator.serviceWorker.controller; if (!sw) return true;
      if (await pregunta(sw, { tipo: 'hola' }, 2500)) return true;
      await espera(1500);
    }
    return false;
  }

  /* o = { id, base, grupo(ruta) → nombre, quiere(ruta) → bool, permiso() → null | 'datos' | 'juego' | …, ocupado() → bool, hilos, limpia, marca }
     marca: llave de localStorage para revisar una vez por versión lo que el service worker guardó por su cuenta; sin ella no se revisa
     estado: revisando · listo · falta · bajando · pausa · sinred · datos · juego · espacio · sinlista · nosepuede */
  function paquete(o) {
    const base = new URL(o.base, location.href).href, urlLista = new URL('sin-internet.json', base).href, hilos = o.hilos || 5;
    const P = { id: o.id, estado: 'revisando', v: null, n: 0, hechos: 0, bytes: 0, bytesHechos: 0, grupos: {} };
    let L = null, fresca = false, faltan = [], corriendo = null, otraVez = false, parar = false, aPausa = false, intento = 0, reloj = 0, tAviso = 0, espAviso = 0;
    const subs = [], abortos = new Set();
    function avisar(ya) {
      const now = Date.now();
      if (!ya && now - tAviso < 200) { if (!espAviso) espAviso = setTimeout(() => { espAviso = 0; avisar(true); }, 220); return; }
      tAviso = now; subs.forEach(f => { try { f(P); } catch (e) { /* nada */ } });
    }
    const pon = e => { const cambio = P.estado !== e; P.estado = e; avisar(cambio); };
    const clave = f => new URL(f + '?h=' + L.archivos[f][0], base).href;

    // la lista de lo que hay que tener: la publicada; sin red, la última que se guardó
    async function leerLista() {
      fresca = false;
      const c = new AbortController(), t = setTimeout(() => c.abort(), 12000);
      try {
        const r = await fetch(urlLista, { cache: 'no-store', signal: c.signal });
        if (r.ok && !r.redirected) {
          const txt = await r.text(), j = JSON.parse(txt);
          if (j && j.archivos && j.caja) {
            L = j; fresca = true;
            try { await (await caches.open(j.caja)).put(urlLista, new Response(txt, { headers: { 'Content-Type': 'application/json' } })); } catch (e) { /* sin espacio */ }
          }
        }
      } catch (e) { /* sin red */ } finally { clearTimeout(t); }
      if (!L) try { const r = await caches.match(urlLista); if (r) L = await r.json(); } catch (e) { /* nada */ }
      return !!L;
    }
    async function contar() {
      const hay = new Set((await (await caches.open(L.caja)).keys()).map(r => r.url)), G = {};
      let n = 0, hechos = 0, bytes = 0, bh = 0; const f2 = [];
      for (const f in L.archivos) {
        const g = o.grupo ? o.grupo(f) : 'todo', b = L.archivos[f][1], ya = hay.has(clave(f)), q = G[g] || (G[g] = { n: 0, hechos: 0, bytes: 0, bytesHechos: 0 });
        q.n++; q.bytes += b; if (ya) { q.hechos++; q.bytesHechos += b; }
        if (o.quiere && !o.quiere(f)) continue;
        n++; bytes += b; if (ya) { hechos++; bh += b; } else f2.push(f);
      }
      faltan = f2; Object.assign(P, { v: L.v, n, hechos, bytes, bytesHechos: bh, grupos: G });
    }
    // copias de antes, guardadas sin huella: si son exactamente el archivo de hoy se aprovechan; si no, se botan
    async function rescatar() {
      const c = await caches.open(L.caja);
      for (const r of await c.keys()) {
        if (r.url === urlLista || /[?&]h=/.test(r.url)) continue;
        try {
          const f = r.url.startsWith(base) ? r.url.slice(base.length).split('?')[0] : '', d = L.archivos[f];
          if (d && !(await c.match(clave(f)))) { const x = await c.match(r), t = x.headers.get('Content-Type'), b = await x.arrayBuffer(); if (await huella(b) === d[0]) await c.put(clave(f), new Response(b, { headers: { 'Content-Type': t || 'application/octet-stream' } })); }
          await c.delete(r);
        } catch (e) { return; }
      }
    }
    // con todo lo nuevo ya guardado, se botan las copias de archivos que cambiaron (si la app no tiene quién lo haga)
    async function limpiar() { if (!o.limpia) return; const c = await caches.open(L.caja), sirven = new Set(Object.keys(L.archivos).map(clave)); for (const r of await c.keys()) if (/[?&]h=/.test(r.url) && !sirven.has(r.url)) await c.delete(r); }
    // una vez por versión se lee todo lo guardado y se comprueba: lo que el service worker guardó por su cuenta pudo llegar viejo
    // (recién publicada una versión, el servidor alcanza a dar archivos de la anterior). Lo que no cuadre se bota y se baja de nuevo
    const revisada = () => { if (!o.marca) return true; try { return localStorage.getItem(o.marca) === String(L.v) + '/' + P.n; } catch (e) { return true; } };
    const marcar = () => { if (o.marca) try { localStorage.setItem(o.marca, String(L.v) + '/' + P.n); } catch (e) { /* nada */ } };
    async function sanos() {
      if (!fresca || revisada()) return;
      pon('revisando'); const c = await caches.open(L.caja);
      for (const f in L.archivos) { if (parar) return; if (o.quiere && !o.quiere(f)) continue; const r = await c.match(clave(f)); if (r && await huella(await r.arrayBuffer()) !== L.archivos[f][0]) await c.delete(clave(f)); }
    }
    async function bajar(f, c) {
      const [h] = L.archivos[f]; let r = null, buf = null;
      for (let v = 0; v < 2; v++) {
        const u = new URL(f, base); u.searchParams.set('baja', v ? h + '-' + Date.now().toString(36) : h);
        const ac = new AbortController(), t = setTimeout(() => ac.abort(), 90000); abortos.add(ac);
        try {
          r = await fetch(u.href, { cache: 'no-store', priority: 'low', signal: ac.signal });
          if (r.status === 404) return false;
          if (!r.ok) throw new TypeError('respondió ' + r.status);
          buf = await r.arrayBuffer();
        } finally { clearTimeout(t); abortos.delete(ac); }
        // la segunda vez, una foto que no cuadra se acepta (la cambiaron y la lista todavía no lo sabe); lo demás se deja para después
        if (await huella(buf) === h || (v && /^image\//.test(r.headers.get('Content-Type') || '') && !r.redirected)) {
          await c.put(clave(f), new Response(buf, { headers: { 'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream', 'Content-Length': String(buf.byteLength) } }));
          return true;
        }
      }
      return false;
    }
    const sinEspacio = e => !!e && (e.name === 'QuotaExceededError' || /quota/i.test(e.message || ''));
    async function trabajo() {
      if (!(await swListo())) { pon('falta'); return false; }
      while (o.ocupado && !parar && o.ocupado()) { if (await leerLista()) await contar(); pon('bajando'); await espera(1500); } // el service worker está instalando: él baja lo suyo
      if (!(await leerLista())) { pon(red() === 'sin' ? 'sinred' : 'sinlista'); return false; }
      await rescatar(); await contar();
      let revisado = !fresca;
      if (!faltan.length) { if (revisado) { pon('listo'); return true; } revisado = true; await sanos(); await contar(); }
      try { const s = await navigator.storage.estimate(); if (s && s.quota && s.quota - s.usage < (P.bytes - P.bytesHechos) * 1.05 + 4e6) { pon('espacio'); return false; } } catch (e) { /* no lo dice */ }
      if (faltan.length) pon('bajando');
      const c = await caches.open(L.caja); let cola = [], motivo = null, bajados = 0;
      const hilo = async () => {
        while (cola.length && !motivo) {
          const por = parar ? 'pausa' : o.permiso ? o.permiso() : null; if (por) { motivo = motivo || por; return; }
          const f = cola.shift();
          for (let v = 0; ; v++) {
            try {
              if (await bajar(f, c)) { const b = L.archivos[f][1], q = P.grupos[o.grupo ? o.grupo(f) : 'todo']; P.hechos++; P.bytesHechos += b; q.hechos++; q.bytesHechos += b; intento = 0; bajados++; avisar(); }
              break;
            } catch (e) {
              if (parar) { motivo = 'pausa'; return; }
              if (sinEspacio(e)) { motivo = 'espacio'; return; }
              if (v >= 2 || red() === 'sin' || motivo) { motivo = motivo || 'sinred'; return; }
              await espera(900 * (v + 1));
            }
          }
        }
      };
      // si mientras bajaba se pidió más (p. ej. también las fotos grandes), sigue de largo
      do {
        cola = faltan.slice(); bajados = 0; await Promise.all(Array.from({ length: hilos }, hilo)); await contar();
        if (!faltan.length && !revisado && !motivo) { revisado = true; bajados = 1; await sanos(); await contar(); if (faltan.length) pon('bajando'); }
      } while (faltan.length && !motivo && bajados);
      if (!faltan.length) { if (fresca) marcar(); await limpiar(); }
      pon(!faltan.length ? 'listo' : motivo || 'falta');
      return !faltan.length;
    }
    // baja todo lo que falte. Si otra pestaña ya lo está bajando, espera y va contando
    function descargar() {
      if (!sePuede) { pon('nosepuede'); return Promise.resolve(false); }
      if (corriendo) { parar = aPausa = false; otraVez = true; return corriendo; } // al terminar mira de nuevo: puede que ahora se quiera más
      parar = aPausa = false; clearTimeout(reloj); pon('bajando');
      const run = async () => {
        if (!navigator.locks) return trabajo();
        let dentro = false; const ver = setInterval(async () => { try { if (!dentro && L) { await contar(); avisar(); } } catch (e) { /* nada */ } }, 2000);
        const ac = new AbortController(); abortos.add(ac);
        try { return await navigator.locks.request('sin-internet-' + o.id, { signal: ac.signal }, () => { dentro = true; clearInterval(ver); abortos.delete(ac); return trabajo(); }); }
        finally { clearInterval(ver); abortos.delete(ac); }
      };
      corriendo = run().catch(e => { pon(parar ? 'pausa' : sinEspacio(e) ? 'espacio' : 'falta'); return false; }).then(ok => { corriendo = null; if (otraVez) { otraVez = false; if (!aPausa) return descargar(); } if (!ok && !aPausa) luego(); return ok; });
      return corriendo;
    }
    // si quedó algo pendiente se vuelve a intentar solo: 8 s, 20 s, 1 min, 5 min…
    function luego() {
      clearTimeout(reloj); if (['espacio', 'listo', 'pausa', 'nosepuede'].includes(P.estado)) return;
      reloj = setTimeout(auto, [8, 20, 60, 300][Math.min(3, intento++)] * 1000);
    }
    // mira cómo está y, si la app lo permite con esta red, baja lo que falte
    async function auto() {
      if (!sePuede) { pon('nosepuede'); return; }
      if (corriendo || aPausa) return;
      try {
        if (!(await leerLista())) { pon(red() === 'sin' ? 'sinred' : 'sinlista'); luego(); return; }
        await contar(); if (corriendo) return;
        if (!faltan.length && (!fresca || revisada())) { pon('listo'); return; }
        const por = o.permiso ? o.permiso() : null; if (por) { pon(por); return; }
        if (red() === 'sin') { pon('sinred'); return; }
        descargar();
      } catch (e) { pon('falta'); }
    }
    if (sePuede) {
      addEventListener('online', () => { intento = 0; setTimeout(auto, 1200); });
      addEventListener('offline', () => { if (!corriendo && P.estado !== 'listo') pon('sinred'); });
      document.addEventListener('visibilitychange', () => { if (!document.hidden && P.estado !== 'listo') setTimeout(auto, 800); });
      try { navigator.connection.addEventListener('change', () => { if (P.estado !== 'listo') setTimeout(auto, 1200); }); } catch (e) { /* no existe */ }
    }
    return Object.assign(P, {
      auto, descargar,
      al(f) { subs.push(f); return () => { const i = subs.indexOf(f); if (i >= 0) subs.splice(i, 1); }; },
      pausar() { parar = aPausa = true; clearTimeout(reloj); abortos.forEach(a => a.abort()); if (!corriendo) pon('pausa'); },
      // borra de este aparato los archivos que cumplan (para liberar espacio)
      async borrar(cual) { if (!L && !(await leerLista())) return; const c = await caches.open(L.caja); for (const r of await c.keys()) { const f = r.url.startsWith(base) ? r.url.slice(base.length).split('?')[0] : ''; if (f && L.archivos[f] && cual(f)) await c.delete(r); } await contar(); pon(faltan.length ? 'falta' : 'listo'); },
      // los archivos que sí están guardados (para jugar sin red solo con lo que hay)
      async guardados() { if (!L && !(await leerLista())) return null; const hay = new Set((await (await caches.open(L.caja)).keys()).map(r => r.url.split('?')[0])); return new Set(Object.keys(L.archivos).filter(f => hay.has(new URL(f, base).href))); },
      get porciento() { return P.bytes ? Math.min(100, Math.floor(100 * P.bytesHechos / P.bytes)) : 0; },
    });
  }
  return { paquete, red, mb, sePuede };
})();
