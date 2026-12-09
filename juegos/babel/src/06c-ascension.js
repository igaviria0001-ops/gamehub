/* =========================================================================
   LA ASCENSIÓN DOBLE (fase 9) — 1,5 s de cine con el arte de cada mundo.
   0–0,35 s  los dos se elevan en columnas de luz de su color; la sala se
             oscurece y en el suelo se abre el sello del mundo (estrella de
             Ishtar en Babilonia, sol alado en Egipto, loto en Angkor) con los
             colores de sus dos Patronos principales.
   0,35–1,15 los símbolos del mundo giran alrededor, la energía se junta en
             el centro y aparece el título con la mezcla («Sol + Tormenta»).
   1,15      el golpe: cada Patrono pone lo suyo en toda la sala (rayos del
             cielo, ola, raíces, púas de hielo, eclipse, sol que estalla…).
   Se puede saltar tocando cualquier botón. Todo sale de G.asc (que viaja en
   línea) y de los dones: cada aparato lo dibuja por su cuenta.
   ========================================================================= */
const Ascension = (() => {
  const GG = () => Game.G;
  const HIT = 1.15, END = 2.7;
  const S = {}; let ready = false, hitDone = false;
  const SYM = { babilonia: ['ishtar', 'roseta'], egipto: ['ankh', 'udjat'], angkor: ['loto', 'naga'], andes: ['chakana', 'inti'], norte: ['drakkar', 'arbol'], persia: ['girih', 'boteh'], cima: ['estrella', 'zigurat'] };
  const NAME = { sol: 'Sol', marea: 'Marea', tormenta: 'Tormenta', raiz: 'Raíz', escarcha: 'Escarcha', eco: 'Eco', sombra: 'Sombra' };
  function init() {
    if (ready) return; ready = true; const pal = Pal.set('gold');
    const bake = (draw) => Pix.bake(15, 15, g => { g.translate(7.5, 7.5); g.fillStyle = '#ffd24a'; g.strokeStyle = '#ffd24a'; g.lineWidth = 1.6; g.lineCap = 'round'; draw(g); }, { pal, dither: 0, outline: true, rim: 0.5 });
    S.ishtar = bake(g => { g.beginPath(); for (let k = 0; k < 16; k++) { const a = k / 16 * TAU - PI / 2, r = k % 2 ? 2.6 : 7; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.fillStyle = '#fff6d0'; g.fillRect(-1, -1, 2, 2); });
    S.roseta = bake(g => { for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; g.beginPath(); g.ellipse(Math.cos(a) * 4, Math.sin(a) * 4, 2.6, 1.5, a, 0, TAU); g.fill(); } g.fillStyle = '#c47e24'; g.beginPath(); g.arc(0, 0, 2, 0, TAU); g.fill(); });
    S.ankh = bake(g => { g.lineWidth = 2; g.beginPath(); g.ellipse(0, -3.5, 2.6, 3.2, 0, 0, TAU); g.stroke(); g.fillRect(-1, -0.5, 2, 7.5); g.fillRect(-5, 0, 10, 2); });
    S.udjat = bake(g => { g.lineWidth = 1.4; g.beginPath(); g.ellipse(0, -1, 6, 3, 0, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, -1, 1.8, 0, TAU); g.fill(); g.beginPath(); g.moveTo(-6, -5); g.quadraticCurveTo(0, -8, 6, -5); g.stroke(); g.beginPath(); g.moveTo(-1, 2); g.lineTo(-2, 6); g.moveTo(1, 2); g.quadraticCurveTo(4, 7, 6, 4); g.stroke(); });
    S.loto = bake(g => { for (const [a, l] of [[0, 6.5], [-0.6, 5.5], [0.6, 5.5], [-1.15, 4.2], [1.15, 4.2]]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(0, 5); g.quadraticCurveTo(-2.8, 5 - l * 0.6, 0, 5 - l * 1.6); g.quadraticCurveTo(2.8, 5 - l * 0.6, 0, 5); g.fill(); g.restore(); } g.fillRect(-5, 5, 10, 1.6); });
    S.chakana = bake(g => { for (const [w, h] of [[7, 2.4], [4.8, 4.8], [2.4, 7]]) g.fillRect(-w, -h, w * 2, h * 2); g.fillStyle = '#c47e24'; g.fillRect(-1.5, -1.5, 3, 3); });
    S.inti = bake(g => { for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; g.beginPath(); g.moveTo(Math.cos(a - 0.2) * 3.5, Math.sin(a - 0.2) * 3.5); g.lineTo(Math.cos(a) * 7, Math.sin(a) * 7); g.lineTo(Math.cos(a + 0.2) * 3.5, Math.sin(a + 0.2) * 3.5); g.fill(); } g.beginPath(); g.arc(0, 0, 4, 0, TAU); g.fill(); g.fillStyle = '#c47e24'; g.fillRect(-2, -1, 1, 1); g.fillRect(1, -1, 1, 1); g.fillRect(-1, 1, 2, 1); });
    S.drakkar = bake(g => { g.beginPath(); g.moveTo(-7, 1); g.quadraticCurveTo(0, 6, 7, 1); g.lineTo(6, -1); g.lineTo(-6, -1); g.closePath(); g.fill(); g.fillRect(-0.6, -7, 1.4, 7); g.beginPath(); g.moveTo(1, -6); g.lineTo(5, -3); g.lineTo(1, -1); g.closePath(); g.fill(); g.beginPath(); g.moveTo(-7, 1); g.quadraticCurveTo(-8, -4, -5, -5); g.lineTo(-6, -1); g.fill(); });
    S.arbol = bake(g => { g.fillRect(-1, -2, 2, 8); g.beginPath(); g.arc(0, -3, 5.5, PI, TAU); g.fill(); g.fillRect(-6, -3, 12, 2); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(0, 5); g.quadraticCurveTo(s * 4, 5, s * 6, 7); g.lineWidth = 1.2; g.stroke(); } });
    S.girih = bake(g => { for (const r of [0, PI / 4]) { g.save(); g.rotate(r); g.fillRect(-4.6, -4.6, 9.2, 9.2); g.restore(); } g.fillStyle = '#c47e24'; g.beginPath(); g.arc(0, 0, 2.2, 0, TAU); g.fill(); });
    S.boteh = bake(g => { g.beginPath(); g.moveTo(3, -7); g.quadraticCurveTo(7, 0, 1, 6); g.quadraticCurveTo(-6, 6, -5, 0); g.quadraticCurveTo(-4, -4, 1, -3); g.quadraticCurveTo(3, -4, 3, -7); g.fill(); g.fillStyle = '#c47e24'; g.beginPath(); g.ellipse(-1, 1, 2, 2.6, 0.4, 0, TAU); g.fill(); });
    S.estrella = bake(g => { g.beginPath(); for (let k = 0; k < 14; k++) { const a = k / 14 * TAU - PI / 2, r = k % 2 ? 2.8 : 7; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); });
    S.zigurat = bake(g => { for (let i = 0; i < 4; i++) g.fillRect(-6 + i * 1.6, 5 - i * 3, 12 - i * 3.2, 2.6); g.fillStyle = '#c47e24'; g.fillRect(-0.6, -7, 1.2, 2); });
    S.naga = bake(g => { g.beginPath(); g.moveTo(-6, 6); g.quadraticCurveTo(-7, -2, 0, -7); g.quadraticCurveTo(7, -2, 6, 6); g.quadraticCurveTo(0, 2, -6, 6); g.fill(); g.fillStyle = '#c47e24'; g.fillRect(-2, -3, 1, 1); g.fillRect(1, -3, 1, 1); g.fillRect(-0.5, -1, 1, 5); });
  }
  /* los dos Patronos principales (el que más dones tiene cada uno) */
  function pats() {
    const G = GG(), out = [];
    for (const i of [0, 1]) { const n = {}; let best = null, bn = 0; for (const d of G.dones[i] || []) { if (d.duo) { for (const p of [d.duo.a, d.duo.b]) n[p] = (n[p] || 0) + 0.5; } else n[d.p] = (n[d.p] || 0) + 1; }
      for (const p in n) if (n[p] >= bn) { bn = n[p]; best = p; } out.push(best); }
    return out;
  }
  const col = p => (p && Poderes.PC[p]) || '#ffe9a8';
  const rgb = p => (p && Poderes.PRGB[p]) || [255, 233, 168];
  const world = () => { const G = GG(); return (G.room && G.room.id) || (G.floor && G.floor.world) || 'babilonia'; };
  const phase = A => ({ a: Math.min(1, A.t / 0.35), out: A.t > END - 0.4 ? Math.max(0, (END - A.t) / 0.4) : 1 });

  /* ---------- en el suelo: el sello del mundo ---------- */
  function ringP(g, x, y, r, c, a, w) { r = Math.max(0.5, r); g.globalAlpha = 0.5 * a; g.strokeStyle = '#140a18'; g.lineWidth = (w || 1) + 2; g.beginPath(); g.ellipse(x, y + 1, r, r * 0.42, 0, 0, TAU); g.stroke(); g.globalAlpha = a; g.strokeStyle = c; g.lineWidth = w || 1; g.beginPath(); g.ellipse(x, y, r, r * 0.42, 0, 0, TAU); g.stroke(); }
  function ground(g) {
    const G = GG(), A = G.asc; if (!A || !ready) return false; const c = Game.mid(), { a, out } = phase(A), [pA, pB] = pats(), cA = col(pA), cB = col(pB || pA), T = G.time, w = world();
    const R = 108 * ease.out(a), k = a * out, rot = T * 0.5, flare = A.t > HIT ? Math.max(0, 1 - (A.t - HIT) / 0.6) : 0;
    g.globalAlpha = 0.22 * k; g.fillStyle = cA; FX.disc(g, c.x, c.y, R * 1.25, 0.42); g.globalAlpha = 0.18 * k; g.fillStyle = cB; FX.disc(g, c.x, c.y, R * 0.7, 0.42);
    ringP(g, c.x, c.y, R, cA, k, 2); ringP(g, c.x, c.y, R - 7, cB, 0.9 * k, 1); ringP(g, c.x, c.y, R * 0.38, cA, 0.9 * k, 1);
    g.globalAlpha = k; g.fillStyle = cA; for (let i = 0; i < 32; i++) { const an = rot + i / 32 * TAU; g.fillRect(Math.round(c.x + Math.cos(an) * (R - 3.5)), Math.round(c.y + Math.sin(an) * (R - 3.5) * 0.42), i % 4 ? 1 : 2, 1); }
    const P = (r, an) => [c.x + Math.cos(an) * r, c.y + Math.sin(an) * r * 0.42];
    g.lineWidth = 1; g.strokeStyle = cB; g.globalAlpha = 0.95 * k;
    if (w === 'babilonia') { for (const off of [0, PI / 4]) { g.beginPath(); for (let i = 0; i <= 4; i++) { const [x, y] = P(R * 0.86, -rot + off + i / 4 * TAU); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } } // la estrella de Ishtar
    else if (w === 'egipto') { for (let i = 0; i < 16; i++) { const an = rot * 0.6 + i / 16 * TAU, [x0, y0] = P(R * 0.42, an), [x1, y1] = P(R * (i % 2 ? 0.7 : 0.86), an); g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); } } // el sol con rayos
    else if (w === 'angkor') { for (let i = 0; i < 8; i++) { const an = -rot * 0.7 + i / 8 * TAU, [x0, y0] = P(R * 0.4, an), [x1, y1] = P(R * 0.88, an), [xa, ya] = P(R * 0.66, an - 0.28), [xb, yb] = P(R * 0.66, an + 0.28); // el loto
      g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(xa, ya, x1, y1); g.quadraticCurveTo(xb, yb, x0, y0); g.stroke(); } }
    else if (w === 'andes') { const st = [[3, 1], [3, 2], [2, 2], [2, 3], [1, 3]]; g.beginPath(); for (let q4 = 0; q4 < 4; q4++) for (const [a, b] of st) { const an = Math.atan2(b, a) + q4 * PI / 2 + rot * 0.4, r = Math.hypot(a, b) / 3.2 * R * 0.86, [x, y] = P(r, an); g.lineTo(x, y); } g.closePath(); g.stroke(); } // la chakana
    else if (w === 'norte') { for (let i = 0; i < 3; i++) { const an = rot * 0.5 + i / 3 * TAU; g.beginPath(); for (let k = 0; k <= 24; k++) { const t = k / 24 * TAU, [x, y] = P(R * (0.45 + 0.28 * Math.cos(t)), an + 0.6 * Math.sin(t)); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } } // nudos entrelazados
    else if (w === 'persia') { for (const off of [0, PI / 8]) { g.beginPath(); for (let k = 0; k <= 8; k++) { const [x, y] = P(R * (k % 2 ? 0.62 : 0.86), -rot * 0.5 + off + k / 8 * TAU); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } } // estrella de ocho
    else { g.beginPath(); for (let k = 0; k <= 7; k++) { const [x, y] = P(R * 0.86, rot * 0.4 + (k * 3 / 7) * TAU - PI / 2); k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } // la estrella de siete (la Cima)
    if (flare > 0) { g.globalAlpha = 0.5 * flare; g.fillStyle = '#fff6e0'; FX.disc(g, c.x, c.y, R * (1 + (1 - flare) * 0.6), 0.42); }
    g.globalAlpha = 1; return true;
  }
  /* ---------- aditivo: columnas de luz, la energía, el golpe ---------- */
  function add(g) {
    const G = GG(), A = G.asc; if (!A || !ready) return; const { a, out } = phase(A), k = a * out, c = Game.mid(), T = G.time;
    for (const h of G.heroes) { const cc = h.P.ring, gr = g.createLinearGradient(0, h.y - 320, 0, h.y); gr.addColorStop(0, Col.str(cc, 0)); gr.addColorStop(0.7, Col.str(cc, 0.35 * k)); gr.addColorStop(1, Col.str(cc, 0.7 * k));
      g.fillStyle = gr; g.fillRect(Math.round(h.x - 13), h.y - 320, 26, 322); g.fillStyle = Col.str([255, 255, 255], 0.55 * k); g.fillRect(Math.round(h.x - 3), h.y - 320, 6, 320); g.fillStyle = Col.str([255, 255, 255], 0.9 * k); g.fillRect(Math.round(h.x - 1), h.y - 320, 2, 320); }
    if (A.t > 0.3 && A.t < HIT) { const q = Math.min(1, (A.t - 0.3) / (HIT - 0.3)); g.strokeStyle = Col.str([255, 240, 200], 0.6 * q); g.lineWidth = 1;
      for (const h of G.heroes) { g.beginPath(); g.moveTo(h.x, h.y - 30); g.lineTo(c.x, c.y - 24 - 30 * q); g.stroke(); }
      const r = 3 + q * 9 + Math.sin(T * 40) * 1.5; g.fillStyle = Col.str([255, 250, 230], 0.9); FX.disc(g, c.x, c.y - 24 - 30 * q, r, 1); }
    // el eclipse de la Sombra: corona morada con rayos alrededor del disco negro
    const [pA, pB] = pats();
    if ((pA === 'sombra' || pB === 'sombra') && A.t > HIT - 0.1 && A.t < HIT + 1) { const q = (A.t - HIT + 0.1) / 1.1, rr2 = 28 * Math.sin(Math.min(1, q) * PI), y = c.y - 90, f = Math.sin(Math.min(1, q) * PI);
      for (let i = 0; i < 24; i++) { const an = i / 24 * TAU + T * 0.4, L = rr2 + 4 + (i % 3 ? 6 : 14) * f + Math.sin(T * 13 + i) * 2; g.strokeStyle = Col.str([190, 140, 255], 0.55 * f); g.lineWidth = 1; g.beginPath(); g.moveTo(c.x + Math.cos(an) * rr2, y + Math.sin(an) * rr2); g.lineTo(c.x + Math.cos(an) * L, y + Math.sin(an) * L); g.stroke(); }
      g.strokeStyle = Col.str([230, 210, 255], 0.95 * f); g.lineWidth = 2; g.beginPath(); g.arc(c.x, y, Math.max(1, rr2 + 1), 0, TAU); g.stroke(); }
  }
  /* ---------- encima (normal): símbolos que giran, el eclipse ---------- */
  function over(g) {
    const G = GG(), A = G.asc; if (!A || !ready) return; const { a, out } = phase(A), k = a * out, c = Game.mid(), T = G.time, [s0, s1] = SYM[world()] || SYM.babilonia;
    const r = 86 * ease.out(a), n = 10; g.globalAlpha = k;
    for (let i = 0; i < n; i++) { const an = i / n * TAU + A.t * 1.1, x = c.x + Math.cos(an) * r, y = c.y - 26 + Math.sin(an) * r * 0.42 - Math.sin(T * 3 + i) * 2; g.drawImage(S[i % 2 ? s1 : s0], Math.round(x - 7), Math.round(y - 7)); }
    const [pA, pB] = pats();
    if ((pA === 'sombra' || pB === 'sombra') && A.t > HIT - 0.1 && A.t < HIT + 1) { const q = (A.t - HIT + 0.1) / 1.1, rr2 = 28 * Math.sin(Math.min(1, q) * PI), y = c.y - 90;
      g.globalAlpha = 1; g.fillStyle = '#08040e'; FX.disc(g, c.x, y, rr2, 1); }
    g.globalAlpha = 1;
  }
  function depthItems() { return []; }
  /* ---------- el golpe: lo de cada Patrono en toda la sala ---------- */
  const arc = (draw, life) => FX.cadd({ k: 'arc', draw, life });
  function strike() {
    const G = GG(), c = Game.mid(), [pA, pB] = pats(), set = [...new Set([pA, pB].filter(Boolean))], foes = G.foes.filter(e => !(e.inert && !e.boss)).map(e => ({ x: e.x, y: e.y, b: !!e.boss })); if (!set.length) set.push('lazo');
    const B = FX.budget, n = m => Math.max(1, Math.round(m * (0.5 + B * 0.5)));
    FX.cadd({ k: 'ring', x: c.x, y: c.y, r0: 10, r1: 320, w: 10, col: 'rgba(255,240,200,A)', life: 0.7 }); FX.cadd({ k: 'ring', x: c.x, y: c.y, r0: 6, r1: 200, w: 6, col: Col.str(rgb(pA), 'A'), life: 0.55 });
    FX.clight(c.x, c.y - 20, 760, [255, 250, 235], 1, 0.7);
    for (const p of set) {
      if (p === 'sol') { arc((g, q) => { const L = 260 * ease.out(Math.min(1, q * 2)), al = 0.55 * (1 - q); for (let i = 0; i < 18; i++) { const an = i / 18 * TAU + q * 0.6, w = 0.05; g.fillStyle = `rgba(255,214,110,${al})`; g.beginPath(); g.moveTo(c.x, c.y - 30); g.lineTo(c.x + Math.cos(an - w) * L, c.y - 30 + Math.sin(an - w) * L * 0.6); g.lineTo(c.x + Math.cos(an + w) * L, c.y - 30 + Math.sin(an + w) * L * 0.6); g.closePath(); g.fill(); } }, 0.9);
        for (const f of foes) { for (let i = 0; i < n(14); i++) FX.cpart({ sh: 'flame', x: f.x + rr(-8, 8), y: f.y, z: rr(0, 20), vx: rr(-8, 8), vy: 0, vz: rr(80, 200), g: -20, size: ri(2, 3), add: true, life: rr(0.4, 0.8), floor: false, drag: 0.93 }); Poderes.push('decal', { k: 'scorch', x: f.x, y: f.y, r: 16, t: 0, life: 3 }); } }
      if (p === 'marea') { arc((g, q) => { const r = 20 + 300 * ease.out(q), al = 1 - q; for (const [dr, cc, w] of [[0, [40, 120, 200], 4], [-2, [120, 210, 255], 2], [-4, [255, 255, 255], 1]]) { g.strokeStyle = Col.str(cc, al); g.lineWidth = w; g.beginPath(); g.ellipse(c.x, c.y, Math.max(1, r + dr), Math.max(1, (r + dr) * 0.42), 0, 0, TAU); g.stroke(); } }, 0.8);
        for (const f of foes) { Poderes.patronSpray('marea', f.x, f.y, 10, n(10)); Poderes.push('decal', { k: 'wet', x: f.x, y: f.y, r: 22, t: 0, life: 3 }); } }
      if (p === 'tormenta') { for (const f of foes) { FX.cadd({ k: 'sky', x: f.x, y: f.y - 20, dx: rr(-30, 30), h: 260, life: 0.35, seed: ri(1, 9999), col: [150, 210, 255] }); FX.cadd({ k: 'star', x: Math.round(f.x), y: Math.round(f.y - 20), s: 14, c: '#bfe8ff', life: 0.2 }); Poderes.push('decal', { k: 'scorch', x: f.x, y: f.y, r: 12, t: 0, life: 2.5 }); FX.clight(f.x, f.y - 40, 160, [150, 200, 255], 1, 0.3); }
        for (let i = 0; i < 3; i++) FX.cadd({ k: 'sky', x: c.x + rr(-120, 120), y: c.y + rr(-40, 40), dx: rr(-30, 30), h: 260, life: 0.3, seed: ri(1, 9999), col: [170, 220, 255] }); }
      if (p === 'raiz') { for (const f of foes) for (let i = 0; i < 7; i++) { const an = i / 7 * TAU + rr(-0.3, 0.3); Poderes.push('over', { k: 'thorn', x: f.x + Math.cos(an) * 14, y: f.y + Math.sin(an) * 7, t: -rr(0, 0.12), life: 1.4, h: rr(24, 40), c: 'root', lean: Math.cos(an) * 5 }); }
        for (let i = 0; i < 14; i++) { const an = i / 14 * TAU; Poderes.push('over', { k: 'thorn', x: c.x + Math.cos(an) * 60, y: c.y + Math.sin(an) * 25, t: -0.05, life: 1.1, h: rr(12, 22), c: 'root', lean: Math.cos(an) * 5 }); } }
      if (p === 'escarcha') { for (const f of foes) { for (let i = 0; i < 7; i++) { const an = i / 7 * TAU + rr(-0.3, 0.3); Poderes.push('over', { k: 'thorn', x: f.x + Math.cos(an) * 13, y: f.y + Math.sin(an) * 6, t: -rr(0, 0.12), life: 1.6, h: rr(22, 38), c: 'ice', lean: Math.cos(an) * 5 }); } Poderes.push('decal', { k: 'frost', x: f.x, y: f.y, r: 26, t: 0, life: 3 }); }
        Poderes.push('decal', { k: 'frost', x: c.x, y: c.y, r: 120, t: 0, life: 3 }); }
      if (p === 'eco') { for (let i = 0; i < 5; i++) FX.cadd({ k: 'ring', x: c.x, y: c.y - 10, r0: 8, r1: 120 + i * 60, w: 4 - i * 0.5, col: i % 2 ? 'rgba(255,200,240,A)' : 'rgba(242,138,216,A)', life: 0.5 + i * 0.14 });
        for (const f of foes) FX.cadd({ k: 'star', x: Math.round(f.x), y: Math.round(f.y - 24), s: 12, c: '#f28ad8', life: 0.3 }); }
      if (p === 'sombra') { for (const f of foes) { FX.cadd({ k: 'trail', x0: c.x, y0: c.y - 90, x1: f.x, y1: f.y - 24, c: '#a274e8', life: 0.5 }); Poderes.patronSpray('sombra', f.x, f.y, 20, n(8)); } }
      if (p === 'lazo') for (const f of foes) { Poderes.push('decal', { k: 'beam', x: f.x, y: f.y, r: 14, t: 0, life: 0.9, c: '#ffe9a8' }); FX.cadd({ k: 'star', x: Math.round(f.x), y: Math.round(f.y - 24), s: 12, c: '#ffe9a8', life: 0.25 }); }
    }
    for (const f of foes) FX.cburst(f.x, f.y, 20, n(10), ['#fff2c0', '#ffd27a', col(pA), col(pB || pA)], 160, { add: true, g: 60, floor: false });
  }
  function cosmetic(real) {
    const G = GG(), A = G.asc; if (!A) { hitDone = false; return; } if (!ready) return; const c = Game.mid();
    if (A.hit && !hitDone) { hitDone = true; strike(); }
    if (A.t > 0.25 && A.t < HIT && Math.random() < 30 * real * FX.budget) { const an = rnd() * TAU, d = rr(140, 220), x = c.x + Math.cos(an) * d, y = c.y + Math.sin(an) * d * 0.5, s = 340, [pA, pB] = pats();
      FX.cpart({ sh: 'spark', x, y, z: rr(20, 80), vx: (c.x - x) / d * s, vy: (c.y - y) / d * s, vz: (50 - 40) / d * s, g: 0, col: pick([col(pA), col(pB || pA), '#ffffff']), add: true, life: d / s, drag: 1, floor: false }); }
    if (A.t > HIT && A.t < END && Math.random() < 20 * real * FX.budget) FX.cpart({ sh: 'star', x: c.x + rr(-200, 200), y: c.y + rr(-80, 80), z: rr(60, 140), vx: rr(-6, 6), vy: 0, vz: -rr(10, 30), g: 0, col: pick(['#fff2c0', '#ffe9a8', '#ffffff']), add: true, life: rr(0.8, 1.4), floor: false, ph: rnd() * 9 });
  }
  function lights(L) {
    const G = GG(), A = G.asc; if (!A) return; const c = Game.mid(), { a, out } = phase(A), [pA] = pats();
    L(c.x, c.y - 30, 440, rgb(pA), 0.6 * a * out); for (const h of G.heroes) L(h.x, h.y - 40, 160, h.P.ring, 0.6 * a * out);
    if (A.hit) L(c.x, c.y, 760, [255, 255, 255], Math.max(0, 1 - (A.t - HIT) / 0.6));
  }
  function glow(glowAt) {
    const G = GG(), A = G.asc; if (!A || !ready) return; const { a, out } = phase(A), c = Game.mid(), k = a * out;
    const r = 86 * ease.out(a), n = 10; for (let i = 0; i < n; i++) { const an = i / n * TAU + A.t * 1.1; glowAt('#ffd890', c.x + Math.cos(an) * r, c.y - 26 + Math.sin(an) * r * 0.42, 12, 0.5 * k); }
    if (A.t > 0.3 && A.t < HIT + 0.1) glowAt('#fff6e0', c.x, c.y - 54, 30 + Math.sin(G.time * 30) * 3, 0.8);
  }
  /* ---------- pantalla: franjas de cine, título, destello ---------- */
  function screen(ctx, V) {
    const G = GG(), A = G.asc; if (!A) return; const W = V.Wd, H = V.Hd, { out } = phase(A), a = Math.min(1, A.t / 0.3), bh = H * 0.1 * a * out, [pA, pB] = pats();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over';
    const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, Col.str(rgb(pA).map(v => v * 0.25), 0.55 * a * out)); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh);
    if (bh > 2) { ctx.fillStyle = Col.str(rgb(pA), 0.7 * a * out); ctx.fillRect(0, bh - Math.max(1, V.dpr), W, Math.max(1, V.dpr)); ctx.fillStyle = Col.str(rgb(pB || pA), 0.7 * a * out); ctx.fillRect(0, H - bh, W, Math.max(1, V.dpr)); }
    if (A.t > HIT) { const f = Math.max(0, 1 - (A.t - HIT) / 0.24); ctx.fillStyle = `rgba(255,250,235,${f * f})`; ctx.fillRect(0, 0, W, H); }
    if (A.t > 0.35) { const t2 = Math.min(1, (A.t - 0.35) / 0.3), sc = 1.25 - 0.25 * ease.out(t2), fs = Math.min(H * 0.11, W * 0.055);
      ctx.save(); ctx.translate(W / 2, H * 0.34); ctx.scale(sc, sc); ctx.globalAlpha = t2 * out; ctx.textAlign = 'center';
      ctx.font = `800 ${fs}px Cinzel, serif`; const gr = ctx.createLinearGradient(0, -fs, 0, 0); gr.addColorStop(0, '#fff6d6'); gr.addColorStop(0.55, '#ffd27a'); gr.addColorStop(1, '#c47e24');
      ctx.lineWidth = fs * 0.12; ctx.strokeStyle = 'rgba(30,14,6,0.85)'; ctx.strokeText('ASCENSIÓN DOBLE', 0, 0); ctx.fillStyle = gr; ctx.fillText('ASCENSIÓN DOBLE', 0, 0);
      const sub = pA && pB && pA !== pB ? NAME[pA] + ' + ' + NAME[pB] : pA || pB ? 'Doble ' + NAME[pA || pB] : 'El Lazo';
      ctx.font = `800 ${fs * 0.4}px Nunito, sans-serif`; ctx.lineWidth = fs * 0.08; const w0 = ctx.measureText(sub).width;
      ctx.strokeText(sub, 0, fs * 0.66); const g2 = ctx.createLinearGradient(-w0 / 2, 0, w0 / 2, 0); g2.addColorStop(0, col(pA)); g2.addColorStop(1, col(pB || pA)); ctx.fillStyle = g2; ctx.fillText(sub, 0, fs * 0.66);
      ctx.restore(); }
    if (A.t > 0.3 && A.t < HIT && !G.demo && bh > 10) { ctx.save(); ctx.globalAlpha = 0.65 * Math.min(1, (A.t - 0.3) / 0.2); ctx.textAlign = 'center'; ctx.font = `800 ${Math.max(10, bh * 0.32)}px Nunito, sans-serif`; ctx.fillStyle = '#e8dcc0'; ctx.fillText('Toca un botón para saltar', W / 2, H - bh * 0.38); ctx.restore(); }
  }
  return { init, ground, add, over, depthItems, lights, glow, screen, cosmetic, pats, HIT, END };
})();
