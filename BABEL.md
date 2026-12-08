# BABEL — plan, bitácora y cómo retomar

Quinto juego de GameHub. RPG de acción **cooperativo** para dos: suben juntos la Torre de Babel, cada piso es una cultura del mundo. Rama de trabajo: `juego-babel` (a `main` solo cuando esté probado).

- **Diseño completo (fuente de verdad):** doc «BABEL — diseño y plan» → https://claude.ai/artifact/UJzhcjXWdpiQa1YMJBQ9iN
- **Prueba de estilo vieja (descartada, estilo caricatura):** https://claude.ai/artifact/GCWVrpCxW8sdGBcCzsD7K9
- **Código:** `juegos/babel/` (id `babel`, prefijo de guardado `bab_`).

## Lo que Ignacio pidió (resumen)

- Cooperativo al centro; un modo chico de duelo (Arena) solo para el torneo.
- **Celular primero** esta vez (también PC con teclado).
- **Gráficos al centro**: «no solo bien, perfectos, hermosos». Varias fases solo de gráficos.
- **Estilo (8 dic 2026):** la prueba de caricatura se veía pobre. Conservar la vista y la forma (desde arriba, tres cuartos, personajes de lado) pero con **pixel art detallado + luz moderna**, «un poco» como su imagen de referencia (pixel art oscuro y detallado, armaduras con brillo de borde, capas, paisajes ricos), sin copiarla. Que parezca de un estudio de juegos.
- Guardar cada fase en GitHub por si se corta la red o la sesión.
- **8 dic (después de ver las fases 1 y 2):** estilo aprobado con más contraste y más detalle (suelo, personajes, profundidad). **Combate ágil como Dead Cells.** **Jefes coherentes** (una sola criatura con sentido en su cultura, nada de piezas pegadas). **Dos formas de jugar:** cada uno en su celular (en línea, lo principal, fluido y con datos móviles, sobre la base de GameHub) y los dos en un mismo celular (cada uno su mitad). **Partidas guardadas:** cada celular guarda sus héroes y varias partidas; en línea los dos se quedan con copia.

## Dirección de arte (cómo está hecho)

- El mundo se dibuja en un lienzo pequeño (`LW × LH`, alto fijo ~300 px de arte) y se agranda nítido (sin suavizado). Cámara con desplazamiento sub-pixel (se dibuja con 1 px de margen y se corre la imagen grande).
- **Héroes** (`src/03-rig.js` + `03b-guard`, `03c-arch`, `03d-alch`, `03e-dancer`): esqueleto común con cinemática inversa, piezas comunes (botas, brazales, capa con pliegues), y cada oficio con su dibujo y sus animaciones. `Hero.get(oficio, jugador, equipo)` hornea y guarda en caché; el equipo va por piezas (`head, chest, cape, hands, feet, weapon`) con nivel 0 inicial, 1 del Lamassu, 2 mítico. La capa siempre es del color del jugador (J1 oro, J2 celeste).
- **Horneador de pixel art** (`src/02-pixel.js`): cada personaje/criatura/objeto se dibuja con código vectorial en un lienzo chico; luego se «pixela»: alfa en 0/1, colores llevados a la rampa de su material (paletas con cambio de tono en sombras y luces), contorno del color oscuro del material, luz de borde arriba-izquierda. Se hornea una sola vez al cargar (cuadros de animación en hojas).
- Encima, a resolución completa: luz (mapa de luz con `multiply`), brillos aditivos, partículas, letras y la interfaz.
- Paletas por piso en `src/01-pal.js`.

## Fases (detalle en el doc)

