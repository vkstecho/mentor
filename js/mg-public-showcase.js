(function () {
'use strict';

const channel = 'https://www.youtube.com/@vkstechpro';
const channelId = 'UCSJiDqOZiwIQBBsXjxFwSSg';
const storageKey = 'mentor:vks-tech-public-videos:v1';
const refreshAfter = 60 * 60 * 1000;
const discardAfter = 7 * 24 * refreshAfter;
const mounted = new WeakMap();
let catalogue, request, retryAfter=0;
const text = value => window.MentorLocale?.text?.(value) || value;

function node(tag, label, css, literal = false) {
  const element = document.createElement(tag);
  if (label) element.append(literal ? label : window.MentorLocale?.label?.(label) || text(label));
  if (css) element.className = css;
  return element;
}

function link(label, destination) {
  const action = node('a', label, 'ms-link');
  action.href = destination;
  action.target = '_blank';
  action.rel = 'noopener noreferrer';
  return action;
}

function button(label, click) {
  const action = node('button', label, 'ms-control');
  action.type = 'button';
  action.addEventListener('click', click);
  return action;
}

function viewWhenNear(host, work, anchor = host) {
  if (!host || !anchor || mounted.has(host)) return;
  if (!('IntersectionObserver' in window)) {
    mounted.set(host, {});
    work(host);
    return;
  }
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    observer.disconnect();
    work(host);
  }, { rootMargin: '140px' });
  mounted.set(host, { observer });
  observer.observe(anchor);
}

function normalize(items, playlist) {
  const pattern = playlist ? /^[A-Za-z0-9_-]{8,64}$/ : /^[A-Za-z0-9_-]{11}$/;
  return (Array.isArray(items) ? items : []).filter(item => pattern.test(item?.id || '') &&
    typeof item.title === 'string' && item.title.trim() && item.title.length <= 220).slice(0, 12).map(item => {
      let thumbnail = !playlist ? 'https://i.ytimg.com/vi/' + item.id + '/mqdefault.jpg' : '';
      try {
        const url = new URL(item.thumb || item.thumbnail);
        if (url.origin === 'https://i.ytimg.com' && /^\/vi\/[A-Za-z0-9_-]{11}\/[a-z]+\.jpg$/i.test(url.pathname)) thumbnail = url.href;
      } catch {}
      const publishedAt = !playlist && typeof item.publishedAt === 'string' && Number.isFinite(Date.parse(item.publishedAt))
        ? item.publishedAt : null;
      return { id: item.id, title: item.title, thumbnail, publishedAt };
    });
}

function currentCatalogue() {
  if (!catalogue) {
    try { catalogue = JSON.parse(localStorage.getItem(storageKey)); } catch {}
  }
  const age = Date.now() - catalogue?.fetchedAt;
  if (!(age >= 0 && age < discardAfter) || catalogue?.channelId !== channelId) return null;
  return { videos: normalize(catalogue.videos, false).sort((a,b) => (Date.parse(b.publishedAt) || 0) - (Date.parse(a.publishedAt) || 0)),
    playlists: normalize(catalogue.playlists, true), fresh: age < refreshAfter };
}

async function load(force = false) {
  const cached = currentCatalogue();
  if (!force && (cached?.fresh || Date.now() < retryAfter)) return cached;
  if (!request) request = (async () => {
    if (!window.mentorFirebaseConfigIsSafe?.(window.MENTOR_FIREBASE_CONFIG)) throw new Error('Missing configuration');
    const project = window.MENTOR_FIREBASE_CONFIG.projectId;
    const url = 'https://asia-south1-' + project + '.cloudfunctions.net/getYoutubeShowcase';
    const res = await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"data":{}}',
      signal: AbortSignal.timeout(6000)
    });
    if (!res.ok) throw new Error('Metadata unavailable');
    const data = (await res.json()).result;
    if (data?.channelId !== channelId) throw new Error('Unexpected channel');
    catalogue = {channelId, fetchedAt:Date.now(), videos:normalize(data.videos,false), playlists:normalize(data.playlists,true)};
    try { localStorage.setItem(storageKey, JSON.stringify(catalogue)); } catch {}
    return currentCatalogue();
  })().catch(() => {
    retryAfter = Date.now() + 120000;
    return cached;
  }).finally(() => { request = null; });
  return request;
}

