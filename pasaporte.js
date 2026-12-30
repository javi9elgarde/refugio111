/* ============================================================
   REFUGIO 111 — Pasaporte de cada jugador
   Un libro de páginas que se pasan arrastrando, con las flechas o con las pestañas.
   Un juego sella cuando está en el Registro del jugador, en cualquier versión (original, remaster o remake); con platino, el sello es dorado.
   Categorías: 100 para la historia y una por cada era del Archivo. Cada una abre con su portada, a la izquierda, y guarda sitio para su premio.
   Qué hay en cada página: pasaporte-datos.js. No guarda nada: todo se calcula de la Biblioteca y el Registro.
   ============================================================ */
(function () {
  'use strict';
  var GT = window.GT, D = window.PASAPORTE, W = window.WIKI, U = GT.Utils;
  var TINTAS = ['#1f4e9c', '#a3262e', '#1d6b4a', '#5b3794', '#9a4a12', '#17616f'];
  var MOVIL = matchMedia('(max-width: 900px)');
  var QUIETO = matchMedia('(prefers-reduced-motion: reduce)');
  var GRUPOS = [{ id: 'historia', p: 'Metacritic, diciembre de 2026', c: '100', n: '100 para la historia', s: 'Los juegos mejor valorados que se han hecho, por orden de nota', l: D.historia }].concat(W.salas.map(function (s) {
    return { id: s.id, p: s.de + (s.a > 2090 ? ' a hoy' : ' a ' + s.a), c: s.id, n: s.n, s: s.s, i: s.i, l: D.eras[s.id].split(' ') };
  }));
  var box, pags = [], at = 0, hojas = {}, cache = {}, dueno = '', ocupado = false;

  function esc(t) { return U.escapeHtml(t == null ? '' : String(t)); }
  function pieza(id) { return D.extra[id] || W.piezas[id]; }
  function img(id, ancha) {
    var c = D.extra[id] ? D.extra[id].img : W.portadas[id];
    return c ? 'https://images.igdb.com/igdb/image/upload/' + (ancha ? 't_screenshot_med/' + c[1] : 't_cover_big/' + c[0]) + '.jpg' : '';
  }
  function azar(id) { var h = 7; for (var i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0; return h; }
  function lib(id) { return id in cache ? cache[id] : (cache[id] = GT.Archivo.todas(pieza(id), D.versiones[id], D.tocayos[id])); }

  /* ── SELLOS ─────────────────────────────────────────────── */
  // los del jugador: { id: { nota, platino } }
  function sellosDe(quien) {
    var mios = {}, out = {};
    GT.Registro.filter({ jugador: quien }).forEach(function (r) { (mios[r.juegoId] = mios[r.juegoId] || []).push(r); });
    GRUPOS.forEach(function (g) {
      g.l.forEach(function (id) {
        if (out[id]) return;
        var js = lib(id).filter(function (g) { return mios[g.id]; }); if (!js.length) return;
        var rs = [].concat.apply([], js.map(function (g) { return mios[g.id]; })), n = GT.Registro.firstNota(quien, js[0].id);
        out[id] = { g: js[0].id, cuando: Math.max.apply(null, rs.map(function (r) { return (parseInt(r['año'], 10) || 0) * 12 + (parseInt(r.mes, 10) || 0); })), nota: n ? parseFloat(n.nota) : null, platino: rs.some(function (r) { return r.estado === 'Platinado'; }) };
      });
    });
    return out;
  }
  function cuenta(l, s) { return l.filter(function (id) { return s[id]; }).length; }
  var UNICOS = GRUPOS.reduce(function (a, g) { return a.concat(g.l); }, []).filter(function (x, i, l) { return l.indexOf(x) === i; });

  function sello(id, s, pos) { // pos: su puesto, en la categoría que va por orden
    var o = pieza(id), x = s[id], h = azar(id), forma = ['circulo', 'postal', 'visado', 'escudo'][h % 4], ancha = forma === 'circulo' || forma === 'visado';
    var est = '--g:' + ((h >>> 4) % 13 - 6) + 'deg;' + (x && !x.platino ? '--t:' + TINTAS[(h >>> 8) % TINTAS.length] + ';' : '');
    var txt = (pos ? pos + '.º, ' : '') + o.t + ', ' + o.y + (x ? '. Sellado' + (x.platino ? ' con platino' : '') + (x.nota != null ? ', nota ' + U.formatScore(x.nota) : '') : '. Sin sellar');
    return '<button type="button" class="ps-s ps-s--' + forma + (x ? ' is-ok' : '') + (x && x.platino ? ' is-plat' : '') + '" style="' + est + '" data-juego="' + id + '" aria-label="' + esc(txt) + '">' +
      '<span class="ps-m"><span class="ps-m__i">' + (x ? '<img src="' + esc(img(id, ancha)) + '" data-c="' + esc(img(id)) + '" alt="" draggable="false" onerror="if(this.dataset.c){this.src=this.dataset.c;this.dataset.c=\'\'}else this.remove()">' : '') + '</span><i>' + (pos ? pos + '.º' : x && x.platino ? 'Platino' : o.y) + '</i></span>' +
      '<span class="ps-s__t">' + esc(o.t.replace('The Legend of Zelda', 'Zelda').replace('Grand Theft Auto', 'GTA')) + '</span></button>';
  }
  function rejilla(l, s, mod, desde) { return '<div class="ps-g' + (mod || '') + '">' + l.map(function (id, i) { return sello(id, s, desde ? desde + i : 0); }).join('') + '</div>'; }

  /* ── PÁGINAS ────────────────────────────────────────────── */
  function cab(t, l, s) { return '<header class="ps-h"><h3>' + t + '</h3><span>' + cuenta(l, s) + ' / ' + l.length + '</span></header>'; }
  // el hueco del premio: vacío, provisional si está completa y aún no hay imagen, o la imagen
  function premio(g, n) {
    var ok = n === g.l.length, im = D.premios[g.id];
    return '<span class="ps-pr' + (ok ? ' is-ok' : '') + '">' + (im ? '<img src="' + esc(im) + '" alt="" draggable="false">' : '') + (!im || !ok ? '<span>' + (ok ? 'Completa' : im ? '' : 'Aquí va su sello') + '</span>' : '') + '</span>';
  }
  function portada(g, s) {
    var n = cuenta(g.l, s), faltan = g.l.length - n;
    return '<div class="ps-pt ps-pt--' + g.id + '"><i class="ps-pt__f" aria-hidden="true">' + (g.i ? g.i.map(function (c) { return window.WIKI_DIBUJOS[c]; }).join('') : '<b>100</b>') + '</i>' +
      '<div class="ps-pt__t"><p>' + g.p + '</p><h3>' + esc(g.n) + '</h3><span>' + esc(g.s) + '</span></div></div>' +
      '<div class="ps-pt__p"><div><b>' + n + '<small> de ' + g.l.length + '</small></b><i><em style="width:' + (n / g.l.length * 100) + '%"></em></i><span>' + (!faltan ? 'Categoría completa' : faltan === 1 ? 'Falta uno para el sello' : 'Faltan ' + faltan + ' para el sello') + '</span></div>' + premio(g, n) + '</div>';
  }
  function crear(quien) {
    var s = sellosDe(quien), P = [], total = cuenta(UNICOS, s);
    var nombre = (document.querySelector('.jp-id h2') || {}).textContent || quien, titulo = (document.querySelector('.jp-title') || {}).textContent || '';
    var reg = GT.Registro.filter({ jugador: quien }), anios = reg.map(function (r) { return parseInt(r['año'], 10); }).filter(Boolean);
    var plat = Object.keys(s).filter(function (k) { return s[k].platino; }).length;
    var num = '111-0' + (['David', 'Javi', 'Mery'].indexOf(quien) + 1), limpio = nombre.toUpperCase().normalize('NFD').replace(/[^A-Z ]/g, '').trim().split(' ');
    var mrz = function (t) { return (t + '<'.repeat(48)).slice(0, 48); };
    function dato(k, v) { return '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>'; }

    var ultimos = Object.keys(s).sort(function (a, b) { return s[b].cuando - s[a].cuando; }).slice(0, 4);

    hojas = { portada: 0 };
    P.push('<div class="ps-tapa"><p>Refugio 111</p><img src="logonuevo.png" alt="" draggable="false"><h3>Pasaporte</h3><span>' + esc(nombre) + '</span><small>Pulsa o arrastra para abrirlo</small></div>');
    P.push('<header class="ps-h"><h3>Pasaporte de morador</h3><span>N.º ' + num + '</span></header>' +
      '<div class="ps-id"><img src="cara_' + quien.toLowerCase() + '.png" alt="" draggable="false"><dl>' +
      dato('Nombre', esc(nombre)) + (titulo ? dato('Título', esc(titulo)) : '') + dato('Refugio', '111') + (anios.length ? dato('Jugando desde', Math.min.apply(null, anios)) : '') + dato('Platinos sellados', plat) + '</dl></div>' +
      '<div class="ps-tot"><b>' + total + '</b><span>sellos de ' + UNICOS.length + '<i><em style="width:' + (total / UNICOS.length * 100) + '%"></em></i></span></div>' +
      '<p class="ps-ex">Cada juego de estas páginas que tengas en el Registro lleva su sello. Vale cualquier versión: el original, un remaster o un remake. Con platino, es dorado.</p>' +
      (ultimos.length ? '<h4 class="ps-sub">Últimos sellos</h4>' + rejilla(ultimos, s, ' ps-g--f') : '') +
      '<p class="ps-mrz" aria-hidden="true">' + esc(mrz('P<111' + (limpio.slice(1).join('<') || limpio[0]) + '<<' + limpio[0])) + '<br>' + esc(mrz(num.replace('-', '') + '<' + ('00' + total).slice(-3) + 'S<' + UNICOS.length)) + '</p>');
    P.push('<header class="ps-h"><h3>Visados</h3></header><div class="ps-ix">' + GRUPOS.map(function (g) {
      var n = cuenta(g.l, s);
      return '<button type="button" data-ir="' + g.id + '"' + (n === g.l.length ? ' class="is-ok"' : '') + '><b>' + esc(g.n) + ' <small>' + g.p.split(',')[0] + '</small></b><span>' + n + ' / ' + g.l.length + '</span><i><em style="width:' + (n / g.l.length * 100) + '%"></em></i></button>';
    }).join('') + '</div><h4 class="ps-sub">Los otros pasaportes</h4><div class="ps-otros">' + ['David', 'Javi', 'Mery'].filter(function (p) { return p !== quien; }).map(function (p) {
      return '<button type="button" data-de="' + p + '"><img src="cara_' + p.toLowerCase() + '.png" alt="" draggable="false"><span><b>' + p + '</b>' + cuenta(UNICOS, sellosDe(p)) + ' sellos</span></button>';
    }).join('') + '</div>');
    GRUPOS.forEach(function (g) {
      hojas[g.id] = P.length;
      P.push(portada(g, s));
      if (g.id !== 'historia') return P.push(cab(g.p, g.l, s) + rejilla(g.l, s, g.l.length < 3 ? ' ps-g--xl' : g.l.length < 13 ? ' ps-g--3' : ''));
      for (var i = 0; i < g.l.length; i += 20) P.push(cab('Del ' + (i + 1) + ' al ' + Math.min(i + 20, g.l.length), g.l.slice(i, i + 20), s) + rejilla(g.l.slice(i, i + 20), s, '', i + 1));
    });
    return P;
  }

  /* ── EL LIBRO ───────────────────────────────────────────── */
  // «at»: la página que se mira. A dos páginas, la de la derecha es siempre par: tapa sola, 1|2, 3|4…
  function paso() { return MOVIL.matches ? 1 : 2; }
  function fin() { return MOVIL.matches ? pags.length - 1 : Math.floor(pags.length / 2) * 2; }
  function ajusta(p) { return Math.max(0, Math.min(fin(), MOVIL.matches ? p : Math.ceil(p / 2) * 2)); }
  function hoja(i, lado) {
    if (i < 0 || i >= pags.length) return '<div class="ps-p ps-p--no"></div>';
    return '<article class="ps-p ps-p--' + lado + (i === 0 ? ' ps-p--tapa' : /^<div class="ps-pt /.test(pags[i]) ? ' ps-p--pt' : '') + '">' + pags[i] + (i ? '<footer>' + i + '</footer>' : '') + '</article>';
  }
  function vista(p) { return MOVIL.matches ? { i: -1, d: p } : { i: p - 1, d: p }; }
  function pinta() {
    var v = vista(at), m = MOVIL.matches;
    box.querySelector('.ps-libro').classList.toggle('is-tapa', at === 0);
    box.querySelector('.ps-izq').innerHTML = m ? '' : hoja(v.i, 'i');
    box.querySelector('.ps-der').innerHTML = hoja(v.d, 'd');
    box.querySelector('.ps-vuela').innerHTML = '';
    estado(at);
  }
  function estado(p) {
    var v = vista(p), act = '';
    GRUPOS.forEach(function (g) { if (hojas[g.id] <= v.d) act = g.id; });
    if (v.d < 3) act = v.d ? 'portada' : '';
    box.querySelectorAll('.ps-tabs [data-ir]').forEach(function (b) { b.setAttribute('aria-current', String(b.dataset.ir === act)); });
    var tb = box.querySelector('.ps-tabs'), on = tb.querySelector('[aria-current="true"]');
    if (on) tb.scrollLeft = on.offsetLeft - (tb.clientWidth - on.offsetWidth) / 2;
    box.querySelector('[data-pasa="-1"]').disabled = p <= 0;
    box.querySelector('[data-pasa="1"]').disabled = p >= fin();
    box.querySelector('.ps-n').textContent = p === 0 ? 'Portada' : MOVIL.matches ? 'Página ' + p + ' de ' + (pags.length - 1) : 'Páginas ' + (p - 1) + (p < pags.length ? ' y ' + p : '') + ' de ' + (pags.length - 1);
  }

  // prepara la hoja que gira de «at» a «a» y devuelve cómo moverla (0 = sin pasar, 1 = pasada)
  function prepara(a) {
    var ade = a > at, v = vista(at), w = vista(a), m = MOVIL.matches, L = box.querySelector('.ps-libro');
    var izq = box.querySelector('.ps-izq'), der = box.querySelector('.ps-der'), vu = box.querySelector('.ps-vuela');
    if (m) {
      vu.innerHTML = '<div class="ps-hoja"><div class="ps-cara">' + hoja(ade ? v.d : w.d, 'd') + '</div></div>';
      if (ade) der.innerHTML = hoja(w.d, 'd');
    } else {
      vu.innerHTML = '<div class="ps-hoja"><div class="ps-cara">' + hoja(ade ? v.d : w.d, 'd') + '</div><div class="ps-cara ps-cara--b">' + hoja(ade ? w.i : v.i, 'i') + '</div></div>';
      if (ade) der.innerHTML = hoja(w.d, 'd'); else izq.innerHTML = hoja(w.i, 'i');
    }
    var h = vu.firstChild;
    return {
      a: a, ade: ade,
      mueve: function (f) {
        var g = ade ? f : 1 - f; // 0: plana a la derecha · 1: plana a la izquierda
        h.style.transform = 'rotateY(' + (-g * (m ? 100 : 180)) + 'deg)';
        h.style.setProperty('--luz', Math.sin(g * Math.PI).toFixed(3));
        if (m || (at && a)) return; // cerrado va centrado; al abrirse se corre a su sitio
        L.style.setProperty('--centro', (1 - g).toFixed(3));
        L.style.setProperty('--tapado', (1 - Math.max(0, -Math.cos(g * Math.PI))).toFixed(3)); // la tapa de detrás asoma a la vez que cae la hoja
      }
    };
  }
  function acaba(t, desde, hasta) {
    ocupado = true;
    if (hasta) estado(t.a);
    var dur = QUIETO.matches ? 0 : 620 * Math.max(0.35, Math.abs(hasta - desde)), t0 = performance.now(), de = dueno;
    (function sigue(n) {
      var k = dur ? Math.min(1, Math.max(0, (n - t0) / dur)) : 1, e = 1 - Math.pow(1 - k, 3);
      if (de !== dueno) { ocupado = false; return; }
      t.mueve(desde + (hasta - desde) * e);
      if (k < 1) return requestAnimationFrame(sigue);
      if (hasta) at = t.a;
      ['--centro', '--tapado'].forEach(function (k) { box.querySelector('.ps-libro').style.removeProperty(k); });
      ocupado = false; pinta();
    })(t0);
  }
  function ir(p) { p = ajusta(p); if (ocupado || p === at) return; acaba(prepara(p), 0, 1); }
  function pasa(d) { ir(at + d * paso()); }

  /* ── ARRASTRAR LA HOJA ──────────────────────────────────── */
  function arrastre(L) {
    var x0 = null, y0, t = null, f = 0, lx, lt, v = 0, movido = false;
    L.addEventListener('dragstart', function (e) { e.preventDefault(); });
    L.addEventListener('pointerdown', function (e) { movido = false; if (e.button || ocupado) return; x0 = lx = e.clientX; y0 = e.clientY; lt = e.timeStamp; t = null; v = 0; });
    L.addEventListener('pointermove', function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0;
      if (!t) {
        if (e.pointerType === 'mouse' && !(e.buttons & 1)) { x0 = null; return; }
        if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - y0)) return;
        var a = ajusta(at + (dx < 0 ? 1 : -1) * paso());
        movido = true;
        if (a === at) { x0 = null; return; }
        t = prepara(a); L.setPointerCapture(e.pointerId); L.classList.add('is-drag');
      }
      f = Math.max(0, Math.min(1, (t.ade ? -dx : dx) / (L.clientWidth * (MOVIL.matches ? 0.8 : 0.75))));
      var dt = e.timeStamp - lt; if (dt > 0) { v = v * 0.5 + (t.ade ? lx - e.clientX : e.clientX - lx) / dt * 0.5; lx = e.clientX; lt = e.timeStamp; }
      t.mueve(f);
    });
    function suelta(e) {
      if (x0 === null) return;
      x0 = null; L.classList.remove('is-drag');
      if (t) { var si = e.type !== 'pointercancel' && (e.timeStamp - lt < 90 && Math.abs(v) > 0.25 ? v > 0 : f > 0.4); acaba(t, f, si ? 1 : 0); t = null; }
    }
    L.addEventListener('pointerup', suelta); L.addEventListener('pointercancel', suelta);
    L.addEventListener('click', function (e) { if (movido) { e.preventDefault(); e.stopPropagation(); movido = false; } }, true);
  }

  /* ── UN JUEGO ───────────────────────────────────────────── */
  function abre(id) {
    var l = lib(id), o = pieza(id);
    var mio = sellosDe(dueno)[id];
    if (l.length) return GT.GameDetailModal.open(mio ? mio.g : l[0].id);
    window.GT_JG.modal(o.t, '<div class="ps-falta"><img src="' + esc(img(id)) + '" alt=""><div><p><b>' + o.y + '.</b> No está en vuestra Biblioteca. Cuando lo juegues, añádelo y apúntalo en el Registro, y se pondrá el sello. Vale cualquier versión.</p>' +
      '<button type="button" class="btn btn-primary" data-ps-mete="' + id + '">Añadir a la Biblioteca</button>' + (W.piezas[id] ? '<a class="btn btn-secondary" href="wiki.html#/pieza/' + id + '">Ver en el Archivo</a>' : '') + '</div></div>');
  }
  function mete(id) {
    var o = pieza(id), c = D.extra[id] ? D.extra[id].img : W.portadas[id] || [];
    document.getElementById('jgModalClose').click();
    GT.GameDetailModal.add({ s: W.piezas[id] ? c[2] || '' : '', q: [(o.a || [])[0], o.t].filter(Boolean), y: o.y, c: c[0] || '' }, function () {});
  }

  /* ── MONTAJE ────────────────────────────────────────────── */
  function monta() {
    box.innerHTML = '<nav class="ps-tabs" aria-label="Páginas del pasaporte">' + [{ id: 'portada', c: 'Identidad' }].concat(GRUPOS).map(function (g) {
      return '<button type="button" data-ir="' + g.id + '"' + (g.i ? ' title="' + esc(g.n + ', ' + g.p) + '"' : '') + '>' + (g.id === 'historia' ? 'Historia' : g.c) + '</button>';
    }).join('') + '</nav><div class="ps-libro" tabindex="0" role="group" aria-label="Pasaporte. Se pasa de página con las flechas"><div class="ps-izq"></div><div class="ps-der"></div><div class="ps-vuela" aria-hidden="true"></div></div>' +
      '<div class="ps-pie"><button type="button" data-pasa="-1" aria-label="Página anterior">‹</button><span class="ps-n" aria-live="polite"></span><button type="button" data-pasa="1" aria-label="Página siguiente">›</button></div>';
    arrastre(box.querySelector('.ps-libro'));
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) { if (at === 0 && e.target.closest('.ps-p--tapa')) pasa(1); return; }
      if (b.dataset.pasa) pasa(+b.dataset.pasa);
      else if (b.dataset.ir) ir(b.dataset.ir === 'portada' ? 1 : hojas[b.dataset.ir]);
      else if (b.dataset.de) window.GT_JG.setPlayer(b.dataset.de);
      else if (b.dataset.juego) abre(b.dataset.juego);
    });
    box.querySelector('.ps-libro').addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); pasa(e.key === 'ArrowRight' ? 1 : -1); }
      else if (e.key === 'Enter' && e.target === this && at === 0) pasa(1);
    });
    document.addEventListener('click', function (e) { var b = e.target.closest('[data-ps-mete]'); if (b) mete(b.dataset.psMete); });
    MOVIL.addEventListener('change', function () { at = ajusta(at); pinta(); });
  }
  function carga(nuevo) {
    var q = window.GT_JG.player;
    if (nuevo && q !== dueno) { ocupado = false; }
    dueno = q; pags = crear(q);
    if (!ocupado) { at = ajusta(at); pinta(); }
  }

  document.addEventListener('DOMContentLoaded', function () {
    box = document.getElementById('pasaporte');
    if (!box) return;
    monta();
    GT.onDataReady(function () {
      carga();
      document.addEventListener('gt:jugador', function () { carga(true); }); // después de que pendientes.js pinte la cabecera
      GT.onDataChange(function () { cache = {}; carga(); });
    });
  });
})();
