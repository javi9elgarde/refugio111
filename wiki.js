/* ============================================================
   REFUGIO 111 — El Archivo 111: la historia del videojuego
   Rutas (con el botón atrás de siempre): #/ vestíbulo · #/sala/2000 · #/pieza/{id} · #/fondo · salas de estudio y de creador en wiki-salas.js
   Contenido: wiki-data.js explica dónde está cada cosa.
   ============================================================ */
(function () {
  'use strict';
  var GT = window.GT, W = window.WIKI, P = W.piezas, U = GT.Utils;
  var TIPOS = { juego: ['Juego', 'Juegos'], consola: ['Consola', 'Consolas'], estudio: ['Estudio', 'Estudios'], persona: ['Persona', 'Personas'], anio: ['Año', 'Años'] };
  var PLAYERS = ['David', 'Javi', 'Mery'];
  var root, lastSala = {}, // por dónde ibas en cada sala
     trail = read(sessionStorage, 'wk_trail', []), seen = read(localStorage, 'wk_seen', []);

  function read(st, k, d) { try { var v = JSON.parse(st.getItem(k)); return v || d; } catch (e) { return d; } }
  function write(st, k, v) { try { st.setItem(k, JSON.stringify(v)); } catch (e) { /* sin espacio: solo se pierde la memoria del recorrido */ } }
  function esc(t) { return U.escapeHtml(t == null ? '' : String(t)); }
  function norm(t) { return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function href(id) { return P[id].ruta || P[id].tipo === 'anio' ? '#/sala/' + salaDe(id).id + '/' + P[id].y : '#/pieza/' + id; }
  function salaDe(id) { return W.salas.filter(function (s) { return P[id].y >= s.de && P[id].y <= s.a; })[0] || W.salas[W.salas.length - 1]; } // sin fecha: a la última
  function ids(tipo) { return Object.keys(P).filter(function (id) { return P[id].tipo === tipo; }); }
  var VISITABLES = Object.keys(P).filter(function (id) { return P[id].tipo !== 'anio'; });

  /* ── ENLACES: los de la pieza y los que otras hacen a ella ── */
  function links(id) {
    var o = P[id], out = [], has = {}, n = 0;
    function put(to, why) { if (to !== id && !has[to] && P[to]) { has[to] = 1; out.push({ id: to, why: why }); } }
    (o.p || []).forEach(function (x) { put(x, (o.rol && o.rol[x]) || P[x].f.split(' (')[0]); });
    (o.e || []).forEach(function (x) { put(x, 'El estudio que lo hizo'); });
    (o.c || []).forEach(function (x) { put(x, 'Donde se jugó'); });
    if (o.tipo === 'juego') saber(id).x.forEach(function (x) { if (x.id) { put(x.id, x.por); n++; } }); // lo investigado va antes que «de la misma saga»
    (o.r || []).forEach(function (x) { if (n < 2 || !/^También es de /.test(x[1])) put(x[0], x[1]); }); // y el género solo rellena si no hay nada mejor
    Object.keys(P).forEach(function (k) {
      var q = P[k];
      if (q.tipo === 'anio') return;
      if ((q.p || []).indexOf(id) >= 0 || (q.e || []).indexOf(id) >= 0 || (q.c || []).indexOf(id) >= 0) put(k, 'Salió en ' + q.f);
      // personas y estudios que trabajaron juntos en un juego
      if (o.tipo === 'persona' && (q.p || []).indexOf(id) >= 0) (q.e || []).forEach(function (x) { put(x, 'Donde hizo ' + q.t); });
      if (o.tipo === 'estudio' && (q.e || []).indexOf(id) >= 0) (q.p || []).forEach(function (x) { put(x, 'Trabajó en ' + q.t); });
      (q.r || []).forEach(function (x) { if (x[0] === id) put(k, 'Desde aquí también se llega'); });
    });
    var y = 'a' + o.y;
    if (P[y]) put(y, 'Todo lo que pasó aquel año');
    return out;
  }
  function gamesOf(id) {
    return ids('juego').filter(function (g) { var q = P[g]; return (q.e || []).concat(q.p || [], q.c || []).indexOf(id) >= 0; });
  }

  /* ── VUESTRA BIBLIOTECA ─────────────────────────────────── */
  var _lib = {};
  function lib(id) { // { game, otra }: el vuestro, o una reedición suya
    return id in _lib ? _lib[id] : (_lib[id] = P[id].casa ? { game: GT.Biblioteca.getById(P[id].casa) } : GT.Archivo.busca(P[id]));
  }
  /* ── LO INVESTIGADO (js/saber-data.js): cómo nació, curiosidades y conexiones con su porqué ── */
  var SABER = window.GT_SABER || {}, _tit = null, _mus = {};
  function saber(id) { // x: [{ id: pieza si lo tenéis, t, y, por }]
    var l = lib(id), g = l && !l.otra && l.game, s = g && (SABER[g.titulo.trim() + '|' + parseInt(g.fechaLanzamiento, 10)] || SABER[g.titulo.trim()]);
    if (!s) return { o: '', c: [], x: [] };
    if (!_tit) { _tit = {}; ids('juego').forEach(function (k) { [P[k].t].concat(P[k].a || []).forEach(function (n) { _mus[norm(n)] = k; }); }); // los que no tenéis pueden estar en el museo
      GT.Biblioteca.getAll().forEach(function (b) { var t = b.titulo.trim(); _tit[t] = _tit[t] || b.id; _tit[t + '|' + parseInt(b.fechaLanzamiento, 10)] = b.id; }); }
    return { o: s.o, c: s.c, x: s.x.map(function (x) { var b = _tit[x[0] + '|' + x[1]] || _tit[x[0]]; return { id: b ? GT.ArchivoCasa.juego(b) : _mus[norm(x[0])] || '', t: x[0], y: x[1], por: x[2] }; }) };
  }
  function saberHtml(s) {
    var fuera = s.x.filter(function (x) { return !x.id; });
    if (!s.c.length && !fuera.length) return '';
    return '<section class="wk-sab">' + (s.c.length ? '<h2>Curiosidades</h2><ol>' + s.c.map(function (c) {
      var web = c[1].split('/')[2].toLowerCase().replace(/^www\./, ''), t = '<p>' + esc(c[0]) + '</p>';
      return '<li>' + (c[2] ? '<details><summary>Destripa la historia. Tocar para leerla</summary>' + t + '</details>' : t) + '<a href="' + esc(c[1]) + '" target="_blank" rel="noopener">' + esc(web) + '</a></li>';
    }).join('') + '</ol>' : '') +
    (fuera.length ? '<h2>También conecta con</h2><ul>' + fuera.map(function (x) { return '<li><b>' + esc(x.t) + '</b> <small>' + x.y + '</small><p>' + esc(x.por) + '</p></li>'; }).join('') + '</ul>' : '') + '</section>';
  }
  function plays(id) {
    var l = lib(id); if (!l) return [];
    return PLAYERS.map(function (p) {
      var rs = GT.Registro.getAll().filter(function (r) { return r.jugador === p && r.juegoId === l.game.id; });
      if (!rs.length) return null;
      var f = GT.Registro.firstNota(p, l.game.id);
      return { p: p, nota: f ? parseFloat(f.nota) : null };
    }).filter(Boolean);
  }
  function face(p, extra) { return '<img class="wk-face" src="cara_' + p.toLowerCase() + '.png" alt="' + p + '" title="' + p + (extra || '') + '">'; }

  /* ── PORTADAS ───────────────────────────────────────────── */
  function igdb(size, img) { return 'https://images.igdb.com/igdb/image/upload/' + size + '/' + img + '.jpg'; }
  function cover(id) { return P[id].casa ? GT.ArchivoCasa.portada(id) : W.portadas[id] ? igdb('t_cover_big_2x', W.portadas[id][0]) : ''; }
  function wide(id) { var l = lib(id); return l && !l.otra && l.game.portadaUrl ? U.thumb(l.game.portadaUrl, 1280) : W.portadas[id] ? igdb('t_1080p', W.portadas[id][1]) : ''; }
  function paint() {
    root.querySelectorAll('img[data-cover]').forEach(function (el) {
      var id = el.dataset.cover, u = el.dataset.wide ? wide(id) : el.dataset.mini ? cover(id).replace('_big_2x', '_big') : cover(id);
      if (!u || el.getAttribute('src') === u) return;
      el.onload = function () { el.classList.add('is-ok'); };
      el.onerror = function () { el.classList.remove('is-ok'); };
      el.src = u;
    });
  }

  /* ── DIBUJOS DE LAS CONSOLAS (propios) ──────────────────── */
  function svg(body) { return '<svg viewBox="0 0 220 180" aria-hidden="true">' + body + '</svg>'; }
  function rib(n, x, y, w, gap, c) { var s = ''; for (var i = 0; i < n; i++) s += '<rect x="' + x + '" y="' + (y + i * gap) + '" width="' + w + '" height="2.5" fill="' + c + '"/>'; return s; }
  var DIBUJO = Object.assign(window.WIKI_DIBUJOS, {
    ps2: svg('<path d="M70 166h80l8 8H62z" fill="#2b50d8"/><rect x="78" y="14" width="64" height="152" rx="3" fill="#15171d"/><rect x="78" y="14" width="24" height="152" rx="3" fill="#22252e"/>' + rib(20, 104, 24, 36, 5, '#2c303b') + '<rect x="84" y="24" width="5" height="60" rx="2" fill="#0b0c10"/><rect x="84" y="140" width="12" height="5" rx="1" fill="#ff4438"/><rect x="104" y="130" width="36" height="28" fill="#0d0e12"/><rect x="109" y="136" width="26" height="6" rx="1" fill="#3a3f4d"/><rect x="109" y="147" width="26" height="6" rx="1" fill="#3a3f4d"/>'),
    dreamcast: svg('<path d="M34 78h152l12 62q0 10-10 10H32q-10 0-10-10z" fill="#e9ebee"/><path d="M34 78h152l4 20H30z" fill="#fff"/><ellipse cx="110" cy="92" rx="56" ry="24" fill="#d5d9df"/><ellipse cx="110" cy="88" rx="56" ry="24" fill="#f6f7f9"/><path d="M110 80l8 13h-16z" fill="#ff7a1a"/><g fill="#c2c7d0"><rect x="36" y="122" width="28" height="14" rx="4"/><rect x="76" y="122" width="28" height="14" rx="4"/><rect x="116" y="122" width="28" height="14" rx="4"/><rect x="156" y="122" width="28" height="14" rx="4"/></g><g fill="#7f8794"><rect x="42" y="127" width="16" height="4"/><rect x="82" y="127" width="16" height="4"/><rect x="122" y="127" width="16" height="4"/><rect x="162" y="127" width="16" height="4"/></g>'),
    gba: svg('<path d="M40 46q70-14 140 0 24 6 26 44 0 34-22 42-74 14-148 0-22-8-22-42 2-38 26-44z" fill="#6656c8"/><path d="M42 50q68-13 136 0" stroke="#9c90ee" stroke-width="4" fill="none"/><rect x="62" y="52" width="96" height="72" rx="8" fill="#22202f"/><rect x="72" y="60" width="76" height="52" fill="#a9c7a0"/><path d="M72 96l18-14 16 10 20-20 22 18v22H72z" fill="#5f8f6b"/><g fill="#d9d6ea"><rect x="33" y="76" width="22" height="8" rx="2"/><rect x="40" y="69" width="8" height="22" rx="2"/></g><circle cx="190" cy="76" r="8" fill="#d9d6ea"/><circle cx="172" cy="88" r="8" fill="#d9d6ea"/>'),
    gamecube: svg('<path d="M66 40h88v-14q0-8-8-8H74q-8 0-8 8z" fill="none" stroke="#41379a" stroke-width="9"/><rect x="44" y="38" width="132" height="124" rx="10" fill="#5b4bc4"/><rect x="44" y="38" width="132" height="66" rx="10" fill="#7466dd"/><circle cx="110" cy="72" r="29" fill="#5b4bc4"/><circle cx="110" cy="72" r="22" fill="#c9c5ea"/><path d="M110 60l11 6v12l-11 6-11-6V66z" fill="#5b4bc4"/><g fill="#2b2466"><circle cx="66" cy="128" r="9"/><circle cx="95" cy="128" r="9"/><circle cx="125" cy="128" r="9"/><circle cx="154" cy="128" r="9"/><rect x="58" y="146" width="44" height="5" rx="2"/><rect x="118" y="146" width="44" height="5" rx="2"/></g>'),
    xbox: svg('<path d="M24 66h172l10 70q0 12-12 12H26q-12 0-12-12z" fill="#17191c"/><path d="M24 66L66 36h88l42 30z" fill="#2b2f34"/><path d="M58 40q52 34 104 0M46 64q64-32 128 0" stroke="#0f1113" stroke-width="7" fill="none"/><circle cx="110" cy="54" r="15" fill="#0f1113"/><circle cx="110" cy="54" r="11" fill="#8ddb1f"/><path d="M104 48l12 12M116 48l-12 12" stroke="#2f5c00" stroke-width="3"/><g fill="#3b4046"><circle cx="42" cy="120" r="11"/><circle cx="78" cy="120" r="11"/><circle cx="142" cy="120" r="11"/><circle cx="178" cy="120" r="11"/></g><rect x="66" y="82" width="88" height="9" rx="2" fill="#3b4046"/>'),
    pc: svg('<rect x="22" y="20" width="118" height="100" rx="9" fill="#ddd5bf"/><rect x="33" y="30" width="96" height="74" rx="8" fill="#20242c"/><path d="M39 36h84v62H39z" fill="#0f3d2e"/><path d="M39 78l24-20 18 14 22-24 20 20v30H39z" fill="#3fae6b"/><path d="M60 120h42l8 20H52z" fill="#c9c0a6"/><rect x="154" y="20" width="48" height="138" rx="5" fill="#ddd5bf"/><rect x="160" y="30" width="36" height="10" fill="#c0b79c"/><rect x="160" y="45" width="36" height="10" fill="#c0b79c"/><circle cx="178" cy="78" r="6" fill="#a89f85"/><circle cx="178" cy="78" r="2.5" fill="#58d68d"/>' + rib(6, 162, 112, 32, 6, '#b5ac91') + '<path d="M20 146h122l8 16H12z" fill="#e8e1cd"/><path d="M26 151h108M24 156h112" stroke="#b5ac91" stroke-width="2"/>'),
    ngage: svg('<path d="M36 52q74-22 148 0 20 8 20 38 0 36-26 44-68 16-136 0-26-8-26-44 0-30 20-38z" fill="#8d97a5"/><path d="M42 58q68-19 136 0 16 6 16 32 0 30-20 37-64 14-128 0-20-7-20-37 0-26 16-32z" fill="#3c4450"/><rect x="82" y="58" width="56" height="66" rx="4" fill="#12151a"/><rect x="87" y="64" width="46" height="54" fill="#9fd0ee"/><path d="M87 118V96l14-12 12 10 20-18v42z" fill="#2f77a8"/><g fill="#cdd4dd"><circle cx="54" cy="88" r="15"/></g><circle cx="54" cy="88" r="7" fill="#3c4450"/><g fill="#cdd4dd"><rect x="148" y="68" width="10" height="8" rx="2"/><rect x="162" y="68" width="10" height="8" rx="2"/><rect x="176" y="70" width="8" height="8" rx="2"/><rect x="148" y="82" width="10" height="8" rx="2"/><rect x="162" y="82" width="10" height="8" rx="2"/><rect x="176" y="84" width="8" height="8" rx="2"/><rect x="148" y="96" width="10" height="8" rx="2"/><rect x="162" y="96" width="10" height="8" rx="2"/></g>'),
    nds: svg('<rect x="36" y="10" width="148" height="76" rx="9" fill="#cfd4db"/><rect x="68" y="20" width="84" height="56" rx="3" fill="#1b1e25"/><path d="M73 25h74v46H73z" fill="#7cc4f2"/><path d="M73 71V56q18-14 36 0t38-4v19z" fill="#4c9b54"/><rect x="50" y="86" width="120" height="7" fill="#8e96a3"/><rect x="30" y="93" width="160" height="78" rx="9" fill="#e4e8ed"/><rect x="68" y="102" width="84" height="58" rx="3" fill="#1b1e25"/><path d="M73 107h74v48H73z" fill="#f3efe0"/><path d="M84 146q14-34 26-14t26-18" stroke="#e0485a" stroke-width="3" fill="none"/><g fill="#6d7582"><rect x="38" y="122" width="22" height="7"/><rect x="45.500" y="114.500" width="7" height="22"/><circle cx="171" cy="116" r="5"/><circle cx="171" cy="136" r="5"/><circle cx="161" cy="126" r="5"/><circle cx="181" cy="126" r="5"/></g><path d="M196 150L140 118" stroke="#1b1e25" stroke-width="4" stroke-linecap="round"/>'),
    psp: svg('<path d="M38 48h144q30 0 30 42t-30 42H38Q8 132 8 90t30-42z" fill="#14161a"/><path d="M40 52h140q24 0 26 26" stroke="#5a606b" stroke-width="2.500" fill="none"/><rect x="50" y="56" width="120" height="68" rx="2" fill="#060709"/><path d="M53 59h114v62H53z" fill="#1d4e89"/><path d="M53 121V98q30-26 58-6t56-14v43z" fill="#ff9f43"/><circle cx="146" cy="74" r="8" fill="#ffe9b8"/><g fill="#3a3f48"><path d="M29 66l6 8h-12zM29 100l6-8h-12zM14 83l8-6v12zM44 83l-8-6v12z"/><circle cx="191" cy="70" r="5.500"/><circle cx="191" cy="96" r="5.500"/><circle cx="178" cy="83" r="5.500"/><circle cx="204" cy="83" r="5.500"/></g>')
  });

  /* ── PIEZAS ─────────────────────────────────────────────── */
  var POSTER = window.WIKI_POSTERS, FOTOS = window.WIKI_FOTOS;
  var ART = { // lo que se ve de cada pieza (sin enlace)
    juego: function (id) {
      var o = P[id], con = (o.c || [])[0] || 'pc';
      return '<span class="wk-box" data-con="' + con + '" style="--h:' + hue(id) + '"><span class="wk-box__f"><span class="wk-box__t">' + esc(o.t) + '</span><img data-cover="' + id + '" alt=""></span></span>';
    },
    consola: function (id) { return '<span class="wk-con">' + (POSTER[id] ? '<img src="' + POSTER[id].sola + '" alt="" draggable="false">' : DIBUJO[id]) + '</span>'; },
    estudio: function (id) {
      var l = GT.Estudios.logo(P[id].t);
      return l ? '<span class="wk-plaque wk-plaque--l"><i>' + l + '</i><b>' + esc(P[id].t) + '</b></span>' : '<span class="wk-plaque"><small>Estudio</small><b>' + esc(P[id].t) + '</b></span>';
    },
    persona: function (id) {
      return '<span class="wk-head"><span class="wk-head__i">' + (FOTOS[id] ? '<img src="creadores/' + id + '.webp" alt="" loading="lazy" draggable="false">' : '') + esc(P[id].t.replace(/ y .*? /, ' ').split(' ').map(function (w) { return w[0]; }).slice(0, 2).join('')) + '</span><b>' + esc(P[id].t) + '</b></span>';
    }
  };
  function hue(id) { var h = 0; for (var i = 0; i < id.length; i++) h = (h * 37 + id.charCodeAt(i)) % 360; return h; }
  function art(id) { return ART[P[id].tipo](id); }
  function piece(id) {
    var o = P[id], who = o.tipo === 'juego' ? plays(id) : [];
    var label = o.t + ', ' + TIPOS[o.tipo][0].toLowerCase() + (who.length ? ', jugado por ' + who.map(function (w) { return w.p; }).join(' y ') : '');
    return '<a class="wk-pz wk-pz--' + o.tipo + (seen.indexOf(id) >= 0 ? ' is-seen' : '') + '" href="' + href(id) + '" aria-label="' + esc(label) + '">' + art(id) +
      '<span class="wk-pz__n">' + (o.tipo === 'juego' || o.tipo === 'consola' ? esc(o.t) : '') + '</span>' +
      (who.length ? '<span class="wk-pz__w">' + who.map(function (w) { return face(w.p); }).join('') + '</span>' : '') + '</a>';
  }

  /* ── VESTÍBULO ──────────────────────────────────────────── */
  function vestibulo() {
    return '<header class="wk-v__h"><p>La historia del videojuego, contada por el Refugio</p><h1 tabindex="-1">El Archivo 111</h1>' +
      '<p class="wk-v__s">De 1958 a hoy en nueve salas, una por época. Y otra más para cada estudio y cada gran creador.</p>' +
      '<div class="wk-v__b">' + (trail.length ? '<a class="wk-btn wk-btn--on" href="#/pieza/' + trail[trail.length - 1] + '">Seguir por ' + esc(P[trail[trail.length - 1]].t) + '</a>' : '') +
      '<button type="button" class="wk-btn" data-act="azar">Sorpréndeme</button><a class="wk-btn" href="#/fondo">Buscar en el Archivo</a></div></header>' +
      '<div class="wk-doors">' + W.salas.map(function (s) {
        var per = s.de + (s.a > 2090 ? '–hoy' : '–' + s.a);
        var inn = '<span class="wk-door__p">' + per + '</span><span class="wk-door__n">' + esc(s.n) + '</span><span class="wk-door__s">' + esc(s.s) + '</span>';
        return '<a class="wk-door wk-door--' + s.id + '" href="#/sala/' + s.id + '"><i class="wk-door__art" aria-hidden="true"></i><i class="wk-door__c" aria-hidden="true">' + s.i.map(function (c) { return DIBUJO[c]; }).join('') + '</i>' + inn + '</a>';
      }).join('') + '</div>' + GT.WikiSalas.puertas();
  }

  /* ── SALA ───────────────────────────────────────────────── */
  function per(s) { return s.de + (s.a > 2090 ? '–hoy' : '–' + s.a); }
  function aniosDe(s) { return Object.keys(P).filter(function (k) { return P[k].tipo === 'anio' && P[k].y >= s.de && P[k].y <= s.a; }).map(function (k) { return P[k].y; }).sort(); }
  function sala(s) {
    var years = aniosDe(s), at = W.salas.indexOf(s), sig = W.salas[at + 1], ant = W.salas[at - 1];
    return '<header class="wk-s__h"><a class="wk-back" href="#/">Vestíbulo</a><h1 tabindex="-1">' + esc(s.n) + ' <small>' + per(s) + '</small></h1>' +
      '<nav class="wk-rail" aria-label="Años">' + years.map(function (y) { return '<button type="button" data-year="' + y + '" class="y' + y + '">' + y + '</button>'; }).join('') + '</nav>' +
      '<span class="wk-count" title="Piezas que has visitado">' + seen.length + ' / ' + VISITABLES.length + ' vistas</span>' +
      '<button type="button" class="wk-btn" data-act="azar">Sorpréndeme</button></header>' +
      '<div class="wk-strip" data-sala="' + s.id + '" tabindex="0" role="group" aria-label="Recorrido de la sala">' + years.map(function (y) {
        var a = P['a' + y];
        var of = function (t) { return VISITABLES.filter(function (id) { return P[id].y === y && P[id].tipo === t; }); };
        var top = of('consola').concat(of('juego')), rest = of('persona').concat(of('estudio'));
        // las dos baldas quedan parejas: arriba consolas y juegos; abajo, los que no caben, personas y estudios
        var cut = Math.max(of('consola').length + 2, Math.ceil((top.length + rest.length) / 2));
        cut = Math.min(cut, top.length);
        return '<section class="wk-bay y' + y + '" id="wk-' + y + '" aria-labelledby="wkh-' + y + '"><div class="wk-year"><h2 id="wkh-' + y + '">' + y + '</h2><p class="wk-year__l">' + esc(a.lema) + '</p><p>' + esc(a.txt) + '</p>' +
          '<ul>' + a.hitos.map(function (h) { return '<li><a href="' + href(h[2]) + '"><b>' + h[0] + '</b> ' + esc(h[1]) + '</a></li>'; }).join('') + '</ul></div>' +
          '<div class="wk-shelves"><div class="wk-shelf">' + top.slice(0, cut).map(piece).join('') + '</div><div class="wk-shelf">' + top.slice(cut).concat(rest).map(piece).join('') + '</div></div></section>';
      }).join('') + '<section class="wk-bay wk-bay--end"><p>' + (sig ? 'Aquí se acaba la sala. En la de al lado sigue la historia.' : 'Hasta aquí, por ahora. Lo siguiente todavía se está haciendo.') + '</p>' + (sig ? '<a class="wk-btn wk-btn--on" href="#/sala/' + sig.id + '">Pasar a ' + esc(sig.n) + ', ' + per(sig) + '</a>' : '') + (ant ? '<a class="wk-btn" href="#/sala/' + ant.id + '">Volver a ' + esc(ant.n) + ', ' + per(ant) + '</a>' : '') + '<a class="wk-btn" href="#/">Vestíbulo</a><a class="wk-btn" href="#/fondo">Ver todas las piezas</a></section></div>';
  }
  function wireSala(sala, year) {
    var st = root.querySelector('.wk-strip'), rail = root.querySelectorAll('[data-year]');
    function horiz() { return st.scrollWidth > st.clientWidth + 4; }
    function go(y, smooth) {
      var b = document.getElementById('wk-' + y); if (!b) return;
      var beh = smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'instant';
      if (horiz()) st.scrollTo({ left: b.offsetLeft, behavior: beh });
      else window.scrollTo({ top: b.getBoundingClientRect().top + window.scrollY - 170, behavior: beh });
    }
    rail.forEach(function (b) { b.addEventListener('click', function () { st.dispatchEvent(new Event('keydown')); go(b.dataset.year, true); }); });
    // la rueda del ratón avanza por la sala; en los extremos vuelve a mover la página
    st.addEventListener('wheel', function (e) {
      if (!horiz() || e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      var d = e.deltaY * (e.deltaMode === 1 ? 32 : 1), max = st.scrollWidth - st.clientWidth;
      if ((d > 0 && st.scrollLeft >= max - 2) || (d < 0 && st.scrollLeft <= 1)) return;
      e.preventDefault(); st.scrollLeft += d;
    }, { passive: false });
    arrastrar(st, horiz);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) rail.forEach(function (b) { var on = 'wk-' + b.dataset.year === e.target.id, n = b.parentNode; b.setAttribute('aria-current', String(on)); if (on) n.scrollLeft = b.offsetLeft - n.offsetLeft - (n.clientWidth - b.offsetWidth) / 2; }); });
    }, { rootMargin: horiz() ? '0% -65% 0% -34%' : '-35% 0% -60% 0%' });
    root.querySelectorAll('.wk-bay[id]').forEach(function (b) { io.observe(b); });
    if (year) go(year);
    else if (horiz()) st.scrollLeft = lastSala[sala] || 0; else window.scrollTo({ top: lastSala[sala] || 0, behavior: 'instant' });
  }
  // con el ratón la sala se agarra y se arrastra, y al soltar sigue un poco. Con el dedo ya lo hace el navegador
  function arrastrar(st, horiz) {
    var x0 = null, left, lx, lt, v = 0, moved = false, raf = 0;
    function para() { cancelAnimationFrame(raf); raf = 0; }
    st.addEventListener('dragstart', function (e) { e.preventDefault(); }); // que no se lleve la carátula o el enlace
    st.addEventListener('wheel', para, { passive: true });
    st.addEventListener('keydown', para);
    st.addEventListener('pointerdown', function (e) {
      para(); moved = false;
      if (e.pointerType !== 'mouse' || e.button || !horiz()) return;
      x0 = lx = e.clientX; left = st.scrollLeft; lt = e.timeStamp; v = 0;
    });
    st.addEventListener('pointermove', function (e) {
      if (x0 === null) return;
      if (!(e.buttons & 1)) { x0 = null; return; } // se soltó fuera de la ventana
      if (!moved) {
        if (Math.abs(e.clientX - x0) < 6) return; // un clic con algo de pulso sigue siendo un clic
        moved = true; st.setPointerCapture(e.pointerId); st.classList.add('is-drag');
      }
      st.scrollLeft = left - (e.clientX - x0);
      var dt = e.timeStamp - lt; if (dt > 0) { v = v * 0.6 + (lx - e.clientX) / dt * 0.4; lx = e.clientX; lt = e.timeStamp; }
    });
    function suelta(e) {
      if (x0 === null) return;
      x0 = null; st.classList.remove('is-drag');
      if (!moved || e.timeStamp - lt > 80 || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      var pos = st.scrollLeft, t = performance.now();
      raf = requestAnimationFrame(function sigue(n) {
        var dt = Math.min(Math.max(n - t, 0), 40); t = n;
        pos += v * dt; v *= Math.pow(0.996, dt); st.scrollLeft = pos;
        if (st.isConnected && Math.abs(v) > 0.03 && pos > 0 && pos < st.scrollWidth - st.clientWidth) raf = requestAnimationFrame(sigue);
      });
    }
    st.addEventListener('pointerup', suelta); st.addEventListener('pointercancel', suelta);
    st.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true); // soltar encima de una pieza no la abre
  }
  function keepSala() { var st = root.querySelector('.wk-strip'); if (st) lastSala[st.dataset.sala] = st.scrollWidth > st.clientWidth + 4 ? st.scrollLeft : window.scrollY; }

  /* ── FICHA DE UNA PIEZA ─────────────────────────────────── */
  function refugioHtml(id) {
    var o = P[id], me = GT.getActivePlayer();
    if (o.tipo === 'juego') {
      var l = lib(id), who = plays(id), h = '';
      if (who.length) h = '<ul class="wk-who">' + who.map(function (w) { return '<li>' + face(w.p) + '<span>' + w.p + '</span><b>' + (w.nota == null ? 'Sin nota' : U.formatScore(w.nota)) + '</b></li>'; }).join('') + '</ul>';
      else h = '<p>' + (l ? 'Está en vuestra Biblioteca, pero nadie lo ha jugado todavía.' : 'Nadie del Refugio lo ha apuntado todavía.') + '</p>';
      if (l && l.otra) h += '<p class="wk-note">Lo que tenéis es otra versión: ' + esc(l.game.titulo) + '.</p>';
      if (!l || l.otra) h += '<button type="button" class="wk-btn wk-btn--on" data-act="anadir" data-p="' + id + '">' + (l ? 'Añadir también el original' : 'Añadir a la Biblioteca') + '</button>';
      if (l) {
        h += '<button type="button" class="wk-btn" data-act="ficha" data-g="' + esc(l.game.id) + '">Ver nuestra ficha</button>';
        var por = l.game.pendientePor || [];
        if (me && PLAYERS.indexOf(me) >= 0 && !who.some(function (w) { return w.p === me; }))
          h += por.indexOf(me) >= 0 ? '<span class="wk-note">Lo tienes en Pendientes</span>' : '<button type="button" class="wk-btn wk-btn--on" data-act="pend" data-g="' + esc(l.game.id) + '">A mis pendientes</button>';
      }
      return h;
    }
    var gs = gamesOf(id); if (!gs.length) return '';
    var ok = gs.filter(function (g) { return plays(g).length; });
    return '<p>' + (ok.length ? 'Entre los tres habéis jugado <b>' + ok.length + ' de ' + gs.length + '</b> de sus juegos del Archivo.' : 'Ninguno habéis jugado aún a sus juegos del Archivo.') + '</p>';
  }
  function door(l) {
    var o = P[l.id];
    return '<a class="wk-link wk-link--' + o.tipo + (seen.indexOf(l.id) >= 0 ? ' is-seen' : '') + '" href="' + href(l.id) + '"><span class="wk-link__a">' +
      (o.tipo === 'anio' ? '<span class="wk-yr">' + o.t + '</span>' : FOTOS[l.id] ? '<span class="wk-mono wk-mono--persona"><img src="creadores/' + l.id + '.webp" alt="" loading="lazy"></span>' : o.tipo === 'estudio' && GT.Estudios.logo(o.t) ? '<span class="wk-mono wk-mono--logo">' + GT.Estudios.logo(o.t) + '</span>' : o.tipo === 'persona' || o.tipo === 'estudio' ? '<span class="wk-mono wk-mono--' + o.tipo + '">' + esc(o.t.split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2)) + '</span>' : art(l.id)) +
      '</span><span class="wk-link__t"><b>' + esc(o.t) + '</b><small>' + esc(l.why) + '</small></span></a>';
  }
  // consola con ilustración: en vez de la cabecera normal, un póster con los colores de su sala
  function poster(id) {
    var o = P[id], c = POSTER[id], s = salaDe(id), todas = ids('consola').sort(function (a, b) { return P[a].y - P[b].y; });
    return '<header class="wk-post"><p class="wk-post__a">El Archivo 111 <span>Sala ' + (W.salas.indexOf(s) + 1) + ', ' + per(s) + '</span></p>' +
      '<div class="wk-post__h"><a href="#/sala/' + s.id + '">' + esc(s.n) + '</a><h1 tabindex="-1">' + esc(o.t) + '</h1><p>' + esc(c.de) + ', ' + esc(o.f) + '. Consola ' + (todas.indexOf(id) + 1) + ' de ' + todas.length + '</p></div>' +
      '<span class="wk-f__art"><img src="' + c.img + '" alt="' + esc(o.t) + ' con su mando y accesorios"></span>' +
      '<p class="wk-post__l"><b>' + esc(c.lema) + '</b>' + (o.dato ? '<span>' + esc(o.dato[0]) + ' ' + esc(o.dato[1]) + '</span>' : '') + '</p>' +
      '<ul class="wk-post__f">' + c.ficha.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></header>';
  }
  function ficha(id) {
    var o = P[id], ls = links(id), s = salaDe(id), groups = [['persona', 'Quién está detrás'], ['juego', o.tipo === 'juego' ? 'Juegos por los que seguir' : 'Sus juegos en el Archivo'], ['estudio', 'Estudios'], ['consola', o.tipo === 'consola' ? 'Otras consolas' : 'Dónde se jugó'], ['anio', 'Su momento']];
    if (o.tipo === 'estudio') groups.unshift(groups.splice(1, 1)[0]);
    var by = function (t) { return ls.filter(function (l) { return P[l.id].tipo === t; }); };
    var next = ls.filter(function (l) { return P[l.id].tipo !== 'anio' && seen.indexOf(l.id) < 0; })[0];
    var sb = o.tipo === 'juego' ? saber(id) : { c: [], x: [] }, ref = refugioHtml(id), chips = [], suya = o.tipo === 'estudio' || o.tipo === 'persona' ? GT.WikiSalas.de(o.t, o.tipo) : '';
    [['p', 'Quién'], ['e', 'Estudio'], ['c', 'Consola']].forEach(function (k) { (o[k[0]] || []).forEach(function (x) { if (P[x]) chips.push([k[1], x]); }); });
    if (P['a' + o.y]) chips.push(['Año', 'a' + o.y]);
    return '<div class="wk-f y' + o.y + ' wk-f--' + o.tipo + '">' + barra() +
      '<nav class="wk-trail" aria-label="Tu recorrido"><a class="wk-back" href="#/sala/' + s.id + '">Sala ' + per(s) + '</a>' +
        trail.slice(-6).map(function (t) { return t === id ? '<b aria-current="page">' + esc(P[t].t) + '</b>' : '<a href="' + href(t) + '">' + esc(P[t].t) + '</a>'; }).join('') + '</nav>' +
      '<div class="wk-tri">' + epocas(s, o.y) +
      '<article class="wk-f__m">' +
        (POSTER[id] ? poster(id) + '<div class="wk-f__t">' : '<div class="wk-f__a">' + (o.tipo === 'juego' ? '<img class="wk-f__bg" data-cover="' + id + '" data-wide="1" alt="">' : '') + '<span class="wk-f__art">' + art(id) + '</span>' + (FOTOS[id] ? '<small class="wk-f__cr">' + GT.WikiSalas.credito(id) + '</small>' : '') + '</div>' +
          '<div class="wk-f__t"><h1 tabindex="-1">' + esc(o.t) + '</h1><p class="wk-f__k">' + TIPOS[o.tipo][0] + ' · ' + esc(o.f) + '</p>') +
          '<p class="wk-f__x">' + esc(o.txt) + '</p>' +
          (o.dato && !POSTER[id] ? '<p class="wk-dato"><b>' + esc(o.dato[0]) + '</b> ' + esc(o.dato[1]) + '</p>' : '') +
          (sb.o ? '<h2>Cómo nació</h2><p>' + esc(sb.o) + '</p>' : '') +
          '<h2>' + (o.casa ? 'Qué lo une al resto' : 'Por qué está en el Archivo') + '</h2><p>' + esc(o.leg) + '</p>' +
          '<ul class="wk-chips">' + chips.map(function (c) { return '<li><a href="' + href(c[1]) + '">' + c[0] + ': <b>' + esc(P[c[1]].t) + '</b></a></li>'; }).join('') + '</ul>' +
          (suya ? '<a class="wk-next" href="' + suya + '"><small>' + (o.tipo === 'estudio' ? 'El estudio' : 'Esta persona') + ' tiene sala propia</small><b>Entrar en su sala</b><span>Con todos sus juegos de vuestra Biblioteca</span></a>' : '') +
          (ref ? '<section class="wk-ref" id="wkRef" data-p="' + id + '"><h2>En el Refugio</h2>' + ref + '</section>' : '') +
          (next ? '<a class="wk-next" href="' + href(next.id) + '"><small>Sigue por aquí</small><b>' + esc(P[next.id].t) + '</b><span>' + esc(next.why) + '</span></a>' : '') +
        '</div></article>' +
      '<section class="wk-map" aria-labelledby="wkMapH"><h2 id="wkMapH">Mapa de conexiones</h2><div class="wk-map__b" id="wkMap" data-id="' + id + '"></div><p class="wk-map__c" id="wkMapC"></p></section>' +
      saberHtml(sb) +
      '<div class="wk-links"><h2 class="wk-links__h">Todas sus conexiones</h2>' + groups.map(function (g) { var l = by(g[0]); return l.length ? '<section><h3>' + g[1] + '</h3><div class="wk-links__g">' + l.map(door).join('') + '</div></section>' : ''; }).join('') + '</div></div></div>';
  }
  function barra() {
    return '<div class="wk-bar"><form class="wk-bar__q" role="search"><input type="search" name="q" placeholder="Buscar en el Archivo…" aria-label="Buscar en el Archivo"></form>' +
      '<a class="wk-btn" href="#/">Vestíbulo</a><button type="button" class="wk-btn" data-act="azar">Sorpréndeme</button></div>';
  }
  /* columna izquierda: las épocas en su línea del tiempo y lo que llevas visto */
  function epocas(s, anio) {
    return '<aside class="wk-ep"><h2>Épocas del Archivo</h2><ol class="wk-ep__l">' + W.salas.map(function (x) {
      var on = x === s, years = '';
      var inn = '<i class="wk-ep__i wk-door--' + x.id + '" aria-hidden="true"><i class="wk-door__art">' + '</i>' + DIBUJO[x.i[0]] + '</i><span><small>' + per(x) + '</small><b>' + esc(x.n) + '</b></span>';
      if (on) aniosDe(x).forEach(function (y) { years += '<a href="' + href('a' + y) + '" class="y' + y + '"' + (y === anio ? ' aria-current="true"' : '') + ' aria-label="Año ' + y + '">’' + String(y).slice(2) + '</a>'; });
      return '<li class="' + (on ? 'is-on' : '') + '">' + '<a class="wk-ep__e" href="#/sala/' + x.id + '">' + inn + '</a>' + (years ? '<div class="wk-ep__y">' + years + '</div>' : '') + '</li>';
    }).join('') + '</ol><h2>Lo que llevas visto</h2><ul class="wk-ep__v">' + ['juego', 'consola', 'estudio', 'persona'].map(function (t) {
      var all = ids(t), n = all.filter(function (i) { return seen.indexOf(i) >= 0; }).length;
      return '<li><span>' + TIPOS[t][1] + '</span><b>' + n + ' de ' + all.length + '</b><i style="--p:' + (n / all.length) + '"></i></li>';
    }).join('') + '</ul></aside>';
  }

  /* ── MAPA DE CONEXIONES ─────────────────────────────────────
     La pieza en el centro, sus enlaces alrededor y, más lejos, a dónde llevan esos. */
  function mapa() {
    var box = document.getElementById('wkMap'); if (!box) return;
    var id = box.dataset.id, w = box.clientWidth, h = box.clientHeight, fino = w < 400;
    if (!w || !h) return;
    var type = function (x) { return P[x].tipo; };
    var nodes = [{ id: id, l: 0, x: w / 2, y: h / 2 - 12 }], has = {}, edges = []; has[id] = 1;
    // anillo cercano: variado, un tipo cada vez
    var pool = links(id), near = [], order = ['persona', 'estudio', 'consola', 'anio', 'juego', 'juego'], max = 6;
    for (var pass = 0; near.length < max && pool.length && pass < 9; pass++) order.forEach(function (t) {
      if (near.length >= max) return;
      for (var i = 0; i < pool.length; i++) if (type(pool[i].id) === t) { near.push(pool.splice(i, 1)[0]); break; }
    });
    near.sort(function (a, b) { return a.id < b.id ? -1 : 1; }); // mismo sitio siempre
    near.forEach(function (l, i) {
      var a = -Math.PI / 2 + (i + 0.5) * 2 * Math.PI / near.length;
      has[l.id] = 1; edges.push([0, nodes.length]);
      nodes.push({ id: l.id, l: 1, why: l.why, a: a, kx: 0.25, ky: 0.24 });
    });
    // anillo lejano: hasta dos por cada uno
    var far = fino ? 5 : 8, n1 = nodes.length, kids = {};
    for (var r = 0; r < 2; r++) for (var i = 1; i < n1 && far; i++) {
      var c = links(nodes[i].id).filter(function (l) { return !has[l.id] && P[l.id].tipo !== 'anio'; })
        .sort(function (a, b) { return (P[a.id].tipo === 'juego' ? 0 : 1) - (P[b.id].tipo === 'juego' ? 0 : 1); })[0];
      if (!c) continue;
      var aa = nodes[i].a + (r ? 1 : -1) * Math.PI / near.length * 0.55;
      has[c.id] = 1; far--; edges.push([i, nodes.length]);
      nodes.push({ id: c.id, l: 2, why: 'Desde ' + P[nodes[i].id].t + ': ' + c.why.charAt(0).toLowerCase() + c.why.slice(1), a: aa, kx: 0.42, ky: 0.42 });
    }
    nodes.forEach(function (n) { n.w = n.l === 0 ? 128 : n.l === 1 ? 96 : 86; n.h = n.l === 0 ? 122 : n.l === 1 ? 92 : 78; });
    var dot = function (n) { return n.y - n.h / 2 + (n.l === 0 ? 42 : n.l === 1 ? 29 : 22); }; // centro del círculo, no del rótulo
    // se prueba el dibujo girado de varias maneras y gana el que menos pisa rótulos y menos cruza líneas
    function coloca(giro) {
      var ns = nodes.map(function (n) { return n.l ? Object.assign({}, n, { x: w / 2 + Math.cos(n.a + giro) * w * n.kx, y: h / 2 + Math.sin(n.a + giro) * h * n.ky }) : Object.assign({}, n); });
      var pisa = 0, k, p, q;
      for (k = 0; k < 260; k++) {
        pisa = 0;
        for (p = 0; p < ns.length; p++) for (q = p + 1; q < ns.length; q++) {
          var A = ns[p], B = ns[q], ox = (A.w + B.w) / 2 + 2 - Math.abs(A.x - B.x), oy = (A.h + B.h) / 2 + 2 - Math.abs(A.y - B.y);
          if (ox <= 0.5 || oy <= 0.5) continue;
          pisa += Math.min(ox, oy);
          var hz = ox < oy, d = (hz ? ox : oy) * ((hz ? A.x <= B.x : A.y <= B.y) ? 1 : -1) * 0.52, ka = A.l ? 1 : 0;
          if (hz) { A.x -= d * ka; B.x += d; } else { A.y -= d * ka; B.y += d; }
        }
        ns.forEach(function (n) { n.x = Math.min(w - n.w / 2, Math.max(n.w / 2, n.x)); n.y = Math.min(h - n.h / 2, Math.max(n.h / 2, n.y)); });
        if (!pisa) break;
      }
      var cruz = 0, lado = function (a, b, c) { return (b.x - a.x) * (dot(c) - dot(a)) - (dot(b) - dot(a)) * (c.x - a.x) > 0; };
      edges.forEach(function (e, i) {
        edges.slice(i + 1).forEach(function (g) {
          if (e[0] === g[0] || e[1] === g[1] || e[0] === g[1] || e[1] === g[0]) return;
          var a = ns[e[0]], b = ns[e[1]], c = ns[g[0]], d = ns[g[1]];
          if (lado(a, b, c) !== lado(a, b, d) && lado(c, d, a) !== lado(c, d, b)) cruz++;
        });
        // y que ninguna línea pase por encima de otro círculo
        ns.forEach(function (n, j) {
          if (j === e[0] || j === e[1]) return;
          var a = ns[e[0]], b = ns[e[1]], dx = b.x - a.x, dy = dot(b) - dot(a), t = ((n.x - a.x) * dx + (dot(n) - dot(a)) * dy) / (dx * dx + dy * dy || 1);
          if (t > 0 && t < 1 && Math.hypot(a.x + t * dx - n.x, dot(a) + t * dy - dot(n)) < 24) cruz++;
        });
      });
      return { ns: ns, mal: pisa * 100 + cruz };
    }
    var best = null;
    for (var v = 0; v < 24 && (!best || best.mal); v++) { var t = coloca(v * Math.PI / 12); if (!best || t.mal < best.mal) best = t; }
    nodes = best.ns;
    // y se estira hasta llenar el hueco (separar nunca hace que se pisen)
    [['x', 'w', w], ['y', 'h', h]].forEach(function (e) {
      var lo = Math.min.apply(null, nodes.map(function (n) { return n[e[0]] - n[e[1]] / 2; })), hi = Math.max.apply(null, nodes.map(function (n) { return n[e[0]] + n[e[1]] / 2; }));
      var f = Math.max(1, Math.min(1.5, e[2] / (hi - lo))), mid = (lo + hi) / 2;
      while (f > 1 && nodes.some(function (n) { var c = e[2] / 2 + (n[e[0]] - mid) * f; return c - n[e[1]] / 2 < 0 || c + n[e[1]] / 2 > e[2]; })) f -= 0.02;
      if (f < 1) f = 1;
      nodes.forEach(function (n) { n[e[0]] = e[2] / 2 + (n[e[0]] - mid) * f; });
    });
    var games = nodes.filter(function (n) { return type(n.id) === 'juego'; }), ok = games.filter(function (n) { return plays(n.id).length; }).length;
    var def = games.length ? 'Entre los tres habéis jugado ' + ok + ' de los ' + games.length + ' juegos del mapa.' : '';
    box.innerHTML = '<svg class="wk-map__l" aria-hidden="true" width="' + w + '" height="' + h + '">' + edges.map(function (e) {
      var a = nodes[e[0]], b = nodes[e[1]];
      return '<line class="l' + b.l + '" data-b="' + e[1] + '" data-a="' + e[0] + '" x1="' + a.x + '" y1="' + dot(a) + '" x2="' + b.x + '" y2="' + dot(b) + '"/>';
    }).join('') + '</svg>' + nodes.map(function (n, i) {
      var o = P[n.id], t = type(n.id), name = o.t, jug = t === 'juego' && plays(n.id).length;
      var ini = FOTOS[n.id] ? '<img class="is-ok" src="creadores/' + n.id + '.webp" alt="">' : t === 'anio' ? '’' + o.t.slice(2) : t === 'persona' || t === 'estudio' ? esc(name.replace(/ y .*? /, ' ').split(' ').map(function (x) { return x[0]; }).join('').slice(0, 2)) : t === 'consola' ? DIBUJO[n.id] : '<img data-cover="' + n.id + '" data-mini="1" alt="">';
      var tag = n.l ? 'a' : 'div';
      return '<' + tag + (tag === 'a' ? ' href="' + href(n.id) + '"' : '') + ' class="wk-n wk-n--' + n.l + ' is-' + t + (jug ? ' is-jug' : '') + '" data-i="' + i + '" style="left:' + (n.x - n.w / 2) + 'px;top:' + (n.y - n.h / 2) + 'px;width:' + n.w + 'px;--h:' + (t === 'juego' ? hue(n.id) : 0) + '" data-why="' + esc(n.why || '') + '">' +
        '<span class="wk-n__d">' + ini + '</span><span class="wk-n__t">' + esc(name) + '</span></' + tag + '>';
    }).join('');
    var cap = document.getElementById('wkMapC'); cap.textContent = def;
    function hi(e) {
      var n = e.target.closest && e.target.closest('.wk-n'), i = n && n.dataset.i, on = n && i !== '0' && e.type !== 'focusout';
      box.classList.toggle('is-hi', !!on);
      var keep = {}; if (on) { keep[i] = keep[0] = 1; }
      var ls = box.querySelectorAll('line');
      if (on) ls.forEach(function (l) { if (l.dataset.b === i) keep[l.dataset.a] = 1; if (l.dataset.a === i) keep[l.dataset.b] = 1; });
      ls.forEach(function (l) { l.classList.toggle('on', !!(on && keep[l.dataset.a] && keep[l.dataset.b])); });
      box.querySelectorAll('.wk-n').forEach(function (x) { x.classList.toggle('on', !!keep[x.dataset.i]); });
      cap.textContent = on ? n.dataset.why : def;
    }
    box.onmouseover = hi; box.onmouseleave = hi;
    if (!box.dataset.f) { box.dataset.f = 1; box.addEventListener('focusin', hi); box.addEventListener('focusout', hi); }
    paint();
  }

  /* ── FONDO: todas las piezas, con buscador ──────────────── */
  var fq = '', ft = '';
  function fondo() {
    return '<div class="wk-fo"><a class="wk-back" href="#/">Vestíbulo</a><h1 tabindex="-1">Todas las piezas</h1><div class="wk-fo__c"><input type="search" id="wkQ" placeholder="Busca un juego, un estudio, una persona…" aria-label="Buscar en el Archivo" value="' + esc(fq) + '">' +
      '<div class="wk-fo__t" role="group" aria-label="Tipo de pieza">' + [''].concat(Object.keys(TIPOS)).filter(function (t) { return t !== 'anio'; }).map(function (t) { return '<button type="button" data-tipo="' + t + '" aria-pressed="' + (t === ft) + '">' + (t ? TIPOS[t][1] : 'Todo') + '</button>'; }).join('') + '</div></div><div id="wkL"></div></div>';
  }
  function fondoList() {
    var q = norm(fq.trim());
    var l = VISITABLES.filter(function (id) { var o = P[id]; return (!ft || o.tipo === ft) && (!q || norm([o.t].concat(o.a || [], o.y, o.txt).join(' ')).indexOf(q) >= 0); })
      .sort(function (a, b) { var s = function (i) { return q && norm(P[i].t).indexOf(q) >= 0 ? 0 : 1; }; return s(a) - s(b) || P[a].y - P[b].y || P[a].t.localeCompare(P[b].t, 'es'); });
    var de = GT.WikiSalas.busca(fq);
    document.getElementById('wkL').innerHTML = (de ? '<h2 class="wk-links__h">Salas</h2>' + de : '') + (l.length ? '<div class="wk-links__g">' + l.map(function (id) { return door({ id: id, why: TIPOS[P[id].tipo][0] + ', ' + P[id].y }); }).join('') + '</div>'
      : de ? '' : '<p class="wk-none">No hay ninguna pieza con ese nombre. Prueba con otra palabra.</p>');
    paint();
  }

  /* ── COLORES DE LOS AÑOS: cada sala recorre un trozo del arcoíris; de noche, más claros ── */
  var NOCHE = ['osc', 'neon', 'hoy'], TONO = { osc: [140, 5], neon: [300, 22], ocho: [205, 38], dieciseis: [262, 26], poli: [212, 14], hd: [200, 24], indie: [14, 30], hoy: [258, 27] };
  function colores() {
    var css = '';
    W.salas.forEach(function (s) {
      var t = TONO[s.era]; if (!t) return; // 2000–2004 lleva los suyos en css/wiki.css
      aniosDe(s).forEach(function (y, i) {
        var h = (t[0] + i * t[1]) % 360, claro = h > 40 && h < 195;
        css += '.y' + y + '{--ac:hsl(' + h + ' 72% ' + (claro ? 27 : 42) + '%)}.wk-noche .y' + y + '{--ac:hsl(' + h + ' 90% ' + (claro ? 66 : 74) + '%)}';
      });
    });
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  }

  /* ── AÑADIR A LA BIBLIOTECA: el formulario se abre encima, ya relleno ── */
  var esperando = '';
  function anadir(id) {
    var o = P[id], c = W.portadas[id] || [], q = [(o.a || [])[0], o.t].filter(Boolean);
    GT.GameDetailModal.add({ s: c[2] || '', q: q, y: o.y, c: c[0] || '' }, function () { esperando = id; llegado(); });
  }
  function llegado() { // en cuanto el juego nuevo aparece en la Biblioteca, la ficha lo refleja
    if (!esperando) return;
    _lib = {}; var l = lib(esperando), box = document.getElementById('wkRef');
    if (!l || l.otra) return;
    GT.WikiSalas.cambia(); GT.ArchivoCasa.cambia(); GT.WikiSalas.refresca();
    if (box && box.dataset.p === esperando) box.innerHTML = '<h2>En el Refugio</h2>' + refugioHtml(esperando);
    GT.Toast.show('"' + l.game.titulo + '" ya está en la Biblioteca'); esperando = '';
  }

  /* ── RUTAS ──────────────────────────────────────────────── */
  var first = true;
  // una pieza que aún no hayas visto; cuando ya las has visto todas, cualquiera
  function azar() { var l = VISITABLES.filter(function (id) { return seen.indexOf(id) < 0; }); if (!l.length) l = VISITABLES; return l[Math.floor(Math.random() * l.length)]; }
  function despierta(id) { return P[id] || (/^b-/.test(id) && GT.ArchivoCasa.juego(id.slice(2))); }
  function route(e) {
    if (location.hash === '#/azar') history.replaceState(null, '', '#/pieza/' + azar()); // desde el aviso de Inicio
    var h = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/'), html, after, title = 'Archivo';
    // cualquier juego de la Biblioteca: a su pieza del museo o a la que se le monta con vuestros datos
    if (h[0] === 'juego' && (h[1] = GT.ArchivoCasa.juego(h[1]))) { h[0] = 'pieza'; history.replaceState(null, '', '#/pieza/' + h[1]); }
    else if (h[0] === 'pieza') despierta(h[1]);
    if (e) keepSala();
    var s = h[0] === 'sala' && W.salas.filter(function (x) { return x.id === h[1]; })[0];
    var view = 'v', era = 'y2k';
    if (s) { view = 's'; era = s.era; html = sala(s); after = function () { wireSala(s.id, h[2]); }; title = s.n; }
    else if (h[0] === 'pieza' && P[h[1]] && P[h[1]].tipo !== 'anio') {
      var id = h[1];
      view = 'f'; era = salaDe(id).era; title = P[id].t; after = mapa;
      if (!P[id].casa && seen.indexOf(id) < 0) { seen.push(id); write(localStorage, 'wk_seen', seen); }
      // el recorrido: si vuelves a una pieza por la que ya pasaste, se recorta hasta ella
      var at = trail.indexOf(id); trail = at >= 0 ? trail.slice(0, at + 1) : trail.concat(id).slice(-30);
      write(sessionStorage, 'wk_trail', trail);
      html = ficha(id);
    } else if (h[0] === 'fondo') { view = 'o'; html = fondo(); after = fondoList; title = 'Todas las piezas'; }
    else if (h[0] === 'estudios' || h[0] === 'creadores') { view = 'x'; html = GT.WikiSalas.indice(h[0] === 'estudios' ? 'est' : 'per'); title = h[0] === 'estudios' ? 'Estudios' : 'Creadores'; }
    else if ((h[0] === 'estudio' || h[0] === 'creador') && (s = GT.WikiSalas.sala(h[0] === 'estudio' ? 'est' : 'per', h[1] || ''))) { view = 'w'; html = s.html; title = s.titulo; }
    else html = vestibulo();
    var noche = view === 's' && NOCHE.indexOf(era) >= 0, clara = 'sfo'.indexOf(view) >= 0 && !noche; // las salas de autor y el vestíbulo son oscuros
    function put() {
      root.className = 'wk wk--' + view + ('sfo'.indexOf(view) >= 0 ? ' era-luz era-' + era + (noche ? ' wk-noche' : '') : '');
      root.innerHTML = html;
      document.documentElement.classList.toggle('wk-light', clara);
      document.title = 'Refugio 111 — ' + title;
      if (view !== 's') window.scrollTo({ top: 0, behavior: 'instant' });
      if (after) after();
      paint();
      var tr = root.querySelector('.wk-trail'); if (tr) tr.scrollLeft = tr.scrollWidth;
      if (!first) root.querySelector('h1').focus({ preventScroll: true });
      first = false;
    }
    if (!first && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      var vt = document.startViewTransition(put), no = function () { /* otra navegación la ha interrumpido */ };
      vt.ready.catch(no); vt.finished.catch(no);
    } else put();
  }

  function init() {
    root = document.getElementById('wiki'); colores();
    history.scrollRestoration = 'manual'; // el sitio de la sala lo recuerda lastSala
    trail = trail.filter(despierta); seen = seen.filter(function (id) { return P[id]; });
    root.addEventListener('submit', function (e) { e.preventDefault(); fq = e.target.elements.q.value; ft = ''; location.hash = '#/fondo'; });
    var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(mapa, 150); });
    root.addEventListener('click', function (e) {
      // el nodo que pulsas viaja hasta el centro del mapa siguiente
      var nd = e.target.closest('a.wk-n'); if (nd) { var c0 = root.querySelector('.wk-n--0 .wk-n__d'); c0.style.viewTransitionName = 'none'; nd.firstChild.style.viewTransitionName = 'wk-centro'; }
      var b = e.target.closest('[data-act],[data-tipo]'); if (!b) return;
      var a = b.dataset.act;
      if (b.dataset.tipo != null) { ft = b.dataset.tipo; root.querySelectorAll('[data-tipo]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); fondoList(); }
      else if (a === 'azar') { location.hash = '#/pieza/' + azar(); }
      else if (a === 'anadir') anadir(b.dataset.p);
      else if (a === 'agrupa') GT.WikiSalas.agrupa(b);
      else if (a === 'ficha') GT.GameDetailModal.open(b.dataset.g);
      else if (a === 'pend') {
        var g = GT.Biblioteca.getById(b.dataset.g), me = GT.getActivePlayer(); if (!g || !me) return;
        GT.Biblioteca.update(g.id, { pendientePor: (g.pendientePor || []).filter(function (p) { return p !== me; }).concat(me), pendiente: true });
        GT.Toast.show('"' + g.titulo + '" está en tus Pendientes');
        b.outerHTML = '<span class="wk-note">Lo tienes en Pendientes</span>';
      }
    });
    root.addEventListener('input', function (e) { if (e.target.id === 'wkQ') { fq = e.target.value; fondoList(); } else if (e.target.dataset.wsQ) document.getElementById('wsL').innerHTML = GT.WikiSalas.indiceLista(e.target.dataset.wsQ, e.target.value); });
    window.addEventListener('hashchange', route);
    GT.onDataChange(function () { _lib = {}; GT.WikiSalas.cambia(); GT.ArchivoCasa.cambia(); llegado(); });
    route();
  }
  document.addEventListener('DOMContentLoaded', function () { GT.onDataReady(init); });
})();
