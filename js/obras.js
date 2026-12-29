/* ============================================================
   REFUGIO 111 — Cartel «Página en obras»
   Firestore settings/obras: { activo, uid }. Con activo, solo entra la cuenta uid (la que lo puso);
   el resto ve el cartel en todas las páginas, también en las que ya tuviera abiertas.
   Se maneja en index.html?obras o desde la cara del jugador en el menú.
   Es una cortina de la web, no un candado de los datos: eso lo deciden las reglas de Firestore.
   ============================================================ */
(function () {
  'use strict';
  var GT = window.GT, root = document.documentElement;
  if (!GT || !GT.db || !GT.auth) return;

  var KEY = 'GT_obras';            // lo último que se supo aquí: 'abierta' | 'cerrada' | 'mia'
  var enMarco = window.top !== window;
  var ref = GT.db.collection('settings').doc('obras');
  var user = null, estado = null, off = null, panelPedido = /[?&]obras\b/.test(location.search);

  function leer() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function guardar(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  document.head.insertAdjacentHTML('beforeend', '<style>' +
    'html.gt-obras,html.gt-obras body{overflow:hidden!important}' +
    'html.gt-obras body>:not(#gtObras),html.gt-obras-duda body>:not(#gtGate){visibility:hidden!important}' +
    'html.gt-obras-duda{background:#07070f}' +
    '#gtObras{position:fixed;inset:0;z-index:10001;background:#ecdfc4;display:flex;align-items:center;justify-content:center}' +
    '#gtObras picture{display:contents}' +
    '#gtObras img{width:100%;height:100%;object-fit:contain}' +
    '#gtObras button{position:absolute;right:max(14px,env(safe-area-inset-right));bottom:max(14px,env(safe-area-inset-bottom));min-height:44px;padding:0 1rem;border:2px solid #1f1a14;border-radius:8px;background:#f3c22f;color:#1f1a14;font:700 .85rem Inter,system-ui,sans-serif;cursor:pointer}' +
    '@media (orientation:portrait){#gtObras{background:linear-gradient(#1b3869 50%,#c9b896 50%)}}' +
    '#gtObrasPill{position:fixed;left:14px;bottom:14px;z-index:900;min-height:40px;padding:0 .9rem;border:2px solid #1f1a14;border-radius:8px;background:#f3c22f;color:#1f1a14;font:700 .8rem Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 16px rgba(0,0,0,.4)}' +
    '@media (max-width:900px){#gtObrasPill{bottom:calc(96px + env(safe-area-inset-bottom))}}' +
    '#gtObrasPanel{border:1px solid rgba(255,255,255,.14);border-radius:16px;background:#12131f;color:#e8e8f8;font:400 .92rem/1.5 Inter,system-ui,sans-serif;width:min(420px,calc(100vw - 2rem));padding:1.4rem;margin:auto}' +
    '#gtObrasPanel::backdrop{background:rgba(0,0,0,.7)}' +
    '#gtObrasPanel h2{margin:0 0 .6rem;font:700 1.15rem Orbitron,sans-serif}' +
    '#gtObrasPanel p{margin:0 0 .8rem;color:rgba(232,232,248,.8)}#gtObrasPanel b{color:#fff;overflow-wrap:anywhere}' +
    '#gtObrasPanel .err{color:#f87171}#gtObrasPanel .err:empty{display:none}' +
    '#gtObrasPanel div{display:flex;flex-wrap:wrap;gap:.6rem}' +
    '#gtObrasPanel button{min-height:44px;padding:0 1.1rem;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:none;color:inherit;font:600 .9rem Inter,system-ui,sans-serif;cursor:pointer}' +
    '#gtObrasPanel button.si{background:#f3c22f;border-color:#f3c22f;color:#1f1a14}#gtObrasPanel button:disabled{opacity:.5}' +
    '#gtObras button:focus-visible,#gtObrasPill:focus-visible,#gtObrasPanel button:focus-visible{outline:3px solid #4facfe;outline-offset:2px}' +
    '</style>');

  function quitar(id) { var e = document.getElementById(id); if (e) e.remove(); }

  /* ── EL CARTEL ─────────────────────────────────────────────── */
  function cartel(prueba) {
    root.classList.add('gt-obras');
    quitar('gtObras');
    var el = document.createElement('div');
    el.id = 'gtObras';
    el.innerHTML = '<picture><source media="(orientation:portrait)" srcset="obras-movil.webp">' +
      '<img src="obras.webp" alt="Página en obras. Sección en construcción, Refugio 111. ¡Trabajando en el refugio! Nuestros ingenieros están reparando los sistemas y ampliando las instalaciones. Vuelve pronto antes de que se agote la energía del búnker."></picture>' +
      (enMarco ? '' : '<button type="button">' + (prueba ? 'Volver' : 'Cambiar de cuenta') + '</button>');
    document.body.appendChild(el);
    var b = el.querySelector('button');
    if (b) b.addEventListener('click', prueba ? destapar : function () { GT.auth.signOut(); });
  }
  function destapar() { root.classList.remove('gt-obras'); quitar('gtObras'); }

  /* ── PARA QUIEN LO PUSO ────────────────────────────────────── */
  function soyDueno() { return !!(user && estado && estado.uid === user.uid); }

  function pill() {
    quitar('gtObrasPill');
    if (enMarco || !soyDueno() || !estado.activo) return;
    var b = document.createElement('button');
    b.type = 'button'; b.id = 'gtObrasPill'; b.textContent = '🚧 En obras: solo entras tú';
    b.addEventListener('click', panel);
    document.body.appendChild(b);
  }

  function panel() {
    quitar('gtObrasPanel');
    var cerrada = !!(estado && estado.activo);
    var d = document.createElement('dialog');
    d.id = 'gtObrasPanel';
    d.innerHTML = '<h2>' + (cerrada ? 'La web está en obras' : 'Poner la web en obras') + '</h2><p>' +
      (cerrada ? 'Ahora solo entra tu cuenta, <b></b>. Los demás ven el cartel.'
               : 'Todos verán el cartel menos tu cuenta, <b></b>. Solo desde ella se podrá volver a abrir.') +
      '</p><p class="err" role="alert"></p><div><button type="button" class="si">' + (cerrada ? 'Abrir la web a todos' : 'Cerrar por obras') +
      '</button><button type="button" class="ver">Ver el cartel</button><button type="button" class="no">Salir</button></div>';
    d.querySelector('b').textContent = user.email || '';
    d.querySelector('.no').addEventListener('click', function () { d.close(); });
    d.querySelector('.ver').addEventListener('click', function () { d.close(); cartel(true); });
    d.querySelector('.si').addEventListener('click', function () {
      var b = this; b.disabled = true;
      GT.db.runTransaction(function (t) {
        return t.get(ref).then(function (s) {
          var o = s.exists ? s.data() : null;
          if (o && o.uid && o.uid !== user.uid) throw new Error('ajeno');
          t.set(ref, { activo: !cerrada, uid: user.uid, cambiadoEn: new Date().toISOString() });
        });
      }).then(function () { d.close(); }).catch(function (e) {
        b.disabled = false;
        d.querySelector('.err').textContent = e.message === 'ajeno' ? 'El cartel lo controla otra cuenta.' : 'No se ha podido guardar. Mira la conexión y vuelve a probar.';
      });
    });
    d.addEventListener('close', function () { d.remove(); });
    document.body.appendChild(d);
    d.showModal();
  }

  /* ── ESTADO ────────────────────────────────────────────────── */
  function aplicar() {
    root.classList.remove('gt-obras-duda');
    var cerrada = !!(estado && estado.activo);
    guardar(!cerrada ? 'abierta' : soyDueno() ? 'mia' : 'cerrada');
    if (cerrada && !soyDueno()) { quitar('gtObrasPanel'); cartel(); } else destapar();
    pill();
    if (panelPedido && !enMarco) {
      panelPedido = false;
      if (!estado || !estado.uid || soyDueno()) panel();
    }
  }

  // mientras llega la respuesta: si aquí estaba cerrada, el cartel ya; si no se sabe, la página tapada un momento
  var antes = leer();
  if (antes === 'cerrada') cartel();
  else if (!antes) {
    root.classList.add('gt-obras-duda');
    setTimeout(function () { root.classList.remove('gt-obras-duda'); }, 4000);
  }

  GT.auth.onAuthStateChanged(function (u) {
    user = u;
    if (off) { off(); off = null; }
    if (!u) { estado = null; root.classList.remove('gt-obras-duda'); destapar(); quitar('gtObrasPill'); return; }
    off = ref.onSnapshot(function (s) { estado = s.exists ? s.data() : null; aplicar(); },
      function () { root.classList.remove('gt-obras-duda'); });
  });

  GT.Obras = { soyDueno: soyDueno, panel: panel };
})();
