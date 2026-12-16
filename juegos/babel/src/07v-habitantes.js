/* =========================================================================
   LOS HABITANTES CON OFICIO (fase 11) — dos personas que se rescatan en los
   pisos de arriba y, una vez libres, se quedan a vivir en el campamento para
   siempre (en este aparato: bab_habitantes). Desde la siguiente partida ya
   están junto al fuego desde el piso 1.
   · MAMA QORI, LA TEJEDORA — presa en los Andes (piso 4). Su telar de cintura
     tiñe la ropa de cada oficio y teje un dibujo en la capa. El paño de la
     capa sigue siendo del color del jugador (así se encuentran en la pelea):
     los hilos del dibujo son del tinte. Los tintes y los tejidos se
     coleccionan (bab_telar) y lo raro cuesta: cada jefe vencido SIN QUE
     NADIE CAIGA da su tinte; cada jefe vencido, su tejido; la Viajera a
     veces regala la púrpura de Tiro; completar la torre, el hilo de oro.
     Lo que lleva puesto cada oficio también se guarda en el aparato.
   · GORDAFARID, LA MAESTRA DE ARMAS — presa en Persia (piso 6), la heroína
     del Shahnameh que enfrentó a Sohrab. Su patio de armas templa el arma
     puesta en otro tipo a elección (se queda con su rareza, sus mejoras y
     sus rasgos; pagando partes y oro) y enseña a olvidar los talentos del
     oficio para repartirlos otra vez.
   En una partida: G.hab = { tejedora, maestra } (1 = ya vivía en este
   aparato, 2 = la rescataron en esta partida; la partida lo guarda y quien
   la juegue se la queda) y G.tej[i] = { t: tinte, p: tejido } de cada héroe.
   En línea: el anfitrión manda G.hab y G.tej en «sl»; cada aparato manda su
   aspecto ('tej') y sus habitantes ('hab'); lo que se gana llega con 'telar+'.
   ========================================================================= */
