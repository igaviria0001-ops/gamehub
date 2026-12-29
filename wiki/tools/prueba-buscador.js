// Prueba del buscador: preguntas de verdad (con errores) y qué debería salir arriba.
// node wiki/tools/prueba-buscador.js   (servidor en :8765 sirviendo docs/)
const { chromium } = require('playwright');
const CASOS = [
  ['como desbloqueo a icaria', ['sortilegio/magos', 'sortilegio/icaria']],
  ['tatakoa', ['sortilegio/tatacoa']],
  ['bengalas', ['ventolera/armas']],
  ['red lenta', ['gamehub/problemas-en-linea']],
  ['no me conecta la sala', ['gamehub/problemas-en-linea', 'gamehub/en-linea']],
  ['mejor piloto', ['vertigo/pilotos', 'ventolera/pilotos']],
  ['como le gano a medusa', ['sortilegio/medusa']],
  ['medusa', ['sortilegio/medusa']],
  ['reloj de la torre', ['tira-y-afloja/el-reloj-de-la-torre']],
  ['fusion agua viento', ['sortilegio/fusion-ventisca']],
  ['ventisca', ['sortilegio/fusion-ventisca']],
  ['gran sortilejio', ['sortilegio/gran-sortilegio']],
  ['instalar en iphone', ['gamehub/instalar']],
  ['sin internet', ['gamehub/sin-internet']],
  ['jugar en modo avion', ['gamehub/sin-internet']],
  ['descargar todo', ['gamehub/sin-internet']],
  ['logo de chrome', ['gamehub/instalar']],
  ['cambie de celular', ['gamehub/copia-de-seguridad']],
  ['pierdo el progreso si actualizo', ['gamehub/actualizaciones']],
  ['torneo', ['gamehub/torneo']],
  ['skins', ['gamehub/vestidor', 'sortilegio/vestidor', 'ventolera/hangar', 'vertigo/garaje', 'tira-y-afloja/vestidor']],
  ['atuendo galaxia', ['sortilegio/vestidor']],
  ['la sombra', ['ventolera/la-sombra']],
  ['dirigible', ['ventolera/la-sombra']],
  ['avispa', ['vertigo/objetos']],
  ['derrape', ['vertigo/derrape-y-turbo', 'ventolera/maniobras']],
  ['cobra', ['ventolera/maniobras']],
  ['tirachinas', ['tira-y-afloja/tecnicas']],
  ['caneca', ['tira-y-afloja/a-la-caneca']],
  ['que oficio elijo', ['babel/oficios']],
  ['esfinje acertijo', ['babel/esfinge']],
  ['llamas', ['babel/llamas']],
  ['mascotas babel', ['babel/mascotas']],
  ['controles sortilegio', ['sortilegio/como-se-juega']],
  ['teclas', ['sortilegio/como-se-juega', 'ventolera/como-se-juega', 'vertigo/como-se-juega', 'tira-y-afloja/como-se-juega', 'babel/como-se-juega', 'gamehub/preguntas']],
  ['pantalla completa', ['gamehub/pantalla-completa']],
  ['capadocia', ['ventolera/capadocia']],
  ['el dorado', ['vertigo/dorado']],
  ['tejo', ['sortilegio/tejo']],
  ['cronos', ['sortilegio/cronos']],
  ['jefe final mundo 2', ['sortilegio/buziraco', 'sortilegio/mundo-2']],
  ['boss tren', ['vertigo/tren']],
  ['dos jugadores en un celular', ['gamehub/celular']],
  ['cuantos datos gasta', ['gamehub/problemas-en-linea']],
  ['historia sortilegio', ['sortilegio/historia']],
  ['madremonte', ['sortilegio/madremonte']],
  ['maquina muy dificil', ['sortilegio/duelo', 'gamehub/preguntas']],
];
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('http://localhost:8765/wiki/'); await p.waitForFunction(() => window.__wiki && window.__wiki.IX);
  let ok = 0, top1 = 0;
  for (const [q, esperado] of CASOS) {
    const r = await p.evaluate(q => window.__wiki.search(q).list.slice(0, 5).map(x => x.D.u.split('#')[0] + (x.D.u.includes('#') ? '#' : '')), q);
    const base = r.map(u => u.replace('#', ''));
    const hit = base.slice(0, 3).some(u => esperado.includes(u)), first = esperado.includes(base[0]);
    if (hit) ok++; if (first) top1++;
    console.log(`${first ? '✔' : hit ? '~' : '✘'} ${q.padEnd(34)} → ${r.slice(0, 3).join('  ·  ')}`);
  }
  console.log(`\n${ok}/${CASOS.length} con la respuesta en los 3 primeros · ${top1}/${CASOS.length} de primera`);
  await b.close();
})();
