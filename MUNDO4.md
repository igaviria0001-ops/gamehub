# Sortilegio · Mundo 4 — «El Hilo del Destino»

> **Estado: terminado y publicado (Sortilegio 4.0).** Lo que sigue son ajustes con lo que Ignacio y sus amigos encuentren jugando.
> Archivo de trabajo para retomar en cualquier momento y en cualquier chat. Rama **`mundo4`** de `igaviria0001-ops/gamehub`.
> Plan con dibujos, aprobado por Ignacio el 16 dic 2026: https://claude.ai/artifact/5b5DSPczTyeTLvhcEjcfPX (Claude Docs).
> Si este archivo y el documento se contradicen, manda lo que Ignacio haya dicho más tarde; anotarlo en los dos.
> Bocetos y los programas que los dibujan: `juegos/sortilegio/mundo4/` (no se compila; es material de referencia).

## Cómo retomar
1. Clonar `igaviria0001-ops/gamehub`, `git checkout mundo4` (si `main` avanzó, traerlo y acomodar encima; nunca forzar).
2. Leer `CLAUDE.md`, este archivo entero y la **bitácora** del final: el último paso dice qué sigue.
3. `node build.js`; pruebas de Sortilegio en `juegos/sortilegio/test/`, las de GameHub con `bash test/todo.sh`.
4. Nada llega a `main` sin probar. El Mundo 4 se publica en `main` cuando esté completo; antes, la versión de prueba va aparte (ver «Versión de prueba»).

## Lo que pidió Ignacio (16 dic 2026), con sus decisiones
- Cuarto mundo, igual o mejor que los anteriores en apariencia, animación, cine, jefes, narrativa y épica; **un poquito** más difícil que el Mundo 3 y **nada imposible**. Mitología griega.
- **Nada de cosas que congelen el celular** (estaciones, puentes de luz que bajan). Aprobó arreglar también los mundos 2 y 3.
- **10 niveles.** Calidad por encima de cantidad: si alguno queda flojo, se quita.
- **Cinematografía muy buena en cada nivel**; animaciones de verdad, no dibujos que se deslizan.
- **La transición del Mundo 3 al 4 se entiende a la primera**, sin verse rebuscada y sin aburrir.
- **Final abierto**: cierra la historia, pero deja espacio para un quinto mundo (quizá egipcio u otra mitología; no está definido y no se planea todavía).
- **Dúo de magos: Ténaro (piedra y sombra) e Icaria (viento y luz).** Al menos uno tan fuerte como Tatacoa, ni más ni menos (Ténaro). Aspecto acorde a sus poderes y muy chévere.
- **Los magos se desbloquean por mundo** (tabla abajo). En línea, el anfitrión **puede** prestar los suyos: opcional.
- **Sin modo de duelo nuevo** (descartado El Vellocino de Oro).
- **Mapas**: se piensan para que el Mundo 4 quede lo mejor posible, **nunca condicionados por el duelo**. Después se escogen los mejores para duelo: **entre 4 y 6** (no es un límite estricto). Distintos entre sí y de los anteriores, variados, lindos y sin tirones.
- Todo documentado aquí para que otro chat no omita detalles.
- Primero el computador (dos en un teclado), y el celular también tiene que quedar perfecto. Todo con el modelo actual. Responderle siempre en español.

## Regla contra los tirones (obligatoria en todo el Mundo 4)
Causas medidas en celular simulado (CPU ×4): cambiar de estación = 0,5–0,9 s en un cuadro (se pintaban el suelo y los árboles en plena partida); bajar un puente de luz = cuadro de ~20× lo normal (borraba el suelo guardado y lo pintaba entero); seto que arde (c19) = ~4× por cuadro (`ctx.filter` en vivo).
- **En plena partida no se pinta nada nuevo, solo se mueve lo ya pintado.** Mapa, fondos, jefes y efectos se pintan antes, por pedacitos, mientras corre la entrada del nivel.
- Nada cambia todo el mapa de golpe. Puertas, columnas que caen: las dos versiones ya pintadas, se cambia un parche.
- Máximo dos efectos grandes de luz a la vez. Nada de `ctx.filter` ni `shadowBlur` por cuadro.
- Memoria por nivel: ~45 MB de lienzos; al salir de un mapa se suelta lo pintado.
- Prueba automática `juegos/sortilegio/test/tirones.js`: ningún cuadro de la partida puede pintar lienzos grandes nuevos.

