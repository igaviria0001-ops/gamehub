/* =========================================================================
   PARTIDAS GUARDADAS — cada partida es una pareja de héroes subiendo la
   torre. Se pueden tener varias: unas para jugar solo con la máquina, otras
   «dos en este celular» y (fase 5) las de en línea, que se copian en los
   dos celulares. Se guarda sola al entrar a cada sala y al despejarla.

   Llave: bab_partidas = { v: 1, list: [ partida, … ] } (la más reciente
   primero). Una partida:
     { id, mode: 'solo' | 'dos' | 'linea', kinds: [k0, k1], creada, t,
       piso, idx, cleared, reward, oro, partes, gear, dones, lazo, hp,
       semilla, camino, llaves, rescatados, sala, habitantes,
       llamas (07zb: cuántas quedan, récord, intento y lo usado del piso) y,
       si la subida terminó, fin (lo que cuenta la pantalla de cierre) }  (habitantes: la tejedora y la maestra, 07v)  (desde la torre de verdad: el mapa
       del piso sale de la semilla; idx es la sala del mapa; sala = lo usado en ella)
   Nunca se borra nada solo: borrar lo decide el jugador (dos toques).
   ========================================================================= */
const Partidas = (() => {
  const G = Game.G, KEY = 'partidas';
  let cur = null, dirty = false;
  function all() { const d = Object.assign({ v: 1, list: [] }, Store.get(KEY, {})); return Array.isArray(d.list) ? d.list.filter(p => p && p.id && Array.isArray(p.kinds)) : []; }
  function put(list) { Store.set(KEY, { v: 1, list }); }
  const newId = () => 'p' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
  function nueva(kinds, mode, id, extra) { cur = Object.assign({ id: id || newId(), mode, kinds: kinds.slice(), creada: Date.now() }, extra || {}); dirty = true; return cur; }
  function abrir(p, extra) { cur = Object.assign({ id: p.id, mode: p.mode, kinds: p.kinds.slice(), creada: p.creada || Date.now() }, p.nombres ? { nombres: p.nombres.slice(0, 2) } : {}, p.modo ? { modo: p.modo } : {}, extra || {}); dirty = true; return p; }
  function snapshot() {
    return Object.assign({}, cur, { t: Date.now(), piso: G.floor.n, idx: G.floor.idx, cleared: !!G.cleared, reward: G.reward || null, oro: G.gold, partes: G.parts, tiempo: Math.round(G.playT || 0), caidas: G.caidas || 0,
      gear: G.gear, dones: G.dones, lazo: Math.round(G.lazo), hp: G.heroes.map(h => (h.down ? 0.3 : Math.max(0.3, +h.hp.toFixed(3)))) }, typeof Torre !== 'undefined' ? Torre.saveData() : {}, typeof Equipo !== 'undefined' ? Equipo.saveData() : {}, typeof Habitantes !== 'undefined' ? Habitantes.saveData() : {}, typeof Viva !== 'undefined' ? Viva.saveData() : {}, typeof Modos !== 'undefined' ? Modos.saveData() : {}, typeof Llamas !== 'undefined' ? Llamas.saveData() : {});
  }
  let onWrite = null;
  function write() {
    if (!cur || !G.floor || G.floor.arena || G.demo || (typeof NetPlay !== 'undefined' && NetPlay.isClient)) return; dirty = false;
    const p = snapshot(), list = all().filter(q => q.id !== cur.id); list.unshift(p); put(list);
    if (onWrite) try { onWrite(p); } catch (e) { /* nada */ }
  }
  // en línea: la copia que manda el anfitrión (cada aparato se queda con la suya)
  function store(p) {
    if (!p || typeof p.id !== 'string' || p.id.length > 40 || !Array.isArray(p.kinds) || p.kinds.length !== 2) return false;
    const list = all().filter(q => q.id !== p.id); list.unshift(Object.assign({}, p, { mode: 'linea', t: Date.now() })); put(list.slice(0, 40)); return true;
  }
  function borrar(id) { put(all().filter(p => p.id !== id)); if (cur && cur.id === id) cur = null; }
  // se guarda cuando la sala está tranquila (sin tarjetas abiertas ni cambio de sala)
  function tick() { if (dirty && cur && G.floor && !G.floor.arena && !G.boonOffer && !(G.trans && G.trans.ph === 'out') && !G.asc && !G.wipe) write(); } // (mientras se ve la tarjeta de la sala nueva ya se guarda: si cierran ahí, no pierden el piso)
  const prevRoom = Game.onRoom, prevClear = Game.onCleared;
  Game.onRoom = i => { if (prevRoom) prevRoom(i); dirty = true; };
  Game.onCleared = () => { if (prevClear) prevClear(); dirty = true; };
  function lugar(p) {
    if (typeof Torre !== 'undefined') return Torre.lugar(p);
    const plan = Game.floorPlan(p.piso || 1), sp = plan.seq[p.idx || 0] || plan.seq[0];
    const s = sp.kind === 'camp' ? 'Campamento' : sp.kind === 'boss' ? 'Sala del jefe' : sp.kind === 'subida' ? 'La Subida' : 'Sala ' + p.idx;
    return 'Piso ' + (p.piso || 1) + ' · ' + s;
  }
  function hace(t) {
    const m = Math.round((Date.now() - (t || 0)) / 60000);
    return m < 1 ? 'ahora' : m < 60 ? 'hace ' + m + ' min' : m < 60 * 24 ? 'hace ' + Math.round(m / 60) + ' h' : 'hace ' + Math.round(m / 1440) + ' d';
  }
  return { all, nueva, abrir, toca() { dirty = true; }, write, store, borrar, tick, lugar, hace, get cur() { return cur; }, set onWrite(f) { onWrite = f; } };
})();
