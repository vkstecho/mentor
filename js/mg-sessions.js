/* Booking-specific session coordination, separate from the topic workspace. */
(function (MG) {
'use strict';
const ist = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Kolkata' });
const platforms = { google_meet: 'Google Meet', microsoft_teams: 'Microsoft Teams', zoom: 'Zoom' };
let panel, content, status, dashboard, tab = 'bookings', activeId = '', seenByActor, scope;
let selectedGroup = '';
const el = (tag, value, classes) => {
  const node = document.createElement(tag);
  if (value != null) node.textContent = value;
  if (classes) node.className = classes;
  return node;
};
const copy = (node, value) => {
  if (window.MentorLocale) node.replaceChildren(window.MentorLocale.label(value));
  else node.textContent = value;
  return node;
};
const local = value => MG.launchText?.(value) || value;
const localeEl = (tag, label, classes) => copy(el(tag, null, classes), label);
const pad = 'px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-600 text-sm';
const cardClass = 'rounded-xl border border-slate-200 dark:border-slate-700 p-4 mb-3 space-y-2';
const money = value => '₹' + Number(value || 0).toLocaleString('en-IN');
MG.formatSessionIst = value => value ? ist.format(new Date(value)) + ' IST' : 'Awaiting schedule';
MG.sessionStartUtc = (date, time) => Date.parse(date + 'T' + time + ':00+05:30');
const trackLabel = row => local(MG.TRACKS?.[row.track]?.name || row.track || 'Guidance');

async function identity() {
  if (MG.state.viewingAs || !window.MentorFB?.waitForAuth) return null;
  const user = await window.MentorFB.waitForAuth();
  if (!user || user.isAnonymous) return null;
  let admin = MG.state.isMentor === true;
  if (!admin) admin = (await user.getIdTokenResult()).claims.admin === true;
  return { uid: user.uid, admin };
}

function call(name, payload) {
  if (!scope) throw new Error('Verify your identity to view sessions.');
  return window.MentorFB.callSecure(name, payload || {}, scope.uid);
}
const params = row => ({ bookingId: row.id, ...(scope.admin ? { asAdmin: true, uid: row.uid } : {}) });

function announce(message) {
  copy(status, message);
}

function action(host, label, handler, classes = pad) {
  const button = copy(el('button', null, classes), label);
  button.type = 'button';
  button.addEventListener('click', async () => {
    button.disabled = true;
    try {
      announce('');
      await handler();
    } catch (error) {
      announce(error?.code === 'functions/permission-denied' ? 'This action requires the booking owner or a Mentor.'
        : error?.code?.startsWith('functions/') && error.message ? error.message : 'The action could not complete. Refresh and try again.');
    } finally {
      button.disabled = false;
    }
  });
  host.appendChild(button);
  return button;
}

function contact(row) {
  const phone = scope.admin ? '91' + row.mobile : MG.WHATSAPP_NUMBER;
  if (!/^91[6-9]\d{9}$/.test(String(phone || ''))) throw new Error('No verified contact number');
  const message = (scope.admin ? 'Hello, I am the Mentor. Let’s coordinate booking ' : 'Hello Mentor, please help schedule booking ') +
    row.id + ' for ' + trackLabel(row) + ' (' + MG.formatBookingDuration(row.hours) + ').';
  window.open('https://wa.me/' + phone + '?text=' + encodeURIComponent(message), '_blank', 'noopener,noreferrer');
}

function field(form, label, tag, name, value, type) {
  const wrapper = copy(el('label', null, 'block text-sm'), label);
  const input = el(tag, null, 'block w-full mt-1 bg-transparent ' + pad);
  input.name = name;
  if (type) input.type = type;
  if (value != null) input.value = value;
  wrapper.appendChild(input);
  form.appendChild(wrapper);
  return input;
}

function renderSchedule(card, row) {
  const details = el('details', null, 'mt-2');
  const pending = row.status === 'pending';
  if (MG.workspaceUi && pending) details.open = true;
  details.appendChild(el('summary', MG.workspaceUi && pending ? 'Confirm selected appointment'
    : row.session?.meetingLink ? 'Update meeting link' : 'Add meeting link', 'cursor-pointer font-semibold text-sm'));
  const form = el('form', null, 'space-y-2 mt-2');
  const fixed = row.appointment?.status === 'booked' ? row.appointment : row.session;
  const slotHost = el('div');
  let picker;
  if (fixed?.startsAt) {
    form.appendChild(el('p', MG.formatAppointment(fixed.startsAt, fixed.endsAt), 'font-semibold text-sm'));
  } else {
    form.appendChild(slotHost);
    picker = MG.createAppointmentPicker(slotHost, () => Number(row.hours), { bookingId: row.id });
    details.addEventListener('toggle', () => { if (details.open) picker.refresh(); });
  }
  const platform = field(form, 'Meeting platform', 'select', 'platform');
  Object.entries(platforms).forEach(([id, text]) => {
    const option = el('option', text);
    option.value = id;
    platform.appendChild(option);
  });
  platform.value = row.session?.platform || 'google_meet';
  const link = field(form, MG.workspaceUi && pending && fixed ? 'Meeting link (optional)' : 'Existing meeting link', 'input', 'link', row.session?.meetingLink || '', 'url');
  link.maxLength = 1024;
  const notes = field(form, 'Mentor notes visible to student', 'textarea', 'notes', row.session?.notes || row.mentorNotes || '');
  notes.maxLength = 700;
  action(form, pending ? (MG.workspaceUi ? 'Approve & Send Confirmation' : 'Approve & save meeting link') : 'Save meeting link', async () => {
    const startsAt = picker?.getSelection();
    if (MG.workspaceUi && pending && fixed?.startsAt && !link.value) {
      await call('approveBooking', { uid: row.uid, bookingId: row.id, notes:notes.value });
      await openPanel('bookings', row.id);
      announce('Appointment confirmed. The meeting link is pending.');
      return;
    }
    if ((!fixed?.startsAt && !startsAt) || !link.value) { announce('Choose an available time and enter the meeting link.'); return; }
    await call('manageBookingSession', { ...params(row), operation: 'schedule', ...(startsAt ? { startsAt } : {}),
      platform: platform.value, meetingLink: link.value, notes: notes.value });
    await openPanel('bookings', row.id);
    announce('Session scheduled. The student can see the confirmation.');
  }, MG.workspaceUi ? 'mw-button mw-primary' : pad);
  link.required = !(MG.workspaceUi && pending && fixed);
  form.addEventListener('submit', event => event.preventDefault());
  details.appendChild(form);
  card.appendChild(details);
}

function renderRescheduling(card, row) {
  const proposal = row.appointment?.proposal;
  if (proposal) {
    card.appendChild(el('p', 'Replacement proposed · ' + MG.formatAppointment(proposal.startsAt, proposal.endsAt), 'font-semibold text-sm'));
    if (scope.admin) action(card, 'Withdraw proposal', async () => {
      await call('manageBookingSession', { ...params(row), operation: 'withdraw', proposalId: proposal.id });
      await openPanel('bookings', row.id);
    });
    else for (const response of ['accept', 'decline']) {
      action(card, response === 'accept' ? 'Accept replacement' : 'Decline replacement', async () => {
        await call('respondToAppointmentProposal', { ...params(row), proposalId: proposal.id, response });
        await openPanel('bookings', row.id);
        announce(response === 'accept' ? 'Appointment updated. The Mentor can add the meeting link.' : 'Replacement declined. Your original booking is unchanged.');
      });
    }
  } else if (scope.admin) {
    const details = el('details', null, 'mt-2');
    const slots = el('div');
    details.append(localeEl('summary', 'Request rescheduling', 'cursor-pointer font-semibold text-sm'), slots);
    const picker = MG.createAppointmentPicker(slots, () => Number(row.hours), { bookingId: row.id });
    details.addEventListener('toggle', () => { if (details.open) picker.refresh(); });
    action(details, 'Propose replacement', async () => {
      const startsAt = picker.getSelection();
      if (!startsAt) { announce('Select an available replacement time.'); return; }
      await call('manageBookingSession', { ...params(row), operation: 'propose', startsAt });
      await openPanel('bookings', row.id);
      announce('Replacement reserved for student confirmation.');
    });
    card.appendChild(details);
  }
  const history = row.appointment?.history || [];
  if (history.length) {
    const details = el('details');
    details.appendChild(localeEl('summary', 'Appointment history', 'cursor-pointer font-semibold text-sm'));
    history.forEach(entry => details.appendChild(el('p',
      (entry.from ? MG.formatAppointment(entry.from, entry.fromEnd) + ' → ' : '') + MG.formatAppointment(entry.to, entry.toEnd) +
      ' · ' + (entry.response === 'accept' ? 'Accepted' : 'Declined'), 'text-sm')));
    card.appendChild(details);
  }
}

async function conversation(host, row) {
  host.replaceChildren(localeEl('h4', 'Booking chat', 'font-semibold'));
  const messages = await call('getBookingConversation', params(row));
  if (!messages.length) host.appendChild(localeEl('p', 'No messages yet. Coordinate a suitable time here.', 'text-sm'));
  const list = el('ul', null, 'space-y-2 max-h-64 overflow-y-auto');
  messages.forEach(message => {
    const item = el('li', null, 'rounded-lg bg-slate-100 dark:bg-slate-800 p-2');
    item.append(el('strong', (message.sender === 'mentor' ? 'Mentor' : 'Student') + ' · ' + MG.formatSessionIst(message.at), 'text-xs'),
      el('p', message.body, 'whitespace-pre-wrap break-words text-sm'));
    list.appendChild(item);
  });
  host.appendChild(list);
  if (row.session?.status === 'completed') return;
  const box = field(host, 'Message about this booking', 'textarea', 'message');
  box.maxLength = 1000;
  action(host, 'Send message', async () => {
    if (!box.value.trim()) return;
    await call('sendBookingMessage', { ...params(row), body: box.value });
    await conversation(host, row);
  });
}

const outcomeText = {
  awaiting_outcome: 'Past appointment · awaiting outcome', needs_review: 'Outcome needs review',
  pending_approval: 'Awaiting Mentor approval', confirmed_unscheduled: 'Awaiting a confirmed time',
  confirmed_awaiting_link: 'Awaiting meeting link', confirmed_ready: 'Meeting link available',
  rescheduling: 'Rescheduling requested', in_progress:'Scheduled time in progress'
};

function category(row) {
  const lifecycle = row.lifecycle;
  if (lifecycle === 'refunded' || lifecycle === 'cancelled' || row.status === 'rejected' || row.paymentStatus === 'refunded') return 'closed';
  if (lifecycle === 'completed' || row.session?.status === 'completed') return 'completed';
  if (['awaiting_outcome', 'needs_review', 'rescheduling', 'confirmed_unscheduled'].includes(lifecycle)) return 'outcome';
  if (lifecycle === 'pending_payment' || row.paymentStatus !== 'paid' || !row.paymentFinalizedAt) return 'payment';
  if (lifecycle === 'pending_approval' || row.status === 'pending') return 'approval';
  return 'upcoming';
}

async function learningResources(host, row) {
  const items = await call('listBookingResources', params(row));
  host.replaceChildren(localeEl('h4', 'Learning resources', 'font-semibold'));
  if (!items.length) host.appendChild(localeEl('p', 'The Mentor has not shared resources for this booking yet.', 'text-sm'));
  for (const item of items) {
    let url;
    try { url = new URL(item.url); } catch { continue; }
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) continue;
    const entry = el('div', null, 'rounded-lg border p-2');
    const link = el('a', item.title, 'underline break-words');
    link.href = url.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    entry.append(link, el('p', item.kind, 'text-xs'));
    if (item.note) entry.appendChild(el('p', item.note, 'text-sm whitespace-pre-wrap break-words'));
    host.appendChild(entry);
  }
  if (!scope.admin) return;

  const form = el('form', null, 'space-y-2 border-t pt-2');
  const title = field(form, 'Resource title', 'input', 'resource-title', '', 'text');
  title.maxLength = 120;
  const url = field(form, 'HTTPS link', 'input', 'resource-url', '', 'url');
  const kind = field(form, 'Resource type', 'select', 'resource-kind');
  for (const value of ['video', 'recording', 'document', 'link']) {
    const option = el('option', value);
    option.value = value;
    kind.appendChild(option);
  }
  const note = field(form, 'Note (optional)', 'textarea', 'resource-note');
  note.maxLength = 700;
  const resourceId = crypto.randomUUID();
  form.appendChild(localeEl('p', 'Share only resources and recordings you have permission to share.', 'text-xs'));
  action(form, 'Publish resource', async () => {
    await call('publishBookingResource', { ...params(row), resourceId, title:title.value.trim(), url:url.value.trim(),
      kind:kind.value, note:note.value.trim() });
    await learningResources(host, row);
    announce('Resource shared with the student.');
  });
  form.addEventListener('submit', event => event.preventDefault());
  host.appendChild(form);
}

function renderOutcome(host, row) {
  host.replaceChildren(el('h4', 'Record the actual session outcome', 'font-semibold'));
  const notes = field(host, 'Outcome notes (optional)', 'textarea', 'outcome-notes');
  notes.maxLength = 700;
  action(host, 'Confirm delivered session', async () => {
    if (!window.confirm(local('Confirm that the session was delivered. This closes the booking chat.'))) return;
    await call('manageBookingSession', { ...params(row), operation:'complete', confirmed:true, notes:notes.value });
    await openPanel('bookings', row.id);
    announce('Session completed. The conversation is read-only.');
  });
  const reason = field(host, 'Reason for review', 'select', 'review-reason');
  for (const [value, label] of [['did_not_attend','Student did not attend'], ['mentor_unavailable','Mentor could not deliver'], ['other','Other outcome']]) {
    const option = el('option', label);
    option.value = value;
    reason.appendChild(option);
  }
  action(host, 'Save for review', async () => {
    if (!window.confirm(local('Record this outcome for review? The payment will not change.'))) return;
    await call('manageBookingSession', { ...params(row), operation:'review_outcome', confirmed:true, reason:reason.value, notes:notes.value });
    await openPanel('bookings', row.id);
    announce('Outcome recorded for rescheduling or refund review.');
  });
}

function renderBooking(row) {
  const card = el('article', null, cardClass);
  card.dataset.bookingId = row.id;
  const label = MG.bookingPaymentLabel(row);
  const eligible = row.paymentStatus === 'paid' && row.paymentFinalizedAt && ['pending', 'approved'].includes(row.status);
  const appointment = row.appointment || row.session || (row.appointmentStart && { startsAt:row.appointmentStart, endsAt:row.appointmentEnd });
  const closedChat = row.lifecycle === 'completed' || row.session?.status === 'completed';
  const presentation = row.session?.status === 'completed' ? 'Completed' : row.status === 'rejected' || row.appointment?.status === 'cancelled' ? 'Cancelled'
    : row.appointment?.proposal ? 'Rescheduling requested' : row.appointment?.status === 'needs_reschedule' ? 'Replacement appointment required'
    : row.status === 'approved' && appointment?.startsAt ? 'Appointment confirmed'
    : appointment?.status === 'booked' ? 'Appointment reserved' : appointment?.startsAt ? 'Appointment selected' : 'Session unscheduled';
  const lifecycle = outcomeText[row.lifecycle] || (row.status === 'pending' && eligible && row.appointment?.status !== 'needs_reschedule'
    ? 'Awaiting Mentor approval' : row.status === 'approved' && appointment?.startsAt && row.session?.status !== 'completed'
      ? row.session?.status === 'scheduled' ? 'Meeting link available' : 'Awaiting meeting link' : '');
  card.append(el('h3', trackLabel(row), 'font-bold'), el('p', row.topic, 'break-words'),
    el('p', MG.formatBookingDuration(row.hours) + ' · ' + money(row.amount), 'text-sm'));
  const pills = el('div', null, 'mw-status-list');
  [label, presentation, lifecycle].filter(Boolean).forEach(value => pills.appendChild(copy(el('span'), value)));
  card.appendChild(pills);
  card.appendChild(MG.renderWorkspaceReferences ? MG.renderWorkspaceReferences({ bookingId:row.id, paymentId:row.paymentId, orderId:row.paymentOrderId })
    : el('p', 'Booking reference: ' + row.id, 'text-xs break-all'));
  if (scope.admin) card.appendChild(el('p', (row.studentName || 'Student') + ' · +91 ' + row.mobile, 'text-sm'));
  if (appointment?.startsAt) card.appendChild(el('p', MG.formatAppointment(appointment.startsAt, appointment.endsAt), 'font-semibold text-sm'));
  if (row.session?.platform) card.appendChild(el('p', platforms[row.session.platform], 'text-sm'));
  if (row.session?.notes || row.mentorNotes) card.appendChild(el('p', row.session?.notes || row.mentorNotes, 'whitespace-pre-wrap break-words text-sm'));
  if (row.preparationNote) card.appendChild(el('p', row.preparationNote, 'whitespace-pre-wrap break-words text-sm'));
  const appointmentStatus = row.appointment?.status;
  if (appointmentStatus === 'needs_reschedule') {
    card.appendChild(localeEl('p', scope.admin ? 'Payment verified. Propose a replacement or use the refund workflow.'
      : 'Payment verified. Contact the Mentor to arrange another time or discuss a refund.', 'font-semibold text-sm'));
  } else if (appointmentStatus === 'expired') {
    card.appendChild(localeEl('p', 'Slot hold expired. Choose a new appointment in Fast Booking or the topic booking form.', 'text-sm'));
  } else if (appointmentStatus === 'held') {
    card.appendChild(el('p', local('Slot reserved until') + ' ' + MG.formatSessionIst(row.appointment.expiresAt) + ' · ' + local('awaiting payment'), 'text-sm'));
  } else if (appointmentStatus === 'booked' && eligible && row.status === 'pending') {
    card.appendChild(localeEl('p', 'Appointment reserved · awaiting Mentor confirmation.', 'text-sm'));
  } else if (!appointment?.startsAt && eligible && !scope.admin) {
    card.appendChild(localeEl('p', 'Your payment is verified. The Mentor will confirm your session date and time.', 'text-sm'));
  }
  const buttons = el('div', null, 'flex flex-wrap gap-2');
  card.appendChild(buttons);
  const extra = el('div', null, 'space-y-2');
  card.appendChild(extra);
  if (scope.admin) {
    if (row.feedback) card.appendChild(el('p', 'Student feedback: ' + row.feedback.rating + '/5' +
      (row.feedback.note ? ' · ' + row.feedback.note : ''), 'text-sm whitespace-pre-wrap break-words'));
    if (eligible && row.status === 'pending' && appointmentStatus !== 'needs_reschedule' && (!MG.workspaceUi || !appointment?.startsAt)) action(buttons,
      appointmentStatus === 'booked' ? 'Approve selected appointment' : 'Approve without scheduling', async () => {
      await call('approveBooking', { uid: row.uid, bookingId: row.id });
      await openPanel('bookings', row.id);
    });
    const needsOutcome = ['awaiting_outcome','needs_review'].includes(row.lifecycle);
    if (eligible && !closedChat && !needsOutcome && appointmentStatus !== 'needs_reschedule') renderSchedule(card, row);
    if (eligible && !closedChat) renderRescheduling(card, row);
    if (eligible && needsOutcome) action(buttons, 'Record session outcome', () => renderOutcome(extra, row), 'mw-button mw-primary');
    if (!eligible && row.paymentStatus !== 'refunded') action(buttons, 'Reconcile captured payment', async () => {
      if (await MG.reconcileAdminBooking(row.uid, row.id)) await openPanel('bookings', row.id);
    });
    if (row.status === 'pending' && row.paymentStatus === 'unpaid' && ['held', 'expired'].includes(appointmentStatus)) {
      action(buttons, 'Reject unpaid booking', async () => {
        if (!window.confirm(local('Reject this unpaid booking and release the slot?'))) return;
        await call('rejectBooking', { uid: row.uid, bookingId: row.id });
        await openPanel('bookings', row.id);
      });
    }
    if (row.paymentStatus === 'paid') action(buttons, 'Open refund review', () => {
      panel.close();
      return MG.openPaymentLedger ? MG.openPaymentLedger({ status:'refund_review' }) : MG.openHistory();
    });
    if (!closedChat) action(buttons, 'Contact student', () => contact(row));
  } else {
    if (row.joinEligible) action(buttons, 'Join session', async () => {
      const result = await call('getBookingSessionLink', params(row));
      if (result.url) window.location.assign(result.url);
    });
    if (row.confirmation?.unread && eligible) action(buttons, 'Acknowledge session update', async () => {
      await call('markBookingConfirmationRead', { ...params(row), version: row.confirmation.version });
      await openPanel('bookings', row.id);
    });
    if (row.confirmation?.unread && eligible) card.prepend(localeEl('p', 'New Mentor confirmation', 'text-xs font-bold'));
    const resumable = (appointmentStatus === 'payment_pending' && row.appointment.startsAt > Date.now()) ||
      appointmentStatus === 'held' || (!row.appointment && row.existingPaymentOrder);
    const check = ['verification_pending', 'support_required', 'processing', 'needs_payment_check', 'payment_failed'].includes(row.paymentState) ||
      (row.status === 'pending' && row.existingPaymentOrder && !eligible);
    const recover = async reconcileOnly => {
      await MG.launchSecureCheckout(row.id, { reconcileOnly, amount:row.amount, appointment:row.appointment,
        description:trackLabel(row) + ' · ' + MG.formatBookingDuration(row.hours) });
      await openPanel('bookings', row.id);
    };
    if (check) action(buttons, 'Check payment status', () => recover(true));
    if (resumable && row.status === 'pending' && ['unpaid','payment_failed'].includes(row.paymentState)) {
      action(buttons, 'Retry this booking', () => recover(false));
    }
    if (eligible) {
      if (row.appointment?.proposal || row.appointment?.history?.length) renderRescheduling(card, row);
      action(buttons, 'View payment receipt', async () => {
        const receipt = await call('getBookingPaymentReceipt', params(row));
        extra.replaceChildren(localeEl('h4', 'Verified payment receipt', 'font-semibold'),
          el('p', money(receipt.amount / 100) + ' ' + receipt.currency + ' · ' + MG.formatSessionIst(receipt.capturedAt), 'text-sm'),
          el('p', 'Booking ' + receipt.bookingId + ' · Payment ' + receipt.paymentId + ' · Order ' + receipt.orderId, 'text-xs break-all'));
      });
      if (!closedChat) action(buttons, 'Contact Mentor on WhatsApp', () => contact(row));
    } else if (appointmentStatus === 'needs_reschedule') {
      action(buttons, 'Contact Mentor on WhatsApp', () => contact(row));
    }
    if (eligible && row.session?.status === 'completed') action(buttons, 'Session feedback', () => {
      extra.replaceChildren();
      const rating = field(extra, 'Rating (1–5)', 'input', 'rating', row.feedback?.rating || 5, 'number');
      rating.min = 1;
      rating.max = 5;
      const note = field(extra, 'Feedback', 'textarea', 'feedback', row.feedback?.note || '');
      note.maxLength = 500;
      action(extra, 'Save feedback', async () => {
        await call('submitBookingFeedback', { ...params(row), rating: Number(rating.value), note: note.value });
        await openPanel('bookings', row.id);
        announce('Feedback saved.');
      });
    });
  }
  if (eligible) action(buttons, 'Learning resources', () => learningResources(extra, row));
  if (eligible) action(buttons, closedChat ? 'View conversation history' : row.unreadMessages ? 'Chat · Unread messages' : 'Booking chat',
    () => MG.openBookingChat ? MG.openBookingChat(row) : conversation(extra, row));
  return card;
}

async function openPaidBookingNotification(notification) {
  await call('markPaidBookingNotificationRead', { id: notification.id });
  await openPanel('bookings', notification.bookingId);
}
MG.openPaidBookingNotification = openPaidBookingNotification;

function render() {
  content.replaceChildren();
  if (tab === 'confirmation' && !scope.admin) {
    const row = dashboard.bookings.find(item=>item.id===activeId);
    content.append(localeEl('h2','Booking confirmation','mw-page-heading'));
    if (row) content.append(renderBooking(row));
    else content.append(localeEl('p','Refresh to check this booking.','mw-empty'));
    action(content,'Refresh',()=>openPanel('confirmation',activeId));
    action(content,'My Sessions',()=>MG.openSessionBooking());
    return;
  }
  const controls = el('div', null, 'flex flex-wrap gap-2 mb-3');
  content.appendChild(controls);
  if (scope.admin) action(controls, 'Bookings', () => openPanel('bookings'));
  else if (MG.openWorkspaceChats) action(controls, 'Booking chats', () => MG.navigate ? MG.navigate({ view:'chats' }) : MG.openWorkspaceChats());
  if (scope.admin) action(controls, 'Paid booking notifications', () => openPanel('notifications'));
  action(controls, 'Refresh', () => openPanel(tab, activeId));
  if (tab === 'notifications' && scope.admin) {
    if (!dashboard.notifications.length) content.appendChild(localeEl('p', 'No paid booking notifications.'));
    dashboard.notifications.forEach(notification => {
      const card = el('article', null, cardClass);
      card.append(el('h3', (notification.unread ? 'Unread · ' : '') + 'New paid booking', 'font-bold'),
        el('p', notification.studentName + ' · ' + trackLabel(notification) + ' · ' + notification.topic),
        el('p', MG.formatBookingDuration(notification.hours) + ' · ' + money(notification.amount) + ' · Payment verified', 'text-sm'),
        el('p', notification.bookingId + ' · ' + MG.formatSessionIst(notification.bookedAt), 'text-xs break-all'));
      if (notification.appointmentStart) card.appendChild(el('p',
        MG.formatAppointment(notification.appointmentStart, notification.appointmentEnd) +
        (notification.appointmentStatus === 'needs_reschedule' ? ' · Replacement or refund needed' : ''), 'font-semibold text-sm'));
      action(card, 'Open booking', () => MG.openPaidBookingNotification(notification));
      if (notification.unread) action(card, 'Mark as read', async () => {
        await call('markPaidBookingNotificationRead', { id: notification.id });
        await openPanel('notifications');
      });
      content.appendChild(card);
    });
    return;
  }
  const groups = scope.admin ? [
    ['outcome','Awaiting outcome or rescheduling'], ['approval','Paid bookings awaiting approval'],
    ['upcoming','Upcoming'], ['payment','Unpaid or still verifying'],
    ['completed','Completed'], ['closed','Cancelled or refunded']
  ] : [['upcoming','Upcoming'],['action','Action Required'],['history','History']];
  const groupOf = row => {
    const current = category(row);
    if (scope.admin || current === 'upcoming') return current;
    if (current === 'approval') return 'upcoming';
    if (current === 'payment' || ['rescheduling','needs_review','confirmed_unscheduled'].includes(row.lifecycle)) return 'action';
    return 'history';
  };
  const rows = dashboard.bookings;
  const selected = activeId && rows.find(row => row.id === activeId);
  if (selected) selectedGroup = groupOf(selected);
  if (!groups.some(([id]) => id === selectedGroup) || (scope.admin && !rows.some(row => groupOf(row) === selectedGroup))) {
    selectedGroup = (scope.admin ? groups.find(([id]) => rows.some(row => groupOf(row) === id))?.[0] : '') || groups[0][0];
  }
  const switches = el('div', null, 'mw-session-filters');
  const search = field(content, 'Find a booking', 'input', 'booking-search', '', 'search');
  const mobileFilter = localeEl('label','Filter sessions','mw-session-filter-select mw-field');
  const selectGroup = el('select');
  mobileFilter.append(selectGroup);
  content.append(mobileFilter);
  selectGroup.addEventListener('change', () => { selectedGroup = selectGroup.value; activeId = ''; limit = 12; renderGroup(); });
  const body = el('div');
  content.append(switches, body);
  let limit = 12;
  function renderGroup() {
    body.replaceChildren(copy(el('h3', null, 'font-bold mt-3 mb-2'), groups.find(([id]) => id === selectedGroup)?.[1] || 'Bookings'));
    selectGroup.value = selectedGroup;
    for (const control of switches.children) control.setAttribute('aria-pressed', String(control.dataset.group === selectedGroup));
    const term = search.value.trim().toLowerCase();
    const matches = rows.filter(row => groupOf(row) === selectedGroup &&
      (!term || [row.topic,row.id,row.studentName].some(value => String(value || '').toLowerCase().includes(term))))
      .sort((a,b) => selectedGroup === 'upcoming'
        ? (a.appointment?.startsAt || a.appointmentStart || 0) - (b.appointment?.startsAt || b.appointmentStart || 0)
        : (b.createdAt || 0) - (a.createdAt || 0));
    const target = matches.find(row => row.id === activeId);
    if (target) limit = Math.max(limit, matches.indexOf(target) + 1);
    if (!matches.length) body.appendChild(localeEl('p', 'No bookings here.', 'text-sm opacity-70 mb-3'));
    matches.slice(0,limit).forEach(row => {
      const card = renderBooking(row);
      body.appendChild(card);
      if (row.id === activeId) card.scrollIntoView?.({ block:'center' });
    });
    if (matches.length > limit) action(body, 'Show more bookings', () => { limit += 12; renderGroup(); });
  }
  for (const [group, title] of groups) {
    const option = localeEl('option',title);
    option.value = group;
    const count = ' · ' + rows.filter(row => groupOf(row) === group).length;
    if (window.MentorLocale) option.append(document.createTextNode(count));
    else option.textContent += count;
    selectGroup.append(option);
    const button = action(switches, title, () => {
      activeId = ''; selectedGroup = group; limit = 12; renderGroup();
    });
    button.append(el('span', ' · ' + rows.filter(row => groupOf(row) === group).length));
    button.dataset.group = group;
  }
  search.addEventListener('input', () => { limit = 12; renderGroup(); });
  renderGroup();
}

function updateCounts(data) {
  const id = scope.uid + ':' + scope.admin;
  if (seenByActor?.id !== id) seenByActor = { id, ids: null };
  const notifications = scope.admin ? data.notifications.filter(n => n.unread).map(n => n.id)
    : data.bookings.filter(row => row.confirmation?.unread).map(row => row.id + ':' + row.confirmation.version);
  const source = scope.admin ? data.notifications.filter(row => row.unread) : [];
  const latest = Math.max(seenByActor.latest || 0, ...source.map(row => row.finalizedAt || 0));
  if (seenByActor.ids && (scope.admin ? latest > seenByActor.latest || source.some(row => row.finalizedAt === latest &&
    !seenByActor.ids.has(row.id)) : notifications.some(item => !seenByActor.ids.has(item)))) {
    MG.showToast(scope.admin ? 'New paid booking awaiting Mentor review.' : 'You have a new Mentor session confirmation.');
  }
  seenByActor.latest = latest;
  seenByActor.ids = new Set(notifications);
  const bell = document.getElementById('mentorSessionBell');
  const count = document.getElementById('mentorSessionUnread');
  const badge = document.getElementById('mentorSecureBookingsBadge');
  if (bell) bell.classList.toggle('hidden', !scope.admin);
  const title = document.getElementById('mentorSessionsButtonTitle');
  if (title) title.textContent = scope.admin ? 'Bookings' : 'My Sessions';
  if (count) count.textContent = String(data.unreadCount || 0);
  if (badge) badge.textContent = scope.admin ? ' · ' + data.pendingPaidCount + ' paid pending' : notifications.length ? ' · ' + notifications.length + ' new' : '';
}

async function load(selected = '', countsOnly = false) {
  const owner = await identity();
  if (!owner) return null;
  const result = await window.MentorFB.callSecure('getBookingSessionDashboard',
    { asAdmin: owner.admin, countsOnly, ...(owner.admin && selected ? { bookingId: selected } : {}) }, owner.uid);
  if (window.MentorFB.auth.currentUser?.uid !== owner.uid || MG.state.viewingAs) return null;
  scope = owner;
  const heading = document.getElementById('mentorSessionsHeading');
  if (heading && !countsOnly) copy(heading, owner.admin ? 'Mentor Sessions' : 'Sessions');
  if (!MG.workspaceUi) updateCounts(result);
  return result;
}

async function openPanel(next = 'bookings', selected = '') {
  MG.closeWorkspacePanel?.();
  if (MG.showMentorRoutePanel?.(panel) === undefined && !panel.open) panel.showModal();
  if (tab !== next || activeId !== selected) content.replaceChildren();
  tab = next;
  activeId = selected;
  dashboard = await load(selected);
  announce(dashboard ? '' : 'Verify your phone to view sessions.');
  if (dashboard) render();
}
MG.openBookingConfirmation = id => openPanel('confirmation',id);
MG.openSessionBooking = (id = '') => MG.navigate && !MG.isRenderingMentorRoute?.()
  ? MG.navigate({ view:'sessions', booking:id }) : openPanel('bookings', id);

function init() {
  const button = document.getElementById('mentorSessionsButton');
  const bell = document.getElementById('mentorSessionBell');
  panel = document.getElementById('mentorSessionsDialog');
  if (!button || !panel) return;
  content = panel.querySelector('[data-session-content]');
  status = panel.querySelector('[data-session-status]');
  panel.querySelector('[data-session-close]').addEventListener('click', () => panel.close());
  button.addEventListener('click', () => openPanel().catch(() => announce('Sessions are temporarily unavailable.')));
  bell?.addEventListener('click', () => MG.openWorkspaceNotifications ? MG.openWorkspaceNotifications()
    : openPanel('notifications').catch(() => announce('Notifications are temporarily unavailable.')));
  const refreshCounts = () => {
    if (!document.hidden && !MG.workspaceUi) void load('', true).catch(() => {});
  };
  MG.refreshSessionBadge = refreshCounts;
  window.addEventListener('mentor-auth-changed', () => {
    seenByActor = null;
    scope = null;
    content.replaceChildren();
    bell?.classList.add('hidden');
    panel.close();
    refreshCounts();
  });
  refreshCounts();
  if (!MG.workspaceUi) setInterval(refreshCounts, 45000);
}
document.addEventListener('DOMContentLoaded', init);
})(window.MG);
