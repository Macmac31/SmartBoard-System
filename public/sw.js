const CACHE = 'smartboard-v1';

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // never cache API data (bills, accounts) or other sites
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api')) return;

  // try the network first, fall back to the saved copy
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.status === 200) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
