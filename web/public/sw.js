// Bharat Granth service worker: app shell + every page you open stays readable offline.
const V = 'granth-v2';
const STATIC = `${V}-static`;
const PAGES = `${V}-pages`;
const MAX_PAGES = 300;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(STATIC).then((c) => c.addAll(['/', '/icons/icon-192.png', '/icons/icon-512.png'])));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => !k.startsWith(V)).map((k) => caches.delete(k)))));
  self.clients.claim();
});

async function trim(cache) {
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - MAX_PAGES; i++) await cache.delete(keys[i]);
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.startsWith('/media/') || url.pathname === '/stats.json' || url.pathname === '/love') return; // audio, live counts, love taps: network only
  if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/icons/')) {
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) caches.open(STATIC).then((c) => c.put(req, res.clone()));
      return res;
    })));
    return;
  }
  // Pages and their data: fresh from the network, the saved copy when offline.
  e.respondWith(fetch(req).then((res) => {
    if (res.ok) caches.open(PAGES).then((c) => c.put(req, res.clone()).then(() => trim(c)));
    return res;
  }).catch(() => caches.match(req).then((hit) => hit || caches.match('/'))));
});
