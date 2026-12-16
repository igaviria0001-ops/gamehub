/* Prueba de las salas de la torre de verdad, las reglas de cada mundo, los sótanos y la Naga.
   Uso: node juegos/babel/build.js && node juegos/babel/test/salas.js   (OUT=/tmp/ para guardar capturas) */
const { chromium } = require('./util');
const path = require('path');
const url = 'file://' + path.join(__dirname, 'index.html'), OUT = process.env.OUT || require('os').tmpdir() + '/';
const ok = (c, m) => { if (!c) { console.log('FALLA: ' + m); process.exitCode = 1; } else console.log('ok · ' + m); };
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(url); await p.waitForFunction(() => window.__babel && __babel.Main.ready);
  // —— salas especiales ——
  await p.evaluate(() => { __babel.touch(true); __babel.Main.skip('guard', 'arch'); });
  const seed = await p.evaluate(() => { for (let s = 1; s < 5000; s++) { const F = __babel.Game.floorPlan(1, s); const k = F.seq.map(n => n.kind + (n.role || '')); if (k.includes('shrine') && k.includes('treasure') && k.includes('shop') && k.includes('traps') && F.seq.some(n => n.role === 'prisionero') && F.seq.some(n => n.role === 'apostador')) return s; } return 0; });
  console.log('semilla', seed);
  const go = async (kind, role) => { await p.evaluate(([kind, role, seed]) => { const G = __babel.Game.G; __babel.Llamas.olvida(); __babel.Torre.RS.id = null; G.floor = __babel.Game.floorPlan(1, seed); const n = G.floor.seq.find(n => n.kind === kind && (!role || n.role === role)); __babel.Game.enterRoom(n.id, n.reward); G.trans = null; }, [kind, role, seed]); await p.waitForTimeout(500); };
  const useAt = (i, who = 0) => p.evaluate(([i, who]) => { const G = __babel.Game.G, it = G.room.inter[i], h = G.heroes[who]; h.x = it.x; h.y = it.y; h.anim = 'idle'; __babel.Game.press('ataque', who); return it.label ? it.label(h) : ''; }, [i, who]);
  await p.evaluate(() => __babel.Game.setControl('human', 'ai'));
  // mercader
  await go('shop'); await p.evaluate(() => { __babel.Game.G.gold = 400; });
  const items = await p.evaluate(() => __babel.Game.G.room.items.map(o => o.k + ':' + o.cost));
  for (let i = 0; i < 4; i++) { await useAt(i); await p.waitForTimeout(150); await p.evaluate(() => { const G = __babel.Game.G; if (G.boonOffer) __babel.Dones.take(G.boonOffer.cards[0]); }); }
  const sh = await p.evaluate(() => { const G = __babel.Game.G; return { gold: G.gold, used: __babel.Torre.RS.u.slice(), say: __babel.Torre.RS.say, gear: JSON.stringify(G.gear), dones: G.dones[0].length, keys: G.keys }; });
  ok(sh.used.slice(0, 4).every(u => u === 1) && sh.gold < 400, 'mercader: compra todo (' + items.join(', ') + ') → oro ' + sh.gold + ', llaves ' + sh.keys + ', dones ' + sh.dones);
  ok(!!sh.say, 'el mercader habla: «' + (sh.say && sh.say[1]) + '»');
  await p.waitForTimeout(400); await p.screenshot({ path: OUT + 'f-shop.png' });
  // sin oro
  await go('shop'); await p.evaluate(() => { __babel.Game.G.gold = 0; }); await useAt(0);
  ok(await p.evaluate(() => __babel.Torre.RS.u[0] === 0), 'sin oro no se puede comprar');
  // santuario
  await go('shrine'); await p.evaluate(() => { __babel.Game.G.gold = 200; __babel.Game.G.boonOffer = null; });
  await useAt(0); const sr = await p.evaluate(() => { const O = __babel.Game.G.boonOffer; return O ? O.cards.map(c => c.p).join(',') + ' para ' + O.order.join('') : 'nada'; });
  const pat = await p.evaluate(() => __babel.Game.G.room.node.pat);
  ok(sr.startsWith([pat, pat, pat].join(',')), 'santuario de ' + pat + ': tres dones de su Patrono (' + sr + ')');
  await p.evaluate(() => { const G = __babel.Game.G; __babel.Dones.take(G.boonOffer.cards[0]); }); await p.screenshot({ path: OUT + 'f-shrine.png' });
  await useAt(1); ok(await p.evaluate(() => !__babel.Game.G.boonOffer), 'cada héroe ofrenda una sola vez');
  await p.evaluate(() => { __babel.Game.G.heroes[1].hp = 1; }); await p.evaluate(() => __babel.Game.setControl('human', 'human')); await useAt(1, 1);
  ok(await p.evaluate(() => __babel.Game.G.boonOffer && __babel.Game.G.heroes[1].hp < 0.7), 'ofrenda de sangre: J2 da vida y elige don');
  await p.evaluate(() => { const G = __babel.Game.G; if (G.boonOffer) __babel.Dones.take(G.boonOffer.cards[0]); __babel.Game.setControl('human', 'ai'); });
  // descanso
  await go('rest'); await p.evaluate(() => { __babel.Game.G.heroes.forEach(h => (h.hp = 0.3)); }); await useAt(0);
  ok(await p.evaluate(() => __babel.Game.G.heroes.every(h => h.hp === 1)), 'la fuente cura a los dos');
  await p.screenshot({ path: OUT + 'f-rest.png' });
  // tesoro
  await go('treasure'); await p.evaluate(() => { __babel.Game.G.keys = 0; });
  await useAt(1); ok(await p.evaluate(() => __babel.Torre.RS.u[1] === 0), 'el cofre con cerradura no abre sin llave');
  await p.evaluate(() => { __babel.Game.G.keys = 1; }); const g0 = await p.evaluate(() => JSON.stringify([__babel.Game.G.eq, __babel.Game.G.bag, __babel.Game.G.baul])); await useAt(1); await p.waitForTimeout(1500);
  const tr = await p.evaluate(() => ({ u: __babel.Torre.RS.u.slice(), keys: __babel.Game.G.keys, gear: JSON.stringify([__babel.Game.G.eq, __babel.Game.G.bag, __babel.Game.G.baul]), gold: __babel.Game.G.gold }));
  ok(tr.u[1] === 1 && tr.keys === 0 && tr.gear !== g0, 'con llave: abre y da equipo (oro ' + tr.gold + ')');
  await useAt(0); await useAt(2); await p.waitForTimeout(300);
  const amb = await p.evaluate(() => ({ trap: __babel.Game.G.room.inter.some(i => i.o.trap), foes: __babel.Game.G.foes.length + __babel.Game.G.queue.length, cleared: __babel.Game.G.cleared }));
  ok(!amb.trap || (amb.foes > 0 && !amb.cleared), 'cofre trampa: ' + (amb.trap ? 'salen criaturas y se cierran las puertas' : 'esta vez no hubo'));
  // trampas
  await go('traps'); const hurt = await p.evaluate(async () => { const G = __babel.Game.G, h = G.heroes[0]; h.hp = 1; h.inv = 0; for (let i = 0; i < 200; i++) { h.x = 76 + 40 * 3; h.y = 172 + 32 * 2; h.vx = h.vy = 0; await new Promise(r => setTimeout(r, 16)); if (h.hp < 1) return h.hp; } return h.hp; });
  ok(hurt < 1, 'las púas hieren (vida ' + hurt.toFixed(2) + ')');
  await p.screenshot({ path: OUT + 'f-traps.png' });
  // prisionero
  await go('meet', 'prisionero'); await p.waitForTimeout(1500);
  ok(await p.evaluate(() => __babel.Game.G.foes.length > 0 && !__babel.Game.G.cleared), 'el prisionero tiene guardias');
  await p.evaluate(() => { const G = __babel.Game.G; G.queue = []; G.foes.forEach(f => { f.hp = 1; __babel.Game.damage(f, 99, G.heroes[0], 0); }); G.wave = G.roomWaves.length; }); for (let i = 0; i < 10 && !(await p.evaluate(() => __babel.Game.G.cleared)); i++) { await p.evaluate(() => { const G = __babel.Game.G; G.queue = []; G.foes.forEach(f => { if (f.state !== 'die') { f.hp = 1; __babel.Game.damage(f, 99, G.heroes[0], 0); } }); }); await p.waitForTimeout(600); }
  await useAt(0); const pr = await p.evaluate(() => ({ u: __babel.Torre.RS.u[0], res: __babel.Game.G.rescued, cleared: __babel.Game.G.cleared }));
  ok(pr.cleared && pr.u === 1 && pr.res.length === 1, 'liberado: se va al campamento ' + JSON.stringify(pr));
  await p.screenshot({ path: OUT + 'f-prisoner.png' });
  // apostador
  await go('meet', 'apostador'); await p.evaluate(() => { __babel.Game.G.gold = 300; }); for (let i = 0; i < 4; i++) await useAt(0);
  ok(await p.evaluate(() => __babel.Torre.RS.u[0] === 3), 'apostador: tres jugadas (oro ' + await p.evaluate(() => __babel.Game.G.gold) + ')');
  await p.screenshot({ path: OUT + 'f-gamble.png' });
  // campamento con el rescatado
  await go('camp'); ok(await p.evaluate(() => __babel.Game.G.room.npcs.length === 1), 'el rescatado espera en el campamento');
  const npcI = await p.evaluate(() => __babel.Game.G.room.inter.findIndex(i => i.o.k === 'gift')); // (el rescatado: el baúl, la forja y el altar también están)
  if (npcI < 0) ok(await p.evaluate(() => __babel.Game.G.herrero && __babel.Game.G.room.inter.some(i => i.o.k === 'forja')), 'el rescatado es el herrero: espera junto a su forja');
  else { await useAt(npcI); ok(await p.evaluate(() => __babel.Torre.RS.u.some(v => v === 1)), 'y da un regalo'); }
  await p.screenshot({ path: OUT + 'f-camp.png' });
  // grieta y sala secreta
  const host = await p.evaluate(seed => { const F = __babel.Game.floorPlan(1, seed); return F.seq.find(n => n.secret != null).kind; }, seed);
  await p.evaluate(seed => { const G = __babel.Game.G; G.floor = __babel.Game.floorPlan(1, seed); const n = G.floor.seq.find(n => n.secret != null); __babel.Game.enterRoom(n.id, null, true); G.trans = null; }, seed); await p.waitForTimeout(300);
  const ci = await p.evaluate(() => __babel.Game.G.room.inter.findIndex(i => i.o.k === 'crack'));
  for (let i = 0; i < 12; i++) { await useAt(ci); await p.waitForTimeout(450); if (await p.evaluate(() => __babel.Game.G.room.doors.some(d => d.secret))) break; }
  const sec = await p.evaluate(() => __babel.Game.G.room.doors.map(d => d.kind + (d.secret ? '*' : '')).join(' '));
  ok(/secret\*/.test(sec), 'la grieta golpeada entre los dos (' + host + '): puerta secreta (' + sec + ')');
  await p.screenshot({ path: OUT + 'f-crack.png' });
  await p.evaluate(() => { const G = __babel.Game.G, d = G.room.doors.find(d => d.secret), h = G.heroes[0]; h.x = d.x; h.y = G.room.bounds[2] + 2; }); await p.waitForTimeout(2800);
  ok(await p.evaluate(() => __babel.Game.G.room.node.kind === 'secret'), 'entrar a la sala secreta (' + await p.evaluate(() => __babel.Game.G.room.node.sub) + ')');
  await p.screenshot({ path: OUT + 'f-secret.png' });
  
  // —— reglas de Egipto y Angkor ——
  await p.evaluate(() => { __babel.Game.setControl('human', 'ai'); });
  // Egipto
  await p.evaluate(() => { const G = __babel.Game.G; G.floor = __babel.Game.floorPlan(2, 77); __babel.Game.enterRoom(1, 'oro'); G.trans = null; });
  await p.waitForTimeout(300);
  const sands = await p.evaluate(() => (__babel.Game.G.room.sands || []).length); ok(sands >= 2, 'Egipto: ' + sands + ' pozos de arena en la sala');
  const sink = await p.evaluate(async () => { const G = __babel.Game.G, h = G.heroes[0], z = G.room.sands[0]; G.foes.forEach(e => e.x = 600); let max = 0; for (let i = 0; i < 150; i++) { h.x = z.x; h.y = z.y; h.vx = h.vy = 0; h.inv = 0; await new Promise(r => setTimeout(r, 16)); max = Math.max(max, h.sink || 0); } return [max, h.hp]; });
  ok(sink[0] > 0.9 && sink[1] < 1, 'quieto en la arena se hunde y muerde (hundido ' + sink[0].toFixed(2) + ', vida ' + sink[1].toFixed(2) + ')');
  await p.screenshot({ path: OUT + 'r-sand.png' });
  await p.evaluate(() => __babel.Game.press('esquive', 0)); await p.waitForTimeout(60);
  ok(await p.evaluate(() => (__babel.Game.G.heroes[0].sink || 0) === 0), 'rodar saca de la arena');
  // Angkor
  await p.evaluate(() => { const G = __babel.Game.G; G.floor = __babel.Game.floorPlan(3, 77); __babel.Game.enterRoom(1, 'oro'); G.trans = null; G.rootT = 0.5; });
  let rooted = 0, roots = 0;
  for (let i = 0; i < 40; i++) { await p.waitForTimeout(250); const r = await p.evaluate(() => { const G = __babel.Game.G; G.heroes.forEach(h => { h.hp = 1; }); return [G.heroes.some(h => h.rooted > 0) ? 1 : 0, (G.hazards || []).filter(z => z.k === 'root').length]; }); rooted += r[0]; roots = Math.max(roots, r[1]); if (i === 12) await p.screenshot({ path: OUT + 'r-roots.png' }); }
  ok(roots >= 2, 'Angkor: brotan raíces (' + roots + ' a la vez)');
  ok(rooted > 0, 'las raíces enredan a quien se queda');
  await p.screenshot({ path: OUT + 'r-roots2.png' });
  
  // —— sótanos ——
  await p.evaluate(() => { __babel.Game.setControl('human', 'ai'); });
  for (const W of [1, 2, 3]) {
  const seed = await p.evaluate(n => { for (let s = 1; s < 3000; s++) { const F = __babel.Game.floorPlan(n, s); if (F.seq.some(x => x.sub === 'bajada')) return s; } return 0; }, W);
  console.log('piso', W, '· semilla', seed);
  // la grieta: J1 golpea y la máquina acude
  await p.evaluate(([n, seed]) => { const G = __babel.Game.G; G.floor = __babel.Game.floorPlan(n, seed); const s = G.floor.seq.find(x => x.sub === 'bajada'); const host = G.floor.seq[s.host]; __babel.Game.enterRoom(host.id, null, true); G.trans = null; G.boonOffer = null; }, [W, seed]);
  await p.waitForTimeout(300);
  for (let i = 0; i < 12; i++) { await p.evaluate(() => { const G = __babel.Game.G, it = G.room.inter.find(x => x.o.k === 'crack'), h = G.heroes[0]; if (!it) return; h.x = it.x - 16; h.y = it.y; h.anim = 'idle'; __babel.Game.press('ataque', 0); }); await p.waitForTimeout(450); if (await p.evaluate(() => __babel.Game.G.room.doors.some(d => d.secret))) break; }
  ok(await p.evaluate(() => __babel.Game.G.room.doors.some(d => d.secret)), 'la grieta se abre golpeando los dos (la máquina acude) ' + await p.evaluate(() => { const G = __babel.Game.G, h = G.heroes[1]; return JSON.stringify({ ctrl: G.ctrl, h: [Math.round(h.x), Math.round(h.y), h.down, h.rooted, h.sink, h.anim, !!h.goTo], u: __babel.Torre.RS.u, cl: G.cleared, tr: !!G.trans, bo: !!G.boonOffer, foes: G.foes.length }); }));
  // a la sala secreta y abajo
  await p.evaluate(() => { const G = __babel.Game.G, d = G.room.doors.find(d => d.secret), h = G.heroes[0]; h.x = d.x; h.y = G.room.bounds[2] + 2; }); await p.waitForTimeout(2900);
  ok(await p.evaluate(() => __babel.Game.G.room.node.sub === 'bajada'), 'sala secreta con la escalera');
  await p.screenshot({ path: OUT + 's-bajada.png' });
  await p.evaluate(() => { const G = __babel.Game.G, it = G.room.inter.find(x => x.o.k === 'stairs'), h = G.heroes[0]; h.x = it.x; h.y = it.y + 4; __babel.Game.press('ataque', 0); }); await p.waitForTimeout(3000);
  const s1 = await p.evaluate(() => { const G = __babel.Game.G; return { kind: G.room.node.kind, step: G.room.node.step, torch: G.torch && G.torch.by, t: G.torch && Math.round(G.torch.t), dark: G.room.dark, name: G.room.name }; });
  ok(s1.kind === 'sotano' && s1.step === 1 && s1.torch === 0 && s1.dark, 'abajo: oscuro y con la antorcha (' + JSON.stringify(s1) + ')');
  await p.waitForTimeout(5000); await p.screenshot({ path: OUT + 's-sotano1.png' });
  const sh = await p.evaluate(() => __babel.Game.G.foes.filter(e => e.kind === 'sombra').length); ok(sh > 0, 'salen criaturas de la sombra (' + sh + ')');
  await p.evaluate(() => { const G = __babel.Game.G; G.heroes[1].x = G.heroes[0].x + 30; G.heroes[1].y = G.heroes[0].y; __babel.Game.press('pareja', 0); });
  ok(await p.evaluate(() => __babel.Game.G.torch.by === 1), 'PAREJA pasa la antorcha');
  await p.evaluate(() => { const G = __babel.Game.G; G.torch.by = 0; const s = G.room.sconces[0], h = G.heroes[0]; h.x = s.x; h.y = G.room.bounds[2] + 8; __babel.Game.press('ataque', 0); });
  ok(await p.evaluate(() => __babel.Torre.RS.u[__babel.Game.G.room.sconces[0].slot] === 1), 'se enciende un soporte (' + await p.evaluate(() => Math.round(__babel.Game.G.torch.t)) + ' s de antorcha)');
  await p.evaluate(() => { const G = __babel.Game.G, d = G.room.doors[0], h = G.heroes[0]; G.foes = []; h.x = d.x; h.y = G.room.bounds[2] + 2; }); await p.waitForTimeout(2900);
  ok(await p.evaluate(() => __babel.Game.G.room.node.step === 2), 'segundo cuarto del sótano');
  await p.evaluate(() => { const G = __babel.Game.G, it = G.room.inter.find(x => x.o.k === 'chest'), h = G.heroes[0]; h.x = it.x; h.y = it.y; h.anim = 'idle'; __babel.Game.press('ataque', 0); }); await p.waitForTimeout(1500);
  await p.screenshot({ path: OUT + 's-sotano2.png' });
  ok(await p.evaluate(() => __babel.Torre.RS.u.includes(1)), 'el tesoro del sótano se abre');
  await p.evaluate(() => { const G = __babel.Game.G, d = G.room.doors[0], h = G.heroes[0]; G.foes = []; h.x = d.x; h.y = G.room.bounds[2] + 2; }); await p.waitForTimeout(3200);
  const up = await p.evaluate(() => ({ kind: __babel.Game.G.room.node.kind, torch: !!__babel.Game.G.torch }));
  ok(up.kind !== 'sotano' && !up.torch, 'se sube a la sala siguiente y la antorcha queda abajo (' + up.kind + ')');
  }
  
  // la Naga: siete cabezas que se cortan; con la última cae y abre La Subida
  await p.evaluate(() => { __babel.Game.setControl('ai', 'ai'); const G = __babel.Game.G; G.floor = __babel.Game.floorPlan(3, 5); __babel.Game.enterRoom(G.floor.bossId); G.trans = null; });
  await p.waitForTimeout(2500);
  const nh = await p.evaluate(() => __babel.Game.G.foes.filter(e => e.kind === 'nhead').length); ok(nh === 7, 'la Naga con sus siete cabezas');
  await p.evaluate(() => { const G = __babel.Game.G; for (const e of G.foes) if (e.kind === 'nhead') { e.hp = 1; __babel.Game.damage(e, 50, G.heroes[0], 0, { noCrit: true }); } });
  for (let i = 0; i < 30 && !(await p.evaluate(() => __babel.Game.G.cleared)); i++) await p.waitForTimeout(500);
  const nd = await p.evaluate(() => ({ st: __babel.Game.G.foes.map(e => e.kind + ':' + e.state).join(' '), cl: __babel.Game.G.cleared, door: __babel.Game.G.room.doors.map(d => d.reward).join(','), cape: JSON.stringify([__babel.Game.G.eq, __babel.Game.G.bag]).includes('"naga"') ? 1 : 0 }));
  ok(nd.cl && /subida/.test(nd.door) && nd.cape >= 1, 'sin cabezas la Naga cae: La Subida y una pieza de su juego (' + JSON.stringify(nd) + ')');
  ok(!errs.length, errs.length ? 'errores: ' + errs.join(' | ') : 'sin errores');
  await b.close();
})();
