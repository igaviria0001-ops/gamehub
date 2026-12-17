// Versión de prueba del Mundo 4 de Sortilegio: copia el juego compilado a docs/prueba/ (sin enlace desde la app).
// Queda en el mismo sitio que la app, así que lee el progreso guardado (srt_). Uso: node build.js && node tools/prueba.js
const fs = require('fs'), path = require('path'), d = path.join(__dirname, '..', 'docs');
fs.mkdirSync(path.join(d, 'prueba'), { recursive: true });
let h = fs.readFileSync(path.join(d, 'games', 'sortilegio.html'), 'utf8'); h = h.replace(/<title>[^<]*<\/title>/, '<title>Sortilegio · prueba del Mundo 4</title>').replace('<head>', '<head><meta name="robots" content="noindex">');
fs.writeFileSync(path.join(d, 'prueba', 'sortilegio.html'), h); console.log('OK docs/prueba/sortilegio.html', Math.round(h.length / 1024), 'KB');
