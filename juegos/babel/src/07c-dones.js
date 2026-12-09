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
    { id: 'eclipse', a: 'sol', b: 'sombra', name: 'Eclipse', desc: 'Contra los quemados, tu compañero siempre pega crítico.' }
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
    if (!e || e.state === 'die') return; e.st = e.st || {};
    const was = Object.assign({}, e.st);
    if (st === 'quemado') { e.st.quemado = 3; if (e.state === 'wind') { e.state = 'rec'; e.t = 0; if (e.tele) { e.tele.life = 0; e.tele = null; } } if (was.enredado > 0) burn(e, by); }
    if (st === 'mojado') { e.st.mojado = 4; const a = Math.atan2(e.y - by.y, e.x - by.x); e.vx += Math.cos(a) * 90; e.vy += Math.sin(a) * 50; }
    if (st === 'electrizado') chain(e, by, was.mojado > 0);
    if (st === 'enredado') { e.st.enredado = 1.4; by.hp = Math.min(1, by.hp + 0.01); if (was.quemado > 0) burn(e, by); }
    if (st === 'congelado') { e.st.congelado = 2.5; if (was.mojado > 0 && hasDuo(by.id, 'glaciar')) { e.st.congelado = 4; const o = G.heroes[1 - by.id]; const a = Math.atan2(o.y - e.y, o.x - e.x); e.vx += Math.cos(a) * 220; e.vy += Math.sin(a) * 120; FX.text(e.x, e.y - 64, '¡GLACIAR!', '#c4f2ff'); } }
    if (st === 'resonante') e.st.resonante = 4;
    if (st === 'maldito') e.st.maldito = 4;
  }
  function burn(e, by) {
    const big = hasDuo(by.id, 'bosque'), r = big ? 42 : 30;
    for (const o of Game.crowd(e.x, e.y, r)) Game.damage(o, big ? 25 : 15, by, 60, { noHook: true, col: '#ffb060' });
    FX.burst(e.x, e.y, 10, 26, ['#ffb040', '#ff6020', '#ffe080'], 120, { add: true, g: -40, floor: false }); FX.add({ k: 'ring', x: e.x, y: e.y, r0: 4, r1: r, w: 3, col: 'rgba(255,170,80,A)', life: 0.35 });
    FX.text(e.x, e.y - 64, big ? '¡BOSQUE ARDIENTE!' : '¡ARDE!', '#ffb060'); if (e.st) e.st.enredado = 0;
  }
  function chain(e, by, wet) {
    const tmp = hasDuo(by.id, 'tempestad'), pts = [{ x: e.x, y: e.y - 24 }], used = new Set([e]);
    let from = e, n = wet ? 99 : 2, range = wet ? (tmp ? 140 : 90) : 70;
    for (let k = 0; k < n; k++) { let best = null, bd = range; for (const o of Game.live()) { if (used.has(o)) continue; if (wet && !(o.st && o.st.mojado > 0)) continue; const d = dist(o, from); if (d < bd) { bd = d; best = o; } }
      if (!best) break; used.add(best); pts.push({ x: best.x, y: best.y - 24 }); from = best; }
    if (pts.length < 2 && !wet) return;
    FX.add({ k: 'bolt', pts, life: 0.32, seed: ri(1, 9999) }); G.flash = Math.max(G.flash || 0, 0.06);
    const dmg = (wet ? 10 : 8) * (tmp ? 1.5 : 1);
    for (const o of used) if (o !== e || wet) Game.damage(o, dmg, by, 30, { noHook: true, tiny: true, col: '#bfe8ff' });
    if (wet) FX.text(e.x, e.y - 64, tmp ? '¡TEMPESTAD!' : '¡DESCARGA!', '#bfe8ff');
  }
  function shatter(e, by) {
    e.st.congelado = 0;
    for (const o of Game.crowd(e.x, e.y, 30)) Game.damage(o, 18, by, 120, { noHook: true, col: '#c4f2ff' });
    FX.burst(e.x, e.y, 20, 22, ['#c4f2ff', '#ffffff', '#7fc8ff'], 130, { add: true, g: 200 }); FX.text(e.x, e.y - 64, '¡ESTALLA!', '#c4f2ff');
  }
  /* ---------- ganchos del juego ---------- */
  Game.dmgMod = (e, from, amt, opts) => {
    if (e.st && e.st.maldito > 0) amt *= 1.25;
    if (e.st && e.st.quemado > 0 && pasivo(from, 'sol')) amt *= 1.3;
    if (e.st && e.st.quemado > 0 && hasDuo(1 - from.id, 'eclipse') && hasPat(1 - from.id, 'sol')) { opts.crit = true; }
    return amt;
  };
  Game.onHit = (e, from, opts, amt) => {
    const d = opts.slot && has(from, opts.slot);
    if (e.st && e.st.congelado > 0 && opts.big) shatter(e, from);
    if (d && !d.duo) apply(e, PAT[d.p].st, from);
    if (e.st && e.st.resonante > 0 && !opts.echo) { e.st.resonante = 0; Game.later(0.22, () => { if (e.state !== 'die') { Game.damage(e, amt * 0.6, from, 0, { echo: true, noHook: true, tiny: true, col: '#f28ad8' }); FX.add({ k: 'ring', x: e.x, y: e.y - 20, r0: 2, r1: 18, w: 2, col: 'rgba(242,138,216,A)', life: 0.25 }); } }); }
    if (pasivo(from, 'eco') && !opts.echo && rnd() < 0.2) Game.later(0.2, () => { if (e.state !== 'die') Game.damage(e, amt * 0.5, from, 0, { echo: true, noHook: true, tiny: true, col: '#f28ad8' }); });
    if (pasivo(from, 'tormenta') && !opts.echo) { from.hits = (from.hits || 0) + 1; if (from.hits % 5 === 0) apply(e, 'electrizado', from); }
  };
  Game.onEvent = (type, h) => {
    const d = has(h, type); if (!d || d.duo) return;
    const P = PAT[d.p], target = type === 'pareja' ? G.heroes[1 - h.id] : h, r = type === 'esquive' ? 28 : 46;
    for (const e of Game.crowd(target.x, target.y, r)) { Game.damage(e, type === 'esquive' ? 4 : 7, h, 50, { noHook: true, tiny: true, col: P.col }); apply(e, P.st, h); }
    FX.add({ k: 'ring', x: target.x, y: target.y, r0: 4, r1: r, w: 3, col: hexA(P.col), life: 0.35 });
    FX.burst(target.x, target.y, 6, 14, [P.col, '#ffffff'], 90, { add: true, g: 60 });
  };
  const hexA = c => { const [r, g, b] = Col.hex(c); return `rgba(${r},${g},${b},A)`; };
  Game.heroSpd = h => (pasivo(h, 'marea') ? 1.12 : 1);
  Game.critMul = h => (pasivo(h, 'sombra') ? 1.4 : 1);
  Game.onFoeStep = (e, sim) => {
    const s = e.st; let mul = 1;
    if (s) {
      for (const k in s) if (s[k] > 0) s[k] -= sim;
      if (s.quemado > 0) { e.burnT = (e.burnT || 0) + sim; if (e.burnT > 0.5) { e.burnT = 0; const by = G.heroes.find(h => has(h, 'ataque') && has(h, 'ataque').p === 'sol') || G.heroes[0]; Game.damage(e, 2, by, 0, { noHook: true, tiny: true, noCrit: true, col: '#ffb060' }); } }
      if (s.mojado > 0) mul *= 0.7;
      if (s.congelado > 0) mul *= 0.5;
      fxFoe(e);
    }
    for (const h of G.heroes) if (!h.down && pasivo(h, 'escarcha') && dist(h, e) < 50) mul *= 0.75;
    e.spdMul = mul; e.root = s && s.enredado > 0 ? 1 : 0;
  };
  // lo que se ve de cada estado (cada aparato lo hace por su cuenta; en línea no viaja)
  function fxFoe(e) {
    const s = e.st; if (!s) return;
    if (s.quemado > 0 && Math.random() < 0.3) FX.cpart({ x: e.x + rr(-8, 8), y: e.y, z: rr(10, 40), vx: 0, vy: 0, vz: rr(20, 40), g: 0, life: 0.5, col: pick(['#ffb040', '#ff6a20']), add: true, floor: false, drag: 1 });
    if (s.mojado > 0 && Math.random() < 0.15) FX.cpart({ x: e.x + rr(-8, 8), y: e.y, z: rr(20, 40), vx: 0, vy: 0, vz: -20, g: 200, life: 0.4, col: '#7fd8ff', floor: true });
    if (s.electrizado > 0 && Math.random() < 0.2) FX.cadd({ k: 'spark', x: e.x + rr(-8, 8), y: e.y - rr(10, 40), life: 0.12, rot: rnd() });
    if (s.maldito > 0 && Math.random() < 0.2) FX.cpart({ x: e.x + rr(-8, 8), y: e.y, z: rr(10, 30), vx: 0, vy: 0, vz: 18, g: 0, life: 0.6, col: '#7a4ac8', add: false, floor: false, drag: 1 });
  }
  function tick(real) {
    for (const h of G.heroes) if (!h.down && pasivo(h, 'raiz')) h.hp = Math.min(1, h.hp + real * 0.006);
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
    G.boonOffer = { cards, order: [i], step: 0, t: 0, sel: 0 };
  }
  function take(c, net) {
    const O = G.boonOffer; if (!O) return; if (!net && Game.netTake && Game.netTake(c)) return; const i = O.order[O.step], h = G.heroes[i];
    G.dones[i] = (G.dones[i] || []).filter(d => c.duo || d.slot !== c.slot || d.duo); G.dones[i].push(c);
    const col = c.duo ? '#ffe9a8' : PAT[c.p].col;
    FX.text(h.x, h.y - 78, '+' + nameOf(c).toUpperCase(), col, true); FX.burst(h.x, h.y, 20, 20, [col, '#ffffff'], 90, { add: true, g: 40 }); FX.add({ k: 'ring', x: h.x, y: h.y, r0: 4, r1: 36, w: 3, col: hexA(col), life: 0.4 });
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
  function cards() { const O = G.boonOffer, n = O.cards.length, W = innerWidth, H = innerHeight, gap = 12, w = Math.min(200, (W - 60 - gap * (n - 1)) / n), h = Math.min(H * 0.56, 220), x0 = W / 2 - (w * n + gap * (n - 1)) / 2;
    return O.cards.map((c, i) => ({ c, x: x0 + i * (w + gap), y: H * 0.28, w, h })); }
  function draw(ctx) {
    const O = G.boonOffer; if (!O) return; const V = Render.V, d = V.dpr, W = V.Wd, H = V.Hd;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = 'rgba(6,4,12,0.72)'; ctx.fillRect(0, 0, W, H); ctx.textAlign = 'center';
    const p = O.order[O.step], h = G.heroes[p], pc = Game.PCOL[p];
    ctx.font = `800 ${Math.min(H * 0.065, 28 * d)}px Cinzel, serif`; ctx.fillStyle = '#ffe2a0'; ctx.fillText('Dones de los Patronos', W / 2, H * 0.13);
    ctx.font = `800 ${13 * d}px Nunito, sans-serif`; ctx.fillStyle = pc.hex; ctx.fillText(`Elige ${pc.name} · ${h.name}${G.ctrl[p] === 'ai' ? ' (la máquina)' : ''}`, W / 2, H * 0.2);
    cards().forEach((k, i) => {
      const c = k.c, x = k.x * d, y = k.y * d, w = k.w * d, hh = k.h * d, col = c.duo ? '#ffe9a8' : PAT[c.p].col, on = !Hud.touch && i === O.sel;
      ctx.fillStyle = 'rgba(18,12,28,0.95)'; ctx.strokeStyle = col; ctx.lineWidth = (on ? 3.5 : 2) * d; ctx.beginPath(); ctx.roundRect(x, y, w, hh, 12 * d); ctx.fill(); ctx.stroke();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; const gw = w * 0.5; ctx.drawImage(FX.glow(col), x + w / 2 - gw, y + hh * 0.24 - gw, gw * 2, gw * 2); ctx.restore();
      const s = sigil(c.duo ? 'duo' : c.p), sc = Math.max(2, Math.round(hh * 0.22 / 18)); ctx.drawImage(s, Math.round(x + w / 2 - 9 * sc), Math.round(y + hh * 0.24 - 9 * sc), 18 * sc, 18 * sc);
      ctx.font = `800 ${Math.min(15 * d, w * 0.1)}px Cinzel, serif`; ctx.fillStyle = col; ctx.fillText(nameOf(c), x + w / 2, y + hh * 0.52);
      ctx.font = `800 ${10 * d}px Nunito, sans-serif`; ctx.fillStyle = '#b8a888'; ctx.fillText(c.duo ? 'DON DÚO · ' + PAT[c.duo.a].name + ' + ' + PAT[c.duo.b].name : SLOTN[c.slot].toUpperCase() + ' · ' + c.slot.toUpperCase(), x + w / 2, y + hh * 0.6);
      ctx.font = `800 ${Math.min(11.5 * d, w * 0.075)}px Nunito, sans-serif`; ctx.fillStyle = '#efe4c8'; wrap(ctx, desc(c), x + w / 2, y + hh * 0.71, w * 0.86, 13 * d);
      const old = !c.duo && has(h, c.slot); if (old) { ctx.font = `800 ${9 * d}px Nunito, sans-serif`; ctx.fillStyle = '#ff9a8a'; ctx.fillText('Reemplaza: ' + nameOf(old), x + w / 2, y + hh * 0.95); }
    });
  }
  function wrap(ctx, s, x, y, mw, lh) { const words = s.split(' '); let line = '', yy = y; for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > mw && line) { ctx.fillText(line, x, yy); line = w; yy += lh; } else line = t; } if (line) ctx.fillText(line, x, yy); }
  /* ---------- entrada ---------- */
  function tap(x, y) { const O = G.boonOffer; if (!O) return false; const p = O.order[O.step]; if (G.ctrl[p] !== 'human') return true;
    for (const k of cards()) if (x > k.x && x < k.x + k.w && y > k.y && y < k.y + k.h) { take(k.c); break; } return true; }
  function key(e) { const O = G.boonOffer; if (!O) return false; const p = O.order[O.step]; if (G.ctrl[p] !== 'human') return true; const k = e.key.toLowerCase(), n = O.cards.length;
    const left = p === 0 ? k === 'a' : e.code === 'ArrowLeft', right = p === 0 ? k === 'd' : e.code === 'ArrowRight', ok = p === 0 ? (k === 'j' || k === ' ' || k === 'enter') : (e.code === 'Numpad1' || e.code === 'Comma' || k === 'enter');
    if (left) O.sel = (O.sel + n - 1) % n; if (right) O.sel = (O.sel + 1) % n; if (ok) take(O.cards[O.sel]); return true; }
  return { PAT, SLOTS, DUO, draw, tap, key, tick, apply, sigil, nameOf, has, take, fxFoe, offerFor };
})();
