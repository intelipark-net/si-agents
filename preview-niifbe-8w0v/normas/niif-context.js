/* SI Agents: NIIF/IFRS norms context for homework generation.
 * When the prompt mentions NIIF/IFRS/NIC (or a topic specific to one standard, e.g. "derecho de uso"), the matching rows of
 * normas/normas.json (62 standards in force on 2026-11-30, with their C/E/U marks and official ifrs.org link) go to the
 * backend as payload.normsContext (model input only, never logged in the Tareas sheet), so the generated homework cites
 * the right standard and its official link. augment() still returns the combined prompt for older callers.
 * The prompt box itself is not changed; a hint under it shows which norms will be attached. No keys or personal data. */
(function () {
  'use strict';
  var SRC = 'normas/normas.json', MAX = 6;
  var DEFAULTS = ['NIIF 18', 'NIIF 16', 'NIIF 15', 'NIIF 9', 'NIIF PYMES', 'NIIF S1'];
  var data = null, loading = null, byCode = {};
  function L() { return /^en/i.test(document.documentElement.lang || '') ? 'en' : 'es'; }
  function fold(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function load() {
    if (data) return Promise.resolve(data);
    if (!loading) {
      loading = fetch(SRC, { cache: 'no-cache' }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).then(function (j) {
        data = j; byCode = {};
        j.rows.forEach(function (r) { byCode[r.c] = r; });
        return j;
      }).catch(function (e) { loading = null; throw e; });
    }
    return loading;
  }
  var GATE = /\b(niif|ifrs|nic|ias|ciniif|ifric|iasb|issb|normas? internacionales?|international (financial reporting|accounting) standards?)\b/;
  var CODE = /\b(niif|ifrs|nic|ias|ciniif|ifric|sic) ?(s ?[12]|\d{1,2})\b/g;
  var PYMES = /\b(niif|ifrs) (para (las )?pymes|for smes?)\b/;
  var PREFIX = { niif: 'NIIF', ifrs: 'NIIF', nic: 'NIC', ias: 'NIC', ciniif: 'CINIIF', ifric: 'CINIIF', sic: 'SIC' };
  // -> { rows: [...], codes: [...], gate: bool }; needs the data loaded
  function match(text) {
    var f = ' ' + fold(text) + ' ', out = [], seen = {}, m;
    if (!data) return { rows: [], codes: [], gate: false };
    function add(code) { var r = byCode[code]; if (r && !seen[code]) { seen[code] = 1; out.push(r); } }
    if (PYMES.test(f)) add('NIIF PYMES');
    CODE.lastIndex = 0;
    while ((m = CODE.exec(f))) {
      var num = m[2].replace(/\s+/g, '').toUpperCase();
      add((/^S/.test(num) ? 'NIIF' : PREFIX[m[1]]) + ' ' + num);
    }
    var gate = GATE.test(f) || out.length > 0;
    if (gate) { if (/ s ?1 /.test(f)) add('NIIF S1'); if (/ s ?2 /.test(f)) add('NIIF S2'); }   // "NIIF S1 y S2"
    data.rows.forEach(function (r) {
      (r.k || []).forEach(function (k) {
        var strong = k.charAt(0) === '!', w = strong ? k.slice(1) : k;
        if ((gate || strong) && f.indexOf(' ' + w + ' ') >= 0) add(r.c);
      });
    });
    if (out.length) gate = true;
    if (gate && !out.length) DEFAULTS.forEach(add);
    out = out.slice(0, MAX);
    return { rows: out, codes: out.map(function (r) { return r.c; }), gate: gate };
  }
  function block(rows, lang) {
    if (!rows.length) return '';
    var es = lang !== 'en';
    var head = es
      ? '[Contexto normativo NIIF adjunto por SI Agents. Normas vigentes al 30 nov 2026. Marcas: C = confirmado con fuente, E = estimado, U = sin confirmar.]\n' +
        'Usa estas normas para resolver la tarea. Cita cada norma con su código exacto (por ejemplo «NIIF 16») en el desarrollo y pon su enlace oficial de ifrs.org en fuentes. ' +
        'Resume con tus palabras; no copies texto oficial de pago. Si un dato tiene marca E o U, dilo en notas. ' +
        'En México las entidades no listadas usan las NIF del CINIF (https://www.cinif.org.mx/); menciónalo si aplica.\n'
      : '[IFRS standards context attached by SI Agents. Standards in force on 30 Nov 2026. Marks: C = confirmed with a source, E = estimated, U = unconfirmed.]\n' +
        'Use these standards to solve the homework. Cite each one by its exact code (for example "IFRS 16") in the development and put its official ifrs.org link in fuentes. ' +
        'Summarise in your own words; do not copy paid official text. If an item is marked E or U, say so in notas. ' +
        'In Mexico, unlisted entities use the CINIF NIF (https://www.cinif.org.mx/); mention it when relevant.\n';
    return head + rows.map(function (r) {
      return es
        ? '- ' + r.c + ' ' + r.es + ' (' + r.en + ') [' + r.m + ']: ' + r.r + ' Vigente desde: ' + r.v + '. Cambios 2025–2027: ' + r.x + ' Oficial: ' + r.u
        : '- ' + r.c.replace(/^NIIF/, 'IFRS').replace(/^NIC/, 'IAS').replace(/^CINIIF/, 'IFRIC') + ' ' + r.en + ' [' + r.m + ']: ' + r.r + ' Effective: ' + r.v + '. Changes 2025–2027: ' + r.x + ' Official: ' + r.u;
    }).join('\n');
  }
  // Never rejects: without the data (offline, 404) the prompt goes out unchanged.
  function augment(prompt, lang) {
    var p = String(prompt || '');
    return load().then(function () {
      var mm = match(p);
      var b = block(mm.rows, lang || L());
      var res = { prompt: b ? p + '\n\n' + b : p, codes: mm.codes, block: b };
      api.last = { at: Date.now(), codes: res.codes, block: b };
      return res;
    }).catch(function () { return { prompt: p, codes: [], block: '' }; });
  }

  /* hint under the prompt box: which norms will be attached */
  var timer = null;
  function hint() {
    var el = document.getElementById('normsHint'), ta = document.getElementById('prompt');
    if (!el || !ta) return;
    var text = ta.value;
    if (!text.trim()) { el.hidden = true; return; }
    load().then(function () {
      var mm = match(ta.value);
      if (!mm.codes.length) { el.hidden = true; el.textContent = ''; return; }
      var en = L() === 'en';
      el.innerHTML = '';
      var ic = document.createElement('span'); ic.className = 'nh-ic'; ic.setAttribute('aria-hidden', 'true'); ic.textContent = '📘';
      var tx = document.createElement('span'); tx.className = 'nh-tx';
      tx.textContent = (en ? 'IFRS norms attached to this homework: ' : 'Normas NIIF que se adjuntan a la tarea: ') + mm.codes.join(', ');
      var a = document.createElement('a'); a.href = 'normas/niif.html?q=' + encodeURIComponent(mm.codes[0]); a.target = '_blank'; a.rel = 'noopener';
      a.textContent = en ? 'See norms' : 'Ver normas';
      el.appendChild(ic); el.appendChild(tx); el.appendChild(a);
      el.hidden = false;
    }).catch(function () { el.hidden = true; });
  }
  function wire() {
    var ta = document.getElementById('prompt');
    if (!ta) return;
    ta.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(hint, 200); });
    if (ta.value) hint();
  }
  var api = { load: load, match: match, block: block, augment: augment, hint: hint, last: null };
  window.SIANorms = api;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
})();
