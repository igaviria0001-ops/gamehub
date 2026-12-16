/* =========================================================================
   LA SUERTE (pedido 10-A de Ignacio: «lo importante siempre toca»)
   Una partida tiene que sentirse completa: lo importante no puede faltar
   por haber escogido otra puerta, y lo raro no puede faltar muchas partidas
   seguidas.

   1) EL DESTINO DE LA PARTIDA — `destino(semilla)`: todo lo que es «por
      partida» se reparte de una vez, con la semilla, entre los pisos:
      · los eventos (de 3 a 5 por partida, en pisos distintos del 2 al 6,
        nunca dos iguales; en los Andes casi siempre la sala de reto),
      · la Viajera (dos veces, con dos decisiones distintas),
      · los sótanos (cuatro de los siete, al menos dos de los que esconden
        una mascota), la fila de la grieta de cada piso,
      · dos santuarios seguros y los tres encuentros (apostador, sacerdote y
        escriba), cada uno en un piso distinto.
      `Torre.plan` lo usa para armar cada piso y además pone las puertas que
      hagan falta para que lo importante se OFREZCA por cualquier camino.
      Como sale de la semilla, en línea los dos aparatos arman lo mismo sin
      mandar nada nuevo.
      Solo vale para las semillas nuevas (de BASE en adelante): las partidas
      guardadas de antes (semillas menores) conservan su mapa tal cual.

   2) LA MALA SUERTE ACUMULADA — llave nueva `bab_suerte` (de este aparato):
        { v: 1, sinVer: { cosa: partidas }, runs: [{ s, n, v: [vistas] }] }
      Cada piso jugado sin que se ofrezca una cosa suma la parte que le toca
      (un evento puede salir en cinco pisos: cada piso suma 1/5; un sótano,
      en uno solo: suma 1). Con una partida entera sin verla, la siguiente la
      trae más seguido; con dos, la trae seguro: al empezar una partida se
      busca una semilla cuyo destino tenga lo que se debe. En línea escoge la
      semilla el anfitrión, con su cuenta; los dos aparatos llevan la suya.
   ========================================================================= */
