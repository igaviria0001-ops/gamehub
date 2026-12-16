/* =========================================================================
   EL ÁLBUM DE LA TORRE (fase 13) — fotos automáticas de los mejores momentos.
   · Cada aparato mira su propia partida (`mira`, cada cuadro) y, en el
     instante que vale la pena —la Ascensión doble, el golpe final a un jefe,
     un rescate, una mascota, un reto superado, salvarse por un pelito, la
     caída más tonta, la llegada a la Cima— pide una foto. La foto vuelve a
     dibujar ese cuadro sin textos, barras ni botones (`Render.foto`), la
     encuadra en la acción y la guarda. Así en línea cada uno tiene la suya.
   · Se guardan unas doce por subida, las más importantes (una por cosa; de
     los jefes, una por cada uno). Las favoritas nunca se borran solas.
   · Dónde: IndexedDB `bab_album` (las imágenes no caben en lo de siempre).
     Si el aparato no lo permite, el álbum dura mientras el juego esté
     abierto. Ficha: { id, run, t, piso, w, k, tit, sub, kinds, imp, fav, img }.
   · El libro: en el campamento (atril junto al fuego), en la portada y, al
     terminar la torre, pasando solo las páginas. Tocar una foto la abre:
     favorita, bajar al celular, borrar.
   ========================================================================= */
