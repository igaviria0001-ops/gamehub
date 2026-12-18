/* =========================================================================
   MEDUSA (c32) — música y sonido con la ORQUESTA de verdad (11g-orquesta.js)
   y voces habladas de verdad (11h-voces-datos.js). Nada de voces robóticas.
   · Música épica en 7/8 (2+2+3), Re frigio: el modo griego más oscuro.
     16 compases (A y B) que se repiten; capas según la pelea:
       0 calma   — bordón de cuerdas, arpa (la lira), coro muy suave, oboe que
                   serpentea como el aulós de un encantador de serpientes.
       1 pelea   — contrabajos y violas en ostinato, taiko, timbales, coro.
       2 cerrada — las trompas cantan el tema de Medusa; cuerdas en trémolo.
       3 final   — trombones, metales, golpe de orquesta, coro arriba y el
                   platillo al revés que entra en cada frase. (En la segunda
                   parte de la pelea, después de la muda de piel, siempre 3.)
     Cuando Medusa recuerda su cara: la música se vuelve un lamento en Re mayor.
   · Efectos: siseo de serpientes, canto de sirena, el golpe que vuelve piedra,
     el grito de Medusa al ver su propio reflejo, piedra que cruje y se rompe.
   Mientras la orquesta se decodifica (una fracción de segundo) suenan los de antes.
   ========================================================================= */