const Suerte = (() => {
  const KEY = 'suerte', BASE = 4000000000, TOP = 4294967296;
  const EVS = ['eclipse', 'festival', 'tormenta', 'ambulante', 'reto'], OFFERS = ['cofre', 'trato', 'rueda'], EVF = [2, 3, 4, 5, 6];
  const memo = new Map();
  function destino(seed) {
    seed = seed >>> 0; const m = memo.get(seed); if (m) return m;
    const q = mulberry((Math.imul(seed ^ 0x7f4a7c15, 2654435761) ^ 0x1b873593) | 0); q(); q();
    const sh = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(q() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
    const D = { ev: {}, evRow: {}, via: {}, sot: [], crack: {}, shrine: [], meet: {}, roles: sh(['apostador', 'sacerdote', 'escriba']) };
    // la Viajera: un piso del 2 o 3 y otro del 4 al 6, con dos decisiones distintas
    { const o = sh(OFFERS); D.via[2 + Math.floor(q() * 2)] = o[0]; D.via[4 + Math.floor(q() * 3)] = o[1]; }
    // los eventos: 3, 4 o 5 en pisos distintos, sacados de una bolsa (nunca se repiten)
    { const u = q(), m = u < 0.3 ? 3 : u < 0.8 ? 4 : 5, fl = sh(EVF).slice(0, m), bag = sh(EVS).slice(0, m);
      if (q() < 0.45) { // en los Andes le toca a menudo la sala de reto (ahí vive el pichón de cóndor)
        if (!fl.includes(4)) fl[0] = 4; const a = fl.indexOf(4), r = bag.indexOf('reto'); if (r < 0) bag[a] = 'reto'; else { bag[r] = bag[a]; bag[a] = 'reto'; } }
      fl.forEach((f, i) => { D.ev[f] = bag[i]; D.evRow[f] = q() < 0.4 ? 1 : 3; }); }
    // los sótanos: dos o tres de los que esconden una mascota (Babilonia, Angkor, el Norte) y el resto hasta cuatro
    { const a = sh([1, 3, 5]).slice(0, q() < 0.5 ? 2 : 3); D.sot = a.concat(sh([2, 4, 6, 7]).slice(0, 4 - a.length)).sort(); }
    // la fila de la grieta: en todas las salas de esa fila (por cualquier camino se pasa junto a una); no se repite en pisos seguidos
    { let last = 0; for (let n = 1; n <= 7; n++) { const opts = [1, 2, 3, 4].filter(r => r !== last); last = opts[Math.floor(q() * opts.length)]; D.crack[n] = last; } }
    // dos santuarios seguros: uno abajo y otro arriba, en pisos sin la Viajera; en los tres pisos que quedan, los tres encuentros (uno de cada uno)
    for (const g of [[1, 2, 3], [4, 5, 6, 7]]) D.shrine.push(sh(g.filter(n => !D.via[n]))[0]);
    { const o = sh(D.roles); [1, 2, 3, 4, 5, 6, 7].filter(n => !D.via[n] && !D.shrine.includes(n)).forEach((n, i) => (D.meet[n] = o[i % 3])); }
    if (memo.size > 60) memo.clear(); memo.set(seed, D); return D;
  }
  const nueva = seed => (seed >>> 0) >= BASE;

  /* ---------- las cosas que se cuentan: en qué pisos pueden salir ---------- */
  const COSAS = { reto: EVF, ambulante: EVF, eclipse: EVF, festival: EVF, tormenta: EVF, condor: [4], cofre: [2, 3, 4, 5, 6], trato: [2, 3, 4, 5, 6], rueda: [2, 3, 4, 5, 6],
    sot1: [1], sot2: [2], sot3: [3], sot4: [4], sot5: [5], sot6: [6], sot7: [7], sec2: [2], sec6: [6] };
  const PET = { condor: 'condor', sot1: 'lamassu', sec2: 'escarabajo', sot3: 'mono', sot5: 'cuervo', sec6: 'pavo' };
  // lo que trae un destino (para escoger la semilla)
  function trae(D) { const s = new Set(); for (const n in D.ev) { s.add(D.ev[n]); if (D.ev[n] === 'reto' && +n === 4) s.add('condor'); } for (const n in D.via) s.add(D.via[n]);
    for (let n = 1; n <= 7; n++) if (D.sot.includes(n)) s.add('sot' + n); else if (n === 2 || n === 6) s.add('sec' + n); return s; }
  // lo que se ofreció en un piso ya jugado: lo que hay en las salas por donde pasaron y detrás de las puertas que vieron
  function ofrecido(F) {
    const s = new Set(), see = o => { if (!o) return; if (o.ev) s.add(o.ev); if (o.kind === 'reto') { s.add('reto'); if (F.world === 'andes') s.add('condor'); } if (o.kind === 'ambulante') s.add('ambulante'); if (o.kind === 'fortuna') s.add(o.offer); };
    for (const id of F.path || []) { const o = F.seq[id]; if (!o) continue; see(o); if (o.kind !== 'secret' && o.kind !== 'sotano') for (const x of o.next || []) see(F.seq[x]);
      if (o.kind === 'secret') { if (o.sub === 'bajada') s.add('sot' + F.n); else if (F.n === 2 || F.n === 6) s.add('sec' + F.n); } } // (lo escondido cuenta solo si lo encontraron)
    return s;
  }

  /* ---------- la cuenta de este aparato ---------- */
  function load() { const d = Object.assign({ v: 1, sinVer: {}, runs: [] }, Store.get(KEY, {})); if (!d.sinVer || typeof d.sinVer !== 'object') d.sinVer = {}; if (!Array.isArray(d.runs)) d.runs = []; return d; }
  const deuda = k => { const v = +load().sinVer[k]; return v > 0 ? v : 0; };
  // se acabó un piso (una sola vez por piso y partida)
  function cerrar(F) {
    if (!F || !nueva(F.seed) || Game.G.demo) return false; const d = load(); let run = d.runs.find(r => r && r.s === F.seed);
    if (!run) { run = { s: F.seed, n: 0, v: [] }; d.runs.unshift(run); d.runs = d.runs.slice(0, 8); }
    if (!Array.isArray(run.v)) run.v = []; if (F.n <= run.n) return false; run.n = F.n;
    for (const k of ofrecido(F)) { if (!run.v.includes(k)) run.v.push(k); d.sinVer[k] = 0; }
    for (const k in COSAS) if (COSAS[k].includes(F.n) && !run.v.includes(k)) d.sinVer[k] = Math.round(((+d.sinVer[k] || 0) + 1 / COSAS[k].length) * 100) / 100;
    Store.set(KEY, d); return true;
  }
  // ¿cuánto importa? la mascota que falta pesa más; la que ya se tiene, casi nada (pero el sótano sigue contando)
  function peso(k) { if (!PET[k]) return 1; const has = typeof Mascotas !== 'undefined' && Mascotas.owned(PET[k]); return has ? (k === 'condor' ? 0 : 0.5) : 2; }
  // la semilla de una partida nueva: que traiga lo que se debe
  const dado = () => Math.min(TOP - 1, BASE + Math.floor(Math.random() * (TOP - BASE)));
  function semilla() {
    const must = [], may = []; for (const k in COSAS) { const v = deuda(k), w = peso(k); if (v >= 1.99 && w > 0) must.push([k, w]); else if (v >= 0.99 && w > 0) may.push([k, w]); }
    if (!must.length && !may.length) return dado();
    let best = 0, bs = -1;
    for (let i = 0; i < 900; i++) { const s = dado(), T = trae(destino(s)); let sc = 0, all = true;
      for (const [k, w] of must) if (T.has(k)) sc += 10 * w * deuda(k); else all = false;
      for (const [k, w] of may) if (T.has(k)) sc += w; else if (Math.random() < 0.5) sc -= w * 2;
      if (all && sc >= 10 * must.reduce((a, [k, w]) => a + w * deuda(k), 0)) return s;
      if (sc > bs) { bs = sc; best = s; } }
    return best || dado();
  }

  /* ---------- enganche: al pasar de piso (en los dos aparatos) y al llegar a la cima ---------- */
  let prev = null;
  function entra(F, sp) {
    if (prev && prev !== F && prev.seed === F.seed && F.n === prev.n + 1) cerrar(prev);
    if (sp && sp.kind === 'final') cerrar(F);
    prev = F;
  }
  return { BASE, destino, nueva, trae, ofrecido, cerrar, semilla, entra, deuda, load, COSAS, PET };
})();