function build(host) {
  const state = { mode: 'videos' };
  mounted.set(host, state);
  const toolbar = node('div', null, 'ms-toolbar');
  const gallery = node('div', null, 'ms-grid');
  const player = node('div', null, 'ms-player');
  const status = node('p', 'Loading free videos…', 'ms-status');
  status.setAttribute('role', 'status');
  player.hidden = true;
  const channelLink = link('View all on YouTube ↗', channel + '/videos');
  const videos = button('Videos', () => switchTab('videos'));
  const lists = button('Playlists', () => switchTab('playlists'));
  toolbar.append(videos, lists, channelLink);
  const heading = host.querySelector(':scope > h2');
  host.replaceChildren(...(heading ? [heading] : []), toolbar, status, player, gallery);
  let data = currentCatalogue();
  function localizeVideo(play, title, playlist) {
    play.setAttribute('aria-label', text(playlist ? 'Watch playlist' : 'Watch video') + ': ' + title);
  }
  function formatDate(value) {
    return new Intl.DateTimeFormat(document.documentElement.lang === 'hi' ? 'hi-IN' : 'en-IN',
      {dateStyle:'medium',timeZone:'Asia/Kolkata'}).format(new Date(value));
  }
  // Update the mounted UI without fetching data, replacing the player or resetting the tab.
  state.localize = () => {
    for (const card of gallery.querySelectorAll('.ms-video')) {
      const date = card.querySelector('time');
      if (date) date.textContent = formatDate(date.dateTime);
      localizeVideo(card.querySelector('button'), card.querySelector('h3').textContent, state.mode === 'playlists');
    }
  };
  if (data) render();

  async function refresh(force = false) {
    if (state.refreshing) return state.refreshing;
    state.refreshing = load(force).then(updated => {
      if (data !== updated) {
        data = updated;
        if (host.isConnected) render();
      } else if (!updated) render();
    }).finally(() => { state.refreshing = null; });
    return state.refreshing;
  }
  state.refresh = refresh;
  void refresh();

  function clearPlayer() {
    player.replaceChildren();
    player.hidden = true;
  }
  state.close = clearPlayer;
  function switchTab(mode) {
    clearPlayer();
    state.mode = mode;
    render();
  }
  function watch(item, playlist, opener) {
    clearPlayer();
    const header = node('div', null, 'ms-toolbar');
    header.append(node('strong', item.title, null, true), button('Close video', () => {
      clearPlayer();
      if (opener.isConnected) opener.focus();
    }));
    const video = node('iframe');
    video.title = item.title;
    video.src = 'https://www.youtube-nocookie.com/embed/' + (playlist ? 'videoseries?list=' : '') + encodeURIComponent(item.id);
    video.allow = 'encrypted-media; picture-in-picture; fullscreen';
    video.allowFullscreen = true;
    video.referrerPolicy = 'strict-origin-when-cross-origin';
    player.append(header, video);
    player.hidden = false;
    header.lastElementChild.focus({ preventScroll: true });
    player.scrollIntoView({ block: 'nearest' });
  }
  function render() {
    const playlist = state.mode === 'playlists';
    videos.setAttribute('aria-pressed', String(!playlist));
    lists.setAttribute('aria-pressed', String(playlist));
    channelLink.href = channel + (playlist ? '/playlists' : '/videos');
    const items = data?.[state.mode] || [];
    status.hidden = Boolean(data?.fresh && items.length);
    status.replaceChildren(node('span', !data ? 'Videos are temporarily unavailable.'
      : !data.fresh ? 'Showing previously loaded videos.' : 'No items are available.'),
      ...(!data || !data.fresh ? [button('Try again', () => refresh(true))] : []));
    gallery.replaceChildren();
    if (!items.length && playlist) {
      gallery.append(link('Browse playlists on the VKS Tech channel ↗', channel + '/playlists'));
      return;
    }
    for (const item of items.slice(0, 6)) {
      const card = node('article', null, 'ms-video');
      if (item.thumbnail) {
        const image = node('img');
        image.src = item.thumbnail;
        image.loading = 'lazy';
        image.referrerPolicy = 'no-referrer';
        image.alt = '';
        image.width = 320;
        image.height = 180;
        card.append(image);
      }
      const details = node('div');
      const play = button(playlist ? 'Watch playlist' : 'Watch video', () => watch(item, playlist, play));
      localizeVideo(play, item.title, playlist);
      details.append(node('h3', item.title, null, true));
      if (item.publishedAt) {
        const date = node('time', formatDate(item.publishedAt), null, true);
        date.dateTime = item.publishedAt;
        details.append(date);
      }
      details.append(play);
      card.append(details);
      gallery.append(card);
    }
  }
}

const feedbackImage = /^\/assets\/[a-z0-9-]+\.(webp|png|jpg)$/i;

