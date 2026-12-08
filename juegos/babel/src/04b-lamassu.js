/* =========================================================================
   JEFE DEL PISO 1 · EL LAMASSU — el guardián de piedra de la puerta despierta.
   Una sola criatura coherente: toro alado con cabeza humana, barba de
   lapislázuli vidriado (como los ladrillos de la puerta de Ishtar), tiara
   con cuernos de oro, alas de plumas largas. En la segunda mitad sus grietas
   brillan.
   Ataques (todos avisan antes):
     Embestida · baja la cabeza, raspa el suelo y carga en línea recta; si
       choca con el muro queda aturdido (momento para castigarlo).
     Pisotón · se para en dos patas y cae: anillos de choque (rodar los
       atraviesa). En la segunda mitad, dos anillos.
     Ráfaga de alas · aletea: empuja y lanza un abanico de plumas de oro.
     Sello de la puerta (segunda mitad) · círculos cuneiformes bajo los
       héroes que estallan en columnas de luz.
   ========================================================================= */
const Lamassu = (() => {
  const FW = 200, FH = 172, OX = 100, OY = 162;
  const { limb, line, ell, lin, poly } = Hero;
  const C = (n, i) => Pal.c(n, i);
  /* pata de toro: muslo grueso, caña fina, pezuña oscura con aro de oro */
  function leg(g, hip, foot, far, w) {
    const knee = [lerp(hip[0], foot[0], 0.45) + (far ? -2 : 3), lerp(hip[1], foot[1], 0.48)];
    const c0 = far ? 2 : 3, ang = Math.atan2(foot[1] - knee[1], foot[0] - knee[0]), nx = Math.sin(ang), ny = -Math.cos(ang);
    poly(g, [[hip[0] - w, hip[1]], [hip[0] + w, hip[1]], [knee[0] + w * 0.55, knee[1]], [knee[0] - w * 0.55, knee[1]]], lin(g, hip[0] - w, 0, hip[0] + w, 0, [C('lime', c0 + 1), C('lime', c0), C('lime', c0 - 1)]), C('lime', 0));
    poly(g, [[knee[0] - w * 0.5, knee[1]], [knee[0] + w * 0.5, knee[1]], [foot[0] + w * 0.38 + nx, foot[1] - 5], [foot[0] - w * 0.38, foot[1] - 5]], lin(g, knee[0] - w, 0, knee[0] + w, 0, [C('lime', c0 + 1), C('lime', c0 - 1)]), C('lime', 0));
    poly(g, [[foot[0] - w * 0.55, foot[1] - 6], [foot[0] + w * 0.6, foot[1] - 6], [foot[0] + w * 0.75 + 1, foot[1] + 0.5], [foot[0] - w * 0.65, foot[1] + 0.5]], C('stone', far ? 0 : 1), C('stone', 0));
    g.fillStyle = C('gold', far ? 2 : 4); g.fillRect(Math.round(foot[0] - w * 0.55), Math.round(foot[1] - 8), Math.round(w * 1.15), 2);
    void ny;
  }
  function draw(g, P, mark) {
    const b = P.bob || 0, rear = P.rear || 0, hd = P.head || 0, wg = P.wing || 0, ph = P.walk || 0, mv = P.move || 0, glow = P.glow;
    g.save(); g.translate(0, b);
    g.translate(-34, -12); g.rotate(-rear * 0.5); g.translate(34, 12);
    const sw = s => Math.cos(ph + s) * 9 * mv, lf = s => Math.max(0, Math.sin(ph + s)) * 5 * mv;
    wing(g, [10, -76], wg, true);
    // patas de lejos
    leg(g, [-34, -40], [-32 + sw(PI) - 4, -lf(PI)], true, 7.5);
    leg(g, [24, -40], [26 + sw(0) + 2 - rear * 8, -lf(0) - rear * 30], true, 7);
    // cola con borla de lapislázuli
    line(g, [[-48, -62], [-58, -50 + Math.sin(ph) * 3], [-60, -34 + Math.sin(ph) * 4]], 3, C('lime', 2)); ell(g, -60, -30 + Math.sin(ph) * 4, 4, 6, C('lapis', 2));
    // cuerpo de toro: pecho hondo adelante, ancas atrás
    const body = [[-50, -66], [-30, -80], [0, -82], [22, -84], [40, -74], [44, -56], [36, -38], [10, -34], [-20, -36], [-44, -40], [-52, -52]];
    g.beginPath(); g.moveTo(body[0][0], body[0][1]); for (let i = 1; i <= body.length; i++) { const p0 = body[i - 1], p1 = body[i % body.length]; g.quadraticCurveTo(p0[0], p0[1], (p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2); } g.closePath();
    g.fillStyle = lin(g, 0, -84, 0, -34, [C('lime', 5), C('lime', 4), C('lime', 3), C('lime', 1)]); g.fill(); g.strokeStyle = C('lime', 0); g.lineWidth = 1.2; g.stroke();
    // músculos y rizos tallados
    g.strokeStyle = C('lime', 2); g.lineWidth = 1; g.beginPath(); g.moveTo(24, -78); g.quadraticCurveTo(34, -60, 28, -40); g.stroke(); g.beginPath(); g.moveTo(-34, -74); g.quadraticCurveTo(-46, -58, -38, -42); g.stroke();
    for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) { const x = -30 + k * 10 + (r % 2) * 5, y = -70 + r * 9; g.beginPath(); g.arc(x, y, 2.6, 0.2, PI - 0.2); g.stroke(); }
    g.fillStyle = C('lime', 1); g.beginPath(); g.ellipse(4, -36, 30, 3, 0, 0, PI); g.fill();
    // cinta de oro y lapislázuli
    g.fillStyle = C('gold', 4); g.beginPath(); g.moveTo(-26, -80); g.quadraticCurveTo(4, -86, 30, -80); g.lineTo(30, -77); g.quadraticCurveTo(4, -83, -26, -77); g.closePath(); g.fill();
    for (let x = -22; x < 28; x += 7) { g.fillStyle = C('lapis', 3); g.fillRect(x, -82 + Math.abs(x) * 0.08, 3, 2); }
    // grietas (en la segunda mitad brillan)
    g.strokeStyle = glow ? '#ffe9a0' : C('lime', 1); g.lineWidth = glow ? 1.6 : 1;
    for (const c of [[[-18, -74], [-12, -62], [-17, -52], [-10, -40]], [[14, -80], [18, -68], [12, -58]], [[-40, -62], [-32, -54]]]) { g.beginPath(); c.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.stroke(); }
    if (glow) mark.glow = [[-12, -62, [255, 240, 180]], [17, -68, [255, 240, 180]], [-32, -54, [255, 240, 180]]];
    // patas de cerca
    leg(g, [-28, -38], [-26 + sw(0) + 2, -lf(0)], false, 8.5);
    leg(g, [30, -38], [32 + sw(PI) - rear * 6 + (P.stomp ? 5 : 0), -lf(PI) - rear * 34], false, 8);
    // cabeza humana con barba y tiara
    g.save(); g.translate(40, -76); g.rotate(hd * 0.45);
    poly(g, [[-8, 10], [0, -10], [12, -12], [16, 8], [6, 16]], lin(g, 0, -12, 0, 16, [C('lime', 4), C('lime', 2)]), C('lime', 0));
    // pelo largo en rizos detrás
    poly(g, [[0, -34], [-6, -16], [-4, 6], [6, 8], [8, -30]], lin(g, 0, -34, 0, 8, [C('lapis', 3), C('lapis', 1)]), C('lapis', 0));
    for (let r = 0; r < 5; r++) { g.fillStyle = C('lapis', 4); g.fillRect(-4, -26 + r * 6, 8, 1); }
    // rostro de perfil
    poly(g, [[6, -34], [20, -34], [24, -28], [23, -24], [27, -19], [23, -17], [24, -13], [20, -10], [8, -8]], lin(g, 6, -34, 22, -10, [C('lime', 5), C('lime', 4), C('lime', 3)]), C('lime', 0));
    g.fillStyle = C('lime', 2); g.fillRect(16, -26, 6, 1); g.fillRect(12, -20, 2, 4); // ceja y pómulo
    poly(g, [[17, -24], [22, -24], [21, -22], [17, -22]], '#2a1a10'); // ojo
    // barba larga de lapislázuli en hileras de rizos y bigote
    poly(g, [[8, -16], [24, -14], [26, 8], [22, 22], [10, 22], [6, 4]], lin(g, 0, -16, 0, 22, [C('lapis', 4), C('lapis', 3), C('lapis', 1)]), C('lapis', 0));
    for (let r = 0; r < 7; r++) for (let k = 0; k < 4; k++) { const x = 9 + k * 4 + (r % 2) * 2, y = -12 + r * 4.6; g.fillStyle = C('lapis', 5); g.fillRect(x, y, 2, 1); g.fillStyle = C('lapis', 0); g.fillRect(x, y + 1, 2, 1); }
    poly(g, [[14, -17], [27, -16], [26, -13], [14, -14]], C('lapis', 2), C('lapis', 0));
    // tiara alta de oro con cuernos y plumas
    poly(g, [[4, -34], [24, -34], [25, -54], [3, -54]], lin(g, 0, -54, 0, -34, [C('gold', 6), C('gold', 4), C('gold', 2)]), C('gold', 0));
    g.fillStyle = C('gold', 1); for (const y of [-50, -45, -40]) g.fillRect(4, y, 20, 1);
    for (const y of [-38, -43, -48]) { g.strokeStyle = C('bone', 4); g.lineWidth = 1.6; g.beginPath(); g.moveTo(23, y); g.quadraticCurveTo(33, y - 2, 31, y - 9); g.stroke(); }
    for (let x = 5; x < 24; x += 4) poly(g, [[x, -54], [x + 2, -62], [x + 4, -54]], C('gold', 5), C('gold', 1));
    mark.eye = [Math.round(40 + Math.cos(hd * 0.45) * 19 - Math.sin(hd * 0.45) * -23), Math.round(-76 + Math.sin(hd * 0.45) * 19 + Math.cos(hd * 0.45) * -23 + b)];
    g.restore();
    wing(g, [6, -78], wg, false);
    g.restore();
  }
  /* ala grande: borde de ataque curvo hacia arriba y atrás, hileras de plumas con punta de oro */
  function wing(g, base, wg, far) {
    g.save(); g.translate(base[0], base[1]); g.rotate(-wg * 0.85 + (far ? 0.1 : 0)); if (far) g.scale(0.92, 0.92);
    const c = far ? 2 : 3;
    const lead = t => [lerp(0, -72, t) + Math.sin(t * PI) * -6, -Math.sin(t * PI * 0.62) * 54 - t * 6];
    // plumas largas (las de vuelo), de la punta hacia la base
    for (let i = 12; i >= 0; i--) { const t = i / 12, p = lead(0.25 + t * 0.75), L = 26 + t * 22;
      g.save(); g.translate(p[0], p[1]); g.rotate(0.35 + t * 0.55);
      poly(g, [[-3.2, 0], [3.2, 0], [2.6, L], [0, L + 3], [-2.6, L]], lin(g, 0, 0, 0, L, [C('gold', c + 1), C('gold', c), C('gold', c - 1)]), C('gold', far ? 0 : 1));
      g.fillStyle = C('gold', far ? 3 : 5); g.fillRect(-2, L - 2, 4, 3); g.fillStyle = C('lime', c - 1); g.fillRect(0, 2, 1, L - 4); g.restore(); }
    // plumas cobertoras en hileras de escamas
    g.beginPath(); const pts = []; for (let i = 0; i <= 10; i++) pts.push(lead(i / 10)); g.moveTo(0, 0); pts.forEach(q => g.lineTo(q[0], q[1])); g.lineTo(-58, -14); g.quadraticCurveTo(-24, 6, 0, 8); g.closePath();
    g.fillStyle = lin(g, 0, -56, 0, 8, [C('lime', c + 2), C('lime', c + 1), C('lime', c)]); g.fill(); g.strokeStyle = C('lime', far ? 0 : 1); g.lineWidth = 1; g.stroke();
    g.save(); g.clip(); for (let r = 0; r < 7; r++) for (let k = 0; k < 9; k++) { const x = -6 - k * 7 - (r % 2) * 3, y = -44 + r * 7 + k * 1.2; g.strokeStyle = r === 5 ? C('lapis', 2) : C('gold', c); g.beginPath(); g.arc(x, y, 3.4, 0.3, PI - 0.3); g.stroke(); } g.restore();
    g.strokeStyle = C('gold', far ? 3 : 5); g.lineWidth = 1.6; g.beginPath(); g.moveTo(0, 0); pts.forEach(q => g.lineTo(q[0], q[1])); g.stroke();
    g.restore();
  }
  const ANIM = {
    idle: { n: 4, f: t => ({ bob: Math.sin(t * TAU) * 1.2, wing: 0.05 + Math.sin(t * TAU) * 0.04 }) },
    walk: { n: 6, f: t => ({ walk: t * TAU, move: 1, bob: -Math.abs(Math.sin(t * TAU * 2)) * 2, wing: 0.08 }) },
    wind: { n: 2, f: t => ({ head: 0.5, bob: 3, wing: -0.1, walk: t * 2, move: 0.3 }) },
    charge: { n: 4, f: t => ({ head: 0.55, walk: t * TAU, move: 1.6, bob: -Math.abs(Math.sin(t * TAU)) * 4, wing: -0.2 }) },
    rear: { n: 2, f: t => ({ rear: 0.8 + t * 0.2, head: -0.3, wing: 0.6 + t * 0.2 }) },
    slam: { n: 2, f: t => ({ rear: t * 0.1, stomp: 1, head: 0.3, bob: 4 - t * 2, wing: 0.3 }) },
    wings: { n: 3, f: t => ({ wing: [0.2, 1, -0.2][Math.floor(t * 3)], head: -0.1, bob: -2 }) },
    stun: { n: 2, f: t => ({ head: 0.8, bob: 4, wing: -0.15, walk: t * 4, move: 0.1 }) },
    hurt: { n: 1, f: () => ({ head: -0.3, bob: 2, wing: 0.2 }) },
    die: { n: 3, f: t => ({ rear: -t * 0.3, head: 0.9, bob: 8 + t * 10, wing: -0.3 - t * 0.2 }) }
  };
  let sets = null;
  function init() {
    if (sets) return sets; sets = { n: {}, g: {} };
    const pal = Pal.set('lime', 'stone', 'gold', 'lapis', 'bone').concat([[255, 240, 180], [255, 255, 240]]);
    for (const glow of [false, true]) { const S = glow ? sets.g : sets.n;
      for (const a in ANIM) { S[a] = []; for (let i = 0; i < ANIM[a].n; i++) { const P = Object.assign(ANIM[a].f(i / ANIM[a].n), { glow }), mark = {};
        const c = Pix.bake(FW, FH, g => { g.translate(OX, OY); draw(g, P, mark); }, { pal, dither: 0.3, outline: true, rim: 0.35,
          post: g => { for (const [x, y, col] of mark.glow || []) Pix.px(g, OX + x, OY + y, col, 2, 1); } });
        S[a].push({ r: c, l: Pix.flip(c), wr: Pix.tint(c, '#fff8e8'), wl: Pix.flip(Pix.tint(c, '#fff8e8')), eye: mark.eye }); } } }
    return sets;
  }
  return { init, FW, FH, OX, OY, ANIM };
})();
