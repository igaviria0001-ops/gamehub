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
  function fitText(ctx, t, size, maxW, font, fd) { let fs = size; ctx.font = `800 ${fs * fd}px ${font || 'Nunito, sans-serif'}`; while (ctx.measureText(t).width > maxW && fs > 7) { fs -= 0.5; ctx.font = `800 ${fs * fd}px ${font || 'Nunito, sans-serif'}`; } }
  function pill(ctx, r, d, label, on, fd) { ctx.fillStyle = on ? 'rgba(120,70,20,0.95)' : 'rgba(40,30,30,0.9)'; ctx.beginPath(); ctx.roundRect(r.x * d, r.y * d, r.w * d, r.h * d, r.h * d / 2); ctx.fill(); ctx.strokeStyle = '#e8b54d'; ctx.lineWidth = 1.5 * d; ctx.stroke();
    ctx.textAlign = 'center'; ctx.font = `800 ${12 * fd}px Nunito, sans-serif`; ctx.fillStyle = on ? '#ffe9a8' : '#8a7a60'; ctx.fillText(label, (r.x + r.w / 2) * d, (r.y + r.h / 2 + 4.2 * fd / d) * d); ctx.textAlign = 'left'; }
  function heroBig(ctx, i, gear, cx, footY, heroH, d, glow) {
    const h = G.heroes[i], set = Hero.get(h.kind, i, gear), fr = set.idle[Math.floor(G.time * 6) % set.idle.length].r, sc = Math.max(2, Math.floor(heroH * d / 72));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; const gw = heroH * d * 0.5; ctx.drawImage(FX.glow(glow), cx * d - gw, (footY - heroH * 0.45) * d - gw, gw * 2, gw * 2); ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(cx * d, footY * d, 26 * sc, 7 * sc, 0, 0, TAU); ctx.fill();
    ctx.imageSmoothingEnabled = false; ctx.drawImage(fr, Math.round(cx * d - Hero.OX * sc), Math.round(footY * d - Hero.OY * sc), fr.width * sc, fr.height * sc);
  }
  function wrap(ctx, t, x, y, maxW, lh, maxL) { const ws = String(t).split(' '); let line = '', n = 0;
    for (const w of ws) { const tr = line ? line + ' ' + w : w; if (ctx.measureText(tr).width > maxW && line) { ctx.fillText(line, x, y + n * lh); n++; line = w; if (n >= maxL) return; } else line = tr; } if (line && n < maxL) ctx.fillText(line, x, y + n * lh); }
  function lock(ctx, x, y, s, d) { ctx.fillStyle = 'rgba(10,6,16,0.72)'; ctx.fillRect(x, y, s, s); ctx.strokeStyle = '#8a7a60'; ctx.lineWidth = 1.4 * d; ctx.beginPath(); ctx.arc(x + s / 2, y + s * 0.42, s * 0.13, PI, TAU); ctx.stroke(); ctx.fillStyle = '#8a7a60'; ctx.fillRect(x + s * 0.34, y + s * 0.42, s * 0.32, s * 0.24); }

  /* =====================================================================
     EL TELAR — el héroe grande a la izquierda (ya teñido); a la derecha las
     madejas (14 tintes) y las muestras (10 tejidos). Tocar uno lo pone en el
     acto; los que faltan dicen cómo se ganan.
     ===================================================================== */
  function tlay() {
    const W = innerWidth, H = innerHeight, m = Math.min(W / 844, H / 390), cell = Math.round(38 * m), gap = Math.round(7 * m), gx = W * 0.37, ih = 70 * m;
    const block = 14 * m + 2 * (cell + gap) + 20 * m + 2 * (cell + gap) + 6 * m + ih, y0 = Math.max(66 * m, (H - block) / 2 + 18 * m), gy1 = y0 + 14 * m;
    const dyes = TINTES.map((t, k) => ({ id: t.id, x: gx + (k % 7) * (cell + gap), y: gy1 + Math.floor(k / 7) * (cell + gap), w: cell, h: cell }));
    const gy2 = gy1 + 2 * (cell + gap) + 20 * m, pats = TEJIDOS.map((t, k) => ({ id: t.id, x: gx + (k % 5) * (cell + gap), y: gy2 + Math.floor(k / 5) * (cell + gap), w: cell, h: cell }));
    const iy = gy2 + 2 * (cell + gap) + 6 * m, info = { x: gx, y: iy, w: W * 0.96 - gx, h: ih };
    return { W, H, m, cell, gx, gy1, gy2, dyes, pats, info, midX: W * 0.18, topY: y0, heroH: H * 0.5, done: { x: W - 96 * m - 10, y: 10, w: 96 * m, h: 30 * m } };
  }
  const curItem = () => (UI.cat === 'tintes' ? TINTES[UI.i] : TEJIDOS[UI.i]);
  function telarTap(x, y) {
    const L = tlay(); if (inR(x, y, L.done)) { close(); return; }
    L.dyes.forEach((r, k) => { if (inR(x, y, r)) { UI.cat = 'tintes'; UI.i = k; choose(UI.who, 'tintes', r.id); } });
    L.pats.forEach((r, k) => { if (inR(x, y, r)) { UI.cat = 'tejidos'; UI.i = k; choose(UI.who, 'tejidos', r.id); } });
  }
  function telarKey(k, c) {
    const cols = UI.cat === 'tintes' ? 7 : 5, n = UI.cat === 'tintes' ? TINTES.length : TEJIDOS.length;
    if (k === 'a' || c === 'ArrowLeft') UI.i = Math.max(0, UI.i - 1); else if (k === 'd' || c === 'ArrowRight') UI.i = Math.min(n - 1, UI.i + 1);
    else if (k === 'w' || c === 'ArrowUp') { if (UI.i >= cols) UI.i -= cols; else if (UI.cat === 'tejidos') { UI.cat = 'tintes'; UI.i = Math.min(TINTES.length - 1, 7 + UI.i); } }
    else if (k === 's' || c === 'ArrowDown') { if (UI.i + cols < n) UI.i += cols; else if (UI.cat === 'tintes') { UI.cat = 'tejidos'; UI.i = Math.min(TEJIDOS.length - 1, UI.i % 7); } }
    else if (k === 'j' || k === ' ' || k === 'enter' || c === 'Numpad1' || c === 'Comma' || c === 'Digit1') choose(UI.who, UI.cat, curItem().id);
    else if (k === 'k' || c === 'Numpad2' || c === 'Period' || c === 'Digit2') { UI.cat = UI.cat === 'tintes' ? 'tejidos' : 'tintes'; UI.i = 0; }
  }
  function telarDraw(ctx) {
    const L = tlay(), d = Render.V.dpr, W = L.W * d, H = L.H * d, m = L.m, fd = d * clamp(m, 1, 1.6), i = UI.who, h = G.heroes[i], look = (G.tej && G.tej[i]) || {};
    ctx.fillStyle = 'rgba(16,8,10,0.94)'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.16; ctx.drawImage(FX.glow(look.t ? tintHex(look.t) : '#ff9a6a'), -W * 0.1, H * 0.1, W * 0.6, H); ctx.restore();
    // franja tejida de adorno arriba (tocapus)
    for (let x = 0; x < W; x += 12 * d) { const k = Math.round(x / (12 * d)); ctx.fillStyle = ['#b8302a', '#e0a030', '#22263a', '#4f8a2c'][k % 4]; ctx.fillRect(x, 0, 12 * d, 4 * d); ctx.fillStyle = k % 2 ? '#e8dcc0' : '#140c14'; ctx.fillRect(x + 5 * d, 1 * d, 2 * d, 2 * d); }
    ctx.textAlign = 'left'; ctx.font = `800 ${Math.min(21 * fd, H * 0.06)}px Cinzel, serif`; ctx.fillStyle = '#ffb88a'; ctx.fillText('El telar de Mama Qori', 16 * m * d, 36 * m * d);
    ctx.font = `800 ${10 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#c9a889'; ctx.fillText(`Para ${Game.PCOL[i].name} · ${h.name} · la capa sigue siendo de tu color; el dibujo se teje con el tinte`, 16 * m * d, 52 * m * d);
    // el héroe ya teñido
    heroBig(ctx, i, Object.assign({}, G.gear[i], { dye: look.t, weave: look.p }), L.midX, L.topY + L.heroH, L.heroH, d, Game.PCOL[i].hex);
    ctx.textAlign = 'center'; ctx.font = `800 ${10 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#efe4c8';
    const tn = TINTES.find(t => t.id === (look.t || 'natural')), pn = TEJIDOS.find(t => t.id === (look.p || 'liso'));
    ctx.fillText(tn.n + ' · ' + pn.n, L.midX * d, (L.topY + L.heroH + 18 * m) * d);
    const T = tel(), nT = 1 + T.tintes.filter(x => T_ID.includes(x)).length, nP = 1 + T.tejidos.filter(x => P_ID.includes(x)).length;
    ctx.fillStyle = '#a88a70'; ctx.fillText(`Tintes ${nT}/${TINTES.length} · Tejidos ${nP}/${TEJIDOS.length}`, L.midX * d, (L.topY + L.heroH + 32 * m) * d);
    // títulos de las dos filas
    ctx.textAlign = 'left'; ctx.font = `800 ${9.5 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#d0a080'; ctx.fillText('TINTES DE LA ROPA', L.gx * d, (L.gy1 - 5 * m) * d); ctx.fillText('TEJIDO DE LA CAPA', L.gx * d, (L.gy2 - 5 * m) * d);
    const box = (r, on, sel, have, col) => { ctx.fillStyle = have ? 'rgba(34,20,24,0.96)' : 'rgba(18,12,18,0.85)'; ctx.beginPath(); ctx.roundRect(r.x * d, r.y * d, r.w * d, r.h * d, 7 * d); ctx.fill();
      if (have && col) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.28; ctx.drawImage(FX.glow(col), r.x * d, r.y * d, r.w * d, r.h * d); ctx.restore(); }
      ctx.lineWidth = (sel ? 3 : on ? 2 : 1.2) * d; ctx.strokeStyle = sel ? '#fff2c0' : on ? '#ffb060' : 'rgba(232,181,77,0.3)'; ctx.beginPath(); ctx.roundRect(r.x * d, r.y * d, r.w * d, r.h * d, 7 * d); ctx.stroke(); };
    ctx.imageSmoothingEnabled = false;
    L.dyes.forEach((r, k) => { const id = r.id, have = owned('tintes', id), on = (look.t || 'natural') === id, sel = UI.cat === 'tintes' && UI.i === k; box(r, on, sel, have, have && id !== 'natural' ? tintHex(id) : null);
      const ic = skein(id), sc = Math.max(1, Math.floor(r.w * d * 0.82 / ic.width)); ctx.globalAlpha = have ? 1 : 0.35; ctx.drawImage(ic, Math.round((r.x + r.w / 2) * d - ic.width * sc / 2), Math.round((r.y + r.h / 2) * d - ic.height * sc / 2), ic.width * sc, ic.height * sc); ctx.globalAlpha = 1;
      if (!have) lock(ctx, (r.x + r.w - 14 * m) * d, (r.y + 2 * m) * d, 12 * m * d, d); });
    L.pats.forEach((r, k) => { const id = r.id, have = owned('tejidos', id), on = (look.p || 'liso') === id, sel = UI.cat === 'tejidos' && UI.i === k; box(r, on, sel, have, null);
      const ic = sample(id, i, look.t), sc = Math.max(1, Math.floor(r.h * d * 0.86 / ic.height)); ctx.globalAlpha = have ? 1 : 0.3; ctx.drawImage(ic, Math.round((r.x + r.w / 2) * d - ic.width * sc / 2), Math.round((r.y + r.h / 2) * d - ic.height * sc / 2), ic.width * sc, ic.height * sc); ctx.globalAlpha = 1;
      if (!have) lock(ctx, (r.x + r.w - 14 * m) * d, (r.y + 2 * m) * d, 12 * m * d, d); });
    // lo elegido: nombre, de dónde viene, cómo se gana
    const I = L.info, it = curItem(), have = owned(UI.cat, it.id), put = UI.cat === 'tintes' ? (look.t || 'natural') === it.id : (look.p || 'liso') === it.id, MW = (I.w - 20 * m) * d, X = (I.x + 10 * m) * d;
    ctx.fillStyle = 'rgba(24,12,14,0.94)'; ctx.beginPath(); ctx.roundRect(I.x * d, I.y * d, I.w * d, I.h * d, 10 * d); ctx.fill(); ctx.strokeStyle = 'rgba(255,160,110,0.55)'; ctx.lineWidth = 1.5 * d; ctx.stroke();
    fitText(ctx, it.n, 13, MW, 'Cinzel, serif', fd); ctx.fillStyle = UI.cat === 'tintes' && it.id !== 'natural' ? tintHex(it.id) : '#ffe0a8'; ctx.fillText(it.n, X, (I.y + 19 * m) * d);
    fitText(ctx, it.d, 10, MW, null, fd); ctx.fillStyle = '#efe4c8'; ctx.fillText(it.d, X, (I.y + 34 * m) * d);
    const st = !have ? '🔒 ' + howTo(it, UI.cat) : put ? '✓ Lo llevas puesto' : Hud.touch ? 'Tócalo para ponértelo' : 'J o 1 para ponértelo';
    fitText(ctx, st, 10, MW, null, fd); ctx.fillStyle = !have ? '#ff9a8a' : put ? '#9fe89a' : '#c9a070'; ctx.fillText(st, X, (I.y + 49 * m) * d);
    pill(ctx, L.done, d, 'Listo', true, fd);
    if (!Hud.touch) { ctx.textAlign = 'center'; ctx.font = `800 ${9 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#8a7a60'; ctx.fillText(i ? 'flechas: elegir · 1: ponérselo · 2: tintes/tejidos · 3: cerrar' : 'WASD: elegir · J: ponérselo · K: tintes/tejidos · L o Esc: cerrar', W / 2, H - 8 * d); ctx.textAlign = 'left'; }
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
    const W = innerWidth, H = innerHeight, m = Math.min(W / 844, H / 390), x0 = W * 0.36, ch = 132 * m, ih = 80 * m, block = 34 * m + ch + 10 * m + ih, ty = Math.max(64 * m, (H - block) / 2 + 16 * m);
    const tabs = ['armas', 'talentos'].map((id, k) => ({ id, x: x0 + k * 118 * m, y: ty, w: 110 * m, h: 24 * m }));
    const cy = ty + 34 * m, cw = 102 * m, cards = [0, 1, 2, 3].map(k => ({ wt: k, x: x0 + k * (cw + 8 * m), y: cy, w: cw, h: ch }));
    const rows = [0, 1].map(b => ({ x: x0, y: cy + b * 62 * m, w: 4 * cw + 24 * m, h: 54 * m, plus: { x: x0 + 4 * cw + 24 * m - 40 * m, y: cy + b * 62 * m + 11 * m, w: 32 * m, h: 32 * m } }));
    const iy = cy + ch + 10 * m, info = { x: x0, y: iy, w: W * 0.97 - x0, h: ih };
    const btn = { x: info.x + info.w - 150 * m, y: info.y + info.h / 2 - 16 * m, w: 140 * m, h: 32 * m };
    return { W, H, m, x0, tabs, cards, rows, info, btn, midX: W * 0.17, topY: ty + 10 * m, heroH: H * 0.5, done: { x: W - 96 * m - 10, y: 10, w: 96 * m, h: 30 * m } };
  }
  function temper() { const i = UI.who, cur = G.eq && G.eq[i] && G.eq[i].weapon, c = temperCost(cur); if ((cur && (cur.wt | 0) === UI.sel) || G.parts < c.p || G.gold < c.o) return;
    if (online() && NetPlay.isClient) NetPlay.send({ t: 'equip', who: i, op: 'templar', k: UI.sel, idx: 0 }, true, 'host'); else Equipo.act(i, 'templar', UI.sel); }
  function forget() { if (typeof Oficios === 'undefined') return; const OI = Oficios.info(UI.who); if (!(OI.tal[0] + OI.tal[1])) return;
    if (!UI.conf || G.time - UI.conf > 3) { UI.conf = G.time; return; } UI.conf = 0; Oficios.forget(UI.who); }
  function armasTap(x, y) {
    const L = alay(); if (inR(x, y, L.done)) { close(); return; }
    for (const t of L.tabs) if (inR(x, y, t)) { UI.tab = t.id; UI.conf = 0; return; }
    if (UI.tab === 'armas') { for (const c of L.cards) if (inR(x, y, c)) UI.sel = c.wt; if (inR(x, y, L.btn)) temper(); }
    else { L.rows.forEach((r, b) => { if (inR(x, y, r) && typeof Oficios !== 'undefined') Oficios.spend(UI.who, b); }); if (inR(x, y, L.btn)) forget(); }
  }
  function armasKey(k, c) {
    if (k === 'k' || c === 'Numpad2' || c === 'Period' || c === 'Digit2') { UI.tab = UI.tab === 'armas' ? 'talentos' : 'armas'; UI.conf = 0; return; }
    if (UI.tab === 'armas') { if (k === 'a' || c === 'ArrowLeft') UI.sel = (UI.sel + 3) % 4; else if (k === 'd' || c === 'ArrowRight') UI.sel = (UI.sel + 1) % 4; else if (k === 'j' || k === ' ' || k === 'enter' || c === 'Numpad1' || c === 'Comma' || c === 'Digit1') temper(); return; }
    if ((k === 'q' || c === 'Numpad4' || c === 'Digit4') && typeof Oficios !== 'undefined') Oficios.spend(UI.who, 0); else if ((k === 'e' || c === 'Numpad5' || c === 'Digit5') && typeof Oficios !== 'undefined') Oficios.spend(UI.who, 1);
    else if (k === 'j' || k === ' ' || k === 'enter' || c === 'Numpad1' || c === 'Comma' || c === 'Digit1') forget();
  }
  function armasDraw(ctx) {
    const L = alay(), d = Render.V.dpr, W = L.W * d, H = L.H * d, m = L.m, fd = d * clamp(m, 1, 1.6), i = UI.who, h = G.heroes[i], T = G.time;
    ctx.fillStyle = 'rgba(6,12,16,0.94)'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.14 + 0.04 * Math.sin(T * 2); ctx.drawImage(FX.glow('#2fb0a4'), -W * 0.1, H * 0.15, W * 0.6, H); ctx.restore();
    // cenefa de azulejos arriba (estrellas de girih)
    for (let x = 0; x < W; x += 14 * d) { ctx.fillStyle = Math.round(x / (14 * d)) % 2 ? '#1a6a8a' : '#2fb0a4'; ctx.fillRect(x, 0, 14 * d, 5 * d); ctx.fillStyle = '#e8b54d'; ctx.fillRect(x + 6 * d, 1.5 * d, 2 * d, 2 * d); }
    ctx.textAlign = 'left'; ctx.font = `800 ${Math.min(21 * fd, H * 0.06)}px Cinzel, serif`; ctx.fillStyle = '#8fe8dc'; ctx.fillText('El patio de Gordafarid', 16 * m * d, 36 * m * d);
    ctx.font = `800 ${10 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#a8c8c0'; ctx.fillText(`Partes ${G.parts} · Oro ${G.gold} · para ${Game.PCOL[i].name} · ${h.name}`, 16 * m * d, 52 * m * d);
    for (const t of L.tabs) { const on = UI.tab === t.id; ctx.fillStyle = on ? 'rgba(20,90,96,0.96)' : 'rgba(10,24,30,0.9)'; ctx.beginPath(); ctx.roundRect(t.x * d, t.y * d, t.w * d, t.h * d, 6 * d); ctx.fill(); ctx.strokeStyle = on ? '#9ff0e4' : 'rgba(120,220,210,0.45)'; ctx.lineWidth = d; ctx.stroke();
      ctx.textAlign = 'center'; ctx.font = `800 ${10.5 * fd}px Nunito, sans-serif`; ctx.fillStyle = on ? '#e8fff8' : '#7aa8a0'; ctx.fillText(t.id === 'armas' ? 'TEMPLAR EL ARMA' : 'TALENTOS', (t.x + t.w / 2) * d, (t.y + t.h / 2 + 4 * m) * d); }
    ctx.textAlign = 'left';
    const cur = G.eq && G.eq[i] && G.eq[i].weapon, curWt = cur ? cur.wt | 0 : 0, gear = Object.assign({}, G.gear[i]);
    if (UI.tab === 'armas') gear.wt = UI.sel; if (!gear.wt) delete gear.wt;
    heroBig(ctx, i, gear, L.midX, L.topY + L.heroH, L.heroH, d, '#2fb0a4');
    const I = L.info, MW = (I.w - 180 * m) * d, X = (I.x + 12 * m) * d; let title = '', line = '', line2 = '', cost = null, can = false, label = '';
    if (UI.tab === 'armas') {
      const W2 = Equipo.WNAME[h.kind] || [];
      for (const c of L.cards) { const sel = UI.sel === c.wt, isCur = curWt === c.wt;
        ctx.fillStyle = sel ? 'rgba(20,60,66,0.96)' : 'rgba(12,22,28,0.92)'; ctx.beginPath(); ctx.roundRect(c.x * d, c.y * d, c.w * d, c.h * d, 9 * d); ctx.fill(); ctx.lineWidth = (sel ? 3 : 1.3) * d; ctx.strokeStyle = sel ? '#fff2c0' : isCur ? '#9ff0e4' : 'rgba(120,220,210,0.3)'; ctx.stroke();
        const ic = Iconos.of({ slot: 'weapon', wt: c.wt, w: cur ? cur.w : 'babilonia', rar: cur ? cur.rar : 0 }, h.kind), sc = Math.max(2, Math.floor(c.w * d * 0.5 / ic.width));
        if (sel) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; ctx.drawImage(FX.glow('#7fe0d8'), c.x * d, c.y * d, c.w * d, c.h * 0.7 * d); ctx.restore(); }
        ctx.imageSmoothingEnabled = false; ctx.drawImage(ic, Math.round((c.x + c.w / 2) * d - ic.width * sc / 2), Math.round((c.y + 8 * m) * d), ic.width * sc, ic.height * sc);
        ctx.textAlign = 'center'; fitText(ctx, W2[c.wt] || '', 11.5, (c.w - 8 * m) * d, 'Cinzel, serif', fd); ctx.fillStyle = sel ? '#ffe9a8' : '#cfe8e0'; ctx.fillText(W2[c.wt] || '', (c.x + c.w / 2) * d, (c.y + 74 * m) * d);
        ctx.font = `800 ${8 * fd}px Nunito, sans-serif`; ctx.fillStyle = sel ? '#d8ece6' : '#7a9a94'; wrap(ctx, (Equipo.WHOW[h.kind] || [])[c.wt] || '', (c.x + c.w / 2) * d, (c.y + 88 * m) * d, (c.w - 10 * m) * d, 10.5 * m * d, 3);
        ctx.font = `800 ${8.5 * fd}px Nunito, sans-serif`; ctx.fillStyle = isCur ? '#9ff0e4' : '#6a8a84'; ctx.fillText(isCur ? (cur ? 'LA TUYA' : 'LA DE SIEMPRE') : '', (c.x + c.w / 2) * d, (c.y + c.h - 7 * m) * d); ctx.textAlign = 'left'; }
      cost = temperCost(cur); const same = cur && curWt === UI.sel; can = !same && G.parts >= cost.p && G.gold >= cost.o && !(!cur && UI.sel === 0 && false); label = cur ? 'TEMPLAR' : 'FORJAR';
      const how = (typeof Equipo !== 'undefined' && Equipo.WHOW ? Equipo.WHOW[h.kind][UI.sel] : '') || '';
      if (same) { title = (W2[UI.sel] || '') + ': es la que llevas'; line = how; cost = null; }
      else if (cur) { title = 'Templar: ' + Equipo.name(cur, h.kind) + ' → ' + W2[UI.sel]; line = how; line2 = 'Se queda con su rareza, sus mejoras y sus rasgos.'; }
      else { title = 'Forjar ' + (W2[UI.sel] || '') + ' (común)'; line = how; line2 = 'No llevas arma de la forja: te hago una.'; }
    } else {
      const OI = typeof Oficios !== 'undefined' ? Oficios.info(i) : null;
      if (OI) { L.rows.forEach((r, b) => { const Tb = OI.tree[b], n = OI.tal[b], cn = OI.pts > 0 && n < 5;
          ctx.fillStyle = cn ? 'rgba(20,44,48,0.96)' : 'rgba(12,22,28,0.95)'; ctx.beginPath(); ctx.roundRect(r.x * d, r.y * d, r.w * d, r.h * d, 8 * d); ctx.fill(); ctx.strokeStyle = cn ? 'rgba(160,240,228,0.85)' : 'rgba(120,220,210,0.35)'; ctx.lineWidth = (cn ? 1.5 : 1) * d; ctx.stroke();
          ctx.font = `800 ${12 * fd}px Cinzel, serif`; ctx.fillStyle = '#9ff0e4'; ctx.fillText(Tb.n, (r.x + 10 * m) * d, (r.y + 18 * m) * d);
          for (let p = 0; p < 5; p++) { const px = r.x + 14 * m + p * 12 * m, py = r.y + 42 * m; ctx.fillStyle = p < n ? '#9ff0e4' : 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.arc(px * d, py * d, 3.8 * m * d, 0, TAU); ctx.fill(); }
          const txt = n ? `${Tb.v(n)} ${Tb.u}` : `${Tb.v(1)} ${Tb.u} al primer punto`; fitText(ctx, txt, 9.5, (r.w - 120 * m) * d, null, fd); ctx.fillStyle = '#e0f0ea'; ctx.fillText(txt, (r.x + 80 * m) * d, (r.y + 44 * m) * d);
          const P = r.plus; ctx.fillStyle = cn ? 'rgba(20,110,100,0.95)' : 'rgba(30,40,44,0.8)'; ctx.beginPath(); ctx.arc((P.x + P.w / 2) * d, (P.y + P.h / 2) * d, P.w / 2 * d, 0, TAU); ctx.fill();
          ctx.textAlign = 'center'; const kl = Hud.touch ? '+' : i ? ['4', '5'][b] : ['Q', 'E'][b]; ctx.font = `800 ${14 * fd}px Nunito, sans-serif`; ctx.fillStyle = cn ? '#e8fff8' : '#5a6a6a'; ctx.fillText(kl, (P.x + P.w / 2) * d, (P.y + P.h / 2) * d + 5 * fd); ctx.textAlign = 'left'; });
        const spent = OI.tal[0] + OI.tal[1]; title = `${h.name} · nivel ${OI.lvl} · ${OI.pts} punto${OI.pts === 1 ? '' : 's'} para repartir`;
        line = spent ? `Olvidar devuelve tus ${spent} punto${spent === 1 ? '' : 's'} para repartirlos otra vez (gratis).` : 'No tienes puntos puestos.'; line2 = 'Vale para el oficio en todas las partidas.';
        can = spent > 0; label = UI.conf && G.time - UI.conf < 3 ? '¿SEGURO? OTRA VEZ' : 'OLVIDAR'; }
    }
    ctx.fillStyle = 'rgba(10,20,24,0.95)'; ctx.beginPath(); ctx.roundRect(I.x * d, I.y * d, I.w * d, I.h * d, 10 * d); ctx.fill(); ctx.strokeStyle = 'rgba(120,220,210,0.55)'; ctx.lineWidth = 1.5 * d; ctx.stroke();
    fitText(ctx, title, 12.5, MW, 'Cinzel, serif', fd); ctx.fillStyle = '#c8fff4'; ctx.fillText(title, X, (I.y + 19 * m) * d);
    if (line) { fitText(ctx, line, 10.5, MW, null, fd); ctx.fillStyle = '#e4f0ea'; ctx.fillText(line, X, (I.y + 34 * m) * d); }
    if (line2) { fitText(ctx, line2, 9.5, MW, null, fd); ctx.fillStyle = '#9ab8b0'; ctx.fillText(line2, X, (I.y + 47 * m) * d); }
    if (cost) { ctx.font = `800 ${10.5 * fd}px Nunito, sans-serif`; ctx.fillStyle = can ? '#9fe89a' : '#ff9a8a'; ctx.fillText(cost.p ? `Cuesta ${cost.p} partes y ${cost.o} de oro` : `Cuesta ${cost.o} de oro`, X, (I.y + 61 * m) * d); }
    if (label) { const B = L.btn; ctx.fillStyle = can ? 'rgba(20,110,100,0.95)' : 'rgba(30,40,44,0.9)'; ctx.beginPath(); ctx.roundRect(B.x * d, B.y * d, B.w * d, B.h * d, B.h * d / 2); ctx.fill(); ctx.strokeStyle = '#7fe0d8'; ctx.lineWidth = 1.5 * d; ctx.stroke();
      ctx.textAlign = 'center'; fitText(ctx, label, 12, (B.w - 10 * m) * d, null, fd); ctx.fillStyle = can ? '#e8fff8' : '#5a6a6a'; ctx.fillText(label, (B.x + B.w / 2) * d, (B.y + B.h / 2 + 4 * m) * d); ctx.textAlign = 'left'; }
    pill(ctx, L.done, d, 'Listo', true, fd);
    if (!Hud.touch) { ctx.textAlign = 'center'; ctx.font = `800 ${9 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#5a7a74';
      ctx.fillText(UI.tab === 'armas' ? (i ? 'flechas: elegir · 1: templar · 2: talentos · 3: cerrar' : 'A y D: elegir · J: templar · K: talentos · L o Esc: cerrar') : (i ? '4 y 5: un punto en cada rama · 1: olvidar · 2: armas · 3: cerrar' : 'Q y E: un punto en cada rama · J: olvidar · K: armas · L o Esc: cerrar'), W / 2, H - 8 * d); ctx.textAlign = 'left'; }
  }

  /* =====================================================================
     EL CORRAL — las seis mascotas (y «ninguna»): tocar una la lleva el héroe
     (se guarda por oficio); las que faltan dicen dónde se esconden.
     ===================================================================== */
  function clay() {
    const W = innerWidth, H = innerHeight, m = Math.min(W / 844, H / 390), cw = 104 * m, ch = 86 * m, gap = 8 * m, x0 = W * 0.36, ih = 64 * m;
    const block = 2 * ch + gap + 10 * m + ih, y0 = Math.max(64 * m, (H - block) / 2 + 16 * m);
    const cards = PIDS().map((id, k) => ({ id, x: x0 + (k % 4) * (cw + gap), y: y0 + Math.floor(k / 4) * (ch + gap), w: cw, h: ch }));
    return { W, H, m, cards, info: { x: x0, y: y0 + 2 * ch + gap + 10 * m, w: W * 0.97 - x0, h: ih }, midX: W * 0.17, topY: y0, heroH: H * 0.5, done: { x: W - 96 * m - 10, y: 10, w: 96 * m, h: 30 * m } };
  }
  function corralTap(x, y) { const L = clay(); if (inR(x, y, L.done)) { close(); return; } L.cards.forEach((c, k) => { if (inR(x, y, c)) { UI.i = k; pickPet(c.id); } }); }
  function pickPet(id) { if (typeof Mascotas === 'undefined') return; if (id === 'ninguna') Mascotas.choose(UI.who, null); else if (Mascotas.owned(id)) Mascotas.choose(UI.who, id); }
  function corralKey(k, c) { const n = PIDS().length;
    if (k === 'a' || c === 'ArrowLeft') UI.i = Math.max(0, UI.i - 1); else if (k === 'd' || c === 'ArrowRight') UI.i = Math.min(n - 1, UI.i + 1);
    else if (k === 'w' || c === 'ArrowUp') UI.i = Math.max(0, UI.i - 4); else if (k === 's' || c === 'ArrowDown') UI.i = Math.min(n - 1, UI.i + 4);
    else if (k === 'j' || k === ' ' || k === 'enter' || c === 'Numpad1' || c === 'Comma' || c === 'Digit1') pickPet(PIDS()[UI.i]); }
  function corralDraw(ctx) {
    const L = clay(), d = Render.V.dpr, W = L.W * d, H = L.H * d, m = L.m, fd = d * clamp(m, 1, 1.6), i = UI.who, h = G.heroes[i], cur = (G.pet && G.pet[i]) || 'ninguna', M = Mascotas, T = G.time;
    ctx.fillStyle = 'rgba(8,10,18,0.94)'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.14; ctx.drawImage(FX.glow('#9ff6ff'), -W * 0.1, H * 0.15, W * 0.6, H); ctx.restore();
    for (let x = 0; x < W; x += 16 * d) { ctx.fillStyle = '#3a4a6a'; ctx.fillRect(x, 0, 16 * d, 4 * d); ctx.fillStyle = '#9ff6ff'; ctx.fillRect(x + 7 * d, 1 * d, 1 * d, 2 * d); }
    ctx.textAlign = 'left'; ctx.font = `800 ${Math.min(21 * fd, H * 0.06)}px Cinzel, serif`; ctx.fillStyle = '#bfefff'; ctx.fillText('El corral de Ylva', 16 * m * d, 36 * m * d);
    const nOwn = M.IDS.filter(id => M.owned(id)).length; ctx.font = `800 ${10 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#9ab8c8'; ctx.fillText(`Para ${Game.PCOL[i].name} · ${h.name} · mascotas encontradas ${nOwn}/${M.IDS.length}`, 16 * m * d, 52 * m * d);
    // el héroe y su mascota al lado
    heroBig(ctx, i, G.gear[i], L.midX, L.topY + L.heroH, L.heroH, d, '#9ff6ff');
    if (cur !== 'ninguna') { const fr = M.frames(cur, 'idle')[Math.floor(T * 6) % 4].r, sc = Math.max(2, Math.floor(L.heroH * d / 72)); ctx.drawImage(fr, Math.round((L.midX - L.heroH * 0.36) * d - 15 * sc), Math.round((L.topY + L.heroH) * d - (23 + (M.PETS[cur].fly ? 8 : 0)) * sc), fr.width * sc, fr.height * sc); }
    for (const c of L.cards) { const id = c.id, have = id === 'ninguna' || M.owned(id), on = cur === id, sel = PIDS()[UI.i] === id, P = M.PETS[id];
      ctx.fillStyle = have ? 'rgba(20,30,44,0.96)' : 'rgba(12,14,22,0.88)'; ctx.beginPath(); ctx.roundRect(c.x * d, c.y * d, c.w * d, c.h * d, 9 * d); ctx.fill();
      if (have && P) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25; ctx.drawImage(FX.glow(P.col), c.x * d, c.y * d, c.w * d, c.h * 0.8 * d); ctx.restore(); }
      ctx.lineWidth = (sel ? 3 : on ? 2 : 1.2) * d; ctx.strokeStyle = sel ? '#fff2c0' : on ? '#9ff6ff' : 'rgba(160,220,240,0.3)'; ctx.stroke();
      ctx.textAlign = 'center';
      if (P) { const fr = M.frames(id, on || sel ? 'idle' : 'sleep')[Math.floor(T * (on || sel ? 8 : 2)) % 4].r, sc = Math.max(2, Math.floor((c.h - 26 * m) * d / fr.height)); ctx.imageSmoothingEnabled = false;
        if (!have) { ctx.globalAlpha = 0.9; ctx.filter = 'brightness(0)'; } ctx.drawImage(fr, Math.round((c.x + c.w / 2) * d - fr.width * sc / 2), Math.round((c.y + 2 * m) * d), fr.width * sc, fr.height * sc); ctx.filter = 'none'; ctx.globalAlpha = 1;
        fitText(ctx, have ? P.n : '?', 10, (c.w - 8 * m) * d, 'Cinzel, serif', fd); ctx.fillStyle = have ? '#e0f4ff' : '#6a7a8a'; ctx.fillText(have ? P.n : '?', (c.x + c.w / 2) * d, (c.y + c.h - 10 * m) * d); }
      else { ctx.font = `800 ${22 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#6a7a8a'; ctx.fillText('—', (c.x + c.w / 2) * d, (c.y + c.h * 0.5) * d); ctx.font = `800 ${10 * fd}px Cinzel, serif`; ctx.fillStyle = '#c8d8e8'; ctx.fillText('Ninguna', (c.x + c.w / 2) * d, (c.y + c.h - 10 * m) * d); }
      if (on) { ctx.textAlign = 'left'; ctx.font = `800 ${7.5 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#9ff6ff'; ctx.fillText('✓', (c.x + 6 * m) * d, (c.y + 12 * m) * d); }
      ctx.textAlign = 'left'; }
    const I = L.info, id = PIDS()[UI.i], P = M.PETS[id], have = id === 'ninguna' || M.owned(id), MW = (I.w - 20 * m) * d, X = (I.x + 10 * m) * d;
    ctx.fillStyle = 'rgba(12,18,28,0.95)'; ctx.beginPath(); ctx.roundRect(I.x * d, I.y * d, I.w * d, I.h * d, 10 * d); ctx.fill(); ctx.strokeStyle = 'rgba(160,230,250,0.5)'; ctx.lineWidth = 1.5 * d; ctx.stroke();
    const t1 = P ? (have ? P.n : 'Una mascota escondida') : 'Sin mascota', t2 = P ? (have ? P.d : '🔒 ' + P.where) : 'Subes sin compañía.', t3 = !P ? '' : !have ? 'Búscala ahí: duerme escondida.' : cur === id ? '✓ Va contigo' : Hud.touch ? 'Tócala para llevarla' : 'J o 1 para llevarla';
    fitText(ctx, t1, 12.5, MW, 'Cinzel, serif', fd); ctx.fillStyle = P ? P.col : '#c8d8e8'; ctx.fillText(t1, X, (I.y + 19 * m) * d);
    fitText(ctx, t2, 10, MW, null, fd); ctx.fillStyle = have ? '#e4f0f8' : '#ff9a8a'; ctx.fillText(t2, X, (I.y + 35 * m) * d);
    if (t3) { fitText(ctx, t3, 9.5, MW, null, fd); ctx.fillStyle = cur === id ? '#9fe89a' : '#8aa8b8'; ctx.fillText(t3, X, (I.y + 50 * m) * d); }
    pill(ctx, L.done, d, 'Listo', true, fd);
    if (!Hud.touch) { ctx.textAlign = 'center'; ctx.font = `800 ${9 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#5a6a7a'; ctx.fillText(i ? 'flechas: elegir · 1: llevarla · 3: cerrar' : 'WASD: elegir · J: llevarla · L o Esc: cerrar', W / 2, H - 8 * d); ctx.textAlign = 'left'; }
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
