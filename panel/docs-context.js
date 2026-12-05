/* SI Agents: un solo enrutador para TODOS los documentos del menú ☰ (Leyes del contador, LISR, LIVA, LIEPS, Normas NIIF,
 * guía de hoja de estilo, plantilla CSS y paletas). Escrito y voz pasan por el mismo normalizador.
 * - normalize(): minúsculas, sin acentos ni puntuación, muletillas fuera, números dichos con palabras -> dígitos
 *   ("veintisiete", "ciento cincuenta y uno", "fracción tercera", "ochenta y seis guion a"), siglas deletreadas y homófonos
 *   ("ele i ese erre", "y eps", "iba" -> LISR, IEPS, IVA), y corrección de faltas de ortografía por distancia de edición.
 * - Enrutamiento: nombres explícitos primero; si no, temas y sinónimos. Si es ambiguo, una pregunta corta de aclaración con 2 o 3 documentos.
 * - Recuperación por sección (NIIF y guía) o texto completo (plantilla, paletas); las leyes usan leyes-context.js (por artículo).
 * - Sin claves ni datos personales. Todo en español; inglés solo si la interfaz está en inglés. */
(function () {
  'use strict';
  var Ley = function () { return window.SIALeyes || null; };
  function fold(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function T(es, en, lang) { return lang === 'en' ? en : es; }

  /* ===================================================================== normalizador */
  var UNITS = { cero: 0, uno: 1, un: 1, una: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6, siete: 7, ocho: 8, nueve: 9 };
  var TEENS = { diez: 10, once: 11, doce: 12, trece: 13, catorce: 14, quince: 15, dieciseis: 16, diecisiete: 17, dieciocho: 18, diecinueve: 19, veinte: 20, veintiuno: 21, veintiun: 21, veintiuna: 21, veintidos: 22, veintitres: 23, veinticuatro: 24, veinticinco: 25, veintiseis: 26, veintisiete: 27, veintiocho: 28, veintinueve: 29 };
  var TENS = { treinta: 30, cuarenta: 40, cincuenta: 50, sesenta: 60, setenta: 70, ochenta: 80, noventa: 90 };
  var HUND = { cien: 100, ciento: 100, doscientos: 200, doscientas: 200, trescientos: 300, trescientas: 300, cuatrocientos: 400, quinientos: 500, seiscientos: 600, setecientos: 700, ochocientos: 800, novecientos: 900 };
  var ORD = { primero: 1, primer: 1, primera: 1, segundo: 2, segunda: 2, tercero: 3, tercer: 3, tercera: 3, cuarto: 4, cuarta: 4, quinto: 5, quinta: 5, sexto: 6, sexta: 6, septimo: 7, septima: 7, octavo: 8, octava: 8, noveno: 9, novena: 9, decimo: 10, decima: 10, vigesimo: 20, vigesima: 20, trigesimo: 30, trigesima: 30 };
  var CTX = {}; 'articulo articulos art arts fraccion fracciones inciso numeral parrafo capitulo titulo seccion paso pasos punto apartado tarea tareas niif nic nif ifrs ias sic ifric cinif ciniif numero'.split(' ').forEach(function (w) { CTX[w] = 1; });
  var LET = { a: 'a', be: 'b', ve: 'v', uve: 'v', ce: 'c', de: 'd', e: 'e', efe: 'f', ge: 'g', hache: 'h', i: 'i', y: 'i', jota: 'j', ka: 'k', ele: 'l', eme: 'm', ene: 'n', en: 'n', o: 'o', pe: 'p', cu: 'q', erre: 'r', ese: 's', te: 't', u: 'u', equis: 'x', ye: 'y', zeta: 'z' };
  'bcdfghjklmnpqrstvwxz'.split('').forEach(function (c) { LET[c] = c; });
  var ACR = {}; 'lisr isr liva iva lieps ieps niif nif nic ifrs cff imss sat css pdf ciniif cinif issb rmf cfdi ptu uma lft lss isn'.split(' ').forEach(function (w) { ACR[w] = 1; });
  var PHRASES = [
    [/\by va\b|\bi va\b|\bhi va\b|\bivas\b|\bibas\b/g, 'iva'], [/\b(y|i|hi) ?eps\b|\by e p s\b/g, 'ieps'], [/\bniffs?\b|\bnifs\b/g, 'niif'], [/\benif\b|\benife\b|\benefe\b/g, 'nif'],
    [/\bhoja(s)? de estilos?\b/g, 'hoja de estilo'], [/\bstyle ?sheets?\b/g, 'hoja de estilo'], [/\bc s s\b|\bce ese ese\b/g, 'css'], [/\bpe de efe\b|\bp d f\b/g, 'pdf'],
    [/\bvalor agregado\b/g, 'valor agregado']
  ];
  var FILLERS = ['buenos dias', 'buenas tardes', 'buenas noches', 'tengo una duda', 'tengo una pregunta', 'una duda', 'una pregunta', 'quisiera saber', 'quiero saber', 'me podrias decir', 'me puedes decir', 'me podria decir', 'me puede decir', 'me podrias explicar', 'me puedes explicar', 'me podria explicar', 'me puede explicar', 'necesito saber', 'lo que pasa es que', 'la cosa es que', 'como te decia', 'o sea', 'osea', 'a ver', 'digamos', 'como que', 'la verdad', 'por favor', 'porfa', 'por fa', 'oye', 'mira', 'fijate', 'disculpa', 'disculpe', 'perdon', 'perdona', 'es que', 'ya sabes', 'ya sabe', 'nada mas', 'nomas', 'a lo mejor', 'tal vez', 'quizas', 'quiza', 'creo que', 'supongo que', 'bueno pues', 'bueno', 'pues', 'entonces', 'hola', 'gracias', 'okay', 'ok', 'esteee', 'eeh', 'ehh', 'eh', 'mmm', 'mm', 'hmm', 'ah', 'uh', 'em', 'emm', 'este'];
  var ESTE_KEEP = { articulo: 1, impuesto: 1, documento: 1, tema: 1, punto: 1, paso: 1, archivo: 1, estilo: 1, css: 1, pdf: 1, caso: 1, ejemplo: 1, tipo: 1, mes: 1, texto: 1, color: 1, formato: 1, apartado: 1, parrafo: 1, ano: 1, ejercicio: 1, norma: 1, regimen: 1, pago: 1, calculo: 1, resultado: 1, numero: 1, inciso: 1, capitulo: 1, titulo: 1, menu: 1 };

  function words(s) { return s ? s.split(' ') : []; }
  function numWords(tk) {
    var out = [], i = 0;
    while (i < tk.length) {
      var t = tk[i], prev = out.length ? out[out.length - 1] : '', ctx = !!CTX[prev] || /^\d+$/.test(prev) && false;
      var val = 0, j = i, got = false;
      if (HUND[t] !== undefined) { val += HUND[t]; j++; got = true; }
      var u = tk[j];
      if (u !== undefined && TEENS[u] !== undefined) {
        val += TEENS[u]; j++; got = true;
        if ((TEENS[u] === 10 || TEENS[u] === 20) && tk[j] === 'y' && UNITS[tk[j + 1]] > 0) { val += UNITS[tk[j + 1]]; j += 2; }
      } else if (u !== undefined && TENS[u] !== undefined) {
        val += TENS[u]; j++; got = true;
        if (tk[j] === 'y' && UNITS[tk[j + 1]] > 0) { val += UNITS[tk[j + 1]]; j += 2; }
      } else if (u !== undefined && UNITS[u] !== undefined && UNITS[u] > 0 && (got || ctx)) { val += UNITS[u]; j++; got = true; }
      if (got) {
        if (val < 10 && j - i === 1 && !ctx) got = false;   // “dos”, “una” sueltos no son números
      }
      if (got) { out.push(String(val)); i = j; continue; }
      // ordinales: solo detrás de “artículo”, “fracción”, “paso”...
      if (CTX[prev] && ORD[t] !== undefined) {
        var o = ORD[t];
        if ((o === 10 || o === 20 || o === 30) && ORD[tk[i + 1]] !== undefined && ORD[tk[i + 1]] < 10) { o += ORD[tk[i + 1]]; i++; }
        out.push(String(o)); i++; continue;
      }
      out.push(t); i++;
    }
    return out;
  }
  function acronyms(tk) {
    var out = [], i = 0;
    while (i < tk.length) {
      var done = false;
      for (var len = Math.min(6, tk.length - i); len >= 2 && !done; len--) {
        var sub = tk.slice(i, i + len), ok = true, join = '';
        for (var q = 0; q < sub.length; q++) {
          var x = sub[q];
          if (LET[x] !== undefined) join += LET[x]; else if (x.length <= 4 && /^[a-z]+$/.test(x)) join += x; else { ok = false; break; }
        }
        if (ok && ACR[join] && !(len === 2 && sub[0].length > 2 && sub[1].length > 2)) { out.push(join); i += len; done = true; }
      }
      if (!done) { out.push(tk[i]); i++; }
    }
    return out;
  }
  function joinLetters(tk) {   // “86 guion a”, “113 e”, “5 guion de” -> 86-a, 113-e
    var out = [];
    for (var i = 0; i < tk.length; i++) {
      var t = tk[i];
      if (/^\d{1,3}$/.test(t)) {
        var n = tk[i + 1], l = tk[i + 2], nn = tk[i + 3];
        if ((n === 'guion' || n === 'gion' || n === 'guiom' || n === 'raya' || n === 'menos' || n === '-') && l !== undefined && (LET[l] !== undefined || /^(bis|ter|quater|quinquies)$/.test(l))) { out.push(t + '-' + (/^(bis|ter|quater|quinquies)$/.test(l) ? l : LET[l])); i += 2; continue; }
        if (n !== undefined && LET[n] !== undefined && n.length <= 5 && !/^(a|o|y|u|i|en|de|te|pe|ve|ese)$/.test(n) && (nn === undefined || /^(de|del|en|y|la|el|que|para|o)$/.test(nn)) && /^(articulo|art|arts|articulos)$/.test(tk[i - 1] || '')) { out.push(t + '-' + LET[n]); i += 1; continue; }
        if (n !== undefined && /^(bis|ter|quater|quinquies)$/.test(n)) { out.push(t + '-' + n); i += 1; continue; }
      }
      out.push(t);
    }
    return out;
  }
  function removeFillers(s) {
    var t = ' ' + s + ' ';
    FILLERS.forEach(function (f) {
      if (f === 'este') { t = t.replace(/\s+/g, ' ').replace(/ este (\S+)/g, function (m, nx) { return ESTE_KEEP[nx] ? m : ' ' + nx; }); return; }
      t = t.split(' ' + f + ' ').join('  ').split(' ' + f + ' ').join('  ');
    });
    t = t.replace(/ no se (si|como|que|cual|cuales|cuanto|cuanta|donde|cuando|en que|a quien|quien) /g, ' $1 ');
    return t.replace(/\s+/g, ' ').trim();
  }

  /* ---- vocabulario de dominio (para corregir faltas de ortografía) ---- */
  var VOCAB = {}; ('anexo agrupador electronica contabilidad catalogo cuenta cuentas balanza balance poliza polizas auxiliar auxiliares folios moneda monedas banco bancos metodo metodos subcuenta comprobacion complementaria asiento asientos diario clave claves sabes sabe sabia conoces conoce explicas explica explicar menu conocer conozco saber estudiar sirven sirve ayudas ayuda mexico articulo articulos fraccion inciso ley leyes norma normas impuesto impuestos renta valor agregado especial deduccion deducciones deducir deducible deducibles retencion retenciones dividendos dividendo personas morales fisicas persona moral fisica declaracion anual provisional provisionales pago pagos pagar paga acreditable acreditamiento acreditar tasa cero exento exentos exportacion importacion gasolina diesel combustible combustibles cigarro cigarros cigarrillos tabaco tabacos alcohol cerveza bebidas bebida refresco refrescos azucar azucarada saborizada saborizadas energizante energizantes alimentos medicinas medicina salario salarios sueldo nomina trabajador trabajadores arrendamiento arrendamientos factura facturas facturar comprobante comprobantes fiscal fiscales contador contadores contabilidad codigo federacion comercio sociedades mercantiles trabajo seguro social infonavit imss etica auditoria lavado datos personales proteccion niif nif nic ifrs ciniif cinif ifric pymes sostenibilidad estados financieros resultados activos pasivos ingresos contratos clientes inventarios deterioro inversion propiedad instrumentos financieros actividades operacion medidas desempeno calendario tareas tarea practicar sat cnbv guia hoja estilo estilos plantilla paleta paletas colores color fuente fuentes tipografia pdf css formato formatos subir archivo ejemplo paso consejos selva rosa melocoton algodon lavanda azul noche acero caribe turquesa navy valeria documento documentos menu resumen explicar explica explicame decir dime cuanto cuanta cuales cual donde cuando como porque para sirve significa calcular calculo cobrar cobra devolucion saldo favor videojuegos apuestas sorteos casino plaguicidas telecomunicaciones donativos donaciones uma resico regimen simplificado confianza usar uso cambiar cambio crear').split(' ').forEach(function (w) { VOCAB[w] = 1; });
  var VLIST = Object.keys(VOCAB).filter(function (w) { return w.length >= 4; });
  var STOPW = {}; ('de la el los las que en y a del un una unos unas por con para se al es o su sus lo como cual cuales cuanto cuanta cuantos que dice dicen segun sobre cuando quien quienes hay debe deben puede pueden tiene tienen mi me te le les este esta esto ese esa eso si no mas muy ya ser son fue ha han hace hacer hago hacemos haz si pero porque tambien solo solamente algo todo todos toda todas otro otra otros donde quiero necesito podria puedo puedes pueden saber decir dime dame dar explicar explica explicame hablar cosa cosas tema forma manera mismo esos esas estos estas nos nuestro tu tus usted ustedes yo vez poco poca algun alguna alguno unos entre hasta desde cada tanto tan muy bien mal asi aqui alli ahi eso ver ir va van vas voy vamos fuera dentro durante antes despues siempre nunca nada nadie').split(' ').forEach(function (w) { STOPW[w] = 1; });
  function dl(a, b, max) {   // Damerau-Levenshtein acotada
    var la = a.length, lb = b.length; if (Math.abs(la - lb) > max) return max + 1;
    var d = [], i, j; for (i = 0; i <= la; i++) { d[i] = [i]; } for (j = 1; j <= lb; j++) d[0][j] = j;
    for (i = 1; i <= la; i++) for (j = 1; j <= lb; j++) {
      var c = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a.charAt(i - 1) === b.charAt(j - 2) && a.charAt(i - 2) === b.charAt(j - 1)) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[la][lb];
  }
  var FIXTOK = { ke: 'que', q: 'que', k: 'que', xq: 'porque', porke: 'porque', pq: 'porque', kiero: 'quiero', konoser: 'conocer', conoser: 'conocer', conozer: 'conocer', konocer: 'conocer', saver: 'saber', aser: 'hacer', acer: 'hacer', ase: 'hace', aver: 'haber', ay: 'hay', ai: 'hay', kien: 'quien', kual: 'cual', kuales: 'cuales', kuanto: 'cuanto', komo: 'como', pa: 'para', pk: 'porque', dise: 'dice', diz: 'dice', ise: 'hace', mexiko: 'mexico' };
  var fixCache = {};
  function fix(t) {
    if (t.length < 4 || /\d/.test(t) || VOCAB[t] || STOPW[t] || ACR[t]) return t;
    if (fixCache[t] !== undefined) return fixCache[t];
    var max = t.length <= 6 ? 1 : 2, best = t, bd = max + 1, bl = 0;
    for (var i = 0; i < VLIST.length; i++) {
      var w = VLIST[i]; if (w.charAt(0) !== t.charAt(0) && !(t.length >= 6)) continue;
      var d = dl(t, w, max); if (d < bd || (d === bd && d <= max && w.length > bl && false)) { bd = d; best = w; bl = w.length; if (d === 1 && false) break; }
    }
    return (fixCache[t] = bd <= max ? best : t);
  }
  function normalize(raw) {
    var s = fold(raw).replace(/ñ/g, 'n').replace(/[^a-z0-9%\- ]+/g, ' ').replace(/(^|\s)-+(\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
    s = ' ' + s + ' ';
    PHRASES.forEach(function (p) { s = s.replace(p[0], p[1]); });
    var tk = words(s.trim());
    tk = tk.map(function (t) { return FIXTOK[t] || t; });
    tk = tk.map(function (t, i) {
      if (t === 'iba') { var nx = tk[i + 1], pv = tk[i - 1]; if (nx !== 'a' && !/^(yo|tu|ella|ya|que|como|cuando|mi|nos|se|me|te|lo|la|donde|ahi|alli)$/.test(pv || '')) return 'iva'; }
      return t;
    });
    tk = acronyms(tk); tk = numWords(tk); tk = joinLetters(tk);
    s = removeFillers(tk.join(' '));
    tk = words(s).map(fix);
    return tk.join(' ').replace(/\bnif (\d{1,2})\b/g, 'niif $1');   // «en i f dieciséis» / «nif 16»: la norma internacional (las NIF mexicanas llevan letra: D-3)
  }
  function contentTokens(n) { return words(n).filter(function (t) { return t.length > 2 && !STOPW[t]; }); }

  /* ===================================================================== catálogo de documentos */
  var DOC = {
    lisr: { label: 'la LISR (impuesto sobre la renta)', short: 'LISR', page: 'leyes/lisr.html', leyes: true },
    liva: { label: 'la LIVA (impuesto al valor agregado)', short: 'LIVA', page: 'leyes/liva.html', leyes: true },
    lieps: { label: 'la LIEPS (impuesto especial, IEPS)', short: 'LIEPS', page: 'leyes/lieps.html', leyes: true },
    hub: { label: 'las leyes del contador (el documento de Valeria)', short: 'Leyes del contador', page: 'leyes/', leyes: true },
    niif: { label: 'las normas NIIF', short: 'Normas NIIF', page: 'normas/niif.html' },
    guia: { label: 'la guía para hacer una hoja de estilo', short: 'Guía de hoja de estilo', page: 'estilos/guia_hoja_de_estilo.html' },
    plantilla: { label: 'la plantilla CSS', short: 'Plantilla CSS', page: 'estilos/plantilla_hoja_de_estilo.css' },
    paletas: { label: 'las paletas de colores (de la app y del PDF)', short: 'Paletas', page: 'estilos/guia_hoja_de_estilo.html#g8' },
    anexo24: { label: 'el Anexo 24 (contabilidad electrónica y código agrupador del SAT)', short: 'Anexo 24 (contabilidad electrónica)', page: 'leyes/anexo24.html' }
  };
  var ALIAS = {   // para entender la respuesta a una aclaración
    lisr: /\b(isr|lisr|renta)\b/, liva: /\b(iva|liva|valor agregado)\b/, lieps: /\b(ieps|lieps|especial)\b/, hub: /\b(leyes|contador|valeria|documento)\b/,
    niif: /\b(niif|nif|nic|ifrs|normas?|contables?|contabilidad)\b/, guia: /\b(guia|hoja|estilo|subir|preparar)\b/, plantilla: /\b(plantilla|css|archivo|descargar)\b/, paletas: /\b(paletas?|colores|color)\b/,
    anexo24: /\b(anexo|agrupador|electronica|sat|catalogo|balanza|polizas?)\b/
  };
  var CANON = { lisr: 'lisr', liva: 'liva', lieps: 'lieps', hub: 'leyes del contador', niif: 'normas niif', guia: 'guia de hoja de estilo', plantilla: 'plantilla css', paletas: 'paletas de colores', anexo24: 'anexo 24 codigo agrupador' };

  /* nombres explícitos (peso 3) y temas (peso 1 a 3) */
  var NAMES = [
    ['lisr', /\b(lisr|isr|impuesto sobre la renta|ley del isr)\b/], ['liva', /\b(liva|iva|impuesto al valor agregado|valor agregado)\b/], ['lieps', /\b(lieps|ieps|impuesto especial|especial sobre produccion)\b/],
    ['hub', /\b(leyes del contador|leyes de contador|leyes y normas|marco legal|leyes fiscales|leyes mercantiles|leyes laborales|que leyes|cuales leyes|valeria vazquez|valeria pacheco|documento de valeria|leyes de valeria|codigo fiscal|cff|ley federal del trabajo|ley del seguro social|imss|infonavit|codigo de comercio|sociedades mercantiles|lavado de dinero|proteccion de datos)\b/],
    ['niif', /\b(niif|ifrs|nic|ias|ifric|ciniif|cinif|issb|nif|normas? internacionales?|normas? niif|normas? de informacion financiera|normas? contables?)\b/],
    ['guia', /\b(hoja de estilo|guia de (la )?(hoja de )?estilo|guia para|guia de estilo)\b/], ['plantilla', /\b(plantilla|template|ejemplo (de|para|en) (la )?(hoja de estilo|css)|css de ejemplo|ejemplo css)\b/], ['paletas', /\b(paletas?|paleta del pdf|paletas del pdf)\b/],
    ['anexo24', /\b(anexo 24|anexo veinticuatro|anexo de contabilidad|codigos? agrupador(es)?|codigos? agrupado|codigo a grupador|contabilidad electronica|contabilidad en medios electronicos|contabilidad digital|catalogo de cuentas del sat|xml (contable|de (la )?contabilidad|de (la )?balanza)|codigo del sat)\b/]
  ];
  var TOPICS = [   // [doc, regex, peso]
    ['lisr', /\b(deduc\w*|retenc\w*|dividendos?|personas? (morales?|fisicas?)|declaracion anual|pagos? provisionales?|salarios?|sueldos?|nomina|resico|donativos?|utilidad(es)?|ganancias?|sat)\b/, 3],
    ['lisr', /\b(arrendamient\w*)\b/, 2],
    ['niif', /\b(norma|normas|internacional\w*|ifrs)\b/, 2],
    ['hub', /\b(leyes)\b/, 3], ['hub', /\b(contador|contadores|contaduria|contable)\b/, 2],
    ['lisr', /\b(impuestos?|calcul\w+)\b/, 2], ['liva', /\b(impuestos?|calcul\w+)\b/, 2], ['lieps', /\b(impuestos?|calcul\w+)\b/, 2],
    ['liva', /\b(acredit\w*|trasladad\w*|tasa (cero|0)|exent\w*|traslado|fronter\w*|chetumal|8 ?%|ocho por ciento)\b/, 3], ['lisr', /\b(tarifas?|tablas? (del|de) isr|cuota fija|limite inferior)\b/, 3], ['liva', /\b(medicin\w+|medicamentos?|alimentos?|tortillas?|leche|exportacion|importacion|saldo a favor|devolucion)\b/, 2],
    ['lieps', /\b(gasolina|diesel|combustibles?|cigarr\w+|tabacos?|fumar|alcohol\w*|cerveza|vinos?|licor\w*|bebidas?|refrescos?|sodas?|azucar\w*|saborizad\w+|energizantes?|botanas?|chatarra|apuestas?|sorteos?|casino|videojuegos?|plaguicidas?|telecomunicacion\w*)\b/, 3],
    ['liva', /\b(cuanto (se )?(paga|cobra|es|cobran)|porcentaje|tasa|facturas?|facturar|comprobantes?|cfdi)\b/, 2], ['lisr', /\b(cuanto (se )?(paga|cobra|es|cobran)|porcentaje|tasa|facturas?|facturar|comprobantes?|cfdi)\b/, 2], ['lieps', /\b(cuanto (se )?(paga|cobra|es|cobran)|porcentaje|tasa)\b/, 2],
    ['niif', /\b(arrendamient\w*|estados? financieros?|estado de resultados|instrumentos? financieros?|inventarios?|deterioro|propiedad de inversion|ingresos de contratos|contratos con clientes|pymes|sostenibilidad|medidas de desempeno|mpm|calendario normativo|cnbv|circular unica|criterios contables|tareas para practicar|practicar)\b/, 2],
    ['guia', /\b(estilo|estilos|subir|formatos?|tipografia|fuentes?|css|pdf|consejos|paso a paso|preparar|hacer|crear)\b/, 1], ['guia', /\b(mi propio estilo|mi propia hoja|hoja propia)\b/, 3],
    ['plantilla', /\b(css|archivo|descargar|bajar|ejemplo)\b/, 1], ['paletas', /\b(colores?|color|tema|rosa|melocoton|algodon|lavanda|azul|noche|acero|verde|selva|caribe|turquesa|navy|fondo|botones)\b/, 2],
    ['paletas', /\b(estilo|estilos)\b/, 1],
    ['anexo24', /\b(catalogo de cuentas|catalogo de bancos|clave de(l)? banco|catalogo de monedas|codigo de (la )?moneda|metodos? de pago|auxiliar(es)? de (folios|cuentas?)|folios fiscales|balanza de comprobacion (normal|complementaria)|complementaria|polizas del periodo|cuenta de mayor|nivel mayor|subcuenta de primer nivel)\b/, 3],
    ['anexo24', /\b(balanza|polizas?|subcuentas?|rmf|miscelanea)\b/, 1]
  ];
  var CATALOG = /\b(que (documentos|leyes y documentos|paginas|temas|sabes|conoces|cosas sabes|puedes explicar(me)?|me puedes explicar|hay en el menu|tienes)|documentos (que )?(conoces|sabes|tienes)|en que (me )?(puedes|podrias) ayudar con (los )?documentos|que hay en el menu|que sabes (de|sobre) (los )?documentos|todo lo que sabes)\b/;
  var ACTION = /^(crea|crear|haz|hazme|genera|generar|cambia|cambiar|pon|ponme|usa|usar|sube|subir|adjunta|borra|quita|escribe|dicta|comparte|manda|envia|guarda|elimina|agrega|anade|configura|activa|desactiva|mi nombre|llamame|quiero (crear|cambiar|subir|usar|poner))\b/;

  /* ---- sinónimos para la recuperación: lo que dice el usuario -> lo que dice el documento ---- */
  var SYN = [
    [/\b(tarifa|tabla) (anual|del ejercicio|de la declaracion anual)|\bisr anual|impuesto anual de personas fisicas/, 'tarifa anual articulo 152'], [/\b(tarifa|tablas?) (mensual|de retencion|del isr|de isr|de sueldos|de salarios)|retencion (de|por) (sueldos?|salarios?|nomina)|cuanto (me )?retienen/, 'tarifa mensual articulo 96'],
    [/\bfronter\w*|8 ?%|ocho por ciento|chetumal/, 'frontera 8 % estimulo fiscal'],
    [/\bdeduc\w*|deducible\w*/, 'deducciones deducir'], [/\bgasolina|diesel|combustible\w*/, 'combustibles gasolina diesel'], [/\bcigarr\w+|tabac\w+|fumar/, 'tabacos labrados cigarros'],
    [/\brefresc\w+|sodas?|jugos?|azucar\w*|saborizad\w+/, 'bebidas saborizadas'], [/\bchela\w*|cerveza|vinos?|licor\w*|alcohol\w*/, 'bebidas alcoholicas cerveza'], [/\benergizante\w*/, 'bebidas energizantes'],
    [/\bbotanas?|chatarra|papitas|dulces?|chocolate\w*/, 'alimentos no basicos'], [/\bapuestas?|casino|sorteos?/, 'juegos con apuestas y sorteos'], [/\bsueldos?|salarios?|nomina|trabajador\w*/, 'salarios retencion'],
    [/\brentar|alquil\w+|arrendar|arrendamient\w*/, 'arrendamiento'], [/\bganancias?|utilidad\w*/, 'utilidad ingresos'], [/\bdonaciones?|donativos?/, 'donativos'], [/\bfactur\w+|comprobantes?|cfdi/, 'comprobantes fiscales'],
    [/\bdeclarar|declaracion/, 'declaracion anual pagos provisionales'], [/\bdia 17|fecha limite|vencimiento|plazo|cuando se paga/, 'dia 17 pago'], [/\bcuanto (se )?(paga|cobra|es|cobran)|porcentaje|que tanto/, 'tasa'],
    [/\bdevolucion|saldo a favor|me devuelven/, 'saldo a favor'], [/\bexent\w+|no paga|libre de/, 'exentos tasa 0'], [/\bmedicin\w+|medicamento\w*/, 'medicinas de patente'], [/\bcomida|alimentos?|tortillas?|leche/, 'alimentos tasa 0'],
    [/\bexportar|exportacion/, 'exportacion'], [/\bimportar|importacion/, 'importacion'], [/\bempresas?|sociedad\w*/, 'personas morales'], [/\bresico|simplificado|confianza/, 'resico confianza'],
    [/\bsubir|cargar|mi propio|propia/, 'subir hoja de estilo archivo css'], [/\bletra|letras|tipografia|fuentes?/, 'tipografia fuentes'], [/\bcolores?|color/, 'colores paleta'], [/\bdescargar|bajar/, 'plantilla css descargar'],
    [/\barrendamient\w*/, 'arrendamiento niif 16'], [/\bingresos? de clientes|vender|ventas/, 'ingresos contratos con clientes niif 15'], [/\bestado de resultados|ganancias y perdidas/, 'estado de resultados niif 18'],
    [/\bagrupador\w*|agrupado\b/, 'codigo agrupador sat'], [/\bcontabilidad (electronica|digital)|anexo 24/, 'contabilidad electronica anexo 24 xml'], [/\bbanco\w*/, 'bancos clave'], [/\bdolar\w*|euros?|moneda\w*|divisa\w*/, 'monedas'],
    [/\bpymes?|pequenas empresas?|empresa chica/, 'pymes'], [/\bsostenible|sostenibilidad|ambiental/, 'sostenibilidad issb niif s1 s2'], [/\bmexico|mexicano\w*/, 'mexico nif cinif cnbv']
  ];
  function expand(n) { var out = []; SYN.forEach(function (p) { if (p[0].test(n)) out.push(p[1]); }); return out.join(' '); }

  /* ===================================================================== enrutador */
  function route(raw) {
    var n = normalize(raw), L = Ley(), sc = {}, expl = [];
    var action = ACTION.test(n);
    NAMES.forEach(function (p) { if (p[1].test(n)) { sc[p[0]] = (sc[p[0]] || 0) + 3; if (expl.indexOf(p[0]) < 0) expl.push(p[0]); } });
    if (/\b(nif)\b/.test(n) && expl.indexOf('niif') >= 0 && /\bnifs?\b/.test(n) && !/\bniif|ifrs|nic|normas\b/.test(n)) { /* NIF: queda en NIIF (apartado México) */ }
    var d = L ? L.detect(n) : { laws: [], arts: [], overview: false, rows: [], needsLaw: false, any: false };
    d.laws.forEach(function (k) { if (expl.indexOf(k) < 0) { expl.push(k); sc[k] = (sc[k] || 0) + 3; } });
    if ((d.overview || d.rows.length) && expl.indexOf('hub') < 0) { expl.push('hub'); sc.hub = (sc.hub || 0) + 3; }
    var topical = {};
    TOPICS.forEach(function (p) { if (p[1].test(n)) topical[p[0]] = (topical[p[0]] || 0) + p[2]; });
    var r = { n: n, d: d, action: action, expl: expl, topical: topical, catalog: CATALOG.test(n) && !expl.length };
    // pregunta con número de artículo y sin ley
    if (d.arts.length && !d.laws.length && !d.rows.length && !/\b(niif|nic|nif|ifrs|paso|tarea)\b/.test(n)) { r.needsLaw = true; }
    return r;
  }
  function decide(r) {
    var n = r.n;
    if (r.catalog) return { type: 'catalog' };
    var chosen = r.expl.slice();
    if (chosen.indexOf('anexo24') >= 0 && chosen.indexOf('hub') >= 0 && !/\bley(es)?\b/.test(n)) chosen.splice(chosen.indexOf('hub'), 1);
    if (chosen.indexOf('guia') >= 0 && (chosen.indexOf('plantilla') >= 0 || chosen.indexOf('paletas') >= 0)) chosen.splice(chosen.indexOf('guia'), 1);
    if (r.needsLaw && !chosen.length) {
      var last = null; try { last = sessionStorage.getItem('sia-leyes-last'); } catch (e) { }
      if (last && DOC[last]) return { type: 'docs', docs: [last] };
      return { type: 'clarify', opts: ['lisr', 'liva', 'lieps'], why: 'articulo' };
    }
    // homework-style text (an exercise to solve under the NIF): the NIF/NIIF go first and no law is attached unless an article is named
    if (/\b(resuelve|elabora|asientos?|balanza|estado de resultados|balance general|ejercicio integrado|conforme a (las )?nif|segun (las )?nif)\b/.test(n) && /\b(nif|niif|normas de informacion financiera)\b/.test(n) && !r.d.arts.length) return { type: 'docs', docs: chosen.indexOf('anexo24') >= 0 ? ['niif', 'anexo24'] : ['niif'] };
    if (chosen.length) {
      // “niif” explícito + “leyes” explícito: ambos; más de 3: los 3 primeros
      return { type: 'docs', docs: chosen.slice(0, 3) };
    }
    var ranked = Object.keys(r.topical).map(function (k) { return [k, r.topical[k]]; }).sort(function (a, b) { return b[1] - a[1]; });
    if (!ranked.length || ranked[0][1] < 2) {
      if (ranked.length && ranked[0][1] >= 1 && !r.action && /\b(estilo|hoja)\b/.test(n)) return { type: 'clarify', opts: ['guia', 'plantilla', 'paletas'], why: 'estilo' };
      return { type: 'none' };
    }
    if (r.action) return { type: 'docs', docs: [ranked[0][0]], soft: true };
    var t1 = ranked[0][1], close = ranked.filter(function (x) { return x[1] >= t1 * 0.75 && x[1] >= 2; });
    if (close.length >= 2) {
      var opts = close.slice(0, 3).map(function (x) { return x[0]; });
      return { type: 'clarify', opts: opts, why: 'tema' };
    }
    var docs = [ranked[0][0]]; if (ranked[1] && ranked[1][1] >= t1 * 0.6 && ranked[1][1] >= 2 && DOC[ranked[1][0]].leyes === DOC[docs[0]].leyes) docs.push(ranked[1][0]);
    return { type: 'docs', docs: docs };
  }

  /* ===================================================================== aclaración pendiente */
  var pend = null;
  function clarifyText(opts, lang) {
    var labs = opts.map(function (k, i) { return (i + 1) + ') ' + DOC[k].label; });
    var last = labs.pop();
    return T('Para ayudarte bien, ¿cuál te sirve: ' + (labs.length ? labs.join(', ') + ' o ' : '') + last + '? Dime el nombre o “la primera”, “la segunda”.',
      'To help you better, which one do you mean: ' + opts.map(function (k, i) { return (i + 1) + ') ' + DOC[k].short; }).join(', ') + '? Say the name or “the first”, “the second”.', lang);
  }
  function resolveClarify(raw) {
    if (!pend) return null;
    if (Date.now() - pend.at > 300000) { pend = null; return null; }
    var n = normalize(raw), o = pend.opts, pick = [];
    if (/^(?:mejor |pues |ya |eh )*(?:no(?: gracias| quiero| por ahora| hace falta| importa)?|ninguna|ninguno|ninguna de las dos|nada|cancela|cancelar|cancelalo|olvidalo|dejalo|luego|despues|ahora no|ya no)$/.test(n)) { pend = null; return { cancel: true }; }
    if (/\b(ambas|ambos|las dos|los dos|todas|todos|las tres|los tres)\b/.test(n)) pick = o.slice();
    else {
      var ord = [[/\b(1|uno|primera?|primero|arriba)\b/, 0], [/\b(2|dos|segunda|segundo)\b/, 1], [/\b(3|tres|tercera|tercero)\b/, 2]];
      ord.forEach(function (p) { if (p[0].test(n) && o[p[1]] && pick.indexOf(o[p[1]]) < 0) pick.push(o[p[1]]); });
      if (!pick.length) o.forEach(function (k) { if (ALIAS[k] && ALIAS[k].test(n)) pick.push(k); });
    }
    if (!pick.length) {
      var r = route(raw), dcd = decide(r);
      if (dcd.type !== 'none' || contentTokens(n).length > 4) { pend = null; return null; }   // es otra pregunta
      if (!pend.retry) { pend.retry = true; return { again: clarifyText(o, 'es') }; }
      pend = null; return null;
    }
    var q = pend.raw + ' ' + pick.map(function (k) { return CANON[k]; }).join(' ');
    pend = null; return { text: q, picked: pick };
  }

  /* ===================================================================== carga de documentos (secciones) */
  var cache = {};
  function getText(u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }); }
  function sectionsFromHtml(html, base) {
    var doc = new DOMParser().parseFromString(html, 'text/html');
    [].slice.call(doc.querySelectorAll('script,style,noscript,nav,header,footer,.top,.toc')).forEach(function (e) { e.parentNode && e.parentNode.removeChild(e); });
    var main = doc.querySelector('main') || doc.body, hs = [].slice.call(main.querySelectorAll('h1,h2,h3')), out = [];
    hs.forEach(function (h, i) {
      var r = doc.createRange(); r.setStartAfter(h);
      if (hs[i + 1]) r.setEndBefore(hs[i + 1]); else r.setEndAfter(main.lastChild || h);
      var txt = (r.cloneContents().textContent || '').replace(/\s+/g, ' ').trim();
      var el = h.id ? h : h.closest('[id]'), anchor = el ? el.id : '';
      var title = h.textContent.replace(/\s+/g, ' ').trim();
      if (txt.length > 20) out.push({ title: title, text: txt, anchor: anchor, link: base + (anchor ? '#' + anchor : '') });
    });
    return out;
  }
  function load(id) {
    if (cache[id]) return cache[id];
    var p;
    if (id === 'niif') p = Promise.all([getText('normas/niif.html'), fetch('normas/normas.json', { cache: 'no-cache' }).then(function (r) { return r.json(); })]).then(function (a) {
      var secs = sectionsFromHtml(a[0], 'normas/niif.html'), items = secs.map(function (s) { s.kind = 'sec'; return s; });
      (a[1].rows || []).forEach(function (x) {
        items.push({ kind: 'norma', title: x.c + ' ' + x.es, text: [x.c + ' ' + x.es, x.r, x.v ? 'Vigente desde: ' + x.v : '', x.x ? 'Cambios: ' + x.x : ''].filter(Boolean).map(function (z) { return String(z).replace(/[.\s]+$/, ''); }).join('. ') + '.', kw: [x.en].concat(x.k || []).join(' ').replace(/!/g, ''), link: 'normas/niif.html?q=' + encodeURIComponent(x.c), code: fold(x.c) });
      });
      return items;
    });
    else if (id === 'anexo24') p = window.SIAAnexo24 ? window.SIAAnexo24.items() : Promise.reject(new Error('anexo24'));
    else if (id === 'guia') p = getText('estilos/guia_hoja_de_estilo.html').then(function (h) { return sectionsFromHtml(h, 'estilos/guia_hoja_de_estilo.html').map(function (s) { s.kind = 'sec'; return s; }); });
    else if (id === 'plantilla') p = Promise.all([getText('estilos/plantilla_hoja_de_estilo.css'), getText('estilos/ejemplo_hoja_de_estilo.css')]).then(function (a) {
      return [{ kind: 'sec', title: 'Plantilla CSS (plantilla_hoja_de_estilo.css)', text: a[0].replace(/\s+/g, ' ').trim(), link: 'estilos/plantilla_hoja_de_estilo.css' },
        { kind: 'sec', title: 'Ejemplo de hoja de estilo (ejemplo_hoja_de_estilo.css)', text: a[1].replace(/\s+/g, ' ').trim(), link: 'estilos/ejemplo_hoja_de_estilo.css' }];
    });
    else if (id === 'paletas') p = fetch('estilos/styles.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) {
      var items = j.map(function (x) {
        var c = x.palette || {};
        return { kind: 'pal', title: 'Paleta del PDF «' + x.name + '»', text: x.name + ' (grupo ' + x.group + (x.default ? ', por defecto' : '') + '). Fondo ' + c.top + ' a ' + c.bottom + ', panel ' + c.panel + ', botón ' + c.button + ', acento ' + c.accent + ', texto ' + c.text + '. Letras: ' + ((x.fonts || {}).heading || '') + ' (títulos) y ' + ((x.fonts || {}).body || '') + ' (texto). Origen: ' + x.source + '. Archivo: estilos/' + x.file + '.', link: 'estilos/' + x.file };
      });
      var app = []; try { app = (window.SIA && SIA.palettes && SIA.palettes()) || []; } catch (e) { }
      app.forEach(function (x) { items.push({ kind: 'palapp', title: 'Paleta de la app «' + x.name + '»', text: x.name + (x.builtin ? ' (viene con la app)' : ' (creada por ti)') + '. Fondo ' + x.top + ' a ' + x.bottom + ', panel ' + x.panel + ', botones ' + x.button + ', acento ' + x.accent + ', texto ' + x.text + '. Se cambia diciendo «cambia la paleta a ' + x.name + '».', link: '' }); });
      return items;
    });
    else p = Promise.resolve([]);
    return (cache[id] = p.catch(function (e) { cache[id] = null; throw e; }));
  }
  function stem(t) { return t.length > 6 ? t.slice(0, 5) : (t.length > 4 ? t.slice(0, 4) : t); }
  function rankItems(items, n, extra) {
    var q = contentTokens(n + ' ' + extra), qs = {}; q.forEach(function (t) { qs[stem(t)] = 1; });
    var keys = Object.keys(qs); if (!keys.length) return [];
    var N = items.length, df = {};
    items.forEach(function (it) { if (!it._s) { it._s = {}; contentTokens(normalizeLight(it.title + ' ' + it.text + ' ' + (it.kw || ''))).forEach(function (t) { it._s[stem(t)] = (it._s[stem(t)] || 0) + 1; }); it._t = {}; contentTokens(normalizeLight(it.title)).forEach(function (t) { it._t[stem(t)] = 1; }); } });
    keys.forEach(function (k) { df[k] = items.filter(function (it) { return it._s[k]; }).length; });
    var res = [];
    items.forEach(function (it) {
      var sc = 0, hits = 0;
      keys.forEach(function (k) { if (it._s[k]) { hits++; var idf = Math.log(1 + N / (1 + df[k])); sc += idf * (1 + Math.min(3, it._s[k] - 1) * 0.3) + (it._t[k] ? idf * 1.5 : 0); } });
      var cm = !!(it.code && (' ' + n + ' ').indexOf(' ' + it.code + ' ') >= 0);
      if (cm) sc += 40;
      if (sc > 0 && (hits >= Math.min(2, keys.length) || cm)) res.push([sc, it]);
    });
    res.sort(function (a, b) { return b[0] - a[0]; });
    return res;
  }
  function axBoost(ranked, n) {   // «código agrupador de bancos nacionales»: the account row beats the bank catalog
    if (!/agrupador/.test(n)) return ranked;
    var tk = contentTokens(n).filter(function (t) { return !/^(codigo|agrupador|sat|cual|cuales|numero|clave)$/.test(t); }).map(stem);
    ranked.forEach(function (x) { if (x[1].kind === 'cod') { var tt = contentTokens(normalizeLight(x[1].title + ' ' + x[1].text)).map(stem); tk.forEach(function (t) { if (tt.indexOf(t) >= 0) x[0] += 25; }); } });
    return ranked.sort(function (a, b) { return b[0] - a[0]; });
  }
  function normalizeLight(s) { return fold(s).replace(/ñ/g, 'n').replace(/[^a-z0-9%\- ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function excerpt(t, n) { t = String(t).replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : t; }

  /* ===================================================================== contexto para el Panel */
  var INSTR_DOCS = function (lang) { return T('Contexto de los documentos de SI Agents (menú ☰). Responde en español sencillo usando SOLO este contexto; nombra el documento y la sección (por ejemplo «guía, paso 6»); no inventes datos; si no está aquí, dilo y ofrece abrir la página. Hasta 4 oraciones cortas. Si la pregunta es vaga, responde con lo más probable y pregunta si era eso.',
    'SI Agents documents context (☰ menu). Answer simply using ONLY this context, naming the document and section; never invent facts; if it is not here, say so and offer to open the page. Up to 4 short sentences.', lang); };
  var CATALOG_TXT = function (lang) {
    return T('Conozco todo lo del menú ☰, y te puedo explicar lo que quieras con tus palabras, escrito o con voz: 1) Leyes del contador: el documento de Valeria con las leyes y normas que debe conocer un contador (21), y el texto completo, con resumen y búsqueda por artículo, de la LISR (impuesto sobre la renta), la LIVA (IVA) y la LIEPS (IEPS). 2) Normas NIIF: las 62 normas vigentes, sus novedades 2025–2029, cómo se aplican en México y 8 tareas para practicar. 3) La guía para hacer tu propia hoja de estilo. 4) La plantilla CSS. 5) Las paletas de la app y las 6 paletas del PDF. 6) El Anexo 24 de la RMF 2026 (contabilidad electrónica): catálogo de cuentas con el código agrupador del SAT completo, balanza, pólizas, auxiliares y los catálogos de monedas, bancos y métodos de pago. Dime qué te interesa y te digo dónde está y te lo abro.',
      'I know everything in the ☰ menu: accountant laws (LISR, LIVA, LIEPS, with article-by-article text), IFRS standards (NIIF), the style-sheet guide, the CSS template, the palettes and Annex 24 (electronic accounting, SAT grouping codes). Ask me anything in your own words, typed or spoken.', lang);
  };
  function docLabel(path) {
    var p = String(path || '').split(/[?#]/)[0];
    for (var k in DOC) if (DOC[k].page.split('#')[0] === p) return DOC[k].short;
    return '';
  }
  function offerFor(docId, item, lang) {
    var D = DOC[docId];
    if (docId === 'paletas' && item && item.kind === 'palapp') return { type: 'list_palettes', value: '', ask: T('¿Quieres que te muestre las paletas de la app?', 'Want me to show the app palettes?', lang) };
    var link = item && item.link ? item.link : D.page;
    return { type: 'open_doc', value: link, ask: T('¿Quieres que lo abra? (' + (item && item.title ? excerpt(item.title, 60) : D.short) + ')', 'Want me to open it? (' + D.short + ')', lang) };
  }
  // -> Promise<null | {stateKeys, offer, clarify, direct, docs, used}>
  function panelContext(raw, lang, budget) {
    lang = lang || 'es'; budget = budget || 4300;
    var r = route(raw), dc = decide(r), L = Ley();
    if (dc.type === 'catalog') return Promise.resolve({ direct: CATALOG_TXT(lang), docs: ['catalogo'], offer: null });
    if (dc.type === 'clarify' && !r.action) {
      pend = { opts: dc.opts, raw: String(raw).slice(0, 500), at: Date.now() };
      return Promise.resolve({ clarify: { question: clarifyText(dc.opts, lang), options: dc.opts }, docs: dc.opts, offer: null });
    }
    if (dc.type === 'none' || dc.type === 'clarify') {
      // rev.1: si las leyes lo reconocen por sí solas, se responde como antes
      if (L && L.detect(raw).any) return L.panelContext(raw, lang, budget).then(function (c) { return c ? legacy(c) : null; });
      return Promise.resolve(null);
    }
    var docs = dc.docs, leyes = docs.filter(function (k) { return DOC[k].leyes; }), otros = docs.filter(function (k) { return !DOC[k].leyes; });
    var tasks = [], bl = leyes.length && otros.length ? Math.floor(budget * 0.5) : budget, bo = otros.length && leyes.length ? budget - bl : budget;
    var out = { stateKeys: {}, docs: docs.slice(), offer: null, used: [] };
    if (leyes.length && L) {
      var names = leyes.filter(function (k) { return k !== 'hub'; }).map(function (k) { return DOC[k].short; }).join(' ');
      var q = names + ' ' + (leyes.indexOf('hub') >= 0 ? 'leyes del contador ' : '') + expand(r.n) + ' ' + r.n;
      tasks.push(L.panelContext(q, lang, bl).then(function (c) {
        if (!c) return null;
        out.stateKeys.leyes = c.instruccion + '\n' + c.contexto; out.laws = c.laws; out.arts = c.arts;
        out.offerLey = { type: 'open_ley', value: c.offer.value, ask: T('¿Quieres que abra ' + c.offer.es + '?', 'Want me to open ' + c.offer.en + '?', lang) };
        out.used.push('leyes');
      }).catch(function () { }));
    }
    otros.forEach(function (id, ix) {
      tasks.push(load(id).then(function (items) {
        var share = Math.floor(bo / otros.length), ranked = (id === 'anexo24' ? axBoost(rankItems(items, r.n, expand(r.n)), r.n) : rankItems(items, r.n, expand(r.n))), picks = ranked.slice(0, id === 'plantilla' ? 2 : 3).map(function (x) { return x[1]; });
        if (!picks.length && (id === 'plantilla' || id === 'paletas' || id === 'guia' || id === 'niif' || id === 'anexo24')) picks = (id === 'niif' ? items.filter(function (x) { return x.kind !== 'norma'; }) : items).slice(0, id === 'guia' || id === 'niif' ? 3 : 4);
        var lines = ['DOCUMENTO: ' + DOC[id].short + ' (' + DOC[id].page + ')'], left = share - 120;
        picks.forEach(function (it, i) {
          var cap = Math.max(300, Math.min(left, i === 0 ? 1700 : 900)); if (left < 200) return;
          var body = excerpt(it.text, cap); lines.push('SECCIÓN «' + it.title + '»' + (it.link ? ' [' + it.link + ']' : '') + ': ' + body); left -= body.length + 60;
        });
        if (picks.length) out.stateKeys.docs = (out.stateKeys.docs ? out.stateKeys.docs + '\n' : INSTR_DOCS(lang) + '\n') + lines.join('\n');
        if (picks.length && !out.offerDoc) { out.offerDoc = offerFor(id, picks[0], lang); out.firstDoc = { id: id, item: picks[0] }; }
        out.used.push(id);
      }).catch(function () { }));
    });
    return Promise.all(tasks).then(function () {
      if (!Object.keys(out.stateKeys).length) return null;
      var sk = {}; if (out.stateKeys.leyes) sk.leyes = out.stateKeys.leyes; if (out.stateKeys.docs) sk.docs = out.stateKeys.docs; out.stateKeys = sk;
      out.offer = (leyes.length && out.offerLey && (!otros.length || docs[0] === leyes[0])) ? out.offerLey : (out.offerDoc || out.offerLey);
      lastRoute = { raw: raw, n: r.n, decision: dc, docs: docs, keys: Object.keys(out.stateKeys) };
      return out;
    });
  }
  function legacy(c) {   // contexto de SIALeyes -> forma del enrutador
    return { stateKeys: { leyes: c.instruccion + '\n' + c.contexto }, docs: c.laws && c.laws.length ? c.laws : ['hub'], laws: c.laws, arts: c.arts, offer: { type: 'open_ley', value: c.offer.value, ask: '¿Quieres que abra ' + c.offer.es + '?' } };
  }
  var lastRoute = null;

  /* ---- respuesta local (sin servidor) ---- */
  function fallbackAnswer(raw, lang) {
    lang = lang || 'es';
    var r = route(raw), dc = decide(r), L = Ley();
    if (dc.type === 'catalog') return Promise.resolve(CATALOG_TXT(lang));
    if (dc.type === 'clarify') return Promise.resolve(clarifyText(dc.opts, lang));
    if (dc.type === 'none') return L ? L.fallbackAnswer(raw, lang) : Promise.resolve(null);
    var docs = dc.docs, first = docs[0];
    if (DOC[first].leyes && L) {
      var gen = /\b(cuanto (se )?(paga|cobra|es|cobran)|que tanto|porcentaje|tasas?)\b/.test(r.n) && !r.d.arts.length && !/\b(medicin|aliment|export|import|cero|exent|gasolin|cigarr|refresc|bebid|alcohol|tabac)/.test(r.n);
      var q = DOC[first].short + ' ' + (first === 'hub' ? 'leyes del contador ' : '') + (gen ? { liva: 'tasa general 16 ', lisr: 'tasa personas morales 30 ', lieps: 'tasas cuotas ' }[first] || '' : '') + expand(r.n) + ' ' + r.n;
      return L.fallbackAnswer(q, lang);
    }
    return load(first).then(function (items) {
      var ranked = first === 'anexo24' ? axBoost(rankItems(items, r.n, expand(r.n)), r.n) : rankItems(items, r.n, expand(r.n)), it = ranked.length ? ranked[0][1] : null;
      if (!it) { if (first === 'plantilla' || first === 'guia') it = items[0]; else return T('Está en ' + DOC[first].short + ', pero no encuentro justo eso. ¿Quieres que lo abra?', 'It is in ' + DOC[first].short + ' but I cannot find exactly that.', lang); }
      return T(DOC[first].short + ', «' + it.title + '»: ', DOC[first].short + ', "' + it.title + '": ', lang) + excerpt(it.text, 560);
    });
  }
  function offerOf(raw, lang) {   // oferta de abrir para la respuesta local
    return panelContext(raw, lang, 3000).then(function (c) { return c && c.offer ? c.offer : null; }).catch(function () { return null; });
  }
  /* ---- comandos exactos para abrir (texto normalizado) ---- */
  var OPEN = /^(?:(?:abre|abrir|abreme|ver|muestra|muestrame|ensename|llevame a|llevame|ve a|ir a|quiero ver|quiero abrir|dame|descarga|descargar|baja|bajar|quiero descargar|quiero bajar|pasame|descargame|bajame|necesito|quiero|me das|me puedes dar|me puedes abrir|me puedes mostrar|puedes abrir|puedes mostrarme|puedes mostrar|podrias abrir|podrias mostrarme|ayudame a abrir|abreme)(?: me)? )?/;
  function openCmd(n) {
    n = String(n).replace(/^por favor /, '').replace(/ por favor$/, '');
    var body = n.replace(OPEN, '').replace(/^(?:la |el |las |los |mi |una |un )+/, '').trim(), hadVerb = OPEN.exec(n)[0] !== '';
    if (/^(guia|guia de hoja de estilo|guia de la hoja de estilo|guia para hacer (una |mi )?hoja de estilo|guia de estilo|hoja de estilo guia|hoja de estilo)$/.test(body) && (hadVerb || /^guia/.test(body))) return { type: 'open_doc', value: 'estilos/guia_hoja_de_estilo.html' };
    if (/^(plantilla|plantilla css|plantilla de hoja de estilo|plantilla de estilo|template)$/.test(body) && (hadVerb || body !== 'template')) return { type: 'open_doc', value: 'estilos/plantilla_hoja_de_estilo.css' };
    if (/^(anexo 24|anexo veinticuatro|anexo 24 de (la )?rmf|anexo de contabilidad electronica|contabilidad electronica|codigo agrupador|codigo agrupador del sat)$/.test(body) && hadVerb) return { type: 'open_doc', value: 'leyes/anexo24.html' };
    if (/^(paletas del pdf|paleta del pdf|paletas de pdf|estilos listos|estilos del pdf)$/.test(body)) return { type: 'open_doc', value: 'estilos/guia_hoja_de_estilo.html#g8' };
    if (/^(paletas|paleta|paletas de colores|paletas de la app|paleta de la app|colores de la app|paletas de colores de la app)$/.test(body) && hadVerb) return { type: 'list_palettes' };
    return null;
  }
  /* ---- condensar un discurso largo (voz) a ≤ max caracteres alrededor de la pregunta ---- */
  function condense(raw, max) {
    raw = String(raw || ''); if (raw.length <= max) return raw;
    var w = raw.split(/\s+/), flag = w.map(function (x) { var f = normalize(x); return !!(f && (VOCAB[f] || ACR[f] || /\d/.test(f)) && !STOPW[f]); });
    var idx = []; flag.forEach(function (f, i) { if (f) idx.push(i); });
    var c = idx.length ? idx[Math.floor(idx.length / 2)] : Math.floor(w.length / 2), lo = c, hi = c, len = w[c].length;
    while (true) {
      var grew = false;
      if (lo > 0 && len + w[lo - 1].length + 1 <= max) { lo--; len += w[lo].length + 1; grew = true; }
      if (hi < w.length - 1 && len + w[hi + 1].length + 1 <= max) { hi++; len += w[hi].length + 1; grew = true; }
      if (!grew) break;
    }
    return w.slice(lo, hi + 1).join(' ');
  }

  window.SIADocs = { normalize: normalize, route: route, decide: decide, panelContext: panelContext, fallbackAnswer: fallbackAnswer, offerOf: offerOf, resolveClarify: resolveClarify, openCmd: openCmd, condense: condense, labelFor: docLabel,
    catalog: CATALOG_TXT, clarifyPending: function () { return pend; }, last: function () { return lastRoute; }, docs: DOC, load: load, expand: expand };
})();
