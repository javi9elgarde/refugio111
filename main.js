/* ============================================================
   GAMETRACKER — Data Layer & Shared Utilities (Firebase version)
   Version: 20260518b
   ============================================================ */

window.GT = window.GT || {};

/* ── UTILS ──────────────────────────────────────────────────── */
window.GT.Utils = (function () {
  function uuid() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
      var r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
  function scoreColor(score) {
    if (score === null || score === undefined || score === '') return '#6b7280';
    var s = Math.max(0, Math.min(10, parseFloat(score)));
    // Verde (120°) → Amarillo (60°) → Rojo (0°)
    var hue = Math.round(s * 12);
    return 'hsl(' + hue + ',90%,52%)';
  }
  function scoreWidth(score) {
    if (!score) return '0%';
    return (Math.min(parseFloat(score), 10) * 10) + '%';
  }
  function formatScore(score) {
    if (score === null || score === undefined || score === '') return '—';
    return parseFloat(score).toFixed(2).replace('.', ',');
  }
  var MONTHS = ['Enero','Febrero','Marzo','Abril','Mayo','Junio',
                'Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];
  function monthName(m) { return MONTHS[(m - 1)] || ''; }
  function platformClass(plat) {
    var map = {
      'PS5':'plat-ps5','PS4':'plat-ps4','PS3':'plat-ps3','PC':'plat-pc',
      'Xbox Series X':'plat-xbox-series-x','Xbox One':'plat-xbox-one','Xbox 360':'plat-xbox-360',
      'Nintendo Switch 2':'plat-nintendo-switch-2','Nintendo Switch':'plat-nintendo-switch'
    };
    return map[plat] || 'plat-pc';
  }
  function playerBadge(jugador) {
    var map = { 'David':'badge-david','Javi':'badge-javi','Mery':'badge-mery' };
    return map[jugador] || '';
  }
  function statusBadge(estado) {
    var map = {
      'Terminado':'badge-terminado','Jugando':'badge-jugando','Rejugado':'badge-rejugado',
      'Retomar':'badge-retomar','Abandonado':'badge-abandonado','Jugado':'badge-jugado',
      'Platinado':'badge-platino'
    };
    return map[estado] || '';
  }
  function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }
  function platformBadgesHtml(platforms) {
    if (!platforms || !platforms.length) return '';
    return platforms.map(function (p) {
      return '<span class="badge badge-plat ' + platformClass(p) + '">' + escapeHtml(p) + '</span>';
    }).join('');
  }
  function genreBadgesHtml(genres) {
    if (!genres || !genres.length) return '';
    return genres.map(function (g) {
      return '<span class="badge badge-genre">' + escapeHtml(g) + '</span>';
    }).join('');
  }
  function formatDuracion(d, short) {
    if (d === null || d === undefined || d === '') return '';
    var n = parseFloat(d);
    if (n >= 999) return short ? '∞' : '∞ Infinitas';
    return short ? '~' + n + 'h' : '~' + n + ' horas';
  }
  // Tráiler principal: el enlace guardado del juego o, si no hay, la búsqueda en YouTube
  function trailerUrl(game) {
    if (!game) return 'https://www.youtube.com';
    return /^https?:\/\//i.test(game.trailer || '') ? game.trailer
      : 'https://www.youtube.com/results?search_query=' + encodeURIComponent((game.titulo || '') + ' trailer');
  }
  // Portadas de RAWG a tamaño reducido (el original puede pesar 4 MB); las demás webs no lo permiten
  function thumb(url, w) {
    return String(url || '').replace(/^(https:\/\/media\.rawg\.io\/media\/)(?!resize\/|crop\/)/, '$1resize/' + (w || 420) + '/-/');
  }
  // Lado de arriba con menos detalle ('izq' | 'der') para colgar el cartel sin tapar lo importante.
  // Solo con imágenes que dejan leerse (RAWG); si no, null y se queda a la izquierda.
  var _sides = {};
  function quietSide(url, cb) {
    if (!url) return cb(null);
    if (url in _sides) return cb(_sides[url]);
    var img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = function () {
      try {
        var W = 64, H = 36, c = document.createElement('canvas'), x = c.getContext('2d');
        c.width = W; c.height = H;
        x.drawImage(img, 0, 0, W, H);
        var d = x.getImageData(0, 0, W, H).data, L = function (i, j) { var k = (j * W + i) * 4; return d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11; };
        var busy = function (x0, x1) { // bordes + brillo de la franja de arriba, donde va el cartel
          var s = 0;
          for (var j = 0; j < 22; j++) for (var i = x0; i < x1; i++) s += Math.abs(L(i + 1, j) - L(i, j)) + Math.abs(L(i, j + 1) - L(i, j)) + L(i, j) * 0.08;
          return s;
        };
        _sides[url] = busy(38, 63) < busy(0, 25) * 0.85 ? 'der' : 'izq';
      } catch (e) { _sides[url] = null; }
      cb(_sides[url]);
    };
    img.onerror = function () { cb(_sides[url] = null); };
    img.src = thumb(url, 200);
  }
  // ¿Está ahora en acceso anticipado? Con fecha de Early Access va solo: desde ese día hasta la salida oficial (1.0).
  // Sin esa fecha manda la casilla «Early Access» de siempre. La fecha oficial (fechaLanzamiento) es la de la 1.0
  // y es la que cuenta para el VAULTY, el calendario de estrenos y los filtros por año.
  // Una fecha sin día («2027», «2027-03») no ha llegado hasta que acaba ese año o ese mes
  function finFecha(f) { f = String(f || ''); return f.length === 4 ? f + '-12-31' : f.length === 7 ? f + '-31' : f; }
  function sinSalir(game, today) { return !!game.fechaLanzamiento && finFecha(game.fechaLanzamiento) > (today || new Date().toISOString().slice(0, 10)); }
  console.assert(sinSalir({ fechaLanzamiento: '2027' }, '2027-01-02') && sinSalir({ fechaLanzamiento: '2027-01' }, '2027-01-02') && !sinSalir({ fechaLanzamiento: '2026' }, '2027-01-02') &&
    !sinSalir({ fechaLanzamiento: '2027-01-02' }, '2027-01-02') && !sinSalir({}, '2027-01-02'), 'sinSalir');
  function inEarlyAccess(game, today) {
    if (!game) return false;
    var t = today || new Date().toISOString().slice(0, 10);
    if (game.fechaEarlyAccess) return game.fechaEarlyAccess <= t && (!game.fechaLanzamiento || sinSalir(game, t));
    return !!game.earlyAccess;
  }
  /* Juegos que han cerrado. Campos: cierre ('juego' = ya no se puede jugar, 'online' = solo cerró el online, '' = sigue abierto) y fechaCierre.
     Los que ya sabemos salen solos mientras nadie toque ese campo en la Biblioteca. */
  var CERRADOS = { 'xdefiant': ['juego', '2025-06-03'], 'battlefield1943': ['juego', '2023-12-08'], 'battlefieldbadcompany2': ['online', '2023-12-08'] };
  function cierre(g) { // null si sigue abierto; ya: false si está anunciado y aún no ha llegado el día
    if (!g) return null;
    var k = g.cierre === undefined ? CERRADOS[String(g.titulo || '').toLowerCase().replace(/[^a-z0-9]/g, '')] : g.cierre ? [g.cierre, g.fechaCierre || ''] : null;
    return k ? { tipo: k[0], fecha: k[1], ya: !k[1] || k[1] <= new Date().toISOString().slice(0, 10) } : null;
  }
  function apagado(g) { var c = cierre(g); return !!c && c.ya && c.tipo === 'juego'; }
  console.assert(apagado({ titulo: 'XDefiant' }) && !apagado({ titulo: 'XDefiant', cierre: '' }) && !apagado({ cierre: 'juego', fechaCierre: '2999-01-01' }) && !apagado({ cierre: 'online' }), 'cierre');
  // tiempo entre dos fechas AAAA-MM-DD en palabras: «1 año y 3 meses», «5 meses», «12 días»
  function spanText(a, b) {
    var d1 = new Date(a + 'T00:00:00'), d2 = new Date(b + 'T00:00:00');
    if (isNaN(d1) || isNaN(d2) || d2 < d1) return '';
    var m = (d2.getFullYear() - d1.getFullYear()) * 12 + (d2.getMonth() - d1.getMonth());
    if (d2.getDate() < d1.getDate()) m--;
    if (m < 1) { var n = Math.round((d2 - d1) / 864e5); return n + ' día' + (n === 1 ? '' : 's'); }
    var y = Math.floor(m / 12), r = m % 12;
    return (y ? y + ' año' + (y > 1 ? 's' : '') : '') + (y && r ? ' y ' : '') + (r ? r + ' mes' + (r > 1 ? 'es' : '') : '');
  }
  console.assert(spanText('2022-09-06', '2023-12-05') === '1 año y 2 meses' && spanText('2026-10-15', '2026-11-01') === '17 días', 'spanText');

  // Línea de tiempo del Early Access para la ficha: de la fecha de acceso anticipado a la 1.0,
  // con lo que duró (o lo que lleva). Solo para juegos con fecha de Early Access.
  function eaTimeline(game, fmt) {
    var ea = game && game.fechaEarlyAccess;
    if (!ea) return '';
    var t = new Date().toISOString().slice(0, 10), v = String(game.fechaLanzamiento || '');
    var hasV = /^\d{4}-\d{2}-\d{2}$/.test(v), done = hasV && v <= t, started = ea <= t;
    var pct = done ? 100 : !started ? 0 : hasV
      ? Math.max(4, Math.min(96, Math.round((new Date(t) - new Date(ea)) / (new Date(v) - new Date(ea)) * 100))) : 60;
    var cap = done ? '⏳ ' + spanText(ea, v) + ' en acceso anticipado'
      : started ? '⏳ Lleva ' + spanText(ea, t) + ' en acceso anticipado' + (hasV ? ' · quedan ' + spanText(t, v) + ' para la 1.0' : '')
      : '⚡ Sale en acceso anticipado dentro de ' + spanText(t, ea);
    return '<div class="ea-time' + (done ? ' ea-time--done' : started ? ' ea-time--live' : '') + '">' +
      '<div class="ea-time__hdr"><b>' + (done ? 'PASÓ POR EARLY ACCESS' : started ? 'EN EARLY ACCESS AHORA' : 'EARLY ACCESS ANUNCIADO') + '</b>' +
        (cap ? '<span>' + cap + '</span>' : '') + '</div>' +
      '<div class="ea-time__row">' +
        '<div class="ea-time__pt"><b>⚡ Early Access</b><span>' + fmt(ea) + '</span></div>' +
        '<div class="ea-time__bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="ea-time__pt ea-time__pt--end"><b>🚀 1.0' + (done ? '' : ' prevista') + '</b><span>' + (v ? fmt(v) : 'Sin fecha') + '</span></div>' +
      '</div>' +
    '</div>';
  }

  // ¿Esta partida del Registro se jugó antes de la 1.0? Solo en juegos con Early Access (fecha o casilla),
  // y por mes: si se registró el mismo mes en que salió la 1.0 no se sabe, así que no se marca
  function playedInEarlyAccess(r, game) {
    if (!r || !game || !(game.fechaEarlyAccess || game.earlyAccess)) return false;
    var f = String(game.fechaLanzamiento || ''), y = parseInt(f.slice(0, 4), 10), m = parseInt(f.slice(5, 7), 10);
    if (isNaN(y) || !r.año || !r.mes) return false;
    if (isNaN(m)) return r.año < y; // de la 1.0 solo se sabe el año
    return r.año * 100 + (+r.mes) < y * 100 + m;
  }
  console.assert(playedInEarlyAccess({ año: 2022, mes: 9 }, { fechaEarlyAccess: '2022-09-06', fechaLanzamiento: '2023-12-05' }) &&
    !playedInEarlyAccess({ año: 2023, mes: 12 }, { fechaEarlyAccess: '2022-09-06', fechaLanzamiento: '2023-12-05' }) &&
    !playedInEarlyAccess({ año: 2022, mes: 9 }, { fechaLanzamiento: '2023-12-05' }), 'playedInEarlyAccess');
  console.assert(inEarlyAccess({ fechaEarlyAccess: '2022-09-06', fechaLanzamiento: '2023-12-05' }, '2023-01-01') &&
    !inEarlyAccess({ fechaEarlyAccess: '2022-09-06', fechaLanzamiento: '2023-12-05' }, '2024-01-01') &&
    !inEarlyAccess({ fechaEarlyAccess: '2027-01-01' }, '2026-01-01') && inEarlyAccess({ earlyAccess: true }), 'inEarlyAccess');
  // 14213 → 14.213, también dentro de textos como «5957h» (no usar con años)
  function miles(v) { return String(v == null ? '' : v).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  console.assert(miles(14213) === '14.213' && miles(5957) === '5.957' && miles('5957h') === '5.957h' && miles('8,35') === '8,35', 'miles');
  return { uuid, finFecha, sinSalir, cierre, apagado, spanText, inEarlyAccess, playedInEarlyAccess, eaTimeline, trailerUrl, thumb, quietSide, miles, scoreColor, scoreWidth, formatScore, formatDuracion, monthName, platformClass,
           playerBadge, statusBadge, escapeHtml, platformBadgesHtml, genreBadgesHtml, MONTHS };
})();

/* ── UNA NOTA POR JUGADOR Y JUEGO ───────────────────────────────
   Si alguien rejuega un juego, solo cuenta la nota de la primera vez que lo puntuó.
   Las notas de partidas posteriores se apartan a notaRepetida (no se borran de Firestore). */
function hasNota(r) { return r.nota !== null && r.nota !== undefined && r.nota !== ''; }
function regOrder(a, b) { return (a.año - b.año) || (a.mes - b.mes) || String(a.fechaRegistro || '').localeCompare(String(b.fechaRegistro || '')); }
function firstScoresOnly(list) {
  var seen = {};
  list.slice().sort(regOrder).forEach(function (r) {
    if (!hasNota(r)) return;
    var k = r.jugador + '|' + r.juegoId;
    if (seen[k]) { r.notaRepetida = r.nota; r.nota = null; } else seen[k] = true;
  });
  return list;
}
(function () {
  var t = firstScoresOnly([
    { jugador: 'D', juegoId: 'g', año: 2026, mes: 1, nota: 10 },
    { jugador: 'D', juegoId: 'g', año: 2019, mes: 4, nota: 9 },
    { jugador: 'J', juegoId: 'g', año: 2025, mes: 1, nota: 7 }
  ]);
  console.assert(t[0].nota === null && t[0].notaRepetida === 10 && t[1].nota === 9 && t[2].nota === 7, 'firstScoresOnly');
})();

/* ── GUARDADO CON VERSIONES ─────────────────────────────────────
   Con js/sync-manager.js cargado, las ediciones pasan por safeSaveDoc (versión + conflictos + bandeja sin red);
   sin él, se guarda como siempre. */
function saveDoc(col, id, data, prev, baseVersion, label) {
  if (window.GT.Sync) {
    var base = baseVersion != null ? baseVersion : (prev && prev.version) || 0;
    window.GT.Sync.safeSaveDoc(col, id, data, base, prev).catch(function (e) { console.error(label + ':', e); });
    return;
  }
  window.GT.db.collection(col).doc(id).update(data)
    .catch(function(e){ console.error(label + ':', e); });
}
// los cambios hechos sin red que aún no han subido se vuelven a poner encima de lo que manda Firestore
function withPending(col, list) {
  return window.GT.Sync ? window.GT.Sync.overlay(col, list) : list;
}

/* ── FIRESTORE SYNC ─────────────────────────────────────────── */
window.GT.FirestoreSync = (function () {
  var bibReady = false;
  var regReady = false;

  function checkReady() {
    if (bibReady && regReady) window.GT._markReady();
  }

  function start() {
    var db = window.GT.db;
    if (!db) { console.error('Firestore no inicializado'); return; }

    db.collection('biblioteca').onSnapshot(function (snap) {
      window.GT._cache.biblioteca = withPending('biblioteca', snap.docs.map(function (d) {
        return Object.assign({ id: d.id }, d.data());
      }));
      if (!bibReady) { bibReady = true; checkReady(); }
      else { window.GT._notifyChange(); }
    }, function (err) { console.error('Biblioteca listener:', err); });

    db.collection('registro').onSnapshot(function (snap) {
      window.GT._cache.registro = firstScoresOnly(withPending('registro', snap.docs.map(function (d) {
        return Object.assign({ id: d.id }, d.data());
      })));
      if (!regReady) { regReady = true; checkReady(); }
      else { window.GT._notifyChange(); }
    }, function (err) { console.error('Registro listener:', err); });
  }

  return { start };
})();

/* ── BIBLIOTECA ─────────────────────────────────────────────── */
window.GT.Biblioteca = (function () {
  var Utils = window.GT.Utils;

  function getAll()   { return (window.GT._cache.biblioteca || []).slice(); }
  function getById(id){ return getAll().find(function(g){ return g.id === id; }) || null; }

  function add(data) {
    var id   = Utils.uuid();
    var game = Object.assign(
      { pendiente:false, portadaUrl:'', descripcion:'', duracion:null, creadoEn:new Date().toISOString() },
      data, { id:id }
    );
    window.GT.db.collection('biblioteca').doc(id).set(game)
      .catch(function(e){ console.error('Biblioteca.add:', e); });
    return game;
  }

  // baseVersion: versión del juego cuando se abrió el editor (si no se pasa, la de la caché)
  function update(id, data, baseVersion) {
    var cache = window.GT._cache.biblioteca;
    var idx   = cache.findIndex(function(g){ return g.id === id; });
    var prev  = idx !== -1 ? cache[idx] : null;
    if (idx !== -1) cache[idx] = Object.assign({}, cache[idx], data);
    saveDoc('biblioteca', id, data, prev, baseVersion, 'Biblioteca.update');
    return idx !== -1 ? cache[idx] : null;
  }

  function remove(id) {
    window.GT._cache.biblioteca = window.GT._cache.biblioteca.filter(function(g){ return g.id !== id; });
    window.GT.db.collection('biblioteca').doc(id).delete()
      .catch(function(e){ console.error('Biblioteca.remove:', e); });
  }

  function search(query, filters) {
    var all = getAll();
    if (query) {
      var q = query.toLowerCase();
      all = all.filter(function(g){
        return g.titulo.toLowerCase().includes(q) ||
               (g.desarrollador||'').toLowerCase().includes(q) ||
               (g.generos||[]).some(function(gen){ return gen.toLowerCase().includes(q); });
      });
    }
    if (filters) {
      if (filters.genero)     all = all.filter(function(g){ return (g.generos||[]).includes(filters.genero); });
      if (filters.plataforma) all = all.filter(function(g){ return (g.plataformas||[]).includes(filters.plataforma); });
      if (filters.año)        all = all.filter(function(g){ return g.fechaLanzamiento && g.fechaLanzamiento.startsWith(String(filters.año)); });
      if (filters.pendiente !== undefined) all = all.filter(function(g){ return !!g.pendiente === filters.pendiente; });
      if (filters.pendientePor) all = all.filter(function(g){ return (g.pendientePor||[]).includes(filters.pendientePor); });
    }
    return all.sort(function(a,b){ return a.titulo.localeCompare(b.titulo,'es'); });
  }

  function getUpcoming() {
    var today = new Date(); today.setHours(0,0,0,0);
    return getAll().filter(function(g){
      if (!g.fechaLanzamiento || g.fechaLanzamiento.includes('xx')) return false;
      return new Date(g.fechaLanzamiento + 'T00:00:00') >= today;
    }).sort(function(a,b){ return a.fechaLanzamiento.localeCompare(b.fechaLanzamiento); });
  }

  function getAllGenres() {
    var set = {};
    getAll().forEach(function(g){ (g.generos||[]).forEach(function(gen){ set[gen]=true; }); });
    return Object.keys(set).sort();
  }

  function getAllPlatforms() {
    var set = {};
    getAll().forEach(function(g){ (g.plataformas||[]).forEach(function(p){ set[p]=true; }); });
    return Object.keys(set).sort();
  }

  return { getAll, getById, add, update, remove, search, getUpcoming, getAllGenres, getAllPlatforms };
})();

/* ── REGISTRO ───────────────────────────────────────────────── */
window.GT.Registro = (function () {
  var Utils = window.GT.Utils;

  function getAll()    { return (window.GT._cache.registro || []).slice(); }
  function getById(id) { return getAll().find(function(r){ return r.id === id; }) || null; }

  /* PARTIDAS QUE PASAN DE UN AÑO A OTRO: una entrada por año, cada una con sus horas, enlazadas con `sigue` (id de la anterior).
     La anterior queda en estado «Continuó» (en estadoAntes se guarda el que tenía). La nota es una sola y vive en la primera.
     Al verlas juntas (ficha, todos los años) juntas() las convierte en una. */
  function siguiente(r) { return getAll().find(function(x){ return x.sigue === r.id; }) || null; }
  function cadena(r) { // de la primera a la última
    var out = [r], ids = {}, p = r; ids[r.id] = 1;
    while (p.sigue && !ids[p.sigue] && (p = getById(p.sigue))) { ids[p.id] = 1; out.unshift(p); }
    p = r;
    while ((p = siguiente(p)) && !ids[p.id]) { ids[p.id] = 1; out.push(p); }
    return out;
  }
  function notaDe(r) { var c = cadena(r).filter(hasNota)[0]; return c ? c.nota : null; }
  function juntas(list) {
    var dentro = {}, hecho = {}, out = [];
    list.forEach(function(r){ dentro[r.id] = 1; });
    list.forEach(function(r){
      if (hecho[r.id]) return;
      var c = r.sigue || r.estado === 'Continuó' ? cadena(r).filter(function(x){ return dentro[x.id]; }) : [r];
      c.forEach(function(x){ hecho[x.id] = 1; });
      if (c.length < 2) { out.push(r); return; }
      var h = c.reduce(function(s,x){ return s + (parseFloat(x.horas) || 0); }, 0);
      out.push(Object.assign({}, c[c.length - 1], { horas: h || null, nota: notaDe(r), desde: { mes: c[0].mes, año: c[0].año }, tramos: c }));
    });
    return out;
  }
  // partida de un año anterior con la que se puede enlazar la que se está escribiendo
  function candidata(jugador, juegoId, año, exceptId) {
    return getAll().filter(function(r){ return r.jugador === jugador && r.juegoId === juegoId && r.id !== exceptId && r.año < año && r.estado !== 'Continuó'; }).sort(regOrder).pop() || null;
  }
  function puedeSeguir(r) { return (r.estado === 'Jugando' || r.estado === 'Retomar') && r.año < new Date().getFullYear() && !siguiente(r); }
  // abre la entrada de este año y deja la otra como está, con sus horas; previo: cambios que guardar a la vez en la anterior
  function seguir(id, previo, otros, baseVersion) {
    var r = getById(id), hoy = new Date();
    if (!r || siguiente(r)) return;
    previo = previo || {};
    update(id, Object.assign({}, previo, { estado: 'Continuó', estadoAntes: previo.estado || r.estado }), baseVersion, otros);
    var n = add({ juegoId: r.juegoId, jugador: r.jugador, estado: 'Jugando', nota: null, mes: hoy.getMonth() + 1, año: hoy.getFullYear(), plataformaJugada: previo.plataformaJugada || r.plataformaJugada || '', sigue: id });
    if (!getById(n.id)) window.GT._cache.registro.push(n); // que se vea ya, sin esperar a Firestore
    return n;
  }

  // primera partida puntuada de ese jugador en ese juego (sin contar la entrada exceptId)
  function firstNota(jugador, juegoId, exceptId) {
    return getAll().filter(function(r){ return r.jugador === jugador && r.juegoId === juegoId && r.id !== exceptId && hasNota(r); })
      .sort(regOrder)[0] || null;
  }
  // una partida posterior a la primera puntuada no guarda nota
  function dropRepeatNota(entry, data) {
    var f = hasNota(entry) && firstNota(entry.jugador, entry.juegoId, entry.id);
    if (!f || regOrder(f, entry) > 0) return;
    data.nota = null;
    if (window.GT.Toast) window.GT.Toast.show('Ya lo puntuaste la primera vez que lo jugaste: esa nota es la que cuenta', 'error');
  }

  function add(data) {
    var id    = Utils.uuid();
    var entry = Object.assign(
      { horas:null, comentario:'', plataformaJugada:'', fechaRegistro:new Date().toISOString() },
      data, { id:id }
    );
    var otros = {};
    enCadena(null, entry, otros);
    window.GT.db.collection('registro').doc(id).set(entry)
      .catch(function(e){ console.error('Registro.add:', e); });
    Object.keys(otros).forEach(function(k){ escribe(k, otros[k]); });
    return entry;
  }

  // al guardar `data`: lo que hay que cambiar en las otras entradas de la misma partida. Un solo guardado por entrada, para no chocar consigo mismo
  function enCadena(prev, data, otros) {
    var e = Object.assign({}, prev, data), era = prev && prev.sigue || null, nueva = !!e.sigue && e.sigue !== era;
    function pon(id, c) { if (getById(id)) otros[id] = Object.assign(otros[id] || {}, c); }
    if (e.sigue && 'nota' in data) {
      var raiz = cadena(getById(e.sigue) || e)[0];
      if (raiz.id !== e.id) {
        if (data.nota !== null || (!nueva && hasNota({ nota: notaDe(raiz) }))) pon(raiz.id, { nota: nueva && hasNota({ nota: notaDe(raiz) }) ? notaDe(raiz) : data.nota });
        data.nota = null;
      }
    } else if (!e.sigue) dropRepeatNota(e, data);
    if ('sigue' in data && (data.sigue || null) !== era) {
      if (era) pon(era, vuelve(era));
      var p = nueva && getById(e.sigue);
      if (p && p.estado !== 'Continuó') pon(p.id, { estado: 'Continuó', estadoAntes: p.estado });
    }
  }
  function vuelve(id) { var p = getById(id); return p && p.estado === 'Continuó' ? { estado: p.estadoAntes || 'Jugando', estadoAntes: null } : {}; }

  // otros: { id: cambios } en más entradas de la misma partida (las horas de años anteriores)
  function update(id, data, baseVersion, otros) {
    otros = Object.assign({}, otros);
    var prev = getById(id);
    if (prev) enCadena(prev, data, otros);
    Object.keys(otros).forEach(function(k){ if (Object.keys(otros[k]).length) escribe(k, otros[k]); });
    return escribe(id, data, baseVersion);
  }
  function escribe(id, data, baseVersion) {
    var cache = window.GT._cache.registro;
    var idx   = cache.findIndex(function(r){ return r.id === id; });
    var prev  = idx !== -1 ? cache[idx] : null;
    if (idx !== -1) cache[idx] = Object.assign({}, cache[idx], data);
    saveDoc('registro', id, data, prev, baseVersion, 'Registro.update');
    return idx !== -1 ? cache[idx] : null;
  }

  function remove(id, sola) { // sola: se borra el juego entero, sin arreglar las demás
    var r = !sola && getById(id), sig = r && siguiente(r);
    if (sig) escribe(sig.id, Object.assign({ sigue: r.sigue || null }, hasNota(r) && !r.sigue ? { nota: r.nota } : {}));
    else if (r && r.sigue) { var v = vuelve(r.sigue); if (v.estado) escribe(r.sigue, v); }
    window.GT._cache.registro = window.GT._cache.registro.filter(function(r){ return r.id !== id; });
    window.GT.db.collection('registro').doc(id).delete()
      .catch(function(e){ console.error('Registro.remove:', e); });
  }

  function filter(opts) {
    var all = getAll();
    if (opts.jugador && opts.jugador !== 'All') all = all.filter(function(r){ return r.jugador === opts.jugador; });
    if (opts.año)     all = all.filter(function(r){ return r.año    === parseInt(opts.año); });
    if (opts.mes)     all = all.filter(function(r){ return r.mes    === parseInt(opts.mes); });
    if (opts.estado)  all = all.filter(function(r){ return r.estado === opts.estado; });
    if (opts.juegoId) all = all.filter(function(r){ return r.juegoId === opts.juegoId; });
    return all;
  }

  function getNotaMedia(juegoId, año) {
    var entries = getAll().filter(function(r){
      return r.juegoId === juegoId &&
             (!año || r.año === parseInt(año)) &&
             r.nota !== null && r.nota !== undefined && r.nota !== '';
    });
    if (!entries.length) return null;
    var sum = entries.reduce(function(acc,r){ return acc + parseFloat(r.nota); }, 0);
    return Math.round((sum / entries.length) * 100) / 100;
  }

  function getRanking(año) {
    // Solo aparecen juegos LANZADOS en ese año (no Skyrim en ranking 2026)
    var yearStr = String(año);
    var bib = window.GT.Biblioteca ? window.GT.Biblioteca.getAll() : [];
    var gameIdsThisYear = {};
    bib.forEach(function(g) {
      // lo que no ha salido aún no compite, aunque se haya jugado en Early Access; con la fecha sin día, tampoco hasta que tenga duración
      if (Utils.sinSalir(g) && (String(g.fechaLanzamiento).length > 7 || Utils.inEarlyAccess(g) || !(parseFloat(g.duracion) > 0))) return;
      if (g.tipoLanzamiento && !g.cuentaVaulty) return; // remakes, remasters y relanzamientos fuera, salvo excepción marcada en la ficha
      if (g.fechaLanzamiento && g.fechaLanzamiento.startsWith(yearStr)) {
        gameIdsThisYear[g.id] = true;
      }
    });

    var registros = getAll().filter(function(r){
      return gameIdsThisYear[r.juegoId] &&
             r.nota !== null && r.nota !== undefined && r.nota !== '';
    });
    var byGame = {};
    registros.forEach(function(r){
      if (!byGame[r.juegoId]) byGame[r.juegoId] = [];
      byGame[r.juegoId].push(parseFloat(r.nota));
    });
    return Object.keys(byGame).map(function(juegoId){
      var notas = byGame[juegoId];
      return {
        juegoId:   juegoId,
        notaMedia: Math.round((notas.reduce(function(a,b){ return a+b; },0) / notas.length) * 100) / 100,
        numVotos:  notas.length
      };
    }).sort(function(a,b){ return b.notaMedia - a.notaMedia; });
  }

  // años con VAULTY: los de las partidas y los de salida de los juegos puntuados (un juego de 2007 jugado en 2015 compite en 2007)
  function anosVaulty() {
    var ys = {}, con = {};
    getAll().forEach(function(r){ if (r.año) ys[r.año] = 1; if (hasNota(r)) con[r.juegoId] = 1; });
    window.GT.Biblioteca.getAll().forEach(function(g){ var y = parseInt(g.fechaLanzamiento, 10); if (con[g.id] && y && !(g.tipoLanzamiento && !g.cuentaVaulty) && !Utils.sinSalir(g)) ys[y] = 1; });
    return Object.keys(ys).map(Number).sort(function(a,b){ return b - a; });
  }

  function getStats(año) {
    var entries = getAll();
    if (año) entries = entries.filter(function(r){ return r.año === parseInt(año); });
    var totalJuegos = new Set(entries.map(function(r){ return r.juegoId; })).size;
    var totalHoras  = entries.reduce(function(acc,r){ return acc + (parseFloat(r.horas)||0); }, 0);
    var conNota     = entries.filter(function(r){ return r.nota !== null && r.nota !== '' && r.nota !== undefined; });
    var avgScore    = conNota.length ? conNota.reduce(function(acc,r){ return acc+parseFloat(r.nota); },0)/conNota.length : 0;
    var porJugador  = {};
    ['David','Javi','Mery'].forEach(function(p){
      var e = entries.filter(function(r){ return r.jugador === p; });
      var h = e.reduce(function(acc,r){ return acc+(parseFloat(r.horas)||0); },0);
      var n = e.filter(function(r){ return r.nota !== null && r.nota !== '' && r.nota !== undefined; });
      porJugador[p] = {
        juegos:   new Set(e.map(function(r){ return r.juegoId; })).size,
        horas:    Math.round(h),
        avgScore: n.length ? Math.round((n.reduce(function(acc,r){ return acc+parseFloat(r.nota); },0)/n.length)*100)/100 : 0,
        entries:  e.length
      };
    });
    return { totalJuegos, totalHoras:Math.round(totalHoras), avgScore:Math.round(avgScore*100)/100, porJugador };
  }

  function getGenreStats(año, jugador) {
    var entries = getAll();
    if (año) entries = entries.filter(function(r){ return r.año === parseInt(año); });
    if (jugador && jugador !== 'All') entries = entries.filter(function(r){ return r.jugador === jugador; });
    var counts = {};
    entries.forEach(function(r){
      var game = window.GT.Biblioteca.getById(r.juegoId);
      if (!game) return;
      (game.generos||[]).forEach(function(g){ counts[g] = (counts[g]||0)+1; });
    });
    return Object.keys(counts).map(function(g){ return { genero:g, count:counts[g] }; })
                              .sort(function(a,b){ return b.count - a.count; });
  }

  function getPlatformStats(año, jugador) {
    var entries = getAll();
    if (año) entries = entries.filter(function(r){ return r.año === parseInt(año); });
    if (jugador && jugador !== 'All') entries = entries.filter(function(r){ return r.jugador === jugador; });
    var counts = {};
    entries.forEach(function(r){
      var p = r.plataformaJugada || 'PC';
      counts[p] = (counts[p]||0)+1;
    });
    return Object.keys(counts).map(function(p){ return { plataforma:p, count:counts[p] }; })
                              .sort(function(a,b){ return b.count - a.count; });
  }

  return { siguiente, cadena, notaDe, juntas, candidata, puedeSeguir, seguir, anosVaulty, getAll, getById, add, update, remove, filter, firstNota, getNotaMedia, getRanking, getStats, getGenreStats, getPlatformStats };
})();

/* ── TOAST ──────────────────────────────────────────────────── */
window.GT.Toast = (function () {
  var container;
  function ensure() {
    if (!container) {
      container = document.createElement('div');
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
  }
  function show(msg, type) {
    ensure();
    var el = document.createElement('div');
    el.className = 'toast toast--' + (type||'success');
    el.innerHTML = '<span>' + (type==='error'?'✗':'✓') + '</span><span>' + window.GT.Utils.escapeHtml(msg) + '</span>';
    container.appendChild(el);
    setTimeout(function(){
      el.style.opacity = '0'; el.style.transition = 'opacity 0.3s';
      setTimeout(function(){ if(el.parentNode) container.removeChild(el); }, 300);
    }, 3000);
  }
  return { show };
})();

/* ── EDITAR PARTIDAS DESDE LA FICHA DEL JUEGO ──────────────────
   Cada entrada del Registro de la ficha lleva un ✏️ que la convierte en un formulario ahí mismo
   (sin ir a Registro a buscar el año). Se guarda con Registro.update: control de versiones y la regla
   de «solo cuenta la primera nota» incluidos. */
window.GT.EntryEditor = (function () {
  var ESTADOS = ['Terminado', 'Jugando', 'Rejugado', 'Platinado', 'Retomar', 'Abandonado', 'Jugado'];
  var PLATS = ['PC', 'PS5', 'PS4', 'PS3', 'Xbox Series X', 'Xbox One', 'Xbox 360', 'Nintendo Switch 2', 'Nintendo Switch'];
  function esc(t) { return window.GT.Utils.escapeHtml(t == null ? '' : String(t)); }
  function opts(list, cur, label) {
    return list.map(function (v, i) {
      var val = label ? i + 1 : v;
      return '<option value="' + esc(val) + '"' + (String(val) === String(cur) ? ' selected' : '') + '>' + esc(label ? label[i] : v) + '</option>';
    }).join('');
  }

  // el botón que va al final de cada entrada
  function button() { return '<button type="button" class="detail-entry__ed" data-entry-edit title="Editar esta partida" aria-label="Editar esta partida">✏️</button>'; }

  function mes(r) { return window.GT.Utils.monthName(r.mes).slice(0, 3).toLowerCase() + ' ' + r.año; }
  // «misma partida»: la casilla que enlaza con la de otro año. on: cómo sale marcada
  function casilla(p, on) {
    return p ? '<label class="entry-ed__sigue"><input type="checkbox" name="sigue" value="' + esc(p.id) + '"' + (on ? ' checked' : '') + '><span>Es la misma partida que la de ' + mes(p) + ', no una nueva</span></label>' : '';
  }
  function previas(r, cls) { // las horas de los años anteriores de esta partida
    return window.GT.Registro.cadena(r).filter(function (x) { return x.id !== r.id && x.año <= r.año; }).map(function (x) {
      return '<label>Horas en ' + x.año + '<input type="number" min="0" step="0.5"' + (cls ? ' class="' + cls + '"' : '') + ' data-tramo="' + esc(x.id) + '" value="' + esc(x.horas || '') + '"></label>'; }).join('');
  }
  function leePrevias(caja) {
    var o = {};
    caja.querySelectorAll('[data-tramo]').forEach(function (i) {
      var x = window.GT.Registro.getById(i.dataset.tramo), h = parseFloat(i.value) || null;
      if (x && (parseFloat(x.horas) || null) !== h) o[x.id] = { horas: h };
    });
    return o;
  }

  function form(r) {
    var R = window.GT.Registro, nota = R.notaDe(r), prev = r.sigue ? R.getById(r.sigue) : null, varias = R.cadena(r).length > 1, hoy = new Date().getFullYear();
    if (nota === null || nota === undefined) nota = '';
    var plats = PLATS.indexOf(r.plataformaJugada) === -1 && r.plataformaJugada ? PLATS.concat(r.plataformaJugada) : PLATS;
    return '<form class="entry-ed" data-rid="' + esc(r.id) + '">' +
      '<div class="entry-ed__top"><span class="badge ' + window.GT.Utils.playerBadge(r.jugador) + '">' + esc(r.jugador) + '</span><b>Editar partida</b></div>' +
      '<div class="entry-ed__grid">' +
        '<label>Estado<select name="estado">' + opts(ESTADOS, r.estado) + '</select></label>' +
        '<label>Nota (0–10)<input name="nota" type="number" min="0" max="10" step="0.05" value="' + esc(nota) + '"' +
          (r.notaRepetida != null ? ' placeholder="No cuenta: ya lo puntuó antes"' : ' placeholder="Sin nota"') + '></label>' +
        previas(r) + '<label>Horas' + (varias || R.puedeSeguir(r) ? ' en ' + r.año : '') + '<input name="horas" type="number" min="0" step="0.5" value="' + esc(r.horas || '') + '"></label>' +
        '<label>Mes<select name="mes">' + opts(window.GT.Utils.MONTHS, r.mes, window.GT.Utils.MONTHS) + '</select></label>' +
        '<label>Año<input name="año" type="number" min="2000" max="2099" value="' + esc(r.año) + '"></label>' +
        '<label>Plataforma<select name="plataformaJugada"><option value="">—</option>' + opts(plats, r.plataformaJugada) + '</select></label>' +
        '<label class="entry-ed__wide">Comentario<textarea name="comentario" rows="2">' + esc(r.comentario) + '</textarea></label>' +
        casilla(prev || R.candidata(r.jugador, r.juegoId, r.año, r.id), !!prev) +
      '</div>' +
      (R.puedeSeguir(r) ? '<p class="entry-ed__nota">¿Sigues con ella en ' + hoy + '? Lo jugado en ' + r.año + ' se queda en ese año y las horas nuevas cuentan en ' + hoy + '.</p>' : '') +
      '<div class="entry-ed__btns"><button type="button" class="btn btn-secondary btn-sm" data-entry-cancel>Cancelar</button>' +
        (R.puedeSeguir(r) ? '<button type="submit" class="btn btn-secondary btn-sm" data-seguir>▶ Seguir en ' + hoy + '</button>' : '') +
        '<button type="submit" class="btn btn-primary btn-sm">💾 Guardar</button></div>' +
    '</form>';
  }

  // engancha el contenedor de la ficha una sola vez; refresh() vuelve a pintar la ficha
  function attach(container, refresh) {
    if (!container || container._entryEd) return;
    container._entryEd = true;
    var again = function () { var top = container.scrollTop; refresh(); container.scrollTop = top; };
    container.addEventListener('click', function (e) {
      if (e.target.closest('[data-entry-cancel]')) { again(); return; }
      var ed = e.target.closest('[data-entry-edit]');
      if (!ed) return;
      var row = ed.closest('.detail-entry'), r = row && window.GT.Registro.getById(row.dataset.rid);
      if (!r) return;
      row.outerHTML = form(r);
      var f = container.querySelector('.entry-ed[data-rid="' + r.id.replace(/"/g, '\\"') + '"]');
      if (f) { f.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); f.elements.estado.focus(); }
    });
    container.addEventListener('submit', function (e) {
      var f = e.target.closest('.entry-ed');
      if (!f) return;
      e.preventDefault();
      var r = window.GT.Registro.getById(f.dataset.rid);
      if (!r) return;
      var el = f.elements, notaRaw = String(el.nota.value).trim().replace(',', '.');
      var nota = notaRaw !== '' ? parseFloat(notaRaw) : null;
      if (nota !== null && (isNaN(nota) || nota < 0 || nota > 10)) { window.GT.Toast.show('La nota debe estar entre 0 y 10', 'error'); return; }
      var año = parseInt(el['año'].value, 10);
      if (!año || año < 2000 || año > 2099) { window.GT.Toast.show('Pon un año válido', 'error'); return; }
      var data = {
        estado: el.estado.value,
        nota: nota,
        horas: parseFloat(el.horas.value) || null,
        mes: parseInt(el.mes.value, 10),
        año: año,
        plataformaJugada: el.plataformaJugada.value,
        comentario: el.comentario.value.trim()
      };
      if (el.sigue) data.sigue = el.sigue.checked ? el.sigue.value : null;
      if (e.submitter && e.submitter.hasAttribute('data-seguir')) {
        window.GT.Registro.seguir(r.id, data, leePrevias(f), r.version || 0);
        window.GT.Toast.show('La partida sigue en ' + new Date().getFullYear());
      } else {
        window.GT.Registro.update(r.id, data, r.version || 0, leePrevias(f));
        window.GT.Toast.show('Partida actualizada ✓');
      }
      again();
    });
  }
  return { button: button, attach: attach, casilla: casilla, previas: previas, leePrevias: leePrevias };
})();

/* ── GAME DETAIL MODAL (universal, any page) ───────────────── */
/* ── FICHA DE UN JUEGO, abierta desde cualquier página (el contenido, en js/ficha.js) ── */
window.GT.GameDetailModal = (function () {
  var overlay;

  var _gdGameId = null;

  function ensure() {
    if (overlay) return;
    overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'gdModal';
    overlay.innerHTML =
      '<div class="modal fx" role="dialog" aria-modal="true" aria-labelledby="gdTitle">' +
        '<div class="modal__header">' +
          '<h2 class="modal__title" id="gdTitle">—</h2>' +
          '<button class="modal__close" id="gdClose" aria-label="Cerrar">✕</button>' +
        '</div>' +
        '<div class="modal__body" id="gdBody"></div>' +
        '<div class="modal__footer">' +
          '<a id="gdTrailer" href="#" class="btn btn-secondary" target="_blank" rel="noopener noreferrer"><svg class="fx-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg> Tráiler</a>' +
          '<a id="gdEditLink" href="biblioteca.html" class="btn btn-secondary"><svg class="fx-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-5L16 4l4 4L9 19z"/></svg> Editar</a>' +
          '<button type="button" class="btn btn-secondary" data-pend>+ Pendientes</button>' +
          '<a id="gdLibLink"  href="biblioteca.html" class="btn btn-primary"><svg class="fx-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14v17H5zM9 9h6M9 13h6M9 17h4"/></svg> Ver en Biblioteca</a>' +
        '</div>' +
      '</div>';
    document.body.appendChild(overlay);
    overlay.addEventListener('click', function(e){ if (e.target === overlay || e.target.closest('a[href^="wiki.html"]')) close(); }); // al ir a una sala desde la propia Wiki no se cambia de página
    document.getElementById('gdClose').addEventListener('click', close);
    // «Editar» abre el formulario aquí mismo en vez de ir a Biblioteca (Ctrl+clic sigue yendo)
    document.getElementById('gdEditLink').addEventListener('click', function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      var id = _gdGameId;
      close();
      if (window.GT_Bib && window.GT_Bib.openEdit) window.GT_Bib.openEdit(id);
      else editInPlace(id);
    });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape') close(); });
  }

  // el formulario de Biblioteca dentro de una capa; al cerrarlo vuelve la ficha ya actualizada
  function editInPlace(id) { enCapa('edit=' + encodeURIComponent(id), 'Editar juego', function () { open(id); }); }
  // juego nuevo ya relleno con IGDB. d: { q: [sus nombres; el último es el nuestro], s: cómo buscarlo si no es por el nombre, y: año, c: su carátula en IGDB }
  function add(d, fin) { enCapa('add=1&q=' + encodeURIComponent(d.q.join('|')) + '&s=' + encodeURIComponent(d.s || '') + '&y=' + (d.y || '') + '&c=' + encodeURIComponent(d.c || ''), 'Añadir juego', fin); }
  function enCapa(params, titulo, fin) {
    var box = document.createElement('div');
    box.className = 'modal-overlay open gt-editframe';
    box.innerHTML = '<iframe src="biblioteca.html?' + params + '&embed=1" title="' + titulo + '"></iframe>';
    document.body.appendChild(box);
    window.addEventListener('message', function done(e) {
      if (e.origin !== location.origin || !e.data || e.data.gt !== 'editClosed') return;
      window.removeEventListener('message', done);
      box.remove();
      if (fin) fin();
    });
  }

  function open(gameId) {
    ensure();
    _gdGameId = gameId;
    var game     = window.GT.Biblioteca.getById(gameId);
    if (!game) return;
    document.getElementById('gdTrailer').href = window.GT.Utils.trailerUrl(game);
    var enc = encodeURIComponent(gameId), body = document.getElementById('gdBody');
    document.getElementById('gdTitle').textContent = game.titulo;
    document.getElementById('gdLibLink').href  = 'biblioteca.html?open=' + enc;
    document.getElementById('gdEditLink').href = 'biblioteca.html?edit=' + enc;
    body.innerHTML = window.GT.Ficha.html(game);
    window.GT.Ficha.lista(overlay.firstChild, game);
    window.GT.EntryEditor.attach(body, function () { open(_gdGameId); }); // la ficha que esté abierta
    body.scrollTop = 0; // cada ficha empieza arriba, aunque la anterior se quedara bajada
    overlay.classList.add('open');
  }

  function close() {
    if (overlay) overlay.classList.remove('open', 'goty-gold', 'goty-silver', 'goty-bronze');
  }
  return { open, close, add };
})();

/* ── ACTIVE PLAYER ──────────────────────────────────────────── */
window.GT.getActivePlayer = function() {
  try { return localStorage.getItem('GT_player') || null; } catch(e) { return null; }
};
window.GT.setActivePlayer = function(p) {
  try {
    if (p) localStorage.setItem('GT_player', p);
    else localStorage.removeItem('GT_player');
    window.GT.activePlayer = p || null;
  } catch(e) {}
};
window.GT.activePlayer = window.GT.getActivePlayer();

/* ── NAV ────────────────────────────────────────────────────── */
window.GT.Nav = (function () {
  var PLAYER_COLORS   = { David: 'var(--player-david)', Javi: 'var(--player-javi)', Mery: 'var(--player-mery)' };
  var PLAYER_INITIALS = { David: 'D', Javi: 'J', Mery: 'M' };

  function init() {
    try {
      var current = window.location.pathname.split('/').pop() || 'index.html';
      document.querySelectorAll('.nav__link').forEach(function(a){
        var href = a.getAttribute('href') || '';
        if (href === current || (current === '' && href === 'index.html')) a.classList.add('active');
      });
      var ham = document.getElementById('navHamburger');
      var mob = document.getElementById('navMobile');
      if (ham && mob) ham.addEventListener('click', function(){ mob.classList.toggle('open'); });
    } catch(e){}

    /* Indicador de evento hoy — punto rojo en link Eventos */
    try {
      var EVENT_DAYS = ['2026-06-02', '2026-06-05']; /* State of Play, Summer Game Fest */
      var _t = new Date();
      var _todayStr = _t.getFullYear() + '-' +
        String(_t.getMonth() + 1).padStart(2, '0') + '-' +
        String(_t.getDate()).padStart(2, '0');
      if (EVENT_DAYS.indexOf(_todayStr) !== -1) {
        document.querySelectorAll('a[href="eventos.html"]').forEach(function (a) {
          a.classList.add('nav__link--event-today');
        });
      }
    } catch(e) {}

    /* Active player indicator */
    try {
      var ap = window.GT.getActivePlayer();
      /* ── Pill en nav desktop (sin jugador elegido: «?» y al pulsar salen los tres) ── */
      {
        var indicator = document.createElement('button');
        indicator.type  = 'button';
        indicator.title = ap ? 'Jugando como ' + ap + ' · Pulsa para cambiar' : 'Elige jugador';
        indicator.className = 'nav__player-pill';
        indicator.innerHTML =
          '<div class="nav__player-av" style="background:' + (PLAYER_COLORS[ap] || '#666') + '">' +
            (/^(David|Javi|Mery)$/.test(ap) ? '<img src="cara_' + ap.toLowerCase() + '.png" alt="">' : (PLAYER_INITIALS[ap] || (ap || '?')[0])) +
          '</div>' +
          '<span class="nav__player-name">' + (ap || '') + '</span>';
        indicator.addEventListener('click', function (e) {
          e.stopPropagation();
          togglePlayerSwitchModal(indicator);
        });
        var nav = document.querySelector('.nav');
        var hamburger = document.getElementById('navHamburger');
        if (nav && hamburger) nav.insertBefore(indicator, hamburger);
        else if (nav) nav.appendChild(indicator);

        /* ── Entrada en menú móvil ── */
        var mob = document.getElementById('navMobile');
        if (mob && ap) {
          var mobPlayer = document.createElement('button');
          mobPlayer.type = 'button';
          mobPlayer.className = 'nav__link nav__mobile-player-btn';
          mobPlayer.style.cssText = 'display:flex;align-items:center;gap:0.6rem;width:100%;border:none;background:rgba(255,255,255,0.04);border-radius:8px;margin-bottom:0.25rem;cursor:pointer;';
          mobPlayer.innerHTML =
            '<div style="width:28px;height:28px;border-radius:50%;background:' + (PLAYER_COLORS[ap] || '#666') + ';display:flex;align-items:center;justify-content:center;font-family:Orbitron,sans-serif;font-size:0.7rem;font-weight:900;color:#07070f;flex-shrink:0">' +
              (PLAYER_INITIALS[ap] || ap[0]) +
            '</div>' +
            '<span style="font-size:0.85rem;font-weight:600;color:rgba(232,232,248,0.85)">Jugando como <strong style="color:' + (PLAYER_COLORS[ap] || '#fff') + '">' + ap + '</strong></span>' +
            '<span style="margin-left:auto;font-size:0.7rem;color:var(--txt3)">cambiar</span>';
          mobPlayer.addEventListener('click', function(e) {
            e.stopPropagation();
            mob.classList.remove('open');
            togglePlayerSwitchModal(mobPlayer);
          });
          mob.insertBefore(mobPlayer, mob.firstChild);
        }
      }
    } catch(e){}
  }

  /* ── Mini-modal: cambiar jugador desde cualquier página ── */
  function togglePlayerSwitchModal(anchor) {
    var existing = document.getElementById('playerSwitchModal');
    if (existing) { existing.remove(); return; }

    var PLAYERS = [
      { key: 'David', color: PLAYER_COLORS.David, hex: '#3b82f6' },
      { key: 'Javi',  color: PLAYER_COLORS.Javi,  hex: '#9b1742' },
      { key: 'Mery',  color: PLAYER_COLORS.Mery,  hex: '#9b59ff' }
    ];
    var current = window.GT.getActivePlayer();

    // solo las cabezas de los otros dos, justo debajo de la cara del jugador activo
    var modal = document.createElement('div');
    modal.id = 'playerSwitchModal';
    modal.className = 'psw-heads';
    modal.setAttribute('aria-label', 'Cambiar jugador');
    modal.innerHTML = PLAYERS.filter(function (p) { return p.key !== current; }).map(function (p) {
      return '<button type="button" class="psw-head" style="--psw-c:' + p.color + '" title="Cambiar a ' + p.key + '" ' +
        'onclick="window.GT.setActivePlayer(\'' + p.key + '\');location.reload()">' +
        '<span class="psw-face"><img src="cara_' + p.key.toLowerCase() + '.png" alt=""></span><span>' + p.key + '</span></button>';
    }).join('') + (window.GT.Obras && window.GT.Obras.soyDueno()
      ? '<button type="button" class="psw-out" onclick="window.GT.Obras.panel()">🚧 Cartel de obras</button>' : '') + (window.GT.auth && window.GT.auth.currentUser
      ? '<button type="button" class="psw-out" onclick="window.GT.signOut()" title="' + window.GT.Utils.escapeHtml(window.GT.auth.currentUser.email) + '">⎋ Cerrar sesión</button>' : '');
    var r = anchor.getBoundingClientRect();
    modal.style.top = (r.bottom + 8) + 'px';
    modal.style.right = Math.max(8, document.documentElement.clientWidth - r.right) + 'px';
    document.body.appendChild(modal);

    /* Cerrar al hacer clic fuera */
    function onOutside(e) {
      if (!modal.contains(e.target) && e.target !== anchor) {
        modal.remove();
        document.removeEventListener('click', onOutside);
      }
    }
    setTimeout(function () { document.addEventListener('click', onOutside); }, 0);
  }

  return { init };
})();

/* ── SAMPLE DATA ────────────────────────────────────────────── */
window.GT.SampleData = (function () {

  var GAMES = [
    { id:'g001', titulo:'Dark Souls III', portadaUrl:'', generos:['Soulslike','RPG'], desarrollador:'From Software', plataformas:['PC','PS4','Xbox One'], fechaLanzamiento:'2016-03-24', duracion:40, pendiente:false, descripcion:'' },
    { id:'g002', titulo:'A Way Out', portadaUrl:'', generos:['Acción Aventura'], desarrollador:'Hazelight Studios', plataformas:['PS4','PC','Xbox One'], fechaLanzamiento:'2018-03-23', duracion:6, pendiente:false, descripcion:'' },
    { id:'g003', titulo:'Alan Wake II', portadaUrl:'', generos:['Survival Horror'], desarrollador:'Remedy', plataformas:['PS5','PC','Xbox Series X'], fechaLanzamiento:'2023-10-27', duracion:24, pendiente:false, descripcion:'' },
    { id:'g004', titulo:'Arknights: Endfield', portadaUrl:'', generos:['RPG','Gacha'], desarrollador:'Hypergryph', plataformas:['PC'], fechaLanzamiento:'2025-01-16', duracion:138, pendiente:false, descripcion:'' },
    { id:'g005', titulo:'Red Dead Redemption', portadaUrl:'', generos:['Sandbox','Acción Aventura'], desarrollador:'Rockstar Games', plataformas:['PS5','PC'], fechaLanzamiento:'2010-10-26', duracion:20, pendiente:false, descripcion:'' },
    { id:'g006', titulo:'Wolfenstein II: The New Colossus', portadaUrl:'', generos:['FPS','Acción Aventura'], desarrollador:'MachineGames', plataformas:['PC','PS4','Xbox One'], fechaLanzamiento:'2017-10-27', duracion:12, pendiente:false, descripcion:'' },
    { id:'g007', titulo:'Returnal', portadaUrl:'', generos:['Acción','Roguelike/Roguelite'], desarrollador:'Housemarque', plataformas:['PS5','PC'], fechaLanzamiento:'2021-04-30', duracion:9, pendiente:false, descripcion:'' },
    { id:'g008', titulo:'Fallout New Vegas', portadaUrl:'', generos:['RPG'], desarrollador:'Obsidian Entertainment', plataformas:['PC'], fechaLanzamiento:'2010-10-19', duracion:15, pendiente:false, descripcion:'' },
    { id:'g009', titulo:'Mafia: The Old Country', portadaUrl:'', generos:['Acción Aventura'], desarrollador:'Hangar 13', plataformas:['PS5','PC','Xbox Series X'], fechaLanzamiento:'2025-08-08', duracion:16, pendiente:false, descripcion:'' },
    { id:'g010', titulo:'Resident Evil 7', portadaUrl:'', generos:['Survival Horror'], desarrollador:'Capcom', plataformas:['PC','PS5','Xbox Series X'], fechaLanzamiento:'2017-01-24', duracion:8, pendiente:false, descripcion:'' },
    { id:'g011', titulo:'Resident Evil 9: Requiem', portadaUrl:'', generos:['Survival Horror'], desarrollador:'Capcom', plataformas:['PS5','PC','Xbox Series X'], fechaLanzamiento:'2026-09-12', duracion:null, pendiente:false, descripcion:'' },
    { id:'g012', titulo:'Pragmata', portadaUrl:'', generos:['Acción'], desarrollador:'Capcom', plataformas:['PS5','PC','Xbox Series X'], fechaLanzamiento:'2026-07-17', duracion:null, pendiente:false, descripcion:'' },
    { id:'g013', titulo:'Mixtape', portadaUrl:'', generos:['Aventura','Indie'], desarrollador:'Annapurna Interactive', plataformas:['PS5','PC','Xbox Series X'], fechaLanzamiento:'2026-05-07', duracion:null, pendiente:false, descripcion:'' },
    { id:'g014', titulo:'Saros', portadaUrl:'', generos:['Acción','Roguelike/Roguelite'], desarrollador:'Housemarque', plataformas:['PS5'], fechaLanzamiento:'2026-04-30', duracion:null, pendiente:false, descripcion:'' },
    { id:'g015', titulo:'Cairn', portadaUrl:'', generos:['Aventura'], desarrollador:'Schilder Games', plataformas:['PC'], fechaLanzamiento:'2026-06-15', duracion:null, pendiente:false, descripcion:'' },
    { id:'g016', titulo:'Aphelion', portadaUrl:'', generos:['Acción'], desarrollador:'Kinetic Games', plataformas:['PS5','PC','Xbox Series X'], fechaLanzamiento:'2026-04-28', duracion:null, pendiente:false, descripcion:'' },
    { id:'g017', titulo:'Neverness to Everness', portadaUrl:'', generos:['RPG','Open World'], desarrollador:'Infold Games', plataformas:['PS5','PC','Xbox Series X'], fechaLanzamiento:'2026-04-29', duracion:null, pendiente:false, descripcion:'' },
    { id:'g018', titulo:'Subnautica 2', portadaUrl:'', generos:['Supervivencia','Aventura'], desarrollador:'Unknown Worlds', plataformas:['PC','Xbox Series X'], fechaLanzamiento:'2026-05-14', duracion:null, pendiente:false, descripcion:'' },
    { id:'g019', titulo:'Forza Horizon 6', portadaUrl:'', generos:['Carreras'], desarrollador:'Playground Games', plataformas:['PC','Xbox Series X','PS5'], fechaLanzamiento:'2026-05-19', duracion:null, pendiente:false, descripcion:'' },
    { id:'g020', titulo:'007 First Light', portadaUrl:'', generos:['Acción Aventura'], desarrollador:'IO Interactive', plataformas:['PS5','PC','Xbox Series X'], fechaLanzamiento:'2026-05-27', duracion:null, pendiente:false, descripcion:'' },
    { id:'g021', titulo:'Gambonanza', portadaUrl:'', generos:['Indie'], desarrollador:'Stormind Games', plataformas:['PC'], fechaLanzamiento:'2026-05-01', duracion:null, pendiente:false, descripcion:'' },
    { id:'g022', titulo:'Wax Heads', portadaUrl:'', generos:['Indie','Simulación'], desarrollador:'Indie Dev', plataformas:['PC'], fechaLanzamiento:'2026-05-05', duracion:null, pendiente:false, descripcion:'' },
    { id:'g023', titulo:'REANIMAL', portadaUrl:'', generos:['Acción','Terror'], desarrollador:'Studio REANIMAL', plataformas:['PS5','PC','Xbox Series X'], fechaLanzamiento:'2026-08-15', duracion:null, pendiente:false, descripcion:'' },
    { id:'g024', titulo:'Gears of War 2', portadaUrl:'', generos:['Shooter'], desarrollador:'Epic Games', plataformas:['Xbox 360','Xbox Series X'], fechaLanzamiento:'2008-11-07', duracion:8, pendiente:false, descripcion:'' },
    { id:'g025', titulo:'The Simpsons Hit & Run', portadaUrl:'', generos:['Sandbox'], desarrollador:'Radical Entertainment', plataformas:['PC'], fechaLanzamiento:'2003-09-16', duracion:8, pendiente:false, descripcion:'' },
    { id:'g026', titulo:'A Plague Tale: Requiem', portadaUrl:'', generos:['Acción Aventura'], desarrollador:'Asobo Studio', plataformas:['PS5','PC','Xbox Series X'], fechaLanzamiento:'2022-10-17', duracion:19, pendiente:false, descripcion:'' },
    { id:'g027', titulo:'Replaced', portadaUrl:'', generos:['Acción','Plataformas'], desarrollador:'Sad Cat Studios', plataformas:['PC','Xbox Series X'], fechaLanzamiento:'2026-05-21', duracion:null, pendiente:false, descripcion:'' },
    { id:'g028', titulo:'Crisol: Theater of Idols', portadaUrl:'', generos:['Aventura Gráfica'], desarrollador:'Crisol Studio', plataformas:['PC','PS5'], fechaLanzamiento:'2026-03-15', duracion:null, pendiente:false, descripcion:'' },
    { id:'g029', titulo:'Crimson Desert', portadaUrl:'', generos:['RPG','Open World'], desarrollador:'Pearl Abyss', plataformas:['PC','PS5','Xbox Series X'], fechaLanzamiento:'2026-12-01', duracion:null, pendiente:false, descripcion:'' },
    { id:'g030', titulo:'God of War: Sons of Sparta', portadaUrl:'', generos:['Acción Aventura'], desarrollador:'Santa Monica Studio', plataformas:['PS5'], fechaLanzamiento:'2026-11-01', duracion:null, pendiente:false, descripcion:'' },
    { id:'g031', titulo:'Yoshi and the Mysterious Book', portadaUrl:'', generos:['Plataformas'], desarrollador:'Nintendo', plataformas:['Nintendo Switch 2'], fechaLanzamiento:'2026-05-21', duracion:null, pendiente:false, descripcion:'' },
    { id:'g032', titulo:'Lego Batman: Legacy of the Dark Knight', portadaUrl:'', generos:['Acción','Plataformas'], desarrollador:'TT Games', plataformas:['PS5','PC','Xbox Series X','Nintendo Switch 2'], fechaLanzamiento:'2026-05-22', duracion:null, pendiente:false, descripcion:'' },
    { id:'g033', titulo:'The Elder Scrolls V: Skyrim', portadaUrl:'', generos:['RPG'], desarrollador:'Bethesda Softworks', plataformas:['PC'], fechaLanzamiento:'2011-11-11', duracion:100, pendiente:false, descripcion:'' },
    { id:'g034', titulo:'Donkey Kong Bananza', portadaUrl:'', generos:['Plataformas'], desarrollador:'Nintendo', plataformas:['Nintendo Switch 2'], fechaLanzamiento:'2025-07-17', duracion:null, pendiente:false, descripcion:'' },
    { id:'g035', titulo:'Sly Cooper', portadaUrl:'', generos:['Plataformas','Sigilo'], desarrollador:'Sucker Punch', plataformas:['PC'], fechaLanzamiento:'2002-09-23', duracion:7, pendiente:false, descripcion:'' }
  ];

  var REGISTRO = [
    { id:'r001', juegoId:'g005', jugador:'David', año:2026, mes:1, nota:8.40, estado:'Rejugado',  horas:20,  plataformaJugada:'PS5',           comentario:'' },
    { id:'r002', juegoId:'g006', jugador:'David', año:2026, mes:1, nota:8.00, estado:'Terminado', horas:12,  plataformaJugada:'PC',            comentario:'' },
    { id:'r003', juegoId:'g007', jugador:'David', año:2026, mes:1, nota:8.30, estado:'Terminado', horas:9,   plataformaJugada:'PS5',           comentario:'' },
    { id:'r004', juegoId:'g008', jugador:'David', año:2026, mes:1, nota:8.60, estado:'Rejugado',  horas:15,  plataformaJugada:'PC',            comentario:'' },
    { id:'r005', juegoId:'g024', jugador:'David', año:2026, mes:1, nota:7.10, estado:'Terminado', horas:8,   plataformaJugada:'Xbox Series X', comentario:'' },
    { id:'r006', juegoId:'g024', jugador:'Javi',  año:2026, mes:1, nota:7.10, estado:'Terminado', horas:8,   plataformaJugada:'Xbox Series X', comentario:'' },
    { id:'r007', juegoId:'g009', jugador:'Javi',  año:2026, mes:1, nota:7.90, estado:'Terminado', horas:16,  plataformaJugada:'PS5',           comentario:'' },
    { id:'r008', juegoId:'g001', jugador:'Javi',  año:2026, mes:1, nota:9.70, estado:'Rejugado',  horas:20,  plataformaJugada:'PC',            comentario:'' },
    { id:'r009', juegoId:'g001', jugador:'David', año:2026, mes:1, nota:9.40, estado:'Terminado', horas:20,  plataformaJugada:'PC',            comentario:'' },
    { id:'r010', juegoId:'g033', jugador:'David', año:2026, mes:1, nota:null, estado:'Retomar',   horas:null,plataformaJugada:'PC',            comentario:'' },
    { id:'r011', juegoId:'g004', jugador:'Javi',  año:2026, mes:1, nota:8.50, estado:'Jugado',    horas:138, plataformaJugada:'PC',            comentario:'' },
    { id:'r012', juegoId:'g010', jugador:'Javi',  año:2026, mes:1, nota:8.60, estado:'Terminado', horas:8,   plataformaJugada:'PC',            comentario:'' },
    { id:'r013', juegoId:'g034', jugador:'Javi',  año:2026, mes:2, nota:null, estado:'Retomar',   horas:null,plataformaJugada:'Nintendo Switch 2', comentario:'' },
    { id:'r014', juegoId:'g035', jugador:'David', año:2026, mes:2, nota:8.50, estado:'Terminado', horas:7,   plataformaJugada:'PC',            comentario:'' },
    { id:'r015', juegoId:'g034', jugador:'Mery',  año:2026, mes:2, nota:7.30, estado:'Terminado', horas:26,  plataformaJugada:'Nintendo Switch 2', comentario:'' },
    { id:'r016', juegoId:'g025', jugador:'David', año:2026, mes:2, nota:7.00, estado:'Terminado', horas:8,   plataformaJugada:'PC',            comentario:'' },
    { id:'r017', juegoId:'g011', jugador:'David', año:2026, mes:3, nota:9.45, estado:'Terminado', horas:18,  plataformaJugada:'PS5',           comentario:'' },
    { id:'r018', juegoId:'g012', jugador:'Javi',  año:2026, mes:3, nota:9.15, estado:'Terminado', horas:20,  plataformaJugada:'PS5',           comentario:'' },
    { id:'r019', juegoId:'g013', jugador:'David', año:2026, mes:3, nota:9.10, estado:'Terminado', horas:5,   plataformaJugada:'PS5',           comentario:'' },
    { id:'r020', juegoId:'g014', jugador:'Javi',  año:2026, mes:3, nota:8.90, estado:'Terminado', horas:12,  plataformaJugada:'PS5',           comentario:'' },
    { id:'r021', juegoId:'g015', jugador:'David', año:2026, mes:3, nota:8.75, estado:'Terminado', horas:10,  plataformaJugada:'PC',            comentario:'' },
    { id:'r022', juegoId:'g023', jugador:'Mery',  año:2026, mes:3, nota:8.75, estado:'Terminado', horas:14,  plataformaJugada:'PC',            comentario:'' },
    { id:'r023', juegoId:'g004', jugador:'David', año:2026, mes:3, nota:8.50, estado:'Jugando',   horas:80,  plataformaJugada:'PC',            comentario:'' },
    { id:'r024', juegoId:'g027', jugador:'Javi',  año:2026, mes:4, nota:8.50, estado:'Terminado', horas:15,  plataformaJugada:'Xbox Series X', comentario:'' },
    { id:'r025', juegoId:'g028', jugador:'Mery',  año:2026, mes:4, nota:8.45, estado:'Terminado', horas:8,   plataformaJugada:'PC',            comentario:'' },
    { id:'r026', juegoId:'g029', jugador:'David', año:2026, mes:4, nota:7.50, estado:'Jugando',   horas:30,  plataformaJugada:'PC',            comentario:'' },
    { id:'r027', juegoId:'g030', jugador:'Javi',  año:2026, mes:4, nota:6.50, estado:'Terminado', horas:22,  plataformaJugada:'PS5',           comentario:'' },
    { id:'r028', juegoId:'g026', jugador:'Mery',  año:2025, mes:6, nota:9.20, estado:'Terminado', horas:19,  plataformaJugada:'PS5',           comentario:'' },
    { id:'r029', juegoId:'g003', jugador:'David', año:2025, mes:5, nota:9.00, estado:'Terminado', horas:24,  plataformaJugada:'PC',            comentario:'' },
    { id:'r030', juegoId:'g002', jugador:'Javi',  año:2025, mes:4, nota:9.17, estado:'Terminado', horas:6,   plataformaJugada:'PC',            comentario:'' }
  ];

  function initialize() {
    var db = window.GT.db;
    // Check if data already exists in Firestore
    db.collection('biblioteca').limit(1).get().then(function (snap) {
      if (!snap.empty) return; // Already has data, skip
      var now  = new Date().toISOString();
      var batch = db.batch();
      GAMES.forEach(function (g) {
        var doc = Object.assign({}, g, { creadoEn: now });
        batch.set(db.collection('biblioteca').doc(g.id), doc);
      });
      REGISTRO.forEach(function (r) {
        var doc = Object.assign({}, r, { fechaRegistro: now });
        batch.set(db.collection('registro').doc(r.id), doc);
      });
      return batch.commit();
    }).then(function () {
      // Data initialized (or already existed)
    }).catch(function (err) {
      console.error('SampleData.initialize:', err);
    });
  }

  function reset() {
    var db = window.GT.db;
    // Delete all existing data then re-initialize
    Promise.all([
      db.collection('biblioteca').get(),
      db.collection('registro').get()
    ]).then(function (results) {
      var batch = db.batch();
      results[0].docs.forEach(function(d){ batch.delete(d.ref); });
      results[1].docs.forEach(function(d){ batch.delete(d.ref); });
      return batch.commit();
    }).then(function () {
      initialize();
      window.GT.Toast.show('Datos de demo restaurados ✓');
      setTimeout(function(){ location.reload(); }, 1200);
    }).catch(function (err) {
      console.error('SampleData.reset:', err);
      window.GT.Toast.show('Error al restaurar datos', 'error');
    });
  }

  return { initialize, reset };
})();

/* ── NIEVE DE DICIEMBRE ─────────────────────────────────────── */
function initSnow() {
  var _now = new Date(), _m = _now.getMonth(), _d = _now.getDate();
  if (!(_m === 11 || (_m === 0 && _d <= 7))) return; // Diciembre + hasta el 7 de enero (Reyes)

  var canvas = document.createElement('canvas');
  canvas.id = 'gtSnowCanvas';
  canvas.style.cssText =
    'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:8;';
  document.body.appendChild(canvas);

  var ctx = canvas.getContext('2d');
  var W = 0, H = 0;

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  function makeFlake(randomY) {
    var r = Math.random() * 2.8 + 0.8;
    return {
      x:     Math.random() * (W || 1200),
      y:     randomY ? Math.random() * (H || 800) : -(r + 2),
      r:     r,
      vy:    Math.random() * 1.1 + 0.35,
      vx:    (Math.random() - 0.5) * 0.5,
      wave:  Math.random() * Math.PI * 2,
      wSpeed: 0.007 + Math.random() * 0.013,
      alpha: Math.random() * 0.50 + 0.22
    };
  }

  var count = Math.min(Math.max(Math.floor((W || 1200) / 11), 60), 130);
  var flakes = Array.from({ length: count }, function () { return makeFlake(true); });

  function frame() {
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < flakes.length; i++) {
      var f = flakes[i];
      f.wave += f.wSpeed;
      f.x    += f.vx + Math.sin(f.wave) * 0.45;
      f.y    += f.vy;
      if (f.x < -f.r)    f.x = W + f.r;
      if (f.x > W + f.r) f.x = -f.r;
      if (f.y > H + f.r) { flakes[i] = makeFlake(false); continue; }
      ctx.globalAlpha = f.alpha;
      ctx.fillStyle   = '#e8f4ff';
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }
  frame();
}

/* ── BOOT ───────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', function () {
  try { window.GT.Nav.init(); }            catch(e){}
  try { window.GT.SampleData.initialize(); } catch(e){}
  try { window.GT.FirestoreSync.start(); } catch(e){}
  try { initSnow(); }                      catch(e){}
});
