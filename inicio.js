/* ============================================================
   REFUGIO 111 — Menú principal de videojuegos
   Carrusel de estrenos (los 5 más cercanos) con cuenta atrás, fiesta el día
   del estreno, laterales decorativos, calendario con ventanitas y el
   próximo evento.
   Prueba la fiesta con ?simular=AAAA-MM-DD (hace como si hoy fuera ese día).
   ============================================================ */
(function () {
  'use strict';

  var GT = window.GT, U = GT.Utils, B = GT.Biblioteca;
  var MESES = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];

  var featuredId = null;   // "Juego Más Esperado" elegido a mano (settings/featuredGame): también tiene fiesta
  var events = [], curEv = null, partyId = null;
  var slides = [], slideIdx = 0, slideTimer = null, tickTimer = null;
  var cal = null;          // { y, m }
  var popTimer = null;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return U.escapeHtml(s == null ? '' : String(s)); }
  function pad(n) { return String(n).padStart(2, '0'); }

  /* ── "HOY" (se puede simular para ver la fiesta) ───────────── */
  var SIM = (location.search.match(/[?&]simular=(\d{4}-\d{2}-\d{2})/) || [])[1];
  var OFFSET = 0;
  if (SIM) { var real = new Date(); real.setHours(0, 0, 0, 0); OFFSET = new Date(SIM + 'T00:00:00').getTime() - real.getTime(); }
  function nowMs() { return Date.now() + OFFSET; }
  function isoOf(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function todayIso() { return isoOf(new Date(nowMs())); }

  /* ── DATOS ───────────────────────────────────────────────── */
  function fullDate(g) { return g && /^\d{4}-\d{2}-\d{2}$/.test(g.fechaLanzamiento || '') ? g.fechaLanzamiento : null; }
  function fmtLong(iso) { var p = iso.split('-'); return parseInt(p[2], 10) + ' ' + MESES[parseInt(p[1], 10) - 1] + ' ' + p[0]; }
  function isEsperado(g) { return g.id === featuredId || (parseInt(g.hype, 10) || 0) >= 3; }
  function trailerUrl(g) { return U.trailerUrl(g); }
  function upcoming() {
    var t = todayIso();
    return B.getAll().filter(function (g) { var d = fullDate(g); return d && d >= t; })
      .sort(function (a, b) { return a.fechaLanzamiento.localeCompare(b.fechaLanzamiento); });
  }
  /* ── CARRUSEL ────────────────────────────────────────────── */
  function buildSlides() { return upcoming().slice(0, 5); } // ya van por fecha: lo que sale hoy, primero

  function slideHtml(g, i) {
    var d = fullDate(g);
    return '<div class="r1-slide' + (i === slideIdx ? ' is-on' : '') + (g.cartelLado === 'der' ? ' r1-slide--der' : '') + '" data-id="' + esc(g.id) + '">' +
      // fondo a máxima calidad: el 4K puesto a mano o la portada original sin reducir
      (g.fondoHD || g.portadaUrl ? '<img class="r1-slide__bg" data-src="' + esc(g.fondoHD || g.portadaUrl) + '" alt="" style="object-position:' + esc(g.fondoHD ? 'center' : g.portadaPos || 'center top') + '">' : '') +
      '<div class="r1-slide__shade"></div>' +
      // cartel colgado arriba a la izquierda: deja ver el fondo
      '<div class="r1-sign"><div class="r1-sign__board">' +
        '<div class="r1-meta"><span>' + (d === todayIso() ? (g.fechaEarlyAccess ? '🚀 ¡HOY SALE LA 1.0!' : '🎉 SALE HOY') : U.inEarlyAccess(g) ? '⚡ EN EARLY ACCESS · 1.0: ' + fmtLong(d) : '📅 ' + fmtLong(d)) + '</span></div>' +
        '<h2 class="r1-title">' + esc(g.titulo) + '</h2>' +
        ((g.plataformas || []).length ? '<div class="r1-sign__pl">' + g.plataformas.slice(0, 4).map(function (p) { return '<span class="r1-pl">' + esc(p) + '</span>'; }).join('') + '</div>' : '') +
      '</div></div>' +
      '<div class="r1-slide__body">' +
        '<div class="r1-foot">' +
          '<div class="r1-actions">' +
            '<a class="r1-btn r1-btn--y" href="' + esc(trailerUrl(g)) + '" target="_blank" rel="noopener noreferrer">▶ Ver tráiler</a>' +
            '<a class="r1-btn" href="biblioteca.html?open=' + esc(g.id) + '">ⓘ Más info</a>' +
          '</div>' +
          '<div class="r1-cd" data-cd="' + d + '"' + (g.fechaEarlyAccess ? ' data-v10="1"' : '') + '></div><div class="r1-nav-slot"></div>' +
        '</div>' +
      '</div></div>';
  }

  function renderHero() {
    var prev = slides[slideIdx] && slides[slideIdx].id;
    slides = buildSlides();
    var hero = $('r1Hero');
    clearInterval(slideTimer);
    if (!slides.length) {
      hero.innerHTML = '<div class="r1-empty"><div style="font-size:2.4rem">🎮</div><b>No hay estrenos próximos</b>Añade juegos con fecha de lanzamiento en la Biblioteca.<a class="r1-btn r1-btn--y" href="biblioteca.html">Ir a la Biblioteca</a></div>';
      return;
    }
    var keep = slides.findIndex(function (g) { return g.id === prev; });
    slideIdx = keep >= 0 ? keep : 0;
    hero.innerHTML = slides.map(slideHtml).join('');
    // flechas y puntos dentro del pie de cada diapositiva
    hero.querySelectorAll('.r1-nav-slot').forEach(function (slot) {
      slot.outerHTML = slides.length < 2 ? '' : '<div class="r1-nav"><button type="button" class="r1-arrow" data-go="-1" aria-label="Anterior">‹</button><div class="r1-dots">' +
        slides.map(function (_, i) { return '<button type="button" class="r1-dot' + (i === slideIdx ? ' is-on' : '') + '" data-dot="' + i + '" aria-label="Estreno ' + (i + 1) + '"></button>'; }).join('') +
        '</div><button type="button" class="r1-arrow" data-go="1" aria-label="Siguiente">›</button></div>';
    });
    showSlide(slideIdx);
    restartAuto();
  }

  function loadImg(i) {
    var s = $('r1Hero').querySelectorAll('.r1-slide')[i];
    var img = s && s.querySelector('img[data-src]');
    if (img) { img.src = img.dataset.src; img.removeAttribute('data-src'); }
    var g = s && B.getById(s.dataset.id);
    if (img && g && !g.cartelLado) U.quietSide(img.src, function (side) { s.classList.toggle('r1-slide--der', side === 'der'); }); // automático
  }

  function showSlide(i) {
    var all = $('r1Hero').querySelectorAll('.r1-slide');
    if (!all.length) return;
    slideIdx = (i + all.length) % all.length;
    all.forEach(function (s, n) { s.classList.toggle('is-on', n === slideIdx); });
    $('r1Hero').querySelectorAll('.r1-dot').forEach(function (d) { d.classList.toggle('is-on', +d.dataset.dot === slideIdx); });
    loadImg(slideIdx); loadImg(slideIdx + 1 < all.length ? slideIdx + 1 : 0); // la actual y la siguiente, el resto al llegar
    tick();
  }

  function restartAuto() {
    clearInterval(slideTimer);
    if (slides.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      slideTimer = setInterval(function () { if (!document.hidden) showSlide(slideIdx + 1); }, 9000);
    }
  }

  /* cuenta atrás de la diapositiva visible; al llegar a cero, "¡YA A LA VENTA!" */
  function tick() {
    document.querySelectorAll('.r1-slide.is-on .r1-cd, #r1Evt .r1-cd').forEach(tickOne);
  }
  function tickOne(s) {
    var diff = new Date(s.dataset.cd + 'T00:00:00').getTime() - nowMs();
    var v10 = !!s.dataset.v10; // juego que ya estaba en Early Access: lo que llega es la 1.0
    if (diff <= 0) { s.innerHTML = '<div class="r1-live">' + (v10 ? '🚀 ¡YA SALIÓ LA 1.0!' : '🎉 ¡YA A LA VENTA!') + '</div>'; return; }
    var dd = Math.floor(diff / 864e5), hh = Math.floor(diff % 864e5 / 36e5), mm = Math.floor(diff % 36e5 / 6e4), ss = Math.floor(diff % 6e4 / 1e3);
    var u = function (v, l) { return '<div class="r1-count__u"><b>' + pad(v) + '</b><small>' + l + '</small></div>'; };
    s.innerHTML = '<div class="r1-count"><span class="r1-count__lbl">' + (v10 ? 'FALTAN PARA LA 1.0' : 'FALTAN PARA EL ESTRENO') + '</span>' +
      u(dd, 'DÍAS') + '<span class="r1-count__sep">:</span>' + u(hh, 'HORAS') + '<span class="r1-count__sep">:</span>' + u(mm, 'MIN') + '<span class="r1-count__sep">:</span>' + u(ss, 'SEG') + '</div>';
  }

  function initHero() {
    $('r1Hero').addEventListener('click', function (e) {
      var go = e.target.closest('[data-go]'), dot = e.target.closest('[data-dot]');
      if (go) { showSlide(slideIdx + parseInt(go.dataset.go, 10)); restartAuto(); }
      if (dot) { showSlide(parseInt(dot.dataset.dot, 10)); restartAuto(); }
    });
    tickTimer = setInterval(function () { if (!document.hidden) tick(); }, 1000);
  }

  /* ── FIESTA EL DÍA DEL ESTRENO + LATERALES ─────────────────── */
  function renderParty() {
    var t = todayIso();
    var hoy = B.getAll().filter(function (g) { return g.fechaLanzamiento === t; });
    // cualquier juego que salga hoy tiene fiesta; si hay varios, el elegido a mano o el de más hype
    var star = hoy.slice().sort(function (a, b) { return (b.id === featuredId) - (a.id === featuredId) || (parseInt(b.hype, 10) || 0) - (parseInt(a.hype, 10) || 0); })[0];
    var party = $('r1Party'), note = $('r1Today'), root = document.documentElement;
    var sides = document.querySelectorAll('.r1-side');

    root.classList.toggle('r1-fiesta', !!star);
    if (!star) {
      partyId = null;
      ['--r1-y', '--r1-y2', '--party-c', '--party-c2'].forEach(function (p) { root.style.removeProperty(p); });
      sides.forEach(function (s) { s.classList.remove('is-party'); });
      party.hidden = true;
    } else {
      party.hidden = false;
      // logo del juego a cada lado (el del tema, si tiene, manda: ver temas.css)
      var logo = '<i class="r1-party__logo' + (star.fiestaLogo ? ' has-logo' : '') + '" style="--logo:' + esc(cssUrl(star.fiestaLogo)) + '" aria-hidden="true"></i>';
      party.innerHTML = logo + '<span>¡HOY SALE ' + (star.fechaEarlyAccess ? 'LA 1.0 DE ' : '') + '<a href="biblioteca.html?open=' + esc(star.id) + '">' + esc(star.titulo.toUpperCase()) + '</a>!</span>' + logo;
      if (partyId !== star.id) { partyId = star.id; decorate(star, t); }
    }

    var otros = hoy.filter(function (g) { return g !== star; });
    note.hidden = !otros.length;
    note.innerHTML = otros.length ? '📅 Hoy también sale: ' + otros.map(function (g) { return '<a href="biblioteca.html?open=' + esc(g.id) + '" style="color:inherit">' + esc(g.titulo) + '</a>' + (g.fechaEarlyAccess ? ' (1.0)' : ''); }).join(' · ') : '';
  }

  // decorado del día: colores y confeti (una vez por juego)
  function decorate(star, t) {
    var id = star.id;
    var paint = function (cols) {
      if (partyId !== id || !cols) return false;
      var r = document.documentElement.style;
      r.setProperty('--party-c', cols[0]); r.setProperty('--party-c2', cols[1]);
      r.setProperty('--r1-y', cols[0]); r.setProperty('--r1-y2', cols[2]);
      return true;
    };
    // color puesto a mano en la ficha; si no, el de la portada; si su web no deja leerla, el de RAWG
    var m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(star.fiestaColor || '');
    if (m) {
      var hm = hsl(parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16))[0].toFixed(0);
      paint([star.fiestaColor, /^#[0-9a-f]{6}$/i.test(star.fiestaColor2 || '') ? star.fiestaColor2 : 'hsl(' + ((+hm + 35) % 360) + ',80%,55%)', 'hsl(' + hm + ',90%,78%)']);
    } else palette(star.portadaUrl, function (cols) {
      if (!paint(cols)) shots(star, function (list) { palette(list[0], function (c) { if (!paint(c)) palette(list[1], paint); }); });
    });
    // los laterales ya no se decoran el día del estreno: solo los pone un tema programado (temas.js)
    var key = 'GT_fiesta_' + id + '_' + t, seen = false;
    try { seen = sessionStorage.getItem(key) === '1'; sessionStorage.setItem(key, '1'); } catch (e) {}
    if (!seen) setTimeout(confetti, 600); // una vez por sesión, no en cada recarga
  }
  function cssUrl(u) { return u ? 'url("' + String(u).replace(/"/g, '%22') + '")' : 'none'; }

  // dos colores vivos de la portada (RAWG permite leerla en un canvas); si no se puede, null
  function palette(url, cb) {
    if (!url) return cb(null);
    var img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = function () {
      try {
        var c = document.createElement('canvas'), x = c.getContext('2d');
        c.width = 64; c.height = 36;
        x.drawImage(img, 0, 0, 64, 36);
        var d = x.getImageData(0, 0, 64, 36).data, bins;
        var count = function (minS) { // agrupa por tono los píxeles con color (fuera grises, negros y blancos)
          bins = {};
          for (var i = 0; i < d.length; i += 4) {
            var h = hsl(d[i], d[i + 1], d[i + 2]);
            if (h[1] < minS || h[2] < 0.15 || h[2] > 0.85) continue;
            var k = Math.round(h[0] / 24) % 15, b = bins[k] = bins[k] || { n: 0, h: 0 };
            b.n += h[1]; b.h += h[0] * h[1];
          }
          return Object.keys(bins).sort(function (a, b) { return bins[b].n - bins[a].n; });
        };
        var top = count(0.3);
        if (!top.length) top = count(0.12); // juegos de colores apagados
        if (!top.length) return cb(null);
        var h1 = bins[top[0]].h / bins[top[0]].n;
        var other = top.filter(function (k) { return Math.min(Math.abs(k - top[0]), 15 - Math.abs(k - top[0])) >= 3; })[0];
        var h2 = other != null ? bins[other].h / bins[other].n : (h1 + 40) % 360;
        cb(['hsl(' + h1.toFixed(0) + ',85%,58%)', 'hsl(' + h2.toFixed(0) + ',80%,55%)', 'hsl(' + h1.toFixed(0) + ',90%,78%)']);
      } catch (e) { cb(null); } // imagen sin permiso de lectura (otro dominio)
    };
    img.onerror = function () { cb(null); };
    img.src = U.thumb(url, 200);
  }
  function hsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, dd = mx - mn, h = 0, s = 0;
    if (dd) {
      s = dd / (1 - Math.abs(2 * l - 1));
      h = mx === r ? ((g - b) / dd) % 6 : mx === g ? (b - r) / dd + 2 : (r - g) / dd + 4;
      h = (h * 60 + 360) % 360;
    }
    return [h, s, l];
  }

  // capturas del juego en RAWG (buscando por título), guardadas para la sesión
  function shots(g, cb) {
    var key = 'GT_shots2_' + g.id; // [portada de RAWG, capturas...]
    try { var c = JSON.parse(sessionStorage.getItem(key)); if (c) return cb(c); } catch (e) {}
    if (!GT.Rawg) return;
    GT.Rawg.search(g.titulo, 5).then(function (res) {
      var hit = res.filter(function (r) { return r.released === g.fechaLanzamiento; })[0] || res[0];
      var bg = hit && hit.background_image;
      var list = [bg].concat(((hit && hit.short_screenshots) || []).map(function (s) { return s.image; }).filter(function (u) { return u !== bg; })).filter(Boolean);
      try { sessionStorage.setItem(key, JSON.stringify(list)); } catch (e) {}
      cb(list);
    }).catch(function () {});
  }

  GT.confetti = confetti; // también lo usan los temas programados
  function confetti() {
    if (!Element.prototype.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var cs = getComputedStyle(document.documentElement);
    var CONF = [cs.getPropertyValue('--party-c').trim() || '#ffc800', cs.getPropertyValue('--party-c2').trim() || '#ff5a3c', '#ffffff', '#ffc800', '#4facfe'];
    var box = document.createElement('div');
    box.className = 'r1-confetti';
    document.body.appendChild(box);
    for (var i = 0; i < 120; i++) {
      var el = document.createElement('i');
      var w = 6 + Math.random() * 6;
      el.style.cssText = 'position:absolute;top:-20px;left:' + (Math.random() * 100) + '%;width:' + w + 'px;height:' + (w * 1.5) + 'px;border-radius:2px;background:' + CONF[i % CONF.length];
      box.appendChild(el);
      el.animate([
        { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
        { transform: 'translate(' + (Math.random() * 200 - 100) + 'px,' + (innerHeight + 60) + 'px) rotate(' + Math.round(Math.random() * 900) + 'deg)', opacity: 0.9 }
      ], { duration: 2400 + Math.random() * 2000, delay: Math.random() * 900, easing: 'cubic-bezier(.2,.6,.4,1)', fill: 'forwards' });
    }
    setTimeout(function () { box.remove(); }, 5600);
  }

  /* ── CALENDARIO ──────────────────────────────────────────── */
  // cada día: eventos especiales (con su portada) y juegos; los eventos llevan a la pestaña Eventos
  function calItems(evs, games, eas) {
    return evs.map(function (ev) {
      var img = ev.homeImg || ev.img || '';
      return { evt: true, titulo: ev.nombre, img: /^https?:\/\//i.test(img) ? img : '', pos: 'center', href: 'eventos.html' };
    }).concat(games.map(function (g) {
      return { v10: !!g.fechaEarlyAccess, id: g.id, titulo: g.titulo, img: g.portadaUrl ? U.thumb(g.portadaUrl) : '', pos: g.portadaPos || 'center top', href: 'biblioteca.html?open=' + g.id };
    })).concat((eas || []).map(function (g) { // el día que empezó su acceso anticipado
      return { ea: true, id: g.id, titulo: g.titulo, img: g.portadaUrl ? U.thumb(g.portadaUrl) : '', pos: g.portadaPos || 'center top', href: 'biblioteca.html?open=' + g.id };
    }));
  }

  function renderCal() {
    var y = cal.y, m = cal.m, t = todayIso();
    $('r1CalMonth').textContent = MESES[m] + ' ' + y;
    var mio = vista === 'mio'; // «Mi calendario» (js/plan.js) o el de lanzamientos
    $('r1Cal').hidden = mio; $('r1Plan').hidden = !mio;
    $('r1CalS').textContent = mio ? 'QUÉ VAIS A JUGAR CADA DÍA' : 'QUÉ JUEGOS SALEN CADA DÍA';
    $('r1CalV').querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String((b.dataset.v === 'mio') === mio)); });
    if (mio) { GT.Plan.pinta($('r1Plan'), y, m, t); return; }
    var prefix = y + '-' + pad(m + 1) + '-';
    var byDay = {}, evByDay = {}, eaByDay = {}, items = {};
    B.getAll().forEach(function (g) {
      var d = fullDate(g), ea = g.fechaEarlyAccess || '';
      if (d && d.indexOf(prefix) === 0) (byDay[+d.slice(8)] = byDay[+d.slice(8)] || []).push(g);
      if (ea.indexOf(prefix) === 0) (eaByDay[+ea.slice(8)] = eaByDay[+ea.slice(8)] || []).push(g);
    });
    events.forEach(function (ev) {
      var d = new Date(ev.isoDate);
      if (!isNaN(d) && d.getFullYear() === y && d.getMonth() === m) (evByDay[d.getDate()] = evByDay[d.getDate()] || []).push(ev);
    });
    var first = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate(), html = '';
    // los días sueltos del mes de al lado, igual que en «Mi calendario»: al cambiar de uno a otro no se mueve nada
    function suelto(n) { return '<div class="r1-day r1-day--pad"><div class="r1-day__n"><span>' + n + '</span></div></div>'; }
    for (var i = first - 1; i >= 0; i--) html += suelto(new Date(y, m, -i).getDate());
    for (var day = 1; day <= days; day++) {
      var games = (byDay[day] || []).sort(function (a, b) { return isEsperado(b) - isEsperado(a); });
      var list = items[day] = calItems(evByDay[day] || [], games, eaByDay[day]), shown = list.slice(0, 5);
      var isToday = prefix + pad(day) === t;
      var cls = 'r1-day' + (isToday ? ' r1-day--today' : '') + (list.length ? ' r1-day--has' : '') + (list.length > 1 ? ' r1-day--multi' : '') + ((evByDay[day] || []).length ? ' r1-day--evt' : '');
      // con varios, las portadas y nombres van pasando dentro de la casilla (data-k)
      html += '<div class="' + cls + '" data-day="' + day + '"' + (list.length === 1 ? ' title="' + esc(list[0].titulo) + '"' : '') + '>' +
        shown.map(function (it, i) {
          return it.img ? '<img class="r1-day__bg' + (i ? '' : ' is-on') + '" data-k="' + i + '" src="' + esc(it.img) + '" alt="" loading="lazy" style="object-position:' + esc(it.pos) + '">' : '';
        }).join('') +
        (list.length ? '<div class="r1-day__fade"></div>' : '') +
        '<div class="r1-day__n"><span>' + day + '</span>' + (isToday ? '<span class="r1-day__hoy">HOY</span>' : '') + '</div>' +
        (list.length > 1 ? '<span class="r1-day__more">+' + (list.length - 1) + '</span>' : '') +
        '<div class="r1-day__info">' +
          (shown.length ? '<div class="r1-day__ts">' + shown.map(function (it, i) {
            return '<div class="r1-day__g' + (i ? '' : ' is-on') + (it.evt ? ' r1-day__g--evt' : '') + '" data-k="' + i + '">' +
              (it.evt ? '<span class="r1-day__tag">🎮 EVENTO</span>' : it.ea ? '<span class="r1-day__tag r1-day__tag--ea">⚡ EARLY ACCESS</span>' : it.v10 ? '<span class="r1-day__tag r1-day__tag--v10">🚀 SALE LA 1.0</span>' : '') + '<div class="r1-day__t">' + esc(it.titulo) + '</div></div>';
          }).join('') + '</div>' : '') +
        '</div></div>';
    }
    for (var z = 1; (first + days + z - 1) % 7; z++) html += suelto(z);
    $('r1Cal').innerHTML = html;
    $('r1Cal')._items = items;
  }

  /* ventanitas flotantes: al pasar el ratón por un día con varios juegos o eventos (o al tocarlo en el móvil) */
  var popCell = null;
  function showPop(cell) {
    var list = ($('r1Cal')._items || {})[cell.dataset.day] || [];
    var pop = $('r1Pop');
    clearTimeout(popTimer);
    if (list.length < 2) { pop.hidden = true; return; }
    if (popCell === cell && !pop.hidden) return; // ya abiertas para este día: no redibujar (si no, parpadean)
    popCell = cell;
    pop.innerHTML = list.map(function (it, i) {
      return '<a class="r1-pc' + (it.evt ? ' r1-pc--evt' : '') + '" style="--i:' + i + '" href="' + esc(it.href) + '">' +
        (it.img ? '<img src="' + esc(it.img) + '" alt="" style="object-position:' + esc(it.pos) + '">' : '<div class="r1-pc__ph"></div>') +
        '<div class="r1-pc__t">' + (it.evt ? '<small>🎮 EVENTO</small>' : it.ea ? '<small class="r1-pc__ea">⚡ EARLY ACCESS</small>' : it.v10 ? '<small class="r1-pc__v10">🚀 SALE LA 1.0</small>' : '') + esc(it.titulo) + '</div></a>';
    }).join('');
    pop.hidden = false;
    var sheet = innerWidth < 640;
    pop.classList.toggle('r1-pop--sheet', sheet);
    if (sheet) {
      // en el móvil salen en una hoja abajo: cabecera con el día y una X para cerrarla
      pop.insertAdjacentHTML('afterbegin', '<div class="r1-pop__hd"><b>' + cell.dataset.day + ' de ' + MESES[cal.m].toLowerCase() +
        ' · ' + list.length + ' en este día</b><button type="button" class="r1-pop__x" aria-label="Cerrar">✕</button></div>');
      pop.style.left = ''; pop.style.top = '';
      return;
    }
    var r = cell.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
    var left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2));
    var top = r.top - h - 14 >= 70 ? r.top - h - 14 : r.bottom + 14; // arriba si cabe; si no, debajo
    pop.style.left = left + 'px';
    pop.style.top = top + 'px';
  }
  function hidePopSoon() { clearTimeout(popTimer); popTimer = setTimeout(function () { $('r1Pop').hidden = true; }, 180); }

  var vista = 'sale'; try { vista = localStorage.getItem('gt_calendario') || vista; } catch (e) { /* sin memoria */ }
  function initCal() {
    $('r1CalV').addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      vista = b.dataset.v; try { localStorage.setItem('gt_calendario', vista); } catch (er) { /* sin memoria */ }
      $('r1Pop').hidden = true; renderCal();
    });
    var d = new Date(nowMs());
    cal = { y: d.getFullYear(), m: d.getMonth() };
    $('r1CalPrev').addEventListener('click', function () { cal.m--; if (cal.m < 0) { cal.m = 11; cal.y--; } renderCal(); });
    $('r1CalNext').addEventListener('click', function () { cal.m++; if (cal.m > 11) { cal.m = 0; cal.y++; } renderCal(); });
    var grid = $('r1Cal'), pop = $('r1Pop');
    var canHover = matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (canHover) {
      grid.addEventListener('mouseover', function (e) { var c = e.target.closest('.r1-day--multi'); if (c) showPop(c); });
      grid.addEventListener('mouseout', function (e) {
        var c = e.target.closest('.r1-day--multi');
        if (c && !c.contains(e.relatedTarget)) hidePopSoon(); // moverse entre partes de la misma casilla no cuenta como salir
      });
      pop.addEventListener('mouseenter', function () { clearTimeout(popTimer); });
      pop.addEventListener('mouseleave', hidePopSoon);
    }
    grid.addEventListener('click', function (e) {
      var c = e.target.closest('.r1-day--has');
      if (!c) return;
      var list = grid._items[c.dataset.day] || [];
      if (list.length === 1) { if (list[0].evt) location.href = list[0].href; else GT.GameDetailModal.open(list[0].id); return; }
      showPop(c); // en táctil el toque abre las ventanitas
    });
    document.addEventListener('click', function (e) { if (!e.target.closest('#r1Pop, .r1-day--multi') || e.target.closest('.r1-pop__x')) pop.hidden = true; });
    addEventListener('scroll', function () { if (!pop.classList.contains('r1-pop--sheet')) pop.hidden = true; }, { passive: true });
    // días con varios juegos: van pasando sus portadas y nombres
    // también con los efectos de Windows apagados: es un fundido, y sin él no se ve que ese día hay más juegos
    setInterval(function () {
      if (document.hidden) return;
      grid.querySelectorAll('.r1-day--multi').forEach(function (c) {
        var n = c.querySelectorAll('.r1-day__g').length, on = c.querySelector('.r1-day__g.is-on');
        var next = ((on ? +on.dataset.k : -1) + 1) % n;
        c.querySelectorAll('[data-k]').forEach(function (el) { el.classList.toggle('is-on', +el.dataset.k === next); });
      });
    }, 2800);
  }

  /* ── PRÓXIMO EVENTO: franja entre la portada y el calendario, con letrero animado ── */
  function renderEvents() {
    var now = nowMs();
    var ev = events.filter(function (e) { return new Date(e.isoDate).getTime() > now - 864e5; })
      .sort(function (a, b) { return new Date(a.isoDate) - new Date(b.isoDate); })[0];
    curEv = ev || null;
    $('r1EvtEdit').hidden = !ev;
    if (!ev) { $('r1Evt').innerHTML = '<div class="r1-none">No hay eventos próximamente</div>'; return; }
    var d = new Date(ev.isoDate), img = ev.homeImg || ev.img || ''; // homeImg: imagen solo para este panel
    var accent = /^#[0-9a-f]{3,8}$/i.test(ev.accentColor || '') ? ev.accentColor : '#4facfe';
    $('r1Evt').innerHTML = '<a class="r1-eb" href="eventos.html" style="--ec:' + accent + '">' +
      (/^https?:\/\//i.test(img) ? '<img class="r1-eb__img" src="' + esc(img) + '" alt="">' : '') +
      '<div class="r1-eb__shade"></div><div class="r1-eb__scan"></div>' +
      '<div class="r1-eb__i">' +
        '<div class="r1-eb__tag">🎮 PRÓXIMO EVENTO</div>' +
        '<div class="r1-eb__t">' + esc(ev.nombre) + '</div>' +
        '<div class="r1-eb__d">📅 ' + esc(ev.fechaLabel || fmtLong(isoOf(d))) + '</div>' +
      '</div>' +
      '<div class="r1-cd" data-cd="' + isoOf(d) + '"></div></a>';
    tick();
  }

  function initEvtEdit() {
    $('r1EvtEdit').addEventListener('click', function () {
      if (!curEv) return;
      var ev = curEv, url = prompt('Imagen para el panel de «' + ev.nombre + '» (vacío = la de la pestaña Eventos):', ev.homeImg || '');
      if (url === null) return;
      url = url.trim();
      if (url && !/^https?:\/\//i.test(url)) { alert('El enlace tiene que empezar por http:// o https://'); return; }
      GT.db.collection('events').doc(ev.id).update({ homeImg: url })
        .then(function () { ev.homeImg = url; renderEvents(); })
        .catch(function (err) { console.error('homeImg:', err); alert('No se pudo guardar la imagen'); });
    });
  }

  /* ── ARRANQUE ────────────────────────────────────────────── */
  /* ── RÉCORDS DEL REFUGIO: año actual por defecto, o Global ── */
  function initRecords() {
    var sel = $('r1RecYear'), now = new Date().getFullYear();
    var years = GT.Registro.getAll().map(function (r) { return r.año; }).concat([now])
      .filter(function (y, i, a) { return y && a.indexOf(y) === i; }).sort(function (a, b) { return b - a; });
    sel.innerHTML = '<option value="0">Global</option>' + years.map(function (y) { return '<option value="' + y + '">' + y + '</option>'; }).join('');
    sel.value = String(now);
    sel.addEventListener('change', renderRecords);
  }
  function renderRecords() { if (GT.Records) GT.Records.render($('r1Records'), parseInt($('r1RecYear').value, 10)); }

  // el primero de tu cola de Pendientes; sin jugador elegido o con la cola vacía no sale
  function renderNext() {
    var box = $('r1Next'), ap = GT.getActivePlayer(), g = ap && B.getById(GT.Cola.get(ap)[0]);
    box.hidden = !g;
    if (!g) return;
    var d = g.duracion !== 999 && parseFloat(g.duracion);
    box.innerHTML = (g.portadaUrl ? '<img src="' + esc(U.thumb(g.portadaUrl)) + '" alt="" style="object-position:' + esc(g.portadaPos || 'center') + '" onerror="this.remove()">' : '') +
      '<div><small>' + esc(ap) + ', tu siguiente juego</small><b>' + esc(g.titulo) + '</b>' + (d ? '<small>~' + d + ' h</small>' : '') + '</div><span>Ver mi cola →</span>';
  }

  function renderAll() { renderParty(); renderHero(); renderCal(); renderEvents(); renderRecords(); }

  function init() {
    initHero(); initCal(); initEvtEdit(); initRecords();
    // pulsar la imagen del carrusel es lo mismo que «Más info» (salvo los botones y al arrastrar)
    var x0 = 0, y0 = 0;
    $('r1Hero').addEventListener('pointerdown', function (e) { x0 = e.clientX; y0 = e.clientY; });
    $('r1Hero').addEventListener('click', function (e) {
      var s = e.target.closest('.r1-slide');
      if (!s || e.target.closest('a, button') || Math.hypot(e.clientX - x0, e.clientY - y0) > 10) return;
      GT.GameDetailModal.open(s.dataset.id);
    });
    // «Más info» y los juegos del calendario abren la ficha aquí mismo (Ctrl/clic central siguen yendo a la Biblioteca)
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href^="biblioteca.html?open="]');
      if (!a || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      $('r1Pop').hidden = true;
      GT.GameDetailModal.open(decodeURIComponent(a.getAttribute('href').split('open=')[1]));
    });
    renderAll();
    GT.Cola.onChange(renderNext);
    GT.db.collection('settings').doc('featuredGame').get()
      .then(function (doc) { featuredId = doc.exists ? doc.data().juegoId || null : null; renderAll(); })
      .catch(function () {});
    GT.db.collection('events').get()
      .then(function (snap) { events = snap.docs.map(function (d) { return Object.assign({ id: d.id }, d.data()); }).filter(function (ev) { return ev.isoDate; }); renderCal(); renderEvents(); })
      .catch(function () { $('r1Evt').innerHTML = '<div class="r1-none">No se pudieron cargar los eventos</div>'; });
    GT.onDataChange(function () { renderParty(); renderHero(); renderCal(); renderRecords(); renderNext(); });
  }

  document.addEventListener('DOMContentLoaded', function () { GT.onDataReady(init); });
})();
