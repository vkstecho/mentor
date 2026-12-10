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
const appBuild = 'V5.5';
const retryMs = [0, 1500, 5000];
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const refreshAfter = 24 * 60 * 60 * 1000;
const eligibilityLifetime = 60 * 1000;
const transient = error => !error?.code || [
  'functions/unavailable','functions/deadline-exceeded','functions/internal','functions/aborted',
  'messaging/token-subscribe-failed','messaging/token-update-failed','messaging/token-subscribe-no-token'
].includes(error.code);

let owner = '';
let generation = 0;
let sdk;
let config;
let configUntil = 0;
let configFailure;
let configTimer;
let configRequest;
let registrationRun;
let registrationFailed = false;
let registrationError;
let workerVersion = '';
let workerCheck;
let watchingAvailability = false;
let observed;
let subscribed = false;
let loggingOut = '';
let channel;
try { if ('BroadcastChannel' in window) channel = new BroadcastChannel('mentor-push-v2'); } catch {}

let availability = { push: false, rescheduling: false };
const isCurrent = (uid, epoch = generation) => Boolean(uid && uid === owner && uid === verified() &&
  uid !== loggingOut && epoch === generation);
const eligible = () => isCurrent(owner) && !MG.state.viewingAs && Boolean(config) && Date.now() < configUntil;
MG.notificationFeatures = () => ({ ...availability, push: eligible() });

function clearEligibility() {
  generation++;
  clearTimeout(configTimer);
  config = undefined;
  configUntil = 0;
  configFailure = undefined;
  configRequest = undefined;
  registrationRun = undefined;
  registrationFailed = false;
  registrationError = undefined;
  subscribed = false;
}

