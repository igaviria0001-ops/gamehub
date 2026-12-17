/* =========================================================================
   LOS MAGOS SE GANAN POR MUNDO — 9 desde el principio; 4 al vencer a
   Tragaluz (c10), 2 al vencer a Buziraco (c18) y 2 al vencer al Borrón (c26).
   A nadie se le quita nada: quien ya ganó un duelo con uno lo conserva.
   La máquina puede usarlos todos. En línea, el anfitrión puede prestar los
   suyos a la sala (Opciones → «Prestar mis magos»).
   ========================================================================= */
const Magos = (() => {
  let prestados = [];
  const libre = cid => { const k = CHAR_LOCK[cid]; if (!k || Camp.PRUEBA || Camp.best(k) > 0) return true; const w = Store.get('progress', {}) || {}, P = typeof Progress !== 'undefined' && Progress.data || w; return !!(P.wins && P.wins[cid] > 0); };
  const lista = () => CHAR_ORDER.filter(libre);
  const como = cid => { const J = JEFE_DE[CHAR_LOCK[cid]]; return J ? `Se gana al vencer a ${J[0]} (campaña, nivel ${J[1]}).` : ''; };
  const azar = (no = null) => { const L = lista().filter(c => c !== no); return L[Math.floor(Math.random() * L.length)]; };
  const deJefe = id => CHAR_ORDER.filter(c => CHAR_LOCK[c] === id);
  // si el que estaba escogido ya no está disponible, uno que sí (sin repetir el del otro)
  const sano = (cid, otro) => (libre(cid) ? cid : azar(otro) || 'candela');
  return { libre, lista, como, azar, deJefe, sano, get presta() { return Store.get('prestar', true) !== false; }, setPresta: v => Store.set('prestar', !!v),
    // en línea: lo que manda el anfitrión y lo que recibe el invitado
    extra: () => (Magos.presta ? lista().filter(c => CHAR_LOCK[c]) : []), lend(L) { const N = (Array.isArray(L) ? L : []).filter(c => CHARS[c]); if (N.join() === prestados.join()) return false; prestados = N; return true; }, enSala: cid => libre(cid) || prestados.includes(cid) };
})();