const Album = (() => {
  const G = Game.G, MAX_RUN = 12, MAX = 160;
  const KINDS = { cima: [10, 'La Cima'], jefe: [9, 'Cae '], ascension: [5, 'Ascensión doble'], rescate: [7, 'Un rescate'], mascota: [8, 'Una mascota'], reto: [6, 'Reto superado'], pelito: [4, 'Por un pelito'], caida: [3, 'La caída más tonta'], mitica: [6, 'Una pieza mítica'], secreta: [2, 'Una sala secreta'], evento: [3, 'Bajo el cielo'] };
  const BN = { lamassu: 'el Lamassu', sphinx: 'la Esfinge', naga: 'la Naga', amaru: 'el Amaru', fenrir: 'el Gran Lobo', simurgh: 'la Simurgh', arq: 'el Arquitecto' };

  /* ---------- guardar (IndexedDB, con respaldo en la memoria) ---------- */
  let db = null, mem = [], list = [], loaded = false; const urls = new Map();
  const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const opening = (async () => { try { const r = indexedDB.open('bab_album', 1); r.onupgradeneeded = () => { if (!r.result.objectStoreNames.contains('fotos')) r.result.createObjectStore('fotos', { keyPath: 'id' }); }; db = await req(r); } catch (e) { db = null; }
    await reload(); })();
  const st = mode => db.transaction('fotos', mode).objectStore('fotos');
  async function reload() { try { list = db ? await req(st('readonly').getAll()) : mem.slice(); } catch (e) { list = mem.slice(); } list = list.filter(f => f && f.img && f.id).sort((a, b) => b.t - a.t); loaded = true; }
  async function put(f) { const i = list.findIndex(x => x.id === f.id); if (i >= 0) list[i] = f; else list.unshift(f); if (db) try { await req(st('readwrite').put(f)); return; } catch (e) { /* sin espacio: queda en la memoria */ } mem = list.slice(); }
  async function del(id) { list = list.filter(f => f.id !== id); mem = mem.filter(f => f.id !== id); const u = urls.get(id); if (u) { urls.delete(id); if (u.src) URL.revokeObjectURL(u.src); } if (db) try { await req(st('readwrite').delete(id)); } catch (e) { /* nada */ } }
  const runId = () => (typeof Partidas !== 'undefined' && Partidas.cur ? Partidas.cur.id : G.floor ? 's' + G.floor.seed : 's');
  // lo que sobra: en cada subida se quedan las más importantes; en total, las más nuevas (las favoritas, siempre)
  function prune(run) { const R = list.filter(f => f.run === run && !f.fav).sort((a, b) => b.imp - a.imp || b.t - a.t); const seen = {}; let n = list.filter(f => f.run === run && f.fav).length;
    for (const f of R) { const key = f.k === 'jefe' ? 'jefe' + f.piso : f.k, rep = ['ascension', 'evento', 'rescate', 'mascota'].includes(f.k) ? 2 : 1; seen[key] = (seen[key] || 0) + 1; if (seen[key] > rep || n >= MAX_RUN) del(f.id); else n++; }
    const old = list.filter(f => !f.fav); for (const f of old.slice(MAX)) del(f.id); }

  /* ---------- la cámara: qué momentos valen ---------- */
  let due = null, was = null, nShot = 0;
  function pide(k, dly, focus, sub, tit, imp) { if (G.demo || !G.floor) return; const I = imp || KINDS[k][0]; if (due && due.imp > I) return; due = { k, t: dly, focus, sub, tit: tit || KINDS[k][1], imp: I, n: G.floor.n, w: G.floor.world }; }
  const medio = () => { const hs = G.heroes.filter(h => !h.down); const L = hs.length ? hs : G.heroes; return { x: L.reduce((a, h) => a + h.x, 0) / L.length, y: L.reduce((a, h) => a + h.y, 0) / L.length }; };
  function mira(real) { // en cada cuadro de juego, en los dos aparatos: mira lo que cambió
    if (!G.floor || G.floor.arena || G.demo || !G.heroes || G.heroes.length < 2) { was = null; due = null; return; }
    const B = G.banner ? G.banner.s : '', boss = G.foes.find(e => e.boss && e.state === 'die' && BN[e.kind]), now = { room: G.roomN, asc: G.asc ? G.asc.t : 0, boss: boss ? boss.kind : null, res: (G.rescued || []).length, hab: Object.values(G.hab || {}).filter(v => v === 2).length, ban: B, down: G.heroes.map(h => !!h.down), clear: !!G.cleared, fin: G.fin ? G.fin.t : 0, pieza: G.itemCard && G.itemCard.it ? G.itemCard.it.id : null };
    const W = was; was = now; if (W && W.room === now.room) {
      if (now.asc > Ascension.HIT + 0.1 && W.asc <= Ascension.HIT + 0.1) pide('ascension', 0.05, medio, 'El Lazo lleno y los dos a la vez');
      if (now.boss && !W.boss) { const e = boss; pide('jefe', 0.5, () => ({ x: (e.x + medio().x) / 2, y: (e.y - 20 + medio().y) / 2 }), G.bossFall ? 'Costó, pero cayó' : 'Sin que nadie cayera', 'Cae ' + BN[e.kind]); }
      if (now.res > W.res || now.hab > W.hab) { const p = G.room.prisoner; pide('rescate', 1.6, () => (p ? { x: p.x, y: p.y } : medio()), p ? p.name : 'Libre al fin'); }
      if (B !== W.ban) {
        if (/MASCOTA/.test(B)) pide('mascota', 1.8, () => (G.room.petSpot ? { x: G.room.petSpot.x, y: G.room.petSpot.y } : medio()), (B.split('· ')[1] || '').toLowerCase().replace(/^./, c => c.toUpperCase()));
        else if (/^¡RETO SUPERADO/.test(B)) pide('reto', 0.4, medio, (B.split('· ')[1] || '').toLowerCase().replace(/^./, c => c.toUpperCase()));
        else if (/SALA SECRETA!$/.test(B)) pide('secreta', 0.5, () => ({ x: G.room.crack ? G.room.crack.x : 336, y: 150 }), 'La grieta se abrió');
        else if (/^¡(ECLIPSE|FESTIVAL|TORMENTA)/.test(B)) pide('evento', 3.2, medio, { E: 'Solo brillaban los ojos', F: 'Faroles y oro doble', T: 'Llovían rayos' }[B[1]], { E: 'El eclipse', F: 'El festival', T: 'La tormenta' }[B[1]]); }
      for (const i of [0, 1]) if (now.down[i] && !W.down[i]) { const n = G.foes.filter(e => e.state !== 'die').length, h = G.heroes[i]; pide('caida', 0.3, () => h, h.name + (n === 0 ? ', sin nadie cerca' : n === 1 ? ', contra una sola criatura' : `, contra ${n} criaturas`), null, 3 - Math.min(0.9, n * 0.1)); }
      if (now.clear && !W.clear && G.foes.length === 0 && G.heroes.some(h => !h.down && h.hp < 0.16)) { const h = G.heroes.find(h => !h.down && h.hp < 0.16); pide('pelito', 0.3, medio, h.name + ' terminó con ' + Math.max(1, Math.round(h.hp * 100)) + ' de vida'); }
      if (now.pieza && now.pieza !== W.pieza && G.itemCard.it.rar >= 4) pide('mitica', 0.5, () => G.heroes[G.itemCard ? G.itemCard.who : 0], Equipo.name(G.itemCard.it, G.heroes[G.itemCard.who].kind)); }
    if (now.fin > 12.2 && (!W || W.fin <= 12.2)) pide('cima', 0, () => ({ x: G.fin.cx, y: G.fin.cy - 24 }), 'La torre está completa');
    if (due) due.t -= real;
  }
  // se llama justo antes de dibujar el cuadro normal: dibuja uno limpio y lo guarda
  function toma(cv) {
    if (!due || due.t > 0 || (G.trans && G.trans.ph === 'dark')) return; const D = due; due = null; if (++nShot > 400) return;
    try { Render.foto = true; Render.draw(0); Render.foto = false; } catch (e) { Render.foto = false; return; }
    const V = Render.V, f = D.focus() || medio(), s = V.s, W = Math.min(V.Wd, Math.round(262 * s)), H = Math.min(V.Hd, Math.round(W / 1.6)), w = Math.round(H * 1.6) < W ? Math.round(H * 1.6) : W, x = clamp(Math.round((f.x - V.cx) * s - w / 2), 0, V.Wd - w), y = clamp(Math.round((f.y - 30 - V.cy) * s - H / 2), 0, V.Hd - H);
    const k = Math.min(1, 960 / w), c = Pix.canvas(Math.round(w * k), Math.round(H * k)), g = c.getContext('2d'); g.imageSmoothingEnabled = k < 1; g.imageSmoothingQuality = 'high'; g.drawImage(cv, x, y, w, H, 0, 0, c.width, c.height);
    const F = { id: 'f' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36), run: runId(), t: Date.now(), piso: D.n, w: D.w, k: D.k, tit: D.tit, sub: D.sub || '', kinds: G.kinds.slice(), imp: D.imp, fav: 0 }; destello = 1;
    const guarda = b => { if (b) { F.img = b; put(F).then(() => prune(F.run)); } };
    if (c.toBlob) c.toBlob(b => guarda(b), 'image/webp', 0.9); }
  let destello = 0; // (un guiño de luz arriba a la derecha cuando se toma una foto: se sabe que quedó)
  function aviso(ctx, real) { if (destello <= 0) return; destello -= real * 0.9; if (G.asc || G.fin) return; const V = Render.V, d = V.dpr, u = IU.U(), a = clamp(destello * 1.6, 0, 1), x = V.Wd - 22 * d, y = V.Hd * (Hud.touch ? 0.19 : 0.15); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a; IU.dib(ctx, camara(), x - 8 * u, y - 7 * u, u); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.max(0, destello - 0.6) * 2; ctx.drawImage(FX.glow('#fff2c0'), x - 26 * u, y - 26 * u, 52 * u, 52 * u); ctx.restore(); }
  const camara = () => IU.get('camara', () => Pix.bake(17, 14, g => { g.fillStyle = '#e8d3a0'; g.fillRect(1, 3, 15, 10); g.fillStyle = '#8a5a32'; g.fillRect(1, 6, 15, 4); g.fillStyle = '#c8303a'; g.fillRect(3, 1, 4, 2); g.fillStyle = '#2a1e38'; g.beginPath(); g.arc(8.5, 8, 4, 0, TAU); g.fill(); g.fillStyle = '#7fd0ff'; g.beginPath(); g.arc(8.5, 8, 2.6, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(7, 6, 2, 1); g.fillRect(13, 4, 2, 1); }, { dither: 0, outline: 'dark' }));

  /* ---------- el libro ---------- */
  let UI = null; // { page, big: foto|null, t, show: pasa solo, run, cur, del, after }
  const fotos = () => (UI && UI.run ? list.filter(f => f.run === UI.run).sort((a, b) => a.t - b.t) : list);
  function open(o) { if (typeof Torre !== 'undefined') { Torre.toggleMap(false); Torre.showMap(0); } UI = Object.assign({ page: 0, big: null, t: 0, show: false, run: null, cur: 0, del: 0, dir: 0 }, o || {}); if (!loaded) opening.then(() => {}); }
  function close() { const f = UI && UI.after; UI = null; if (f) f(); }
  const image = f => { let im = urls.get(f.id); if (!im) { im = new Image(); im.src = URL.createObjectURL(f.img); urls.set(f.id, im); if (urls.size > 60) { const [k, v] = urls.entries().next().value; URL.revokeObjectURL(v.src); urls.delete(k); } } return im.complete && im.naturalWidth ? im : null; };
  function lay() {
    const W = innerWidth, H = innerHeight, m = Math.min(W / 844, H / 390), bw = Math.min(W - 40 * m, 800 * m), bh = Math.min(H - 64 * m, 330 * m), x = W / 2 - bw / 2, y = 52 * m, L = { W, H, m, book: { x, y, w: bw, h: bh }, done: { id: 'cerrar', x: W - 12 - 104 * m, y: 9 * m, w: 104 * m, h: 34 * m }, cards: [], per: 4 };
    const pw = bw / 2 - 34 * m, cw = Math.min(pw, (bh / 2 - 20 * m - 30 * m) * 1.6), ch = cw / 1.6; for (let k = 0; k < 4; k++) { const side = k >> 1, row = k & 1; L.cards.push({ x: x + (side ? bw / 2 + 16 * m : 18 * m) + (pw - cw) / 2, y: y + 16 * m + row * (bh / 2 - 6 * m), w: cw, h: ch }); }
    L.prev = { id: 'prev', x: x - 16 * m, y: y + bh / 2 - 24 * m, w: 34 * m, h: 48 * m }; L.next = { id: 'next', x: x + bw - 18 * m, y: y + bh / 2 - 24 * m, w: 34 * m, h: 48 * m };
    const gh = Math.min(H * 0.63, (W * 0.8) / 1.6 - 10 * m), gw = gh * 1.6; L.big = { x: W / 2 - gw / 2, y: H * 0.075, w: gw, h: gh }; const by = H - 50 * m, b = ['fav', 'bajar', 'borrar', 'volver'], q = 132 * m; L.btns = b.map((id, k) => ({ id, x: W / 2 - 2 * q - 9 * m + k * (q + 6 * m), y: by, w: q, h: 36 * m })); L.saltar = { id: 'saltar', x: W - 12 - 132 * m, y: H - 46 * m, w: 132 * m, h: 34 * m }; return L; }
  const inR = (x, y, r) => r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  const pages = () => Math.max(1, Math.ceil(fotos().length / 4));
  function pasa(n) { const p = clamp(UI.page + n, 0, pages() - 1); if (p !== UI.page) { UI.page = p; UI.dir = n; UI.flip = 0; UI.cur = 0; } }
  // deslizar con el dedo: pasa la página (o la foto, si hay una abierta)
  function desliza(n) { if (!UI || UI.show) return; if (UI.big) { const L = fotos(), i = L.indexOf(UI.big) + n; if (L[i]) { UI.big = L[i]; UI.del = 0; UI.page = i >> 2; } } else pasa(n); }
  function tap(x, y) { const L = lay(); if (!UI) return; if (UI.show) { if (inR(x, y, L.saltar) || UI.t > 0.6) { if (inR(x, y, L.saltar)) close(); else UI.st = 99; } return; }
    if (UI.big) { for (const b of L.btns) if (inR(x, y, b)) return accion(b.id); if (!inR(x, y, L.big)) UI.big = null; return; }
    if (inR(x, y, L.done)) return close(); if (inR(x, y, L.prev)) return pasa(-1); if (inR(x, y, L.next)) return pasa(1); L.cards.forEach((c, k) => { const f = fotos()[UI.page * 4 + k]; if (f && inR(x, y, c)) { UI.big = f; UI.del = 0; UI.cur = k; } }); }
  function accion(id) { const f = UI.big; if (!f) return; if (id === 'volver') UI.big = null; else if (id === 'fav') { f.fav = f.fav ? 0 : 1; put(f); } else if (id === 'bajar') bajar(f); else if (id === 'borrar') { if (UI.del) { del(f.id); UI.big = null; UI.del = 0; UI.page = Math.min(UI.page, pages() - 1); } else UI.del = 1; } }
  function key(e) { const k = e.key.toLowerCase(), c = e.code, ok = k === 'j' || k === 'enter' || k === ' ' || c === 'Numpad1'; if (!UI) return;
    if (UI.show) { if (c === 'Escape' || k === 'l') close(); else if (ok) UI.st = 99; return; } if (UI.big) { if (c === 'Escape' || k === 'l' || ok) UI.big = null; else if (k === 'f') accion('fav'); else if (k === 'g') accion('bajar'); else if (c === 'Delete') accion('borrar'); else if (k === 'a' || c === 'ArrowLeft' || k === 'd' || c === 'ArrowRight') { const L = fotos(), i = L.indexOf(UI.big), n = i + (k === 'a' || c === 'ArrowLeft' ? -1 : 1); if (L[n]) { UI.big = L[n]; UI.del = 0; UI.page = n >> 2; } } return; }
    if (c === 'Escape' || k === 'l' || c === 'Numpad3') return close(); const n = fotos().length - UI.page * 4; if (k === 'a' || c === 'ArrowLeft') { if (UI.cur > 1) UI.cur -= 2; else { pasa(-1); } } else if (k === 'd' || c === 'ArrowRight') { if (UI.cur < 2 && n > 2) UI.cur = Math.min(UI.cur + 2, n - 1); else pasa(1); } else if (k === 'w' || c === 'ArrowUp') UI.cur &= ~1; else if (k === 's' || c === 'ArrowDown') UI.cur = Math.min(UI.cur | 1, Math.max(0, n - 1)); else if (ok) { const f = fotos()[UI.page * 4 + UI.cur]; if (f) UI.big = f; } }
  /* la postal: papel con filo, la foto y su título; debajo, la cenefa del mundo */
  const CEN = { babilonia: ['#2c55b0', '#ffd24a'], egipto: ['#2aa8b8', '#e8dcc0'], angkor: ['#4f7a2e', '#d2473a'], andes: ['#b8302a', '#e0a030'], norte: ['#3a4a6a', '#c83a2a'], persia: ['#1a6a8a', '#e8a020'], cima: ['#4a3a90', '#ffe9a8'] };
  function postal(ctx, f, x, y, w, o = {}) { // (x, y, w: de la foto; el papel sobresale) — devuelve el alto del pie
    const u = o.u || IU.U(), h = w / 1.6, b = 5 * u, pie = o.pie || Math.max(22 * u, h * 0.15), P = IU.get(`po|${Math.round((w + b * 2) / u)}|${Math.round((h + b + pie) / u)}|${f.w}`, () => { const aw = Math.round((w + b * 2) / u), ah = Math.round((h + b + pie) / u), c = IU.horno(aw, ah, [2, 1], [[74, 48, 44], [[255, 250, 232], [206, 178, 132]]], IU.trama(aw, ah, [246, 234, 204], [226, 204, 160], { centro: false, pasos: 5 }), 255), g = c.getContext('2d'), [A, B] = CEN[f.w] || CEN.babilonia; for (let q = 4; q < aw - 4; q += 6) { g.fillStyle = A; g.fillRect(q, ah - 5, 6, 2); g.fillStyle = B; g.fillRect(q + 2, ah - 5, 2, 2); } return c; });
    ctx.fillStyle = 'rgba(20,8,16,0.4)'; ctx.fillRect(x - b + 3 * u, y - b + 4 * u, P.width * u, P.height * u); IU.dib(ctx, P, x - b, y - b, u); ctx.fillStyle = '#2a1a24'; ctx.fillRect(x - u, y - u, w + 2 * u, h + 2 * u); const im = image(f); if (im) { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, x, y, w, h); ctx.imageSmoothingEnabled = false; }
    const t = pie * 0.4 / Render.V.dpr, yy = y + h + pie * 0.44; IU.txt(ctx, f.tit, x + 2 * u, yy, t, { c: '#4a2438', sombra: false, f: 'Cinzel, serif', max: w * 0.66 }); const wn = Menus.WN[f.w] || ''; IU.txt(ctx, wn + ' · piso ' + f.piso, x + w - 2 * u, yy, t * 0.7, { c: '#8a6258', sombra: false, al: 'right', max: w * 0.32 }); if (f.sub && pie > 30 * u) IU.txt(ctx, f.sub, x + 2 * u, yy + pie * 0.28, t * 0.66, { c: '#7a5060', sombra: false, max: w * 0.8 });
    if (f.fav) IU.ico(ctx, 'nivel', x + w - 4 * u, y + 4 * u, 1); return pie; }
  // bajar: la postal entera en una imagen (para compartirla)
  async function bajar(f) { try { const im = image(f); if (!im) return; const w = 1200, h = 750, u = 4, b = 5 * u, pie = 150, c = Pix.canvas(w + b * 2, h + b + pie), g = c.getContext('2d'); postal(g, f, b, b, w, { u, pie }); const bl = await new Promise(r => c.toBlob(r, 'image/png')), nm = 'BABEL ' + f.tit.replace(/[^\p{L}\p{N} ]/gu, '') + '.png', file = typeof File === 'function' ? new File([bl], nm, { type: 'image/png' }) : null;
      if (file && navigator.canShare && navigator.canShare({ files: [file] }) && Hud.touch) { await navigator.share({ files: [file], title: 'BABEL · ' + f.tit }); return; } const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = nm; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 8000); } catch (e) { /* lo canceló */ } }
  function libro(aw, ah) { return IU.get(`li|${aw}|${ah}`, () => Pix.bake(aw, ah, g => { const C = (n, i) => Pal.c(n, i); g.fillStyle = C('leather', 0); g.fillRect(0, 2, aw, ah - 2); g.fillStyle = C('leather', 2); g.fillRect(1, 2, aw - 2, ah - 5); g.fillStyle = C('leather', 4); g.fillRect(1, 2, aw - 2, 1); for (const [x, y] of [[0, 1], [aw - 12, 1], [0, ah - 13], [aw - 12, ah - 13]]) { g.fillStyle = C('gold', 3); g.fillRect(x, y, 12, 12); g.fillStyle = C('gold', 5); g.fillRect(x, y, 12, 1); g.fillRect(x, y, 1, 12); g.fillStyle = C('gold', 1); g.fillRect(x + 4, y + 4, 4, 4); }
      const P = 6, cx = aw / 2; for (let k = 3; k >= 0; k--) { g.fillStyle = k % 2 ? '#d8c090' : '#b89a68'; g.fillRect(P - k, P + k, aw - 2 * P + 2 * k, ah - 2 * P); } for (const s of [0, 1]) { const x0 = s ? cx : P, w = cx - P, gr = g.createLinearGradient(x0, 0, x0 + w, 0); if (s) { gr.addColorStop(0, '#a88a5c'); gr.addColorStop(0.1, '#e2cc9c'); gr.addColorStop(1, '#f2e4c0'); } else { gr.addColorStop(0, '#f2e4c0'); gr.addColorStop(0.9, '#e2cc9c'); gr.addColorStop(1, '#a88a5c'); } g.fillStyle = gr; g.fillRect(x0, P, w, ah - 2 * P); }
      g.fillStyle = '#8a6a44'; g.fillRect(cx - 1, P, 2, ah - 2 * P); g.fillStyle = C('crimson', 3); g.fillRect(cx + 8, 0, 5, ah - 14); g.fillStyle = C('crimson', 5); g.fillRect(cx + 8, 0, 1, ah - 14); }, { pal: Pal.set('leather', 'gold', 'crimson').concat([[216, 192, 144], [184, 154, 104], [168, 138, 92], [226, 204, 156], [242, 228, 192], [138, 106, 68], [234, 216, 174]]), dither: 0.7, outline: false })); }
  function draw(ctx, real) {
    if (!UI) return; UI.t += real || 1 / 60; const L = lay(), d = Render.V.dpr, u = IU.U(), m = L.m, F = fotos(), W = L.W * d, H = L.H * d; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; IU.telon(ctx, '#ffb060', UI.show ? 0.94 : 0.82);
    if (UI.show) { drawShow(ctx, L, F, real || 1 / 60, W, H, d, m, u); ctx.restore(); return; }
    const B = L.book; IU.titulo(ctx, 'El álbum de la torre', 24 * m * d, 33 * m * d, 22 * m, { al: 'left', sombra: true }); if (!UI.big) IU.boton(ctx, L.done.x * d, L.done.y * d, L.done.w * d, L.done.h * d, 'Cerrar', { on: 1, tam: 13.5 * m });
    IU.dib(ctx, libro(Math.round(B.w * d / u) & ~1, Math.round(B.h * d / u)), B.x * d, B.y * d, u);
    if (!F.length) { IU.titulo(ctx, 'Todavía en blanco', (B.x + B.w * 0.25) * d, (B.y + B.h * 0.42) * d, 17 * m, { rampa: 'brasa', max: B.w * 0.4 * d }); IU.parrafo(ctx, loaded ? 'Aquí quedan solas las fotos de los mejores momentos: un jefe que cae, una Ascensión doble, un rescate, una mascota… y la caída más tonta.' : 'Abriendo el álbum…', (B.x + B.w * 0.25) * d, (B.y + B.h * 0.52) * d, 11.5 * m, B.w * 0.36 * d, { c: '#6a4438', al: 'center', sombra: false, lh: 1.3 }); IU.dib(ctx, camara(), (B.x + B.w * 0.75) * d - 17 * u, (B.y + B.h * 0.42) * d - 14 * u, u * 2); }
    UI.flip = Math.min(1, (UI.flip == null ? 1 : UI.flip) + (real || 1 / 60) * 4); const fl = UI.flip, sl = (1 - fl) * 26 * m * d * Math.sign(UI.dir || 1);
    L.cards.forEach((c, k) => { const f = F[UI.page * 4 + k]; if (!f) return; ctx.globalAlpha = fl; postal(ctx, f, c.x * d + sl, c.y * d, c.w * d, {}); ctx.globalAlpha = 1; if (!Hud.touch && UI.cur === k && !UI.big) IU.foco(ctx, c.x * d - 5 * u, c.y * d - 5 * u, c.w * d + 10 * u, c.h * d + 32 * u, '#ffb040'); });
    if (pages() > 1 && !UI.big) { IU.boton(ctx, L.prev.x * d, L.prev.y * d, L.prev.w * d, L.prev.h * d, '‹', { off: !UI.page, tam: 22 * m }); IU.boton(ctx, L.next.x * d, L.next.y * d, L.next.w * d, L.next.h * d, '›', { off: UI.page >= pages() - 1, tam: 22 * m }); IU.txt(ctx, `${UI.page + 1} de ${pages()}`, (B.x + B.w - 24 * m) * d, (B.y + B.h) * d - 11 * u, 9.5 * m, { c: '#6a4438', al: 'right', sombra: false }); }
    if (!Hud.touch) IU.txt(ctx, UI.big ? 'A y D: otra foto · F: favorita · G: bajar · Supr dos veces: borrar · Esc: volver' : 'WASD: elegir · J: ver · L o Esc: cerrar', W / 2, H - 5 * d, 9.5, { c: '#cdb9a8', al: 'center' });
    if (UI.big) { ctx.fillStyle = 'rgba(7,4,12,0.8)'; ctx.fillRect(0, 0, W, H); const g = L.big; postal(ctx, UI.big, g.x * d, g.y * d, g.w * d, { pie: Math.max(44 * u, 46 * m * d) }); for (const b of L.btns) IU.boton(ctx, b.x * d, b.y * d, b.w * d, b.h * d, b.id === 'fav' ? (UI.big.fav ? '★ Favorita' : '☆ Favorita') : b.id === 'bajar' ? (Hud.touch ? 'Compartir' : 'Bajar') : b.id === 'borrar' ? (UI.del ? '¿Seguro?' : 'Borrar') : 'Volver', { on: b.id === 'volver' || (b.id === 'fav' && UI.big.fav), c: b.id === 'borrar' && UI.del ? '#d8303a' : undefined, tam: 12.5 * m }); }
    ctx.restore(); }
  // al terminar la torre: las fotos de esa subida pasan solas, una por una
  function drawShow(ctx, L, F, real, W, H, d, m, u) { if (!F.length) { if (loaded || UI.t > 3) close(); return; } UI.i = UI.i || 0; UI.st = (UI.st || 0) + real; if (UI.st > 3.4) { UI.st = 0; UI.i++; if (UI.i >= F.length) { const run = UI.run, after = UI.after; UI = null; open({ run, after }); return; } }
    const f = F[UI.i], s = UI.st, a = clamp(Math.min(s / 0.4, (3.4 - s) / 0.35), 0, 1), g = L.big, k = 1 + s * 0.012, w = g.w * d * k, x = W / 2 - w / 2, y = H * 0.1 - (k - 1) * g.h * d / 2 + (1 - clamp(s / 0.4, 0, 1)) * 20 * d; IU.titulo(ctx, 'Su subida', 20 * m * d, 30 * m * d, 18 * m, { al: 'left' }); ctx.globalAlpha = a; ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(((UI.i % 3) - 1) * 0.012); ctx.translate(-W / 2, -H / 2); postal(ctx, f, x, y, w, { pie: 46 * m * d }); ctx.restore(); ctx.globalAlpha = 1;
    IU.txt(ctx, `${UI.i + 1} de ${F.length}`, W / 2, H - 18 * m * d, 11 * m, { c: '#cdb9a8', al: 'center' }); IU.boton(ctx, L.saltar.x * d, L.saltar.y * d, L.saltar.w * d, L.saltar.h * d, 'Saltar', { tam: 13 * m }); }

  /* ---------- el atril del campamento ---------- */
  const atril = () => IU.get('atril', () => Pix.bake(34, 36, g => { g.translate(17, 34); const C = (n, i) => Pal.c(n, i); g.fillStyle = C('wood', 1); g.fillRect(-7, -4, 14, 4); g.fillStyle = C('wood', 3); g.fillRect(-7, -4, 14, 1); g.fillStyle = C('wood', 2); g.fillRect(-2, -20, 4, 17); g.fillStyle = C('wood', 4); g.fillRect(-2, -20, 1, 17); g.fillStyle = C('leather', 1); g.beginPath(); g.moveTo(-14, -19); g.lineTo(14, -19); g.lineTo(12, -30); g.lineTo(-12, -30); g.closePath(); g.fill();
    g.fillStyle = '#f2e4c0'; g.beginPath(); g.moveTo(-12.5, -20.5); g.lineTo(0, -19.5); g.lineTo(0, -29); g.lineTo(-11, -30.5); g.closePath(); g.fill(); g.fillStyle = '#e2cc9c'; g.beginPath(); g.moveTo(12.5, -20.5); g.lineTo(0, -19.5); g.lineTo(0, -29); g.lineTo(11, -30.5); g.closePath(); g.fill(); g.fillStyle = '#4a78d8'; g.fillRect(-9, -28, 6, 4); g.fillStyle = '#e0603a'; g.fillRect(3, -28, 6, 4); g.fillStyle = '#8a6a44'; g.fillRect(-9, -23, 6, 1); g.fillRect(3, -23, 6, 1); g.fillStyle = C('crimson', 3); g.fillRect(-1, -30, 2, 12); g.fillStyle = C('gold', 5); g.fillRect(-14, -19, 28, 1); }, { pal: Pal.set('wood', 'leather', 'crimson', 'gold').concat([[242, 228, 192], [226, 204, 156], [74, 120, 216], [224, 96, 58], [138, 106, 68]]), dither: 0.1, outline: true, rim: 0.35 }));
  function camp(R, T) { const x = 404, y = 196; R.props.push({ x, y, img: atril(), ox: 17, oy: 34, shadow: 11 }); T.solid(R, x - 9, y - 5, x + 9, y + 1); R.lights.push({ x, y: y - 24, r: 60, c: [255, 220, 150], a: 0.4 });
    T.inter(R, { x, y: y + 10, r: 30, o: { k: 'album', ui: 1 }, label: () => 'EL ÁLBUM', sub: () => (list.length ? list.length + (list.length === 1 ? ' foto' : ' fotos') : 'Las fotos se toman solas'), use: h => { if (G.ctrl[h.id] === 'human' && (!G.net || typeof NetPlay === 'undefined' || NetPlay.local(h.id) >= 0)) open(); } }); }
  // se cuelga de las pantallas (como los demás puestos)
  { const _o = Equipo.isOpen, _d = Equipo.draw, _t = Equipo.tap, _k = Equipo.key, _c = Equipo.close; Equipo.isOpen = () => _o() || !!UI; Equipo.draw = ctx => { _d(ctx); if (UI) draw(ctx); }; Equipo.tap = (x, y) => { if (!UI) return _t(x, y); tap(x, y); return true; }; Equipo.key = e => { if (!UI) return _k(e); key(e); return true; }; Equipo.close = () => { _c(); UI = null; }; }
  return { open, close, isOpen: () => !!UI, draw, tap, desliza, key, mira, toma, aviso, camp, lay, postal, pide, fotos: () => list, get ui() { return UI; }, ready: () => loaded, opening, put, del, prune, BN };
})();
