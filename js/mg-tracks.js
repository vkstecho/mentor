/* FEATURE MODULE: tracks-booking
 * Edit this file for related Mentor features. See AI_INDEX.md / HOW_AI_READS.md
 */
(function (MG) {
'use strict';
// ========== Tracks / pricing (Firebase override) ==========
MG.loadTrackSettings = async function() {
  try {
    if (!window.MentorFB || typeof window.MentorFB.get !== 'function') return;
    const remote = await window.MentorFB.get('mentor_settings/tracks');
    if (remote && typeof remote === 'object') {
      MG.liveTrackSettings = new Set();
      Object.keys(MG.DEFAULT_TRACKS).forEach(function (id) {
        if (remote[id] && typeof remote[id] === 'object') {
          MG.TRACKS[id] = Object.assign({}, MG.DEFAULT_TRACKS[id], remote[id], {
            packageDisc: Object.assign({}, MG.DEFAULT_TRACKS[id].packageDisc, remote[id].packageDisc || {})
          });
          const rate = Number(remote[id].hourlyRate);
          if (Number.isInteger(rate) && rate >= 1 && rate <= 1000000 &&
              [1,3,5].every(h => remote[id].packageDisc && Number.isFinite(Number(remote[id].packageDisc[h])) &&
                Number(remote[id].packageDisc[h]) >= 0 && Number(remote[id].packageDisc[h]) <= 50)) MG.liveTrackSettings.add(id);
        }
      });
      MG.refreshTrackRateLabels();
      try { if (typeof MG.renderCatalog === 'function') MG.renderCatalog(); } catch (e0) {}
      document.dispatchEvent(new Event('mentor-rates-updated'));
    }
  } catch (e) { console.warn('[tracks] load', e); }
}

MG.refreshTrackRateLabels = function() {
  const local = key => MG.launchText?.(key) || key;
  try {
    document.querySelectorAll('[data-track-rate]').forEach(function (el) {
      var id = el.getAttribute('data-track-rate');
      var tr = MG.TRACKS[id];
      if (tr) el.textContent = MG.requireVerifiedPricing && !MG.liveTrackSettings?.has(id) ? local('See live price') :
        '₹' + Number(tr.hourlyRate).toLocaleString('en-IN') + ' / ' + local('hour');
    });
    // catalog price badges
    document.querySelectorAll('[data-catalog-rate]').forEach(function (el) {
      var id = el.getAttribute('data-catalog-rate') || 'career_ai';
      var tr = MG.TRACKS[id] || MG.TRACKS.career_ai;
      el.textContent = MG.requireVerifiedPricing && !MG.liveTrackSettings?.has(id) ? local('See live price') :
        '₹' + Math.round(Number(tr.hourlyRate) / 4).toLocaleString('en-IN') + ' / ' + local('15 min');
    });
  } catch (e) {}
}

MG.getSelectedTrack = function() {
  return MG.TRACKS[MG.selectedTrackId] || MG.TRACKS.career_ai;
}

MG.calcBookingAmount = function() {
  var tr = MG.getSelectedTrack();
  var rate = Number(tr.hourlyRate) || MG.RATE_PER_HOUR;
  var hrs = Number(MG.state.selectedHours) || 1;
  var disc = Number(MG.selectedPackageDisc) || 0;
  var raw = rate * hrs;
  return Math.round(raw * (1 - disc / 100));
}

MG.fillSlotPrefOptions = function() {
  var sel = document.getElementById('bookingSlotPref');
  if (!sel) return;
  var opts = (MG.PREFERRED_SLOT_OPTIONS && MG.PREFERRED_SLOT_OPTIONS.length)
    ? MG.PREFERRED_SLOT_OPTIONS
    : ['Flexible — mentor to propose'];
  sel.innerHTML = opts.map(function (x) {
    return '<option value="' + String(x).replace(/"/g, '&quot;') + '">' + x + '</option>';
  }).join('');
}

MG.fillTopicFocusOptions = function() {
  var sel = document.getElementById('bookingTopicFocus');
  if (!sel) return;
  var tr = MG.getSelectedTrack();
  var topics = (tr.topics && tr.topics.length) ? tr.topics : ['General session'];
  sel.innerHTML = topics.map(function (x) {
    return '<option value="' + String(x).replace(/"/g, '&quot;') + '">' + x + '</option>';
  }).join('') + '<option value="__custom__">Other (type below)</option>';
  var custom = document.getElementById('bookingTopicCustom');
  if (custom) { custom.classList.add('hidden'); custom.value = ''; }
}

MG.selectTrack = function(id) {
  if (!MG.TRACKS[id]) id = 'career_ai';
  MG.selectedTrackId = id;
  document.querySelectorAll('.track-card').forEach(function (btn) {
    var on = btn.getAttribute('data-track') === id;
    btn.classList.toggle('border-brand-500', on);
    btn.classList.toggle('bg-brand-50', on);
    btn.classList.toggle('dark:bg-brand-900/20', on);
    btn.classList.toggle('border-slate-200', !on);
    btn.classList.toggle('dark:border-slate-600', !on);
  });
  MG.fillTopicFocusOptions(); try{MG.fillSlotPrefOptions();}catch(e){};
  MG.updateBookingTotal();
}

MG.updatePayLink = function() {
  var a = document.getElementById('payNowBtn');
  if (!a) return;
  if (MG.SECURE_BOOKINGS_ENABLED || MG.state.viewingAs || MG.state.isMentor) {
    a.href = '#';
    a.removeAttribute('target');
    return;
  }
  var tr = MG.getSelectedTrack();
  var link = (tr.paymentLink || MG.RAZORPAY_LINK || '').trim() || MG.RAZORPAY_LINK;
  a.href = link;
  a.target = '_blank';
}

const bookingHours = [0.25, 0.5, 1, 2, 3, 5];
const attempts = new Map();
let sdkLoading;
let checkoutActive = false;
let bookingActive = false;
const verifyingPurchases = new Set();
const paymentAuthErrors = ['functions/unauthenticated', 'auth/user-token-expired', 'auth/invalid-user-token', 'auth/user-disabled'];

MG.formatBookingDuration = function(hours) {
  const duration = Number(hours);
  if (duration === 0.25 || duration === 0.5) return (duration * 60) + ' Minutes';
  return duration + (duration === 1 ? ' Hour' : ' Hours');
};

MG.getBookingTopicId = function(track, preferredId) {
  const topics = MG.TOPICS.filter(topic => topic.track === track);
  return (topics.find(topic => topic.id === preferredId) || topics[0])?.id;
};

function checkoutError(message, code) {
  return Object.assign(new Error(message), { checkoutMessage: message, code: code });
}

function showPaymentError(stage, error, fallback) {
  const code = error?.code || '';
  console.warn('[Mentor payment]', stage, code || 'unavailable');
  const authRequired = paymentAuthErrors.includes(code);
  if (authRequired) MG.showVerifiedSignIn?.(MG.state.mobile);
  const appointmentError = ['appointment_unavailable', 'appointment_expired'].includes(error?.details?.reason);
  MG.showToast(error?.checkoutMessage || (appointmentError ? error.message
    : authRequired ? 'Please verify your phone number before booking.' : fallback));
}

async function bookingStudent() {
  if (MG.state.viewingAs || MG.state.isMentor) throw checkoutError('Use your own verified student account to pay.');
  const fb = window.MentorFB;
  if (!fb?.waitForAuth) throw checkoutError('Secure booking is temporarily unavailable.');
  const user = await fb.waitForAuth();
  const mobile = MG.firebasePhone(user);
  if (!mobile) throw checkoutError('Please verify your phone number before booking.', 'functions/unauthenticated');
  const token = await user.getIdTokenResult();
  if (token.claims.phone_number !== user.phoneNumber ||
      (token.signInProvider !== 'phone' && token.claims.phone_number_verified !== true)) {
    throw checkoutError('Please verify your phone number before booking.', 'functions/unauthenticated');
  }
  if (token.claims.admin === true || mobile === MG.MENTOR_MOBILE) {
    throw checkoutError('Mentor and admin accounts cannot book student sessions.');
  }
  if (mobile !== MG.state.mobile || fb.auth.currentUser?.uid !== user.uid) {
    throw checkoutError('Your sign-in changed. Verify your phone number to continue.', 'functions/unauthenticated');
  }
  return user;
}

function callPayment(user, name, data) {
  if (MG.state.isMentor || MG.state.viewingAs || window.MentorFB.auth.currentUser?.uid !== user.uid) {
    throw checkoutError('Use your own verified student account to pay.');
  }
  return window.MentorFB.callSecure(name, { ...data, expectedUid: user.uid }, user.uid);
}

async function getPaymentAttempt(uid, details) {
  const bytes = new TextEncoder().encode(JSON.stringify([uid, details]));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const key = 'mentor-payment-attempt:' + Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  const readOrCreate = () => {
    let stored;
    try { stored = localStorage.getItem(key); } catch {}
    const attempt = stored || attempts.get(key) || crypto.randomUUID();
    attempts.set(key, attempt);
    try { localStorage.setItem(key, attempt); } catch {}
    return {
      id: attempt,
      clear() {
        attempts.delete(key);
        try { if (localStorage.getItem(key) === attempt) localStorage.removeItem(key); } catch {}
      }
    };
  };
  return navigator.locks ? navigator.locks.request(key, readOrCreate) : readOrCreate();
}

function loadRazorpay() {
  if (typeof window.Razorpay === 'function') return Promise.resolve();
  if (sdkLoading) return sdkLoading;
  sdkLoading = new Promise(function(resolve, reject) {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    const timeout = setTimeout(() => failed(), 15000);
    function failed() {
      clearTimeout(timeout);
      script.remove();
      reject(checkoutError('Razorpay Checkout could not load. Please try again.'));
    }
    script.onload = function() {
      if (typeof window.Razorpay !== 'function') return failed();
      clearTimeout(timeout);
      resolve();
    };
    script.onerror = failed;
    document.head.appendChild(script);
  }).finally(() => { sdkLoading = null; });
  return sdkLoading;
}

const providerCode = value => typeof value==='string' && /^[a-z][a-z0-9_]{0,79}$/i.test(value) ? value : null;
const providerReference = (value,prefix) => typeof value==='string' && value.startsWith(prefix) &&
  value.length>prefix.length && /^[a-z0-9_]{1,100}$/i.test(value) ? value : null;
const checkoutPresentation = () => typeof matchMedia==='function' && matchMedia('(display-mode: standalone)').matches
  ? 'standalone' : 'browser';

function openRazorpay(order, user, description, verify, onFailure) {
  return new Promise(function(resolve, reject) {
    let verifying = false;
    let dismissed = false;
    let failure;
    let checkout;
    try {
      checkout = new window.Razorpay({
        key: order.keyId, order_id: order.orderId, amount: order.amount, currency: order.currency,
        name: 'VKS Tech', image: 'https://mentor.vkstech.com/assets/mentor-icon.jpg',
        description: (description || 'Mentor online learning') + ' · Eligible refund requests within 7 days. Terms apply.',
        prefill: { contact: user.phoneNumber },
        theme: { color: '#3157d5' }, retry: { enabled: false },
        handler: async function(response) {
          if (verifying || dismissed) return;
          verifying = true;
          try { resolve(await verify(response)); }
          catch (error) { reject(error); }
        },
        modal: { ondismiss: () => {
          dismissed = true;
          if (!verifying) resolve(failure || { status: 'cancelled' });
        } }
      });
      checkout.on('payment.failed', function(event) {
        if (verifying || dismissed || failure) return;
        const error = event?.error || {};
        const reason = providerCode(error.reason);
        const messages = {
          payment_declined: 'The payment provider declined this attempt.',
          insufficient_funds: 'The payment provider reported insufficient funds.',
          payment_cancelled: 'The payment provider reported a cancellation.',
          payment_timed_out: 'Payment authentication timed out.',
          authentication_failed: 'The payment provider could not authenticate this attempt.'
        };
        failure = { status: 'payment_failed', hint: Object.hasOwn(messages, reason) ? messages[reason] : null,
          diagnostic:{code:providerCode(error.code),reason,source:providerCode(error.source),step:providerCode(error.step),
            paymentId:providerReference(error.metadata?.payment_id,'pay_'),orderId:providerReference(order.orderId,'order_'),
            presentation:checkoutPresentation(),at:Date.now()} };
        onFailure(failure.diagnostic);
        // Let Standard Checkout finish its own failure and dismissal flow.
      });
      checkout.open();
    } catch {
      reject(checkoutError('Razorpay Checkout could not open. Please try again.'));
    }
  });
}

function paymentVerificationMarker(key, pending) {
  const storageKey = 'mentor-verify-payment:' + key;
  if (pending === undefined) {
    try { return verifyingPurchases.has(key) || localStorage.getItem(storageKey) === '1'; }
    catch { return verifyingPurchases.has(key); }
  }
  if (pending) verifyingPurchases.add(key);
  else verifyingPurchases.delete(key);
  try {
    if (pending) localStorage.setItem(storageKey, '1');
    else localStorage.removeItem(storageKey);
  } catch {}
}

async function runCheckout(user, product, options) {
  const open = () => checkoutOnce(user, product, options);
  return navigator.locks
    ? navigator.locks.request('mentor-razorpay-checkout', { ifAvailable: true }, lock => lock ? open() : { status: 'busy' })
    : open();
}

function confirmPayableAmount(amount, previous) {
  const rupees = '₹' + amount.toLocaleString('en-IN');
  const english = previous == null ? 'Your total is ' + rupees + '. Continue to Razorpay?' :
    'The price changed to ' + rupees + '. Continue to Razorpay?';
  const hindi = (previous == null ? 'कुल देय राशि ' : 'बदली हुई देय राशि ') + rupees + ' है। Razorpay पर जारी रखें?';
  const refund = 'Eligible refund requests within 7 days. Terms apply.';
  return window.confirm((MG.L?.(hindi,english) || english) + '\n' + (MG.launchText?.(refund) || refund));
}

async function checkoutOnce(user, product, options) {
  if (checkoutActive) return { status: 'busy' };
  checkoutActive = true;
  const progress = options.onProgress || (() => {});
  const request = (data) => callPayment(user, 'createRazorpayOrder', { ...product, ...data });
  const reference = product.bookingId || product.planId;
  try {
    const reconcileOnly = options.reconcileOnly || paymentVerificationMarker(product.idempotencyKey);
    progress(reconcileOnly ? 'Verifying payment…' : 'Creating secure payment order…');
    let order;
    try {
      order = await request({ reconcileOnly });
    } catch (error) {
      if (error?.details?.reason !== 'provider_rejected_order' &&
          (!error?.code || ['functions/internal', 'functions/deadline-exceeded', 'functions/unavailable'].includes(error.code))) {
        options.onOrderProtected?.();
      }
      throw error;
    }
    if (order?.orderId || ['verification_pending', 'support_required'].includes(order?.status)) options.onOrderProtected?.();
    if (['paid', 'refunded'].includes(order?.status)) {
      paymentVerificationMarker(product.idempotencyKey, false);
      return order;
    }
    if (order?.status === 'support_required') paymentVerificationMarker(product.idempotencyKey, true);
    if (['verification_pending', 'support_required'].includes(order?.status)) return order;
    if (reconcileOnly && order?.status === 'unpaid') {
      if (order.clearedFailedVerification === true) paymentVerificationMarker(product.idempotencyKey, false);
      if (!paymentVerificationMarker(product.idempotencyKey)) {
        return order.paymentState === 'payment_failed' ? { ...order, status:'payment_failed', reconciliation:'failure' } : order;
      }
    }
    if (reconcileOnly) return { status: 'verification_pending', reference };
    if (!order?.orderId || !order.keyId || !Number.isSafeInteger(order.amount) || order.amount < 100 || order.currency !== 'INR') {
      throw checkoutError('Payment service is temporarily unavailable.');
    }
    if (options.amount != null && order.amount !== options.amount * 100) {
      options.onPrice?.(order.amount / 100);
      if (!confirmPayableAmount(order.amount / 100,options.amount)) return { status: 'price_declined' };
    }
    progress('Opening Razorpay…');
    await loadRazorpay();
    if (window.MentorFB.auth.currentUser?.uid !== user.uid || MG.state.viewingAs || MG.state.isMentor) {
      throw checkoutError('Your sign-in changed. Please verify your phone number.', 'functions/unauthenticated');
    }
    if (product.bookingId) saveCheckoutStatus(user.uid, product.bookingId,
      { status:'checking', orderId:order.orderId }, options);
    const checkoutResult = await openRazorpay(order, user, options.description, async response => {
      progress('Verifying payment…');
      paymentVerificationMarker(product.idempotencyKey, true);
      const paymentId = response?.razorpay_payment_id;
      if (response?.razorpay_order_id !== order.orderId) return { status:'verification_pending', reference };
      try {
        const result = await callPayment(user, 'verifyRazorpayPayment', {
          orderId: order.orderId, paymentId, signature: response.razorpay_signature
        });
        if (['paid', 'refunded'].includes(result?.status)) {
          paymentVerificationMarker(product.idempotencyKey, false);
          return result;
        }
      } catch (error) {
        console.warn('[Mentor payment] verification', error?.code || 'unavailable');
      }
      try {
        const settled = await request({ reconcileOnly: true });
        if (['paid', 'refunded'].includes(settled?.status)) {
          paymentVerificationMarker(product.idempotencyKey, false);
          return settled;
        }
      } catch (error) {
        console.warn('[Mentor payment] reconciliation', error?.code || 'unavailable');
      }
      return { status:'verification_pending', paymentId, orderId:order.orderId, reference };
    },diagnostic=>{
      if (product.bookingId) saveCheckoutStatus(user.uid,product.bookingId,
        {status:'checking',orderId:order.orderId,diagnostic},options);
    });
    if (!['payment_failed', 'cancelled'].includes(checkoutResult.status)) return checkoutResult;
    try {
      const settled = await request({ reconcileOnly:true });
      if (['paid','refunded','verification_pending','support_required'].includes(settled?.status)) {
        return { ...checkoutResult, ...settled };
      }
      if (settled?.status === 'unpaid' && settled.paymentState === 'payment_failed') {
        return { ...checkoutResult, status:'payment_failed', orderId:settled.orderId || order.orderId,
          paymentId:settled.paymentId || checkoutResult.diagnostic?.paymentId, reconciliation:'failure' };
      }
    } catch {
      return { ...checkoutResult, status:'verification_pending' };
    }
    // A client callback cannot establish that an order is safe to retry.
    return { ...checkoutResult, status:'verification_pending' };
  } finally {
    checkoutActive = false;
  }
}

async function reportCheckout(result, user, reference, onPaid, subscription, quiet = false) {
  if (window.MentorFB?.auth?.currentUser?.uid !== user.uid || MG.state.viewingAs) return;
  if (result.status === 'paid') {
    if (!subscription && result.paymentId) window.MentorFunnel?.record('verified_payment_capture', result.paymentId);
    onPaid?.();
    if (!quiet) MG.showToast(subscription ? 'Subscription payment verified. Access has been extended.' : 'Payment verified. Your booking is awaiting Mentor confirmation.');
    if (window.MentorFB.auth.currentUser?.uid !== user.uid || MG.state.viewingAs) return;
    try {
      await MG.loadUserDataAsync(MG.state.mobile);
      MG.renderCatalog();
      const history = document.getElementById('historyModal');
      if (history && !history.classList.contains('hidden')) await MG.openHistory?.();
    } catch (error) {
      console.warn('[Mentor payment] dashboard refresh', error?.code || 'unavailable');
    }
  } else if (quiet) return;
  else if (result.status === 'verification_pending') {
    MG.showToast('Payment verification is pending. Please do not pay again. Reference: ' + (result.paymentId || result.orderId || reference || result.reference));
  } else if (result.status === 'support_required') {
    MG.showToast('Payment requires support. Keep reference ' + (result.orderId || reference || result.reference) + ' and do not pay again.');
  } else if (result.status === 'unpaid') {
    MG.showToast('The provider reports no captured payment on this order. Refresh booking history for the latest status.');
  } else if (result.status === 'refunded') {
    MG.showToast('This payment was refunded. Reference: ' + (result.paymentId || reference));
  } else if (result.status === 'cancelled') {
    MG.showToast(subscription ? 'Checkout closed. You can resume this plan.' : 'Checkout closed. Your booking can be resumed.');
  } else if (result.status === 'payment_failed') {
    MG.showToast((result.hint || 'Payment did not complete.') + ' Check status or retry this booking. The same order is checked before resuming.');
  } else if (result.status === 'busy') {
    MG.showToast('A checkout is already in progress.');
  }
}

const checkoutMessages = {
  checking:'Complete payment in your payment application.',
  paid:'Payment verified. Your booking is awaiting Mentor confirmation.',
  refunded:'This booking payment has been refunded.',
  verification_pending:'Payment status unresolved. Do not pay again yet.',
  support_required:'Contact support with your booking reference before trying to pay again.',
  payment_failed:'Payment unsuccessful. You can retry the same booking if its slot is still available.',
  cancelled:'Checkout closed. Check the payment status before retrying.',
  unpaid:'Payment is not verified. If the selected slot is still available, you can retry this booking.',
  error:'Checkout could not continue. Check payment status before trying again.'
};
const paymentStateKey = (uid, bookingId) => 'mentor-checkout-status:v2:' + uid + ':' + bookingId;
let checkoutFlow = 0;

function checkoutContext() {
  return history.state?.mentorCheckout;
}

function selectCheckout(uid, bookingId) {
  history.replaceState({ ...history.state, mentorCheckout:uid && bookingId ? {uid, bookingId} : null }, '');
  MG.renderCheckoutStatus?.();
}

MG.clearCheckoutSelection = function() {
  checkoutFlow++;
  if (checkoutContext()) selectCheckout(null, null);
};

function readCheckoutStatus(uid, bookingId) {
  try {
    const state = JSON.parse(sessionStorage.getItem(paymentStateKey(uid, bookingId)) || 'null');
    if (state?.bookingId !== bookingId || state.uid !== uid || Date.now() - state.at > 30 * 86400000) return null;
    return state;
  } catch { return null; }
}

function storeDiagnostic(result, previous) {
  const event=result.diagnostic;
  const nextOrder=providerReference(result.orderId,'order_') || providerReference(event?.orderId,'order_');
  const sameOrder=!previous?.orderId || !nextOrder || previous.orderId===nextOrder;
  const prior=sameOrder ? previous : null;
  const sourceEvent=event && (!nextOrder || event.orderId===nextOrder) ? event : null;
  const details=sourceEvent || prior;
  const finalized=['paid','refunded'].includes(result.status);
  const at=sourceEvent?.at || prior?.at || Date.now();
  const hasError=Boolean(sourceEvent || prior?.hasError) || ['verification_pending','support_required','payment_failed','cancelled','error'].includes(result.status);
  return { orderId:nextOrder || prior?.orderId || null,
    paymentId:providerReference(result.paymentId,'pay_') || providerReference(details?.paymentId,'pay_'),
    code:providerCode(details?.code),reason:providerCode(details?.reason),source:providerCode(details?.source),step:providerCode(details?.step),
    at,presentation:details?.presentation || checkoutPresentation(),hasError,
    outcome:finalized ? 'capture' : result.reconciliation==='failure' ? 'failure' : 'unresolved' };
}

function saveCheckoutStatus(uid, bookingId, result, options) {
  if (!uid || !bookingId || !checkoutMessages[result?.status] || window.MentorFB?.auth?.currentUser?.uid !== uid) return;
  const previous = readCheckoutStatus(uid, bookingId);
  if (previous && ['paid','refunded'].includes(previous.status) && !['paid','refunded'].includes(result.status)) return;
  const state = { uid, bookingId, status:result.status, appointment:result.appointment || options.appointment || previous?.appointment || null,
    amount:typeof options.amount === 'number' ? options.amount : previous?.amount ?? null,
    description:options.description || previous?.description || '',
    diagnostic:storeDiagnostic(result,previous?.diagnostic), at:Date.now() };
  try { sessionStorage.setItem(paymentStateKey(uid, bookingId), JSON.stringify(state)); } catch {}
  if (checkoutContext()?.bookingId === bookingId) MG.renderCheckoutStatus?.();
}

function diagnosticReport(bookingId) {
  const user=window.MentorFB?.auth?.currentUser;
  if (!user || user.isAnonymous || MG.state.isMentor || MG.state.viewingAs || !/^[a-z0-9_-]{1,100}$/i.test(bookingId)) return null;
  const state=readCheckoutStatus(user.uid,bookingId);
  const diagnostic=state?.diagnostic;
  if (!diagnostic?.hasError) return null;
  const timestamp=Number.isSafeInteger(diagnostic.at) && diagnostic.at>0 && diagnostic.at<=Date.now() ? diagnostic.at : null;
  const missing='Unavailable';
  const outcome={capture:'Capture confirmed',failure:'Failure confirmed',unresolved:'Unresolved'};
  return Object.entries({
    'Booking reference':state.bookingId,
    'Razorpay order reference':providerReference(diagnostic.orderId,'order_') || missing,
    'Payment reference':providerReference(diagnostic.paymentId,'pay_') || missing,
    'Provider error code':providerCode(diagnostic.code) || missing,
    'Error reason':providerCode(diagnostic.reason) || missing,
    'Error source':providerCode(diagnostic.source) || missing,
    'Error step':providerCode(diagnostic.step) || missing,
    'Checkout environment':diagnostic.presentation==='standalone' ? 'Installed PWA' : 'Browser',
    'Timestamp (UTC)':timestamp ? new Date(timestamp).toISOString() : missing,
    'Server result':Object.hasOwn(outcome,diagnostic.outcome) ? outcome[diagnostic.outcome] : outcome.unresolved
  }).map(([label,value])=>label+': '+value).join('\n');
}

MG.appendPaymentDiagnostic = function(host,bookingId) {
  if (!diagnosticReport(bookingId)) return false;
  const owner=window.MentorFB.auth.currentUser.uid;
  const action=document.createElement('button');
  action.type='button';
  action.className='mw-button';
  action.textContent=MG.launchText?.('Copy payment diagnostic report') || 'Copy payment diagnostic report';
  action.addEventListener('click',async()=>{
    if (window.MentorFB?.auth?.currentUser?.uid!==owner) return;
    const report=diagnosticReport(bookingId);
    if (!report) return;
    try { await navigator.clipboard.writeText(report); MG.showToast(MG.launchText?.('Payment diagnostic copied') || 'Payment diagnostic copied'); }
    catch { MG.showToast(MG.launchText?.('Could not copy the payment diagnostic') || 'Could not copy the payment diagnostic'); }
  });
  host.append(action);
  return true;
};

MG.renderCheckoutStatus = function() {
  const host = document.getElementById('secureCheckoutStatus');
  if (!host) return;
  const user = window.MentorFB?.auth?.currentUser;
  const context = checkoutContext();
  const state = user && !user.isAnonymous && !MG.state.isMentor && !MG.state.viewingAs &&
    context?.uid === user.uid ? readCheckoutStatus(user.uid, context.bookingId) : null;
  host.replaceChildren();
  host.classList.toggle('hidden', !state || !checkoutMessages[state.status]);
  const footer=document.getElementById('fbStickyAction');
  if (footer) footer.hidden=Boolean(state);
  if (!state || !checkoutMessages[state.status]) return;
  const text = value => MG.launchText?.(value) || value;
  const line = document.createElement('p');
  const status = state.status === 'checking' && !checkoutActive ? 'verification_pending' : state.status;
  line.textContent = text(checkoutMessages[status]);
  const reference = document.createElement('p');
  reference.className = 'text-xs break-all';
  reference.textContent = text('Booking reference') + ' · ' + state.bookingId;
  host.append(line);
  const more=document.createElement('details');
  const summary=document.createElement('summary');
  summary.textContent=text('Technical reference');
  more.append(summary,reference);
  if (MG.appendPaymentDiagnostic(more,state.bookingId)) host.append(more);
  else host.append(reference);
  if (state.appointment?.startsAt && state.appointment?.endsAt) {
    const appointment = document.createElement('p');
    appointment.textContent = MG.formatAppointment(state.appointment.startsAt, state.appointment.endsAt);
    host.append(appointment);
  }
  const button = (label, action) => {
    const node = document.createElement('button');
    node.type = 'button';
    node.className = 'mw-button';
    node.textContent = text(label);
    node.addEventListener('click', async () => {
      node.disabled = true;
      try { await action(); } finally { node.disabled = false; }
    });
    host.append(node);
  };
  if (['paid','refunded','support_required'].includes(status)) {
    button('Open My Sessions', () => MG.openSessionBooking?.(state.bookingId));
    return;
  }
  if (status === 'checking') return;
  const options = { amount:state.amount, description:state.description, appointment:state.appointment };
  const retryAllowed = ['payment_failed','unpaid'].includes(status) &&
    (!state.appointment?.startsAt || state.appointment.startsAt > Date.now());
  button(retryAllowed ? 'Retry this booking' : 'Check payment status',
    () => MG.launchSecureCheckout(state.bookingId, { ...options, reconcileOnly:!retryAllowed }));

};

document.addEventListener('visibilitychange',()=>{
  if (!document.hidden && checkoutContext()) MG.renderCheckoutStatus?.();
});

MG.launchSecureCheckout = async function(bookingId, options = {}) {
  let user;
  try {
    user = options.user || await bookingStudent();
    const result = await runCheckout(user, { productType: 'booking', bookingId, idempotencyKey: 'booking_' + bookingId }, options);
    if (window.MentorFB?.auth?.currentUser?.uid === user.uid) saveCheckoutStatus(user.uid, bookingId, result, options);
    const current = checkoutContext();
    const ownsPanel = current?.uid === user.uid && current.bookingId === bookingId;
    const sameFlow = options.flow == null || options.flow === checkoutFlow;
    const onPaid = sameFlow ? options.onPaid : options.onPaidDetached;
    const refresh = reportCheckout(result, user, bookingId, onPaid, false, ownsPanel || !sameFlow);
    if (result.status === 'paid' && sameFlow && window.MentorFB?.auth?.currentUser?.uid === user.uid &&
        !MG.state.viewingAs && (ownsPanel || MG.currentMentorRoute?.().booking === bookingId)) {
      MG.navigate?.({ view:'confirmation', booking:bookingId },true);
    }
    await refresh;
    return result;
  } catch (error) {
    if (options.reconcileOnly || paymentVerificationMarker('booking_' + bookingId)) {
      console.warn('[Mentor payment] reconciliation', error?.code || 'unavailable');
      if (paymentAuthErrors.includes(error?.code)) MG.showVerifiedSignIn?.(MG.state.mobile);
      MG.showToast('Payment verification is pending. Please do not pay again. Booking reference: ' + bookingId);
      if (user && window.MentorFB?.auth?.currentUser?.uid === user.uid) saveCheckoutStatus(user.uid, bookingId, { status:'verification_pending' }, options);
      return { status: 'verification_pending' };
    }
    showPaymentError('order or checkout', error, 'Payment service is temporarily unavailable. You can retry booking ' + bookingId + '.');
    if (user && window.MentorFB?.auth?.currentUser?.uid === user.uid) saveCheckoutStatus(user.uid, bookingId, { status:'error' }, options);
    return { status: 'error' };
  }
};

// No appointment or attempt ID on a review. Only checkout can request a reservation.
MG.confirmSessionQuote = async function(details) {
  const user=await bookingStudent();
  const result=await callPayment(user,'createBooking',{...details,quoteOnly:true});
  return window.MentorFB?.auth?.currentUser?.uid===user.uid && result?.ok===true && result.quoteOnly===true &&
    result.sessionId===details.sessionId && result.sessionVersion===details.sessionVersion &&
    result.minutes===details.hours*60 && result.currency==='INR' && result.amount===details.expectedFeeINR;
};

MG.startSecureRazorpayBooking = async function(input, options = {}) {
  if (bookingActive || checkoutActive) return { status: 'busy' };
  const { track, topicId, hours, appointmentStart } = input;
  const topic = typeof input.topic === 'string' ? input.topic.trim() : '';
  const slotPreference = input.slotPreference || '';
  const preparationNote = typeof input.preparationNote === 'string' ? input.preparationNote.trim() : '';
  if (!topic || topic.length > 160 || preparationNote.length > 500 || slotPreference.length > 100 || !['career_ai', 'packaging'].includes(track) ||
      !bookingHours.includes(hours) || !topicId || MG.getBookingTopicId(track, topicId) !== topicId) {
    MG.showToast('Choose a valid session and enter a problem description of up to 160 characters.');
    return { status: 'error' };
  }
  if (!Number.isSafeInteger(appointmentStart) || appointmentStart <= Date.now()) {
    MG.showToast('Select an available appointment before payment.');
    return { status: 'error' };
  }
  bookingActive = true;
  MG.clearCheckoutSelection();
  const flow = checkoutFlow;
  try {
    options.onProgress?.('Preparing booking…');
    const user = await bookingStudent();
    const details = { track, topic, topicId, slotPreference, hours, appointmentStart, ...(preparationNote ? { preparationNote } : {}) };
    if(input.sessionId)Object.assign(details,{sessionId:input.sessionId,sessionVersion:input.sessionVersion,expectedFeeINR:input.expectedFeeINR});
    const attempt = await getPaymentAttempt(user.uid, details);
    const booking = await callPayment(user, 'createBooking', { ...details, attemptId: attempt.id });
    if (!booking?.ok || !booking.bookingId || !Number.isSafeInteger(booking.amount) || booking.amount < 1 || booking.currency !== 'INR') {
      throw checkoutError('Could not create your booking. Please try again.');
    }
    if (flow !== checkoutFlow || window.MentorFB?.auth?.currentUser?.uid !== user.uid) return { status:'cancelled' };
    if(input.sessionId && (booking.sessionId!==input.sessionId || booking.sessionVersion!==input.sessionVersion || booking.amount!==input.expectedFeeINR)){
      throw checkoutError(window.MentorLocale?.language()==='hi'?'सत्र फिर से खोलकर शुल्क जाँचें।':'Reopen this session and check the fee.');
    }
    if (MG.currentMentorRoute?.().view === 'book') selectCheckout(user.uid, booking.bookingId);
    options.onAppointment?.(booking.appointment);
    const onPaid = () => { attempt.clear(); options.onPaid?.(); };
    const reconcileOnly = booking.paymentStatus === 'paid' || paymentVerificationMarker('booking_' + booking.bookingId);
    if (booking.paymentStatus === 'refunded' || (booking.status === 'rejected' && !reconcileOnly)) {
      attempt.clear();
      throw checkoutError('This booking is closed. Submit again to start a new booking.');
    }
    if (input.amount !== booking.amount) {
      options.onPrice?.(booking.amount, booking);
      if (!reconcileOnly &&
          !confirmPayableAmount(booking.amount,input.amount)) return { status: 'price_declined' };
    }
    const description = (MG.TRACKS[track]?.name || track) + ' · ' + MG.formatBookingDuration(hours);
    const result = await MG.launchSecureCheckout(booking.bookingId, { ...options, user, description, amount: booking.amount,
      appointment: booking.appointment, onPaid, onPaidDetached:attempt.clear, flow, reconcileOnly,
      onOrderProtected: () => options.onAppointment?.(booking.appointment && { ...booking.appointment, status: 'payment_pending' }) });
    if (result.status === 'refunded') attempt.clear();
    return result;
  } catch (error) {
    if(error?.details?.reason==='session_changed'){
      MG.showToast(window.MentorLocale?.language()==='hi'?'सत्र बदल गया है। फिर से खोलकर शुल्क और अवधि जाँचें।':'This session changed. Reopen it to check the fee and duration.');
      return {status:'error'};
    }
    showPaymentError('create booking', error, 'Could not create your booking. Please try again.');
    return { status: 'error' };
  } finally {
    bookingActive = false;
  }
};

MG.launchSecureSubscriptionCheckout = async function(planId, amount) {
  try {
    const user = await bookingStudent();
    const attempt = await getPaymentAttempt(user.uid, { planId });
    const result = await runCheckout(user, { productType: 'subscription', planId, idempotencyKey: 'sub_' + attempt.id }, {
      description: 'Mentor subscription renewal', amount
    });
    if (result.status === 'refunded') attempt.clear();
    await reportCheckout(result, user, planId, attempt.clear, true);
  } catch (error) {
    showPaymentError('subscription checkout', error, 'Secure subscription payment is temporarily unavailable.');
  }
};


/**
 * Student taps Pay Now → create PENDING unlock request for admin.
 * No UTR / Payment ID required from student. Only Admin can Approve & Unlock.
 */
MG.notifyMentorPayIntent = async function() {
  try {
    if (MG.state.viewingAs || MG.state.isMentor) {
      MG.showToast('Use your own verified student account to pay.');
      return;
    }
    var tr = MG.getSelectedTrack();
    var topic = MG.TOPICS.find(function(t){ return t.id === MG.state.currentTopicId; }) || { title: 'Session', id: MG.state.currentTopicId };
    var amount = typeof MG.calcBookingAmount === 'function' ? MG.calcBookingAmount() : (tr.hourlyRate || 0);
    var focusSel = document.getElementById('bookingTopicFocus');
    var focus = focusSel ? focusSel.value : '';
    if (focus === '__custom__') {
      focus = (document.getElementById('bookingTopicCustom') && document.getElementById('bookingTopicCustom').value) || 'Custom topic';
    }
    var slotSel = document.getElementById('bookingSlotPref');
    var slotPref = slotSel ? (slotSel.value || '') : '';
    var hours = MG.state.selectedHours || 1;

    if (MG.SECURE_BOOKINGS_ENABLED === true) {
      const button = document.getElementById('payNowBtn');
      const picker = document.getElementById('standardAppointmentPicker')?.appointmentPicker;
      const appointmentStart = picker?.getSelection();
      if (!appointmentStart) {
        MG.showToast('Select an available appointment before payment.');
        return;
      }
      if (button?.getAttribute('aria-busy') === 'true') return;
      const label = button?.innerHTML;
      button?.setAttribute('aria-busy', 'true');
      picker.busy(true);
      try {
        const track = MG.selectedTrackId;
        await MG.startSecureRazorpayBooking({
          track, topicId: MG.getBookingTopicId(track, topic.id), topic: focus || topic.title,
          hours: Number(MG.state.selectedHours), amount, appointmentStart
        }, {
          onProgress(message) { if (button) button.textContent = message; },
          onAppointment: appointment => picker.setHold(appointment),
          onPrice(price) { document.getElementById('bookingTotal').textContent = '₹' + price.toLocaleString('en-IN'); },
          onPaid() { picker.clear(); MG.closeBooking(); }
        });
      } finally {
        button?.removeAttribute('aria-busy');
        picker.busy(false);
        if (button) button.innerHTML = label;
      }
      return;
    }

    var targetMobile = String(MG.state.viewingAs || MG.state.mobile || '').replace(/\D/g, '').slice(-10);
    if (!targetMobile) return;
    if (String(targetMobile) === String(MG.MENTOR_MOBILE || '8929397949')) {
      MG.showToast('Mentor account cannot book for itself');
      return;
    }
    var id = 'pay_' + Date.now();

    // Legacy compatibility path. Keep disabled for rollout until staging validation is complete.
    var userData = null;
    try { userData = await MG.loadUserDataAsync(targetMobile); } catch (eL) { userData = MG.loadUserData(targetMobile); }
    if (!userData) userData = MG.emptyUserData(targetMobile);
    userData.payments = userData.payments || [];
    // Avoid stacking identical open requests in the same minute
    var dup = userData.payments.find(function(p) {
      return p && p.status === 'pending' && p.topicId === (topic.id || MG.state.currentTopicId) &&
        Math.abs((p.ts || 0) - Date.now()) < 120000;
    });
    if (dup) {
      id = dup.id;
    } else {
      var payment = {
        id: id,
        topicId: topic.id || MG.state.currentTopicId || '',
        topicTitle: topic.title || 'Session',
        trackId: (tr && tr.id) || '',
        trackName: (tr && tr.name) || '',
        focusTopic: focus,
        preferredSlot: slotPref,
        hours: hours,
        hourlyRate: Number((tr && tr.hourlyRate) || 0),
        packageDiscountPct: MG.selectedPackageDisc || 0,
        amount: amount,
        utr: '',
        status: 'pending',
        source: 'pay_clicked',
        mobile: targetMobile,
        studentMobile: targetMobile,
        ts: Date.now()
      };
      userData.payments.unshift(payment);
      await MG.saveUserData(targetMobile, userData);
      if (String(MG.state.mobile || '').replace(/\D/g, '').slice(-10) === targetMobile ||
          String(MG.state.viewingAs || '') === targetMobile) {
        MG.state.data = userData;
      }
    }

    // 2) Notify admin in-app (Payments badge + toast) — student does nothing else
    var notif = {
      id: id,
      type: 'pay_clicked',
      mobile: targetMobile,
      studentMobile: targetMobile,
      topicTitle: topic.title || 'Session',
      topicId: topic.id || MG.state.currentTopicId || '',
      trackName: (tr && tr.name) || '',
      trackId: (tr && tr.id) || '',
      amount: amount,
      hours: hours,
      utr: '',
      preferredSlot: slotPref,
      focusTopic: focus,
      status: 'pending',
      source: 'pay_clicked',
      ts: Date.now(),
      read: false
    };
    if (window.MentorFB && window.MentorFB.set) {
      await window.MentorFB.set('mentor_notifications/' + (MG.MENTOR_MOBILE || '8929397949') + '/' + id, notif);
      try {
        await window.MentorFB.set((MG.FB_INDEX || 'mentor_guidance_index') + '/' + targetMobile + '/lastPayment', {
          id: id, status: 'pending', amount: amount, ts: Date.now(), topicTitle: topic.title || '', source: 'pay_clicked'
        });
      } catch (eI) {}
    }
    try { if (typeof MG.pulseMentorPaymentBadge === 'function') MG.pulseMentorPaymentBadge(); } catch (e0) {}
    MG.showToast('Request sent to Mentor. Complete Razorpay if needed — no UTR required. Wait for unlock.');
  } catch (e) {
    showPaymentError('booking request', e, 'Could not save your booking request. Please try again.');
  }
};

// ========== Booking Modal ==========
MG.openBooking = function(topicId) {
  MG.state.currentTopicId = topicId;
  const topic = MG.TOPICS.find(t => t.id === topicId) || { title: 'One-to-One Session', id: topicId };
  MG.state.selectedHours = 1;
  MG.selectedPackageDisc = 0;
  // Prefer explicit topic.track; fallback to keyword heuristic
  if (topic.track === 'packaging' || topic.track === 'career_ai') {
    MG.selectedTrackId = topic.track;
  } else if (topicId && /pack|metall|plant|yield|capacity|5s|manpower|sqm/i.test(String(topic.title || '') + topicId)) {
    MG.selectedTrackId = 'packaging';
  } else {
    MG.selectedTrackId = 'career_ai';
  }
  try { MG.loadTrackSettings(); } catch (e) {}
  MG.$('#bookingTopicName').textContent = topic.title;
  MG.$('#bookingMobile').textContent = '+91 ' + (MG.state.viewingAs || MG.state.mobile);
  MG.$$('.hrs-btn').forEach(b => {
    b.classList.toggle('active-hrs', Number(b.dataset.hrs) === 1);
  });
  MG.$('#utrInput').value = '';
  var legacyUtrFlow = document.getElementById('legacyUtrFlow');
  if (legacyUtrFlow) legacyUtrFlow.classList.toggle('hidden', MG.SECURE_BOOKINGS_ENABLED === true);
  const slotHost = document.getElementById('standardAppointmentPicker');
  document.getElementById('legacySlotPreference')?.classList.toggle('hidden', MG.SECURE_BOOKINGS_ENABLED === true);
  if (slotHost && MG.SECURE_BOOKINGS_ENABLED === true) {
    MG.createAppointmentPicker(slotHost, () => Number(MG.state.selectedHours)).refresh();
  }
  var paymentNote = document.getElementById('bookingPaymentNote');
  if (paymentNote && MG.SECURE_BOOKINGS_ENABLED === true) paymentNote.textContent = 'Checkout opens with a server-created Razorpay order. Your booking is paid only after the server verifies the payment with Razorpay.';
  // Highlight only the relevant track in the modal (still allow switching)
  MG.selectTrack(MG.selectedTrackId);
  MG.updateBookingTotal();
  MG.$('#bookingModal').classList.remove('hidden');
  MG.$('#bookingModal').classList.add('flex');
  try { if (typeof MG.applyLang === 'function') MG.applyLang(); } catch (eL) {}
}

MG.updateBookingTotal = function() {
  var tr = MG.getSelectedTrack();
  var amt = MG.calcBookingAmount();
  var el = document.getElementById('bookingTotal');
  if (el) el.textContent = '₹' + amt.toLocaleString('en-IN');
  var st = document.getElementById('sumTrack');
  if (st) st.textContent = tr.name;
  var sr = document.getElementById('sumRate');
  if (sr) sr.textContent = '₹' + Number(tr.hourlyRate).toLocaleString('en-IN') + '/hr';
  var sh = document.getElementById('sumHours');
  if (sh) sh.textContent = String(MG.state.selectedHours) + (MG.selectedPackageDisc ? ' (−' + MG.selectedPackageDisc + '%)' : '');
  MG.updatePayLink();
  MG.refreshTrackRateLabels();
}

MG.confirmPayment = async function() {
  if (MG.state.viewingAs || MG.state.isMentor) {
    MG.showToast('Use your own verified student account to pay.');
    return;
  }
  if (MG.SECURE_BOOKINGS_ENABLED === true) {
    MG.showToast('Use the secure Razorpay checkout above. Manual payment IDs are not accepted in this flow.');
    return;
  }
  const topic = MG.TOPICS.find(t => t.id === MG.state.currentTopicId) || { title: 'Session', id: MG.state.currentTopicId };
  const utr = (MG.$('#utrInput').value || '').trim();
  // UTR is OPTIONAL — Pay Now already creates pending request for Admin unlock
  if (!utr) {
    MG.showToast('UTR not required. Use Pay Now — Mentor will unlock after checking payment.');
    return;
  }
  const targetMobile = String(MG.state.viewingAs || MG.state.mobile || '').replace(/\D/g, '').slice(-10);
  let userData = null;
  try { userData = await MG.loadUserDataAsync(targetMobile); } catch (e) { userData = MG.loadUserData(targetMobile); }
  if (!userData.payments) userData.payments = [];
  const tr = MG.getSelectedTrack();
  const focusSel = document.getElementById('bookingTopicFocus');
  let focus = focusSel ? focusSel.value : '';
  if (focus === '__custom__') {
    focus = (document.getElementById('bookingTopicCustom') && document.getElementById('bookingTopicCustom').value) || 'Custom topic';
  }
  const slotSel = document.getElementById('bookingSlotPref');
  const slotPref = slotSel ? (slotSel.value || '') : '';

  // Always attribute payment to student mobile (never mentor admin number for unlock path)
  if (String(targetMobile) === String(MG.MENTOR_MOBILE || '8929397949') && !MG.state.viewingAs) {
    MG.showToast('You are logged in as Mentor. Use View as Student or a student login to book.');
    return;
  }
  // Prefer attaching optional UTR to an existing pending for this topic (from Pay Now)
  var payment = (userData.payments || []).find(function(p) {
    return p && p.status === 'pending' && String(p.topicId || '') === String(MG.state.currentTopicId || '');
  });
  if (payment) {
    payment.utr = utr;
    payment.ts = payment.ts || Date.now();
  } else {
    payment = {
      id: 'pay_' + Date.now(),
      topicId: MG.state.currentTopicId,
      topicTitle: topic.title,
      trackId: tr.id,
      trackName: tr.name,
      focusTopic: focus,
      preferredSlot: slotPref,
      hours: MG.state.selectedHours,
      hourlyRate: Number(tr.hourlyRate),
      packageDiscountPct: MG.selectedPackageDisc,
      amount: MG.calcBookingAmount(),
      utr: utr,
      status: 'pending',
      source: 'utr_optional',
      mobile: targetMobile,
      studentMobile: targetMobile,
      ts: Date.now()
    };
    userData.payments.unshift(payment);
  }
  var okSave = await MG.saveUserData(targetMobile, userData);
  if (okSave === false) {
    MG.showToast('Saved on device but cloud sync failed — stay online and retry once');
  }

  if (targetMobile === (MG.state.viewingAs || MG.state.mobile)) {
    MG.state.data = userData;
  }

  // Notify mentor in-app (Firebase) so Payments badge / toast fire without relying only on WhatsApp
  try {
    var notif = {
      id: payment.id,
      type: 'payment_pending',
      mobile: targetMobile,
      studentMobile: targetMobile,
      topicTitle: payment.topicTitle,
      trackName: payment.trackName,
      amount: payment.amount,
      utr: payment.utr,
      hours: payment.hours,
      topicId: payment.topicId,
      preferredSlot: payment.preferredSlot || '',
      status: 'pending',
      ts: payment.ts,
      read: false
    };
    if (window.MentorFB && window.MentorFB.set) {
      window.MentorFB.set('mentor_notifications/' + (MG.MENTOR_MOBILE || '8929397949') + '/' + payment.id, notif).catch(function(){});
      // also mirror under index for mentor list
      window.MentorFB.set('mentor_guidance_index/' + targetMobile + '/lastPayment', {
        id: payment.id, status: 'pending', amount: payment.amount, ts: payment.ts, topicTitle: payment.topicTitle
      }).catch(function(){});
    }
    try { if (typeof MG.pulseMentorPaymentBadge === 'function') MG.pulseMentorPaymentBadge(); } catch (e0) {}
  } catch (eN) {}

  // Admin is notified via mentor_notifications (in-app toast + Payments badge).
  // Student does NOT need to message WhatsApp manually.

  MG.closeBooking();
  MG.renderCatalog();
  MG.showToast('Payment submitted — Mentor notified automatically. Waiting for approval.');
}

MG.closeBooking = function() {
  MG.$('#bookingModal').classList.add('hidden');
  MG.$('#bookingModal').classList.remove('flex');
}


})(window.MG = window.MG || {});
