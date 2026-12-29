/* ============================================================
   REFUGIO 111 — El Archivo 111: una sala para cada estudio y para cada creador
   Rutas: #/estudios · #/estudio/{slug} · #/creadores · #/creador/{slug}
   Los juegos salen de la Biblioteca; los textos y los colores, de wiki-salas-data.js. wiki.js pone las rutas y el resto del museo.
   ============================================================ */
window.GT = window.GT || {};
window.GT.WikiSalas = (function () {
  'use strict';
  var GT = window.GT, E = GT.Estudios, D = window.WIKI_SALAS, C = GT.Creditos, U = GT.Utils;
  var PLAYERS = ['David', 'Javi', 'Mery'], M = null, FO = null; // M: { est: {slug: sala}, per: {slug: sala} }
  function esc(t) { return U.escapeHtml(t == null ? '' : String(t)); }
  function norm(t) { return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function anio(g) { return parseInt(g.fechaLanzamiento, 10) || 0; }
  function cara(p) { return '<img class="wk-face" src="cara_' + p.toLowerCase() + '.png" alt="' + p + '" title="' + p + '">'; }

  /* ── QUÉ HAY EN CADA SALA ───────────────────────────────── */
  function salas() {
    if (M) return M;
    M = { est: {}, per: {} };
    var jug = {}; GT.Registro.getAll().forEach(function (r) { var j = jug[r.juegoId] = jug[r.juegoId] || []; if (j.indexOf(r.jugador) < 0) j.push(r.jugador); });
    (window.GT_CREADORES || []).forEach(function (n) { var s = E.slug(n); M.per[s] = { id: s, n: n, d: D.creadores[s], js: [], est: {} }; });
    GT.Biblioteca.getAll().forEach(function (g) {
      var it = { g: g, y: anio(g), nota: GT.Registro.getNotaMedia(g.id), quien: jug[g.id] || [] }, c = C.de(g), ests = E.de(g);
      ests.forEach(function (n) {
        var s = E.slug(n); if (!s) return;
        var o = M.est[s] = M.est[s] || { id: s, n: n, d: D.estudios[s], js: [], per: {} };
        if (o.js.indexOf(it) < 0) o.js.push(it);
      });
      Object.keys(C.ROLES).forEach(function (r) { (c[r] || []).forEach(function (n) {
        var s = E.slug(n), o = M.per[s] = M.per[s] || { id: s, n: n, js: [], est: {} }, ya = o.js.filter(function (x) { return x.g === g; })[0];
        if (ya) ya.rol.push(C.ROLES[r]); else o.js.push(Object.assign({ rol: [C.ROLES[r]] }, it));
        ests.forEach(function (e) { var k = E.slug(e); if (!M.est[k]) return; o.est[k] = (o.est[k] || 0) + (ya ? 0 : 1); if (!ya) M.est[k].per[s] = (M.est[k].per[s] || 0) + 1; });
      }); });
    });
    [M.est, M.per].forEach(function (t) { Object.keys(t).forEach(function (k) { t[k].js.sort(function (a, b) { return (a.y || 9999) - (b.y || 9999) || a.g.titulo.localeCompare(b.g.titulo, 'es'); }); }); });
    return M;
  }
  function lista(tipo) { // los que tienen más juegos vuestros primero; a igualdad, los conocidos
    var t = salas()[tipo];
    return Object.keys(t).map(function (k) { return t[k]; }).sort(function (a, b) {
      return tipo === 'per' ? (b.js.length > 0) - (a.js.length > 0) || C.puesto(a.n) - C.puesto(b.n) : b.js.length - a.js.length || (b.d ? 1 : 0) - (a.d ? 1 : 0) || a.n.localeCompare(b.n, 'es');
    });
  }
  function media(js) { var l = js.filter(function (x) { return x.nota !== null; }); return l.length ? l.reduce(function (a, x) { return a + x.nota; }, 0) / l.length : null; }

  /* ── SEÑAS: logo del estudio o medallón del creador ─────── */
  function color(o) { // [pared, luz]; sin color propio, uno fijo sacado del nombre
    if (o.d) return o.d.c;
    var h = 0; for (var i = 0; i < o.id.length; i++) h = (h * 37 + o.id.charCodeAt(i)) % 360;
    return ['hsl(' + h + ' 34% 17%)', 'hsl(' + ((h + 40) % 360) + ' 85% 74%)'];
  }
  function vars(o) { var c = color(o); return '--pared:' + c[0] + ';--luz:' + c[1]; }
  function muro(o) { return (o.d && o.d.m) || ['metal', 'madera', 'piedra', 'papel'][o.id.length % 4]; }
  function foto(o) { // id de la pieza del museo con el mismo nombre, si tiene foto
    if (!FO) { FO = {}; Object.keys(window.WIKI_FOTOS).forEach(function (k) { FO[E.slug(window.WIKI.piezas[k].t)] = k; }); }
    return FO[o.id];
  }
  function med(o) { var f = foto(o); return '<span class="ws-med">' + (f ? '<img src="creadores/' + f + '.webp" alt="" loading="lazy">' : esc(GT.Ficha.iniciales(o.n))) + '</span>'; }
  function credito(id) { var f = window.WIKI_FOTOS[id]; return '<a href="' + esc(f[2]) + '" target="_blank" rel="noopener">Foto: ' + esc((f[0] ? f[0] + ', ' : 'Wikimedia Commons, ') + f[1]) + '</a>'; }
  function sena(o, tipo) {
    var l = tipo === 'est' && E.logo(o.n);
    return l ? '<span class="ws-logo">' + l + '</span>' : tipo === 'per' ? med(o) : '';
  }
  function ruta(o, tipo) { return '#/' + (tipo === 'est' ? 'estudio' : 'creador') + '/' + o.id; }
  function placa(o, tipo, nota) {
    return '<a class="ws-placa ws-placa--' + tipo + '" style="' + vars(o) + '" href="' + ruta(o, tipo) + '">' + sena(o, tipo) + '<span class="ws-placa__t"><b>' + esc(o.n) + '</b><small>' + esc(nota) + '</small></span></a>';
  }
  function cuantos(n) { return n === 1 ? '1 juego' : n + ' juegos'; }

  /* ── ÍNDICES ────────────────────────────────────────────── */
  function indice(tipo) {
    var est = tipo === 'est', l = lista(tipo), con = l.filter(function (o) { return o.js.length; });
    return '<div class="ws-ix"><nav class="ws-nav"><a class="wk-back" href="#/">Vestíbulo</a><a href="#/estudios"' + (est ? ' aria-current="page"' : '') + '>Estudios</a><a href="#/creadores"' + (est ? '' : ' aria-current="page"') + '>Creadores</a></nav>' +
      '<header><h1 tabindex="-1">' + (est ? 'Las salas de los estudios' : 'Las salas de los creadores') + '</h1><p>' +
      (est ? con.length + ' estudios, cada uno con su sala y con todo lo suyo que tenéis en la Biblioteca.' : 'Los grandes nombres. Entra en su sala y verás qué hicieron de lo que tenéis en casa.') + '</p>' +
      '<input type="search" data-ws-q="' + tipo + '" placeholder="' + (est ? 'Busca un estudio' : 'Busca a alguien') + '" aria-label="' + (est ? 'Buscar un estudio' : 'Buscar a alguien') + '"></header><div id="wsL">' + indiceLista(tipo, '') + '</div></div>';
  }
  function indiceLista(tipo, q) {
    q = norm(q.trim());
    var l = lista(tipo).filter(function (o) { return !q || norm(o.n + ' ' + ((o.d && (o.d.l || o.d.o || '')) || '')).indexOf(q) >= 0; });
    if (!l.length) return '<p class="ws-nada">Nadie con ese nombre.</p>';
    function grupo(t, a) { return a.length ? '<section><h2>' + t + '</h2><div class="ws-placas">' + a.map(function (o) { return placa(o, tipo, o.js.length ? cuantos(o.js.length) + (tipo === 'per' && o.d ? ', ' + o.d.o.charAt(0).toLowerCase() + o.d.o.slice(1) : '') : o.d ? o.d.o : ''); }).join('') + '</div></section>' : ''; }
    if (q) return grupo('Resultados', l);
    if (tipo === 'est') return '<div class="ws-gr">' + grupo('Las grandes salas', l.filter(function (o) { return o.d; })) + '</div>' + grupo('El resto de vuestros estudios', l.filter(function (o) { return !o.d; }));
    var mus = function (o) { return !!(o.d && /^Composit/.test(o.d.o)); }, con = l.filter(function (o) { return o.js.length; });
    return grupo('Quienes los imaginan', con.filter(function (o) { return !mus(o); })) + grupo('Quienes les ponen música', con.filter(mus)) + grupo('Aún no tenéis nada suyo', l.filter(function (o) { return !o.js.length; }));
  }

  /* ── LA SALA ────────────────────────────────────────────── */
  function cuadro(x, i, mejor) {
    var g = x.g;
    return '<li class="ws-cu' + (mejor ? ' is-top' : '') + (x.quien.length ? '' : ' is-no') + '"><button type="button" data-act="ficha" data-g="' + esc(g.id) + '" aria-label="' + esc(g.titulo) + ', abrir ficha">' +
      '<span class="ws-cu__m"><span class="ws-cu__i">' + esc(g.titulo) + '</span>' + (g.portadaUrl ? '<img loading="lazy" src="' + esc(U.thumb(g.portadaUrl, mejor ? 1280 : 640)) + '" alt="" style="object-position:' + esc(g.portadaPos || 'center top') + '" onerror="this.remove()">' : '') +
      (x.nota !== null ? '<b class="ws-cu__n">' + U.formatScore(x.nota) + '</b>' : '') + '</span>' +
      '<span class="ws-cu__c"><b>' + esc(g.titulo) + '</b><small>' + (x.y || 'Sin fecha') + (x.rol ? ', ' + esc(x.rol.join(', ').toLowerCase()) : '') + '</small><span class="ws-cu__q">' + (x.quien.length ? PLAYERS.filter(function (p) { return x.quien.indexOf(p) >= 0; }).map(cara).join('') : '') + '</span></span></button></li>';
  }
  function dato(n, t) { return '<li><b>' + n + '</b><span>' + t + '</span></li>'; }
  // pieza del museo con el mismo nombre 
  function pieza(o, tipo) {
    var P = window.WIKI.piezas, t = tipo === 'est' ? 'estudio' : 'persona';
    return Object.keys(P).filter(function (k) { return P[k].tipo === t && E.slug(P[k].t) === o.id; })[0];
  }

  /* ── SALA DE MUSEO (los estudios) ─────────────────
     img/sala-museo.webp es una sala vacía y gris, la misma para todos: el logo, los dos cuadros y el color de la luz se ponen encima. */
  function clave(t) { return ' ' + E.slug(t).replace(/-/g, ' ') + ' '; }
  // el sello: qué tal es la casa según vuestras notas
  function sello(js, m) {
    if (m === null) return '';
    var n = js.filter(function (x) { return x.nota !== null; }).length,
      v = m >= 9 ? ['Legendario', '#ffc93c'] : m >= 8.5 ? ['Excelente', '#5fe08a'] : m >= 8 ? ['Muy bueno', '#8fdc6a'] : m >= 7 ? ['Bueno', '#6fc3ff'] : m >= 6 ? ['Irregular', '#ffa04a'] : m >= 5 ? ['Flojo', '#ff7d4f'] : ['Malo', '#ff5a5a'];
    return '<div class="wm-sello" style="--t:' + v[1] + '"><span class="wm-sello__n">' + U.formatScore(m) + '</span><span class="wm-sello__t"><small>Nota media</small><b>' + v[0] + '</b><small>' + (n === 1 ? 'Un juego puntuado' : n + ' juegos puntuados') + '</small></span></div>';
  }
  /* Carátulas verticales de los cuadros: las de wiki-caratulas.js y, para lo que se añada después, se preguntan a IGDB y se recuerdan */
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
  function caratula(g) { var k = E.slug(g.titulo), c = (window.WIKI_CARATULAS || {})[k] || recordadas[k]; return c ? 'https://images.igdb.com/igdb/image/upload/t_cover_big_2x/' + c + '.jpg' : ''; }
  function pregunta(g, img) {
    var k = E.slug(g.titulo); if (recordadas[k] === '') return; // ya se buscó y no está
    fetch('https://refugio111-igdb.javi9play3.workers.dev/search?limit=12&q=' + encodeURIComponent(comoBuscar(g.titulo))).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (l) {
      recordadas[k] = elige(g, l.map(function (h) { return [h.name, (h.released || '').slice(0, 4), (h.cover || '').split('/').pop().replace('.jpg', '')]; }));
      try { localStorage.setItem('ws_caratulas', JSON.stringify(recordadas)); } catch (e) { /* sin memoria */ }
      if (recordadas[k]) { img.style.objectPosition = ''; img.src = caratula(g); }
    }).catch(function () { /* se queda la imagen ancha */ });
  }
  function ancha(img) { // no hay carátula o no carga: la imagen de siempre y, si hace falta, se pregunta
    var g = (lista('est').reduce(function (a, o) { return a || o.js.filter(function (x) { return x.g.id === img.dataset.g; })[0]; }, null) || {}).g;
    if (!g || img.dataset.ya) { img.parentNode.remove(); return; }
    img.dataset.ya = 1; img.src = U.thumb(g.portadaUrl, 640); if (!caratula(g)) pregunta(g, img);
  }
  // el logo en la pared, con su halo y un reflejo que lo cruza de vez en cuando (recortado con la forma del propio logo)
  function letrero(o, logo) {
    if (!logo) return '<span class="wm-halo"></span><span class="wm-logo wm-logo--t" aria-hidden="true"><b>' + esc(o.n) + '</b></span>';
    var src = /^<img/.test(logo) ? logo.match(/src="([^"]+)"/)[1] : 'data:image/svg+xml,' + encodeURIComponent(logo.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')).replace(/'/g, '%27');
    return '<span class="wm-halo"></span><span class="wm-logo ws-logo" aria-hidden="true">' + logo + '<i style="-webkit-mask-image:url(\'' + src + '\');mask-image:url(\'' + src + '\')"></i></span>';
  }
  function cabeza(o, m) {
    var d = o.d || {}, logo = E.logo(o.n), con = o.js.filter(function (x) { return x.g.portadaUrl; });
    // los dos mejores, si puede ser de sagas distintas; si no hay dos con nota, cualquiera suyo
    var orden = con.slice().sort(function (a, b) { return (b.nota === null ? -1 : b.nota) - (a.nota === null ? -1 : a.nota); }), cu = orden.slice(0, 1);
    function saga(x) { return clave(x.g.titulo).split(' ')[1]; }
    var dos = orden.slice(1).filter(function (x) { return x.nota !== null && saga(x) !== saga(cu[0]); })[0] || orden[1]; if (dos) cu.push(dos);
    function cuelga(x, i) { return '<button type="button" class="wm-cu wm-cu--' + i + '" data-act="ficha" data-g="' + esc(x.g.id) + '" aria-label="' + esc(x.g.titulo) + ', abrir ficha"><img data-g="' + esc(x.g.id) + '" src="' + esc(caratula(x.g) || 'data:,') + '" alt="" onerror="GT.WikiSalas.ancha(this)"></button>'; }
    function hito(h) { // si el juego del que habla está en la Biblioteca, su portada
      var t = clave(h[1]), g = con.filter(function (x) { return t.indexOf(clave(x.g.titulo)) >= 0; }).sort(function (a, b) { return b.g.titulo.length - a.g.titulo.length; })[0];
      return '<li><b>[' + h[0] + ']</b><span>' + esc(h[1]) + '</span>' + (g ? '<button type="button" data-act="ficha" data-g="' + esc(g.g.id) + '" aria-label="' + esc(g.g.titulo) + ', abrir ficha"><img loading="lazy" src="' + esc(U.thumb(g.g.portadaUrl, 420)) + '" alt="" onerror="this.parentNode.remove()"></button>' : '') + '</li>';
    }
    return '<header class="wm-h"><div class="wm-sala"><span class="wm-luz"></span>' + cu.map(cuelga).join('') + letrero(o, logo) + '</div>' +
      '<div class="wm-sign"><p class="wm-sala__n">Sala de estudio</p><h1 tabindex="-1" style="--let:' + Math.max.apply(null, o.n.split(/[\s-]/).map(function (w) { return w.length; })) + '">' + esc(o.n) + '</h1>' + (d.f ? '<p>Desde ' + d.f + ', ' + esc(d.l) + '</p>' : '<p>' + cuantos(o.js.length) + ' en la Biblioteca</p>') +
        '<ul>' + (d.e ? '<li class="is-e">' + esc(d.e) + '</li>' : '') + (d.q ? '<li>' + (/ y |^Los |^Las |,/.test(d.q) ? 'Fundadores: ' : 'Fundador: ') + esc(d.q) + '</li>' : '') + '</ul>' + sello(o.js, m) + '</div>' +
      (!d.x ? '' : '<section class="wm-cro" aria-labelledby="wmCro"><h2 id="wmCro">Crónica de la sala</h2><ol>' + [[d.f, 'Se funda en ' + d.l]].concat(d.h || []).map(hito).join('') + '</ol><p>' + esc(d.x) + '</p></section>') + '</header>';
  }
  function marcador(js, hechos) {
    function n(v, t) { return '<li><b>[' + v + ']</b> ' + t + '</li>'; }
    return '<div class="wm-dat"><ul>' + n(js.length, js.length === 1 ? 'juego en la Biblioteca' : 'juegos en la Biblioteca') + n(hechos.length, 'jugados (' + Math.round(hechos.length / js.length * 100) + ' %)') + '</ul><ul class="wm-dat__p">' +
      PLAYERS.map(function (p) { return '<li>' + cara(p) + p + ' <b>' + js.filter(function (x) { return x.quien.indexOf(p) >= 0; }).length + '</b></li>'; }).join('') + '</ul></div>';
  }
  var MODOS = [['1', 'Por año'], ['5', 'Cada 5 años'], ['10', 'Décadas']], modo = '10';
  try { modo = localStorage.getItem('ws_modo') || modo; } catch (e) { /* sin almacenamiento */ }
  function cronologia(o) {
    var elige = o.js.length >= 5; // con cuatro juegos no hay nada que agrupar
    return '<section class="wm-cron"><div class="wm-cron__h"><h2>Todos sus juegos</h2>' + (elige ? '<div class="wm-seg" role="group" aria-label="Agrupar los juegos">' + MODOS.map(function (x) { return '<button type="button" data-act="agrupa" data-k="' + x[0] + '" data-o="' + o.id + '" aria-pressed="' + (x[0] === modo) + '">' + x[1] + '</button>'; }).join('') + '</div>' : '') + '</div><div id="wmCron">' + colgados(o, elige ? modo : '10') + '</div></section>';
  }
  function colgados(o, k) {
    var hoy = new Date().toISOString().slice(0, 10), n = Number(k), gs = [], best = o.js.filter(function (x) { return x.nota !== null; }).sort(function (a, b) { return b.nota - a.nota; })[0];
    o.js.forEach(function (x) {
      var f = x.g.fechaLanzamiento, sin = !f || (f > hoy && !U.inEarlyAccess(x.g)), d = Math.floor(x.y / n) * n, t = sin ? 'Por salir' : n === 1 ? String(x.y) : n === 5 ? d + '–' + (d + 4) : 'Años ' + d, u = gs[gs.length - 1];
      if (!u || u.t !== t) gs.push(u = { t: t, l: [] }); u.l.push(x);
    });
    function carta(x, tag, gordo) {
      var g = x.g, pl = [].concat(g.plataformas || g.plataforma || []), vistos = [], ic = pl.map(E.plataforma).filter(function (s) { return s && vistos.indexOf(s) < 0 && vistos.push(s); });
      return '<li class="wm-c' + (gordo ? ' is-top' : '') + (x.quien.length ? '' : ' is-no') + (U.apagado(g) ? ' is-off' : '') + '">' + (tag !== null ? '<h3' + (tag ? '' : ' aria-hidden="true"') + '>' + tag + '</h3>' : '') +
        '<button type="button" data-act="ficha" data-g="' + esc(g.id) + '" aria-label="' + esc(g.titulo) + ', abrir ficha"><span class="wm-c__m"><i>' + esc(g.titulo) + '</i>' + (g.portadaUrl ? '<img loading="lazy" src="' + esc(U.thumb(g.portadaUrl, gordo ? 1280 : 640)) + '" alt="" style="object-position:' + esc(g.portadaPos || 'center top') + '" onerror="this.remove()">' : '') +
        (x.quien.length ? '<span class="wm-c__q">' + PLAYERS.filter(function (p) { return x.quien.indexOf(p) >= 0; }).map(cara).join('') + '</span>' : '') + (x.nota !== null ? '<b>' + U.formatScore(x.nota) + '</b>' : '') + '</span>' +
        '<span class="wm-c__t"><b>' + esc(g.titulo) + '</b><small>' + (x.y || 'Sin fecha') + '</small><span class="wm-c__p" title="' + esc(pl.join(', ')) + '">' + ic.join('') + '</span></span></button></li>';
    }
    // por año casi todos van de uno en uno: una sola línea de tiempo seguida, con el año encima
    if (n === 1) return '<ul class="wm-g wm-g--anio">' + gs.map(function (g) { return g.l.map(function (x, i) { return carta(x, i ? '' : g.t, false); }).join(''); }).join('') + '</ul>';
    return gs.map(function (g) {
      var top = g.l.length > 4 && g.l.filter(function (x) { return x.nota >= 9; }).sort(function (a, b) { return b.nota - a.nota; })[0] || (g.l.length > 3 && g.l.indexOf(best) >= 0 ? best : null);
      return '<section class="wm-t"><h3>' + g.t + '<small>' + cuantos(g.l.length) + '</small></h3><ul class="wm-g">' + g.l.map(function (x) { return carta(x, null, x === top); }).join('') + '</ul></section>';
    }).join('');
  }
  function agrupa(b) {
    modo = b.dataset.k; try { localStorage.setItem('ws_modo', modo); } catch (e) { /* sin almacenamiento */ }
    b.parentNode.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
    document.getElementById('wmCron').innerHTML = colgados(salas().est[b.dataset.o], modo);
  }
  function sala(tipo, id) {
    var o = salas()[tipo][E.slug(id)]; if (!o) return null;
    var est = tipo === 'est', d = o.d || {}, js = o.js, hechos = js.filter(function (x) { return x.quien.length; }), m = media(js), l = lista(tipo).filter(function (x) { return x.js.length; });
    var top = js.filter(function (x) { return x.nota !== null; }).sort(function (a, b) { return b.nota - a.nota; })[0], at = l.indexOf(o), sig = l[(at + 1) % l.length], ant = l[(at - 1 + l.length) % l.length];
    // colgados por épocas: por salir aparte
    var hoy = new Date().toISOString().slice(0, 10), grupos = [];
    js.forEach(function (x) {
      var f = x.g.fechaLanzamiento, k = !f || (f > hoy && !U.inEarlyAccess(x.g)) ? 'Por salir' : Math.floor(x.y / 10) * 10, u = grupos[grupos.length - 1];
      if (!u || u.k !== k) grupos.push(u = { k: k, l: [] }); u.l.push(x);
    });
    var museo = est && js.length;
    var gente = est ? Object.keys(o.per).map(function (k) { return [M.per[k], o.per[k]]; }).sort(function (a, b) { return C.puesto(a[0].n) - C.puesto(b[0].n); })
      : Object.keys(o.est).map(function (k) { return [M.est[k], o.est[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
    var pz = pieza(o, tipo), logo = est && E.logo(o.n);
    var titulo = '<h1 tabindex="-1"' + (logo ? ' class="is-con"' : '') + '>' + esc(o.n) + '</h1>';
    return { titulo: o.n, html: '<div class="ws ws--' + tipo + (museo ? ' ws--museo' : '') + ' ws-m-' + muro(o) + '" style="' + vars(o) + '">' +
      '<nav class="ws-nav"><a class="wk-back" href="#/' + (est ? 'estudios' : 'creadores') + '">' + (est ? 'Todos los estudios' : 'Todos los creadores') + '</a><a href="#/">Vestíbulo</a>' + (pz ? '<a href="#/pieza/' + pz + '">Su pieza en el Archivo</a>' : '') + '</nav>' +
      (museo ? cabeza(o, m) + marcador(js, hechos) + cronologia(o) :
      '<header class="ws-h"><div class="ws-sign">' + (logo ? '<span class="ws-logo">' + logo + '</span>' : est ? '' : med(o)) + titulo +
        '<p>' + esc(est ? (d.f ? 'Desde ' + d.f + ', ' + d.l : 'Estudio') : d.o ? d.o + ', ' + d.k : 'Creador') + '</p>' + (!est && foto(o) ? '<small class="ws-cred">' + credito(foto(o)) + '</small>' : '') + '</div>' +
        '<div class="ws-cart">' + (d.x ? '<p>' + esc(d.x) + '</p>' : '<p>Esta sala la llenan vuestros juegos: ' + cuantos(js.length) + ' de ' + esc(o.n) + ' en la Biblioteca.</p>') +
          (d.h ? '<ol>' + d.h.map(function (h) { return '<li><b>' + h[0] + '</b>' + esc(h[1]) + '</li>'; }).join('') + '</ol>' : '') + '</div></header>' +
      (js.length ? '<ul class="ws-dat">' + dato(js.length, js.length === 1 ? 'en la Biblioteca' : 'en la Biblioteca') + dato(hechos.length, 'jugados por alguno') + (m !== null ? dato(U.formatScore(m), 'de nota media') : '') +
        PLAYERS.map(function (p) { var n = js.filter(function (x) { return x.quien.indexOf(p) >= 0; }).length; return '<li class="is-p">' + cara(p) + '<span>' + p + ' ha jugado ' + n + '</span></li>'; }).join('') + '</ul>' : '') +
      '<section class="ws-pared"><h2>' + (js.length ? est ? 'Todos sus juegos' : 'Lo que hizo' : 'La pared está vacía') + '</h2>' +
      (js.length ? grupos.map(function (g) { return '<div class="ws-dec"><h3>' + (g.k === 'Por salir' ? g.k : 'Años ' + g.k) + '</h3><ul class="ws-cus">' + g.l.map(function (x, i) { return cuadro(x, i, x === top && js.length > 3); }).join('') + '</ul></div>'; }).join('')
        : '<p class="ws-nada">Todavía no tenéis ningún juego suyo en la Biblioteca. Cuando añadáis uno, aparecerá aquí.</p>') + '</section>') +
      (gente.length ? '<section class="ws-pared"><h2>' + (est ? 'Quién ha pasado por aquí' : 'Dónde los hizo') + '</h2><div class="ws-placas">' + gente.map(function (x) { return placa(x[0], est ? 'per' : 'est', cuantos(x[1]) + (est ? ' de esta sala' : ' suyos')); }).join('') + '</div></section>' : '') +
      (l.length > 1 && at >= 0 ? '<nav class="ws-pasillo" aria-label="Salas vecinas"><a style="' + vars(ant) + '" href="' + ruta(ant, tipo) + '"><small>Sala anterior</small><b>' + esc(ant.n) + '</b></a><a style="' + vars(sig) + '" href="' + ruta(sig, tipo) + '"><small>Sala siguiente</small><b>' + esc(sig.n) + '</b></a></nav>' : '') + '</div>' };
  }

  /* ── EN EL RESTO DEL MUSEO ──────────────────────────────── */
  function puertas() { // en el vestíbulo
    var e = lista('est').filter(function (o) { return o.js.length; }), p = lista('per').filter(function (o) { return o.js.length; });
    return '<div class="ws-alas"><a class="ws-ala" href="#/estudios"><span><b>Los estudios</b><small>' + e.length + ' salas, una por estudio</small></span><i aria-hidden="true">' +
      e.filter(function (o) { return E.logo(o.n); }).slice(0, 7).map(function (o) { return '<span class="ws-logo">' + E.logo(o.n) + '</span>'; }).join('') + '</i></a>' +
      '<a class="ws-ala" href="#/creadores"><span><b>Los creadores</b><small>' + p.length + ' salas, de Kojima a Miyamoto</small></span><i aria-hidden="true">' + p.slice(0, 7).map(function (o) { return med(o).replace('<span', '<span style="' + vars(o) + '"'); }).join('') + '</i></a></div>';
  }
  function de(nombre, tipo) { var o = salas()[tipo === 'estudio' ? 'est' : 'per'][E.slug(nombre)]; return o ? ruta(o, tipo === 'estudio' ? 'est' : 'per') : ''; } // sala de una pieza del museo, si la tiene
  function busca(q) { // para el buscador del museo
    q = norm(q.trim()); if (q.length < 2) return '';
    var r = []; ['est', 'per'].forEach(function (t) { lista(t).forEach(function (o) { if (norm(o.n).indexOf(q) >= 0) r.push(placa(o, t, t === 'est' ? 'Estudio, ' + cuantos(o.js.length) : 'Creador, ' + cuantos(o.js.length))); }); });
    return r.length ? '<div class="ws-placas ws-placas--fo">' + r.slice(0, 12).join('') + '</div>' : '';
  }
  return { ancha: ancha, credito: credito, agrupa: agrupa, sala: sala, indice: indice, indiceLista: indiceLista, puertas: puertas, de: de, busca: busca, cambia: function () { M = null; } };
})();
