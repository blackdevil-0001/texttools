/* TextTools service worker - fresh HTML, cached assets */
const CACHE = 'texttools-v10';
const ASSETS = [
  './',
  './index.html',
  './editor.html',
  './word-counter.html',
  './case-converter.html',
  './text-cleanup.html',
  './text-compare.html',
  './hindi-typing.html',
  './image-to-text.html',
  './remove-duplicate-lines.html',
  './words-per-page.html',
  './type-hindi-on-english-keyboard.html',
  './about.html',
  './privacy.html',
  './contact.html',
  './manifest.webmanifest',
  'style.css',
  'common.js',
  'translit.js',
  'qrcode.js',
  'icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.all(ASSETS.map((url) =>
        // cache: 'reload' bypasses the HTTP cache so an update never stores stale assets
        fetch(url, { cache: 'reload' })
          .then((response) => { if (response && response.ok) return cache.put(url, response); })
          .catch(() => {})
      )))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== location.origin) return; // leave CDN requests alone

  // Pages: network first, so updates always show; fall back to cache offline
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request, { cache: 'no-cache' })
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match(request).then((cached) => cached || caches.match('./index.html')))
    );
    return;
  }

  // Static assets: cache first, refresh in the background
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request).then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      }).catch(() => cached);
      return cached || network;
    })
  );
});


