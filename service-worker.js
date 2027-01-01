// Minimal service worker - exists mainly so the browser treats this site as
// an installable PWA. The actual app runs inside the iframe from the live
// Apps Script deployment, so this worker does not cache or intercept it.
const CACHE_NAME = 'ns-store-shell-v1';
const SHELL_FILES = ['./index.html', './manifest.json'];

self.addEventListener('install', (event) => {
    self.skipWaiting();
    event.waitUntil(
          caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_FILES)).catch(() => {})
        );
});

self.addEventListener('activate', (event) => {
    event.waitUntil(self.clients.claim());
});

// Only handle requests for the shell's own files; let everything else
// (including the iframe's Apps Script traffic) pass straight through.
self.addEventListener('fetch', (event) => {
    const url = new URL(event.request.url);
    if (url.origin === self.location.origin && SHELL_FILES.some((f) => url.pathname.endsWith(f.replace('./', '')))) {
          event.respondWith(
                  caches.match(event.request).then((cached) => cached || fetch(event.request))
                );
    }
});
