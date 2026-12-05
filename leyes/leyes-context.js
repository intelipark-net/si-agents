/* SI Agents: leyes del contador para el Panel y para las tareas.
 * - Resumen y texto vigente de la LISR, la LIVA y la LIEPS (leyes/data/*.json, artículo por artículo) y el documento
 *   "Leyes y normas que todo contador debe conocer en México" de Valeria Jacqueline Vázquez Pacheco (leyes/data/leyes_doc.json).
 * - Recuperación por artículo: el Panel y las tareas NO reciben las leyes completas, solo el resumen y los artículos que
 *   coinciden con la pregunta (número de artículo o palabras), con su ley y su número.
 * - Sin claves ni datos personales. Si los datos no cargan (sin conexión), todo sale sin cambios. */
(function () {
  'use strict';
  var DATA = 'leyes/data/';
  var ORDER = ['lisr', 'liva', 'lieps'];
  var NAMES = { lisr: 'LISR', liva: 'LIVA', lieps: 'LIEPS' };
  var FULL = { lisr: 'Ley del Impuesto sobre la Renta', liva: 'Ley del Impuesto al Valor Agregado', lieps: 'Ley del Impuesto Especial sobre Producción y Servicios' };
  var LAWRE = {
    lisr: /\b(lisr|isr|impuesto sobre la renta|ley del isr|ley de isr)\b/,
    liva: /\b(liva|iva|impuesto al valor agregado|ley del iva|ley de iva)\b/,
    lieps: /\b(lieps|ieps|impuesto especial|ley del ieps|ley de ieps)\b/
  };
  // rows of the overview document that have their own aliases (index = position in the flat list of rows)
  var ROWRE = [
    [/\b(codigo fiscal|cff|cfdi|contabilidad electronica)\b/, 0], [/\bley del servicio de administracion tributaria|ley del sat\b/, 6], [/\bresolucion miscelanea|\brmf\b/, 7],
    [/\bley federal de derechos\b/, 4], [/\bley de ingresos de la federacion\b/, 5],
    [/\bcodigo de comercio\b/, 8], [/\bsociedades mercantiles|\bs\.? ?a\.?\b de c|\bs de r\.?l\b/, 9], [/\btitulos y operaciones de credito|pagares?|letras? de cambio\b/, 10],
    [/\bley federal del trabajo|\blft\b|aguinaldo|\bptu\b|finiquito/, 11], [/\bley del seguro social|\bimss\b|cuotas obrero/, 12], [/\binfonavit\b/, 13],
    [/\bley reglamentaria del articulo 5|cedula profesional\b/, 14], [/\bcodigo de etica|\bimcp\b/, 15],
    [/\bnif\b|\bcinif\b/, 16], [/\bniif\b.*\bleyes?\b|\bleyes?\b.*\bniif\b/, 17], [/\bnormas internacionales de auditoria\b/, 18],
    [/\bprevencion e identificacion|antilavado|lavado de (dinero|activos)|recursos de procedencia ilicita\b/, 19], [/\bproteccion de datos|datos personales\b/, 20]
  ];
  var OVERVIEW = /\b(que leyes|cuales leyes|leyes? (del|de un|de los|para el|para un) contador|leyes? y normas|leyes? que (todo |un |el )?contador|leyes? que (debe|debo|deben|tiene|hay que|tengo)|leyes? (fiscales|mercantiles|laborales|de la profesion|importantes)|normas contables|marco legal|marco juridico|leyes del contador|leyes de contador)\b/;
  var data = { res: null, doc: null, laws: {} }, loading = {};
  function fold(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9$%.\- ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function getJSON(u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }); }
  function loadMeta() {
    if (data.res && data.doc) return Promise.resolve(data);
    if (!loading.meta) loading.meta = Promise.all([getJSON(DATA + 'resumen.json'), getJSON(DATA + 'leyes_doc.json')]).then(function (a) { data.res = a[0]; data.doc = a[1]; return data; }).catch(function (e) { loading.meta = null; throw e; });
    return loading.meta;
  }
  function loadLaw(k) {
    if (data.laws[k]) return Promise.resolve(data.laws[k]);
    if (!loading[k]) loading[k] = getJSON(DATA + k + '.json').then(function (j) {
      j.byId = {}; j.arts.forEach(function (a, i) { a.i = i; j.byId[fold(a[0])] = a; });
      data.laws[k] = j; return j;
    }).catch(function (e) { loading[k] = null; throw e; });
    return loading[k];
  }

  /* ---------------------------------------------------------------- detect */
  var ART = /\bart(?:iculos?|s?\.?)\s*(\d{1,3})\s*(?:o\.?|º|°)?\s*[-\s]?\s*(?:(bis|ter|quater|quinquies)\b|([a-z])\b(?!\s*\w{2}))?/g;
  function artIds(f) {
    var out = [], m; ART.lastIndex = 0;
    while ((m = ART.exec(f))) {
      var id = m[1]; if (m[3]) id += '-' + m[3].toUpperCase(); else if (m[2]) id += '-' + m[2].charAt(0).toUpperCase() + m[2].slice(1);
      if (out.indexOf(id) < 0) out.push(id);
      // "artículos 27 y 28" / "arts. 27, 28 y 29"
      var tail = f.slice(ART.lastIndex), mm = /^(?:\s*(?:,|y|e|o)\s*(\d{1,3})\b)+/.exec(tail);
      if (mm) { var re = /(?:,|\by\b|\be\b|\bo\b)\s*(\d{1,3})\b/g, t = mm[0], x; while ((x = re.exec(t))) if (out.indexOf(x[1]) < 0) out.push(x[1]); }
    }
    return out.slice(0, 4);
  }
  var lastLaw = null;
  try { lastLaw = sessionStorage.getItem('sia-leyes-last') || null; } catch (e) { }
  function remember(k) { lastLaw = k; try { sessionStorage.setItem('sia-leyes-last', k); } catch (e) { } }
  // -> { laws:[k], arts:[ids], overview:bool, rows:[idx], any:bool, needsLaw:bool }
  function detect(text) {
    var f = ' ' + fold(text) + ' ', laws = [], k;
    ORDER.forEach(function (x) { if (LAWRE[x].test(f)) laws.push(x); });
    var arts = artIds(f), rows = [];
    ROWRE.forEach(function (r) { if (r[0].test(f) && rows.indexOf(r[1]) < 0) rows.push(r[1]); });
    var overview = OVERVIEW.test(f);
    var needsLaw = false;
    if (arts.length && !laws.length && !rows.length) {
      if (lastLaw && /\b(ley|esta|esa|ahi|misma)\b|^ *\W*(y )?(el )?(art|que)/.test(f) || (lastLaw && !/\b(codigo|constitucion|ley federal|ley general|reglamento)\b/.test(f))) laws = [lastLaw]; else needsLaw = true;
    }
    return { laws: laws, arts: arts, overview: overview, rows: rows, needsLaw: needsLaw, any: !!(laws.length || overview || rows.length || (arts.length && !needsLaw)) };
  }

  /* Attach law context only for an explicit statute/article question.
     "IVA", "ISR" or "IEPS" inside a homework or a document is an amount, not that question.
     Homework and document-generation flows never receive it. */
  function explicitLaw(f) {
    if (/\b(lisr|liva|lieps)\b/.test(f)) return true;
    if (/\bleyes?\b/.test(f)) return true;
    if (/\b(?:articulos?|arts?|articles?)\s*\d{1,3}\b/.test(f)) return true;
    return false;
  }
  function isDocumentFlow(f) {
    if (/\b(?:homework|computec)\b/.test(f)) return true;
    if (/\b(?:asientos?|polizas?|balanza de comprobacion|libro diario|estado de resultados|estado de situacion financiera)\b/.test(f)) return true;
    if (/\b(?:elabor\w*|gener\w*|resuelv\w*|contabiliz\w*|registr\w*|haz|hacer|hazme)\b/.test(f) &&
        /\b(?:tarea|tareas|homework|asiento|asientos|poliza|polizas|balanza|documento|documentos|pdf|ejercicio|operacion|operaciones|diario)\b/.test(f)) return true;
    return false;
  }
  function shouldAttach(text) {
    var f = fold(text);
    if (!f || isDocumentFlow(f)) return false;
    return explicitLaw(f);
  }
  function mentionsNorms(text) {
    return /\b(?:niif|nif|ifrs|nic|ias|ciniif|ifric)\b/.test(fold(text));
  }
  function stripInternalNotes(s) {
    var t = String(s == null ? '' : s);
    var note = 'se usaron solo art[ií]culos resumidos|se utilizaron (?:ú|u)nicamente art[ií]culos resumidos|only summarized articles were used';
    t = t.replace(new RegExp('(\\n|\\r|^|\\s)(?:[\\[(])?(?:' + note + ')[^\\n.]*\\.?', 'gi'), function (m, lead) {
      return lead === '\n' || lead === '\r' ? lead : (lead ? ' ' : '');
    });
    return t.replace(/[ \t]{2,}/g, ' ').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').replace(/^\s+|\s+$/g, '');
  }
  // NIF/NIIF stays the first key when both apply: the backend keeps the first 7,500 characters of state.
  function mergeState(state, leyesText, niifText) {
    var src = state || {}, next = {}, nif = niifText || src.niif || src.nif || '';
    if (nif) next.niif = stripInternalNotes(nif);
    else if (src.normas) next.normas = src.normas;
    if (leyesText) next.leyes = stripInternalNotes(leyesText);
    Object.keys(src).forEach(function (k) {
      if (k === 'niif' || k === 'nif' || k === 'normas' || k === 'leyes') return;
      next[k] = src[k];
    });
    return next;
  }
  function prepareRequest(text, payload, leyesText, niifText) {
    payload = payload || {};
    if (!shouldAttach(text)) {
      if (payload.state && Object.prototype.hasOwnProperty.call(payload.state, 'leyes')) {
        var st = {};
        Object.keys(payload.state).forEach(function (k) { if (k !== 'leyes') st[k] = payload.state[k]; });
        payload.state = st;
      }
      if (payload.leyes) delete payload.leyes;
      return payload;
    }
    var nif = niifText || (payload.state && (payload.state.niif || payload.state.nif)) || '';
    payload.state = mergeState(payload.state, leyesText || '', nif);
    return payload;
  }

  /* ---------------------------------------------------------------- retrieval */
  var STOP = {}; ('de la el los las que en y a del un una por con para se al es o su sus lo como cual cuales cuanto cuanta que dice dicen segun ley articulo art arts articulos explica explicame dime dame sobre cuando quien quienes hay debe deben puede pueden tiene tienen mi me te le les este esta esto ese esa eso si no mas muy ya ser son fue ha han hace hacer hago hacemos tarea haz haga calcula elabora genera resumen resume impuesto impuestos isr iva ieps lisr liva lieps vigente texto').split(' ').forEach(function (w) { STOP[w] = 1; });
  function stem(t) { return t.length > 5 ? t.replace(/(es|s)$/, '') : (t.length > 4 ? t.replace(/s$/, '') : t); }
  function tokens(text) { var seen = {}, out = []; fold(text).split(' ').forEach(function (t) { if (t.length > 2 && !STOP[t] && !/^\d+$/.test(t)) { t = stem(t); if (!seen[t]) { seen[t] = 1; out.push(t); } } }); return out.slice(0, 10); }
  function artText(a) { return a[3].filter(function (b) { return b[0] === 'p' || b[0] === 't' || (b[0] === 'i' && b[2]); }).map(function (b) { return b[0] === 'i' ? '[Imagen del PDF oficial, p. ' + b[1] + ': ' + b[2] + ']' : b[1]; }).join('\n'); }
  function sectionPath(J, a) {
    var s = a[2], parts = []; if (s == null || s < 0) return '';
    var lvl = J.secs[s][0]; parts.unshift(J.secs[s][1] + (J.secs[s][2] ? ' ' + J.secs[s][2].charAt(0) + J.secs[s][2].slice(1).toLowerCase() : ''));
    for (var q = s - 1; q >= 0 && lvl > 1; q--) if (J.secs[q][0] < lvl) { lvl = J.secs[q][0]; parts.unshift(J.secs[q][1]); }
    return parts.join(' · ');
  }
  function rank(J, R, toks, want) {
    var N = J.arts.length, df = {}, cache = J._f || (J._f = J.arts.map(function (a) { return fold(artText(a)); }));
    toks.forEach(function (t) { var c = 0; cache.forEach(function (f) { if (f.indexOf(t) >= 0) c++; }); df[t] = c; });
    var cited = {}; R.groups.forEach(function (g) { g.items.forEach(function (it) { var f = fold(it.t), h = 0; toks.forEach(function (t) { if (f.indexOf(t) >= 0) h++; }); var bg = 0; for (var q = 0; q + 1 < toks.length; q++) if (f.indexOf(toks[q] + ' ' + toks[q + 1]) >= 0 || f.indexOf(toks[q] + 'es ' + toks[q + 1]) >= 0) bg = 6; if (h) it.a.forEach(function (a) { cited[fold(a)] = (cited[fold(a)] || 0) + h * h * 3 + bg; }); }); });
    var out = [];
    J.arts.forEach(function (a, i) {
      var f = cache[i], sc = 0, hits = 0;
      toks.forEach(function (t) { var p = f.indexOf(t); if (p >= 0) { hits++; var idf = Math.log(1 + N / (1 + df[t])); sc += idf * (1 + Math.min(3, f.split(t).length - 1) * 0.25) + (p < 160 ? idf * 0.6 : 0); } });
      sc += cited[fold(a[0])] || 0;
      if (want && want.indexOf(a[0]) >= 0) sc += 1000;
      if (sc > 0 && (hits >= Math.min(2, toks.length) || cited[fold(a[0])] || (want && want.indexOf(a[0]) >= 0))) out.push([sc, a]);
    });
    out.sort(function (x, y) { return y[0] - x[0]; });
    return out;
  }
  // a long article that does not fit: its opening, then the paragraphs that answer the question (or the fraction asked for), then an index of
  // its fractions; omitted parts are marked […]. Order = importance, so if the backend slices, the index goes first, never the answer.
  var ROM = { i: 1, v: 5, x: 10, l: 50 };
  function romanVal(r) { r = r.toLowerCase(); var s = 0; for (var i = 0; i < r.length; i++) { var v = ROM[r[i]], nx = ROM[r[i + 1]] || 0; s += v < nx ? -v : v; } return s; }
  function fitArticle(a, tk, text, cap, link) {
    var ps = a[3].filter(function (b) { return b[0] === 'p' || b[0] === 't' || (b[0] === 'i' && b[2]); }).map(function (b) { return (b[0] === 'i' ? '[Imagen del PDF, p. ' + b[1] + ': ' + b[2] + ']' : b[0] === 't' ? b[1].replace(/ {2,}/g, '  ') : b[1]).replace(/[ \t]+/g, ' ').trim(); });
    var full = ps.join('\n'); if (full.length <= cap) return full;
    var fr = [], cur = -1; ps.forEach(function (p, i) { var m = /^([IVXL]+)\.\s/.exec(p); if (m) { cur = fr.length; fr.push({ r: m[1], v: romanVal(m[1]), i: i, ps: [i] }); } else if (cur >= 0) fr[cur].ps.push(i); });
    var f = fold(text), mm = /fraccion(?:es)?\s+([ivxl]+|\d{1,2})\b/.exec(f), askF = mm ? (/^\d/.test(mm[1]) ? +mm[1] : romanVal(mm[1])) : 0;
    var note = '[Artículo largo (' + full.length + ' caracteres): van su inicio, los párrafos que responden la pregunta y el índice de fracciones; […] = texto omitido. Completo en ' + link + '.]';
    var keep = {}, left = cap - note.length - 40;
    function take(i, max) { if (keep[i] || left < 120) return; var s = ps[i].length > max ? excerpt(ps[i], max) : ps[i]; if (s.length > left) s = excerpt(s, left); keep[i] = s; left -= s.length + 6; }
    take(0, 600);
    var outline = fr.length > 2 ? 'Índice de fracciones: ' + fr.map(function (x) { return x.r + '. ' + excerpt(ps[x.i].replace(/^[IVXL]+\.\s*/, ''), 70); }).join(' | ') : '';
    if (outline.length > cap * 0.35) outline = excerpt(outline, Math.floor(cap * 0.35));
    left -= outline.length;
    var target = askF ? fr.filter(function (x) { return x.v === askF; })[0] : null;
    if (target) target.ps.forEach(function (i) { take(i, 1600); });
    var tq = tk.filter(function (t) { return !/^(fracc|artic|ley|lisr|liva|lieps|dice|dic|pide|pid|que)/.test(t); });
    var sc = ps.map(function (p, i) { var q = fold(p), h = 0; tq.forEach(function (t) { if (q.indexOf(t) >= 0) h++; }); return [h, i]; }).filter(function (x) { return x[0] > 0; });
    sc.sort(function (x, y) { return y[0] - x[0] || x[1] - y[1]; });
    sc.forEach(function (x) { take(x[1], 900); });
    if (!target && !sc.length) { var stopAt = left - 1300; for (var i = 1; i < ps.length && left > 150 && left > stopAt; i++) take(i, 500); }
    var out = [], last = -1;
    Object.keys(keep).map(Number).sort(function (x, y) { return x - y; }).forEach(function (i) { if (i > last + 1) out.push('[…]'); out.push(keep[i]); last = i; });
    if (last < ps.length - 1) out.push('[…]');
    return note + '\n' + out.join('\n') + (outline ? '\n' + outline : '');
  }
  function excerpt(t, n) { t = t.replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : t; }
  var FRONTERA = "IVA EN LA FRONTERA (no viene de la LIVA): la tasa de 8 % es un estímulo fiscal de los Decretos de estímulos fiscales región fronteriza norte (DOF 31-12-2018) y región fronteriza sur (DOF 30-12-2020), prorrogados hasta el 31 de diciembre de 2026 (DOF 31-12-2025). Es un crédito de 50 % sobre la tasa de 16 % de la LIVA (art. 1), solo para ventas, servicios y arrendamientos hechos en establecimientos dentro de la región, con entrega o servicio en ella, y con aviso al SAT. En Quintana Roo aplica en Othón P. Blanco (Chetumal); no en Cancún ni en Tulum, donde se usa 16 %.";
  var FRONT_RE = /\b(fronter\w*|8 ?%|8 por ciento|ocho por ciento|chetumal|othon p\.? blanco|tijuana|ciudad juarez|reynosa|nogales|tapachula|estimulo fiscal)/;
  function refOf(it) { return it.a && it.a.length ? '(art. ' + it.a.join(', ') + ')' : '(' + (it.src || 'fuera de la ley') + ')'; }
  function summaryLines(R, max, per) {
    var out = [];
    R.groups.forEach(function (g) { g.items.forEach(function (it) { out.push('- ' + excerpt(it.t, per) + ' ' + refOf(it)); }); });
    return out.slice(0, max);
  }
  function overviewText(doc, per) {
    return doc.groups.map(function (g) { return g.title + ': ' + g.rows.map(function (r) { return r[0] + (per ? ' (' + excerpt(r[1], per) + ')' : ''); }).join('; '); }).join('\n');
  }
  function rowByIdx(doc, i) { var n = 0; for (var g = 0; g < doc.groups.length; g++) for (var r = 0; r < doc.groups[g].rows.length; r++) { if (n === i) return { g: doc.groups[g], r: doc.groups[g].rows[r] }; n++; } return null; }

  // -> Promise<{ text, laws, arts:[{law,id}], links:[{law,id}], overview }>; budget = max characters of the returned text
  function gather(text, budget) {
    var d = detect(text);
    if (!d.any) return Promise.resolve({ d: d, text: '', laws: [], arts: [], used: [] });
    return loadMeta().then(function () {
      var laws = d.laws.slice(0, 2), parts = [], used = [], left = budget;
      var head = 'Documento “Leyes y normas que todo contador debe conocer en México”, de Valeria Jacqueline Vázquez Pacheco (estudiante de Contaduría, UT Tulum, 4 dic 2026). Textos de las leyes: Cámara de Diputados.';
      function add(s) { if (s && left > 80) { s = s.length > left ? excerpt(s, left) : s; parts.push(s); left -= s.length + 1; } }
      add(head);
      if (!laws.length || d.overview || d.rows.length) {
        if (d.rows.length && !d.overview) d.rows.slice(0, 4).forEach(function (i) { var r = rowByIdx(data.doc, i); if (r) add('«' + r.r[0] + '» (' + r.g.title + '): ' + r.r[1]); });
        else add('RESUMEN DEL DOCUMENTO (grupo: ley o norma):\n' + overviewText(data.doc, laws.length ? 0 : 70));
      }
      if (!laws.length) return { d: d, text: parts.join('\n'), laws: [], arts: [], used: used };
      return Promise.all(laws.map(loadLaw)).then(function (Js) {
        var tk = tokens(text);
        Js.forEach(function (J, n) {
          var k = laws[n], R = data.res.laws[k], share = Math.floor(left / (Js.length - n));
          var want = d.arts.filter(function (id) { return J.byId[fold(id)]; });
          var lines = [];
          lines.push(NAMES[k] + ' — ' + FULL[k] + '. Última reforma publicada DOF ' + J.reform + (J.extra ? '; ' + J.extra : '') + '. ' + J.arts.length + ' artículos (1 al ' + R.last + ').');
          lines.push('RESUMEN ' + NAMES[k] + ': ' + R.what);
          if (k === 'liva' && FRONT_RE.test(fold(text))) lines.splice(1, 0, FRONTERA);
          var ranked = rank(J, R, tk, want), picks = [];
          var head0 = lines.splice(1, 1)[0];   // the asked article goes BEFORE the summary
          if (want.length) {
            var wA = J.byId[fold(want[0])], capA = Math.floor(share * (want.length > 1 ? 0.5 : 0.7)) - 120;
            var bodyA = fitArticle(wA, tk, text, capA, 'leyes/' + k + '.html#a' + wA[0]);
            lines.push('ARTÍCULO ' + wA[0] + ' de la ' + NAMES[k] + ' (' + sectionPath(J, wA) + '): ' + bodyA);
            used.push({ law: k, id: wA[0] });
          }
          lines.push(head0);
          want.slice(1).forEach(function (id) { var a = J.byId[fold(id)]; if (a) picks.push(a); });
          ranked.forEach(function (p) { if (picks.length < 4 && picks.indexOf(p[1]) < 0 && (!want.length || p[1] !== J.byId[fold(want[0])])) picks.push(p[1]); });
          // summary lines first (compact when articles are requested)
          var sumMax = want.length ? 5 : 12, sumPer = want.length ? 170 : 230;
          var sumBudget = Math.floor(share * (want.length ? 0.28 : 0.5)), sl = summaryLines(R, sumMax, sumPer), acc = 0;
          sl = sl.filter(function (s) { if (acc + s.length > sumBudget) return false; acc += s.length + 1; return true; });
          lines.push(sl.join('\n'));
          var rest = share - lines.join('\n').length - 40;
          picks.forEach(function (a, i) {
            if (rest < 200) return;
            var cap = want.indexOf(a[0]) >= 0 ? Math.min(rest, want.length > 1 ? 1800 : 2600) : Math.min(rest, 1100);
            var body = want.indexOf(a[0]) >= 0 ? fitArticle(a, tk, text, cap, 'leyes/' + k + '.html#a' + a[0]) : excerpt(artText(a), cap);
            lines.push('ARTÍCULO ' + a[0] + ' de la ' + NAMES[k] + ' (' + sectionPath(J, a) + '): ' + body);
            rest -= body.length + 80; used.push({ law: k, id: a[0] });
          });
          add(lines.join('\n'));
        });
        return { d: d, text: parts.join('\n'), laws: laws, arts: used.slice(), used: used };
      });
    });
  }
  function instruction(lang) {
    var ban = lang === 'en'
      ? ' Do not write internal system notes in the answer or in the document.'
      : ' No escribas notas internas del sistema en la respuesta ni en el documento.';
    return (lang === 'en'
      ? 'Mexican accountant laws context from SI Agents. Answer using ONLY this context, citing the law and the article number (for example "art. 1 of the LIVA"); never invent articles, rates or figures; if it is not here, say so and offer to open the law page. If an article comes as an excerpt ("[…]"), do not say the text is cut: answer from what is there, cite the fraction or paragraph, and offer to open the full article. For this question you may use up to 4 short sentences, in the language of the question. The official text prevails.'
      : 'Contexto de leyes del contador en México de SI Agents. Responde usando SOLO este contexto y cita la ley y el número de artículo (por ejemplo «art. 1 de la LIVA»); no inventes artículos, tasas ni cifras; si no está aquí, dilo y ofrece abrir la página de la ley. Si un artículo viene como extracto («[…]»), no digas que el texto se corta: responde con lo que hay, di cuál fracción o párrafo citas y ofrece abrir el artículo completo. Para esta consulta puedes usar hasta 4 oraciones cortas. El texto oficial prevalece.') + ban;
  }
  // Panel: context for the agent call. Small enough to travel inside "state" (the backend keeps the first 7,500 characters).
  function panelContext(text, lang, budget) {
    if (!shouldAttach(text)) return Promise.resolve(null);
    return gather(text, budget || 4300).then(function (g) {
      if (!g.text) return null;
      if (g.laws[0]) remember(g.laws[0]);
      var a0 = g.used.filter(function (u) { return u.law === g.laws[0]; })[0], link = g.laws[0] ? g.laws[0] + (a0 ? '#a' + a0.id : '') : '';
      var NM = g.laws[0] ? NAMES[g.laws[0]] : '';
      var offer = g.laws[0]
        ? { value: link, es: a0 ? 'el artículo ' + a0.id + ' de la ' + NM : 'la ' + NM, en: a0 ? 'article ' + a0.id + ' of the ' + NM : 'the ' + NM }
        : { value: '', es: 'la página de Leyes del contador', en: 'the Accountant laws page' };
      var res = { instruccion: instruction(lang), contexto: g.text, open: link, offer: offer, d: g.d, laws: g.laws, arts: g.used };
      api.last = { at: Date.now(), kind: 'panel', laws: g.laws, arts: g.used.map(function (x) { return x.law + ' ' + x.id; }), chars: g.text.length };
      return res;
    });
  }

  /* ---------------------------------------------------------------- local answer (no tokens) */
  function fallbackAnswer(text, lang) {
    if (!shouldAttach(text)) return Promise.resolve(null);
    var d = detect(text), en = lang === 'en';
    return gather(text, 100000).then(function (g) {
      if (d.needsLaw) return en ? 'Which law do you mean: LISR (income tax), LIVA (VAT) or LIEPS (excise tax)?' : '¿De qué ley hablas: de la LISR (impuesto sobre la renta), de la LIVA (IVA) o de la LIEPS (IEPS)?';
      if (!d.any) return null;
      return loadMeta().then(function () {
        var out = [], k = g.laws[0];
        if (!k) {
          if (d.rows.length && !d.overview) { var r = rowByIdx(data.doc, d.rows[0]); if (r) return '«' + r.r[0] + '» (' + r.g.title + '): ' + r.r[1] + ' — Documento de Valeria Jacqueline Vázquez Pacheco.'; }
          return 'Según el documento de Valeria Jacqueline Vázquez Pacheco, el trabajo del contador se apoya en leyes de seis grupos: ' + data.doc.groups.map(function (x) { return x.title.toLowerCase() + ' (' + x.rows.length + ')'; }).join(', ') + '. Por ejemplo: ' + data.doc.groups[0].rows.slice(0, 4).map(function (r) { return r[0]; }).join(', ') + '.';
        }
        var J = data.laws[k], R = data.res.laws[k];
        remember(k);
        if (k === 'liva' && FRONT_RE.test(fold(text)) && !d.arts.length) return FRONTERA.replace(/^IVA EN LA FRONTERA \(no viene de la LIVA\): /, 'Ojo: el 8 % no viene de la LIVA. ');
        var want = d.arts.filter(function (id) { return J.byId[fold(id)]; });
        if (d.arts.length && !want.length) return 'No encuentro el artículo ' + d.arts[0] + ' en la ' + NAMES[k] + ' (va del 1 al ' + R.last + '). ¿Quieres que abra la ley?';
        if (want.length) {
          var a = J.byId[fold(want[0])];
          return 'Artículo ' + a[0] + ' de la ' + NAMES[k] + ' (' + sectionPath(J, a) + '): ' + excerpt(artText(a).replace(/^Art[ií]culo\s+\S+?[.\-]+(?:[A-ZÑ]\.?-?)?\s*/, ''), 620) + ' Texto completo en la página de la ley.';
        }
        var tk = tokens(text), best = [];
        R.groups.forEach(function (gp) { gp.items.forEach(function (it) { var f = fold(it.t), h = 0; tk.forEach(function (t) { if (f.indexOf(t) >= 0) h++; }); var bg = 0; for (var q = 0; q + 1 < tk.length; q++) if (f.indexOf(tk[q] + ' ' + tk[q + 1]) >= 0) bg = 3; if (h) best.push([h + bg, it]); }); });
        best.sort(function (x, y) { return y[0] - x[0]; });
        if (best.length) return 'Según el resumen de la ' + NAMES[k] + ': ' + best.slice(0, 2).map(function (b) { return b[1].t + ' ' + refOf(b[1]); }).join(' ');
        return R.what + ' Pregúntame por un artículo, por ejemplo «¿qué dice el artículo 1 de la ' + NAMES[k] + '?».';
      });
    }).then(function (a) { return typeof a === 'string' ? stripInternalNotes(a) : a; });
  }

  /* ---------------------------------------------------------------- homework prompt */
  function block(g, lang) {
    var head = lang === 'en'
      ? '[Mexican tax-law context attached by SI Agents: summaries and current text of the LISR (income tax), LIVA (VAT) and LIEPS (excise tax) from the Cámara de Diputados, plus the document "Laws every accountant should know in Mexico" by Valeria Jacqueline Vázquez Pacheco (UT Tulum). Use it where it applies: cite the law and article number, do not invent articles or rates, and say so in notas if the exercise differs from the law. The official text prevails. Do not write internal system notes in the answer or in the document.]\n'
      : '[Contexto legal adjunto por SI Agents: resúmenes y texto vigente de la LISR (impuesto sobre la renta), la LIVA (IVA) y la LIEPS (IEPS), de la Cámara de Diputados, y el documento “Leyes y normas que todo contador debe conocer en México” de Valeria Jacqueline Vázquez Pacheco (UT Tulum). Úsalo donde aplique: cita la ley y el número de artículo, no inventes artículos ni tasas y, si el ejercicio difiere de la ley, dilo en notas. El texto oficial prevalece. No escribas notas internas del sistema en la respuesta ni en el documento.]\n';
    return stripInternalNotes(head + g.text);
  }
  function augment(prompt, lang) {
    var p = stripInternalNotes(String(prompt || ''));
    if (!shouldAttach(p)) return Promise.resolve({ prompt: p, codes: [], block: '' });
    return gather(p, 9000).then(function (g) {
      if (!g.text) return { prompt: p, codes: [], block: '' };
      var b = stripInternalNotes(block(g, lang || 'es')), codes = g.laws.map(function (k) { return NAMES[k]; }).concat(g.used.slice(0, 5).map(function (x) { return NAMES[x.law] + ' art. ' + x.id; }));
      if (!g.laws.length) codes = ['Leyes del contador'];
      var res = { prompt: p + '\n\n' + b, codes: codes, block: b };
      api.last = { at: Date.now(), kind: 'homework', codes: codes, chars: b.length, block: b };
      return res;
    }).catch(function () { return { prompt: p, codes: [], block: '' }; });
  }

  /* ---------------------------------------------------------------- hint under the prompt box */
  var timer = null;
  function hint() {
    var el = document.getElementById('leyesHint'), ta = document.getElementById('prompt');
    if (!el || !ta) return;
    if (!ta.value.trim() || !shouldAttach(ta.value)) { el.hidden = true; return; }
    var d = detect(ta.value);
    var en = /^en/i.test(document.documentElement.lang || '');
    var names = d.laws.length ? d.laws.map(function (k) { return NAMES[k]; }).join(', ') : (en ? 'Laws every accountant should know' : 'Leyes del contador');
    el.textContent = '';
    var ic = document.createElement('span'); ic.className = 'nh-ic'; ic.setAttribute('aria-hidden', 'true'); ic.textContent = '⚖️';
    var tx = document.createElement('span'); tx.className = 'nh-tx'; tx.textContent = (en ? 'Law context attached to this homework: ' : 'Contexto legal que se adjunta a la tarea: ') + names;
    var a = document.createElement('a'); a.href = 'leyes/' + (d.laws[0] ? d.laws[0] + '.html' : ''); a.target = '_blank'; a.rel = 'noopener'; a.textContent = en ? 'See laws' : 'Ver leyes';
    el.appendChild(ic); el.appendChild(tx); el.appendChild(a); el.hidden = false;
  }
  function wire() {
    var ta = document.getElementById('prompt'); if (!ta) return;
    ta.addEventListener('input', function () { clearTimeout(timer); timer = setTimeout(hint, 220); });
    if (ta.value) hint();
  }
  function pagePath(v) { v = String(v || ''); var m = /^(lisr|liva|lieps)?(#.*)?$/.exec(v); return 'leyes/' + (m && m[1] ? m[1] + '.html' : '') + (m && m[2] ? m[2] : ''); }
  var api = { detect: detect, gather: gather, panelContext: panelContext, fallbackAnswer: fallbackAnswer, augment: augment, hint: hint, pagePath: pagePath, load: loadMeta, loadLaw: loadLaw, instruction: instruction, last: null, names: NAMES, shouldAttach: shouldAttach, mentionsNorms: mentionsNorms, stripInternalNotes: stripInternalNotes, mergeState: mergeState, prepareRequest: prepareRequest };
  window.SIALeyes = api;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();
})();