## Historia
- El Mundo 3 termina con la tinta de vuelta en el tintero. Se escapa **una última gota** y cae sobre un ánfora griega de la repisa de abajo. En el ánfora hay una figura **raspada a propósito**; la tinta (negra, como la pintura del ánfora) la rellena: es **Cronos**.
- Regla del universo: **cada mundo vive en un objeto** («No solo el papel guarda mundos»). En la repisa hay otros objetos tapados con una tela: se ven desde el primer segundo de la transición (siembran el final abierto).
- Cronos corta el **Hilo del Destino**, la línea de oro que rodea el ánfora y une a las figuras (lo tejen las tres Moiras). Héroes y monstruos olvidan quiénes eran. La punta suelta se amarra a las muñecas de los magos y los mete en el ánfora.
- Guía: **Ariadna** (voz cálida). Hay que juntar tres hebras: Talos, Medusa y Cronos.
- Los jefes no son malos, están perdidos; al vencerlos recuerdan y suben como **constelaciones**. En la pelea final bajan a ayudar.
- **Final**: Cronos vuelve al ánfora amarrado con hilo de oro, los mundos quedan cosidos. **Últimos 8 s**: las Moiras recogen el hilo que sobra y la punta no aparece; sigue hacia la parte oscura de la repisa, está tenso, y alguien del otro lado le da **dos jalones**. Negro. No decir quién ni de dónde.

## La transición (≈45 s, film `gota`)
Se entiende sin sonido y sin leer; la cámara sigue siempre a la misma gota. Solo tres frases.
1. **0–7 s, Falta una gota.** Repisa: pergamino sellado, tintero mal cerrado, un hilito corre al borde; abajo el ánfora (todo en un solo cuadro). *Sumi: «¡Falta una gota!»*
2. **7–13 s, La caída.** Cámara lenta; en la gota se reflejan los tres mundos anteriores. Silencio.
3. **13–21 s, La figura borrada.** Toca el barro, escurre, rellena la silueta raspada; se enciende un ojo dorado. *Sumi: «No solo el papel guarda mundos…»*
4. **21–29 s, El corte.** Cronos se despega, los soldados voltean, la hoz cae sobre la línea de oro; el barro se agrieta.
5. **29–36 s, El estallido.** Pedazos flotando, en cada uno un lugar del mundo. De ahí salen Ténaro e Icaria.
6. **36–45 s, Adentro.** El hilo se enrolla en las muñecas de los dos magos (con su atuendo) y los jala; pasan de figura negra a todo color y caen en el mármol de Delos al amanecer. Título. *Ariadna: «¡No suelten el hilo!»*

**Cuándo sale** (confirmado por Ignacio):
- **Quien vence al jefe final del Mundo 3 (c26)**: final del Mundo 3 → sin cortes, la transición → pantalla **«Bienvenido al Mundo 4»** con botón para empezar el primer nivel y otro para después. Al entrar luego al Mundo 4 no se repite.
- **Quien ya lo había vencido antes de existir el Mundo 4**: la primera vez que entra al Mundo 4 ve ~8 s del final del 3 (el Borrón cae, la tinta vuelve, el pergamino se cierra) y de ahí la transición completa → la misma bienvenida. Solo esa vez.
- Si alguien vuelve a vencer c26, la ve completa otra vez. Queda en la lista de cinemáticas. Siempre se puede saltar.
- El juego lo sabe por las estrellas guardadas (`srt_camp.c26`) más una marca «ya vio la conexión» en el progreso.

## La mecánica: el hilo de oro (solo campaña del Mundo 4)
1. **Frena y corta**: el enemigo que lo cruza recibe daño y camina lento un momento.
2. **Toma un elemento**: un hechizo **cargado** de cualquiera de los dos lo tiñe 4 s (fuego quema, agua moja, viento empuja, piedra aturde, planta enreda, rayo electrocuta, luz encandila, sombra maldice).
3. **Amarra gigantes**: pasarlo **tres veces** por un jefe = nudo (Talos y Cronos).
4. **Engancha y arrastra**: columnas, piedras; el mástil del Argo los sostiene.
- No jala ni frena a los magos. Si se alejan mucho se adelgaza y deja de funcionar. Mejora con cada jefe: más largo (Talos), nudos más firmes (Medusa).
- Es **el mejor camino, no el único**; solo es obligatorio para amarrar a Talos y Cronos.
- El compañero automático sabe tensarlo, pasarlo y jalar. Si en un nivel no lo hace bien: se engancha solo al acercarse (plan B).
- En línea sale de la posición de los dos magos.

