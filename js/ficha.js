/* ============================================================
   REFUGIO 111 — La ficha de un juego (la misma en toda la web)
   GT.Ficha.html(juego) da el contenido; lista(caja, juego) lo engancha y pone los logos y los creadores.
   La usan main.js (GameDetailModal) y biblioteca.js (openDetail). Estilo: css/ficha.css.
   ============================================================ */
window.GT = window.GT || {};

/* Estudios de un juego y su dirección en el Archivo */
window.GT.Estudios = (function () {
  // el mismo estudio escrito de varias maneras
  var ALIAS = { 'monolith': 'monolith-productions', 'fromsoftware': 'from-software', 'mojang-studios': 'mojang', 'rockstar': 'rockstar-games', 'rockstar-north': 'rockstar-games', 'creative-assembly': 'the-creative-assembly', 'remedy-entertainment': 'remedy',
    'sucker-punch-productions': 'sucker-punch', 'dontnod': 'don-t-nod', 'dontnod-entertainment': 'don-t-nod', 'cd-projekt-red': 'cd-projekt', 'frontier-developments': 'frontiers-development', 'frontiers-developments': 'frontiers-development', 'electronic-arts': 'ea', 'telltale': 'telltale-games',
    'sony-santa-monica': 'santa-monica-studio', 'sie-santa-monica-studio': 'santa-monica-studio', 'bethesda': 'bethesda-softworks', 'bethesda-game-studios': 'bethesda-softworks', 'hazelight': 'hazelight-studios', 'larian': 'larian-studios', 'guerrilla': 'guerrilla-games', 'arkane': 'arkane-studios', 'double-fine-productions': 'double-fine' };
  function slug(t) {
    var s = String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return ALIAS[s] || s;
  }
  function de(g) {
    return String(g.desarrollador || '').split(/\s*(?:,(?!\s*(?:inc|ltd|llc|co)\b)|;|\s\/\s(?!UM\b))\s*/i).map(function (s) { return s.trim(); }).filter(Boolean);
  }
  function dibujo(i) { var d = window.GT_LOGOS.d[i]; return '<svg viewBox="' + d[0] + '" fill="currentColor" aria-hidden="true">' + d[1] + '</svg>'; }
  function logo(nombre) { // '' si todavía no lo tenemos
    var L = window.GT_LOGOS, s = slug(nombre); if (!L) return '';
    return L.img[s] ? '<img src="' + L.img[s] + '" alt="">' : L.est[s] != null ? dibujo(L.est[s]) : '';
  }
  function plataforma(p) { var L = window.GT_LOGOS; return L && L.pla[p] != null ? dibujo(L.pla[p]) : ''; }
  return { de: de, slug: slug, logo: logo, plataforma: plataforma };
})();

