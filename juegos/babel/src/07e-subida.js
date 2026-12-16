/* =========================================================================
   LA SUBIDA — vencido el jefe, el piso del jefe se suelta y sube como un
   ascensor por dentro de la torre. Cada subida de una partida es DISTINTA:
   seis clases, en un orden barajado por partida (con la semilla de la torre):
   · LOS TORNOS — dos veces se traba un torno: los dos juntos + PAREJA.
   · LLUVIA DE PIEDRAS — caen pedazos de los pisos de arriba (la sombra roja
     avisa); entre ellos caen gemas (sombra dorada) que valen oro.
   · LAS LUCES — el farol mueve la plataforma: hay que atrapar las luces que
     flotan (las de oro lo llenan; las sombras moradas lo apagan).
   · LAS CORNISAS — al pasar cada piso, una cortina (fuego, arena, agua,
     viento, hielo, luz según el mundo) barre la plataforma: al hueco, o
     rodar justo a tiempo.
   · EL PASAJERO — un habitante sube con ellos y varias criaturas lo buscan;
     si se desmaya, se levanta quedándose a su lado; si llega en pie, regala
     una pieza a cada uno.
   · LOS LADRONES — se llevan los sacos de oro de la plataforma: un golpe y
     sueltan el saco. Al llegar, el oro de los sacos que quedan.
   Nunca es durísima (es el respiro entre pisos), pero siempre es otra cosa.
   En línea: el anfitrión manda la clase, el avance y sus cosas (en G.hazards).
   ========================================================================= */