## Estilo
- **Cinemáticas = ánfora viva** (figuras negras sobre barro naranja, líneas grabadas, acentos rojo vino y blanco); **juego = todo color** (mármol, bronce, mosaico, mar). El paso de una a otro es el momento de cine.
- **Tres capas**: fondo lejano (se mueve menos), piso, y primer plano que pasa cerca de la cámara (transparente o fuera en pantallas chicas si tapa).
- Luz propia por lugar, sombras largas **ya pintadas** en el piso. Jefes mucho más grandes (Talos ≈ 3× Raijin; Cronos no cabe).
- **El oro significa algo**: solo el hilo, los puntos débiles y la meta brillan en oro.
- El mapa del mundo es el ánfora rota que se arma con hilo de oro. Borde de greca en la interfaz del Mundo 4.

## Los diez niveles (c27–c36, en orden)
| Nivel | Lugar y luz | Qué se hace | Entrada (8–12 s) | Momento grande |
| --- | --- | --- | --- | --- |
| c27 El ánfora rota | Delos, amanecer: mármol blanco, mar turquesa | Ingenio y lucha; se aprende el hilo: cortar, enganchar columnas y tumbarlas como puentes | Los magos caen del cielo y el mármol se arma bajo sus pies | Una columna enorme cae y se vuelve puente mientras corren |
| c28 El laberinto | Cnosos: columnas rojas, antorchas | Persecución: el Minotauro caza; casi invulnerable: hacerlo chocar contra columnas y tumbarlo con el hilo. El hilo deja rastro dorado en el piso | La cámara vuela por los pasillos hasta dos ojos rojos | Rompe una pared y empieza la persecución |
| c29 **Talos** | Puerto de Creta, mediodía: bronce y mar azul fuerte | Jefe | El faro del puerto se pone de pie | La caída: todo el puerto salta |
| c30 La nave Argo | Mar abierto, noche de tormenta, faroles | Defensa en un barco: sirenas (arrastran al borde; se engancha el hilo al mástil), remolinos de Caribdis, olas con aviso | Sube una ola altísima; del otro lado, la tormenta | Caribdis inclina el mar entero |
| c31 El hipódromo de Olimpia | Arena, tarde dorada, tribunas de figuras de ánfora | Carrera de carros, 3 vueltas, 6 rivales; cada mago maneja el suyo y lanza hechizos; el hilo entre los dos carros tumba rivales. Premio: los escudos contra Medusa | Presentación de los carros rivales | La última vuelta |
| c32 **Medusa** | Templo en ruinas de Corfú, atardecer verdoso | Jefe | Pasillo de estatuas; una sombra con serpientes en un escudo | Su mirada vuelve contra ella |
| c33 El caballo de Troya | Murallas de Troya, medianoche, antorchas | Sigilo y luego asalto: guardias con cono de luz, el hilo tensado los tumba en silencio; si los ven, se pelea y se sigue. Está la moneda de Caronte | Todo negro dentro del caballo; se abre la trampilla y entra la luna | Se abren las puertas y entra el ejército |
| c34 No mires atrás | Río Aqueronte, Hades frío: niebla violeta, flores pálidas | Escolta: Eurídice camina sobre el hilo tenso; si alguno se **devuelve** hacia ella se desvanece hasta el último farol. Plan B: solo se detiene | La barca de Caronte cruza la niebla | Los últimos pasos con la luz creciendo |
| c35 La escalera del Olimpo | Monte Olimpo, nubes doradas; nivel **vertical** | Batalla subiendo; altares: Zeus (rayo), Poseidón (ola), Atenea (escudo), Hefesto (forja), uno a la vez | Las nubes se abren y la montaña no termina | Zeus responde y un rayo parte la escalera |
| c36 **Cronos** | Reloj de sol gigante en el cielo, constelaciones | Jefe final en tres partes con punto de control en cada una | Las estrellas se apagan hasta que se abren sus ojos | Bajan las constelaciones de los vencidos |

- c31 y c33 se construyen **de últimos**; si no quedan a la altura se quitan y la historia sigue completa (los escudos ya están en el templo; Ariadna da la moneda).
- Enemigos nuevos: hoplita de ánfora (plano, negro, se rompe en pedazos), león de mármol, sirena, cíclope herrero, sombra del Hades, centinela de bronce. Cada uno con su elemento débil.
- Una sola regla nueva por nivel. No repetir: infierno de fuego, Cerbero (Mundo 2), monstruos de varias cabezas (Orochi).
- Barco: la cubierta queda quieta y el mar ya pintado se desliza.

