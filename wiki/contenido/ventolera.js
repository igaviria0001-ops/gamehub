// Ventolera: duelo de alas de chorro. Tablas desde wiki/datos/ventolera.json.
module.exports = (D, H) => {
  const A = [], img = n => H.img('ventolera/' + n);
  const P = Object.fromEntries(D.pilotos.map(p => [p.id, p]));
  const keyName = k => ({ Space: 'Espacio', ShiftLeft: 'Shift izq.', ControlRight: 'Ctrl der.', AltRight: 'Alt Gr', Enter: 'Enter', NumpadEnter: 'Enter num.', Semicolon: 'Ñ', NumpadAdd: '+ num.', NumpadDecimal: '. num.', Numpad0: '0 num.', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' }[k] || k.replace(/^Key/, '').replace(/^Numpad/, '') + (/^Numpad/.test(k) ? ' num.' : ''));
  const keys = (j, a) => (D.teclas[j][a] || []).slice(0, 2).map(k => '`' + keyName(k) + '`').join(' o ');
  const shots = { cocora: 'shots/vento-cocora.jpg', medellin: 'shots/vento-medellin.jpg', cartagena: 'shots/vento-cartagena.jpg', capadocia: 'shots/vento-capadocia.jpg' };
  const modo = id => (D.modos[id] || {}).name || id;

  A.push({
    id: '', titulo: 'Ventolera', tipo: 'Portada', banner: 'shots/vento-capadocia.jpg', img: 'shots/vento-medellin.jpg',
    resumen: 'Duelo de pilotos con alas de chorro: persecuciones, ráfagas, misiles que se esquivan con un tonel, bengalas y maniobras de película.',
    palabras: ['jetman', 'alas', 'aviones', 'pajaros', 'combate aereo'],
    ficha: { titulo: 'Ventolera', img: 'shots/vento-cartagena.jpg', pie: 'Cartagena al atardecer, con el galeón pirata.', filas: [
      ['Tipo', 'Combate aéreo en 2D'], ['Jugadores', '1 o 2 en un aparato · hasta 4 en línea'], ['Pilotos', D.pilotos.length], ['Escenarios', D.escenarios.length], ['Modos', 'Duelo, Blancos, Maletín, Carrera, Copa, Jefe'], ['Travesía', `${D.etapas.length} etapas, de uno o de dos`], ['Versión', D.meta.version]] },
    cuerpo: `Dos pilotos con **alas de chorro** se persiguen entre palmas de cera, rascacielos, galeones y globos. Apuntas y el ala gira, pero **la inercia sigue**: derrapas, vuelas de espaldas, frenas en seco. Se pelea con ráfagas y **misiles** que se esquivan con un **tonel**, y las maniobras llenan la **Adrenalina** hasta el Modo leyenda.

> [!consejo] ¿Primera vez?
> Haz la [[escuela-de-vuelo|Escuela de vuelo]]: nueve lecciones cortas. Lo que más cuesta al principio es entender que **el turbo empuja hacia donde apuntas**: si vienes cayendo, apunta arriba y dale turbo.

## Empieza aquí

{{tarjetas grupo=Empezar}}

## Pilotos

{{tarjetas grupo=Pilotos}}

## Volar y pelear

{{tarjetas grupo="Volar y pelear"}}

## Escenarios

{{tarjetas grupo=Escenarios}}

## Modos

{{tarjetas grupo=Modos}}

## Extras

{{tarjetas grupo=Extras}}`,
  });

  A.push({
    id: 'como-se-juega', titulo: 'Cómo se juega Ventolera', grupo: 'Empezar', tipo: 'Guía', orden: 1, img: 'shots/vento-cocora.jpg',
    resumen: 'Apuntar, turbo, ráfaga, misil y tonel: los controles y las reglas básicas del vuelo.',
    alias: ['controles de ventolera'], palabras: ['teclas', 'controles', 'apuntar', 'turbo', 'misil', 'tonel', 'celular', 'palanca'],
    cuerpo: `## Controles

${H.tabla(['', 'Jugador 1', 'Jugador 2'], [
  ['Apuntar', '`W` `A` `S` `D`', '`I` `J` `K` `L` o flechas'],
  ['Ráfaga (mantener)', keys(0, 'fire'), keys(1, 'fire')],
  ['Turbo', keys(0, 'boost'), keys(1, 'boost')],
  ['Misil', keys(0, 'missile'), keys(1, 'missile')],
  ['Tonel', keys(0, 'roll'), keys(1, 'roll')],
])}

Tocar dos veces una dirección también hace un tonel (se puede apagar). Todo se cambia en **Opciones → Teclas**.

**En el celular:** pon el dedo en tu lado y arrastra para apuntar (la palanca aparece donde tocas). Al otro lado están ráfaga, turbo y misil. Tonel: toca dos veces y arrastra.

## Las reglas del vuelo

- **Apuntas y el ala gira hacia allá**, pero la velocidad no cambia de golpe. Eso permite [[maniobras|derrapar, volar de espaldas o frenar en seco]].
- **Picar acelera, subir frena.** Sin velocidad pierdes sustentación y caes.
- **El turbo empuja hacia donde apuntas**, incluso hacia arriba como cohete. Se gasta; volar **rasante** (muy bajo) lo recarga.
- El suelo, las copas de las palmas y los edificios **duelen**. Las copas y las azoteas se pueden usar para posarse.

> [!consejo] Si te estás cayendo
> No luches con la nariz hacia abajo: **apunta arriba y dale turbo**. Sales en vertical en menos de medio segundo.

## Cómo se gana

En el [[duelo]], gana la ronda el último en el aire. Tu blindaje se **repara solo hasta 70 %** si pasas 5 segundos sin recibir daño (la barra parpadea en verde).`,
    relacionados: ['escuela-de-vuelo', 'maniobras', 'armas'],
  });

  A.push({
    id: 'escuela-de-vuelo', titulo: 'Escuela de vuelo', grupo: 'Empezar', tipo: 'Modo', orden: 2,
    resumen: 'Nueve lecciones: apuntar, turbo, ráfaga, cobra, derrape, tonel, misil y rasante. Terminarla da la pintura Escamas de caimán.',
    alias: ['escuela de vuelo', 'escuela', 'tutorial de ventolera'], palabras: ['aprender', 'lecciones', 'tutorial'],
    cuerpo: `La escuela está en la portada (con la insignia **«¡empieza aquí!»** hasta que la abres). Cada lección se pasa en segundos:

1. **Apuntar**: el ala gira hacia donde apuntas. Pasa por 4 aros.
2. **Turbo**: el turbo empuja hacia donde apuntas; aunque vengas cayendo, apunta arriba y subes como cohete.
3. **Ráfaga**: mantén disparar y revienta 5 globos (si el arma se recalienta, espera).
4. **Cobra**: con buena velocidad, apunta de golpe hacia arriba un instante para frenar en seco.
5. **Derrape**: el cuerpo gira pero la inercia sigue. Revienta globos volando de espaldas.
6. **Tonel**: esquiva el misil de un dron con un tonel.
7. **Misil**: mantén al dron en la mira hasta fijarlo y dispara.
8. **Rasante**: vuela muy bajo para recargar el turbo.
9. **¡Listo, piloto!**

En la pausa hay **Saltar lección**. Terminarla da el logro **Piloto graduado** y la pintura **Escamas de caimán** ({{rareza:raro}}).`,
  });

  A.push({
    id: 'maniobras', titulo: 'Maniobras y Adrenalina', grupo: 'Volar y pelear', tipo: 'Mecánica', orden: 1,
    resumen: 'Derrape, cobra, rizo, martillo, rasante… cada maniobra distinta llena la Adrenalina; llena, entras en Modo leyenda.',
    alias: ['maniobras', 'adrenalina', 'modo leyenda', 'trucos'], palabras: ['derrape', 'cobra', 'rizo', 'martillo', 'rasante', 'rebufo', 'tonel', 'bum sonico', 'leyenda', 'cadena'],
    sabias: ['En Ventolera, repetir la misma maniobra llena menos la Adrenalina: el juego premia la variedad.'],
    cuerpo: `Cada maniobra con nombre llena un poco la barra de **Adrenalina**. **Repetir la misma vale menos**: el juego premia variar.

## Modo leyenda

Con la barra llena entras en **Modo leyenda** durante **7 segundos**: turbo sin fin, el arma casi no se recalienta, las balas pegan más y ganas un misil. Entrar 5 veces da la pintura **Dorada** para cada piloto.

## Las maniobras

${H.tabla(['Maniobra', 'Cómo se hace', 'Adrenalina'], [
  ['Derrape', 'Apunta a un lado sin frenar: el cuerpo gira y la inercia te sigue llevando.', 'derrape'],
  ['Tiro de espaldas', 'Pega un disparo volando en una dirección y mirando hacia otra.', 'espaldas'],
  ['Cobra', 'Con buena velocidad, apunta de golpe arriba un instante: frenas en seco y el perseguidor se pasa.', 'cobra'],
  ['Rizo', 'Una vuelta completa en menos de 4 segundos.', 'rizo'],
  ['Martillo', 'Sube en vertical hasta quedarte sin velocidad y cae de nariz.', 'martillo'],
  ['Rasante', 'Vuela muy cerca del suelo un momento (además recarga el turbo).', 'rasante'],
  ['Al límite', 'Pasa rapidísimo a un pelo de una copa o de un edificio.', 'limite'],
  ['Por un pelo', 'Que una bala o un misil te pase rozando.', 'pelo'],
  ['Rebufo', 'Vuela en la estela del otro (gastas menos y vas más rápido).', 'rebufo'],
  ['Cohete', 'Sube en vertical con turbo a toda máquina.', 'flotar'],
  ['Tonel', 'Esquiva algo con un tonel.', 'tonel'],
  ['Misil derribado', 'Revienta un misil a balazos.', 'misil'],
  ['Bum sónico', 'Rompe la barrera del sonido (velocidad muy alta).', 'sonico'],
].map(([n, c, k]) => [n, c, H.barra((D.trucos[k] || { pts: 0 }).pts, 0.3)]))}

### Maniobras de cada escenario

${H.tabla(['Maniobra', 'Dónde', 'Cómo'], [
  ['Bajo el metro', '[[medellin|Medellín]]', 'Pasa por debajo del viaducto.'],
  ['Por el callejón', 'Medellín y Bogotá', 'Pasa entre dos torres por debajo de sus azoteas.'],
  ['Entre cabinas', 'Medellín', 'Pasa rozando una cabina del metrocable.'],
  ['Bajo la torre', 'Medellín y Bogotá', 'Pasa bajo una torre, entre sus columnas.'],
  ['Bala de cañón al aire', '[[cartagena|Cartagena]]', 'Revienta en el aire una bala de cañón.'],
  ['Vigía', 'Cartagena', 'Pósate en la cofa del galeón.'],
  ['Abordaje', 'Cartagena', 'Pósate en la cubierta del galeón.'],
  ['Bajo el reloj', 'Cartagena', 'Pasa por debajo del arco de la Torre del Reloj.'],
])}

> [!consejo] La cadena
> Encadenar **5 maniobras distintas** seguidas da el logro **Cadena de cinco** y la estela **Escarcha**.`,
  });

  A.push({
    id: 'armas', titulo: 'Armas: ráfaga, misiles, bengalas y tonel', grupo: 'Volar y pelear', tipo: 'Mecánica', orden: 2,
    resumen: 'La ráfaga se recalienta, el misil hay que fijarlo, las bengalas salen solas y el tonel te hace intocable.',
    alias: ['armas', 'ráfaga', 'misiles', 'misil', 'bengalas', 'bengala', 'tonel'], palabras: ['disparar', 'fijar', 'esquivar misil', 'recalienta', 'flares', 'calor'],
    cuerpo: `## Ráfaga

Mantén disparar. El arma **se recalienta**: si se pasa, deja de disparar un momento. Volar rasante la enfría más rápido. Para las personas hay una **ayuda de puntería** suave: si el rival está casi en la mira, las balas se tuercen un poco hacia donde va a estar.

## Misiles

1. Mantén al rival **en la mira** hasta que los corchetes se cierren y diga **FIJADO** (menos de un segundo).
2. Dispara: el misil lo persigue.
3. Necesitas **línea de vista**: si se esconde detrás de una torre, se corta la mira.

Para **esquivar un misil**: un **tonel** a tiempo (cuando está a unos 70–250 px), pasar entre palmas y edificios para que se estrelle, o reventarlo a balazos.

## Bengalas

Las estrellitas junto a tus misiles. **Salen solas**: no hay que oprimir nada. Cuando un misil fijado viene a pegarte, salen disparadas hacia él y **casi siempre lo engañan**. Empiezas cada ronda con **1**, y las cajas naranjas dan **2 más**.

> [!dato] ¿Por qué a veces el misil igual pega?
> Cada misil cercano sigue a las bengalas 7 de cada 10 veces. Las bengalas ayudan mucho, pero no son invencibles: el tonel sigue siendo la mejor defensa.

## Tonel

Un giro rapidísimo (un tercio de segundo): mientras dura, **balas y misiles te atraviesan**. Gasta un poquito de turbo y hay que esperar un segundo para repetirlo.

## Cajas del cielo

Caen cajas en paracaídas. Se recogen volando a través:

${H.tabla(['Caja', 'Qué da'], Object.entries(D.cajas).map(([k, c]) => [c.split(/[:(]/)[0].trim(), ({ misiles: 'Dos misiles más.', reparar: 'Recupera parte del blindaje.', bengalas: 'Dos bengalas más (salen solas).', escudo: 'Un escudo que aguanta golpes un rato.', rafaga: 'Dispara el doble un rato.', cohete: '7 segundos de turbo sin fin y más empuje.' })[k] || c]))}

## Choques

Chocar con el otro piloto hace daño a los dos (con tope). En el [[maletin|Maletín]], embestir le roba el maletín.`,
    relacionados: ['maniobras', 'pilotos'],
  });

  /* pilotos */
  const DESC = {
    guacamaya: ['La equilibrada', 'Buen blindaje, buena agilidad y una ráfaga rápida. Sirve para todo y es la mejor para aprender.'],
    colibri: ['La más rápida', 'La más chica, ligera y ágil, y la que más rápido dispara. A cambio tiene el menor blindaje: no dejes que te encierren.'],
    tucan: ['El de doble cañón', 'Dispara dos balas a la vez, más despacio, y aguanta bien. Mejor de cerca.'],
    condor: ['El tanque', 'El más blindado, con el misil más fuerte y balas de más daño. Es grande y pesado (más fácil de pegarle) y planea.'],
  };
  A.push({
    id: 'pilotos', titulo: 'Pilotos', grupo: 'Pilotos', tipo: 'Lista', orden: 0,
    resumen: 'Guacamaya, Colibrí, Tucán y Cóndor: blindaje, velocidad, ráfaga y misil de cada uno.',
    alias: ['pilotos de ventolera', 'personajes de ventolera'], palabras: ['personajes', 'mejor piloto', 'blindaje', 'vida', 'comparar'],
    cuerpo: `Cada piloto lleva el nombre de un pájaro de Colombia y su ala va pintada con sus colores. El casco es del color del jugador.

${H.tabla(['Piloto', 'Es', 'Blindaje', 'Velocidad', 'Ráfaga', 'Misil'], D.pilotos.map(p => [`[[${p.id}|${p.name}]]`, DESC[p.id][0], `${p.hp} ${H.barra(p.hp, 560)}`, `${p.cruise} ${H.barra(p.cruise - 450, 160)}`, `${p.gun.rate}/s × ${p.gun.dmg}${p.gun.barrels > 1 ? ' (2 cañones)' : ''}`, p.missile.dmg]))}

> [!dato] ¿Cuál es el mejor?
> Están nivelados para que cada uno gane entre 40 y 60 % de las rondas en los cinco escenarios. Antes el Colibrí ganaba casi siempre y el Cóndor casi nunca; se ajustaron en noviembre de 2026.`,
  });
  D.pilotos.forEach((p, i) => {
    const vs = D.vest.filter(v => v.char === p.id);
    A.push({
      id: p.id, titulo: p.name, grupo: 'Pilotos', tipo: 'Piloto', orden: i + 1, img: img(`piloto-${p.id}.webp`),
      resumen: `${DESC[p.id][0]}: ${DESC[p.id][1]}`, tarjeta: DESC[p.id][0],
      ficha: { titulo: p.name, img: img(`piloto-${p.id}.webp`), filas: [['Blindaje', p.hp], ['Velocidad', p.cruise], ['Peso', p.mass], ['Ráfaga', `${p.gun.rate} balas/s · ${p.gun.dmg} de daño${p.gun.barrels > 1 ? ' · doble cañón' : ''}`], ['Misil', `${p.missile.dmg} de daño`], ['Planea', p.glide ? 'Sí' : 'No']] },
      cuerpo: `${DESC[p.id][1]}

## Pinturas

${H.tabla(['', 'Pintura', 'Rareza', 'Cómo se gana'], vs.map(v => [H.mini('ventolera', v.id), v.name, H.rareza(v.rar), v.free ? 'Desde el inicio' : v.how]))}

Además le sirven las [[hangar|pinturas para cualquier piloto]].`,
    });
  });

  /* escenarios */
  const ESC = {
    cocora: { r: 'Amanecer entre las palmas de cera más altas del mundo, con el nevado al fondo.', c: ['Las **copas** de las palmas estorban (y en ellas te puedes posar); los troncos son decorado.', 'Viento en los bordes del mapa.'], h: 'El Valle de Cocora, en el Quindío (Colombia), es el hogar de la palma de cera, el árbol nacional de Colombia: puede pasar de 50 metros de alto.' },
    medellin: { r: 'Noche entre torres, el metro elevado, el metrocable y el río.', c: ['Seis torres sobre **columnas**: la calle de abajo es un corredor.', 'El **tren** va y viene por el viaducto y las **cabinas del metrocable** son sólidas.', 'Esconderse tras una torre corta la mira de los misiles.', 'Maniobras propias: Bajo el metro, Por el callejón, Entre cabinas, Bajo la torre.'], h: 'Medellín fue de las primeras ciudades del mundo en usar un teleférico (el Metrocable) como transporte público en los barrios de las montañas.' },
    bogota: { r: 'Noche de lluvia y rayos, con Monserrate y su iglesia a un lado.', c: ['**Rayos** que avisan con una columna de luz 1,4 s antes; los atraen las torres altas.', 'Un **avión de pasajeros** cruza (sale una flecha de aviso 2,2 s antes): se atraviesa con un tonel.', '**Ráfagas** de viento y lluvia.'], h: 'Monserrate es el cerro tutelar de Bogotá; su santuario está a más de 3.100 metros sobre el nivel del mar.' },
    cartagena: { r: 'Atardecer en la ciudad amurallada, con un galeón pirata navegando en el Caribe.', c: ['El **galeón** navega y da la vuelta: en su cubierta y su cofa te puedes posar (el barco te lleva). Sus velas se agujerean a balazos.', '**Cañonazos** del galeón y del castillo con aviso de 1,3 s (sale «¡cañón!»). La bala va en arco: se esquiva con tonel o se revienta a balazos.', 'Arcos de la **Torre del Reloj** y de la catedral: se pasa por debajo.'], h: 'El castillo de San Felipe de Barajas, en Cartagena, es la fortaleza más grande que construyeron los españoles en América.' },
    capadocia: { r: 'Amanecer en Turquía entre chimeneas de hadas y decenas de globos.', c: ['La tela de los **globos rebota** sin hacer daño; encima o en la canasta te puedes posar y el globo te lleva.', 'Dos **columnas de aire tibio** (térmicas) te suben gratis.', 'Una roca-castillo con túnel y el arco del Valle Rosa, que se pasa por debajo.'], h: 'En Capadocia (Turquía) la roca volcánica se erosionó en torres llamadas chimeneas de hadas, y cada amanecer despegan cientos de globos.' },
  };
  A.push({
    id: 'escenarios', titulo: 'Escenarios', grupo: 'Escenarios', tipo: 'Lista', orden: 0,
    resumen: 'Cocora, Medellín, Bogotá, Cartagena y Capadocia: qué tiene cada uno y sus peligros.',
    alias: ['escenarios de ventolera', 'mapas de ventolera'], palabras: ['mapas', 'lugares'],
    cuerpo: `Cada escenario tiene su música (gaita en Cocora, acordeón en Medellín, sintetizador en Bogotá, champeta en Cartagena, saz en Capadocia) y sus propios peligros.

${H.tabla(['Escenario', 'Ambiente', 'Lo especial'], D.escenarios.map(e => [`[[${e.id}|${e.name}]]`, e.time, ESC[e.id].c[0].replace(/\*\*/g, '')]))}`,
  });
  D.escenarios.forEach((e, i) => A.push({
    id: e.id, titulo: e.name, grupo: 'Escenarios', tipo: 'Escenario', orden: i + 1, img: H.img(shots[e.id] || '') || img(`esc-${e.id}.webp`),
    resumen: ESC[e.id].r, tarjeta: e.time,
    ficha: { titulo: e.name, img: H.img(shots[e.id] || '') || img(`esc-${e.id}.webp`), filas: [['Ambiente', e.time], ['Tamaño', `${e.w} × ${e.h}`]] },
    cuerpo: `${ESC[e.id].r}

## Qué tiene

${ESC[e.id].c.map(x => '- ' + x).join('\n')}

> [!historia] El lugar real
> ${ESC[e.id].h}`,
  }));

  /* modos */
  A.push({ id: 'duelo', titulo: 'Duelo', grupo: 'Modos', tipo: 'Modo', orden: 1, resumen: 'Derriba al otro: al mejor de 5 rondas (3 ganadas), con rondas de 90 segundos.', alias: ['duelo de ventolera'],
    cuerpo: `Gana la ronda quien derribe al otro. Por defecto **al mejor de 5** (gana quien llegue a 3). Salen de espaldas desde el centro. Cuando alguien cae, cámara lenta.

Contra la máquina hay tres niveles en **Opciones**. Ganarle en **difícil** da el logro **Mejor que la máquina** y la pintura **Fuego fatuo** ({{rareza:legendario}}).

> [!consejo] Ventaja
> En Opciones, cada jugador puede tener ventaja: recibe menos daño, más turbo y el arma se calienta menos. Salen unos escuditos verdes junto al nombre. No cuenta en la Travesía ni en la Escuela.

En línea es **todos contra todos** (hasta 4): la ronda es del último en el aire.` });
  A.push({ id: 'blancos', titulo: 'Blancos', grupo: 'Modos', tipo: 'Modo', orden: 2, resumen: 'Revienta más globos y drones que el otro en 90 segundos. Globo 1, dorado 5, dron 3.', alias: ['blancos'],
    cuerpo: `90 segundos para sumar más que el otro:\n\n| Blanco | Puntos |\n|---|---|\n| Globo | 1 |\n| Globo dorado (se mueve) | 5 |\n| Dron | 3 (aguanta 3 tiros; se le puede fijar misil) |\n\nReventar 50 blancos en total da el logro **Cazador de globos** y la pintura **Hielo tallado**.` });
  A.push({ id: 'maletin', titulo: 'Maletín', grupo: 'Modos', tipo: 'Modo', orden: 3, resumen: 'Quien lleva el maletín suma 1 punto por segundo; embestirlo se lo roba. Gana quien llegue a 30.', alias: ['maletín'],
    cuerpo: `El maletín cae en paracaídas con un faro de luz. Quien lo lleva **suma 1 punto por segundo**, pero vuela **más pesado**. Se le cae si lo derriban o le revienta un misil, y **embestirlo se lo roba**. Gana quien llegue a **30**, o quien vaya ganando a los 2:30.

> [!consejo]
> Con el maletín, huye bajo y entre obstáculos. Sin él, busca la embestida desde arriba.` });
  A.push({ id: 'carrera', titulo: 'Carrera', grupo: 'Modos', tipo: 'Modo', orden: 4, resumen: 'Aros en orden a 3 vueltas, con armas. Gana quien cruce primero la meta.', alias: ['carrera de ventolera'],
    cuerpo: `Cada escenario tiene su recorrido de aros. El siguiente aro se resalta con tu color y una flecha te lo señala. Son **3 vueltas** (máximo 5 minutos), con armas y sin cajas. Si te derriban, vuelves a tu último aro.

Los recorridos tienen sus partes difíciles: en Cartagena se pasa **por debajo** de los arcos de la Torre del Reloj y de la catedral, en Bogotá se sube a Monserrate y en Capadocia hay un túnel en el castillo.

> [!consejo]
> Volando derecho y muy bajo por la calle, los arcos de Cartagena se pasan sin chocar.

Contra la máquina, si te quedas dos aros o más atrás tienes **alcance**: más turbo para remontar.` });
  A.push({ id: 'copa', titulo: 'Copa', grupo: 'Modos', tipo: 'Modo', orden: 5, resumen: '5 pruebas al azar seguidas en escenarios distintos; gana quien sume más.', alias: ['copa de ventolera'],
    cuerpo: `Cinco pruebas al azar (duelo al mejor de 3, carrera, blancos y maletín), cada una en un escenario distinto. Cada prueba da un punto; si empatan, desempate a un duelo. Ganarla da el logro **Campeón de la Copa** y la pintura **Filigrana de oro** ({{rareza:legendario}}).` });
  A.push({ id: 'la-sombra', titulo: 'La Sombra (Jefe en pareja)', grupo: 'Modos', tipo: 'Jefe', orden: 6, img: img('jefe-sombra.webp'),
    resumen: 'Los dos juntos contra un dirigible armado con torretas, lanzamisiles y drones. Vidas compartidas y sin fuego amigo.',
    alias: ['la sombra', 'jefe en pareja', 'dirigible'], palabras: ['jefe', 'boss', 'cooperativo', 'como ganarle'],
    cuerpo: `**La Sombra** es un dirigible enorme. Se pelea **juntos**: vidas compartidas (6 entre dos, 5 jugando solo) y sin fuego amigo. Jugando solo, la máquina vuela de compañera y no gasta vidas.

## Sus partes

- **2 torretas**: ráfagas de 5 balas lentas.
- **2 lanzamisiles**: misiles que persiguen.
- **2 motores**: si caen, el dirigible va más lento.
- **El puente de mando**: tiene escudo hasta que tumben las torretas y los lanzamisiles.

## Fases

1. Tumben torretas y lanzamisiles para quitarle el escudo al puente.
2. Suelta **drones de ataque**.
3. El puente dispara **anillos de balas**.

> [!consejo]
> Los misiles se pueden fijar a cada parte. Uno distrae a los drones mientras el otro le pega al puente.

Vencerlo da el logro **Dirigible abajo** y la pintura **Magma** ({{rareza:legendario}}). En la [[travesia|Travesía para dos]], el desafío final es una Sombra más blindada.` });
  A.push({ id: 'modos-de-equipo', titulo: 'Relevos, Entrega y Oleadas', grupo: 'Modos', tipo: 'Modo', orden: 7,
    resumen: 'Los modos en equipo de la Travesía para dos: pasar aros por turnos, llevar el maletín y aguantar drones.',
    alias: ['relevos', 'entrega', 'oleadas'], palabras: ['cooperativo', 'equipo', 'travesia de dos'],
    cuerpo: `Salen en la [[travesia|Travesía para dos]]:

- **${modo('relay')}**: ${D.modos.relay.sub}. Cada aro tiene el color de un piloto y van alternados: mientras uno pasa el suyo, el otro ya va por el siguiente.
- **${modo('escort')}**: ${D.modos.escort.sub}. Los drones persiguen al que lo carga y, si le pegan, se le cae. Uno carga y el otro escolta.
- **${modo('waves')}**: ${D.modos.waves.sub}, con 5 vidas entre los dos: cúbranse la espalda.` });

  A.push({
    id: 'travesia', titulo: 'Travesía por Colombia', grupo: 'Modos', tipo: 'Campaña', orden: 8,
    resumen: `${D.etapas.length} etapas de Cocora a Medellín, de uno o de dos, con hasta 3 estrellas cada una.`,
    alias: ['travesía', 'campaña de ventolera', 'travesía para dos'], palabras: ['historia', 'etapas', 'estrellas', 'campaña'],
    cuerpo: `La Travesía es la campaña de Ventolera: **${D.etapas.length} etapas** por el país. Ganar una abre la siguiente y da de 1 a 3 estrellas según cómo te fue. Se juega **de uno** (contra la máquina) o **de dos**, con progreso aparte. En línea también se puede.

## De uno

${H.tabla(['Etapa', 'Escenario', 'Modo', 'Qué pide'], D.etapas.map((s, i) => [`${i + 1}. ${s.name}`, `[[${s.arena}|${D.escenarios.find(e => e.id === s.arena).name}]]`, modo(s.mode), s.text]))}

## De dos

En la Travesía para dos, las etapas cambian: muchas son **en equipo** (sin fuego amigo y sin choques).

${H.tabla(['Etapa', 'Modo', 'Qué pide'], D.etapas.map((s, i) => [`${i + 1}. ${s.duo ? s.duo.name : s.name}`, modo(s.duo ? s.duo.mode : s.mode), s.duo ? s.duo.text : s.text]))}

> [!consejo] Premios
> Ganar el Duelo final da la pintura **Galaxia** ({{rareza:mitico}}); terminar la de dos, **Agujero negro**; y las 30 estrellas, **Holográfica**.`,
  });

  A.push({
    id: 'hangar', titulo: 'Hangar', grupo: 'Extras', tipo: 'Coleccionables', orden: 1,
    resumen: 'Pinturas de ala y estelas que se ganan jugando: de Común a Mítico.',
    alias: ['hangar', 'pinturas', 'estelas'], palabras: ['skins', 'vestidor', 'galaxia', 'agujero negro', 'holografica'],
    cuerpo: `El **Hangar** (en la portada y en *Preparar partida*) guarda las pinturas del ala y las estelas de las toberas. Funciona como el [[gamehub/vestidor|vestidor]] de GameHub.

## Pinturas para cualquier piloto

${H.tabla(['', 'Pintura', 'Rareza', 'Cómo se gana'], D.vest.filter(v => v.slot === 'paint' && !v.char).map(v => [H.mini('ventolera', v.id), v.name, H.rareza(v.rar), v.how]))}

## Estelas

${H.tabla(['', 'Estela', 'Rareza', 'Cómo se gana'], D.vest.filter(v => v.slot === 'trail').map(v => [H.mini('ventolera', v.id), v.name, H.rareza(v.rar), v.how || 'Desde el inicio']))}

Cada piloto tiene además dos pinturas propias y la **Dorada** ({{rareza:epico}}), que se gana entrando 5 veces en [[maniobras|Modo leyenda]].`,
  });
  A.push({ id: 'logros', titulo: 'Logros y récords', grupo: 'Extras', tipo: 'Logros', orden: 2, resumen: `Los ${D.logros.length} logros de Ventolera y qué pide cada uno.`, alias: ['logros'], palabras: ['trofeos', 'records'],
    cuerpo: `Se ven en **Logros** (en el celular, arriba a la izquierda de la portada). Solo cuentan los pilotos de personas. También se guardan récords: partidas, derribos, maniobras, mejor cadena, leyendas y mejor tiempo contra La Sombra.\n\n${H.tabla(['Logro', 'Qué pide'], D.logros.map(a => [a.name, a.desc]))}` });

  A.push({
    id: 'historia', titulo: 'Historia de Ventolera', grupo: 'Extras', tipo: 'Historia', orden: 3,
    resumen: 'Empezó como un duelo de pájaros en el viento y terminó como un duelo de pilotos con alas de chorro.',
    alias: ['historia de ventolera'], palabras: ['origen', 'pajaros', 'jetman'],
    sabias: ['Ventolera empezó siendo un juego de pájaros. Volar se sentía bien, pero solo volar aburría: por eso los pájaros se volvieron pilotos con alas de chorro.', 'Las bengalas de Ventolera siempre funcionaron, pero al principio no se veían: por eso parecía que no hacían nada.'],
    cuerpo: `## Cómo nació

Ventolera fue el segundo juego de GameHub. La primera versión era un **duelo de pájaros colombianos** en el viento: se volaba bien, pero solo volar resultaba aburrido. La idea se replanteó con más acción, como sacada de una película: **pilotos con alas de chorro** (como el *Jetman* de verdad), ráfagas, misiles, persecuciones entre rascacielos y explosiones. Los pájaros quedaron como el nombre y los colores de cada piloto.

El control también cambió: al principio era rígido y se rehízo para que fuera libre, con derrapes, cobras y maniobras con nombre que premian la habilidad.

## Los lugares

La [[travesia|Travesía]] recorre Colombia: el amanecer en el Valle de Cocora, Medellín de noche, Bogotá en tormenta y Cartagena al atardecer. Después llegó **Capadocia**, en Turquía, para que el juego tuviera un paisaje totalmente distinto: globos, roca y térmicas.

> [!dato]
> La música es cumbia electrónica hecha con código, y cambia de instrumento según el escenario: gaita y marimba en Cocora, acordeón en Medellín, sintetizador en Bogotá, guitarra champetera en Cartagena y saz turco en Capadocia.`,
  });

  A.push({
    id: 'consejos', titulo: 'Consejos para ganar', grupo: 'Empezar', tipo: 'Guía', orden: 3,
    resumen: 'Usa la inercia, guarda el tonel para los misiles, vuela rasante para recargar y busca el rebufo.',
    alias: ['consejos de ventolera'], palabras: ['tips', 'trucos', 'estrategia'],
    cuerpo: `1. **El turbo salva vidas.** Si caes, apunta arriba y turbo.
2. **Guarda el tonel para los misiles.** Las bengalas ayudan, pero el tonel no falla.
3. **Vuela rasante** para recargar turbo y enfriar el arma.
4. **Escóndete detrás de torres** para cortarle la mira de misil al otro.
5. **Cobra** cuando te persiguen: frenas en seco y el otro se pasa; quedas detrás de él.
6. **Varía las maniobras**: así llegas antes al Modo leyenda.
7. **No pelees con la pared**: el suelo y los edificios hacen daño.

> [!cuidado]
> Con poca velocidad pierdes sustentación. Si ves que caes, no intentes girar: turbo hacia arriba.`,
  });
  return A;
};
