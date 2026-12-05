/* Service worker: cache app để mở nhanh & chạy offline */
const CACHE = 'hp-v1.2.0';
const ASSETS = ['./', 'index.html', 'css/app.css', 'js/app.js', 'manifest.webmanifest',
  'icons/favicon-64.png', 'icons/icon-128.png', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Ưu tiên mạng (luôn có bản mới nhất), mạng chậm >2.5s hoặc offline thì dùng cache
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  const key = req.mode === 'navigate' ? 'index.html' : req;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const cached = await cache.match(key, { ignoreSearch: true });
    const net = fetch(req, { cache: 'no-cache' }).then(res => { if (res.ok) cache.put(key, res.clone()); return res; });
    if (!cached) return net;
    const timeout = new Promise(r => setTimeout(() => r(cached), 2500));
    return Promise.race([net.catch(() => cached), timeout]);
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) if ('focus' in c) return c.focus();
    return self.clients.openWindow('./#home');
  }));
});
