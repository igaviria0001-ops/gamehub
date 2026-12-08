/* =========================================================================
   JEFE DEL PISO 2 · LA ESFINGE — dibujo y animaciones.
   Una sola criatura, egipcia de verdad (sin alas: esa es la griega): cuerpo
   de león de arenisca dorada, cabeza de faraón con nemes a rayas de oro y
   lapislázuli, cobra en la frente, barba postiza trenzada y ojos con kohl
   que brillan cuando hace su acertijo. En la segunda fase la arena se levanta
   y sus ojos y las grietas del cuerpo arden.
   Hojas: n (normal) y g (con brillo). Cuadro 230×170, pies en (115, 160).
   ========================================================================= */
const Esfinge = (() => {
  const FW = 230, FH = 170, OX = 115, OY = 160;
  const C = (n, i) => Pal.c(n, i);
  const lin = (g, x0, y0, x1, y1, st) => { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => gr.addColorStop(i / (st.length - 1), s)); return gr; };
  function stroke(g, pts, w, col) { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); }
  // pata de león: muslo ancho que se afina, caña, zarpa grande (far = la del otro lado, en sombra)
  function leg(g, hip, knee, paw, far, front, w0) {
    const sh = far ? 1 : 3, W = w0 || (front ? 15 : 17);
    g.fillStyle = C('sand', sh); g.beginPath(); g.moveTo(hip[0] - W * 0.7, hip[1]); g.lineTo(hip[0] + W * 0.7, hip[1]); g.lineTo(knee[0] + W * 0.42, knee[1]); g.lineTo(paw[0] + W * 0.3, paw[1] - 6); g.lineTo(paw[0] - W * 0.3, paw[1] - 6); g.lineTo(knee[0] - W * 0.42, knee[1]); g.closePath(); g.fill();
    if (!far) { g.fillStyle = C('sand', 4); g.beginPath(); g.moveTo(hip[0] - W * 0.5, hip[1]); g.lineTo(hip[0] - W * 0.1, hip[1]); g.lineTo(knee[0] - W * 0.15, knee[1]); g.lineTo(knee[0] - W * 0.38, knee[1]); g.closePath(); g.fill(); }
    g.fillStyle = C('sand', far ? 1 : 2); g.beginPath(); g.ellipse(paw[0] + 4, paw[1] - 4, 12, 5.5, 0, 0, TAU); g.fill();
    g.fillStyle = C('sand', far ? 2 : 4); g.beginPath(); g.ellipse(paw[0] + 3, paw[1] - 6, 9, 3, 0, PI, TAU); g.fill();
    g.fillStyle = C('sand', 0); for (let i = 0; i < 3; i++) g.fillRect(Math.round(paw[0] + 6 + i * 4), Math.round(paw[1] - 6), 1, 4);
    if (front && !far) { g.fillStyle = C('gold', 4); g.fillRect(Math.round(knee[0] - 7), Math.round(knee[1] + 6), 14, 3); g.fillStyle = C('lapis', 2); g.fillRect(Math.round(knee[0] - 7), Math.round(knee[1] + 7), 14, 1); } // brazalete
  }
  function draw(g, P, mark) {
    const b = P.bob || 0, ph = P.walk || 0, mv = P.move || 0, cr = P.crouch || 0, lift = P.lift || 0, head = P.head || 0, mouth = P.mouth || 0, lie = P.lie || 0, crumble = P.crumble || 0;
    g.save(); g.translate(0, -lift);
    const sw = s => Math.cos(ph + s) * 9 * mv, up = s => Math.max(0, Math.sin(ph + s)) * 5 * mv;
    const bodyY = -62 + b + cr * 12 + lie * 28, frontY = bodyY - 2 + cr * 8, L = lie ? 0.35 : 1;
    // cola con mechón
    const tw = Math.sin((P.t || 0) * TAU) * 6;
    const tail = [[-66, bodyY - 4], [-84, bodyY + 4 + tw * 0.3], [-96, bodyY - 14 + tw], [-92, bodyY - 30 + tw]];
    stroke(g, tail, 5.4, C('sand', 0)); stroke(g, tail, 3.6, C('sand', 2)); g.fillStyle = C('ochre', 1); g.beginPath(); g.ellipse(-92, bodyY - 33 + tw, 4.4, 6.4, 0.3, 0, TAU); g.fill();
    // patas del otro lado
    leg(g, [-46, bodyY + 6], [-40 + sw(PI) * 0.4, bodyY + 30 * L], [-50 + sw(PI), -2 - up(PI) - lie * 6], 1, false, 20);
    leg(g, [32, frontY + 14], [36 + sw(0) * 0.5 + cr * 6, frontY + 38 * L], [42 + sw(0) + cr * 12, -2 - up(0) - lie * 6], 1, true, 16);
    // cuerpo: anca redonda atrás, pecho hondo adelante, cintura recogida
    const body = lin(g, 0, bodyY - 30, 0, bodyY + 34, [C('sand', 4), C('sand', 3), C('sand', 3), C('sand', 1)]);
    g.fillStyle = body;
    g.beginPath(); g.ellipse(-44, bodyY + 2, 26, 24, 0, 0, TAU); g.fill(); // anca
    g.beginPath(); g.ellipse(32, frontY + 4, 27, 30, -0.1, 0, TAU); g.fill(); // pecho y hombro
    g.beginPath(); g.moveTo(-50, bodyY - 21); g.quadraticCurveTo(-8, bodyY - 26, 26, frontY - 25); g.lineTo(34, frontY + 30); g.quadraticCurveTo(0, bodyY + 12, -36, bodyY + 24); g.closePath(); g.fill(); // lomo y vientre
    // luz del lomo y sombra del vientre
    g.fillStyle = C('sand', 5); g.beginPath(); g.ellipse(-12, bodyY - 21, 30, 2.2, -0.06, 0, TAU); g.fill(); g.fillStyle = C('sand', 4); g.beginPath(); g.ellipse(-48, bodyY - 14, 13, 4, -0.4, 0, TAU); g.fill(); g.beginPath(); g.ellipse(26, frontY - 14, 12, 5, -0.3, 0, TAU); g.fill();
    // músculos del anca y costillas
    g.strokeStyle = C('sand', 2); g.lineWidth = 1; g.beginPath(); g.arc(-44, bodyY + 2, 17, -2.6, -0.2); g.stroke();
    for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(-6 + i * 9, bodyY - 6); g.quadraticCurveTo(-2 + i * 9, bodyY + 3, -8 + i * 9, bodyY + 10); g.stroke(); }
    // cartucho en el hombro
    g.fillStyle = C('gold', 4); g.beginPath(); g.roundRect(14, frontY - 10, 24, 10, 5); g.fill(); g.strokeStyle = C('ochre', 1); g.stroke();
    g.fillStyle = C('lapis', 2); for (let i = 0; i < 3; i++) g.fillRect(18 + i * 6, frontY - 7, 3, 4);
    // grietas que arden en la segunda fase (y al deshacerse)
    if (P.glow || crumble) { const gl = []; for (const [x0, y0, x1, y1] of [[-34, -16, -26, -2], [-26, -2, -30, 12], [4, -16, 10, -2], [10, -2, 6, 10], [-54, -4, -46, 10]]) { g.strokeStyle = C('sand', 0); g.lineWidth = 1.4; g.beginPath(); g.moveTo(x0, bodyY + y0); g.lineTo(x1, bodyY + y1); g.stroke(); gl.push([Math.round((x0 + x1) / 2), Math.round(bodyY + (y0 + y1) / 2), [255, 190, 80]]); } mark.glow = gl; }
    // patas de este lado
    leg(g, [-40, bodyY + 10], [-34 + sw(0) * 0.4, bodyY + 32 * L], [-44 + sw(0), -1 - up(0) - lie * 6], 0, false, 22);
    leg(g, [40, frontY + 16], [46 + sw(PI) * 0.5 + cr * 8, frontY + 40 * L], [52 + sw(PI) + cr * 14, -1 - up(PI) - lie * 6], 0, true, 18);
    // collar ancho
    g.fillStyle = C('gold', 4); g.beginPath(); g.ellipse(50, frontY - 6, 15, 20, -0.3, -1.2, 1.9); g.lineTo(50, frontY - 6); g.closePath(); g.fill();
    for (const [r, col] of [[13, C('lapis', 2)], [10, C('gold', 5)], [7, C('ochre', 2)]]) { g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.ellipse(50, frontY - 6, r, r * 1.3, -0.3, -1.1, 1.8); g.stroke(); }
    // cabeza de faraón con nemes
    g.save(); g.translate(56, frontY - 28); g.rotate(head * 0.35 - lie * 0.1); g.scale(1.3, 1.3);
    // lienzo del nemes detrás de la cabeza (cae sobre los hombros)
    g.beginPath(); g.moveTo(-18, -14); g.quadraticCurveTo(-22, 6, -16, 22); g.lineTo(-4, 22); g.lineTo(2, 4); g.lineTo(14, 2); g.lineTo(12, -22); g.quadraticCurveTo(-4, -34, -18, -14); g.closePath();
    g.fillStyle = lin(g, 0, -30, 0, 22, [C('gold', 5), C('gold', 3)]); g.fill(); g.strokeStyle = C('bronze', 0); g.lineWidth = 1; g.stroke();
    g.save(); g.clip(); g.fillStyle = C('lapis', 2); for (let y = -30; y < 24; y += 5) g.fillRect(-24, y, 40, 2); g.restore();
    // cara (de perfil, mirando a la derecha)
    g.beginPath(); g.moveTo(2, -18); g.lineTo(14, -16); g.lineTo(17, -8); g.lineTo(21, -4); g.lineTo(17, -1); g.lineTo(18, 3 + mouth * 3); g.lineTo(14, 6 + mouth * 3); g.lineTo(12, 10); g.lineTo(2, 10); g.closePath();
    g.fillStyle = lin(g, 2, -18, 20, 10, [C('sand', 5), C('sand', 4), C('sand', 3)]); g.fill(); g.strokeStyle = C('sand', 0); g.stroke();
    if (mouth > 0.2) { g.fillStyle = C('ink', 0); g.fillRect(14, 2, 4, Math.round(1 + mouth * 3)); }
    // ojo con kohl
    g.fillStyle = C('ink', 1); g.fillRect(9, -9, 8, 2); g.fillRect(15, -8, 4, 1); g.fillStyle = '#ffffff'; g.fillRect(11, -8, 3, 1);
    mark.eye = [12, -8];
    // barba postiza trenzada
    g.fillStyle = C('lapis', 2); g.fillRect(9, 10, 5, 12); g.fillStyle = C('gold', 4); for (let y = 11; y < 22; y += 3) g.fillRect(9, y, 5, 1);
    // banda de la frente y cobra (uraeus)
    g.fillStyle = C('gold', 5); g.fillRect(0, -20, 15, 3); g.fillStyle = C('gold', 6); g.fillRect(12, -27, 3, 7); g.fillStyle = C('lapis', 3); g.fillRect(12, -25, 3, 1); g.fillStyle = C('ochre', 3); g.fillRect(13, -26, 1, 1);
    g.restore();
    // pecho en sombra bajo la cabeza
    g.restore();
    // arena que cae al deshacerse
    if (crumble) { for (let i = 0; i < 30 * crumble; i++) { g.fillStyle = C('sand', 2 + (i % 4)); g.fillRect(-60 + (i * 37) % 120, -6 - (i * 13) % 20, 2, 2); } }
  }
  const ANIM = {
    idle: { n: 4, f: t => ({ bob: Math.sin(t * TAU) * 1.4, t }) },
    walk: { n: 6, f: t => ({ walk: t * TAU, move: 1, bob: -Math.abs(Math.sin(t * TAU * 2)) * 2, t }) },
    crouch: { n: 2, f: t => ({ crouch: 0.6 + t * 0.4, head: 0.3, t }) },
    leap: { n: 2, f: t => ({ lift: 22 + t * 10, walk: 1 + t, move: 1.4, head: -0.2, t }) },
    land: { n: 2, f: t => ({ crouch: 1 - t * 0.6, bob: 4 - t * 3, head: 0.25, t }) },
    breath: { n: 3, f: t => ({ head: 0.45 - t * 0.1, mouth: 0.6 + t * 0.4, crouch: 0.3, t }) },
    riddle: { n: 2, f: t => ({ head: -0.55 - t * 0.1, bob: -2, t }) },
    stun: { n: 2, f: t => ({ lie: 1, head: 0.7, bob: t, t }) },
    hurt: { n: 1, f: () => ({ head: -0.3, bob: 2 }) },
    die: { n: 3, f: t => ({ lie: 1, head: 0.9, crumble: 0.3 + t * 0.7, bob: t * 6 }) }
  };
  let sets = null;
  function init() {
    if (sets) return sets; sets = { n: {}, g: {} };
    const pal = Pal.set('sand', 'gold', 'lapis', 'ochre', 'ink', 'bronze').concat([[255, 240, 180], [255, 255, 240]]);
    for (const glow of [false, true]) { const S = glow ? sets.g : sets.n;
      for (const a in ANIM) { S[a] = []; for (let i = 0; i < ANIM[a].n; i++) { const P = Object.assign(ANIM[a].f(i / ANIM[a].n), { glow }), mark = {};
        const c = Pix.bake(FW, FH, g => { g.translate(OX, OY); draw(g, P, mark); }, { pal, dither: 0.3, outline: true, rim: 0.35,
          post: g => { for (const [x, y, col] of mark.glow || []) Pix.px(g, OX + x, OY + y, col, 2, 1); } });
        S[a].push({ r: c, l: Pix.flip(c), wr: Pix.tint(c, '#fff8e8'), wl: Pix.flip(Pix.tint(c, '#fff8e8')), eye: mark.eye }); } } }
    return sets;
  }
  // cómo se reproduce cada animación: en bucle (y a qué velocidad) o una vez en tanto tiempo
  const LOOP = { idle: 1.2, walk: 1.2, stun: 1.5, riddle: 1.5, breath: 3, leap: 2 }, DUR = { crouch: 0.7, land: 0.4, hurt: 0.2, die: 2.2 };
  return { init, FW, FH, OX, OY, ANIM, LOOP, DUR };
})();
