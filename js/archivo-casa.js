/* ============================================================
   REFUGIO 111 — El Archivo 111: la página de cualquier juego de la Biblioteca
   Los que tienen pieza escrita en el museo van a la suya. A los demás se les monta una con vuestros datos (estudio, creadores, consolas, saga, año),
   sin inventar nada. Estas piezas no se listan (Object.keys no las ve): no cuentan en las salas ni en «Lo que llevas visto».
   GT.ArchivoCasa.juego(idBiblioteca) → id de su pieza. Va detrás de js/archivo.js y wiki-salas.js, y delante de wiki.js.
   ============================================================ */
(function () {
  'use strict';
  var GT = window.GT, P = window.WIKI.piezas, E = GT.Estudios, C = GT.Creditos, U = GT.Utils;
  var PLA = { PS1: 'psx', PS2: 'ps2', PS3: 'ps3', PS4: 'ps4', PS5: 'ps5', PSP: 'psp', Xbox: 'xbox', 'Xbox 360': 'x360', 'Xbox One': 'xone', 'Xbox Series X': 'series', 'Nintendo Switch': 'switch', 'Nintendo Switch 2': 'switch2', 'Nintendo DS': 'nds', DreamCast: 'dreamcast', 'Super Nintendo': 'snes' };
  var suyas = null, mias = {}, nombres = {}; // suyas: { idBiblioteca: { es: pieza, viene: [piezas del original] } }
  Object.keys(P).forEach(function (k) { var t = P[k].tipo; if (t === 'estudio' || t === 'persona') nombres[t + E.slug(P[k].t)] = k; });

  function mete(id, o) { Object.defineProperty(P, id, { value: o, configurable: true }); return id; }
  function anio(g) { return parseInt(g.fechaLanzamiento, 10) || 0; }
  function todos() { return GT.Biblioteca.getAll(); }
  function indice() {
    if (suyas) return suyas;
    suyas = {}; mias = {};
    Object.keys(P).forEach(function (k) {
      if (P[k].tipo !== 'juego') return;
      var l = GT.Archivo.busca(P[k]); if (!l) return;
      if (!l.otra) mias[k] = l.game;
      l.l.forEach(function (e) { // el remaster va a la pieza del original; el remake y las colecciones tienen la suya
        var s = suyas[e.g.id] = suyas[e.g.id] || { viene: [] };
        if (e.v === 'original' || e.v === 'remaster') s.es = s.es || k; else s.viene.push(k);
      });
    });
    return suyas;
  }
  function gente(g) { // [{ n: nombre, r: 'Dirección, guion' }]
    var c = C.de(g), q = {};
    Object.keys(C.ROLES).forEach(function (r) { (c[r] || []).forEach(function (n) { (q[n] = q[n] || []).push(C.ROLES[r]); }); });
    return Object.keys(q).map(function (n) { return { n: n, r: q[n].map(function (x, i) { return i ? x.toLowerCase() : x; }).join(', ') }; });
  }
  function de(estudio) { var k = E.slug(estudio); return todos().filter(function (x) { return E.de(x).some(function (e) { return E.slug(e) === k; }); }); }
  function con(persona) { return todos().filter(function (x) { return gente(x).some(function (p) { return p.n === persona; }); }); }

  // el estudio o la persona: su pieza del museo si la hay; si no, una que lleva a su sala
  function autor(tipo, n) {
    var s = E.slug(n), k = nombres[tipo + s]; if (k) return k;
    var o = { tipo: tipo, t: n, f: tipo === 'estudio' ? 'Estudio' : 'Creador', ruta: '#/' + (tipo === 'estudio' ? 'estudio' : 'creador') + '/' + s };
    Object.defineProperty(o, 'r', { get: function () { return (tipo === 'estudio' ? de(n) : con(n)).slice(0, 6).map(function (x) { return [juego(x.id), 'También de ' + n]; }); } });
    return nombres[tipo + s] = mete('x-' + tipo + '-' + s, o);
  }

  function juego(gid) {
    var s = indice()[gid] || { viene: [] }, id = 'b-' + gid, g = GT.Biblioteca.getById(gid);
    if (s.es) return s.es;
    if (!g) return '';
    var y = anio(g), ests = E.de(g), ps = gente(g), rol = {}, o;
    function pc() { return y && y < 2000 ? 'pc90' : y && y < 2008 ? 'pc' : 'pchoy'; }
    o = {
      tipo: 'juego', casa: gid, t: g.titulo, y: y, f: g.fechaLanzamiento ? GT.Ficha.fecha(g.fechaLanzamiento) : 'sin fecha',
      e: ests.map(function (e) { return autor('estudio', e); }),
      p: ps.map(function (p) { var k = autor('persona', p.n); rol[k] = p.r; return k; }), rol: rol,
      c: (g.plataformas || []).map(function (x) { return x === 'PC' ? pc() : PLA[x]; }).filter(function (x) { return P[x]; }),
      txt: g.descripcion || ((g.generos || []).join(', ').replace(/, ([^,]*)$/, ' y $1') || 'Juego') + (ests.length ? ' de ' + ests.join(' y ') : '') + (y ? ', ' + (g.fechaLanzamiento > new Date().toISOString().slice(0, 10) ? 'previsto para ' : 'de ') + y : '') + '.'
    };
    Object.defineProperty(o, 'leg', { get: function () { // qué lo une al resto de vuestra Biblioteca
      var l = [], n = ests[0] ? de(ests[0]).length - 1 : 0, sg = hermanos().length;
      if (g.saga) l.push(sg ? 'De la saga ' + g.saga.trim() + ' tenéis ' + (sg === 1 ? 'otro juego.' : 'otros ' + sg + ' juegos.') : 'Es el único que tenéis de la saga ' + g.saga.trim() + '.');
      if (ests[0]) l.push(n > 0 ? 'De ' + ests[0] + ' hay ' + (n === 1 ? 'otro' : 'otros ' + n) + ' en la Biblioteca.' : 'Es el único de ' + ests[0] + ' en la Biblioteca.');
      return l.join(' ') || 'Está en vuestra Biblioteca.';
    } });
    function hermanos() { return g.saga ? todos().filter(function (x) { return x.id !== gid && x.saga && x.saga.trim() === g.saga.trim(); }) : []; }
    Object.defineProperty(o, 'r', { get: function () {
      var out = s.viene.map(function (k) { return [k, 'De donde viene']; }), ya = {}; ya[gid] = 1;
      function pon(l, por, max) { l.filter(function (x) { return !ya[x.id]; }).sort(function (a, b) { return Math.abs(anio(a) - y) - Math.abs(anio(b) - y); }).slice(0, max).forEach(function (x) { ya[x.id] = 1; out.push([juego(x.id), por]); }); }
      pon(hermanos(), 'De la misma saga', 5);
      ests.forEach(function (e) { pon(de(e), 'También de ' + e, 4); });
      ps.forEach(function (p) { pon(con(p.n), 'También de ' + p.n, 3); });
      if (out.length < 3 && (g.generos || [])[0]) pon(todos().filter(function (x) { return (x.generos || []).indexOf(g.generos[0]) >= 0; }), 'También es de ' + g.generos[0], 3);
      return out.filter(function (x) { return x[0]; });
    } });
    return mete(id, o);
  }
  function portada(id, mini) { // carátula vertical o, si no la tenemos, la imagen de la Biblioteca
    var g = GT.Biblioteca.getById(P[id].casa); if (!g) return '';
    return GT.Caratulas.url(g) || (g.portadaUrl ? U.thumb(g.portadaUrl, mini ? 320 : 640) : '');
  }
  GT.ArchivoCasa = { juego: juego, tengo: function (k) { indice(); return mias[k]; } /* el juego de la Biblioteca que es esta pieza del museo, si lo tenéis */, portada: portada, cambia: function () { suyas = null; } };
})();
