/* =========================================================================
   MOMENTOS ÉPICOS — la orquesta de verdad se suma (o reemplaza) a los
   sonidos de siempre en lo que importa: el Gran Sortilegio (se carga y
   estalla), la presentación VS y el «¡ya!», ganar una ronda o la partida
   (fanfarria de trompas y timbales), caer, el aviso y la furia de los jefes,
   cuando un jefe queda al descubierto y cuando el Embrujo está listo.
   Mientras los instrumentos se decodifican, suena solo lo de antes.
   ========================================================================= */
(() => {
  const O = Orq, LIS = ['coro', 'taiko', 'timbal', 'metal', 'trompa', 'golpe', 'platillo', 'trem', 'campana', 'arpa', 'trombon'];
  const ok = ac => O.ok(LIS, ac);
  const N = (out, k, m, t, o) => O.note(out, k, m, t, o), C = (out, k, ms, t, o) => O.chord(out, k, ms, t, o);
  const E = Sound.EPIC;
  E.granStart = (e, ac, out) => { if (!ok(ac)) return; const t = ac.currentTime + 0.01, L = 0.95; N(out, 'platillo', 60, t, { v: 0.8, off: Math.max(0, O.PK.platillo - L) }); C(out, 'trem', [62, 69, 74], t, { v: 0.45, dur: L, a: L * 0.85, r: 0.15 }); C(out, 'coro', [57, 62], t, { v: 0.5, dur: L, a: L * 0.7, r: 0.2 }); for (let k = 0; k < 8; k++) N(out, 'timbal', 38, t + k * L / 9, { v: 0.2 + k * 0.08 }); };
  E.gran = (e, ac, out) => { if (!ok(ac)) return; const t = ac.currentTime + 0.01; N(out, 'golpe', 62, t, { v: 1 }); C(out, 'coro', [50, 57, 62, 66, 69], t, { v: 1, dur: 1.6, r: 1.2 }); C(out, 'metal', [50, 57, 62], t, { v: 1, dur: 1 }); C(out, 'trombon', [38, 45], t, { v: 0.8, dur: 1.4, r: 0.8 }); N(out, 'taiko', 31, t, { v: 1 }); N(out, 'timbal', 38, t, { v: 1 }); N(out, 'campana', 62, t + 0.02, { v: 0.55, dur: 2.4 }); N(out, 'trompa', 74, t + 0.35, { v: 0.8, dur: 1, r: 0.6 }); };
  E.vs = (e, ac, out) => { if (!ok(ac)) return; const t = ac.currentTime + 0.42; N(out, 'taiko', 31, t, { v: 1 }); N(out, 'golpe', 62, t, { v: 0.85 }); C(out, 'coro', [50, 57, 62], t, { v: 0.75, dur: 1.2, r: 0.9 }); C(out, 'metal', [50, 57], t, { v: 0.8, dur: 0.8 }); };
  E.go = (e, ac, out) => { if (!ok(ac)) return; const t = ac.currentTime + 0.01; C(out, 'metal', [50, 57, 62], t, { v: 0.85, dur: 0.5 }); N(out, 'taiko', 33, t, { v: 0.9 }); };
  E.round = (e, ac, out) => { if (!ok(ac)) return; const t = ac.currentTime + 0.01; for (let k = 0; k < 6; k++) N(out, 'timbal', 38, t + k * 0.07, { v: 0.25 + k * 0.1 }); N(out, 'trompa', 62, t + 0.42, { v: 0.6, dur: 0.6 }); };
  E.roundWin = (e, ac, out) => { if (!ok(ac)) return; const t = ac.currentTime + 0.01; N(out, 'trompa', 67, t, { v: 0.75, dur: 0.16 }); N(out, 'trompa', 71, t + 0.16, { v: 0.75, dur: 0.16 }); N(out, 'trompa', 74, t + 0.32, { v: 0.85, dur: 0.9, r: 0.5 }); C(out, 'metal', [55, 59, 62], t + 0.32, { v: 0.7, dur: 0.6 }); N(out, 'timbal', 43, t + 0.32, { v: 0.8 }); return 'solo'; };
  E.matchWin = (e, ac, out) => { if (!ok(ac)) return; const t = ac.currentTime + 0.01; for (let k = 0; k < 7; k++) N(out, 'timbal', 38, t + k * 0.07, { v: 0.3 + k * 0.08 });
    [[0, 62, 0.18], [0.18, 66, 0.18], [0.36, 69, 0.18], [0.54, 74, 1.3]].forEach(([d, m, l]) => N(out, 'trompa', m, t + d, { v: 0.85, dur: l, r: 0.5 })); C(out, 'metal', [50, 57, 62], t + 0.54, { v: 0.95, dur: 0.9 }); C(out, 'coro', [62, 66, 69, 74], t + 0.54, { v: 0.85, dur: 1.9, r: 1.2 }); N(out, 'taiko', 31, t + 0.54, { v: 1 }); N(out, 'golpe', 62, t + 0.54, { v: 0.6 }); N(out, 'campana', 74, t + 0.6, { v: 0.4, dur: 2.4 }); return 'solo'; };
  E.down = (e, ac, out) => { if (!ok(ac)) return; const t = ac.currentTime + 0.01; N(out, 'trombon', 45, t, { v: 0.7, dur: 0.9, r: 0.5, bend: -5 }); N(out, 'timbal', 38, t, { v: 0.8 }); C(out, 'coro', [45, 52], t + 0.05, { v: 0.45, dur: 0.8, r: 0.6, bend: -2 }); };
  E.bossWarn = (e, ac, out) => { if (!ok(ac)) return; const t = ac.currentTime + 0.01; N(out, 'taiko', 31, t, { v: 0.85 }); N(out, 'trombon', 38, t, { v: 0.55, dur: 0.4, r: 0.3 }); };
  E.bossRage = (e, ac, out) => { if (!ok(ac)) return; const t = ac.currentTime + 0.01; N(out, 'taiko', 31, t, { v: 1 }); N(out, 'golpe', 62, t, { v: 0.8 }); C(out, 'trombon', [38, 39], t, { v: 0.85, dur: 1.4, a: 0.3, r: 0.7 }); C(out, 'coro', [50, 51, 57], t, { v: 0.7, dur: 1.3, a: 0.2, r: 0.8 }); N(out, 'platillo', 60, t, { v: 0.5, off: O.PK.platillo - 0.4 }); };
  E.bossExposed = (e, ac, out) => { if (!ok(ac)) return; const t = ac.currentTime + 0.01; C(out, 'coro', [62, 69, 74], t, { v: 0.7, dur: 1, r: 0.8 }); for (let k = 0; k < 7; k++) N(out, 'arpa', [62, 66, 69, 74, 78, 81, 86][k], t + k * 0.04, { v: 0.4 }); };
  E.embReady = (e, ac, out) => { if (!ok(ac)) return; const t = ac.currentTime + 0.01; N(out, 'campana', 74, t, { v: 0.45, dur: 2.4 }); N(out, 'coro', 74, t, { v: 0.4, dur: 0.9, a: 0.2, r: 0.6 }); };
  E.boom = (e, ac, out) => { if (!ok(ac)) return; N(out, 'taiko', 29, ac.currentTime + 0.01, { v: 1 }); };
  E.fusion = (e, ac, out) => { if (!ok(ac)) return; C(out, 'coro', [62, 69], ac.currentTime + 0.01, { v: 0.38, dur: 0.45, a: 0.04, r: 0.4 }); };
})();
