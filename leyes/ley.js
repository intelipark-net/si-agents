/* SI Agents · página de una ley (texto oficial con artículos, resumen, índice y búsqueda). Sin claves ni datos personales. */
(function () {
  'use strict';
  var LAW = document.body.getAttribute('data-law');
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function fold(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9$%.\- ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function aid(id) { return 'a' + id; }
  var D = null, R = null, secs = [], artEls = {}, decEls = {}, idx = null;

  /* ------------------------------------------------------------ resumen */
  function renderResumen(r) {
    var box = $('resumen-box'); box.textContent = '';
    var c = el('div', 'sum');
    c.appendChild(el('span', 'tag', 'Resumen'));
    c.appendChild(el('p', null, r.what));
    r.groups.forEach(function (g) {
      c.appendChild(el('h3', null, g.h));
      var ul = el('ul');
      g.items.forEach(function (it) {
        var li = el('li'); li.appendChild(document.createTextNode(it.t + ' '));
        var sp = el('span', 'arts');
        if (!it.a.length) { sp.className = 'arts src'; sp.appendChild(document.createTextNode('(' + (it.src || '') + ')')); li.appendChild(sp); ul.appendChild(li); return; }
        sp.appendChild(document.createTextNode('('));
        it.a.forEach(function (a, i) {
          if (i) sp.appendChild(document.createTextNode(', '));
          var l = el('a', null, 'art. ' + a); l.href = '#' + aid(a); sp.appendChild(l);
        });
        sp.appendChild(document.createTextNode(')')); li.appendChild(sp); ul.appendChild(li);
      });
      c.appendChild(ul);
    });
    c.appendChild(el('h3', null, 'Artículos clave'));
    var kl = el('ul', 'keyl');
    r.key.forEach(function (k) {
      var li = el('li'), a = el('a'); a.href = '#' + aid(k[0]);
      var b = el('b', null, 'Art. ' + k[0]); a.appendChild(b); a.appendChild(document.createTextNode(k[1])); li.appendChild(a); kl.appendChild(li);
    });
    c.appendChild(kl);
    c.appendChild(el('p', 'prev', r.note + ' Más abajo está el texto completo, con la búsqueda y el índice.'));
    box.appendChild(c);
  }

  /* ------------------------------------------------------------ texto de un artículo */
  var LV = [[/^[IVXLC]+\.[-\s]/, 'fr'], [/^[a-zñ]\)/, 'inc'], [/^[A-ZÑ]\)\s/, 'fr'], [/^\d+[.)][-\s]/, 'num']];
  function fillBlocks(body, blocks) {
    blocks.forEach(function (b) {
      var k = b[0], t = b[1];
      if (k === 'n') { body.appendChild(el('p', 'ann', t)); return; }
      if (k === 't') { body.appendChild(el('pre', 'tb', t)); return; }
      if (k === 'i') {
        var p = el('p', 'gap'); p.appendChild(document.createTextNode(b[2] ? 'Imagen del PDF oficial: ' + b[2] + ' Original en la ' : 'En este punto el PDF oficial muestra una tabla o fórmula que no está en el texto. Consúltala en la '));
        var a = el('a', null, 'página ' + t + ' del PDF'); a.href = D.pdf + '#page=' + t; a.target = '_blank'; a.rel = 'noopener'; p.appendChild(a); p.appendChild(document.createTextNode('.'));
        body.appendChild(p); return;
      }
      var cls = ''; for (var i = 0; i < LV.length; i++) if (LV[i][0].test(t)) { cls = LV[i][1]; break; }
      body.appendChild(el('p', cls, t));
    });
  }
  function artText(a) { return a[3].filter(function (b) { return b[0] === 'p' || b[0] === 't' || (b[0] === 'i' && b[2]); }).map(function (b) { return b[0] === 'i' ? b[2] : b[1]; }).join('\n'); }
  function fillArticle(d) {
    if (d.getAttribute('data-f')) return; d.setAttribute('data-f', '1');
    var a = D.arts[+d.getAttribute('data-i')], body = el('div', 'abody');
    fillBlocks(body, a[3]);
    var tools = el('div', 'atools');
    var pdf = el('a', null, 'PDF oficial · p. ' + a[1]); pdf.href = D.pdf + '#page=' + a[1]; pdf.target = '_blank'; pdf.rel = 'noopener'; tools.appendChild(pdf);
    var cp = el('button', null, 'Copiar enlace'); cp.type = 'button';
    cp.addEventListener('click', function () {
      var u = location.href.split('#')[0] + '#' + aid(a[0]);
      (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { cp.textContent = 'Enlace copiado'; }, function () { cp.textContent = u; });
    });
    tools.appendChild(cp); body.appendChild(tools); d.appendChild(body);
  }
  function snippet(a) {
    var t = artText(a).replace(/^Art[ií]culo\s+\S+?[.\-]+(?:[A-ZÑ]\.?-?)?\s*/, '');
    return t.length > 150 ? t.slice(0, 147) + '…' : t;
  }
  function label(a) { return 'Artículo ' + a[0]; }

  /* ------------------------------------------------------------ lista, índice y decretos */
  function render() {
    var host = $('arts'); host.textContent = '';
    var frag = document.createDocumentFragment(), lastSec = -2;
    var toc = $('toc-list'); toc.textContent = '';
    var range = {};
    D.arts.forEach(function (a, i) { var s = a[2]; if (!range[s]) range[s] = [a[0], a[0]]; else range[s][1] = a[0]; });
    D.secs.forEach(function (s, si) {
      var li = el('li'), l = el('a', 'l' + s[0]); l.href = '#s' + si;
      l.appendChild(el('span', null, s[1] + (s[2] ? ' · ' + s[2].charAt(0) + s[2].slice(1).toLowerCase() : '')));
      var r = range[si]; if (r) l.appendChild(el('small', null, r[0] === r[1] ? 'art. ' + r[0] : 'arts. ' + r[0] + '–' + r[1]));
      li.appendChild(l); toc.appendChild(li);
    });
    // headings are placed before the first article that belongs to them (or after the last one before it)
    var order = [];   // section indices in order of appearance, attached before the article where its section starts
    var placed = {};
    D.arts.forEach(function (a, i) {
      var s = a[2];
      // every section whose index <= s and not yet placed goes before this article (keeps parents before children)
      for (var q = 0; q <= s; q++) if (!placed[q]) { placed[q] = 1; frag.appendChild(secEl(q)); }
      var d = el('details', 'art'); d.id = aid(a[0]); d.setAttribute('data-i', i);
      var sm = el('summary'); sm.appendChild(el('span', 'an', label(a))); sm.appendChild(el('span', 'as', snippet(a))); d.appendChild(sm);
      d.addEventListener('toggle', function () { if (d.open) fillArticle(d); });
      artEls[a[0]] = d; frag.appendChild(d);
    });
    D.secs.forEach(function (s, q) { if (!placed[q]) frag.appendChild(secEl(q)); });
    host.appendChild(frag);
    // decretos
    var dh = $('decs'); dh.textContent = '';
    D.app.forEach(function (c, i) {
      var d = el('details', 'art dec'); d.id = c[0]; d.setAttribute('data-i', i);
      var sm = el('summary'); sm.appendChild(el('span', 'an', i === 0 ? 'Original' : 'Decreto ' + i));
      var t = c[1] + (c[2] ? ' · Publicado en el DOF el ' + c[2] : ''); sm.appendChild(el('span', 'as', t)); d.appendChild(sm);
      d.addEventListener('toggle', function () {
        if (d.open && !d.getAttribute('data-f')) {
          d.setAttribute('data-f', '1'); var body = el('div', 'abody');
          if (c[1]) body.appendChild(el('p', 'ann', c[1] + (c[2] ? ' · Publicado en el DOF el ' + c[2] : '')));
          fillBlocks(body, c[4]);
          var tools = el('div', 'atools'), pdf = el('a', null, 'PDF oficial · p. ' + c[3]); pdf.href = D.pdf + '#page=' + c[3]; pdf.target = '_blank'; pdf.rel = 'noopener'; tools.appendChild(pdf); body.appendChild(tools);
          d.appendChild(body);
        }
      });
      decEls[c[0]] = d; dh.appendChild(d);
    });
  }
  function secEl(q) {
    var s = D.secs[q], h = el('h3', 'sec l' + s[0]); h.id = 's' + q;
    h.appendChild(document.createTextNode(s[1]));
    if (s[2]) h.appendChild(el('span', 'nm', s[2]));
    if (s[3]) h.appendChild(el('span', 'sn', s[3]));
    return h;
  }

  /* ------------------------------------------------------------ búsqueda */
  var STOP = { de: 1, la: 1, el: 1, los: 1, las: 1, que: 1, en: 1, y: 1, a: 1, del: 1, un: 1, una: 1, por: 1, con: 1, para: 1, se: 1, al: 1, es: 1, o: 1, su: 1, sus: 1, lo: 1, como: 1, cual: 1, cuales: 1, dice: 1, ley: 1, articulo: 1, art: 1 };
  function buildIdx() {
    if (idx) return idx; idx = [];
    D.arts.forEach(function (a, i) { idx.push({ k: 'a', i: i, id: a[0], f: fold(a[0] + ' ' + artText(a)) }); });
    D.app.forEach(function (c, i) { idx.push({ k: 'd', i: i, id: c[0], f: fold(c[1] + ' ' + c[4].filter(function (b) { return b[0] === 'p'; }).map(function (b) { return b[1]; }).join(' ')) }); });
    return idx;
  }
  function parseArt(q) {
    var m = /^(?:art(?:iculo|\.)?\s*)?(\d+)\s*(?:o\.?|º)?\s*[-\s]?\s*([a-zñ]{1,2}|bis|ter|quater|quinquies)?(?:[-\s]\s*(bis|ter|quater))?\.?$/i.exec(fold(q).replace(/\./g, ''));
    if (!m) return null; var id = m[1]; if (m[2]) id += '-' + (m[2].length > 2 ? m[2].charAt(0).toUpperCase() + m[2].slice(1) : m[2].toUpperCase()); if (m[3]) id += '-' + m[3].charAt(0).toUpperCase() + m[3].slice(1); return id;
  }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function search(q) {
    var res = $('results'), st = $('status'), list = $('arts-wrap');
    q = q.trim(); res.textContent = '';
    if (!q) { st.textContent = ''; list.classList.remove('hide'); res.classList.add('hide'); return; }
    list.classList.add('hide'); res.classList.remove('hide');
    var ix = buildIdx(), out = [];
    var id = parseArt(q);
    if (id) {
      ix.forEach(function (x) { if (x.k === 'a' && (x.id === id)) out.push([100, x]); else if (x.k === 'a' && x.id.indexOf(id + '-') === 0) out.push([50, x]); });
    }
    if (!out.length) {
      var toks = fold(q).split(' ').filter(function (t) { return t.length > 1 && !STOP[t]; });
      if (!toks.length) toks = fold(q).split(' ').filter(Boolean);
      ix.forEach(function (x) {
        var hits = 0, sc = 0;
        toks.forEach(function (t) { var p = x.f.indexOf(t); if (p >= 0) { hits++; sc += 1 + Math.min(4, x.f.split(t).length - 1) * 0.2 + (p < 40 ? 1 : 0); } });
        if (hits === toks.length || (toks.length > 2 && hits >= Math.ceil(toks.length * 0.7))) out.push([sc * (hits === toks.length ? 2 : 1) + (x.k === 'a' ? 0.5 : 0), x]);
      });
      out.sort(function (a, b) { return b[0] - a[0]; });
    }
    var shown = out.slice(0, 40);
    st.textContent = out.length ? out.length + (out.length === 1 ? ' resultado' : ' resultados') + (out.length > 40 ? ' (se muestran 40)' : '') : 'Sin resultados. Prueba con otra palabra o con el número del artículo.';
    var toks2 = fold(q).split(' ').filter(function (t) { return t.length > 2 && !STOP[t]; });
    var ul = el('ul', 'res');
    shown.forEach(function (p) {
      var x = p[1], a = x.k === 'a' ? D.arts[x.i] : D.app[x.i], li = el('li'), l = el('a'); l.href = '#' + (x.k === 'a' ? aid(a[0]) : a[0]);
      var tx = x.k === 'a' ? artText(a) : a[1];
      var lab = x.k === 'a' ? label(a) : (x.i === 0 ? 'Original' : 'Decreto ' + x.i);
      // context window around the first term
      var f = fold(tx), pos = -1; toks2.forEach(function (t) { var p2 = f.indexOf(t); if (p2 >= 0 && (pos < 0 || p2 < pos)) pos = p2; });
      var s0 = Math.max(0, pos - 50), sn = tx.slice(s0, s0 + 190); if (!id && pos < 0) sn = tx.slice(0, 190);
      var h = esc(sn); toks2.forEach(function (t) { if (t.length > 2) try { h = h.replace(new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); } catch (e) { } });
      l.innerHTML = '<b>' + esc(lab) + '</b><span>' + (s0 ? '…' : '') + h + '…</span>';
      li.appendChild(l); ul.appendChild(li);
    });
    res.appendChild(ul);
  }

  /* ------------------------------------------------------------ navegación por # */
  function go(hash) {
    var id = String(hash || '').replace(/^#/, ''); if (!id) return;
    var t = document.getElementById(id); if (!t) return;
    if (t.tagName === 'DETAILS') { t.open = true; fillArticle(t.classList.contains('dec') ? t : t); }
    var q = $('q'); if (q && q.value) { q.value = ''; search(''); }
    t.classList.add('hit'); setTimeout(function () { t.classList.remove('hit'); }, 2600);
    align(t);
  }
  // the anchor lands right under the sticky bar (its height changes on phones) and stays there while the summary and fonts load
  var alignT = null, alignUntil = 0;
  function stickyOffset() {
    var tp = document.querySelector('.top'), f = document.querySelector('.finder'), h = tp ? tp.getBoundingClientRect().height : 0;
    if (f && f.offsetParent !== null && getComputedStyle(f).position === 'sticky') h += f.getBoundingClientRect().height;
    return Math.round(h + 8);
  }
  function alignNow() { if (!alignT || Date.now() > alignUntil) return; var y = alignT.getBoundingClientRect().top + window.pageYOffset - stickyOffset(); window.scrollTo(0, Math.max(0, Math.round(y))); }
  function align(t) { alignT = t; alignUntil = Date.now() + 2500; [30, 250, 700, 1500, 2400].forEach(function (ms) { setTimeout(alignNow, ms); }); }
  ['touchstart', 'wheel', 'keydown'].forEach(function (ev) { window.addEventListener(ev, function () { alignUntil = 0; }, { passive: true }); });
  window.addEventListener('hashchange', function () { if (D) go(location.hash); });

  function init() {
    fetch('data/resumen.json').then(function (r) { return r.json(); }).then(function (j) {
      R = j.laws[LAW]; if (R) { renderResumen(R); alignNow(); }
    }).catch(function () { $('resumen-box').textContent = 'No se pudo cargar el resumen.'; });
    fetch('data/' + LAW + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      D = j; render(); $('loading').classList.add('hide'); $('tools').classList.remove('hide');
      var q = new URLSearchParams(location.search).get('q');
      if (location.hash) go(location.hash); else if (q) { $('q').value = q; search(q); }
    }).catch(function () { $('loading').textContent = 'No se pudo cargar el texto de la ley. Revisa tu conexión e inténtalo otra vez.'; });
    var inp = $('q'), tm = null;
    inp.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(function () { if (D) search(inp.value); }, 160); });
    $('qx').addEventListener('click', function () { inp.value = ''; if (D) search(''); inp.focus(); });
    inp.form.addEventListener('submit', function (e) { e.preventDefault(); if (D) search(inp.value); });
  }
  init();
})();