const Habitantes = (() => {
  const G = Game.G, HKEY = 'habitantes', TKEY = 'telar';
  const KIND = {
    tejedora: { world: 'andes', lugar: 'EL TELAR', corto: 'LA TEJEDORA', col: '#ff9a6a' },
    maestra: { world: 'persia', lugar: 'EL PATIO DE ARMAS', corto: 'LA MAESTRA DE ARMAS', col: '#7fe0d8' },
    cuidadora: { world: 'norte', lugar: 'EL CORRAL', corto: 'LA CUIDADORA DE BESTIAS', col: '#9ff6ff' },
    monje: { world: 'angkor', lugar: 'EL HUERTO DE LAS POCIONES', corto: 'EL MONJE JARDINERO', col: '#9fe87a' } };
  const LINES = {
    tejedora: { pre: ['¡Sáquenme de aquí! ¡Tengo lana por teñir!', '¡Cuidado, ahí vienen los guardias!'],
      free: '¡Libre! Soy Mama Qori. En el campamento les tiño la ropa y les tejo la capa.',
      camp: ['El rojo sale de la cochinilla; el azul, del añil; el amarillo, de la flor de q\'olle.', 'Los tintes raros los guardan los jefes. Solo los sueltan si nadie cae.',
        'Su capa sigue siendo de su color: así se encuentran en la pelea. El dibujo se lo tejo yo.', 'Cada tejido cuenta una historia. ¿Cuál cuenta el suyo?'] },
    maestra: { pre: ['¡Me quitaron el sable! ¡Ayúdenme!', '¡Atrás, que vienen!'],
      free: 'Soy Gordafarid. Gracias. En el campamento les templo las armas y les enseño.',
      camp: ['En mi castillo detuve a Sohrab con la lanza. A ustedes les enseño lo que sé.', 'Un arma no se elige una vez: se elige cada día.',
        'Lo aprendido se puede olvidar. Lo vivido, no.', 'Tráiganme su arma. La templo en la forma que pidan.'] },
    cuidadora: { pre: ['¡Mis animales! ¿Quién los va a cuidar ahora?', '¡Cuidado, que vuelven!'],
      free: 'Soy Ylva. En el campamento armo un corral: ahí vivirán las mascotas que encuentren.',
      camp: ['Las mascotas se esconden en los sótanos y en las salas secretas. Búsquenlas.', 'Cada una ayuda a su manera. Ninguna pelea por ustedes.',
        'El cuervo ve lo que ustedes no ven.', 'Elijan con cuál subir. Las demás me hacen compañía.'] },
    monje: { pre: ['¡Las raíces me tienen atrapado! ¡Y los guardias!', '¡Cuidado!'], free: 'Gracias. Soy Sopheak. En el campamento les preparo una poción antes de cada subida.', camp: [] } };
  const BOSS_N = { lamassu: 'al Lamassu', esfinge: 'a la Esfinge', naga: 'a la Naga', amaru: 'al Amaru', lobo: 'al Gran Lobo', simurgh: 'a la Simurgh', arquitecto: 'al Arquitecto' };
  const TINTES = [
    { id: 'natural', n: 'Sin teñir', d: 'Los colores de siempre del oficio' },
    { id: 'cochinilla', n: 'Cochinilla', d: 'Rojo carmín: un insecto que vive en los cactus de los Andes', base: 1 },
    { id: 'anil', n: 'Añil', d: 'Azul profundo, de las hojas de una planta', base: 1 },
    { id: 'chilca', n: 'Chilca', d: 'Verde de un arbusto de la puna', base: 1 },
    { id: 'qolle', n: 'Q\'olle', d: 'Amarillo de una flor de las montañas', base: 1 },
    { id: 'babilonia', n: 'Azul de Babilonia', d: 'Lapislázuli molido, como la puerta de Ishtar', boss: 'lamassu' },
    { id: 'egipcio', n: 'Azul egipcio', d: 'El primer color fabricado por personas', boss: 'esfinge' },
    { id: 'jade', n: 'Seda de jade', d: 'El verde de los templos de Angkor', boss: 'naga' },
    { id: 'amaru', n: 'Fuego del Amaru', d: 'El rojo naranja de la serpiente de dos cabezas', boss: 'amaru' },
    { id: 'aurora', n: 'Aurora', d: 'Verde y violeta, como el cielo del norte', boss: 'lobo' },
    { id: 'azafran', n: 'Azafrán', d: 'El oro naranja de los jardines de Persia', boss: 'simurgh' },
    { id: 'noche', n: 'Noche de la Cima', d: 'El azul de las estrellas más altas', boss: 'arquitecto' },
    { id: 'purpura', n: 'Púrpura de Tiro', d: 'El tinte más caro del mundo antiguo', how: 'La Viajera de las Mil Puertas, a veces, cuando la suerte sale bien' },
    { id: 'oro', n: 'Hilo de oro', d: 'Para los que llegaron a la cima de la torre', how: 'Completar la torre' } ];
  const TEJIDOS = [
    { id: 'liso', n: 'Liso', d: 'Sin dibujo: solo el color del jugador' },
    { id: 'tocapu', n: 'Tocapus', d: 'Cuadritos con signos, como en las túnicas de los incas', base: 1 },
    { id: 'escalonado', n: 'Escalonado', d: 'Las gradas de las montañas, en zigzag', base: 1 },
    { id: 'roseta', n: 'Rosetas de Ishtar', d: 'Las flores de los muros de Babilonia', boss: 'lamassu' },
    { id: 'ondas', n: 'Ondas del Nilo', d: 'El río que da la vida', boss: 'esfinge' },
    { id: 'loto', n: 'Lotos', d: 'Los estanques de Angkor', boss: 'naga' },
    { id: 'chakana', n: 'Chakana', d: 'La cruz andina de las tres gradas', boss: 'amaru' },
    { id: 'nudos', n: 'Nudos del norte', d: 'Lazos sin fin, como en las iglesias de madera', boss: 'lobo' },
    { id: 'girih', n: 'Estrellas de girih', d: 'La geometría de los azulejos persas', boss: 'simurgh' },
    { id: 'estrellas', n: 'Cielo de la Cima', d: 'Estrellas sobre la capa', boss: 'arquitecto' } ];
  const T_ID = TINTES.map(t => t.id), P_ID = TEJIDOS.map(t => t.id);
  const tintHex = id => (Hero.TINTE[id] ? Hero.TINTE[id][0] : '#e8d8b0');
  const howTo = (it, cat) => it.how || (it.base ? 'Mama Qori lo da al quedar libre' : it.boss ? (cat === 'tintes' ? 'Vencer ' + BOSS_N[it.boss] + ' sin que nadie caiga' : 'Vencer ' + BOSS_N[it.boss]) : '');
  const online = () => typeof NetPlay !== 'undefined' && NetPlay.on && G.net;
  const isLocal = i => !online() || NetPlay.local(i) >= 0;

  /* ---------- lo guardado en el aparato ---------- */
  function habDev() { const h = Store.get(HKEY, {}); return h && typeof h === 'object' ? Object.assign({}, h) : {}; }
  function keep(k) { if (!KIND[k]) return; const h = habDev(); if (!h[k]) { h[k] = 1; Store.set(HKEY, h); } if (k === 'tejedora') unlock(TINTES.filter(t => t.base).map(t => t.id), TEJIDOS.filter(t => t.base).map(t => t.id)); }
  function tel() { const d = Object.assign({ tintes: [], tejidos: [], puesto: {} }, Store.get(TKEY, {}));
    if (!Array.isArray(d.tintes)) d.tintes = []; if (!Array.isArray(d.tejidos)) d.tejidos = []; if (!d.puesto || typeof d.puesto !== 'object') d.puesto = {}; return d; }
  const owned = (cat, id) => id === 'natural' || id === 'liso' || tel()[cat].includes(id);
  // lo nuevo que se gana (devuelve lo que de verdad era nuevo)
  function unlock(tin, tej) { const T = tel(), nt = (tin || []).filter(id => T_ID.includes(id) && id !== 'natural' && !T.tintes.includes(id)), np = (tej || []).filter(id => P_ID.includes(id) && id !== 'liso' && !T.tejidos.includes(id));
    if (nt.length || np.length) { T.tintes = T.tintes.concat(nt); T.tejidos = T.tejidos.concat(np); Store.set(TKEY, T); } return { t: nt, p: np }; }
  const clean = l => { const o = {}; if (l && T_ID.includes(l.t) && l.t !== 'natural') o.t = l.t; if (l && P_ID.includes(l.p) && l.p !== 'liso') o.p = l.p; return o; };

  /* ---------- al empezar o seguir una partida ---------- */
  function load(save) {
    const dev = habDev(), s = (save && save.habitantes) || {}; G.hab = {};
    for (const k in KIND) { const v = Math.max(s[k] | 0 ? Math.min(2, s[k] | 0) : 0, dev[k] ? 1 : 0); if (v) G.hab[k] = v; if ((s[k] | 0) === 2) keep(k); } // (la rescató esta partida: se queda en este aparato)
    const T = tel(); G.tej = G.heroes.map((h, i) => (isLocalAt(i) ? clean(T.puesto[h.kind]) : {}));
    finDone = false;
  }
  // (al empezar en línea G.net todavía no está: se mira el asiento)
  const isLocalAt = i => !(typeof NetPlay !== 'undefined' && NetPlay.on && NetPlay.isClient !== undefined && NetPlay.seats && NetPlay.seats.length && NetPlay.local(i) < 0);
  const saveData = () => ({ habitantes: Object.assign({}, G.hab || {}) });
  // en línea: mi aspecto y mis habitantes al anfitrión
  function tell(i) { if (!online() && !(typeof NetPlay !== 'undefined' && NetPlay.on)) return; const h = G.heroes[i]; if (!h) return;
    NetPlay.send({ t: 'tej', who: i, l: clean(tel().puesto[h.kind]) }, true, 'host'); NetPlay.send({ t: 'hab', h: habDev() }, true, 'host'); }
  // el remoto: lo que manda el anfitrión
  function fromHost(hab, tej) {
    if (hab && typeof hab === 'object') { G.hab = {}; for (const k in KIND) { const v = hab[k] | 0; if (v) G.hab[k] = Math.min(2, v); if (v === 2 && !habDev()[k]) keep(k); } }
    if (Array.isArray(tej) && tej.length === 2) G.tej = tej.map(clean);
  }
  if (typeof NetPlay !== 'undefined') NetPlay.onMsg(d => {
    if (!d || typeof d !== 'object') return;
    if (d.t === 'tej' && NetPlay.isHost && G.net && (d.who === 0 || d.who === 1) && NetPlay.local(d.who) < 0) { G.tej = G.tej || [{}, {}]; G.tej[d.who] = clean(d.l); if (typeof Equipo !== 'undefined') Equipo.sync(d.who); }
    else if (d.t === 'hab' && NetPlay.isHost && G.net && d.h && typeof d.h === 'object') { G.hab = G.hab || {}; for (const k in KIND) if (d.h[k] && !G.hab[k]) G.hab[k] = 1; }
    else if (d.t === 'telar+' && NetPlay.isClient && G.net) { const n = unlock(Array.isArray(d.d) ? d.d : [], Array.isArray(d.p) ? d.p : []); announce(n, d.x | 0, d.y | 0); }
  });

  /* ---------- el rescate (Torre: el prisionero de los Andes y de Persia) ---------- */
  function captive(F) { for (const k in KIND) if (KIND[k].world === F.world && !(G.hab && G.hab[k])) return k; return null; }
  function rescue(k, p) {
    G.hab = G.hab || {}; G.hab[k] = 2; keep(k);
    G.banner = { s: '¡ES ' + KIND[k].corto + '! · ' + KIND[k].lugar + ' EN EL CAMPAMENTO', t: 0, life: 3.2 };
    const c = KIND[k].col; for (const h of G.heroes) FX.play('gift', { x: Math.round(h.x), y: Math.round(h.y), x0: Math.round(p.x), y0: Math.round(p.y - 40), k: 'dye', c });
    if (k === 'tejedora') Game.later(1.4, () => { for (const h of G.heroes) FX.text(h.x, h.y - 96, '+4 TINTES · +2 TEJIDOS', '#ffd0a0', true); });
  }

  /* ---------- lo que se gana: tintes de los jefes, la púrpura, el hilo de oro ---------- */
  function announce(n, x, y) {
    if (!n || (!n.t.length && !n.p.length)) return; const names = n.t.map(id => TINTES.find(t => t.id === id).n).concat(n.p.map(id => TEJIDOS.find(t => t.id === id).n));
    const col = n.t.length ? tintHex(n.t[0]) : '#ffd0a0';
    Game.later(3.2, () => { G.banner = { s: (n.t.length ? '¡TINTE NUEVO! · ' : '¡TEJIDO NUEVO! · ') + names.join(' · ').toUpperCase() + (G.hab && G.hab.tejedora ? '' : ' · (PARA LA TEJEDORA)'), t: 0, life: 3 };
      if (!(online() && NetPlay.isClient)) for (const h of G.heroes) FX.play('gift', { x: Math.round(h.x), y: Math.round(h.y), x0: x || null, y0: y || null, k: 'dye', c: col }); });
  }
  function prize(tin, tej, x, y) { // (anfitrión o sin red): se gana en los dos aparatos
    const n = unlock(tin, tej); if (online() && NetPlay.isHost) NetPlay.send({ t: 'telar+', d: tin, p: tej, x: Math.round(x || 0), y: Math.round(y || 0) }, true, '*'); announce(n, x, y);
  }
  if (typeof Equipo !== 'undefined') { const _bd = Equipo.bossDrop;
    Equipo.bossDrop = set => { const clean2 = !G.bossFall, src = G.foes.find(e => e.boss) || null; _bd(set);
      const tin = clean2 ? TINTES.filter(t => t.boss === set).map(t => t.id) : [], tej = TEJIDOS.filter(t => t.boss === set).map(t => t.id);
      prize(tin, tej, src ? src.x : null, src ? src.y - 60 : null); }; }
  // la Viajera: una de cada cuatro veces que la suerte sale bien, la púrpura de Tiro (una sola tirada por sala)
  function luck(x, y) { const R = G.room; if (!R || R.luckDone) return; R.luckDone = true; if (rnd() < 0.25 && !owned('tintes', 'purpura')) prize(['purpura'], [], x, y); }

  /* ---------- el campamento ---------- */
  function camp(R, F, T) {
    if (G.hab && G.hab.tejedora) {
      const lx = 482, ly = 262; T.rug(R, lx + 6, ly + 6, 112, 30, 'andes');
      R.props.push({ x: lx, y: ly, img: Util.loom(), ox: 46, oy: 56, shadow: 34 }); T.solid(R, lx - 44, ly - 8, lx + 40, ly + 1);
      const n = T.npc(R, 'andes', 'tejedora', lx + 56, ly - 2, { greet: true, lines: LINES.tejedora.camp });
      T.inter(R, { x: lx + 30, y: ly + 12, r: 44, o: { k: 'telar', ui: 1 }, label: () => 'EL TELAR', sub: () => n.name + ' · tintes y tejidos', use: h => openLocal('telar', h) });
      R.lights.push({ x: lx - 12, y: ly - 18, r: 80, c: [255, 170, 110], a: 0.32 });
      (R.habFx = R.habFx || []).push({ k: 'vapor', pts: [[lx - 24, ly - 15, '#ff8aa0'], [lx - 12, ly - 16, '#9ab8ff'], [lx, ly - 15, '#ffe08a']] });
    }
    if (G.hab && G.hab.maestra) {
      const ax = 140, ay = 306; T.rug(R, ax + 12, ay + 6, 110, 30, 'persia');
      R.props.push({ x: ax, y: ay, img: Util.armory(), ox: 42, oy: 62, shadow: 32 }); T.solid(R, ax - 38, ay - 8, ax + 38, ay + 1);
      const n = T.npc(R, 'persia', 'maestra', ax + 56, ay - 2, { greet: true, lines: LINES.maestra.camp });
      T.inter(R, { x: ax + 40, y: ay + 12, r: 44, o: { k: 'armas', ui: 1 }, label: () => 'EL PATIO DE ARMAS', sub: () => n.name + ' · armas y talentos', use: h => openLocal('armas', h) });
      (R.habFx = R.habFx || []).push({ k: 'brillo', x: ax + 64, y: ay - 52 });
    }
    if (G.hab && G.hab.cuidadora) { // el corral: las mascotas que no van con nadie viven adentro
      const cx = 84, cy = 252; R.props.push({ x: cx, y: cy - 36, img: Util.corral('back'), ox: 52, oy: 14, shadow: 0 }, { x: cx, y: cy, img: Util.corral('front'), ox: 52, oy: 50, shadow: 0 });
      T.solid(R, cx - 50, cy - 50, cx + 50, cy - 40); T.solid(R, cx - 50, cy - 6, cx - 20, cy + 1); T.solid(R, cx + 18, cy - 6, cx + 50, cy + 1);
      const n = T.npc(R, 'norte', 'cuidadora', cx - 30, cy - 18, { greet: true, lines: LINES.cuidadora.camp }); // (adentro del corral, con sus animales)
      T.inter(R, { x: cx, y: cy + 10, r: 46, o: { k: 'corral', ui: 1 }, label: () => 'EL CORRAL', sub: () => n.name + ' · las mascotas', use: h => openLocal('corral', h) });
      R.corral = { x0: cx - 40, x1: cx + 40, y0: cy - 30, y1: cy - 12 };
    }
    if (typeof Viva !== 'undefined') Viva.camp(R, F, T); // el altar de las maldiciones y el huerto del monje
  }
  function openLocal(k, h) { if (isLocal(h.id) && G.ctrl[h.id] === 'human') open(k, h.id); }
  // cada cuadro (cosmético, en cada aparato): vapor de las ollas, el sable que destella; el hilo de oro al terminar la torre
  let finDone = false;
  function tick(real) {
    const R = G.room; if (R && R.habFx) for (const f of R.habFx) {
      if (f.k === 'vapor') for (const [x, y, c] of f.pts) { if (rnd() < real * 5) FX.cpart({ x: x + rr(-2, 2), y: y + 12, z: 12, vx: rr(-4, 4), vy: 0, vz: rr(10, 18), g: -4, life: rr(1, 1.8), col: rnd() < 0.3 ? c : '#e8e0f0', size: 1, floor: false, drag: 0.98 }); }
      else if (f.k === 'brillo' && rnd() < real * 0.5) FX.add({ k: 'spark', x: f.x + rr(-3, 3), y: f.y + rr(-6, 6), life: 0.3, rot: rnd() });
    }
    if (G.fin && G.fin.saved && !finDone) { finDone = true; unlock(['oro'], []); }
  }

  /* =====================================================================
     LAS DOS PANTALLAS — se abren en el aparato del héroe que las usa
     (como la forja). Sin conexión pausan el juego.
     ===================================================================== */
  let UI = null; // { k: 'telar'|'armas', who, cat, i, tab, sel, t }
  function open(k, who) { if (typeof Torre !== 'undefined') { Torre.toggleMap(false); Torre.showMap(0); } G.itemCard = null;
    const L = (G.tej && G.tej[who]) || {};
    UI = k === 'telar' ? { k, who, cat: 'tintes', i: Math.max(0, T_ID.indexOf(L.t || 'natural')), t: 0 } : k === 'corral' ? { k, who, i: Math.max(0, PIDS().indexOf((G.pet && G.pet[who]) || 'ninguna')), t: 0 } : { k, who, tab: 'armas', sel: ((G.eq && G.eq[who] && G.eq[who].weapon) || {}).wt | 0, t: 0, conf: 0 }; }
  const PIDS = () => ['ninguna'].concat(typeof Mascotas !== 'undefined' ? Mascotas.IDS : []);
  const close = () => { UI = null; };
  const inR = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  /* ---------- poner un tinte o un tejido (gratis; se guarda en el aparato, por oficio) ---------- */
  function choose(i, cat, id) {
    const h = G.heroes[i]; if (!h || !owned(cat, id)) return false; const T = tel(), cur = Object.assign({}, T.puesto[h.kind] || {});
    if (cat === 'tintes') cur.t = id; else cur.p = id; T.puesto[h.kind] = clean(cur); Store.set(TKEY, T);
    G.tej = G.tej || [{}, {}]; G.tej[i] = clean(cur);
    if (online() && NetPlay.isClient) NetPlay.send({ t: 'tej', who: i, l: G.tej[i] }, true, 'host'); else if (typeof Equipo !== 'undefined') Equipo.sync(i);
    FX.burst(h.x, h.y - 24, 14, 12, [cat === 'tintes' ? tintHex(id) : '#ffe9a8', '#ffffff'], 70, { add: true, g: 40 }); return true;
  }
  /* ---------- íconos: la madeja de cada tinte y la muestra de cada tejido ---------- */
  const icache = new Map();
  function skein(id) {
    const key = 's' + id; if (icache.has(key)) return icache.get(key);
    const ramp = id === 'natural' ? 'linen' : 'tinte_' + id, C = i => Pal.c(ramp, i);
    const c = Pix.bake(22, 22, g => { g.translate(11, 12);
      g.fillStyle = C(1); g.beginPath(); g.ellipse(0, 1, 8, 6.5, -0.3, 0, TAU); g.fill(); g.fillStyle = C(3); g.beginPath(); g.ellipse(-1, 0, 6.5, 5, -0.3, 0, TAU); g.fill();
      g.strokeStyle = C(4); g.lineWidth = 1; for (let k = -2; k <= 2; k++) { g.beginPath(); g.ellipse(-1 + k * 1.6, 0, 1.6, 4.6, 0.5, 0, TAU); g.stroke(); }
      g.fillStyle = C(5 > Pal.R[ramp].length - 1 ? Pal.R[ramp].length - 1 : 5); g.fillRect(-4, -4, 3, 1); g.fillStyle = Pal.c('wood', 3); g.fillRect(6, -7, 2, 2); g.strokeStyle = C(2); g.beginPath(); g.moveTo(7, -6); g.quadraticCurveTo(10, -2, 7, 3); g.stroke();
    }, { pal: Pal.set(ramp, 'wood').concat([[255, 255, 255]]), dither: 0, outline: true, rim: 0.4 });
    icache.set(key, c); return c;
  }
  function sample(id, player, dye) {
    const key = 'p' + id + player + (dye || ''); if (icache.has(key)) return icache.get(key);
    const cape = player ? 'capeJ2' : 'capeJ1', M = { dyed: !!dye, weave: id, c: (n, i) => Pal.c(n === 'dye' ? 'tinte_' + dye : n === 'cape' ? cape : n, i) };
    const c = Pix.bake(20, 24, g => {
      g.beginPath(); g.moveTo(5, 1); g.lineTo(16, 1); g.lineTo(18, 23); g.lineTo(3, 23); g.closePath(); const gr = g.createLinearGradient(0, 0, 0, 24); gr.addColorStop(0, Pal.c(cape, 4)); gr.addColorStop(1, Pal.c(cape, 1)); g.fillStyle = gr; g.fill();
      if (id !== 'liso') { g.save(); g.clip(); Hero.weave(g, M, 0, [-6, 19], [2, 19], [10, 19], [18, 19], [22, 19], [28, 19]); g.restore(); }
      g.fillStyle = Pal.c('gold', 4); g.fillRect(5, 1, 11, 1);
    }, { pal: Pal.set(cape, 'gold', 'bone', 'violet', ...(dye ? ['tinte_' + dye] : [])).concat([[255, 255, 255]]), dither: 0, outline: true, rim: 0.3 });
    icache.set(key, c); return c;
  }
  /* ---------- dibujo común ---------- */
  /* =====================================================================
     EL TELAR — el héroe grande a la izquierda (ya teñido); a la derecha las
     madejas (14 tintes) y las muestras (10 tejidos). Tocar uno lo pone en el
     acto; los que faltan dicen cómo se ganan.
     ===================================================================== */
  function tlay() {
    const L = Taller.base(0.34), { m, B } = L, p = 17 * m, iw = B.w - 2 * p, x0 = B.x + p, cell = Math.round(Math.min(45 * m, (iw - 9 * 5 * m) / 10)), gap = Math.round(5 * m), gd = Math.round(Math.min(9 * m, (iw - 7 * cell) / 6)), gy1 = B.y + 31 * m;
    const dyes = TINTES.map((t, k) => ({ id: t.id, x: x0 + (k % 7) * (cell + gd), y: gy1 + Math.floor(k / 7) * (cell + gap), w: cell, h: cell })), gy2 = gy1 + 2 * (cell + gap) + 19 * m;
    const pats = TEJIDOS.map((t, k) => ({ id: t.id, x: x0 + k * (cell + gap), y: gy2, w: cell, h: cell })), iy = gy2 + cell + 12 * m;
    return Object.assign(L, { cell, x0, gy1, gy2, dyes, pats, info: { x: x0, y: iy, w: iw, h: B.y + B.h - iy - 12 * m } });
  }
  const curItem = () => (UI.cat === 'tintes' ? TINTES[UI.i] : TEJIDOS[UI.i]);
  function telarTap(x, y) {
    const L = tlay(); if (inR(x, y, L.done)) { close(); return; }
    L.dyes.forEach((r, k) => { if (inR(x, y, r)) { UI.cat = 'tintes'; UI.i = k; choose(UI.who, 'tintes', r.id); } });
    L.pats.forEach((r, k) => { if (inR(x, y, r)) { UI.cat = 'tejidos'; UI.i = k; choose(UI.who, 'tejidos', r.id); } });
  }
  function telarKey(k, c) {
    const cols = UI.cat === 'tintes' ? 7 : 10, n = UI.cat === 'tintes' ? TINTES.length : TEJIDOS.length;
    if (k === 'a' || c === 'ArrowLeft') UI.i = Math.max(0, UI.i - 1); else if (k === 'd' || c === 'ArrowRight') UI.i = Math.min(n - 1, UI.i + 1);
    else if (k === 'w' || c === 'ArrowUp') { if (UI.i >= cols) UI.i -= cols; else if (UI.cat === 'tejidos') { UI.cat = 'tintes'; UI.i = Math.min(TINTES.length - 1, 7 + UI.i); } }
    else if (k === 's' || c === 'ArrowDown') { if (UI.i + cols < n) UI.i += cols; else if (UI.cat === 'tintes') { UI.cat = 'tejidos'; UI.i = Math.min(TEJIDOS.length - 1, UI.i % 7); } }
    else if (k === 'j' || k === ' ' || k === 'enter' || c === 'Numpad1' || c === 'Comma' || c === 'Digit1') choose(UI.who, UI.cat, curItem().id);
    else if (k === 'k' || c === 'Numpad2' || c === 'Period' || c === 'Digit2') { UI.cat = UI.cat === 'tintes' ? 'tejidos' : 'tintes'; UI.i = 0; }
  }
  function telarDraw(ctx) {
    const L = tlay(), d = Render.V.dpr, u = IU.U(), { m, A, B } = L, i = UI.who, h = G.heroes[i], look = (G.tej && G.tej[i]) || {}, T = tel();
    Taller.cabeza(ctx, L, { titulo: 'El telar de Mama Qori', rampa: 'rosa', c: look.t && look.t !== 'natural' ? tintHex(look.t) : '#ff9a6a', sub: `Para ${Game.PCOL[i].name} · ${h.name} · la capa sigue siendo de tu color; el dibujo se teje con el tinte`, teclas: i ? 'Flechas: elegir · 1: ponérselo · 2: tintes o tejidos · 3: cerrar' : 'WASD: elegir · J: ponérselo · K: tintes o tejidos · L o Esc: cerrar' });
    // el héroe ya teñido
    Taller.cuadro(ctx, A, i, Object.assign({}, G.gear[i], { dye: look.t, weave: look.p }), { pie: 0.76, alto: 0.66, c: '#ff9a6a' });
    const tn = TINTES.find(t => t.id === (look.t || 'natural')), pn = TEJIDOS.find(t => t.id === (look.p || 'liso')), cx = (A.x + A.w / 2) * d; IU.txt(ctx, tn.n + ' · ' + pn.n, cx, (A.y + A.h - 36 * m) * d, 11.5 * m, { c: '#ffe9c8', al: 'center', max: (A.w - 34 * m) * d });
    const nT = 1 + T.tintes.filter(x => T_ID.includes(x)).length, nP = 1 + T.tejidos.filter(x => P_ID.includes(x)).length; IU.txt(ctx, `Tintes ${nT} de ${TINTES.length} · Tejidos ${nP} de ${TEJIDOS.length}`, cx, (A.y + A.h - 20 * m) * d, 10 * m, { c: '#d0a89a', al: 'center', max: (A.w - 34 * m) * d });
    IU.marco(ctx, B.x * d, B.y * d, B.w * d, B.h * d, { tono: 'telar', c: '#ff9a6a' }); IU.txt(ctx, 'Tintes de la ropa', L.x0 * d, (L.gy1 - 6 * m) * d, 10.5 * m, { c: '#ffb898' }); IU.txt(ctx, 'Tejido de la capa', L.x0 * d, (L.gy2 - 6 * m) * d, 10.5 * m, { c: '#ffb898' });
    const caja = (r, ic, on, sel, have, col) => { const x = r.x * d, y = r.y * d, w = r.w * d; IU.hueco(ctx, x, y, w, w, { c: on ? '#ffc070' : have ? col || '#a88a6a' : '#5a4650', on, lleno: have }); const sc = Math.max(1, Math.floor((w - 5 * u) / Math.max(ic.width, ic.height))); if (!have) ctx.globalAlpha = 0.28; ctx.imageSmoothingEnabled = false; ctx.drawImage(ic, Math.round(x + w / 2 - ic.width * sc / 2), Math.round(y + w / 2 - ic.height * sc / 2), ic.width * sc, ic.height * sc); ctx.globalAlpha = 1; if (!have) Taller.candado(ctx, x + w - 14 * u, y + w - 15 * u, u); if (sel) IU.foco(ctx, x, y, w, w); };
    L.dyes.forEach((r, k) => caja(r, skein(r.id), (look.t || 'natural') === r.id, UI.cat === 'tintes' && UI.i === k, owned('tintes', r.id), r.id !== 'natural' ? tintHex(r.id) : null));
    L.pats.forEach((r, k) => caja(r, sample(r.id, i, look.t), (look.p || 'liso') === r.id, UI.cat === 'tejidos' && UI.i === k, owned('tejidos', r.id), null));
    // lo elegido: nombre, de dónde viene, cómo se gana
    const I = L.info, it = curItem(), have = owned(UI.cat, it.id), put = UI.cat === 'tintes' ? (look.t || 'natural') === it.id : (look.p || 'liso') === it.id; IU.regla(ctx, (I.x + I.w / 2) * d, (I.y + 1 * m) * d, I.w * 0.9 * d, '#ffb07a');
    Taller.detalle(ctx, I.x * d, (I.y + 22 * m) * d, I.w * d, m, { t: it.n, rampa: 'rosa', l: [[it.d, '#f0e6cc', 11], [!have ? 'Falta: ' + howTo(it, UI.cat) : put ? '✓ Lo llevas puesto' : Hud.touch ? 'Tócalo para ponértelo' : `${i ? '1' : 'J'}: ponértelo`, !have ? '#ff9a8a' : put ? '#a8f09a' : '#d8b89a', 10.5]] });
  }

  /* =====================================================================
     EL PATIO DE ARMAS — dos mesas:
     · ARMAS: los cuatro tipos de arma del oficio; elegir uno muestra al
       héroe con él; TEMPLAR cambia el arma puesta a ese tipo (se queda con
       su rareza, sus mejoras y sus rasgos). Sin arma puesta, forja una común.
     · TALENTOS: las dos ramas del oficio; poner puntos u OLVIDAR (gratis:
       los puntos vuelven para repartirlos otra vez).
     ===================================================================== */
  const temperCost = it => { const n = G.floor ? G.floor.n : 1; return it ? { p: 6, o: 40 + 20 * (n - 1) } : { p: 0, o: 30 + 10 * (n - 1) }; };
  function alay() {
    const L = Taller.base(0.34), { m, B } = L, p = 17 * m, iw = B.w - 2 * p, x0 = B.x + p, g = 7 * m, cw = (iw - 3 * g) / 4, ty = B.y + 15 * m, cy = ty + 38 * m, ch = Math.min(140 * m, B.h * 0.46);
    const tabs = ['armas', 'talentos'].map((id, k) => ({ id, x: x0 + k * 140 * m, y: ty, w: 134 * m, h: 29 * m })), cards = [0, 1, 2, 3].map(k => ({ wt: k, x: x0 + k * (cw + g), y: cy, w: cw, h: ch }));
    const rows = [0, 1].map(b => ({ x: x0, y: cy + b * (ch / 2 + 1 * m), w: iw, h: ch / 2 - 4 * m, plus: { x: x0 + iw - 50 * m, y: cy + b * (ch / 2 + 1 * m) + ch / 4 - 20 * m, w: 38 * m, h: 36 * m } })), iy = cy + ch + 14 * m;
    const info = { x: x0, y: iy, w: iw, h: B.y + B.h - iy - 13 * m }, btn = { x: x0 + iw - 150 * m, y: B.y + B.h - 53 * m, w: 150 * m, h: 37 * m }, prac = { x: x0 + iw - Math.min(150 * m, iw - 284 * m), y: ty, w: Math.min(150 * m, iw - 284 * m), h: 29 * m };
    return Object.assign(L, { x0, tabs, cards, rows, info, btn, prac });
  }
  function temper() { const i = UI.who, cur = G.eq && G.eq[i] && G.eq[i].weapon, c = temperCost(cur); if ((cur && (cur.wt | 0) === UI.sel) || G.parts < c.p || G.gold < c.o) return;
    if (online() && NetPlay.isClient) NetPlay.send({ t: 'equip', who: i, op: 'templar', k: UI.sel, idx: 0 }, true, 'host'); else Equipo.act(i, 'templar', UI.sel); }
  function forget() { if (typeof Oficios === 'undefined') return; const OI = Oficios.info(UI.who); if (!(OI.tal[0] + OI.tal[1])) return;
    if (!UI.conf || G.time - UI.conf > 3) { UI.conf = G.time; return; } UI.conf = 0; Oficios.forget(UI.who); }
  function armasTap(x, y) {
    const L = alay(); if (inR(x, y, L.done)) { close(); return; } if (inR(x, y, L.prac)) { practicar(); return; }
    for (const t of L.tabs) if (inR(x, y, t)) { UI.tab = t.id; UI.conf = 0; return; }
    if (UI.tab === 'armas') { for (const c of L.cards) if (inR(x, y, c)) UI.sel = c.wt; if (inR(x, y, L.btn)) temper(); }
    else { L.rows.forEach((r, b) => { if (inR(x, y, r) && typeof Oficios !== 'undefined') Oficios.spend(UI.who, b); }); if (inR(x, y, L.btn)) forget(); }
  }
  // practicar en la Arena: los dos héroes se van un rato a la Zurkhaneh (en línea lo arma el anfitrión)
  function practicar() { close(); if (online() && NetPlay.isClient) NetPlay.send({ t: 'duelo' }, true, 'host'); else if (typeof Arena !== 'undefined') Arena.practica(); }
  if (typeof NetPlay !== 'undefined') NetPlay.onMsg(d => { if (d && d.t === 'duelo' && NetPlay.isHost && G.net && typeof Arena !== 'undefined') { const sp = G.floor && G.floor.seq && G.floor.seq[G.floor.idx]; if (sp && sp.kind === 'camp' && G.hab && G.hab.maestra) Arena.practica(); } });
  function armasKey(k, c) {
    if (k === 'i' || c === 'Numpad0' || c === 'KeyM') { practicar(); return; }
    if (k === 'k' || c === 'Numpad2' || c === 'Period' || c === 'Digit2') { UI.tab = UI.tab === 'armas' ? 'talentos' : 'armas'; UI.conf = 0; return; }
    if (UI.tab === 'armas') { if (k === 'a' || c === 'ArrowLeft') UI.sel = (UI.sel + 3) % 4; else if (k === 'd' || c === 'ArrowRight') UI.sel = (UI.sel + 1) % 4; else if (k === 'j' || k === ' ' || k === 'enter' || c === 'Numpad1' || c === 'Comma' || c === 'Digit1') temper(); return; }
    if ((k === 'q' || c === 'Numpad4' || c === 'Digit4') && typeof Oficios !== 'undefined') Oficios.spend(UI.who, 0); else if ((k === 'e' || c === 'Numpad5' || c === 'Digit5') && typeof Oficios !== 'undefined') Oficios.spend(UI.who, 1);
    else if (k === 'j' || k === ' ' || k === 'enter' || c === 'Numpad1' || c === 'Comma' || c === 'Digit1') forget();
  }
  function armasDraw(ctx) {
    const L = alay(), d = Render.V.dpr, u = IU.U(), { m, A, B } = L, i = UI.who, h = G.heroes[i], AC = '#2fc0b0';
    Taller.cabeza(ctx, L, { titulo: 'El patio de Gordafarid', rampa: 'agua', c: AC, recursos: 1, sub: `${Game.PCOL[i].name} · ${h.name}`, teclas: UI.tab === 'armas' ? (i ? 'Flechas: elegir · 1: templar · 2: talentos · 0: practicar · 3: cerrar' : 'A y D: elegir · J: templar · K: talentos · I: practicar · L o Esc: cerrar') : (i ? '4 y 5: un punto en cada rama · 1: olvidar · 2: armas · 3: cerrar' : 'Q y E: un punto en cada rama · J: olvidar · K: armas · L o Esc: cerrar') });
    const cur = G.eq && G.eq[i] && G.eq[i].weapon, curWt = cur ? cur.wt | 0 : 0, gear = Object.assign({}, G.gear[i]); if (UI.tab === 'armas') gear.wt = UI.sel; if (!gear.wt) delete gear.wt;
    Taller.cuadro(ctx, A, i, gear, { pie: 0.8, alto: 0.7, c: AC }); IU.marco(ctx, B.x * d, B.y * d, B.w * d, B.h * d, { tono: 'agua', c: AC });
    for (const t of L.tabs) IU.boton(ctx, t.x * d, t.y * d, t.w * d, t.h * d, t.id === 'armas' ? 'Templar el arma' : 'Talentos', { on: UI.tab === t.id, c: AC, tam: 12 * m });
    IU.boton(ctx, L.prac.x * d, L.prac.y * d, L.prac.w * d, L.prac.h * d, 'Practicar un duelo', { c: '#e8b54d', tam: 12 * m });
    const I = L.info, l = []; let title = '', cost = null, can = false, label = '';
    if (UI.tab === 'armas') {
      const W2 = Equipo.WNAME[h.kind] || [], how = k => (Equipo.WHOW && (Equipo.WHOW[h.kind] || [])[k]) || '';
      for (const c of L.cards) { const sel = UI.sel === c.wt, isCur = curWt === c.wt, x = c.x * d, y = c.y * d, w = c.w * d, hh = c.h * d; IU.placa(ctx, x, y, w, hh, { c: sel ? '#8ff0e0' : isCur ? '#4ac0b4' : '#2a6a70', on: sel, tono: 'agua' });
        const ic = Iconos.of({ slot: 'weapon', wt: c.wt, w: cur ? cur.w : 'babilonia', rar: cur ? cur.rar : 0 }, h.kind), sc = Math.max(2, Math.floor(Math.min(w * 0.62, hh * 0.44) / ic.width)), iy = y + hh * 0.27;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = sel ? 0.5 : 0.18; const gw = w * 0.5; ctx.drawImage(FX.glow('#7fe0d8'), x + w / 2 - gw, iy - gw, gw * 2, gw * 2); ctx.restore(); ctx.imageSmoothingEnabled = false; ctx.drawImage(ic, Math.round(x + w / 2 - ic.width * sc / 2), Math.round(iy - ic.height * sc / 2), ic.width * sc, ic.height * sc);
        IU.titulo(ctx, W2[c.wt] || '', x + w / 2, y + hh * 0.62, 12.5 * m, { max: w - 12 * u, rampa: sel ? 'oro' : 'agua' }); IU.parrafo(ctx, how(c.wt), x + w / 2, y + hh * 0.73, 9 * m, w - 12 * u, { c: sel ? '#e0f4ee' : '#8ab8b4', al: 'center', maxL: 3, lh: 1.14 });
        if (isCur) { IU.placa(ctx, x + w / 2 - 34 * m * d, y - 8 * m * d, 68 * m * d, 17 * m * d, { c: '#8ff0e0', tono: 'agua' }); IU.txt(ctx, cur ? 'La tuya' : 'La de siempre', x + w / 2, y + 4 * m * d, 9 * m, { c: '#d8fff6', al: 'center', max: 60 * m * d }); } if (sel) IU.foco(ctx, x, y, w, hh); }
      cost = temperCost(cur); const same = cur && curWt === UI.sel; can = !same && G.parts >= cost.p && G.gold >= cost.o; label = cur ? 'Templar' : 'Forjar';
      if (same) { title = 'Es la que llevas'; l.push([Equipo.name(cur, h.kind) + ' · ' + Equipo.RAR[cur.rar].n, '#e4f4ee']); cost = null; label = ''; }
      else if (cur) { title = 'De ' + (W2[curWt] || '').toLowerCase() + ' a ' + (W2[UI.sel] || '').toLowerCase(); l.push(['Se queda con su rareza, sus mejoras y sus rasgos.', '#e4f4ee']); }
      else { title = 'Forjar: ' + (W2[UI.sel] || ''); l.push(['No llevas arma de la forja: te hago una, común.', '#e4f4ee']); }
    } else {
      const OI = typeof Oficios !== 'undefined' ? Oficios.info(i) : null;
      if (OI) { L.rows.forEach((r, b) => { const Tb = OI.tree[b], n = OI.tal[b], cn = OI.pts > 0 && n < 5, X = (r.x + 13 * m) * d; IU.placa(ctx, r.x * d, r.y * d, r.w * d, r.h * d, { c: cn ? '#8ff0e0' : '#2a6a70', on: cn, tono: 'agua' }); IU.titulo(ctx, Tb.n, X, (r.y + 23 * m) * d, 15 * m, { al: 'left', rampa: 'agua' }); Taller.puntos(ctx, X - u, (r.y + r.h - 27 * m) * d, n, '#8ff0e0', Math.max(1, Math.round(u * 1.2)));
          IU.txt(ctx, n ? `${Tb.v(n)} ${Tb.u}` + (n < 5 ? ` · luego ${Tb.v(n + 1)}` : ' · completa') : `${Tb.v(1)} ${Tb.u} al primer punto`, (r.x + 98 * m) * d, (r.y + r.h - 17 * m) * d, 10.5 * m, { c: '#e4f4ee', max: (r.w - 160 * m) * d }); const P = r.plus; IU.boton(ctx, P.x * d, P.y * d, P.w * d, P.h * d, Hud.touch ? '+' : i ? ['4', '5'][b] : ['Q', 'E'][b], { on: cn, off: !cn, c: AC, tam: 17 * m }); });
        const spent = OI.tal[0] + OI.tal[1]; title = `Nivel ${OI.lvl} · ${OI.pts} punto${OI.pts === 1 ? '' : 's'} para repartir`; l.push([spent ? `Olvidar devuelve tus ${spent} punto${spent === 1 ? '' : 's'} para repartirlos otra vez. Es gratis.` : 'Todavía no hay puntos puestos.', '#e4f4ee'], ['Vale para el oficio en todas las partidas.', '#8ab8b4', 10]); can = spent > 0; label = UI.conf && G.time - UI.conf < 3 ? '¿Seguro? Otra vez' : 'Olvidar'; }
    }
    IU.regla(ctx, (I.x + I.w / 2) * d, (I.y - 4 * m) * d, I.w * 0.9 * d, '#6ae0d0'); Taller.detalle(ctx, I.x * d, (I.y + 17 * m) * d, (I.w - (label ? 162 * m : 0)) * d, m, { t: title, rampa: 'agua', l });
    if (cost) Taller.costo(ctx, I.x * d, (B.y + B.h - 20 * m) * d, m, cost, can); if (label) IU.boton(ctx, L.btn.x * d, L.btn.y * d, L.btn.w * d, L.btn.h * d, label, { on: can, off: !can, c: AC, tam: 13.5 * m });
  }

  /* =====================================================================
     EL CORRAL — las seis mascotas (y «ninguna»): tocar una la lleva el héroe
     (se guarda por oficio); las que faltan dicen dónde se esconden.
     ===================================================================== */
  function clay() {
    const L = Taller.base(0.34), { m, B } = L, p = 17 * m, iw = B.w - 2 * p, x0 = B.x + p, g = 8 * m, cw = (iw - 3 * g) / 4, ch = Math.min(98 * m, B.h * 0.31), y0 = B.y + 17 * m;
    const cards = PIDS().map((id, k) => ({ id, x: x0 + (k % 4) * (cw + g) + (k > 3 ? (cw + g) / 2 : 0), y: y0 + Math.floor(k / 4) * (ch + g), w: cw, h: ch })), iy = y0 + 2 * ch + g + 14 * m;
    return Object.assign(L, { cards, info: { x: x0, y: iy, w: iw, h: B.y + B.h - iy - 12 * m } });
  }
  function corralTap(x, y) { const L = clay(); if (inR(x, y, L.done)) { close(); return; } L.cards.forEach((c, k) => { if (inR(x, y, c)) { UI.i = k; pickPet(c.id); } }); }
  function pickPet(id) { if (typeof Mascotas === 'undefined') return; if (id === 'ninguna') Mascotas.choose(UI.who, null); else if (Mascotas.owned(id)) Mascotas.choose(UI.who, id); }
  function corralKey(k, c) { const n = PIDS().length;
    if (k === 'a' || c === 'ArrowLeft') UI.i = Math.max(0, UI.i - 1); else if (k === 'd' || c === 'ArrowRight') UI.i = Math.min(n - 1, UI.i + 1);
    else if (k === 'w' || c === 'ArrowUp') UI.i = Math.max(0, UI.i - 4); else if (k === 's' || c === 'ArrowDown') UI.i = Math.min(n - 1, UI.i + 4);
    else if (k === 'j' || k === ' ' || k === 'enter' || c === 'Numpad1' || c === 'Comma' || c === 'Digit1') pickPet(PIDS()[UI.i]); }
  function corralDraw(ctx) {
    const L = clay(), d = Render.V.dpr, u = IU.U(), { m, A, B } = L, i = UI.who, h = G.heroes[i], cur = (G.pet && G.pet[i]) || 'ninguna', M = Mascotas, T = G.time, AC = '#8fd8f0', nOwn = M.IDS.filter(id => M.owned(id)).length;
    Taller.cabeza(ctx, L, { titulo: 'El corral de Ylva', rampa: 'celeste', c: AC, sub: `Para ${Game.PCOL[i].name} · ${h.name} · mascotas encontradas: ${nOwn} de ${M.IDS.length}`, teclas: i ? 'Flechas: elegir · 1: llevarla · 3: cerrar' : 'WASD: elegir · J: llevarla · L o Esc: cerrar' });
    // el héroe y su mascota al lado
    Taller.cuadro(ctx, A, i, G.gear[i], { pie: 0.8, alto: 0.68, c: AC, cx: A.x + A.w * (cur !== 'ninguna' ? 0.57 : 0.5), extra: (sc, pie) => { if (cur === 'ninguna') return; const fr = M.frames(cur, 'idle')[Math.floor(T * 6) % 4].r; ctx.drawImage(fr, Math.round((A.x + A.w * 0.24) * d - 15 * sc), Math.round(pie - (23 + (M.PETS[cur].fly ? 9 + Math.sin(T * 3) * 2 : 0)) * sc), fr.width * sc, fr.height * sc); } });
    IU.marco(ctx, B.x * d, B.y * d, B.w * d, B.h * d, { tono: 'hielo', c: AC });
    for (const c of L.cards) { const id = c.id, have = id === 'ninguna' || M.owned(id), on = cur === id, sel = PIDS()[UI.i] === id, P = M.PETS[id], x = c.x * d, y = c.y * d, w = c.w * d, hh = c.h * d; IU.placa(ctx, x, y, w, hh, { c: on ? '#bff4ff' : have && P ? P.col : '#4a5a78', on, tono: 'hielo' });
      if (P) { const fr = M.frames(id, on || sel ? 'idle' : 'sleep')[Math.floor(T * (on || sel ? 8 : 2)) % 4].r, sc = Math.max(2, Math.floor((hh - 27 * m * d) / fr.height)); if (have) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.28; ctx.drawImage(FX.glow(P.col), x, y - hh * 0.1, w, hh); ctx.restore(); }
        const im = have ? fr : IU.get('silueta|' + id, () => Pix.tint(M.frames(id, 'sleep')[0].r, '#0a0c18')); ctx.imageSmoothingEnabled = false; ctx.drawImage(im, Math.round(x + w / 2 - fr.width * sc / 2), Math.round(y + (hh - 22 * m * d) / 2 - fr.height * sc / 2 + 2 * u), fr.width * sc, fr.height * sc); if (!have) Taller.candado(ctx, x + w - 18 * u, y + 6 * u, u); }
      else IU.titulo(ctx, '—', x + w / 2, y + hh * 0.5, 22 * m, { rampa: 'plata' });
      IU.txt(ctx, P ? (have ? P.n : '¿?') : 'Ninguna', x + w / 2, y + hh - 10 * m * d, 10 * m, { c: have ? '#e4f4ff' : '#7a8aa8', al: 'center', max: w - 10 * u }); if (sel) IU.foco(ctx, x, y, w, hh); }
    const I = L.info, id = PIDS()[UI.i], P = M.PETS[id], have = id === 'ninguna' || M.owned(id); IU.regla(ctx, (I.x + I.w / 2) * d, (I.y - 3 * m) * d, I.w * 0.9 * d, '#9fe0f4');
    Taller.detalle(ctx, I.x * d, (I.y + 18 * m) * d, I.w * d, m, { t: P ? (have ? P.n : 'Una mascota escondida') : 'Sin mascota', rampa: 'celeste', l: [[P ? (have ? P.d : 'Dónde: ' + P.where) : 'Subes sin compañía.', have ? '#e4f4ff' : '#ffb09a', 11], [!P ? '' : !have ? 'Búsquenla ahí: duerme escondida.' : cur === id ? '✓ Va contigo' : Hud.touch ? 'Tócala para llevarla' : `${i ? '1' : 'J'}: llevarla`, cur === id ? '#a8f09a' : '#8aa8c8', 10.5]] });
  }

  /* ---------- se cuelga de las pantallas del equipo (10-main las llama: abierta, dibujar, tocar, teclas) ---------- */
  if (typeof Equipo !== 'undefined') {
    const _open = Equipo.isOpen, _draw = Equipo.draw, _tap = Equipo.tap, _key = Equipo.key, _close = Equipo.close, _tick = Equipo.tick;
    Equipo.isOpen = () => _open() || !!UI;
    Equipo.draw = ctx => { _draw(ctx); if (!UI) return; UI.t += 1 / 60; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; if (UI.k === 'telar') telarDraw(ctx); else if (UI.k === 'corral') corralDraw(ctx); else armasDraw(ctx); ctx.restore(); };
    Equipo.tap = (x, y) => { if (!UI) return _tap(x, y); if (UI.k === 'telar') telarTap(x, y); else if (UI.k === 'corral') corralTap(x, y); else armasTap(x, y); return true; };
    Equipo.key = e => { if (!UI) return _key(e); const k = e.key.toLowerCase(), c = e.code; if (c === 'Escape' || k === 'l' || c === 'Numpad3' || c === 'Digit3' || c === 'Minus') { close(); return true; } if (UI.k === 'telar') telarKey(k, c); else if (UI.k === 'corral') corralKey(k, c); else armasKey(k, c); return true; };
    Equipo.close = () => { _close(); UI = null; };
    Equipo.tick = real => { _tick(real); tick(real); };
  }
  return { KIND, TINTES, TEJIDOS, LINES, load, saveData, tell, fromHost, captive, rescue, camp, luck, open, close, choose, owned, unlock, tel, habDev, keep, isOpen: () => !!UI, get ui() { return UI; }, lay: () => (UI ? (UI.k === 'telar' ? tlay() : UI.k === 'corral' ? clay() : alay()) : null) };
})();
