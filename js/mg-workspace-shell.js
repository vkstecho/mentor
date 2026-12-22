(function (MG) {
'use strict';
const id = name => document.getElementById(name);
const node = (tag, label, css) => {
  const element = document.createElement(tag);
  if (label != null) element.textContent = label;
  if (css) element.className = css;
  return element;
};
const copy = (element, label) => {
  if (label != null && window.MentorLocale) element.replaceChildren(window.MentorLocale.label(label));
  else if (label != null) element.textContent = label;
  return element;
};
const translated = (tag, label, css) => copy(node(tag, null, css), label);
const button = (label, onClick, css = 'mw-button') => {
  const element = copy(node('button', null, css), label);
  element.type = 'button';
  element.addEventListener('click', onClick);
  return element;
};
const clock = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' });
const day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' });
const money = amount => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format((amount || 0) / 100);
const time = at => at ? clock.format(at) + ' IST' : '—';
const strings = { Home:'होम', Explore:'सीखें', 'My Sessions':'मेरे सत्र', Chats:'चैट', Profile:'प्रोफ़ाइल',
  Dashboard:'डैशबोर्ड', Bookings:'बुकिंग', Payments:'भुगतान', Manage:'प्रबंधन', Notifications:'सूचनाएँ', 'Fast Booking':'त्वरित बुकिंग' };
const label = key => document.documentElement.lang.startsWith('hi') ? strings[key] || MG.launchText?.(key) || key : key;
const state = { owner: null, stops: [], bookings: [], inbox: {}, events: {}, paid: {}, reads: {}, oldReads: {}, payment: null, tab: '' };
let start = 0, reloadTimer, paintFrame, closePanel, previousFocus, noticeLimit = 100;
let initializing, dashboardRequest, dashboardDirty = false;
const lists = new Map();
const refundUpdates = new Map();
const bridge = () => window.MentorFB;

function message(error) {
  if (navigator.onLine === false) return 'You’re offline. Reconnect and try again.';
  return ({
    'permission-denied': 'This area requires the booking owner or an authorized Mentor.',
    unauthenticated: 'Your sign-in expired. Verify your phone to continue.',
    unavailable: 'The service is temporarily unavailable. Try again.',
    'deadline-exceeded': 'The request timed out. Try again.',
    'resource-exhausted': error?.message || 'Too many requests. Wait a moment and try again.',
    'invalid-argument': error?.message || 'Check the filters and try again.',
    'failed-precondition': error?.message || 'This action is unavailable for the current booking.'
  })[String(error?.code || '').split('/').pop()] || 'We couldn’t load this data. Try again.';
}
function errorPanel(host, error, retry) {
  const div = node('div', null, 'mw-empty mw-error');
  div.setAttribute('role', 'alert');
  div.append(translated('strong', message(error)));
  if (error?.details?.requestId) div.append(node('small', 'Support reference ' + error.details.requestId));
  if (retry) div.append(button('Try again', retry));
  host.replaceChildren(div);
}
const skeleton = () => {
  const element = translated('div', 'Loading…', 'mw-loading');
  element.setAttribute('role', 'status');
  return element;
};
function call(name, data = {}) {
  if (!state.owner) throw Object.assign(new Error(), { code: 'unauthenticated' });
  return bridge().callSecure(name, { ...data, asAdmin: state.owner.admin }, state.owner.uid);
}
function watch(path, options, next, onError) { return bridge().watchWorkspace(path, options, next, onError); }
function matches(owner) { return state.owner === owner && bridge()?.auth.currentUser?.uid === owner?.uid; }
function reset() {
  ++start;
  document.body.classList.remove('ma-admin');
  id('ma-language')?.remove();
  clearTimeout(reloadTimer);
  cancelAnimationFrame(paintFrame);
  paintFrame = null;
  dashboardRequest = null;
  dashboardDirty = false;
  lists.clear();
  refundUpdates.clear();
  state.stops.splice(0).forEach(stop => stop());
  MG.closeWorkspacePanel?.();
  Object.assign(state, { owner: null, bookings: [], inbox: {}, events: {}, paid: {}, reads: {}, oldReads: {}, payment: null, failed: null,
    chatError:null, streamError:null, paymentError:null, pendingFromQueue:null, upcomingCount:null, attentionCount:null, todayCount:null, todayDate:null, agendaCoverage:null,
    range:null, dashboardReady:false, eventReady:false, readsReady:false, legacyNotificationsReady:false });
  if (!MG.state.googleUid || MG.state.googleUid !== bridge()?.auth?.currentUser?.uid) {
    id('mentorDashboard')?.replaceChildren(skeleton());
  }
}
MG.clearMentorWorkspace = reset;

const currentPanel = () => id('mentorWorkspaceDialog');
function openPanel(kind, title, subtitle = '') {
  const dialog = currentPanel();
  if (!dialog) return null;
  const sessions = id('mentorSessionsDialog');
  if (sessions?.open) sessions.close();
  if (!dialog.open) previousFocus = document.activeElement;
  closePanel?.();
  closePanel = null;
  state.tab = kind;
  dialog.dataset.panel = kind;
  dialog.classList.toggle('mw-chat-panel', kind === 'chat');
  if (kind === 'chat') {
    id('mentorWorkspaceTitle').textContent = title;
    id('mentorWorkspaceSubtitle').textContent = subtitle;
  } else {
    copy(id('mentorWorkspaceTitle'), title);
    copy(id('mentorWorkspaceSubtitle'), subtitle);
  }
  const body = id('mentorWorkspaceBody');
  body.className = 'mw-panel-body' + (kind === 'chat' ? ' mw-chat-body' : '');
  body.replaceChildren();
  const inline = MG.showMentorRoutePanel?.(dialog);
  if (inline === undefined && !dialog.open) dialog.showModal();
  if (!inline) document.body.classList.add('mw-modal-open');
  if (inline) {
    const focusTarget=state.owner?.admin ? id('mentorWorkspaceTitle') : body;
    focusTarget.tabIndex=-1;
    focusTarget.focus({preventScroll:true});
  } else id('mentorWorkspaceClose')?.focus();
  return body;
}
MG.closeWorkspacePanel = () => { if (currentPanel()?.open) currentPanel().close(); };
const onClose = cleanup => { closePanel = cleanup; };

function eventRows() {
  const paid = Object.entries(state.paid).map(([key, item]) => ({ ...item, key, at: item.finalizedAt, type:'paid_booking' }));
  const events=Object.entries(state.events)
    .filter(([,item]) => item.type !== 'booking_resource' || MG.showLearningResourceNotices?.() !== false)
    .map(([key,item]) => ({...item,key}));
  return [...paid, ...events]
    .sort((a, b) => b.at - a.at);
}
const isUnread = item => !state.reads?.items?.[item.key] && !state.oldReads?.[item.key] && item.at > (state.reads?.through || 0);
const unreadChats = () => Object.values(state.inbox).reduce((total, item) => total + (item.closed ? 0 : item.unread || 0), 0);
function agendaCount(value, complete) {
  if (!Number.isSafeInteger(value) || (!complete && value===0)) return 'Unavailable';
  return complete ? String(value) : '≥ '+value;
}
const titles = { paid_booking:'New paid booking', payment_verified:'Payment verified', appointment_confirmed:'Appointment confirmed',
  meeting_link_updated:'Meeting link available', rescheduling_requested:'Rescheduling requested', rescheduling_accepted:'Replacement accepted',
  rescheduling_declined:'Replacement declined', student_rescheduling_requested:'Student requested rescheduling', booking_cancelled:'Booking cancelled', refunded:'Payment refunded',
  refund_review:'Refund requires review', session_completed:'Session completed',
  session_review:'Session outcome needs review', booking_resource:'New learning resource', enquiry_received:'New student enquiry' };

function notifications(body = id('mentorWorkspaceBody')) {
  if (state.tab !== 'notifications' || !currentPanel()?.open) return;
  body.replaceChildren();
  const items = eventRows();
  if (state.streamError) {
    errorPanel(body, state.streamError, () => MG.startWorkspace(true));
    return;
  }
  if (!state.eventReady) { body.append(skeleton()); return; }
  const mark = async (payload) => {
    try { await call('markWorkspaceNotifications', payload); }
    catch (error) { body.querySelector('[data-notification-error]').textContent = message(error); }
  };
  const status = node('p', '', 'mw-error');
  status.dataset.notificationError = 'true';
  status.setAttribute('role', 'alert');
  body.append(status);
  if (items.some(isUnread)) body.append(button('Mark all read', () => mark({ all: true })));
  body.append(button('Notification preferences', () => MG.navigate({ view: 'profile' })));
  if (!items.length) body.append(node('p', 'You’re all caught up. Booking updates will appear here.', 'mw-empty'));
  for (const item of items.slice(0, noticeLimit)) {
    const row = node('article', null, 'mw-line' + (isUnread(item) ? ' mw-unread' : ''));
    const details = node('div');
    details.append(copy(node('strong'), titles[item.type] || 'Booking update'), node('p', [item.studentName, item.topic, time(item.at)].filter(Boolean).join(' · ')));
    row.append(details);
    if (isUnread(item)) row.append(button('Mark read', () => mark({ id: item.key })));
    if (item.enquiryId && state.owner?.admin && MG.openStudentsEnquiries) row.append(button('Open enquiry',async()=>{await mark({id:item.key}); MG.openStudentsEnquiries(item.enquiryId);}));
    else if (item.bookingId) row.append(button('Open booking', async () => { await mark({ id: item.key }); MG.openSessionBooking(item.bookingId); }));
    else if (['refund_review','refunded'].includes(item.type)) row.append(button('Open Payments', async () => { await mark({ id: item.key }); MG.openPaymentLedger({ status: item.type === 'refunded' ? 'refunded' : 'refund_review' }); }));
    body.append(row);
  }
  if (items.length > noticeLimit) body.append(button('Show older notifications', () => { noticeLimit += 100; notifications(body); }));
}
MG.openWorkspaceNotifications = () => {
  noticeLimit = 100;
  const body = openPanel('notifications', label('Notifications'), 'Booking, payment and session updates');
  if (!body) return;
  const owner = state.owner;
  if (owner?.admin && !state.legacyNotificationsReady) {
    state.legacyNotificationsReady = true;
    watchScope('mentor_v3/adminPaymentNotifications', {}, value => { state.paid = value; });
    watchScope('mentor_v3/adminPaymentNotificationReads/' + owner.uid, {}, value => { state.oldReads = value; });
  }
  notifications(body);
};

function changeCounts() {
  const bell = id('mentorSessionBell');
  const unreadUpdates = eventRows().filter(isUnread).length;
  if (bell) {
    bell.classList.toggle('hidden', !state.owner);
    bell.setAttribute('aria-label', label('Booking and account updates') + ': ' + unreadUpdates);
  }
  const count = id('mentorSessionUnread');
  if (count) count.textContent = !state.owner?.admin && !unreadUpdates ? "" : String(unreadUpdates);
  const marker = id('mentorSecureBookingsBadge');
  if (marker && state.owner?.admin) {
    const paid=agendaCount(state.pendingFromQueue,state.agendaCoverage?.pendingComplete);
    marker.textContent=paid==='Unavailable' ? '' : ' · '+paid+' paid pending';
  }
  const chatCount = id('mwChatBadge');
  if (chatCount) {
    const unread = unreadChats();
    chatCount.textContent = unread > 99 ? '99+' : unread || '';
    chatCount.hidden = !unread;
    chatCount.setAttribute('aria-label', label('Unread messages') + ': ' + unread);
  }
  notifications();
  MG.refreshWorkspaceChatInbox?.();
}

function fast() {
  if (MG.navigate) return MG.navigate({ view:'book' });
  MG.backToCatalog?.();
  const card = id('fastBookingCard');
  if (card?.classList.contains('hidden')) id('m3FastBookToggleBtn')?.click();
  card?.scrollIntoView({ block: 'start', behavior: 'smooth' });
}
const scroll = name => {
  if (MG.navigate) return MG.navigate({ view:name === 'categoryPicker' ? 'explore' : 'home' });
  MG.backToCatalog?.();
  id(name)?.scrollIntoView({ block:'start', behavior:'smooth' });
};

const navIcons = {
  calendar:'M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3ZM7 3v4m10-4v4M3 10h18',
  video:'M5 5h8q3 0 3 3v8q0 3-3 3H5q-3 0-3-3V8q0-3 3-3Zm11 5 6-4v12l-6-4',
  mail:'M5 5h14q3 0 3 3v8q0 3-3 3H5q-3 0-3-3V8q0-3 3-3ZM3 7l9 6 9-6',
  more:'M4 11a1 1 0 1 0 .01 0M12 11a1 1 0 1 0 .01 0M20 11a1 1 0 1 0 .01 0',
  refund:'M8 4 3 9l5 5M3 9h12a6 6 0 0 1 0 12h-3',
  payment:'M5 4h14q3 0 3 3v10q0 3-3 3H5q-3 0-3-3V7q0-3 3-3ZM2 9h20M6 15h5',
  chat:'M9 4h6a8 8 0 0 1 0 16H9l-6 2 1-5A8 8 0 0 1 9 4Zm-1 8h.1m3.9 0h.1m3.9 0h.1',
  search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5',
  next:'m9 5 7 7-7 7',
  arrow:'M4 12h16m-7-7 7 7-7 7',
  pricing:'M3 4v8l9 9 9-9-9-9H4Zm5 3a1 1 0 1 0 .01 0',
  clock:'M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0ZM12 6v6l4 2',
  plane:'m2 13 3-1 3 1 4-5-7-4 2-2 9 3 3-3c2-2 5 0 3 3l-4 4 3 9-2 2-4-7-5 4 1 4-2 1-3-5Z',
  book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  language:'M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0ZM2 12h20M12 2q-8 10 0 20 8-10 0-20Z',
  sun:'M17 12a5 5 0 1 0-10 0 5 5 0 0 0 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M4 20l1.5-1.5m13-13L20 4',
  bell:'M6 9a6 6 0 0 1 12 0c0 6 3 6 3 8H3c0-2 3-2 3-8Zm4 11q2 3 4 0',
  lock:'M5 10h14v11H5Zm3 0V7a4 4 0 0 1 8 0v3',
  exit:'M10 4H4v16h6m0-8h12l-5-5m5 5-5 5',
  file:'M5 2h9l5 5v15H5Zm8 0v6h6M9 12h6m-6 4h6',
  practice:'m3 6 2 2 4-4m-6 12 2 2 4-4m4-8h8m-8 10h8',
  grip:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  'calendar-check':'M4 6h16v14H4zM8 3v5m8-5v5M4 10h16m-11 5 2 2 4-4',
  comments:'M4 4h16v12H9l-5 4zM8 9h8m-8 3h5',
  users:'M16 21v-3a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v3m6-10a3 3 0 1 0 0-6 3 3 0 0 0 0 6m7-7a3 3 0 0 1 0 6m5 11v-3a4 4 0 0 0-3-4',
  sliders:'M5 4v16M12 4v16m7-16v16M3 9h4m3 6h4m3-7h4',
  house:'m3 10 9-7 9 7v10h-6v-6H9v6H3z',
  compass:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Zm4-14-2 6-6 2 2-6z',
  'graduation-cap':'m2 9 10-5 10 5-10 5zM6 11v6l6 3 6-3v-6m4-2v8',
  user:'M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z'
};
function icon(name) {
  const graphic = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  graphic.setAttribute('viewBox', '0 0 24 24');
  graphic.setAttribute('aria-hidden', 'true');
  graphic.setAttribute('class','ma-icon');
  const path = document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d',navIcons[name]);
  graphic.append(path);
  return graphic;
}
function navigation() {
  const host = id('mentorWorkspaceNav');
  if (!host) return;
  const admin = state.owner?.admin || MG.state.isMentor;
  const bell=id('mentorSessionBell');
  if (admin && bell && !bell.querySelector('svg')) bell.prepend(icon('bell'));
  if (admin && state.owner?.admin) {
    let picker=id('ma-language');
    if (!picker) {
      picker=node('div',null,'mentor-language-switch');
      picker.id='ma-language';
      picker.setAttribute('role','group');
      for (const [lang,caption,title] of [['en','EN','English'],['hi','हिं','हिन्दी']]) {
        const item=button(null,()=>window.MentorLocale.setLanguage(lang),'ma-language-option');
        item.lang=lang;
        item.textContent=caption;
        item.setAttribute('aria-label',title);
        picker.append(item);
      }
      id('mentorLangBtn')?.before(picker);
    }
    picker.setAttribute('aria-label',label('Language'));
    for (const item of picker.children) item.setAttribute('aria-pressed',String(item.lang===document.documentElement.lang));
  }
  if (!admin && bell && !bell.querySelector('.su-icon')) bell.querySelector('i')?.replaceWith(MG.studentIcon('bell'));
  const signature = String(Boolean(admin)) + ':' + document.documentElement.lang;
  if (host.dataset.navigationSignature === signature && host.childElementCount) return;
  host.dataset.navigationSignature = signature;
  const items = admin
    ? [['Today','calendar',() => scroll('mentorDashboard')],['Sessions','video',() => MG.openSessionBooking()],
      ['Inbox','mail',() => MG.navigate({view:'chats'})],
      ['Students','users',() => MG.navigate({view:'students'})],
      ['More','more',() => MG.navigate({view:'profile'})]]
    : [['Home','house',() => scroll('mentorDashboard')],['Explore','compass',() => scroll('categoryPicker')],
      ['My Learning','graduation-cap',() => MG.navigate ? MG.navigate({ view:'learning' }) : MG.renderLearningWorkspace?.(id('mentorLearningCentre'),state)],
      ['Sessions','calendar-check',() => MG.openSessionBooking()],
      ['Profile','user',() => MG.navigate ? MG.navigate({ view:'profile' }) : manage()]];
  host.replaceChildren(...items.map(([text, iconName, action]) => {
    const element = button(null, action, 'mw-nav-item');
    element.dataset.view = ({Today:'home',Home:'home',Explore:'explore',Sessions:'sessions',
      'My Learning':'learning',Inbox:'chats',Students:'students',Profile:'profile',More:'profile'})[text] || '';
    element.setAttribute('aria-label', label(text));
    const studentIcons={'graduation-cap':'book-open','calendar-check':'calendar-days',user:'circle-user-round'};
    element.append(admin?icon(iconName):MG.studentIcon(studentIcons[iconName]||iconName), node('span', label(text)));
    if (text === 'Inbox' || (!admin && text === 'Sessions')) { const badge = node('b', '', 'mw-nav-count'); badge.id = 'mwChatBadge'; element.append(badge); }
    return element;
  }));
  MG.updateActiveRoute?.(MG.currentMentorRoute?.().view || 'home');
  changeCounts();
}
MG.updateActiveRoute = view => {
  if (view==='home' && state.owner && state.dashboardReady) paint();
  const active = ['payments','enquiries','content','stories'].includes(view) ? 'profile' : view === 'confirmation' ? 'sessions' : ['track','topic','book','coaching'].includes(view) ? 'explore' : view === 'lesson' ? (MG.currentMentorRoute?.().format === 'free' ? 'explore' : 'learning') : view === 'chats' && !state.owner?.admin ? 'sessions' : view;
  id('mentorWorkspaceNav')?.querySelectorAll('[data-view]').forEach(item => {
    if (item.dataset.view === active) item.setAttribute('aria-current','page');
    else item.removeAttribute('aria-current');
  });
};

function manage() {
  const admin = state.owner?.admin;
  const body = openPanel('manage', admin ? 'More' : 'Profile & settings', admin ? '' : 'Account and application preferences');
  if (!body) return;
  const settingsIcons = { Payments:'payment', Enquiries:'chat', Pricing:'pricing', 'View a student':'users',
    'Availability calendar':'calendar', 'Weekly hours':'clock', 'Time off':'plane', 'Learning content':'book', 'Learner Stories':'users', 'Manage 1:1 sessions':'calendar',
    Language:'language', Appearance:'sun', Account:'user', Notifications:'bell', 'Sign out':'exit' };
  const setting = (text, callback) => {
    const control = button(text, callback, 'mentor-settings-row');
    if (admin && settingsIcons[text]) control.prepend(icon(settingsIcons[text]));
    if(!admin) {
      const icons={'Payments & receipts':'wallet','Explore learning':'compass','My Learning':'book-open','Personal information':'pencil',Language:'languages',Appearance:'panels-top-left','Sign out':'log-out',Help:'circle-help'};
      control.prepend(MG.studentIcon(icons[text] || 'user-round'));
      control.append(MG.studentIcon('chevron-right'));
    }
    return control;
  };
  const target = (text, targetId) => setting(text, () => {
    if (!currentPanel()?.hasAttribute('data-mentor-inline')) MG.closeWorkspacePanel();
    id(targetId)?.click();
  });
  const group = (name, items) => {
    const section = node('section', null, 'mentor-settings-group');
    section.append(translated('h3', name), ...items);
    return section;
  };
  const groups = node('div', null, 'mentor-setting-groups');
  if (admin) {
    groups.append(group('Administration', [
      setting('Payments', () => MG.navigate({view:'payments'})),
      setting('Enquiries', () => MG.navigate({view:'enquiries'})),
      setting('Learner Stories', () => MG.navigate({view:'stories'})),
      setting('Manage 1:1 sessions', () => MG.manageCoaching?.()),
      setting('Pricing', () => MG.openPricingAdmin?.('rates'))
    ]), group('Teaching', [
      setting('Availability calendar', () => MG.openPricingAdmin?.('availability')),
      setting('Weekly hours', () => MG.openPricingAdmin?.('working-hours')),
      setting('Time off', () => MG.openPricingAdmin?.('time-off')),
      setting('Learning content', () => MG.navigate({view:'content'}))
    ]));
  } else {
    const summary=target('Personal information','profileAvatarBtn');
    summary.classList.add('su-profile-row');
    const profile=MG.state.data?.profile || {};
    const name=String(profile.name || profile.fullName || '').trim();
    if(name){
      const text=node('span',null,'su-profile-text');
      text.append(node('strong',name),translated('small','Student · Mobile verified'));
      summary.replaceChildren(MG.studentIcon('circle-user-round'),text,MG.studentIcon('pencil'));
    }
    groups.append(summary,group('Learning & sessions', [
      setting('My Learning',()=>MG.navigate({view:'learning'})),
      setting('Payments & receipts', () => MG.navigate({view:'payments'})),
      setting('Explore learning', () => MG.navigate({view:'explore'}))
    ]));
  }
  const privacy = translated('a', 'Account and privacy', 'mentor-settings-row');
  privacy.href = './privacy.html';
  const push = node('section', null, 'mentor-settings-group mw-push-settings');
  push.id = 'mentorPushSettings';
  if (admin) privacy.prepend(icon('lock'));
  else { privacy.prepend(MG.studentIcon('shield-check')); privacy.append(MG.studentIcon('chevron-right')); }
  const preferences = group('Preferences', [
    setting('Language',()=>MG.openLangPicker?.()), target('Appearance', 'themeToggle'),
    ...(admin ? [target('Account', 'profileAvatarBtn')] : []), privacy
  ]);
  {
    const fold=node('details',null,admin?'ma-notifications':'su-notifications');
    const toggle=translated('summary','Notifications','mentor-settings-row');
    toggle.prepend(admin?icon('bell'):MG.studentIcon('bell'));
    fold.append(toggle,push);
    preferences.append(fold);
    fold.addEventListener('toggle',()=>{ if (fold.open && fold.isConnected) MG.renderPushSettings?.(push); });
  }
  if(!admin) preferences.append(setting('Help',()=>location.assign('/enquiry?source=profile')));
  groups.append(preferences,group('Account', [
    ...(admin ? [setting('View a student', () => MG.openStudentWorkspacePreview())] : []),
    target('Sign out', 'siteLogoutBtn')
  ]));
  body.append(groups);

  if (!admin) MG.renderLearningPreferences?.(body);
  for (const sourceId of ['vksEcosystem','mentorLegalLinks']) {
    const source = id(sourceId);
    if (!source) continue;
    const links = source.cloneNode(true);
    links.removeAttribute('id');
    links.querySelectorAll('[id]').forEach(element => element.removeAttribute('id'));
    links.classList.remove('hidden');
    body.append(links);
    window.MentorLocale?.scan(links);
  }
}
MG.openWorkspaceSettings = manage;

const startOf = row => row.appointment?.startsAt || row.session?.startsAt || row.appointmentStart || 0;
const endOf = row => row.appointment?.endsAt || row.session?.endsAt || row.appointmentEnd || 0;
const isPaid = row => row.paymentStatus === 'paid' && !!row.paymentFinalizedAt && row.status !== 'rejected' &&
  row.appointment?.status !== 'needs_reschedule';
const hasLink = row => typeof row.joinEligible === 'boolean' ? row.joinEligible : row.session?.status === 'scheduled';
const interval = row => startOf(row) ? MG.formatAppointment(startOf(row), endOf(row)) : 'Appointment to be arranged';

function metric(name, number, text, action) {
  const card = action ? button(null,action,'mw-metric mw-metric-link') : node('article',null,'mw-metric');
  card.append(copy(node('span'), name), copy(node('strong'), number), copy(node('small'), text));
  return card;
}
// The admin queue carries the request time. Booking creation is not a refund timestamp.
function refundTime(row) {
  const value=Number(row.refundRequest?.at);
  return Number.isFinite(value) && value>0 && value<=Date.now() ? value : null;
}
function ageLabel(at) {
  if (!at) return translated('span','Date unavailable');
  const days=Math.floor((Date.now()-at)/86400000);
  const age=node('time');
  age.dateTime=new Date(at).toISOString();
  age.title=time(at);
  if (days) age.append(days+' ',translated('span',days===1?'day':'days'));
  else copy(age,'Under 1 day');
  return age;
}
function mentorToday(host,bookings,nearest,now) {
  const head=node('div',null,'ma-heading');
  const calendar=()=>MG.openPricingAdmin?.('availability');
  const availability=button('Availability',calendar,'mw-button ma-availability');
  availability.prepend(icon('calendar'));
  head.append(translated('h1','Today'),availability);
  host.replaceChildren(head);
  if (state.failed) {
    const error=node('div',null,'ma-wide');
    errorPanel(error,state.failed,refreshDashboard);
    host.append(error);
  }
  if (!state.dashboardReady) { if (!state.failed) host.append(skeleton()); return; }
  const queue=MG.workspaceUi.loadedBookings();
  const complete=state.agendaCoverage?.appointmentsComplete;
  const next=node('article',null,'ma-next');
  const current=bookings.find(row=>row.status==='approved' && startOf(row)>0 && startOf(row)<=now && endOf(row)>now &&
    !['completed','cancelled','rescheduling','needs_review'].includes(row.lifecycle));
  const featured=current || nearest;
  next.append(translated('p',current?'In progress':'Next session','ma-tag'));
  if (featured) {
    const when=node('p',null,'ma-when');
    when.append(icon('calendar'),interval(featured));
    next.append(node('h2',featured.topic || label('Mentoring session')),when);
  } else next.append(translated('h2',complete?'No upcoming appointment':'No upcoming appointment in the records checked.'));
  const view=button(featured?'View session':'View sessions',()=>featured ? MG.openSessionBooking(featured.id) : MG.openSessionBooking(),'mw-button ma-view');
  view.append(icon('arrow'));
  next.append(view);
  const attention=node('section',null,'ma-attention');
  attention.append(translated('h2','Needs attention'));
  const approvals=queue?.filter(row=>['approval','overdue'].includes(MG.mentorSessionGroup(row)));
  const refunds=queue?.filter(row=>MG.mentorSessionGroup(row)==='refund');
  const refundTimes=refunds?.map(refundTime) || [];
  const oldest=refundTimes.length && refundTimes.every(Boolean) ? Math.min(...refundTimes) : null;
  const enquiries=state.eventReady && state.readsReady && !state.streamError ?
    eventRows().filter(item=>item.type==='enquiry_received' && isUnread(item)).length : null;
  const tile=(title,glyph,count,go,caption)=>{
    const item=button(null,go,'ma-metric ma-'+glyph);
    const detail=node('span',null,'ma-metric-text');
    detail.append(translated('strong',title));
    if (caption) detail.append(caption);
    const marker=node('span',null,'ma-marker');
    marker.append(icon(glyph));
    item.append(marker,detail,node('b',count ?? '—'),icon('next'));
    attention.append(item);
  };
  const oldestLabel=oldest ? translated('small','Oldest') : null;
  if (oldestLabel) oldestLabel.append(' · ',ageLabel(oldest));
  tile('Booking approvals','calendar-check',approvals?.length,()=>MG.openMentorSessionFilter('needs'));
  tile('Refund pending','refund',refunds?.length,()=>MG.openMentorSessionFilter('refund'),oldestLabel);
  tile('New enquiries','chat',enquiries,()=>MG.navigate({view:'enquiries'}),translated('small','Unread alerts'));
  const scope=translated('p',queue?'Approvals and refunds in loaded sessions':'Open Sessions to check','ma-scope');
  if (queue) scope.append(' · '+queue.length);
  attention.append(scope);
  const quick=node('section',null,'ma-quick');
  const shortcuts=node('div');
  quick.append(translated('h2','Quick actions'),shortcuts);
  for (const [title,glyph,go] of [
    ['Payments','payment',()=>MG.navigate({view:'payments'})],
    ['Enquiries','chat',()=>MG.navigate({view:'enquiries'})],
    ['Calendar','calendar',calendar],
    ['Find a booking','search',()=>MG.openMentorSessionFilter('all')]
  ]) {
    const item=button(title,go,'ma-shortcut ma-'+(glyph==='search'?'find':glyph));
    item.prepend(icon(glyph));
    item.append(icon('next'));
    shortcuts.append(item);
  }
  host.append(next,attention,quick);
  const more=node('details',null,'mentor-summary ma-wide');
  more.append(translated('summary','Workspace summary'));
  const counts=node('div',null,'mw-metrics');
  counts.append(metric('Today’s appointments',agendaCount(state.todayDate===day.format(now)?state.todayCount:null,complete),'Asia/Kolkata',()=>MG.openSessionBooking()),
    metric('Upcoming',agendaCount(state.upcomingCount,complete),'Paid appointments',()=>MG.openMentorSessionFilter('upcoming')),
    metric('Needs review',agendaCount(state.attentionCount,complete),'Session outcomes and rescheduling',()=>MG.openMentorSessionFilter('outcome')));
  for (const [group,title] of [['approval','Awaiting approval'],['overdue','Overdue approval'],['approved','Approved']]) {
    counts.append(metric(title,queue?.filter(row=>MG.mentorSessionGroup(row)===group).length ?? '—','Loaded sessions',()=>MG.openMentorSessionFilter(group)));
  }
  more.append(counts);
  if (host.dataset.expanded==='true') more.open=true;
  more.addEventListener('toggle',()=>{ if (more.isConnected) host.dataset.expanded=String(more.open); });
  host.append(more);
  if (state.agendaCoverage && !complete) host.append(translated('p','Some booking counts cover only the records checked. Open Sessions for more.','mw-muted ma-wide'));
  const today=bookings.filter(row=>startOf(row) && day.format(startOf(row))===day.format(now)).sort((a,b)=>startOf(a)-startOf(b));
  if (today.length) {
    const appointments=node('section',null,'mw-card mw-today-appointments ma-wide');
    appointments.append(translated('h2','Today’s appointments'));
    for (const row of today.slice(0,6)) appointments.append(button([row.topic,row.studentName,interval(row)].filter(Boolean).join(' · '),
      ()=>MG.openSessionBooking(row.id),'mw-line mw-metric-link'));
    host.append(appointments);
  }
}
function dashboard() {
  const host = id('mentorDashboard');
  if (host && MG.state.googleUid) {
    if (MG.currentMentorRoute?.().view === 'home') MG.renderStudentHome?.(host, {});
    return;
  }
  if (!host || !state.owner) return;
  const { admin } = state.owner;
  const now = Date.now();
  const profile = MG.state.data?.profile || {};
  const name = String(profile.name || profile.fullName || '');
  const bookings = state.bookings.map(bookingState).filter(row=>isPaid(row) && row.refundRequest?.status!=='pending');
  const upcoming = bookings.filter(row => row.status === 'approved' && startOf(row) > now &&
    !['cancelled','completed','needs_review','rescheduling','awaiting_outcome'].includes(row.lifecycle || row.session?.status))
    .sort((a,b) => startOf(a) - startOf(b));
  const nearest = upcoming[0];
  if (admin) {
    if(MG.currentMentorRoute?.().view==='home'){
      id('mentorTestimonials')?.classList.remove('hidden');
      MG.loadMentorTestimonials?.();
    }
    return mentorToday(host,bookings,nearest,now);
  }
  const liveSession=bookings.find(row=>row.status==='approved' && startOf(row) && startOf(row)<=now && endOf(row)>now &&
    !['cancelled','completed','needs_review','rescheduling','awaiting_outcome'].includes(row.lifecycle || row.session?.status));
  if (MG.renderStudentHome?.(host,state,liveSession || nearest)) {
    if (MG.currentMentorRoute?.().view === 'home') {
      for (const name of ['vksYoutubeShowcase','mentorTestimonials','mentorFounder']) id(name)?.classList.remove('hidden');
      MG.observeYoutubeShowcase?.();
    }
    const requested = state.bookings.find(row => {
      const recent = now - Number(row.createdAt || 0) < 24 * 60 * 60 * 1000;
      return recent && ['verification_pending','support_required','needs_payment_check'].includes(row.paymentState);
    });
    if (requested) {
      const notice = node('section',null,'mw-card ml-payment-notice');
      notice.append(copy(node('h2'),'Booking payment needs attention'),button('Check payment status',() => MG.openSessionBooking(requested.id)));
      host.insertBefore(notice,host.children[1] || null);
    }
    const newNotices=eventRows().filter(isUnread).length;
    if (newNotices) {
      const notices=node('section',null,'mw-card');
      notices.append(translated('h2','Notifications'),button(String(newNotices)+' · '+label('Notifications'),()=>MG.openWorkspaceNotifications()));
      host.append(notices);
    }
    if (state.failed) { const error=node('div'); errorPanel(error,state.failed,refreshDashboard); host.append(error); }
    if (['learning','lesson'].includes(MG.currentMentorRoute?.().view)) MG.refreshLearningDestination?.();
    return;
  }
  const hero = node('div', null, 'mw-hero');
  const text = node('div');
  const title = node('h1');
  if (!name) copy(title, 'Welcome to Mentor');
  else title.append(window.MentorLocale?.label('Welcome') || 'Welcome', ', ' + name.split(' ')[0]);
  text.append(title);
  const actions = node('div', null, 'mw-actions');
  actions.append(button(label('Fast Booking'), fast, 'mw-button mw-primary'), button('Explore learning', () => MG.navigate ? MG.navigate({ view:'explore' }) : scroll('categoryPicker'), 'mw-button mw-on-hero'));
  hero.append(text, actions);
  host.replaceChildren(hero);

  if (state.failed) {
    const error = node('div');
    errorPanel(error, state.failed, refreshDashboard);
    host.append(error);
  }
  if (!state.dashboardReady && !bookings.length) {
    if (!state.failed) host.append(skeleton());
    return;
  }
  const grid = node('div', null, 'mw-metrics');
  grid.append(metric('Awaiting confirmation', bookings.filter(row => row.status === 'pending').length, 'Paid bookings', () => MG.openSessionBooking()),
    metric('Unread messages', unreadChats(), 'Booking chat', () => MG.openWorkspaceChats()),
    metric('Payments', 'Receipts', 'View your history', () => MG.openPaymentLedger()));

  const next = node('article', null, 'mw-card mw-next');
  next.append(copy(node('p', null, 'mw-kicker'), 'Your next appointment'));
  if (nearest) {
    const confirmed = nearest.status === 'approved';
    next.append(node('h2', nearest.topic || 'Mentoring session'), node('p', interval(nearest)),
      node('p', confirmed ? (hasLink(nearest) ? 'Appointment confirmed · Meeting link available' : 'Appointment confirmed · Awaiting meeting link') : 'Payment verified · Awaiting Mentor approval', 'mw-status'),
      node('p', [MG.TRACKS?.[nearest.track]?.name, MG.formatBookingDuration?.(nearest.hours), money(nearest.amount * 100)].filter(Boolean).join(' · ')));
    if (nearest.session?.notes || nearest.mentorNotes) next.append(node('p', nearest.session?.notes || nearest.mentorNotes));
    const links = node('div', null, 'mw-actions');
    if (hasLink(nearest)) links.append(button('Join session', async () => {
      try { const response = await call('getBookingSessionLink', { bookingId:nearest.id }); if (response.url) window.location.assign(response.url); }
      catch (error) { MG.showToast(message(error)); }
    },'mw-button mw-primary'));
    else links.append(button('View session',()=>MG.openSessionBooking(nearest.id),'mw-button mw-primary'));
    next.append(links);
  } else {
    next.append(copy(node('h2'), !state.dashboardReady ? 'Loading appointments…' : 'No upcoming appointment'),
      button('Find an appointment', fast));
  }
  host.append(next,grid);
}

function paint() {
  if (paintFrame) return;
  paintFrame=requestAnimationFrame(()=>{
    paintFrame=null;
    changeCounts();
    const view=MG.currentMentorRoute?.().view;
    if (!view || view === 'home') dashboard();
    else if (['learning','lesson'].includes(view)) MG.refreshLearningDestination?.();
  });
}

function refreshDashboard() {
  const owner=state.owner;
  if (!owner || MG.state.viewingAs) return Promise.resolve();
  if (dashboardRequest?.owner===owner) return dashboardRequest.promise;
  const request={owner};
  dashboardRequest=request;
  request.promise=(async()=>{
    const started = performance.now();
    try {
      const result=await (owner.admin ? call('getBookingSessionDashboard',{todayOnly:true,appointmentHistoryVersion:1}) : sessionList());
      if (!matches(owner)) return;
      state.bookings=result.bookings || [];
      state.pendingFromQueue=result.pendingPaidCount ?? null;
      state.upcomingCount=result.upcomingCount ?? null;
      state.attentionCount=result.attentionCount ?? null;
      state.todayCount=result.todayCount ?? null;
      state.todayDate=result.todayDate ?? null;
      state.agendaCoverage=result.coverage || null;
      state.failed=null; state.dashboardReady=true;
      if (new URLSearchParams(location.search).get('mentorTiming') === '1') {
        performance.measure(owner.admin ? 'Mentor Today request' : 'Mentor student dashboard request',
          { start: started, end: performance.now() });
      }
    } catch(error) {
      if (matches(owner)) state.failed=error;
    } finally {
      if (dashboardRequest===request) dashboardRequest=null;
      if (matches(owner)) {
        paint();
        if (dashboardDirty) { dashboardDirty=false; void refreshDashboard(); }
      }
    }
  })();
  return request.promise;
}

function watchScope(path, options, apply) {
  const owner=state.owner;
  state.stops.push(watch(path,options,value=>{
    if (!matches(owner)) return;
    apply(value || {});
    paint();
  },error=>{
    if (!matches(owner)) return;
    state.streamError=error;
    paint();
  }));
}

function scheduleDashboard() {
  lists.clear();
  clearTimeout(reloadTimer);
  reloadTimer=setTimeout(()=>{
    if (dashboardRequest) dashboardDirty=true;
    else void refreshDashboard();
  },250);
}

function availableList(selected = '') {
  const full = lists.get('');
  return !selected || full?.data?.bookings.some(row => row.id === selected) ? full : lists.get(selected);
}

function bookingState(row) {
  const current = availableList(row.id)?.data?.bookings.find(item=>item.id===row.id) || row;
  return refundUpdates.has(row.id) ? {...current,refundRequest:refundUpdates.get(row.id)} : current;
}
MG.syncSessionRefundPending = (bookingId,intent,at) => {
  if (!state.owner?.admin || !matches(state.owner)) return;
  refundUpdates.set(bookingId,{status:'pending',intent,at});
  paint();
  MG.refreshWorkspaceChatInbox?.();
};

function sessionList(selected='') {
  const owner=state.owner;
  if (!owner || !matches(owner) || MG.state.viewingAs) return Promise.reject(Object.assign(new Error(),{code:'unauthenticated'}));
  selected=owner.admin ? selected : '';
  const previous=availableList(selected);
  if (previous && (!previous.at || Date.now()-previous.at<45000)) return previous.promise;
  const key = previous && previous === lists.get('') ? '' : selected;
  if (key && !previous && lists.get('')?.at === 0) {
    return lists.get('').promise.then(result => result.bookings.some(row => row.id === key) ? result : sessionList(key));
  }
  if (lists.size>=8 && !previous) lists.delete(lists.keys().next().value);
  const entry={at:0};
  const options={appointmentHistoryVersion:1,...(owner.admin ? {workspaceQueue:true,...(key ? {bookingId:key} : {})} : {})};
  entry.promise=call('getBookingSessionDashboard',options).then(result=>{
    if (!matches(owner)) throw Object.assign(new Error(),{code:'unauthenticated'});
    entry.at=Date.now();
    entry.data=result;
    for (const row of result.bookings || []) {
      if (row.refundRequest?.status === 'pending' || row.paymentStatus === 'refunded') refundUpdates.delete(row.id);
    }
    if (owner.admin) paint();
    return result;
  }).catch(error=>{
    if (lists.get(key)===entry) lists.delete(key);
    throw error;
  });
  lists.set(key,entry);
  return entry.promise;
}

MG.startWorkspace = function(force = false) {
  if (initializing && !force) return initializing;
  const authStart=start;
  const request=(async()=>{
    const user=await bridge()?.waitForAuth?.();
    const uid=user?.uid;
    if (authStart!==start) return;
    if (!uid || user.isAnonymous || !bridge()?.watchWorkspace || MG.state.googleUid) { reset(); return; }
    if ((MG.SECURE_DATA_ENABLED || MG.SECURE_BOOKINGS_ENABLED) && !await MG.verifiedFirebaseSession?.()) {
      if (authStart===start) reset();
      return;
    }
    const admin=Boolean(MG.state.isMentor || (await user.getIdTokenResult()).claims.admin===true);
    if (authStart!==start || bridge().auth.currentUser?.uid!==uid) return;
    if (!force && state.owner?.uid===uid && state.owner.admin===admin) return;
    reset();
    const owner={uid,admin};
    Object.assign(state,{owner,range:{from:day.format(Date.now()-29*86400000),to:day.format(Date.now())}});
    document.body.classList.add('mw-workspace');
    document.body.classList.toggle('ma-admin',admin);
    if (admin && /^\d$/.test(id('profileAvatarBtn')?.textContent.trim())) id('profileAvatarBtn').textContent='M';
    navigation();
    dashboard();
    MG.refreshPushSettings?.();
    const base='mentor_v3/';
    watchScope(base+(admin?'workspaceMentorInbox':'workspaceChatInbox/'+uid),{},value=>{ state.inbox=value; });
    watchScope(base+(admin?'workspaceMentorEvents':'workspaceEvents/'+uid),{},value=>{
      const bookingEvents=Object.entries(value).filter(([,item])=>item.bookingId &&
        titles[item.type] && item.type!=='booking_resource');
      const needsRefresh=bookingEvents.some(([key,item])=>state.events[key]?.at!==item.at);
      if (state.eventReady && needsRefresh) scheduleDashboard();
      state.events=value;
      state.eventReady=true;
    });
    watchScope(base+'workspaceNotificationReads/'+uid,{},value=>{ state.reads=value; state.readsReady=true; });
    await refreshDashboard();
    if (admin && matches(owner)) {
      const prefetch = () => { if (matches(owner) && !document.hidden) void sessionList().catch(()=>{}); };
      if (window.requestIdleCallback) requestIdleCallback(prefetch,{timeout:1600});
      else setTimeout(prefetch,1000);
    }
    if (!admin && matches(owner)) {
      void MG.recordLearningActivity?.();
      setTimeout(()=>{ if (matches(owner)) void MG.consumeEnquiryLink?.(uid); },200);
    }
  })().finally(()=>{ if (initializing===request) initializing=null; });
  initializing=request;
  return request;
};

MG.workspaceUi = { id,node,copy,button,icon,clock,time,day,money,state,bridge,call,watch,matches,message,errorPanel,skeleton,openPanel,onClose,navigation,
  refreshDashboard,sessionList,bookingState,refundTime,ageLabel,loadedBookings:()=>availableList()?.data?.bookings?.map(bookingState),invalidateSessions:()=>lists.clear(),renderDashboard:dashboard,refreshNoticeCounts:changeCounts,interval,unreadChats };
document.addEventListener('DOMContentLoaded', () => {
  const dialog = currentPanel();
  if (!dialog) return;
  id('mentorWorkspaceClose').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    closePanel?.();
    closePanel = null;
    state.tab = '';
    id('mentorWorkspaceBody').replaceChildren();
    document.body.classList.remove('mw-modal-open');
    if (previousFocus?.isConnected) previousFocus.focus();
  });
  window.addEventListener('mentor-auth-changed', () => {
    if (!state.owner || !matches(state.owner)) {
      initializing=null;
      reset();
    }
  });
  document.addEventListener('visibilitychange',() => {
    if (!document.hidden && state.owner?.admin && state.todayDate && state.todayDate!==day.format(Date.now())) {
      void refreshDashboard();
    }
  });
  window.addEventListener('pagehide', event => {
    if (!event.persisted) { initializing=null; reset(); }
  });
  window.addEventListener('pageshow', () => { if (!id('app')?.classList.contains('hidden')) void MG.startWorkspace().catch(() => {}); });
  new MutationObserver(navigation).observe(document.documentElement, { attributes:true, attributeFilter:['lang'] });
  document.addEventListener('mentor-language-changed', () => {
    // The router already repaints lessons and learning. Avoid a second render that resets the answer.
    if (state.owner?.admin || MG.currentMentorRoute?.().view === 'home') dashboard();
  });
  const overlays = ['bookingModal','pricingAdminModal','historyModal','mentorSessionsDialog','mentorWorkspaceDialog'].map(id).filter(Boolean);
  const overlayObserver = new MutationObserver(() => {
    document.body.classList.toggle('mw-modal-open', overlays.some(element => element.tagName === 'DIALOG'
      ? element.open && !element.hasAttribute('data-mentor-inline') : !element.classList.contains('hidden') && element.style.display !== 'none'));
  });
  overlays.forEach(element => overlayObserver.observe(element, { attributes:true, attributeFilter:['class','style','open','data-mentor-inline'] }));
  document.body.classList.add('mw-layout');
  navigation();
});
})(window.MG);
