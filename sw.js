// Twin City Cannabis service worker — Phase 20
// ─────────────────────────────────────────────────────────────────────
// Two purposes:
//   1. Offline shell — cache the homepage + core assets so the site loads
//      even without a network. Critical for civic-utility positioning.
//   2. Notification routing — handle clicks on Phase 18 drop alerts so
//      the watchlist opens correctly even when the tab was closed.
//
// Does NOT yet wire real Web Push (would need a VAPID push service +
// server endpoints to manage subscriptions). The handlers below are
// scaffolded so adding that later is a small change, not a rewrite.

// Retain previously cached versions for open tabs that still request them.
const CACHE_NAME = 'tcc-shell-v10';
const SHELL_IMAGES = [
  '/img/twin-cities-dusk-mobile.webp',
  '/img/twin-city-cannabis-logo-32.png',
  '/img/twin-city-cannabis-logo-128.png',
  '/img/twin-city-cannabis-logo-192.png',
  '/img/twin-city-cannabis-logo-512.png',
  '/img/twin-city-cannabis-brand-mark-512.png',
  '/og-image.png',
];

function noStore(headers) {
  return /(?:^|,)\s*no-store\s*(?:,|$)/i.test(headers.get('cache-control') || '');
}

async function cacheResponse(cache, request, response) {
  if (response.type !== 'basic') return;
  if (noStore(response.headers)) {
    await (await cache).delete(request);
  } else if (response.ok && response.status !== 206) {
    const copy = response.clone();
    await (await cache).put(request, copy);
  }
}

async function precacheShell() {
  const cache = await caches.open(CACHE_NAME);
  const response = await fetch('/', { cache: 'no-cache' });
  if (!response.ok || response.type !== 'basic') return;
  if (noStore(response.headers)) {
    await cache.delete('/');
    return;
  }

  const html = await response.clone().text();
  const assets = new Set(SHELL_IMAGES);
  // Keep the query strings from the homepage so Cache Storage matches the
  // requests made by the page and the build can update hashes independently.
  for (const [, src] of html.matchAll(/<(?:script|link)\b[^>]*\s(?:src|href)=["']([^"']+)["']/gi)) {
    const url = new URL(src, self.location.origin);
    if (url.origin === self.location.origin &&
        (/^\/(?:js|css)\/.*\.(?:js|css)$/.test(url.pathname) || url.pathname === '/consent.js')) {
      assets.add(url.pathname + url.search);
    }
  }
  await Promise.allSettled([...assets].map(async url => {
    if (!await cache.match(url)) await cacheResponse(cache, url, await fetch(url));
  }));
  await cacheResponse(cache, '/', response);
}

self.addEventListener('install', (event) => {
  event.waitUntil(precacheShell().catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin ||
      req.cache === 'no-store' || noStore(req.headers) || req.headers.has('authorization')) return;
  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch (_) { return; }
  if (/^\/(?:owner-menu|v1\/shops)(?:\/|$)/.test(pathname)) return;

  const isHTML = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  const key = isHTML && url.pathname === '/index.html' && !url.search ? '/' : req;
  const cache = caches.open(CACHE_NAME);
  const cached = cache.then(store => store.match(key)).catch(() => undefined);
  const network = isHTML ? fetch(req) : cached.then(response => response ? null : fetch(req));

  event.waitUntil(network.then(response => response && cacheResponse(cache, key, response)).catch(() => {}));
  event.respondWith(network.then(response => response || cached).catch(async error => {
    if (!isHTML) throw error;
    return (await cached) || (await (await cache).match('/')) || Response.error();
  }));
});

// Notification click: focus an existing tab if one is open, otherwise
// open a fresh window. Always route to the watchlist filter.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const target = (event.notification.data && event.notification.data.url) || '/#watchlist';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((all) => {
      // Try to focus an existing TCC tab
      for (const client of all) {
        if ('focus' in client) {
          client.navigate(target).catch(() => {});
          return client.focus();
        }
      }
      // No tab open → open a new one
      if (self.clients.openWindow) {
        return self.clients.openWindow(target);
      }
    })
  );
});

// Push: receives encrypted payload from the Cloudflare Worker (push.js)
// and displays a system notification even when no TCC tab is open.
self.addEventListener('push', (event) => {
  let payload = {};
  try { payload = event.data ? event.data.json() : {}; } catch (e) {}
  // Legacy subscriptions matched recycled numeric IDs. Until a stable-key
  // worker ships, never show the old item's price or link on another item.
  if (payload.identityVersion !== 2) return;
  const title = payload.title || 'Twin City Cannabis';
  const body = payload.body || 'A product you’re watching has moved.';
  const url = payload.url || '/#watchlist';
  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: '/img/twin-city-cannabis-logo-192.png',
      badge: '/img/twin-city-cannabis-logo-192.png',
      tag: payload.tag || 'tcc-watchlist-drop',
      data: { url },
      renotify: true,
    })
  );
});
