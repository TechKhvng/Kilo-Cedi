/* KiloCedi service worker. Bump CACHE on every release. */
var CACHE = 'kilocedi-v12';
var CORE = ['./', 'index.html', 'style.css', 'app.js', 'manifest.json', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('kilocedi-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function keep(r, x) { if (x.ok || x.type === 'opaque') { var y = x.clone(); caches.open(CACHE).then(function (c) { c.put(r, y); }); } return x; }
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET') return;
  var u = new URL(r.url);
  var own = u.origin === self.location.origin;
  var font = u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
  if (!own && !font) return;
  var fresh = own && (r.mode === 'navigate' || /\.(html|css|js)$/.test(u.pathname) || u.pathname.slice(-1) === '/');
  if (fresh) {
    e.respondWith(fetch(r).then(function (x) { return keep(r, x); }).catch(function () {
      return caches.match(r).then(function (m) { return m || caches.match('index.html'); });
    }));
    return;
  }
  e.respondWith(caches.match(r).then(function (m) { return m || fetch(r).then(function (x) { return keep(r, x); }); }));
});
