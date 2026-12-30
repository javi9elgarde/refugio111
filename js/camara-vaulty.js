/* ============================================================
   REFUGIO 111 — La cámara del VAULTY: el trofeo del juego del año, tras dos puertas acorazadas
   GT.CamaraVaulty.abre({ g: juego, year: año, nota: media }). La carga js/ficha.js al pulsar el botón de la ficha.
   Sala y puertas son imágenes (img/camara-*.webp). La cámara 3D del visor es la misma con la que se hizo la sala: por eso el trofeo pisa el pedestal.
   ============================================================ */
(function () {
  'use strict';
  var GT = window.GT, U = GT.Utils, esc = U.escapeHtml, d = null, relojes = [], quieto = window.matchMedia('(prefers-reduced-motion: reduce)');
  function en(ms, f) { relojes.push(setTimeout(f, ms)); }

  function visor(caja) { // el mismo modelo que en la página VAULTY; sin él (sin conexión, sin 3D) se queda la imagen
    var pon = function () {
      if (!d || !caja.isConnected) return;
      var mv = document.createElement('model-viewer'), a = { src: 'vaulty-trofeo.glb', alt: 'Trofeo VAULTY', 'camera-controls': '', 'disable-zoom': '', 'disable-pan': '', 'touch-action': 'pan-y', 'interaction-prompt': 'none', 'shadow-intensity': '1.2', 'shadow-softness': '0.7', exposure: '1.05', 'environment-image': 'neutral',
        'camera-target': '0m 0.95m 0m', 'camera-orbit': '0deg 80deg 9.5m', 'min-camera-orbit': 'auto 80deg 9.5m', 'max-camera-orbit': 'auto 80deg 9.5m', 'min-field-of-view': '10deg', 'field-of-view': '15.58deg' };
      Object.keys(a).forEach(function (k) { mv.setAttribute(k, a[k]); });
      mv.innerHTML = '<div slot="progress-bar"></div>';
      mv.addEventListener('load', function () { requestAnimationFrame(function () { requestAnimationFrame(function () { caja.classList.add('es-3d'); gira(); }); }); });
      mv.addEventListener('error', function () { mv.remove(); });
      caja.appendChild(mv);
    };
    if (window.customElements && customElements.get('model-viewer')) return pon();
    var s = document.createElement('script'); s.type = 'module'; s.src = 'https://cdn.jsdelivr.net/npm/@google/model-viewer@3.5.0/dist/model-viewer.min.js'; s.onload = pon; document.head.appendChild(s);
  }

  function gira() { // sale de frente y al rato empieza a dar la vuelta
    var mv = d && d.querySelector('model-viewer'); if (!mv || quieto.matches || !d.classList.contains('p-luz')) return;
    mv.setAttribute('auto-rotate-delay', '2500'); mv.setAttribute('rotation-per-second', '18deg'); mv.setAttribute('auto-rotate', '');
  }

  function confeti(cv) {
    var x = cv.getContext('2d'), w = cv.width = cv.clientWidth, h = cv.height = cv.clientHeight, C = ['#ffd000', '#ffe99a', '#d99a1c', '#fff6d8', '#6dd6ff'], t0 = 0, l = [];
    for (var i = 0; i < (w < 700 ? 90 : 190); i++) { var s = i % 2 ? 1 : -1; l.push({ x: w / 2 - s * w * 0.5, y: h * 0.78, vx: s * (0.25 + Math.random() * 0.75) * w * 0.62, vy: -(0.55 + Math.random() * 0.75) * h * 1.15, r: Math.random() * 6, g: 4 + Math.random() * 9, a: 4 + Math.random() * 6, c: C[i % 5] }); }
    (function pinta(t) {
      if (!cv.isConnected) return;
      t0 = t0 || t; var s = (t - t0) / 1000; x.clearRect(0, 0, w, h); if (s > 6) return;
      l.forEach(function (p) {
        var k = 1 - Math.exp(-1.5 * s), px = p.x + p.vx * k / 1.5 * 1.3 + Math.sin(s * 2 + p.r) * 12, py = p.y + p.vy * k / 1.5 + h * 0.11 * s * s;
        x.save(); x.globalAlpha = Math.max(0, Math.min(1, (6 - s) / 1.5)); x.translate(px, py); x.rotate(p.r + s * p.g * 0.4); x.scale(1, Math.cos(s * p.g + p.r)); x.fillStyle = p.c; x.fillRect(-p.a / 2, -p.a / 3, p.a, p.a * 0.66); x.restore();
      });
      requestAnimationFrame(pinta);
    })(performance.now());
  }

  function cierra() {
    if (!d) return;
    var x = d; d = null; relojes.forEach(clearTimeout); relojes = [];
    x.classList.add('se-va'); setTimeout(function () { x.close(); x.remove(); }, quieto.matches ? 0 : 280);
  }
  function abierta() { // todo encendido (también si se pulsa para saltar la entrada)
    if (!d || d.classList.contains('p-luz')) return;
    relojes.forEach(clearTimeout); relojes = [];
    d.classList.add('p-cierra', 'p-gira', 'p-abre', 'p-luz'); if (!quieto.matches) confeti(d.querySelector('canvas'));
    gira(); d.querySelector('.cv-ir').focus({ preventScroll: true });
  }

  function abre(o) {
    if (d) return;
    var y = o.year, g = o.g, url = 'halloffame.html?ano=' + y;
    d = document.createElement('dialog'); d.className = 'cv'; d.setAttribute('aria-label', 'Trofeo VAULTY ' + y + ' de ' + g.titulo);
    d.innerHTML = '<div class="cv-todo"><div class="cv-sala"><img class="cv-fondo" src="img/camara-sala.webp?v=1" alt=""><i class="cv-rayos"></i><i class="cv-foco"></i><i class="cv-sombra"></i><div class="cv-tro" title="Ver los VAULTY ' + y + '"><img src="vaulty-trofeo.webp" alt="Trofeo VAULTY"></div><i class="cv-vela"></i></div>' +
      '<p class="cv-tit"><small>Juego del año</small><b>' + y + '</b></p>' +
      '<div class="cv-placa">' + (g.portadaUrl ? '<img src="' + esc(U.thumb(g.portadaUrl, 640)) + '" alt="" style="object-position:' + esc(g.portadaPos || 'center top') + '" onerror="this.remove()">' : '') + '<span><b>' + esc(g.titulo) + '</b>' + (o.nota == null ? '' : '<small>Nota Refugio <em>' + U.formatScore(o.nota) + '</em></small>') + '</span><a class="cv-ir" href="' + url + '">Ver los VAULTY ' + y + '</a></div>' +
      '<canvas aria-hidden="true"></canvas><div class="cv-puerta cv-puerta--l"></div><div class="cv-puerta cv-puerta--r"></div><i class="cv-junta"></i><div class="cv-sello" aria-hidden="true"><i></i><span>VAULTY<b>' + y + '</b></span></div></div><button type="button" class="cv-x" aria-label="Cerrar">✕</button>';
    document.body.appendChild(d); d.showModal();
    d.addEventListener('cancel', function (e) { e.preventDefault(); cierra(); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); cierra(); } e.stopPropagation(); }); // que Escape no cierre también la ficha
    d.querySelector('.cv-x').addEventListener('click', cierra);
    var tro = d.querySelector('.cv-tro'), p0 = null;
    d.addEventListener('pointerdown', function (e) { p0 = [e.clientX, e.clientY, tro.contains(e.target)]; }, true);
    d.addEventListener('click', function (e) {
      if (!d || e.target.closest('.cv-x')) return;
      if (!d.classList.contains('p-luz')) { e.preventDefault(); abierta(); return; } // un toque durante la entrada la salta
      if (p0 && p0[2] && Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) < 7) location.href = url; // tocar el trofeo; si se arrastra, solo gira
    });
    visor(tro);
    if (quieto.matches) { abierta(); return; }
    var yo = d, paso = function (ms, c) { en(ms, function () { if (d === yo) d.classList.add(c); }); };
    paso(30, 'p-cierra'); paso(560, 'p-golpe'); paso(1250, 'p-gira'); paso(2150, 'p-abre'); en(2950, abierta);
  }

  var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'css/camara-vaulty.css?v=20261230s';
  var lista = new Promise(function (ok) { css.onload = css.onerror = ok; }); document.head.appendChild(css);
  var imgs = ['img/camara-puerta.webp?v=1', 'img/camara-sala.webp?v=1', 'vaulty-trofeo.webp'].map(function (u) { var i = new Image(); i.src = u; return i.decode ? i.decode().catch(function () {}) : null; });
  GT.CamaraVaulty = { abre: function (o) { return Promise.all([lista, Promise.race([Promise.all(imgs), new Promise(function (ok) { setTimeout(ok, 2500); })])]).then(function () { abre(o); }); } };
})();
