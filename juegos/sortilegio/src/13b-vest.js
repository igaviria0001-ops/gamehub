/* =========================================================================
   VESTIDOR DE SORTILEGIO — qué atuendos hay y cómo se ganan.
   · Cada mago tiene los suyos (2 y 6 duelos ganados con él).
   · Y hay atuendos para cualquier mago, cada vez más vistosos: se ganan con
     duelos, la Escuela, el grimorio, la Copa, cada jefe de la campaña y las
     estrellas. Los legendarios y míticos traen aura y, algunos, estela.
   El vestidor (pantalla, ceremonia y guardado) es el común de GameHub.
   ========================================================================= */
const Vestidor = (() => {
  const N3 = Camp.LEVELS.filter(L => (L.world || 1) <= 3).length; // el atuendo Prisma pide las estrellas de los tres primeros mundos: no se vuelve más difícil porque haya mundos nuevos
  const C = () => {
    const P = Progress.data, wins = P.wins || {}, camp = Store.get('camp', {});
    return { wins, ach: P.ach || {}, grim: Object.keys(P.grim || {}).filter(k => FUSIONS[k]).length, camp, stars: Camp.total(), stars3: Camp.LEVELS.reduce((a, L) => a + ((L.world || 1) <= 3 ? Camp.best(L.id) : 0), 0), total: Object.values(wins).reduce((a, b) => a + b, 0) };
  };
  const items = [];
  CHAR_ORDER.forEach((cid, i) => {
    const S = ArtMage.SKINS[cid], nm = CHARS[cid].name;
    items.push({ id: cid + '.0', slot: 'skin', char: cid, free: true, rar: 'comun', name: S[0].name, desc: `El atuendo de siempre de ${nm}.`, order: i });
    items.push({ id: cid + '.1', slot: 'skin', char: cid, rar: 'comun', name: S[1].name, how: `Gana 2 duelos con ${nm}.`, desc: `De ${nm}: por sus primeros duelos ganados.`, test: c => (c.wins[cid] || 0) >= 2, prog: c => [c.wins[cid] || 0, 2], order: i });
    items.push({ id: cid + '.2', slot: 'skin', char: cid, rar: 'raro', name: S[2].name, how: `Gana 6 duelos con ${nm}.`, desc: `De ${nm}: solo para quien lo domina.`, test: c => (c.wins[cid] || 0) >= 6, prog: c => [c.wins[cid] || 0, 6], order: i });
  });
  const U = (key, rar, how, desc, test, prog) => items.push({ id: 'u.' + key, slot: 'skin', rar, name: ArtMage.OUTFITS[key].name, how, desc, test, prog, order: 100 + items.length });
  const L = id => c => (c.camp[id] || 0) > 0;
  U('jaguar', 'raro', 'Gana 5 duelos con cualquier mago.', 'Capa de piel de jaguar con broches de oro. Para cualquier mago.', c => c.total >= 5, c => [c.total, 5]);
  U('caiman', 'raro', 'Termina la Escuela de magia.', 'Túnica de escamas de caimán que brillan al moverse.', c => !!c.ach.school);
  U('runico', 'epico', 'Descubre 14 fusiones en el grimorio.', 'Las runas del grimorio, bordadas en luz violeta que late.', c => c.grim >= 14, c => [c.grim, 14]);
  U('cristal', 'epico', 'Vence a la Madremonte (campaña, nivel 4).', 'Capa de cristal tallado que destella.', L('c4'));
  U('aurora', 'epico', 'Vence al Mohán (campaña, nivel 7).', 'Una aurora que se mueve por toda la túnica.', L('c7'));
  U('tormenta', 'epico', 'Gana una Copa del Páramo.', 'Nubes de tormenta con relámpagos, y rayos que lo rodean.', c => !!c.ach.copa);
  U('lava', 'legendario', 'Vence a Tragaluz, el jefe final del Mundo 1.', 'Roca de volcán con grietas de magma vivo. Aura de brasas y estela de fuego.', L('c10'));
  U('oro', 'legendario', 'Vence al Cóndor de Oro (Mundo 2).', 'Filigrana de oro que brilla, con corona de rayos de sol y halo.', L('c14'));
  U('fatuo', 'legendario', 'Gánale un duelo a la máquina en Maestro (sin ventaja).', 'Llamas azules que suben por la túnica. Aura de fuego fatuo y estela de escarcha.', c => !!c.ach.hard);
  U('dragon', 'legendario', 'Completa el grimorio: las 28 fusiones.', 'Escamas de jade y oro, y un dragón espíritu que lo rodea.', c => c.grim >= 28 || !!c.ach.fusion15, c => [c.grim, 28]);
  U('galaxia', 'mitico', 'Consigue 30 estrellas en la campaña.', 'Una galaxia entera en la túnica y la capa. Aura de galaxia con planetas y estela de cometa.', c => c.stars >= 30, c => [c.stars, 30]);
  U('abismo', 'mitico', 'Vence a Buziraco, el jefe final del Mundo 2.', 'Negro de agujero negro, con su disco de luz girando detrás y estela de sombra.', L('c18'));
  U('prisma', 'mitico', 'Consigue todas las estrellas de la campaña (los tres mundos).', 'Tela holográfica que cambia de color, cristales de arcoíris y estela de arcoíris.', c => c.stars3 >= N3 * 3, c => [c.stars3, N3 * 3]);
  U('yokozuna', 'raro', 'Gana un Sumo mágico 3 a 0.', 'Blanco de ceremonia con hilo de oro y una capa de olas seigaiha.', c => !!c.ach.sumo);
  U('kitsune', 'epico', 'Vence a la Kitsune (Mundo 3).', 'Piel de zorra blanca con marcas rojas, fuegos de zorro por dentro y nueve colas que se abren detrás.', L('c21'));
  U('raijin', 'legendario', 'Vence a Raijin y Fujin (Mundo 3).', 'Nubes y tomoe de oro que cruzan relámpagos. Un anillo de tambores del trueno y estela de viento.', L('c24'));
  U('sumi', 'mitico', 'Vence a Orochi y al Borrón, el final del Mundo 3.', 'Tinta viva sobre papel de arroz que corre y gotea. Detrás se pinta solo un ensō, y al caminar deja una pincelada.', L('c26'));
  const E4 = c => Camp.LEVELS.reduce((a, q) => a + (q.world === 4 ? c.camp[q.id] || 0 : 0), 0);
  U('talos', 'epico', 'Vence a Talos (Mundo 4).', 'Placas de bronce remachadas con su pátina, y la vena de icor que late. Dos aros de bronce que giran.', L('c29'));
  U('medusa', 'legendario', 'Vence a Medusa (Mundo 4).', 'Escamas verdes y oro. Nueve serpientes se abren detrás y voltean a mirar; al correr deja mármol.', L('c32'));
  U('anfora', 'legendario', 'Vence a Cronos, el final del Mundo 4.', 'Cerámica de figuras negras que CORREN alrededor de la túnica, y cascos que se rompen y se vuelven a pegar con oro.', L('c36'));
  U('icaro', 'legendario', 'Sube la escalera del Olimpo (nivel 35) con 3 estrellas.', 'Plumas y cera que gotea. Dos alas enormes con el sol detrás y estela de plumas.', c => (c.camp.c35 || 0) >= 3, c => [c.camp.c35 || 0, 3]);
  U('hilo', 'mitico', 'Consigue las 30 estrellas del Mundo 4.', 'Un cielo de constelaciones que una aguja va cosiendo con hilo de oro. Tres husos lo rodean y, al caminar, deja el hilo.', c => E4(c) >= 30, c => [E4(c), 30]);
  const SEALS = () => Object.keys(Store.get('w3seals', {})).length;
  U('estaciones', 'mitico', 'Encuentra los 8 sellos escondidos del Mundo 3.', 'La tela pasa por primavera, verano, otoño e invierno, y lo que vuela a su alrededor cambia con ella.', c => SEALS() >= 8, c => [SEALS(), 8]);

  let pickOf = p => Game.cfg.chars[p];
  const V = Vest.create({
    prefix: GAME_META.storagePrefix, title: 'Vestidor de magos',
    slots: [{ id: 'skin', name: 'Atuendos', one: 'atuendo', perChar: true }],
    items, ctx: C,
    pcolors: [PLAYER_COLORS[0].main, PLAYER_COLORS[1].main], pnames: () => ['J1', 'J2'],
    charOf: p => pickOf(p), charName: p => CHARS[pickOf(p)].name,
    preview(x, W, H, t, p, over, it, live) {
      const cid = it && it.char ? it.char : pickOf(p), sk = over.skin || V.eq(p, 'skin', cid);
      ArtMage.showcase(x, cid, W, H, t, sk);
      const Lk = ArtMage.look(cid, sk);
      if (live && Lk.trail2) { const s = H / 132, a = t * 2.1, X = W / 2 + Math.cos(a) * 46 * s, Y = H * 0.84 - 40 * s + Math.sin(a) * 15 * s; Vest.trailPush('prev', X, Y, t, 2); Vest.drawTrail(x, Lk.trail2, 'prev', 4.5 * s, t); Vest.put(x, Vest.glow('255,255,255', true), X, Y, 9 * s, 0.9); }
    },
    sound: { reveal: r => Sound.play(r === 'mitico' || r === 'legendario' ? 'gran' : 'matchWin'), open: () => Sound.play('select'), pick: () => Sound.play('select'), equip: () => Sound.play('absorb') },
  });
  // lo que se ganó antes de que existiera el vestidor queda ganado (sin ceremonia: aparece como «nuevo»)
  V.check(true);
  // los atuendos que ya tenían puestos (números de antes) pasan al vestidor
  try { const old = Game.cfg.skins || []; for (let p = 0; p < 2; p++) { const n = old[p]; if (typeof n === 'number' && n > 0 && !(V.S.eq[p] || {}).skin) V.setEq(p, 'skin', Game.cfg.chars[p] + '.' + n, Game.cfg.chars[p]); } } catch (e) { /* nada */ }
  return { V, setPick(f) { pickOf = f; } };
})();
// el menú ya existe: los atuendos puestos y el contador del botón «Vestidor»
Vestidor.setPick(p => UI.pickOf(p)); UI.syncSkins(); UI.vestBadge();