| # | Fase | Estado |
|---|------|--------|
| 0 | Diseño | ✔ |
| 1 | **Gráficos I** · motor visual y estilo (sala de Babilonia, Guardián, Arquera, criaturas) | ✔ (estilo aprobado con más contraste y detalle) |
| 2 | Combate en el celular | hecho (se afina con lo que diga Ignacio) |
| 3 | **Gráficos II** · personajes (4 oficios, animaciones, equipo por capas, retratos) | hecho (se sigue puliendo en las fases de gráficos) |
| 4 | La torre jugable (salas, dones, Ascensión, piso 1 + Lamassu, Subida, partidas guardadas) | ✔ |
| 5 | En línea con dos celulares | ✔ (falta la prueba real de Ignacio con dos celulares) |
| 6 | **Gráficos III** · mundo I (Babilonia, Egipto, Angkor) | — |
| 7 | Pisos 2 y 3 (Esfinge, Naga) | — |
| 8 | El RPG (equipo, forja, tejedora, mochila) | — |
| 9 | **Gráficos IV** · poderes y efectos | — |
| 10 | **Gráficos V** · mundo II (Andes, Escandinavia, Persia, Cima) | — |
| 11 | Pisos 4 a 6 y la Cima | — |
| 12 | BABEL viva | — |
| 13 | **Gráficos VI** · interfaz y menús | — |
| 14 | Modos y GameHub | — |
| 15 | Sonido y música | — |
| 16 | **Gráficos VII** · pulido final | — |
| 17 | Pruebas y lanzamiento | — |

## Cómo retomar

1. `git checkout juego-babel` y leer esta bitácora (abajo, la última entrada dice qué sigue).
2. `node juegos/babel/build.js` → `juegos/babel/test/index.html`.
3. Capturas: `node juegos/babel/test/shots.js` (celular 844×390 y PC 1280×720) en `juegos/babel/test/shots/`. Prueba de combate: `node juegos/babel/test/combate.js`. Torre (jefe, Subida, piso 2, partidas, pausa): `node juegos/babel/test/torre.js`.
   (En la nube de Claude: `NODE_PATH=/opt/npm-tools/node_modules PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers`.)
   Vista en claude.ai: artefacto «BABEL — fase 1 (estilo pixel art)» → https://claude.ai/artifact/9UxziCk6mYf4nkhBZDvo5C (se republica con `dist/babel.html`).
4. Ya está en `build.js` de la raíz y en el catálogo como juego **en construcción** (`LAB` en `app/catalog.js`): no sale en la portada ni en el torneo, pero sí en la sala **En línea** (modos «Partida nueva» y «Seguir una partida»). La portada y el torneo (Arena) se conectan en la fase 14.
5. En línea: adaptador `juegos/babel/src/09n-net.js` (sobre `shared/netplay.js`). Prueba: `node build.js`, servir `docs/` en :8765 y `node test/netbabel.js` (con `MOB=1`, red de datos móviles simulada). `test/todo.sh` ya corre `netbabel`, `torre` y `combate`.

## Bitácora

