/* SI Agents service worker (hidden preview preview-leyes-y84u). Network-first for the app shell only.
   Only handles the root app files; the preview folders and utt-parking pass through untouched.
   Never caches the Apps Script API (script.google.com). */
var CACHE = 'sia-preview-leyes-y84u-v1';
var SHELL = [
  '/si-agents/preview-leyes-y84u/',
  '/si-agents/preview-leyes-y84u/index.html',
  '/si-agents/preview-leyes-y84u/app.css',
  '/si-agents/preview-leyes-y84u/app.js',
  '/si-agents/preview-leyes-y84u/sia-agent.css',
  '/si-agents/preview-leyes-y84u/sia-agent.js',
  '/si-agents/preview-leyes-y84u/sia-voice.js',
  '/si-agents/preview-leyes-y84u/_agent/agent.css',
  '/si-agents/preview-leyes-y84u/_agent/agent.js',
  '/si-agents/preview-leyes-y84u/agent-commands.json',
  '/si-agents/preview-leyes-y84u/agent-menu.json',
  '/si-agents/preview-leyes-y84u/normas/niif-context.js',
  '/si-agents/preview-leyes-y84u/normas/normas.json',
  '/si-agents/preview-leyes-y84u/leyes/leyes-context.js',
  '/si-agents/preview-leyes-y84u/leyes/data/resumen.json',
  '/si-agents/preview-leyes-y84u/leyes/data/leyes_doc.json',
  '/si-agents/preview-leyes-y84u/manifest.webmanifest',
  '/si-agents/preview-leyes-y84u/icons/favicon.ico',
  '/si-agents/preview-leyes-y84u/icons/icon-180.png',
  '/si-agents/preview-leyes-y84u/icons/icon-192.png',
  '/si-agents/preview-leyes-y84u/icons/icon-512.png',
  '/si-agents/preview-leyes-y84u/icons/icon-512-maskable.png'
];
// v24-2: Ix Ajaw's photo (launcher avatar + panel background) is kept in the cache too, so a failed or
// interrupted fetch on the phone never leaves the avatar and the panel without the photo.
var IMAGES = [
  '/si-agents/preview-leyes-y84u/img/running_mayan_woman_ix_ajaw_mobile.webp',
  '/si-agents/preview-leyes-y84u/img/running_mayan_woman_ix_ajaw_desktop_fade.webp'
];

self.addEventListener('install', function (event) {
  event.waitUntil(caches.open(CACHE).then(function (cache) {
    return cache.addAll(SHELL).then(function () { return cache.addAll(IMAGES).catch(function () {}); });
  }));
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

// Root app files only: /si-agents/, /si-agents/<file>, and its own folders.
function isRootApp(path) {
  var rest = path.slice('/si-agents/preview-leyes-y84u/'.length);
  if (rest === '' || rest.indexOf('/') === -1) return true;
  var top = rest.split('/')[0];
  return top === '_agent' || top === 'estilos' || top === 'img' || top === 'icons' || top === 'normas' || top === 'leyes';
}

function isApi(url) {
  return url.hostname.indexOf('script.google.com') !== -1 || url.hostname.indexOf('googleusercontent.com') !== -1;
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (isApi(url)) return;
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf('/si-agents/preview-leyes-y84u/') !== 0) return;
  if (!isRootApp(url.pathname)) return;
  var page = req.mode === 'navigate' || req.destination === 'document';
  // images: cache first (they rarely change), network when missing; never answered with the HTML page
  if (url.pathname.indexOf('/si-agents/preview-leyes-y84u/img/') === 0 || req.destination === 'image') {
    event.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (cache) { cache.put(req, copy); }); }
        return res;
      });
      if (hit) { net.catch(function () {}); return hit; }
      return net;
    }));
    return;
  }
  event.respondWith(fetch(req).then(function (res) {
    if (res && res.ok) {
      var copy = res.clone();
      caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
    }
    return res;
  }).catch(function () {
    // only a page load may fall back to the cached app page; a CSS/JS/image request must not get HTML
    return caches.match(req).then(function (hit) { return hit || (page ? caches.match('/si-agents/preview-leyes-y84u/') : Response.error()); });
  }));
});

// v23: "Tu tarea está lista" notification. Tap: focus an open root-app window and hand it the job id,
// or open the app with ?job=<id> so it resumes the job and shows the result.
self.addEventListener('notificationclick', function (event) {
  var data = (event.notification && event.notification.data) || {};
  event.notification.close();
  var url = data.url || '/si-agents/preview-leyes-y84u/';
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      var c = list[i], path = '';
      try { path = new URL(c.url).pathname; } catch (e) { continue; }
      if (path.indexOf('/si-agents/preview-leyes-y84u/') === 0 && isRootApp(path) && 'focus' in c) {
        c.postMessage({ type: 'sia-open-job', jobId: data.jobId || '' });
        return c.focus();
      }
    }
    return self.clients.openWindow ? self.clients.openWindow(url) : null;
  }));
});
