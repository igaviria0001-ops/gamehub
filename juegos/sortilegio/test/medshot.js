// fotos de Medusa (c32) en la pelea: node test/medshot.js [E=quieta,mira,rayo,cola,piedra,muda,f2,paz] [V=cel] → test/shots/med-*.jpg
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs');
(async () => { const cel = process.env.V === 'cel', vp = cel ? { width: 844, height: 390 } : { width: 1280, height: 720 }, b = await chromium.launch(), p = await (await b.newContext({ viewport: vp, hasTouch: cel, isMobile: cel })).newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message + ' ' + (e.stack || '').split('\n').slice(1, 3).join(' ')));
  await p.goto('file://' + path.resolve(__dirname, process.env.HTML || 'index.html')); await p.waitForTimeout(700);
  const S = {
    quieta: `Game.advance(2);`,
    mira: `Game.advance(2); B.cd=0; B.nA=0; Game.advance(0.05); B.tele={k:'mir',t:0.7,max:1.35};`,
    rayo: `Game.advance(2); B.tele=null; B.ray=0.6;`,
    cola: `Game.advance(2); B.tele={k:'cola',t:0.3,max:0.8};`,
    piedra: `Game.advance(2); B.ston=5;  Game.advance(0.6);`,
    muda: `Game.advance(2); B.hp=B.maxHp*0.49; Game.advance(0.3); Game.advance(0.6);`,
    f2: `Game.advance(2); B.phase=1; B.px=B.x-120; B.py=B.y+60; Game.advance(1);`,
    paz: `Game.advance(2); B.hp=1; B.alive=true; B.paz=0.01; Game.advance(1.4);`,
    paz2: `Game.advance(2); B.hp=1; B.paz=0.01; Game.advance(2.6);`,
  };
  const lv = await p.evaluate(() => Camp.LEVELS.findIndex(l => l.id === 'c32'));
  for (const k of (process.env.E ? process.env.E.split(',') : Object.keys(S))) { await p.evaluate(([c, ch, lv]) => { Game.start('camp', 2, { level: lv, chars: ch.split(',') }); UI.show(null, false); const G = Game.G; Game.advance(4.2); G.introT = 0; G.state = 'play'; const [a, b] = G.mages; for (const m of G.mages) m.maxHp = m.hp = 9999; G.mages.forEach(m => { if (m.ctrl) m.ctrl = null; }); const B = G.boss; a.x = 760; a.y = 560; b.x = 760; b.y = 720; eval(c); Game.snapCamera && Game.snapCamera(); }, [S[k], process.env.C || 'candela,iguaque', lv]);
    await p.waitForTimeout(400); await p.evaluate(() => { Game.G.paused = true; }); await p.waitForTimeout(250); await p.screenshot({ path: path.join(__dirname, 'shots', `med-${k}${cel ? '-cel' : ''}.jpg`), type: 'jpeg', quality: 86 }); await p.evaluate(() => { Game.G.paused = false; }); }
  console.log('ERR', errs.slice(0, 4).join(' | ') || 'ninguno'); await b.close(); })();
