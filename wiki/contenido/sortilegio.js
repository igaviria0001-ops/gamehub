// Sortilegio: duelo de magos. Las tablas salen de wiki/datos/sortilegio.json (sacado del código del juego).
module.exports = (D, H, X) => {
  const A = [], J = X.JUEGO;
  const EL = Object.fromEntries(D.elementos.map(e => [e.id, e]));
  const ORD = ['fire', 'water', 'wind', 'earth', 'plant', 'bolt', 'light', 'shadow'];
  const fkey = (a, b) => ORD.indexOf(a) <= ORD.indexOf(b) ? `${a}+${b}` : `${b}+${a}`;
  const FUS = Object.fromEntries(D.fusiones.map(f => [f.id, f]));
  const elSlug = { fire: 'fuego', water: 'agua', wind: 'viento', earth: 'tierra', plant: 'planta', bolt: 'rayo', light: 'luz', shadow: 'sombra' };
  const elLink = id => `[[${elSlug[id]}|${EL[id].name}]]`;
  const elChip = id => `{{chip:${EL[id].name}:${EL[id].c}}}`;
  const fusSlug = f => 'fusion-' + f.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
  const LOCK = { c10: 'Vence a [[tragaluz|Tragaluz]] (nivel 10, final del Mundo 1)', c18: 'Vence a [[buziraco|Buziraco]] (nivel 18, final del Mundo 2)', c26: 'Vence a [[orochi-y-el-borron|Orochi y el Borrón]] (nivel 26, final del Mundo 3)' };
  const M = Object.fromEntries(D.magos.map(m => [m.id, m]));
  const lv = id => D.niveles.find(L => L.id === id);
  const img = n => H.img('sortilegio/' + n);

  /* ================= portada ================= */
  A.push({
    id: '', titulo: 'Sortilegio', tipo: 'Portada', banner: 'shots/sorti-volcan.jpg', img: 'shots/sorti-volcan.jpg',
    resumen: 'Duelo de magos con un elemento en cada mano: tocas, cargas o fundes las dos para crear 28 hechizos. Campaña en equipo de 4 mundos.',
    palabras: ['magos', 'hechizos', 'duelo de magos', 'juego de magos'],
    ficha: { titulo: 'Sortilegio', img: 'shots/sorti-medusa.jpg', pie: 'Medusa, jefa del Mundo 4.', filas: [
      ['Tipo', 'Duelo de magos en 2D, visto desde arriba'], ['Jugadores', '1 o 2 en un aparato · hasta 4 en línea'], ['Magos', `${D.magos.length}`], ['Elementos', `${D.elementos.length}`],
      ['Fusiones', `${D.fusiones.length}`], ['Escenarios', `${D.escenarios.length}`], ['Campaña', `${D.niveles.length} niveles en 4 mundos`], ['Versión', D.meta.version]] },
    cuerpo: `Cada mago lleva **un elemento en cada mano**. Tocar una mano lanza un hechizo rápido, sostenerla lo carga y **apretar las dos a la vez funde los elementos** en uno de los ${D.fusiones.length} hechizos de fusión. Los hechizos reaccionan con el terreno (el fuego prende la hierba, el agua deja charcos que el rayo electrifica) y las buenas combinaciones llenan el Embrujo hasta soltar el [[gran-sortilegio|Gran Sortilegio]].

> [!consejo] ¿Primera vez?
> Haz la [[escuela-de-magia|Escuela de magia]] (siete lecciones cortas) y lee [[como-se-juega|cómo se juega]]. Después prueba un duelo contra la máquina en **Aprendiz**.

## Empieza aquí

{{tarjetas grupo=Empezar}}

## Magos

Diecisiete magos: los seis del páramo, tres de elementos clásicos combinados distinto, cuatro de luz y sombra, dos del Japón y el dúo griego. [[magos|Ver la tabla para compararlos]].

{{tarjetas grupo=Magos}}

## La magia

{{tarjetas grupo=Magia}}

## Modos

{{tarjetas grupo=Modos}}

## La campaña en equipo

{{tarjetas grupo=Campaña}}

## Jefes

{{tarjetas grupo=Jefes}}

## Escenarios

{{tarjetas grupo=Escenarios}}

## Coleccionables y extras

{{tarjetas grupo=Extras}}`,
  });

  /* ================= empezar ================= */
  A.push({
    id: 'como-se-juega', titulo: 'Cómo se juega Sortilegio', grupo: 'Empezar', tipo: 'Guía', orden: 1, img: 'shots/sorti-paramo.jpg',
    resumen: 'Manos, cargar, fundir, beber de las fuentes, esquivar y apuntar: todo lo básico para tu primer duelo.',
    alias: ['cómo se juega', 'controles de sortilegio'], palabras: ['controles', 'teclas', 'manos', 'cargar', 'fundir', 'esquivar', 'apuntar', 'fuentes', 'mando', 'celular'],
    cuerpo: `## Lo básico

- **Tocar** una mano lanza su hechizo **rápido**.
- **Sostener** una mano carga un hechizo **más grande** (se llena el círculo de runas).
- **Las dos manos juntas** funden los elementos: es una [[fusiones|fusión]]. Hay una tecla para eso.
- **Esquivar** te hace intocable un instante. Tienes **2 cargas**.
- Gana la ronda quien tumbe al otro.

## Controles

${H.tabla(['', 'Jugador 1', 'Jugador 2'], [
  ['Moverse', '`W` `A` `S` `D`', 'Flechas'],
  ['Mano izquierda', '`F` o `C`', '`K`'],
  ['Mano derecha', '`G` o `V`', '`L`'],
  ['Fundir las dos', '`T` o `B`', '`O` o `0` del teclado numérico'],
  ['Esquivar', '`H` o `Espacio`', '`Ñ`'],
])}

Las teclas se cambian en **Opciones → Teclas**. Con mando: **Y** o el gatillo derecho funden.

**En el celular:** palanca a un lado, las dos manos al otro y el **rombo de fusión** en medio. Cada toque va al botón más cercano, y tocar las dos manos casi a la vez también funde. Para marcar a un enemigo, tócalo.

## Las fuentes

En cada escenario hay **fuentes mágicas**. Párate encima y **sostén una mano**: esa mano cambia al elemento de la fuente durante **3 usos**. Así cualquier mago puede usar cualquier elemento por un rato, y cada [[elementos|elemento]] abre fusiones nuevas.

Las fuentes **doradas** son de [[luz]] y las **moradas** de [[sombra]]: hay en cada escenario.

## Apuntar

El hechizo va a quien tengas **al frente** (la retícula lo marca). Con varios enemigos, camina un instante hacia el que quieres; mientras cargas, señala a otro con la palanca y el objetivo cambia. Justo después de esquivar, tu hechizo **carga el doble de rápido**.

## Rozar y el Embrujo

Si un hechizo te pasa **rozando** mientras esquivas, ganas Embrujo. Las combinaciones también lo llenan. Con la barra llena, tu siguiente fusión es un [[gran-sortilegio|Gran Sortilegio]].

> [!consejo] Para no perder el primer duelo
> 1. No te quedes quieto: casi todo se esquiva caminando.
> 2. Guarda una carga de esquive para los hechizos grandes.
> 3. Mira el suelo: si está mojado, el rayo pega más; si está seco, el fuego corre.`,
    relacionados: ['escuela-de-magia', 'elementos', 'reacciones'],
  });

  A.push({
    id: 'escuela-de-magia', titulo: 'Escuela de magia', grupo: 'Empezar', tipo: 'Modo', orden: 2,
    resumen: 'Siete lecciones cortas con un espantapájaros y una torreta. Terminarla da el atuendo Escamas de caimán.',
    alias: ['escuela', 'tutorial de sortilegio'], palabras: ['aprender', 'lecciones', 'tutorial', 'espantapajaros'],
    cuerpo: `La escuela enseña lo básico en siete lecciones, sin presión:

${D.escuela.map((l, i) => `${i + 1}. ${l.t}`).join('\n')}

Al terminarla ganas el logro **Aprendiz** y el atuendo **Escamas de caimán** ({{rareza:raro}}) para cualquier mago.`,
  });

  /* ================= la magia ================= */
  A.push({
    id: 'elementos', titulo: 'Elementos y hechizos', grupo: 'Magia', tipo: 'Mecánica', orden: 1,
    resumen: 'Los ocho elementos de Sortilegio, su hechizo rápido y su hechizo cargado.',
    alias: ['elementos', 'hechizos', 'hechizo rápido', 'hechizo cargado'], palabras: ['poderes', 'magia', 'cargado', 'rapido', 'daño', 'recarga'],
    cuerpo: `Cada elemento tiene dos hechizos: uno **rápido** (tocar la mano) y uno **cargado** (sostenerla). Los números son el daño de un golpe directo y la recarga en segundos.

${H.tabla(['Elemento', 'Rápido', 'Cargado'], ORD.map(e => { const [r, c] = D.hechizos[e]; return [elLink(e), `**${r.name}** · ${r.dmg ? r.dmg + ' de daño · ' : ''}${r.cd} s`, `**${c.name}** · ${c.dmg ? c.dmg + ' de daño · ' : ''}${c.cd} s`]; }))}

## Cada elemento en una frase

- ${elLink('fire')}: quema con el tiempo y prende el pasto. La Llamarada estalla.
- ${elLink('water')}: moja (el rayo pega más al mojado) y deja charcos. La Ola empuja.
- ${elLink('wind')}: rápido y empuja; la Ráfaga **devuelve proyectiles**. El Remolino atrapa.
- ${elLink('earth')}: el golpe más pesado. El Muro tapa hechizos.
- ${elLink('plant')}: la Semilla cae en arco; la Enredadera **enreda** (no te puedes mover).
- ${elLink('bolt')}: Chispa instantánea; el Relámpago cae del cielo. Contra mojados, devastador.
- ${elLink('light')}: rapidísima, atraviesa y **encandila** (el rival apunta mal un momento).
- ${elLink('shadow')}: deja **maleficio** (el siguiente golpe que recibe duele 35 % más). Su cargado, el Paso de sombra, te lleva detrás del rival.

> [!dato]
> Ningún mago empieza con todos los elementos, pero cualquiera puede usar cualquiera bebiendo de las [[como-se-juega#las-fuentes|fuentes]].`,
    relacionados: ['fusiones', 'reacciones'],
  });

  ORD.forEach((e, i) => {
    const [r, c] = D.hechizos[e], E = EL[e];
    const fs = D.fusiones.filter(f => f.id.split('+').includes(e));
    const magos = D.magos.filter(m => m.hands.includes(e));
    A.push({
      id: elSlug[e], titulo: E.name, grupo: 'Magia', tipo: 'Elemento', orden: 10 + i,
      resumen: `Elemento de Sortilegio: ${r.name} (rápido) y ${c.name} (cargado). Entra en ${fs.length} fusiones.`,
      alias: [], enlazar: [E.name, '=' + r.name, '=' + c.name],
      palabras: [r.name, c.name, ...fs.map(f => f.name)],
      ficha: { titulo: E.name, img: img(`el-${e}.webp`), filas: [['Rápido', `${r.name} (${r.cd} s)`], ['Cargado', `${c.name} (${c.cd} s)`], ['Fusiones', fs.length], ['Magos', magos.map(m => `[[${m.id}|${m.name}]]`).join(', ')]] },
      cuerpo: `## Hechizos

- **${r.name}** (rápido)${r.dmg ? `: ${r.dmg} de daño` : ''}, recarga ${r.cd} s.${r.burn ? ` Deja quemadura unos ${r.burn} s.` : ''}
- **${c.name}** (cargado)${c.dmg ? `: ${c.dmg} de daño` : ''}, recarga ${c.cd} s.${c.boom ? ` Estalla al llegar (${c.boom.dmg} de daño alrededor).` : ''}

## Fusiones con ${E.name.toLowerCase()}

${H.tabla(['Con', 'Fusión', 'Qué hace'], fs.map(f => { const o = f.id.split('+').find(x => x !== e) || e; return [EL[o].name, `[[${fusSlug(f)}|${f.name}]]`, f.tip]; }))}

## Magos que lo llevan

${magos.length ? magos.map(m => `- [[${m.id}|${m.name}]], ${m.title} (${m.hands.map(h => EL[h].name).join(' + ')})`).join('\n') : 'Ninguno lo lleva de fábrica: se bebe de las fuentes.'}`,
    });
  });

  A.push({
    id: 'fusiones', titulo: 'Fusiones (el grimorio)', grupo: 'Magia', tipo: 'Mecánica', orden: 2,
    resumen: `Las ${D.fusiones.length} fusiones que salen de juntar dos elementos. Cada una que descubres queda anotada en el grimorio.`,
    alias: ['fusiones', 'grimorio', 'fusión', 'combinaciones de elementos'], palabras: ['fundir', 'dos manos', 'mezclar elementos', 'combinacion'],
    cuerpo: `Apretar **las dos manos a la vez** funde sus elementos. La primera vez que haces una fusión queda anotada en el **grimorio** (pantalla *Grimorio y logros*).

> [!consejo] Para completar el grimorio
> Con un solo mago solo tienes una fusión. Bebe de las [[como-se-juega#las-fuentes|fuentes]] para cambiar una mano y probar las demás. Descubrir 14 da el atuendo **Vestidura rúnica** y las 28, **Piel de dragón**.

${H.tabla(['Fusión', 'Elementos', 'Qué hace', 'Recarga'], D.fusiones.map(f => [`[[${fusSlug(f)}|${f.name}]]`, f.id.split('+').map(x => EL[x].name).join(' + '), f.tip, f.cd + ' s']))}

## Elementos dobles

Fundir dos manos del **mismo** elemento (por ejemplo, después de beber de una fuente) lanza un **Doble**: el hechizo cargado de ese elemento, más fuerte y más grande (*Doble llamarada*, *Doble ola*…).`,
    relacionados: ['elementos', 'gran-sortilegio', 'magos'],
  });

  D.fusiones.forEach((f, i) => {
    const [a, b] = f.id.split('+'), firma = D.magos.filter(m => fkey(m.hands[0], m.hands[1]) === f.id);
    A.push({
      id: fusSlug(f), titulo: f.name, grupo: 'Fusiones', tipo: 'Fusión', orden: i,
      resumen: `Fusión de ${EL[a].name} y ${EL[b].name}: ${f.tip}`,
      palabras: [EL[a].name, EL[b].name, 'fusion'], tarjeta: `${EL[a].name} + ${EL[b].name}`, enlazar: ['=' + f.name],
      ficha: { titulo: f.name, img: img(`fus-${f.id.replace('+', '-')}.webp`), filas: [['Elementos', `${elLink(a)} + ${elLink(b)}`], ['Recarga', `${f.cd} s`], ['Firma de', firma.map(m => `[[${m.id}|${m.name}]]`).join(', ') || '—']] },
      cuerpo: `${f.tip}

## Cómo sacarla

${firma.length ? `${firma.map(m => `[[${m.id}|${m.name}]]`).join(' y ')} la ${firma.length > 1 ? 'tienen' : 'tiene'} de fábrica: con las dos manos juntas sale de una.` : 'Ningún mago la tiene de fábrica.'} Cualquier otro mago puede sacarla bebiendo ${EL[a].name.toLowerCase()} o ${EL[b].name.toLowerCase()} en una [[como-se-juega#las-fuentes|fuente]] hasta tener los dos elementos en las manos.

Con el Embrujo lleno, esta fusión sale como [[gran-sortilegio|Gran Sortilegio]]: más fuerte y más grande.`,
    });
  });

  A.push({
    id: 'reacciones', titulo: 'Terreno, reacciones y combinaciones', grupo: 'Magia', tipo: 'Mecánica', orden: 3,
    resumen: 'El fuego prende el pasto, el agua deja charcos que el rayo electrifica, la ventisca los congela. Las combinaciones llenan el Embrujo.',
    alias: ['reacciones', 'combinaciones', 'combos', 'terreno'], palabras: ['mojado', 'electrocutado', 'congelado', 'incendio', 'charco', 'hielo', 'lava', 'barro', 'pasto', 'quemadura', 'enredado', 'maleficio'],
    cuerpo: `El suelo de Sortilegio está hecho de casillas que cambian con los hechizos, y los hechizos reaccionan entre sí.

## El suelo

- **Pasto seco**: el fuego corre por él. Con el presagio [[presagios|Hojarasca]] arde con nada.
- **Charcos**: los deja el agua. **Mojan** a quien los pisa, y el rayo los electrifica.
- **Hielo**: la ventisca congela los charcos. Resbala (menos para [[cocuy|Cocuy]]).
- **Barro**: frena y no deja esquivar.
- **Enredaderas**: atrapan los pies.
- **Muros** de tierra: tapan hechizos hasta que se rompen.
- **Lava**: quema. El agua y el hielo la vuelven piedra por unos segundos.

## Estados

${H.tabla(['Estado', 'Qué hace', 'Lo causa'], [
  ['Mojado', 'El rayo le pega más; la ventisca lo congela.', 'Agua, charcos, aguacero'],
  ['Quemado', 'Pierde vida unos segundos.', 'Fuego'],
  ['Congelado', 'No se mueve un instante.', 'Ventisca sobre mojado'],
  ['Enredado', 'No camina un momento.', 'Enredadera, Raíces, Zarzal'],
  ['Encandilado', 'Apunta mal.', 'Luz'],
  ['Maleficio', 'El siguiente golpe que recibe duele 35 % más.', 'Sombra'],
  ['Silenciado', 'No puede lanzar un instante.', 'Algunas fusiones (como el Rayo negro)'],
])}

Después de quedar enredado, aturdido o congelado, el mago queda un momento con **resistencia**: no lo pueden volver a encerrar enseguida.

## Combinaciones con nombre

Cuando dos cosas se juntan bien, sale su nombre en pantalla y se llena el [[gran-sortilegio|Embrujo]]:

${Object.values(D.combos).map(c => `\`${c}\``).join(' ')}

> [!consejo] Las tres que más sirven
> - **Agua y después rayo**: ¡Electrocutado!
> - **Agua y después ventisca**: ¡Congelado!, y queda quieto para cualquier golpe grande.
> - **Viento contra un proyectil**: ¡Rebote!, y se lo devuelves.`,
    relacionados: ['gran-sortilegio', 'elementos', 'duelo'],
  });

  A.push({
    id: 'gran-sortilegio', titulo: 'Embrujo y Gran Sortilegio', grupo: 'Magia', tipo: 'Mecánica', orden: 4,
    resumen: 'La barra de Embrujo se llena con daño, combinaciones y roces. Llena, tu siguiente fusión es un superpoder.',
    alias: ['gran sortilegio', 'embrujo', 'superpoder'], palabras: ['barra', 'especial', 'ulti', 'definitiva'],
    sabias: ['El Gran Sortilegio te deja intocable un instante: te elevas, la fusión sale mucho más fuerte y quedas con un escudo dorado.'],
    cuerpo: `## Cómo se llena el Embrujo

- Haciendo **daño**.
- Con **combinaciones** ([[reacciones]]).
- **Rozando** hechizos al esquivar.
- Con la **runa de embrujo** y en [[el-altar|El Altar]].
- Con el presagio **Luna llena**, se llena el doble.

La **mitad** de lo que llevas pasa a la ronda siguiente.

## El Gran Sortilegio

Con la barra llena sale **«✦ GRAN SORTILEGIO LISTO · funde las dos manos»**. Tu siguiente fusión:

1. Te **eleva** un instante en cámara lenta: nada te toca mientras se concentra.
2. Sale **mucho más fuerte y más grande** que una fusión normal.
3. Suelta una **onda** que empuja a los enemigos cercanos y **deshace sus hechizos**.
4. Te deja con un **escudo dorado** dos segundos.

> [!consejo]
> Úsalo cuando el rival esté encerrado o congelado, o para salir de un aprieto: la onda y el escudo te salvan.`,
  });

  A.push({
    id: 'duelo', titulo: 'Duelo', grupo: 'Modos', tipo: 'Modo', orden: 1, img: 'shots/sorti-cano.jpg',
    resumen: 'El modo principal: tumba al otro mago. Al mejor de 5 rondas, con runas, Contraconjuro, Embestida y Racha.',
    alias: ['duelo de sortilegio'], palabras: ['pelea', 'contraconjuro', 'embestida', 'racha', 'runas', 'versus', '1v1'],
    cuerpo: `Gana la ronda quien tumbe al otro. Por defecto es al **mejor de 5** (se cambia). Cada ronda dura **75 segundos**; desde el segundo 45 se cierra la **Bruma** y achica el espacio.

## Lo que hace el duelo más vivo

- **Contraconjuro**: esquiva un proyectil en el **último instante** y se lo devuelves.
- **Embestida**: esquiva **a través** del rival para golpearlo.
- **Racha**: golpes seguidos suben tu daño.
- **Runas** en el centro: prisa, escudo, embrujo y vida. Vale la pena pelearlas.
- Desde la ronda 2 puede salir un [[presagios|presagio]].

## Contra la máquina

La máquina tiene **cinco niveles**: ${D.maquina.join(', ')}. Normal ya es difícil para una persona; Maestro es de verdad maestro con cualquier mago. Ganarle en Maestro sin ventaja da el logro **Más que la máquina** y el atuendo **Fuego fatuo** ({{rareza:legendario}}).

> [!consejo] Ventaja
> En Opciones, cada jugador puede tener **Ventaja** (poca o mucha): recibe menos daño y recarga más rápido. Sirve para jugar parejo con alguien nuevo. No cuenta en la campaña ni en la escuela.

En línea, el duelo es de **todos contra todos** (hasta 4): la ronda es del último mago en pie.`,
    relacionados: ['magos', 'presagios', 'reacciones'],
  });

  const modos = [
    ['tejo', 'Tejo encantado', 'Mete el tejo en el bocín del otro empujándolo a punta de hechizos. A 3 goles o 2:30.', ['tejo'], `El tejo se empuja con hechizos, no se agarra. Los empujones fuertes (Ola, Ráfaga, Alud de lodo) lo mandan lejos. Gana quien meta **3 tejos** o vaya ganando a los 2:30. Si el tejo se queda quieto mucho rato, se zafa solo.

> [!consejo]
> Defiende tu bocín con un **Muro** y ataca cuando el rival gaste su esquive.

Inspirado en el tejo, el deporte nacional de Colombia, donde se lanza un disco contra una mecha que explota. Meter un tejo da el logro **¡Mecha!**. Solo para dos jugadores (también en línea).`],
    ['caceria-de-espantos', 'Cacería de espantos', 'Cada espanto cae solo con su elemento contrario: mira el ícono sobre su cabeza y cambia de manos.', ['hunt', 'cacería'], `Salen espantos de cada elemento. **Cada uno cae solo con su contrario** (el ícono de su cabeza lo dice). Dura 2 minutos y caer quita 2 puntos.

| Espanto | Cae con |
|---|---|
${D.criaturas.filter(c => ['llamita', 'gota', 'remolino', 'piedrita', 'matojo', 'chispita'].includes(c.id)).map(c => `| ${c.name} | ${EL[c.weak] ? EL[c.weak].name : '—'} |`).join('\n')}
| Tunjo dorado | Cualquiera (vale más) |

> [!consejo]
> Bebe de las fuentes para tener a la mano el elemento que más espantos derriba. 20 puntos dan el logro **Cazador de espantos**.`],
    ['el-altar', 'El Altar', 'Suma quien esté solo dentro del círculo sagrado. El altar cambia de lugar cada 20 segundos.', ['altar'], `Gana puntos quien esté **solo** dentro del círculo. Si hay dos, nadie suma. El altar se mueve cada 20 segundos: anticípate. Se juega a 100.

> [!consejo]
> Los hechizos que empujan (Ola, Ráfaga) y los que encierran (Enredadera, Raíces) son los mejores para sacar al otro del círculo.`],
    ['sumo-magico', 'Sumo mágico', 'Casi no hay daño, pero los empujones son enormes: saca 3 veces al otro del dohyō.', ['sumo'], `En el sumo los hechizos hacen poco daño y empujan muchísimo. Gana quien saque **3 veces** al otro del dohyō (el círculo de tierra). Ganar 3 a 0 da el logro **Yokozuna** y el atuendo del mismo nombre ({{rareza:raro}}).

> [!consejo]
> [[frailejon|Frailejón]] casi no se deja empujar: en el sumo es una muralla. Solo para dos.`],
    ['copa-del-paramo', 'Copa del Páramo', 'Cinco pruebas al azar entre los modos; gana quien llegue primero a 3.', ['copa'], `Una serie de **cinco pruebas al azar** (duelo, tejo, cacería, altar…) en escenarios distintos. Gana quien llegue primero a **3**. Ganar una Copa da el logro **Campeón del Páramo** y el atuendo **Ojo de la tormenta** ({{rareza:epico}}).`],
  ];
  modos.forEach(([id, t, r, al, cuerpo], i) => A.push({ id, titulo: t, grupo: 'Modos', tipo: 'Modo', orden: 2 + i, resumen: r, alias: al.filter(x => x.length >= 4), cuerpo }));
  A.push({ id: 'practica-libre', titulo: 'Práctica libre', grupo: 'Modos', tipo: 'Modo', orden: 9, resumen: 'Prueba hechizos y fusiones sin presión, sin rival que te ataque.', cuerpo: 'Para probar magos, fusiones y combinaciones con calma. Útil para descubrir fusiones del [[fusiones|grimorio]] bebiendo de las fuentes.' });

  A.push({
    id: 'presagios', titulo: 'Presagios', grupo: 'Magia', tipo: 'Mecánica', orden: 5,
    resumen: 'Desde la segunda ronda puede caer un presagio que cambia la partida: luna llena, aguacero, eclipse, viento u hojarasca.',
    alias: ['presagio'], palabras: Object.values(D.presagios).map(p => p.name),
    cuerpo: `Desde la **ronda 2** de un duelo puede salir un presagio que cambia las reglas de esa ronda. Se pueden apagar en **Opciones**.

${H.tabla(['Presagio', 'Qué cambia'], Object.values(D.presagios).map(p => [p.name, p.text]))}

> [!consejo]
> Con **Aguacero** todo está mojado: es el momento de los magos de [[rayo]]. Con **Eclipse**, [[chia|Chía]] se regenera.`,
  });

  /* ================= magos ================= */
  const TIPS = {
    candela: ['Prende al rival con **Brasa** y remata con **Ráfaga**: si arde, tu viento le aviva la llama.', 'Al esquivar deja fuego: esquiva hacia donde te persiguen.', 'Su Torbellino de fuego persigue despacio: úsalo para encerrar.'],
    yuma: ['Moja primero (Chorro, Ola o un charco) y después rayo: ¡Electrocutado!', 'Su agua electrificada no lo toca: pelea dentro de tus charcos.', 'Es el que menos vida tiene: no te quedes cerca del rival.'],
    frailejon: ['Casi no lo empujan: ideal para el [[sumo-magico|Sumo mágico]] y El Altar.', 'Quieto sobre hierba se cura: busca el pasto cuando vas perdiendo.', 'Muros y Raíces: cierra el camino y remata con Piedra.'],
    purace: ['Recibe menos daño de fuego y lava: en el [[volcan|Volcán Puracé]] juega en casa.', 'El Magma rompe muros y se parte en tres: lánzalo donde el rival tiene que ir.'],
    iguaque: ['La **Flor de vida** cura, quita quemaduras y enredos: en la campaña es el mejor apoyo.', 'Con poca vida se regenera: aguanta, esquiva y espera tu momento.'],
    catatumbo: ['Sus rayos pegan 35 % más: busca rivales mojados.', 'Esquiva más seguido; esquivar **a través** del rival lo electrocuta.', 'La Bola de rayo rebota tres veces: úsala en espacios cerrados.'],
    cocuy: ['Congela más tiempo: Ventisca a un mojado y tienes tiempo para todo.', 'No resbala en el hielo y el frío no lo frena: llena el piso de hielo y quédate encima.'],
    tatacoa: ['Su **Tormenta de arena** lo cura y deshace balas: es el mago más difícil de tumbar.', 'Sus muros aguantan más.', 'Contra él: pégale mientras está en la tormenta, eso corta la curación. La luz de [[icaria|Icaria]] atraviesa las tormentas de arena.'],
    galeras: ['Carga los hechizos 30 % más rápido: vive de los cargados.', 'Camina mientras prepara el **Plasma**: apunta con calma, rompe muros.'],
    zuhe: ['Cada golpe de luz lo cura: dispara Destello seguido.', 'Encandila más tiempo: después de encandilar, ataca, que el rival apunta mal.'],
    chia: ['Sus maleficios duran más y pegan más fuerte: marca con sombra y remata con luz.', 'Escondida o a oscuras se regenera: con el presagio Eclipse es temible.', 'La Media luna vuelve: a la ida encandila, a la vuelta maldice.'],
    mapale: ['El más rápido y con **tres esquives**: juega a esquivar y contraatacar.', 'Al esquivar se vuelve sombra: no lo pueden apuntar ese instante.', 'Los Cuervos persiguen, ciegan y maldicen.'],
    tota: ['Roba vida con cada golpe de sombra.', 'Nada rápido: escenarios con agua (Río, Caño, Itsukushima) le sientan bien.', 'Su Marea negra frena, hace daño y le devuelve vida.'],
    fuji: ['EQUILIBRIO: alterna fuego y agua y cada hechizo pega 15 % más.', 'Dentro de su Vapor se cura y nadie lo ve: es su refugio.'],
    yoshino: ['Su enjambre de Pétalos lleva 4 más: casi siempre encuentra al rival.', 'Corre más sobre hierba y hojarasca.', 'Tiene poca vida: no te quedes a pelear de frente.'],
    tenaro: ['PESO DE TUMBA: si el rival tiene su maleficio, la Piedra lo hunde medio segundo. Primero sombra, después tierra.', 'La Fosa se traga al rival si lo alcanza: el que cae debe esquivar para soltarse.'],
    icaria: ['Después del **Cometa** vuela 2,5 s: pasa sobre agua, lava y vacío.', 'Si la queman, pierde las alas: cuidado con el fuego.', 'Su luz atraviesa las tormentas de arena: el mejor rival para [[tatacoa|Tatacoa]].'],
  };
  const vestOf = id => D.vest.filter(v => v.char === id);
  A.push({
    id: 'magos', titulo: 'Magos', grupo: 'Magos', tipo: 'Lista', orden: 0,
    resumen: `Los ${D.magos.length} magos de Sortilegio: sus elementos, vida, rapidez, rasgo y cómo se desbloquean.`,
    alias: ['personajes de sortilegio', 'lista de magos', 'desbloquear magos'], palabras: ['personajes', 'desbloquear', 'mejor mago', 'vida', 'rapidez', 'comparar'],
    cuerpo: `## Cómo se desbloquean

- **Del 1 al 9** están desde el comienzo.
- **[[zuhe|Zuhé]], [[chia|Chía]], [[mapale|Mapalé]] y [[tota|Tota]]**: al vencer a [[tragaluz|Tragaluz]], final del Mundo 1.
- **[[fuji|Fuji]] y [[yoshino|Yoshino]]**: al vencer a [[buziraco|Buziraco]], final del Mundo 2.
- **[[tenaro|Ténaro]] e [[icaria|Icaria]]**: al vencer a [[orochi-y-el-borron|Orochi y el Borrón]], final del Mundo 3.

> [!consejo] En línea
> El anfitrión puede **prestar** sus magos a los amigos que todavía no los han ganado (es opcional).

## Compararlos

Toca un encabezado para ordenar.

${H.tabla(['Mago', 'Manos', 'Vida', 'Rapidez', 'Fusión propia', 'Se gana'], D.magos.map(m => { const f = FUS[fkey(m.hands[0], m.hands[1])]; return [`[[${m.id}|${m.name}]]`, m.hands.map(h => EL[h].name).join(' + '), `${m.hp} ${H.barra(m.hp, 180)}`, `${m.speed.toFixed(2)} ${H.barra(m.speed - 0.85, 0.4)}`, f ? `[[${fusSlug(f)}|${f.name}]]` : '—', m.lock ? { c10: 'Mundo 1', c18: 'Mundo 2', c26: 'Mundo 3' }[m.lock] : 'Desde el inicio']; }))}

> [!dato] ¿Cuál es el mejor?
> Están medidos para que todos ganen entre 40 y 60 % de los duelos contra los demás. [[tatacoa|Tatacoa]] es el más difícil de tumbar (se bajó un poco en diciembre de 2026 para que no tuviera tanta ventaja).`,
    relacionados: ['fusiones', 'vestidor'],
  });
  D.magos.forEach((m, i) => {
    const f = FUS[fkey(m.hands[0], m.hands[1])], vs = vestOf(m.id);
    A.push({
      id: m.id, titulo: m.name, grupo: 'Magos', tipo: 'Mago', orden: i + 1, img: img(`mago-${m.id}.webp`),
      resumen: `${m.name}, ${m.title}. ${m.hands.map(h => EL[h].name).join(' + ')}. ${m.trait}`.slice(0, 220), tarjeta: `${m.hands.map(h => EL[h].name).join(' + ')} · ${m.title}`,
      alias: [m.title], palabras: [m.title, ...m.hands.map(h => EL[h].name), f ? f.name : ''],
      ficha: { titulo: m.name, img: img(`mago-${m.id}.webp`), pie: m.title[0].toUpperCase() + m.title.slice(1), filas: [
        ['Mano izq.', elLink(m.hands[0])], ['Mano der.', elLink(m.hands[1])], ['Vida', `${m.hp}`], ['Rapidez', m.speed.toFixed(2)],
        ['Fusión propia', f ? `[[${fusSlug(f)}|${f.name}]]` : '—'], ['Se gana', m.lock ? LOCK[m.lock] : 'Desde el inicio']] },
      cuerpo: `**${m.name}**, ${m.title}, lleva ${elLink(m.hands[0])} en una mano y ${elLink(m.hands[1])} en la otra.

## Rasgo

${m.trait}

## Sus hechizos

${H.tabla(['Mano', 'Rápido', 'Cargado'], m.hands.map(h => [EL[h].name, D.hechizos[h][0].name, D.hechizos[h][1].name]))}

**Fusión propia:** ${f ? `[[${fusSlug(f)}|${f.name}]]. ${f.tip}` : '—'}

## Consejos

${(TIPS[m.id] || []).map(t => '- ' + t).join('\n')}

## Atuendos

${H.tabla(['', 'Atuendo', 'Rareza', 'Cómo se gana'], vs.map(v => [H.mini('sortilegio', v.id), v.name, H.rareza(v.rar), v.free ? 'Desde el inicio' : v.how]))}

Además, los [[vestidor|atuendos para cualquier mago]] le sirven.`,
      relacionados: ['magos', f ? fusSlug(f) : 'fusiones'],
    });
  });

  /* ================= escenarios ================= */
  const EVT = {
    mist: 'Cada tanto baja la **neblina** y se ve menos.', storm: '**Tormenta**: caen rayos con aviso (mira la columna de luz).', eruption: '**Erupción**: llueven rocas ardientes (los círculos marcan dónde caen).',
    guardians: 'Hay **guardianes** de piedra que despiertan y atacan a quien se acerque.', flood: '**¡Crece el caño!**: la creciente moja y arrastra.', tide: 'La **marea** sube e inunda las orillas.',
    raja: 'El piso de mármol **se raja** por partes.', olas: '**Olas** que barren la cubierta: al pie del mástil no te mueven.', mirada: 'El escudo de Medusa **todavía mira**: escóndete detrás de las columnas o quedas de piedra un momento.',
    carros: 'Dos **cuadrigas** cruzan sin frenar por nadie.', flechas: '**Llueven flechas** sobre las calles.', manecillas: 'Las **manecillas** del reloj barren todo el piso: sáltalas esquivando.',
  };
  const LUGAR = {
    paramo: 'La laguna de Iguaque, en Boyacá (Colombia), es sagrada para los muiscas: según su mito, de ahí salió Bachué, la madre de la humanidad.',
    rio: 'El Magdalena es el río más largo de Colombia. En sus orillas se cuenta la leyenda del Mohán, que vive bajo el agua.',
    volcan: 'El Puracé es un volcán activo del Cauca, en Colombia, famoso por su azufre.',
    ciudad: 'Teyuna, la Ciudad Perdida, está en la Sierra Nevada de Santa Marta. La construyeron los tayronas siglos antes que Machu Picchu.',
    cano: 'Caño Cristales, en la Macarena (Colombia), se pinta de rojo, amarillo, verde, azul y negro por unas plantas de su fondo.',
    miyajima: 'El santuario de Itsukushima, en Japón, tiene un gran torii que con la marea alta parece flotar en el mar.',
    arashiyama: 'El bosque de bambú de Arashiyama, en Kioto, es uno de los lugares más fotografiados de Japón.',
    fushimi: 'Fushimi Inari, en Kioto, tiene miles de toriis rojos en fila. Los zorros de piedra son los mensajeros de Inari.',
    shirakawa: 'Shirakawa-go es una aldea japonesa de casas con techos de paja muy empinados, hechos para aguantar la nieve.',
    delos: 'Delos es una isla griega sagrada: según el mito, ahí nacieron Apolo y Artemisa.',
    argo: 'La Argo es la nave de Jasón y los argonautas, que zarparon a buscar el vellocino de oro.',
    corfu: 'En Corfú (Grecia) están las ruinas de un templo de Artemisa cuyo frontón, con una Medusa gigante, es de los más antiguos de Grecia.',
    olimpia: 'En Olimpia, Grecia, se hacían los Juegos Olímpicos antiguos, con carreras de cuadrigas en el hipódromo.',
    troya: 'Troya cayó, según la Ilíada y la Odisea, por el caballo de madera lleno de soldados griegos.',
  };
  const shots = { paramo: 'shots/sorti-paramo.jpg', volcan: 'shots/sorti-volcan.jpg', ciudad: 'shots/sorti-ciudad.jpg', cano: 'shots/sorti-cano.jpg', corfu: 'shots/sorti-medusa.jpg', reloj: 'shots/sorti-reloj.jpg' };
  const mundoDe = id => ['islas', 'templo', 'coliseo', 'huesos'].includes(id) ? 'Mundo 2' : ['miyajima', 'arashiyama', 'fushimi', 'shirakawa'].includes(id) ? 'Mundo 3' : ['delos', 'argo', 'corfu', 'olimpia', 'troya', 'reloj'].includes(id) ? 'Mundo 4' : 'Mundo 1';
  A.push({
    id: 'escenarios', titulo: 'Escenarios', grupo: 'Escenarios', tipo: 'Lista', orden: 0,
    resumen: `Los ${D.escenarios.length} escenarios de duelo, de Colombia al Japón y Grecia, y lo que pasa en cada uno.`,
    alias: ['mapas de sortilegio', 'escenarios de sortilegio'], palabras: ['mapas', 'arenas', 'lugares'],
    cuerpo: `Cada escenario tiene su propio evento, fuentes en lugares distintos y su música. Los de los mundos 2, 3 y 4 vienen de la campaña.

${H.tabla(['Escenario', 'Qué es', 'Lo que pasa', 'Viene de'], D.escenarios.map(e => [`[[${e.id}|${e.name}]]`, e.sub, (EVT[e.event] || '').replace(/\*\*/g, ''), mundoDe(e.id)]))}`,
  });
  D.escenarios.forEach((e, i) => A.push({
    id: e.id, titulo: e.name, grupo: 'Escenarios', tipo: 'Escenario', orden: i + 1, img: H.img(shots[e.id] || '') || img(`esc-${e.id}.webp`),
    resumen: `${e.sub}. ${(EVT[e.event] || '').replace(/\*\*/g, '')}`, tarjeta: e.sub,
    ficha: { titulo: e.name, img: H.img(shots[e.id] || '') || img(`esc-${e.id}.webp`), filas: [['Evento', (EVT[e.event] || '—').split(':')[0].replace(/\*\*/g, '')], ['Viene de', mundoDe(e.id)]] },
    cuerpo: `${e.sub}.

## Lo que pasa

${EVT[e.event] || 'Un escenario tranquilo para aprender.'}

Como todos, tiene fuentes de los elementos clásicos y además de [[luz]] y [[sombra]].
${LUGAR[e.id] ? `\n> [!historia] El lugar real\n> ${LUGAR[e.id]}` : ''}`,
  }));

  /* ================= campaña ================= */
  const MUNDOS = [
    [1, 'mundo-1', 'Mundo 1 · La Travesía de los Tunjos', 'Diez niveles por la Colombia de los mitos, del páramo de Iguaque a la laguna de Guatavita.', 'Tragaluz se comió la luz y la Bruma cubrió el páramo. Los magos acompañan a los Tunjos (las figuritas de oro de los muiscas) para encender de nuevo los braseros y llegar hasta él.'],
    [2, 'mundo-2', 'Mundo 2 · Cielo e Infierno', 'Ocho niveles en islas flotantes del cielo y en el Reino de Abajo. Aquí la Luz y la Sombra son claves.', 'Vencido Tragaluz, su sombra huye: primero al cielo, donde ciega al Cóndor de Oro, y después al abismo, donde Buziraco se la traga.'],
    [3, 'mundo-3', 'Mundo 3 · El Pergamino de las Estaciones', 'Ocho niveles pintados en tinta por el Japón, donde cada torii cambia la estación.', 'Al caer Buziraco, su tinta se riega y nace un pergamino japonés. El Borrón, una mancha que borra todo lo que toca, se mete en él. Sumi, un espíritu de tinta, guía a los magos para volver a pintarlo.'],
    [4, 'mundo-4', 'Mundo 4 · El Hilo del Destino', 'Diez niveles por los mitos griegos, con los dos magos unidos por un hilo de oro.', 'Una gota de tinta cae sobre un ánfora griega y despierta a Cronos, que corta el Hilo del Destino: héroes y monstruos olvidan quiénes eran. La punta del hilo se amarra a las muñecas de los magos y los mete en el ánfora. Ariadna los guía.'],
  ];
  A.push({
    id: 'campana', titulo: 'La campaña en equipo', grupo: 'Campaña', tipo: 'Modo', orden: 0, img: 'shots/sorti-ciudad.jpg',
    resumen: `${D.niveles.length} niveles en cuatro mundos para jugar juntos (o con un compañero de la máquina): ingenio, lucha, defensa y jefes.`,
    alias: ['campaña', 'campaña de sortilegio', 'travesía de los tunjos', 'modo historia'], palabras: ['historia', 'niveles', 'estrellas', 'cooperativo', 'coop', 'mundos', 'resonancia'],
    cuerpo: `La campaña es **en equipo**: dos magos juntos (o uno con un compañero de la máquina que sabe prender braseros, cargar tótems y la táctica de cada jefe).

## Cómo funciona

- **Vidas compartidas**: 5 entre los dos (6 en los jefes). Si alguien cae, reaparece junto al compañero.
- **Estrellas**: de 1 a 3 por nivel, según qué tan bien les fue. Cada nivel ganado abre el siguiente.
- **Resonancia**: si los hechizos de los dos se cruzan, hacen una explosión combinada.
- Hay niveles de **ingenio** (puzles con los elementos), de **lucha** (oleadas), de **defensa**, de **persecución** y **jefes**.
- Las **cinemáticas** salen cada vez que pasas el nivel y se pueden saltar. Se vuelven a ver desde la campaña.
- Se juega también **[[gamehub/en-linea|en línea]]**: el anfitrión elige el nivel entre los que tiene abiertos y lo ganado queda en el aparato de cada uno.

## Los cuatro mundos

${MUNDOS.map(([n, id, t, r]) => `- [[${id}|${t}]]: ${r}`).join('\n')}

> [!consejo] Para las tres estrellas
> Pierdan pocas vidas y no se separen. Antes de un jefe, lean su página: cada uno tiene un truco.`,
    relacionados: ['mundo-1', 'estaciones', 'hilo-de-oro'],
  });
  MUNDOS.forEach(([n, id, t, r, hist]) => {
    const ls = D.niveles.filter(L => L.world === n);
    A.push({
      id, titulo: t, grupo: 'Campaña', tipo: 'Mundo', orden: n, resumen: r, img: H.img(n === 4 ? 'shots/sorti-medusa.jpg' : n === 1 ? 'shots/sorti-paramo.jpg' : '') || img(`mundo-${n}.webp`),
      alias: [`mundo ${n}`], palabras: ls.map(L => L.name),
      cuerpo: `> [!historia]
> ${hist}

${n === 3 ? 'Este mundo tiene su propia regla: las [[estaciones]].\n\n' : n === 4 ? 'Este mundo tiene su propia regla: el [[hilo-de-oro|hilo de oro]].\n\n' : ''}## Niveles

${ls.map((L, k) => `### ${L.id.slice(1)}. ${L.name}\n\n*${L.place} · ${L.kind}*\n\n${L.text}${L.hint ? `\n\n> [!consejo]\n> ${L.hint}` : ''}`).join('\n\n')}`,
    });
  });

  A.push({
    id: 'estaciones', titulo: 'Las estaciones (Mundo 3)', grupo: 'Campaña', tipo: 'Mecánica', orden: 5,
    resumen: 'En el pergamino, cada torii cambia la estación con el elemento que le lances: planta, fuego, viento o agua.',
    alias: ['estaciones', 'torii', 'toriis'], palabras: ['primavera', 'verano', 'otoño', 'invierno', 'sellos rojos', 'pergamino'],
    cuerpo: `Cada parte del pergamino vive en una estación, y los **toriis** la cambian con el elemento que les lances:

${H.tabla(['Lanza', 'Estación', 'Qué pasa'], [
  ['Planta', 'Primavera', 'Las plantas crecen y duran más.'],
  ['Fuego', 'Verano', 'La hierba se seca, el fuego corre el doble y los charcos se secan. El bambú arde.'],
  ['Viento', 'Otoño', 'Hojarasca que arde y vuela con el viento. Las ráfagas acuestan el bambú.'],
  ['Agua', 'Invierno', 'El agua se congela, la nieve frena y el fuego casi no prende.'],
])}

El elemento de la estación pega **20 % más**. Un torii manchado por el Borrón solo acepta [[luz]].

> [!secreto] Los ocho sellos
> Cada nivel del Mundo 3 esconde un **sello rojo**. Encontrar los 8 da el logro **Ocho sellos** y el atuendo mítico **Cuatro estaciones**.`,
  });
  A.push({
    id: 'hilo-de-oro', titulo: 'El hilo de oro (Mundo 4)', grupo: 'Campaña', tipo: 'Mecánica', orden: 6,
    resumen: 'En el Mundo 4 los dos magos van unidos por un hilo: tenso corta, frena, rompe escudos y se engancha.',
    alias: ['hilo de oro', 'hilo del destino'], palabras: ['ariadna', 'jalar', 'columnas', 'tornos'],
    cuerpo: `Los dos magos van unidos por un **hilo de oro**:

- **Tenso** frena y **corta** lo que toca, y rompe escudos.
- Se **engancha** a columnas, tornos y escudos de bronce. Enganchado, jalen los dos hacia el mismo lado.
- Les hace **nudos a los gigantes**.
- Con un hechizo cargado se **tiñe** de ese elemento y corta más.
- Si se alejan mucho, se adelgaza y **desaparece** hasta que se vuelvan a acercar.

> [!consejo]
> Casi todo en el Mundo 4 se resuelve **uno a cada lado**: pasen el hilo entre los dos por encima de lo que quieran cortar o mover.`,
  });

  const JEFES = [
    ['madremonte', 'La Madremonte', 'c4', 1, 'Espíritu de la selva atrapado por la Bruma.', ['Quémenle la **armadura de lianas** primero.', 'Después péguenle al **corazón**: el rayo duele más.'], 'En los mitos colombianos, la Madremonte cuida la selva y castiga a quien la daña.'],
    ['mohan', 'El Mohán', 'c7', 1, 'Brujo del río que se esconde en el agua.', ['En el agua casi no le duele nada.', '**Congélenlo** con agua + viento (Ventisca) y ahí sí, con todo.'], 'El Mohán es un personaje de las leyendas del río Magdalena: un brujo barbudo que vive bajo el agua.'],
    ['tragaluz', 'Tragaluz', 'c10', 1, 'El jefe final del Mundo 1: se come la luz.', ['Enciendan los **cuatro braseros** para quitarle la niebla y poder tumbarlo.', 'Él los apaga con su aliento: estén pendientes de volver a prenderlos.', 'Vencerlo abre el Mundo 2 y los magos Zuhé, Chía, Mapalé y Tota.'], null],
    ['condor-de-oro', 'El Cóndor de Oro', 'c14', 2, 'El guardián del cielo, cegado por la sombra.', ['En el aire casi no le duele nada.', 'Encandílenlo con **luz** (tres golpes) para que caiga, o esperen a que aterrice después de su picada.'], null],
    ['cerbero', 'Cerbero', 'c17', 2, 'El perro de tres cabezas que cierra la última oleada del coliseo de ceniza.', ['Esquiven su **embestida**.', 'Ojo con las rocas ardientes que caen del techo (miren los círculos).'], null],
    ['buziraco', 'Buziraco', 'c18', 2, 'Señor del abismo, final del Mundo 2: se tragó la sombra de Tragaluz.', ['Su **coraza de sombra** solo se rompe con **luz**.', 'Rota la coraza: con todo.', 'Esquiven las fosas y la lluvia de fuego.', 'Vencerlo abre el Mundo 3 y los magos Fuji y Yoshino.'], 'Buziraco es un demonio de una leyenda de Cartagena, que según la tradición fue expulsado del cerro de La Popa.'],
    ['kitsune', 'La Kitsune', 'c21', 3, 'La zorra de nueve colas, que ahora sirve al Borrón.', ['Se esfuma y **se multiplica**: las ilusiones **no tienen sombra**.', 'La **luz** deshace las ilusiones.', 'En **invierno** su fuego de zorro se debilita: cambien la estación.'], 'En Japón, las kitsune son zorros mágicos; las más viejas y poderosas tienen nueve colas.'],
    ['raijin-y-fujin', 'Raijin y Fujin', 'c24', 3, 'Los dioses del trueno y del viento, sobre el monte Fuji.', ['Atacan al **compás del tambor**.', 'Cuando Fujin **infla su saco**, salgan de la franja del viento.', 'Juntos se protegen: **sepárenlos**.', 'Si cae uno, se levanta a los 14 s… a menos que caiga el otro.'], 'Raijin (trueno) y Fujin (viento) son dioses japoneses; los dos aparecen juntos en un biombo famoso de Kioto.'],
    ['orochi-y-el-borron', 'Orochi y el Borrón', 'c26', 3, 'La serpiente de ocho cabezas y la mancha que borra todo: el final del Mundo 3.', ['Cada cabeza es de un elemento y es **débil a su contrario**.', 'Empujen las **tinajas de sake** hacia ellas: se emborrachan y reciben el doble.', 'Cuando caigan las ocho, sale el Borrón: su coraza de tinta solo la rompe la luz.', 'Vencerlo abre el Mundo 4 y a Ténaro e Icaria.'], 'Yamata no Orochi es la serpiente de ocho cabezas de los mitos japoneses, vencida emborrachándola con sake.'],
    ['minotauro', 'El Minotauro', 'c28', 4, 'Caza a los magos en el laberinto de Cnosos.', ['No peleen de frente.', 'Pónganse detrás de una **columna roja**: embiste en línea recta y se estrella.', 'También tropieza con el hilo.'], 'El Minotauro, mitad hombre y mitad toro, vivía en el laberinto de Creta. Teseo salió gracias al hilo de Ariadna.'],
    ['talos', 'Talos', 'c29', 4, 'Un gigante de bronce que cuida la isla de Creta.', ['De pie casi nada le duele: pásenle el hilo **tres veces** por las piernas y cae.', 'En el piso, péguenle al **clavo del talón**.', 'Si se pone al rojo, el **agua** lo enfría.'], 'En el mito, Talos tenía una sola vena cerrada con un clavo en el tobillo: ese era su punto débil.'],
    ['medusa', 'Medusa', 'c32', 4, 'Su mirada vuelve mármol a quien la vea.', ['Escóndanse detrás de las **columnas**.', 'Pasen el hilo por un **escudo de bronce**: queda colgado entre los dos. Pónganlo frente a ella cuando mire y la de piedra será ella.', 'Si tu compañero queda de mármol, acércate o pásale el hilo.'], 'Perseo venció a Medusa mirándola solo en el reflejo de su escudo de bronce.'],
    ['cronos', 'Cronos', 'c36', 4, 'El final del Mundo 4: cortó el Hilo del Destino.', ['Tres partes, con punto de control.', 'Cada corte de la hoz deja un **eco** que se repite a los 2,5 s en el mismo sitio: no se queden ahí.', 'Si corta el hilo, **júntense**.', 'Llévenle el **ónfalo** a la boca y al final amárrenlo con tres vueltas de hilo.'], 'Cronos, el titán del tiempo, se tragaba a sus hijos; Zeus lo engañó con una piedra (el ónfalo).'],
  ];
  JEFES.forEach(([id, t, lvid, w, r, tips, mito], i) => {
    const L = lv(lvid);
    A.push({
      id, titulo: t, grupo: 'Jefes', tipo: 'Jefe', orden: i, img: id === 'medusa' ? 'shots/sorti-medusa.jpg' : img(`jefe-${id}.webp`),
      resumen: `${r} Nivel ${lvid.slice(1)}, Mundo ${w}.`, tarjeta: `Mundo ${w} · nivel ${lvid.slice(1)}`,
      palabras: ['jefe', 'boss', 'como ganarle', 'como vencer', L ? L.place : ''],
      ficha: { titulo: t, img: id === 'medusa' ? 'shots/sorti-medusa.jpg' : img(`jefe-${id}.webp`), filas: [['Nivel', `${lvid.slice(1)} · ${L ? L.name : ''}`], ['Lugar', L ? L.place : ''], ['Mundo', `[[mundo-${w}|Mundo ${w}]]`]] },
      cuerpo: `${r}

## Cómo ganarle

${tips.map(x => '- ' + x).join('\n')}

${L ? `> [!nota] Lo que dice el juego\n> ${L.text}` : ''}
${mito ? `\n> [!historia] El mito\n> ${mito}` : ''}`,
    });
  });

  A.push({
    id: 'criaturas', titulo: 'Bestiario', grupo: 'Campaña', tipo: 'Lista', orden: 7,
    resumen: 'Las criaturas de la campaña y la Cacería: su elemento, su vida y con qué caen más rápido.',
    alias: ['criaturas', 'bestiario', 'enemigos'], palabras: D.criaturas.map(c => c.name),
    cuerpo: `Muchas criaturas son **débiles a su elemento contrario**: con él caen mucho más rápido. Las del Mundo 2 en adelante reciben la mitad del daño si no les pegas con su contrario.

${H.tabla(['Criatura', 'Elemento', 'Débil a', 'Vida'], D.criaturas.filter(c => c.name).map(c => [c.name, EL[c.el] ? EL[c.el].name : '—', EL[c.weak] ? EL[c.weak].name : '—', c.hp || '—']))}`,
  });

  /* ================= extras ================= */
  A.push({
    id: 'vestidor', titulo: 'Atuendos de Sortilegio', grupo: 'Extras', tipo: 'Coleccionables', orden: 1,
    resumen: `${D.vest.length} atuendos: tres por mago y ${D.vest.filter(v => !v.char).length} para cualquier mago, que se ganan con duelos, la campaña y el grimorio.`,
    alias: ['vestidor de sortilegio', 'atuendos de sortilegio', 'atuendos'], palabras: ['skins', 'trajes', 'mitico', 'legendario', 'desbloquear atuendos'],
    cuerpo: `Cada mago tiene **tres atuendos**: el de siempre, uno por ganar **2 duelos** con él y otro por ganar **6**. Además hay atuendos **para cualquier mago**, cada vez más vistosos. Funcionan como el [[gamehub/vestidor|vestidor]] de GameHub.

## Para cualquier mago

${H.tabla(['', 'Atuendo', 'Rareza', 'Cómo se gana'], D.vest.filter(v => !v.char).sort((a, b) => ['comun', 'raro', 'epico', 'legendario', 'mitico'].indexOf(a.rar) - ['comun', 'raro', 'epico', 'legendario', 'mitico'].indexOf(b.rar)).map(v => [H.mini('sortilegio', v.id), v.name, H.rareza(v.rar), v.how]))}

## De cada mago

${H.tabla(['Mago', '2 duelos', '6 duelos'], D.magos.map(m => { const vs = vestOf(m.id); return [`[[${m.id}|${m.name}]]`, vs[1] ? `${H.mini('sortilegio', vs[1].id)} ${vs[1].name}` : '—', vs[2] ? `${H.mini('sortilegio', vs[2].id)} ${vs[2].name}` : '—']; }))}`,
  });
  A.push({
    id: 'logros', titulo: 'Logros de Sortilegio', grupo: 'Extras', tipo: 'Logros', orden: 2,
    resumen: `Los ${D.logros.length} logros del juego y qué pide cada uno.`, alias: ['logros'], palabras: ['trofeos', 'medallas', 'grimorio y logros'],
    cuerpo: `Se ven en **Grimorio y logros**.\n\n${H.tabla(['Logro', 'Qué pide'], D.logros.map(a => [a.name, a.text]))}`,
  });

  A.push({
    id: 'historia', titulo: 'Historia de Sortilegio', grupo: 'Extras', tipo: 'Historia', orden: 3, img: 'shots/sorti-reloj.jpg',
    resumen: 'De Tragaluz a Cronos: la historia de los cuatro mundos, y cómo nació el juego.',
    alias: ['historia', 'trama de sortilegio', 'lore'], palabras: ['tunjos', 'tragaluz', 'buziraco', 'borron', 'sumi', 'ariadna', 'cronos', 'moiras', 'trama'],
    sabias: ['Sortilegio empezó en la Colombia de los mitos y terminó llegando al Japón y a Grecia: cada mundo vive dentro de un objeto (un pergamino, un ánfora).', 'Ténaro e Icaria, los magos del Mundo 4, se pensaron como dúo: piedra y sombra contra viento y luz.'],
    cuerpo: `> [!spoiler] La historia de los cuatro mundos
> **Mundo 1.** Tragaluz se come la luz y una Bruma cubre el páramo. Los magos acompañan a los Tunjos, encienden los braseros, liberan a la Madremonte, congelan al Mohán y bajan hasta la laguna de Guatavita para vencerlo.
>
> **Mundo 2.** La sombra de Tragaluz huye al cielo y ciega al Cóndor de Oro. Después baja al abismo, donde Buziraco se la traga. Los magos tienen que dominar la Luz y la Sombra para romper su coraza.
>
> **Mundo 3.** Al caer Buziraco, su tinta se riega y nace un pergamino del Japón. El Borrón, una mancha que borra lo que toca, se esconde en él y pone de su lado a la Kitsune, a Raijin y Fujin y a Orochi. Sumi, un espíritu de tinta, ayuda a pintarlo de nuevo.
>
> **Mundo 4.** Una última gota de tinta cae sobre un ánfora griega y rellena una figura raspada: Cronos. Él corta el Hilo del Destino y los héroes y monstruos olvidan quiénes eran. Con la punta del hilo amarrada a las muñecas, y con Ariadna de guía, los magos juntan tres hebras (Talos, Medusa y Cronos). Los jefes no son malos: están perdidos, y al vencerlos recuerdan y suben al cielo como constelaciones.
>
> **El final** queda abierto: las Moiras recogen el hilo que sobra… y alguien, del otro lado, le da dos jalones.

## Cómo nació

Sortilegio fue el tercer juego de GameHub, en noviembre de 2026. La idea era un juego de poderes que no fuera lo típico: que uno tuviera que **hacer algo** con cada mano. De ahí salieron las fusiones, el terreno que reacciona y el Gran Sortilegio. Con el tiempo se volvió el juego más grande de la colección: cuatro mundos, diecisiete magos, voces en una lengua mágica y cinemáticas.

> [!dato]
> Los nombres de los primeros magos son lugares de Colombia: Puracé y Galeras son volcanes, Catatumbo es el río famoso por sus relámpagos, Iguaque y Tota son lagunas, y Tatacoa es un desierto.`,
  });

  A.push({
    id: 'consejos', titulo: 'Consejos para ganar', grupo: 'Empezar', tipo: 'Guía', orden: 3,
    resumen: 'Lo que hacen los que ganan: moverse, guardar el esquive, usar el suelo y pensar en las combinaciones.',
    alias: ['consejos de sortilegio', 'estrategia'], palabras: ['tips', 'trucos', 'ganar', 'estrategia', 'mejorar'],
    cuerpo: `## En cualquier duelo

1. **Nunca te quedes quieto.** Casi todo se esquiva caminando; guarda el esquive para lo que no.
2. **Lee el suelo.** Charcos = rayo. Pasto seco = fuego. Hielo = resbalas.
3. **Moja y después rayo.** Es la combinación más fácil y de las que más duele.
4. **Usa las fuentes.** Una mano nueva abre fusiones que el rival no espera.
5. **Pelea las runas** del centro, sobre todo la de vida.
6. **El Gran Sortilegio** también defiende: te eleva, deshace hechizos y te pone escudo.

> [!cuidado] Lo que más hace perder
> Gastar las dos cargas de esquive seguidas. Te quedas sin salida justo cuando viene lo grande.

## En la campaña

- Hablen: uno ataca y el otro prende braseros, carga tótems o cuida al Tunjo.
- Si un nivel se pone duro, cambien de mago: [[iguaque|Iguaque]] cura, [[tatacoa|Tatacoa]] aguanta, [[zuhe|Zuhé]] y [[chia|Chía]] traen luz.
- Lean la página de cada [[campana|jefe]] antes: todos tienen un truco.`,
  });

  return A;
};
