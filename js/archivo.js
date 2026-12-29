/* Archivo ↔ Biblioteca: encuentra vuestro juego a partir de su ficha del Archivo.
   Lo usan el Archivo (wiki.js) y los pasaportes (pasaporte.js). Va detrás de main.js y js/coop-match.js. */
(function () {
  'use strict';
  var GT = window.GT, EDICION = /remake|remaster|resurrected|reforged|definitive|anniversary|enhanced|\bhd\b|coleccion|collection|classic/;
  function norm(t) { return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

  // o: { t: título, a: [otros nombres], y: año } → { game, otra } · otra: lo que tenéis es una reedición suya
  function busca(o) {
    var names = [o.t].concat(o.a || []), best = null, other = null;
    GT.Biblioteca.getAll().forEach(function (g) {
      names.forEach(function (n) {
        var s = window.GT_CoopMatch.score(n, g.titulo);
        if (s < 0.9) return;
        var y = parseInt(g.fechaLanzamiento, 10), near = !y || Math.abs(y - o.y) <= 3;
        if (s === 1 && near) best = best || g;
        else if (s === 1 || EDICION.test(norm(g.titulo))) other = other || g;
      });
    });
    return best ? { game: best } : other ? { game: other, otra: true } : null;
  }
  GT.Archivo = { busca: busca };
})();
