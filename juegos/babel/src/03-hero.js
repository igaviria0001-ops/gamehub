/* =========================================================================
   HÉROES — esqueleto, poses y dibujo del Guardián y la Arquera.
   Cada cuadro se dibuja con vectores en un lienzo de FW×FH pixeles de arte
   (los pies en OX,OY) y el horneador lo vuelve pixel art.
   Miran a la derecha; para la izquierda se usa la imagen en espejo.
   ========================================================================= */
const Hero = (() => {
  const FW = 120, FH = 100, OX = 52, OY = 90;
  const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  /* cinemática inversa de dos huesos: codo/rodilla hacia el lado 'bend' (+1 adelante) */
  function ik(a, b, l1, l2, bend) {
    let dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy);
    const mx = l1 + l2 - 0.05; if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; b = [a[0] + dx, a[1] + dy]; }
    const ang = Math.atan2(dy, dx), cosA = clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d || 1), -1, 1), A = Math.acos(cosA);
    const j = ang - bend * A; return { j: [a[0] + Math.cos(j) * l1, a[1] + Math.sin(j) * l1], e: b };
  }
  const C = (n, i) => Pal.c(n, i);
  function limb(g, pts, w, base, hi, dark) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = dark; g.lineWidth = w + 1.2; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke();
    g.strokeStyle = base; g.lineWidth = w; g.stroke();
    g.strokeStyle = hi; g.lineWidth = Math.max(1, w * 0.36); g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0] - 0.6, p[1] - 0.7) : g.moveTo(p[0] - 0.6, p[1] - 0.7))); g.stroke();
  }
  function ell(g, x, y, rx, ry, fill, a = 0) { g.fillStyle = fill; g.beginPath(); g.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), a, 0, TAU); g.fill(); }
  function lin(g, x0, y0, x1, y1, stops) { const gr = g.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => gr.addColorStop(i / (stops.length - 1), s)); return gr; }

  /* ---------- esqueleto común ---------- */
  function skeleton(P, dims) {
    const hip = [P.hipX || 0, (P.hipY != null ? P.hipY : dims.hipY) + (P.bob || 0)];
    const lean = P.lean || 0;
    const T = (x, y) => add(hip, rot(x, y, lean));
    const neck = T(0.5, -dims.torso);
    const shF = T(1.5, -dims.torso + 2), shB = T(-1.5, -dims.torso + 2.5);
    const hipF = T(1.2, 0), hipB = T(-1.2, 0.5);
    const head = add(neck, rot(1, -7, lean * 0.6 + (P.tilt || 0)));
    const legF = ik(hipF, P.fF, dims.thigh, dims.shin, 1), legB = ik(hipB, P.fB, dims.thigh, dims.shin, 1);
    const armF = ik(shF, P.hF, dims.upper, dims.fore, -1), armB = ik(shB, P.hB, dims.upper, dims.fore, P.bendB || -1);
    return { hip, lean, T, neck, shF, shB, head, legF, legB, armF, armB, hipF, hipB };
  }

  /* ================= GUARDIÁN (J1) ================= */
  const GD = { hipY: -26, torso: 17, thigh: 13.5, shin: 13, upper: 9, fore: 8.5 };
  function drawGuard(g, P, mark) {
    const S = skeleton(P, GD), cape = P.cape || 0, wave = P.wave || 0;
    // capa (detrás de todo)
    const ca = S.T(-3.5, -GD.torso + 1), cb = S.T(3, -GD.torso);
    const bx = -12 - cape * 1.2, by = -7 + Math.sin(wave) * 1.2;
    g.beginPath(); g.moveTo(cb[0], cb[1]); g.lineTo(ca[0], ca[1]);
    g.bezierCurveTo(ca[0] - 5 - cape * 0.4, ca[1] + 10, bx + 2, by - 8 + Math.sin(wave + 1) * 1.5, bx, by);
    g.quadraticCurveTo(bx + 6, by + 3 + Math.sin(wave + 2), S.hip[0] - 2 - cape * 0.3, S.hip[1] + 15);
    g.quadraticCurveTo(S.hip[0] + 1, S.hip[1] - 4, cb[0], cb[1]); g.closePath();
    g.fillStyle = lin(g, 0, ca[1], 0, by + 4, [C('capeJ1', 3), C('capeJ1', 2), C('capeJ1', 1)]); g.fill();
    g.strokeStyle = C('capeJ1', 4); g.lineWidth = 1; g.beginPath(); g.moveTo(ca[0] - 2, ca[1] + 6); g.quadraticCurveTo(bx + 5, by - 10, bx + 3, by - 1); g.stroke();
    g.strokeStyle = C('gold', 5); g.lineWidth = 1; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + 6, by + 3 + Math.sin(wave + 2), S.hip[0] - 2 - cape * 0.3, S.hip[1] + 15); g.stroke();
    // brazo de atrás (lanza)
    limb(g, [S.shB, S.armB.j, S.armB.e], 3.4, C('skin', 2), C('skin', 3), C('skin', 0));
    limb(g, [S.shB, [lerp(S.shB[0], S.armB.j[0], 0.6), lerp(S.shB[1], S.armB.j[1], 0.6)]], 4, C('crimson', 1), C('crimson', 2), C('crimson', 0));
    // lanza
    drawSpear(g, S.armB.e, P.spear != null ? P.spear : -1.15, P.spearLen || 1);
    ell(g, S.armB.e[0], S.armB.e[1], 2, 2, C('bronze', 2));
    // pierna de atrás
    limb(g, [S.hipB, S.legB.j, S.legB.e], 4.2, C('skin', 1), C('skin', 2), C('skin', 0));
    greave(g, S.legB, 1); sandal(g, S.legB.e, 1);
    // túnica carmesí + faldellín de tiras de cuero
    g.save(); g.translate(S.hip[0], S.hip[1]); g.rotate(S.lean);
    g.fillStyle = lin(g, 0, -2, 0, 11, [C('crimson', 3), C('crimson', 2), C('crimson', 1)]); g.beginPath(); g.moveTo(-7, -2); g.lineTo(7, -2); g.lineTo(8.5 + (P.skirt || 0), 11); g.quadraticCurveTo(0, 12.5, -8 + (P.skirt || 0), 11); g.closePath(); g.fill();
    g.strokeStyle = C('crimson', 0); g.lineWidth = 1; g.stroke(); g.fillStyle = C('gold', 4); g.fillRect(-7.5 + (P.skirt || 0), 10, 15.5, 1);
    for (let i = -3; i <= 3; i++) { const x = i * 2.3, sw = Math.sin(wave * 0.5 + i) * 0.6 + (P.skirt || 0);
      g.fillStyle = i % 2 ? C('leather', 2) : C('leather', 3); g.beginPath(); g.moveTo(x - 1.2, -2); g.lineTo(x + 1.2, -2); g.lineTo(x + 1.3 + sw, 7); g.lineTo(x - 1.1 + sw, 7); g.closePath(); g.fill();
      g.fillStyle = C('gold', 4); g.fillRect(x - 1 + sw, 6, 2, 1); }
    // coraza de escamas
    g.beginPath(); g.moveTo(-6.5, 0); g.lineTo(6.5, 0); g.quadraticCurveTo(8.5, -9, 7.5, -GD.torso + 1); g.quadraticCurveTo(0, -GD.torso - 2.5, -6.5, -GD.torso + 1.5); g.quadraticCurveTo(-8, -9, -6.5, 0); g.closePath();
    g.fillStyle = lin(g, -6, -GD.torso, 7, 0, [C('bronze', 4), C('bronze', 3), C('bronze', 2), C('bronze', 1)]); g.fill(); g.strokeStyle = C('bronze', 0); g.lineWidth = 1; g.stroke();
    for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) { const x = -5 + k * 3.4 + (r % 2) * 1.7, y = -14 + r * 3.2; g.fillStyle = C('bronze', 0); g.fillRect(Math.round(x), Math.round(y), 2, 1); g.fillStyle = C('bronze', 4); g.fillRect(Math.round(x), Math.round(y) - 1, 1, 1); }
    g.fillStyle = C('gold', 5); g.beginPath(); g.ellipse(3.5, -GD.torso + 5, 2.6, 2, 0, 0, TAU); g.fill();
    // cinturón
    g.fillStyle = C('leather', 1); g.fillRect(-7, -3, 14, 3); g.fillStyle = C('gold', 4); g.fillRect(1, -3.5, 4, 4); g.fillStyle = C('gold', 6); g.fillRect(2, -3, 1, 1);
    g.restore();
    // pierna de adelante
    limb(g, [S.hipF, S.legF.j, S.legF.e], 4.4, C('skin', 2), C('skin', 3), C('skin', 0));
    greave(g, S.legF, 0); sandal(g, S.legF.e, 0);
    // cabeza
    drawGuardHead(g, S, P, mark);
    // hombrera dorada
    g.save(); g.translate(S.shF[0], S.shF[1]); g.rotate(S.lean + 0.2);
    g.fillStyle = lin(g, 0, -4, 0, 4, [C('gold', 5), C('gold', 3), C('gold', 1)]); g.beginPath(); g.ellipse(0, 0.5, 5, 3.8, 0, PI * 0.95, PI * 2.05); g.closePath(); g.fill();
    g.fillStyle = C('gold', 6); g.fillRect(-2, -2.5, 3, 1); g.restore();
    // brazo de adelante + escudo
    limb(g, [S.shF, S.armF.j, S.armF.e], 3.4, C('skin', 3), C('skin', 4), C('skin', 1));
    limb(g, [S.shF, [lerp(S.shF[0], S.armF.j[0], 0.6), lerp(S.shF[1], S.armF.j[1], 0.6)]], 4.2, C('crimson', 2), C('crimson', 3), C('crimson', 0));
    drawShield(g, S.armF.e, P.shieldOut || 0, S.lean);
    // broche de la capa
    ell(g, S.shF[0] - 1, S.shF[1] - 1.5, 1.8, 1.8, C('gold', 5));
    if (P.smear) drawSmear(g, S, P);
  }
  function greave(g, L, far) {
    const a = L.j, b = L.e, mx = lerp(a[0], b[0], 0.55), my = lerp(a[1], b[1], 0.55);
    g.strokeStyle = C('bronze', far ? 1 : 3); g.lineWidth = 4.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(lerp(a[0], b[0], 0.15), lerp(a[1], b[1], 0.15)); g.lineTo(lerp(a[0], b[0], 0.85), lerp(a[1], b[1], 0.85)); g.stroke();
    g.strokeStyle = C('gold', far ? 3 : 5); g.lineWidth = 1; g.beginPath(); g.moveTo(mx - 1.6, my - 1); g.lineTo(mx - 1.6, my + 3); g.stroke();
  }
  function sandal(g, f, far) {
    g.fillStyle = C('leather', far ? 0 : 1); g.beginPath(); g.moveTo(f[0] - 2.5, f[1] - 2.2); g.lineTo(f[0] + 3.2, f[1] - 1.8); g.quadraticCurveTo(f[0] + 5.4, f[1] - 0.6, f[0] + 4.6, f[1] + 0.4); g.lineTo(f[0] - 2.8, f[1] + 0.4); g.closePath(); g.fill();
    g.fillStyle = C('leather', far ? 2 : 3); g.fillRect(f[0] - 2, f[1] - 2.4, 4, 1);
  }
  function drawGuardHead(g, S, P, mark) {
    const [hx, hy] = S.head;
    // cuello
    g.strokeStyle = C('skin', 1); g.lineWidth = 4; g.beginPath(); g.moveTo(S.neck[0], S.neck[1] + 1); g.lineTo(hx - 0.5, hy + 3); g.stroke();
    // cara
    ell(g, hx + 0.8, hy + 0.5, 6, 6.4, C('skin', 3));
    ell(g, hx + 2.8, hy + 3, 3.2, 2.6, C('skin', 2));
    // casco: cúpula, guarda de nuca y carrillera
    g.beginPath(); g.moveTo(hx - 6.5, hy + 3); g.quadraticCurveTo(hx - 8, hy - 8.5, hx + 0.5, hy - 8.2); g.quadraticCurveTo(hx + 7.5, hy - 8, hx + 7.2, hy - 1.5);
    g.lineTo(hx + 4.2, hy - 1.6); g.lineTo(hx + 3.6, hy + 4.5); g.lineTo(hx + 0.6, hy + 5.4); g.lineTo(hx - 0.4, hy - 0.5); g.lineTo(hx - 3, hy + 6); g.lineTo(hx - 6.8, hy + 5); g.closePath();
    g.fillStyle = lin(g, hx - 6, hy - 8, hx + 4, hy + 5, [C('gold', 5), C('gold', 4), C('gold', 2), C('gold', 1)]); g.fill();
    g.fillStyle = C('gold', 6); g.fillRect(Math.round(hx - 3), Math.round(hy - 7), 4, 1);
    g.strokeStyle = C('bronze', 0); g.lineWidth = 1; g.beginPath(); g.moveTo(hx + 7.2, hy - 1.5); g.lineTo(hx + 4.2, hy - 1.6); g.lineTo(hx + 3.6, hy + 4.5); g.lineTo(hx + 0.6, hy + 5.4); g.stroke();
    g.strokeStyle = C('bronze', 1); g.lineWidth = 1; g.beginPath(); g.moveTo(hx - 6.6, hy - 1); g.quadraticCurveTo(hx + 1, hy - 3, hx + 7, hy - 1.8); g.stroke();
    // cresta roja
    const cw = Math.sin(P.wave || 0) * 0.8 + (P.cape || 0) * 0.3;
    g.beginPath(); g.moveTo(hx + 5, hy - 7.5); g.quadraticCurveTo(hx + 2, hy - 15.5, hx - 6 - cw, hy - 13 + cw * 0.5); g.quadraticCurveTo(hx - 12 - cw * 1.5, hy - 10, hx - 11 - cw * 2, hy - 2);
    g.quadraticCurveTo(hx - 8, hy - 8, hx - 4, hy - 8.2); g.closePath();
    g.fillStyle = lin(g, hx, hy - 15, hx - 6, hy - 4, [C('red', 4), C('red', 3), C('red', 1)]); g.fill();
    g.strokeStyle = C('red', 5); g.lineWidth = 1; g.beginPath(); g.moveTo(hx + 3, hy - 10.5); g.quadraticCurveTo(hx - 2, hy - 13.5, hx - 7, hy - 11.5); g.stroke();
    mark.eye = [Math.round(hx + 2.6), Math.round(hy + 0.2)];
  }
  function drawSpear(g, h, ang, len) {
    const L1 = 34 * len, L0 = 13, cx = Math.cos(ang), sy = Math.sin(ang);
    const a = [h[0] - cx * L0, h[1] - sy * L0], b = [h[0] + cx * L1, h[1] + sy * L1];
    g.lineCap = 'round'; g.strokeStyle = C('wood', 0); g.lineWidth = 2.8; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke();
    g.strokeStyle = C('wood', 2); g.lineWidth = 1.6; g.stroke();
    g.strokeStyle = C('wood', 4); g.lineWidth = 0.7; g.beginPath(); g.moveTo(a[0] - 0.4, a[1] - 0.6); g.lineTo(b[0] - 0.4, b[1] - 0.6); g.stroke();
    // punta de hoja
    g.save(); g.translate(b[0], b[1]); g.rotate(ang);
    g.fillStyle = lin(g, 0, -3, 0, 3, [C('gold', 6), C('gold', 4), C('gold', 1)]); g.beginPath(); g.moveTo(-1, -2.6); g.quadraticCurveTo(5, -3.2, 10, 0); g.quadraticCurveTo(5, 3.2, -1, 2.6); g.closePath(); g.fill();
    g.fillStyle = C('gold', 2); g.fillRect(-2.5, -1.6, 2.5, 3.2); g.fillStyle = C('red', 3); g.fillRect(-4, -1.2, 1.5, 2.4);
    g.restore();
    g.fillStyle = C('bronze', 2); g.beginPath(); g.arc(a[0], a[1], 1.4, 0, TAU); g.fill();
  }
  function drawShield(g, h, out, lean) {
    const x = h[0] + 2 + out * 3, y = h[1] - 2;
    g.save(); g.translate(x, y); g.rotate(lean * 0.4);
    ell(g, 1.2, 1, 7.6, 10.6, C('lapis', 0));
    g.fillStyle = lin(g, -6, -9, 6, 9, [C('lapis', 4), C('lapis', 3), C('lapis', 2), C('lapis', 1)]); g.beginPath(); g.ellipse(0, 0, 7, 10, 0, 0, TAU); g.fill();
    g.strokeStyle = C('gold', 4); g.lineWidth = 1.6; g.stroke();
    g.strokeStyle = C('gold', 6); g.lineWidth = 1; g.beginPath(); g.ellipse(0, 0, 7, 10, 0, PI * 1.05, PI * 1.6); g.stroke();
    // roseta babilónica
    for (let k = 0; k < 8; k++) { const a = k / 8 * TAU; ell(g, Math.cos(a) * 3.4 * 0.75, Math.sin(a) * 3.4, 1.1, 1.1, C('bone', 3)); }
    ell(g, 0, 0, 1.9, 2.2, C('gold', 5)); g.fillStyle = C('gold', 6); g.fillRect(-1, -1.5, 1, 1);
    g.restore();
  }
  function drawSmear(g, S, P) {
    const m = P.smear; g.save(); g.globalAlpha = 1;
    if (m.k === 'thrust') {
      const h = S.armB.e, a = P.spear;
      g.fillStyle = 'rgba(255,240,200,0.95)'; g.beginPath();
      g.moveTo(h[0] + Math.cos(a) * 8, h[1] + Math.sin(a) * 8 - 2.2); g.lineTo(h[0] + Math.cos(a) * 46, h[1] + Math.sin(a) * 46); g.lineTo(h[0] + Math.cos(a) * 8, h[1] + Math.sin(a) * 8 + 2.2); g.closePath(); g.fill();
    } else {
      const c = S.armB.e, r0 = m.r0 || 16, r1 = m.r1 || 40;
      g.fillStyle = 'rgba(255,236,190,0.95)'; g.beginPath(); g.arc(c[0], c[1], r1, m.a0, m.a1); g.arc(c[0], c[1], r0, m.a1, m.a0, true); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,255,240,1)'; g.beginPath(); g.arc(c[0], c[1], r1, m.a0 + (m.a1 - m.a0) * 0.55, m.a1); g.arc(c[0], c[1], r1 - 4, m.a1, m.a0 + (m.a1 - m.a0) * 0.55, true); g.closePath(); g.fill();
    }
    g.restore();
  }

  /* ================= ARQUERA (J2) ================= */
  const AD = { hipY: -25, torso: 16, thigh: 13, shin: 12.5, upper: 8.5, fore: 8 };
  function drawArcher(g, P, mark) {
    const S = skeleton(P, AD), cape = P.cape || 0, wave = P.wave || 0;
    // manto largo
    const ca = S.T(-3, -AD.torso + 0.5), cb = S.T(2.5, -AD.torso - 0.5);
    const bx = -11 - cape * 1.3, by = -2 + Math.sin(wave) * 1;
    g.beginPath(); g.moveTo(cb[0], cb[1]); g.lineTo(ca[0], ca[1]);
    g.bezierCurveTo(ca[0] - 6 - cape * 0.4, ca[1] + 12, bx + 1, by - 10 + Math.sin(wave + 1) * 1.5, bx, by);
    g.quadraticCurveTo(bx + 7, by + 2 + Math.sin(wave + 2), S.hip[0] - 1 - cape * 0.4, S.hip[1] + 20);
    g.quadraticCurveTo(S.hip[0] + 2, S.hip[1] - 3, cb[0], cb[1]); g.closePath();
    g.fillStyle = lin(g, 0, ca[1], 0, by + 4, [C('capeJ2', 3), C('capeJ2', 2), C('capeJ2', 1)]); g.fill();
    g.strokeStyle = C('capeJ2', 4); g.lineWidth = 1; g.beginPath(); g.moveTo(ca[0] - 2, ca[1] + 7); g.quadraticCurveTo(bx + 4, by - 12, bx + 2, by - 1); g.stroke();
    g.strokeStyle = C('linen', 3); g.lineWidth = 1; g.beginPath(); g.moveTo(bx, by); g.quadraticCurveTo(bx + 7, by + 2 + Math.sin(wave + 2), S.hip[0] - 1 - cape * 0.4, S.hip[1] + 20); g.stroke();
    // carcaj
    g.save(); const q = S.T(-4, -AD.torso + 6); g.translate(q[0], q[1]); g.rotate(S.lean - 0.45);
    g.fillStyle = C('leather', 1); g.fillRect(-2.2, -6, 4.4, 15); g.fillStyle = C('leather', 3); g.fillRect(-2.2, -6, 1.4, 15); g.fillStyle = C('gold', 4); g.fillRect(-2.2, -6, 4.4, 1.2); g.fillRect(-2.2, 4, 4.4, 1);
    for (let i = 0; i < 3; i++) { g.fillStyle = i === 1 ? C('red', 3) : C('bone', 3); g.beginPath(); g.moveTo(-1.5 + i * 1.6, -6); g.lineTo(-2.4 + i * 1.6, -10.5); g.lineTo(-0.2 + i * 1.6, -9.5); g.closePath(); g.fill(); }
    g.restore();
    // brazo de atrás (el que tensa la cuerda)
    limb(g, [S.shB, S.armB.j, S.armB.e], 3, C('skin2', 2), C('skin2', 3), C('skin2', 0));
    // pierna de atrás
    limb(g, [S.hipB, S.legB.j, S.legB.e], 4, C('hair', 1), C('hair', 2), C('hair', 0));
    boot(g, S.legB, 1);
    // túnica
    g.save(); g.translate(S.hip[0], S.hip[1]); g.rotate(S.lean);
    g.beginPath(); g.moveTo(-6.2, 4); g.lineTo(6.4, 4); g.quadraticCurveTo(7.2, -8, 6, -AD.torso + 1); g.quadraticCurveTo(0, -AD.torso - 2, -5.5, -AD.torso + 1); g.quadraticCurveTo(-7, -8, -6.2, 4); g.closePath();
    g.fillStyle = lin(g, -5, -AD.torso, 6, 4, [C('leather', 4), C('leather', 3), C('leather', 2)]); g.fill();
    g.strokeStyle = C('leather', 1); g.lineWidth = 1; g.beginPath(); g.moveTo(0.5, -AD.torso + 2); g.lineTo(1, 3); g.stroke();
    g.fillStyle = C('capeJ2', 2); g.fillRect(-6.5, -2.6, 13, 2.6); g.fillStyle = C('gold', 5); g.fillRect(2, -3, 3, 3);
    // bufanda de lino
    g.fillStyle = C('linen', 3); g.beginPath(); g.moveTo(-5, -AD.torso + 1); g.quadraticCurveTo(1, -AD.torso + 4.5, 6, -AD.torso + 1); g.lineTo(5.5, -AD.torso - 1); g.quadraticCurveTo(0, -AD.torso + 1.5, -4.5, -AD.torso - 1); g.closePath(); g.fill();
    g.fillStyle = C('linen', 4); g.fillRect(-1, -AD.torso + 1, 4, 1);
    g.restore();
    // pierna de adelante
    limb(g, [S.hipF, S.legF.j, S.legF.e], 4.2, C('hair', 2), C('hair', 3), C('hair', 0));
    boot(g, S.legF, 0);
    // cabeza con capucha
    drawArcherHead(g, S, P, mark);
    // brazo de adelante + arco
    limb(g, [S.shF, S.armF.j, S.armF.e], 3, C('skin2', 3), C('skin2', 4), C('skin2', 1));
    g.fillStyle = C('leather', 3); g.save(); g.translate(S.armF.j[0], S.armF.j[1]); const fa = Math.atan2(S.armF.e[1] - S.armF.j[1], S.armF.e[0] - S.armF.j[0]); g.rotate(fa); g.fillRect(2, -2, 5, 4); g.fillStyle = C('gold', 4); g.fillRect(6, -2, 1, 4); g.restore();
    drawBow(g, S.armF.e, S.armB.e, P.draw || 0, P.arrow);
    if (P.spark) { const h = S.armB.e; ell(g, h[0], h[1] - 2, 3, 3, 'rgba(200,240,255,1)'); }
  }
  function boot(g, L, far) {
    const a = L.j, b = L.e;
    g.strokeStyle = C('leather', far ? 0 : 2); g.lineWidth = 4.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(lerp(a[0], b[0], 0.35), lerp(a[1], b[1], 0.35)); g.lineTo(b[0], b[1] - 1); g.stroke();
    g.fillStyle = C('leather', far ? 0 : 1); g.beginPath(); g.moveTo(b[0] - 2.6, b[1] - 3); g.lineTo(b[0] + 3, b[1] - 2.4); g.quadraticCurveTo(b[0] + 5.4, b[1] - 1, b[0] + 4.6, b[1] + 0.4); g.lineTo(b[0] - 2.8, b[1] + 0.4); g.closePath(); g.fill();
    g.fillStyle = C('leather', far ? 2 : 4); g.fillRect(lerp(a[0], b[0], 0.35) - 2.4, lerp(a[1], b[1], 0.35) - 0.5, 5, 1.4);
  }
  function drawArcherHead(g, S, P, mark) {
    const [hx, hy] = S.head;
    g.strokeStyle = C('skin2', 1); g.lineWidth = 3.6; g.beginPath(); g.moveTo(S.neck[0], S.neck[1] + 1); g.lineTo(hx - 0.5, hy + 3); g.stroke();
    // capucha (parte de atrás)
    g.beginPath(); g.moveTo(hx + 5, hy - 6.5); g.quadraticCurveTo(hx - 2, hy - 11, hx - 7.5, hy - 5.5); g.quadraticCurveTo(hx - 12 - (P.cape || 0) * 0.6, hy - 1, hx - 9.5, hy + 4); g.lineTo(hx - 4, hy + 7.5); g.lineTo(hx + 3.5, hy + 6); g.closePath();
    g.fillStyle = lin(g, hx, hy - 10, hx - 6, hy + 6, [C('capeJ2', 4), C('capeJ2', 3), C('capeJ2', 1)]); g.fill();
    // cara
    ell(g, hx + 1.4, hy + 0.6, 5.2, 5.8, C('skin2', 3));
    ell(g, hx + 3.2, hy + 3, 2.6, 2.2, C('skin2', 2));
    // pelo que asoma
    g.fillStyle = C('hair', 2); g.beginPath(); g.moveTo(hx - 2.5, hy - 4.5); g.quadraticCurveTo(hx + 3, hy - 6.5, hx + 6, hy - 2.6); g.lineTo(hx + 2, hy - 2.8); g.lineTo(hx - 1, hy + 1.5); g.closePath(); g.fill();
    g.fillStyle = C('hair', 3); g.fillRect(hx + 1, hy - 4.6, 2, 1);
    // borde de la capucha
    g.strokeStyle = C('capeJ2', 5); g.lineWidth = 1.4; g.beginPath(); g.moveTo(hx - 3, hy + 6.5); g.quadraticCurveTo(hx - 4.4, hy - 4, hx + 1, hy - 7); g.quadraticCurveTo(hx + 5, hy - 7.5, hx + 6, hy - 4); g.stroke();
    // trenza
    g.strokeStyle = C('hair', 1); g.lineWidth = 2; g.beginPath(); g.moveTo(hx - 4, hy + 5); g.quadraticCurveTo(hx - 7 - (P.cape || 0) * 0.5, hy + 10, hx - 6 - (P.cape || 0), hy + 14); g.stroke();
    mark.eye = [Math.round(hx + 3), Math.round(hy + 0.2)];
  }
  function drawBow(g, h, pull, draw, arrow) {
    const top = [h[0] - 1, h[1] - 14], bot = [h[0] - 1, h[1] + 14];
    g.lineCap = 'round'; g.strokeStyle = C('wood', 0); g.lineWidth = 2.6; g.beginPath(); g.moveTo(top[0] - 3, top[1] - 1); g.quadraticCurveTo(h[0] + 7, h[1] - 9, h[0] + 1.5, h[1]); g.quadraticCurveTo(h[0] + 7, h[1] + 9, bot[0] - 3, bot[1] + 1); g.stroke();
    g.strokeStyle = C('wood', 3); g.lineWidth = 1.3; g.stroke();
    g.fillStyle = C('gold', 5); g.fillRect(top[0] - 4, top[1] - 2, 2, 2); g.fillRect(bot[0] - 4, bot[1], 2, 2); g.fillStyle = C('leather', 1); g.fillRect(h[0] - 0.5, h[1] - 2, 3, 4);
    const sx = draw > 0.05 ? pull[0] : top[0] - 2.5, sy = draw > 0.05 ? pull[1] : h[1];
    g.strokeStyle = C('linen', 4); g.lineWidth = 0.8; g.beginPath(); g.moveTo(top[0] - 3, top[1] - 1); g.lineTo(sx, sy); g.lineTo(bot[0] - 3, bot[1] + 1); g.stroke();
    if (arrow && draw > 0.05) { g.strokeStyle = C('wood', 3); g.lineWidth = 1.1; g.beginPath(); g.moveTo(sx, sy); g.lineTo(h[0] + 10, h[1]); g.stroke(); g.fillStyle = C('steel', 4); g.beginPath(); g.moveTo(h[0] + 13, h[1]); g.lineTo(h[0] + 9, h[1] - 1.6); g.lineTo(h[0] + 9, h[1] + 1.6); g.closePath(); g.fill(); g.fillStyle = C('red', 3); g.fillRect(sx - 1, sy - 1.5, 3, 3); }
  }

  /* ================= animaciones (poses en el tiempo) ================= */
  const key = (ks, t) => { // interpola entre fotogramas clave {t, ...valores}
    let a = ks[0], b = ks[ks.length - 1];
    for (let i = 0; i < ks.length - 1; i++) if (t >= ks[i].t && t <= ks[i + 1].t) { a = ks[i]; b = ks[i + 1]; break; }
    const u = b.t === a.t ? 0 : ease.io((t - a.t) / (b.t - a.t)), o = {};
    for (const k in a) { if (k === 't') continue; const va = a[k], vb = b[k] != null ? b[k] : va;
      o[k] = Array.isArray(va) ? [lerp(va[0], vb[0], u), lerp(va[1], vb[1], u)] : typeof va === 'number' ? lerp(va, vb, u) : (u < 0.5 ? va : vb); }
    return o;
  };
  function walkFeet(t, stride, lift) {
    const p = t * TAU;
    return { fF: [Math.cos(p) * stride + 1, -Math.max(0, Math.sin(p)) * lift], fB: [Math.cos(p + PI) * stride - 1, -Math.max(0, Math.sin(p + PI)) * lift], bob: -Math.abs(Math.sin(p)) * 1.3 + 0.6 };
  }
  const GA = {
    idle: { n: 6, f: t => { const s = Math.sin(t * TAU); return { bob: s * 0.7, lean: 0.04, fF: [4, 0], fB: [-5, 0], hB: [2, -27 + s * 0.6], hF: [7, -30 + s * 0.5], spear: -1.18, wave: t * TAU, cape: 0.5 }; } },
    walk: { n: 8, f: t => { const w = walkFeet(t, 6.5, 3.2), p = t * TAU; return Object.assign(w, { lean: 0.13, hB: [3 - Math.cos(p) * 2, -27 + w.bob], hF: [8 + Math.cos(p) * 1.5, -30 + w.bob], spear: -0.95, wave: p * 2, cape: 3.5, skirt: -0.6 }); } },
    a1: { n: 6, f: t => key([
      { t: 0, bob: 0, lean: 0.04, fF: [4, 0], fB: [-5, 0], hB: [2, -27], hF: [7, -30], spear: -1.1, cape: 0.5, wave: 0 },
      { t: 0.25, bob: 0.8, lean: -0.12, fF: [5, 0], fB: [-7, 0], hB: [-8, -28], hF: [8, -31], spear: -0.12, cape: 1, wave: 1 },
      { t: 0.45, bob: 1.2, lean: 0.3, fF: [11, 0], fB: [-7, 0], hB: [16, -30], hF: [5, -28], spear: -0.06, cape: 3, wave: 2, smear: { k: 'thrust' } },
      { t: 0.7, bob: 1, lean: 0.26, fF: [11, 0], fB: [-7, 0], hB: [14, -30], hF: [5, -28], spear: -0.06, cape: 2.5, wave: 3 },
      { t: 1, bob: 0, lean: 0.06, fF: [5, 0], fB: [-5, 0], hB: [3, -27], hF: [7, -30], spear: -0.9, cape: 0.8, wave: 4 }], t) },
    a2: { n: 6, f: t => key([
      { t: 0, bob: 0, lean: 0.04, fF: [4, 0], fB: [-5, 0], hB: [2, -27], hF: [7, -30], spear: -1.1, cape: 0.5, wave: 0 },
      { t: 0.28, bob: 0.4, lean: -0.15, fF: [4, 0], fB: [-6, 0], hB: [-6, -38], hF: [9, -31], spear: -2.5, cape: 1, wave: 1 },
      { t: 0.5, bob: 1.6, lean: 0.28, fF: [10, 0], fB: [-6, 0], hB: [12, -24], hF: [3, -28], spear: 0.45, cape: 3, wave: 2, smear: { k: 'arc', a0: -2.4, a1: 0.5, r0: 18, r1: 44 } },
      { t: 0.72, bob: 1.4, lean: 0.24, fF: [10, 0], fB: [-6, 0], hB: [10, -22], hF: [3, -28], spear: 0.6, cape: 2.5, wave: 3 },
      { t: 1, bob: 0, lean: 0.06, fF: [5, 0], fB: [-5, 0], hB: [3, -27], hF: [7, -30], spear: -0.9, cape: 0.8, wave: 4 }], t) },
    a3: { n: 7, f: t => key([
      { t: 0, bob: 0, lean: 0.04, fF: [4, 0], fB: [-5, 0], hB: [2, -27], hF: [7, -30], spear: -1.1, cape: 0.5, wave: 0 },
      { t: 0.18, bob: 4, lean: -0.05, fF: [5, 0], fB: [-6, 0], hB: [0, -26], hF: [7, -28], spear: -1.3, cape: 0.5, wave: 1 },
      { t: 0.4, hipY: -33, bob: -2, lean: -0.2, fF: [6, -6], fB: [-5, -4], hB: [-3, -50], hF: [8, -40], spear: -1.75, cape: 2, wave: 2 },
      { t: 0.58, hipY: -24, bob: 4, lean: 0.42, fF: [12, 0], fB: [-8, 0], hB: [18, -18], hF: [6, -24], spear: 0.5, cape: 4, wave: 3, smear: { k: 'arc', a0: -1.9, a1: 0.55, r0: 18, r1: 46 } },
      { t: 0.78, hipY: -24, bob: 4, lean: 0.38, fF: [12, 0], fB: [-8, 0], hB: [17, -17], hF: [6, -24], spear: 0.55, cape: 3, wave: 4 },
      { t: 1, hipY: -26, bob: 0, lean: 0.06, fF: [5, 0], fB: [-5, 0], hB: [3, -27], hF: [7, -30], spear: -0.9, cape: 0.8, wave: 5 }], t) },
    block: { n: 2, f: t => ({ bob: 2.5, lean: 0.1, fF: [8, 0], fB: [-8, 0], hB: [-2, -24], hF: [12, -30], spear: -1.35, shieldOut: 1.4, cape: 1 + t, wave: t * 3 }) },
    hurt: { n: 2, f: t => ({ bob: 1, lean: -0.3 + t * 0.1, tilt: -0.3, fF: [5, 0], fB: [-6, 0], hB: [-4, -27], hF: [4, -32], spear: -1.5, cape: 1.5, wave: t * 2 }) }
  };
  const AA = {
    idle: { n: 6, f: t => { const s = Math.sin(t * TAU); return { bob: s * 0.7, lean: 0.02, fF: [4, 0], fB: [-4, 0], hB: [-1, -24 + s * 0.5], hF: [7, -27 + s * 0.4], wave: t * TAU, cape: 0.5 }; } },
    walk: { n: 8, f: t => { const w = walkFeet(t, 6, 3), p = t * TAU; return Object.assign(w, { lean: 0.12, hB: [1 + Math.cos(p) * 3, -24 + w.bob], hF: [8 - Math.cos(p) * 2, -27 + w.bob], wave: p * 2, cape: 4 }); } },
    shoot: { n: 6, f: t => key([
      { t: 0, bob: 0, lean: 0.02, fF: [4, 0], fB: [-4, 0], hB: [-1, -24], hF: [7, -27], draw: 0, arrow: false, cape: 0.5, wave: 0 },
      { t: 0.3, bob: 0.6, lean: -0.05, fF: [6, 0], fB: [-6, 0], hB: [8, -34], hF: [12, -33], draw: 0.2, arrow: true, cape: 0.8, wave: 1 },
      { t: 0.6, bob: 0.8, lean: -0.08, fF: [6, 0], fB: [-6, 0], hB: [1, -36], hF: [13, -34], draw: 1, arrow: true, cape: 1, wave: 2 },
      { t: 0.72, bob: 0.6, lean: -0.02, fF: [6, 0], fB: [-6, 0], hB: [-4, -37], hF: [13, -34], draw: 0, arrow: false, cape: 1.3, wave: 3 },
      { t: 1, bob: 0, lean: 0.02, fF: [4, 0], fB: [-4, 0], hB: [-1, -25], hF: [8, -28], draw: 0, arrow: false, cape: 0.6, wave: 4 }], t) },
    cast: { n: 4, f: t => ({ bob: -1 - Math.sin(t * PI) * 2, lean: -0.15, fF: [6, 0], fB: [-6, 0], hB: [6, -46], hF: [10, -32], spark: t > 0.3, cape: 2, wave: t * 4 }) },
    hurt: { n: 2, f: t => ({ bob: 1, lean: -0.32 + t * 0.1, tilt: -0.3, fF: [5, 0], fB: [-5, 0], hB: [-6, -26], hF: [4, -30], cape: 1.5, wave: t * 2 }) }
  };

  /* ---------- horneado ---------- */
  const PALS = { guard: null, arch: null };
  const sets = {};
  function bakeChar(id) {
    const anims = id === 'guard' ? GA : AA, draw = id === 'guard' ? drawGuard : drawArcher;
    const pal = id === 'guard' ? Pal.set('skin', 'gold', 'bronze', 'red', 'lapis', 'leather', 'capeJ1', 'wood', 'bone', 'crimson') : Pal.set('skin2', 'gold', 'leather', 'capeJ2', 'linen', 'wood', 'hair', 'red', 'bone', 'steel');
    pal.push([255, 236, 190], [255, 255, 240], [200, 240, 255]);
    const out = {};
    for (const name in anims) {
      const A = anims[name]; out[name] = [];
      for (let i = 0; i < A.n; i++) {
        const P = A.f(i / A.n), mark = {};
        const c = Pix.bake(FW, FH, g => { g.translate(OX, OY); draw(g, P, mark); }, {
          pal, dither: 0.3, outline: true, rim: 0.3,
          post: g => { if (mark.eye) { const [x, y] = mark.eye; Pix.px(g, OX + x, OY + y - 1, Pal.R.eye[0], 1, 2); Pix.px(g, OX + x - 1, OY + y - 2, Pal.R.eye[0], 2, 1); } }
        });
        out[name].push({ r: c, l: Pix.flip(c), w: Pix.tint(c, '#fff') });
      }
    }
    return out;
  }
  function init() { sets.guard = bakeChar('guard'); sets.arch = bakeChar('arch'); }
  return { init, sets, FW, FH, OX, OY, GA, AA };
})();
