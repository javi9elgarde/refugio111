/* ============================================================
   GAMETRACKER — Biblioteca Page
   ============================================================ */
(function () {
  'use strict';

  var Utils      = window.GT.Utils;
  var Biblioteca = window.GT.Biblioteca;
  var Registro   = window.GT.Registro;
  var Toast      = window.GT.Toast;
  var Filtros    = window.GT.Filtros;
  var Creditos   = window.GT.Creditos;
  var EMBED      = document.documentElement.classList.contains('gt-embed'); // formulario de edición dentro de otra página

  var GENRES_PRESET = ['Acción','Acción Aventura','Aventura','Aventura Gráfica','Carreras',
    'Cooperativo','Estrategia','FPS','Gacha','Gestión','Hack and Slash','Indie','Metroidvania',
    'Plataformas','Puzzle','RPG','Roguelike/Roguelite','Sandbox','Shooter','Sigilo',
    'Simulación','Soulslike','Supervivencia','Terror'];

  var PLATFORMS = ['PC','PS5','PS4','PS3','Xbox Series X','Xbox One','Xbox 360',
    'Nintendo Switch 2','Nintendo Switch','PS2'];
  // solo salen en el formulario si el juego ya las trae (de IGDB o de antes): así la lista normal sigue corta

  // Logos de sagas — clave normalizada (sin distinción mayúsculas ni tipo de apóstrofe)
  var SAGA_LOGOS_RAW = {
    "assassin's creed": 'Assassins-Creed-Logo.png'
    // Añadir más sagas: "the last of us": 'TLoU-Logo.png', etc.
  };

  // Normaliza un nombre de saga para comparación (minúsculas + apóstrofes uniformes)
  function normSaga(s) {
    return (s || '').toLowerCase().replace(/[‘’ʼ`´]/g, "'").trim();
  }

  function getSagaLogo(saga) {
    if (!saga) return '';
    return SAGA_LOGOS_RAW[normSaga(saga)] || '';
  }

  var state = { search:'', jugador:'All', editId: null, detailId: null, detailFace: 'front', esperados: false };
  var selectedGeneros    = [];
  var selectedPlataformas = [];
  var coverPreview = null;
  var _alphaObserver = null;
  var _activeAlpha   = '';
  var _alphaAvail    = [];
  var _brokenCovers  = {}; // id → URL que falló al cargar (se ignora si la portada cambia)
  var _skipAnim      = false; // true mientras repinta un cambio remoto/de datos: sin re-animar todas las tarjetas

  /* ── DATE HELPERS ───────────────────────────────────────── */
  function populateDateSelects() {
    var dSel = document.getElementById('fFechaDia');
    var ySel = document.getElementById('fFechaAno');
    if (!dSel || !ySel) return;
    var days = '<option value="">DD</option>';
    for (var d = 1; d <= 31; d++) days += '<option value="' + String(d).padStart(2,'0') + '">' + d + '</option>';
    dSel.innerHTML = days;
    var currentYear = new Date().getFullYear();
    var years = '<option value="">Año</option>';
    for (var y = currentYear + 3; y >= 1958; y--) years += '<option value="' + y + '">' + y + '</option>';
    ySel.innerHTML = years;
  }

  // Parse "YYYY-MM-DD" or "YYYY-MM" or "YYYY" to set the selects
  function setDateSelects(isoDate) {
    var d = document.getElementById('fFechaDia');
    var m = document.getElementById('fFechaMes');
    var y = document.getElementById('fFechaAno');
    if (!isoDate) { if(d) d.value=''; if(m) m.value=''; if(y) y.value=''; return; }
    var parts = String(isoDate).split('-');
    if (y) y.value = parts[0] || '';
    if (m) m.value = parts[1] ? parts[1].padStart(2,'0') : '';
    if (d) d.value = parts[2] ? parts[2].padStart(2,'0') : '';
  }

  // Build "YYYY-MM-DD" from the three selects (returns '' if no year)
  function getDateFromSelects() {
    var d = document.getElementById('fFechaDia');
    var m = document.getElementById('fFechaMes');
    var y = document.getElementById('fFechaAno');
    var yv = y ? y.value : '';
    var mv = m ? m.value : '';
    var dv = d ? d.value : '';
    if (!yv) return '';
    if (!mv) return yv;
    if (!dv) return yv + '-' + mv;
    return yv + '-' + mv + '-' + dv;
  }

  /* ── HYPE SELECTOR ──────────────────────────────────────── */
  function initHypeSelector() {
    var sel = document.getElementById('fHypeSelector');
    if (!sel) return;
    sel.querySelectorAll('.hype-btn').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var val = parseInt(this.dataset.hype);
        var cur = parseInt(sel.dataset.val) || 0;
        // click same level → deselect (set to 0)
        var newVal = (val === cur) ? 0 : val;
        setHypeSelector(newVal);
      });
    });
  }

  function setHypeSelector(val) {
    var sel = document.getElementById('fHypeSelector');
    if (!sel) return;
    sel.dataset.val = val;
    sel.querySelectorAll('.hype-btn').forEach(function(btn) {
      var bv = parseInt(btn.dataset.hype);
      btn.classList.toggle('active', bv <= val);
    });
  }

  function getHypeValue() {
    var sel = document.getElementById('fHypeSelector');
    return sel ? parseInt(sel.dataset.val) || 0 : 0;
  }

  // Muestra u oculta el selector de Hype según si el juego ya ha salido
  function updateHypeFormVisibility() {
    var grp = document.getElementById('fHypeGroup');
    if (!grp) return;
    var today = new Date().toISOString().slice(0, 10);
    var date  = getDateFromSelects();
    var released = !!(date && date <= today);
    grp.style.display = released ? 'none' : '';
  }

  /* ── SAGA SUGGESTIONS ───────────────────────────────────── */
  function populateSagaSuggestions() {
    var seen = {}, sagas = [];
    Biblioteca.getAll().forEach(function(g) {
      if (g.saga && !seen[g.saga]) { seen[g.saga] = true; sagas.push(g.saga); }
    });
    sagas.sort(function(a,b){ return a.localeCompare(b,'es'); });
    var dl = document.getElementById('sagaSuggestions');
    if (dl) dl.innerHTML = sagas.map(function(s){ return '<option value="' + Utils.escapeHtml(s) + '">'; }).join('');
  }

  var ALL_ALPHA = ['#','A','B','C','D','E','F','G','H','I','J','K','L','M',
                   'N','Ñ','O','P','Q','R','S','T','U','V','W','X','Y','Z'];

  /* ── BUSCADORES (IGDB / RAWG) ─────────────────────────── */
  var SEARCH_SOURCES = {
    igdb: { name: 'IGDB', btn: 'btnIgdbSearch', mod: function() { return window.GT.Igdb; } },
    rawg: { name: 'RAWG', btn: 'btnRawgSearch', mod: function() { return window.GT.Rawg; } }
  };
  var SEARCH_ICON = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" width="13" height="13"><circle cx="9" cy="9" r="6"/><path d="m16 16-3.5-3.5"/></svg> Autorrellenar con ';
  var searchHits = [];

  function setSearchBusy(busyKey) {
    Object.keys(SEARCH_SOURCES).forEach(function(k) {
      var btn = document.getElementById(SEARCH_SOURCES[k].btn);
      btn.disabled  = !!busyKey;
      btn.innerHTML = k === busyKey ? '⏳ Buscando...' : SEARCH_ICON + SEARCH_SOURCES[k].name;
    });
  }

  function runSearch(key) {
    var src = SEARCH_SOURCES[key];
    var titulo = document.getElementById('fTitulo').value.trim();
    if (!titulo) { Toast.show('Escribe el título del juego primero', 'error'); return; }
    var resultsEl = document.getElementById('rawgResults');
    setSearchBusy(key);
    resultsEl.style.display = 'none';
    src.mod().lookup(titulo, 8, true)
      .then(function(hits) {
        setSearchBusy(null);
        hits = hits.filter(function(h) { return h.thumb; });
        if (!hits.length) {
          Toast.show('Sin resultados con imagen en ' + src.name, 'error');
          return;
        }
        searchHits = hits;
        resultsEl.innerHTML = '<div class="rawg-grid">' +
          hits.map(function(h, i) {
            return '<div class="rawg-result" onclick="window.GT_Bib.pickHit(' + i + ')">' +
              '<div class="rawg-result__img"><img src="' + Utils.escapeHtml(h.thumb) + '" loading="lazy" alt=""></div>' +
              '<div class="rawg-result__name">' + Utils.escapeHtml(h.name) + '</div>' +
              (h.year ? '<div class="rawg-result__year">' + h.year + '</div>' : '') +
            '</div>';
          }).join('') +
        '</div>';
        resultsEl.style.display = '';
      })
      .catch(function() {
        setSearchBusy(null);
        Toast.show('Error al conectar con ' + src.name + (key === 'igdb' ? ' — prueba con RAWG' : ''), 'error');
      });
  }

  function addUnique(list, v) { if (v && list.indexOf(v) === -1) list.push(v); }

  function fillForm(d) {
    if (d.titulo) document.getElementById('fTitulo').value = d.titulo;
    if (d.portadaUrl) {
      document.getElementById('fPortada').value = d.portadaUrl;
      if (coverPreview) coverPreview.update(d.portadaUrl, document.getElementById('fPortadaPos').value || 'center top');
    }
    if (d.desarrollador) document.getElementById('fDesarrollador').value = d.desarrollador;
    if (d.fechaLanzamiento) { setDateSelects(d.fechaLanzamiento); updateHypeFormVisibility(); }
    if (d.duracion && !document.getElementById('fDuracion').value) document.getElementById('fDuracion').value = d.duracion;
    if (d.saga && !document.getElementById('fSaga').value) document.getElementById('fSaga').value = d.saga;
    d.generos.forEach(function(x) { addUnique(selectedGeneros, x); });
    d.plataformas.forEach(function(x) { addUnique(selectedPlataformas, x); });
    renderGeneroChips();
    renderPlataformaChips();
    verVersion();
  }

  function pickHit(i) {
    var h = searchHits[i];
    if (!h) return;
    document.getElementById('rawgResults').style.display = 'none';
    h.load().then(function(d) {
      fillForm(d);
      var tit = document.getElementById('fTitulo').value, abierto = state.editId;
      if (!Object.keys(_cred).length) Creditos.lookup(d.titulo || tit, d.fechaLanzamiento, d.desarrollador).then(function (c) {
        if (!c || document.getElementById('fTitulo').value !== tit || state.editId !== abierto || document.getElementById('fDireccion').value) return;
        ponCreditos(c, c); _credNuevo = true;
      }).catch(function () { /* sin Wikipedia se rellena a mano */ });
      Toast.show('Datos rellenados desde ' + h.source + ' ✓');
    });
  }

  /* Desde el Archivo: se abre el formulario, se busca el juego en IGDB y se rellena solo. Guardar, lo hace quien mira. */
  function autorrellenar(q, s, y, c) {
    openAdd();
    document.getElementById('fTitulo').value = q[q.length - 1];
    if (y) setDateSelects(y);
    var titulo = document.getElementById('fTitulo').value, i = 0, nombres = q; // en IGDB unos pocos solo salen por su nombre americano o por sus siglas (s)
    if (s) q = [s].concat(q);
    function mia(h) { return c ? h.cover.indexOf('/' + c + '.') >= 0 : false; }
    function parecida(h) { return Math.abs(parseInt(h.year, 10) - y) <= 1 && suyo(h.name); }
    function suyo(t) { return nombres.some(function (n) { return window.GT_CoopMatch.score(n, t) === 1; }); }
    setSearchBusy('igdb');
    (function busca(vistos) {
      if (i >= q.length) return Promise.resolve(vistos);
      return window.GT.Igdb.lookup(q[i++], 20).then(function (hits) {
        vistos = vistos.concat(hits);
        return hits.some(mia) ? vistos : busca(vistos);
      });
    })([]).then(function (hits) {
      setSearchBusy(null);
      if (state.editId || document.getElementById('fTitulo').value !== titulo) return; // ya lo están rellenando a mano
      var h = hits.filter(mia)[0] || hits.filter(parecida)[0];
      if (!h) { Toast.show('No lo encuentro solo en IGDB: prueba con el botón de autorrellenar', 'error'); return; }
      searchHits = [Object.assign({}, h, { load: function () { return h.load().then(function (d) { if (!suyo(d.titulo)) d.titulo = titulo; return d; }); } })];
      pickHit(0);
    }).catch(function () { setSearchBusy(null); Toast.show('IGDB no responde: rellénalo a mano o prueba con RAWG', 'error'); });
  }

  function safe(fn, name) {
    try { fn(); } catch(e) { console.warn('biblioteca.js ' + name + ':', e); }
  }

  /* ── RENDER CARD ────────────────────────────────────────── */
  var POCOS = 50; // hasta cuántos juegos filtrados salen seguidos, por fecha
  /* ── VERSIONES EN LAS CARÁTULAS ──
     El original lleva un «+» con las demás (al pasar el ratón o al tocarlo). Los remasters y remakes dicen qué son y llevan al original. */
  function marcaVersion(g) {
    var V = window.GT.Versiones, n = V.otras(g).length, e = Utils.escapeHtml;
    if (n) return '<button type="button" class="game-card__mas" data-mas="' + e(g.id) + '" aria-expanded="false" aria-label="' + (n === 1 ? 'Tiene otra versión' : 'Tiene otras ' + n + ' versiones') + '">+' + n + '</button>';
    var o = V.original(g); if (!o) return '';
    return '<button type="button" class="game-card__ori" data-ori="' + e(o.id) + '" title="Ir al original, ' + e(o.titulo) + '">' + V.NOMBRE[V.de(g).t] + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg></button>';
  }
  var verPop = null, verT = 0;
  function cierraVer() { clearTimeout(verT); if (!verPop) return; verPop.de.setAttribute('aria-expanded', 'false'); verPop.el.remove(); verPop = null; }
  function abreVer(b) {
    if (verPop && verPop.de === b) { clearTimeout(verT); return; } cierraVer();
    var V = window.GT.Versiones, e = Utils.escapeHtml, g = Biblioteca.getById(b.dataset.mas), d = document.createElement('div'), r = b.getBoundingClientRect();
    d.className = 'ver-pop'; d.innerHTML = '<b>También salió como</b>' + V.otras(g).map(function (x) {
      var n = Registro.getNotaMedia(x.g.id), q = ['David', 'Javi', 'Mery'].filter(function (p) { return V.registros(x, p).length; });
      return '<button type="button" data-id="' + e(x.g.id) + '">' + (x.g.portadaUrl ? '<img src="' + e(Utils.thumb(x.g.portadaUrl)) + '" alt="" onerror="this.style.visibility=\'hidden\'">' : '<i></i>') +
        '<span><strong>' + e(x.g.titulo) + '</strong><small>' + V.NOMBRE[x.v] + (x.y ? ', ' + x.y : '') + '</small></span><span class="ver-pop__q">' + q.map(function (p) { return '<img src="cara_' + p.toLowerCase() + '.png" alt="' + p + '" title="' + p + '">'; }).join('') + (n !== null ? '<em>' + Utils.formatScore(n) + '</em>' : '') + '</span></button>';
    }).join('');
    b.closest('.game-card').insertAdjacentElement('afterend', d); // junto a su carátula, para que el tabulador siga por aquí
    d.style.left = Math.max(10, Math.min(innerWidth - d.offsetWidth - 10, r.right - d.offsetWidth + 6)) + 'px';
    d.style.top = (r.bottom + 6 + d.offsetHeight > innerHeight - 80 ? Math.max(10, r.top - d.offsetHeight - 6) : r.bottom + 6) + 'px';
    b.setAttribute('aria-expanded', 'true'); verPop = { el: d, de: b };
    d.onclick = function (ev) { var x = ev.target.closest('[data-id]'); if (!x) return; ev.stopPropagation(); cierraVer(); openDetail(x.dataset.id); };
    d.onpointerenter = function () { clearTimeout(verT); };
    d.onpointerleave = function (ev) { if (ev.pointerType === 'mouse') verT = setTimeout(cierraVer, 250); };
  }
  function escuchaVer() {
    var gr = document.getElementById('gameGrid'); if (!gr) return;
    gr.addEventListener('click', function (ev) { // antes que el clic de la carátula, que abriría su ficha
      var b = ev.target.closest('[data-mas],[data-ori]'); if (!b) return; ev.stopPropagation();
      if (b.dataset.ori) return openDetail(b.dataset.ori);
      if (verPop && verPop.de === b && verPop.fijo) cierraVer(); else { abreVer(b); verPop.fijo = true; }
    }, true);
    gr.addEventListener('pointerover', function (ev) { var b = ev.pointerType === 'mouse' && ev.target.closest('[data-mas]'); if (b) abreVer(b); });
    gr.addEventListener('pointerout', function (ev) { if (ev.pointerType === 'mouse' && ev.target.closest('[data-mas]')) { clearTimeout(verT); verT = setTimeout(cierraVer, 250); } });
    document.addEventListener('click', function (ev) { if (verPop && !ev.target.closest('.ver-pop,[data-mas]')) cierraVer(); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && verPop) { var b = verPop.de; cierraVer(); b.focus(); } });
    window.addEventListener('scroll', cierraVer, { passive: true });
  }

  function renderCard(game, conAnio) {
    var notaMedia = Registro.getNotaMedia(game.id);
    var sc = Utils.scoreColor(notaMedia);
    var objPos = Utils.escapeHtml(game.portadaPos || 'center top');

    var coverContent = game.portadaUrl
      ? '<img src="' + Utils.escapeHtml(Utils.thumb(game.portadaUrl)) + '" alt="" loading="lazy" style="object-position:' + objPos + '" onerror="this.style.display=\'none\';this.parentElement.querySelector(\'.game-card__ph\').style.display=\'flex\';window.GT_Bib.coverFailed(\'' + game.id + '\')">' +
        '<div class="game-card__ph" style="display:none"><span class="game-card__ph-letter">' + Utils.escapeHtml(game.titulo.charAt(0)) + '</span></div>'
      : '<div class="game-card__ph"><span class="game-card__ph-letter">' + Utils.escapeHtml(game.titulo.charAt(0)) + '</span></div>';

    var pendPor = game.pendientePor || (game.pendiente ? ['?'] : []);
    var pendDots = pendPor.length
      ? '<div class="game-card__pend-dot">' + pendPor.map(function(p) {
          var color = p === 'David' ? 'var(--player-david)' : p === 'Javi' ? 'var(--player-javi)' : p === 'Mery' ? 'var(--player-mery)' : '#888';
          return '<span style="background:' + color + '" title="⏳ ' + Utils.escapeHtml(p) + '"></span>';
        }).join('') + '</div>'
      : '';

    var today = new Date().toISOString().slice(0, 10);
    var hasDur = game.duracion !== null && game.duracion !== undefined && game.duracion !== '' && parseFloat(game.duracion) > 0;
    var isFuture = game.fechaLanzamiento && game.fechaLanzamiento > today;
    var isReleasedNoDur = !hasDur && game.fechaLanzamiento && game.fechaLanzamiento <= today;
    var off = Utils.apagado(game), inEA = !off && Utils.inEarlyAccess(game, today);
    // Próximamente automático: cualquier juego sin duración con fecha futura O sin fecha (en Early Access ya se juega)
    var showProx = !off && !hasDur && !inEA && (isFuture || !game.fechaLanzamiento);
    var noDateProx = !hasDur && !game.fechaLanzamiento;

    var durStr = hasDur ? '⏱ ' + Utils.formatDuracion(game.duracion, true) : '';
    var proxClass = 'game-card__prox' + (noDateProx ? ' game-card__prox--nofecha' : '');
    var proxRibbon = showProx ? '<div class="' + proxClass + '">PRÓXIMAMENTE</div>' : '';
    var eaBadge    = inEA ? '<div class="game-card__ea' + (showProx ? ' game-card__ea--above' : '') + '">⚡ EARLY ACCESS</div>' : off ? '<div class="game-card__ea game-card__off">JUEGO CERRADO</div>' : '';

    // Derecha del meta row: nota si está disponible, fueguitos de hype si no ha salido
    var hypeVal = showProx ? (parseInt(game.hype) || 0) : 0;
    var metaRight = notaMedia !== null
      ? '<span class="game-card__score-inline" style="color:' + sc + '">' + Utils.formatScore(notaMedia) + '</span>'
      : (hypeVal > 0
          ? (function() {
              var f = '';
              for (var fi = 1; fi <= 5; fi++) f += '<span' + (fi > hypeVal ? ' class="dim"' : '') + '>🔥</span>';
              return '<span class="game-card__hype-meta">' + f + '</span>';
            }())
          : '');

    var metaLeft = hasDur
      ? (durStr ? '<span class="game-card__dur">' + durStr + '</span>' : '<span></span>')
      : (isReleasedNoDur
          ? '<span class="game-card__dur game-card__dur--missing">⏱ ~0h</span>'
          : (game.fechaLanzamiento
              ? '<span class="game-card__prox-date">' + (inEA ? '🚀 1.0 · ' : '📅 ') + window.GT.Ficha.fecha(game.fechaLanzamiento) + '</span>'
              : '<span class="game-card__no-date">Sin fecha</span>'));

    // Saga: texto oculto que aparece en el hover de la portada
    var sagaHtml = '';

    return '<div class="game-card' + (off ? ' is-off' : '') + (isReleasedNoDur ? ' game-card--nodur' : '') + '" data-id="' + game.id + '">' +
      '<div class="game-card__cover">' +
        coverContent + pendDots + proxRibbon + eaBadge + marcaVersion(game) +
        '<div class="game-card__overlay"></div>' +
        (game.saga
          ? '<div class="game-card__saga-overlay">' +
              '<span class="game-card__saga-hover-label">SAGA</span>' +
              '<span class="game-card__saga-hover-name">' + Utils.escapeHtml(game.saga.toUpperCase()) + '</span>' +
            '</div>'
          : '') +
      '</div>' +
      '<div class="game-card__body">' +
        '<div class="game-card__title" title="' + Utils.escapeHtml(game.titulo) + '">' + Utils.escapeHtml(game.titulo) + '</div>' +
        sagaHtml +
        '<div class="game-card__dev">' + (conAnio && game.fechaLanzamiento ? '<b>' + game.fechaLanzamiento.slice(0, 4) + '</b> · ' : '') + Utils.escapeHtml(window.GT.Estudios.de(game).join(', ')) + '</div>' +
        '<div class="game-card__meta">' +
          metaLeft +
          metaRight +
        '</div>' +
      '</div>' +
    '</div>';
  }

  /* ── NOTICE: juegos lanzados sin duración / sin portada ─── */
  function renderNoduNotice() {
    var el = document.getElementById('noduNotice');
    if (!el) return;
    var today = new Date().toISOString().slice(0, 10);
    var all = Biblioteca.getAll();

    var noDur = all.filter(function(g) {
      var hasDur = g.duracion !== null && g.duracion !== undefined && g.duracion !== '' && parseFloat(g.duracion) > 0;
      return !hasDur && g.fechaLanzamiento && g.fechaLanzamiento <= today;
    });
    var noCover = all.filter(function(g) {
      return !g.portadaUrl || g.portadaUrl.trim() === '';
    });

    var brokenCover = all.filter(function(g) {
      return g.portadaUrl && _brokenCovers[g.id] === g.portadaUrl;
    });

    if (!noDur.length && !noCover.length && !brokenCover.length) { el.innerHTML = ''; return; }

    function chips(games) {
      return games.map(function(g) {
        return '<span class="nodur-notice__chip" onclick="window.GT_Bib.goToGame(\'' + g.id + '\')">' +
          Utils.escapeHtml(g.titulo) + '</span>';
      }).join('');
    }

    var html = '';
    if (noDur.length) {
      html +=
        '<div class="nodur-notice">' +
          '<div class="nodur-notice__header">' +
            '<span class="nodur-notice__icon">⚠️</span>' +
            '<strong class="nodur-notice__count">' + noDur.length + ' juego' + (noDur.length !== 1 ? 's' : '') + '</strong>' +
            '<span class="nodur-notice__label"> ya lanzado' + (noDur.length !== 1 ? 's' : '') + ' sin duración — pincha para ir al juego:</span>' +
          '</div>' +
          '<div class="nodur-notice__chips">' + chips(noDur) + '</div>' +
        '</div>';
    }
    if (noCover.length) {
      html +=
        '<div class="nodur-notice nodur-notice--cover">' +
          '<div class="nodur-notice__header">' +
            '<span class="nodur-notice__icon">🖼️</span>' +
            '<strong class="nodur-notice__count nodur-notice__count--cover">' + noCover.length + ' juego' + (noCover.length !== 1 ? 's' : '') + '</strong>' +
            '<span class="nodur-notice__label"> sin portada — pincha para añadirla:</span>' +
          '</div>' +
          '<div class="nodur-notice__chips">' + chips(noCover) + '</div>' +
        '</div>';
    }
    if (brokenCover.length) {
      html +=
        '<div class="nodur-notice nodur-notice--cover">' +
          '<div class="nodur-notice__header">' +
            '<span class="nodur-notice__icon">🖼️</span>' +
            '<strong class="nodur-notice__count nodur-notice__count--cover">' + brokenCover.length + ' juego' + (brokenCover.length !== 1 ? 's' : '') + '</strong>' +
            '<span class="nodur-notice__label"> con la portada rota (la imagen ya no carga) — pincha para cambiarla:</span>' +
          '</div>' +
          '<div class="nodur-notice__chips">' + chips(brokenCover) + '</div>' +
        '</div>';
    }
    el.innerHTML = html;
  }

  // shortcut: solo detecta portadas rotas de las tarjetas que ya se han cargado (lazy-load), no comprueba las 600+ de golpe
  var _coverTimer = null;
  function coverFailed(id) {
    var g = Biblioteca.getById(id);
    if (!g || !g.portadaUrl || _brokenCovers[id] === g.portadaUrl) return;
    _brokenCovers[id] = g.portadaUrl;
    clearTimeout(_coverTimer);
    _coverTimer = setTimeout(renderNoduNotice, 300); // agrupa los fallos que llegan seguidos
  }

  // buscador, jugador, esperados y filtros, todo a cero
  function quitarTodo() {
    state.search = ''; state.jugador = 'All'; state.esperados = false;
    document.getElementById('searchInput').value = '';
    var ar = document.querySelector('#bibPlayerCards input[value="All"]'); if (ar) ar.checked = true;
    document.getElementById('btnEsperados').classList.remove('active');
    Filtros.clear(true);
  }

  function goToGame(id) {
    // Reset all filters so the card is guaranteed to be in the DOM
    var needsRerender = state.search || Filtros.count() || state.jugador !== 'All' || state.esperados;
    if (needsRerender) {
      quitarTodo();
      renderGrid();
    }
    // Wait one frame for the DOM to update before scrolling
    requestAnimationFrame(function() {
      var card = document.querySelector('.game-card[data-id="' + id + '"]');
      if (card) {
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        card.classList.add('game-card--highlight');
        setTimeout(function() { card.classList.remove('game-card--highlight'); }, 1800);
      }
      openDetail(id);
    });
  }

  // lo que hay antes de los filtros: buscador, jugador y «Juegos esperados»
  function baseGames() {
    var games = Biblioteca.search(state.search);
    if (state.jugador !== 'All') {
      var pk = state.jugador, playedSet = {};
      Registro.filter({ jugador: pk }).forEach(function(r) { playedSet[r.juegoId] = true; });
      games = games.filter(function(g) { return playedSet[g.id] || (g.pendientePor || []).indexOf(pk) !== -1; });
    }
    if (state.esperados) {
      var hoy = new Date().toISOString().slice(0, 10);
      games = games.filter(function(g) {
        var hasDur = g.duracion !== null && g.duracion !== undefined && g.duracion !== '' && parseFloat(g.duracion) > 0;
        return !hasDur && (!g.fechaLanzamiento || g.fechaLanzamiento > hoy);
      });
    }
    return games;
  }

  /* ── RENDER GRID ────────────────────────────────────────── */
  function renderGrid() {
    var animate = !_skipAnim;
    var games = Filtros.apply(baseGames());

    var grid    = document.getElementById('gameGrid');
    var empty   = document.getElementById('emptyState');
    var countEl  = document.getElementById('libCount');
    var heroSub  = document.getElementById('libCountHero');

    /* ── MODO JUEGOS ESPERADOS ─────────────────────────────── */
    if (state.esperados) {
      var esperadosList = games;
      // Sort: hype desc, luego fecha asc (próximos primero, sin fecha al final)
      esperadosList.sort(function(a, b) {
        var ha = parseInt(a.hype) || 0;
        var hb = parseInt(b.hype) || 0;
        if (hb !== ha) return hb - ha;
        var da = a.fechaLanzamiento || '9999-12-31';
        var db = b.fechaLanzamiento || '9999-12-31';
        return da.localeCompare(db);
      });

      countEl.textContent = esperadosList.length + ' juego' + (esperadosList.length !== 1 ? 's' : '') + ' esperados';

      if (!esperadosList.length) {
        grid.innerHTML = '';
        empty.classList.remove('hidden');
        updateAlphaAvailable([]);
        renderNoduNotice();
        return;
      }
      empty.classList.add('hidden');
      updateAlphaAvailable([]); // Sin barra alfabética en este modo

      // Agrupar por nivel de hype para dar contexto visual
      var HYPE_LABELS = {
        5: '🔥🔥🔥🔥🔥 Hype Máximo',
        4: '🔥🔥🔥🔥 Muy Esperado',
        3: '🔥🔥🔥 Esperado',
        2: '🔥🔥 Algo de Hype',
        1: '🔥 Poco Hype',
        0: '— Sin Hype'
      };
      var hypeGroups = {}, hypeOrder = [];
      esperadosList.forEach(function(g) {
        var h = Math.min(5, Math.max(0, parseInt(g.hype) || 0));
        if (!hypeGroups[h]) { hypeGroups[h] = []; hypeOrder.push(h); }
        hypeGroups[h].push(g);
      });
      // hypeOrder es ya único porque solo añadimos si no existe
      hypeOrder = hypeOrder.filter(function(h, i, arr) { return arr.indexOf(h) === i; });
      hypeOrder.sort(function(a, b) { return b - a; }); // desc

      var html = '';
      hypeOrder.forEach(function(h) {
        html += '<div class="bib-hype-header">' + HYPE_LABELS[h] + '</div>';
        hypeGroups[h].forEach(function(g) { html += renderCard(g); });
      });
      grid.innerHTML = html;

      if (animate) requestAnimationFrame(function() {
        grid.querySelectorAll('.game-card').forEach(function(card, i) {
          card.style.animationDelay = Math.min(i * 0.025, 0.5) + 's';
          card.classList.add('card-appear');
        });
      });
      grid.querySelectorAll('.game-card').forEach(function(card) {
        card.addEventListener('click', function() { window.GT_Bib.openDetail(this.dataset.id); });
      });
      renderNoduNotice();
      return; // ← no continuar con el renderizado normal
    }
    /* ─────────────────────────────────────────────────────── */

    var countTxt = games.length + ' juego' + (games.length !== 1 ? 's' : '') + (Filtros.count() || state.search ? ' con lo que has elegido' : ' en la biblioteca');
    countEl.textContent = countTxt;
    if (heroSub) heroSub.textContent = Filtros.count() || state.search ? countTxt : 'Sistema de archivos del Refugio · ' + games.length + ' juegos registrados';

    if (!games.length) {
      grid.innerHTML = '';
      empty.classList.remove('hidden');
      updateAlphaAvailable([]);
      renderNoduNotice();
      return;
    }
    empty.classList.add('hidden');

    // Sort: A-Z por saga (primeras 2 palabras), dentro de la misma saga por fecha
    function sagaPrefix(titulo) {
      return (titulo || '').toLowerCase().trim()
        .replace(/[:\-–—\/]/g, ' ').replace(/\s+/g, ' ').trim()
        .split(/\s+/).slice(0, 2).join(' ');
    }
    games.sort(function(a, b) {
      // Si ambos juegos son de la misma saga → ordenar siempre por fecha
      if (a.saga && b.saga && a.saga.trim() === b.saga.trim()) {
        var da = a.fechaLanzamiento || '9999-12-31';
        var db = b.fechaLanzamiento || '9999-12-31';
        return da.localeCompare(db);
      }
      var pa = sagaPrefix(a.titulo);
      var pb = sagaPrefix(b.titulo);
      var cmp = pa.localeCompare(pb, 'es', { sensitivity: 'base' });
      if (cmp !== 0) return cmp;
      var da = a.fechaLanzamiento || '9999-12-31';
      var db = b.fechaLanzamiento || '9999-12-31';
      return da.localeCompare(db);
    });

    // con algo elegido y pocos resultados no hay abecedario: todos seguidos, del primero que salió al último (sin fecha, al final)
    var corta = games.length <= POCOS && (Filtros.count() || state.search || state.jugador !== 'All');
    if (corta) games.sort(function(a, b) {
      return (a.fechaLanzamiento || '9999').localeCompare(b.fechaLanzamiento || '9999') || a.titulo.localeCompare(b.titulo, 'es');
    });

    // Group by first letter (numbers → '#')
    var groups = {}, letters = [];
    games.forEach(function(game) {
      var ch = game.titulo.trim().charAt(0).toUpperCase();
      var letter = /^[A-ZÁÉÍÓÚÑÜ]/.test(ch) ? ch : '#';
      if (!groups[letter]) { groups[letter] = []; letters.push(letter); }
      groups[letter].push(game);
    });
    // '#' always last
    var sortedLetters = letters.filter(function(l) { return l !== '#'; }).sort(function(a, b) {
      return a.localeCompare(b, 'es');
    });
    if (groups['#']) sortedLetters.push('#');

    updateAlphaAvailable(corta ? [] : sortedLetters);

    var html = '';
    html = Filtros.cartel(games);
    if (corta) html += '<div class="letter-header"><span>Por fecha de lanzamiento</span><small>' + games.length + (games.length === 1 ? ' título' : ' títulos') + '</small></div>' + games.map(function(g) { return renderCard(g, true); }).join('');
    else sortedLetters.forEach(function(letter) {
      html += '<div class="letter-header" data-letter="' + letter + '"><span>Sección ' + letter + '</span><small>' + groups[letter].length + (groups[letter].length === 1 ? ' título' : ' títulos') + '</small></div>';
      groups[letter].forEach(function(game) { html += renderCard(game); });
    });
    grid.innerHTML = html;

    // Re-observe letter headers for scroll tracking
    if (_alphaObserver) {
      grid.querySelectorAll('.letter-header[data-letter]').forEach(function(el) {
        _alphaObserver.observe(el);
      });
    }

    // Staggered appear animation
    if (animate) requestAnimationFrame(function() {
      grid.querySelectorAll('.game-card').forEach(function(card, i) {
        card.style.animationDelay = Math.min(i * 0.025, 0.5) + 's';
        card.classList.add('card-appear');
      });
    });

    // Click → detail
    grid.querySelectorAll('.game-card').forEach(function(card) {
      card.addEventListener('click', function() {
        window.GT_Bib.openDetail(this.dataset.id);
      });
    });

    renderNoduNotice();
  }

  /* ── MODAL FORM CHIPS ────────────────────────────────────── */
  function renderGeneroChips() {
    var container = document.getElementById('generoChips');
    var all = GENRES_PRESET.concat(
      selectedGeneros.filter(function(g){ return !GENRES_PRESET.includes(g); })
    );
    container.innerHTML = all.map(function(g){
      var active = selectedGeneros.includes(g);
      return '<span class="badge badge-genre' + (active?' active':'') + '" data-g="' + Utils.escapeHtml(g) + '">' + Utils.escapeHtml(g) + '</span>';
    }).join('');
    container.querySelectorAll('[data-g]').forEach(function(el){
      el.addEventListener('click', function(){
        var g = this.dataset.g;
        var idx = selectedGeneros.indexOf(g);
        if (idx === -1) selectedGeneros.push(g); else selectedGeneros.splice(idx, 1);
        renderGeneroChips();
      });
    });
  }

  function renderPlataformaChips() {
    var container = document.getElementById('plataformaChips');
    container.innerHTML = PLATFORMS.concat(selectedPlataformas.filter(function (p) { return PLATFORMS.indexOf(p) < 0; })).map(function(p){
      var active = selectedPlataformas.includes(p);
      return '<span class="badge badge-genre' + (active?' active':'') + '" data-p="' + Utils.escapeHtml(p) + '">' + Utils.escapeHtml(p) + '</span>';
    }).join('');
    container.querySelectorAll('[data-p]').forEach(function(el){
      el.addEventListener('click', function(){
        var p = this.dataset.p;
        var idx = selectedPlataformas.indexOf(p);
        if (idx === -1) selectedPlataformas.push(p); else selectedPlataformas.splice(idx, 1);
        renderPlataformaChips();
      });
    });
  }

  /* ── ALPHA BAR (horizontal) ─────────────────────────────── */
  function initAlphaBar() {
    var bar = document.getElementById('alphaBar');
    if (!bar) return;

    bar.innerHTML = ALL_ALPHA.map(function(l) {
      return '<span class="alpha-bar__letter is-disabled" data-letter="' + l + '">' + l + '</span>';
    }).join('');

    var isDragging = false;

    function getLetterAt(clientX) {
      var items = bar.querySelectorAll('.alpha-bar__letter:not(.is-disabled)');
      var best = null, bestDist = Infinity;
      items.forEach(function(el) {
        var rect = el.getBoundingClientRect();
        var dist = Math.abs(clientX - (rect.left + rect.width / 2));
        if (dist < bestDist) { bestDist = dist; best = el; }
      });
      return best ? best.dataset.letter : null;
    }

    function applyLens(focusLetter) {
      var items = Array.from(bar.querySelectorAll('.alpha-bar__letter:not(.is-disabled)'));
      var fi = items.findIndex(function(el) { return el.dataset.letter === focusLetter; });
      items.forEach(function(el, i) {
        var d = fi >= 0 ? Math.abs(i - fi) : 99;
        var s, op;
        if      (d === 0) { s = 1.7;  op = 1;    el.style.color = 'var(--accent)'; el.style.fontWeight = '900'; }
        else if (d === 1) { s = 1.25; op = 0.78; el.style.color = ''; el.style.fontWeight = ''; }
        else if (d === 2) { s = 1.0;  op = 0.55; el.style.color = ''; el.style.fontWeight = ''; }
        else              { s = 0.85; op = 0.28; el.style.color = ''; el.style.fontWeight = ''; }
        el.style.transform = 'scaleY(' + s + ')';
        el.style.opacity   = op;
      });
    }

    function clearLens() {
      bar.querySelectorAll('.alpha-bar__letter:not(.is-disabled)').forEach(function(el) {
        el.style.transform  = '';
        el.style.opacity    = '';
        el.style.color      = el.classList.contains('is-active') ? 'var(--accent)' : '';
        el.style.fontWeight = el.classList.contains('is-active') ? '900' : '';
      });
    }

    // En el móvil la tira de letras es demasiado pequeña: un botón abre una hoja con el abecedario en rejilla
    var pick = document.createElement('button');
    pick.type = 'button';
    pick.className = 'alpha-pick';
    pick.setAttribute('aria-label', 'Ir a una letra');
    pick.innerHTML = '<span>🔤 Ir a la letra</span><b id="alphaPickCur">A</b><i aria-hidden="true">▾</i>';
    bar.parentNode.appendChild(pick);
    pick.addEventListener('click', function () {
      var ov = document.createElement('div');
      ov.className = 'm-sheet-overlay';
      ov.innerHTML = '<div class="m-sheet" role="dialog" aria-modal="true" aria-label="Elegir letra">' +
        '<h3>Ir a la letra</h3><div class="alpha-grid">' +
        ALL_ALPHA.map(function (l) {
          var on = _alphaAvail.indexOf(l) >= 0;
          return '<button type="button" data-letter="' + l + '"' + (on ? '' : ' disabled') + (l === _activeAlpha ? ' class="is-active"' : '') + '>' + l + '</button>';
        }).join('') + '</div>' +
        '<div class="m-sheet__actions"><button type="button" data-sheet-close>Cerrar</button></div></div>';
      document.body.appendChild(ov);
      ov.addEventListener('click', function (e) {
        var b = e.target.closest('button[data-letter]');
        if (b && !b.disabled) { ov.remove(); goTo(b.dataset.letter); return; }
        if (e.target === ov || e.target.closest('[data-sheet-close]')) ov.remove();
      });
    });

    function setActive(letter) {
      if (!letter || letter === _activeAlpha) return;
      _activeAlpha = letter;
      var cur = document.getElementById('alphaPickCur');
      if (cur) cur.textContent = letter;
      bar.querySelectorAll('.alpha-bar__letter').forEach(function(el) {
        el.classList.toggle('is-active', el.dataset.letter === letter);
      });
    }

    function goTo(letter) {
      var header = document.querySelector('.letter-header[data-letter="' + letter + '"]');
      if (header) header.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    bar.addEventListener('mousedown', function(e) {
      isDragging = true;
      var l = getLetterAt(e.clientX);
      if (l) { applyLens(l); goTo(l); }
      e.preventDefault();
    });
    document.addEventListener('mousemove', function(e) {
      if (!isDragging) return;
      var l = getLetterAt(e.clientX);
      if (l) applyLens(l);
    });
    document.addEventListener('mouseup', function() {
      if (isDragging) { isDragging = false; clearLens(); }
    });
    bar.addEventListener('mouseover', function(e) {
      if (isDragging) return;
      var l = e.target && e.target.dataset && e.target.dataset.letter;
      if (l && !e.target.classList.contains('is-disabled')) applyLens(l);
    });
    bar.addEventListener('mouseleave', function() {
      if (!isDragging) clearLens();
    });
    bar.addEventListener('click', function(e) {
      var l = e.target && e.target.dataset && e.target.dataset.letter;
      if (l && !e.target.classList.contains('is-disabled')) goTo(l);
    });
    bar.addEventListener('touchstart', function(e) {
      var l = getLetterAt(e.touches[0].clientX);
      if (l) { applyLens(l); goTo(l); }
    }, { passive: true });
    bar.addEventListener('touchmove', function(e) {
      var l = getLetterAt(e.touches[0].clientX);
      if (l) { applyLens(l); goTo(l); }
    }, { passive: true });
    bar.addEventListener('touchend', function() { clearLens(); }, { passive: true });

    _alphaObserver = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) setActive(entry.target.dataset.letter);
      });
    }, { rootMargin: '-8% 0px -82% 0px', threshold: 0 });
  }

  function updateAlphaAvailable(letters) {
    _alphaAvail = letters.slice();
    var pick = document.querySelector('.alpha-pick');
    if (pick) pick.hidden = !letters.length; // sin orden alfabético (otros modos) no hay letras a las que ir
    var bar = document.getElementById('alphaBar');
    if (!bar) return;
    bar.querySelectorAll('.alpha-bar__letter').forEach(function(el) {
      var has = letters.indexOf(el.dataset.letter) >= 0;
      el.classList.toggle('is-disabled', !has);
    });
  }

  /* ── COVER PREVIEW & DRAG ───────────────────────────────── */
  function initCoverPreview() {
    var wrap     = document.getElementById('coverPreviewWrap');
    var img      = document.getElementById('coverPreviewImg');
    var ph       = document.getElementById('coverPreviewPh');
    var hint     = document.getElementById('coverDragHint');
    var posInput = document.getElementById('fPortadaPos');

    // Elements removed from UI — return null so callers skip gracefully
    if (!wrap || !img) return null;

    function applyPos(val) {
      posInput.value = val;
      img.style.objectPosition = val;
    }

    function showImg(url, pos) {
      if (url) {
        img.src = url;
        img.style.display = '';
        img.style.objectPosition = pos || 'center top';
        ph.style.display = 'none';
        hint.style.display = '';
      } else {
        img.src = '';
        img.style.display = 'none';
        ph.style.display = '';
        hint.style.display = 'none';
      }
    }

    // Preset buttons
    document.querySelectorAll('.cover-pos-btn').forEach(function(btn) {
      btn.addEventListener('click', function() { applyPos(this.dataset.pos); });
    });

    // Sync when URL field changes
    document.getElementById('fPortada').addEventListener('input', function() {
      showImg(this.value.trim(), posInput.value || 'center top');
    });
    document.getElementById('fPortada').addEventListener('change', function() {
      showImg(this.value.trim(), posInput.value || 'center top');
    });

    // ── Drag to reposition ─────────────────────────────────
    var isDragging = false, startX, startY, startXPct, startYPct;

    function parsePos(val) {
      var parts = (val || 'center top').trim().split(/\s+/);
      function toNum(s, isY) {
        if (!s) return isY ? 0 : 50;
        s = s.toLowerCase();
        if (s === 'center') return 50;
        if (s === 'left' || s === 'top') return 0;
        if (s === 'right' || s === 'bottom') return 100;
        return parseFloat(s) || 50;
      }
      return { x: toNum(parts[0], false), y: toNum(parts[1], true) };
    }

    function getDragFactors() {
      if (!img.naturalWidth || !img.naturalHeight) return { x: 0.5, y: 0.5 };
      var rect = wrap.getBoundingClientRect();
      var scale = Math.max(rect.width / img.naturalWidth, rect.height / img.naturalHeight);
      var scaledW = img.naturalWidth  * scale;
      var scaledH = img.naturalHeight * scale;
      // overflow = how many pixels the image extends beyond the container
      // 100% position change = moving by 'overflow' pixels → factor = 100/overflow
      var overflowX = Math.max(1, scaledW - rect.width);
      var overflowY = Math.max(1, scaledH - rect.height);
      return { x: 100 / overflowX, y: 100 / overflowY };
    }

    function startDrag(clientX, clientY) {
      if (img.style.display === 'none') return false;
      isDragging = true;
      startX = clientX; startY = clientY;
      var pct = parsePos(posInput.value);
      startXPct = pct.x; startYPct = pct.y;
      wrap.style.cursor = 'grabbing';
      return true;
    }

    function moveDrag(clientX, clientY) {
      if (!isDragging) return;
      var f  = getDragFactors();
      var dx = clientX - startX;
      var dy = clientY - startY;
      var newX = Math.round(Math.max(0, Math.min(100, startXPct - dx * f.x)));
      var newY = Math.round(Math.max(0, Math.min(100, startYPct - dy * f.y)));
      applyPos(newX + '% ' + newY + '%');
    }

    function endDrag() {
      if (isDragging) { isDragging = false; wrap.style.cursor = 'grab'; }
    }

    // Mouse events
    wrap.addEventListener('mousedown', function(e) {
      if (startDrag(e.clientX, e.clientY)) e.preventDefault();
    });
    document.addEventListener('mousemove', function(e) { moveDrag(e.clientX, e.clientY); });
    document.addEventListener('mouseup', endDrag);

    // Touch events
    wrap.addEventListener('touchstart', function(e) {
      var t = e.touches[0]; startDrag(t.clientX, t.clientY);
    }, { passive: true });
    document.addEventListener('touchmove', function(e) {
      if (!isDragging) return;
      var t = e.touches[0]; moveDrag(t.clientX, t.clientY);
    }, { passive: true });
    document.addEventListener('touchend', endDrag);

    return {
      update: function(url, pos) {
        posInput.value = pos || '';
        showImg(url, pos || 'center top');
      }
    };
  }

  /* ── DEV AUTOCOMPLETE ───────────────────────────────────── */
  function populateDevSuggestions() {
    var seen = {}, devs = [];
    Biblioteca.getAll().forEach(function(g) {
      window.GT.Estudios.de(g).forEach(function (d) { if (!seen[d]) { seen[d] = true; devs.push(d); } });
    });
    devs.sort(function(a, b) { return a.localeCompare(b, 'es'); });
    var dl = document.getElementById('devSuggestions');
    if (dl) dl.innerHTML = devs.map(function(d) {
      return '<option value="' + Utils.escapeHtml(d) + '">';
    }).join('');
  }

  /* ── CREADORES en el formulario ─────────────────────────── */
  var _cred = {}, _credAntes = '', _credNuevo = false; // lo guardado en la ficha, lo que se veía al abrir
  function ponCreditos(guardado, visto) { _cred = guardado || {}; _credAntes = (visto.d || []).join(', '); _credNuevo = false; document.getElementById('fDireccion').value = _credAntes; }
  // solo se guarda si se ha cambiado algo (o lo ha encontrado el autorrelleno)
  function creditosDelForm() {
    var v = document.getElementById('fDireccion').value.trim();
    if (v === _credAntes && !_credNuevo) return null;
    var c = Object.assign({}, _cred);
    if (v !== _credAntes) c.d = v.split(',').map(function (x) { return x.trim(); }).filter(Boolean);
    return c;
  }

  /* ── MODAL OPEN ─────────────────────────────────────────── */
  function openAdd() {
    state.editId = null;
    selectedGeneros    = [];
    selectedPlataformas = [];
    document.getElementById('modalTitle').textContent = 'Añadir Juego';
    document.getElementById('editId').value = '';
    document.getElementById('fTitulo').value = '';
    document.getElementById('fPortada').value = '';
    fillExtras({});
    document.getElementById('fDesarrollador').value = '';
    ponCreditos({}, {});
    setDateSelects('');
    document.getElementById('fDuracion').value = '';
    document.getElementById('fPendDavid').checked = false;
    document.getElementById('fPendJavi').checked  = false;
    document.getElementById('fPendMery').checked  = false;
    document.getElementById('fTipoLanzamiento').value = '';
    document.getElementById('fCuentaVaulty').checked = false;
    syncVaultyToggle();
    document.getElementById('fEarlyAccess').checked = false;
    document.getElementById('fFechaEA').value = '';
    ponCierre({ cierre: '' });
    ponVersion({});
    document.getElementById('fSaga').value = '';
    setHypeSelector(0);
    updateHypeFormVisibility();
    document.getElementById('btnDelete').style.display = 'none';
    if (coverPreview) coverPreview.update('', '');
    populateDevSuggestions();
    populateSagaSuggestions();
    renderGeneroChips();
    renderPlataformaChips();
    document.getElementById('gameModal').classList.add('open');
    document.getElementById('fTitulo').focus();
  }

  /* ── ¿ES UNA VERSIÓN DE OTRO JUEGO? Se propone lo que detecte js/versiones.js y se puede cambiar a mano ── */
  function el(id) { return document.getElementById(id); }
  function ponVersion(g) {
    var m = g.versionDe || {}; el('fVer').value = m.t || '';
    el('fVerDe').value = (m.de || []).map(function (s) { return s.replace(/\|(\d+)$/, ' ($1)'); }).join('\n'); verVersion();
  }
  function verVersion() {
    var k = el('fVer').value, v = window.GT.Versiones.detecta(el('fTitulo').value.trim(), el('fTipoLanzamiento').value), l = v && !v.mismo ? v.de.map(function (w) { return w.t + (w.y ? ' (' + w.y + ')' : ''); }) : [];
    el('fVerInfo').textContent = k === '' ? (l.length ? (v.t === 'coleccion' ? 'Detectado: colección con ' : v.t === 'remake' ? 'Detectado: remake de ' : 'Detectado: el mismo juego que ') + l.join(', ') + '.' : 'No parece una versión de otro juego.')
      : k === 'coleccion' ? 'Si habéis jugado solo a alguno, lo mejor es apuntar cada juego por separado, con su nota. Si la apuntáis entera, en su ficha se marca a cuáles jugó cada uno.'
      : k === 'remaster' ? 'Haberlo jugado cuenta también para el original.' : k === 'remake' ? 'Lleva su propia nota. El original sale como jugado en su remake.' : 'No se enlaza con ningún otro.';
    var pide = k !== '' && k !== 'no'; el('fVerDeF').hidden = !pide;
    if (pide && !el('fVerDe').value.trim() && l.length) el('fVerDe').value = l.join('\n');
    el('fVerDeL').textContent = k === 'coleccion' ? 'Qué juegos trae, uno por línea' : 'De qué juego'; el('fVerDe').rows = k === 'coleccion' ? 4 : 1;
  }
  function versionDelForm() { // null: que se detecte sola
    var k = el('fVer').value; if (!k) return null; if (k === 'no') return { t: 'no', de: [] };
    var l = el('fVerDe').value.split('\n').map(function (s) { return s.trim().replace(/\s*\((\d{4})\)$/, '|$1'); }).filter(Boolean);
    return l.length ? { t: k, de: k === 'coleccion' ? l : l.slice(0, 1) } : null;
  }

  // la excepción de VAULTY solo aparece si el juego es remake, remaster o relanzamiento
  function ponCierre(g) { var c = Utils.cierre(g); document.getElementById('fCierre').value = c ? c.tipo : ''; document.getElementById('fFechaCierre').value = c ? c.fecha : ''; verCierre(); }
  function verCierre() { document.getElementById('fCierreF').hidden = !document.getElementById('fCierre').value; }
  function syncVaultyToggle() {
    document.getElementById('fVaultyWrap').hidden = !document.getElementById('fTipoLanzamiento').value;
  }

  function openEdit(id) {
    var game = Biblioteca.getById(id);
    if (!game) return;
    state.editId = id;
    state.editVersion = game.version || 0; // para detectar si otro lo cambia mientras editas
    selectedGeneros    = (game.generos || []).slice();
    selectedPlataformas = (game.plataformas || []).slice();
    document.getElementById('modalTitle').textContent = 'Editar Juego';
    document.getElementById('editId').value = id;
    document.getElementById('fTitulo').value = game.titulo || '';
    document.getElementById('fPortada').value = game.portadaUrl || '';
    fillExtras(game);
    document.getElementById('fDesarrollador').value = game.desarrollador || '';
    ponCreditos(game.creditos, Creditos.de(game));
    if (coverPreview) coverPreview.update(game.portadaUrl || '', game.portadaPos || '');
    setDateSelects(game.fechaLanzamiento || '');
    document.getElementById('fDuracion').value = game.duracion || '';
    var pPor = game.pendientePor || (game.pendiente ? [] : []);
    document.getElementById('fPendDavid').checked = pPor.includes('David');
    document.getElementById('fPendJavi').checked  = pPor.includes('Javi');
    document.getElementById('fPendMery').checked  = pPor.includes('Mery');
    document.getElementById('fTipoLanzamiento').value = game.tipoLanzamiento || '';
    document.getElementById('fCuentaVaulty').checked = !!game.cuentaVaulty;
    syncVaultyToggle();
    document.getElementById('fEarlyAccess').checked   = !!game.earlyAccess;
    document.getElementById('fFechaEA').value          = game.fechaEarlyAccess || '';
    ponCierre(game);
    ponVersion(game);
    document.getElementById('fSaga').value = game.saga || '';
    setHypeSelector(parseInt(game.hype) || 0);
    updateHypeFormVisibility();
    document.getElementById('btnDelete').style.display = 'inline-flex';
    populateDevSuggestions();
    populateSagaSuggestions();
    renderGeneroChips();
    renderPlataformaChips();
    document.getElementById('gameModal').classList.add('open');
    document.getElementById('detailModal').classList.remove('open');
    updateExtrasPreview();
  }

  function closeModal() {
    document.getElementById('gameModal').classList.remove('open');
    // abierta desde otra página: avisa cuando Firebase tenga guardado el cambio
    // la capa del editor se cierra cuando lo guardado ha llegado: las escrituras normales y las transacciones del control de versiones
    if (EMBED) Promise.all([window.GT.db.waitForPendingWrites(), window.GT.Sync ? window.GT.Sync.idle() : null])
      .catch(function () {}).then(function () { parent.postMessage({ gt: 'editClosed' }, location.origin); });
  }

  /* ── SONIDO DE APERTURA DE FICHA ──────────────────────────── */
  function playDetailSound() {
    try {
      var ac  = new (window.AudioContext || window.webkitAudioContext)();
      var now = ac.currentTime;
      // Tres tonos suaves ascendentes — "card reveal"
      [[330, 0, 'sine'], [440, 0.07, 'sine'], [550, 0.13, 'triangle']].forEach(function (note) {
        var osc = ac.createOscillator();
        var g   = ac.createGain();
        osc.connect(g); g.connect(ac.destination);
        osc.type = note[2]; osc.frequency.value = note[0];
        var t = now + note[1];
        g.gain.setValueAtTime(0.045, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        osc.start(t); osc.stop(t + 0.3);
      });
    } catch (e) {}
  }

  /* ── DETAIL MODAL ───────────────────────────────────────── */
  function openDetail(id) {
    var game = Biblioteca.getById(id);
    if (!game) return;
    state.detailId = id;

    if (!document.getElementById('detailModal').classList.contains('open')) playDetailSound(); // al pasar con las flechas, sin sonido
    pintaPasos(id);

    document.getElementById('detailTitle').textContent = game.titulo;

    var body = document.getElementById('detailBody'), modal = document.getElementById('detailModal');
    body.innerHTML = window.GT.Ficha.html(game);
    window.GT.Ficha.lista(modal.querySelector('.modal'), game);
    window.GT.EntryEditor.attach(body, function () { openDetail(state.detailId); });
    body.scrollTop = 0; // cada ficha empieza arriba, aunque la anterior se quedara bajada
    modal.classList.add('open');
    document.getElementById('detailEdit').onclick = function () { openEdit(id); };
    document.getElementById('detailTrailer').href = Utils.trailerUrl(game);
  }

  /* ── FLECHAS DE LA FICHA: al juego anterior y al siguiente, en el orden y con los filtros que haya en la rejilla ── */
  function vecino(id, paso) {
    var l = Array.from(document.querySelectorAll('#gameGrid .game-card')).map(function (c) { return c.dataset.id; }), i = l.indexOf(id);
    return i < 0 ? null : Biblioteca.getById(l[i + paso]);
  }
  function pintaPasos(id) {
    document.querySelectorAll('#detailModal [data-paso]').forEach(function (b) {
      var g = vecino(id, +b.dataset.paso), t = +b.dataset.paso < 0 ? 'Anterior' : 'Siguiente';
      b.disabled = !g; b.title = g ? t + ': ' + g.titulo : ''; b.setAttribute('aria-label', g ? b.title : t);
      if (g && g.portadaUrl) new Image().src = Utils.thumb(g.portadaUrl, 1280); // para que al pasar ya esté cargada
    });
  }
  function pasa(paso) { var g = vecino(state.detailId, paso); if (g) openDetail(g.id); }
  function initPasos() {
    document.getElementById('detailModal').addEventListener('click', function (e) { var b = e.target.closest('[data-paso]'); if (b) pasa(+b.dataset.paso); });
    document.addEventListener('keydown', function (e) {
      if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName)) return;
      var abiertos = document.querySelectorAll('.modal-overlay.open'); // con otra ventana encima, las flechas no son para la ficha
      if (abiertos.length !== 1 || abiertos[0].id !== 'detailModal' || document.querySelector('dialog[open], .m-sheet-overlay')) return;
      e.preventDefault(); pasa(e.key === 'ArrowLeft' ? -1 : 1);
    });
  }

  function closeDetail() {
    var m = document.getElementById('detailModal');
    m.classList.remove('open', 'goty-gold', 'goty-silver', 'goty-bronze');
    state.detailFace = 'front';
  }

  /* ── PORTADA DEL INICIO Y DÍA DE ESTRENO: campos y vista previa ── */
  function fillExtras(g) {
    var v = function (id, val) { document.getElementById(id).value = val || ''; };
    v('fFondoHD', g.fondoHD); v('fFiestaFondo', g.fiestaFondo); v('fFiestaLogo', g.fiestaLogo); v('fCartelLado', g.cartelLado);
    document.getElementById('fColorPropio').checked = !!g.fiestaColor;
    document.getElementById('fFiestaColor').value  = g.fiestaColor  || '#ffc800';
    document.getElementById('fFiestaColor2').value = g.fiestaColor2 || '#ff9d00';
  }
  function updateExtrasPreview() {
    var val = function (id) { return document.getElementById(id).value.trim(); };
    var ok = function (u) { return /^https?:\/\//i.test(u) ? u : ''; };
    var portada = ok(val('fPortada')), hero = ok(val('fFondoHD')) || portada;
    var sideImg = ok(val('fFiestaFondo')) || portada, logo = ok(val('fFiestaLogo'));
    var c1 = '#ffc800', c2 = '#ff9d00';
    if (document.getElementById('fColorPropio').checked) { c1 = val('fFiestaColor'); c2 = val('fFiestaColor2'); }
    var box = document.getElementById('gxPrev'), img = document.getElementById('gxImg'), sign = document.getElementById('gxSign');
    box.style.setProperty('--c1', c1); box.style.setProperty('--c2', c2);
    if (img.getAttribute('src') !== Utils.thumb(hero, 1280)) img.src = hero ? Utils.thumb(hero, 1280) : '';
    img.hidden = !hero;
    ['gxSideL', 'gxSideR'].forEach(function (id) { document.getElementById(id).style.backgroundImage = sideImg ? 'url("' + Utils.thumb(sideImg, 640).replace(/"/g, '%22') + '")' : 'none'; });
    var l = document.getElementById('gxLogo'); l.hidden = !logo; if (logo) l.src = logo;
    var t = val('fTitulo') || 'Título del juego', d = getDateFromSelects();
    document.getElementById('gxTitle').textContent = t;
    document.getElementById('gxPartyT').textContent = t.toUpperCase();
    document.getElementById('gxDate').textContent = '📅 ' + (d || 'Sin fecha');
    var lado = val('fCartelLado'), hint = document.getElementById('gxHint');
    var setSide = function (side, auto) {
      sign.classList.toggle('gx-prev__sign--der', side === 'der');
      hint.textContent = 'Así se verá en la portada del inicio' + (auto ? ' (cartel automático: ' + (side === 'der' ? 'derecha' : 'izquierda') + ')' : '') + '; a los lados, los fondos del día de estreno.';
    };
    if (lado) setSide(lado, false);
    else Utils.quietSide(hero, function (side) { setSide(side || 'izq', true); });
  }
  function initExtrasPreview() {
    ['fTitulo', 'fPortada', 'fFondoHD', 'fCartelLado', 'fFiestaFondo', 'fFiestaLogo', 'fColorPropio', 'fFiestaColor', 'fFiestaColor2'].forEach(function (id) {
      document.getElementById(id).addEventListener('input', updateExtrasPreview);
      document.getElementById(id).addEventListener('change', updateExtrasPreview);
    });
    // al tocar un color se marca «elegir a mano»
    ['fFiestaColor', 'fFiestaColor2'].forEach(function (id) {
      document.getElementById(id).addEventListener('input', function () { document.getElementById('fColorPropio').checked = true; updateExtrasPreview(); });
    });
    document.getElementById('gxBox').addEventListener('toggle', updateExtrasPreview);
  }

  /* ── SAVE ───────────────────────────────────────────────── */
  function httpUrl(id) { var v = document.getElementById(id).value.trim(); return /^https?:\/\//i.test(v) ? v : ''; }

  function saveGame() {
    var titulo = document.getElementById('fTitulo').value.trim();
    if (!titulo) { Toast.show('El título es obligatorio', 'error'); return; }

    var data = {
      titulo:           titulo,
      portadaUrl:       document.getElementById('fPortada').value.trim(),
      portadaPos:       document.getElementById('fPortadaPos').value.trim() || null,
      fondoHD:          httpUrl('fFondoHD'),
      fiestaFondo:      httpUrl('fFiestaFondo'),
      fiestaLogo:       httpUrl('fFiestaLogo'),
      cartelLado:       document.getElementById('fCartelLado').value,
      fiestaColor:      document.getElementById('fColorPropio').checked ? document.getElementById('fFiestaColor').value : '',
      fiestaColor2:     document.getElementById('fColorPropio').checked ? document.getElementById('fFiestaColor2').value : '',
      desarrollador:    window.GT.Estudios.limpio(document.getElementById('fDesarrollador').value),
      fechaLanzamiento: getDateFromSelects(),
      duracion:         parseFloat(document.getElementById('fDuracion').value) || null,
      pendientePor:     ['David','Javi','Mery'].filter(function(p){
                          return document.getElementById('fPend'+p).checked;
                        }),
      pendiente:        document.getElementById('fPendDavid').checked ||
                        document.getElementById('fPendJavi').checked  ||
                        document.getElementById('fPendMery').checked,
      tipoLanzamiento:  document.getElementById('fTipoLanzamiento').value,
      cuentaVaulty:     !!document.getElementById('fTipoLanzamiento').value && document.getElementById('fCuentaVaulty').checked,
      earlyAccess:      !!document.getElementById('fEarlyAccess').checked,
      fechaEarlyAccess: document.getElementById('fFechaEA').value || '',
      cierre:           document.getElementById('fCierre').value,
      fechaCierre:      document.getElementById('fCierre').value ? document.getElementById('fFechaCierre').value || '' : '',
      saga:             document.getElementById('fSaga').value.trim(),
      hype:             getHypeValue(),
      generos:          selectedGeneros.slice(),
      plataformas:      selectedPlataformas.slice()
    };

    var _cr = creditosDelForm(); if (_cr) data.creditos = _cr;
    var _ve = versionDelForm(); if (_ve || (state.editId && (Biblioteca.getById(state.editId) || {}).versionDe)) data.versionDe = _ve;
    if (state.editId) {
      Biblioteca.update(state.editId, data, state.editVersion);
      Toast.show('Juego actualizado ✓');
    } else {
      Biblioteca.add(data);
      Toast.show('Juego añadido ✓');
    }

    window.GT.Versiones.cambia();
    closeModal();
    if (state.editId) { Filtros.datos(); renderGrid(); }
  }

  function deleteGame() {
    if (!state.editId) return;
    var game = Biblioteca.getById(state.editId);
    if (!confirm('¿Eliminar "' + (game ? game.titulo : '') + '"? Esto también eliminará sus entradas de registro.')) return;
    Registro.filter({ juegoId: state.editId }).forEach(function(r){ Registro.remove(r.id); });
    Biblioteca.remove(state.editId);
    Toast.show('Juego eliminado');
    closeModal();
    Filtros.datos();
    renderGrid();
  }

  /* ── INIT ───────────────────────────────────────────────── */
  function init() {
    var _ny = document.getElementById('navYear'); if (_ny) _ny.textContent = new Date().getFullYear();

    safe(initAlphaBar, 'initAlphaBar');
    safe(populateDateSelects, 'populateDateSelects');
    escuchaVer();
    ['fVer', 'fTipoLanzamiento', 'fTitulo'].forEach(function (id) { el(id).addEventListener(id === 'fTitulo' ? 'input' : 'change', verVersion); });
    safe(initHypeSelector, 'initHypeSelector');
    coverPreview = initCoverPreview();
    initExtrasPreview();

    // Search
    document.getElementById('searchInput').addEventListener('input', function(){
      state.search = this.value;
      renderGrid();
    });
    // «Buscar» (o Intro): ya se filtra al escribir, así que baja a los resultados
    var aResultados = function () { if (!state.search) return document.getElementById('searchInput').focus(); document.getElementById('searchInput').blur(); window.scrollTo({ top: document.getElementById('gameGrid').getBoundingClientRect().top + window.scrollY - 130, behavior: 'smooth' }); };
    document.getElementById('btnBuscar').addEventListener('click', aResultados);
    document.getElementById('searchInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') aResultados(); });
    // el abecedario va dentro del panel y, al bajar, se queda pegado bajo el menú
    var abc = document.getElementById('bpAbc');
    new IntersectionObserver(function (es) { var e = es[es.length - 1]; abc.classList.toggle('is-fija', !e.isIntersecting && e.boundingClientRect.top < 200); }, { rootMargin: '-68px 0px 0px 0px', threshold: 0.9 }).observe(abc);

    // RAWG search
    document.getElementById('btnRawgSearch').addEventListener('click', function() { runSearch('rawg'); });
    document.getElementById('btnIgdbSearch').addEventListener('click', function() { runSearch('igdb'); });

    // Add buttons
    var btnAdd = document.getElementById('btnAddGame');
    if (btnAdd) btnAdd.addEventListener('click', openAdd);
    document.getElementById('fabAdd').addEventListener('click', openAdd);

    // Actualizar visibilidad del Hype al cambiar la fecha
    document.getElementById('fTipoLanzamiento').addEventListener('change', syncVaultyToggle);
    document.getElementById('fCierre').addEventListener('change', verCierre);
    ['fFechaDia','fFechaMes','fFechaAno'].forEach(function(id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener('change', updateHypeFormVisibility);
    });

    // Modal controls
    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.getElementById('btnCancel').addEventListener('click', closeModal);
    document.getElementById('btnSave').addEventListener('click', saveGame);
    document.getElementById('btnDelete').addEventListener('click', deleteGame);
    document.getElementById('detailClose').addEventListener('click', closeDetail);
    initPasos();

    // Close on backdrop
    document.getElementById('gameModal').addEventListener('click', function(e){ if(e.target===this) closeModal(); });
    document.getElementById('detailModal').addEventListener('click', function(e){ if(e.target===this) closeDetail(); });

    // Custom genre input
    document.getElementById('fGeneroCustom').addEventListener('keydown', function(e){
      if (e.key === 'Enter') {
        e.preventDefault();
        var val = this.value.trim();
        if (val && !selectedGeneros.includes(val)) {
          selectedGeneros.push(val);
          renderGeneroChips();
        }
        this.value = '';
      }
    });

    // Player filter tabs (biblioteca)
    var bibCards = document.getElementById('bibPlayerCards');
    if (bibCards) {
      bibCards.querySelectorAll('input[type="radio"]').forEach(function(radio) {
        radio.addEventListener('change', function() {
          if (this.checked) { state.jugador = this.value; renderGrid(); }
        });
      });
    }

    // Botón Juegos Esperados
    var btnEsperados = document.getElementById('btnEsperados');
    if (btnEsperados) {
      btnEsperados.addEventListener('click', function() {
        state.esperados = !state.esperados;
        btnEsperados.classList.toggle('active', state.esperados);
        renderGrid();
      });
    }

    // Biblioteca always defaults to "Todos" regardless of active player
    Filtros.init({ base: baseGames, onChange: function () { closeDetail(); renderGrid(); } });
    renderGrid();
    // estudio, género, creador… de una ficha: la Biblioteca se queda solo con eso
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a.ficha-f');
      if (!a || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      quitarTodo();
      Filtros.leer(new URLSearchParams(a.search).get('f'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // Handle ?open=gameId and ?edit=gameId (cross-page navigation)
    try {
      var params = new URLSearchParams(window.location.search);
      var openId = params.get('open');
      var editId = params.get('edit');
      var addNew = params.get('add');
      if (addNew) {
        var q = params.get('q');
        history.replaceState(null, '', window.location.pathname);
        setTimeout(function () { if (q) autorrellenar(q.split('|'), params.get('s') || '', params.get('y') || '', params.get('c') || ''); else openAdd(); }, 180);
      }
      if (openId || editId) {
        var targetId = openId || editId;
        history.replaceState(null, '', window.location.pathname);
        setTimeout(function() {
          var card = document.querySelector('.game-card[data-id="' + targetId + '"]');
          if (card) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
          if (editId) openEdit(editId);
          else        openDetail(openId);
        }, 180);
      }
    } catch(e) {}
  }

  // Expose for inline onclick
  window.GT_Bib = {
    openDetail: openDetail,
    openEdit: openEdit,
    pickHit: pickHit,
    coverFailed: coverFailed,
    goToGame: goToGame
  };

  document.addEventListener('DOMContentLoaded', function () {
    window.GT.onDataReady(function () {
      safe(init, 'init');
      window.GT.onDataChange(function () {
        _skipAnim = true;
        safe(Filtros.datos, 'Filtros.datos');
        safe(renderGrid, 'renderGrid');
        _skipAnim = false;
      });
    });
  });
})();
