/* =========================================================================
   LA ESCALERA (pedido 12) — cada piso pide jugar MEJOR, no solo pegar más:
   · CRIATURAS BRAVAS: llevan un rasgo que se ve (aro y señal de su color) y
     que cambia cómo se les pelea:
       furiosa    pega dos veces seguidas: no se responde tras el primer golpe
       acorazada  de frente casi no le entra nada: hay que ganarle la espalda
       ardiente   al caer estalla (con aviso): alejarse… o usarla contra las demás
       guía       mientras siga en pie, las que la rodean aguantan el doble
   · avisos un poco más cortos y menos pausas a medida que suben (nunca menos
     de 0,3 s: todo se puede ver y esquivar);
   · jefes que aprietan el ritmo arriba y cuando están heridos.
   · Siempre justo: ningún golpe quita más del 45 % de la vida (07-game), y todo aviso dura lo que una persona necesita para reaccionar (MINIMO).
   En línea: el rasgo viaja en la criatura (NetGame) y el estallido en G.hazards.
   ========================================================================= */
const Bravas = (() => {
  const G = Game.G, RASGO = {
    doble: { n: 'FURIOSA', col: '#ff5a3a', t: 'PEGA DOS VECES SEGUIDAS' }, acorazada: { n: 'ACORAZADA', col: '#ffc850', t: 'SOLO LE DUELE POR LA ESPALDA' }, volatil: { n: 'ARDIENTE', col: '#ff9a2a', t: 'AL CAER, ESTALLA' }, guia: { n: 'GUÍA', col: '#8ad8ff', t: 'PROTEGE A LAS DEMÁS: PRIMERO ELLA' } }, KEYS = Object.keys(RASGO);
  const piso = () => (G.floor && G.floor.n < 90 ? clamp(G.floor.n, 1, 7) : 1);
  // cuántas por oleada [primeras, última] y cuáles, en cada piso (el 1 enseña sin ninguna)
  const CUANTAS = [null, [0, 0], [0, 1], [1, 1], [1, 2], [2, 3], [3, 4], [4, 4]], CUALES = [null, [], ['doble'], ['doble', 'acorazada'], ['doble', 'acorazada', 'volatil'], KEYS, KEYS, KEYS];
  const pesada = k => (Game.FOE[k] || {}).type === 'brute';
  // reparte los rasgos en una oleada (la lista de criaturas que va a salir): 'golem' → 'golem!guia'
  function reparte(list, ola, total) {
    if (!G.floor || G.demo || G.duel || G.sub || (G.floor.seq[G.floor.idx] || {}).kind === 'sotano') return list; const n = piso(), lv = (G.floor.seq[G.floor.idx] || {}).lvl || 1, C = CUANTAS[n]; let q = ola >= total ? C[1] : C[0]; if (n === 2 && lv < 2) q = 0; if (!q) return list;
    const usados = {}, out = list.slice(); for (const j of out.map((_, i) => i).sort(() => rnd() - 0.5)) { if (!q) break; const k = out[j], ops = CUALES[n].filter(r => !usados[r] && (k === 'scarab' ? r === 'volatil' : r === 'acorazada' || r === 'guia' ? pesada(k) : true)); if (!ops.length) continue; const r = pick(ops); usados[r] = 1; out[j] = k + '!' + r; q--; }
    return out; }
  function nace(e, r) { if (!RASGO[r]) return; e.br = r; e.hp *= r === 'guia' ? 1.35 : 1.5; e.max = e.hp; FX.text(e.x, e.y - 84, RASGO[r].n, RASGO[r].col, true); if (primera(r)) Game.later(0.5, () => { G.banner = { s: RASGO[r].n + ' · ' + RASGO[r].t, t: 0, life: 3.2 }; }); }
  // la primera vez que sale algo nuevo en este aparato, se explica (bab_vistas)
  function primera(k) { const V = Object.assign({}, Store.get('vistas', {})); if (V[k]) return false; V[k] = 1; Store.set('vistas', V); return true; }
  /* ---------- el ritmo ---------- */
// (medido con una persona simulada, no con la máquina: test/persona.js. Reaccionar a un aviso toma entre 0,35 y 0,5 s: ningún aviso baja de MINIMO)
  const AVISO = [1, 1.1, 1.05, 1, 0.95, 0.9, 0.86, 0.82], MINIMO = [0.3, 0.5, 0.48, 0.46, 0.44, 0.42, 0.4, 0.38], PAUSA = [1, 1, 0.94, 0.78, 0.62, 0.5, 0.38, 0.25];
  const aviso = F => Math.max(G.floor && !G.demo ? MINIMO[piso()] : Math.min(F.wind, 0.3), F.wind * AVISO[piso()]), pausa = F => (F.wait || 0.6) * PAUSA[piso()], otra = F => Math.max(0.36, aviso(F) * 0.75);
  // se turnan: nunca más de TURNOS criaturas pegando a la vez (a una persona le llegan los golpes que no alcanza a mirar); y las ligeras pican, no parten: su daño sube menos que el de las pesadas
  const TURNOS = [9, 2, 3, 3, 4, 4, 5, 6], LIGERA = [1, 1, 1, 0.95, 0.9, 0.88, 0.93, 0.97];
  const turno = () => { let n = 0; for (const q of G.foes) if (!q.boss && (q.state === 'wind' || q.state === 'atk')) n++; return !G.floor || G.demo || n < TURNOS[piso()]; };
  const fuerza = F => F.dmg * (F.type === 'brute' || !G.floor ? 1 : LIGERA[piso()]);
  const RITMO = [1, 1, 1.03, 1.06, 1.15, 1.24, 1.38, 1.55], JUNTAS = [6, 6, 6, 7, 8, 8, 9, 9], juntas = () => JUNTAS[piso()], repone = () => 0.6 * PAUSA[piso()];
  // (los jefes: más vida y más ritmo arriba; la vida se ajusta una vez, al aparecer)
  const JEFE = [1, 1, 1.15, 1.12, 1.3, 1.22, 1.42, 1.74], crece = e => { if (e.esc || !G.floor || G.demo || e.inert || !(e.max > 1)) return; e.esc = 1; const k = e.kind === 'qpil' ? 1 : JEFE[piso()]; e.hp = Math.round(e.hp * k); e.max = Math.round(e.max * k); };
  const ritmo = e => (crece(e), e.state === 'die' || e.state === 'enter' || !G.floor || G.demo ? 1 : RITMO[piso()] * (piso() > 1 && e.max && e.hp < e.max * 0.35 ? 1.08 : 1));
  /* ---------- los rasgos en la pelea ---------- */
  const cerca = (a, b) => Math.hypot(a.x - b.x, (a.y - b.y) * 1.3) < 135;
  const guiaDe = e => (e.br === 'guia' || e.boss ? null : G.foes.find(g => g.br === 'guia' && g.state !== 'die' && g.state !== 'enter' && cerca(g, e)) || null);
  const prevDmg = Game.dmgMod;
  Game.dmgMod = (e, from, amt, opts) => { amt = prevDmg ? prevDmg(e, from, amt, opts) : amt; if (e.boss || e.duel) return amt;
    if (e.br === 'acorazada' && e.state !== 'stun' && Math.sign(from.x - e.x) === e.face) { amt *= opts.big ? 0.5 : 0.25; if (!opts.tiny && G.time - (e.chT || -9) > 0.35) { e.chT = G.time; FX.play('coraza', { x: Math.round(e.x + e.face * 12), y: Math.round(e.y), f: e.face }); if (G.time - (e.chN || -9) > 2.4) { e.chN = G.time; FX.text(e.x, e.y - 78, '¡POR LA ESPALDA!', RASGO.acorazada.col); } } }
    if (guiaDe(e)) amt *= 0.5; return amt; };
  // la furiosa: al terminar un golpe, otro enseguida (con su aviso, más corto) — foeStep pregunta aquí
  function repite(e) { if (e.br !== 'doble' || e.seg) { e.seg = false; return false; } e.seg = true; return true; }
  function muere(e) { if (e.br === 'volatil') G.hazards.push({ k: 'estalla', x: e.x, y: e.y, r: 46, t: 0, T: 1.15 }); if (e.br && !G.repetida) { for (let i = 0; i < 3; i++) G.loot.push({ x: e.x + rr(-10, 10), y: e.y + rr(-4, 6), t: 0, kind: i ? 'gold' : 'part', vz: rr(90, 150), z: 8 }); } if (e.br === 'guia') FX.text(e.x, e.y - 60, '¡SIN GUÍA!', RASGO.guia.col, true); }
  function update(sim) { if (!G.hazards) return; for (const z of G.hazards) if (z.k === 'estalla' && !z.dead) { z.t += sim; if (z.t >= z.T && !z.boom) { z.boom = true; G.shake = Math.max(G.shake, 8); FX.play('estalla', { x: Math.round(z.x), y: Math.round(z.y), r: z.r });
        for (const h of G.heroes) if (!h.down && Math.hypot(h.x - z.x, (h.y - z.y) * 1.6) < z.r) Game.hurtHero(h, 0.22, { x: z.x, y: z.y - 2, br: 'volatil' });
        for (const e of G.foes) if (!e.boss && e.state !== 'die' && e.state !== 'enter' && Math.hypot(e.x - z.x, (e.y - z.y) * 1.6) < z.r + 4) Game.damage(e, 60, { x: z.x, y: z.y, id: 2 }, 200, { big: true, noCrit: true, col: '#ffb060' }); } if (z.t > z.T + 0.35) z.dead = true; } }
  const prevStep = Game.roomStep; Game.roomStep = (sim, real) => { if (prevStep) prevStep(sim, real); update(sim); };
  /* ---------- dibujo: el aro en el suelo, los hilos de la guía, el aviso del estallido (lienzo chico) ---------- */
  // dónde va a caer el golpe de una criatura que está por pegar (sale de su estado: en línea, cada aparato lo ve sin mandar nada)
  function golpe(e) { if (e.state !== 'wind' || e.boss || e.duel || e.noAtk) return null; const F = Game.FOE[e.kind]; if (!F) return null; const b = F.type === 'brute', s = e.kind === 'scarab'; return { x: e.x + e.face * (b ? 20 : s ? 22 : 28), y: e.y, r: b ? 18 : s ? 16 : 22, p: clamp(e.t / Math.max(0.2, e.seg ? otra(F) : aviso(F)), 0, 1) }; }
  const num = v => (typeof v === 'function' ? v() : v);
  // en el suelo (antes de la luz): los avisos de los golpes rellenos, para que se vean igual en la nieve que en lo oscuro; el aro de cada brava y el estallido
  function suelo(g) {
    const T = G.time; let n = 0; const el = (x, y, rx, ry) => { g.beginPath(); g.ellipse(Math.round(x), Math.round(y), rx, ry, 0, 0, TAU); };
    for (const o of FX.fx) if (o.k === 'tele') { const x = num(o.x), y = num(o.y), p = clamp(o.t / 0.45, 0, 1); n++; g.fillStyle = o.col === 'blue' ? 'rgba(30,90,170,0.3)' : 'rgba(200,24,10,0.3)'; el(x, y, o.r * (0.4 + 0.6 * p), o.r * 0.42 * (0.4 + 0.6 * p)); g.fill(); g.strokeStyle = o.col === 'blue' ? 'rgba(40,110,200,0.85)' : 'rgba(206,30,16,0.85)'; g.lineWidth = 1; el(x, y, o.r, o.r * 0.42); g.stroke(); }
    for (const e of G.foes) { const q = golpe(e); if (!q) continue; n++; g.fillStyle = 'rgba(200,24,10,0.3)'; el(q.x, q.y, q.r * (0.4 + 0.6 * q.p), q.r * 0.42 * (0.4 + 0.6 * q.p)); g.fill(); g.strokeStyle = 'rgba(206,30,16,0.85)'; g.lineWidth = 1; el(q.x, q.y, q.r, q.r * 0.42); g.stroke(); }
    for (const e of G.foes) { if (!e.br || e.state === 'die') continue; n++; const c = Col.hex(RASGO[e.br].col), F = Game.FOE[e.kind] || Game.FOE.golem, r = F.shadow + 5, a = e.alpha == null ? 1 : e.alpha; g.fillStyle = Col.str(Col.mix(c, [30, 10, 20], 0.35), 0.22 * a); el(e.x, e.y + 1, r, r * 0.4); g.fill(); g.strokeStyle = Col.str(Col.mix(c, [40, 10, 10], 0.2), 0.95 * a); g.lineWidth = 2; el(e.x, e.y + 1, r, r * 0.4); g.stroke(); for (let k = 0; k < 4; k++) { const w = k / 4 * TAU + T * 1.4; g.fillStyle = Col.str(Col.mix(c, [255, 255, 255], 0.45), a); g.fillRect(Math.round(e.x + Math.cos(w) * r) - 1, Math.round(e.y + 1 + Math.sin(w) * r * 0.4) - 1, 3, 2); } }
    for (const z of G.hazards || []) { if (z.k !== 'estalla' || z.boom) continue; n++; const p = clamp(z.t / z.T, 0, 1), pul = 0.5 + 0.5 * Math.sin(z.t * (14 + p * 26)); g.fillStyle = `rgba(214,70,10,${0.2 + 0.2 * p * pul})`; el(z.x, z.y, z.r, z.r * 0.62); g.fill(); g.fillStyle = `rgba(255,130,30,${0.3 + 0.25 * pul})`; el(z.x, z.y, z.r * p, z.r * 0.62 * p); g.fill(); g.strokeStyle = 'rgba(190,40,8,0.95)'; g.lineWidth = 2; el(z.x, z.y, z.r, z.r * 0.62); g.stroke(); }
    return n; }
  // encima de la luz (brillos): los hilos de la guía y la brasa que va a estallar
  function drawLow(g) {
    const T = G.time; for (const e of G.foes) { const q = golpe(e); if (!q) continue; g.strokeStyle = `rgba(255,70,50,${0.35 + 0.35 * Math.sin(e.t * 30)})`; g.lineWidth = 1; g.beginPath(); g.ellipse(Math.round(q.x), Math.round(q.y), q.r, q.r * 0.42, 0, 0, TAU); g.stroke(); }
    for (const e of G.foes) { if (e.br !== 'guia' || e.state === 'die') continue; const c = Col.hex(RASGO.guia.col);
      for (const o of G.foes) { if (o === e || o.br === 'guia' || o.boss || o.state === 'die' || o.state === 'enter' || !cerca(e, o)) continue; const L = Math.hypot(o.x - e.x, o.y - e.y), n = Math.floor(L / 5); for (let k = 1; k < n; k++) { const t = (k + (T * 3) % 1) / n, x = lerp(e.x, o.x, t), y = lerp(e.y, o.y, t) - 26 - Math.sin(t * PI) * 10; g.fillStyle = Col.str(c, 0.55 + 0.35 * Math.sin(k + T * 8)); g.fillRect(Math.round(x), Math.round(y), 2, 1); } g.strokeStyle = Col.str(c, 0.5); g.beginPath(); g.ellipse(Math.round(o.x), Math.round(o.y - 22), 12, 17, 0, 0, TAU); g.stroke(); } }
    for (const z of G.hazards || []) { if (z.k !== 'estalla' || z.boom) continue; const p = clamp(z.t / z.T, 0, 1), pul = 0.5 + 0.5 * Math.sin(z.t * (14 + p * 26)); g.strokeStyle = `rgba(255,170,80,${0.6 + 0.4 * pul})`; g.lineWidth = 1; g.beginPath(); g.ellipse(Math.round(z.x), Math.round(z.y), z.r, z.r * 0.62, 0, 0, TAU); g.stroke(); g.fillStyle = `rgba(255,240,190,${0.6 + 0.4 * pul})`; g.beginPath(); g.arc(Math.round(z.x), Math.round(z.y) - 5, 2 + p * 5, 0, TAU); g.fill(); }
  }
  // la señal encima de la cabeza y lo que lleva en el cuerpo (con los sprites, ordenado por profundidad)
  const placa = {}, senal = r => placa[r] || (placa[r] = Pix.bake(17, 17, g => { const c = RASGO[r].col, k = '#1c0e16'; g.translate(8.5, 8.5); const rombo = (e, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, -e); g.lineTo(e, 0); g.lineTo(0, e); g.lineTo(-e, 0); g.closePath(); g.fill(); }; rombo(8, k); rombo(7, '#fff6dc'); rombo(5.9, c); g.fillStyle = k;
      if (r === 'doble') { for (const x of [-3, 0.6]) { g.beginPath(); g.moveTo(x - 0.4, -3.4); g.lineTo(x + 3, 0); g.lineTo(x - 0.4, 3.4); g.lineTo(x + 0.8, 0); g.closePath(); g.fill(); } }
      else if (r === 'acorazada') { g.beginPath(); g.moveTo(-3, -3); g.lineTo(3, -3); g.lineTo(3, 0.6); g.lineTo(0, 4); g.lineTo(-3, 0.6); g.closePath(); g.fill(); g.fillStyle = '#fff4cc'; g.fillRect(-1, -2, 1, 4); }
      else if (r === 'volatil') { g.beginPath(); g.moveTo(0.4, -4.4); g.quadraticCurveTo(4, 0, 2.2, 3.4); g.lineTo(-2.2, 3.4); g.quadraticCurveTo(-4, 0.6, -1, -1.6); g.closePath(); g.fill(); g.fillStyle = '#fff2b0'; g.fillRect(-1, 1, 2, 2); }
      else { g.beginPath(); g.arc(0, 0, 2.3, 0, TAU); g.fill(); for (let q = 0; q < 4; q++) { const a = q * PI / 2; g.fillRect(Math.round(Math.cos(a) * 4) - 0.5, Math.round(Math.sin(a) * 4) - 0.5, 1.4, 1.4); } g.fillStyle = '#ffffff'; g.fillRect(-1, -1, 1, 1); }
    }, { dither: 0, outline: false, alpha: 120 })), plancha = [null, null];
  const coraza = () => plancha[0] || (plancha[0] = Pix.bake(12, 26, g => { const G7 = i => Pal.c('gold', i); g.fillStyle = G7(2); g.beginPath(); g.moveTo(2, 2); g.quadraticCurveTo(11, 4, 10, 13); g.quadraticCurveTo(10, 22, 2, 25); g.quadraticCurveTo(6, 13, 2, 2); g.closePath(); g.fill(); g.fillStyle = G7(4); g.beginPath(); g.moveTo(3, 3); g.quadraticCurveTo(9, 5, 8, 13); g.quadraticCurveTo(8, 20, 4, 23); g.quadraticCurveTo(7, 13, 3, 3); g.closePath(); g.fill(); g.fillStyle = G7(6); g.fillRect(6, 7, 1, 5); g.fillStyle = Pal.c('crimson', 3); g.fillRect(6, 13, 2, 2); }, { pal: Pal.set('gold', 'crimson'), dither: 0.3, outline: true, rim: 0.4 }));
  function over(e, img, glowAt, ctx) { // (lo llama Render tras dibujar la criatura)
    const F = Game.FOE[e.kind] || Game.FOE.golem, T = G.time, a = e.alpha == null ? 1 : clamp(e.alpha, 0, 1);
    if (e.br === 'acorazada') { const c = coraza(), x = e.x + e.face * (F.r + 1); ctx.save(); if (e.face > 0) img(c, x, e.y - F.markY * 0.2, 4, 26, a); else { const f = plancha[1] || (plancha[1] = Pix.flip(c)); img(f, x, e.y - F.markY * 0.2, 8, 26, a); } ctx.restore(); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; if (e.br === 'volatil') glowAt('#ff7a20', e.x, e.y - F.markY * 0.45, 20 + 5 * Math.sin(T * 9 + e.x), 0.55 * a); if (e.br === 'guia') glowAt('#bfe8ff', e.x, e.y - F.markY * 0.6, 26, 0.35 * a); ctx.restore(); }
  // las señales, encima de todo y sin sombra: se reconocen de un vistazo
  function senales(img, glowAt, ctx) { const T = G.time; for (const e of G.foes) { if (!e.br || e.state === 'die') continue; const F = Game.FOE[e.kind] || Game.FOE.golem, a = e.alpha == null ? 1 : clamp(e.alpha, 0, 1), y = e.y - F.markY - 10 + Math.round(Math.sin(T * 3 + e.x) * 1.5), s = senal(e.br); ctx.globalCompositeOperation = 'lighter'; glowAt(RASGO[e.br].col, e.x, y, 15, 0.55 * a); ctx.globalCompositeOperation = 'source-over'; img(s, e.x, y, 8.5, 8.5, a); } }
  function cosmetic() { for (const e of G.foes) { if (!e.br || e.state === 'die' || e.state === 'enter') continue; const F = Game.FOE[e.kind] || Game.FOE.golem; if (e.br === 'volatil' && Math.random() < 0.4) FX.cpart({ x: e.x + rr(-F.r, F.r), y: e.y, z: rr(6, F.markY * 0.7), vx: rr(-6, 6), vy: 0, vz: rr(20, 46), g: -10, life: rr(0.4, 0.8), col: pick(['#ffb040', '#ff7a20', '#ffe080']), add: true, size: 1, floor: false, drag: 0.98 }); if (e.br === 'doble' && Math.random() < 0.25) FX.cpart({ x: e.x + rr(-F.r, F.r), y: e.y, z: rr(10, F.markY * 0.8), vx: -e.face * rr(20, 50), vy: 0, vz: rr(0, 12), g: 0, life: 0.35, col: pick(['#ff5a3a', '#ff9a7a']), add: true, streak: true, size: 1, floor: false, drag: 0.95 }); } }
  function lights(L) { for (const z of G.hazards || []) if (z.k === 'estalla') L(z.x, z.y - 10, 150, [255, 140, 60], z.boom ? 0.9 : 0.35 + 0.3 * clamp(z.t / z.T, 0, 1)); for (const e of G.foes) if (e.br && e.state !== 'die') L(e.x, e.y - 20, 70, Col.hex(RASGO[e.br].col), 0.3); }
  // (las recetas usan lo que hace cada aparato por su cuenta: en línea viaja solo el aviso)
  const chispas = (x, y, z, n, cols, sp, o) => { for (let i = 0; i < n * (FX.budget || 1); i++) { const a = Math.random() * TAU, s = (0.3 + Math.random() * 0.7) * sp; FX.cpart(Object.assign({ x, y, z, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.55, vz: (0.2 + Math.random() * 0.8) * sp * 0.9, g: 300, col: pick(cols), size: 1 + (Math.random() < 0.5), life: 0.35 + Math.random() * 0.45 }, o)); } };
  FX.recipe('coraza', o => { chispas(o.x, o.y, 26, 7, ['#fff2c0', '#ffc850', '#ffffff'], 110, { add: true, g: 160 }); FX.clight(o.x, o.y - 26, 60, [255, 210, 120], 0.7, 0.12); });
  FX.recipe('estalla', o => { chispas(o.x, o.y, 8, 40, ['#ffe080', '#ff8a2a', '#ff5a1a', '#a03a18'], 190, { add: true, g: 90 }); chispas(o.x, o.y, 4, 14, ['#3a2018', '#5a3424'], 90, { sh: 'puff', r: 2, r1: 7, g: -20, life: 0.8 }); FX.cadd({ k: 'ring', x: o.x, y: o.y, r0: 8, r1: o.r + 6, w: 4, col: 'rgba(255,180,90,A)', life: 0.35 }); FX.clight(o.x, o.y - 16, 220, [255, 170, 80], 1, 0.35); });
  const cod = e => (e.br ? KEYS.indexOf(e.br) + 1 : 0), deCod = n => KEYS[(n | 0) - 1] || null;
  return { RASGO, KEYS, reparte, nace, aviso, pausa, ritmo, repite, muere, primera, update, golpe, suelo, senales, drawLow, over, cosmetic, lights, cod, deCod, guiaDe, chispas, CUANTAS, CUALES, AVISO, MINIMO, PAUSA, RITMO, JUNTAS, TURNOS, LIGERA, JEFE, otra, turno, fuerza, juntas, repone };
})();