## Jefes (todo aviso ≥ 0,5 s)
- **Talos**: gigante de bronce con pátina; vena de oro líquido y clavo en el talón. Pisotón con onda, rocas con sombra, barrido de mano; a media vida al rojo vivo (huellas ardiendo; el agua lo enfría y lo vuelve frágil). Casi no le duele el golpe directo: hilo ×3 por las piernas → cae → pegarle al clavo. Tres caídas, cada una cambia sus ataques. ~14 piezas.
- **Medusa**: cuerpo de serpiente, alas, 9 serpientes; estatuas alrededor. Mirada en abanico = mármol (máx. 2,5 s; el compañero libera). Las columnas tapan; 4 escudos de bronce se enganchan y le devuelven la mirada → al descubierto. Segunda parte: muda de piel, más rápida, despierta 3 estatuas. No muere: se le ve la cara de antes. ~40 piezas.
- **Cronos**: (1) **La hoz**: torso en el fondo, manos en la arena; cada corte deja un eco dorado que se repite igual 2,5 s después; si corta entre los magos rompe el hilo (se ata al juntarse). (2) **El devorador**: arrastra hacia su boca; enganchar el **ónfalo** y dárselo. (3) **El titán**: baja; Talos le sostiene la hoz, Medusa le petrifica un brazo, Eurídice devuelve una vida (una vez cada uno); final: amarre de tres vueltas y hechizo de los dos a la vez. Nunca detener la pantalla: se confunde con un tirón. ~20 piezas + fondo.
- Se construyen como **marionetas**: cada pieza se pinta una vez en grande y con textura; en la pelea solo se mueven.
- Presentación de jefe 10 s, despedida (sube al cielo) 8 s.

## Dificultad (dos personas simuladas que ven los avisos, un intento)
Medido: Cóndor 81 %, Buziraco 81 %, Kitsune 100 %, Raijin y Fujin 98 %, Orochi 50 %. Metas: Talos 90–95 %, Medusa 80–85 %, Cronos 50–55 % (con puntos de control). Niveles sin jefe: de 9–10/10 en c27 a 8/10 en c35. Medir con nivel humano (`test/persona.js`, `gods.js`).

## Magos
| | Ténaro, guardián de la puerta | Icaria, la que voló hacia el sol |
| --- | --- | --- |
| Manos | Piedra + Sombra | Viento + Luz |
| Fusión propia | Fosa | Cometa |
| Rasgo | **Peso de tumba**: si el rival lleva su maleficio, la Piedra lo hunde 0,5 s | **Alas de cera**: tras el Cometa, 2,5 s de alas: corre más, vuela sobre agua, lava y vacío, y su luz atraviesa tormentas; si la queman, las pierde |
| Vida (de partida) | ~150, un poco lento | ~126, muy rápida (1,12) |
| Fuerza | **Igual a Tatacoa** | Buena, un escalón abajo |

Medido el 16 dic (180 peleas por casilla, ±7): Tatacoa 67 % normal / 46 % hábil; Ténaro (150, con rasgo) 61/55; Icaria (126, sin rasgo) 51/54. Por cuidar: Ténaro le gana a Tatacoa 73–93 % en el mano a mano → bajar a ~60 %; Icaria le gana solo 15–33 % → subir a ≥ 40 %. **Ninguno de los 15 baja.**

Cómo se ve cada poder (misma fuerza, dibujo propio):
- Ténaro: Piedra = pedazo de columna lanzado por una mano de sombra · Muro = lápidas con manos · Zarpa = mano negra de uñas moradas · Paso de sombra = se hunde y sale en otro lado · Fosa = se abre la puerta del Hades con dos columnas · Gran = el templo de su corona se completa, gigante, detrás. Corona de templo roto, grietas moradas, pasos que dejan sombra.
- Icaria: Ráfaga = aletazo con plumas · Remolino = plumas en espiral · Destello = pluma encendida · Rayo de sol = las alas reflejan el sol · Cometa = se envuelve, sale ardiendo y las abre · Gran = el sol entero y ella lo cruza. Laurel de oro, alas que se recogen al caminar y se abren al cargar.
- Cada uno con 3 atuendos (como los demás). Diseñados y guardados para después: **Meteora** (piedra y luz, «Muro de prisma») y **Lemnos** (piedra y rayo, «Corriente»).

