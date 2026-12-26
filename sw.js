const CACHE = 'mentor-pwa-v54-two-hour-sessions';
const PRECACHE = [
  './css/student-ui.css', './js/mg-student-ui.js', './assets/modules.webp', './assets/google.svg', './assets/jak.woff2', './assets/hin.woff2',
  '/css/mentor-tailwind.css',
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
  './css/mentor-v53.css',
  './css/landing-v53.css',
  './css/mentor-showcase.css',
  './css/mentor-admin.css',
  './js/landing-v53.js',
  './js/mg-public-showcase.js',
  './assets/aadiyogi-shiv-yog-ashram.jpg',
  './js/mg-push-settings.js',
  './js/mg-push-device.js',
  './js/mg-callable-contract.mjs',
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
  './js/mg-google-student.js',
  './js/mg-i18n.js',
  './js/mg-launch-text.js',
  './js/mg-topic-copy.js',
  './js/mg-attribution.js',
  './js/mg-learning.js',
  './js/mg-router.js',
  './js/mg-session-catalog.js',
  './css/session-catalog.css',
  './js/mg-story-editor.js',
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
  // This public stylesheet revision must bypass the previous worker's cache on first load.
  const studentStyles = (url.pathname === '/css/workspace.css' && url.search === '?v=45') || (url.pathname === '/css/interactive-learning.css' && url.search === '?v=48');
  if (url.search && !studentStyles) {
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
  const fresh = studentStyles || request.mode === 'navigate' || /\.(?:html|m?js)$/.test(url.pathname);
  event.respondWith(fresh
    ? load().catch(() => caches.match(clean))
    : caches.match(clean).then(hit => hit || load()));
});

// A failed optional push module leaves the existing PWA cache and navigation intact.
try { importScripts('./js/mg-push-device.js'); } catch {}
const mentorPushViews = new Set(['sessions', 'chats', 'payments', 'students']);
const mentorPushCopy = {
  new_booking: ['New paid booking', 'नई भुगतान वाली बुकिंग'],
  session_review: ['Session needs your attention', 'सत्र के अपडेट पर ध्यान दें'],
  paid: ['Payment or booking update', 'भुगतान या बुकिंग का अपडेट'],
  confirmed: ['Appointment confirmed', 'अपॉइंटमेंट की पुष्टि हुई'],
  link: ['Meeting link available', 'मीटिंग लिंक उपलब्ध है'],
  proposal: ['Appointment change', 'अपॉइंटमेंट में बदलाव'],
  rescheduled: ['Appointment rescheduled', 'अपॉइंटमेंट का समय बदला'],
  cancelled: ['Appointment cancelled', 'अपॉइंटमेंट रद्द हुआ'],
  refund: ['Payment status updated', 'भुगतान की स्थिति बदली'],
  review: ['An update needs your attention', 'एक अपडेट पर ध्यान दें'],
  completed: ['Session completed', 'सत्र पूरा हुआ'],
  resource: ['New learning resource', 'सीखने की नई सामग्री'],
  enquiry: ['New learning enquiry', 'सीखने से जुड़ा नया सवाल'],
  message: ['New Mentor message', 'Mentor पर नया संदेश'],
  reminder: ['Upcoming Mentor session', 'Mentor का सत्र जल्द शुरू होगा']
};
const pushDevices = self.MentorPushDevice;
const activePushBinding = async () => pushDevices?.ready() ? pushDevices.active(await pushDevices.read())?.binding : null;
const trustedPush = data => data?.mentorPush === '1' && /^[a-f0-9-]{36}$/.test(data.binding || '') &&
  /^[a-f0-9]{64}$/.test(data.event || '') && mentorPushViews.has(data.view) && Object.hasOwn(mentorPushCopy, data.kind);
const mentorAppWindow = client => {
  const url = new URL(client.url);
  return url.origin === self.location.origin && url.pathname === '/mentor.html';
};

self.addEventListener('message', event => {
  if (event.data?.type !== 'mentor-worker-version' || !event.ports[0] ||
      event.origin !== self.location.origin || !event.source?.url || !mentorAppWindow(event.source)) return;
  event.ports[0].postMessage({ type: 'mentor-worker-version', version: CACHE });
});

self.addEventListener('push', event => {
  event.waitUntil((async () => {
    let data;
    try { data = event.data?.json()?.data; } catch { return; }
    if (!trustedPush(data) || !pushDevices?.ready()) return;
    const hindi = data.lang === 'hi';
    // One OS alert in either visibility state. The in-app centre remains a history.
    await pushDevices.display(data, tag => self.registration.showNotification(mentorPushCopy[data.kind][hindi ? 1 : 0], {
      body: hindi ? 'अपडेट देखने के लिए Mentor खोलें।' : 'Open Mentor to view the update.',
      icon: '/icons/icon-192.png', badge: '/favicon-192.png', tag, renotify: false,
      data: { mentorPush: '1', binding: data.binding, event: data.event, kind: data.kind, view: data.view,
        booking: /^[A-Za-z0-9_-]{1,100}$/.test(data.booking || '') ? data.booking : '' }
    }));
  })());
});

self.addEventListener('notificationclick', event => {
  const data = event.notification.data;
  if (!trustedPush(data)) return;
  event.notification.close();
  event.waitUntil((async () => {
    if (await activePushBinding() !== data.binding) return;
    const eligible = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true })).filter(mentorAppWindow);
    const existing = eligible.find(client => new URL(client.url).searchParams.get('view') !== 'book');
    if (existing) {
      await existing.focus();
      existing.postMessage({ type: 'mentor-push-open', binding: data.binding, view: data.view, booking: data.booking });
      return;
    }
    const url = new URL('/mentor.html', self.location.origin);
    url.searchParams.set('view', data.view);
    if (data.booking && ['sessions', 'chats'].includes(data.view)) url.searchParams.set('booking', data.booking);
    await self.clients.openWindow(url.href);
  })());
});
