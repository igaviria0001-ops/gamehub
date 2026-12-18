// BABEL: RPG de acción en equipo. Tablas desde wiki/datos/babel.json.
module.exports = (D, H) => {
  const A = [], img = n => H.img('babel/' + n);
  const OF = D.oficios; // guard, arch, alch, dancer
  const MUNDO = { babilonia: 'Babilonia', egipto: 'Egipto', angkor: 'Angkor', andes: 'los Andes', norte: 'el Norte', persia: 'Persia', cima: 'la Cima' };
  const SLOTN = { ataque: 'Golpe', especial: 'Poder', esquive: 'Paso', pareja: 'Lazo', pasivo: 'Bendición' };
  const PASIVO = { sol: '+30 % de daño a los quemados.', marea: 'Corres un 12 % más rápido.', tormenta: 'Cada 5 golpes salta un rayo.', raiz: 'Te curas poco a poco.', escarcha: 'Las criaturas cerca de ti van más lentas.', eco: 'Uno de cada cinco golpes se repite.', sombra: 'Tus críticos pegan +40 %.' };
  const PIEZA = { weapon: 'Arma', head: 'Cabeza', chest: 'Pecho', cape: 'Capa', hands: 'Guantes', feet: 'Botas', amulet: 'Amuleto' };

  A.push({
    id: '', titulo: 'BABEL', tipo: 'Portada', banner: 'shots/babel-babilonia.jpg', img: 'shots/babel-lamassu.jpg',
    resumen: 'RPG de acción para dos: suben juntos la Torre de Babel, piso por piso, cada uno una cultura del mundo, con dones, jefes y la Subida.',
    alias: ['babel', 'torre de babel'], palabras: ['rpg', 'cooperativo', 'torre', 'pixel art', 'roguelike'],
    ficha: { titulo: 'BABEL', img: 'shots/babel-lamassu.jpg', pie: 'El Lamassu, jefe del primer piso.', filas: [
      ['Tipo', 'RPG de acción en equipo, pixel art'], ['Jugadores', '1 (con la máquina) o 2 · en línea, dos celulares'], ['Oficios', Object.keys(OF).length], ['Pisos', '7: Babilonia, Egipto, Angkor, los Andes, el Norte, Persia y la Cima'], ['Patronos', `${Object.keys(D.patronos).length} dioses, ${D.duo.length} dones dúo`], ['Duelo', 'La Arena (entra al torneo)'], ['Versión', D.meta.version]] },
    cuerpo: `Dos héroes suben juntos la **Torre de Babel**. Cada piso es una cultura del mundo con sus criaturas, sus reglas y su jefe. Por el camino se ganan **dones de los dioses**, equipo pieza por pieza y amigos que se quedan a vivir en el campamento. Al vencer a cada jefe, el piso entero se suelta y **sube** como un ascensor por dentro de la torre.

> [!consejo] ¿Primera vez?
> Toca **Jugar**: la máquina maneja al otro héroe. Elige el [[guardian|Guardián]] si quieres aguantar golpes o la [[arquera|Arquera]] si prefieres pelear de lejos. Lo más importante: **rodar** te hace intocable.

## Empieza aquí

{{tarjetas grupo=Empezar}}

## Los oficios

{{tarjetas grupo=Oficios}}

## La torre

{{tarjetas grupo="La torre"}}

## Jefes

{{tarjetas grupo=Jefes}}

## Poder y equipo

{{tarjetas grupo="Poder y equipo"}}

## El campamento

{{tarjetas grupo=Campamento}}

## Modos

{{tarjetas grupo=Modos}}`,
  });

  A.push({
    id: 'como-se-juega', titulo: 'Cómo se juega BABEL', grupo: 'Empezar', tipo: 'Guía', orden: 1, img: 'shots/babel-babilonia.jpg',
    resumen: 'Atacar, especial, rodar y PAREJA: los controles, cómo se cae y se levanta al compañero y cómo se pegan críticos.',
    alias: ['controles de babel', 'cómo se juega babel'], palabras: ['teclas', 'controles', 'rodar', 'esquive', 'pareja', 'criticos', 'celular', 'levantar'],
    cuerpo: `## Controles

${H.tabla(['', 'Jugador 1', 'Jugador 2'], [['Moverse', '`W` `A` `S` `D`', 'Flechas'], ['Ataque', '`J`', '`1`'], ['Especial', '`K`', '`2`'], ['Esquive (rodar)', '`L`', '`3`'], ['Pareja', '`I`', '`0`']])}

El jugador 2 también puede usar \`,\` \`.\` \`-\` \`M\`. Cada uno entra a la partida cuando toca sus teclas.

**En el celular:** palanca a un lado y **ataque, especial, esquive y pareja** al otro. «Dos en este celular» parte la pantalla en dos.

## Pelear

- **Mantén ataque** para seguir el combo. Atacar corriendo hace un golpe en carrera.
- **Rodar** te hace **intocable** y cancela cualquier golpe: es tu mejor defensa.
- **Críticos**: por la **espalda** o **interrumpiendo** un ataque. Muchas criaturas quedan **aturdidas** al fallar o chocar: ahí todo es crítico.
- El **especial** tiene recarga (se ve en el botón).
- Los avisos rojos en el suelo marcan dónde va a caer un golpe.

## Caer y levantarse

Si un héroe cae, el otro lo **levanta** quedándose a su lado (un aro muestra cuánto falta). Si caen **los dos**, se apaga una [[llamas|llama]].

## El botón PAREJA

Sirve para todo lo que se hace de a dos: confirmar la [[lazo-y-ascension|Ascensión doble]], desatascar un torno en la Subida, pasarle la antorcha al compañero en los sótanos o sostener los espejos contra la Simurgh.

> [!consejo] Lo que más importa
> No se separen. Casi todos los jefes y dones están hechos para dos: uno distrae y el otro pega.`,
    relacionados: ['oficios', 'dones', 'llamas'],
  });

  /* oficios */
  const OFI = {
    guard: { id: 'guardian', lema: 'Aguanta adelante y cubre al otro', st: [4, 2, 2, 5], furia: 'Cae con el escudo sobre el otro.', r: 'El que aguanta: lanza, escudo y el Muro que protege también al compañero.', esp: '**Muro de escudo**: bloquea de frente y protege también al compañero que esté detrás. Se puede saltar desde el escudo.', ataque: 'Combo de tres golpes de lanza (el tercero más fuerte).', tips: ['Ponte adelante: tu Muro cubre a los dos.', 'Contra jefes que embisten, bloquea y deja que se estrellen.'] },
    arch: { id: 'arquera', lema: 'Pega desde lejos, sin dejarse tocar', st: [3, 5, 4, 2], furia: 'Andanada de seis flechas.', r: 'De lejos: tiro rápido con mira automática, flechas cargadas que atraviesan y Lluvia de flechas.', esp: '**Lluvia de flechas**: una andanada que cae sobre una zona.', ataque: 'Tiro rápido con mira automática; **mantener** carga una flecha que atraviesa. Puede **marcar** a una criatura: el compañero le pega 50 % más.', tips: ['Mantente lejos y rueda en cuanto se te acerquen.', 'En Persia, las flechas rebotan en los espejos y salen más fuertes.'] },
    alch: { id: 'alquimista', lema: 'Controla el suelo y cura', st: [3, 4, 2, 3], furia: 'Se cubre de cristal y llueven frascos.', r: 'Apoyo: frascos venenosos en arco, el Caldero que cura a los dos y un frasco que protege al compañero.', esp: '**Caldero**: un círculo alquímico que **cura a los dos** mientras están adentro.', ataque: 'Frascos en arco que dejan un **charco venenoso** y frenan. También lanza un frasco de cristal que protege al compañero de un golpe.', tips: ['Pon el Caldero justo antes del jefe o en mitad de una oleada.', 'Los charcos frenan: tíralos donde vienen las criaturas.'] },
    dancer: { id: 'danzante', lema: 'La más veloz: entra, corta y sale', st: [4, 1, 5, 2], furia: 'Salto con las dos espadas.', r: 'De cerca y rapidísima: combos con giro, Torbellino y se deja lanzar sobre un grupo.', esp: '**Torbellino**: gira como dos medialunas golpeando todo alrededor.', ataque: 'Combo rapidísimo; el tercer golpe es un **giro**. Se deja **lanzar** sobre un grupo de criaturas.', tips: ['Entra cuando una criatura falle su ataque: ahí todo es crítico.', 'Tu esquive es tu vida: rueda todo el tiempo.'] },
  };
  A.push({
    id: 'oficios', titulo: 'Los cuatro oficios', grupo: 'Oficios', tipo: 'Lista', orden: 0,
    resumen: 'Guardián, Arquera, Alquimista y Danzante: qué hace cada uno, sus armas y cuál elegir.',
    alias: ['oficios', 'clases', 'qué oficio elijo'], palabras: ['personajes', 'clases', 'mejor oficio', 'heroes', 'elegir'],
    cuerpo: `Cada oficio pelea distinto y sube de **nivel por su cuenta** (hasta ${D.maxNivel}). Cada nivel da un punto de [[talentos]].

${H.tabla(['Oficio', 'Es', 'Fuerza', 'Alcance', 'Rapidez', 'Aguante', 'Especial'], Object.entries(OF).map(([k, n]) => [`[[${OFI[k].id}|${n}]]`, OFI[k].lema, ...OFI[k].st.map(v => H.barra(v, 5)), OFI[k].esp.split(':')[0].replace(/\*\*/g, '')]))}

Armas de cada uno: ${Object.entries(OF).map(([k, n]) => `**${n}**: ${D.armas[k].join(', ')}`).join(' · ')}.

## ¿Cuál elijo?

- **Para empezar o para aguantar:** [[guardian|Guardián]].
- **Si te gusta pelear de lejos:** [[arquera|Arquera]].
- **Si tu compañero es el que pega:** [[alquimista|Alquimista]], que cura a los dos.
- **Si quieres lo más rápido y difícil:** [[danzante|Danzante]].

> [!consejo] Jugando con la máquina
> Al elegir tu oficio, la máquina toma el que mejor combina con el tuyo (y se puede cambiar).`,
  });
  Object.entries(OF).forEach(([k, n], i) => {
    const O = OFI[k], T = D.talentos[k];
    A.push({
      id: O.id, titulo: n, grupo: 'Oficios', tipo: 'Oficio', orden: i + 1, img: img(`oficio-${k}.webp`), resumen: O.r, tarjeta: O.r.split(':')[0],
      palabras: D.armas[k].concat([O.esp.split(':')[0].replace(/\*\*/g, '')]),
      ficha: { titulo: n, img: img(`oficio-${k}.webp`), pie: O.lema, filas: [['Fuerza', H.barra(O.st[0], 5)], ['Alcance', H.barra(O.st[1], 5)], ['Rapidez', H.barra(O.st[2], 5)], ['Aguante', H.barra(O.st[3], 5)], ['Especial', O.esp.split(':')[0].replace(/\*\*/g, '')], ['Furia (Arena)', O.furia.replace(/\.$/, '')], ['Armas', D.armas[k].join(', ')], ['Talentos', T.map(t => t.n).join(' / ')]] },
      cuerpo: `## Cómo pelea

- **Ataque:** ${O.ataque}
- **Especial:** ${O.esp}
- **Esquive:** rueda y queda intocable un instante.
- **Furia** (solo en [[la-arena|la Arena]]): ${O.furia}

## Armas

Hay cuatro tipos de arma para cada oficio. Se cambian en la [[forja-y-armas|forja]] o en el patio de armas.

${H.tabla(['Arma', 'Cómo pega'], D.armas[k].map((w, j) => [w, D.armasComo[k][j]]))}

## Talentos

Dos ramas de cinco puntos: **${T[0].n}** (+ ${T[0].u}) y **${T[1].n}** (+ ${T[1].u}). Ver [[talentos]].

## Consejos

${O.tips.map(t => '- ' + t).join('\n')}`,
    });
  });
  A.push({
    id: 'talentos', titulo: 'Nivel y talentos', grupo: 'Oficios', tipo: 'Mecánica', orden: 6,
    resumen: `Cada oficio sube de nivel (hasta ${D.maxNivel}) con criaturas, jefes y salas despejadas. Cada nivel da un punto para su árbol.`,
    alias: ['talentos', 'nivel del oficio', 'experiencia'], palabras: ['subir de nivel', 'puntos', 'arbol', 'xp'],
    cuerpo: `Cada oficio sube de nivel **por su cuenta** con experiencia de criaturas, jefes y salas despejadas, y lo que gana se queda en el aparato aunque la partida termine. Cada nivel da **un punto** para un árbol de dos ramas de cinco:

${H.tabla(['Oficio', 'Rama 1', 'Rama 2'], Object.entries(OF).map(([k, n]) => [n, `**${D.talentos[k][0].n}**: + ${D.talentos[k][0].u}`, `**${D.talentos[k][1].n}**: + ${D.talentos[k][1].u}`]))}

En el **patio de armas** de la maestra de armas se pueden **olvidar** los talentos (gratis) para repartirlos de nuevo.`,
  });

  /* la torre */
  A.push({
    id: 'la-torre', titulo: 'La torre: cómo es un piso', grupo: 'La torre', tipo: 'Mecánica', orden: 1, img: 'shots/babel-campamento.jpg',
    resumen: 'Cada piso es un mapa: del campamento salen puertas que dicen qué hay detrás, sala tras sala hasta el jefe.',
    alias: ['la torre', 'pisos', 'mapa de la torre', 'puertas'], palabras: ['salas', 'campamento', 'mercader', 'santuario', 'tesoro', 'trampas', 'secretas', 'premio'],
    cuerpo: `Cada piso empieza en el **campamento**. De ahí salen dos o tres **puertas**, y cada puerta dice qué hay detrás: un combate y su premio (un don, oro, vida, equipo), un mercader, un santuario, un tesoro, una trampa o un encuentro. Los caminos se abren y se cruzan hasta la **sala del jefe**.

## Lo que puede haber

- **Combate** con su premio: [[dones|don]], oro, vida o una pieza de [[equipo]].
- **Mercader**, **santuario** (una sacerdotisa), **fuente** de vida, **tesoro** y **trampas**.
- **Prisioneros** que, liberados, se quedan a vivir en el [[campamento]].
- **Grietas** que llevan a **salas secretas** y a los [[sotanos|sótanos]].
- **Eventos** al azar (un eclipse, un apostador…).
- En el campamento, el **altar de las [[maldiciones-y-pociones|maldiciones]]**.

El **mapa** (botón junto a la pausa) muestra lo importante de cada piso con su nombre.

> [!dato] Lo importante siempre toca
> La torre está hecha para que lo importante no falte por haber escogido otra puerta: el mercader, la fuente, el santuario y los prisioneros salen en todas las partidas, y lo raro no puede faltar muchas partidas seguidas.

## Las reglas de cada mundo

Cada mundo castiga al que pelea sin moverse:

${H.tabla(['Mundo', 'La regla'], [
  ['Egipto', 'Arena movediza: quedarse quieto encima hunde. Rodar te saca.'],
  ['Angkor', 'La selva atrapa: brotan raíces bajo tus pies (el suelo se agrieta antes). Rodar te suelta.'],
  ['Los Andes', 'Ráfagas de viento de lado que empujan a todos y tuercen las flechas.'],
  ['El Norte', 'El frío congela al que se queda quieto lejos del fuego. Muévete o acércate a una canasta de fuego.'],
  ['Persia', 'Columnas de espejos: las flechas rebotan y salen más fuertes.'],
  ['La Cima', 'Gravedad baja: la rodada se vuelve un salto largo y todo cae más despacio.'],
])}`,
    relacionados: ['pisos', 'la-subida', 'llamas'],
  });
  const PISOS = [
    ['Babilonia', 'Los jardines y la puerta azul de Ishtar.', 'lamassu', 'El Lamassu', 'babilonia'],
    ['Egipto', 'Salas hipóstilas con jeroglíficos y estanques de lotos.', 'esfinge', 'La Esfinge', 'egipto'],
    ['Angkor', 'Un templo jemer tragado por la selva.', 'naga', 'La Naga de siete cabezas', 'angkor'],
    ['Los Andes', 'Terrazas y puentes de soga sobre las nubes.', 'amaru', 'El Amaru', 'andes'],
    ['El Norte', 'Iglesias de madera, nieve y aurora.', 'lobo', 'El Gran Lobo', 'norte'],
    ['Persia', 'Jardines de paraíso y espejos.', 'simurgh', 'La Simurgh', 'persia'],
    ['La Cima', 'Lo más alto de la torre, entre las estrellas.', 'arquitecto', 'El Arquitecto', 'cima'],
  ];
  A.push({
    id: 'pisos', titulo: 'Los siete pisos', grupo: 'La torre', tipo: 'Lista', orden: 2,
    resumen: 'De Babilonia a la Cima: cada piso es una cultura del mundo con su jefe.',
    alias: ['los siete pisos', 'mundos de babel'], palabras: PISOS.map(p => p[0]),
    cuerpo: `${H.tabla(['Piso', 'Mundo', 'Cómo es', 'Jefe'], PISOS.map((p, i) => [i + 1, p[0], p[1], `[[${p[2]}|${p[3]}]]`]))}

Cada mundo trae sus criaturas, su paleta de colores, su música y un [[mascotas|mascota]] escondida.`,
  });

  const JEFES = {
    lamassu: ['El toro alado con cabeza de rey que cuida la puerta de Babilonia.', ['**Embiste** en línea: si choca con el muro queda aturdido y recibe críticos. Que se estrelle.', 'Se **encabrita y pisa**: salgan de las ondas.', '**Aletea**: empuja y lanza plumas.', 'A la mitad de la vida se enfurece: grietas que brillan y **sellos que estallan** bajo los héroes.'], 'Los lamassu eran estatuas gigantes de toros alados con cabeza humana que cuidaban las puertas de los palacios de Mesopotamia.'],
    esfinge: ['La guardiana de Egipto, con su acertijo.', ['**Salto**: se agacha (círculo rojo donde va a caer) y al caer suelta una onda.', '**Aliento de arena**: un cono marcado en el suelo. Rueden hacia un lado.', '**El acertijo**: muestra dos jeroglíficos y aparecen cuatro losas. **Cada uno se para en una de las dos que pidió** antes de que se acabe el tiempo: la Esfinge queda rendida y todo golpe es crítico. Si fallan, rayos de los ojos barren la sala.', 'A la mitad, el acertijo llega más seguido y con un enjambre de escarabajos.'], 'En el mito griego, la Esfinge le ponía un acertijo a quien quisiera pasar. La gran Esfinge de Guiza, en Egipto, tiene más de 4.500 años.'],
    naga: ['La serpiente de siete cabezas de Angkor.', ['El cuerpo enroscado no se puede herir: hay que **cortarle las cabezas**, cada una con su vida (la del medio, con corona, aguanta más).', '**Mordida**: una cabeza se echa atrás (los ojos brillan y una línea marca el suelo) y se lanza. Al fallar queda tendida: **críticos**.', '**Coletazo**: una ola de losas cruza la sala de punta a punta: rueden a través.', 'Con cuatro cabezas cortadas se enfurece: muerden de a dos, escupen veneno y la selva brota bajo los pies.'], 'En los templos de Angkor, las nagas de siete cabezas adornan las barandas de las calzadas.'],
    amaru: ['La serpiente de dos cabezas, fuego y hielo, que vive en una quebrada de los Andes.', ['Se pelea en una quebrada con **tres puentes de soga**.', '**Mordida**: línea de aviso; la cabeza queda tendida en la orilla y recibe críticos.', '**Aliento**: el fuego deja brasas y el hielo congela.', 'Puede **cortar un puente** (nunca el último).', 'Furioso, la orilla donde hay más héroes **arde o se viene una avalancha**: crucen.'], 'El Amaru es una serpiente mítica de los Andes, asociada al agua y al arcoíris.'],
    lobo: ['El lobo gigante del Norte, entre la ventisca.', ['La **ventisca** deja un claro alrededor de cada héroe; **juntos** el claro es más grande.', 'Ronda escondido y **caza**: sus ojos brillan en la niebla. Si los dos están **espalda con espalda**, el salto rebota y queda aturdido.', '**Aúlla**: la ventisca se cierra y salen lobos de las nieves.', 'Herido, huye a su cueva: síganle las huellas. Adentro carga en línea y se estrella contra la pared.'], 'En la mitología nórdica, el lobo Fenrir fue atado con Gleipnir, una cinta mágica que no se podía romper. Al vencerlo, Gleipnir lo vuelve a atar.'],
    simurgh: ['El ave gigante de Persia, que vuela alta y no se deja tocar.', ['En lo alto **no se le puede pegar**.', '**Plumas de fuego** (aviso redondo) y **picada** (ahí sí se le pega).', 'Hay **cuatro espejos**: con PAREJA, uno se queda junto a un espejo y lo sostiene; el espejo gira hacia ella. Con el rayo encima un rato, **se encandila y cae**: críticos.', 'Su **ventarrón** suelta los espejos de quien esté cerca.'], 'La Simurgh es un ave enorme y sabia de los mitos persas. Al vencerla, se inclina y les da su pluma.'],
    arquitecto: ['El jefe final, en la Cima.', ['Tiene un **escudo** sostenido por **cuatro pilares**: rómpanlos primero.', 'Persigue al que tiene cerca: que uno lo distraiga mientras el otro rompe pilares.', '**Golpe de vara** (aviso redondo) y **muros** que se levantan y caen hacia un lado.', 'A dos tercios y a un tercio de su vida vuelve a levantar pilares y trae **ecos** de los jefes anteriores (el Lamassu, la Naga, la Esfinge… y en la tercera fase también el Amaru, el Lobo y la Simurgh).'], 'Al vencerlo se desmorona y queda la Piedra Angular. Después viene el final de la torre.'],
  };
  PISOS.forEach(([mundo, como, id, nom, w], i) => A.push({
    id, titulo: nom, grupo: 'Jefes', tipo: 'Jefe', orden: i, img: id === 'lamassu' ? 'shots/babel-lamassu.jpg' : img(`jefe-${id}.webp`),
    resumen: `${JEFES[id][0]} Jefe del piso ${i + 1} (${mundo}).`, tarjeta: `Piso ${i + 1} · ${mundo}`,
    palabras: ['jefe', 'boss', 'como ganarle', mundo],
    ficha: { titulo: nom, img: id === 'lamassu' ? 'shots/babel-lamassu.jpg' : img(`jefe-${id}.webp`), filas: [['Piso', `${i + 1} · ${mundo}`], ['Juego de equipo', D.juegos[id] ? `${D.juegos[id].n}: ${D.juegos[id].bono}` : '—'], ['Tinte', (D.tintes.find(t => t.boss === id) || {}).n || '—'], ['Tejido', (D.tejidos.find(t => t.boss === id) || {}).n || '—']] },
    cuerpo: `${JEFES[id][0]}

## Cómo ganarle

${JEFES[id][1].map(x => '- ' + x).join('\n')}

## Qué deja

Partes para la [[forja-y-armas|forja]] y, a veces, un arma del **juego ${D.juegos[id] ? D.juegos[id].n : ''}** (${D.juegos[id] ? D.juegos[id].bono : ''}). Vencerlo **sin que nadie caiga** da su tinte en el [[telar]] y, además, una [[llamas|llama]] si no cayeron los dos contra él.

> [!historia] El mito
> ${JEFES[id][2]}`,
  }));

  A.push({
    id: 'la-subida', titulo: 'La Subida', grupo: 'La torre', tipo: 'Mecánica', orden: 3, img: 'shots/babel-subida.jpg',
    resumen: 'Vencido el jefe, el piso entero sube como un ascensor por dentro de la torre. Cada subida de la partida es distinta.',
    alias: ['la subida', 'subida', 'ascensor'], palabras: Object.values(D.subidas).map(s => s.title.toLowerCase()),
    cuerpo: `Al vencer al jefe, el suelo de su sala **se suelta y sube** por dentro de la torre mientras las criaturas saltan a la plataforma. Hay **seis clases** de subida y **en cada partida salen en un orden distinto**:

${H.tabla(['Subida', 'Qué hacer'], Object.values(D.subidas).map(s => [s.title[0] + s.title.slice(1).toLowerCase(), s.tip[0] + s.tip.slice(1).toLowerCase()]))}

Hay premios extra por hacerla perfecta: ¡ni una piedra!, ¡a toda luz!, ¡sin un rasguño!

> [!consejo]
> En los tornos hay que ir **los dos** y apretar **PAREJA**. Mientras está trabado no se sube y siguen llegando criaturas.`,
  });
  A.push({
    id: 'llamas', titulo: 'Las llamas (vidas)', grupo: 'La torre', tipo: 'Mecánica', orden: 4,
    resumen: 'La pareja lleva tres llamas. Si caen los dos, se apaga una y despiertan en el campamento. Sin llamas, la subida termina.',
    alias: ['llamas', 'vidas de babel'], palabras: ['vidas', 'morir', 'caer', 'perder', 'game over', 'atajo', 'campamento'],
    cuerpo: `## Cómo funcionan

- La pareja lleva **tres llamas** (dos en el [[ascenso-corto|ascenso corto]]).
- Si cae **uno solo**, el otro lo levanta: no pasa nada.
- Si caen **los dos**, se apaga una llama, se pierde parte del oro y **despiertan en el campamento** del piso.
- Lo ya usado (tiendas, cofres, la fuente) sigue usado. Si ya habían llegado al jefe, queda un **atajo** directo a él.
- **Sin llamas** la subida termina. La pantalla de cierre cuenta hasta dónde llegaron.

## Qué se conserva al terminar

El nivel de los [[talentos|oficios]], los [[campamento|habitantes]], las [[mascotas]], lo tejido en el [[telar]], las recetas de la forja y **la mejor pieza** de cada uno. Se puede volver a subir desde el piso 1 o desde hasta dos pisos por debajo del récord.

## Cómo se ganan llamas

- **+1** por vencer a un jefe sin haber caído los dos contra él.
- En la **fuente**: beber **o** encender una llama.
- En la **hoguera** del campamento, pagando oro (cada vez más caro).`,
  });
  A.push({
    id: 'sotanos', titulo: 'Sótanos y salas secretas', grupo: 'La torre', tipo: 'Mecánica', orden: 5,
    resumen: 'Algunas grietas llevan a salas secretas y a sótanos oscuros con una sola antorcha y un tesoro al fondo.',
    alias: ['sótanos', 'salas secretas', 'grietas', 'antorcha'], palabras: ['secreto', 'oscuridad', 'tesoro', 'escondido'],
    cuerpo: `Algunas salas tienen una **grieta** que lleva a una **sala secreta**. Algunas secretas esconden una escalera hacia abajo: el **sótano**.

- Abajo hay **oscuridad de verdad** y **una sola antorcha** (dura unos 3 minutos). Quien la lleva alumbra; se le pasa al compañero con **PAREJA**.
- Las criaturas de la sombra solo avanzan a oscuras: la luz las hace retroceder y quedan expuestas (+60 % de daño).
- Dos cuartos: en el segundo está el **tesoro**, una pieza mejor que las de arriba.
- Varias [[mascotas]] se esconden en sótanos y salas secretas.

> [!consejo]
> El [[mascotas|pichón de cóndor]] encuentra las grietas de las salas secretas.`,
  });
  A.push({
    id: 'criaturas-bravas', titulo: 'Criaturas bravas', grupo: 'La torre', tipo: 'Mecánica', orden: 6,
    resumen: 'Algunas criaturas llevan un rasgo que se ve (un aro y una señal de su color) y que cambia cómo se les pelea.',
    alias: ['criaturas bravas', 'bravas'], palabras: Object.values(D.bravas).map(r => r.n.toLowerCase()),
    cuerpo: `Cada piso pide jugar **mejor**, no solo pegar más. Las criaturas **bravas** llevan un aro y una señal de su color:

${H.tabla(['Rasgo', 'Qué hace'], Object.values(D.bravas).map(r => [r.n[0] + r.n.slice(1).toLowerCase(), r.t[0] + r.t.slice(1).toLowerCase()]))}

> [!consejo]
> A la **acorazada** se le pega por la espalda: uno la distrae de frente y el otro la rodea. A la **guía**, primero.`,
  });

  /* poder y equipo */
  A.push({
    id: 'dones', titulo: 'Dones de los Patronos', grupo: 'Poder y equipo', tipo: 'Mecánica', orden: 1,
    resumen: `Siete dioses, cinco espacios por héroe y ${D.duo.length} dones dúo que necesitan a los dos.`,
    alias: ['dones', 'patronos', 'dones dúo', 'estados'], palabras: Object.values(D.patronos).map(p => p.name).concat(D.duo.map(d => d.name), ['quemado', 'mojado', 'electrizado', 'enredado', 'congelado', 'resonante', 'maldito', 'bendicion']),
    cuerpo: `Al despejar una sala con premio **don**, salen tres dones y se reparten por turnos: **elige primero el que hizo menos daño** en esa sala.

## Los siete Patronos

Cada dios deja un **estado** en las criaturas:

${H.tabla(['Patrono', 'Estado', 'Su Bendición (pasivo)'], Object.entries(D.patronos).map(([k, p]) => [`{{chip:${p.name}:${p.col}}}`, `${p.st[0].toUpperCase() + p.st.slice(1)}: ${p.w}`, PASIVO[k]]))}

## Los cinco espacios

Cada héroe tiene cinco espacios para dones: **${D.espacios.map(s => SLOTN[s]).join('**, **')}** (ataque, especial, esquive, pareja y pasivo). Un don del Paso, por ejemplo, hace que la rodada deje un rastro del elemento.

## Reacciones

- **Mojado + rayo** = descarga en cadena.
- **Congelado + golpe fuerte** = estalla.
- **Enredado + fuego** = la enredadera arde.
- **Maldito** = recibe más daño.

## Dones dúo

Aparecen cuando entre los dos tienen dones de los dos Patronos que piden. Siempre uno deja el estado y el otro lo aprovecha:

${H.tabla(['Don dúo', 'Necesita', 'Qué hace'], D.duo.map(d => [d.name, `${D.patronos[d.a].name} + ${D.patronos[d.b].name}`, d.desc]))}

> [!consejo]
> Pónganse de acuerdo: si uno toma Marea, al otro le conviene Tormenta o Escarcha.`,
  });
  A.push({
    id: 'lazo-y-ascension', titulo: 'Lazo y Ascensión doble', grupo: 'Poder y equipo', tipo: 'Mecánica', orden: 2,
    resumen: 'La barra de Lazo se llena peleando juntos. Llena, uno pide con PAREJA y el otro confirma: la Ascensión doble.',
    alias: ['lazo', 'ascensión', 'ascensión doble'], palabras: ['pareja', 'especial doble', 'superpoder'],
    cuerpo: `Abajo en la pantalla está la barra de **LAZO**. Se llena peleando juntos. Cuando dice **«¡LAZO LISTO!»**:

1. Uno aprieta **PAREJA** para pedir la **Ascensión**.
2. El otro tiene unos segundos para confirmar con **PAREJA** (la máquina confirma sola).
3. Los dos se elevan en columnas de luz y suelta un golpe enorme con el arte de cada mundo.

> [!consejo]
> Guárdenla para el jefe o para cuando la sala esté llena.`,
  });
  A.push({
    id: 'equipo', titulo: 'Equipo', grupo: 'Poder y equipo', tipo: 'Mecánica', orden: 3,
    resumen: 'Siete piezas por héroe, cinco rarezas, un rasgo según el mundo donde salió y juegos de los jefes con bono.',
    alias: ['equipo', 'piezas', 'juegos de equipo', 'rarezas de babel'], palabras: ['armadura', 'casco', 'botas', 'capa', 'guantes', 'amuleto', 'set', 'legendaria', 'mitica', 'mochila', 'baul'],
    cuerpo: `Cada héroe arma su equipo pieza por pieza, y **se ve en el personaje**.

## Las piezas

${Object.values(PIEZA).join(', ')}. El amuleto no se dibuja: es un brillo.

## Rarezas

${D.rarezas.map(r => `{{chip:${r.n}:${r.c}}}`).join(' ')}

## Rasgos de cada mundo

Cada pieza trae el rasgo del mundo donde salió (y toma sus materiales: oro del Nilo, jade de Angkor, plata andina…):

${H.tabla(['Mundo', 'Rasgo', 'Qué hace'], Object.entries(D.rasgos).map(([w, r]) => [MUNDO[w][0].toUpperCase() + MUNDO[w].slice(1), r.n, r.t]))}

## Juegos

Varias piezas del mismo juego dan un **bono**. Cada jefe tiene el suyo y cada mundo uno más común:

${H.tabla(['Juego', 'Bono', 'De'], Object.entries(D.juegos).map(([k, s]) => [s.n[0].toUpperCase() + s.n.slice(1), s.bono, PISOS.find(p => p[2] === k) ? PISOS.find(p => p[2] === k)[3] : 'Piezas del mundo']))}

Lo que no te pones va a la **mochila** (botón junto a la pausa o \`B\`/\`N\` en el teclado) y al **baúl**.`,
    relacionados: ['forja-y-armas'],
  });
  A.push({
    id: 'forja-y-armas', titulo: 'Forja y armas', grupo: 'Poder y equipo', tipo: 'Mecánica', orden: 4,
    resumen: '16 tipos de arma (4 por oficio). La forja tiene tres mesas: fundir, mejorar y forjar.',
    alias: ['forja', 'armas', 'herrero'], palabras: D.armas ? Object.values(D.armas).flat() : [],
    cuerpo: `## La forja

El **herrero** se rescata en la torre y se queda en el campamento. Su forja tiene tres mesas:

- **Fundir**: dos armas dan un arma de **otro tipo** (no se sabe cuál). Dos piezas del mismo espacio dan una nueva con **los dos rasgos**. La rareza sí se sabe: la mejor de las dos, y si son iguales, sube una.
- **Mejorar**: pagando, y se ve antes el resultado.
- **Forjar**: piezas del juego de cada jefe, con las partes que suelta.

## Las 16 armas

${H.tabla(['Oficio', 'Arma', 'Cómo pega'], Object.entries(D.armas).flatMap(([k, ws]) => ws.map((w, j) => [OF[k], w, D.armasComo[k][j]])))}

Un arma de otro tipo va a la mochila: no reemplaza sola a la que tienes puesta. En el **patio de armas** de la maestra se puede **templar** el arma en otro tipo sin perder rareza, mejoras ni rasgos.`,
  });

  /* campamento */
  A.push({
    id: 'campamento', titulo: 'El campamento y sus habitantes', grupo: 'Campamento', tipo: 'Mecánica', orden: 1, img: 'shots/babel-campamento.jpg',
    resumen: 'Al empezar cada piso. Ahí viven los que rescataste en la torre: la tejedora, la maestra de armas, la cuidadora de bestias, el monje…',
    alias: ['campamento', 'habitantes', 'hoguera'], palabras: ['tejedora', 'maestra de armas', 'cuidadora', 'monje', 'herrero', 'mercader', 'rescatar', 'prisionero'],
    cuerpo: `Cada piso empieza en el campamento, junto al fuego. Algunas personas están **presas** en la torre: al liberarlas se quedan a vivir en el campamento **para siempre** (en ese aparato), desde la siguiente partida.

${H.tabla(['Habitante', 'Se rescata en', 'Su puesto', 'Para qué sirve'], [
  ['El herrero', 'La torre', 'La forja', 'Fundir, mejorar y forjar equipo. Ver [[forja-y-armas]].'],
  ['Mama Qori, la tejedora', 'Los Andes', 'El telar', 'Teñir la ropa y tejer la capa. Ver [[telar]].'],
  ['Gordafarid, la maestra de armas', 'Persia', 'El patio de armas', 'Templar el arma, olvidar talentos y practicar en la Arena.'],
  ['La cuidadora de bestias', 'El Norte', 'El corral', 'Cambiar de [[mascotas|mascota]].'],
  ['El monje jardinero', 'Angkor', 'El huerto de las pociones', 'Pociones para todo el piso. Ver [[maldiciones-y-pociones]].'],
])}

En el campamento también están el **altar de las maldiciones**, la **hoguera** (para encender [[llamas]] pagando oro) y el mercader.

> [!historia]
> Gordafarid es la heroína del *Shahnameh*, el gran poema persa, famosa por enfrentarse a Sohrab.`,
  });
  A.push({
    id: 'telar', titulo: 'El telar: tintes y tejidos', grupo: 'Campamento', tipo: 'Coleccionables', orden: 2,
    resumen: `${D.tintes.length} tintes y ${D.tejidos.length} tejidos para la ropa y la capa. Los mejores se ganan con los jefes, sin que nadie caiga.`,
    alias: ['telar', 'tintes', 'tejidos'], palabras: D.tintes.map(t => t.n).concat(D.tejidos.map(t => t.n), ['ropa', 'color', 'capa', 'personalizar']),
    cuerpo: `Mama Qori, la tejedora, **tiñe la ropa** de cada oficio y **teje un dibujo en la capa**. El paño de la capa sigue siendo del color del jugador (así se encuentran en la pelea).

## Tintes

${H.tabla(['Tinte', 'Qué es', 'Cómo se gana'], D.tintes.map(t => [t.n, t.d, t.base ? 'Al liberar a la tejedora' : t.boss ? `Vence a ${(PISOS.find(p => p[2] === t.boss) || [, , , t.boss])[3]} sin que nadie caiga` : t.id === 'natural' ? 'Desde el inicio' : t.id === 'purpura' ? 'A veces lo regala la Viajera' : t.id === 'oro' ? 'Completa la torre' : '—']))}

## Tejidos

${H.tabla(['Tejido', 'Qué es', 'Cómo se gana'], D.tejidos.map(t => [t.n, t.d, t.base ? 'Al liberar a la tejedora' : t.boss ? `Vence a ${(PISOS.find(p => p[2] === t.boss) || [, , , t.boss])[3]}` : t.id === 'liso' ? 'Desde el inicio' : '—']))}`,
  });
  A.push({
    id: 'mascotas', titulo: 'Mascotas', grupo: 'Campamento', tipo: 'Coleccionables', orden: 3,
    resumen: 'Seis mascotas escondidas por la torre. Cada héroe lleva una: lo sigue y ayuda un poquito.',
    alias: ['mascotas', 'mascota'], palabras: Object.values(D.mascotas).map(m => m.n),
    cuerpo: `Las mascotas duermen escondidas en sótanos, salas secretas o como premio. Al acercarte, se suman a tu colección y se van con quien la encontró. Se cambian en el **corral** de la cuidadora de bestias.

${H.tabla(['Mascota', 'Qué hace', 'Dónde está'], Object.values(D.mascotas).map(m => [m.n, m.d, m.where]))}`,
  });
  A.push({
    id: 'maldiciones-y-pociones', titulo: 'Maldiciones y pociones', grupo: 'Campamento', tipo: 'Mecánica', orden: 4,
    resumen: 'Aceptar maldiciones en el altar da más oro y mejor botín. Las pociones del monje ayudan todo el piso.',
    alias: ['maldiciones', 'pociones', 'altar'], palabras: D.maldiciones.map(m => m.n).concat(D.pociones.map(p => p.n)),
    cuerpo: `## El altar de las maldiciones

En cada campamento hay un altar con cuatro piedras. Uno toca una piedra para proponer la maldición y el otro la confirma (la máquina sola). Duran **todo el piso**. A cambio: **+25 % de oro por cada una** y mejor botín (con maldiciones puede salir equipo mítico).

${H.tabla(['Maldición', 'Qué hace'], D.maldiciones.map(m => [m.n, m.d]))}

## Las pociones del monje

En el huerto del monje jardinero (cuando ya vive en el campamento):

${H.tabla(['Poción', 'Qué hace'], D.pociones.map(p => [p.n, p.d]))}`,
  });

  /* modos */
  A.push({
    id: 'partidas', titulo: 'Partidas guardadas y álbum', grupo: 'Modos', tipo: 'Guía', orden: 1,
    resumen: 'Varias partidas a la vez, que se guardan solas. El álbum guarda fotos de la subida.',
    alias: ['partidas', 'guardar partida', 'álbum'], palabras: ['seguir', 'guardar', 'fotos', 'continuar'],
    cuerpo: `- Se pueden tener **varias partidas a la vez** (con la máquina o dos en un celular). Se guardan solas al entrar y al despejar cada sala.
- En **Partidas** se ve cada una con sus héroes y hasta qué piso llegó. Tocar ✕ dos veces borra.
- Desde la **pausa**: seguir o guardar y salir.
- Las partidas **en línea** quedan guardadas en los dos aparatos.
- El **Álbum** guarda fotos de los mejores momentos de la subida.`,
  });
  A.push({ id: 'ascenso-corto', titulo: 'Ascenso corto', grupo: 'Modos', tipo: 'Modo', orden: 2, resumen: 'Tres pisos seguidos, para un rato, empezando en cualquier piso al que ya hayan llegado.', alias: ['ascenso corto'],
    cuerpo: 'En **La torre de la semana y más**. Se empieza en un piso ya alcanzado, con lo que tendrían a esa altura, y se suben tres pisos. Lleva **dos llamas** en vez de tres. También en línea.' });
  A.push({ id: 'torre-de-la-semana', titulo: 'La torre de la semana', grupo: 'Modos', tipo: 'Modo', orden: 3, resumen: 'La misma torre y la misma maldición para todos, hasta el lunes: a ver quién llega más alto y más rápido.', alias: ['torre de la semana'],
    cuerpo: 'Cada semana hay una torre igual para todos (con su maldición). Queda la marca de cada pareja: hasta qué piso llegaron y en cuánto tiempo. Se renueva el lunes. También en línea.' });
  A.push({
    id: 'la-arena', titulo: 'La Arena', grupo: 'Modos', tipo: 'Modo', orden: 4, img: 'shots/babel-arena.jpg',
    resumen: 'El duelo uno contra uno: rondas de 60 segundos y un don para el que pierde la ronda. Es lo que entra al torneo de GameHub.',
    alias: ['la arena', 'arena de babel', 'duelo de babel'], palabras: D.arenas.map(a => a.n),
    cuerpo: `Un duelo con los cuatro oficios:

- Rondas de **60 segundos**: gana quien tumbe al otro o tenga más vida al acabarse el tiempo.
- **El que pierde la ronda elige un don** de los Patronos (si empatan, uno cada uno): la siguiente pelea ya es distinta.
- **Furia**: sube al pegar, al recibir, al bloquear y al esquivar. Llena, el botón **PAREJA** suelta la técnica del oficio: el Guardián cae con el escudo, la Arquera lanza una andanada de seis flechas, la Alquimista se cubre de cristal y llueven frascos, la Danzante salta con las dos espadas.
- **La reliquia**: dos veces por ronda suena la campana y cae algo en el centro (vida, furia o cristal). Se la lleva quien aguante ahí un instante, solo.
- **Aguante**: si recibes varios golpes seguidos, tambaleas y enseguida quedas cubierto un momento. Nadie queda atrapado sin salida.
- Al mejor de 1, 3 o 5 rondas.

Entra al [[gamehub/torneo|torneo de GameHub]] y va en línea. También se practica con la maestra de armas en el campamento (amistoso: no se gana ni se pierde nada).

## Lugares

${H.tabla(['Lugar', 'Mundo'], D.arenas.map(a => [a.n, MUNDO[a.w][0].toUpperCase() + MUNDO[a.w].slice(1)]))}

:::galeria
${D.arenas.filter(a => H.img('babel/esc-' + a.id + '.webp')).map(a => `babel/esc-${a.id}.webp | ${a.n}`).join('\n')}
:::`,
  });
  A.push({ id: 'en-linea', titulo: 'BABEL en línea', grupo: 'Modos', tipo: 'Guía', orden: 5, resumen: 'Dos celulares, cada uno con su héroe, desde la sala En línea de GameHub. La partida queda guardada en los dos.', alias: ['babel en línea'],
    cuerpo: `Desde la sala [[gamehub/en-linea|En línea]] de GameHub: **Partida nueva**, **Seguir una partida**, **La torre de la semana** o **Ascenso corto**. Cada uno elige su oficio en la sala de espera. Las pantallas de los puestos (forja, telar…) se abren en el aparato del que las usa, y los dones se eligen cada uno en su turno.

> [!consejo]
> Si uno se queda sin señal unos segundos, la máquina maneja su héroe hasta que vuelva.` });

  A.push({
    id: 'historia', titulo: 'Historia de BABEL', grupo: 'Empezar', tipo: 'Historia', orden: 3,
    resumen: 'Subir juntos la torre que quiso llegar al cielo: cada piso, una cultura del mundo; arriba, el Arquitecto.',
    alias: ['historia de babel'], palabras: ['torre de babel', 'arquitecto', 'piedra angular', 'origen'],
    sabias: ['En BABEL, al vencer a cada jefe, el piso entero se suelta y sube como un ascensor por dentro de la torre.', 'Gordafarid, la maestra de armas de BABEL, es la heroína del Shahnameh, el gran poema persa.'],
    cuerpo: `## La torre

Según el relato antiguo, los hombres quisieron construir en Babilonia una torre que llegara al cielo, y terminaron hablando lenguas distintas. En BABEL, la torre sí se construyó: cada piso guarda una cultura del mundo (Babilonia, Egipto, Angkor, los Andes, el Norte, Persia) con sus criaturas y sus guardianes, y en la **Cima** espera **el Arquitecto**. Al vencerlo se desmorona y queda la **Piedra Angular**: con ella, los sellos de los siete mundos suben al cielo y la torre queda completa.

## Cómo nació

BABEL fue el quinto juego de GameHub, en diciembre de 2026, y el primero pensado **para jugar en equipo**. Se buscó un juego tan divertido como Sortilegio pero nada parecido, y ganó la idea de un RPG de acción: subir juntos, con combate ágil, jefes que tengan sentido en su cultura y gráficos de **pixel art** detallado. Por primera vez, el celular fue lo primero.

> [!dato]
> Cada jefe es una criatura de la cultura de su piso: el Lamassu de Mesopotamia, la Esfinge de Egipto, la Naga de Angkor, el Amaru de los Andes, el Gran Lobo del Norte y la Simurgh de Persia.`,
  });
  A.push({
    id: 'consejos', titulo: 'Consejos para subir', grupo: 'Empezar', tipo: 'Guía', orden: 2,
    resumen: 'Rueda siempre, peguen por la espalda, combinen dones y no se separen.',
    alias: ['consejos de babel'], palabras: ['tips', 'trucos', 'estrategia'],
    cuerpo: `1. **Rueda.** Es intocable y cancela cualquier golpe.
2. **Por la espalda o al aturdido**: siempre crítico.
3. **Combinen dones**: uno moja (Marea) y el otro electriza (Tormenta).
4. **Lean los avisos del suelo**: casi todo se ve venir.
5. **No se separen**: el Lobo, la Esfinge y la Simurgh se ganan de a dos.
6. **Cuiden las llamas**: enciendan en la fuente si les falta una.
7. **Liberen a todos los prisioneros**: los habitantes se quedan para siempre.

> [!cuidado]
> Quedarse quieto en Egipto, Angkor o el Norte castiga: arena movediza, raíces o frío.`,
  });
  return A;
};
