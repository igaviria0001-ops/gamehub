// VÉRTIGO: carreras de combate en 3D. Tablas desde wiki/datos/vertigo.json.
module.exports = (D, H) => {
  const A = [], img = n => H.img('vertigo/' + n);
  const PIS = Object.fromEntries(D.pistas.concat(D.arenas).map(t => [t.id, t]));
  const shots = { tokio: 'shots/vertigo-tokio.jpg', santorini: 'shots/vertigo-santorini.jpg', guatape: 'shots/vertigo-guatape.jpg', egipto: 'shots/vertigo-egipto.jpg' };
  const ZONA = { town: 'pueblo', air: 'aire', water: 'agua', gap: 'abismo', elev: 'autopista elevada', ice: 'hielo' };
  const stat = v => H.barra(v, 5);

  A.push({
    id: '', titulo: 'VÉRTIGO', tipo: 'Portada', banner: 'shots/vertigo-santorini.jpg', img: 'shots/vertigo-tokio.jpg',
    resumen: 'Carreras de combate en 3D: el bólido derrapa, salta, se vuelve lancha y saca alas, por 10 pistas del mundo.',
    alias: ['vertigo', 'copa esmeralda'], palabras: ['carreras', 'carros', 'autos', 'bolidos', 'kart', 'pantalla dividida'],
    ficha: { titulo: 'VÉRTIGO', img: 'shots/vertigo-guatape.jpg', pie: 'Guatapé, la primera pista.', filas: [
      ['Tipo', 'Carreras de combate en 3D'], ['Jugadores', '1 o 2 en pantalla dividida · hasta 4 en línea'], ['Pilotos', D.pilotos.length], ['Pistas', `${D.pistas.length} + ${D.arenas.length} arenas`], ['Objetos', D.objetos.length], ['Campaña', `Vuelta al mundo: ${D.retos.length} retos`], ['Versión', D.meta.version]] },
    cuerpo: `Ocho pilotos, cada uno con el ritmo musical de su tierra, corren **la Copa Esmeralda** por pistas de todo el mundo. El bólido se transforma solo: **lancha** en el agua y **ala** después de las rampas grandes. Se gana derrapando, haciendo piruetas, cogiendo esmeraldas y usando objetos.

> [!consejo] ¿Primera vez?
> Se acelera solo: concéntrate en **sostener el derrape en las curvas** hasta que la chispa se ponga esmeralda y soltar. Después prueba la [[escuela|Escuela]].

## Empieza aquí

{{tarjetas grupo=Empezar}}

## Pilotos

{{tarjetas grupo=Pilotos}}

## Manejo y combate

{{tarjetas grupo="Manejo y combate"}}

## Pistas y arenas

{{tarjetas grupo=Pistas}}

## Modos

{{tarjetas grupo=Modos}}

## Vuelta al mundo y jefes

{{tarjetas grupo="Vuelta al mundo"}}

## Extras

{{tarjetas grupo=Extras}}`,
  });

  A.push({
    id: 'como-se-juega', titulo: 'Cómo se juega VÉRTIGO', grupo: 'Empezar', tipo: 'Guía', orden: 1, img: 'shots/vertigo-guatape.jpg',
    resumen: 'Se acelera solo: derrapa en las curvas, haz piruetas en los saltos, usa turbo y objetos.',
    alias: ['controles de vertigo'], palabras: ['teclas', 'controles', 'derrape', 'turbo', 'objeto', 'celular', 'pantalla dividida'],
    cuerpo: `## Controles

${H.tabla(['', 'Jugador 1', 'Jugador 2'], [
  ['Girar', '`A` `D`', '`←` `→`'],
  ['Arriba (con el ala: picada)', '`W`', '`↑`'],
  ['Abajo (frenar; con el ala: subir)', '`S`', '`↓`'],
  ['Derrape · piruetas', '`F` o `C`', '`K` o `1` num.'],
  ['Objeto · especial', '`G` o `V`', '`L` o `2` num.'],
  ['Turbo', '`H` o `Espacio`', '`Ñ` o `3` num.'],
])}

Las teclas se cambian en **Opciones → Teclas**.

**En el celular**, de lado. En dos jugadores cada uno es dueño de su mitad de la pantalla (el jugador 2 en espejo). Palanca donde pongas el dedo; a la derecha **DERRAPE** (el botón grande), **TURBO** y **OBJETO**.

## Lo básico

- **Se acelera solo.**
- **Derrape**: sostenlo en las curvas mientras giras. La chispa pasa de **azul** a **naranja** y a **esmeralda**; al soltar sale un turbo (más largo cuanto más color). Ver [[derrape-y-turbo]].
- **Piruetas**: en las rampas, toca el derrape con una dirección. Si aterrizas derecho ganas turbo y barra.
- **Barra Esmeralda** (4 partes): se llena con derrapes, piruetas, esmeraldas de la pista y aros. El **turbo** gasta una parte; con la barra **llena**, el botón de objeto lanza la **especial** de tu piloto.
- **Salida perfecta**: turbo justo al **¡YA!** del semáforo.

> [!consejo]
> Los objetos son mejores cuanto **más atrás** vayas. Si vas último, no te rindas: puede salir el Rayo.`,
    relacionados: ['derrape-y-turbo', 'tierra-agua-aire', 'objetos'],
  });

  A.push({
    id: 'escuela', titulo: 'Escuela', grupo: 'Empezar', tipo: 'Modo', orden: 2,
    resumen: 'Siete lecciones con medalla de oro o plata: derrape, piruetas, lancha, ala, objetos, especial y un examen.',
    alias: ['escuela de vertigo', 'lecciones'], palabras: ['tutorial', 'aprender', 'medallas'],
    cuerpo: `${H.tabla(['Lección', 'Pista', 'Qué pide'], D.lecciones.map(l => [l.name, `[[${l.track}|${PIS[l.track].name}]]`, l.goal]))}

Cada lección da medalla de **plata** u **oro** según el tiempo. Medalla en las 7 da la pintura **Escamas de caimán**; oro en 4, **Hielo tallado**; y oro en las 7, el neón **Arcoíris** ({{rareza:mitico}}).`,
  });

  A.push({
    id: 'derrape-y-turbo', titulo: 'Derrape, turbo y piruetas', grupo: 'Manejo y combate', tipo: 'Mecánica', orden: 1,
    resumen: 'El derrape tiene tres colores, cada uno con un turbo más largo. Las piruetas bien aterrizadas también dan turbo.',
    alias: ['derrape', 'turbo', 'piruetas', 'barra esmeralda'], palabras: ['drift', 'chispas', 'azul', 'naranja', 'esmeralda', 'salto', 'aterrizar', 'salida perfecta'],
    cuerpo: `## Derrape

Sostén el derrape mientras giras en una curva. La chispa cambia de color con el tiempo:

| Chispa | Turbo al soltar |
|---|---|
| {{chip:Azul:#4aa8ff}} | corto |
| {{chip:Naranja:#ff9a2a}} | medio |
| {{chip:Esmeralda:#3dffa8}} | largo |

Soltar el derrape justo antes de una pared es mejor que estrellarse con el turbo.

## Piruetas

En una rampa (o en una ola grande cuando eres lancha), **toca el derrape con una dirección** para girar en el aire. Si **aterrizas derecho**, ganas turbo y barra. Si aterrizas torcido, pierdes velocidad.

## La barra Esmeralda

Se llena con derrapes, piruetas, aros y las **esmeraldas** de la pista. Tiene 4 partes:

- El **turbo** gasta una.
- Llena, el botón de **objeto** lanza la [[pilotos|especial de tu piloto]] (si no tienes objeto).

## Salida perfecta

Toca el turbo justo cuando el semáforo dice **¡YA!** y sales con impulso.

## Rebufo

Ir pegado detrás de otro bólido te jala: es la forma de alcanzar al de adelante en las rectas.`,
  });

  A.push({
    id: 'tierra-agua-aire', titulo: 'Tierra, agua y aire', grupo: 'Manejo y combate', tipo: 'Mecánica', orden: 2,
    resumen: 'El bólido se vuelve lancha en el agua y saca alas después de las rampas grandes. En el aire, picada acelera.',
    alias: ['lancha', 'ala', 'volar en vertigo'], palabras: ['agua', 'aire', 'alas', 'olas', 'aros', 'transformacion', 'hielo', 'pueblo', 'planear'],
    cuerpo: `Cada pista mezcla tramos distintos y el bólido **se transforma solo**:

- **Tierra**: lo normal. En los **pueblos** las calles son angostas.
- **Agua**: se vuelve **lancha**. Resbala más y las **olas grandes son rampas** para piruetas.
- **Aire**: después de la rampa grande saca el **ala**. **Arriba = picada** (más rápido), **abajo = subir** (frena). Cada **aro** da turbo y barra. Si caes al agua, reapareces.
- **Hielo** (en Islandia): casi no agarra. Frena antes de las curvas.

${H.tabla(['Piloto', 'En el aire', 'En el agua'], D.pilotos.map(p => [`[[${p.id}|${p.name}]]`, `${p.air || 3} ${stat(p.air || 3)}`, `${p.water || 3} ${stat(p.water || 3)}`]))}

> [!consejo]
> En el ala, apunta a los aros: son turbo gratis. [[flamenco|Flamenco]] es el mejor en el aire y [[reggae|Reggae]] en el agua.`,
  });

  const OBJ = {
    rocket: ['Sale hacia adelante y hace girar al que golpea. Con `S` o `↓`, sale hacia atrás.', 'Siempre'],
    rocket3: ['Tres cohetes en abanico.', 'Si no vas adelante'],
    wasp: ['Persigue al que va adelante (o al jefe). Se esquiva **brincando con el derrape** justo a tiempo.', 'Si vas atrás'],
    oil: ['Deja un charco detrás: quien lo pisa resbala. Con `W` o `↑`, lo tira adelante.', 'Sobre todo adelante'],
    coco: ['Cocos que ruedan detrás (con `↑`, adelante).', 'Sobre todo adelante'],
    shield: ['12 segundos con escudo: para un golpe.', 'Siempre'],
    chile: ['Turbo picante.', 'Más si vas atrás'],
    magnet: ['Te jala hacia el de adelante un par de segundos.', 'Si vas atrás'],
    fog: ['Deja una nube detrás que tapa la vista 9 segundos.', 'Sobre todo adelante'],
    emerald: ['Llena la barra Esmeralda de una.', 'Siempre'],
    bolt: ['Golpea a todos los que van delante de ti.', 'Solo yendo de último'],
  };
  A.push({
    id: 'objetos', titulo: 'Objetos', grupo: 'Manejo y combate', tipo: 'Mecánica', orden: 3,
    resumen: 'Las cajas de cristal dan uno de 11 objetos, mejores cuanto más atrás vayas: cohetes, avispa, aceite, escudo, rayo…',
    alias: ['objetos', 'cajas', 'cohete', 'avispa', 'rayo'], palabras: D.objetos.map(o => o.name).concat(['items', 'powerups', 'cajas de cristal']),
    cuerpo: `Las **cajas de cristal** con «?» dan un objeto al azar. La ruleta mira tu puesto: **cuanto más atrás, mejores objetos**.

${H.tabla(['Objeto', 'Qué hace', 'Cuándo sale'], D.objetos.map(o => [`**${o.name}**`, (OBJ[o.id] || [''])[0], (OBJ[o.id] || ['', ''])[1]]))}

> [!consejo] Sin objeto
> Si no tienes objeto y la barra Esmeralda está llena, el mismo botón lanza la **especial** de tu piloto.

> [!cuidado]
> Si te golpean, el bólido da un trompo y pierde velocidad. El **Escudo** para un golpe y la especial de [[taiko|Taiko]] borra trampas.`,
  });

  /* pilotos */
  const PDESC = {
    cumbia: 'Equilibrada en todo: ideal para empezar.', salsa: 'Liviana, con el mejor manejo y buena en el aire.', taiko: 'Pesado y rápido: aguanta empujones.',
    freestyle: 'La velocidad más alta en recta, pero cuesta manejarlo.', country: 'El más pesado: arrolla a los demás, bueno en el agua.', reggae: 'Ágil y el rey del agua.',
    flamenco: 'Rápido, liviano y el mejor en el aire.', samba: 'La mejor aceleración: se recupera rápido de los golpes.',
  };
  A.push({
    id: 'pilotos', titulo: 'Pilotos', grupo: 'Pilotos', tipo: 'Lista', orden: 0,
    resumen: 'Los ocho pilotos, cada uno con su ritmo, su bólido, sus números y su especial.',
    alias: ['pilotos de vertigo', 'personajes de vertigo', 'especiales'], palabras: ['personajes', 'mejor piloto', 'especial', 'velocidad', 'aceleracion', 'manejo', 'peso'],
    cuerpo: `Cada piloto representa un ritmo del mundo y tiene una **especial** que se lanza con la barra Esmeralda llena.

${H.tabla(['Piloto', 'De', 'Velocidad', 'Aceleración', 'Manejo', 'Peso', 'Especial'], D.pilotos.map(p => [`[[${p.id}|${p.name}]]`, p.from, stat(p.vel), stat(p.acc), stat(p.han), stat(p.wt), p.especial.name[0] + p.especial.name.slice(1).toLowerCase()]))}

> [!dato] ¿Cuál es el mejor?
> Ninguno gana siempre: los livianos manejan mejor y aceleran más, los pesados empujan y no se dejan sacar. Para empezar, [[cumbia|Cumbia]]; si te gustan los saltos, [[salsa|Salsa]] o [[flamenco|Flamenco]]; si chocas mucho, [[country|Country]].

## Especiales

${H.tabla(['Especial', 'Piloto', 'Qué hace'], D.pilotos.map(p => [p.especial.name[0] + p.especial.name.slice(1).toLowerCase(), `[[${p.id}|${p.name}]]`, p.especial.desc]))}`,
  });
  D.pilotos.forEach((p, i) => {
    const vs = D.vest.filter(v => v.char === p.id), esp = p.especial.name[0] + p.especial.name.slice(1).toLowerCase();
    A.push({
      id: p.id, titulo: p.name, grupo: 'Pilotos', tipo: 'Piloto', orden: i + 1, img: img(`piloto-${p.id}.webp`),
      resumen: `${p.name} (${p.from}), bólido ${p.car}. ${PDESC[p.id]} Especial: ${esp}.`, tarjeta: `${p.from} · ${esp}`,
      alias: [p.car], enlazar: ['=' + p.name, p.car], palabras: [p.from, esp, p.car],
      ficha: { titulo: p.name, img: img(`piloto-${p.id}.webp`), pie: `Bólido «${p.car}»`, filas: [['De', p.from], ['Velocidad', `${p.vel} ${stat(p.vel)}`], ['Aceleración', `${p.acc} ${stat(p.acc)}`], ['Manejo', `${p.han} ${stat(p.han)}`], ['Peso', `${p.wt} ${stat(p.wt)}`], ['Aire', p.air || 3], ['Agua', p.water || 3], ['Especial', esp]] },
      cuerpo: `${PDESC[p.id]}

## Especial: ${esp}

${p.especial.desc}

## Pinturas

${H.tabla(['', 'Pintura', 'Rareza', 'Cómo se gana'], vs.map(v => [H.mini('vertigo', v.id), v.name, H.rareza(v.rar), v.free ? 'Desde el inicio' : v.how]))}

Además le sirven las [[garaje|pinturas, neones y turbos]] para cualquier piloto.`,
    });
  });

  /* pistas */
  const HIST = {
    guatape: 'Guatapé (Antioquia) es famoso por los zócalos de colores de sus casas y por la Piedra del Peñol, una roca gigante con una escalera de más de 700 escalones.',
    venecia: 'Venecia está construida sobre islas en una laguna: sus calles son canales y se recorre en góndola.',
    tokio: 'Tokio es la ciudad más grande del mundo. El puente Arcoíris cruza su bahía y se ilumina de noche.',
    halong: 'La bahía de Ha Long, en Vietnam, tiene unas 1.600 islas de piedra caliza que salen del mar.',
    canon: 'El Gran Cañón (Arizona) lo talló el río Colorado durante millones de años; tiene más de un kilómetro y medio de hondo.',
    islandia: 'Islandia tiene volcanes, glaciares y géiseres, y en invierno se ve la aurora boreal.',
    amazonas: 'El Amazonas es el río más caudaloso del mundo. En sus aguas viven los delfines rosados.',
    santorini: 'Santorini es una isla griega formada por la caldera de un volcán. Sus casas blancas y cúpulas azules cuelgan sobre el acantilado.',
    egipto: 'Las pirámides de Guiza tienen más de 4.500 años. El templo de Karnak, en Luxor, es uno de los más grandes del mundo.',
    dorado: 'La leyenda de El Dorado nació de una ceremonia muisca en la laguna de Guatavita: el cacique, cubierto de oro, ofrecía tesoros desde una balsa.',
    coliseo: 'El Coliseo de Roma tiene casi 2.000 años y en él peleaban los gladiadores.',
    uyuni: 'El Salar de Uyuni (Bolivia) es el desierto de sal más grande del mundo. Cuando llueve se vuelve un espejo del cielo.',
    totumo: 'El volcán del Totumo, cerca de Cartagena, es un volcán de lodo: la gente se baña en su cráter.',
  };
  const PDET = {
    guatape: 'El Peñol, el embalse y el pueblo de zócalos. Tiene rampa con salto sobre el abismo, tramo de aire con 5 aros (el último dorado) y tramo de agua.',
    venecia: 'Calles angostas de piedra, un puente-cresta, la plaza con campanario, un salto sobre la laguna y el Gran Canal con góndolas.',
    tokio: 'Calle de neón, **autopista elevada** con barreras, un vuelo y la bahía del puente Arcoíris. Es de noche: los bólidos llevan los faros prendidos.',
    halong: 'Dos tramos de agua entre torres de piedra y juncos de velas rojas, un arco de roca sobre la vía y un vuelo.',
    canon: 'Bajada en curvas desde la meseta, el río en lancha, subida y **el salto largo sobre la garganta** con 5 aros.',
    islandia: 'De noche bajo la aurora. Tramo de **hielo** que casi no agarra, laguna y vuelo. Los **géiseres** lanzan por el aire.',
    amazonas: 'Un túnel de selva, una cascada gigante frente al vuelo y el río con corriente, delfines rosados y palafitos.',
    santorini: 'Curvas en zigzag sobre el acantilado, el pueblo blanco, molinos y el mar.',
    egipto: 'Dunas, el Nilo con papiro, el templo de Karnak, las pirámides y la esfinge. Cada tanto llega una **tormenta de arena**.',
    dorado: 'Una laguna en un cráter, camino dorado, templos con tunjos y antorchas, un puente de oro y el gran aro del sol en el vuelo.',
  };
  A.push({
    id: 'pistas', titulo: 'Pistas', grupo: 'Pistas', tipo: 'Lista', orden: 0,
    resumen: 'Las 10 pistas, de Guatapé a El Dorado, con sus tramos de agua, aire y lo que tiene cada una.',
    alias: ['pistas de vertigo', 'circuitos'], palabras: ['mapas', 'pistas', 'lugares'],
    cuerpo: `Cada pista está en el mejor lugar del mundo para lo que tiene, con su música propia.

${H.tabla(['Pista', 'País', 'Tramos'], D.pistas.map(t => [`[[${t.id}|${t.name}]]`, t.country, t.zonas.map(z => ZONA[z] || z).join(', ')]))}

## Copas del Gran Premio

${H.tabla(['Copa', 'Pistas'], D.copas.map(c => [c.name, c.tracks.map(id => PIS[id].name).join(', ')]))}`,
  });
  D.pistas.forEach((t, i) => A.push({
    id: t.id, titulo: t.name, grupo: 'Pistas', tipo: 'Pista', orden: i + 1, img: H.img(shots[t.id] || '') || img(`esc-${t.id}.webp`),
    resumen: `${t.sub} (${t.country}). ${PDET[t.id].replace(/\*\*/g, '')}`.slice(0, 220), tarjeta: `${t.sub} · ${t.country}`,
    alias: [t.sub], palabras: [t.country],
    ficha: { titulo: t.name, img: H.img(shots[t.id] || '') || img(`esc-${t.id}.webp`), filas: [['País', t.country], ['Vueltas', t.laps], ['Tramos', t.zonas.map(z => ZONA[z] || z).join(', ')], ['Copa', D.copas.filter(c => c.id !== 'mundial' && c.tracks.includes(t.id)).map(c => c.name).join(', ')]] },
    cuerpo: `${PDET[t.id]}

${D.jefes.filter(j => j.track === t.id).map(j => `> [!cuidado] Jefe de esta pista\n> Aquí se pelea contra [[${j.id}|${j.name}]].`).join('\n\n')}

> [!historia] El lugar real
> ${HIST[t.id]}`,
  }));
  A.push({
    id: 'arenas', titulo: 'Arenas de batalla', grupo: 'Pistas', tipo: 'Lista', orden: 20,
    resumen: 'El Coliseo de Roma, el Salar de Uyuni y el Volcán del Totumo: arenas para el modo Batalla.',
    alias: ['arenas', 'coliseo', 'uyuni', 'totumo'], palabras: ['batalla', 'coliseo de roma', 'salar de uyuni', 'volcan del totumo'],
    cuerpo: `Las arenas son redondas y se usan en la [[batalla|Batalla]].

${D.arenas.map(a => `## ${a.name}\n\n${H.img('vertigo/esc-' + a.id + '.webp') ? `![${a.name}](vertigo/esc-${a.id}.webp)\n\n` : ''}*${a.sub} · ${a.country}.* ${{ coliseo: 'Gradas con público que brinca, un muro de arcos en parte en ruinas, columnas y braseros.', uyuni: 'Un espejo de sal con la isla Incahuasi y sus cactus, montículos de sal y volcanes al fondo. Aquí se pelea sin sombra.', totumo: 'Un cono de lodo con bañistas, charcos que burbujean y frenan, kioscos y canoas en la ciénaga.' }[a.id]}\n\n> [!historia] El lugar real\n> ${HIST[a.id]}`).join('\n\n')}`,
  });

  /* modos */
  const MODOS = [
    ['carrera', 'Carrera', 'Contra la máquina, hasta 6 en la parrilla. Gana quien llegue más adelante.', `Una carrera normal de 2 a 4 vueltas. La máquina completa la parrilla hasta 6 bólidos. Sus rivales pueden ser **fáciles, normales o difíciles** (Opciones). En dos jugadores, la pantalla se divide.

> [!dato]
> Cada rival de la máquina tiene su propio ritmo y comete errores: si vas primero y te equivocas, te alcanzan uno o dos, no todos.`],
    ['gran-premio', 'Gran Premio', 'Varias pistas seguidas con puntos por puesto: gana la copa quien sume más.', `Puntos por puesto en cada carrera: **10, 8, 6, 5, 4 y 3**. Hay tres copas:\n\n${H.tabla(['Copa', 'Pistas'], D.copas.map(c => [c.name, c.tracks.length + ' pistas']))}\n\nGanar la Copa Esmeralda da el neón **Oro**; la Dorada, la pintura **Filigrana de oro**; y la Gran Copa, **Agujero negro** ({{rareza:mitico}}). También va en línea.`],
    ['contrarreloj', 'Contrarreloj', 'Solo contra el reloj, sin máquina ni cajas. Guarda tu récord por pista y piloto.', 'Para aprender las pistas y bajar tiempos. Se guarda el **récord** de cada pista con cada piloto.'],
    ['mano-a-mano', 'Mano a mano', 'Solo los dos, sin máquina: el primero en ganar 2 carreras.', 'Duelo puro entre dos personas, al mejor de 3 carreras. Entra al torneo de GameHub.'],
    ['eliminacion', 'Eliminación', 'Cada 15 segundos sale el último. Gana quien dure más.', 'Hay unos segundos de gracia al comienzo y después, **cada 15 segundos, sale el último** (máquina incluida). Un aviso grande te dice si vas último.'],
    ['batalla', 'Batalla', 'En una arena con 3 corazones: embiste con turbo y usa objetos. Último en pie.', 'Cada uno tiene **3 corazones**. Se pierden con objetos y con **embestidas con turbo**. Las [[arenas]] tienen columnas sólidas y charcos que frenan. Dura 150 segundos.'],
    ['persecucion', 'Persecución', 'Juntos contra un jefe gigante que huye: los cohetes lo persiguen solos y hay que embestirlo.', `Los dos juntos contra un jefe que escapa por la pista. Los cohetes lo persiguen solos; embístelo con turbo; esquiva lo que suelta (los **círculos rojos** marcan dónde caen las balas) y recoge su botín. Cada jefe da hasta 3 estrellas.\n\n{{tarjetas grupo=Jefes}}`],
  ];
  MODOS.forEach(([id, t, r, c], i) => A.push({ id, titulo: t, grupo: 'Modos', tipo: 'Modo', orden: i + 1, resumen: r, alias: t.length >= 4 ? [t] : [], cuerpo: c }));

  /* vuelta al mundo y jefes */
  const STOP = Object.fromEntries(D.paradas.map(s => [s.id, s]));
  A.push({
    id: 'vuelta-al-mundo', titulo: 'Vuelta al mundo', grupo: 'Vuelta al mundo', tipo: 'Campaña', orden: 1,
    resumen: `La campaña: ${D.retos.length} retos por ${D.paradas.length} paradas del mundo, de uno o de dos, con 6 jefes.`,
    alias: ['vuelta al mundo', 'campaña de vertigo'], palabras: ['campaña', 'historia', 'retos', 'estrellas', 'paradas', 'mapa'],
    cuerpo: `El botón dorado de la portada abre un **mapa del mundo** con ${D.paradas.length} paradas. Cada reto da hasta **3 estrellas**, y una estrella abre la parada siguiente. Se juega de uno o de dos, y en línea.

> [!consejo]
> Hay muy pocas carreras normales: casi todos los retos son distintos (recoger cosas, huir de una tormenta, cruzar un río de troncos…). Lee bien la meta antes de salir.

## Los retos

${H.tabla(['#', 'Reto', 'Dónde', 'Tipo', 'Qué pide'], D.retos.map((r, i) => [i + 1, r.boss ? `[[${r.boss}|${r.name}]]` : r.name, STOP[r.stop] ? STOP[r.stop].name : r.stop, D.tipos[r.kind] || r.kind, r.goal]))}

## Las paradas

${H.tabla(['Parada', 'País', ''], D.paradas.map(s => [s.name, s.country, s.blurb]))}

> [!consejo] Premios
> Las estrellas abren pinturas, neones y turbos en el [[garaje]]: 24 dan **Aurora boreal**, 60 **Holográfica** y las 72, el turbo **Cometa** ({{rareza:mitico}}).`,
  });
  D.jefes.forEach((j, i) => A.push({
    id: j.id, titulo: j.name, grupo: 'Jefes', tipo: j.mini ? 'Minijefe' : 'Jefe', orden: i, img: img(`jefe-${j.id}.webp`),
    resumen: `${j.intro}. ${j.how}`, tarjeta: `${PIS[j.track].name} · ${j.mini ? 'minijefe' : 'jefe'}`,
    palabras: ['jefe', 'boss', 'como ganarle', j.short],
    ficha: { titulo: j.name, img: img(`jefe-${j.id}.webp`), filas: [['Pista', `[[${j.track}|${PIS[j.track].name}]]`], ['Tipo', j.mini ? 'Minijefe' : 'Jefe'], ['Huye en', `${j.laps} vueltas`], ['Aguante', j.hp]] },
    cuerpo: `${j.intro}.

## Cómo ganarle

${j.how}

- Los **cohetes** lo persiguen solos: úsalos todos.
- **Embístelo con turbo** cuando lo tengas cerca.
- Tienes ${j.laps === 1.5 ? 'vuelta y media' : j.laps + ' vueltas'} antes de que escape.

Sale en la [[vuelta-al-mundo|Vuelta al mundo]] y en la [[persecucion|Persecución]].`,
  }));

  A.push({
    id: 'garaje', titulo: 'Garaje', grupo: 'Extras', tipo: 'Coleccionables', orden: 1,
    resumen: 'Pinturas, neón y color del turbo para tu bólido. De Común a Mítico.',
    alias: ['garaje', 'pinturas de vertigo', 'neon'], palabras: ['skins', 'vestidor', 'personalizar', 'turbo', 'neon'],
    cuerpo: `En el **Garaje** se viste el bólido con tres cosas: **pintura**, **neón** (las luces de abajo) y el color del **turbo**. Hay un estudio en 3D para verlo de todos lados. Funciona como el [[gamehub/vestidor|vestidor]] de GameHub.

## Pinturas para cualquier piloto

${H.tabla(['', 'Pintura', 'Rareza', 'Cómo se gana'], D.vest.filter(v => v.slot === 'paint' && !v.char).map(v => [H.mini('vertigo', v.id), v.name, H.rareza(v.rar), v.how]))}

## Neones

${H.tabla(['Neón', 'Rareza', 'Cómo se gana'], D.vest.filter(v => v.slot === 'neon').map(v => [v.name, H.rareza(v.rar), v.how || 'Desde el inicio']))}

## Turbos

${H.tabla(['Turbo', 'Rareza', 'Cómo se gana'], D.vest.filter(v => v.slot === 'turbo').map(v => [v.name, H.rareza(v.rar), v.how || 'Desde el inicio']))}

Cada piloto tiene además su **Edición inversa** (2 carreras ganadas con él) y **Fibra de carbono** (6).`,
  });

  A.push({
    id: 'historia', titulo: 'Historia de VÉRTIGO', grupo: 'Extras', tipo: 'Historia', orden: 2,
    resumen: 'Iba a correrse solo por Colombia; terminó dando la vuelta al mundo.',
    alias: ['historia de vertigo'], palabras: ['origen', 'copa esmeralda', 'ritmos'],
    sabias: ['En VÉRTIGO cada piloto lleva el nombre de un ritmo del mundo: cumbia, salsa, taiko, freestyle, country, reggae, flamenco y samba.', 'La primera versión de VÉRTIGO iba a tener todas sus pistas en Colombia. Se cambió para buscar el mejor lugar del mundo para cada una.'],
    cuerpo: `## La Copa Esmeralda

En VÉRTIGO, ocho pilotos de distintos rincones del mundo compiten por la **Copa Esmeralda**, y cada uno corre al ritmo de su música: la **cumbia** de Colombia, la **salsa** de Cuba, el **taiko** de Japón, el **freestyle** de Nueva York, el **country** de Texas, el **reggae** de Jamaica, el **flamenco** de España y la **samba** de Brasil. La [[vuelta-al-mundo|Vuelta al mundo]] los lleva de Guatapé a Islandia, persiguiendo trenes de oro, galeones a vapor y un cóndor de hierro.

## Cómo nació

Fue el cuarto juego de GameHub y el primero en 3D. La idea: que el mismo bólido corriera por **tierra, agua y aire** en una sola vuelta. Al principio los pilotos tenían nombres de ritmos colombianos y las diez pistas iban a ser en Colombia; se cambió para que cada pista estuviera **en el mejor lugar del mundo** para lo que tiene, y Colombia quedó donde encaja perfecto: Guatapé, El Dorado y el volcán del Totumo.

> [!dato]
> La música de cada pista está hecha con código y tiene su estilo: cumbia con guacharaca en Guatapé, tarantela en Venecia, synthwave en Tokio, western en el Gran Cañón.`,
  });

  A.push({
    id: 'consejos', titulo: 'Consejos para ganar', grupo: 'Empezar', tipo: 'Guía', orden: 3,
    resumen: 'Derrapa hasta el esmeralda, aterriza derecho, guarda un objeto de defensa y usa la especial en el momento justo.',
    alias: ['consejos de vertigo'], palabras: ['tips', 'trucos', 'estrategia', 'mejorar'],
    cuerpo: `1. **Derrapa en todas las curvas** y suelta en esmeralda: es la mayor fuente de velocidad.
2. **Aterriza derecho.** Una pirueta mal aterrizada cuesta más de lo que da.
3. **Pasa por los aros** en el aire y coge las **esmeraldas**: llenan la barra.
4. **Guarda un escudo o un cohete hacia atrás** cuando vas primero.
5. **La especial** sirve más en el lugar justo: Flamenco en un salto, Reggae antes del agua, Country cuando te van a encerrar.
6. **Salida perfecta**: turbo justo al ¡YA!

> [!cuidado]
> En el hielo de Islandia el derrape casi no agarra: frena antes de la curva, no en ella.`,
  });
  return A;
};
