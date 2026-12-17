/* =========================================================================
   MAGIA — datos: elementos, hechizos (rápido y cargado), fusiones y magos.
   Los números son de partida; las pruebas de balance (test/balance.js)
   los ajustan. Una vida normal es 100.
   ========================================================================= */
const EL = ['fire', 'water', 'wind', 'earth', 'plant', 'bolt', 'light', 'shadow'];
const ELEMENTS = {
  fire:  { name: 'Fuego',  c0: '#fff1b0', c1: '#ff9a3c', c2: '#d8401c', light: [255, 140, 60],  glyph: 'fire' },
  water: { name: 'Agua',   c0: '#d8fbff', c1: '#4cc4ff', c2: '#1a5fc8', light: [90, 175, 255],  glyph: 'water' },
  wind:  { name: 'Viento', c0: '#f4fffb', c1: '#a6f7d6', c2: '#3cb994', light: [170, 255, 225], glyph: 'wind' },
  earth: { name: 'Tierra', c0: '#fbe8c2', c1: '#d39a58', c2: '#7d5228', light: [230, 175, 110], glyph: 'earth' },
  plant: { name: 'Planta', c0: '#eaffb0', c1: '#7ee05a', c2: '#2a8a3c', light: [140, 255, 120], glyph: 'plant' },
  bolt:  { name: 'Rayo',   c0: '#ffffff', c1: '#d9b0ff', c2: '#7b4dff', light: [195, 155, 255], glyph: 'bolt' },
  light: { name: 'Luz',    c0: '#fffdf0', c1: '#ffe48a', c2: '#e8a42a', light: [255, 236, 170], glyph: 'light' },
  shadow:{ name: 'Sombra', c0: '#ffd2ef', c1: '#c443a6', c2: '#2a0a32', light: [210, 70, 175], glyph: 'shadow' },
};
const elIdx = e => EL.indexOf(e);
const fuseKey = (a, b) => (elIdx(a) <= elIdx(b) ? a + '+' + b : b + '+' + a);

/* ---------- hechizos de un elemento: [rápido, cargado] ----------
   kind: proj (proyectil), cone (soplo instantáneo), wave (frente), vortex,
   wall, lob (cae donde apuntas), vine (línea en el suelo), zap (instantáneo),
   strike (rayo con aviso) */
const SPELLS = {
  fire: [
    { name: 'Brasa', kind: 'proj', cd: 0.55, speed: 710, r: 11, life: 1.0, dmg: 7, burn: 2.4 },
    { name: 'Llamarada', kind: 'proj', cd: 1.9, speed: 620, r: 17, life: 1.1, dmg: 8, burn: 2.4, boom: { r: 78, dmg: 12, ignite: 1 } },
  ],
  water: [
    { name: 'Chorro', kind: 'proj', cd: 0.5, speed: 720, r: 10, life: 0.85, dmg: 6, knock: 430, wet: 2.6, puddle: 1 },
    { name: 'Ola', kind: 'wave', cd: 2.0, speed: 600, range: 360, half: 0.62, dmg: 10, knock: 560, wet: 3.5, puddle: 1 },
  ],
  wind: [
    { name: 'Ráfaga', kind: 'proj', gust: 1, cd: 0.6, speed: 820, r: 24, life: 0.44, dmg: 7, knock: 540 },
    { name: 'Remolino', kind: 'vortex', cd: 2.0, speed: 330, turn: 1.5, r: 74, life: 3.0, dps: 11, pull: 460 },
  ],
  earth: [
    { name: 'Piedra', kind: 'proj', cd: 0.8, speed: 600, r: 15, life: 1.2, dmg: 13, stun: 0.25, knock: 300, heavy: 1 },
    { name: 'Muro', kind: 'wall', cd: 2.4, len: 4, hp: 45, life: 6 },
  ],
  plant: [
    { name: 'Semilla', kind: 'lob', cd: 1.1, range: 300, flight: 0.4, dmg: 6, hitRoot: 0.6, trap: { r: 34, root: 1.1, life: 7 } },
    { name: 'Enredadera', kind: 'vine', cd: 2.0, range: 330, life: 6, dps: 6, slow: 0.5 },
  ],
  bolt: [
    { name: 'Chispa', kind: 'zap', cd: 0.7, range: 265, dmg: 7, chain: 160 },
    { name: 'Relámpago', kind: 'strike', cd: 2.0, range: 350, delay: 0.62, lockAt: 0.45, r: 56, dmg: 18, stun: 0.6 },
  ],
  // 2.0 — LUZ: rápida, atraviesa y encandila (el rival apunta mal un momento). SOMBRA: maleficio (recibe más daño) y paso entre sombras
  light: [
    { name: 'Destello', kind: 'proj', cd: 0.55, speed: 980, r: 9, life: 0.62, dmg: 5, dazzle: 0.25, pierce: 1 },
    { name: 'Rayo de sol', kind: 'sunray', cd: 2.4, len: 560, w: 16, dmg: 13, dazzle: 0.5, bounces: 1 },
  ],
  shadow: [
    { name: 'Zarpa', kind: 'proj', cd: 0.72, speed: 650, r: 12, life: 1.05, dmg: 5.8, hex: 2.0 },
    { name: 'Paso de sombra', kind: 'blink', cd: 3.6, range: 270, dmg: 9, hex: 2.0, r: 62 },
  ],
};
const HEX_MUL = 1.35;
const GRAN_CHARGE = 0.3, GRAN_WAVE = 170; // Gran Sortilegio: concentración (s de juego, va en cámara lenta) y alcance de la onda // maleficio: el golpe siguiente duele más (y se gasta)