## Desbloqueo de magos por mundo
| Magos | Cuándo |
| --- | --- |
| 1–9 Candela, Yuma, Frailejón, Puracé, Iguaque, Catatumbo, Cocuy, Tatacoa, Galeras | Desde el inicio |
| 10–13 Zuhé, Chía, Mapalé, Tota | Al vencer a Tragaluz (c10) |
| 14–15 Fuji, Yoshino | Al vencer a Buziraco (c18) |
| 16–17 Ténaro, Icaria | Al vencer a Orochi y el Borrón (c26) |

- Bloqueados: silueta oscura con sus dos colores y «Se gana al vencer a…». Al ganarlos: presentación de ~6 s y «¡Nuevo mago!».
- **A nadie se le quita nada**: quien ya venció a esos jefes los tiene; quien ya ganó duelos con uno lo conserva, y sus atuendos.
- La máquina sí puede usarlos antes. Torneos y «al azar» sortean solo entre los que ese aparato tiene.
- En línea: opción del anfitrión **«Prestar mis magos a la sala»** (opcional).

## Lo que no se promete
3D; actores de voz, griego real u orquesta grabada (todo es sonido generado); cero tirones en cualquier celular (sí: ninguno por repintar el mapa).

## Fases
1. **Sin tirones** en los mundos 2 y 3 + prueba automática. *Hecha (3.7).*
2. **Transición + bienvenida + c27 completo** (hilo, tres capas, estilo, música, entrada). *Hecha.* Ignacio la probó: «te quedó hermoso, no bajes el nivel».
3. **Ténaro e Icaria + desbloqueos** (nivelados, atuendos, presentación). *Hecha.*
4. c28, c30, c34, c35. *Hecha.*
5. Jefes c29, c32, c36. *Hecha.*
6. c31 y c33. *Hecha: los dos se quedan.*
7. Final abierto, ánfora como mapa, **4 a 6 mapas de duelo escogidos entre los mejores**, logros, en línea, atuendos difíciles: Bronce de Talos, Mirada de Medusa, Ánfora viva, Alas de Ícaro y el mítico Hilo del Destino. *Hecha: seis escenarios.*
8. Revisión final (PC, celular, en línea, uno y dos jugadores) y publicar. *Hecha: Sortilegio 4.0.*

## Versión de prueba
Para que Ignacio pruebe en su celular **con su progreso** sin que les salga a los demás: se compila a `docs/prueba/sortilegio.html` (mismo sitio que la app, así que lee lo guardado `srt_`), sin enlace desde la app. Dirección: https://igaviria0001-ops.github.io/gamehub/docs/prueba/sortilegio.html

## Bitácora (lo más nuevo abajo)
- **16 dic 2026, 17:05** — Plan aprobado. Rama `mundo4` creada desde `main` (e3e4ec5).
- **16 dic 2026, ~17:50** — **Fase 1 hecha y publicada (Sortilegio 3.7).** El suelo se pinta con generadores (`ArtGround.paint`,
  `ArtInk.paint`, cada `yield` es un punto donde se puede parar) y `10n-warm.js` (`Warm`) los corre por pedacitos: 9 ms por cuadro
  en la cinemática (que además ya no dibuja el juego por debajo), 7 en la entrada y el conteo, 2,5 en plena partida. Prepara las
  estaciones que puede tener el mapa, sus árboles y **un parche por cada puerta o puente** (cómo queda el suelo abierto); al
  abrirse, `Warm.open(G, o)` pega el parche. Se sueltan los mapas viejos (quedan los dos últimos). Sin `ctx.filter` en vivo (seto,
  árboles, puesto, estela de tinta) ni sombra difuminada en la barra de Embrujo. Si la calidad baja sola, ya no se repinta el mapa.
  Medido (`test/tirones.js`, celular simulado, antes → ahora, peor cuadro): puente de c11 4856 → 315 ms (normal 205), puerta de c2
  3800 → 206, puente de c5 4454 → 371, cerca de c19 3055 → 219, puente de c22 5079 → 296, cambio de estación 706–771 → 298–411.
  Mapas idénticos punto por punto a los de antes. `offline-eq` igual salvo el brillo del Embrujo. En línea OK.
  **Para el Mundo 4**: todo mapa nuevo pasa por `Warm` y por `test/tirones.js` (`MAS=26,27…` suma niveles).
  Para probar en línea aquí: `npm i wrangler` en una carpeta aparte y `wrangler dev --port 8799` desde `servidor/`.