VOICES.medusa = { name: 'Medusa', col: '#c8f07a', f0: 150, fs: 0.86, rate: 7, breath: 0.6, echo: 0.3, verb: 0.7, g: 1.4, clip: { echo: 0.14, verb: 0.95, g: 0.62 } };
VOICES.medusaH = { name: 'Medusa', col: '#f6d8bc', f0: 228, fs: 1.15, rate: 9, breath: 0.4, verb: 0.35, g: 1.4, clip: { verb: 0.45, g: 0.55 } };
VOICES.ariadna.clip = { verb: 0.32, g: 0.55 };
const MedusaSon = (() => {
  const O = Orq;
  // los 16 acordes (A: Rem Mib Rem Do Sib Mib Solm La · B: Sib La Rem Solm Mib Do Sib La)
  const PROG = ['D', 'Eb', 'D', 'C', 'Bb', 'Eb', 'G', 'A', 'Bb', 'A', 'D', 'G', 'Eb', 'C', 'Bb', 'A'];
  const RAIZ = { D: 38, Eb: 39, C: 36, Bb: 34, G: 31, A: 33 };
  const CORO = { D: [50, 57, 62, 65], Eb: [51, 58, 63, 67], C: [48, 55, 60, 64], Bb: [50, 53, 58, 62], G: [50, 55, 58, 62], A: [49, 52, 57, 61] };
  // el tema de Medusa: [corchea, nota, largo] — medio tono que suspira (La–Sib–La), cae en espiral y sube en la B
  const MEL = [[[0, 69, 2], [2, 70, 2], [4, 69, 3]], [[0, 67, 2], [2, 65, 2], [4, 63, 3]], [[0, 62, 4], [4, 65, 3]], [[0, 64, 2], [2, 67, 2], [4, 72, 3]],
    [[0, 70, 3], [3, 69, 2], [5, 65, 2]], [[0, 67, 2], [2, 70, 2], [4, 75, 3]], [[0, 74, 2], [2, 72, 2], [4, 70, 3]], [[0, 69, 5], [5, 73, 2]],
    [[0, 74, 3], [3, 72, 2], [5, 70, 2]], [[0, 69, 4], [4, 73, 3]], [[0, 74, 2], [2, 77, 2], [4, 74, 3]], [[0, 70, 2], [2, 74, 2], [4, 77, 3]],
    [[0, 75, 3], [3, 74, 2], [5, 70, 2]], [[0, 72, 2], [2, 67, 2], [4, 64, 3]], [[0, 65, 2], [2, 67, 2], [4, 70, 3]], [[0, 69, 7]]];
  // el oboe (aulós) en los compases 5–8 de cada frase cuando está en calma: adornos frigios
  const OBO = { 4: [[0, 74, 1], [1, 75, 1], [2, 74, 1], [3, 72, 1], [4, 74, 3]], 5: [[0, 75, 2], [2, 74, 1], [3, 72, 1], [4, 70, 3]], 6: [[0, 69, 1], [1, 70, 1], [2, 72, 1], [3, 70, 1], [4, 69, 3]], 7: [[0, 67, 2], [2, 69, 5]] };
  const enR = (r, lo, hi) => { let m = r; while (m < lo) m += 12; while (m > hi) m -= 12; return m; };
  const ACC = [1, 0.55, 0.85, 0.55, 0.92, 0.62, 0.66];
  let pazK = 0; const MEDI = ['coro', 'oohs', 'cuerdas', 'trem', 'bajo', 'viola', 'trompa', 'metal', 'trombon', 'timbal', 'taiko', 'arpa', 'oboe', 'golpe', 'platillo', 'campana'];
  function lamento(A, t, step) { // Re mayor: Re Sol La Re, arpa que sube, uuh y campana al empezar
    const out = A.out, e = step % 7, bar = Math.floor(step / 7), E8 = A.E8, BAR = E8 * 7, LP = [[50, 54, 57, 62], [50, 55, 59, 62], [49, 52, 57, 61], [50, 54, 57, 62]][bar % 4], r = [38, 43, 45, 38][bar % 4];
    if (pazK === 0) { O.note(out, 'campana', 62, t, { v: 0.5, dur: 2.4 }); O.note(out, 'oohs', 74, t, { v: 0.5, dur: 4, a: 0.6, r: 1.5 }); O.note(out, 'oohs', 78, t + 0.3, { v: 0.42, dur: 3.7, a: 0.6, r: 1.5 }); }
    pazK++;
    if (e === 0) { O.chord(out, 'cuerdas', [r, r + 7, r + 12], t, { v: 0.36, dur: BAR, a: 0.5, r: 0.9 }); O.chord(out, 'coro', LP, t, { v: 0.4, dur: BAR, a: 0.4, r: 0.9 }); }
    O.note(out, 'arpa', LP[[0, 1, 2, 3, 2, 3, 1][e]] + 12 + (e > 3 ? 12 : 0), t, { v: 0.34 });
    return 1;
  }
  const ST = { e8: 0.16, n: 7, noPad: 1, get orq() { return MEDI; }, step(A, t, step, L) {
    if (!O.ok(MEDI, A.ac)) return 1;
    const G = typeof Game !== 'undefined' && Game.G, B = G && G.boss && G.boss.look === 'medusa' && !G.attract ? G.boss : null;
    if (B && B.paz > 0) return lamento(A, t, step); pazK = 0;
    let LL = L; if (B && (B.phase > 0 || B.ston > 0)) LL = 3;
    const out = A.out, n = 7, bar = Math.floor(step / n), e = step % n, b16 = bar % 16, b8 = bar % 8, ch = PROG[b16], r = RAIZ[ch], E8 = A.E8, BAR = E8 * n, N = (k, m, o, dt = 0) => O.note(out, k, m, t + dt, o), C = CORO[ch];
    // ---- calma: bordón, arpa, coro casi susurrado, oboe ----
    if (LL === 0) {
      if (e === 0 && bar % 2 === 0) { N('cuerdas', 38, { dur: BAR * 2, v: 0.4, a: 0.7, r: 1.1 }); N('cuerdas', 45, { dur: BAR * 2, v: 0.3, a: 0.9, r: 1.1 }); N('coro', C[1], { dur: BAR * 2, v: 0.3, a: 0.9, r: 1 }); N('coro', C[3], { dur: BAR * 2, v: 0.26, a: 1, r: 1 }); }
      if (e === 0 && bar % 4 === 2) N('trem', 74, { dur: BAR * 1.6, v: 0.2, a: 1.2, r: 0.8 });
      if (e % 2 === 0 || e === 5) N('arpa', C[[0, 1, 2, 3, 2, 1, 3][e]] + 12, { v: e ? 0.28 : 0.36 });
      const ob = OBO[b8]; if (ob) for (const [at, m, len] of ob) if (at === e) N('oboe', m, { dur: len * E8 * 0.96, v: 0.48, a: 0.03, r: 0.25 });
      if (b8 === 7 && e >= 3) N('timbal', 38, { v: 0.18 + (e - 3) * 0.07 }); if (b8 === 7 && e >= 3) N('timbal', 38, { v: 0.16 + (e - 3) * 0.07 }, E8 / 2);
      return 1;
    }
    // ---- pelea: ostinato, tambores, coro, cuerdas ----
    const vio = enR(r, 46, 57), bj = enR(r, 31, 40), tim = enR(r, 34, 45);
    N('viola', vio + (e === 5 ? 1 : 0), { dur: E8 * 0.85, v: ACC[e] * (LL >= 3 ? 0.9 : 0.78) });
    if (e === 0 || e === 2 || e === 4) N('bajo', bj, { dur: E8 * 1.6, v: e ? 0.72 : 0.95 });
    if (LL >= 3 && (e === 1 || e === 3 || e === 6)) N('viola', vio + 12, { dur: E8 * 0.7, v: 0.42 });
    // taiko: grande en el 1, medio en el 5; más golpes con la intensidad; redoble al final de cada 4 compases
    if (e === 0) N('taiko', 34, { v: 1 }); if (e === 4) N('taiko', 38, { v: 0.72 });
    if (LL >= 2 && (e === 2 || e === 5)) N('taiko', 44, { v: 0.5 });
    if (LL >= 3 && (e === 1 || e === 3 || e === 6)) N('taiko', 47, { v: 0.3 });
    if (bar % 4 === 3 && e >= 4) { N('taiko', 41, { v: 0.6 + (e - 4) * 0.15 }); if (LL >= 2) N('taiko', 44, { v: 0.45 + (e - 4) * 0.12 }, E8 / 2); }
    if (e === 0 && bar % 2 === 0) N('timbal', tim, { v: 0.8 }); if (e === 4 && LL >= 2) N('timbal', tim, { v: 0.5 });
    if (LL >= 2 && b8 === 7 && e >= 4) for (let k = 0; k < 2; k++) N('timbal', 38, { v: 0.4 + (e - 4) * 0.14 + k * 0.05 }, k * E8 / 2);
    if (e === 0) { N('cuerdas', r + 12, { dur: BAR, v: 0.42, a: 0.1, r: 0.4 }); N('cuerdas', r + 19, { dur: BAR, v: 0.34, a: 0.1, r: 0.4 });
      O.chord(out, 'coro', C, t, { dur: BAR * 0.98, v: LL >= 3 ? 0.76 : LL >= 2 ? 0.62 : 0.5, a: 0.1, r: 0.5 });
      if (LL >= 2) O.chord(out, 'trem', [C[2] + 12, C[3] + 12], t, { dur: BAR, v: 0.3, a: 0.35, r: 0.4 }); }
    if (LL === 1 && e % 2 === 0) N('arpa', C[[0, 2, 3, 1][e / 2]] + 12, { v: 0.22 });
    // el tema: trompas (y en la B, cuerdas arriba); en 3 se doblan con trombones y el coro
    if (LL >= 2) for (const [at, m, len] of MEL[b16]) if (at === e) { const d = len * E8 * 0.94, Bp = b16 >= 8;
      N('trompa', Bp ? m - 12 : m, { dur: d, v: 0.78, a: 0.03, r: 0.3 }); if (Bp) N('cuerdas', m, { dur: d, v: 0.55, a: 0.05, r: 0.3 });
      if (LL >= 3) { N('trombon', Bp ? m - 24 : m - 12, { dur: d, v: 0.6, a: 0.03, r: 0.3 }); N('coro', m + (Bp ? 0 : 12) > 75 ? m : m + (Bp ? 0 : 12), { dur: d, v: 0.5, a: 0.06, r: 0.35 }); } }
    if (e === 0 && (LL >= 3 ? bar % 4 === 0 : b16 === 0 || b16 === 8)) O.chord(out, 'metal', C.slice(0, 3).map(m => enR(m, 45, 62)), t, { dur: 0.55, v: 0.85 });
    if (LL >= 3 && e === 0 && b8 === 0) N('golpe', enR(r + 24, 57, 66), { v: 0.66 });
    if (LL >= 3 && b8 === 6 && e === 0) N('platillo', 60, { v: 0.6 }, 2 * BAR * 0.94 - O.PK.platillo);
    return 1; } };
  Music.addStyle('medusa', ST);

  /* ---------------- efectos ---------------- */
  let nb = null; const ruido = ac => { if (nb && nb.sampleRate === ac.sampleRate) return nb; nb = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return nb; };
  // siseo de serpiente: aire muy agudo que tiembla (como cascabel), con sala
  function siseo(a, t, dur = 1.1, vol = 0.22, fq = 5200, k = 'oohs') { const ac = a.ac, s = ac.createBufferSource(); s.buffer = ruido(ac); s.loop = true; const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.3; f.frequency.setValueAtTime(fq, t); f.frequency.linearRampToValueAtTime(fq * 1.3, t + dur); const h = ac.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 2600; const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.14, dur * 0.3)); g.gain.setValueAtTime(vol, t + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    const tr = ac.createGain(); tr.gain.value = 0.7; const lfo = ac.createOscillator(); lfo.frequency.value = 19 + Math.random() * 8; const lg = ac.createGain(); lg.gain.value = 0.3; lfo.connect(lg); lg.connect(tr.gain); s.connect(f); f.connect(h); h.connect(g); g.connect(tr); tr.connect(O.chan(a.out, k)); s.start(t, Math.random()); s.stop(t + dur + 0.05); lfo.start(t); lfo.stop(t + dur + 0.05); }
  // piedra que cruje: muchos chasquidos graves seguidos
  function cruje(a, t, dur = 0.7, vol = 0.5, fq = 380) { const ac = a.ac; for (let k = 0, n = Math.floor(dur * 26); k < n; k++) { const s = ac.createBufferSource(); s.buffer = ruido(ac); const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 2.2; f.frequency.value = fq * (0.7 + Math.random() * 0.9); const g = ac.createGain(), at = t + k / 26 + Math.random() * 0.02, v = vol * (1 - k / n * 0.6) * (0.5 + Math.random() * 0.5); g.gain.setValueAtTime(v, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.05 + Math.random() * 0.06); s.connect(f); f.connect(g); g.connect(O.chan(a.out, 'taiko')); s.start(at, Math.random() * 1.5); s.stop(at + 0.14); } }
  function gota(a, t) { const ac = a.ac; for (const [d, f0] of [[0, 1100], [0.72, 1350], [1.4, 980]]) { const o = ac.createOscillator(), g = ac.createGain(), at = t + d; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f0 * 2.1, at + 0.06); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.13, at + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.09); o.connect(g); g.connect(O.chan(a.out, 'campana')); o.start(at); o.stop(at + 0.12); } }
  const silbo = (a, t, dur, vol, f0, f1) => { const ac = a.ac, s = ac.createBufferSource(); s.buffer = ruido(ac); const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 0.9; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + dur * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(O.chan(a.out, 'taiko')); s.start(t, Math.random()); s.stop(t + dur + 0.05); };
  const X = MusicGr.SFX, viejo = k => (a, t) => X[k] && X[k](a, t);
  // cada efecto: con la orquesta lista, el nuevo; si no, el de antes (para que nunca quede mudo)
  const E = {
    medSiseo: [(a, t) => { siseo(a, t, 1.3, 0.24); siseo(a, t + 0.35, 0.9, 0.14, 4300); O.note(a.out, 'trem', 62, t, { v: 0.2, dur: 1, a: 0.6, r: 0.6 }); O.note(a.out, 'trem', 63, t, { v: 0.18, dur: 1, a: 0.6, r: 0.6 }); }, viejo('hush')],
    medGota: [gota, viejo('drip')],
    medCanto: [(a, t) => { for (const [d, m, len] of [[0, 74, 0.9], [0.8, 77, 0.6], [1.35, 75, 0.5], [1.8, 74, 1.6]]) O.note(a.out, 'oohs', m, t + d, { v: 0.7, dur: len, a: 0.12, r: 0.8 }); O.chord(a.out, 'coro', [50, 57], t, { v: 0.32, dur: 3, a: 0.8, r: 1.2 }); siseo(a, t + 1.9, 1.2, 0.12); }, viejo('canto')],
    medSube: [(a, t) => { const L = 1.3; O.note(a.out, 'platillo', 60, t, { v: 0.85, off: Math.max(0, O.PK.platillo - L) }); O.chord(a.out, 'trem', [62, 63, 69, 70], t, { v: 0.5, dur: L, a: L * 0.9, r: 0.2 }); O.chord(a.out, 'coro', [57, 58], t, { v: 0.4, dur: L, a: L * 0.8, r: 0.2 }); siseo(a, t + 0.3, 1, 0.16); }, viejo('tense')],
    medGolpe: [(a, t) => { const o = a.out; O.note(o, 'golpe', 62, t, { v: 1 }); O.chord(o, 'coro', [50, 57, 62, 65, 69], t, { v: 1, dur: 1.5, r: 1.2 }); O.chord(o, 'metal', [50, 57, 62], t, { v: 1, dur: 0.9 }); O.note(o, 'taiko', 31, t, { v: 1 }); O.note(o, 'timbal', 38, t, { v: 1 }); O.note(o, 'campana', 50, t + 0.02, { v: 0.8, dur: 2.4 }); O.chord(o, 'trombon', [38, 45], t, { v: 0.8, dur: 1.4, r: 0.8 }); }, viejo('cutW')],
    medTitulo: [(a, t) => { const o = a.out; O.note(o, 'taiko', 33, t, { v: 1 }); O.note(o, 'timbal', 38, t, { v: 0.9 }); O.chord(o, 'metal', [50, 57, 62], t, { v: 0.9, dur: 1.2 }); O.chord(o, 'coro', [50, 57, 62, 65], t, { v: 0.8, dur: 2.2, r: 1.4 }); O.note(o, 'trompa', 62, t, { v: 0.8, dur: 2, r: 1 }); }, viejo('titan')],
    medMira: [(a, t) => { const L = 1.25, o = a.out; O.note(o, 'platillo', 60, t, { v: 0.6, off: Math.max(0, O.PK.platillo - L) }); O.chord(o, 'trem', [62, 63, 69, 70], t, { v: 0.42, dur: L, a: L * 0.85, r: 0.15 }); O.note(o, 'oohs', 81, t + 0.1, { v: 0.4, dur: L - 0.1, a: 0.5, r: 0.2, bend: -1 }); siseo(a, t, L, 0.2); }, viejo('tense')],
    medRayo: [(a, t) => { const o = a.out; O.chord(o, 'coro', [62, 69, 74, 75], t, { v: 0.95, dur: 0.9, r: 0.6, bend: -0.6 }); O.note(o, 'golpe', 63, t, { v: 0.6 }); O.note(o, 'taiko', 33, t, { v: 0.8 }); siseo(a, t, 0.9, 0.24, 6200); }, viejo('cutW')],
    medPiedra: [(a, t) => { cruje(a, t, 0.75, 0.55, 360); O.note(a.out, 'taiko', 46, t, { v: 0.6 }); O.note(a.out, 'coro', 45, t, { v: 0.45, dur: 0.6, r: 0.5, bend: -2 }); }, viejo('stoneW')],
    medRompe: [(a, t) => { cruje(a, t, 0.28, 0.6, 900); for (let k = 0; k < 6; k++) O.note(a.out, 'arpa', [62, 65, 69, 72, 74, 77][k], t + 0.05 + k * 0.035, { v: 0.36 }); }, viejo('shatter')],
    medGrito: [(a, t) => { const o = a.out; O.note(o, 'oohs', 84, t, { v: 1, dur: 1.4, a: 0.03, r: 0.7, bend: -9 }); O.note(o, 'coro', 77, t + 0.03, { v: 0.9, dur: 1.2, a: 0.04, r: 0.6, bend: -7 }); O.note(o, 'coro', 70, t + 0.05, { v: 0.7, dur: 1.1, a: 0.04, r: 0.6, bend: -6 }); siseo(a, t, 1.5, 0.32, 5600); O.note(o, 'golpe', 62, t, { v: 0.9 }); O.note(o, 'taiko', 31, t, { v: 1 }); O.note(o, 'campana', 50, t + 0.05, { v: 0.9, dur: 2.4 }); cruje(a, t + 0.15, 1.4, 0.45, 320); }, viejo('cutW')],
    medMuda: [(a, t) => { const o = a.out; siseo(a, t, 2.2, 0.3, 4800); siseo(a, t + 0.5, 1.6, 0.2, 3800); O.chord(o, 'trombon', [38, 39], t, { v: 0.8, dur: 1.8, a: 1, r: 0.6 }); O.chord(o, 'cuerdas', [38, 39, 45], t, { v: 0.6, dur: 1.8, a: 1.2, r: 0.6 }); for (let k = 0; k < 10; k++) O.note(o, 'timbal', 38, t + k * 0.09, { v: 0.25 + k * 0.06 }); O.note(o, 'taiko', 31, t + 0.95, { v: 1 }); O.note(o, 'golpe', 62, t + 0.95, { v: 0.8 }); }, viejo('hush')],
    medCola: [(a, t) => { silbo(a, t, 0.42, 0.5, 300, 1600); O.note(a.out, 'taiko', 40, t + 0.08, { v: 0.85 }); }, viejo('swingW')],
    medEscudo: [(a, t) => { O.note(a.out, 'campana', 55, t, { v: 0.7, dur: 2.4 }); O.note(a.out, 'arpa', 74, t, { v: 0.4 }); O.note(a.out, 'arpa', 81, t + 0.05, { v: 0.3 }); }, viejo('hook')],
    medNace: [(a, t) => { siseo(a, t, 1.4, 0.26); O.chord(a.out, 'coro', [50, 51, 57], t, { v: 0.55, dur: 1.3, a: 0.5, r: 0.8 }); O.note(a.out, 'taiko', 31, t + 1.1, { v: 0.9 }); O.chord(a.out, 'metal', [50, 57, 62], t + 1.1, { v: 0.8, dur: 0.6 }); }, viejo('hush')],
    medPaz: [(a, t) => { O.note(a.out, 'campana', 62, t, { v: 0.5, dur: 2.4 }); for (let k = 0; k < 7; k++) O.note(a.out, 'arpa', [50, 54, 57, 62, 66, 69, 74][k], t + k * 0.09, { v: 0.4 }); }, viejo('dawnW')],
  };
  for (const k in E) X[k] = (a, t) => { O.load(a.ac); (O.ok(MEDI, a.ac) ? E[k][0] : E[k][1])(a, t); };
  // que la orquesta y las voces estén listas antes de que hagan falta (lo llaman la entrada del nivel y la cinemática)
  function prep() { const ac = Sound.ac; if (!ac) return; O.load(ac); O.want(MEDI); Voice.preload && Voice.preload(k => k.startsWith('medusa') || /Corfú|estatuas se|valientes|la de piedra|muchacha del/.test(k)); }
  return { prep, ST };
})();
