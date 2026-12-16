/* =========================================================================
   EL EQUIPO (fase 8) — cada héroe arma su equipo pieza por pieza.
   Siete espacios: arma, cabeza, pecho, capa, guantes, botas y amuleto (el
   amuleto no se dibuja: es un brillo). Cada pieza tiene una rareza (común,
   rara, épica, legendaria, mítica: los colores del vestidor de GameHub), un
   efecto pequeño y claro, y un juego: tres piezas del mismo juego dan un bono.
   Mejoras en la forja: hasta dos (cada una sube el efecto un 25 %).
   Estado por héroe: G.eq[i] (puesto, por espacio), G.bag[i] (mochila de 8) y
   G.baul[i] (baúl del campamento). G.gear (lo que dibuja Hero.get y viaja en
   línea) sale de lo puesto: 1 si hay pieza, 2 si es mítica.
   De dónde salen: cofres, mercader, sótanos, jefes (las piezas de su juego;
   la mejor rareza solo si nadie cayó en la pelea) y la forja.
   ========================================================================= */
const Equipo = (() => {
  const G = Game.G;
  const SLOTS = ['weapon', 'head', 'chest', 'cape', 'hands', 'feet', 'amulet'];
  const DRAWN = ['weapon', 'head', 'chest', 'cape', 'hands', 'feet'];
  const RAR = [
    { n: 'Común', c: '#b4c3d8', c2: '#6f819c' }, { n: 'Rara', c: '#53b0ff', c2: '#1e62d6' }, { n: 'Épica', c: '#c574ff', c2: '#7a2ad8' },
    { n: 'Legendaria', c: '#ffc53d', c2: '#e2780f' }, { n: 'Mítica', c: '#ff6fd8', c2: '#5a8dff' } ];
  const WEAPON = { guard: 'Lanza', arch: 'Arco', alch: 'Frascos', dancer: 'Espadas' };
  const NOUN = { head: 'Casco', chest: 'Peto', cape: 'Capa', hands: 'Guantes', feet: 'Botas', amulet: 'Amuleto' };
  // los juegos: tres piezas del mismo dan su bono
  const SET = {
    lamassu: { n: 'del Lamassu', bono: '+15 % de daño', names: { head: 'Yelmo coronado', chest: 'Coraza de bronce alado', cape: 'Capa de alas de bronce', hands: 'Brazales del toro', feet: 'Botas de pezuña', amulet: 'Sello de Lagash' } },
    esfinge: { n: 'de la Esfinge', bono: 'Los críticos curan un poco', names: { head: 'Tocado de la Esfinge', chest: 'Pechera de la Esfinge', cape: 'Manto de arena', hands: 'Garras de la Esfinge', feet: 'Sandalias del desierto', amulet: 'Ojo de Horus' } },
    naga: { n: 'de la Naga', bono: '+20 % de daño a los jefes', names: { head: 'Capucha de cobra', chest: 'Escamas de jade', cape: 'Capa de escamas', hands: 'Brazales de la Naga', feet: 'Botas de la serpiente', amulet: 'Perla del cenote' } },
    amaru: { n: 'del Amaru', bono: 'Cada cinco golpes, uno quema o congela', names: { head: 'Corona de plumas del Amaru', chest: 'Escamas de fuego', cape: 'Manto de escamas de hielo', hands: 'Garras del Amaru', feet: 'Botas de la quebrada', amulet: 'Escama del arcoíris' } },
    lobo: { n: 'del Gran Lobo', bono: 'Junto al compañero recibes 15 % menos daño', names: { head: 'Yelmo de colmillos', chest: 'Piel de invierno', cape: 'Capa de la ventisca', hands: 'Garras de Fenrir', feet: 'Botas de la nieve honda', amulet: 'Colmillo de Fenrir' } },
    simurgh: { n: 'de la Simurgh', bono: 'Tus críticos pegan 25 % más', names: { head: 'Corona de plumas de fuego', chest: 'Peto de plumas de cristal', cape: 'Capa de la Simurgh', hands: 'Guantes de garra de león', feet: 'Botas del jardín', amulet: 'Pluma de la Simurgh' } },
    arquitecto: { n: 'del Arquitecto', bono: '+10 % de daño y −10 % de daño recibido', names: { head: 'Gorro de Gudea', chest: 'Manto de diorita', cape: 'Capa del plano', hands: 'Guantes del constructor', feet: 'Sandalias de la Cima', amulet: 'Piedra angular' } },
    jardines: { n: 'de los jardines', bono: '+8 % de velocidad', names: {} },
    nilo: { n: 'del Nilo', bono: '−10 % de daño recibido', names: {} },
    selva: { n: 'de la selva', bono: 'Se recupera vida poco a poco', names: {} },
    puna: { n: 'de la puna', bono: 'La rodada llega 12 % más lejos', names: {} },
    fiordo: { n: 'del fiordo', bono: '+15 % de daño a los congelados y mojados', names: {} },
    paraiso: { n: 'del paraíso', bono: 'Tus críticos pegan 10 % más', names: {} },
    astral: { n: 'astral', bono: '+5 % de daño y −5 % de daño recibido', names: {} },
  };
  const WORLD_SET = { babilonia: 'jardines', egipto: 'nilo', angkor: 'selva', andes: 'puna', norte: 'fiordo', persia: 'paraiso', cima: 'astral' };
  // de qué mundo es cada juego (su aspecto y su rasgo)
  const SET_WORLD = { lamassu: 'babilonia', jardines: 'babilonia', esfinge: 'egipto', nilo: 'egipto', naga: 'angkor', selva: 'angkor', amaru: 'andes', puna: 'andes', lobo: 'norte', fiordo: 'norte', simurgh: 'persia', paraiso: 'persia', arquitecto: 'cima', astral: 'cima' };
  /* los tipos de arma de cada oficio (07-game: Game.WT) y cómo se juega cada uno */
  const WNAME = { guard: ['Lanza', 'Tridente', 'Alabarda', 'Guadaña'], arch: ['Arco', 'Arco largo', 'Ballesta', 'Arco escita'], alch: ['Frascos', 'Incensario', 'Cerbatana', 'Ánforas'], dancer: ['Espadas', 'Chakrams', 'Abanicos', 'Urumi'] };
  const WHOW = {
    guard: ['Estocada larga y recta', 'Pega más ancho; el golpe fuerte arrastra y frena', 'Lenta y pesada; el golpe fuerte parte el piso', 'Barre a los lados y atrás; cada muerte te cura'],
    arch: ['Rápido; si cargas, atraviesa', 'Más lento y más fuerte; cada flecha atraviesa a uno', 'Virotes que empujan; recarga cada tres; no carga', 'Tres flechas en abanico (cargado, cinco)'],
    alch: ['Frascos de veneno en arco', 'De cerca: deja humo que frena y ciega', 'Dardos rápidos que envenenan', 'Ánforas lentas: golpe y charco grandes'],
    dancer: ['Combos rápidos; el fuerte, en círculo', 'Aros que van y vuelven (el fuerte lanza dos)', 'Ráfagas que empujan; el fuerte, en círculo', 'Hoja látigo de gran alcance; el fuerte, en círculo'] };
  /* el rasgo de cada mundo: toda pieza trae el de donde salió (las fundidas, hasta dos) */
  const TRAIT = {
    babilonia: { n: 'Fuego de Ishtar', t: '1 de cada 8 golpes quema' }, egipto: { n: 'Arena del desierto', t: 'Al rodar, ciegas a los de al lado' },
    angkor: { n: 'Raíz de la selva', t: '1 de cada 8 golpes enreda' }, andes: { n: 'Viento de la puna', t: 'La rodada llega 15 % más lejos' },
    norte: { n: 'Escarcha del norte', t: '1 de cada 8 golpes congela' }, persia: { n: 'Luz del jardín', t: '+12 % de daño en los críticos' },
    cima: { n: 'Estrellas de la Cima', t: '+6 % de daño, −4 % de daño recibido' } };
  const worldOf = it => (it && (it.w || SET_WORLD[it.set])) || 'babilonia';
  const traitsOf = it => (it && Array.isArray(it.tr) && it.tr.length ? it.tr : [worldOf(it)]).filter(k => TRAIT[k]);
  // efecto de cada espacio: valor base (rareza común, sin mejoras) y cómo se lee
  const FX_ = {
    weapon: { b: 0.06, t: v => `+${pc(v)} % de daño` },
    head: { b: 0.1, t: v => `+${pc(v)} % de daño en los críticos` },
    chest: { b: 0.04, t: v => `−${pc(v)} % de daño recibido` },
    cape: { b: 0.06, t: v => `Esquive ${pc(v)} % más largo y más seguido` },
    hands: { b: 0.05, t: v => `Especial ${pc(v)} % más seguido` },
    feet: { b: 0.03, t: v => `+${pc(v)} % de velocidad` },
    amulet: { b: 0.04, t: v => `Al despejar una sala: +${pc(v)} % de vida` },
  };
  const pc = v => Math.round(v * 100);
  const val = it => (it ? FX_[it.slot].b * (1 + 0.5 * it.rar) * (1 + 0.25 * (it.lvl || 0)) : 0);
  let seq = 0;
  const newId = () => 'e' + Date.now().toString(36).slice(-5) + (seq++).toString(36);
  function name(it, kind) { const S = SET[it.set] || SET.jardines; if (it.slot === 'weapon') return ((WNAME[kind] || [])[it.wt | 0] || WEAPON[kind] || 'Arma') + ' ' + S.n; return S.names[it.slot] || NOUN[it.slot] + ' ' + S.n; }
  function make(set, slot, rar, wt) { const w = SET_WORLD[set] || (G.floor && G.floor.world) || 'babilonia', it = { id: newId(), slot, set, rar: clamp(rar | 0, 0, 4), lvl: 0, w, tr: [w] }; if (slot === 'weapon') it.wt = wt | 0; return it; }
  const howOf = (it, kind) => (it && it.slot === 'weapon' ? (WHOW[kind] || [])[it.wt | 0] || '' : '');
  const desc = it => FX_[it.slot].t(val(it));
  /* ---------- estado ---------- */
  function ensure() { for (const k of ['eq', 'bag', 'baul']) if (!Array.isArray(G[k]) || G[k].length !== 2) G[k] = k === 'eq' ? [{}, {}] : [[], []]; }
  function sync(i) { // lo puesto → lo que se dibuja
    ensure(); const eq = G.eq[i], g = {}, look = {}; for (const s of DRAWN) if (eq[s]) { g[s] = eq[s].rar >= 4 ? 2 : 1; const w = worldOf(eq[s]); if (g[s] === 1 && w !== 'babilonia') look[s] = w; }
    if (eq.weapon && eq.weapon.wt) g.wt = eq.weapon.wt | 0; if (Object.keys(look).length) g.look = look; // (el aspecto del mundo de cada pieza)
    const tj = G.tej && G.tej[i]; if (tj && tj.t) g.dye = tj.t; if (tj && tj.p) g.weave = tj.p; // (el tinte y el tejido de la tejedora)
    G.gear[i] = g; const h = G.heroes[i]; if (h) h.spr = Hero.get(h.kind, i, g);
  }
  // partidas de antes de la fase 8: cada nivel de G.gear se vuelve una pieza
  function fromGear(gear) {
    const SETOF = { weapon: 'lamassu', head: 'esfinge', chest: 'esfinge', cape: 'naga', hands: 'naga', feet: 'jardines' }, eq = {};
    for (const s of DRAWN) { const t = (gear || {})[s] | 0; if (t > 0) eq[s] = make(SETOF[s], s, t >= 2 ? 4 : 1); }
    return eq;
  }
  function load(save) {
    G.eq = [{}, {}]; G.bag = [[], []]; G.baul = [[], []]; G.vencidos = (save && Array.isArray(save.vencidos) ? save.vencidos : []).filter(k => SET[k]);
    if (save && Array.isArray(save.eq)) { G.eq = save.eq.map(e => Object.assign({}, e || {})); G.bag = (save.mochila || [[], []]).map(b => (Array.isArray(b) ? b.slice(0, 8) : [])); G.baul = (save.baul || [[], []]).map(b => (Array.isArray(b) ? b.slice() : [])); }
    else if (save && Array.isArray(save.gear)) G.eq = save.gear.map(fromGear);
    ensure(); for (const i of [0, 1]) sync(i);
  }
  const saveData = () => ({ eq: G.eq, mochila: G.bag, baul: G.baul, vencidos: G.vencidos || [] });
  /* ---------- dar una pieza ---------- */
  // se pone sola si el espacio está vacío o la nueva es mejor; lo que sale va a la mochila (llena: al baúl)
  // de dónde sale el próximo regalo (el que da: mercader, cofre, escriba…), para que la luz vuele de ahí al héroe
  Game.giftFrom = (x, y) => { G.giftFrom = { x, y, t: G.time }; };
  function give(i, it, from) {
    ensure(); const h = G.heroes[i], cur = G.eq[i][it.slot];
    let put = !cur || ((it.slot !== 'weapon' || (it.wt | 0) === (cur.wt | 0)) && (it.rar > cur.rar || (it.rar === cur.rar && (it.lvl || 0) > (cur.lvl || 0))));
    if (put) { G.eq[i] = Object.assign({}, G.eq[i], { [it.slot]: it }); if (cur) stash(i, cur); sync(i); }
    else stash(i, it);
    G.itemCard = { it, who: i, t: 0, put, kind: h ? h.kind : 'guard' };
    if (h) { const col = RAR[it.rar].c; FX.text(h.x, h.y - 80, put ? '¡NUEVA PIEZA!' : '+1 A LA MOCHILA', col, true);
      const gf = G.giftFrom && G.time - G.giftFrom.t < 1.5 ? G.giftFrom : null; FX.play('gift', { x: Math.round(h.x), y: Math.round(h.y), x0: gf ? Math.round(gf.x) : null, y0: gf ? Math.round(gf.y) : null, k: 'item', r: it.rar }); }
    void from; return put;
  }
  function stash(i, it) { if (G.bag[i].length < 8) G.bag[i].push(it); else G.baul[i].push(it); }
  // rareza al azar según de dónde sale (pesos de común → mítica) y el piso
  const SRC = { cofre: [50, 40, 9, 1, 0], llave: [0, 55, 35, 10, 0], mercader: [0, 70, 26, 4, 0], premio: [35, 45, 17, 3, 0], sotano: [0, 0, 60, 34, 6], reliquia: [0, 20, 55, 25, 0], escriba: [0, 80, 20, 0, 0] };
  function roll(src) {
    let w = (SRC[src] || SRC.premio).slice(); const n = G.floor ? G.floor.n : 1; if (Game.lootBias) w = Game.lootBias(w); /* las maldiciones: mejor botín; y más arriba, mejores piezas */ if (n > 1) { w[0] = Math.max(0, w[0] - 12 * (n - 1)); w[2] += 6 * (n - 1); w[3] += 3 * (n - 1); }
    const tot = w.reduce((a, b) => a + b, 0); let r = rnd() * tot; for (let k = 0; k < 5; k++) { r -= w[k]; if (r < 0) return k; } return 1;
  }
  function drop(i, src, set, slot) {
    const world = G.floor ? G.floor.world : 'babilonia'; set = set || WORLD_SET[world] || 'jardines';
    if (!slot) { const empty = SLOTS.filter(s => !G.eq[i][s]); slot = empty.length && rnd() < 0.55 ? pick(empty) : pick(SLOTS); }
    return give(i, make(set, slot, roll(src), slot === 'weapon' && rnd() < 0.3 ? 1 + Math.floor(rnd() * 3) : 0), src);
  }
  // los jefes: una pieza de su juego a cada uno; si nadie cayó, la mejor
  function bossDrop(set) {
    const src = G.foes.find(e => e.boss && !e.inert) || G.foes.find(e => e.boss); if (src) Game.giftFrom(src.x, src.y - 60); // las piezas salen del jefe vencido
    const clean = !G.bossFall; G.vencidos = Array.from(new Set((G.vencidos || []).concat([set])));
    for (const i of [0, 1]) { const have = SLOTS.filter(s => G.eq[i][s] && G.eq[i][s].set === set), free = SLOTS.filter(s => !have.includes(s)), slot = pick(free.length ? free : SLOTS);
      const nc = Game.curseN ? Game.curseN() : 0, rar = clean ? (rnd() < 0.25 + 0.1 * nc ? 4 : 3) : nc && rnd() < 0.12 * nc ? 3 : rnd() < 0.5 ? 1 : 2; give(i, make(set, slot, rar, slot === 'weapon' && G.eq[i].weapon ? G.eq[i].weapon.wt | 0 : 0), 'jefe'); } // (con maldiciones, mejor)
    if (clean) G.banner = { s: '¡SIN CAER NI UNA VEZ! · PIEZAS DE GRAN RAREZA', t: 0, life: 2.6 };
  }
  /* ---------- efectos ---------- */
  const eqOf = h => (G.eq && G.eq[h.id]) || {};
  const v = (h, s) => val(eqOf(h)[s]);
  const setCount = (h, set) => SLOTS.filter(s => eqOf(h)[s] && eqOf(h)[s].set === set).length;
  const hasSet = (h, set) => setCount(h, set) >= 3;
  const prevDmg = Game.dmgMod;
  Game.dmgMod = (e, from, amt, opts) => { amt = prevDmg ? prevDmg(e, from, amt, opts) : amt; if (from.id !== 0 && from.id !== 1) return amt;
    let m = 1 + v(from, 'weapon'); if (hasSet(from, 'lamassu')) m += 0.15; if (hasSet(from, 'arquitecto')) m += 0.1; if (e.boss && hasSet(from, 'naga')) m += 0.2; return amt * m; };
  // el juego del Amaru: cada cinco golpes, uno quema (o congela, uno sí y uno no)
  const prevOnHit = Game.onHit;
  Game.onHit = (e, from, opts, amt) => { if (prevOnHit) prevOnHit(e, from, opts, amt);
    if (e && e.state !== 'die' && !e.inert && typeof Dones !== 'undefined' && hasSet(from, 'amaru')) { from.amaruN = (from.amaruN || 0) + 1; if (from.amaruN % 5 === 0) Dones.apply(e, from.amaruN % 10 ? 'quemado' : 'congelado', from); } };
  const prevCrit = Game.critMul; // (solo se pide en un crítico: ahí cura el juego de la Esfinge)
  Game.critMul = h => { if (hasSet(h, 'esfinge') && !h.down) h.hp = Math.min(1, h.hp + 0.007); return (prevCrit ? prevCrit(h) : 1) * (1 + v(h, 'head')) * (hasSet(h, 'simurgh') ? 1.25 : 1); };
  Game.hurtMod = (h, amt) => { const o = G.heroes[1 - h.id]; return amt * (1 - v(h, 'chest')) * (hasSet(h, 'nilo') ? 0.9 : 1) * (hasSet(h, 'lobo') && o && !o.down && dist(h, o) < 60 ? 0.85 : 1) * (hasSet(h, 'arquitecto') ? 0.9 : 1); };
  // los rasgos de los mundos (cuántas piezas puestas lo traen)
  const tcount = (h, w) => { let n = 0; for (const s of SLOTS) { const it = eqOf(h)[s]; if (it && traitsOf(it).includes(w)) n++; } return n; };
  const prevHit2 = Game.onHit;
  Game.onHit = (e, from, opts, amt) => { if (prevHit2) prevHit2(e, from, opts, amt);
    if (!e || e.state === 'die' || e.inert || typeof Dones === 'undefined' || (from.id !== 0 && from.id !== 1) || opts.noHook || opts.tiny) return;
    for (const [w, st] of [['babilonia', 'quemado'], ['angkor', 'enredado'], ['norte', 'congelado']]) { const n = tcount(from, w); if (n && rnd() < n / 8) { Dones.apply(e, st, from); break; } } };
  const prevEv = Game.onEvent;
  Game.onEvent = (k, h) => { if (prevEv) prevEv(k, h);
    if (k === 'esquive' && h && tcount(h, 'egipto')) { let hit = 0; for (const e of Game.crowd(h.x, h.y, 46)) if (!e.boss) { e.st = e.st || {}; e.st.cegado = Math.max(e.st.cegado || 0, 1); hit++; }
      FX.burst(h.x, h.y, 4, 10, ['#e8c890', '#f4e0b0', '#c8a060'], 70, { g: 120 }); if (hit) FX.text(h.x, h.y - 66, '¡ARENA!', '#f4e0b0'); } };
  const prevDmg2 = Game.dmgMod;
  Game.dmgMod = (e, from, amt, opts) => { amt = prevDmg2 ? prevDmg2(e, from, amt, opts) : amt; if (from.id !== 0 && from.id !== 1) return amt;
    let m = 1 + 0.06 * tcount(from, 'cima') + (hasSet(from, 'astral') ? 0.05 : 0); if (hasSet(from, 'fiordo') && e.st && (e.st.congelado > 0 || e.st.mojado > 0)) m += 0.15; return amt * m; };
  const prevCrit2 = Game.critMul;
  Game.critMul = h => (prevCrit2 ? prevCrit2(h) : 1) * (1 + 0.12 * tcount(h, 'persia')) * (hasSet(h, 'paraiso') ? 1.1 : 1);
  const prevHurt2 = Game.hurtMod;
  Game.hurtMod = (h, amt) => (prevHurt2 ? prevHurt2(h, amt) : amt) * (1 - 0.04 * tcount(h, 'cima')) * (hasSet(h, 'astral') ? 0.95 : 1);
  Game.dodgeMod = h => (1 + v(h, 'cape')) * (1 + 0.15 * tcount(h, 'andes')) * (hasSet(h, 'puna') ? 1.12 : 1);
  Game.spcdMod = h => 1 / (1 + v(h, 'hands'));
  const prevSpd = Game.heroSpd;
  Game.heroSpd = h => (prevSpd ? prevSpd(h) : 1) * (1 + v(h, 'feet')) * (hasSet(h, 'jardines') ? 1.08 : 1);
  const prevClear = Game.onCleared;
  Game.onCleared = () => { if (prevClear) prevClear(); for (const h of G.heroes) { const a = v(h, 'amulet'); if (a > 0 && !h.down && h.hp < 1) { h.hp = Math.min(1, h.hp + a); FX.text(h.x, h.y - 60, '+' + pc(a) + ' % VIDA', '#ff9a9a'); } } };
  function tick(real) { // la selva: vida poco a poco
    if (!G.floor || G.demo) return; for (const h of G.heroes) if (!h.down && h.hp < 1 && !G.cleared && hasSet(h, 'selva')) h.hp = Math.min(1, h.hp + real * 0.004);
    if (G.itemCard) { G.itemCard.t += real; if (G.itemCard.t > 3.2) G.itemCard = null; }
  }
  /* ---------- tarjeta de la pieza nueva (arriba, unos segundos) ---------- */
  function drawCard(ctx) {
    const C = G.itemCard; if (!C || G.trans || G.boonOffer) return; const it = C.it, V = Render.V, d = V.dpr, W = V.Wd, u = IU.U(), m = Menus.M();
    const a = Math.min(1, C.t / 0.2, (3.2 - C.t) / 0.4), R = RAR[it.rar], w = Math.min(W * 0.56, 330 * m * d), h = 66 * m * d, x = W / 2 - w / 2, y = 74 * m * d - (1 - Math.min(1, C.t / 0.25)) * 20 * d;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(a, 0, 1); IU.placa(ctx, x, y, w, h, { c: R.c, on: 1 }); const s = h - 20 * u, X = x + 10 * u; IU.hueco(ctx, X, y + 10 * u, s, s, { c: R.c, lleno: 1 });
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.5 + 0.2 * Math.sin(C.t * 6); ctx.drawImage(FX.glow(R.c), X - s * 0.3, y + 10 * u - s * 0.3, s * 1.6, s * 1.6); ctx.restore();
    const ic = iconOf(it, C.kind), sc = Math.max(1, Math.floor((s - 4 * u) / ic.width)); ctx.imageSmoothingEnabled = false; ctx.drawImage(ic, Math.round(X + s / 2 - ic.width / 2 * sc), Math.round(y + h / 2 - ic.height / 2 * sc), ic.width * sc, ic.height * sc);
    const tx = X + s + 8 * u, MW = x + w - tx - 10 * u; IU.titulo(ctx, name(it, C.kind) + (it.lvl ? ' +' + it.lvl : ''), tx, y + 26 * m * d, 14 * m, { al: 'left', max: MW, rampa: ['plata', 'celeste', 'morado', 'oro', 'rosa'][it.rar] || 'oro' });
    IU.txt(ctx, desc(it), tx, y + 41 * m * d, 10.5 * m, { c: '#f0e6cc', max: MW }); IU.txt(ctx, `${R.n} · ${Game.PCOL[C.who].name} · ${C.put ? 'puesta' : 'a la mochila'} · ✦ ${traitsOf(it).map(k => TRAIT[k].n).join(' + ')}`, tx, y + 54 * m * d, 9.5 * m, { c: '#b8a4c8', max: MW });
    ctx.restore();
  }
  // íconos: el de cada pieza (Iconos: por tipo de arma y por mundo) y el genérico de cada espacio (16×16)
  const iconOf = (it, kind) => (typeof Iconos !== 'undefined' && Iconos.of(it, kind)) || icon(it.slot);
  const icons = {};
  function icon(slot) {
    if (icons[slot]) return icons[slot]; const C = (n, i) => Pal.c(n, i);
    return (icons[slot] = Pix.bake(16, 16, g => { g.translate(8, 8);
      if (slot === 'weapon') { g.rotate(-0.8); g.fillStyle = C('wood', 3); g.fillRect(-7, -1, 11, 2); g.fillStyle = C('steel', 4); g.beginPath(); g.moveTo(4, -3); g.lineTo(8, 0); g.lineTo(4, 3); g.closePath(); g.fill(); }
      else if (slot === 'head') { g.fillStyle = C('gold', 4); g.beginPath(); g.arc(0, 1, 6, PI, TAU); g.fill(); g.fillRect(-6, 1, 12, 3); g.fillStyle = C('crimson', 3); g.fillRect(-1, -8, 2, 4); }
      else if (slot === 'chest') { g.fillStyle = C('steel', 3); g.beginPath(); g.moveTo(-6, -5); g.lineTo(6, -5); g.lineTo(5, 6); g.lineTo(-5, 6); g.closePath(); g.fill(); g.fillStyle = C('gold', 4); g.fillRect(-1, -4, 2, 9); }
      else if (slot === 'cape') { g.fillStyle = C('crimson', 3); g.beginPath(); g.moveTo(-4, -6); g.lineTo(4, -6); g.lineTo(7, 7); g.lineTo(-7, 7); g.closePath(); g.fill(); g.fillStyle = C('gold', 4); g.fillRect(-4, -6, 8, 2); }
      else if (slot === 'hands') { g.fillStyle = C('leather', 3); g.fillRect(-5, -4, 8, 9); g.fillRect(3, -2, 3, 4); g.fillStyle = C('gold', 4); g.fillRect(-5, 3, 8, 2); }
      else if (slot === 'feet') { g.fillStyle = C('leather', 3); g.fillRect(-4, -6, 5, 10); g.fillRect(-4, 2, 9, 4); g.fillStyle = C('gold', 4); g.fillRect(-4, -1, 5, 1); }
      else { g.strokeStyle = C('gold', 4); g.lineWidth = 1; g.beginPath(); g.arc(0, -3, 4, PI * 0.15, PI * 0.85, true); g.stroke(); g.fillStyle = C('lapis', 4); g.beginPath(); g.arc(0, 3, 3.5, 0, TAU); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(-1, 1, 2, 2); }
    }, { pal: Pal.set('wood', 'steel', 'gold', 'crimson', 'leather', 'lapis').concat([[255, 255, 255]]), dither: 0, outline: 'dark' }));
  }
  /* =====================================================================
     LA PANTALLA DE EQUIPO — el héroe grande en el medio, sus siete espacios a
     los lados, y la mochila o el baúl a la derecha. Tocar una pieza la
     muestra puesta en el héroe y dice qué cambia; PONER, QUITAR o moverla
     entre mochila y baúl. Teclado: WASD/flechas para moverse, J/1 para usar,
     K/2 cambia mochila↔baúl, L/3 o Esc cierra.
     En línea cada quien abre la suya; lo que hace se le pide al anfitrión.
     ===================================================================== */
  let UI = null; // { who, sel: {k:'eq'|'bag'|'baul', i}, tab: 'bag'|'baul', page, t }
  const isOpen = () => !!UI;
  function open(who) { ensure(); if (typeof Torre !== 'undefined') { Torre.toggleMap(false); Torre.showMap(0); } G.itemCard = null; UI = { who, sel: { k: 'eq', i: 0 }, tab: 'bag', page: 0, t: 0 }; }
  function close() { UI = null; FUI = null; }
  const listOf = (i, k) => (k === 'bag' ? G.bag[i] : k === 'baul' ? G.baul[i] : null);
  // las acciones (en el anfitrión o sin red)
  function act(i, op, k, idx) {
    ensure(); const eq = G.eq[i];
    if (op === 'poner') { const L = listOf(i, k); const it = L && L[idx]; if (!it) return; const cur = eq[it.slot]; G.eq[i] = Object.assign({}, eq, { [it.slot]: it }); if (cur) L[idx] = cur; else L.splice(idx, 1); }
    else if (op === 'quitar') { const it = eq[k]; if (!it) return; const e2 = Object.assign({}, eq); delete e2[k]; G.eq[i] = e2; if (G.bag[i].length < 8) G.bag[i].push(it); else G.baul[i].push(it); }
    else if (op === 'forjar') { const c = forgeCost(); if (!SET[k] || !(G.vencidos || []).includes(k) || !SLOTS.includes(idx) || G.parts < c.p || G.gold < c.o) return; G.parts -= c.p; G.gold -= c.o; Game.giftFrom(YUNQUE[0], YUNQUE[1]); give(i, make(k, idx, 2), 'forja'); forgeFx(i); return; }
    else if (op === 'mejorar') { const it = eq[k]; if (!it || (it.lvl || 0) >= 2) return; const c = upCost(it); if (G.parts < c.p || G.gold < c.o) return; G.parts -= c.p; G.gold -= c.o; it.lvl = (it.lvl || 0) + 1; G.eq[i] = Object.assign({}, eq); forgeFx(i, it); }
    else if (op === 'fundir') { fuse(i, k, idx); return; }
    else if (op === 'templar') { // la maestra de armas: el arma puesta pasa a otro tipo (o, sin arma, una común de ese tipo)
      const wt = clamp(k | 0, 0, 3), it = eq.weapon, n = G.floor ? G.floor.n : 1, c = it ? { p: 6, o: 40 + 20 * (n - 1) } : { p: 0, o: 30 + 10 * (n - 1) };
      if ((it && (it.wt | 0) === wt) || G.parts < c.p || G.gold < c.o) return; G.parts -= c.p; G.gold -= c.o; const h = G.heroes[i];
      if (it) { const n2 = Object.assign({}, it, { wt }); G.eq[i] = Object.assign({}, eq, { weapon: n2 }); G.itemCard = { it: n2, who: i, t: 0, put: true, kind: h ? h.kind : 'guard' }; }
      else give(i, make(WORLD_SET[(G.floor && G.floor.world) || 'babilonia'] || 'jardines', 'weapon', 0, wt), 'maestra');
      if (h) { G.shake = 5; FX.burst(h.x, h.y - 22, 24, 26, ['#e8f6ff', '#9fe0ff', '#ffffff', '#7fe0d8'], 130, { add: true, g: 60 }); FX.add({ k: 'ring', x: h.x, y: h.y, r0: 4, r1: 40, w: 3, col: 'rgba(160,240,230,A)', life: 0.4 }); FX.text(h.x, h.y - 90, '¡TEMPLADA!', '#9ff0e4', true); } }
    else if (op === 'mover') { const from = listOf(i, k), to = k === 'bag' ? G.baul[i] : G.bag[i]; const it = from && from[idx]; if (!it || (k === 'baul' && to.length >= 8)) return; from.splice(idx, 1); to.push(it); }
    sync(i);
  }
  function request(op, k, idx) {
    const i = UI ? UI.who : FUI.who;
    if (typeof NetPlay !== 'undefined' && NetPlay.on && G.net && NetPlay.isClient) { NetPlay.send({ t: 'equip', who: i, op, k, idx }, true, 'host'); return; }
    act(i, op, k, idx);
  }
  function selected() { const S = UI.sel, i = UI.who; if (S.k === 'eq') return G.eq[i][SLOTS[S.i]] || null; const L = listOf(i, S.k); return L ? L[S.i] || null : null; }
  const forgeCost = () => ({ p: 8, o: 50 + 25 * ((G.floor ? G.floor.n : 1) - 1) });
  const upCost = it => ({ p: 3 * ((it.lvl || 0) + 1), o: 30 * ((it.lvl || 0) + 1) });
  const YUNQUE = [198, 212]; // (el yunque del campamento: de ahí sale volando la pieza, con su luz)
  function forgeFx(i, it) { const h = G.heroes[i]; if (!h) return; G.shake = 4; if (it) FX.play('gift', { x: Math.round(h.x), y: Math.round(h.y), x0: YUNQUE[0], y0: YUNQUE[1], k: 'item', r: it.rar }); FX.burst(YUNQUE[0], YUNQUE[1] + 12, 14, 22, ['#ff8a3a', '#ffe080', '#ffffff'], 130, { add: true, g: 160 }); FX.burst(h.x, h.y - 20, 20, 26, ['#ff8a3a', '#ffe080', '#ffffff'], 120, { add: true, g: 80 }); FX.text(h.x, h.y - 84, '¡FORJADO!', '#ffd890', true); }
  /* ---------- medidas (px css) ---------- */
  function lay() { // el héroe con sus siete espacios a la izquierda; mochila, baúl o talentos y la pieza elegida a la derecha
    const L = Taller.base(0.53), { W, H, m, A, B } = L, cell = Math.round(49 * m), gap = Math.round(6 * m), rowH = cell + 16 * m, y0 = A.y + 19 * m;
    const eqPos = SLOTS.map((s, k) => { const left = k < 4, row = left ? k : k - 4; return { x: left ? A.x + 18 * m : A.x + A.w - 18 * m - cell, y: y0 + row * rowH, w: cell, h: cell }; });
    const x0 = B.x + 17 * m, iw = B.w - 34 * m, tw = (iw - 2 * gap) / 3, tabs = ['bag', 'baul', 'tal'].map((id, k) => ({ id, x: x0 + k * (tw + gap), y: B.y + 16 * m, w: tw, h: 28 * m }));
    const c2 = Math.round(Math.min(52 * m, (iw - 60 * m) / 4)), gx = x0 + (iw - 4 * c2 - 3 * gap) / 2, gy = B.y + 52 * m, grid = []; for (let k = 0; k < 8; k++) grid.push({ x: gx + (k % 4) * (c2 + gap), y: gy + Math.floor(k / 4) * (c2 + gap), w: c2, h: c2 });
    const iy = gy + 2 * (c2 + gap) + 4 * m, info = { x: x0, y: iy, w: iw, h: B.y + B.h - 15 * m - iy }, bh = 31 * m, by = info.y + info.h - bh;
    const btns = [{ id: 'accion', x: x0, y: by, w: iw * 0.49, h: bh }, { id: 'mover', x: x0 + iw * 0.51, y: by, w: iw * 0.49, h: bh }];
    const talRows = [0, 1].map(b => ({ x: x0, y: gy + 34 * m + b * 68 * m, w: iw, h: 62 * m, plus: { x: x0 + iw - 46 * m, y: gy + 47 * m + b * 68 * m, w: 36 * m, h: 36 * m } }));
    const pages = { prev: { x: x0 - 3 * m, y: gy + c2 * 0.6, w: 28 * m, h: 44 * m }, next: { x: x0 + iw - 25 * m, y: gy + c2 * 0.6, w: 28 * m, h: 44 * m } };
    return Object.assign(L, { cell, rowH, eqPos, grid, tabs, info, btns, pages, talRows, x0, iw });
  }
  const inR = (x, y, r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  function tap(x, y) {
    if (!UI) return false; const L = lay(), i = UI.who;
    if (inR(x, y, L.done)) { close(); return true; }
    for (const t of L.tabs) if (inR(x, y, t)) { UI.tab = t.id; UI.page = 0; if (UI.sel.k !== 'eq') UI.sel = t.id === 'tal' ? { k: 'eq', i: 0 } : { k: t.id, i: 0 }; return true; }
    if (UI.tab === 'tal') { L.talRows.forEach((r, b) => { if (inR(x, y, r) && typeof Oficios !== 'undefined') Oficios.spend(i, b); }); // toda la fila es el botón
      L.eqPos.forEach((r, k) => { if (inR(x, y, r)) { UI.tab = 'bag'; UI.sel = { k: 'eq', i: k }; } }); return true; }
    L.eqPos.forEach((r, k) => { if (inR(x, y, r)) UI.sel = { k: 'eq', i: k }; });
    L.grid.forEach((r, k) => { if (inR(x, y, r)) UI.sel = { k: UI.tab, i: UI.page * 8 + k }; });
    if (UI.tab === 'baul') { if (inR(x, y, L.pages.prev)) UI.page = Math.max(0, UI.page - 1); if (inR(x, y, L.pages.next) && (UI.page + 1) * 8 < G.baul[i].length) UI.page++; }
    for (const b of L.btns) if (inR(x, y, b)) doBtn(b.id);
    return true;
  }
  function doBtn(id) {
    const S = UI.sel, it = selected(); if (!it) return;
    if (id === 'accion') { if (S.k === 'eq') request('quitar', SLOTS[S.i]); else request('poner', S.k, S.i); }
    else if (id === 'mover' && S.k !== 'eq') request('mover', S.k, S.i);
  }
  function key(e) {
    if (!UI) return false; const k = e.key.toLowerCase(), c = e.code, S = UI.sel;
    const L = k === 'a' || c === 'ArrowLeft', R2 = k === 'd' || c === 'ArrowRight', U = k === 'w' || c === 'ArrowUp', D = k === 's' || c === 'ArrowDown';
    if (c === 'Escape' || k === 'l' || c === 'Numpad3' || c === 'Minus') { close(); return true; }
    if (k === 'k' || c === 'Numpad2' || c === 'Period') { UI.tab = UI.tab === 'bag' ? 'baul' : UI.tab === 'baul' ? 'tal' : 'bag'; UI.page = 0; if (S.k !== 'eq') UI.sel = UI.tab === 'tal' ? { k: 'eq', i: 0 } : { k: UI.tab, i: 0 }; return true; }
    if (UI.tab === 'tal' && (k === 'q' || k === 'e' || c === 'Numpad4' || c === 'Numpad5') && typeof Oficios !== 'undefined') { Oficios.spend(UI.who, k === 'q' || c === 'Numpad4' ? 0 : 1); return true; }
    if (k === 'j' || k === ' ' || k === 'enter' || c === 'Numpad1' || c === 'Comma') { doBtn('accion'); return true; }
    if (k === 'm' && S.k !== 'eq') { doBtn('mover'); return true; }
    if (S.k === 'eq') { const left = S.i < 4, row = left ? S.i : S.i - 4;
      if (U) S.i = left ? Math.max(0, S.i - 1) : Math.max(4, S.i - 1); if (D) S.i = left ? Math.min(3, S.i + 1) : Math.min(6, S.i + 1);
      if (R2) { if (left) S.i = 4 + Math.min(2, row); else if (UI.tab !== 'tal') UI.sel = { k: UI.tab, i: UI.page * 8 + Math.min(1, row) * 4 }; } if (L && !left) S.i = row; }
    else { const g = S.i - UI.page * 8, col = g % 4, row = Math.floor(g / 4);
      if (L) { if (col === 0) UI.sel = { k: 'eq', i: 4 + Math.min(2, row) }; else S.i--; } if (R2 && col < 3) S.i++; if (U && row > 0) S.i -= 4; if (D && row < 1) S.i += 4; }
    return true;
  }
  /* ---------- dibujo ---------- */
  const RAMPA = ['plata', 'celeste', 'morado', 'oro', 'rosa']; // (la del título, por rareza)
  function slotBox(ctx, r, it, on, d, kind, vacio) {
    const x = r.x * d, y = r.y * d, w = r.w * d, h = r.h * d, R = it ? RAR[it.rar] : null, u = IU.U(); IU.hueco(ctx, x, y, w, h, { c: R ? R.c : '#7a6238', on, lleno: !!it });
    if (!it && vacio) { const ic = icon(vacio), sc = Math.max(1, Math.floor(w * 0.6 / ic.width)); ctx.save(); ctx.globalAlpha *= 0.16; ctx.drawImage(ic, Math.round(x + w / 2 - ic.width / 2 * sc), Math.round(y + h / 2 - ic.height / 2 * sc), ic.width * sc, ic.height * sc); ctx.restore(); }
    if (it) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.3 + (it.rar >= 3 ? 0.14 * Math.sin(G.time * 4 + r.x) : 0); ctx.drawImage(FX.glow(R.c), x, y, w, h); ctx.restore();
      const ic = iconOf(it, kind), sc = Math.max(1, Math.floor((w - 6 * u) / ic.width)); ctx.imageSmoothingEnabled = false; ctx.drawImage(ic, Math.round(x + w / 2 - ic.width / 2 * sc), Math.round(y + h / 2 - ic.height / 2 * sc), ic.width * sc, ic.height * sc);
      if (it.lvl) IU.txt(ctx, '+' + it.lvl, x + w - 5 * u, y + 13 * u, 11 * Math.min(1.4, innerHeight / 390), { c: '#ffe9a8', al: 'right' }); }
    if (on) IU.foco(ctx, x, y, w, h);
  }
  function draw(ctx) {
    if (!UI) return; UI.t += 1 / 60; const L = lay(), d = Render.V.dpr, i = UI.who, h = G.heroes[i], m = L.m, u = IU.U(), A = L.A, B = L.B, it = selected(), pc = Game.PCOL[i];
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over';
    Taller.cabeza(ctx, L, { titulo: 'Equipo', c: pc.hex, recursos: 1, sub: `${pc.name} · ${h.name}`, teclas: UI.tab === 'tal' ? (i ? '4 y 5: un punto en cada rama · 2: cambiar de pestaña · 3: cerrar' : 'Q y E: un punto en cada rama · K: cambiar de pestaña · L o Esc: cerrar') : i ? 'Flechas: elegir · 1: poner o quitar · 2: mochila, baúl, talentos · M: mover · 3: cerrar' : 'WASD: elegir · J: poner o quitar · K: mochila, baúl, talentos · M: mover · L o Esc: cerrar' });
    // el héroe grande (con la pieza elegida puesta para comparar)
    let prev = G.gear[i];
    if (it && UI.sel.k !== 'eq') { prev = Object.assign({}, G.gear[i], { [it.slot]: it.slot === 'amulet' ? undefined : it.rar >= 4 ? 2 : 1 }, it.slot === 'weapon' ? { wt: it.wt | 0 } : {});
      const lk = Object.assign({}, prev.look || {}), w = worldOf(it); delete lk[it.slot]; if (it.slot !== 'amulet' && it.rar < 4 && w !== 'babilonia') lk[it.slot] = w; if (Object.keys(lk).length) prev.look = lk; else delete prev.look; }
    if (prev && prev.amulet === undefined) delete prev.amulet;
    Taller.cuadro(ctx, A, i, prev, { pie: 0.79, alto: 0.68 });
    // los siete espacios
    L.eqPos.forEach((r, k) => { slotBox(ctx, r, G.eq[i][SLOTS[k]], UI.sel.k === 'eq' && UI.sel.i === k, d, h.kind, SLOTS[k]);
      IU.txt(ctx, { weapon: 'Arma', head: 'Cabeza', chest: 'Pecho', cape: 'Capa', hands: 'Guantes', feet: 'Botas', amulet: 'Amuleto' }[SLOTS[k]], (r.x + r.w / 2) * d, (r.y + r.h + 10.5 * m) * d, 9 * m, { c: '#cdbfe0', al: 'center' }); });
    // los juegos que lleva y su bono (encendido con tres piezas)
    { const sets = {}; for (const s of SLOTS) { const p = G.eq[i][s]; if (p) sets[p.set] = (sets[p.set] || 0) + 1; } const ks = Object.keys(sets).sort((a, b) => sets[b] - sets[a]).slice(0, 2); let yy = (A.y + A.h - 17 * m - (ks.length - 1) * 14 * m) * d;
      for (const k of ks) { const ok = sets[k] >= 3; IU.txt(ctx, `Juego ${SET[k].n} ${Math.min(3, sets[k])}/3 · ${SET[k].bono}`, (A.x + A.w / 2) * d, yy, 10 * m, { c: ok ? '#ffe9a8' : '#a894b8', al: 'center', max: (A.w - 40 * m) * d }); yy += 14 * m * d; } }
    // a la derecha: pestañas, casillas y la pieza elegida
    IU.marco(ctx, B.x * d, B.y * d, B.w * d, B.h * d, { c: pc.hex }); const OI = typeof Oficios !== 'undefined' ? Oficios.info(i) : null;
    for (const t of L.tabs) { const on = UI.tab === t.id, n = t.id === 'bag' ? `Mochila ${G.bag[i].length}/8` : t.id === 'baul' ? `Baúl ${G.baul[i].length}` : 'Talentos', badge = t.id === 'tal' && OI && OI.pts > 0 ? OI.pts : 0;
      IU.boton(ctx, t.x * d, t.y * d, t.w * d, t.h * d, n, { on, tam: 11 * m });
      if (badge) { const r = (8 + 0.8 * Math.sin(G.time * 6)) * m * d, bx = (t.x + t.w - 3 * m) * d, by = (t.y + 2 * m) * d; ctx.fillStyle = '#140c14'; ctx.beginPath(); ctx.arc(bx, by, r + u, 0, TAU); ctx.fill(); ctx.fillStyle = '#e8803a'; ctx.beginPath(); ctx.arc(bx, by, r, 0, TAU); ctx.fill(); IU.txt(ctx, badge, bx, by + 4 * m * d, 11 * m, { c: '#fff6dc', al: 'center' }); } }
    const x0 = L.x0 * d, iw = L.iw * d;
    if (UI.tab === 'tal' && OI) { // nivel del oficio y sus dos ramas
      const y0 = (L.grid[0].y + 13 * m) * d; IU.txt(ctx, `${h.name} · nivel ${OI.lvl}${OI.lvl >= Oficios.MAX ? ' (máximo)' : ''}`, x0, y0, 12 * m, { c: '#ffe9a8' }); IU.txt(ctx, `${OI.pts} punto${OI.pts === 1 ? '' : 's'} para repartir`, x0 + iw, y0, 11 * m, { c: OI.pts ? '#ffc070' : '#a894b8', al: 'right' });
      if (OI.next) IU.barra(ctx, x0 + u, y0 + 6 * m * d, iw - 2 * u, 5 * u, OI.into / OI.next, '#ffc95a');
      const keys = Hud.touch ? ['+', '+'] : UI.who === 0 ? ['Q', 'E'] : ['4', '5']; // en el teclado el botón muestra su tecla
      L.talRows.forEach((r, b) => { const T = OI.tree[b], n = OI.tal[b], can = OI.pts > 0 && n < 5, X = (r.x + 12 * m) * d; IU.placa(ctx, r.x * d, r.y * d, r.w * d, r.h * d, { c: can ? '#ffc95a' : '#7a6238', on: can });
        IU.titulo(ctx, T.n, X, (r.y + 21 * m) * d, 14 * m, { al: 'left', max: (r.w - 70 * m) * d }); IU.txt(ctx, n ? `${T.v(n)} ${T.u}` + (n < 5 ? ` · luego ${T.v(n + 1)}` : ' · completa') : `${T.v(1)} ${T.u} al primer punto`, X, (r.y + 36 * m) * d, 10.5 * m, { c: '#efe4c8', max: (r.w - 70 * m) * d }); Taller.puntos(ctx, X - u, (r.y + 42 * m) * d, n, '#ffc95a', Math.max(1, Math.round(u * 1.2)));
        const P = r.plus; IU.boton(ctx, P.x * d, P.y * d, P.w * d, P.h * d, keys[b], { on: can, off: !can, tam: 17 * m }); });
      const yy = (L.talRows[1].y + L.talRows[1].h + 17 * m) * d; IU.parrafo(ctx, (OI.lvl >= Oficios.MAX ? 'Oficio dominado: todos los puntos ganados.' : `Cada nivel da un punto: faltan ${OI.next - OI.into} de experiencia.`) + ' Sube venciendo criaturas, jefes y salas, y vale para el oficio en todas las partidas.', x0, yy, 10 * m, iw, { c: '#b8a4c8', maxL: 3 }); ctx.restore(); return; }
    const list = listOf(i, UI.tab); L.grid.forEach((r, k) => slotBox(ctx, r, list[UI.page * 8 + k], UI.sel.k === UI.tab && UI.sel.i === UI.page * 8 + k, d, h.kind));
    if (UI.tab === 'baul' && G.baul[i].length > 8) for (const [r, t, off] of [[L.pages.prev, '‹', !UI.page], [L.pages.next, '›', (UI.page + 1) * 8 >= G.baul[i].length]]) IU.boton(ctx, r.x * d, r.y * d, r.w * d, r.h * d, t, { tam: 20 * m, off });
    const I = L.info; IU.regla(ctx, (I.x + I.w / 2) * d, (I.y + 4 * m) * d, iw * 0.96);
    if (!it) { IU.parrafo(ctx, list.length ? 'Toca una pieza para verla puesta antes de elegir.' : UI.tab === 'bag' ? 'La mochila está vacía. Las piezas salen de los cofres, los mercaderes, los sótanos y los jefes.' : 'En el baúl se guardan las piezas que no quieres cargar.', (I.x + I.w / 2) * d, (I.y + 30 * m) * d, 11 * m, iw * 0.86, { c: '#b8a4c8', al: 'center' }); ctx.restore(); return; }
    const R = RAR[it.rar], cur = G.eq[i][it.slot], l = [[desc(it) + (it.slot === 'weapon' ? ' · ' + howOf(it, h.kind) : ''), '#f0e6cc', 11], [traitsOf(it).map(k => '✦ ' + TRAIT[k].n + ': ' + TRAIT[k].t).join('   '), '#ffd890', 10]];
    if (UI.sel.k !== 'eq') { const dv = val(it) - val(cur), other = it.slot === 'weapon' && cur && (it.wt | 0) !== (cur.wt | 0); l.push([other ? `Otro tipo de arma: se juega distinto (ahora: ${name(cur, h.kind)})` : cur ? (dv > 0 ? '▲ Mejor' : dv < 0 ? '▼ Peor' : '= Igual') + ` que la puesta (${name(cur, h.kind)})` : 'Ese espacio está vacío', other ? '#9fd8ff' : dv > 0 || !cur ? '#a8f09a' : dv < 0 ? '#ff9a8a' : '#b8a4c8', 10]); }
    IU.txt(ctx, `${R.n} · juego ${SET[it.set].n}`, x0, (I.y + 35 * m) * d, 10 * m, { c: R.c }); IU.titulo(ctx, name(it, h.kind) + (it.lvl ? ' +' + it.lvl : '') + (it.fus ? ' ·' : ''), x0, (I.y + 22 * m) * d, 14.5 * m, { al: 'left', max: iw, rampa: RAMPA[it.rar] });
    Taller.detalle(ctx, x0, (I.y + 49 * m) * d, iw, m, { l, maxL: 1 });
    const labs = UI.sel.k === 'eq' ? ['Quitar', ''] : ['Poner', UI.sel.k === 'bag' ? 'Al baúl' : 'A la mochila']; L.btns.forEach((b, k) => { if (labs[k]) IU.boton(ctx, b.x * d, b.y * d, b.w * d, b.h * d, labs[k], { on: !k, tam: 12.5 * m }); });
    ctx.restore();
  }
  /* =====================================================================
     LA FORJA — tres mesas (pedido de Ignacio):
     · FUNDIR: dos piezas se vuelven una NUEVA. Dos armas → un arma de OTRO
       tipo (no se sabe cuál de los que quedan: esa es la suerte); dos piezas
       del mismo espacio → una con los dos rasgos y el juego de una de las dos.
       La rareza sí se sabe: la mejor de las dos (si son iguales, sube una).
     · MEJORAR: lo puesto, pagando; el resultado se ve antes (+25 % cada vez).
     · FORJAR: piezas épicas del juego de cada jefe vencido.
     Partes y oro son de los dos. En línea lo hace el anfitrión.
     ===================================================================== */
  let FUI = null; // { who, tab: 'fundir'|'mejorar'|'forjar', sel, pick: [ref, ref], reveal: { it, t }, seen }
  function openForge(who) { ensure(); if (typeof Torre !== 'undefined') { Torre.toggleMap(false); Torre.showMap(0); } G.itemCard = null; FUI = { who, tab: 'fundir', sel: null, pick: [], reveal: null, seen: null }; }
  const forgeOpen = () => !!FUI;
  const fuseCost = () => ({ p: 4, o: 25 + 10 * ((G.floor ? G.floor.n : 1) - 1) });
  // una pieza por su lugar: 'eq:weapon', 'bag:3', 'baul:0'
  const refGet = (i, r) => { const [k, x] = String(r || '').split(':'); if (k === 'eq') return { k, x, it: SLOTS.includes(x) ? G.eq[i][x] : null }; const L = listOf(i, k), n = x | 0; return { k, x: n, it: L ? L[n] || null : null }; };
  const fuseTypes = (a, b) => [0, 1, 2, 3].filter(t => t !== (a.wt | 0) && t !== (b.wt | 0));
  const fuseRar = (a, b) => (a.rar === b.rar ? Math.min(4, a.rar + 1) : Math.max(a.rar, b.rar));
  function fuse(i, ra, rb) {
    if (String(ra) === String(rb)) return; const A = refGet(i, ra), B = refGet(i, rb), a = A.it, b = B.it;
    if (!a || !b || a.slot !== b.slot) return; const c = fuseCost(); if (G.parts < c.p || G.gold < c.o) return; G.parts -= c.p; G.gold -= c.o;
    const it = make(pick([a.set, b.set]), a.slot, fuseRar(a, b), a.slot === 'weapon' ? pick(fuseTypes(a, b)) : 0);
    it.w = pick([worldOf(a), worldOf(b)]); it.tr = Array.from(new Set(traitsOf(a).concat(traitsOf(b)))).slice(0, 2); it.fus = 1;
    // fuera las dos (de la misma lista, primero la de más atrás) y la nueva va puesta si una de las dos lo estaba
    const wasEq = A.k === 'eq' || B.k === 'eq';
    for (const R of [A, B].sort((p, q) => (p.k === q.k ? q.x - p.x : 0))) { if (R.k === 'eq') { const e2 = Object.assign({}, G.eq[i]); delete e2[R.x]; G.eq[i] = e2; } else listOf(i, R.k).splice(R.x, 1); }
    if (wasEq) G.eq[i] = Object.assign({}, G.eq[i], { [it.slot]: it }); else stash(i, it);
    const h = G.heroes[i]; G.itemCard = { it, who: i, t: 0, put: wasEq, kind: h ? h.kind : 'guard' };
    if (h) { G.shake = 6; FX.burst(h.x, h.y - 20, 24, 30, ['#ff8a3a', '#ffe080', '#ffffff', RAR[it.rar].c], 140, { add: true, g: 60 }); FX.play('gift', { x: Math.round(h.x), y: Math.round(h.y), x0: YUNQUE[0], y0: YUNQUE[1], k: 'item', r: it.rar }); FX.text(h.x, h.y - 92, '¡FUNDIDO!', RAR[it.rar].c, true); }
    sync(i);
  }
  function flay() { // a la izquierda las piezas; a la derecha el yunque con lo que va a salir
    const L = Taller.base(0.55), { W, H, m, A, B } = L, cell = Math.round(Math.min(45 * m, (A.w - 34 * m) / 8.75)), gap = Math.round(5 * m), x0 = A.x + (A.w - 8 * cell - 7 * gap) / 2, rh = cell + 27 * m, y0 = A.y + 33 * m;
    const tabs = ['fundir', 'mejorar', 'forjar'].map((id, k) => ({ id, x: L.cab.x + 196 * m + k * 100 * m, y: 14 * m, w: 95 * m, h: 30 * m }));
    const eqC = SLOTS.map((sl, c) => ({ ref: 'eq:' + sl, x: x0 + c * (cell + gap), y: y0, w: cell, h: cell })), fila = (k, n, r) => Array.from({ length: n }, (_, q) => ({ ref: k + ':' + q, x: x0 + (q % 8) * (cell + gap), y: y0 + (r + Math.floor(q / 8)) * rh - Math.floor(q / 8) * 18 * m, w: cell, h: cell }));
    const bagC = fila('bag', 8, 1), baulC = fila('baul', 16, 2).filter(c => c.y + c.h <= A.y + A.h - 9 * m);
    const fc = Math.round(52 * m), fr = Math.round(74 * m), fy = B.y + 52 * m, tot = 2 * fc + fr + 52 * m, fx = B.x + (B.w - tot) / 2, fuseBox = { a: { x: fx, y: fy, w: fc, h: fc }, b: { x: fx + fc + 22 * m, y: fy, w: fc, h: fc }, r: { x: fx + 2 * fc + 52 * m, y: fy + fc / 2 - fr / 2, w: fr, h: fr } };
    // forjar: los juegos de los jefes vencidos en una lista y las siete piezas del elegido; mejorar: lo puesto
    const V = G.vencidos || [], lh = Math.min(40 * m, (A.h - 60 * m) / Math.max(1, V.length)), sets = V.map((set, r) => ({ set, x: A.x + 16 * m, y: A.y + 38 * m + r * lh, w: A.w * 0.4, h: lh - 5 * m })), pc = Math.round(54 * m), px = A.x + A.w * 0.4 + 32 * m;
    const ps = SLOTS.map((sl, c) => ({ slot: sl, x: px + (c % 3) * (pc + 14 * m), y: A.y + 42 * m + Math.floor(c / 3) * (pc + 25 * m), w: pc, h: pc }));
    const uc = Math.round(62 * m), ux = A.x + (A.w - 4 * uc - 3 * 22 * m) / 2, ups = SLOTS.map((sl, c) => ({ slot: sl, x: ux + (c % 4) * (uc + 22 * m) + (c > 3 ? (uc + 22 * m) / 2 : 0), y: A.y + 52 * m + Math.floor(c / 4) * (uc + 40 * m), w: uc, h: uc }));
    const info = { x: B.x + 18 * m, y: B.y + 142 * m, w: B.w - 36 * m, h: B.h - 142 * m - 18 * m }, btn = { x: info.x, y: B.y + B.h - 52 * m, w: info.w, h: 36 * m };
    return Object.assign(L, { cell, x0, y0, cy: y0, tabs, eqC, bagC, baulC, fuseBox, sets, ps, ups, info, btn });
  }
  function pickRef(ref) { // elegir o soltar una pieza para fundir (la segunda tiene que ser del mismo espacio)
    const P = FUI.pick, i = FUI.who, it = refGet(i, ref).it; if (!it) return;
    const at = P.indexOf(ref); if (at >= 0) { P.splice(at, 1); return; }
    if (P.length === 2) P.shift();
    if (P.length === 1) { const a = refGet(i, P[0]).it; if (a && a.slot !== it.slot) P.length = 0; }
    P.push(ref);
  }
  const setSel = () => { const V = G.vencidos || []; if (FUI.sel && FUI.sel.k === 'forjar') FUI.set = FUI.sel.set; return V.includes(FUI.set) ? FUI.set : V[V.length - 1] || null; }; // (el juego que se está viendo en la mesa de forjar)
  function forgeTap(x, y) {
    if (!FUI) return false; const L = flay();
    if (FUI.reveal) { if (FUI.reveal.t > 0.6) FUI.reveal = null; return true; }
    if (inR(x, y, L.done)) { FUI = null; return true; }
    for (const t of L.tabs) if (inR(x, y, t)) { FUI.tab = t.id; FUI.sel = null; return true; }
    if (FUI.tab === 'fundir') { for (const c of L.eqC.concat(L.bagC, L.baulC)) if (inR(x, y, c)) pickRef(c.ref); }
    else if (FUI.tab === 'forjar') { for (const r of L.sets) if (inR(x, y, r)) { FUI.set = r.set; FUI.sel = null; } const st = setSel(); if (st) for (const c of L.ps) if (inR(x, y, c)) FUI.sel = { k: 'forjar', set: st, slot: c.slot }; }
    else for (const c of L.ups) if (inR(x, y, c) && G.eq[FUI.who][c.slot]) FUI.sel = { k: 'mejorar', slot: c.slot };
    if (inR(x, y, L.btn)) forgeDo();
    return true;
  }
  function forgeDo() {
    if (FUI.tab === 'fundir') { if (FUI.pick.length === 2 && fuseOk().can) { request('fundir', FUI.pick[0], FUI.pick[1]); FUI.pick = []; } return; }
    const S = FUI.sel; if (!S) return; if (S.k === 'forjar') request('forjar', S.set, S.slot); else request('mejorar', S.slot);
  }
  function fuseOk() { const i = FUI.who, P = FUI.pick, a = P[0] && refGet(i, P[0]).it, b = P[1] && refGet(i, P[1]).it, c = fuseCost();
    return { a, b, c, can: !!(a && b && a.slot === b.slot && G.parts >= c.p && G.gold >= c.o) }; }
  function forgeOpts() {
    const i = FUI.who, opts = [];
    if (FUI.tab === 'fundir') { for (const sl of SLOTS) if (G.eq[i][sl]) opts.push({ ref: 'eq:' + sl }); G.bag[i].forEach((_, n) => opts.push({ ref: 'bag:' + n })); G.baul[i].slice(0, flay().baulC.length).forEach((_, n) => opts.push({ ref: 'baul:' + n })); opts.push({ btn: true }); }
    else if (FUI.tab === 'forjar') for (const set of G.vencidos || []) for (const sl of SLOTS) opts.push({ k: 'forjar', set, slot: sl });
    else for (const sl of SLOTS) if (G.eq[i][sl]) opts.push({ k: 'mejorar', slot: sl });
    return opts;
  }
  function forgeKey(e) {
    if (!FUI) return false; const k = e.key.toLowerCase(), c = e.code;
    if (FUI.reveal) { FUI.reveal = null; return true; }
    if (c === 'Escape' || k === 'l' || c === 'Numpad3') { FUI = null; return true; }
    if (k === 'k' || c === 'Numpad2' || c === 'Period') { const T = ['fundir', 'mejorar', 'forjar']; FUI.tab = T[(T.indexOf(FUI.tab) + 1) % 3]; FUI.sel = null; FUI.cur = 0; return true; }
    const i = FUI.who, opts = forgeOpts(); void i;
    if (!opts.length) return true; let n = FUI.cur | 0;
    if (k === 'd' || c === 'ArrowRight' || k === 's' || c === 'ArrowDown') n = (n + 1) % opts.length; else if (k === 'a' || c === 'ArrowLeft' || k === 'w' || c === 'ArrowUp') n = (n - 1 + opts.length) % opts.length;
    else if (k === 'j' || k === 'enter' || k === ' ' || c === 'Numpad1' || c === 'Comma') { const o = opts[Math.min(n, opts.length - 1)]; if (o.ref) pickRef(o.ref); else forgeDo(); return true; }
    FUI.cur = Math.min(n, opts.length - 1); const o = opts[FUI.cur]; if (!o.ref && !o.btn) FUI.sel = o; return true;
  }
  function forgeDraw(ctx) {
    if (!FUI) return; const L = flay(), d = Render.V.dpr, W = L.W * d, H = L.H * d, m = L.m, fd = d * clamp(m, 1, 1.6), i = FUI.who, h = G.heroes[i], T = G.time;
    // llegó el resultado de una fusión (aquí o desde el anfitrión): se revela
    if (G.itemCard && G.itemCard.it && G.itemCard.it.fus && G.itemCard.who === i && G.itemCard.it.id !== FUI.seen) { FUI.seen = G.itemCard.it.id; FUI.reveal = { it: G.itemCard.it, t: 0 }; }
    const A = L.A, B = L.B, u = IU.U(), pcol = Game.PCOL[i]; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over';
    Taller.cabeza(ctx, L, { titulo: 'La forja', rampa: 'brasa', c: '#ff8a3a', recursos: 1, sub: `${pcol.name} · ${h.name}`, teclas: i ? 'Flechas: elegir · 1: tomar o usar · 2: otra mesa · 3: cerrar' : 'WASD: elegir · J: tomar o usar · K: otra mesa · L o Esc: cerrar' });
    for (const t of L.tabs) IU.boton(ctx, t.x * d, t.y * d, t.w * d, t.h * d, { fundir: 'Fundir', mejorar: 'Mejorar', forjar: 'Forjar' }[t.id], { on: FUI.tab === t.id, tam: 12.5 * m });
    IU.marco(ctx, A.x * d, A.y * d, A.w * d, A.h * d, { tono: 'brasa', c: '#e0803a' }); IU.marco(ctx, B.x * d, B.y * d, B.w * d, B.h * d, { tono: 'brasa', c: '#e0803a' });
    // el fuego de la fragua respira detrás del yunque, con chispas
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.34 + 0.08 * Math.sin(T * 3); const fx0 = (B.x + B.w / 2) * d, fy0 = (B.y + 78 * m) * d, fr0 = B.w * 0.62 * d; ctx.beginPath(); ctx.rect((B.x + 7 * m) * d, (B.y + 7 * m) * d, (B.w - 14 * m) * d, (B.h - 14 * m) * d); ctx.clip(); ctx.drawImage(FX.glow('#ff7a2a'), fx0 - fr0, fy0 - fr0 * 0.6, fr0 * 2, fr0 * 1.2);
    for (let k = 0; k < 14; k++) { const q = (T * (0.16 + (k % 5) * 0.05) + k * 0.137) % 1; ctx.globalAlpha = (1 - q) * 0.8; ctx.fillStyle = k % 3 ? '#ff9a40' : '#ffe080'; ctx.fillRect(Math.round(fx0 + Math.sin(k * 7.1 + q * 3) * B.w * 0.36 * d), Math.round(fy0 + 50 * m * d - q * 120 * m * d), u, u); } ctx.restore();
    let title = '', cost = null, can = false, label = ''; const ls = [], cab = (t, x, y) => IU.txt(ctx, t, x * d, y * d, 10.5 * m, { c: '#e8b48a' });
    if (FUI.tab === 'fundir') {
      cab('Puesto', L.x0, L.eqC[0].y - 6 * m); cab('Mochila', L.x0, L.bagC[0].y - 6 * m); cab('Baúl', L.x0, L.baulC[0].y - 6 * m);
      const P = FUI.pick, first = P[0] && refGet(i, P[0]).it, curRef = !Hud.touch && FUI.cur != null ? (o => o && o.ref)(forgeOpts()[Math.min(FUI.cur, forgeOpts().length - 1)]) : null;
      for (const c of L.eqC.concat(L.bagC, L.baulC)) { const it = refGet(i, c.ref).it, n = P.indexOf(c.ref); ctx.globalAlpha = first && it && it.slot !== first.slot && n < 0 ? 0.32 : 1; slotBox(ctx, c, it, n >= 0 || curRef === c.ref, d, h.kind, c.ref.startsWith('eq:') ? c.ref.slice(3) : null); ctx.globalAlpha = 1;
        if (n >= 0) { const bx = (c.x + c.w - 3 * m) * d, by = (c.y + 4 * m) * d, r = 7 * m * d; ctx.fillStyle = '#140c14'; ctx.beginPath(); ctx.arc(bx, by, r + u, 0, TAU); ctx.fill(); ctx.fillStyle = n ? '#7fd8ff' : '#ffb060'; ctx.beginPath(); ctx.arc(bx, by, r, 0, TAU); ctx.fill(); IU.txt(ctx, n ? 'B' : 'A', bx, by + 3.8 * m * d, 10 * m, { c: '#140c14', al: 'center', sombra: false }); } }
      // A + B = ?
      const F = fuseOk(), X = L.fuseBox; slotBox(ctx, X.a, F.a, false, d, h.kind); slotBox(ctx, X.b, F.b, false, d, h.kind); IU.titulo(ctx, '+', (X.a.x + X.a.w + 11 * m) * d, (X.a.y + X.a.h / 2 + 7 * m) * d, 20 * m, { rampa: 'brasa' }); IU.titulo(ctx, '=', (X.b.x + X.b.w + 15 * m) * d, (X.a.y + X.a.h / 2 + 7 * m) * d, 20 * m, { rampa: 'brasa' });
      const R = X.r, gl = F.a && F.b ? RAR[fuseRar(F.a, F.b)].c : '#8a5a34'; IU.hueco(ctx, R.x * d, R.y * d, R.w * d, R.h * d, { c: gl, lleno: 1, on: !!(F.a && F.b) });
      if (F.a && F.b) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45 + 0.2 * Math.sin(T * 5); ctx.drawImage(FX.glow(gl), (R.x - R.w * 0.25) * d, (R.y - R.h * 0.25) * d, R.w * 1.5 * d, R.h * 1.5 * d); ctx.restore(); }
      IU.titulo(ctx, '?', (R.x + R.w / 2) * d, (R.y + R.h / 2 + 13 * m) * d, 36 * m, { rampa: F.a && F.b ? 'oro' : 'brasa' });
      cost = fuseCost(); can = F.can; label = 'Fundir';
      if (!F.a) { title = 'Elige dos piezas'; ls.push(['Dos armas dan un arma de otro tipo.', '#f0e6cc'], ['Dos piezas del mismo espacio dan una nueva con los dos rasgos.', '#f0e6cc'], ['La rareza se sabe; lo que sale, no.', '#e8b48a']); }
      else if (!F.b) { title = 'Ahora otra pieza'; ls.push([(F.a.slot === 'weapon' ? 'Otra arma' : 'Del mismo espacio') + ', para juntarla con ' + name(F.a, h.kind) + '.', '#f0e6cc']); }
      else { const rr2 = fuseRar(F.a, F.b); title = (F.a.slot === 'weapon' ? 'Un arma nueva' : NOUN[F.a.slot]) + ' · ' + RAR[rr2].n;
        ls.push([F.a.slot === 'weapon' ? 'Puede ser: ' + fuseTypes(F.a, F.b).map(t => WNAME[h.kind][t]).join(', ') + ' (no se sabe cuál).' : 'Con los rasgos ' + Array.from(new Set(traitsOf(F.a).concat(traitsOf(F.b)))).slice(0, 2).map(k => TRAIT[k].n).join(' y ') + '; el juego, uno de los dos.', '#f0e6cc'], ['Las dos piezas se pierden.', '#e8b48a']); }
    } else if (FUI.tab === 'forjar') {
      const st = setSel(); cab(L.sets.length ? 'Los juegos de los jefes que vencieron' : 'Todavía no hay juegos para forjar', L.A.x + 18 * m, L.A.y + 27 * m);
      if (!L.sets.length) IU.parrafo(ctx, 'Venzan a un jefe y traigan sus partes: forjo piezas de su juego, siempre épicas.', (A.x + A.w / 2) * d, (A.y + A.h * 0.45) * d, 12 * m, A.w * 0.7 * d, { c: '#c9a88a', al: 'center' });
      for (const r of L.sets) { const on = r.set === st; IU.placa(ctx, r.x * d, r.y * d, r.w * d, r.h * d, { c: on ? '#ffc070' : '#8a5a34', on, tono: 'brasa' }); const two = r.h > 30 * m; IU.txt(ctx, 'Juego ' + SET[r.set].n, (r.x + 10 * m) * d, (r.y + (two ? 15 : r.h / 2 + 4) * m / (two ? 1 : m)) * d, 11 * m, { c: on ? '#ffe9a8' : '#d8b89a', max: (r.w - 18 * m) * d }); if (two) IU.txt(ctx, SET[r.set].bono, (r.x + 10 * m) * d, (r.y + 27 * m) * d, 8.5 * m, { c: '#b08a70', max: (r.w - 18 * m) * d }); }
      if (st) for (const c of L.ps) { slotBox(ctx, c, make(st, c.slot, 2), !!(FUI.sel && FUI.sel.k === 'forjar' && FUI.sel.set === st && FUI.sel.slot === c.slot), d, h.kind); IU.txt(ctx, NOUN[c.slot], (c.x + c.w / 2) * d, (c.y + c.h + 11 * m) * d, 9 * m, { c: '#d8b89a', al: 'center' }); }
      const Z = FUI.sel; if (Z && Z.k === 'forjar') { const it = make(Z.set, Z.slot, 2), q = L.fuseBox.r, r = { x: B.x + B.w / 2 - q.w / 2, y: q.y, w: q.w, h: q.h }; slotBox(ctx, r, it, false, d, h.kind); cost = forgeCost(); title = name(it, h.kind); ls.push([desc(it) + ' · ' + RAR[2].n, '#f0e6cc'], ['✦ ' + TRAIT[worldOf(it)].n + ': ' + TRAIT[worldOf(it)].t, '#ffd890']); can = G.parts >= cost.p && G.gold >= cost.o; label = 'Forjar'; }
      else { title = L.sets.length ? 'Toca una pieza' : 'La fragua espera'; ls.push([L.sets.length ? 'Aquí se ve qué hace y cuánto cuesta.' : 'El bronce está listo; faltan las partes de un jefe.', '#f0e6cc']); }
    } else {
      cab('Lo que llevas puesto · dos mejoras por pieza, +25 % cada una', L.A.x + 18 * m, L.A.y + 30 * m);
      for (const c of L.ups) { const it = G.eq[i][c.slot]; slotBox(ctx, c, it, !!(FUI.sel && FUI.sel.k === 'mejorar' && FUI.sel.slot === c.slot), d, h.kind, c.slot); if (it) for (let q = 0; q < 2; q++) { ctx.fillStyle = '#140c14'; ctx.fillRect((c.x + c.w / 2 + (q * 12 - 11) * m) * d - u, (c.y + c.h + 5 * m) * d - u, 10 * m * d + 2 * u, 4 * m * d + 2 * u); ctx.fillStyle = q < (it.lvl || 0) ? '#ffc95a' : '#4a2c1c'; ctx.fillRect((c.x + c.w / 2 + (q * 12 - 11) * m) * d, (c.y + c.h + 5 * m) * d, 10 * m * d, 4 * m * d); } }
      const Z = FUI.sel, cur = Z && Z.k === 'mejorar' ? G.eq[i][Z.slot] : null;
      if (cur) { const nx = Object.assign({}, cur, { lvl: Math.min(2, (cur.lvl || 0) + 1) }), maxd = (cur.lvl || 0) >= 2, q = L.fuseBox; if (maxd) slotBox(ctx, { x: B.x + B.w / 2 - q.r.w / 2, y: q.r.y, w: q.r.w, h: q.r.h }, cur, false, d, h.kind); else { slotBox(ctx, { x: B.x + B.w / 2 - 96 * m, y: q.a.y, w: q.a.w, h: q.a.h }, cur, false, d, h.kind); IU.titulo(ctx, '»', (B.x + B.w / 2 - 12 * m) * d, (q.a.y + q.a.h / 2 + 8 * m) * d, 26 * m, { rampa: 'brasa' }); slotBox(ctx, { x: B.x + B.w / 2 + 18 * m, y: q.r.y, w: q.r.w, h: q.r.h }, nx, false, d, h.kind); }
        title = name(cur, h.kind) + (maxd ? ' +2' : ' +' + nx.lvl); if (maxd) ls.push([desc(cur), '#f0e6cc'], ['Ya no se puede mejorar más.', '#e8b48a']); else { cost = upCost(cur); ls.push(['Ahora: ' + desc(cur), '#c9a88a'], ['Queda: ' + desc(nx), '#a8f09a', 11.5]); can = G.parts >= cost.p && G.gold >= cost.o; label = 'Mejorar'; } }
      else { title = 'Toca una de tus piezas'; ls.push(['Aquí se ve cómo queda antes de pagar.', '#f0e6cc']); }
    }
    // lo que va a salir, cuánto cuesta y el botón
    const I = L.info; IU.regla(ctx, (I.x + I.w / 2) * d, (I.y - 8 * m) * d, I.w * 0.95 * d, '#ffa860'); Taller.detalle(ctx, I.x * d, (I.y + 12 * m) * d, I.w * d, m, { t: title, l: ls, rampa: 'brasa' });
    if (cost) { Taller.costo(ctx, I.x * d, (L.btn.y - 9 * m) * d, m, cost, can); IU.boton(ctx, L.btn.x * d, L.btn.y * d, L.btn.w * d, L.btn.h * d, label, { on: can, off: !can, tam: 14.5 * m }); }
    // la revelación: lo que salió de la fusión, grande y con luz
    const RV = FUI.reveal; if (RV) { RV.t += 1 / 60; const it = RV.it, Rr = RAR[it.rar], p = clamp(RV.t / 0.5, 0, 1), cx = W / 2, cy2 = H * 0.42;
      ctx.fillStyle = `rgba(8,4,2,${0.75 * p})`; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = p * (0.8 + 0.2 * Math.sin(T * 6)); const gr = H * 0.55 * (0.6 + 0.4 * ease.out(p)); ctx.drawImage(FX.glow(Rr.c), cx - gr, cy2 - gr, gr * 2, gr * 2);
      for (let k = 0; k < 12; k++) { const an = k / 12 * TAU + T * 0.6, L2 = gr * 0.95; ctx.globalAlpha = 0.25 * p; ctx.strokeStyle = Rr.c; ctx.lineWidth = 3 * d; ctx.beginPath(); ctx.moveTo(cx + Math.cos(an) * gr * 0.3, cy2 + Math.sin(an) * gr * 0.3); ctx.lineTo(cx + Math.cos(an) * L2, cy2 + Math.sin(an) * L2); ctx.stroke(); } ctx.restore();
      const ic = iconOf(it, h.kind), sc = Math.max(3, Math.round(H * 0.2 / ic.height * ease.back(p))); ctx.imageSmoothingEnabled = false; ctx.drawImage(ic, Math.round(cx - ic.width * sc / 2), Math.round(cy2 - ic.height * sc / 2), ic.width * sc, ic.height * sc);
      ctx.globalAlpha = clamp((RV.t - 0.3) / 0.3, 0, 1); IU.titulo(ctx, name(it, h.kind), cx, cy2 + H * 0.2, 25 * m, { rampa: RAMPA[it.rar], sombra: true }); IU.txt(ctx, `${Rr.n} · ${desc(it)}${it.slot === 'weapon' ? ' · ' + howOf(it, h.kind) : ''}`, cx, cy2 + H * 0.2 + 19 * m * d, 12 * m, { c: '#f0e6cc', al: 'center', max: W * 0.9 });
      IU.txt(ctx, traitsOf(it).map(k => '✦ ' + TRAIT[k].n + ': ' + TRAIT[k].t).join('   '), cx, cy2 + H * 0.2 + 36 * m * d, 11 * m, { c: '#ffd890', al: 'center', max: W * 0.9 }); IU.txt(ctx, Hud.touch ? 'Toca para seguir' : 'Cualquier tecla para seguir', cx, cy2 + H * 0.2 + 58 * m * d, 10 * m, { c: '#b8a4c8', al: 'center' }); ctx.globalAlpha = 1; }
    ctx.restore();
  }
  // en línea: el anfitrión hace lo que pide el otro
  if (typeof NetPlay !== 'undefined') NetPlay.onMsg(dm => { if (dm && dm.t === 'equip' && NetPlay.isHost && G.net && (dm.who === 0 || dm.who === 1) && NetPlay.local(dm.who) < 0) act(dm.who, String(dm.op), dm.k, dm.op === 'forjar' || dm.op === 'fundir' ? String(dm.idx) : dm.idx | 0); });
  return { lay, flay, WNAME, WHOW, TRAIT, traitsOf, SLOTS, RAR, SET, WORLD_SET, make, give, drop, bossDrop, load, saveData, sync, name, desc, val, icon, iconOf, tick, drawCard, hasSet, setCount, fromGear, ensure, open, close, isOpen: () => !!UI || !!FUI, draw: ctx => { draw(ctx); forgeDraw(ctx); },
    tap: (x, y) => (FUI ? forgeTap(x, y) : tap(x, y)), key: e => (FUI ? forgeKey(e) : key(e)), act, openForge, forgeOpen, forgeCost, upCost };
})();
