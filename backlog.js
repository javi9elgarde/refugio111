/* ============================================================
   REFUGIO 111 — Backlog / Juegos Pendientes
   Panel como el de Registro · cola de cinco · carátulas como las de Biblioteca · ✓ → celebración
   ============================================================ */
(function () {
  'use strict';

  var Utils      = window.GT.Utils;
  var Biblioteca = window.GT.Biblioteca;
  var Toast      = window.GT.Toast;

  var PLAYERS = [
    { key: 'David', name: 'David Garde',   initial: 'D', color: 'var(--player-david)', hex: '#3b82f6', icon: 'cara_david.png' },
    { key: 'Javi',  name: 'Javier Garde',  initial: 'J', color: 'var(--player-javi)',  hex: '#9b1742', icon: 'cara_javi.png'  },
    { key: 'Mery',  name: 'Mariam Moreno', initial: 'M', color: 'var(--player-mery)',  hex: '#9b59ff', icon: 'cara_mery.png'  }
  ];

  var SORT_STATES = [
    { key: 'alpha',    label: 'A–Z' },
    { key: 'dur-asc',  label: 'Más cortos primero' },
    { key: 'dur-desc', label: 'Más largos primero' }
  ];

  var state = { player: 'David', sort: 'alpha', year: '', tab: '', q: '' };
  var _doneModal = { gameId: null, playerKey: null };

  function safe(fn, name) {
    try { fn(); } catch(e) { console.warn('backlog.js ' + name + ':', e); }
  }

  /* ── DONE MODAL ─────────────────────────────────────────────── */
  function injectDoneModal() {
    if (document.getElementById('pendDoneOverlay')) return;
    var el = document.createElement('div');
    el.id = 'pendDoneOverlay';
    el.innerHTML =
      '<div class="pend-done-box" id="pendDoneBox">' +
        '<div class="pend-done-icon">🎮</div>' +
        '<div class="pend-done-game-title" id="pendDoneGameTitle">—</div>' +
        '<p class="pend-done-question">¿Qué quieres hacer con este juego?</p>' +
        '<button class="pend-done-finish" id="pendDoneFinish">' +
          '<span class="pend-done-finish__icon">🏆</span>' +
          '<span>¡¡JUEGO FINALIZADO!!</span>' +
        '</button>' +
        '<button class="pend-done-discard" id="pendDoneDiscard">🗑 Descartar pendiente</button>' +
        '<button class="pend-done-cancel" id="pendDoneCancel">✕ Cancelar</button>' +
      '</div>';
    document.body.appendChild(el);
    el.addEventListener('click', function(e) { if (e.target === el) closeDoneModal(); });
    document.getElementById('pendDoneCancel').addEventListener('click', closeDoneModal);
    document.getElementById('pendDoneFinish').addEventListener('click', function() {
      var gId = _doneModal.gameId; var pk = _doneModal.playerKey;
      closeDoneModal(); markFinished(gId, pk);
    });
    document.getElementById('pendDoneDiscard').addEventListener('click', function() {
      var gId = _doneModal.gameId; var pk = _doneModal.playerKey;
      closeDoneModal(); markDiscarded(gId, pk);
    });
  }

  function openDoneModal(gameId, playerKey) {
    var game = Biblioteca.getById(gameId);
    if (!game) return;
    _doneModal.gameId    = gameId;
    _doneModal.playerKey = playerKey;
    document.getElementById('pendDoneGameTitle').textContent = game.titulo;
    document.getElementById('pendDoneOverlay').classList.add('open');
  }

  function closeDoneModal() {
    var overlay = document.getElementById('pendDoneOverlay');
    if (overlay) overlay.classList.remove('open');
  }

  /* ── ACTIONS ─────────────────────────────────────────────────── */
  function markDiscarded(gameId, playerKey) {
    var game = Biblioteca.getById(gameId);
    if (!game) return;
    var por = (game.pendientePor || []).filter(function(p) { return p !== playerKey; });
    Biblioteca.update(gameId, { pendientePor: por, pendiente: por.length > 0 });
    Toast.show('"' + game.titulo + '" eliminado de pendientes');
    render();
  }

  function markFinished(gameId, playerKey) {
    var game = Biblioteca.getById(gameId);
    if (!game) return;
    var por = (game.pendientePor || []).filter(function(p) { return p !== playerKey; });
    Biblioteca.update(gameId, { pendientePor: por, pendiente: por.length > 0 });
    showCelebration(game.titulo, playerKey);
    render();
  }

  /* ── RENDER ──────────────────────────────────────────────────── */
  var TABS = { corto: 'Cortos, hasta 10 horas', medio: 'Medios, de 10 a 30 horas', largo: 'Largos, más de 30 horas', salir: 'Por salir' };
  function norm(t) { return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function gameYear(g) { return String(g.fechaLanzamiento || '').slice(0, 4); }
  function horas(g) { return g.duracion === 999 ? Infinity : parseFloat(g.duracion) || 0; }
  function tramo(g) { // en qué pestaña va; los que ya han salido y no tienen horas solo están en «Todos»
    var h = horas(g), f = g.fechaLanzamiento;
    if ((!f || f > new Date().toISOString().slice(0, 10)) && !h && !Utils.inEarlyAccess(g)) return 'salir';
    return !h ? '' : h <= 10 ? 'corto' : h <= 30 ? 'medio' : 'largo';
  }
  function pendientes(quien) { return Biblioteca.getAll().filter(function(g) { return (g.pendientePor || []).indexOf(quien) !== -1; }); }

  function renderPanel(todos, vistos) {
    PLAYERS.forEach(function(p) {
      document.querySelector('#blgPlayerCards input[value="' + p.key + '"]').checked = p.key === state.player;
      document.querySelector('#blgPlayerCards [data-count="' + p.key + '"]').textContent = pendientes(p.key).length;
    });
    var years = todos.map(gameYear).filter(function(y, i, a) { return /^\d{4}$/.test(y) && a.indexOf(y) === i; }).sort().reverse();
    var sel = document.getElementById('blgYear'), ops = '<option value="">Todos los años</option>' + years.map(function(y) { return '<option>' + y + '</option>'; }).join('');
    if (sel._ops !== ops) { sel._ops = ops; sel.innerHTML = ops; }
    sel.value = state.year; sel.classList.toggle('is-on', !!state.year);
    document.getElementById('blgSort').classList.toggle('is-on', state.sort !== 'alpha');
    var n = { '': vistos.length }; vistos.forEach(function(g) { var t = tramo(g); if (t) n[t] = (n[t] || 0) + 1; });
    document.querySelectorAll('#blgTabs button').forEach(function(b) {
      var t = b.dataset.tab; b.querySelector('b').textContent = n[t] || 0;
      b.classList.toggle('is-on', t === state.tab); b.classList.toggle('is-cero', !n[t]); b.setAttribute('aria-pressed', String(t === state.tab));
    });
    document.querySelectorAll('#blgRuta i').forEach(function(i) { var t = i.dataset.r; i.hidden = !n[t]; i.style.flexGrow = n[t] || 0; i.classList.toggle('is-off', !!state.tab && state.tab !== t); });
  }

  function tarjeta(g, key, cola, mine, playing) {
    var e = Utils.escapeHtml, id = e(g.id), t = e(g.titulo), pos = cola.indexOf(g.id), salir = tramo(g) === 'salir', d = durText(g);
    return '<div class="game-card pe-card" data-id="' + id + '">' +
      '<div class="game-card__cover">' +
        '<div class="game-card__ph"><span class="game-card__ph-letter">' + e(g.titulo.charAt(0)) + '</span></div>' +
        (g.portadaUrl ? '<img src="' + e(Utils.thumb(g.portadaUrl)) + '" alt="" loading="lazy" style="object-position:' + e(g.portadaPos || 'center top') + '" onerror="this.remove()">' : '') +
        (salir ? '<div class="game-card__prox' + (g.fechaLanzamiento ? '' : ' game-card__prox--nofecha') + '">PRÓXIMAMENTE</div>' : '') +
        (pos !== -1 ? '<span class="pe-tag">' + (pos + 1) + 'º en la cola</span>' : playing[g.id] ? '<span class="pe-tag is-curso">En curso</span>' : '') +
      '</div>' +
      '<div class="game-card__body">' +
        '<button type="button" class="game-card__title pe-abre" title="' + t + '">' + t + '</button>' +
        '<div class="game-card__dev">' + (gameYear(g) ? '<b>' + gameYear(g) + '</b> · ' : '') + e(window.GT.Estudios.de(g).join(', ')) + '</div>' +
        '<div class="game-card__meta">' +
          '<span class="game-card__dur">' + (salir ? (g.fechaLanzamiento ? window.GT.Ficha.fecha(g.fechaLanzamiento) : 'Sin fecha') : d ? '⏱ ' + d : '') + '</span>' +
          '<span class="pe-bts">' +
            (mine && pos === -1 && !playing[g.id] ? '<button type="button" data-a="cola" aria-label="Poner ' + t + ' en mis próximos 5" title="A mis próximos 5"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>' : '') +
            '<button type="button" data-a="hecho" aria-label="' + t + ', terminado o descartar" title="Terminado o descartar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.500 4.500 4.500L19 7.500"/></svg></button>' +
          '</span>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  function render() {
    var playerData = PLAYERS.find(function(p) { return p.key === state.player; }), grid = document.getElementById('backlogGrid');
    if (!playerData || !grid) return;
    var key = playerData.key, todos = pendientes(key), q = norm(state.q.trim());
    if (state.year && !todos.some(function(g) { return gameYear(g) === state.year; })) state.year = '';
    var vistos = todos.filter(function(g) { return (!state.year || gameYear(g) === state.year) && (!q || norm(g.titulo + ' ' + window.GT.Estudios.de(g).join(' ')).indexOf(q) !== -1); });
    renderPanel(todos, vistos);
    renderCola(playerData);

    var list = vistos.filter(function(g) { return !state.tab || tramo(g) === state.tab; }).sort(function(a, b) {
      var x = horas(a), y = horas(b);
      if (state.sort !== 'alpha' && x !== y) return !x ? 1 : !y ? -1 : (state.sort === 'dur-asc' ? x - y : y - x); // sin horas, al final
      return a.titulo.localeCompare(b.titulo, 'es');
    });
    var cabeza = '<div class="letter-header"><span>' + (TABS[state.tab] || (state.year ? 'Pendientes de ' + state.year : 'Todos los pendientes')) + '</span><small>' + list.length + (list.length === 1 ? ' título' : ' títulos') + '</small></div>';
    if (!list.length) {
      grid.innerHTML = cabeza + '<div class="pe-nada"><b>' + (todos.length ? 'Sin señal' : 'Nada pendiente') + '</b><p>' + (todos.length ? 'No hay ningún pendiente con lo que has elegido.' : 'Añade juegos desde su ficha, con el botón «+ Pendientes».') + '</p>' +
        (todos.length ? '<button type="button" class="bp-ir" data-a="limpia">Ver todos</button>' : '<a class="bp-ir" href="biblioteca.html">Ir a la Biblioteca</a>') + '</div>';
      return;
    }
    var cola = window.GT.Cola.get(key), mine = window.GT.Cola.canEdit(key), playing = {};
    window.GT.Registro.getAll().forEach(function(r) { if (r.jugador === key && r.estado === 'Jugando') playing[r.juegoId] = true; });
    grid.innerHTML = cabeza + list.map(function(g) { return tarjeta(g, key, cola, mine, playing); }).join('');
  }

  function initPanel() {
    document.getElementById('blgSort').innerHTML = SORT_STATES.map(function(s) { return '<option value="' + s.key + '">' + s.label + '</option>'; }).join('');
    document.getElementById('blgSort').addEventListener('change', function() { state.sort = this.value; render(); });
    document.getElementById('blgYear').addEventListener('change', function() { state.year = this.value; render(); });
    document.getElementById('blgSearch').addEventListener('input', function() { state.q = this.value; render(); });
    document.getElementById('blgTabs').addEventListener('click', function(e) { var b = e.target.closest('button'); if (b) { state.tab = b.dataset.tab; render(); } });
    // ver los de otro no cambia quién eres: cada uno solo edita su cola
    document.getElementById('blgPlayerCards').addEventListener('change', function(e) { state.player = e.target.value; render(); });
    document.getElementById('backlogGrid').addEventListener('click', function(e) {
      var a = e.target.closest('[data-a]'), c = e.target.closest('.pe-card');
      if (a && a.dataset.a === 'limpia') { state.q = state.year = state.tab = ''; document.getElementById('blgSearch').value = ''; render(); }
      else if (a && a.dataset.a === 'cola') queue(c.dataset.id);
      else if (a) openDoneModal(c.dataset.id, state.player);
      else if (c) window.GT.GameDetailModal.open(c.dataset.id);
    });
  }

  /* ── COLA: MIS PRÓXIMOS 5 ────────────────────────────────────── */
  var Cola = window.GT.Cola;
  function durText(g) { return g.duracion === 999 ? 'Sin final' : parseFloat(g.duracion) ? '~' + g.duracion + ' h' : ''; }

  function renderCola(p) {
    var box = document.getElementById('blgCola');
    if (!box || !Cola.ready()) return;
    var games = Cola.get(p.key).map(Biblioteca.getById), mine = Cola.canEdit(p.key);
    var horas = games.reduce(function(t, g) { return t + (g.duracion === 999 ? 0 : parseFloat(g.duracion) || 0); }, 0);
    box.hidden = false;
    box.classList.toggle('is-vacia', !games.length);
    var focus = document.activeElement && box.contains(document.activeElement) ? document.activeElement.dataset : null;
    var html = '<div class="cola__h"><h2>' + (mine ? 'Mis próximos 5' : 'Los próximos de ' + p.key) + '</h2>' +
      (horas ? '<span>Unas ' + Math.round(horas) + ' h en total</span>' : '') + '</div>';
    if (!mine && !games.length) {
      box.innerHTML = html + '<p class="cola__none">' + p.key + ' todavía no ha elegido qué jugar.</p>';
      return;
    }
    html += '<ol class="cola__list">' + games.map(function(g, i) {
      var id = Utils.escapeHtml(g.id), t = Utils.escapeHtml(g.titulo), d = durText(g);
      return '<li class="cola__it" data-i="' + i + '"' + (mine ? ' draggable="true"' : '') + '>' +
        '<button type="button" class="cola__open" data-act="open" data-id="' + id + '">' +
          (g.portadaUrl ? '<img src="' + Utils.escapeHtml(Utils.thumb(g.portadaUrl, i ? 640 : 1280)) + '" alt="" draggable="false" style="object-position:' + Utils.escapeHtml(g.portadaPos || 'center') + '" onerror="this.remove()">' : '') +
          '<span class="cola__n">' + (i ? i + 1 : 'EL SIGUIENTE') + '</span>' +
          '<span class="cola__t"><b>' + t + '</b>' + (d ? '<small>' + d + '</small>' : '') + '</span>' +
        '</button>' +
        (mine ? '<div class="cola__ctl">' +
          (i ? '' : '<button type="button" class="cola__go" data-act="start" data-id="' + id + '">▶ Empezar</button>') +
          '<button type="button" data-act="up" data-id="' + id + '" aria-label="Subir ' + t + '" title="Antes"' + (i ? '' : ' disabled') + '>▲</button>' +
          '<button type="button" data-act="down" data-id="' + id + '" aria-label="Bajar ' + t + '" title="Después"' + (i < games.length - 1 ? '' : ' disabled') + '>▼</button>' +
          '<button type="button" data-act="del" data-id="' + id + '" aria-label="Quitar ' + t + ' de la cola" title="Quitar de la cola">✕</button>' +
        '</div>' : '') + '</li>';
    }).join('');
    for (var n = games.length; mine && n < Cola.MAX; n++) {
      html += '<li class="cola__it cola__it--free"><button type="button" class="cola__add" data-act="pick"><b>+</b>' + (n ? 'Elegir el ' + (n + 1) + 'º' : 'Elegir el siguiente') + '</button></li>';
    }
    box.innerHTML = html + '</ol>';
    // tras mover uno, el foco sigue en su botón (para ordenar con el teclado)
    if (focus && focus.id) {
      var same = Array.from(box.querySelectorAll('[data-id]')).filter(function(b) { return b.dataset.id === focus.id && !b.disabled; });
      var target = same.filter(function(b) { return b.dataset.act === focus.act; })[0] || same[0];
      if (target) target.focus({ preventScroll: true });
    }
  }

  function queue(id) {
    var g = Biblioteca.getById(id);
    if (g && Cola.add(state.player, id)) Toast.show('"' + g.titulo + '" es el ' + Cola.get(state.player).length + 'º de tu cola');
  }

  function openPicker() {
    var ya = Cola.get(state.player), list = Biblioteca.getAll().filter(function(g) {
      return (g.pendientePor || []).indexOf(state.player) !== -1 && ya.indexOf(g.id) === -1;
    }).sort(function(a, b) { return a.titulo.localeCompare(b.titulo, 'es'); });
    var ov = document.createElement('div');
    ov.className = 'm-sheet-overlay cola-pick';
    ov.innerHTML = '<div class="m-sheet" role="dialog" aria-modal="true" aria-label="Elegir juego para la cola"><h3>¿Cuál va después?</h3>' +
      '<input type="search" placeholder="Buscar en tus pendientes…" aria-label="Buscar en tus pendientes"><div class="cola-pick__l"></div>' +
      '<div class="m-sheet__actions"><button type="button" data-sheet-close>Cancelar</button></div></div>';
    var inp = ov.querySelector('input'), box = ov.querySelector('.cola-pick__l'), back = document.activeElement;
    function draw() {
      var q = norm(inp.value.trim());
      box.innerHTML = list.filter(function(g) { return norm(g.titulo).indexOf(q) !== -1; }).map(function(g) {
        return '<button type="button" data-id="' + Utils.escapeHtml(g.id) + '">' +
          (g.portadaUrl ? '<img src="' + Utils.escapeHtml(Utils.thumb(g.portadaUrl, 200)) + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">' : '<i></i>') +
          '<span>' + Utils.escapeHtml(g.titulo) + '</span><small>' + durText(g) + '</small></button>';
      }).join('') || '<p>' + (list.length ? 'No hay ningún pendiente con ese nombre.' : 'No te quedan pendientes fuera de la cola.') + '</p>';
    }
    function close() { ov.remove(); document.removeEventListener('keydown', key); if (back && back.isConnected) back.focus({ preventScroll: true }); }
    function key(e) { if (e.key === 'Escape') close(); }
    ov.addEventListener('click', function(e) {
      var b = e.target.closest('[data-id]');
      if (b) { close(); queue(b.dataset.id); }
      else if (e.target === ov || e.target.closest('[data-sheet-close]')) close();
    });
    inp.addEventListener('input', draw);
    document.addEventListener('keydown', key);
    draw();
    document.body.appendChild(ov);
    // con ratón se escribe directamente; en el móvil no se abre el teclado sin pedirlo
    if (matchMedia('(pointer: fine)').matches) inp.focus();
  }

  function initCola() {
    var box = document.getElementById('blgCola'), from = -1;
    box.addEventListener('click', function(e) {
      var b = e.target.closest('[data-act]');
      if (!b) return;
      var id = b.dataset.id, act = b.dataset.act, pl = state.player, ids = Cola.get(pl), i = ids.indexOf(id);
      if (act === 'open') window.GT.GameDetailModal.open(id);
      else if (act === 'pick') openPicker();
      else if (act === 'up') Cola.set(pl, Cola.move(ids, i, i - 1));
      else if (act === 'down') Cola.set(pl, Cola.move(ids, i, i + 1));
      else if (act === 'del') Cola.remove(pl, id);
      else if (act === 'start') {
        var g = Biblioteca.getById(id);
        if (g && confirm('¿Empiezas "' + g.titulo + '"? Se apuntará en el Registro como «Jugando».') && Cola.start(pl, id)) Toast.show('¡A jugar! "' + g.titulo + '" ya está en curso');
      }
    });
    // arrastrar con ratón
    function item(e) { return e.target.closest && e.target.closest('.cola__it[draggable]'); }
    function clear() { box.querySelectorAll('.is-over, .is-drag').forEach(function(x) { x.classList.remove('is-over', 'is-drag'); }); }
    box.addEventListener('dragstart', function(e) { var it = item(e); if (!it) return; from = +it.dataset.i; it.classList.add('is-drag'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); });
    box.addEventListener('dragover', function(e) {
      var it = item(e); if (from < 0 || !it) return;
      e.preventDefault();
      if (!it.classList.contains('is-over')) { box.querySelectorAll('.is-over').forEach(function(x) { x.classList.remove('is-over'); }); it.classList.add('is-over'); }
    });
    box.addEventListener('drop', function(e) { var it = item(e); if (from < 0 || !it) return; e.preventDefault(); var a = from; from = -1; Cola.set(state.player, Cola.move(Cola.get(state.player), a, +it.dataset.i)); });
    box.addEventListener('dragend', function() { from = -1; clear(); });
    Cola.onChange(function() { safe(render, 'render'); });
  }

  /* ── CELEBRATION ─────────────────────────────────────────────── */
  function showCelebration(gameTitle, playerKey) {
    safe(playVictorySound, 'sound');
    var playerColor = playerKey === 'David' ? '#3b82f6' :
                      playerKey === 'Javi'  ? '#9b1742' : '#9b59ff';

    var overlay = document.createElement('div');
    overlay.id = 'celebrationOverlay';
    overlay.innerHTML =
      '<canvas id="celebFireworks"></canvas>' +
      '<div class="celeb-text">' +
        '<div class="celeb-trophy">🏆</div>' +
        '<div class="celeb-badge">¡¡JUEGO FINALIZADO!!</div>' +
        '<div class="celeb-game">' + Utils.escapeHtml(gameTitle) + '</div>' +
        '<div class="celeb-player" style="color:' + playerColor + '">— ' + Utils.escapeHtml(playerKey) + ' —</div>' +
        '<div class="celeb-hint">Toca en cualquier lugar para cerrar</div>' +
      '</div>';
    document.body.appendChild(overlay);
    requestAnimationFrame(function() { overlay.classList.add('show'); });

    var stopFW = launchFireworks(document.getElementById('celebFireworks'));
    function closeIt() {
      overlay.style.opacity = '0';
      overlay.style.transition = 'opacity 0.5s';
      if (stopFW) stopFW();
      setTimeout(function() { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); }, 520);
    }
    overlay.addEventListener('click', closeIt);
    setTimeout(closeIt, 6000);
  }

  function playVictorySound() {
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    var ctx = new AudioCtx();
    var melody = [
      { freq: 523.25, t: 0,    dur: 0.18 },
      { freq: 659.25, t: 0.16, dur: 0.18 },
      { freq: 783.99, t: 0.32, dur: 0.18 },
      { freq: 1046.5, t: 0.50, dur: 0.55 }
    ];
    function playNote(freq, startT, dur) {
      var osc = ctx.createOscillator(); var gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.type = 'sine'; osc.frequency.setValueAtTime(freq, startT);
      gain.gain.setValueAtTime(0, startT);
      gain.gain.linearRampToValueAtTime(0.35, startT + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, startT + dur);
      osc.start(startT); osc.stop(startT + dur + 0.05);
    }
    var now = ctx.currentTime;
    melody.forEach(function(n) { playNote(n.freq, now + n.t, n.dur); });
  }

  function launchFireworks(canvas) {
    var W = canvas.width = window.innerWidth;
    var H = canvas.height = window.innerHeight;
    var ctx = canvas.getContext('2d');
    var parts = []; var rafId = null; var stopped = false;
    var COLORS = ['#ff6b6b','#ffd700','#4facfe','#00f2fe','#f093fb','#43e97b','#fa709a','#fff4b2','#a8edea'];

    function burst(x, y) {
      var color = COLORS[Math.floor(Math.random() * COLORS.length)];
      var count = 70 + Math.floor(Math.random() * 40);
      for (var i = 0; i < count; i++) {
        var angle = (Math.PI * 2 / count) * i + (Math.random() - 0.5) * 0.3;
        var speed = 2.5 + Math.random() * 5.5;
        parts.push({ x: x, y: y, vx: Math.cos(angle)*speed, vy: Math.sin(angle)*speed - 1,
          life: 1, decay: 0.012 + Math.random()*0.012, size: 2.5 + Math.random()*2.5, color: color });
      }
    }
    var burstCount = 0; var maxBursts = 14;
    function scheduleBurst() {
      if (stopped || burstCount >= maxBursts) return;
      burstCount++;
      burst(W*0.15 + Math.random()*W*0.7, H*0.08 + Math.random()*H*0.55);
      if (burstCount < maxBursts) setTimeout(scheduleBurst, 250 + Math.random()*350);
    }
    scheduleBurst(); setTimeout(scheduleBurst, 100); setTimeout(scheduleBurst, 220);

    function tick() {
      ctx.fillStyle = 'rgba(7,7,15,0.18)'; ctx.fillRect(0, 0, W, H);
      parts = parts.filter(function(p) {
        p.x += p.vx; p.y += p.vy; p.vy += 0.09; p.vx *= 0.985; p.life -= p.decay;
        if (p.life <= 0) return false;
        ctx.save(); ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2); ctx.fill();
        ctx.restore(); return true;
      });
      if (!stopped && (parts.length > 0 || burstCount < maxBursts)) rafId = requestAnimationFrame(tick);
    }
    tick();
    return function stop() { stopped = true; if (rafId) cancelAnimationFrame(rafId); };
  }

  /* ── INIT ────────────────────────────────────────────────────── */
  function init() {
    var _ny = document.getElementById('navYear'); if (_ny) _ny.textContent = new Date().getFullYear();
    var _fy = document.getElementById('footerYear'); if (_fy) _fy.textContent = new Date().getFullYear();

    /* Pre-select active player */
    var ap = window.GT && window.GT.getActivePlayer ? window.GT.getActivePlayer() : null;
    if (ap && ap !== 'All') state.player = ap;

    injectDoneModal();
    initPanel();
    render();
    initCola();
  }

  document.addEventListener('DOMContentLoaded', function () {
    window.GT.onDataReady(function () {
      safe(init, 'init');
      window.GT.onDataChange(function () { safe(render, 'render'); });
    });
  });
})();
