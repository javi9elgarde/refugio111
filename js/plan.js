/* ============================================================
   REFUGIO 111 — Mi calendario (Inicio): qué juego va en qué fechas
   settings/planes = { David: [{ k, i: juegoId, d: 'AAAA-MM-DD', h: 'AAAA-MM-DD', c: '#color', p: 1 si es principal }], Javi: […], Mery: […] }
   Lo ven los tres; cada uno cambia solo el suyo (el jugador activo). inicio.js pone el mes y llama a pinta().
   Cada juego es una banda: portada el primer y el último día que se ve en el mes y, entre medias, un degradado con los tonos de esa portada.
   Cada día lleva su trozo de banda. Los días con varios juegos se turnan (giro()); empieza el principal (p: 1).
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
  console.assert(dias('2026-03-28', '2026-03-30') === 3 && mas('2026-12-31', 1) === '2027-01-01', 'plan');

  /* ── EL MES ──────────────────────────────────────────────── */
  function hecho(p) { return GT.Registro.filter({ juegoId: p.i }).some(function (r) { return r.jugador === quien && r.estado === 'Terminado'; }); }
  function portada(g) { return g.portadaUrl ? '<img src="' + esc(U.thumb(g.portadaUrl, 640)) + '" alt="" loading="lazy" draggable="false" style="object-position:' + esc(g.portadaPos || 'center') + '" onerror="this.remove()">' : ''; }
  function orden(a, b) { return (b.p ? 1 : 0) - (a.p ? 1 : 0) || (a.d < b.d ? -1 : a.d > b.d ? 1 : a.k < b.k ? -1 : 1); }

  // tres tonos vivos de la portada; si la imagen no se deja leer, el color elegido al planificar
  var tonos = {};
  function saca(px) { // px: r, g, b, a seguidos
    var g = {}, l;
    for (var i = 0; i < px.length; i += 4) {
      var r = px[i], v = px[i + 1], b = px[i + 2], k = (r >> 5) + ',' + (v >> 5) + ',' + (b >> 5), o = g[k] || (g[k] = { n: 0, r: 0, v: 0, b: 0 });
      o.n++; o.r += r; o.v += v; o.b += b;
    }
    l = Object.keys(g).map(function (k) { var o = g[k], c = [o.r / o.n, o.v / o.n, o.b / o.n], mx = Math.max.apply(0, c), mn = Math.min.apply(0, c); return { c: c, w: Math.sqrt(o.n) * (mx - mn + 12) * (0.3 + mx / 255) }; }).sort(function (a, b) { return b.w - a.w; });
    var out = [];
    [70, 40, 0].forEach(function (lejos) { l.forEach(function (x) { if (out.length < 3 && out.indexOf(x.c) < 0 && x.w > l[0].w * 0.22 && out.every(function (c) { return Math.hypot(c[0] - x.c[0], c[1] - x.c[1], c[2] - x.c[2]) >= lejos; })) out.push(x.c); }); });
    while (out.length < 3) out.push(out[0]);
    return out.map(function (c) { return 'rgb(' + c.map(Math.round).join(',') + ')'; });
  }
  console.assert(saca([255, 0, 0, 255, 255, 0, 0, 255]).join() === 'rgb(255,0,0),rgb(255,0,0),rgb(255,0,0)', 'plan: tonos');
  function pon(t, id) { if (caja && t) caja.querySelectorAll('.pl-p').forEach(function (b) { if (b.dataset.i === id) t.forEach(function (c, i) { b.style.setProperty('--t' + i, c); }); }); }
  function tinta(g) {
    if (g.id in tonos) return pon(tonos[g.id], g.id);
    tonos[g.id] = null; if (!g.portadaUrl) return;
    var im = new Image(); im.crossOrigin = 'anonymous';
    im.onload = function () {
      try { var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 48; c.height = 27; x.drawImage(im, 0, 0, 48, 27); pon(tonos[g.id] = saca(x.getImageData(0, 0, 48, 27).data), g.id); } catch (e) { /* no se deja leer: se queda el color elegido */ }
    };
    im.src = U.thumb(g.portadaUrl);
  }
  // color de la banda en el día n de tot: recorre los tres tonos y, lejos de las portadas, se apaga para que manden ellas
  function tono(n, tot) {
    var y = tot > 1 ? Math.min(0.9999, n / tot) * 2 : 0, k = Math.floor(y), fuerza = Math.round(Math.max(52, 88 - 14 * Math.min(n, tot - n)));
    return 'color-mix(in srgb,color-mix(in srgb,var(--t' + (k + 1) + ') ' + Math.round((y - k) * 100) + '%,var(--t' + k + ')) ' + fuerza + '%,#0b101b)';
  }
  // el trozo de banda que toca en el día x; de v0 a v1 es lo que se ve de ese plan en este mes
  function trozo(p, x, v0, v1) {
    var g = B.getById(p.i), t = g.titulo, sem = (dia(x).getDay() + 6) % 7, lun = mas(x, -sem), a = lun < v0 ? v0 : lun, dom = mas(lun, 6), z = dom > v1 ? v1 : dom;
    var n = dias(a, z), i = dias(a, x) - 1, k0 = dias(v0, a) - 1, tot = dias(v0, v1), ini = a === v0, fin = z === v1, cap = n > 3 ? 1.75 : 1, st = [];
    for (var q = 0; q <= n; q++) st.push(tono(k0 + q, tot));
    return '<button type="button" class="pl-p' + (x < z ? ' is-sigue' : '') + (ini && i === 0 ? ' is-ini' : '') + (fin && i === n - 1 ? ' is-fin' : '') + '" data-k="' + esc(p.k) + '" data-i="' + esc(p.i) + '" style="--c:' + p.c + ';--n:' + n + ';--i:' + i + ';--cap:' + cap + '" title="' + esc(t) + ', día ' + dias(p.d, x) + ' de ' + dias(p.d, p.h) + '" aria-label="' + esc(t + ', ' + fecha(x)) + '">' +
      '<span class="pl-b' + (n === 1 ? ' is-uno' : '') + '" style="background-image:linear-gradient(90deg,' + st.join(',') + ')">' +
      (ini && i < cap ? '<span class="pl-c">' + portada(g) + '</span>' : '') + (fin && !(ini && n === 1) && n - 1 - i < cap ? '<span class="pl-c is-der">' + portada(g) + '</span>' : '') + '<b>' + esc(t) + '</b></span></button>';
  }
  function casilla(x, l, otro, hoy, edita, turnos, v) {
    return '<div class="pl-dia' + (l.length ? ' is-hay' : '') + (l.length > 1 ? ' is-varios' : '') + (otro ? ' is-otro' : '') + (x === hoy ? ' is-hoy' : '') + '" data-d="' + x + '"' + (l.length > 1 ? ' data-t="' + esc(turnos.join(' ')) + '"' : '') + '>' +
      l.map(function (p) { return trozo(p, x, p.d < v[0] ? v[0] : p.d, p.h > v[1] ? v[1] : p.h); }).join('') +
      (edita ? '<button type="button" class="pl-hueco" aria-label="Planificar desde el ' + esc(fecha(x)) + '" title="' + (l.length ? 'Añadir otro juego' : '') + '">' + (l.length ? '+' : '') + '</button>' : '') +
      '<span class="pl-num">' + +x.slice(8) + (x === hoy ? ' <b>HOY</b>' : '') + '</span>' +
      (l.length > 1 ? '<button type="button" class="pl-pts" data-gira aria-label="' + l.length + ' juegos este día. Ver el siguiente" title="' + esc(l.map(function (p) { return B.getById(p.i).titulo; }).join(', ')) + '">' + l.map(function (p) { return '<i style="--c:' + p.c + '"></i>'; }).join('') + '</button>' : '') + '</div>';
  }
  /* el turno es de todo el grupo de días seguidos con varios juegos, para que cada banda salga entera;
     el día que no tiene el juego del turno enseña el primero de los suyos */
  var turno = 0;
  function giro() {
    caja.querySelectorAll('.is-varios').forEach(function (c) {
      var t = c.dataset.t.split(' '), k = t[turno % t.length], bs = [].slice.call(c.querySelectorAll('.pl-p')), on = Math.max(0, bs.findIndex(function (b) { return b.dataset.k === k; }));
      bs.forEach(function (b, i) { b.classList.toggle('is-on', i === on); });
      c.querySelectorAll('.pl-pts i').forEach(function (b, i) { b.classList.toggle('is-on', i === on); });
    });
  }
  setInterval(function () {
    if (!caja || document.hidden || !caja.offsetParent || (dlg && dlg.open) || matchMedia('(prefers-reduced-motion: reduce)').matches || caja.querySelector('.is-sel, .is-varios:hover, .is-varios :focus-visible')) return;
    turno++; giro();
  }, 4000);
  function pinta(el, y, m, hoy) {
    if (!caja) { caja = el; engancha(); }
    mes = { y: y, m: m, hoy: hoy };
    var act = GT.getActivePlayer(); if (!quien) quien = PLAYERS.indexOf(act) >= 0 ? act : 'David';
    var pri = new Date(y, m, 1), a = iso(new Date(y, m, 1 - (pri.getDay() + 6) % 7)), ult = iso(new Date(y, m + 1, 0)), l = de(quien), edita = mio(), h = '';
    h += '<div class="pl-mes">';
    var cel = [], v = [iso(pri), ult], grupo = null;
    for (var s = a, fin = mas(a, Math.ceil(dias(a, ult) / 7) * 7 - 1); s <= fin; s = mas(s, 1)) {
      var otro = +s.slice(5, 7) !== m + 1, d = otro ? [] : l.filter(function (p) { return p.d <= s && p.h >= s; }).sort(orden); // los días de otro mes, sin juegos
      if (d.length < 2) grupo = null; else { grupo = grupo || []; d.forEach(function (p) { if (grupo.indexOf(p) < 0) grupo.push(p); }); }
      cel.push([s, d, otro, grupo]);
    }
    h += cel.map(function (c) { return casilla(c[0], c[1], c[2], hoy, edita, c[3] ? c[3].slice().sort(orden).map(function (p) { return p.k; }) : [], v); }).join('');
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
    caja.innerHTML = h; giro();
    este.forEach(function (p) { tinta(B.getById(p.i)); });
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
      if (e.target.closest('[data-gira]')) { turno++; giro(); return; }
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
      '<label class="pl-pri"><input type="checkbox" name="p"><span><b>Principal</b>Los días con varios juegos sale el primero</span></label>' +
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
