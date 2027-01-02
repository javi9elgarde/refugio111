/* ============================================================
   REFUGIO 111 — Cola «Mis próximos 5»
   settings/cola = { David: [juegoId…], Javi: […], Mery: […] }  (en orden, máximo 5)
   La ven los tres; en pantalla solo la cambia su dueño (el jugador activo).
   Un juego que deja de estar pendiente de ese jugador desaparece solo de su cola.
   ============================================================ */
(function () {
  'use strict';
  var GT = window.GT, MAX = 5;
  var data = null, cbs = [];

  function ref() { return GT.db.collection('settings').doc('cola'); }
  function clean(ids, vale) {
    return (ids || []).filter(function (id, i, a) { return a.indexOf(id) === i && vale(id); }).slice(0, MAX);
  }
  function move(ids, from, to) {
    var out = ids.slice();
    if (from < 0 || from >= out.length || to < 0 || to >= out.length) return out;
    out.splice(to, 0, out.splice(from, 1)[0]);
    return out;
  }
  console.assert(move(['a', 'b', 'c'], 2, 0).join('') === 'cab' && move(['a', 'b'], 0, 2).join('') === 'ab' &&
    clean(['a', 'a', 'x', 'b'], function (i) { return i !== 'x'; }).join('') === 'ab', 'cola');

  function get(jugador) {
    return clean(data && data[jugador], function (id) {
      var g = GT.Biblioteca.getById(id);
      return !!g && (g.pendientePor || []).indexOf(jugador) !== -1;
    });
  }
  function canEdit(jugador) { return !!data && GT.getActivePlayer() === jugador; }
  function set(jugador, ids) {
    if (!canEdit(jugador)) return false;
    var change = {};
    change[jugador] = ids.slice(0, MAX);
    data = Object.assign({}, data, change);
    ref().set(change, { merge: true }).catch(function (e) {
      console.error('cola:', e);
      if (GT.Toast) GT.Toast.show('No se pudo guardar la cola', 'error');
    });
    notify();
    return true;
  }
  function add(jugador, id) {
    var ids = get(jugador);
    if (ids.indexOf(id) !== -1) return false;
    if (ids.length >= MAX) { GT.Toast.show('La cola está llena: quita uno de los ' + MAX + ' antes', 'error'); return false; }
    return set(jugador, ids.concat(id));
  }
  function remove(jugador, id) { return set(jugador, get(jugador).filter(function (x) { return x !== id; })); }

  // empezar a jugar: entrada «Jugando» en el Registro (sin repetirla) y fuera de la cola
  function start(jugador, id) {
    var g = GT.Biblioteca.getById(id);
    if (!g || !canEdit(jugador)) return false;
    var mias = GT.Registro.getAll().filter(function (r) { return r.jugador === jugador && r.juegoId === id; });
    var retomar = mias.filter(function (r) { return r.estado === 'Retomar'; })[0], hoy = new Date();
    if (!mias.some(function (r) { return r.estado === 'Jugando'; })) {
      if (retomar && GT.Registro.puedeSeguir(retomar)) GT.Registro.seguir(retomar.id);
      else if (retomar) GT.Registro.update(retomar.id, { estado: 'Jugando' });
      else GT.Registro.add({ juegoId: id, jugador: jugador, estado: 'Jugando', nota: null, mes: hoy.getMonth() + 1, 'año': hoy.getFullYear(),
        plataformaJugada: (g.plataformas || []).length === 1 ? g.plataformas[0] : '' });
    }
    return remove(jugador, id);
  }

  function notify() { cbs.forEach(function (f) { try { f(); } catch (e) { console.error(e); } }); }
  GT.onDataReady(function () {
    ref().onSnapshot(function (s) { data = (s.exists && s.data()) || {}; notify(); }, function (e) { console.error('cola:', e); });
  });

  GT.Cola = { MAX: MAX, get: get, set: set, add: add, remove: remove, move: move, start: start, canEdit: canEdit,
    ready: function () { return !!data; }, onChange: function (f) { cbs.push(f); if (data) f(); } };
})();
