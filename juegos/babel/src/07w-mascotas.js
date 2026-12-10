/* =========================================================================
   LAS MASCOTAS (fase 12, BABEL viva) — seis, escondidas por la torre (en
   sótanos, en salas secretas y como premio de la sala de reto). Cada héroe
   lleva una: lo sigue, tiene sus animaciones y ayuda un poquito, sin
   desequilibrar:
   · Lamassu cachorro (la cisterna de Babilonia): vuela al lado; cada tanto
     distrae a la criatura que iba a golpear a su dueño (queda sin atacar).
   · Escarabajo dorado (una sala secreta de Egipto): vuela a buscar el oro
     que cae y lo trae antes (+1 de oro por moneda).
   · Monito del templo (el cenote de Angkor): chilla y señala la trampa que
     está por dispararse bajo su dueño.
   · Pichón de cóndor (la sala de reto de los Andes): encuentra las grietas
     de las salas secretas y vuela en círculos encima.
   · Cuervo de las runas (la cueva de hielo del Norte): avisa con flechas de
     las criaturas que no se ven en la pantalla.
   · Pavo real de cristal (una sala secreta de Persia): cada tanto abre la
     cola y para un golpe.
   Encontrarla: en su sala está escondida (dormida, comiendo…); ACERCARSE la
   suma a la colección de este aparato (bab_mascotas) y se va con quien la
   encontró. Cambiar de mascota: el corral de la cuidadora de bestias
   (07v). Lo que lleva cada oficio se guarda en el aparato.
   En una partida: G.pet = [id, id]. En línea: el anfitrión decide lo que
   hacen (y lo cuenta con la receta 'pet'); cada aparato las mueve igual
   detrás de su héroe; G.pet viaja en «sl»; lo que se encuentra llega a los
   dos con 'pet+'.
   ========================================================================= */
