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
  };
  const WORLD_SET = { babilonia: 'jardines', egipto: 'nilo', angkor: 'selva' };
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
  function name(it, kind) { const S = SET[it.set] || SET.jardines; if (it.slot === 'weapon') return (WEAPON[kind] || 'Arma') + ' ' + S.n; return S.names[it.slot] || NOUN[it.slot] + ' ' + S.n; }
  function make(set, slot, rar) { return { id: newId(), slot, set, rar: clamp(rar | 0, 0, 4), lvl: 0 }; }
  const desc = it => FX_[it.slot].t(val(it));
  /* ---------- estado ---------- */
  function ensure() { for (const k of ['eq', 'bag', 'baul']) if (!Array.isArray(G[k]) || G[k].length !== 2) G[k] = k === 'eq' ? [{}, {}] : [[], []]; }
  function sync(i) { // lo puesto → lo que se dibuja
    ensure(); const eq = G.eq[i], g = {}; for (const s of DRAWN) if (eq[s]) g[s] = eq[s].rar >= 4 ? 2 : 1;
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
    let put = !cur || it.rar > cur.rar || (it.rar === cur.rar && (it.lvl || 0) > (cur.lvl || 0));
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
    const w = (SRC[src] || SRC.premio).slice(), n = G.floor ? G.floor.n : 1; if (n > 1) { w[0] = Math.max(0, w[0] - 12 * (n - 1)); w[2] += 6 * (n - 1); w[3] += 3 * (n - 1); }
    const tot = w.reduce((a, b) => a + b, 0); let r = rnd() * tot; for (let k = 0; k < 5; k++) { r -= w[k]; if (r < 0) return k; } return 1;
  }
  function drop(i, src, set, slot) {
    const world = G.floor ? G.floor.world : 'babilonia'; set = set || WORLD_SET[world] || 'jardines';
    if (!slot) { const empty = SLOTS.filter(s => !G.eq[i][s]); slot = empty.length && rnd() < 0.55 ? pick(empty) : pick(SLOTS); }
    return give(i, make(set, slot, roll(src)), src);
  }
  // los jefes: una pieza de su juego a cada uno; si nadie cayó, la mejor
  function bossDrop(set) {
    const src = G.foes.find(e => e.boss && !e.inert) || G.foes.find(e => e.boss); if (src) Game.giftFrom(src.x, src.y - 60); // las piezas salen del jefe vencido
    const clean = !G.bossFall; G.vencidos = Array.from(new Set((G.vencidos || []).concat([set])));
    for (const i of [0, 1]) { const have = SLOTS.filter(s => G.eq[i][s] && G.eq[i][s].set === set), free = SLOTS.filter(s => !have.includes(s)), slot = pick(free.length ? free : SLOTS);
      const rar = clean ? (rnd() < 0.25 ? 4 : 3) : rnd() < 0.5 ? 1 : 2; give(i, make(set, slot, rar), 'jefe'); }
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
  Game.dodgeMod = h => 1 + v(h, 'cape');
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
    const ic = icon(it.slot), sc = Math.max(2, Math.round(2.4 * d)); ctx.imageSmoothingEnabled = false; ctx.drawImage(ic, Math.round(x + 40 * d - 8 * sc), Math.round(y + h / 2 - 8 * sc), 16 * sc, 16 * sc);
    ctx.textAlign = 'left'; ctx.font = `800 ${13 * d}px Cinzel, serif`; ctx.fillStyle = R.c; ctx.fillText(name(it, C.kind) + (it.lvl ? ' +' + it.lvl : ''), x + 70 * d, y + 22 * d);
    ctx.font = `800 ${10 * d}px Nunito, sans-serif`; ctx.fillStyle = '#e8dcc0'; ctx.fillText(desc(it), x + 70 * d, y + 37 * d);
    ctx.fillStyle = '#a89878'; ctx.fillText(`${R.n} · ${Game.PCOL[C.who].name} · ${C.put ? 'puesta' : 'a la mochila'}`, x + 70 * d, y + 50 * d);
    ctx.restore();
  }
  // íconos de los espacios (16×16)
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
      const ic = icon(it.slot), sc = Math.max(1, Math.floor(w * 0.62 / 16)); ctx.imageSmoothingEnabled = false; ctx.drawImage(ic, Math.round(x + w / 2 - 8 * sc), Math.round(y + h / 2 - 8 * sc), 16 * sc, 16 * sc);
      if (it.lvl) { ctx.font = `800 ${9 * d}px Nunito, sans-serif`; ctx.fillStyle = '#ffe9a8'; ctx.textAlign = 'right'; ctx.fillText('+' + it.lvl, x + w - 4 * d, y + 11 * d); } }
    void kind;
  }
  function draw(ctx) {
    if (!UI) return; UI.t += 1 / 60; const L = lay(), d = Render.V.dpr, i = UI.who, h = G.heroes[i], W = L.W * d, H = L.H * d, m = L.m, fd = d * clamp(m, 1, 1.6);
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = 'rgba(6,4,12,0.92)'; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center'; ctx.font = `800 ${Math.min(22 * d, H * 0.06)}px Cinzel, serif`; ctx.fillStyle = Game.PCOL[i].hex; ctx.fillText(`Equipo · ${Game.PCOL[i].name} · ${h.name}`, L.midX * d, L.topY * d - 14 * d);
    // el héroe grande (con la pieza elegida puesta para comparar)
    const it = selected(), prev = it && UI.sel.k !== 'eq' ? Object.assign({}, G.gear[i], { [it.slot]: it.slot === 'amulet' ? undefined : it.rar >= 4 ? 2 : 1 }) : G.gear[i];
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
      ctx.font = `800 ${12.5 * fd}px Cinzel, serif`; ctx.fillStyle = R.c; ctx.fillText(name(it, h.kind) + (it.lvl ? ' +' + it.lvl : ''), (I.x + 10 * m) * d, (I.y + 20 * m) * d);
      ctx.font = `800 ${9.5 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#a89878'; ctx.fillText(`${R.n} · juego ${SET[it.set].n}`, (I.x + 10 * m) * d, (I.y + 34 * m) * d);
      ctx.fillStyle = '#efe4c8'; ctx.font = `800 ${10.5 * fd}px Nunito, sans-serif`; ctx.fillText(desc(it), (I.x + 10 * m) * d, (I.y + 50 * m) * d);
      if (UI.sel.k !== 'eq') { const dv = val(it) - val(cur); ctx.fillStyle = dv > 0 ? '#9fe89a' : dv < 0 ? '#ff9a8a' : '#a89878'; ctx.fillText(cur ? (dv > 0 ? 'Mejor que la puesta' : dv < 0 ? 'Peor que la puesta' : 'Igual que la puesta') + ` (${name(cur, h.kind)})` : 'Ese espacio está vacío', (I.x + 10 * m) * d, (I.y + 64 * m) * d); }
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
     LA FORJA — el herrero hace piezas del juego de cada jefe vencido (épicas)
     y mejora las piezas puestas (dos veces). Partes y oro son de los dos.
     ===================================================================== */
  let FUI = null; // { who, sel: {k:'forjar', set, slot} | {k:'mejorar', slot} }
  function openForge(who) { ensure(); if (typeof Torre !== 'undefined') { Torre.toggleMap(false); Torre.showMap(0); } G.itemCard = null; FUI = { who, sel: null }; }
  const forgeOpen = () => !!FUI;
  function flay() {
    const W = innerWidth, H = innerHeight, m = Math.min(W / 844, H / 390), cell = Math.round(36 * m), gap = Math.round(5 * m), x0 = W * 0.06, y0 = H * 0.2;
    const sets = (G.vencidos || []).map((set, r) => ({ set, y: y0 + 18 * m + r * (cell + 22 * m), slots: SLOTS.map((sl, c) => ({ slot: sl, x: x0 + c * (cell + gap), y: y0 + 18 * m + r * (cell + 22 * m) + 14 * m, w: cell, h: cell })) }));
    const ux = W * 0.56, ups = SLOTS.map((sl, c) => ({ slot: sl, x: ux + (c % 4) * (cell + gap), y: y0 + 18 * m + Math.floor(c / 4) * (cell + 18 * m), w: cell, h: cell }));
    const info = { x: W * 0.06, y: H * 0.68, w: W * 0.88, h: H * 0.24 }, btn = { x: info.x + info.w - 150 * m, y: info.y + info.h / 2 - 16 * m, w: 140 * m, h: 32 * m }, done = { x: W - 96 * m - 10, y: 10, w: 96 * m, h: 30 * m };
    return { W, H, m, cell, x0, y0, ux, sets, ups, info, btn, done };
  }
  function forgeTap(x, y) {
    if (!FUI) return false; const L = flay();
    if (inR(x, y, L.done)) { FUI = null; return true; }
    for (const r of L.sets) for (const c of r.slots) if (inR(x, y, c)) FUI.sel = { k: 'forjar', set: r.set, slot: c.slot };
    for (const c of L.ups) if (inR(x, y, c) && G.eq[FUI.who][c.slot]) FUI.sel = { k: 'mejorar', slot: c.slot };
    if (FUI.sel && inR(x, y, L.btn)) forgeDo();
    return true;
  }
  function forgeDo() { const S = FUI.sel; if (!S) return; if (S.k === 'forjar') request('forjar', S.set, S.slot); else request('mejorar', S.slot); }
  function forgeKey(e) {
    if (!FUI) return false; const k = e.key.toLowerCase(), c = e.code;
    if (c === 'Escape' || k === 'l' || c === 'Numpad3') { FUI = null; return true; }
    const opts = []; for (const set of G.vencidos || []) for (const sl of SLOTS) opts.push({ k: 'forjar', set, slot: sl }); for (const sl of SLOTS) if (G.eq[FUI.who][sl]) opts.push({ k: 'mejorar', slot: sl });
    if (!opts.length) return true; let i = FUI.sel ? opts.findIndex(o => o.k === FUI.sel.k && o.slot === FUI.sel.slot && o.set === FUI.sel.set) : -1;
    if (k === 'd' || c === 'ArrowRight' || k === 's' || c === 'ArrowDown') i = (i + 1) % opts.length; else if (k === 'a' || c === 'ArrowLeft' || k === 'w' || c === 'ArrowUp') i = (i - 1 + opts.length) % opts.length;
    else if (k === 'j' || k === 'enter' || k === ' ' || c === 'Numpad1' || c === 'Comma') { forgeDo(); return true; }
    FUI.sel = opts[Math.max(0, i)]; return true;
  }
  function forgeDraw(ctx) {
    if (!FUI) return; const L = flay(), d = Render.V.dpr, W = L.W * d, H = L.H * d, m = L.m, fd = d * clamp(m, 1, 1.6), i = FUI.who, h = G.heroes[i];
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(14,6,4,0.93)'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25; ctx.drawImage(FX.glow('#ff8a3a'), W * 0.2, H * 0.5, W * 0.6, H * 0.8); ctx.restore();
    ctx.textAlign = 'left'; ctx.font = `800 ${Math.min(22 * d, H * 0.06)}px Cinzel, serif`; ctx.fillStyle = '#ffb060'; ctx.fillText('La forja de Gimil', L.x0 * d, (L.y0 - 22 * m) * d);
    ctx.font = `800 ${10.5 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#e8d39a'; ctx.fillText(`Partes ${G.parts} · Oro ${G.gold} · para ${Game.PCOL[i].name} · ${h.name}`, L.x0 * d, (L.y0 - 6 * m) * d);
    ctx.fillStyle = '#c9a070'; ctx.fillText('FORJAR (piezas épicas del juego de cada jefe vencido)', L.x0 * d, (L.y0 + 10 * m) * d);
    if (!L.sets.length) { ctx.fillStyle = '#a89878'; ctx.fillText('Vence a un jefe y tráeme sus partes.', L.x0 * d, (L.y0 + 36 * m) * d); }
    for (const r of L.sets) { ctx.fillStyle = '#e8dcc0'; ctx.font = `800 ${10 * fd}px Nunito, sans-serif`; ctx.fillText(`Juego ${SET[r.set].n} · ${SET[r.set].bono}`, L.x0 * d, (r.y + 10 * m) * d);
      for (const c of r.slots) slotBox(ctx, c, make(r.set, c.slot, 2), FUI.sel && FUI.sel.k === 'forjar' && FUI.sel.set === r.set && FUI.sel.slot === c.slot, d, h.kind); }
    ctx.fillStyle = '#c9a070'; ctx.font = `800 ${10.5 * fd}px Nunito, sans-serif`; ctx.fillText('MEJORAR LO PUESTO (dos veces cada pieza)', L.ux * d, (L.y0 + 10 * m) * d);
    for (const c of L.ups) { slotBox(ctx, c, G.eq[i][c.slot], FUI.sel && FUI.sel.k === 'mejorar' && FUI.sel.slot === c.slot, d, h.kind); }
    // detalle y botón
    const I = L.info, S = FUI.sel; ctx.fillStyle = 'rgba(20,10,8,0.94)'; ctx.beginPath(); ctx.roundRect(I.x * d, I.y * d, I.w * d, I.h * d, 10 * d); ctx.fill(); ctx.strokeStyle = 'rgba(255,160,80,0.6)'; ctx.lineWidth = 1.5 * d; ctx.stroke();
    ctx.textAlign = 'left';
    if (S) { let it, cost, title, line, can;
      if (S.k === 'forjar') { it = make(S.set, S.slot, 2); cost = forgeCost(); title = 'Forjar: ' + name(it, h.kind); line = desc(it) + ' · ' + RAR[2].n; }
      else { const cur = G.eq[i][S.slot]; it = Object.assign({}, cur, { lvl: Math.min(2, (cur.lvl || 0) + 1) }); cost = upCost(cur); title = (cur.lvl || 0) >= 2 ? name(cur, h.kind) + ' +2 (ya no se mejora más)' : 'Mejorar: ' + name(cur, h.kind) + ' a +' + it.lvl; line = desc(cur) + '  →  ' + desc(it); }
      can = G.parts >= cost.p && G.gold >= cost.o && !(S.k === 'mejorar' && (G.eq[i][S.slot].lvl || 0) >= 2);
      ctx.font = `800 ${12.5 * fd}px Cinzel, serif`; ctx.fillStyle = RAR[it.rar].c; ctx.fillText(title, (I.x + 12 * m) * d, (I.y + 22 * m) * d);
      ctx.font = `800 ${10.5 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#efe4c8'; ctx.fillText(line, (I.x + 12 * m) * d, (I.y + 40 * m) * d);
      ctx.fillStyle = can ? '#9fe89a' : '#ff9a8a'; ctx.fillText(`Cuesta ${cost.p} partes y ${cost.o} de oro`, (I.x + 12 * m) * d, (I.y + 56 * m) * d);
      const B = L.btn; ctx.fillStyle = can ? 'rgba(150,70,20,0.95)' : 'rgba(40,30,30,0.9)'; ctx.beginPath(); ctx.roundRect(B.x * d, B.y * d, B.w * d, B.h * d, B.h * d / 2); ctx.fill(); ctx.strokeStyle = '#e8b54d'; ctx.lineWidth = 1.5 * d; ctx.stroke();
      ctx.textAlign = 'center'; ctx.font = `800 ${12 * fd}px Nunito, sans-serif`; ctx.fillStyle = can ? '#ffe9a8' : '#8a7a60'; ctx.fillText(S.k === 'forjar' ? 'FORJAR' : 'MEJORAR', (B.x + B.w / 2) * d, (B.y + B.h / 2 + 4 * m) * d); }
    else { ctx.font = `800 ${10.5 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#a89878'; ctx.fillText('Toca una pieza para forjarla o una de las tuyas para mejorarla.', (I.x + 12 * m) * d, (I.y + 24 * m) * d); }
    const B = L.done; ctx.fillStyle = 'rgba(120,70,20,0.95)'; ctx.beginPath(); ctx.roundRect(B.x * d, B.y * d, B.w * d, B.h * d, B.h * d / 2); ctx.fill(); ctx.strokeStyle = '#e8b54d'; ctx.lineWidth = 1.5 * d; ctx.stroke();
    ctx.textAlign = 'center'; ctx.font = `800 ${12 * fd}px Nunito, sans-serif`; ctx.fillStyle = '#ffe9a8'; ctx.fillText('Listo', (B.x + B.w / 2) * d, (B.y + B.h / 2 + 4 * m) * d);
    ctx.restore();
  }
  // en línea: el anfitrión hace lo que pide el otro
  if (typeof NetPlay !== 'undefined') NetPlay.onMsg(dm => { if (dm && dm.t === 'equip' && NetPlay.isHost && G.net && (dm.who === 0 || dm.who === 1) && NetPlay.local(dm.who) < 0) act(dm.who, String(dm.op), dm.k, dm.op === 'forjar' ? String(dm.idx) : dm.idx | 0); });
  return { SLOTS, RAR, SET, WORLD_SET, make, give, drop, bossDrop, load, saveData, sync, name, desc, val, icon, tick, drawCard, hasSet, setCount, fromGear, ensure, open, close, isOpen: () => !!UI || !!FUI, draw: ctx => { draw(ctx); forgeDraw(ctx); },
    tap: (x, y) => (FUI ? forgeTap(x, y) : tap(x, y)), key: e => (FUI ? forgeKey(e) : key(e)), act, openForge, forgeOpen, forgeCost, upCost };
})();
