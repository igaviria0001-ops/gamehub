// Saca del código de cada juego lo que la wiki necesita (personajes, mapas, modos, logros, atuendos…) y lo guarda en
// wiki/datos/<juego>.json. Así las tablas de la wiki salen de los números de verdad y se ponen al día solas.
// Uso: node build.js (para tener juegos/<juego>/test/index.html) y luego  node wiki/tools/extraer.js [juego…]
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..', '..');

// lo que se pide a cada juego (corre dentro de la página del juego)
const Q = {
  'tira-y-afloja': () => ({
    meta: GAME_META,
    sabores: FLAVOR_ORDER.map(id => ({ id, name: FLAVORS[id].name, base: FLAVORS[id].base, pattern: FLAVORS[id].pattern, hat: FLAVORS[id].hatType })),
    arenas: ARENA_LIST.map(a => ({ id: a.id, name: a.name, desc: a.desc })),
    jefes: Jefes.LIST.map(j => ({ id: j.id, name: j.name, arena: j.arena, hp: j.hp, desc: j.desc })),
    zonas: Campaign.ZONES.map(z => ({ id: z.id, name: z.name, boss: z.boss, reward: z.reward })),
    salas: Campaign.ROOMS.map(r => ({ id: r.id, zone: r.zone, name: r.name, tip: r.tip, par: r.par })),
    logros: Progress.ACH.map(a => ({ id: a.id, name: a.name, desc: a.desc, secret: !!a.secret })),
    accesorios: Progress.ACCESSORIES.map(a => ({ id: a.id, name: a.name, need: a.need, how: a.how || a.desc || '' })),
    retos: Retos.LIST.map(r => ({ id: r.id, title: r.title, skill: r.skill, goal: r.goal, arena: r.arena, gold: r.gold, silver: r.silver })),
    entreno: Entreno.LIST.map(r => ({ id: r.id, title: r.title, skill: r.skill, tips: r.tips })),
    fiesta: Fiesta.MODS.map(m => ({ id: m.id, name: m.name, sub: m.sub, not: m.not })),
    modos: Modes.CFG, fugaNiveles: Modes.FUGA_LEVELS,
    tutorial: Tutorial.STEPS.map(s => ({ title: s.title, goal: s.goal, keys: s.keys, tkeys: s.tkeys })),
    vest: Vestidor.V.items.map(i => ({ id: i.id, slot: i.slot, rar: i.rar, name: i.name, how: i.how, desc: i.desc, char: i.char, free: !!i.free })),
    teclas: typeof KEYMAP !== 'undefined' ? KEYMAP : null,
    phys: typeof PHYS !== 'undefined' ? PHYS : null,
  }),
  ventolera: () => ({
    meta: GAME_META,
    pilotos: SPECIES_ORDER.map(id => Object.assign({ id }, SPECIES[id])),
    escenarios: ARENA_ORDER.map(id => ({ id, name: ARENAS[id].name, time: ARENAS[id].time, w: ARENAS[id].w, h: ARENAS[id].h })),
    modos: MODES, modoOrden: MODE_ORDER,
    logros: ACHIEVEMENTS.map(a => ({ id: a.id, name: a.name, desc: a.desc })),
    etapas: STAGES.map(s => ({ id: s.id, arena: s.arena, mode: s.mode, level: s.level, name: s.name, text: s.text, duo: s.duo ? { name: s.duo.name, mode: s.duo.mode, text: s.duo.text } : null })),
    trucos: Style.TRICKS, cajas: Combat.CRATE_NAME,
    pinturas: PAINT_ORDER.map(id => ({ id, name: PAINTS[id].name })),
    vest: Vestidor.V.items.map(i => ({ id: i.id, slot: i.slot, rar: i.rar, name: i.name, how: i.how, desc: i.desc, char: i.char, free: !!i.free })),
    teclas: DEFAULT_KEYS, accion: KEY_LABELS,
    phys: PHYS,
  }),
  sortilegio: () => ({
    meta: GAME_META,
    elementos: Object.entries(ELEMENTS).map(([id, e]) => ({ id, name: e.name, c: e.c1, c2: e.c2 })),
    hechizos: Object.fromEntries(Object.entries(SPELLS).map(([id, s]) => [id, s.map(x => ({ name: x.name, kind: x.kind, cd: x.cd, dmg: x.dmg, tip: x.tip, burn: x.burn, boom: x.boom ? { r: x.boom.r, dmg: x.boom.dmg } : null }))])),
    fusiones: FUSION_ORDER.map(k => Object.assign({ id: k }, { name: FUSIONS[k].name, kind: FUSIONS[k].kind, cd: FUSIONS[k].cd, dmg: FUSIONS[k].dmg, dps: FUSIONS[k].dps, tip: FUSIONS[k].tip })),
    magos: CHAR_ORDER.map(id => Object.assign({ id, lock: CHAR_LOCK[id] || null }, { name: CHARS[id].name, title: CHARS[id].title, hands: CHARS[id].hands, hp: CHARS[id].hp, speed: CHARS[id].speed, trait: CHARS[id].trait })),
    escenarios: ARENA_ORDER.map(id => ({ id, name: ARENAS[id].name, sub: ARENAS[id].sub, event: typeof ARENAS[id].event === 'string' ? ARENAS[id].event : null, theme: ARENAS[id].theme })),
    modos: MODES, modoOrden: MODE_ORDER, presagios: PRESAGES,
    criaturas: Object.entries(CREATURES).map(([id, c]) => ({ id, name: c.name, hp: c.hp, weak: c.weak, el: c.el, desc: c.desc || c.text || '' })),
    niveles: Camp.LEVELS.map(L => ({ id: L.id, world: L.world || 1, name: L.name, place: L.place, kind: L.kind, text: L.text, hint: L.hint, label: L.label, goal: typeof L.goal === 'string' ? L.goal : null })),
    jefeDe: JEFE_DE,
    logros: ACHIEVEMENTS.map(a => ({ id: a.id, name: a.name, text: a.text })),
    maquina: BOT_LV.map(b => b.name),
    estaciones: Object.fromEntries(Object.entries(SEASONS).map(([k, s]) => [k, { name: s.name, text: s.text || s.desc || '' }])),
    combos: COMBO_NAMES,
    escuela: Progress.LESSONS.map(l => ({ t: l.t, txt: typeof l.txt === 'string' ? l.txt : (l.text || '') })),
    vest: Vestidor.V.items.map(i => ({ id: i.id, slot: i.slot, rar: i.rar, name: i.name, how: i.how, desc: i.desc, char: i.char, free: !!i.free })),
    teclas: DEFAULT_KEYS, accion: KEY_LABELS,
  }),
  vertigo: () => ({
    meta: GAME_META,
    pilotos: PILOT_ORDER.map(id => Object.assign({ id, especial: SPECIALS[id] }, PILOTS[id])),
    objetos: Object.entries(ITEMS).map(([id, it]) => ({ id, name: it.name })),
    pistas: TRACK_ORDER.map(id => { const T = TRACKS[id]; return { id, name: T.name, sub: T.sub, country: T.country, laps: T.laps, zonas: [...new Set((T.zones || []).map(z => z.kind || z[2] || z.type).filter(Boolean))], rings: (T.rings || []).length, gems: (T.gems || []).length }; }),
    arenas: ARENA_ORDER.map(id => { const T = TRACKS[id]; return { id, name: T.name, sub: T.sub, country: T.country }; }),
    copas: CUPS, modos: MODE_NAMES,
    lecciones: LESSONS.map(l => ({ id: l.id, name: l.name, track: l.track, goal: l.goal, tip: l.tip, need: l.need })),
    jefes: BOSS_ORDER.map(id => { const B = BOSSES[id]; return { id, name: B.name, short: B.short, track: B.track, hp: B.hp, laps: B.laps, intro: B.intro, how: B.how, mini: !!B.mini }; }),
    paradas: STOPS.map(s => ({ id: s.id, name: s.name, country: s.country, blurb: s.blurb })),
    retos: CAMPAIGN.map(c => ({ id: c.id, stop: c.stop, kind: c.kind, name: c.name, goal: c.goal, track: c.track, boss: c.boss })),
    tipos: KIND_NAME,
    vest: Vestidor.V.items.map(i => ({ id: i.id, slot: i.slot, rar: i.rar, name: i.name, how: i.how, desc: i.desc, char: i.char, free: !!i.free })),
    teclas: DEFAULT_KEYS, accion: KEY_LABELS,
  }),
  babel: () => ({
    meta: GAME_META,
    oficios: Game.NAMES, patronos: Dones.PAT, espacios: Dones.SLOTS, duo: Object.values(Dones.DUO),
    talentos: Oficios.TREE, maxNivel: Oficios.MAX,
    armas: Equipo.WNAME, armasComo: Equipo.WHOW, rasgos: Equipo.TRAIT, piezas: Equipo.SLOTS, rarezas: Equipo.RAR, juegos: Equipo.SET, juegoMundo: Equipo.WORLD_SET,
    mascotas: Mascotas.PETS, maldiciones: Viva.CURSES, pociones: Viva.POCIONES,
    habitantes: Habitantes.KIND, tintes: Habitantes.TINTES, tejidos: Habitantes.TEJIDOS,
    subidas: Subida.INFO, bravas: Bravas.RASGO, arenas: Arena.LUGARES,
  }),
};

