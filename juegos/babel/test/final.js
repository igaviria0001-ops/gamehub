/* Prueba del FINAL: vencido el Arquitecto, la puerta lleva a la cima; la escena (piedra angular, los siete sellos, el rayo),
   los créditos con lo que hicieron, el logro guardado (bab_logros) y la partida cerrada; tocar salta y vuelve a la portada.
   Uso: node juegos/babel/build.js && node juegos/babel/test/final.js   (OUT=/tmp/ para las capturas; VIEW=1280x720 para PC) */
const { chromium } = require('playwright');
const path = require('path');
const url = 'file://' + path.join(__dirname, 'index.html'), OUT = process.env.OUT || require('os').tmpdir() + '/';
const [VW, VH] = (process.env.VIEW || '844x390').split('x').map(Number), PC = VW >= 1000;
const ok = (c, m) => { if (!c) { console.log('FALLA: ' + m); process.exitCode = 1; } else console.log('ok · ' + m); };
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext(PC ? { viewport: { width: VW, height: VH } } : { viewport: { width: VW, height: VH }, deviceScaleFactor: 3, hasTouch: true, isMobile: true })).newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/willReadFrequently/.test(m.text())) errs.push(m.text()); });
  await p.goto(url); await p.waitForFunction(() => window.__babel && __babel.Main.ready);
  await p.evaluate(pc => { localStorage.removeItem('bab_logros'); if (!pc) __babel.touch(true); __babel.Main.skip('alch', 'dancer'); __babel.Game.setControl('human', 'ai'); }, PC);
  const pl = await p.evaluate(() => { const P = __babel.Game.floorPlan(7, 77), P6 = __babel.Game.floorPlan(6, 77); return { last: P.seq[P.subidaId].kind, six: P6.seq[P6.subidaId].kind }; });
  ok(pl.last === 'final' && pl.six === 'subida', 'en la Cima, después del jefe viene el final (en los demás pisos, la Subida) ' + JSON.stringify(pl));
  // la puerta del jefe vencido lleva al final
  const door = await p.evaluate(() => { const { Game } = __babel, G = Game.G; G.floor = Game.floorPlan(7, 77); G.playT = 3725; G.caidas = 3; Game.enterRoom(G.floor.bossId); G.trans = null; G.foes = []; G.boss = null; G.hazards = []; Game.roomCleared(true); return G.room.doors.map(d => d.kind).join(','); });
  ok(/final/.test(door), 'la puerta del Arquitecto vencido dice «la cima» (' + door + ')');
  const pid = await p.evaluate(() => { __babel.Partidas.write(); return __babel.Partidas.cur && __babel.Partidas.cur.id; });
  await p.evaluate(() => { const { Game } = __babel, G = Game.G; Game.enterRoom(G.floor.subidaId); G.trans = null; });
  await p.waitForTimeout(5200); await p.screenshot({ path: OUT + 'final-1-piedra' + (PC ? '-pc' : '') + '.png' });
  await p.waitForTimeout(5400); await p.screenshot({ path: OUT + 'final-2-rayo' + (PC ? '-pc' : '') + '.png' });
  const mid = await p.evaluate(() => ({ fin: !!__babel.Game.G.fin, rec: JSON.parse(localStorage.getItem('bab_logros') || 'null') }));
  ok(mid.fin && mid.rec && mid.rec.torres === 1 && mid.rec.mejor > 3700, 'al encenderse el rayo se anota el logro (' + JSON.stringify(mid.rec && { t: mid.rec.torres, m: mid.rec.mejor }) + ')');
  await p.waitForTimeout(5200); await p.screenshot({ path: OUT + 'final-3-creditos' + (PC ? '-pc' : '') + '.png' });
  await p.evaluate(pc => { if (pc) __babel.Game.press('ataque', 0); else __babel.Final.tap(); }, PC); await p.waitForTimeout(600);
  const end = await p.evaluate(id => ({ stage: __babel.Main.stage, fin: !!__babel.Game.G.fin, still: __babel.Partidas.all().some(x => x.id === id) }), pid);
  ok(!end.fin && end.stage > 0 && !end.still, 'tocar vuelve a la portada y la partida terminada ya no se puede seguir (' + JSON.stringify(end) + ')');
  ok(!errs.length, errs.length ? 'errores: ' + errs.slice(0, 3).join(' | ') : 'sin errores');
  await b.close();
})();
