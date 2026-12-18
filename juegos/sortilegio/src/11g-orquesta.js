/* =========================================================================
   ORQUESTA — instrumentos DE VERDAD (muestras grabadas, en 11f-orq-datos.js):
   coro, voces «uuh», cuerdas, cuerdas en trémolo, contrabajo, violas, trompas,
   metales, trombones, timbales, taiko, arpa, oboe, golpe de orquesta, platillo
   al revés y campana. Cada nota usa la muestra más cercana y se afina con la
   velocidad de reproducción; las notas largas se encadenan sin volver a atacar.
   Todo pasa por una sala grande (reverberación de templo, en estéreo).
   Cada instrumento se decodifica solo (el navegador lo hace aparte, sin
   trabar el juego) la primera vez que algo lo pide; mientras no esté listo,
   suena el instrumento sintetizado de antes.
   ========================================================================= */
const Orq = (() => {
  let ac = null, buf = {}, ready = false, loading = null, vivas = 0, fin = [], poda = 0; // fin: cuándo termina cada nota que suena (para el tope)
  const buses = new WeakMap(), MAXV = 128; // tope de notas sonando a la vez (para el celular)
  // volumen, lugar en el estéreo (−1 izq … 1 der), cuánta sala y si sostiene (las notas largas se encadenan)
  const MIX = {
    coro: { g: 0.95, pan: 0, verb: 0.6, sus: 1 }, oohs: { g: 0.62, pan: 0.05, verb: 0.85, sus: 1 }, cuerdas: { g: 0.62, pan: -0.28, verb: 0.5, sus: 1 }, trem: { g: 0.5, pan: 0.22, verb: 0.5, sus: 1 },
    bajo: { g: 0.95, pan: -0.12, verb: 0.22 }, viola: { g: 0.62, pan: -0.4, verb: 0.3 }, trompa: { g: 0.78, pan: 0.32, verb: 0.55, sus: 1 }, metal: { g: 0.78, pan: 0.14, verb: 0.42 },
    trombon: { g: 0.66, pan: 0.26, verb: 0.42, sus: 1 }, timbal: { g: 1.05, pan: 0.04, verb: 0.42 }, taiko: { g: 1.15, pan: 0, verb: 0.36 }, arpa: { g: 0.66, pan: -0.42, verb: 0.55 },
    oboe: { g: 0.55, pan: 0.38, verb: 0.55, sus: 1 }, golpe: { g: 0.95, pan: 0, verb: 0.55 }, platillo: { g: 0.62, pan: 0, verb: 0.45 }, campana: { g: 0.5, pan: 0.1, verb: 0.8 },
    koto: { g: 0.7, pan: -0.25, verb: 0.45 }, shamisen: { g: 0.62, pan: 0.2, verb: 0.3 }, shaku: { g: 0.6, pan: 0.3, verb: 0.6, sus: 1 }, flauta: { g: 0.5, pan: 0.32, verb: 0.5, sus: 1 },
    quena: { g: 0.55, pan: 0.3, verb: 0.45, sus: 1 }, marimba: { g: 0.66, pan: -0.2, verb: 0.35 }, guitarra: { g: 0.55, pan: -0.3, verb: 0.3 }, bajo2: { g: 0.85, pan: -0.05, verb: 0.15 },
  };
  function ab(s) { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u.buffer; }
  const dec = (a, data) => new Promise((res, rej) => { try { const p = a.decodeAudioData(data, res, rej); if (p && p.then) p.then(res, rej); } catch (e) { rej(e); } });
  // cada instrumento se decodifica la primera vez que alguien lo pide (want/ok), no todos: así se gasta poca memoria en el celular
  function load(a) { a = a || ac || Sound.ac; if (!a || typeof ORQ_DATOS === 'undefined') return false; if (ac !== a) { ac = a; buf = {}; fin = []; ready = true; } return true; }
  const cola = []; let corre = false;
  function sigue() { if (!cola.length) { corre = false; return; } corre = true; const t0 = performance.now(); do { try { cola.shift()(); } catch (e) { /* nada */ } } while (cola.length && performance.now() - t0 < 5); setTimeout(sigue, 15); } // trabajo en pedacitos de ~5 ms
  function want(ks) { if (!load()) return; for (const k of [].concat(ks)) { if (buf[k] || !ORQ_DATOS[k]) continue; const L = buf[k] = [], ms = Object.keys(ORQ_DATOS[k]), r = [], a0 = ac; L.pend = true; let n = ms.length;
    for (const m of ms) cola.push(() => { if (buf[k] !== L || ac !== a0) return; dec(ac, ab(ORQ_DATOS[k][m])).then(b => { r.push([+m, b]); if (--n === 0 && buf[k] === L) { L.push(...r.sort((p, q) => p[0] - q[0])); L.pend = false; } }).catch(() => { if (buf[k] === L) delete buf[k]; }); }); }
    if (!corre) sigue(); }
  const has = k => !!(buf[k] && !buf[k].pend && buf[k].length);
  // ¿están listos todos estos? (si no, los pide y dice que no: mientras tanto suena lo de antes)
  function ok(ks, a) { if (!load(a)) return false; let r = true; for (const k of ks) if (!has(k)) { r = false; want(k); } return r; }
  // sala de templo: ruido que se oscurece mientras se apaga (≈2,6 s), con reflejos tempranos distintos en cada oído
  function sala(a) {
    const sr = a.sampleRate, n = Math.floor(sr * 2.9), b = a.createBuffer(2, n, sr);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let lp = 0, lp2 = 0; for (let i = 0; i < n; i++) { const t = i / sr, k = 0.62 - 0.5 * (i / n); lp += ((Math.random() * 2 - 1) - lp) * k; lp2 += (lp - lp2) * 0.9; d[i] = lp2 * Math.exp(-t * 2.65) * (t < 0.012 ? t / 0.012 : 1) * 0.5; }
      for (const [ms, g] of [[9, 0.42], [17, 0.3], [23, 0.26], [31, 0.2], [43, 0.16], [61, 0.12]]) { const j = Math.floor((ms + (ch ? 4 : 0)) * sr / 1000); if (j < n) d[j] += g * (ch ? -0.8 : 0.8); } }
    return b;
  }
  // una mezcla por cada salida (la de la música o la de los efectos): un canal por instrumento → seco + sala
  function bus(out) {
    let B = buses.get(out); if (B) return B; const a = out.context, mg = a.createGain(); mg.gain.value = typeof Sound !== 'undefined' && out === Sound.master ? 0.8 : 0.45; mg.connect(out); // la música grabada suena más llena que la sintetizada: se baja para que no tape voces ni efectos
    const cv = a.createConvolver(); cv.buffer = sala(a); const wet = a.createGain(); wet.gain.value = 0.55; cv.connect(wet); wet.connect(mg);
    B = { cv, ch: {} }; for (const k in MIX) { const M = MIX[k], g = a.createGain(); g.gain.value = M.g; let n = g; if (a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.value = M.pan; g.connect(p); n = p; } n.connect(mg); const s = a.createGain(); s.gain.value = M.verb; n.connect(s); s.connect(cv); B.ch[k] = g; }
    buses.set(out, B); return B;
  }
  function pick(k, m) { const L = buf[k]; if (!L || L.pend || !L.length) { if (!L) want(k); return null; } let best = L[0]; for (const e of L) if (Math.abs(e[0] - m) < Math.abs(best[0] - m)) best = e; return best; }
  /* una nota: inst, nota MIDI, hora (reloj del audio), o = { dur, v (0…1), a (ataque), r (salida), bend (semitonos al final), off (empezar más adentro) } */
  function note(out, k, m, t, o = {}) {
    if (!ready || !out || out.context !== ac) return 0; const off0 = typeof OfflineAudioContext !== 'undefined' && ac instanceof OfflineAudioContext; if (!off0) { if (++poda > 24) { poda = 0; const now = ac.currentTime; fin = fin.filter(e => e > now); } vivas = fin.length; if (vivas > MAXV) return 0; } const S = pick(k, m); if (!S) return 0;
    const B = bus(out), M = MIX[k], rate = Math.pow(2, (m - S[0]) / 12), len = S[1].duration / rate, v = Math.max(0.0001, Math.pow(o.v == null ? 0.8 : o.v, 1.4)), a = o.a || 0.006, r = o.r == null ? 0.35 : o.r;
    let dur = o.dur == null ? len : o.dur; if (!M.sus) dur = Math.min(dur, len - 0.02, k === 'taiko' || k === 'timbal' ? 1.05 : 9);
    const seg = (t0, off, d, fi, fo) => { const src = ac.createBufferSource(); src.buffer = S[1]; src.playbackRate.setValueAtTime(rate, t0); if (o.bend) src.playbackRate.linearRampToValueAtTime(rate * Math.pow(2, o.bend / 12), t0 + d + r); const g = ac.createGain(); g.gain.setValueAtTime(fi ? 0.0001 : v, t0); if (fi) g.gain.linearRampToValueAtTime(v, t0 + fi); if (fo) { g.gain.setValueAtTime(v, t0 + d); g.gain.linearRampToValueAtTime(0.0001, t0 + d + fo); } src.connect(g); g.connect(B.ch[k]); src.start(t0, off); src.stop(t0 + d + (fo || 0) + 0.05); fin.push(t0 + d + (fo || 0)); };
    // largo de la muestra alcanza: una sola; si no, se encadenan pedazos del cuerpo de la nota (sin el ataque) con fundido cruzado
    if (dur + r <= len - 0.05 || !M.sus) { seg(t, o.off || 0, dur, a, r); return dur + r; }
    const X = 0.32, body = 0.42; let t0 = t, off = o.off || 0, first = true, left = dur;
    while (left > 0) { const avail = len - off * (1 / rate) - 0.06, d = Math.min(left, avail - X); seg(t0, off, Math.max(0.05, d), first ? a : X, left - d <= 0.001 ? r : X); left -= d; t0 += d; off = body; first = false; if (t0 - t > 30) break; }
    return dur + r;
  }
  // para los motores de música: si el instrumento grabado ya está, lo toca y dice que sí; si no, lo pide y dice que no (y suena el sintetizado)
  const toca = (out, k, m, t, o2) => { if (!out || !load(out.context)) return false; if (!has(k)) { want(k); return false; } note(out, k, m, t, o2); return true; };
  // capa épica para las peleas: cuerdas graves en la raíz y la quinta, coro en lo más intenso y un taiko que marca el compás
  const EPI = ['cuerdas', 'coro', 'taiko', 'timbal'];
  function epica(out, t, bajo, acorde, L, bar, n) { if (L < 2 || !out || !ok(EPI, out.context)) return; const B = enR(bajo, 36, 47); note(out, 'cuerdas', B, t, { dur: bar * 0.98, v: 0.42, a: 0.12, r: 0.45 }); note(out, 'cuerdas', B + 7, t, { dur: bar * 0.98, v: 0.34, a: 0.12, r: 0.45 });
    if (L >= 3) { for (const m of acorde.slice(0, 3)) note(out, 'coro', enR(m, 50, 67), t, { dur: bar * 0.98, v: 0.55, a: 0.15, r: 0.5 }); note(out, 'taiko', 33, t, { v: 0.85 }); if (n % 4 === 3) for (let k = 0; k < 4; k++) note(out, 'timbal', enR(bajo, 36, 45), t + bar * (0.5 + k * 0.125), { v: 0.35 + k * 0.12 }); } }
  const enR = (r, lo, hi) => { let m = r; while (m < lo) m += 12; while (m > hi) m -= 12; return m; };
  // varias notas a la vez
  const chord = (out, k, ms, t, o) => { for (const m of ms) note(out, k, m, t, o); };
  // el canal de un instrumento (con su sala), para meter ahí sonidos hechos a mano (siseos, gotas)
  const chan = (out, k) => out ? bus(out).ch[k] : null;
  return { load, want, has, ok, toca, epica, note, chord, chan, MIX, PK: { platillo: 1.58 }, get ready() { return ready; }, get vivas() { if (ac) { const now = ac.currentTime; fin = fin.filter(e => e > now); } return fin.length; } };
})();
