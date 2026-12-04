(function (MG, ui) {
'use strict';
const { node, copy, button, state, day, time, call, watch, bridge, message, openPanel, onClose, interval } = ui;
const label = value => MG.launchText?.(value) || value;
const historySize = 35;
let inboxHost, chatFilters, requestedChat, inboxOwner, inboxRows=[], inboxReady=false;
const drafts=new Map();
const positions=new Map();
function remember(map,key,value) {
  if (map.has(key)) map.delete(key);
  map.set(key,value);
  if (map.size>20) map.delete(map.keys().next().value);
}
window.addEventListener('mentor-auth-changed',()=>{
  if (inboxOwner?.uid===bridge()?.auth.currentUser?.uid) return;
  inboxOwner=null; inboxRows=[]; inboxReady=false;
  drafts.clear(); positions.clear();
});
let chatMode = 'active';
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
  const conversations = eligible.filter(row => isArchived(row) === archived);
  conversations.sort((a,b) => (state.inbox[b.id]?.at || b.createdAt || 0) - (state.inbox[a.id]?.at || a.createdAt || 0));
  if (!conversations.length) {
    inboxHost.replaceChildren(copy(node('p', null, 'mw-empty'), inboxReady ? (archived ? 'No archived booking chats.' : 'No active booking chats.') : 'Loading conversations…'));
    return;
  }
  inboxHost.replaceChildren(...conversations.map(row => {
    const item = state.inbox[row.id];
    const entry = button(null, () => MG.openBookingChat(row), 'mw-line mw-chat-entry');
    const name = state.owner.admin ? row.studentName || 'Student' : 'Mentor';
    const detail = node('div');
    detail.append(node('strong', name + ' · ' + row.topic), node('p', item?.last?.body || label(archived ? 'Read-only history' : 'Start the conversation')),
      node('small', interval(row) + ' · ' + label(archived ? 'Completed' : row.status === 'approved' ? 'Confirmed' : 'Awaiting approval')));
    entry.append(detail);
    if (item?.last) entry.append(node('small', time(item.at)));
    if (!archived && item?.unread) entry.append(node('b', String(item.unread), 'mw-chip'));
    return entry;
  }));
}
MG.refreshWorkspaceChatInbox = inbox;
MG.openWorkspaceChats = (bookingId = '', mode = 'active') => {
  const owner=state.owner;
  if (!owner) return;
  const host = openPanel('chats', owner.admin ? 'Inbox' : 'Messages', 'Verified bookings');
  if (!host) return;
  if (inboxOwner!==owner) { inboxOwner=owner; inboxRows=[]; inboxReady=false; }
  state.chatError=null;
  requestedChat = typeof bookingId === 'string' ? bookingId : '';
  chatMode = mode;
  chatFilters = node('div', null, 'mw-actions mw-chat-filters');
  for (const [value,title] of [['active','Active chats'],['archived','Archived chats']]) {
    const control = button(title, () => { chatMode = value; requestedChat = ''; inbox(); });
    control.dataset.mode = value;
    chatFilters.append(control);
  }
  inboxHost = node('div');
  if (owner.admin) chatFilters.append(button('Enquiries',()=>MG.openStudentsEnquiries?.('', 'enquiries')));
  host.append(chatFilters,inboxHost);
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
  const handleVisibility = () => markVisible();
  onClose(() => {
    if (list && ui.matches(owner)) remember(positions,viewKey,{top:list.scrollTop,bottom:atBottom()});
    closed = true;
    stops.forEach(stop => stop());
    document.removeEventListener('visibilitychange', handleVisibility);
    document.removeEventListener('mentor-language-changed', updateInputLabels);
  });
  host.append(ui.skeleton());
  try { readOnly ||= !!(await call('openBookingChat', params)).closedAt; }
  catch (error) { if (!closed) ui.errorPanel(host, error, () => MG.openBookingChat(row)); return; }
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
  bar.append(button('All chats', () => MG.navigate && MG.currentMentorRoute?.().booking
    ? MG.navigate({ view:'chats' }, true) : MG.openWorkspaceChats('', readOnly ? 'archived' : 'active')),
    button('Session details',()=>MG.openSessionBooking(row.id)),loadOlder,connection,archive,newest);
  list = node('div', null, 'mw-chat-list');
  list.setAttribute('role','log');
  const form = node('form', null, 'mw-compose');
  const input = node('textarea');
  input.maxLength = 1000;
  input.rows = 2;
  input.value=readOnly ? '' : drafts.get(viewKey) || '';
  input.addEventListener('input',()=>{
    if (!ui.matches(owner)) return;
    if (input.value) remember(drafts,viewKey,input.value);
    else drafts.delete(viewKey);
  });
  const send = copy(node('button', null, 'mw-button mw-primary'), 'Send');
  send.type = 'submit';
  form.append(input, send);
  host.append(bar, list);
  if (!readOnly) host.append(form);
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
      menu.append(copy(node('summary'),'Message options'));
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
    const caption=time(row.at)+(own?' · '+label(read?'Read':'Sent'):'');
    if (entry.body.textContent!==row.body) entry.body.textContent=row.body;
    if (entry.status.textContent!==caption) entry.status.textContent=caption;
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
      if (!bubble || bubble.dataset.failed!==String(Boolean(item.failed))) {
        bubble=node('article',null,'mw-bubble mw-outgoing');
        bubble.dataset.failed=String(Boolean(item.failed));
        bubble.append(node('p',item.body),copy(node('small'),item.failed?'Could not send':'Sending…'));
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
      archive.hidden = false;
    }
    render();
  }, failed));
  stops.push(watch('.info/connected', {}, online => { if (!closed) copy(connection, online ? 'Connected' : 'Reconnecting…'); }, failed));
};
})(window.MG, window.MG.workspaceUi);
