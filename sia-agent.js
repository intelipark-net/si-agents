/* SI Agents ⇄ RunningMan panel bridge (preview). agent.js / agent.css stay byte-identical to LE v0.4.1.
 * The panel's config points agentBackend at 'sia-bridge:agent'. This file answers that URL inside the page:
 *   1) a fast local es-MX / English intent parser (0 tokens) that drives window.SIA (app.js);
 *   2) anything it does not understand goes to Grok through the Apps Script 'agent' action (function-call schema of app actions).
 * Replies come back in the {reply, tokens_used, tokens_left, cap} shape agent.js already speaks (text + TTS).
 * The panel meter is relabelled to the app's 10 free homework per browser (then bring-your-own key).
 * No keys or secrets here. A pasted xAI key is never sent to the model: it is only stored by the app's own connect form. */
(function () {
  'use strict';
  var BRIDGE = 'sia-bridge:agent';
  var BIG = 1000000000;
  var nativeFetch = window.fetch.bind(window);
  var pending = null;          // 'prompt' | 'name' after "dicta el prompt" / "dictate my name"
  var pendingOffer = null;     // action to run if the user says yes
  var guide = { step: '', mode: '' }; // choose | intro | file | confirm | done

  var agentGenerated = false;  // a generation started from the panel: announce the PDF when it is ready

  function SIA() { return window.SIA; }
  function L() { return /^en/i.test(document.documentElement.lang || '') ? 'en' : 'es'; }
  function tr(es, en) { return L() === 'en' ? en : es; }
  function fold(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[¿?¡!.,;]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function has(f, re) { return re.test(f); }
  function stripLead(s) { return String(s || '').replace(/^[\s:,\-–—"“'«]+|[\s"”'»]+$/g, ''); }

  /* ---------------------------------------------------------------- help knowledge base */
  var KB = [
    { k: /archivo|archivos|file|files|subir|sube|cargar|upload|adjunt|attach|arrastr|drag|drop|foto|imagen|image|pdf de entrada/,
      es: 'Archivos: di o escribe “subir archivos” y se abre el selector; también puedes arrastrarlos al recuadro “Archivos de la tarea” o soltarlos sobre este panel. Acepta cualquier formato; las imágenes JPG/PNG y los textos se leen. Para quitarlos di “quita los archivos”.',
      en: 'Files: say or type “upload files” and the file picker opens; you can also drag them onto “Homework files” or drop them on this panel. Any format is accepted; JPG/PNG images and text files are read. To remove them, say “clear the files”.' },
    { k: /prompt|instruccion|instruction|dictar|dicta|dictate|escribir|type/,
      es: 'Prompt: di “escribe el prompt: …” con lo que quieres, o di “dicta el prompt”, toca el micrófono y habla. “Agrega al prompt: …” lo añade al final y “borra el prompt” lo limpia.',
      en: 'Prompt: say “set the prompt to: …”, or say “dictate the prompt”, tap the mic and speak. “Add to the prompt: …” appends and “clear the prompt” empties it.' },
    { k: /paleta propia|mi propia paleta|crear paleta|crea.*paleta|construir|own palette|custom palette|create.*palette|make.*palette|build.*palette/,
      es: 'Paleta propia: descríbela, por ejemplo “crea una paleta con fondo verde más oscuro y botones dorados, llamada Selva Noche”. Puedes nombrar el fondo, el panel, los botones, el acento y el texto, con colores y “más oscuro” o “más claro”. Se guarda en este navegador y queda como paleta por defecto, también en el PDF.',
      en: 'Custom palette: describe it, for example “create a palette with a darker green background and gold buttons, called Night Jungle”. You can name the background, panel, buttons, accent and text, with colors and “darker” or “lighter”. It is saved in this browser and becomes the default, in the PDF too.' },
    { k: /paleta|palette|color|colores|tema|theme|estilo por defecto|default style/,
      es: 'Paletas: di “cambia la paleta a Caribe Turquesa” o “usa la paleta por defecto” (Verde Selva). “Qué paletas hay” las lista. La paleta elegida se usa en la app y en el PDF.',
      en: 'Palettes: say “switch the palette to Caribe Turquesa” or “use the default palette” (Verde Selva). “List palettes” shows them. The chosen palette is used in the app and in the PDF.' },
    { k: /hoja de estilo|style sheet|stylesheet/,
      es: 'Hoja de estilo: di “subir hoja de estilo” para reemplazar la de Verde Selva con tu archivo; “usa el estilo por defecto” la restablece.',
      en: 'Style sheet: say “upload a style sheet” to replace Verde Selva with your file; “use the default style” restores it.' },
    { k: /niif|ifrs|\bnic\b|\bias\b|norma|standard|ciniif|ifric/,
      es: 'Normas NIIF: di “normas NIIF” y abro la página con las 62 normas vigentes, sus cambios 2025–2027 y 8 tareas de práctica. Si tu prompt menciona una NIIF o NIC (por ejemplo “arrendamiento con NIIF 16”), adjunto esa norma y su enlace oficial a la tarea.',
      en: 'IFRS standards: say “IFRS standards” and I open the page with the 62 standards in force, their 2025–2027 changes and 8 practice exercises. If your prompt mentions an IFRS or IAS (for example “lease under IFRS 16”), I attach that standard and its official link to the homework.' },
    { k: /documento|documentos|menu|conoces|sabes|aprender|aprendes|que hay|catalogo|knowledge|documents/,
      es: 'Conozco todo lo del menú ☰ y te lo explico con tus palabras, escrito o con voz: 1) Leyes del contador (el documento de Valeria) y el texto completo, con resumen y búsqueda por artículo, de la LISR, la LIVA y la LIEPS; 2) Normas NIIF: 62 normas, novedades 2025–2029, México y 8 tareas; 3) la guía para hacer tu hoja de estilo; 4) la plantilla CSS; 5) las paletas de la app y del PDF. Pregúntame lo que quieras, aunque no recuerdes el nombre exacto: te digo la sección, te doy el enlace y, si quieres, te lo abro. Di “¿qué documentos conoces?” para oír esta lista.',
      en: 'I know everything in the ☰ menu and explain it in your own words, typed or spoken: accountant laws (LISR, LIVA, LIEPS with article-by-article text), IFRS standards (NIIF), the style-sheet guide, the CSS template and the palettes. Ask me anything and I point to the section, give the link and offer to open it.' },
    { k: /ley|leyes|lisr|liva|ieps|isr|iva|impuesto|articulo|valeria|law|laws|tax|article/,
      es: 'Leyes del contador: di “leyes del contador” y abro el documento de Valeria Jacqueline Vázquez Pacheco, o “LISR”, “LIVA” o “LIEPS” para abrir cada ley con su resumen y su texto por artículo. Pregúntame, por ejemplo, “¿qué dice el artículo 27 de la LISR?” o “¿cuál es la tasa general de la LIVA?”: te doy el resumen y cito el artículo. El contexto legal se adjunta solo cuando preguntas por la LISR, la LIVA, la LIEPS, una ley o un artículo; una tarea que solo menciona IVA no lo lleva.',
      en: 'Accountant laws: say “accountant laws” and I open the document by Valeria Jacqueline Vázquez Pacheco, or “LISR”, “LIVA” or “LIEPS” to open each law with its summary and article-by-article text. Ask me, for example, “what does article 27 of the LISR say?” or “what is the general LIVA rate?”: I give the summary and cite the article. Law context is attached only when you ask about the LISR, LIVA, LIEPS, a law or an article; homework that only mentions VAT does not get it.' },
    { k: /nombre|name|anonim|anonym/,
      es: 'Nombre: di “mi nombre es …”. Si no pones nombre, la tarea sale como anónima; di “sin nombre” para borrarlo.',
      en: 'Name: say “my name is …”. Without a name the PDF is anonymous; say “no name” to clear it.' },
    { k: /generar|genera|generate|crear la tarea|hacer la tarea|make the homework|pdf listo/,
      es: 'Generar: con el prompt listo di “genera la tarea”. El PDF aparece en pantalla en unos segundos y te aviso cuando esté.',
      en: 'Generate: with the prompt ready, say “generate the homework”. The PDF shows up in a few seconds and I let you know.' },
    { k: /compart|share|whatsapp|enviar|send/,
      es: 'Compartir: después de generar di “comparte por WhatsApp”. También puedes compartir cualquier tarea desde “Mis tareas”.',
      en: 'Share: after generating, say “share on WhatsApp”. You can also share any homework from “My homework”.' },
    { k: /mis tareas|my homework|historial|history|lista de tareas|anteriores|previous/,
      es: 'Mis tareas: di “mis tareas” para ver los PDF hechos en este navegador, con enlaces para abrir y compartir.',
      en: 'My homework: say “my homework” to see the PDFs made in this browser, with open and share links.' },
    { k: /limite|limit|cuantas|how many|quedan|left|tokens|clave|key|propio agente|own agent|gratis|free/,
      es: 'Límite: cada navegador tiene 10 tareas gratis. Después conecta tu propia clave de xAI (di “conectar mi clave”); se guarda solo en este navegador.',
      en: 'Limit: each browser gets 10 free homework. After that connect your own xAI key (say “connect my key”); it stays in this browser only.' },
    { k: /idioma|language|ingles|english|espanol|spanish/,
      es: 'Idioma: di “cambia a inglés” o “en español”. La app y yo cambiamos juntos.',
      en: 'Language: say “switch to Spanish” or “English”. The app and I switch together.' },
    { k: /voz|voice|microfono|mic|hablar|speak|silencio|mute/,
      es: 'Voz: al abrir el panel ya te escucho; toca el micrófono para hablar otra vez. Di “silencio” para que me calle o usa la bocina para silenciarme.',
      en: 'Voice: opening the panel starts listening; tap the mic to speak again. Say “stop” to quiet me or use the speaker button to mute.' }
  ];
  function helpOverview() {
    return tr('Puedo manejar toda la app. Prueba: “subir archivos”, “escribe el prompt: …”, “mi nombre es …”, “cambia la paleta a Caribe Turquesa”, “crea una paleta con fondo verde más oscuro y botones dorados”, “mis tareas”, “normas NIIF”, “leyes del contador”, “¿qué dice el artículo 27 de la LISR?”, “la guía de hoja de estilo”, “¿qué documentos conoces?”, “genera la tarea”, “comparte por WhatsApp”, “cambia a inglés”, “¿cuántas tareas me quedan?”. Pregúntame “¿cómo …?” sobre cualquier paso.',
      'I can run the whole app. Try: “upload files”, “set the prompt to: …”, “my name is …”, “switch the palette to Caribe Turquesa”, “create a palette with a darker green background and gold buttons”, “my homework”, “IFRS standards”, “accountant laws”, “what does article 27 of the LISR say?”, “generate the homework”, “share on WhatsApp”, “switch to Spanish”, “how many are left?”. Ask me “how do I …?” about any step.');
  }
  function helpFor(f) {
    var hit = KB.filter(function (k) { return k.k.test(f); });
    return hit.length ? hit.slice(0, 2).map(function (k) { return k[L()]; }).join(' ') : '';
  }

  /* ---------------------------------------------------------------- colors for the palette builder */
  var COLORS = {
    verde: '#2E7D32', green: '#2E7D32', esmeralda: '#00A86B', emerald: '#00A86B', jade: '#00A36C', oliva: '#6B7B2A', olive: '#6B7B2A', selva: '#1A2613', jungle: '#1A2613', musgo: '#3C4A32', moss: '#3C4A32', lima: '#9BD13B', lime: '#9BD13B',
    dorado: '#D4A440', dorados: '#D4A440', oro: '#D4A440', gold: '#D4A440', golden: '#D4A440', ambar: '#FFBF00', amber: '#FFBF00',
    amarillo: '#F4D03F', amarillos: '#F4D03F', yellow: '#F4D03F', naranja: '#E67E22', naranjas: '#E67E22', orange: '#E67E22',
    rojo: '#C0392B', rojos: '#C0392B', red: '#C0392B', vino: '#6D1A36', burgundy: '#6D1A36', coral: '#FF6F61', rosa: '#E86AA6', rosas: '#E86AA6', pink: '#E86AA6',
    morado: '#6C3483', morados: '#6C3483', purple: '#6C3483', violeta: '#7D3C98', violet: '#7D3C98', lavanda: '#B497D6', lavender: '#B497D6',
    azul: '#1F5FA8', azules: '#1F5FA8', blue: '#1F5FA8', marino: '#00112D', navy: '#00112D', celeste: '#6EC1E4', cielo: '#6EC1E4', sky: '#6EC1E4',
    turquesa: '#0CB3C7', turquoise: '#0CB3C7', teal: '#0CB3C7', aqua: '#59D4DF', cian: '#00BCD4', cyan: '#00BCD4', caribe: '#0CB3C7',
    negro: '#0B0B0B', negros: '#0B0B0B', black: '#0B0B0B', blanco: '#FFFFFF', blancos: '#FFFFFF', white: '#FFFFFF', crema: '#F5E9D0', cream: '#F5E9D0', beige: '#E8D8B8',
    gris: '#7F8C8D', grises: '#7F8C8D', gray: '#7F8C8D', grey: '#7F8C8D', plata: '#C0C7CE', silver: '#C0C7CE',
    cafe: '#6F4E37', marron: '#6F4E37', brown: '#6F4E37', terracota: '#C1663F', terracotta: '#C1663F', arena: '#D8C59A', sand: '#D8C59A'
  };
  function hexToHsl(h) {
    var r = parseInt(h.substr(1, 2), 16) / 255, g = parseInt(h.substr(3, 2), 16) / 255, b = parseInt(h.substr(5, 2), 16) / 255;
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, s = 0, hh = 0, d = mx - mn;
    if (d) { s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh /= 6; }
    return [hh, s, l];
  }
  function hslToHex(h, s, l) {
    function f(n) { var k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l); var c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return ('0' + Math.round(c * 255).toString(16)).slice(-2); }
    return ('#' + f(0) + f(8) + f(4)).toUpperCase();
  }
  function withL(hex, l) { var x = hexToHsl(hex); return hslToHex(x[0], x[1], Math.max(0, Math.min(1, l))); }
  function shift(hex, d) { var x = hexToHsl(hex); return hslToHex(x[0], x[1], Math.max(0, Math.min(1, x[2] + d))); }
  var TARGETS = [
    ['bg', /fondo|background|pagina|page|bg\b/], ['panel', /panel|tarjeta|tarjetas|cajas|recuadro|recuadros|card|cards|box|boxes/],
    ['button', /boton|botones|button|buttons|cta/], ['accent2', /secundari|secondary|turquesa de acento/],
    ['accent', /acento|acentos|accent|accents|borde|bordes|border|borders|linea|lineas|line|lines|detalle|detalles|detail/],
    ['text', /texto|letra|letras|text|font/]
  ];
  function parsePaletteSpec(raw, base) {
    var f = fold(raw), p = {}, touched = 0;
    var nm = /(?:llamada|llamala|que se llame|con el nombre|nombre|called|named|name it|call it)\s+["“']?([^,"”']{2,40})/i.exec(raw);
    var segs = f.split(/,|;| y | and | con | with /);
    var lastTarget = null;
    segs.forEach(function (sg) {
      var tg = null; TARGETS.forEach(function (t) { if (!tg && t[1].test(sg)) tg = t[0]; });
      var hex = (/#([0-9a-f]{6})\b/i.exec(sg) || [])[0];
      var cw = null; sg.split(' ').forEach(function (w) { if (!cw && COLORS[w]) cw = w; });
      var dark = /mas oscur|muy oscur|oscur|darker|dark|deep|profund|nocturn|night/.test(sg), light = /mas clar|clar|lighter|light|pastel|brillante|bright/.test(sg);
      if (!tg && (hex || cw || dark || light)) tg = lastTarget || 'bg';
      if (!tg) return;
      lastTarget = tg;
      var col = hex ? hex.toUpperCase() : cw ? COLORS[cw] : null;
      if (tg === 'bg') {
        var b = col || base.bottom;
        var lb = col ? 0.14 : hexToHsl(base.bottom)[2], lt = col ? 0.07 : hexToHsl(base.top)[2];
        if (dark) { lb = col ? 0.09 : lb * 0.6; lt = col ? 0.045 : lt * 0.6; } else if (light) { lb = col ? 0.24 : lb + 0.08; lt = col ? 0.12 : lt + 0.05; }
        if (col && /blanco|white|crema|cream|beige|arena|sand/.test(sg)) { lb = light ? 0.97 : 0.9; lt = 0.95; p.text = '#13201A'; }
        p.bottom = withL(b, lb); p.top = withL(col || base.top, lt); touched++;
      } else if (tg === 'panel') {
        var pl = col ? 0.2 : hexToHsl(base.panel)[2]; if (dark) pl = col ? 0.14 : pl * 0.7; else if (light) pl = col ? 0.3 : pl + 0.08;
        p.panel = withL(col || base.panel, pl); touched++;
      } else if (tg === 'text') { p.text = col || (dark ? '#13201A' : '#FFFFFF'); touched++; }
      else {
        var k = tg, cur = base[k], c2 = col || cur;
        p[k] = dark ? (col ? withL(c2, 0.42) : shift(cur, -0.12)) : light ? (col ? withL(c2, 0.72) : shift(cur, 0.12)) : c2; touched++;
      }
    });
    if (nm) p.name = stripLead(nm[1]).replace(/\s+(y|and|con|with)\s.*$/i, '').trim();
    return touched ? p : null;
  }
  function describePalette(p) {
    return tr('fondo ' + p.top + '→' + p.bottom + ', panel ' + p.panel + ', botones ' + p.button + ', acento ' + p.accent + ', texto ' + p.text,
      'background ' + p.top + '→' + p.bottom + ', panel ' + p.panel + ', buttons ' + p.button + ', accent ' + p.accent + ', text ' + p.text);
  }
  function nextPaletteName() { var n = SIA().palettes().filter(function (p) { return !p.builtin; }).length + 1; return tr('Mi paleta ', 'My palette ') + n; }

  function urlErrMsg(code) {
    code = String(code || '');
    if (/not_public|http_403|http_401/.test(code)) return tr('No pude abrir ese enlace: el archivo no es público. Compártelo como “cualquiera con el enlace puede ver”.', 'I could not open that link: the file is not public. Share it as “anyone with the link can view”.');
    if (/http_404/.test(code)) return tr('No encontré ese archivo en el enlace.', 'I did not find that file at the link.');
    if (/too_large/.test(code)) return tr('Ese archivo pasa de 15 MB.', 'That file is over 15 MB.');
    if (/blocked_host|bad_url/.test(code)) return tr('Ese enlace no es válido. Pega un enlace completo de Drive o web.', 'That link is not valid. Paste a full Drive or web link.');
    if (/url_daily_limit/.test(code)) return tr('Hoy ya descargué muchos enlaces para este navegador. Sube el archivo directamente.', 'I already downloaded many links for this browser today. Upload the file directly.');
    return tr('No pude descargar ese enlace.', 'I could not download that link.');
  }
  function markProfileAsked() { try { localStorage.setItem('sia-profile-asked', '1'); } catch (e) { } }
  var suppressGenSuggest = false;
  function generateAndWait(s) {
    return new Promise(function (resolve) {
      var done = false, iv, to;
      function fin(v) { if (done) return; done = true; window.removeEventListener('sia:generated', onGen); clearInterval(iv); clearTimeout(to); resolve(v); }
      function onGen(e) { var r = e.detail || {}; fin(tr('Tu PDF está listo: “' + (r.title || '') + '”.', 'Your PDF is ready: “' + (r.title || '') + '”.')); }
      window.addEventListener('sia:generated', onGen);
      var fe = document.getElementById('formError');
      iv = setInterval(function () {
        if (!fe.hidden && fe.textContent) fin({ msg: fe.textContent, halt: true });
        else if (s.view() === 'cap') fin({ msg: tr('Llegaste al límite de tareas; abrí la pantalla para pedir más o conectar tu clave.', 'You hit the homework limit; I opened the screen to ask for more or connect your key.'), halt: true });
      }, 400);
      to = setTimeout(function () { fin({ msg: tr('La tarea tarda más de lo normal; revísala en Mis tareas.', 'The homework is taking longer than usual; check My homework.'), halt: true }); }, 560000);
      suppressGenSuggest = true;
      s.generate();
    });
  }

  /* ---------------------------------------------------------------- action executor (shared by the local parser and Grok) */
  function doAction(a, ctx) {
    var s = SIA(); a = a || {}; ctx = ctx || {}; var v = a.value;
    switch (a.type) {
      case 'open_file_picker': s.openFilePicker(); return tr('Abrí el selector de archivos. Si no aparece, toca “Archivos de la tarea” o suelta los archivos sobre este panel.', 'I opened the file picker. If it does not show, tap “Homework files” or drop the files on this panel.');
      case 'open_style_picker': s.openStylePicker(); return tr('Abrí el selector de hoja de estilo.', 'I opened the style sheet picker.');
      case 'clear_files': s.clearFiles(); return tr('Quité los archivos.', 'Files cleared.');
      case 'reset_style': s.resetStyle(); return tr('Listo, se usa la hoja de estilo por defecto.', 'Done, the default style sheet is back.');
      case 'set_prompt': { if (!v) { pending = 'prompt'; return tr('Te escucho: di o escribe el prompt.', 'Go ahead: say or type the prompt.'); } var out = s.setPrompt(String(v), !!a.append); return tr('Prompt ' + (a.append ? 'actualizado' : 'listo') + ': “' + out + '”.', 'Prompt ' + (a.append ? 'updated' : 'set') + ': “' + out + '”.'); }
      case 'clear_prompt': s.setPrompt(''); return tr('Borré el prompt.', 'Prompt cleared.');
      case 'start_prompt_dictation': pending = 'prompt'; return tr('Te escucho: toca el micrófono y dicta el prompt (o escríbelo aquí).', 'Listening for the prompt: tap the mic and dictate it (or type it here).');
      case 'set_name': { s.setName(v ? String(v) : ''); return v ? tr('Tu nombre quedó como ' + v + '.', 'Your name is set to ' + v + '.') : tr('Sin nombre: la tarea saldrá como anónima.', 'No name: the homework will be anonymous.'); }
      case 'set_language': { var l = /^en/i.test(v) ? 'en' : 'es'; s.setLang(l); return l === 'en' ? 'Switched to English.' : 'Cambiado a español.'; }
      case 'set_palette': { var p = s.setDefaultPalette(String(v || '')); if (p && s.openAppPalettes) { s.show('main'); s.openAppPalettes(); } return p ? tr('Paleta por defecto: ' + p.name + '.', 'Default palette: ' + p.name + '.') : tr('No encontré esa paleta. Hay: ', 'I did not find that palette. There are: ') + s.palettes().map(function (x) { return x.name; }).join(', ') + '.'; }
      case 'list_palettes': { var act = s.activePalette().id; s.show('main'); if (s.openAppPalettes) s.openAppPalettes(); return tr('Paletas: ', 'Palettes: ') + s.palettes().map(function (x) { return x.name + (x.id === act ? tr(' (por defecto)', ' (default)') : ''); }).join(', ') + '.'; }
      case 'create_palette': {
        var spec = a.palette || {}; if (!spec.name) spec.name = nextPaletteName();
        var c = s.savePalette(s.cleanPalette(spec), a.make_default !== false);
        s.show('main'); if (s.openAppPalettes) s.openAppPalettes();
        return tr('Creé y guardé la paleta “' + c.name + '”' + (a.make_default !== false ? ' como paleta por defecto' : '') + ': ', 'I created and saved “' + c.name + '”' + (a.make_default !== false ? ' as the default palette' : '') + ': ') + describePalette(c) + '.';
      }
      case 'delete_palette': { var d = s.deletePalette(String(v || '')); return d ? tr('Borré la paleta ' + d.name + '.', 'Deleted the palette ' + d.name + '.') : tr('Solo puedo borrar paletas propias.', 'I can only delete your own palettes.'); }
      case 'open_list': return { async: s.listItems().then(function (items) {
        s.renderList(items);
        if (!items.length) return tr('Aún no hay tareas en este navegador.', 'No homework in this browser yet.');
        return tr('Tienes ' + items.length + ' tarea' + (items.length === 1 ? '' : 's') + '. La más reciente: “' + (items[0].description || items[0].prompt || '') + '”.', 'You have ' + items.length + ' homework. The latest: “' + (items[0].description || items[0].prompt || '') + '”.');
      }) };
      case 'open_niif': {
        var url = 'normas/niif.html' + (v ? '?q=' + encodeURIComponent(v) : '');
        setTimeout(function () { location.assign(url); }, 700);   // same tab: also works after a voice turn (no popup blocker)
        return v ? tr('Abro las normas NIIF en ' + v + '.', 'Opening the IFRS standards at ' + v + '.') : tr('Abro las normas NIIF.', 'Opening the IFRS standards.');
      }
      case 'open_ley': {
        var lm = /^(lisr|liva|lieps)?(?:#a(.+))?$/.exec(String(v || ''));
        var lurl = window.SIALeyes ? SIALeyes.pagePath(v) : 'leyes/' + (lm && lm[1] ? lm[1] + '.html' : '');
        setTimeout(function () { location.assign(lurl); }, 700);   // same tab, like open_niif
        var LN = lm && lm[1] ? lm[1].toUpperCase() : '';
        return LN ? (lm[2] ? tr('Abro el artículo ' + lm[2] + ' de la ' + LN + '.', 'Opening article ' + lm[2] + ' of the ' + LN + '.') : tr('Abro la ' + LN + ' con su resumen.', 'Opening the ' + LN + ' with its summary.'))
          : tr('Abro las leyes del contador.', 'Opening the accountant laws.');
      }
      case 'open_doc': {
        var dv = String(v || '');
        if (!/^(normas\/niif\.html|estilos\/[\w.\-]+\.(?:html|css|md)|leyes\/(?:lisr|liva|lieps|anexo24)?(?:\.html)?)(?:[?#][^\s]*)?$/.test(dv)) return tr('No pude abrir ese documento.', 'I could not open that document.');
        var dname = (window.SIADocs && SIADocs.labelFor(dv)) || tr('el documento', 'the document');
        if (/\.css$/.test(dv)) { setTimeout(function () { var al = document.createElement('a'); al.href = dv; al.download = dv.split('/').pop(); document.body.appendChild(al); al.click(); al.remove(); }, 400); return tr('Te descargo ' + dname + '.', 'Downloading ' + dname + '.'); }
        setTimeout(function () { location.assign(dv); }, 700);   // misma pestaña, como open_niif
        return tr('Abro ' + dname + '.', 'Opening ' + dname + '.');
      }
      case 'show_main': s.show('main'); return tr('Listo, estás en Nueva tarea.', 'Done, you are on New homework.');
      case 'open_pdf': { var r = s.lastResult(); if (r && r.pdfUrl) { var w = window.open(r.pdfUrl, '_blank'); if (w) try { w.opener = null; } catch (e) { } return !w ? tr('Toca “Descargar PDF” para abrirlo.', 'Tap “Download PDF” to open it.') : tr('Abrí el PDF en otra pestaña.', 'Opened the PDF in a new tab.'); } return tr('Todavía no hay un PDF en esta sesión. Di “mis tareas” para ver los anteriores.', 'No PDF in this session yet. Say “my homework” to see earlier ones.'); }
      case 'generate': {
        if (!s.prompt().trim()) { pending = 'prompt'; return tr('Primero necesito el prompt. Dímelo o escríbelo y luego di “genera”.', 'I need the prompt first. Say or type it, then say “generate”.'); }
        var m = s.meter();
        if (m.remaining <= 0 && !m.ownKey) {
          s.show('cap');
          if (m.cap < (m.max || 200)) { pendingOffer = { type: 'request_more' }; return tr('Ya usaste tus ' + m.cap + ' tareas. ¿Agrego 10 más?', 'You used your ' + m.cap + ' homework. Shall I add 10 more?'); }
          return tr('Llegaste al límite de ' + (m.max || 200) + ' tareas gratis. Conecta tu propia clave de xAI en la pantalla que abrí.', 'You reached the limit of ' + (m.max || 200) + ' free homework. Connect your own xAI key on the screen I opened.');
        }
        guide.step = guide.step ? 'done' : guide.step;
        if (ctx && ctx.wait) { return { async: generateAndWait(s) }; }
        agentGenerated = true; s.generate();
        setTimeout(function () { if (window.LEAgent) window.LEAgent.close(); }, 1600);
        return tr('Generando tu tarea' + (s.files().length ? ' con ' + s.files().length + ' archivo(s)' : '') + '. Te aviso cuando el PDF esté listo.', 'Generating your homework' + (s.files().length ? ' with ' + s.files().length + ' file(s)' : '') + '. I will tell you when the PDF is ready.');
      }
      case 'share': {
        var lr = s.lastResult();
        if (lr && lr.waUrl) { var ww = window.open(lr.waUrl, '_blank'); if (ww) try { ww.opener = null; } catch (e) { } if (!ww) { s.show('result'); return tr('Toca “Compartir por WhatsApp” en pantalla.', 'Tap “Share to WhatsApp” on screen.'); } return tr('Abrí WhatsApp con el enlace del PDF.', 'Opened WhatsApp with the PDF link.'); }
        return { async: s.listItems().then(function (items) { s.renderList(items); return items.length ? tr('Abrí Mis tareas: toca “Compartir por WhatsApp” en la tarea que quieras.', 'Opened My homework: tap “Share to WhatsApp” on the one you want.') : tr('Aún no hay tareas para compartir. Genera una primero.', 'No homework to share yet. Generate one first.'); }) };
      }
      case 'show_meter': return { async: s.api('meter', { browserId: s.browserId(), studentKey: s.studentKey ? s.studentKey() : '' }).then(function (res) {
        s.reloadMeter(); var m2 = (res && res.meter) || s.meter();
        if (s.hasOwnKey()) return tr('Usas tu propia clave: sin límite de la app. Llevas ' + m2.used + ' de las 10 gratis.', 'You are on your own key: no app limit. ' + m2.used + ' of the 10 free used.');
        if (m2.perStudent) return tr('Te quedan ' + m2.remaining + ' de 10 tareas gratis con este nombre o matrícula, en cualquier navegador.', 'You have ' + m2.remaining + ' of 10 free homework left for this name or student ID, on any browser.');
        return tr('Te quedan ' + m2.remaining + ' de 10 tareas gratis en este navegador.', 'You have ' + m2.remaining + ' of 10 free homework left in this browser.');
      }) };
      case 'connect_key': s.show('cap'); setTimeout(function () { var k = document.getElementById('userKey'); if (k) k.focus(); }, 300);
        return tr('Pega tu clave de xAI en el campo “Conectar tu propio agente” y toca Conectar. No la escribas aquí: se queda solo en este navegador.', 'Paste your xAI key into “Connect your own agent” and tap Connect. Do not type it here: it stays in this browser only.');
      case 'remove_key': s.setOwnKey(''); return tr('Quité tu clave de este navegador.', 'Removed your key from this browser.');
      case 'mute': { var mb = document.querySelector('.lea-mute'); var isM = mb && mb.getAttribute('aria-pressed') === 'true'; if (mb && isM !== !!v) mb.click(); return v ? tr('Voz apagada.', 'Voice off.') : tr('Voz encendida.', 'Voice on.'); }
      case 'close_panel': setTimeout(function () { if (window.LEAgent) window.LEAgent.close(); }, 900); return tr('Cierro el panel.', 'Closing the panel.');
      case 'status': return { async: s.api('bootstrap', {}).then(function (r) {
        var b = (r && r.bootstrap) || {}, m3 = s.meter();
        return tr('Configuración: idioma español, paleta ' + s.activePalette().name + ', nombre ' + (s.name() || 'anónimo') + ', ' + s.files().length + ' archivo(s), ' + m3.used + '/' + (b.cap || 10) + ' tareas gratis' + (m3.ownKey ? ', con tu clave' : '') + '.',
          'Settings: language English, palette ' + s.activePalette().name + ', name ' + (s.name() || 'anonymous') + ', ' + s.files().length + ' file(s), ' + m3.used + '/' + (b.cap || 10) + ' free homework' + (m3.ownKey ? ', on your key' : '') + '.');
      }) };
      case 'help': return String(v || '') || helpOverview();
      case 'remove_file': {
        var n = s.removeFile ? s.removeFile(String(v || '')) : 0;
        return n ? tr('Quité ' + n + ' archivo(s).', 'Removed ' + n + ' file(s).') : tr('No encontré ese archivo.', 'I did not find that file.');
      }
      case 'paste_files': return { async: (s.pasteFromClipboard ? s.pasteFromClipboard() : Promise.resolve({ added: 0 })).then(function (r) {
        if (r && r.added) { if (guide.step === 'file') guide.step = 'confirm'; return tr('Pegé ' + r.added + ' elemento(s) en la tarea.', 'Pasted ' + r.added + ' item(s) into the homework.'); }
        if (r && r.dup) return tr('Ya estaba adjunto.', 'Already attached.');
        return tr('No encontré nada para pegar. Copia un archivo, una imagen o una tabla y vuelve a decir “pega”.', 'I found nothing to paste. Copy a file, an image or a table and say “paste” again.');
      }) };
      case 'request_more': return { async: s.requestMore(v || 'Panel').then(function (r) {
        var msg = s.requestMoreMsg(r);
        if (r && r.status === 'limit') { s.show('cap'); msg += ' ' + tr('Abrí la pantalla para conectar tu propia clave.', 'I opened the screen to connect your own key.'); }
        pendingOffer = null;
        return msg;
      }) };
      case 'request_status': return { async: s.requestStatus().then(function (r) {
        if (!r || r.status === 'none') return tr('Todavía no has pedido más. Tienes ' + r.cap + ' tareas en total y llevas ' + r.used + '.', 'You have not asked for more yet. You have ' + r.cap + ' in total and used ' + r.used + '.');
        return tr('Tu último pedido quedó como “' + r.status + '”. Tu cupo es ' + r.cap + ', llevas ' + r.used + ' y te quedan ' + r.remaining + '.', 'Your last request is “' + r.status + '”. Your cap is ' + r.cap + ', you used ' + r.used + ' and have ' + r.remaining + ' left.');
      }) };
      case 'attach_file': {
        var q = String(v || '').trim();
        if (!q) return { async: Promise.resolve({ msg: tr('¿Qué archivo adjunto? Dime el nombre o pega un enlace de Drive o web.', 'Which file shall I attach? Tell me its name or paste a Drive or web link.'), halt: true }) };
        var pr = /^https?:\/\//i.test(q) ? s.attachUrl(q) : s.attachByName(q);
        return { async: pr.then(function (r) {
          if (r.status === 'already') return tr('“' + r.name + '” ya está adjunto; lo uso.', '“' + r.name + '” is already attached; I will use it.');
          if (r.status === 'source') return tr('Adjunté “' + r.name + '” de tus tareas anteriores.', 'I attached “' + r.name + '” from your earlier homework.');
          if (r.status === 'url') return tr('Descargué y adjunté “' + r.name + '”.', 'I downloaded and attached “' + r.name + '”.');
          if (r.status === 'picker') return { msg: tr('No encontré ese archivo entre tus tareas anteriores. Abrí el selector: elige ' + r.name + '.', 'I did not find that file among your earlier homework. I opened the picker: choose ' + r.name + '.'), halt: true };
          return { msg: urlErrMsg(r.error), halt: true };
        }) };
      }
      case 'stop_speech': if (window.SIAVoice) SIAVoice.stop(); return '';
      case 'apply_proposal': { s.setPrompt(String(v || '')); guide.step = guide.step ? 'done' : guide.step; pendingOffer = null; return doAction({ type: 'generate' }, ctx); }
      case 'apply_prompt': { s.setPrompt(String(v || '')); pendingOffer = null; return tr('Listo, actualicé el prompt. ¿Genero la tarea?', 'Done, I updated the prompt. Shall I generate the homework?'); }
      case 'suggest_off': try { localStorage.setItem('sia-suggest-off', '1'); } catch (e) { } return tr('Listo, no te haré más sugerencias. Di “activa los avisos” para volver a verlas.', 'Done, no more suggestions. Say “turn suggestions on” to see them again.');
      case 'suggest_on': try { localStorage.removeItem('sia-suggest-off'); } catch (e) { } return tr('Listo, vuelvo a darte sugerencias.', 'Done, suggestions are back on.');
      case 'import_students':
      case 'open_admin': s.openAdmin(); return tr('Abrí el directorio. Si te pide la clave de admin, escríbela en ese campo (no aquí).', 'I opened the directory. If it asks for the admin key, type it in that field (not here).');
      case 'choose_voice': return startGuide('voice');
      case 'choose_text': return startGuide('text');
      default: return '';

    }
  }

  /* ---------------------------------------------------------------- local parser: es-MX + English, flexible phrasing */
  /* Local parser: ONLY exact short commands (and deterministic attach-by-name/URL). Everything else goes to Grok with history + state. */
  var YES = /^(si|sí|yes|ok|okay|dale|va|sale|hazlo|hazlo tu|hazlo tú|por favor|porfa|please|do it|go ahead|claro|adelante|si porfa|si por favor|abrelo|abrela|si abrelo|si abrela|si claro|si dale|si quiero|quiero|aja|simon|por supuesto|claro que si|si eso|eso|ok dale|si por favor abrelo)$/;
  var DISMISS = /^(no|nel|luego|ahora no|not now|no thanks|no gracias|despues|later|dejarla asi|keep mine|mejor no|no quiero|no por ahora|no hace falta)$/;
  // "normas NIIF", "NIIF", "abre las normas", "IFRS standards", "NIIF 16", "NIC 40" -> the norms page (optional code = search)
  var NIIF_CMD = /^(?:(?:abre|abrir|ver|muestra|muestrame|ensename|open|show)(?: me)? )?(?:las |los |the )?(?:normas (?:niif|ifrs|internacionales)|normas niif ifrs|(niif|ifrs|nic|ias)(?: standards)?|normas|ifrs standards)(?: (s ?[12]|\d{1,2}))?$/;
  // "leyes del contador", "LISR", "abre la LIVA", "abre el artículo 27 de la LISR" -> the laws pages (an exact command; questions go to Grok with the law context)
  var LEY_OPEN = /^(?:abre|abrir|ver|muestra|muestrame|ensename|llevame a|ve a|ir a|open|show|go to)(?: me)? /;
  var LEY_BARE = /^(?:las |los |la |el |the )?(?:leyes(?: del contador| y normas| fiscales)?|leyes de contaduria|lisr|isr|liva|iva|lieps|ieps|ley del (?:isr|iva|ieps)|ley del impuesto (?:sobre la renta|al valor agregado)|ley del impuesto especial sobre produccion y servicios|accountant laws|tax laws|laws)$/;
  function leyCmd(f, t) {
    var L2 = window.SIALeyes; if (!L2) return null;
    var open = LEY_OPEN.test(f), body = f.replace(LEY_OPEN, '');
    if (!open && !LEY_BARE.test(body)) return null;
    if (!open && /^(?:iva|isr|ieps)$/.test(body)) return null;   // a lone “IVA” may be a question or a prompt fragment
    var d = L2.detect(body);
    if (open && d.arts.length && d.laws.length && /^(?:el )?(?:articulo|art\.?|article)\b/.test(body)) return [{ type: 'open_ley', value: d.laws[0] + '#a' + d.arts[0] }];
    if (LEY_BARE.test(body)) return [{ type: 'open_ley', value: d.laws.length ? d.laws[0] : '' }];
    if (open && d.laws.length && !d.arts.length && /^(?:la |el |the )?(?:ley|lisr|isr|liva|iva|lieps|ieps)/.test(body) && body.split(' ').length <= 8) return [{ type: 'open_ley', value: d.laws[0] }];
    return null;
  }
  // after an answer about a document: offer to open it at that section/article ("yes" runs the action); returns the reply with the question, or null
  function leyesOffer(j, acts, prefix) {
    var c = j && j._leyes; if (!c || !c.offer || j.offer_action || (acts && acts.length) || !prefix) return null;
    pendingOffer = { type: c.offer.type || 'open_ley', value: c.offer.value };
    if (/\?\s*$/.test(prefix)) return null;
    return prefix + ' ' + (c.offer.ask || tr('¿Quieres que lo abra?', 'Want me to open it?'));
  }
  // the agent call, enriched with the retrieved document context (state.leyes / state.docs go first: the backend keeps the first 7,500 characters of state)
  function withLeyes(text, payload) {
    var D2 = window.SIADocs; if (!D2) return Promise.resolve({ payload: payload, c: null });
    return D2.panelContext(text, L(), 4300).catch(function () { return null; }).then(function (c) {
      if (c && c.stateKeys) {
        payload.state = Object.assign({}, c.stateKeys, payload.state || {});
        payload.leyes = { docs: c.docs, laws: c.laws || [], articles: (c.arts || []).map(function (x) { return x.law + ':' + x.id; }) };
      }
      return { payload: payload, c: c };
    });
  }
  // a vague question gets one short clarifying question; the catalogue is answered locally (0 tokens)
  function localReply(w) { var c = w && w.c; return c && (c.clarify || c.direct) ? { ok: true, reply: c.clarify ? c.clarify.question : c.direct, actions: [], _leyes: c } : null; }
  // pending clarification: the next message picks one of the options; returns { ask, reply } (reply = answer on the spot)
  function clarifyStep(text) {
    var D2 = window.SIADocs, rc = D2 ? D2.resolveClarify(text) : null;
    if (!rc) return { ask: text };
    if (rc.cancel) return { ask: text, reply: tr('De acuerdo, aquí estoy cuando quieras.', 'All right, I am here when you want.') };
    if (rc.again) return { ask: text, reply: rc.again };
    return { ask: rc.text || text, resolved: true };
  }
  // backend down or limit reached: answer from the loaded text of the documents (0 tokens), always in Spanish unless the UI is English
  function leyesLocal(text) {
    var D2 = window.SIADocs; if (!D2) return Promise.resolve(null);
    return D2.fallbackAnswer(text, L()).then(function (a) {
      if (!a) return null;
      return D2.panelContext(text, L(), 3000).catch(function () { return null; }).then(function (c) {
        if (c && c.offer) { pendingOffer = { type: c.offer.type || 'open_ley', value: c.offer.value }; a += ' ' + (c.offer.ask || tr('¿Quieres que lo abra?', 'Want me to open it?')); }
        return a;
      });
    }).catch(function () { return null; });
  }
  function localParse(raw) {
    var t = String(raw || '').trim(), f = fold(t).replace(/[.!¡¿?]+/g, '').trim();
    if (/\bxai-[A-Za-z0-9]{10,}/.test(t)) return [{ type: 'connect_key' }];   // never echo or forward a pasted key
    if (/^(prefiero (la )?voz|quiero (la )?voz|usar voz|con voz|modo voz|voz|voice|i want voice|use voice|voice mode)$/.test(f)) return [{ type: 'choose_voice' }];
    if (/^(prefiero (el )?texto|prefiero escribir|quiero (el )?texto|usar texto|solo texto|nada mas texto|sin voz|modo texto|texto|text|text only|i want text|no voice|escribir)$/.test(f)) return [{ type: 'choose_text' }];
    if (pendingOffer && YES.test(f)) { var act = pendingOffer; pendingOffer = null; return [act]; }
    if (pendingOffer && DISMISS.test(f)) { pendingOffer = null; return [{ type: 'help', value: tr('De acuerdo, aquí estoy cuando quieras.', 'All right, I am here when you want.') }]; }
    if (/^(no mas avisos|no mas sugerencias|desactiva los avisos|no more suggestions|turn suggestions off)$/.test(f)) return [{ type: 'suggest_off' }];
    if (/^(activa los avisos|activa las sugerencias|turn suggestions on)$/.test(f)) return [{ type: 'suggest_on' }];
    if (pending === 'prompt' && !/^(cancela|cancel|olvidalo|never mind)$/.test(f)) { pending = null; if (f.split(' ').length >= 2) return [{ type: 'set_prompt', value: t }]; }
    pending = null;
    if (/^(cierra|cierra el panel|cerrar|close|close the panel)$/.test(f)) return [{ type: 'close_panel' }];
    if (/^(silencio|callate|calla|deja de hablar|stop|be quiet|shut up)$/.test(f)) return [{ type: 'stop_speech' }];
    if (/^(mis tareas|ver mis tareas|my homework)$/.test(f)) return [{ type: 'open_list' }];
    var nf = window.SIADocs ? SIADocs.normalize(t) : f;   // misma normalización para voz y texto (siglas deletreadas, números con palabras, faltas)
    var lc = leyCmd(f, t) || (nf !== f ? leyCmd(nf, t) : null); if (lc) return lc;
    var dcm = window.SIADocs ? SIADocs.openCmd(nf) : null; if (dcm) return [dcm];
    var nm = NIIF_CMD.exec(f) || NIIF_CMD.exec(nf.replace(/^((?:abre |abrir |ver |muestra |muestrame |ensename )?)(?:las |los )?nif( |$)/, '$1niif$2')); if (nm) return [{ type: 'open_niif', value: nm[2] ? ((/^(nic|ias)$/.test(nm[1]) ? 'NIC ' : 'NIIF ') + nm[2].replace(/\s+/g, '').toUpperCase()) : '' }];
    if (/^(nueva tarea|new homework)$/.test(f)) return [{ type: 'show_main' }];
    if (/^(pega|pegar|paste|pegalo|pega el archivo|pega la captura|paste it)$/.test(f)) return [{ type: 'paste_files' }];
    if (/^(sube archivos?|subir archivos?|elegir archivo|elige archivo|choose file|upload( a)? file)$/.test(f)) return [{ type: 'open_file_picker' }];
    if (/^(genera|generar|genera la tarea|generala|generate)$/.test(f)) return [{ type: 'generate' }];
    if (/^(abre el pdf|abrir pdf|abre pdf|ver pdf|open pdf|open the pdf)$/.test(f)) return [{ type: 'open_pdf' }];
    if (/^(comparte|compartir|whatsapp|mandalo por whatsapp|mandala por whatsapp|share)$/.test(f)) return [{ type: 'share' }];
    if (/^(quita (todos )?los archivos|borra los archivos|quitar todos|clear files)$/.test(f)) return [{ type: 'clear_files' }];
    if (/^(espanol|en espanol|cambia a espanol)$/.test(f)) return [{ type: 'set_language', value: 'es' }];
    if (/^(english|in english|cambia a ingles|switch to english)$/.test(f)) return [{ type: 'set_language', value: 'en' }];
    if (/^(lista de comandos|comandos|list commands|commands|ayuda|ayudame|necesito ayuda|help|help me)$/.test(f.replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim())) return [{ type: 'help' }];
    // attach by URL (Drive / web) or by explicit file name; anything chained goes to Grok
    var CHAIN = /(,| y (haz|genera|crea|elabora|mand|compart|envia|hazla|hazlo)|\bthen\b|\band (make|generate|send|share|create))/i;
    var um = /(https?:\/\/\S+)/i.exec(t);
    if (um && /^(adjunta|adjuntar|sube|subir|usa|usar|descarga|agrega|carga|attach|upload|use|download|add|load|fetch)\b/.test(f) && !CHAIN.test(t.replace(um[1], ''))) return [{ type: 'attach_file', value: um[1].replace(/[.,;)]+$/, '') }];
    var nmAtt = /^(?:por favor |please )?(?:sube|subir|adjunta|adjuntar|agrega|carga|attach|upload|add)\s+(?:el |la |mi |the |my )?(?:archivo|file|documento|document)\s+["“']?(.+?)["”']?\s*$/i.exec(t);
    if (nmAtt && !CHAIN.test(t)) return [{ type: 'attach_file', value: stripLead(nmAtt[1]) }];
    return null;
  }

  /* ---------------------------------------------------------------- "¿Qué significa Ix Ajaw?": answered in the page (0 tokens), with sources */
  var IX_NAME = /\b(ix ?-? ?a[jh]a[uw]|ixajaw|ixahau|tu nombre|your name|te llamas|you are called|you re called|youre called|named)\b/;
  var IX_ASK = /(signific|quiere decir|mean|etimolog|etymolog|origen|origin|de donde viene|where does|traduc|translat|pronunci|pronounc|como se dice|how do you say|how do i say|por que te llamas|why are you|(que es|what is|what s) (el nombre |the name )?(ix ?-? ?a[jh]a[uw]|ixajaw|ixahau))/;
  function isIxNameQ(raw) {
    // "Ix Ajaw, ¿qué significa IVA?": a leading vocative is not a question about the name
    var f = fold(String(raw || '').replace(/^\s*(?:(?:hola|hi|hey|oye|oiga)\s*,?\s*)?ix\s*a[jh]a[uw]\s*[,:!]\s*/i, ''));
    return f.length > 0 && f.length <= 160 && IX_NAME.test(f) && IX_ASK.test(f);
  }
  function ixLang(raw) {
    var f = ' ' + fold(raw) + ' ';
    var es = /\s(que|significa|signific\w*|quiere|nombre|origen|etimologia|pronuncia|por|llamas|tu|de|como|se)\s/.test(f);
    var en = /\s(what|does|mean|meaning|your|name|where|origin|etymology|pronounce|why|called|how|is)\s/.test(f);
    return en && !es ? 'en' : (es ? 'es' : L());
  }
  var IXA = {
    es: {
      lead: 'Ix Ajaw significa «Princesa Maya».',
      paras: [
        'Ese es el nombre que se eligió para mí: Ix Ajaw, la Princesa Maya. Se dice «ish ajáu», con la j suave, como una h aspirada (AFI [iʃ aˈhaw]).',
        'Etimología y origen, según los diccionarios y estudios mayas:',
        '• Ix: es el prefijo femenino maya y significa «señora» o «mujer». Los escribas lo escribían i-xi o con el glifo de una cabeza de mujer, y sigue vivo como x- en el maya yucateco de hoy (Boot 2009, p. 79; Kettunen y Helmke 2020; Wagner 2003).',
        '• Ajaw: significa «señor, gobernante, rey». Es uno de los títulos más antiguos de la escritura maya: ya aparece en San Bartolo hacia 300–200 a. C. Su glifo nace de la banda real de papel blanco (sakhuun) que se ceñían los reyes. Ahau es la grafía colonial de la misma palabra (Boot 2009, p. 13; Kettunen y Helmke 2020; Stuart 2015).',
        '• Ix ajaw, literalmente «Señora Señor»: los escribas del periodo Clásico (c. 250–900 d. C.) usaban este título para las mujeres de la realeza, por ejemplo en el vaso K4996 y en un panel de La Corona (Boot 2009, p. 79). Hubo reinas poderosas: la Señora Seis Cielo, llegada de Dos Pilas, gobernó Naranjo de 682 a 693 y después como regente, y la Señora K\'abel reinó en El Perú-Waka\' de 672 a 692.',
        '• Diccionarios coloniales: los diccionarios de Motul y de San Francisco (maya yucateco, siglo XVI) traducen ix ahau como «reina» y ahau como «rey» (concordancia de Bolles, FAMSI).',
        '• Calendario: Ajaw es también el día 20 del calendario sagrado de 260 días (tzolk\'in), el día con que cerraba cada k\'atun; a menudo se le asocia con el sol.',
        'Para ser precisa: la traducción literal de ix ajaw es «señora noble» o «señora gobernante», y «reina» cuando gobernó; al heredero joven se le decía ch\'ok ajaw, «joven señor». «Princesa Maya» es el sentido que se eligió para mi nombre: una mujer maya de linaje real.'
      ],
      src: 'Fuentes:'
    },
    en: {
      lead: 'Ix Ajaw means “Mayan Princess” (Princesa Maya).',
      paras: [
        'That is the name chosen for me: Ix Ajaw, the Mayan Princess. Say it “eesh ah-HOW”: the x sounds like sh and the j like an h (IPA [iʃ aˈhaw]).',
        'Etymology and origin, from Maya dictionaries and studies:',
        '• Ix: the Maya feminine prefix, meaning “lady” or “woman”. Scribes wrote it i-xi or with a woman’s-head glyph, and it lives on as x- in modern Yucatec Maya (Boot 2009, p. 79; Kettunen & Helmke 2020; Wagner 2003).',
        '• Ajaw: means “lord, ruler, king”. It is one of the oldest titles in Maya writing, already found at San Bartolo around 300–200 BCE. Its glyph comes from the white paper royal headband (sakhuun) that kings wore. Ahau is the colonial spelling of the same word (Boot 2009, p. 13; Kettunen & Helmke 2020; Stuart 2015).',
        '• Ix ajaw, literally “Lady Lord”: Classic-period scribes (c. 250–900 CE) used this title for royal women, for example on vase K4996 and a La Corona panel (Boot 2009, p. 79). Powerful queens bore it: Lady Six Sky, who came from Dos Pilas, ruled Naranjo from 682 to 693 and then as regent, and Lady K’abel reigned at El Perú-Waka’ from 672 to 692.',
        '• Colonial dictionaries: the Motul and San Francisco dictionaries (16th-century Yucatec Maya) translate ix ahau as reina, “queen”, and ahau as rey, “king” (Bolles concordance, FAMSI).',
        '• Calendar: Ajaw is also the 20th day of the 260-day sacred calendar (tzolk’in), the day that closed each k’atun; it is often associated with the sun.',
        'To be precise: the literal translation of ix ajaw is “noble lady” or “lady ruler”, and “queen” when she governed; a young heir was called ch’ok ajaw, “young lord”. “Mayan Princess” is the meaning chosen for my name: a Maya woman of royal lineage.'
      ],
      src: 'Sources:'
    }
  };
  var IXA_SOURCES = [
    ['Boot 2009, Classic Maya vocabulary (pp. 13, 79, 81, 119)', 'https://www.mesoweb.com/resources/vocabulary/Vocabulary-2009.01.pdf'],
    ['Kettunen & Helmke 2020, Introduction to Maya Hieroglyphs', 'https://wayeb.org/download/Kettunen_Helmke_2020_Introduction_to_Maya_Hieroglyphs_17th_ed.pdf'],
    ['Wagner 2003, Wayeb Note 5 (ix / ixik)', 'https://www.wayeb.org/notes/wayeb_notes0005.pdf'],
    ['Bolles, Motul & San Francisco: ix ahau', 'https://www.famsi.org/reports/96072/i/ix_hutul.htm'],
    ['Bolles, Motul & San Francisco: ahau', 'https://www.famsi.org/reports/96072/a/aha_ahz.htm'],
    ['Bíró & Mathews, Maya female names', 'https://www.famsi.org/whos_who/maya_names_female.htm'],
    ['Stuart 2015, The royal headband (AJAW)', 'https://mayadecipherment.com/2015/01/26/the-royal-headband-a-pan-mesoamerican-hieroglyph-for-ruler/'],
    ['Lady Six Sky (Wikipedia)', 'https://en.wikipedia.org/wiki/Lady_Six_Sky'],
    ['Lady K’abel (Wikipedia)', 'https://en.wikipedia.org/wiki/Lady_K%27abel']
  ];
  function ixAjawText(lang) {
    var c = IXA[lang === 'en' ? 'en' : 'es'];
    return [c.lead].concat(c.paras).join('\n') + '\n' + c.src + '\n' + IXA_SOURCES.map(function (s) { return '- ' + s[0] + ': ' + s[1]; }).join('\n');
  }
  function sayIxAjaw(raw) {
    var lang = ixLang(raw), c = IXA[lang], log = logEl();
    if (log) {
      var d = document.createElement('div'); d.className = 'lea-msg lea-a sia-ix'; d.setAttribute('data-who', 'a'); d.setAttribute('data-cmd', 'sia'); d.setAttribute('data-ix', lang);
      var h = document.createElement('p'); h.className = 'sia-ix-lead'; h.textContent = c.lead; d.appendChild(h);
      c.paras.forEach(function (t) { var p = document.createElement('p'); p.textContent = t; d.appendChild(p); });
      var sh = document.createElement('p'); sh.className = 'sia-ix-src'; sh.textContent = c.src; d.appendChild(sh);
      var ul = document.createElement('ul'); ul.className = 'sia-ix-list';
      IXA_SOURCES.forEach(function (s) { var li = document.createElement('li'); var a = document.createElement('a'); a.href = s[1]; a.target = '_blank'; a.rel = 'noopener'; a.textContent = s[0]; li.appendChild(a); ul.appendChild(li); });
      d.appendChild(ul); log.appendChild(d);
      try { d.scrollIntoView({ block: 'start' }); } catch (e) { log.scrollTop = log.scrollHeight; }
    }
    var spoken = [c.lead].concat(c.paras).join(' ').replace(/•\s*/g, '').replace(/\s*\((AFI|IPA) \[[^\]]*\]\)/g, '');
    pushHist('assistant', spoken);
    window.dispatchEvent(new CustomEvent('sia:reply', { detail: { text: spoken, source: 'local', actions: ['ix_name'] } }));
    return speak(spoken, { lang: lang });
  }

  /* ---------------------------------------------------------------- run actions, build the agent.js reply */
  function runActions(list, prefix) {
    var parts = prefix ? [prefix] : [];
    list = list || [];
    return new Promise(function (resolve) {
      var i = 0;
      function finish() { resolve(parts.filter(Boolean).join(' ')); }
      function next() {
        if (i >= list.length) return finish();
        var a = list[i++], r;
        var ctx = { wait: i < list.length };   // chained steps after this one: generate waits for the PDF
        try { r = doAction(a, ctx); } catch (e) { r = tr('No pude hacer eso.', 'I could not do that.'); }
        if (prefix && QUIET[a.type] && typeof r === 'string') r = '';   // Grok already said it
        if (r && r.async) {
          r.async.catch(function () { return tr('El servidor no respondió.', 'The server did not answer.'); }).then(function (x) {
            var halt = false;
            if (x && typeof x === 'object') { halt = !!x.halt; x = x.msg; }
            if (x) parts.push(x);
            if (halt) return finish();
            next();
          });
        } else { if (r) parts.push(r); next(); }
      }
      next();
    });
  }
  function respond(obj) { return new Response(JSON.stringify(obj), { status: 200, headers: { 'Content-Type': 'application/json' } }); }
  function snapshot() {
    var s = SIA();
    return { view: s.view(), lang: L(), name: s.name(), prompt: s.prompt().slice(0, 400), files: s.files(),
      filesInfo: s.fileInfo(), palette: s.activePalette(),
      palettes: s.palettes().map(function (p) { return { id: p.id, name: p.name }; }), meter: s.meter(), hasResult: !!s.lastResult(),
      guide: { step: guide.step, mode: guide.mode }, homework: s.homework() };
  }
  function handle(req) {
    var text = String(req && req.text || '');
    if (!SIA()) return Promise.resolve(respond({ ok: false, error: 'app_not_ready' }));
    if (isIxNameQ(text)) return Promise.resolve(respond({ ok: true, reply: ixAjawText(ixLang(text)), tokens_used: 0, tokens_left: BIG, cap: BIG, source: 'local' }));
    var cs = clarifyStep(text), ask = cs.ask;
    if (cs.reply) return Promise.resolve(respond({ ok: true, reply: cs.reply, tokens_used: 0, tokens_left: BIG, cap: BIG, source: 'local' }));
    var acts = null;
    try { acts = cs.resolved ? null : localParse(text); } catch (e) { acts = null; }
    if (acts) {   // synchronous first step (inside the user's gesture, so the file picker / WhatsApp may open)
      return runActions(acts).then(function (out) {
        return respond({ ok: true, reply: out || helpOverview(), tokens_used: 0, tokens_left: BIG, cap: BIG, source: 'local' });
      });
    }
    // Grok through the backend
    var s = SIA();
    return withLeyes(ask, { text: (window.SIADocs ? SIADocs.condense(ask, 800) : ask.slice(0, 800)), lang: L(), browserId: s.browserId(), state: snapshot(), history: history.slice(-10) }).then(function (w) {
      return localReply(w) || s.api('agent', w.payload).then(function (j) { j._leyes = w.c; return j; });
    }).then(function (j) {
      var acts2 = Array.isArray(j.actions) ? j.actions : [];
      if (j.offer_action) pendingOffer = { type: j.offer_action, value: j.offer_value };
      var prefix = cleanOut(String(j.reply || ''));
      var lo = leyesOffer(j, acts2, prefix); if (lo) prefix = cleanOut(lo);
      if (j.offer_action && prefix && prefix.indexOf('quieres que lo haga') < 0 && prefix.toLowerCase().indexOf('want me to') < 0) {
        prefix += ' ' + tr('¿Quieres que lo haga por ti?', 'Want me to do it for you?');
      }
      return runActions(acts2, prefix).then(function (out) {
        var used = Number(j.usage && j.usage.total) || 0;
        return respond({ ok: true, reply: cleanOut(out || helpOverview()), tokens_used: used, tokens_left: BIG, cap: BIG, source: 'grok' });
      });
    }).catch(function (e) {
      return leyesLocal(ask).then(function (la) {
        if (la) return respond({ ok: true, reply: la, tokens_used: 0, tokens_left: BIG, cap: BIG, source: 'local-leyes' });
        return handleFail(text, e);
      });
    });
  }
  function handleFail(text, e) {
    {
      var h = helpFor(fold(text));
      if (h) {
        var offer = offerFor(fold(text));
        if (offer) { pendingOffer = offer; h += ' ' + tr('¿Quieres que lo haga por ti?', 'Want me to do it for you?'); }
        return respond({ ok: true, reply: h, tokens_used: 0, tokens_left: BIG, cap: BIG, source: 'fallback' });
      }
      return respond({ ok: true, reply: tr('No entendí eso. ', 'I did not get that. ') + helpOverview(), tokens_used: 0, tokens_left: BIG, cap: BIG, source: 'fallback', error: String(e && e.message || e) });
    }
  }
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (url === BRIDGE) {
      var body = {}; try { body = JSON.parse((init && init.body) || '{}'); } catch (e) { body = {}; }
      return handle(body);
    }
    return nativeFetch(input, init);
  };
  window.SIAAgent = { ixNameQ: function (t) { return isIxNameQ(t) ? ixLang(t) : ''; }, parse: localParse, parsePaletteSpec: parsePaletteSpec, help: helpFor, run: function (t) { return handle({ text: t }).then(function (r) { return r.json(); }); } };

  /* ---------------------------------------------------------------- panel meter = 10 free homework per browser */
  var meterState = null;
  function meterText() {
    if (!meterState) return null;
    if (meterState.ownKey) return tr('Tu clave · ' + meterState.used + ' / ' + meterState.cap + ' gratis usadas', 'Your key · ' + meterState.used + ' / ' + meterState.cap + ' free used');
    return tr(meterState.used + ' / ' + meterState.cap + ' tareas gratis', meterState.used + ' / ' + meterState.cap + ' free homework');
  }
  function paintMeter() {
    var m = document.querySelector('#lea-root .lea-meter'); if (!m || !meterState) return;
    var mv = m.querySelector('.lea-mv'), ml = m.querySelector('.lea-mleft'), cm = m.querySelector('.lea-capmsg');
    var txt = meterText(); if (mv.textContent !== txt) mv.textContent = txt;
    var dropMeter = document.querySelector('#lea-titledrop .lea-dropmeter');
    if (dropMeter) {
      var leftNow = Math.max(0, meterState.cap - meterState.used);
      var leftBit = meterState.ownKey ? '' : tr('quedan ' + leftNow, leftNow + ' left');
      var line = leftBit ? txt + ' · ' + leftBit : txt;
      if (dropMeter.textContent !== line) dropMeter.textContent = line;
    }
    var tl = tr('Tareas gratis de este navegador; después, tu propia clave', 'Free homework for this browser; then your own key'); if (mv.title !== tl) mv.title = tl;
    var left = Math.max(0, meterState.cap - meterState.used);
    var lt = meterState.ownKey ? '' : tr('quedan ' + left, left + ' left');
    if (ml.textContent !== lt) ml.textContent = lt; if (ml.hidden !== (!lt || meterState.full)) ml.hidden = !lt || meterState.full;
    var ct = tr('Límite alcanzado: conecta tu propia clave', 'Limit reached: connect your own key');
    if (cm.textContent !== ct) cm.textContent = ct; if (cm.hidden !== !meterState.full) cm.hidden = !meterState.full;
    if (m.classList.contains('lea-full') !== meterState.full) m.classList.toggle('lea-full', meterState.full);
    var warn = !meterState.full && !meterState.ownKey && left <= 2; if (m.classList.contains('lea-warn') !== warn) m.classList.toggle('lea-warn', warn);
    if (m.getAttribute('data-sia-left') !== String(left)) m.setAttribute('data-sia-left', String(left));
  }
  window.addEventListener('sia:meter', function (e) {
    meterState = e.detail; paintMeter();
    offerOneLeft(e.detail);
  });
  var mo = null;
  function watchMeter() {
    var m = document.querySelector('#lea-root .lea-meter'); if (!m) return false;
    if (!meterState && SIA()) { var x = SIA().meter(); meterState = { used: x.used, cap: x.cap, remaining: x.remaining, ownKey: x.ownKey, full: x.remaining <= 0 && !x.ownKey }; }
    mo = new MutationObserver(function () { paintMeter(); });
    mo.observe(m, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'hidden', 'title'] });
    paintMeter(); return true;
  }

  /* ---------------------------------------------------------------- drop files on the panel; announce a finished PDF */
  function setTitleDrop(on) {
    var drop = document.getElementById('lea-titledrop');
    var btn = document.querySelector('#lea-root .lea-titlebtn');
    if (!drop || !btn) return;
    drop.hidden = !on;
    btn.setAttribute('aria-expanded', on ? 'true' : 'false');
  }
  function wirePanel() {
    var root = document.getElementById('lea-root'); if (!root) return;
    wireClear(root);
    var titleBtn = root.querySelector('.lea-titlebtn');
    if (titleBtn && !titleBtn.getAttribute('data-wired')) {
      titleBtn.setAttribute('data-wired', '1');
      titleBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        var drop = document.getElementById('lea-titledrop');
        setTitleDrop(!drop || drop.hidden);
      });
    }
    ['dragenter', 'dragover'].forEach(function (ev) { root.addEventListener(ev, function (e) { if (e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') >= 0) { e.preventDefault(); root.classList.add('sia-dropping'); } }); });
    ['dragleave', 'drop'].forEach(function (ev) { root.addEventListener(ev, function () { root.classList.remove('sia-dropping'); }); });
    root.addEventListener('paste', function (e) {
      if (e.target && e.target.closest && e.target.closest('.lea-in')) {
        var dt = e.clipboardData;
        if (dt && dt.files && dt.files.length) { e.preventDefault(); SIA().addFiles(dt.files); onFilesArrived(dt.files.length); }
        return;
      }
      if (e.clipboardData) { e.preventDefault(); SIA().ingestClipboard(e.clipboardData).then(function (r) { if (r && r.added) onFilesArrived(r.added); }); }
    });
    root.addEventListener('drop', function (e) {
      if (!e.dataTransfer || !e.dataTransfer.files || !e.dataTransfer.files.length) return;
      e.preventDefault(); SIA().addFiles(e.dataTransfer.files);
      onFilesArrived(e.dataTransfer.files.length);
    });
    var form = document.getElementById('formError');
    new MutationObserver(function () { if (agentGenerated && !form.hidden && form.textContent) { agentGenerated = false; say(form.textContent); } }).observe(form, { attributes: true, childList: true, characterData: true, subtree: true });
  }
  /* ---- clear the conversation: trash button in the top bar, beside the speaker and X.
     Asks first, then empties the visible log, the panel's saved log (le-agent-log:si-agents),
     the Grok turn history (sia-hist) and the guide state, stops any speech and greets again.
     The pending job (sia-pending-job / ?job=) is NOT chat history and is left alone, so a job still resumes. */
  var TRASH_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/></svg>';
  function clearLabel() { return tr('Borrar conversación', 'Clear conversation'); }
  function wireClear(root) {
    var head = root.querySelector('.lea-head'), mute = root.querySelector('.lea-head .lea-mute');
    if (!head || head.querySelector('.sia-clear')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'lea-ib sia-clear';
    b.innerHTML = TRASH_SVG; b.setAttribute('aria-label', clearLabel()); b.title = clearLabel();
    head.insertBefore(b, mute || head.querySelector('.lea-x'));
    new MutationObserver(function () { b.setAttribute('aria-label', clearLabel()); b.title = clearLabel(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); askClear(root, b); });
  }
  function askClear(root, opener) {
    var panel = root.querySelector('.lea-panel') || root;
    var old = panel.querySelector('.sia-confirm'); if (old) old.remove();
    var wrap = document.createElement('div'); wrap.className = 'sia-confirm';
    wrap.innerHTML = '<div class="sia-confirm-box" role="alertdialog" aria-modal="true" aria-labelledby="sia-confirm-t">' +
      '<p id="sia-confirm-t"></p><div class="sia-confirm-btns">' +
      '<button type="button" class="sia-confirm-no"></button><button type="button" class="sia-confirm-yes"></button></div></div>';
    wrap.querySelector('#sia-confirm-t').textContent = tr('¿Borrar la conversación?', 'Clear the conversation?');
    var no = wrap.querySelector('.sia-confirm-no'), yes = wrap.querySelector('.sia-confirm-yes');
    no.textContent = tr('Cancelar', 'Cancel'); yes.textContent = tr('Borrar', 'Clear');
    function close() { wrap.remove(); document.removeEventListener('keydown', onKey, true); try { opener.focus({ preventScroll: true }); } catch (e) { } }
    function onKey(e) { if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); } }
    no.addEventListener('click', function (e) { e.stopPropagation(); close(); });
    yes.addEventListener('click', function (e) { e.stopPropagation(); close(); clearChat(); });
    wrap.addEventListener('click', function (e) { if (e.target === wrap) { e.stopPropagation(); close(); } });
    document.addEventListener('keydown', onKey, true);
    panel.appendChild(wrap);
    setTimeout(function () { try { no.focus({ preventScroll: true }); } catch (e) { } }, 30);
  }
  function clearChat() {
    if (window.SIAVoice) { try { if (SIAVoice.listening()) SIAVoice.cancelListening(); SIAVoice.stop(); } catch (e) { } }
    try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { }
    var log = logEl(); if (log) { log.innerHTML = ''; log.classList.remove('sia-over'); }
    history = [];
    try {
      ['sia-hist', 'sia-guide-started', 'le-agent-log:si-agents'].forEach(function (k) { sessionStorage.removeItem(k); });
      Object.keys(sessionStorage).forEach(function (k) { if (k.indexOf('le-agent-log:') === 0) sessionStorage.removeItem(k); });
    } catch (e) { }
    pending = null; pendingOffer = null; suggested = {};
    guide.step = ''; guide.mode = window.SIAVoice ? SIAVoice.mode() : '';
    bootGuide();
    window.dispatchEvent(new CustomEvent('sia:chat-cleared'));
  }
  // replies outside a Grok turn (drop, PDF ready, guide): bubble + cloud voice (SIAVoice respects Texto mode and mute)
  function voiceOn() { return !!(window.SIAVoice && SIAVoice.mode() === 'voice' && localStorage.getItem('le-agent-mute') !== '1'); }
  function speak(text, opts) {
    window.dispatchEvent(new CustomEvent('le-agent:say', { detail: { text: text, spoken: voiceOn(), lang: L(), source: 'sia' } }));
    if (!window.SIAVoice) return Promise.resolve(false);
    return SIAVoice.speak(text, opts).then(function (played) {
      // voice mode: after a question, listen again (the student just answers)
      if (played && /\?\s*$/.test(String(text)) && voiceOn() && window.LEAgent && LEAgent.isOpen() && !SIAVoice.listening()) micTurn();
      return played;
    });
  }
  function logEl() { return document.querySelector('#lea-root .lea-log'); }
  function bubble(who, text, extra) {
    var log = logEl(); if (!log) return null;
    var d = document.createElement('div'); d.className = 'lea-msg lea-' + who + (extra && extra.err ? ' lea-err' : ''); d.setAttribute('data-who', who); d.setAttribute('data-cmd', 'sia');
    if (extra && extra.voice) d.setAttribute('data-voice', '1');
    d.textContent = text; log.appendChild(d); log.scrollTop = log.scrollHeight;
    return d;
  }
  function say(text, opts) {
    bubble('a', text, opts); pushHist('assistant', text);
    return speak(text, opts);
  }
  // a reply with buttons: each button runs its data-run text through the same chat turn
  function sayButtons(text, buttons) {
    var log = logEl();
    if (log) {
      var d = document.createElement('div'); d.className = 'lea-msg lea-a'; d.setAttribute('data-who', 'a'); d.setAttribute('data-cmd', 'sia');
      var tx = document.createElement('div'); tx.textContent = text; d.appendChild(tx);
      var o = document.createElement('div'); o.className = 'lea-opts';
      buttons.forEach(function (b) {
        var x = document.createElement('button'); x.type = 'button'; x.setAttribute('data-run', b.run); x.textContent = b.label;
        if (b.ghost) x.className = 'lea-ghost';
        o.appendChild(x);
      });
      d.appendChild(o); log.appendChild(d); log.scrollTop = log.scrollHeight;
    }
    pushHist('assistant', text);
    speak(text);
  }

  /* ---- conversation history (last turns go to Grok with every message) */
  var history = [];
  try { history = JSON.parse(sessionStorage.getItem('sia-hist') || '[]') || []; } catch (e) { history = []; }
  function pushHist(role, text) {
    text = String(text || '').trim(); if (!text) return;
    history.push({ role: role, text: text.slice(0, 500) }); history = history.slice(-20);
    try { sessionStorage.setItem('sia-hist', JSON.stringify(history)); } catch (e) { }
  }
  function errText(e) {
    var m = String(e && e.message || e || '');
    if (/agent_daily_limit/.test(m)) return tr('Hoy ya usaste todas las respuestas del asistente en este navegador. Vuelve mañana o conecta tu propia clave.', 'You used all assistant replies for today in this browser. Come back tomorrow or connect your own key.');
    if (/Failed to fetch|NetworkError|network|Load failed|timeout/i.test(m)) return tr('No pude conectar con el servidor. Revisa tu internet e inténtalo otra vez.', 'I could not reach the server. Check your internet and try again.');
    return tr('Tuve un problema para responder (' + m.slice(0, 60) + '). Inténtalo otra vez en un momento.', 'I had a problem answering (' + m.slice(0, 60) + '). Please try again in a moment.');
  }
  var QUIET = { set_name: 1, set_prompt: 1, set_language: 1, choose_voice: 0, choose_text: 0, clear_prompt: 1, stop_speech: 1 };
  var turnBusy = false;
  // one chat turn: typed text, a data-run button or a transcript
  function chatTurn(text, source) {
    text = String(text || '').trim(); if (!text || !SIA()) return Promise.resolve();
    if (window.SIAVoice) SIAVoice.stop();
    bubble('u', text, { voice: source === 'voice' });
    var s = SIA(), hist = history.slice(-10);
    pushHist('user', text);
    if (isIxNameQ(text)) return sayIxAjaw(text);   // meaning of the name Ix Ajaw: sourced answer, 0 tokens
    var cs = clarifyStep(text), ask = cs.ask;
    if (cs.reply) { say(cs.reply); return Promise.resolve(); }
    var acts = null; try { acts = cs.resolved ? null : localParse(text); } catch (e) { acts = null; }
    if (acts) {   // synchronous first step, still inside the user's gesture (file picker / WhatsApp may open)
      return runActions(acts).then(function (out) { if (out) say(out); });
    }
    var wait = bubble('a', tr('Pensando…', 'Thinking…')); if (wait) wait.classList.add('lea-thinking');
    turnBusy = true;
    return withLeyes(ask, { text: (window.SIADocs ? SIADocs.condense(ask, 800) : ask.slice(0, 800)), lang: L(), browserId: s.browserId(), state: snapshot(), history: hist, tts: voiceOn() }).then(function (w) {
      return localReply(w) || s.api('agent', w.payload).then(function (j) { j._leyes = w.c; return j; });
    }).then(function (j) {
      if (wait) wait.remove();
      var acts2 = Array.isArray(j.actions) ? j.actions : [];
      if (j.offer_action) pendingOffer = { type: j.offer_action, value: j.offer_value };
      var prefix = cleanOut(String(j.reply || ''));
      var lo = leyesOffer(j, acts2, prefix); if (lo) prefix = cleanOut(lo);
      if (j.offer_action && prefix && !/\?\s*$/.test(prefix)) prefix += ' ' + tr('¿Quieres que lo haga por ti?', 'Want me to do it for you?');
      return runActions(acts2, prefix).then(function (out) {
        turnBusy = false;
        out = cleanOut(out || prefix || tr('¿Me lo dices de otra forma?', 'Could you say it another way?'));
        bubble('a', out); pushHist('assistant', out);
        window.dispatchEvent(new CustomEvent('sia:reply', { detail: { text: out, source: 'grok', actions: acts2.map(function (a) { return a.type; }) } }));
        return speak(out, { first: j.audio ? { audio: j.audio, mime: j.audioMime, text: j.audioText } : null });
      });
    }).catch(function (e) {
      return leyesLocal(ask).then(function (la) {
        turnBusy = false;
        if (wait) wait.remove();
        if (la) {   // the law question is answered from the loaded text even when the backend is down or the daily limit is reached
          bubble('a', la); pushHist('assistant', la);
          window.dispatchEvent(new CustomEvent('sia:reply', { detail: { text: la, source: 'local-leyes' } }));
          return speak(la);
        }
        var msg = errText(e);
        bubble('a', msg, { err: true });
        window.dispatchEvent(new CustomEvent('sia:reply', { detail: { text: msg, source: 'error', error: String(e && e.message || e) } }));
        speak(msg);
      });
    });
  }
  // voice turn: record -> cloud STT -> transcript bubble -> chatTurn
  function micTurn() {
    if (dict) return;   // v23: the dictation mic is in use
    if (!window.SIAVoice || !SIAVoice.canRecord()) { say(tr('Tu navegador no permite grabar audio. Escribe tu mensaje.', 'Your browser cannot record audio. Please type.')); return; }
    if (SIAVoice.listening()) { SIAVoice.stopListening(); return; }
    SIAVoice.listen().then(function (r) {
      if (r && r.text) return chatTurn(r.text, 'voice');
      if (r && r.error && !/cancelled|already|no_speech|mic_denied/.test(r.error)) bubble('a', tr('No pude transcribir el audio. Inténtalo otra vez o escribe.', 'I could not transcribe the audio. Try again or type.'), { err: true });
      if (r && r.text === '') bubble('a', tr('No te entendí. ¿Me lo repites?', 'I did not catch that. Say it again?'));
    });
  }
  // take over agent.js input: form submit, data-run buttons, mic, "type instead" (capture phase; agent.js stays byte-identical)
  document.addEventListener('submit', function (e) {
    var form = e.target && e.target.closest && e.target.closest('#lea-root .lea-form'); if (!form) return;
    e.preventDefault(); e.stopImmediatePropagation();
    var inp = form.querySelector('.lea-in'); var v = inp ? inp.value : '';
    if (inp) inp.value = '';
    chatTurn(v, 'text');
  }, true);
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target : null; if (!t) return;
    var run = t.closest('#lea-root button[data-run]');
    if (run) { e.preventDefault(); e.stopImmediatePropagation(); chatTurn(run.getAttribute('data-run'), 'button'); return; }
    var mic = t.closest('#lea-root .lea-mic');
    if (mic) { e.preventDefault(); e.stopImmediatePropagation(); dictToggle(); return; }   // v25: tap to talk; the transcript is sent when she stops (or on a second tap)
    var typ = t.closest('#lea-root .lea-type, #lea-root .lea-lstop');
    if (typ && window.SIAVoice && SIAVoice.listening()) { e.preventDefault(); e.stopImmediatePropagation(); SIAVoice.cancelListening(); var i = document.querySelector('#lea-root .lea-in'); if (i) i.focus(); }
  }, true);
  window.addEventListener('sia:mode', function (e) {
    var root = document.getElementById('lea-root'); if (!root) return;
    syncMic();
  });
  document.addEventListener('pointerdown', function (e) {
    var drop = document.getElementById('lea-titledrop');
    var btn = document.querySelector('#lea-root .lea-titlebtn');
    if (!drop || drop.hidden) return;
    if (drop.contains(e.target) || (btn && btn.contains(e.target))) return;
    setTitleDrop(false);
  }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var drop = document.getElementById('lea-titledrop');
    if (!drop || drop.hidden) return;
    e.preventDefault();
    e.stopPropagation();
    setTitleDrop(false);
  }, true);
  window.addEventListener('le-agent:ready', function () { if (!watchMeter()) setTimeout(watchMeter, 300); wirePanel(); dropLeHello(); setTimeout(bootGuide, 400); });
  // agent.js greets "¡Hola! ¿En qué te ayudo?" on an empty log; our guide greets instead
  function dropLeHello() {
    var log = logEl(); if (!log) return;
    log.querySelectorAll('.lea-msg.lea-a').forEach(function (m) { if (/^(¡Hola! ¿En qué te ayudo\?|Hi! How can I help\?)$/.test(m.textContent.trim())) m.remove(); });
    syncMic();
  }
  // voice mode: opening the panel (a tap) starts listening once the guide has greeted
  document.addEventListener('click', function (e) {
    var l = e.target && e.target.closest && e.target.closest('.lea-launch, .lea-handle');
    if (!l || !voiceOn()) return;
    if (window.SIAVoice && SIAVoice.prime) SIAVoice.prime();   // v25-2: meter context made inside the tap (iOS)
    setTimeout(function () { if (window.LEAgent && LEAgent.isOpen() && !SIAVoice.listening() && !SIAVoice.speaking() && !turnBusy) micTurn(); }, 500);
  });

  function offerFor(f) {
    if (/archivo|file|subir|upload|pega|paste/.test(f)) return { type: 'open_file_picker' };
    if (/paleta|palette|color/.test(f)) return { type: 'list_palettes' };
    if (/compart|share|whatsapp/.test(f)) return { type: 'share' };
    if (/genera|generate/.test(f)) return { type: 'generate' };
    if (/tareas|homework|lista|list/.test(f) && !/mas|more/.test(f)) return { type: 'open_list' };
    return null;
  }
  function onFilesArrived(n) {
    say(tr('Agregué ' + n + ' archivo(s) a la tarea.', 'Added ' + n + ' file(s) to the homework.'));
  }
  function greeting() {
    var s = SIA(), n = s && s.name();
    if (n) return tr('¡Hola, ' + n.split(' ')[0] + '! Pásame el archivo de tu tarea: pégalo, súbelo o dime su nombre.', 'Hi, ' + n.split(' ')[0] + '! Send me your homework file: paste it, upload it or tell me its name.');
    return tr('¡Hola! Soy tu tutora de SI Agents. ¿Cómo te llamas?', 'Hi! I am your SI Agents tutor. What is your name?');
  }
  function startGuide(mode, direct) {
    guide.mode = mode; guide.step = SIA() && SIA().name() ? 'file' : 'name';
    if (window.SIAVoice) SIAVoice.setMode(mode);
    try { sessionStorage.setItem('sia-guide-started', '1'); } catch (e) { }
    var pre = direct ? '' : (mode === 'text' ? tr('Listo, modo texto: no usaré voz ni micrófono. ', 'Done, text mode: no voice and no microphone. ') : tr('Listo, modo voz. ', 'Done, voice mode. '));
    var msg = pre + greeting();
    if (direct) say(msg);
    return msg;
  }
  function bootGuide() {
    var mode = window.SIAVoice ? SIAVoice.mode() : '';
    var started = false; try { started = sessionStorage.getItem('sia-guide-started') === '1'; } catch (e2) { }
    if (started) { guide.mode = mode || ''; return; }
    if (mode === 'voice' || mode === 'text') { startGuide(mode, true); return; }
    guide.step = 'choose';
    sayButtons(tr('¡Hola! Soy tu tutora de SI Agents. ¿Prefieres voz o texto?', 'Hi! I am your SI Agents tutor. Would you like voice or text?'),
      [{ label: tr('🎤 Voz', '🎤 Voice'), run: 'prefiero voz' }, { label: tr('⌨️ Texto', '⌨️ Text'), run: 'prefiero texto' }]);
  }

  /* ---- guided flow lives in Grok (name -> file -> prompt -> generate); guide.step only feeds the state snapshot */
  function guidedParse() { return null; }

  /* ---- 1 homework left: the panel opens by itself and offers +10 (auto-approved, max 200) */
  var queuedOneLeft = null;
  function panelReady() { return !!document.querySelector('#lea-root .lea-log'); }
  function offerOneLeft(m) {
    if (!m || m.ownKey || m.remaining !== 1) return;
    if (m.cap >= (m.max || 200)) return;
    if (!panelReady() || !SIA()) { queuedOneLeft = m; return; }
    var key = 'sia-offer1-' + SIA().browserId() + '-' + m.cap;
    try { if (sessionStorage.getItem(key)) return; sessionStorage.setItem(key, '1'); } catch (e) { }
    pendingOffer = { type: 'request_more' };
    if (window.LEAgent && !window.LEAgent.isOpen()) window.LEAgent.open({ via: 'auto' });
    sayButtons(tr('Te queda 1 tarea, ¿agrego 10 más?', 'You have 1 homework left, shall I add 10 more?'),
      [{ label: tr('Sí', 'Yes'), run: 'sí' }, { label: tr('Ahora no', 'Not now'), run: 'ahora no', ghost: true }]);
  }
  window.addEventListener('le-agent:ready', function () { setTimeout(function () { if (queuedOneLeft) { var q = queuedOneLeft; queuedOneLeft = null; offerOneLeft(q); } }, 900); });

  /* ---- proactive guidance: at most one suggestion per state change, always dismissible */
  var suggested = {};
  function suggestOff() { try { return localStorage.getItem('sia-suggest-off') === '1'; } catch (e) { return false; } }
  function guideActive() { return guide.step && guide.step !== 'done'; }
  function busyNow() { var b = document.getElementById('busy'); return !!(b && !b.hidden); }
  function once(key) { if (suggested[key]) return false; suggested[key] = 1; return true; }
  var NOMORE = function () { return { label: tr('No más avisos', 'No more tips'), run: 'no más avisos', ghost: true }; };
  var NO = function () { return { label: '✕', run: 'ahora no', ghost: true }; };

  function fileSuggest() {
    var s = SIA(); if (!s || !s.fileInfo().length || suggestOff() || busyNow()) return;
    if (guide.step === 'grupo' || guide.step === 'maestro') return;       // finish the questions first; goStep('file') retries
    var key = 'file:' + s.fileInfo().map(function (f) { return f.name + f.size; }).join('|');
    if (!once(key)) return;
    if (s.hasPrompt()) {
      if (guide.step === 'file' || guide.step === 'intro') {
        guide.step = 'confirm';
        say(tr('Ya tengo el archivo. ¿Quieres que elabore: “' + s.prompt().trim() + '”?', 'I have the file. Shall I prepare: “' + s.prompt().trim() + '”?'));
      }
      return;
    }
    s.suggest('summary').then(function (r) {
      if (!r || !r.ok || !r.task) throw new Error('no suggestion');
      pendingOffer = { type: 'apply_proposal', value: r.task };
      if (guide.step === 'file' || guide.step === 'intro') guide.step = 'confirm';
      sayButtons(tr('Vi tu archivo: ' + r.summary + ' Te propongo: “' + r.task + '”. ¿La hago?', 'I looked at your file: ' + r.summary + ' I suggest: “' + r.task + '”. Shall I do it?'),
        [{ label: tr('Sí, hazla', 'Yes, do it'), run: 'sí' }, { label: tr('Cambiar', 'Change'), run: 'quiero cambiar la tarea', ghost: true }, NO(), NOMORE()]);
    }).catch(function () {
      pending = 'prompt';
      if (guide.step === 'file' || guide.step === 'intro') guide.step = 'confirm';
      say(tr('Recibí el archivo. ¿Qué quieres que haga con él? Dímelo o escríbelo en el prompt.', 'I got the file. What do you want me to do with it? Tell me or type it in the prompt.'));
    });
  }
  function maybeAskName() {
    var s = SIA(); if (!s || suggestOff() || guideActive() || s.name() || busyNow()) return;
    if (!once('noname')) return;
    pending = 'name';
    sayButtons(tr('Aún no sé tu nombre. ¿Cómo te llamas? Así sale en tu PDF.', 'I do not know your name yet. What is it? It goes on your PDF.'),
      [{ label: tr('Anónimo', 'Anonymous'), run: 'sin nombre', ghost: true }, NO(), NOMORE()]);
  }
  function isVague(p) {
    p = String(p || '').trim(); if (!p) return false;
    var words = p.split(/\s+/);
    return words.length < 4 || (words.length < 6 && /^(hazla|hazlo|haz la tarea|la tarea|tarea|ayuda|help|do it|homework|resuelve|resuelvela|resuelvelo)\b/i.test(fold(p)));
  }
  function vagueSuggest() {
    var s = SIA(); if (!s || suggestOff() || busyNow() || guideActive()) return;
    var p = s.prompt().trim();
    if (!isVague(p)) { if (p) maybeAskName(); return; }
    if (!once('vague:' + fold(p))) return;
    if (s.fileInfo().length) {
      s.suggest('improve').then(function (r) {
        if (!r || !r.ok || !r.task) throw new Error('no suggestion');
        pendingOffer = { type: 'apply_prompt', value: r.task };
        sayButtons(tr('Tu instrucción es corta. ¿Qué tal esta: “' + r.task + '”?', 'Your instruction is short. How about: “' + r.task + '”?'),
          [{ label: tr('Sí, usa esa', 'Yes, use it'), run: 'sí' }, { label: tr('Dejarla así', 'Keep mine'), run: 'ahora no', ghost: true }, NOMORE()]);
      }).catch(function () { });
    } else {
      sayButtons(tr('Tu instrucción es muy corta. Cuéntame qué quieres que arme, por ejemplo: “balanza de comprobación con saldos iniciales, cargos y abonos”.', 'Your instruction is very short. Tell me what to build, for example: “trial balance with opening balances, debits and credits”.'),
        [NO(), NOMORE()]);
    }
  }
  function fmtN(n) { var x = Number(n); return isFinite(x) ? x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : String(n); }
  var seenPdf = {};
  function afterGenerated(res) {
    if (suppressGenSuggest) { suppressGenSuggest = false; return; }
    if (suggestOff() || !res || seenPdf[res.pdfId]) return;
    seenPdf[res.pdfId] = 1;
    var hw = res.homework || {}, k = hw.kpis || {}, comp = hw.comprobacion || null;
    var warns = (res.extraction && res.extraction.warnings) || [];
    var parts = [tr('Tu PDF está listo: “' + (res.title || '') + '”.', 'Your PDF is ready: “' + (res.title || '') + '”.')];
    var bad = (comp && comp.ok === false) || k.cuadra === false;
    if (bad) parts.push(tr('Ojo: el debe y el haber no cuadran' + (comp ? ' (' + fmtN(comp.debe) + ' contra ' + fmtN(comp.haber) + ')' : '') + '. Revisa los movimientos del archivo.', 'Heads up: debit and credit do not match' + (comp ? ' (' + fmtN(comp.debe) + ' vs ' + fmtN(comp.haber) + ')' : '') + '. Check the movements in the file.'));
    else if (comp && comp.ok) parts.push(tr('La comprobación cuadra: debe = haber = ' + fmtN(comp.debe) + '.', 'The check ties: debit = credit = ' + fmtN(comp.debe) + '.'));
    if (warns.length) parts.push(tr('No pude leer bien: ' + warns.map(function (w) { return w.file || w.text || w; }).join(', ') + '. ¿Lo subes en otro formato?', 'I could not read well: ' + warns.map(function (w) { return w.file || w.text || w; }).join(', ') + '. Can you upload it in another format?'));
    if (res.meter && res.meter.remaining === 1 && !res.usedOwnKey) return;   // the 1-left offer takes this slot
    parts.push(tr('¿La mando por WhatsApp?', 'Shall I send it on WhatsApp?'));
    pendingOffer = { type: 'share' };
    sayButtons(parts.join(' '), [{ label: 'WhatsApp', run: 'sí' }, { label: tr('Abrir PDF', 'Open PDF'), run: 'abre el pdf', ghost: true }, NO(), NOMORE()]);
  }
  var tFiles = null, tPrompt = null, lastFileCount = 0;
  window.addEventListener('sia:files', function (e) {
    var n = (e.detail && e.detail.n) || 0;
    var grew = n > lastFileCount; lastFileCount = n;
    if (!grew) return;
    clearTimeout(tFiles);
    tFiles = setTimeout(function () {
      var s = SIA(); if (!s) return;
      if (!s.hasPrompt()) fileSuggest(); else { fileSuggest(); if (!guideActive()) maybeAskName(); }
    }, 1000);
  });
  window.addEventListener('sia:generated', function (e) { afterGenerated(e.detail); });
  function wirePrompt() {
    var pr = document.getElementById('prompt');
    if (pr) pr.addEventListener('input', function () { clearTimeout(tPrompt); tPrompt = setTimeout(vagueSuggest, 2600); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wirePrompt); else wirePrompt();

  /* ================================================================ v23 panel: chat at the bottom, never over the face,
     + sheet for photos / files / style sheet, attachment chips, and a dictation mic that fills the field. */
  // Ix Ajaw's chin sits at 35% of both portraits (720x1173 mobile, 1400x2281 desktop); keep the chat below 37% + 10px.
  var FACE_BOTTOM = 0.37, FACE_PAD = 10, LOG_MIN = 64;
  var IMG_RATIO = { m: 1173 / 720, d: 2281 / 1400 };
  function panelEl() { return document.querySelector('#lea-root .lea-panel'); }
  function faceBottomPx(panel) {
    var r = panel.getBoundingClientRect();
    var pw = panel.clientWidth || r.width, ph = panel.clientHeight || r.height;
    var root = document.getElementById('lea-root');
    if ((window.matchMedia && matchMedia('(min-width:900px)').matches) || (root && root.classList.contains('lea-kb'))) {
      // keyboard up on a phone: sia-agent.css fits the portrait to the short panel's height (face stays small and high)
      // desktop: background-size auto 100%, position 78% top -> image height = panel height
      return ph * FACE_BOTTOM + FACE_PAD;
    }
    // mobile: cover, position 62% 14%
    var iw = 720, ih = 720 * IMG_RATIO.m;
    var s = Math.max(pw / iw, ph / ih), rh = ih * s, oy = (ph - rh) * 0.14;
    return oy + rh * FACE_BOTTOM + FACE_PAD;
  }
  var layoutQueued = false;
  function layoutLog() {
    layoutQueued = false;
    var root = document.getElementById('lea-root'), panel = panelEl(), log = logEl();
    if (!root || !panel || !log || !root.classList.contains('lea-bg-runner')) return;
    var pr = panel.getBoundingClientRect(), lr = log.getBoundingClientRect();
    if (!pr.height) return;
    var bottom = lr.bottom - pr.top;
    var max = Math.max(LOG_MIN, Math.floor(bottom - faceBottomPx(panel)));
    var cur = parseInt(log.style.maxHeight, 10) || 0;
    if (Math.abs(cur - max) > 1) {
      var atEnd = log.scrollHeight - log.scrollTop - log.clientHeight < 24;
      log.style.maxHeight = max + 'px';
      if (atEnd) log.scrollTop = log.scrollHeight;
    }
    var over = log.scrollHeight > log.clientHeight + 2;
    if (log.classList.contains('sia-over') !== over) log.classList.toggle('sia-over', over);
    root.setAttribute('data-face-bottom', String(Math.round(faceBottomPx(panel))));
  }
  function queueLayout() { if (layoutQueued) return; layoutQueued = true; requestAnimationFrame(layoutLog); }

  var PLUS_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
  var GALLERY_ACCEPT = 'image/*,.pdf,.txt,.csv,.xlsx,.xls,.docx,.doc';
  function hiddenInput(accept, multiple, capture) {
    var i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.multiple = !!multiple;
    if (capture) i.setAttribute('capture', capture);
    i.hidden = true; i.className = 'sia-attach-input'; i.tabIndex = -1; i.setAttribute('aria-hidden', 'true');
    document.body.appendChild(i);
    return i;
  }
  var pick = null;
  function plusShow(on) {
    var root = document.getElementById('lea-root'); if (!root) return;
    var sheet = root.querySelector('.sia-attach'), btn = root.querySelector('.sia-plus');
    if (!sheet || !btn) return;
    sheet.hidden = !on; btn.setAttribute('aria-expanded', String(!!on));
    root.classList.toggle('sia-attachopen', !!on);
    if (on) { var f = sheet.querySelector('button'); if (f) f.focus({ preventScroll: true }); }
  }
  function ackFiles(list, kind) {
    var s = SIA(); if (!s || !list || !list.length) return;
    var names = Array.prototype.map.call(list, function (f) { return f.name; });
    var r = s.addFiles(list) || {};
    if (!r.added) { say(tr('Ese archivo ya estaba agregado.', 'That file was already attached.')); return; }
    var shown = names.slice(0, 3).map(function (n) { return '«' + n + '»'; }).join(', ') + (names.length > 3 ? '…' : '');
    if (kind === 'photo') say(tr('Listo, agregué tu foto ' + shown + ' a los archivos de la tarea.', 'Done, I added your photo ' + shown + ' to the homework files.'));
    else say(tr('Listo, agregué ' + (r.added === 1 ? 'el archivo ' : r.added + ' archivos: ') + shown + ' a la tarea.', 'Done, I added ' + (r.added === 1 ? 'the file ' : r.added + ' files: ') + shown + ' to the homework.'));
  }
  function ackStyle(f) {
    var s = SIA(); if (!s || !f) return;
    if (!/\.(css|txt|pdf|docx?)$/i.test(f.name)) { say(tr('La hoja de estilo debe ser un archivo .css (también acepto .pdf, .doc o .txt).', 'The style sheet must be a .css file (.pdf, .doc or .txt also work).'), { err: true }); return; }
    s.setStyleFile(f);
    say(tr('Listo, usaré tu hoja de estilo «' + f.name + '» para el PDF.', 'Done, I will use your style sheet «' + f.name + '» for the PDF.'));
  }
  function renderChips() {
    var root = document.getElementById('lea-root'), s = SIA(); if (!root || !s) return;
    var box = root.querySelector('.sia-chips'); if (!box) return;
    var items = s.fileInfo().map(function (f) { return { kind: /^image\//.test(f.type || '') || /\.(jpe?g|png|heic|webp|gif)$/i.test(f.name) ? 'img' : 'doc', name: f.name }; });
    var st = s.customStyleFile ? s.customStyleFile() : '';
    if (st) items.push({ kind: 'css', name: st });
    box.innerHTML = '';
    items.forEach(function (it) {
      var c = document.createElement('span'); c.className = 'sia-chip sia-chip-' + it.kind; c.setAttribute('data-name', it.name);
      var ic = document.createElement('span'); ic.className = 'sia-chip-ic'; ic.setAttribute('aria-hidden', 'true'); ic.textContent = it.kind === 'img' ? '📷' : it.kind === 'css' ? '🎨' : '📄';
      var nm = document.createElement('span'); nm.className = 'sia-chip-name'; nm.textContent = it.name; nm.title = it.name;
      var x = document.createElement('button'); x.type = 'button'; x.className = 'sia-chip-x'; x.textContent = '×';
      x.setAttribute('aria-label', tr('Quitar ', 'Remove ') + it.name);
      x.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        if (it.kind === 'css') s.resetStyle(); else s.removeFile(it.name);
        renderChips();
      });
      c.appendChild(ic); c.appendChild(nm); c.appendChild(x); box.appendChild(c);
    });
    box.hidden = !items.length;
    queueLayout();
  }
  /* dictation / voice command: Web Speech (live words in the field) -> cloud STT fallback.
     v25: the transcript is SENT when the student stops talking (final result + ~1.2 s of silence, recognition end,
     or a second tap on the mic). iOS Safari repeats results in continuous mode ("Ayuda Ayuda"), so the text is
     rebuilt from the whole result list each time, finals only (interim shown live), with repeats removed. */
  var SRC = window.SpeechRecognition || window.webkitSpeechRecognition;
  var srBroken = false, dict = null, SILENCE_MS = 1200, NORESULT_MS = 6000, WEB_MAX_MS = 30000;
  /* v25-2 (iPhone fix): on iPhone / iPad (every iOS browser is WebKit) Web Speech is NOT used. In a Home Screen app it is
     not available at all, and on iOS 26-27 it starts (mic on) but never fires a result, an error or an end after an
     <audio> element played, which left the panel on "Te escucho…" forever with nothing sent. iOS records with
     MediaRecorder and transcribes in the cloud (backend 'stt'), the same path the voice-mode turns already use. */
  var IOS = /iP(hone|ad|od)/.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (IOS && window.SIAVoice && SIAVoice.canRecord && SIAVoice.canRecord()) srBroken = true;
  function canDictate() { return !!(SRC && !srBroken) || !!(window.SIAVoice && SIAVoice.canRecord && SIAVoice.canRecord()); }
  function inEl() { return document.querySelector('#lea-root .lea-in'); }
  function micEl() { return document.querySelector('#lea-root .lea-mic'); }
  var phSaved = null;
  function listenEl() {
    var dock = document.querySelector('#lea-root .lea-dock'); if (!dock) return null;
    var x = dock.querySelector('.sia-listening');
    if (!x) { x = document.createElement('div'); x.className = 'sia-listening'; x.setAttribute('role', 'status'); x.setAttribute('aria-live', 'polite'); x.hidden = true; dock.insertBefore(x, dock.firstChild); }
    return x;
  }
  function dictUi(on, label) {
    var root = document.getElementById('lea-root'), mic = micEl(), inp = inEl(); if (!root) return;
    root.classList.toggle('sia-dictating', !!on);
    if (mic) { mic.setAttribute('aria-pressed', String(!!on)); mic.setAttribute('aria-label', on ? tr('Terminar y enviar', 'Stop and send') : tr('Hablar', 'Speak')); }
    if (inp) {
      if (phSaved === null) phSaved = inp.placeholder || '';
      inp.placeholder = on ? (label || tr('Te escucho…', 'Listening…')) : phSaved;
    }
    var st = listenEl();
    if (st) { st.hidden = !on; st.innerHTML = on ? '<span class="sia-ldot" aria-hidden="true"></span>' : ''; if (on) st.appendChild(document.createTextNode(label || tr('Te escucho… habla y espera un momento', 'Listening… speak, then pause'))); }
  }
  function voiceToast(msg) {
    var el = document.getElementById('siaToast');
    if (!el) { el = document.createElement('div'); el.id = 'siaToast'; el.className = 'sia-toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = msg; el.hidden = false; el.classList.add('show');
    clearTimeout(voiceToast.t); voiceToast.t = setTimeout(function () { el.classList.remove('show'); setTimeout(function () { el.hidden = true; }, 300); }, 4000);
  }
  function syncMic() { var m = micEl(); if (m) { m.hidden = !canDictate(); if (!dict) m.setAttribute('aria-label', tr('Hablar', 'Speak')); } }
  function dictStop() {
    if (!dict) return;
    if (dict.kind === 'web') { dict.stopAsked = true; try { dict.rec.stop(); } catch (e) { } clearTimeout(dict.guard); dict.guard = setTimeout(dict.end, 1500); }   // Safari sometimes never fires onend
    else if (window.SIAVoice) SIAVoice.stopListening();
  }
  function dictToggle() {
    if (dict) { dictStop(); return; }
    if (window.SIAVoice && SIAVoice.prime) SIAVoice.prime();   // v25-2: inside the tap (iOS)
    if (window.SIAVoice && SIAVoice.listening && SIAVoice.listening()) { SIAVoice.cancelListening(); }
    if (window.SIAVoice) SIAVoice.stop();
    if (SRC && !srBroken) dictWeb(); else dictCloud();
  }
  function joinText(base, add) { add = String(add || '').replace(/\s+/g, ' ').trim(); return (base ? base.replace(/\s*$/, ' ') : '') + add; }
  // "ayuda ayuda" / "ayuda. Ayuda" -> "ayuda"; a segment that repeats or contains the text so far is not added twice
  function foldCmp(x) { return fold(x).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  function dedupeRepeat(t) {
    t = String(t || '').replace(/\s+/g, ' ').trim(); if (!t) return '';
    var w = t.split(' '), n = w.length;
    for (var k = 1; k <= n / 2; k++) {
      if (n % k) continue;
      var unit = foldCmp(w.slice(0, k).join(' ')), ok = true;
      for (var j = k; j < n; j += k) if (foldCmp(w.slice(j, j + k).join(' ')) !== unit) { ok = false; break; }
      if (ok) return w.slice(0, k).join(' ').replace(/[\s.,;:!?¿¡]+$/, '');
    }
    return t;
  }
  function addSeg(acc, seg) {
    seg = String(seg || '').trim(); if (!seg) return acc;
    var a = foldCmp(acc), b = foldCmp(seg);
    if (!b) return acc;
    if (!a) return seg;
    if (a === b || a.slice(-b.length) === b) return acc;     // exact repeat of the last words
    if (b.indexOf(a) === 0) return seg;                      // cumulative result (contains everything so far)
    return acc + ' ' + seg;
  }
  function transcriptOf(results) {
    var fin = '', interim = '';
    for (var i = 0; i < results.length; i++) {
      var r = results[i], tx = r && r[0] ? String(r[0].transcript || '') : '';
      if (r.isFinal) fin = addSeg(fin, tx); else interim = tx;   // only the latest interim counts
    }
    return { fin: dedupeRepeat(fin), interim: String(interim || '').trim() };
  }
  // the transcript becomes a chat turn (field cleared), exactly like pressing send
  function sendVoice(base, text) {
    var inp = inEl(); text = dedupeRepeat(text);
    var all = joinText(base, text).trim();
    if (!all) return false;
    if (inp) inp.value = '';
    chatTurn(all, 'voice');
    return true;
  }
  function dictWeb() {
    var inp = inEl(); if (!inp) return;
    var r; try { r = new SRC(); } catch (e) { srBroken = true; dictCloud(); return; }
    var base = inp.value.trim(), cur = { fin: '', interim: '' }, fallback = false, denied = false, errCode = '', done = false, silT = 0;
    r.lang = L() === 'en' ? 'en-US' : 'es-MX'; r.interimResults = true; r.continuous = true; r.maxAlternatives = 1;
    function heardText() { return cur.fin || cur.interim; }   // Safari does not always finalize the last words
    function end() {
      if (done) return; done = true; clearTimeout(silT); clearTimeout(wdT); clearTimeout(capT); if (me) clearTimeout(me.guard);
      if (dict === me) dict = null;
      dictUi(false);
      try { r.onresult = r.onerror = r.onend = null; r.abort(); } catch (e0) { }
      if (fallback && window.SIAVoice && SIAVoice.canRecord()) { dictCloud(); return; }
      var txt = heardText();
      if (txt && sendVoice(base, txt)) { syncMic(); return; }
      inp.value = base;
      if (denied) { voiceToast(tr('No tengo permiso para el micrófono. Actívalo en Ajustes > Safari > Micrófono, o escribe.', 'No microphone permission. Allow it in your browser settings, or type.')); say(tr('No tengo permiso para el micrófono. Actívalo en el navegador o escribe tu mensaje.', 'No microphone permission. Allow it in the browser or type your message.'), { err: true }); }
      else if (errCode && errCode !== 'no-speech' && errCode !== 'aborted') voiceToast(tr('No pude reconocer tu voz. Inténtalo otra vez o escribe.', 'I could not recognize your voice. Try again or type.'));
      else voiceToast(tr('No te escuché. Toca el micrófono e inténtalo otra vez.', 'I did not hear you. Tap the mic and try again.'));
      syncMic();
    }
    var gotResult = false;
    // v25-2: a recognizer that never delivers anything (Safari bug) must not hang: after 6 s with no result switch to the
    // cloud recorder; after 30 s stop and send whatever was heard
    var wdT = setTimeout(function () { if (!done && !gotResult) { if (window.SIAVoice && SIAVoice.canRecord()) { srBroken = true; fallback = true; } end(); } }, NORESULT_MS);
    var capT = setTimeout(function () { if (!done) end(); }, WEB_MAX_MS);
    r.onresult = function (e) {
      gotResult = true;
      cur = transcriptOf(e.results);
      var shown = joinText(base, cur.fin + (cur.interim && cur.interim !== cur.fin ? ' ' + cur.interim : ''));
      inp.value = shown;
      try { inp.scrollLeft = inp.scrollWidth; } catch (e2) { }
      clearTimeout(silT);
      if (heardText()) silT = setTimeout(function () { if (!done) { try { r.stop(); } catch (e3) { } end(); } }, SILENCE_MS);
    };
    r.onerror = function (e) {
      var er = errCode = (e && e.error) || 'error';
      if (er === 'service-not-allowed' && !heardText() && window.SIAVoice && SIAVoice.canRecord()) { srBroken = true; fallback = true; }
      else if (er === 'language-not-supported' || er === 'network') { srBroken = true; fallback = !heardText(); }
      else if (er === 'not-allowed' || er === 'service-not-allowed') denied = true;
    };
    r.onend = function () { end(); };
    var me = dict = { kind: 'web', rec: r, end: end };
    dictUi(true);
    try { r.start(); } catch (e) { done = true; clearTimeout(wdT); clearTimeout(capT); dict = null; dictUi(false); srBroken = true; dictCloud(); }
  }
  function dictCloud() {
    var inp = inEl();
    if (!inp || !window.SIAVoice || !SIAVoice.canRecord()) { syncMic(); voiceToast(tr('Tu navegador no permite dictar. Escribe tu mensaje.', 'Your browser cannot dictate. Please type.')); return; }
    var base = inp.value.trim();
    dict = { kind: 'cloud' };
    dictUi(true);
    SIAVoice.listen({ silenceMs: SILENCE_MS, noSpeechMs: 7000, maxMs: 45000, ui: false }).then(function (r) {   // v25-2: one banner (ours), not two
      dict = null; dictUi(false);
      if (r && r.text && sendVoice(base, r.text)) return;
      if (r && r.error === 'cancelled') return;
      if (r && r.error === 'mic_denied') voiceToast(tr('No tengo permiso para el micrófono. Actívalo en Ajustes > Safari > Micrófono, o escribe.', 'No microphone permission. Allow it in your browser settings, or type.'));
      else if (r && (r.error === 'no_speech' || r.text === '')) voiceToast(tr('No te escuché. Toca el micrófono e inténtalo otra vez.', 'I did not hear you. Tap the mic and try again.'));
      else if (r && r.error && r.error !== 'already') voiceToast(tr('No pude transcribir el audio. Inténtalo otra vez o escribe.', 'I could not transcribe the audio. Try again or type.'));
    });
    // while the cloud STT runs after stop, say so
    var stopWatch = setInterval(function () {
      if (!dict || dict.kind !== 'cloud') { clearInterval(stopWatch); return; }
      if (window.SIAVoice && !SIAVoice.listening()) dictUi(true, tr('Transcribiendo…', 'Transcribing…'));
    }, 250);
  }
  function setupV23() {
    var root = document.getElementById('lea-root'); if (!root || root.getAttribute('data-v23')) return;
    root.setAttribute('data-v23', '1');
    var form = root.querySelector('.lea-form'), up = root.querySelector('.lea-up'), dock = root.querySelector('.lea-dock'), inp = inEl();
    if (!form || !up || !dock || !inp) return;
    // [^ prompts] [+] [field] [mic] [send]
    var plus = document.createElement('button'); plus.type = 'button'; plus.className = 'lea-ib sia-plus';
    plus.setAttribute('aria-haspopup', 'menu'); plus.setAttribute('aria-controls', 'sia-attach'); plus.setAttribute('aria-expanded', 'false');
    plus.setAttribute('aria-label', tr('Adjuntar foto o archivo', 'Attach a photo or file')); plus.innerHTML = PLUS_SVG;
    up.insertAdjacentElement('afterend', plus);
    var sheet = document.createElement('div'); sheet.className = 'lea-pop sia-attach'; sheet.id = 'sia-attach'; sheet.setAttribute('role', 'menu'); sheet.hidden = true;
    var opts = [
      { k: 'photo', ic: '📷', es: 'Foto', en: 'Photo', sub: ['Toma una foto del ejercicio', 'Take a photo of the exercise'] },
      { k: 'file', ic: '🖼️', es: 'Galería o archivo', en: 'Gallery or file', sub: ['Imagen, PDF, TXT, CSV, Excel o Word', 'Image, PDF, TXT, CSV, Excel or Word'] },
      { k: 'style', ic: '🎨', es: 'Hoja de estilo', en: 'Style sheet', sub: ['Archivo .css para el PDF', '.css file for the PDF'] }
    ];
    opts.forEach(function (o) {
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.setAttribute('data-attach', o.k);
      b.innerHTML = '<span class="sia-att-ic" aria-hidden="true"></span><span class="sia-att-tx"><b></b><small></small></span>';
      b.querySelector('.sia-att-ic').textContent = o.ic; b.querySelector('b').textContent = tr(o.es, o.en); b.querySelector('small').textContent = tr(o.sub[0], o.sub[1]);
      sheet.appendChild(b);
    });
    dock.insertBefore(sheet, dock.firstChild);
    var chips = document.createElement('div'); chips.className = 'sia-chips'; chips.hidden = true; chips.setAttribute('aria-label', tr('Adjuntos', 'Attachments'));
    dock.insertBefore(chips, form);
    pick = { photo: hiddenInput('image/*', false, 'environment'), file: hiddenInput(GALLERY_ACCEPT, true), style: hiddenInput('.css,text/css', false) };
    pick.photo.addEventListener('change', function () { if (this.files && this.files.length) ackFiles(Array.from(this.files), 'photo'); this.value = ''; });
    pick.file.addEventListener('change', function () { if (this.files && this.files.length) ackFiles(Array.from(this.files), 'file'); this.value = ''; });
    pick.style.addEventListener('change', function () { if (this.files && this.files[0]) ackStyle(this.files[0]); this.value = ''; });
    plus.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); var pop = root.querySelector('#lea-pop'); if (pop && !pop.hidden) up.click(); plusShow(sheet.hidden); });
    sheet.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-attach]'); if (!b) return;
      plusShow(false);
      var k = b.getAttribute('data-attach'); if (pick[k]) pick[k].click();   // inside the tap: the picker / camera may open
    });
    document.addEventListener('pointerdown', function (e) { if (!sheet.hidden && !sheet.contains(e.target) && !plus.contains(e.target)) plusShow(false); }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) { plusShow(false); plus.focus({ preventScroll: true }); } }, true);
    up.addEventListener('click', function () { if (!sheet.hidden) plusShow(false); });
    syncMic();
    window.addEventListener('sia:files', renderChips);
    window.addEventListener('sia:style', renderChips);
    renderChips();
    // keep the chat under the face: on resize, keyboard, open, new messages, chips / listening bar showing
    window.addEventListener('resize', queueLayout);
    if (window.visualViewport) visualViewport.addEventListener('resize', queueLayout);
    var log = logEl();
    if (log) log.addEventListener('scroll', function () { log.classList.toggle('sia-scrolled', log.scrollTop > 4); }, { passive: true });
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) { if (muts[i].target !== log || muts[i].type === 'childList') { queueLayout(); return; } }
    }).observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ['hidden', 'class'] });
    if (log) new MutationObserver(function () { log.scrollTop = log.scrollHeight; }).observe(log, { childList: true });
    queueLayout();
  }
  window.addEventListener('le-agent:ready', function () { setupV23(); setTimeout(queueLayout, 350); });
  window.SIAPanel = { layout: layoutLog, faceBottom: function () { var p = panelEl(); return p ? faceBottomPx(p) : 0; }, chips: renderChips, plus: plusShow, dictate: dictToggle, canDictate: canDictate };

})();
