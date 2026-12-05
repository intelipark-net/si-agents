/* Anexo 24 RMF 2026 (contabilidad electrónica) for SI Agents: items for the Panel's retrieval (panel/docs-context.js)
   and a reference block for homework that explicitly asks for the código agrupador / contabilidad electrónica / Anexo 24.
   Never for other homework: the NIF/NIIF block stays first and a plain accounting exercise is left unchanged. */
(function () {
  'use strict';
  var data = null, loading = null;
  function fold(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function load() {
    if (data) return Promise.resolve(data);
    if (!loading) loading = fetch('leyes/data/anexo24.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(function (j) { data = j; return j; }).catch(function (e) { loading = null; throw e; });
    return loading;
  }
  var PAGE = 'leyes/anexo24.html';
  var SEC_ID = { A: 'A', 'A-a': 'A-a', B: 'B', C: 'C', D: 'D', E: 'E', F: 'F', G: 'G', H: 'H' };
  var TITLES = { A: 'A. Catálogo de cuentas', 'A-a': 'a) Código agrupador de cuentas del SAT', B: 'B. Balanza de comprobación', C: 'C. Pólizas del periodo', D: 'D. Auxiliar de folios de comprobantes fiscales', E: 'E. Auxiliares de cuenta y subcuenta', F: 'F. Catálogo de monedas', G: 'G. Catálogo de bancos', H: 'H. Catálogo de métodos de pago' };
  var KW = { A: 'catalogo de cuentas contabilidad electronica xml', 'A-a': 'codigo agrupador sat asociar cuentas nivel mayor subcuenta naturaleza preponderancia', B: 'balanza de comprobacion normal complementaria saldo inicial debe haber saldo final', C: 'polizas del periodo comprobante metodo de pago fiscalizacion compulsa devolucion compensacion', D: 'auxiliar de folios fiscales uuid comprobantes vincular polizas', E: 'auxiliar de cuenta subcuenta mayor movimientos', F: 'monedas dolar euro tipo de cambio moneda extranjera', G: 'bancos clave de banco banamex bbva santander banorte', H: 'metodos de pago efectivo cheque transferencia tarjeta' };
  function sections(j) {   // official prose grouped by heading
    var out = [], cur = { id: 'intro', title: 'Anexo 24: contenido y fundamento', text: [] };
    var map = { 'A. CATÁLOGO DE CUENTAS.': 'A', 'a) CÓDIGO AGRUPADOR DE CUENTAS DEL SAT.': 'A-a', 'B. BALANZA DE COMPROBACIÓN.': 'B', 'C. PÓLIZAS DEL PERIODO.': 'C', 'D. AUXILIARES DE FOLIOS DE COMPROBANTES FISCALES.': 'D', 'E. AUXILIAR DE CUENTA Y SUBCUENTA.': 'E', 'F. CATÁLOGO DE MONEDAS.': 'F', 'G. CATÁLOGO DE BANCOS.': 'G', 'H. CATÁLOGO DE MÉTODOS DE PAGO.': 'H' };
    j.seq.forEach(function (b) {
      if (b[0] === 'h' && map[b[1]]) { out.push(cur); var id = map[b[1]]; cur = { id: id, title: TITLES[id], text: [] }; return; }
      if (b[0] === 'table') return;
      cur.text.push((b[0] === 'li' ? '- ' : '') + b[1]);
    });
    out.push(cur);
    return out;
  }
  function items() {
    return load().then(function (j) {
      var its = [{ kind: 'res', title: 'Resumen del Anexo 24', text: j.resumen.what + ' ' + j.resumen.groups.map(function (g) { return g.h + ': ' + g.items.map(function (it) { return it.t.split(':')[0]; }).join(', '); }).join('. ') + '. ' + (j.resumen.note || ''), link: PAGE + '#resumen', kw: 'anexo 24 que dice resumen contabilidad electronica archivos para que sirve explica' }];
      (j.resumen.groups || []).forEach(function (g) { g.items.forEach(function (it) { its.push({ kind: 'res', title: 'Resumen: ' + g.h, text: it.t + (it.s ? ' (sección ' + it.s + ')' : ''), link: PAGE + '#' + (it.s || 'resumen'), kw: KW[it.s] || '' }); }); });
      sections(j).forEach(function (s) {
        if (s.id === 'H') s.text.push('Catálogo: ' + j.metodos.map(function (m) { return m[0] + ' ' + m[1]; }).join('; '));
        its.push({ kind: 'sec', title: s.title, text: s.text.join('\n'), link: PAGE + '#' + (SEC_ID[s.id] || 'texto'), kw: KW[s.id] || '' }); });
      // código agrupador: one item per cuenta de nivel mayor with its subcuentas; rubros (100 Activo…) as their own items
      var cur = null, rub = null;
      j.codigo.forEach(function (c) {
        if (c[0] === '' && /^\d00$/.test(c[1])) { rub = c[1] + ' ' + c[2]; its.push({ kind: 'cod', title: 'Código agrupador, rubro ' + c[1] + ' ' + c[2], text: 'Rubro ' + c[1] + ' ' + c[2] + ' del código agrupador del SAT (Anexo 24, sección A, inciso a).', code: c[1], link: PAGE + '#A-a', kw: 'codigo agrupador rubro' }); cur = null; return; }
        if (c[0] === '1' || c[0] === '' || c[0] === 'n*') { cur = { kind: 'cod', title: 'Código agrupador ' + c[1] + ' ' + c[2], text: 'Nivel ' + (c[0] || '—') + ' · ' + c[1] + ' ' + c[2] + (rub ? ' (rubro ' + rub + ')' : ''), code: c[1], link: PAGE + '#c' + c[1].replace('.', '-'), kw: 'codigo agrupador cuenta de mayor subcuenta' }; its.push(cur); return; }
        if (cur) cur.text += '\nNivel 2 · ' + c[1] + ' ' + c[2];
      });
      var MKW = { USD: 'dolar americano estadounidense estados unidos', EUR: 'euro europa', MXN: 'peso mexicano', CAD: 'dolar canadiense canada', GBP: 'libra esterlina inglaterra', JPY: 'yen japon', CNY: 'yuan china' };
      j.bancos.forEach(function (b) { its.push({ kind: 'cat', title: 'Catálogo de bancos: clave ' + b[0] + ' ' + b[1], text: b[0] + ' ' + b[1] + (b[2] ? ' — ' + b[2] : '') + ' (Anexo 24, sección G)', code: b[0], link: PAGE + '#G', kw: 'banco clave' }); });
      j.monedas.forEach(function (m) { its.push({ kind: 'cat', title: 'Catálogo de monedas: ' + m[0] + ' ' + m[1], text: m[0] + ' ' + m[1] + ' (Anexo 24, sección F)', code: m[0].toLowerCase(), link: PAGE + '#F', kw: 'moneda codigo ' + (MKW[m[0]] || '') }); });
      its.push({ kind: 'cat', title: 'Catálogo de métodos de pago', text: j.metodos.map(function (m) { return m[0] + ' ' + m[1]; }).join('\n'), link: PAGE + '#H', kw: KW.H });
      return its;
    });
  }
  /* homework: only when the prompt itself asks for it */
  var EXPLICIT = /\b(codigos? agrupador(es)?|anexo 24|anexo veinticuatro|contabilidad electronica|contabilidad en medios electronicos|catalogo de cuentas del sat|codigo del sat)\b/;
  function wants(text) { return EXPLICIT.test(fold(text).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ')); }
  function block(j, text, lang) {
    var f = fold(text), lines = [];
    lines.push(lang === 'en'
      ? 'Reference: Annex 24 of the 2026 Miscellaneous Tax Resolution (SAT, DOF 13-01-2026), electronic accounting. Use these exact SAT grouping codes when the homework asks for them; cite "Anexo 24 de la RMF 2026" as the source. Do not mention this reference block itself.'
      : 'Referencia: Anexo 24 de la Resolución Miscelánea Fiscal para 2026 (SAT, DOF 13-01-2026), contabilidad en medios electrónicos. Usa exactamente estos códigos agrupadores del SAT cuando la tarea los pida y cita «Anexo 24 de la RMF 2026» como fuente. No menciones este bloque de referencia.');
    lines.push('Catálogo de cuentas (sección A): cada cuenta lleva número de cuenta, descripción, subcuenta de, nivel, naturaleza (deudora o acreedora) y el código agrupador del SAT de la cuenta de nivel mayor o subcuenta de primer nivel, según su naturaleza y preponderancia.');
    if (/balanza/.test(f)) lines.push('Balanza de comprobación (sección B): por cuenta o subcuenta, número de cuenta, saldo inicial, debe, haber y saldo final del mes; tipo de envío normal o complementaria.');
    if (/poliza/.test(f)) lines.push('Pólizas (sección C): número único de identificación, fecha, concepto, número y descripción de la cuenta, concepto de la transacción, debe y haber, el comprobante fiscal que ampara la transacción y el método de pago.');
    lines.push('Código agrupador del SAT, nivel 1 = cuenta de mayor (código: nombre):');
    lines.push(j.codigo.filter(function (c) { return c[0] === '1' || /^\d00$/.test(c[1]); }).map(function (c) { return c[1] + ' ' + c[2]; }).join('; '));
    // nivel 2 of the accounts the prompt names (e.g. bancos, clientes, IVA)
    var GEN = /^(catalo|cuenta|codigo|agrupa|explic|elabor|tareas?|ejerci|contab|electr|anexo|balanz|polizas?|subcue|empresa|negoci|para|sobre|cada|segun|conform)/;
    var words = f.replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(function (w) { return w.length > 4 && !GEN.test(w); });
    var base = /^(101\.01|102\.01|102\.02|105\.01|107\.0[1-5]|115\.01|118\.01|119\.01|120\.01|151\.01|152\.01|153\.01|154\.01|156\.01|201\.01|205\.0[1-6]|206\.01|208\.01|209\.01|210\.01|213\.01|216\.01|301\.01|304\.01|305\.01|401\.01|401\.04|402\.01|501\.01|601\.01|601\.8[0-4]|602\.01|701\.04|702\.04)$/;
    var sub = j.codigo.filter(function (c) { if (c[0] !== '2') return false; if (base.test(c[1])) return true; var n = fold(c[2]); return words.some(function (w) { return n.indexOf(w.slice(0, 6)) >= 0; }); }).slice(0, 90);
    lines.push('Subcuentas de primer nivel (nivel 2) útiles para esta tarea: ' + sub.map(function (c) { return c[1] + ' ' + c[2]; }).join('; '));
    return lines.join('\n');
  }
  function augment(prompt, lang) {
    var p = String(prompt || '');
    if (!wants(p)) return Promise.resolve({ prompt: p, block: '' });
    return load().then(function (j) { var b = block(j, p, lang); api.last = { at: Date.now(), kind: 'homework', chars: b.length }; return { prompt: p, block: b }; }).catch(function () { return { prompt: p, block: '' }; });
  }
  var api = { load: load, items: items, augment: augment, wants: wants, block: function (t, l) { return load().then(function (j) { return block(j, t, l); }); }, page: PAGE, last: null };
  window.SIAAnexo24 = api;
})();
