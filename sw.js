// Service worker: rete prima, poi cache. Incrementare il numero a ogni rilascio.
const CACHE = 'meteo-v100';
const SHELL = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-512-maskable.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // solo le cache di questa app: quelle di egon984.github.io sono in comune tra tutte le app
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('meteo-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // le previsioni le gestisce la pagina
  // no-cache: chiede sempre al server se il file è cambiato (GitHub Pages altrimenti lo tiene in cache 10 minuti)
  e.respondWith(fetch(e.request, {cache: 'no-cache'}).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('index.html'))));
});
