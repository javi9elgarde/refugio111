/* ============================================================
   GAMETRACKER — Registro Page
   Version: 20260521b
   ============================================================ */
(function () {
  'use strict';

  var Utils      = window.GT.Utils;
  var Biblioteca = window.GT.Biblioteca;
  var Registro   = window.GT.Registro;
  var Toast      = window.GT.Toast;

  var state      = { player: 'All', year: 0, month: '', tab: '', rel: {}, editId: null, sort: 'desc', q: '' };
  var _quickModal = { entryId: null };

  function safe(fn, name) {
    try { fn(); } catch(e) { console.warn('registro.js ' + name + ':', e); }
  }

  /* ── QUICK COMPLETE MODAL ───────────────────────────────────── */
  function injectQuickModal() {
    if (document.getElementById('regQuickOverlay')) return;
    var el = document.createElement('div');
    el.id = 'regQuickOverlay';
    el.className = 'reg-quick-overlay';
    el.innerHTML =
      '<div class="reg-quick-box">' +
        '<div class="reg-quick-icon">🎮</div>' +
        '<div class="reg-quick-title" id="regQuickTitle">—</div>' +
        '<div class="reg-quick-fields">' +
          '<div class="reg-quick-field">' +
            '<label class="reg-quick-label">Estado</label>' +
            '<select class="form-select" id="regQuickEstado">' +
              '<option value="Terminado">Terminado</option>' +
              '<option value="Platinado">Platinado</option>' +
              '<option value="Rejugado">Rejugado</option>' +
              '<option value="Jugando">Jugando</option>' +
              '<option value="Retomar">Retomar</option>' +
              '<option value="Abandonado">Abandonado</option>' +
              '<option value="Jugado">Jugado</option>' +
            '</select>' +
          '</div>' +
          '<div class="reg-quick-field">' +
            '<label class="reg-quick-label">Nota (0–10)</label>' +
            '<input type="number" class="form-input" id="regQuickNota" min="0" max="10" step="0.5" placeholder="Ej: 8.5">' +
          '</div>' +
          '<div class="reg-quick-prev" id="regQuickPrev"></div>' +
          '<div class="reg-quick-field">' +
            '<label class="reg-quick-label" id="regQuickHorasL" for="regQuickHoras">Horas jugadas</label>' +
            '<input type="number" class="form-input" id="regQuickHoras" min="0" step="0.5" placeholder="Ej: 25">' +
          '</div>' +
        '</div>' +
        '<button type="button" class="reg-quick-seguir" id="regQuickSeguir" hidden></button>' +
        '<div class="reg-quick-footer">' +
          '<button class="pend-done-cancel" id="regQuickCancel">✕ Cancelar</button>' +
          '<button class="reg-quick-save" id="regQuickSave">✓ Guardar</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(el);
    el.addEventListener('click', function(e) { if (e.target === el) closeQuickModal(); });
    document.getElementById('regQuickCancel').addEventListener('click', closeQuickModal);
    document.getElementById('regQuickSave').addEventListener('click', function() { saveQuickEntry(false); });
    document.getElementById('regQuickSeguir').addEventListener('click', function() { saveQuickEntry(true); });
  }

  function openQuickModal(entryId) {
    var r = Registro.getById(entryId);
    if (!r) return;
    var todas = Registro.cadena(r); r = todas[todas.length - 1]; entryId = r.id; // siempre se escribe en el último año
    var game = Biblioteca.getById(r.juegoId), sigue = Registro.puedeSeguir(r), hoy = new Date().getFullYear();
    document.getElementById('regQuickPrev').innerHTML = window.GT.EntryEditor.previas(r, 'form-input');
    document.getElementById('regQuickHorasL').textContent = todas.length > 1 || sigue ? 'Horas en ' + r.año : 'Horas jugadas';
    document.getElementById('regQuickSeguir').hidden = !sigue;
    document.getElementById('regQuickSeguir').textContent = '▶ Guardar y seguir en ' + hoy;
    _quickModal.entryId = entryId;
    document.getElementById('regQuickTitle').textContent = game ? game.titulo : 'Sin título';
    document.getElementById('regQuickEstado').value = r.estado || 'Terminado';
    var nq = Registro.notaDe(r); document.getElementById('regQuickNota').value = nq !== null ? nq : '';
    document.getElementById('regQuickHoras').value  = r.horas || '';
    lockNota(document.getElementById('regQuickNota'), r.jugador, r.juegoId, r.año, r.mes, r.id);
    document.getElementById('regQuickOverlay').classList.add('open');
  }

  function closeQuickModal() {
    var overlay = document.getElementById('regQuickOverlay');
    if (overlay) overlay.classList.remove('open');
  }

  function saveQuickEntry(sigue) {
    var entryId = _quickModal.entryId;
    if (!entryId) return;
    var r = Registro.getById(entryId);
    if (!r) return;

    var notaRaw = document.getElementById('regQuickNota').value.trim();
    var nota    = notaRaw !== '' ? parseFloat(notaRaw) : null;
    if (nota !== null && (isNaN(nota) || nota < 0 || nota > 10)) {
      Toast.show('La nota debe estar entre 0 y 10', 'error'); return;
    }
    var horas  = parseFloat(document.getElementById('regQuickHoras').value) || null;
    var estado = document.getElementById('regQuickEstado').value;

    var data = { estado: estado, nota: nota, horas: horas }, previas = window.GT.EntryEditor.leePrevias(document.getElementById('regQuickPrev'));
    if (sigue) Registro.seguir(entryId, data, previas);
    else Registro.update(entryId, data, undefined, previas);
    Toast.show(sigue ? 'La partida sigue en ' + new Date().getFullYear() : 'Entrada actualizada ✓');
    closeQuickModal();
    renderTable();
    if (sigue) return;

    if (estado === 'Terminado' || estado === 'Platinado') {
      var game = Biblioteca.getById(r.juegoId);
      showCelebration(game ? game.titulo : '—', r.jugador);
    }
  }

  /* ── CELEBRATION (fuegos artificiales) ─────────────────────── */
  function showCelebration(gameTitle, playerKey) {
    safe(playCelebrationSound, 'sound');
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
      overlay.style.opacity = '0'; overlay.style.transition = 'opacity 0.5s';
      if (stopFW) stopFW();
      setTimeout(function() { if (overlay.parentNode) overlay.parentNode.removeChild(overlay); }, 520);
    }
    overlay.addEventListener('click', closeIt);
    setTimeout(closeIt, 6000);
  }

  function playCelebrationSound() {
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    var ctx = new AudioCtx();
    var melody = [
      { freq: 523.25, t: 0,    dur: 0.18 },
      { freq: 659.25, t: 0.16, dur: 0.18 },
      { freq: 783.99, t: 0.32, dur: 0.18 },
      { freq: 1046.5, t: 0.50, dur: 0.55 }
    ];
    var now = ctx.currentTime;
    melody.forEach(function(n) {
      var osc = ctx.createOscillator(); var gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.type = 'sine'; osc.frequency.setValueAtTime(n.freq, now + n.t);
      gain.gain.setValueAtTime(0, now + n.t);
      gain.gain.linearRampToValueAtTime(0.35, now + n.t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.dur);
      osc.start(now + n.t); osc.stop(now + n.t + n.dur + 0.05);
    });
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
        parts.push({ x:x, y:y, vx:Math.cos(angle)*speed, vy:Math.sin(angle)*speed - 1,
          life:1, decay:0.012+Math.random()*0.012, size:2.5+Math.random()*2.5, color:color });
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
        ctx.beginPath(); ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI*2); ctx.fill();
        ctx.restore(); return true;
      });
      if (!stopped && (parts.length > 0 || burstCount < maxBursts)) rafId = requestAnimationFrame(tick);
    }
    tick();
    return function stop() { stopped = true; if (rafId) cancelAnimationFrame(rafId); };
  }

  /* ── RENDER ROW ─────────────────────────────────────────── */
  /* ── VISTA: pestañas Todos / En curso / Retomar / Completados / Abandonados ── */
  var JUGANDO = { Jugando: 1, 'Continuó': 1 }, RETOMAR = { Retomar: 1 }, OTROS = { Abandonado: 1 }; // el resto cuenta como completado
  var PCOLOR = { David: '#3b82f6', Javi: '#dc2626', Mery: '#a855f7' };
  var esc = function (s) { return Utils.escapeHtml(s == null ? '' : String(s)); };

  function av(j) {
    return /^(David|Javi|Mery)$/.test(j)
      ? '<span class="rg-av" style="--pc:' + PCOLOR[j] + '" title="' + j + '"><img src="cara_' + j.toLowerCase() + '.png" alt="' + j + '"></span>'
      : '<span class="rg-av">' + esc((j || '?').charAt(0)) + '</span>';
  }
  function cover(game, w) {
    return game && game.portadaUrl
      ? '<img src="' + esc(Utils.thumb(game.portadaUrl, w)) + '" alt="" loading="lazy" style="object-position:' + esc(game.portadaPos || 'center top') + '" onerror="this.style.display=\'none\'">'
      : '<span class="rg-ph">' + esc(game ? game.titulo.charAt(0) : '?') + '</span>';
  }
  function when(r) { return (Utils.monthName(r.mes) || '').slice(0, 3) + ' ' + r.año; }
  function plat(p) { return p ? '<span class="badge badge-plat ' + Utils.platformClass(p) + '">' + esc(p) + '</span>' : ''; }
  function nota(r) {
    if (r.nota === null || r.nota === undefined || r.nota === '') return '<span class="rg-nota rg-nota--none">—</span>';
    return '<span class="rg-nota" style="color:' + Utils.scoreColor(r.nota) + '">' + Utils.formatScore(r.nota) + '</span>';
  }
  function byDate(a, b) { return (a.año - b.año) || (a.mes - b.mes); }

  // En curso: una fila por juego; con «Todos» salen las caras de quien lo juega
  function cursoRows(list, max) {
    var games = {}, order = [];
    list.forEach(function (r) { if (!games[r.juegoId]) { games[r.juegoId] = []; order.push(r.juegoId); } games[r.juegoId].push(r); });
    return order.slice(0, max || order.length).map(function (id) {
      var rs = games[id], game = Biblioteca.getById(id), r0 = rs[0];
      var plats = rs.map(function (r) { return r.plataformaJugada; }).filter(function (p, i, a) { return p && a.indexOf(p) === i; });
      return '<div class="rg-row">' +
        '<button type="button" class="rg-row__cover" onclick="window.GT.GameDetailModal.open(\'' + esc(id) + '\')" title="Ver ficha">' + cover(game, 420) + '</button>' +
        '<div class="rg-row__t"><b>' + esc(game ? game.titulo : '(Juego eliminado)') + '</b><small>' + (rs.every(function (r) { return r.estado === 'Continuó'; }) ? 'A medias al acabar ' + r0.año + ', siguió en ' + (Registro.siguiente(r0) || r0).año : '<span class="rg-live"></span>Jugando · desde ' + when(r0.desde || r0)) +
          (Utils.inEarlyAccess(game) ? ' · <span class="rg-ea">⚡ en Early Access</span>' : '') + '</small></div>' +
        '<div class="rg-row__p">' + plats.map(plat).join('') + '</div>' +
        '<div class="rg-row__who">' + (state.player === 'All'
          ? rs.map(function (r) { return '<button type="button" class="rg-who" onclick="window.GT_Reg.openEdit(\'' + r.id + '\')" title="Editar la partida de ' + esc(r.jugador) + '">' + av(r.jugador) + '</button>'; }).join('')
          : '') + '</div>' +
        '<button type="button" class="rg-row__go" onclick="window.GT_Reg.openQuickModal(\'' + r0.id + '\')" title="Actualizar rápido (estado, nota, horas)">›</button>' +
        '<i class="rg-row__bar" aria-hidden="true"></i>' +
      '</div>';
    }).join('');
  }

  // tarjeta de completados / abandonados; las de retomar llevan «desde» y actualización rápida
  function card(r) {
    var game = Biblioteca.getById(r.juegoId), titulo = game ? game.titulo : '(Juego eliminado)', ret = RETOMAR[r.estado];
    return '<div class="rg-card' + (r.estado === 'Platinado' ? ' rg-card--plat' : '') + '">' +
      '<button type="button" class="rg-card__cover" onclick="window.GT.GameDetailModal.open(\'' + esc(r.juegoId) + '\')" title="Ver ficha">' + cover(game, 640) +
        (r.estado === 'Platinado' ? '<span class="rg-card__ok' + (r.plataformaJugada === 'PC' ? ' rg-card__ok--steam' : '') + '" title="Platinado' + (r.plataformaJugada === 'PC' ? ' en Steam' : '') + '">' +
          '<img src="' + (r.plataformaJugada === 'PC' ? 'steam-platinum.webp' : 'platinum-trophy.png') + '" alt="Platinado"></span>' : '') + '</button>' +
      '<div class="rg-card__b">' +
        '<b title="' + esc(titulo) + '">' + esc(titulo) + '</b>' +
        (Utils.playedInEarlyAccess(r, game) ? '<small class="rg-ea rg-ea--tag">⚡ Jugado en Early Access</small>' : '') +
        '<div class="rg-card__f">' + av(r.jugador) + (ret ? '<small class="rg-card__d">desde ' + when(r.desde || r) + '</small>' : nota(r)) +
          '<button type="button" class="rg-card__ed" onclick="window.GT_Reg.openEdit(\'' + r.id + '\')" title="Editar">✏️</button>' +
          (ret ? '<button type="button" class="rg-card__go" onclick="window.GT_Reg.openQuickModal(\'' + r.id + '\')" title="Actualizar rápido">›</button>' : '') + '</div>' +
      '</div></div>';
  }

  var anoDe = null; // el año con el que se abre la página
  function relYear() { return state.year || new Date().getFullYear(); }
  // juego que salió el año elegido (o el actual si se ven todos los años)
  function launched(r) { var g = Biblioteca.getById(r.juegoId); return !!g && String(g.fechaLanzamiento || '').indexOf(String(relYear())) === 0; }

  function section(cls, title, count, body, more) {
    return '<section class="rg-sec rg-sec--' + cls + '"><div class="rg-sec__h"><h2>' + title + '</h2><span class="rg-sec__n">' + count + '</span>' +
      '<button type="button" class="rg-rel' + (state.rel[cls] ? ' is-on' : '') + '" data-rel="' + cls + '" aria-pressed="' + !!state.rel[cls] + '">Lanzados en ' + relYear() + '</button>' +
      (more ? '<button type="button" class="rg-sec__more" data-goto="' + more + '">Ver todos →</button>' : '') + '</div>' + body + '</section>';
  }

  // contadores de los jugadores con el año y el mes elegidos
  function renderSide(base) {
    document.querySelectorAll('#playerCards [data-count]').forEach(function (el) {
      var p = el.dataset.count, n = base.filter(function (r) { return p === 'All' || r.jugador === p; }).length;
      el.textContent = n; el.title = n + ' juego' + (n !== 1 ? 's' : '');
    });
  }

  function hasNota(r) { return r.nota !== null && r.nota !== undefined && r.nota !== ''; }
  function sorter(a, b) {
    if (state.sort === 'best' || state.sort === 'worst') {
      if (hasNota(a) !== hasNota(b)) return hasNota(a) ? -1 : 1; // sin nota, al final
      if (hasNota(a) && a.nota != b.nota) return state.sort === 'best' ? b.nota - a.nota : a.nota - b.nota;
      return -byDate(a, b);
    }
    return (state.sort === 'asc' ? 1 : -1) * byDate(a, b);
  }

  // «Zelda» encuentra «The Legend of Zelda»; sin tildes ni mayúsculas
  function norm(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

  /* ── DE UN AÑO A OTRO: lo que quedó a medias el año pasado, para seguirlo este (o unirlo, si ya se apuntó aparte) ── */
  var NO_SEGUIR = 'GT_noSigue';
  function descartadas() { try { return JSON.parse(localStorage.getItem(NO_SEGUIR)) || []; } catch (e) { return []; } }
  function porSeguir() {
    var hoy = new Date().getFullYear(), no = descartadas(), todas = Registro.getAll();
    return todas.filter(function (r) { return r.año === hoy - 1 && (state.player === 'All' || r.jugador === state.player) && no.indexOf(r.id) === -1 && /^(Jugando|Retomar|Jugado)$/.test(r.estado) && !Registro.siguiente(r); }).map(function (r) {
      var otra = todas.filter(function (x) { return x.jugador === r.jugador && x.juegoId === r.juegoId && x.año === hoy && !x.sigue; })[0];
      return otra ? { r: r, otra: otra } : r.estado === 'Jugando' ? { r: r } : null;
    }).filter(function (x) { return x && Biblioteca.getById(x.r.juegoId); });
  }
  function renderSigue() {
    var box = document.getElementById('regSigue'), l = porSeguir(), hoy = new Date().getFullYear();
    box.hidden = !l.length;
    box.innerHTML = l.length ? '<h2>De ' + (hoy - 1) + ' a ' + hoy + '</h2><p>Quedaron a medias. Lo jugado en ' + (hoy - 1) + ' se queda en ese año y las horas nuevas cuentan en ' + hoy + '.</p><ul>' + l.map(function (x) {
      var g = Biblioteca.getById(x.r.juegoId);
      return '<li>' + av(x.r.jugador) + '<span><b>' + esc(g.titulo) + '</b><small>' + (x.r.horas ? String(x.r.horas).replace('.', ',') + ' h en ' + x.r.año : 'Sin horas en ' + x.r.año) + (x.otra ? ', y otra partida en ' + hoy : '') + '</small></span>' +
        '<button type="button" class="rg-sg" data-sigue="' + esc(x.r.id) + '"' + (x.otra ? ' data-otra="' + esc(x.otra.id) + '"' : '') + '>' + (x.otra ? 'Unir las dos' : 'Seguir en ' + hoy) + '</button>' +
        '<button type="button" class="rg-sg-no" data-nosigue="' + esc(x.r.id) + '" aria-label="No preguntar más por ' + esc(g.titulo) + '" title="No preguntar más">✕</button></li>';
    }).join('') + '</ul>' : '';
  }
  function initSigue() {
    document.getElementById('regSigue').addEventListener('click', function (e) {
      var b = e.target.closest('[data-sigue]'), n = e.target.closest('[data-nosigue]');
      if (n) { try { localStorage.setItem(NO_SEGUIR, JSON.stringify(descartadas().concat(n.dataset.nosigue))); } catch (err) { /* sin almacenamiento solo dura esta visita */ } renderTable(); return; }
      if (!b) return;
      if (b.dataset.otra) { Registro.update(b.dataset.otra, { sigue: b.dataset.sigue }); Toast.show('Ya son la misma partida'); }
      else { Registro.seguir(b.dataset.sigue); Toast.show('La partida sigue en ' + new Date().getFullYear()); }
      renderTable();
    });
  }

  function renderTable() {
    var opts = {};
    // buscando un juego se mira en todos los años y meses (para encontrar partidas antiguas sin cambiar filtros)
    var q = norm(state.q).trim();
    if (state.year && !q)  opts.año = state.year;
    if (state.month && !q) opts.mes = parseInt(state.month);
    document.querySelector('.rg-filters').classList.toggle('is-searching', !!q);
    var base = Registro.filter(Object.assign({ jugador: 'All' }, opts));
    if (q) base = base.filter(function (r) { var g = Biblioteca.getById(r.juegoId); return g && norm(g.titulo).indexOf(q) !== -1; });
    // la misma partida en varios años: una sola al ver todos; en un año concreto, su parte con la nota de la partida
    base = Registro.juntas(base).map(function (r) { if (r.tramos || !r.sigue) return r; var c = Registro.cadena(r)[0]; return Object.assign({}, r, { nota: Registro.notaDe(r), desde: { mes: c.mes, año: c.año } }); });
    renderSigue();
    renderSide(base);
    var mine = function (r) { return state.player === 'All' || r.jugador === state.player; };
    var activo = function (r) { return JUGANDO[r.estado] || RETOMAR[r.estado]; };
    // el año y el mes filtran todo, también lo que está en curso o por retomar
    var entries = base.filter(mine);

    // el recorrido: cuántas hay en cada estado y, encima, la barra repartida en la misma proporción
    var hay = { '': entries.length, curso: 0, retomar: 0, hecho: 0, otros: 0 };
    entries.forEach(function (r) { hay[JUGANDO[r.estado] ? 'curso' : RETOMAR[r.estado] ? 'retomar' : OTROS[r.estado] ? 'otros' : 'hecho']++; });
    document.querySelectorAll('#regTabs [data-tab]').forEach(function (b) { b.lastElementChild.textContent = hay[b.dataset.tab]; b.classList.toggle('is-cero', !hay[b.dataset.tab]); });
    document.querySelectorAll('#regRuta [data-r]').forEach(function (i) { i.style.flexGrow = hay[i.dataset.r]; i.hidden = !hay[i.dataset.r]; i.classList.toggle('is-off', !!state.tab && state.tab !== i.dataset.r); });
    // en amarillo solo lo que se ha cambiado
    document.getElementById('filterYear').classList.toggle('is-on', state.year !== anoDe);
    document.getElementById('filterMonth').classList.toggle('is-on', !!state.month);
    document.getElementById('regSort').classList.toggle('is-on', !!state.sort && state.sort !== 'desc');

    var container = document.getElementById('regContainer'), empty = document.getElementById('regEmpty');
    if (!entries.length) { container.innerHTML = ''; empty.classList.remove('hidden'); return; }
    empty.classList.add('hidden');

    var pick = function (cls, f) { return entries.filter(function (r) { return f(r) && (!state.rel[cls] || launched(r)); }).sort(sorter); };
    var curso = pick('curso', function (r) { return JUGANDO[r.estado]; }), retomar = pick('retomar', function (r) { return RETOMAR[r.estado]; });
    var otros = pick('otros', function (r) { return OTROS[r.estado]; }), hecho = pick('hecho', function (r) { return !activo(r) && !OTROS[r.estado]; });

    var t = state.tab, html = '';
    var cards = function (list, max, emptyTxt) { return list.length ? '<div class="rg-cards">' + list.slice(0, max || list.length).map(card).join('') + '</div>' : '<p class="rg-none">' + emptyTxt + '</p>'; };
    if ((!t || t === 'curso') && (!q || curso.length)) html += section('curso', 'EN CURSO', curso.length, curso.length ? '<div class="rg-rows">' + cursoRows(curso, t || q ? 0 : 6) + '</div>' : '<p class="rg-none">Nadie está jugando nada ahora mismo</p>', t ? '' : 'curso');
    if ((!t || t === 'retomar') && (!q || retomar.length)) html += section('retomar', 'RETOMAR', retomar.length, cards(retomar, t || q ? 0 : 5, 'Nada pendiente de retomar'), t ? '' : 'retomar');
    if ((!t || t === 'hecho') && (!q || hecho.length)) html += section('hecho', 'COMPLETADOS', hecho.length, cards(hecho, t || q ? 0 : 10, 'Sin juegos completados'), t ? '' : 'hecho');
    if ((!t || t === 'otros') && (!q || otros.length)) html += section('otros', 'ABANDONADOS', otros.length, cards(otros, t || q ? 0 : 5, 'Ningún juego abandonado'), t ? '' : 'otros');
    container.innerHTML = html;
  }

  function setTab(tab) {
    state.tab = tab;
    document.querySelectorAll('#regTabs [data-tab]').forEach(function (b) { b.classList.toggle('is-on', b.dataset.tab === tab); b.setAttribute('aria-selected', b.dataset.tab === tab); });
    renderTable();
  }
  function initTabs() {
    document.getElementById('regTabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (b) setTab(b.dataset.tab); });
    var box = document.getElementById('regContainer');
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-goto]'); if (b) { setTab(b.dataset.goto); scrollTo({ top: 0, behavior: 'smooth' }); return; }
      var r = e.target.closest('[data-rel]'); if (r) { state.rel[r.dataset.rel] = !state.rel[r.dataset.rel]; renderTable(); }
    });
    document.getElementById('regSort').addEventListener('change', function () { state.sort = this.value; renderTable(); });
  }


  /* ── YEAR OPTIONS ───────────────────────────────────────── */
  function buildYearOptions() {
    var sel = document.getElementById('filterYear');
    if (!sel) return;
    // Build year list from actual registro entries
    var yearSet = {};
    Registro.getAll().forEach(function(r) { if (r.año) yearSet[r.año] = true; });
    var years = Object.keys(yearSet).map(Number).sort(function(a, b) { return b - a; });
    if (!years.length) years = [new Date().getFullYear()];
    var currentYear = new Date().getFullYear();
    var defaultYear = years.indexOf(currentYear) !== -1 ? currentYear : years[0];
    sel.innerHTML = '<option value="">Todos</option>' +
      years.map(function(y) {
        return '<option value="' + y + '"' + (y === defaultYear ? ' selected' : '') + '>' + y + '</option>';
      }).join('');
    state.year = anoDe = defaultYear;
    sel.addEventListener('change', function() { state.year = this.value ? parseInt(this.value) : 0; renderTable(); });
  }

  /* ── POPULATE GAME SELECT ───────────────────────────────── */
  function populateGameSelect(selectedId) {
    var games = Biblioteca.getAll().sort(function(a, b) { return a.titulo.localeCompare(b.titulo, 'es'); });
    var sel = document.getElementById('fJuego');
    sel.innerHTML = '<option value="">— Seleccionar juego —</option>' +
      games.map(function(g) {
        return '<option value="' + g.id + '"' + (g.id === selectedId ? ' selected' : '') + '>' + Utils.escapeHtml(g.titulo) + '</option>';
      }).join('');
    // Sincronizar buscador: si hay un juego seleccionado, rellenar el input
    var search = document.getElementById('fJuegoSearch');
    if (search) {
      var selOpt = sel.options[sel.selectedIndex];
      search.value = (selectedId && selOpt && selOpt.value) ? selOpt.text : '';
    }
  }

  /* ── GAME SEARCH FILTER ──────────────────────────────────── */
  function initGameSearch() {
    var search = document.getElementById('fJuegoSearch');
    var sel    = document.getElementById('fJuego');
    if (!search || !sel) return;
    search.addEventListener('input', function() {
      var q = this.value.toLowerCase().trim();
      var opts = sel.querySelectorAll('option');
      opts.forEach(function(opt) {
        if (!opt.value) { opt.hidden = false; return; } // mantener placeholder
        opt.hidden = q.length > 0 && opt.text.toLowerCase().indexOf(q) === -1;
      });
      // Si solo queda un resultado visible, seleccionarlo automáticamente
      var visible = Array.from(opts).filter(function(o) { return o.value && !o.hidden; });
      if (visible.length === 1) sel.value = visible[0].value;
      else if (q === '') sel.value = '';
    });
    // Al elegir del select, actualizar el input
    sel.addEventListener('change', function() {
      var opt = this.options[this.selectedIndex];
      if (opt && opt.value) search.value = opt.text;
    });
  }

  /* ── MODAL OPEN ─────────────────────────────────────────── */
  function openAdd() {
    state.editId = null;
    var now = new Date();
    document.getElementById('entryModalTitle').textContent = 'Nueva Entrada';
    document.getElementById('entryEditId').value = '';
    populateGameSelect('');
    var srch = document.getElementById('fJuegoSearch');
    if (srch) { srch.value = ''; /* limpiar buscador */ }
    document.getElementById('fJugador').value = state.player !== 'All' ? state.player : 'David';
    document.getElementById('fEstado').value = 'Terminado';
    document.getElementById('fNota').value = '';
    document.getElementById('fHoras').value = '';
    document.getElementById('fMes').value = now.getMonth() + 1;
    document.getElementById('fAño').value = now.getFullYear();
    document.getElementById('fPlataformaJugada').value = '';
    document.getElementById('fComentario').value = '';
    document.getElementById('entryBtnDelete').style.display = 'none';
    document.getElementById('entryModal').classList.add('open');
    syncNotaLock(); pintaSigue(null);
    document.getElementById('fJuego').focus();
  }

  function openEdit(id) {
    var r = Registro.getById(id);
    if (!r) return;
    r = Registro.cadena(r).pop(); id = r.id; // la ficha de la partida es la de su último año
    state.editId = id;
    state.editVersion = r.version || 0; // para detectar si otro lo cambia mientras editas
    document.getElementById('entryModalTitle').textContent = 'Editar Entrada';
    document.getElementById('entryEditId').value = id;
    populateGameSelect(r.juegoId);
    document.getElementById('fJugador').value = r.jugador;
    document.getElementById('fEstado').value = r.estado;
    var ne = Registro.notaDe(r); document.getElementById('fNota').value = ne !== null ? ne : '';
    document.getElementById('fHoras').value = r.horas || '';
    document.getElementById('fMes').value = r.mes;
    document.getElementById('fAño').value = r.año;
    document.getElementById('fPlataformaJugada').value = r.plataformaJugada || '';
    document.getElementById('fComentario').value = r.comentario || '';
    document.getElementById('entryBtnDelete').style.display = 'inline-flex';
    document.getElementById('entryModal').classList.add('open');
    syncNotaLock(); pintaSigue(r);
  }

  // horas de los años anteriores y la casilla «es la misma partida»; al cambiar juego, jugador o año se vuelve a mirar
  function pintaSigue(r) {
    var box = document.getElementById('fSigue'), E = window.GT.EntryEditor, año = parseInt(document.getElementById('fAño').value, 10) || 0;
    var jug = document.getElementById('fJugador').value, jue = document.getElementById('fJuego').value;
    var prev = r && r.sigue && r.jugador === jug && r.juegoId === jue ? Registro.getById(r.sigue) : null, p = prev || (jue ? Registro.candidata(jug, jue, año, r && r.id) : null);
    var antes = box.querySelector('[name="sigue"]');
    if (antes && p && antes.value === p.id) return; // no desmarcar lo que se acaba de tocar
    box.innerHTML = (prev ? '<div class="entry-ed__grid">' + E.previas(r, 'form-input') + '</div>' : '') + E.casilla(p, !!prev || (!r && !!p && /^(Jugando|Retomar)$/.test(p.estado)));
    document.getElementById('fHorasL').textContent = p ? 'Horas en ' + año : 'Horas jugadas';
    syncNotaLock();
  }

  function closeModal() {
    document.getElementById('entryModal').classList.remove('open');
  }

  // la nota que hay es la de esta misma partida, empezada otro año: se puede cambiar
  function unida(input, f, exceptId) {
    if (input.id !== 'fNota') return !!exceptId && Registro.cadena(f).some(function (x) { return x.id === exceptId; });
    var c = document.querySelector('#fSigue [name="sigue"]');
    return !!c && c.checked && Registro.cadena(f).some(function (x) { return x.id === c.value; });
  }
  // si ya puntuó este juego en una partida anterior, la nota queda bloqueada (solo cuenta la primera)
  function lockNota(input, jugador, juegoId, año, mes, exceptId) {
    var f = juegoId && Registro.firstNota(jugador, juegoId, exceptId);
    var locked = !!f && !unida(input, f, exceptId) && (f.año * 12 + f.mes) <= (año * 12 + mes);
    input.disabled = locked;
    if (locked) input.value = '';
    input.placeholder = locked ? 'Ya puntuado: ' + Utils.formatScore(f.nota) + ' (' + when(f) + ')' : 'Ej: 9.5';
    input.title = locked ? 'Solo cuenta la nota de la primera vez que lo jugaste' : '';
  }
  function syncNotaLock() {
    lockNota(document.getElementById('fNota'), document.getElementById('fJugador').value, document.getElementById('fJuego').value,
      parseInt(document.getElementById('fAño').value, 10) || 0, parseInt(document.getElementById('fMes').value, 10) || 0, state.editId);
  }

  /* ── SAVE / DELETE ──────────────────────────────────────── */
  function saveEntry() {
    var juegoId = document.getElementById('fJuego').value;
    if (!juegoId) { Toast.show('Selecciona un videojuego', 'error'); return; }

    var notaRaw = document.getElementById('fNota').value.trim();
    var nota = notaRaw !== '' ? parseFloat(notaRaw) : null;
    if (nota !== null && (isNaN(nota) || nota < 0 || nota > 10)) {
      Toast.show('La nota debe estar entre 0 y 10', 'error'); return;
    }

    var data = {
      juegoId:          juegoId,
      jugador:          document.getElementById('fJugador').value,
      estado:           document.getElementById('fEstado').value,
      nota:             nota,
      horas:            parseFloat(document.getElementById('fHoras').value) || null,
      mes:              parseInt(document.getElementById('fMes').value),
      año:              parseInt(document.getElementById('fAño').value),
      plataformaJugada: document.getElementById('fPlataformaJugada').value,
      comentario:       document.getElementById('fComentario').value.trim()
    };

    var caja = document.getElementById('fSigue'), misma = caja.querySelector('[name="sigue"]');
    data.sigue = misma && misma.checked ? misma.value : null;
    if (state.editId) {
      Registro.update(state.editId, data, state.editVersion, window.GT.EntryEditor.leePrevias(caja));
      Toast.show('Entrada actualizada ✓');
    } else {
      Registro.add(data);
      Toast.show('Entrada añadida ✓');
    }

    closeModal();
    // alta: la caché aún no tiene la entrada; el listener de Firestore repinta al recibirla
    if (state.editId) renderTable();
  }

  function deleteEntry() {
    if (!state.editId) return;
    var bor = Registro.getById(state.editId), ant = bor && bor.sigue && Registro.getById(bor.sigue);
    if (!confirm(ant ? '¿Eliminar lo jugado en ' + bor.año + '? Lo de ' + ant.año + ' se queda como estaba.' : '¿Eliminar esta entrada del registro?')) return;
    Registro.remove(state.editId);
    Toast.show('Entrada eliminada');
    closeModal();
    renderTable();
  }

  /* ── PLAYER CARDS ───────────────────────────────────────── */
  function initPlayerCards() {
    document.getElementById('playerCards').querySelectorAll('input[type="radio"]').forEach(function(radio) {
      radio.addEventListener('change', function() {
        if (this.checked) {
          state.player = this.value;
          renderTable();
        }
      });
    });
  }

  /* ── INIT ───────────────────────────────────────────────── */
  function init() {
    var _ny = document.getElementById('navYear'); if (_ny) _ny.textContent = new Date().getFullYear();
    var fy = document.getElementById('footerYear'); if (fy) fy.textContent = new Date().getFullYear();

    /* Pre-select active player from localStorage */
    var ap = window.GT.getActivePlayer ? window.GT.getActivePlayer() : null;
    if (ap && ap !== 'All') {
      state.player = ap;
      var radio = document.querySelector('#playerCards input[value="' + ap + '"]');
      if (radio) radio.checked = true;
    }

    buildYearOptions();
    initPlayerCards();

    document.getElementById('filterMonth').addEventListener('change', function() { state.month = this.value; renderTable(); });
    var search = document.getElementById('regSearch');
    if (search) search.addEventListener('input', function () { state.q = this.value; renderTable(); });
    initTabs();
    initSigue();


    injectQuickModal();

    initGameSearch();
    ['fJugador', 'fJuego', 'fJuegoSearch', 'fAño', 'fMes'].forEach(function (id) {
      document.getElementById(id).addEventListener('change', syncNotaLock);
      document.getElementById(id).addEventListener('input', syncNotaLock);
      document.getElementById(id).addEventListener('change', function () { pintaSigue(state.editId ? Registro.getById(state.editId) : null); });
    });
    document.getElementById('fSigue').addEventListener('change', syncNotaLock);

    var _btnAddEntry = document.getElementById('btnAddEntry');
    if (_btnAddEntry) _btnAddEntry.addEventListener('click', openAdd);
    document.getElementById('fabAdd').addEventListener('click', openAdd);

    document.getElementById('entryModalClose').addEventListener('click', closeModal);
    document.getElementById('entryBtnCancel').addEventListener('click', closeModal);
    document.getElementById('entryBtnSave').addEventListener('click', saveEntry);
    document.getElementById('entryBtnDelete').addEventListener('click', deleteEntry);
    document.getElementById('entryModal').addEventListener('click', function(e) { if (e.target === this) closeModal(); });

    renderTable();
  }

  window.GT_Reg = { openEdit: openEdit, openQuickModal: openQuickModal };
  document.addEventListener('DOMContentLoaded', function () {
    window.GT.onDataReady(function () {
      safe(init, 'init');
      window.GT.onDataChange(function () { safe(renderTable, 'renderTable'); });
    });
  });
})();
