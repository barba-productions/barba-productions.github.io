// Opens the page and the saved station without internet.
// Page files: internet first, saved copy when offline. Data files: saved copy first; change DATA when they change.
const PAGE = 'tide-captain-page-2', DATA = 'tide-captain-data-1';
const FILES = ['./', 'style.css', 'tide.js', 'words.js', 'app.js', 'manifest.webmanifest', 'assets/icon.svg', 'assets/barba-logo.png', 'assets/watch.jpg',
  ...[500, 600, 700].map(w => `assets/chakra-petch-latin-${w}-normal.woff2`)];
self.addEventListener('install', event => event.waitUntil((async () => {
  await (await caches.open(PAGE)).addAll(FILES);
  await (await caches.open(DATA)).addAll(['data/stations.json', 'data/cities.json', 'data/zones.json']);
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const name of await caches.keys()) if (name.startsWith('tide-captain-') && name !== PAGE && name !== DATA) await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== location.origin) return;
  event.respondWith((async () => {
    const isData = url.pathname.includes('/tidecaptain/data/'), cache = await caches.open(isData ? DATA : PAGE);
    const saved = await cache.match(event.request, { ignoreSearch: true });
    if (isData && saved) return saved;
    try {
      const fresh = await fetch(event.request);
      if (fresh.ok) await cache.put(event.request, fresh.clone());
      return fresh;
    } catch (error) {
      if (saved) return saved;
      if (event.request.mode === 'navigate') return (await cache.match('./')) || Response.error();
      return Response.error();
    }
  })());
});