function watchAvailability() {
  if (watchingAvailability || !window.MentorFB?.watchWorkspace) return;
  const apply = value => {
    const next = { push: value?.push === true, rescheduling: value?.rescheduling === true };
    if (next.push === availability.push && next.rescheduling === availability.rescheduling) return;
    if (next.push !== availability.push) clearEligibility();
    availability = next;
    window.dispatchEvent(new Event('mentor-notification-availability'));
    MG.refreshPushSettings();
  };
  try {
    window.MentorFB.watchWorkspace('mentor_settings/notificationsV53', {}, apply, () => apply(null));
    watchingAvailability = true;
  } catch {}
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

async function checkWorkerVersion() {
  if (!document.getElementById('mentorPushSettings')) return;
  const worker = navigator.serviceWorker?.controller;
  const check = {};
  workerCheck = check;
  workerVersion = '';
  render();
  if (worker?.scriptURL !== new URL('/sw.js', location.origin).href) return;
  const { port1, port2 } = new MessageChannel();
  try {
    const reply = new Promise(resolve => { port1.onmessage = event => resolve(event.data); });
    worker.postMessage({ type: 'mentor-worker-version' }, [port2]);
    const data = await Promise.race([reply, pause(1500)]);
    if (workerCheck !== check || navigator.serviceWorker.controller !== worker) return;
    if (data?.type === 'mentor-worker-version' && /^mentor-pwa-v\d{1,4}-[a-z0-9-]{1,48}$/.test(data.version)) {
      workerVersion = data.version;
      render();
    }
  } catch {
    // An older worker can be active without supporting this read-only check.
  } finally {
    port1.close();
  }
}

function registrationHelp(code) {
  switch (code) {
    case 'functions/permission-denied':
    case 'functions/unauthenticated':
      return 'Check that you are signed in to the approved account, then retry notifications.';
    case 'functions/resource-exhausted':
      return 'Wait a few minutes before retrying. If this continues, disable notifications on an old device.';
    case 'functions/failed-precondition':
      return 'Disable notifications on this device, then enable them again with the approved account.';
    case 'functions/unavailable':
    case 'functions/deadline-exceeded':
      return 'The registration service did not finish. Check your connection and tap Retry notifications.';
    case 'mentor/push-worker-not-ready':
      return 'Reopen Mentor while online, then tap Retry notifications.';
    default:
      return 'Device registration was unsuccessful. Try again from this screen.';
  }
}

function stateText() {
  if (!isCurrent(owner)) return 'Sign in to check notification eligibility.';
  if (!browserSupportsPush()) return 'Push notifications are unsupported in this browser.';
  if (Notification.permission === 'denied') return 'Allow notifications in the browser or installed app settings and check system notification settings.';
  if (config === null && configFailure === 'private-unavailable') return observed?.registration?.refreshed
    ? 'This device is registered. Push delivery requires an authorized private test.'
    : 'Push registration is available during an authorized private test.';
  if (config === null) return configFailure === 'unavailable'
    ? 'This account could not verify notification access. Reopen Settings or retry.' : 'Notifications are disabled for this account.';
  if (!eligible()) return 'Checking notification availability…';
  if (registrationRun) return 'Registering notifications…';
  if (registrationFailed) return registrationHelp(registrationError);
  if (observed?.uid === owner && observed.registration?.refreshed && devices.active(observed) &&
      subscribed && Notification.permission === 'granted') {
    return 'Notifications enabled on this device.';
  }
  return Notification.permission === 'granted' ? 'Device registration is needed.' : 'Notification permission has not been requested.';
}

function render() {
  const host = document.getElementById('mentorPushSettings');
  const supported = browserSupportsPush();
  const enabled = eligible();
  const current = isCurrent(owner) && observed?.uid === owner && observed?.desired;
  const permission = window.Notification?.permission;
  // This timestamp is recorded only after the registration callable acknowledges this account and installation.
  const confirmation = current && observed.registration?.refreshed;
  const registered = confirmation && devices.active(observed) && subscribed;
  if (host) {
    const status = element('dl', null, 'mw-push-status');
    for (const [name, value] of [
      ['Account eligibility', enabled ? 'Eligible' : configFailure === 'private-unavailable' ? 'Private push unavailable'
        : config === null && configFailure !== 'unavailable' ? 'Disabled' : 'Unverified'],
      ['Browser permission', {granted:'Allowed', denied:'Permission blocked', default:'Not requested'}[permission] || 'Unavailable'],
      ['Device registration', registered ? 'Server confirmed' : 'No active registration confirmed']
    ]) status.append(element('dt', name), element('dd', value));
    const help = element('p', stateText());
    help.setAttribute('role', 'status');
    const details = element('details');
    details.open = host.querySelector('details')?.open || false;
    const diagnostic = element('dl', null, 'mw-push-status');
    const locale = document.documentElement.lang === 'hi' ? 'hi-IN' : 'en-IN';
    const lastResult = registrationRun ? 'Registering notifications…' : registrationFailed
      ? 'Registration failed' : confirmation ? 'Accepted by the server' : 'No server confirmation';
    for (const [name, value] of [
      ['Application build', appBuild],
      ['Active service worker', workerVersion || 'Version unverified'],
      ['Last registration result', lastResult],
      ['Last server confirmation', confirmation ? new Date(confirmation).toLocaleString(locale) : 'No server confirmation']
    ]) diagnostic.append(element('dt', name), element('dd', value));
    details.append(element('summary', 'Device diagnostics'), diagnostic);
    if (!workerVersion) details.append(element('p', 'Reopen Mentor while online to load the latest version.', 'mw-muted'));
    host.replaceChildren(element('h3','Notifications'), status, help);
    if (supported && current) {
      if (enabled) {
        const label = element('label',null,'mentor-settings-row');
        const check = element('input'); check.type = 'checkbox'; check.checked = observed.reminders;
        check.disabled = !!registrationRun;
        check.addEventListener('change', () => void begin(false, check.checked));
        label.append(check, document.createTextNode(local('Appointment reminders')));
        host.append(label);
      }
      host.append(action('Disable notifications', async () => { dismiss(owner); await stop(owner); }));
    }
    if (isCurrent(owner) && supported && permission !== 'denied' &&
        (enabled && (registrationFailed || current && !registered) || configFailure === 'unavailable')) {
      host.append(action('Retry notifications', async () => {
        config = undefined;
        registrationFailed = false;
        await recover(true);
      }));
    }
    if (enabled && supported && !current && !MG.state.viewingAs && permission !== 'denied') {
      host.append(action('Enable notifications', () => begin(true), true));
    }
    if (enabled && registered && permission === 'granted') {
      host.append(action('Test device display', async () => {
        const uid = owner, epoch = generation;
        const worker = await serviceWorker().catch(() => null);
        if (!worker || !await fetchConfig(uid, epoch, true) || !eligible() ||
            !devices.active(await devices.read()) || !isCurrent(uid, epoch)) return;
        try {
          await worker.showNotification('Mentor', { body:local('Test alert from this device.'), tag:'mentor-local-alert-test' });
        } catch { MG.showToast?.(local('This device could not display the test alert.')); }
      }), element('p', 'This checks device display. Server delivery is tested separately.', 'mw-muted'));
    }
    host.append(details);
  }
  const banner = document.getElementById('mentorPushInvite');
  if (!banner) return;
  const show = !!(enabled && supported && Notification.permission === 'default' &&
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
  const epoch = generation;
  const [record, subscription] = await Promise.all([
    devices.ready() ? devices.read() : undefined,
    browserSupportsPush() ? serviceWorker().then(worker => worker?.pushManager?.getSubscription()).catch(() => null) : null
  ]);
  if (epoch !== generation) return;
  observed = record;
  subscribed = Boolean(subscription);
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
  if (!registration || verified() !== registration.uid) return;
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

async function fetchConfig(uid, epoch, refresh = false) {
  if (!isCurrent(uid, epoch) || MG.state.viewingAs || navigator.onLine === false) return null;
  if (configRequest?.epoch === epoch) return configRequest.promise;
  if (!refresh && config !== undefined && Date.now() < configUntil) return config;
  const promise = (async () => {
    let data, failure;
    try { data = await call('registerMentorPushDevice', { action:'config' }, uid); }
    catch (error) {
      failure = error?.code === 'functions/unavailable' && error?.message === 'This notification feature is currently unavailable.' && !availability.push
        ? 'private-unavailable'
        : error?.code === 'functions/permission-denied' || error?.code === 'functions/unauthenticated'
        ? 'restricted' : 'unavailable';
    }
    if (!isCurrent(uid, epoch)) return null;
    config = typeof data?.vapidKey === 'string' && /^[A-Za-z0-9_-]{87}$/.test(data.vapidKey) ? data.vapidKey : null;
    configFailure = config ? undefined : failure || 'unavailable';
    configUntil = Date.now() + eligibilityLifetime;
    clearTimeout(configTimer);
    if (config) configTimer = setTimeout(() => {
      if (!isCurrent(uid, epoch)) return;
      render();
      if (document.visibilityState === 'visible') void recover().catch(() => {});
    }, eligibilityLifetime);
    render();
    return config;
  })();
  configRequest = { epoch, promise };
  try { return await promise; }
  finally { if (configRequest?.promise === promise) configRequest = null; }
}

async function register(intent, publicKey, epoch) {
  const valid = async () => {
    const state = await devices.read();
    return isCurrent(intent.uid, epoch) && eligible() && config === publicKey && state.desired && devices.matches(state, intent);
  };
  if (!await valid() || navigator.onLine === false) return;
  const api = await messaging();
  if (!await api.isSupported()) throw new Error('Unsupported');
  const worker = await Promise.race([navigator.serviceWorker.ready, pause(8000)]);
  if (!worker || worker.scope !== new URL('/',location.origin).href) {
    throw Object.assign(new Error('Service worker not ready'), { code: 'mentor/push-worker-not-ready' });
  }
  if (!await valid()) return;
  const token = await api.getToken(api.getMessaging(window.MentorFB.auth.app), { serviceWorkerRegistration: worker, vapidKey: publicKey });
  if (!await valid()) {
    if (!devices.active(await devices.read())) await unsubscribe().catch(() => {});
    return;
  }
  if (!token) throw new Error('No registration token');
  const result = await call('registerMentorPushDevice', {
    token, installation: intent.installation, sequence: intent.sequence, operation: intent.operation,
    reminders: intent.reminders, language: document.documentElement.lang === 'hi' ? 'hi' : 'en'
  }, intent.uid);
  if (!/^[a-f0-9-]{36}$/.test(result?.binding || '') || !/^[a-f0-9]{64}$/.test(result?.device || '') ||
      result.version !== intent.operation || !(result.expiresAt > Date.now())) throw new Error('Invalid registration');
  const accepted = await devices.commit(intent, result, () => isCurrent(intent.uid, epoch) && eligible() && config === publicKey);
  if (!accepted) {
    await revoke({ ...result, uid: intent.uid, installation: intent.installation });
    if (!devices.active(await devices.read())) await unsubscribe().catch(() => {});
  }
  notifyTabs();
}

async function begin(prompt, reminders = true, expected = null) {
  const uid = verified(), epoch = generation;
  if (!isCurrent(uid, epoch) || !eligible() || !browserSupportsPush() || MG.state.viewingAs) return;
  const snapshot = expected ? Promise.resolve(expected) : devices.read();
  const authTimeRequest = currentAuthTime();
  let permission = Notification.permission;
  if (permission === 'default' && prompt) {
    try { permission = await Notification.requestPermission(); }
    catch { if (isCurrent(uid, epoch)) { registrationFailed = true; render(); } return; }
    if (permission !== 'granted') dismiss(uid);
  }
  if (permission !== 'granted' || !isCurrent(uid, epoch)) return render();
  if (registrationRun) return registrationRun;
  const task = (async () => {
    const publicKey = await fetchConfig(uid, epoch, true);
    if (!publicKey) return;
    let previous = await snapshot;
    const authTime = await authTimeRequest;
    for (const delay of retryMs) {
      if (delay) await pause(delay);
      if (!isCurrent(uid, epoch) || !eligible() || config !== publicKey || navigator.onLine === false) return;
      const change = await devices.change(uid, true,
        state => isCurrent(uid, epoch) &&
          (state.uid === uid && (prompt || state.desired) ||
            prompt && (!state.desired || authTime > state.authTime)),
        serviceWorker, reminders, previous, authTime);
      if (!change) return;
      previous = change.intent;
      notifyTabs();
      await redraw();
      try {
        await devices.network(() => register(change.intent, publicKey, epoch));
        if (isCurrent(uid, epoch)) {
          registrationFailed = false;
          registrationError = undefined;
        }
        return;
      } catch (error) {
        if (isCurrent(uid, epoch)) registrationError = error?.code;
        if (!transient(error)) break;
      }
    }
    if (isCurrent(uid, epoch)) registrationFailed = true;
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
  const uid = verified();
  if (loggingOut && loggingOut !== uid) loggingOut = '';
  if (uid !== owner) {
    const prior = owner;
    owner = uid;
    clearEligibility();
    observed = undefined;
    render();
    if (!devices.ready()) return;
    // A previous tab can invalidate only its previous owner's exact state.
    const state = await devices.read();
    if (state.uid && state.uid !== uid) {
      const authTime = uid && !prior ? await currentAuthTime() : 0;
      if (uid === verified() && (state.uid === prior || !prior && authTime > state.authTime)) await stop(state.uid, state);
    }
  }
  if (!browserSupportsPush()) return render();
  await redraw();
  if (!isCurrent(uid) || MG.state.viewingAs) return;
  if (!document.getElementById('mentorPushSettings') && !availability.push &&
      !(observed?.uid === uid && observed.desired)) return;
  if (!document.getElementById('mentorPushInvite')) {
    const dashboard = document.getElementById('mentorDashboard');
    if (dashboard) {
      const banner = element('aside',null,'mw-card mentor-push-invite');
      banner.id = 'mentorPushInvite'; banner.hidden = true; dashboard.before(banner);
    }
  }
  await fetchConfig(uid, generation, explicit);
  await redraw();
  const state = observed;
  const expired = !subscribed || !devices.active(state || {}) || state?.registration?.refreshed < Date.now() - refreshAfter;
  if (eligible() && state?.uid === uid && state.desired && Notification.permission === 'granted' &&
      (explicit || !registrationFailed && expired && (state.processingUntil || 0) <= Date.now())) await begin(false, state.reminders, state);
}

MG.renderPushSettings = () => {
  render();
  void checkWorkerVersion();
  void recover().catch(() => {});
};
MG.beforePushLogout = async () => {
  loggingOut = verified();
  clearEligibility();
  observed = undefined;
  render();
  await stop(loggingOut);
};
MG.refreshPushSettings = () => void recover().catch(() => {});
window.addEventListener('mentor-auth-changed', MG.refreshPushSettings);
window.addEventListener('mentor-fb-ready', MG.refreshPushSettings);
document.addEventListener('DOMContentLoaded', MG.refreshPushSettings);
window.addEventListener('pageshow', MG.refreshPushSettings);
window.addEventListener('pageshow', () => void checkWorkerVersion());
navigator.serviceWorker?.addEventListener('controllerchange', () => void checkWorkerVersion());
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  if (config === null) configUntil = 0;
  MG.refreshPushSettings();
});
window.addEventListener('online', () => {
  if (config === null) config = undefined;
  if (registrationFailed) registrationFailed = false;
  void recover(true).catch(() => {});
});
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', async event => {
  const data = event.data;
  const uid = verified(), epoch = generation;
  if (data?.type !== 'mentor-push-open' || event.source?.scriptURL !== new URL('/sw.js',location.origin).href ||
      !isCurrent(uid, epoch) || MG.state.viewingAs || !['sessions','chats','students','payments'].includes(data.view)) return;
  const state = devices.ready() ? await devices.read() : null;
  if (!state || state.uid !== uid || !data.binding || devices.active(state)?.binding !== data.binding) return;
  if (MG.currentMentorRoute?.().view === 'book' || document.querySelector('.razorpay-container')) return;
  if (!await fetchConfig(uid, epoch, true)) return;
  const locks = await navigator.locks?.query?.().catch(() => null);
  const current = await devices.read();
  if (!isCurrent(uid, epoch) || MG.state.viewingAs || MG.currentMentorRoute?.().view === 'book' ||
      document.querySelector('.razorpay-container') || locks?.held.some(lock => lock.name === 'mentor-razorpay-checkout') || current.uid !== uid ||
      devices.active(current)?.binding !== data.binding) return;
  MG.navigate?.({ view: data.view, booking: /^[A-Za-z0-9_-]{1,100}$/.test(data.booking) ? data.booking : '' });
});
})(window.MG = window.MG || {}, window.MentorPushDevice);
