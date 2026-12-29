/* Wiki de GameHub — página de una sola hoja: inicio, portada de cada juego, artículos, buscador y vistas previas. */
(() => {
  const VER = '__VER__';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const main = $('#contenido'), riel = $('#riel');
  let IX = null, JBY = {}, VOCAB = [], ARTS = [], PAGES = {}, N = 1;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ================= buscador: misma normalización que wiki/build.js ================= */
  const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ñ/g, 'n');
  const STOP = new Set('a al algo alguna alguno algunos ante antes asi aun aunque bajo cada como con contra cual cuales cuando de del desde donde dos e el ella ellas ellos en entre era eres es esa ese eso esta este esto estos fue ha hace hacen hacer hay la las le les lo los mas me mi mis muy nada ni no nos o otra otro para pero poco por porque que quien se sea segun ser si sin sobre solo son su sus tambien te tiene tienen todo todos tu tus un una uno unos y ya yo'.split(' '));
  const stem = w => w.length > 4 && /[^aeiou]es$/.test(w) ? w.slice(0, -2) : w.length > 3 && /s$/.test(w) && !/ss$/.test(w) ? w.slice(0, -1) : w;
  const words = s => norm(s).split(/[^a-z0-9]+/).filter(w => w && (w.length > 1 || /\d/.test(w)) && !STOP.has(w)).map(stem);
  // palabras que la gente usa distinto a como se dicen en los juegos
  const SIN_GRUPOS = [
    ['desbloquear', 'desbloqueo', 'ganar', 'consigo', 'conseguir', 'obtener', 'abrir', 'abro', 'sacar', 'saco'],
    ['personaje', 'mago', 'piloto', 'oficio', 'sabor', 'heroe', 'luchador'],
    ['mapa', 'escenario', 'pista', 'arena', 'nivel', 'piso'],
    ['jefe', 'boss', 'jefazo', 'minijefe'],
    ['skin', 'atuendo', 'pintura', 'vestidor', 'hangar', 'garaje', 'ropa', 'aspecto', 'traje', 'disfraz'],
    ['vida', 'blindaje', 'hp', 'salud'],
    ['poder', 'hechizo', 'habilidad', 'especial', 'don', 'ataque'],
    ['control', 'tecla', 'teclado', 'boton', 'mando'],
    ['celular', 'movil', 'telefono', 'tactil', 'android', 'iphone'],
    ['pc', 'computador', 'computadora', 'portatil', 'laptop'],
    ['linea', 'online', 'internet', 'conexion', 'red', 'sala', 'multijugador'],
    ['lag', 'lento', 'trabado', 'traba', 'congela', 'lenta', 'fluido', 'tirones'],
    ['instalar', 'descargar', 'app', 'aplicacion'],
    ['progreso', 'guardado', 'partida', 'perder', 'borro', 'copia'],
    ['logro', 'trofeo', 'medalla', 'insignia'],
    ['campana', 'historia', 'mundo', 'travesia', 'vuelta'],
    ['truco', 'consejo', 'tip', 'estrategia', 'ayuda'],
    ['dificil', 'dificultad', 'facil', 'maquina', 'bot', 'ia'],
    ['amigo', 'jugador', 'cooperativo', 'coop', 'equipo', 'pareja', 'dos'],
    ['torneo', 'campeonato', 'liga', 'copa', 'eliminatoria'],
    ['objeto', 'item', 'caja', 'powerup'],
    ['fusion', 'combinacion', 'combo', 'mezcla'],
  ];
  const SIN = {}; for (const g of SIN_GRUPOS) { const st = g.map(stem); for (const w of st) SIN[w] = (SIN[w] || []).concat(st.filter(x => x !== w)); }
  function dl(a, b, max) { // distancia de edición con trasposiciones (para errores de escritura)
    if (Math.abs(a.length - b.length) > max) return max + 1;
    const n = a.length, m = b.length; let p2 = null, p = Array.from({ length: m + 1 }, (_, j) => j);
    for (let i = 1; i <= n; i++) {
      const c = [i]; let best = i;
      for (let j = 1; j <= m; j++) {
        let v = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (p2 && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, p2[j - 2] + 1);
        c.push(v); if (v < best) best = v;
      }
      if (best > max) return max + 1; p2 = p; p = c;
    }
    return p[m];
  }
  function expand(tk, isLast) {
    const out = new Map(), put = (t, f) => { if ((out.get(t) || 0) < f) out.set(t, f); };
    if (IX.terms[tk]) put(tk, 1);
    for (const s of SIN[tk] || []) if (IX.terms[s]) put(s, 0.55);
    // formas del verbo: «cambié», «gano», «desbloqueo» → la raíz busca «cambiar», «ganar», «desbloquear»
    const raiz = tk.replace(/(ando|iendo|aron|ieron|amos|emos|imos|aste|iste|aban|aba|ian|ia|ar|er|ir|as|es|is|an|en|o|a|e)$/, '');
    if ((raiz.length >= 4 || raiz.length === 3 && tk.length <= 5) && raiz !== tk) { let n = 0; for (const t of VOCAB) if (t !== tk && t.startsWith(raiz) && t.length - raiz.length <= 4) { put(t, 0.6); if (++n > 12) break; } }
    for (const s of SIN[raiz] || []) if (IX.terms[s]) put(s, 0.5);
    if (tk.length >= 2) {
      let n = 0;
      for (const t of VOCAB) if (t.length > tk.length && t.startsWith(tk)) { put(t, (isLast ? 0.85 : 0.7) * Math.max(0.55, 1 - (t.length - tk.length) * 0.04)); if (++n > 40) break; }
    }
    if (tk.length >= 4 && out.size < 3) {
      const max = tk.length >= 7 ? 2 : 1, antes = out.size;
      for (const t of VOCAB) { if (Math.abs(t.length - tk.length) > max || t[0] !== tk[0] && max < 2) continue; const d = dl(tk, t, max); if (d <= max) put(t, d === 1 ? 0.5 : 0.32); }
      if (!antes && out.size) out.fz = true; // solo se encontró por parecido
    }
    return out;
  }
  function search(q, juego) {
    const toks = [...new Set(words(q))]; if (!toks.length) return { list: [], fuzzy: false };
    const isLastOpen = !/\s$/.test(q);
    const sc = new Map(); let fuzzy = false;
    toks.forEach((tk, ti) => {
      const cands = expand(tk, isLastOpen && ti === toks.length - 1); if (!cands.size) return;
      if (cands.fz) fuzzy = true;
      const per = new Map();
      for (const [term, f] of cands) {
        const p = IX.terms[term], df = p.length / 2, idf = Math.log(1 + N / df);
        for (let i = 0; i < p.length; i += 2) { const v = p[i + 1] * f * idf; if ((per.get(p[i]) || 0) < v) per.set(p[i], v); }
      }
      for (const [d, v] of per) { const o = sc.get(d) || { s: 0, h: 0 }; o.s += v; o.h++; sc.set(d, o); }
    });
    const qn = norm(q).trim();
    let list = [...sc].map(([d, o]) => {
      const D = IX.docs[d]; let s = o.s * Math.pow(o.h / toks.length, 2);
      const tn = norm(D.t), tt = words(D.t);
      if (tn === qn || (D.a || []).some(a => norm(a) === qn)) s *= 3;
      else if (qn.length > 3 && (tn.includes(qn) || qn.includes(tn) && tn.length > 3)) s *= 1.6;
      else if (tt.length && tt.length <= 3 && tt.every(w => toks.includes(w))) s *= 2; // todas las palabras del título están en la pregunta
      if (D.p) s *= 0.8; // una sección pesa un poco menos que el artículo entero
      return { d, D, s };
    }).filter(x => !juego || x.D.j === juego).sort((a, b) => b.s - a.s);
    // juntar: las secciones van debajo de su artículo si el artículo también salió
    const top = [], byU = new Map();
    for (const x of list) {
      if (x.D.p) { const par = byU.get(x.D.p); if (par) { if (par.secs.length < 3) par.secs.push(x); continue; } }
      if (top.length >= 40) continue;
      const it = Object.assign(x, { secs: [] }); top.push(it); if (!x.D.p) byU.set(x.D.u, it);
    }
    return { list: top, fuzzy, toks };
  }
  const markRx = toks => toks && toks.length ? new RegExp(`(?<![\\p{L}\\p{N}])(${toks.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})[\\p{L}\\p{N}]*`, 'giu') : null;
  function hi(text, toks) { // resaltar sin tildes de por medio
    const s = esc(text); if (!toks || !toks.length) return s;
    const base = norm(s); let out = '', last = 0; const rx = markRx(toks); let m;
    while ((m = rx.exec(base))) { out += s.slice(last, m.index) + '<mark>' + s.slice(m.index, m.index + m[0].length) + '</mark>'; last = m.index + m[0].length; }
    return out + s.slice(last);
  }

  /* ================= carga ================= */
  // ?desde=<juego> (lo pone el botón ? de GameHub y de cada juego) se guarda en esta pestaña y se quita de la dirección.
  // Así la dirección de cada artículo es exactamente el enlace que se comparte: Chrome le pone el ícono de la wiki.
  // Con una dirección que nunca se abrió, Chrome tomaba el ícono de otra app del mismo sitio (el cubo de Rubik).
  const DESDE = (() => {
    let d = null;
    try {
      const q = new URLSearchParams(location.search);
      d = q.get('desde');
      if (d) { try { sessionStorage.setItem('ghwiki-desde', d); } catch (e) { /* nada */ } }
      else { try { d = sessionStorage.getItem('ghwiki-desde'); } catch (e) { /* nada */ } }
      if (q.has('desde')) { q.delete('desde'); const r = q.toString(); history.replaceState(history.state, '', location.pathname + (r ? '?' + r : '') + location.hash); }
    } catch (e) { /* nada */ }
    return d;
  })();
  async function boot() {
    try { IX = await (await fetch('datos/indice.json?v=' + VER)).json(); }
    catch (e) { main.innerHTML = `<div class="vacio"><h1>Sin conexión</h1><p>No se pudo abrir la wiki. Revisa tu internet y vuelve a intentar.</p><p><button class="btn" onclick="location.reload()">Volver a intentar</button></p></div>`; return; }
    N = IX.docs.length; VOCAB = Object.keys(IX.terms);
    for (const j of IX.meta.juegos) JBY[j.id] = j;
    ARTS = IX.docs.filter(d => !d.p);
    buildRiel(); buildFiltros();
    addEventListener('hashchange', route); route();
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(() => sinInternet()).catch(() => {});
    const desde = DESDE;
    if (desde && JBY[desde]) {
      const b = document.createElement('button'); b.className = 'volver-juego'; b.style.setProperty('--jc', JBY[desde].c1);
      b.textContent = 'Volver a ' + JBY[desde].nombre;
      b.onclick = () => { window.close(); setTimeout(() => { b.remove(); aviso('Cierra esta pestaña para volver al juego'); }, 250); };
      document.body.appendChild(b);
    }
  }
  /* ================= la wiki completa sin internet =================
     Los textos los guarda el service worker; las fotos se bajan aquí (o desde la portada de GameHub) con shared/sin-internet.js.
     Lo que se elige (pausa, usar datos móviles) es lo mismo de Ajustes → Jugar sin internet: gamehub_sinred. */
  function sinInternet() {
    const el = $('#sinred'); if (!el || !SinInternet.sePuede) return;
    const leer = () => { try { return JSON.parse(localStorage.getItem('gamehub_sinred') || '{}') || {}; } catch (e) { return {}; } };
    const poner = o => { try { localStorage.setItem('gamehub_sinred', JSON.stringify(Object.assign(leer(), o))); } catch (e) { /* nada */ } };
    const mb = SinInternet.mb, P = SinInternet.paquete({ id: 'ghwiki', base: './', marca: 'gamehub_sr_wiki', permiso: () => { const c = leer(); return c.pausa ? 'pausa' : SinInternet.red() === 'datos' && !c.datos ? 'datos' : null; } });
    const pintar = () => {
      const f = mb(P.bytes - P.bytesHechos), e = P.estado, b = (k, t) => ` <button class="btn" data-k="${k}">${t}</button>`;
      const txt = { listo: '✓ La wiki completa está guardada en este aparato: funciona sin internet.', bajando: `Guardando la wiki para leerla sin internet… ${P.porciento} %`,
        datos: `Faltan ${f} para leer la wiki completa sin internet.${b('datos', 'Guardar con datos móviles')}`, pausa: `Faltan ${f} para leer la wiki completa sin internet.${b('seguir', 'Guardar')}`, falta: `Faltan ${f} para leer la wiki completa sin internet.${b('seguir', 'Guardar')}`,
        sinred: P.bytes ? `Sin internet: los textos están todos; faltan ${f} de fotos, que se guardan solas al volver la conexión.` : '', espacio: `No cabe en este aparato: libera unos ${f} para guardar las fotos.${b('seguir', 'Intentar de nuevo')}` }[e] || '';
      if (el.dataset.t === txt) return; el.dataset.t = txt; el.innerHTML = txt; el.hidden = !txt;
      $$('[data-k]', el).forEach(x => x.onclick = () => { poner(x.dataset.k === 'datos' ? { datos: true, pausa: false } : { pausa: false }); P.descargar(); });
    };
    P.al(pintar); setTimeout(() => P.auto(), 2500);
    window.__wiki.sin = P;
  }
  async function page(juego) {
    if (PAGES[juego]) return PAGES[juego];
    const r = await fetch(`datos/${juego}.json?v=${IX.ver[juego] || VER}`); return (PAGES[juego] = await r.json());
  }
  const docOf = u => ARTS.find(d => d.u === u);
  const jw = J => J.font === 'Nunito' ? ';--jw:800' : '';
  const jvars = j => { const J = JBY[j] || JBY.gamehub; return `--jc:${J.c1};--jf:'${J.font}'${jw(J)}`; };

  /* ================= riel de juegos (PC) ================= */
  function buildRiel() {
    riel.innerHTML = `<h2>Juegos</h2>` + IX.meta.juegos.map(j => `<a href="#/${j.id}" data-j="${j.id}" style="--c:${j.c1}"><span class="pto"></span>${esc(j.nombre)}</a><div class="sub" data-sub="${j.id}"></div>`).join('');
  }
  function rielOn(juego, url) {
    $$('a[data-j]', riel).forEach(a => a.classList.toggle('on', a.dataset.j === juego && url === juego));
    $$('.sub', riel).forEach(s => {
      if (s.dataset.sub !== juego) { s.innerHTML = ''; return; }
      const grupos = groupsOf(juego);
      s.innerHTML = grupos.map(([g, xs]) => `<a href="#/${xs[0].u}" class="${xs.some(x => x.u === url) ? 'on' : ''}">${esc(g)}</a>`).join('');
    });
  }
  function groupsOf(juego) {
    const m = new Map();
    for (const d of ARTS) if (d.j === juego && d.u !== juego && d.g) { if (!m.has(d.g)) m.set(d.g, []); m.get(d.g).push(d); }
    for (const xs of m.values()) xs.sort((a, b) => a.o - b.o);
    return [...m];
  }

  /* ================= rutas ================= */
  const scrolls = {};
  let curKey = '';
  function route() {
    if (curKey) scrolls[curKey] = scrollY;
    hidePrev();
    const h = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
    const [path, anchor] = h.split('#');
    curKey = path;
    if (!path) return home();
    if (path.startsWith('buscar')) { const q = new URLSearchParams(path.split('?')[1] || '').get('q') || ''; openSearch(q); if (!main.dataset.v) home(); return; }
    const d = docOf(path);
    if (d) return article(d, anchor);
    notFound(path);
  }
  function setTitle(t) { document.title = t ? `${t} · Wiki de GameHub` : 'Wiki de GameHub'; }
  function after(anchor) {
    if (anchor) { const el = document.getElementById(anchor); if (el) { el.scrollIntoView(); return; } }
    window.scrollTo(0, scrolls[curKey] || 0);
  }

  /* ---------- inicio ---------- */
  function home() {
    main.dataset.v = 'inicio'; setTitle(''); rielOn(null, ''); document.body.style.cssText = jvars('gamehub');
    const J = IX.meta.juegos.filter(j => j.id !== 'gamehub');
    const preg = (IX.meta.inicio && IX.meta.inicio.preguntas) || [];
    const tipos = (() => { const m = new Map(); for (const d of ARTS) if (d.k && d.k !== 'Portada') m.set(d.k, (m.get(d.k) || 0) + 1); return [...m].filter(x => x[1] >= 3).sort((a, b) => b[1] - a[1]).slice(0, 14); })();
    const ej = (IX.meta.inicio && IX.meta.inicio.ejemplos) || [];
    main.innerHTML = `<div class="ini">
      <section class="ini-hero">
        <h1>GameHub<small>La wiki de los cinco juegos: personajes, mapas, jefes, trucos y respuestas.</small></h1>
        <button class="ini-busca" data-abrir><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>Escribe lo que quieras saber</button>
        ${ej.length ? `<p class="ini-ej">Prueba con ${ej.map(e => `<button data-q="${esc(e)}">${esc(e)}</button>`).join(', ')}.</p>` : ''}
      </section>
      <section class="mundos" aria-label="Juegos">
        ${[JBY.gamehub, ...J].map(j => `<a class="mundo" href="#/${j.id}" style="--c:${j.c1};--f:'${j.font === 'Nunito' ? 'Bungee' : j.font}'"><img src="${esc(j.shot || 'img/galaxia.jpg')}" alt="" loading="lazy"><i></i><b>${esc(j.nombre)}</b><span>${esc(j.tag || '')}</span></a>`).join('')}
      </section>
      <div class="ini-cols">
        <section class="panel"><h2>Lo que más preguntan</h2><ul class="preg">${preg.map(([t, u]) => { const d = docOf(u.split('#')[0]); const j = d ? JBY[d.j] : JBY.gamehub; return `<li><a href="#/${u}" data-p="${esc(u)}"><i style="--c:${j.c1}"></i>${esc(t)}</a></li>`; }).join('')}</ul></section>
        <div style="display:grid;gap:18px;align-content:start">
          <section class="panel sabias"><h2>¿Sabías que…?</h2><div id="sabias"></div></section>
          <section class="panel"><h2>Explora por tipo</h2><div class="tipos">${tipos.map(([k, n]) => `<a href="#/buscar?q=${encodeURIComponent(k)}" data-tipo="${esc(k)}">${esc(k)}<small>${n}</small></a>`).join('')}</div></section>
        </div>
      </div>
      <p class="cuenta">${ARTS.length} páginas y ${IX.docs.length - ARTS.length} secciones para buscar.</p>
    </div>`;
    sabias();
    $$('[data-tipo]', main).forEach(a => a.onclick = e => { e.preventDefault(); openSearch(a.dataset.tipo, null, true); });
    after();
  }
  function sabias() {
    const box = $('#sabias'); if (!box || !IX.sabias.length) return;
    const [u, s] = IX.sabias[Math.floor(Math.random() * IX.sabias.length)], d = docOf(u), j = d ? JBY[d.j] : JBY.gamehub;
    box.innerHTML = `<p>${esc(s)}</p><div class="de"><a class="tag" style="--jc:${j.c1}" href="#/${u}" data-p="${u}">${esc(d ? d.t : '')}</a><button class="btn" id="otroDato">Otro dato</button></div>`;
    $('#otroDato').onclick = sabias;
  }

  /* ---------- artículo (y portada de cada juego) ---------- */
  async function article(d, anchor) {
    main.dataset.v = 'art'; setTitle(d.t); rielOn(d.j, d.u);
    document.body.style.cssText = jvars(d.j);
    const J = JBY[d.j];
    let P;
    try { P = (await page(d.j))[d.u]; } catch (e) { main.innerHTML = `<div class="vacio"><h1>Sin conexión</h1><p>Esta página todavía no está guardada en tu aparato. Conéctate y vuelve a intentar.</p></div>`; return; }
    if (curKey !== d.u) return; // ya se fue a otra página
    const grupos = groupsOf(d.j);
    const migas = [`<a href="#/">Wiki</a>`, d.u !== d.j ? `<a href="#/${d.j}">${esc(J.nombre)}</a>` : '', d.g && d.u !== d.j ? `<span>${esc(d.g)}</span>` : ''].filter(Boolean).join('<span>›</span>');
    const toc = P.toc.length > 2 ? `<nav class="toc" aria-label="En esta página"><h2>En esta página</h2><ol>${P.toc.map(x => `<li class="n${x.lv}"><a href="#/${d.u}#${x.id}" data-a="${x.id}">${esc(x.t)}</a></li>`).join('')}</ol></nav>` : '';
    const rel = P.rel.map(docOf).filter(Boolean);
    main.innerHTML = `<article class="art">
      ${d.b ? `<div class="banner"><img src="${esc(d.b)}" alt=""></div>` : ''}
      <nav class="migas" aria-label="Estás en">${migas}</nav>
      <header class="art-cab"><h1>${esc(d.t)}</h1>${d.r && d.u !== d.j ? `<p class="lead">${esc(d.r)}</p>` : d.u === d.j ? `<p class="lead">${esc(d.r)}</p>` : ''}
        <div class="art-acc">${d.k && d.k !== 'Portada' ? `<span class="tag">${esc(d.k)}</span>` : `<span class="tag">${esc(J.tag || J.nombre)}</span>`}<button class="btn compartir" id="compartir">Compartir</button></div></header>
      <div class="cols"><div class="cuerpo">${toc ? `<details class="toc-m"><summary>En esta página</summary>${toc}</details>` : ''}${P.f && !fine ? P.f : ''}${P.h}
        ${rel.length ? `<section class="rel"><h2>También te puede servir</h2><div class="cards">${rel.map(cardHTML).join('')}</div></section>` : ''}
      </div><aside class="lado">${fine ? P.f : ''}${toc}</aside></div>
      ${grupos.length ? `<nav class="nav-j" aria-label="Todo ${esc(J.nombre)}"><b><a href="#/${d.j}" style="text-decoration:none">${esc(J.nombre)}</a></b><dl>${grupos.map(([g, xs]) => `<dt>${esc(g)}</dt><dd>${xs.map(x => `<a href="#/${x.u}" class="${x.u === d.u ? 'on' : ''}">${esc(x.t)}</a>`).join(' <span>·</span> ')}</dd>`).join('')}</dl></nav>` : ''}
    </article>`;
    // la ficha en el celular va después del primer párrafo (como las enciclopedias), no antes de todo
    if (!fine && P.f) { const f = $('.cuerpo > .ficha', main); let n = f && f.nextElementSibling; if (n && n.tagName === 'P') n.after(f); }
    $('#compartir').onclick = () => share(d);
    tables(); spy();
    after(anchor);
  }
  function cardHTML(d) {
    const J = JBY[d.j];
    return `<a class="card" href="#/${d.u}" data-p="${d.u}" style="--jc:${J.c1};--jf:'${J.font}'${jw(J)}">${d.i ? `<span class="ci2"><img loading="lazy" src="${esc(d.i)}" alt=""></span>` : `<span class="ci2 sin"><b>${esc(d.t.slice(0, 1))}</b></span>`}<span class="ct"><b>${esc(d.t)}</b><small>${esc(d.r)}</small></span></a>`;
  }
  function notFound(path) {
    main.dataset.v = 'nada'; setTitle('No encontrada'); document.body.style.cssText = jvars('gamehub');
    const { list } = search(path.replace(/[/-]/g, ' '));
    main.innerHTML = `<div class="vacio"><h1>Esa página no existe</h1><p>Puede que haya cambiado de nombre. Quizás buscabas:</p><div class="cards">${list.slice(0, 6).map(x => cardHTML(x.D.p ? docOf(x.D.p) || x.D : x.D)).join('')}</div><p><a class="btn" href="#/">Ir al inicio</a></p></div>`;
  }
  async function share(d) {
    const url = location.href.split('?')[0].split('#')[0] + '#/' + d.u;
    // lo que se comparte es la dirección de esta misma página (si no, Chrome no sabe qué ícono ponerle)
    if (location.href !== url) { try { history.replaceState(history.state, '', url); } catch (e) { /* nada */ } }
    if (navigator.share && !fine) { try { await navigator.share({ title: d.t + ' · Wiki de GameHub', url }); return; } catch (e) { /* cancelado */ } }
    try { await navigator.clipboard.writeText(url); aviso('Enlace copiado'); } catch (e) { prompt('Copia el enlace:', url); }
  }
  function aviso(t) { const a = $('#aviso'); a.textContent = t; a.classList.add('on'); clearTimeout(aviso.t); aviso.t = setTimeout(() => a.classList.remove('on'), 1800); }
  // tablas que se ordenan tocando el encabezado
  function tables() {
    $$('table.ord', main).forEach(t => $$('th', t).forEach((th, k) => th.onclick = () => {
      const o = th.dataset.o === '1' ? -1 : 1; $$('th', t).forEach(x => delete x.dataset.o); th.dataset.o = o;
      const val = tr => { const c = tr.children[k]; const b = c.querySelector('.medidor'); if (b) return parseFloat(b.title); const tx = c.textContent.trim().replace(/\s/g, ''); const n = parseFloat(tx.replace(',', '.').replace(/[^\d.\-]/g, '')); return /^[\d.,%×x+\-–]+/.test(tx) && !isNaN(n) ? n : norm(tx); };
      const rows = $$('tbody tr', t).sort((a, b) => { const x = val(a), y = val(b); return (typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))) * o; });
      const tb = $('tbody', t); rows.forEach(r => tb.appendChild(r));
    }));
  }
  // índice de la derecha: marca la sección que se está leyendo
  let spyObs = null;
  function spy() {
    if (spyObs) spyObs.disconnect(); const links = $$('.lado .toc a'); if (!links.length || !('IntersectionObserver' in window)) return;
    spyObs = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { links.forEach(a => a.classList.toggle('on', a.dataset.a === e.target.id)); } }, { rootMargin: '-70px 0px -70% 0px' });
    $$('.cuerpo h2[id], .cuerpo h3[id]', main).forEach(h => spyObs.observe(h));
  }

  /* ================= buscador ================= */
  const box = $('#buscador'), q = $('#q'), res = $('#res');
  let filtro = null, sel = -1, lastBefore = null;
  function buildFiltros() {
    $('#filtros').innerHTML = [{ id: '', nombre: 'Todo', c1: 'var(--gh)' }, ...IX.meta.juegos].map(j => `<button data-f="${j.id}" aria-pressed="${j.id === '' ? 'true' : 'false'}" style="--c:${j.c1}"><i></i>${esc(j.nombre)}</button>`).join('');
    $$('#filtros button').forEach(b => b.onclick = () => { filtro = b.dataset.f || null; $$('#filtros button').forEach(x => x.setAttribute('aria-pressed', x === b)); runSearch(); q.focus(); });
  }
  function openSearch(text, j, run) {
    if (box.hidden) { lastBefore = document.activeElement; box.hidden = false; document.documentElement.style.overflow = 'hidden'; }
    if (text != null) q.value = text;
    if (j !== undefined) { filtro = j; $$('#filtros button').forEach(x => x.setAttribute('aria-pressed', (x.dataset.f || null) === filtro)); }
    else { // dentro de un juego, el filtro arranca en ese juego
      const v = main.dataset.v === 'art' && curKey ? curKey.split('/')[0] : null;
      if (!q.value && v && v !== 'gamehub') { filtro = v; $$('#filtros button').forEach(x => x.setAttribute('aria-pressed', (x.dataset.f || null) === filtro)); }
    }
    runSearch(); setTimeout(() => { q.focus(); if (!run) q.select(); }, 30);
  }
  function closeSearch() { box.hidden = true; document.documentElement.style.overflow = ''; if (location.hash.startsWith('#/buscar')) history.replaceState(null, '', '#/'); if (lastBefore && lastBefore.focus) lastBefore.focus(); }
  function runSearch() {
    const text = q.value; sel = -1;
    if (!text.trim()) {
      const preg = (IX.meta.inicio && IX.meta.inicio.preguntas) || [];
      res.innerHTML = `<div class="r-ayuda"><p>Escribe como hablas: <b>«cómo desbloqueo a Icaria»</b>, <b>«red lenta»</b>, <b>«mejor piloto de Ventolera»</b>. Entiende errores de escritura y no importan las tildes.</p><p>Lo que más preguntan:</p><ul>${preg.slice(0, 6).map(([t, u]) => `<li><a href="#/${u}">${esc(t)}</a></li>`).join('')}</ul></div>`;
      return;
    }
    const { list, fuzzy, toks } = search(text, filtro);
    const terms = toks ? toks.flatMap(t => [...expand(t, true).keys()]).slice(0, 30) : [];
    if (!list.length) { res.innerHTML = `<div class="r-ayuda"><p>No encontré nada con «${esc(text)}»${filtro ? ' en ' + esc(JBY[filtro].nombre) : ''}.</p><ul><li>Prueba con menos palabras o con otra forma de decirlo.</li>${filtro ? `<li><button class="btn" id="sinFiltro">Buscar en todos los juegos</button></li>` : ''}</ul></div>`; const b = $('#sinFiltro'); if (b) b.onclick = () => { filtro = null; $$('#filtros button').forEach(x => x.setAttribute('aria-pressed', !x.dataset.f)); runSearch(); }; return; }
    const [first, ...rest] = list;
    const fd = first.D.p ? docOf(first.D.p) : null;
    const topImg = first.D.i || (fd && fd.i);
    const J = JBY[first.D.j];
    let html = fuzzy ? `<p class="quiso">Encontré esto aunque la palabra no está escrita igual.</p>` : '';
    html += `<a class="r-top r-x" href="#/${first.D.u}" style="--jc:${J.c1};--jf:'${J.font}'${jw(J)}">${topImg ? `<img src="${esc(topImg)}" alt="" loading="lazy">` : ''}<div><span class="rk">${esc(J.nombre)}${first.D.k ? ' › ' + esc(first.D.k) : ''}</span><b>${hi(first.D.t, terms)}</b><p>${hi(first.D.r, terms)}</p></div></a>`;
    if (first.secs.length) html += first.secs.map(s => `<a class="r-sec r-x" href="#/${s.D.u}">${hi(s.D.t, terms)}</a>`).join('');
    html += rest.map(x => {
      const Jx = JBY[x.D.j];
      return `<a class="r-it r-x" href="#/${x.D.u}" style="--jc:${Jx.c1}"><span class="rk"><i></i>${esc(Jx.nombre)}${x.D.k ? ' › ' + esc(x.D.k) : ''}</span><b>${hi(x.D.t, terms)}</b><p>${hi(x.D.r, terms)}</p>${x.secs.map(s => `<span class="r-sec" data-u="${esc(s.D.u)}">${hi(s.D.t, terms)}</span>`).join('')}</a>`;
    }).join('');
    res.innerHTML = html; res.scrollTop = 0;
    $$('.r-sec[data-u]', res).forEach(s => s.onclick = e => { e.preventDefault(); e.stopPropagation(); go(s.dataset.u); });
    $$('.r-x', res).forEach(a => a.addEventListener('click', () => setTimeout(closeSearch, 0)));
  }
  function go(u) { closeSearch(); location.hash = '#/' + u; }
  let tq = 0;
  q.addEventListener('input', () => { clearTimeout(tq); tq = setTimeout(runSearch, 60); });
  q.addEventListener('keydown', e => {
    const items = $$('.r-x', res);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, Math.min(items.length - 1, sel + (e.key === 'ArrowDown' ? 1 : -1))); items.forEach((x, i) => x.classList.toggle('sel', i === sel)); if (items[sel]) items[sel].scrollIntoView({ block: 'nearest' }); }
    else if (e.key === 'Enter') { const it = items[Math.max(0, sel)]; if (it) { e.preventDefault(); go(it.getAttribute('href').slice(2)); } }
  });
  $('#abrirBuscar').onclick = () => openSearch();
  $('#cerrarBuscar').onclick = closeSearch;
  box.addEventListener('click', e => { if (e.target === box) closeSearch(); });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-abrir]'); if (b) { openSearch(); return; }
    const qq = e.target.closest('[data-q]'); if (qq) { openSearch(qq.dataset.q, null, true); }
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!$('#caja').hidden) { $('#caja').hidden = true; return; } if (!box.hidden) { closeSearch(); return; } hidePrev(); }
    const typing = /INPUT|TEXTAREA/.test(document.activeElement && document.activeElement.tagName);
    if (!typing && (e.key === '/' || (e.key === 'k' && (e.ctrlKey || e.metaKey)))) { e.preventDefault(); openSearch(); }
  });

  /* ================= vistas previas de los enlaces ================= */
  const vista = $('#vista'); let vt = 0, vFor = null, longT = 0, longFired = false;
  function prevHTML(u, fija) {
    const [base] = u.split('#'); let D = IX.docs.find(x => x.u === u) || docOf(base); if (!D) return '';
    const J = JBY[D.j], pd = D.p ? docOf(D.p) : null, im = D.i || (pd && pd.i);
    return `<div style="--jc:${J.c1};--jf:'${J.font}'${jw(J)}">${im ? `<img src="${esc(im)}" alt="">` : ''}<div class="vc"><span class="vk"><i></i>${esc(J.nombre)}${D.k ? ' › ' + esc(D.k) : ''}</span><b>${esc(D.t)}</b><p>${esc(D.r)}</p>${fija ? `<div class="vb"><a class="btn" href="#/${u}" id="vAbrir">Abrir</a><button class="btn" id="vCerrar">Cerrar</button></div>` : ''}</div></div>`;
  }
  function showPrev(a, fija) {
    const u = a.dataset.p, h = prevHTML(u, fija); if (!h) return;
    vista.innerHTML = h; vista.hidden = false; vista.classList.toggle('fija', !!fija); vFor = a;
    if (fija) { $('#vAbrir').onclick = () => hidePrev(); $('#vCerrar').onclick = hidePrev; return; }
    const r = a.getBoundingClientRect(), w = vista.offsetWidth, hh = vista.offsetHeight;
    let x = Math.min(innerWidth - w - 10, Math.max(10, r.left)), y = r.bottom + 8; if (y + hh > innerHeight - 10) y = r.top - hh - 8;
    vista.style.left = x + 'px'; vista.style.top = Math.max(10, y) + 'px';
  }
  function hidePrev() { clearTimeout(vt); vista.hidden = true; vFor = null; }
  if (fine) {
    document.addEventListener('mouseover', e => { const a = e.target.closest('a[data-p]'); if (!a || a === vFor || a.closest('.vista') || a.closest('.res')) return; clearTimeout(vt); vt = setTimeout(() => showPrev(a), 320); });
    document.addEventListener('mouseout', e => { const a = e.target.closest('a[data-p]'); if (a && (!e.relatedTarget || !a.contains(e.relatedTarget))) { clearTimeout(vt); if (vFor === a) hidePrev(); } });
  } else {
    // en el celular: dejar el dedo encima de un enlace muestra la vista previa (tocar normal abre la página)
    document.addEventListener('touchstart', e => { const a = e.target.closest('a[data-p]'); if (!a || a.closest('.vista')) return; longFired = false; clearTimeout(longT); longT = setTimeout(() => { longFired = true; showPrev(a, true); if (navigator.vibrate) navigator.vibrate(8); }, 430); }, { passive: true });
    const cancel = () => clearTimeout(longT);
    document.addEventListener('touchmove', cancel, { passive: true }); document.addEventListener('touchend', cancel); document.addEventListener('touchcancel', cancel);
    document.addEventListener('click', e => { if (longFired && e.target.closest('a[data-p]') && !e.target.closest('.vista')) { e.preventDefault(); longFired = false; } }, true);
    document.addEventListener('contextmenu', e => { if (e.target.closest('a[data-p]')) e.preventDefault(); });
    document.addEventListener('click', e => { if (!vista.hidden && !e.target.closest('.vista')) hidePrev(); });
  }
  addEventListener('scroll', () => { if (!vista.hidden && !vista.classList.contains('fija')) hidePrev(); }, { passive: true });

  /* ================= imágenes en grande ================= */
  document.addEventListener('click', e => {
    const im = e.target.closest('.cuerpo figure img, .ficha figure img, .cuerpo img.mini'); if (!im) return;
    const fig = im.closest('figure'), cap = fig ? fig.querySelector('figcaption') : null;
    const c = $('#caja'); c.innerHTML = `<figure><img src="${esc(im.src)}" alt="${esc(im.alt)}">${cap ? `<figcaption>${cap.innerHTML}</figcaption>` : ''}</figure>`; c.hidden = false;
  });
  $('#caja').onclick = () => { $('#caja').hidden = true; };

  /* ================= tema ================= */
  $('#tema').onclick = () => {
    const t = document.documentElement.dataset.tema === 'dia' ? 'noche' : 'dia';
    document.documentElement.dataset.tema = t; try { localStorage.setItem('ghwiki-tema', t); } catch (e) { /* nada */ }
    $('meta[name="theme-color"]').content = t === 'dia' ? '#f4f2fc' : '#0d0a1f';
  };

  window.__wiki = { search, words, get IX() { return IX; } }; // para las pruebas
  boot();
})();
