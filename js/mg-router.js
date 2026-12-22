(function (MG) {
'use strict';
const routes = new Set(['home', 'coaching', 'explore', 'track', 'topic', 'book', 'confirmation', 'sessions', 'chats', 'profile', 'payments', 'students', 'enquiries', 'content', 'stories', 'learning', 'lesson']);
const routeKeys = ['view', 'session', 'track', 'topic', 'book', 'fastbook', 'booking', 'lesson', 'goal', 'format'];
const byId = id => document.getElementById(id);
const hide = (id, hidden) => byId(id)?.classList.toggle('hidden', hidden);
const track = value => value === 'packaging' ? value : ['career', 'career_ai'].includes(value) ? 'career_ai' : '';
let shown = null;
let rendering = false;
let generation = 0;

function normalize(input) {
  const topic = MG.TOPICS?.find(item => item.id === input.topic);
  const view = input.view === 'book' && topic && MG.topicForNewBooking?.(topic.id) === false
    ? 'topic' : routes.has(input.view) ? input.view : 'home';
  const lesson = MG.isLearningLesson?.(input.lesson) ? input.lesson : '';
  const format = ['free','paid'].includes(input.format) ? input.format : '';
  return { format, session:['coaching','book'].includes(view)&&/^[a-z0-9-]{3,48}$/.test(input.session||'') ? input.session : '', view: view === 'topic' && !topic ? 'track' : view === 'lesson' && !lesson ? 'explore' : view,
    lesson, goal:MG.isLearningGoal?.(input.goal) ? input.goal : '',
    track: topic?.track || track(input.track) || 'career_ai',
    topic: topic?.id || '',
    booking: /^[A-Za-z0-9_-]{1,100}$/.test(input.booking || '') ? input.booking : '' };
}

function read() {
  const params = new URLSearchParams(location.search);
  const topic = params.get('topic');
  const view = params.get('view') || (params.has('fastbook') || params.has('book') ? 'book'
    : topic ? 'topic' : track(params.get('track')) ? 'track' : 'home');
  return normalize({ view, session:params.get('session'), topic, track:params.get('track'), booking:params.get('booking'), lesson:params.get('lesson'), goal:params.get('goal'), format:params.get('format') });
}

function urlFor(route) {
  const url = new URL(location.href);
  for (const key of routeKeys) url.searchParams.delete(key);
  if (route.view !== 'home') url.searchParams.set('view', route.view);
  if (route.session) url.searchParams.set('session',route.session);
  if (['track','topic','book'].includes(route.view)) url.searchParams.set('track', route.track);
  if (route.topic && ['topic','book'].includes(route.view)) url.searchParams.set('topic', route.topic);
  if (route.view === 'lesson' && route.lesson) url.searchParams.set('lesson',route.lesson);
  if (route.view === 'explore' || (route.view === 'lesson' && route.format === 'free')) {
    if (route.goal) url.searchParams.set('goal',route.goal);
    if (route.format) url.searchParams.set('format',route.format);
  }
  if (['sessions','confirmation','chats'].includes(route.view) && route.booking) url.searchParams.set('booking', route.booking);
  return url;
}

function position(id, token) {
  requestAnimationFrame(() => {
    const target = byId(id);
    if (token !== generation || !target?.getClientRects().length) return;
    target.tabIndex = -1;
    target.focus({ preventScroll:true });
    target.scrollIntoView({ block:'start', behavior:'instant' });
  });
}

const catalogueTrack = value => value === 'packaging' ? 'sectionPackaging' : 'sectionCareer';
const category = value => value === 'packaging' ? 'packaging' : 'career';
const panelId = view => ({ sessions:'mentorSessionsDialog', confirmation:'mentorSessionsDialog', chats:'mentorWorkspaceDialog',
  payments:'mentorWorkspaceDialog', students:'mentorWorkspaceDialog', enquiries:'mentorWorkspaceDialog', content:'mentorWorkspaceDialog', stories:'mentorWorkspaceDialog', profile:MG.openWorkspaceSettings ? 'mentorWorkspaceDialog' : 'profileModal' })[view];
const publicView = view => ['coaching','track','topic','explore','lesson'].includes(view);
let signedOut = false;
let sessionsModule;
const sessions=async()=>sessionsModule||=await import('./mg-session-catalog.js');
MG.manageCoaching=async()=>{
  const owner=MG.workspaceUi?.state.owner;
  if(!owner?.admin||!MG.workspaceUi.matches(owner)||MG.state.viewingAs)return;
  try{
    const mod=await sessions();
    if(MG.workspaceUi.matches(owner)&&read().view==='profile')await mod.manage();
  }catch{MG.showToast(MG.launchText?.('Try again')||'Try again')}
};

function topicPreview(topic) {
  let area = byId('mentorTopicDetail');
  if (!area) {
    area = document.createElement('article');
    area.className = 'mw-card space-y-3';
    area.id = 'mentorTopicDetail';
    byId('catalogView')?.append(area);
  }
  const heading = document.createElement('h2');
  heading.textContent = MG.topicTitle?.(topic) || topic.title;
  const summary = document.createElement('p');
  summary.textContent = MG.topicSummary?.(topic) || topic.hook;
  const book = document.createElement('button');
  book.type = 'button';
  book.className = 'mw-button mw-primary';
  book.textContent = MG.launchText?.('Book this topic') || 'Book this topic';
  book.onclick = () => MG.navigate({ view:'book', topic:topic.id });
  const back = document.createElement('button');
  back.type = 'button';
  back.className = 'mw-button';
  back.textContent = MG.launchText?.('Back to topics') || 'Back to topics';
  back.onclick = () => MG.navigate({ view:'track', track:topic.track });
  const scope = document.createElement('p');
  const description = 'Use 15 minutes for one question, 30 minutes for one focused task, or 1 hour for detailed practice. The 3- and 5-hour packages use one continuous appointment.';
  scope.textContent = MG.launchText?.(description) || description;
  const information = document.createElement('dl');
  information.className = 'mw-topic-information';
  function detail(key, value) {
    const label = document.createElement('dt');
    label.append(window.MentorLocale?.label(key) || key);
    const description = document.createElement('dd');
    description.append(value);
    information.append(label,description);
  }
  const text = key => window.MentorLocale?.label(key) || key;
  detail('What you will practise',summary);
  detail('Who it is for',text(topic.track === 'packaging' ? 'Operators, supervisors and production teams' : 'Students and professionals practising everyday work skills'));
  detail('Before the session',text('Bring one question or a sample with confidential details removed.'));
  const free = MG.topicLearningModule?.(topic.id);
  const freeLink = free && MG.learningModuleLink?.(free);
  const other = document.createElement('a');
  const freeUrl = new URL('index.html#free', location.href);
  for (const [key,value] of new URLSearchParams(location.search)) if (/^utm_(source|medium|campaign|term|content|id)$/.test(key) && value.length <= 120) freeUrl.searchParams.set(key,value);
  other.href = freeUrl.href;
  other.append(text('Browse free learning resources'));
  detail('Available resources',freeLink || other);
  if (topic.id==='resume_interview') {
    const resume=document.createElement('a');
    resume.href=MG.resumeBuilderDestination();
    resume.append(text('Build my resume'));
    detail('Free Resume Builder',resume);
  }
  detail('Session duration',scope);
  const rate = MG._topicHourlyRate?.(topic);
  const price = document.createElement('span');
  if (rate) price.append(text('15-minute starting price'), ' · ₹' + Math.round(rate / 4).toLocaleString('en-IN'));
  else price.append(text('See live pricing'));
  const pricing = document.createElement('a');
  pricing.href = 'business.html#pricing';
  pricing.append(text('Compare all session prices'));
  price.append(' · ',pricing);
  detail('Session pricing',price);
  area.replaceChildren(heading, information, back);
  const actions = document.createElement('div');
  actions.className = 'mw-actions';
  if (MG.topicForNewBooking?.(topic.id) !== false) actions.append(book);
  const saved = MG.learningSaveButton?.(topic);
  if (saved) actions.append(saved);
  actions.append(back);
  area.append(actions);
  area.classList.remove('hidden');
}

function apply(route, { focus = true, retryTopic = false } = {}) {
  if(!retryTopic&&shown?.view!==route.view)sessionsModule?.leave();
  // Only extend the Google learner route set to the shared, non-privileged screens.
  if (MG.state.googleUid && !publicView(route.view) && !['home','learning'].includes(route.view)) {
    const token = ++generation;
    shown = route;
    MG.closeYoutubeShowcase?.();
    MG.showGoogleStudentView?.(route.view);
    MG.updateActiveRoute?.(route.view);
    if (focus) position('mentorGoogleStudentHome', token);
    return;
  }
  if (MG.state.googleUid) MG.$('#mentorGoogleStudentHome')?.classList.add('hidden');
  if (signedOut) {
    if (!publicView(route.view)) { MG.showVerifiedSignIn?.(); return; }
    hide('mobilePrompt', true);
    byId('mobilePrompt')?.classList.remove('flex');
    hide('app', false);
    document.body.classList.add('mw-public-preview');
    byId('mentorStartup')?.remove();
  }
  if (byId('app')?.classList.contains('hidden')) return;
  if (retryTopic && route.view !== 'topic') return;
  const token = ++generation;
  rendering = true;
  const previous = shown;
  if (previous?.view === 'book' && (route.view !== 'book' || previous.topic !== route.topic || previous.track !== route.track || previous.session !== route.session)) {
    MG.clearCheckoutSelection?.();
  }
  if (route.view === 'book' && MG.workspaceUi?.state.owner?.admin && !MG.state.viewingAs) {
    rendering = false;
    return MG.navigate({view:'home'},true);
  }
  shown = route;
  try {
    const oldPanel = previous && panelId(previous.view);
    if (previous?.view === 'profile' && route.view !== 'profile') byId('profileModal')?.remove();
    if (oldPanel && previous.view !== route.view) {
      const old = byId(oldPanel);
      if (oldPanel === 'profileModal') old?.remove();
      else if (old?.open) old.close();
    }
    if (previous?.view === 'topic' && MG.state.currentTopicId && (route.view !== 'topic' || route.topic !== previous.topic)) {
      MG.backToCatalog();
    }
    byId('app').dataset.mentorView = route.view;
    const section = ['track','topic'].includes(route.view) ? category(route.track) : null;
    MG.renderCategory(section);
    hide('mentorDashboard', route.view !== 'home');
    hide('sessionCatalog',route.view!=='coaching');
    hide('mentorLearningCentre', route.view !== 'learning');
    hide('mentorLesson', route.view !== 'lesson');
    hide('mentorDiscovery', route.view !== 'explore');
    hide('catalogView', !['home','explore','track','topic','book'].includes(route.view));
    hide('mentorLearningOverview', route.view !== 'home');
    hide('mentorExploreHeading', route.view !== 'explore');
    hide('categoryPicker', route.view !== 'explore' || route.format === 'free');
    const exploreTitle = byId('mentorExploreHeading');
    if (route.view === 'explore' && exploreTitle) {
      const title = route.format === 'free' ? 'Free learning' : 'Explore learning';
      exploreTitle.replaceChildren(window.MentorLocale?.label(title) || title);
    }
    hide('catalogIntro', true);
    hide('vksEcosystem', true);
    const studentHome = route.view === 'home' && !signedOut &&
      Boolean(MG.state.googleUid || (MG.workspaceUi?.state.owner && !MG.workspaceUi.state.owner.admin));
    if (studentHome && MG.state.googleUid) MG.workspaceUi?.renderDashboard?.();
    const showcase = (route.view === 'explore' && route.format !== 'free') || studentHome;
    hide('vksYoutubeShowcase', !showcase);
    const adminHome=route.view==='home'&&!signedOut&&MG.workspaceUi?.state.owner?.admin;
    hide('mentorTestimonials', !showcase&&!adminHome);
    if(adminHome)MG.loadMentorTestimonials?.();
    hide('mentorFounder', !studentHome);
    if (showcase) MG.observeYoutubeShowcase?.();
    else MG.closeYoutubeShowcase?.();
    hide('mentorTopicDetail', true);
    hide('fastBookingCard',route.view!=='book'||Boolean(route.session));
    if(route.view==='coaching'){
      const host=byId('sessionCatalog');
      host.textContent=MG.launchText?.('Loading…')||'Loading…';
      void sessions().then(mod=>{
        if(token!==generation)return;
        if(focus)position('sessionCatalog',token);
        return mod.show(route.session);
      }).catch(()=>{
        if(token===generation)host.replaceChildren(MG.workspaceUi.button('Try again',()=>apply(read())));
      });
    }else if (route.view === 'book') {
      if (previous?.view !== 'book') window.MentorFunnel?.record('booking_start');
      if(route.session){
        const host=byId('sessionCatalog');
        host.textContent=MG.launchText?.('Loading…')||'Loading…';hide('sessionCatalog',false);
        void sessions().then(mod=>mod.resolve(route.session)).then(preset=>{
          if(token!==generation||read().session!==route.session)return;
          hide('sessionCatalog',true);hide('fastBookingCard',false);
          MG.showBookingRoute({...route,preset,topic:preset.topic,track:'career_ai'});
          if(focus)position('fastBookingCard',token);
        }).catch(()=>{
          if(token!==generation)return;
          MG.showToast(window.MentorLocale?.language()==='hi'?'यह सत्र अभी उपलब्ध नहीं है।':'This session is currently unavailable.');
          MG.navigate({view:'coaching'},true);
        });
      }else{
        MG.showBookingRoute?.(route);
        MG.applyEnquiryRecommendation?.();
        if (focus) position('fastBookingCard', token);
      }
    } else if (route.view === 'track') {
      if (focus) position(catalogueTrack(route.track), token);
    } else if (route.view === 'topic') {
      const topic = MG.TOPICS?.find(item => item.id === route.topic);
      if (!topic) return;
      if (MG.state.isMentor || MG.state.data?.unlocked?.[topic.id]) {
        if (MG.state.currentTopicId !== topic.id) MG.openWorkspace(topic.id);
        if (focus) position('wsTopicTitle', token);
      } else {
        hide(catalogueTrack(route.track), true);
        topicPreview(topic);
        if (focus) position('mentorTopicDetail', token);
      }
    } else if (route.view === 'explore') {
      MG.renderLearningDiscovery?.(byId('mentorDiscovery'),route);
      if (focus) position('mentorExploreHeading', token);
    } else if (route.view === 'learning') {
      MG.renderLearningWorkspace?.(byId('mentorLearningCentre'),MG.workspaceUi?.state || {});
      if (focus) position('mentorLearningCentre', token);
    } else if (route.view === 'lesson') {
      MG.renderLearningLesson?.(byId('mentorLesson'),route.lesson,route);
      if (focus) position('mentorLesson', token);
    } else if (route.view === 'confirmation') {
      void MG.openBookingConfirmation?.(route.booking)?.catch(() => {});
    } else if (route.view === 'sessions') {
      void MG.openSessionBooking?.(route.booking)?.catch(() => {});
    } else if (route.view === 'chats') {
      MG.openWorkspaceChats?.(route.booking);
    } else if (route.view === 'profile') {
      if (MG.openWorkspaceSettings) MG.openWorkspaceSettings();
      else if (!byId('profileModal')) MG.openProfileModal?.();
    } else if(route.view==='stories'){
      const ui=MG.workspaceUi,owner=ui?.state.owner;
      if(owner?.admin&&ui.matches(owner)&&!MG.state.viewingAs){
        const body=ui.openPanel('stories','Learner Stories');
        if(body&&!body.querySelector('.story-admin')){
          body.append(ui.node('p',MG.launchText?.('Loading…')||'Loading…','mw-loading'));
          const active=()=>ui.matches(owner)&&ui.state.tab==='stories'&&read().view==='stories'&&token===generation;
          void import('./mg-story-editor.js').then(editor=>{
            if(active())editor.open(MG,body,owner);
          }).catch(()=>{if(active())body.replaceChildren(ui.button('Try again',()=>MG.renderMentorRoute()))});
        }
      }else MG.openWorkspaceSettings?.();
    } else if (['students','enquiries','content'].includes(route.view)) {
      if (MG.state.isMentor || MG.workspaceUi?.state.owner?.admin) MG.openStudentsEnquiries?.('',route.view);
      else MG.openWorkspaceSettings?.();
    } else if (route.view === 'payments') {
      MG.openPaymentLedger?.();
    } else if (focus) {
      position('mentorDashboard', token);
    }
    MG.updateActiveRoute?.(route.view);
    if (focus && MG.workspaceUi?.state.owner?.admin && panelId(route.view) && route.view !== previous?.view) {
      window.scrollTo({top:0,behavior:'instant'});
    }
  } finally { rendering = false; }
}

MG.navigate = function(input, replace = false) {
  const next = normalize(signedOut && !MG.state.googleUid && input.view === 'home' ? { view:'explore' } : input);
  const url = urlFor(next);
  if (url.href !== location.href) {
    const current = read();
    const sameBooking = next.view === 'book' && current.view === 'book' && next.topic === current.topic && next.track === current.track && next.session === current.session;
    history[replace ? 'replaceState' : 'pushState']({ ...history.state,
      mentorCheckout:sameBooking ? history.state?.mentorCheckout : null,
      mentorRoute:true, mentorReturn:!replace && !!panelId(next.view) }, '', url);
  }
  apply(next);
};
MG.currentMentorRoute = read;
MG.openPublicMentorRoute = () => {
  const route = read();
  if (!publicView(route.view)) return false;
  signedOut = true;
  MG.renderCatalog();
  apply(route);
  return true;
};
MG.signedInMentorRoute = () => {
  signedOut = false;
  document.body.classList.remove('mw-public-preview');
};
MG.renderMentorRoute = options => apply(read(), options);
MG.isRenderingMentorRoute = () => rendering;
MG.refreshLearningDestination = () => {
  if (shown?.view === 'learning') MG.renderLearningWorkspace?.(byId('mentorLearningCentre'),MG.workspaceUi?.state || {});
  if (shown?.view === 'lesson') MG.renderLearningLesson?.(byId('mentorLesson'),shown.lesson,shown);
  if (shown?.view === 'explore') MG.renderLearningDiscovery?.(byId('mentorDiscovery'),shown);
};
MG.showMentorRoutePanel = dialog => {
  const inline = Boolean(shown && panelId(shown.view) === dialog.id && byId('mentorRoutePanel'));
  if (dialog.open && dialog.hasAttribute('data-mentor-inline') !== inline) dialog.close();
  dialog.toggleAttribute('data-mentor-inline', inline);
  if (!dialog.open) {
    if (inline) dialog.show();
    else dialog.showModal();
  }
  return inline;
};
MG.closeMentorRoute = view => {
  if (rendering || shown?.view !== view || read().view !== view) return;
  if (view === 'profile' && byId('mentorWorkspaceDialog')?.open) return;
  if (history.state?.mentorReturn) history.back();
  else MG.navigate({ view:'home' }, true);
};
window.addEventListener('popstate', () => apply(read()));
document.addEventListener('close', event => {
  const view = shown?.view;
  if (view === 'profile' && byId('profileModal')) return;
  if (view && event.target.id === panelId(view) && !event.target.open) MG.closeMentorRoute(view);
}, true);
document.addEventListener('mentor-rates-updated', () => {
  if (shown?.view === 'topic' && !MG.state.currentTopicId) apply(read(), { focus:false });
});
document.addEventListener('mentor-language-changed', () => {
  if (shown) MG.renderCatalog?.();
  MG.refreshLearningDestination();
  if (shown?.view === 'topic' && !MG.state.currentTopicId) apply(read(), { focus:false });
});
})(window.MG = window.MG || {});
