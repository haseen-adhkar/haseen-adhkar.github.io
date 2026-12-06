/* حصين — Service Worker: offline-first shell + data, notifications */
var CACHE = 'haseen-v10';
var SHELL = [
  './',
  './index.html',
  './data.json',
  './manifest.webmanifest',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/logo.png',
  './assets/profile-card.png'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(function (hit) {
      if (hit) return hit;
      return fetch(e.request).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        return res;
      }).catch(function () { return caches.match('./index.html'); });
    })
  );
});

/* Reminder notifications: click opens the app at the category */
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var cat = (e.notification.data && e.notification.data.cat) || '';
  var url = './' + (cat ? '#category/' + cat : '');
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        if ('focus' in list[i]) { list[i].navigate(url); return list[i].focus(); }
      }
      return self.clients.openWindow(url);
    })
  );
});

/* Background sync hooks (feature-detected by the page; degrade silently) */
self.addEventListener('periodicsync', function (e) {
  if (e.tag === 'haseen-reminders') {
    e.waitUntil(Promise.resolve());
  }
});
self.addEventListener('sync', function (e) {
  if (e.tag === 'haseen-reminders') {
    e.waitUntil(Promise.resolve());
  }
});
