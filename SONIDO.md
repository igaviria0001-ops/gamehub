# Sortilegio · sonido épico (pedido de Ignacio, 18 dic 2026)

> Archivo para retomar en cualquier chat. Lo hecho ya está en `main` (Sortilegio 4.1).

## Lo que pidió
- Mejorar **todo el sonido del juego**, épico en cada momento y según el personaje. Las voces robóticas le quitaban lo épico a las escenas.
- Las voces pueden ser de **estilo mitológico** (griego) en todos los mundos; no hace falta un idioma por país. **Los subtítulos sí tienen que leerse bien**; lo que dicen las voces no tiene que ser una traducción exacta, solo sonar del estilo correcto, con el tono adecuado y a tiempo.
- No gastar todo su límite en un solo detalle (p. ej. la voz de Medusa).
- Aparte (solo imagen): mejorar el aspecto y la animación de **Medusa** (c32), sin cambiar su atuendo.

## Cómo quedó
- **Orquesta de verdad** (`src/11f-orq-datos.js` + `src/11g-orquesta.js`): muestras grabadas del banco libre MusyngKite (General MIDI) — coro, voces «uuh», cuerdas, trémolo, contrabajo, violas, trompas, metales, trombones, timbales, taiko, arpa, oboe, golpe de orquesta, platillo al revés, campana; y de cada mundo: koto, shamisen, shakuhachi, flauta, quena (flauta de pan), marimba, guitarra, bajo acústico. MP3 mono en base64 (el juego sigue siendo un solo HTML que anda sin conexión). Sala de templo en estéreo. Cada instrumento se decodifica **solo cuando se pide** (poca memoria en el celular); mientras tanto suena el sintetizado de antes. Tope de 128 notas a la vez.
- **Los tres motores de música** usan los instrumentos grabados sin cambiar las composiciones: Colombia/menú/duelos (`11b`: tiple→guitarra, marimba, quena, bajo, bombo→taiko, colchón→cuerdas), Japón y Mundo 2 (`11c`: koto, shamisen, shakuhachi, fue→flauta, taiko, campana, arpa, coro, trompa), Grecia (`11e`: lira→arpa, aulós→oboe, coro, tímpano→timbal). En las peleas (capas 2 y 3) se suma una **capa épica** común (`Orq.epica`): cuerdas graves, coro y taiko según el acorde de cada compás.
- **Medusa** (`11i-medusa-son.js`): tema propio en 7/8 (Re frigio) con capas, lamento en Re mayor cuando recuerda su cara, y efectos (siseo, canto de sirena, el golpe que vuelve piedra, su grito al ver su reflejo, piedra que cruje y se rompe, escudo de bronce).
- **Momentos épicos** (`11j-epico.js`, gancho `Sound.EPIC` en `11-sound.js`): Gran Sortilegio (se carga y estalla), VS y «¡ya!», ronda y partida ganadas (fanfarria), caer, aviso y furia de jefes, jefe al descubierto, Embrujo listo.
- **Voces habladas de verdad** (`src/11h-voces-datos.js`, `11d-voice.js`): las **140 frases** de cinemáticas y niveles (Mundos 3 y 4) en griego con Piper (voz neuronal libre) y cada personaje transformado con WORLD (pyworld): Ariadna natural; Sumi más joven; Kitsune con doble voz; Yuki-onna casi susurro; Raijin, Cronos y Fujin dioses graves enormes; Orochi tres voces; el Borrón con eco al revés; Medusa imponente y luego humana. **Gritos de los magos** en cuatro registros (grave, hombre, mujer, aguda) con un toque de tono propio por mago. Se decodifican cuando hacen falta (se guardan las últimas 24). Si una frase no tiene grabación, suena la voz sintetizada vieja (para que nunca quede muda).
- **Medusa (imagen)** en `10x-art-medusa.js`: alas de hoz con plumas de verdad (antes se cortaban arriba), brazos y manos con garras (antes eran bloques con «escobas»), cara de gorgona nueva, cuello más largo, serpientes que ondulan, se abren en corona y atacan, poses nuevas (mirada con brazos arriba y alas abiertas, lanzar serpientes, muda de piel, manos al rostro al recordar). Cinemática de entrada con la cabeza que gira, brazos que suben, ojos que se encienden y temblor en el golpe. El final (cuando recuerda su cara) dura el doble para que se oigan Ariadna y las gracias de Medusa.

## Cómo regenerar
- Muestras: `python3 juegos/sortilegio/tools/orquesta.py` (baja de raw.githubusercontent.com; necesita ffmpeg).
- Voces: `python3 juegos/sortilegio/tools/voces.py` (baja los modelos de Piper de los releases de GitHub; `pip install piper-tts pyworld scipy`). **Si se agrega o cambia una frase** en el código, agregarla a `tools/voces-lineas.json` (quién, la frase exacta del subtítulo, la frase en griego) y regenerar. Piper se enreda con oraciones de una sola palabra: el programa lo detecta (sílabas por segundo) y junta la frase; si aun así sale rara, para.
- Pruebas: `node juegos/sortilegio/test/sonido.js` (volumen sintetizado vs. grabado por estilo, que todas las voces y gritos se decodifiquen, partida corta sin errores; deja WAV en `test/shots/son-*.wav`), `test/medgal.js` (Medusa grande en varias poses), `test/medshot.js` (Medusa en la pelea).

## Peso
- `sortilegio.html` pasó de ~2,3 MB a ~5,5 MB (orquesta ~1 MB, voces ~2,2 MB en base64). En memoria solo se decodifica lo que suena.

## Pendiente / ideas
- Lo que Ignacio diga al escucharlo (Claude no puede oír: todo se midió con análisis). Perillas fáciles: `MIX` (volumen y sala por instrumento) y la ganancia general de la música en `bus()` de `11g-orquesta.js`; `PERFIL` en `tools/voces.py`.
- Los Mundos 1 y 2 no tienen frases habladas (no las tenían antes). Rugidos propios por jefe: idea para después.

## Bitácora
- **18 dic 2026, 10:40 · música entrecortada (arreglado).** Ignacio notó que a veces la música se entrecortaba. Causa medida (`/tmp/diag.js`, celular lento simulado): la música se agendaba solo 0,12 s adelante y cualquier cuadro lento del juego la dejaba atrás (141 de 557 notas tarde contra Medusa); además cada frase y cada grito creaba su propia reverberación. Arreglo: agenda 0,35 s adelante y, si el juego se traba más, salta lo perdido; instrumentos preparados al elegir el tema y decodificados en pedacitos de ~5 ms; una sola sala y un solo eco para todas las voces; tope de notas contado por la hora en que termina cada nota. Resultado: 0–6 notas tarde (antes 141) aun con cuadros de 1 s, y ~50–65 notas a la vez (tope 128).
- **18 dic 2026, 10:55 · «El juego está tardando en arrancar».** Con el juego más pesado (5,5 MB) y datos lentos, abrirlo justo después de actualizar podía pasar de 25 s, porque el *service worker* siempre pedía primero los juegos a la red. Arreglo (para todos los juegos de GameHub, en `build.js`): los juegos y las imágenes se abren desde la copia guardada en el aparato; cada archivo lleva su huella y en cada versión nueva solo se baja lo que cambió; el reloj de «está tardando» (30 s) empieza cuando el juego ya está en el aparato, y si arranca tarde igual entra. Medido con datos de 400 kbps: Sortilegio abre en 0,1 s desde la copia (antes lo bajaba entero cada vez que había cambios).
