(function (MG, ui) {
'use strict';
const { node, copy, button, state, day, time, call, watch, bridge, message, openPanel, onClose, interval } = ui;
const label = value => MG.launchText?.(value) || value;
const messageTime = new Intl.DateTimeFormat('en-IN', { timeZone:'Asia/Kolkata', hour:'numeric', minute:'2-digit' });
const historySize = 35;
let inboxHost, chatFilters, requestedChat, pendingChatRoute, inboxOwner, inboxRows=[], inboxReady=false;
const drafts=new Map();
const positions=new Map();
const chatOpenings=new Map();
function remember(map,key,value) {
  if (map.has(key)) map.delete(key);
  map.set(key,value);
  if (map.size>20) map.delete(map.keys().next().value);
}
window.addEventListener('mentor-auth-changed',()=>{
  if (inboxOwner?.uid===bridge()?.auth.currentUser?.uid) return;
  pendingChatRoute=null;
  inboxOwner=null; inboxRows=[]; inboxReady=false;
  drafts.clear(); positions.clear(); chatOpenings.clear();
});
let chatMode = 'active', inboxSearch;
const isArchived = row => row.lifecycle === 'completed' || row.session?.status === 'completed' || !!state.inbox[row.id]?.closed;

function inbox() {
  if (!inboxHost?.isConnected || state.tab !== 'chats') return;
  const rows=inboxReady ? inboxRows : state.bookings;
  const eligible = rows.filter(row => row.paymentStatus === 'paid' && row.paymentFinalizedAt &&
    ['pending','approved'].includes(row.status));
  if (state.chatError && !eligible.length) {
    ui.errorPanel(inboxHost, state.chatError, () => MG.startWorkspace(true));
    return;
  }
  if (requestedChat) {
    const selected = eligible.find(row => row.id === requestedChat);
    if (selected) {
      requestedChat = '';
      chatMode = isArchived(selected) ? 'archived' : 'active';
      void MG.openBookingChat(selected);
      return;
    }
  }
  const archived = chatMode === 'archived';
  for (const control of chatFilters?.children || []) control.setAttribute('aria-pressed', String(control.dataset.mode === chatMode));
  const term=inboxSearch?.value.trim().toLocaleLowerCase();
  const conversations = eligible.filter(row => {
    if (chatMode==='unread' && (isArchived(row) || !state.inbox[row.id]?.unread)) return false;
    if (!['all','unread'].includes(chatMode) && isArchived(row)!==archived) return false;
    return !term || [row.studentName,row.topic,row.id,state.inbox[row.id]?.last?.body].some(value=>String(value||'').toLocaleLowerCase().includes(term));
  });
  conversations.sort((a,b) => (state.inbox[b.id]?.at || b.createdAt || 0) - (state.inbox[a.id]?.at || a.createdAt || 0));
  if (!conversations.length) {
    inboxHost.replaceChildren(copy(node('p', null, 'mw-empty'), inboxReady ? (term || chatMode==='unread' ? 'No matching conversations.' : archived ? 'No archived booking chats.' : 'No active booking chats.') : 'Loading conversations…'));
    return;
  }
  inboxHost.replaceChildren(...conversations.map(original => {
    const row = ui.bookingState?.(original) || original;
    const item = state.inbox[row.id];
    const readOnly=isArchived(row);
    const unread = !readOnly && Number(item?.unread) > 0;
    const entry = button(null, () => MG.openBookingChat(row), 'mw-line mw-chat-entry' + (unread ? ' mw-unread' : ''));
    const name = state.owner.admin ? row.studentName || 'Student' : 'Mentor';
    const initials = node('span',name.trim().split(/\s+/).slice(0,2).map(word=>Array.from(word)[0]).join('').toUpperCase(),'mw-chat-avatar');
    initials.setAttribute('aria-hidden','true');
    const detail = node('div');
    const bookingLabel = row.refundRequest?.status === 'pending' ? 'Refund pending'
      : readOnly ? 'Completed' : row.status === 'approved' ? 'Confirmed' : 'Awaiting approval';
    const title=node('strong',name);
    const preview=node('p',item?.last?.body);
    if (!item?.last?.body) copy(preview,readOnly?'Read-only history':'Start the conversation');
    const subtitle=node('small');
    if (state.owner.admin && row.topic) subtitle.append(row.topic+' · ');
    subtitle.append(interval(row)+' · ',copy(node('span'),bookingLabel));
    detail.append(title,preview,subtitle);
    entry.append(initials,detail);
    const meta = node('div', null, 'mw-chat-entry-meta');
    if (item?.last && item.at) {
      const sameDay=day.format(item.at)===day.format(Date.now());
      const stamp=node('small',sameDay || !state.owner.admin ? messageTime.format(item.at) :
        new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short'}).format(item.at));
      stamp.title = time(item.at);
      meta.append(stamp);
    }
    if (unread) {
      const count = node('b', String(item.unread), 'mw-chip');
      count.setAttribute('aria-label', label('Unread messages') + ': ' + item.unread);
      meta.append(count);
    }
    entry.append(meta);
    return entry;
  }));
}
MG.refreshWorkspaceChatInbox = inbox;
MG.openWorkspaceChats = (bookingId = '', mode = 'active') => {
  const owner=state.owner;
  if (!owner) return;
  const host = openPanel('chats', owner.admin ? 'Inbox' : 'Messages', owner.admin?'':'Verified bookings');
  if (!host) return;
  if (inboxOwner!==owner) { inboxOwner=owner; inboxRows=[]; inboxReady=false; }
  state.chatError=null;
  requestedChat = typeof bookingId === 'string' ? bookingId : '';
  chatMode = owner.admin && mode==='active' ? 'all' : mode;
  inboxSearch=null;
  const routeRow = pendingChatRoute?.owner === owner && pendingChatRoute.row.id === requestedChat ? pendingChatRoute.row : null;
  pendingChatRoute = null;
  const selected = requestedChat && (routeRow || (inboxReady ? inboxRows : state.bookings).find(row => row.id === requestedChat));
  if (selected?.paymentStatus === 'paid' && selected.paymentFinalizedAt && ['pending','approved'].includes(selected.status)) {
    requestedChat = '';
    void MG.openBookingChat(selected);
    return;
  }
  chatFilters = node('div', null, 'mw-actions mw-chat-filters');
  if (owner.admin) {
    const search=node('label',null,'ma-search');
    inboxSearch=node('input');
    inboxSearch.type='search';
    inboxSearch.placeholder=label('Search messages');
    inboxSearch.setAttribute('aria-label',inboxSearch.placeholder);
    for (const attr of ['placeholder','aria-label']) window.MentorLocale?.attribute(inboxSearch,attr,'Search messages');
    inboxSearch.addEventListener('input',inbox);
    search.append(ui.icon('search'),inboxSearch);
    host.append(search);
  }
  const filters=owner.admin ? [['all','All'],['unread','Unread'],['archived','Archived']] : [['active','Active chats'],['archived','Archived chats']];
  for (const [value,title] of filters) {
    const control = button(title, () => { chatMode = value; requestedChat = ''; inbox(); });
    control.dataset.mode = value;
    chatFilters.append(control);
  }
  inboxHost = node('div',null,owner.admin?'ma-conversations':'');
  host.append(chatFilters,inboxHost);
  if (owner.admin) host.append(button('Enquiries',()=>MG.navigate({view:'enquiries'}),'mw-button ma-inbox-enquiries'));
  const target=inboxHost;
  inbox();
  void ui.sessionList(requestedChat).then(result=>{
    if (!ui.matches(owner) || target!==inboxHost || !target.isConnected) return;
    inboxRows=result.bookings || []; inboxReady=true;
    inbox();
  }).catch(error=>{
    if (!ui.matches(owner) || target!==inboxHost || !target.isConnected) return;
    state.chatError=error;
    ui.errorPanel(target,error,()=>MG.openWorkspaceChats(bookingId,mode));
  });
  if (!owner.inboxInitialized) {
    owner.inboxInitialized=true;
    void call('getWorkspaceChatInbox').catch(()=>{ if (ui.matches(owner)) owner.inboxInitialized=false; });
  }
};

MG.openBookingChat = async function(row) {
  if (!state.owner || MG.state.viewingAs) return;
  if (MG.navigate && MG.currentMentorRoute?.().view !== 'chats') {
    pendingChatRoute = {owner:state.owner,row};
    MG.navigate({ view:'chats', booking:row.id });
    return;
  }
  const owner = state.owner;
  const partner = owner.admin ? row.studentName || 'Student' : 'Mentor';
  const host = openPanel('chat', partner, [row.topic, interval(row)].filter(Boolean).join(' · '));
  if (!host) return;
  const params = { bookingId: row.id, ...(owner.admin ? { uid: row.uid } : {}) };
  const path = 'mentor_v3/bookingMessages/' + row.id;
  const role = owner.admin ? 'mentor' : 'student';
  let closed = false, initial = true, metadata = {}, lastMark = '', history = {}, live = {}, latestPrevious = '';
  let readOnly = row.session?.status === 'completed' || !!state.inbox[row.id]?.closed;
  const pending = new Map(), stops = [];
  const viewKey=owner.uid+':'+row.id;
  const bubbles=new Map(), dividers=new Map(), optimistic=new Map();
  let position=positions.get(viewKey);
  let list;
  let stopViewport = () => {};
  const handleVisibility = () => markVisible();
  onClose(() => {
    if (list && ui.matches(owner)) remember(positions,viewKey,{top:list.scrollTop,bottom:atBottom()});
    closed = true;
    stops.forEach(stop => stop());
    stopViewport();
    document.removeEventListener('visibilitychange', handleVisibility);
    document.removeEventListener('mentor-language-changed', updateInputLabels);
  });
  host.append(ui.skeleton());
  try {
    let opening=chatOpenings.get(viewKey);
    if (opening?.owner !== owner || Date.now() >= opening.until) {
      opening={owner,until:Date.now()+30000,promise:call('openBookingChat',params)};
      remember(chatOpenings,viewKey,opening);
    }
    const result=await opening.promise;
    readOnly ||= !!result.closedAt;
  }
  catch (error) {
    if (chatOpenings.get(viewKey)?.owner===owner) chatOpenings.delete(viewKey);
    if (!closed) ui.errorPanel(host, error, () => MG.openBookingChat(row));
    return;
  }
  if (closed || !ui.matches(owner)) return;
  host.replaceChildren();
  const bar = node('div', null, 'mw-chat-tools');
  const connection = copy(node('span', null, 'mw-muted'), 'Connecting…');
  const archive = copy(node('span', null, 'mw-muted'), 'Completed conversation · read-only');
  archive.hidden = !readOnly;
  connection.setAttribute('role', 'status');
  const loadOlder = button('Load older messages', more);
  const newest = button('New messages ↓', goLatest, 'mw-button mw-primary');
  newest.hidden = true;
  const actions = node('details', null, 'mw-chat-actions');
  actions.hidden = true;
  actions.append(copy(node('summary', null, 'mw-button'), 'Conversation options'), loadOlder);
  bar.append(button('All chats', () => MG.navigate && MG.currentMentorRoute?.().booking
    ? MG.navigate({ view:'chats' }, true) : MG.openWorkspaceChats('', readOnly ? 'archived' : 'active')),
    button('Session details',()=>MG.openSessionBooking(row.id)), actions, connection, archive);
  list = node('div', null, 'mw-chat-list');
  list.setAttribute('role','log');
  const historyPane = node('div', null, 'mw-chat-history');
  historyPane.append(list, newest);
  const form = node('form', null, 'mw-compose');
  const input = node('textarea');
  input.maxLength = 1000;
  input.rows = 2;
  input.value=readOnly ? '' : drafts.get(viewKey) || '';
  input.addEventListener('input',()=>{
    if (!ui.matches(owner)) return;
    if (input.value) remember(drafts,viewKey,input.value);
    else drafts.delete(viewKey);
    send.disabled = !input.value.trim();
  });
  const send = node('button', null, 'mw-button mw-primary mw-chat-send');
  const sendIcon = node('i', null, 'fa-solid fa-paper-plane');
  sendIcon.setAttribute('aria-hidden', 'true');
  send.append(sendIcon, copy(node('span'), 'Send'));
  send.type = 'submit';
  send.disabled = !input.value.trim();
  form.append(input, send);
  host.append(bar, historyPane);
  if (!readOnly) host.append(form);
  const panel = host.closest('dialog');
  const viewport = window.visualViewport;
  const syncViewport = () => {
    const keyboard = document.activeElement === input && viewport && window.innerHeight - viewport.height > 100;
    panel?.classList.toggle('mw-chat-keyboard', Boolean(keyboard));
    document.body.classList.toggle('mw-chat-keyboard-open', Boolean(keyboard));
    if (viewport) panel?.style.setProperty('--mw-chat-viewport', viewport.height + 'px');
  };
  viewport?.addEventListener('resize', syncViewport);
  input.addEventListener('focus', syncViewport);
  input.addEventListener('blur', syncViewport);
  syncViewport();
  stopViewport = () => {
    viewport?.removeEventListener('resize', syncViewport);
    panel?.style.removeProperty('--mw-chat-viewport');
    panel?.classList.remove('mw-chat-keyboard');
    document.body.classList.remove('mw-chat-keyboard-open');
  };
  function updateInputLabels() {
    list.setAttribute('aria-label', label('Booking messages'));
    input.placeholder = label('Write a message…');
    input.setAttribute('aria-label', label('Message about this booking'));
  }
  updateInputLabels();
  document.addEventListener('mentor-language-changed', updateInputLabels);
  list.addEventListener('scroll', markVisible, { passive:true });
  document.addEventListener('visibilitychange', handleVisibility);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const body = input.value.trim();
    if (!body || readOnly || !ui.matches(owner)) return;
    drafts.delete(viewKey);
    const clientId = crypto.randomUUID();
    input.value = '';
    send.disabled = true;
    submit(clientId, body);
  });
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing && matchMedia('(pointer: fine)').matches) {
      event.preventDefault(); form.requestSubmit();
    }
  });
  const separated = new Intl.DateTimeFormat('en-IN', { timeZone:'Asia/Kolkata', dateStyle:'medium' });
  function chronology() { return Object.values({ ...history, ...live }).sort((a,b) => a.id.localeCompare(b.id)); }
  function atBottom() { return list.scrollHeight - list.scrollTop - list.clientHeight < 48; }
  function goLatest() { list.scrollTop = list.scrollHeight; newest.hidden = true; markVisible(); }
  function markVisible() {
    if (closed || readOnly || document.hidden || !atBottom()) return;
    const last = chronology().findLast(item => item.sender !== role);
    if (!last || last.id === lastMark || last.ordinal <= (metadata.seen?.[role] || 0)) return;
    lastMark = last.id;
    void call('markBookingChatRead', { ...params, through:last.id }).catch(() => { if (lastMark === last.id) lastMark = ''; });
  }
  const empty=node('p',null,'mw-empty');
  function messageBubble(row) {
    let entry=bubbles.get(row.id);
    const own=row.sender===role;
    if (!entry) {
      const bubble=node('article',null,'mw-bubble'+(own?' mw-outgoing':''));
      bubble.dataset.messageId=row.id;
      bubble.tabIndex=0;
      const body=node('p',row.body), status=node('small');
      const menu=node('details',null,'v52-message-menu');
      const options = node('summary', '⋯', 'mw-message-options');
      options.setAttribute('aria-label', label('Message options'));
      menu.append(options);
      menu.append(button('Copy message',async()=>{
        try { await navigator.clipboard.writeText(body.textContent); copy(connection,'Copied'); }
        catch { copy(connection,'Copy unavailable'); }
        menu.open=false;
      },'mw-button'));
      bubble.addEventListener('contextmenu',event=>{
        if (event.target.closest('button, summary')) return;
        event.preventDefault(); menu.open=true; menu.querySelector('summary').focus();
      });
      bubble.append(body,status,menu);
      entry={bubble,body,status};
      bubbles.set(row.id,entry);
    }
    const read=(metadata.seen?.[own && role==='mentor'?'student':'mentor'] || 0) >= row.ordinal;
    const caption=messageTime.format(row.at)+(own?' · '+label(read?'Read':'Sent'):'');
    if (entry.body.textContent!==row.body) entry.body.textContent=row.body;
    if (entry.status.textContent!==caption) entry.status.textContent=caption;
    entry.status.title = time(row.at);
    return entry.bubble;
  }
  function render() {
    if (closed || !ui.matches(owner)) return;
    const stick=initial ? (position?.bottom ?? true) : atBottom();
    const offset=initial ? (position?.top ?? 0) : list.scrollTop;
    const rows=chronology();
    const elements=[], seenDays=new Set(), seenIds=new Set();
    for (const row of rows) {
      const key=day.format(row.at);
      if (!seenDays.has(key)) {
        seenDays.add(key);
        if (!dividers.has(key)) dividers.set(key,node('div',separated.format(row.at),'mw-date-divider'));
        elements.push(dividers.get(key));
      }
      seenIds.add(row.id);
      elements.push(messageBubble(row));
    }
    for (const [key] of bubbles) if (!seenIds.has(key)) bubbles.delete(key);
    for (const [key] of dividers) if (!seenDays.has(key)) dividers.delete(key);
    for (const [clientId,item] of pending) {
      if (item.id && (live[item.id] || history[item.id])) { pending.delete(clientId); continue; }
      let bubble=optimistic.get(clientId);
      const status = item.failed ? 'Could not send' : item.id ? 'Sent' : 'Sending…';
      if (!bubble || bubble.dataset.status!==status) {
        bubble=node('article',null,'mw-bubble mw-outgoing');
        bubble.dataset.status=status;
        bubble.append(node('p',item.body),copy(node('small'),status));
        if (item.failed) bubble.append(button('Retry',()=>submit(clientId,item.body),'mw-copy'));
        optimistic.set(clientId,bubble);
      }
      elements.push(bubble);
    }
    for (const [key] of optimistic) if (!pending.has(key)) optimistic.delete(key);
    if (!elements.length) {
      const labelText=readOnly?'No messages were exchanged.':'Start the conversation about this booking.';
      if (empty.dataset.label!==labelText) { empty.dataset.label=labelText; copy(empty,labelText); }
      elements.push(empty);
    }
    const keep=new Set(elements);
    for (const child of [...list.children]) if (!keep.has(child)) child.remove();
    let next=list.firstChild;
    for (const element of elements) {
      if (element===next) next=next.nextSibling;
      else list.insertBefore(element,next);
    }
    const latest=rows.at(-1)?.id;
    if (stick) goLatest();
    else {
      list.scrollTop=offset;
      if (!initial && latest && latest!==latestPrevious) newest.hidden=false;
    }
    if (rows.length || !initial) { initial=false; position=null; }
    latestPrevious=latest;
  }
  async function more() {
    const first = chronology()[0]?.id;
    if (!first) return;
    const top = list.scrollTop;
    const height = list.scrollHeight;
    loadOlder.disabled = true;
    try {
      const records = await bridge().readWorkspace(path + '/timeline', { limit:historySize, before:first }) || {};
      if (closed) return;
      history = { ...records, ...history };
      if (Object.keys(records).length < historySize) loadOlder.hidden = true;
      render();
      list.scrollTop = top + list.scrollHeight - height;
    } catch (error) { connection.textContent = message(error); }
    finally { loadOlder.disabled = false; }
  }
  async function submit(clientId, body) {
    if (readOnly || !ui.matches(owner)) return;
    pending.set(clientId, { body });
    render();
    goLatest();
    try {
      const result = await call('sendBookingMessage', { ...params, clientId, body });
      if (closed || readOnly) return;
      if (live[result.id]) pending.delete(clientId);
      else pending.set(clientId, { body, id: result.id });
    } catch { if (!closed && !readOnly) pending.set(clientId, { body, failed:true }); }
    render();
  }
  function failed(error) { if (!closed) connection.textContent = message(error); }
  stops.push(watch(path + '/timeline', { limit:historySize }, next => {
    if (closed) return;
    const values = next || {};
    Object.entries(live).forEach(([key, value]) => { if (!values[key]) history[key] = value; });
    live = values;
    if (!Object.keys(history).length) loadOlder.hidden = Object.keys(values).length < historySize;
    actions.hidden = loadOlder.hidden;
    render();
  }, failed));
  stops.push(watch(path + '/state', {}, next => {
    if (closed) return;
    metadata = next || {};
    if (metadata.closedAt && !readOnly) {
      readOnly = true;
      drafts.delete(viewKey);
      pending.clear();
      form.remove();
      syncViewport();
      archive.hidden = false;
    }
    render();
  }, failed));
  stops.push(watch('.info/connected', {}, online => { if (!closed) copy(connection, online ? 'Connected' : 'Reconnecting…'); }, failed));
};
})(window.MG, window.MG.workspaceUi);
