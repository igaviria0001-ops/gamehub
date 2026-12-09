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
    G.eq = [{}, {}]; G.bag = [[], []]; G.baul = [[], []];
    if (save && Array.isArray(save.eq)) { G.eq = save.eq.map(e => Object.assign({}, e || {})); G.bag = (save.mochila || [[], []]).map(b => (Array.isArray(b) ? b.slice(0, 8) : [])); G.baul = (save.baul || [[], []]).map(b => (Array.isArray(b) ? b.slice() : [])); }
    else if (save && Array.isArray(save.gear)) G.eq = save.gear.map(fromGear);
    ensure(); for (const i of [0, 1]) sync(i);
  }
  const saveData = () => ({ eq: G.eq, mochila: G.bag, baul: G.baul });
  /* ---------- dar una pieza ---------- */
  // se pone sola si el espacio está vacío o la nueva es mejor; lo que sale va a la mochila (llena: al baúl)
  function give(i, it, from) {
    ensure(); const h = G.heroes[i], cur = G.eq[i][it.slot];
    let put = !cur || it.rar > cur.rar || (it.rar === cur.rar && (it.lvl || 0) > (cur.lvl || 0));
    if (put) { G.eq[i] = Object.assign({}, G.eq[i], { [it.slot]: it }); if (cur) stash(i, cur); sync(i); }
    else stash(i, it);
    G.itemCard = { it, who: i, t: 0, put, kind: h ? h.kind : 'guard' };
    if (h) { const col = RAR[it.rar].c; FX.text(h.x, h.y - 80, put ? '¡NUEVA PIEZA!' : '+1 A LA MOCHILA', col, true);
      FX.burst(h.x, h.y, 30, 24, [col, '#ffffff', RAR[it.rar].c2], 90, { add: true, g: 40 }); FX.add({ k: 'ring', x: h.x, y: h.y, r0: 4, r1: 44, w: 3, col: 'rgba(255,255,255,A)', life: 0.5 }); }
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
    const clean = !G.bossFall;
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
    let m = 1 + v(from, 'weapon'); if (hasSet(from, 'lamassu')) m += 0.15; if (e.boss && hasSet(from, 'naga')) m += 0.2; return amt * m; };
  const prevCrit = Game.critMul; // (solo se pide en un crítico: ahí cura el juego de la Esfinge)
  Game.critMul = h => { if (hasSet(h, 'esfinge') && !h.down) h.hp = Math.min(1, h.hp + 0.012); return (prevCrit ? prevCrit(h) : 1) * (1 + v(h, 'head')); };
  Game.hurtMod = (h, amt) => amt * (1 - v(h, 'chest')) * (hasSet(h, 'nilo') ? 0.9 : 1);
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
  return { SLOTS, RAR, SET, WORLD_SET, make, give, drop, bossDrop, load, saveData, sync, name, desc, val, icon, tick, drawCard, hasSet, setCount, fromGear, ensure };
})();