- **16 dic 2026, noche** — **Fase 2 hecha en la rama `mundo4`** (transición, bienvenida, hilo y nivel 27). **Está en la parada**: falta
  que Ignacio lo pruebe en su celular antes de seguir con la fase 3. No está en la app publicada (solo en la versión de prueba).
  - **Archivos nuevos** (`juegos/sortilegio/src/`): `10o-anfora.js` (`Anfora`: piezas de cerámica, Cronos por partes, ánfora, gota,
    `gold()` para el hilo), `10q-film-w4.js` (`FilmW4`, películas `gota` 46 s y `conexion` = 8,6 s del final del 3 + `gota`, la vista de
    Delos `vista`, la escena viva `amanecer` y la bienvenida `welcome`), `07g-world4.js` (`W4`: reglas del hilo, criaturas, objetos,
    compañero y `C27`), `10p-art-w4.js` (`ArtW4` + `THEMES.delos`: mar, piso, sprites, hilo, objetos, película `inc27`),
    `11e-music-gr.js` (`MusicGr`: lira, aulós, tímpano, krótalos, coro; estilos `gota` y `delos`; efectos sueltos; voz de Ariadna).
  - **Reglas del hilo en números**: entero hasta 560, se adelgaza hasta 700 y más lejos no existe. Toca a un enemigo: frena 0,45 s y corta
    8 (13 si está teñido) cada 0,8 s, y rompe el escudo. Se tiñe 4 s con un hechizo **cargado** (`cast` nivel 2) o una fusión. Se engancha
    a una columna cuando la toca por el medio; si los dos la pasan hacia `dx,dy`, se inclina (`tilt` 0→1) y cae. Los hechizos también la
    inclinan (plan B). Va en `G.cs` (`hook`, `hEl`, `hT`), así viaja en línea solo. `W4.hilo(G)` da los puntos; `W4.distHilo` la distancia.
  - **Objetos nuevos**: `columna` (`x,y,h,r,dx,dy,rect,peso,big,when`; `rect` son las celdas que quedan de puente: usar **dos filas**, o
    sea `y` de 410 a 470 con la columna en 440, y dejar ~120 de piso entre la columna y el borde para poder jalar), `crumble` (una isla
    entera que se parte: `time` segundos y se borra), puente `look: 'losas'`, salida `look: 'grieta'`. Las columnas y losas no repintan el suelo
    (en temas con cielo, `BRIDGE` se pinta como vacío), por eso no congelan.
  - **Nivel**: se arma con `paint`, `props` (adornos; `solid` = radio que no se atraviesa), `greca` y `mosaic` (mosaico del piso), `go` (a dónde
    van dos compañeros solos) y `script` por etapas `G.cs.st`. Sombras largas y mosaico se pintan en `ArtW4.deco`, dentro del generador del suelo.
  - **Criaturas**: hoplita (escudo: de frente solo entra el 22 %; lanzazo con aviso de 0,62 s), arquero (aviso 0,95 s), polemarca (escudo que
    vuelve a los 8 s, embestida 0,75 s, golpe de escudo 0,8 s).
  - **También cambió para todos los mundos**: el suelo del nivel se pinta por pedacitos **antes** de mostrarlo, con un aro dorado que se llena
    (`Warm.need/wait`; antes la pantalla se quedaba quieta 2–3 s en un celular; en línea no se espera); lo que cubría el mapa entero se
    pinta por franjas; el invitado en línea ahora sí ve abiertas las puertas (antes las seguía viendo cerradas); las estrellas de la pelea
    final se guardan antes de la cinemática; con dos en un mismo celular los subtítulos van arriba (abajo los tapaban los botones); el
    atuendo Prisma sigue pidiendo solo las estrellas de los tres primeros mundos. El compañero automático no se queda en la esquina de un puente.
  - **Pruebas nuevas** (`juegos/sortilegio/test/`): `w4menu.js` (quién ve qué: 11 comprobaciones), `w4shot.js` (fotos del nivel), `filmshot.js` y
    `filmperf.js` (cinemáticas: tira de cuadros y rendimiento), `c27.js` y `c27humano.js` (el nivel con compañeros y con una persona
    simulada), `campdif.js` (dificultad de cualquier nivel), tres escenas más en `tirones.js`; y `test/netw4-srt.js` (en línea).
  - **Medido** (celular simulado): c27 normal 249 ms, peor 292–364 (c11: 254); ningún lienzo grande en plena partida. La transición promedia
    68–84 ms por cuadro (el final del Mundo 3: 100). Dos compañeros buenos lo pasan en 79 s con 182 de daño (c22: 99 s y 298); torpes, 95 s y 301.
    Una persona simulada con el compañero gana 13 de 14 (la que falla es la máquina que se confunde, no el nivel).
  - **Cómo retomar**: rama `mundo4`. Compilar la prueba: `node build.js` y `node tools/prueba.js` (copia `docs/games/sortilegio.html` a
    `docs/prueba/sortilegio.html`); esa carpeta es lo único que se lleva a `main` mientras el mundo no esté listo. En `/prueba/` el Mundo 4
    está abierto aunque no se haya vencido al Borrón, y la marca «ya la vio» es otra (`srt_w4prueba`), para no gastar la de verdad (`srt_w4visto`).
  - **Falta de la fase 2**: lo que diga Ignacio. En la transición, Ténaro e Icaria saldrán de los pedazos cuando existan (fase 3).
