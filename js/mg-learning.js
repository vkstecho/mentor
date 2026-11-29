(function (MG) {
'use strict';

const settingsKey = 'mentor-learning-v44:';
const draft = { saved: [], goal: '', module: '' };
const trackMatches = { career_ai: ['excel_expert'], packaging: null };
const moduleTopics = {
  pack_capacity:'timestudy', pack_yield:'kpi', pack_metalliser:'met_train',
  pack_5s_manpower:'supskill', pack_cost_troubleshoot:'met_cost', excel_ai:'excel_expert'
};
const filters = new WeakMap();
const local = key => MG.launchText?.(key) || key;
let resources = null;
const goalDrafts = new Map();
window.addEventListener('mentor-auth-changed', () => { resources = null; goalDrafts.clear(); });

function preferencesOwner() {
  const owner = MG.workspaceUi?.state.owner;
  return owner && !owner.admin && !MG.state.viewingAs && owner.uid === window.MentorFB?.auth?.currentUser?.uid ? owner.uid : null;
}

function readPreferences() {
  const uid = preferencesOwner();
  if (!uid) return draft;
  try {
    const row = JSON.parse(localStorage.getItem(settingsKey + uid) || '{}');
    return { saved:Array.isArray(row.saved) ? row.saved.filter(id => MG.TOPICS?.some(topic => topic.id === id)) : [],
      goal:typeof row.goal === 'string' ? row.goal.slice(0,200) : '',
      module:typeof row.module === 'string' ? row.module : '' };
  } catch { return draft; }
}

function savePreferences(values) {
  const uid = preferencesOwner();
  if (!uid) return false;
  try { localStorage.setItem(settingsKey + uid, JSON.stringify({ ...readPreferences(), ...values })); return true; }
  catch { return false; }
}

function toggleSaved(id) {
  const saved = new Set(readPreferences().saved);
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  return savePreferences({ saved:[...saved] });
}

const modules = track => (MG.FREE_PACK_MODULES || []).filter(item => !item.external &&
  (!trackMatches[track] || trackMatches[track].includes(item.id)));
const moduleFor = id => modules('packaging').find(item => item.id === id);
MG.topicLearningModule = id => moduleFor(moduleTopics[id]);
MG.canSaveLearning = () => !!preferencesOwner();
MG.isLearningSaved = id => readPreferences().saved.includes(id);
MG.rememberLearningModule = id => { if (moduleFor(id)) savePreferences({ module:id }); };

function element(tag, label, className) {
  const item = document.createElement(tag);
  if (label != null) item.append(window.MentorLocale?.label(label) || label);
  if (className) item.className = className;
  return item;
}

function button(label, onClick, classes = 'mw-button') {
  const item = element('button', label, classes);
  item.type = 'button';
  item.addEventListener('click', onClick);
  return item;
}

function moduleLink(module) {
  const item = element('a', local(module.title), 'mw-button');
  const url = new URL(module.href, location.href);
  for (const [key, value] of new URLSearchParams(location.search)) {
    if (/^utm_(source|medium|campaign|term|content|id)$/.test(key) && value.length <= 120 && !url.searchParams.has(key)) {
      url.searchParams.set(key, value);
    }
  }
  item.href = url.href;
  item.addEventListener('click', () => {
    MG.rememberLearningModule(module.id);
    window.MentorFunnel?.record('module_start');
  });
  return item;
}
MG.learningModuleLink = moduleLink;

function moduleCard(item) {
  const card = element('article', null, 'mw-card mw-learning-card');
  card.append(element('p','Free learning','mw-kicker'), element('h3',item.title), element('p',item.desc), moduleLink(item));
  return card;
}

MG.learningSaveButton = topic => {
  if (!preferencesOwner()) return null;
  const on = MG.isLearningSaved(topic.id);
  const item = button(on ? 'Remove saved topic' : 'Save topic', event => {
    event.stopPropagation();
    if (!toggleSaved(topic.id)) {
      MG.showToast('Topics could not be saved on this device.');
      return;
    }
    const nowSaved = MG.isLearningSaved(topic.id);
    const label = nowSaved ? 'Remove saved topic' : 'Save topic';
    item.replaceChildren(window.MentorLocale?.label(label) || label);
    item.setAttribute('aria-pressed',String(nowSaved));
    MG.renderCatalog?.();
    MG.workspaceUi?.renderDashboard?.();
    if (!item.isConnected) queueMicrotask(() => {
      const replacement = [...document.querySelectorAll('[data-learning-save="' + topic.id + '"]')]
        .find(node => node.getClientRects().length);
      replacement?.focus();
    });
  });
  item.dataset.learningSave = topic.id;
  item.setAttribute('aria-pressed', String(on));
  return item;
};

MG.renderLearningCatalogue = (grid, track, data) => {
  if (!grid) return;
  let filter = filters.get(grid);
  if (!filter) {
    const controls = element('div', null, 'mw-catalogue-filters');
    const search = element('input');
    search.type = 'search';
    search.placeholder = 'Search topics and modules';
    window.MentorLocale?.attribute(search,'placeholder',search.placeholder);
    const searchLabel = element('label', 'Search topics and modules', 'mw-field');
    const mode = element('select');
    const accessLabel = element('label', 'Show learning', 'mw-field');
    searchLabel.append(search);
    accessLabel.append(mode);
    controls.append(searchLabel, accessLabel);
    grid.before(controls);
    filter = { search, mode };
    filters.set(grid, filter);
    const redraw = () => MG.renderLearningCatalogue(grid, track, MG.state.data || {});
    search.addEventListener('input', redraw);
    mode.addEventListener('change', redraw);
  }
  const { search, mode } = filter;
  const selected = mode.value || 'all';
  const options = [['all','All learning'], ['free','Free learning'], ['paid','Paid mentoring']];
  if (preferencesOwner() || MG.state.isMentor) options.push(['unlocked','Unlocked topics']);
  if (preferencesOwner()) options.push(['saved','Saved topics']);
  if (mode.options.length !== options.length) {
    mode.replaceChildren(...options.map(([value,label]) => {
      const option = element('option',label); option.value = value; return option;
    }));
    mode.value = options.some(([key]) => key === selected) ? selected : 'all';
  }
  const scope = mode.value || 'all';
  const term = search.value.normalize('NFKC').trim().toLocaleLowerCase();
  const includes = values => !term || values.filter(Boolean).join(' ').normalize('NFKC').toLocaleLowerCase().includes(term);
  const rows = (MG.TOPICS || []).filter(topic => {
    if ((topic.track || 'career_ai') !== track) return false;
    const unlocked = !!data.unlocked?.[topic.id];
    const available = MG.topicForNewBooking?.(topic.id) !== false;
    return (available || unlocked) && scope !== 'free' &&
      (scope !== 'paid' || available) && (scope !== 'unlocked' || unlocked) &&
      (scope !== 'saved' || MG.isLearningSaved(topic.id)) &&
      includes([topic.title, MG.topicTitle?.(topic), MG.topicGroup?.(topic), ...(topic.tags || [])]);
  });
  const free = (scope === 'free' || scope === 'all' && (track === 'career_ai' || term))
    ? modules(track).filter(item => includes([item.title,item.desc,local(item.title),local(item.desc)])) : [];
  const groups = new Map();
  for (const topic of rows) {
    const group = MG.topicGroup?.(topic) || local('Mentoring topics');
    if (!groups.has(group)) groups.set(group,[]);
    groups.get(group).push(topic);
  }
  grid.replaceChildren();
  if (free.length) grid.append(element('h3','Free learning','mw-topic-group'), ...free.map(moduleCard));
  for (const [group,topics] of groups) {
    grid.append(element('h3',group,'mw-topic-group'), ...topics.map(topic => MG._buildTopicCard(topic,data)));
  }
  if (!grid.children.length) grid.append(element('p','No learning matches these filters.','mw-empty mw-topic-group'));
  if (track === 'packaging') {
    for (const id of ['flexPackPathsSection','flexPackFreeSection']) {
      const el = document.getElementById(id);
      el?.classList.toggle('hidden', scope !== 'all' || !!term);
    }
  }
};

function loadResources(section, uid, bookings, events) {
  const completed = bookings.filter(row => row.lifecycle === 'completed' && row.paymentStatus === 'paid')
    .sort((a,b) => (b.session?.completedAt || b.createdAt || 0) - (a.session?.completedAt || a.createdAt || 0)).slice(0,3);
  if (!completed.length) {
    section.append(element('p','Resources shared for completed sessions will appear here.'));
    return;
  }
  const event = Math.max(0,...Object.values(events || {}).filter(item => item.type === 'booking_resource').map(item => item.at || 0));
  const key = [uid,event,...completed.map(row => row.id)].join(':');
  if (resources?.key !== key) {
    resources = { key, request:Promise.allSettled(completed.map(async row => {
      const result = await window.MentorFB.callSecure('listBookingResources',{ bookingId:row.id },uid);
      return { row, entries:Array.isArray(result) ? result : [] };
    })) };
  }
  void resources.request.then(results => {
    if (!section.isConnected || preferencesOwner() !== uid) return;
    const added = [];
    for (const item of results) {
      if (item.status !== 'fulfilled') continue;
      for (const entry of item.value.entries) {
        const link = button(null, () => MG.openSessionBooking(item.value.row.id));
        link.append(String(entry.title || item.value.row.topic));
        added.push(link);
      }
    }
    section.append(...added.slice(0,4));
    if (!added.length) section.append(element('p', results.some(item => item.status === 'rejected')
      ? 'Learning resources are temporarily unavailable.' : 'No resources have been shared for these sessions.'));
  });
}

MG.renderLearningHome = (host, workspace) => {
  const uid = preferencesOwner();
  if (!uid) return;
  const prefs = readPreferences();
  const all = modules('packaging');
  const done = all.filter(item => MG.isModuleComplete?.(item.id)).length;
  const recent = moduleFor(prefs.module);
  const next = recent && !MG.isModuleComplete?.(recent.id) ? recent : all.find(item => !MG.isModuleComplete?.(item.id));
  const grid = element('div', null, 'mw-learning-home');
  const tile = heading => {
    const article = element('article', null, 'mw-card mw-learning-card');
    article.append(element('h2', heading));
    grid.append(article);
    return article;
  };
  const progress = tile('Continue Learning');
  const count = element('p','Modules completed');
  count.append(' · ' + done + ' / ' + all.length);
  progress.append(count);
  if (next) progress.append(element('p', recent === next ? 'Resume your last module.' : 'Suggested next module'),moduleLink(next));
  const saved = tile('Saved topics');
  for (const id of prefs.saved.slice(0,5)) {
    const topic = MG.TOPICS?.find(item => item.id === id);
    if (topic) saved.append(button(MG.topicTitle?.(topic) || topic.title, () => MG.navigate({ view:'topic', topic:id })));
  }
  if (!prefs.saved.length) saved.append(element('p','Save a topic from Explore to find it here.'));
  const goal = tile('Learning goal');
  const form = element('form');
  const label = element('label', 'What would you like to practise?', 'mw-field');
  const input = element('input');
  input.maxLength = 200;
  input.value = goalDrafts.get(uid) ?? prefs.goal;
  input.addEventListener('input', () => goalDrafts.set(uid,input.value));
  label.append(input);
  const save = element('button','Save goal','mw-button mw-primary');
  save.type = 'submit';
  const status = element('p');
  status.setAttribute('role','status');
  form.append(label,element('small','This goal is stored on this device for your account.'),save,status);
  form.addEventListener('submit', event => {
    event.preventDefault();
    const saved = savePreferences({ goal:input.value.trim() });
    if (saved) goalDrafts.delete(uid);
    const label = saved ? 'Learning goal saved.' : 'The goal could not be saved on this device.';
    status.replaceChildren(window.MentorLocale?.label(label) || label);
  });
  goal.append(form);
  loadResources(tile('Recent learning resources'),uid,workspace.bookings,workspace.events);
  host.append(grid);
};
})(window.MG = window.MG || {});
