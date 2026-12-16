// LA PERSONA de Sortilegio — alguien de verdad con un teclado, simulado (la misma idea de juegos/babel/test/persona.js).
// La máquina ve todo al instante; la persona no: ve cada disparo con demora (o no lo ve), se mueve en ocho direcciones, decide unas
// pocas veces por segundo, deja un respiro entre hechizos, aprieta los MISMOS botones (Input.read) y apunta con la ayuda normal del juego.
// Manos: «nuevo», «normal» (un amigo que juega a veces) y «habil» (Ignacio: le gana casi siempre a la máquina Difícil o queda parejo); «pro» es alguien que ya jugó muchísimo.
// Con Tatacoa sabe lo que sabe todo el mundo: tormenta apenas se pueda y encima del rival.
const MANOS = {
  nuevo:  { rt: 0.46, sd: 0.12, noVe: 0.62, dash: 0.30, gap: 0.62, mov: 0.38, noise: 14, charge: 0.25, fuse: 0.5, torpe: 0.5, huye: 0.45, runa: 260, duda: 0.16 },
  normal: { rt: 0.37, sd: 0.10, noVe: 0.45, dash: 0.45, gap: 0.40, mov: 0.28, noise: 10, charge: 0.4, fuse: 0.75, torpe: 0.35, huye: 0.7, runa: 330, duda: 0.10 },
  habil:  { rt: 0.29, sd: 0.07, noVe: 0.28, dash: 0.60, gap: 0.22, mov: 0.20, noise: 7, charge: 0.55, fuse: 0.9, torpe: 0.2, huye: 0.88, runa: 380, duda: 0.05 },
  pro:    { rt: 0.24, sd: 0.05, noVe: 0.16, dash: 0.75, gap: 0.15, mov: 0.14, noise: 5, charge: 0.6, fuse: 0.9, torpe: 0.1, huye: 0.95, runa: 420, duda: 0.02 },
};
/* esto corre dentro del juego (page.evaluate) */
function instala() {
  if (window.Persona) return; const R = Math.random, gauss = () => { let s = 0; for (let i = 0; i < 6; i++) s += R(); return (s - 3) / 0.7071; }, rr = (a, b) => a + R() * (b - a);
  const P = [null, null, null, null], read0 = Input.read; Input.read = i => (P[i] && Game.G.mages[i] ? P[i].read(Game.G, Game.G.mages[i]) : read0(i));
  const ocho = (x, y) => { const l = hypot(x, y); if (l < 0.2) return [0, 0]; const a = Math.round(Math.atan2(y, x) / (Math.PI / 4)) * Math.PI / 4; return [Math.cos(a), Math.sin(a)]; };
  class Persona {
    constructor(M) { this.M = M; this.b = new Bot(3); this.b.P = Object.assign({}, BOT_LV[3], { noise: M.noise, charge: M.charge, fuse: M.fuse, gran: 1, lead: 0, jit: 0, mines: 1 }); this.inp = { mx: 0, my: 0, h: [false, false], dash: false }; this.seen = new Map(); this.reset(); }
    reset() { this.mv = [0, 0]; this.mvT = 0; this.gapT = rr(0.2, 0.6); this.hist = []; this.esq = 0; this.lado = R() < 0.5 ? -1 : 1; this.ladoT = 1; this.plan = null; this.seen.clear(); this.t0 = -1; this.dudaT = 0; }
    // lo que ya alcanzó a ver (cada hechizo, después de su tiempo de reacción; algunos no los ve)
    ve(G, s) { let k = this.seen.get(s); if (!k) { k = { t: G.time, rt: Math.max(0.16, this.M.rt + gauss() * this.M.sd), no: R() < this.M.noVe }; this.seen.set(s, k); } return G.time - k.t >= k.rt * (s.t === 'sandstorm' ? 0.8 : 1) && (!k.no || (s.t !== 'proj' && G.time - k.t > 2.2 * k.rt)); }
    read(G, m) {
      const I = this.inp, M = this.M, dt = 1 / 120; I.dash = false; if (G.time < this.t0) this.reset(); this.t0 = G.time;
      if (G.state !== 'play' || !m.alive) { I.mx = I.my = 0; I.h = [false, false]; return I; }
      if (this.seen.size > 90) for (const s of this.seen.keys()) if (s.dead) this.seen.delete(s);
      this.mvT -= dt; this.gapT -= dt; this.esq -= dt; this.ladoT -= dt; this.dudaT -= dt; if (this.ladoT <= 0) { this.ladoT = rr(0.5, 1.8); this.lado = -this.lado; }
      const foe = G.mages.find(u => u.team !== m.team && u.alive); if (!foe) { I.mx = I.my = 0; return I; }
      const st = G.spells.find(s => s.t === 'sandstorm' && !s.dead && s.team !== m.team), mine = G.spells.find(s => s.t === 'sandstorm' && !s.dead && s.by === m.idx);
      // dónde cree que está el rival: con un poquito de demora; dentro de la tormenta se ve la tormenta; escondido, donde lo vio
      if (G.frame % 4 === 0) { if (foe.st.hidden <= 0 || st) this.hist.push([G.time, foe.x, foe.y]); if (this.hist.length > 40) this.hist.shift(); }
      let h = this.hist[0] || [0, foe.x, foe.y]; for (const q of this.hist) if (G.time - q[0] >= 0.13) h = q; const fx = h[1], fy = h[2], d = hypot(fx - m.x, fy - m.y) || 1;
      const all = G.spells, vis = all.filter(s => s.team === m.team || this.ve(G, s));
      // ---- disparos que vienen ----
      let dodge = null;
      for (const s of vis) { if (s.t !== 'proj' || s.team === m.team || s.dead) continue; const rx = m.x - s.x, ry = m.y - s.y, v2 = s.vx * s.vx + s.vy * s.vy || 1, tc = (rx * s.vx + ry * s.vy) / v2; if (tc < 0.02 || tc > 0.7) continue; const ox = rx - s.vx * tc, oy = ry - s.vy * tc; if (hypot(ox, oy) > m.r + s.r + 12) continue; if (!dodge || tc < dodge.tc) dodge = { tc, s, ox, oy }; }
      if (dodge && this.seen.get(dodge.s) && !this.seen.get(dodge.s).hecho) { const k = this.seen.get(dodge.s), s = dodge.s; k.hecho = 1; const l = hypot(s.vx, s.vy) || 1; let px = -s.vy / l, py = s.vx / l; if (dodge.ox * px + dodge.oy * py < 0) { px = -px; py = -py; } if (R() < M.torpe) { px = -px; py = -py; }
        if (this.b.danger(G, m.x + px * 130, m.y + py * 130, m) >= 50) { px = -px; py = -py; } const v = ocho(px, py); this.mv = v; this.esq = rr(0.16, 0.3); if (dodge.tc < 0.34 && R() < M.dash && m.dash.charges > 0 && this.b.danger(G, m.x + v[0] * 150, m.y + v[1] * 150, m) < 50) { I.mx = v[0]; I.my = v[1]; I.dash = true; } }
      // ---- la tormenta del otro encima: salir corriendo (y con impulso si ya está adentro) ----
      if (st && this.ve(G, st)) { const ds = hypot(m.x - st.x, m.y - st.y); if (ds < st.r + 25 && m.dash.charges > 0 && !this.seen.get(st)['d' + m.dash.charges] && R() < M.huye) { this.seen.get(st)['d' + m.dash.charges] = 1; let ax = (m.x - st.x) / (ds || 1), ay = (m.y - st.y) / (ds || 1); if (this.b.danger(G, m.x + ax * 150, m.y + ay * 150, m) >= 30 || m.x + ax * 150 < 40 || m.y + ay * 150 < 40 || m.x + ax * 150 > G.T.W - 40 || m.y + ay * 150 > G.T.H - 40) { const t = ax; ax = -ay * this.lado; ay = t * this.lado; } const v = ocho(ax, ay); this.mv = v; this.esq = 0.25; I.mx = v[0]; I.my = v[1]; I.dash = true; } }
      // ---- moverse ----
      if (this.esq <= 0 && this.mvT <= 0) {
        this.mvT = M.mov * rr(0.6, 1.5); if (R() < M.duda) this.dudaT = rr(0.2, 0.6);
        const rune = G.runes && G.runes[0] && hypot(G.runes[0].x - m.x, G.runes[0].y - m.y) < M.runa ? G.runes[0] : null, want = mine ? 45 : st && this.ve(G, st) ? 330 : m.cid === 'tatacoa' && m.hands[0].cd < 0.5 && m.hands[1].cd < 0.5 ? 130 : this.b.bestRange(m);
        let best = [0, 0], bs = -1e9; G.spells = vis;
        for (let k = -1; k < 8; k++) { const dx = k < 0 ? 0 : Math.cos(k * Math.PI / 4), dy = k < 0 ? 0 : Math.sin(k * Math.PI / 4), nx = m.x + dx * 70, ny = m.y + dy * 70; let s = -this.b.danger(G, nx, ny, m) * 3 - this.b.danger(G, m.x + dx * 30, m.y + dy * 30, m) * 2 - (this.b.danger(G, m.x + dx * 115, m.y + dy * 115, m) >= 50 ? 40 : 0);
          if (rune && !mine) s -= hypot(nx - rune.x, ny - rune.y) * 0.5; s -= Math.abs(hypot(nx - fx, ny - fy) - want) * (mine ? 1 : 0.3); s += (dx * -(fy - m.y) + dy * (fx - m.x)) / d * 9 * (mine ? 0 : this.lado); s -= hypot(nx - G.T.W / 2, ny - G.T.H / 2) * 0.03; if (k < 0) s -= 5; s += R() * 14; if (s > bs) { bs = s; best = [dx, dy]; } }
        G.spells = all; this.mv = this.dudaT > 0 && !mine ? this.mv : best;
      }
      if (!I.dash) { I.mx = this.mv[0]; I.my = this.mv[1]; }
      // con su tormenta puesta: impulso para caerle encima al que huye
      if (mine && !I.dash && m.dash.charges > 0 && d > 95 && d < 340 && mine.age > 0.12 && (this.perT = (this.perT || 0) - dt) <= 0) { this.perT = rr(0.25, 0.8) / Math.max(0.3, M.dash); const v = ocho(fx - m.x, fy - m.y); if (this.b.danger(G, m.x + v[0] * 150, m.y + v[1] * 150, m) < 50) { this.mv = v; this.esq = 0.18; I.mx = v[0]; I.my = v[1]; I.dash = true; } }
      // ---- hechizos ----
      if (this.plan) { const p = this.plan; p.t += dt; I.h = [p.keys.includes(0) && p.t < p.hold, p.keys.includes(1) && p.t < p.hold]; if (p.mira && p.t < p.hold + 0.02) { const v = ocho(fx - m.x, fy - m.y); I.mx = v[0]; I.my = v[1]; } if (p.t >= p.hold + 0.04) { this.plan = null; this.gapT = M.gap * rr(0.6, 1.5); } return I; }
      I.h = [false, false]; if (this.gapT > 0 || G.state !== 'play') return I;
      const H = m.hands, both = H[0].cd <= 0 && H[1].cd <= 0 && m.rec <= 0, sand = fuseKey(H[0].el, H[1].el) === 'wind+earth';
      if (sand && !mine && !this.sinTormenta) { if (both && (d < 360 || dodge)) { this.plan = { keys: [0, 1], hold: 0.1, t: 0 }; return I; } if (!both && Math.max(H[0].cd, H[1].cd) < 0.8) return I; }
      if (foe.st.hidden > 0) { // no hay a quién fijar: voltear hacia la tormenta y tirar
        if (st && R() < 0.5) { const k = H[0].cd <= H[1].cd ? 0 : 1, S = SPELLS[H[k].el][0]; if (H[k].cd <= 0 && (S.kind === 'proj' || S.kind === 'zap' || S.kind === 'lob') && d < 420) { this.plan = { keys: [k], hold: 0.1, t: 0, mira: 1 }; return I; } } this.gapT = 0.15; return I; }
      const b = this.b; b.plan = null; b.prefer = null; b.fuseOnly = false; G.spells = vis; b.chooseCast(G, m, foe); G.spells = all; if (b.plan) { this.plan = { keys: b.plan.keys, hold: b.plan.hold + rr(0, 0.06), t: 0 }; b.plan = null; } else this.gapT = 0.1;
      return I;
    }
  }
  window.Persona = { pon: (i, M, o = {}) => { P[i] = M ? Object.assign(new Persona(M), o) : null; }, quita: () => P.fill(null), P };
}
module.exports = { MANOS, instala };
