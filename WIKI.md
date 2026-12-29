# Wiki de GameHub — cómo funciona, cómo se pone al día y bitácora

Pedido de Ignacio (18 dic 2026): una wiki como las de Fandom pero **mejor**: muy completa (todos los juegos, personajes,
mapas, jefes, modos, coleccionables, consejos, solución de problemas y un poco de historia), con enlaces en las palabras
que llevan a otra página, **buscador muy bien hecho**, práctica y fácil en el celular, sin tanto detalle técnico. Además,
en la portada de GameHub y de cada juego, un puntito discreto con **?** que lleva a la wiki.

- **Dirección:** https://igaviria0001-ops.github.io/gamehub/wiki/ (corta; lleva a `docs/wiki/`). Cada juego abre
  `…/docs/wiki/?desde=<juego>#/<juego>`.
- **No necesita nada de Ignacio:** vive en el mismo GitHub Pages de GameHub.

## Cómo está hecha

```
wiki/
  build.js              arma docs/wiki/ (node wiki/build.js)
  index.html            la dirección corta /gamehub/wiki/ → docs/wiki/ (conserva lo que va después de #)
  app/                  la página: plantilla.html, wiki.css, wiki.js (una sola hoja: inicio, portadas, artículos, buscador, vistas previas)
  contenido/<juego>.js  los artículos de cada juego (gamehub, tira-y-afloja, ventolera, sortilegio, vertigo, babel)
  datos/<juego>.json    lo que sabe cada juego por dentro (sale de su código con tools/extraer.js)
  img/<juego>/          imágenes propias (tools/imagenes.js); las de assets/shots se copian solas a img/shots
  tools/                extraer.js · imagenes.js · prueba-buscador.js · fotos-wiki.js · q.js y explora.js (para mirar datos de un juego)
docs/wiki/              lo que se publica (lo genera build.js: no editar a mano)
```

- **Artículos:** cada `contenido/<juego>.js` devuelve una lista de objetos `{ id, titulo, grupo, tipo, resumen, alias,
  palabras, ficha, cuerpo, relacionados, img, banner, sabias, enlazar }`. `cuerpo` es un markdown propio (explicado arriba de
  `renderBlocks` en `build.js`): `##` secciones, tablas, `> [!consejo|cuidado|dato|historia|secreto|spoiler|nota]`,
  `[[id|texto]]`, `{{tarjetas grupo=…}}`, `{{barra:v:max}}`, `{{rareza:epico}}`, `{{chip:texto:#color}}`, imágenes.
- **Las tablas salen de los datos reales** (vida, daño, cómo se gana cada atuendo…), así que si un juego cambia, la wiki
  también, al volver a extraer.
- **Enlaces solos:** el título y los alias de cada artículo se vuelven enlace la primera vez que salen en cada sección
  (mismo juego primero, luego GameHub). `enlazar: ['=Tormenta']` = solo con esa mayúscula (palabras que también son comunes).
- **Buscador** (en `wiki.js`, la misma normalización que `build.js`): sin tildes, plurales, raíces de verbos («cambié» →
  cambiar), sinónimos (`SIN_GRUPOS`: «skin» → atuendo/pintura…), errores de escritura (distancia de edición), busca dentro de
  cada sección y la muestra debajo de su artículo, filtro por juego, mejor resultado con foto. Índice invertido en
  `docs/wiki/datos/indice.json`; las páginas de cada juego en `docs/wiki/datos/<juego>.json` (se bajan al abrir ese juego).
- **Sin internet:** la wiki **completa** se guarda en el aparato. `docs/wiki/sw.js` (alcance `docs/wiki/`; no toca el de GameHub) guarda al
  instalarse la página, todos los textos y las letras; las fotos las baja `shared/sin-internet.js` (desde la wiki o desde la portada de GameHub,
  Ajustes → Jugar sin internet) siguiendo la lista `docs/wiki/sin-internet.json`. Las dos cosas las escribe `wiki/build.js`: una página o una foto
  nueva entra sola. Cada archivo se guarda con su huella en la caja `ghwiki-archivos`, así que al actualizar solo se baja lo que cambió. Las
  versiones nuevas de la wiki **no** hacen salir «Hay una versión nueva» en GameHub (no están en su huella).
- **Botón ?:** `Hub.wiki(página)` en `shared/hub-link.js` (abre la wiki en otra pestaña; dentro de GameHub usa la dirección de la
  portada). Cada juego lo pone en su portada (arriba a la derecha; en BABEL junto a Opciones, dibujado en su lienzo).

## Poner la wiki al día (cuando cambia un juego)

```sh
node build.js                       # para tener juegos/<juego>/test/index.html al día
node wiki/tools/extraer.js [juego]  # datos frescos → wiki/datos/<juego>.json
node wiki/tools/imagenes.js [juego] # (si cambiaron personajes, mapas o atuendos)
node wiki/build.js                  # → docs/wiki/   (con --estricto falla si hay enlaces rotos o imágenes que faltan)
cd docs && python3 -m http.server 8765 &   node wiki/tools/prueba-buscador.js   # que el buscador siga encontrando
```

Si el juego ganó algo nuevo que no sale de los datos (un modo, un jefe, una mecánica), agregar o cambiar su artículo en
`wiki/contenido/<juego>.js`. Escribir para jugadores: corto, en tú, sin jerga técnica.

## Bitácora

| Fecha | Qué |
|---|---|
| 18 dic 2026 | Investigación (Fandom: fichas portables, categorías, cajas de navegación; wiki.gg; buscadores con tolerancia a errores). Motor, contenido de los seis apartados (~270 artículos), buscador con prueba de 44 preguntas, imágenes, botón ? en GameHub y los cinco juegos. Rama `wiki`. |
| 18 dic 2026 | Revisión final y publicación: el sw.js de GameHub ya no toca `docs/wiki/` (la wiki tiene el suyo y funciona sin internet), notas en CLAUDE.md y GUIA-EDITAR.md, todas las pruebas de GameHub pasan (sin conexión: estado idéntico en todos los juegos; la única diferencia de imagen es el botón ?). Unida a `main`. |
| 18 dic 2026 | Compartir con el ícono correcto: al compartir un artículo salía el ícono del cubo de Rubik. Causa: el botón ? entra con `?desde=<juego>` y «Compartir» mandaba la dirección sin eso, una dirección que Chrome nunca abrió, así que tomaba el ícono de otra app del mismo sitio. Ahora `?desde` se guarda en la pestaña (sessionStorage `ghwiki-desde`) y se quita de la dirección al abrir, y lo compartido es siempre la dirección de la página abierta. Íconos de GameHub en todos los tamaños (img/favicon.ico, icono.png, icono-32, icono-180) y vista previa completa (og/twitter) en la wiki y en la dirección corta `wiki/`. Comprobado en un perfil real de Chrome (su base de íconos guarda el de GameHub para la dirección compartida) y en `test/enlace.js`. |
| 29 dic 2026 | Wiki completa sin internet (pedido de Ignacio): antes solo quedaba guardado lo que ya se había abierto y cada versión nueva lo borraba. Ahora se guarda toda, aunque nunca se haya abierto; página nueva «Jugar sin internet»; estado al pie de la wiki; la dirección corta también abre sin red (`sw.js` de la raíz). Prueba: `test/sininternet.js`. |
