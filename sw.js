// Service Worker: App offline verfügbar machen.
// Strategie: erst Netz (damit Updates sofort ankommen), bei Offline aus dem Cache.
const CACHE = 'alien-crew-v21';
const ASSETS = [
  './',
  './index.html',
  './css/style.css',
  './js/app.js',
  './js/roll.js',
  './js/rules.js',
  './js/store.js',
  './js/ruletext.js',
  './js/catalog.js',
  './js/places.js',
  './js/xenoview.js',
  './js/combat.js',
  './js/sync.js',
  './js/roomsync.js',
  './js/npcgen.js',
  './js/timeview.js',
  './js/vis.js',
  './js/ba7rules.js',
  './js/ba7view.js',
  './js/freeroll.js',
  './js/npctraits.js',
  './js/npcmatch.js',
  './js/data/npc-templates.js',
  './js/data/xenos.js',
  './js/data/equipment.js',
  './js/data/locations.js',
  './js/data/location-migrate.js',
  './manifest.webmanifest',
  './icons/icon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    // no-cache: immer beim Server nachfragen, damit HTML, CSS und JS nie aus verschiedenen Versionen stammen
    fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' })
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./index.html'))),
  );
});