- **16 dic 2026, 19:11** — Ignacio probó la fase 2: «te quedó hermoso, no bajes el nivel… la animación está maravillosa». Pidió **hacer todas las fases que
  siguen de corrido, sin preguntarle**, bien planificadas y al mismo nivel.
- **Fase 3 hecha (rama)**: Ténaro (145 de vida, 0,95) e Icaria (126, 1,12) en `02-magic.js`; rasgos `tomb` (Piedra sobre maleficio: hunde 0,42 s; no dentro de una
  tormenta) y `wings` (2,5 s de alas tras el Cometa; si arde las pierde; su luz atraviesa y achica las tormentas de arena). Dibujo propio en `10r-art-magos4.js`
  (`ArtM4`: adornos que van con cualquier atuendo —campo `adorn`/`adornC` del look—, hechizos, Gran Sortilegio, lápidas, silueta del bloqueado). Tres atuendos cada uno.
  Medido (630 peleas, normal/hábil): Tatacoa 65/50, Ténaro 63/49, Icaria 59/58. Mano a mano con Tatacoa: Ténaro 69/79 (como Puracé 79/88 y Frailejón 88/92: la tierra
  le gana a la tormenta), Icaria 34–54/57. Ninguno de los 15 bajó.
  `07h-magos.js` (`Magos`): quién está libre, azar, préstamo en línea (opción «Prestar mis magos», prendida de fábrica; `shared/netplay.js` manda `extra()` a la sala y
  `lend()` la recibe). Presentación `FilmW4.nuevos([...])`. En la transición, Ténaro e Icaria salen de los pedazos. Pruebas: `test/desbloqueo.js`, `test/magos4.js`.
- **16–17 dic 2026 — Fases 4, 5 y 6 hechas: los nueve niveles que faltaban.** Cada uno tiene su archivo de reglas (`07…`) y su archivo de dibujo y
  cinemática (`10…`), y se registra solo en `W4.LV` / `ArtW4.TEMA`; `07z-w4-orden.js` los pone en orden (para quitar o mover uno, solo ahí).

  | Nivel | Reglas | Dibujo, música y entrada | Lo que hay que saber |
  | --- | --- | --- | --- |
  | c27 Delos | `07g-world4.js` | `10p-art-w4.js` | el hilo, columnas que se enganchan y caen |
  | c28 Laberinto | `07i-w4-creta.js` | `10s-art-creta.js` | el Minotauro solo se duele cuando choca y lo amarran (3 pasadas del hilo) |
  | c29 Talos | `07m-w4-talos.js` (también la **fábrica de jefes** `W4.jefe`, `W4.golpe`, `W4.onda`, `W4.paz`, `W4.camJefe`) | `10w-art-talos.js` | 3 nudos → cae → clavo; 3 caídas. 800 de vida |
  | c30 La Argo | `07j-w4-mares.js` | `10t-art-argo.js` | amarrarse al mástil (hilo enganchado, uno a cada lado) aguanta olas y sirenas |
  | c31 Hipódromo | `07p-w4-hipodromo.js` (`W4.pista()` arma pistas de cualquier tamaño) | `10z1-art-olimpia.js` | carros con inercia; cada derrota afloja 3 % a los rivales |
  | c32 Medusa | `07n-w4-medusa.js` | `10x-art-medusa.js` | la mirada es un abanico que cortan las columnas; escudos que cuelgan del hilo |
  | c33 Troya | `07q-w4-troya.js` | `10z2-art-troya.js` | guardias con cono de luz (`sos` 0→1 = sospecha); el hilo los duerme; si ven, pelean (`al`) y siguen |
  | c34 No mires atrás | `07k-w4-hades.js` | `10u-art-hades.js` | Eurídice sobre el hilo; la regla de «mirar atrás» es solo para personas |
  | c35 Olimpo | `07l-w4-olimpo.js` | `10v-art-olimpo.js` | altares: Poseidón, Atenea, Hefesto, Zeus. Barandas para no caerse |
  | c36 Cronos | `07o-w4-cronos.js` | `10y-art-cronos.js` | tres partes con punto de control (`W4.CRO.cp()`), ecos, ónfalo, ayudas, amarre final de 3 nudos |

  `L.bite` multiplica el daño que reciben los magos en ese nivel: es la perilla más fácil para volverlo más suave o más duro.
  `W4.zonas` / `G.w4z` le dicen al compañero automático qué piso va a doler (con la demora de una persona). `L.cam` mueve la cámara por nivel.
  **Dificultad medida** (`test/jefes4.js`, un intento; dos personas simuladas torpes / normales / hábiles): Talos (sin medir con torpes) / 83–100 / 100 %, Medusa 75 / 92–100 / 100 %,
  Cronos 50 / 67 / 100 % (sin contar puntos de control), hipódromo 50 / 58 / 75 %. Una persona con el compañero: Talos 8 de 10, hipódromo 8 de 8.
  Los niveles sin jefe se ganan casi siempre, con 4 a 6 vidas al final (c22 del Mundo 3: 3; c25: 5).
