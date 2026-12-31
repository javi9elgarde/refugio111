/* ============================================================
   REFUGIO 111 — Carátula vertical de un juego (salas del Archivo y vitrinas de Jugadores)
   GT.Caratulas.url(juego) da la dirección o ''; pregunta(juego, img) la busca en IGDB y la pone en esa imagen.
   ============================================================ */
(function () {
  'use strict';
  /* Las de wiki-caratulas.js y, para lo que se añada después, se preguntan a IGDB y se recuerdan */
  var recordadas = {}; try { recordadas = JSON.parse(localStorage.getItem('ws_caratulas')) || {}; } catch (e) { /* sin memoria */ }
  function llana(t) { // el título sin acentos, artículos ni números romanos, para comparar
    var R = { parte: 'part', i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9 };
    return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f'’™®]/g, '').replace(/&/g, ' and ').replace(/\(\d{4}\)| remake$/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(function (w) { return w !== 'the'; }).map(function (w) { return R[w] || w; }).join(' ');
  }
  function comoBuscar(t) { return t.replace(/\s*\(\d{4}\)|\s+remake$/gi, '').replace(/ parte (?=\d)/i, ' part '); }
  function elige(g, l) { // l: [nombre, año, código de la carátula]
    var t = llana(g.titulo), y = +String(g.fechaLanzamiento || '').slice(0, 4);
    function lejos(h) { return y && h[1] ? Math.abs(y - h[1]) : 2; }
    function mejor(f) { return l.filter(function (h) { return h[2] && f(llana(h[0]), h); }).sort(function (a, b) { return lejos(a) - lejos(b); })[0]; }
    var h = mejor(function (n) { return n === t; }) || mejor(function (n, h) { return y && lejos(h) <= 1 && (n + ' ').indexOf(t + ' ') === 0 && n.length < t.length + 28; });
    return h ? h[2] : '';
  }
  function caratula(g) { var k = window.GT.Estudios.llano(g.titulo), c = (window.WIKI_CARATULAS || {})[k] || recordadas[k]; return c ? 'https://images.igdb.com/igdb/image/upload/t_cover_big_2x/' + c + '.jpg' : ''; }
  function pregunta(g, img) {
    var k = window.GT.Estudios.llano(g.titulo); if (recordadas[k] === '') return; // ya se buscó y no está
    fetch('https://refugio111-igdb.javi9play3.workers.dev/search?limit=12&q=' + encodeURIComponent(comoBuscar(g.titulo))).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (l) {
      recordadas[k] = elige(g, l.map(function (h) { return [h.name, (h.released || '').slice(0, 4), (h.cover || '').split('/').pop().replace('.jpg', '')]; }));
      try { localStorage.setItem('ws_caratulas', JSON.stringify(recordadas)); } catch (e) { /* sin memoria */ }
      if (recordadas[k]) { img.style.objectPosition = ''; img.src = caratula(g); }
    }).catch(function () { /* se queda la imagen ancha */ });
  }
  window.GT.Caratulas = { url: caratula, pregunta: pregunta };
})();
