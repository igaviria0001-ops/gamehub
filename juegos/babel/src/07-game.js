/* =========================================================================
   JUEGO — la simulación: los cuatro oficios, criaturas, golpes, proyectiles,
   charcos, caldero, botín, oleadas, caer y levantar, Lazo y Ascensión doble.
   Unidades: pixeles de arte y segundos. Cada héroe lo maneja una persona
   ('human') o la máquina ('ai'). En la portada juegan los dos solos.

   Oficios (ataque · especial · técnica de pareja):
     guard  Lanza en combo de 3 · Muro de escudo (protege a los dos de frente)
            · el compañero salta desde su escudo y cae golpeando.
     arch   Flecha rápida; mantener = flecha que atraviesa · Lluvia de flechas
            · marca a una criatura: el compañero le pega más fuerte.
     alch   Frasco en arco que deja charco · Caldero que cura a los dos
            · le lanza al compañero un frasco que lo cubre de cristal.
     dancer Dos espadas, combo rápido · Torbellino · se deja lanzar por el
            compañero sobre un grupo.
   ========================================================================= */
const Game = (() => {
  const G = { room: null, heroes: [], foes: [], shots: [], loot: [], ghosts: [], pools: [], cauldrons: [], lazo: 0, asc: null, shake: 0, hitStop: 0, time: 0,
    kills: 0, gold: 0, parts: 0, dmg: [0, 0], dones: [[], []], wave: 0, waveT: 0, queue: [], banner: null, ctrl: ['ai', 'ai'], demo: true, hurtFlash: [0, 0], autoAsc: 16, hold: [false, false], slow: 0, floor: null, trans: null, reward: null, gear: [{}, {}] };
  const Input = { p: [{ mx: 0, my: 0 }, { mx: 0, my: 0 }], keys: {} };
  const PCOL = [{ ring: [255, 196, 80], name: 'J1', hex: '#ffc450' }, { ring: [110, 200, 255], name: 'J2', hex: '#6ec8ff' }];
  const NAMES = { guard: 'Guardián', arch: 'Arquera', alch: 'Alquimista', dancer: 'Danzante' };
  const PARTNER = { guard: 'arch', arch: 'guard', alch: 'dancer', dancer: 'alch' };
  const ADUR = { a1: 0.26, a2: 0.28, a3: 0.42, shoot: 0.26, charge: 9, rain: 0.4, mark: 0.3, brew: 0.5, whirl: 1.1, block: 0.7, hurt: 0.22, roll: 0.22 };
  const ADUR_K = { dancer: { a1: 0.17, a2: 0.19, a3: 0.34 }, alch: { a1: 0.3, a2: 0.32, a3: 0.46 } };
  const AHIT = { guard: { a1: 0.42, a2: 0.48, a3: 0.54 }, dancer: { a1: 0.5, a2: 0.5, a3: 0.55 }, alch: { a1: 0.55, a2: 0.55, a3: 0.5 } };
  const ADMG = { guard: { a1: 14, a2: 16, a3: 30 }, dancer: { a1: 9, a2: 10, a3: 20 } };
  const CURA = [1, 0.7, 0.5, 0.35, 0.25, 0.2]; // (cada caldero de la misma sala cura menos: la vida hay que cuidarla)
  const SPCD = { guard: 3.2, arch: 7, alch: 11, dancer: 6 };
  ADMG.alch = { a1: 10, a2: 11, a3: 18 }; // (el incensario pega de cerca)
  /* armas: cuatro tipos por oficio (el 0 es el de siempre); el arma puesta dice cuál (G.gear[i].wt, viaja en línea).
     Cada tipo se ve y se juega distinto: alcance, forma del golpe, ritmo y lo suyo (arrastrar, cosechar, recargar…). */
  const WT = { guard: ['lanza', 'tridente', 'alabarda', 'guadana'], arch: ['arco', 'largo', 'ballesta', 'escita'], alch: ['frascos', 'incensario', 'cerbatana', 'anforas'], dancer: ['espadas', 'chakram', 'abanicos', 'urumi'] };
  const wpn = h => { const L = WT[h.kind] || WT.guard, i = (G.gear && G.gear[h.id] && G.gear[h.id].wt) | 0; return L[i] || L[0]; };
  const WDUR = { alabarda: 1.2, guadana: 1.1, urumi: 1.12, incensario: 0.85, cerbatana: 0.72, anforas: 1.22, largo: 1.18, ballesta: 0.9 };
  // cuerpo a cuerpo: alcance y hondo de cada golpe (a1, a2, a3), cuánto cuenta detrás, el a3 en círculo (ring), daño, empuje [normal, fuerte] y lo suyo
  const MEL = {
    lanza: { reach: [54, 50, 56], depth: [16, 16, 22], back: -10, dmg: 1, kb: [120, 220] },
    tridente: { reach: [58, 54, 60], depth: [24, 24, 30], back: -10, dmg: 0.95, kb: [110, 200], pull: 160 },
    alabarda: { reach: [60, 58, 62], depth: [18, 18, 24], back: -10, dmg: 1.3, kb: [170, 280], quake: true },
    guadana: { reach: [50, 50, 0], depth: [22, 22, 0], back: -30, ring: 64, dmg: 1.05, kb: [110, 210], reap: true },
    espadas: { reach: [40, 40, 0], depth: [16, 16, 0], back: -10, ring: 34, dmg: 1, kb: [90, 220] },
    abanicos: { reach: [38, 38, 0], depth: [18, 18, 0], back: -10, ring: 42, dmg: 0.8, kb: [140, 240], gust: true },
    urumi: { reach: [78, 78, 0], depth: [10, 10, 0], back: -10, ring: 74, dmg: 0.85, kb: [70, 170], lash: true },
    incensario: { reach: [46, 46, 50], depth: [18, 18, 22], back: -10, dmg: 1, kb: [90, 160], smoke: true },
  };
  const SPEED = { guard: 120, arch: 118, alch: 114, dancer: 132 };
  /* criaturas: «brute» (golpe pesado que solo se interrumpe con golpe fuerte) o «lunger» (se lanza); shadow/eye/markY/cols: cómo se ven */
  const FOE = {
    golem: { hp: 140, r: 13, spd: 48, reach: 34, wind: 0.55, dmg: 0.24, atk: 0.32, wait: 0.6, type: 'brute', shadow: 15, eye: '#58b0ff', markY: 72, wa: 0.62, cols: ['#e0925e', '#a85a32', '#ffd0a0', '#6a3420'] },
    mush: { hp: 88, r: 15, spd: 70, reach: 48, wind: 0.4, dmg: 0.16, atk: 0.28, wait: 0.42, type: 'lunger', shadow: 19, eye: '#ffc040', markY: 58, wa: 0.5, cols: ['#3c8a7a', '#1f4f48', '#e8b84a', '#9fe0cc'] },
    scarab: { hp: 46, r: 10, spd: 90, reach: 40, wind: 0.32, dmg: 0.1, atk: 0.24, wait: 0.36, type: 'lunger', shadow: 12, eye: '#8cffd6', markY: 40, wa: 0.42, cols: ['#1d8a7a', '#7fe0cc', '#ffd24a', '#0c3a34'] },
    jackal: { hp: 160, r: 12, spd: 54, reach: 36, wind: 0.5, dmg: 0.24, atk: 0.3, wait: 0.55, type: 'brute', shadow: 14, eye: '#ffcf40', markY: 76, wa: 0.55, cols: ['#22263a', '#ffd24a', '#e8dcc0', '#2aa8b8'] },
    macaque: { hp: 68, r: 11, spd: 100, reach: 52, wind: 0.3, dmg: 0.13, atk: 0.26, wait: 0.36, type: 'lunger', shadow: 13, eye: '#ffbe50', markY: 46, wa: 0.4, cols: ['#9a6a34', '#e8b878', '#e07a8e', '#3a2410'] },
    yaksha: { hp: 200, r: 14, spd: 44, reach: 38, wind: 0.6, dmg: 0.28, atk: 0.34, wait: 0.65, type: 'brute', shadow: 17, eye: '#ff7a3c', markY: 96, wa: 0.66, cols: ['#7d7a64', '#bdb89a', '#4f7a2e', '#ffd24a'] },
    // fase 10: los Andes, el Norte y Persia
    bronce: { hp: 190, r: 13, spd: 46, reach: 38, wind: 0.55, dmg: 0.27, atk: 0.32, wait: 0.6, type: 'brute', shadow: 15, eye: '#ffd678', markY: 74, wa: 0.6, cols: ['#c8a060', '#b8302a', '#efe4c8', '#222630'] },
    puma: { hp: 80, r: 13, spd: 104, reach: 54, wind: 0.32, dmg: 0.15, atk: 0.26, wait: 0.38, type: 'lunger', shadow: 17, eye: '#ffc850', markY: 46, wa: 0.42, cols: ['#8a7f6e', '#c8bca4', '#2fb0a4', '#4a4234'] },
    draugr: { hp: 210, r: 13, spd: 44, reach: 38, wind: 0.6, dmg: 0.28, atk: 0.34, wait: 0.65, type: 'brute', shadow: 15, eye: '#96e6ff', markY: 76, wa: 0.66, cols: ['#6c7684', '#9fdcf4', '#3a4a6a', '#c8d8e8'] },
    lobo: { hp: 74, r: 12, spd: 112, reach: 54, wind: 0.3, dmg: 0.14, atk: 0.26, wait: 0.34, type: 'lunger', shadow: 16, eye: '#ffdc78', markY: 44, wa: 0.4, cols: ['#8a8a90', '#c8c8cc', '#4a4a50', '#9fdcf4'] },
    inmortal: { hp: 200, r: 12, spd: 46, reach: 46, wind: 0.6, dmg: 0.27, atk: 0.3, wait: 0.6, type: 'brute', shadow: 14, eye: '#ffd68c', markY: 78, wa: 0.62, cols: ['#6a2a8a', '#e8a020', '#d8a040', '#2a1a20'] },
    pavo: { hp: 70, r: 11, spd: 100, reach: 56, wind: 0.38, dmg: 0.14, atk: 0.26, wait: 0.4, type: 'lunger', shadow: 13, eye: '#fff0a0', markY: 48, wa: 0.46, cols: ['#3ab8d8', '#1aa0b0', '#e8a020', '#ffffff'] },
  };
  // el duelo (07y-arena): cada héroe lleva una «sombra» en la lista de criaturas, que es el blanco del otro (e.duel = su héroe): así todos
  // los golpes, flechas, charcos y estados sirven igual entre héroes. La sombra propia nunca cuenta.
  for (const k of ['rival0', 'rival1']) FOE[k] = { hp: 200, r: 10, spd: 0, reach: 0, wind: 9, dmg: 0, atk: 9, wait: 9, type: 'lunger', shadow: 11, eye: '#ffffff', markY: 60, wa: 0.5, cols: ['#e8d8b0', '#c8a878', '#ffffff', '#8a5a3a'] };
  const ajena = (e, h) => !(e.duel && h && e.duel.id === h.id), blanco = (e, h) => !e.duel || (e.duel.id !== h.id && !(e.duel.inv > 0) && e.duel.z < 14);
  const brute = e => (FOE[e.kind] || {}).type === 'brute';
  // qué criaturas hay en cada mundo: [la pesada, la que se lanza]
  const WORLD_FOES = { babilonia: ['golem', 'mush'], egipto: ['jackal', 'scarab'], angkor: ['yaksha', 'macaque'], andes: ['bronce', 'puma'], norte: ['draugr', 'lobo'], persia: ['inmortal', 'pavo'] };
  // en la Cima pelean los ecos de las criaturas de todos los pisos: cada sala trae una pareja distinta (según la sala)
  const ECHO = [['golem', 'mush'], ['jackal', 'scarab'], ['yaksha', 'macaque'], ['bronce', 'puma'], ['draugr', 'lobo'], ['inmortal', 'pavo']];
  const foesOf = () => { const w = (G.floor && G.floor.world) || 'babilonia'; if (w === 'cima') { const k = ((G.floor.idx || 0) * 7 + (G.floor.seed || 0)) % ECHO.length; return ECHO[Math.abs(k)]; } return WORLD_FOES[w] || WORLD_FOES.babilonia; };
  const WAVES = [[['golem', 2], ['mush', 2]], [['mush', 4], ['golem', 1]], [['golem', 3], ['mush', 4]]];

  function hero(kind, x, y, id) {
    return { kind, id, x, y, vx: 0, vy: 0, face: id ? -1 : 1, anim: 'idle', at: 0, hp: 1, hurt: 0, cd: 0, combo: 0, comboT: 0, block: 0, sp: 0, z: 0, hit: false, dash: 0, dashCd: 0, inv: 0,
      down: false, revive: 0, r: 10, aiCd: 0.6, crystal: 0, P: PCOL[id], name: NAMES[kind], spr: Hero.get(kind, id, {}) };
  }
  function start(room, kinds) {
    G.room = room; G.foes = []; G.shots = []; G.loot = []; G.ghosts = []; G.pools = []; G.cauldrons = []; G.lazo = 0; G.asc = null; G.banner = null; FX.clear();
    kinds = kinds || G.kinds || ['guard', 'arch']; G.kinds = kinds; G.floor = null; G.roomWaves = null; G.cleared = false; G.trans = null; G.sub = null; G.fin = null;
    const cx = room.RW / 2, cy = room.bounds[3] - 80;
    G.heroes = [hero(kinds[0], cx - 30, cy, 0), hero(kinds[1], cx + 34, cy + 12, 1)];
    G.wave = 0; G.clearT = 0; G.wipe = 0; G.duel = null; nextWave(1.2);
  }
  function setKinds(k0, k1) { G.kinds = [k0, k1]; G.heroes.forEach((h, i) => { const k = i ? k1 : k0; if (h.kind !== k) { h.kind = k; h.name = NAMES[k]; h.spr = Hero.get(k, i, {}); h.anim = 'idle'; h.at = 0; } }); }
  function setControl(c0, c1) { G.ctrl = [c0, c1]; G.demo = c0 === 'ai' && c1 === 'ai'; }
  /* ---------- oleadas ---------- */
  function nextWave(delay) {
    const W = G.roomWaves || WAVES;
    G.wave++; if (G.wave > W.length) G.wave = 1;
    let list = []; for (const [k, n] of W[G.wave - 1]) for (let i = 0; i < n; i++) list.push(k);
    list = list.sort(() => rnd() - 0.5); G.queue = typeof Bravas !== 'undefined' ? Bravas.reparte(list, G.wave, W.length) : list; // (arriba, algunas vienen con un rasgo: 'golem!guia') G.waveT = delay || 0;
    G.banner = { s: 'OLEADA ' + G.wave + ' DE ' + W.length, t: 0, life: 1.6 };
  }
  function spawn(kind) {
    let br = null; if (kind.includes('!')) [kind, br] = kind.split('!');
    const R = G.room, F = FOE[kind], fromGate = rnd() < 0.55;
    const x = fromGate ? R.RW / 2 + rr(-30, 30) : pick([R.bounds[0] + 8, R.bounds[1] - 8]), y = fromGate ? R.bounds[2] + 2 : rr(R.bounds[2] + 50, R.bounds[3] - 50);
    G.foes.push({ kind, x, y, vx: 0, vy: 0, face: x < R.RW / 2 ? 1 : -1, anim: 'walk', at: rr(0, 1), hp: F.hp * hpMul(), max: F.hp * hpMul(), state: 'enter', t: 0, hurt: 0, last: [-9, -9], alpha: 0, r: F.r, tele: null, mark: 0, slow: 0, echo: R.id === 'cima' }); if (br) Bravas.nace(G.foes[G.foes.length - 1], br);
    FX.burst(x, y, 4, 10, ['#d8c49a', '#b89a6a'], 40, { g: 120 });
  }
  // la escalera (pedido 12), medida con subidas enteras de tres manos distintas (test/subidas.js): cuánto pegan y cuánto aguantan en cada piso.
  // Los pisos 1 y 2 enseñan, el 3 es el primer muro y el 7 una hazaña. Ningún golpe quita más del 45 % (hurtHero); el resto, en 07zc-bravas.
  const DANO = [0.5, 0.88, 1.34, 1.88, 2.45, 3.1, 3.9], VIDA = [1, 1.35, 1.85, 2.6, 3.4, 4.1, 6.6];
  const hpMul = () => VIDA[clamp(G.floor ? G.floor.n : 1, 1, 7) - 1];
  const live = () => G.foes.filter(e => e.state !== 'die' && e.state !== 'enter' && !e.inert);

  /* ---------- daño ---------- */
  function damage(e, amt, from, kb, opts = {}) {
    if (e.state === 'die' || e.state === 'enter' || e.inert) return;
    if (e.duel) { if (typeof Arena !== 'undefined') Arena.golpe(e, amt, from, kb, opts); return; }
    if (Game.dmgMod && (from.id === 0 || from.id === 1)) amt = Game.dmgMod(e, from, amt, opts);
    if (G.ctrl[from.id] === 'ai' && G.ctrl[1 - from.id] === 'human' && G.floor && !G.duel) amt *= 0.7; // (la máquina se alinea perfecto y nunca descansa: se le baja la mano para que acompañe al jugador, no para que gane por él)
    let crit = false;
    if ((from.id === 0 || from.id === 1) && !opts.noCrit && (e.state === 'wind' || e.state === 'stun' || (!e.boss && Math.sign(from.x - e.x) === -e.face) || opts.crit)) { crit = true; amt *= 1.5; }
    if (e.mark > 0 && (from.id === 0 || from.id === 1) && from.id !== e.markBy) amt *= 1.5;
    if (crit && Game.critMul) amt *= Game.critMul(from);
    if (from.id === 0 || from.id === 1) G.dmg[from.id] = (G.dmg[from.id] || 0) + amt;
    e.hp -= amt; e.hurt = 0.12; G.hitStop = Math.max(G.hitStop, opts.tiny ? 0.02 : crit ? 0.1 : opts.big ? 0.08 : 0.045); G.shake = Math.max(G.shake, opts.tiny ? 0.8 : crit ? 5 : opts.big ? 4.5 : 2.2);
    if (crit) FX.text(e.x, e.y - 70, '¡CRÍTICO!', '#ffd23a');
    const a = Math.atan2(e.y - from.y, e.x - from.x), km = e.boss ? 0 : brute(e) ? (opts.big ? 0.35 : 0.1) : (opts.big ? 0.7 : 0.32); if (km) { e.vx = (e.vx || 0) + Math.cos(a) * kb * km; e.vy = (e.vy || 0) + Math.sin(a) * kb * km * 0.6; } // (a los jefes no se les empuja: las cabezas y los pilares no llevan velocidad)
    if (e.state === 'wind' && opts.stagger && opts.big) { e.state = 'rec'; e.t = 0; removeTele(e); FX.text(e.x, e.y - 62, '¡INTERRUMPIDO!', '#ffd27a'); }
    if (from.id === 0 || from.id === 1) { e.last[from.id] = G.time;
      if (Math.abs(e.last[0] - e.last[1]) < 1.2) { e.last = [-9, -9]; addLazo(3); if (!(G.time - (G.juntosT || -9) < 2.2)) { G.juntosT = G.time; FX.text(e.x, e.y - 58, '¡JUNTOS!', '#ffe39a'); } } /* (de vez en cuando: si sale en cada golpe, tapa la pelea) */ }
    if (!opts.tiny || crit) FX.text(e.x + rr(-6, 6), e.y - 44, Math.round(amt), crit ? '#ffd23a' : opts.col || '#fff6e0', opts.big || crit);
    if (Game.onHit && !opts.noHook && (from.id === 0 || from.id === 1)) Game.onHit(e, from, opts, amt);
    // el golpe se ve (fase 9): destello, chispas con estela, pedazos; el color del Patrono del don con que se pegó
    const pat = opts.slot && Game.patOf ? Game.patOf(from, opts.slot) : null, hh = e.boss ? (e.kind === 'nhead' || e.kind === 'ahead' ? 20 + (e.z || 0) : 46) : Math.min(34, ((FOE[e.kind] || FOE.golem).markY || 50) * 0.5);
    FX.play('hit', { x: e.x, y: e.y, h: hh, a: Math.atan2(e.y - from.y, e.x - from.x), f: e.kind, b: opts.big ? 1 : 0, c: crit ? 1 : 0, t: opts.tiny && !crit ? 1 : 0, p: pat || '' });
    if (e.boss) { if (e.hp <= 0 && Game.onBossHit) Game.onBossHit(e); return; }
    if (e.hp <= 0) { e.state = 'die'; e.t = 0; removeTele(e); G.kills++; e._kd = Math.sign(e.x - from.x) || 1; // se deshace en pixeles (Poderes, en cada aparato)
      if (e.br) Bravas.muere(e); if (!G.repetida) G.loot.push({ x: e.x, y: e.y, t: 0, kind: rnd() < 0.3 ? 'part' : 'gold', vz: 90, z: 6 }); addLazo(3); // (en una sala ya ganada no queda botín)
      if (!G.queue.length && !G.foes.some(f => f !== e && f.state !== 'die')) { G.slow = 0.45; G.shake = 7; } }
  }
  function hurtHero(h, amt, from) {
    if (h.down || h.inv > 0 || h.z > 10 || G.asc) return false;
    const chico = amt < 0.08; if (G.floor && !G.duel) amt = Math.min(0.45, amt * DANO[clamp(G.floor.n, 1, 7) - 1] * (G.sub ? 0.65 : 1)); /* (la Subida es el respiro) */ // (cada piso pega más, pero siempre justo: ningún golpe quita más de casi media vida, y el equipo lo baja)
    if (Game.hurtMod) amt = Game.hurtMod(h, amt); // el pecho y los juegos protegen
    if (!G.duel) {
      const o = G.heroes[1 - h.id], levanta = h.rope || (o && o.down && dist(o, h) < 40); if (levanta && G.ctrl[h.id] === 'ai') amt *= 0.75; // (levantando al otro, o sosteniendo la soga del puente, aguanta firme: no la suelta)
      else if (G.ctrl[h.id] === 'ai' && !G.demo && !chico && h.dashCd <= 0 && !h.fly && !h.vault && !(h.frozen > 0) && rnd() < (Game.aiMaña == null ? 0.34 : Game.aiMaña)) { const a = Math.atan2(h.y - (from.y || h.y), h.x - (from.x || h.x)); dodge(h, Math.cos(a) || h.face, Math.sin(a)); return true; } } // (el compañero de la máquina lee uno de cada tres golpes y los rueda: ni estorba ni es invencible)
    if (Game.preHurt && Game.preHurt(h, amt, from)) return true; // (el pavo real de cristal para un golpe)
    if (h.crystal > 0) { h.crystal = 0; h.inv = 0.4; FX.burst(h.x, h.y, 30, 14, ['#bfefff', '#ffffff', '#9fd8ff'], 90, { add: true, g: 60 }); FX.text(h.x, h.y - 70, '¡CRISTAL!', '#bfefff'); return true; }
    const lost = Math.min(amt, h.hp); h.hp = Math.max(0, h.hp - amt); h.hurt = 0.35; h.inv = G.duel ? 0.45 : 0.55; /* (un golpe no encadena otro) */ G.shake = Math.max(G.shake, 4); G.hurtFlash[h.id] = 0.35;
    h.vx += Math.sign(h.x - from.x || 1) * 120; FX.text(h.x, h.y - 66, '-' + Math.round(lost * 100), '#ff8a7a');
    if (h.hp <= 0) { h.down = true; h.revive = 0; G.caidas = (G.caidas || 0) + 1; h.caeSala = (h.caeSala || 0) + 1; if (typeof Llamas !== 'undefined') Llamas.culpa(h, from); if (G.boss) G.bossFall = true; h.anim = 'hurt'; h.at = 1; FX.text(h.x, h.y - 76, '¡CAÍDO!', '#ff9a8a', true); FX.burst(h.x, h.y, 10, 12, ['#e8d8b0', '#c8a878'], 60, { g: 200 }); }
    else if (!busy(h) || ['shoot', 'charge', 'rain', 'brew', 'mark'].includes(h.anim)) play(h, 'hurt');
    return true;
  }
  function addLazo(v) { if (!G.asc) G.lazo = Math.min(100, G.lazo + v); }
  function removeTele(e) { if (e.tele) { e.tele.life = 0; e.tele = null; } }
  function play(h, anim) { h.anim = anim; h.at = 0; h.hit = false; }
  const busy = h => h.anim in ADUR;
  const dur = h => ((ADUR_K[h.kind] && ADUR_K[h.kind][h.anim]) || ADUR[h.anim]) * (h.anim === 'shoot' || /^a\d$/.test(h.anim) ? WDUR[wpn(h)] || 1 : 1) * (h.anim === 'shoot' && h.reloadT > 0 ? 2.2 : 1);
  function nearestFoe(h, maxD, cone) {
    let b = null, bd = maxD || 1e9;
    for (const e of live()) { if (e.duel && !ajena(e, h)) continue; const dx = e.x - h.x, d = Math.hypot(dx, (e.y - h.y) * 1.3);
      if (cone && Math.sign(dx) !== h.face && Math.abs(dx) > 14) continue; if (d < bd) { bd = d; b = e; } }
    return b;
  }
  function crowd(cx, cy, r) { return live().filter(e => Math.hypot(e.x - cx, (e.y - cy) * 1.4) < r); }
  function bestCluster(from, maxD) { let best = null, bn = 0; for (const e of live()) { if (dist(e, from) > maxD || !ajena(e, from)) continue; const n = crowd(e.x, e.y, 46).length; if (n > bn) { bn = n; best = e; } } return best; }
  let timers = [];
  function later(t, fn) { timers.push({ t, fn }); }
  const running = h => h.dash > 0 || G.time - (h.dashEnd || -9) < 0.14;

  /* ---------- ataques por oficio ---------- */
  function attack(h) {
    if (h.down || G.asc) return;
    if (h.kind === 'arch') return archAttack(h);
    const run = running(h);
    if (!run && busy(h) && h.anim !== 'block' && h.anim !== 'hurt' && h.at < (h.kind === 'dancer' ? 0.4 : 0.45)) { h.buffer = true; return; }
    if (!run && h.cd > 0) { h.buffer = true; return; }
    const t = nearestFoe(h, h.kind === 'alch' ? 160 : 80); if (t) h.face = Math.sign(t.x - h.x) || h.face;
    if (run) { h.dash = 0; h.combo = 1; h.comboT = G.time; play(h, 'a1'); h.dashStrike = true; if (h.kind !== 'alch') h.vx = h.face * 300; h.cd = 0.06; h.buffer = false; FX.add({ k: 'ring', x: h.x, y: h.y, r0: 2, r1: 16, w: 2, col: 'rgba(255,220,150,A)', life: 0.18 }); return; }
    const next = G.time - h.comboT < 0.5 ? (h.combo % 3) + 1 : 1; h.combo = next; h.comboT = G.time; h.dashStrike = false;
    play(h, 'a' + next); h.cd = next === 3 ? 0.12 : 0.04; h.buffer = false;
    if (h.kind !== 'alch') h.vx += h.face * (next === 3 ? 150 : h.kind === 'dancer' ? 110 : 90);
  }
  function resolveMelee(h) {
    const w = wpn(h), big = h.anim === 'a3';
    if (w === 'chakram') return throwRing(h, big);
    const P = MEL[w] || MEL.lanza, i = big ? 2 : h.anim === 'a2' ? 1 : 0, ringR = big && P.ring, reach = P.reach[i], depth = P.depth[i], base = ADMG[h.kind] || ADMG.guard;
    let any = false, reaped = 0;
    for (const e of G.foes) { if (e.state === 'die' || !ajena(e, h)) continue; const dx = (e.x - h.x) * h.face, dy = Math.abs(e.y - h.y);
      const inside = ringR ? Math.hypot(e.x - h.x, (e.y - h.y) * 1.4) < ringR + e.r : dx > P.back && dx < reach + (h.dashStrike ? 10 : 0) && dy < depth + e.r * 0.4;
      if (!inside) continue; const alive = e.hp > 0 && e.state !== 'enter' && !e.inert;
      damage(e, base[h.anim] * P.dmg * rr(0.9, 1.1) * (h.dashStrike ? 1.5 : 1), h, big && P.pull ? -P.pull : big || h.dashStrike ? P.kb[1] : P.kb[0], { big: big || h.dashStrike, stagger: true, crit: h.dashStrike, slot: 'ataque' }); any = true;
      if (big && P.pull && !e.boss && e.state !== 'die') e.slow = Math.max(e.slow || 0, 1.1);
      if (P.reap && alive && e.state === 'die') reaped++; }
    if (big && !ringR && h.kind === 'guard') { G.shake = Math.max(G.shake, 4); FX.burst(h.x + h.face * 34, h.y, 0, 14, ['#e8d8b0', '#c8b080', '#a89060'], 60, { g: 200, size: 1 }); FX.add({ k: 'ring', x: h.x + h.face * 34, y: h.y, r0: 4, r1: 30, w: 2, col: 'rgba(255,230,190,A)', life: 0.3 }); }
    if (big && P.quake) quake(h);
    if (P.gust) gust(h, big);
    if (P.smoke) smoke(h, big);
    if (w !== 'lanza' && w !== 'espadas') FX.play('wpn', { k: w, x: Math.round(h.x), y: Math.round(h.y), f: h.face, b: big ? 1 : 0, r: ringR || reach });
    if (reaped && !h.down) { const v = 0.03 * reaped; h.hp = Math.min(1, h.hp + v); FX.text(h.x, h.y - 76, '+' + Math.round(v * 100) + ' COSECHA', '#c8ffb0'); }
    if (any) addLazo(0.8);
  }
  // alabarda: el golpe fuerte parte el piso en línea hacia adelante
  function quake(h) {
    const x0 = h.x + h.face * 30; G.shake = Math.max(G.shake, 7); FX.play('quake', { x: Math.round(x0), y: Math.round(h.y), f: h.face });
    for (const e of live()) { const dx = (e.x - x0) * h.face; if (dx > -6 && dx < 120 && Math.abs(e.y - h.y) < 18 + e.r * 0.4) damage(e, 16, h, 160, { big: true, slot: 'ataque', col: '#ffe0a0' }); }
  }
  // abanicos: cada golpe suelta una ráfaga que empuja (el fuerte, dos)
  function gust(h, big) {
    for (const k of big ? [-1, 1] : [0]) G.shots.push({ k: 'gust', x: h.x + h.face * 14, y: h.y + k * 12, z: 22, vx: h.face * 260, vy: k * 30, life: 0.42, from: h, hitSet: new Set(), power: big ? 6 : 4 });
  }
  // incensario: el golpe deja una nube de humo que frena y ciega
  function smoke(h, big) { G.pools.push({ x: h.x + h.face * 30, y: h.y + 2, r: big ? 32 : 24, t: 0, life: big ? 3.4 : 2.4, by: h, k: 'smoke' }); }
  // chakram: sale girando y vuelve a la mano (pega a la ida y a la vuelta)
  function throwRing(h, big) {
    const t = nearestFoe(h, 200, true), a0 = t ? Math.atan2((t.y - 20) - (h.y - 24), t.x - h.x) : (h.face > 0 ? 0 : PI);
    for (const da of big ? [-0.3, 0.3] : [0]) { const a = a0 + da; G.shots.push({ k: 'ring', x: h.x + h.face * 10, y: h.y - 24, z: 0, vx: Math.cos(a) * 400, vy: Math.sin(a) * 400, t: 0, T: 0.34, back: false, life: 2, from: h, hitSet: new Set(), power: (big ? 14 : 9) * 1.1, rot: 0 }); }
    addLazo(0.4);
  }
  /* Alquimista: frasco en arco */
  function throwFlask(h, big) {
    const w = wpn(h); if (w === 'incensario') return resolveMelee(h);
    if (w === 'cerbatana') { const t = nearestFoe(h, 240, true) || nearestFoe(h, 180); if (t) h.face = Math.sign(t.x - h.x) || h.face;
      const sx = h.x + h.face * 16, sy = h.y - 30, tx = t ? t.x + (t.vx || 0) * 0.1 : h.x + h.face * 200, ty = t ? t.y - 22 : sy, ang = Math.atan2(ty - sy, tx - sx);
      for (let i = 0; i < (big ? 3 : 1); i++) later(i * 0.08, () => G.shots.push({ k: 'dart', x: sx, y: sy, vx: Math.cos(ang + (i - 1) * 0.06 * (big ? 1 : 0)) * 560, vy: Math.sin(ang + (i - 1) * 0.06 * (big ? 1 : 0)) * 560, life: 0.7, power: 4, from: h, px: sx, py: sy, hitSet: new Set(), slot: 'ataque' }));
      return; }
    const amph = w === 'anforas', t = nearestFoe(h, amph ? 190 : 170), tx = t ? t.x + (t.vx || 0) * 0.3 : h.x + h.face * (amph ? 110 : 90), ty = t ? t.y + (t.vy || 0) * 0.3 : h.y;
    const n = big ? 2 : 1;
    for (let i = 0; i < n; i++) { const ox = i ? rr(-18, 18) : 0, oy = i ? rr(-10, 10) : 0;
      G.shots.push({ k: 'flask', amph, x: h.x + h.face * 8, y: h.y, z: 34, x0: h.x + h.face * 8, y0: h.y, tx: tx + ox, ty: ty + oy, t: 0, T: (amph ? 0.6 : 0.42) + i * 0.08, from: h, big, liq: h.spr === Hero.get('alch', h.id, {}) ? 'jade' : 'jade' }); }
  }
  function splash(s) {
    if (!Number.isFinite(s.tx + s.ty)) return; // (nunca dejar un charco sin lugar: apagaba la luz de toda la sala)
    const h = s.from, r = (s.big ? 30 : 24) * (s.amph ? 1.45 : 1);
    for (const e of crowd(s.tx, s.ty, r + 6)) damage(e, (s.big ? 16 : 11) * (s.amph ? 1.6 : 1), h, s.amph ? 120 : 50, { col: '#b8ffcf', slot: s.slot || 'ataque', big: s.big || s.amph });
    G.pools.push({ x: s.tx, y: s.ty, r, t: 0, life: s.amph ? 4.2 : 3.2, by: h }); if (s.amph) { G.shake = Math.max(G.shake, 4); FX.burst(s.tx, s.ty, 4, 14, ['#c06a3c', '#e8a070', '#7a3a1c'], 110, { g: 320 }); }
    FX.play('splash', { x: s.tx, y: s.ty, r: r + 4, b: s.big ? 1 : 0, p: (Game.patOf && Game.patOf(h, s.slot || 'ataque')) || '' }); G.shake = Math.max(G.shake, 2);
  }
  /* Arquera: tiro rápido, carga para flecha que atraviesa */
  function archAttack(a) {
    const run = running(a);
    if (!run && busy(a) && a.anim !== 'hurt' && a.anim !== 'charge') { if (a.at > 0.55) a.buffer = true; return; }
    if (a.reloadT > 0) { a.buffer = true; return; }
    const t = nearestFoe(a, 260, true) || nearestFoe(a, 160);
    a.tgt = t; if (t) a.face = Math.sign(t.x - a.x) || a.face; a.power = 9; a.buffer = false; a.pierce = false;
    if (run) { a.dash = 0; a.power = 13; a.crit = true; play(a, 'shoot'); a.at = 0.6; return; }
    a.crit = false; play(a, 'shoot'); a.holdT = 0;
  }
  function releaseArrow(a) {
    const w = wpn(a), tgt = a.tgt && a.tgt.state !== 'die' ? a.tgt : null;
    const sx = a.x + a.face * 14, sy = a.y - 34;
    const tx = tgt ? tgt.x + (tgt.vx || 0) * 0.12 : a.x + a.face * 200, ty = tgt ? tgt.y - 22 : sy;
    const ang = Math.atan2(ty - sy, tx - sx), sp = (a.pierce ? 560 : 430) * (w === 'largo' ? 1.25 : w === 'ballesta' ? 1.45 : 1);
    const shot = (an, power, extra) => G.shots.push(Object.assign({ k: 'arrow', x: sx, y: sy, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, life: w === 'largo' ? 1.1 : 0.9, power, from: a, px: sx, py: sy, crit: a.crit, pierce: a.pierce, hitSet: new Set(), slot: a.vault ? 'pareja' : 'ataque' }, extra || {}));
    if (w === 'escita') { const n = a.pierce ? 5 : 3; for (let i = 0; i < n; i++) shot(ang + (i - (n - 1) / 2) * (a.pierce ? 0.09 : 0.12), a.power * (a.pierce ? 0.45 : 0.55)); }
    else if (w === 'ballesta') { shot(ang, a.power * 1.55, { bolt: true, kb: 160 }); a.bolts = (a.bolts || 0) + 1;
      if (a.bolts >= 3) { a.bolts = 0; a.reloadT = 0.75; FX.text(a.x, a.y - 70, 'RECARGA', '#d8e6f0'); } }
    else if (w === 'largo') shot(ang, a.power * (a.pierce ? 1.3 : 1.25), { pierceN: a.pierce ? 0 : 1 });
    else shot(ang, a.power);
    if (a.pierce) { G.shake = Math.max(G.shake, 2.5); FX.add({ k: 'ring', x: sx, y: a.y, r0: 2, r1: 18, w: 2, col: 'rgba(200,240,255,A)', life: 0.2 }); }
  }
  /* ---------- especiales ---------- */
  function special(h) {
    if (h.sp > 0 || h.down || G.asc) return;
    if (Game.onEvent) later(0.05, () => { if (h.sp > 0) Game.onEvent('especial', h); });
    if (h.kind === 'guard') { h.block = 1.1; play(h, 'block'); h.sp = SPCD.guard; FX.text(h.x, h.y - 72, 'MURO DE ESCUDO', '#ffe39a'); }
    else if (h.kind === 'arch') { const c = bestCluster(h, 240) || nearestFoe(h, 240); if (!c) { FX.text(h.x, h.y - 66, 'SIN BLANCO', '#bfe8ff'); return; }
      play(h, 'rain'); h.face = Math.sign(c.x - h.x) || h.face; h.sp = SPCD.arch; const cx = c.x, cy = c.y;
      const rp = Game.patOf ? Game.patOf(h, 'especial') : null; FX.play('volley', { x: cx, y: cy, r: 40, p: rp || '' });
      for (let i = 0; i < 14; i++) later(0.35 + i * 0.07, () => { const x = cx + rr(-38, 38), y = cy + rr(-16, 16); G.shots.push({ k: 'rain', x, y, z: 120, vz: -520, from: h, p: rp }); }); }
    else if (h.kind === 'alch') { play(h, 'brew'); h.sp = SPCD.alch; G.calderos = (G.calderos || 0) + 1; G.cauldrons.push({ x: h.x + h.face * 14, y: h.y + 2, t: 0, life: 5, by: h, cura: G.demo || G.duel ? 1 : CURA[Math.min(CURA.length, G.calderos) - 1] }); FX.text(h.x, h.y - 70, 'CALDERO', '#9fffc0'); }
    else if (h.kind === 'dancer') { play(h, 'whirl'); h.sp = SPCD.dancer; h.whirlT = 0; h.inv = Math.max(h.inv, 0.3); FX.text(h.x, h.y - 70, 'TORBELLINO', '#ffe0b0'); }
    if (h.sp > 0 && Game.spcdMod) h.sp *= Game.spcdMod(h); // los guantes acortan la espera
  }
  /* ---------- técnica de pareja ---------- */
  function pareja(h) {
    const o = G.heroes[1 - h.id]; if (h.down || G.asc) return;
    if (Game.parejaHook && Game.parejaHook(h)) return;
    if (G.lazo >= 100) { if (G.ascReq && G.ascReq.by !== h.id) { G.ascReq = null; ascension(); } else if (!G.ascReq) { G.ascReq = { by: h.id, t: 2 }; FX.text(h.x, h.y - 80, '¡ASCENSIÓN! · PAREJA PARA CONFIRMAR', '#ffe9a8'); } return; }
    if (Game.onEvent) later(0.3, () => Game.onEvent('pareja', h));
    const near = !o.down && dist(h, o) < 90;
    const call = () => { if (G.ctrl[o.id] === 'ai' && !o.down) o.goTo = { x: h.x - h.face * 30, y: h.y + 6, t: 1.4 }; FX.text(h.x, h.y - 66, '¡VEN!', h.P.hex); };
    if (h.kind === 'guard') { if (!near) return call(); o.vault = { t: 0 }; h.block = 0.8; play(h, 'block'); FX.text((h.x + o.x) / 2, Math.min(h.y, o.y) - 72, 'SALTO DESDE EL ESCUDO', '#bfe8ff'); addLazo(10); }
    else if (h.kind === 'arch') { const t = nearestFoe(h, 260); if (!t) return; play(h, 'mark'); t.mark = 8; t.markBy = h.id; FX.text(t.x, t.y - 70, '¡MARCADO!', '#ff8a6a'); addLazo(6); }
    else if (h.kind === 'alch') { if (o.down || dist(h, o) > 150) return call(); play(h, 'a2'); h.hit = true;
      G.shots.push({ k: 'crystal', x: h.x, y: h.y, z: 30, x0: h.x, y0: h.y, tx: o.x, ty: o.y, t: 0, T: 0.4, from: h, to: o }); addLazo(6); }
    else if (h.kind === 'dancer') { if (!near) return call(); const c = bestCluster(h, 260); if (!c) return;
      h.fly = { t: 0, T: 0.5, x0: h.x, y0: h.y, x1: c.x, y1: c.y }; play(h, 'a3'); h.inv = 0.8; FX.text(h.x, h.y - 72, '¡AL GRUPO!', '#ffe0b0'); addLazo(10); }
  }
  function ascension() { if (G.asc) return; G.lazo = 100; G.asc = { t: 0, hit: false }; }
  function dodge(h, dx, dy) {
    if (h.dashCd > 0 || h.down || h.fly) return; let l = Math.hypot(dx, dy); if (l < 0.2) { dx = h.face; dy = 0; l = 1; }
    const dm = Game.dodgeMod ? Game.dodgeMod(h) : 1;
    h.dash = 0.17; h.dashCd = 0.32 / dm; h.inv = Math.max(h.inv, 0.26); h.vx = dx / l * 340 * dm; h.vy = dy / l * 250 * dm; if (Math.abs(dx) > 0.2) h.face = Math.sign(dx); h.buffer = false;
    if (G.room && G.room.id === 'cima' && !h.vault) { h.dash = 0.26; h.leap = 0.44; h.inv = Math.max(h.inv, 0.4); } // la Cima: gravedad baja, la rodada es un salto largo
    play(h, 'roll'); FX.burst(h.x, h.y, 2, 6, ['#e8d8b0', '#c8b890'], 40, { g: 200 }); if (Game.onEvent) Game.onEvent('esquive', h);
  }
  /* ---------- botones: quién = 0 J1, 1 J2 ---------- */
  function press(id, who) {
    if (G.asc && G.ctrl[who] === 'human' && G.asc.t > 0.25 && G.asc.t < 1.1) { G.asc.t = 1.1; return; } // la Ascensión se puede saltar
    if (G.fin) { if (id === 'ataque' && typeof Final !== 'undefined') Final.tap(); return; } // el final: solo saltar y volver
    const h = G.heroes[who]; if (!h || G.asc || h.down || h.fall || G.ctrl[who] !== 'human' || (G.trans && G.trans.ph) || (G.duel && G.duel.ph !== 'pelea')) return;
    const inp = Input.p[who];
    if (id === 'ataque' && Game.interact && Game.interact(h)) return; // cerca de algo que se usa (comprar, abrir, liberar…)
    if (id === 'ataque') attack(h); else if (id === 'especial') special(h); else if (id === 'esquive') dodge(h, inp.mx, inp.my); else if (id === 'pareja') pareja(h);
  }
  function release(id, who) { // soltar ataque: la Arquera dispara la flecha cargada
    const h = G.heroes[who]; if (!h || id !== 'ataque') return;
    if (h.kind === 'arch' && h.anim === 'charge') { h.pierce = true; h.power = 22; h.anim = 'shoot'; h.at = 0.62; h.hit = false; }
  }

  /* ---------- la máquina como compañero ---------- */
  function ai(h, sim) {
    const o = G.heroes[1 - h.id], R = G.room, [, , , y1] = R.bounds;
    if (h.goTo) { let ax = h.goTo.x - h.x, ay = h.goTo.y - h.y; const l = Math.hypot(ax, ay); h.goTo.t -= sim; if (l < 8 || h.goTo.t < 0) h.goTo = null; return l > 6 ? [ax / l, ay / l] : [0, 0]; }
    if (Game.aiNav) { const w = Game.aiNav(h, o, sim); if (w) return w; } // salas con reglas propias (la quebrada del Amaru: puentes, sogas, orillas)
    for (const z of G.hazards || []) if (z.k === 'estalla' && !z.boom && Math.hypot(h.x - z.x, (h.y - z.y) * 1.6) < z.r + 12) { const a = Math.atan2(h.y - z.y, h.x - z.x); return [Math.cos(a) || 1, Math.sin(a)]; } // (se aparta de la que va a estallar)
    if (o.down) { const l = dist(h, o); return l > 14 ? [(o.x - h.x) / l, (o.y - h.y) / l] : [0, 0]; }
    let e = nearestFoe(h); if (e) { const g = G.foes.find(q => q.br === 'guia' && q.state !== 'die' && q.state !== 'enter'); if (g && dist(g, h) < 190) e = g; } // (primero la guía)
    if (!e && Game.aiIdle) { const w = Game.aiIdle(h, o); if (w) return w; }
    if (!e) { const tx = R.RW / 2 + (h.id ? 40 : -40), ty = y1 - 70, ax = (tx - h.x) / 60, ay = (ty - h.y) / 60; return Math.hypot(ax, ay) < 0.2 ? [0, 0] : [ax, ay]; }
    const wp = wpn(h), d = dist(e, h), melee = (h.kind === 'guard' || h.kind === 'dancer' || wp === 'incensario') && wp !== 'chakram'; // (cada arma a su distancia)
    h.aiCd -= sim;
    if (h.sp <= 0 && !busy(h)) {
      if (h.kind === 'guard' && G.foes.some(f => f.state === 'wind' && dist(f, h) < 60)) { h.face = Math.sign(e.x - h.x) || h.face; special(h); }
      else if (h.kind === 'arch' && live().length >= 2) special(h);
      else if (h.kind === 'alch' && (h.hp < 0.7 || o.hp < 0.6)) special(h);
      else if (h.kind === 'dancer' && crowd(h.x, h.y, 50).length >= 2) special(h);
    }
    if (melee) {
      const reach = wp === 'urumi' ? 58 : wp === 'alabarda' ? 44 : wp === 'incensario' ? 30 : h.kind === 'dancer' ? 28 : 36;
      let ax = e.x - Math.sign(e.x - h.x || 1) * reach - h.x, ay = (e.y - h.y) * 1.4; const l = Math.hypot(ax, ay); if (l > 8) { ax /= l; ay /= l; } else ax = ay = 0;
      if (d < reach + 22 && Math.abs(e.y - h.y) < 16 && !busy(h) && h.aiCd <= 0) { h.face = Math.sign(e.x - h.x) || h.face; attack(h); h.aiCd = 0.05; }
      if (busy(h) && /^a\d/.test(h.anim) && h.at > 0.5 && h.combo < 3 && d < reach + 24) attack(h);
      return [ax, ay];
    }
    const away = Math.atan2(h.y - e.y, h.x - e.x), want = wp === 'chakram' ? 86 : wp === 'cerbatana' ? 130 : h.kind === 'alch' ? 100 : 120;
    let ax = Math.cos(away) * (want - d) / 50, ay = Math.sin(away) * (want - d) / 50 + (o.y + 14 - h.y) / 160;
    const dg = dist(h, o); if (dg > 150) { ax += (o.x - h.x) / dg; ay += (o.y - h.y) / dg; }
    const l = Math.hypot(ax, ay); if (l > 1) { ax /= l; ay /= l; } if (l < 0.18) ax = ay = 0;
    if (!busy(h)) h.face = Math.sign(e.x - h.x) || h.face;
    if (h.aiCd <= 0 && d < (wp === 'chakram' ? 150 : wp === 'cerbatana' ? 230 : h.kind === 'alch' ? 170 : 240) && !busy(h)) { attack(h); h.aiCd = wp === 'chakram' ? 0.5 : h.kind === 'alch' ? 0.75 : 0.85; }
    return [ax, ay];
  }

  // si quiere caminar y no avanza (una jaula, un altar o un pilar en medio), le da la vuelta: nunca se queda empujando
  function rodea(h, ix, iy, sim) {
    const q = Math.hypot(ix, iy), m = Math.hypot(h.x - (h.ax0 == null ? h.x : h.ax0), h.y - (h.ay0 == null ? h.y : h.ay0)); h.ax0 = h.x; h.ay0 = h.y;
    if (q > 0.5 && !busy(h) && m < SPEED[h.kind] * sim * 0.35) h.trab = (h.trab || 0) + sim; else h.trab = Math.max(0, (h.trab || 0) - sim * 2);
    if (h.trab > 0.22 && !(h.rodT > 0)) { h.rodT = 0.55; h.trab = 0; h.rodS = h.rodS === 1 ? -1 : 1; }
    if (h.rodT > 0) { h.rodT -= sim; const a = h.rodS * 1.35, c = Math.cos(a), s = Math.sin(a); return [ix * c - iy * s, ix * s + iy * c]; }
    return [ix, iy];
  }

  /* ---------- actualización ---------- */
  function update(real) {
    G.time += real; if (G.floor && !G.demo && !G.fin) G.playT = (G.playT || 0) + real; // (el tiempo de juego de la partida: lo dicen los créditos)
    let dt = real;
    if (G.asc) { const A = G.asc; A.t += real;
      if (A.t > 1.15 && !A.hit) { A.hit = true; G.shake = 10; const c = mid();
        for (const e of G.foes) if (e.state !== 'die' && !e.inert) { if (e.boss) { damage(e, e.max * 0.15, c, 0, { big: true, noCrit: true, col: '#ffe9a8' }); if (e.hp > 0 && e.state !== 'enter') { e.state = 'stun'; e.t = 0; e.at = 0; e.stunT = 2.2; } } else { e.hp = 1; damage(e, 99, c, 260, { big: true, col: '#ffe9a8' }); } }
        for (const h of G.heroes) if (h.down) { h.down = false; h.hp = 0.5; h.anim = 'idle'; }
        if (G.hazards) G.hazards = G.hazards.filter(z => !['plate', 'ask', 'cone', 'aim', 'seal', 'abr', 'alunge', 'aball', 'aspk', 'lline', 'lice', 'splume', 'sline', 'qslam', 'qecho', 'srock', 'scur'].includes(z.k));
        FX.add({ k: 'ring', x: c.x, y: c.y, r0: 10, r1: 300, w: 10, col: 'rgba(255,240,200,A)', life: 0.7 });
        FX.burst(c.x, c.y, 30, 50, ['#fff2c0', '#ffd27a', '#9fd8ff'], 220, { add: true, g: 60 }); }
      if (A.t > 2.7) { G.asc = null; G.lazo = 0; } }
    if (G.hitStop > 0) { G.hitStop -= real; dt = 0; }
    if (G.slow > 0) G.slow -= real;
    const sim = G.asc ? dt * (G.asc.t < 1.15 ? 0.15 : 0.5) : G.slow > 0 ? dt * 0.3 : dt;
    G.shake = Math.max(0, G.shake - real * 22); if (G.flash > 0) G.flash -= real;
    for (const i of [0, 1]) if (G.hurtFlash[i] > 0) G.hurtFlash[i] -= real;
    if (G.poolFlash) { G.poolFlash.t -= real; if (G.poolFlash.t <= 0) G.poolFlash = null; }
    for (const t of timers) t.t -= sim; const due = timers.filter(t => t.t <= 0); timers = timers.filter(t => t.t > 0); due.forEach(t => t.fn());
    if (G.banner) { G.banner.t += real; if (G.banner.t > G.banner.life) G.banner = null; }
    if (G.ascReq) { G.ascReq.t -= real; const o = G.heroes[1 - G.ascReq.by]; if (G.ctrl[o.id] === 'ai' && G.ascReq.t < 1.6) { G.ascReq = null; ascension(); } else if (G.ascReq.t <= 0) G.ascReq = null; }
    const R = G.room, [x0, x1, y0, y1] = R.bounds;
    // --- héroes
    for (const h of G.heroes) {
      if (h.down) { reviveStep(h, sim); continue; }
      let ix = 0, iy = 0;
      if (G.trans && G.trans.ph && Game.transWalk) { [ix, iy] = Game.transWalk(h) || [0, 0]; }
      else if (G.ctrl[h.id] === 'human') { const p = Input.p[h.id]; ix = p.mx; iy = p.my; } else if (!G.asc) { [ix, iy] = ai(h, sim); if (!G.sub) [ix, iy] = rodea(h, ix, iy, sim); }
      if (h.fall || (G.duel && G.duel.ph !== 'pelea')) ix = iy = 0; // cayendo al abismo (o la ronda del duelo no ha empezado)
      if (h.vault) { h.vault.t += sim; const p = h.vault.t / 0.8; h.z = Math.sin(Math.min(1, p) * PI) * 46; ix = iy = 0;
        if (h.vault.t > 0.32 && !h.vault.done) { h.vault.done = true; aerial(h); }
        if (p >= 1) { h.vault = null; h.z = 0; FX.play('slam', { x: h.x, y: h.y, r: 30 }); } }
      if (h.fly) { const F = h.fly; F.t += sim; const p = Math.min(1, F.t / F.T); h.x = lerp(F.x0, F.x1, p); h.y = lerp(F.y0, F.y1, p); h.z = Math.sin(p * PI) * 56; ix = iy = 0;
        if (p >= 1) { h.fly = null; h.z = 0; for (const e of crowd(h.x, h.y, 40)) damage(e, 24, h, 200, { big: true, slot: 'pareja' }); G.shake = 7; FX.play('slam', { x: h.x, y: h.y, r: 50 }); } }
      if (G.hold[h.id] && G.ctrl[h.id] === 'human' && !G.asc) {
        if (h.kind === 'arch' && wpn(h) !== 'ballesta') { if (h.anim === 'shoot' && h.at > 0.4 && !h.hit) { h.holdT = (h.holdT || 0) + sim; if (h.holdT > 0.18) { h.anim = 'charge'; h.at = 0; } } }
        else if (!busy(h) || (/^a\d/.test(h.anim) && h.at > 0.5)) attack(h);
      }
      if (h.anim === 'whirl') { h.whirlT = (h.whirlT || 0) + sim; if (Math.floor(h.whirlT / 0.15) !== Math.floor((h.whirlT - sim) / 0.15)) for (const e of crowd(h.x, h.y, 34)) damage(e, 6, h, 60, { tiny: true, slot: 'especial' }); }
      heroStep(h, ix, iy, sim, SPEED[h.kind] * (h.anim === 'whirl' ? 0.8 : 1) * (Game.heroSpd ? Game.heroSpd(h) : 1));
      if (h.crystal > 0) h.crystal -= sim;
    }
    const [g, a] = G.heroes;
    const dh = dist(g, a); if (dh > 300 && !G.duel && !g.down && !a.down && !G.trans) { const k = (dh - 300) * 0.03; a.x += (g.x - a.x) / dh * k; a.y += (g.y - a.y) / dh * k; }
    // cosas sólidas de la sala (puesto del mercader, altar, fuente, cofres…): nadie las atraviesa
    if (R.solids && R.solids.length) for (const b of G.heroes.concat(G.foes)) { if (b.down || b.fly || b.fall || b.boss || b.state === 'die') continue;
      for (const S of R.solids) if (b.x > S.x0 && b.x < S.x1 && b.y > S.y0 && b.y < S.y1) { const l = b.x - S.x0, r2 = S.x1 - b.x, t = b.y - S.y0, d2 = S.y1 - b.y, m = Math.min(l, r2, t * 1.6, d2 * 1.6);
        if (m === l) b.x = S.x0; else if (m === r2) b.x = S.x1; else if (m === t * 1.6) b.y = S.y0; else b.y = S.y1; } }
    for (const h of G.heroes) { const tb = G.trans && G.trans.ph && Game.transBounds ? Game.transBounds(h) : null;
      if (tb) { h.x = clamp(h.x, tb[0], tb[1]); h.y = clamp(h.y, tb[2], tb[3]); } else { h.x = clamp(h.x, x0, x1); h.y = clamp(h.y, y0, y1); if (R.oct) esquinas(h, R.oct); } if (h.hurt > 0) h.hurt -= real; if (h.inv > 0) h.inv -= sim; if (h.sp > 0) h.sp -= sim; if (h.dashCd > 0) h.dashCd -= sim; }
    if (g.down && a.down && !G.wipe && !G.duel) { G.wipe = 2.5; G.banner = { s: 'CAYERON LOS DOS', t: 0, life: 2.4 }; if (G.floor && !G.demo && typeof Llamas !== 'undefined') Llamas.alCaer(); }
    if (G.wipe) { G.wipe -= real; if (G.wipe <= 0) { G.wipe = 0; for (const h of G.heroes) { h.down = false; h.hp = 1; h.anim = 'idle'; } G.foes = []; if (G.floor) { if (Game.onWipe) Game.onWipe(); else enterRoom(G.floor.idx); } else { G.wave = 0; nextWave(1); } } }
    // --- criaturas y oleadas
    for (const e of G.foes) foeStep(e, sim, real);
    G.waveT -= sim;
    if (G.queue.length && G.waveT <= 0 && G.foes.filter(e => e.state !== 'die').length < (typeof Bravas !== 'undefined' ? Bravas.juntas() : 6)) { spawn(G.queue.shift()); G.waveT = rr(0.25, 0.7); }
    if (G.floor) floorStep(real);
    else { if (!G.queue.length && !G.foes.length && !G.clearT) { G.clearT = 2.2; G.banner = { s: '¡SALA DESPEJADA!', t: 0, life: 2 }; addLazo(8); }
      if (G.clearT) { G.clearT -= real; if (G.clearT <= 0) { G.clearT = 0; nextWave(0.5); } } }
    const bodies = G.heroes.filter(h => !h.down && !h.fly && !h.vault).concat(G.foes.filter(e => e.state !== 'die'));
    for (let i = 0; i < bodies.length; i++) for (let j = i + 1; j < bodies.length; j++) { const p = bodies[i], q = bodies[j], m = p.r + q.r;
      const dx = q.x - p.x, dy = (q.y - p.y) * 1.8, d = Math.hypot(dx, dy); if (d > 0 && d < m) { const k = (m - d) / d * 0.5; p.x -= dx * k * 0.5; q.x += dx * k * 0.5; p.y -= dy * k * 0.25; q.y += dy * k * 0.25; } }
    G.foes = G.foes.filter(e => !(e.state === 'die' && e.t > (e.boss ? 3.2 : 0.45)));
    shotsStep(sim); if (G.hazards) { Boss.update(sim); EsfingeJefe.update(sim); NagaJefe.update(sim); AmaruJefe.update(sim); LoboJefe.update(sim); SimurghJefe.update(sim); ArqJefe.update(sim); } if (G.sub) Subida.update(sim, real); if (G.floor && Game.roomStep) Game.roomStep(sim, real);
    // charcos y caldero
    for (const p of G.pools) { p.t += sim; if (Math.floor(p.t / 0.4) !== Math.floor((p.t - sim) / 0.4)) for (const e of crowd(p.x, p.y, p.r)) { if (!ajena(e, p.by)) continue; if (p.k === 'smoke') { damage(e, 2, p.by, 0, { tiny: true, noCrit: true, col: '#e0dcf0' }); e.slow = 0.6; if (!e.boss) { e.st = e.st || {}; e.st.cegado = Math.max(e.st.cegado || 0, 0.9); } } else { damage(e, 3, p.by, 0, { tiny: true, noCrit: true, col: '#b8ffcf' }); e.slow = 0.5; } } }
    G.pools = G.pools.filter(p => p.t < p.life);
    for (const c of G.cauldrons) { c.t += sim; for (const h of G.heroes) if (!h.down && dist(h, c) < 44 && !(G.duel && c.by !== h)) h.hp = Math.min(1, h.hp + sim * (G.duel ? 0.035 : 0.085 * (c.cura == null ? 1 : c.cura))); }
    G.cauldrons = G.cauldrons.filter(c => c.t < c.life);
    lootStep(sim);
    addLazo(real * (G.demo ? 1.5 : 0.2)); G.autoAsc -= real;
    if (G.lazo >= 100 && !G.asc && G.demo && G.autoAsc < 0) { ascension(); G.autoAsc = 22; }
    cosmetic(real, sim);
    FX.update(real);
  }
  /* lo que solo se ve (polvo, chispas de los braseros, estelas, burbujas del caldero): cada aparato lo hace por su cuenta,
     también el remoto en línea (no viaja por la red) */
  function cosmetic(real, sim) {
    const R = G.room;
    for (const c of G.cauldrons) { for (const h of G.heroes) if (!h.down && dist(h, c) < 44 && Math.random() < 0.15) FX.cpart({ x: h.x + rr(-6, 6), y: h.y, z: rr(10, 40), vx: 0, vy: 0, vz: 30, g: 0, life: 0.6, col: '#9fffc0', add: true, floor: false, drag: 1 });
      if (Math.random() < 0.4) FX.cpart({ x: c.x + rr(-4, 4), y: c.y, z: 12, vx: rr(-4, 4), vy: 0, vz: rr(14, 30), g: 0, life: rr(0.6, 1.2), col: pick(['#9fffc0', '#e0ffe8', '#5fd890']), add: true, floor: false, drag: 1 }); }
    for (const h of G.heroes) if ((h.dash > 0 || h.fly) && sim > 0 && Math.random() < 0.7) G.ghosts.push({ x: h.x, y: h.y, z: h.z, h, anim: h.anim, at: h.at, face: h.face, t: 0 });
    for (const o of G.ghosts) o.t += real; G.ghosts = G.ghosts.filter(o => o.t < 0.25);
    if (Math.random() < 0.25) FX.cpart({ x: rr(R.bounds[0], R.bounds[1]), y: rr(R.bounds[2], R.bounds[3]), z: rr(10, 60), vx: rr(-3, 3), vy: 0, vz: rr(2, 6), g: 0, life: rr(2, 4), col: '#fff0c0', add: true, size: 1, floor: false, drag: 1 });
    for (const p of R.props) if (p.fire && Math.random() < 0.3) FX.cpart({ x: p.x + rr(-3, 3), y: p.y, z: 30, vx: rr(-6, 6), vy: 0, vz: rr(18, 40), g: -10, life: rr(0.5, 1), col: pick(p.star ? ['#9fb8ff', '#e0e8ff', '#ffffff'] : ['#ffb040', '#ff7a20', '#ffe080']), add: true, size: 1, floor: false, drag: 0.98 });
    // vida del lugar: pétalos en Babilonia, arena que sopla en Egipto, hojas que caen y luciérnagas en Angkor
    const wid = R.id, X = () => rr(R.bounds[0], R.bounds[1]), Y = () => rr(R.bounds[2], R.bounds[3]);
    if (wid === 'babilonia' && Math.random() < 0.05) FX.cpart({ x: X(), y: Y() - 40, z: rr(60, 110), vx: rr(8, 20), vy: rr(2, 6), vz: -rr(8, 16), g: 0, life: rr(3, 5), col: pick(['#e690b6', '#f4b8d0', '#ffffff']), floor: true, drag: 1 });
    if (wid === 'egipto' && Math.random() < 0.35) FX.cpart({ x: R.bounds[0] - 10, y: Y(), z: rr(0, 30), vx: rr(60, 120), vy: rr(-4, 4), vz: rr(-4, 4), g: 0, life: rr(3, 6), col: pick(['rgba(255,226,170,0.7)', 'rgba(230,190,130,0.6)']), streak: Math.random() < 0.3, floor: false, drag: 1 });
    if (wid === 'angkor') {
      if (Math.random() < 0.08) FX.cpart({ x: X(), y: Y() - 30, z: rr(80, 130), vx: rr(-10, 10), vy: rr(0, 6), vz: -rr(10, 22), g: 0, life: rr(4, 7), col: pick(['#6f9a3a', '#a8b848', '#c89a40', '#5a7a2a']), size: 2, floor: true, drag: 1 });
      if (Math.random() < 0.06) { const p = (R.pools || [])[Math.floor(Math.random() * Math.max(1, R.pools.length))]; if (p || Math.random() < 0.4) FX.cpart({ x: p ? p.x + rr(-p.rx, p.rx) : X(), y: p ? p.y + rr(-p.ry, p.ry) : Y(), z: rr(8, 40), vx: rr(-8, 8), vy: rr(-4, 4), vz: rr(-4, 6), g: 0, life: rr(1.5, 3), col: '#d8ff8a', add: true, floor: false, drag: 0.99 }); }
    }
    if (typeof Poderes !== 'undefined') Poderes.cosmetic(real);
    if (G.sub && Subida.cosmetic) Subida.cosmetic(real, sim);
    if (G.fin && typeof Final !== 'undefined') Final.tick(real);
    if (typeof Torre !== 'undefined') { Torre.cosmetic(real); Torre.mapTick(real); }
    if (typeof Bravas !== 'undefined') Bravas.cosmetic();
    if (typeof EsfingeJefe !== 'undefined') EsfingeJefe.cosmetic();
    if (typeof NagaJefe !== 'undefined') NagaJefe.cosmetic();
    if (typeof AmaruJefe !== 'undefined') AmaruJefe.cosmetic();
    if (typeof LoboJefe !== 'undefined') LoboJefe.cosmetic();
    if (typeof SimurghJefe !== 'undefined') SimurghJefe.cosmetic();
    if (typeof ArqJefe !== 'undefined') ArqJefe.cosmetic();
  }
  /* golpe desde el aire tras el salto del escudo, según el oficio del que salta */
  function aerial(h) {
    const ts = live().slice(0, 3);
    if (h.kind === 'arch') ts.forEach((e, i) => later(i * 0.07, () => { if (e.state !== 'die') { h.tgt = e; h.power = 14; h.crit = true; releaseArrow(h); } }));
    else if (h.kind === 'alch') ts.forEach((e, i) => later(i * 0.08, () => G.shots.push({ k: 'flask', x: h.x, y: h.y, z: 50, x0: h.x, y0: h.y, tx: e.x, ty: e.y, t: 0, T: 0.35, from: h, big: true, slot: 'pareja' })));
    else { const c = bestCluster(h, 200); if (c) h.fly = { t: 0, T: 0.35, x0: h.x, y0: h.y, x1: c.x, y1: c.y }; h.vault = null; h.z = 40; }
  }
  function shotsStep(sim) {
    const R = G.room;
    for (const s of G.shots) {
      if (s.k === 'arrow') { s.px = s.x; s.py = s.y; s.x += s.vx * sim; s.y += s.vy * sim; s.life -= sim;
        if (sim > 0) FX.cadd({ k: 'trail', x0: s.px, y0: s.py, x1: s.x, y1: s.y, life: s.pierce ? 0.25 : 0.12 });
        for (const e of G.foes) if (e.state !== 'die' && e.state !== 'enter' && blanco(e, s.from) && !s.hitSet.has(e) && Math.hypot(e.x - s.x, (e.y - 22) - s.y) < e.r + 4) {
          damage(e, s.power, s.from, s.kb || (s.pierce ? 120 : 70), { crit: s.crit, big: s.pierce || s.bolt, slot: s.slot }); s.hitSet.add(e); if (s.pierceN > 0) { s.pierceN--; s.keep = true; } else s.keep = false; FX.burst(s.x, s.y, 0, 5, ['#d8f0ff', '#ffffff'], 60, { add: true, g: 0, floor: false }); if (!s.pierce && !s.keep) { s.life = 0; break; } }
        if (s.x < 0 || s.x > R.RW || s.y < 0 || s.y > R.RH) s.life = 0; }
      else if (s.k === 'flask' || s.k === 'crystal') { s.t += sim; const p = Math.min(1, s.t / s.T); s.x = lerp(s.x0, s.tx, p); s.y = lerp(s.y0, s.ty, p); s.z = 30 * (1 - p) + Math.sin(p * PI) * 46; s.rot = (s.rot || 0) + sim * 16;
        if (p >= 1) { s.life = 0; if (s.k === 'flask') splash(s); else { const o = s.to; if (!o.down) { o.crystal = 8; FX.text(o.x, o.y - 70, '¡CUBIERTO DE CRISTAL!', '#bfefff'); FX.burst(o.x, o.y, 20, 16, ['#bfefff', '#ffffff'], 70, { add: true, g: 60 }); } } } else s.life = 1; }
      else if (s.k === 'dart') { s.px = s.x; s.py = s.y; s.x += s.vx * sim; s.y += s.vy * sim; s.life -= sim; if (sim > 0) FX.cadd({ k: 'trail', x0: s.px, y0: s.py, x1: s.x, y1: s.y, life: 0.08 });
        for (const e of G.foes) if (e.state !== 'die' && e.state !== 'enter' && blanco(e, s.from) && !s.hitSet.has(e) && Math.hypot(e.x - s.x, (e.y - 22) - s.y) < e.r + 3) {
          damage(e, s.power, s.from, 30, { slot: s.slot, col: '#c8ff9a' }); s.hitSet.add(e); if (typeof Dones !== 'undefined') Dones.apply(e, 'envenenado', s.from); FX.burst(s.x, s.y, 0, 4, ['#a8ff70', '#ffffff'], 40, { add: true, g: 0, floor: false }); s.life = 0; break; }
        if (s.x < 0 || s.x > R.RW || s.y < 0 || s.y > R.RH) s.life = 0; }
      else if (s.k === 'ring') { s.t += sim; s.rot = (s.rot || 0) + sim * 22; const h = s.from;
        if (!s.back && s.t > s.T) { s.back = true; s.hitSet = new Set(); }
        if (s.back) { const dx = h.x - s.x, dy = (h.y - 24) - s.y, l = Math.hypot(dx, dy) || 1, sp = 460 + s.t * 120; s.vx = dx / l * sp; s.vy = dy / l * sp; if (l < 14 || h.down) { s.life = 0; continue; } }
        s.x += s.vx * sim; s.y += s.vy * sim; s.life -= sim;
        for (const e of G.foes) if (e.state !== 'die' && e.state !== 'enter' && blanco(e, s.from) && !s.hitSet.has(e) && Math.hypot(e.x - s.x, (e.y - 22) - s.y) < e.r + 8) {
          damage(e, s.power, h, 70, { slot: 'ataque' }); s.hitSet.add(e); FX.burst(s.x, s.y, 0, 6, ['#e8f4ff', '#ffffff', '#ffd27a'], 70, { add: true, g: 0, floor: false }); } }
      else if (s.k === 'gust') { s.x += s.vx * sim; s.y += s.vy * sim; s.life -= sim;
        for (const e of G.foes) if (e.state !== 'die' && e.state !== 'enter' && blanco(e, s.from) && !s.hitSet.has(e) && Math.abs(e.x - s.x) < e.r + 10 && Math.abs(e.y - s.y) < 16 + e.r * 0.4) {
          s.hitSet.add(e); damage(e, s.power, s.from, 0, { tiny: true, slot: 'ataque', col: '#e8f4ff' }); if (!e.boss) { const km = brute(e) ? 0.4 : 1; e.vx += Math.sign(s.vx) * 260 * km; } } }
      else if (s.k === 'rain') { s.z += s.vz * sim; if (s.z <= 0) { s.life = 0; for (const e of crowd(s.x, s.y, 12)) damage(e, 7, s.from, 30, { tiny: true, slot: 'especial' }); FX.play('rainhit', { x: s.x, y: s.y, p: s.p || '' }); } else s.life = 1; }
    }
    G.shots = G.shots.filter(s => s.life > 0);
  }
  function lootStep(sim) {
    for (const l of G.loot) { l.t += sim; l.z += l.vz * sim; l.vz -= 300 * sim; if (l.z < 0) { l.z = 0; l.vz = Math.abs(l.vz) > 30 ? -l.vz * 0.4 : 0; }
      if (l.t > 1.1) { const hs = G.heroes.filter(h => !h.down); if (!hs.length) continue; const h = hs.length > 1 && dist(l, hs[1]) < dist(l, hs[0]) ? hs[1] : hs[0]; const k = Math.min(1, sim * 7); l.x += (h.x - l.x) * k; l.y += (h.y - l.y) * k;
        if (dist(l, h) < 8 && !l.got) { l.got = true; if (l.kind === 'part') G.parts++; else G.gold += 3; FX.text(h.x, h.y - 66, l.kind === 'part' ? '+1 PARTE' : '+3 ORO', l.kind === 'part' ? '#d9b8ff' : '#ffd767'); FX.play('pick', { x: h.x, y: h.y, k: l.kind === 'part' ? 1 : 0 }); } } }
    G.loot = G.loot.filter(l => !l.got);
  }
  function reviveStep(h, sim) {
    if (G.duel) return; // (en el duelo nadie levanta al que cayó: se acabó la ronda)
    const o = G.heroes[1 - h.id];
    if (!o.down && dist(o, h) < 26) { h.revive += sim / Math.min(2.8, 1.2 + 0.4 * (h.caeSala || 1)); if (Math.random() < 0.3) FX.cpart({ x: h.x + rr(-8, 8), y: h.y, z: 2, vx: 0, vy: 0, vz: rr(20, 40), g: 0, life: 0.7, col: o.P.hex, add: true, size: 1, floor: false, drag: 1 }); }
    else h.revive = Math.max(0, h.revive - sim * 0.25);
    if (h.revive >= 1) { h.down = false; h.hp = G.demo ? 0.45 : Math.max(0.2, 0.55 - 0.1 * (h.caeSala || 1)); h.inv = 1.2; h.anim = 'idle'; h.at = 0; FX.text(h.x, h.y - 70, '¡DE PIE!', o.P.hex, true); FX.play('revive', { x: h.x, y: h.y, i: o.id }); addLazo(12); }
  }
  function heroStep(h, ix, iy, dt, spd) {
    const l = Math.hypot(ix, iy); if (l > 1) { ix /= l; iy /= l; }
    const b = busy(h) && h.anim !== 'roll';
    const slow = !b ? 1 : h.anim === 'whirl' ? 1 : h.anim === 'shoot' || h.anim === 'charge' ? 0.45 : h.anim === 'block' ? 0.35 : 0.2;
    let tx = ix * spd * slow, ty = iy * spd * 0.8 * slow;
    if (h.dash > 0) { h.dash -= dt; tx = h.vx; ty = h.vy; if (h.dash <= 0) h.dashEnd = G.time; } else { const k = Math.min(1, dt * (b ? 10 : 24)); h.vx += (tx - h.vx) * k; h.vy += (ty - h.vy) * k; }
    h.x += h.vx * dt; h.y += h.vy * dt;
    if (h.cd > 0) h.cd -= dt; if (h.block > 0) h.block -= dt; if (h.reloadT > 0) h.reloadT -= dt;
    const moving = Math.hypot(h.vx, h.vy) > 12;
    if ((!b || h.anim === 'whirl') && Math.abs(ix) > 0.15 && h.anim !== 'roll') h.face = Math.sign(ix);
    if (busy(h)) {
      h.at += dt / dur(h);
      const hitAt = AHIT[h.kind] && AHIT[h.kind][h.anim];
      if (hitAt && !h.hit && h.at >= hitAt) { h.hit = true; if (h.kind === 'alch') throwFlask(h, h.anim === 'a3'); else resolveMelee(h); }
      if (h.anim === 'shoot' && !h.hit && h.at >= 0.62) { h.hit = true; releaseArrow(h); }
      if (h.anim === 'block' && h.block > 0) h.at = Math.min(h.at, 0.9);
      if (h.at >= 1) { const buf = h.buffer; h.anim = moving ? 'run' : 'idle'; h.at = 0; if (buf) attack(h); }
    } else { const want = moving ? 'run' : 'idle'; if (h.anim !== want) { h.anim = want; h.at = 0; } h.at += dt * (moving ? Math.hypot(h.vx, h.vy) / 70 : 0.9); }
  }
  function foeStep(e, sim, real) {
    const F = FOE[e.kind];
    if (Game.onFoeStep && e.state !== 'die') Game.onFoeStep(e, sim);
    if (e.duel) { if (typeof Arena !== 'undefined') Arena.sombra(e, sim, real); return; }
    if (e.boss) { (e.kind === 'sphinx' ? EsfingeJefe : e.kind === 'naga' || e.kind === 'nhead' ? NagaJefe : e.kind === 'amaru' || e.kind === 'ahead' ? AmaruJefe : e.kind === 'fenrir' ? LoboJefe : e.kind === 'simurgh' ? SimurghJefe : e.kind === 'arq' || e.kind === 'qpil' ? ArqJefe : Boss).step(e, sim * (typeof Bravas !== 'undefined' ? Bravas.ritmo(e) : 1), real); return; }
    e.t += sim; if (e.hurt > 0) e.hurt -= real; e.at += sim; if (e.mark > 0) e.mark -= sim; if (e.slow > 0) e.slow -= sim;
    e.x += e.vx * sim; e.y += e.vy * sim; const k = Math.pow(0.002, sim); e.vx *= k; e.vy *= k;
    if (e.state === 'enter') { e.alpha = clamp(e.t / 0.5, 0, 1); e.anim = 'walk'; if (e.y < G.room.bounds[2] + 30) e.y += 30 * sim; if (e.t > 0.5) { e.state = 'walk'; e.t = 0; } return; }
    if (e.state === 'die') { e.alpha = 1 - e.t / 0.45; return; }
    const hs = G.heroes.filter(h => !h.down && !h.fly); if (!hs.length) { e.anim = 'idle'; return; }
    let tgt = hs.length > 1 ? (dist(e, hs[0]) < dist(e, hs[1]) * 1.2 ? hs[0] : hs[1]) : hs[0]; if (Game.foeTarget) tgt = Game.foeTarget(e, tgt) || tgt; // (la Subida del pasajero: algunas lo buscan a él)
    const d = dist(e, tgt), spd = e.root > 0 ? 0 : F.spd * (e.slow > 0 ? 0.5 : 1) * (e.spdMul || 1);
    if (e.state === 'walk' || e.state === 'idle') {
      e.face = Math.sign(tgt.x - e.x) || e.face;
      // se pone al lado del héroe, a su misma altura (así el golpe sí llega): cada uno se queda del lado por donde viene
      const side = Math.sign(e.x - tgt.x) || -e.face, adx = Math.abs(tgt.x - e.x), ady = Math.abs(tgt.y - e.y), ready = adx <= F.reach && adx > 8 && ady < (brute(e) ? 11 : 15);
      if (!ready) { const kx = tgt.x + side * F.reach * 0.72 - e.x, ky = tgt.y - e.y, l = Math.hypot(kx, ky) || 1; if (l > 2) { e.x += kx / l * spd * sim; e.y += ky / l * spd * 0.85 * sim; } e.anim = 'walk'; }
      else { e.anim = 'idle'; if (e.t > Bravas.pausa(F) && !e.noAtk && Bravas.turno()) { e.state = 'wind'; e.t = 0; e.at = 0; e.face = Math.sign(tgt.x - e.x) || e.face;
        e.tele = { k: 'tele', x: () => e.x + e.face * (brute(e) ? 20 : e.kind === 'scarab' ? 22 : 28), y: () => e.y, r: brute(e) ? 18 : e.kind === 'scarab' ? 16 : 22, life: 9 }; } } }
    else if (e.state === 'wind') { e.anim = 'wind'; if (e.noAtk) { e.state = 'rec'; e.t = 0; removeTele(e); } if (!brute(e)) e.y += clamp(tgt.y - e.y, -36 * sim, 36 * sim); if (e.t > (e.seg ? Bravas.otra(F) : Bravas.aviso(F))) { e.state = 'atk'; e.t = 0; e.at = 0; removeTele(e); if (!brute(e)) { e.vx = e.face * (e.kind === 'scarab' ? 260 : 230); e.vy = (tgt.y - e.y) * 1.2; } } }
    else if (e.state === 'atk') { e.anim = 'atk';
      const hx = e.x + e.face * (brute(e) ? 20 : 22), hy = e.y;
      if (!e.struck && e.t > (brute(e) ? 0.1 : 0.02)) { for (const h of G.heroes) {
          if (Math.hypot(h.x - hx, (h.y - hy) * 1.6) < (brute(e) ? 22 : e.kind === 'scarab' ? 15 : 18)) {
            const wall = G.heroes.find(q => q.kind === 'guard' && q.block > 0 && !q.down && Math.sign(e.x - q.x) === q.face && (q === h || Math.abs(h.y - q.y) < 22 && (h.x - q.x) * q.face < 0 && Math.abs(h.x - q.x) < 50));
            if (wall && !h.down) { e.struck = true; FX.play('blockhit', { x: wall.x + wall.face * 16, y: wall.y, f: wall.face }); FX.text(wall.x, wall.y - 70, '¡BLOQUEO!', '#ffe39a'); e.vx = -e.face * 160; e.state = 'rec'; e.t = -0.4; G.hitStop = 0.06; addLazo(5); break; }
            else if (hurtHero(h, Bravas.fuerza(F), e)) e.struck = true; } }
        if (!e.struck && Game.foeStrike && Game.foeStrike(e, hx, hy, brute(e) ? 22 : e.kind === 'scarab' ? 15 : 18)) e.struck = true;
        if (brute(e) && !e.dust) { e.dust = true; G.shake = Math.max(G.shake, 3); FX.burst(hx, hy, 0, 10, ['#e8d8b0', '#c8a878'], 50, { g: 200 }); FX.add({ k: 'ring', x: hx, y: hy, r0: 3, r1: 22, w: 2, col: 'rgba(255,230,180,A)', life: 0.25 }); } }
      if (e.t > F.atk) { e.state = 'rec'; e.t = 0; e.struck = false; e.dust = false;
        if (e.br === 'doble' && Bravas.repite(e) && !e.noAtk) { e.state = 'wind'; e.at = 0; e.face = Math.sign(tgt.x - e.x) || e.face; e.tele = { k: 'tele', x: () => e.x + e.face * (brute(e) ? 20 : 28), y: () => e.y, r: brute(e) ? 18 : 22, life: 9 }; } } } // (la furiosa pega otra vez enseguida)
    else if (e.state === 'rec') { e.anim = 'idle'; if (e.t > Bravas.repone()) { e.state = 'walk'; e.t = 0; e.struck = false; } }
    const [x0, x1, y0, y1] = G.room.bounds; e.x = clamp(e.x, x0 - 4, x1 + 4); e.y = clamp(e.y, y0 - 8, y1);
  }
  /* ---------- la torre: salas, puertas y recompensas ---------- */
  const WORLDS = ['babilonia', 'egipto', 'angkor', 'andes', 'norte', 'persia', 'cima']; // un mundo por piso; la Cima es el último
  const REWARDS = { don: 'DON', oro: 'ORO', salud: 'SALUD', equipo: 'EQUIPO', jefe: 'JEFE', subida: 'LA SUBIDA' };
  function floorPlan(n, seed) {
    if (n >= 90 && typeof Arena !== 'undefined') return Arena.plan(n, seed); // (90 en adelante: los lugares del duelo)
    const world = WORLDS[Math.min(n, WORLDS.length) - 1];
    if (typeof Torre !== 'undefined') return Torre.plan(n, world, seed);
    return { n, world, idx: 0, seq: [{ kind: 'camp' }, { kind: 'fight', lvl: 1 }, { kind: 'fight', lvl: 2 }, { kind: 'fight', lvl: 3, doors: 1 }, { kind: 'boss' }, { kind: 'subida' }] };
  }
  // oleadas por nivel de sala con las criaturas del mundo (A = la pesada, B = la que se lanza; en Egipto los escarabajos vienen en enjambre)
  function wavesFor(lvl) {
    const [A, B] = foesOf(), sw = B === 'scarab' ? 2 : 1;
    const t = [[[[A, 2], [B, 2 * sw]], [[A, 2], [B, 3 * sw]]], [[[B, 3 * sw], [A, 2]], [[A, 3], [B, 3 * sw]]], [[[A, 3], [B, 2 * sw]], [[B, 4 * sw], [A, 2]], [[A, 4], [B, 3 * sw]]]];
    const W = t[clamp(lvl - 1, 0, 2)], n = G.floor ? G.floor.n : 1; // (arriba vienen más: del piso 4 en adelante una ligera al empezar y una pesada al final; del 6 en adelante, otra ligera)
    if (n >= 4) { W[0].push([B, sw]); W[W.length - 1].push([A, 1]); } if (n >= 6) W[W.length - 1].push([B, sw]);
    return W;
  }
  function startRun(kinds, save, puppet) {
    G.kinds = kinds; G.floor = floorPlan(save && save.piso || 1, save && save.semilla); G.playT = 0; G.wipe = 0; G.reto = null; G.ev = null; G.caidas = 0; G.gold = 0; G.parts = 0; G.gear = [{}, {}]; G.dones = [[], []]; G.trans = null; G.roomN = 0;
    if (save) { G.floor.idx = save.idx || 0; G.gold = save.oro || 0; G.parts = save.partes || 0; G.gear = save.gear || [{}, {}]; G.dones = save.dones || [[], []]; G.lazo = save.lazo || 0; G.playT = save.tiempo || 0; G.caidas = save.caidas || 0; }
    if (typeof Modos !== 'undefined') Modos.load(save); // el ascenso corto y la torre de la semana (antes que las llamas: dice cuántas son)
    if (typeof Llamas !== 'undefined') Llamas.load(save);
    if (typeof Torre !== 'undefined') Torre.load(save, G.floor); // (partidas de antes del mapa: a la sala que corresponde)
    G.heroes = [hero(kinds[0], 0, 0, 0), hero(kinds[1], 0, 0, 1)];
    G.heroes.forEach((h, i) => { h.spr = Hero.get(h.kind, i, G.gear[i]); if (save && save.hp) h.hp = save.hp[i]; });
    if (typeof Habitantes !== 'undefined') Habitantes.load(save); // la tejedora y la maestra; el tinte y el tejido de cada héroe (antes del equipo: van en lo que se dibuja)
    if (typeof Viva !== 'undefined') Viva.load(save); // maldiciones y pociones del piso
    if (typeof Mascotas !== 'undefined') Mascotas.load(); // la mascota de cada héroe (la que lleva su oficio en este aparato)
    if (typeof Equipo !== 'undefined') Equipo.load(save); // piezas puestas, mochila y baúl (las partidas viejas se convierten)
    if (typeof Oficios !== 'undefined') Oficios.load(); // nivel y talentos de cada oficio (de este aparato)
    const sp = G.floor.seq[G.floor.idx];
    enterRoom(G.floor.idx, save ? save.reward : null, !!(save && save.cleared), puppet);
    if (!puppet && Game.arrive && sp.kind !== 'subida') Game.arrive(Torre.cardFor(G.floor.idx)); // llegan subiendo la escalera
    if (!puppet && typeof Llamas !== 'undefined' && Llamas.debe()) Game.onWipe(); // (cerraron el juego justo al caer: la llama se apaga igual)
  }
  function nextFloor() { G.floor = floorPlan(G.floor.n + 1, G.floor.seed); enterRoom(0); }
  function enterRoom(idx, reward, done, puppet) {
    G.dmg = [0, 0]; G.roomN = (G.roomN || 0) + 1; G.duel = null; G.calderos = 0; G.repetida = false;
    const F = G.floor, sp = F.seq[idx]; F.idx = idx; if (F.path && F.path[F.path.length - 1] !== idx) F.path.push(idx);
    const pk = sp.kind === 'subida' || sp.kind === 'boss' || sp.kind === 'final' ? 'boss' : sp.kind === 'camp' || sp.kind === 'fight' ? sp.kind : 'hall';
    const room = sp.kind === 'arena' ? Arena.sala(F) : Room.build(pk, 100 + F.n * 37 + idx * 11 + ((F.seed || 0) % 997), sp.next ? sp.next.length : sp.doors || 2, F.world, sp.kind === 'subida' || sp.kind === 'final' ? { plain: true } : undefined); room.n = F.n; G.room = room; G.hazards = [];
    G.foes = []; G.shots = []; G.loot = []; G.ghosts = []; G.pools = []; G.cauldrons = []; G.asc = null; timers = []; G.rt = 0; if (typeof Poderes !== 'undefined') Poderes.clear();
    G.reward = reward || null; G.cleared = false; G.clearT = 0; G.wave = 0; G.queue = []; G.boss = null; G.sub = null; G.fin = null; G.roomWaves = null; G.bossFall = false;
    const cx = room.RW / 2, cy = room.bounds[3] - 24;
    G.heroes.forEach((h, i) => { h.x = cx + (i ? 22 : -22); h.y = cy; h.vx = 0; h.vy = -60; h.face = i ? -1 : 1; h.anim = 'run'; h.down = false; h.caeSala = 0; h.z = 0; h.vault = null; h.fly = null; if (sp.kind === 'camp') h.hp = 1; });
    if (G.trans && G.trans.ph && Torre.place) Torre.place(); // llegan por la escalera del frente
    if (typeof Torre !== 'undefined') Torre.furnish(room, sp, F);
    if (puppet) { if (sp.kind === 'subida' && Game.startSubida) Game.startSubida(true); if (sp.kind === 'final' && Game.startFinal) Game.startFinal(true); return; } // en línea, el remoto: la sala igual, sin criaturas (llegan de la red)
    if (done && sp.kind !== 'camp') { G.roomWaves = null; G.banner = { s: 'PISO ' + F.n + ' · ' + (typeof Torre !== 'undefined' ? Torre.KN[sp.kind] : 'SALA ' + idx), t: 0, life: 2 }; roomCleared(true); }
    else if (sp.kind === 'fight') { G.roomWaves = Llamas.oleadas(wavesFor(sp.lvl), idx); if (G.repetida) G.reward = null; nextWave(1); }
    else if (sp.kind === 'camp') { G.roomWaves = null; G.banner = { s: 'CAMPAMENTO · PISO ' + F.n, t: 0, life: 2.2 }; roomCleared(true); }
    else if (sp.kind === 'boss' && F.world === 'babilonia') { G.roomWaves = null; G.hazards = []; if (Game.startBoss) Game.startBoss(); }
    else if (sp.kind === 'boss' && F.world === 'egipto') { G.roomWaves = null; G.hazards = []; if (Game.startSphinx) Game.startSphinx(); }
    else if (sp.kind === 'boss' && F.world === 'angkor') { G.roomWaves = null; G.hazards = []; if (Game.startNaga) Game.startNaga(); }
    else if (sp.kind === 'boss' && F.world === 'cima') { G.roomWaves = null; G.hazards = []; if (Game.startArq) Game.startArq(); }
    else if (sp.kind === 'boss' && F.world === 'persia') { G.roomWaves = null; G.hazards = []; if (Game.startSimurgh) Game.startSimurgh(); }
    else if (sp.kind === 'boss' && F.world === 'norte' && room.cave) { G.roomWaves = null; G.hazards = []; if (Game.startLobo) Game.startLobo(); }
    else if (sp.kind === 'boss' && F.world === 'andes' && room.gorge) { G.roomWaves = null; G.hazards = []; if (Game.startAmaru) Game.startAmaru(); }
    else if (sp.kind === 'boss') { // pisos sin jefe propio todavía (los mundos de la fase 10): los guardianes del piso
      const [A, B] = foesOf(); G.roomWaves = wavesFor(3).concat([[[A, 3], [B, B === 'scarab' ? 8 : 4]]]); nextWave(1); G.banner = { s: 'LOS GUARDIANES DEL PISO', t: 0, life: 2.4 }; }
    else if (sp.kind === 'subida') { G.roomWaves = null; if (Game.startSubida) Game.startSubida(); }
    else if (sp.kind === 'final') { G.roomWaves = null; if (Game.startFinal) Game.startFinal(); }
    else if (sp.kind === 'arena') Arena.armar(F);
    else if (Game.startSpecial) Game.startSpecial(sp);
    if (Game.onRoom) Game.onRoom(idx);
  }
  function floorStep(real) {
    if (G.duel) { Arena.step(real); if (Game.doorStep && G.trans) Game.doorStep(real); return; }
    if (G.roomWaves && !G.cleared) { // oleadas (combate, guardianes, el prisionero, la emboscada del cofre)
      if (!G.queue.length && !G.foes.length) { if (G.wave < G.roomWaves.length) { if (!G.clearT) G.clearT = 1.1; G.clearT -= real; if (G.clearT <= 0) { G.clearT = 0; nextWave(0.4); } } else roomCleared(); } }
    if (Game.doorStep) { Game.doorStep(real); return; } // puertas de verdad (Torre)
    // entrar por una puerta abierta
    if (G.cleared && !G.trans && !G.boonOffer) for (const d of G.room.doors) { if (!d.open) continue;
      const h = G.heroes.find(h => !h.down && Math.abs(h.x - d.x) < d.w * 0.7 && h.y < G.room.bounds[2] + 10);
      if (h) { G.trans = { t: 0, door: d }; break; } }
    if (G.trans) { G.trans.t += real; if (G.trans.t > 0.4 && !G.trans.done) { G.trans.done = true; if (G.trans.fn) { G.trans.fn(); return; } const nx = G.floor.idx + 1; if (nx < G.floor.seq.length) enterRoom(nx, G.trans.door.reward); else if (Game.onFloorEnd) Game.onFloorEnd(); }
      if (G.trans.t > 0.8) G.trans = null; }
  }
  function roomCleared(quiet) {
    G.cleared = true;
    if (!quiet) { G.banner = { s: '¡SALA DESPEJADA!', t: 0, life: 2 }; addLazo(8); }
    if (G.reward) { grant(G.reward); G.reward = null; }
    const F = G.floor, sp = F.seq[F.idx], doors = G.room.doors;
    if (sp.next) { // el mapa: cada puerta lleva a una sala de la fila siguiente (de izquierda a derecha como en el mapa)
      doors.forEach((d, i) => { if (d.secret) return; const id = sp.next[Math.min(i, sp.next.length - 1)], nn = F.seq[id]; if (!d.open) d.openT = G.time; d.open = true; d.to = id; d.kind = typeof Torre !== 'undefined' ? Torre.doorKind(nn) : nn.kind;
        d.reward = nn.kind === 'fight' ? (Llamas.ganada(id) ? null : nn.reward) : nn.kind === 'boss' ? 'jefe' : nn.kind === 'subida' ? 'subida' : null; }); }
    else { const nx = F.seq[F.idx + 1], pool = ['don', 'oro', 'salud', 'equipo'].sort(() => rnd() - 0.5);
      doors.forEach((d, i) => { d.open = true; d.reward = !nx ? null : nx.kind === 'boss' ? 'jefe' : nx.kind === 'subida' ? 'subida' : pool[i]; }); }
    if (Game.onCleared) Game.onCleared();
  }
  function grant(r, who, src) {
    const [a, b] = G.heroes;
    if (r === 'oro') { G.gold += 40; FX.text(G.room.RW / 2, G.room.bounds[2] + 80, '+40 ORO', '#ffd767', true); }
    else if (r === 'salud') { for (const h of G.heroes) { h.down = false; h.hp = Math.min(1, h.hp + 0.5); FX.burst(h.x, h.y, 20, 14, ['#ff8a8a', '#ffd0d0'], 60, { add: true, g: 40 }); } FX.text((a.x + b.x) / 2, Math.min(a.y, b.y) - 70, '+SALUD', '#ff9a9a', true); }
    else if (r === 'equipo' && typeof Equipo !== 'undefined') Equipo.drop(who === 0 || who === 1 ? who : ri(0, 1), src || 'premio');
    else if (r === 'equipo') { const i = who === 0 || who === 1 ? who : ri(0, 1), slots = ['head', 'chest', 'cape', 'hands', 'feet', 'weapon'].filter(s => (G.gear[i][s] || 0) < 1); const s0 = slots.length ? pick(slots) : pick(['head', 'chest', 'cape', 'hands', 'feet', 'weapon']);
      G.gear[i] = Object.assign({}, G.gear[i], { [s0]: Math.min(2, (G.gear[i][s0] || 0) + 1) }); const h = G.heroes[i]; h.spr = Hero.get(h.kind, i, G.gear[i]);
      const SN = { head: 'CASCO', chest: 'PECHO', cape: 'CAPA', hands: 'BRAZALES', feet: 'BOTAS', weapon: 'ARMA' }; FX.text(h.x, h.y - 76, 'NUEVO: ' + SN[s0] + (G.gear[i][s0] === 2 ? ' MÍTICO' : ' DEL LAMASSU'), '#d9b8ff', true);
      FX.burst(h.x, h.y, 30, 24, ['#d9b8ff', '#ffffff', '#ffd767'], 90, { add: true, g: 40 }); FX.add({ k: 'ring', x: h.x, y: h.y, r0: 4, r1: 40, w: 3, col: 'rgba(220,190,255,A)', life: 0.5 }); }
    else if (r === 'don') { if (Game.offerBoon) Game.offerBoon(); }
  }
  // el foso de ocho lados de la Zurkhaneh: nadie se sale por las esquinas cortadas
  function esquinas(h, o) { const ax = Math.abs(h.x - o.cx), ay = Math.abs(h.y - o.cy), over = (ax - (o.rx - o.kx)) / o.kx + (ay - (o.ry - o.ky)) / o.ky - 1; if (over <= 0 || ax < o.rx - o.kx || ay < o.ry - o.ky) return;
    const nx = 1 / o.kx, ny = 1 / o.ky, k = over / (nx * nx + ny * ny); h.x -= Math.sign(h.x - o.cx) * nx * k; h.y -= Math.sign(h.y - o.cy) * ny * k; }
  function mid() { const [g, a] = G.heroes; return { x: (g.x + a.x) / 2, y: (g.y + a.y) / 2, id: 2 }; }
  const BOSS_TITLE = { lamassu: 'EL LAMASSU · GUARDIÁN DE LA PUERTA', sphinx: 'LA ESFINGE · GUARDIANA DEL ACERTIJO' };
  return { WT, wpn, DANO, VIDA, G, Input, start, startRun, nextFloor, floorPlan, cosmetic, foesOf, brute, BOSS_TITLE, grant, wavesFor, nextWave, play, special, dodge, pareja, attack, enterRoom, roomCleared, update, press, release, setControl, setKinds, hurtHero, damage, ascension, mid, later, addLazo, crowd, live, nearestFoe, hpMul, ADUR, AHIT, SPEED, PCOL, SPCD, NAMES, PARTNER, REWARDS, FOE, busy };
})();
