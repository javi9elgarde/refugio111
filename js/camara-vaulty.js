/* ============================================================
   REFUGIO 111 — La cámara del VAULTY: el trofeo del juego del año, tras dos puertas acorazadas
   GT.CamaraVaulty.abre({ g: juego, year: año, nota: media }). La carga js/ficha.js al pulsar el botón de la ficha.
   Sala y puertas son imágenes (img/camara-*.webp). La cámara 3D del visor es la misma con la que se hizo la sala: por eso el trofeo pisa el pedestal.
   ============================================================ */
(function () {
  'use strict';
  var GT = window.GT, U = GT.Utils, esc = U.escapeHtml, d = null, relojes = [], quieto = window.matchMedia('(prefers-reduced-motion: reduce)');
  function en(ms, f) { relojes.push(setTimeout(f, ms)); }

  /* ── SONIDO: hecho al momento con el navegador, sin archivos. Cada uno se apunta en el instante t de un contexto de audio ── */
  function ruido(c) { var b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate), x = b.getChannelData(0); for (var i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; return b; }
  function soplo(c, a, t, dur, vol, tipo, f0, f1, q, sube) { // ruido filtrado: golpes, chapa, aire
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = c.gtRuido || (c.gtRuido = ruido(c)); s.loop = true;
    f.type = tipo; f.Q.value = q || 0.7; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (sube || 0.006)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(a); s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }
  function tono(c, a, t, dur, vol, onda, f0, f1, sube, corte) {
    var o = c.createOscillator(), g = c.createGain(), sal = g; o.type = onda; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.7);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (sube || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (corte) { sal = c.createBiquadFilter(); sal.type = 'lowpass'; sal.frequency.setValueAtTime(corte * 0.4, t); sal.frequency.exponentialRampToValueAtTime(corte, t + 0.12); g.connect(sal); }
    o.connect(g); sal.connect(a); o.start(t); o.stop(t + dur + 0.05);
  }
  var SON = {
    cierra: function (c, a, t) { soplo(c, a, t, 0.55, 0.22, 'lowpass', 160, 620, 1, 0.42); }, // las hojas corren
    golpe: function (c, a, t) { tono(c, a, t, 0.9, 0.75, 'sine', 120, 34); soplo(c, a, t, 0.32, 0.5, 'lowpass', 1900, 160); [211, 347, 512, 803].forEach(function (f, i) { tono(c, a, t, 1.1 - i * 0.18, 0.06, 'triangle', f, f * 0.995); }); },
    gira: function (c, a, t) { for (var i = 0; i < 9; i++) { var k = t + 0.8 * Math.pow(i / 8, 0.8); soplo(c, a, k, 0.05, 0.3, 'bandpass', 2300, 1500, 4); tono(c, a, k, 0.06, 0.12, 'square', 190, 120, 0.002, 900); } tono(c, a, t + 0.87, 0.35, 0.5, 'sine', 150, 55); soplo(c, a, t + 0.87, 0.12, 0.35, 'bandpass', 1200, 700, 2); },
    abre: function (c, a, t) { soplo(c, a, t, 0.7, 0.2, 'highpass', 2600, 5200, 0.7, 0.03); soplo(c, a, t + 0.05, 1.15, 0.4, 'lowpass', 130, 320, 1.4, 0.3); tono(c, a, t + 0.05, 1.2, 0.2, 'sawtooth', 42, 58, 0.3, 260); },
    luz: function (c, a, t) { // se encienden los focos y suena la fanfarria
      tono(c, a, t, 0.25, 0.4, 'sine', 90, 50); soplo(c, a, t, 0.08, 0.3, 'bandpass', 3200, 2000, 2);
      [[0, 392, 0.16], [0.16, 523.25, 0.16], [0.32, 659.25, 0.16], [0.48, 783.99, 1.9], [0.48, 523.25, 1.9], [0.48, 659.25, 1.9], [0.48, 261.63, 2]].forEach(function (n) { tono(c, a, t + 0.1 + n[0], n[2] + 0.12, 0.16, 'sawtooth', n[1], n[1], 0.025, 2600); tono(c, a, t + 0.1 + n[0], n[2] + 0.12, 0.09, 'sawtooth', n[1] * 1.005, n[1] * 1.005, 0.03, 1900); });
      for (var i = 0; i < 10; i++) { var f = [1568, 2093, 2637, 3136][i % 4]; tono(c, a, t + 0.6 + i * 0.09, 0.7, 0.028, 'sine', f, f); }
    }
  };
  var aud = null, mudo = false; try { mudo = localStorage.getItem('gt_camara_mudo') === '1'; } catch (e) { /* sin memoria */ }
  function enciende() {
    try { var C = window.AudioContext || window.webkitAudioContext, c = new C(), m = c.createGain(), k = c.createDynamicsCompressor(); m.gain.value = mudo ? 0 : 0.6; m.connect(k); k.connect(c.destination); if (c.resume) c.resume(); aud = { c: c, m: m }; } catch (e) { aud = null; }
  }
  function suena(n) { if (aud) try { SON[n](aud.c, aud.m, aud.c.currentTime + 0.02); } catch (e) { /* sin sonido se sigue igual */ } }
  function apaga() { if (!aud) return; var a = aud; aud = null; try { a.m.gain.setTargetAtTime(0, a.c.currentTime, 0.07); setTimeout(function () { a.c.close(); }, 500); } catch (e) { /* ya cerrado */ } }
  function calla(b) {
    mudo = !mudo; try { localStorage.setItem('gt_camara_mudo', mudo ? '1' : '0'); } catch (e) { /* sin memoria */ }
    if (aud) aud.m.gain.setTargetAtTime(mudo ? 0 : 0.6, aud.c.currentTime, 0.03); altavoz(b);
  }
  function altavoz(b) { b.setAttribute('aria-pressed', !mudo); b.setAttribute('aria-label', mudo ? 'Activar el sonido' : 'Quitar el sonido'); b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/>' + (mudo ? '<path d="M16 9.500l5 5M21 9.500l-5 5"/>' : '<path d="M15.500 9a4.500 4.500 0 0 1 0 6M18.200 6.500a8 8 0 0 1 0 11"/>') + '</svg>'; }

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
    apaga(); x.classList.add('se-va'); setTimeout(function () { x.close(); x.remove(); }, quieto.matches ? 0 : 280);
  }
  function abierta() { // todo encendido (también si se pulsa para saltar la entrada)
    if (!d || d.classList.contains('p-luz')) return;
    relojes.forEach(clearTimeout); relojes = [];
    d.classList.add('p-cierra', 'p-gira', 'p-abre', 'p-luz'); suena('luz'); if (!quieto.matches) confeti(d.querySelector('canvas'));
    gira(); d.querySelector('.cv-ir').focus({ preventScroll: true });
  }

  function abre(o) {
    if (d) return;
    var y = o.year, g = o.g, url = 'halloffame.html?ano=' + y;
    d = document.createElement('dialog'); d.className = 'cv'; d.setAttribute('aria-label', 'Trofeo VAULTY ' + y + ' de ' + g.titulo);
    d.innerHTML = '<div class="cv-todo"><div class="cv-sala"><img class="cv-fondo" src="img/camara-sala.webp?v=1" alt=""><i class="cv-rayos"></i><i class="cv-foco"></i><i class="cv-sombra"></i><div class="cv-tro" title="Ver los VAULTY ' + y + '"><img src="vaulty-trofeo.webp" alt="Trofeo VAULTY"></div><i class="cv-vela"></i></div>' +
      '<p class="cv-tit"><small>Juego del año</small><b>' + y + '</b></p>' +
      '<div class="cv-placa">' + (g.portadaUrl ? '<img src="' + esc(U.thumb(g.portadaUrl, 640)) + '" alt="" style="object-position:' + esc(g.portadaPos || 'center top') + '" onerror="this.remove()">' : '') + '<span><b>' + esc(g.titulo) + '</b>' + (o.nota == null ? '' : '<small>Nota Refugio <em>' + U.formatScore(o.nota) + '</em></small>') + '</span><a class="cv-ir" href="' + url + '">Ver los VAULTY ' + y + '</a></div>' +
      '<canvas aria-hidden="true"></canvas><div class="cv-puerta cv-puerta--l"></div><div class="cv-puerta cv-puerta--r"></div><i class="cv-junta"></i><div class="cv-sello" aria-hidden="true"><i></i><span>VAULTY<b>' + y + '</b></span></div></div><button type="button" class="cv-x" aria-label="Cerrar">✕</button><button type="button" class="cv-x cv-son"></button>';
    document.body.appendChild(d); d.showModal();
    d.addEventListener('cancel', function (e) { e.preventDefault(); cierra(); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); cierra(); } e.stopPropagation(); }); // que Escape no cierre también la ficha
    d.querySelector('.cv-x').addEventListener('click', cierra);
    var son = d.querySelector('.cv-son'); altavoz(son); son.addEventListener('click', function () { calla(son); }); enciende();
    var tro = d.querySelector('.cv-tro'), p0 = null;
    d.addEventListener('pointerdown', function (e) { p0 = [e.clientX, e.clientY, tro.contains(e.target)]; }, true);
    d.addEventListener('click', function (e) {
      if (!d || e.target.closest('.cv-x')) return;
      if (!d.classList.contains('p-luz')) { e.preventDefault(); abierta(); return; } // un toque durante la entrada la salta
      if (p0 && p0[2] && Math.hypot(e.clientX - p0[0], e.clientY - p0[1]) < 7) location.href = url; // tocar el trofeo; si se arrastra, solo gira
    });
    visor(tro);
    if (quieto.matches) { abierta(); return; }
    var yo = d, paso = function (ms, c) { en(ms, function () { if (d === yo) { d.classList.add(c); suena(c.slice(2)); } }); };
    paso(30, 'p-cierra'); paso(560, 'p-golpe'); paso(1250, 'p-gira'); paso(2150, 'p-abre'); en(2950, abierta);
  }

  var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'css/camara-vaulty.css?v=20261231n';
  var lista = new Promise(function (ok) { css.onload = css.onerror = ok; }); document.head.appendChild(css);
  var imgs = ['img/camara-puerta.webp?v=1', 'img/camara-sala.webp?v=1', 'vaulty-trofeo.webp'].map(function (u) { var i = new Image(); i.src = u; return i.decode ? i.decode().catch(function () {}) : null; });
  GT.CamaraVaulty = { SON: SON, abre: function (o) { return Promise.all([lista, Promise.race([Promise.all(imgs), new Promise(function (ok) { setTimeout(ok, 2500); })])]).then(function () { abre(o); }); } };
})();
