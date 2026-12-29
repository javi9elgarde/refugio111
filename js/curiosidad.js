/* ============================================================
   REFUGIO 111 — La curiosidad del día (Inicio)
   Una vez al día en cada aparato, un aviso pequeño en la esquina que lleva a una pieza
   al azar del Archivo (wiki.html#/azar, lo mismo que «Sorpréndeme»). Se va solo.
   ============================================================ */
(function () {
  'use strict';
  var KEY = 'GT_curiosidad', ESPERA = 4000, DURA = 20000;
  if (window.top !== window) return;

  function hoy() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function vista() { try { return localStorage.getItem(KEY) === hoy(); } catch (e) { return true; } } // sin memoria saldría cada vez: mejor nunca
  // no se pone encima de otra cosa: entrada con Google, página en obras, ventanas abiertas
  function ocupado() {
    return document.hidden || /gt-obras/.test(document.documentElement.className) ||
      !!document.querySelector('#gtGate, .gt-carga, .modal-overlay.open, .m-sheet-overlay, dialog[open], .nav__mobile.open');
  }

  function mostrar() {
    if (vista()) return;
    if (ocupado()) { setTimeout(mostrar, 3000); return; }
    try { localStorage.setItem(KEY, hoy()); } catch (e) { return; }
    var el = document.createElement('aside');
    el.className = 'r1-cur';
    el.setAttribute('aria-label', 'Curiosidad del día');
    el.innerHTML = '<a href="wiki.html#/azar"><i aria-hidden="true">🗄️</i><span><b>¿Una curiosidad del Archivo?</b><small>Descubre la de hoy →</small></span></a>' +
      '<button type="button" aria-label="Cerrar">✕</button>';
    document.body.appendChild(el);
    var queda = DURA, reloj = setInterval(function () {
      if (document.hidden || el.matches(':hover') || el.contains(document.activeElement)) return;
      if ((queda -= 500) <= 0) quitar();
    }, 500);
    function quitar() {
      clearInterval(reloj);
      el.classList.add('is-fuera');
      setTimeout(function () { el.remove(); }, 300);
    }
    el.querySelector('button').addEventListener('click', quitar);
  }

  if (!vista()) window.GT.onDataReady(function () { setTimeout(mostrar, ESPERA); });
})();