const Subida = (() => {
  const G = Game.G;
  let facade = null, winch = null, cog = null, rocks = null, boulder = null, gems = null, sack = null, lantern = null, dorb = null;
  const KINDS = ['tornos', 'cascotes', 'luces', 'cornisas', 'pasajero', 'ladrones'];
  const INFO = {
    tornos: { title: 'LOS TORNOS', tip: 'SI SE TRABA UN TORNO: LOS DOS + PAREJA', col: '#9fe8ff', T: 40 },
    cascotes: { title: 'LLUVIA DE PIEDRAS', tip: 'SOMBRA ROJA: PIEDRA · SOMBRA DORADA: GEMA', col: '#ffd767', T: 40 },
    luces: { title: 'LAS LUCES', tip: 'ATRAPEN LAS LUCES: EL FAROL HACE SUBIR LA PLATAFORMA', col: '#ffe9a8', T: 34 },
    cornisas: { title: 'LAS CORNISAS', tip: 'BUSQUEN EL HUECO… O RUEDEN JUSTO A TIEMPO', col: '#ffb070', T: 40 },
    pasajero: { title: 'EL PASAJERO', tip: 'QUE NO LE PEGUEN: SI LLEGA BIEN, LES DA ALGO', col: '#c8ffb0', T: 40 },
    ladrones: { title: 'LOS LADRONES', tip: '¡SE LLEVAN LOS SACOS! UN GOLPE Y LOS SUELTAN', col: '#ffd767', T: 40 },
  };
  // la cortina de cada mundo: [oscuro, medio, centro] y cómo se llama
  const CUR = { babilonia: ['#ff5a18', '#ffa83a', '#fff0b0'], egipto: ['#c8861e', '#ffd060', '#fff4c8'], angkor: ['#1a9a8a', '#5ae8c8', '#e0fff4'],
    andes: ['#6a98e8', '#c0dcff', '#ffffff'], norte: ['#3a90ff', '#9fe8ff', '#ffffff'], persia: ['#b040f0', '#ff88e0', '#fff0ff'], cima: ['#ffb830', '#fff0a0', '#ffffff'] };
  const CURN = { babilonia: 'FUEGO', egipto: 'ARENA', angkor: 'AGUA', andes: 'VIENTO', norte: 'HIELO', persia: 'LUZ', cima: 'LUZ' };
  const HWX = 38, HWY = 30; // medio ancho del hueco: a lo ancho (cortina que viene de atrás o de adelante) y a lo hondo (de un lado)
  const GEMC = [[[110, 14, 40], [196, 38, 70], [255, 96, 124], [255, 206, 214]], [[14, 84, 58], [36, 172, 116], [110, 238, 178], [222, 255, 238]], [[22, 38, 118], [50, 100, 228], [124, 182, 255], [226, 240, 255]]];
  // el orden de las seis en esta partida (las seis subidas de una partida son todas distintas)
  function kindFor(n, seed) {
    if (G.subForce && KINDS.includes(G.subForce)) return G.subForce; // (pruebas)
    const q = mulberry(Math.imul((seed || 0) + 1, 0x9E3779B1) ^ 0x5bd1e995), a = KINDS.slice(); q(); q();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(q() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a[(((n || 1) - 1) % a.length + a.length) % a.length];
  }
  const pas = () => G.hazards && G.hazards.find(z => z.k === 'spas');
  const pasLook = () => { const P = Util.PEOPLE[(G.floor && G.floor.world) || 'babilonia'] || Util.PEOPLE.babilonia, L = P.prisionero || P.escriba; return { name: L.name, look: Object.assign({}, L.look, { hold: 'cesta' }) }; };
  const pileAt = () => { const b = G.room.bounds; return { x: G.room.RW / 2, y: Math.round((b[2] + b[3]) / 2 + 18) }; };
  const inGap = (z, o, hw) => Math.abs(o - z.r) < hw || (z.max > 0 && Math.abs(o - z.max) < hw);
  /* ---------- arte ---------- */
  function bakeArt() {
    // fachada interior de la torre que pasa hacia abajo detrás de la plataforma
    const W = 672, H = 240;
    facade = Pix.bake(W, H, g => {
      const q = mulberry(5);
      g.fillStyle = Pal.c('stone', 1); g.fillRect(0, 0, W, H);
      for (let y = 0, row = 0; y < H; y += 10, row++) for (let x = -(row % 2) * 12; x < W; x += 24) {
        g.fillStyle = Pal.c('stone', q() < 0.18 ? 0 : q() < 0.85 ? 1 : 2); g.fillRect(x + 1, y + 1, 22, 8); g.fillStyle = Pal.c('stone', 3); g.fillRect(x + 1, y + 1, 22, 1); }
      // cornisas que marcan los pisos
      for (const y of [0, 120]) { g.fillStyle = Pal.c('stone', 0); g.fillRect(0, y + 6, W, 3); g.fillStyle = Pal.c('stone', 3); g.fillRect(0, y, W, 6); g.fillStyle = Pal.c('stone', 4); g.fillRect(0, y, W, 1);
        g.fillStyle = Pal.c('glaze', 2); for (let x = 4; x < W; x += 16) g.fillRect(x, y + 2, 8, 2); }
      // ventanas con luz de antorcha
      for (let k = 0; k < 9; k++) { const x = 40 + k * 76 + (q() - 0.5) * 20, y = k % 2 ? 40 : 160;
        g.fillStyle = Pal.c('stone', 0); g.fillRect(x - 12, y - 4, 24, 40);
        g.fillStyle = '#0c0a14'; g.beginPath(); g.moveTo(x - 9, y + 34); g.lineTo(x - 9, y + 8); g.arc(x, y + 8, 9, PI, 0); g.lineTo(x + 9, y + 34); g.closePath(); g.fill();
        g.fillStyle = '#ff9a40'; g.fillRect(x - 6, y + 14, 12, 20); g.fillStyle = '#ffd890'; g.fillRect(x - 3, y + 20, 6, 14);
        g.fillStyle = Pal.c('gold', 3); g.fillRect(x - 12, y + 34, 24, 2); }
      // enredaderas
      for (let i = 0; i < 8; i++) { const x = q() * W, y = q() * H; for (let k = 0; k < 26; k++) { g.fillStyle = Pal.c('leaf', 1 + (k % 3)); g.fillRect(Math.round(x + Math.sin(k * 0.6) * 4 + (q() - 0.5) * 6), Math.round(y + k * 2), 3, 2); } }
    }, { pal: Pal.set('stone', 'gold', 'leaf', 'glaze').concat([[12, 10, 20], [255, 154, 64], [255, 216, 144]]), dither: 0.25, outline: false, alpha: 1, pop: 0.12 });
    // torno de bronce: base de piedra, dos postes y el tambor con la cadena
    winch = Pix.bake(34, 30, g => {
      g.fillStyle = Pal.c('stone', 1); g.fillRect(2, 20, 30, 9); g.fillStyle = Pal.c('stone', 3); g.fillRect(2, 20, 30, 2); g.fillStyle = Pal.c('glaze', 2); g.fillRect(4, 24, 26, 2);
      for (const x of [5, 26]) { g.fillStyle = Pal.c('bronze', 2); g.fillRect(x, 6, 4, 15); g.fillStyle = Pal.c('bronze', 4); g.fillRect(x, 6, 1, 15); g.fillStyle = Pal.c('gold', 4); g.fillRect(x - 1, 5, 6, 2); }
      g.fillStyle = Pal.c('wood', 2); g.fillRect(9, 9, 16, 9); g.fillStyle = Pal.c('wood', 3); g.fillRect(9, 9, 16, 2);
      g.fillStyle = Pal.c('steel', 2); for (let x = 10; x < 25; x += 3) g.fillRect(x, 11, 2, 6); g.fillStyle = Pal.c('steel', 4); for (let x = 10; x < 25; x += 3) g.fillRect(x, 11, 1, 2);
    }, { pal: Pal.set('stone', 'bronze', 'gold', 'wood', 'steel', 'glaze'), dither: 0, outline: true, rim: 0.3 });
    // rueda dentada del costado, 4 cuadros girando
    cog = [0, 1, 2, 3].map(f => Pix.bake(16, 16, g => {
      g.translate(8, 8); g.rotate(f * PI / 16);
      g.fillStyle = Pal.c('gold', 2); for (let k = 0; k < 8; k++) { g.save(); g.rotate(k * PI / 4); g.fillRect(-1.5, -7.5, 3, 3); g.restore(); }
      g.beginPath(); g.arc(0, 0, 5.4, 0, TAU); g.fill(); g.fillStyle = Pal.c('gold', 4); g.beginPath(); g.arc(0, 0, 4, 0, TAU); g.fill();
      g.fillStyle = Pal.c('bronze', 1); g.beginPath(); g.arc(0, 0, 1.6, 0, TAU); g.fill();
    }, { pal: Pal.set('gold', 'bronze'), dither: 0, outline: true, rim: 0.4 }));
    // pedazos de piedra que caen (tres formas) y un trozo de cornisa con su friso
    rocks = [0, 1, 2].map(k => Pix.bake(18, 16, g => {
      const q = mulberry(41 + k * 7); g.translate(9, 9);
      g.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + q() * 0.3, r = 6 + q() * 2.4; g.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.82); } g.closePath();
      g.fillStyle = Pal.c('stone', 2); g.fill(); g.save(); g.clip();
      g.fillStyle = Pal.c('stone', 3); g.fillRect(-9, -9, 18, 6); g.fillStyle = Pal.c('stone', 4); g.fillRect(-5, -6, 5, 2);
      g.fillStyle = Pal.c('stone', 1); g.fillRect(-9, 3, 18, 6); g.fillStyle = Pal.c('stone', 0); g.fillRect(-2 + k, -3, 1, 5); g.fillRect(-1 + k, 1, 3, 1); g.restore();
    }, { pal: Pal.set('stone'), dither: 0.3, outline: true, rim: 0.4 }));
    boulder = Pix.bake(36, 30, g => {
      g.translate(18, 16);
      g.beginPath(); g.moveTo(-15, -9); g.lineTo(13, -12); g.lineTo(16, 7); g.lineTo(9, 12); g.lineTo(-13, 11); g.lineTo(-16, 2); g.closePath(); g.fillStyle = Pal.c('stone', 2); g.fill(); g.save(); g.clip();
      g.fillStyle = Pal.c('stone', 3); g.fillRect(-18, -14, 36, 8); g.fillStyle = Pal.c('stone', 4); g.fillRect(-18, -14, 36, 2);
      g.fillStyle = Pal.c('glaze', 2); for (let x = -14; x < 16; x += 8) g.fillRect(x, -4, 5, 3); g.fillStyle = Pal.c('gold', 3); g.fillRect(-18, 0, 36, 2);
      g.fillStyle = Pal.c('stone', 1); g.fillRect(-18, 6, 36, 8); g.fillStyle = Pal.c('stone', 0); g.fillRect(2, -11, 1, 8); g.fillRect(3, -4, 1, 10); g.fillRect(-8, 3, 6, 1); g.restore();
    }, { pal: Pal.set('stone', 'glaze', 'gold'), dither: 0.25, outline: true, rim: 0.4 });
    // gemas talladas (rubí, esmeralda, zafiro)
    gems = GEMC.map(c => Pix.bake(12, 14, g => {
      g.translate(6, 7); const S = i => Col.str(c[i]);
      g.fillStyle = S(1); g.beginPath(); g.moveTo(0, -6); g.lineTo(5, -1); g.lineTo(0, 6); g.lineTo(-5, -1); g.closePath(); g.fill();
      g.fillStyle = S(2); g.beginPath(); g.moveTo(0, -6); g.lineTo(5, -1); g.lineTo(0, -1); g.closePath(); g.fill();
      g.fillStyle = S(0); g.beginPath(); g.moveTo(0, 6); g.lineTo(-5, -1); g.lineTo(0, -1); g.closePath(); g.fill();
      g.fillStyle = S(3); g.fillRect(-2, -3, 2, 1); g.fillRect(-1, -4, 1, 1); g.fillRect(2, -1, 2, 1);
    }, { pal: c.concat([[255, 255, 255]]), dither: 0, outline: true, rim: 0.5 }));
    // saco de oro amarrado, con el sello de la torre
    sack = Pix.bake(16, 17, g => {
      g.translate(8, 16);
      g.fillStyle = Pal.c('linen', 2); g.beginPath(); g.moveTo(-6, 0); g.quadraticCurveTo(-8, -7, -3, -10); g.lineTo(3, -10); g.quadraticCurveTo(8, -7, 6, 0); g.closePath(); g.fill();
      g.fillStyle = Pal.c('linen', 3); g.fillRect(-4, -8, 3, 6); g.fillStyle = Pal.c('linen', 1); g.fillRect(2, -6, 3, 6); g.fillRect(-6, -1, 12, 1);
      g.fillStyle = Pal.c('wood', 2); g.fillRect(-3, -11, 6, 2); g.fillStyle = Pal.c('linen', 3); g.beginPath(); g.moveTo(-3, -11); g.lineTo(-5, -14); g.lineTo(0, -12); g.lineTo(5, -14); g.lineTo(3, -11); g.fill();
      g.fillStyle = Pal.c('gold', 4); g.fillRect(-1, -6, 3, 3); g.fillStyle = Pal.c('gold', 6); g.fillRect(-1, -6, 1, 1); g.fillStyle = Pal.c('gold', 2); g.fillRect(-1, -4, 3, 1);
    }, { pal: Pal.set('linen', 'wood', 'gold'), dither: 0.2, outline: true, rim: 0.35 });
    // el farol de la plataforma: pedestal de piedra y farol de bronce (la llama se pinta aparte, según cuánta luz tiene)
    lantern = Pix.bake(36, 66, g => {
      g.translate(18, 64);
      g.fillStyle = Pal.c('stone', 1); g.fillRect(-12, -6, 24, 6); g.fillStyle = Pal.c('stone', 3); g.fillRect(-12, -7, 24, 2);
      g.fillStyle = Pal.c('stone', 2); g.fillRect(-6, -22, 12, 15); g.fillStyle = Pal.c('stone', 3); g.fillRect(-6, -22, 2, 15); g.fillStyle = Pal.c('glaze', 2); g.fillRect(-6, -16, 12, 2);
      g.fillStyle = Pal.c('bronze', 2); g.fillRect(-10, -26, 20, 4); g.fillStyle = Pal.c('gold', 4); g.fillRect(-10, -26, 20, 1);
      g.fillStyle = Pal.c('bronze', 1); g.fillRect(-9, -50, 18, 24); g.fillStyle = '#2a1a10'; g.fillRect(-7, -48, 14, 20);
      g.fillStyle = Pal.c('bronze', 3); g.fillRect(-9, -50, 2, 24); g.fillRect(7, -50, 2, 24); g.fillRect(-1, -48, 2, 20); g.fillStyle = Pal.c('gold', 4); g.fillRect(-9, -50, 1, 24); g.fillRect(-9, -29, 18, 1);
      g.fillStyle = Pal.c('bronze', 2); g.beginPath(); g.moveTo(-12, -50); g.lineTo(0, -60); g.lineTo(12, -50); g.closePath(); g.fill();
      g.fillStyle = Pal.c('gold', 4); g.fillRect(-12, -51, 24, 1); g.fillRect(-1, -63, 2, 4); g.beginPath(); g.arc(0, -63, 2, 0, TAU); g.fill();
    }, { pal: Pal.set('stone', 'bronze', 'gold', 'glaze').concat([[42, 26, 16]]), dither: 0.15, outline: true, rim: 0.35 });
    // la luz-sombra (apaga el farol)
    dorb = Pix.bake(14, 14, g => {
      g.translate(7, 7); g.fillStyle = '#2a0f3a'; g.beginPath(); g.arc(0, 0, 5.5, 0, TAU); g.fill(); g.fillStyle = '#5a2080'; g.beginPath(); g.arc(-1, -1, 3.6, 0, TAU); g.fill();
      g.fillStyle = '#0a0410'; g.beginPath(); g.arc(0.5, 0.5, 2.4, 0, TAU); g.fill(); g.fillStyle = '#c070ff'; g.fillRect(-3, -4, 2, 1);
    }, { pal: [[10, 4, 16], [42, 15, 58], [90, 32, 128], [192, 112, 255]], dither: 0, outline: true, rim: 0.2 });
  }
  /* ---------- empezar ---------- */
  function start(puppet) {
    if (!facade) bakeArt();
    const R = G.room, [x0, x1, y0, y1] = R.bounds, kind = kindFor(G.floor.n, G.floor.seed), I = INFO[kind];
    const dev = [{ x: x0 + 46, y: y0 + 70 }, { x: x1 - 46, y: y0 + 70 }, { x: R.RW / 2, y: y0 + 16 }];
    const lamp = { x: R.RW / 2, y: y0 + 104 }; // el farol (en LAS LUCES), en medio de la plataforma
    const S = G.sub = { kind, lamp, t: 0, T: I.T, prog: 0, after: 0, jamAt: kind === 'tornos' ? [0.34, 0.7] : [], jam: null, fixed: 0, spawnT: kind === 'tornos' ? 2.5 : 4.5, done: false, y: 0, chain: 0, dev,
      a: kind === 'luces' ? 0.7 : kind === 'ladrones' ? 6 : 0, b: 0, nextT: kind === 'cornisas' ? 3.4 : 2.4, thT: 2.2, lit: 0, cn: 0 };
    dev.forEach((d, i) => R.props.push({ x: d.x, y: d.y, img: winch, ox: 17, oy: 27, shadow: 16, draw: img => drawDevice(img, i) }));
    if (kind === 'luces') R.props.push({ x: lamp.x, y: lamp.y, shadow: 14, draw: drawLantern });
    for (const D of R.doors) D.open = false; G.cleared = false;
    if (puppet) return;
    if (kind === 'pasajero') G.hazards.push({ k: 'spas', x: R.RW / 2, y: Math.round((y0 + y1) / 2), r: 100, max: 0, vx: 1, vy: 0, t: 0, T: 0, boom: 0 });
    G.banner = { s: I.title, t: 0, life: 2.6 }; G.shake = 6;
    FX.text(R.RW / 2, y0 + 120, I.tip, I.col, true);
    if (kind === 'pasajero') Game.later(2.2, () => { const P = pas(); if (G.sub === S && P) FX.text(P.x, P.y - 84, pasLook().name.toUpperCase() + ' SUBE CON USTEDES', '#c8ffb0', true); });
  }
  Game.startSubida = start;
  Game.onFloorEnd = () => { const n = G.floor.n + 1, w = { babilonia: 'Babilonia', egipto: 'Egipto', angkor: 'Angkor', andes: 'Los Andes', norte: 'Escandinavia', persia: 'Persia', cima: 'La Cima' }[Game.floorPlan(n, G.floor.seed).world];
    G.trans = { ph: 'out', t: 0, door: null, largo: true, fn: () => Game.nextFloor(), card: { k: 'camp', title: 'PISO ' + n, sub: w + ' · el campamento' } }; };
  /* ---------- cada cuadro (solo el anfitrión) ---------- */
  const speedOf = S => S.done ? Math.max(0, 70 - S.after * 60) : S.jam != null ? 0 : S.kind === 'luces' ? 70 * (0.3 + 0.7 * S.a) : 70;
  const CAP = { tornos: [3, 5], cascotes: [2, 2], luces: [2, 2], cornisas: [2, 2], pasajero: [3, 3], ladrones: [1, 1] };
  const EVERY = { tornos: [2.4, 3.6], cascotes: [4, 6], luces: [3.6, 5], cornisas: [4, 6], pasajero: [2.2, 3.2], ladrones: [6, 8] };
  function update(sim, real) {
    const S = G.sub; if (!S || S.done && S.after > 9) return;
    const v = speedOf(S); S.y += sim * v; S.chain += sim * v * 0.6; S.t += sim;
    if (S.done) S.after += sim; else S.prog = Math.min(1, S.prog + sim * v / (70 * S.T));
    if (v > 20) G.shake = Math.max(G.shake, 0.7);
    if (!S.done) STEP[S.kind](S, sim);
    hazards(S, sim);
    if (S.kind === 'ladrones') { for (const e of G.foes) if (e.thief) { if (e.carry && (e.hp < e.lhp || e.state === 'die')) dropSack(S, e); e.lhp = e.hp; } G.foes = G.foes.filter(e => !e.gone); }
    // criaturas que saltan a la plataforma
    if (!S.done) { S.spawnT -= sim; const alive = G.foes.filter(f => f.state !== 'die' && !f.thief).length, jammed = S.jam != null;
      if (S.spawnT <= 0 && alive < CAP[S.kind][jammed ? 1 : 0]) { S.spawnT = jammed ? rr(1.2, 2) : rr(EVERY[S.kind][0], EVERY[S.kind][1]); drop(S.kind === 'pasajero' && rnd() < 0.5 ? { hunt: 1 } : S.kind === 'ladrones' ? { kind: Game.foesOf()[0] } : null); } }
    if (S.prog >= 1 && S.jam == null && !S.done) arrive(S);
    void real;
  }
  function arrive(S) {
    S.done = true; S.after = 0; G.banner = { s: '¡LLEGARON AL PISO ' + (G.floor.n + 1) + '!', t: 0, life: 3 }; Game.addLazo(25);
    G.foes.forEach(f => { if (f.state !== 'die') { f.hp = 1; Game.damage(f, 99, Game.mid(), 200, { big: true }); } }); G.shake = 6;
    // lo que caía se deshace; las gemas que quedaban en el piso se las llevan
    for (const z of G.hazards) if (z.k === 'sgem') { z.dead = true; gemGot(S, z, G.heroes.filter(h => !h.down).sort((a, b) => dist(a, z) - dist(b, z))[0]); }
    G.hazards = G.hazards.filter(z => !z.dead && (z.k === 'spas' || z.k === 'sorb'));
    Game.later(1, () => { if (G.sub === S) REWARD[S.kind](S); });
    Game.later(3.4, () => { if (G.sub === S && Game.onFloorEnd) Game.onFloorEnd(); });
  }
  // oro que llega volando desde (x, y) a cada uno (con el efecto de regalo)
  function gold(n, x, y, msg) {
    G.gold += n; for (const h of G.heroes) if (!h.down) FX.play('gift', { x: Math.round(h.x), y: Math.round(h.y), x0: Math.round(x), y0: Math.round(y), k: 'gold' });
    FX.text(x, y - 18, (msg ? msg + ' · ' : '') + '+' + n + ' ORO', '#ffd767', true);
  }
  const REWARD = {
    tornos: () => {},
    cascotes: S => { if (S.b === 0) gold(20, G.room.RW / 2, G.room.bounds[2] + 70, '¡NI UNA PIEDRA!'); },
    luces: S => { if (S.lit > S.t * 0.6) { const d = S.lamp; gold(25, d.x, d.y - 44, '¡A TODA LUZ!'); } },
    cornisas: S => { if (S.b === 0) gold(30, G.room.RW / 2, G.room.bounds[2] + 70, '¡SIN UN RASGUÑO!'); },
    pasajero: () => { const P = pas(); if (!P) return;
      if (!P.boom) { Game.giftFrom(P.x, P.y - 54); FX.text(P.x, P.y - 92, '¡GRACIAS! ESTO ES PARA USTEDES', '#c8ffb0', true); if (typeof Equipo !== 'undefined') for (const i of [0, 1]) Equipo.drop(i, 'premio'); else gold(40, P.x, P.y - 50); }
      else gold(15, P.x, P.y - 30, 'GRACIAS IGUAL'); },
    ladrones: S => { const p = pileAt(), n = Math.round(S.a); if (n > 0) gold(n * (7 + G.floor.n), p.x, p.y - 20, n >= 6 ? '¡TODOS LOS SACOS!' : n + (n > 1 ? ' SACOS A SALVO' : ' SACO A SALVO')); if (n >= 6) Game.addLazo(15); },
  };
  /* ---------- lo de cada clase ---------- */
  const STEP = {
    // dos veces se traba un torno: los dos juntos + PAREJA (la máquina va sola al torno)
    tornos(S, sim) {
      if (S.jam == null && S.fixed < S.jamAt.length && S.prog >= S.jamAt[S.fixed]) { S.jam = S.fixed; G.shake = 9; G.banner = { s: '¡SE TRABÓ UN TORNO!', t: 0, life: 1.8 };
        const d = S.dev[S.jam]; FX.burst(d.x, d.y, 18, 16, ['#ffb040', '#ffe080', '#ffffff'], 140, { add: true, g: 300 }); FX.add({ k: 'ring', x: d.x, y: d.y, r0: 4, r1: 40, w: 3, col: 'rgba(255,140,60,A)', life: 0.4 }); }
      if (S.jam != null) { const d = S.dev[S.jam];
        for (const h of G.heroes) if (G.ctrl[h.id] === 'ai' && !h.down && dist(h, d) > 30) h.goTo = { x: d.x + (h.id ? 16 : -16), y: d.y + 12, t: 0.4 };
        if (G.heroes.every(h => G.ctrl[h.id] === 'ai' || h.down) && G.heroes.every(h => h.down || dist(h, d) < 44)) { S.aiFix = (S.aiFix || 0) + sim; if (S.aiFix > 0.6) { S.aiFix = 0; fix(); } } }
    },
    // tandas de piedras: al azar, a donde están, en fila con un hueco, o un trozo de cornisa con gemas alrededor
    cascotes(S, sim) {
      S.nextT -= sim; if (S.nextT > 0) return;
      const [x0, x1, y0, y1] = G.room.bounds, hs = G.heroes.filter(h => !h.down); if (!hs.length) return; // (cayeron los dos: no hay a quién buscar)
      S.nextT = S.prog > 0.45 ? rr(1.5, 2.0) : rr(1.9, 2.5);
      const rock = (x, y, T, type) => G.hazards.push({ k: 'srock', x: Math.round(clamp(x, x0 + 8, x1 - 8)), y: Math.round(clamp(y, y0 + 8, y1 - 4)), r: type === 2 ? 30 : 15, max: type, t: 0, T, vx: Math.floor(rnd() * 3), vy: 0 });
      const pat = S.prog < 0.12 ? 'lluvia' : pick(['lluvia', 'acecho', 'fila', 'lluvia', 'acecho', 'roca']);
      if (pat === 'lluvia') for (let i = 0; i < 5; i++) rock(rr(x0, x1), rr(y0, y1), rr(1.05, 1.45), rnd() < 0.26 ? 1 : 0);
      else if (pat === 'acecho') { rock(pick(hs).x, pick(hs).y, 1.25, 0); for (let i = 0; i < 3; i++) rock(rr(x0, x1), rr(y0, y1), rr(1.1, 1.4), rnd() < 0.34 ? 1 : 0); }
      else if (pat === 'fila') { if (rnd() < 0.6) { const y = rr(y0 + 30, y1 - 30), gap = 1 + Math.floor(rnd() * 8); for (let i = 0; i < 10; i++) if (Math.abs(i - gap) > 0) rock(x0 + 20 + i * 62, y + rr(-6, 6), 1.0 + i * 0.09, i === gap + 1 ? 1 : 0); }
        else { const x = rr(x0 + 60, x1 - 60), gap = 1 + Math.floor(rnd() * 3); for (let i = 0; i < 5; i++) if (i !== gap) rock(x + rr(-6, 6), y0 + 20 + i * 54, 1.0 + i * 0.12, 0); } }
      else { const x = rr(x0 + 90, x1 - 90), y = rr(y0 + 50, y1 - 50); rock(x, y, 1.75, 2); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + rr(-0.3, 0.3); rock(x + Math.cos(a) * 20, y + Math.sin(a) * 12, 0.95, 1); } }
    },
    // luces que cruzan flotando: alimentan el farol; las de oro lo llenan, las sombras lo apagan
    luces(S, sim) {
      S.a = Math.max(0, S.a - sim * 0.048); if (S.a > 0.5) S.lit += sim;
      S.nextT -= sim; if (S.nextT > 0) return; S.nextT = rr(0.75, 1.2);
      const [x0, x1, y0, y1] = G.room.bounds, side = rnd() < 0.5 ? -1 : 1, type = S.prog > 0.12 && rnd() < 0.2 ? 2 : rnd() < 0.1 ? 1 : 0;
      G.hazards.push({ k: 'sorb', x: side < 0 ? x0 - 14 : x1 + 14, y: Math.round(rr(y0 + 18, y1 - 10)), vx: Math.round(-side * rr(46, 72)), vy: Math.round(rr(-12, 12)), max: type, t: 0, T: Math.round(rr(0, 6) * 10) / 10, r: 7 });
    },
    // cada piso que pasa suelta una cortina; el aviso deja ver los huecos
    cornisas(S, sim) {
      if (G.hazards.some(z => z.k === 'scur')) return; S.nextT -= sim; if (S.nextT > 0) return;
      const R = G.room, [x0, x1, y0, y1] = R.bounds, hs = G.heroes.filter(h => !h.down); if (!hs.length) return;
      S.nextT = S.prog > 0.55 ? rr(1.0, 1.5) : rr(1.5, 2.2); S.cn++;
      const dir = S.cn <= 2 ? 0 : pick([0, 0, 1, 2, 3]), alongY = dir < 2, hw = alongY ? HWX : HWY, lo = (alongY ? x0 : y0) + hw, hi = (alongY ? x1 : y1) - hw;
      const c0 = h => alongY ? h.x : h.y, spread = alongY ? 150 : 70, sep = 2 * hw + (alongY ? 70 : 34);
      const g1 = clamp(c0(hs[0]) + rr(-spread, spread), lo, hi); let g2 = clamp(c0(hs[1] || hs[0]) + rr(-spread, spread), lo, hi);
      if (Math.abs(g2 - g1) < sep) g2 = clamp(g1 + (g1 < (lo + hi) / 2 ? 1 : -1) * rr(sep, sep * 1.7), lo, hi);
      if (Math.abs(g2 - g1) < sep) g2 = g1 > (lo + hi) / 2 ? lo : hi;
      const start = dir === 0 ? y0 - 8 : dir === 1 ? y1 + 8 : dir === 2 ? x0 - 8 : x1 + 8;
      G.hazards.push({ k: 'scur', x: start, y: alongY ? R.RW / 2 : (y0 + y1) / 2, vx: dir, vy: Math.round(165 + 60 * S.prog), r: Math.round(g1), max: Math.round(g2), t: 0, T: 1.75, boom: 0, hit: 0 });
      const nm = '¡' + (CURN[G.floor.world] || 'FUEGO') + '!', col = (CUR[G.floor.world] || CUR.babilonia)[2];
      if (dir === 0) FX.text(R.RW / 2, y0 + 16, nm, col, true); else if (dir === 1) FX.text(R.RW / 2, y1 - 30, nm, col, true);
      else FX.text(dir === 2 ? x0 + 50 : x1 - 50, (y0 + y1) / 2 - 30, nm, col, true);
    },
    // el pasajero pasea; si una criatura se le acerca, corre a esconderse detrás del héroe más cercano
    pasajero(S, sim) {
      const P = pas(); if (!P) return; P.t += sim; if (P.T > 0) P.T = Math.max(0, P.T - sim);
      const R = G.room, [x0, x1, y0, y1] = R.bounds, hs = G.heroes.filter(h => !h.down);
      if (P.boom) { const near = hs.some(h => dist(h, P) < 30); P.vy = near ? Math.min(100, P.vy + sim * 100 / 1.4) : Math.max(0, P.vy - sim * 30); P.max = 0;
        if (P.vy >= 100) { P.boom = 0; P.r = 45; P.vy = 0; FX.text(P.x, P.y - 74, '¡GRACIAS! YA PUEDO', '#c8ffb0', true); FX.burst(P.x, P.y, 20, 16, ['#c8ffb0', '#ffffff'], 80, { add: true, g: 40 }); FX.add({ k: 'ring', x: P.x, y: P.y, r0: 4, r1: 36, w: 2, col: 'rgba(200,255,176,A)', life: 0.4 }); }
        return; }
      let tx, ty, spd = 26;
      const th = G.foes.filter(e => e.state !== 'die' && e.state !== 'enter' && dist(e, P) < 76).sort((a, b) => dist(a, P) - dist(b, P))[0];
      if (th && hs.length) { const h = hs.reduce((a, b) => (dist(a, P) < dist(b, P) ? a : b)), sd = Math.sign(h.x - th.x) || 1; tx = h.x + sd * 20; ty = h.y; spd = 64; }
      else { if (!S.pw || P.t > S.pwT || Math.hypot(P.x - S.pw.x, P.y - S.pw.y) < 6) { S.pw = { x: rr(R.RW / 2 - 140, R.RW / 2 + 140), y: rr(y0 + 70, y1 - 30) }; S.pwT = P.t + rr(2.5, 4.5); } tx = S.pw.x; ty = S.pw.y; }
      const dx = tx - P.x, dy = ty - P.y, l = Math.hypot(dx, dy);
      if (l > 4) { P.x += dx / l * spd * sim; P.y += dy / l * spd * 0.85 * sim; if (Math.abs(dx) > 2) P.vx = Math.sign(dx); P.max = spd > 30 ? 2 : 1; } else P.max = 0;
      P.x = clamp(P.x, x0 + 10, x1 - 10); P.y = clamp(P.y, y0 + 10, y1 - 4); P.r = Math.min(100, P.r + sim * 0.8);
    },
    // los ladrones entran por los lados, van al montón de sacos y salen corriendo con uno
    ladrones(S, sim) {
      S.thT -= sim; const n = G.foes.filter(e => e.thief && e.state !== 'die').length;
      if (S.thT <= 0 && S.a > 0 && n < (S.prog < 0.3 ? 2 : 3)) { S.thT = rr(3.0, 4.4); const [x0, x1, y0, y1] = G.room.bounds, left = rnd() < 0.5;
        drop({ thief: 1, kind: Game.foesOf()[1], x: left ? x0 + 8 : x1 - 8, y: rr(y0 + 40, y1 - 30) }); }
    },
  };
  /* ---------- lo que hay en la plataforma (piedras, gemas, luces, cortinas) ---------- */
  function hazards(S, sim) {
    const R = G.room, [x0, x1, y0, y1] = R.bounds;
    for (const z of G.hazards) {
      if (z.k === 'srock') { z.t += sim; if (z.t < z.T) continue; land(S, z); }
      else if (z.k === 'sgem') { z.t += sim; if (z.t > z.T) { z.dead = true; continue; }
        const h = G.heroes.find(q => !q.down && Math.hypot(q.x - z.x, (q.y - z.y) * 1.3) < 17); if (h) { z.dead = true; gemGot(S, z, h); } }
      else if (z.k === 'sorb') { z.t += sim; z.x += z.vx * sim; z.y = clamp(z.y + (z.vy + Math.sin(z.t * 2 + z.T) * 16) * sim, y0 + 10, y1 - 4);
        if (z.x < x0 - 40 || z.x > x1 + 40) { z.dead = true; continue; } if (S.done) continue;
        const h = G.heroes.find(q => !q.down && Math.hypot(q.x - z.x, (q.y - z.y) * 1.3) < 18); if (h) { z.dead = true; orbGot(S, z, h); } }
      else if (z.k === 'scur') curtain(S, z, sim);
    }
    G.hazards = G.hazards.filter(z => !z.dead);
  }
  // una piedra cae: golpea a quien esté debajo (héroe o criatura) y rompe las gemas que pisa; una gema queda en el piso
  function land(S, z) {
    if (z.max === 1) { z.k = 'sgem'; z.t = 0; z.T = 6.5; FX.burst(z.x, z.y, 4, 8, ['#ffffff', '#ffe9a8'], 50, { add: true, g: 200 }); return; }
    z.dead = true; const big = z.max === 2; G.shake = Math.max(G.shake, big ? 8 : 3);
    FX.burst(z.x, z.y, 2, big ? 22 : 10, ['#c8b8a0', '#8a7a68', '#e8dcc8'], big ? 130 : 80, { g: 320 }); FX.add({ k: 'ring', x: z.x, y: z.y, r0: 4, r1: z.r + 8, w: 2, col: 'rgba(232,220,200,A)', life: 0.3 });
    for (const h of G.heroes) if (!h.down && Math.hypot(h.x - z.x, (h.y - z.y) * 1.4) < z.r + 6 && Game.hurtHero(h, big ? 0.14 : 0.07, z)) S.b++;
    for (const e of Game.crowd(z.x, z.y, z.r + 6)) Game.damage(e, big ? 60 : 28, Game.mid(), 120, { big });
    for (const g of G.hazards) if (g.k === 'sgem' && !g.dead && Math.hypot(g.x - z.x, (g.y - z.y) * 1.4) < z.r + 4) { g.dead = true; FX.burst(g.x, g.y, 4, 10, ['#ff96ac', '#ffffff', '#ffe9a8'], 80, { add: true, g: 260 }); }
  }
  function gemGot(S, z, h) { if (!h) return; const n = 3 + G.floor.n; G.gold += n; if (S.kind === 'cascotes') S.a += n; FX.text(h.x, h.y - 66, '+' + n + ' ORO', '#ffd767'); FX.play('pick', { x: h.x, y: h.y, k: 0 }); FX.burst(z.x, z.y, 6, 8, ['#ffffff', '#ffe9a8'], 60, { add: true, g: 60 }); }
  function orbGot(S, z, h) {
    const d = S.lamp;
    if (z.max === 2) { S.a = Math.max(0, S.a - 0.3); G.shake = Math.max(G.shake, 3); FX.text(h.x, h.y - 66, '¡SOMBRA!', '#c890ff', true); FX.burst(z.x, z.y, 22, 14, ['#7a30c0', '#2a0f3a', '#c070ff'], 90, { g: 0 }); return; }
    if (z.max === 1) { S.a = 1; Game.addLazo(10); FX.text(h.x, h.y - 66, '¡LUZ DE ORO!', '#ffd24a', true); } else { S.a = Math.min(1, S.a + 0.2); FX.text(h.x, h.y - 66, '+LUZ', '#ffe9a8'); }
    FX.play('sorb', { x: Math.round(z.x), y: Math.round(z.y), tx: d.x, ty: d.y - 38, k: z.max });
  }
  // la cortina: aviso (se ven los huecos) y después barre; quien no esté en un hueco recibe el golpe (salvo si rueda justo)
  function curtain(S, z, sim) {
    z.t += sim; if (z.t < z.T) return; z.boom = 1;
    const [x0, x1, y0, y1] = G.room.bounds, dir = z.vx, alongY = dir < 2, sg = dir === 0 || dir === 2 ? 1 : -1, hw = alongY ? HWX : HWY, p0 = z.x;
    z.x += sg * z.vy * sim; const p1 = z.x, crossed = c => (c - p0) * sg >= -2 && (c - p1) * sg <= 0;
    for (const h of G.heroes) { if (h.down || (z.hit >> h.id) & 1) continue; const c = alongY ? h.y : h.x, o = alongY ? h.x : h.y; if (!crossed(c)) continue;
      z.hit |= 1 << h.id; if (inGap(z, o, hw)) continue;
      if (h.inv > 0 || h.z > 10) { FX.text(h.x, h.y - 70, '¡JUSTO!', '#9fe8ff'); Game.addLazo(4); continue; }
      if (Game.hurtHero(h, 0.1, alongY ? { x: h.x - h.face, y: p1 - sg * 20 } : { x: p1 - sg * 20, y: h.y })) S.b++; }
    z.fh = z.fh || new Set();
    for (const e of G.foes) { if (e.boss || e.state === 'die' || z.fh.has(e)) continue; const c = alongY ? e.y : e.x; if (!crossed(c)) continue; z.fh.add(e); if (!inGap(z, alongY ? e.x : e.y, hw)) Game.damage(e, 22, Game.mid(), 60, {}); }
    if (alongY ? (sg > 0 ? z.x > y1 + 12 : z.x < y0 - 12) : (sg > 0 ? z.x > x1 + 12 : z.x < x0 - 12)) z.dead = true;
  }
  /* ---------- criaturas ---------- */
  function drop(opt) {
    opt = opt || {}; const R = G.room, [A, B] = Game.foesOf(), kind = opt.kind || (rnd() < 0.55 ? A : B), F = Game.FOE[kind];
    const x = opt.x != null ? opt.x : rr(R.bounds[0] + 30, R.bounds[1] - 30), y = opt.y != null ? opt.y : rr(R.bounds[2] + 40, R.bounds[3] - 30);
    FX.add({ k: 'tele', x: () => x, y: () => y, r: 18, life: 0.55 });
    Game.later(0.55, () => { if (!G.sub || G.sub.done) return; const hp = F.hp * (1 + (Game.hpMul() - 1) * 0.6) * (opt.thief ? 0.5 : 1); // (aguantan menos que en las salas: es el respiro entre pisos)
      G.foes.push(Object.assign({ kind, x, y, vx: 0, vy: 0, face: x < R.RW / 2 ? 1 : -1, anim: 'walk', at: 0, hp, max: hp, state: 'enter', t: 0.3, hurt: 0, last: [-9, -9], alpha: 0.6, r: F.r, tele: null, mark: 0, slow: 0 },
        opt.thief ? { thief: 1, noAtk: true, lhp: hp } : null, opt.hunt ? { hunt: 1 } : null));
      G.shake = Math.max(G.shake, 3); FX.burst(x, y, 0, 14, ['#e8d8b0', '#c8a878'], 80, { g: 300 }); FX.add({ k: 'ring', x, y, r0: 4, r1: 30, w: 2, col: 'rgba(232,216,176,A)', life: 0.3 }); });
  }
  // el ladrón: al montón → con un saco hacia el borde más lejos de ustedes (más lento con el saco) → se tira
  function thiefStep(e, sim) {
    const S = G.sub, [x0, x1, y0, y1] = G.room.bounds, F = Game.FOE[e.kind];
    if (e.state === 'enter' || e.state === 'die' || e.state === 'rec') return;
    if (e.state !== 'steal' && e.state !== 'carry' && e.state !== 'flee') { e.state = S.a > 0 && !S.done ? 'steal' : 'flee'; e.exit = null; }
    const spd = F.spd * (e.root > 0 ? 0 : 1) * (e.slow > 0 ? 0.5 : 1) * (e.spdMul || 1); let tx, ty, k = 1;
    if (e.state === 'steal') { const p = pileAt(); tx = p.x; ty = p.y; k = 1.1;
      if (S.a <= 0) e.state = 'flee';
      else if (Math.hypot(e.x - p.x, (e.y - p.y) * 1.3) < 16) { S.a--; e.state = 'carry'; e.carry = 1; e.exit = exitFor(e); FX.text(e.x, e.y - 64, '¡UN SACO!', '#ffb070'); FX.burst(p.x, p.y, 6, 8, ['#ffd767', '#fff2b0'], 60, { add: true, g: 260 }); } }
    if (e.state === 'carry' || e.state === 'flee') { if (!e.exit) e.exit = exitFor(e); tx = e.exit.x; ty = e.exit.y; k = e.state === 'carry' ? 0.8 : 1.25; }
    let ax = tx - e.x, ay = ty - e.y; const l = Math.hypot(ax, ay) || 1; ax /= l; ay /= l;
    for (const h of G.heroes) if (!h.down) { const dx = e.x - h.x, dy = e.y - h.y, d = Math.hypot(dx, dy) || 1; if (d < 50) { ax += dx / d * 0.8 * (50 - d) / 50; ay += dy / d * 0.8 * (50 - d) / 50; } }
    const m = Math.hypot(ax, ay) || 1; e.x += ax / m * spd * k * sim; e.y += ay / m * spd * k * 0.85 * sim; e.anim = 'walk'; if (Math.abs(ax) > 0.1) e.face = Math.sign(ax);
    if ((e.state === 'carry' || e.state === 'flee') && (e.x < x0 - 1 || e.x > x1 + 1)) escape(S, e);
    void y0; void y1;
  }
  function exitFor(e) {
    const [x0, x1, y0, y1] = G.room.bounds, hs = G.heroes.filter(h => !h.down), near = hs.length ? hs.reduce((a, b) => (dist(a, e) < dist(b, e) ? a : b)) : null;
    const side = near ? (near.x > e.x ? -1 : 1) : (e.x < G.room.RW / 2 ? -1 : 1);
    return { x: side < 0 ? x0 - 12 : x1 + 12, y: clamp(e.y + rr(-50, 50), y0 + 20, y1 - 20) };
  }
  function escape(S, e) {
    if (e.carry) { S.b++; e.carry = 0; FX.text(e.x, e.y - 64, '¡SE LLEVÓ UN SACO!', '#ff8a7a', true); }
    e.gone = true; FX.burst(e.x, e.y, 10, 12, ['#e8d8b0', '#c8a878'], 90, { g: 300 }); FX.add({ k: 'ring', x: e.x, y: e.y, r0: 3, r1: 24, w: 2, col: 'rgba(232,216,176,A)', life: 0.3 });
  }
  function dropSack(S, e) {
    e.carry = 0; S.a++; const p = pileAt(); FX.play('sorb', { x: Math.round(e.x), y: Math.round(e.y - 6), tx: p.x, ty: p.y - 10, k: 3 }); FX.text(e.x, e.y - 66, '¡RECUPERADO!', '#ffe9a8', true); Game.addLazo(4);
    if (e.state !== 'die') { e.state = 'rec'; e.t = 0; e.exit = null; }
  }
  const prevFoe = Game.onFoeStep;
  Game.onFoeStep = (e, sim) => { if (prevFoe) prevFoe(e, sim); if (e.thief && G.sub) thiefStep(e, sim); };
  // el pasajero: las que lo buscan van por él; un golpe suyo le duele
  const prevTgt = Game.foeTarget;
  Game.foeTarget = (e, tgt) => { tgt = prevTgt ? prevTgt(e, tgt) || tgt : tgt; const S = G.sub; if (!S || S.kind !== 'pasajero' || S.done || !e.hunt) return tgt; const P = pas(); return P && !P.boom ? P : tgt; };
  const prevStrike = Game.foeStrike;
  Game.foeStrike = (e, hx, hy, rad) => {
    if (prevStrike && prevStrike(e, hx, hy, rad)) return true; const S = G.sub, P = S && S.kind === 'pasajero' && !S.done ? pas() : null;
    if (!P || P.boom || Math.hypot(P.x - hx, (P.y - hy) * 1.6) > rad + 4) return false;
    P.r = Math.max(0, P.r - 11); P.T = 0.4; P.x += (Math.sign(P.x - e.x) || 1) * 8; G.shake = Math.max(G.shake, 3);
    FX.burst(P.x, P.y, 26, 8, ['#ffb0a0', '#ffffff'], 70, { g: 200 });
    if (P.r <= 0) { P.boom = 1; P.vy = 0; FX.text(P.x, P.y - 74, '¡SE DESMAYÓ! QUÉDENSE A SU LADO', '#ff9a8a', true); }
    else FX.text(P.x, P.y - 70, pick(['¡AY!', '¡AUXILIO!', '¡AYÚDENME!']), '#ffb0a0');
    return true;
  };
  function fix() {
    const S = G.sub; if (!S || S.jam == null) return false; const d = S.dev[S.jam];
    if (!G.heroes.every(h => h.down || dist(h, d) < 50)) { FX.text(d.x, d.y - 44, 'LOS DOS JUNTOS', '#ffe9a8'); return true; }
    S.jam = null; S.fixed++; Game.addLazo(18); G.shake = 6; G.slow = 0.25; FX.text(d.x, d.y - 50, '¡DESTRABADO!', '#9fe8ff', true);
    FX.burst(d.x, d.y, 20, 26, ['#9fe8ff', '#ffffff', '#ffe9a8'], 130, { add: true, g: 60 }); FX.add({ k: 'ring', x: d.x, y: d.y, r0: 4, r1: 56, w: 3, col: 'rgba(160,230,255,A)', life: 0.45 });
    for (const e of Game.crowd(d.x, d.y, 70)) Game.damage(e, 14, Game.mid(), 260, { big: true });
    return true;
  }
  // PAREJA junto al torno trabado lo destraba (si no, Pareja hace lo de siempre)
  const prevPar = Game.parejaHook;
  Game.parejaHook = h => { const S = G.sub; if (S && S.jam != null && dist(h, S.dev[S.jam]) < 64) return fix(); return prevPar ? prevPar(h) : false; };
  // la máquina (compañero o los dos): qué hace en cada clase
  const prevNav = Game.aiNav;
  Game.aiNav = (h, o, sim) => { const S = G.sub, w = S && !S.done ? nav(S, h) : null; return w || (prevNav ? prevNav(h, o, sim) : null); };
  function nav(S, h) {
    const toward = (x, y) => { const dx = x - h.x, dy = y - h.y, l = Math.hypot(dx, dy); return l > 5 ? [dx / l, dy / l] : [0, 0]; };
    const away = (x, y) => { const dx = h.x - x, dy = (h.y - y) * 1.4, l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
    const busyNear = r => G.foes.some(e => e.state !== 'die' && e.state !== 'enter' && !e.thief && dist(e, h) < r);
    if (S.kind === 'cascotes') {
      for (const z of G.hazards) if (z.k === 'srock' && z.max !== 1 && z.t > z.T * 0.15 && Math.hypot(h.x - z.x, (h.y - z.y) * 1.4) < z.r + 22) return away(z.x, z.y);
      const gm = G.hazards.filter(z => z.k === 'sgem').sort((a, b) => dist(a, h) - dist(b, h))[0];
      if (gm && dist(gm, h) < 220 && !busyNear(44)) return toward(gm.x, gm.y);
    } else if (S.kind === 'luces') {
      for (const z of G.hazards) if (z.k === 'sorb' && z.max === 2 && Math.hypot(h.x - z.x, (h.y - z.y) * 1.3) < 36) return away(z.x, z.y);
      const [x0, x1] = G.room.bounds, ob = G.hazards.filter(z => z.k === 'sorb' && z.max !== 2 && z.x > x0 && z.x < x1).sort((a, b) => dist(a, h) - dist(b, h))[0];
      if (ob && (S.a < 0.85 || ob.max === 1) && dist(ob, h) < 280 && !busyNear(36)) return toward(ob.x + ob.vx * 0.3, ob.y);
    } else if (S.kind === 'cornisas') {
      const c = G.hazards.find(z => z.k === 'scur'); if (c) { const alongY = c.vx < 2, sg = c.vx === 0 || c.vx === 2 ? 1 : -1, me = alongY ? h.y : h.x, o = alongY ? h.x : h.y, hw = alongY ? HWX : HWY;
        if ((c.x - me) * sg < 8) { // todavía no pasa por aquí
          const gs = [c.r, c.max].filter(v => v > 0), g = gs.sort((a, b) => Math.abs(a - o) - Math.abs(b - o))[0];
          if (Math.abs(g - o) < hw - 9) return [0, 0];
          return alongY ? toward(g, h.y) : toward(h.x, g); } }
    } else if (S.kind === 'pasajero') { const P = pas(); if (P && (P.boom || dist(P, h) > 80) && !(dist(P, h) < 120 && busyNear(34))) return toward(P.x + (h.id ? 16 : -16), P.y + 6); }
    else if (S.kind === 'ladrones') { const t = G.foes.filter(e => e.thief && e.carry && e.state !== 'die').sort((a, b) => dist(a, h) - dist(b, h))[0]; if (t && dist(t, h) > 30) return toward(t.x, t.y); }
    return null;
  }
  // una luz (o un saco recuperado) que vuela en arco: de donde se atrapó al farol (o al montón)
  FX.recipe('sorb', o => {
    const k = o.k | 0, c = k === 1 ? '#ffd24a' : k === 3 ? '#ffd767' : '#ffe9a8', cc = Col.hex(c), x0 = o.x, y0 = o.y - 22, trail = [], A = {};
    FX.cadd({ k: 'ring', x: o.x, y: o.y, r0: 2, r1: k === 1 ? 30 : 18, w: 2, col: Col.str(cc, 'A'), life: 0.3 });
    FX.cburst(x0, y0, 0, k === 1 ? 14 : 6, [c, '#ffffff'], 60, { add: true, g: 0, floor: false });
    FX.cadd({ k: 'arc', life: 0.6, draw: (g, p) => { const u = ease.io(Math.min(1, p)), x = lerp(x0, o.tx, u), y = lerp(y0, o.ty, u) - Math.sin(u * PI) * 44;
      trail.push([x, y]); if (trail.length > 10) trail.shift();
      trail.forEach(([tx, ty], i) => { g.globalAlpha = (i + 1) / trail.length * 0.8; g.fillStyle = c; g.fillRect(Math.round(tx) - 1, Math.round(ty) - 1, 2, 2); });
      g.globalAlpha = 0.5; g.fillStyle = c; g.fillRect(Math.round(x) - 3, Math.round(y) - 3, 7, 7); g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); FX.clight(x, y, 50, cc, 0.8, 0.05);
      if (p >= 0.95 && !A.done) { A.done = true; FX.cburst(o.tx, o.ty, 0, 12, [c, '#ffffff'], 70, { add: true, g: 0, floor: false }); FX.clight(o.tx, o.ty, k === 3 ? 70 : 130, cc, 0.9, 0.35);
        FX.cadd({ k: 'ring', x: o.tx, y: o.ty, r0: 3, r1: 26, w: 2, col: Col.str(cc, 'A'), life: 0.35 }); } } });
  });
  /* ---------- lo que solo se ve (cada aparato por su cuenta) ---------- */
  function cosmetic(real, sim) {
    const S = G.sub, R = G.room; if (!S || !sim) return; const v = speedOf(S), [x0, x1, y0, y1] = R.bounds, T = G.time;
    // polvo que cae (se siente que la plataforma sube) y chispas del torno trabado
    if (v > 5 && Math.random() < 0.6) FX.cpart({ x: rr(x0, x1), y: rr(y0, y1), z: rr(120, 200), vx: rr(-4, 4), vy: 0, vz: -v * rr(3, 4.5), g: 0, life: 0.7, col: pick(['rgba(255,240,210,0.55)', 'rgba(200,190,170,0.5)']), add: true, vstreak: 4, floor: false, drag: 1 });
    if (S.jam != null && Math.random() < 0.3) { const d = S.dev[S.jam]; FX.cpart({ x: d.x + rr(-8, 8), y: d.y, z: rr(14, 22), vx: rr(-40, 40), vy: rr(-10, 10), vz: rr(40, 120), g: 400, life: 0.4, col: pick(['#ffb040', '#fff0a0']), add: true, floor: false }); }
    if (S.kind === 'luces') { const d = S.lamp; if (S.a > 0.25 && Math.random() < 0.3 * S.a) FX.cpart({ x: d.x + rr(-4, 4), y: d.y, z: 46, vx: rr(-8, 8), vy: 0, vz: rr(20, 50), g: -20, life: 0.8, col: pick(['#ffb040', '#ffe9a8']), add: true, floor: false });
      for (const z of G.hazards) if (z.k === 'sorb' && z.max !== 2 && Math.random() < 0.25) FX.cpart({ sh: 'star', x: z.x + rr(-3, 3), y: z.y, z: 22 + rr(-3, 3), vx: -z.vx * 0.2, vy: 0, vz: rr(-6, 6), g: 0, life: 0.4, col: z.max === 1 ? '#ffd24a' : '#fff6d0', add: true, floor: false, ph: rnd() * 9 }); }
    if (S.kind === 'cornisas') for (const z of G.hazards) if (z.k === 'scur' && z.boom) { const cols = CUR[G.floor.world] || CUR.babilonia, alongY = z.vx < 2;
      for (let i = 0; i < 4; i++) { const o = alongY ? rr(x0, x1) : rr(y0, y1); if (inGap(z, o, alongY ? HWX : HWY)) continue;
        FX.cpart({ x: alongY ? o : z.x, y: alongY ? z.x : o, z: rr(4, 26), vx: (z.vx === 2 ? 1 : z.vx === 3 ? -1 : 0) * rr(20, 80), vy: (z.vx === 0 ? 1 : z.vx === 1 ? -1 : 0) * rr(20, 80), vz: rr(20, 80), g: 60, life: rr(0.3, 0.6), col: pick([cols[1], cols[2]]), add: true, floor: false }); } }
    if (S.kind === 'cascotes') for (const z of G.hazards) if (z.k === 'sgem' && Math.random() < 0.08) FX.cpart({ sh: 'star', x: z.x + rr(-4, 4), y: z.y, z: rr(4, 12), vx: 0, vy: 0, vz: 10, g: 0, life: 0.4, col: '#ffffff', add: true, floor: false, ph: rnd() * 9 });
    if (S.kind === 'ladrones') for (const e of G.foes) if (e.state === 'carry' && Math.random() < 0.05) FX.cpart({ x: e.x, y: e.y, z: 20, vx: rr(-20, 20), vy: rr(-6, 6), vz: rr(30, 60), g: 300, life: 0.6, col: '#ffd767', add: true });
    void real; void T;
  }
  /* ---------- dibujo ---------- */
  // la pared del fondo se vuelve la fachada que pasa
  function drawBack(ctx, V, sx, sy) {
    const S = G.sub, H = 240, top = Math.min(V.cy - 20, -20), bot = Room.WALL - 10;
    ctx.save(); ctx.beginPath(); ctx.rect(sx(0), sy(top), Math.round(672 * V.s), sy(bot) - sy(top)); ctx.clip();
    const off = ((S.y % H) + H) % H;
    for (let y = bot - H + off - H * 2; y < bot + H; y += H) if (y + H > top) ctx.drawImage(facade, sx(0), sy(y), Math.round(672 * V.s), Math.round(H * V.s));
    // borde de la plataforma
    ctx.restore();
    ctx.fillStyle = '#1a1010'; ctx.fillRect(sx(0), sy(bot - 4), Math.round(672 * V.s), Math.round(6 * V.s));
    ctx.fillStyle = Pal.c('bronze', 3); ctx.fillRect(sx(0), sy(bot - 4), Math.round(672 * V.s), Math.round(2 * V.s));
    ctx.fillStyle = Pal.c('gold', 4); for (let x = 8; x < 672; x += 24) ctx.fillRect(sx(x), sy(bot - 5), Math.round(3 * V.s), Math.round(3 * V.s));
  }
  // cada torno con su cadena hacia arriba, ordenado por profundidad con los demás
  function drawDevice(img, i) {
    const S = G.sub, d = S.dev[i], jam = S.jam === i, V = Render.V, ctx = Render.ctx;
    const shake = jam ? Math.round(Math.sin(G.time * 50)) : 0;
    // cadena
    const s = V.s, x = Math.round((d.x + shake - V.cx) * s), yb = Math.round((d.y - 16 - V.cy) * s), yt = Math.round((Math.min(V.cy, -40) - V.cy) * s - 10);
    const L = 6 * s, off = ((S.chain % 6) + 6) % 6 * s;
    for (let y = yb + off - L * 2, k = 0; y > yt; y -= L, k++) { if (y > yb) continue; const a = k % 2;
      ctx.fillStyle = '#2a2230'; ctx.fillRect(x - (a ? 1 : 2) * s, y - L, (a ? 2 : 4) * s, L + s);
      ctx.fillStyle = a ? '#8a8aa0' : '#b8b8cc'; ctx.fillRect(x - (a ? 0 : 1) * s, y - L + s, (a ? 1 : 2) * s, L - s); }
    img(winch, d.x + shake, d.y, 17, 27);
    const fr = Math.floor(S.chain / 3) % 4; img(cog[jam ? 0 : ((fr % 4) + 4) % 4], d.x - 17 + shake, d.y - 13, 8, 8);
  }
  // el farol (la llama va en la capa de luz, según cuánta tiene)
  function drawLantern(img) { const d = G.sub.lamp; img(lantern, d.x, d.y, 18, 64); }
  const ell = (g, x, y, rx, ry) => { g.beginPath(); g.ellipse(Math.round(x), Math.round(y), Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, TAU); };
  // en el piso: sombras de lo que cae, los huecos de la cortina, las sombras del pasajero y del montón
  function drawGround(g) {
    const S = G.sub; if (!S || !G.hazards) return; const T = G.time, [x0, x1, y0, y1] = G.room.bounds;
    for (const z of G.hazards) {
      if (z.k === 'srock') { const p = clamp(z.t / z.T, 0, 1), r = z.r * (0.35 + 0.65 * p);
        g.globalAlpha = 0.22 + 0.5 * p; g.fillStyle = '#140a10'; ell(g, z.x, z.y, r, r * 0.42); g.fill();
        const rc = z.max === 1 ? '#ffd24a' : '#ff4a2a', ra = (0.45 + 0.5 * p) * (0.75 + 0.25 * Math.sin(T * 22)); g.lineWidth = 1;
        g.globalAlpha = ra * 0.6; g.strokeStyle = '#140a10'; ell(g, z.x, z.y + 1, z.r, z.r * 0.42); g.stroke(); g.globalAlpha = ra; g.strokeStyle = rc; ell(g, z.x, z.y, z.r, z.r * 0.42); g.stroke();
        if (z.max === 1) { g.globalAlpha = ra * 0.5; g.fillStyle = '#ffe9a8'; for (let k = 0; k < 4; k++) { const a = T * 3 + k * PI / 2; g.fillRect(Math.round(z.x + Math.cos(a) * z.r), Math.round(z.y + Math.sin(a) * z.r * 0.42), 2, 1); } } }
      else if (z.k === 'sgem') { g.globalAlpha = 0.3; g.fillStyle = '#140a10'; ell(g, z.x, z.y, 5, 2); g.fill(); g.globalAlpha = 0.25 + 0.15 * Math.sin(T * 6 + z.x); g.fillStyle = '#ffe9a8'; ell(g, z.x, z.y, 8, 3.2); g.fill(); }
      else if (z.k === 'sorb') { g.globalAlpha = z.max === 2 ? 0.35 : 0.22; g.fillStyle = '#140a10'; ell(g, z.x, z.y, 5, 2); g.fill(); }
      else if (z.k === 'spas') { g.globalAlpha = 0.35; g.fillStyle = '#140a10'; ell(g, z.x, z.y, z.boom ? 16 : 10, 3.5); g.fill(); }
      else if (z.k === 'scur') curtainGround(g, z, T);
    }
    if (S.kind === 'ladrones') { const p = pileAt(); g.globalAlpha = 0.35; g.fillStyle = '#140a10'; ell(g, p.x, p.y + 1, 20, 5); g.fill(); }
    g.globalAlpha = 1; void x0; void x1;
  }
  // lo que tiene altura (ordenado por profundidad con los demás)
  function depthItems() {
    const S = G.sub, out = []; if (!S || !G.hazards) return out; const T = G.time, api = Render.api || null;
    for (const z of G.hazards) {
      if (z.k === 'srock') { const p = clamp(z.t / z.T, 0, 1), hgt = Math.round(300 * (1 - p * p));
        out.push({ y: z.y + 0.5, draw: img => { if (z.max === 2) img(boulder, z.x, z.y - hgt, 18, 28); else if (z.max === 1) img(gems[(z.vx | 0) % 3], z.x, z.y - hgt, 6, 13); else img(rocks[(z.vx | 0) % 3], z.x, z.y - hgt, 9, 14); } }); }
      else if (z.k === 'sgem') { const b = Math.round(Math.sin(T * 5 + z.x) * 1.5), a = z.T - z.t < 1.6 ? (Math.floor(T * 10) % 2 ? 0.35 : 1) : 1;
        out.push({ y: z.y, draw: img => img(gems[(z.vx | 0) % 3], z.x, z.y - 4 + b, 6, 13, a) }); }
      else if (z.k === 'sorb' && z.max === 2) out.push({ y: z.y, draw: img => img(dorb, z.x, z.y - 22 + Math.sin(z.t * 3 + z.T) * 3, 7, 7) });
      else if (z.k === 'spas') out.push({ y: z.y, draw: (img, api2) => drawPas(img, api2 || api, z) });
      else if (z.k === 'scur') curtainItems(z, out);
    }
    if (S.kind === 'ladrones') { const p = pileAt(), n = clamp(Math.round(S.a), 0, 6), SPOT = [[-10, 0], [0, 1], [10, 0], [-5, -8], [5, -8], [0, -16]];
      out.push({ y: p.y, draw: img => { for (let i = 0; i < n; i++) img(sack, p.x + SPOT[i][0], p.y + SPOT[i][1], 8, 16); } });
      for (const e of G.foes) if (e.state === 'carry') { const F = Game.FOE[e.kind] || Game.FOE.golem; out.push({ y: e.y + 0.5, draw: img => img(sack, e.x - e.face * 2, e.y - F.markY + 16 + Math.round(Math.sin(e.at * 14)), 8, 16) }); } }
    return out;
  }
  const flipC = new Map(), fl = c => { let f = flipC.get(c); if (!f) { f = Pix.flip(c); flipC.set(c, f); } return f; };
  function drawPas(img, api, z) {
    const L = pasLook(), fr = Util.person(L.look, Math.floor(G.time / (z.max === 2 ? 0.16 : z.max ? 0.3 : 0.6)) % 2), V = Render.V, ctx = Render.ctx, s = V.s;
    if (z.boom) { // en el piso, con el anillo de levantarlo
      ctx.save(); ctx.translate(Math.round((z.x - V.cx) * s), Math.round((z.y - 4 - V.cy) * s)); ctx.rotate(-PI / 2); ctx.drawImage(fr, -22 * s, -40 * s, fr.width * s, fr.height * s); ctx.restore();
      const cx = Math.round((z.x - V.cx) * s), cy = Math.round((z.y - 26 - V.cy) * s); ctx.lineWidth = Math.max(2, s); ctx.strokeStyle = 'rgba(20,12,20,0.7)'; ctx.beginPath(); ctx.arc(cx, cy, 9 * s, 0, TAU); ctx.stroke();
      ctx.strokeStyle = '#c8ffb0'; ctx.beginPath(); ctx.arc(cx, cy, 9 * s, -PI / 2, -PI / 2 + TAU * (z.vy || 0) / 100); ctx.stroke(); return; }
    const c = z.vx >= 0 ? fr : fl(fr), bob = z.max ? Math.round(Math.abs(Math.sin(G.time * 10)) * -1.5) : 0;
    img(c, z.x, z.y + bob, 24, 64); if (z.T > 0 && api && api.tinted) api.tinted(c, '#ffffff', Math.min(1, z.T / 0.4) * 0.8, z.x, z.y + bob, 24, 64);
    // su vida, chiquita, encima de la cabeza
    const w = 22, x = Math.round(z.x - w / 2), y = Math.round(z.y - 72);
    ctx.fillStyle = 'rgba(20,10,16,0.8)'; ctx.fillRect(Math.round((x - 1 - V.cx) * s), Math.round((y - 1 - V.cy) * s), (w + 2) * s, 4 * s);
    ctx.fillStyle = z.r > 40 ? '#7ae06a' : '#ffb040'; ctx.fillRect(Math.round((x - V.cx) * s), Math.round((y - V.cy) * s), Math.round(w * clamp(z.r / 100, 0, 1)) * s, 2 * s);
  }
  // capa de efectos (aditiva): la llama del farol, las luces, la cortina, el brillo de las gemas
  function drawLow(g) {
    const S = G.sub; if (!S || !G.hazards) return; const T = G.time, [x0, x1, y0, y1] = G.room.bounds;
    if (S.kind === 'luces') { const d = S.lamp, f = clamp(S.a, 0, 1), fx = d.x, fy = d.y - 30;
      g.globalAlpha = 0.12 + 0.5 * f; g.fillStyle = '#ffb050'; g.fillRect(d.x - 7, d.y - 48, 14, 20);
      const h = Math.round(3 + f * 13), w = 2 + f * 4;
      for (let yy = 0; yy < h; yy++) { const ww = Math.max(1, Math.round(w * (1 - yy / h) * (0.8 + 0.2 * Math.sin(T * 20 + yy)))); g.globalAlpha = 0.95; g.fillStyle = yy < h * 0.35 ? '#fff4c0' : yy < h * 0.7 ? '#ffb040' : '#ff6a20';
        g.fillRect(Math.round(fx - ww / 2 + Math.sin(T * 9 + yy * 0.5) * (yy / h)), fy - yy, ww, 1); }
      if (f < 0.25) { g.globalAlpha = (0.25 - f) * 3 * (0.5 + 0.5 * Math.sin(T * 10)); g.fillStyle = '#ff6a40'; g.fillRect(d.x - 9, d.y - 50, 18, 1); g.fillRect(d.x - 9, d.y - 27, 18, 1); } }
    for (const z of G.hazards) {
      if (z.k === 'sorb' && z.max !== 2) { const c = z.max === 1 ? ['#ffd24a', '#fff2b0'] : ['#ffe9a8', '#ffffff'], x = Math.round(z.x), y = Math.round(z.y - 22 + Math.sin(z.t * 3 + z.T) * 3);
        for (let i = 1; i <= 5; i++) { g.globalAlpha = 0.32 * (1 - i / 6); g.fillStyle = c[0]; g.fillRect(Math.round(x - z.vx * 0.06 * i), y + Math.round(Math.sin(z.t * 3 + z.T - i * 0.18) * 2), 2, 2); }
        const big = z.max === 1 ? 2 : 0, circ = (r, a, col) => { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.arc(x + 0.5, y + 0.5, r, 0, TAU); g.fill(); };
        circ(11 + big, 0.12, c[0]); circ(7.5 + big, 0.24, c[0]); circ(4.5, 0.55, c[0]); circ(2.8, 0.9, c[1]); g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.fillRect(x - 1, y - 1, 2, 2);
        const sp = 4 + big + Math.round(Math.sin(T * 8 + z.T) * 2); g.globalAlpha = 0.6; g.fillStyle = c[0]; g.fillRect(x - sp, y, sp * 2 + 1, 1); g.fillRect(x, y - sp, 1, sp * 2 + 1); }
      else if (z.k === 'sorb') { const x = Math.round(z.x), y = Math.round(z.y - 22 + Math.sin(z.t * 3 + z.T) * 3); g.globalAlpha = 0.3 + 0.15 * Math.sin(T * 6 + z.T); g.fillStyle = '#7a30c0'; g.fillRect(x - 7, y - 7, 15, 15); }
      else if (z.k === 'sgem') { const ph = (T * 1.3 + z.x * 0.01) % 1; if (ph < 0.18) { const k = Math.round(Math.sin(ph / 0.18 * PI) * 5), x = Math.round(z.x) + 1, y = Math.round(z.y - 9); g.globalAlpha = 0.9; g.fillStyle = '#ffffff'; g.fillRect(x - k, y, k * 2 + 1, 1); g.fillRect(x, y - k, 1, k * 2 + 1); } }
      else if (z.k === 'srock' && z.max === 1) { const p = clamp(z.t / z.T, 0, 1), hgt = Math.round(300 * (1 - p * p)); g.globalAlpha = 0.35; g.fillStyle = '#ffe9a8'; g.fillRect(Math.round(z.x) - 4, Math.round(z.y - hgt - 11), 9, 9); }
      else if (z.k === 'scur') curtainFx(g, z, T, x0, x1, y0, y1);
    }
    g.globalAlpha = 1;
  }
  /* la cortina de cada mundo: alto en cada punto (fuego: lenguas; arena: remolinos; agua: ola; viento: ráfagas; hielo: picos; luz: rayos) */
  function curH(w, o, T) {
    if (w === 'norte') { const m = ((o % 14) + 14) % 14, k = Math.floor(o / 14); return 12 + (1 - Math.abs(m - 7) / 7) * (14 + ((k * 5) % 4) * 3) + Math.sin(T * 6 + k) * 1.2; } // picos de hielo
    if (w === 'angkor') return 22 + 4 * Math.sin(o * 0.09 + T * 7) + 2 * Math.sin(o * 0.31 - T * 5);
    if (w === 'andes') return 22 + 7 * Math.sin(o * 0.05 - T * 16) + 3 * Math.sin(o * 0.3 + T * 9);
    if (w === 'egipto') return 22 + 6 * Math.sin(o * 0.21 + T * 11) + 4 * Math.sin(o * 0.5 - T * 7);
    if (w === 'persia' || w === 'cima') return 32 + 5 * Math.sin(o * 0.6 + T * 20);
    return 24 + 7 * Math.sin(o * 0.13 + T * 14) + 5 * Math.sin(o * 0.41 - T * 9);
  }
  const skipCol = (w, o, T) => (w === 'andes' && Math.floor((o + T * 260) / 5) % 4 === 0) || (w === 'egipto' && Math.floor(o * 3.7 + T * 30) % 5 === 0);
  // en el piso: lo que va a barrer (franjas que avanzan), los huecos con borde claro y oscuro, y el rastro que deja
  function curtainGround(g, z, T) {
    const [x0, x1, y0, y1] = G.room.bounds, cols = CUR[G.floor.world] || CUR.babilonia, alongY = z.vx < 2, hw = alongY ? HWX : HWY, sg = z.vx === 0 || z.vx === 2 ? 1 : -1;
    const warn = clamp(z.t / 0.35, 0, 1), pulse = 0.7 + 0.3 * Math.sin(T * 16), ahead = c => (c - z.x) * sg > 0;
    // zona de peligro: del color de la cortina, con franjas que avanzan hacia donde va
    const ph = ((T * 70 * sg) % 14 + 14) % 14;
    if (alongY) { for (let y = y0; y < y1; y += 2) { if (!ahead(y)) continue; const st = ((y - ph) % 14 + 14) % 14 < 3;
        g.globalAlpha = (st ? 0.42 : 0.15) * warn * (st ? pulse : 1); g.fillStyle = cols[0]; let xs = x0;
        for (const [a, b] of spans(z, x0, x1, hw)) { g.fillRect(a, y, b - a, 2); xs = b; } void xs; } }
    else { for (let x = x0; x < x1; x += 2) { if (!ahead(x)) continue; const st = ((x - ph) % 14 + 14) % 14 < 3;
        g.globalAlpha = (st ? 0.42 : 0.15) * warn * (st ? pulse : 1); g.fillStyle = cols[0];
        for (const [a, b] of spans(z, y0, y1, hw)) g.fillRect(x, a, 2, b - a); } }
    // los huecos: borde oscuro + claro (se ve en cualquier piso) y adentro una luz suave
    for (const c of [z.r, z.max]) { if (!(c > 0)) continue;
      g.globalAlpha = 0.1 * warn; g.fillStyle = '#e8fff0'; if (alongY) g.fillRect(c - hw, y0, hw * 2, y1 - y0); else g.fillRect(x0, c - hw, x1 - x0, hw * 2);
      const dash = Math.floor(T * 24) % 6;
      for (const e of [c - hw, c + hw - 2]) {
        g.globalAlpha = 0.55 * warn; g.fillStyle = '#140a10'; if (alongY) g.fillRect(e, y0, 2, y1 - y0); else g.fillRect(x0, e, x1 - x0, 2);
        g.globalAlpha = 0.95 * warn * pulse; g.fillStyle = '#ffffff';
        if (alongY) { for (let y = y0 + dash; y < y1; y += 6) g.fillRect(e + (e < c ? 1 : 0), y, 1, 3); } else { for (let x = x0 + dash; x < x1; x += 6) g.fillRect(x, e + (e < c ? 1 : 0), 3, 1); } } }
    // el rastro que deja al pasar (se apaga en un momento)
    if (z.boom) for (let k = 1; k < 14; k++) { const p = z.x - sg * k * 2; g.globalAlpha = 0.32 * (1 - k / 14); g.fillStyle = cols[k < 4 ? 1 : 0];
      if (alongY) { if (p < y0 || p > y1) continue; for (const [a, b] of spans(z, x0, x1, hw)) g.fillRect(a, Math.round(p), b - a, 2); }
      else { if (p < x0 || p > x1) continue; for (const [a, b] of spans(z, y0, y1, hw)) g.fillRect(Math.round(p), a, 2, b - a); } }
    g.globalAlpha = 1;
  }
  // los tramos sin hueco entre lo y hi
  function spans(z, lo, hi, hw) {
    const gs = [z.r, z.max].filter(c => c > 0).sort((a, b) => a - b), out = []; let a = lo;
    for (const c of gs) { const b = Math.max(a, Math.round(c - hw)); if (b > a) out.push([a, b]); a = Math.max(a, Math.round(c + hw)); }
    if (hi > a) out.push([a, hi]); return out;
  }
  // el cuerpo de la cortina (mezcla normal: se ve sobre cualquier piso), por tramos ordenados con los demás
  function curtainItems(z, out) {
    if (!z.boom) return; const [x0, x1, y0, y1] = G.room.bounds, alongY = z.vx < 2;
    if (alongY) { out.push({ y: z.x, draw: () => curtainBody(z, x0 - 8, x1 + 8) }); return; }
    for (let yy = y0 - 4; yy < y1 + 4; yy += 10) out.push({ y: yy + 10, draw: () => curtainBody(z, yy, yy + 10) });
  }
  function curtainBody(z, lo, hi) {
    const w = G.floor.world, cols = CUR[w] || CUR.babilonia, T = G.time, alongY = z.vx < 2, hw = alongY ? HWX : HWY, sg = z.vx === 0 || z.vx === 2 ? 1 : -1, V = Render.V, ctx = Render.ctx;
    ctx.save(); ctx.setTransform(V.s, 0, 0, V.s, Math.round(-V.cx * V.s), Math.round(-V.cy * V.s));
    const colm = (x, y, h, a) => { ctx.globalAlpha = 0.85 * a; ctx.fillStyle = cols[0]; ctx.fillRect(x, Math.round(y - h), 2, Math.round(h));
      ctx.globalAlpha = 0.92 * a; ctx.fillStyle = cols[1]; ctx.fillRect(x, Math.round(y - h * 0.7), 2, Math.round(h * 0.7));
      ctx.globalAlpha = a; ctx.fillStyle = cols[2]; ctx.fillRect(x, Math.round(y - h * 0.32), 2, Math.round(h * 0.32)); };
    if (alongY) { const y = Math.round(z.x);
      for (let x = lo; x < hi; x += 2) { if (inGap(z, x, hw) || skipCol(w, x, T)) continue; colm(x, y, curH(w, x, T), 1); }
      for (const c of [z.r, z.max]) if (c > 0) for (const e of [c - hw - 2, c + hw]) { colm(e, y, curH(w, e, T) + 8, 1); ctx.globalAlpha = 1; ctx.fillStyle = '#ffffff'; ctx.fillRect(e, Math.round(y - curH(w, e, T) - 8), 2, 2); } }
    else for (let yy = lo; yy < hi; yy += 2) { if (inGap(z, yy, hw) || skipCol(w, yy, T)) continue; const h = curH(w, yy, T) * 0.85;
      for (let k = 5; k >= 0; k--) colm(Math.round(z.x - sg * k * 4), yy, h * (1 - k * 0.13), 1 - k * 0.15); }
    ctx.restore();
  }
  // la capa aditiva: el borde de donde sale (aviso) y el brillo de la cortina
  function curtainFx(g, z, T, x0, x1, y0, y1) {
    const cols = CUR[G.floor.world] || CUR.babilonia, dir = z.vx, alongY = dir < 2, hw = alongY ? HWX : HWY;
    if (!z.boom) { const p = clamp(z.t / z.T, 0, 1); g.fillStyle = cols[1];
      if (alongY) { const y = dir === 0 ? y0 + 2 : y1 - 2; for (let x = x0 - 6; x < x1 + 6; x += 2) if (!inGap(z, x, hw)) { g.globalAlpha = (0.3 + 0.6 * p) * (0.6 + 0.4 * Math.sin(x * 0.3 + T * 14)); g.fillRect(x, y - Math.round(p * 10 * (0.5 + 0.5 * Math.sin(x * 0.37 + T * 11))), 2, 2); } }
      else { const x = dir === 2 ? x0 + 2 : x1 - 2; for (let y = y0; y < y1; y += 2) if (!inGap(z, y, hw)) { g.globalAlpha = (0.3 + 0.6 * p) * (0.6 + 0.4 * Math.sin(y * 0.3 + T * 14)); g.fillRect(x, y - Math.round(p * 10 * (0.5 + 0.5 * Math.sin(y * 0.37 + T * 11))), 2, 2); } }
      g.globalAlpha = 1; return; }
    const w = G.floor.world, glow = (x, y, h) => { g.globalAlpha = 0.18; g.fillStyle = cols[1]; g.fillRect(x - 1, Math.round(y - h - 3), 4, Math.round(h + 3)); g.globalAlpha = 0.3; g.fillStyle = cols[2]; g.fillRect(x, Math.round(y - h * 0.4), 2, Math.round(h * 0.4)); };
    if (alongY) { const y = Math.round(z.x); for (let x = x0 - 8; x < x1 + 8; x += 4) if (!inGap(z, x, hw)) glow(x, y, curH(w, x, T)); }
    else { const x = Math.round(z.x); for (let y = y0 - 4; y < y1 + 4; y += 4) if (!inGap(z, y, hw)) glow(x, y, curH(w, y, T) * 0.85); }
    g.globalAlpha = 1;
  }
  function glow(glowAt) {
    const S = G.sub; if (!S) return;
    S.dev.forEach((d, i) => { if (S.jam === i) glowAt('#ff6a30', d.x, d.y - 14, 30 + 5 * Math.sin(G.time * 12), 0.85); else if (i < S.fixed) glowAt('#7fd8ff', d.x, d.y - 14, 16, 0.45); });
    if (S.kind === 'luces') { const d = S.lamp; glowAt('#ffb050', d.x, d.y - 38, 12 + 22 * S.a, 0.25 + 0.5 * S.a); }
  }
  function lights(L) {
    const S = G.sub; if (!S) return;
    S.dev.forEach((d, i) => { if (S.jam === i) L(d.x, d.y - 10, 120, [255, 120, 60], 0.6 + 0.2 * Math.sin(G.time * 12)); });
    if (S.kind === 'luces') { const d = S.lamp; L(d.x, d.y - 30, 150 + 260 * S.a, [255, 190, 110], 0.35 + 0.5 * S.a); }
    if (!G.hazards) return; const [x0, x1, y0, y1] = G.room.bounds;
    for (const z of G.hazards) {
      if (z.k === 'sorb') L(z.x, z.y - 20, z.max === 2 ? 40 : 70, z.max === 2 ? [150, 60, 220] : z.max === 1 ? [255, 210, 90] : [255, 236, 190], z.max === 2 ? 0.3 : 0.55);
      else if (z.k === 'sgem') L(z.x, z.y - 6, 34, [255, 230, 190], 0.35);
      else if (z.k === 'scur' && z.boom) { const c = Col.hex((CUR[G.floor.world] || CUR.babilonia)[1]);
        if (z.vx < 2) for (let x = x0; x <= x1; x += 100) L(x, z.x - 12, 110, c, 0.5); else for (let y = y0; y <= y1; y += 70) L(z.x, y - 12, 100, c, 0.45); }
    }
    if (S.kind === 'ladrones' && S.a > 0) { const p = pileAt(); L(p.x, p.y - 10, 50, [255, 210, 120], 0.3); }
  }
  // la plataforma se oscurece cuando el farol se apaga
  const amb = () => { const S = G.sub; return S && S.kind === 'luces' ? 0.42 + 0.48 * clamp(S.a, 0, 1) : 0.78; };
  // franjas de luz de las ventanas que pasan hacia abajo por la plataforma (en el mapa de luz, a media resolución)
  function bands(lg, ox, oy, w, h) {
    const S = G.sub; if (!S) return; const P = 230;
    for (let k = -1; k < 4; k++) { const wy = (S.y % P) + k * P - 60, Y = (wy - oy) / 2; if (Y < -60 || Y > h + 60) continue;
      const gr = lg.createLinearGradient(0, Y - 34, 0, Y + 34); gr.addColorStop(0, 'rgba(255,160,80,0)'); gr.addColorStop(0.5, 'rgba(255,170,90,0.42)'); gr.addColorStop(1, 'rgba(255,160,80,0)');
      lg.fillStyle = gr; lg.fillRect(0, Y - 34, w, 68); }
    void ox;
  }
  // avisos encima de las cosas (en pixeles de pantalla)
  function drawTop(ctx, V) {
    const S = G.sub; if (!S) return; const s = V.s;
    const say = (x, y, str, col) => { ctx.save(); ctx.setTransform(s, 0, 0, s, Math.round((x - V.cx) * s), Math.round((y - V.cy) * s)); Pix.text(ctx, str, 0, 0, { col, outline: '#140c14', align: 'center' }); ctx.restore(); };
    if (S.jam != null) { const d = S.dev[S.jam], near = G.heroes.filter(h => !h.down && dist(h, d) < 50).length, need = G.heroes.filter(h => !h.down).length;
      say(d.x, d.y - 52 + Math.sin(G.time * 6) * 2, near >= need ? '¡PAREJA!' : 'LOS DOS AQUÍ ' + near + '/' + need, near >= need ? '#9fe8ff' : '#ffb070'); }
    if (S.done) return;
    if (S.kind === 'ladrones') for (const e of G.foes) if (e.state === 'carry') { const F = Game.FOE[e.kind] || Game.FOE.golem; say(e.x, e.y - F.markY - 6 + Math.sin(G.time * 8) * 2, '¡LADRÓN!', '#ff8a7a'); }
    if (S.kind === 'pasajero') { const P = pas(); if (P && P.boom) say(P.x, P.y - 44 + Math.sin(G.time * 6) * 2, '¡LEVÁNTENLO! QUÉDENSE CERCA', '#c8ffb0'); }
    if (S.kind === 'luces' && S.a < 0.2) { const d = S.lamp; if (Math.floor(G.time * 3) % 2) say(d.x, d.y - 76, '¡SE APAGA EL FAROL!', '#ffb070'); }
  }
  // medidor de la subida (arriba en el centro) y, debajo, lo de cada clase
  function drawHud(ctx, V) {
    const S = G.sub; if (!S) return; const u = V.s, w = Math.round(Math.min(150, V.LW * 0.3)), x = Math.round(V.LW / 2 - w / 2), y = 60;
    ctx.save(); ctx.setTransform(u, 0, 0, u, 0, 0); ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = 'rgba(10,6,16,0.8)'; ctx.fillRect(x - 1, y - 1, w + 2, 6); ctx.fillStyle = '#3a2a1c'; ctx.fillRect(x, y, w, 4);
    ctx.fillStyle = '#5fb8ff'; ctx.fillRect(x, y, Math.round(w * S.prog), 4); ctx.fillStyle = '#d8f4ff'; ctx.fillRect(x, y, Math.round(w * S.prog), 1);
    S.jamAt.forEach((p, i) => { ctx.fillStyle = i < S.fixed ? '#9fe8ff' : S.jam === i ? '#ff7040' : '#c9b48a'; ctx.fillRect(Math.round(x + w * p) - 1, y - 2, 3, 8); });
    Pix.text(ctx, 'PISO ' + G.floor.n, x - 5, y - 3, { col: '#e9dcc0', outline: '#140c14', align: 'right' });
    Pix.text(ctx, 'PISO ' + (G.floor.n + 1), x + w + 5, y - 3, { col: '#ffe9a8', outline: '#140c14' });
    const ly = y + 9, cx = Math.round(V.LW / 2);
    if (S.kind === 'luces') { const f = clamp(S.a, 0, 1), bw = Math.round(w * 0.6), bx = cx - Math.round(bw / 2);
      ctx.fillStyle = 'rgba(10,6,16,0.8)'; ctx.fillRect(bx - 1, ly - 1, bw + 2, 5); ctx.fillStyle = '#2a1a10'; ctx.fillRect(bx, ly, bw, 3);
      ctx.fillStyle = f < 0.2 && Math.floor(G.time * 4) % 2 ? '#ff6a40' : '#ffb040'; ctx.fillRect(bx, ly, Math.round(bw * f), 3); ctx.fillStyle = '#fff0b0'; ctx.fillRect(bx, ly, Math.round(bw * f), 1);
      Pix.text(ctx, 'FAROL', bx - 4, ly - 2, { col: '#ffe9a8', outline: '#140c14', align: 'right' }); }
    else if (S.kind === 'ladrones') { const n = clamp(Math.round(S.a), 0, 6), lost = clamp(Math.round(S.b), 0, 6), out = 6 - n - lost, x0 = cx - 6 * 9 / 2;
      for (let i = 0; i < 6; i++) { ctx.globalAlpha = i < n ? 1 : i < n + out ? 0.45 : 0.18; ctx.drawImage(sack, Math.round(x0 + i * 9), ly - 3, 8, 9); }
      ctx.globalAlpha = 1; Pix.text(ctx, 'SACOS', Math.round(x0) - 4, ly, { col: '#ffd767', outline: '#140c14', align: 'right' }); }
    else if (S.kind === 'pasajero') { const P = pas(); if (P) { const bw = Math.round(w * 0.5), bx = cx - Math.round(bw / 2);
      ctx.fillStyle = 'rgba(10,6,16,0.8)'; ctx.fillRect(bx - 1, ly - 1, bw + 2, 5); ctx.fillStyle = '#2a1a10'; ctx.fillRect(bx, ly, bw, 3);
      ctx.fillStyle = P.boom ? '#ff6a40' : '#7ae06a'; ctx.fillRect(bx, ly, Math.round(bw * (P.boom ? (P.vy || 0) / 100 : clamp(P.r / 100, 0, 1))), 3);
      Pix.text(ctx, P.boom ? 'DESMAYADO' : 'PASAJERO', bx - 4, ly - 2, { col: P.boom ? '#ff9a8a' : '#c8ffb0', outline: '#140c14', align: 'right' }); } }
    else if (S.kind === 'cascotes' && S.a > 0) Pix.text(ctx, '+' + Math.round(S.a) + ' ORO EN GEMAS', cx, ly - 1, { col: '#ffd767', outline: '#140c14', align: 'center' });
    else if (S.kind === 'cornisas') Pix.text(ctx, S.b ? 'GOLPES ' + Math.round(S.b) : 'SIN RASGUÑOS', cx, ly - 1, { col: S.b ? '#ffb070' : '#9fe8ff', outline: '#140c14', align: 'center' });
    ctx.restore();
  }
  return { start, update, fix, cosmetic, drawBack, drawGround, depthItems, drawLow, glow, lights, bands, amb, drawTop, drawHud, KINDS, INFO, kindFor };
})();