window.GT.Ficha = (function () {
  var V = '20261230j', PLAYERS = ['David', 'Javi', 'Mery'], CABEN = document.documentElement.classList.contains('fxA') ? 2 : 3;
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
    corte: '<path d="M2 8.5a15 15 0 0 1 20 0M5.500 12.200a10 10 0 0 1 13 0M8.800 15.700a5 5 0 0 1 6.400 0M12 19.200v.01M3 3l18 18"/>'
  };
  function ico(k) { return '<svg class="fx-i" viewBox="0 0 24 24" aria-hidden="true">' + ICO[k] + '</svg>'; }
  function chip(k, txt, href, cls) { return '<li>' + (href ? '<a href="' + esc(href) + '"' : '<span') + ' class="fx-chip' + (cls ? ' ' + cls : '') + '">' + ico(k) + esc(txt) + (href ? '</a>' : '</span>') + '</li>'; }

  // la mascota de la casa: el engranaje del logo, con cara, guantes y botas
  var MASCOTA = (function () {
    for (var d = '', i = 0; i < 10; i++) d += '<rect class="r" x="71" y="22" width="18" height="16" rx="4" transform="rotate(' + i * 36 + ' 80 74)"/>';
    return '<svg class="fx-mas" viewBox="-8 0 176 176" aria-hidden="true"><g class="tod"><path class="l" d="M66 118v34M94 118v34"/><path class="r" d="M70 148v16H46c0-9 7-13 16-13zM90 148v16h24c0-9-7-13-16-13z"/>' +
      '<path class="l" d="M38 94C16 96 6 108 10 124"/><circle class="r" cx="11" cy="129" r="10"/><g class="bra"><path class="l" d="M122 94c22 2 32 14 28 30"/><circle class="r" cx="149" cy="129" r="10"/><path class="l" d="M143 124l-7-5"/></g>' +
      '<g class="die">' + d + '</g><circle class="r" cx="80" cy="74" r="41"/><circle class="h" cx="80" cy="74" r="33"/><g class="ojo"><ellipse class="r" cx="68" cy="66" rx="4.500" ry="7.500"/><ellipse class="r" cx="92" cy="66" rx="4.500" ry="7.500"/></g><path class="l" d="M64 83c8 12 24 12 32 0"/></g></svg>';
  })();

  function hoja(k, txt, h) { return '<li><button type="button" class="fx-chip" data-hoja="' + h + '" aria-expanded="false">' + ico(k) + txt + '</button></li>'; } // abre un panel sobre la portada

  /* ── LA PANTALLA: nota del Refugio, o lo que falta para que salga ── */
  function palabra(n) { return n >= 9.5 ? 'Leyenda del yermo' : n >= 9 ? 'Obra maestra' : n >= 8 ? 'Muy bueno' : n >= 7 ? 'Bueno' : n >= 6 ? 'Se deja jugar' : n >= 5 ? 'Justito' : 'Radiactivo'; }
  function pantalla(g) {
    var R = window.GT.Registro, media = R.getNotaMedia(g.id), out;
    var quien = PLAYERS.map(function (p) {
      var rs = R.filter({ juegoId: g.id }).filter(function (r) { return r.jugador === p; }), f = R.firstNota(p, g.id);
      return rs.length ? '<li><img src="cara_' + p.toLowerCase() + '.png" alt=""><span>' + p + '</span><b>' + (f ? U().formatScore(f.nota) : '—') + '</b></li>' : '';
    }).join('');
    if (media !== null) out = '<small>Nota Refugio</small><strong>' + U().formatScore(media) + '</strong><em>' + palabra(media) + '</em>';
    else if (g.fechaLanzamiento && g.fechaLanzamiento > hoy() && !U().inEarlyAccess(g)) {
      var d = Math.ceil((new Date(g.fechaLanzamiento) - new Date(hoy())) / 864e5);
      out = '<small>Sale en</small><strong>' + d + '</strong><em>' + (d === 1 ? 'día' : 'días') + '</em>';
    } else if (!g.fechaLanzamiento && !quien) out = '<small>Lanzamiento</small><strong class="is-txt">Sin fecha</strong><em>Esperando señal</em>';
    else out = '<small>Nota Refugio</small><strong class="is-txt">Sin nota</strong><em>' + (quien ? 'Jugado, sin puntuar' : 'Nadie lo ha jugado') + '</em>';
    return '<div class="fx-crt"><div class="fx-crt__s">' + MASCOTA + '<div class="fx-crt__n">' + out + '</div>' + (quien ? '<ul>' + quien + '</ul>' : '') + '</div></div>';
  }

  /* ── VAULTY: si fue de los tres mejores de un año ya cerrado ── */
  function medalla(id) {
    var R = window.GT.Registro, actual = new Date().getFullYear(), years = {};
    R.getAll().forEach(function (r) { if (r.año && r.año < actual) years[r.año] = 1; });
    for (var y in years) { var top = R.getRanking(Number(y)).slice(0, 3); for (var i = 0; i < top.length; i++) if (top[i].juegoId === id) return { pos: i + 1, year: y, tier: ['gold', 'silver', 'bronze'][i] }; }
    return null;
  }

  function html(g) {
    var R = window.GT.Registro, ut = U(), ea = ut.inEarlyAccess(g), dur = parseFloat(g.duracion) > 0, t = hoy(), ci = ut.cierre(g), off = ut.apagado(g), salir = !off && !dur && !ea && (!g.fechaLanzamiento || g.fechaLanzamiento > t);
    var m = medalla(g.id), h = '', ests = E.de(g), plas = g.plataformas || [], entries = R.filter({ juegoId: g.id });
    h += '<div class="fx-g"><div class="fx-cover">' +
      (g.portadaUrl ? '<img src="' + esc(ut.thumb(g.portadaUrl, 1280)) + '" alt="" style="object-position:' + esc(g.portadaPos || 'center top') + '" onerror="this.remove()">' : '') +
      '<span class="fx-cover__t">' + esc(g.titulo.charAt(0)) + '</span>' + (off ? '<div class="fx-corte"><svg viewBox="0 0 24 24" aria-hidden="true">' + ICO.corte + '</svg><b>SIN SEÑAL</b><small>Juego cerrado' + (ci.fecha ? ' el ' + fecha(ci.fecha) : '') + '</small></div>' : ea ? '<span class="fx-banda fx-banda--ea">Early Access</span>' : salir ? '<span class="fx-banda">Próximamente</span>' : '') +
      (m ? '<span class="fx-med">' + ['🥇', '🥈', '🥉'][m.pos - 1] + ' ' + m.pos + 'º en VAULTY ' + m.year + '</span>' : '') +
      (g.descripcion ? '<div class="fx-hoja" data-h="sin" hidden><h3>Sinopsis</h3><p class="detail-desc">' + esc(g.descripcion) + '</p></div>' : '') + (g.fechaEarlyAccess ? '<div class="fx-hoja" data-h="ea" hidden>' + ut.eaTimeline(g, fecha) + '</div>' : '') + '<div class="fx-hoja" data-h="gente" hidden></div></div>';
    var lado = '<div class="fx-ests">' +
        ests.slice(0, 2).map(function (e) { return '<a class="fx-est" href="wiki.html#/estudio/' + E.slug(e) + '" title="Todos sus juegos, en su sala del Archivo"><span class="fx-logo" data-est="' + esc(e) + '"></span><span class="fx-est__n"><small>Estudio</small><b' + (/[^\s-]{14}/.test(e) ? ' class="is-largo"' : '') + '>' + esc(e) + '</b></span></a>'; }).join('') + '</div>' +
        (plas.length ? '<div class="fx-plas' + (plas.length > 6 ? ' is-mini' : plas.length > 4 ? ' is-seis' : '') + '" style="--n:' + plas.length + '">' + plas.map(function (p) { return '<a class="fx-pla" href="' + esc(filtro('pla', p)) + '" title="Ver los de ' + esc(p) + '"><span class="fx-logo" data-pla="' + esc(p) + '"></span><b>' + esc(p.replace('Nintendo Switch', 'Switch').replace('Xbox Series X', 'Series X').replace(/^Xbox (?=One|360)/, '')) + '</b></a>'; }).join('') + '</div>' : '') +
        pantalla(g);

    var ch = '';
    if (g.fechaLanzamiento) ch += chip('cal', (g.fechaEarlyAccess ? '1.0: ' : '') + fecha(g.fechaLanzamiento), filtro('ano', g.fechaLanzamiento.slice(0, 4)));
    if (ci) { // cuánto estuvo encendido, o cuándo se apaga
      var vivio = ci.fecha && /^\d{4}-\d\d-\d\d$/.test(g.fechaLanzamiento || '') ? ut.spanText(g.fechaLanzamiento, ci.fecha) : '';
      ch += chip('corte', (ci.tipo === 'online' ? 'Online ' : '') + (ci.ya ? (ci.tipo === 'online' ? 'cerrado' : 'Cerrado') : (ci.tipo === 'online' ? 'cierra' : 'Cierra')) + (ci.fecha ? ' el ' + fecha(ci.fecha) : '') + (ci.ya && vivio ? ', duró ' + vivio : ''), '', 'is-cierre');
    }
    if (dur) ch += chip('reloj', ut.formatDuracion(g.duracion, false));
    (g.generos || []).forEach(function (x) { ch += chip('tag', x, filtro('gen', x)); });
    if (g.saga) ch += chip('saga', 'Saga ' + g.saga, filtro('sag', g.saga.trim()));
    var tipo = { remake: 'Remake', remaster: 'Remaster', relanzamiento: 'Relanzamiento' }[g.tipoLanzamiento];
    if (tipo) ch += chip('caja', tipo + (g.cuentaVaulty ? ', cuenta para VAULTY' : ', no cuenta en rankings'));
    if (g.fechaEarlyAccess) ch += hoja('rayo', ea ? 'Early Access' : 'Pasó por Early Access', 'ea'); else if (ea) ch += chip('rayo', 'Early Access', '', 'is-ea');
    if (g.descripcion) ch += hoja('saga', 'Sinopsis', 'sin');
    var hype = parseInt(g.hype, 10) || 0;
    if (hype && salir) ch += '<li><span class="fx-chip">Hype ' + [1, 2, 3, 4, 5].map(function (i) { return '<span class="hype-fire' + (i > hype ? ' dim' : '') + '">🔥</span>'; }).join('') + '</span></li>';
    h += '<ul class="fx-chips">' + ch + '</ul>' + lado + '<div class="fx-gente"></div>';
    h += '<section class="fx-hist"><div class="fx-hist__s"><h3>Vuestra historia en el Refugio' + (entries.length > 1 ? '<small>' + entries.length + ' partidas</small>' : '') + '</h3><div class="fx-hist__l" tabindex="0" role="group" aria-label="Partidas">' + (entries.length ? '' : '<p class="fx-hist__v">Sin partidas todavía<small>Cuando alguien lo juegue, saldrá aquí</small></p>') + entries.map(function (r) {
      var con = r.nota !== null && r.nota !== '' && r.nota !== undefined, cara = PLAYERS.indexOf(r.jugador) >= 0;
      return '<div class="detail-entry" data-rid="' + esc(r.id) + '">' + (cara ? '<img src="cara_' + r.jugador.toLowerCase() + '.png" alt="">' : '<i></i>') +
        '<span class="fx-quien"><b>' + esc(r.jugador) + '</b><small>' + fecha(r.año + '-' + r.mes) + (r.horas ? ', ' + U().formatScore(r.horas).replace(/,00$/, '').replace(/(,\d)0$/, '$1') + '&nbsp;h' : '') + '</small></span>' +
        '<span class="fx-estado' + (r.estado === 'Platinado' ? ' is-pla' : r.estado === 'Abandonado' ? ' is-no' : '') + '">' + esc(r.estado) + '</span>' +
        (ut.playedInEarlyAccess(r, g) ? '<span class="fx-estado is-ea">Early Access</span>' : '') +
        '<span class="fx-puntos"></span><span class="fx-nota">' + (con ? ut.formatScore(r.nota) : '<small>Sin nota</small>') + '</span>' + window.GT.EntryEditor.button() + '</div>';
    }).join('') + '</div></div></section>';
    return h + '</div>';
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

  function lista(caja, g) { // caja: el .modal entero
    var m = medalla(g.id), capa = caja.parentNode;
    capa.classList.remove('goty-gold', 'goty-silver', 'goty-bronze'); if (m) capa.classList.add('goty-' + m.tier);
    caja.classList.add('fx');
    caja.querySelector('.modal__body').onclick = function (e) {
      var b = e.target.closest('[data-hoja]'); if (!b) return;
      var on = b.getAttribute('aria-expanded') !== 'true';
      caja.querySelectorAll('[data-hoja]').forEach(function (x) { x.setAttribute('aria-expanded', String(on && x === b)); });
      caja.querySelectorAll('.fx-hoja').forEach(function (x) { x.hidden = !(on && x.dataset.h === b.dataset.hoja); });
    };
    extras().then(function () {
      caja.querySelectorAll('[data-est]').forEach(function (x) { var l = E.logo(x.dataset.est); x.innerHTML = l || '<i>' + esc(iniciales(x.dataset.est)) + '</i>'; x.classList.toggle('is-ini', !l); });
      caja.querySelectorAll('[data-pla]').forEach(function (x) { x.innerHTML = E.plataforma(x.dataset.pla); });
      var todos = gente(g).map(function (p) {
        var f = (window.GT_CARAS || {})[p.n];
        return '<a class="fx-per" href="wiki.html#/creador/' + E.slug(p.n) + '" title="Su sala en el Archivo"><i>' + esc(iniciales(p.n)) + (f ? '<img src="creadores/' + f + '.webp" alt="" onerror="this.remove()">' : '') + '</i><span><b>' + esc(p.n) + '</b><small>' + p.r + '</small></span></a>';
      }), caben = innerWidth > 1000 ? CABEN : 99;
      caja.querySelector('.fx-gente').innerHTML = todos.length > caben ? todos.slice(0, caben - 1).join('') + '<button type="button" class="fx-per" data-hoja="gente" aria-expanded="false">+' + (todos.length - caben + 1) + ' más</button>' : todos.join('');
      caja.querySelector('[data-h="gente"]').innerHTML = '<h3>Quién lo hizo</h3>' + todos.join('');
    }).catch(function () { /* la ficha vale igual sin logos ni creadores */ });
    // Pendientes: del jugador que esté puesto, si aún no lo ha jugado
    var b = caja.querySelector('[data-pend]'), me = window.GT.getActivePlayer(), B = window.GT.Biblioteca;
    var ya = me && window.GT.Registro.filter({ juegoId: g.id }).some(function (r) { return r.jugador === me; });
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
  return { html: html, lista: lista, fecha: fecha, extras: extras, iniciales: iniciales };
})();
