// Service worker: permite instalar la app y usarla sin internet
const CACHE = 'mi-tracker-v5';
const FILES = ['./', './index.html', './config.js', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  // solo se guardan los archivos de la app y la librería de Supabase;
  // la Liga, la nube y cualquier POST van siempre directo a la red
  const url = new URL(e.request.url);
  const propio = url.origin === self.location.origin || url.hostname === 'cdn.jsdelivr.net';
  if (e.request.method !== 'GET' || !propio) return;
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request))
  );
});
