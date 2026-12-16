// BABEL en línea: anfitrión + remoto en la sala de GameHub (señal por BroadcastChannel, WebRTC real).
// Necesita docs/ servido en :8765 (cd docs && python3 -m http.server 8765) y `node build.js` antes.
// Comprueba: elegir oficio en la sala de espera; los dos entran a la misma sala; el remoto ve las criaturas y su héroe se
// mueve, ataca y rueda con SUS teclas (en el anfitrión); tarjetas de los Patronos por turnos (cada quien en su aparato);
// cambio de sala y jefe en los dos; la partida en línea queda guardada en los dos; «Seguir una partida» la retoma.
// MOB=1: con red de datos móviles simulada (60 ms, vaivén, 3 % de pérdida, rachas). OUT=/tmp/ para las capturas.
const { chromium } = require('playwright');
const BASE = process.env.URL || 'http://127.0.0.1:8765/', OUT = process.env.OUT || '/tmp/';
const Q = 'net=bc' + (process.env.MOB ? '&netmob=1' : '');
const wait = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok · ' : 'FALLA: ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--disable-features=WebRtcHideLocalIpsWithMdns'] });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 } }); const errs = [];
  await ctx.addInitScript(() => { window.__errs = []; addEventListener('error', e => window.__errs.push(String(e.message).slice(0, 200))); });
  const page = async () => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('c:' + m.text().slice(0, 160)); }); await p.goto(BASE + '?' + Q + '#online'); await wait(700); return p; };
  const H = await page(), C = await page();
  await H.evaluate(() => localStorage.removeItem('bab_partidas'));
  await H.fill('[data-pname="0"]', 'Ana'); await H.click('#on-host'); await wait(400);
  const code = await H.evaluate(() => Net.code);
  await C.fill('[data-pname="0"]', 'Beto'); await C.fill('#on-code', code); await C.click('#on-join');
  for (let i = 0; i < 80; i++) { if (await H.evaluate(() => Net.room && Net.room.devices.length === 2 && Net.room.devices.every(d => d.host || d.open))) break; await wait(300); }
  await H.click('[data-ong="babel"]'); await wait(500);
  const sala = await H.evaluate(() => document.querySelector('#on-play') && document.querySelector('#on-play').textContent.replace(/\s+/g, ' ').slice(0, 900));
  ok(/Partida nueva/.test(sala) && /Seguir una partida/.test(sala), 'la sala muestra BABEL con «Partida nueva» y «Seguir una partida»');
  await H.click('[data-onmode="nueva"]'); await wait(200); await H.click('#on-go');
  const frameOf = async (p, cond) => { for (let i = 0; i < 120; i++) { const f = p.frames().find(x => x !== p.mainFrame() && x.url() !== 'about:blank'); if (f) { try { if (await f.evaluate(cond)) return f; } catch (e) { /* cargando */ } } await wait(400); } return null; };
  // elegir oficio: el anfitrión la Danzante, el remoto la Alquimista
  const fhp = await frameOf(H, () => typeof NetPlay !== 'undefined' && NetPlay.pickState.on), fcp = await frameOf(C, () => typeof NetPlay !== 'undefined' && NetPlay.pickState.on);
  ok(!!fhp && !!fcp, 'los dos ven la sala de espera para elegir oficio');
  const pickIn = async (f, id) => f.evaluate(id => { const b = [...document.querySelectorAll('#netWait button')].find(x => x.dataset.id === id); if (b) b.click(); }, id);
  if (fhp) await pickIn(fhp, 'dancer'); if (fcp) await pickIn(fcp, 'alch'); await wait(400);
  await H.screenshot({ path: OUT + 'netbabel-pick.png' });
  for (const f of [fhp, fcp]) if (f) await f.evaluate(() => { const b = [...document.querySelectorAll('#netWait .pf button')].find(x => !x.classList.contains('no')); if (b) b.click(); });
  const inGame = () => typeof Game !== 'undefined' && Game.G.net && !!Game.G.floor && Game.G.heroes.length === 2;
  const fh = await frameOf(H, inGame), fc = await frameOf(C, inGame);
  ok(!!fh && !!fc, 'los dos entran a la torre');
  const kinds = async f => f.evaluate(() => Game.G.heroes.map(h => h.kind).join('+'));
  ok((await kinds(fh)) === 'dancer+alch' && (await kinds(fc)) === 'dancer+alch', 'cada quien con el oficio que eligió: ' + (await kinds(fh)));
  // a la primera sala de combate
  await fh.evaluate(() => Game.enterRoom(1, 'don')); await wait(2500);
  const view = f => f.evaluate(() => { const G = Game.G; return { idx: G.floor.idx, kind: G.floor.seq[G.floor.idx].kind, foes: G.foes.filter(e => e.state !== 'die').length, h1: [Math.round(G.heroes[1].x), Math.round(G.heroes[1].y)] }; });
  let vh = await view(fh), vc = await view(fc);
  ok(vh.idx === 1 && vc.idx === 1 && vc.kind === 'fight', 'los dos en la sala 1');
  ok(vc.foes > 0 && Math.abs(vc.foes - vh.foes) <= 1, `el remoto ve las criaturas (anfitrión ${vh.foes}, remoto ${vc.foes})`);
  // el remoto camina con sus teclas (WASD = su héroe, el J2 de la partida)
  const x0 = (await view(fh)).h1[0];
  await fc.evaluate(() => { Game.Input.keys.d = true; }); await wait(900); await fc.evaluate(() => { Game.Input.keys.d = false; });
  await wait(400); vh = await view(fh); vc = await view(fc);
  ok(vh.h1[0] > x0 + 40, `el héroe del remoto se movió en el anfitrión (${x0} → ${vh.h1[0]})`);
  ok(Math.abs(vh.h1[0] - vc.h1[0]) < 30, `y donde lo ve el remoto coincide (${vh.h1[0]} / ${vc.h1[0]})`);
  // ataque y esquive del remoto (un toque cada uno)
  const animsH = []; const watchA = setInterval(async () => { try { animsH.push(await fh.evaluate(() => Game.G.heroes[1].anim)); } catch (e) { /* nada */ } }, 60);
  await fc.evaluate(() => Game.press('ataque', 1)); await wait(700); await fc.evaluate(() => Game.press('esquive', 1)); await wait(700); clearInterval(watchA);
  ok(animsH.some(a => /^a\d$/.test(a)) && animsH.includes('roll'), 'el remoto ataca y rueda (lo ve el anfitrión): ' + [...new Set(animsH)].join(','));
  await H.screenshot({ path: OUT + 'netbabel-host.png' }); await C.screenshot({ path: OUT + 'netbabel-remoto.png' });
  // se despeja la sala: tarjetas de los Patronos por turnos
  const xa0 = await fc.evaluate(() => Oficios.rec('alch').xp);
  await fh.evaluate(() => { const G = Game.G; G.queue = []; G.wave = 9; G.foes.forEach((e, k) => { e.hp = 1; Game.damage(e, 99, G.heroes[k % 2], 100, { big: true }); }); });
  let bo = null; for (let i = 0; i < 30 && !bo; i++) { await wait(300); bo = await fc.evaluate(() => Game.G.boonOffer && { order: Game.G.boonOffer.order, step: Game.G.boonOffer.step, n: Game.G.boonOffer.cards.length }); }
  ok(!!bo && bo.n === 3, 'el remoto ve las tres tarjetas de los Patronos'); if (!bo) console.log('  anfitrión:', JSON.stringify(await fh.evaluate(() => ({ cl: Game.G.cleared, rew: Game.G.reward, bo: !!Game.G.boonOffer, foes: Game.G.foes.length, t: Game.G.time, errs: window.__errs }))), errs.filter(e => !/404/.test(e)));
  // tres tarjetas de espacios distintos (al azar podían salir dos del mismo espacio: la segunda reemplaza y la cuenta daba 2)
  await fh.evaluate(() => { const O = Game.G.boonOffer; if (O) O.cards = [{ p: 'sol', slot: 'ataque' }, { p: 'marea', slot: 'especial' }, { p: 'raiz', slot: 'pasivo' }]; }); await wait(400);
  const takeTurn = async () => { for (const [f, seat] of [[fh, 0], [fc, 1]]) await f.evaluate(seat => { const O = Game.G.boonOffer; if (O && O.order[O.step] === seat) { const mine = (Game.G.dones[seat] || []).map(d => d.slot), c = O.cards.find(x => x.duo || !mine.includes(x.slot)) || O.cards[0]; Dones.take(c); } }, seat); }; // (una de otro espacio: si no, reemplaza y no suma)
  for (let i = 0; i < 12; i++) { await takeTurn(); await wait(350); if (!(await fh.evaluate(() => !!Game.G.boonOffer))) break; } await wait(700);
  const dn = await fh.evaluate(() => Game.G.dones.map(d => d.length)), dnc = await fc.evaluate(() => Game.G.dones.map(d => d.length));
  ok(dn[0] + dn[1] === 3 && JSON.stringify(dn) === JSON.stringify(dnc), `cada uno eligió en su turno (dones ${JSON.stringify(dn)} · remoto ve ${JSON.stringify(dnc)})`);
  // nivel del oficio: el anfitrión cuenta la experiencia y el aparato del remoto la guarda; los talentos del remoto llegan al anfitrión
  const xa1 = await fc.evaluate(() => Oficios.rec('alch').xp), xr = await fh.evaluate(() => Game.G.xpRun.slice());
  ok(xa1 - xa0 >= 16 && xr[1] >= 16, `el remoto gana su experiencia (${xa0} → ${xa1}; el anfitrión contó ${xr})`);
  await fc.evaluate(() => { Oficios.gain(1, 300); Oficios.spend(1, 0); }); await wait(1500);
  const tl = await fh.evaluate(() => ({ tal: Game.G.tal[1], lv: Oficios.lvl(1) })), lvc = await fc.evaluate(() => Oficios.lvl(1));
  ok(tl.tal[0] === 1 && tl.lv === lvc && lvc >= 2, `su talento y su nivel llegan al anfitrión (${JSON.stringify(tl)} · remoto nivel ${lvc})`);
  // la torre de verdad en línea: el mercader (compra el remoto), lo que dice, cruzar una puerta y la grieta
  await fh.evaluate(() => { const G = Game.G, n = G.floor.seq.find(n => n.kind === 'shop'); Game.enterRoom(n.id); G.trans = null; G.gold = 300; }); await wait(1800);
  const shopC = await fc.evaluate(() => ({ kind: Game.G.room.node && Game.G.room.node.kind, items: (Game.G.room.items || []).length }));
  ok(shopC.kind === 'shop' && shopC.items === 4, 'los dos en el mercader con su mercancía (' + JSON.stringify(shopC) + ')');
  await fh.evaluate(() => { const G = Game.G, it = G.room.inter[0], h = G.heroes[1]; h.x = it.x; h.y = it.y; h.vx = h.vy = 0; }); await wait(300);
  await fc.evaluate(() => Game.press('ataque', 1)); await wait(1500);
  const buyH = await fh.evaluate(() => [Torre.RS.u[0], Game.G.gold]), buyC = await fc.evaluate(() => [Torre.RS.u[0], Game.G.gold, !!Torre.RS.say]);
  ok(buyH[0] === 1 && buyC[0] === 1 && buyH[1] === buyC[1] && buyH[1] < 300, `el remoto compra y los dos lo ven (oro ${buyH[1]} / ${buyC[1]})`);
  ok(buyC[2], 'el remoto ve lo que dice el mercader');
  await C.screenshot({ path: OUT + 'netbabel-mercader-remoto.png' });
  const from = await fh.evaluate(() => Game.G.floor.idx);
  await fh.evaluate(() => { const G = Game.G, d = G.room.doors[0], h = G.heroes[0]; h.x = d.x; h.y = G.room.bounds[2] + 2; });
  let card = null; for (let i = 0; i < 20 && !card; i++) { await wait(100); card = await fc.evaluate(() => Game.G.trans && Game.G.trans.card && Game.G.trans.ph + ':' + Game.G.trans.card.title); }
  ok(!!card, 'el remoto ve el cruce de la puerta y su tarjeta (' + card + ')');
  await wait(2600);
  const toH = await fh.evaluate(() => Game.G.floor.idx), toC = await fc.evaluate(() => Game.G.floor.idx);
  ok(toH !== from && toH === toC, `los dos llegan a la sala siguiente (${from} → ${toH} / ${toC})`);
  await fh.evaluate(() => { const G = Game.G, n = G.floor.seq.find(n => n.secret != null); Game.enterRoom(n.id, null, true); G.trans = null; G.boonOffer = null; }); await wait(1200);
  // la grieta se golpea entre los dos: uno en cada celular, a la vez
  for (let i = 0; i < 6; i++) { await fh.evaluate(() => { const G = Game.G, it = G.room.inter.find(x => x.o.k === 'crack'); G.heroes.forEach((h, k) => { h.x = it.x + (k ? 14 : -14); h.y = it.y; h.vx = h.vy = 0; h.anim = 'idle'; }); });
    await wait(150); await fc.evaluate(() => Game.press('ataque', 1)); await fh.evaluate(() => Game.press('ataque', 0)); await wait(700); if (await fh.evaluate(() => Game.G.room.doors.some(d => d.secret))) break; }
  await wait(1500);
  const secC = await fc.evaluate(() => Game.G.room.doors.some(d => d.secret));
  ok(secC, 'la grieta rota abre la puerta secreta también en el remoto');
  // la sala del jefe: el remoto ve al Lamassu
  await fh.evaluate(() => Game.enterRoom(Game.G.floor.bossId)); await wait(3500);
  const boss = await fc.evaluate(() => Game.G.boss && { st: Game.G.boss.state, hp: Game.G.boss.hp, kind: Game.G.room.kind });
  ok(!!boss && boss.kind === 'boss', 'el remoto ve al Lamassu en la sala del jefe: ' + JSON.stringify(boss));
  await C.screenshot({ path: OUT + 'netbabel-jefe-remoto.png' });
  // guardado en los dos (el remoto recibe la copia)
  const saves = await fc.evaluate(() => { const L = JSON.parse(localStorage.getItem('bab_partidas') || '{}').list || []; return L.filter(p => p.mode === 'linea').map(p => [p.idx, p.kinds.join('+'), (p.nombres || []).join('+')]); });
  const bossId = await fh.evaluate(() => Game.G.floor.bossId);
  ok(saves.length >= 1 && saves[0][0] === bossId && saves[0][2] === 'Ana+Beto', 'la partida en línea queda guardada (copia del remoto): ' + JSON.stringify(saves[0]));
  // medidas de la red
  const st = await fc.evaluate(() => NetPlay.stats), sz = await fh.evaluate(() => NetPlay.stats.sz);
  console.log(`red · instantánea ~${sz} B · colchón ${st.lag} ms · hambre ${(100 * st.hungry / Math.max(1, st.fr)).toFixed(1)} % · perdidas ${st.miss}`);
  ok(sz > 0 && sz < 1500, 'instantánea pequeña (' + sz + ' B)');
  // de vuelta a la sala y «Seguir una partida»
  await fh.evaluate(() => Main.netBegin && Hub.exit()); await wait(2500);
  await H.click('[data-ong="babel"]').catch(() => {}); await wait(300);
  await H.click('[data-onmode="seguir"]'); await wait(200); await H.click('#on-go');
  const fh2 = await frameOf(H, () => typeof Main !== 'undefined' && Main.stage === 5), fc2 = await frameOf(C, () => typeof Main !== 'undefined' && Main.stage === 6);
  ok(!!fh2 && !!fc2, 'seguir: el anfitrión ve sus partidas en línea y el remoto espera');
  if (fh2) await fh2.evaluate(() => { const p = Partidas.all().find(x => x.mode === 'linea'); NetGame.choose(p); });
  const fh3 = await frameOf(H, () => Game.G.net && Game.G.floor && Game.G.floor.idx === Game.G.floor.bossId), fc3 = await frameOf(C, () => Game.G.net && Game.G.floor && Game.G.floor.idx === Game.G.floor.bossId);
  ok(!!fh3 && !!fc3, 'los dos siguen en la sala del jefe donde quedaron');
  if (fh3) ok((await kinds(fh3)) === 'dancer+alch', 'con los mismos oficios');
  // La Subida variada también llega al remoto: la clase, el pasajero y las cortinas (van en G.hazards)
  if (fh3 && fc3) {
    await fh3.evaluate(() => { const G = Game.G; G.subForce = 'pasajero'; Game.enterRoom(G.floor.subidaId); G.subForce = null; }); await wait(2500);
    const sp = await fc3.evaluate(() => { const G = Game.G; return G.sub && { k: G.sub.kind, pas: G.hazards.some(z => z.k === 'spas') }; });
    ok(sp && sp.k === 'pasajero' && sp.pas, 'el remoto ve la Subida del pasajero: ' + JSON.stringify(sp));
    await fh3.evaluate(() => { const G = Game.G; G.subForce = 'cornisas'; Game.enterRoom(G.floor.subidaId); G.subForce = null; });
    let cur = null; for (let i = 0; i < 40 && !cur; i++) { await wait(200); cur = await fc3.evaluate(() => { const G = Game.G, z = G.hazards.find(q => q.k === 'scur'); return G.sub && G.sub.kind === 'cornisas' && z ? { boom: !!z.boom, dir: z.vx } : null; }); }
    ok(!!cur, 'el remoto ve llegar la cortina de las cornisas: ' + JSON.stringify(cur));
    await C.screenshot({ path: OUT + 'netbabel-subida-remoto.png' });
  }
  // pedido 12: las llamas. Las decide el anfitrión; los dos ven lo mismo: la tarjeta, el campamento, el atajo, las bravas, el cierre y la subida nueva
  if (fh3 && fc3) {
    const tira = f => f.evaluate(() => { const G = Game.G; G.heroes.forEach(h => { h.hp = 0; h.down = true; }); }), ve = async (f, g, n = 50) => { for (let i = 0; i < n; i++) { const r = await f.evaluate(g); if (r) return r; await wait(200); } return null; };
    await fh3.evaluate(() => { const G = Game.G; G.ll.n = 3; G.trans = null; Game.enterRoom(G.floor.bossId); }); await wait(1800); await tira(fh3);
    const tj = await ve(fc3, () => Game.G.trans && /^llama23$/.test((Game.G.trans.card || {}).k || '') && Game.G.trans.card.title); ok(!!tj, 'el remoto ve que se apagó una llama (' + tj + ')'); await wait(1200); await C.screenshot({ path: OUT + 'netbabel-llama-remoto.png' });
    const cp = await ve(fc3, () => Game.G.floor.idx === 0 && !Game.G.trans && { n: Game.G.ll.n, at: Llamas.hayAtajo() }); ok(cp && cp.n === 2 && cp.at, 'los dos despiertan en el campamento, con el atajo: ' + JSON.stringify(cp));
    await fh3.evaluate(() => { const G = Game.G; G.floor = Game.floorPlan(5, G.floor.seed); const f = G.floor.seq.find(x => x.kind === 'fight'); Game.enterRoom(f.id); G.trans = null; }); const br = await ve(fc3, () => { const e = Game.G.foes.find(q => q.br); return e && e.br; }, 120); ok(!!br, 'el remoto reconoce a las criaturas bravas (' + br + ')');
    await fh3.evaluate(() => { Game.G.ll.n = 1; }); await wait(300); await tira(fh3); const fs = await ve(fc3, () => Game.G.fs && { piso: Game.G.fs.piso, q: Game.G.fs.quien, b: Cierre.lay().map(x => x.id).join() }); ok(fs && fs.piso === 5 && fs.b === 'postal', 'sin llamas, los dos ven el cierre y solo el anfitrión decide: ' + JSON.stringify(fs)); await wait(6500); await C.screenshot({ path: OUT + 'netbabel-cierre-remoto.png' });
    await fh3.evaluate(() => { Cierre.act('otra'); Cierre.act('subir'); }); const nu = f => ve(f, () => Game.G.net && !Game.G.fs && Game.G.floor && Game.G.floor.n === 3 && Game.G.ll && Game.G.ll.n === 3 && { i: Game.G.ll.i, k: Game.G.kinds.join('+') }, 80), na = await nu(fh3), nb = await nu(fc3); ok(na && nb && na.i === 2 && nb.i === 2 && na.k === nb.k, 'vuelven a subir juntos desde el piso 3: ' + JSON.stringify(nb));
  }
  // fase 14: el duelo de la Arena y la torre de la semana, en línea
  const entra = async (modo, mapa, cond) => { const f0 = await frameOf(H, () => typeof Hub !== 'undefined'); if (f0) await f0.evaluate(() => Hub.exit()); await wait(2500); await H.click('[data-ong="babel"]').catch(() => {}); await wait(300); await H.click(`[data-onmode="${modo}"]`); await wait(250); if (mapa) await H.click(`[data-onmap="${mapa}"]`).catch(() => {}); await wait(200); await H.click('#on-go');
    const a = await frameOf(H, () => typeof NetPlay !== 'undefined' && NetPlay.pickState.on), c = await frameOf(C, () => typeof NetPlay !== 'undefined' && NetPlay.pickState.on); if (!a || !c) return [null, null];
    await pickIn(a, 'guard'); await pickIn(c, 'dancer'); await wait(400); for (const f of [a, c]) await f.evaluate(() => { const b = [...document.querySelectorAll('#netWait .pf button')].find(x => !x.classList.contains('no')); if (b) b.click(); });
    return [await frameOf(H, cond), await frameOf(C, cond)]; };
  { const [a, c] = await entra('arena', 'zurkhaneh', () => typeof Game !== 'undefined' && Game.G.net && Game.G.duel); ok(!!a && !!c, 'la Arena: los dos entran al duelo');
    if (a && c) { await wait(4200); const v = await c.evaluate(() => { const D = Game.G.duel; return { room: Game.G.room.id, ph: D.ph, names: [Arena.nombre(0), Arena.nombre(1)], foes: Game.G.foes.length }; }); ok(v.room === 'zurkhaneh' && v.ph === 'pelea' && v.names.join() === 'Ana,Beto', 'el remoto ve la Zurkhaneh y la pelea: ' + JSON.stringify(v)); await C.screenshot({ path: OUT + 'netbabel-arena-remoto.png' });
      await a.evaluate(() => { const [x, y] = Game.G.heroes; x.x = 320; y.x = 350; x.y = y.y = 280; x.inv = y.inv = 0; x.hp = 1; }); await wait(250); for (let i = 0; i < 3; i++) { await c.evaluate(() => Game.press('ataque', 1)); await wait(260); } await wait(700); const hp = await a.evaluate(() => Game.G.heroes[0].hp), hpc = await c.evaluate(() => Game.G.heroes[0].hp); ok(hp < 1 && Math.abs(hp - hpc) < 0.06, `el golpe del remoto le baja la vida al otro y los dos ven lo mismo (${hp.toFixed(2)} / ${hpc.toFixed(2)})`);
      await a.evaluate(() => { const G = Game.G; G.heroes[1].hp = 0.005; G.heroes[1].inv = 0; G.heroes[1].crystal = 0; Game.damage(G.foes[1], 30, G.heroes[0], 60, { big: true }); }); let bo2 = null; for (let i = 0; i < 24 && !bo2; i++) { await wait(300); bo2 = await c.evaluate(() => Game.G.boonOffer && Game.G.boonOffer.order.join()); } ok(bo2 === '1', 'el remoto perdió la ronda y elige su don en su aparato (' + bo2 + ')'); await c.evaluate(() => { const O = Game.G.boonOffer; if (O) Dones.take(O.cards[0]); }); await wait(900);
      const r2 = await c.evaluate(() => [Game.G.duel.round, Game.G.duel.wins.join(), (Game.G.dones[1] || []).length]); ok(r2[0] === 2 && r2[1] === '1,0' && r2[2] === 1, 'ronda 2 con su don puesto: ' + JSON.stringify(r2)); await a.evaluate(() => { const D = Game.G.duel; D.wins = [2, 0]; D.ph = 'ko'; D.t = 3; D.gan = 0; }); await wait(1500); const ff = []; for (const f of [a, c]) ff.push(await f.evaluate(() => { const D = Game.G.duel; return D && [D.ph, D.fin, D.wins.join()].join('|'); })); ok(ff[0] === 'fin|0|2,0' && ff[1] === ff[0], 'el final del duelo sale en los dos: ' + ff.join(' / ')); await C.screenshot({ path: OUT + 'netbabel-arena-fin.png' }); } }
  { const [a, c] = await entra('semana', null, () => typeof Game !== 'undefined' && Game.G.net && Game.G.modo && Game.G.modo.k === 'semana'); ok(!!a && !!c, 'la torre de la semana en línea: entran los dos'); if (a && c) { await wait(1500); const q = f => f.evaluate(() => [Game.G.floor.seed === Modos.semana().seed, Viva.on(Modos.semana().c), Viva.nCurses()].join()); ok((await q(a)) === 'true,true,1' && (await q(c)) === 'true,true,1', 'la misma torre y la misma maldición en los dos');
      await a.evaluate(() => { const G = Game.G; G.trans = null; G.playT = 600; Game.nextFloor(); }); await wait(1500); const mk = f => f.evaluate(() => { const m = Modos.marcas().find(x => x.m === 'linea'); return m ? [m.p, Math.abs(m.t - 600) < 8, (m.n || []).join()] : null; }); const ma = await mk(a), mc = await mk(c); ok(ma && mc && ma.join() === '1,true,Ana,Beto' && mc.join() === ma.join(), 'la marca queda en los dos aparatos: ' + JSON.stringify([ma, mc])); } }
  const real = errs.filter(e => !/404/.test(e)); ok(!real.length, real.length ? 'errores: ' + real.slice(0, 6).join(' | ') : 'sin errores');
  await b.close(); process.exit(fails ? 1 : 0);
})();
