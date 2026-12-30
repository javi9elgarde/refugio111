/* ============================================================
   REFUGIO 111 — Mi calendario (Inicio): qué juego va en qué fechas
   settings/planes = { David: [{ k, i: juegoId, d: 'AAAA-MM-DD', h: 'AAAA-MM-DD', c: '#color', p: 1 si es principal }], Javi: […], Mery: […] }
   Lo ven los tres; cada uno cambia solo el suyo (el jugador activo). inicio.js pone el mes y llama a pinta().
   Cada día se llena con la portada de su juego; con dos, mitad y mitad en diagonal; con más, los dos principales (p: 1) y «+N».
   ============================================================ */
(function () {
  'use strict';
  var GT = window.GT, U = GT.Utils, B = GT.Biblioteca, PLAYERS = ['David', 'Javi', 'Mery'];
  var COLORES = ['#3b82f6', '#22c55e', '#f5c842', '#f97316', '#ef4444', '#ec4899', '#a855f7', '#14b8a6', '#94a3b8'];
  var data = null, quien = null, caja = null, mes = null, dlg = null, ed = null;

  function esc(t) { return U.escapeHtml(t == null ? '' : String(t)); }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function dia(s) { var p = s.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
  function mas(s, n) { var d = dia(s); d.setDate(d.getDate() + n); return iso(d); }
  function dias(a, b) { return Math.round((dia(b) - dia(a)) / 864e5) + 1; }
  function norm(t) { return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function fecha(s) { return GT.Ficha.fecha(s).replace(/ \d{4}$/, ''); }

  /* ── DATOS ───────────────────────────────────────────────── */
  function ref() { return GT.db.collection('settings').doc('planes'); }
  function vale(p) { return p && /^\d{4}-\d\d-\d\d$/.test(p.d) && /^\d{4}-\d\d-\d\d$/.test(p.h) && p.d <= p.h && /^#[0-9a-f]{6}$/i.test(p.c) && B.getById(p.i); }
  function de(j) { return ((data && data[j]) || []).filter(vale); }
  function mio() { return !!data && GT.getActivePlayer() === quien; }
  function guarda(lista) {
    var cambio = {}; cambio[quien] = lista;
    data = Object.assign({}, data, cambio);
    ref().set(cambio, { merge: true }).catch(function (e) { console.error('planes:', e); GT.Toast.show('No se pudo guardar tu calendario', 'error'); });
    repinta();
  }
  // matasellos de los días señalados de un plan: el primero, la mitad (si es largo) y el último
  function marca(p, x) { var n = dias(p.d, p.h), k = dias(p.d, x); return n < 3 ? '' : k === 1 ? 'Empieza' : k === n ? 'Final' : n > 6 && k === Math.ceil(n / 2) ? 'Mitad' : ''; }
  console.assert(dias('2026-03-28', '2026-03-30') === 3 && mas('2026-12-31', 1) === '2027-01-01' && marca({ d: '2026-01-01', h: '2026-01-10' }, '2026-01-05') === 'Mitad', 'plan');

  /* ── EL MES ──────────────────────────────────────────────── */
  function hecho(p) { return GT.Registro.filter({ juegoId: p.i }).some(function (r) { return r.jugador === quien && r.estado === 'Terminado'; }); }
  function portada(g) { return g.portadaUrl ? '<img src="' + esc(U.thumb(g.portadaUrl, 640)) + '" alt="" loading="lazy" draggable="false" style="object-position:' + esc(g.portadaPos || 'center') + '" onerror="this.remove()">' : ''; }
  // de los juegos de un día se ven dos como mucho: primero los marcados como principales y luego los que empezaron antes
  function dosDe(l) {
    function ini(a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : a.k < b.k ? -1 : 1; }
    return l.slice().sort(function (a, b) { return (b.p ? 1 : 0) - (a.p ? 1 : 0) || ini(a, b); }).slice(0, 2).sort(ini); // el orden entre ellos no cambia, para que no salten de lado
  }
  console.assert(dosDe([{ d: '1', k: 'a' }, { d: '2', k: 'b' }, { d: '3', k: 'c', p: 1 }]).map(function (p) { return p.k; }).join('') === 'ac', 'plan: dos');
  function casilla(x, l, otro, hoy, edita) {
    var ver = dosDe(l), resto = l.filter(function (p) { return ver.indexOf(p) < 0; }), uno = l.length === 1 && l[0];
    var mk = otro ? [] : ver.map(function (p) { var t = marca(p, x); return t && (uno ? t : t + ': ' + B.getById(p.i).titulo); }).filter(Boolean);
    var pie = uno ? dias(uno.d, uno.h) > 1 ? 'Día ' + dias(uno.d, x) + ' de ' + dias(uno.d, uno.h) : '' : mk.length ? mk[0] : '';
    return '<div class="pl-dia n' + Math.min(2, l.length) + (otro ? ' is-otro' : '') + (x === hoy ? ' is-hoy' : x < hoy ? ' is-ayer' : '') + (mk.length ? ' is-mk' : '') + '" data-d="' + x + '">' +
      ver.map(function (p) { var g = B.getById(p.i), t = g.titulo; return '<button type="button" class="pl-p" data-k="' + esc(p.k) + '" style="--c:' + p.c + '" title="' + esc(t) + ', día ' + dias(p.d, x) + ' de ' + dias(p.d, p.h) + '" aria-label="' + esc(t + ', ' + fecha(x)) + '"><b>' + esc(t) + '</b>' + portada(g) + '</button>'; }).join('') +
      (edita ? '<button type="button" class="pl-hueco" aria-label="Planificar desde el ' + esc(fecha(x)) + '" title="' + (l.length ? 'Añadir otro juego' : '') + '">' + (l.length ? '+' : '') + '</button>' : '') +
      '<span class="pl-num">' + +x.slice(8) + (x === hoy ? ' <b>HOY</b>' : '') + '</span>' +
      (resto.length ? '<i class="pl-n" title="' + esc('También: ' + resto.map(function (p) { return B.getById(p.i).titulo; }).join(', ')) + '">+' + resto.length + '</i>' : '') +
      (pie ? '<small>' + esc(pie) + '</small>' : '') + (uno && mk.length ? '<em class="pl-mk">' + mk[0] + '</em>' : '') + '</div>';
  }
  function pinta(el, y, m, hoy) {
    if (!caja) { caja = el; engancha(); }
    mes = { y: y, m: m, hoy: hoy };
    var act = GT.getActivePlayer(); if (!quien) quien = PLAYERS.indexOf(act) >= 0 ? act : 'David';
    var pri = new Date(y, m, 1), a = iso(new Date(y, m, 1 - (pri.getDay() + 6) % 7)), ult = iso(new Date(y, m + 1, 0)), l = de(quien), edita = mio(), h = '';
    h += '<div class="pl-mes">';
    for (var s = a, fin = mas(a, Math.ceil(dias(a, ult) / 7) * 7 - 1); s <= fin; s = mas(s, 1)) { var otro = +s.slice(5, 7) !== m + 1; h += casilla(s, otro ? [] : l.filter(function (p) { return p.d <= s && p.h >= s; }), otro, hoy, edita); } // los días de otro mes, sin juegos
    h += '</div>';
    // debajo de los días, para que la cuadrícula quede donde la de lanzamientos
    h += '<div class="pl-top"><div class="pl-quien" role="group" aria-label="De quién es el calendario">' + PLAYERS.map(function (p) {
      return '<button type="button" data-q="' + p + '" aria-pressed="' + (p === quien) + '"><img src="cara_' + p.toLowerCase() + '.png" alt="">' + (p === act ? 'El mío' : p) + '</button>'; }).join('') + '</div>' +
      (edita ? '<button type="button" class="pl-mas" data-nuevo>+ Añadir juego</button>' : '<span class="pl-solo">' + (PLAYERS.indexOf(act) >= 0 ? 'Este solo lo cambia ' + quien : 'Elige jugador arriba para hacer el tuyo') + '</span>') + '</div>';
    var ini = iso(pri), este = l.filter(function (p) { return p.d <= ult && p.h >= ini; }).sort(function (p, q) { return p.d < q.d ? -1 : 1; });
    h += este.length ? '<ul class="pl-lista">' + este.map(function (p) {
      var g = B.getById(p.i), n = dias(p.d, p.h), dur = g.duracion !== 999 && parseFloat(g.duracion), r = dur ? dur / n : 0;
      return '<li><button type="button" data-k="' + esc(p.k) + '" style="--c:' + p.c + '"><span class="pl-f">' + portada(g) + '</span><b>' + esc(g.titulo) + '</b><span>' + fecha(p.d) + (n > 1 ? ' a ' + fecha(p.h) : '') + (hecho(p) ? '. ✓ Terminado' : dur ? '. Unas ' + dur + ' h: ' + (r < 1 ? Math.max(5, Math.round(r * 12) * 5) + ' min' : String(Math.round(r * 2) / 2).replace('.', ',') + ' h') + ' al día' : '') + '</span></button></li>'; }).join('') + '</ul>'
      : '<p class="pl-nada">' + (edita ? '<b>Aún no hay nada planeado este mes.</b> Arrastra por los días en los que quieras jugar, o toca uno, y elige el juego.' : esc(quien) + ' no ha planeado nada este mes.') + '</p>';
    caja.innerHTML = h;
  }
  function repinta() { if (caja && mes && !caja.hidden) pinta(caja, mes.y, mes.m, mes.hoy); }

  function engancha() {
    var ini = null, fin = null, arr = false;
    function pintaSel() { var a = ini < fin ? ini : fin, b = ini < fin ? fin : ini; caja.querySelectorAll('.pl-dia').forEach(function (x) { x.classList.toggle('is-sel', !!ini && x.dataset.d >= a && x.dataset.d <= b); }); }
    // con ratón se arrastra; en el móvil arrastrar es desplazar la página, así que se toca
    caja.addEventListener('pointerdown', function (e) { var x = e.target.closest('.pl-dia'); arr = false; if (!x || !mio() || e.pointerType !== 'mouse' || e.button) return; ini = fin = x.dataset.d; e.preventDefault(); });
    document.addEventListener('pointermove', function (e) {
      if (!ini) return;
      var x = document.elementsFromPoint(e.clientX, e.clientY).filter(function (n) { return n.classList.contains('pl-dia'); })[0];
      if (x && x.dataset.d !== fin) { fin = x.dataset.d; arr = true; pintaSel(); }
    });
    document.addEventListener('pointerup', function () {
      if (!ini) return;
      var a = ini < fin ? ini : fin, b = ini < fin ? fin : ini; ini = null;
      if (arr) { abre({ d: a, h: b }); pintaSel(); setTimeout(function () { arr = false; }); }
    });
    caja.addEventListener('click', function (e) {
      var q = e.target.closest('[data-q]'), k = e.target.closest('[data-k]'), d = e.target.closest('.pl-hueco') && e.target.closest('.pl-dia');
      if (arr) return; // venía de arrastrar
      if (q) { quien = q.dataset.q; repinta(); caja.querySelector('[data-q="' + quien + '"]').focus(); return; }
      if (e.target.closest('[data-nuevo]')) { var m0 = iso(new Date(mes.y, mes.m, 1)), h0 = mes.hoy.slice(0, 7) === m0.slice(0, 7) ? mes.hoy : m0; abre({ d: h0, h: mas(h0, 6) }); return; }
      if (k) { var p = de(quien).filter(function (x) { return x.k === k.dataset.k; })[0]; if (!p) return; if (mio()) abre(p); else GT.GameDetailModal.open(p.i); return; }
      if (d) abre({ d: d.dataset.d, h: mas(d.dataset.d, 6) });
    });
  }

  /* ── AÑADIR O CAMBIAR ────────────────────────────────────── */
  function abre(p) {
    if (!dlg) monta();
    var usados = de(quien).map(function (x) { return x.c; });
    ed = { k: p.k || null, i: p.i || null, c: p.c || COLORES.filter(function (c) { return usados.indexOf(c) < 0; })[0] || COLORES[usados.length % COLORES.length] };
    dlg.querySelector('h3').textContent = ed.k ? 'Cambiar plan' : '¿Qué vas a jugar?';
    dlg.querySelector('[name=d]').value = p.d; dlg.querySelector('[name=h]').value = p.h; dlg.querySelector('[name=q]').value = '';
    dlg.querySelector('[data-borra]').hidden = dlg.querySelector('[data-ficha]').hidden = !ed.k; dlg.querySelector('[data-otro]').hidden = !!ed.k;
    dlg.querySelector('[name=p]').checked = !!p.p;
    juegos(); colores(); aviso();
    if (!dlg.open) dlg.showModal();
    if (!ed.i && matchMedia('(pointer: fine)').matches) dlg.querySelector('[name=q]').focus();
  }
  function juegos() {
    var q = norm(dlg.querySelector('[name=q]').value.trim()), g = ed.i && B.getById(ed.i), out = dlg.querySelector('.pl-js');
    dlg.classList.toggle('is-elegido', !!g);
    dlg.querySelector('.pl-eleg').innerHTML = g ? foto(g) + '<b>' + esc(g.titulo) + '</b><button type="button" data-cambia>Cambiar</button>' : '';
    if (g) return;
    var cola = GT.Cola ? GT.Cola.get(quien) : [];
    function peso(x) { var c = cola.indexOf(x.id); return c >= 0 ? c - 100 : (x.pendientePor || []).indexOf(quien) >= 0 ? 0 : 1; }
    function ini(x) { return q && (' ' + norm(x.titulo)).indexOf(' ' + q) < 0 ? 1 : 0; } // antes las que empiezan así («Far» → Far Cry, luego Warfare)
    var l = B.getAll().filter(function (x) { return q ? norm(x.titulo).indexOf(q) >= 0 : peso(x) < 1; }).sort(function (a, b) { return ini(a) - ini(b) || peso(a) - peso(b) || a.titulo.localeCompare(b.titulo, 'es'); });
    out.innerHTML = l.length ? l.slice(0, 40).map(function (x) { var w = peso(x); return '<button type="button" data-j="' + esc(x.id) + '">' + foto(x) + '<b>' + esc(x.titulo) + '</b><small>' + (w < 0 ? 'En tu cola' : w < 1 ? 'Pendiente' : '') + '</small></button>'; }).join('')
      : '<p>' + (q ? 'No está en la Biblioteca. Añádelo allí primero.' : 'No tienes pendientes: busca cualquier juego de la Biblioteca.') + '</p>';
  }
  function foto(g) { return g.portadaUrl ? '<img src="' + esc(U.thumb(g.portadaUrl)) + '" alt="" loading="lazy" onerror="this.style.visibility=\'hidden\'">' : '<img alt="" src="data:,">'; }
  function colores() {
    dlg.querySelector('.pl-cs').innerHTML = COLORES.map(function (c) { return '<button type="button" data-c="' + c + '" style="--c:' + c + '" aria-pressed="' + (c === ed.c) + '" aria-label="Color ' + (COLORES.indexOf(c) + 1) + '"></button>'; }).join('') +
      '<label class="pl-otro' + (COLORES.indexOf(ed.c) < 0 ? ' is-on' : '') + '" style="--c:' + ed.c + '" title="Otro color"><input type="color" value="' + ed.c + '" aria-label="Otro color"></label>';
  }
  function aviso() { // cosas que conviene saber de esas fechas
    var d = dlg.querySelector('[name=d]').value, h = dlg.querySelector('[name=h]').value, g = ed.i && B.getById(ed.i), t = '', mal = !d || !h || d > h, cr = g && U.cierre(g);
    if (d && h && d > h) t = 'La fecha final es anterior a la de inicio.';
    else if (g && cr && cr.tipo === 'juego' && cr.fecha <= h) t = '📡 Este juego ' + (cr.ya ? 'cerró' : 'cierra') + (cr.fecha ? ' el ' + GT.Ficha.fecha(cr.fecha) : '') + '.';
    else if (g && /^\d{4}-\d\d-\d\d$/.test(g.fechaLanzamiento || '') && g.fechaLanzamiento > d && !U.inEarlyAccess(g, d)) t = '📅 Ojo: sale el ' + GT.Ficha.fecha(g.fechaLanzamiento) + '.';
    else if (!mal) { var n = dias(d, h); t = n === 1 ? 'Un día' : n + ' días'; }
    dlg.querySelector('.pl-av').textContent = t;
    dlg.querySelectorAll('[data-guarda]').forEach(function (b) { b.disabled = mal || !g; });
  }
  function monta() {
    dlg = document.createElement('dialog'); dlg.className = 'pl-dlg'; dlg.setAttribute('aria-labelledby', 'plDlgT'); dlg.dataset.noSwipe = '';
    dlg.innerHTML = '<form method="dialog"><header><h3 id="plDlgT"></h3><button type="button" data-x aria-label="Cerrar">✕</button></header>' +
      '<div class="pl-eleg"></div><div class="pl-busca"><input type="search" name="q" placeholder="Buscar un juego" aria-label="Buscar un juego" autocomplete="off"><div class="pl-js"></div></div>' +
      '<div class="pl-fs"><label>Desde<input type="date" name="d" required></label><label>Hasta<input type="date" name="h" required></label></div><p class="pl-av" role="status"></p>' +
      '<div class="pl-cs" role="group" aria-label="Color"></div>' +
      '<label class="pl-pri"><input type="checkbox" name="p"><span><b>Principal</b>Los días con más de dos juegos se verá este</span></label>' +
      '<footer><button type="button" data-borra class="is-borra">Quitar</button><button type="button" data-ficha>Ver ficha</button><button type="button" data-otro data-guarda>Guardar y añadir otro</button><button type="button" data-guarda class="is-ok">Guardar</button></footer></form>';
    document.body.appendChild(dlg);
    dlg.addEventListener('submit', function (e) { e.preventDefault(); });
    dlg.addEventListener('input', function (e) { if (e.target.name === 'q') juegos(); else if (e.target.type === 'color') { ed.c = e.target.value; dlg.querySelector('.pl-otro').style.setProperty('--c', ed.c); dlg.querySelector('.pl-otro').classList.add('is-on'); dlg.querySelectorAll('[data-c]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); } else aviso(); });
    dlg.addEventListener('close', function () { caja.querySelectorAll('.is-sel').forEach(function (x) { x.classList.remove('is-sel'); }); });
    dlg.addEventListener('click', function (e) {
      var t = e.target, b = t.closest('button');
      if (t === dlg || (b && 'x' in b.dataset)) { dlg.close(); return; }
      if (!b) return;
      var o = b.dataset, d = dlg.querySelector('[name=d]').value, h = dlg.querySelector('[name=h]').value;
      if (o.j) { ed.i = o.j; juegos(); aviso(); }
      else if ('cambia' in o) { ed.i = null; juegos(); aviso(); dlg.querySelector('[name=q]').focus(); }
      else if (o.c) { ed.c = o.c; colores(); }
      else if ('ficha' in o) { dlg.close(); GT.GameDetailModal.open(ed.i); }
      else if ('borra' in o) { dlg.close(); guarda(de(quien).filter(function (p) { return p.k !== ed.k; })); GT.Toast.show('Fuera de tu calendario'); }
      else if ('guarda' in o) {
        var p = { k: ed.k || U.uuid(), i: ed.i, d: d, h: h, c: ed.c };
        if (dlg.querySelector('[name=p]').checked) p.p = 1;
        guarda(de(quien).filter(function (x) { return x.k !== p.k; }).concat(p));
        GT.Toast.show('Guardado en tu calendario');
        if ('otro' in o) abre({ d: d, h: h }); else dlg.close();
      }
    });
  }

  GT.onDataReady(function () {
    ref().onSnapshot(function (s) { data = (s.exists && s.data()) || {}; repinta(); }, function (e) { console.error('planes:', e); });
  });
  GT.Plan = { pinta: pinta };
})();
