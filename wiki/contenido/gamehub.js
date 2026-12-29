// GameHub: la app, el torneo, el modo en línea, el vestidor común, problemas y preguntas frecuentes.
module.exports = (D, H, X) => {
  const G = X.CAT, A = [];
  const juegos = Object.values(G);

  A.push({
    id: '', titulo: 'GameHub', tipo: 'Portada', banner: 'shots/app-wide.jpg', img: 'shots/app-narrow.jpg',
    resumen: 'La app que reúne los cinco juegos: cada uno en su propio mundo, con torneo combinado, salón de la fama y juego en línea.',
    palabras: ['app', 'coleccion', 'inicio', 'portada'],
    cuerpo: `GameHub es el lugar donde viven los cinco juegos. Al elegir uno, se abre completo y aparte: no comparte nada con los otros, guarda lo suyo y conserva sus propias opciones. Encima de eso, GameHub suma tres cosas para jugar con los amigos: el [[torneo|torneo combinado]], el [[salon-de-la-fama|salón de la fama]] y el [[en-linea|juego en línea]].

## Los juegos

:::tarjetas
tira-y-afloja
ventolera
sortilegio
vertigo
babel
:::

Todos se juegan **de a dos en el mismo computador** (cada uno con su lado del teclado) y también en el **celular**, de lado. Los cinco van en línea.

## Para empezar

{{tarjetas grupo=Empezar}}

## Con los amigos

{{tarjetas grupo="Con los amigos"}}

## Si algo no funciona

{{tarjetas grupo=Ayuda}}

> [!consejo] El botón de la wiki
> En la portada de GameHub y en la de cada juego hay un puntito con **?** arriba a la derecha. Te trae directo a la página de ese juego.`,
  });

  /* ------------------------------------------------------------ empezar */
  A.push({
    id: 'instalar', titulo: 'Instalar GameHub', grupo: 'Empezar', tipo: 'Guía', orden: 1, img: 'shots/app-narrow.jpg',
    resumen: 'Cómo dejar GameHub como app en el celular o el computador, con su ícono y sin el logo de Chrome.',
    alias: ['instalar la app', 'instalación'], palabras: ['descargar', 'icono', 'logo chrome', 'pantalla de inicio', 'android', 'iphone', 'agregar a inicio'],
    cuerpo: `GameHub se instala desde el navegador, sin tienda de apps. Queda con su ícono, se abre a pantalla completa, **funciona sin internet** y se actualiza sola.

## En Android

1. Abre GameHub en **Chrome**. Si lo abriste desde WhatsApp, Gmail u otra app, toca **⋮** arriba a la derecha → **«Abrir en Chrome»**.
2. Toca el botón **Instalar** de la portada (o **⋮** → **«Instalar app»**).
3. Si Chrome pregunta entre **Instalar** y **Crear acceso directo**, elige **Instalar**.

> [!cuidado] ¿Te salió el ícono con el logo de Chrome en la esquina?
> Eso es un *acceso directo*, no la app. Deja presionado ese ícono → **Eliminar**, y vuelve a instalar con los pasos de arriba. **Tu progreso no se pierde**: vive en el navegador, no en el ícono.

## En iPhone o iPad

1. Abre GameHub en **Safari**.
2. Toca **Compartir** (el cuadrito con la flecha hacia arriba).
3. Elige **«Agregar a inicio»** → **Agregar**.

En iPhone, la pantalla completa de verdad solo se logra así, instalada.

## En el computador

En **Chrome** o **Edge**: el botón **Instalar** de la portada, o el menú **⋮** → **«Instalar GameHub»**. En **Safari** del Mac: **Archivo → Agregar al Dock**.

> [!dato]
> Instalada o no, es la misma app y comparte el mismo progreso, siempre que la abras desde la misma dirección y el mismo navegador.`,
    relacionados: ['actualizaciones', 'copia-de-seguridad', 'pantalla-completa'],
  });

  A.push({
    id: 'sin-internet', titulo: 'Jugar sin internet', grupo: 'Empezar', tipo: 'Guía', orden: 1.5,
    resumen: 'GameHub se guarda completo en tu aparato: los cinco juegos, el torneo y la wiki funcionan en modo avión.',
    alias: ['sin conexión', 'modo avión', 'offline'], palabras: ['descargar todo', 'sin señal', 'sin wifi', 'viaje', 'bus', 'avion', 'espacio', 'pesa'],
    enlazar: ['sin internet', 'sin conexión', 'modo avión'],
    cuerpo: `Abre GameHub **una vez con internet** y se guarda completo en tu aparato. Después puedes quedarte sin señal, sin datos o en modo avión y todo sigue igual.

## Qué funciona sin internet

- Los **cinco juegos** completos: todos los modos, mapas, campañas, jefes y atuendos.
- El [[torneo|torneo combinado]] y el salón de la fama.
- Esta **wiki**, con todas sus páginas, sus fotos y el buscador.

Lo único que siempre necesita internet es [[en-linea|jugar en línea]], cada quien en su aparato. Dos personas en el mismo celular o computador juegan sin conexión.

## Cómo saber si ya quedó guardado

Entra a **Ajustes → Jugar sin internet**. Ahí sale qué está guardado, cuánto falta y un botón para guardarlo ya.

- Con **wifi** se guarda solo mientras tienes GameHub abierto.
- Con **datos móviles**, los juegos se guardan solos y la wiki espera al wifi para no gastarte. Si la quieres ya, toca **Guardar ahora**.
- Si cierras a medias no pasa nada: la próxima vez sigue donde iba.

> [!consejo] Antes de un viaje
> Abre GameHub con wifi, espera a que diga **LISTO** y pruébalo en modo avión.

> [!cuidado] En iPhone, primero instálala
> Lo que se guarda en Safari se puede borrar si pasan varios días sin abrirlo. [[instalar#en-iphone-o-ipad|Instala GameHub]] y ábrela desde su ícono: ahí sí queda.

## Cuando sale una versión nueva

Solo se baja lo que cambió, no todo otra vez. Tu progreso no se toca.`,
    relacionados: ['instalar', 'actualizaciones', 'en-linea'],
  });

  A.push({
    id: 'actualizaciones', titulo: 'Actualizaciones y tu progreso', grupo: 'Empezar', tipo: 'Guía', orden: 2,
    resumen: 'Cuando sale una versión nueva, GameHub avisa y se actualiza con un toque. Lo que has ganado nunca se pierde.',
    alias: ['versión nueva', 'hay una versión nueva', 'actualizar'], palabras: ['progreso', 'perder', 'guardado', 'update', 'borrar datos', 'version'],
    cuerpo: `## Cómo se actualiza

GameHub revisa solo si hay algo nuevo. Cuando lo hay, sale el aviso **«Hay una versión nueva»**: tócalo y listo. Nunca se recarga en medio de una partida. Si quieres revisar a mano, ve a **Ajustes → Buscar actualización**.

Cada versión nueva baja **solo lo que cambió**, así que actualizar casi no gasta datos.

## ¿Se pierde lo que gané?

**No.** Tu progreso (logros, campañas, atuendos, récords, teclas, opciones) no vive en los archivos de la app sino en el almacenamiento de tu navegador. Las versiones nuevas solo **agregan** cosas: nunca quitan lo ganado.

> [!cuidado] Lo único que sí borra tu progreso
> - **Borrar los datos del navegador** o de la app (en Ajustes del celular → Apps → Chrome → Borrar almacenamiento).
> - Usar el **modo incógnito**: ahí nada se guarda al cerrar.
> - Abrir GameHub en **otro navegador** o en otro aparato: cada uno tiene su propio progreso.
>
> Para cualquiera de esos casos existe la [[copia-de-seguridad|copia de seguridad]].

> [!consejo] Antes de jugar en línea
> Todos deben tener la **misma versión**. Si la sala avisa «Hay aparatos con versiones distintas de GameHub», que cada uno toque el aviso de actualizar (o cierre y abra la app).`,
    relacionados: ['copia-de-seguridad', 'problemas-en-linea'],
  });

  A.push({
    id: 'copia-de-seguridad', titulo: 'Copia de seguridad', grupo: 'Empezar', tipo: 'Guía', orden: 3,
    resumen: 'Guarda todo tu progreso de los cinco juegos en un archivo o un texto, para pasarlo a otro celular o recuperarlo.',
    alias: ['copia', 'respaldo', 'backup'], palabras: ['cambiar de celular', 'restaurar', 'exportar', 'importar', 'pasar progreso', 'otro telefono', 'recuperar'],
    cuerpo: `En **Ajustes → Tu progreso** hay una copia de seguridad que guarda **todo**: lo de GameHub (torneo, salón de la fama, nombres) y lo de cada juego (logros, campañas, atuendos, teclas, opciones).

## Guardar una copia

1. Abre **Ajustes** en GameHub.
2. En **Tu progreso**, elige guardar como **archivo** o como **texto**.
3. Guarda ese archivo (o pega el texto) en un lugar seguro: tu correo, un chat contigo mismo, la nube.

## Restaurar en otro aparato

1. Abre GameHub en el aparato nuevo (mejor si ya está [[instalar|instalado]]).
2. **Ajustes → Restaurar una copia** y elige el archivo o pega el texto.

> [!consejo]
> Haz una copia antes de cambiar de celular, de borrar datos del navegador o de reinstalar. Toma diez segundos.

> [!dato]
> En Ajustes también se pueden borrar cosas sueltas de GameHub (el torneo en curso, el salón de la fama, los nombres recientes) **sin tocar nada de los juegos**.`,
    relacionados: ['actualizaciones', 'instalar'],
  });

  A.push({
    id: 'pantalla-completa', titulo: 'Pantalla completa', grupo: 'Empezar', tipo: 'Guía', orden: 4,
    resumen: 'Los juegos se ponen solos en pantalla completa al abrirlos; cada uno también tiene el botón en sus Opciones.',
    palabras: ['fullscreen', 'barra del navegador', 'horizontal', 'girar'],
    cuerpo: `Al abrir un juego desde GameHub, se pone **solo** en pantalla completa (y en el celular, de lado). Si algo la quita, cada juego tiene en **Opciones** su botón para ponerla o quitarla, y el botón de la esquina de la portada de GameHub hace lo mismo.

> [!cuidado] En iPhone
> Safari no deja poner pantalla completa a una página. La solución es [[instalar|instalar GameHub]]: Compartir → «Agregar a inicio». Instalada, abre sin barras.

Abierto suelto (fuera de GameHub), cada juego también se pone en pantalla completa con el primer toque. Eso se puede apagar en sus Opciones.`,
  });

  A.push({
    id: 'celular', titulo: 'Jugar en el celular', grupo: 'Empezar', tipo: 'Guía', orden: 5,
    resumen: 'Todo se juega en el celular, de lado. Dos personas pueden jugar en el mismo teléfono, cada una en su mitad.',
    alias: ['celular', 'controles táctiles'], palabras: ['tactil', 'movil', 'botones', 'dos en un celular', 'mitad de la pantalla', 'telefono'],
    cuerpo: `Los cinco juegos se juegan en el celular **de lado**. Si lo pones parado, el juego te pide girarlo.

## Dos en el mismo celular

Cada uno usa **su mitad de la pantalla**: la izquierda es del jugador 1 y la derecha del jugador 2 (en espejo). Los botones de uno no le roban toques al otro.

${H.tabla(['Juego', 'Cómo se maneja en el celular'], juegos.map(g => [`[[${g.id}|${g.name}]]`, g.touch.replace(/^En el celular: /, '')]))}

> [!consejo] Si los botones se te quedan chicos
> Varios juegos tienen en **Opciones** botones más grandes o ajustes de los controles táctiles (por ejemplo [[tira-y-afloja|Tira y Afloja]] y [[sortilegio|Sortilegio]]).

> [!consejo] Si un juego va lento en tu celular
> Baja la **calidad** en las Opciones del juego (alta, media o ligera). Varios juegos la bajan solos si notan que el celular no da, pero solo si tú no la elegiste a mano.

Y si cada uno tiene su propio celular, mejor: [[en-linea|jueguen en línea]].`,
    relacionados: ['en-linea', 'pantalla-completa'],
  });

  /* ------------------------------------------------------------ con los amigos */
  A.push({
    id: 'torneo', titulo: 'Torneo combinado', grupo: 'Con los amigos', tipo: 'Modo', orden: 1, img: 'shots/app-wide.jpg',
    resumen: 'De 2 a 8 jugadores mezclando los cinco juegos: serie, liga, eliminatoria o rey de la pista, con pruebas sorteadas.',
    alias: ['torneo', 'torneos'], palabras: ['campeonato', 'liga', 'serie', 'eliminatoria', 'rey de la pista', 'sorteo', 'llaves', 'final', 'tercer puesto', 'jugadores por prueba', 'todos a la vez', 'solo juegan dos', 'el otro mira', 'esperan', 'grupos'],
    cuerpo: `El torneo junta los cinco juegos en una sola competencia. Cada **prueba** se sortea entre los juegos, modos y escenarios que dejes encendidos. Al terminar cada partida, el juego avisa quién ganó y **el resultado se anota solo**.

## Formatos

${H.tabla(['Formato', 'Cómo funciona', 'Ideal para'], [
  ['Serie', 'Mano a mano entre dos, a varias pruebas.', '2 jugadores'],
  ['Liga', 'Todos contra todos; los mejores van a una final.', '3 a 6'],
  ['Eliminatoria', 'Llaves: el que pierde sale. Hay partido por el tercer puesto.', '4 a 8'],
  ['Rey de la pista', 'El que gana se queda; el que pierde vuelve a la fila.', 'Un grupo grande y poco tiempo'],
])}

## Cómo se arma

El asistente tiene pocos pasos y arranques rápidos. Lo que se elige:

- **Jugadores**: de 2 a 8, con nombre. GameHub recuerda los nombres recientes.
- **Juegos, modos y escenarios**: apaga lo que no quieran jugar.
- **Cómo se sortea cada prueba**: al azar, rotando los juegos, *elige el que pierde* o por turnos.
- **Personajes**: que cada uno elija, al azar o *los de siempre* (los que cada uno usa en ese juego).

Los lados (quién es jugador 1 y quién 2) van cambiando para que sea parejo.

## Durante el torneo

- El **tablero** muestra la tabla, las llaves o la fila del rey, según el formato.
- Si una partida se interrumpe, la prueba **queda pendiente** y se puede volver a jugar.
- Se puede **anotar a mano** y **deshacer** el último resultado si alguien se equivocó.
- **Copiar resumen** deja el resultado listo para pegar en el chat del grupo.
- Al final, el campeón se lleva confeti y entra al [[salon-de-la-fama|salón de la fama]].

## Torneo en línea: juegan todos a la vez

Desde la sala [[en-linea|En línea]] también se arma un torneo con los que estén conectados, cada uno en su aparato. Su campeón entra al salón de la fama de todos, marcado «en línea».

Con **3 o más** en la sala, cada prueba la juegan **todos los que quepan** en el juego, no solo dos:

- **Liga**: en cada fecha juegan todos juntos y los puntos van por puesto (el primero gana, el último pierde y los del medio en escalera). Si son más de 4, descansan por turnos.
- **Eliminatoria**: se juega en grupos; pasa la mitad de arriba de cada uno, hasta la final con los que queden.
- **Rey de la pista**: el rey defiende contra los primeros de la fila, todos a la vez.

Ventolera, Sortilegio y VÉRTIGO aguantan hasta 4. Tira y Afloja, la Arena de BABEL y el Tejo y el Sumo de Sortilegio son de 2: cuando salen, esperan los que más han jugado, y salen menos seguido para que casi siempre jueguen todos.

> [!consejo] ¿Prefieren de a dos?
> En el paso «Formato», la regla **Jugadores por prueba** deja escoger: *todos los que quepan* (lo normal), *de a dos (duelos)*, *de a 3* o *de a 4*. En un mismo computador siempre son 2, porque el teclado es para dos.

> [!dato] Qué modo entra al torneo
> En cada juego entran los modos de duelo. Las campañas y los modos para uno no entran, porque no tienen un ganador entre dos.

${H.tabla(['Juego', 'Modos que entran al torneo'], juegos.map(g => [`[[${g.id}|${g.name}]]`, g.modes.map(m => m.name).join(', ')]))}`,
    relacionados: ['salon-de-la-fama', 'en-linea'],
  });

  A.push({
    id: 'salon-de-la-fama', titulo: 'Salón de la fama', grupo: 'Con los amigos', tipo: 'Modo', orden: 2,
    resumen: 'Donde quedan los campeones de cada torneo terminado, con sus copas, podios y pruebas ganadas.',
    alias: ['salón de la fama', 'campeones'], palabras: ['copas', 'podio', 'historial', 'ranking'],
    cuerpo: `Cada [[torneo]] que termina deja a su campeón en el salón de la fama, con **copas**, **podios** y **pruebas ganadas**. Es la memoria de todos los torneos jugados en ese aparato.

Los torneos [[en-linea|en línea]] también entran, en el salón de **todos** los aparatos de la sala, marcados «en línea».

> [!cuidado]
> El salón vive en el aparato. Si lo quieres conservar al cambiar de celular, usa la [[copia-de-seguridad|copia de seguridad]]. En **Ajustes** se puede borrar el salón sin tocar nada más.`,
  });

  A.push({
    id: 'en-linea', titulo: 'Jugar en línea', grupo: 'Con los amigos', tipo: 'Guía', orden: 3,
    resumen: 'Cada uno desde su celular o computador: uno crea la sala y los demás entran con el código de 5 letras o el enlace.',
    alias: ['en línea', 'online', 'sala', 'jugar en línea'], palabras: ['multijugador', 'codigo', 'anfitrion', 'internet', 'conectar', 'invitar', 'amigos', 'datos moviles', 'wifi', 'varios celulares'],
    cuerpo: `## Cómo jugar en línea

1. Uno toca **En línea** en GameHub y **crea la sala**. Ese aparato es el **anfitrión**: ahí corren las partidas.
2. Les pasa a los demás el **código de 5 letras** o el **enlace** (el enlace abre la sala directo).
3. Cada aparato dice **cuántos juegan en él** (1 o 2), con nombre y color.
4. El anfitrión elige el juego, el modo y el escenario, y toca **¡A jugar!** A los demás les arranca solo.

> [!cuidado] Deja la sala abierta
> El anfitrión debe dejar GameHub abierto mientras juegan. Si sale un momento de la app, la partida espera; si se va del todo, la sala sigue con otro aparato (ver abajo).

## Quién puede jugar

Se puede todo: cada uno con su celular, un celular con dos y otro con uno, computadores y celulares mezclados.

${H.tabla(['Juego', 'Cuántos juegan en línea', 'Qué se puede jugar'], juegos.map(g => {
  const n = g.net || {}; const modos = (n.modes || []).map(id => (g.modes.find(m => m.id === id) || {}).name || id).filter(Boolean);
  const extra = (n.extra || []).map(e => e.name);
  return [`[[${g.id}|${g.name}]]`, n.seats === 2 ? (n.watch ? '2 (los demás miran en vivo)' : '2') : `hasta ${n.seats || 2}`, modos.concat(extra).join(', ')];
}))}

## Lo que lo hace fluido

- **Tu personaje responde al instante** también en el aparato que no es anfitrión: el juego predice tu movimiento y lo corrige suave con lo del anfitrión.
- **Funciona con datos móviles.** Si la conexión directa se corta (cambio de antena, señal floja), sigue por un respaldo y **vuelve sola** a la directa.
- Si va lento, sale un aviso chiquito **«Red lenta»**.
- **Si el anfitrión se va**, la sala sigue con el siguiente aparato y el mismo código.
- En la sala hay **reacciones rápidas** (emojis) para molestar a los demás.

## Campañas juntos

Las campañas de [[tira-y-afloja|Tira y Afloja]], [[ventolera|Ventolera]] (la Travesía), [[sortilegio|Sortilegio]], [[vertigo|VÉRTIGO]] (Vuelta al mundo) y la torre de [[babel|BABEL]] también se juegan en línea. El anfitrión elige el nivel entre los que **él** tiene abiertos, y lo que ganen **queda guardado en el aparato de cada uno**.

> [!consejo] Torneo con todos
> Con la sala armada se puede jugar un [[torneo]] entre los de la sala.

> [!cuidado] Solo desde la dirección de GameHub
> El juego en línea funciona desde la dirección de GameHub en GitHub o desde la app instalada. No funciona dentro de vistas previas (por ejemplo, si abres un juego suelto dentro de otra app).

¿Algo falla? Mira [[problemas-en-linea|problemas en línea]].`,
    relacionados: ['problemas-en-linea', 'torneo', 'actualizaciones'],
  });

  /* ------------------------------------------------------------ ayuda */
  A.push({
    id: 'problemas-en-linea', titulo: 'Problemas en línea', grupo: 'Ayuda', tipo: 'Solución de problemas', orden: 1,
    resumen: 'Qué hacer si no encuentra la sala, va lento, sale «Red lenta» o los aparatos tienen versiones distintas.',
    alias: ['red lenta', 'no conecta', 'problemas de conexión'], palabras: ['lag', 'trabado', 'lento', 'no aparece el anfitrion', 'version distinta', 'se desconecta', 'congelado', 'turn', 'datos moviles', 'probar la conexion', 'no puedo entrar'],
    cuerpo: `## «No aparece el anfitrión»

- Revisa el **código**: son 5 letras o números.
- El anfitrión debe tener GameHub **abierto en la sala** (no en otra pantalla ni con la app cerrada).
- Prueben con el **enlace** en vez del código.
- Si sigue igual, que el anfitrión **cree una sala nueva**.

## «Hay aparatos con versiones distintas de GameHub»

Los modos nuevos necesitan la **misma versión** en todos. Que cada uno toque **«Hay una versión nueva»** o vaya a **Ajustes → Buscar actualización**. Si no sale nada, cerrar y volver a abrir la app ayuda. Ver [[actualizaciones]].

## Va lento o sale «Red lenta»

1. Acerquen los aparatos al wifi o busquen mejor señal de datos.
2. Que el **anfitrión** sea el que tenga **mejor conexión** (de preferencia wifi). Todo pasa por él.
3. En **Ajustes → En línea → Probar la conexión**, cada uno puede revisar si su red deja jugar.
4. Cierren otras apps que estén bajando cosas (videos, actualizaciones).

> [!dato] ¿Cuántos datos gasta?
> Más o menos **1 a 2 MB por minuto** de partida. Una hora de juego cabe en unos 100 MB.

## Se quedó congelado un momento

Al cambiar de wifi a datos (o de antena) la conexión puede cortarse unos segundos. GameHub sigue por un respaldo y vuelve sola a la conexión directa; nadie se queda en la partida anterior.

## El anfitrión se fue

La sala **sigue sola** con el siguiente aparato como anfitrión y el mismo código. Los demás se reconectan solos.

## Alguna red no deja conectar nunca

Hay redes (de colegios, oficinas, algunos operadores) que bloquean la conexión directa. GameHub ya trae un respaldo gratuito. Si ni así, en **Ajustes → En línea** se puede poner un **servidor TURN propio**: si lo pone el anfitrión, viaja cifrado a todos los de la sala.

> [!cuidado]
> El modo en línea no funciona dentro de vistas previas: ábranlo desde la dirección de GameHub o la app instalada.`,
    relacionados: ['en-linea', 'actualizaciones'],
  });

  A.push({
    id: 'preguntas', titulo: 'Preguntas frecuentes', grupo: 'Ayuda', tipo: 'Preguntas', orden: 2,
    resumen: 'Respuestas cortas a lo que más preguntan sobre GameHub y sus juegos.',
    alias: ['preguntas frecuentes', 'faq'], palabras: ['dudas', 'ayuda', 'como'],
    cuerpo: `## Sobre la app

### ¿Cuesta algo?
No. GameHub y sus juegos son gratis y sin anuncios. Están hechos para jugar con los amigos.

### ¿Necesito internet?
Solo para abrirla la primera vez, actualizar y jugar [[en-linea|en línea]]. Después funciona **sin conexión**.

### ¿Si actualizo pierdo lo que gané?
No. Ver [[actualizaciones]].

### Cambié de celular, ¿cómo paso mi progreso?
Con la [[copia-de-seguridad|copia de seguridad]] de Ajustes.

### ¿Por qué mi ícono tiene el logo de Chrome?
Porque quedó como acceso directo y no como app. Ver [[instalar#en-android|instalar en Android]].

### ¿Se puede jugar solo?
Sí. Todos tienen modos contra la máquina, y las campañas se pueden jugar con un compañero de la máquina.

## Sobre los juegos

### ¿Cuál es el más fácil para empezar?
[[tira-y-afloja|Tira y Afloja]] trae un tutorial jugable de tres minutos, y [[vertigo|VÉRTIGO]] se entiende en una carrera. [[ventolera|Ventolera]] tiene una Escuela de vuelo y [[sortilegio|Sortilegio]] una Escuela de magia: hazlas primero.

### ¿Cómo se cambian las teclas?
En **Ventolera**, **Sortilegio** y **VÉRTIGO**: Opciones → Teclas. Cada jugador puede tener hasta dos teclas por acción.

### La máquina me gana siempre, ¿qué hago?
Bájale la dificultad en las Opciones del juego. Sortilegio tiene cinco niveles (de Aprendiz a Maestro), VÉRTIGO tres y Ventolera tres. Varios juegos también tienen **Ventaja** para el jugador 1 o el 2, por si uno de los dos es más nuevo.

### ¿Dónde veo los atuendos que me faltan?
En el vestidor de cada juego. Lo bloqueado dice cómo se gana y cuánto te falta. Ver [[vestidor]].

## Sobre la wiki

### ¿Cómo busco?
Toca la barra de arriba (o la tecla **/** en el computador) y escribe como hablas. Ver [[acerca-de-la-wiki]].

### ¿Los datos están al día?
Las tablas (vida, daño, nombres, cómo se gana cada cosa) salen del código de cada juego, así que cambian cuando el juego cambia.`,
    relacionados: ['problemas-en-linea', 'acerca-de-la-wiki'],
  });

  /* ------------------------------------------------------------ sobre GameHub */
  A.push({
    id: 'vestidor', titulo: 'El vestidor', grupo: 'Sobre GameHub', tipo: 'Coleccionables', orden: 1,
    resumen: 'Atuendos, pinturas y sabores que se ganan jugando. Cinco rarezas, de Común a Mítico, y lo ganado nunca se quita.',
    alias: ['vestidor', 'atuendos', 'rarezas'], palabras: ['skins', 'aspectos', 'comun', 'raro', 'epico', 'legendario', 'mitico', 'aura', 'estela', 'desbloquear'],
    cuerpo: `Cuatro de los juegos comparten el mismo sistema de coleccionables. Cada uno le pone su nombre y su estilo:

${H.tabla(['Juego', 'Se llama', 'Qué se gana'], [
  ['[[tira-y-afloja|Tira y Afloja]]', '[[tira-y-afloja/vestidor|Vestidor]]', 'Sabores de chicle y accesorios'],
  ['[[ventolera|Ventolera]]', '[[ventolera/hangar|Hangar]]', 'Pinturas de ala y estelas'],
  ['[[sortilegio|Sortilegio]]', '[[sortilegio/vestidor|Vestidor]]', 'Atuendos de mago'],
  ['[[vertigo|VÉRTIGO]]', '[[vertigo/garaje|Garaje]]', 'Pinturas, neón y turbo del bólido'],
  ['[[babel|BABEL]]', '[[babel/equipo|Equipo]], [[babel/telar|telar]] y [[babel/mascotas|mascotas]]', 'Piezas de equipo, tintes, tejidos y mascotas'],
])}

## Rarezas

| Rareza | Cómo se ve |
|---|---|
| {{rareza:comun}} | Lo básico, para empezar a variar. |
| {{rareza:raro}} | Colores y materiales especiales. |
| {{rareza:epico}} | Materiales animados (runas, aurora, tormenta…). |
| {{rareza:legendario}} | Con aura y, a veces, estela. |
| {{rareza:mitico}} | Lo más difícil de todo el juego: galaxias, agujeros negros, hologramas. |

Los más chéveres son **los más difíciles de conseguir**, a propósito: que se note quién los tiene.

## Cómo funciona

- Cada cosa bloqueada dice **cómo se gana** y, si se puede, **cuánto te falta** (por ejemplo «4 de 6 duelos»).
- Al ganar algo sale una **ceremonia de «¡Nuevo!»** la próxima vez que vuelvas a un menú.
- En dos jugadores, cada uno se viste por su lado.
- **Lo ganado nunca se quita**, aunque el juego cambie cómo se gana algo.`,
  });

  A.push({
    id: 'historia', titulo: 'Cómo nació GameHub', grupo: 'Sobre GameHub', tipo: 'Historia', orden: 2,
    resumen: 'De un duelo de chicles a cinco juegos con torneo y juego en línea, en unas pocas semanas de noviembre y diciembre de 2026.',
    alias: ['historia de gamehub'], palabras: ['creacion', 'origen', 'como se hizo', 'el parche'],
    sabias: ['GameHub se llamó primero «El Parche». El nombre cambió el mismo día que estrenó su estilo de galaxia.', 'El primer juego de GameHub fue Tira y Afloja, un duelo entre dos chicles unidos por un hilo.'],
    cuerpo: `> [!historia] La versión corta
> Todo empezó con una idea: un juego para dos en el mismo computador, como los de las páginas de juegos, pero propio. De ahí salieron cuatro juegos en un mes, una app para guardarlos juntos y, al final, el juego en línea.

## Los juegos, uno por uno

- **Noviembre de 2026 · [[tira-y-afloja|Tira y Afloja]].** Dos chicles unidos por un hilo que pelean en un colegio. Empezó como duelo y creció hasta tener campaña, jefes y entrenamiento.
- **[[ventolera|Ventolera]].** Empezó como un duelo de **pájaros** en el viento. Volar se sentía bien, pero solo volar aburría: se replanteó como duelo de **pilotos con alas de chorro**, y los pájaros quedaron como nombre de cada piloto.
- **[[sortilegio|Sortilegio]].** Magos con un elemento en cada mano. Hoy es el más grande: cuatro mundos de campaña y diecisiete magos.
- **[[vertigo|VÉRTIGO]].** Carreras en 3D donde el bólido se vuelve lancha y ala. Al principio todas las pistas iban a ser en Colombia; se cambió para buscar **el mejor lugar del mundo** para cada pista.
- **Diciembre de 2026 · [[babel|BABEL]].** El primero pensado para jugar en equipo: subir juntos la Torre de Babel.

## La app

El 12 de noviembre los cuatro primeros juegos se juntaron en una sola app, «El Parche», con el [[torneo|torneo combinado]]. Esa misma tarde cambió de nombre a **GameHub** y estrenó su estilo de galaxia. Unos días después llegaron los atuendos y luego el [[en-linea|juego en línea]], probado hasta que anduviera bien con datos móviles.

> [!dato]
> Todo en los juegos está hecho con código: los dibujos, la música y los sonidos. No hay imágenes ni audios sacados de otro lado.`,
  });

  A.push({
    id: 'acerca-de-la-wiki', titulo: 'Cómo usar la wiki', grupo: 'Sobre GameHub', tipo: 'Guía', orden: 3,
    resumen: 'El buscador entiende errores y tildes, las palabras azules llevan a su página y puedes ver una vista previa sin salirte.',
    alias: ['wiki', 'buscador'], palabras: ['buscar', 'vista previa', 'compartir', 'enlace', 'modo claro', 'oscuro'],
    cuerpo: `## Buscar

Toca la barra de arriba (en el computador, la tecla **/**). Escribe como hablas: «cómo le gano a la Medusa», «mejor piloto», «red lenta». El buscador:

- No se fija en **tildes** ni mayúsculas.
- Entiende **errores de escritura** («tatakoa» encuentra a Tatacoa).
- Conoce **otras formas de decir** las cosas («skin» encuentra atuendos y pinturas, «boss» encuentra jefes).
- Busca también **dentro** de las páginas y te lleva directo a la sección.
- Puedes filtrar por juego con los botones de colores.

## Enlaces y vistas previas

Cada nombre importante (un mago, un jefe, un mapa) es un enlace. En el computador, al pasar el mouse por encima sale una **vista previa**. En el celular, **deja el dedo** encima del enlace.

## Compartir

Cada página tiene **Compartir**: manda el enlace exacto a quien te preguntó algo. Las secciones también tienen su enlace (el **#** al lado del título).

## Sin internet

La wiki se guarda **completa** en tu aparato, con todos los textos y las fotos, así que la puedes abrir en modo avión aunque nunca hayas entrado a esa página. Abajo del todo dice si ya quedó guardada. Más en [[sin-internet|jugar sin internet]].

> [!consejo]
> El botón de la luna, arriba a la derecha, cambia entre fondo oscuro y claro.`,
  });

  A.inicio = {
    ejemplos: ['cómo desbloqueo a Icaria', 'bengalas', 'red lenta', 'mejor piloto'],
    preguntas: [
      ['¿Cómo se juega en línea con los amigos?', 'gamehub/en-linea'],
      ['Sale «Red lenta» o no encuentra la sala', 'gamehub/problemas-en-linea'],
      ['¿Si actualizo pierdo lo que gané?', 'gamehub/actualizaciones'],
      ['¿Puedo jugar sin internet?', 'gamehub/sin-internet'],
      ['Cambié de celular: ¿cómo paso mi progreso?', 'gamehub/copia-de-seguridad'],
      ['¿Cómo desbloqueo a todos los magos?', 'sortilegio/magos'],
      ['¿Cómo funcionan las bengalas?', 'ventolera/armas#bengalas'],
      ['¿Cuál es el mejor piloto de VÉRTIGO?', 'vertigo/pilotos'],
      ['¿Qué oficio elijo en BABEL?', 'babel/oficios'],
      ['¿Cómo le gano al Reloj de la torre?', 'tira-y-afloja/el-reloj-de-la-torre'],
      ['¿Cómo armo un torneo?', 'gamehub/torneo'],
    ],
  };
  return A;
};
