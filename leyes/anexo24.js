/* Anexo 24 RMF 2026 page: summary first, then the official text (data/anexo24.json) with anchors A–H and a searchable código agrupador. */
(function () {
  'use strict';
  var J = null;
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function fold(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  var SEC = { 'A. CATÁLOGO DE CUENTAS.': 'A', 'a) CÓDIGO AGRUPADOR DE CUENTAS DEL SAT.': 'A-a', 'B. BALANZA DE COMPROBACIÓN.': 'B', 'C. PÓLIZAS DEL PERIODO.': 'C',
    'D. AUXILIARES DE FOLIOS DE COMPROBANTES FISCALES.': 'D', 'E. AUXILIAR DE CUENTA Y SUBCUENTA.': 'E', 'F. CATÁLOGO DE MONEDAS.': 'F', 'G. CATÁLOGO DE BANCOS.': 'G', 'H. CATÁLOGO DE MÉTODOS DE PAGO.': 'H' };
  var HEAD = { codigo: ['Nivel', 'Código agrupador', 'Nombre de la cuenta y/o subcuenta'], monedas: ['Código', 'Moneda'], bancos: ['Clave', 'Nombre corto', 'Nombre o razón social'], metodos: ['Clave', 'Concepto'] };
  function renderResumen(r) {
    var box = $('resumen-box'); box.textContent = '';
    var c = el('div', 'sum'); c.appendChild(el('span', 'tag', 'Resumen')); c.appendChild(el('p', null, r.what));
    r.groups.forEach(function (g) {
      c.appendChild(el('h3', null, g.h)); var ul = el('ul');
      g.items.forEach(function (it) {
        var li = el('li'); li.appendChild(document.createTextNode(it.t + ' '));
        if (it.s) { var sp = el('span', 'arts src'), a = el('a', null, 'sección ' + it.s.replace('-a', ', inciso a)')); a.href = '#' + it.s; sp.appendChild(document.createTextNode('(')); sp.appendChild(a); sp.appendChild(document.createTextNode(')')); li.appendChild(sp); }
        ul.appendChild(li);
      });
      c.appendChild(ul);
    });
    if (r.note) c.appendChild(el('p', 'prev', r.note));
    box.appendChild(c);
  }
  function table(kind, cap) {
    var frag = document.createDocumentFragment();
    if (cap) frag.appendChild(el('p', 'cap', cap));
    var w = el('div', 'tw'), t = el('table', 'at'), th = el('thead'), tr = el('tr');
    HEAD[kind].forEach(function (h) { tr.appendChild(el('th', null, h)); }); th.appendChild(tr); t.appendChild(th);
    var tb = el('tbody'); t.setAttribute('data-kind', kind);
    J[kind].forEach(function (row) {
      var r = el('tr'); if (kind === 'codigo') { r.className = row[0] === '' ? 'r' : (row[0] === '1' ? 'l1' : ''); r.id = 'c' + row[1].replace('.', '-'); }
      row.forEach(function (v, i) { r.appendChild(el('td', (kind === 'codigo' ? i === 1 : i === 0) ? 'k' : null, v)); });
      r.setAttribute('data-f', fold(row.join(' '))); tb.appendChild(r);
    });
    t.appendChild(tb); w.appendChild(t); frag.appendChild(w); return frag;
  }
  function render() {
    var ax = $('ax'), ul = null;
    J.seq.forEach(function (b) {
      if (b[0] !== 'li') ul = null;
      if (b[0] === 'h') { var h = el('h3', 'sec-anchor' + (b[1].charAt(1) === ')' ? ' sub' : ''), b[1]); if (SEC[b[1]]) h.id = SEC[b[1]]; ax.appendChild(h); }
      else if (b[0] === 'c') ax.appendChild(el('p', 'c', b[1]));
      else if (b[0] === 'p') ax.appendChild(el('p', null, b[1]));
      else if (b[0] === 'li') { if (!ul) { ul = el('ul', 'dash'); ax.appendChild(ul); } ul.appendChild(el('li', null, b[1])); }
      else if (b[0] === 'table') ax.appendChild(table(b[1], b[2]));
    });
  }
  function search(q) {
    var f = fold(q).trim(), n = 0, rows = document.querySelectorAll('#ax tbody tr');
    for (var i = 0; i < rows.length; i++) { var ok = !f || rows[i].getAttribute('data-f').indexOf(f) >= 0; rows[i].classList.toggle('hide', !ok); if (ok && f) n++; }
    var ps = document.querySelectorAll('#ax > p, #ax li'), pn = 0;
    for (var j = 0; j < ps.length; j++) { var hit = !!f && fold(ps[j].textContent).indexOf(f) >= 0; ps[j].classList.toggle('hit', hit); if (hit) pn++; }
    $('status').textContent = f ? (n + ' renglón(es) de las tablas y ' + pn + ' párrafo(s) con «' + q.trim() + '».') : '';
    if (f) { var first = document.querySelector('#ax tbody tr:not(.hide), #ax .hit'); if (first) align(first); }
  }
  // anchors land right under the sticky bars, also on phones, and stay there while fonts load
  var alignT = null, alignUntil = 0;
  function stickyOffset() {
    var tp = document.querySelector('.top'), f = document.querySelector('.finder'), h = tp ? tp.getBoundingClientRect().height : 0;
    if (f && f.offsetParent !== null) h += f.getBoundingClientRect().height;
    return Math.round(h + 8);
  }
  function alignNow() { if (!alignT || Date.now() > alignUntil) return; var y = alignT.getBoundingClientRect().top + window.pageYOffset - stickyOffset(); window.scrollTo(0, Math.max(0, Math.round(y))); }
  function align(t) { alignT = t; alignUntil = Date.now() + 2500; [30, 250, 700, 1500, 2400].forEach(function (ms) { setTimeout(alignNow, ms); }); }
  ['touchstart', 'wheel', 'keydown'].forEach(function (ev) { window.addEventListener(ev, function () { alignUntil = 0; }, { passive: true }); });
  function go(hash) {
    var id = decodeURIComponent(String(hash || '').replace(/^#/, '')); if (!id) return;
    var m = /^(\d{3}(?:[.-]\d{2})?)$/.exec(id); var t = document.getElementById(m ? 'c' + m[1].replace('.', '-') : id); if (!t) return;
    t.classList.add('hit'); setTimeout(function () { t.classList.remove('hit'); }, 2600); align(t);
  }
  window.addEventListener('hashchange', function () { if (J) go(location.hash); });
  fetch('data/anexo24.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
    J = j; renderResumen(j.resumen); render(); $('loading').classList.add('hide'); $('tools').classList.remove('hide');
    var q = new URLSearchParams(location.search).get('q');
    if (location.hash) go(location.hash); else if (q) { $('q').value = q; search(q); }
    var inp = $('q'), tm = null;
    inp.addEventListener('input', function () { clearTimeout(tm); tm = setTimeout(function () { search(inp.value); }, 160); });
    $('qx').addEventListener('click', function () { inp.value = ''; search(''); inp.focus(); });
    inp.form.addEventListener('submit', function (e) { e.preventDefault(); search(inp.value); });
  }).catch(function () { $('loading').textContent = 'No se pudo cargar el Anexo 24. Revisa tu conexión e inténtalo otra vez.'; $('resumen-box').textContent = ''; });
})();