| Fecha | Qué |
|---|---|
| 8 dic 2026 | Diseño escrito y aprobado. Prueba de estilo caricatura: Ignacio pide pixel art detallado con luz moderna. Fases reorganizadas (7 de gráficos). Rama `juego-babel` creada. |
| 8 dic 2026 | **Fase 1 (Gráficos I).** Motor de pixel art (`02-pixel.js`: paleta por material con trama, contorno selectivo, luz de borde), escala ~340 px de arte de alto (fraccional en celulares de alta densidad), luz suave que multiplica, brillos, rayos de sol, color de cine. Sala de Babilonia (muro de ladrillo vidriado con leones y rosetas, puerta en arco, jardines colgantes, losas, vía procesional, estanques, palmeras, lamassus, braseros con fuego animado). Guardián y Arquera con idle, caminar, 3 golpes, escudo, daño, disparo, hechizo. Gólem de barro y cría de mušḫuššu. Interfaz en pixel art (retratos, vida, Lazo, palanca, 4 botones). Demostración automática + Ascensión doble + Tormenta con estanques. Siguiente: fase 2 (combate en el celular). |
| 8 dic 2026 | **Fase 2 (combate).** Cada héroe lo maneja una persona o la máquina (`G.ctrl`). Celular: se elige el héroe en la portada tocando su lado; el otro es la máquina. PC: J1 WASD + J K L I, J2 flechas + 1 2 3 0 (o , . - M), entra cuando toca sus teclas. Guardián: combo de 3 golpes con búfer, Muro de escudo (bloquea de frente), esquive con invulnerabilidad y estela. Arquera: disparo con mira automática, Tormenta en cadena que electrifica los estanques. Gólem con aguante (solo el golpe fuerte lo interrumpe), mušḫuššu se lanza. Caer y levantar al compañero (aro de progreso); si caen los dos, se reinicia la sala. Oleadas (3) con anuncio y «¡Sala despejada!». Recarga visible en el botón especial. Pruebas: `test/combate.js`. Siguiente: que Ignacio apruebe el estilo; luego fase 3 (gráficos de personajes: 4 oficios con todas sus animaciones y equipo por capas). |
| 8 dic 2026 | **Ajustes pedidos por Ignacio.** Agilidad: golpes más rápidos (a1 0,26 s, a2 0,28, a3 0,42, disparo 0,28), correr a 120, rodar a 340 con invulnerabilidad y cancelando cualquier golpe, mantener ATAQUE para seguir, golpe en carrera (estocada / tiro rápido) con crítico, críticos por la espalda o interrumpiendo, cámara lenta al último golpe de la oleada, cámara que se adelanta. Criaturas más rápidas y oleadas más grandes. Contraste: paletas más hondas, contraste horneado en el fondo, contornos más oscuros del lado de la sombra, luz de borde más fuerte, ambiente más oscuro y braseros más fuertes, sombras de contacto. Suelo: cenefa vidriada, medallones de mosaico, losas rotas, piedritas, pétalos, polvo. **Dos en un celular** (portada: «Dos en este celular»; cada uno su mitad). Letra de pixeles guardada como imagen (la interfaz cuesta mucho menos). Siguiente: fase 3 (personajes con todo el detalle y animaciones rápidas: rodar, correr, golpes). |
| 8 dic 2026 | **Fase 3 (Gráficos II · personajes).** Ignacio pidió seguir sin preguntar en cada fase. Los cuatro oficios dibujados y jugables: Guardián (combo de 3, Muro de escudo que protege también al compañero de atrás, salto desde el escudo), Arquera (tiro rápido; mantener carga una flecha que atraviesa; Lluvia de flechas; marcar: el compañero pega +50 %), Alquimista (frascos en arco que dejan charco venenoso y frenan; Caldero que cura a los dos; frasco de cristal que protege al compañero de un golpe), Danzante (combo rapidísimo, el tercero en giro; Torbellino; se deja lanzar sobre un grupo). Animaciones: quieto, correr, rodar (vuelta completa), tres golpes con estela, especial, daño. Equipo por capas en tres niveles para los cuatro. Retratos e íconos de botones por oficio. Portada nueva: «Jugar» o «Dos en este celular» y elegir oficio en tarjetas (la máquina toma el que mejor combina). Tormenta queda para los dones de la fase 4. Siguiente: fase 4 (torre jugable y partidas guardadas). |
| 8 dic 2026 | **Fase 4 (parte 1): la torre y los dones.** Piso = campamento → 3 salas de combate (2 o 3 oleadas) → sala del jefe. Al despejar, las puertas del fondo se abren y muestran el premio de la sala siguiente (don, oro, salud, equipo; antes del jefe, «jefe»); se cruza caminando por la puerta. «Equipo» sube una pieza a nivel del Lamassu y se ve en el personaje. Dones (`07c-dones.js`): 7 Patronos con su estado (quemado, mojado, electrizado, enredado, congelado, resonante, maldito), 5 espacios por héroe, reacciones (descarga en cadena, estalla, arde), 4 dones dúo (Tempestad, Glaciar, Bosque ardiente, Eclipse), tarjetas que se reparten A-B-A (primero el que hizo menos daño); la máquina elige sola. Ascensión doble: uno la pide con Pareja y el otro confirma en 2 s (la máquina confirma sola). Siguiente: jefe Lamassu, Subida y partidas guardadas. |
| 8 dic 2026 | **Fase 4 (parte 2): el Lamassu, La Subida y las partidas. Fase 4 terminada (versión 0.5).** Jefe **Lamassu** (`04b-lamassu.js` dibujo y animaciones, `07d-boss.js` combate): toro alado con cabeza de rey, embiste (si choca con el muro queda aturdido y recibe críticos), se encabrita y pisa (ondas), aletea (empuja y lanza plumas), y a la mitad de la vida se enfurece (grietas que brillan, sellos que estallan bajo los héroes, más plumas y dos ondas). Al caer: partes, oro y el arma del Lamassu para los dos. **La Subida** (`07e-subida.js`): el piso del jefe sube por dentro de la torre ~50 s (fachada que pasa, cadenas, franjas de luz de las ventanas, polvo que cae, temblor); criaturas saltan a la plataforma; tres veces se traba un torno y hay que ir **los dos** y apretar **Pareja** (la máquina va sola; mientras está trabado no se sube y llegan más). Al llegar, piso 2 (por ahora otra vez Babilonia con criaturas más fuertes; Egipto llega en la fase 7). **Partidas guardadas** (`07f-partidas.js`, llave `bab_partidas`): varias a la vez (con la máquina o dos en este celular), se guardan solas al entrar y al despejar cada sala; portada con «Partidas» (lista con retratos, piso y sala, modo, oro; ✕ dos veces borra) y **pausa** (botón arriba o Esc: seguir / guardar y salir). Medallón del jefe ya no queda tapado por la vía procesional. Prueba nueva `test/torre.js`. Siguiente: **fase 5, en línea con dos celulares** (sobre `shared/netplay.js` y el servidor de GameHub; las partidas en línea se copian en los dos). |
| 8 dic 2026 | **Fase 5: en línea con dos celulares (versión 0.6).** BABEL entra a GameHub como juego en construcción (`LAB` del catálogo: solo en la sala En línea; fuente Cinzel y 4 fotos `assets/shots/babel-*.jpg`; prefijo `bab_` en la copia de seguridad). Adaptador `09n-net.js`: el anfitrión simula; el otro manda palanca y **contadores de botones** (un toque nunca se pierde) y recibe 20 instantáneas por segundo de ~430 bytes (≈ 30 MB por hora) más lo «lento» (equipo, dones, puertas, tarjetas) solo cuando cambia; golpes, letreros y anillos viajan como eventos y lo que es adorno (polvo, chispas, estelas, estados) lo hace cada aparato. **Predicción del héroe propio** (caminar y rodar responden ya; corrección suave). Elegir oficio en la sala de espera común; tarjetas de los Patronos: cada quien en su turno y en su aparato; si uno se queda sin señal 4 s, la máquina cubre su héroe hasta que vuelva. **Partidas en línea**: el anfitrión guarda y le manda la copia al otro; «Seguir una partida» deja al anfitrión elegir cuál (si el otro era el J1, se cambian los lugares para que cada uno siga con su héroe). Pausa en línea no detiene el juego («Volver a la sala»). Nombres de la sala sobre los retratos; teclas solo de los de ese aparato. Un error en un cuadro ya no congela el juego. Prueba `test/netbabel.js`: todo OK también con datos móviles simulados (colchón ~220 ms, sin cuadros congelados). **Para probarlo con amigos** tiene que llegar a `main` (la sala en línea solo funciona desde la dirección de GitHub Pages o la app instalada). Siguiente: fase 6, Gráficos III (Babilonia, Egipto y Angkor al nivel final). |
