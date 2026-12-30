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
  var ROMANO = { ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10, xi: 11, xii: 12, xiii: 13, xiv: 14, xv: 15, xvi: 16 };
  function cifras(t) { return (norm(t).match(/\d+|\b[ivx]+\b/g) || []).map(function (x) { return ROMANO[x] || x; }).filter(function (x) { return x !== 'i'; }).join(); }
  // todas las versiones que tenéis de un juego: el original, sus remasters, sus remakes y las que se le digan en mas
  function todas(o, mas, no) { // no: años de otros juegos que se llaman igual
    var names = [o.t].concat(o.a || []), S = window.GT_CoopMatch.score;
    return GT.Biblioteca.getAll().filter(function (g) {
      var t = g.titulo.replace(/\W+nintendo switch 2 edition.*$/i, ''), ed = EDICION.test(norm(g.titulo)), y = parseInt(g.fechaLanzamiento, 10) || o.y;
      function es(n, min) { return S(n, t) >= min && cifras(n) === cifras(t); } // Resident Evil no es Resident Evil 4 Remake
      if ((no || []).indexOf(y) >= 0) return false;
      return names.some(function (n) { return es(n, ed ? 0.9 : 1); }) || (mas || []).some(function (n) { return es(n, 1); });
    });
  }
  GT.Archivo = { busca: busca, todas: todas };
})();
