/* =========================================================================
   LA TORRE DE VERDAD — cada piso es un mapa con caminos que se abren y se
   cruzan: del campamento salen dos o tres puertas, y así sala tras sala
   hasta el jefe. Cada puerta dice qué hay detrás (combate y su premio,
   mercader, santuario, tesoro, trampas, un encuentro, descanso) y hay que
   escoger. Algunos muros tienen grietas: tres golpes y se abre una sala
   secreta.
   Cruzar una puerta se siente como cruzarla: los dos caminan hacia la
   oscuridad del vano, el círculo se cierra sobre la puerta, una tarjeta dice
   adónde llegan y entran subiendo la escalera del frente de la sala nueva.
   Todo lo que se usa en una sala (comprar, abrir un cofre, liberar a un
   prisionero, golpear una grieta) va con el botón de ATAQUE cuando no hay
   criaturas: el letrero de encima dice qué hace.
   En línea: el mapa sale de la misma semilla en los dos aparatos; lo que
   cambia en la sala viaja en «ro» (lo que casi no cambia).
   ========================================================================= */
const Torre = (() => {
  const G = Game.G, RW = 672, RH = 416, WALL = 118, FRONT = 398;
  const KN = { arena: 'LA ARENA', camp: 'CAMPAMENTO', fight: 'COMBATE', shop: 'MERCADER', shrine: 'SANTUARIO', treasure: 'TESORO', traps: 'TRAMPAS', meet: 'ENCUENTRO', preso: 'PRISIONERO', rest: 'DESCANSO', secret: 'SALA SECRETA', sotano: 'EL SÓTANO', boss: 'JEFE', subida: 'LA SUBIDA', fortuna: 'LA VIAJERA', final: 'LA CIMA', reto: 'SALA DE RETO', ambulante: 'MERCADER AMBULANTE' };
  const LUGAR = { camp: 'Campamento', fight: 'Combate', shop: 'Mercader', shrine: 'Santuario', treasure: 'Tesoro', traps: 'Trampas', meet: 'Encuentro', preso: 'Un prisionero', rest: 'Descanso', secret: 'Sala secreta', sotano: 'Sótano', boss: 'Sala del jefe', subida: 'La Subida', fortuna: 'La Viajera', final: 'La cima de la torre', reto: 'Sala de reto', ambulante: 'Mercader ambulante' };
  const HIDDEN = { secret: 1, sotano: 1 };
  const WORLD_NAME = { babilonia: 'Babilonia', egipto: 'Egipto', angkor: 'Angkor', andes: 'Los Andes', norte: 'Escandinavia', persia: 'Persia', cima: 'La Cima' };
  const OUT = 0.75, DARK = 1.0, IN = 1.05;

  /* =====================================================================
     EL MAPA DEL PISO
     fila 0 campamento · filas 1–5 de dos o tres salas · jefe · la Subida.
     fila 1: combates (premios distintos) · fila 2: un combate y dos de
     [mercader, trampas, encuentro, tesoro] · fila 3: combates (o el
     prisionero, que también es pelea) · fila 4: [santuario, tesoro,
     trampas, encuentro, combate] · fila 5: descanso o un combate duro
     (o el mercader, si no hubo). Siempre hay al menos un mercader.

     LO IMPORTANTE SIEMPRE TOCA (pedido 10-A; solo en las partidas nuevas, con
     semilla de Suerte.BASE en adelante): lo que es «por partida» ya viene
     repartido en `Suerte.destino` (eventos, la Viajera, sótanos, grieta,
     santuarios, encuentros) y lo que tiene que ofrecerse por cualquier camino
     —el prisionero, el mercader, la fuente, la Viajera, el evento, el
     santuario seguro— queda con una puerta desde TODAS las salas de la fila
     de antes (`offer`). Las partidas guardadas de antes no cambian de mapa.
     ===================================================================== */
  const ROLES = ['prisionero', 'apostador', 'sacerdote', 'escriba'];
  function plan(n, world, seed) {
    seed = (seed >>> 0) || (typeof Suerte !== 'undefined' ? Suerte.semilla() : (Math.random() * 4e9) >>> 0);
    const D = typeof Suerte !== 'undefined' && Suerte.nueva(seed) ? Suerte.destino(seed) : null;
    const q = mulberry((seed ^ Math.imul(n, 2654435761)) | 0), pk = a => a[Math.floor(q() * a.length)];
    const sh = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(q() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    const pats = Object.keys(Dones.PAT), nodes = [], rows = [];
    const add = o => { o.id = nodes.length; o.next = []; nodes.push(o); return o; };
    rows.push([add({ kind: 'camp', row: 0, col: 0 })]);
    const roles = sh(ROLES.slice(1)); let shops = 0;
    if (D) { roles.length = 0; for (let i = 2; i >= 0; i--) roles.push(D.roles[(n - 1 + i) % 3]); } // (los encuentros rotan de un piso a otro: en una partida salen los tres)
    const fight = (lvl, reward) => ({ kind: 'fight', lvl, reward });
    const special = (k, row) => {
      if (k === 'shop') shops++;
      if (k === 'meet') return { kind: 'meet', role: roles.length ? roles.pop() : pk(ROLES.slice(1)), lvl: 1 };
      if (k === 'shrine') return { kind: 'shrine', pat: pk(pats) };
      return { kind: k, lvl: row >= 4 ? 2 : 1 };
    };
    const W = [q() < 0.5 ? 2 : 3, 3, q() < 0.5 ? 2 : 3, 3, 2];
    const content = [];
    { const rw = sh(['don', 'oro', 'equipo']); content.push(rw.slice(0, W[0]).map(r => fight(1, r))); }
    { const sp = sh(['shop', 'traps', 'meet', 'treasure']).slice(0, 2); content.push(sh([fight(1, pk(['don', 'oro', 'salud']))].concat(sp.map(k => special(k, 2))))); }
    { const rw = sh(['don', 'equipo', 'salud', 'oro']), r3 = rw.slice(0, W[2]).map(r => fight(2, r));
      if (n === 1 || q() < 0.5) { r3[Math.floor(q() * r3.length)] = { kind: 'meet', role: 'prisionero', lvl: 2 }; } // en el piso 1 siempre: el herrero
      else if (world === 'angkor' || world === 'andes' || world === 'persia' || world === 'norte') { r3[(seed >>> 5) % r3.length] = { kind: 'meet', role: 'prisionero', lvl: 2 }; } // los habitantes con oficio (sin tocar la semilla)
      content.push(r3); }
    { let ks = sh(['shrine', 'treasure', 'traps', 'meet', 'fight']).slice(0, 3);
      if (!shops) { const i = ks.findIndex(k => k !== 'fight'); ks[i] = 'shop'; }
      content.push(ks.map(k => (k === 'fight' ? fight(2, pk(['don', 'equipo'])) : special(k, 4)))); }
    content.push(sh([{ kind: 'rest' }, shops ? fight(3, pk(['equipo', 'don'])) : special('shop', 5)]));
    // la Viajera (la suerte, ocasional): dos pisos por partida —uno del 2 o 3, otro del 4 al 6— toma el lugar de una sala especial
    // de la fila 4 (o de la 2). Sale de la semilla aparte, así el resto del mapa queda igual.
    if (D) repartir(D, n, world, content);
    else {
    const hf = Math.imul((seed ^ 0x2545f491) >>> 0, 2654435761) >>> 0, fa = 2 + (hf % 2), fb = 4 + ((hf >>> 4) % 3);
    if (n === fa || n === fb) { const offer = ['cofre', 'trato', 'rueda'][((hf >>> 8) + n) % 3];
      for (const r of [3, 1]) { const i = content[r].findIndex(o => o.kind !== 'fight' && o.kind !== 'shop' && !(o.kind === 'meet' && o.role === 'prisionero')); if (i >= 0) { content[r][i] = { kind: 'fortuna', offer }; break; } } }
    // los eventos al azar (fase 12): a lo sumo uno por piso desde el 2 (no en la Cima), de la semilla aparte: el resto del mapa no cambia.
    // eclipse, festival y tormenta le tocan a un combate; el mercader ambulante y la sala de reto toman el lugar de una sala especial.
    // En los Andes, la mitad de las veces es la sala de reto (su premio: el pichón de cóndor).
    const he = Math.imul((seed ^ 0x51ed27) >>> 0, 2246822519) >>> 0;
    if (n >= 2 && world !== 'cima' && he % 100 < 60) { let ev = ['eclipse', 'festival', 'tormenta', 'ambulante', 'reto'][((he >>> 7) + n * 3) % 5]; if (world === 'andes' && (he >>> 13) % 2) ev = 'reto';
      if (ev === 'ambulante' || ev === 'reto') { for (const r of [1, 3]) { const i = content[r].findIndex(o => o.kind !== 'fight' && o.kind !== 'shop' && o.kind !== 'fortuna' && !(o.kind === 'meet' && o.role === 'prisionero')); if (i >= 0) { content[r][i] = { kind: ev, lvl: 2 }; break; } } }
      else for (const r of [2, 1, 3]) { const o = content[r].find(o => o.kind === 'fight'); if (o) { o.ev = ev; break; } } }
    }
    content.forEach((list, r) => rows.push(list.map((o, c) => add(Object.assign(o, { row: r + 1, col: c })))));
    const boss = add({ kind: 'boss', row: 6, col: 0 }), sub = add({ kind: world === 'cima' ? 'final' : 'subida', row: 7, col: 0 }); // (vencido el Arquitecto, la cima: el final)
    rows.push([boss], [sub]);
    // caminos: un recorrido en escalera entre dos filas (nunca se cruzan, toda sala tiene entrada y salida,
    // y casi todas tienen dos puertas para escoger)
    for (let r = 0; r < rows.length - 1; r++) {
      const A = rows[r], B = rows[r + 1];
      if (A.length === 1) { A[0].next = B.map(b => b.id); continue; }
      if (B.length === 1) { A.forEach(a => (a.next = [B[0].id])); continue; }
      let i = 0, j = 0; A[0].next.push(B[0].id);
      while (i < A.length - 1 || j < B.length - 1) {
        let adv = i >= A.length - 1 ? 'j' : j >= B.length - 1 ? 'i' : (j + 1) / B.length < (i + 1) / A.length ? 'j' : 'i';
        if (i < A.length - 1 && j < B.length - 1 && q() < 0.3) adv = adv === 'i' ? 'j' : 'i';
        if (adv === 'i') i++; else j++; A[i].next.push(B[j].id);
      }
      // las que quedaron con una sola puerta casi siempre ganan otra (a la sala vecina)
      for (const a of A) if (a.next.length === 1 && q() < 0.8) { const c = nodes[a.next[0]].col, alt = [c - 1, c + 1].filter(x => x >= 0 && x < B.length); if (alt.length) a.next.push(B[alt[Math.floor(q() * alt.length)]].id); }
      A.forEach(a => a.next.sort((x, y) => nodes[x].col - nodes[y].col));
    }
    if (D) puertas(D, n, nodes, rows);
    // salas secretas detrás de una grieta: una siempre, a veces dos
    const hosts = sh(nodes.filter(o => o.row >= 1 && o.row <= 4 && ['fight', 'treasure', 'traps'].includes(o.kind)));
    const nSec = 1 + (q() < 0.4 ? 1 : 0);
    if (D) { // la primera se abre desde cualquier sala de su fila (por el camino que sea se pasa junto a una grieta) y de ella se sale a toda la fila siguiente
      const rw = rows[D.crack[n]], ids = rows[D.crack[n] + 1].map(o => o.id), bajada = D.sot.includes(n), subs = ['oro', 'altar', 'reliquia'];
      const sec = (hs, sub, next) => { const h = hs[0], s = add({ kind: 'secret', sub, pat: pk(pats), row: h.row, col: h.col, host: h.id, hosts: hs.map(o => o.id) }); s.next = next.slice(); for (const o of hs) { o.secret = s.id; o.crack = q(); }
        if (sub === 'bajada') { const a = add({ kind: 'sotano', step: 1, row: h.row, col: h.col, host: s.id }), b = add({ kind: 'sotano', step: 2, row: h.row, col: h.col, host: s.id }); a.next = [b.id]; b.next = next.slice(); s.down = a.id; } };
      sec(rw, bajada ? 'bajada' : pk(subs), ids);
      const h2 = nSec > 1 && hosts.find(h => h.row !== D.crack[n]); if (h2) sec([h2], pk(subs), h2.next);
      return { n, world, seed, idx: 0, seq: nodes, path: [0], bossId: boss.id, subidaId: sub.id, rows: rows.map(r => r.map(o => o.id)) };
    }
    hosts.slice(0, nSec).forEach((h, k) => { const s = add({ kind: 'secret', sub: k === 0 && q() < 0.55 ? 'bajada' : pk(['oro', 'altar', 'reliquia']), pat: pk(pats), row: h.row, col: h.col, host: h.id }); s.next = h.next.slice(); h.secret = s.id; h.crack = q();
      if (s.sub === 'bajada') { const a = add({ kind: 'sotano', step: 1, row: h.row, col: h.col, host: s.id }), b = add({ kind: 'sotano', step: 2, row: h.row, col: h.col, host: s.id }); a.next = [b.id]; b.next = h.next.slice(); s.down = a.id; } });
    return { n, world, seed, idx: 0, seq: nodes, path: [0], bossId: boss.id, subidaId: sub.id, rows: rows.map(r => r.map(o => o.id)) };
  }
  // quién está preso en este piso: los habitantes con oficio (el herrero, la tejedora…) van con nombre y son importantes
  const EV_LAB = { eclipse: '¡ECLIPSE!', festival: '¡FESTIVAL!', tormenta: '¡TORMENTA!' };
  function preso(F) { const hk = typeof Habitantes !== 'undefined' ? Habitantes.captive(F) : null; if (hk) return { name: look(Habitantes.KIND[hk].world, hk).name, oficio: hk, corto: Habitantes.KIND[hk].corto };
    if (F.n === 1 && !G.herrero && !(G.rescued || []).some(x => x.herrero)) return { name: 'Un herrero de manos fuertes', oficio: 'herrero', corto: '¿UN HERRERO?' }; return { name: look(F.world, 'prisionero').name, oficio: null }; }
  const doorKind = o => (o.kind === 'meet' && o.role === 'prisionero' ? 'preso' : o.kind);
  // lo «por partida» en su piso: la Viajera, el santuario seguro y el evento (toman el lugar de una sala especial o marcan los combates de una fila)
  const isPres = o => o.kind === 'meet' && o.role === 'prisionero';
  function repartir(D, n, world, content) {
    const put = (o, rs, fights) => { for (const pass of fights ? [0, 1] : [0]) for (const r of rs) { const L = content[r], i = L.findIndex(x => (pass ? x.kind === 'fight' : ['traps', 'treasure', 'meet', 'shrine'].includes(x.kind)) && !isPres(x) && !x.seguro);
        if (i >= 0) { L[i] = Object.assign({ seguro: 1 }, o); if (L.length === 3) { const t = L[1]; L[1] = L[i]; L[i] = t; } return true; } } return false; }; // (en una fila de tres va en el medio: los caminos no se cruzan)
    if (D.via[n]) put({ kind: 'fortuna', offer: D.via[n] }, [3, 1]);
    if (D.shrine.includes(n)) { const s = content[3].find(o => o.kind === 'shrine'); if (s) s.seguro = 1; else put({ kind: 'shrine', pat: Object.keys(Dones.PAT)[(D.crack[n] * 3 + n * 5 + D.sot[0]) % Object.keys(Dones.PAT).length] }, [3, 1], true); }
    if (D.meet[n]) { const m = content[1].concat(content[3]).find(o => o.kind === 'meet'); if (m) { m.role = D.meet[n]; m.seguro = 1; } else put({ kind: 'meet', role: D.meet[n], lvl: 1 }, [3, 1], true); }
    const ev = D.ev[n];
    if (ev === 'ambulante' || ev === 'reto') put({ kind: ev, lvl: 2 }, [1, 3], true);
    else if (ev) for (const o of content[D.evRow[n] - 1]) if (o.kind === 'fight') o.ev = ev; // (el cielo es el mismo para toda la fila: se ve por cualquier puerta de combate)
    const r3 = content[2], i = r3.findIndex(isPres); if (i >= 0 && r3.length === 3 && i !== 1) { const t = r3[1]; r3[1] = r3[i]; r3[i] = t; }
  }
  // las puertas que hacen falta para que lo importante se ofrezca por cualquier camino
  function puertas(D, n, nodes, rows) {
    const missing = X => rows[X.row - 1].filter(a => !a.next.includes(X.id));
    const offer = X => { for (const a of missing(X)) { a.next.push(X.id); a.next.sort((x, y) => nodes[x].col - nodes[y].col); } };
    for (const o of nodes) if (o.row >= 1 && o.row <= 5 && (isPres(o) || o.seguro || o.kind === 'rest')) offer(o);
    { const L = nodes.filter(o => o.kind === 'shop').sort((a, b) => missing(a).length - missing(b).length); if (L.length) offer(L[0]); } // el mercader al que le falten menos puertas
    const er = D.ev[n] && D.evRow[n]; if (er > 1) for (const a of rows[er - 1]) if (!a.next.some(id => nodes[id].ev)) { const X = rows[er].filter(o => o.ev).sort((x, y) => Math.abs(x.col - a.col) - Math.abs(y.col - a.col))[0]; if (X) { a.next.push(X.id); a.next.sort((x, y) => nodes[x].col - nodes[y].col); } }
  }
  // partidas guardadas antes del mapa (salas 0…5 en fila): a cuál sala del mapa corresponde
  function legacy(F, idx) { if (!(idx > 0)) return 0; if (idx >= 5) return F.subidaId; if (idx === 4) return F.bossId; return F.rows[idx][0]; }
  function lugar(p) {
    const F = Game.floorPlan(p.piso || 1, p.semilla || 1), idx = p.semilla ? p.idx || 0 : legacy(F, p.idx || 0), sp = F.seq[idx] || F.seq[0];
    return 'Piso ' + (p.piso || 1) + ' · ' + (LUGAR[sp.kind] || 'Sala');
  }

  /* =====================================================================
     LOS HABITANTES
     ===================================================================== */
  const HINT = {
    babilonia: ['El Lamassu embiste en línea recta. Apártense de su camino, no se queden quietos.', 'Cuando abre las alas llueven plumas de bronce: rueden por debajo.', 'El sello del Lamassu marca el suelo un instante antes de caer.'],
    egipto: ['La Esfinge pide símbolos. Búsquenlos en las losas del suelo y písenlos juntos.', 'Si uno pisa mal, la Esfinge juzga a los dos. Mírense antes de pisar.', 'La arena hunde al que se queda quieto. Si se hunden, ¡rueden!'],
    angkor: ['La Naga tiene siete cabezas. Cuando una muerde y queda tendida en el suelo, ¡córtenla!', 'Cuando la Naga golpea con la cola, una ola cruza el suelo: rueden a través.', 'En la selva las raíces atrapan al que se queda quieto. Rodar suelta.'],
  };
  const LINES = {
    shopBuy: ['¡Buena compra!', 'Que les sirva allá arriba.', 'Vuelvan cuando quieran. Si siguen vivos.', 'Trato hecho.'],
    shopPoor: ['Sin oro no hay trato.', 'Eso cuesta más de lo que traen.', 'Mmm… vuelvan con más oro.'],
    shopEmpty: ['Me dejaron sin nada. ¡Gracias!'],
    pre: ['¡Ayúdenme! ¡Los guardias tienen la llave!', '¡Cuidado, ahí vienen!'],
    free: ['¡Libre al fin! Tomen esto. Nos vemos en el campamento.'],
    gGreet: ['¿Una partida? Dos dados: si suman ocho o más, les doblo la apuesta.', 'La suerte también sube la torre. ¿Apostamos?'],
    gWin: ['¡Bah! Ganaron. Otra vez será.', '¡Los dioses los quieren hoy!'],
    gLose: ['La casa gana. Siempre gana.', 'Ja. ¿Otra?'], gDone: ['Ya no juego más con ustedes.'],
    pGreet: ['Acérquense. Los Patronos miran a los que suben juntos.', 'Les puedo dar una bendición, una sola.'], pDone: ['Ya están bendecidos. Sigan subiendo.'],
    sGreet: ['Si me traen cuatro partes de jefe, les forjo una pieza.'], sTrade: ['Listo. Úsenla bien.'], sPoor: ['Me faltan partes de jefe: cuatro.'],
    rescued: ['¡Ustedes me salvaron! Tomen, para el camino.', 'Me quedé a cuidar el fuego. Llévense esto.'],
  };
  const pick2 = a => a[Math.floor(Math.random() * a.length)];
  function look(world, role) { const P = Util.PEOPLE[world] || Util.PEOPLE.babilonia; return P[role] || P.escriba; }

  /* =====================================================================
     AMUEBLAR UNA SALA (lo hacen los dos aparatos igual: sale de la semilla)
     ===================================================================== */
  let RS = { u: [], say: null }, pending = null;
  const flipCache = new Map(), flip = c => { let f = flipCache.get(c); if (!f) { f = Pix.flip(c); flipCache.set(c, f); } return f; };
  const slot = o => { o.slot = RS.u.length; RS.u.push(0); return o; };
  const price = (base, F) => Math.round(base * (1 + 0.3 * (F.n - 1)) / 5) * 5;
  function furnish(R, sp, F) {
    if (sp.kind !== 'camp') mapT = 0;
    if (typeof Suerte !== 'undefined') Suerte.entra(F, sp); // (al pasar de piso se anota lo que salió y lo que no)
    guardaSala(); RS = { u: [], say: null, id: sp.id, n: F.n }; fort = null; R.inter = []; R.npcs = []; R.solids = []; R.traps = null; R.crack = null; R.node = sp;
    const q = mulberry((F.seed + sp.id * 7919) | 0);
    if (sp.kind === 'shop') shop(R, sp, F, q);
    else if (sp.kind === 'shrine') shrine(R, sp, F, q);
    else if (sp.kind === 'rest') rest(R, sp, F, q);
    else if (sp.kind === 'treasure') treasure(R, sp, F, q);
    else if (sp.kind === 'traps') traps(R, sp, F, q);
    else if (sp.kind === 'meet') meet(R, sp, F, q);
    else if (sp.kind === 'fortuna') fortuna(R, sp, F, q);
    else if (sp.kind === 'secret') secret(R, sp, F, q);
    else if (sp.kind === 'sotano' && typeof Sotano !== 'undefined') Sotano.furnish(R, sp, F, q);
    else if (sp.kind === 'camp') camp(R, sp, F, q);
    else if ((sp.kind === 'reto' || sp.kind === 'ambulante') && typeof Viva !== 'undefined') Viva.furnishEv(R, sp, F, q, { npc, inter, solid, rug, say, slot, price });
    if (sp.secret != null) crack(R, sp, F, q);
    if (typeof Reglas !== 'undefined') Reglas.furnish(R, sp, F, q);
    if (typeof Mascotas !== 'undefined') Mascotas.furnish(R, sp, F); // (una mascota escondida, si es su sala)
    if (pending && pending.idx === sp.id && Array.isArray(pending.u)) applyState({ u: pending.u }); else if (Llamas.usado(sp.id)) applyState({ u: Llamas.usado(sp.id).slice() }); pending = null; // (lo que ya usaron en este piso sigue usado)
    if (R.prisoner && RS.u[R.prisoner.jaula]) { R.prisoner.fuera = true; R.prisoner.lines = null; R.prisoner = null; } // (ya lo habían liberado)
  }
  // al salir de una sala (o al caer los dos): lo usado queda anotado para cuando vuelvan a pasar por ella
  function guardaSala() { if (RS && RS.id != null) Llamas.recuerda(RS.id, RS.n, RS.u.map(v => (fort && v === 2 ? 0 : v))); }
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; };
  // alfombra pintada en el suelo (bordes, flecos, motivos de cada mundo)
  function rug(R, cx, cy, w, h, world) {
    const g = R.bg.getContext('2d'), c = world === 'egipto' ? ['#2aa8b8', '#e8dcc0', '#b8482e'] : world === 'angkor' ? ['#d2473a', '#e8b84a', '#4f7a2e'] : world === 'andes' ? ['#b8302a', '#e0a030', '#22263a'] : world === 'norte' ? ['#3a4a6a', '#c8d8ea', '#c83a2a'] : world === 'persia' ? ['#2a40b8', '#e8a020', '#1aa0b0'] : world === 'cima' ? ['#2a2060', '#e8c060', '#7a4ab8'] : ['#b8343a', '#2c55b0', '#e8b84a'];
    g.save(); g.fillStyle = 'rgba(20,10,10,0.35)'; g.fillRect(cx - w / 2 + 2, cy - h / 2 + 3, w, h);
    g.fillStyle = c[0]; g.fillRect(cx - w / 2, cy - h / 2, w, h); g.fillStyle = c[1]; g.fillRect(cx - w / 2 + 3, cy - h / 2 + 2, w - 6, 1); g.fillRect(cx - w / 2 + 3, cy + h / 2 - 3, w - 6, 1);
    g.fillStyle = c[2]; g.fillRect(cx - w / 2 + 6, cy - h / 2 + 5, w - 12, h - 10); g.fillStyle = c[0]; g.fillRect(cx - w / 2 + 8, cy - h / 2 + 7, w - 16, h - 14);
    for (let x = cx - w / 2 + 14; x < cx + w / 2 - 12; x += 14) { g.fillStyle = c[1]; g.fillRect(x, cy - 2, 4, 4); g.fillStyle = c[2]; g.fillRect(x + 1, cy - 1, 2, 2); }
    for (let x = cx - w / 2; x < cx + w / 2; x += 3) { g.fillStyle = c[1]; g.fillRect(x, cy - h / 2 - 2, 1, 2); g.fillRect(x, cy + h / 2, 1, 2); }
    g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(cx - w / 2, cy - h / 2, w, 2); g.restore();
  }
  // un habitante: sprite de dos cuadros que respira y mira al héroe más cercano
  function npc(R, world, role, x, y, extra) {
    const L = look(world, role), o = Object.assign({ role, name: L.name, look: L.look, lines: L.lines || null, x, y, face: 1, last: -99 }, extra || {});
    o.i = R.npcs.length; R.npcs.push(o);
    R.props.push({ x, y, shadow: 9, draw: img => { if (o.fuera) return; const fr = Util.person(o.look, Math.floor((G.rt || 0) / 0.6 + o.i) % 2), hs = G.heroes.filter(h => !h.down);
      if (hs.length) { const h = hs.reduce((a, b) => (dist(a, o) < dist(b, o) ? a : b)); if (Math.abs(h.x - o.x) > 6) o.face = Math.sign(h.x - o.x); }
      img(o.face > 0 ? fr : flip(fr), o.x, o.y, 24, 64, o.alpha); } });
    return o;
  }
  function say(o, s) { if (!o) return; RS.say = [o.i, s, +(G.rt || 0).toFixed(2)]; o.last = G.rt || 0; }
  function inter(R, o) { R.inter.push(o); return o; }
  const solid = (R, x0, y0, x1, y1) => R.solids.push({ x0, y0, x1, y1 });

  /* ---------- el mercader ---------- */
  const ITEM = { elixir: 'ELIXIR', equipo: 'PIEZA DE EQUIPO', don: 'BENDICIÓN', llave: 'LLAVE', incienso: 'INCIENSO' };
  const ITEM_DESC = { elixir: 'Cura a los dos', equipo: 'Para quien la compra', don: 'Un don a elegir', llave: 'Abre cofres cerrados', incienso: 'Llena el Lazo' };
  const BASE = { elixir: 35, equipo: 75, don: 90, llave: 30, incienso: 25 };
  function shop(R, sp, F, q) {
    const sx = 176, sy = 236;
    R.props.push({ x: sx, y: sy - 24, img: Util.stall(F.world, 'back'), ox: 68, oy: 92, shadow: 0 }, { x: sx, y: sy, img: Util.stall(F.world), ox: 68, oy: 116, shadow: 50 }); solid(R, sx - 56, sy - 30, sx + 56, sy + 2);
    const m = npc(R, F.world, 'mercader', sx, sy - 14, { greet: true });
    rug(R, 410, 282, 210, 44, F.world);
    const stock = ['elixir', q() < 0.6 ? 'equipo' : 'don', q() < 0.5 ? 'don' : 'equipo', q() < 0.55 ? 'llave' : 'incienso'];
    if (stock[1] === stock[2]) stock[2] = stock[1] === 'don' ? 'equipo' : 'don';
    const sale = Math.floor(q() * 4);
    stock.forEach((k, i) => { const x = 334 + i * 52, y = 284 + (i % 2 ? 8 : -6), o = slot({ k, x, y, cost: price(BASE[k], F) * (i === sale ? 0.6 : 1), sale: i === sale, by: m });
      o.cost = Math.round(o.cost / 5) * 5;
      R.props.push({ x, y, shadow: 9, draw: img => { img(Util.pedestal(), x, y, 12, 31); if (!RS.u[o.slot]) img(Util.item(k), x, y - 36 + Math.sin((G.rt || 0) * 2.4 + i) * 1.6, 8, 8); } });
      solid(R, x - 9, y - 6, x + 9, y + 1);
      R.items = R.items || []; R.items.push(o);
      inter(R, { x, y: y + 6, r: 26, o, label: () => (RS.u[o.slot] ? null : `COMPRAR ${ITEM[k]} · ${o.cost} ORO`), sub: () => ITEM_DESC[k], use: h => buy(o, h) }); });
    // luz cálida de tienda: más oscuro alrededor, faroles
    R.ambient = R.ambient.map(v => Math.round(v * 0.74)); R.grade = Object.assign({}, R.grade, { tint: [255, 170, 100], amt: 0.09 });
    R.lights.push({ x: sx + 42, y: sy - 68, r: 150, c: [255, 170, 90], a: 0.9, flick: true }, { x: 410, y: 250, r: 220, c: [255, 210, 150], a: 0.55 }, { x: sx, y: sy - 40, r: 120, c: [255, 190, 120], a: 0.5 });
  }
  function buy(o, h) {
    const m = o.by; if (RS.u[o.slot]) return;
    if (G.gold < o.cost) { say(m, pick2(LINES.shopPoor)); FX.text(o.x, o.y - 40, 'FALTA ORO', '#ff9a8a'); return; }
    G.gold -= o.cost; RS.u[o.slot] = 1; Game.play(h, 'a1'); Game.giftFrom(m.x, m.y - 34);
    FX.burst(o.x, o.y - 24, 20, 16, ['#ffd767', '#ffffff'], 70, { add: true, g: 30 }); FX.add({ k: 'ring', x: o.x, y: o.y, r0: 3, r1: 26, w: 2, col: 'rgba(255,220,150,A)', life: 0.35 });
    if (o.k === 'elixir') { for (const x of G.heroes) { x.down = false; x.hp = Math.min(1, x.hp + 0.5); FX.play('gift', { x: Math.round(x.x), y: Math.round(x.y), x0: Math.round(m.x), y0: Math.round(m.y - 34), k: 'heal' }); } FX.text(h.x, h.y - 76, '+50 VIDA A LOS DOS', '#ff9a9a', true); }
    else if (o.k === 'equipo') Game.grant('equipo', h.id, 'mercader');
    else if (o.k === 'don') Dones.offerFor(h.id);
    else if (o.k === 'llave') { G.keys = (G.keys || 0) + 1; FX.text(h.x, h.y - 76, '+1 LLAVE', '#ffd24a', true); FX.play('gift', { x: Math.round(h.x), y: Math.round(h.y), x0: Math.round(m.x), y0: Math.round(m.y - 34), k: 'key' }); }
    else if (o.k === 'incienso') { Game.addLazo(50); FX.text(h.x, h.y - 76, '+LAZO', '#ffe9a8', true); for (const x of G.heroes) FX.play('gift', { x: Math.round(x.x), y: Math.round(x.y), x0: Math.round(m.x), y0: Math.round(m.y - 34), k: 'lazo' }); }
    say(m, R().items.every(i => RS.u[i.slot]) ? LINES.shopEmpty[0] : pick2(LINES.shopBuy));
  }
  const R = () => G.room;

  /* ---------- el santuario de un Patrono ---------- */
  function shrine(R, sp, F, q) {
    const P = Dones.PAT[sp.pat] || Dones.PAT.sol, col = P.col, cx = RW / 2, ay = 236, rgb = Col.hex(col);
    const g = R.bg.getContext('2d'); g.save(); g.strokeStyle = col; g.globalAlpha = 0.55; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, ay + 6, 92, 30, 0, 0, TAU); g.stroke(); g.globalAlpha = 0.25; g.beginPath(); g.ellipse(cx, ay + 6, 80, 25, 0, 0, TAU); g.stroke();
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; g.globalAlpha = 0.6; g.fillStyle = col; g.fillRect(Math.round(cx + Math.cos(a) * 92) - 1, Math.round(ay + 6 + Math.sin(a) * 30) - 1, 3, 3); } g.restore();
    R.props.push({ x: cx, y: ay, img: Util.altar(col), ox: 30, oy: 62, shadow: 26 }); solid(R, cx - 26, ay - 16, cx + 26, ay + 2);
    R.props.push({ x: cx, y: ay + 1, shadow: 0, draw: img => img(Dones.sigil(sp.pat), cx, ay - 86 + Math.sin((G.rt || 0) * 2) * 2.5, 9, 9) }); R.sigilY = ay - 86;
    const pr = npc(R, F.world, 'sacerdote', cx + 92, ay - 4, { greet: true, lines: [`${P.name} escucha a los que suben juntos.`, `Una ofrenda, y ${P.name} les dará su fuerza.`, 'Oro o sangre: los Patronos aceptan las dos.'] });
    const o = slot({ k: 'shrine', pat: sp.pat });
    const cost = price(60, F);
    for (const [bx, type] of [[cx - 52, 'oro'], [cx + 52, 'sangre']]) {
      R.props.push({ x: bx, y: ay + 30, img: Util.bowl(type), ox: 15, oy: 28, shadow: 8, fire: type === 'oro' ? null : null }); solid(R, bx - 6, ay + 22, bx + 6, ay + 31);
      inter(R, { x: bx, y: ay + 38, r: 28, o, label: h => (RS.u[o.slot] & (1 << h.id) ? null : type === 'oro' ? `OFRENDA DE ORO · ${cost}` : 'OFRENDA DE SANGRE · UN TERCIO DE VIDA'),
        sub: () => `Un don ${P.de}`, use: h => offering(o, h, type, cost, pr) }); }
    R.ambient = R.ambient.map((v, i) => Math.round(v * 0.62 + rgb[i] * 0.1)); R.grade = Object.assign({}, R.grade, { tint: rgb, amt: 0.08 });
    R.lights.push({ x: cx, y: ay - 40, r: 260, c: rgb, a: 0.85 }, { x: cx, y: ay + 6, r: 140, c: [255, 240, 220], a: 0.35 });
    R.shrineCol = col;
  }
  function offering(o, h, type, cost, pr) {
    if (RS.u[o.slot] & (1 << h.id)) return;
    if (type === 'oro') { if (G.gold < cost) { say(pr, 'Los Patronos no fían.'); FX.text(h.x, h.y - 70, 'FALTA ORO', '#ff9a8a'); return; } G.gold -= cost; }
    else { if (h.hp <= 0.36) { say(pr, 'No te queda sangre para dar. Cúrate primero.'); FX.text(h.x, h.y - 70, 'MUY POCA VIDA', '#ff9a8a'); return; } h.hp -= 0.34; G.hurtFlash[h.id] = 0.3; FX.burst(h.x, h.y, 24, 16, ['#c0283a', '#ff6a6a'], 60, { g: 160 }); }
    RS.u[o.slot] |= 1 << h.id; Game.play(h, 'a1');
    const col = Dones.PAT[o.pat].col; FX.add({ k: 'ring', x: RW / 2, y: 242, r0: 6, r1: 110, w: 4, col: Col.str(Col.hex(col)).replace('rgb', 'rgba').replace(')', ',A)'), life: 0.6 });
    FX.burst(RW / 2, 230, 40, 30, [col, '#ffffff'], 120, { add: true, g: 20 }); G.shake = 4;
    say(pr, type === 'oro' ? 'La ofrenda fue aceptada.' : 'La sangre de los que suben vale más que el oro.');
    Game.giftFrom(RW / 2, 200); Dones.offerFor(h.id, o.pat);
  }

  /* ---------- el descanso: una fuente ---------- */
  function rest(R, sp, F, q) {
    const cx = RW / 2, fy = 252;
    R.props.push({ x: cx, y: fy, img: Util.fountain(F.world), ox: 32, oy: 46, shadow: 30 }); solid(R, cx - 30, fy - 16, cx + 30, fy + 2);
    const o = slot({ k: 'fount' });
    inter(R, { x: cx, y: fy + 8, r: 40, o, label: () => (RS.u[o.slot] ? null : 'BEBER DE LA FUENTE'), sub: () => (Llamas.faltan() ? 'Cura a los dos del todo · o enciendan una llama' : 'Cura a los dos del todo'), use: h => {
      if (RS.u[o.slot]) return; RS.u[o.slot] = 1; Game.play(h, 'a1');
      for (const x of G.heroes) { x.down = false; x.hp = 1; FX.play('gift', { x: Math.round(x.x), y: Math.round(x.y), x0: Math.round(cx), y0: Math.round(fy - 30), k: 'heal' }); }
      Game.addLazo(20); FX.text(cx, fy - 60, 'VIDA LLENA', '#9fe8ff', true); FX.add({ k: 'ring', x: cx, y: fy, r0: 6, r1: 70, w: 3, col: 'rgba(160,230,255,A)', life: 0.5 }); } });
    Llamas.descanso(R, { inter, solid }, o, () => RS); // (beber o encender una llama)
    const e = npc(R, F.world, 'escriba', cx - 120, fy - 10, { greet: true, lines: HINT[F.world] || HINT.babilonia });
    inter(R, { x: e.x, y: e.y + 8, r: 30, o: e, label: () => 'HABLAR', sub: () => e.name, use: () => say(e, (HINT[F.world] || HINT.babilonia)[(e.k = ((e.k || 0) + 1) % 3)]) });
    R.ambient = R.ambient.map(v => Math.round(v * 0.8)); R.grade = Object.assign({}, R.grade, { tint: [150, 210, 255], amt: 0.06 });
    R.lights.push({ x: cx, y: fy - 20, r: 200, c: [140, 210, 255], a: 0.7 });
  }

  /* ---------- tesoro: cofres (uno con cerradura; alguno puede ser trampa) ---------- */
  function treasure(R, sp, F, q) {
    const pos = [[226, 236], [RW / 2, 216], [446, 236]], trap = q() < 0.35 ? (q() < 0.5 ? 0 : 2) : -1;
    const g = R.bg.getContext('2d');
    for (let i = 0; i < 70; i++) { const [px, py] = pos[i % 3], x = Math.round(px + (q() - 0.5) * 70), y = Math.round(py + 8 + (q() - 0.3) * 22); g.fillStyle = q() < 0.5 ? '#c88a20' : '#ffd24a'; g.fillRect(x, y, 3, 2); g.fillStyle = '#fff2b0'; if (q() < 0.3) g.fillRect(x, y, 1, 1); }
    pos.forEach(([x, y], i) => { const locked = i === 1, o = slot({ k: 'chest', x, y, locked, trap: i === trap });
      R.props.push({ x, y, shadow: 14, draw: img => img(Util.chest(locked && !RS.u[o.slot], !!RS.u[o.slot]), x, y, 24, 38) }); solid(R, x - 18, y - 10, x + 18, y + 1);
      inter(R, { x, y: y + 8, r: 28, o, label: () => (RS.u[o.slot] ? null : locked ? ((G.keys || 0) > 0 ? 'ABRIR CON LLAVE' : 'CERRADO · NECESITA UNA LLAVE') : 'ABRIR EL COFRE'), sub: () => (locked ? 'Llaves: ' + (G.keys || 0) : ''), use: h => openChest(o, h, sp) }); });
    for (const [x, y, k] of [[170, 250, 0], [300, 238, 1], [378, 240, 2], [500, 252, 3], [250, 266, 4], [430, 268, 5]]) R.props.push({ x, y, img: Util.heap(k), ox: 20, oy: 18, shadow: 14 });
    for (const [x, y] of [[132, 214], [150, 228], [RW - 132, 214], [RW - 148, 230]]) { R.props.push({ x, y, img: Util.urn(F.world), ox: 11, oy: 31, shadow: 7 }); solid(R, x - 7, y - 4, x + 7, y + 1); }
    R.ambient = R.ambient.map(v => Math.round(v * 0.72)); R.grade = Object.assign({}, R.grade, { tint: [255, 200, 110], amt: 0.08 });
    R.lights.push({ x: RW / 2, y: 220, r: 260, c: [255, 210, 120], a: 0.8 }, { x: 226, y: 236, r: 110, c: [255, 220, 140], a: 0.5 }, { x: 446, y: 236, r: 110, c: [255, 220, 140], a: 0.5 });
    R.glints = pos.concat([[170, 250], [500, 252], [300, 238], [378, 240]]);
  }
  function coins(x, y, n, parts) {
    for (let i = 0; i < n; i++) G.loot.push({ x: x + rr(-8, 8), y: y + rr(-4, 6), t: rr(0, 0.4), kind: 'gold', vz: rr(80, 150), z: 8 });
    for (let i = 0; i < (parts || 0); i++) G.loot.push({ x: x + rr(-6, 6), y: y + rr(0, 6), t: 0, kind: 'part', vz: 140, z: 8 });
  }
  function openChest(o, h, sp) {
    if (RS.u[o.slot]) return;
    if (o.locked) { if (!(G.keys > 0)) { FX.text(o.x, o.y - 40, 'NECESITAS UNA LLAVE', '#ff9a8a'); return; } G.keys--; }
    RS.u[o.slot] = 1; Game.play(h, 'a1'); G.shake = 3;
    FX.play('chest', { x: o.x, y: o.y });
    if (o.trap) { // ¡era una trampa!
      G.banner = { s: '¡ERA UNA TRAMPA!', t: 0, life: 2 }; FX.burst(o.x, o.y - 10, 10, 30, ['#6a4a8a', '#2a1a3a', '#b08ae0'], 120, { g: 80 });
      G.cleared = false; for (const d of G.room.doors) d.open = false; G.roomWaves = Game.wavesFor(Math.max(1, sp.lvl || 1)).slice(0, 2); G.wave = 0; Game.nextWave(0.6); coins(o.x, o.y, 6); return; }
    if (o.locked) { coins(o.x, o.y, 10, 1); Game.giftFrom(o.x, o.y - 12); Game.grant('equipo', h.id, 'llave'); }
    else coins(o.x, o.y, 9 + Math.floor(Math.random() * 6), Math.random() < 0.6 ? 1 : 0);
  }

  /* ---------- trampas: losas con púas y dardos desde los muros ---------- */
  const TP = { x0: 76, dx: 40, nx: 14, y0: 172, dy: 32, ny: 6, T: 2.6, warn: 1.45, up: 1.9 };
  const plateState = (c, r, t) => { const ph = ((t + (r % 3) * TP.T / 3 + (c % 2) * 0.14) % TP.T + TP.T) % TP.T; return ph < TP.warn ? 0 : ph < TP.up ? 1 : 2; };
  const DART = { period: 3.4, speed: 230 };
  function traps(R, sp, F, q) {
    const g = R.bg.getContext('2d');
    for (let r = 0; r < TP.ny; r++) for (let c = 0; c < TP.nx; c++) { const x = TP.x0 + c * TP.dx, y = TP.y0 + r * TP.dy;
      g.fillStyle = 'rgba(10,8,14,0.55)'; g.fillRect(x - 15, y - 8, 30, 12); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x - 15, y - 8, 30, 1);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { g.fillStyle = '#0a0810'; g.fillRect(x - 11 + i * 7 + j * 3, y - 5 + j * 4, 3, 2); } }
    // los lanzadores en los muros de los lados (bocas de bronce)
    const rows = [204, 268, 332], launch = [];
    rows.forEach((y, i) => { for (const side of [0, 1]) { const x = side ? RW - 22 : 22; launch.push({ x, y, dir: side ? -1 : 1, off: i * 1.1 + side * 1.7 });
      g.fillStyle = '#3a2410'; g.fillRect(side ? x - 7 : x, y - 14, 7, 10); g.fillStyle = '#c88a3a'; g.fillRect(side ? x - 7 : x, y - 14, 7, 2); g.fillStyle = '#05040a'; g.fillRect(side ? x - 6 : x + 2, y - 10, 4, 3); } });
    R.traps = { launch };
    const cx = q() < 0.5 ? 76 : RW - 76, cy = WALL + 40, o = slot({ k: 'chest', x: cx, y: cy, locked: false });
    R.props.push({ x: cx, y: cy, shadow: 14, draw: img => img(Util.chest(false, !!RS.u[o.slot]), cx, cy, 24, 38) }); solid(R, cx - 18, cy - 10, cx + 18, cy + 1);
    inter(R, { x: cx, y: cy + 8, r: 28, o, label: () => (RS.u[o.slot] ? null : 'ABRIR EL COFRE'), sub: () => '', use: h => { if (RS.u[o.slot]) return; RS.u[o.slot] = 1; Game.play(h, 'a1'); coins(cx, cy, 12, 1); if (Math.random() < 0.3) { G.keys = (G.keys || 0) + 1; FX.text(cx, cy - 50, '+1 LLAVE', '#ffd24a', true); } FX.burst(cx, cy - 14, 10, 20, ['#ffd767', '#ffffff'], 100, { add: true, g: 60 }); } });
    R.ambient = R.ambient.map((v, i) => Math.round(v * (i ? 0.66 : 0.76))); R.grade = Object.assign({}, R.grade, { tint: [255, 120, 90], amt: 0.07 });
    R.lights.push({ x: RW / 2, y: 260, r: 300, c: [255, 150, 110], a: 0.35 });
  }
  function dartsAt(t) { // dardos en vuelo ahora (salen de la misma cuenta en los dos aparatos)
    const out = []; if (!R().traps) return out; const span = RW - 44, fly = span / DART.speed;
    for (const L of R().traps.launch) { const k = Math.floor((t - L.off) / DART.period); if (k < 0) continue; const age = t - L.off - k * DART.period; if (age < fly) out.push({ L, x: L.x + L.dir * age * DART.speed, y: L.y, age, id: L.off * 100 + k }); }
    return out;
  }
  // ¿se va a disparar algo donde está (x, y) dentro de dt segundos? (el monito del templo avisa) → { x, y, k } o null
  function trapAhead(x, y, dt) { const Rm = R(); if (!Rm || !Rm.traps) return null; const t = G.rt || 0;
    const c = Math.round((x - TP.x0) / TP.dx), r = Math.round((y - TP.y0) / TP.dy);
    if (c >= 0 && c < TP.nx && r >= 0 && r < TP.ny && plateState(c, r, t) < 2 && plateState(c, r, t + dt) === 2) return { x: TP.x0 + c * TP.dx, y: TP.y0 + r * TP.dy, k: 'losa' };
    for (const d of dartsAt(t + dt)) if (Math.abs(d.y - y) < 12 && Math.abs(d.x - x) < 70 && Math.sign(x - d.x) === d.L.dir) return { x: d.L.x, y: d.y, k: 'dardo' };
    return null; }
  function trapsStep() {
    const T = R().traps; if (!T) return; const t = G.rt;
    for (const h of G.heroes) { if (h.down || h.z > 4 || h.inv > 0) continue;
      const c = Math.round((h.x - TP.x0) / TP.dx), r = Math.round((h.y - TP.y0) / TP.dy);
      if (c >= 0 && c < TP.nx && r >= 0 && r < TP.ny && Math.abs(h.x - (TP.x0 + c * TP.dx)) < 16 && Math.abs(h.y - (TP.y0 + r * TP.dy)) < 9 && plateState(c, r, t) === 2) { if (Game.hurtHero(h, 0.12, { x: h.x, y: h.y + 4 })) FX.burst(h.x, h.y, 6, 8, ['#e8e8f0', '#ff8a8a'], 70, { g: 200 }); continue; }
      for (const d of dartsAt(t)) if (Math.abs(h.x - d.x) < 9 && Math.abs(h.y - d.y) < 7 && !(T.hit && T.hit[d.id + '_' + h.id])) { (T.hit = T.hit || {})[d.id + '_' + h.id] = 1; if (Game.hurtHero(h, 0.1, { x: d.x - d.L.dir * 10, y: d.y })) FX.burst(h.x, h.y - 14, 16, 6, ['#ffffff', '#c8a878'], 60, { g: 120 }); } }
  }

  /* ---------- encuentros: prisionero, apostador, sacerdote, escriba ---------- */
  function meet(R, sp, F, q) {
    const cx = RW / 2, role = sp.role || 'escriba';
    if (role === 'prisionero') {
      const hk = typeof Habitantes !== 'undefined' ? Habitantes.captive(F) : null, HL = hk ? Habitantes.LINES[hk] : null; // (la tejedora o la maestra)
      const p = hk ? npc(R, Habitantes.KIND[hk].world, hk, cx, 212, { lines: HL.pre, look: Object.assign({}, look(Habitantes.KIND[hk].world, hk).look, { hold: 'cadenas' }) }) : npc(R, F.world, 'prisionero', cx, 212, { lines: LINES.pre });
      const o = slot({ k: 'cage' }); p.jaula = o.slot;
      R.props.push({ x: cx, y: 214, shadow: 18, draw: img => img(Util.cage(!!RS.u[o.slot]), cx, 214, 20, 58) }); solid(R, cx - 18, 200, cx + 18, 215);
      inter(R, { x: cx, y: 224, r: 34, o, label: () => (RS.u[o.slot] ? null : 'LIBERAR AL PRISIONERO'), sub: () => p.name, use: h => {
        if (RS.u[o.slot]) return; RS.u[o.slot] = 1; Game.play(h, 'a2'); G.shake = 5; FX.burst(cx, 190, 20, 24, ['#c8a060', '#ffe0a0'], 120, { g: 200 });
        say(p, HL ? HL.free : LINES.free[0]); coins(cx, 226, 10); G.keys = (G.keys || 0) + 1; FX.text(cx, 160, '+1 LLAVE', '#ffd24a', true); FX.play('gift', { x: Math.round(h.x), y: Math.round(h.y), x0: cx, y0: 178, k: 'key' });
        if (hk) { p.look = Object.assign({}, p.look, { hold: { tejedora: 'huso', maestra: 'shamshir', cuidadora: 'cayado', monje: 'cesta' }[hk] }); Habitantes.rescue(hk, p); return; }
        const herrero = !(G.rescued || []).some(x => x.herrero) && !G.herrero;
        if (herrero) { G.herrero = true; FX.text(cx, 140, '¡ES EL HERRERO! · ABRE LA FORJA EN EL CAMPAMENTO', '#ffd890', true); }
        G.rescued = (G.rescued || []).concat([{ w: F.world, r: 'prisionero', herrero: herrero || undefined }]).slice(-3); } });
      R.prisoner = p; return;
    }
    if (role === 'apostador') {
      const a = npc(R, F.world, 'apostador', cx, 222, { greet: true, lines: LINES.gGreet });
      R.props.push({ x: cx, y: 240, img: Util.table(F.world), ox: 22, oy: 24, shadow: 18 }); solid(R, cx - 20, 228, cx + 20, 241);
      const o = slot({ k: 'bets' }), bet = price(30, F);
      inter(R, { x: cx, y: 252, r: 30, o, label: () => (RS.u[o.slot] >= 3 ? null : `APOSTAR · ${bet} ORO`), sub: () => `Quedan ${3 - RS.u[o.slot]} jugadas`, use: h => {
        if (RS.u[o.slot] >= 3) return; if (G.gold < bet) { say(a, 'Sin oro no se apuesta.'); FX.text(h.x, h.y - 70, 'FALTA ORO', '#ff9a8a'); return; }
        G.gold -= bet; RS.u[o.slot]++; const d1 = 1 + Math.floor(Math.random() * 6), d2 = 1 + Math.floor(Math.random() * 6), win = d1 + d2 >= 8;
        FX.text(cx, 200, d1 + ' + ' + d2 + ' = ' + (d1 + d2), '#fff2c0', true);
        if (win) { FX.play('gift', { x: Math.round(h.x), y: Math.round(h.y), x0: cx, y0: 188, k: 'gold' }); FX.add({ k: 'ring', x: cx, y: 240, r0: 4, r1: 46, w: 2, col: 'rgba(255,220,120,A)', life: 0.45 }); coins(cx, 246, Math.round(bet * 2 / 3)); if (d1 === d2) G.loot.push({ x: cx, y: 250, t: 0, kind: 'part', vz: 140, z: 8 }); say(a, pick2(LINES.gWin)); }
        else FX.burst(cx, 226, 10, 12, ['#4a3a5a', '#7a6a8a', '#2a1e34'], 50, { g: -20 });
        if (!win) say(a, RS.u[o.slot] >= 3 ? LINES.gDone[0] : pick2(LINES.gLose)); } });
      return;
    }
    if (role === 'sacerdote') {
      const p = npc(R, F.world, 'sacerdote', cx, 224, { greet: true, lines: LINES.pGreet });
      for (const s of [-1, 1]) { R.props.push({ x: cx + s * 44, y: 236, img: Util.bowl('oro'), ox: 15, oy: 28, fire: true, fireY: 22, shadow: 8 }); R.lights.push({ x: cx + s * 44, y: 210, r: 120, c: [255, 170, 90], a: 0.8, flick: true }); }
      const o = slot({ k: 'bless' });
      inter(R, { x: cx, y: 236, r: 32, o, label: () => (RS.u[o.slot] ? null : 'RECIBIR LA BENDICIÓN'), sub: () => p.name, use: h => {
        if (RS.u[o.slot]) return; RS.u[o.slot] = 1; Game.play(h, 'a1'); const r = Math.random();
        if (r < 0.34) { for (const x of G.heroes) { x.down = false; x.hp = 1; FX.play('gift', { x: Math.round(x.x), y: Math.round(x.y), x0: Math.round(p.x), y0: Math.round(p.y - 36), k: 'heal' }); } FX.text(cx, 180, 'VIDA LLENA', '#9fe8ff', true); say(p, 'Que sus heridas se cierren.'); }
        else if (r < 0.67) { G.lazo = 100; for (const x of G.heroes) FX.play('gift', { x: Math.round(x.x), y: Math.round(x.y), x0: Math.round(p.x), y0: Math.round(p.y - 36), k: 'lazo' }); FX.text(cx, 180, 'LAZO LLENO', '#ffe9a8', true); say(p, 'Que suban como uno solo.'); }
        else { Game.giftFrom(p.x, p.y - 36); Dones.offerFor(h.id); say(p, 'Los Patronos te dan a elegir.'); }
        FX.burst(cx, 200, 30, 26, ['#ffe9a8', '#ffffff'], 90, { add: true, g: 20 }); } });
      return;
    }
    const e = npc(R, F.world, 'escriba', cx, 226, { greet: true, lines: LINES.sGreet.concat(HINT[F.world] || []) });
    R.props.push({ x: cx, y: 244, img: Util.table(F.world), ox: 22, oy: 24, shadow: 18 }); solid(R, cx - 20, 232, cx + 20, 245);
    const o = slot({ k: 'trade' });
    inter(R, { x: cx, y: 256, r: 30, o, label: () => (RS.u[o.slot] ? null : 'CAMBIAR 4 PARTES POR EQUIPO'), sub: () => 'Partes: ' + G.parts, use: h => {
      if (RS.u[o.slot]) return; if (G.parts < 4) { say(e, LINES.sPoor[0]); FX.text(h.x, h.y - 70, 'FALTAN PARTES', '#ff9a8a'); return; }
      G.parts -= 4; RS.u[o.slot] = 1; Game.play(h, 'a1'); Game.giftFrom(e.x, e.y - 34); Game.grant('equipo', h.id, 'escriba'); say(e, LINES.sTrade[0]); } });
  }

  /* ---------- la grieta y la sala secreta ---------- */
  function crack(R, sp, F, q) {
    const xs = [96, 200, 300, 372, 472, RW - 96].filter(x => !R.doors.some(d => Math.abs(d.x - x) < d.w + 34));
    const x = xs[Math.floor((sp.crack || 0.5) * xs.length)] || 96, o = slot({ k: 'crack', x });
    R.crack = o; paintCrack(R, x, 0);
    inter(R, { x, y: R.bounds[2] + 8, r: 40, o, label: () => (RS.u[o.slot] >= 2 || !G.cleared ? null : 'GOLPEAR LA GRIETA LOS DOS A LA VEZ'), sub: () => (RS.u[o.slot] ? 'Una vez más, juntos' : 'Algo suena hueco…'), use: h => hitCrack(o, h) });
  }
  function paintCrack(R, x, stage) {
    const g = R.bg.getContext('2d'), y0 = WALL - 50;
    if (stage === 0) { g.strokeStyle = 'rgba(8,6,12,0.85)'; g.lineWidth = 1;
      for (const [a, b, c, d2] of [[0, 0, -8, 14], [-8, 14, -4, 26], [-4, 26, -10, 40], [0, 0, 7, 10], [7, 10, 4, 22], [4, 22, 9, 34], [-4, 26, 3, 30]]) { g.beginPath(); g.moveTo(x + a, y0 + b); g.lineTo(x + c, y0 + d2); g.stroke(); }
      g.fillStyle = 'rgba(8,6,12,0.7)'; g.fillRect(x - 2, y0 + 12, 3, 3); g.fillRect(x + 3, y0 + 24, 2, 3); g.fillStyle = 'rgba(255,230,180,0.12)'; g.fillRect(x - 9, y0 + 15, 1, 10); return; }
    // roto: un hueco en arco con escombros al pie
    const w = 20, top = 34 + (54 - w) * 0.9;
    g.fillStyle = '#06050a'; g.beginPath(); g.moveTo(x - w, WALL); g.lineTo(x - w, top + w); g.arc(x, top + w, w, PI, 0); g.lineTo(x + w, WALL); g.closePath(); g.fill();
    for (let i = 0; i < 14; i++) { const a = PI + i / 13 * PI, r = w + 2 + Math.random() * 3; g.fillStyle = 'rgba(20,14,18,0.9)'; g.fillRect(Math.round(x + Math.cos(a) * r), Math.round(top + w + Math.sin(a) * r), 3, 2); }
    for (let i = 0; i < 16; i++) { g.fillStyle = ['#6e6556', '#8a8070', '#4a4238'][i % 3]; g.fillRect(Math.round(x + (Math.random() - 0.5) * 50), Math.round(WALL + 2 + Math.random() * 10), 2 + (i % 3), 2); }
  }
  const busyCrack = h => G.time - (h.crackT || -9) < 0.5; // (con el reloj del juego: el de la sala vuelve a cero en cada sala)
  function hitCrack(o, h) {
    if (RS.u[o.slot] >= 2 || busyCrack(h)) return; h.crackT = G.time; Game.play(h, h.kind === 'arch' ? 'shoot' : 'a3'); G.shake = Math.max(G.shake, 3);
    o.hitT = o.hitT || {}; o.hitT[h.id] = G.time; const oth = o.hitT[1 - h.id];
    FX.burst(o.x, WALL - 20, 10, 8, ['#8a8070', '#6e6556', '#c8b890'], 80, { g: 260 });
    if (oth != null && G.time - oth < 1.2) { o.hitT = {}; RS.u[o.slot]++; G.shake = 8; FX.burst(o.x, WALL - 20, 10, 20, ['#8a8070', '#6e6556', '#c8b890'], 140, { g: 260 });
      if (RS.u[o.slot] >= 2) openSecret(o, true); else FX.text(o.x, WALL - 40, '¡CRAAAC! · OTRA VEZ, JUNTOS', '#e8d8b0', true); }
    else FX.text(o.x, WALL - 40, '¡CRAC! · LOS DOS A LA VEZ', '#e8d8b0');
  }
  function openSecret(o, fx) {
    const Rm = R(), sp = Rm.node; if (Rm.doors.some(d => d.secret)) return;
    paintCrack(Rm, o.x, 1);
    Rm.doors.push({ x: o.x, w: 20, open: true, openT: -9, to: sp.secret, kind: 'secret', reward: null, secret: true });
    if (fx) { G.banner = { s: '¡UNA SALA SECRETA!', t: 0, life: 2.2 }; G.shake = 9; FX.burst(o.x, WALL - 10, 20, 40, ['#8a8070', '#6e6556', '#c8b890', '#4a4238'], 160, { g: 260 }); FX.add({ k: 'ring', x: o.x, y: WALL + 10, r0: 4, r1: 60, w: 4, col: 'rgba(230,210,170,A)', life: 0.5 }); }
  }
  function secret(R, sp, F, q) {
    const cx = RW / 2, y = 236, sub = sp.sub || 'oro';
    R.ambient = [70, 64, 92]; R.sun = false; R.grade = Object.assign({}, R.grade, { tint: [180, 150, 255], amt: 0.08, vig: 0.85 });
    const fires = R.props.filter(p => p.fire); R.props = R.props.filter(p => !p.fire || fires.indexOf(p) >= fires.length - 2); // solo quedan dos braseros (los de adelante)
    R.lights = R.lights.filter(l => !l.flick || fires.slice(-2).some(p => Math.abs(p.x - l.x) < 2)); R.lights.push({ x: cx, y: y - 30, r: 230, c: [210, 180, 255], a: 0.85 });
    R.beam = { x: cx, y };
    const g = R.bg.getContext('2d'); g.fillStyle = 'rgba(10,6,20,0.4)'; g.fillRect(0, 0, RW, RH);
    // telarañas en las esquinas y polvo en el suelo
    g.strokeStyle = 'rgba(220,220,235,0.35)'; g.lineWidth = 1;
    for (const [x0, y0, sx] of [[24, 120, 1], [RW - 24, 120, -1]]) { for (let k = 0; k < 6; k++) { const a = k / 5 * PI / 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + sx * Math.cos(a) * 46, y0 + Math.sin(a) * 46); g.stroke(); }
      for (const r of [14, 26, 38]) { g.beginPath(); for (let k = 0; k <= 5; k++) { const a = k / 5 * PI / 2, rr2 = r + (k % 2) * 2; g.lineTo(x0 + sx * Math.cos(a) * rr2, y0 + Math.sin(a) * rr2); } g.stroke(); } }
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(200,190,220,0.12)'; g.beginPath(); g.ellipse(40 + Math.random() * (RW - 80), 140 + Math.random() * 240, 6 + Math.random() * 14, 2 + Math.random() * 3, 0, 0, TAU); g.fill(); }
    if (sub === 'oro') {
      for (let i = 0; i < 160; i++) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 70; g.fillStyle = ['#c88a20', '#ffd24a', '#fff2b0'][i % 3]; g.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(y + 10 + Math.sin(a) * r * 0.35), 3, 2); }
      const o = slot({ k: 'chest', x: cx, y, locked: false });
      R.props.push({ x: cx, y, shadow: 14, draw: img => img(Util.chest(false, !!RS.u[o.slot]), cx, y, 24, 38) }); solid(R, cx - 18, y - 10, cx + 18, y + 1);
      inter(R, { x: cx, y: y + 8, r: 30, o, label: () => (RS.u[o.slot] ? null : 'ABRIR EL COFRE ESCONDIDO'), sub: () => '', use: h => { if (RS.u[o.slot]) return; RS.u[o.slot] = 1; Game.play(h, 'a1'); coins(cx, y, 22, 2); G.shake = 4; FX.burst(cx, y - 14, 10, 30, ['#ffd767', '#ffffff'], 130, { add: true, g: 60 }); } });
      R.lights.push({ x: cx, y: y - 10, r: 160, c: [255, 210, 120], a: 0.9 });
    } else if (sub === 'bajada') { // una escalera que baja al sótano
      const sy = 250; g.fillStyle = '#05040a'; g.fillRect(cx - 30, sy - 18, 60, 36); for (let i = 0; i < 6; i++) { const k = i / 6; g.fillStyle = Col.str(Col.mix([120, 110, 100], [5, 4, 10], 0.3 + k * 0.6)); g.fillRect(cx - 28 + i, sy - 16 + i * 6, 56 - i * 2, 4); }
      g.fillStyle = '#8a8070'; g.fillRect(cx - 34, sy - 22, 68, 4); g.fillRect(cx - 34, sy - 22, 4, 44); g.fillRect(cx + 30, sy - 22, 4, 44); g.fillStyle = '#c8b890'; g.fillRect(cx - 34, sy - 22, 68, 1);
      R.lights.push({ x: cx, y: sy, r: 120, c: [140, 120, 200], a: 0.4 });
      inter(R, { x: cx, y: sy - 20, r: 40, o: { k: 'stairs' }, label: () => 'BAJAR AL SÓTANO', sub: () => 'Oscuro, con una sola antorcha', use: h => {
        if (G.trans) return; G.trans = { ph: 'out', t: 0, door: { x: cx, w: 24, floorY: sy, to: sp.down }, di: -1, by: h.id, card: cardFor(sp.down) }; } });
    } else if (sub === 'altar') {
      const P = Dones.PAT[sp.pat] || Dones.PAT.sombra, col = P.col;
      R.props.push({ x: cx, y, img: Util.altar(col), ox: 30, oy: 62, shadow: 26 }); solid(R, cx - 26, y - 16, cx + 26, y + 2);
      R.props.push({ x: cx, y: y + 1, shadow: 0, draw: img => img(Dones.sigil(sp.pat), cx, y - 86 + Math.sin((G.rt || 0) * 2) * 2.5, 9, 9) }); R.sigilY = y - 86;
      const o = slot({ k: 'shrine', pat: sp.pat });
      inter(R, { x: cx, y: y + 12, r: 34, o, label: h => (RS.u[o.slot] & (1 << h.id) ? null : 'TOMAR EL DON ESCONDIDO'), sub: () => `Un don ${P.de}, sin ofrenda`, use: h => {
        if (RS.u[o.slot] & (1 << h.id)) return; RS.u[o.slot] |= 1 << h.id; Game.play(h, 'a1'); FX.burst(cx, y - 30, 30, 26, [col, '#ffffff'], 100, { add: true, g: 20 }); Game.giftFrom(cx, y - 30); Dones.offerFor(h.id, sp.pat); } });
      R.lights.push({ x: cx, y: y - 40, r: 200, c: Col.hex(col), a: 0.9 }); R.shrineCol = col;
    } else {
      R.props.push({ x: cx, y, shadow: 9, draw: img => { img(Util.pedestal(), cx, y, 12, 31); if (!RS.u[o2.slot]) img(Util.item('equipo'), cx, y - 36 + Math.sin((G.rt || 0) * 2) * 1.6, 8, 8); } });
      const o2 = slot({ k: 'item', x: cx, y }); solid(R, cx - 9, y - 6, cx + 9, y + 1); R.items = [o2];
      inter(R, { x: cx, y: y + 8, r: 30, o: o2, label: () => (RS.u[o2.slot] ? null : 'TOMAR LA RELIQUIA'), sub: () => 'Una pieza de equipo', use: h => { if (RS.u[o2.slot]) return; RS.u[o2.slot] = 1; Game.play(h, 'a1'); Game.giftFrom(cx, y - 36); Game.grant('equipo', h.id, 'reliquia'); } });
      R.lights.push({ x: cx, y: y - 30, r: 150, c: [220, 190, 255], a: 0.9 });
    }
  }

  /* ---------- el campamento: los que rescataron esperan junto al fuego ----------
     Cada oficio en su lugar (lejos del camino del fuego a las puertas): la forja atrás a la izquierda,
     el telar de la tejedora atrás a la derecha, el patio de la maestra adelante a la izquierda, el baúl
     adelante a la derecha; los demás rescatados, en las orillas. */
  function camp(R, sp, F, q) {
    showMap(4.6);
    // el baúl del campamento: ahí se cambia el equipo
    const bx = 452, by = 336; R.props.push({ x: bx, y: by, shadow: 14, draw: img => img(Util.chest(false, false), bx, by, 24, 38) }); R.solids.push({ x0: bx - 18, y0: by - 10, x1: bx + 18, y1: by + 1 });
    inter(R, { x: bx, y: by + 8, r: 32, o: { k: 'baul', ui: 1 }, label: () => 'EQUIPO Y MOCHILA', sub: () => 'Ver y cambiar las piezas', use: h => { if (typeof Equipo !== 'undefined' && (!G.net || typeof NetPlay === 'undefined' || NetPlay.local(h.id) >= 0)) Equipo.open(h.id); } });
    if (G.herrero || (G.rescued || []).some(x => x.herrero)) { const ax = 198, ay = 228; R.props.push({ x: ax, y: ay, img: Util.anvil(), ox: 18, oy: 22, shadow: 14 }); R.solids.push({ x0: ax - 14, y0: ay - 8, x1: ax + 14, y1: ay + 1 });
      const hb = npc(R, 'babilonia', 'herrero', ax - 28, ay - 6, { lines: ['El bronce espera. Tráiganme partes de jefe.', 'Con lo que dejan los jefes forjo piezas de su juego.', 'Una pieza buena se puede mejorar dos veces.'], greet: true });
      R.lights.push({ x: ax, y: ay - 14, r: 70, c: [255, 140, 60], a: 0.45, flick: true });
      inter(R, { x: ax, y: ay + 8, r: 34, o: { k: 'forja', ui: 1 }, label: () => 'LA FORJA', sub: () => hb.name, use: h => { if (typeof Equipo !== 'undefined' && (!G.net || typeof NetPlay === 'undefined' || NetPlay.local(h.id) >= 0)) Equipo.openForge(h.id); } }); }
    Llamas.camp(R, { npc, inter, solid, rug, say });
    if (typeof Habitantes !== 'undefined') Habitantes.camp(R, F, { npc, inter, solid, rug, say });
    if (typeof Album !== 'undefined') Album.camp(R, { inter, solid }); // el libro de fotos, en su atril
    const list = (G.rescued || []).filter(x => !x.herrero).slice(-3); if (!list.length) return;
    list.forEach((p, i) => { const x = [606, 580, 252][i], y = [236, 180, 146][i], n = npc(R, p.w, p.r, x, y, { lines: LINES.rescued });
      const o = slot({ k: 'gift' });
      inter(R, { x, y: y + 8, r: 30, o, label: () => (RS.u[o.slot] ? null : 'HABLAR'), sub: () => n.name, use: h => {
        if (RS.u[o.slot]) return; RS.u[o.slot] = 1; say(n, pick2(LINES.rescued)); Game.giftFrom(x, y - 34);
        if (i === 0) { G.keys = (G.keys || 0) + 1; FX.text(x, y - 70, '+1 LLAVE', '#ffd24a', true); FX.play('gift', { x: Math.round(h.x), y: Math.round(h.y), x0: x, y0: y - 34, k: 'key' }); } else { coins(x, y + 6, 8); FX.play('gift', { x: Math.round(h.x), y: Math.round(h.y), x0: x, y0: y - 34, k: 'gold' }); } } }); });
  }

  /* =====================================================================
     LA VIAJERA DE LAS MIL PUERTAS (pedido de Ignacio: «la suerte, ocasional»)
     Casi todo es habilidad; dos veces por partida aparece esta sala morada con
     UNA decisión que puede salir muy bien… o traer una consecuencia. Siempre
     se puede no aceptar (y seguir). Hay que tocar dos veces: la primera ella
     explica, la segunda acepta.
     · el cofre maldito: 55 % una pieza legendaria y oro · 45 % la maldición —
       se cierran las puertas y salen criaturas; si sobreviven, paga una pieza.
     · el trato: media vida de los dos → una pieza legendaria a cada uno (y a
       veces mítica).
     · la rueda: seis casillas a la vista (oro doble, legendaria, vida, un don,
       emboscada, nada); gira tres segundos y cae donde cae.
     ===================================================================== */
  const VIAJERA = { name: 'La Viajera de las Mil Puertas', look: { robe: 'violet', robe2: 'star', skin: 'skin2', hat: 'velo', hatCol: 'star', hold: 'incienso' } };
  const OFFER = {
    cofre: { label: 'ABRIR EL COFRE MALDITO', sub: 'Tesoro… o maldición', say: 'Este cofre vino de muy lejos. A veces da tesoros. A veces muerde.' },
    trato: { label: 'ACEPTAR EL TRATO', sub: 'Media vida de los dos por una pieza legendaria a cada uno', say: 'Denme la mitad de su vida y les daré algo que no se compra.' },
    rueda: { label: 'GIRAR LA RUEDA', sub: 'Oro doble, una pieza, vida, un don… o una emboscada', say: 'La rueda no tiene memoria. Ni piedad. ¿Giran?' } };
  const WHEEL = [{ k: 'oro', n: 'ORO ×2', c: '#ffd24a' }, { k: 'pieza', n: 'LEGENDARIA', c: '#ff9a3a' }, { k: 'vida', n: 'VIDA', c: '#ff7a98' }, { k: 'don', n: 'UN DON', c: '#b080ff' }, { k: 'emboscada', n: 'EMBOSCADA', c: '#c03a2a' }, { k: 'nada', n: 'NADA', c: '#6a6478' }];
  let fort = null, wheelArt = null, standArt = null, pactArt = null;
  function fortunaArt() {
    if (wheelArt) return;
    wheelArt = Pix.bake(60, 60, g => { g.translate(30, 30); const C2 = (n, i) => Pal.c(n, i);
      WHEEL.forEach((w, i) => { const a0 = i * TAU / 6 - PI / 2, a1 = a0 + TAU / 6; g.fillStyle = w.c; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 26, a0, a1); g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, 26, a0, a0 + 0.12); g.closePath(); g.fill();
        const am = (a0 + a1) / 2, x = Math.cos(am) * 17, y = Math.sin(am) * 17; g.fillStyle = '#140c14';
        if (w.k === 'oro') { g.beginPath(); g.arc(x, y, 3.2, 0, TAU); g.fill(); g.fillStyle = '#fff2b0'; g.fillRect(x - 1, y - 1, 2, 2); }
        else if (w.k === 'pieza') { g.beginPath(); g.moveTo(x - 3, y + 3); g.lineTo(x + 3, y - 3); g.lineWidth = 1.6; g.strokeStyle = '#140c14'; g.stroke(); g.fillRect(x - 3.5, y + 2, 2, 2); }
        else if (w.k === 'vida') { g.beginPath(); g.arc(x - 1.4, y - 1, 1.8, 0, TAU); g.arc(x + 1.4, y - 1, 1.8, 0, TAU); g.fill(); g.beginPath(); g.moveTo(x - 3.2, y - 0.4); g.lineTo(x, y + 3); g.lineTo(x + 3.2, y - 0.4); g.fill(); }
        else if (w.k === 'don') { for (let k = 0; k < 4; k++) { const b = k * PI / 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(b) * 3.6, y + Math.sin(b) * 3.6); g.lineWidth = 1.2; g.strokeStyle = '#140c14'; g.stroke(); } }
        else if (w.k === 'emboscada') { g.beginPath(); g.arc(x, y - 0.5, 3, 0, TAU); g.fill(); g.fillRect(x - 2, y + 1.5, 4, 2); g.fillStyle = w.c; g.fillRect(x - 1.6, y - 1, 1, 1); g.fillRect(x + 0.6, y - 1, 1, 1); }
        else { g.fillRect(x - 3, y - 0.5, 6, 1); } });
      g.strokeStyle = C2('gold', 4); g.lineWidth = 2.4; g.beginPath(); g.arc(0, 0, 26.5, 0, TAU); g.stroke(); g.strokeStyle = C2('gold', 2); g.lineWidth = 1; g.beginPath(); g.arc(0, 0, 28.4, 0, TAU); g.stroke();
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6 - PI / 2; g.strokeStyle = C2('gold', 5); g.lineWidth = 1; g.beginPath(); g.moveTo(Math.cos(a) * 5, Math.sin(a) * 5); g.lineTo(Math.cos(a) * 26, Math.sin(a) * 26); g.stroke(); g.fillStyle = C2('gold', 6); g.fillRect(Math.round(Math.cos(a) * 28) - 1, Math.round(Math.sin(a) * 28) - 1, 2, 2); }
      g.fillStyle = C2('gold', 3); g.beginPath(); g.arc(0, 0, 5, 0, TAU); g.fill(); g.fillStyle = '#b080ff'; g.beginPath(); g.arc(0, 0, 2.4, 0, TAU); g.fill();
    }, { pal: Pal.set('gold').concat(WHEEL.map(w => Col.hex(w.c)), [[20, 12, 20], [255, 242, 176], [255, 255, 255], [176, 128, 255]]), dither: 0, outline: true, rim: 0.3 });
    standArt = Pix.bake(40, 56, g => { g.translate(20, 54); const C2 = (n, i) => Pal.c(n, i);
      g.fillStyle = C2('wood', 1); g.fillRect(-16, -6, 32, 6); g.fillStyle = C2('wood', 3); g.fillRect(-16, -7, 32, 2);
      for (const s of [-1, 1]) { g.fillStyle = C2('wood', 2); g.beginPath(); g.moveTo(s * 13, -6); g.lineTo(s * 3, -40); g.lineTo(s * 6, -40); g.lineTo(s * 16, -6); g.closePath(); g.fill(); }
      g.fillStyle = C2('gold', 4); g.fillRect(-3, -44, 6, 6); g.fillStyle = C2('gold', 6); g.fillRect(-2, -43, 2, 2);
      // la flecha que marca (arriba)
    }, { pal: Pal.set('wood', 'gold'), dither: 0.2, outline: true, rim: 0.3 });
    pactArt = Pix.bake(48, 40, g => { g.translate(24, 38); const C2 = (n, i) => Pal.c(n, i);
      g.fillStyle = C2('stone', 1); g.fillRect(-20, -14, 40, 14); g.fillStyle = C2('stone', 3); g.fillRect(-20, -16, 40, 3); g.fillStyle = C2('stone', 2); for (const x of [-14, 0, 14]) g.fillRect(x - 1, -12, 2, 10);
      g.fillStyle = '#5a1030'; g.fillRect(-20, -15, 40, 1);
      g.fillStyle = C2('gold', 3); g.beginPath(); g.moveTo(-10, -26); g.lineTo(-2, -26); g.lineTo(-4, -19); g.lineTo(-8, -19); g.closePath(); g.fill(); g.fillRect(-7, -19, 2, 3); g.fillRect(-9, -16, 6, 1); g.fillStyle = '#a0103a'; g.fillRect(-9, -26, 6, 2);
      g.fillStyle = C2('steel', 4); g.beginPath(); g.moveTo(4, -17); g.lineTo(18, -20); g.lineTo(5, -18.5); g.closePath(); g.fill(); g.fillStyle = C2('gold', 4); g.fillRect(1, -19, 4, 3);
      g.fillStyle = C2('linen', 4); g.fillRect(-4, -18, 6, 2); g.fillStyle = '#a0103a'; g.fillRect(-2, -18, 1, 1);
    }, { pal: Pal.set('stone', 'gold', 'steel', 'linen').concat([[90, 16, 48], [160, 16, 58]]), dither: 0.2, outline: true, rim: 0.3 });
  }
  function fortuna(R, sp, F, q) {
    fortunaArt(); const cx = R.RW / 2, offer = OFFER[sp.offer] ? sp.offer : 'cofre', O = OFFER[offer], vx = cx - 76, ox = cx + 36, oy = 250;
    rug(R, cx - 20, 268, 230, 56, F.world);
    R.ambient = R.ambient.map((c, i) => Math.round(c * (i === 2 ? 0.72 : 0.6))); R.grade = { tint: [190, 120, 255], amt: 0.1, vig: 0.85 }; // la sala se pone morada y en penumbra
    const v = npc(R, F.world, 'escriba', vx, 226, { name: VIAJERA.name, look: VIAJERA.look, greet: true, lines: [O.say, 'Mil puertas, mil pisos. Esta lleva a una sola decisión.', 'Nadie está obligado. Pero nadie olvida.'] });
    R.lights.push({ x: vx, y: 196, r: 160, c: [190, 110, 255], a: 0.75, flick: true }, { x: ox, y: oy - 30, r: 140, c: [210, 140, 255], a: 0.6, flick: true });
    for (const s of [-1, 1]) { R.props.push({ x: ox + s * 52, y: oy - 2, img: Util.bowl('oro'), ox: 15, oy: 28, fire: true, fireY: 22, shadow: 8 }); R.lights.push({ x: ox + s * 52, y: oy - 26, r: 110, c: [255, 170, 90], a: 0.6, flick: true }); }
    const o = slot({ k: 'fortuna' }), oR = slot({ k: 'rueda' }); fort = { o, oR, armT: 0, spin: null, offer, ox, oy, v, sp };
    if (offer === 'rueda') { R.props.push({ x: ox, y: oy, shadow: 20, draw: img => drawWheel(img) }); solid(R, ox - 16, oy - 8, ox + 16, oy + 2); }
    else if (offer === 'cofre') { R.props.push({ x: ox, y: oy, shadow: 18, draw: img => drawCursed(img) }); solid(R, ox - 18, oy - 10, ox + 18, oy + 2); }
    else { R.props.push({ x: ox, y: oy, img: pactArt, ox: 24, oy: 38, shadow: 20 }); solid(R, ox - 20, oy - 12, ox + 20, oy + 2); }
    inter(R, { x: ox, y: oy + 10, r: 36, o, label: () => (RS.u[o.slot] === 1 ? null : RS.u[o.slot] === 2 ? '¿SEGURO? · OTRA VEZ PARA SÍ' : O.label), sub: () => O.sub, use: h => {
      if (RS.u[o.slot] === 1) return;
      if (RS.u[o.slot] !== 2) { RS.u[o.slot] = 2; fort.armT = G.rt; say(v, O.say); FX.add({ k: 'ring', x: ox, y: oy, r0: 6, r1: 44, w: 2, col: 'rgba(200,140,255,A)', life: 0.4 }); return; }
      RS.u[o.slot] = 1; decide(h); } });
  }
  // la pieza que da la Viajera (del mundo; el arma, del tipo que ya usa quien la recibe)
  function viajeraPiece(i, rar) { if (typeof Equipo === 'undefined') return; const F = G.floor, set = Equipo.WORLD_SET[F.world] || 'jardines', s = pick2(Equipo.SLOTS), cur = G.eq[i] && G.eq[i].weapon;
    Game.giftFrom(fort.ox, fort.oy - 26); Equipo.give(i, Equipo.make(set, s, rar, s === 'weapon' && cur ? cur.wt | 0 : 0), 'viajera'); if (typeof Habitantes !== 'undefined') Habitantes.luck(fort.ox, fort.oy - 26); }
  function ambush(reward) { const F = G.floor; G.cleared = false; for (const d of G.room.doors) d.open = false; G.roomWaves = Game.wavesFor(F.n >= 4 ? 3 : 2).slice(0, 2); G.wave = 0; Game.nextWave(0.9); G.reward = reward; }
  function decide(h) {
    const f = fort, v = f.v, ox = f.ox, oy = f.oy; G.shake = 8;
    FX.burst(ox, oy - 10, 20, 30, ['#c070ff', '#ffffff', '#ffd24a'], 150, { add: true, g: 60 }); FX.add({ k: 'ring', x: ox, y: oy, r0: 6, r1: 80, w: 3, col: 'rgba(200,120,255,A)', life: 0.5 });
    if (f.offer === 'cofre') {
      if (Math.random() < 0.55) { G.banner = { s: '¡TESORO!', t: 0, life: 2.6 }; say(v, 'La suerte los quiere. Por hoy.'); viajeraPiece(h.id, 3); coins(ox, oy + 4, 14); FX.light && FX.light(ox, oy - 20, 200, [255, 220, 120], 1, 0.6); }
      else { G.banner = { s: '¡MALDICIÓN!', t: 0, life: 2.6 }; say(v, 'Ah… mordió. Sobrevivan y el cofre pagará.'); G.flash = 0.25; FX.burst(ox, oy, 30, 40, ['#3a0a4a', '#8a2ac0', '#140014'], 160, { g: 0 }); ambush('equipo'); } }
    else if (f.offer === 'trato') {
      for (const hh of G.heroes) if (!hh.down) { hh.hp = Math.max(0.08, hh.hp * 0.5); FX.burst(hh.x, hh.y, 30, 18, ['#8a1a3a', '#ff4a6a', '#2a0a1a'], 90, { g: 120 }); FX.text(hh.x, hh.y - 70, '−½ VIDA', '#ff6a8a', true); }
      G.banner = { s: 'EL TRATO ESTÁ HECHO', t: 0, life: 2.6 }; say(v, 'Lo prometido es deuda. Y ustedes ya pagaron.'); for (const i of [0, 1]) Game.later(0.4 + i * 0.5, () => viajeraPiece(i, Math.random() < 0.35 ? 4 : 3)); }
    else { const r = Math.floor(Math.random() * WHEEL.length), sp = f.sp; RS.u[f.oR.slot] = r + 1; say(v, '¡Gira, gira…!');
      Game.later(3.5, () => { if (!fort || fort.sp !== sp) return; wheelResult(r, h); }); }
  }
  function wheelResult(r, h) {
    const f = fort, v = f.v, ox = f.ox, oy = f.oy, W = WHEEL[r]; G.banner = { s: W.n, t: 0, life: 2.4 }; G.shake = 6;
    FX.burst(ox, oy - 34, 20, 26, [W.c, '#ffffff'], 140, { add: true, g: 60 });
    if (W.k === 'oro') { const add = Math.min(200, Math.max(20, G.gold)); G.gold += add; coins(ox, oy + 4, 16); for (const hh of G.heroes) if (!hh.down) FX.play('gift', { x: Math.round(hh.x), y: Math.round(hh.y), x0: ox, y0: oy - 34, k: 'gold' }); FX.text(ox, oy - 70, '+' + add + ' ORO', '#ffd767', true); say(v, 'El oro llama al oro.'); }
    else if (W.k === 'pieza') { viajeraPiece(h.id, 3); say(v, 'Una pieza digna de la Cima.'); }
    else if (W.k === 'vida') { for (const hh of G.heroes) { hh.down = false; hh.hp = 1; FX.play('gift', { x: Math.round(hh.x), y: Math.round(hh.y), x0: ox, y0: oy - 34, k: 'heal' }); } FX.text(ox, oy - 70, '¡VIDA LLENA!', '#ff9ab0', true); say(v, 'Como nuevos. Por ahora.'); }
    else if (W.k === 'don') { if (Game.offerBoon) Game.offerBoon(); say(v, 'Un regalo de los Patronos.'); }
    else if (W.k === 'emboscada') { G.flash = 0.25; say(v, 'La rueda tenía hambre.'); ambush('oro'); }
    else { FX.text(ox, oy - 70, 'NADA…', '#b8b0c8', true); say(v, 'La rueda no tiene memoria. Ni piedad.'); }
  }
  // la rueda: gira tres segundos y frena justo en su casilla (anfitrión y remoto la ven igual)
  function wheelAngle() {
    const f = fort, r = RS.u[f.oR.slot]; if (!r) return Math.sin((G.rt || 0) * 0.6) * 0.06;
    if (!f.spin || f.spin.r !== r) f.spin = { r, t0: G.rt || 0 };
    const p = clamp(((G.rt || 0) - f.spin.t0) / 3.3, 0, 1), e = 1 - Math.pow(1 - p, 3), end = -((r - 1) + 0.5) * TAU / 6 + TAU * 5;
    return e * end;
  }
  function drawWheel(img) {
    const f = fort; if (!f) return; const V = Render.V, ctx = Render.ctx, s = V.s, x = f.ox, y = f.oy;
    img(standArt, x, y, 20, 54);
    ctx.save(); ctx.translate(Math.round((x - V.cx) * s), Math.round((y - 46 - V.cy) * s)); ctx.rotate(wheelAngle()); ctx.drawImage(wheelArt, -30 * s, -30 * s, 60 * s, 60 * s); ctx.restore();
    // la flecha arriba
    ctx.save(); ctx.setTransform(s, 0, 0, s, Math.round((x - V.cx) * s), Math.round((y - 80 - V.cy) * s)); ctx.fillStyle = '#140c14'; ctx.beginPath(); ctx.moveTo(-5, -2); ctx.lineTo(5, -2); ctx.lineTo(0, 7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = Pal.c('gold', 5); ctx.beginPath(); ctx.moveTo(-3.5, -1); ctx.lineTo(3.5, -1); ctx.lineTo(0, 5); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  // el cofre maldito: cadenas moradas, un ojo que mira; abierto, brilla (o humea)
  function drawCursed(img) {
    const f = fort; if (!f) return; const used = RS.u[f.o.slot] === 1, V = Render.V, ctx = Render.ctx, s = V.s, x = f.ox, y = f.oy, T = G.rt || 0;
    img(Util.chest(!used, used), x, y, 24, 38);
    if (used) return;
    ctx.save(); ctx.setTransform(s, 0, 0, s, Math.round(-V.cx * s), Math.round(-V.cy * s));
    for (const [a, b] of [[[x - 19, y - 20], [x + 19, y - 4]], [[x + 19, y - 20], [x - 19, y - 4]]]) for (let k = 0; k <= 8; k++) { const u = k / 8; ctx.fillStyle = k % 2 ? '#5a2a80' : '#9a5ad0'; ctx.fillRect(Math.round(lerp(a[0], b[0], u)) - 1, Math.round(lerp(a[1], b[1], u)) - 1, 3, 2); }
    const op = 0.6 + 0.4 * Math.sin(T * 3); ctx.fillStyle = '#1a0420'; ctx.fillRect(x - 4, y - 18, 8, 5); ctx.fillStyle = `rgba(220,120,255,${op})`; ctx.fillRect(x - 3, y - 17, 6, 3); ctx.fillStyle = '#140014'; ctx.fillRect(x - 1, y - 17, 2, 3);
    ctx.restore();
  }
  /* =====================================================================
     EMPEZAR UNA SALA ESPECIAL (anfitrión) · cada cuadro · adornos
     ===================================================================== */
  function start(sp) {
    if (sp.kind === 'reto' && Llamas.ganada(sp.id)) { G.banner = { s: 'SALA DE RETO · YA LA SUPERARON', t: 0, life: 2 }; Game.roomCleared(true); return true; }
    if (sp.kind === 'meet' && sp.role === 'prisionero') { G.roomWaves = Llamas.oleadas(Game.wavesFor(sp.lvl || 2), sp.id); Game.nextWave(1.2); G.banner = { s: 'UN PRISIONERO', t: 0, life: 2 }; return true; }
    if (sp.kind === 'sotano' && typeof Sotano !== 'undefined') { Sotano.start(sp); return true; }
    const title = { fortuna: 'LA VIAJERA DE LAS MIL PUERTAS', shop: 'EL MERCADER', shrine: 'SANTUARIO ' + ((Dones.PAT[sp.pat] || {}).de || '').toUpperCase(), rest: 'UN LUGAR PARA DESCANSAR', treasure: 'LA SALA DEL TESORO', traps: 'SALA DE TRAMPAS', meet: 'UN ENCUENTRO', secret: 'LA SALA SECRETA' }[sp.kind];
    if (!title) return false;
    G.banner = { s: title, t: 0, life: 2.2 }; Game.roomCleared(true); return true;
  }
  function step(sim) {
    G.rt = (G.rt || 0) + sim; const Rm = R(); if (!Rm || !Rm.npcs) return;
    if (fort && RS.u[fort.o.slot] === 2 && G.rt - fort.armT > 4) RS.u[fort.o.slot] = 0; // (el «¿seguro?» se apaga solo)
    // saludos: cuando alguien se acerca, el habitante habla (no más de una vez cada 12 s)
    for (const n of Rm.npcs) { if (!n.lines) continue; const near = G.heroes.some(h => !h.down && dist(h, n) < 110);
      if (near && G.rt - n.last > (n.said ? 14 : 0.6) && (!RS.say || G.rt - RS.say[2] > 4)) { n.said = (n.said || 0) + 1; say(n, n.lines[(n.said - 1) % n.lines.length]); } }
    if (Rm.prisoner && !G.cleared && G.rt - Rm.prisoner.last > 7 && (!RS.say || G.rt - RS.say[2] > 4)) say(Rm.prisoner, pick2(LINES.pre));
    trapsStep(); if (typeof Reglas !== 'undefined') Reglas.step(sim); if (typeof Sotano !== 'undefined') Sotano.step(sim);
    // la grieta se golpea entre los dos: la máquina acude cuando su compañero empieza
    if (Rm.crack && RS.u[Rm.crack.slot] < 2 && G.cleared) for (const h of G.heroes) { const o = G.heroes[1 - h.id], c = Rm.crack;
      if (G.ctrl[h.id] !== 'ai' || h.down || !(G.time - ((c.hitT || {})[o.id] || -9) < 2.2)) continue;
      if (Math.hypot(h.x - c.x, h.y - (Rm.bounds[2] + 8)) > 26) h.goTo = { x: c.x + (o.x < c.x ? 18 : -18), y: Rm.bounds[2] + 8, t: 0.3 }; else if (!busyCrack(h)) hitCrack(c, h); }
  }
  function cosmetic(real) {
    const Rm = R(); if (!Rm || !Rm.node) return; const t = G.rt || 0;
    if (fort && Rm.node === fort.sp) { const v = fort.v; // la Viajera: estrellitas moradas que la rodean; el cofre maldito humea
      if (Math.random() < 0.45) { const a = t * 1.6 + Math.random() * TAU, r = 14 + Math.random() * 8; FX.cpart({ sh: 'star', x: v.x + Math.cos(a) * r, y: v.y + Math.sin(a) * 4, z: 20 + Math.sin(a) * 18 + 16, vx: 0, vy: 0, vz: rr(-4, 8), g: 0, life: rr(0.4, 0.8), col: pick(['#d07aff', '#ffffff', '#ffd890']), add: true, floor: false, ph: Math.random() * 9 }); }
      if (fort.offer === 'cofre' && RS.u[fort.o.slot] !== 1 && Math.random() < 0.3) FX.cpart({ sh: 'puff', x: fort.ox + rr(-14, 14), y: fort.oy, z: rr(10, 24), vx: rr(-4, 4), vy: 0, vz: rr(8, 18), g: 0, r: 1, r1: 4, col: '#3a1050', hi: '#a060e0', al: 0.6, life: rr(0.6, 1), floor: false, drag: 1 }); }
    if (Rm.crack && RS.u[Rm.crack.slot] < 2 && Math.random() < 0.06) FX.cpart({ x: Rm.crack.x + rr(-6, 6), y: WALL + 2, z: rr(30, 50), vx: 0, vy: 0, vz: -rr(10, 20), g: 60, life: 1, col: pick(['#c8b890', '#8a8070']), size: 1, floor: true, drag: 1 });
    if (Rm.shrineCol && Math.random() < 0.35) FX.cpart({ x: RW / 2 + rr(-80, 80), y: 236 + rr(-20, 26), z: 2, vx: 0, vy: 0, vz: rr(14, 34), g: 0, life: rr(1.2, 2.2), col: Rm.shrineCol, add: true, size: 1, floor: false, drag: 1 });
    if (Rm.node.kind === 'rest' && Math.random() < 0.3) FX.cpart({ x: RW / 2 + rr(-18, 18), y: 244, z: rr(24, 40), vx: rr(-14, 14), vy: rr(-3, 3), vz: rr(10, 30), g: 90, life: 0.8, col: pick(['#bfefff', '#ffffff', '#7fd0ff']), add: true, size: 1, floor: false, drag: 1 });
    if (Rm.glints && Math.random() < 0.12) { const [x, y] = pick(Rm.glints); FX.add({ k: 'spark', x: x + rr(-30, 30), y: y + rr(-4, 12), life: 0.25, rot: Math.random() }); }
    if (typeof Reglas !== 'undefined') Reglas.cosmetic();
    if (Rm.node.kind === 'secret' && Math.random() < 0.08) FX.cpart({ x: rr(80, RW - 80), y: rr(150, 360), z: rr(20, 90), vx: rr(-3, 3), vy: 0, vz: -rr(1, 4), g: 0, life: rr(3, 5), col: '#d8c8ff', add: true, size: 1, floor: false, drag: 1 });
    void t; void real;
  }

  /* =====================================================================
     USAR (botón de ataque) — qué tiene a mano cada héroe
     ===================================================================== */
  function nearInter(h) {
    const Rm = R(); if (!Rm || !Rm.inter || !Rm.inter.length || h.down || G.trans || G.boonOffer || G.asc || !G.heroes) return null;
    if (Game.live().length && !Rm.dark) return null;
    let best = null, bd = 1e9; for (const it of Rm.inter) { const d = Math.hypot(h.x - it.x, (h.y - it.y) * 1.3); if (d < it.r && d < bd && it.label(h)) { bd = d; best = it; } }
    return best;
  }
  function interact(h) { const it = nearInter(h); if (!it) return false; it.use(h); return true; }

  /* =====================================================================
     PUERTAS DE VERDAD — salir por el vano, tarjeta, entrar por la escalera
     ===================================================================== */
  const PH = ['out', 'dark', 'in'];
  function cardFor(id) {
    const F = G.floor, sp = F.seq[id]; if (!sp) return null;
    let sub = '';
    if (sp.kind === 'fight' && Llamas.ganada(id)) sub = 'Ya la ganaron: sin premio';
    else if (sp.kind === 'fight') sub = 'Recompensa: ' + (Game.REWARDS[sp.reward] || '').toLowerCase() + (sp.ev ? ' · ' + ({ eclipse: '¡eclipse!', festival: '¡festival!', tormenta: '¡tormenta!' }[sp.ev] || '') : '');
    else if (sp.kind === 'reto') sub = 'Contrarreloj: premio raro';
    else if (sp.kind === 'ambulante') sub = 'Algo raro, una sola vez';
    else if (sp.kind === 'shop') sub = look(F.world, 'mercader').name;
    else if (sp.kind === 'shrine') sub = 'Santuario ' + (Dones.PAT[sp.pat] || {}).de;
    else if (sp.kind === 'meet' && sp.role === 'prisionero') sub = preso(F).name;
    else if (sp.kind === 'meet') sub = look(F.world, sp.role).name;
    else if (sp.kind === 'boss') sub = WORLD_NAME[F.world] + ' · Piso ' + F.n;
    else if (sp.kind === 'secret') sub = 'Detrás de la grieta';
    else if (sp.kind === 'sotano') sub = sp.step === 1 ? (typeof Sotano !== 'undefined' ? Sotano.NAME[F.world] : '') : 'Más abajo, el tesoro';
    else if (sp.kind === 'treasure') sub = 'Algunos cofres no son lo que parecen';
    else if (sp.kind === 'final') sub = 'Arriba de todo, la torre completa';
    else if (sp.kind === 'fortuna') sub = 'Una decisión: ' + ({ cofre: 'el cofre maldito', trato: 'un trato', rueda: 'la rueda de la fortuna' }[sp.offer] || 'la suerte');
    else if (sp.kind === 'traps') sub = 'Miren el suelo antes de pisar';
    else if (sp.kind === 'rest') sub = 'Una fuente y un poco de calma';
    if (doorKind(sp) === 'preso') return { k: 'preso', title: preso(F).oficio ? 'HAY ALGUIEN PRESO' : 'UN PRISIONERO', sub };
    return { k: sp.ev || sp.kind, title: KN[sp.kind], sub };
  }
  function doorStep(real) {
    const T = G.trans;
    if (!T) {
      if (!G.cleared || G.boonOffer || !R().doors) return;
      for (const d of R().doors) { if (!d.open || d.to == null) continue;
        const h = G.heroes.find(h => !h.down && Math.abs(h.x - d.x) < d.w * 0.7 && h.y < R().bounds[2] + 8);
        if (h) { G.trans = { ph: 'out', t: 0, door: d, di: R().doors.indexOf(d), by: h.id, card: cardFor(d.to) }; break; } }
      return;
    }
    T.t += real;
    if (T.ph === 'out' && T.t >= OUT) { T.ph = 'dark'; T.t = 0; T.go = false; }
    if (T.ph === 'dark' && !T.go && T.t >= 0.08) { T.go = true; if (T.fn) T.fn(); else { const id = T.door.to; Game.enterRoom(id, G.floor.seq[id].reward); } }
    if (T.ph === 'dark' && T.t >= (T.largo ? DARK_PISO : esLlama(T) ? DARK_LLAMA : DARK)) { T.ph = 'in'; T.t = 0; }
    if (T.ph === 'in' && T.t >= IN) G.trans = null;
  }
  // al llegar a una sala: los dos abajo, en la escalera, y suben
  function place() { G.heroes.forEach((h, i) => { h.x = RW / 2 + (i ? 12 : -12); h.y = RH + 16 + i * 6; h.vx = 0; h.vy = -60; h.face = i ? -1 : 1; h.anim = 'run'; h.z = 0; }); }
  function arrive(card) { place(); G.trans = { ph: 'in', t: 0, card: card || null }; }
  const doorTop = d => 34 + (54 - d.w) * 0.9;
  function transWalk(h) {
    const T = G.trans; if (!T) return null; if (G.duel) return [0, 0];
    let tx, ty;
    if (T.ph === 'out') { const d = T.door; if (!d || d.x == null) return [0, 0]; tx = d.x + (h.id ? 7 : -7); ty = d.floorY != null ? d.floorY : WALL - 24; }
    else if (T.ph === 'in') { tx = RW / 2 + (h.id ? 16 : -16); ty = R().bounds[3] - 36 - h.id * 4; }
    else return [0, 0];
    const dx = tx - h.x, dy = (ty - h.y) / 0.8, l = Math.hypot(dx, dy); return l < 5 ? [0, 0] : [dx / l, dy / l];
  }
  function transBounds(h) {
    const T = G.trans, b = R().bounds; if (!T || G.duel) return null;
    if (T.ph === 'out' && T.door && T.door.floorY != null) return [b[0], b[1], b[2], b[3]];
    if (T.ph === 'out' && T.door && T.door.x != null && h.y < b[2] + 2) return [T.door.x - T.door.w + 8, T.door.x + T.door.w - 8, WALL - 26, b[3]];
    if (T.ph === 'out') return [b[0], b[1], WALL - 26, b[3]];
    return [b[0], b[1], b[2], RH + 30];
  }
  function heroAlpha(h) {
    const T = G.trans; if (!T) return 1;
    if (T.ph === 'dark') return 0; if (G.duel) return 1;
    if (T.ph === 'out' && T.door && T.door.floorY != null) return clamp(Math.hypot(h.x - T.door.x, h.y - T.door.floorY) / 40, 0, 1);
    if (h.y < WALL + 6) return clamp((h.y - (WALL - 26)) / 32, 0, 1);
    if (h.y > FRONT) return clamp(1 - (h.y - FRONT) / 34, 0.25, 1);
    return 1;
  }
  function heroClip(h) { if (h.sink > 0.02 && !G.trans) return [h.x - 60, h.y - 160, 120, 161]; const T = G.trans; if (!T || T.ph !== 'out' || !T.door || T.door.x == null || T.door.floorY != null || h.y >= WALL + 4) return null; const d = T.door; return [d.x - d.w, doorTop(d), d.w * 2, RH]; }

  /* =====================================================================
     DIBUJO
     ===================================================================== */
  // en el suelo (antes de sombras y cuerpos): púas de las trampas
  function drawLow(img) {
    const Rm = R(); if (!Rm || !Rm.traps) return; const t = G.rt || 0;
    for (let r = 0; r < TP.ny; r++) for (let c = 0; c < TP.nx; c++) { const s = plateState(c, r, t); if (s) img(Util.spikes(s), TP.x0 + c * TP.dx, TP.y0 + r * TP.dy, 16, 20); }
  }
  // brillos aditivos: mercancía, gema del altar, agua, dardos
  function glow(glowAt) {
    const Rm = R(); if (!Rm || !Rm.node) return; const t = G.rt || 0;
    if (Rm.items) for (const o of Rm.items) if (!RS.u[o.slot]) glowAt(o.sale ? '#ffb040' : '#ffe0a0', o.x, o.y - 36, 12 + Math.sin(t * 3 + o.x) * 2, o.sale ? 0.5 : 0.32);
    if (Rm.shrineCol) { glowAt(Rm.shrineCol, RW / 2, (Rm.sigilY || 160) + Math.sin(t * 2) * 2.5, 22 + Math.sin(t * 3) * 3, 0.95); glowAt(Rm.shrineCol, RW / 2, 200, 30, 0.35); }
    if (Rm.traps) for (const d of dartsAt(t)) glowAt('#ffe0b0', d.x, d.y - 14, 8, 0.6);
    if (Rm.beam) { const ctx = Render.ctx, V = Render.V, X = x => (x - V.cx) * V.s, Y = y => (y - V.cy) * V.s, b = Rm.beam, a = 0.16 + 0.03 * Math.sin(t * 0.8);
      const gr = ctx.createLinearGradient(0, Y(0), 0, Y(b.y + 10)); gr.addColorStop(0, `rgba(220,200,255,${a})`); gr.addColorStop(1, 'rgba(220,200,255,0)'); ctx.fillStyle = gr;
      ctx.beginPath(); ctx.moveTo(X(b.x - 26), Y(0)); ctx.lineTo(X(b.x + 18), Y(0)); ctx.lineTo(X(b.x + 46), Y(b.y + 10)); ctx.lineTo(X(b.x - 40), Y(b.y + 10)); ctx.closePath(); ctx.fill(); glowAt('#d8c8ff', b.x, b.y - 4, 40, 0.3); }
    if (typeof Sotano !== 'undefined') Sotano.glow(glowAt);
    if (Rm.crack && RS.u[Rm.crack.slot] < 2 && G.cleared) glowAt('#ffe6b0', Rm.crack.x, WALL - 26, 10 + Math.sin(t * 2.5) * 3, 0.3);
  }
  // dardos (con su altura: se dibujan con el resto de cosas altas)
  function drawDarts(ctx, V, sx, sy) {
    const Rm = R(); if (!Rm || !Rm.traps) return;
    for (const d of dartsAt(G.rt || 0)) { const x = Math.round(d.x), y = Math.round(d.y - 14); ctx.fillStyle = '#3a2410'; ctx.fillRect(sx(x - d.L.dir * 9), sy(y), 9 * V.s, V.s); ctx.fillStyle = '#e8e8f0'; ctx.fillRect(sx(d.L.dir > 0 ? x : x - 3), sy(y), 3 * V.s, V.s); ctx.fillStyle = '#c8303a'; ctx.fillRect(sx(x - d.L.dir * 9), sy(y - 1), 2 * V.s, 3 * V.s); }
  }
  // encima de todo (después del color de cine): precios, letreros de usar y lo que dicen los habitantes
  function drawTop(ctx, V, sx, sy) {
    const Rm = R(); if (!Rm || !Rm.node || G.trans || (typeof Equipo !== 'undefined' && Equipo.isOpen())) return; const T = G.rt || 0;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    const wt = (s, x, y, o) => { ctx.save(); ctx.setTransform(V.s, 0, 0, V.s, sx(x), sy(y)); Pix.text(ctx, s, 0, 0, Object.assign({ outline: '#140c14', align: 'center' }, o)); ctx.restore(); };
    if (Rm.items && !Game.live().length) for (const o of Rm.items) if (!RS.u[o.slot] && o.cost != null) { wt(o.cost + ' ORO', o.x, o.y + 6, { col: G.gold >= o.cost ? '#ffe39a' : '#d08070' }); if (o.sale) wt('¡OFERTA!', o.x, o.y - 54 + Math.sin(T * 4) * 1, { col: '#ffb040' }); }
    // letreros de usar: uno por cosa, del héroe de este aparato que esté cerca
    const shown = new Set();
    for (const h of G.heroes) { if (G.ctrl[h.id] !== 'human' || (typeof NetPlay !== 'undefined' && NetPlay.on && G.net && NetPlay.local(h.id) < 0)) continue;
      const it = nearInter(h); if (!it || shown.has(it)) continue; shown.add(it);
      const key = Hud.touch ? 'ATAQUE' : (G.net ? (NetPlay.local(h.id) === 1 ? '1' : 'J') : h.id ? '1' : 'J'), s = key + ' · ' + it.label(h), sub = it.sub && it.sub(h);
      const w = Math.max(Pix.textW(s.toUpperCase()), sub ? Pix.textW(sub.toUpperCase()) : 0) + 14, hh = sub ? 24 : 15, x = it.x, y = it.y - 66 + Math.round(Math.sin(T * 3));
      ctx.save(); ctx.setTransform(V.s, 0, 0, V.s, sx(x), sy(y)); const q = (c, dx, dy, ww, h2) => { ctx.fillStyle = c; ctx.fillRect(dx, dy, ww, h2); }, l = -Math.round(w / 2), rg = Col.str(h.P.ring), NG = '#0f0a18';
      q(NG, l + 1, -5, w - 2, hh + 2); q(NG, l - 1, -3, w + 2, hh - 2); q(NG, l, -4, w, hh); q(rg, l + 1, -4, w - 2, 1); q(rg, l, -3, 1, hh - 2); q(rg, l + w - 1, -3, 1, hh - 2); q(Col.str(Col.mix(h.P.ring, [15, 10, 24], 0.5)), l + 1, hh - 5, w - 2, 1); q('rgba(58,42,84,0.9)', l + 2, -2, w - 4, hh - 4);
      q(NG, -4, hh - 5, 9, 2); q(rg, -2, hh - 4, 5, 1); q(rg, -1, hh - 3, 3, 1); q(rg, 0, hh - 2, 1, 1);
      Pix.text(ctx, s, 0, 1, { col: '#fff2d0', outline: NG, align: 'center' }); if (sub) Pix.text(ctx, sub, 0, 11, { col: '#c8b4d8', align: 'center' }); ctx.restore(); }
    // globo de lo que dice un habitante
    if (RS.say && Rm.npcs[RS.say[0]] && T - RS.say[2] < 4.2 && T >= RS.say[2] - 0.1) {
      const n = Rm.npcs[RS.say[0]], age = T - RS.say[2], a = Math.min(1, age / 0.15, (4.2 - age) / 0.3), d = V.dpr, u = IU.U(), m = clamp(innerHeight / 390, 1, 1.5), fs = 11.5 * m * d;
      ctx.globalAlpha = clamp(a, 0, 1); const lines = IU.lineas(ctx, RS.say[1], fs, 200 * m * d), bw = Math.max(...lines.map(l => ctx.measureText(l).width)) + 20 * m * d, bh = lines.length * fs * 1.22 + 13 * m * d, x = clamp(sx(n.x), bw / 2 + 4, V.Wd - bw / 2 - 4), y = sy(n.y - 72) - bh;
      IU.dib(ctx, IU.globo(Math.round(bw / u), Math.round(bh / u)), x - bw / 2, y, u); IU.dib(ctx, IU.pico(), clamp(sx(n.x), x - bw / 2 + 14 * u, x + bw / 2 - 14 * u) - 5 * u, y + Math.round(bh / u) * u - 2 * u, u);
      lines.forEach((l, i) => IU.txtFit(ctx, l, x, y + 6 * m * d + fs * (0.95 + i * 1.22), fs, { c: '#3a2030', al: 'center', sombra: false })); IU.txt(ctx, n.name, x, y - 5 * d, 10 * m, { c: '#ffe2a0', al: 'center' });
      ctx.globalAlpha = 1; }
    ctx.restore();
  }
  function wrapLines(ctx, s, mw) { const out = []; let line = ''; for (const w of String(s).split(' ')) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > mw && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; }
  // el círculo que se cierra sobre la puerta y se abre en la escalera; en medio, la tarjeta de la sala
  function drawTrans(ctx) {
    const T = G.trans; if (!T || !T.ph) return; const V = Render.V, W = V.Wd, H = V.Hd, d = V.dpr, R0 = Math.hypot(W, H) * 0.75;
    const scr = (x, y) => [(x - V.cx) * V.s, (y - V.cy) * V.s];
    let c = [W / 2, H / 2], r = 0;
    if (T.ph === 'out') { const p = clamp(T.t / OUT, 0, 1); if (T.door && T.door.x != null) c = scr(T.door.x, T.door.floorY != null ? T.door.floorY : WALL - 30); r = R0 * (1 - p * p); }
    else if (T.ph === 'in') { const p = clamp(T.t / (IN * 0.8), 0, 1); c = scr(RW / 2, FRONT - 26); r = R0 * (1 - (1 - p) * (1 - p)); if (p >= 1) r = R0 * 2; }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (r < R0 * 1.9) { ctx.beginPath(); ctx.rect(0, 0, W, H); if (r > 0.5) ctx.arc(c[0], c[1], r, 0, TAU, true); ctx.fillStyle = '#06040c'; ctx.fill('evenodd');
      if (r > 2) { ctx.strokeStyle = 'rgba(255,214,140,0.45)'; ctx.lineWidth = 2 * d; ctx.beginPath(); ctx.arc(c[0], c[1], r, 0, TAU); ctx.stroke(); } }
    // la tarjeta: la señal de la sala en su medallón y el nombre; al cambiar de piso, la torre con la luz que sube
    const C = T.card; let a = 0; const L = T.largo ? DARK_PISO : esLlama(T) ? DARK_LLAMA : DARK;
    if (T.ph === 'dark') a = Math.min(1, T.t / 0.2, (L - T.t) / 0.2 + 0.4); else if (T.ph === 'in') a = Math.max(0, 1 - T.t / 0.3);
    if (C && a > 0) { const u = IU.U(); ctx.globalAlpha = clamp(a, 0, 1);
      if (T.largo) pisoCard(ctx, T, W, H, d, u); else if (esLlama(T)) Cierre.tarjeta(ctx, T, W, H, d, u);
      else { const tam = Math.min(H * 0.085, W * 0.06) / d, y = H * 0.53, col = Util.SIGN_COL[C.k] || '#ffd890', my = y - tam * d * 2.1, r = 25 * d;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.5; ctx.drawImage(FX.glow(col), W / 2 - r * 2.2, my - r * 2.2, r * 4.4, r * 4.4); ctx.restore();
        const md = medallon(17, col, 0); IU.dib(ctx, md, W / 2 - md.width * u / 2 * 1, my - md.height * u / 2, u); const ic = C.k && Util.sign(C.k); if (ic) IU.dib(ctx, ic, W / 2 - 7 * u * 1.5, my - 7 * u * 1.5, u * 1.5);
        IU.titulo(ctx, C.title, W / 2, y, tam, { max: W * 0.86 }); IU.regla(ctx, W / 2, y + tam * d * 0.42, tam * d * 7); if (C.sub) IU.txt(ctx, C.sub, W / 2, y + tam * d * 1.05, Math.max(12, tam * 0.36), { c: '#e0d0b0', al: 'center', max: W * 0.8 }); } }
    ctx.restore();
  }
  // de un piso a otro: la viñeta del mundo que espera y, al lado, la torre con la luz que sube al piso nuevo
  const DARK_PISO = 2.6, DARK_LLAMA = 3, esLlama = T => !!(T.card && /^llama\d\d$/.test(T.card.k || ''));
  function pisoCard(ctx, T, W, H, d, u) {
    const C = T.card, n = parseInt((/\d+/.exec(C.title) || ['1'])[0], 10), w = Object.keys(WORLD_NAME)[clamp(n, 1, 7) - 1], m = Menus.M(), t = T.ph === 'in' ? 9 : T.t, e = 1 - Math.pow(1 - clamp(t / 0.5, 0, 1), 3), v = Menus.vineta(w); Menus.tick();
    const vw = Math.min(W * 0.56, 380 * m * d), vh = vw * 112 / 226, x = W * 0.43 - vw / 2, y = H * 0.47 - vh / 2 + (1 - e) * 14 * d, acc = IU.MUNDO[w];
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.4; ctx.drawImage(FX.glow(acc), x - vw * 0.3, y - vh * 0.5, vw * 1.6, vh * 2); ctx.restore();
    IU.marco(ctx, x - 9 * u, y - 9 * u, vw + 18 * u, vh + 18 * u, { c: acc }); if (v) { ctx.imageSmoothingEnabled = false; const p = 1 + 0.05 * clamp(t / 2.6, 0, 1); ctx.save(); ctx.beginPath(); ctx.rect(x, y, vw, vh); ctx.clip(); ctx.drawImage(v, x - vw * (p - 1) / 2, y - vh * (p - 1) / 2, vw * p, vh * p); const s = Math.max(1, Math.round(vw / 226)), k = clamp(t / 1.6, 0, 1); for (const i of [0, 1]) { const q = G.heroes[i]; if (q && q.spr) { const cam = k < 1 && q.spr.run ? 'run' : 'idle'; IU.heroe(ctx, q.spr, x + vw * (i ? 0.56 : 0.44) + (1 - k) * (i ? 1 : -1) * vw * 0.3, y + vh - (7 + i * 2) * s, 72 * s, { anim: cam, izq: i === 1, f: ((T.t * (cam === 'run' ? 11 : 6) + i * 3) | 0) % q.spr[cam].length }); } } ctx.restore(); }
    const ty = y + vh + 33 * m * d; IU.titulo(ctx, WORLD_NAME[w], x + vw / 2, ty, 25 * m, { sombra: true }); IU.txt(ctx, 'Piso ' + n + ' de 7 · ' + (PISO_LEMA[w] || ''), x + vw / 2, ty + 17 * m * d, 11.5 * m, { c: '#e0d0b0', al: 'center' });
    const sube = clamp((t - 0.5) / 0.8, 0, 1); ctx.save(); Menus.torreMini(ctx, x + vw + 62 * m * d, y - 9 * u, vh + 18 * u, sube >= 1 ? n : n - 1, Math.round(u * 1.7)); ctx.restore();
  }
  const PISO_LEMA = { babilonia: 'los jardines y la puerta azul', egipto: 'la casa de la Esfinge', angkor: 'el templo que se tragó la selva', andes: 'las terrazas sobre las nubes', norte: 'la iglesia en la nieve', persia: 'el jardín de los espejos', cima: 'donde la torre toca las estrellas' };
  // medallón en pixeles: aro de oro (o del color de la señal) con fondo; est: 0 normal · 1 visitado · 2 aquí · 3 importante
  const medallon = (r, col, est) => IU.get('md|' + r + col + est, () => Pix.bake(r * 2 + 3, r * 2 + 3, g => { const c = r + 1.5, k = Col.hex(col), G = i => Pal.c('gold', i); g.fillStyle = Col.str(IU.NEG); g.beginPath(); g.arc(c, c, r + 0.9, 0, TAU); g.fill();
    const a = g.createLinearGradient(0, 0, 0, r * 2); if (est === 2) { a.addColorStop(0, '#fffbe0'); a.addColorStop(1, G(4)); } else if (est === 1) { a.addColorStop(0, G(4)); a.addColorStop(1, G(1)); } else { a.addColorStop(0, Col.str(Col.mix(k, [255, 255, 255], 0.35))); a.addColorStop(1, Col.str(Col.mix(k, IU.NEG, 0.45))); } g.fillStyle = a; g.beginPath(); g.arc(c, c, r, 0, TAU); g.fill();
    g.fillStyle = Col.str(IU.NEG); g.beginPath(); g.arc(c, c, r - 1.7, 0, TAU); g.fill(); const f = g.createLinearGradient(0, 0, 0, r * 2); f.addColorStop(0, est === 1 ? '#6a4a22' : est === 2 ? '#8a5a22' : '#3a2c54'); f.addColorStop(1, est === 1 ? '#342212' : est === 2 ? '#4a2c12' : '#181026'); g.fillStyle = f; g.beginPath(); g.arc(c, c, r - 2.4, 0, TAU); g.fill();
  }, { dither: 0, outline: false, alpha: 120 }));

  /* ---------- el mapa del piso (Tab o tocar «PISO» arriba) ---------- */
  let mapOpen = false, mapT = 0;
  function toggleMap(v) { mapOpen = v == null ? !mapOpen : !!v; mapT = 0; }
  function showMap(sec) { mapT = sec; }
  function mapTick(real) { if (mapT > 0) mapT -= real; }
  function drawMap(ctx) {
    const F = G.floor; if (!F || !F.rows || (!mapOpen && mapT <= 0) || G.trans || G.boonOffer) return;
    const V = Render.V, W = V.Wd, H = V.Hd, d = V.dpr, u = IU.U(), m = Menus.M(), a = mapOpen ? 1 : clamp(mapT / 0.4, 0, 1), T = G.time, acc = IU.MUNDO[F.world];
    const pw = Math.min(W * 0.84, 640 * m * d), ph = Math.min(H * 0.93, 366 * m * d), px = Math.round(W / 2 - pw / 2), py = Math.round(H / 2 - ph / 2);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = a * (mapOpen ? 0.5 : 0.25); ctx.fillStyle = '#07040c'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = a;
    IU.marco(ctx, px, py, pw, ph, { c: acc, alfa: 0.95 }); IU.cresta(ctx, W / 2, py + 3 * u, acc);
    const cw = pw * 0.235, x0 = px + cw, mw = pw - cw * 2, cx = px + pw / 2, rows = F.rows, nR = rows.length, top = py + 49 * m * d, bot = py + ph - 31 * m * d, dy = (bot - top) / (nR - 1), dx = mw * 0.335;
    IU.titulo(ctx, WORLD_NAME[F.world], cx, py + 31 * m * d, 17 * m, { max: mw });
    const path = F.path || [0], P = id => { const n = F.seq[id]; if (n.kind === 'secret') { const k0 = path.indexOf(id), h = P(n.hosts && k0 > 0 && n.hosts.includes(path[k0 - 1]) ? path[k0 - 1] : n.host); return [h[0] + dx * 0.4, h[1] - dy * 0.36]; } if (n.kind === 'sotano') { const h = P(n.host); return [h[0] + dx * 0.3 * n.step, h[1] + dy * 0.5]; } const row = rows[n.row], k = row.length; return [cx + (row.indexOf(id) - (k - 1) / 2) * dx, bot - n.row * dy]; };
    const cur = F.idx, seen = id => path.includes(id);
    const reach = new Set([cur]); { const st = [cur]; while (st.length) { const id = st.pop(); for (const nx of F.seq[id].next || []) if (!reach.has(nx)) { reach.add(nx); st.push(nx); } } }
    // los caminos: hileras de piedritas; las andadas, de oro; desde aquí, corren hacia las puertas que se pueden tomar
    const dots = (x0, y0, x1, y1, c, sz, sp, off) => { const L = Math.hypot(x1 - x0, y1 - y0), n = Math.floor(L / sp); ctx.fillStyle = c; for (let k = 0; k < n; k++) { const t = (k + (off || 0)) / n; if (t < 0.02 || t > 0.98) continue; ctx.fillRect(Math.round((x0 + (x1 - x0) * t) / u) * u, Math.round((y0 + (y1 - y0) * t) / u) * u, sz, sz); } };
    for (const n of F.seq) { if (HIDDEN[n.kind] && !seen(n.id)) continue; const [xa, ya] = P(n.id);
      for (const id of n.next) { if (HIDDEN[F.seq[id].kind] && !seen(id)) continue; const [x1, y1] = P(id), k0 = path.indexOf(n.id), walked = seen(n.id) && seen(id) && path[k0 + 1] === id;
        if (walked) { dots(xa, ya, x1, y1, '#2a1408', 3 * u, 4 * u, 0); dots(xa, ya, x1, y1, '#ffd36a', 2 * u, 4 * u, 0); } else if (n.id === cur) dots(xa, ya, x1, y1, '#fff0c0', 2 * u, 7 * u, (T * 1.6) % 1); else dots(xa, ya, x1, y1, reach.has(n.id) ? 'rgba(206,184,226,0.75)' : 'rgba(120,104,140,0.3)', u, 4 * u, 0); } }
    // las salas
    const pr = preso(F), imp = n => (n.kind === 'meet' && n.role === 'prisionero' && pr.oficio) || n.kind === 'fortuna' || n.kind === 'reto' || n.kind === 'ambulante';
    for (const n of F.seq) { if (HIDDEN[n.kind] && !seen(n.id)) continue; const [x, y] = P(n.id), on = n.id === cur, was = seen(n.id), ok = reach.has(n.id) || was, k = doorKind(n), col = Util.SIGN_COL[n.ev || k] || '#ffffff', big = on || n.kind === 'boss' || n.kind === 'camp', r = big ? 12 : 10;
      ctx.globalAlpha = a * (ok ? 1 : 0.32); if (ok && (on || (imp(n) && !was) || n.kind === 'boss')) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * (on ? 0.65 : 0.4) * (0.75 + 0.25 * Math.sin(T * 4 + n.id)); const g2 = r * u * 2.6; ctx.drawImage(FX.glow(on ? '#ffe9b0' : col), x - g2, y - g2, g2 * 2, g2 * 2); ctx.restore(); }
      const c = medallon(r, col, on ? 2 : was ? 1 : 0); IU.dib(ctx, c, x - c.width * u / 2, y - c.height * u / 2, u);
      const ic = n.kind === 'fight' && n.reward && Render.rewIcon ? Render.rewIcon(n.reward) : Util.sign(k); IU.dib(ctx, ic, x - 7 * u, y - 7 * u, u);
      if (n.ev) { const e = Util.sign(n.ev); IU.dib(ctx, e, x + r * u * 0.35, y - r * u - 5 * u, u); }
      if (ok && !was && imp(n)) { const s = n.kind === 'meet' ? pr.name.split(',')[0] : n.kind === 'fortuna' ? 'La Viajera' : n.kind === 'reto' ? 'Reto' : 'Yusuf'; IU.txt(ctx, s, x, y + r * u + 9.5 * m * d, 8.5 * m, { c: '#ffe9a8', al: 'center', max: dx * 1.05 }); } }
    ctx.globalAlpha = a;
    // a la izquierda: qué es cada señal · a la derecha: en qué piso van y lo que no se pueden perder aquí
    const kinds = ['fight', 'shop', 'shrine', 'treasure', 'traps', 'meet', 'preso', 'rest', 'reto', 'ambulante', 'fortuna'].filter(k => F.seq.some(n => doorKind(n) === k)).concat(['secret', 'sotano'].filter(k => path.some(i => F.seq[i] && F.seq[i].kind === k))), ly = Math.min(20 * m * d, (bot - top + 10 * d) / kinds.length), LX = px + 17 * u;
    kinds.forEach((k, i) => { const y = top - 2 * m * d + i * ly; IU.dib(ctx, Util.sign(k), LX, y - 9 * u, u); IU.txt(ctx, LUGAR[k], LX + 18 * u, y + 1 * d, 9.5 * m, { c: '#d8c8e0', max: cw - 30 * u }); });
    const rx = px + pw - cw * 0.5; Menus.torreMini(ctx, rx, top - 6 * m * d, 76 * m * d, F.n, u); IU.txt(ctx, 'Piso ' + F.n + ' de 7', rx, top + 88 * m * d, 11 * m, { c: '#ffe9a8', al: 'center' });
    const N = [], ev = F.seq.find(n => n.ev); if (pr.oficio && F.seq.some(n => doorKind(n) === 'preso' && reach.has(n.id))) N.push(['preso', 'Hay alguien preso']); if (ev && reach.has(ev.id)) N.push([ev.ev, { eclipse: 'Un eclipse', festival: 'Un festival', tormenta: 'Una tormenta' }[ev.ev]]);
    for (const [k, s] of [['fortuna', 'La Viajera'], ['reto', 'Sala de reto'], ['ambulante', 'Mercader raro']]) if (F.seq.some(n => n.kind === k && reach.has(n.id) && !seen(n.id))) N.push([k, s]);
    if (N.length) { IU.regla(ctx, rx, top + 101 * m * d, cw * 0.8); IU.txt(ctx, 'En este piso', rx, top + 117 * m * d, 9 * m, { c: '#a892bc', al: 'center' }); N.slice(0, 4).forEach(([k, s], i) => { const y = top + (134 + i * 20) * m * d, X = px + pw - cw + 5 * u; IU.dib(ctx, Util.sign(k), X, y - 9 * u, u); IU.txt(ctx, s, X + 17 * u, y, 9.5 * m, { c: Util.SIGN_COL[k], max: cw - 34 * u }); }); }
    if (mapOpen) IU.txt(ctx, Hud.touch ? 'Toca para cerrar' : 'Tab: cerrar', px + pw - 17 * u, py + ph - 15 * u, 9 * m, { c: '#a892bc', al: 'right' });
    ctx.restore();
  }
  const mapHit = (x, y) => { if (!mapOpen) return false; mapOpen = false; void x; void y; return true; };

  /* =====================================================================
     ESTADO (en línea y partidas guardadas)
     ===================================================================== */
  function state() { return { u: RS.u.slice(), s: RS.say }; }
  function applyState(st) {
    if (!st || !Array.isArray(st.u)) return; const Rm = R(); if (!Rm) return;
    const was = RS.u.slice(); RS.u = st.u.slice(0, Math.max(RS.u.length, st.u.length)); if ('s' in st) RS.say = st.s;
    if (Rm.crack && RS.u[Rm.crack.slot] >= 2 && !(was[Rm.crack.slot] >= 2)) openSecret(Rm.crack, false);
  }
  function saveData() { const F = G.floor; return { semilla: F.seed, camino: (F.path || []).slice(-40), llaves: G.keys || 0, rescatados: G.rescued || [], herrero: !!G.herrero, sala: RS.u.slice() }; }
  function load(save, F) {
    G.keys = (save && save.llaves) || 0; G.rescued = (save && Array.isArray(save.rescatados) ? save.rescatados : []).slice(-3); G.herrero = !!(save && save.herrero);
    if (!save) return; if (!save.semilla) { F.idx = legacy(F, save.idx || 0); F.path = [0]; if (F.idx) F.path.push(F.idx); return; }
    if (Array.isArray(save.camino)) F.path = save.camino.filter(i => F.seq[i]); pending = { idx: save.idx || 0, u: save.sala };
  }
  // la máquina, sin criaturas: sigue a su compañero (en las trampas espera en la entrada)
  function aiIdle(h, o) {
    if (G.demo || !R() || !R().node) return null; const Rm = R();
    if (Rm.traps) { const tx = RW / 2 + (h.id ? 22 : -22), ty = R().bounds[3] - 24, dx = tx - h.x, dy = ty - h.y, l = Math.hypot(dx, dy); return l < 8 ? [0, 0] : [dx / l, dy / l]; }
    if (o.down || G.ctrl[o.id] !== 'human') return null;
    const tx = o.x - (o.face || 1) * 34, ty = o.y + 10, dx = tx - h.x, dy = ty - h.y, l = Math.hypot(dx, dy); return l < 18 ? [0, 0] : [dx / l * Math.min(1, l / 60), dy / l * Math.min(1, l / 60)];
  }
  // (si caen los dos: Llamas, 07zb)
  Object.assign(Game, { doorStep, transWalk, transBounds, roomStep: step, interact, aiIdle, startSpecial: start, arrive });
  return { recordar(idx, u) { pending = { idx, u }; }, guardaSala, plan, legacy, lugar, furnish, slot, inter, start, step, cosmetic, nearInter, interact, doorStep, arrive, place, transWalk, transBounds, heroAlpha, heroClip, drawLow, glow, drawDarts, drawTop, drawTrans, drawMap, doorKind, preso, EV_LAB, toggleMap, showMap, mapTick, mapHit, state, applyState, saveData, load, aiIdle, cardFor, trapAhead, KN, LUGAR, PH,
    get mapOpen() { return mapOpen; }, get RS() { return RS; } };
})();
