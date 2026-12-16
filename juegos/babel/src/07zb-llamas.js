/* =========================================================================
   LAS LLAMAS (pedido 12) — cómo se concibe la dificultad de una subida.
   La pareja lleva TRES LLAMAS (dos en el ascenso corto). Caer uno solo sigue
   igual: el otro lo levanta. Si caen los dos se apaga una llama, se pierde
   parte del oro y despiertan en el CAMPAMENTO del piso, no en la sala:
   · los combates del piso vuelven (un poco más cortos y sin premio los ya
     ganados); lo usado —tiendas, cofres, santuarios, la fuente— sigue usado;
   · si ya habían llegado a la sala del jefe, queda el ATAJO: directo a él,
     pero como estén; o volver por otras salas a buscar lo que no tienen.
   Sin llamas la subida termina: la pantalla de cierre (09s-cierre) cuenta
   hasta dónde llegaron, y pueden volver a subir desde el piso 1 o hasta dos
   pisos por debajo de su récord. Se quedan el nivel del oficio, los
   habitantes, las mascotas, lo tejido, las recetas de la forja y la mejor
   pieza de cada uno.
   Las llamas se ganan y se cuidan: +1 por vencer a un jefe sin haber caído
   los dos contra él; en la fuente, beber O encender una; y en la hoguera del
   campamento, pagando oro (cada vez más caro).

   G.ll = { n, max, i: intento, ini: piso de salida, rec: récord de la pareja,
            recAnt: el que tenían al salir, antes: segundos de intentos anteriores, compras,
            piso: { n, usado: {sala: [..]}, ganado: [salas], puerta, veces, jefe, premio } }
   Se guarda en la partida (`llamas`); una partida terminada lleva `fin`.
   Récord del aparato: bab_record = { v: 1, piso, cima, t, k, n, m, f, subidas }.
   En línea decide el anfitrión; todo viaja en «sl» (net / fromNet).
   ========================================================================= */
