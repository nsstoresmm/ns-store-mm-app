// Minimal service worker - exists mainly so the browser treats this site as
// an installable PWA. index.html itself redirects straight to the live
// Apps Script deployment, so this worker does not cache or intercept that.
const CACHE_NAME = 'ns-store-shell-v2';
const SHELL_FILES = ['./index.html', './manifest.json'];

self.addEventListener('install', (event) => {
      self.skipWaiting();
      event.waitUntil(
              caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_FILES)).catch(() => {})
            );
});

self.addEventListener('activate', (event) => {
      event.waitUntil(
              caches.keys().then((names) => Promise.all(
                        names.filter((n) => n !== CACHE_NAME).map((n) => caches.delete(n))
                      )).then(() => self.clients.claim())
            );
});

// Only handle requests for the shell's own files; let everything else
// (including navigation to the live Apps Script app) pass straight through.
// Network-first so an update to these files is picked up on the next visit
// instead of being served from an old cache forever.
self.addEventListener('fetch', (event) => {
      const url = new URL(event.request.url);
      if (url.origin === self.location.origin && SHELL_FILES.some((f) => url.pathname.endsWith(f.replace('./', '')))) {
              event.respondWith(
                        fetch(event.request)
                          .then((response) => {
                                        const copy = response.clone();
                                        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
                                        return response;
                          })
                          .catch(() => caches.match(event.request))
                      );
      }
});
