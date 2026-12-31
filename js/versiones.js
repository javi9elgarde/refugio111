/* ============================================================
   REFUGIO 111 — Versiones: qué juegos de la Biblioteca son el mismo con otro nombre
   La regla de la casa:
     remaster   el mismo juego (remasters, ports, reediciones): haberlo jugado cuenta para el original y comparten nota
     coleccion  varios juegos en uno: cuenta solo para los que cada uno marque en la ficha (registro.jugados)
     remake     otro juego, con su nota; el original sale como «jugado en su remake»
     reboot     otro juego y ya está: no se enlaza (TOCAYOS)
   De dónde sale, por orden: lo que se ponga en Editar (juego.versionDe = { t: tipo o 'no', de: ['Título|año'] }), la TABLA y el propio título («… Remastered»).
   Si de una colección tenéis los juegos apuntados por separado (Mass Effect), cada entrada es solo la suya.
   Nunca cambia registros, horas ni notas. Lo usan la ficha, la Biblioteca, el Archivo, las salas y el pasaporte.
   ============================================================ */
window.GT = window.GT || {};
window.GT.Versiones = (function () {
  'use strict';
  var GT = window.GT, ROMANO = { ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10, xi: 11, xii: 12, xiii: 13, xiv: 14, xv: 15, xvi: 16 }, memo = {}, I = null;
  function norm(t) {
    t = String(t || ''); if (memo[t] !== undefined) return memo[t];
    return memo[t] = t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim()
      .split(' ').map(function (w) { return w === 'parte' ? 'part' : ROMANO[w] || w; }).join(' ');
  }
  function junto(t) { return norm(t).replace(/ /g, ''); }

  // versión: [tipo, 'original|año', …]
  var TABLA = {
    'Beyond Good and Evil 20th Edition': ['remaster', 'Beyond Good & Evil|2003'], 'Persona 5 Royal': ['remaster', 'Persona 5|2017'], 'Mario Kart 8 Deluxe': ['remaster', 'Mario Kart 8|2014'], 'The Stanley Parable Ultra Deluxe': ['remaster', 'The Stanley Parable|2013'],
    'Super Mario Bros. Deluxe': ['remaster', 'Super Mario Bros.|1985'], 'Final Fantasy I': ['remaster', 'Final Fantasy|1987'], 'Final Fantasy Pixel Remaster': ['remaster', 'Final Fantasy|1987'], 'Final Fantasy VI Pixel Remaster': ['remaster', 'Final Fantasy VI|1994'], 'Chrono Cross: The Radical Dreamers Edition': ['remaster', 'Chrono Cross|1999'],
    'The Legend of Zelda: Ocarina of Time 3D': ['remaster', 'The Legend of Zelda: Ocarina of Time|1998'], 'The Legend of Zelda: Majora’s Mask 3D': ['remaster', 'The Legend of Zelda: Majora’s Mask|2000'], 'The Legend of Zelda: A Link to the Past / Four Swords': ['remaster', 'The Legend of Zelda: A Link to the Past|1991'],
    'The Last of Us Parte I': ['remake', 'The Last of Us|2013'], 'Mafia: Definitive Edition': ['remake', 'Mafia|2002'], 'Persona 3 Reload': ['remake', 'Persona 3|2006'], 'Persona 4 Revival': ['remake', 'Persona 4 Golden|2012'], 'Rayman Legends Retold': ['remake', 'Rayman Legends|2013'], 'Tomb Raider: Legacy of Atlantis': ['remake', 'Tomb Raider|1996'], 'Tomb Raider: Anniversary': ['remake', 'Tomb Raider|1996'],
    'Final Fantasy VII Rebirth': ['remake', 'Final Fantasy VII|1997'], 'Halo: Campaign Evolved': ['remake', 'Halo: Combat Evolved|2001'], 'Metal Gear Solid: The Twin Snakes': ['remake', 'Metal Gear Solid|1998'], 'Metal Gear Solid Delta: Snake Eater': ['remake', 'Metal Gear Solid 3: Snake Eater|2004'], 'Super Mario 64 DS': ['remake', 'Super Mario 64|1996'], 'Metroid: Zero Mission': ['remake', 'Metroid|1986'],
    'Pokémon Rojo Fuego': ['remake', 'Pokémon Rojo y Azul|1996'], 'Pokémon Verde Hoja': ['remake', 'Pokémon Rojo y Azul|1996'], 'Pokémon FireRed': ['remake', 'Pokémon Rojo y Azul|1996'], 'Pokémon LeafGreen': ['remake', 'Pokémon Rojo y Azul|1996'], 'Pokémon Let’s Go, Pikachu!': ['remake', 'Pokémon Rojo y Azul|1996'], 'Pokémon Let’s Go, Eevee!': ['remake', 'Pokémon Rojo y Azul|1996'],
    'Dragon Quest I & II HD-2D Remake': ['coleccion', 'Dragon Quest|1986', 'Dragon Quest II|1987'],
    'Mass Effect Legendary Edition': ['coleccion', 'Mass Effect|2007', 'Mass Effect 2|2010', 'Mass Effect 3|2012'],
    'Uncharted: The Nathan Drake Collection': ['coleccion', 'Uncharted: El tesoro de Drake|2007', 'Uncharted 2: El reino de los ladrones|2009', 'Uncharted 3: La traición de Drake|2011'],
    'Uncharted: Legacy of Thieves Collection': ['coleccion', 'Uncharted 4: El desenlace del ladrón|2016', 'Uncharted: El legado perdido|2017'],
    'Life is Strange Remastered Collection': ['coleccion', 'Life is Strange|2015', 'Life is Strange: Before the Storm|2017'],
    'Halo: The Master Chief Collection': ['coleccion', 'Halo: Combat Evolved|2001', 'Halo 2|2004', 'Halo 3|2007', 'Halo 3: ODST|2009', 'Halo: Reach|2010', 'Halo 4|2012'],
    'Metal Gear Solid: Master Collection Vol. 1': ['coleccion', 'Metal Gear|1987', 'Metal Gear 2: Solid Snake|1990', 'Metal Gear Solid|1998', 'Metal Gear Solid 2: Sons of Liberty|2001', 'Metal Gear Solid 3: Snake Eater|2004'],
    'Metal Gear Solid: Master Collection Vol. 2': ['coleccion', 'Metal Gear Solid 4|2008', 'Metal Gear Solid: Peace Walker|2010'],
    'Metal Gear Solid HD Collection': ['coleccion', 'Metal Gear Solid 2: Sons of Liberty|2001', 'Metal Gear Solid 3: Snake Eater|2004', 'Metal Gear Solid: Peace Walker|2010'],
    'Grand Theft Auto: The Trilogy - The Definitive Edition': ['coleccion', 'Grand Theft Auto III|2001', 'Grand Theft Auto: Vice City|2002', 'Grand Theft Auto: San Andreas|2004'],
    'Crash Bandicoot N. Sane Trilogy': ['coleccion', 'Crash Bandicoot|1996', 'Crash Bandicoot 2: Cortex Strikes Back|1997', 'Crash Bandicoot 3: Warped|1998'], 'BioShock: The Collection': ['coleccion', 'BioShock|2007', 'BioShock 2|2010', 'BioShock Infinite|2013'],
    'Tomb Raider I-III Remastered': ['coleccion', 'Tomb Raider|1996', 'Tomb Raider II|1997', 'Tomb Raider III|1998'], 'Batman: Return to Arkham': ['coleccion', 'Batman: Arkham Asylum|2009', 'Batman: Arkham City|2011'],
    'Super Mario Galaxy + Super Mario Galaxy 2': ['coleccion', 'Super Mario Galaxy|2007', 'Super Mario Galaxy 2|2010'], 'Super Mario 3D All-Stars': ['coleccion', 'Super Mario 64|1996', 'Super Mario Sunshine|2002', 'Super Mario Galaxy|2007'], 'Super Mario All-Stars': ['coleccion', 'Super Mario Bros.|1985', 'Super Mario Bros. 2|1988', 'Super Mario Bros. 3|1988'],
    'Tony Hawk’s Pro Skater 1 + 2': ['coleccion', 'Tony Hawk’s Pro Skater|1999', 'Tony Hawk’s Pro Skater 2|2000'], 'Tony Hawk’s Pro Skater 3 + 4': ['coleccion', 'Tony Hawk’s Pro Skater 3|2001', 'Tony Hawk’s Pro Skater 4|2002'], 'Rare Replay': ['coleccion', 'Perfect Dark|2000', 'Banjo-Kazooie|1998', 'Banjo-Tooie|2000', 'Viva Piñata|2006'],
    'Ninja Gaiden: Master Collection': ['coleccion', 'Ninja Gaiden|2004', 'Ninja Gaiden II|2008', 'Ninja Gaiden 3|2012'], 'God of War Collection': ['coleccion', 'God of War|2005', 'God of War II|2007'], 'The Ico & Shadow of the Colossus Collection': ['coleccion', 'ICO|2001', 'Shadow of the Colossus|2005'],
    'The Orange Box': ['coleccion', 'Half-Life 2|2004', 'Portal|2007', 'Team Fortress 2|2007'], 'Portal: Companion Collection': ['coleccion', 'Portal|2007', 'Portal 2|2011'], 'Devil May Cry HD Collection': ['coleccion', 'Devil May Cry|2001', 'Devil May Cry 2|2003', 'Devil May Cry 3|2005'],
    'Sonic Origins': ['coleccion', 'Sonic the Hedgehog|1991', 'Sonic the Hedgehog 2|1992', 'Sonic CD|1993', 'Sonic the Hedgehog 3|1994'], 'Castlevania Anniversary Collection': ['coleccion', 'Castlevania|1986', 'Castlevania II: Simon’s Quest|1987', 'Castlevania III: Dracula’s Curse|1989']
  };
  // se llaman igual y son otro juego: los años de cada uno (vale el más cercano)
  var TOCAYOS = { 'god of war': [2005, 2018], doom: [1993, 2016], 'call of duty modern warfare': [2007, 2019], 'call of duty modern warfare 2': [2009, 2022], 'call of duty modern warfare 3': [2011, 2023], ssx: [2000, 2012], 'tomb raider': [1996, 2013], 'mortal kombat': [1992, 2011], simcity: [1989, 2013],
    'sonic the hedgehog': [1991, 2006], 'prince of persia': [1989, 2008], 'alone in the dark': [1992, 2008, 2024], 'ninja gaiden': [1988, 2004], prey: [2006, 2017], 'ratchet and clank': [2002, 2016], 'star wars battlefront': [2004, 2015], 'star wars battlefront 2': [2005, 2017], 'need for speed most wanted': [2005, 2012], 'thief': [1998, 2014], hitman: [2000, 2016],
    'resident evil': [1996, 2002], 'resident evil 2': [1998, 2019], 'resident evil 3': [1999, 2020], 'resident evil 4': [2005, 2023], 'silent hill 2': [2001, 2024], 'dead space': [2008, 2023], 'demons souls': [2009, 2020], 'final fantasy 7': [1997, 2020], 'shadow of the colossus': [2005, 2018], medievil: [1998, 2019] };
  // nombre español e inglés del mismo juego, para cuando no se pregunta desde el Archivo (que ya los trae)
  var ALIAS = {}; [['Uncharted: El tesoro de Drake', 'Uncharted: Drake’s Fortune'], ['Uncharted 2: El reino de los ladrones', 'Uncharted 2: Among Thieves'], ['Uncharted 3: La traición de Drake', 'Uncharted 3: Drake’s Deception'], ['Uncharted 4: El desenlace del ladrón', 'Uncharted 4: A Thief’s End'], ['Uncharted: El legado perdido', 'Uncharted: The Lost Legacy'], ['Metal Gear Solid 4', 'Metal Gear Solid 4: Guns of the Patriots']]
    .forEach(function (l) { l.forEach(function (n) { ALIAS[junto(n)] = l; }); });
  var COLA = /^(.+?) (?:(remake|retold)|(?:hd |deluxe |the )?remaster(?:ed)?|definitive edition|(?:\d+th )?anniversary(?: edition)?|\d+th edition|legendary edition|enhanced edition|special edition|complete edition|ultimate edition|deluxe edition|game of the year(?: edition)?|goty(?: edition)?|directors cut|nintendo switch 2 edition|resurrected|reforged|hd)$/;
  var T = {}; Object.keys(TABLA).forEach(function (k) { T[norm(k)] = TABLA[k]; });
  T[norm('The Last of Us Parte 1')] = TABLA['The Last of Us Parte I'];
  T[norm('Metal Gear Solid Master Collection: Vol.2')] = TABLA['Metal Gear Solid: Master Collection Vol. 2'];

  function anio(g) { return parseInt(g.fechaLanzamiento, 10) || 0; }
  function obra(s) { var p = String(s).split('|'); return { t: p[0].trim(), y: parseInt(p[1], 10) || 0 }; }
  function epoca(n, y, viejo) { // en los tocayos, cuál de ellos es
    var l = TOCAYOS[n]; if (!l) return 0;
    return !y ? viejo ? l[0] : 0 : l.reduce(function (a, b) { return Math.abs(b - y) < Math.abs(a - y) ? b : a; });
  }
  function iguales(o, w) { // o: { t, a, y } · w: { t, y }, la obra de la que viene una versión
    var n = norm(w.t), j = junto(w.t);
    if (![o.t].concat(o.a || []).some(function (x) { return norm(x) === n || junto(x) === j; })) return false;
    return !TOCAYOS[n] || epoca(n, w.y, true) === epoca(n, o.y, true);
  }

  /* ── DE QUÉ VIENE UN JUEGO ──────────────────────────────── */
  function detecta(titulo, tipo) { // sin mirar lo puesto a mano → { t, de } o null
    var n = norm(titulo), f = T[n], m = !f && COLA.exec(n), v = null;
    if (f) v = { t: f[0], de: f.slice(1).map(obra) };
    else if (m) {
      // el título tal como está escrito, sin la coletilla
      var p = String(titulo).split(/\s+/), k = p.length; while (k > 1 && norm(p.slice(0, k).join(' ')) !== m[1]) k--;
      v = { t: m[2] ? 'remake' : 'remaster', de: [{ t: k > 1 || norm(p[0]) === m[1] ? p.slice(0, k).join(' ').replace(/[\s:–—,-]+$/, '') : m[1], y: 0 }] };
    } else if (tipo === 'remaster' || tipo === 'relanzamiento') v = { t: 'remaster', de: [{ t: titulo, y: 0 }], mismo: true };
    if (v && v.t !== 'coleccion' && tipo) v.t = tipo === 'remake' ? 'remake' : 'remaster'; // manda lo que diga su ficha
    return v;
  }
  function bruto(g) {
    var m = g.versionDe;
    if (m && m.t === 'no') return null;
    if (m && m.t && (m.de || []).length) return { t: m.t === 'coleccion' && m.de.length < 2 ? 'remaster' : m.t, de: m.de.map(obra), mano: true };
    return detecta(g.titulo, g.tipoLanzamiento);
  }
  function indice() {
    if (I) return I;
    var v = {}, l = GT.Biblioteca.getAll();
    l.forEach(function (g) { v[g.id] = bruto(g); });
    var sueltos = l.filter(function (g) { return v[g.id] && v[g.id].t === 'remaster'; });
    l.forEach(function (g) { // una colección repartida en varias entradas: a esta solo le toca lo que no tenga la suya
      var c = v[g.id]; if (!c || c.t !== 'coleccion' || c.mano) return;
      var q = c.de.filter(function (w) { return !sueltos.some(function (s) { return iguales(v[s.id].de[0], w); }); });
      if (q.length && q.length < c.de.length) v[g.id] = { t: q.length > 1 ? 'coleccion' : 'remaster', de: q };
    });
    I = { v: v, l: l, por: {} };
    function pon(t, g) { var k = junto(t); (I.por[k] = I.por[k] || []).push(g); }
    l.forEach(function (g) { pon(g.titulo, g); if (v[g.id]) v[g.id].de.forEach(function (w) { pon(w.t, g); }); });
    return I;
  }
  function de(g) { return indice().v[g.id] || null; }

  /* ── LO QUE TENÉIS DE UN JUEGO ──────────────────────────── */
  var ORDEN = { original: 0, remaster: 1, coleccion: 2, remake: 3 };
  function deObra(o) { // o: { t, a, y } → [{ g, v, w }], el original primero
    var x = indice(), vistos = {}, out = [];
    o = { t: o.t, y: o.y, a: (o.a || []).concat(ALIAS[junto(o.t)] || []) };
    [o.t].concat(o.a).forEach(function (n) { (x.por[junto(n)] || []).forEach(function (g) {
      if (vistos[g.id]) return; vistos[g.id] = 1;
      var v = x.v[g.id], w = v && v.de.filter(function (w) { return iguales(o, w); })[0];
      if (iguales(o, { t: g.titulo, y: anio(g) || o.y })) out.push({ g: g, v: v && v.mismo ? v.t : 'original', w: v && v.mismo ? v.de[0] : null });
      else if (w) out.push({ g: g, v: v.t, w: w });
    }); });
    return out.sort(function (a, b) { return ORDEN[a.v] - ORDEN[b.v] || anio(a.g) - anio(b.g); });
  }
  // ¿este registro cuenta para la obra de esa versión? En las colecciones, solo si se marcó
  function cuenta(e, r) { return e.v !== 'coleccion' || (r.jugados || []).some(function (t) { return norm(t) === norm(e.w.t); }); }
  function registros(e, quien) { return GT.Registro.filter({ juegoId: e.g.id }).filter(function (r) { return (!quien || r.jugador === quien) && cuenta(e, r); }); }
  function sinMarcar(e) { return e.v === 'coleccion' ? GT.Registro.filter({ juegoId: e.g.id }).filter(function (r) { return !(r.jugados || []).length; }).map(function (r) { return r.jugador; }).filter(function (p, i, l) { return l.indexOf(p) === i; }) : []; }

  function familia(g) { // todas las versiones de un juego de la Biblioteca, él incluido: [{ g, v }] y, si falta, el original: { w }
    var v = de(g), obras = v ? v.de : [{ t: g.titulo, y: anio(g) }], out = [], ya = {};
    if (v && v.t === 'coleccion') return [];
    obras.forEach(function (w) {
      var l = deObra(w); if (!l.some(function (e) { return e.v === 'original'; }) && v) out.push({ w: w, y: w.y });
      l.forEach(function (e) { if (!ya[e.g.id]) { ya[e.g.id] = 1; out.push({ g: e.g, v: e.v, w: e.w, y: anio(e.g) }); } });
    });
    return out.length > 1 && out.some(function (e) { return e.v && e.v !== 'original'; }) ? out.sort(function (a, b) { return (a.w && !a.g ? 0 : a.y || 9999) - (b.w && !b.g ? 0 : b.y || 9999); }) : [];
  }
  function mismos(g) { // los que son exactamente el mismo juego: original y remasters
    var v = de(g); if (v && v.t !== 'remaster') return [g];
    var l = familia(g).filter(function (e) { return e.g && (e.v === 'original' || e.v === 'remaster'); }).map(function (e) { return e.g; });
    return l.length > 1 && l.indexOf(g) >= 0 ? l : [g];
  }
  /* EL ORIGINAL REÚNE A TODOS: en su ficha sale cada uno en la versión que jugó. Un remaster o un remake solo enseña lo suyo y enlaza al original. */
  function otras(g) { // desde el original, sus demás versiones: [{ g, v, w, y }], por orden de salida
    var l = familia(g).filter(function (e) { return e.g; }), yo = l.filter(function (e) { return e.g.id === g.id; })[0];
    return yo && yo.v === 'original' ? l.filter(function (e) { return e !== yo && e.v !== 'original'; }) : [];
  }
  function original(g) { // desde un remaster o un remake, el original, si está en la Biblioteca
    var v = de(g); if (!v || v.t === 'coleccion') return null;
    var o = familia(g).filter(function (e) { return e.g && e.v === 'original' && e.g.id !== g.id; })[0]; return o ? o.g : null;
  }
  function prestadas(g) { // quien no ha jugado al original pero sí a otra versión: sus partidas en la más parecida → [{ r, e }]
    var l = otras(g).sort(function (a, b) { return ORDEN[a.v] - ORDEN[b.v] || a.y - b.y; }), out = [];
    if (l.length) ['David', 'Javi', 'Mery'].forEach(function (p) {
      if (GT.Registro.filter({ juegoId: g.id, jugador: p }).length) return;
      l.some(function (e) { var rs = registros(e, p); rs.forEach(function (r) { out.push({ r: r, e: e }); }); return rs.length; });
    });
    return out;
  }
  function rotulo(e) { return (e.v === 'remake' ? 'Remake' : e.v === 'coleccion' ? 'Colección' : 'Edición') + (e.y ? ' de ' + e.y : ''); }
  if (GT.onDataChange) GT.onDataChange(function () { I = null; });

  return { NOMBRE: { original: 'Original', remaster: 'Remaster', coleccion: 'Colección', remake: 'Remake' }, detecta: detecta, de: de, deObra: deObra, registros: registros, cuenta: cuenta, sinMarcar: sinMarcar, familia: familia, mismos: mismos, otras: otras, original: original, prestadas: prestadas, rotulo: rotulo, norm: norm, cambia: function () { I = null; } };
})();
