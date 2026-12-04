import { getApp, getApps, initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';

import { openResume, clearResume } from './app.js';

const gate = document.querySelector('#resumeAuthGate');
const editor = document.querySelector('#resumeEditor');
const status = document.querySelector('#resumeAuthStatus');
const signIn = document.querySelector('#resumeSignIn');
const headerActions = document.querySelector('#resumeHeaderActions');
const views = new Set(['learning', 'explore']);
const requested = new URLSearchParams(location.search).get('from');
const originView = views.has(requested) ? requested : 'learning';
const isHindi = () => {
  try { return localStorage.getItem('mentor_lang') === 'hi'; } catch { return false; }
};
const text = (english, hindi) => isHindi() ? hindi : english;

document.querySelector('#backToMentor').href = '../mentor.html?view=' + originView;
signIn.href = '../mentor.html?resume=' + originView;
document.documentElement.lang = isHindi() ? 'hi' : 'en';
if (isHindi()) {
  document.querySelectorAll('[data-hi]').forEach(node => { node.textContent = node.dataset.hi; });
  document.querySelectorAll('[data-hi-label]').forEach(node => { node.label = node.dataset.hiLabel; });
}
status.textContent = text('Restoring your Mentor session…', 'आपका Mentor सत्र खोला जा रहा है…');

let version = 0;
let owner = null;
let suspended = false;

function lock(message, canSignIn = true) {
  owner = null;
  editor.hidden = headerActions.hidden = true;
  gate.hidden = false;
  signIn.hidden = !canSignIn;
  status.textContent = message;
  clearResume();
}

function signInRequired() {
  lock(text('Sign in to Mentor to open your private draft.', 'अपना निजी ड्राफ़्ट खोलने के लिए Mentor में साइन इन करें।'));
}

const timeout = setTimeout(() => {
  if (!owner) lock(text('Session restoration is taking longer than expected. Retry sign-in if needed.',
    'सत्र खुलने में समय लग रहा है। ज़रूरत हो तो फिर साइन इन करें।'));
}, 8000);

try {
  const config = window.MENTOR_FIREBASE_CONFIG;
  if (config?.projectId !== 'mentor-vkstech' || !window.mentorFirebaseConfigIsSafe?.(config) ||
      getApps().some(app => app.options.projectId !== config.projectId)) throw new Error();
  const auth = getAuth(getApps().length ? getApp() : initializeApp(config));
  async function restore(user) {
    const request = ++version;
    if (suspended) return;
    if (!user || user.isAnonymous) {
      clearTimeout(timeout);
      signInRequired();
      return;
    }
    if (owner === user.uid) return;
    lock(text('Checking your Mentor session…', 'आपका Mentor सत्र जाँचा जा रहा है…'), false);
    try {
      const result = await user.getIdTokenResult();
      if (request !== version || suspended || auth.currentUser?.uid !== user.uid) return;
      if (result.claims.admin===true) {
        lock(text('Open Resume Builder with a Mentor student account.','रिज़्यूमे बिल्डर के लिए विद्यार्थी खाते का इस्तेमाल करें।'),false);
        return;
      }
      if (result.claims.sub !== user.uid || result.claims.phone_number !== user.phoneNumber ||
          (result.signInProvider !== 'phone' && result.claims.phone_number_verified !== true) || !/^\+91[6-9]\d{9}$/.test(user.phoneNumber || '')) {
        signInRequired();
        return;
      }
      openResume(user.uid, {
        fullName: user.displayName || '', email: user.emailVerified ? user.email : '', phone: user.phoneNumber || ''
      });
      owner = user.uid;
      gate.hidden = true;
      editor.hidden = headerActions.hidden = false;
    } catch {
      if (request === version) lock(text('Could not verify your Mentor session. Sign in again.',
        'Mentor सत्र की पुष्टि नहीं हो सकी। फिर साइन इन करें।'));
    } finally {
      if (request === version) clearTimeout(timeout);
    }
  }
  onAuthStateChanged(auth, restore, signInRequired);
  window.addEventListener('pagehide', () => {
    suspended = true;
    version++;
    lock(text('Checking your Mentor session…', 'आपका Mentor सत्र जाँचा जा रहा है…'), false);
  });
  window.addEventListener('pageshow', event => {
    if (!event.persisted) return;
    suspended = false;
    void restore(auth.currentUser);
  });
} catch {
  clearTimeout(timeout);
  lock(text('Mentor sign-in is temporarily unavailable. Please try again.', 'Mentor साइन इन अभी उपलब्ध नहीं है। फिर कोशिश करें।'));
}
