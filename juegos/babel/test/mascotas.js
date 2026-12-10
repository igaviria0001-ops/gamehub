/* Prueba de LAS MASCOTAS y LA CUIDADORA DE BESTIAS (fase 12): cada mascota escondida en su sala (sótano o sala
   secreta de su mundo), encontrarla la suma a la colección y se va con quien la encontró; lo sigue; cada una ayuda
   un poquito (distrae, trae oro, avisa trampas, encuentra grietas, flechas del cuervo, la cola que para un golpe).
   La cuidadora, presa en el Norte, arma el corral para cambiar de mascota. Capturas en celular y en PC.
   Uso: node juegos/babel/build.js && node juegos/babel/test/mascotas.js   (OUT=/tmp/ para las capturas) */
const { chromium } = require('playwright');
const path = require('path');
const url = 'file://' + path.join(__dirname, 'index.html'), OUT = process.env.OUT || require('os').tmpdir() + '/';
const ok = (c, m) => { if (!c) { console.log('FALLA: ' + m); process.exitCode = 1; } else console.log('ok · ' + m); };
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true })).newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/willReadFrequently/.test(m.text())) errs.push(m.text()); });
  await p.goto(url); await p.waitForFunction(() => window.__babel && __babel.Main.ready);
  await p.evaluate(() => { for (const k of ['bab_mascotas', 'bab_habitantes']) localStorage.removeItem(k); __babel.touch(true); __babel.Main.skip('guard', 'arch'); __babel.Game.setControl('human', 'ai'); });
  // entrar a la sala donde se esconde una mascota (busca una semilla que tenga esa sala)
  const enterPet = (n, want) => p.evaluate(([n, want]) => { const { Game } = __babel, G = Game.G;
    for (let s = 1; s < 400; s++) { const P = Game.floorPlan(n, s), node = P.seq.find(x => (want === 'sotano' ? x.kind === 'sotano' && x.step === 2 : x.kind === 'secret' && x.sub !== 'bajada'));
      if (node) { G.floor = P; Game.enterRoom(node.id); G.trans = null; G.foes = []; G.queue = []; G.cleared = true; const sp = G.room.petSpot; return sp ? { id: sp.id, x: sp.x, y: sp.y, seed: s } : { none: true, seed: s }; } } return null; }, [n, want]);
  const take = () => p.evaluate(() => { const { Game } = __babel, G = Game.G, sp = G.room.petSpot, h = G.heroes[0]; h.x = sp.x; h.y = sp.y + 8; const it = G.room.inter.find(x => x.o.k === 'pet'); const lab = it && it.label(); Game.press('ataque', 0);
    return { lab, pet: G.pet.slice(), rec: JSON.parse(localStorage.getItem('bab_mascotas') || '{}'), banner: G.banner && G.banner.s }; });
  // 1 · el Lamassu cachorro en la cisterna de Babilonia
  let r = await enterPet(1, 'sotano'); ok(r && r.id === 'lamassu', 'en la cisterna de Babilonia duerme el Lamassu cachorro (' + JSON.stringify(r) + ')');
  await p.evaluate(() => { const G = __babel.Game.G, sp = G.room.petSpot; G.heroes[0].x = sp.x + 40; G.heroes[0].y = sp.y + 20; G.torch = null; }); await p.waitForTimeout(500); await p.screenshot({ path: OUT + 'mascotas-escondida.png' });
  r = await take(); ok(r.lab === 'ACERCARSE' && r.pet[0] === 'lamassu' && r.rec.tiene.includes('lamassu') && r.rec.lleva.guard === 'lamassu', 'acercarse: se va con el Guardián y queda en la colección (' + JSON.stringify({ pet: r.pet, rec: r.rec }) + ')');
  ok(/UNA MASCOTA/.test(r.banner || ''), 'letrero: ' + r.banner);
  // 2 · el escarabajo dorado en una sala secreta de Egipto (y lo encuentra la Arquera)
  r = await enterPet(2, 'secret'); ok(r && r.id === 'escarabajo', 'en una sala secreta de Egipto, el escarabajo dorado (' + JSON.stringify(r) + ')');
  r = await p.evaluate(() => { const { Game } = __babel, G = Game.G, sp = G.room.petSpot, h = G.heroes[1]; G.ctrl[1] = 'human'; h.x = sp.x; h.y = sp.y + 8; Game.press('ataque', 1); return G.pet.slice(); });
  ok(r[0] === 'lamassu' && r[1] === 'escarabajo', 'la Arquera se lleva el escarabajo; el Guardián sigue con su cachorro (' + r.join(',') + ')');
  // 3 · los demás lugares: el monito en el cenote, el cuervo en la cueva de hielo, el pavo en Persia
  for (const [n, w, id] of [[3, 'sotano', 'mono'], [5, 'sotano', 'cuervo'], [6, 'secret', 'pavo']]) { r = await enterPet(n, w); ok(r && r.id === id, 'piso ' + n + ': ' + id + ' (' + JSON.stringify(r) + ')'); }
  // 4 · siguen a su dueño
  await p.evaluate(() => { const { Game } = __babel, G = Game.G; G.floor = Game.floorPlan(1, 7); const node = G.floor.seq.find(x => x.kind === 'fight'); Game.enterRoom(node.id); G.trans = null; __babel.Torre.showMap(0); G.heroes[0].x = 300; G.heroes[0].y = 300; });
  await p.waitForTimeout(1500);
  r = await p.evaluate(() => { const M = __babel.Mascotas, G = __babel.Game.G; return M.P.map((q, i) => q ? Math.round(Math.hypot(q.x - G.heroes[i].x, q.y - G.heroes[i].y)) : -1); });
  ok(r[0] >= 0 && r[0] < 50 && r[1] >= 0 && r[1] < 60, 'cada mascota anda cerca de su dueño (' + r.join(', ') + ' px)');
  await p.screenshot({ path: OUT + 'mascotas-pelea.png' });
  // 5 · el cachorro distrae a la que iba a golpear; el escarabajo trae oro
  r = await p.evaluate(() => { const { Game, Mascotas: M } = __babel, G = Game.G; __babel.hold = true; G.foes.length = 0; G.queue = [];
    const h = G.heroes[0]; G.foes.push({ kind: 'golem', x: h.x + 30, y: h.y, vx: 0, vy: 0, face: -1, anim: 'walk', at: 0, hp: 200, max: 200, state: 'wind', t: 0, hurt: 0, last: [-9, -9], alpha: 1, r: 14, tele: null, mark: 0, slow: 0 });
    M.P[0].cd = 0; __babel.Equipo.tick(0.016); const e = G.foes[0]; const out = { ceg: e.st && e.st.cegado, st: e.state };
    const g0 = G.gold; G.loot.push({ x: G.heroes[1].x + 200, y: G.heroes[1].y, t: 0.5, kind: 'gold', vz: 0, z: 0 }); M.P[1].cd = 0; __babel.Equipo.tick(0.016); out.oro = G.gold - g0; __babel.hold = false; return out; });
  ok(r.ceg > 0 && r.st === 'rec', 'el Lamassu cachorro distrae a la criatura que iba a golpear (' + JSON.stringify(r) + ')');
  ok(r.oro === 4, 'el escarabajo trae una moneda lejana con +1 (' + r.oro + ' de oro)');
  // 6 · el pavo real para un golpe; el cuervo pone flechas (se dibuja sin errores)
  r = await p.evaluate(() => { const { Game, Mascotas: M } = __babel, G = Game.G; M.addOwned('pavo'); M.addOwned('cuervo'); M.choose(0, 'pavo'); M.choose(1, 'cuervo'); const h = G.heroes[0]; h.inv = 0; h.hp = 1; h.pavo = 1;
    const hit = Game.hurtHero(h, 0.3, { x: h.x + 10, y: h.y }); return { hit, hp: h.hp, pavo: h.pavo, pet: G.pet.slice() }; });
  ok(r.hit && r.hp === 1 && r.pavo === 0, 'el pavo real abre la cola y para el golpe (' + JSON.stringify(r) + ')');
  await p.evaluate(() => { const G = __babel.Game.G; G.foes.forEach(e => { e.x = -200; e.state = 'walk'; }); }); await p.waitForTimeout(500); await p.screenshot({ path: OUT + 'mascotas-cuervo.png' });
  // 7 · la cuidadora presa en el Norte; el corral en el campamento con las mascotas que no van con nadie
  r = await p.evaluate(() => { const { Game } = __babel, G = Game.G; const P = Game.floorPlan(5, 1234), node = P.seq.find(x => x.role === 'prisionero'); G.floor = P; Game.enterRoom(node.id); G.trans = null; G.foes = []; G.queue = []; G.cleared = true;
    const who = G.room.npcs[0].name, it = G.room.inter.find(x => /LIBERAR/.test(x.label() || '')), h = G.heroes[0]; h.x = it.x; h.y = it.y; Game.press('ataque', 0); return { who, hab: Object.assign({}, G.hab) }; });
  ok(/cuidadora/i.test(r.who) && r.hab.cuidadora === 2, 'en el Norte está presa Ylva, la cuidadora de bestias (' + r.who + ')');
  await p.evaluate(() => { const { Game } = __babel, G = Game.G; G.floor = Game.floorPlan(2, 1234); Game.enterRoom(0); G.trans = null; __babel.Torre.showMap(0); G.heroes[0].x = 160; G.heroes[0].y = 300; G.heroes[1].x = 200; G.heroes[1].y = 320; });
  await p.waitForTimeout(900); await p.screenshot({ path: OUT + 'mascotas-corral.png' });
  r = await p.evaluate(() => { const G = __babel.Game.G; return { inter: G.room.inter.map(x => x.o.k), corral: !!G.room.corral }; });
  ok(r.inter.includes('corral') && r.corral, 'el corral en el campamento (' + r.inter.join(',') + ')');
  r = await p.evaluate(() => { const G = __babel.Game.G, it = G.room.inter.find(x => x.o.k === 'corral'), h = G.heroes[0]; h.x = it.x; h.y = it.y; __babel.Game.press('ataque', 0); return __babel.Equipo.isOpen(); });
  ok(r, 'el corral se abre');
  const card = await p.evaluate(() => { const c = __babel.Habitantes.lay().cards.find(c => c.id === 'lamassu'); return { x: c.x + c.w / 2, y: c.y + c.h / 2 }; });
  await p.mouse.click(card.x, card.y); await p.waitForTimeout(300);
  r = await p.evaluate(() => ({ pet: __babel.Game.G.pet.slice(), lleva: JSON.parse(localStorage.getItem('bab_mascotas')).lleva }));
  ok(r.pet[0] === 'lamassu' && r.lleva.guard === 'lamassu', 'tocar el cachorro: el Guardián lo vuelve a llevar (' + JSON.stringify(r) + ')');
  await p.screenshot({ path: OUT + 'mascotas-corral-pantalla.png' });
  const none = await p.evaluate(() => { const c = __babel.Habitantes.lay().cards.find(c => c.id === 'condor'); return { x: c.x + c.w / 2, y: c.y + c.h / 2 }; });
  await p.mouse.click(none.x, none.y); r = await p.evaluate(() => __babel.Game.G.pet[0]); ok(r === 'lamassu', 'una que no se encontró no se puede llevar (sigue ' + r + ')');
  await p.keyboard.press('Escape');
  // 8 · una partida nueva: cada oficio sale con la suya
  r = await p.evaluate(() => { __babel.Main.skip('guard', 'arch'); return __babel.Game.G.pet.slice(); }); ok(r[0] === 'lamassu' && r[1] === 'cuervo', 'en una partida nueva cada oficio sale con su mascota (' + r.join(',') + ')');
  // 9 · en PC
  const pc = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); pc.on('pageerror', e => errs.push(e.message));
  await pc.goto(url); await pc.waitForFunction(() => window.__babel && __babel.Main.ready);
  await pc.evaluate(() => { localStorage.setItem('bab_habitantes', JSON.stringify({ cuidadora: 1 })); localStorage.setItem('bab_mascotas', JSON.stringify({ tiene: ['lamassu', 'mono', 'pavo', 'cuervo'], lleva: { dancer: 'mono' } }));
    __babel.Main.skip('dancer', 'alch'); __babel.Game.setControl('human', 'ai'); __babel.Habitantes.open('corral', 0); });
  await pc.waitForTimeout(500); await pc.screenshot({ path: OUT + 'mascotas-corral-pc.png' });
  ok(!errs.length, errs.length ? 'errores: ' + errs.slice(0, 5).join(' | ') : 'sin errores');
  await b.close();
})();
