/* ============================================================
   REFUGIO 111 — La ficha de un juego (la misma en toda la web)
   GT.Ficha.html(juego) da el contenido; lista(caja, juego) lo engancha y pone los logos y los creadores.
   La usan main.js (GameDetailModal) y biblioteca.js (openDetail). Estilo: css/ficha.css.
   ============================================================ */
window.GT = window.GT || {};

window.GT.Ficha = (function () {
  var V = '20270102a', PLAYERS = ['David', 'Javi', 'Mery'];
  var E = window.GT.Estudios;
  function U() { return window.GT.Utils; }
  function esc(t) { return U().escapeHtml(t == null ? '' : String(t)); }
  function hoy() { return new Date().toISOString().slice(0, 10); }
  function fecha(d) {
    if (!d) return '';
    var p = d.split('-'); if (p.length < 2) return d;
    var dia = parseInt(p[2], 10), mes = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'][parseInt(p[1], 10) - 1] || '';
    return (dia ? dia + ' ' : '') + mes + ' ' + p[0];
  }
  function filtro(cat, v) { return 'biblioteca.html?f=' + encodeURIComponent(cat + ':' + v); }

  var ICO = {
    cal: '<path d="M4 6h16v14H4zM4 10h16M8 3v4M16 3v4"/>', reloj: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>', tag: '<path d="M3 11V4h7l11 11-7 6z"/><circle cx="7.500" cy="8" r="1"/>',
    saga: '<path d="M5 4h9v16H5zM17 6l3 1-3 12"/>', caja: '<path d="M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9"/>', rayo: '<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>',
    mapa: '<circle cx="12" cy="12" r="3"/><circle cx="4.500" cy="5" r="2"/><circle cx="19.500" cy="6" r="2"/><circle cx="5.500" cy="19" r="2"/><circle cx="19" cy="18.500" r="2"/><path d="M6 6.400l3.800 3.500M17.800 7.100l-3.500 2.900M7 17.600l3-3.400M17.400 17.200l-3.100-3"/>',
    copa: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4c0 3 1 4 3 4M17 6h3c0 3-1 4-3 4M12 14v4M8 20h8"/>',
    corte: '<path d="M2 8.5a15 15 0 0 1 20 0M5.500 12.200a10 10 0 0 1 13 0M8.800 15.700a5 5 0 0 1 6.400 0M12 19.200v.01M3 3l18 18"/>'
  };
  function ico(k) { return '<svg class="fx-i" viewBox="0 0 24 24" aria-hidden="true">' + ICO[k] + '</svg>'; }
  function chip(k, txt, href, cls) { return '<li>' + (href ? '<a href="' + esc(href) + '"' : '<span') + ' class="fx-chip' + (cls ? ' ' + cls : '') + '">' + ico(k) + esc(txt) + (href ? '</a>' : '</span>') + '</li>'; }

  function estreno(g) { // cartel sobre la portada con la fecha de salida; lleva a todos los de ese año
    var f = g.fechaLanzamiento; if (!f) return '';
    var y = f.slice(0, 4), dia = fecha(f).replace(/ ?\d{4}$/, '');
    return '<a class="fx-estreno" href="' + esc(filtro('ano', y)) + '" title="Ver los juegos de ' + y + '" aria-label="' + (f > hoy() ? 'Sale' : 'Salió') + ' el ' + fecha(f) + ', ver los juegos de ' + y + '">' + ico('cal') + (dia || g.fechaEarlyAccess ? '<span>' + (g.fechaEarlyAccess ? '1.0 ' : '') + dia + '</span>' : '') + '<b>' + y + '</b></a>';
  }
  function hoja(k, txt, h) { return '<li><button type="button" class="fx-chip" data-hoja="' + h + '" aria-expanded="false">' + ico(k) + txt + '</button></li>'; } // abre un panel sobre la portada

  /* ── LA PANTALLA: nota del Refugio, o lo que falta para que salga ── */
  function palabra(n) { return n >= 9.5 ? 'Leyenda del yermo' : n >= 9 ? 'Obra maestra' : n >= 8 ? 'Muy bueno' : n >= 7 ? 'Bueno' : n >= 6 ? 'Se deja jugar' : n >= 5 ? 'Justito' : 'Radiactivo'; }
  // el original sin partidas propias pero jugado en un remaster: vale esa nota
  function jugada(g) { var R = window.GT.Registro, hay = function (x) { return R.filter({ juegoId: x.id }).length; }; return hay(g) || !window.GT.Versiones.otras(g).length ? g : window.GT.Versiones.mismos(g).filter(hay)[0] || g; }
  function pantalla(o) {
    var g = jugada(o), otra = g !== o;
    var R = window.GT.Registro, media = R.getNotaMedia(g.id), hay = false, out;
    var quien = PLAYERS.map(function (p) {
      var rs = R.filter({ juegoId: g.id }).filter(function (r) { return r.jugador === p; }), f = R.firstNota(p, g.id);
      if (rs.length) hay = true;
      return '<li' + (rs.length ? '' : ' class="is-falta"') + '><img src="cara_' + p.toLowerCase() + '.png" alt=""><span>' + p + '</span><b>' + (f ? U().formatScore(f.nota) : '—') + '</b></li>';
    }).join('');
    if (media !== null) out = '<small>Nota Refugio</small><strong>' + U().formatScore(media) + '</strong><em>' + (otra ? 'En la edición de ' + (g.fechaLanzamiento || '').slice(0, 4) : palabra(media)) + '</em>';
    else if (U().sinSalir(g) && !U().inEarlyAccess(g) && g.fechaLanzamiento.length < 10) out = '<small>Sale en</small><strong' + (g.fechaLanzamiento.length > 4 ? ' class="is-txt"' : '') + '>' + fecha(g.fechaLanzamiento) + '</strong><em>Sin día todavía</em>';
    else if (U().sinSalir(g) && !U().inEarlyAccess(g)) {
      var d = Math.ceil((new Date(g.fechaLanzamiento) - new Date(hoy())) / 864e5);
      out = '<small>Sale en</small><strong>' + d + '</strong><em>' + (d === 1 ? 'día' : 'días') + '</em>';
    } else if (!g.fechaLanzamiento && !hay) out = '<small>Lanzamiento</small><strong class="is-txt">Sin fecha</strong><em>Esperando señal</em>';
    else out = '<small>Nota Refugio</small><strong class="is-txt">Sin nota</strong><em>' + (hay ? 'Jugado, sin puntuar' : window.GT.Versiones.prestadas(g).length ? 'Jugado en otra versión' : 'Nadie lo ha jugado') + '</em>';
    return '<div class="fx-crt"><div class="fx-crt__s"><div class="fx-crt__n">' + out + '</div>' + '<ul>' + quien + '</ul>' + '</div></div>';
  }

  /* ── VAULTY: si fue de los tres mejores de un año ya cerrado ── */
  function medalla(id) {
    var R = window.GT.Registro, actual = new Date().getFullYear(), years = R.anosVaulty().filter(function (y) { return y < actual; });
    for (var k = 0; k < years.length; k++) { var y = years[k], top = R.getRanking(y).slice(0, 3); for (var i = 0; i < top.length; i++) if (top[i].juegoId === id) return { pos: i + 1, year: y, tier: ['gold', 'silver', 'bronze'][i] }; }
    return null;
  }

  /* ── VERSIONES (js/versiones.js): las demás ediciones del juego y, si es una colección, a cuáles jugó cada uno ── */
  function versiones(g) { // { chip, hoja } o null
    var V = window.GT.Versiones, v = V.de(g), R = window.GT.Registro;
    if (v && v.t === 'coleccion') {
      var rs = R.filter({ juegoId: g.id }), quien = PLAYERS.filter(function (p) { return rs.some(function (r) { return r.jugador === p; }); }), falta = V.sinMarcar({ g: g, v: 'coleccion' }).length;
      return { chip: falta ? '¿A cuáles jugasteis?' : 'Trae ' + v.de.length + ' juegos', falta: falta, hoja: '<h3>Los juegos de la colección</h3><p class="fx-ver__p">' + (quien.length ? 'Marca a cuáles ha jugado cada uno. Solo esos cuentan en el Archivo y en el pasaporte.' : 'Cuando alguien la apunte en el Registro, aquí se marca a cuáles jugó.') + '</p><ul class="fx-ver">' +
        v.de.map(function (w) { return '<li><span><b>' + esc(w.t) + '</b>' + (w.y ? '<small>' + w.y + '</small>' : '') + '</span>' + quien.map(function (p) {
          var on = rs.some(function (r) { return r.jugador === p && V.cuenta({ v: 'coleccion', w: w }, r); });
          return '<button type="button" class="fx-ver__c" data-col="' + esc(w.t) + '" data-p="' + p + '" aria-pressed="' + on + '" title="' + p + (on ? ' lo ha jugado' : ' no lo ha jugado') + '"><img src="cara_' + p.toLowerCase() + '.png" alt="' + p + '"></button>';
        }).join('') + '</li>'; }).join('') + '</ul>' };
    }
    var l = V.familia(g); if (!l.length) return null;
    return { chip: V.otras(g).length ? (l.length === 2 ? '+1 versión' : '+' + (l.length - 1) + ' versiones') : l.length + ' versiones', hoja: '<h3>Versiones de este juego</h3><ul class="fx-ver">' + l.map(function (e) {
      if (!e.g) return '<li class="is-no"><span><b>' + esc(e.w.t) + '</b><small>' + (e.w.y ? e.w.y + ', o' : 'O') + 'riginal. No está en la Biblioteca</small></span></li>';
      var n = R.getNotaMedia(e.g.id), t = '<span><b>' + esc(e.g.titulo) + '</b><small>' + (e.y ? e.y + ', ' : '') + V.NOMBRE[e.v].toLowerCase() + (e.g.id === g.id ? '. Es esta' : '') + '</small></span>' + (n !== null ? '<em>' + U().formatScore(n) + '</em>' : '');
      return '<li' + (e.g.id === g.id ? ' class="is-esta">' + t : '><button type="button" data-ver="' + esc(e.g.id) + '">' + t + '</button>') + '</li>';
    }).join('') + '</ul>' };
  }
  function abre(caja, id) { if (caja.closest('#detailModal') && window.GT_Bib) window.GT_Bib.openDetail(id); else window.GT.GameDetailModal.open(id); }

  function html(g) {
    var R = window.GT.Registro, ut = U(), ea = ut.inEarlyAccess(g), dur = parseFloat(g.duracion) > 0, t = hoy(), ci = ut.cierre(g), off = ut.apagado(g), salir = !off && !dur && !ea && (!g.fechaLanzamiento || ut.sinSalir(g, t));
    var vs = versiones(g), m = medalla(g.id), h = '', ests = E.de(g), plas = g.plataformas || [], entries = R.filter({ juegoId: g.id });
    // en el original salen también los que lo jugaron en un remaster o en el remake, diciendo en cuál
    var ajenas = {}; window.GT.Versiones.prestadas(g).forEach(function (x) { ajenas[x.r.id] = x.e; entries = entries.concat(x.r); });
    entries = R.juntas(entries); // la que pasó de un año a otro, en una sola línea
    h += '<div class="fx-g"><div class="fx-cover">' +
      (g.portadaUrl ? '<img src="' + esc(ut.thumb(g.portadaUrl, 1280)) + '" alt="" style="object-position:' + esc(g.portadaPos || 'center top') + '" onerror="this.remove()">' : '') +
      '<span class="fx-cover__t">' + esc(g.titulo.charAt(0)) + '</span>' + (off ? '<div class="fx-corte"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICO.corte + '</svg><b>SIN SEÑAL</b><small>Juego cerrado' + (ci.fecha ? ' el ' + fecha(ci.fecha) : '') + '</small></div>' : ea ? '<span class="fx-banda fx-banda--ea">Early Access</span>' : salir ? '<span class="fx-banda">Próximamente</span>' : '') +
      (m ? (m.pos === 1 ? '<button type="button" data-camara class="fx-med is-oro">' + ico('copa') + 'VAULTY ' + m.year + '<b>Ver trofeo</b></button>' : '<span class="fx-med">' + ['🥇', '🥈', '🥉'][m.pos - 1] + ' ' + m.pos + 'º en VAULTY ' + m.year + '</span>') : '') +
      estreno(g) +
      (g.descripcion ? '<div class="fx-hoja" data-h="sin" hidden><h3>Sinopsis</h3><p class="detail-desc">' + esc(g.descripcion) + '</p></div>' : '') + (g.fechaEarlyAccess ? '<div class="fx-hoja" data-h="ea" hidden>' + ut.eaTimeline(g, fecha) + '</div>' : '') + (vs ? '<div class="fx-hoja" data-h="ver" hidden>' + vs.hoja + '</div>' : '') + '</div>';
    var lado = '<div class="fx-ests">' +
        ests.slice(0, 2).map(function (e) { return '<a class="fx-est" href="wiki.html#/estudio/' + E.slug(e) + '" title="Todos sus juegos, en su sala del Archivo"><span class="fx-est__n"><small>Estudio</small><b' + (/[^\s-]{14}/.test(e) ? ' class="is-largo"' : '') + '>' + esc(e) + '</b></span><span class="fx-logo" data-est="' + esc(e) + '"></span></a>'; }).join('') + '</div>' +
        (plas.length ? '<div class="fx-plas' + (plas.length > 6 ? ' is-mini' : plas.length > 4 ? ' is-seis' : '') + '" style="--n:' + plas.length + '">' + plas.map(function (p) { return '<a class="fx-pla" href="' + esc(filtro('pla', p)) + '" title="Ver los de ' + esc(p) + '"><span class="fx-logo" data-pla="' + esc(p) + '"></span><b>' + esc(p.replace('Nintendo Switch', 'Switch').replace('Xbox Series X', 'Series X').replace(/^Xbox (?=One|360)/, '')) + '</b></a>'; }).join('') + '</div>' : '') +
        pantalla(g);

    var ch = '';
    if (ci) { // cuánto estuvo encendido, o cuándo se apaga
      var vivio = ci.fecha && /^\d{4}-\d\d-\d\d$/.test(g.fechaLanzamiento || '') ? ut.spanText(g.fechaLanzamiento, ci.fecha) : '';
      ch += chip('corte', (ci.tipo === 'online' ? 'Online ' : '') + (ci.ya ? (ci.tipo === 'online' ? 'cerrado' : 'Cerrado') : (ci.tipo === 'online' ? 'cierra' : 'Cierra')) + (ci.fecha ? ' el ' + fecha(ci.fecha) : '') + (ci.ya && vivio ? ', duró ' + vivio : ''), '', 'is-cierre');
    }
    if (dur) ch += chip('reloj', ut.formatDuracion(g.duracion, false));
    var ori = window.GT.Versiones.original(g); // un remaster o un remake: enlace directo al original
    if (ori) ch += '<li><button type="button" class="fx-chip" data-ver="' + esc(ori.id) + '" title="Abrir ' + esc(ori.titulo) + '">' + ico('caja') + 'Ver el original' + (ori.fechaLanzamiento ? ', ' + ori.fechaLanzamiento.slice(0, 4) : '') + '</button></li>';
    else if (vs) ch += hoja('caja', vs.chip, 'ver').replace('"fx-chip"', '"fx-chip' + (vs.falta ? ' is-falta' : '') + '"'); // antes que los géneros, que si son muchos llenan las dos filas
    (g.generos || []).forEach(function (x) { ch += chip('tag', x, filtro('gen', x)); });
    if (g.saga) ch += chip('saga', 'Saga ' + g.saga, filtro('sag', g.saga.trim()));
    var tipo = { remake: 'Remake', remaster: 'Remaster', relanzamiento: 'Relanzamiento' }[g.tipoLanzamiento];
    if (tipo) ch += chip('caja', tipo + (g.cuentaVaulty ? ', cuenta para VAULTY' : ', no cuenta en rankings'));
    if (g.fechaEarlyAccess) ch += hoja('rayo', ea ? 'Early Access' : 'Pasó por Early Access', 'ea'); else if (ea) ch += chip('rayo', 'Early Access', '', 'is-ea');
    if (g.descripcion) ch += hoja('saga', 'Sinopsis', 'sin');
    var hype = parseInt(g.hype, 10) || 0;
    if (hype && salir) ch += '<li><span class="fx-chip">Hype ' + [1, 2, 3, 4, 5].map(function (i) { return '<span class="hype-fire' + (i > hype ? ' dim' : '') + '">🔥</span>'; }).join('') + '</span></li>';
    h += '<ul class="fx-chips">' + ch + '</ul>' + lado + '<div class="fx-gente"></div>';
    h += '<section class="fx-hist"><div class="fx-hist__s"><h3>Vuestra historia en el Refugio' + (entries.length > 1 ? '<small>' + entries.length + ' partidas</small>' : '') + '</h3><div class="fx-hist__l" tabindex="0" role="group" aria-label="Partidas">' + entries.map(function (r) {
      var con = r.nota !== null && r.nota !== '' && r.nota !== undefined, cara = PLAYERS.indexOf(r.jugador) >= 0;
      return '<div class="detail-entry" data-rid="' + esc(r.id) + '"' + (ajenas[r.id] ? ' data-ver="' + esc(ajenas[r.id].g.id) + '"' : '') + '>' + (cara ? '<img src="cara_' + r.jugador.toLowerCase() + '.png" alt="">' : '<i></i>') +
        '<span class="fx-quien"><b>' + esc(r.jugador) + '</b><small>' + (r.desde ? 'desde ' + fecha(r.desde.año + '-' + r.desde.mes) : fecha(r.año + '-' + r.mes)) + (r.horas ? ', ' + U().formatScore(r.horas).replace(/,00$/, '').replace(/(,\d)0$/, '$1') + '&nbsp;h' : '') + '</small></span>' +
        '<span class="fx-estado' + (r.estado === 'Platinado' ? ' is-pla' : r.estado === 'Abandonado' ? ' is-no' : '') + '">' + esc(r.estado) + '</span>' + (r.tramos ? '<span class="fx-estado is-tramos">' + r.tramos.map(function (x) { return x.año + ': ' + (parseFloat(x.horas) ? String(x.horas).replace('.', ',') + ' h' : '—'); }).join(', ') + '</span>' : '') +
        (ajenas[r.id] ? '<button type="button" class="fx-estado is-ed" title="Abrir ' + esc(ajenas[r.id].g.titulo) + '">' + window.GT.Versiones.rotulo(ajenas[r.id]) + '</button>' : '') +
        (ut.playedInEarlyAccess(r, ajenas[r.id] ? ajenas[r.id].g : g) ? '<span class="fx-estado is-ea">Early Access</span>' : '') +
        '<span class="fx-puntos"></span><span class="fx-nota">' + (con ? ut.formatScore(r.nota) : '<small>Sin nota</small>') + '</span>' + window.GT.EntryEditor.button() + '</div>';
    }).join('') + [1, 2, 3].slice(entries.length).map(function () { return '<div class="detail-entry is-falta"><span>Sin señal</span></div>'; }).join('') + '</div></div></section>';
    return h + '</div>';
  }

  /* ── PARA QUE NO QUEDEN HUECOS: datos vuestros ── */
  function notas() { var R = window.GT.Registro; return window.GT.Biblioteca.getAll().map(function (x) { return { g: x, n: R.getNotaMedia(x.id) }; }).filter(function (x) { return x.n !== null; }); }
  function puesto(l, n) { return l.filter(function (x) { return x.n > n; }).length + 1; }
  function datos(g) {
    var R = window.GT.Registro, l = notas(), n = R.getNotaMedia(g.id), rs = R.filter({ juegoId: g.id }), f = String(g.fechaLanzamiento || ''), a = f.slice(0, 4), out = [];
    if (n !== null) {
      out.push(['copa', 'Nº ' + puesto(l, n) + ' del Refugio']);
      var y = a && !medalla(g.id) ? R.getRanking(Number(a)).map(function (x) { return x.juegoId; }) : [], i = y.indexOf(g.id); // el mismo orden que en VAULTY
      if (i >= 0 && y.length > 2) out.push(['copa', 'Nº ' + (i + 1) + ' de ' + a]);
    }
    var h = rs.reduce(function (s, r) { return s + (parseFloat(r.horas) || 0); }, 0);
    if (rs.length > 1 && h) out.push(['reloj', Math.round(h) + ' h entre todos']);
    if (/^\d{4}-\d\d-\d\d$/.test(f) && f < hoy()) { var d = Math.floor((new Date(hoy()) - new Date(f)) / 31557600000); if (d) out.push(['cal', 'Salió hace ' + d + (d === 1 ? ' año' : ' años')]); }
    return out;
  }

  /* ── LOGOS Y CREADORES: se descargan una vez, en cuanto la página está tranquila ── */
  var carga = null;
  function extras() {
    return carga || (carga = Promise.all([['js/logos.js', 'GT_LOGOS'], ['js/creditos.js', 'GT_ROLES'], ['js/creditos-data.js', 'GT_CREDITOS']].map(function (u) {
      if (window[u[1]] || (u[1] === 'GT_ROLES' && window.GT.Creditos)) return null;
      return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = u[0] + '?v=' + V; s.onload = ok; s.onerror = no; document.head.appendChild(s); });
    })).catch(function (e) { carga = null; throw e; }));
  }
  window.addEventListener('load', function () { setTimeout(function () { new Image().src = 'img/ficha-marco-azul.webp?v=1'; extras().catch(function () { /* se reintenta al abrir una ficha */ }); }, 1500); });

  function iniciales(n) { var p = n.split(' '); return p[0][0] + (p.length > 1 ? p[p.length - 1][0] : ''); }
  // cada persona una vez, con todo lo que hizo
  function gente(g) {
    var C = window.GT.Creditos, c = C.de(g), quien = {};
    Object.keys(C.ROLES).forEach(function (r) { (c[r] || []).forEach(function (p) { (quien[p] = quien[p] || []).push(C.ROLES[r]); }); });
    return Object.keys(quien).sort(function (a, b) { return C.puesto(a) - C.puesto(b); }).map(function (p) { return { n: p, r: quien[p].map(function (x, i) { return i ? x.toLowerCase() : x; }).join(', ') }; });
  }

  /* el juego del año lleva una pieza encajada en lo alto del marco, gemela de la de los botones, con una tecla dorada que abre la cámara
     de su trofeo (js/camara-vaulty.js). En tableta y móvil la tecla va al pie de la portada */
  function camara() {
    return cam || (cam = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = 'js/camara-vaulty.js?v=' + V; s.onload = ok; s.onerror = no; document.head.appendChild(s); }).catch(function (e) { cam = null; throw e; }));
  }
  var cam = null;
  function trofeo(b, g, year) { // la cámara de VAULTY con el trofeo de ese año
    b.classList.add('is-on');
    camara().then(function () { return window.GT.CamaraVaulty.abre({ g: g, year: year, nota: window.GT.Registro.getNotaMedia(g.id) }); }).catch(function () { location.href = 'halloffame.html?ano=' + year; }).then(function () { setTimeout(function () { b.classList.remove('is-on'); }, 600); });
  }
  function vitrina(caja, m, g) {
    caja.querySelectorAll('.fx-vit, .fx-oro').forEach(function (x) { x.remove(); });
    caja.classList.toggle('is-vaulty', !!m && m.pos === 1); if (!m || m.pos !== 1) return;
    caja.insertAdjacentHTML('beforeend', '<div class="fx-vit"><button type="button" data-camara aria-label="Ganador de VAULTY ' + m.year + ', ver el trofeo">' + ico('copa') + '<b>VAULTY ' + m.year + '</b><span>Juego del año</span><em>Ver trofeo</em></button></div><i class="fx-oro"></i><i class="fx-oro"></i><i class="fx-oro"></i><i class="fx-oro"></i>');
    caja.querySelectorAll('[data-camara]').forEach(function (b) {
      b.onpointerenter = b.onfocus = function () { camara().catch(function () {}); }; // que al pulsar ya esté lista
      b.onclick = function () { trofeo(b, g, m.year); };
    });
  }
  function lista(caja, g) { // caja: el .modal entero
    var m = medalla(g.id), capa = caja.parentNode;
    capa.classList.remove('goty-gold', 'goty-silver', 'goty-bronze'); if (m) capa.classList.add('goty-' + m.tier);
    caja.classList.add('fx'); vitrina(caja, m, g);
    var ul = caja.querySelector('.fx-chips');
    requestAnimationFrame(function () { // los que quepan en dos filas
      datos(g).forEach(function (d) {
        if (ul.children.length > 9) return;
        ul.insertAdjacentHTML('beforeend', chip(d[0], d[1])); var u = ul.lastElementChild;
        if (u.offsetTop - ul.firstElementChild.offsetTop > u.offsetHeight * 1.9) u.remove();
      });
    });
    caja.querySelector('.modal__body').onclick = function (e) {
      var ver = !e.target.closest('[data-entry-edit]') && e.target.closest('[data-ver]'), col = e.target.closest('[data-col]');
      if (ver) return abre(caja, ver.dataset.ver);
      if (col) { // un juego de la colección, jugado o no por esa persona: se guarda en su primera partida
        var R = window.GT.Registro, on = col.getAttribute('aria-pressed') !== 'true', N = window.GT.Versiones.norm;
        R.filter({ juegoId: g.id, jugador: col.dataset.p }).forEach(function (r, i) {
          var l = (r.jugados || []).filter(function (t) { return N(t) !== N(col.dataset.col); }); if (on && !i) l.push(col.dataset.col);
          if (l.join('|') !== (r.jugados || []).join('|')) R.update(r.id, { jugados: l }, r.version || 0);
        });
        col.setAttribute('aria-pressed', String(on)); col.title = col.dataset.p + (on ? ' lo ha jugado' : ' no lo ha jugado');
        var c = caja.querySelector('[data-hoja="ver"]'), vs = versiones(g); c.lastChild.nodeValue = vs.chip; c.classList.toggle('is-falta', !!vs.falta); return;
      }
      var b = e.target.closest('[data-hoja]'); if (!b) return;
      var on = b.getAttribute('aria-expanded') !== 'true';
      caja.querySelectorAll('[data-hoja]').forEach(function (x) { x.setAttribute('aria-expanded', String(on && x === b)); });
      caja.querySelectorAll('.fx-hoja').forEach(function (x) { x.hidden = !(on && x.dataset.h === b.dataset.hoja); });
      if (on) this.scrollTo({ top: 0, behavior: 'smooth' }); // en el móvil la portada puede haber quedado arriba
    };
    extras().then(function () {
      caja.querySelectorAll('[data-est]').forEach(function (x) { var l = E.logo(x.dataset.est); x.innerHTML = l || '<i>' + esc(iniciales(x.dataset.est)) + '</i>'; x.classList.toggle('is-ini', !l); });
      caja.querySelectorAll('[data-pla]').forEach(function (x) { x.innerHTML = E.plataforma(x.dataset.pla); });
      // debajo de la nota: quien lo dirigió (o la persona más importante que conste) y su página en el Archivo, con todas sus conexiones
      var l = gente(g), p = l.filter(function (x) { return /direcci/i.test(x.r); })[0] || l[0], f = p && (window.GT_CARAS || {})[p.n];
      caja.querySelector('.fx-gente').innerHTML = (p ? '<a class="fx-per" href="wiki.html#/creador/' + E.slug(p.n) + '" title="Su sala en el Archivo"><i>' + esc(iniciales(p.n)) + (f ? '<img src="creadores/' + f + '.webp" alt="" onerror="this.remove()">' : '') + '</i><span><b>' + esc(p.n) + '</b><small>' + p.r + '</small></span></a>' : '') +
        '<a class="fx-per fx-arch" href="wiki.html#/juego/' + encodeURIComponent(g.id) + '" title="' + esc(g.titulo) + ' en el Archivo"><i>' + ico('mapa') + '</i><span><b>Ver en el Archivo</b><small>Sus conexiones</small></span></a>';
    }).catch(function () { /* la ficha vale igual sin logos ni creadores */ });
    // Pendientes: del jugador que esté puesto, si aún no lo ha jugado
    var b = caja.querySelector('[data-pend]'), me = window.GT.getActivePlayer(), B = window.GT.Biblioteca;
    var ya = me && window.GT.Versiones.mismos(g).some(function (x) { return window.GT.Registro.filter({ juegoId: x.id, jugador: me }).length; });
    b.hidden = PLAYERS.indexOf(me) < 0 || ya || (U().apagado(g) && (g.pendientePor || []).indexOf(me) < 0); // un juego cerrado ya no se puede apuntar
    function pinta() { var on = (B.getById(g.id).pendientePor || []).indexOf(me) >= 0; b.textContent = on ? '✓ En Pendientes' : '+ Pendientes'; b.setAttribute('aria-pressed', String(on)); }
    b.onclick = function () {
      var por = B.getById(g.id).pendientePor || [], on = por.indexOf(me) >= 0;
      por = por.filter(function (p) { return p !== me; }); if (!on) por.push(me);
      B.update(g.id, { pendientePor: por, pendiente: por.length > 0 });
      window.GT.Toast.show(on ? 'Fuera de tus Pendientes' : '"' + g.titulo + '" está en tus Pendientes');
      b.textContent = on ? '+ Pendientes' : '✓ En Pendientes'; b.setAttribute('aria-pressed', String(!on));
    };
    if (!b.hidden) pinta();
  }
  return { medalla: medalla, trofeo: trofeo, html: html, lista: lista, fecha: fecha, extras: extras, iniciales: iniciales };
})();
