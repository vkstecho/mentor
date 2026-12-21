(function (MG) {
'use strict';

const settingsKey = 'mentor-learning-v44:';
const draft = { saved: [], goals: [], practice: [], module: '', audience: '', interests: [], setup: false, resourceNotices: true };

const learningGoals = [
  { id:'ai', label:'AI and ChatGPT', topics:['ai_models','career_ai'], modules:['practice-ai'] },
  { id:'office', label:'Excel and PowerPoint', topics:['excel_ai'], modules:['excel_expert'] },
  { id:'packaging', label:'Flexible Packaging', topics:['pack_capacity','pack_yield','pack_metalliser','pack_5s_manpower','pack_cost_troubleshoot'], modules:['timestudy','kpi','met_train','supskill','met_cost','mr_skill'] },
  { id:'career', label:'Career Growth', topics:['resume_interview','freelancing'], modules:['practice-career'] },
  { id:'digital', label:'Digital Skills', topics:['computer_fix','own_website','first_app','digital_marketing','local_customers'], modules:['practice-digital'] },
  { id:'content', label:'Content Creation', topics:['video_ai','adsense_ai'], modules:['practice-content'] }
];
const packagingGoals = [
  { id:'capacity', label:'Capacity', topics:['pack_capacity'], modules:['timestudy'] },
  { id:'yield', label:'Yield', topics:['pack_yield'], modules:['kpi'] },
  { id:'metallising', label:'Metallising', topics:['pack_metalliser'], modules:['met_train'] },
  { id:'production', label:'Production management', topics:['pack_5s_manpower'], modules:['supskill','mr_skill'] },
  { id:'costing', label:'Costing', topics:['pack_cost_troubleshoot'], modules:['met_cost'] },
  { id:'process', label:'Process education', topics:['pack_metalliser','pack_cost_troubleshoot'], modules:['met_train','met_cost'] }
];
const freeGroups = [
  { id:'packaging', label:'Flexible Packaging', summary:'Operator and supervisor training, plant reporting, and calculators.',
    modules:['met_train','supskill','mr_skill','excel_expert','timestudy','kpi','met_cost'] },
  { id:'career_ai_free', label:'Career & AI', summary:'Resume, Excel, AI prompts, and digital skills practice.',
    modules:['excel_expert','practice-ai','practice-career','practice-digital','practice-content'] }
];
const catalogueGoals = [...learningGoals,...packagingGoals];
const audiences = [
  ['student','Student or fresher'], ['professional','Working professional'],
  ['manufacturing','Manufacturing professional'], ['business','Business owner or freelancer']
];
const exercises = {
  excel_expert: ['Create a shift summary', 'A production sheet has Date, Machine, Shift, Input kg, and Good kg. To calculate yield, divide Good kg by Input kg.', 'Build a PivotTable by machine and shift. Add one chart that makes the lowest-yield shift easy to spot.'],
  timestudy: ['Estimate cycle time', 'Three practice observations are 20, 22 and 24 seconds. Their mean is 22 seconds, or about 164 cycles per hour before allowances.', 'Time five repetitions of a simple task. Compute the mean and explain one reason the real output might be lower.'],
  kpi: ['Interpret a daily KPI', 'A line takes 500 kg of input and produces 450 kg of good material. Good output divided by input gives a 90% yield.', 'Calculate yield for a second day with 600 kg input and 528 kg good output. Write one question you would ask about the difference.'],
  met_train: ['Build a process observation checklist', 'The training material follows preparation, vacuum, and deposition. A useful log keeps operating observations separate from suspected causes.', 'List three observations you would record from a training example before discussing a defect with your supervisor.'],
  supskill: ['Write a shift handover', 'A useful handover records output, holds, staffing, open issues and the next owner.', 'Draft five lines for an example shift. Give every open item an owner and a next step.'],
  met_cost: ['Build a conversion-cost estimate', 'Separate the cost components and use the same unit before comparing the total. The material mix can change equivalent output.', 'Open the existing calculator with sample figures. Change one input and explain how the change affects cost per kilogram.'],
  mr_skill: ['Share a short review update', 'A review is easier to act on when it shows the result, the gap, a likely cause to check, and an owner.', 'Create a three-line update for an example KPI. End with one action and a date.'],
  'practice-ai': ['Compare two AI prompts', 'A prompt that gives a goal, safe sample input and an output format is easier to evaluate. Check its claims against your source material.', 'Ask for a three-bullet summary of a public paragraph. Try a second prompt with a clearer audience and compare the answers against the paragraph.'],
  'practice-career': ['Improve one résumé bullet', 'A useful résumé bullet says what you did and shows the result with evidence you can explain.', 'Rewrite a sample bullet as action, context and result. Keep only evidence you can support. Practise explaining it aloud.'],
  'practice-digital': ['Plan a useful web page', 'A page outline starts with one reader and one task. The top of the page should explain what it offers and the next action.', 'Sketch a page for a sample workshop. Include a heading, two useful details and one action. Test the outline with a friend.'],
  'practice-content': ['Outline a short educational video', 'A useful outline identifies the audience, demonstrates one idea and gives the viewer a next step.', 'Draft a short video outline. Write an opening question, one example and a small exercise for the viewer.']
};
const practiceTopics = { 'practice-ai':'ai_models','practice-career':'resume_interview','practice-digital':'own_website','practice-content':'video_ai' };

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
  // A verified Google learner has local learning preferences only. This never
  // establishes a workspace owner or grants access to a mobile account.
  if (MG.state.googleUid) {
    const user = window.MentorFB?.auth?.currentUser;
    return !MG.state.isMentor && !MG.state.viewingAs && user?.uid === MG.state.googleUid &&
      !user.isAnonymous ? user.uid : null;
  }
  const owner = MG.workspaceUi?.state.owner;
  return owner && !owner.admin && !MG.state.viewingAs && owner.uid === window.MentorFB?.auth?.currentUser?.uid ? owner.uid : null;
}

const preferenceKey = uid => (MG.state.googleUid ? 'mentor-google-learning-v1:' : settingsKey) + uid;
function readPreferences() {
  const uid = preferencesOwner();
  if (!uid) return draft;
  try {
    const row = JSON.parse(localStorage.getItem(preferenceKey(uid)) || '{}');
    const legacy = typeof row.goal === 'string' ? row.goal.trim().slice(0,200) : '';
    const goals = Array.isArray(row.goals) ? row.goals.filter(goal => goal && /^[a-zA-Z0-9_-]{1,80}$/.test(goal.id) && typeof goal.text === 'string')
      .slice(0,20).map(goal => ({ id:goal.id, text:goal.text.slice(0,200), done:!!goal.done })) :
      legacy ? [{ id:'imported-goal', text:legacy, done:false }] : [];
    return { ...draft, goals, saved:Array.isArray(row.saved) ? [...new Set(row.saved.filter(id => MG.TOPICS?.some(topic => topic.id === id)))] : [],
      practice:Array.isArray(row.practice) ? row.practice.filter(id =>
        Object.hasOwn(MG.state.googleUid ? exercises : practiceTopics,id)) : [],
      module:typeof row.module === 'string' && Object.hasOwn(exercises,row.module) ? row.module : '',
      audience:audiences.some(([id]) => id === row.audience) ? row.audience : '',
      interests:Array.isArray(row.interests) ? [...new Set(row.interests.filter(id => learningGoals.some(goal => goal.id === id)))] : [],
      setup:row.setup === true, resourceNotices:row.resourceNotices !== false };
  } catch { return draft; }
}

MG.activityLearningInterests = () => readPreferences().interests;

function savePreferences(values) {
  const uid = preferencesOwner();
  if (!uid) return false;
  try { localStorage.setItem(preferenceKey(uid), JSON.stringify({ ...readPreferences(), ...values })); return true; }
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
MG.learningPreviewForTopic = id => moduleTopics[id] || learningGoals.find(goal => goal.topics.includes(id))?.modules[0];
MG.canSaveLearning = () => !!preferencesOwner();
MG.isLearningSaved = id => readPreferences().saved.includes(id);
MG.rememberLearningModule = id => { if (Object.hasOwn(exercises,id)) savePreferences({ module:id }); };
MG.isLearningLesson = id => typeof id === 'string' && Object.hasOwn(exercises,id);
MG.isLearningGoal = id => catalogueGoals.some(goal => goal.id === id) || id === 'career_ai_free';
MG.showLearningResourceNotices = () => readPreferences().resourceNotices;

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
  const item = element('a', module.title, 'mw-button');
  const url = new URL(module.href, location.href);
  url.searchParams.set('learnFrom','student');
  url.hash='concepts';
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
  if (!MG.state.googleUid && (preferencesOwner() || MG.state.isMentor)) options.push(['unlocked','Unlocked topics']);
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


function section(heading, classes = 'mw-card ml-card') {
  const card = element('section',null,classes);
  card.append(element('h2',heading));
  return card;
}

function lessonButton(id, text = 'Open lesson', classes = 'mw-button', context = {}) {
  return button(text, () => {
    MG.rememberLearningModule(id);
    window.MentorFunnel?.record('module_start');
    MG.navigate({ view:'lesson', lesson:id, ...context });
  }, classes);
}

function completed(id) {
  return MG.state.googleUid || Object.hasOwn(practiceTopics,id)
    ? readPreferences().practice.includes(id) : !!MG.isModuleComplete?.(id);
}

function recommendation(resume = true) {
  const prefs = readPreferences();
  if (resume && prefs.module && !completed(prefs.module)) return prefs.module;
  const chosen = learningGoals.filter(goal => prefs.interests.includes(goal.id));
  const saved = learningGoals.filter(goal => goal.topics.some(id => prefs.saved.includes(id)));
  const defaults = prefs.audience === 'manufacturing' ? learningGoals.filter(goal => goal.id === 'packaging') : [learningGoals[1],learningGoals[0]];
  const shortlist = (chosen.length ? chosen : saved.length ? saved : defaults).flatMap(goal => goal.modules);
  return shortlist.find(id => !completed(id)) || shortlist[0];
}

function goalsCount() {
  const ids = modules('packaging').map(item => item.id);
  return { done:ids.filter(completed).length, total:ids.length };
}

function countText(label, done, total) {
  const item = element('p',label);
  item.append(' · ' + done + ' / ' + total);
  return item;
}

function preferencesCard(host, optional = false) {
  const prefs = readPreferences();
  const group = element('details',null,'mw-card ml-card ml-preferences');
  group.append(element('summary',optional ? 'Personalize your learning' : 'Learning preferences'));
  if (optional) group.append(element('p','Choose what you want to practise. You can skip this and learn at your own pace.'));
  const form = element('form',null,'ml-preference-form');
  const label = element('label','Which best describes you?','mw-field');
  const role = element('select');
  for (const [key,title] of [['','Prefer not to say'],...audiences]) {
    const option = element('option',title);
    option.value = key;
    role.append(option);
  }
  role.value = prefs.audience;
  label.append(role);
  form.append(label);
  const interests = element('fieldset',null,'ml-interest-options');
  interests.append(element('legend','What would you like to learn?'));
  for (const goal of learningGoals) {
    const option = element('label',null,'ml-check');
    const check = element('input');
    check.type = 'checkbox';
    check.name = 'interest';
    check.value = goal.id;
    check.checked = prefs.interests.includes(goal.id);
    option.append(check,element('span',goal.label));
    interests.append(option);
  }
  form.append(interests);
  const notice = element('label',null,'ml-check');
  const noticeCheck = element('input');
  noticeCheck.type = 'checkbox';
  noticeCheck.checked = prefs.resourceNotices;
  notice.append(noticeCheck,element('span','Show optional learning-resource notifications'));
  if (!MG.state.googleUid) form.append(notice);
  const actions = element('div',null,'mw-actions');
  const save = element('button','Save preferences','mw-button mw-primary');
  save.type = 'submit';
  const status = element('p');
  status.setAttribute('role','status');
  function change(values) {
    const success = savePreferences(values);
    status.replaceChildren(window.MentorLocale?.label(success ? 'Learning preferences saved.' : 'Could not save learning preferences on this device.') ||
      local(success ? 'Learning preferences saved.' : 'Could not save learning preferences on this device.'));
    if (!success) return;
    if (optional) MG.workspaceUi?.renderDashboard?.();
    MG.workspaceUi?.refreshNoticeCounts?.();
  }
  actions.append(save);
  if (optional) actions.append(button('Skip for now', () => change({ setup:true })));
  form.addEventListener('submit', event => {
    event.preventDefault();
    change({ setup:true, audience:role.value, interests:[...new FormData(form).getAll('interest')], resourceNotices:noticeCheck.checked });
  });
  form.append(actions,status,element('small','Preferences are stored on this device for your account.'));
  group.append(form);
  if (optional) {
    const panel = element('section',null,'ml-onboarding');
    panel.append(group,button('Skip for now', () => change({ setup:true }), 'mw-link-button'));
    host.append(panel);
  } else host.append(group);
}
MG.renderLearningPreferences = host => { if (preferencesOwner()) preferencesCard(host); };

let discoveryTerm = '';
MG.openLearningSearch = term => {
  discoveryTerm = String(term || '').slice(0,120);
  MG.navigate({ view:'explore' });
};

function searchField(value = '') {
  const label = element('label','Search by skill, problem or topic','mw-field');
  const input = element('input');
  input.type = 'search';
  input.maxLength = 120;
  input.value = value;
  input.placeholder = 'Try Excel, AI or capacity';
  window.MentorLocale?.attribute(input,'placeholder',input.placeholder);
  label.append(input);
  return { label, input };
}

function discoverGoals(host, selected, format) {
  const choices = element('div',null,'ml-goals');
  const selectedPackaging = packagingGoals.some(goal => goal.id === selected);
  for (const goal of learningGoals) {
    const active = selected === goal.id || (goal.id === 'packaging' && selectedPackaging);
    const chip = button(goal.label, () => MG.navigate({ view:'explore', goal:active && !selectedPackaging ? '' : goal.id, format }));
    if (selected !== undefined) chip.setAttribute('aria-pressed',String(active));
    choices.append(chip);
  }
  host.append(choices);
  if (selected !== 'packaging' && !selectedPackaging) return;
  const subjects = element('div',null,'ml-goals');
  subjects.setAttribute('role','group');
  subjects.setAttribute('aria-label',local('Packaging learning topics'));
  for (const topic of packagingGoals) {
    const active = selected === topic.id;
    const chip = button(topic.label,() => MG.navigate({ view:'explore', goal:active ? 'packaging' : topic.id, format }));
    chip.setAttribute('aria-pressed',String(active));
    subjects.append(chip);
  }
  host.append(subjects);
}

MG.resumeBuilderDestination = function () {
  const language = window.MentorLocale?.language?.() || document.documentElement.lang;
  return 'https://resume.vkstech.com/resume/?from=mentor&lang=' + (language === 'hi' ? 'hi' : 'en');
};

function careerTools() {
  const card=section('Free Career Tools','mw-card ml-card ml-career-tools');
  const link=element('a','Build my resume','mw-button mw-primary');
  link.href=MG.resumeBuilderDestination();
  const title = element('div',null,'mentor-resume-heading');
  const logo = element('img');
  logo.src = './resume/icons/favicon-192.png';
  logo.alt = '';
  logo.width = logo.height = 40;
  logo.loading = 'lazy';
  title.append(logo, element('h3','Build your professional resume'));
  card.append(title,
    element('p','16 templates. Free PDF download. Build your career with confidence.'),link);
  return card;
}

function openFreeLearning(goal = '') {
  discoveryTerm = '';
  MG.navigate({view:'explore',format:'free',goal});
}

function freeTrackChoices(host, selected) {
  const group = element('div',null,'ml-grid');
  for (const track of freeGroups) {
    const card = section(track.label);
    const open = button(track.label,() => openFreeLearning(track.id),
      selected === track.id ? 'mw-button mw-primary' : 'mw-button');
    open.setAttribute('aria-pressed',String(selected === track.id));
    card.append(element('p',track.summary),open);
    group.append(card);
  }
  host.append(group);
}

MG.renderLearningDiscovery = (host, route) => {
  if (!host) return;
  host.replaceChildren();
  const focusedGoal = catalogueGoals.find(goal => goal.id === route.goal);
  const isFree = route.format === 'free';
  const freeGroup = freeGroups.find(group => group.id === route.goal);
  const goals = section(isFree ? 'Choose a learning track' : 'Explore by learning goal','ml-stack');
  if (isFree) freeTrackChoices(goals,freeGroup?.id);
  else discoverGoals(goals,route.goal,route.format);
  host.append(goals);
  const controls = element('div',null,'mw-catalogue-filters');
  const query = searchField(discoveryTerm);
  const format = element('label','Show learning','mw-field');
  const mode = element('select');
  for (const [key,title] of [['all','All learning'],['free','Free learning'],['paid','Paid mentoring']]) {
    const option = element('option',title); option.value=key; mode.append(option);
  }
  mode.value = route.format || 'all';
  format.append(mode);
  controls.append(query.label,format);
  const results = element('div',null,'ml-catalogue-results');
  const announce = element('p',null,'ml-result-count');
  announce.setAttribute('aria-live','polite');
  host.append(controls,announce,results);
  const quick=element('div',null,'su-discover');
  if (!focusedGoal && !freeGroup && mode.value!=='paid' && !MG.state.isMentor) {
    quick.append(practiceTiles(false),mentoringRow());
    host.prepend(controls,quick);
  }
  const contains = (values, term) => values.filter(Boolean).join(' ').normalize('NFKC').toLocaleLowerCase().includes(term);
  function render() {
    discoveryTerm = query.input.value;
    const term = discoveryTerm.normalize('NFKC').trim().toLocaleLowerCase();
    quick.hidden=Boolean(term || mode.value==='paid');
    if (quick.isConnected) {
      goals.hidden=!!term;
      if (!quick.hidden) {
        announce.replaceChildren(); results.replaceChildren();
        return;
      }
    }
    const wanted = isFree
      ? (freeGroup?.modules || (focusedGoal ? focusedGoal.modules : freeGroups.flatMap(group => group.modules)))
      : (focusedGoal ? focusedGoal.modules : learningGoals.flatMap(goal => goal.modules));
    const topicIds = focusedGoal ? focusedGoal.topics : learningGoals.flatMap(goal => goal.topics);
    const free = mode.value === 'paid' ? [] : [...new Set(wanted)].filter(id => {
      const mod = moduleFor(id);
      return contains([exercises[id]?.[0],local(exercises[id]?.[0]),mod?.title,mod?.desc],term);
    });
    const paid = isFree ? [] : (MG.TOPICS || []).filter(topic => topicIds.includes(topic.id) &&
      MG.topicForNewBooking?.(topic.id) !== false && contains([topic.title,MG.topicTitle?.(topic),MG.topicSummary?.(topic),...(topic.tags || [])],term));
    const shownFree = isFree || term || focusedGoal ? free : free.slice(0,4);
    const shownPaid = term || focusedGoal || mode.value === 'paid' ? paid : paid.slice(0,6);
    results.replaceChildren();
    if (isFree && !route.goal && !term) {
      announce.replaceChildren();
      return;
    }
    const showTools = mode.value !== 'paid' && (freeGroup ? freeGroup.id === 'career_ai_free' : !focusedGoal || focusedGoal.id.includes('career')) &&
      (!term || contains(['career resume cv jobs résumé रिज़्यूमे करियर'],term));
    const count = shownFree.length + shownPaid.length + Number(showTools);
    if (showTools) results.append(careerTools());
    announce.replaceChildren(window.MentorLocale?.label('Results') || 'Results',' · ' + count);
    for (const id of shownFree) results.append(learningPreview(id,isFree ? {format:'free',goal:route.goal} : {}));
    if (isFree && freeGroup?.id === 'packaging' && !term) {
      const tools = section('Free calculators and downloads');
      const calculators = element('a','Open free packaging calculators','mw-button');
      calculators.href = 'https://www.vkstech.com/calculators';
      const workbook = element('a','Download the Excel practice workbook','mw-button');
      workbook.href = './assets/mentor-excel-practice.xlsx';
      workbook.download = '';
      tools.append(calculators,workbook);
      results.append(tools);
    }
    for (const topic of shownPaid) results.append(MG._buildTopicCard(topic,MG.state.data || {}));
    if (!count) results.append(element('p','No learning matches these filters.','mw-empty'));
  }
  query.input.addEventListener('input',render);
  mode.addEventListener('change', () => {
    const goal = mode.value !== 'free' && route.goal === 'career_ai_free' ? 'career' : route.goal;
    MG.navigate({view:'explore',goal,format:mode.value},true);
  });
  render();
};

function learningPreview(id, context = {}) {
  const module = moduleFor(id);
  const card = section(context.format === 'free' && module ? module.title : exercises[id][0],'mw-card ml-card');
  card.classList.add('ml-lesson-preview');
  card.prepend(element('p',module ? 'Free learning' : 'Free practice','mw-kicker'));
  const packaging = module && id !== 'excel_expert';
  card.append(element('p',module?.desc || exercises[id][1]),
    element('small',packaging ? 'For production and process teams' : 'For students and working professionals'),
    element('small',MG.interactiveLessonMeta?.(id) || (module ? 'Applied practice' : 'Foundations')),
    element('small','Start with a short practical example'),lessonButton(id,'Open lesson','mw-button',context));
  return card;
}

function goalEditor(host) {
  const uid = preferencesOwner();
  const card = section('Personal goals');
  const form = element('form',null,'ml-preference-form');
  const label = element('label','What would you like to practise?','mw-field');
  const input = element('input');
  input.maxLength = 200;
  input.required = true;
  input.value = goalDrafts.get(uid) || '';
  input.addEventListener('input',() => goalDrafts.set(uid,input.value));
  label.append(input);
  let editing = '';
  const save = element('button','Add goal','mw-button mw-primary');
  save.type = 'submit';
  const cancel = button('Cancel', () => { editing=''; input.value=''; goalDrafts.delete(uid); paint(); });
  const list = element('div',null,'ml-goal-list');
  const state = element('p');
  state.setAttribute('role','status');
  function update(goals) {
    if (!savePreferences({ goals })) {
      state.replaceChildren(window.MentorLocale?.label('The goal could not be saved on this device.') || local('The goal could not be saved on this device.'));
      return false;
    }
    return true;
  }
  function paint() {
    const goals = readPreferences().goals;
    list.replaceChildren(countText('Goals completed',goals.filter(goal => goal.done).length,goals.length));
    save.replaceChildren(window.MentorLocale?.label(editing ? 'Save goal' : 'Add goal') || local(editing ? 'Save goal' : 'Add goal'));
    cancel.hidden = !editing;
    for (const goal of goals) {
      const row = element('div',null,'ml-goal-row');
      const text = element('span');
      text.textContent = goal.text;
      const done = button(goal.done ? 'Mark goal active' : 'Complete goal', () => {
        if (update(goals.map(value => value.id === goal.id ? { ...value, done:!goal.done } : value))) paint();
      });
      done.setAttribute('aria-pressed',String(goal.done));
      row.append(text,done,button('Edit goal', () => { editing=goal.id; input.value=goal.text; input.focus(); paint(); }),
        button('Remove goal', () => {
          if (update(goals.filter(value => value.id !== goal.id))) { if (editing === goal.id) { editing=''; input.value=''; } paint(); }
        }));
      list.append(row);
    }
  }
  form.addEventListener('submit',event => {
    event.preventDefault();
    const value=input.value.trim();
    const goals=readPreferences().goals;
    if (!value) return;
    if (!editing && goals.length >= 20) { state.textContent=local('You can keep up to 20 goals.'); return; }
    const updated=editing ? goals.map(goal => goal.id === editing ? {...goal,text:value} : goal) :
      [...goals,{ id:'goal-' + crypto.randomUUID(),text:value,done:false }];
    if (update(updated)) { editing=''; input.value=''; goalDrafts.delete(uid); paint(); }
  });
  form.append(label,save,cancel,state);
  card.append(list,form,element('small','Preferences are stored on this device for your account.'));
  host.append(card);
  paint();
}

MG.renderLearningWorkspace = (host, workspace) => {
  if (!host) return;
  host.replaceChildren(element('h1','My Learning','mw-page-heading'));
  const uid=preferencesOwner();
  if (!uid) {
    const admin=MG.workspaceUi?.state.owner?.admin;
    host.append(element('p',admin ? 'My Learning is available to student accounts.' : 'Loading your learning workspace…',admin ? 'mw-empty' : 'mw-loading'));
    return;
  }
  const prefs=readPreferences();
  const grid=element('div',null,'ml-grid');
  const count=goalsCount();
  const overview=element('section',null,'su-hero su-overview');
  const meter=element('b',null,'su-meter');
  meter.style.setProperty('--su-progress', (100*count.done/Math.max(count.total,1))+'%');
  meter.textContent=count.done+' / '+count.total;
  const copy=element('div');
  copy.append(element('small','Practical modules','su-kicker'),element('h2','Modules completed'));
  if (MG.state.googleUid) copy.append(element('p','Progress is saved on this device for your Google account.'));
  overview.append(meter,copy);
  host.append(overview);
  const progress=element('section',null,'su-next');
  progress.append(titleRow('Continue learning','All modules',()=>openFreeLearning()));
  const next=recommendation();
  if (next && !completed(next)) progress.append(lessonRow(next));
  if (count.done<count.total) {
    const second=tileOrder.find(id=>!completed(id)&&id!==next);
    if(second) progress.append(lessonRow(second));
  }
  const saved=section('Saved topics');
  for (const id of prefs.saved) {
    const topic=MG.TOPICS?.find(item => item.id === id);
    if (!topic) continue;
    const row=element('div',null,'mw-actions');
    row.append(button(MG.topicTitle?.(topic) || topic.title,() => MG.navigate({ view:'topic',topic:id })));
    const remove=MG.learningSaveButton(topic);
    if (remove) row.append(remove);
    saved.append(row);
  }
  if (!prefs.saved.length) saved.append(element('p','Save a topic from Explore to find it here.'));
  const paths=section('Learning paths');
  const chosen=prefs.interests.includes('packaging') || prefs.audience === 'manufacturing';
  if (chosen || modules('packaging').some(item => item.id !== 'excel_expert' && completed(item.id))) {
    for (const path of MG.LEARNING_PATHS || []) {
      const progress=MG.state.googleUid ? {done:path.moduleIds.filter(completed).length,total:path.moduleIds.length}
        : MG.getPathProgress?.(path) || {done:0,total:path.moduleIds.length};
      const item=element('div',null,'ml-path-step');
      item.append(element('h3',path.title),countText('Modules completed',progress.done,progress.total));
      const next=path.moduleIds.find(id => MG.isLearningLesson(id) && !completed(id));
      if (next) item.append(lessonButton(next));
      paths.append(item);
    }
  } else discoverGoals(paths);
  const finished=section('Completed modules');
  const finishedModules=modules('packaging').filter(item => completed(item.id));
  for (const item of finishedModules) finished.append(lessonRow(item.id,true));
  if (!finishedModules.length) finished.append(element('p','Completed modules will appear here after you mark them complete.'));
  const practices=section('Practice exercises');
  for (const [id] of Object.entries(practiceTopics)) practices.append(lessonButton(id,exercises[id][0]));
  const certificates=section('Certificates');
  const earned=Array.isArray(MG.state.data?.certificates) ? MG.state.data.certificates : [];
  for (const certificate of earned) {
    const kind=certificate.type;
    if (!['module','path'].includes(kind) || typeof certificate.refId !== 'string') continue;
    const choice=button(null,() => MG.showCertificate?.({type:kind,refId:certificate.refId}));
    choice.append(String(certificate.title || local('Certificate')));
    certificates.append(choice);
  }
  if (!earned.length) certificates.append(element('p','Certificates appear after eligible learning is completed.'));
  const resources=section('Recent learning resources');
  grid.append(progress,finished,saved,paths,practices,careerTools());
  preferencesCard(grid);
  goalEditor(grid);
  if (!MG.state.googleUid) {
    const tabs=element('div',null,'su-tabs');
    const panes=[grid,resources,certificates];
    let loaded=false;
    const select=i=>{
      panes.forEach((pane,index)=>{
        pane.hidden=i!==index;
        tabs.children[index].setAttribute('aria-pressed',String(index===i));
      });
      if(i===1 && !loaded) {
        loaded=true;
        loadResources(resources,uid,workspace.bookings || [],workspace.events);
      }
    };
    ['Modules','Resources','Certificates'].forEach((title,index)=>tabs.append(button(title,()=>select(index),'su-tab')));
    host.append(tabs,...panes);
    select(0);
  } else host.append(grid);
};

// Keep an unfinished practice answer only across a repaint of this learner's active lesson.
const lessonOwner = new WeakMap();
MG.renderLearningLesson = (host, id, route = {}) => {
  if (!host || !MG.isLearningLesson(id)) return;
  const previous=lessonOwner.get(host);
  const uid=preferencesOwner();
  const prior=previous && previous.id===id && previous.uid===uid && previous.session===window.MentorFB?.auth?.currentUser
    ? host.querySelector('.mil-form') : null;
  lessonOwner.set(host,{uid,id,session:window.MentorFB?.auth?.currentUser});
  const [title,example,exercise]=exercises[id];
  const module=moduleFor(id);
  const topic=practiceTopics[id] || Object.keys(moduleTopics).find(key => moduleTopics[key] === id);
  host.replaceChildren();
  const card=element('article',null,'mw-card ml-lesson');
  const context = route.format === 'free' ? {format:'free',goal:route.goal} : {};
  const backGoal = route.goal || (id === 'excel_expert' || !module ? 'career_ai_free' : 'packaging');
  card.append(button('Back to Free Learning',() => MG.navigate({view:'explore',format:'free',goal:backGoal}),'mw-link-button'));
  if(module) card.append(tileImage(tileOrder.indexOf(id)));
  card.append(element('p',module?'Free learning':'Free practice','mw-kicker'),element('h1',title,'mw-page-heading'));
  const actions=element('div',null,'mw-actions');
  if (module) {
    const link=moduleLink(module);
    link.replaceChildren(window.MentorLocale?.label('Open full module') || local('Open full module'));
    if (id === 'excel_expert' && context.format === 'free') {
      const url = new URL(link.href);
      url.searchParams.set('returnGoal',backGoal);
      link.href = url.href;
    }
    actions.append(link);
  }
  async function saveCompletion() {
    if (!uid || preferencesOwner()!==uid || completed(id) || !interactive.isConnected) return;
    try {
      const success=module && !MG.state.googleUid ? (await MG.markModuleComplete?.(id,{source:'self'}))?.ok :
        savePreferences({practice:[...new Set([...readPreferences().practice,id])]});
      if (!success) throw Error('Completion was not saved');
      MG.renderLearningLesson(host,id,route);
      const heading=host.querySelector('h1');
      if(heading){heading.tabIndex=-1;heading.focus({preventScroll:true});}
    } catch {MG.showToast('Could not save completion. Try again.');}
  }
  const interactive=element('section');
  card.append(interactive);
  const renderExercise = () => {
    interactive.replaceChildren();
    if (MG.renderInteractiveLesson?.(interactive,id,{owner:uid,prior,finish:preferencesOwner()?saveCompletion:undefined,completed:completed(id)})) {
      if (prior && !interactive.classList.contains('ps')) {
        const form=interactive.querySelector('.mil-form');
        const old=prior.querySelectorAll('input,textarea,select');
        const current=form?.querySelectorAll('input,textarea,select') || [];
        if (form && old.length===current.length) {
          current.forEach((input,i)=>{
            if(input.type!==old[i].type) return;
            if (['radio','checkbox'].includes(input.type)) input.checked=old[i].checked;
            else input.value=old[i].value;
          });
          form.dispatchEvent(new Event('input'));
          if (prior.querySelector('.mil-result')?.textContent) form.dispatchEvent(new Event('submit',{cancelable:true}));
        }
      }
      return;
    }
    if (module) { interactive.append(button('Retry',()=>location.reload()));return; }
    interactive.append(element('h2','Worked example'),element('p',example),element('h2','Try it yourself'),element('p',exercise));
    if (preferencesOwner() && !completed(id)) actions.append(button(module?'Mark module complete':'Mark practice complete',saveCompletion));
  };
  if (MG.renderInteractiveLesson) renderExercise();
  else {
    interactive.append(element('p',local('Loading practice…'),'mw-loading'));
    const actor=preferencesOwner();
    const finishLoad=()=>{ if (interactive.isConnected && actor===preferencesOwner()) renderExercise(); };
    void import('./mg-interactive-learning.js').then(finishLoad,finishLoad);
  }
  if (completed(id)) actions.append(element('strong',module?'Module complete':'Practice complete'));
  else if (!preferencesOwner()) actions.append(button('Sign in to save progress', () => MG.navigate({ view:'learning' })));
  if(topic && MG.renderPublishedLearningContent) {
    const resources=element('section',null,'ml-stack');
    card.append(resources);
    MG.renderPublishedLearningContent(resources,topic);
  }
  if (topic) actions.append(button('Get 1-to-1 help with this',() => MG.navigate({ view:'topic',topic })));
  card.append(actions);
  const next=recommendation();
  if (completed(id) && next && next !== id) {
    const following=section('Suggested next module');
    following.append(lessonButton(next,exercises[next][0],'mw-button',context));
    host.append(card,following);
  } else host.append(card);
};

const tileOrder = ['excel_expert','supskill','timestudy','met_train','mr_skill','kpi','met_cost'];
const practiceContext = id => ({format:'free',goal:id==='excel_expert'||practiceTopics[id]?'career_ai_free':'packaging'});
const tileImage = index => element('span',null,'su-art su-i'+index);
const showBook = () => {
  if (!MG.state.googleUid && MG.workspaceUi?.state.owner && MG.openFastBooking) MG.openFastBooking();
  else MG.navigate({view:'book'});
};
function resumeLink(classes) {
  const link=element('a',null,classes);
  link.href=MG.resumeBuilderDestination();
  link.dataset.resumeStandalone='';
  return link;
}
function titleRow(title,more,action) {
  const row=element('div',null,'su-line');
  row.append(element('h2',title));
  if (more) {
    const next=button(more,action,'su-link');
    next.append(MG.studentIcon('chevron-right'));
    row.append(next);
  }
  return row;
}
function practiceTiles(compact) {
  const block=element('section',null,'su-catalog');
  block.append(titleRow('Free practice',compact?'All 7':null,()=>openFreeLearning()));
  const grid=element('div',null,'su-tiles'+(compact?' su-compact':''));
  tileOrder.forEach((id,i)=>{
    const item=moduleFor(id);
    if (!item) return;
    const tile=lessonButton(id,null,'su-tile su-c'+i,practiceContext(id));
    const copy=element('span');
    copy.append(element('b',item.title));
    if (i===6) copy.append(element('small','Calculate cost per kg'));
    tile.append(tileImage(i),copy);
    if (i===6 && !compact) tile.append(MG.studentIcon('chevron-right'));
    grid.append(tile);
  });
  block.append(grid);
  if (!compact) block.append(titleRow('Free career tools'));
  const tools=element('div',null,'su-tools');
  const career=button(null,()=>openFreeLearning('career_ai_free'),'su-row');
  const cv=resumeLink('su-row');
  for (const [link,i,title,note] of [[career,7,'Career & AI','Exercises'],[cv,8,'Build résumé','Free PDF']]) {
    const copy=element('span');
    copy.append(element('b',title),element('small',note));
    link.append(tileImage(i),copy);
  }
  tools.append(career,cv);
  block.append(tools);
  return block;
}
function lessonRow(id,finished=false) {
  const pos=tileOrder.indexOf(id);
  const row=lessonButton(id,null,'su-row su-resume su-c'+Math.max(0,pos),practiceContext(id));
  const copy=element('span');
  copy.append(element('b',moduleFor(id)?.title || 'Career & AI'),element('small',exercises[id][0]));
  row.append(tileImage(pos<0?7:pos),copy,MG.studentIcon(finished?'check':'play'));
  return row;
}
function mentoringRow() {
  const row=button(null,showBook,'su-row su-mentor');
  const copy=element('span');
  copy.append(element('b','Book personal mentoring'),element('small','Choose a topic and time'));
  row.append(MG.studentIcon('calendar-plus'),copy,MG.studentIcon('chevron-right'));
  return row;
}
function sessionHero(row) {
  const ui=MG.workspaceUi,owner=ui.state.owner;
  const box=element('section',null,'su-hero');
  const date=new Date(row.appointment?.startsAt || row.session?.startsAt || row.appointmentStart);
  const badge=element('span',null,'su-date');
  const fmt=options=>date.toLocaleDateString(document.documentElement.lang==='hi'?'hi-IN':'en-IN',{...options,timeZone:'Asia/Kolkata'});
  if (Number.isFinite(date.getTime())) {
    badge.append(element('small',fmt({month:'short'})),String(fmt({day:'numeric'})));
    box.append(badge);
  }
  const topic=element('h2'); topic.textContent=row.topic;
  const when=element('p'); when.textContent=ui.interval(row);
  box.append(element('small',row.joinEligible?'Ready to join':'Your next appointment','su-kicker'),topic,when);
  const actions=element('div',null,'su-actions');
  const primary=button(row.joinEligible?'Join session':'View session',async()=>{
    if (!ui.matches(owner)||!box.isConnected) return;
    if (!row.joinEligible) return MG.openSessionBooking(row.id);
    primary.disabled=true;
    try {
      const result=await ui.call('getBookingSessionLink',{bookingId:row.id});
      if (!ui.matches(owner)||!box.isConnected) return;
      const url=new URL(result.url);
      if (url.protocol!=='https:') throw new Error();
      window.location.assign(url.href);
    } catch { if(ui.matches(owner)&&box.isConnected) MG.openSessionBooking(row.id); }
    finally { primary.disabled=false; }
  },'su-gold');
  primary.prepend(MG.studentIcon(row.joinEligible?'video':'calendar-check'));
  actions.append(primary);
  if (MG.openBookingChat && !MG.state.viewingAs && row.paymentFinalizedAt && row.paymentStatus==='paid') {
    const chat=button('Chat',()=>MG.openBookingChat(row),'su-glass');
    chat.prepend(MG.studentIcon('message-square')); actions.append(chat);
  }
  box.append(actions);
  return box;
}
MG.renderStudentHome = (host,workspace,appointment=null) => {
  if (!preferencesOwner()) return false;
  const prefs=readPreferences();
  const name=String(MG.state.data?.profile?.name || MG.state.data?.profile?.fullName || '').trim().split(/\s+/)[0];
  const head=element('div',null,'su-line');
  const welcome=element('h1',name?'Hi':'Home');
  if (name) welcome.append(', '+name+'!');
  const find=button('Find a skill',()=>{ discoveryTerm=''; MG.navigate({view:'explore'}); },'su-link');
  find.append(MG.studentIcon('search'));
  head.append(welcome,find);
  host.replaceChildren(head);
  const next=recommendation();
  const resume=prefs.module && prefs.module===next;
  if (appointment) host.append(sessionHero(appointment));
  else if (next) {
    const hero=element('section',null,'su-hero su-study');
    const pos=tileOrder.indexOf(next);
    hero.append(tileImage(pos<0?7:pos),element('small',resume?'Continue learning':'Free practice','su-kicker'),
      element('h2',moduleFor(next)?.title || 'Career & AI'),element('p',exercises[next][0]));
    const start=lessonButton(next,resume?'Continue learning':'Start free practice','su-gold',practiceContext(next));
    start.prepend(MG.studentIcon('play'));
    hero.append(start);
    host.append(hero);
  }
  const quick=element('div',null,'su-quick');
  for (const [title,icon,action] of [['Book 1:1','calendar-plus',showBook],['Practice','pencil-ruler',()=>openFreeLearning()],
    ['Build résumé','file-user',null],['Payments','wallet',()=>MG.navigate({view:'payments'})]]) {
    const btn=action?button(null,action,'su-short'):resumeLink('su-short');
    btn.append(MG.studentIcon(icon),element('span',title));
    quick.append(btn);
  }
  host.append(quick);
  if (next && appointment) {
    const resumeArea=element('div',null,'su-next');
    resumeArea.append(titleRow(resume?'Continue learning':'Suggested practice','My Learning',()=>MG.navigate({view:'learning'})),lessonRow(next));
    host.append(resumeArea);
  }
  host.append(practiceTiles(true));
  const links=element('div',null,'su-line su-help');
  const ask=element('a','Ask a Question','su-link'); ask.href='/enquiry?source=home';
  links.append(button('Learning preferences',()=>MG.navigate({view:'learning'}),'su-link'),ask);
  host.append(links);
  return true;
};
})(window.MG = window.MG || {});
