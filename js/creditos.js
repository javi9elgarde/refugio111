/* ============================================================
   REFUGIO 111 — Quién está detrás de cada juego (dirección, diseño, guion y música)
   · Solo salen los grandes nombres: la lista y sus obras están en js/creditos-data.js. Lo escrito a mano en una ficha manda y sale siempre.
   · lookup(título, año, estudio) pregunta a Wikipedia en inglés al añadir un juego, por si es de alguno de ellos.
   ============================================================ */
(function (root) {
  'use strict';
  var ROLES = { c: 'Creador de la saga', d: 'Dirección', r: 'Dirección creativa', s: 'Diseño', w: 'Guion', m: 'Música' };
  var CAMPO = { d: 'director', s: 'designer', w: 'writer', m: 'composer' };
  function norm(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim(); }

  function cierre(s, i) { // de «{{» a su «}}»
    for (var n = 0, k = i; k < s.length - 1; k++) {
      var two = s.substr(k, 2);
      if (two === '{{') { n++; k++; } else if (two === '}}') { n--; k++; if (!n) return k + 1; }
    }
    return s.length;
  }
  function trozos(s) { // parte por «|» sin entrar en enlaces ni plantillas
    var out = [], a = 0, b = 0, last = 0;
    for (var i = 0; i < s.length; i++) {
      var two = s.substr(i, 2);
      if (two === '{{') { a++; i++; } else if (two === '}}') { a--; i++; } else if (two === '[[') { b++; i++; } else if (two === ']]') { b--; i++; }
      else if (s[i] === '|' && !a && !b) { out.push(s.slice(last, i)); last = i + 1; }
    }
    return out.concat(s.slice(last));
  }
  function limpia(s) { return s.replace(/<!--[\s\S]*?-->/g, '').replace(/<ref[^>]*\/>/gi, '').replace(/<ref[\s\S]*?<\/ref>/gi, ''); }
  function nombres(v) {
    v = v.replace(/<br\s*\/?>/gi, '\n').replace(/\{\{\s*(?:efn|refn|sfn|cite|small|citation|r\||abbr|nobold)[^{}]*\}\}/gi, '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1');
    v = v.replace(/\{\{\s*(?:nowrap|nobr|noitalic|ill|interlanguage link|proper name|lang\|\w+)\s*\|([^{}|]*)[^{}]*\}\}/gi, '$1');
    v = v.replace(/\{\{\s*(?:ubl|ublist|unbulleted list|plainlist|plain list|flatlist|collapsible list|vgrelease|hlist|ubil)\b/gi, '').replace(/[{}]/g, '').replace(/<[^>]+>/g, '').replace(/'{2,}/g, '').replace(/&nbsp;/g, ' ');
    var out = [];
    v.split(/[\n|*•]|,\s(?!Jr)|\s(?:and|&)\s/).forEach(function (n) {
      n = n.replace(/\([^)]*\)?/g, '').replace(/^[^:]*:/, '').replace(/^[#;\s]+|[\s,;.]+$/g, '').trim();
      if (/=/.test(n) || !/^[A-ZÀ-ÞĀ-Ž"“]/.test(n) || n.length < 3 || n.length > 34 || /\d|endplain|^(PS|Xbox|PC|Windows|Nintendo|Original|Remake|Various|Additional|Lead|Campaign|Multiplayer|Music|Story|TBA|Et al)\b/i.test(n)) return;
      if (n.split(' ').length > 4 || out.indexOf(n) >= 0) return;
      out.push(n);
    });
    return out;
  }
  function parse(wt) { // wikitexto → { title, dev, years, c:{d,s,w,m} } o null
    wt = limpia(wt || '');
    var i = wt.search(/\{\{\s*Infobox[ _]video[ _]game\b(?!\s*(?:series|character))/i);
    if (i < 0) return null;
    var f = {};
    trozos(wt.slice(i + 2, cierre(wt, i) - 2)).slice(1).forEach(function (p) { var e = p.indexOf('='); if (e > 0) f[p.slice(0, e).trim().toLowerCase()] = p.slice(e + 1).trim(); });
    var c = {};
    Object.keys(CAMPO).forEach(function (k) { var l = nombres(f[CAMPO[k]] || '').slice(0, 3); if (l.length) c[k] = l; });
    return { title: f.title || '', dev: norm((f.developer || '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1')), years: ((f.released || f.release || '').match(/\b(19|20)\d\d\b/g) || []).map(Number), c: c };
  }
  function encaja(r, year, dev) { // ¿es ese juego? por año o por estudio
    if (!r) return false;
    var y = parseInt(year, 10), ds = norm(dev).split(' ').filter(function (w) { return w.length > 2 && !/^(the|games?|studios?|entertainment|interactive|software|inc|team)$/.test(w); });
    var near = !!y && r.years.some(function (v) { return Math.abs(v - y) <= 1; }), same = ds.some(function (w) { return (' ' + r.dev + ' ').indexOf(' ' + w + ' ') >= 0; });
    return near || (same && (!y || !r.years.length || r.years.some(function (v) { return Math.abs(v - y) <= 12; })));
  }
  function candidatos(t, year) {
    var y = parseInt(year, 10), b = String(t).replace(/[’`´]/g, "'").replace(/[®™]/g, '').trim();
    return (y ? [b + ' (' + y + ' video game)'] : []).concat(b + ' (video game)', b);
  }
  var API = 'https://en.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*&action=query';
  function paginas(j) { return ((j.query || {}).pages || []).filter(function (p) { return p.revisions; }).map(function (p) { return { t: p.title, r: parse(p.revisions[0].slots.main.content) }; }); }
  function pide(q) { return fetch(API + '&prop=revisions&rvprop=content&rvslots=main&rvsection=0&redirects=1&' + q).then(function (r) { if (!r.ok) throw new Error('Wikipedia ' + r.status); return r.json(); }).then(paginas); }
  function parecido(a, b) { a = norm(a.replace(/\([^)]*video game\)/, '')); b = norm(b); return a === b || (a.length > 5 && b.length > 5 && (a.indexOf(b) === 0 || b.indexOf(a) === 0)); }
  function conocidos(c) {
    var o = {}; Object.keys(c).forEach(function (r) { var l = (root.GT_CREADORES || []).filter(function (n) { return c[r].some(function (x) { return norm(x) === norm(n); }); }); if (l.length) o[r] = l; });
    return Object.keys(o).length ? o : null;
  }
  function lookup(t, year, dev) {
    var ok = function (l) { var h = l.filter(function (p) { return encaja(p.r, year, dev); })[0]; return h ? conocidos(h.r.c) : null; };
    var cs = candidatos(t, year);
    return pide('titles=' + encodeURIComponent(cs.join('|'))).then(function (l) {
      return ok(cs.map(function (c) { return l.filter(function (p) { return norm(p.t) === norm(c); })[0]; }).filter(Boolean).concat(l)) ||
        pide('generator=search&gsrlimit=4&gsrsearch=' + encodeURIComponent(t + ' video game')).then(function (m) { return ok(m.filter(function (p) { return parecido(p.t, t); })); });
    });
  }

  var api = { ROLES: ROLES, norm: norm, parse: parse, encaja: encaja, candidatos: candidatos, parecido: parecido, lookup: lookup };
  // { c, d, r, s, w, m } del juego, con listas de nombres; en cada papel gana lo guardado en la ficha
  api.de = function (g) {
    var k = norm(g.titulo), y = parseInt(g.fechaLanzamiento, 10), o = {}, fijo = (root.GT_CREDITOS || {})[k] || {}, mio = g.creditos || {};
    Object.keys(ROLES).forEach(function (r) {
      var l = (mio[r] || fijo[r] || []).slice();
      if (!mio[r]) (root.GT_OBRAS || []).forEach(function (x) { if (x[1] === r && x[0].test(k) && (!x[3] || (y >= x[3] && y <= x[4])) && l.indexOf(x[2]) < 0) l.push(x[2]); });
      if (l.length) o[r] = l;
    });
    return o;
  };
  api.puesto = function (n) { var i = (root.GT_CREADORES || []).indexOf(n); return i < 0 ? 999 : i; }; // su sitio en la lista
  if (typeof module !== 'undefined') module.exports = api; else { root.GT = root.GT || {}; root.GT.Creditos = api; }
})(typeof window !== 'undefined' ? window : global);
