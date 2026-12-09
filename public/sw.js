const CACHE_NAME = 'iron-track-v47';
// The exercise animations keep their own bucket. A shell update then never
// throws away the few megabytes a user asked to keep for offline use, and
// clearing the animations never touches the app itself.
// src/lib/animationCache.js opens the same bucket, so the name is shared.
const MEDIA_CACHE = 'iron-track-media-v1';
// The animated WebP files come from the dataset's own host, not from this app.
const MEDIA_HOST = 'laurentwu.github.io';
const CORE_ASSETS = ['/', '/index.html', '/manifest.json', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png', '/icons/favicon-32.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME && k !== MEDIA_CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Cache first, then network, for one animation file. The host sends
// `access-control-allow-origin: *`, so the app can ask for these with a CORS
// fetch and the response is readable: its size can be measured and the entry is
// not padded toward the storage quota. An opaque response (a plain <img> load
// that never went through the app's own fetch) is served but not stored, since
// its body cannot be inspected and browsers charge opaque entries against the
// quota at a padded size.
async function mediaCacheFirst(request) {
  const cache = await caches.open(MEDIA_CACHE);
  // ignoreVary: the cached copy carries `vary: accept-encoding`, and an image
  // request and a fetch request do not always send the same value. Matching on
  // the URL alone is what keeps a stored animation playable offline.
  const cached = await cache.match(request, { ignoreVary: true });
  if (cached) return cached;

  const response = await fetch(request);
  const storable =
    response &&
    response.status === 200 &&
    (response.type === 'cors' || response.type === 'basic');
  if (storable) {
    cache.put(request, response.clone()).catch(() => {});
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const requestUrl = new URL(event.request.url);

  // Exercise animations: served from the bucket when it has them, so a movement
  // the user already opened plays with no connection.
  if (requestUrl.hostname === MEDIA_HOST) {
    event.respondWith(mediaCacheFirst(event.request));
    return;
  }

  // Only this app's own files are cached. Account and auth requests go
  // straight to the network and are never stored.
  if (requestUrl.origin !== self.location.origin) return;
  // The admin feedback endpoint carries other people's names and notes: it is
  // never cached on the device.
  if (requestUrl.pathname.startsWith('/api/')) return;
  if (requestUrl.pathname.startsWith('/auth/') || requestUrl.pathname.startsWith('/rest/')) return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const fetchPromise = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
          }
          return response;
        })
        .catch(() => cached);
      return cached || fetchPromise;
    })
  );
});
