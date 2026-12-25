/* Büyüyoruz: çevrimdışı açılış için önbellek. Kayıtlar önbelleğe değil, cihazdaki veritabanına yazılır. */
const VER = 'buyuyorum-v5';
const SHELL = ['./', './index.html', './manifest.webmanifest', './css/app.css',
  './js/who.js', './js/data.js', './js/data2.js', './js/core.js', './js/app.js', './js/mod-daily.js', './js/mod-health.js', './js/mod-life.js', './js/mod-tools.js', './js/mod-v2.js', './js/pwa.js', './js/fam.js', './js/fb.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon-180.png', './icons/favicon-32.png', './icons/icon-1024.png'];
const CDN = ['fonts.googleapis.com', 'fonts.gstatic.com', 'cdnjs.cloudflare.com'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VER).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('buyuyorum-') && k !== VER).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === self.location.origin && url.pathname.startsWith(new URL(self.registration.scope).pathname);
  if (same) {
    // Önce ağ: güncellemeler hemen gelsin; bağlantı yoksa önbellek
    e.respondWith(fetch(req).then(r => { if (r.ok) { const cp = r.clone(); caches.open(VER).then(c => c.put(req, cp)); } return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
  } else if (CDN.includes(url.hostname)) {
    // Yazı tipi ve PDF/Excel kütüphaneleri: önbellekten, yoksa ağdan
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(n => { const cp = n.clone(); caches.open(VER).then(c => c.put(req, cp)); return n; })));
  }
});