function sessionStory(row) {
  const story = node('article', null, 'ms-story');
  if (typeof row.image === 'string' && feedbackImage.test(row.image)) {
    const portrait = node('img');
    portrait.alt = '';
    portrait.loading = 'lazy';
    portrait.decoding = 'async';
    portrait.src = row.image;
    portrait.addEventListener('error', () => portrait.remove(), { once: true });
    story.append(portrait);
  }
  const heading = node('div', null, 'ms-story-heading');
  const author = node('strong');
  author.textContent = row.author;
  const date = node('time');
  // The learner supplied the month and day only. Never infer a session year.
  date.dateTime = row.lastSession;
  const day = new Date('2000-' + row.lastSession + 'T00:00:00Z');
  const en = 'Last session · ' + day.toLocaleDateString('en-IN', { day:'numeric', month:'short', timeZone:'UTC' });
  const hi = 'पिछला सत्र · ' + day.toLocaleDateString('hi-IN', { day:'numeric', month:'long', timeZone:'UTC' });
  date.textContent = en;
  window.MentorLocale?.bindPair(date.firstChild, en, hi);
  heading.append(author, date);
  const quote = node('blockquote');
  quote.lang = 'en';
  quote.translate = false;
  quote.textContent = row.quote;
  const links = node('div', null, 'ms-story-links');
  if (typeof row.website === 'string' && /^(?:[a-z0-9-]+\.)+[a-z]{2,24}$/i.test(row.website)) {
    const site = row.websiteVerified === true
      ? link(row.website, 'https://' + row.website + '/')
      : node('span', row.website);
    site.classList.add('ms-site');
    links.append(site);
  }
  if (typeof row.youtube === 'string' && /^@[a-z0-9_.-]{3,30}$/i.test(row.youtube)) {
    const channel = link(row.youtube, 'https://youtube.com/' + row.youtube);
    channel.classList.add('ms-channel');
    channel.setAttribute('aria-label', 'YouTube ' + row.youtube);
    links.append(channel);
  }
  story.append(heading, quote);
  if (links.childElementCount) story.append(links);
  return story;
}

let feedback;
async function buildFeedback(host) {
  feedback ||= fetch('/assets/mentor-approved-feedback.json', { signal: AbortSignal.timeout(5000) })
    .then(response => response.ok ? response.json() : null).catch(() => null);
  const data = await feedback;
  const approved = (Array.isArray(data?.items) ? data.items : []).filter(row =>
    ['Mentor learner feedback', 'VKS Tech professional feedback'].includes(row.scope) &&
    typeof row.quote === 'string' && row.quote.trim() && row.quote.length <= 1600 &&
    typeof row.author === 'string' && row.author.length <= 100 && typeof row.context === 'string' && row.context.length <= 160);
  if (!approved.length) {
    const action = host.id === 'landingTestimonials' ? link('Share feedback', '/enquiry')
      : button('Open your sessions', () => window.MG?.openSessionBooking?.());
    host.replaceChildren(node('p','Completed a Mentor session? Tell us how it went.'), action);
    return;
  }
  const grid = node('div', null, 'ms-grid');
  for (const row of approved.slice(0, 8)) {
    if (row.scope === 'Mentor learner feedback' && typeof row.lastSession === 'string' &&
        /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(row.lastSession)) {
      grid.append(sessionStory(row));
      continue;
    }
    const figure = node('figure', null, 'ms-quote');
    const quote = node('blockquote', row.quote, null, true);
    const author = node('figcaption', [row.author,row.context].filter(Boolean).join(' · '), null, true);
    const category = node('p', row.scope);
    figure.append(category, quote, author);
    if (typeof row.image === 'string' && feedbackImage.test(row.image)) {
      const photo = node('img');
      photo.src = row.image;
      photo.alt = '';
      photo.loading = 'lazy';
      photo.width = 54;
      photo.height = 54;
      author.prepend(photo);
    }
    grid.append(figure);
  }
  host.replaceChildren(grid);
  const section = host.closest('section');
  if (section?.id === 'testimonials') section.hidden = false;
}
window.MentorShowcase = {
  observe(host) {
    const active = host && mounted.get(host);
    if (active?.refresh && !currentCatalogue()?.fresh) void active.refresh();
    else viewWhenNear(host, build);
  },
  close: host => mounted.get(host)?.close?.(),
  feedback: (host, anchor) => viewWhenNear(host, buildFeedback, anchor)
};
function refreshVisible() {
  if (document.hidden) return;
  document.querySelectorAll('#vksYoutubeShowcase, #landingVideoShowcase').forEach(host => {
    if (host.getClientRects().length && mounted.get(host)?.refresh && !currentCatalogue()?.fresh) void mounted.get(host).refresh();
  });
}
document.addEventListener('mentor-language-changed', () => {
  document.querySelectorAll('#vksYoutubeShowcase, #landingVideoShowcase').forEach(host => mounted.get(host)?.localize?.());
});
window.addEventListener('online', refreshVisible);
document.addEventListener('visibilitychange', refreshVisible);
setInterval(refreshVisible, refreshAfter);
})();