const Mascotas = (() => {
  const G = Game.G, KEY = 'mascotas', FW = 32, FH = 30, OX = 16, OY = 27;
  const PETS = {
    lamassu: { n: 'Lamassu cachorro', d: 'Vuela a tu lado y a veces distrae a la criatura que te iba a golpear', where: 'La cisterna bajo los jardines (Babilonia)', world: 'babilonia', place: 'sotano', fly: 15, col: '#ffd890' },
    escarabajo: { n: 'Escarabajo dorado', d: 'Va a buscar el oro que cae y lo trae antes: +1 de oro por moneda', where: 'Una sala secreta de Egipto', world: 'egipto', place: 'secret', fly: 12, col: '#ffd24a' },
    mono: { n: 'Monito del templo', d: 'Chilla y señala la trampa que está por dispararse', where: 'El cenote turquesa (Angkor)', world: 'angkor', place: 'sotano', fly: 0, col: '#c8a070' },
    condor: { n: 'Pichón de cóndor', d: 'Encuentra las grietas de las salas secretas', where: 'Premio de la sala de reto (los Andes)', world: 'andes', place: 'reto', fly: 10, col: '#e8e0d0' },
    cuervo: { n: 'Cuervo de las runas', d: 'Avisa con flechas de las criaturas que no se ven', where: 'La cueva de hielo (el Norte)', world: 'norte', place: 'sotano', fly: 16, col: '#7ff0ff' },
    pavo: { n: 'Pavo real de cristal', d: 'Cada tanto abre la cola y para un golpe', where: 'Una sala secreta de Persia', world: 'persia', place: 'secret', fly: 0, col: '#7fe8d8' } };
  const IDS = Object.keys(PETS);
  Object.assign(Pal.R, {
    lamcub: Col.ramp('#c8965a', 6, { lo: 0.1, hi: 0.86, shift: 14 }),
    macaco: Col.ramp('#8a6248', 5, { lo: 0.1, hi: 0.74 }),
    plumon: Col.ramp('#857565', 5, { lo: 0.12, hi: 0.86 }),
    cuervo: Col.ramp('#2c2a44', 5, { lo: 0.04, hi: 0.5, shift: 30 }),
    cristal: Col.ramp('#2fb8b0', 6, { lo: 0.12, hi: 0.95, shift: 20 }) });
  const C = (n, i) => Pal.c(n, i);
  const ell = (g, x, y, rx, ry, col, a = 0) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), a, 0, TAU); g.fill(); };
  const ln = (g, pts, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); };
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; };
  /* ---------- el dibujo de cada una (mirando a la derecha; cuadro f de 4; k = 'idle' | 'act' | 'sleep') ---------- */
  function wing(g, x, y, ang, len, ramp, tip, rows) { g.save(); g.translate(x, y); g.rotate(ang);
    for (let r = rows - 1; r >= 0; r--) { const L = len * (1 - r * 0.22); g.fillStyle = C(ramp, Math.min(Pal.R[ramp].length - 1, (ramp === 'lapis' ? 2 : 1) + r)); g.beginPath(); g.moveTo(0, -1); g.quadraticCurveTo(-L * 0.5, -3 - r * 0.6, -L, -1 + r * 1.2); g.lineTo(-L + 2, 1.5 + r * 1.2); g.quadraticCurveTo(-L * 0.5, 1 + r * 0.4, 0, 2); g.closePath(); g.fill(); }
    if (tip) { g.strokeStyle = C(tip, 5); g.lineWidth = 0.8; g.beginPath(); g.moveTo(0, -1); g.quadraticCurveTo(-len * 0.5, -3, -len, -1); g.stroke(); g.fillStyle = C(tip, 4); for (let k = 0; k < 3; k++) g.fillRect(Math.round(-len + 2 + k * 2.2), Math.round(0.5 + k * 0.6), 1, 1); } g.restore(); }
  const DRAW = {
    lamassu(g, f, k) { const fl = k !== 'sleep', a = fl ? [-0.95, -0.35, 0.25, -0.35][f] : 0.5, bob = fl ? [0, -0.6, -1, -0.6][f] : 2;
      g.translate(0, bob);
      if (k !== 'sleep') wing(g, -1, -12, a - 0.25, 10, 'lapis', 'gold', 3);
      else { g.fillStyle = C('lapis', 3); g.beginPath(); g.moveTo(3, -13); g.quadraticCurveTo(-4, -16, -9, -12); g.lineTo(-6, -11); g.quadraticCurveTo(-2, -13, 3, -11); g.closePath(); g.fill(); g.fillStyle = C('gold', 5); g.fillRect(-8, -13, 3, 1); }
      // cuerpo de toro y patas con pezuñas
      for (const [x, s] of [[-5, 1], [-2, -1], [3, 1], [6, -1]]) { const t = fl ? s * Math.sin((f / 4) * TAU) : 0; ln(g, [[x, -8], [x + t * 0.6, k === 'sleep' ? -5 : -3]], 2, C('lamcub', 2)); if (k !== 'sleep') { g.fillStyle = C('hair', 1); g.fillRect(Math.round(x + t * 0.6) - 1, -3, 2, 1); } }
      ell(g, 0, -10, 8, 4.6, lin(g, 0, -15, 0, -6, [C('lamcub', 4), C('lamcub', 2)])); ell(g, -1, -11.5, 5, 2, C('lamcub', 5));
      ln(g, [[-8, -11], [-10, -13], [-11, -11]], 1, C('hair', 1)); g.fillStyle = C('hair', 2); g.fillRect(-12, -12, 2, 2);
      // cabeza de rey con barba rizada y la corona con cuernos
      ell(g, 8.4, -14.5, 3.1, 3.4, C('skin2', 3)); g.fillStyle = C('skin2', 4); g.fillRect(8, -16, 2, 1);
      g.fillStyle = C('hair', 1); g.beginPath(); g.moveTo(6, -13); g.lineTo(11.2, -13); g.lineTo(10.4, -8.5); g.lineTo(6.6, -9); g.closePath(); g.fill(); g.fillStyle = C('hair', 3); for (let y = -12; y < -9; y += 1.5) g.fillRect(7, Math.round(y), 4, 1);
      g.fillStyle = C('gold', 4); g.fillRect(5.6, -19.5, 5.6, 2.4); g.fillStyle = C('gold', 6); g.fillRect(6, -19.5, 4.6, 1); ln(g, [[6, -19], [4.4, -21], [5, -22.5]], 0.9, C('gold', 5)); ln(g, [[10.8, -19], [12.4, -21], [11.8, -22.5]], 0.9, C('gold', 5));
      if (k === 'sleep') { g.fillStyle = C('hair', 0); g.fillRect(9, -15, 2, 1); } else { g.fillStyle = '#1a0c10'; g.fillRect(10, -15, 1, 1); }
      if (k !== 'sleep') wing(g, 1, -12, a, 11, 'lapis', 'gold', 3); },
    escarabajo(g, f, k) { const fl = k !== 'sleep', bob = fl ? [0, -0.8, -1.2, -0.8][f] : 3; g.translate(0, bob - 4);
      if (fl) { const s = [1, 0.4, -0.3, 0.4][f]; g.globalAlpha = 0.55; for (const o of [-1, 1]) { ell(g, -2 + o, -12 - s * 3, 6, 2.2, '#e8f4ff', -0.5 - s * 0.6 + o * 0.15); } g.globalAlpha = 1; }
      for (let i = 0; i < 3; i++) ln(g, [[-2 + i * 2.6, -6], [-3 + i * 3, -3 + (fl ? (i % 2) : 1)]], 0.9, C('hair', 0));
      ell(g, 0, -8, 6, 4.4, lin(g, 0, -12, 0, -4, [C('gold', 6), C('gold', 4), C('gold', 2)])); g.fillStyle = C('gold', 1); g.fillRect(-5, -8, 10, 1);
      if (fl) { g.fillStyle = C('gold', 3); g.beginPath(); g.moveTo(-1, -12); g.lineTo(-7, -15); g.lineTo(-5, -10); g.closePath(); g.fill(); }
      g.fillStyle = '#ffffff'; g.fillRect(-2, -11, 2, 1); ell(g, 6, -8, 2.4, 2.2, C('hair', 1)); ln(g, [[7, -9], [9, -12]], 1, C('gold', 5)); g.fillStyle = C('lapis', 4); g.fillRect(-1, -9, 2, 2); },
    mono(g, f, k) { const hop = k === 'sleep' ? 0 : [0, -1, -2.5, -1][f];
      g.translate(0, hop);
      ln(g, [[-4, -6], [-9, -8], [-10, -13], [-8, -15]], 1.4, C('macaco', 1));
      if (k === 'sleep') { ell(g, 0, -5, 6, 4, C('macaco', 3)); ell(g, 4, -7, 3.4, 3, C('macaco', 3)); ell(g, 5, -6.5, 2, 1.6, C('skin', 3)); g.fillStyle = C('hair', 0); g.fillRect(5, -7, 2, 1); return; }
      ln(g, [[-2, -5], [-3, -1]], 2, C('macaco', 2)); ln(g, [[2, -5], [3 + (f % 2), -1]], 2, C('macaco', 2));
      ell(g, -0.5, -8, 4.6, 4.8, lin(g, 0, -13, 0, -3, [C('macaco', 4), C('macaco', 2)])); ln(g, [[2, -9], [6, -6 - (k === 'act' ? 6 : 0)]], 1.6, C('macaco', 3));
      ell(g, 3.4, -13.4, 3.6, 3.4, C('macaco', 3)); ell(g, 0.2, -14.6, 1.4, 1.6, C('macaco', 2)); ell(g, 4.6, -12.8, 2.2, 2, C('skin', 3)); g.fillStyle = C('skin', 4); g.fillRect(5, -13, 1, 1);
      g.fillStyle = '#1a0c10'; g.fillRect(4, -14, 1, 1); g.fillRect(6, -14, 1, 1); if (k === 'act') { g.fillStyle = '#1a0c10'; g.fillRect(5, -12, 2, 1); } },
    condor(g, f, k) { const fl = k === 'act', a = fl ? [-0.9, -0.2, 0.4, -0.2][f] : [0.1, 0.18, 0.1, 0.02][f], bob = k === 'sleep' ? 1 : fl ? [0, -1, -2, -1][f] : 0; g.translate(0, bob);
      if (k !== 'sleep') ln(g, [[-1, -3], [-1, 0]], 1, C('bone', 3)), ln(g, [[2, -3], [2.5, 0]], 1, C('bone', 3));
      wing(g, -2, -9, a - 0.2, 6, 'plumon', null, 2);
      ell(g, 0, -8, 5.8, 5.4, lin(g, 0, -13, 0, -3, [C('plumon', 4), C('plumon', 2)]));
      const q = mulberry(5); for (let i = 0; i < 12; i++) { g.fillStyle = C('plumon', 4 - (i % 2)); g.fillRect(Math.round(-5 + q() * 10), Math.round(-12 + q() * 8), 1, 1); }
      ell(g, 3, -12.5, 3.6, 1.6, C('bone', 4)); g.fillStyle = C('bone', 3); for (let x = 0; x < 7; x += 2) g.fillRect(x, -12, 1, 1);
      ell(g, 4.4, -15.4, 2.4, 2.4, C('hair', 2)); g.fillStyle = C('bone', 4); g.fillRect(6, -15, 3, 1); g.fillStyle = C('hair', 0); g.fillRect(8, -15, 1, 1);
      g.fillStyle = k === 'sleep' ? C('hair', 0) : '#ffffff'; g.fillRect(5, -16, 1, 1);
      wing(g, 0, -9, a, 6.5, 'plumon', null, 2); },
    cuervo(g, f, k) { const fl = k !== 'sleep', a = fl ? [-1.0, -0.4, 0.3, -0.4][f] : 0.55, bob = fl ? [0, -0.6, -1, -0.6][f] : 2; g.translate(0, bob);
      if (fl) wing(g, -1, -11, a - 0.25, 10, 'cuervo', null, 3);
      ln(g, [[-5, -9], [-10, -8], [-11, -6]], 2.2, C('cuervo', 1));
      ell(g, 0, -9, 6, 3.8, lin(g, 0, -13, 0, -5, [C('cuervo', 3), C('cuervo', 1)])); ell(g, 5.4, -11.6, 2.8, 2.6, C('cuervo', 2));
      g.fillStyle = C('steel', 1); g.beginPath(); g.moveTo(7.4, -12.4); g.lineTo(11, -11.2); g.lineTo(7.4, -10.4); g.closePath(); g.fill();
      g.fillStyle = '#9ff6ff'; g.fillRect(6, -13, 1, 1);
      if (!fl) { ln(g, [[-1, -6], [-1, -3]], 0.8, C('steel', 1)); ln(g, [[2, -6], [2, -3]], 0.8, C('steel', 1)); }
      if (fl) { wing(g, 1, -11, a, 11, 'cuervo', null, 3); g.save(); g.translate(1, -11); g.rotate(a); g.fillStyle = '#7ff0ff'; for (const [x, y] of [[-4, 0], [-6, 1], [-8, 0], [-5, 2]]) g.fillRect(x, y, 1, 1); g.restore(); } },
    pavo(g, f, k) { const fan = k === 'act';
      if (fan) { for (let i = 0; i < 9; i++) { const an = PI + 0.25 + i / 8 * (PI - 0.5); const x = -2 + Math.cos(an) * 12, y = -9 + Math.sin(an) * 11; ln(g, [[-2, -8], [x, y]], 1.6, C('cristal', 2 + (i % 2)));
          ell(g, x, y, 2.4, 2.2, C('cristal', 4)); ell(g, x, y, 1.2, 1.1, C('lapis', 3)); g.fillStyle = '#ffffff'; g.fillRect(Math.round(x), Math.round(y) - 1, 1, 1); } }
      else { g.fillStyle = lin(g, -12, -6, 0, -6, [C('cristal', 1), C('cristal', 3)]); g.beginPath(); g.moveTo(-1, -8); g.quadraticCurveTo(-8, -7, -14, -3 + [0, -0.5, 0, 0.5][f]); g.lineTo(-13, -1); g.quadraticCurveTo(-7, -3, -1, -5); g.closePath(); g.fill();
        for (let k2 = 0; k2 < 3; k2++) { const x = -5 - k2 * 3.4, y = -5 + k2 * 0.8; g.fillStyle = C('cristal', 5); g.fillRect(Math.round(x), Math.round(y) - 1, 2, 2); g.fillStyle = C('lapis', 3); g.fillRect(Math.round(x), Math.round(y) - 1, 1, 1); } }
      const st = k === 'sleep' ? 0 : [0, 1, 0, -1][f]; ln(g, [[0, -4], [0 + st * 0.6, 0]], 0.9, C('steel', 2)); ln(g, [[2, -4], [2 - st * 0.6, 0]], 0.9, C('steel', 2));
      ell(g, 1, -7.4, 4.4, 3.6, lin(g, 0, -11, 0, -4, [C('cristal', 5), C('cristal', 2)])); g.fillStyle = '#ffffff'; g.fillRect(0, -10, 2, 1); g.fillRect(-2, -8, 1, 1);
      ln(g, [[3.4, -9], [4.6, -14]], 1.8, C('cristal', 3)); ell(g, 5, -15, 1.9, 1.8, C('cristal', 4)); g.fillStyle = C('gold', 4); g.fillRect(6, -15, 2, 1);
      g.fillStyle = '#1a0c10'; g.fillRect(5, -16, 1, 1); for (const dx of [-1, 1, 3]) { g.fillStyle = C('cristal', 5); g.fillRect(4 + dx * 0.6, -19 + Math.abs(dx - 1) * 0.5, 1, 2); } } };
  const PAL = () => Pal.set('lamcub', 'lapis', 'gold', 'hair', 'skin2', 'skin', 'macaco', 'plumon', 'bone', 'cuervo', 'steel', 'cristal').concat([[255, 255, 255], [232, 244, 255], [127, 240, 255], [159, 246, 255], [26, 12, 16]]);
  const cache = {};
  function frames(id, k) { const key = id + k; if (cache[key]) return cache[key];
    const out = []; for (let f = 0; f < 4; f++) { const c = Pix.bake(FW, FH, g => { g.translate(OX, OY); DRAW[id](g, f, k); }, { pal: PAL(), dither: 0.15, outline: true, rim: 0.4 }); out.push({ r: c, l: Pix.flip(c) }); }
    return (cache[key] = out); }
  const icon = id => frames(id, 'idle')[0].r;

  /* ---------- lo guardado ---------- */
  function rec() { const d = Object.assign({ tiene: [], lleva: {} }, Store.get(KEY, {})); if (!Array.isArray(d.tiene)) d.tiene = []; if (!d.lleva || typeof d.lleva !== 'object') d.lleva = {}; d.tiene = d.tiene.filter(x => PETS[x]); return d; }
  const owned = id => rec().tiene.includes(id);
  function addOwned(id) { const d = rec(); if (!PETS[id] || d.tiene.includes(id)) return false; d.tiene.push(id); Store.set(KEY, d); return true; }
  function wear(kind, id) { const d = rec(); if (id && !d.tiene.includes(id)) return; if (id) d.lleva[kind] = id; else delete d.lleva[kind]; Store.set(KEY, d); }
  const online = () => typeof NetPlay !== 'undefined' && NetPlay.on && G.net;
  const isLocalAt = i => !(typeof NetPlay !== 'undefined' && NetPlay.on && NetPlay.seats && NetPlay.seats.length && NetPlay.local(i) < 0);
  function load() { const d = rec(); G.pet = G.heroes.map((h, i) => { const id = isLocalAt(i) ? d.lleva[h.kind] : null; return id && d.tiene.includes(id) ? id : null; }); P = [null, null]; }
  function tell(i) { const h = G.heroes[i]; if (!h || typeof NetPlay === 'undefined' || !NetPlay.on) return; const d = rec(), id = d.lleva[h.kind]; NetPlay.send({ t: 'pet', who: i, id: id && d.tiene.includes(id) ? id : null }, true, 'host'); }
  function fromHost(pets) { if (Array.isArray(pets) && pets.length === 2) G.pet = pets.map(x => (PETS[x] ? x : null)); }
  // ponerse una (corral de la cuidadora): se guarda por oficio en el aparato y se avisa al anfitrión
  function choose(i, id) { const h = G.heroes[i]; if (!h || (id && !owned(id))) return false; wear(h.kind, id); G.pet = G.pet || [null, null]; G.pet[i] = id || null; P[i] = null;
    if (online() && NetPlay.isClient) NetPlay.send({ t: 'pet', who: i, id: id || null }, true, 'host'); if (id) FX.burst(h.x, h.y - 20, 14, 14, [PETS[id].col, '#ffffff'], 70, { add: true, g: 30 }); return true; }
  if (typeof NetPlay !== 'undefined') NetPlay.onMsg(d => {
    if (!d || typeof d !== 'object') return;
    if (d.t === 'pet' && NetPlay.isHost && G.net && (d.who === 0 || d.who === 1) && NetPlay.local(d.who) < 0) { G.pet = G.pet || [null, null]; G.pet[d.who] = PETS[d.id] ? d.id : null; P[d.who] = null; }
    else if (d.t === 'pet+' && NetPlay.isClient && G.net && PETS[d.id]) { addOwned(d.id); if (NetPlay.local(d.who) >= 0 && G.heroes[d.who]) wear(G.heroes[d.who].kind, d.id); }
  });

  /* ---------- encontrarlas: escondidas en su sala ---------- */
  function placeFor(sp, F) { for (const id of IDS) { const p = PETS[id]; if (p.world !== F.world) continue;
      if (p.place === 'sotano' && sp.kind === 'sotano' && sp.step === 2) return id; if (p.place === 'secret' && sp.kind === 'secret' && sp.sub !== 'bajada') return id; if (p.place === 'reto' && sp.kind === 'reto') return id; } return null; }
  function furnish(R, sp, F) {
    const id = placeFor(sp, F); if (!id || typeof Torre === 'undefined') return;
    const x = sp.kind === 'sotano' ? 228 : sp.kind === 'reto' ? 336 : 446, y = sp.kind === 'sotano' ? 244 : sp.kind === 'reto' ? 214 : 262, o = Torre.slot({ k: 'pet', id }); R.petSpot = { id, x, y, o };
    R.props.push({ x, y, shadow: 0, draw: (img, api) => { if (Torre.RS.u[o.slot] || (sp.kind === 'reto' && !R.retoWon)) return; const fr = frames(id, 'sleep')[Math.floor((G.rt || 0) * 1.5) % 4], dz = PETS[id].fly ? 2 : 0;
      img(api.shadowSpr(6), x, y, 6, 2, 0.35); img(fr.l, x, y - dz, OX, OY); } });
    Torre.inter(R, { x, y: y + 8, r: 34, o, label: () => (Torre.RS.u[o.slot] || (sp.kind === 'reto' && !R.retoWon) ? null : 'ACERCARSE'), sub: () => PETS[id].n + (owned(id) ? ' · ya vive en tu corral' : ' · ¡una mascota!'), use: h => take(id, h, o, x, y) });
    R.lights.push({ x, y: y - 10, r: 70, c: Col.hex(PETS[id].col), a: 0.4 });
  }
  function take(id, h, o, x, y) {
    if (Torre.RS.u[o.slot]) return; Torre.RS.u[o.slot] = 1; const fresh = addOwned(id);
    G.pet = G.pet || [null, null]; G.pet[h.id] = id; P[h.id] = { x, y, z: 0, face: 1, t: 0, f: 0, act: null };
    if (isLocalAt(h.id)) wear(h.kind, id); if (online() && NetPlay.isHost) NetPlay.send({ t: 'pet+', id, who: h.id }, true, '*');
    G.banner = { s: (fresh ? '¡UNA MASCOTA! · ' : '¡OTRA VEZ! · ') + PETS[id].n.toUpperCase(), t: 0, life: 2.8 };
    FX.play('gift', { x: Math.round(h.x), y: Math.round(h.y), x0: Math.round(x), y0: Math.round(y - 14), k: 'dye', c: PETS[id].col });
    for (let k = 0; k < 6; k++) Game.later(k * 0.12, () => FX.text(x + rr(-14, 14), y - 26 - k * 4, '♥', '#ff8ab0'));
  }

  /* ---------- cada cuadro: seguir al dueño (en cada aparato) y ayudar (anfitrión o sin red) ---------- */
  let P = [null, null], warnT = 0;
  const hostSide = () => !online() || NetPlay.isHost;
  function act(i, k, x, y) { FX.play('pet', { i, k, x: Math.round(x), y: Math.round(y) }); }
  FX.recipe('pet', o => { const p = P[o.i]; if (!p) return; p.act = { k: o.k, x: o.x, y: o.y, t: 0 };
    const id = G.pet && G.pet[o.i], c = id ? PETS[id].col : '#ffffff';
    if (o.k === 'distrae') { FX.text(o.x, o.y - 60, '¡DISTRAÍDO!', '#ffd890'); FX.burst(o.x, o.y - 30, 12, 12, [c, '#ffffff'], 60, { add: true, g: 0 }); }
    else if (o.k === 'trampa') { FX.text(o.x, o.y - 40, '¡IIIH!', '#ffd0a0', true); FX.add({ k: 'ring', x: o.x, y: o.y, r0: 4, r1: 22, w: 2, col: 'rgba(255,120,90,A)', life: 0.5 }); }
    else if (o.k === 'grieta') { FX.text(o.x, o.y - 30, '¡AHÍ!', '#e8e0d0', true); }
    else if (o.k === 'para') { FX.text(o.x, o.y - 70, '¡LA COLA!', '#7fe8d8', true); FX.burst(o.x, o.y - 24, 24, 18, ['#7fe8d8', '#ffffff', '#3a8ad8'], 110, { add: true, g: 20 }); FX.add({ k: 'ring', x: o.x, y: o.y - 10, r0: 6, r1: 34, w: 3, col: 'rgba(140,240,230,A)', life: 0.35 }); } });
  function tick(real) {
    if (!G.heroes || !G.room || !G.pet) return; const R = G.room;
    for (let i = 0; i < 2; i++) { const id = G.pet[i], h = G.heroes[i]; if (!id || !h) { P[i] = null; continue; }
      const D = PETS[id]; let p = P[i]; if (!p) p = P[i] = { x: h.x - h.face * 16, y: h.y - 4, z: D.fly, face: h.face, t: 0, f: 0, act: null, cd: 3 + i };
      p.t += real; p.cd -= real; if (p.act) { p.act.t += real; if (p.act.t > 1.1) p.act = null; }
      // adónde va: detrás del dueño (o a lo que está haciendo)
      let tx = h.x - h.face * 18, ty = h.y - 6 + (i ? 4 : -4), tz = D.fly ? D.fly + Math.sin(p.t * 3 + i) * 2.5 : 0;
      if (p.act && p.act.k !== 'para') { tx = p.act.x - 8; ty = p.act.y; if (p.act.k === 'grieta') { tx = p.act.x + Math.cos(p.t * 3) * 16; ty = p.act.y + 16 + Math.sin(p.t * 3) * 5; tz = 34; } }
      if (id === 'condor' && R.crack && R.crack.slot != null && typeof Torre !== 'undefined' && Torre.RS.u[R.crack.slot] < 2 && G.cleared) { tx = R.crack.x + Math.cos(p.t * 2.4) * 18; ty = R.bounds[2] + 18 + Math.sin(p.t * 2.4) * 6; tz = 40; }
      const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy), sp = Math.min(1, real * (d > 120 ? 9 : 5));
      if (d > 300) { p.x = tx; p.y = ty; } else { p.x += dx * sp; p.y += dy * sp; } p.z += (tz - p.z) * Math.min(1, real * 6);
      if (Math.abs(dx) > 3) p.face = Math.sign(dx); else if (d < 6) p.face = h.face; p.moving = d > 6;
      if (h.down) { p.face = Math.sign(h.x - p.x) || 1; }
      if (hostSide() && !G.trans && !G.asc && !h.down) help(i, id, h, p, real);
    }
    if (G.pet.includes('cuervo')) warnT += real;
  }
  function help(i, id, h, p, real) {
    const R = G.room;
    if (id === 'lamassu' && p.cd <= 0) { const e = Game.live().filter(e => !e.boss && (e.state === 'wind' || e.state === 'atk') && dist(e, h) < 90).sort((a, b) => dist(a, h) - dist(b, h))[0];
      if (e) { e.st = e.st || {}; e.st.cegado = Math.max(e.st.cegado || 0, 1.6); if (e.state === 'wind') { e.state = 'rec'; e.t = 0; if (e.tele) { e.tele.life = 0; e.tele = null; } } p.cd = 9; act(i, 'distrae', e.x, e.y); } }
    else if (id === 'escarabajo' && p.cd <= 0) { const l = G.loot.filter(l => l.kind === 'gold' && !l.got && l.t > 0.25 && dist(l, h) > 40).sort((a, b) => dist(a, h) - dist(b, h))[0];
      if (l) { l.got = true; G.gold += 4; p.cd = 0.45; act(i, 'oro', l.x, l.y); FX.text(h.x, h.y - 66, '+4 ORO', '#ffd767'); FX.play('pick', { x: h.x, y: h.y, k: 0 }); } }
    else if (id === 'mono' && p.cd <= 0 && typeof Torre !== 'undefined' && Torre.trapAhead) { const t = Torre.trapAhead(h.x, h.y, 0.55); if (t) { p.cd = 1.2; act(i, 'trampa', t.x, t.y); } }
    else if (id === 'condor' && R.crack && typeof Torre !== 'undefined' && Torre.RS.u[R.crack.slot] < 2 && G.cleared && !R.condorSaid) { R.condorSaid = true; act(i, 'grieta', R.crack.x, R.bounds[2] + 10); }
    else if (id === 'pavo' && p.cd <= 0 && !h.pavo) { h.pavo = 1; }
  }
  // el pavo real: cuando está listo (cada 14 s), para el próximo golpe
  const prevPre = Game.preHurt;
  Game.preHurt = (h, amt, from) => { if (prevPre && prevPre(h, amt, from)) return true; if (!h.pavo || !G.pet || G.pet[h.id] !== 'pavo') return false;
    h.pavo = 0; h.inv = 0.5; const p = P[h.id]; if (p) p.cd = 14; act(h.id, 'para', h.x, h.y); return true; };

  /* ---------- dibujo ---------- */
  function depthItems() {
    const out = []; if (!G.pet || !G.heroes) return out;
    // en el corral: las de la colección que no van con nadie (duermen, comen, se asoman)
    const Rm = G.room; if (Rm && Rm.corral) { const C2 = Rm.corral, free = IDS.filter(id => owned(id) && !G.pet.includes(id));
      free.forEach((id, k) => { const x = lerp(C2.x0, C2.x1, (k + 0.5) / Math.max(3, free.length)), y = C2.y0 + ((k * 7) % 3) * 7, fly = PETS[id].fly, ph = k * 1.7;
        out.push({ y, draw: (img, api) => { const T = G.time + ph, awake = Math.floor(T / 4) % 3 === 0, fr = frames(id, awake ? 'idle' : 'sleep')[Math.floor(T * (awake ? 6 : 1.5)) % 4], z = fly && awake ? 6 + Math.sin(T * 3) * 2 : 0;
          img(api.shadowSpr(5), x, y, 5, 2, 0.3); img(Math.floor(T / 6) % 2 ? fr.r : fr.l, x, y - z, OX, OY); } }); }); }
    for (let i = 0; i < 2; i++) { const p = P[i], id = G.pet[i]; if (!p || !id) continue; const h = G.heroes[i]; if (h && (h.fall || (G.trans && G.trans.ph === 'dark'))) continue;
      out.push({ y: p.y, draw: (img, api) => { const k = id === 'pavo' && p.act && p.act.k === 'para' ? 'act' : id === 'mono' && p.act && p.act.k === 'trampa' ? 'act' : id === 'condor' && (p.z > 20 || p.moving) ? 'act' : 'idle';
        const sp = k === 'act' || PETS[id].fly || p.moving ? 10 : 4, fr = frames(id, k)[Math.floor(p.t * sp) % 4], a = typeof Torre !== 'undefined' && h ? Torre.heroAlpha(h) : 1;
        img(api.shadowSpr(PETS[id].fly ? 4 : 6), p.x, p.y, PETS[id].fly ? 4 : 6, 2, 0.32 * a); img(p.face > 0 ? fr.r : fr.l, p.x, p.y - p.z, OX, OY, a);
        if (id === 'pavo' && h && h.pavo) { api.ctx.save(); api.ctx.globalCompositeOperation = 'lighter'; api.glowAt('#7fe8d8', p.x, p.y - 10, 10 + Math.sin(G.time * 5) * 2, 0.35); api.ctx.restore(); }
        if (id === 'cuervo' || id === 'lamassu') { api.ctx.save(); api.ctx.globalCompositeOperation = 'lighter'; api.glowAt(id === 'cuervo' ? '#7ff0ff' : '#ffd890', p.x, p.y - p.z - 10, 7, 0.25); api.ctx.restore(); } } }); }
    return out;
  }
  // el cuervo: flechas en el borde de la pantalla hacia las criaturas que no se ven
  function drawTop(ctx, V, sx, sy) {
    if (!G.pet || !G.pet.includes('cuervo') || G.fin) return; const W = V.Wd, H = V.Hd, m = 14 * V.dpr;
    for (const e of Game.live()) { const X = sx(e.x), Y = sy(e.y - 20); if (X > 0 && X < W && Y > 0 && Y < H) continue;
      const cx = clamp(X, m, W - m), cy = clamp(Y, m + 30 * V.dpr, H - m), an = Math.atan2(Y - cy, X - cx), pul = 0.65 + 0.35 * Math.sin(warnT * 8);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(an); ctx.globalAlpha = pul; ctx.fillStyle = '#140c14'; ctx.beginPath(); ctx.moveTo(9 * V.dpr, 0); ctx.lineTo(-6 * V.dpr, -7 * V.dpr); ctx.lineTo(-3 * V.dpr, 0); ctx.lineTo(-6 * V.dpr, 7 * V.dpr); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#7ff0ff'; ctx.beginPath(); ctx.moveTo(7 * V.dpr, 0); ctx.lineTo(-4 * V.dpr, -5 * V.dpr); ctx.lineTo(-2 * V.dpr, 0); ctx.lineTo(-4 * V.dpr, 5 * V.dpr); ctx.closePath(); ctx.fill(); ctx.restore(); }
  }
  if (typeof Torre !== 'undefined') { const _dt = Torre.drawTop; Torre.drawTop = (ctx, V, sx, sy) => { _dt(ctx, V, sx, sy); drawTop(ctx, V, sx, sy); }; }
  if (typeof Equipo !== 'undefined') { const _t = Equipo.tick; Equipo.tick = real => { _t(real); tick(real); }; }
  return { PETS, IDS, frames, icon, rec, owned, addOwned, load, tell, fromHost, choose, furnish, depthItems, get P() { return P; } };
})();
