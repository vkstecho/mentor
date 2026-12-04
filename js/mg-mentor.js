/* FEATURE MODULE: history-mentor-admin
 * Edit this file for related Mentor features. See AI_INDEX.md / HOW_AI_READS.md
 */
(function (MG) {
'use strict';
// ========== Payment History ==========
MG.bookingPaymentLabel = function(booking) {
  const state = booking.paymentState || (booking.paymentStatus === 'paid' && !booking.paymentFinalizedAt
    ? 'verification_pending' : booking.paymentStatus || 'unpaid');
  return { unpaid: 'Unpaid', processing: 'Awaiting provider status', needs_payment_check: 'Payment status needs checking', verification_pending: 'Verification pending',
    paid: 'Payment verified', refunded: 'Refunded', payment_failed: 'Payment failed', support_required: 'Requires support' }[state] || 'Verification pending';
};

MG.reconcileAdminBooking = async function(uid, bookingId) {
  const orderId = window.prompt('Razorpay order reference for this booking');
  if (!orderId) return;
  const paymentId = window.prompt('Captured Razorpay payment reference for this order');
  if (!paymentId) return;
  try {
    const result = await window.MentorFB.callSecure('adminReconcileBookingPayment', { uid, bookingId, orderId: orderId.trim(), paymentId: paymentId.trim() });
    MG.showToast(result.status === 'paid' ? 'Payment verified. Booking is ready for Mentor review.' : 'Payment still requires review.');
    return result;
  } catch (error) {
    MG.showToast(error?.code === 'functions/failed-precondition' ? 'The references or captured payment did not match. Check Razorpay details.'
      : 'Reconciliation could not complete. Keep the original booking and check the payment logs.');
    throw error;
  }
};

function bookingDetail(b) {
  const price = '₹' + Number(b.amount || 0).toLocaleString('en-IN');
  const rate = b.hourlyRate == null ? '' : ' · ₹' + Number(b.hourlyRate).toLocaleString('en-IN') + '/hr';
  const discount = b.discountPct == null ? '' : ' · ' + Number(b.discountPct) + '% discount';
  const paymentStatus = MG.bookingPaymentLabel(b);
  return '<p class="text-xs mt-1">' + MG.formatBookingDuration(b.hours) + ' · ' + price + rate + discount + '</p>' +
    '<p class="text-[11px] mt-1">' + MG.esc(paymentStatus) + ' · ' +
    MG.esc(b.status === 'pending' && paymentStatus === 'Payment verified' ? 'Awaiting Mentor confirmation' : 'Booking: ' + (b.status || 'pending')) + '</p>' +
    '<p class="text-[11px] break-all">Booking ref: ' + MG.esc(b.id || '') +
    (b.paymentId ? ' · Payment ref: ' + MG.esc(b.paymentId) : '') + '</p>';
}

MG.openHistory = async function() {
  function statusLabel(st) {
    st = String(st || 'pending').toLowerCase();
    if (st === 'approved' || st === 'paid' || st === 'success') return { t: (MG.t ? MG.t('payApproved') : 'Approved'), c: 'bg-emerald-100 text-emerald-800', n: (MG.t ? MG.t('payNextApproved') : 'Topic unlocked') };
    if (st === 'rejected' || st === 'failed') return { t: (MG.t ? MG.t('payRejected') : 'Rejected'), c: 'bg-red-100 text-red-800', n: '' };
    return { t: (MG.t ? MG.t('payPending') : 'Pending review'), c: 'bg-amber-100 text-amber-900', n: (MG.t ? MG.t('payNextPending') : 'Mentor will confirm shortly') };
  }

  const container = MG.$('#historyContent');
  if (container) container.innerHTML = '<p class="text-center text-slate-400 py-10">' + (MG.t ? MG.t('loadingPayments') : 'Loading payments…') + '</p>';
  MG.$('#historyModal')?.classList.remove('hidden');
  MG.$('#historyModal')?.classList.add('flex');

  const viewing = MG.state.viewingAs || null;
  let payments = [];

  async function pullMobile(m) {
    if (!m) return [];
    let list = [];
    try {
      const ud = await MG.loadUserDataAsync(m);
      list = ((ud && ud.payments) || []).map(function(p) {
        return Object.assign({}, p, { _mobile: m });
      });
    } catch (e) {}
    return list;
  }

  try {
    if (MG.state.isMentor && !viewing && window.MentorFB && window.MentorFB.get) {
      // 1) notifications queue (fast pending list)
      try {
        const notifs = await window.MentorFB.get('mentor_notifications/' + (MG.MENTOR_MOBILE || '8929397949'));
        if (notifs && typeof notifs === 'object') {
          Object.keys(notifs).forEach(function(id) {
            const n = notifs[id];
            if (!n) return;
            payments.push({
              id: n.id || id,
              topicTitle: n.topicTitle || 'Session',
              trackName: n.trackName || '',
              amount: n.amount || 0,
              hours: n.hours || 1,
              utr: n.utr || '',
              status: n.status || 'pending',
              ts: n.ts || 0,
              preferredSlot: n.preferredSlot || '',
              topicId: n.topicId || '',
              _mobile: String(n.studentMobile || n.mobile || '').replace(/\D/g, '').slice(-10)
            });
          });
        }
      } catch (eN) { console.warn('notif load', eN); }

      // 2) index of all students
      let mobiles = [];
      try {
        const index = await window.MentorFB.get(MG.FB_INDEX);
        if (index && typeof index === 'object') mobiles = Object.keys(index);
      } catch (eI) {}
      try {
        if (!mobiles.length) {
          const all = await window.MentorFB.get(MG.FB_ROOT);
          if (all && typeof all === 'object') mobiles = Object.keys(all);
        }
      } catch (eR) {}
      // local fallbacks
      try {
        if (typeof MG.listStoredMobiles === 'function') {
          MG.listStoredMobiles().forEach(function(m){ if (mobiles.indexOf(m) < 0) mobiles.push(m); });
        }
      } catch (eL) {}

      for (var i = 0; i < mobiles.length; i++) {
        var m = String(mobiles[i] || '').replace(/\D/g, '').slice(-10);
        if (!m || m.length !== 10) continue;
        var list = await pullMobile(m);
        list.forEach(function(p){ payments.push(p); });
      }
    } else {
      const targetMobile = viewing || MG.state.mobile;
      payments = await pullMobile(targetMobile);
    }
  } catch (eAgg) {
    console.warn('history fb', eAgg);
  }

  // de-dupe by id+mobile — prefer confirmed/rejected over pending/pay_intent
  const byKey = {};
  payments.forEach(function(p) {
    if (!p || !p.id) return;
    const k = String(p.id) + '|' + String(p._mobile || p.studentMobile || p.mobile || '');
    const rank = function(x) {
      if (!x) return 0;
      if (x.status === 'confirmed') return 3;
      if (x.status === 'rejected') return 2;
      if (x.status === 'pending' || x.status === 'pay_intent') return 1;
      return 0;
    };
    if (!byKey[k] || rank(p) > rank(byKey[k]) || (rank(p) === rank(byKey[k]) && (p.ts || 0) > (byKey[k].ts || 0))) {
      byKey[k] = p;
    }
  });
  payments = Object.keys(byKey).map(function(k){ return byKey[k]; })
    .sort(function(a, b) { return (b.ts || 0) - (a.ts || 0); });

  async function appendSecureBookingQueue() {
    if (!MG.state.isMentor || viewing || !container || !window.MentorFB || !window.MentorFB.callSecure) return;
    const section = document.createElement('section');
    section.className = 'mt-5 pt-4 border-t border-slate-200 dark:border-slate-700';
    section.innerHTML = '<h3 class="font-bold text-sm mb-2">Secure Mentor 3.0 bookings</h3><p class="text-xs text-slate-500">Loading secure queue…</p>';
    container.appendChild(section);
    try {
      const queue = await window.MentorFB.callSecure('listPendingBookings', {});
      const rows = Object.keys(queue || {}).map(function(id) { return queue[id]; }).filter(Boolean);
      section.innerHTML = '<div class="flex items-center justify-between mb-2"><h3 class="font-bold text-sm">Secure Mentor 3.0 bookings</h3>' +
        '<button type="button" class="secure-booking-refresh text-xs underline">Refresh bookings</button></div>' + (rows.length ? rows.map(function(b) {
        const uid = MG.esc(String(b.uid || ''));
        const bid = MG.esc(String(b.id || ''));
        const paid = b.paymentStatus === 'paid' && (!b.paymentOrderId || b.paymentFinalizedAt);
        return '<article class="hist-card mb-2"><div class="font-semibold text-sm">' + MG.esc(b.topic || 'Session') + '</div>' +
          '<p class="text-xs text-slate-500">' + MG.esc(MG.TRACKS[b.track]?.name || b.track || '') + ' · +91 ' + MG.esc(b.mobile || '') + '</p>' +
          bookingDetail(b) +
          '<div class="flex gap-2 mt-2"><button class="secure-booking-approve px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs" ' + (paid ? '' : 'disabled title="Awaiting verified payment"') + ' data-uid="' + uid + '" data-bid="' + bid + '">' + (paid ? 'Approve booking' : 'Awaiting payment') + '</button>' +
          (!paid && b.paymentStatus !== 'refunded' ? '<button class="secure-booking-reconcile px-3 py-1.5 rounded-lg bg-brand-600 text-white text-xs" data-uid="' + uid + '" data-bid="' + bid + '">Reconcile captured payment</button>' : '') +
          '<button class="secure-booking-reject px-3 py-1.5 rounded-lg bg-slate-200 text-xs" data-uid="' + uid + '" data-bid="' + bid + '">Reject</button></div></article>';
      }).join('') : '<p class="text-xs text-slate-500">No secure bookings awaiting review.</p>');
      section.querySelector('.secure-booking-refresh').addEventListener('click', () => MG.openHistory());
      section.querySelectorAll('.secure-booking-reconcile').forEach(btn => btn.addEventListener('click', async () => {
        btn.disabled = true;
        try { if (await MG.reconcileAdminBooking(btn.dataset.uid, btn.dataset.bid)) await MG.openHistory(); }
        catch {} finally { btn.disabled = false; }
      }));
      section.querySelectorAll('.secure-booking-approve').forEach(function(btn) { btn.addEventListener('click', async function() {
        btn.disabled = true; try { await window.MentorFB.callSecure('approveBooking', { uid: btn.dataset.uid, bookingId: btn.dataset.bid }); MG.showToast('Secure booking approved'); await MG.openHistory(); }
        catch (e) { btn.disabled = false; MG.showToast(e.message || 'Approval failed'); }
      }); });
      section.querySelectorAll('.secure-booking-reject').forEach(function(btn) { btn.addEventListener('click', async function() {
        const reason = prompt('Optional rejection reason:') || ''; btn.disabled = true;
        try { await window.MentorFB.callSecure('rejectBooking', { uid: btn.dataset.uid, bookingId: btn.dataset.bid, reason: reason }); MG.showToast('Secure booking rejected'); await MG.openHistory(); }
        catch (e) { btn.disabled = false; MG.showToast(e.message || 'Rejection failed'); }
      }); });
    } catch (e) {
      section.innerHTML = '<h3 class="font-bold text-sm mb-2">Secure Mentor 3.0 bookings</h3><p class="text-xs text-amber-700">Secure queue unavailable: ' + MG.esc(e.message || 'Sign in with a verified administrator account and try again.') + '</p>';
    }
  }

  async function appendRefundReviewQueue() {
    if (!MG.SECURE_DATA_ENABLED || !MG.state.isMentor || viewing || !container || !window.MentorFB || !window.MentorFB.callSecure) return;
    const section = document.createElement('section');
    section.className = 'mt-5 pt-4 border-t border-slate-200 dark:border-slate-700';
    section.innerHTML = '<h3 class="font-bold text-sm mb-2">Refunds needing review</h3><p class="text-xs text-slate-500">Loading refund reviews…</p>';
    container.appendChild(section);
    try {
      const queue = await window.MentorFB.callSecure('listRefundReviews', {});
      const rows = Object.keys(queue || {}).map(function(id){ return Object.assign({ id: id }, queue[id] || {}); });
      if (!rows.length) { section.innerHTML = '<h3 class="font-bold text-sm mb-2">Refunds needing review</h3><p class="text-xs text-slate-500">No refund reviews are pending.</p>'; return; }
      section.innerHTML = '<h3 class="font-bold text-sm mb-1">Refunds needing review</h3><p class="text-[11px] text-slate-500 mb-2">Review access/payment state before closing an item.</p>' + rows.map(function(item) {
        return '<article class="hist-card mb-2"><p class="text-xs font-semibold">' + MG.esc(item.refundId || item.id) + '</p>' +
          '<p class="text-[11px] text-slate-500">Payment ' + MG.esc(item.paymentId || '') + ' · refund ₹' + (Number(item.amount || 0) / 100).toLocaleString('en-IN') + '</p>' +
          '<div class="flex flex-wrap gap-2 mt-2"><button class="refund-review-resolve px-2.5 py-1.5 rounded-lg bg-slate-200 text-xs" data-rid="' + MG.esc(item.id) + '" data-resolution="no_access_change">Close · no access change</button>' +
          '<button class="refund-review-resolve px-2.5 py-1.5 rounded-lg bg-amber-100 text-amber-900 text-xs" data-rid="' + MG.esc(item.id) + '" data-resolution="entitlement_reconciled">Mark access reconciled</button></div></article>';
      }).join('');
      section.querySelectorAll('.refund-review-resolve').forEach(function(btn) { btn.addEventListener('click', async function() {
        if (!confirm('Confirm the refund case and any required access change have been reviewed?')) return;
        btn.disabled = true;
        try {
          await window.MentorFB.callSecure('resolveRefundReview', { refundId: btn.dataset.rid, resolution: btn.dataset.resolution, note: 'Reviewed in Mentor workspace' });
          MG.showToast('Refund review closed'); await MG.openHistory();
        } catch (error) { btn.disabled = false; MG.showToast((error && error.message) || 'Could not close refund review.'); }
      }); });
    } catch (error) {
      section.innerHTML = '<h3 class="font-bold text-sm mb-2">Refunds needing review</h3><p class="text-xs text-amber-700">' + MG.esc(error.message || 'Could not load refund reviews.') + '</p>';
    }
  }

  async function appendSecureStudentBookings() {
    if (!MG.SECURE_DATA_ENABLED || MG.state.isMentor && !viewing || !container) return;
    const rows = Object.keys((MG.state.data && MG.state.data.secureBookings) || {}).map(function(id){
      return MG.state.data.secureBookings[id];
    }).filter(Boolean).sort(function(a,b){ return Number(b.createdAt || 0) - Number(a.createdAt || 0); });
    const sub = MG.state.data && MG.state.data.subscription;
    let plans = {};
    try { if (!viewing) plans = await window.MentorFB.callSecure('listAvailableSubscriptionPlans', {}); }
    catch (error) { console.warn('[Mentor] subscription plans unavailable', error && error.message); }
    if (!rows.length && !sub && !Object.keys(plans || {}).length) return;
    const section = document.createElement('section');
    section.className = 'mt-5 pt-4 border-t border-slate-200 dark:border-slate-700';
    const bookingRows = rows.map(function(b) {
      const state = b.paymentState || b.paymentStatus || 'unpaid';
      const needsCheck = !viewing && (['processing', 'verification_pending', 'support_required'].includes(state) ||
        (state === 'paid' && !b.paymentFinalizedAt));
      const payable = !viewing && ['pending', 'approved'].includes(b.status) && ['unpaid', 'payment_failed'].includes(state);
      return '<article class="hist-card mb-2"><div class="font-semibold text-sm">' + MG.esc(b.topic || 'Session') + '</div>' +
        '<p class="text-xs text-slate-500">' + MG.esc(MG.TRACKS[b.track]?.name || b.track || '') + ' · ' + MG.esc(MG.formatDate(b.createdAt)) + '</p>' +
        bookingDetail(b) + (payable || needsCheck ? '<button type="button" class="secure-booking-resume mt-2 px-3 py-1.5 rounded-lg bg-brand-600 text-white text-xs" data-booking="' +
          MG.esc(b.id) + '">' + (needsCheck ? 'Check payment status' : 'Resume payment') + '</button>' : '') + '</article>';
    }).join('');
    const active = sub && sub.status === 'active' && Number(sub.expiresAt) > Date.now();
    const subHtml = sub ? '<p class="text-xs mb-2">Subscription: <b>' + (active ? 'Active' : MG.esc(sub.status || 'inactive')) + '</b>' +
      (sub.expiresAt ? ' until ' + MG.esc(MG.formatDate(sub.expiresAt)) : '') + (sub.cancelAtPeriodEnd ? ' · renewal cancelled' : '') +
      (active && !sub.cancelAtPeriodEnd ? ' <button id="cancelSubscriptionRenewal" class="underline text-brand-600 ml-1">Cancel renewal</button>' : '') + '</p>' : '';
    const planHtml = Object.keys(plans || {}).map(function(planId) {
      const plan = plans[planId];
      return '<article class="hist-card mb-2"><div class="font-semibold text-sm">' + MG.esc(plan.name || planId) + '</div>' +
        '<p class="text-xs text-slate-500">' + Number(plan.durationDays || 0) + ' days · ₹' + (Number(plan.amountPaise || 0) / 100).toLocaleString('en-IN') + '</p>' +
        '<p class="text-[10px] text-slate-400">Access to ' + Number((plan.topicIds || []).length) + ' listed topics</p>' +
        '<button class="buy-subscription-plan mt-2 px-3 py-1.5 rounded-lg bg-brand-600 text-white text-xs font-semibold" data-plan="' + MG.esc(planId) + '">Buy or renew</button></article>';
    }).join('');
    section.innerHTML = '<h3 class="font-bold text-sm mb-2">Secure bookings and access</h3>' + subHtml + (bookingRows || (!plans || !Object.keys(plans).length ? '<p class="text-xs text-slate-500">No secure bookings yet.</p>' : '')) + planHtml;
    container.appendChild(section);
    section.querySelectorAll('.secure-booking-resume').forEach(button => button.addEventListener('click', async function() {
      const booking = rows.find(row => row.id === button.dataset.booking);
      if (!booking || button.disabled) return;
      const label = button.textContent;
      button.disabled = true;
      let result;
      try {
        result = await MG.launchSecureCheckout(booking.id, {
          reconcileOnly: booking.paymentStatus === 'paid' || ['processing', 'verification_pending', 'support_required'].includes(booking.paymentState),
          description: (MG.TRACKS[booking.track]?.name || booking.track) + ' · ' + MG.formatBookingDuration(booking.hours),
          amount: Number(booking.amount),
          onProgress(message) { button.textContent = message; }
        });
      } finally {
        button.disabled = false;
        button.textContent = result?.status === 'verification_pending' ? 'Check payment status' : label;
      }
    }));
    const cancelButton = section.querySelector('#cancelSubscriptionRenewal');
    if (cancelButton) cancelButton.addEventListener('click', async function() {
      cancelButton.disabled = true;
      try {
        await window.MentorFB.callSecure('cancelMySubscriptionRenewal', {});
        MG.state.data = await MG.loadUserDataAsync(MG.state.mobile);
        await MG.openHistory();
        MG.showToast('Renewal cancelled. Access continues through the paid expiry date.');
      } catch (error) { cancelButton.disabled = false; MG.showToast((error && error.message) || 'Could not cancel renewal.'); }
    });
    section.querySelectorAll('.buy-subscription-plan').forEach(function(button) { button.addEventListener('click', async function() {
      button.disabled = true;
      try { await MG.launchSecureSubscriptionCheckout(button.dataset.plan, Number(plans[button.dataset.plan].amountPaise) / 100); }
      finally { button.disabled = false; }
    }); });
  }

  if (!payments.length) {
    container.innerHTML = '<p class="text-center text-slate-400 py-10">' + (MG.t ? MG.t('noPayments') : 'No payments yet') +
      (MG.state.isMentor && !viewing ? ' (all students)' : '') + '.</p>';
    await appendSecureStudentBookings();
    await appendSecureBookingQueue();
    await appendRefundReviewQueue();
    return;
  }

  container.innerHTML = payments.map(function(p) {
    const targetMobile = p._mobile || p.studentMobile || p.mobile || MG.state.viewingAs || MG.state.mobile;
    const stInfo = statusLabel(p.status === 'confirmed' ? 'approved' : p.status);
    const statusClass = stInfo.c;
    let actionBtns = '';
    if (MG.state.isMentor && (p.status === 'pending' || p.status === 'pay_intent')) {
      actionBtns = '<div class="flex flex-wrap gap-1.5 mt-2">' +
        '<button class="approve-btn flex-1 min-w-[7rem] py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold" data-payid="' + p.id + '" data-mobile="' + targetMobile + '"><i class="fas fa-check mr-1"></i> Approve & Unlock</button>' +
        '<button class="reject-btn px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-slate-600 text-xs font-semibold" data-payid="' + p.id + '" data-mobile="' + targetMobile + '">Reject</button>' +
        '<button class="wa-remind-btn px-3 py-1.5 rounded-lg bg-green-100 text-green-800 text-xs font-semibold" data-payid="' + p.id + '" data-mobile="' + targetMobile + '"><i class="fab fa-whatsapp"></i></button></div>';
    } else if (MG.state.isMentor) {
      actionBtns = '<button class="wa-remind-btn mt-2 w-full py-1.5 rounded-lg bg-green-100 text-green-800 text-xs font-semibold" data-payid="' + p.id + '" data-mobile="' + targetMobile + '"><i class="fab fa-whatsapp mr-1"></i> WhatsApp remind</button>';
    }
    return '<div class="hist-card">' +
      '<div class="flex items-start justify-between gap-2"><div>' +
      '<p class="font-semibold text-sm">' + MG.esc(p.topicTitle || 'Session') + '</p>' +
      '<p class="text-xs text-slate-500 mt-0.5">' + (p.trackName ? MG.esc(p.trackName) + ' · ' : '') + MG.formatDate(p.ts) + ' · ' + (p.hours || 1) + ' Hr</p></div>' +
      '<div class="text-right shrink-0"><p class="font-bold text-brand-600">₹' + Number(p.amount || 0).toLocaleString('en-IN') + '</p>' +
      '<span class="text-[10px] px-1.5 py-0.5 rounded font-medium ' + statusClass + '">' + stInfo.t + '</span>' +
      (stInfo.n ? '<p class="text-[10px] text-slate-500 mt-0.5">' + stInfo.n + '</p>' : '') +
      '</div></div>' +
      '<p class="text-[11px] text-slate-500 mt-1">Mobile: +91 ' + MG.esc(String(targetMobile || '')) + '</p>' +
      '<p class="text-[11px] text-slate-400 mt-0.5 font-mono truncate">UTR: ' + MG.esc(p.utr || '') + '</p>' +
      (p.preferredSlot ? '<p class="text-[11px] text-slate-500 mt-0.5">Time pref: ' + MG.esc(p.preferredSlot) + '</p>' : '') +
      actionBtns + '</div>';
  }).join('');

  container.querySelectorAll('.approve-btn').forEach(function(btn) {
    btn.addEventListener('click', function() { MG.approvePayment(btn.dataset.payid, btn.dataset.mobile); });
  });
  container.querySelectorAll('.reject-btn').forEach(function(btn) {
    btn.addEventListener('click', function() { MG.rejectPayment(btn.dataset.payid, btn.dataset.mobile); });
  });
  container.querySelectorAll('.wa-remind-btn').forEach(function(btn) {
    btn.addEventListener('click', function() { MG.copyWhatsAppReminder(btn.dataset.payid, btn.dataset.mobile); });
  });
  await appendSecureStudentBookings();
  await appendSecureBookingQueue();
  await appendRefundReviewQueue();
}

MG.exportCsv = function() {
  const payments = MG.state.data.payments || [];
  const bookings = Object.values(MG.state.data.secureBookings || {});
  if (!payments.length && !bookings.length) {
    MG.showToast('No data to export');
    return;
  }
  const field = value => {
    const text = String(value ?? '');
    const safe = /^[\s]*[=+@-]/.test(text) ? "'" + text : text;
    return '"' + safe.replace(/"/g, '""') + '"';
  };
  const rows = [
    ['Date', 'Track', 'Topic', 'Focus', 'Hours', 'Rate', 'Amount', 'Reference', 'Payment', 'Booking', 'Booking reference'],
    ...payments.map(p => [MG.formatDate(p.ts), p.trackName, p.topicTitle, p.focusTopic, p.hours, p.hourlyRate, p.amount, p.utr, p.status, '', '']),
    ...bookings.map(b => [MG.formatDate(b.createdAt), MG.TRACKS[b.track]?.name || b.track, b.topic, '', b.hours, b.hourlyRate,
      b.amount, b.paymentId, MG.bookingPaymentLabel(b), b.status, b.id])
  ];
  const blob = new Blob([rows.map(row => row.map(field).join(',')).join('\r\n')], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `guidance_payments_${MG.state.mobile}.csv`;
  a.click();
  MG.showToast('CSV downloaded');
}

// ========== Mentor Mode (OTP Protected) ==========
MG.generateOTP = function() {
  return String(Math.floor(100000 + Math.random() * 900000)); // 6-digit
}

MG.requestMentorOTP = async function() {
  if (String(MG.state.mobile || '') !== MG.MENTOR_MOBILE) {
    MG.showToast('Mentor mode only for admin +91 ' + MG.MENTOR_MOBILE);
    return;
  }
  if (await MG.verifiedFirebaseSession(MG.MENTOR_MOBILE, true)) {
    MG.enableMentorMode();
    MG.showToast('Mentor unlocked');
    return;
  }
  // Show OTP panel immediately so user always has an input UI
  try {
    var modal = document.getElementById('pinModal');
    if (modal) {
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      modal.style.zIndex = '9999';
    }
    var status = document.getElementById('mentorOtpStatus');
    if (status) status.textContent = 'Preparing secure OTP… complete captcha if shown, then wait for SMS.';
    var pin = document.getElementById('mentorPinInput');
    if (pin) { pin.value = ''; pin.placeholder = 'Enter 6-digit OTP'; }
  } catch (e) {}

  try {
    for (let w = 0; w < 30 && !(window.MentorFB && (window.MentorFB.sendOtp || window.MentorFB.sendPhoneOtp)); w++) {
      await new Promise(r => setTimeout(r, 100));
    }
    if (!window.MentorFB || !(window.MentorFB.sendOtp || window.MentorFB.sendPhoneOtp)) {
      MG.showToast('Firebase not ready — close Mentor and open again');
      var st = document.getElementById('mentorOtpStatus');
      if (st) st.textContent = 'Firebase not ready. Close and reopen Mentor, then try again.';
      return;
    }
    MG.showToast('Sending OTP SMS to +91 ' + MG.MENTOR_MOBILE + '…');
    var st2 = document.getElementById('mentorOtpStatus');
    if (st2) st2.textContent = 'Sending SMS… If a captcha appears below, complete it. OTP will arrive on +91 ' + MG.MENTOR_MOBILE;
    const send = window.MentorFB.sendOtp || window.MentorFB.sendPhoneOtp;
    await send.call(window.MentorFB, MG.MENTOR_MOBILE);
    window._mentorUnlockOtpPending = true;
    if (st2) st2.textContent = 'OTP sent. Enter the 6-digit code from SMS.';
    MG.showToast('OTP sent by SMS to +91 ' + MG.MENTOR_MOBILE);
    try { document.getElementById('mentorPinInput')?.focus(); } catch (e) {}
  } catch (e) {
    var msg = MG.phoneAuthMessage(e, 'Could not send the Mentor OTP. Try again.');
    MG.showToast(msg);
    var st3 = document.getElementById('mentorOtpStatus');
    if (st3) st3.textContent = msg + ' — try again in a few seconds.';
  }
}

MG.verifyMentorOTP = async function() {
  const entered = (MG.$('#mentorPinInput').value || '').trim();
  if (!/^[0-9]{6}$/.test(entered)) {
    MG.showToast('Enter the 6-digit OTP from SMS');
    return;
  }
  try {
    if (!window.MentorFB || !(window.MentorFB.confirmOtp || window.MentorFB.verifyPhoneOtp)) {
      MG.showToast('Firebase not ready');
      return;
    }
    const conf = window.MentorFB.confirmOtp || window.MentorFB.verifyPhoneOtp;
    const user = await conf.call(window.MentorFB, entered);
    if (MG.firebasePhone(user) !== MG.MENTOR_MOBILE || !await MG.verifiedFirebaseSession(MG.MENTOR_MOBILE)) {
      throw Object.assign(new Error('Mentor account changed'), { code: 'mentor/account-changed' });
    }
    MG.$('#mentorPinInput').value = '';
    window._mentorUnlockOtpPending = false;
    try { localStorage.removeItem(MG.OTP_STORAGE_KEY); } catch (e) {}
    MG.$('#pinModal').classList.add('hidden');
    MG.$('#pinModal').classList.remove('flex');
    MG.enableMentorMode();
  } catch (e) {
    MG.showToast(MG.phoneAuthMessage(e, 'Could not verify the Mentor OTP. Request a new code.'));
  }
}


MG.mentorModeDeviceKey = function(mob) {
  return MG.MENTOR_MODE_DEVICE_KEY + String(mob || MG.MENTOR_MOBILE);
}

MG.rememberMentorModeOnDevice = function(mob) {
  try {
    var payload = {
      mobile: String(mob || MG.MENTOR_MOBILE),
      at: Date.now(),
      expires: Date.now() + MG.MENTOR_MODE_DEVICE_TTL_MS
    };
    localStorage.setItem(MG.mentorModeDeviceKey(mob), JSON.stringify(payload));
    // Also mirror on parent Man Power origin when embedded (same device)
    try {
      if (window.parent && window.parent !== window && window.parent.localStorage) {
        window.parent.localStorage.setItem(MG.mentorModeDeviceKey(mob), JSON.stringify(payload));
      }
    } catch (e2) {}
  } catch (e) {}
}

MG.isMentorModeRememberedOnDevice = function(mob) {
  mob = String(mob || '');
  if (mob !== MG.MENTOR_MOBILE) return false;
  function read(store) {
    try {
      var raw = store.getItem(MG.mentorModeDeviceKey(mob));
      if (!raw) return false;
      var o = JSON.parse(raw);
      if (!o || String(o.mobile) !== mob) return false;
      if (o.expires && Date.now() > o.expires) {
        try { store.removeItem(MG.mentorModeDeviceKey(mob)); } catch (e) {}
        return false;
      }
      return true;
    } catch (e) { return false; }
  }
  if (read(localStorage)) return true;
  try {
    if (window.parent && window.parent !== window && window.parent.localStorage) {
      if (read(window.parent.localStorage)) {
        // copy into iframe storage for next time
        MG.rememberMentorModeOnDevice(mob);
        return true;
      }
    }
  } catch (e) {}
  return false;
}

MG.clearMentorModeOnDevice = function(mob) {
  try { localStorage.removeItem(MG.mentorModeDeviceKey(mob || MG.MENTOR_MOBILE)); } catch (e) {}
  try {
    if (window.parent && window.parent !== window && window.parent.localStorage) {
      window.parent.localStorage.removeItem(MG.mentorModeDeviceKey(mob || MG.MENTOR_MOBILE));
    }
  } catch (e) {}
}

MG.enableMentorMode = function(opts) {
  opts = opts || {};
  MG.state.isMentor = true;
  MG.rememberMentorModeOnDevice(MG.state.mobile || MG.MENTOR_MOBILE);
  try {
    var pb = document.getElementById('pricingAdminBtn');
    if (pb && String(MG.state.mobile) === MG.MENTOR_MOBILE) {
      pb.classList.remove('hidden');
      pb.style.display = 'flex';
      pb.style.visibility = 'visible';
    }
  } catch (e) {}
  try {
    MG.$('#mentorBadge').classList.remove('hidden');
    MG.$('#mentorStudentBar').classList.remove('hidden');
  } catch (e) {}
  if (!MG.SECURE_DATA_ENABLED) {
    try { MG.refreshStudentList(); } catch {}
    try { MG.renderCatalog(); } catch {}
    try { MG.startMentorNotificationListen(); } catch {}
    MG.refreshSessionBadge?.();
  }
  if (!opts.silent) MG.showToast('Mentor mode enabled · remembered on this device');
}

MG.refreshStudentList = async function() {
  const sel = MG.$('#studentSelect');
  if (!sel) return;
  sel.innerHTML = '<option value="">' + (MG.t ? MG.t('loadingStudents') : 'Loading students…') + '</option>';
  const mobiles = await MG.getAllStudentMobilesAsync();
  async function labelFor(m) {
    var name = '';
    try {
      var p = (typeof MG.getProfile === 'function') ? MG.getProfile(m) : null;
      if (p && (p.name || p.fullName)) name = String(p.name || p.fullName).trim();
    } catch (e0) {}
    if (!name) {
      try {
        var ud = await MG.loadUserDataAsync(m);
        if (ud && ud.profile && (ud.profile.name || ud.profile.fullName)) {
          name = String(ud.profile.name || ud.profile.fullName).trim();
        }
      } catch (e1) {}
    }
    if (name) return name + ' · +91 ' + m;
    return '+91 ' + m;
  }
  var opts = ['<option value="">' + (MG.t ? MG.t('myOwnView') : '— My own view (Mentor) —') + '</option>'];
  for (var i = 0; i < mobiles.length; i++) {
    var m = mobiles[i];
    var lab = await labelFor(m);
    opts.push('<option value="' + m + '">' + String(lab).replace(/</g, '&lt;') + '</option>');
  }
  sel.innerHTML = opts.join('');
  if (MG.state.viewingAs) sel.value = MG.state.viewingAs;
  const st = window._mentorFbStatus || {};
  if (mobiles.length) {
    MG.showToast(mobiles.length + ' student(s) found');
  } else if (st.error) {
    var msg = String(st.error || '');
    if (/permission|denied/i.test(msg)) {
      MG.showToast('Student list needs Phone OTP login as +91 8929397949 (anonymous auth cannot read index)');
    } else {
      MG.showToast('Firebase: ' + msg + ' — check rules + Phone auth');
    }
  } else {
    MG.showToast('No students yet. After a student pays, tap Refresh List.');
  }
}

MG.switchStudent = async function(mob) {
  MG.state.viewingAs = mob || null;
  const target = MG.state.viewingAs || MG.state.mobile;
  MG.state.data = await MG.loadUserDataAsync(target);
  MG.startRealtimeFor(target);
  (function(){
    var el = MG.$('#mobileDisplay');
    if (!el) return;
    var suffix = MG.state.viewingAs ? ' (viewing)' : '';
    var name = '';
    try {
      var p = (MG.state.data && MG.state.data.profile) || (typeof MG.getProfile === 'function' ? MG.getProfile(target) : null) || {};
      name = String(p.name || p.fullName || '').trim();
    } catch (eN) {}
    var primary = name ? (name + suffix) : ('+91 ' + target + suffix);
    var tip = name ? (name + ' · +91 ' + target + suffix) : ('+91 ' + target + suffix);
    el.textContent = primary;
    el.title = tip;
    var el2 = document.getElementById('mobileDisplayMobile');
    if (el2) { el2.textContent = name ? (name + suffix) : (target.slice(0,2)+'••'+target.slice(-4)+suffix); el2.title = tip; }
  })();
  if (MG.state.currentTopicId) {
    if (MG.state.data.unlocked[MG.state.currentTopicId] || MG.state.isMentor) {
      MG.openWorkspace(MG.state.currentTopicId);
    } else {
      MG.backToCatalog();
    }
  } else {
    MG.renderCatalog();
  }
}


MG.copyWhatsAppReminder = function(paymentId, studentMobile) {
  studentMobile = String(studentMobile || '').replace(/\D/g, '').slice(-10);
  var userData = MG.loadUserData(studentMobile);
  var pay = (userData.payments || []).find(function(p){ return p && p.id === paymentId; });
  if (!pay) {
    try {
      if (MG.state && MG.state.data && String(MG.state.data.mobile || '') === studentMobile) {
        userData = MG.state.data;
        pay = (userData.payments || []).find(function(p){ return p && p.id === paymentId; });
      }
    } catch (e) {}
  }
  if (!pay) { MG.showToast('Payment details not loaded — open history once'); return; }
  var text =
    'Namaste! Mentor (VKS Tech) here.\n' +
    'Regarding your session claim:\n' +
    'Track: ' + (pay.trackName || '') + '\n' +
    'Focus: ' + (pay.focusTopic || pay.topicTitle || '') + '\n' +
    'Hours: ' + pay.hours + ' · Amount: ₹' + pay.amount + '\n' +
    'UTR: ' + (pay.utr || '') + '\n' +
    'Preferred time: ' + (pay.preferredSlot || 'to confirm') + '\n' +
    'Status: ' + pay.status + '\n\n' +
    (pay.status === 'pending'
      ? 'Please confirm payment details or reply with correct UTR.'
      : 'Please confirm a convenient slot this week for our 1:1.');
  var url = 'https://wa.me/91' + studentMobile + '?text=' + encodeURIComponent(text);
  window.open(url, '_blank');
}

MG.rejectPayment = async function(paymentId, studentMobile) {
  if (!MG.state.isMentor) return;
  if (!confirm('Reject this payment claim for +91' + studentMobile + '?')) return;
  studentMobile = String(studentMobile || '').replace(/\D/g, '').slice(-10);
  paymentId = String(paymentId || '');
  if (MG.isSecureDataEnabled && MG.isSecureDataEnabled()) {
    try {
      await window.MentorFB.callSecure('rejectLegacyPayment', { mobile: studentMobile, paymentId: paymentId, reason: 'Rejected by mentor' });
      if ((MG.state.viewingAs || MG.state.mobile) === studentMobile) await MG.loadUserDataAsync(studentMobile);
      await MG.openHistory();
      MG.showToast('Payment claim rejected');
    } catch (error) { MG.showToast((error && error.message) || 'Secure rejection failed.'); }
    return;
  }
  var userData = await MG.loadUserDataAsync(studentMobile);
  var pay = (userData.payments || []).find(function(p){ return p && p.id === paymentId; });
  // Recover from notification queue if student node missing
  if (!pay && window.MentorFB && window.MentorFB.get) {
    try {
      var notifs = await window.MentorFB.get('mentor_notifications/' + (MG.MENTOR_MOBILE || '8929397949'));
      var n = notifs && (notifs[paymentId] || null);
      if (n) {
        pay = {
          id: n.id || paymentId,
          topicId: n.topicId || '',
          topicTitle: n.topicTitle || 'Session',
          trackName: n.trackName || '',
          amount: n.amount || 0,
          hours: n.hours || 1,
          utr: n.utr || '',
          status: 'pending',
          mobile: studentMobile,
          studentMobile: studentMobile,
          preferredSlot: n.preferredSlot || '',
          ts: n.ts || Date.now()
        };
        userData.payments = userData.payments || [];
        userData.payments.unshift(pay);
      }
    } catch (eR) {}
  }
  if (!pay) { MG.showToast('Payment not found — refresh history'); return; }
  pay.status = 'rejected';
  await MG.saveUserData(studentMobile, userData);
  try {
    if (window.MentorFB && window.MentorFB.set) {
      await window.MentorFB.set('mentor_notifications/' + (MG.MENTOR_MOBILE || '8929397949') + '/' + paymentId, null);
    }
  } catch (e) {}
  await MG.openHistory();
  MG.showToast('Payment rejected');
};

// Mentor approves a pending payment → unlocks the topic
MG.approvePayment = async function(paymentId, studentMobile) {
  if (!MG.state.isMentor) return;
  studentMobile = String(studentMobile || '').replace(/\D/g, '').slice(-10);
  paymentId = String(paymentId || '');
  if (!studentMobile || !paymentId) {
    MG.showToast('Missing student mobile or payment id');
    return;
  }
  if (MG.isSecureDataEnabled && MG.isSecureDataEnabled()) {
    try {
      await window.MentorFB.callSecure('approveLegacyPayment', { mobile: studentMobile, paymentId: paymentId, evidenceNote: 'Reviewed by mentor' });
      if ((MG.state.viewingAs || MG.state.mobile) === studentMobile) {
        MG.state.data = await MG.loadUserDataAsync(studentMobile);
      }
      try { MG.renderCatalog(); } catch (eSecureRender) {}
      await MG.openHistory();
      MG.showToast('Legacy payment approved through the secure service');
    } catch (error) { MG.showToast((error && error.message) || 'Secure approval failed.'); }
    return;
  }
  var userData = await MG.loadUserDataAsync(studentMobile);
  var pay = (userData.payments || []).find(function(p){ return p && p.id === paymentId; });

  // Fallback 1: dedicated payments mirror
  if (!pay && window.MentorFB && window.MentorFB.get) {
    try {
      var pays = await window.MentorFB.get('mentor_payments/' + studentMobile);
      if (Array.isArray(pays)) {
        pay = pays.find(function(p){ return p && p.id === paymentId; });
        if (pay) {
          userData.payments = pays;
        }
      }
    } catch (e1) {}
  }

  // Fallback 2: rebuild from mentor_notifications (UI already showed this)
  if (!pay && window.MentorFB && window.MentorFB.get) {
    try {
      var notifs2 = await window.MentorFB.get('mentor_notifications/' + (MG.MENTOR_MOBILE || '8929397949'));
      var n2 = notifs2 && (notifs2[paymentId] || null);
      if (n2) {
        pay = {
          id: n2.id || paymentId,
          topicId: n2.topicId || '',
          topicTitle: n2.topicTitle || 'Session',
          trackId: n2.trackId || '',
          trackName: n2.trackName || '',
          amount: n2.amount || 0,
          hours: n2.hours || 1,
          utr: n2.utr || '',
          status: 'pending',
          mobile: studentMobile,
          studentMobile: studentMobile,
          preferredSlot: n2.preferredSlot || '',
          focusTopic: n2.focusTopic || '',
          ts: n2.ts || Date.now()
        };
        userData.payments = userData.payments || [];
        userData.payments.unshift(pay);
      }
    } catch (e2) {}
  }

  if (!pay) {
    MG.showToast('Payment not found on Firebase — ask student to open app once');
    return;
  }

  pay.status = 'confirmed';
  userData.unlocked = userData.unlocked || {};
  if (pay.topicId) userData.unlocked[pay.topicId] = true;
  // Also unlock by track so workspace opens
  if (pay.trackId) userData.unlocked[pay.trackId] = true;

  var saved = await MG.saveUserData(studentMobile, userData);
  if (saved === false) {
    MG.showToast('Approved locally but Firebase write failed — check rules / re-login OTP');
  }

  try {
    if (window.MentorFB && window.MentorFB.set) {
      await window.MentorFB.set('mentor_notifications/' + (MG.MENTOR_MOBILE || '8929397949') + '/' + paymentId, null);
      await window.MentorFB.set(MG.FB_INDEX + '/' + studentMobile + '/lastPayment', {
        id: pay.id, status: 'confirmed', amount: pay.amount, ts: Date.now(), topicTitle: pay.topicTitle || ''
      });
    }
  } catch (e) {}

  if ((MG.state.viewingAs || MG.state.mobile) === studentMobile) {
    MG.state.data = userData;
  }
  try { MG.renderCatalog(); } catch (e) {}
  await MG.openHistory();
  MG.showToast('Payment approved & topic unlocked for +91' + studentMobile);
};



// ========== Mentor payment notifications ==========
MG.pulseMentorPaymentBadge = function() {
  try {
    var btn = document.getElementById('paymentHistoryBtn');
    if (!btn) return;
    btn.classList.add('ring-2', 'ring-amber-400');
    var dot = document.getElementById('mentorPayDot');
    if (!dot) {
      dot = document.createElement('span');
      dot.id = 'mentorPayDot';
      dot.className = 'absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-amber-500';
      btn.style.position = 'relative';
      btn.appendChild(dot);
    }
    dot.classList.remove('hidden');
  } catch (e) {}
};

MG.startMentorNotificationListen = function() {
  if (!window.MentorFB || typeof window.MentorFB.listen !== 'function') return;
  var m = MG.MENTOR_MOBILE || '8929397949';
  try {
    if (MG._notifUnsub) MG._notifUnsub();
  } catch (e) {}
  try {
    MG._notifUnsub = window.MentorFB.listen('mentor_notifications/' + m, function(val) {
      if (!val || typeof val !== 'object') return;
      var pending = Object.keys(val).filter(function(k){ return val[k] && val[k].read === false; });
      if (!pending.length) return;
      if (!MG.state.isMentor) return;
      MG.pulseMentorPaymentBadge();
      var last = val[pending[pending.length - 1]];
      if (last && last.studentMobile) {
        var kind = (last.type === 'pay_clicked' || last.status === 'pay_intent' || last.source === 'pay_clicked')
          ? 'Student tapped Pay' : 'Payment pending';
        MG.showToast(kind + ' · +91' + last.studentMobile + ' · ₹' + (last.amount || '') + ' — Approve in Payments', 6000);
      }
    });
  } catch (e2) { console.warn('[notif]', e2); }
};


})(window.MG = window.MG || {});
