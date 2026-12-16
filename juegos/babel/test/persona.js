// LA PERSONA — alguien de verdad con un teclado, simulado. Ignacio lo pidió: «la máquina es muy pro; mide según el nivel de un humano».
// La máquina compañera reacciona al instante, se alinea perfecto y esquiva por sorteo. La persona no: cada aviso lo ve con demora (tiempo de
// reacción que varía, más largo si pasan varias cosas a la vez), algunos no los ve, aprieta los MISMOS botones (Game.press, Game.Input), se
// mueve en ocho direcciones, decide unas diez veces por segundo, apunta con error, se entusiasma pegando y tarda en ir a levantar al otro.
// Tres manos: «nuevo» (casi no juega), «normal» (juega a veces: un amigo de Ignacio) y «habil» (le dedica tiempo y conoce los avisos).
// Tiempos: reaccionar a un aviso visual y escoger qué hacer toma entre 0,35 y 0,5 s en plena pelea; con mucha práctica, cerca de 0,3 s.
const MANOS = {
  nuevo:  { sabe: 0.45, rt: 0.58, sd: 0.14, noVe: 0.68, antic: 0.04, rueda: 0.70, sdT: 0.14, terco: 0.34, torpe: 0.75, traba: 0.42, puntos: 17, ritmo: 0.55, descansa: 0.12, duda: [1.2, 2.8, 0.7, 1.7], esp: 2.8, pareja: 0.12, levanta: 1.6, elige: 0, nivel: 1, lee: 2.4, confunde: 0.12, atiende: 1, maquina: 0.15 },
  normal: { sabe: 0.68, rt: 0.48, sd: 0.11, noVe: 0.50, antic: 0.14, rueda: 0.84, sdT: 0.10, terco: 0.20, torpe: 0.55, traba: 0.30, puntos: 13, ritmo: 0.43, descansa: 0.28, duda: [1.7, 3.8, 0.5, 1.2], esp: 1.7, pareja: 0.35, levanta: 1.1, elige: 1, nivel: 3, lee: 1.7, confunde: 0.06, atiende: 1, maquina: 0.3 },
  habil:  { sabe: 0.9, rt: 0.38, sd: 0.08, noVe: 0.29, antic: 0.28, rueda: 0.95, sdT: 0.06, terco: 0.09, torpe: 0.34, traba: 0.20, puntos: 8,  ritmo: 0.30, descansa: 0.42, duda: [3, 7, 0.3, 0.8], esp: 0.9, pareja: 0.65, levanta: 0.7, elige: 2, nivel: 8, lee: 1.0, confunde: 0.02, atiende: 2, maquina: 0.48 },
};
/* esto corre dentro del juego (page.evaluate) */
function instala() {
  if (window.Persona) return; const { Game, Bravas } = __babel, G = Game.G, PI = Math.PI, hyp = Math.hypot;
  const R = Math.random, gauss = () => { let s = 0; for (let i = 0; i < 6; i++) s += R(); return (s - 3) / 0.7071; }, rr = (a, b) => a + R() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (a, b) => hyp(a.x - b.x, a.y - b.y), norm = (x, y) => { const l = hyp(x, y); return l ? [x / l, y / l] : [1, 0]; };
  let P = [null, null], uid = 0; const daños = []; let piso = {};
  const FR = { lunger: 80, brute: 46 };
  const crea = (i, M) => (P[i] = { M, seen: new Map(), mv: [0, 0], sigue: 0, tAt: 0, foco: null, fT: 0, ox: 0, oy: 0, golpes: 0, huye: 0, esp: 0, par: rr(4, 9), asc: 0, ver: 0, trab: 0, giro: 0, gS: 1, carga: 0, plato: null, duda: 2, dudaT: 0, mano: 0 });
  const visto = o => { if (!o._pk) { o._pk = ++uid; o._pt = G.time; } return o; };
  /* ---- lo que amenaza a este héroe ahora mismo: cuánto falta (eta), hacia dónde salir (dir) y de qué tipo es */
  function amenazas(h, o) {
    const L = [], B = G.boss, rit = B ? Math.max(0.5, Bravas.ritmo(B)) : 1, put = (src, n, eta, dir, tipo, sale) => { visto(src); L.push({ k: src._pk, t0: src._pt, n, eta, dir, tipo, sale }); };
    for (const e of G.foes) { if (e.state === 'die' || e.state === 'enter') { e._pk = 0; continue; } if (e.boss) continue;
      if (e.state !== 'wind' && e.state !== 'atk') { e._pk = 0; continue; } const F = Game.FOE[e.kind]; if (!F) continue; if (e.state === 'wind') visto(e); else if (!e._pk || e.struck) continue;
      const b = F.type === 'brute', dx = (h.x - e.x) * e.face, dy = h.y - e.y; if (dx < -14 || dx > (b ? 48 : 82) || Math.abs(dy) > (b ? 19 : 26)) continue;
      const wT = e.seg ? (Bravas.otra || (f => Math.max(0.26, f.wind * 0.6)))(F) : Bravas.aviso(F), eta = e.state === 'wind' ? wT - e.t + (b ? 0.1 : 0.04 + Math.max(0, dx - 40) / 230) : 0.02, s = Math.sign(dy) || (R() < 0.5 ? 1 : -1);
      put(e, 'golpe ' + e.kind + (e.br ? '!' + e.br : ''), eta, b ? norm(e.face, s * 0.55) : norm(e.face * 0.55, s), 'golpe', b ? 48 - dx : 26 - Math.abs(dy)); }
    const zona = (z, x, y, r, fy, eta, n) => { const dx = h.x - x, dy = (h.y - y) * fy, d = hyp(dx, dy); visto(z); if (d < r + 5) put(z, n, eta, d < 3 ? norm(R() - 0.5, R() - 0.5) : norm(dx, dy / fy), 'zona', r - d); };
    const linea = (z, x0, y0, x1, y1, w, eta, n) => { const ax = x1 - x0, ay = y1 - y0, L2 = ax * ax + ay * ay || 1, u = clamp(((h.x - x0) * ax + (h.y - y0) * ay) / L2, 0, 1), px = x0 + ax * u, py = y0 + ay * u, d = hyp(h.x - px, (h.y - py) * 1.3); visto(z); if (d < w + 4) { const l = Math.sqrt(L2), s = ((h.x - px) * -ay + (h.y - py) * ax) >= 0 ? 1 : -1; put(z, n, eta + u * 0.15, [-ay / l * s, ax / l * s], 'zona', w - d); } };
    const cono = (z, x, y, a, ha, largo, eta, n) => { const dx = h.x - x, dy = h.y - y, d = hyp(dx, dy); visto(z); if (d > largo + 8) return; let da = Math.atan2(dy, dx) - a; while (da > PI) da -= 2 * PI; while (da < -PI) da += 2 * PI; if (Math.abs(da) < ha + 0.08) { const pa = a + (da >= 0 ? 1 : -1) * PI / 2; put(z, n, eta, [Math.cos(pa), Math.sin(pa)], 'zona', (ha - Math.abs(da)) * d); } };
    for (const z of G.hazards || []) { if (z.dead) continue; const q = (z.T || 0) - (z.t || 0);
      switch (z.k) {
        case 'estalla': if (!z.boom) zona(z, z.x, z.y, z.r, 1.6, q, 'estallido'); break;
        case 'seal': if (!z.boom) zona(z, z.x, z.y, z.r + 4, 2, q, 'sello'); break;
        case 'root': if (!z.boom) zona(z, z.x, z.y, z.r + 4, 1.8, q, 'raíz'); break;
        case 'lice': case 'splume': case 'aspk': if (!z.boom && z.t > -0.1) zona(z, z.x, z.y, z.r + 4, 1.6, q, z.k); break;
        case 'apatch': case 'venom': zona(z, z.x, z.y, z.r, 1.7, 0, z.k); break;
        case 'spit': zona(z, z.vx, z.vy, 26, 2, q, 'veneno'); break;
        case 'aball': if (z.t > 0) zona(z, z.vx, z.vy, 22, 1.6, q, 'bola'); break;
        case 'aim': zona(z, z.x, z.y, 48, 1.6, (B && B.state === 'leap' ? 0.55 - B.t : (0.7 - (B ? B.t : 0)) + 0.55) / rit, 'salto esfinge'); break;
        case 'cone': cono(z, z.x - z.vx * 20, z.y, z.vx > 0 ? 0 : PI, 0.46, 200, z.boom ? 0 : q / rit, 'aliento esfinge'); break;
        case 'abr': cono(z, z.x, z.y, z.vx / 1000, 0.34, z.vy, z.t > z.T ? 0 : q, 'aliento amaru'); break;
        case 'naim': zona(z, z.vx, z.vy, 26, 1.6, (q + 0.2) / rit, 'mordida naga'); break;
        case 'alunge': zona(z, z.vx, z.vy, 28, 1.6, q + 0.18, 'mordida amaru'); break;
        case 'qslam': zona(z, z.x, z.y, z.r + 4, 1.6, q, 'mazazo'); break;
        case 'qwall': if (z.max === 2) { const s = z.vy, inX = z.vx ? Math.abs(h.y - z.y) < z.r + 4 && (h.x - z.x) * s > -6 && (h.x - z.x) * s < 50 : Math.abs(h.x - z.x) < z.r + 4 && (h.y - z.y) * s > -6 && (h.y - z.y) * s < 44; visto(z); if (inX) put(z, 'muro', q, z.vx ? [s, 0] : [0, s], 'zona', z.vx ? 48 - Math.abs(h.x - z.x) : 42 - Math.abs(h.y - z.y)); } break;
        case 'sline': linea(z, z.x, z.y, z.vx, z.vy, 34, (q + 0.3) / rit, 'picada'); break;
        case 'lline': if (z.max === 2) linea(z, z.x, z.y, z.vx, z.vy, 32, (q + 0.15) / rit, 'carga lobo'); break;
        case 'qecho': if (z.boom) break; if (z.max === 1) linea(z, z.x, z.y, z.vx, z.vy, 24, q + 0.2, 'eco 1'); else if (z.max === 4) cono(z, z.x, z.y, z.vx / 1000, 0.26, z.vy, Math.max(0, q), 'eco 4'); else if (z.max === 5) zona(z, z.vx, z.vy, 31, 1.6, q + 0.42, 'eco 5'); else if (z.t > -0.1) zona(z, z.x, z.y, z.r + 4, 1.6, q, 'eco ' + z.max); break;
        case 'ring': { const dx = h.x - z.x, dy = h.y - z.y, d = hyp(dx, dy * 2.2); visto(z); if (!z.hit.has(h) && d > z.r - 6 && d < z.max + 14) put(z, 'onda', (d - z.r) / z.sp, norm(-dx, -dy), 'cruza', z.max - d); break; }
        case 'tail': { const dx = (h.x - z.x) * z.vx; visto(z); if (!z.hit.has(h) && dx > -6) put(z, 'coletazo', (z.t < 0 ? -z.t : 0) + dx / 340, [-z.vx, 0], 'cruza', 999); break; }
        case 'beam': { const dx = (h.x - z.x) * z.vx; visto(z); if (dx > -6 && Math.abs(h.y - z.y) < 74) put(z, 'rayo', (z.t < 0 ? -z.t : 0) + dx / 260, [-z.vx, 0], 'cruza', 999); break; }
        case 'feather': { const dx = h.x - z.x, dy = h.y - 30 - z.y, v = hyp(z.vx, z.vy) || 1, al = (dx * z.vx + dy * z.vy) / v, pe = (dx * -z.vy + dy * z.vx) / v; visto(z); if (al > -4 && al < 130 && Math.abs(pe) < 15) { const s = pe >= 0 ? 1 : -1; put(z, 'pluma', al / v, [-z.vy / v * s, z.vx / v * s], 'zona', 14 - Math.abs(pe)); } break; }
      } }
    // ataques que salen del cuerpo del jefe
    if (B && B.state !== 'die') { const w = (st, T, f) => { if (B.state === st) { if (B._ps !== st) { B._ps = st; B._aviso = { }; } f(B._aviso, (T - B.t) / rit); } };
      if (!['cwind', 'charge', 'stalk', 'leap', 'bite', 'dive', 'diveW'].includes(B.state)) B._ps = null;
      if (B.dir && (B.state === 'cwind' || B.state === 'charge') && B.kind !== 'fenrir') { if (B._ps !== 'c') { B._ps = 'c'; B._aviso = {}; } const l = 420; linea(B._aviso, B.x, B.y, B.x + B.dir[0] * l, B.y + B.dir[1] * l, 36, B.state === 'cwind' ? ((B.phase === 2 ? 0.7 : 0.95) - B.t) / rit + dist(h, B) / 400 : Math.max(0, dist(h, B) - 30) / 360, 'embestida'); }
      if (B.kind === 'fenrir') { if (['stalk', 'leap', 'bite'].includes(B.state)) { if (B._ps !== 'l') { B._ps = 'l'; B._aviso = {}; } visto(B._aviso); if (B.state === 'leap') zona(B._aviso, B.tx, B.ty, 36, 1.6, (0.45 - B.t) / rit, 'salto lobo'); else if (B.state === 'bite') { const eta = B.t < 0.25 ? 0.25 - B.t : B.t < 0.6 ? 0.6 - B.t : 9; if (eta < 9) zona(B._aviso, B.x + B.face * 46, B.y, 35, 1.6, eta / rit, 'mordisco lobo'); } }
        if (B.state === 'charge') { if (!B._cg) B._cg = {}; linea(B._cg, B.x, B.y, B.x + B.cdx * 300, B.y + B.cdy * 240, 30, Math.max(0, dist(h, B) - 30) / 430, 'carga lobo'); } else B._cg = null; }
      if (B.kind === 'simurgh' && B.state === 'dive') { if (!B._cg) B._cg = {}; linea(B._cg, B.x, B.y, B.ex, B.ey, 34, Math.max(0, dist(h, B) - 30) / 500, 'picada'); } else if (B.kind === 'simurgh') B._cg = null; }
    return L;
  }
  const libre = (h, d, lejos) => { const b = G.room.bounds, x = h.x + d[0] * lejos, y = h.y + d[1] * lejos * 0.75; return x > b[0] + 4 && x < b[1] - 4 && y > b[2] + 4 && y < b[3] - 4; };
  const ocho = (x, y) => { const l = hyp(x, y); if (l < 0.25) return [0, 0]; const a = Math.round(Math.atan2(y, x) / (PI / 4)) * PI / 4; return [Math.round(Math.cos(a)), Math.round(Math.sin(a))]; };
  function rueda(i, h, d, ruido) { let a = Math.atan2(d[1], d[0]) + gauss() * ruido, v = [Math.cos(a), Math.sin(a)]; if (!libre(h, v, 44)) { const alt = [[-v[1], v[0]], [v[1], -v[0]]].filter(q => libre(h, q, 44)); if (alt.length) v = alt[Math.floor(R() * alt.length)]; }
    v = ocho(v[0], v[1]); const I = Game.Input.p[i]; I.mx = v[0]; I.my = v[1]; Game.press('esquive', i); P[i].mv = v; P[i].sigue = rr(0.14, 0.28); P[i].mano = P[i].M.traba; }
  /* ---- un cuadro de la persona i */
  function paso(i, dt) {
    const p = P[i], h = G.heroes[i], o = G.heroes[1 - i], M = p.M, I = Game.Input.p[i]; if (h.down || h.fall || G.asc) { I.mx = I.my = 0; p.seen.clear(); return; }
    const T = G.time; let L = amenazas(h, o); const busy = Game.busy(h), ataca = /^a\d|shoot|charge|brew|whirl/.test(h.anim);
    // ver: cada amenaza se nota después de un rato (o no se nota); con muchas a la vez, se atiende a pocas
    let cuenta = 0; L.sort((a, b) => a.eta - b.eta);
    for (const a of L) { let s = p.seen.get(a.k); if (!s) { const n = L.length - 1, miss = M.noVe * (ataca ? 1.35 : 1) * (a.tipo === 'golpe' ? 1 : 0.75), rt = Math.max(0.2, M.rt + gauss() * M.sd) * (R() < M.antic ? 0.6 : 1) + 0.05 * n; s = { rt, no: R() < miss, terco: R() < M.terco, lead: 0.13 + gauss() * M.sdT, rueda: R() < M.rueda }; p.seen.set(a.k, s); } a.s = s; a.ve = !s.no && T > a.t0 + s.rt; if (s.no && a.tipo !== 'golpe' && T > a.t0 + s.rt * 2.2) a.ve = true; if (a.ve && cuenta++ >= M.atiende && a.eta > 0.1) a.ve = false; }
    if (p.seen.size > 60) { const viejas = [...p.seen.keys()].slice(0, 30); viejas.forEach(k => p.seen.delete(k)); }
    L = L.filter(a => a.ve); p.sigue -= dt; p.tAt -= dt; p.huye -= dt; p.fT -= dt; p.esp -= dt; p.par -= dt; p.mano -= dt; p.trab = p.trab || 0; if (p.dudaT > 0) p.dudaT -= dt; else if ((p.duda -= dt) <= 0) { const D = M.duda; p.dudaT = rr(D[2], D[3]) * (G.foes.length > 5 ? 1.25 : 1); p.duda = rr(D[0], D[1]); }
    // atrapado (arena, hielo, raíz): rodar para salir
    if ((h.frozen > 0.15 || h.rooted > 0.1 || h.sink > 0.6)) { p.ver += dt; if (p.ver > M.rt + 0.1 && h.dashCd <= 0) { p.ver = 0; rueda(i, h, [R() - 0.5, R() - 0.5], 1); } return; } p.ver = 0;
    // esquivar
    let mueve = null;
    for (const a of L) { if (a.s.terco && ataca && a.tipo === 'golpe') continue;
      if (a.tipo === 'cruza') { if (a.eta <= Math.max(0.02, a.s.lead) && a.eta > -0.05 && h.dashCd <= 0 && p.mano <= 0 && a.s.rueda) { rueda(i, h, a.dir, M.torpe * 0.6); return; } continue; }
      const sale = Math.max(0, a.sale) / (busy && h.anim !== 'run' ? 30 : 95); // lo que tarda caminando
      if (a.s.rueda && h.dashCd <= 0 && p.mano <= 0 && a.eta < 0.55 && (a.eta < 0.2 || sale > a.eta - 0.08) && (a.sale > 4 || a.tipo === 'golpe')) { rueda(i, h, a.dir, M.torpe); return; }
      if (!mueve) mueve = a.dir; }
    if (p.sigue > 0) { I.mx = p.mv[0]; I.my = p.mv[1]; } else {
      p.sigue = rr(0.07, 0.14); let v = mueve && [mueve[0], mueve[1]]; if (!v) v = p.dudaT > 0 && !o.down ? (p.dq = p.dq == null || p.dudaT > 0.9 ? R() < 0.5 : p.dq) ? [0, 0] : p.mv : adonde(i, h, o, p, M, dt) || [0, 0];
      // no chocar contra lo mismo
      const q = hyp(v[0], v[1]), mv = hyp(h.x - (p.lx == null ? h.x : p.lx), h.y - (p.ly == null ? h.y : p.ly)); p.lx = h.x; p.ly = h.y; if (q > 0.4 && !busy && mv < 3) p.trab += 0.1; else p.trab = Math.max(0, p.trab - 0.1); if (p.trab > 0.35) { p.trab = 0; p.giro = 0.6; p.gS = R() < 0.5 ? 1 : -1; } if (p.giro > 0) { p.giro -= 0.1; const c = Math.cos(1.35 * p.gS), s = Math.sin(1.35 * p.gS); v = [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; }
      p.mv = ocho(v[0], v[1]); I.mx = p.mv[0]; I.my = p.mv[1]; }
    botones(i, h, o, p, M, dt, !!mueve);
  }
  const cerca = (h, n) => { let b = null, bd = 1e9; for (const e of Game.live()) { const d = hyp(e.x - h.x, (e.y - h.y) * 1.3) * (n && e.state === 'stun' ? 0.6 : 1); if (d < bd) { bd = d; b = e; } } return b; };
  const alcance = h => { const w = Game.wpn(h); if (w === 'chakram') return [86, 150, 0]; if (h.kind === 'guard') return [w === 'alabarda' ? 44 : 38, 60, 1]; if (h.kind === 'dancer') return [w === 'urumi' ? 58 : 28, w === 'urumi' ? 76 : 44, 1]; if (w === 'incensario') return [30, 48, 1]; return h.kind === 'arch' ? [120, 250, 0] : [w === 'cerbatana' ? 125 : 100, w === 'cerbatana' ? 230 : 165, 0]; };
  function adonde(i, h, o, p, M, dt) {
    // levantar al otro
    if (o.down) { p.lev = (p.lev || 0) + 0.1; if (p.lev > M.levanta) { const d = dist(h, o); return d > 16 ? norm(o.x - h.x, o.y - h.y) : [0, 0]; } } else p.lev = 0;
    // el acertijo: leer el símbolo, escoger losa, corregir si el otro va a la misma
    const pl = (G.hazards || []).filter(z => z.k === 'plate'); if (pl.length && G.boss && G.boss.ask) { if (p.plato !== pl[0]) { p.plato = pl[0]; p.lee = G.time + M.lee * rr(0.7, 1.4); p.losa = null; p.mal = R() < M.confunde; p.cambia = 0; }
      if (G.time > p.lee) { const ok = G.boss.ask.map(g => pl.find(z => z.max === g)).filter(Boolean); if (!p.losa) p.losa = p.mal ? pl[Math.floor(R() * pl.length)] : R() < 0.75 || ok.length < 2 ? ok.sort((a, b) => dist(a, h) - dist(b, h))[0] : ok[Math.floor(R() * ok.length)];
        if (ok.length > 1 && !o.down && p.losa && dist(o, p.losa) < dist(h, p.losa) - 6 && G.time > p.cambia) { if (p.cambia) { p.losa = ok.find(z => z !== p.losa) || p.losa; p.cambia = G.time + 1.6; } else p.cambia = G.time + rr(0.4, 1); }
        if (p.mal && G.time > p.lee + 2) { p.mal = false; p.losa = null; return [0, 0]; } const d = dist(h, p.losa); return d > 9 ? norm(p.losa.x - h.x, p.losa.y - h.y) : [0, 0]; } return p.mv; }
    // lo que se sabe de cada jefe (a dónde ponerse): la misma idea que usa la máquina, pero solo con los peligros que la persona ya vio
    if (G.boss && !(G.time < p.sabeT)) { p.sabeT = G.time + rr(2, 4.5); p.sabe = R() < M.sabe; }
    if (G.boss && Game.aiNav && (p.sabe || h.rope || h.mirror != null || G.boss.state === 'gone')) { const H = G.hazards, fijos = ['brg', 'smir', 'lcave', 'lpaw', 'aevac', 'telar', 'plate', 'ask'], ven = H.filter(z => fijos.includes(z.k) || (z.k === 'qwall' && z.max < 2) || (p.seen.has(z._pk) && G.time > z._pt + p.seen.get(z._pk).rt)), dc = h.dashCd; h.dashCd = Math.max(dc, 0.001); G.hazards = ven; let w = null; try { w = Game.aiNav(h, o, 0.1); } finally { for (const z of G.hazards) if (!H.includes(z)) H.push(z); G.hazards = H; h.dashCd = dc; } if (w) return w; }
    // sin vida: cerca del caldero, o lejos del montón
    const cal = h.hp < 0.5 && G.cauldrons.find(c => dist(c, h) < 220 && c.t < c.life - 1); if (cal && dist(cal, h) > 30) return norm(cal.x - h.x, cal.y - h.y);
    // a quién
    if (!p.foco || p.foco.state === 'die' || p.foco.inert || !G.foes.includes(p.foco) || p.fT <= 0) { p.foco = cerca(h, true); p.fT = rr(0.5, 1.2); p.ox = gauss() * M.puntos; p.oy = gauss() * M.puntos * 0.8; }
    const e = p.foco; if (!e) { const w = Game.aiIdle && Game.aiIdle(h, o); if (w) return w; const b = G.room.bounds, tx = G.room.RW / 2 + (i ? 40 : -40), ty = b[3] - 80; return hyp(tx - h.x, ty - h.y) > 24 ? norm(tx - h.x, ty - h.y) : [0, 0]; }
    const [bien, , pega] = alcance(h), n = cerca(h), dn = dist(n, h);
    if (p.huye > 0) { const a = Math.atan2(h.y - n.y, h.x - n.x); let v = [Math.cos(a), Math.sin(a)]; if (!libre(h, v, 40)) v = [-v[1], v[0]]; return dn < 110 ? v : [0, 0]; }
    if (pega) { const tx = e.x + p.ox - Math.sign(e.x - h.x || 1) * (bien - 2), ty = e.y + p.oy, d = hyp(tx - h.x, (ty - h.y) * 1.3); return d > 9 ? norm(tx - h.x, ty - h.y) : [0, 0]; }
    const d = dist(e, h); if (dn < bien * 0.62) { let v = norm(h.x - n.x, h.y - n.y); if (!libre(h, v, 46)) { const s = [[-v[1], v[0]], [v[1], -v[0]]].filter(q => libre(h, q, 46)); if (s.length) v = s[0]; } return v; }
    return d > bien * 1.5 ? norm(e.x - h.x, e.y - h.y) : Math.abs(p.oy) > 6 ? [0, Math.sign(p.oy)] : [0, 0];
  }
  function botones(i, h, o, p, M, dt, esquiva) {
    if (h.rope || h.mirror != null) return; const L = Game.live(), e = cerca(h), busy = Game.busy(h);
    if (p.carga > 0) { p.carga -= dt; if (p.carga <= 0) { G.hold[i] = false; Game.release('ataque', i); } return; } G.hold[i] = false;
    if (G.lazo >= 100) { if (!p.asc) p.asc = rr(0.8, 3.5) * (M.esp / 1.4); p.asc -= dt; if (p.asc <= 0.05) { p.asc = rr(1, 2.4); Game.press('pareja', i); } if (G.ascReq && G.ascReq.by !== i && p.asc > 1) p.asc = rr(0.4, 1.6); } else p.asc = 0;
    if (!e || esquiva) return; const d = dist(e, h), [, max, pega] = alcance(h), junto = L.filter(q => dist(q, h) < 62).length;
    if (h.sp <= 0 && !busy) { const ya = h.kind === 'guard' ? G.foes.some(f => f.state === 'wind' && dist(f, h) < 62) || junto > 2 : h.kind === 'arch' ? L.length > 1 || (G.boss && d < 230) : h.kind === 'alch' ? h.hp < 0.65 || o.hp < 0.55 : junto > 1 || (G.boss && d < 46); if (ya) { p.espT = (p.espT || 0) + dt; if (p.espT > M.esp * 0.6) { p.espT = 0; Game.press('especial', i); return; } } }
    if (p.par <= 0 && G.lazo < 100) { p.par = rr(5, 10) / Math.max(0.2, M.pareja); if (!o.down && (h.kind === 'arch' || dist(h, o) < 85) && h.anim !== 'block') { Game.press('pareja', i); return; } }
    if (p.huye > 0 && pega) return; if (p.tAt > 0 || p.dudaT > 0 || p.mano > 0) return;
    const alto = pega ? Math.abs(e.y - h.y) < 17 + R() * 7 : true; if (d > max || !alto) return;
    if (h.kind === 'arch' && Game.wpn(h) !== 'ballesta' && R() < 0.14 && !busy) { Game.press('ataque', i); G.hold[i] = true; p.carga = rr(0.75, 1.05); p.tAt = 0.3; return; }
    Game.press('ataque', i); p.golpes++; p.tAt = (h.kind === 'arch' ? 0.5 : h.kind === 'alch' ? 0.6 : 0.2) * rr(0.8, 1.25) * (M.ritmo / 0.28);
    if (pega && p.golpes % 3 === 0 && R() < M.descansa * (h.hp < 0.4 ? 1.6 : 1)) p.huye = rr(0.35, 0.8); }
  // quién pegó, cuánto, y si la persona alcanzó a verlo
  const antes = Game.preHurt; Game.preHurt = (h, amt, from) => { const r = antes ? antes(h, amt, from) : false; if (!r && P[h.id] && G.ctrl[h.id] === 'human') { const k = from.kind ? (from.boss ? 'jefe ' + from.kind + ':' + from.state : 'golpe ' + from.kind + (from.br ? '!' + from.br : '')) : from.k || (from.br === 'volatil' ? 'estallido' : G.boss ? 'jefe ' + G.boss.kind : 'lugar'), s = from._pk && P[h.id].seen.get(from._pk); daños.push({ n: G.floor.n, k, a: Math.min(amt, h.hp), no: s ? +s.no : 0, tarde: s && !s.no && from._pt ? +(G.time < from._pt + s.rt) : 0 }); if (R() < 0.5) P[h.id].huye = rr(0.3, 0.9); } return r; };
  // medir a la persona misma: de los golpes que le tiran, cuántos le llegan; y cuánto de la pelea pasa pegando
  const cta = {}; const C = () => (cta[G.floor.n] = cta[G.floor.n] || { tiros: 0, llegan: 0, t: 0, dmg: 0 }); let d0 = 0; const mide = dt => { const vivos = Game.live(); if (!vivos.length || G.sub || G.boss || !G.floor) { d0 = G.dmg[0] + G.dmg[1]; return; } const c = C(); c.t += dt; const d1 = G.dmg[0] + G.dmg[1]; if (d1 > d0) c.dmg += (d1 - d0) / Game.hpMul(); d0 = d1;
    for (const e of G.foes) { if (e.boss) continue; if (e.state === 'atk' && e._ma !== 1) { e._ma = 1; e._mh = 0; c.tiros++; } else if (e.state !== 'atk') e._ma = 0; if (e._ma && e.struck && !e._mh) { e._mh = 1; c.llegan++; } } };
  window.Persona = { cta, mide, crea, paso: dt => { mide(dt); for (const i of [0, 1]) if (P[i] && G.ctrl[i] === 'human' && G.heroes[i]) paso(i, dt); }, quita: () => { P = [null, null]; G.hold[0] = G.hold[1] = false; for (const q of Game.Input.p) q.mx = q.my = 0; }, daños, amenazas };
}
module.exports = { MANOS, instala };
