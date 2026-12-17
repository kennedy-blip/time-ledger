/**
 * sw.js — versioned service worker for TIME-LEDGER.
 *
 * Caches ONLY the same-origin app shell and static assets. Relay responses
 * and exported files are NEVER cached. No cross-origin requests exist.
 */

const CACHE = 'time-ledger-shell-v1';
// __PRECACHE_LIST__ is replaced at build time by scripts/prepare-sw.mjs with
// the full list of hashed assets so the app works offline after first load.
const SHELL = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/icon.svg'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  // Same-origin app shell and static assets only. Never cache relay or
  // export responses (those are user-initiated API/file traffic).
  if (url.origin !== self.location.origin) return;
  if (event.request.method !== 'GET') return;
  if (url.pathname.startsWith('/v1/')) return;

  event.respondWith(
    caches.match(event.request, { ignoreVary: true }).then((cached) => {
      const network = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached ?? network;
    })
  );
});
