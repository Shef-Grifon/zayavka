// Работа без интернета: файлы приложения хранятся в телефоне.
// Есть связь — берётся свежая версия с сайта (так приходят обновления); нет связи или она медленная — из памяти.
var CACHE = 'zayavka-v1';
var FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  var fromCache = function () {
    return caches.match(req, { ignoreSearch: true }).then(function (m) { return m || caches.match('index.html'); });
  };
  var net = fetch(req).then(function (r) {
    if (r && r.ok) { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }); }
    return r;
  });
  var timeout = new Promise(function (res) { setTimeout(res, 3000); });
  e.respondWith(Promise.race([net.catch(function () { return null; }), timeout]).then(function (r) {
    return r || fromCache().then(function (m) { return m || net; });
  }));
});
