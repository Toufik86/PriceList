const CACHE = 'price-list-v1';
const FILES = ['./', 'index.html', 'products.json', 'manifest.json', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

// Try the internet first. If that fails, use the saved copy.
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req.url, { cache: 'no-cache', signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error();
      await cache.put(req.url, res.clone());
      return res;
    } catch {
      const saved = await cache.match(req.url, { ignoreSearch: true });
      if (!saved) return Response.error();
      const headers = new Headers(saved.headers);
      headers.set('X-Saved', '1');
      return new Response(saved.body, { headers });
    }
  })());
});
