// Arma la WIKI de GameHub en docs/wiki/ (GitHub Pages la publica sola).
//   wiki/contenido/<juego>.js   los artículos de cada juego (texto propio + tablas que salen de los datos)
//   wiki/datos/<juego>.json     lo que sabe cada juego por dentro (lo saca wiki/tools/extraer.js de su código)
//   wiki/app/                   la página: plantilla.html, wiki.css, wiki.js
//   wiki/img/                   imágenes (las hace wiki/tools/imagenes.js; las de assets/shots se copian solas)
// Uso: node wiki/build.js
// Sale: docs/wiki/index.html (todo el código adentro), docs/wiki/datos/indice.json (buscador y vistas previas),
//       docs/wiki/datos/<juego>.json (las páginas de cada juego), docs/wiki/img, docs/wiki/fuentes, docs/wiki/sw.js,
//       docs/wiki/sin-internet.json (todo lo que hay que guardar para leerla completa sin internet)
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), W = __dirname, OUT = path.join(ROOT, 'docs', 'wiki');

/* ------------------------------------------------------------------ juegos */
// la ficha de cada juego sale del catálogo de la portada (nombre, colores, modos, mapas, teclas…)
const catCtx = {}; vm.createContext(catCtx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'app', 'catalog.js'), 'utf8') + '\nthis.GAMES = GAMES;', catCtx);
const CAT = Object.fromEntries(catCtx.GAMES.map(g => [g.id, g]));
const FONTS = { tya: 'Fredoka', vento: 'Comfortaa', sorti: 'Macondo', vtg: 'Russo One', babel: 'Cinzel' };
const JUEGOS = [
  { id: 'gamehub', nombre: 'GameHub', c1: '#c77dff', c2: '#5ab8ff', c3: '#ff7ad9', font: 'Nunito', tag: 'La app, el torneo y el modo en línea', shot: 'img/galaxia.jpg' },
  ...catCtx.GAMES.map(g => ({ id: g.id, nombre: g.name, c1: g.c1, c2: g.c2, c3: g.c3, font: FONTS[g.font] || 'Nunito', tag: g.tag, num: g.num, shot: `img/shots/${g.shots[0]}.jpg` })),
];
const JBY = Object.fromEntries(JUEGOS.map(j => [j.id, j]));

/* ------------------------------------------------------------------ utilidades */
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const slug = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ñ/g, 'n').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'x';
// misma normalización que el buscador (wiki.js): minúsculas, sin tildes, ñ → n
const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ñ/g, 'n');
const STOP = new Set('a al algo alguna alguno algunos ante antes asi aun aunque bajo cada como con contra cual cuales cuando de del desde donde dos e el ella ellas ellos en entre era eres es esa ese eso esta este esto estos fue ha hace hacen hacer hay la las le les lo los mas me mi mis muy nada ni no nos o otra otro para pero poco por porque que quien se sea segun ser si sin sobre solo son su sus tambien te tiene tienen todo todos tu tus un una uno unos y ya yo'.split(' '));
// raíz liviana: plurales fuera (magos → mago, fusiones → fusion)
const stem = w => w.length > 4 && /[^aeiou]es$/.test(w) ? w.slice(0, -2) : w.length > 3 && /s$/.test(w) && !/ss$/.test(w) ? w.slice(0, -1) : w;
const words = s => norm(s).split(/[^a-z0-9]+/).filter(w => w && (w.length > 1 || /\d/.test(w)) && !STOP.has(w)).map(stem);

