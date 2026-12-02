// Terminar un torneo en línea (lo que le pasaba a Ignacio): cada aparato con su propio almacenamiento, sala por el servidor
// local (cd servidor && npx wrangler dev --port 8799).
// 1) Samuel es anfitrión y arma «Copa Galaxia» con Ignacio y Tomás; todos se van a medias → Ignacio y Tomás quedan con la copia.
// 2) Ignacio crea otra sala: le sale «TORNEO EN LÍNEA A MEDIAS» con Seguir y Terminarlo; Tomás entra y NO ve tablero viejo.
//    Ignacio lo sigue → Tomás lo ve; Ignacio lo termina desde el tablero → se va en los dos y no vuelve (ni al recargar).
// 3) Samuel abre sala con su copia de anfitrión (el torneo sigue en su tablero) → entra Ignacio → se cierra también allá.
// 4) Ignacio arma un torneo nuevo con «Torneo con todos». 5) Sin conexión: terminar desde el tablero y desde Ajustes.
const { chromium } = require('playwright');
const SRV = process.env.SERVER || 'http://127.0.0.1:8799';
const URL = (process.env.URL || 'http://127.0.0.1:8765/') + '?net=srv&server=' + SRV + '#online', OUT = process.env.OUT || '/tmp/';
const wait = ms => new Promise(r => setTimeout(r, ms));
const until = async (f, ms = 15000, step = 250) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await f()) return true; } catch (e) { /* aún no */ } await wait(step); } return false; };
(async () => {
  const b = await chromium.launch({ args: ['--disable-features=WebRtcHideLocalIpsWithMdns'] }); const errs = [], R = {};
  const dev = async name => { const ctx = await b.newContext({ viewport: { width: 1000, height: 700 } }); const p = await ctx.newPage(); p.on('pageerror', e => errs.push(name + ': ' + e.message)); await p.goto(URL); await wait(700); await p.fill('[data-pname="0"]', name); return p; };
  const host = async P => { await P.evaluate(() => GAMEHUB.go('online')); await wait(200); await tap(P, '#on-host'); await until(() => P.evaluate(() => Net.alive && !!Net.code)); return P.evaluate(() => Net.code); };
  const join = async (P, code) => { await P.evaluate(() => GAMEHUB.go('online')); await wait(200); await P.fill('#on-code', code); await tap(P, '#on-join'); };
  const all = (P, n) => until(() => P.evaluate(n => Net.room && Net.room.devices.length === n && Net.room.devices.every(d => d.host || d.open), n), 25000);
  // (la sala se vuelve a dibujar seguido: se toca por código para que el botón no «se mueva» entre buscarlo y tocarlo)
  const tap = (P, sel) => P.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('no está ' + s); e.click(); }, sel);
  const leave = async P => { await P.evaluate(() => { GAMEHUB.go('online'); const b = document.querySelector('#on-leave'); if (b) b.click(); }); await wait(400); };
  const txt = (P, sel) => P.evaluate(s => { const e = document.querySelector(s); return e ? e.innerText.replace(/\s+/g, ' ').trim() : ''; }, sel);
  const has = (P, re) => P.evaluate(r => new RegExp(r).test(document.querySelector('#v-online').innerText), re);
  const yes = async P => { await until(() => P.evaluate(() => !document.querySelector('#modal').hidden)); await P.click('[data-myes]'); await wait(300); };
  const S = await dev('Samuel'), I = await dev('Ignacio'), T = await dev('Tomás');
  try {

  // ---------- 1) Samuel arma «Copa Galaxia» y se van a medias ----------
  const c1 = await host(S); await join(I, c1); await join(T, c1); await all(S, 3);
  await tap(S, '#on-tour'); await wait(400); await S.click('[data-format="liga"]'); await wait(150);
  await S.evaluate(() => { const i = document.querySelector('[data-wname], input[data-w="name"], #w-name'); if (i) { i.value = 'Copa Galaxia'; i.dispatchEvent(new Event('input')); } });
  for (let k = 0; k < 6; k++) { if (await S.evaluate(() => !!GAMEHUB.Tour.T)) break; await S.click('[data-w="next"]'); await wait(250); }
  await S.evaluate(() => { GAMEHUB.Tour.T.name = 'Copa Galaxia'; GAMEHUB.Tour.save(); });
  const id = await S.evaluate(() => GAMEHUB.Tour.T.id);
  R.copias = await until(async () => (await I.evaluate(() => JSON.parse(localStorage.getItem('gamehub_tourNet') || 'null')?.id)) === id && (await T.evaluate(() => JSON.parse(localStorage.getItem('gamehub_tourNet') || 'null')?.id)) === id);
  await leave(I); await leave(T); await leave(S); await wait(500);

  // ---------- 2) Ignacio abre otra sala con la copia «a medias» ----------
  const c2 = await host(I); await wait(400);
  R.aMedias = await has(I, 'TORNEO EN LÍNEA A MEDIAS') && !!(await I.$('#on-tourkill')) && !!(await I.$('#on-tourtake'));
  await join(T, c2); await all(I, 2); await wait(800);
  R.tomasSinViejo = !(await T.$('.on-tour')); // la copia vieja de Tomás no sale como si estuviera en curso
  await I.screenshot({ path: OUT + 'nettourfin-amedias.png' });
  await tap(I, '#on-tourtake'); await wait(500);
  R.siguio = await I.evaluate(() => location.hash === '#torneo' && GAMEHUB.Tour.T && GAMEHUB.Tour.T.name === 'Copa Galaxia');
  R.tomasLoVe = await until(() => T.evaluate(() => !!document.querySelector('.on-tour')));
  // terminar desde el tablero
  await I.click('[data-t="end"]'); await yes(I); await wait(600);
  R.ignacioLimpio = await I.evaluate(id => ({ T: GAMEHUB.Tour.T, net: localStorage.getItem('gamehub_tourNet'), gone: GAMEHUB.Tour.gone(id), vista: location.hash }), id);
  R.ignacioSala = !(await has(I, 'A MEDIAS')) && !(await I.$('.on-tour'));
  R.tomasLimpio = await until(() => T.evaluate(() => !document.querySelector('.on-tour') && !localStorage.getItem('gamehub_tourNet')));
  R.tomasAviso = await txt(T, '.on-note');
  await T.screenshot({ path: OUT + 'nettourfin-tomas.png' });
  // recargar (como cerrar y abrir la app) y abrir sala otra vez: ya no vuelve
  await leave(T); await leave(I); await I.goto(URL); await wait(900); // (como cerrar y volver a abrir la app)
  R.trasRecargar = !(await has(I, 'A MEDIAS'));
  const c3 = await host(I); await wait(500);
  R.salaNueva = !(await has(I, 'A MEDIAS')) && !(await I.$('.on-tour'));

  // ---------- 3) Samuel trae su copia de anfitrión: al entrar Ignacio, se cierra también allá ----------
  await leave(I); await wait(300);
  R.samuelTiene = await S.evaluate(id => !!(GAMEHUB.Tour.T && GAMEHUB.Tour.T.id === id), id);
  const c4 = await host(S);
  await join(I, c4); R.conectados = await all(S, 2);
  R.samuelCerrado = await until(() => S.evaluate(() => !GAMEHUB.Tour.T));
  R.samuelAviso = await txt(S, '.on-note');
  await leave(I); await leave(S);

  // ---------- 4) torneo nuevo con los de la sala ----------
  const c5 = await host(I); await join(T, c5); await all(I, 2); await wait(400);
  await tap(I, '#on-tour'); await wait(400);
  for (let k = 0; k < 6; k++) { if (await I.evaluate(() => !!GAMEHUB.Tour.T)) break; await I.click('[data-w="next"]'); await wait(250); }
  R.nuevo = await I.evaluate(id => !!(GAMEHUB.Tour.T && GAMEHUB.Tour.T.online && GAMEHUB.Tour.T.id !== id), id);
  R.tomasNuevo = await until(() => T.evaluate(() => !!document.querySelector('.on-tour')));
  // terminarlo desde la sala (botón del panel)
  await I.evaluate(() => GAMEHUB.go('online')); await wait(300); await tap(I, '#on-tourend'); await yes(I); await wait(500);
  R.terminadoSala = await I.evaluate(() => !GAMEHUB.Tour.T) && await until(() => T.evaluate(() => !document.querySelector('.on-tour')));
  await leave(T); await leave(I);

  // ---------- 5) sin conexión: el tablero y Ajustes ----------
  await I.evaluate(() => GAMEHUB.go('torneo')); await wait(300);
  await I.fill('[data-name="0"]', 'Ana'); await I.fill('[data-name="1"]', 'Beto');
  for (let k = 0; k < 6; k++) { if (await I.evaluate(() => !!GAMEHUB.Tour.T)) break; await I.click('[data-w="next"]'); await wait(250); }
  await wait(300); const okLocal = await I.evaluate(() => !!GAMEHUB.Tour.T);
  if (okLocal) { await I.click('[data-t="end"]'); await yes(I); }
  R.local = okLocal && await I.evaluate(() => !GAMEHUB.Tour.T && !localStorage.getItem('gamehub_tour') && !!document.querySelector('#wstep'));
  await I.evaluate(() => GAMEHUB.go('home')); await wait(200);
  R.inicio = (await txt(I, '.tbanner .btn')).includes('Armar uno');
  // Ajustes → «Borrar el torneo en curso»
  await I.evaluate(() => GAMEHUB.go('torneo')); await wait(200);
  await I.fill('[data-name="0"]', 'Ana'); await I.fill('[data-name="1"]', 'Beto');
  for (let k = 0; k < 6; k++) { if (await I.evaluate(() => !!GAMEHUB.Tour.T)) break; await I.click('[data-w="next"]'); await wait(250); }
  await I.evaluate(() => GAMEHUB.go('ajustes')); await wait(300); await I.click('[data-clear="tour"]'); await yes(I);
  R.ajustes = await I.evaluate(() => !GAMEHUB.Tour.T && !localStorage.getItem('gamehub_tour'));

  } catch (e) { errs.push('PRUEBA: ' + e.message.split('\n')[0]); try { await I.screenshot({ path: OUT + 'nettourfin-error.png' }); } catch (e2) { /* nada */ } }
  console.log(JSON.stringify(R, null, 1));
  console.log({ errores: errs.slice(0, 5) });
  const ok = R.copias && R.aMedias && R.tomasSinViejo && R.siguio && R.tomasLoVe && !R.ignacioLimpio.T && !R.ignacioLimpio.net && R.ignacioLimpio.gone && R.ignacioLimpio.vista === '#online' && R.ignacioSala && R.tomasLimpio && /terminó el torneo/.test(R.tomasAviso)
    && R.trasRecargar && R.salaNueva && R.samuelTiene && R.samuelCerrado && /ya lo habían terminado/.test(R.samuelAviso) && R.nuevo && R.tomasNuevo && R.terminadoSala && R.local && R.inicio && R.ajustes && !errs.length;
  console.log(ok ? 'TERMINAR TORNEO OK' : 'TERMINAR TORNEO FALLA');
  await b.close();
})();
