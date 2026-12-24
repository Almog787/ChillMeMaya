const CACHE_VERSION = 'v4';
const STATIC_CACHE = `personal-journal-static-${CACHE_VERSION}`;
const RUNTIME_CACHE = `personal-journal-runtime-${CACHE_VERSION}`;
const ACTIVE_CACHES = [STATIC_CACHE, RUNTIME_CACHE];
const MAX_RUNTIME_ENTRIES = 60;

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length > maxEntries) {
    const excess = keys.length - maxEntries;
    await Promise.all(keys.slice(0, excess).map((req) => cache.delete(req)));
  }
}

function isImmutableStaticAsset(url) {
  return (
    url.pathname.includes('/_next/static/') ||
    /\.(?:woff2?|ttf|otf|png|jpg|jpeg|webp|svg|ico)$/i.test(url.pathname)
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(STATIC_CACHE).then((cache) => {
      const scopeUrl = self.registration.scope;
      const precacheUrls = [
        scopeUrl,
        `${scopeUrl}manifest.webmanifest`,
        `${scopeUrl}pwa-192x192.png`,
        `${scopeUrl}pwa-512x512.png`,
        `${scopeUrl}pwa-maskable-512x512.png`,
        `${scopeUrl}apple-touch-icon.png`,
        `${scopeUrl}icon.svg`,
      ];
      return Promise.allSettled(precacheUrls.map((url) => cache.add(url)));
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => !ACTIVE_CACHES.includes(key))
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/api/')) return;

  // 1. HTML navigations: Network-First with cached fallback for reliable offline relaunch
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(RUNTIME_CACHE).then((cache) => {
              cache.put(request, clone).then(() => trimCache(RUNTIME_CACHE, MAX_RUNTIME_ENTRIES));
            });
          }
          return response;
        })
        .catch(() =>
          caches
            .match(request)
            .then((res) => res || caches.match(self.registration.scope))
        )
    );
    return;
  }

  // 2. Immutable hashed bundles, fonts & icons: Cache-First (Workbox-style fast boot)
  if (isImmutableStaticAsset(url)) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request)
          .then((response) => {
            if (response && response.status === 200) {
              const clone = response.clone();
              caches.open(STATIC_CACHE).then((cache) => cache.put(request, clone));
            }
            return response;
          })
          .catch(() => Response.error());
      })
    );
    return;
  }

  // 3. Other same-origin assets (manifest, dynamic JSON/CSS): Stale-While-Revalidate
  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(RUNTIME_CACHE).then((cache) => {
              cache.put(request, clone).then(() => trimCache(RUNTIME_CACHE, MAX_RUNTIME_ENTRIES));
            });
          }
          return response;
        })
        .catch(() => cached || Response.error());
      return cached || networkFetch;
    })
  );
});
