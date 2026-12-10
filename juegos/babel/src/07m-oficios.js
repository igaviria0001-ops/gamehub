/* =========================================================================
   NIVEL Y TALENTOS DEL OFICIO (fase 8) — cada oficio sube de nivel por su
   cuenta (experiencia por criaturas, jefes y salas despejadas) y cada nivel
   da un punto para un árbol chico: dos ramas de cinco. Se guarda en este
   aparato, aparte de las partidas (bab_oficios_nivel): lo ganado no se
   pierde nunca.
   En línea: cada aparato manda sus talentos al empezar (y al cambiarlos) y el
   anfitrión cuenta la experiencia de cada héroe (va en «sl»); cada aparato
   suma la de su propio héroe.
   ========================================================================= */
const Oficios = (() => {
  const G = Game.G, KEY = 'oficios_nivel', MAX = 10;
  // cada rama: nombre, valor con r puntos y de qué es
  const TREE = {
    guard: [{ n: 'Muralla', v: r => `−${r * 3} %`, u: 'de daño recibido' }, { n: 'Lanza', v: r => `+${r * 4} %`, u: 'de daño' }],
    arch: [{ n: 'Ojo de halcón', v: r => `+${r * 6} %`, u: 'de daño crítico' }, { n: 'Viento', v: r => `+${r * 3} %`, u: 'de velocidad' }],
    alch: [{ n: 'Alquimia', v: r => `+${r * 6} %`, u: 'de rapidez del especial' }, { n: 'Veneno', v: r => `+${r * 4} %`, u: 'de daño' }],
    dancer: [{ n: 'Danza', v: r => `+${r * 5} %`, u: 'de esquive (dura más y vuelve antes)' }, { n: 'Filo', v: r => `+${r * 4} %`, u: 'de daño' }],
  };
  const need = l => Math.round(80 * Math.pow(l, 1.35)); // experiencia para pasar del nivel l al l+1
  function all() { return Object.assign({}, Store.get(KEY, {})); }
  function rec(kind) { const a = all(); return Object.assign({ xp: 0, tal: [0, 0] }, a[kind] || {}); }
  function put(kind, r) { const a = all(); a[kind] = r; Store.set(KEY, a); }
  function levelOf(xp) { let l = 1, x = xp; while (l < MAX && x >= need(l)) { x -= need(l); l++; } return { lvl: l, into: x, next: l < MAX ? need(l) : 0 }; }
  const pts = r => levelOf(r.xp).lvl - 1 - (r.tal[0] + r.tal[1]);
  // talentos en juego: G.tal[i] = [rama A, rama B]
  const tal = h => (G.tal && G.tal[h.id]) || [0, 0];
  // nivel que se muestra: el de este aparato para su héroe; el del otro aparato llega por la red
  let lv = [1, 1], netLv = [0, 0];
  const online = () => typeof NetPlay !== 'undefined' && NetPlay.on && G.net;
  const refresh = () => { lv = G.heroes.map((h, i) => online() && NetPlay.local(i) < 0 && netLv[i] ? netLv[i] : levelOf(rec(h.kind).xp).lvl); };
  function load() { G.tal = G.heroes.map(h => rec(h.kind).tal.slice()); G.xpRun = [0, 0]; seen = null; netLv = [0, 0]; refresh(); }
  const tell = i => { if (online() && NetPlay.isClient && G.heroes[i]) { const r = rec(G.heroes[i].kind); NetPlay.send({ t: 'tal', who: i, tal: r.tal, lvl: levelOf(r.xp).lvl }, true, 'host'); } };
  /* ---------- experiencia (anfitrión o sin red) ---------- */
  function gain(i, n) {
    if (G.demo || !G.floor || !G.heroes[i]) return; G.xpRun = G.xpRun || [0, 0]; G.xpRun[i] += n;
    if (online() && NetPlay.local(i) < 0) return; // el héroe del otro: lo guarda su aparato
    addLocal(i, n);
  }
  function addLocal(i, n) {
    const h = G.heroes[i], r = rec(h.kind), before = levelOf(r.xp).lvl; r.xp += n; put(h.kind, r); refresh();
    const after = levelOf(r.xp).lvl; if (after > before) { tell(i); FX.text(h.x, h.y - 92, `¡NIVEL ${after}! · +1 TALENTO`, '#ffe9a8', true); FX.play('levelup', { x: h.x, y: h.y, i: h.id }); }
  }
  // el remoto: suma lo que el anfitrión contó para su héroe
  // (la primera vez solo toma la cuenta: al volver a entrar a una carrera empezada no se suma dos veces)
  let seen = null;
  function fromHost(xr, lvs) {
    if (Array.isArray(lvs)) { netLv = lvs.map(v => v | 0); refresh(); }
    if (!Array.isArray(xr)) return; if (!seen) { seen = [xr[0] | 0, xr[1] | 0]; return; } for (const i of [0, 1]) { const d = (xr[i] | 0) - seen[i]; if (d > 0 && NetPlay.local(i) >= 0) addLocal(i, d); seen[i] = Math.max(seen[i], xr[i] | 0); } }
  const prevDmgHook = Game.onHit;
  Game.onHit = (e, from, opts, amt) => { if (prevDmgHook) prevDmgHook(e, from, opts, amt); if (e.hp <= 0 && (from.id === 0 || from.id === 1) && !e.xpGiven) { e.xpGiven = true; gain(from.id, e.boss ? (e.kind === 'nhead' ? 25 : 120) : 6); } };
  const prevClear = Game.onCleared;
  Game.onCleared = () => { if (prevClear) prevClear(); if (G.floor && !G.demo && G.roomWaves) for (const i of [0, 1]) gain(i, 10); };
  /* ---------- efectos ---------- */
  const prevDmg = Game.dmgMod;
  Game.dmgMod = (e, from, amt, opts) => { amt = prevDmg ? prevDmg(e, from, amt, opts) : amt; if (from.id !== 0 && from.id !== 1) return amt; const t = tal(from), k = from.kind;
    return amt * (1 + (k === 'guard' ? t[1] * 0.04 : k === 'alch' || k === 'dancer' ? t[1] * 0.04 : 0)); };
  const prevHurt = Game.hurtMod;
  Game.hurtMod = (h, amt) => (prevHurt ? prevHurt(h, amt) : amt) * (h.kind === 'guard' ? 1 - tal(h)[0] * 0.03 : 1);
  const prevCrit = Game.critMul;
  Game.critMul = h => (prevCrit ? prevCrit(h) : 1) * (h.kind === 'arch' ? 1 + tal(h)[0] * 0.06 : 1);
  const prevSpd = Game.heroSpd;
  Game.heroSpd = h => (prevSpd ? prevSpd(h) : 1) * (h.kind === 'arch' ? 1 + tal(h)[1] * 0.03 : 1);
  const prevDodge = Game.dodgeMod;
  Game.dodgeMod = h => (prevDodge ? prevDodge(h) : 1) * (h.kind === 'dancer' ? 1 + tal(h)[0] * 0.05 : 1);
  const prevSp = Game.spcdMod;
  Game.spcdMod = h => (prevSp ? prevSp(h) : 1) / (h.kind === 'alch' ? 1 + tal(h)[0] * 0.06 : 1);
  /* ---------- poner un punto (en el aparato de ese héroe) ---------- */
  function spend(i, branch) {
    const h = G.heroes[i]; if (!h) return false; const r = rec(h.kind); if (pts(r) <= 0 || r.tal[branch] >= 5) return false;
    r.tal[branch]++; put(h.kind, r); G.tal = G.tal || [[0, 0], [0, 0]]; G.tal[i] = r.tal.slice();
    tell(i);
    FX.text(h.x, h.y - 84, TREE[h.kind][branch].n.toUpperCase() + ' ' + r.tal[branch], '#ffe9a8', true); return true;
  }
  // la maestra de armas enseña a olvidar: los puntos vuelven (en el aparato de ese héroe)
  function forget(i) { const h = G.heroes[i]; if (!h) return false; const r = rec(h.kind); if (!(r.tal[0] + r.tal[1])) return false; const n = r.tal[0] + r.tal[1];
    r.tal = [0, 0]; put(h.kind, r); G.tal = G.tal || [[0, 0], [0, 0]]; G.tal[i] = [0, 0]; tell(i);
    FX.text(h.x, h.y - 84, '+' + n + ' PUNTO' + (n === 1 ? '' : 'S') + ' PARA REPARTIR', '#9ff0e4', true); FX.burst(h.x, h.y - 30, 16, 20, ['#9ff0e4', '#ffffff'], 80, { add: true, g: -20 }); return true; }
  if (typeof NetPlay !== 'undefined') NetPlay.onMsg(d => { if (d && d.t === 'tal' && NetPlay.isHost && G.net && (d.who === 0 || d.who === 1) && Array.isArray(d.tal)) {
    G.tal = G.tal || [[0, 0], [0, 0]]; G.tal[d.who] = d.tal.map(v => clamp(v | 0, 0, 5)).slice(0, 2); if (d.lvl) { netLv[d.who] = clamp(d.lvl | 0, 1, MAX); refresh(); } } });
  // niveles para mandar en «sl» (el anfitrión: el suyo y el que le contó el otro)
  const lvls = () => [0, 1].map(i => lv[i] || 1);
  function info(i) { const h = G.heroes[i], r = rec(h.kind), L = levelOf(r.xp); return { kind: h.kind, lvl: L.lvl, into: L.into, next: L.next, pts: pts(r), tal: r.tal.slice(), tree: TREE[h.kind] }; }
  return { load, gain, fromHost, spend, forget, info, rec, levelOf, TREE, MAX, tal, lvl: i => lv[i] || 1, lvls, refresh, tell };
})();
