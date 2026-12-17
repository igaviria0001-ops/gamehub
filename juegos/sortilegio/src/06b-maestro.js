/* =========================================================================
   EL MAESTRO — el nivel más alto de la máquina (duelo y demás modos; en la
   campaña la pareja sigue siendo el Bot de siempre). Usa las mismas teclas y
   las mismas reglas que una persona, con tiempo de reacción y con fallas:
   · Mira cada disparo, calcula por dónde va a pasar y escoge el paso que de
     verdad lo saca (antes solo esquivaba lo que le tiraban desde cerca).
   · A veces devuelve el disparo con un Contraconjuro.
   · Se mueve decidido (no tiembla en el mismo sitio), no se deja arrinconar y
     entra o sale según quién tenga las manos listas.
   · Escoge el hechizo por lo que rinde con ese mago, no siempre la fusión.
   · Sabe qué hacer contra quien se esconde (tormenta de arena, vapor).
   ========================================================================= */
const MAESTRO = {
  rt: 0.31, rtSd: 0.07, falla: 0.45,      // tarda esto en ver un disparo; tantas veces lo ve tarde
  contra: 0.3,                            // qué tanto intenta el Contraconjuro
  piensa: 0.09, firme: 7,                 // cada cuánto decide el paso y qué tanto sostiene la dirección
  gap: 0.3, gapR: 0.28,                  // respiro entre hechizos
  lead: 0.7,                              // cuánto se adelanta al rival que corre
  lam: 4,                                 // lo que cuesta ocupar una mano un segundo
  dist: 1, noise: 1.5, bebe: 0.1,
  w: [1, 0.6, 2.4],                        // gusto por rápido, cargado y fusión
};
// lo de cada mago (medido con test/duelo.js)
const MAESTRO_DE = {
  candela: { w: [1, 0.8, 2.4] }, cocuy: { w: [1, 0.6, 3] }, galeras: { w: [1, 0.7, 3.3], dist: 1.1 }, zuhe: { w: [1, 0.6, 2.8], dist: 1.2 },
  chia: { w: [1.3, 1, 3], dist: 1.2 }, tota: { w: [1.2, 1.1, 2.4], dist: 1.25 }, fuji: { w: [1.2, 1.2, 2], dist: 1.2 }, yoshino: { w: [1.2, 0.5, 2.4], dist: 1.1 },
  tatacoa: { w: [1, 0.5, 3.2] }, tenaro: { w: [1.2, 0.6, 2.8] }, icaria: { w: [1.1, 0.8, 2.6], dist: 1.1 },
};
class Maestro extends Bot {
  constructor(cid) {
    super(BOT_MAX); this.fino = true; this.Q = Object.assign({}, MAESTRO, MAESTRO_DE[cid] || {}); this.P = Object.assign({}, BOT_LV[BOT_MAX], { noise: 0, lead: 0, jit: 0, charge: 1, fuse: 1, gran: 1 });
    this.vio = new Map(); this.ult = null; this.ccT = 0;
  }
  // cuándo ve cada hechizo del rival
  ve(G, s) {
    let k = this.vio.get(s.id); if (!k) { const Q = this.Q; k = { t: G.time + Math.max(0.08, Q.rt + (G.rng() - 0.5) * 2 * Q.rtSd) + (G.rng() < Q.falla ? 0.3 : 0), cc: G.rng() < Q.contra }; if (this.vio.size > 120) this.vio.clear(); this.vio.set(s.id, k); }
    return G.time >= k.t ? k : null;
  }
  // el rival, aunque esté escondido: en su tormenta se ve la tormenta; en el vapor, donde se le vio
  target(G, m) {
    const f = super.target(G, m); if (f) { if (f.isMage) this.ult = { x: f.x, y: f.y, u: f }; return f; }
    const st = m.stormFoe(G, 900); if (st) return this.sombra(st.x, st.y, st);
    const u = this.ult && this.ult.u; if (u && u.alive && u.st.hidden > 0 && !(u.st.sunk > 0)) return this.sombra(this.ult.x, this.ult.y, null);
    return null;
  }
  // peligro que deja un paso: (dx,dy) dirección, v velocidad, con o sin impulso
  riesgo(G, m, dx, dy, v, dash, L) {
    let c = 0; const D = 156, x1 = m.x + dx * D, y1 = m.y + dy * D, v0 = dash ? v * 0.6 : v;
    for (const p of L) {
      const t0 = dash ? 0.17 : 0, px = p.x + p.vx * t0, py = p.y + p.vy * t0, x0 = dash ? x1 : m.x, y0 = dash ? y1 : m.y, rx = px - x0, ry = py - y0, wx = p.vx - dx * v0, wy = p.vy - dy * v0, w2 = wx * wx + wy * wy || 1;
      const t = clamp(-(rx * wx + ry * wy) / w2, 0, 0.75), e = hypot(rx + wx * t, ry + wy * t) - m.r - p.r; if (e > 26) continue;
      c += p.d * (e < 2 ? 1 : 1 - (e - 2) / 24) * (p.h ? 0.7 : 1);
    }
    return c;
  }
  read(G, m, dt) {
    const I = this.inp, Q = this.Q; I.dash = false;
    let f = this.target(G, m), modeGoal = null; const duelo = G.mode === 'duel' || G.mode === 'free';
    if (!duelo) ({ f, modeGoal } = this.modeTarget(G, m, f));
    this.thinkT -= dt; this.castT -= dt; this.absorbT -= dt; this.strafeT -= dt; this.ccT -= dt;
    if (this.strafeT <= 0) { this.strafeT = 0.7 + G.rng() * 1.6; this.strafe = G.rng() < 0.5 ? -1 : 1; }
    const d = f ? hypot(f.x - m.x, f.y - m.y) : 999, foe = f && f.isMage ? f : null;
    // ---- el hechizo que está lanzando ----
    if (this.plan) {
      const p = this.plan; p.t += dt;
      if (f) { const lead = f.oculto ? 0 : p.lead || 0; I.aim = Math.atan2(f.y + f.vy * lead - m.y, f.x + f.vx * lead - m.x); }
      I.h = [p.keys.includes(0) && p.t < p.hold, p.keys.includes(1) && p.t < p.hold];
      if (p.t >= p.hold + 0.05) { this.plan = null; I.h = [false, false]; this.castT = Q.gap + G.rng() * Q.gapR; }
    } else I.aim = null;
    // ---- disparos que ya vio y que le pueden dar ----
    const L = []; let pronto = 9, cc = null;
    for (const s of G.spells) {
      if (s.t !== 'proj' || s.team === m.team || s.dead) continue;
      const rx = m.x - s.x, ry = m.y - s.y, l = hypot(rx, ry), sp = hypot(s.vx, s.vy) || 1; if (l > sp * 0.85 + 60) continue;
      const k = this.ve(G, s); if (!k) continue;
      const tc = (rx * s.vx + ry * s.vy) / (sp * sp); if (tc < -0.05) continue;
      const lat = Math.abs(rx * s.vy - ry * s.vx) / sp, casi = lat < m.r + s.r + 20 || s.turn;
      L.push({ x: s.x, y: s.y, vx: s.vx, vy: s.vy, r: s.r, h: !!s.turn, d: s.dmg + (s.S && s.S.boom ? s.S.boom.dmg : 0) + (s.S && (s.S.stun || s.root) ? 6 : 0) + (s.el === 'fire' ? 4 : 0) });
      if (casi && tc < pronto) pronto = tc;
      // Contraconjuro: impulso contra el disparo en el último instante
      if (k.cc && !s.gust && !s.ground && m.dash.charges > 0 && this.ccT <= 0 && l < m.r + s.r + sp * 0.05 && lat < m.r + s.r - 2 && tc > 0) cc = { s, k };
    }
    const spd = 230 * m.C.speed * (m.holding ? 0.72 : 1) * (m.st.slow > 0 ? m.st.slowF : 1) * (m.st.chill > 0 && !m.tr.iceWalk ? 0.6 : 1), puede = m.dash.charges > 0 && m.dash.gap <= 0 && m.st.root <= 0 && m.dash.t <= 0 && !m.busy;
    if (cc && puede) { const dx = cc.s.x - m.x, dy = cc.s.y - m.y, l = hypot(dx, dy) || 1; if (this.danger(G, m.x + dx / l * 150, m.y + dy / l * 150, m) < 40) { cc.k.cc = false; this.ccT = 0.5; I.mx = dx / l; I.my = dy / l; I.dash = true; this.dir = [dx / l, dy / l]; this.thinkT = 0.12; return I; } }
    // ---- el paso ----
    if (pronto < 0.5 && this.thinkT > 0.035) this.thinkT = 0.035;
    if (this.thinkT <= 0) {
      this.thinkT = Q.piensa * (0.8 + G.rng() * 0.5); const A = G.spells; G.spells = A.filter(s => s.team === m.team || s.t === 'proj' || this.ve(G, s)); // solo lo que ya vio
      const T = G.T, mine = A.find(s => s.t === 'sandstorm' && !s.dead && s.by === m.idx);
      let gx = null, gy = null, gw = 0; if (this.goal && this.goal.s.cd > 0) this.goal = null;
      if (this.goal) { gx = this.goal.s.x; gy = this.goal.s.y; gw = 0.6; } else if (modeGoal) { [gx, gy] = modeGoal; gw = 0.7; }
      else { const r = G.runes && G.runes[0]; if (r) { const dr = hypot(r.x - m.x, r.y - m.y), df = f ? hypot(r.x - f.x, r.y - f.y) : 999; if (dr < 560 && dr < df + 60 && !mine) { gx = r.x; gy = r.y; gw = 0.55; } } }
      if (!this.goal && this.absorbT <= 0) { this.absorbT = 3 + G.rng() * 3; if (G.rng() < Q.bebe && d > 300 && m.hp > m.maxHp * 0.4) this.pickSource(G, m, foe); }
      // distancia: la suya; más cerca si el rival quedó sin manos o no se puede mover; más lejos si es uno el que está esperando
      let want = this.bestRange(m) * Q.dist; const stF = m.stormFoe(G, 900);
      if (mine) want = 40; else if (stF) want = 330;
      else if (foe) { const mi = Math.min(m.hands[0].cd, m.hands[1].cd), su = Math.min(foe.hands[0].cd, foe.hands[1].cd), fijo = foe.st.root > 0 || foe.st.stun > 0 || foe.st.frozen > 0; if (fijo || (su > 0.9 && mi < 0.5)) want *= 0.75; else if (mi > 0.9 && su < 0.5) want = Math.max(want * 1.2, 280); if (m.emb >= 100 && mi < 0.3) want *= 0.85; }
      const pos = (dx, dy, dist) => {
        const x = m.x + dx * dist, y = m.y + dy * dist; let s = 0;
        if (gx != null) s -= hypot(x - gx, y - gy) * gw;
        if (f) { const q = hypot(x - f.x, y - f.y); s -= Math.abs(q - want) * (gx != null ? 0.08 : mine ? 0.8 : 0.22); if (gx == null && !mine) s += (dx * -(f.y - m.y) + dy * (f.x - m.x)) / (d || 1) * 7 * this.strafe; }
        // ni contra el borde ni en los rincones
        const bx = Math.min(x, T.W - x), by = Math.min(y, T.H - y); if (bx < 130) s -= (130 - bx) * 0.09; if (by < 130) s -= (130 - by) * 0.09; s -= hypot(x - T.W / 2, y - T.H / 2) * 0.012;
        if (G.ring) { const q = hypot(x - G.ring.x, y - G.ring.y) - (G.ring.r - 70); if (q > 0) s -= q * 0.4; }
        return s; };
      const suelo = (dx, dy, v) => this.danger(G, m.x + dx * v * 0.13, m.y + dy * v * 0.13, m) * 1.6 + this.danger(G, m.x + dx * v * 0.32, m.y + dy * v * 0.32, m) * 1.5 + this.danger(G, m.x + dx * v * 0.55, m.y + dy * v * 0.55, m) * 0.8;
      let best = [0, 0], bs = -1e9;
      const quieto = m.st.root > 0; for (let k = -1; k < (quieto ? 0 : 16); k++) {
        const dx = k < 0 ? 0 : DIRS16[k][0], dy = k < 0 ? 0 : DIRS16[k][1];
        let s = pos(dx, dy, 70) - suelo(dx, dy, spd) - this.riesgo(G, m, dx, dy, k < 0 ? 0 : spd, false, L) * 9 + (dx * this.dir[0] + dy * this.dir[1]) * Q.firme + G.rng() * 2; if (k < 0) s -= 6;
        if (s > bs) { bs = s; best = [dx, dy]; }
      }
      // impulso: si caminando no se salva, si está metido en algo feo, o para caerle encima con su tormenta
      let dash = null; if (puede && !m.holding) { const cara = (m.dash.charges > 1 ? 24 : 40) * (gx != null && pronto > 0.5 ? 1.7 : 1); for (let k = 0; k < 16; k++) { const [dx, dy] = DIRS16[k], x = m.x + dx * 156, y = m.y + dy * 156; if (x < 24 || y < 24 || x > T.W - 24 || y > T.H - 24) continue; const g0 = this.danger(G, x, y, m); if (g0 >= 50 || this.danger(G, m.x + dx * 190, m.y + dy * 190, m) >= 50 || !this.clearWalk(G, m, m.x, m.y, x, y, i => Terrain.solid(T, i) || T.base[i] === TT.CHASM)) continue;
        const s = pos(dx, dy, 156) - g0 * 2.2 - this.riesgo(G, m, dx, dy, spd, true, L) * 9 - (mine && d > 110 && d < 330 ? 6 : cara); if (s > bs) { bs = s; dash = [dx, dy]; } } }
      G.spells = A; if (dash) { this.dir = dash; I.mx = dash[0]; I.my = dash[1]; I.dash = true; this.thinkT = 0.17; } else this.dir = best;
    }
    if (!I.dash) { I.mx = this.dir[0]; I.my = this.dir[1]; }
    if (this.plan && this.plan.still) { I.mx *= 0.3; I.my *= 0.3; }
    // ---- beber de la fuente ----
    if (this.goal && !this.plan) { const s = this.goal.s; if (hypot(s.x - m.x, s.y - m.y) < 30) { I.mx = I.my = 0; this.plan = { keys: [this.goal.k], hold: ABSORB_T + 0.08, t: 0, jit: 0, still: true }; this.goal = null; } }
    // ---- lanzar ----
    if (!this.plan && this.castT <= 0 && f && G.state === 'play') this.chooseCast(G, m, f);
    return I;
  }
  // los modos en los que jugar bien no es pegarle al otro: el Tejo (empujar desde atrás, sacarlo de la propia puerta) y la
  // Cacería (ir por el espanto que más rinde con lo que se tiene en las manos); lo demás, como siempre
  modeTarget(G, m, foe) {
    if (G.mode === 'tejo' && G.tejo && G.goals) {
      const t = G.tejo, eg = G.goals[1 - m.idx], og = G.goals[m.idx], dm = hypot(t.x - m.x, t.y - m.y), tv = Math.min(0.45, dm / 620), tx = t.x + t.vx * tv, ty = t.y + t.vy * tv;
      const gx = eg.x - tx, gy = eg.y - ty, gl = hypot(gx, gy) || 1, ox = tx - og.x, oy = ty - og.y, ol = hypot(ox, oy) || 1, ax = tx - m.x, ay = ty - m.y, al = hypot(ax, ay) || 1;
      const apuro = ol < 420 || (ol < 640 && (t.vx * ox + t.vy * oy) / ol < -120), meto = (ax * gx + ay * gy) / al / gl, saco = (ax * ox + ay * oy) / al / ol;
      // dónde pararse: detrás del tejo mirando a la puerta del otro; en apuros, entre el tejo y la propia
      const q = apuro ? Math.min(130, ol * 0.45) : 125, goal = apuro ? [tx - ox / ol * q, ty - oy / ol * q] : [tx - gx / gl * q, ty - gy / gl * q];
      const tiro = meto > (dm < 200 ? 0.86 : 0.93) || (apuro && saco > 0.55); if (tiro) this.empuja = G.time;
      return { f: tiro ? t : foe && hypot(foe.x - m.x, foe.y - m.y) < 330 ? foe : null, modeGoal: goal };
    }
    if (G.mode === 'hunt') {
      const els = m.hands.map(h => h.el); let best = null, bv = 0;
      for (const u of G.units) { if (!(u instanceof Creature) || !u.alive) continue; const d = hypot(u.x - m.x, u.y - m.y), k = els.indexOf(u.D.weak), puede = !u.D.weak || k >= 0, espera = k >= 0 ? m.hands[k].cd : 0; const v = (u.D.pts || 1) * (puede ? 1 : 0.02) / (0.6 + Math.max(0, d - 220) / 230 + espera * 0.6 + (u.D.weak ? 0 : 2)) * (u === this.presa ? 1.25 : 1); if (v > bv) { bv = v; best = u; } }
      this.presa = best; if (best && bv < 0.42 && !this.goal) { // nada de lo que hay cae con estas manos: beber lo que más falta hace
        const n = {}; for (const u of G.units) if (u instanceof Creature && u.alive && u.D.weak && !els.includes(u.D.weak)) n[u.D.weak] = (n[u.D.weak] || 0) + 1; let sb = null, sv = 0; for (const s of G.sources) { if (s.cd > 0 || !n[s.el]) continue; const v = n[s.el] / (1.4 + hypot(s.x - m.x, s.y - m.y) / 230); if (v > sv) { sv = v; sb = s; } } if (sb && sv > bv * 0.8) this.goal = { s: sb, k: m.hands[0].uses > m.hands[1].uses ? 1 : 0 }; }
      if (best) { const d = hypot(best.x - m.x, best.y - m.y) || 1, q = Math.min(d, 150); return { f: best, modeGoal: [best.x + (m.x - best.x) / d * q, best.y + (m.y - best.y) / d * q] }; }
      return { f: foe, modeGoal: null };
    }
    return super.modeTarget(G, m, foe);
  }
  // lo que rinde cada opción: daño esperado por su gusto, menos lo que cuesta ocupar la mano ese rato
  pesa(opts, G, m, f, d) {
    const Q = this.Q, gran = m.emb >= 100, oc = !!f.oculto;
    for (const o of opts) {
      const S = o.S, n = o.keys.length, rato = S.cd + (o.tipo === 1 ? 0.6 : 0.16); let v = o.q * Q.w[o.tipo];
      if (f.obj === 'tejo') { // lo que cuenta es el empujón
        const alcanza = d < (S.range || S.reach || S.len || (S.speed || 0) * (S.life || 0) || 260) * 0.9, e = S.kind === 'proj' || S.kind === 'petals' || S.kind === 'crows' || S.kind === 'roots' ? (210 + (S.dmg || 0) * 32 + (S.knock || 0) * 0.6) * (S.kind === 'petals' ? 4 : S.kind === 'crows' ? 3 : 1) : S.boom || S.kind === 'meteor' ? 260 : S.knock || 0; o.v = alcanza ? e / 30 - rato * n * 2 + G.rng() * 2 : 0; if (S.kind === 'wall') o.v = 0; o.lead = S.speed ? d / S.speed * 0.6 : 0; continue; }
      if (f.D && G.mode === 'hunt') { const w = f.D.weak, els = o.keys.map(k => m.hands[k].el); if (w && !els.includes(w)) { o.v = 0; continue; } const p = o.q / Math.max(1, S.dmg || 14); o.v = Math.min((S.dmg || 14) * (w ? 1.6 : 1), f.hp + 3) * Math.min(1, p) - rato * n * 2.2 + (d < 260 ? 8 : 4) + G.rng() * 1.5; o.lead = o.lead * 1.3; continue; }
      if (oc) v *= A_CIEGAS.has(S.kind) ? 0.75 : 0.1;
      if (o.tipo === 2 && gran) v *= 1.9; if (o.tipo === 1 && d < 150) v *= 0.7;
      o.v = v - Q.lam * rato * n * 0.5 + 6 + G.rng() * Q.noise; o.lead = o.lead * Q.lead / 0.6;
    }
  }
}
