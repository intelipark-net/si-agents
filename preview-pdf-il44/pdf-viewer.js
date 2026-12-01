/* SI Agents: in-app PDF viewer (vendored pdf.js 3.11.174 legacy build) + "Enviar por WhatsApp" with the PDF itself.
 * Why: on the installed iPhone app, a Drive link jumps to the Google Drive app (empty "My Drive" screen) and the PDF never
 * opens. Here the PDF bytes are fetched inside the app and drawn on canvases, so nothing leaves the app.
 * Bytes: the backend's existing 'fetchUrl' action (Apps Script downloads the anyone-with-link Drive file and returns base64,
 *        CORS-safe like every other API call). Google answers 403 to a browser's cross-site fetch of the Drive download host
 *        (Sec-Fetch-Mode: cors), so the PDF cannot be fetched from Drive directly. Each PDF is kept for the session and in
 *        Cache Storage ('sia-pdf-v1', last 15), so reopening it costs no backend call. On failure: an error card with
 *        "Reintentar" and "Abrir en Drive".
 * Share: navigator.share({ files: [PDF] }) opens the iPhone share sheet with the real PDF (WhatsApp is one of the targets);
 *        without file sharing it falls back to a wa.me link with the title and the viewable Drive link.
 * No keys, no personal data. window.SIAPdf = { open, close, load, share, renderInto, driveId, isOpen }. */
