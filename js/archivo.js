/* Archivo ↔ Biblioteca: encuentra vuestro juego a partir de su ficha del Archivo. Las reglas de remasters, remakes y colecciones, en js/versiones.js.
   Lo usan el Archivo (wiki.js) y los pasaportes (pasaporte.js). */
(function () {
  'use strict';
  var GT = window.GT;
  // o: { t: título, a: [otros nombres], y: año } → { game, v, otra, l } · l: todo lo que tenéis de ese juego · otra: lo mejor que tenéis es un remake o una colección, no el mismo juego
  function busca(o) {
    var l = GT.Versiones.deObra(o); if (!l.length) return null;
    var e = l[0], mismo = function (x) { return x.v === 'original' || x.v === 'remaster'; };
    if (mismo(e)) e = l.filter(function (x) { return mismo(x) && GT.Registro.filter({ juegoId: x.g.id }).length; })[0] || e; // de las iguales, la que hayáis jugado
    return { game: e.g, v: e.v, otra: !mismo(e), l: l };
  }
  GT.Archivo = { busca: busca, todas: GT.Versiones.deObra };
})();
