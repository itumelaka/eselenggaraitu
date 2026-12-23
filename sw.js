/* Simpan rangka paparan sahaja. Data tiket tidak pernah disimpan dalam cache. */
const V = 'eselenggara-1.10.1', F = ['./','index.html','gaya.css','config.js','app.js','pelan.js','adegan.js','vendor/three.min.js','vendor/figtree.woff2','manifest.webmanifest','assets/ikon-192.png','assets/ikon-512.png','assets/ikon-penuh-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F.map(u => new Request(u, {cache:'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('eselenggara-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.search) return;
  e.respondWith(fetch(e.request, {cache:'no-cache'}).then(r => { if (r.ok) { const c = r.clone(); caches.open(V).then(x => x.put(e.request, c)); } return r; }).catch(() => caches.match(e.request).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
});
