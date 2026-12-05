(function (MG, devices) {
'use strict';
if (!devices) return;

const dismissedKey = 'mentor-push-dismissed-v1';
const browserSupportsPush = () => window.isSecureContext && 'serviceWorker' in navigator &&
  'Notification' in window && 'PushManager' in window && devices.ready();
const verified = () => {
  const user = window.MentorFB?.auth?.currentUser;
  return user && !user.isAnonymous ? user.uid : '';
};
const currentAuthTime = async () => {
  const result = await window.MentorFB?.auth?.currentUser?.getIdTokenResult().catch(() => null);
  return Number(result?.claims?.auth_time) || 0;
};
const call = (name, data, uid) => window.MentorFB.callSecure(name, { ...data, expectedUid: uid }, uid);
const serviceWorker = () => navigator.serviceWorker.getRegistration();
const local = text => MG.launchText?.(text) || text;
const retryMs = [0, 1500, 5000];
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const refreshAfter = 24 * 60 * 60 * 1000;
const transient = error => !error?.code || [
  'functions/unavailable','functions/deadline-exceeded','functions/internal','functions/aborted',
  'messaging/token-subscribe-failed','messaging/token-update-failed','messaging/token-subscribe-no-token'
].includes(error.code);

let owner = '';
let generation = 0;
let sdk;
let config;
let configRequest;
let registrationRun;
let registrationFailed = false;
let watchingAvailability = false;
let observed;
let channel;
try { if ('BroadcastChannel' in window) channel = new BroadcastChannel('mentor-push-v2'); } catch {}

let availability = { push: false, rescheduling: false };
MG.notificationFeatures = () => availability;

function watchAvailability() {
  if (watchingAvailability || !window.MentorFB?.watchWorkspace) return;
  watchingAvailability = true;
  const apply = value => {
    const next = { push: value?.push === true, rescheduling: value?.rescheduling === true };
    if (next.push === availability.push && next.rescheduling === availability.rescheduling) return;
    if (next.push !== availability.push) {
      generation++;
      config = undefined;
      registrationFailed = false;
    }
    availability = next;
    window.dispatchEvent(new Event('mentor-notification-availability'));
    MG.refreshPushSettings();
  };
  window.MentorFB.watchWorkspace('mentor_settings/notificationsV53', {}, apply, () => apply(null));
}

function storedDismissals() {
  try { return JSON.parse(localStorage.getItem(dismissedKey) || '[]'); } catch { return []; }
}

function dismiss(uid) {
  try { localStorage.setItem(dismissedKey, JSON.stringify([uid, ...storedDismissals().filter(value => value !== uid)].slice(0, 8))); } catch {}
}

function element(tag, text, style) {
  const node = document.createElement(tag);
  if (text) node.textContent = local(text);
  if (style) node.className = style;
  return node;
}

function action(text, click, primary = false) {
  const button = element('button', text, 'mw-button' + (primary ? ' mw-primary' : ''));
  button.type = 'button';
  button.addEventListener('click', () => void Promise.resolve(click()).catch(() => {}));
  return button;
}

function stateText() {
  if (!availability.push) return 'Push notifications are unavailable at the moment.';
  if (!browserSupportsPush()) return 'Push notifications are unsupported in this browser.';
  if (Notification.permission === 'denied') return 'Notifications are blocked. Enable them in this browser’s site settings and Android notification settings.';
  if (registrationRun) return 'Registering notifications…';
  if (registrationFailed) return 'Device registration was unsuccessful. Try again from this screen.';
  if (config === undefined) return 'Checking notification availability…';
  if (!config) return 'Push notifications are unavailable at the moment.';
  if (observed?.uid === owner && devices.active(observed) && Notification.permission === 'granted') {
    return 'Notifications enabled on this device.';
  }
  return Notification.permission === 'granted' ? 'Device registration is needed.' : 'Notification permission has not been requested.';
}

function render() {
  const host = document.getElementById('mentorPushSettings');
  const supported = browserSupportsPush();
  const current = observed?.uid === owner && observed?.desired;
  if (host) {
    host.replaceChildren(element('h3','Notifications'), element('p',stateText()));
    if (availability.push && supported && current) {
      const label = element('label',null,'mentor-settings-row');
      const check = element('input'); check.type = 'checkbox'; check.checked = observed.reminders;
      check.disabled = !!registrationRun || !config;
      check.addEventListener('change', () => void begin(false, check.checked));
      label.append(check, document.createTextNode(local('Appointment reminders')));
      host.append(label, action('Disable notifications', async () => { dismiss(owner); await stop(owner); }));
    }
    if (availability.push && supported && Notification.permission !== 'denied' && (config === null || registrationFailed)) {
      host.append(action('Retry notifications', async () => {
        config = undefined;
        registrationFailed = false;
        await recover(true);
      }));
    }
    if (availability.push && supported && !current && config && Notification.permission !== 'denied') {
      host.append(action('Enable notifications', () => begin(true), true));
    }
  }
  const banner = document.getElementById('mentorPushInvite');
  if (!banner) return;
  const show = !!(availability.push && owner && config && supported && Notification.permission === 'default' &&
    !storedDismissals().includes(owner) && !MG.state.viewingAs);
  banner.hidden = !show;
  if (show) {
    const message = MG.state.isMentor ? 'Receive booking, message and enquiry alerts even when Mentor is closed.'
      : 'Receive important session and message updates when Mentor is closed.';
    banner.replaceChildren(element('p',message), action('Enable notifications', () => begin(true), true),
      action('Not now', () => { dismiss(owner); render(); }));
  }
}

async function redraw() {
  observed = devices.ready() ? await devices.read() : undefined;
  render();
}
function notifyTabs() { channel?.postMessage('changed'); }
if (channel) channel.onmessage = () => void redraw().catch(() => {});

function messaging() {
  sdk ||= import('https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging.js').catch(error => {
    sdk = null;
    throw error;
  });
  return sdk;
}

async function revoke(registration) {
  if (!availability.push || !registration || verified() !== registration.uid) return;
  await call('revokeMentorPushDevice', {
    device: registration.device, installation: registration.installation, version: registration.version
  }, registration.uid).catch(() => {});
}

async function unsubscribe() {
  try {
    if (sdk) {
      const api = await messaging();
      if (await api.deleteToken(api.getMessaging(window.MentorFB.auth.app))) return;
    }
  } catch {}
  const worker = await serviceWorker().catch(() => null);
  await (await worker?.pushManager.getSubscription())?.unsubscribe();
}

async function stop(uid, expected = null) {
  if (!uid || !devices.ready()) return;
  const change = await devices.change(uid, false, state => state.uid === uid && state.desired, serviceWorker, false, expected);
  if (!change) return;
  notifyTabs();
  await redraw();
  const cleanup = devices.network(async () => {
    await revoke(change.previous);
    if (!devices.active(await devices.read())) await unsubscribe().catch(() => {});
  });
  // Hold the binding fence immediately. A slow SDK or network request need not block logout.
  await Promise.race([cleanup, pause(1500)]);
}

async function fetchConfig(uid, epoch) {
  if (!availability.push) return null;
  if (config !== undefined) return config;
  if (configRequest?.epoch === epoch) return configRequest.promise;
  const promise = (async () => {
    if (epoch !== generation || uid !== verified() || navigator.onLine === false) return;
    const data = await call('registerMentorPushDevice', { action: 'config' }, uid).catch(() => null);
    if (epoch !== generation || uid !== verified()) return;
    return config = /^[A-Za-z0-9_-]{87}$/.test(data?.vapidKey || '') ? data.vapidKey : null;
  })();
  configRequest = { epoch, promise };
  try { return await promise; }
  finally { if (configRequest?.promise === promise) configRequest = null; }
}

async function register(intent, publicKey) {
  const valid = async () => {
    const state = await devices.read();
    return verified() === intent.uid && state.desired && devices.matches(state, intent);
  };
  if (!await valid() || navigator.onLine === false) return;
  const api = await messaging();
  if (!await api.isSupported()) throw new Error('Unsupported');
  const worker = await Promise.race([navigator.serviceWorker.ready, pause(8000)]);
  if (!worker || worker.scope !== new URL('/',location.origin).href) throw new Error('Service worker not ready');
  if (!await valid()) return;
  const token = await api.getToken(api.getMessaging(window.MentorFB.auth.app), { serviceWorkerRegistration: worker, vapidKey: publicKey });
  if (!await valid()) { await unsubscribe().catch(() => {}); return; }
  if (!token) throw new Error('No registration token');
  const result = await call('registerMentorPushDevice', {
    token, installation: intent.installation, sequence: intent.sequence, operation: intent.operation,
    reminders: intent.reminders, language: document.documentElement.lang === 'hi' ? 'hi' : 'en'
  }, intent.uid);
  if (!/^[a-f0-9-]{36}$/.test(result?.binding || '') || !/^[a-f0-9]{64}$/.test(result?.device || '') ||
      result.version !== intent.operation || !(result.expiresAt > Date.now())) throw new Error('Invalid registration');
  const accepted = await devices.commit(intent, result, () => verified() === intent.uid);
  if (!accepted) {
    await revoke({ ...result, uid: intent.uid, installation: intent.installation });
    await unsubscribe().catch(() => {});
  }
  notifyTabs();
}

async function begin(prompt, reminders = true, expected = null) {
  const uid = verified(), epoch = generation, publicKey = config;
  if (!availability.push || !uid || !publicKey || !browserSupportsPush() || MG.state.viewingAs) return;
  const snapshot = expected ? Promise.resolve(expected) : devices.read();
  const authTimeRequest = currentAuthTime();
  let permission = Notification.permission;
  if (permission === 'default' && prompt) {
    try { permission = await Notification.requestPermission(); }
    catch { registrationFailed = true; render(); return; }
    if (permission !== 'granted') dismiss(uid);
  }
  if (permission !== 'granted' || uid !== verified() || epoch !== generation) return render();
  if (registrationRun) return registrationRun;
  const task = (async () => {
    let previous = await snapshot;
    const authTime = await authTimeRequest;
    for (const delay of retryMs) {
      if (delay) await pause(delay);
      if (uid !== verified() || epoch !== generation || navigator.onLine === false) return;
      const change = await devices.change(uid, true,
        state => verified() === uid && generation === epoch &&
          (state.uid === uid && (prompt || state.desired) ||
            prompt && (!state.desired || authTime > state.authTime)),
        serviceWorker, reminders, previous, authTime);
      if (!change) return;
      previous = change.intent;
      notifyTabs();
      await redraw();
      try {
        await devices.network(() => register(change.intent, publicKey));
        registrationFailed = false;
        return;
      } catch (error) {
        if (!transient(error)) break;
      }
    }
    if (uid === verified() && epoch === generation) registrationFailed = true;
  })();
  registrationRun = task;
  try { await task; }
  finally {
    if (registrationRun === task) registrationRun = null;
    await redraw();
  }
}

async function recover(explicit = false) {
  watchAvailability();
  if (!availability.push) return render();
  if (!browserSupportsPush()) return render();
  const uid = verified();
  if (uid !== owner) {
    const prior = owner;
    owner = uid;
    generation++;
    config = undefined;
    registrationFailed = false;
    // A previous tab can invalidate only its previous owner's exact state.
    const state = await devices.read();
    if (state.uid && state.uid !== uid) {
      const authTime = uid && !prior ? await currentAuthTime() : 0;
      if (uid === verified() && (state.uid === prior || !prior && authTime > state.authTime)) await stop(state.uid, state);
    }
  }
  await redraw();
  if (!uid || uid !== verified() || Notification.permission === 'denied' || MG.state.viewingAs) return;
  if (!document.getElementById('mentorPushInvite')) {
    const dashboard = document.getElementById('mentorDashboard');
    if (dashboard) {
      const banner = element('aside',null,'mw-card mentor-push-invite');
      banner.id = 'mentorPushInvite'; banner.hidden = true; dashboard.before(banner);
    }
  }
  await fetchConfig(uid, generation);
  await redraw();
  const state = observed;
  const expired = !devices.active(state || {}) || state?.registration?.refreshed < Date.now() - refreshAfter;
  if (config && state?.uid === uid && state.desired && Notification.permission === 'granted' &&
      (explicit || !registrationFailed && expired && (state.processingUntil || 0) <= Date.now())) await begin(false, state.reminders, state);
}

MG.renderPushSettings = target => { render(); void recover().catch(() => {}); };
MG.beforePushLogout = async () => { generation++; await stop(verified()); };
MG.refreshPushSettings = () => void recover().catch(() => {});
window.addEventListener('mentor-auth-changed', MG.refreshPushSettings);
window.addEventListener('mentor-fb-ready', MG.refreshPushSettings);
document.addEventListener('DOMContentLoaded', MG.refreshPushSettings);
window.addEventListener('pageshow', MG.refreshPushSettings);
window.addEventListener('online', () => {
  if (config === null) config = undefined;
  if (registrationFailed) registrationFailed = false;
  void recover(true).catch(() => {});
});
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', async event => {
  const data = event.data;
  if (!availability.push) return;
  const state = devices.ready() ? await devices.read() : null;
  if (data?.type !== 'mentor-push-open' || !state || state.uid !== verified() ||
      devices.active(state)?.binding !== data.binding || !['sessions','chats','students','payments'].includes(data.view) ||
      MG.state.viewingAs) return;
  if (MG.currentMentorRoute?.().view === 'book' || document.querySelector('.razorpay-container')) return;
  const locks = await navigator.locks?.query?.().catch(() => null);
  const current = await devices.read();
  if (locks?.held.some(lock => lock.name === 'mentor-razorpay-checkout') || current.uid !== verified() ||
      devices.active(current)?.binding !== data.binding) return;
  MG.navigate?.({ view: data.view, booking: /^[A-Za-z0-9_-]{1,100}$/.test(data.booking) ? data.booking : '' });
});
})(window.MG = window.MG || {}, window.MentorPushDevice);
