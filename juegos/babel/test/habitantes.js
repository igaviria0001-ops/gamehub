/* Prueba de los HABITANTES CON OFICIO (fase 11): la tejedora presa en los Andes y la maestra de armas presa en Persia;
   al liberarlas se quedan en el campamento para siempre (en este aparato). El telar tiñe la ropa y teje la capa
   (los tintes de los jefes solo si nadie cae; la púrpura de la Viajera; el hilo de oro al completar la torre).
   El patio de armas templa el arma en otro tipo y enseña a olvidar los talentos. Capturas en celular y en PC.
   Uso: node juegos/babel/build.js && node juegos/babel/test/habitantes.js   (OUT=/tmp/ para las capturas) */
const { chromium } = require('playwright');
const path = require('path');
const url = 'file://' + path.join(__dirname, 'index.html'), OUT = process.env.OUT || require('os').tmpdir() + '/';
const ok = (c, m) => { if (!c) { console.log('FALLA: ' + m); process.exitCode = 1; } else console.log('ok · ' + m); };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/willReadFrequently/.test(m.text())) errs.push(m.text()); });
  await p.goto(url); await p.waitForFunction(() => window.__babel && __babel.Main.ready);
  await p.evaluate(() => { localStorage.removeItem('bab_habitantes'); localStorage.removeItem('bab_telar'); __babel.touch(true); __babel.Main.skip('guard', 'arch'); __babel.Game.setControl('human', 'ai'); });
  // 1 · en los Andes y en Persia siempre hay un prisionero; el mapa de los demás pisos no cambia
  const pr = await p.evaluate(() => { const out = []; for (const s of [7, 99, 1234, 55555]) for (const n of [4, 6]) out.push(__babel.Game.floorPlan(n, s).seq.some(x => x.role === 'prisionero')); return out; });
  ok(pr.every(Boolean), 'en los Andes (4) y en Persia (6) siempre hay un prisionero (' + pr.join(',') + ')');
  // 2 · la tejedora presa en los Andes: liberarla la deja en el campamento y da los tintes de base
  const freeIn = n => p.evaluate(n => { const { Game } = __babel, G = Game.G; const P = Game.floorPlan(n, 1234), node = P.seq.find(x => x.role === 'prisionero'); G.floor = P;
    Game.enterRoom(node.id); G.trans = null; G.foes = []; G.queue = []; G.cleared = true; const it = G.room.inter.find(x => /LIBERAR/.test(x.label() || '')); const h = G.heroes[0]; h.x = it.x; h.y = it.y;
    const who = G.room.npcs[0] && G.room.npcs[0].name; Game.press('ataque', 0); return { who, hab: Object.assign({}, G.hab), dev: JSON.parse(localStorage.getItem('bab_habitantes') || '{}'), tel: JSON.parse(localStorage.getItem('bab_telar') || '{}'), banner: G.banner && G.banner.s }; }, n);
  let r = await freeIn(4); await p.waitForTimeout(700); await p.screenshot({ path: OUT + 'habitantes-rescate.png' });
  ok(/tejedora/i.test(r.who) && r.hab.tejedora === 2 && r.dev.tejedora === 1, 'en los Andes está presa Mama Qori, la tejedora; liberada, se queda (' + JSON.stringify({ who: r.who, hab: r.hab, dev: r.dev }) + ')');
  ok((r.tel.tintes || []).length === 4 && (r.tel.tejidos || []).length === 2, 'al liberarla da 4 tintes y 2 tejidos (' + JSON.stringify(r.tel) + ')');
  ok(/TEJEDORA/.test(r.banner || ''), 'letrero: ' + r.banner);
  r = await freeIn(6); ok(/maestra/i.test(r.who) && r.hab.maestra === 2 && r.dev.maestra === 1, 'en Persia está presa Gordafarid, la maestra de armas (' + r.who + ')');
  // 3 · ya liberadas, el prisionero de los Andes es otro
  r = await p.evaluate(() => { const { Game } = __babel, G = Game.G; const P = Game.floorPlan(4, 1234), node = P.seq.find(x => x.role === 'prisionero'); G.floor = P; Game.enterRoom(node.id); G.trans = null; return G.room.npcs[0].name; });
  ok(!/tejedora/i.test(r), 'ya libre, en los Andes el prisionero es otro (' + r + ')');
  // 4 · el campamento: el telar y el patio de armas
  await p.evaluate(() => { const { Game } = __babel, G = Game.G; G.herrero = true; G.floor = Game.floorPlan(2, 1234); Game.enterRoom(0); G.trans = null; __babel.Torre.showMap(0); });
  await p.waitForTimeout(800);
  r = await p.evaluate(() => __babel.Game.G.room.inter.map(x => x.o.k));
  ok(r.includes('telar') && r.includes('armas') && r.includes('forja') && r.includes('baul'), 'el campamento tiene la forja, el telar, el patio de armas y el baúl (' + r.join(',') + ')');
  await p.evaluate(() => { const G = __babel.Game.G; G.heroes[0].x = 420; G.heroes[0].y = 300; G.heroes[1].x = 380; G.heroes[1].y = 320; });
  await p.waitForTimeout(400); await p.screenshot({ path: OUT + 'habitantes-campamento.png' });
  // 5 · el telar: se abre, un tinte se pone en el acto y se ve en el héroe; uno que falta no se puede
  const use = k => p.evaluate(k => { const G = __babel.Game.G, it = G.room.inter.find(x => x.o.k === k), h = G.heroes[0]; h.x = it.x; h.y = it.y; __babel.Game.press('ataque', 0); return __babel.Equipo.isOpen(); }, k);
  ok(await use('telar'), 'el telar se abre');
  r = await p.evaluate(() => { const H = __babel.Habitantes, G = __babel.Game.G, s0 = G.heroes[0].spr; const a = H.choose(0, 'tintes', 'cochinilla'), b2 = H.choose(0, 'tejidos', 'tocapu'), c = H.choose(0, 'tintes', 'aurora');
    return { a, b2, c, gear: G.gear[0], changed: G.heroes[0].spr !== s0, puesto: JSON.parse(localStorage.getItem('bab_telar')).puesto }; });
  ok(r.a && r.b2 && !r.c, 'se ponen la cochinilla y los tocapus; la aurora (del Gran Lobo) todavía no (' + JSON.stringify({ a: r.a, b: r.b2, c: r.c }) + ')');
  ok(r.gear.dye === 'cochinilla' && r.gear.weave === 'tocapu' && r.changed, 'el héroe se ve teñido y con el tejido (' + JSON.stringify(r.gear) + ')');
  ok(r.puesto.guard && r.puesto.guard.t === 'cochinilla', 'lo puesto se guarda por oficio (' + JSON.stringify(r.puesto) + ')');
  await p.waitForTimeout(400); await p.screenshot({ path: OUT + 'habitantes-telar.png' });
  // tocar una madeja con el dedo la pone
  const L = await p.evaluate(() => { const r = __babel.Habitantes.lay().dyes[2]; return { x: r.x + r.w / 2, y: r.y + r.h / 2 }; });
  await p.mouse.click(L.x, L.y); await p.waitForTimeout(200);
  ok(await p.evaluate(() => __babel.Game.G.gear[0].dye === 'anil'), 'tocar la madeja del añil la pone');
  await p.keyboard.press('Escape'); ok(await p.evaluate(() => !__babel.Equipo.isOpen()), 'Esc cierra el telar');
  // 6 · los jefes: su tejido siempre; su tinte solo si nadie cayó
  r = await p.evaluate(() => { const { Game, Equipo, Habitantes: H } = __babel, G = Game.G; G.bossFall = true; Equipo.bossDrop('lamassu'); const a = [H.owned('tintes', 'babilonia'), H.owned('tejidos', 'roseta')];
    G.bossFall = false; Equipo.bossDrop('esfinge'); return a.concat([H.owned('tintes', 'egipcio'), H.owned('tejidos', 'ondas')]); });
  ok(!r[0] && r[1] && r[2] && r[3], 'vencer al Lamassu cayendo: su tejido, no su tinte; a la Esfinge sin caer: los dos (' + r.join(',') + ')');
  await p.waitForFunction(() => { const b = __babel.Game.G.banner; return b && /TINTE NUEVO/.test(b.s); }, null, { timeout: 9000 }).catch(() => {}); r = await p.evaluate(() => __babel.Game.G.banner && __babel.Game.G.banner.s); ok(/TINTE NUEVO/.test(r || ''), 'letrero del tinte nuevo: ' + r);
  // 7 · el patio de armas: templar el arma (se queda con rareza, mejoras y rasgos)
  ok(await use('armas'), 'el patio de armas se abre');
  r = await p.evaluate(() => { const { Game, Equipo, Habitantes: H } = __babel, G = Game.G; G.parts = 30; G.gold = 500; const w = Equipo.make('lamassu', 'weapon', 3, 0); w.lvl = 1; w.tr = ['babilonia', 'norte']; G.eq[0] = Object.assign({}, G.eq[0], { weapon: w }); Equipo.sync(0);
    H.ui.sel = 2; return { ok: true }; });
  await p.waitForTimeout(300); await p.screenshot({ path: OUT + 'habitantes-armas.png' });
  r = await p.evaluate(() => { const { Game, Equipo } = __babel, G = Game.G; Equipo.act(0, 'templar', 2); const w = G.eq[0].weapon; return { wt: w.wt, rar: w.rar, lvl: w.lvl, tr: w.tr.join('+'), parts: G.parts, gold: G.gold, gwt: G.gear[0].wt }; });
  ok(r.wt === 2 && r.rar === 3 && r.lvl === 1 && r.tr === 'babilonia+norte' && r.gwt === 2, 'templar la lanza en alabarda: se queda legendaria, +1 y con sus dos rasgos (' + JSON.stringify(r) + ')');
  ok(r.parts === 24 && r.gold === 440, 'templar cuesta 6 partes y 60 de oro en el piso 2 (' + r.parts + ', ' + r.gold + ')');
  r = await p.evaluate(() => { const { Game, Equipo } = __babel, G = Game.G; const e2 = Object.assign({}, G.eq[0]); delete e2.weapon; G.eq[0] = e2; Equipo.act(0, 'templar', 3); const w = G.eq[0].weapon; return w ? { wt: w.wt, rar: w.rar } : null; });
  ok(r && r.wt === 3 && r.rar === 0, 'sin arma puesta forja una común del tipo elegido (' + JSON.stringify(r) + ')');
  // 8 · olvidar talentos: los puntos vuelven (en dos toques)
  r = await p.evaluate(() => { const { Game, Oficios, Habitantes: H } = __babel, G = Game.G; localStorage.setItem('bab_oficios_nivel', JSON.stringify({ guard: { xp: 2000, tal: [2, 1] } })); Oficios.load(); H.ui.tab = 'talentos';
    const before = Oficios.info(0); return { tal: before.tal, pts: before.pts }; });
  const W2 = await p.evaluate(() => { const B = __babel.Habitantes.lay().btn; return { x: B.x + B.w / 2, y: B.y + B.h / 2 }; });
  await p.waitForTimeout(300); await p.screenshot({ path: OUT + 'habitantes-talentos.png' });
  await p.mouse.click(W2.x, W2.y); const mid = await p.evaluate(() => __babel.Oficios.info(0).tal.join(','));
  await p.mouse.click(W2.x, W2.y); const after = await p.evaluate(() => { const O = __babel.Oficios.info(0); return { tal: O.tal, pts: O.pts }; });
  ok(mid === '2,1' && after.tal.join(',') === '0,0' && after.pts === r.pts + 3, 'olvidar pide confirmar y devuelve los 3 puntos (' + JSON.stringify({ antes: r, mid, despues: after }) + ')');
  await p.keyboard.press('Escape');
  // 9 · la partida guarda a las habitantes; una partida nueva ya las tiene en el campamento
  r = await p.evaluate(() => { __babel.Partidas.nueva(['guard', 'arch'], 'solo'); __babel.Partidas.write(); const s = __babel.Partidas.all()[0]; return s.habitantes; });
  ok(r && r.tejedora === 2 && r.maestra === 2, 'la partida guarda que las rescataron (' + JSON.stringify(r) + ')');
  r = await p.evaluate(() => { __babel.Main.skip('alch', 'dancer'); const G = __babel.Game.G; return { hab: G.hab, inter: G.room.inter.map(x => x.o.k) }; });
  ok(r.hab.tejedora === 1 && r.hab.maestra === 1 && r.inter.includes('telar') && r.inter.includes('armas'), 'en una partida nueva ya viven en el campamento (' + JSON.stringify(r) + ')');
  // 10 · la Viajera a veces da la púrpura; completar la torre da el hilo de oro
  r = await p.evaluate(() => { const H = __babel.Habitantes, G = __babel.Game.G; window.__rnd = Math.random; G.room.luckDone = false; const k0 = H.owned('tintes', 'purpura'); __babel.Habitantes.luck(300, 200); return [k0, H.owned('tintes', 'purpura')]; });
  ok(!r[0] && typeof r[1] === 'boolean', 'la Viajera tira la suerte una vez por sala (púrpura: ' + r[1] + ')');
  r = await p.evaluate(() => { const G = __babel.Game.G; G.fin = { saved: true }; __babel.Equipo.tick(0.016); G.fin = null; return __babel.Habitantes.owned('tintes', 'oro'); });
  ok(r, 'completar la torre da el hilo de oro');
  // 11 · las pantallas en PC (1280×720) se ven bien
  const pc = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); pc.on('pageerror', e => errs.push(e.message));
  await pc.goto(url); await pc.waitForFunction(() => window.__babel && __babel.Main.ready);
  await pc.evaluate(() => { localStorage.setItem('bab_habitantes', JSON.stringify({ tejedora: 1, maestra: 1 })); localStorage.setItem('bab_telar', JSON.stringify({ tintes: ['cochinilla', 'anil', 'chilca', 'qolle', 'egipcio'], tejidos: ['tocapu', 'escalonado', 'ondas'], puesto: { dancer: { t: 'egipcio', p: 'ondas' } } }));
    __babel.Main.skip('dancer', 'alch'); __babel.Game.setControl('human', 'ai'); __babel.Habitantes.open('telar', 0); });
  await pc.waitForTimeout(500); await pc.screenshot({ path: OUT + 'habitantes-telar-pc.png' });
  ok(await pc.evaluate(() => __babel.Game.G.gear[0].dye === 'egipcio'), 'lo puesto en el oficio se recuerda en la partida siguiente');
  await pc.evaluate(() => { __babel.Habitantes.close(); __babel.Habitantes.open('armas', 0); }); await pc.waitForTimeout(400); await pc.screenshot({ path: OUT + 'habitantes-armas-pc.png' });
  ok(!errs.length, errs.length ? 'errores: ' + errs.slice(0, 5).join(' | ') : 'sin errores');
  await b.close();
})();
