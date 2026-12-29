/* ============================================================
   REFUGIO 111 — Filtros de la Biblioteca
   Un solo botón abre el panel. Dentro de un apartado se suma (RPG o Terror);
   entre apartados se cruza (Capcom y además 2005). Los números de cada opción
   ya tienen en cuenta lo elegido en los demás apartados.
   Desde cualquier página: biblioteca.html?f=est:Capcom|ano:2005
   ============================================================ */
window.GT = window.GT || {};
window.GT.Filtros = (function () {
  'use strict';
  var GT = window.GT, U = GT.Utils, C = GT.Creditos, esc = U.escapeHtml;
  var PLAYERS = ['David', 'Javi', 'Mery'];

  var EDI = { original: ['Juego original', 'La primera versión'], remake: ['Remake', 'Rehecho desde cero'], remaster: ['Remaster', 'El de siempre, mejorado'], relanzamiento: ['Relanzamiento', 'Ports y reediciones'] };
  var SAL = { ya: ['Ya a la venta', 'Versión 1.0 en la calle'], ea: ['En Early Access', 'Se puede jugar, sin terminar'], paso: ['Pasó por Early Access', 'Ya tiene su 1.0'], prox: ['Próximamente', 'Todavía no ha salido'] };
  var EST = { jugado: ['Jugado', 'Por alguno de los tres'], todos: ['Jugado por los tres', 'David, Javi y Mery'], nadie: ['Sin jugar', 'Ninguno de los tres'], pend: ['En Pendientes', 'En la lista de alguno'] };
  var NOTA = { n9: ['9 o más', 9, 11], n8: ['De 8 a 9', 8, 9], n7: ['De 7 a 8', 7, 8], n5: ['De 5 a 7', 5, 7], n0: ['Menos de 5', -1, 5], sin: ['Sin nota'] };
  var DUR = { d5: ['Hasta 5 h', 0, 5], d12: ['De 5 a 12 h', 5, 12], d25: ['De 12 a 25 h', 12, 25], d50: ['De 25 a 50 h', 25, 50], dmas: ['Más de 50 h', 50, 998], inf: ['Sin final', 998, 1e9] };
  var FAMILIAS = [['PC', /^(pc|steam deck|mac|linux)$/i], ['PlayStation', /^(ps|playstation)/i], ['Xbox', /^xbox/i], ['Nintendo', /nintendo|switch|wii|game ?cube|game ?boy|3ds|^n64|^s?nes$/i], ['SEGA', /sega|dream ?cast|saturn|mega ?drive|game ?gear/i], ['Otras', /./]];

  var CATS = {
    est: { n: 'Estudios', s: 'estudio', q: 1 }, per: { n: 'Creadores', s: 'creador', q: 1 }, ano: { n: 'Años', s: 'año' }, gen: { n: 'Géneros', s: 'género', q: 1 }, pla: { n: 'Plataformas', s: 'plataforma', q: 1 },
    sag: { n: 'Sagas', s: 'saga', q: 1 }, edi: { n: 'Versión', s: 'versión', l: EDI }, sal: { n: 'Salida', s: 'salida', l: SAL }, jug: { n: 'En el Refugio', s: 'refugio', l: EST }, not: { n: 'Nota', s: 'nota', l: NOTA }, dur: { n: 'Duración', s: 'duración', l: DUR }
  };
  // lo que se ve en el menú de la izquierda (algunos apartados llevan varios grupos)
  var MENU = [['est', 'Estudios'], ['per', 'Creadores'], ['ano', 'Años'], ['gen', 'Géneros'], ['pla', 'Plataformas'], ['sag', 'Sagas'], ['ver', 'Versión y salida', ['edi', 'sal']], ['ref', 'En el Refugio', ['jug', 'not', 'dur']]];

  var sel = {}, opt = {}, F = null, box = null, tab = 'est', q = '', rol = '', todo = false, buscando = null, antes = null;
  Object.keys(CATS).forEach(function (k) { sel[k] = []; });

  /* ── QUÉ TIENE CADA JUEGO ───────────────────────────────── */
  function estudios(g) {
    return String(g.desarrollador || '').split(/\s*(?:,(?!\s*(?:inc|ltd|llc|co)\b)|;|\s\/\s(?!UM\b))\s*/i).map(function (s) { return s.trim(); }).filter(Boolean);
  }
  function personas(g) { var c = C.de(g), out = []; Object.keys(C.ROLES).forEach(function (r) { (c[r] || []).forEach(function (n) { if (out.indexOf(n) < 0) out.push(n); }); }); return out; }
  function rango(l, v) { return Object.keys(l).filter(function (k) { return l[k].length > 2 && v >= l[k][1] && v < l[k][2]; }); }
  function facetas() {
    if (F) return F;
    F = {};
    var hoy = new Date().toISOString().slice(0, 10), jug = {}, ea = {};
    GT.Registro.getAll().forEach(function (r) { (jug[r.juegoId] = jug[r.juegoId] || {})[r.jugador] = 1; });
    var iguales = {}; // «naughty dog» y «Naughty Dog» son el mismo
    function uno(t) { var k = C.norm(t) || t; return iguales[k] || (iguales[k] = t); }
    GT.Biblioteca.getAll().forEach(function (g) {
      var inEA = U.inEarlyAccess(g, hoy), f = g.fechaLanzamiento || '', nota = GT.Registro.getNotaMedia(g.id), dur = parseFloat(g.duracion), quien = Object.keys(jug[g.id] || {});
      var fuera = f ? f <= hoy : dur > 0;
      F[g.id] = {
        est: estudios(g).map(uno), per: personas(g).map(uno), ano: /^\d{4}/.test(f) ? [f.slice(0, 4)] : [], gen: g.generos || [], pla: g.plataformas || [], sag: g.saga ? [uno(g.saga.trim())] : [],
        edi: [EDI[g.tipoLanzamiento] ? g.tipoLanzamiento : 'original'],
        sal: inEA ? ['ea'] : fuera ? (g.fechaEarlyAccess ? ['ya', 'paso'] : ['ya']) : ['prox'],
        jug: (quien.length ? ['jugado'] : ['nadie']).concat(PLAYERS.every(function (p) { return quien.indexOf(p) >= 0; }) ? ['todos'] : [], (g.pendientePor || []).length ? ['pend'] : []),
        not: nota == null ? ['sin'] : rango(NOTA, nota), dur: dur > 0 ? rango(DUR, dur) : []
      };
    });
    return F;
  }
  function pasa(g, menos) {
    var f = facetas()[g.id]; if (!f) return false;
    for (var k in sel) if (k !== menos && sel[k].length && !sel[k].some(function (v) { return f[k].indexOf(v) >= 0; })) return false;
    return true;
  }
  function apply(games) { return n() ? games.filter(function (g) { return pasa(g); }) : games; }
  function n() { var t = 0; for (var k in sel) t += sel[k].length; return t; }
  function cuenta(cat) { // { valor: [juegos] } con lo elegido en los demás apartados
    var m = {}, f = facetas();
    opt.base().forEach(function (g) { if (pasa(g, cat)) (f[g.id] || { })[cat].forEach(function (v) { (m[v] = m[v] || []).push(g); }); });
    sel[cat].forEach(function (v) { m[v] = m[v] || []; });
    return m;
  }
  function label(cat, v) { var l = CATS[cat].l; return l && l[v] ? (cat === 'not' && v !== 'sin' ? 'Nota: ' + l[v][0].toLowerCase() : l[v][0]) : v; }

  /* ── CAMBIOS ────────────────────────────────────────────── */
  function toggle(cat, v) { var i = sel[cat].indexOf(v); if (i < 0) sel[cat].push(v); else sel[cat].splice(i, 1); cambio(); }
  function limpia() { for (var k in sel) sel[k] = []; }
  function clear(callado) { limpia(); if (!callado) cambio(); else pintaBarra(); }
  function solo(cat, v) { limpia(); sel[cat] = [v]; cambio(); }
  function cambio() {
    try { history.replaceState(null, '', location.pathname + (n() ? '?f=' + encodeURIComponent(texto()) : '')); } catch (e) { /* sin historial */ }
    pintaBarra(); opt.onChange(); if (box && box.classList.contains('open')) pinta();
  }
  function texto() { var o = []; for (var k in sel) sel[k].forEach(function (v) { o.push(k + ':' + v); }); return o.join('|'); }
  function lee(t) { limpia(); String(t || '').split('|').forEach(function (p) { var i = p.indexOf(':'), k = p.slice(0, i), v = p.slice(i + 1); if (sel[k] && v && sel[k].indexOf(v) < 0) sel[k].push(v); }); }

  /* ── FUERA DEL PANEL: botón y lo que hay puesto ─────────── */
  function pintaBarra() {
    var b = document.getElementById('btnFiltros'), t = n();
    b.classList.toggle('active', t > 0);
    b.querySelector('b').textContent = t || ''; b.querySelector('b').hidden = !t;
    var c = document.getElementById('bibPuestos'); c.hidden = !t;
    c.innerHTML = t ? puestos() + '<button type="button" class="bf-quitar" data-bf="limpiar">Quitar todo</button>' : '';
  }
  function puestos() {
    var o = '';
    for (var k in sel) sel[k].forEach(function (v) { o += '<button type="button" class="bf-puesto" data-cat="' + k + '" data-v="' + esc(v) + '" aria-label="Quitar ' + esc(label(k, v)) + '"><span>' + esc(label(k, v)) + '</span><i aria-hidden="true">✕</i></button>'; });
    return o;
  }

  /* ── PANEL ──────────────────────────────────────────────── */
  function open(t) {
    if (t) tab = t;
    q = ''; todo = false;
    if (!box) crea();
    antes = document.activeElement;
    box.classList.add('open'); pinta(true);
    if (window.matchMedia('(min-width: 769px)').matches) document.getElementById('bfQ').focus();
  }
  function close() { if (!box || !box.classList.contains('open')) return; box.classList.remove('open'); if (antes && antes.focus) antes.focus({ preventScroll: true }); }
  function crea() {
    box = document.createElement('div'); box.className = 'modal-overlay bf-ov'; box.id = 'bfPanel';
    box.innerHTML = '<div class="modal bf" role="dialog" aria-modal="true" aria-labelledby="bfT">' +
      '<div class="bf__h"><h2 id="bfT">Filtros</h2><div class="bf__q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg><input type="search" id="bfQ" placeholder="Busca estudio, persona o saga" aria-label="Buscar entre todos los filtros" autocomplete="off"></div><button type="button" class="modal__close" aria-label="Cerrar">✕</button></div>' +
      '<div class="bf__m"><nav class="bf__n" aria-label="Apartados"></nav><div class="bf__c" tabindex="-1"></div></div>' +
      '<div class="bf__f"><div class="bf__sel"></div><div class="bf__r"><div class="bf__tira" aria-hidden="true"></div><button type="button" class="btn btn-secondary" data-bf="limpiar">Quitar todo</button><button type="button" class="btn btn-primary" data-bf="ver" aria-live="polite"></button></div></div></div>';
    document.body.appendChild(box);
    box.addEventListener('click', function (e) {
      if (e.target === box || e.target.closest('.modal__close') || e.target.closest('[data-bf="ver"]')) { close(); return; }
      var b = e.target.closest('button'); if (!b) return;
      var d = b.dataset;
      if (d.tab) { tab = d.tab; q = ''; todo = false; document.getElementById('bfQ').value = ''; pinta(true); }
      else if (d.rol != null) { rol = d.rol; todo = false; pinta(true); }
      else if (d.decada) decada(d.decada);
      else if (d.bf === 'todo') { todo = true; pinta(); }
      else if (d.bf === 'limpiar') clear();
      else if (d.bf === 'completar') completar();
      else if (d.cat) toggle(d.cat, d.v);
    });
    document.getElementById('bfQ').addEventListener('input', function () { q = this.value; pinta(true); });
    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('open')) return;
      if (e.key === 'Escape') { close(); return; }
      if (e.key !== 'Tab') return;
      var fs = [].filter.call(box.querySelectorAll('button, input'), function (x) { return x.offsetParent && !x.disabled; }), a = fs[0], z = fs[fs.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    });
  }
  function decada(d) {
    var ys = Object.keys(cuenta('ano')).filter(function (y) { return y.slice(0, 3) === d; }), all = ys.every(function (y) { return sel.ano.indexOf(y) >= 0; });
    sel.ano = sel.ano.filter(function (y) { return ys.indexOf(y) < 0; }).concat(all ? [] : ys); cambio();
  }

  function on(cat, v) { return sel[cat].indexOf(v) >= 0; }
  function attrs(cat, v) { return ' type="button" data-cat="' + cat + '" data-v="' + esc(v) + '" aria-pressed="' + on(cat, v) + '"'; }
  function orden(m) { return Object.keys(m).sort(function (a, b) { return m[b].length - m[a].length || a.localeCompare(b, 'es'); }); }
  function js(k) { return k + (k === 1 ? ' juego' : ' juegos'); }
  function media(l) { var s = 0, k = 0; l.forEach(function (g) { var x = GT.Registro.getNotaMedia(g.id); if (x != null) { s += x; k++; } }); return k ? s / k : null; }
  function mejor(l) { return l.filter(function (g) { return g.portadaUrl; }).sort(function (a, b) { return (GT.Registro.getNotaMedia(b.id) || 0) - (GT.Registro.getNotaMedia(a.id) || 0); })[0]; }
  function foto(g) { return g ? '<img src="' + esc(U.thumb(g.portadaUrl)) + '" alt="" loading="lazy" style="object-position:' + esc(g.portadaPos || 'center top') + '" onerror="this.remove()">' : ''; }
  function corta(ks, tope) { return todo ? ks : ks.slice(0, tope).concat(ks.slice(tope).filter(function (k) { return on(tab, k); })); }
  function mas(ks, tope, que) { return !todo && ks.length > tope ? '<button type="button" class="bf-mas" data-bf="todo">Ver ' + que + ' (' + ks.length + ')</button>' : ''; }

  function tarjeta(cat, v, l) { // estudio o saga: con la portada de su juego mejor puntuado
    var m = media(l);
    return '<button class="bf-tj"' + attrs(cat, v) + '>' + foto(mejor(l)) + '<span class="bf-tj__t"><b>' + esc(v) + '</b><small>' + js(l.length) + (m == null ? '' : ' · media ' + U.formatScore(m)) + '</small></span></button>';
  }
  function iniciales(v) { var p = v.replace(/["“”]/g, '').split(' '); return (p[0][0] + (p.length > 1 ? p[p.length - 1][0] : '')).toUpperCase(); }
  function rolesDe(v, l) { var r = []; l.forEach(function (g) { var c = C.de(g); Object.keys(C.ROLES).forEach(function (k) { if (r.indexOf(k) < 0 && (c[k] || []).some(function (x) { return C.norm(x) === C.norm(v); })) r.push(k); }); }); return r; }
  function persona(v, l) {
    return '<button class="bf-pe"' + attrs('per', v) + '><i aria-hidden="true">' + esc(iniciales(v)) + '</i><span><b>' + esc(v) + '</b><small>' + rolesDe(v, l).map(function (r) { return C.ROLES[r]; }).join(', ') + '</small><small class="bf-pe__j">' + esc(l.slice(0, 2).map(function (g) { return g.titulo; }).join(', ')) + (l.length > 2 ? ' y ' + (l.length - 2) + ' más' : '') + '</small></span><em>' + l.length + '</em></button>';
  }
  function chip(cat, v, k) { return '<button class="bf-ch' + (k ? '' : ' is-0') + '"' + attrs(cat, v) + '>' + esc(label(cat, v)) + ' <em>' + k + '</em></button>'; }
  function opciones(cat) { // apartados con lista cerrada
    var m = cuenta(cat), l = CATS[cat].l;
    return '<h3>' + CATS[cat].n + '</h3><div class="bf-ops">' + Object.keys(l).map(function (v) {
      var k = (m[v] || []).length;
      return '<button class="bf-op' + (k ? '' : ' is-0') + '"' + attrs(cat, v) + '><span><b>' + l[v][0] + '</b>' + (typeof l[v][1] === 'string' ? '<small>' + l[v][1] + '</small>' : '') + '</span><em>' + k + '</em></button>';
    }).join('') + '</div>';
  }

  var VISTA = {
    est: function () { var m = cuenta('est'), ks = orden(m); return '<div class="bf-tjs">' + corta(ks, 24).map(function (v) { return tarjeta('est', v, m[v]); }).join('') + '</div>' + mas(ks, 24, 'todos los estudios'); },
    sag: function () { var m = cuenta('sag'), ks = orden(m); return '<div class="bf-tjs">' + corta(ks, 24).map(function (v) { return tarjeta('sag', v, m[v]); }).join('') + '</div>' + mas(ks, 24, 'todas las sagas'); },
    per: function () {
      var m = cuenta('per'), ks = orden(m).filter(function (v) { return !rol || on('per', v) || rolesDe(v, m[v]).indexOf(rol) >= 0; });
      return '<div class="bf-roles" role="group" aria-label="Trabajo">' + [''].concat(Object.keys(C.ROLES)).map(function (r) { return '<button type="button" data-rol="' + r + '" aria-pressed="' + (r === rol) + '">' + (r ? C.ROLES[r] : 'Todos') + '</button>'; }).join('') + '</div>' +
        '<div class="bf-pes">' + corta(ks, 24).map(function (v) { return persona(v, m[v]); }).join('') + '</div>' + mas(ks, 24, 'todos los creadores') + avisoFaltan();
    },
    gen: function () { var m = cuenta('gen'); GT.Biblioteca.getAllGenres().concat('Cooperativo').forEach(function (g) { m[g] = m[g] || []; }); return '<div class="bf-chs">' + orden(m).map(function (v) { return chip('gen', v, m[v].length); }).join('') + '</div>'; },
    pla: function () {
      var m = cuenta('pla'), left = GT.Biblioteca.getAllPlatforms(); left.forEach(function (p) { m[p] = m[p] || []; });
      return FAMILIAS.map(function (f) {
        var ps = left.filter(function (p) { return f[1].test(p); }); left = left.filter(function (p) { return ps.indexOf(p) < 0; });
        return ps.length ? '<h3>' + f[0] + '</h3><div class="bf-chs">' + ps.sort(function (a, b) { return m[b].length - m[a].length; }).map(function (p) { return chip('pla', p, m[p].length); }).join('') + '</div>' : '';
      }).join('');
    },
    ano: function () {
      var m = cuenta('ano'), all = {}, max = 1; GT.Biblioteca.getAll().forEach(function (g) { facetas()[g.id].ano.forEach(function (y) { all[y.slice(0, 3)] = 1; }); });
      Object.keys(m).forEach(function (y) { max = Math.max(max, m[y].length); });
      return '<div class="bf-dec">' + Object.keys(all).sort().reverse().map(function (d) {
        var t = 0, bars = '', k; for (k = 0; k < 10; k++) { var y = d + k, c = (m[y] || []).length; t += c;
          bars += '<button class="bf-an' + (c || on('ano', y) ? '' : ' is-0') + '"' + attrs('ano', y) + (c || on('ano', y) ? '' : ' disabled') + ' aria-label="' + y + ', ' + js(c) + '"><em>' + (c || '') + '</em><i style="--p:' + Math.sqrt(c / max).toFixed(3) + '"></i><b>' + y.slice(2) + '</b></button>'; }
        return '<section><button type="button" class="bf-dec__h" data-decada="' + d + '"><b>' + d + '0–' + d + '9</b><small>' + js(t) + '</small></button><div class="bf-ans">' + bars + '</div></section>';
      }).join('') + '</div>';
    },
    ver: function () { return opciones('edi') + opciones('sal'); },
    ref: function () { return opciones('jug') + opciones('not') + opciones('dur'); }
  };
  function busca() { // en todos los apartados a la vez
    var t = C.norm(q), o = '';
    ['est', 'per', 'sag', 'gen', 'pla'].forEach(function (cat) {
      var m = cuenta(cat), ks = orden(m).filter(function (v) { return (' ' + C.norm(v)).indexOf(' ' + t) >= 0 || (t.length > 3 && C.norm(v).indexOf(t) >= 0); }).slice(0, 12); if (!ks.length) return;
      o += '<h3>' + CATS[cat].n + '</h3><div class="' + (cat === 'per' ? 'bf-pes' : cat === 'gen' || cat === 'pla' ? 'bf-chs' : 'bf-tjs') + '">' + ks.map(function (v) { return cat === 'per' ? persona(v, m[v]) : cat === 'gen' || cat === 'pla' ? chip(cat, v, m[v].length) : tarjeta(cat, v, m[v]); }).join('') + '</div>';
    });
    if (/^(19|20)\d\d$/.test(t)) o += '<h3>Años</h3><div class="bf-chs">' + chip('ano', t, (cuenta('ano')[t] || []).length) + '</div>';
    return o || '<p class="bf-nada">No hay nada con «' + esc(q) + '». Prueba con el apellido o con parte del nombre.</p>';
  }

  function pinta(arriba) {
    if (!box) return;
    var c = box.querySelector('.bf__c'), y = c.scrollTop, act = box.contains(document.activeElement) && document.activeElement.dataset, k = act && act.cat && { c: act.cat, v: act.v };
    box.querySelector('.bf__n').innerHTML = MENU.map(function (m) { var t = (m[2] || [m[0]]).reduce(function (a, x) { return a + sel[x].length; }, 0); return '<button type="button" data-tab="' + m[0] + '" aria-current="' + (!q.trim() && tab === m[0]) + '">' + m[1] + (t ? '<b>' + t + '</b>' : '') + '</button>'; }).join('');
    c.innerHTML = q.trim() ? busca() : VISTA[tab]();
    c.scrollTop = arriba ? 0 : y;
    var res = opt.base().filter(function (g) { return pasa(g); });
    box.querySelector('.bf__sel').innerHTML = puestos(); box.querySelector('.bf__sel').hidden = !n();
    box.querySelector('.bf__tira').innerHTML = res.slice().sort(function (a, b) { return (GT.Registro.getNotaMedia(b.id) || 0) - (GT.Registro.getNotaMedia(a.id) || 0); }).filter(function (g) { return g.portadaUrl; }).slice(0, 9).map(foto).join('');
    box.querySelector('[data-bf="ver"]').textContent = res.length ? 'Ver ' + js(res.length) : 'Ningún juego coincide';
    box.querySelector('.bf__r [data-bf="limpiar"]').disabled = !n();
    if (k) [].some.call(box.querySelectorAll('.bf__c [data-cat]'), function (b) { if (b.dataset.cat === k.c && b.dataset.v === k.v) { b.focus({ preventScroll: true }); return true; } });
    if (arriba) { var a = box.querySelector('.bf__n [aria-current="true"]'); if (a) { var nv = a.parentNode; nv.scrollLeft = a.offsetLeft - nv.clientWidth / 2 + a.offsetWidth / 2; } }
  }

  /* ── JUEGOS SIN CREADORES: se buscan en Wikipedia ───────── */
  function sinDatos() { var no = {}; try { no = JSON.parse(localStorage.getItem('bf_sin') || '{}'); } catch (e) { /* vacío */ } return GT.Biblioteca.getAll().filter(function (g) { return !g.creditos && !personas(g).length && !no[g.id]; }); }
  function avisoFaltan() {
    if (buscando) return '<p class="bf-falta" role="status">Buscando creadores: ' + buscando.i + ' de ' + buscando.t + '. Encontrados: ' + buscando.ok + '.</p>';
    var f = sinDatos().length;
    return f ? '<p class="bf-falta">Hay ' + js(f) + ' sin creadores. <button type="button" data-bf="completar">Buscarlos en Wikipedia</button></p>' : '';
  }
  function completar() {
    if (buscando) return;
    var l = sinDatos(), no = {}, fallos = 0; try { no = JSON.parse(localStorage.getItem('bf_sin') || '{}'); } catch (e) { /* vacío */ }
    buscando = { i: 0, t: l.length, ok: 0 }; pinta();
    (function sig() {
      var g = l[buscando.i];
      if (!g || fallos > 3) {
        var ok = buscando.ok; buscando = null; F = null; if (tab === 'per') pinta();
        GT.Toast.show(fallos > 3 ? 'Wikipedia no responde. Prueba dentro de un rato.' : 'Creadores añadidos a ' + js(ok), fallos > 3 ? 'error' : undefined); return;
      }
      C.lookup(g.titulo, g.fechaLanzamiento, g.desarrollador).then(function (c) {
        fallos = 0; buscando.i++;
        if (c) { buscando.ok++; GT.Biblioteca.update(g.id, { creditos: c }); } else { no[g.id] = 1; try { localStorage.setItem('bf_sin', JSON.stringify(no)); } catch (e) { /* lleno */ } }
        setTimeout(sig, 900);
      }, function () { fallos++; setTimeout(sig, 5000); });
      var av = box.querySelector('.bf-falta'); if (av) av.outerHTML = avisoFaltan();
    })();
  }

  function init(o) {
    opt = o;
    document.getElementById('btnFiltros').addEventListener('click', function () { open(); });
    document.getElementById('bibPuestos').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.cat) toggle(b.dataset.cat, b.dataset.v); else clear(); });
    lee(new URLSearchParams(location.search).get('f')); pintaBarra();
  }
  function datos() { F = null; pintaBarra(); if (box && box.classList.contains('open') && !buscando) pinta(); }

  return { init: init, apply: apply, count: n, clear: clear, solo: solo, leer: function (t) { lee(t); cambio(); }, open: open, close: close, datos: datos, estudios: estudios };
})();
