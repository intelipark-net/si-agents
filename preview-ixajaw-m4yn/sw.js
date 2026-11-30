/* SI Agents service worker (hidden preview preview-ixajaw-m4yn). Network-first for the app shell only.
   Only handles the root app files; the preview folders and utt-parking pass through untouched.
   Never caches the Apps Script API (script.google.com). */
var CACHE = 'sia-preview-ixajaw-m4yn-v1';
var SHELL = [
  '/si-agents/preview-ixajaw-m4yn/',
  '/si-agents/preview-ixajaw-m4yn/index.html',
  '/si-agents/preview-ixajaw-m4yn/app.css',
  '/si-agents/preview-ixajaw-m4yn/app.js',
  '/si-agents/preview-ixajaw-m4yn/sia-agent.css',
  '/si-agents/preview-ixajaw-m4yn/sia-agent.js',
  '/si-agents/preview-ixajaw-m4yn/sia-voice.js',
  '/si-agents/preview-ixajaw-m4yn/_agent/agent.css',
  '/si-agents/preview-ixajaw-m4yn/_agent/agent.js',
  '/si-agents/preview-ixajaw-m4yn/agent-commands.json',
  '/si-agents/preview-ixajaw-m4yn/agent-menu.json',
  '/si-agents/preview-ixajaw-m4yn/manifest.webmanifest',
  '/si-agents/preview-ixajaw-m4yn/icons/favicon.ico',
  '/si-agents/preview-ixajaw-m4yn/icons/icon-180.png',
  '/si-agents/preview-ixajaw-m4yn/icons/icon-192.png',
  '/si-agents/preview-ixajaw-m4yn/icons/icon-512.png',
  '/si-agents/preview-ixajaw-m4yn/icons/icon-512-maskable.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(caches.open(CACHE).then(function (cache) {
    return cache.addAll(SHELL);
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
  var rest = path.slice('/si-agents/preview-ixajaw-m4yn/'.length);
  if (rest === '' || rest.indexOf('/') === -1) return true;
  var top = rest.split('/')[0];
  return top === '_agent' || top === 'estilos' || top === 'img' || top === 'icons';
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
  if (url.pathname.indexOf('/si-agents/preview-ixajaw-m4yn/') !== 0) return;
  if (!isRootApp(url.pathname)) return;
  event.respondWith(fetch(req).then(function (res) {
    if (res && res.ok) {
      var copy = res.clone();
      caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
    }
    return res;
  }).catch(function () {
    return caches.match(req).then(function (hit) { return hit || caches.match('/si-agents/preview-ixajaw-m4yn/'); });
  }));
});

// v23: "Tu tarea está lista" notification. Tap: focus an open root-app window and hand it the job id,
// or open the app with ?job=<id> so it resumes the job and shows the result.
self.addEventListener('notificationclick', function (event) {
  var data = (event.notification && event.notification.data) || {};
  event.notification.close();
  var url = data.url || '/si-agents/preview-ixajaw-m4yn/';
  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      var c = list[i], path = '';
      try { path = new URL(c.url).pathname; } catch (e) { continue; }
      if (path.indexOf('/si-agents/preview-ixajaw-m4yn/') === 0 && isRootApp(path) && 'focus' in c) {
        c.postMessage({ type: 'sia-open-job', jobId: data.jobId || '' });
        return c.focus();
      }
    }
    return self.clients.openWindow ? self.clients.openWindow(url) : null;
  }));
});
