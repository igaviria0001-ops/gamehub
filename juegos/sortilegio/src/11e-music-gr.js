/* =========================================================================
   MÚSICA Y SONIDOS DEL MUNDO 4 (Grecia) — todo sintetizado.
   Instrumentos: lira (dos cuerdas que brillan y se apagan), kithara grave,
   aulós (doble caña, con dron), krótalos (palillos de bronce), tímpano
   (pandero grande), coro de hombres y mujeres, olas.
   Modos antiguos: DORIO (solemne), FRIGIO (tenso) y LIDIO (luminoso).
   El compás es griego de verdad: 7/8 (3+2+2, el del kalamatianós) en los
   niveles claros y 5/8 en los tensos. Así no se parece a los otros mundos.
   Capas como el resto: 0 calma, 1 pelea, 2 cerrada, 3 final.
   ========================================================================= */
const MusicGr = (() => {
  const DOR = [0, 2, 3, 5, 7, 9, 10], FRI = [0, 1, 4, 5, 7, 8, 10], LID = [0, 2, 4, 6, 7, 9, 11], MIX = [0, 2, 4, 5, 7, 9, 10], W = MusicWa;
  const nt = (sc, root, d) => root + sc[((d % 7) + 7) % 7] + 12 * Math.floor(d / 7);
  const env = (A, g, t, a, v, d) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + d); };
  const nz = (A, t, freq, q, dur, vol, type) => { const { ac, out, noise } = A, s = ac.createBufferSource(); s.buffer = noise; const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = ac.createGain(); g.gain.setValueAtTime(Math.max(0.0002, vol), t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.03); };
  // lira: ataque de uña, cuerda de tripa y su octava que vibra por simpatía
  function lira(A, t, m, vol, dur = 1.3) { if (Orq.toca(A.out, 'arpa', m, t, { v: Math.min(1, vol / 0.07) })) return; const { ac, out, mtof } = A, f = mtof(m), lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(9000, f * 11), t); lp.frequency.exponentialRampToValueAtTime(f * 2, t + dur * 0.7); const g = ac.createGain(); env(A, g, t, 0.003, vol, dur); lp.connect(g); g.connect(out); for (const [ty, r, k, det] of [['triangle', 1, 1, -3], ['triangle', 1, 0.6, 6], ['sine', 2, 0.35, 2], ['sawtooth', 1, 0.14, 0]]) { const o = ac.createOscillator(), q = ac.createGain(); o.type = ty; o.frequency.value = f * r; o.detune.value = det; q.gain.value = k; o.connect(q); q.connect(lp); o.start(t); o.stop(t + dur + 0.05); } nz(A, t, f * 4, 2, 0.015, vol * 0.5, 'bandpass'); }
  // aulós: dos cañas casi iguales que se baten; la segunda sostiene el dron
  function aulos(A, t, m, len, vol = 0.04) { if (Orq.toca(A.out, 'oboe', m, t, { v: Math.min(1, vol / 0.044), dur: Math.max(0.16, len * A.E8 * 0.95), a: 0.03, r: 0.2 })) return; const { ac, out, mtof, E8 } = A, f = mtof(m), dur = Math.max(0.16, len * E8 * 0.95), bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.min(3200, f * 2.6); bp.Q.value = 1.1; const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.03); g.gain.setValueAtTime(vol * 0.85, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); bp.connect(g); g.connect(out); for (const det of [-6, 7]) { const o = ac.createOscillator(); o.type = 'square'; o.detune.value = det; o.frequency.setValueAtTime(f * 1.04, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.05); o.connect(bp); o.start(t); o.stop(t + dur + 0.05); } nz(A, t, f * 3, 2, 0.05, vol * 0.5, 'bandpass'); }
  function tim(A, t, vol, big = 1) { if (Orq.toca(A.out, 'timbal', big > 1.1 ? 36 : big < 0.9 ? 45 : 38, t, { v: Math.min(1, vol / 0.3) })) return; const { ac, out } = A, o = ac.createOscillator(); o.frequency.setValueAtTime(150 / big, t); o.frequency.exponentialRampToValueAtTime(62 / big, t + 0.18); const g = ac.createGain(); env(A, g, t, 0.003, vol, 0.42 * big); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.5 * big); nz(A, t, 700 / big, 0.8, 0.07, vol * 0.5, 'bandpass'); }
  const krot = (A, t, vol) => { nz(A, t, 4200, 7, 0.045, vol, 'bandpass'); nz(A, t + 0.02, 5600, 9, 0.03, vol * 0.6, 'bandpass'); };
  function coro(A, t, ms, dur, vol, dark) { if (Orq.has('coro')) { for (const m of ms) Orq.note(A.out, 'coro', m, t, { v: Math.min(1, vol / 0.03), dur, a: dur * 0.25, r: dur * 0.3 }); return; } Orq.want('coro'); const { ac, out, mtof } = A, g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.25); g.gain.setValueAtTime(vol, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); g.connect(out); const fs = (dark ? [[420, 5], [760, 6]] : [[640, 6], [1050, 8]]).map(([fr, q]) => { const b = ac.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fr; b.Q.value = q; b.connect(g); return b; }); for (const m of ms) for (const det of [-8, 6]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = det; for (const b of fs) o.connect(b); o.start(t); o.stop(t + dur + 0.05); } }
  function olas(A, t, dur, vol) { const { ac, out, noise } = A, s = ac.createBufferSource(); s.buffer = noise; s.loop = true; const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(300, t); lp.frequency.linearRampToValueAtTime(900, t + dur * 0.5); lp.frequency.linearRampToValueAtTime(260, t + dur); const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(lp); lp.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 0.05); }

  /* ---------- EL TEMA DEL HILO: ocho compases de 7/8, grados del modo [corchea, grado, duración] ----------
     Vuelve en todo el mundo: en la transición, en cada nivel (a su modo) y en la pelea final. */
  const HILO = [[[0, 4, 3], [3, 5, 2], [5, 4, 2]], [[0, 7, 3], [3, 6, 2], [5, 5, 2]], [[0, 4, 2], [2, 5, 1], [3, 4, 2], [5, 2, 2]], [[0, 3, 5], [5, 1, 2]], [[0, 2, 3], [3, 4, 2], [5, 7, 2]], [[0, 9, 3], [3, 8, 2], [5, 7, 2]], [[0, 5, 2], [2, 4, 1], [3, 3, 2], [5, 1, 2]], [[0, 0, 7]]];
  const BAJO = [0, 3, 2, 4, 0, 5, 3, 0];
  function make(c) { const n = c.n || 7, G7 = n === 7 ? [0, 3, 5] : n === 5 ? [0, 3] : [0, 3, 6], sc = c.sc;
    return { e8: c.e8, n, orq: ['arpa', 'oboe', 'coro', 'timbal', 'taiko', 'cuerdas'], step(A, t, step, L) { const bar = Math.floor(step / n), e = step % n, b = bar % 8, r = c.root, bd = BAJO[b], ac1 = G7.includes(e);
      if (e === 0) Orq.epica(A.out, t, nt(sc, r - 24, bd), [nt(sc, r, bd), nt(sc, r, bd + 2), nt(sc, r, bd + 4)], L, A.E8 * n, bar);
      // la lira: arpegio abierto que cae; en calma solo en los acentos
      const arp = [bd, bd + 4, bd + 7, bd + 9, bd + 7, bd + 11, bd + 9, bd + 7]; if (L > 0 || ac1) lira(A, t, nt(sc, r, arp[e]), L === 0 ? 0.034 : ac1 ? 0.045 : 0.03, L === 0 ? 1.9 : 1.1);
      if (e === 0) { lira(A, t, nt(sc, r - 12, bd), 0.075, 1.9); if (L >= 1) lira(A, t + A.E8 * G7[1], nt(sc, r - 12, bd + 4), 0.05, 1.2); }
      if (c.mar && e === 0 && bar % 2 === 0) olas(A, t, A.E8 * n * 2, 0.04);
      if (e === 0 && bar % 4 === 3) for (let k = 0; k < 7; k++) lira(A, t + A.E8 * (n - 2) + k * 0.045, nt(sc, r + 12, k), 0.016, 0.8); // glissando que cierra la frase
      if (c.coro && e === 0 && bar % 2 === 0) coro(A, t, [nt(sc, r, bd), nt(sc, r, bd + 4), nt(sc, r + 12, bd + 2)], A.E8 * n * 2, L >= 2 ? 0.02 : 0.012, c.dark);
      if (L >= 1) { if (e === 0) tim(A, t, 0.3, 1.25); else if (ac1) tim(A, t, 0.17, 0.95); if (L >= 2 && !ac1) krot(A, t, 0.05); else if (ac1 && e) krot(A, t, 0.045); if (L >= 3) tim(A, t + A.E8 / 2, 0.07, 0.7); }
      if (c.guerra && L >= 1 && e === 0) W.taiko(A, t, 0.26, 1.5);
      if (L >= 2 || (L === 0 && b >= 4) || (L === 1 && bar % 16 >= 8)) for (const [at, d, len] of HILO[b]) if (at === e || (n < 7 && at === 5 && e === n - 1)) { const m = nt(sc, r + (c.alto || 0), d); if (L >= 2) { aulos(A, t, m, len, 0.042); if (L >= 3) aulos(A, t, m - 12, len, 0.03); } else lira(A, t, m + 12, 0.045, 1.6); }
      return 1; } }; }
  const ST = {
    // la transición: sigue a la cinemática (el nivel lo mueve ella): 0 = casi silencio, 1 = lira, 2 = guerra, 3 = amanecer
    gota: { e8: 0.23, n: 7, orq: ['arpa', 'oboe', 'coro', 'timbal', 'taiko'], step(A, t, step, L) { const e = step % 7, bar = Math.floor(step / 7), b = bar % 8;
      if (L === 0) { if (e === 0) { W.sho(A, t, [50, 57], A.E8 * 7.4, 0.02); if (bar % 2 === 0) lira(A, t + 0.3, [74, 77, 81, 86][(bar >> 1) % 4], 0.05, 2.6); } return 1; }
      if (L === 1) { if (e === 0) coro(A, t, [38, 45], A.E8 * 7.4, 0.016, true); if ([0, 3, 5].includes(e)) lira(A, t, nt(DOR, 62, [0, 4, 7, 2, 5, 9][(bar * 3 + [0, 3, 5].indexOf(e)) % 6]), 0.055, 2); return 1; }
      if (L === 2) { if (e === 0 || e === 3) W.taiko(A, t, e ? 0.2 : 0.36, e ? 1.1 : 1.5); if (e === 5) tim(A, t, 0.2); if (e === 0) coro(A, t, [38, 39 + (bar % 2) * 5, 45], A.E8 * 7, 0.03, true); if (e % 2) krot(A, t, 0.03); return 1; }
      if (e === 0) { coro(A, t, [nt(LID, 50, BAJO[b]), nt(LID, 62, BAJO[b] + 2), nt(LID, 62, BAJO[b] + 4)], A.E8 * 7.2, 0.026); tim(A, t, 0.24, 1.3); } lira(A, t, nt(LID, 62, [0, 4, 7, 9, 11, 9, 7][e] + BAJO[b]), 0.05, 1.5); for (const [at, d, len] of HILO[b]) if (at === e) { lira(A, t, nt(LID, 74, d), 0.07, 2); aulos(A, t, nt(LID, 62, d), len, 0.03); } return 1; } },
    cnosos: make({ e8: 0.2, n: 5, sc: FRI, root: 57, coro: true, dark: true, guerra: true }),
    argo: make({ e8: 0.19, n: 6, sc: DOR, root: 57, mar: true, coro: true, guerra: true }),
    hades: make({ e8: 0.27, n: 5, sc: DOR, root: 54, coro: true, dark: true }),
    olimpo: make({ e8: 0.185, n: 7, sc: LID, root: 62, coro: true, guerra: true }),
    talos: make({ e8: 0.19, n: 7, sc: FRI, root: 52, coro: true, dark: true, guerra: true }),
    medusa: make({ e8: 0.2, n: 5, sc: FRI, root: 55, coro: true, dark: true, guerra: true, alto: 12 }),
    reloj: make({ e8: 0.25, n: 7, sc: DOR, root: 50, coro: true, dark: true }),
    cronos: make({ e8: 0.165, n: 7, sc: FRI, root: 50, coro: true, dark: true, guerra: true, alto: 12 }),
    olimpia: make({ e8: 0.15, n: 8, sc: MIX, root: 60, guerra: true, coro: true }),
    troya: make({ e8: 0.22, n: 6, sc: FRI, root: 50, dark: true, coro: true, guerra: true }),
    delos: make({ e8: 0.205, n: 7, sc: MIX, root: 62, mar: true, coro: true }),
  };
  for (const k in ST) Music.addStyle(k, ST[k]);

  /* ---------- efectos sueltos de las cinemáticas ---------- */
  const SF = (() => { let noise = null; const A = () => { const ac = Sound.ac; if (!ac || !Sound.master || !Sound.on) return null; if (!noise) { noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return { ac, out: Sound.master, noise, mtof: m => 440 * Math.pow(2, (m - 69) / 12), E8: 0.22 }; };
    const tone = (a, t, f0, f1, dur, vol, type = 'sine') => { const o = a.ac.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); const g = a.ac.createGain(); env(a, g, t, 0.006, vol, dur); o.connect(g); g.connect(a.out); o.start(t); o.stop(t + dur + 0.05); };
    const X = {
      drip: (a, t) => { for (const k of [0, 0.7, 1.35]) { tone(a, t + k, 900, 1700, 0.07, 0.07); nz(a, t + k, 2600, 4, 0.04, 0.03, 'bandpass'); } },
      pluck: (a, t) => lira(a, t, 86, 0.1, 0.5), hush: (a, t) => { tone(a, t, 320, 60, 0.7, 0.08); },
      harp: (a, t) => { for (let k = 0; k < 8; k++) lira(a, t + k * 0.05, nt(LID, 74, k), 0.045, 1.6); },
      fallW: (a, t) => { tone(a, t, 1300, 120, 0.8, 0.07); nz(a, t, 900, 0.8, 0.85, 0.1, 'bandpass'); },
      splashW: (a, t) => { nz(a, t, 500, 0.7, 0.5, 0.4, 'lowpass'); tone(a, t, 130, 40, 0.5, 0.35); for (let k = 0; k < 6; k++) tone(a, t + 0.1 + k * 0.06, 500 + Math.random() * 700, 1400, 0.05, 0.03); },
      titan: (a, t) => { tone(a, t, 36, 62, 2.2, 0.22, 'sawtooth'); coro(a, t, [26, 33, 38], 2.8, 0.09, true); W.taiko(a, t, 0.7, 1.8); },
      stoneW: (a, t) => { for (let k = 0; k < 7; k++) nz(a, t + k * 0.16, 220 + k * 24, 0.8, 0.26, 0.42, 'lowpass'); },
      swingW: (a, t) => { nz(a, t, 700, 0.9, 0.5, 0.35, 'bandpass'); tone(a, t, 210, 900, 0.42, 0.06, 'sawtooth'); },
      cutW: (a, t) => { for (const [f, v] of [[2093, 0.12], [3136, 0.085], [4699, 0.06], [1396, 0.075]]) tone(a, t, f, f * 0.985, 2.4, v); lira(a, t, 38, 0.22, 2.5); nz(a, t, 300, 0.6, 0.8, 0.34, 'lowpass'); tone(a, t, 90, 30, 0.9, 0.34); },
      tense: (a, t) => { tone(a, t, 220, 880, 0.7, 0.08, 'triangle'); lira(a, t + 0.6, 81, 0.12, 1); }, dawnW: (a, t) => { coro(a, t, [62, 69, 74, 78], 4, 0.07); for (let k = 0; k < 15; k++) lira(a, t + k * 0.06, nt(LID, 62, k), 0.05, 2); W.chime(a, t + 0.4, 0.03); },
      landW: (a, t) => { tim(a, t, 0.5, 1.3); tim(a, t + 0.22, 0.42, 1.3); }, shatter: (a, t) => { for (let k = 0; k < 7; k++) { const f = 1300 + Math.random() * 2600; tone(a, t + k * 0.018 + Math.random() * 0.02, f, f * 0.96, 0.1 + Math.random() * 0.12, 0.045, 'triangle'); } nz(a, t, 3000, 1.2, 0.12, 0.2, 'bandpass'); nz(a, t, 600, 0.8, 0.14, 0.18, 'lowpass'); },
      zing: (a, t) => lira(a, t, 81 + Math.floor(Math.random() * 3) * 5, 0.09, 0.5), hilo: (a, t) => { lira(a, t, 74, 0.1, 0.8); lira(a, t + 0.05, 81, 0.08, 0.8); }, hook: (a, t) => { lira(a, t, 50, 0.22, 1.2); nz(a, t, 1800, 3, 0.05, 0.12, 'bandpass'); }, ola: (a, t) => { nz(a, t, 260, 0.6, 2.2, 0.5, 'lowpass'); nz(a, t + 0.5, 900, 0.5, 1.8, 0.16, 'bandpass'); }, canto: (a, t) => { for (const [k, m, d] of [[0, 81, 0.8], [0.7, 84, 0.6], [1.2, 83, 0.5], [1.6, 79, 1.5]]) { tone(a, t + k, 440 * Math.pow(2, (m - 69) / 12), 440 * Math.pow(2, (m - 69.3) / 12), d, 0.07); tone(a, t + k, 440 * Math.pow(2, (m - 62) / 12), 440 * Math.pow(2, (m - 62.2) / 12), d, 0.03); } coro(a, t, [69, 76], 2.8, 0.04); }, gallop: (a, t) => { for (let k = 0; k < 14; k++) for (const [d, v] of [[0, 0.3], [0.07, 0.2], [0.15, 0.26]]) nz(a, t + k * 0.26 + d, 240, 1.2, 0.07, v * (1 - k / 18), 'lowpass'); }, tick: (a, t) => { tone(a, t, 1900, 900, 0.05, 0.12, 'square'); tone(a, t + 0.02, 240, 120, 0.12, 0.16, 'triangle'); }, cuerno: (a, t) => { for (const [k, f, d] of [[0, 146, 0.5], [0.55, 220, 1.1]]) { tone(a, t + k, f, f * 1.01, d, 0.16, 'sawtooth'); tone(a, t + k, f * 2, f * 2.01, d, 0.06, 'sawtooth'); } }, bufido: (a, t) => { nz(a, t, 420, 0.9, 0.55, 0.5, 'bandpass'); tone(a, t, 120, 62, 0.6, 0.28, 'sawtooth'); }, creak: (a, t) => { for (let k = 0; k < 5; k++) nz(a, t + k * 0.07, 300 + k * 60, 3, 0.11, 1.1, 'bandpass'); }, knot: (a, t) => { for (let k = 0; k < 3; k++) lira(a, t + k * 0.06, [62, 69, 74][k], 0.15, 0.8); },
      topple: (a, t) => { W.taiko(a, t, 0.8, 1.7); nz(a, t, 320, 0.6, 0.9, 0.5, 'lowpass'); for (let k = 0; k < 6; k++) nz(a, t + 0.12 + k * 0.09, 500 + Math.random() * 500, 1, 0.1, 0.12, 'bandpass'); },
    };
    return { X, play(k) { const a = A(); if (!a || !X[k]) return !!X[k]; try { X[k](a, a.ac.currentTime + 0.01); } catch (e) { /* nada */ } return true; } }; })();
  return { lira, aulos, coro, tim, krot, nt, HILO, DOR, FRI, LID, MIX, make, sfx: SF.play, SFX: SF.X };
})();
VOICES.ariadna = { name: 'Ariadna', col: '#ffe08a', f0: 238, fs: 1.14, rate: 10.5, breath: 0.22, glide: 0.2, echo: 0.22, verb: 0.35, g: 1.5 };
{ const so = Sound.onEvent; Sound.onEvent = (G, e) => { if (e.type && e.type.startsWith('w4')) return ArtW4.onEvent(G, e); return so(G, e); }; } // lo del Mundo 4 (sonido y pedazos que vuelan) se arma en cada aparato
