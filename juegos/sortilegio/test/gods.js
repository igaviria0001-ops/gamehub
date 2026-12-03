// Raijin y Fujin (c24) medidos con "personas" simuladas (o cualquier jefe para comparar).
// Cuenta: ganadas, tiempo, vidas perdidas, de dónde viene el daño, cuántas veces cae un dios y se vuelve a levantar,
// cuánto rato están juntos (protegidos ×0,3) y cuánto daño de los magos se pierde por eso.
// Uso: LV=23 N=12 HK=0.5 [P2=1 dos personas] [MAX=420] node test/gods.js
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch(); const page = await (await browser.newContext({ viewport: { width: 400, height: 300 } })).newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message + ' ' + (e.stack || '').split('\n')[1]));
  await page.goto('file://' + path.resolve(__dirname, 'index.html')); await page.waitForTimeout(700);
  const lvs = (process.env.LV || '23').split(',').map(Number), N = +(process.env.N || 12), HK = +(process.env.HK || 0.5), P2 = !!process.env.P2, MAX = +(process.env.MAX || 420), DODGE = +(process.env.DODGE || 0), FOCUS = +(process.env.FOCUS || 0), SET = JSON.parse(process.env.GODS || '{}');
  for (const lv of lvs) {
    const r = await page.evaluate(([lv, N, HK, P2, MAX, DODGE, SET, FOCUS]) => {
      if (W3B.GODS) Object.assign(W3B.GODS, SET);
      // por qué se cae cada mago: empujado (y por quién), impulso propio, o caminando; borde de afuera o hueco
      const why = {}; window._why = why; if (!Mage.prototype._fall0) { Mage.prototype._fall0 = Mage.prototype.fall; Mage.prototype.fall = function (G) { const G2 = Game.G, gust = G2.time - (G2._lg || -9) < 1.3, ring = G2.time - (G2._lr || -9) < 1.3;
        const hole = hypot(this.x - 620, this.y - 330) < 110 || hypot(this.x - 1380, this.y - 820) < 110; const k = (gust ? 'viento' : ring ? 'tambor' : this.kt > 0 || this.knockedT > G2.time - 0.6 ? 'empujón' : (this.dash.age < 0.6 && this.dash.charges < this.dashN) ? 'impulso' : 'caminando') + (hole ? '·hueco' : '·borde'); const W = window._why; W[k] = (W[k] || 0) + 1; return Mage.prototype._fall0.call(this, G); };
        const kn = Unit.prototype.knock; Unit.prototype.knock = function (dx, dy, f) { if (this.isMage && Game.G) this.knockedT = Game.G.time; return kn.call(this, dx, dy, f); }; }
      Game.G.paused = true; const res = { by: {}, win: 0, t: [], lost: [], downs: [], rises: [], shield: [], wasted: [], firstDown: [], deaths: [], falls: [], gfalls: [], rfalls: [], hpEnd: [] };
      const human = k => { const b = new Bot(1); b.P = Object.assign({}, BOT_LV[2], { react: 0.5 - 0.3 * k, dodge: 0.25 + 0.5 * k, jit: 0.34 - 0.24 * k, think: 0.36 - 0.18 * k, absorb: 0.25, aggro: 0.65 + 0.3 * k }); b.lv = k < 0.5 ? 0 : 1; b.human = true;
        // DODGE=1: la persona ve los avisos del suelo (línea, anillo) de CUALQUIER jefe: tras reaccionar, y no siempre,
        // camina (o se impulsa si no alcanza) hacia afuera, sin tirarse al vacío
        if (DODGE) { const read = b.read.bind(b); b.read = (G, m, dt) => { const I = read(G, m, dt);
          for (const u of G.units) { const w = u.tele; if (!u.alive || !w || u.team !== 9 || w.max - w.t < b.P.react) continue;
            if (m._tk !== w) { m._tk = w; m._tkOk = G.rng() < Math.min(0.95, b.P.dodge + 0.25); } if (!m._tkOk) continue;
            let nx = 0, ny = 0, need = 0;
            if (w.line != null) { const c = Math.cos(w.line), s = Math.sin(w.line), dx = m.x - u.x, dy = m.y - u.y, al = dx * c + dy * s, sd = -dx * s + dy * c, W = (w.wide > 1 ? w.wide : w.wide ? 170 : 40) + m.r; if (al > -40 && al < w.len && Math.abs(sd) < W) { const g = sd >= 0 ? 1 : -1; nx = -s * g; ny = c * g; need = W - Math.abs(sd); } }
            else if (w.ring) { const dx = m.x - u.x, dy = m.y - u.y, d = hypot(dx, dy) || 1; if (d < w.ring + m.r) { nx = dx / d; ny = dy / d; need = w.ring + m.r - d; } }
            if (!need) continue; if (b.danger(G, m.x + nx * 120, m.y + ny * 120, m) >= 50) { nx = -nx; ny = -ny; need += 60; if (b.danger(G, m.x + nx * 120, m.y + ny * 120, m) >= 50) continue; }
            I.mx = nx; I.my = ny; if (need > 230 * w.t * 0.9 && m.dash.charges > 0) I.dash = true; }
          return I; }; }
        // FOCUS=1: la pareja no entiende lo de repartirse: los dos le pegan al mismo dios hasta tumbarlo
        if (FOCUS) { const tg = b.target.bind(b); b.target = (G, m) => { const R = G.units.find(u => u.w3boss === 'raijin' && u.alive && !u.down), F = G.units.find(u => u.w3boss === 'fujin' && u.alive && !u.down); return R || F || tg(G, m); }; }
        return b; };
      const chars = CHAR_ORDER.slice(); const NC = chars.length;
      for (let n = 0; n < N; n++) {
        const a = chars[(n * 3) % NC], b = chars[(n * 5 + 2) % NC] === a ? chars[(n * 3 + 1) % NC] : chars[(n * 5 + 2) % NC];
        Game.start('camp', P2 ? 2 : 1, { level: lv, chars: [a, b] }); UI.show(null, false); const G = Game.G; G.paused = true;
        G.campWin = false; G.mages[0].ctrl = human(HK); if (P2) G.mages[1].ctrl = human(HK);
        let t = 0, downs = 0, rises = 0, shieldT = 0, wasted = 0, first = -1, deaths = 0, falls = 0, gfalls = 0, lastGust = -9, lastRing = -9, rfalls = 0; const was = new Map();
        const tap = Game.tap; Game.tap = e => {
          if (e.type === 'hurt' && e.unit && e.unit.isMage) { const k = (e.el || '?') + (e.dot ? '·dot' : '') + (e.el === 'wind' ? '=' + Math.round(e.dmg) : ''); res.by[k] = (res.by[k] || 0) + e.dmg; }
          if (e.type === 'hurt' && e.unit && e.unit.w3boss && W3B.shieldK(G) < 1) wasted += e.dmg / 0.3 - e.dmg;
          if (e.type === 'down') deaths++; if (e.type === 'gust3') { lastGust = G.time; G._lg = G.time; } if (e.type === 'bossWarn' && e.el === 'bolt') {} if (e.type === 'fall') { falls++; if (G.time - lastGust < 1.3) gfalls++; else if (G.time - lastRing < 1.3) rfalls++; }
        };
        while (G.state !== 'roundEnd' && G.state !== 'matchEnd' && t < MAX) {
          Game.advance(0.25); t += 0.25;
          const B = G.units.filter(u => u.w3boss === 'raijin' || u.w3boss === 'fujin');
          for (const u of B) { const d = !!u.down; if (d && !was.get(u)) { downs++; if (first < 0) first = G.roundT; } if (!d && was.get(u) && u.alive) rises++; was.set(u, d); }
          if (G.state === 'play' && B.length && W3B.shieldK(G) < 1) shieldT += 0.25;
        }
        Game.tap = tap;
        if (G.campWin) res.win++; res.t.push(Math.round(G.roundT)); res.lost.push((G.L.boss ? 6 : 5) - Math.max(0, G.lives)); res.downs.push(downs); res.rises.push(rises);
        res.shield.push(Math.round(shieldT / Math.max(1, G.roundT) * 100)); res.wasted.push(Math.round(wasted)); res.firstDown.push(first < 0 ? -1 : Math.round(first)); res.deaths.push(deaths); res.falls.push(falls); res.gfalls.push(gfalls); res.rfalls.push(rfalls);
        const B = G.units.filter(u => u.boss && u.team === 9 && u.maxHp < 1e8); res.hpEnd.push(B.map(u => Math.round(u.hp)).join('/'));
      }
      const avg = a => (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1);
      return { lv, id: Camp.LEVELS[lv].id, boss: Camp.LEVELS[lv].boss, win: res.win + '/' + N, t: avg(res.t), ts: res.t.join(','), vidas: avg(res.lost), muertes: avg(res.deaths), caidas: avg(res.falls), caidasViento: avg(res.gfalls), caidasTambor: avg(res.rfalls),
        diosCae: avg(res.downs), seLevanta: avg(res.rises), primeraCaida: res.firstDown.join(','), juntosPct: avg(res.shield), dañoPerdido: avg(res.wasted), hpFinal: res.hpEnd.join(' '),
        porQué: Object.entries(why).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ':' + (v / N).toFixed(1)).join(' '), daño: Object.entries(res.by).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => k + ':' + Math.round(v / N)).join(' ') };
    }, [lv, N, HK, P2, MAX, DODGE, SET, FOCUS]);
    console.log(JSON.stringify(r));
  }
  console.log('ERR', errors.slice(0, 5).join(' | ') || 'ninguno');
  await browser.close();
})();
