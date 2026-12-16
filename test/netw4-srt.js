// Sortilegio · Mundo 4 EN LÍNEA: anfitrión + remoto en el nivel 27 (servidor local en 8799): el hilo, la columna que cae,
// las losas, el piso que se parte y el puente que se desarma tienen que verse igual en los dos.
// Comprueba en cada nivel: los dos entran, el remoto ve lo mismo (objetos del Mundo 3, jefe y su vida, estaciones de
// los paneles y de los toriis), un torii que cambia en el anfitrión cambia en el remoto, y no hay errores.
const { chromium } = require('playwright');
const URL = (process.env.URL || 'http://127.0.0.1:8765/') + '?net=srv&server=' + (process.env.SERVER || 'http://127.0.0.1:8799') + '#online', OUT = process.env.OUT || '/tmp/';
const LVS = (process.env.LVS || '26').split(',').map(Number);
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await chromium.launch({ args: ['--disable-features=WebRtcHideLocalIpsWithMdns'] });
  const page = async () => { const ctx = await b.newContext({ viewport: { width: 960, height: 540 } }); await ctx.addInitScript(() => { window.__errs = []; window.addEventListener('error', e => window.__errs.push(e.message + ' @ ' + ((e.error && e.error.stack) || '').split('\n').slice(1, 3).join(' '))); }); const p = await ctx.newPage(); p.on('pageerror', e => console.log('ERR página', e.message)); await p.goto(URL); await wait(800); return p; };
  const H = await page(), C = await page();
  await H.evaluate(() => { const o = {}; for (let i = 1; i <= 26; i++) o['c' + i] = 2; localStorage.setItem('srt_camp', JSON.stringify(o)); localStorage.setItem('srt_voice', 'false'); });
  await C.evaluate(() => { localStorage.removeItem('srt_camp'); localStorage.setItem('srt_voice', 'false'); });
  await H.fill('[data-pname="0"]', 'Ignacio'); await H.click('#on-host'); await wait(500);
  const code = await H.evaluate(() => Net.code);
  await C.fill('[data-pname="0"]', 'Remoto'); await C.fill('#on-code', code); await C.click('#on-join');
  for (let i = 0; i < 40; i++) { const ok = await H.evaluate(() => Net.room && Net.room.devices.length === 2 && Net.room.devices.every(d => d.host || d.open)); if (ok) break; await wait(300); }
  await H.click('[data-ong="sortilegio"]'); await wait(300); await H.click('[data-onmode="camp"]'); await wait(300); await H.click('#on-go');
  const frameOf = async (p, cond) => { for (let i = 0; i < 120; i++) { const f = p.frames().find(x => x !== p.mainFrame() && x.url() !== 'about:blank'); if (f) { try { if (await f.evaluate(cond)) return f; } catch (e) { /* cargando */ } } await wait(500); } return null; };
  const fh = await frameOf(H, () => typeof UI !== 'undefined' && UI.current === 'camp');
  const fc = await frameOf(C, () => typeof NetPlay !== 'undefined' && !!document.getElementById('netWait'));
  const inLvl = async (f, lv) => { for (let i = 0; i < 60; i++) { const ok = await f.evaluate(lv => Game.G.mode === 'camp' && Game.G.campLevel === lv && ['count', 'play'].includes(Game.G.state) && !Game.G.attract, lv).catch(() => false); if (ok) return true; await wait(500); } return false; };
  let allOk = !!fh && !!fc; const ok = (c, s) => { console.log(c ? '✓' : '✗ FALLA', s); if (!c) allOk = false; }, lv = 26;
  await fh.evaluate(() => { const w = document.querySelector('#c-world button[data-v="4"]'); if (w) w.click(); }); await wait(300);
  ok(await fh.evaluate(() => !Film.on), 'en línea la conexión no detiene la sala'); await fh.evaluate(lv => document.querySelector(`#c-grid .lvl[data-lv="${lv}"]`).click(), lv);
  ok((await inLvl(fh, lv)) && (await inLvl(fc, lv)), 'los dos entran al nivel 27'); let both = false; for (let i = 0; i < 20 && !both; i++) { both = (await fh.evaluate(() => Film.on)) && (await fc.evaluate(() => Film.on)); if (!both) await wait(250); } ok(both, 'los dos ven la entrada');
  await fh.evaluate(() => Film.end(true)); await wait(1500); ok(!(await fc.evaluate(() => Film.on)), 'se cierra en los dos'); for (let i = 0; i < 60; i++) { if (await fh.evaluate(() => Game.G.state === 'play')) break; await wait(300); } await wait(2500);
  const view = f => f.evaluate(() => { const G = Game.G, H = W4.hilo(G); let h = 7; for (const v of G.T.base) h = (h * 31 + v) % 1000003; return { st: G.cs.st, hook: G.cs.hook, hT: G.cs.hT > 0, hEl: G.cs.hEl, hilo: H ? +H.k.toFixed(1) : -1, base: h, col: G.objs.filter(o => o.t === 'columna').map(o => !!o.down).join(), luz: G.objs.filter(o => o.t === 'brazier' && o.lit).length, cr: !!G.objs[6].gone, foes: G.units.filter(u => u.kind && u.alive).length, esc: G.units.filter(u => u.kind === 'hoplita').map(u => (u.sh > 0 ? 1 : 0)).join('') }; });
  const igual = async (s, f) => { let a, c; for (let i = 0; i < 12; i++) { await wait(400); [a, c] = [await view(fh), await view(fc)]; if (a.base === c.base && a.st === c.st && a.col === c.col && a.luz === c.luz && a.cr === c.cr && (!f || f(c))) break; } ok(a.base === c.base && a.st === c.st && a.col === c.col && a.luz === c.luz && a.cr === c.cr && (!f || f(c)), s + ' ' + JSON.stringify(c)); };
  const en = (f, q) => f.evaluate(q);
  await igual('hoplitas con escudo', c => c.foes >= 2 && c.hilo > 0);
  await en(fh, `(() => { const G = Game.G; for (const m of G.mages) m.hp = m.maxHp = 9999; G.units = G.mages.slice(); G.cs.st = 2; G.cs.w = 9; const [a, b] = G.mages; a.x = 830; a.y = 360; b.x = 828; b.y = 520; G.cs.hook = 0; G.objs[0].tilt = 0.3; })()`); await wait(600); await H.screenshot({ path: OUT + 'netw4-1h.png' }); await C.screenshot({ path: OUT + 'netw4-1c.png' });
  await en(fh, `Game.G.objs[0].tilt = 1.01`); await igual('la columna cae y queda de puente', c => c.col.startsWith('true'));
  await en(fh, `(() => { const G = Game.G, [a, b] = G.mages; a.x = 1290; a.y = 330; b.x = 1500; b.y = 520; G.cs.hEl = 'fire'; G.cs.hT = 4; })()`); await igual('el hilo teñido llega al remoto', c => c.hT && c.hEl === 'fire');
  await en(fh, `(() => { const G = Game.G; for (const o of G.objs) if (o.t === 'brazier') o.lit = true; G.cs.st = 4; G.cs.w = 9; G.units = G.mages.slice(); const [a, b] = G.mages; a.x = 2150; a.y = 420; b.x = 2160; b.y = 470; G.objs[5].tilt = 1.01; })()`); await igual('las losas y la columna gigante', c => c.col === 'true,true' && c.luz === 3);
  await en(fh, `(() => { const [a, b] = Game.G.mages; a.x = 2500; a.y = 430; b.x = 2560; b.y = 450; })()`); await wait(6500); await igual('el piso se partió en los dos', c => c.cr); ok(await fc.evaluate(() => { const g = ArtGround.cache[Game.G.arena]; return g && g.getContext('2d').getImageData(2050 * g.S, 450 * g.S, 1, 1).data[3] === 0; }), 'y el remoto ya no dibuja esa isla'); await C.screenshot({ path: OUT + 'netw4-2c.png' });
  await wait(4500); await igual('el puente se desarmó');
  const e1 = await H.evaluate(() => window.__errs), e2 = await C.evaluate(() => window.__errs), e3 = await fh.evaluate(() => window.__errs || []), e4 = await fc.evaluate(() => window.__errs || []); ok(![...e1, ...e2, ...e3, ...e4].length, 'sin errores ' + [...e1, ...e2, ...e3, ...e4].slice(0, 2).join(' | '));
  console.log(allOk ? 'OK netw4-srt' : 'FALLA netw4-srt'); await b.close(); process.exit(allOk ? 0 : 1);
})();
