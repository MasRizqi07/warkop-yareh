const PREFIX = 'warkop-yareh-pwa-';
const CACHE = PREFIX + 'v3';
const STATIC = ['/offline.html', '/manifest.webmanifest', '/icons/icon-192x192.png', '/icons/icon-512x512.png', '/icons/icon-maskable-512x512.png', '/brand/emblem.svg'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE)
    .then(cache => cache.addAll(STATIC.map(path => new Request(path, { cache: 'reload', credentials: 'omit' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys()
    .then(names => Promise.all(names.filter(name => name.startsWith(PREFIX) && name !== CACHE)
      .map(name => caches.delete(name))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(async () =>
      (await caches.open(CACHE)).match('/offline.html').then(page => page || new Response('Koneksi terputus', { status: 503, statusText: 'Offline' }))
    ));
    return;
  }

  // Only versioned, anonymous install assets belong in this cache.
  if (!STATIC.includes(url.pathname) || url.search || request.headers.has('authorization') || request.headers.has('rsc')) return;
  event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(request)) || fetch(request)));
});
