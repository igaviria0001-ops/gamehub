// Tira y Afloja: duelo de chicle. Tablas desde wiki/datos/tira-y-afloja.json.
module.exports = (D, H) => {
  const A = [], img = n => H.img('tira-y-afloja/' + n);
  const slug = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const ARE = Object.fromEntries(D.arenas.map(a => [a.id, a]));
  const JEF = Object.fromEntries(D.jefes.map(j => [j.id, j]));
  const shots = { cafeteria: 'shots/tya-cafeteria.jpg', bus: 'shots/tya-bus.jpg', arte: 'shots/tya-arte.jpg', profe: 'shots/tya-profe.jpg' };

  A.push({
    id: '', titulo: 'Tira y Afloja', tipo: 'Portada', banner: 'shots/tya-cafeteria.jpg', img: 'shots/tya-bus.jpg',
    resumen: 'Dos chicles unidos por un hilo pelean en el colegio: tirar te hace pesado, aflojar te vuelve ágil. Echa al otro a la caneca.',
    alias: ['tira y afloja', 'juego del chicle'], palabras: ['chicle', 'chicles', 'caneca', 'colegio', 'hilo'],
    ficha: { titulo: 'Tira y Afloja', img: 'shots/tya-profe.jpg', pie: 'El Escritorio del Profe.', filas: [
      ['Tipo', 'Física y empujones en 2D'], ['Jugadores', '1 o 2 en un aparato · 2 en línea (los demás miran)'], ['Arenas', `${D.arenas.length} + la Torre del Reloj`], ['Modos', 'A la caneca, Atrapa chicles, Rey del borrador, Gol de canica, Escalada'], ['Campaña', `${D.salas.length} salas y ${D.jefes.length} jefes`], ['Sabores', D.sabores.length], ['Versión', D.meta.version]] },
    cuerpo: `Dos mitades de un chicle, unidas por un **hilo**, pelean sobre pupitres, bandejas y estanterías. Cada uno decide cuánto hilo tiene: **tirar** lo mete en tu cuerpo (creces, pesas, empujas fuerte) y **aflojar** lo suelta (te achicas, corres y saltas altísimo). Se gana echando al otro a la **caneca**.

> [!consejo] ¿Primera vez?
> En **Cómo jugar** hay un **tutorial jugable de tres minutos**, de pareja o solo. Hazlo: el juego se entiende en cuanto pruebas tirar y aflojar.

## Empieza aquí

{{tarjetas grupo=Empezar}}

## Técnicas

{{tarjetas grupo=Técnicas}}

## Modos

{{tarjetas grupo=Modos}}

## Arenas

{{tarjetas grupo=Arenas}}

## Campaña y jefes

{{tarjetas grupo=Campaña}}

{{tarjetas grupo=Jefes}}

## Extras

{{tarjetas grupo=Extras}}`,
  });

  A.push({
    id: 'como-se-juega', titulo: 'Cómo se juega Tira y Afloja', grupo: 'Empezar', tipo: 'Guía', orden: 1, img: 'shots/tya-arte.jpg',
    resumen: 'Moverse, saltar, tirar, aflojar y pegarse: los controles y la idea de pesar más o menos.',
    alias: ['cómo jugar', 'controles de tira y afloja'], palabras: ['teclas', 'controles', 'tirar', 'aflojar', 'pegarse', 'peso', 'celular', 'mando'],
    cuerpo: `## Controles

${H.tabla(['', 'Jugador 1 (Fresa)', 'Jugador 2 (Menta)'], [
  ['Moverse', '`A` `D`', '`J` `L`'], ['Saltar', '`W`', '`I`'], ['Pegarse (mantener)', '`S`', '`K`'], ['Tirar (+)', '`E`', '`O`'], ['Aflojar (−)', '`Q`', '`U`'],
])}

El jugador 2 también puede usar el teclado numérico (7 8 9 / 4 5 6). Con mando: **A** saltar, **B** pegarse, gatillo derecho tirar, gatillo izquierdo aflojar.

**En el celular**, cada uno en su mitad: flechas a un lado y botones al otro. Los botones siguen al dedo (puedes deslizar de uno a otro sin levantar) y hay una opción de **botones grandes**.

## La idea: el peso

| | Tirar (+) | Aflojar (−) |
|---|---|---|
| Hilo | Lo recoges dentro de ti | Lo sueltas |
| Tamaño | Creces | Te achicas |
| Peso | Pesas más: empujas fuerte y cuesta arrastrarte | Pesas menos |
| Moverse | Más lento | Corres más y saltas **hasta el triple** de alto |

El peso va más o menos de **1,5** (liviano) a **7** o más (pesado). La campaña tiene placas que piden peso y papeles que solo aguantan a los livianos.

## Cómo se gana

Echa al otro a una de las **canecas** de los lados. Si alguien queda **colgando del borde**: tirar lo sube y aflojar lo deja caer.

Después de un rato suena el **timbre**: el hilo se encoge y el piso empuja hacia las canecas, para que nadie se esconda.

> [!consejo] Para no caer
> Si te arrastran hacia la caneca, **pégate** al piso o **tira** del hilo para pesar más. Ojo: el chicle se seca en unos segundos (mira el anillo blanco).`,
    relacionados: ['tecnicas', 'a-la-caneca'],
  });
  A.push({
    id: 'tutorial', titulo: 'Tutorial', grupo: 'Empezar', tipo: 'Modo', orden: 2,
    resumen: 'Nueve pasos jugables de tres minutos, de pareja o solo, desde caminar hasta la embestida.',
    alias: ['tutorial de tira y afloja'], palabras: ['aprender', 'como jugar'],
    cuerpo: `En **Cómo jugar** → *Tutorial en pareja* o *Tutorial solo*:

${D.tutorial.map((t, i) => `${i + 1}. **${t.title}**: ${t.goal}`).join('\n')}

Terminarlo da el logro **Alumno aplicado**.`,
  });

  A.push({
    id: 'tecnicas', titulo: 'Técnicas del chicle', grupo: 'Técnicas', tipo: 'Mecánica', orden: 1,
    resumen: 'Embestida, tirachinas, salto doble, picada y aplastón, latigazo y salvadas: todo lo que se puede hacer con el hilo.',
    alias: ['técnicas', 'tirachinas', 'embestida', 'aplastón', 'latigazo', 'picada', 'salto doble'], palabras: ['movimientos', 'combos', 'trucos', 'tirachinazo', 'salvada'],
    cuerpo: `## Embestida

Corre (o salta, o sal en tirachinas) hacia el otro y **choca con más impulso que él**: lo tumbas. Tocarlo despacio no cuenta.

## Tirachinas

1. **Pégate** al piso con el hilo tenso.
2. **Tira** hasta que salgan **las tres flechas**.
3. **Suelta pegarse**: sales disparado.

Si sales disparado contra el otro, es un **tirachinazo**.

## Salto doble

Salta otra vez en el aire: escupes un poquito de chicle al hilo. Sirve para llegar más alto o corregir un salto.

## Pegarse, paredes y techo

**Mantén pegarse**: te anclas al piso, a una pared o al techo. En el aire, pegarse **agarra la pared o el techo** cercanos.

## Picada y aplastón

En el aire, sin nada cerca, pegarse hace una **picada**. Si caes encima del otro: **¡aplastón!**

## Latigazo

Cuando el otro va a salir volando, **pégate y mantén tirar**: cuando el hilo se tensa, ¡latigazo!

## Colgado del borde

- Si **tú** cuelgas sobre la caneca: **mantén tirar** y el hilo te sube.
- Si **el otro** cuelga: **mantén aflojar** y le das hilo hasta que cae.

> [!cuidado] Contra una embestida
> Pegarse **no** te salva de un choque. Sáltalo por encima justo a tiempo, o corre hacia él y choca de frente.

Todo esto se practica en los [[retos-de-tecnica|retos de técnica]] y el [[entrenamiento]].`,
    relacionados: ['retos-de-tecnica', 'entrenamiento'],
  });

  /* modos */
  const MOD = [
    ['a-la-caneca', '¡A la caneca!', 'El modo principal: echa al otro a la caneca. Gana quien llegue primero a las rondas pedidas.', `Cada ronda termina cuando alguien cae a una caneca. Se juega a 2, 3 o 4 rondas ganadas. Contra la máquina hay tres niveles: **Novato**, **Masticador** y **Leyenda**.

Pasado un tiempo suena el **timbre**: el hilo se encoge y el piso empuja hacia las canecas.

> [!consejo] Ventaja
> En Opciones, cada jugador puede tener ventaja (poca o mucha): empuja más, lo empujan menos, su chicle se seca más lento y el hilo lo arrastra menos. Sale un escudito en la pantalla.`],
    ['atrapa-chicles', 'Atrapa chicles', 'Recoge más chicles que el otro en 75 segundos. Echar al otro a la caneca da puntos.', 'Llueven chicles por la arena: el que más recoja en **75 segundos** gana. Los **dorados** valen más, y echar al otro a la caneca suma 5.'],
    ['rey-del-borrador', 'Rey del borrador', 'Quédate solo encima del borrador gigante: primero a 20.', 'Sumas mientras estés **solo** encima del borrador gigante. Gana el primero a **20** (o el que vaya ganando a los 100 segundos). Echar al otro a la caneca da 3.'],
    ['gol-de-canica', 'Gol de canica', 'Mete la canica en el arco del otro: primero a 5 goles. Se juega en el Gimnasio.', 'Fútbol con una canica en el [[gimnasio|Gimnasio]]. Gana el primero a **5 goles**; si empatan al final, **gol de oro**. Un gol de tirachinas es un **cañonazo**.'],
    ['escalada-tramposa', 'Escalada tramposa', 'Sube la Torre del Reloj antes de que llegue el agua y toca la campana.', 'Una carrera hacia arriba por la **Torre del Reloj**, mientras sube el agua. Gana la ronda quien toque la **campana**. Vale estorbar al otro con el hilo. Tocarla en menos de 15 segundos da el logro **Ardilla**.'],
    ['modo-fiesta', 'Modo Fiesta', 'Una sorpresa distinta en cada ronda: gravedad lunar, gigantes, tijeras locas…', `Se enciende en Opciones (y en el torneo). Al empezar cada ronda gira una ruleta:

${H.tabla(['Sorpresa', 'Qué pasa'], D.fiesta.map(f => [f.name[0] + f.name.slice(1).toLowerCase(), f.sub]))}

Ver las 8 da el logro **Lo vi todo**.`],
  ];
  MOD.forEach(([id, t, r, c], i) => A.push({ id, titulo: t, grupo: 'Modos', tipo: 'Modo', orden: i + 1, resumen: r, alias: [t.replace(/[¡!]/g, '')], cuerpo: c }));
  A.push({ id: 'fuga-del-colegio', titulo: 'Fuga del colegio', grupo: 'Modos', tipo: 'Modo', orden: 8, resumen: `${D.fugaNiveles} niveles para dos en equipo: suban juntos y escapen.`, alias: ['fuga del colegio', 'fuga'], palabras: ['cooperativo', 'equipo'],
    cuerpo: `Un modo **en equipo**: los dos tienen que subir juntos, nivel por nivel, para escapar del colegio. Son **${D.fugaNiveles} niveles**, y cada uno se abre al pasar el anterior.` });
  A.push({ id: 'reto-del-dia', titulo: 'Reto del día', grupo: 'Modos', tipo: 'Modo', orden: 9, resumen: 'Un reto nuevo cada día. Superarlo 3 días seguidos da el logro Constante.', alias: ['reto del día'],
    cuerpo: 'Cada día hay un reto distinto en la portada. Superarlo da el logro **Reto cumplido**; tres días seguidos, **Constante**.' });

  A.push({
    id: 'retos-de-tecnica', titulo: 'Retos de técnica', grupo: 'Técnicas', tipo: 'Modo', orden: 2,
    resumen: `${D.retos.length} retos cortos para aprender cada técnica, con medalla de oro, plata o bronce.`,
    alias: ['retos de técnica', 'retos'], palabras: ['medallas', 'practicar', 'oro'],
    cuerpo: `${H.tabla(['Reto', 'Técnica', 'Qué pide'], D.retos.map(r => [r.title, r.skill, r.goal]))}

Superar uno da **Retador**; oro en 6, **Medallista**; los 12, **Maestro del chicle**. Oro en 5 da el accesorio **Aureola**.`,
  });
  A.push({
    id: 'entrenamiento', titulo: 'Entrenamiento avanzado', grupo: 'Técnicas', tipo: 'Modo', orden: 3,
    resumen: `${D.entreno.length} ejercicios sin límite, con niveles que suben solos, para dominar las situaciones difíciles.`,
    alias: ['entrenamiento'], palabras: ['practicar', 'ejercicios', 'niveles'],
    cuerpo: `Ejercicios sin límite de tiempo. Cada uno tiene **3 niveles** que suben solos al ir acertando, y lleva la cuenta de tu **racha**. Con **R** o ⟲ lo repites.

${H.tabla(['Ejercicio', 'Técnica', 'Cómo empezar'], D.entreno.map(e => [e.title, e.skill, e.tips[0]]))}

Llegar al nivel 3 en uno da **En forma**; diez aciertos seguidos, **Imparable**; nivel 3 en los diez, **Atleta del chicle**.`,
  });

  /* arenas */
  const LUGAR = {
    pupitre: 'Libros, un borrador y una regla en lo alto. El más clásico: aquí se aprende.',
    gimnasio: 'Las colchonetas te lanzan alto (salta justo al caer para subir más), las anillas se mecen y un aro sirve de polea.',
    laboratorio: 'Los ventiladores soplan por turnos, el mechero calienta el hilo (lo estira) y una balanza se inclina hacia el que pese más.',
    cafeteria: 'La plancha calienta, las neveras congelan el hilo (lo dejan tieso) y las bandas te arrastran.',
    arte: 'Unas tijeras gigantes cortan el hilo un rato, la témpera resbala y el pegante frena.',
    biblioteca: 'Estanterías altísimas, una escalera rodante y libros que caen del techo.',
    bus: 'El semáforo avisa en amarillo: luego viene el **frenazo** o el **arrancón**, y todo se va hacia adelante o hacia atrás.',
    profe: 'Una regla catapulta, grapadoras que muerden cerca del borde y café hirviendo.',
  };
  A.push({ id: 'arenas', titulo: 'Arenas', grupo: 'Arenas', tipo: 'Lista', orden: 0, resumen: 'Las ocho arenas del colegio y lo que tiene cada una.', alias: ['arenas de tira y afloja', 'mapas de tira y afloja'], palabras: ['mapas', 'escenarios'],
    cuerpo: `${H.tabla(['Arena', 'Qué tiene'], D.arenas.map(a => [`[[${a.id}|${a.name}]]`, a.desc]))}\n\nLa **Torre del Reloj** es aparte: es la arena de la [[escalada-tramposa|Escalada tramposa]] y el final de la campaña. Jugar en las 8 da el logro **Turista**.` });
  D.arenas.forEach((a, i) => A.push({
    id: a.id, titulo: a.name, grupo: 'Arenas', tipo: 'Arena', orden: i + 1, img: H.img(shots[a.id] || '') || img(`esc-${a.id}.webp`), resumen: a.desc, tarjeta: a.desc,
    ficha: { titulo: a.name, img: H.img(shots[a.id] || '') || img(`esc-${a.id}.webp`), filas: [['Jefe aquí', D.jefes.filter(j => j.arena === a.id).map(j => `[[${slug(j.name)}|${j.name}]]`).join(', ') || '—']] },
    cuerpo: `${LUGAR[a.id] || a.desc}\n\n${a.id === 'gimnasio' ? 'Es la cancha del [[gol-de-canica|Gol de canica]].' : ''}`,
  }));

  /* campaña */
  A.push({
    id: 'campana', titulo: 'Campaña', grupo: 'Campaña', tipo: 'Campaña', orden: 1,
    resumen: `${D.salas.length} salas en 6 zonas del colegio, cada una con su jefe obligatorio, para jugar en pareja (o con la máquina).`,
    alias: ['campaña', 'campaña de tira y afloja'], palabras: ['salas', 'zonas', 'estrellas', 'envolturas', 'cooperativo', 'historia'],
    cuerpo: `La campaña es **en pareja**: los dos chicles tienen que salir **juntos** por la puerta de cada sala. Se puede jugar solo con un compañero de la máquina, y también en línea.

## Cómo funciona

- **6 zonas** de **5 salas** y un **jefe** al final de cada zona. Hay que vencerlo para seguir.
- Cada sala da hasta **3 estrellas**: por terminarla, por las **3 envolturas** escondidas y por el tiempo (el *par*).
- Placas que piden **peso**, papeles que solo aguantan **livianos**, palancas, ascensores, carritos y más.

## Zonas

${H.tabla(['Zona', 'Jefe', 'Premio'], D.zonas.map(z => [z.name, `[[${slug(JEF[z.boss].name)}|${JEF[z.boss].name}]]`, z.reward.name]))}

## Las 30 salas

${D.zonas.map((z, k) => `### ${k + 1}. ${z.name}\n\n${H.tabla(['Sala', 'Pista'], D.salas.filter(s => s.zone === k).map(s => [`${s.id} · ${s.name}`, s.tip]))}`).join('\n\n')}

> [!consejo]
> Casi todas las salas se resuelven cambiando de peso en el momento justo: pesado para placas y para jalar al otro, liviano para saltar alto y cruzar papeles.`,
  });
  D.jefes.forEach((j, i) => {
    const z = D.zonas.find(x => x.boss === j.id);
    A.push({
      id: slug(j.name), titulo: j.name, grupo: 'Jefes', tipo: 'Jefe', orden: i, img: img(`jefe-${j.id}.webp`),
      resumen: j.desc, tarjeta: z ? `Jefe de ${z.name}` : 'Jefe', palabras: ['jefe', 'boss', 'como ganarle', j.id],
      ficha: { titulo: j.name, img: img(`jefe-${j.id}.webp`), filas: [['Zona', z ? z.name : '—'], ['Arena', ARE[j.arena] ? `[[${j.arena}|${ARE[j.arena].name}]]` : 'La Torre del Reloj'], ['Golpes para vencerlo', j.hp], ['Premio', z ? z.reward.name : '—']] },
      cuerpo: `${j.desc}

## Cómo ganarle

${{
  aspiradora: '- Cuando **aspira**, pégate al piso o ponte **pesado** (tira del hilo).\n- Cuando **se recalienta**, cáele encima (picada) o embístela.',
  sacapuntas: '- Mira la **sombra**: ahí va a caer.\n- Que no te muerda el hilo: se lo come.\n- Cuando queda **atascado** en la mesa, denle duro.',
  aseador: '- Su trapeadora barre de lado a lado: **sáltenla** o péguense al piso.\n- Cuando descansa, golpéenlo.\n- Ojo: deja el piso **mojado** (resbala).',
  fotocopiadora: '- Los aviones de papel vienen a tres alturas: **bajo** = salten, **medio** = péguense, **alto** = quietos.\n- Las copias empujan.\n- Cuando se **atasca**, denle.',
  microondas: '- **Naranja** en el mesón = va a quemar: salgan de ahí.\n- Las palomitas revientan: aléjense.\n- Cuando hace **«¡DING!»** abre la puerta: ¡a pegarle!',
  reloj: '- Es el jefe final, en la cima de la torre, con **3 fases**.\n- Manecillas que giran, péndulo, **campanadas** que empujan al vacío (¡péguense!) y engranajes que caen.\n- Cuando sale el **cucú**, ese es el punto débil.',
}[j.id]}

También se puede jugar en el **modo Jefes**, fuera de la campaña. Vencer a los seis ahí da el sabor **Fruta del dragón**.`,
    });
  });

  /* extras */
  A.push({
    id: 'vestidor', titulo: 'Vestidor: sabores y accesorios', grupo: 'Extras', tipo: 'Coleccionables', orden: 1,
    resumen: `${D.vest.filter(v => v.slot === 'flavor').length} sabores de chicle y ${D.vest.filter(v => v.slot === 'acc').length} accesorios, de Común a Mítico.`,
    alias: ['vestidor de tira y afloja', 'sabores', 'accesorios'], palabras: ['skins', 'chicle de oro', 'galactico', 'agujero negro', 'holografico', 'corona'],
    cuerpo: `En el **Vestidor** se elige el **sabor** del chicle (su color y su dibujo) y un **accesorio** para la cabeza. Funciona como el [[gamehub/vestidor|vestidor]] de GameHub.

## Sabores

${H.tabla(['', 'Sabor', 'Rareza', 'Cómo se gana'], D.vest.filter(v => v.slot === 'flavor').map(v => [H.mini('tira-y-afloja', v.id), v.name, H.rareza(v.rar), v.how || 'Desde el inicio']))}

## Accesorios

${H.tabla(['', 'Accesorio', 'Rareza', 'Cómo se gana'], D.vest.filter(v => v.slot === 'acc').map(v => [H.mini('tira-y-afloja', v.id), v.name, H.rareza(v.rar), v.how || 'Desde el inicio']))}`,
  });
  A.push({ id: 'logros', titulo: 'Logros', grupo: 'Extras', tipo: 'Logros', orden: 2, resumen: `Los ${D.logros.length} logros de Tira y Afloja.`, alias: ['logros'], palabras: ['trofeos', 'jugadores y logros'],
    cuerpo: `Se ven en **Jugadores y logros**, donde también quedan los nombres y las estadísticas de cada jugador. Los logros abren accesorios: 3 dan los **Lentes**, 30 la **Corona** y 45 el sabor **Holográfico**.\n\n${H.tabla(['Logro', 'Qué pide'], D.logros.map(a => [a.name, a.desc]))}` });

  A.push({
    id: 'historia', titulo: 'Historia de Tira y Afloja', grupo: 'Extras', tipo: 'Historia', orden: 3,
    resumen: 'El primer juego de GameHub: dos mitades de un chicle que se pelean en el colegio.',
    alias: ['historia de tira y afloja'], palabras: ['origen', 'colegio', 'fuga'],
    sabias: ['Tira y Afloja fue el primer juego de GameHub. La idea: un juego para dos en el mismo computador, como los de las páginas de juegos, pero propio.', 'En Tira y Afloja, Fresa es el jugador 1 y Menta el jugador 2.'],
    cuerpo: `## De qué se trata

Tira y Afloja no cuenta una historia larga: son **dos mitades de un chicle**, Fresa y Menta, unidas por un hilo y metidas en un colegio. En los duelos se pelean por todo el colegio (el salón, la cafetería, el bus, la biblioteca); en la [[campana|campaña]] y en la [[fuga-del-colegio|Fuga]] tienen que ponerse de acuerdo para escapar juntas, sala por sala, esquivando a la aspiradora, a la bibliotecaria y hasta al reloj de la torre.

## Cómo nació

Fue el primer juego de GameHub, en noviembre de 2026. Se buscaba un juego para dos en el mismo computador que fuera divertido por mucho tiempo, de **habilidad** y no de suerte, con una física distinta. De ahí salió la idea del hilo: **tirar** y **aflojar** cambian todo. Después llegaron la campaña de 30 salas, los jefes, el entrenamiento y la versión para el celular.

> [!dato]
> La tabla periódica de la portada es de chicles: Fresa (Fr), Menta (Me), Uva (Uv)…`,
  });
  A.push({
    id: 'consejos', titulo: 'Consejos para ganar', grupo: 'Empezar', tipo: 'Guía', orden: 3,
    resumen: 'Cambia de peso todo el tiempo, usa el tirachinas, cuidado con los bordes y aprovecha la arena.',
    alias: ['consejos de tira y afloja'], palabras: ['tips', 'trucos', 'estrategia'],
    cuerpo: `1. **Cambia de peso todo el tiempo.** Liviano para moverte y saltar, pesado justo antes de chocar o de que te jalen.
2. **El tirachinas** es la forma más rápida de cruzar la arena y de embestir.
3. **Pelea lejos de tu caneca**; si te arrastran, pégate o tira.
4. **Aprovecha la arena**: el frenazo del bus, la regla catapulta del profe, las colchonetas del gimnasio.
5. **Colgado del borde**, mantén tirar. Si el otro cuelga, afloja.
6. **El chicle se seca**: no te quedes pegado demasiado.`,
  });
  return A;
};
