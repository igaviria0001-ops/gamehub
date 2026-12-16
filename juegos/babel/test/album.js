/* Prueba del ÁLBUM DE LA TORRE (fase 13): las fotos se toman solas en los mejores momentos (sin letreros ni botones),
   quedan guardadas al recargar, en cada subida se quedan las mejores, y el libro se abre en la portada y en el
   campamento: ver una foto, favorita, bajar, borrar; al terminar la torre pasan solas.
   Uso: node juegos/babel/build.js && node juegos/babel/test/album.js   (OUT=/tmp/ para las capturas) */
const { chromium } = require('./util'), path = require('path');
const url = 'file://' + path.join(__dirname, 'index.html'), OUT = process.env.OUT || require('os').tmpdir() + '/';
const ok = (c, m) => { if (!c) { console.log('FALLA: ' + m); process.exitCode = 1; } else console.log('ok · ' + m); };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true, acceptDownloads: true }); const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/willReadFrequently/.test(m.text())) errs.push(m.text()); });
  const start = async () => { await p.goto(url); await p.waitForFunction(() => window.__babel && __babel.Main.ready && __babel.Album.ready()); await p.evaluate(() => __babel.touch(true)); };
  // espera por tiempo de juego, no de reloj (en una máquina lenta da igual)
  const juego = async s => { const t0 = await p.evaluate(() => __babel.Game.G.time); await p.waitForFunction(t => __babel.Game.G.time >= t, t0 + s, { timeout: 60000 }); };
  const kinds = () => p.evaluate(() => __babel.Album.fotos().map(f => f.k + ':' + f.tit));
  const espera = async k => { try { await p.waitForFunction(k => __babel.Album.fotos().some(f => f.k === k), k, { timeout: 25000 }); return true; } catch (e) { return false; } };
  await start(); await p.evaluate(() => { __babel.Main.skip('guard', 'dancer'); __babel.Game.setControl('human', 'ai'); __babel.Torre.showMap(0); }); await juego(1.5);
  // 1 · la Ascensión doble
  await p.evaluate(() => { const { Game } = __babel, G = Game.G; Game.enterRoom(1, null); G.trans = null; }); await juego(2.5);
  await p.evaluate(() => { const { Game } = __babel, G = Game.G; G.dones = [[{ p: 'sol', slot: 'ataque' }], [{ p: 'marea', slot: 'ataque' }]]; G.lazo = 100; Game.ascension(); });
  ok(await espera('ascension'), 'la Ascensión doble deja su foto'); await juego(2.5);
  // 2 · la caída más tonta
  await p.evaluate(() => { const { Game } = __babel, G = Game.G; G.heroes[0].inv = 0; G.heroes[0].hp = 0.05; Game.hurtHero(G.heroes[0], 3, G.heroes[1]); }); ok(await espera('caida'), 'la caída más tonta también');
  // 3 · el golpe final al Lamassu
  await p.evaluate(() => { const { Game } = __babel, G = Game.G; Game.enterRoom(G.floor.bossId); G.trans = null; }); await juego(3.5);
  await p.evaluate(() => { const { Game } = __babel, G = Game.G; G.heroes.forEach(h => { h.hp = 1; h.down = false; h.x = G.boss.x - 40; h.y = G.boss.y + 20; }); G.boss.state = 'idle'; G.boss.hp = 1; Game.damage(G.boss, 60, G.heroes[0], 0, { big: true }); });
  ok(await espera('jefe'), 'el golpe final al jefe'); const bf = await p.evaluate(() => { const f = __babel.Album.fotos().find(f => f.k === 'jefe'); return { tit: f.tit, w: f.w, piso: f.piso, size: f.img.size, type: f.img.type }; });
  ok(bf.tit === 'Cae el Lamassu' && bf.piso === 1 && bf.size > 4000 && bf.size < 400000, 'con su título y liviana (' + JSON.stringify(bf) + ')');
  // 4 · un rescate y una mascota
  await p.evaluate(() => { const { Game } = __babel, G = Game.G, id = G.floor.seq.find(o => o.kind === 'meet' && o.role === 'prisionero').id; Game.enterRoom(id); G.trans = null; G.foes = []; G.queue = []; G.roomWaves = null; Game.roomCleared(true); }); await juego(0.6);
  await p.evaluate(() => { const G = __babel.Game.G, it = G.room.inter.find(x => x.o.k === 'cage'), h = G.heroes[0]; h.x = it.x; h.y = it.y; __babel.Game.press('ataque', 0); }); ok(await espera('rescate'), 'un rescate');
  await p.evaluate(() => { const { Game, Suerte } = __babel, G = Game.G; for (let i = 1; i < 999; i++) { const F = Game.floorPlan(1, Suerte.BASE + i * 31), o = F.seq.find(o => o.kind === 'sotano' && o.step === 2); if (o) { G.floor = F; F.path = [0, o.id]; Game.enterRoom(o.id); break; } } G.trans = null; G.foes = []; G.queue = []; }); await juego(0.8);
  await p.evaluate(() => { const G = __babel.Game.G, it = G.room.inter.find(x => x.o.k === 'pet'), h = G.heroes[0]; h.x = it.x; h.y = it.y; it.use(h); }); ok(await espera('mascota'), 'una mascota encontrada'); await juego(1);
  // 5 · quedan guardadas al recargar
  const n0 = (await kinds()).length; await start(); await p.waitForTimeout(500); const k1 = await kinds(); ok(n0 >= 5 && k1.length === n0, `al recargar siguen ahí (${n0}): ${k1.join(' · ')}`);
  // 6 · el libro en la portada: abrir, ver una, favorita, bajar, borrar
  await p.evaluate(() => { __babel.Main.stage = 1; }); const tapOn = async r => { await p.touchscreen.tap(r.x + r.w / 2, r.y + r.h / 2); await p.waitForTimeout(350); };
  await tapOn(await p.evaluate(() => __babel.Menus.lay(1, __babel.Main.state()).find(b => b.id === 'album'))); ok(await p.evaluate(() => __babel.Album.isOpen()), 'el botón «Álbum» de la portada abre el libro'); await p.waitForTimeout(700); await p.screenshot({ path: OUT + 'album-libro.png' });
  await tapOn(await p.evaluate(() => __babel.Album.lay().cards[0])); ok(await p.evaluate(() => !!__babel.Album.ui.big), 'tocar una foto la abre'); await p.screenshot({ path: OUT + 'album-foto.png' });
  const btn = id => p.evaluate(id => __babel.Album.lay().btns.find(b => b.id === id), id); await tapOn(await btn('fav')); ok(await p.evaluate(() => __babel.Album.ui.big.fav === 1), 'favorita');
  const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 8000 }).catch(() => null), p.evaluate(() => { navigator.canShare = undefined; }).then(() => btn('bajar')).then(tapOn)]); ok(dl && /BABEL .*\.png$/.test(dl.suggestedFilename()), 'bajar la postal (' + (dl && dl.suggestedFilename()) + ')'); if (dl) await dl.saveAs(OUT + 'album-postal.png');
  await tapOn(await btn('borrar')); await tapOn(await btn('borrar')); ok((await kinds()).length === n0 - 1 && await p.evaluate(() => !__babel.Album.ui.big), 'borrar pide confirmar y la quita');
  { // deslizar pasa la página y no abre la foto que está debajo del dedo
    const cdp = await p.context().newCDPSession(p), dedo = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] }), n = await p.evaluate(() => { const A = __babel.Album, L = A.fotos(), f = L[0]; while (L.length < 6) L.push(Object.assign({}, f, { id: 'copia' + L.length })); return L.length; }), c = await p.evaluate(() => __babel.Album.lay().cards[2]);
    const pasa = async dx => { const x = c.x + c.w / 2, y = c.y + c.h / 2; await dedo('touchStart', x, y); for (let k = 1; k <= 6; k++) { await dedo('touchMove', x + dx * k / 6, y); await p.waitForTimeout(16); } await dedo('touchEnd'); await p.waitForTimeout(300); return p.evaluate(() => ({ pg: __babel.Album.ui.page, big: !!__babel.Album.ui.big })); };
    const u = await pasa(-160), v = await pasa(160); ok(n > 4 && u.pg === 1 && !u.big && v.pg === 0 && !v.big, 'deslizar pasa la página sin abrir fotos'); await p.evaluate(() => { const L = __babel.Album.fotos(); for (let i = L.length - 1; i >= 0; i--) if (String(L[i].id).startsWith('copia')) L.splice(i, 1); }); }
  await tapOn(await p.evaluate(() => __babel.Album.lay().done)); ok(await p.evaluate(() => !__babel.Album.isOpen() && __babel.Main.stage === 1), 'cerrar vuelve a la portada');
  // 7 · en cada subida quedan las mejores (a lo sumo doce; las favoritas no se van)
  const pr = await p.evaluate(async () => { const A = __babel.Album, f0 = A.fotos()[0]; for (let i = 0; i < 30; i++) await A.put(Object.assign({}, f0, { id: 'x' + i, run: 'prueba', k: i < 7 ? 'jefe' : ['ascension', 'caida', 'secreta', 'evento', 'mascota'][i % 5], piso: 1 + i % 7, imp: i < 7 ? 9 : 1 + i % 5, fav: i === 29 ? 1 : 0, t: Date.now() + i })); A.prune('prueba'); await new Promise(r => setTimeout(r, 300)); const L = A.fotos().filter(f => f.run === 'prueba'); return { n: L.length, jefes: L.filter(f => f.k === 'jefe').length, fav: L.some(f => f.id === 'x29') }; });
  ok(pr.n <= 12 && pr.jefes === 7 && pr.fav, 'de 30 fotos quedan las mejores (' + JSON.stringify(pr) + ')');
  // 8 · en el campamento está el atril; al final, pasan solas
  await p.evaluate(() => { __babel.Main.skip('arch', 'alch'); __babel.Torre.showMap(0); }); await juego(1.5); await p.evaluate(() => { const G = __babel.Game.G, it = G.room.inter.find(x => x.o.k === 'album'), h = G.heroes[0]; h.x = it.x; h.y = it.y; G.banner = null; }); await juego(0.3); await p.screenshot({ path: OUT + 'album-atril.png' }); await p.evaluate(() => __babel.Game.press('ataque', 0)); ok(await p.evaluate(() => __babel.Album.isOpen()), 'el atril del campamento abre el álbum'); await p.evaluate(() => __babel.Album.close());
  await p.evaluate(() => { __babel.Album.open({ run: 'prueba', show: true }); }); await p.waitForTimeout(1800); await p.screenshot({ path: OUT + 'album-pasan.png' }); const s1 = await p.evaluate(() => __babel.Album.ui.show); await tapOn(await p.evaluate(() => __babel.Album.lay().saltar)); ok(s1 && await p.evaluate(() => !__babel.Album.isOpen()), 'al terminar pasan solas y se pueden saltar');
  ok(!errs.length, errs.length ? 'errores: ' + errs.slice(0, 5).join(' | ') : 'sin errores'); await b.close();
})();
