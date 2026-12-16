/* =========================================================================
   OPCIONES (fases 15 y 16) — sonido, calidad y pantalla completa. Aquí está
   qué hay y qué hace cada cosa; Menus lo dibuja (pantalla 8) y Main lo toca.
   Calidad (bab_calidad = { v: 1, q }): 'auto' (baja sola si el aparato no
   da), 'alta', 'media' o 'baja'. Cambia cuántos pixeles se pintan, cuántos
   efectos a la vez y las luces del ambiente; el juego es el mismo.
   ========================================================================= */
const Opciones = (() => {
  const QS = ['auto', 'alta', 'media', 'baja'], QN = { auto: 'Automática', alta: 'Alta', media: 'Media', baja: 'Baja' };
  let q = (Store.get('calidad', null) || {}).q; if (!QS.includes(q)) q = 'auto';
  const full = () => typeof FS !== 'undefined' && FS.can !== false;
  function filas() {
    const L = [{ k: 'musica', n: 'Música', tipo: 'barra' }, { k: 'efectos', n: 'Efectos', tipo: 'barra' }, { k: 'calidad', n: 'Calidad', sub: q === 'auto' ? 'Baja sola si el aparato no da' : q === 'baja' ? 'La más ligera' : '', valor: QN[q] }];
    if (full()) L.push({ k: 'pantalla', n: 'Pantalla completa', valor: FS.on ? 'Sí' : 'No' }); return L;
  }
  const valor = k => (k === 'musica' ? Son.cfg.m : Son.cfg.e);
  function pone(v) { q = v; Store.set('calidad', { v: 1, q }); Render.calidad(q); if (typeof Hud !== 'undefined') Hud.relayout(); }
  function mueve(k, s) { if (k === 'musica' || k === 'efectos') Son.set(k === 'musica' ? 'm' : 'e', valor(k) + s * 0.1); else if (k === 'calidad') pone(QS[(QS.indexOf(q) + s + QS.length) % QS.length]); else if (k === 'pantalla') FS.toggle(); }
  // tocar: en las barras, donde se toque; en los botones, el que sigue
  let toqueX = 0; function toca(b) { if (b.barra) { const m = Menus.M(), x0 = b.x + 16 * m, w = b.w - 62 * m; Son.set(b.k === 'musica' ? 'm' : 'e', clamp((toqueX - x0) / w, 0, 1)); Son.fx('moneda', 0.4); } else mueve(b.k, 1); }
  return { filas, valor, mueve, toca, set x(v) { toqueX = v; }, get q() { return q; }, pone };
})();
