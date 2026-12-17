/* =========================================================================
   MUNDO 4 · c30 «La nave Argo» — defensa en la cubierta, en plena tormenta.
   Una sola regla nueva: AMARRARSE. Con el hilo alrededor del mástil, uno a
   cada lado, ni la ola, ni el canto, ni el remolino los mueven.
   · Olas que barren la cubierta (avisan 1,9 s y por qué lado vienen; también
     se llevan a los enemigos).
   · Sirenas: vuelan por fuera y cantan; arrastran hacia el agua al más cercano.
   · Al final, Caribdis: amarrados y jalando hacia la popa se iza la vela.
   ========================================================================= */
(() => {
  const { rect, P, S, pop, snd, foes, say, wave, OBJS, firmes, espejo } = W4, MX = 820, MY = 460;
  const cub = (x, y) => { const u = (x - 820) / 600, hw = u > 0.5 ? 190 * Math.sqrt(Math.max(0, 1 - ((u - 0.5) / 0.52) ** 2)) : u < -0.72 ? 190 * Math.sqrt(Math.max(0, 1 - ((u + 0.72) / 0.28) ** 2)) : 190; return x > 240 && x < 1440 && Math.abs(y - MY) < hw; };
  W4.cubierta = cub;
  /* ---------- sirena ---------- */
  Object.assign(CREATURES, { sirena: { name: 'Sirena', look: 'sirena', el: 'wind', weak: 'earth', soft: 0.6, hp: 34, r: 17, speed: 120, chase: 1, bite: 4, fly: 1, team: 9, w4: 1, onDie: (G, c) => { snd(G, 'shatter', c.x, c.y); G.events.push({ type: 'w4frag', x: c.x, y: c.y - 34, n: 16, r: 0 }); },
    tick(G, c, dt, m, d) { if (W4.stuck(c)) { c.canta = 0; return false; } if (c.ang == null) c.ang = Math.atan2(c.y - MY, c.x - MX); c.cd2 = (c.cd2 == null ? 2 + G.rng() * 2 : c.cd2) - dt; c.ang += dt * 0.16 * (c.gi || (c.gi = G.rng() < 0.5 ? -1 : 1)) * (c.canta > 0 ? 0.2 : 1); const tx = MX + Math.cos(c.ang) * 640, ty = MY + Math.sin(c.ang) * 300, k = 1 - Math.exp(-2.4 * dt); c.vx += ((tx - c.x) * 1.2 - c.vx) * k; c.vy += ((ty - c.y) * 1.2 - c.vy) * k; c.x += c.vx * dt; c.y += c.vy * dt; c.faceA = Math.atan2(m.y - c.y, m.x - c.x);
      if (c.canta > 0) { c.canta -= dt; const t = G.mages[c.pres]; if (t && t.alive) { const l = hypot(c.x - t.x, c.y - t.y) || 1; if (!firmes(G) && !(t.dash.t > 0)) { const f = 148 * dt * Math.min(1, (3.2 - c.canta) * 2); t.x += (c.x - t.x) / l * f; t.y += (c.y - t.y) / l * f; } } if (c.canta <= 0) c.cd2 = 4.5 + G.rng() * 2; }
      else if (c.cd2 <= 0) { let b = null, bd = 900; for (const q of G.mages) if (q.alive) { const e = hypot(q.x - c.x, q.y - c.y); if (e < bd) { bd = e; b = q; } } if (b) { c.canta = 3.4; c.pres = b.idx; G.events.push({ type: 'w4', k: 'canto', x: c.x, y: c.y }); if ((G.cs.can = (G.cs.can || 0) + 1) <= 2) pop(G, b.x, b.y - 90, '¡Te llama el canto!', '#ffd0ea', { small: true }); } else c.cd2 = 1; } return false; } } });
  // el mástil: se defiende (tiene vida), sirve para amarrarse y al final se jala para izar la vela
  OBJS.lantern = { setup(G, o) { if (o.look !== 'mastil') return; o.tilt = 0; o.pull = 0; o.dx = -1; o.dy = 0; o.peso = 8; o.avisa = '¡Amarrados! Así nada los mueve'; o.gancho = () => true; o.jala = G2 => G2.cs.st === 5; }, step() {} };
  function ola(G, d) { const cs = G.cs; cs.oT = 1.9; cs.oD = d; cs.oY = d > 0 ? MY - 420 : MY + 420; cs.oH = 0; snd(G, 'ola', 0, 0); pop(G, 0, 0, d > 0 ? '¡OLA POR ARRIBA! ¡Al mástil!' : '¡OLA POR ABAJO! ¡Al mástil!', '#bfeaff', { big: true, screen: true }); }
  W4.LV.c30 = { id: 'c30', world: 4, name: 'La nave Argo', place: 'Mar abierto, en la tormenta', kind: 'Defensa', theme: 'argo', bite: 1.25, W: 1640, H: 920, par: 200,
    text: 'Defiendan el mástil. Cuando venga una ola o cante una sirena, pónganse uno a cada lado del mástil: el hilo los amarra y nada los mueve. Al final, amarrados, jalen hacia la popa para izar la vela.',
    hint: 'Las olas también se llevan a los enemigos: aguanten amarrados.',
    spawns: [[700, 420], [700, 520]], sources: [S(430, 400, 'fire'), S(430, 520, 'earth'), S(1180, 390, 'light'), S(1180, 530, 'bolt')],
    paint(T) { T.base.fill(TT.CHASM); P(T, (x, y) => (cub(x, y) ? TT.STONE : null)); },
    props: [{ k: 'farol', x: 300, y: 400, luz: 210, lz: 60 }, { k: 'farol', x: 300, y: 540, luz: 210, lz: 60 }, { k: 'farol', x: 1330, y: 460, luz: 230, lz: 60 }, { k: 'barril', x: 560, y: 320, solid: 18 }, { k: 'barril', x: 596, y: 310, solid: 18 }, { k: 'barril', x: 1060, y: 610, solid: 18 }, { k: 'timon', x: 330, y: 468 }],
    objs: [{ t: 'lantern', look: 'mastil', x: MX, y: MY, hp: 300, r: 24, h: 150 }],
    start(G) { G.rain = 1; },
    goal: G => G.cs.st >= 9, autoWin: true,
    label: G => { const s = G.cs.st, o = G.objs[0]; return s < 5 ? `Defiendan el mástil · asalto ${Math.min(4, Math.max(1, s))}/4${G.cs.oT > 0 ? ' · ¡ola! amárrense' : ''}` : s < 9 ? (G.cs.hook >= 0 ? `¡Jalen hacia la popa! Vela ${Math.round((o.tilt || 0) * 100)} %` : '¡Caribdis! Amárrense al mástil y jalen hacia la popa ◀') : '¡La Argo vuela!'; },
    job(G, m, els, pal, human, go) { if (!pal) return null; const cs = G.cs; if (cs.st === 5) { if (human) { const s = pal.y >= MY ? -1 : 1; return go(Math.min(MX - 62, pal.x), MY + s * 70); } return go(MX - (cs.hook >= 0 ? 78 : 10), MY + (m.idx ? 70 : -70)); } if (cs.oT > 0 && cs.oT < 1.8 || G.units.some(u => u.canta > 0 && (u.pres === m.idx || human))) return espejo(G, m, pal, human && hypot(pal.x - MX, pal.y - MY) < 260, MX, MY, 72); return null; },
    update(G, dt) { const cs = G.cs; if (G.state !== 'play') return;
      // la ola: avisa, cruza y empuja a todo el que no esté amarrado
      if (cs.oT > 0) { cs.oT -= dt; if (cs.oT <= 0) snd(G, 'splashW', 0, 0); } else if (cs.oD) { cs.oY += cs.oD * 560 * dt; for (const u of G.units) { if (!u.alive || u.obj || u.D && u.D.fly || Math.abs(u.y - cs.oY) > 40 || (u.olaT && G.time - u.olaT < 1.5)) continue; u.olaT = G.time; if (u.isMage) { u.soak(G, 3); if (firmes(G) && G.objs[0] && hypot(u.x - MX, u.y - MY) < 330) { pop(G, u.x, u.y - 80, '¡Firme!', '#9fe07a', { small: true }); continue; } if (u.dash.t > 0 || u.buff.wings > 0) continue; u.hurt(G, 8, { by: -1, el: 'water' }); u.knock(0, cs.oD, 1150); } else { u.knock(0, cs.oD, 1500); u.hurt(G, 18, { by: 0, el: 'water', hilo: 1 }); if (u.sh > 0) W4.breakShield(G, u); } } if (Math.abs(cs.oY - MY) > 460) cs.oD = 0; }
      // Caribdis: el mar entero jala en círculos
      if (cs.st === 5) { cs.car = Math.min(1, (cs.car || 0) + dt / 3); const a = G.time * 0.9, f = 96 * cs.car * dt; if (!firmes(G)) for (const m of G.mages) if (m.alive && !(m.dash.t > 0)) { m.x += Math.cos(a) * f; m.y += Math.sin(a) * f * 0.8; } for (const u of foes(G)) if (!u.D.fly) { u.x += Math.cos(a) * f * 0.6; u.y += Math.sin(a) * f * 0.5; } } else if (cs.car > 0) cs.car = Math.max(0, cs.car - dt / 2);
      if (cs.st >= 2 && cs.st < 6) { cs.nO = (cs.nO == null ? 9 : cs.nO) - dt; if (cs.nO <= 0 && !cs.oD) { cs.nO = cs.st === 5 ? 9.5 : 13; ola(G, G.rng() < 0.5 ? 1 : -1); } } },
    script(G, dt) { const cs = G.cs, n = foes(G).length, E = [[420, 330], [1180, 600], [460, 600], [1150, 330], [1300, 450]]; cs.w = (cs.w || 0) + dt;
      if (cs.st === 0 && G.roundT > 1) { cs.st = 1; cs.w = 0; say(G, 'La Argo. Aquí remaron cincuenta héroes. Hoy somos tres.'); wave(G, ['hoplita', 'arquero', 'hoplita', 'hoplita'], E); }
      if (cs.st === 1 && !n && cs.w > 4 && !cs.o1) { cs.o1 = 1; cs.w = 0; say(G, '¡Una ola! Uno a cada lado del mástil: el hilo los amarra.'); ola(G, 1); }
      if (cs.st === 1 && cs.o1 && !cs.oD && cs.w > 4) { cs.st = 2; cs.w = 0; cs.nO = 10; wave(G, ['hoplita', 'hoplita', 'arquero', 'arquero'], E); G.units.push(new Creature(G, 'sirena', 1500, 200)); say(G, 'No escuchen a las sirenas. ¡El hilo los sostiene!', 'ariadna', 1.5); }
      if (cs.st === 2 && n <= 1 && cs.w > 5) { cs.st = 3; cs.w = 0; wave(G, ['arquero', 'hoplita', 'hoplita', 'arquero'], E); G.units.push(new Creature(G, 'sirena', 140, 200), new Creature(G, 'sirena', 1500, 720)); }
      if (cs.st === 3 && n <= 1 && cs.w > 5) { cs.st = 4; cs.w = 0; wave(G, ['polemarca', 'hoplita', 'hoplita', 'arquero'], E); G.units.push(new Creature(G, 'sirena', 140, 720), new Creature(G, 'sirena', 1500, 200)); if (G.lives < 4) G.lives++; }
      if (cs.st === 4 && !n && cs.w > 4) { cs.st = 5; cs.w = 0; cs.nO = 7; G.events.push({ type: 'quake', x: MX, y: MY }); snd(G, 'titan', 0, 0); pop(G, 0, 0, '¡CARIBDIS!', '#ffd25a', { big: true, screen: true }); say(G, '¡Caribdis se traga el mar! ¡Icen la vela, jalen hacia la popa!', 'ariadna', 0.6); }
      if (cs.st === 5 && cs.w > 9) { cs.w = 0; if (n < 4) { wave(G, ['hoplita', 'hoplita'], E); G.units.push(new Creature(G, 'sirena', G.rng() < 0.5 ? 140 : 1500, 200)); } }
      if (cs.st === 5 && G.objs[0].tilt >= 1) { cs.st = 6; cs.w = 0; cs.hook = -1; for (const u of foes(G)) u.hurt(G, 999, { by: 0, el: 'wind', hilo: 1, dot: 1 }); snd(G, 'dawnW', 0, 0); G.events.push({ type: 'quake', x: MX, y: MY }); pop(G, 0, 0, '¡LA VELA SE HINCHA!', '#ffe08a', { big: true, screen: true }); say(G, '¡Eso es! ¡La Argo vuela otra vez!', 'ariadna', 0.5); }
      if (cs.st === 6 && cs.w > 4.5) cs.st = 9; } };
})();
