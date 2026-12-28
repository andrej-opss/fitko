// Fitko: appka funguje aj bez signálu. Pri zmene súborov zvýš číslo verzie.
const CACHE = 'fitko-v10';
const ASSETS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  if (u.pathname.includes('/napady/')) return; // appka freelancujeme beží v podpriečinku napady/ samostatne
  const cached = () => caches.match(e.request, {ignoreSearch: true}).then(r => r || caches.match('./index.html'));
  // GitHub Pages dovoľuje prehliadaču držať starú kópiu 10 minút; 'no-cache' si vždy vypýta čerstvú
  const net = fetch(e.request.url, {cache: 'no-cache', credentials: 'same-origin'}).then(r => { if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); } return r; });
  // najprv sieť (nová verzia sa prejaví hneď), po 3 s alebo bez signálu uložená kópia
  e.respondWith(Promise.race([net, new Promise(res => setTimeout(res, 3000))]).then(r => r || cached().then(c => c || net)).catch(cached));
});
