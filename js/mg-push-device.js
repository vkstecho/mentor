/* Shared by the existing root service worker and all Mentor tabs. */
(function (scope) {
'use strict';
const stateLock = 'mentor-push-state-v2';
const networkLock = 'mentor-push-device-v2';
const cacheName = 'mentor-push-device-v2';
const statePath = '/__mentor_push_state__';
const tagPrefix = 'mentor-push-';
const ready = () => Boolean(scope.navigator?.locks?.request && scope.caches && scope.crypto?.randomUUID);

function withState(work) {
  return scope.navigator.locks.request(stateLock, async () => {
    const cache = await scope.caches.open(cacheName);
    const state = await (await cache.match(statePath))?.json() || { sequence: 0 };
    const write = next => cache.put(statePath, new Response(JSON.stringify(next)));
    return work(state, write);
  });
}
const read = () => withState(state => state);
const network = work => scope.navigator.locks.request(networkLock, work);
const matches = (state, intent) => state.uid === intent.uid && state.operation === intent.operation &&
  state.sequence === intent.sequence;
const active = state => state.desired && state.registration?.uid === state.uid &&
  state.registration.expiresAt > Date.now() ? state.registration : null;

async function closeAlerts(registration) {
  const activeWorker = await registration?.();
  for (const notice of await activeWorker?.getNotifications() || []) {
    if (notice.tag?.startsWith(tagPrefix)) notice.close();
  }
}

function change(uid, desired, allow, registration, reminders = true, expected = null, authTime = 0) {
  return withState(async (state, write) => {
    if (!allow(state) || (expected && !matches(state, expected))) return null;
    const keep = desired && state.uid === uid && state.desired;
    const intent = {
      uid, desired, reminders, authTime,
      installation: state.installation || scope.crypto.randomUUID(),
      sequence: state.sequence + 1,
      operation: scope.crypto.randomUUID(),
      processingUntil: desired ? Date.now() + 90 * 1000 : 0
    };
    await write({ ...intent, ...(keep && state.registration ? { registration: state.registration, seen: state.seen } : {}) });
    if (!keep) await closeAlerts(registration).catch(() => {});
    return { intent, previous: state.registration || null };
  });
}

function commit(intent, result, authorize) {
  return withState(async (state, write) => {
    if (!state.desired || !matches(state, intent) || !authorize()) return false;
    await write({ ...state, processingUntil: 0, registration: { ...result, uid: intent.uid, installation: intent.installation, refreshed: Date.now() }, seen: [] });
    return true;
  });
}

function display(data, show) {
  return withState(async (state, write) => {
    if (active(state)?.binding !== data.binding) return false;
    const seen = (state.seen || []).filter(row => row.at > Date.now() - 25 * 60000);
    if (seen.some(row => row.event === data.event)) return false;
    await show(tagPrefix + data.event);
    await write({ ...state, seen: [...seen, { event: data.event, at: Date.now() }].slice(-128) });
    return true;
  });
}
scope.MentorPushDevice = { ready, read, network, change, commit, matches, active, display };
})(globalThis);