/* ---------- fusiones (las dos manos) ---------- */
const FUSIONS = {
  'fire+water':  { name: 'Vapor', kind: 'cloud', cd: 4.0, range: 260, r: 112, life: 4.5, dps: 6, hide: 1, tip: 'Nube que escalda al rival, esconde a quien esté adentro y apaga el fuego.' },
  'fire+wind':   { name: 'Torbellino de fuego', kind: 'firenado', cd: 4.5, speed: 300, r: 60, life: 3.3, dps: 23, turn: 2.6, pull: 330, tip: 'Persigue despacio y quema todo a su paso.' },
  'fire+earth':  { name: 'Magma', kind: 'meteor', cd: 4.5, range: 340, flight: 0.6, r: 80, dmg: 20, knock: 340, pool: { r: 62, life: 4, dps: 10 }, frags: 3, tip: 'Un meteoro de lava cae en arco, rompe muros y se parte: tres fragmentos más llueven alrededor.' },
  'fire+plant':  { name: 'Vainas de fuego', kind: 'mines', cd: 4.0, n: 3, arm: 0.6, trig: 64, hop: 150, r: 80, dmg: 15, life: 10, tip: 'Tres vainas de fuego: si el rival pasa cerca, saltan hacia él y estallan.' },
  'fire+bolt':   { name: 'Plasma', kind: 'beam', cd: 4.5, windup: 0.36, len: 660, w: 30, dmg: 22, burn: 1.6, granMul: 0.97, tip: 'Rayo recto que rompe muros. Apunta bien.' },
  'water+wind':  { name: 'Ventisca', kind: 'frost', cd: 4.0, range: 295, half: 0.68, dmg: 10, chill: 2.0, freeze: 1.3, tip: 'Congela al mojado y vuelve hielo los charcos.' },
  'water+earth': { name: 'Alud de lodo', kind: 'mudslide', cd: 4.0, speed: 440, range: 340, half: 0.55, dmg: 15, stun: 0.3, knock: 420, wet: 2.5, slow: 0.55, life: 6, tip: 'Una avalancha de barro avanza y arrastra: tumba, empuja, moja, deshace proyectiles y deja lodo que frena y no deja esquivar.' },
  'water+plant': { name: 'Flor de vida', kind: 'bloom', cd: 5.0, r: 104, life: 5, hps: 6.5, pollen: 2.5, pulse: 1.5, pulseDmg: 4, end: 7, endRoot: 0.8, endHeal: 6, tip: 'Un loto gigante: cura a los tuyos y les quita quemaduras, maleficios y enredos; al rival lo frena y lo quema con polen, cada latido lo empuja afuera y al cerrarse lo enreda.' },
  'water+bolt':  { name: 'Tormenta', kind: 'storm', cd: 4.5, range: 300, r: 122, life: 4.5, every: 0.5, sr: 48, dmg: 6.5, tip: 'Nube que moja y suelta rayos.' },
  'wind+earth':  { name: 'Tormenta de arena', kind: 'sandstorm', cd: 5.0, r: 160, life: 3.8, dps: 2, rocks: 4, rockDmg: 5, burst: 320, burstDmg: 4, tip: 'Un torbellino de arena y piedras te envuelve: las piedras golpean, las balas se deshacen y adentro nadie te puede fijar (pero el tiro sí sale hacia la tormenta).' },
  'wind+plant':  { name: 'Pétalos', kind: 'petals', cd: 4.0, n: 8, speed: 390, turn: 4.2, dmg: 3.2, life: 2.6, r: 8, tip: 'Enjambre que busca al rival.' },
  'wind+bolt':   { name: 'Bola de rayo', kind: 'proj', cd: 4.0, speed: 720, r: 18, life: 2.4, dmg: 15, stun: 0.35, bounce: 3, chain: 150, arc: 150, arcDmg: 3, arcEvery: 0.45, tip: 'Una bola de relámpago que rebota hasta tres veces y suelta rayos a quien pase cerca.' },
  'earth+plant': { name: 'Raíces', kind: 'roots', cd: 4.0, speed: 640, range: 430, r: 20, dmg: 15, root: 1.7, fan: 0.2, tip: 'Tres raíces corren por el suelo y revientan hacia arriba: la que toque primero, inmoviliza.' },
  'earth+bolt':  { name: 'Torres de rayo', kind: 'tesla', cd: 5.0, range: 340, life: 4.6, hp: 34, dmg: 10, stun: 0.45, zapR: 180, zap: 5, every: 1.1, tip: 'Dos torres de piedra unidas por un rayo: cruzarlo electrocuta, las torres le disparan al que se acerque y la corriente pasa al agua.' },
  'plant+bolt':  { name: 'Flor eléctrica', kind: 'turret', cd: 5.0, range: 210, hp: 30, life: 6.5, every: 0.7, reach: 285, dmg: 5, tip: 'Torreta que dispara chispas.' },
};
Object.assign(FUSIONS, {
  'fire+light':   { name: 'Supernova', kind: 'nova', cd: 5.0, range: 300, windup: 0.65, r: 150, pull: 200, dmg: 17, burn: 2.0, knock: 400, dazzle: 0.6, tip: 'Lanzas un sol pequeño sobre el rival: lo atrae hacia el centro y estalla quemando, empujando y encandilando; deja un anillo de fuego.' },
  'water+light':  { name: 'Prisma', kind: 'prism', cd: 4.0, n: 3, spread: 0.24, len: 520, w: 14, dmg: 9, dazzle: 0.5, tip: 'Tres rayos de arcoíris; al mojado le pegan más.' },
  'wind+light':   { name: 'Cometa', kind: 'comet', cd: 4.5, dist: 310, speed: 1150, r: 36, dmg: 15, dazzle: 0.8, knock: 320, burstR: 92, burst: 8, trail: 1.3, tip: 'Sales disparado como un cometa: atraviesas al rival (daño y lo encandila), cortas lo que te lanzan y estallas al llegar. Sirve para atacar o para huir.' },
  'earth+light':  { name: 'Jaula de cristal', kind: 'crystal', cd: 5.0, range: 360, lock: 0.34, hp: 30, life: 3.2, dps: 4.5, burst: 11, tip: 'Un anillo de luz persigue al rival y la jaula brota a su alrededor: adentro la luz quema y al final estalla hacia adentro.' },
  'plant+light':  { name: 'Girasol', kind: 'sunflower', cd: 5.0, range: 200, hp: 34, life: 7, every: 1.25, reach: 380, dmg: 7, heal: 3.5, healR: 95, tip: 'Dispara rayos de sol y cura a quien esté a su lado.' },
  'bolt+light':   { name: 'Juicio', kind: 'judgment', cd: 4.5, range: 520, delay: 0.95, lockAt: 0.28, r: 58, dmg: 26, stun: 0.55, tip: 'Marca al rival y le cae una columna de luz. ¡Hay que salir a tiempo!' },
  'light+shadow': { name: 'Media luna', kind: 'crescent', cd: 4.5, range: 350, W: 46, r: 35, T: 1.1, dmgOut: 14, dazzle: 0.6, dmgBack: 14, hex: 2.0, tip: 'Lanzas una media luna que vuela en curva y vuelve a tus manos: a la ida es de luz (encandila y destapa al escondido) y a la vuelta de sombra (maleficio). Corta los proyectiles que toca.' },
  'fire+shadow':  { name: 'Fuegos fatuos', kind: 'wisps', cd: 4.5, n: 5, life: 6, trig: 230, speed: 470, turn: 5.5, dmg: 8, burn: 1.8, tip: 'Cinco llamas te rodean y se lanzan sobre quien se acerque.' },
  'water+shadow': { name: 'Marea negra', kind: 'bog', cd: 4.5, range: 290, flight: 0.4, r: 118, life: 5, dps: 7.5, slow: 0.68, drain: 0.55, tip: 'Charco oscuro que frena, hace daño y te devuelve vida.' },
  'wind+shadow':  { name: 'Cuervos', kind: 'crows', cd: 4.0, n: 5, speed: 380, turn: 3.4, dmg: 5, life: 3.0, r: 11, dazzle: 0.5, hex: 2, tip: 'Una bandada de cinco cuervos que persigue, ciega y deja maleficio.' },
  'earth+shadow': { name: 'Fosa', kind: 'maw', cd: 5.0, range: 340, chase: 1.1, speed: 265, r: 50, grab: 0.22, sink: 0.85, bite: 9, spit: 11, hex: 1.8, tip: 'Una sombra con manos corre a los pies del rival; si lo agarra, la tierra se lo traga (no se mueve ni lo pueden tocar) y lo escupe con daño y maleficio. ¡Esquiva para soltarte!' },
  'plant+shadow': { name: 'Zarzal', kind: 'thorns', cd: 4.5, len: 400, speed: 1000, w: 44, life: 3.4, dmg: 13, root: 0.9, hex: 1.5, touch: 5, troot: 0.5, tip: 'Una hilera de espinas negras brota del suelo en línea recta hacia el rival: al que alcanza lo hiere, lo enreda y le deja maleficio. La hilera se queda un rato y cruzarla pincha y enreda.' },
  'bolt+shadow':  { name: 'Rayo negro', kind: 'blackbolt', cd: 4.0, range: 330, dmg: 15, hex: 3.2, silence: 0.7, chain: 190, tip: 'Rayo que maldice, salta a otro rival y lo silencia un instante.' },
});
const FUSION_ORDER = Object.keys(FUSIONS);

