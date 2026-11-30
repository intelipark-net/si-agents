/* Preview service worker. Network-first for the app shell only.
   Never caches the Apps Script API (script.google.com). */
var CACHE = 'sia-preview-menu-8r2w-v2';
var SHELL = [
  '/si-agents/preview-menu-8r2w/',
  '/si-agents/preview-menu-8r2w/index.html',
  '/si-agents/preview-menu-8r2w/app.css',
  '/si-agents/preview-menu-8r2w/app.js',
  '/si-agents/preview-menu-8r2w/sia-agent.css',
  '/si-agents/preview-menu-8r2w/sia-agent.js',
  '/si-agents/preview-menu-8r2w/sia-voice.js',
  '/si-agents/preview-menu-8r2w/_agent/agent.css',
  '/si-agents/preview-menu-8r2w/_agent/agent.js',
  '/si-agents/preview-menu-8r2w/agent-commands.json',
  '/si-agents/preview-menu-8r2w/agent-menu.json',
  '/si-agents/preview-menu-8r2w/manifest.webmanifest',
  '/si-agents/preview-menu-8r2w/icons/favicon.ico',
  '/si-agents/preview-menu-8r2w/icons/icon-180.png',
  '/si-agents/preview-menu-8r2w/icons/icon-192.png',
  '/si-agents/preview-menu-8r2w/icons/icon-512.png',
  '/si-agents/preview-menu-8r2w/icons/icon-512-maskable.png'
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
  if (url.pathname.indexOf('/si-agents/preview-menu-8r2w/') !== 0) return;
  event.respondWith(fetch(req).then(function (res) {
    if (res && res.ok) {
      var copy = res.clone();
      caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
    }
    return res;
  }).catch(function () {
    return caches.match(req).then(function (hit) { return hit || caches.match('/si-agents/preview-menu-8r2w/'); });
  }));
});