- **Fase 7 hecha.** `10z3-final-w4.js`: película `fin36` (44 s: Cronos devuelve la hoz vuelta trigo → el ánfora se cose → las Moiras no encuentran la punta del hilo,
  que se va tensa hacia lo oscuro de la repisa y da dos jalones → negro; **no dice qué hay allá**), y el **ánfora como mapa** (`FilmW4.mapa`, diez pedazos que se
  cosen al ganar) con un dibujo por tarjeta (`FilmW4.tarjeta`). **Seis escenarios de duelo** en `07y-arenas-w4.js` + `10z4-art-arenas.js`: Delos, La cubierta de la Argo,
  El templo de Medusa, El hipódromo, Las calles de Troya y El reloj del cielo; cada uno con su evento (`paso`, estado en `G.ev`, viaja en línea solo) y lo que la
  máquina debe evitar (`zonas`). En Tejo, Sumo y Altar el centro se despeja solo (`G.sinC`). Cinco atuendos en `10m2-art-outfits4.js` (Talos: c29; Medusa: c32;
  Ánfora viva: c36; Alas de Ícaro: c35 con 3 estrellas; Hilo del Destino: las 30 estrellas) y cuatro logros.
- **Fase 8 hecha: Sortilegio 4.0.** En línea: el mármol de Medusa y el carro viajan (`MF` en `12b-net.js`) y el carro del invitado responde al instante (`moveGhost`).
  Tirones (celular simulado): ningún nivel ni escenario nuevo crea lienzos grandes en plena partida; peor cuadro 223–391 ms con lo normal en 190–340 (igual que los demás).
  **Pruebas nuevas**: `w4lv.js` (fotos de cualquier nivel por escenas: `LV=33 E=sigilo V=cel`), `jefes4.js` (dificultad con personas simuladas), `w4mapa.js`, `arenas4.js` y
  `arenas4bot.js` (escenarios: fotos y partidas entre máquinas en todos los modos), `tirones.js` con `MAS=` y `ARENAS=`, `outfit3big.js` con `W4=1`, y `test/netw4b-srt.js`
  (todos los niveles y escenarios en línea: se arma cada escena en el anfitrión y se comprueba que el invitado vea lo mismo).
  **Arreglo para todos los mundos**: una cinemática podía quedarse congelada si el primer cuadro llegaba con el reloj atrasado (`10l-film.js`).
  La versión de prueba (`docs/prueba/`) queda con **los diez niveles abiertos**, para probar cualquiera sin haber ganado los anteriores.
- **18 dic 2026 · Sortilegio 4.1.** Medusa redibujada y con mejor animación (alas de plumas, brazos y manos con garras, cara, serpientes vivas, poses y cinemática) y **sonido épico en todo el juego**: orquesta grabada, voces habladas de verdad en griego para las 140 frases, gritos de los magos y momentos épicos. Todo explicado en [SONIDO.md](SONIDO.md).
