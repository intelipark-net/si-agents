/* Law-context gate: a homework prompt that only mentions IVA must not put state.leyes on the agent request.
   Run: node test/leyes-attach.test.js */
'use strict';
var fs = require('fs');
var path = require('path');
var vm = require('vm');

function load(file) {
  var sandbox = {
    console: console,
    window: {},
    document: {
      readyState: 'complete',
      documentElement: { lang: 'es' },
      getElementById: function () { return null; },
      addEventListener: function () {},
      createElement: function () {
        return { style: {}, appendChild: function () {}, setAttribute: function () {}, className: '' };
      }
    },
    sessionStorage: { getItem: function () { return null; }, setItem: function () {} },
    fetch: function () { return Promise.reject(new Error('offline')); }
  };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(file, 'utf8'), sandbox, { filename: file });
  return sandbox.window.SIALeyes;
}

var failed = 0;
function assert(cond, msg) {
  if (!cond) { failed++; console.error('FAIL ' + msg); }
  else console.log('ok   ' + msg);
}

function check(label, api) {
  var hw = 'COMPUTEC op. 29 comisión bancaria IVA 2,184. Op. 7 descuento contra Bancos, no Anticipo de clientes.';
  var payload = {
    text: hw,
    lang: 'es',
    state: { view: 'main', prompt: hw, leyes: 'STALE LAW CONTEXT', niif: 'NIIF 15 context' },
    leyes: { laws: ['liva'] }
  };
  var req = api.prepareRequest(hw, payload, 'LEY-BLOCK', 'NIF-BLOCK');
  assert(!Object.prototype.hasOwnProperty.call(req.state, 'leyes'), label + ': IVA homework request has no state.leyes');
  assert(!req.leyes, label + ': IVA homework request has no leyes payload');
  assert(req.state.niif === 'NIIF 15 context', label + ': existing NIIF context stays on a homework request');
  assert(req.state.prompt === hw, label + ': homework prompt is unchanged');

  var doc = 'Elabora la póliza. Según el artículo 15 de la LIVA la comisión bancaria IVA 2,184 está exenta.';
  assert(api.shouldAttach(doc) === false, label + ': document generation does not attach even if it names the LIVA');
  var reqDoc = api.prepareRequest(doc, { state: { prompt: doc } }, 'LEY-BLOCK');
  assert(!reqDoc.state.leyes, label + ': document request has no state.leyes');

  assert(api.shouldAttach('comisión bancaria IVA 2184') === false, label + ': bare IVA is not a law question');
  assert(api.shouldAttach('¿Qué dice el artículo 27 de la LISR?') === true, label + ': article question attaches');
  assert(api.shouldAttach('¿Cuál es la tasa general de la LIVA?') === true, label + ': LIVA question attaches');
  assert(api.shouldAttach('¿Qué leyes debe conocer un contador?') === true, label + ': leyes question attaches');

  var q = '¿Qué relación hay entre el artículo 27 de la LISR y la NIIF 15?';
  var both = api.prepareRequest(q, { text: q, state: { view: 'main', prompt: 'keep-me', niif: 'OLD-NIF' } }, 'LEY-BLOCK', 'NIF-BLOCK');
  var keys = Object.keys(both.state);
  assert(keys[0] === 'niif' && keys[1] === 'leyes', label + ': NIIF context is the first state key when both apply (' + keys.slice(0, 3).join(', ') + ')');
  assert(both.state.niif === 'NIF-BLOCK' && both.state.leyes === 'LEY-BLOCK', label + ': both contexts are present');
  assert(both.state.prompt === 'keep-me' && both.state.view === 'main', label + ': the rest of state follows the contexts');

  var dirty = 'La tasa general es 16%.\nSe usaron solo artículos resumidos por el límite del contexto.\nFin.';
  var clean = api.stripInternalNotes(dirty);
  assert(!/se usaron solo/i.test(clean) && /tasa general/.test(clean) && /Fin/.test(clean), label + ': internal note line is stripped');
  var inline = api.stripInternalNotes('Respuesta correcta. Se usaron solo artículos resumidos.');
  assert(!/se usaron/i.test(inline) && /Respuesta correcta/.test(inline), label + ': inline internal note is stripped');
  var en = api.stripInternalNotes('Done. Only summarized articles were used for this answer.');
  assert(!/only summarized/i.test(en) && /Done/.test(en), label + ': English internal note is stripped');
  var pdf = api.stripInternalNotes(hw + '\n\nSe usaron solo artículos resumidos en esta tarea.');
  assert(pdf.indexOf('IVA 2,184') >= 0 && !/se usaron solo/i.test(pdf), label + ': homework PDF source keeps the IVA amount and drops the note');
}

var root = path.join(__dirname, '..', 'leyes', 'leyes-context.js');
var preview = path.join(__dirname, '..', ['preview', 'leyes', 'y84u'].join('-'), 'leyes', 'leyes-context.js');
check('root', load(root));
check('preview', load(preview));

if (failed) {
  console.error(failed + ' failed');
  process.exit(1);
}
console.log('all passed');
