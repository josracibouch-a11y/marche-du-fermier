// Simple service worker to satisfy PWA install requirements.
const CACHE_NAME = 'terminal-pos-cache-v1';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      // Pre-cache core files if needed.
      return cache.addAll([
        '/'
      ]);
    })
  );
});

self.addEventListener('fetch', (event) => {
  // Pass-through fetch handler required for PWA installability.
  event.respondWith(
    caches.match(event.request).then((response) => {
      return response || fetch(event.request);
    })
  );
});
