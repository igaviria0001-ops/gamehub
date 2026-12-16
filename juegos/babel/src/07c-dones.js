/* =========================================================================
   DONES DE LOS PATRONOS — siete dioses, cinco espacios por héroe
   (ataque, especial, esquive, pareja, pasivo) y dones dúo que necesitan a
   los dos. Cada Patrono deja un estado en las criaturas y los estados
   reaccionan entre sí:
     mojado + rayo = descarga en cadena · congelado + golpe fuerte = estalla
     enredado + fuego = la enredadera arde · maldito = recibe más daño.
   Al despejar una sala con premio «don» salen 3 dones y se reparten por
   turnos: elige primero el que hizo menos daño en esa sala (A, B, A).
   ========================================================================= */
const Dones = (() => {
  const G = Game.G;
  const PAT = {
    sol: { name: 'Sol', de: 'del Sol', col: '#ffc24a', st: 'quemado', w: 'quemaduras' },
    marea: { name: 'Marea', de: 'de la Marea', col: '#45c4ea', st: 'mojado', w: 'agua que moja y empuja' },
    tormenta: { name: 'Tormenta', de: 'de la Tormenta', col: '#a8d8ff', st: 'electrizado', w: 'rayos que saltan' },
    raiz: { name: 'Raíz', de: 'de la Raíz', col: '#7ccf5a', st: 'enredado', w: 'raíces que atrapan' },
    escarcha: { name: 'Escarcha', de: 'de la Escarcha', col: '#c4f2ff', st: 'congelado', w: 'escarcha que frena' },
    eco: { name: 'Eco', de: 'del Eco', col: '#f28ad8', st: 'resonante', w: 'eco que repite el golpe' },
    sombra: { name: 'Sombra', de: 'de la Sombra', col: '#a274e8', st: 'maldito', w: 'una maldición' }
  };
  const SLOTS = ['ataque', 'especial', 'esquive', 'pareja', 'pasivo'];
  const SLOTN = { ataque: 'Golpe', especial: 'Poder', esquive: 'Paso', pareja: 'Lazo', pasivo: 'Bendición' };
  const PASIVO = { sol: '+30 % de daño a los quemados.', marea: 'Corres un 12 % más rápido.', tormenta: 'Cada 5 golpes salta un rayo.', raiz: 'Te curas poco a poco.', escarcha: 'Las criaturas cerca de ti van más lentas.', eco: 'Uno de cada cinco golpes se repite.', sombra: 'Tus críticos pegan +40 %.' };
  const DUO = [
    { id: 'tempestad', a: 'tormenta', b: 'marea', name: 'Tempestad', desc: 'Los rayos encadenan a todos los mojados y pegan +50 %.' },
    { id: 'glaciar', a: 'escarcha', b: 'marea', name: 'Glaciar', desc: 'La escarcha congela del todo a los mojados y los empuja hacia tu compañero.' },
    { id: 'bosque', a: 'sol', b: 'raiz', name: 'Bosque ardiente', desc: 'Las raíces arden con el fuego y estallan en llamas.' },
    { id: 'eclipse', a: 'sol', b: 'sombra', name: 'Eclipse', desc: 'Contra los quemados, tu compañero siempre pega crítico.' },
    // fase 9: ocho más (doce en total). Siempre uno deja el estado y el otro lo aprovecha.
    { id: 'vapor', a: 'sol', b: 'marea', name: 'Vapor', desc: 'Quemar a un mojado lo envuelve en vapor: quema a los de al lado y los deja ciegos.' },
    { id: 'granizo', a: 'tormenta', b: 'escarcha', name: 'Granizo', desc: 'Un rayo sobre un congelado lo revienta en granizo que congela a los de cerca.' },
    { id: 'pararrayos', a: 'tormenta', b: 'raiz', name: 'Pararrayos', desc: 'Las criaturas enredadas atraen rayos del cielo.' },
    { id: 'retumbo', a: 'tormenta', b: 'eco', name: 'Retumbo', desc: 'El rayo sobre un resonante vuelve a saltar en cadena, más fuerte.' },
    { id: 'manglar', a: 'marea', b: 'raiz', name: 'Manglar', desc: 'Enredar a un mojado lo atrapa el doble y os cura a los dos.' },
    { id: 'noche', a: 'escarcha', b: 'sombra', name: 'Noche polar', desc: 'Los malditos congelados no se descongelan y todo golpe es crítico.' },
    { id: 'lamento', a: 'eco', b: 'sombra', name: 'Lamento', desc: 'Golpear a un maldito que resuena contagia la maldición a los de al lado.' },
    { id: 'campana', a: 'sol', b: 'eco', name: 'Campana del Sol', desc: 'El eco de un golpe sobre un quemado estalla en un anillo de fuego.' }
  ];
  function desc(d) {
    if (d.duo) return d.duo.desc; const P = PAT[d.p];
    return { ataque: `Tus golpes dejan ${P.w}.`, especial: `Tu especial suelta una onda de ${P.w}.`, esquive: `Al rodar dejas ${P.w} a tu alrededor.`, pareja: `Tu técnica de pareja estalla con ${P.w}.`, pasivo: PASIVO[d.p] }[d.slot];
  }
  const nameOf = d => d.duo ? d.duo.name : SLOTN[d.slot] + ' ' + PAT[d.p].de;
  const has = (h, slot) => (G.dones[h.id] || []).find(d => d.slot === slot);
  const hasPat = (i, p) => (G.dones[i] || []).some(d => d.p === p);
  const hasDuo = (i, id) => (G.dones[i] || []).some(d => d.duo && d.duo.id === id) || (G.dones[1 - i] || []).some(d => d.duo && d.duo.id === id);
  const pasivo = (h, p) => { const d = has(h, 'pasivo'); return d && d.p === p; };

  /* ---------- estados en las criaturas ---------- */
  function apply(e, st, by) {
    if (!e || e.state === 'die' || (e.duel && by && e.duel.id === by.id)) return; e.st = e.st || {}; // (en el duelo, los estados propios no le caen a uno mismo)
    const was = Object.assign({}, e.st);
    if (!(was[st] > 0) && st !== 'electrizado') FX.play('st', { x: e.x, y: e.y, h: hgt(e) * 0.6, s: st });
    if (st === 'quemado') { e.st.quemado = 3; if (e.state === 'wind') { e.state = 'rec'; e.t = 0; if (e.tele) { e.tele.life = 0; e.tele = null; } } if (was.enredado > 0) burn(e, by); if (was.mojado > 0 && hasDuo(by.id, 'vapor')) steam(e, by); }
    if (st === 'mojado') { e.st.mojado = 4; const a = Math.atan2(e.y - by.y, e.x - by.x); if (!e.boss) { e.vx += Math.cos(a) * 90; e.vy += Math.sin(a) * 50; } if (was.quemado > 0 && hasDuo(by.id, 'vapor')) steam(e, by); }
    if (st === 'electrizado') { if (was.congelado > 0 && hasDuo(by.id, 'granizo')) hail(e, by); chain(e, by, was.mojado > 0);
      if (was.resonante > 0 && hasDuo(by.id, 'retumbo')) Game.later(0.18, () => { if (e.state !== 'die') { FX.text(e.x, e.y - 74, '¡RETUMBO!', '#e0b8ff'); chain(e, by, true, 'eco'); } }); }
    if (st === 'enredado') { const mg = was.mojado > 0 && hasDuo(by.id, 'manglar'); e.st.enredado = mg ? 2.8 : 1.4; by.hp = Math.min(1, by.hp + (G.duel ? 0.002 : 0.004)); if (was.quemado > 0) burn(e, by);
      if (mg && !(was.enredado > 0)) { for (const h of G.heroes) if (!h.down) h.hp = Math.min(1, h.hp + 0.02); FX.text(e.x, e.y - 64, '¡MANGLAR!', '#9fffd8'); FX.play('mangrove', { x: e.x, y: e.y }); } }
    if (st === 'congelado') { e.st.congelado = 2.5; if (was.mojado > 0 && hasDuo(by.id, 'glaciar')) { e.st.congelado = 4; const o = G.heroes[1 - by.id]; const a = Math.atan2(o.y - e.y, o.x - e.x); if (!e.boss) { e.vx += Math.cos(a) * 220; e.vy += Math.sin(a) * 120; } FX.text(e.x, e.y - 64, '¡GLACIAR!', '#c4f2ff'); } }
    if (st === 'resonante') e.st.resonante = 4;
    if (st === 'maldito') e.st.maldito = 4;
    if (st === 'envenenado') e.st.envenenado = 3.5; // (la cerbatana)
  }
  const hgt = e => (Game.FOE[e.kind] || {}).markY || (e.boss ? 86 : 50);
  // Vapor: el vapor quema a los de al lado y los deja ciegos (no atacan)
  function steam(e, by) {
    if (e._steamT && G.time - e._steamT < 1) return; e._steamT = G.time;
    for (const o of Game.crowd(e.x, e.y, 40)) { if (o.duel && o.duel.id === by.id) continue; Game.damage(o, 12, by, 40, { noHook: true, tiny: true, col: '#f0f4f8' }); if (!o.boss) { o.st = o.st || {}; o.st.cegado = 1.8; if (o.state === 'wind') { o.state = 'rec'; o.t = 0; if (o.tele) { o.tele.life = 0; o.tele = null; } } } }
    FX.text(e.x, e.y - 64, '¡VAPOR!', '#f0f4f8'); FX.play('steam', { x: e.x, y: e.y });
  }
  // Granizo: el congelado revienta en granizo que congela y lastima a los de cerca
  function hail(e, by) {
    e.st.congelado = 0; const ts = Game.live().filter(o => o !== e && !(o.duel && o.duel.id === by.id) && dist(o, e) < 110).sort((a, b) => dist(a, e) - dist(b, e)).slice(0, 4);
    Game.damage(e, 16, by, 80, { noHook: true, big: true, col: '#c4f2ff' });
    for (const o of ts) { Game.damage(o, 14, by, 60, { noHook: true, tiny: true, col: '#c4f2ff' }); o.st = o.st || {}; o.st.congelado = Math.max(o.st.congelado || 0, 1.5); }
    FX.text(e.x, e.y - 64, '¡GRANIZO!', '#c4f2ff'); FX.play('hail', { pts: [{ x: e.x, y: e.y }].concat(ts.map(o => ({ x: o.x, y: o.y }))) });
  }
  function burn(e, by) {
    const big = hasDuo(by.id, 'bosque'), r = big ? 42 : 30;
    for (const o of Game.crowd(e.x, e.y, r)) Game.damage(o, big ? 25 : 15, by, 60, { noHook: true, col: '#ffb060' });
    FX.play('blaze', { x: e.x, y: e.y, r, b: big ? 1 : 0 });
    FX.text(e.x, e.y - 64, big ? '¡BOSQUE ARDIENTE!' : '¡ARDE!', '#ffb060'); if (e.st) e.st.enredado = 0;
  }
  function chain(e, by, wet, tint) {
    const tmp = hasDuo(by.id, 'tempestad'), pts = [{ x: e.x, y: e.y - 24 }], used = new Set([e]), boost = tint === 'eco' ? 1.5 : 1;
    let from = e, n = wet ? 99 : 2, range = wet ? (tmp ? 140 : 90) : 70;
    for (let k = 0; k < n; k++) { let best = null, bd = range; for (const o of Game.live()) { if (used.has(o) || (o.duel && o.duel.id === by.id)) continue; if (wet && !tint && !(o.st && o.st.mojado > 0)) continue; const d = dist(o, from); if (d < bd) { bd = d; best = o; } }
      if (!best) break; used.add(best); pts.push({ x: best.x, y: best.y - 24 }); from = best; }
    if (pts.length < 2 && !wet) { // sola: un rayo baja del cielo sobre ella (y queda chispeando un momento)
      FX.play('zap', { pts: [{ x: e.x + rr(-8, 8), y: e.y - 110 }, { x: e.x, y: e.y - 24 }], d: 0, c: tint || '' }); e.st = e.st || {}; e.st.electrizado = 0.6;
      Game.damage(e, 6 * boost, by, 20, { noHook: true, tiny: true, col: '#bfe8ff' }); return; }
    FX.play('zap', { pts, d: tmp ? 1 : 0, c: tint || '' }); G.flash = Math.max(G.flash || 0, 0.06);
    const dmg = (wet ? 10 : 8) * (tmp ? 1.5 : 1) * boost;
    for (const o of used) if (o !== e || wet) Game.damage(o, dmg, by, 30, { noHook: true, tiny: true, col: tint ? '#e0b8ff' : '#bfe8ff' });
    if (wet && !tint) FX.text(e.x, e.y - 64, tmp ? '¡TEMPESTAD!' : '¡DESCARGA!', '#bfe8ff');
  }
  function shatter(e, by) {
    e.st.congelado = 0;
    for (const o of Game.crowd(e.x, e.y, 30)) Game.damage(o, 18, by, 120, { noHook: true, col: '#c4f2ff' });
    FX.play('shatter', { x: e.x, y: e.y }); FX.text(e.x, e.y - 64, '¡ESTALLA!', '#c4f2ff');
  }
  /* ---------- ganchos del juego ---------- */
  Game.dmgMod = (e, from, amt, opts) => {
    if (e.st && e.st.maldito > 0) amt *= 1.25;
    if (e.st && e.st.maldito > 0 && e.st.congelado > 0 && hasDuo(from.id, 'noche') && (from.id === 0 || from.id === 1)) { if (!opts.crit && !opts.tiny) FX.play('polar', { x: e.x, y: e.y }); opts.crit = true; }
    if (e.st && e.st.quemado > 0 && pasivo(from, 'sol')) amt *= 1.3;
    if (e.st && e.st.quemado > 0 && hasDuo(1 - from.id, 'eclipse') && hasPat(1 - from.id, 'sol')) { opts.crit = true; }
    return amt;
  };
  Game.onHit = (e, from, opts, amt) => {
    const d = opts.slot && has(from, opts.slot);
    if (e.st && e.st.congelado > 0 && opts.big) shatter(e, from);
    if (d && !d.duo) apply(e, PAT[d.p].st, from);
    if (e.st && e.st.maldito > 0 && (e.st.resonante > 0 || opts.echo) && hasDuo(from.id, 'lamento') && !(e._lamT && G.time - e._lamT < 0.8)) { e._lamT = G.time; // Lamento: la maldición se contagia
      const ts = Game.crowd(e.x, e.y, 56).filter(o => o !== e && !(o.st && o.st.maldito > 0)); for (const o of ts) { o.st = o.st || {}; o.st.maldito = 4; o.st.resonante = 4; }
      if (ts.length) { FX.text(e.x, e.y - 74, '¡LAMENTO!', '#c8a0ff'); FX.play('lament', { x: e.x, y: e.y, pts: ts.map(o => ({ x: o.x, y: o.y })) }); } }
    const bell = () => { if (e.st && e.st.quemado > 0 && hasDuo(from.id, 'campana') && e.state !== 'die') { for (const o of Game.crowd(e.x, e.y, 40)) Game.damage(o, 10, from, 50, { noHook: true, tiny: true, col: '#ffd060' }); FX.play('bell', { x: e.x, y: e.y }); } };
    if (e.st && e.st.resonante > 0 && !opts.echo) { e.st.resonante = 0; Game.later(0.22, () => { if (e.state !== 'die') { Game.damage(e, amt * 0.6, from, 0, { echo: true, noHook: true, tiny: true, col: '#f28ad8' }); FX.play('echo', { x: e.x, y: e.y }); bell(); } }); }
    if (pasivo(from, 'eco') && !opts.echo && rnd() < 0.2) Game.later(0.2, () => { if (e.state !== 'die') { Game.damage(e, amt * 0.5, from, 0, { echo: true, noHook: true, tiny: true, col: '#f28ad8' }); FX.play('echo', { x: e.x, y: e.y }); bell(); } });
    if (pasivo(from, 'tormenta') && !opts.echo) { from.hits = (from.hits || 0) + 1; if (from.hits % 5 === 0) apply(e, 'electrizado', from); }
  };
  Game.onEvent = (type, h) => {
    const d = has(h, type); if (!d || d.duo) return;
    // el Paso: la rodada deja un rastro del elemento (2,3 s) que afecta a las criaturas que lo pisan (ver onFoeStep)
    if (type === 'esquive') { const sp = Math.hypot(h.vx, h.vy) || 1, L = sp * (h.dash || 0.17) * 0.95, B = G.room.bounds, x1 = clamp(h.x + h.vx / sp * L, B[0], B[1]), y1 = clamp(h.y + h.vy / sp * L * 0.8, B[2], B[3]);
      G.dtrails = (G.dtrails || []).filter(t => G.time - t.t0 < 2.3); G.dtrails.push({ x0: h.x, y0: h.y, x1, y1, p: d.p, by: h.id, t0: G.time, hit: new Set() });
      FX.play('dtrail', { x0: Math.round(h.x), y0: Math.round(h.y), x1: Math.round(x1), y1: Math.round(y1), p: d.p }); }
    const P = PAT[d.p], target = type === 'pareja' ? G.heroes[1 - h.id] : h, r = type === 'esquive' ? 34 : 46;
    for (const e of Game.crowd(target.x, target.y, r)) { Game.damage(e, type === 'esquive' ? 4 : 7, h, 50, { noHook: true, tiny: true, col: P.col }); apply(e, P.st, h); }
    if (type !== 'esquive') FX.play('nova', { x: target.x, y: target.y, r, p: d.p });
  };
  const hexA = c => { const [r, g, b] = Col.hex(c); return `rgba(${r},${g},${b},A)`; };
  Game.patOf = (h, slot) => { if (!h || (h.id !== 0 && h.id !== 1)) return null; const d = has(h, slot); return d && !d.duo ? d.p : null; };
  Game.heroSpd = h => (pasivo(h, 'marea') ? 1.12 : 1);
  Game.critMul = h => (pasivo(h, 'sombra') ? 1.4 : 1);
  // el rastro del Paso: quien lo pisa recibe el estado (una vez por rastro) y un golpecito
  function trailStep(e) { if (!G.dtrails || !G.dtrails.length || e.state === 'die' || e.inert) return;
    for (const t of G.dtrails) { if (G.time - t.t0 > 2.3 || t.hit.has(e) || (e.duel && e.duel.id === t.by)) continue; const ax = t.x1 - t.x0, ay = t.y1 - t.y0, L2 = ax * ax + ay * ay || 1, u = clamp(((e.x - t.x0) * ax + (e.y - t.y0) * ay) / L2, 0, 1);
      if (Math.hypot(e.x - (t.x0 + ax * u), (e.y - (t.y0 + ay * u)) * 1.4) < (e.r || 12) + 10) { t.hit.add(e); const by = G.heroes[t.by]; Game.damage(e, 5, by, 30, { noHook: true, tiny: true, col: PAT[t.p].col }); apply(e, PAT[t.p].st, by); } } }
  Game.onFoeStep = (e, sim) => {
    trailStep(e);
    const s = e.st; let mul = 1;
    if (s) {
      for (const k in s) if (s[k] > 0) s[k] -= sim;
      if (s.congelado > 0 && s.maldito > 0 && hasDuo(0, 'noche')) s.congelado = Math.max(s.congelado, Math.min(s.maldito, 1));
      if (s.enredado > 0 && hasDuo(0, 'pararrayos') && !e.boss) { e.rodT = (e.rodT || 0) + sim; if (e.rodT > 0.8) { e.rodT = 0; const by = G.heroes.find(h => hasPat(h.id, 'tormenta')) || G.heroes[0]; Game.damage(e, 10, by, 20, { noHook: true, tiny: true, col: '#bfe8ff' }); FX.play('rod', { x: e.x, y: e.y }); } }
      if (s.cegado > 0) { mul *= 0.5; e.noAtk = true; } else e.noAtk = false;
      if (s.quemado > 0) { e.burnT = (e.burnT || 0) + sim; if (e.burnT > 0.5) { e.burnT = 0; const by = G.heroes.find(h => has(h, 'ataque') && has(h, 'ataque').p === 'sol') || G.heroes[0]; Game.damage(e, 2, by, 0, { noHook: true, tiny: true, noCrit: true, col: '#ffb060' }); } }
      if (s.envenenado > 0) { e.venT = (e.venT || 0) + sim; if (e.venT > 0.5) { e.venT = 0; const by = G.heroes.find(h => h.kind === 'alch') || G.heroes[0]; Game.damage(e, 2.5, by, 0, { noHook: true, tiny: true, noCrit: true, col: '#a8ff70' }); } }
      if (s.mojado > 0) mul *= 0.7;
      if (s.congelado > 0) mul *= 0.5;
      fxFoe(e);
    }
    for (const h of G.heroes) if (!h.down && !(e.duel && e.duel.id === h.id) && pasivo(h, 'escarcha') && dist(h, e) < 50) mul *= 0.75;
    e.spdMul = mul; e.root = s && s.enredado > 0 ? 1 : 0;
  };
  // lo que se ve de cada estado (cada aparato lo hace por su cuenta; en línea no viaja): ver Poderes
  function fxFoe(e) { if (e.st) Poderes.stateFx(e); }
  function tick(real) {
    for (const h of G.heroes) if (!h.down && pasivo(h, 'raiz')) h.hp = Math.min(1, h.hp + real * (G.duel ? (G.duel.ph === 'pelea' ? 0.003 : 0) : G.cleared ? 0 : 0.005)); // (lo que cura solo, solo en pelea: quedarse parado no llena la vida)
    const O = G.boonOffer; if (!O) return;
    O.t += real;
    const p = O.order[O.step]; if (p == null || !O.cards.length) { G.boonOffer = null; return; }
    if (G.ctrl[p] === 'ai' && O.t > 0.9) { const free = O.cards.filter(c => c.duo || !has(G.heroes[p], c.slot)); take(pick(free.length ? free : O.cards)); }
  }
  /* ---------- ofrecer y elegir ---------- */
  function offer() {
    const keys = Object.keys(PAT), cards = [];
    const [a, b] = G.heroes, first = (G.dmg[0] || 0) <= (G.dmg[1] || 0) ? 0 : 1;
    const duo = DUO.filter(d => (hasPat(first, d.a) && hasPat(1 - first, d.b)) || (hasPat(first, d.b) && hasPat(1 - first, d.a))).filter(d => !hasDuo(0, d.id));
    if (duo.length && rnd() < 0.6) cards.push({ duo: pick(duo), p: 'duo' });
    const pats = keys.slice().sort(() => rnd() - 0.5);
    while (cards.length < 3) { const p = pats.pop(), slots = SLOTS.filter(sl => !has(G.heroes[first], sl)), slot = pick(slots.length && rnd() < 0.7 ? slots : SLOTS); cards.push({ p, slot }); }
    G.boonOffer = { cards, order: [first, 1 - first, first], step: 0, t: 0, sel: 0 }; void a; void b;
  }
  Game.offerBoon = offer;
  /* tres dones para UN héroe (santuario, bendición comprada, altar escondido): de un Patrono si se dice cuál */
  function offerFor(i, p) {
    const h = G.heroes[i], pats = Object.keys(PAT).sort(() => rnd() - 0.5);
    const slots = SLOTS.slice().sort(() => rnd() - 0.5).sort((a, b) => (has(h, a) ? 1 : 0) - (has(h, b) ? 1 : 0));
    const cards = [0, 1, 2].map(k => ({ p: p || pats[k], slot: slots[k] }));
    const gf = G.giftFrom && G.time - G.giftFrom.t < 1.5 ? G.giftFrom : null;
    G.boonOffer = { cards, order: [i], step: 0, t: 0, sel: 0, from: gf };
  }
  function take(c, net) {
    const O = G.boonOffer; if (!O) return; if (!net && Game.netTake && Game.netTake(c)) return; const i = O.order[O.step], h = G.heroes[i];
    G.dones[i] = (G.dones[i] || []).filter(d => c.duo || d.slot !== c.slot || d.duo); G.dones[i].push(c);
    const col = c.duo ? '#ffe9a8' : PAT[c.p].col;
    FX.text(h.x, h.y - 78, '+' + nameOf(c).toUpperCase(), col, true); FX.play('gift', { x: Math.round(h.x), y: Math.round(h.y), x0: O.from ? Math.round(O.from.x) : null, y0: O.from ? Math.round(O.from.y) : null, k: 'boon', p: c.duo ? c.duo.a : c.p }); if (c.duo) FX.play('nova', { x: h.x, y: h.y, r: 46, p: c.duo.b });
    if (c.duo) Game.addLazo(20);
    O.cards = O.cards.filter(x => x !== c); O.step++; O.t = 0; O.sel = 0;
    if (O.step >= O.order.length || !O.cards.length) G.boonOffer = null;
  }
  /* ---------- dibujo de las tarjetas ---------- */
  const sig = {};
  function sigil(p) {
    if (sig[p]) return sig[p]; const col = p === 'duo' ? '#ffe9a8' : PAT[p].col;
    return (sig[p] = Pix.bake(18, 18, g => { g.translate(9, 9); g.fillStyle = col; g.strokeStyle = col; g.lineWidth = 1.6; g.lineCap = 'round';
      if (p === 'sol') { for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; g.beginPath(); g.moveTo(Math.cos(a) * 5, Math.sin(a) * 5); g.lineTo(Math.cos(a) * 8, Math.sin(a) * 8); g.stroke(); } g.beginPath(); g.arc(0, 0, 4, 0, TAU); g.fill(); }
      else if (p === 'marea') { for (const y of [-3, 2]) { g.beginPath(); g.moveTo(-8, y); g.quadraticCurveTo(-4, y - 4, 0, y); g.quadraticCurveTo(4, y + 4, 8, y); g.stroke(); } }
      else if (p === 'tormenta') { g.beginPath(); g.moveTo(2, -8); g.lineTo(-4, 1); g.lineTo(0, 1); g.lineTo(-2, 8); g.lineTo(5, -2); g.lineTo(1, -2); g.closePath(); g.fill(); }
      else if (p === 'raiz') { g.beginPath(); g.moveTo(0, 8); g.lineTo(0, -2); g.stroke(); g.beginPath(); g.ellipse(-3, -3, 3.4, 2, -0.6, 0, TAU); g.fill(); g.beginPath(); g.ellipse(3, -5, 3.4, 2, 0.6, 0, TAU); g.fill(); g.beginPath(); g.moveTo(0, 6); g.lineTo(-5, 8); g.moveTo(0, 6); g.lineTo(5, 8); g.stroke(); }
      else if (p === 'escarcha') { for (let k = 0; k < 3; k++) { const a = k / 3 * PI; g.beginPath(); g.moveTo(Math.cos(a) * 8, Math.sin(a) * 8); g.lineTo(-Math.cos(a) * 8, -Math.sin(a) * 8); g.stroke(); } }
      else if (p === 'eco') { for (const r of [2.5, 5.5, 8]) { g.beginPath(); g.arc(0, 0, r, -0.9, 0.9); g.stroke(); g.beginPath(); g.arc(0, 0, r, PI - 0.9, PI + 0.9); g.stroke(); } }
      else if (p === 'sombra') { g.beginPath(); g.arc(0, 0, 7, 0.6, TAU - 0.6); g.arc(3, 0, 5, TAU - 0.8, 0.8, true); g.closePath(); g.fill(); }
      else { g.beginPath(); g.arc(-3, 0, 5, 0, TAU); g.stroke(); g.beginPath(); g.arc(3, 0, 5, 0, TAU); g.stroke(); } }, { dither: 0, outline: 'dark', alpha: 90 }));
  }
  function cards() { const O = G.boonOffer, n = O.cards.length, W = innerWidth, H = innerHeight, m = Menus.M(), gap = 16 * m, w = Math.min(212 * m, (W - 60 - gap * (n - 1)) / n), h = Math.min(H * 0.68, 268 * m), x0 = W / 2 - (w * n + gap * (n - 1)) / 2;
    return O.cards.map((c, i) => ({ c, x: x0 + i * (w + gap), y: H * 0.255, w, h })); }
  // la estela de un Patrono: piedra oscura con filo de su color, su sello en un disco con rayos y una franja tallada
  function estela(aw, ah, col, on) { return IU.get(`es|${aw}|${ah}|${col}|${on ? 1 : 0}`, () => { const k = Col.hex(col), N = IU.NEG, hi = Col.mix(k, [255, 255, 255], 0.45), lo = Col.mix(k, N, 0.5), A = Col.mix([46, 36, 66], k, 0.16), Bb = Col.mix([16, 10, 26], k, 0.06);
    const c = IU.horno(aw, ah, [aw * 0.2 | 0, aw * 0.12 | 0, aw * 0.07 | 0, aw * 0.04 | 0, 5, 3, 2, 1], [N, [hi, lo], [k, Col.mix(k, N, 0.65)].map(q => q), N, null, [Col.mix(k, N, 0.45), Col.mix(k, N, 0.75)]], IU.trama(aw, ah, A, Bb, { motivo: 5 }), 250), g = c.getContext('2d'), cx = aw / 2, cy = ah * 0.25;
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r0 = 20, r1 = i % 2 ? 25 : 29; g.strokeStyle = Col.str(Col.mix(k, N, i % 2 ? 0.62 : 0.4)); g.lineWidth = 1.4; g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke(); }
    const y = Math.round(ah * 0.47); g.fillStyle = Col.str(N); g.fillRect(10, y, aw - 20, 5); for (let x = 12; x < aw - 14; x += 6) { g.fillStyle = Col.str(Col.mix(k, N, 0.35)); g.fillRect(x, y + 1, 3, 3); g.fillStyle = Col.str(hi); g.fillRect(x, y + 1, 1, 1); } return c; }); }
  function draw(ctx) {
    const O = G.boonOffer; if (!O) return; const V = Render.V, d = V.dpr, W = V.Wd, H = V.Hd, u = IU.U(), m = Menus.M();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false;
    const p = O.order[O.step], h = G.heroes[p], pc = Game.PCOL[p]; IU.telon(ctx, pc.hex, 0.72);
    IU.titulo(ctx, 'Dones de los Patronos', W / 2, H * 0.125, 25 * m, { sombra: true });
    // a quién le toca: los retratos en el orden en que eligen
    { const n = O.order.length, ps = Math.max(1, Math.round(0.62 * u)), s = 34 * ps; let t = `Elige ${pc.name} · ${h.name}${G.ctrl[p] === 'ai' ? ' (la máquina)' : ''}`; ctx.font = `800 ${13 * m * d}px Nunito, sans-serif`; const tw = ctx.measureText(t).width, tot = n * (s + 5 * u) + 8 * u + tw; let x = W / 2 - tot / 2; const y = H * 0.195;
      O.order.forEach((who, i) => { ctx.globalAlpha = i < O.step ? 0.3 : i === O.step ? 1 : 0.65; ctx.imageSmoothingEnabled = false; ctx.drawImage(Hud.portraitOf(G.heroes[who]), Math.round(x), Math.round(y - s / 2), s, s); ctx.globalAlpha = 1; if (i === O.step) { ctx.fillStyle = pc.hex; ctx.fillRect(Math.round(x), Math.round(y + s / 2 + u), s, u); } x += s + 5 * u; }); IU.txt(ctx, t, x + 8 * u, y + 4.5 * m * d, 13 * m, { c: pc.hex }); }
    cards().forEach((k, i) => {
      const c = k.c, col = c.duo ? '#ffe9a8' : PAT[c.p].col, on = !Hud.touch && i === O.sel, e = 1 - Math.pow(1 - clamp((O.t - i * 0.08) / 0.35, 0, 1), 3), x = k.x * d, y = k.y * d + (1 - e) * 34 * d - (on ? 4 * d : 0), w = k.w * d, hh = k.h * d, cx = x + w / 2, cy = y + hh * 0.25;
      ctx.globalAlpha = e; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = e * (on ? 0.42 : 0.22); ctx.drawImage(FX.glow(col), x - w * 0.25, y - hh * 0.18, w * 1.5, hh * 1.3); ctx.restore();
      const es = estela(Math.round(w / u), Math.round(hh / u), col, on); IU.dib(ctx, es, x, y, u);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = e * (0.5 + 0.12 * Math.sin(G.time * 3 + i)); const gw = 34 * u; ctx.drawImage(FX.glow(col), cx - gw, cy - gw, gw * 2, gw * 2); ctx.restore();
      const s = sigil(c.duo ? 'duo' : c.p), sc = Math.max(2 * u, Math.round(hh * 0.2 / 18 / u) * u); ctx.drawImage(s, Math.round(cx - 9 * sc), Math.round(cy - 9 * sc), 18 * sc, 18 * sc);
      IU.titulo(ctx, nameOf(c), cx, y + hh * 0.6, Math.min(17 * m, k.w * 0.088), { max: w - 22 * u, rampa: c.duo ? 'oro' : { sol: 'oro', marea: 'agua', tormenta: 'celeste', raiz: 'jade', escarcha: 'celeste', eco: 'morado', sombra: 'plata' }[c.p] || 'oro' });
      IU.txt(ctx, c.duo ? 'Don dúo · ' + PAT[c.duo.a].name + ' y ' + PAT[c.duo.b].name : { ataque: 'En tu ataque', especial: 'En tu especial', esquive: 'Al esquivar', pareja: 'En la técnica de pareja', pasivo: 'Siempre contigo' }[c.slot] || SLOTN[c.slot], cx, y + hh * 0.675, 10.5 * m, { c: '#bca8d0', al: 'center', max: w - 22 * u });
      const old = !c.duo && has(h, c.slot); IU.parrafo(ctx, desc(c), cx, y + hh * 0.765, Math.min(12 * m, k.w * 0.068), w - 30 * u, { c: '#f0e6cc', al: 'center', maxL: old ? 2 : 3, lh: 1.2 });
      if (old) IU.txt(ctx, 'Reemplaza: ' + nameOf(old), cx, y + hh - 11 * u, 9.5 * m, { c: '#ff9a8a', al: 'center', max: w - 22 * u });
      ctx.globalAlpha = 1; if (on && e > 0.95) IU.foco(ctx, x, y, w, hh, '#fff2c0');
    });
    if (!Hud.touch && G.ctrl[p] === 'human') IU.txt(ctx, p ? 'Flechas: mover · 1 o Enter: elegir' : 'A / D: mover · J: elegir', W / 2, H - 10 * d, 10 * m, { c: '#cdb9d8', al: 'center' });
  }
  /* ---------- entrada ---------- */
  function tap(x, y) { const O = G.boonOffer; if (!O) return false; const p = O.order[O.step]; if (G.ctrl[p] !== 'human') return true;
    for (const k of cards()) if (x > k.x && x < k.x + k.w && y > k.y && y < k.y + k.h) { take(k.c); break; } return true; }
  function key(e) { const O = G.boonOffer; if (!O) return false; const p = O.order[O.step]; if (G.ctrl[p] !== 'human') return true; const k = e.key.toLowerCase(), n = O.cards.length;
    const left = p === 0 ? k === 'a' : e.code === 'ArrowLeft', right = p === 0 ? k === 'd' : e.code === 'ArrowRight', ok = p === 0 ? (k === 'j' || k === ' ' || k === 'enter') : (e.code === 'Numpad1' || e.code === 'Comma' || k === 'enter');
    if (left) O.sel = (O.sel + n - 1) % n; if (right) O.sel = (O.sel + 1) % n; if (ok) take(O.cards[O.sel]); return true; }
  return { frio: i => !!G.heroes[i] && pasivo(G.heroes[i], 'escarcha'), PAT, SLOTS, DUO, draw, tap, key, tick, apply, sigil, nameOf, has, take, fxFoe, offerFor };
})();
