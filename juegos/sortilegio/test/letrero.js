// El letrero de fin de ronda («Ronda para J1», «Ronda para La máquina», «¡Empate!»…) sale solo al terminar la ronda y se va:
// · flujo normal: sale, se dibuja, se va al empezar la ronda siguiente; al ganar la partida, resultados sin letrero.
// · lo que lo dejaba pegado (Ignacio, 1 dic 2026): «Reiniciar» o «Salir» desde la pausa mientras está el letrero → la partida
//   nueva arrancaba con el letrero encima toda la ronda (y al volver a reiniciar seguía ahí). También con la Copa y en línea.
// node juegos/sortilegio/build.js && node juegos/sortilegio/test/letrero.js
const { chromium } = require('playwright'); const path = require('path');
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch(); const errs = [], R = {};
  const p = await (await b.newContext({ viewport: { width: 900, height: 420 } })).newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, 'index.html')); await wait(900);
  const duel = (wins = 3) => p.evaluate(w => { Game.start('duel', 1, { chars: ['galeras', 'zuhe'], arena: 'paramo', wins: w, level: 2 }); UI.show(null, false); }, wins);
  const play = () => p.evaluate(() => { Game.G.introT = 0; Game.G.countT = 0; Game.G.state = 'play'; });
  const st = () => p.evaluate(() => ({ state: Game.G.state, round: Game.G.round, banner: Game.G.banner && Game.G.banner.text, ui: UI.current }));
  const drawn = () => p.evaluate(() => !!Game.G.banner && Game.G.state === 'roundEnd'); // (el HUD lo dibuja solo en ese caso)
  // 1) flujo normal: ronda → letrero → ronda 2 sin letrero
  await duel(); await wait(200); await play(); await wait(100);
  await p.evaluate(() => Game.endRound(1, 'down')); await wait(500);
  R.sale = await st(); R.dibujado = await drawn();
  await wait(2600); R.siguiente = await st();
  // 2) partida ganada: resultados, sin letrero
  await duel(1); await wait(200); await play(); await p.evaluate(() => Game.endRound(0, 'down')); await wait(3200); R.ganada = await st();
  // 3) los casos que lo dejaban pegado
  for (const how of ['reiniciar', 'salir', 'revancha2']) {
    await duel(); await wait(200); await play(); await wait(100);
    await p.evaluate(() => Game.endRound(1, 'down')); await wait(400);
    if (how === 'reiniciar') await p.evaluate(() => document.querySelector('#s-pause [data-act="rematch"]').click());
    if (how === 'salir') { await p.evaluate(() => document.querySelector('[data-act="toTitle"]').click()); await wait(300); R.salirTitulo = await st(); await duel(); }
    if (how === 'revancha2') { await p.evaluate(() => document.querySelector('#s-pause [data-act="rematch"]').click()); await wait(300); await p.evaluate(() => document.querySelector('#s-pause [data-act="rematch"]').click()); }
    await wait(3000); await play(); await wait(600);
    R[how] = await st();
  }
  // 4) red de seguridad: aunque quedara un letrero viejo con la ronda en juego, no se dibuja y se quita
  await duel(); await wait(200); await play(); await p.evaluate(() => { Game.G.banner = { text: 'Ronda para La máquina', sub: '', t: 1, color: '#fff' }; }); await wait(300); R.viejo = await st();
  // 5) práctica: reiniciar justo después de caer no revive al mago de la partida anterior
  await p.evaluate(() => { Game.start('free', 1, { chars: ['galeras', 'zuhe'], arena: 'paramo', level: 2 }); UI.show(null, false); Game.G.introT = 0; Game.G.countT = 0; Game.G.state = 'play'; const m = Game.G.mages[1]; m.hp = 0; m.alive = false; Modes.onDown && Modes.onDown(Game.G, m); Game.start('free', 1, { chars: ['galeras', 'zuhe'], arena: 'paramo', level: 2 }); });
  await wait(1500); R.practica = await p.evaluate(() => Game.G.units.filter(u => u.isMage).length === Game.G.mages.length);
  console.log(JSON.stringify(R));
  const ok = R.sale.state === 'roundEnd' && /Ronda para/.test(R.sale.banner) && R.dibujado && R.siguiente.round === 2 && !R.siguiente.banner && R.ganada.state === 'matchEnd' && !R.ganada.banner && R.ganada.ui === 'results'
    && ['reiniciar', 'salir', 'revancha2'].every(k => R[k].state === 'play' && R[k].round === 1 && !R[k].banner) && !R.salirTitulo.banner && !R.viejo.banner && R.practica && !errs.length;
  console.log(errs.length ? 'ERRORES ' + errs.slice(0, 3).join(' | ') : 'sin errores');
  console.log(ok ? 'LETRERO OK' : 'LETRERO FALLA');
  await b.close();
})();
