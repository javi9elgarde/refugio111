/* ============================================================
   REFUGIO 111 — Wiki: museo del videojuego
   Rutas (con el botón atrás de siempre): #/ vestíbulo · #/sala/2000 · #/pieza/{id} · #/fondo
   Contenido en wiki-data.js. Las portadas salen de IGDB la primera vez y se guardan en settings/wikiImgs.
   ============================================================ */
(function () {
  'use strict';
  var GT = window.GT, W = window.WIKI, P = W.piezas, U = GT.Utils;
  var IGDB = 'https://refugio111-igdb.javi9play3.workers.dev/search?limit=8&q=';
  var TIPOS = { juego: ['Juego', 'Juegos'], consola: ['Consola', 'Consolas'], estudio: ['Estudio', 'Estudios'], persona: ['Persona', 'Personas'], anio: ['Año', 'Años'] };
  var PLAYERS = ['David', 'Javi', 'Mery'];
  var root, imgs = {}, lastSala = 0, trail = read(sessionStorage, 'wk_trail', []), seen = read(localStorage, 'wk_seen', []);

  function read(st, k, d) { try { var v = JSON.parse(st.getItem(k)); return v || d; } catch (e) { return d; } }
  function write(st, k, v) { try { st.setItem(k, JSON.stringify(v)); } catch (e) { /* sin espacio: solo se pierde la memoria del recorrido */ } }
  function esc(t) { return U.escapeHtml(t == null ? '' : String(t)); }
  function norm(t) { return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function href(id) { return P[id].tipo === 'anio' ? '#/sala/' + salaDe(id).id + '/' + P[id].y : '#/pieza/' + id; }
  function salaDe(id) { return W.salas.filter(function (s) { return P[id].y >= s.de && P[id].y <= s.a; })[0]; }
  function ids(tipo) { return Object.keys(P).filter(function (id) { return P[id].tipo === tipo; }); }
  var VISITABLES = Object.keys(P).filter(function (id) { return P[id].tipo !== 'anio'; });

  /* ── ENLACES: los de la pieza y los que otras hacen a ella ── */
  function links(id) {
    var o = P[id], out = [], has = {};
    function put(to, why) { if (to !== id && !has[to] && (P[to] || W.futuras[to])) { has[to] = 1; out.push({ id: to, why: why }); } }
    (o.p || []).forEach(function (x) { put(x, P[x].f.split(' (')[0]); });
    (o.e || []).forEach(function (x) { put(x, 'El estudio que lo hizo'); });
    (o.c || []).forEach(function (x) { put(x, 'Donde se jugó'); });
    (o.r || []).forEach(function (x) { put(x[0], x[1]); });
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
  var EDICION = /remake|remaster|resurrected|reforged|definitive|anniversary|enhanced|\bhd\b|coleccion|collection|classic/;
  var _lib = {};
  function lib(id) { // { game, otra }: el vuestro, o una reedición suya
    if (id in _lib) return _lib[id];
    var o = P[id], names = [o.t].concat(o.a || []), best = null, other = null;
    GT.Biblioteca.getAll().forEach(function (g) {
      names.forEach(function (n) {
        var s = window.GT_CoopMatch.score(n, g.titulo);
        if (s < 0.9) return;
        var y = parseInt(g.fechaLanzamiento, 10), near = !y || Math.abs(y - o.y) <= 3;
        if (s === 1 && near) best = best || g;
        else if (s === 1 || EDICION.test(norm(g.titulo))) other = other || g;
      });
    });
    return (_lib[id] = best ? { game: best } : other ? { game: other, otra: true } : null);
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
  function cover(id) { var i = imgs[id]; return i && (i.c || i.w) || ''; }
  function wide(id) { var l = lib(id), i = imgs[id]; return l && !l.otra && l.game.portadaUrl ? U.thumb(l.game.portadaUrl, 1280) : i && (i.w || i.c) || ''; }
  function big(url) { return url.replace(/t_(thumb|cover_small|cover_big|logo_med)(\/|$)/, 't_cover_big_2x$2'); }
  function pick(list, id) {
    var o = P[id], names = [o.t].concat(o.a || []), top = null, sc = -1;
    (list || []).forEach(function (g) {
      var y = parseInt(g.released, 10), s = Math.max.apply(null, names.map(function (n) { return window.GT_CoopMatch.score(n, g.name || ''); }));
      if (y && Math.abs(y - o.y) > 1) s -= 0.6; // el remake de 2024 no vale como portada del de 2001
      if (!g.cover && !g.image) s -= 1;
      if (s > sc) { sc = s; top = g; }
    });
    return sc >= 0.6 ? top : null;
  }
  function loadImgs() {
    var ref = GT.db.collection('settings').doc('wikiImgs');
    imgs = read(localStorage, 'wk_imgs', {});
    if (Object.keys(imgs).length) paint();
    ref.get().then(function (s) { imgs = Object.assign(imgs, s.exists ? s.data() : {}); paint(); })
      .catch(function () { /* se buscan en IGDB */ })
      .then(function () {
        var todo = ids('juego').filter(function (id) { return !imgs[id]; }), found = {}, i = 0;
        function next() {
          var id = todo[i++]; if (!id) return Promise.resolve();
          var q = (P[id].a || [P[id].t])[0];
          return fetch(IGDB + encodeURIComponent(q)).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
            .then(function (l) { var g = pick(l, id); if (g) { found[id] = imgs[id] = { c: big(g.cover || ''), w: g.image || '' }; paint(id); } })
            .catch(function () { /* se queda la carátula dibujada */ }).then(next);
        }
        return Promise.all([next(), next(), next()]).then(function () {
          write(localStorage, 'wk_imgs', imgs);
          if (Object.keys(found).length) ref.set(found, { merge: true }).catch(function () {});
        });
      });
  }
  function paint(only) {
    root.querySelectorAll('img[data-cover]').forEach(function (el) {
      var id = el.dataset.cover, u = el.dataset.wide ? wide(id) : cover(id);
      if ((only && only !== id) || !u || el.getAttribute('src') === u) return;
      el.onload = function () { el.classList.add('is-ok'); };
      el.onerror = function () { el.classList.remove('is-ok'); };
      el.src = u;
    });
  }

  /* ── DIBUJOS DE LAS CONSOLAS (propios) ──────────────────── */
  function svg(body) { return '<svg viewBox="0 0 220 180" aria-hidden="true">' + body + '</svg>'; }
  function rib(n, x, y, w, gap, c) { var s = ''; for (var i = 0; i < n; i++) s += '<rect x="' + x + '" y="' + (y + i * gap) + '" width="' + w + '" height="2.5" fill="' + c + '"/>'; return s; }
  var DIBUJO = {
    ps2: svg('<path d="M70 166h80l8 8H62z" fill="#2b50d8"/><rect x="78" y="14" width="64" height="152" rx="3" fill="#15171d"/><rect x="78" y="14" width="24" height="152" rx="3" fill="#22252e"/>' + rib(20, 104, 24, 36, 5, '#2c303b') + '<rect x="84" y="24" width="5" height="60" rx="2" fill="#0b0c10"/><rect x="84" y="140" width="12" height="5" rx="1" fill="#ff4438"/><rect x="104" y="130" width="36" height="28" fill="#0d0e12"/><rect x="109" y="136" width="26" height="6" rx="1" fill="#3a3f4d"/><rect x="109" y="147" width="26" height="6" rx="1" fill="#3a3f4d"/>'),
    dreamcast: svg('<path d="M34 78h152l12 62q0 10-10 10H32q-10 0-10-10z" fill="#e9ebee"/><path d="M34 78h152l4 20H30z" fill="#fff"/><ellipse cx="110" cy="92" rx="56" ry="24" fill="#d5d9df"/><ellipse cx="110" cy="88" rx="56" ry="24" fill="#f6f7f9"/><path d="M110 80l8 13h-16z" fill="#ff7a1a"/><g fill="#c2c7d0"><rect x="36" y="122" width="28" height="14" rx="4"/><rect x="76" y="122" width="28" height="14" rx="4"/><rect x="116" y="122" width="28" height="14" rx="4"/><rect x="156" y="122" width="28" height="14" rx="4"/></g><g fill="#7f8794"><rect x="42" y="127" width="16" height="4"/><rect x="82" y="127" width="16" height="4"/><rect x="122" y="127" width="16" height="4"/><rect x="162" y="127" width="16" height="4"/></g>'),
    gba: svg('<path d="M40 46q70-14 140 0 24 6 26 44 0 34-22 42-74 14-148 0-22-8-22-42 2-38 26-44z" fill="#6656c8"/><path d="M42 50q68-13 136 0" stroke="#9c90ee" stroke-width="4" fill="none"/><rect x="62" y="52" width="96" height="72" rx="8" fill="#22202f"/><rect x="72" y="60" width="76" height="52" fill="#a9c7a0"/><path d="M72 96l18-14 16 10 20-20 22 18v22H72z" fill="#5f8f6b"/><g fill="#d9d6ea"><rect x="33" y="76" width="22" height="8" rx="2"/><rect x="40" y="69" width="8" height="22" rx="2"/></g><circle cx="190" cy="76" r="8" fill="#d9d6ea"/><circle cx="172" cy="88" r="8" fill="#d9d6ea"/>'),
    gamecube: svg('<path d="M66 40h88v-14q0-8-8-8H74q-8 0-8 8z" fill="none" stroke="#41379a" stroke-width="9"/><rect x="44" y="38" width="132" height="124" rx="10" fill="#5b4bc4"/><rect x="44" y="38" width="132" height="66" rx="10" fill="#7466dd"/><circle cx="110" cy="72" r="29" fill="#5b4bc4"/><circle cx="110" cy="72" r="22" fill="#c9c5ea"/><path d="M110 60l11 6v12l-11 6-11-6V66z" fill="#5b4bc4"/><g fill="#2b2466"><circle cx="66" cy="128" r="9"/><circle cx="95" cy="128" r="9"/><circle cx="125" cy="128" r="9"/><circle cx="154" cy="128" r="9"/><rect x="58" y="146" width="44" height="5" rx="2"/><rect x="118" y="146" width="44" height="5" rx="2"/></g>'),
    xbox: svg('<path d="M24 66h172l10 70q0 12-12 12H26q-12 0-12-12z" fill="#17191c"/><path d="M24 66L66 36h88l42 30z" fill="#2b2f34"/><path d="M58 40q52 34 104 0M46 64q64-32 128 0" stroke="#0f1113" stroke-width="7" fill="none"/><circle cx="110" cy="54" r="15" fill="#0f1113"/><circle cx="110" cy="54" r="11" fill="#8ddb1f"/><path d="M104 48l12 12M116 48l-12 12" stroke="#2f5c00" stroke-width="3"/><g fill="#3b4046"><circle cx="42" cy="120" r="11"/><circle cx="78" cy="120" r="11"/><circle cx="142" cy="120" r="11"/><circle cx="178" cy="120" r="11"/></g><rect x="66" y="82" width="88" height="9" rx="2" fill="#3b4046"/>'),
    pc: svg('<rect x="22" y="20" width="118" height="100" rx="9" fill="#ddd5bf"/><rect x="33" y="30" width="96" height="74" rx="8" fill="#20242c"/><path d="M39 36h84v62H39z" fill="#0f3d2e"/><path d="M39 78l24-20 18 14 22-24 20 20v30H39z" fill="#3fae6b"/><path d="M60 120h42l8 20H52z" fill="#c9c0a6"/><rect x="154" y="20" width="48" height="138" rx="5" fill="#ddd5bf"/><rect x="160" y="30" width="36" height="10" fill="#c0b79c"/><rect x="160" y="45" width="36" height="10" fill="#c0b79c"/><circle cx="178" cy="78" r="6" fill="#a89f85"/><circle cx="178" cy="78" r="2.5" fill="#58d68d"/>' + rib(6, 162, 112, 32, 6, '#b5ac91') + '<path d="M20 146h122l8 16H12z" fill="#e8e1cd"/><path d="M26 151h108M24 156h112" stroke="#b5ac91" stroke-width="2"/>'),
    ngage: svg('<path d="M36 52q74-22 148 0 20 8 20 38 0 36-26 44-68 16-136 0-26-8-26-44 0-30 20-38z" fill="#8d97a5"/><path d="M42 58q68-19 136 0 16 6 16 32 0 30-20 37-64 14-128 0-20-7-20-37 0-26 16-32z" fill="#3c4450"/><rect x="82" y="58" width="56" height="66" rx="4" fill="#12151a"/><rect x="87" y="64" width="46" height="54" fill="#9fd0ee"/><path d="M87 118V96l14-12 12 10 20-18v42z" fill="#2f77a8"/><g fill="#cdd4dd"><circle cx="54" cy="88" r="15"/></g><circle cx="54" cy="88" r="7" fill="#3c4450"/><g fill="#cdd4dd"><rect x="148" y="68" width="10" height="8" rx="2"/><rect x="162" y="68" width="10" height="8" rx="2"/><rect x="176" y="70" width="8" height="8" rx="2"/><rect x="148" y="82" width="10" height="8" rx="2"/><rect x="162" y="82" width="10" height="8" rx="2"/><rect x="176" y="84" width="8" height="8" rx="2"/><rect x="148" y="96" width="10" height="8" rx="2"/><rect x="162" y="96" width="10" height="8" rx="2"/></g>'),
    nds: svg('<rect x="36" y="10" width="148" height="76" rx="9" fill="#cfd4db"/><rect x="68" y="20" width="84" height="56" rx="3" fill="#1b1e25"/><path d="M73 25h74v46H73z" fill="#7cc4f2"/><path d="M73 71V56q18-14 36 0t38-4v19z" fill="#4c9b54"/><rect x="50" y="86" width="120" height="7" fill="#8e96a3"/><rect x="30" y="93" width="160" height="78" rx="9" fill="#e4e8ed"/><rect x="68" y="102" width="84" height="58" rx="3" fill="#1b1e25"/><path d="M73 107h74v48H73z" fill="#f3efe0"/><path d="M84 146q14-34 26-14t26-18" stroke="#e0485a" stroke-width="3" fill="none"/><g fill="#6d7582"><rect x="38" y="122" width="22" height="7"/><rect x="45.500" y="114.500" width="7" height="22"/><circle cx="171" cy="116" r="5"/><circle cx="171" cy="136" r="5"/><circle cx="161" cy="126" r="5"/><circle cx="181" cy="126" r="5"/></g><path d="M196 150L140 118" stroke="#1b1e25" stroke-width="4" stroke-linecap="round"/>'),
    psp: svg('<path d="M38 48h144q30 0 30 42t-30 42H38Q8 132 8 90t30-42z" fill="#14161a"/><path d="M40 52h140q24 0 26 26" stroke="#5a606b" stroke-width="2.500" fill="none"/><rect x="50" y="56" width="120" height="68" rx="2" fill="#060709"/><path d="M53 59h114v62H53z" fill="#1d4e89"/><path d="M53 121V98q30-26 58-6t56-14v43z" fill="#ff9f43"/><circle cx="146" cy="74" r="8" fill="#ffe9b8"/><g fill="#3a3f48"><path d="M29 66l6 8h-12zM29 100l6-8h-12zM14 83l8-6v12zM44 83l-8-6v12z"/><circle cx="191" cy="70" r="5.500"/><circle cx="191" cy="96" r="5.500"/><circle cx="178" cy="83" r="5.500"/><circle cx="204" cy="83" r="5.500"/></g>')
  };

  /* ── PIEZAS ─────────────────────────────────────────────── */
  var ART = { // lo que se ve de cada pieza (sin enlace)
    juego: function (id) {
      var o = P[id], con = (o.c || [])[0] || 'pc';
      return '<span class="wk-box" data-con="' + con + '" style="--h:' + hue(id) + '"><span class="wk-box__f"><span class="wk-box__t">' + esc(o.t) + '</span><img data-cover="' + id + '" alt=""></span></span>';
    },
    consola: function (id) { return '<span class="wk-con">' + DIBUJO[id] + '</span>'; },
    estudio: function (id) { return '<span class="wk-plaque"><small>Estudio</small><b>' + esc(P[id].t) + '</b></span>'; },
    persona: function (id) {
      return '<span class="wk-head"><span class="wk-head__i">' + esc(P[id].t.replace(/ y .*? /, ' ').split(' ').map(function (w) { return w[0]; }).slice(0, 2).join('')) + '</span><b>' + esc(P[id].t) + '</b></span>';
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
    return '<header class="wk-v__h"><p>Wiki del Refugio</p><h1 tabindex="-1">Museo del videojuego</h1>' +
      '<p class="wk-v__s">Ocho salas, una por época. Entra en una pieza y te llevará a la siguiente.</p>' +
      '<div class="wk-v__b">' + (trail.length ? '<a class="wk-btn wk-btn--on" href="#/pieza/' + trail[trail.length - 1] + '">Seguir por ' + esc(P[trail[trail.length - 1]].t) + '</a>' : '') +
      '<button type="button" class="wk-btn" data-act="azar">Sorpréndeme</button><a class="wk-btn" href="#/fondo">Buscar en el museo</a></div></header>' +
      '<div class="wk-doors">' + W.salas.map(function (s) {
        var per = s.de + (s.a > 2090 ? '–hoy' : '–' + s.a);
        var inn = '<span class="wk-door__p">' + per + '</span><span class="wk-door__n">' + esc(s.n) + '</span><span class="wk-door__s">' + esc(s.s) + '</span>';
        return s.abierta
          ? '<a class="wk-door wk-door--' + s.id + ' is-open" href="#/sala/' + s.id + '"><i class="wk-door__art" aria-hidden="true">' + DIBUJO.gamecube + DIBUJO.ps2 + DIBUJO.xbox + '</i>' + inn + '<span class="wk-door__go">Entrar en la sala</span></a>'
          : '<div class="wk-door wk-door--' + s.id + '"><i class="wk-door__art" aria-hidden="true"></i>' + inn + '<span class="wk-door__go">En obras</span></div>';
      }).join('') + '</div>';
  }

  /* ── SALA ───────────────────────────────────────────────── */
  function sala(s) {
    var years = []; for (var y = s.de; y <= s.a; y++) if (P['a' + y]) years.push(y);
    return '<header class="wk-s__h"><a class="wk-back" href="#/">Vestíbulo</a><h1 tabindex="-1">' + esc(s.n) + ' <small>' + s.de + '–' + s.a + '</small></h1>' +
      '<nav class="wk-rail" aria-label="Años">' + years.map(function (y) { return '<button type="button" data-year="' + y + '" class="y' + y + '">' + y + '</button>'; }).join('') + '</nav>' +
      '<span class="wk-count" title="Piezas que has visitado">' + seen.length + ' / ' + VISITABLES.length + ' vistas</span>' +
      '<button type="button" class="wk-btn" data-act="azar">Sorpréndeme</button></header>' +
      '<div class="wk-strip" tabindex="0" role="group" aria-label="Recorrido de la sala">' + years.map(function (y) {
        var a = P['a' + y];
        var of = function (t) { return VISITABLES.filter(function (id) { return P[id].y === y && P[id].tipo === t; }); };
        var top = of('consola').concat(of('juego')), rest = of('persona').concat(of('estudio'));
        // las dos baldas quedan parejas: arriba consolas y juegos; abajo, los que no caben, personas y estudios
        var cut = Math.max(of('consola').length + 2, Math.ceil((top.length + rest.length) / 2));
        cut = Math.min(cut, top.length);
        return '<section class="wk-bay y' + y + '" id="wk-' + y + '" aria-labelledby="wkh-' + y + '"><div class="wk-year"><h2 id="wkh-' + y + '">' + y + '</h2><p class="wk-year__l">' + esc(a.lema) + '</p><p>' + esc(a.txt) + '</p>' +
          '<ul>' + a.hitos.map(function (h) { return '<li><a href="' + href(h[2]) + '"><b>' + h[0] + '</b> ' + esc(h[1]) + '</a></li>'; }).join('') + '</ul></div>' +
          '<div class="wk-shelves"><div class="wk-shelf">' + top.slice(0, cut).map(piece).join('') + '</div><div class="wk-shelf">' + top.slice(cut).concat(rest).map(piece).join('') + '</div></div></section>';
      }).join('') + '<section class="wk-bay wk-bay--end"><p>La siguiente sala está en obras.</p><a class="wk-btn" href="#/">Volver al vestíbulo</a><a class="wk-btn" href="#/fondo">Ver todas las piezas</a></section></div>';
  }
  function wireSala(year) {
    var st = root.querySelector('.wk-strip'), rail = root.querySelectorAll('[data-year]');
    function horiz() { return st.scrollWidth > st.clientWidth + 4; }
    function go(y, smooth) {
      var b = document.getElementById('wk-' + y); if (!b) return;
      var beh = smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto';
      if (horiz()) st.scrollTo({ left: b.offsetLeft, behavior: beh });
      else window.scrollTo({ top: b.getBoundingClientRect().top + window.scrollY - 170, behavior: beh });
    }
    rail.forEach(function (b) { b.addEventListener('click', function () { go(b.dataset.year, true); }); });
    // la rueda del ratón avanza por la sala; en los extremos vuelve a mover la página
    st.addEventListener('wheel', function (e) {
      if (!horiz() || e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      var d = e.deltaY * (e.deltaMode === 1 ? 32 : 1), max = st.scrollWidth - st.clientWidth;
      if ((d > 0 && st.scrollLeft >= max - 2) || (d < 0 && st.scrollLeft <= 1)) return;
      e.preventDefault(); st.scrollLeft += d;
    }, { passive: false });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) rail.forEach(function (b) { b.setAttribute('aria-current', String('wk-' + b.dataset.year === e.target.id)); }); });
    }, { rootMargin: horiz() ? '0% -65% 0% -34%' : '-35% 0% -60% 0%' });
    root.querySelectorAll('.wk-bay[id]').forEach(function (b) { io.observe(b); });
    if (year) go(year);
    else if (horiz()) st.scrollLeft = lastSala; else window.scrollTo(0, lastSala);
  }
  function keepSala() { var st = root.querySelector('.wk-strip'); if (st) lastSala = st.scrollWidth > st.clientWidth + 4 ? st.scrollLeft : window.scrollY; }

  /* ── FICHA DE UNA PIEZA ─────────────────────────────────── */
  function refugioHtml(id) {
    var o = P[id], me = GT.getActivePlayer();
    if (o.tipo === 'juego') {
      var l = lib(id), who = plays(id), h = '';
      if (who.length) h = '<ul class="wk-who">' + who.map(function (w) { return '<li>' + face(w.p) + '<span>' + w.p + '</span><b>' + (w.nota == null ? 'Sin nota' : U.formatScore(w.nota)) + '</b></li>'; }).join('') + '</ul>';
      else h = '<p>' + (l ? 'Está en vuestra Biblioteca, pero nadie lo ha jugado todavía.' : 'Nadie del Refugio lo ha apuntado todavía.') + '</p>';
      if (l && l.otra) h += '<p class="wk-note">Lo que tenéis es otra versión: ' + esc(l.game.titulo) + '.</p>';
      if (!l) h += '<a class="wk-btn" href="biblioteca.html?add=1">Añadir a la Biblioteca</a>';
      else {
        h += '<button type="button" class="wk-btn" data-act="ficha" data-g="' + esc(l.game.id) + '">Ver nuestra ficha</button>';
        var por = l.game.pendientePor || [];
        if (me && PLAYERS.indexOf(me) >= 0 && !who.some(function (w) { return w.p === me; }))
          h += por.indexOf(me) >= 0 ? '<span class="wk-note">Lo tienes en Pendientes</span>' : '<button type="button" class="wk-btn wk-btn--on" data-act="pend" data-g="' + esc(l.game.id) + '">A mis pendientes</button>';
      }
      return h;
    }
    var gs = gamesOf(id); if (!gs.length) return '';
    var ok = gs.filter(function (g) { return plays(g).length; });
    return '<p>' + (ok.length ? 'Entre los tres habéis jugado <b>' + ok.length + ' de ' + gs.length + '</b> de sus juegos en esta sala.' : 'Ninguno habéis jugado aún a sus juegos de esta sala.') + '</p>';
  }
  function door(l) {
    if (!P[l.id]) { var f = W.futuras[l.id], s = W.salas.filter(function (x) { return x.id === f[1]; })[0]; return '<div class="wk-link is-shut"><span class="wk-link__a"><span class="wk-con wk-con--shut">?</span></span><span class="wk-link__t"><b>' + esc(f[0]) + '</b><small>Sala ' + s.de + '–' + s.a + ', en obras</small></span></div>'; }
    var o = P[l.id];
    return '<a class="wk-link wk-link--' + o.tipo + (seen.indexOf(l.id) >= 0 ? ' is-seen' : '') + '" href="' + href(l.id) + '"><span class="wk-link__a">' +
      (o.tipo === 'anio' ? '<span class="wk-yr">' + o.t + '</span>' : o.tipo === 'persona' || o.tipo === 'estudio' ? '<span class="wk-mono wk-mono--' + o.tipo + '">' + esc(o.t.split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2)) + '</span>' : art(l.id)) +
      '</span><span class="wk-link__t"><b>' + esc(o.t) + '</b><small>' + esc(l.why) + '</small></span></a>';
  }
  function ficha(id) {
    var o = P[id], ls = links(id), s = salaDe(id), groups = [['persona', 'Quién está detrás'], ['juego', o.tipo === 'juego' ? 'Juegos por los que seguir' : 'Sus juegos en el museo'], ['estudio', 'Estudios'], ['consola', o.tipo === 'consola' ? 'Otras consolas' : 'Dónde se jugó'], ['anio', 'Su momento']];
    if (o.tipo === 'estudio') groups.unshift(groups.splice(1, 1)[0]);
    var by = function (t) { return ls.filter(function (l) { return (P[l.id] ? P[l.id].tipo : 'consola') === t; }); };
    var next = ls.filter(function (l) { return P[l.id] && P[l.id].tipo !== 'anio' && seen.indexOf(l.id) < 0; })[0];
    var ref = refugioHtml(id);
    return '<div class="wk-f y' + o.y + ' wk-f--' + o.tipo + '">' +
      '<nav class="wk-trail" aria-label="Tu recorrido"><a class="wk-back" href="#/sala/' + s.id + '">Sala ' + s.de + '–' + s.a + '</a>' +
        trail.slice(-6).map(function (t) { return t === id ? '<b aria-current="page">' + esc(P[t].t) + '</b>' : '<a href="' + href(t) + '">' + esc(P[t].t) + '</a>'; }).join('') + '</nav>' +
      '<article class="wk-f__m">' +
        '<div class="wk-f__a">' + (o.tipo === 'juego' ? '<img class="wk-f__bg" data-cover="' + id + '" data-wide="1" alt="">' : '') + '<span class="wk-f__art">' + art(id) + '</span></div>' +
        '<div class="wk-f__t"><h1 tabindex="-1">' + esc(o.t) + '</h1><p class="wk-f__k">' + TIPOS[o.tipo][0] + ' · ' + esc(o.f) + '</p>' +
          '<p class="wk-f__x">' + esc(o.txt) + '</p>' +
          (o.dato ? '<p class="wk-dato"><b>' + esc(o.dato[0]) + '</b> ' + esc(o.dato[1]) + '</p>' : '') +
          '<h2>Por qué está en el museo</h2><p>' + esc(o.leg) + '</p>' +
          (ref ? '<section class="wk-ref"><h2>En el Refugio</h2>' + ref + '</section>' : '') +
          (next ? '<a class="wk-next" href="' + href(next.id) + '"><small>Sigue por aquí</small><b>' + esc(P[next.id].t) + '</b><span>' + esc(next.why) + '</span></a>' : '') +
        '</div></article>' +
      '<div class="wk-links">' + groups.map(function (g) { var l = by(g[0]); return l.length ? '<section><h2>' + g[1] + '</h2><div class="wk-links__g">' + l.map(door).join('') + '</div></section>' : ''; }).join('') + '</div></div>';
  }

  /* ── FONDO: todas las piezas, con buscador ──────────────── */
  var fq = '', ft = '';
  function fondo() {
    return '<div class="wk-fo"><a class="wk-back" href="#/">Vestíbulo</a><h1 tabindex="-1">Todas las piezas</h1><div class="wk-fo__c"><input type="search" id="wkQ" placeholder="Busca un juego, un estudio, una persona…" aria-label="Buscar en el museo" value="' + esc(fq) + '">' +
      '<div class="wk-fo__t" role="group" aria-label="Tipo de pieza">' + [''].concat(Object.keys(TIPOS)).filter(function (t) { return t !== 'anio'; }).map(function (t) { return '<button type="button" data-tipo="' + t + '" aria-pressed="' + (t === ft) + '">' + (t ? TIPOS[t][1] : 'Todo') + '</button>'; }).join('') + '</div></div><div id="wkL"></div></div>';
  }
  function fondoList() {
    var q = norm(fq.trim());
    var l = VISITABLES.filter(function (id) { var o = P[id]; return (!ft || o.tipo === ft) && (!q || norm([o.t].concat(o.a || [], o.y, o.txt).join(' ')).indexOf(q) >= 0); })
      .sort(function (a, b) { var s = function (i) { return q && norm(P[i].t).indexOf(q) >= 0 ? 0 : 1; }; return s(a) - s(b) || P[a].y - P[b].y || P[a].t.localeCompare(P[b].t, 'es'); });
    document.getElementById('wkL').innerHTML = l.length ? '<div class="wk-links__g">' + l.map(function (id) { return door({ id: id, why: TIPOS[P[id].tipo][0] + ', ' + P[id].y }); }).join('') + '</div>'
      : '<p class="wk-none">No hay ninguna pieza con ese nombre. De momento solo está abierta la sala 2000–2004.</p>';
    paint();
  }

  /* ── RUTAS ──────────────────────────────────────────────── */
  var first = true;
  function route(e) {
    var h = decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/'), html, after, title = 'Wiki';
    if (e) keepSala();
    var s = h[0] === 'sala' && W.salas.filter(function (x) { return x.id === h[1] && x.abierta; })[0];
    var view = 'v';
    if (s) { view = 's'; html = sala(s); after = function () { wireSala(h[2]); }; title = s.n; }
    else if (h[0] === 'pieza' && P[h[1]] && P[h[1]].tipo !== 'anio') {
      var id = h[1];
      view = 'f'; title = P[id].t;
      if (seen.indexOf(id) < 0) { seen.push(id); write(localStorage, 'wk_seen', seen); }
      // el recorrido: si vuelves a una pieza por la que ya pasaste, se recorta hasta ella
      var at = trail.indexOf(id); trail = at >= 0 ? trail.slice(0, at + 1) : trail.concat(id).slice(-30);
      write(sessionStorage, 'wk_trail', trail);
      html = ficha(id);
    } else if (h[0] === 'fondo') { view = 'o'; html = fondo(); after = fondoList; title = 'Todas las piezas'; }
    else html = vestibulo();
    function put() {
      root.className = 'wk wk--' + view + (view === 'v' ? '' : ' era-y2k');
      root.innerHTML = html;
      document.documentElement.classList.toggle('wk-light', view !== 'v');
      document.title = 'Refugio 111 — ' + title;
      if (view !== 's') window.scrollTo(0, 0);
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
    root = document.getElementById('wiki');
    history.scrollRestoration = 'manual'; // el sitio de la sala lo recuerda lastSala
    trail = trail.filter(function (id) { return P[id]; }); seen = seen.filter(function (id) { return P[id]; });
    root.addEventListener('click', function (e) {
      var b = e.target.closest('[data-act],[data-tipo]'); if (!b) return;
      var a = b.dataset.act;
      if (b.dataset.tipo != null) { ft = b.dataset.tipo; root.querySelectorAll('[data-tipo]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); }); fondoList(); }
      else if (a === 'azar') { var l = VISITABLES.filter(function (id) { return seen.indexOf(id) < 0; }); if (!l.length) l = VISITABLES; location.hash = '#/pieza/' + l[Math.floor(Math.random() * l.length)]; }
      else if (a === 'ficha') GT.GameDetailModal.open(b.dataset.g);
      else if (a === 'pend') {
        var g = GT.Biblioteca.getById(b.dataset.g), me = GT.getActivePlayer(); if (!g || !me) return;
        GT.Biblioteca.update(g.id, { pendientePor: (g.pendientePor || []).filter(function (p) { return p !== me; }).concat(me), pendiente: true });
        GT.Toast.show('"' + g.titulo + '" está en tus Pendientes');
        b.outerHTML = '<span class="wk-note">Lo tienes en Pendientes</span>';
      }
    });
    root.addEventListener('input', function (e) { if (e.target.id === 'wkQ') { fq = e.target.value; fondoList(); } });
    window.addEventListener('hashchange', route);
    GT.onDataChange(function () { _lib = {}; });
    route();
    loadImgs();
  }
  document.addEventListener('DOMContentLoaded', function () { GT.onDataReady(init); });
})();
