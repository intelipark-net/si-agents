(function () {
  var I18N = {
    es: {
      sub: 'Tareas de <span class="kw">Contaduría</span> · UT Tulum',
      tareas: 'Mis tareas', tokens: '{used} / {cap} tareas',
      mainTitle: 'Nueva tarea',
      lede: 'Sube los archivos, escribe el prompt y elige el estilo. El agente arma un PDF listo para compartir.',
      filesH: 'Archivos de la tarea',
      filesHint: 'Arrastra el archivo, pégalo en el recuadro o toca Elegir archivo. Cualquier formato: Word, Excel, PDF, imágenes, tablas…',
      promptH: 'Prompt', promptHint: 'Describe lo que debe hacer el agente con esos archivos.',
      promptPh: 'Ejemplo: elabora una balanza de comprobación a partir de los asientos y explícala en un párrafo.',
      styleH: 'Hoja de estilo',
      styleHint: 'Elige un estilo de la lista o arrastra tu propia hoja. Por defecto se usa SI Agents – Verde Selva (Valeria).',
      styleDefault: 'SI Agents – Verde Selva (Valeria)',
      stylePick: 'Estilo',
      styleClear: 'Quitar',
      styleGuide: 'Cómo hacer tu hoja de estilo',
      menuLabel: 'Menú',
      menuClose: 'Cerrar',
      menuTitle: 'Hojas de estilo',
      menuGuide: 'Cómo hacer una hoja de estilo',
      menuNiif: 'Normas NIIF',
      menuTemplate: 'Plantilla CSS',
      menuAppPalettes: 'Paletas de la app',
      menuPdfPalettes: 'Paletas del PDF',
      menuPalettesEmpty: 'No se pudieron cargar las paletas.',
      styleFetchFail: 'No se pudo cargar ese estilo. Se usará el de por defecto.',
      styleTooBigText: 'La hoja de estilo de texto pasa de 200 KB. Elige un archivo más pequeño.',
      styleTooBigFile: 'El archivo de estilo pasa de 5 MB. Elige un archivo más pequeño.',
      promptDropText: 'Suelta un archivo de texto para llenar el prompt.',
      limitHit: 'Llegaste al límite de 10 tareas',
      nameL: 'Nombre del estudiante', nameSub: 'Opcional. Si lo dejas vacío, la tarea sale como anónima.',
      namePh: 'Anónimo', cta: 'Generar tarea',
      footer: 'SI Agents · Contaduría · UT Tulum',
      resultTitle: 'Tu PDF está listo',
      resultLede: 'Tarea para {name}. Revisa, descarga o compártela por WhatsApp.',
      download: 'Ver PDF', share: 'Enviar por WhatsApp', pdfTapHint: 'Toca para verlo en pantalla completa', pdfSendHint: 'Toca “Enviar por WhatsApp” para mandar el PDF.',
      listTitle: 'Mis tareas', listLede: 'PDFs hechos en este navegador.',
      open: 'Abrir', emptyList: 'Aún no hay tareas en este navegador.',
      teamTitle: 'Tareas de prueba del equipo', teamLede: 'Ejercicios de Cielo resueltos por SI Agents. Los ve todo el equipo.',
      teamEmpty: 'No se pudieron cargar las tareas de prueba.', teamLoading: 'Cargando tareas de prueba…', openPdf: 'Abrir PDF', teamEj: 'Ejercicio {n} de Cielo',
      capTitle: 'Llegaste al límite de {cap} tareas',
      capLede: 'Usaste las {cap} tareas de este navegador. Pide 10 más (se aprueban al instante) o conecta tu propio agente.',
      capLimitTitle: 'Límite de {max} tareas alcanzado',
      capLimitLede: 'Este navegador llegó al máximo de {max} tareas gratis. Conecta tu propio agente de xAI para seguir con tus tokens.',
      connectH: 'Conectar tu propio agente',
      connectLede: 'Pega tu clave de xAI. Se guarda solo en este navegador, no en la base de datos.',
      connectPh: 'xai-…', connectCta: 'Conectar agente', keySaved: 'Clave guardada en este navegador.',
      hello: '¡Hola! ¿En qué te ayudo?', inputPh: 'Escribe un comando',
      working: 'Generando tu tarea…', capMsg: 'Límite alcanzado. Conecta tu propio agente para seguir.',
      errGeneric: 'No se pudo generar la tarea. Inténtalo de nuevo.',
      errGenFail: 'No se pudo generar la tarea. No se contó en tus 10 tareas. Inténtalo de nuevo.',
      errGenTimeout: 'La tarea tardó demasiado y no se terminó. No se contó en tus 10 tareas. Inténtalo de nuevo.',
      workingLong: 'Puede tardar unos minutos. Puedes salir de la app; te avisamos cuando esté lista.',
      jobReadyTitle: 'Tu tarea está lista',
      jobReadyToast: 'Tu tarea está lista ✓',
      jobFailTitle: 'No se pudo generar tu tarea',
      jobFailBody: 'No se contó en tus 10 tareas. Ábrela para intentarlo otra vez.',
      jobResuming: 'Retomando tu tarea…',
      errCap: 'Llegaste al límite de 10 tareas en este navegador.',
      clearAll: 'Quitar todos', removeFile: 'Quitar', alreadyAttached: 'Ya adjuntado',
      pasteHere: 'Mantén presionado aquí y elige Pegar',
      pasteBtn: '📋 Pegar', chooseFile: '📎 Elegir archivo',
      pasteHold: 'Mantén presionado el recuadro y elige Pegar.',
      pasteEmpty: 'No encontré nada para pegar. Mantén presionado el recuadro y elige Pegar.',
      pastedTable: 'tabla-pegada.tsv', pastedText: 'texto-pegado.txt', pastedImage: 'captura.png',
      fileWarn: 'Algunos archivos pueden no leerse bien: {names}',
      extractWarn: 'Hubo problemas al leer archivos: {names}',
      requestMore: 'Pedir más tareas',
      requestOk: 'Listo: te agregué {added} tareas. Ahora tienes {cap} (te quedan {rem}).',
      requestNotYet: 'Aún te quedan {rem} tareas. Cuando te quede 1 puedes pedir 10 más.',
      requestLimit: 'Llegaste al límite de {max} tareas gratis. Conecta tu propio agente de xAI para seguir.',
      errDaily: 'Hoy se alcanzó el límite global de tareas gratis. Inténtalo mañana o conecta tu propio agente.',
      grupoL: 'Tu grupo', grupoSub: 'Se pregunta una sola vez.', grupoPh: 'Ej. 3A',
      maestroL: 'Tu maestro(a)', maestroSub: 'Para enviarle el resumen del grupo.', maestroPh: 'Nombre del maestro',
      batchH: 'Preparar lote para un maestro', batchLede: 'Elige grupo o maestro y un rango de fechas. Se arma un resumen en PDF con enlaces y un borrador de correo; no se envía nada solo.',
      batchGrupo: 'Grupo', batchMaestro: 'Maestro', batchFrom: 'Desde', batchTo: 'Hasta', batchGo: 'Preparar lote', batchSend: 'Enviar este borrador',
      batchDone: 'Lote {id}: {n} tareas de {m} estudiantes.', batchNoTo: 'Sin destinatarios: agrega el correo del maestro en la pestaña Maestros.',
      batchConfirm: '¿Enviar este correo a {to}? Esta acción envía el mensaje de verdad.',
      requestNeed: 'Cuéntame por qué las necesitas, o pulsa de nuevo para enviar la solicitud.',
      adminTitle: 'Directorio (admin)',
      adminLede: 'Importa la lista de estudiantes o maestros desde Excel, CSV, Word, PDF o una lista pegada.',
      adminKeyL: 'Clave de administración', adminUnlock: 'Entrar', adminBad: 'Clave incorrecta.',
      adminFilesH: 'Archivo o lista', adminFilesHint: 'Sube, arrastra o pega la lista. Revisa la vista previa antes de guardar.',
      adminPastePh: 'Pega aquí una lista…', adminParse: 'Vista previa', adminSave: 'Guardar',
      adminPreview: '{n} filas ({added} nuevas, {updated} que ya existían).',
      adminSaved: 'Guardado: {added} altas, {updated} actualizaciones.',
      palH: 'Paleta de colores', palHint: 'Elige la paleta por defecto o pídele al agente que cree una (por ejemplo “fondo verde más oscuro y botones dorados”).', palActive: 'por defecto',
      installTitle: 'Guarda SI Agents en tu pantalla de inicio',
      installBtn: 'Instalar',
      installLater: 'Ahora no',
      installIos: 'Toca Compartir (el cuadro con la flecha) y luego “Agregar a pantalla de inicio”.',
      installSafari: 'En Safari: Archivo > Agregar al Dock.',
      installFirefox: 'Firefox no instala aplicaciones. Guárdala como marcador.',
      installChrome: 'Toca Instalar para guardarla con el icono de Ix Ajaw.'
    },
    en: {
      sub: '<span class="kw">Accounting</span> homework · UT Tulum',
      tareas: 'My homework', tokens: '{used} / {cap} homework',
      mainTitle: 'New homework',
      lede: 'Upload the files, write the prompt and choose a style. The agent builds a PDF ready to share.',
      filesH: 'Homework files',
      filesHint: 'Drop a file, paste it in the box, or tap Choose file. Any format: Word, Excel, PDF, images, tables…',
      promptH: 'Prompt', promptHint: 'Tell the agent what to do with those files.',
      promptPh: 'Example: prepare a trial balance from the journal entries and explain it in one paragraph.',
      styleH: 'Style sheet',
      styleHint: 'Pick a style from the list or drop your own sheet. The default is SI Agents – Verde Selva (Valeria).',
      styleDefault: 'SI Agents – Verde Selva (Valeria)',
      stylePick: 'Style',
      styleClear: 'Remove',
      styleGuide: 'How to make your style sheet',
      menuLabel: 'Menu',
      menuClose: 'Close',
      menuTitle: 'Style sheets',
      menuGuide: 'How to make a style sheet',
      menuNiif: 'IFRS standards (NIIF)',
      menuTemplate: 'CSS template',
      menuAppPalettes: 'App palettes',
      menuPdfPalettes: 'PDF palettes',
      menuPalettesEmpty: 'The palettes could not be loaded.',
      styleFetchFail: 'That style could not be loaded. The default style will be used.',
      styleTooBigText: 'The text style sheet is over 200 KB. Choose a smaller file.',
      styleTooBigFile: 'The style file is over 5 MB. Choose a smaller file.',
      promptDropText: 'Drop a text file to fill the prompt.',
      limitHit: 'You have reached the limit of 10 homework',
      nameL: 'Student name', nameSub: 'Optional. Leave it blank and the PDF stays anonymous.',
      namePh: 'Anonymous', cta: 'Generate homework',
      footer: 'SI Agents · Accounting · UT Tulum',
      resultTitle: 'Your PDF is ready',
      resultLede: 'Homework for {name}. Review it, download it, or share it on WhatsApp.',
      download: 'View PDF', share: 'Send via WhatsApp', pdfTapHint: 'Tap to view full screen', pdfSendHint: 'Tap “Send via WhatsApp” to send the PDF.',
      listTitle: 'My homework', listLede: 'PDFs made in this browser.',
      open: 'Open', emptyList: 'No homework in this browser yet.',
      teamTitle: 'Team test homework', teamLede: "Cielo's exercises solved by SI Agents. The whole team sees these.",
      teamEmpty: 'Could not load the test homework.', teamLoading: 'Loading test homework…', openPdf: 'Open PDF', teamEj: "Cielo's exercise {n}",
      capTitle: 'You have used all {cap} homework slots',
      capLede: 'You used the {cap} homework slots of this browser. Ask for 10 more (approved instantly) or connect your own agent.',
      capLimitTitle: 'Limit of {max} homework reached',
      capLimitLede: 'This browser reached the maximum of {max} free homework. Connect your own xAI agent to keep going on your tokens.',
      connectH: 'Connect your own agent',
      connectLede: 'Paste your xAI key. It stays in this browser only, not in the database.',
      connectPh: 'xai-…', connectCta: 'Connect agent', keySaved: 'Key saved in this browser.',
      hello: 'Hi! How can I help?', inputPh: 'Type a command',
      working: 'Generating your homework…', capMsg: 'Cap reached. Connect your own agent to continue.',
      errGeneric: 'Could not generate the homework. Please try again.',
      errGenFail: 'Could not generate the homework. It did not count toward your 10. Please try again.',
      errGenTimeout: 'The homework took too long and did not finish. It did not count toward your 10. Please try again.',
      workingLong: 'It can take a few minutes. You can leave the app; we will let you know when it is ready.',
      jobReadyTitle: 'Your homework is ready',
      jobReadyToast: 'Your homework is ready ✓',
      jobFailTitle: 'Your homework could not be generated',
      jobFailBody: 'It did not count toward your 10. Open the app to try again.',
      jobResuming: 'Resuming your homework…',
      errCap: 'You have used all 10 homework slots in this browser.',
      clearAll: 'Clear all', removeFile: 'Remove', alreadyAttached: 'Already attached',
      pasteHere: 'Press and hold here, then choose Paste',
      pasteBtn: '📋 Paste', chooseFile: '📎 Choose file',
      pasteHold: 'Press and hold the box, then choose Paste.',
      pasteEmpty: 'Nothing to paste. Press and hold the box, then choose Paste.',
      pastedTable: 'pasted-table.tsv', pastedText: 'pasted-text.txt', pastedImage: 'screenshot.png',
      fileWarn: 'Some files may not be readable: {names}',
      extractWarn: 'There were problems reading files: {names}',
      requestMore: 'Request more homework',
      requestOk: 'Done: I added {added} homework. You now have {cap} ({rem} left).',
      requestNotYet: 'You still have {rem} left. When 1 is left you can ask for 10 more.',
      requestLimit: 'You reached the limit of {max} free homework. Connect your own xAI agent to keep going.',
      errDaily: 'Today the global free homework limit was reached. Try tomorrow or connect your own agent.',
      grupoL: 'Your group', grupoSub: 'Asked only once.', grupoPh: 'e.g. 3A',
      maestroL: 'Your teacher', maestroSub: 'So the group summary can reach them.', maestroPh: 'Teacher name',
      batchH: 'Prepare a batch for a teacher', batchLede: 'Pick a group or teacher and a date range. It builds a summary PDF with links and an email draft; nothing is sent on its own.',
      batchGrupo: 'Group', batchMaestro: 'Teacher', batchFrom: 'From', batchTo: 'To', batchGo: 'Prepare batch', batchSend: 'Send this draft',
      batchDone: 'Batch {id}: {n} homework from {m} students.', batchNoTo: 'No recipients: add the teacher email in the Maestros tab.',
      batchConfirm: 'Send this email to {to}? This really sends the message.',
      requestNeed: 'Tell me why you need them, or press again to send the request.',
      adminTitle: 'Directory (admin)',
      adminLede: 'Import the student or teacher list from Excel, CSV, Word, PDF or a pasted list.',
      adminKeyL: 'Admin key', adminUnlock: 'Enter', adminBad: 'Wrong key.',
      adminFilesH: 'File or list', adminFilesHint: 'Upload, drag or paste the list. Review the preview before saving.',
      adminPastePh: 'Paste a list here…', adminParse: 'Preview', adminSave: 'Save',
      adminPreview: '{n} rows ({added} new, {updated} already there).',
      adminSaved: 'Saved: {added} added, {updated} updated.',
      palH: 'Color palette', palHint: 'Pick the default palette or ask the agent to build one (for example “darker green background, gold buttons”).', palActive: 'default',
      installTitle: 'Save SI Agents to your home screen',
      installBtn: 'Install',
      installLater: 'Not now',
      installIos: 'Tap Share (the square with the arrow), then “Add to Home Screen”.',
      installSafari: 'In Safari: File > Add to Dock.',
      installFirefox: 'Firefox does not install apps. Save it as a bookmark.',
      installChrome: 'Tap Install to save it with the Ix Ajaw icon.'
    }
  };


  var SIA_API = 'https://script.google.com/macros/s/AKfycbx9qZ8UjUTzEovMp7sgck8WVznjbG2UtDCJdLoaN-Gb4J18h7qe8fJ2pJI_OxHpaIBb/exec';
  function siaApi(action, data) {
    return fetch(SIA_API, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(Object.assign({ action: action }, data || {}))
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (j) {
      if (j && (j.ok === false || j.error === 'limit')) {
        var err = new Error((j && j.error) || 'request failed');
        err.code = j && j.error;
        err.body = j;
        if (j && j.error === 'limit') throw err;
        if (j && j.ok === false) throw err;
      }
      return j;
    });
  }

  /* Long generations (e.g. COMPUTEC, 4+ minutes): Apps Script returns the 'generate' response through a one-time
     redirect that can be lost even when the job finished and was logged. Each generation carries its own jobId;
     after GEN_POLL_FIRST_MS, or as soon as the generate request fails in transit, the page asks 'jobStatus'
     until the job is done or failed. A failed job writes no row, so it never counts toward the 10. */
  var GEN_POLL_FIRST_MS = 20000, GEN_POLL_EVERY_MS = 6000, GEN_MAX_WAIT_MS = 9 * 60 * 1000, GEN_LOST_MS = 90000;
  function newJobId() {
    var a = new Uint8Array(16);
    try { crypto.getRandomValues(a); } catch (e) { for (var i = 0; i < a.length; i++) a[i] = Math.floor(Math.random() * 256); }
    return 'j' + Date.now().toString(36) + Array.prototype.map.call(a, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  /* v23: the job survives the page. Its id is kept in localStorage; when the tab comes back (visibilitychange,
     pageshow, focus), is reopened after being killed, or a "Tu tarea está lista" notification is tapped (?job=),
     polling resumes from the server record and the result opens. */
  var PENDING_KEY = 'sia-pending-job', PENDING_MAX_AGE_MS = 60 * 60 * 1000;
  var activeJob = null;
  function pendingGet() { try { var p = JSON.parse(localStorage.getItem(PENDING_KEY) || 'null'); return p && p.jobId ? p : null; } catch (e) { return null; } }
  function pendingSet(p) { try { if (p) localStorage.setItem(PENDING_KEY, JSON.stringify(p)); else localStorage.removeItem(PENDING_KEY); } catch (e) {} }
  var busyClock = null;
  function fmtElapsed(ms) { var s = Math.max(0, Math.floor(ms / 1000)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function busyClockStart(t0) {
    var el = document.getElementById('busyTime');
    clearInterval(busyClock);
    function draw() { if (el) el.textContent = fmtElapsed(Date.now() - t0); }
    draw(); busyClock = setInterval(draw, 1000);
  }
  function busyClockStop() { clearInterval(busyClock); busyClock = null; }
  function runGenerate(payload) {
    var jobId = newJobId();
    payload.jobId = jobId;
    var job = { jobId: jobId, browserId: payload.browserId, t0: Date.now(), lang: payload.lang };
    pendingSet(job);
    return watchJob(job, siaApi('generate', { jobId: jobId, payload: payload }));
  }
  // send = the 'generate' request (fresh job) or null (resume: status polling only)
  function watchJob(job, send) {
    var settled = false, polling = false, sendFailed = !send, pollTimer = null, firstTimer = null, inFlight = false, lateChecked = false;
    job.left = job.left || false;
    busyClockStart(job.t0);
    return new Promise(function (resolve, reject) {
      function finish(fn, v) {
        if (settled) return;
        settled = true; clearTimeout(pollTimer); clearTimeout(firstTimer);
        if (activeJob && activeJob.jobId === job.jobId) activeJob = null;
        pendingSet(null); busyClockStop();
        if (v && typeof v === 'object') v.jobId = job.jobId;
        jobNotify(job, fn === resolve && v && v.ok, v);
        fn(v);
      }
      activeJob = { jobId: job.jobId, job: job, kick: function () { if (settled) return; polling = true; clearTimeout(pollTimer); tick(); } };
      if (send) {
        send.then(function (res) { finish(resolve, res); }).catch(function (err) {
          // A real answer from the server (limit, cap, engine error) ends the job; anything else (redirect lost,
          // network, HTML instead of JSON, page frozen in the background) may still be running or done, so ask.
          if (err && err.body && err.body.error !== 'job_exists') { err.notCounted = true; finish(reject, err); return; }
          sendFailed = true;
          startPolling();
        });
        firstTimer = setTimeout(startPolling, GEN_POLL_FIRST_MS);
      } else startPolling();
      function startPolling() { if (polling || settled) return; polling = true; tick(); }
      function again() { clearTimeout(pollTimer); pollTimer = setTimeout(tick, GEN_POLL_EVERY_MS); }
      function tick() {
        if (settled || inFlight) return;
        if (Date.now() - job.t0 > GEN_MAX_WAIT_MS) {
          // back from a long absence: one last status check before giving up
          if (lateChecked) { var te = new Error('GEN_TIMEOUT'); te.notCounted = true; finish(reject, te); return; }
          lateChecked = true;
        }
        inFlight = true;
        siaApi('jobStatus', { jobId: job.jobId, browserId: job.browserId }).then(function (st) {
          inFlight = false;
          if (settled) return;
          if (st && st.status === 'done' && st.result) { finish(resolve, st.result); return; }
          if (st && st.status === 'failed') {
            var fe = new Error(st.error === 'timeout' ? 'GEN_TIMEOUT' : (st.error || 'failed'));
            fe.code = st.error; fe.body = st.body; fe.notCounted = true;
            finish(reject, fe); return;
          }
          // 'unknown' long after the send failed: the request never reached the server.
          if (st && st.status === 'unknown' && sendFailed && Date.now() - job.t0 > GEN_LOST_MS) {
            var le = new Error('GEN_LOST'); le.notCounted = true; finish(reject, le); return;
          }
          again();
        }).catch(function () { inFlight = false; again(); });
      }
    });
  }
  // The student left while the job ran: tell them it finished (system notification when the page is hidden
  // and permission was given; otherwise an in-app toast when they come back).
  var NOTIFY_ICON = 'icons/icon-192.png';
  function askNotifyPermission() {
    try {
      if (!('Notification' in window) || Notification.permission !== 'default') return;
      if (sessionStorage.getItem('sia-notify-asked')) return;
      sessionStorage.setItem('sia-notify-asked', '1');
      var p = Notification.requestPermission(function () {});
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }
  function systemNotify(title, body, jobId) {
    try {
      if (!('Notification' in window) || Notification.permission !== 'granted') return Promise.resolve(false);
      var url = new URL('./?job=' + encodeURIComponent(jobId), document.baseURI).href;
      var opts = { body: body || '', tag: 'sia-job-' + jobId, icon: NOTIFY_ICON, badge: NOTIFY_ICON, data: { url: url, jobId: jobId } };
      if (navigator.serviceWorker && navigator.serviceWorker.controller) {
        return navigator.serviceWorker.ready.then(function (reg) { return reg.showNotification(title, opts).then(function () { return true; }); }).catch(function () { return false; });
      }
      var n = new Notification(title, opts);
      n.onclick = function () { try { window.focus(); } catch (e) {} n.close(); };
      return Promise.resolve(true);
    } catch (e) { return Promise.resolve(false); }
  }
  function appToast(msg) {
    var el = document.getElementById('siaToast');
    if (!el) { el = document.createElement('div'); el.id = 'siaToast'; el.className = 'sia-toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = msg; el.hidden = false; el.classList.add('show');
    clearTimeout(appToast.t); appToast.t = setTimeout(function () { el.classList.remove('show'); setTimeout(function () { el.hidden = true; }, 300); }, 5000);
  }
  function jobNotify(job, ok, res) {
    var title = ok ? t('jobReadyTitle') : t('jobFailTitle');
    var body = ok ? String((res && res.title) || '') : t('jobFailBody');
    window.__siaLastNotify = { jobId: job.jobId, ok: !!ok, hidden: document.hidden, left: !!job.left, at: Date.now() };
    if (document.hidden) { systemNotify(title, body, job.jobId); job.toastOnReturn = ok ? t('jobReadyToast') : title; pendingToast = job.toastOnReturn; return; }
    if (job.left && ok) appToast(t('jobReadyToast'));
  }
  var pendingToast = '';
  function resumePending(jobIdHint) {
    var p = pendingGet();
    if (jobIdHint && (!p || p.jobId !== jobIdHint)) p = { jobId: jobIdHint, browserId: browserId(), t0: Date.now() - GEN_MAX_WAIT_MS + 60000 };
    if (!p) return false;
    if (activeJob && activeJob.jobId === p.jobId) { activeJob.kick(); return true; }
    if (lastResult && lastResult.jobId === p.jobId) { pendingSet(null); show('result'); return true; }
    if (Date.now() - p.t0 > PENDING_MAX_AGE_MS) { pendingSet(null); return false; }
    p.left = true;
    setBusy(true);
    watchJob(p, null).then(onGenerated).catch(onFail);
    return true;
  }
  function onReturn() {
    if (document.hidden) return;
    if (pendingToast) { appToast(pendingToast); pendingToast = ''; }
    if (activeJob) { activeJob.kick(); return; }
    if (pendingGet()) resumePending();
  }
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) { if (activeJob) activeJob.job.left = true; return; }
    onReturn();
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) onReturn(); });
  window.addEventListener('focus', onReturn);
  if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', function (e) {
    var d = e.data || {};
    if (d.type === 'sia-open-job' && d.jobId) {
      if (lastResult && lastResult.jobId === d.jobId) show('result');
      else resumePending(d.jobId);
    }
  });

  var CAP = 10;
  var files = [];
  var styleName = null;
  var styleBlob = null;
  var styleCatalog = [];
  var styleCatalogFailed = false;
  var styleTextCache = {};
  var customStyle = false;
  var styleReady = Promise.resolve();
  var lastResult = null;
  var lastHomework = null;
  try { lastHomework = JSON.parse(sessionStorage.getItem('sia-homework') || 'null'); } catch (e0) {}

  function lang() { return document.documentElement.lang === 'en' ? 'en' : 'es'; }
  function t(k, vars) {
    var s = (I18N[lang()] && I18N[lang()][k]) || I18N.es[k] || k;
    vars = vars || {};
    return String(s).replace(/\{(\w+)\}/g, function (_, n) { return vars[n] != null ? vars[n] : ''; });
  }
  function applyI18n() {
    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var html = t(el.getAttribute('data-i18n'));
      if (el.hasAttribute('data-i18n-html')) el.innerHTML = html;
      else el.textContent = html;
    });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
      var ph = t(el.getAttribute('data-i18n-ph'));
      el.setAttribute('placeholder', ph);
      if (el.id === 'filePaste') {
        el.setAttribute('data-placeholder', ph);
        el.setAttribute('aria-label', ph);
      }
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
    });
    document.querySelectorAll('.lang button').forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-lang') === lang() ? 'true' : 'false');
    });
    refreshMeterLabels();
    refreshStylePill();
    if (styleCatalog.length || styleCatalogFailed) renderMenuPalettes(styleCatalog);
    refreshInstallCopy();
  }
  document.querySelectorAll('.lang button').forEach(function (b) {
    b.addEventListener('click', function () {
      document.documentElement.lang = b.getAttribute('data-lang') || 'es';
      try { localStorage.setItem('sia-lang', document.documentElement.lang); } catch (e) {}
      applyI18n();
    });
  });
    
  function noteAt(id, msg) {
    var el = document.getElementById(id); if (!el) return;
    el.hidden = !msg; el.textContent = msg || '';
  }
  function applyRequestResult(r) {
    if (r && r.cap != null) { meter.cap = r.cap; meter.used = r.used; meter.remaining = Math.max(0, r.cap - r.used); meter.max = r.max || meter.max; refreshMeterLabels(); }
    return r;
  }
  function requestMoreMsg(r) {
    if (!r) return t('errGeneric');
    if (r.status === 'approved') return t('requestOk', { added: r.added, cap: r.cap, rem: r.remaining });
    if (r.status === 'limit') return t('requestLimit', { max: r.max || 200 });
    if (r.status === 'not_yet') return t('requestNotYet', { rem: r.remaining });
    return t('errGeneric');
  }
  function doRequestMore(reason) {
    return siaApi('requestMore', { browserId: browserId(), name: document.getElementById('sia-name').value.trim(), reason: reason || 'Uso intenso' }).then(applyRequestResult);
  }
  document.getElementById('btnRequestMore').addEventListener('click', function () {
    doRequestMore('Botón Pedir más tareas')
      .then(function (r) {
        noteAt('requestNote', requestMoreMsg(r));
        if (r && r.status === 'approved') setTimeout(function () { show('main'); }, 1400);
      })
      .catch(function (e) { noteAt('requestNote', t('errGeneric')); });
  });

  var adminFiles = [];
  var adminPreviewRows = [];
  function adminKeyVal() { return (document.getElementById('adminKey') && document.getElementById('adminKey').value) || (function(){ try { return sessionStorage.getItem('sia-admin-key') || ''; } catch (e) { return ''; } })(); }
  function setAdminSession(k) { try { if (k) sessionStorage.setItem('sia-admin-key', k); } catch (e) {} }
  function showAdminBody(on) {
    document.getElementById('adminGate').hidden = !!on;
    document.getElementById('adminBody').hidden = !on;
  }
  document.getElementById('btnAdminUnlock').addEventListener('click', function () {
    var k = document.getElementById('adminKey').value;
    siaApi('adminAuth', { adminKey: k }).then(function () {
      setAdminSession(k); showAdminBody(true); noteAt('adminGateNote', '');
    }).catch(function () { noteAt('adminGateNote', t('adminBad')); });
  });
  document.getElementById('btnAdminBack').addEventListener('click', function () { show('main'); });
  document.getElementById('adminFileInput').addEventListener('change', function () {
    Array.from(this.files || []).forEach(function (f) { adminFiles.push(f); });
    this.value = '';
    document.getElementById('adminFileList').textContent = adminFiles.map(function (f) { return f.name; }).join(', ');
  });
  document.getElementById('btnAdminParse').addEventListener('click', function () {
    noteAt('adminNote', t('working'));
    Promise.all(adminFiles.map(readFile)).then(function (encoded) {
      return siaApi('parseStudents', { adminKey: adminKeyVal(), files: encoded, text: document.getElementById('adminPaste').value, lang: lang() });
    }).then(function (r) {
      adminPreviewRows = (r && r.rows) || [];
      var box = document.getElementById('adminPreview');
      box.hidden = !adminPreviewRows.length;
      box.innerHTML = '';
      adminPreviewRows.forEach(function (row) {
        var div = document.createElement('div');
        div.className = 'admin-row' + (row.duplicate ? ' dup' : '');
        div.textContent = (row.duplicate ? '↺ ' : '+ ') + row.nombre + ' · ' + (row.grupo || '—') + ' · ' + (row.rol || '') + (row.email ? ' · ' + row.email : '') + (row.repeatedInFile ? ' · ⧉ ×' + row.repeatedInFile + ' en el archivo (se fusiona)' : '');
        box.appendChild(div);
      });
      document.getElementById('btnAdminSave').hidden = !adminPreviewRows.length;
      noteAt('adminNote', t('adminPreview', { n: adminPreviewRows.length, added: r.added, updated: r.updated }));
    }).catch(function (e) { noteAt('adminNote', (e && e.message) || t('errGeneric')); });
  });
  document.getElementById('btnAdminSave').addEventListener('click', function () {
    siaApi('saveStudents', { adminKey: adminKeyVal(), rows: adminPreviewRows }).then(function (r) {
      noteAt('adminNote', t('adminSaved', { added: r.added, updated: r.updated }));
    }).catch(function (e) { noteAt('adminNote', (e && e.message) || t('errGeneric')); });
  });

  try {
    var savedLang = localStorage.getItem('sia-lang');
    if (savedLang === 'en' || savedLang === 'es') document.documentElement.lang = savedLang;
  } catch (e) {}

  function browserId() {
    var k = 'sia-browser-id';
    try {
      var v = localStorage.getItem(k);
      if (v && v.length >= 8) return v;
      v = 'b-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
      localStorage.setItem(k, v);
      return v;
    } catch (e) {
      return 'b-session-' + Date.now();
    }
  }
  function ownKey() {
    try { return localStorage.getItem('sia-xai-key') || ''; } catch (e) { return ''; }
  }
  function setOwnKey(v) {
    try {
      if (v) localStorage.setItem('sia-xai-key', v);
      else localStorage.removeItem('sia-xai-key');
    } catch (e) {}
  }

  ['grupo', 'maestro'].forEach(function (k) {
    var el = document.getElementById('sia-' + k); if (!el) return;
    try { el.value = localStorage.getItem('sia-' + k) || ''; } catch (e) {}
    el.addEventListener('input', function () { try { localStorage.setItem('sia-' + k, el.value.trim()); } catch (e2) {} window.dispatchEvent(new CustomEvent('sia:profile')); });
  });
  var meter = { used: 0, cap: CAP, remaining: CAP };
  function refreshMeterLabels() {
    var label = t('tokens', { used: meter.used, cap: meter.cap });
    document.getElementById('meterLabel').textContent = label;
    var chip = document.getElementById('meterChip');
    var full = meter.remaining <= 0 && !ownKey();
    chip.classList.toggle('cap', full);
    chip.classList.toggle('ok', !full);
    window.dispatchEvent(new CustomEvent('sia:meter', { detail: { used: meter.used, cap: meter.cap, remaining: meter.remaining, max: meter.max || 200, full: full, ownKey: !!ownKey(), label: label } }));
    document.getElementById('capBig').textContent = meter.used + ' / ' + meter.cap;
    var atMax = meter.cap >= (meter.max || 200);
    var ct = document.getElementById('capTitle'), cl = document.getElementById('capLede');
    if (ct) ct.textContent = atMax ? t('capLimitTitle', { max: meter.max || 200 }) : t('capTitle', { cap: meter.cap });
    if (cl) cl.textContent = atMax ? t('capLimitLede', { max: meter.max || 200 }) : t('capLede', { cap: meter.cap });
  }
  // The counter is the server's per-student count (studentKey = matrícula, else the trimmed lowercased name).
  // Without a name it falls back to the per-browser count. Stale replies (name changed meanwhile) are ignored.
  var meterSeq = 0;
  function loadMeter() {
    var seq = ++meterSeq;
    siaApi('meter', { browserId: browserId(), studentKey: studentKey() })
      .then(function (res) {
        if (seq !== meterSeq) return;
        if (res && res.meter) { meter = res.meter; if (meter.remaining == null) meter.remaining = Math.max(0, (meter.cap || CAP) - (meter.used || 0)); }
        refreshMeterLabels();
      })
      .catch(function () {});
  }
  var meterTimer = null;
  ['sia-name', 'sia-matricula', 'sia-id'].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener('input', function () { clearTimeout(meterTimer); meterTimer = setTimeout(loadMeter, 600); });
  });

  function show(view) {
    ['main', 'result', 'list', 'cap', 'admin'].forEach(function (v) {
      document.getElementById('view-' + v).hidden = (v !== view);
    });
    window.scrollTo(0, 0);
  }

  document.getElementById('btnTareas').addEventListener('click', function () { openList(); });
  document.getElementById('btnNewFromResult').addEventListener('click', function () { show('main'); });
  document.getElementById('btnNewFromList').addEventListener('click', function () { show('main'); });

  // files
  var fileInput = document.getElementById('fileInput');
  var fileList = document.getElementById('fileList');
  var KNOWN_EXT = /\.(docx?|odt|rtf|xlsx?|ods|csv|tsv|pptx?|odp|pdf|txt|md|json|jpe?g|png|webp|heic|heif|gif)$/i;
  function fileKey(f) { return String(f.name || '') + '|' + String(f.size || 0) + '|' + String(f.lastModified || 0); }
  function showFileNote(msg) {
    var n = document.getElementById('fileNote');
    if (!n) return;
    n.hidden = !msg;
    n.textContent = msg || '';
    if (msg) setTimeout(function () { if (n.textContent === msg) n.hidden = true; }, 3500);
  }
  function renderFiles() {
    fileList.innerHTML = '';
    files.forEach(function (f, i) {
      var sEl = document.createElement('span');
      sEl.className = 'filepill';
      var nm = document.createElement('span');
      nm.className = 'filepill-name';
      nm.textContent = f.name;
      var x = document.createElement('button');
      x.type = 'button';
      x.className = 'filepill-x';
      x.setAttribute('aria-label', t('removeFile') + ' ' + f.name);
      x.textContent = '×';
      x.addEventListener('click', function (ev) {
        ev.preventDefault(); ev.stopPropagation();
        files.splice(i, 1);
        fileInput.value = '';
        renderFiles();
      });
      sEl.appendChild(nm);
      sEl.appendChild(x);
      fileList.appendChild(sEl);
    });
    var clr = document.getElementById('btnClearFiles');
    if (clr) clr.hidden = !files.length;
    updateFileWarn();
    window.dispatchEvent(new CustomEvent('sia:files', { detail: { n: files.length } }));
  }
  function addFiles(list, opts) {
    opts = opts || {};
    var added = 0, dup = 0;
    Array.from(list || []).forEach(function (f) {
      if (!f) return;
      var k = fileKey(f);
      if (files.some(function (x) { return fileKey(x) === k; })) { dup++; return; }
      files.push(f); added++;
    });
    fileInput.value = '';
    renderFiles();
    if (dup && !added) showFileNote(t('alreadyAttached'));
    else if (dup) showFileNote(t('alreadyAttached') + ' · ' + added + ' +');
    return { added: added, dup: dup };
  }
  function foldName(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\.[a-z0-9]{2,5}$/i, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function nameScore(q, n) {
    q = foldName(q); n = foldName(n);
    if (!q || !n) return 0;
    if (q === n) return 4;
    if (n.indexOf(q) >= 0 || q.indexOf(n) >= 0) return 3;
    var stop = { el: 1, la: 1, los: 1, las: 1, de: 1, del: 1, archivo: 1, file: 1, the: 1, mi: 1, my: 1 };
    var qt = q.split(' ').filter(function (w) { return w.length > 2 && !stop[w]; });
    if (!qt.length) return 0;
    var hit = qt.filter(function (w) { return n.indexOf(w) >= 0; }).length;
    return hit && hit >= Math.ceil(qt.length / 2) ? 1 + hit / qt.length : 0;
  }
  function b64ToFile(b64, name, mime) {
    var bin = atob(b64), arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new File([arr], name, { type: mime || 'application/octet-stream', lastModified: 1 });
  }
  function extHint(q) {
    q = String(q || '').toLowerCase();
    if (/\b(docx?|word)\b/.test(q)) return /\.docx?$/;
    if (/\b(xlsx?|excel|csv|hoja de c[aá]lculo|spreadsheet)\b/.test(q)) return /\.(xlsx?|csv|tsv)$/;
    if (/\bpdf\b/.test(q)) return /\.pdf$/;
    return null;
  }
  function attachByName(q) {
    show('main');
    var hint = extHint(q);
    var best = null, bs = 0;
    files.forEach(function (f) { if (hint && !hint.test(String(f.name).toLowerCase())) return; var sc = nameScore(q, f.name); if (sc > bs) { best = f; bs = sc; } });
    if (best) return Promise.resolve({ status: 'already', name: best.name });
    var pickName = hint
      ? siaApi('sourceList', { browserId: browserId() }).then(function (r) {
          var c = ((r && r.sources) || []).filter(function (x) { return hint.test(String(x.name).toLowerCase()); });
          var top = null, ts = -1;
          c.forEach(function (x) { var sc = nameScore(q, x.name); if (sc > ts) { top = x; ts = sc; } });
          return top ? top.name : q;
        }).catch(function () { return q; })
      : Promise.resolve(q);
    return pickName.then(function (nm) { return siaApi('sourceFetch', { browserId: browserId(), name: nm }); }).then(function (r) {
      if (r && r.found) {
        var res = addFiles([b64ToFile(r.dataBase64, r.name, r.mime)]);
        return { status: res.added ? 'source' : 'already', name: r.name };
      }
      try { fileInput.click(); } catch (e) {}
      return { status: 'picker', name: q };
    }).catch(function () { try { fileInput.click(); } catch (e) {} return { status: 'picker', name: q }; });
  }
  function attachUrl(url) {
    show('main');
    return siaApi('fetchUrl', { browserId: browserId(), url: url }).then(function (r) {
      var res = addFiles([b64ToFile(r.dataBase64, r.name, r.mime)]);
      return { status: res.added ? 'url' : 'already', name: r.name };
    }).catch(function (e) { return { status: 'error', error: String(e && e.message || e) }; });
  }
  function suggestFiles(mode) {
    var pick = files.slice(0, 2), total = 0;
    pick.forEach(function (f) { total += f.size || 0; });
    if (!pick.length || total > 6 * 1024 * 1024) return Promise.resolve({ ok: false, error: 'no_files_or_big' });
    return Promise.all(pick.map(readFile)).then(function (enc) {
      return siaApi('suggest', { browserId: browserId(), lang: lang(), mode: mode || 'summary', prompt: document.getElementById('prompt').value, files: enc });
    });
  }
  function removeFileNamed(name) {
    var f = String(name || '').toLowerCase();
    var before = files.length;
    files = files.filter(function (x) { return String(x.name || '').toLowerCase().indexOf(f) < 0; });
    fileInput.value = '';
    renderFiles();
    return before - files.length;
  }
  function htmlTableToTsv(html) {
    var doc = new DOMParser().parseFromString(html || '', 'text/html');
    var tables = doc.querySelectorAll('table');
    if (!tables.length) return '';
    var out = [];
    tables.forEach(function (tb) {
      tb.querySelectorAll('tr').forEach(function (tr) {
        var cells = [];
        tr.querySelectorAll('th,td').forEach(function (td) { cells.push((td.innerText || '').replace(/\s+/g, ' ').trim()); });
        if (cells.length) out.push(cells.join('\t'));
      });
      out.push('');
    });
    return out.join('\n').trim();
  }
  function ingestClipboardData(dt) {
    if (!dt) return Promise.resolve({ added: 0, dup: 0 });
    var got = [];
    if (dt.files && dt.files.length) Array.from(dt.files).forEach(function (f) { got.push(f); });
    var items = dt.items ? Array.from(dt.items) : [];
    items.forEach(function (it) {
      if (it.kind === 'file') {
        var f = it.getAsFile && it.getAsFile();
        if (f && !got.some(function (x) { return fileKey(x) === fileKey(f); })) got.push(f);
      }
    });
    var html = '';
    try { html = dt.getData && dt.getData('text/html') || ''; } catch (e) { html = ''; }
    var text = '';
    try { text = dt.getData && dt.getData('text/plain') || ''; } catch (e2) { text = ''; }
    var tsv = html ? htmlTableToTsv(html) : '';
    if (tsv) got.push(new File([tsv], t('pastedTable'), { type: 'text/tab-separated-values' }));
    else if (text && !got.length) got.push(new File([text], t('pastedText'), { type: 'text/plain' }));
    return Promise.resolve(addFiles(got));
  }
  function imageName(type) {
    if (type && type.indexOf('jpeg') >= 0) return t('pastedImage').replace(/\.png$/i, '.jpg');
    if (type && type.indexOf('webp') >= 0) return t('pastedImage').replace(/\.png$/i, '.webp');
    if (type && type.indexOf('gif') >= 0) return t('pastedImage').replace(/\.png$/i, '.gif');
    return t('pastedImage');
  }
  function filesFromClipboardItems(items) {
    items = items || [];
    var jobs = [];
    items.forEach(function (item) {
      var types = item.types || [];
      var hasHtml = types.indexOf('text/html') >= 0;
      var hasFile = types.some(function (tp) { return tp.indexOf('image/') === 0 || (tp !== 'text/html' && tp !== 'text/plain' && tp !== 'text/uri-list'); });
      types.forEach(function (type) {
        if (type === 'text/plain' && (hasHtml || hasFile)) return;
        if (type === 'text/uri-list') return;
        jobs.push(item.getType(type).then(function (blob) {
          if (type === 'text/html') {
            return blob.text().then(function (html) {
              var tsv = htmlTableToTsv(html);
              return tsv ? new File([tsv], t('pastedTable'), { type: 'text/tab-separated-values' }) : null;
            });
          }
          if (type.indexOf('image/') === 0) return new File([blob], imageName(type), { type: type });
          if (type === 'text/plain') {
            return blob.text().then(function (text) {
              return text ? new File([text], t('pastedText'), { type: 'text/plain' }) : null;
            });
          }
          var ext = (type.split('/')[1] || 'bin').replace(/[^a-z0-9]+/gi, '');
          return new File([blob], 'pegado.' + ext, { type: type });
        }).catch(function () { return null; }));
      });
    });
    return Promise.all(jobs).then(function (list) { return list.filter(Boolean); });
  }
  function fallbackReadText() {
    if (!navigator.clipboard || !navigator.clipboard.readText) return Promise.resolve({ added: 0, dup: 0, empty: true });
    return navigator.clipboard.readText().then(function (text) {
      if (!text) return { added: 0, dup: 0, empty: true };
      return addFiles([new File([text], t('pastedText'), { type: 'text/plain' })]);
    });
  }
  function pasteFromClipboard() {
    var run;
    if (navigator.clipboard && navigator.clipboard.read) {
      run = navigator.clipboard.read().then(function (items) {
        return filesFromClipboardItems(items).then(function (list) {
          if (list.length) return addFiles(list);
          return fallbackReadText();
        });
      }).catch(function () { return fallbackReadText(); });
    } else {
      run = fallbackReadText();
    }
    return run.catch(function () { return { added: 0, dup: 0, denied: true }; });
  }
  function resetPasteTarget() {
    if (!pasteEl) return;
    pasteEl.textContent = '';
    pasteEl.classList.add('is-empty');
    if (document.activeElement === pasteEl && pasteEl.blur) pasteEl.blur();
  }
  function syncPasteEmpty() {
    if (!pasteEl) return;
    pasteEl.classList.toggle('is-empty', !String(pasteEl.textContent || '').trim());
  }
  function updateFileWarn() {
    var el = document.getElementById('extractWarn');
    if (!el) return;
    var odd = files.filter(function (f) {
      var typ = f.type || '';
      return !KNOWN_EXT.test(f.name || '') && typ.indexOf('image/') !== 0 && typ.indexOf('text/') !== 0;
    });
    if (!odd.length) { if (!el.getAttribute('data-from-api')) { el.hidden = true; el.textContent = ''; } return; }
    el.hidden = false;
    el.removeAttribute('data-from-api');
    el.textContent = t('fileWarn', { names: odd.map(function (f) { return f.name; }).join(', ') });
  }
  fileInput.addEventListener('change', function () { addFiles(fileInput.files); });
  var btnClear = document.getElementById('btnClearFiles');
  if (btnClear) btnClear.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); files = []; fileInput.value = ''; renderFiles(); });
  var pasteEl = document.getElementById('filePaste');
  if (pasteEl) {
    pasteEl.addEventListener('paste', function (e) {
      e.preventDefault();
      e.stopPropagation();
      ingestClipboardData(e.clipboardData);
      resetPasteTarget();
    });
    pasteEl.addEventListener('input', syncPasteEmpty);
    pasteEl.addEventListener('blur', function () { pasteEl.textContent = ''; syncPasteEmpty(); });
    pasteEl.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === 'Return') { e.preventDefault(); }
    });
    pasteEl.addEventListener('drop', function (e) { e.preventDefault(); });
  }
  var btnPaste = document.getElementById('btnPaste');
  if (btnPaste) btnPaste.addEventListener('click', function (e) {
    e.preventDefault();
    pasteFromClipboard().then(function (r) {
      resetPasteTarget();
      if (r && r.denied) showFileNote(t('pasteHold'));
      else if (!r || (!r.added && !r.dup)) showFileNote(t('pasteEmpty'));
    }).catch(function () {
      resetPasteTarget();
      if (pasteEl) pasteEl.focus();
      showFileNote(t('pasteHold'));
    });
  });
  var btnChoose = document.getElementById('btnChooseFile');
  if (btnChoose) btnChoose.addEventListener('click', function (e) {
    e.preventDefault();
    try { fileInput.click(); } catch (err) {}
  });
  function bindFileDrop(zone, onFiles) {
    if (!zone) return;
    ['dragenter', 'dragover'].forEach(function (ev) {
      zone.addEventListener(ev, function (e) {
        if (!(e.dataTransfer && Array.prototype.indexOf.call(e.dataTransfer.types || [], 'Files') >= 0)) return;
        e.preventDefault();
        e.stopPropagation();
        zone.classList.add('over');
      });
    });
    zone.addEventListener('dragleave', function (e) {
      if (!zone.contains(e.relatedTarget)) zone.classList.remove('over');
    });
    zone.addEventListener('drop', function (e) {
      e.preventDefault();
      e.stopPropagation();
      zone.classList.remove('over');
      var list = e.dataTransfer && e.dataTransfer.files;
      if (list && list.length) onFiles(list);
    });
  }
  bindFileDrop(document.querySelector('.drop[data-kind="files"]'), function (list) { addFiles(list); });
  bindFileDrop(document.querySelector('.drop[data-kind="prompt"]'), function (list) {
    var f = list[0];
    if (!f || !isTextStyle(f)) { showError(t('promptDropText')); return; }
    readTextFile(f).then(function (text) {
      var ta = document.getElementById('prompt');
      ta.value = text;
      showError('');
    }).catch(function () { showError(t('errGeneric')); });
  });
  bindFileDrop(document.querySelector('.drop[data-kind="style"]'), function (list) {
    if (list[0]) applyStyleFile(list[0]);
  });
  document.addEventListener('paste', function (e) {
    var tEl = e.target;
    if (tEl && tEl.closest && tEl.closest('textarea, input, .lea-in, #adminPaste, #adminKey, #userKey, #sia-name, #prompt, #filePaste, .paste-target')) return;
    if (e.clipboardData && ((e.clipboardData.files && e.clipboardData.files.length) || (e.clipboardData.types && Array.prototype.slice.call(e.clipboardData.types).some(function (x) { return /^image\//.test(x) || x === 'Files' || x === 'text/html'; })))) {
      e.preventDefault();
      ingestClipboardData(e.clipboardData);
    }
  });

  function isTextStyle(file) {
    var name = String(file && file.name || '').toLowerCase();
    var mime = String(file && file.type || '').toLowerCase();
    if (mime.indexOf('text/') === 0) return true;
    return /\.(css|txt|md|json|csv|tsv)$/.test(name);
  }
  function styleMime(file) {
    var mime = String(file && file.type || '').toLowerCase();
    if (mime) return mime;
    var name = String(file && file.name || '').toLowerCase();
    if (/\.pdf$/.test(name)) return 'application/pdf';
    if (/\.png$/.test(name)) return 'image/png';
    if (/\.jpe?g$/.test(name)) return 'image/jpeg';
    if (/\.gif$/.test(name)) return 'image/gif';
    if (/\.webp$/.test(name)) return 'image/webp';
    if (/\.svg$/.test(name)) return 'image/svg+xml';
    if (/\.docx$/.test(name)) return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    if (/\.doc$/.test(name)) return 'application/msword';
    return 'application/octet-stream';
  }
  function styleById(id) {
    for (var i = 0; i < styleCatalog.length; i++) if (styleCatalog[i].id === id) return styleCatalog[i];
    return null;
  }
  function defaultStyleEntry() {
    for (var i = 0; i < styleCatalog.length; i++) if (styleCatalog[i].default) return styleCatalog[i];
    return null;
  }
  function refreshStylePill() {
    var pill = document.getElementById('stylePill');
    if (!pill) return;
    if (styleName) {
      pill.textContent = styleName;
      pill.classList.remove('default');
    } else {
      pill.textContent = t('styleDefault');
      pill.classList.add('default');
    }
    window.dispatchEvent(new CustomEvent('sia:style', { detail: { name: styleName || '', custom: !!customStyle } }));
  }
  function setStyleClearVisible(on) {
    var btn = document.getElementById('styleClear');
    if (btn) btn.hidden = !on;
  }
  function styleFileFromText(name, text) {
    try { return new File([text], name, { type: 'text/css' }); }
    catch (e) {
      var blob = new Blob([text], { type: 'text/css' });
      blob.name = name;
      return blob;
    }
  }
  function buildStyleSelect(list) {
    var sel = document.getElementById('styleSelect');
    if (!sel) return;
    var previous = sel.value;
    var groups = [];
    var by = {};
    list.forEach(function (entry) {
      if (!entry || !entry.id) return;
      var g = entry.group || '';
      if (!by[g]) { by[g] = []; groups.push(g); }
      by[g].push(entry);
    });
    sel.innerHTML = '';
    groups.forEach(function (g) {
      var og = document.createElement('optgroup');
      og.label = g;
      by[g].forEach(function (entry) {
        var opt = document.createElement('option');
        opt.value = entry.id;
        opt.textContent = entry.name || entry.id;
        og.appendChild(opt);
      });
      sel.appendChild(og);
    });
    var keep = styleById(previous);
    var def = defaultStyleEntry();
    sel.value = keep ? keep.id : (def ? def.id : (list[0] ? list[0].id : ''));
  }
  function applySelectedStyle() {
    customStyle = false;
    setStyleClearVisible(false);
    var input = document.getElementById('styleInput');
    if (input) input.value = '';
    var sel = document.getElementById('styleSelect');
    var entry = styleById(sel && sel.value);
    if (!entry || entry.default) {
      styleBlob = null;
      styleName = null;
      refreshStylePill();
      styleReady = Promise.resolve();
      return styleReady;
    }
    var requested = entry.id;
    styleName = entry.name || entry.id;
    refreshStylePill();
    var pending = styleTextCache[entry.id]
      ? Promise.resolve(styleTextCache[entry.id])
      : fetch('estilos/' + entry.file, { cache: 'no-cache' }).then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          return r.text();
        }).then(function (text) { styleTextCache[entry.id] = text; return text; });
    styleReady = pending.then(function (text) {
      var now = document.getElementById('styleSelect');
      if (customStyle || !now || now.value !== requested) return;
      styleBlob = styleFileFromText(entry.file, text);
      styleName = entry.name || entry.id;
      refreshStylePill();
    }).catch(function () {
      if (customStyle) return;
      var now = document.getElementById('styleSelect');
      if (now && now.value !== requested) return;
      styleBlob = null;
      styleName = null;
      var def = defaultStyleEntry();
      if (now && def) now.value = def.id;
      refreshStylePill();
      showError(t('styleFetchFail'));
    });
    return styleReady;
  }
  var STYLE_SHORT = {
    'verde-selva': 'Verde Selva',
    'rosa-melocoton': 'Rosa Melocotón',
    'rosa-algodon': 'Rosa Algodón',
    'rosa-lavanda': 'Rosa Lavanda',
    'azul-noche': 'Azul Noche',
    'azul-acero': 'Azul Acero'
  };
  function renderMenuPalettes(list) {
    var box = document.getElementById('menuPalList');
    if (!box) return;
    box.innerHTML = '';
    if (!list || !list.length) {
      var empty = document.createElement('p');
      empty.className = 'fine';
      empty.textContent = t('menuPalettesEmpty');
      box.appendChild(empty);
      return;
    }
    list.forEach(function (entry) {
      if (!entry || !entry.file) return;
      var a = document.createElement('a');
      a.className = 'menu-pal';
      a.href = 'estilos/' + entry.file;
      a.setAttribute('download', entry.file);
      var label = STYLE_SHORT[entry.id] || entry.name || entry.id;
      var sw = document.createElement('span');
      sw.className = 'sw';
      sw.setAttribute('aria-hidden', 'true');
      var pal = entry.palette || {};
      var colors = ['top', 'bottom', 'panel', 'button', 'accent2'].map(function (k) { return pal[k]; }).filter(Boolean);
      if (!colors.length && entry.source_colors) colors = entry.source_colors.slice(0, 5);
      colors.forEach(function (c) {
        var i = document.createElement('i');
        i.style.background = c;
        sw.appendChild(i);
      });
      var pn = document.createElement('span');
      pn.className = 'pn';
      pn.textContent = label;
      a.appendChild(sw);
      a.appendChild(pn);
      if (entry.name && entry.name !== label) a.title = entry.name;
      box.appendChild(a);
    });
  }
  function loadStyleCatalog() {
    var sel = document.getElementById('styleSelect');
    return fetch('estilos/styles.json', { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (list) {
      if (!Array.isArray(list) || !list.length) throw new Error('bad catalog');
      styleCatalogFailed = false;
      styleCatalog = list;
      buildStyleSelect(list);
      renderMenuPalettes(list);
    }).catch(function () {
      styleCatalogFailed = true;
      renderMenuPalettes(null);
      if (sel && !sel.options.length) {
        var opt = document.createElement('option');
        opt.value = 'verde-selva';
        opt.textContent = t('styleDefault');
        sel.appendChild(opt);
      }
    });
  }
  function applyStyleFile(file) {
    customStyle = true;
    styleBlob = file;
    styleName = file.name;
    refreshStylePill();
    setStyleClearVisible(true);
    showError('');
  }
  document.getElementById('styleInput').addEventListener('change', function () {
    if (this.files[0]) applyStyleFile(this.files[0]);
  });
  var styleSel = document.getElementById('styleSelect');
  if (styleSel) styleSel.addEventListener('change', function () { applySelectedStyle(); });
  var styleClear = document.getElementById('styleClear');
  if (styleClear) styleClear.addEventListener('click', function (e) {
    e.preventDefault();
    e.stopPropagation();
    applySelectedStyle();
  });
  loadStyleCatalog();

  var revealAppPalettes = function () {};
  (function setupStyleMenu() {
    var btn = document.getElementById('btnStyleMenu');
    var panel = document.getElementById('styleMenu');
    var back = document.getElementById('styleMenuBack');
    var closeBtn = document.getElementById('styleMenuClose');
    if (!btn || !panel || !back || !closeBtn) return;
    var open = false;
    var hideTimer = null;
    function place() {
      var header = document.querySelector('.top');
      var h = header ? Math.ceil(header.getBoundingClientRect().height) : 64;
      document.documentElement.style.setProperty('--menu-top', (h + 8) + 'px');
    }
    function focusables() {
      return Array.prototype.filter.call(panel.querySelectorAll('a[href], button:not([disabled])'), function (el) {
        return el.getClientRects().length > 0;
      });
    }
    function focusInMenu(el) {
      if (el && panel.contains(el)) {
        try { el.scrollIntoView({ block: 'nearest' }); } catch (e) {}
        if (el.focus) el.focus({ preventScroll: true });
        return;
      }
      closeBtn.focus();
    }
    function openMenu(focusEl) {
      place();
      if (hideTimer) { clearTimeout(hideTimer); hideTimer = null; }
      back.hidden = false;
      panel.hidden = false;
      open = true;
      btn.setAttribute('aria-expanded', 'true');
      document.body.classList.add('style-menu-open');
      requestAnimationFrame(function () {
        back.classList.add('is-open');
        panel.classList.add('is-open');
        requestAnimationFrame(function () { focusInMenu(focusEl); });
      });
    }
    revealAppPalettes = function () {
      var box = document.getElementById('paletteBox');
      if (!box) return;
      if (open) focusInMenu(box);
      else openMenu(box);
    };
    function closeMenu() {
      if (!open) return;
      open = false;
      btn.setAttribute('aria-expanded', 'false');
      back.classList.remove('is-open');
      panel.classList.remove('is-open');
      document.body.classList.remove('style-menu-open');
      hideTimer = setTimeout(function () {
        if (open) return;
        back.hidden = true;
        panel.hidden = true;
      }, 240);
      btn.focus();
    }
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      if (open) closeMenu(); else openMenu();
    });
    closeBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      closeMenu();
    });
    back.addEventListener('click', function () { closeMenu(); });
    document.addEventListener('click', function (e) {
      if (!open) return;
      if (panel.contains(e.target) || btn.contains(e.target)) return;
      closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (!open) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeMenu();
        return;
      }
      if (e.key !== 'Tab') return;
      var items = focusables();
      if (!items.length) { e.preventDefault(); return; }
      var first = items[0];
      var last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
    window.addEventListener('resize', function () { if (open) place(); });
  })();

  function readTextFile(file) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onload = function () { resolve(String(r.result || '')); };
      r.onerror = reject;
      r.readAsText(file);
    });
  }
  function readFile(file) {
    return new Promise(function (resolve, reject) {
      var r = new FileReader();
      r.onload = function () {
        var res = String(r.result || '');
        var b64 = res.replace(/^data:[^;]+;base64,/, '');
        resolve({ name: file.name, mime: file.type || 'application/octet-stream', dataBase64: b64 });
      };
      r.onerror = reject;
      r.readAsDataURL(file);
    });
  }

  function setBusy(on) {
    document.getElementById('busy').hidden = !on;
    if (!on) busyClockStop();
    else { var bt = document.getElementById('busyTime'); if (bt && !busyClock) bt.textContent = '0:00'; }
    document.getElementById('btnGenerate').disabled = !!on;
  }
  function showError(msg) {
    var el = document.getElementById('formError');
    el.hidden = !msg;
    el.textContent = msg || '';
  }
  function studentKey() {
    var idEl = document.getElementById('sia-matricula') || document.getElementById('sia-id');
    var raw = idEl && String(idEl.value || '').trim() ? idEl.value : (document.getElementById('sia-name') ? document.getElementById('sia-name').value : '');
    return String(raw || '').trim().toLowerCase();
  }
  function applyServerCount(res) {
    if (!res) return;
    if (res.used != null && res.limit != null) {
      meter.used = Number(res.used) || 0;
      meter.cap = Number(res.limit) || meter.cap;
      meter.remaining = Math.max(0, meter.cap - meter.used);
      refreshMeterLabels();
      return;
    }
    if (res.meter) {
      meter = res.meter;
      if (meter.remaining == null) meter.remaining = Math.max(0, (meter.cap || CAP) - (meter.used || 0));
      refreshMeterLabels();
    }
  }
  var STYLE_TEXT_MAX = 200 * 1024;
  var STYLE_FILE_MAX = 5 * 1024 * 1024;
  function prepareStyle() {
    if (!styleBlob) return Promise.resolve(null);
    if (isTextStyle(styleBlob)) {
      if (styleBlob.size > STYLE_TEXT_MAX) return Promise.reject(new Error('STYLE_CSS_BIG'));
      return readTextFile(styleBlob).then(function (text) { return { styleCss: text }; });
    }
    if (styleBlob.size > STYLE_FILE_MAX) return Promise.reject(new Error('STYLE_FILE_BIG'));
    return readFile(styleBlob).then(function (enc) {
      return { styleFile: { name: enc.name, mimeType: styleMime(styleBlob), base64: enc.dataBase64 } };
    });
  }

  document.getElementById('formMain').addEventListener('submit', function (e) {
    e.preventDefault();
    showError('');
    if (meter.remaining <= 0 && !ownKey()) { if (studentKey()) showError(t('limitHit')); else show('cap'); return; }
    var prompt = document.getElementById('prompt').value.trim();
    if (!prompt) { showError(t('promptHint')); return; }
    askNotifyPermission();
    setBusy(true);
    // NIIF/IFRS: matching norms (normas/normas.json) go with the prompt so the homework cites the right standard
    var normsReady = window.SIANorms ? window.SIANorms.augment(prompt, lang()) : Promise.resolve({ prompt: prompt, codes: [] });
    styleReady.then(function () {
      return Promise.all([Promise.all(files.map(readFile)), prepareStyle(), normsReady]);
    }).then(function (pair) {
      var payload = {
        browserId: browserId(),
        name: document.getElementById('sia-name').value.trim(),
        studentKey: studentKey(),
        prompt: (pair[2] && pair[2].prompt) || prompt,
        lang: lang(),
        styleName: styleName || paletteLabel(),
        files: pair[0],
        grupo: '',
        maestro: '',
        userApiKey: ownKey(),
        palette: activePalette(),
        // 'upload' = the student's own style file; 'preset' = a style from the list (logged by its name)
        styleSource: customStyle ? 'upload' : (styleBlob ? 'preset' : 'default')
      };
      if (pair[1] && pair[1].styleCss != null) payload.styleCss = pair[1].styleCss;
      if (pair[1] && pair[1].styleFile) payload.styleFile = pair[1].styleFile;
      runGenerate(payload)
        .then(onGenerated)
        .catch(onFail);
    }).catch(function (err) {
      setBusy(false);
      var code = err && err.message;
      if (code === 'STYLE_CSS_BIG') showError(t('styleTooBigText'));
      else if (code === 'STYLE_FILE_BIG') showError(t('styleTooBigFile'));
      else showError(t('errGeneric'));
    });
  });

  function onGenerated(res) {
    setBusy(false);
    if (res && res.error === 'limit') { applyServerCount(res); showError(t('limitHit')); return; }
    if (!res || !res.ok) { showError(t('errGeneric')); return; }
    lastResult = res;
    if (res.homework) { lastHomework = res.homework; try { sessionStorage.setItem('sia-homework', JSON.stringify(res.homework)); } catch (e) {} }
    applyServerCount(res);
    window.dispatchEvent(new CustomEvent('sia:generated', { detail: res }));
    var ew = document.getElementById('extractWarn');
    var warns = (res.extraction && res.extraction.warnings) || [];
    if (ew && warns.length) {
      ew.hidden = false;
      ew.setAttribute('data-from-api', '1');
      ew.textContent = t('extractWarn', { names: warns.map(function (w) { return w.file || w.text || w; }).join(', ') });
    } else if (ew) { ew.hidden = true; ew.removeAttribute('data-from-api'); }
    var name = res.name || t('namePh');
    document.getElementById('resultLede').textContent = t('resultLede', { name: name });
    document.getElementById('resultTitle').textContent = res.title || '';
    var metaEl = document.getElementById('resultMeta');
    if (metaEl) { metaEl.textContent = ''; metaEl.hidden = true; }
    document.getElementById('resultName').textContent = name + ' · ' + (styleName || paletteLabel());
    document.getElementById('btnDownload').href = res.pdfUrl;
    document.getElementById('btnWa').href = res.waUrl;
    show('result');
    showInlinePdf(res);
  }
  /* PDF in the app (pdf-viewer.js): drawn inline in the result card; "Ver PDF" / a tap opens the full-screen viewer,
     "Enviar por WhatsApp" sends the PDF file through the share sheet. A Drive link never leaves the app. */
  var inlineState = null;
  function pdfInfo(url, title) { return { url: url || '', title: title || '' }; }
  function openPdf(url, title) {
    if (!window.SIAPdf || !url || url === '#') return false;
    window.SIAPdf.open(pdfInfo(url, title));
    return true;
  }
  function sendHint() {
    var m = document.getElementById('siaPdfMsg'); if (!m) return;
    var p = document.createElement('p'); p.textContent = t('pdfSendHint');
    m.innerHTML = ''; m.className = 'sia-pdf-msg toast'; m.appendChild(p); m.hidden = false;
    setTimeout(function () { if (m.classList.contains('toast')) m.hidden = true; }, 3500);
  }
  function showInlinePdf(res) {
    var box = document.getElementById('pdfInline');
    if (!box) return;
    if (inlineState && window.SIAPdf) { window.SIAPdf.destroy(inlineState); inlineState = null; }
    box.innerHTML = '';
    if (!window.SIAPdf || !res || !res.pdfUrl) return;
    var me = res.pdfUrl; box.setAttribute('data-url', me);
    window.SIAPdf.load(res.pdfUrl).then(function (r) {
      pdfReady[window.SIAPdf.driveId(me) || me] = r.bytes;
      if (box.getAttribute('data-url') !== me) return;
      var hint = document.createElement('span'); hint.className = 'pdf-inline-hint'; hint.textContent = t('pdfTapHint');
      var pages = document.createElement('div'); pages.className = 'sia-pdf-pages';
      box.innerHTML = ''; box.appendChild(hint); box.appendChild(pages);
      return window.SIAPdf.renderInto(pages, r.bytes, { maxPages: 3, scrollRoot: box }).then(function (st) { inlineState = st; box.setAttribute('data-state', 'ready'); });
    }).catch(function () { box.setAttribute('data-state', 'error'); });
  }
  (function wirePdfButtons() {
    var dl = document.getElementById('btnDownload'), wa = document.getElementById('btnWa'), box = document.getElementById('pdfInline');
    function cur() { return lastResult || {}; }
    if (dl) dl.addEventListener('click', function (e) { if (openPdf(cur().pdfUrl, cur().title)) e.preventDefault(); });
    if (box) box.addEventListener('click', function () { openPdf(cur().pdfUrl, cur().title); });
    if (wa) wa.addEventListener('click', function (e) {
      var r = cur(); if (!window.SIAPdf || !r.pdfUrl) return;
      e.preventDefault();
      // bytes already loaded for the inline preview: share right inside this tap (iOS needs the gesture)
      var ready = pdfReady[window.SIAPdf.driveId(r.pdfUrl) || r.pdfUrl];
      if (ready) window.SIAPdf.share(pdfInfo(r.pdfUrl, r.title), ready);
      else openPdf(r.pdfUrl, r.title);
    });
  })();
  var pdfReady = {};
  function rememberPdf(url) {
    if (!window.SIAPdf || !url) return;
    window.SIAPdf.load(url).then(function (r) { pdfReady[window.SIAPdf.driveId(url) || url] = r.bytes; }, function () { });
  }
  function onFail(err) {
    setBusy(false);
    var msg = (err && (err.message || err)) ? String(err.message || err) : '';
    if ((err && err.code === 'limit') || msg === 'limit') { applyServerCount(err && err.body); showError(t('limitHit')); return; }
    if (msg.indexOf('CAP_REACHED') !== -1) { show('cap'); return; }
    if (msg.indexOf('DAILY_CAP') !== -1) { showError(t('errDaily')); return; }
    if (msg === 'STYLE_CSS_BIG') { showError(t('styleTooBigText')); return; }
    if (msg === 'STYLE_FILE_BIG') { showError(t('styleTooBigFile')); return; }
    if (msg === 'GEN_TIMEOUT') { showError(t('errGenTimeout')); refreshMeterAfterFail(); return; }
    showError(t('errGenFail'));
    refreshMeterAfterFail();
  }
  // The server only counts a homework when its row is written, so after a failure re-read the real count.
  function refreshMeterAfterFail() {
    try {
      siaApi('meter', { browserId: browserId(), studentKey: studentKey() }).then(function (r) { if (r && r.meter) applyServerCount(r); }).catch(function () {});
    } catch (e) {}
  }

  function renderList(items) {
    var ul = document.getElementById('hwList');
    ul.innerHTML = '';
    if (!items || !items.length) {
      var p = document.createElement('li');
      p.className = 'item';
      p.innerHTML = '<div><h2></h2></div>';
      p.querySelector('h2').textContent = t('emptyList');
      ul.appendChild(p);
    } else {
      items.forEach(function (it) {
        var li = document.createElement('li');
        li.className = 'item';
        var wa = 'https://wa.me/?text=' + encodeURIComponent((lang() === 'en' ? 'SI Agents homework: ' : 'Tarea SI Agents: ') + (it.description || '') + ' — ' + (it.pdfUrl || ''));
        li.innerHTML = '<div><h2></h2><p class="meta"></p></div><div class="item-acts"><a target="_blank" rel="noopener" class="open"></a><a target="_blank" rel="noopener" class="wa"></a></div>';
        li.querySelector('h2').textContent = it.description || it.prompt || '';
        li.querySelector('.meta').textContent = (it.local || '') + ' · ' + (it.name || '');
        var a = li.querySelector('.open'); a.href = it.pdfUrl || '#'; a.textContent = t('open');
        var w = li.querySelector('.wa'); w.href = wa; w.textContent = t('share');
        var ttl = it.description || it.prompt || '';
        a.addEventListener('click', function (e) { if (openPdf(it.pdfUrl, ttl)) e.preventDefault(); });
        w.addEventListener('click', function (e) { if (openPdf(it.pdfUrl, ttl)) { e.preventDefault(); sendHint(); } });
        ul.appendChild(li);
      });
    }
    renderTeam();
    show('list');
  }
  /* Team test homework: curated static team-tasks.json (same folder), shown to everyone under "Mis tareas". */
  var teamTasks = null;
  function teamItem(text, cls) {
    var li = document.createElement('li');
    li.className = 'item' + (cls ? ' ' + cls : '');
    li.innerHTML = '<div><h2></h2></div>';
    li.querySelector('h2').textContent = text;
    return li;
  }
  function renderTeam() {
    var ul = document.getElementById('teamList');
    if (!ul) return;
    if (teamTasks === null) {
      ul.innerHTML = '';
      ul.appendChild(teamItem(t('teamLoading'), 'team-msg'));
      loadTeam();
      return;
    }
    ul.innerHTML = '';
    if (!teamTasks.length) { ul.appendChild(teamItem(t('teamEmpty'), 'team-msg')); return; }
    teamTasks.forEach(function (it) {
      var li = document.createElement('li');
      li.className = 'item team';
      li.innerHTML = '<div><p class="meta team-ej"></p><h2></h2><p class="meta team-sum"></p><p class="meta team-date"></p></div><div class="item-acts"><a target="_blank" rel="noopener" class="open"></a></div>';
      li.querySelector('.team-ej').textContent = t('teamEj', { n: it.ej });
      li.querySelector('h2').textContent = it.title || it.prompt || '';
      li.querySelector('.team-sum').textContent = it.summary || '';
      li.querySelector('.team-date').textContent = it.dateLabel || it.date || '';
      var a = li.querySelector('.open');
      a.href = /^https:\/\/drive\.google\.com\//.test(it.pdfUrl || '') ? it.pdfUrl : '#';
      a.textContent = t('openPdf');
      a.addEventListener('click', function (e) { if (a.getAttribute('href') !== '#' && openPdf(a.href, li.querySelector('h2').textContent)) e.preventDefault(); });
      ul.appendChild(li);
    });
  }
  var teamLoading = false;
  function loadTeam() {
    if (teamLoading) return;
    teamLoading = true;
    fetch('team-tasks.json', { cache: 'no-cache' })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (d) { teamTasks = (d && Array.isArray(d.items)) ? d.items : []; })
      .catch(function () { teamTasks = []; })
      .then(function () { teamLoading = false; renderTeam(); });
  }
  function openList() {
    siaApi('list', { browserId: browserId() })
      .then(function (res) { renderList((res && res.items) || []); })
      .catch(function () { renderList([]); });
  }

  document.getElementById('btnSaveKey').addEventListener('click', function () {
    var v = document.getElementById('userKey').value.trim();
    if (!v) return;
    setOwnKey(v);
    document.getElementById('userKey').value = '';
    var note = document.getElementById('keyNote');
    note.hidden = false;
    note.textContent = t('keySaved');
    refreshMeterLabels();
    show('main');
  });


  /* ---------- palettes (per browser, localStorage) ---------- */
  var PAL_KEY = 'sia-palettes', PAL_DEF = 'sia-palette-default';
  var BUILTIN_PALETTES = [
    { id: 'verde-selva', name: 'SI Agents – Verde Selva (Valeria)', builtin: true,
      top: '#00112D', bottom: '#1A2613', panel: '#0B334F', button: '#FECE61', accent: '#CB9A47', accent2: '#0CB3C7', text: '#FFFFFF' },
    { id: 'valeria-navy', name: 'Estilo SI Agents de Valeria (Navy)', builtin: true,
      top: '#00112D', bottom: '#002E55', panel: '#002E55', button: '#FECE61', accent: '#CB9A47', accent2: '#0CB3C7', text: '#FFFFFF' },
    { id: 'caribe', name: 'Caribe Turquesa', builtin: true,
      top: '#002A3A', bottom: '#006D95', panel: '#00405A', button: '#59D4DF', accent: '#CB9A47', accent2: '#FECE61', text: '#FFFFFF' }
  ];
  var HEX = /^#[0-9a-fA-F]{6}$/;
  function lsJSON(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function customPalettes() { var a = lsJSON(PAL_KEY, []); return Array.isArray(a) ? a.filter(function (p) { return p && p.id && p.name; }) : []; }
  function allPalettes() { return BUILTIN_PALETTES.concat(customPalettes()); }
  function findPalette(q) {
    if (!q) return null;
    var all = allPalettes(), f = function (x) { return String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
    var fq = f(q);
    return all.filter(function (p) { return p.id === q || f(p.name) === fq; })[0]
      || all.filter(function (p) { return f(p.name).indexOf(fq) >= 0 || fq.indexOf(f(p.id).replace(/-/g, ' ')) >= 0; })[0] || null;
  }
  function activePaletteId() { try { return localStorage.getItem(PAL_DEF) || 'verde-selva'; } catch (e) { return 'verde-selva'; } }
  function activePalette() { return findPalette(activePaletteId()) || BUILTIN_PALETTES[0]; }
  function paletteLabel() { return activePalette().name; }
  function cleanPalette(p, base) {
    base = base || activePalette();
    var o = { id: p.id || ('custom-' + Date.now().toString(36)), name: String(p.name || 'Mi paleta').slice(0, 60) };
    ['top', 'bottom', 'panel', 'button', 'accent', 'accent2', 'text'].forEach(function (k) { o[k] = HEX.test(p[k] || '') ? p[k].toUpperCase() : base[k]; });
    return o;
  }
  function applyPalette(p) {
    var r = document.documentElement.style;
    var mid = 'color-mix(in srgb,' + p.top + ' 50%,' + p.bottom + ' 50%)';
    r.setProperty('--navy', p.top);
    r.setProperty('--bg', 'linear-gradient(180deg,' + p.top + ' 0%,' + p.top + ' 45%,' + mid + ' 75%,' + p.bottom + ' 100%)');
    r.setProperty('--panel', p.panel); r.setProperty('--panel-solid', p.panel); r.setProperty('--deep', p.panel);
    r.setProperty('--gold-lt', p.button); r.setProperty('--gold', p.accent); r.setProperty('--teal', p.accent2);
    r.setProperty('--line', 'color-mix(in srgb,' + p.accent + ' 45%, transparent)');
    r.setProperty('--white', p.text);
    document.documentElement.setAttribute('data-palette', p.id);
    renderPalettes();
  }
  function setDefaultPalette(idOrName) {
    var p = findPalette(idOrName); if (!p) return null;
    try { localStorage.setItem(PAL_DEF, p.id); } catch (e) {}
    applyPalette(p); return p;
  }
  function savePalette(p, makeDefault) {
    var c = cleanPalette(p), list = customPalettes().filter(function (x) { return x.id !== c.id && x.name !== c.name; });
    list.push(c); try { localStorage.setItem(PAL_KEY, JSON.stringify(list.slice(-12))); } catch (e) {}
    if (makeDefault !== false) setDefaultPalette(c.id); else renderPalettes();
    return c;
  }
  function deletePalette(idOrName) {
    var p = findPalette(idOrName); if (!p || p.builtin) return null;
    try { localStorage.setItem(PAL_KEY, JSON.stringify(customPalettes().filter(function (x) { return x.id !== p.id; }))); } catch (e) {}
    if (activePaletteId() === p.id) setDefaultPalette('verde-selva'); else renderPalettes();
    return p;
  }
  function renderPalettes() {
    var box = document.getElementById('palList'); if (!box) return;
    var act = activePaletteId();
    box.innerHTML = '';
    allPalettes().forEach(function (p) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'pal' + (p.id === act ? ' on' : '');
      b.setAttribute('aria-pressed', p.id === act ? 'true' : 'false'); b.setAttribute('data-pal', p.id);
      b.innerHTML = '<span class="sw"></span><span class="pn"></span>';
      var sw = b.querySelector('.sw');
      [p.top, p.bottom, p.panel, p.button, p.accent2].forEach(function (c) { var i = document.createElement('i'); i.style.background = c; sw.appendChild(i); });
      b.querySelector('.pn').textContent = p.name + (p.id === act ? ' · ' + t('palActive') : '');
      b.addEventListener('click', function () { setDefaultPalette(p.id); });
      box.appendChild(b);
    });
  }
  applyPalette(activePalette());
  document.querySelectorAll('.lang button').forEach(function (b) { b.addEventListener('click', renderPalettes); });

  // hidden hook for the agent's native "refresh" command (refreshSelector)
  var rf = document.getElementById('siaRefresh');
  if (rf) rf.addEventListener('click', function () { loadMeter(); });

  function currentView() {
    var v = ['main', 'result', 'list', 'cap', 'admin'].filter(function (x) { return !document.getElementById('view-' + x).hidden; });
    return v[0] || 'main';
  }

  /* ---------- the app API the agent panel drives (sia-agent.js) ---------- */
  window.SIA = {
    api: siaApi, browserId: browserId, lang: lang, t: t,
    setLang: function (l) { var b = document.querySelector('.lang button[data-lang="' + l + '"]'); if (b) b.click(); },
    show: show, view: currentView, openList: openList, renderList: renderList,
    listItems: function () { return siaApi('list', { browserId: browserId() }).then(function (r) { return (r && r.items) || []; }); },
    openFilePicker: function () { show('main'); fileInput.click(); },
    openStylePicker: function () { show('main'); document.getElementById('styleInput').click(); },
    setStyleFile: function (f) { if (f) { show('main'); applyStyleFile(f); } },
    customStyleFile: function () { return customStyle && styleBlob ? styleBlob.name : ''; },
    pendingJob: function () { return pendingGet(); },
    resumeJob: function (id) { return resumePending(id); },
    addFiles: function (list) { show('main'); return addFiles(list); },
    clearFiles: function () { files = []; fileInput.value = ''; renderFiles(); },
    removeFile: function (name) { return removeFileNamed(name); },
    pasteFromClipboard: function () { show('main'); return pasteFromClipboard(); },
    ingestClipboard: function (dt) { return ingestClipboardData(dt); },
    files: function () { return files.map(function (f) { return f.name; }); },
    setPrompt: function (v, append) { show('main'); var el = document.getElementById('prompt'); el.value = append && el.value ? el.value.replace(/\s*$/, ' ') + v : v; el.dispatchEvent(new Event('input')); return el.value; },
    prompt: function () { return document.getElementById('prompt').value; },
    setName: function (v) { show('main'); document.getElementById('sia-name').value = v || ''; loadMeter(); return v; },
    name: function () { return document.getElementById('sia-name').value; },
    generate: function () { show('main'); var f = document.getElementById('formMain'); if (f.requestSubmit) f.requestSubmit(); else f.dispatchEvent(new Event('submit', { cancelable: true })); },
    lastResult: function () { return lastResult; },
    shareUrl: function () { return lastResult && lastResult.waUrl || ''; },
    openPdf: function (url, title) { return openPdf(url, title); },
    sendHint: function () { sendHint(); },
    meter: function () { return { used: meter.used, cap: meter.cap, remaining: meter.remaining, max: meter.max || 200, ownKey: !!ownKey() }; },
    studentKey: function () { return studentKey(); },
    reloadMeter: loadMeter,
    setOwnKey: function (v) { setOwnKey(v); refreshMeterLabels(); },
    hasOwnKey: function () { return !!ownKey(); },
    requestMore: function (reason) { return doRequestMore(reason || ''); },
    requestMoreMsg: requestMoreMsg,
    grupo: function () { return ''; },
    maestro: function () { return ''; },
    setGrupo: function () { return ''; },
    setMaestro: function () { return ''; },
    homework: function () { return lastHomework; },
    attachByName: attachByName,
    attachUrl: attachUrl,
    suggest: suggestFiles,
    fileInfo: function () { return files.map(function (f) { return { name: f.name, size: f.size, type: f.type }; }); },
    hasPrompt: function () { return !!document.getElementById('prompt').value.trim(); },
    requestStatus: function () { return siaApi('requestStatus', { browserId: browserId() }); },
    openAdmin: function () { show('admin'); },
    adminKey: function () { try { return sessionStorage.getItem('sia-admin-key') || ''; } catch (e) { return ''; } },
    palettes: allPalettes, activePalette: activePalette, setDefaultPalette: setDefaultPalette,
    openAppPalettes: function () { revealAppPalettes(); },
    savePalette: savePalette, deletePalette: deletePalette, cleanPalette: cleanPalette, previewPalette: applyPalette,
    resetStyle: function () {
      customStyle = false;
      styleBlob = null;
      styleName = null;
      var sel = document.getElementById('styleSelect');
      var def = defaultStyleEntry();
      if (sel) sel.value = def ? def.id : 'verde-selva';
      setStyleClearVisible(false);
      var input = document.getElementById('styleInput');
      if (input) input.value = '';
      refreshStylePill();
    }
  };
  window.dispatchEvent(new CustomEvent('sia:ready'));

  var lastBatch = null;
  document.getElementById('btnBatchGo').addEventListener('click', function () {
    noteAt('batchNote', t('working'));
    document.getElementById('batchOut').hidden = true;
    siaApi('batchPrepare', { adminKey: adminKeyVal(), grupo: document.getElementById('batchGrupo').value, maestro: document.getElementById('batchMaestro').value,
      from: document.getElementById('batchFrom').value, to: document.getElementById('batchTo').value }).then(function (r) {
      lastBatch = r;
      noteAt('batchNote', t('batchDone', { id: r.loteId, n: r.count, m: r.students }) + (r.noRecipients ? ' ' + t('batchNoTo') : ''));
      var a = document.getElementById('batchSummary'); a.href = r.summaryUrl; a.textContent = r.summaryUrl;
      document.getElementById('batchTo2').textContent = (r.draft.to || []).join(', ') || '—';
      document.getElementById('batchSubject').textContent = r.draft.subject;
      document.getElementById('batchBody').value = r.draft.body;
      document.getElementById('batchOut').hidden = false;
      document.getElementById('btnBatchSend').hidden = !(r.draft.to || []).length;
    }).catch(function (e) { noteAt('batchNote', (e && e.message) || t('errGeneric')); });
  });
  document.getElementById('btnBatchSend').addEventListener('click', function () {
    if (!lastBatch || !(lastBatch.draft.to || []).length) return;
    if (!window.confirm(t('batchConfirm', { to: lastBatch.draft.to.join(', ') }))) return;
    siaApi('batchSend', { adminKey: adminKeyVal(), loteId: lastBatch.loteId, confirm: true, body: document.getElementById('batchBody').value })
      .then(function (r) { noteAt('batchNote', r.sent ? '✓ ' + r.to : (r.error || t('errGeneric'))); })
      .catch(function (e) { noteAt('batchNote', (e && e.message) || t('errGeneric')); });
  });

  applyI18n();
  try {
    var params = new URLSearchParams(location.search || '');
    var bid = params.get('bid');
    if (bid && bid.length >= 8) {
      try { localStorage.setItem('sia-browser-id', bid); } catch (e2) {}
    }
    var initialView = params.get('view');
    loadMeter();
    if (initialView === 'list') openList();
    else if (initialView === 'cap' || initialView === 'tokens') show('cap');
    else if (initialView === 'result') {
      siaApi('list', { browserId: browserId() })
        .then(function (res) {
          var items = (res && res.items) || [];
          if (items[0]) {
            onGenerated({
              ok: true,
              title: items[0].description || items[0].prompt || '',
              name: items[0].name || '',
              pdfUrl: items[0].pdfUrl || '',
              waUrl: 'https://wa.me/?text=' + encodeURIComponent((lang() === 'en' ? 'SI Agents homework: ' : 'Tarea SI Agents: ') + (items[0].description || '') + ' — ' + (items[0].pdfUrl || '')),
              model: '',
              usage: {},
              meter: meter
            });
          }
        });
    }
  } catch (e3) {
    loadMeter();
  }

  /* Home-screen prompt: one count per page load, from the 5th open. */
  var deferredInstall = null;
  var installRuns = 0;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferredInstall = e;
  });
  window.addEventListener('appinstalled', function () {
    try { localStorage.setItem('sia_installed', '1'); } catch (err) {}
    var card = document.getElementById('installCard');
    if (card) card.hidden = true;
  });
  function installKind() {
    var ua = navigator.userAgent || '';
    var iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (iOS && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua)) return 'ios';
    if (/Firefox|FxiOS/.test(ua)) return 'firefox';
    if (/Safari/.test(ua) && !/Chrome|CriOS|Chromium|Edg|Android/.test(ua)) return 'safari';
    return 'chrome';
  }
  function isStandalone() {
    try {
      if (window.matchMedia && matchMedia('(display-mode: standalone)').matches) return true;
      if (navigator.standalone) return true;
      if (localStorage.getItem('sia_installed') === '1') return true;
    } catch (e) {}
    return false;
  }
  function refreshInstallCopy() {
    var hint = document.getElementById('installHint');
    if (!hint) return;
    var kind = installKind();
    var key = kind === 'ios' ? 'installIos' : kind === 'safari' ? 'installSafari' : kind === 'firefox' ? 'installFirefox' : 'installChrome';
    hint.textContent = t(key);
  }
  function bootInstall() {
    try {
      installRuns = (parseInt(localStorage.getItem('sia_runs') || '0', 10) || 0) + 1;
      localStorage.setItem('sia_runs', String(installRuns));
    } catch (e) { installRuns = 1; }
    var card = document.getElementById('installCard');
    if (!card) return;
    if (isStandalone()) { card.hidden = true; return; }
    var until = 0;
    try { until = parseInt(localStorage.getItem('sia_install_until') || '0', 10) || 0; } catch (e2) {}
    if (installRuns < 5 || installRuns <= until) { card.hidden = true; return; }
    refreshInstallCopy();
    card.hidden = false;
  }
  var installGo = document.getElementById('installGo');
  var installLater = document.getElementById('installLater');
  if (installGo) installGo.addEventListener('click', function () {
    if (!deferredInstall) { refreshInstallCopy(); return; }
    var prompt = deferredInstall;
    deferredInstall = null;
    prompt.prompt();
    prompt.userChoice.then(function (choice) {
      if (choice && choice.outcome === 'accepted') {
        try { localStorage.setItem('sia_installed', '1'); } catch (e) {}
        var card = document.getElementById('installCard');
        if (card) card.hidden = true;
      }
    });
  });
  if (installLater) installLater.addEventListener('click', function () {
    try { localStorage.setItem('sia_install_until', String(installRuns + 3)); } catch (e) {}
    var card = document.getElementById('installCard');
    if (card) card.hidden = true;
  });
  bootInstall();
  (function bootResume() {
    var m = /[?&]job=([A-Za-z0-9_-]{8,80})/.exec(location.search);
    if (m) { try { history.replaceState(null, '', location.pathname); } catch (e) {} }
    resumePending(m ? m[1] : '');
  })();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js', { scope: '/si-agents/preview-pdf-il44/' }).catch(function () {});
  }
})();