const Llamas = (() => {
  const G = Game.G, MAX = 3, MAX_CORTO = 2;
  const online = () => typeof NetPlay !== 'undefined' && NetPlay.on && G.net, client = () => online() && NetPlay.isClient;
  const enTorre = () => !!(G.floor && G.floor.rows && !G.demo && !G.duel);
  const tope = () => (G.modo && G.modo.k === 'corto' ? MAX_CORTO : MAX);
  const enBlanco = n => ({ n, usado: {}, ganado: [], puerta: 0, veces: 0, jefe: 0, premio: 0 });
  const nuevas = o => Object.assign({ n: tope(), max: tope(), i: 1, ini: G.floor ? G.floor.n : 1, rec: G.floor ? G.floor.n : 1, recAnt: 0, antes: 0, compras: 0, piso: enBlanco(G.floor ? G.floor.n : 1) }, o || {});
  function P() { if (!G.ll) G.ll = nuevas(); const n = G.floor ? G.floor.n : 1; const s = (G.floor && G.floor.seed) || 0; if (!G.ll.piso || G.ll.piso.n !== n || (G.ll.piso.s && s && G.ll.piso.s !== s)) G.ll.piso = enBlanco(n); if (s) G.ll.piso.s = s; return G.ll.piso; } // (n y s: de qué piso y de qué torre es)
  const olvida = () => { if (G.ll) G.ll.piso = enBlanco(G.floor ? G.floor.n : 1); }; // (pruebas)

  /* ---------- guardar y cargar (las partidas de antes empiezan con todas sus llamas) ---------- */
  function load(save) {
    const L = save && save.llamas, n = G.floor.n; G.fs = null;
    G.ll = nuevas(L && typeof L === 'object' ? { n: clamp(L.n | 0, 1, tope()), i: Math.max(1, L.i | 0), ini: clamp(L.ini | 0 || 1, 1, 7), rec: clamp(Math.max(L.rec | 0, n), 1, 7), recAnt: clamp(L.recAnt | 0, 0, 7), antes: Math.max(0, +L.antes || 0), cae: L.cae ? 1 : undefined, compras: Math.max(0, L.compras | 0),
      piso: L.piso && L.piso.n === n ? Object.assign(enBlanco(n), L.piso, { usado: Object.assign({}, L.piso.usado), ganado: Array.isArray(L.piso.ganado) ? L.piso.ganado.slice() : [] }) : enBlanco(n) } : null);
  }
  const saveData = () => (G.ll ? { llamas: G.ll } : {});

  /* ---------- lo usado y lo ganado en el piso ---------- */
  const usado = id => (G.ll ? P().usado[id] : null), ganada = id => !!(G.ll && P().ganado.includes(id));
  function recuerda(id, n, u) { if (!G.ll || !G.floor || G.floor.n !== n || !Array.isArray(u) || !u.some(Boolean)) return; P().usado[id] = u.map(v => v | 0); }
  // una sala ya ganada vuelve con una oleada menos y sin botín: se pasa, no se cosecha
  function oleadas(W, id) { const r = ganada(id); G.repetida = r; return r && W.length > 1 ? W.slice(0, W.length - 1) : W; }
  const prevRoom = Game.onRoom;
  Game.onRoom = idx => { if (prevRoom) prevRoom(idx); if (!enTorre() || !G.ll) return; const sp = G.floor.seq[idx]; if (sp && sp.kind === 'boss') P().puerta = 1; if (idx === 0) { llegada(); if (!client() && G.ll.n === G.ll.max && Bravas.primera('llamas')) Game.later(5.2, () => { if (G.floor && G.floor.idx === 0 && !G.trans) G.banner = { s: 'CUIDEN SUS ' + (G.ll.max === 2 ? 'DOS' : 'TRES') + ' LLAMAS · SI CAEN LOS DOS, SE APAGA UNA', t: 0, life: 4.2 }; }); } };
  const prevClear = Game.onCleared;
  Game.onCleared = () => { if (prevClear) prevClear(); if (!enTorre() || !G.ll || client()) return; const id = G.floor.idx, sp = G.floor.seq[id];
    if ((G.roomWaves || sp.kind === 'boss') && (G.rt || 0) > 1 && !ganada(id)) P().ganado.push(id);
    if (sp.kind === 'boss' && (G.rt || 0) > 1 && !P().premio) { P().premio = 1; if (!P().jefe) Game.later(1.4, () => enciende('jefe')); } };

  /* ---------- el récord ---------- */
  const blanco = () => ({ v: 1, piso: 0, cima: 0, t: 0, k: null, n: null, m: 'solo', f: 0, subidas: 0 });
  const record = () => Object.assign(blanco(), Store.get('record', {}));
  const marcaDe = o => (o ? (o.cima ? 8 : o.piso | 0) : 0);
  const quienes = () => { const N = typeof Hud !== 'undefined' && Hud.net && Hud.names ? Hud.names : Partidas.cur && Partidas.cur.nombres; return N ? N.map(x => String(x || '').slice(0, 14)) : null; };
  function anota(piso, cima) { // (el ascenso corto no cuenta: arranca más arriba)
    if (G.modo && G.modo.k === 'corto') return false; const R = record(); if ((cima ? 8 : piso) <= marcaDe(R)) return false;
    Store.set('record', Object.assign(R, { piso, cima: cima ? 1 : 0, t: Math.round(G.playT || 0), k: G.kinds.slice(), n: quienes(), m: online() ? 'linea' : G.ctrl[1] === 'ai' ? 'solo' : 'dos', f: Date.now() })); return true; }
  // al pisar el campamento de un piso: si nunca habían llegado tan alto, se celebra
  function llegada() { const n = G.floor.n, L = G.ll, alto = n > (L.rec || 1); if (alto) L.rec = n; const nuevo = anota(n, false); if (alto && n >= 2 && (nuevo || L.i > 1) && !client()) Game.later(2.6, () => { G.banner = { s: nuevo ? '¡NUEVO RÉCORD! · PISO ' + n : '¡MÁS ALTO QUE NUNCA! · PISO ' + n, t: 0, life: 2.8 }; FX.play('llama', { x: 336, y: 290, k: 'rec' }); }); }

  /* ---------- encender ---------- */
  const faltan = () => !!(G.ll && G.ll.n < G.ll.max);
  const precio = () => Math.round((110 + 30 * ((G.floor ? G.floor.n : 1) - 1)) * Math.pow(1.6, G.ll ? G.ll.compras : 0) / 10) * 10;
  function enciende(de, x, y) { if (!faltan()) return false; G.ll.n++; const c = Game.mid(); FX.play('llama', { x: Math.round(x == null ? c.x : x), y: Math.round(y == null ? c.y : y), k: 'si' }); G.llT = { k: 'si', t: 0, i: G.ll.n - 1 };
    G.banner = { s: de === 'jefe' ? 'SIN RENDIRSE ANTE EL JEFE · +1 LLAMA' : 'SE ENCIENDE UNA LLAMA · TIENEN ' + G.ll.n, t: 0, life: 2.6 }; return true; }

  /* ---------- caen los dos ---------- */
  const NUM = ['ninguna', 'una', 'dos', 'tres'];
  // al caer el último ya queda anotado en la partida: cerrar el juego en ese momento no salva la llama
  function alCaer() { if (!G.ll || client()) return; G.ll.cae = 1; if (Partidas.cur) Partidas.write(); }
  const debe = () => !!(G.ll && G.ll.cae);
  Game.onWipe = () => {
    if (G.ll) delete G.ll.cae;
    const F = G.floor, sp = F.seq[F.idx], lost = Math.floor((G.gold || 0) * 0.3); G.gold -= lost; P(); const L = G.ll; L.n = Math.max(0, L.n - 1); P().veces++; if (sp.kind === 'boss') P().jefe++; G.llT = { k: 'no', t: 0, i: L.n };
    if (L.n <= 0) { termina(sp); return; }
    const aqui = sp.kind === 'subida' || sp.kind === 'final'; // (la Subida no tiene campamento: se vuelve a tomar)
    if (!aqui && F.path) Torre.guardaSala();
    G.trans = { ph: 'dark', t: 0, fn: () => { if (!aqui) F.path = [0]; Game.enterRoom(aqui ? F.idx : 0); }, card: { k: 'llama' + L.n + L.max, title: 'SE APAGÓ UNA LLAMA', sub: (L.n === 1 ? 'Les queda una sola' : 'Les quedan ' + NUM[L.n]) + (aqui ? ' · la Subida vuelve a empezar' : ' · despiertan en el campamento' + (P().puerta ? ', con el atajo al jefe' : '')) + (lost ? ' · −' + lost + ' de oro' : '') } };
  };
  // qué los tumbó, en palabras: lo último que tiró a cada uno
  const BICHO = { golem: 'los gólems de barro', mush: 'las crías de dragón', scarab: 'los escarabajos', jackal: 'los guardias chacal', macaque: 'los macacos', yaksha: 'los yakshas de piedra', bronce: 'los guerreros de bronce', puma: 'los pumas de piedra', draugr: 'los draugr', lobo: 'los lobos de la nieve', inmortal: 'los Inmortales', pavo: 'los pavos de cristal', sombra: 'las sombras del sótano' };
  const JEFE = { lamassu: 'el Lamassu', sphinx: 'la Esfinge', naga: 'la Naga', nhead: 'la Naga', amaru: 'el Amaru', ahead: 'el Amaru', fenrir: 'el Gran Lobo', simurgh: 'la Simurgh', arq: 'el Arquitecto', qpil: 'el Arquitecto' };
  const CONSEJO = {
    lamassu: 'Cuando el Lamassu baje la cabeza, quítense de la línea roja: si choca con el muro queda aturdido y todo golpe es crítico.', sphinx: 'Contra la Esfinge, miren juntos el símbolo antes de pisar, y nunca se queden quietos en la arena.', naga: 'Cuando una cabeza de la Naga muerde y queda tendida, es el momento: las dos espadas a esa cabeza.',
    amaru: 'Si la orilla se prende, crucen ya. Y no peleen los dos en el mismo lado: así el Amaru reparte sus mordidas.', fenrir: 'Contra el Gran Lobo, el fuego es su amigo: peleen cerca de las canastas para que el frío no los deje quietos.', simurgh: 'La Simurgh avisa con su vuelo. Esperen a que baje: ahí es cuando se le pega.', arq: 'El Arquitecto repite los trucos de toda la torre. Miren el suelo primero y peguen después.',
    brute: 'Los pesados levantan el arma antes de pegar: un golpe fuerte en ese momento los interrumpe, o rueden hacia un lado.', lunger: 'Los que se lanzan avisan con su sombra. Rueden hacia ellos, no hacia atrás, y quedan de espaldas.',
    acorazada: 'A las acorazadas se les pega por la espalda: uno las distrae y el otro las rodea.', doble: 'Las furiosas pegan dos veces seguidas: no respondan después del primer golpe.', volatil: 'Las que arden estallan al caer: pégenles y aléjense… o háganlas caer junto a las demás.', guia: 'Mientras la guía siga en pie, las otras aguantan el doble. Primero ella.',
    trampa: 'En las salas de trampas no hay prisa: miren el ritmo de las púas y crucen detrás de ellas.', vida: 'La fuente cura del todo, pero una sola vez por piso: guárdenla para llegar enteros al jefe.', solo: 'Cuando uno cae, el otro lo levanta quedándose cerca. Peleen a pocos pasos el uno del otro.' };
  function culpa(h, from) { const B = G.boss && G.boss.state !== 'die' ? G.boss : null, k = from && from.kind && Game.FOE[from.kind] ? from.kind : null, sp = G.floor && G.floor.seq[G.floor.idx];
    G.golpe = { k: k || (B ? B.kind : sp && sp.kind === 'traps' ? 'trampa' : 'torre'), br: (from && from.br) || null, t: G.time }; void h; }
  function termina(sp) {
    const F = G.floor, L = G.ll, g = G.golpe || { k: 'torre' }, B = G.boss && G.boss.state !== 'die' ? G.boss : null, boss = B ? JEFE[B.kind] : null, filas = Math.max(1, 6 - (sp.row || 0));
    const antes = record(), M = G.modo, quien = B ? boss : g.br === 'volatil' && !BICHO[g.k] ? 'el estallido de una ardiente' : g.k === 'trampa' ? 'las trampas' : BICHO[g.k] || 'la torre misma';
    const falta = B ? `Al jefe le quedaba el ${Math.max(1, Math.round(clamp(B.hp / B.max, 0, 1) * 100))} % de la vida` : sp.kind === 'subida' ? 'Ya habían vencido al jefe: faltaba solo la Subida' : filas === 1 ? 'Estaban a una puerta del jefe' : `Estaban a ${filas} salas del jefe`;
    const tip = B ? CONSEJO[B.kind === 'nhead' ? 'naga' : B.kind === 'ahead' ? 'amaru' : B.kind === 'qpil' ? 'arq' : B.kind] : g.br && CONSEJO[g.br] ? CONSEJO[g.br] : g.k === 'trampa' ? CONSEJO.trampa : Game.FOE[g.k] ? ((G.caidas || 0) % 2 ? CONSEJO[Game.FOE[g.k].type] : CONSEJO.solo) : CONSEJO.vida;
    let puesto = 0; if (M && M.k === 'semana' && F.n > 1) puesto = Modos.marcas(M.id).findIndex(x => Partidas.cur && x.id === Partidas.cur.id) + 1;
    const R = Object.assign({}, antes); R.subidas = (R.subidas || 0) + 1; Store.set('record', R);
    const total = { piso: F.n, mundo: F.world, rec: Math.max(L.rec, F.n), nuevo: !M && F.n > 1 && F.n > (L.recAnt || 0) ? 1 : 0, mejor: Math.max(R.piso, F.n), i: L.i, ini: L.ini, quien, falta, tip: tip || CONSEJO.vida, tiempo: Math.round(G.playT || 0), caidas: G.caidas || 0, oro: G.gold || 0, kills: G.kills || 0, kinds: G.kinds.slice(), nombres: quienes(), modo: M ? Object.assign({}, M) : null, puesto, gear: G.gear, f: Date.now(),
      legado: [0, 1].map(i => { const it = mejorPieza(i); return it ? { it, n: Equipo.name(it, G.kinds[i]), r: it.rar } : null; }) };
    G.fs = Object.assign({ t: 0 }, total); G.trans = null; G.foes = []; G.hazards = []; G.boss = null; G.roomWaves = null; G.queue = []; G.banner = null; G.cleared = true;
    if (Partidas.cur) { Partidas.cur.fin = total; Partidas.write(); }
  }

  /* ---------- volver a subir ---------- */
  // la mejor pieza de cada uno se queda (por rareza y mejoras; a igualdad, el arma)
  function mejorPieza(i, src) { const q = src || G, L = Object.values((q.eq || [])[i] || {}).concat(((src ? q.mochila : q.bag) || [])[i] || [], (q.baul || [])[i] || []).filter(x => x && x.slot); const v = x => x.rar * 10 + (x.lvl || 0) * 2 + (x.slot === 'weapon' ? 1 : 0); return L.sort((a, b) => v(b) - v(a))[0] || null; }
  const recordDe = p => clamp(Math.max((p.llamas && p.llamas.rec) | 0, p.piso | 0, 1), 1, 7);
  const hasta = p => (p.modo && p.modo.k === 'semana' ? 1 : p.modo && p.modo.k === 'corto' ? p.modo.desde : Math.max(1, recordDe(p) - 2)); // el piso más alto desde el que pueden salir
  // arma la partida de la subida siguiente (la misma partida: su récord, su historia y lo que se queda)
  function otra(p, desde) {
    const M = p.modo || null, corto = M && M.k === 'corto', sem = M && M.k === 'semana', L = p.llamas || {}; desde = sem ? 1 : corto ? M.desde : clamp(desde | 0 || 1, 1, hasta(p));
    const s = sem ? Modos.semanal(p.kinds) : Modos.corta(p.kinds, desde); if (!corto && !sem) delete s.modo;
    s.mochila = [[], []]; s.baul = [[], []]; s.vencidos = Array.isArray(p.vencidos) ? p.vencidos.slice() : []; if (p.herrero) s.herrero = true;
    for (const i of [0, 1]) { const it = mejorPieza(i, p); if (!it || sem) continue; const e = s.eq[i][it.slot]; if (!e || it.rar >= e.rar) { s.eq[i][it.slot] = it; if (e) s.mochila[i].push(e); } else s.baul[i].push(it); } // (en la torre de la semana todos salen igual)
    const max = corto ? MAX_CORTO : MAX; s.llamas = { n: max, max, i: (L.i | 0 || 1) + 1, ini: desde, rec: recordDe(p), recAnt: recordDe(p), antes: (+L.antes || 0) + (+p.tiempo || 0), compras: 0, piso: enBlanco(desde) };
    return Object.assign({ id: p.id, mode: p.mode, creada: p.creada, t: Date.now(), tiempo: 0, caidas: 0 }, p.nombres ? { nombres: p.nombres } : {}, s);
  }

  /* ---------- la sala: la hoguera, las tres lámparas y el atajo (campamento) · el brasero (descanso) ---------- */
  function camp(R, T) {
    const fx = R.RW / 2, fy = 290;
    T.inter(R, { x: fx, y: fy + 14, r: 30, o: { k: 'hoguera' }, label: () => (faltan() ? `ENCENDER UNA LLAMA · ${precio()} ORO` : null), sub: () => `Tienen ${G.ll.n} de ${G.ll.max} · cada vez cuesta más`, use: h => {
      if (!faltan()) return; const c = precio(); if (G.gold < c) { FX.text(h.x, h.y - 70, 'FALTA ORO', '#ff9a8a'); return; } G.gold -= c; G.ll.compras++; Game.play(h, 'a1'); enciende('oro', fx, fy); Partidas.toca(); } });
    Cierre.camp(R, T, atajo);
  }
  const hayAtajo = () => enTorre() && !!G.ll && !!P().puerta && !ganada(G.floor.bossId);
  function atajo(h, x, y) { if (!hayAtajo() || G.trans) return; const id = G.floor.bossId; G.trans = { ph: 'out', t: 0, door: { x, w: 24, floorY: y, to: id }, di: -1, by: h.id, card: Torre.cardFor(id) }; }
  function descanso(R, T, o, RS) { // beber o encender: una de las dos
    const x = R.RW / 2 + 118, y = 250; R.props.push({ x, y, shadow: 9, draw: (img, api) => { img(Util.bowl('oro'), x, y, 15, 28); if (RS().u[o.slot] !== 1 && (faltan() || RS().u[o.slot] === 2)) img(R.fire[Math.floor(G.time * 11) % 6], x, y - 22, 9, 25); void api; } }); T.solid(R, x - 8, y - 6, x + 8, y + 1);
    R.lights.push({ x, y: y - 26, r: 130, c: [255, 160, 80], a: 0.7, flick: true });
    T.inter(R, { x, y: y + 10, r: 30, o, label: () => (RS().u[o.slot] || !faltan() ? null : 'ENCENDER UNA LLAMA'), sub: () => 'En vez de beber: una cosa o la otra', use: h => { if (RS().u[o.slot] || !faltan()) return; RS().u[o.slot] = 2; Game.play(h, 'a1'); enciende('fuente', x, y - 24); } });
  }
  /* ---------- en línea ---------- */
  const net = () => (G.ll ? { l: [G.ll.n, G.ll.max, G.ll.i, G.ll.ini, G.ll.rec, G.ll.compras], p: [P().n, P().puerta, P().ganado, Object.keys(P().usado).map(Number)], f: G.fs ? Object.assign({}, G.fs, { t: 0 }) : null } : null);
  function fromNet(q) { if (!q || !Array.isArray(q.l)) return; const L = q.l, p = Array.isArray(q.p) ? q.p : [1, 0, [], []], was = G.ll ? G.ll.n : null; G.ll = { n: L[0], max: L[1], i: L[2], ini: L[3], rec: L[4], compras: L[5], antes: 0, piso: Object.assign(enBlanco(p[0]), { puerta: p[1], ganado: Array.isArray(p[2]) ? p[2] : [], usado: Object.fromEntries((Array.isArray(p[3]) ? p[3] : []).map(k => [k, [1]])) }) };
    if (was != null && was !== L[0]) G.llT = { k: L[0] > was ? 'si' : 'no', t: 0, i: Math.min(was, L[0]) }; if (q.f && G.floor && !G.fs) { G.fs = Object.assign({ t: 0 }, q.f); } else if (!q.f) G.fs = null; }
  // en el aparato del otro: su propio récord también cuenta
  function netRoom() { if (client() && G.floor && G.floor.rows && G.floor.idx === 0) anota(G.floor.n, false); }
  return { MAX, olvida, alCaer, debe, load, saveData, P, usado, ganada, recuerda, oleadas, record, marcaDe, anota, faltan, precio, enciende, culpa, termina, mejorPieza, recordDe, hasta, otra, camp, atajo, hayAtajo, descanso, net, fromNet, netRoom, tope, BICHO, JEFE, get hay() { return enTorre() && !!G.ll; } };
})();