(function () {
  'use strict';
  var PDFJS_SRC = 'vendor/pdfjs/pdf.min.js', WORKER_SRC = 'vendor/pdfjs/pdf.worker.min.js';
  var cache = {}, libP = null, cur = null, root = null, lastFocus = null;
  function en() { return document.documentElement.lang === 'en'; }
  function tr(es, e) { return en() ? e : es; }
  function abs(p) { return new URL(p, document.baseURI).href; }

  function driveId(url) {
    var m = /^https:\/\/(?:drive|docs)\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=)([\w-]{10,})/.exec(String(url || ''));
    return m ? m[1] : '';
  }
  function viewUrl(url) { var id = driveId(url); return id ? 'https://drive.google.com/file/d/' + id + '/view' : String(url || ''); }

  function lib() {
    if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
    if (libP) return libP;
    libP = new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = abs(PDFJS_SRC); s.async = true;
      s.onload = function () {
        var L = window.pdfjsLib || window['pdfjs-dist/build/pdf'];
        if (!L) { rej(new Error('pdfjs_missing')); return; }
        L.GlobalWorkerOptions.workerSrc = abs(WORKER_SRC);
        res(L);
      };
      s.onerror = function () { libP = null; rej(new Error('pdfjs_load')); };
      document.head.appendChild(s);
    });
    return libP;
  }

  function isPdf(u8) { return u8 && u8.length > 4 && u8[0] === 0x25 && u8[1] === 0x50 && u8[2] === 0x44 && u8[3] === 0x46; }   // %PDF
  function b64ToU8(b64) {
    var bin = atob(String(b64 || '').replace(/^data:[^,]*,/, '')), n = bin.length, u8 = new Uint8Array(n);
    for (var i = 0; i < n; i++) u8[i] = bin.charCodeAt(i);
    return u8;
  }
  var STORE = 'sia-pdf-v1', KEEP = 15;
  function storeKey(k) { return abs('__pdf/' + encodeURIComponent(k)); }
  function fromStore(k) {
    if (!window.caches) return Promise.reject(new Error('no_cache'));
    return caches.open(STORE).then(function (c) { return c.match(storeKey(k)); }).then(function (r) {
      if (!r) throw new Error('miss');
      return r.arrayBuffer();
    }).then(function (b) { var u8 = new Uint8Array(b); if (!isPdf(u8)) throw new Error('bad_cache'); return { bytes: u8, source: 'cache' }; });
  }
  function toStore(k, u8) {
    if (!window.caches) return;
    caches.open(STORE).then(function (c) {
      return c.put(storeKey(k), new Response(u8, { headers: { 'content-type': 'application/pdf' } })).then(function () { return c.keys(); })
        .then(function (keys) { return Promise.all(keys.slice(0, Math.max(0, keys.length - KEEP)).map(function (q) { return c.delete(q); })); });
    }).catch(function () { });
  }
  function fromBackend(url) {
    var S = window.SIA;
    if (!S || !S.api) return Promise.reject(new Error('no_api'));
    return S.api('fetchUrl', { browserId: S.browserId(), url: viewUrl(url) }).then(function (r) {
      if (!r || !r.ok || !r.dataBase64) throw new Error((r && r.error) || 'backend_fail');
      var u8 = b64ToU8(r.dataBase64); if (!isPdf(u8)) throw new Error('backend_not_pdf');
      return { bytes: u8, source: 'backend' };
    });
  }
  function errText(e) {
    var c = (e && (e.code || e.message)) || '';
    if (c === 'url_daily_limit') return tr('Por hoy ya abriste muchos PDFs desde la app. Vuelve a intentarlo mañana o ábrelo en Drive.', 'You opened many PDFs from the app today. Try again tomorrow or open it in Drive.');
    if (/not_public|http_40[13]/.test(c)) return tr('Este PDF no es público en Drive, así que no puedo mostrarlo aquí.', 'This PDF is not public on Drive, so I cannot show it here.');
    if (/http_404/.test(c)) return tr('No encontré este PDF en Drive.', 'I could not find this PDF on Drive.');
    return tr('No pude abrir el PDF dentro de la app.', 'I could not open the PDF inside the app.');
  }
  // PDF bytes for a Drive link (cached for the session; a failure is not cached)
  function load(url) {
    var k = driveId(url) || String(url || '');
    if (!k) return Promise.reject(new Error('no_url'));
    if (cache[k]) return cache[k];
    var p = fromStore(k).catch(function () {
      return fromBackend(url).then(function (r) { toStore(k, r.bytes); return r; });
    });
    cache[k] = p;
    p.catch(function () { delete cache[k]; });
    return p;
  }

  function fileName(title) {
    var t = String(title || 'Tarea SI Agents').replace(/[\\\/:*?"<>|#%\u0000-\u001f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80) || 'Tarea SI Agents';
    return /\.pdf$/i.test(t) ? t : t + '.pdf';
  }
  function waLink(info) {
    return 'https://wa.me/?text=' + encodeURIComponent((info.title ? info.title + ' — ' : tr('Tarea SI Agents — ', 'SI Agents homework — ')) + viewUrl(info.url));
  }
  function openWa(info) {
    var w = window.open(waLink(info), '_blank');
    if (w) { try { w.opener = null; } catch (e) { } } else location.href = waLink(info);
    return 'link';
  }
  /* Must run inside the tap (iOS needs the user gesture): the bytes are already in memory. Resolves 'file' | 'link' | 'cancel'. */
  function share(info, bytes) {
    var f = null;
    try { f = new File([bytes], fileName(info.title), { type: 'application/pdf' }); } catch (e) { f = null; }
    var data = f ? { files: [f], title: fileName(info.title).replace(/\.pdf$/i, '') } : null;
    // files only (no text): with text + file, WhatsApp on iPhone may send only the text
    if (data && navigator.share && navigator.canShare && navigator.canShare({ files: data.files })) {
      return navigator.share(data).then(function () { return 'file'; }, function (e) {
        if (e && e.name === 'AbortError') return 'cancel';
        return openWa(info);
      });
    }
    return Promise.resolve(openWa(info));
  }

  /* ---- rendering ---- */
  function renderInto(box, bytes, opts) {
    opts = opts || {};
    var state = { zoom: opts.zoom || 1, pages: [], doc: null, io: null, dead: false, box: box };
    box.innerHTML = '';
    return lib().then(function (L) {
      return L.getDocument({ data: bytes.slice(0), isEvalSupported: false, disableFontFace: false }).promise;
    }).then(function (doc) {
      state.doc = doc;
      var max = opts.maxPages ? Math.min(opts.maxPages, doc.numPages) : doc.numPages;
      var chain = Promise.resolve();
      for (var i = 1; i <= max; i++) (function (n) {
        chain = chain.then(function () { return doc.getPage(n); }).then(function (pg) {
          var vp = pg.getViewport({ scale: 1 });
          var wrap = document.createElement('div'); wrap.className = 'sia-pdf-page'; wrap.setAttribute('data-page', n);
          wrap.setAttribute('aria-label', tr('Página ', 'Page ') + n);
          var c = document.createElement('canvas'); wrap.appendChild(c);
          box.appendChild(wrap);
          state.pages.push({ n: n, page: pg, w: vp.width, h: vp.height, wrap: wrap, canvas: c, drawn: 0, task: null });
        });
      })(i);
      return chain;
    }).then(function () {
      layout(state);
      if ('IntersectionObserver' in window) {
        state.io = new IntersectionObserver(function (ents) {
          ents.forEach(function (e) { var p = pageOf(state, e.target); if (!p) return; if (e.isIntersecting) draw(state, p); else release(p); });
        }, { root: opts.scrollRoot || null, rootMargin: '1200px 0px' });
        state.pages.forEach(function (p) { state.io.observe(p.wrap); });
      } else state.pages.forEach(function (p) { draw(state, p); });
      return state;
    });
  }
  function pageOf(state, el) { for (var i = 0; i < state.pages.length; i++) if (state.pages[i].wrap === el) return state.pages[i]; return null; }
  function cssWidth(state) { return Math.max(200, (state.box.clientWidth || window.innerWidth) - 16); }
  function layout(state) {
    var W = cssWidth(state) * state.zoom;
    state.pages.forEach(function (p) {
      var w = Math.round(W), h = Math.round(W * p.h / p.w);
      p.wrap.style.width = w + 'px'; p.wrap.style.height = h + 'px';
      if (p.drawn && Math.abs(p.drawn - w) > 2) { release(p); }
    });
    if (state.io) state.pages.forEach(function (p) { state.io.unobserve(p.wrap); state.io.observe(p.wrap); });
  }
  function draw(state, p) {
    if (state.dead || p.task) return;
    var w = parseFloat(p.wrap.style.width) || cssWidth(state);
    if (p.drawn && Math.abs(p.drawn - w) <= 2) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var scale = (w / p.w) * dpr;
    while (p.w * scale * p.h * scale > 12e6 && scale > 0.5) scale *= 0.85;   // stay under iOS canvas limits
    var vp = p.page.getViewport({ scale: scale });
    var c = p.canvas; c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
    c.style.width = '100%'; c.style.height = '100%';
    p.task = p.page.render({ canvasContext: c.getContext('2d', { alpha: false }), viewport: vp });
    p.task.promise.then(function () { p.drawn = w; p.task = null; p.wrap.classList.add('drawn'); }, function () { p.task = null; });
  }
  function release(p) {
    if (p.task) { try { p.task.cancel(); } catch (e) { } p.task = null; }
    if (p.drawn) { p.canvas.width = 0; p.canvas.height = 0; p.drawn = 0; p.wrap.classList.remove('drawn'); }
  }
  function destroy(state) {
    if (!state) return; state.dead = true;
    if (state.io) state.io.disconnect();
    state.pages.forEach(release);
    if (state.doc) try { state.doc.destroy(); } catch (e) { }
  }

  /* ---- full-screen viewer ---- */
  function build() {
    if (root) return root;
    root = document.createElement('div');
    root.id = 'siaPdf'; root.className = 'sia-pdf'; root.hidden = true;
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'siaPdfTitle');
    root.innerHTML =
      '<header class="sia-pdf-bar">' +
        '<button type="button" class="sia-pdf-x" id="siaPdfClose"></button>' +
        '<div class="sia-pdf-hd"><h2 id="siaPdfTitle"></h2><p id="siaPdfInfo"></p></div>' +
        '<div class="sia-pdf-zoom"><button type="button" id="siaPdfOut">−</button><button type="button" id="siaPdfIn">+</button></div>' +
      '</header>' +
      '<div class="sia-pdf-body" id="siaPdfBody" tabindex="0"><div class="sia-pdf-pages" id="siaPdfPages"></div>' +
        '<div class="sia-pdf-msg" id="siaPdfMsg" role="status" aria-live="polite"></div></div>' +
      '<footer class="sia-pdf-foot">' +
        '<button type="button" class="cta wa sia-pdf-wa" id="siaPdfWa" disabled></button>' +
      '</footer>';
    document.body.appendChild(root);
    root.querySelector('#siaPdfClose').addEventListener('click', close);
    root.querySelector('#siaPdfIn').addEventListener('click', function () { zoom(1.25); });
    root.querySelector('#siaPdfOut').addEventListener('click', function () { zoom(0.8); });
    root.querySelector('#siaPdfWa').addEventListener('click', function () {
      if (!cur) return;
      var info = cur.info;
      if (!cur.bytes) { openWa(info); return; }
      share(info, cur.bytes).then(function (how) { root.setAttribute('data-shared', how); if (how === 'link') say(tr('Abrí WhatsApp con el enlace del PDF.', 'Opened WhatsApp with the PDF link.')); });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen()) { e.stopPropagation(); close(); } }, true);
    window.addEventListener('resize', function () { if (cur && cur.state) layout(cur.state); });
    window.addEventListener('popstate', function () { if (isOpen()) close(true); });
    return root;
  }
  function labels() {
    root.querySelector('#siaPdfClose').setAttribute('aria-label', tr('Cerrar', 'Close'));
    root.querySelector('#siaPdfClose').textContent = '×';
    root.querySelector('#siaPdfIn').setAttribute('aria-label', tr('Acercar', 'Zoom in'));
    root.querySelector('#siaPdfOut').setAttribute('aria-label', tr('Alejar', 'Zoom out'));
    root.querySelector('#siaPdfWa').textContent = tr('Enviar por WhatsApp', 'Send via WhatsApp');
  }
  function say(msg, kind, actions) {
    var m = root.querySelector('#siaPdfMsg');
    m.innerHTML = ''; m.className = 'sia-pdf-msg' + (kind ? ' ' + kind : ''); m.hidden = !msg;
    if (!msg) return;
    var p = document.createElement('p'); p.textContent = msg; m.appendChild(p);
    (actions || []).forEach(function (a) {
      var b = document.createElement(a.href ? 'a' : 'button');
      b.className = 'cta ' + (a.cls || 'ghost'); b.textContent = a.label;
      if (a.href) { b.href = a.href; b.target = '_blank'; b.rel = 'noopener'; } else { b.type = 'button'; b.addEventListener('click', a.fn); }
      m.appendChild(b);
    });
    if (kind === 'toast') { clearTimeout(say.t); say.t = setTimeout(function () { if (m.classList.contains('toast')) m.hidden = true; }, 3500); }
  }
  function zoom(f) {
    if (!cur || !cur.state) return;
    var s = cur.state, body = root.querySelector('#siaPdfBody');
    var rel = body.scrollTop / Math.max(1, body.scrollHeight);
    s.zoom = Math.max(1, Math.min(3, s.zoom * f));
    if (Math.abs(s.zoom - 1) < 0.05) s.zoom = 1;
    root.classList.toggle('zoomed', s.zoom > 1);
    layout(s);
    body.scrollTop = rel * body.scrollHeight;
  }
  function isOpen() { return !!(root && !root.hidden); }
  /* info: { url: Drive link, title } */
  function open(info) {
    info = info || {};
    build(); labels();
    if (cur) destroy(cur.state);
    var me = cur = { info: info, bytes: null, state: null };
    lastFocus = document.activeElement;
    root.hidden = false; root.removeAttribute('data-shared'); root.removeAttribute('data-source'); root.classList.remove('zoomed');
    root.setAttribute('data-state', 'loading');
    document.documentElement.classList.add('sia-pdf-open');
    root.querySelector('#siaPdfTitle').textContent = info.title || tr('Tarea SI Agents', 'SI Agents homework');
    root.querySelector('#siaPdfInfo').textContent = tr('Cargando PDF…', 'Loading PDF…');
    root.querySelector('#siaPdfPages').innerHTML = '';
    var wa = root.querySelector('#siaPdfWa'); wa.disabled = true;
    say('');
    try { if (!history.state || !history.state.siaPdf) history.pushState({ siaPdf: 1 }, ''); } catch (e) { }
    setTimeout(function () { try { root.querySelector('#siaPdfClose').focus(); } catch (e) { } }, 50);
    return load(info.url).then(function (r) {
      if (cur !== me) return;
      me.bytes = r.bytes; root.setAttribute('data-source', r.source); wa.disabled = false;
      return renderInto(root.querySelector('#siaPdfPages'), r.bytes, { scrollRoot: root.querySelector('#siaPdfBody') }).then(function (st) {
        if (cur !== me) { destroy(st); return; }
        me.state = st; root.setAttribute('data-state', 'ready');
        var n = st.doc.numPages;
        root.querySelector('#siaPdfInfo').textContent = n + (n === 1 ? tr(' página', ' page') : tr(' páginas', ' pages'));
      });
    }).catch(function (e) {
      if (cur !== me) return;
      root.setAttribute('data-state', 'error');
      wa.disabled = false;   // still lets her send the link
      root.querySelector('#siaPdfInfo').textContent = '';
      say(errText(e), 'err', [
        { label: tr('Reintentar', 'Try again'), fn: function () { open(info); } },
        { label: tr('Abrir en Drive', 'Open in Drive'), href: viewUrl(info.url) }
      ]);
      try { console.warn('SIAPdf', e && e.message); } catch (e2) { }
    });
  }
  function close(fromHistory) {
    if (!root || root.hidden) return;
    root.hidden = true;
    document.documentElement.classList.remove('sia-pdf-open');
    if (cur) { destroy(cur.state); cur = null; }
    root.querySelector('#siaPdfPages').innerHTML = '';
    if (fromHistory !== true) { try { if (history.state && history.state.siaPdf) history.back(); } catch (e) { } }
    try { if (lastFocus && lastFocus.focus) lastFocus.focus(); } catch (e) { }
  }

  window.SIAPdf = { open: open, close: close, load: load, share: share, renderInto: renderInto, destroy: destroy, driveId: driveId, viewUrl: viewUrl, waLink: waLink, isOpen: isOpen, fileName: fileName };
})();
