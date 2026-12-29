/* ============================================================
   REFUGIO 111 — Sala de vitrinas: los favoritos de cada jugador como cajas expuestas (Jugadores)
   pendientes.js le da la lista ya hecha con GT.Vitrinas.html(jugador, favoritos, hueco libre, cuadrícula).
   La sala y la vitrina son imágenes (img/vitrina-*.webp) hechas con la misma cámara; las medidas de css/vitrinas.css salen de ahí.
   ============================================================ */
(function () {
  'use strict';
  var GT = window.GT, U = GT.Utils, en = {}, n = 0, act = 0, quien = null, raiz = null; // en: vitrina en la que se quedó cada jugador
  var vista = 'vitrinas'; try { vista = localStorage.getItem('gt_favs') || vista; } catch (e) { /* sin memoria */ }
  // cómo es la caja de cada consola: [clase de color, nombre en la banda]
  var CAJA = { 'PS5': ['ps5', 'PS5'], 'PS4': ['ps4', 'PS4'], 'PS3': ['ps3', 'PS3'], 'PS2': ['ps2', 'PS2'], 'PS1': ['ps2', 'PlayStation'], 'PSP': ['ps2', 'PSP'], 'PS Vita': ['ps4', 'PS Vita'], 'Xbox Series X': ['xsx', 'Xbox Series X'], 'Xbox One': ['xone', 'Xbox One'], 'Xbox 360': ['x360', 'Xbox 360'], 'Xbox': ['xone', 'Xbox'],
    'Nintendo Switch': ['nsw', 'Nintendo Switch'], 'Nintendo Switch 2': ['nsw', 'Nintendo Switch 2'], 'Wii': ['wii', 'Wii'], 'Wii U': ['wiiu', 'Wii U'], 'Nintendo DS': ['wii', 'Nintendo DS'], 'Nintendo 3DS': ['wii', 'Nintendo 3DS'], 'GameCube': ['ps2', 'GameCube'], 'PC': ['pc', 'PC'] };
  // carátulas de verdad (img/cajas/nombre.webp y su lomo, nombre-l.webp): 'n' es caja de Switch, más estrecha
  var REALES = { 'uncharted 4 a thief s end': 'uncharted-4', 'elden ring': 'elden-ring', 'the last of us parte 2': 'tlou2', 'the legend of zelda breath of the wild': ['zelda-botw', 'n'], 'the legend of zelda tears of the kingdom': ['zelda-totk', 'n'],
    'god of war ragnarok': 'god-of-war-ragnarok', 'god of war 2018': 'god-of-war', 'dark souls iii': 'dark-souls-3', 'infamous second son': 'infamous-ss', 'stardew valley': ['stardew-valley', 'n'], 'animal crossing new horizons': ['animal-crossing-nh', 'n'],
    'the walking dead season 1': 'walking-dead', 'fallout 4': 'fallout-4', 'bloodborne': 'bloodborne', 'resident evil 2 remake': 'resident-evil-2', 'grand theft auto vi': 'gta-6', 'kingdom come deliverance ii': 'kcd2', 'final fantasy vii remake': 'ff7-remake', 'silent hill 2 remake': 'silent-hill-2' };
  function real(g) { // hay dos «God of War» a secas: el de verdad es el de 2018
    var t = String(g.titulo).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
    return REALES[t] || REALES[t + ' ' + String(g.fechaLanzamiento || '').slice(0, 4)];
  }
  function esc(t) { return U.escapeHtml(t == null ? '' : String(t)); }

  function caja(f) {
    var g = f.g, c = CAJA[f.plat] || ['pc', f.plat || ''], url = GT.Caratulas.url(g), ico = GT.Estudios.plataforma(f.plat);
    var r = real(g);
    if (r) {
      var nsw = r[1] === 'n' && Array.isArray(r), ruta = 'img/cajas/' + (nsw ? r[0] : r);
      return '<span class="vt-caja is-real vt-c--' + (nsw ? 'nsw' : 'ps4') + '"><i class="vt-lomo"><img src="' + ruta + '-l.webp?v=1" alt=""></i><i class="vt-canto"></i><i class="vt-tapa"></i><span class="vt-fr"><img src="' + ruta + '.webp?v=1" alt=""></span></span>';
    }
    var foto = url || (g.portadaUrl ? U.thumb(g.portadaUrl, 640) : '');
    return '<span class="vt-caja vt-c--' + c[0] + '"><i class="vt-lomo"><em>' + ico + '</em><b>' + esc(g.titulo) + '</b></i><i class="vt-canto"></i><i class="vt-tapa"></i>' +
      '<span class="vt-fr"><span class="vt-banda">' + ico + '<b>' + esc(c[1]) + '</b></span><span class="vt-arte">' + (foto ? '<img src="' + esc(foto) + '" alt="" data-j="' + esc(g.id) + '"' + (url ? '' : ' data-ancha') + '>' : '<b>' + esc(g.titulo) + '</b>') + '</span></span></span>';
  }
  function html(key, favs, libre, rejilla) {
    if (quien !== key) quien = key;
    n = favs.length || 1; act = Math.min(en[key] || 0, Math.max(0, n - 1));
    var v = favs.map(function (f, i) {
      var det = [f.est, f.plat.replace('Nintendo ', '').replace('Series X', 'Series'), f.horas ? U.miles(f.horas) + ' h' : ''].filter(Boolean), num = '#' + String(i + 1).padStart(2, '0');
      if (det.join(' · ').length > 30 && f.est) det.shift(); // no cabe en la placa: sin el estudio
      det = det.join(' · ');
      return '<div class="vt-v' + (i ? '' : ' is-oro') + '" data-i="' + i + '" data-g="' + esc(f.g.id) + '" role="button" tabindex="-1" aria-label="' + esc(num + ' ' + f.g.titulo + (det ? ', ' + det : '')) + '"><i class="vt-luz"></i><img class="vt-refl" src="img/vitrina-detras.webp?v=1" alt=""><img class="vt-img" src="img/vitrina-detras.webp?v=1" alt=""><i class="vt-sombra"></i>' + caja(f) + '<i class="vt-brillo"></i>' +
        '<img class="vt-img" src="img/vitrina-delante.webp?v=1" alt=""><span class="vt-placa' + (f.g.titulo.length > 24 ? ' is-largo' : '') + '"><b>' + num + ' · ' + esc(f.g.titulo) + '</b><small>' + esc(det) + '</small></span>' +
        (f.nota != null ? '<span class="vt-nota"><b>★ Nota ' + U.formatScore(f.nota) + '</b>' + (f.platino ? '<small>Platinado</small>' : '') + '</span>' : '') + '</div>';
    });
    if (!favs.length) v.push('<div class="vt-v vt-v--libre" data-i="' + favs.length + '" role="button" tabindex="-1" aria-label="Añadir favorito"><i class="vt-luz"></i><img class="vt-refl" src="img/vitrina-detras.webp?v=1" alt=""><img class="vt-img" src="img/vitrina-detras.webp?v=1" alt=""><img class="vt-img" src="img/vitrina-delante.webp?v=1" alt=""><span class="vt-add"><b>+</b>Añadir favorito</span></div>');
    setTimeout(monta);
    return '<section class="vt" data-vista="' + vista + '" aria-label="Mis favoritos"><h3 class="jp-favs__h">MIS FAVORITOS</h3><div class="vt-bar"><div class="vt-seg" role="group" aria-label="Cómo verlos"><button type="button" data-v="vitrinas">Vitrinas</button><button type="button" data-v="cuadricula">Cuadrícula</button></div>' + (libre && favs.length ? '<button type="button" class="vt-mas" data-mas>+ Añadir<span> favorito</span></button>' : '') +
      '<div class="vt-pag"><span></span>' + v.map(function (x, i) { return '<button type="button" data-ir="' + i + '" aria-label="Vitrina ' + (i + 1) + '"></button>'; }).join('') + '</div></div>' +
      '<div class="vt-sala" data-no-swipe tabindex="0" role="group" aria-roledescription="carrusel" aria-label="Sala de vitrinas, usa las flechas para moverte"><div class="vt-fila">' + v.join('') + '</div>' + (n > 1 ? '<button type="button" class="vt-fl vt-fl--l" data-paso="-1" aria-label="Anterior">‹</button><button type="button" class="vt-fl vt-fl--r" data-paso="1" aria-label="Siguiente">›</button>' : '') + '</div>' + rejilla + '</section>';
  }

  /* ── DÓNDE VA CADA VITRINA ───────────────────────────────── */
  function lejos(i) { // con 5 o más la sala da la vuelta; con menos es una fila
    var d = i - act; if (n >= 5) { d = ((d % n) + n) % n; if (d > n / 2) d -= n; } return d;
  }
  function coloca(sinAnimar) {
    if (!raiz) return;
    en[quien] = act;
    raiz.querySelectorAll('.vt-v').forEach(function (v) {
      var d = lejos(+v.dataset.i), antes = v._d; v._d = d;
      v.classList.toggle('is-salto', sinAnimar === true || antes === undefined || Math.abs(d - antes) > 2); // la que da la vuelta no cruza la sala por delante
      v.classList.toggle('is-act', d === 0); v.classList.toggle('is-fuera', Math.abs(d) > 3);
      v.style.setProperty('--d', d); v.style.setProperty('--a', Math.min(1, Math.abs(d))); v.style.zIndex = 9 - Math.abs(d);
      v.style.setProperty('--ry', (d < 0 ? 26 : d > 0 ? -22 : 28) + 'deg'); v.style.setProperty('--rx', '0deg');
      v.tabIndex = d === 0 ? 0 : -1;
    });
    raiz.querySelectorAll('[data-ir]').forEach(function (b) { b.setAttribute('aria-current', String(+b.dataset.ir === act)); });
    raiz.querySelector('.vt-pag span').textContent = (act + 1) + ' / ' + n;
    raiz.querySelectorAll('.vt-seg button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.v === vista)); });
    if (n < 5) raiz.querySelectorAll('.vt-fl').forEach(function (b) { var a = act + +b.dataset.paso; b.disabled = a < 0 || a >= n; });
  }
  function ve(i) { if (n >= 5) i = (i + n) % n; if (i < 0 || i >= n || i === act) return; act = i; coloca(); }
  function abre(v) {
    var i = +v.dataset.i; if (i !== act) { ve(i); return; }
    if (v.dataset.g) GT.GameDetailModal.open(v.dataset.g); else raiz.querySelector('.jp-fav--add').click();
  }

  function monta() {
    var r = document.querySelector('.vt'); if (!r || r === raiz) return;
    raiz = r; coloca(true);
    r.querySelectorAll('.vt-arte img').forEach(function (im) { // sin carátula vertical: la imagen ancha y se busca la buena
      var g = GT.Biblioteca.getById(im.dataset.j);
      if ('ancha' in im.dataset) GT.Caratulas.pregunta(g, im);
      im.onerror = function () { im.onerror = function () { im.remove(); }; if (g.portadaUrl) im.src = U.thumb(g.portadaUrl, 640); else im.remove(); };
    });
    var sala = r.querySelector('.vt-sala'), x0 = null, y0 = 0, movido = false;
    r.addEventListener('click', function (e) {
      var b = e.target.closest('button'), v = e.target.closest('.vt-v');
      if (b && b.dataset.v) { vista = b.dataset.v; try { localStorage.setItem('gt_favs', vista); } catch (er) { /* sin memoria */ } r.dataset.vista = vista; coloca(true); }
      else if (b && b.dataset.ir) ve(+b.dataset.ir);
      else if (b && b.dataset.paso) ve(act + +b.dataset.paso);
      else if (b && 'mas' in b.dataset) r.querySelector('.jp-fav--add').click();
      else if (v && !movido) abre(v);
    });
    sala.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); ve(act + (e.key === 'ArrowLeft' ? -1 : 1)); if (document.activeElement.classList.contains('vt-v')) sala.querySelector('.is-act').focus(); }
      else if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('button')) { e.preventDefault(); var v = sala.querySelector('.is-act'); if (v) abre(v); }
    });
    // la caja se inclina hacia el ratón; con el dedo (o arrastrando) también, y al soltar pasa a la siguiente
    function inclina(px, py) { var v = sala.querySelector('.is-act'); if (!v) return; v.style.setProperty('--ry', 28 + Math.max(-1, Math.min(1, px)) * 26 + 'deg'); v.style.setProperty('--rx', Math.max(-1, Math.min(1, py)) * -5 + 'deg'); }
    sala.addEventListener('pointerdown', function (e) { movido = false; if (e.button) return; x0 = e.clientX; y0 = e.clientY; });
    sala.addEventListener('pointermove', function (e) {
      var q = sala.getBoundingClientRect();
      if (e.pointerType === 'mouse') inclina((e.clientX - q.left - q.width / 2) / Math.min(420, q.width / 2), (e.clientY - q.top) / q.height * 2 - 1);
      if (x0 === null) return;
      var dx = e.clientX - x0; if (Math.abs(dx) > 8) movido = true;
      if (e.pointerType !== 'mouse') inclina(dx / 120, 0);
      sala.style.setProperty('--tira', dx * 0.35 + 'px'); if (movido) sala.classList.add('is-tira');
    });
    function suelta(e) {
      if (x0 === null) return;
      var dx = e.clientX - x0; x0 = null; sala.classList.remove('is-tira'); sala.style.removeProperty('--tira');
      if (e.type === 'pointerup' && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(e.clientY - y0)) ve(act + (dx < 0 ? 1 : -1)); else if (e.pointerType !== 'mouse') coloca();
      setTimeout(function () { movido = false; });
    }
    sala.addEventListener('pointerup', suelta); sala.addEventListener('pointercancel', suelta);
    sala.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { suelta(e); coloca(); } });
    sala.addEventListener('dragstart', function (e) { e.preventDefault(); });
  }
  GT.Vitrinas = { html: html };
})();