(async () => {
  const pedir = process.argv.slice(2), juegos = pedir.length ? pedir : Object.keys(Q);
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  fs.mkdirSync(path.join(__dirname, '..', 'datos'), { recursive: true });
  for (const j of juegos) {
    const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + path.join(ROOT, 'juegos', j, 'test', 'index.html'));
    await p.waitForFunction(() => typeof GAME_META !== 'undefined', null, { timeout: 60000 });
    await p.waitForTimeout(j === 'vertigo' ? 3000 : 1200);
    const fn = Q[j].toString();
    const data = await p.evaluate(src => {
      const strip = (k, v) => typeof v === 'function' ? undefined : v;
      const d = (0, eval)('(' + src + ')')();
      // el texto de «Cómo se juega» tal como lo ve el jugador
      const how = document.getElementById('s-howto'); if (how) d.comoSeJuega = how.innerText.replace(/\n{3,}/g, '\n\n').trim();
      return JSON.parse(JSON.stringify(d, strip));
    }, fn);
    fs.writeFileSync(path.join(__dirname, '..', 'datos', j + '.json'), JSON.stringify(data, null, 1));
    console.log(j, 'OK', Object.keys(data).map(k => `${k}:${Array.isArray(data[k]) ? data[k].length : typeof data[k] === 'object' && data[k] ? Object.keys(data[k]).length : '·'}`).join(' '), errs.length ? '· errores: ' + errs.slice(0, 2).join(' | ') : '');
    await p.close();
  }
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
