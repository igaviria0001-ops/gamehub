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
    let w = (SRC[src] || SRC.premio).slice(); const n = G.floor ? G.floor.n : 1; if (Game.lootBias) w = Game.lootBias(w); // (las maldiciones: mejor botín) if (n > 1) { w[0] = Math.max(0, w[0] - 12 * (n - 1)); w[2] += 6 * (n - 1); w[3] += 3 * (n - 1); }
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
  Game.critMul = h => { if (hasSet(h, 'esfinge') && !h.down) h.hp = Math.min(1, h.hp + 0.012); return (prevCrit ? prevCrit(h) : 1) * (1 + v(h, 'head')) * (hasSet(h, 'simurgh') ? 1.25 : 1); };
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
    if (!G.floor || G.demo) return; for (const h of G.heroes) if (!h.down && h.hp < 1 && hasSet(h, 'selva')) h.hp = Math.min(1, h.hp + real * 0.004);
    if (G.itemCard) { G.itemCard.t += real; if (G.itemCard.t > 3.2) G.itemCard = null; }
  }
  /* ---------- tarjeta de la pieza nueva (arriba, unos segundos) ---------- */
  function drawCard(ctx) {
    const C = G.itemCard; if (!C || G.trans || G.boonOffer) return; const it = C.it, V = Render.V, d = V.dpr, W = V.Wd;
    const a = Math.min(1, C.t / 0.2, (3.2 - C.t) / 0.4), R = RAR[it.rar], w = Math.min(W * 0.5, 300 * d), h = 58 * d, x = W / 2 - w / 2, y = 64 * d - (1 - Math.min(1, C.t / 0.25)) * 20 * d;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = clamp(a, 0, 1);
    ctx.fillStyle = 'rgba(12,8,20,0.92)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10 * d); ctx.fill(); ctx.lineWidth = 2 * d; const gr = ctx.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, R.c); gr.addColorStop(1, R.c2); ctx.strokeStyle = gr; ctx.stroke();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= 0.35; ctx.drawImage(FX.glow(R.c), x + 6 * d, y + h / 2 - 34 * d, 68 * d, 68 * d); ctx.restore();
    const ic = iconOf(it, C.kind), sc = Math.max(2, Math.round(2.4 * d * 16 / ic.width)); ctx.imageSmoothingEnabled = false; ctx.drawImage(ic, Math.round(x + 40 * d - ic.width / 2 * sc), Math.round(y + h / 2 - ic.height / 2 * sc), ic.width * sc, ic.height * sc);
    ctx.textAlign = 'left'; ctx.font = `800 ${13 * d}px Cinzel, serif`; ctx.fillStyle = R.c; ctx.fillText(name(it, C.kind) + (it.lvl ? ' +' + it.lvl : ''), x + 70 * d, y + 22 * d);
    ctx.font = `800 ${10 * d}px Nunito, sans-serif`; ctx.fillStyle = '#e8dcc0'; ctx.fillText(desc(it), x + 70 * d, y + 37 * d);
    ctx.fillStyle = '#a89878'; ctx.fillText(`${R.n} · ${Game.PCOL[C.who].name} · ${C.put ? 'puesta' : 'a la mochila'} · ✦ ${traitsOf(it).map(k => TRAIT[k].n).join(' + ')}`, x + 70 * d, y + 50 * d);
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
  function close() { UI = null; }
  const listOf = (i, k) => (k === 'bag' ? G.bag[i] : k === 'baul' ? G.baul[i] : null);
  // las acciones (en el anfitrión o sin red)
  function act(i, op, k, idx) {
    ensure(); const eq = G.eq[i];
    if (op === 'poner') { const L = listOf(i, k); const it = L && L[idx]; if (!it) return; const cur = eq[it.slot]; G.eq[i] = Object.assign({}, eq, { [it.slot]: it }); if (cur) L[idx] = cur; else L.splice(idx, 1); }
    else if (op === 'quitar') { const it = eq[k]; if (!it) return; const e2 = Object.assign({}, eq); delete e2[k]; G.eq[i] = e2; if (G.bag[i].length < 8) G.bag[i].push(it); else G.baul[i].push(it); }
    else if (op === 'forjar') { const c = forgeCost(); if (!SET[k] || !(G.vencidos || []).includes(k) || !SLOTS.includes(idx) || G.parts < c.p || G.gold < c.o) return; G.parts -= c.p; G.gold -= c.o; give(i, make(k, idx, 2), 'forja'); forgeFx(i); return; }
    else if (op === 'mejorar') { const it = eq[k]; if (!it || (it.lvl || 0) >= 2) return; const c = upCost(it); if (G.parts < c.p || G.gold < c.o) return; G.parts -= c.p; G.gold -= c.o; it.lvl = (it.lvl || 0) + 1; G.eq[i] = Object.assign({}, eq); forgeFx(i); }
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
  function forgeFx(i) { const h = G.heroes[i]; if (!h) return; G.shake = 4; FX.burst(h.x, h.y - 20, 20, 26, ['#ff8a3a', '#ffe080', '#ffffff'], 120, { add: true, g: 80 }); FX.text(h.x, h.y - 84, '¡FORJADO!', '#ffd890', true); }
  /* ---------- medidas (px css) ---------- */
  function lay() {
    const W = innerWidth, H = innerHeight, m = Math.min(W / 844, H / 390), cell = Math.round(46 * m), gap = Math.round(6 * m);
    const midX = W * 0.4, topY = H * 0.17, heroH = H * 0.5;
    const rowH = cell + Math.round(15 * m);
    const eqPos = SLOTS.map((s, k) => { const left = k < 4, row = left ? k : k - 4; return { x: midX + (left ? -1 : 1) * (heroH * 0.42 + cell * 0.6) - cell / 2, y: topY + 2 * m + row * rowH, w: cell, h: cell }; });
    const gx = W * 0.66, gy = topY + 26 * m, grid = [];
    for (let k = 0; k < 8; k++) grid.push({ x: gx + (k % 4) * (cell + gap), y: gy + Math.floor(k / 4) * (cell + gap), w: cell, h: cell });
    const tw = (4 * cell + 3 * gap - 2 * gap) / 3, tabs = ['bag', 'baul', 'tal'].map((id, k) => ({ id, x: gx + k * (tw + gap), y: topY - 4 * m, w: tw, h: 24 * m }));
    const talRows = [0, 1].map(b => ({ x: gx, y: gy + 18 * m + b * 60 * m, w: 4 * cell + 3 * gap, h: 52 * m, plus: { x: gx + 4 * cell + 3 * gap - 36 * m, y: gy + 29 * m + b * 60 * m, w: 30 * m, h: 30 * m } }));
    const info = { x: W * 0.62, y: gy + 2 * (cell + gap) + 8 * m, w: W * 0.36, h: H * 0.3 };
    const btns = [{ id: 'accion', x: info.x, y: info.y + info.h - 30 * m, w: info.w * 0.48, h: 28 * m }, { id: 'mover', x: info.x + info.w * 0.52, y: info.y + info.h - 30 * m, w: info.w * 0.48, h: 28 * m }];
    const done = { id: 'listo', x: W - 96 * m - 10, y: 10, w: 96 * m, h: 30 * m }, pages = { prev: { x: gx - 26 * m, y: gy + cell * 0.6, w: 22 * m, h: 30 * m }, next: { x: gx + 4 * (cell + gap), y: gy + cell * 0.6, w: 22 * m, h: 30 * m } };
    return { W, H, m, cell, rowH, midX, topY, heroH, eqPos, grid, tabs, info, btns, done, pages, talRows };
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
  function slotBox(ctx, r, it, on, d, kind) {
    const x = r.x * d, y = r.y * d, w = r.w * d, h = r.h * d, R = it ? RAR[it.rar] : null;
    ctx.fillStyle = it ? 'rgba(24,18,36,0.95)' : 'rgba(16,12,24,0.75)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 7 * d); ctx.fill();
    ctx.lineWidth = (on ? 3 : 1.5) * d; ctx.strokeStyle = on ? '#fff2c0' : R ? R.c : 'rgba(232,181,77,0.35)'; ctx.stroke();
    if (it) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.3; ctx.drawImage(FX.glow(R.c), x, y, w, h); ctx.restore();
      const ic = iconOf(it, kind), sc = Math.max(1, Math.floor(w * 0.78 / ic.width)); ctx.imageSmoothingEnabled = false; ctx.drawImage(ic, Math.round(x + w / 2 - ic.width / 2 * sc), Math.round(y + h / 2 - ic.height / 2 * sc), ic.width * sc, ic.height * sc);
      if (it.lvl) { ctx.font = `800 ${9 * d}px Nunito, sans-serif`; ctx.fillStyle = '#ffe9a8'; ctx.textAlign = 'right'; ctx.fillText('+' + it.lvl, x + w - 4 * d, y + 11 * d); } }
  }
  function draw(ctx) {
    if (!UI) return; UI.t += 1 / 60; const L = lay(), d = Render.V.dpr, i = UI.who, h = G.heroes[i], W = L.W * d, H = L.H * d, m = L.m, fd = d * clamp(m, 1, 1.6);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(6,4,12,0.92)'; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center'; ctx.font = `800 ${Math.min(22 * d, H * 0.06)}px Cinzel, serif`; ctx.fillStyle = Game.PCOL[i].hex; ctx.fillText(`Equipo · ${Game.PCOL[i].name} · ${h.name}`, L.midX * d, L.topY * d - 14 * d);
    // el héroe grande (con la pieza elegida puesta para comparar)
    const it = selected(); let prev = G.gear[i];
    if (it && UI.sel.k !== 'eq') { prev = Object.assign({}, G.gear[i], { [it.slot]: it.slot === 'amulet' ? undefined : it.rar >= 4 ? 2 : 1 }, it.slot === 'weapon' ? { wt: it.wt | 0 } : {});
      const lk = Object.assign({}, prev.look || {}), w = worldOf(it); delete lk[it.slot]; if (it.slot !== 'amulet' && it.rar < 4 && w !== 'babilonia') lk[it.slot] = w; if (Object.keys(lk).length) prev.look = lk; else delete prev.look; }
    if (prev && prev.amulet === undefined) delete prev.amulet;
    const set = Hero.get(h.kind, i, prev), fr = set.idle[Math.floor(G.time * 6) % set.idle.length].r, sc = Math.max(2, Math.floor(L.heroH * d / 72));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; const gw = L.heroH * d * 0.5; ctx.drawImage(FX.glow(Game.PCOL[i].hex), L.midX * d - gw, (L.topY + L.heroH * 0.55) * d - gw, gw * 2, gw * 2); ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(L.midX * d, (L.topY + L.heroH) * d, 26 * sc, 7 * sc, 0, 0, TAU); ctx.fill();
    ctx.imageSmoothingEnabled = false; ctx.drawImage(fr, Math.round(L.midX * d - Hero.OX * sc), Math.round((L.topY + L.heroH) * d - Hero.OY * sc), fr.width * sc, fr.height * sc);
    // juegos que lleva
    const sets = {}; for (const s of SLOTS) { const p = G.eq[i][s]; if (p) sets[p.set] = (sets[p.set] || 0) + 1; }
    ctx.font = `800 ${10 * fd}px Nunito, sans-serif`; let yy = (L.topY + 4 * L.rowH + 6 * m) * d;
    for (const k in sets) { const ok = sets[k] >= 3; ctx.fillStyle = ok ? '#ffe9a8' : '#a89878'; ctx.fillText(`Juego ${SET[k].n} ${Math.min(3, sets[k])}/3 · ${SET[k].bono}`, L.midX * d, yy); yy += 13 * d; }
    // los siete espacios
    L.eqPos.forEach((r, k) => { slotBox(ctx, r, G.eq[i][SLOTS[k]], UI.sel.k === 'eq' && UI.sel.i === k, d, h.kind); ctx.font = `800 ${8 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#8a7a60'; ctx.textAlign = 'center';
      ctx.fillText({ weapon: 'ARMA', head: 'CABEZA', chest: 'PECHO', cape: 'CAPA', hands: 'GUANTES', feet: 'BOTAS', amulet: 'AMULETO' }[SLOTS[k]], (r.x + r.w / 2) * d, (r.y + r.h) * d + 9 * fd); });
    // pestañas y mochila / baúl
    const OI = typeof Oficios !== 'undefined' ? Oficios.info(i) : null;
    for (const t of L.tabs) { const on = UI.tab === t.id, n = t.id === 'bag' ? `MOCHILA ${G.bag[i].length}/8` : t.id === 'baul' ? `BAÚL ${G.baul[i].length}` : 'TALENTOS', badge = t.id === 'tal' && OI && OI.pts > 0 ? OI.pts : 0;
      ctx.fillStyle = on ? 'rgba(90,60,20,0.95)' : 'rgba(20,14,30,0.9)'; ctx.beginPath(); ctx.roundRect(t.x * d, t.y * d, t.w * d, t.h * d, 6 * d); ctx.fill(); ctx.strokeStyle = '#e8b54d'; ctx.lineWidth = d; ctx.stroke();
      let fs = 10; ctx.font = `800 ${fs * d}px Nunito, sans-serif`; while (ctx.measureText(n).width > (t.w - 8 * m) * d && fs > 7) { fs -= 0.5; ctx.font = `800 ${fs * d}px Nunito, sans-serif`; }
      ctx.fillStyle = on ? '#ffe9a8' : '#a89878'; ctx.textAlign = 'center'; ctx.fillText(n, (t.x + t.w / 2) * d, (t.y + t.h / 2 + 4 * m) * d);
      if (badge) { const bx = (t.x + t.w - 2 * m) * d, by = (t.y + 2 * m) * d, pul = 1 + 0.12 * Math.sin(G.time * 6); ctx.fillStyle = '#e8803a'; ctx.beginPath(); ctx.arc(bx, by, 8 * m * d * pul, 0, TAU); ctx.fill(); ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = d; ctx.stroke();
        ctx.font = `800 ${10 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#fff6dc'; ctx.fillText(String(badge), bx, by + 3.6 * fd); } }
    if (UI.tab === 'tal' && OI) { // nivel del oficio y sus dos ramas
      ctx.textAlign = 'left'; ctx.font = `800 ${11 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#ffe9a8';
      ctx.fillText(`${h.name} · nivel ${OI.lvl}${OI.lvl >= Oficios.MAX ? ' (máximo)' : ''} · ${OI.pts} punto${OI.pts === 1 ? '' : 's'} para repartir`, L.grid[0].x * d, (L.grid[0].y + 4 * m) * d);
      if (OI.next) { const bw = (L.talRows[0].w) * d, f = OI.into / OI.next; ctx.fillStyle = '#140c14'; ctx.fillRect(L.grid[0].x * d, (L.grid[0].y + 9 * m) * d, bw, 4 * d); ctx.fillStyle = '#ffd27a'; ctx.fillRect(L.grid[0].x * d, (L.grid[0].y + 9 * m) * d, bw * f, 4 * d); }
      const keys = typeof Hud !== 'undefined' && Hud.touch ? ['+', '+'] : UI.who === 0 ? ['Q', 'E'] : ['4', '5']; // en el teclado el botón muestra su tecla
      L.talRows.forEach((r, b) => { const T = OI.tree[b], n = OI.tal[b], can = OI.pts > 0 && n < 5;
        ctx.fillStyle = can ? 'rgba(40,28,40,0.96)' : 'rgba(24,18,36,0.95)'; ctx.beginPath(); ctx.roundRect(r.x * d, r.y * d, r.w * d, r.h * d, 8 * d); ctx.fill(); ctx.strokeStyle = can ? 'rgba(255,210,122,0.85)' : 'rgba(232,181,77,0.4)'; ctx.lineWidth = (can ? 1.5 : 1) * d; ctx.stroke();
        ctx.textAlign = 'left'; ctx.font = `800 ${12 * fd}px Cinzel, serif`; ctx.fillStyle = '#ffd27a'; ctx.fillText(T.n, (r.x + 9 * m) * d, (r.y + 17 * m) * d);
        for (let p = 0; p < 5; p++) { const px = r.x + 13 * m + p * 11 * m, py = r.y + 42 * m; ctx.fillStyle = p < n ? '#ffd27a' : 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.arc(px * d, py * d, 3.6 * m * d, 0, TAU); ctx.fill();
          if (p < n) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; ctx.drawImage(FX.glow('#ffd27a'), (px - 8 * m) * d, (py - 8 * m) * d, 16 * m * d, 16 * m * d); ctx.restore(); } }
        const txt = n ? `${T.v(n)} ${T.u}` + (n < 5 ? ` · luego ${T.v(n + 1)}` : ' · completa') : `${T.v(1)} ${T.u} al primer punto`, maxW = (r.w - 50 * m) * d;
        let fs = 9.5; ctx.font = `800 ${fs * fd}px Nunito, sans-serif`; while (ctx.measureText(txt).width > maxW && fs > 7) { fs -= 0.5; ctx.font = `800 ${fs * fd}px Nunito, sans-serif`; }
        ctx.fillStyle = '#e8dcc0'; ctx.fillText(txt, (r.x + 9 * m) * d, (r.y + 31 * m) * d);
        const P = r.plus; ctx.fillStyle = can ? 'rgba(150,90,20,0.95)' : 'rgba(40,30,40,0.8)'; ctx.beginPath(); ctx.arc((P.x + P.w / 2) * d, (P.y + P.h / 2) * d, P.w / 2 * d, 0, TAU); ctx.fill();
        ctx.textAlign = 'center'; const kl = keys[b], big = kl === '+'; ctx.font = `800 ${(big ? 16 : 13) * fd}px Nunito, sans-serif`; ctx.fillStyle = can ? '#ffe9a8' : '#6a5a50'; ctx.fillText(kl, (P.x + P.w / 2) * d, (P.y + P.h / 2) * d + (big ? 5.5 : 4.5) * fd); });
      ctx.textAlign = 'left'; ctx.font = `800 ${9 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#a89878';
      ctx.fillText(OI.lvl >= Oficios.MAX ? 'Oficio dominado: todos los puntos ganados.' : `Cada nivel da un punto · faltan ${OI.next - OI.into} de experiencia`, L.grid[0].x * d, (L.talRows[1].y + L.talRows[1].h + 14 * m) * d);
      ctx.fillText('Sube venciendo criaturas, jefes y salas.', L.grid[0].x * d, (L.talRows[1].y + L.talRows[1].h + 27 * m) * d);
      ctx.fillText('Vale para el oficio en todas las partidas.', L.grid[0].x * d, (L.talRows[1].y + L.talRows[1].h + 40 * m) * d);
      ctx.textAlign = 'center'; }
    else { const list = listOf(i, UI.tab);
    L.grid.forEach((r, k) => slotBox(ctx, r, list[UI.page * 8 + k], UI.sel.k === UI.tab && UI.sel.i === UI.page * 8 + k, d, h.kind)); }
    if (UI.tab === 'baul' && G.baul[i].length > 8) { const list = listOf(i, 'baul'); void list; ctx.font = `800 ${14 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#ffe9a8'; ctx.fillText('‹', (L.pages.prev.x + 11 * m) * d, (L.pages.prev.y + 20 * m) * d); ctx.fillText('›', (L.pages.next.x + 11 * m) * d, (L.pages.next.y + 20 * m) * d); }
    // la pieza elegida: nombre, efecto, juego, y qué cambia (en la pestaña de talentos no va)
    const I = UI.tab === 'tal' ? { x: -9999, y: 0, w: 0, h: 0 } : L.info; ctx.fillStyle = 'rgba(16,12,26,0.92)'; ctx.beginPath(); ctx.roundRect(I.x * d, I.y * d, I.w * d, I.h * d, 10 * d); ctx.fill();
    ctx.textAlign = 'left';
    if (it) { const R = RAR[it.rar], cur = G.eq[i][it.slot]; ctx.strokeStyle = R.c; ctx.lineWidth = 1.5 * d; ctx.stroke();
      const fit = (t, size, maxW) => { let fs = size; ctx.font = `800 ${fs * fd}px Nunito, sans-serif`; while (ctx.measureText(t).width > maxW && fs > 7) { fs -= 0.5; ctx.font = `800 ${fs * fd}px Nunito, sans-serif`; } }, MW = (I.w - 20 * m) * d, X = (I.x + 10 * m) * d;
      ctx.font = `800 ${12.5 * fd}px Cinzel, serif`; ctx.fillStyle = R.c; ctx.fillText(name(it, h.kind) + (it.lvl ? ' +' + it.lvl : '') + (it.fus ? ' ✦' : ''), X, (I.y + 18 * m) * d);
      let t2 = `${R.n} · juego ${SET[it.set].n}`; fit(t2, 9.5, MW); ctx.fillStyle = '#a89878'; ctx.fillText(t2, X, (I.y + 31 * m) * d);
      let t3 = desc(it) + (it.slot === 'weapon' ? ' · ' + howOf(it, h.kind) : ''); fit(t3, 10.5, MW); ctx.fillStyle = '#efe4c8'; ctx.fillText(t3, X, (I.y + 44 * m) * d);
      const t4 = traitsOf(it).map(k => '✦ ' + TRAIT[k].n + ': ' + TRAIT[k].t).join('   '); fit(t4, 9.5, MW); ctx.fillStyle = '#ffd890'; ctx.fillText(t4, X, (I.y + 57 * m) * d);
      if (UI.sel.k !== 'eq') { const dv = val(it) - val(cur), other = it.slot === 'weapon' && cur && (it.wt | 0) !== (cur.wt | 0);
        const t5 = other ? `Otro tipo de arma: se juega distinto (ahora: ${name(cur, h.kind)})` : cur ? (dv > 0 ? 'Mejor que la puesta' : dv < 0 ? 'Peor que la puesta' : 'Igual que la puesta') + ` (${name(cur, h.kind)})` : 'Ese espacio está vacío';
        fit(t5, 10, MW); ctx.fillStyle = other ? '#9fd8ff' : dv > 0 ? '#9fe89a' : dv < 0 ? '#ff9a8a' : '#a89878'; ctx.fillText(t5, X, (I.y + 70 * m) * d); }
      const labs = UI.sel.k === 'eq' ? ['QUITAR', ''] : ['PONER', UI.sel.k === 'bag' ? 'AL BAÚL' : 'A LA MOCHILA'];
      L.btns.forEach((b, k) => { if (!labs[k]) return; ctx.fillStyle = k ? 'rgba(20,14,30,0.95)' : 'rgba(120,70,20,0.95)'; ctx.beginPath(); ctx.roundRect(b.x * d, b.y * d, b.w * d, b.h * d, b.h * d / 2); ctx.fill(); ctx.strokeStyle = '#e8b54d'; ctx.lineWidth = 1.5 * d; ctx.stroke();
        ctx.textAlign = 'center'; ctx.font = `800 ${11 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#ffe9a8'; ctx.fillText(labs[k], (b.x + b.w / 2) * d, (b.y + b.h / 2 + 4 * m) * d); ctx.textAlign = 'left'; }); }
    else { ctx.font = `800 ${10.5 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#a89878'; ctx.fillText('Toca una pieza para verla puesta.', (I.x + 10 * m) * d, (I.y + 22 * m) * d); }
    // listo
    const B = L.done; ctx.fillStyle = 'rgba(120,70,20,0.95)'; ctx.beginPath(); ctx.roundRect(B.x * d, B.y * d, B.w * d, B.h * d, B.h * d / 2); ctx.fill(); ctx.strokeStyle = '#e8b54d'; ctx.lineWidth = 1.5 * d; ctx.stroke();
    ctx.textAlign = 'center'; ctx.font = `800 ${12 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#ffe9a8'; ctx.fillText('Listo', (B.x + B.w / 2) * d, (B.y + B.h / 2 + 4 * m) * d);
    if (!Hud.touch) { ctx.font = `800 ${9 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#8a7a60'; ctx.fillText(UI.tab === 'tal' ? (i ? '4 y 5: poner un punto en cada rama · 2: cambiar de pestaña · 3: cerrar' : 'Q y E: poner un punto en cada rama · K: cambiar de pestaña · L o Esc: cerrar') : i ? 'Flechas: elegir · 1: poner/quitar · 2: mochila/baúl/talentos · M: mover · 3: cerrar' : 'WASD: elegir · J: poner/quitar · K: mochila/baúl/talentos · M: mover · L o Esc: cerrar', W / 2, H - 10 * d); }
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
    if (h) { G.shake = 6; FX.burst(h.x, h.y - 20, 24, 30, ['#ff8a3a', '#ffe080', '#ffffff', RAR[it.rar].c], 140, { add: true, g: 60 }); FX.play('gift', { x: Math.round(h.x), y: Math.round(h.y), k: 'item', r: it.rar }); FX.text(h.x, h.y - 92, '¡FUNDIDO!', RAR[it.rar].c, true); }
    sync(i);
  }
  function flay() {
    const W = innerWidth, H = innerHeight, m = Math.min(W / 844, H / 390), cell = Math.round(38 * m), gap = Math.round(5 * m), x0 = W * 0.06, y0 = H * 0.2;
    const tabs = ['fundir', 'mejorar', 'forjar'].map((id, k) => ({ id, x: x0 + k * 112 * m, y: y0 - 2 * m, w: 104 * m, h: 24 * m }));
    const cy = y0 + 40 * m;
    // fundir: lo puesto (7) y la mochila (8); a la derecha, el resultado con «?»
    const eqC = SLOTS.map((sl, c) => ({ ref: 'eq:' + sl, x: x0 + c * (cell + gap), y: cy + 12 * m, w: cell, h: cell }));
    const bagC = [0, 1, 2, 3, 4, 5, 6, 7].map(k => ({ ref: 'bag:' + k, x: x0 + k * (cell + gap), y: cy + 12 * m + cell + 24 * m, w: cell, h: cell }));
    const fx = x0 + 8 * (cell + gap) + 18 * m, fuseBox = { a: { x: fx, y: cy + 30 * m, w: cell, h: cell }, b: { x: fx + cell + 26 * m, y: cy + 30 * m, w: cell, h: cell }, r: { x: fx + 2 * cell + 52 * m, y: cy + 22 * m, w: cell * 1.4, h: cell * 1.4 } };
    // forjar: una fila por jefe vencido; mejorar: lo puesto
    const sets = (G.vencidos || []).map((set, r) => ({ set, y: cy + r * (cell + 22 * m), slots: SLOTS.map((sl, c) => ({ slot: sl, x: x0 + c * (cell + gap), y: cy + r * (cell + 22 * m) + 14 * m, w: cell, h: cell })) }));
    const ups = SLOTS.map((sl, c) => ({ slot: sl, x: x0 + c * (cell + gap), y: cy + 14 * m, w: cell, h: cell }));
    const info = { x: W * 0.06, y: H * 0.7, w: W * 0.88, h: H * 0.24 }, btn = { x: info.x + info.w - 150 * m, y: info.y + info.h / 2 - 16 * m, w: 140 * m, h: 32 * m }, done = { x: W - 96 * m - 10, y: 10, w: 96 * m, h: 30 * m };
    return { W, H, m, cell, x0, y0, cy, tabs, eqC, bagC, fuseBox, sets, ups, info, btn, done };
  }
  function pickRef(ref) { // elegir o soltar una pieza para fundir (la segunda tiene que ser del mismo espacio)
    const P = FUI.pick, i = FUI.who, it = refGet(i, ref).it; if (!it) return;
    const at = P.indexOf(ref); if (at >= 0) { P.splice(at, 1); return; }
    if (P.length === 2) P.shift();
    if (P.length === 1) { const a = refGet(i, P[0]).it; if (a && a.slot !== it.slot) P.length = 0; }
    P.push(ref);
  }
  function forgeTap(x, y) {
    if (!FUI) return false; const L = flay();
    if (FUI.reveal) { if (FUI.reveal.t > 0.6) FUI.reveal = null; return true; }
    if (inR(x, y, L.done)) { FUI = null; return true; }
    for (const t of L.tabs) if (inR(x, y, t)) { FUI.tab = t.id; FUI.sel = null; return true; }
    if (FUI.tab === 'fundir') { for (const c of L.eqC.concat(L.bagC)) if (inR(x, y, c)) pickRef(c.ref); }
    else if (FUI.tab === 'forjar') { for (const r of L.sets) for (const c of r.slots) if (inR(x, y, c)) FUI.sel = { k: 'forjar', set: r.set, slot: c.slot }; }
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
  function forgeKey(e) {
    if (!FUI) return false; const k = e.key.toLowerCase(), c = e.code;
    if (FUI.reveal) { FUI.reveal = null; return true; }
    if (c === 'Escape' || k === 'l' || c === 'Numpad3') { FUI = null; return true; }
    if (k === 'k' || c === 'Numpad2' || c === 'Period') { const T = ['fundir', 'mejorar', 'forjar']; FUI.tab = T[(T.indexOf(FUI.tab) + 1) % 3]; FUI.sel = null; FUI.cur = 0; return true; }
    const i = FUI.who, opts = [];
    if (FUI.tab === 'fundir') { for (const sl of SLOTS) if (G.eq[i][sl]) opts.push({ ref: 'eq:' + sl }); G.bag[i].forEach((_, n) => opts.push({ ref: 'bag:' + n })); opts.push({ btn: true }); }
    else if (FUI.tab === 'forjar') for (const set of G.vencidos || []) for (const sl of SLOTS) opts.push({ k: 'forjar', set, slot: sl });
    else for (const sl of SLOTS) if (G.eq[i][sl]) opts.push({ k: 'mejorar', slot: sl });
    if (!opts.length) return true; let n = FUI.cur | 0;
    if (k === 'd' || c === 'ArrowRight' || k === 's' || c === 'ArrowDown') n = (n + 1) % opts.length; else if (k === 'a' || c === 'ArrowLeft' || k === 'w' || c === 'ArrowUp') n = (n - 1 + opts.length) % opts.length;
    else if (k === 'j' || k === 'enter' || k === ' ' || c === 'Numpad1' || c === 'Comma') { const o = opts[Math.min(n, opts.length - 1)]; if (o.ref) pickRef(o.ref); else forgeDo(); return true; }
    FUI.cur = Math.min(n, opts.length - 1); const o = opts[FUI.cur]; if (!o.ref && !o.btn) FUI.sel = o; return true;
  }
  function forgeDraw(ctx) {
    if (!FUI) return; const L = flay(), d = Render.V.dpr, W = L.W * d, H = L.H * d, m = L.m, fd = d * clamp(m, 1, 1.6), i = FUI.who, h = G.heroes[i], T = G.time;
    // llegó el resultado de una fusión (aquí o desde el anfitrión): se revela
    if (G.itemCard && G.itemCard.it && G.itemCard.it.fus && G.itemCard.who === i && G.itemCard.it.id !== FUI.seen) { FUI.seen = G.itemCard.it.id; FUI.reveal = { it: G.itemCard.it, t: 0 }; }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(14,6,4,0.93)'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.22 + 0.05 * Math.sin(T * 3); ctx.drawImage(FX.glow('#ff8a3a'), W * 0.2, H * 0.5, W * 0.6, H * 0.8); ctx.restore();
    ctx.textAlign = 'left'; ctx.font = `800 ${Math.min(22 * d, H * 0.06)}px Cinzel, serif`; ctx.fillStyle = '#ffb060'; ctx.fillText('La forja', L.x0 * d, (L.y0 - 22 * m) * d);
    ctx.font = `800 ${10.5 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#e8d39a'; ctx.fillText(`Partes ${G.parts} · Oro ${G.gold} · para ${Game.PCOL[i].name} · ${h.name}`, (L.x0 + 110 * m) * d, (L.y0 - 22 * m) * d);
    for (const t of L.tabs) { const on = FUI.tab === t.id; ctx.fillStyle = on ? 'rgba(130,60,16,0.96)' : 'rgba(30,14,10,0.9)'; ctx.beginPath(); ctx.roundRect(t.x * d, t.y * d, t.w * d, t.h * d, 6 * d); ctx.fill(); ctx.strokeStyle = on ? '#ffd890' : 'rgba(232,181,77,0.5)'; ctx.lineWidth = d; ctx.stroke();
      ctx.textAlign = 'center'; ctx.font = `800 ${10.5 * fd}px Nunito, sans-serif`; ctx.fillStyle = on ? '#ffe9a8' : '#a89878'; ctx.fillText({ fundir: 'FUNDIR', mejorar: 'MEJORAR', forjar: 'FORJAR' }[t.id], (t.x + t.w / 2) * d, (t.y + t.h / 2 + 4 * m) * d); }
    ctx.textAlign = 'left';
    const I = L.info; let title = '', line = '', line2 = '', cost = null, can = false, label = '';
    if (FUI.tab === 'fundir') {
      ctx.font = `800 ${9.5 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#c9a070'; ctx.fillText('PUESTO', L.x0 * d, (L.cy + 8 * m) * d); ctx.fillText('MOCHILA', L.x0 * d, (L.bagC[0].y - 4 * m) * d);
      const P = FUI.pick, mark = (c, it) => { const n = P.indexOf(c.ref); slotBox(ctx, c, it, n >= 0, d, h.kind); if (n >= 0) { ctx.fillStyle = n ? '#7fd8ff' : '#ffb060'; ctx.beginPath(); ctx.arc((c.x + c.w - 4 * m) * d, (c.y + 4 * m) * d, 6 * m * d, 0, TAU); ctx.fill(); ctx.fillStyle = '#140c14'; ctx.textAlign = 'center'; ctx.font = `800 ${9 * fd}px Nunito, sans-serif`; ctx.fillText(n ? 'B' : 'A', (c.x + c.w - 4 * m) * d, (c.y + 7 * m) * d); ctx.textAlign = 'left'; } };
      const first = P[0] && refGet(i, P[0]).it;
      for (const c of L.eqC) { const it = G.eq[i][c.ref.slice(3)]; ctx.globalAlpha = first && it && it.slot !== first.slot && !P.includes(c.ref) ? 0.35 : 1; mark(c, it); }
      for (const c of L.bagC) { const it = G.bag[i][c.ref.slice(4) | 0]; ctx.globalAlpha = first && it && it.slot !== first.slot && !P.includes(c.ref) ? 0.35 : 1; mark(c, it); }
      ctx.globalAlpha = 1;
      // A + B = ?
      const F = fuseOk(), B = L.fuseBox; slotBox(ctx, B.a, F.a, false, d, h.kind); slotBox(ctx, B.b, F.b, false, d, h.kind);
      ctx.font = `800 ${18 * fd}px Cinzel, serif`; ctx.fillStyle = '#ffd890'; ctx.textAlign = 'center'; ctx.fillText('+', (B.a.x + B.a.w + 13 * m) * d, (B.a.y + B.a.h / 2 + 6 * m) * d); ctx.fillText('=', (B.b.x + B.b.w + 13 * m) * d, (B.a.y + B.a.h / 2 + 6 * m) * d);
      const R = B.r, glow = F.a && F.b ? RAR[fuseRar(F.a, F.b)].c : 'rgba(232,181,77,0.4)';
      ctx.fillStyle = 'rgba(30,14,10,0.95)'; ctx.beginPath(); ctx.roundRect(R.x * d, R.y * d, R.w * d, R.h * d, 9 * d); ctx.fill(); ctx.strokeStyle = glow; ctx.lineWidth = 2 * d; ctx.stroke();
      if (F.a && F.b) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45 + 0.2 * Math.sin(T * 5); ctx.drawImage(FX.glow(glow), R.x * d, R.y * d, R.w * d, R.h * d); ctx.restore(); }
      ctx.font = `800 ${28 * fd}px Cinzel, serif`; ctx.fillStyle = '#ffe9a8'; ctx.fillText('?', (R.x + R.w / 2) * d, (R.y + R.h / 2 + 10 * m) * d); ctx.textAlign = 'left';
      cost = fuseCost(); can = F.can; label = 'FUNDIR';
      if (!F.a) { title = 'Elige dos piezas para fundir'; line = 'Dos armas → un arma de OTRO tipo · dos piezas del mismo espacio → una nueva con los dos rasgos'; line2 = 'La rareza se sabe; lo que sale, no: esa es la suerte.'; }
      else if (!F.b) { title = 'Ahora otra pieza: ' + (F.a.slot === 'weapon' ? 'otra arma' : 'del mismo espacio'); line = 'Elegiste ' + name(F.a, h.kind); }
      else { const rr2 = fuseRar(F.a, F.b); title = 'Saldrá: ' + (F.a.slot === 'weapon' ? 'un arma nueva · ' + RAR[rr2].n : NOUN[F.a.slot] + ' · ' + RAR[rr2].n);
        line = F.a.slot === 'weapon' ? 'Puede ser: ' + fuseTypes(F.a, F.b).map(t => WNAME[h.kind][t]).join(', ') + ' (no se sabe cuál)' : 'Con los rasgos ' + Array.from(new Set(traitsOf(F.a).concat(traitsOf(F.b)))).slice(0, 2).map(k => TRAIT[k].n).join(' y ') + '; el juego, uno de los dos';
        line2 = 'Se pierden las dos piezas.'; }
    } else if (FUI.tab === 'forjar') {
      ctx.font = `800 ${10 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#c9a070';
      if (!L.sets.length) { ctx.fillStyle = '#a89878'; ctx.fillText('Vence a un jefe y tráeme sus partes: forjo piezas de su juego.', L.x0 * d, (L.cy + 14 * m) * d); }
      for (const r of L.sets) { ctx.fillStyle = '#e8dcc0'; ctx.font = `800 ${10 * fd}px Nunito, sans-serif`; ctx.fillText(`Juego ${SET[r.set].n} · ${SET[r.set].bono}`, L.x0 * d, (r.y + 10 * m) * d);
        for (const c of r.slots) slotBox(ctx, c, make(r.set, c.slot, 2), FUI.sel && FUI.sel.k === 'forjar' && FUI.sel.set === r.set && FUI.sel.slot === c.slot, d, h.kind); }
      const S = FUI.sel; if (S && S.k === 'forjar') { const it = make(S.set, S.slot, 2); cost = forgeCost(); title = 'Forjar: ' + name(it, h.kind); line = desc(it) + ' · ' + RAR[2].n + ' · ✦ ' + TRAIT[worldOf(it)].n; can = G.parts >= cost.p && G.gold >= cost.o; label = 'FORJAR'; }
      else { title = 'Toca una pieza del juego de un jefe para forjarla.'; }
    } else {
      ctx.font = `800 ${10 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#c9a070'; ctx.fillText('LO QUE LLEVAS PUESTO (dos mejoras por pieza, +25 % cada una)', L.x0 * d, (L.cy + 8 * m) * d);
      for (const c of L.ups) slotBox(ctx, c, G.eq[i][c.slot], FUI.sel && FUI.sel.k === 'mejorar' && FUI.sel.slot === c.slot, d, h.kind);
      const S = FUI.sel, cur = S && S.k === 'mejorar' ? G.eq[i][S.slot] : null;
      if (cur) { const nx = Object.assign({}, cur, { lvl: Math.min(2, (cur.lvl || 0) + 1) }), maxd = (cur.lvl || 0) >= 2; cost = upCost(cur);
        title = maxd ? name(cur, h.kind) + ' +2 (ya no se mejora más)' : 'Mejorar: ' + name(cur, h.kind) + ' +' + nx.lvl; line = maxd ? desc(cur) : desc(cur) + '  →  ' + desc(nx); can = !maxd && G.parts >= cost.p && G.gold >= cost.o; label = 'MEJORAR'; }
      else title = 'Toca una de tus piezas: se ve antes cómo queda.';
    }
    // detalle y botón
    ctx.fillStyle = 'rgba(20,10,8,0.94)'; ctx.beginPath(); ctx.roundRect(I.x * d, I.y * d, I.w * d, I.h * d, 10 * d); ctx.fill(); ctx.strokeStyle = 'rgba(255,160,80,0.6)'; ctx.lineWidth = 1.5 * d; ctx.stroke();
    const MW = (I.w - 180 * m) * d, fit = (t, size, font) => { let fs = size; ctx.font = `800 ${fs * fd}px ${font}`; while (ctx.measureText(t).width > MW && fs > 7) { fs -= 0.5; ctx.font = `800 ${fs * fd}px ${font}`; } };
    ctx.textAlign = 'left'; fit(title, 12.5, 'Cinzel, serif'); ctx.fillStyle = '#ffe0a8'; ctx.fillText(title, (I.x + 12 * m) * d, (I.y + 20 * m) * d);
    if (line) { fit(line, 10.5, 'Nunito, sans-serif'); ctx.fillStyle = '#efe4c8'; ctx.fillText(line, (I.x + 12 * m) * d, (I.y + 36 * m) * d); }
    if (line2) { fit(line2, 10, 'Nunito, sans-serif'); ctx.fillStyle = '#c9a070'; ctx.fillText(line2, (I.x + 12 * m) * d, (I.y + 50 * m) * d); }
    if (cost) { ctx.font = `800 ${10.5 * fd}px Nunito, sans-serif`; ctx.fillStyle = can ? '#9fe89a' : G.parts < cost.p || G.gold < cost.o ? '#ff9a8a' : '#c9a070'; ctx.fillText(`Cuesta ${cost.p} partes y ${cost.o} de oro`, (I.x + 12 * m) * d, (I.y + (line2 ? 64 : 54) * m) * d);
      const B = L.btn; ctx.fillStyle = can ? 'rgba(150,70,20,0.95)' : 'rgba(40,30,30,0.9)'; ctx.beginPath(); ctx.roundRect(B.x * d, B.y * d, B.w * d, B.h * d, B.h * d / 2); ctx.fill(); ctx.strokeStyle = '#e8b54d'; ctx.lineWidth = 1.5 * d; ctx.stroke();
      ctx.textAlign = 'center'; ctx.font = `800 ${12 * fd}px Nunito, sans-serif`; ctx.fillStyle = can ? '#ffe9a8' : '#8a7a60'; ctx.fillText(label, (B.x + B.w / 2) * d, (B.y + B.h / 2 + 4 * m) * d); }
    const Bd = L.done; ctx.fillStyle = 'rgba(120,70,20,0.95)'; ctx.beginPath(); ctx.roundRect(Bd.x * d, Bd.y * d, Bd.w * d, Bd.h * d, Bd.h * d / 2); ctx.fill(); ctx.strokeStyle = '#e8b54d'; ctx.lineWidth = 1.5 * d; ctx.stroke();
    ctx.textAlign = 'center'; ctx.font = `800 ${12 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#ffe9a8'; ctx.fillText('Listo', (Bd.x + Bd.w / 2) * d, (Bd.y + Bd.h / 2 + 4 * m) * d);
    if (!Hud.touch) { ctx.font = `800 ${9 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#8a7a60'; ctx.fillText(i ? 'flechas: elegir · 1: tomar / usar · 2: otra mesa · 3: cerrar' : 'WASD: elegir · J: tomar / usar · K: otra mesa · L: cerrar', W / 2, H - 8 * d); }
    // la revelación: lo que salió de la fusión, grande y con luz
    const RV = FUI.reveal; if (RV) { RV.t += 1 / 60; const it = RV.it, Rr = RAR[it.rar], p = clamp(RV.t / 0.5, 0, 1), cx = W / 2, cy2 = H * 0.42;
      ctx.fillStyle = `rgba(8,4,2,${0.75 * p})`; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = p * (0.8 + 0.2 * Math.sin(T * 6)); const gr = H * 0.55 * (0.6 + 0.4 * ease.out(p)); ctx.drawImage(FX.glow(Rr.c), cx - gr, cy2 - gr, gr * 2, gr * 2);
      for (let k = 0; k < 12; k++) { const an = k / 12 * TAU + T * 0.6, L2 = gr * 0.95; ctx.globalAlpha = 0.25 * p; ctx.strokeStyle = Rr.c; ctx.lineWidth = 3 * d; ctx.beginPath(); ctx.moveTo(cx + Math.cos(an) * gr * 0.3, cy2 + Math.sin(an) * gr * 0.3); ctx.lineTo(cx + Math.cos(an) * L2, cy2 + Math.sin(an) * L2); ctx.stroke(); } ctx.restore();
      const ic = iconOf(it, h.kind), sc = Math.max(3, Math.round(H * 0.2 / ic.height * ease.back(p))); ctx.imageSmoothingEnabled = false; ctx.drawImage(ic, Math.round(cx - ic.width * sc / 2), Math.round(cy2 - ic.height * sc / 2), ic.width * sc, ic.height * sc);
      ctx.globalAlpha = clamp((RV.t - 0.3) / 0.3, 0, 1); ctx.textAlign = 'center'; ctx.font = `800 ${Math.min(26 * d, H * 0.07)}px Cinzel, serif`; ctx.fillStyle = Rr.c; ctx.fillText(name(it, h.kind), cx, cy2 + H * 0.2);
      ctx.font = `800 ${11 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#efe4c8'; ctx.fillText(`${Rr.n} · ${desc(it)}${it.slot === 'weapon' ? ' · ' + howOf(it, h.kind) : ''}`, cx, cy2 + H * 0.2 + 18 * d);
      ctx.fillStyle = '#ffd890'; ctx.fillText(traitsOf(it).map(k => '✦ ' + TRAIT[k].n + ': ' + TRAIT[k].t).join('   '), cx, cy2 + H * 0.2 + 34 * d);
      ctx.fillStyle = '#a89878'; ctx.fillText(Hud.touch ? 'toca para seguir' : 'cualquier tecla para seguir', cx, cy2 + H * 0.2 + 52 * d); ctx.globalAlpha = 1; }
    ctx.restore();
  }
  // en línea: el anfitrión hace lo que pide el otro
  if (typeof NetPlay !== 'undefined') NetPlay.onMsg(dm => { if (dm && dm.t === 'equip' && NetPlay.isHost && G.net && (dm.who === 0 || dm.who === 1) && NetPlay.local(dm.who) < 0) act(dm.who, String(dm.op), dm.k, dm.op === 'forjar' || dm.op === 'fundir' ? String(dm.idx) : dm.idx | 0); });
  return { WNAME, WHOW, TRAIT, traitsOf, SLOTS, RAR, SET, WORLD_SET, make, give, drop, bossDrop, load, saveData, sync, name, desc, val, icon, tick, drawCard, hasSet, setCount, fromGear, ensure, open, close, isOpen: () => !!UI || !!FUI, draw: ctx => { draw(ctx); forgeDraw(ctx); },
    tap: (x, y) => (FUI ? forgeTap(x, y) : tap(x, y)), key: e => (FUI ? forgeKey(e) : key(e)), act, openForge, forgeOpen, forgeCost, upCost };
})();