/* ---------- magos ---------- */
const CHARS = {
  candela:   { name: 'Candela', title: 'llanera de fuego', hands: ['fire', 'wind'], hp: 168, speed: 1.09, sig: 'fire+wind', trait: 'AVIVAR: si alguien está ardiendo, su viento le aviva la llama (más daño y vuelve a arder); al esquivar deja fuego.', look: 'candela' },
  yuma:      { name: 'Yuma', title: 'aprendiz del Mohán', hands: ['water', 'bolt'], hp: 114, speed: 1.05, sig: 'water+bolt', trait: 'Más rápido en agua y barro; su agua electrificada no lo toca.', look: 'yuma' },
  frailejon: { name: 'Frailejón', title: 'guardián del páramo', hands: ['earth', 'plant'], hp: 172, speed: 0.95, sig: 'earth+plant', trait: 'Casi no lo empujan; quieto sobre hierba se cura; sus plantas pegan 40 % más.', look: 'frailejon' },
  purace:    { name: 'Puracé', title: 'hija del volcán', hands: ['fire', 'earth'], hp: 136, speed: 0.92, sig: 'fire+earth', trait: 'Recibe 25 % menos daño por fuego y lava.', look: 'purace' },
  iguaque:   { name: 'Iguaque', title: 'sacerdotisa de la laguna', hands: ['water', 'plant'], hp: 134, speed: 1.0, sig: 'water+plant', trait: 'Cura 50 % más; con poca vida se regenera.', look: 'iguaque' },
  catatumbo: { name: 'Catatumbo', title: 'relámpago errante', hands: ['wind', 'bolt'], hp: 144, speed: 1.15, sig: 'wind+bolt', trait: 'Sus rayos pegan 35 % más; esquiva más seguido y al esquivar a través del rival lo electrocuta.', look: 'catatumbo' },
  // 2.0 — más magos de los seis elementos de siempre
  cocuy:     { name: 'Cocuy', title: 'ermitaño del nevado', hands: ['water', 'wind'], hp: 148, speed: 1.0, sig: 'water+wind', trait: 'Congela 40 % más tiempo, no resbala en el hielo y el frío no lo frena.', look: 'cocuy' },
  tatacoa:   { name: 'Tatacoa', title: 'caminante del desierto', hands: ['wind', 'earth'], hp: 144, speed: 0.98, sig: 'wind+earth', trait: 'Su tormenta lo cura (si otro mago le pega, se corta un momento); sus muros aguantan más.', look: 'tatacoa' },
  galeras:   { name: 'Galeras', title: 'forjador de tormentas', hands: ['fire', 'bolt'], hp: 146, speed: 1.06, sig: 'fire+bolt', trait: 'Carga los hechizos 30 % más rápido y camina mientras prepara el Plasma.', look: 'galeras' },
  // 2.0 — magos de Luz y Sombra
  zuhe:      { name: 'Zuhé', title: 'hijo del sol', hands: ['light', 'fire'], hp: 124, speed: 1.02, sig: 'fire+light', trait: 'Encandila 40 % más tiempo y cada golpe de luz lo cura; lo rodea un halo de sol.', look: 'zuhe' },
  chia:      { name: 'Chía', title: 'señora de la luna', hands: ['light', 'shadow'], hp: 132, speed: 1.08, sig: 'light+shadow', trait: 'Sus maleficios duran más y pegan más fuerte; escondida o en la oscuridad se regenera.', look: 'chia' },
  mapale:    { name: 'Mapalé', title: 'danzante de la noche', hands: ['shadow', 'wind'], hp: 132, speed: 1.2, sig: 'wind+shadow', trait: 'Tiene tres esquives y al esquivar se vuelve sombra un instante (no se le puede apuntar).', look: 'mapale' },
  tota:      { name: 'Tota', title: 'bruja del lago hondo', hands: ['shadow', 'water'], hp: 136, speed: 0.94, sig: 'water+shadow', trait: 'Roba vida con cada golpe de sombra y nada rápido en el agua.', look: 'tota' },
  // 3.0 — magos del Mundo 3 (los que faltaban de los elementos de siempre)
  fuji:      { name: 'Fuji', title: 'monje del monte sagrado', hands: ['fire', 'water'], hp: 140, speed: 1.0, sig: 'fire+water', trait: 'EQUILIBRIO: si alterna fuego y agua, cada hechizo pega 15 % más; dentro de su Vapor se cura.', look: 'fuji' },
  yoshino:   { name: 'Yoshino', title: 'guardiana de los cerezos', hands: ['plant', 'wind'], hp: 114, speed: 1.1, sig: 'wind+plant', trait: 'PÉTALOS AL VIENTO: su enjambre lleva 4 pétalos más y corre más rápido sobre hierba y hojarasca.', look: 'yoshino' },
  // 4.0 — magos del Mundo 4 (los de Grecia)
  tenaro:    { name: 'Ténaro', title: 'guardián de la puerta', hands: ['earth', 'shadow'], hp: 145, speed: 0.95, sig: 'earth+shadow', trait: 'PESO DE TUMBA: si el rival lleva su maleficio, la Piedra lo hunde en el suelo medio segundo.', look: 'tenaro' },
  icaria:    { name: 'Icaria', title: 'la que voló hacia el sol', hands: ['wind', 'light'], hp: 126, speed: 1.12, sig: 'wind+light', trait: 'ALAS DE CERA: después del Cometa vuela 2,5 segundos: corre más y pasa sobre agua, lava y vacío (si la queman, las pierde). Su luz atraviesa las tormentas de arena.', look: 'icaria' },
};
const CHAR_ORDER = ['candela', 'yuma', 'frailejon', 'purace', 'iguaque', 'catatumbo', 'cocuy', 'tatacoa', 'galeras', 'zuhe', 'chia', 'mapale', 'tota', 'fuji', 'yoshino', 'tenaro', 'icaria'];
// qué jefe de la campaña hay que vencer para ganarse a cada mago (los demás están desde el principio)
const JEFE_DE = { c10: ['Tragaluz', 10, 1], c18: ['Buziraco', 18, 2], c26: ['Orochi y el Borrón', 26, 3] };
const CHAR_LOCK = { zuhe: 'c10', chia: 'c10', mapale: 'c10', tota: 'c10', fuji: 'c18', yoshino: 'c18', tenaro: 'c26', icaria: 'c26' };
// lo que cada rasgo cambia (Mage los lee)
const TRAITS = {
  candela: { burnMul: 1.85, dashFire: 1, aviva: 6 },
  yuma: { waterSpeed: 1.35, elecImmune: 1 },
  frailejon: { knockMul: 0.45, grassRegen: 2.2, plantMul: 1.4 },
  purace: { fireRes: 0.75 },
  iguaque: { healMul: 1.5, lowRegen: 2 },
  catatumbo: { dashCd: 0.65, dashZap: 9, boltMul: 1.35 },
  cocuy: { iceWalk: 1, freezeMul: 1.4 },
  tatacoa: { sandHeal: 3, sandHealPvp: 2, sandCut: 1.7, wallMul: 1.7, knockMul: 0.75 },
  galeras: { chargeMul: 0.7, beamNoRoot: 1 },
  zuhe: { dazzleMul: 1.4, lightHeal: 1.8 },
  chia: { hexMul: 1.4, hexDmg: 1.55, hideRegen: 2 },
  mapale: { dashN: 3, dashHide: 0.7 },
  tota: { shadowLeech: 0.32, waterSpeed: 1.15 },
  fuji: { balance: 1.15, vaporHeal: 2.5 },
  yoshino: { petalN: 4, grassSpeed: 1.12 },
  tenaro: { tomb: 0.42, knockMul: 0.8 },
  icaria: { wings: 2.5 },
};