/* ------------------------------------------------------------------ ayudas para los artículos */
const H = {
  esc,
  // la imagen solo si ya existe (así un artículo no queda con un hueco mientras se hacen las fotos)
  img(p) { const full = p.includes('/') ? p : null; if (!full) return null; return fs.existsSync(path.join(W, 'img', full)) || (full.startsWith('shots/') && fs.existsSync(path.join(ROOT, 'assets', full))) ? full : null; },
  // tabla en markdown: H.tabla(['A','B'], [[1,2],[3,4]])
  tabla(cab, filas, opts = {}) {
    const lim = c => String(c == null ? '—' : c).replace(/\|/g, '\\|').replace(/\n/g, ' ');
    return (opts.clase ? `{.${opts.clase}}\n` : '') + `| ${cab.map(lim).join(' | ')} |\n|${cab.map(() => '---').join('|')}|\n` + filas.map(f => `| ${f.map(lim).join(' | ')} |`).join('\n');
  },
  lista: xs => xs.map(x => '- ' + x).join('\n'),
  barra: (v, max) => `{{barra:${(+v).toFixed(2)}:${max}}}`,
  rareza: r => `{{rareza:${r}}}`,
  // miniatura de un atuendo (vista previa del vestidor), si existe la imagen
  mini(juego, id) { const p = `${juego}/vest-${String(id).replace(/\./g, '-')}.webp`; return fs.existsSync(path.join(W, 'img', p)) ? `{{mini:${p}}}` : ''; },
  pct: (v, d = 0) => (v * 100).toFixed(d) + ' %',
  num: (v, d = 0) => (+v).toLocaleString('es-CO', { maximumFractionDigits: d }),
  s: (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`,
};
const RAREZA = { comun: ['Común', '#b4c3d8'], raro: ['Raro', '#53b0ff'], epico: ['Épico', '#c574ff'], legendario: ['Legendario', '#ffc53d'], mitico: ['Mítico', '#ff6fd8'] };

/* ------------------------------------------------------------------ 1) juntar artículos */
const DATOS = {};
for (const j of JUEGOS) { const f = path.join(W, 'datos', j.id + '.json'); DATOS[j.id] = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}; }
const ART = [], INICIO = {};
for (const j of JUEGOS) {
  const f = path.join(W, 'contenido', j.id + '.js'); if (!fs.existsSync(f)) continue;
  delete require.cache[require.resolve(f)];
  const lista = require(f)(DATOS[j.id], H, { CAT, DATOS, JUEGO: CAT[j.id] });
  if (lista.inicio) Object.assign(INICIO, lista.inicio);
  lista.forEach((a, i) => {
    if (!a.titulo) throw new Error(`${j.id}: artículo sin título (${a.id})`);
    a.juego = j.id; a.id = a.id == null ? slug(a.titulo) : a.id; a.url = a.id ? `${j.id}/${a.id}` : j.id; a.orden = a.orden ?? i;
    a.alias = a.alias || []; a.palabras = a.palabras || [];
    ART.push(a);
  });
}
const BY = new Map(); for (const a of ART) { if (BY.has(a.url)) throw new Error('artículo repetido: ' + a.url); BY.set(a.url, a); }
const find = (ref, juego) => BY.get(juego + '/' + ref) || BY.get(ref) || BY.get('gamehub/' + ref);

/* ------------------------------------------------------------------ 2) palabras que se vuelven enlace solas */
// cada artículo enlaza su título y sus alias (o lo que diga «enlazar»). Las palabras se buscan primero en el mismo juego
// y luego en GameHub. Mínimo 4 letras; sin distinguir mayúsculas ni tildes.
const TERMS = {}; // juego → [{ t, u }]
for (const a of ART) {
  const ts = a.enlazar !== undefined ? a.enlazar : [a.titulo, ...a.alias], min = a.enlazar !== undefined ? 3 : 4;
  // «=Palabra»: solo se enlaza escrita con esa mayúscula (para nombres que también son palabras comunes: Tormenta, Vapor, Salsa…)
  for (let t of ts) { const exact = /^=/.test(t || ''); if (exact) t = t.slice(1); if (t && t.length >= min) (TERMS[a.juego] = TERMS[a.juego] || []).push({ t, u: a.url, exact }); }
}
const RX = {};
function termsFor(juego) {
  if (RX[juego]) return RX[juego];
  const map = new Map();
  for (const src of [TERMS.gamehub || [], TERMS[juego] || []]) for (const { t, u, exact } of src) map.set(norm(t), { u, exact: exact ? t : null }); // el juego pisa a GameHub
  const keys = [...map.keys()].sort((a, b) => b.length - a.length);
  const pat = keys.map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/[aeiou]/g, v => `[${v}${{ a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' }[v]}${v === 'u' ? 'ü' : ''}]`).replace(/n/g, '[nñ]'));
  return (RX[juego] = keys.length ? { re: new RegExp(`(?<![\\p{L}\\p{N}])(${pat.join('|')})(?![\\p{L}\\p{N}])`, 'giu'), map } : null);
}

/* ------------------------------------------------------------------ 3) markdown propio → HTML */
// Bloques: ## y ### títulos · párrafos · listas (- y 1.) · tablas | a | b | (con {.clase} arriba) · > [!consejo|cuidado|dato|historia|secreto|spoiler] Título
//          · ![pie](img.jpg) o ![pie](img.jpg){der|ancha|chica} · :::galeria (img | pie) ::: · :::tarjetas (refs) ::: · {{tarjetas grupo=…}}
// En línea: **negrita** · *cursiva* · `tecla` · [[ref]] o [[ref|texto]] (ref = id del mismo juego, juego/id o juego/id#ancla)
//          · {{barra:v:max}} · {{rareza:epico}} · {{chip:texto:#color}} · [texto](https://…)
const usedImgs = new Set(), missing = [], warnings = [];
function img(src, juego) {
  if (/^https?:/.test(src)) return src;
  const p = src.includes('/') ? src : `${juego}/${src}`;
  usedImgs.add(p); return 'img/' + p;
}
function linkHTML(a, texto, ancla) {
  const j = JBY[a.juego];
  return `<a href="#/${a.url}${ancla ? '#' + ancla : ''}" data-p="${a.url}" class="wl" style="--jc:${j.c1}">${texto}</a>`;
}
function renderInline(src, ctx) {
  let out = '', s = src;
  const rx = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|\*\*(.+?)\*\*|(?<![\w*])\*(?!\s)(.+?)\*(?!\w)|`([^`]+)`|\{\{(barra|rareza|chip|mini):([^}]*)\}\}|\[([^\]]+)\]\((https?:[^)\s]+)\)/;
  while (s.length) {
    const m = rx.exec(s);
    if (!m) { out += autolink(esc(s), ctx); break; }
    out += autolink(esc(s.slice(0, m.index)), ctx);
    if (m[1] != null) { // [[ref|texto]]
      let [ref, ancla] = m[1].trim().split('#');
      const a = ref ? find(ref, ctx.juego) : ctx.art;
      const txt = m[2] != null ? renderInline(m[2], Object.assign({}, ctx, { noLink: true })) : esc(a ? a.titulo : ref);
      if (!a) { missing.push(`${ctx.art.url} → [[${m[1]}]]`); out += `<span class="roto">${txt}</span>`; }
      else { out += linkHTML(a, txt, ancla ? slug(ancla) : ''); if (ctx.linked) ctx.linked.add(a.url); }
    } else if (m[3] != null) out += `<strong>${renderInline(m[3], ctx)}</strong>`;
    else if (m[4] != null) out += `<em>${renderInline(m[4], ctx)}</em>`;
    else if (m[5] != null) out += `<kbd>${esc(m[5])}</kbd>`;
    else if (m[6] === 'barra') { const [v, max] = m[7].split(':').map(Number); out += `<span class="medidor" title="${v}"><i style="width:${Math.max(2, Math.min(100, 100 * v / max)).toFixed(1)}%"></i></span>`; }
    else if (m[6] === 'rareza') { const r = RAREZA[m[7]] || RAREZA.comun; out += `<span class="rar" style="--rc:${r[1]}">${r[0]}</span>`; }
    else if (m[6] === 'mini') out += `<img class="mini" loading="lazy" src="${img(m[7], ctx.juego)}" alt="">`;
    else if (m[6] === 'chip') { const [t, c] = m[7].split(':'); out += `<span class="chip" style="--cc:${esc(c || '#888')}">${esc(t)}</span>`; }
    else if (m[8] != null) out += `<a href="${esc(m[9])}" target="_blank" rel="noopener" class="ext">${esc(m[8])}</a>`;
    s = s.slice(m.index + m[0].length);
  }
  return out;
}
// enlaces automáticos: la primera vez que sale cada palabra en cada sección (no en títulos, ni dentro de otro enlace)
function autolink(html, ctx) {
  if (ctx.noLink || ctx.art.enlazarSalida === false) return html;
  const T = termsFor(ctx.juego); if (!T) return html;
  return html.replace(T.re, (w) => {
    const m = T.map.get(norm(w)); if (!m) return w; const u = m.u;
    if (m.exact && w[0] !== m.exact[0]) return w;
    if (u === ctx.art.url || ctx.linked.has(u)) return w;
    ctx.linked.add(u); return linkHTML(BY.get(u), w);
  });
}
function renderBlocks(md, ctx) {
  const L = md.replace(/\r/g, '').split('\n'); let i = 0, out = '', para = [], list = null, clase = '';
  const flushP = () => { if (para.length) { out += `<p>${renderInline(para.join(' '), ctx)}</p>`; para = []; } };
  const flushL = () => { if (list) { out += `<${list.t}>${list.items.map(x => `<li>${renderInline(x, ctx)}</li>`).join('')}</${list.t}>`; list = null; } };
  const flush = () => { flushP(); flushL(); };
  while (i < L.length) {
    const ln = L[i], t = ln.trim();
    if (!t) { flush(); i++; continue; }
    let m;
    if ((m = /^(#{2,4})\s+(.+)$/.exec(t))) {
      flush(); const lv = m[1].length, txt = m[2], id = slug(txt);
      if (lv === 2) ctx.linked = new Set(); // cada sección vuelve a enlazar
      ctx.toc.push({ lv, id, t: txt.replace(/\*/g, '') });
      ctx.sec = { id, t: txt.replace(/\*/g, ''), lv, text: [] }; ctx.secs.push(ctx.sec);
      out += `<h${lv} id="${id}"><a class="anc" href="#/${ctx.art.url}#${id}" aria-label="Enlace a esta sección">#</a>${renderInline(txt, Object.assign({}, ctx, { noLink: true }))}</h${lv}>`; i++; continue;
    }
    if ((m = /^\{\.([\w-]+)\}$/.exec(t))) { clase = m[1]; i++; continue; }
    if ((m = /^>\s*\[!(\w+)\]\s*(.*)$/.exec(t))) {
      flush(); const tipo = m[1], tit = m[2]; const body = []; i++;
      while (i < L.length && /^>/.test(L[i].trim())) { body.push(L[i].trim().replace(/^>\s?/, '')); i++; }
      const inner = renderBlocks(body.join('\n'), ctx);
      const ICON = { consejo: '💡', cuidado: '⚠️', dato: '✨', historia: '📜', secreto: '🔒', spoiler: '👁️', nota: '📝' };
      const NOM = { consejo: 'Consejo', cuidado: '¡Cuidado!', dato: 'Dato curioso', historia: 'Historia', secreto: 'Secreto', spoiler: 'Contiene spoilers', nota: 'Nota' };
      const head = `<span class="ci">${ICON[tipo] || '•'}</span>${tit ? renderInline(tit, Object.assign({}, ctx, { noLink: true })) : NOM[tipo] || tipo}`;
      out += tipo === 'spoiler' ? `<details class="call c-spoiler"><summary>${head}</summary><div>${inner}</div></details>` : `<aside class="call c-${tipo}"><div class="ch">${head}</div>${inner}</aside>`;
      continue;
    }
    if (/^:::(galeria|tarjetas)/.test(t)) {
      flush(); const kind = t.slice(3).split(/\s/)[0]; const body = []; i++;
      while (i < L.length && L[i].trim() !== ':::') { if (L[i].trim()) body.push(L[i].trim()); i++; } i++;
      if (kind === 'galeria') out += `<div class="gal">${body.map(b => { const [s, pie] = b.split('|').map(x => x.trim()); return `<figure><img loading="lazy" src="${img(s, ctx.juego)}" alt="${esc(pie || '')}">${pie ? `<figcaption>${renderInline(pie, Object.assign({}, ctx, { noLink: true }))}</figcaption>` : ''}</figure>`; }).join('')}</div>`;
      else out += cards(body.map(r => find(r, ctx.juego) || (missing.push(`${ctx.art.url} → tarjeta ${r}`), null)).filter(Boolean));
      continue;
    }
    if ((m = /^\{\{tarjetas\s+(.+)\}\}$/.exec(t))) {
      flush(); const q = Object.fromEntries([...m[1].matchAll(/(\w+)=("[^"]*"|\S+)/g)].map(x => [x[1], x[2].replace(/"/g, '')]));
      const j = q.juego || ctx.juego;
      const xs = ART.filter(a => a.juego === j && a !== ctx.art && (!q.grupo || a.grupo === q.grupo) && (!q.tipo || a.tipo === q.tipo)).sort((a, b) => a.orden - b.orden);
      out += cards(xs, q.estilo); i++; continue;
    }
    if ((m = /^!\[([^\]]*)\]\(([^)\s]+)\)(?:\{(\w+)\})?$/.exec(t))) {
      flush(); out += `<figure class="fig ${m[3] || ''}"><img loading="lazy" src="${img(m[2], ctx.juego)}" alt="${esc(m[1])}">${m[1] ? `<figcaption>${renderInline(m[1], Object.assign({}, ctx, { noLink: true }))}</figcaption>` : ''}</figure>`; i++; continue;
    }
    if (/^\|.*\|$/.test(t)) {
      flush(); const rows = [];
      while (i < L.length && /^\|.*\|$/.test(L[i].trim())) { rows.push(L[i].trim()); i++; }
      const cells = r => r.slice(1, -1).split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, '|'));
      const head = cells(rows[0]), body = rows.slice(rows[1] && /^\|[\s:|-]+\|$/.test(rows[1]) ? 2 : 1).map(cells);
      const sortable = body.length > 4;
      out += `<div class="tw"><table class="${clase}${sortable ? ' ord' : ''}"><thead><tr>${head.map(h => `<th>${renderInline(h, Object.assign({}, ctx, { noLink: true }))}</th>`).join('')}</tr></thead><tbody>${body.map(r => `<tr>${r.map((c, k) => `<td${k === 0 ? ' class="c0"' : ''}>${renderInline(c, ctx)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      clase = ''; continue;
    }
    if ((m = /^([-*]|\d+\.)\s+(.*)$/.exec(t))) {
      flushP(); const tg = /\d/.test(m[1]) ? 'ol' : 'ul';
      if (!list || list.t !== tg) { flushL(); list = { t: tg, items: [] }; }
      list.items.push(m[2]); i++;
      while (i < L.length && /^\s{2,}\S/.test(L[i]) && !/^\s*([-*]|\d+\.)\s/.test(L[i])) { list.items[list.items.length - 1] += ' ' + L[i].trim(); i++; }
      continue;
    }
    flushL(); para.push(t); i++;
  }
  flush();
  return out;
}
function cards(xs, estilo) {
  return `<div class="cards${estilo ? ' ' + estilo : ''}">${xs.map(a => {
    const j = JBY[a.juego], im = a.img ? img(a.img, a.juego) : '';
    return `<a class="card" href="#/${a.url}" data-p="${a.url}" style="--jc:${j.c1}">${im ? `<span class="ci2"><img loading="lazy" src="${im}" alt=""></span>` : `<span class="ci2 sin"><b>${esc(a.titulo.slice(0, 1))}</b></span>`}<span class="ct"><b>${esc(a.titulo)}</b><small>${esc(a.tarjeta || a.resumen || a.tipo || '')}</small></span></a>`;
  }).join('')}</div>`;
}
const plain = md => md.replace(/\{\{[^}]*\}\}/g, ' ').replace(/!\[([^\]]*)\]\([^)]*\)(\{\w+\})?/g, '$1').replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2').replace(/\[\[([^\]]+)\]\]/g, (_, r) => { const a = BY.get(r) || [...BY.values()].find(x => x.id === r.split('#')[0]); return a ? a.titulo : r; })
  .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*`>#|]/g, ' ').replace(/\[!\w+\]/g, ' ').replace(/:::\w*/g, ' ').replace(/\{\.[\w-]+\}/g, ' ').replace(/\s+/g, ' ').trim();

/* ------------------------------------------------------------------ 4) renderizar cada artículo */
const PAG = {}; // juego → { url: {...} }
for (const a of ART) {
  const ctx = { art: a, juego: a.juego, linked: new Set(), toc: [], secs: [], sec: null };
  let ficha = '';
  if (a.ficha) {
    const F = a.ficha;
    ficha = `<aside class="ficha" style="--jc:${JBY[a.juego].c1}"><div class="ft">${esc(F.titulo || a.titulo)}</div>${F.img || a.img ? `<figure><img src="${img(F.img || a.img, a.juego)}" alt="${esc(a.titulo)}">${F.pie ? `<figcaption>${renderInline(F.pie, Object.assign({}, ctx, { noLink: true }))}</figcaption>` : ''}</figure>` : ''}`
      + `<dl>${(F.filas || []).filter(f => f && f[1] != null && f[1] !== '').map(([k, v]) => k === '—' ? `<dt class="fs">${esc(v)}</dt>` : `<dt>${esc(k)}</dt><dd>${renderInline(String(v), ctx)}</dd>`).join('')}</dl></aside>`;
  }
  const intro = { id: '', t: '', lv: 1, text: [] }; ctx.secs.push(intro); ctx.sec = intro;
  const body = renderBlocks(a.cuerpo || '', ctx);
  // texto plano por sección, para el buscador
  const parts = (a.cuerpo || '').split(/^(?=#{2,4}\s)/m);
  const secText = parts.map(p => plain(p.replace(/^#{2,4}\s+.*$/m, '')));
  a._secs = ctx.secs.map((s, k) => ({ id: s.id, t: s.t, lv: s.lv, text: secText[k] || '' }));
  a._plain = plain(a.cuerpo || '') + ' ' + (a.ficha ? (a.ficha.filas || []).filter(Boolean).map(f => f.join(' ')).join(' ') : '');
  (PAG[a.juego] = PAG[a.juego] || {})[a.url] = { h: body, f: ficha, toc: ctx.toc.filter(x => x.lv <= 3), rel: (a.relacionados || []).map(r => (find(r, a.juego) || (missing.push(`${a.url} → relacionado ${r}`), {})).url).filter(Boolean) };
}

/* ------------------------------------------------------------------ 5) índice del buscador */
// docs: artículo entero y cada sección (para llegar directo a «Bengalas» dentro de «Armas»). Términos con peso por campo.
const docs = [], post = new Map();
const add = (d, campos) => {
  const id = docs.length; docs.push(d); const acc = new Map();
  for (const [txt, w] of campos) { const seen = new Map(); for (const t of words(txt || '')) seen.set(t, (seen.get(t) || 0) + 1); for (const [t, n] of seen) acc.set(t, (acc.get(t) || 0) + w * Math.min(3, 1 + Math.log2(n))); }
  for (const [t, w] of acc) { if (!post.has(t)) post.set(t, []); post.get(t).push(id, Math.round(w * 10) / 10); }
};
for (const a of ART) {
  const heads = a._secs.filter(s => s.t).map(s => s.t).join(' · ');
  add({ t: a.titulo, u: a.url, j: a.juego, k: a.tipo || '', g: a.grupo || '', o: a.orden, r: (a.resumen || plain(a.cuerpo || '').slice(0, 170)), i: a.img ? img(a.img, a.juego) : '', b: a.banner ? img(a.banner, a.juego) : '', a: a.alias.slice(0, 5) }, [[a.titulo, 12], [a.alias.join(' '), 9], [a.palabras.join(' '), 7], [(a.tipo || '') + ' ' + (a.grupo || '') + ' ' + JBY[a.juego].nombre, 2.5], [a.resumen, 3], [heads, 2.5], [a._plain, 1]]);
  for (const s of a._secs) if (s.t && s.text.length > 20) add({ t: s.t, u: a.url + '#' + s.id, j: a.juego, k: a.titulo, r: s.text.slice(0, 170), p: a.url }, [[s.t, 8], [a.titulo, 2], [s.text, 1.4]]);
}
const terms = {}; for (const [t, v] of [...post.entries()].sort()) terms[t] = v;

/* ------------------------------------------------------------------ 6) escribir */
fs.rmSync(OUT, { recursive: true, force: true });
for (const d of ['datos', 'img', 'fuentes']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
// imágenes: las de wiki/img y las fotos de la portada (assets/shots → img/shots)
const copyDir = (from, to) => { if (!fs.existsSync(from)) return; fs.mkdirSync(to, { recursive: true }); for (const f of fs.readdirSync(from)) { const p = path.join(from, f); if (fs.statSync(p).isDirectory()) copyDir(p, path.join(to, f)); else fs.copyFileSync(p, path.join(to, f)); } };
copyDir(path.join(W, 'img'), path.join(OUT, 'img'));
copyDir(path.join(ROOT, 'assets', 'shots'), path.join(OUT, 'img', 'shots'));
for (const p of usedImgs) if (!fs.existsSync(path.join(OUT, 'img', p))) missing.push('imagen que no existe: ' + p);
// fuentes
const FF = [['Bungee', 'bungee-latin-400-normal.woff2', 400], ['Nunito', 'nunito-latin-600-normal.woff2', 600], ['Nunito', 'nunito-latin-800-normal.woff2', 800], ['Fredoka', 'fredoka-latin-700-normal.woff2', 700], ['Comfortaa', 'comfortaa-latin-700-normal.woff2', 700], ['Macondo', 'macondo-latin-400-normal.woff2', 400], ['Russo One', 'RussoOne-Regular.ttf', 400], ['Cinzel', 'cinzel-latin-800-normal.woff2', 800]];
for (const [, f] of FF) fs.copyFileSync(path.join(ROOT, 'assets', 'fonts', f), path.join(OUT, 'fuentes', f));
const fontCSS = FF.map(([fam, f, w]) => `@font-face{font-family:"${fam}";font-weight:${w};font-style:normal;font-display:swap;src:url(fuentes/${f}) format("${f.endsWith('ttf') ? 'truetype' : 'woff2'}")}`).join('\n');
fs.copyFileSync(path.join(ROOT, 'assets', 'galaxia.jpg'), path.join(OUT, 'img', 'galaxia.jpg'));
fs.copyFileSync(path.join(ROOT, 'assets', 'icons', 'icon-192.png'), path.join(OUT, 'img', 'icono.png'));
fs.copyFileSync(path.join(ROOT, 'assets', 'icons', 'icon-180.png'), path.join(OUT, 'img', 'icono-180.png'));
fs.copyFileSync(path.join(ROOT, 'assets', 'icons', 'icon-32.png'), path.join(OUT, 'img', 'icono-32.png'));
fs.copyFileSync(path.join(ROOT, 'favicon.ico'), path.join(OUT, 'img', 'favicon.ico'));

const juegosOut = JUEGOS.map(j => Object.assign({}, j, { n: ART.filter(a => a.juego === j.id).length }));
const meta = { juegos: juegosOut, inicio: INICIO };
for (const [j, P] of Object.entries(PAG)) fs.writeFileSync(path.join(OUT, 'datos', j + '.json'), JSON.stringify(P));
const pageVer = Object.fromEntries(Object.entries(PAG).map(([j, P]) => [j, crypto.createHash('sha1').update(JSON.stringify(P)).digest('hex').slice(0, 8)]));
const indice = { meta, ver: pageVer, docs, terms, sabias: ART.flatMap(a => (a.sabias || []).map(s => [a.url, s])) };
fs.writeFileSync(path.join(OUT, 'datos', 'indice.json'), JSON.stringify(indice));

const css = fs.readFileSync(path.join(W, 'app', 'wiki.css'), 'utf8'), js = fs.readFileSync(path.join(ROOT, 'shared', 'sin-internet.js'), 'utf8') + '\n' + fs.readFileSync(path.join(W, 'app', 'wiki.js'), 'utf8');
const ver = crypto.createHash('sha1').update(css + js + JSON.stringify(indice) + fontCSS).digest('hex').slice(0, 10);
const html = fs.readFileSync(path.join(W, 'app', 'plantilla.html'), 'utf8').replace('/*__FONTS__*/', () => fontCSS).replace('/*__CSS__*/', () => css).replace('/*__JS__*/', () => js.replace("'__VER__'", `'${ver}'`));
fs.writeFileSync(path.join(OUT, 'index.html'), html);
fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
// sin internet: la lista de TODO lo que hay que tener guardado para leer la wiki completa en modo avión (huella y peso de cada archivo).
// La baja shared/sin-internet.js, desde la wiki o desde la portada de GameHub; una foto que ninguna página usa no se baja.
const todos = (function lista(d, pre) { return fs.readdirSync(d).sort().flatMap(f => fs.statSync(path.join(d, f)).isDirectory() ? lista(path.join(d, f), pre + f + '/') : [pre + f]); })(OUT, '').filter(f => /^(index\.html|(datos|img|fuentes)\/.+)$/.test(f));
const textos = [html, css, js, ...todos.filter(f => f.startsWith('datos/')).map(f => fs.readFileSync(path.join(OUT, f), 'utf8'))].join('\n');
const archivos = {}; for (const f of todos) if (!f.startsWith('img/') || textos.includes(f)) { const b = fs.readFileSync(path.join(OUT, f)); archivos[f] = [crypto.createHash('sha1').update(b).digest('hex').slice(0, 12), b.length]; }
fs.writeFileSync(path.join(OUT, 'sin-internet.json'), JSON.stringify({ v: ver, caja: 'ghwiki-archivos', archivos }));
// lo que el service worker guarda apenas se instala: la página, todos los textos, las letras y los íconos (las fotos se bajan aparte)
const PRE = Object.keys(archivos).filter(f => !f.startsWith('img/') || /^img\/[^/]+$/.test(f));
// su propio service worker (alcance docs/wiki/; no toca el de GameHub)
fs.writeFileSync(path.join(OUT, 'sw.js'), `// Wiki de GameHub · ${ver}. Funciona sin internet: todos los textos se guardan al instalarse y las fotos las baja shared/sin-internet.js.
// Cada archivo se guarda con su huella (…?h=huella) en una sola caja que NO cambia con la versión: al actualizar solo se baja lo que cambió.
const CAJA = 'ghwiki-archivos', VER = '${ver}', BASE = new URL(self.registration.scope);
const FILES = ${JSON.stringify(Object.fromEntries(Object.entries(archivos).map(([f, d]) => [f, d[0]])))};
const PRE = ${JSON.stringify(PRE)};
const llave = f => new URL(f + '?h=' + FILES[f], BASE).href;
const huella = async b => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-1', b)), x => x.toString(16).padStart(2, '0')).join('').slice(0, 12);
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CAJA);
  // las copias de versiones anteriores de la wiki (una caja por versión, sin huella) se aprovechan si son el mismo archivo
  try { for (const v of (await caches.keys()).filter(k => k.startsWith('ghwiki-') && k !== CAJA)) { const vieja = await caches.open(v);
    for (const q of await vieja.keys()) { const f = q.url.startsWith(BASE.href) ? q.url.slice(BASE.href.length).split('?')[0] : ''; if (!FILES[f] || await c.match(llave(f))) continue;
      const r = await vieja.match(q); if (await huella(await r.clone().arrayBuffer()) === FILES[f]) await c.put(llave(f), r); } } } catch (err) { /* se baja de nuevo */ }
  await Promise.all(PRE.map(async f => { const k = llave(f); if (await c.match(k)) return; const r = await fetch(new Request(new URL(f, BASE).href, { cache: 'reload' })); if (!r.ok) throw new Error(f + ' ' + r.status); await c.put(k, r); }));
  await self.skipWaiting(); })()));
// se botan las cajas de versiones anteriores y lo que ya no es de esta versión (solo lo de la wiki: las otras apps del mismo sitio no se tocan)
self.addEventListener('activate', e => e.waitUntil((async () => {
  try { for (const k of await caches.keys()) if (k.startsWith('ghwiki-') && k !== CAJA) await caches.delete(k);
    const c = await caches.open(CAJA), sirven = new Set(Object.keys(FILES).map(llave)); for (const q of await c.keys()) if (!sirven.has(q.url) && !q.url.endsWith('/sin-internet.json')) await c.delete(q); } catch (err) { /* nada */ }
  await self.clients.claim(); })()));
self.addEventListener('message', e => { if (e.data && e.data.tipo === 'hola' && e.ports[0]) e.ports[0].postMessage({ v: VER }); });
// ── Nunca «No se puede acceder a este sitio» (ERR_FAILED) ──
// Todas las apps de igaviria0001-ops.github.io comparten el mismo espacio de copias: cada una borra SOLO las suyas.
// Al abrir: primero la red; sin red, la copia; sin copia, espera a la red; sin nada, una página propia que se abre
// sola al volver la conexión. Si al aparato le borran la copia, se vuelve a armar sola con la siguiente visita con internet.
const SIN_RED = "<!doctype html><html lang=\\"es\\"><head><meta charset=\\"utf-8\\"><meta name=\\"viewport\\" content=\\"width=device-width,initial-scale=1\\"><meta name=\\"theme-color\\" content=\\"#05030c\\"><title>Wiki de GameHub</title><style>html,body{margin:0;height:100%;background:#05030c;color:#f6f2ff;font:600 17px system-ui,sans-serif;display:grid;place-items:center;text-align:center}main{padding:24px;max-width:430px}h1{font:900 30px system-ui,sans-serif;margin:0 0 14px;color:#c9a2ff}p{opacity:.86;line-height:1.45;margin:8px 0}button{margin-top:16px;font:800 16px system-ui,sans-serif;color:#fff;border:0;border-radius:999px;padding:12px 28px;background:linear-gradient(90deg,#c9a2ff,#ff7ad9)}</style></head><body><main><h1>Wiki de GameHub</h1><p>Ahora no hay conexión, y este aparato todavía no tiene la copia para abrir Wiki de GameHub sin internet.</p><p>Se abre sola apenas vuelva la conexión.</p><button onclick=\\"location.reload()\\">Reintentar</button></main><script>addEventListener(\\"online\\",function(){location.reload()});setInterval(function(){if(navigator.onLine)location.reload()},8000)</script></body></html>";
const espera = ms => new Promise(ok => setTimeout(ok, ms));
const aTiempo = (p, ms) => Promise.race([p, espera(ms).then(() => { throw new Error('lento'); })]);
const nada = p => Promise.resolve().then(() => p).catch(() => undefined); // si el almacenamiento falla, se sigue sin copia
const entrega = r => (r && r.redirected) ? Response.redirect(r.url, 302) : r; // a una navegación no se le entrega una respuesta redirigida
const sinRed = () => new Response(SIN_RED, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' } });
const guardado = f => nada(caches.open(CAJA).then(c => c.match(llave(f))));
// vuelve a guardar lo que falte (uno por uno; sin red se deja para la próxima)
let reparando = null;
const reparar = () => reparando || (reparando = (async () => {
  try { const c = await caches.open(CAJA), hay = new Set((await c.keys()).map(r => r.url));
    for (const f of PRE) { const k = llave(f); if (hay.has(k)) continue; const r = await fetch(new Request(new URL(f, BASE).href, { cache: 'no-cache' })); if (r.ok && !r.redirected) await c.put(k, r); }
  } catch (e) { /* sin red o sin espacio */ } finally { reparando = null; } })());
async function navegar(e) {
  const url = e.request.url, net = fetch(url, { cache: 'no-cache', credentials: 'same-origin' }); net.catch(() => {});
  let mala;
  try { const r = await aTiempo(net, 3500); if (r.status < 500) { e.waitUntil(reparar()); return entrega(r); } mala = r; } catch (err) { /* lenta o sin red */ }
  const c = await guardado('index.html'); if (c) return c;
  if (mala) return mala;
  try { const r = await aTiempo(net, 30000); if (r.status < 500) e.waitUntil(reparar()); return entrega(r); } catch (err) { /* sin red */ }
  try { await espera(1500); return entrega(await aTiempo(fetch(url, { cache: 'reload', credentials: 'same-origin' }), 20000)); } catch (err) { /* nada */ }
  return sinRed();
}
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return; const url = new URL(req.url);
  if (url.origin !== location.origin || !url.pathname.startsWith(BASE.pathname)) return;
  const rel = url.pathname.slice(BASE.pathname.length); if (rel === 'sin-internet.json' || url.searchParams.has('baja')) return; // directo a la red
  if (req.mode === 'navigate') { e.respondWith(navegar(e)); return; }
  const pide = () => fetch(req, { cache: 'no-cache' });
  if (!FILES[rel]) { const net = pide(); net.catch(() => {}); e.respondWith(aTiempo(net, 3500).catch(async () => (await nada(caches.match(req, { ignoreSearch: true }))) || net)); return; }
  const guarda = r => { if (r.ok && !r.redirected) { const k = r.clone(); e.waitUntil(nada(caches.open(CAJA).then(c => c.put(llave(rel), k)))); } return r; };
  // fotos, letras y textos de esta misma versión: la copia del aparato, al instante
  const v = url.searchParams.get('v'), misma = !rel.startsWith('datos/') || !v || v === VER || FILES[rel].startsWith(v);
  if (misma) { e.respondWith(guardado(rel).then(c => c || pide().then(guarda))); return; }
  // la página ya es más nueva que este service worker: primero la red
  const net = pide(); net.catch(() => {});
  e.respondWith(aTiempo(net, 3500).catch(async () => (await guardado(rel)) || net));
});
`);

/* ------------------------------------------------------------------ resumen */
const kb = f => (fs.statSync(path.join(OUT, f)).size / 1024).toFixed(0) + ' KB';
const nImg = (function cnt(d) { return fs.readdirSync(d).reduce((n, f) => n + (fs.statSync(path.join(d, f)).isDirectory() ? cnt(path.join(d, f)) : 1), 0); })(path.join(OUT, 'img'));
console.log(`wiki: ${ART.length} artículos · ${docs.length} entradas en el buscador · ${Object.keys(terms).length} palabras · índice ${kb('datos/indice.json')} · ${nImg} imágenes · versión ${ver}`);
console.log('  por juego: ' + juegosOut.map(j => `${j.nombre} ${j.n}`).join(' · '));
if (missing.length) { console.log(`  ⚠ ${missing.length} cosas por arreglar:`); for (const m of [...new Set(missing)].slice(0, 60)) console.log('   - ' + m); }
if (process.argv.includes('--estricto') && missing.length) process.exit(1);
