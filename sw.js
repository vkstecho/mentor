const CACHE = 'mentor-pwa-v33-career-tools';
const PRECACHE = [
  './',
  './mentor.html',
  './manifest.json',
  './apple-touch-icon.png',
  './favicon-192.png',
  './favicon.ico',
  './css/guidance.css',
  './css/appointments.css',
  './css/workspace.css',
  './css/mentor-v5.css',
  './css/enquiry.css',
  './css/interactive-learning.css',
  './css/public-info.css',
  './assets/mentor-icon.jpg',
  './assets/mentor-excel-practice.xlsx',
  './icons/icon-512-maskable.png',
  './icons/icon-192-maskable.png',
  './icons/icon-512.png',
  './icons/icon-192.png',
  './icons/screenshot-wide.png',
  './icons/screenshot-mobile.png',
  './js/mg-config.js',
  './js/mg-state.js',
  './js/mg-auth.js',
  './js/mg-phone-auth.mjs',
  './js/mg-data.js',
  './js/mg-ui.js',
  './js/mg-pwa.js',
  './js/mg-tracks.js',
  './js/mg-workspace.js',
  './js/mg-mentor.js',
  './js/mg-appointments.js',
  './js/mg-sessions.js',
  './js/mg-workspace-shell.js',
  './js/mg-live-chat.js',
  './js/mg-payment-ledger.js',
  './js/mg-profile.js',
  './js/mg-app.js',
  './js/mg-i18n.js',
  './js/mg-launch-text.js',
  './js/mg-topic-copy.js',
  './js/mg-attribution.js',
  './js/mg-learning.js',
  './js/mg-router.js',
  './js/mg-student-admin.js',
  './js/mg-interactive-learning.js',
  './js/mg-enquiry-public.js',
  './enquiry.html',
  './enquiry',
  './js/public-catalog.js',
  './js/firebase-config-guard.js',
  './index.html',
  './business.html',
  './terms.html',
  './privacy.html',
  './refund-cancellation.html'
];
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      .then((c) => Promise.all(PRECACHE.map((u) => c.add(u).catch(() => null))))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('mentor-pwa-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
const staticPaths = new Set(PRECACHE.map(path => new URL(path, self.location.href).pathname));
const staticAsset = /^\/(?:assets|css|icons|js|modules|landing|MR_Skill|Met_Train_Pro)\/[a-z0-9_./-]+\.(?:css|m?js|png|jpe?g|svg|ico|webp|html|xlsx|woff2)$/i;
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('authorization')) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || /^\/resume(?:\/|$)/.test(url.pathname)) return;
  if (!staticPaths.has(url.pathname) && !staticAsset.test(url.pathname)) return;

  // The static public shell is safe to reuse. Query strings may contain booking
  // references or attribution, so only query-free resources enter Cache Storage.
  const clean = new Request(url.origin + url.pathname);
  if (url.search) {
    if (request.mode === 'navigate') event.respondWith(fetch(request).catch(() => caches.match(clean)));
    return;
  }
  const load = async () => {
    const response = await fetch(request);
    if (response.ok && !response.redirected && !/private|no-store/i.test(response.headers.get('cache-control') || '')) {
      const cache = await caches.open(CACHE);
      await cache.put(clean, response.clone()).catch(() => {});
    }
    return response;
  };
  const fresh = request.mode === 'navigate' || /\.(?:html|m?js)$/.test(url.pathname);
  event.respondWith(fresh
    ? load().catch(() => caches.match(clean))
    : caches.match(clean).then(hit => hit || load()));
});
