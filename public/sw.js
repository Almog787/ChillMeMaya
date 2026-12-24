const CACHE_NAME = 'personal-journal-v3';

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      const scopeUrl = self.registration.scope;
      const urls = [
        scopeUrl,
        `${scopeUrl}manifest.webmanifest`,
        `${scopeUrl}pwa-192x192.png`,
        `${scopeUrl}pwa-512x512.png`,
        `${scopeUrl}pwa-maskable-512x512.png`,
        `${scopeUrl}apple-touch-icon.png`,
        `${scopeUrl}icon.svg`,
      ];
      return Promise.allSettled(urls.map((url) => cache.add(url)));
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // HTML navigations: Network-first with cached fallback for instant offline relaunch
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() =>
          caches
            .match(event.request)
            .then((res) => res || caches.match(self.registration.scope))
        )
    );
    return;
  }

  // Static JS/CSS/images/fonts: Stale-while-revalidate for fast installed-PWA launches
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
