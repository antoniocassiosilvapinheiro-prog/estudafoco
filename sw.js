const APP_CACHE = 'estudafoco-app-v8';
const CDN_CACHE = 'estudafoco-cdn-v2';

const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icons/apple-touch-icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/icon.svg'
];

const CDN_PRECACHE = [
  'https://cdn.tailwindcss.com',
  'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;0,6..72,700;1,6..72,400&display=swap',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
];

const CDN_HOSTS = new Set([
  'cdn.tailwindcss.com',
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'cdnjs.cloudflare.com'
]);

async function cacheCdnResource(cache, url) {
  try {
    const corsRes = await fetch(url, { mode: 'cors' });
    if (corsRes && (corsRes.ok || corsRes.type === 'opaque')) {
      await cache.put(url, corsRes.clone());
      return;
    }
  } catch (_) {}

  try {
    const opaqueRes = await fetch(url, { mode: 'no-cors' });
    if (opaqueRes && (opaqueRes.ok || opaqueRes.type === 'opaque')) {
      await cache.put(url, opaqueRes.clone());
    }
  } catch (_) {}
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const appCache = await caches.open(APP_CACHE);
    await appCache.addAll(APP_SHELL);

    const cdnCache = await caches.open(CDN_CACHE);
    await Promise.allSettled(CDN_PRECACHE.map((url) => cacheCdnResource(cdnCache, url)));

    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((key) => key !== APP_CACHE && key !== CDN_CACHE)
        .map((key) => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(APP_CACHE);
      try {
        const netRes = await fetch(req, { cache: 'no-cache' });
        if (netRes && netRes.status === 200) {
          cache.put('./index.html', netRes.clone());
        }
        return netRes;
      } catch (_) {
        return (await cache.match('./index.html')) || (await cache.match('./')) || Response.error();
      }
    })());
    return;
  }

  if (url.origin === self.location.origin) {
    event.respondWith((async () => {
      const cache = await caches.open(APP_CACHE);
      const cached = await cache.match(req);
      const networkPromise = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            cache.put(req, res.clone());
          }
          return res;
        })
        .catch(() => null);

      if (cached) {
        event.waitUntil(networkPromise);
        return cached;
      }
      const netRes = await networkPromise;
      return netRes || Response.error();
    })());
    return;
  }

  if (CDN_HOSTS.has(url.hostname)) {
    event.respondWith((async () => {
      const cache = await caches.open(CDN_CACHE);
      const cached = await cache.match(req);
      if (cached) return cached;

      try {
        const netRes = await fetch(req);
        if (netRes && (netRes.ok || netRes.type === 'opaque')) {
          cache.put(req, netRes.clone());
        }
        return netRes;
      } catch (_) {
        return Response.error();
      }
    })());
  }
});
