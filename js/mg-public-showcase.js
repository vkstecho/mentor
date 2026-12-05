(function () {
'use strict';

const channel = 'https://www.youtube.com/@vkstechpro';
const fallback = {
  videos: [
    { id: 'AfMVfQhAK6o', title: '1 Minute main Excel Complete FREE chatGPT se | FREE Complete Excel Course #excel' },
    { id: 'j1O49QR4lGw', title: '3 Ghante Ki PPT Sirf 1 Minute Mein! FREE Claude AI Voice Prompt Trick 🤖 #Shorts' },
    { id: 'ktcKdvgfzxQ', title: 'No Manager Tells This: Metalliser Capacity Kaise Nikale | Real MT/Day Calculation' }
  ],
  playlists: []
};
const mounted = new WeakMap();
let catalogue;
const text = value => window.MentorLocale?.text?.(value) || value;

function node(tag, label, css) {
  const element = document.createElement(tag);
  if (label) element.textContent = text(label);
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
  if (!('IntersectionObserver' in window)) { work(host); return; }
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
        const url = new URL(item.thumb);
        if (url.origin === 'https://i.ytimg.com' && /^\/vi\/[A-Za-z0-9_-]{11}\/[a-z]+\.jpg$/i.test(url.pathname)) thumbnail = url.href;
      } catch {}
      return { id: item.id, title: item.title, thumbnail };
    });
}

function load() {
  catalogue ||= (async () => {
    try {
      if (!window.mentorFirebaseConfigIsSafe?.(window.MENTOR_FIREBASE_CONFIG)) throw new Error('Missing configuration');
      const project = window.MENTOR_FIREBASE_CONFIG.projectId;
      const url = 'https://asia-south1-' + project + '.cloudfunctions.net/getYoutubeShowcase';
      const res = await fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{"data":{}}',
        signal: AbortSignal.timeout(7000)
      });
      if (!res.ok) throw new Error('Metadata unavailable');
      const data = (await res.json()).result;
      if (data?.channelId !== 'UCSJiDqOZiwIQBBsXjxFwSSg') throw new Error('Unexpected channel');
      const videos = normalize(data.videos, false);
      return { videos: videos.length ? videos : normalize(fallback.videos, false), playlists: normalize(data.playlists, true) };
    } catch {
      return { videos: normalize(fallback.videos, false), playlists: [] };
    }
  })();
  return catalogue;
}

async function build(host) {
  const state = { mode: 'videos', limit: 3 };
  mounted.set(host, state);
  const toolbar = node('div', null, 'ms-toolbar');
  const gallery = node('div', null, 'ms-grid');
  const player = node('div', null, 'ms-player');
  const status = node('p', 'Loading free videos…', 'ms-status');
  status.setAttribute('role', 'status');
  player.hidden = true;
  const channelLink = link('VKS Tech on YouTube ↗', channel);
  const videos = button('Videos', () => switchTab('videos'));
  const lists = button('Playlists', () => switchTab('playlists'));
  toolbar.append(videos, lists, channelLink);
  const heading = host.querySelector(':scope > h2');
  host.replaceChildren(...(heading ? [heading] : []), toolbar, status, player, gallery);
  const data = await load();
  if (!host.isConnected) return;
  status.remove();

  function clearPlayer() {
    player.replaceChildren();
    player.hidden = true;
  }
  state.close = clearPlayer;
  function switchTab(mode) {
    clearPlayer();
    state.mode = mode;
    state.limit = 3;
    render();
  }
  function watch(item, playlist, opener) {
    clearPlayer();
    const header = node('div', null, 'ms-toolbar');
    header.append(node('strong', item.title), button('Close video', () => {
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
    const items = data[state.mode];
    gallery.replaceChildren();
    if (!items.length) {
      gallery.append(link('Browse playlists on the VKS Tech channel ↗', channel + '/playlists'));
      return;
    }
    for (const item of items.slice(0, state.limit)) {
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
      play.setAttribute('aria-label', (playlist ? 'Watch playlist: ' : 'Watch video: ') + item.title);
      details.append(node('h3', item.title), play);
      card.append(details);
      gallery.append(card);
    }
    if (items.length > state.limit) gallery.append(button('Show more', () => { state.limit += 3; render(); }));
  }
  render();
}

let feedback;
async function buildFeedback(host) {
  feedback ||= fetch('/assets/mentor-approved-feedback.json', { signal: AbortSignal.timeout(5000) })
    .then(response => response.ok ? response.json() : null).catch(() => null);
  const data = await feedback;
  if (!data?.items?.length) return;
  const approved = data.items.filter(row =>
    ['Mentor learner feedback', 'VKS Tech professional feedback'].includes(row.scope) &&
    typeof row.quote === 'string' && row.quote.trim() && row.quote.length <= 1600 &&
    typeof row.author === 'string' && row.author.length <= 100 && typeof row.context === 'string' && row.context.length <= 160);
  if (!approved.length) return;
  const grid = node('div', null, 'ms-grid');
  for (const row of approved.slice(0, 8)) {
    const figure = node('figure', null, 'ms-quote');
    const quote = node('blockquote', row.quote);
    const author = node('figcaption', [row.author,row.context].filter(Boolean).join(' · '));
    const category = node('p', row.scope);
    figure.append(category, quote, author);
    if (typeof row.image === 'string' && /^\/assets\/[a-z0-9-]+\.(webp|png|jpg)$/i.test(row.image)) {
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
  if (section?.id === 'mentorTestimonials' && window.MG?.currentMentorRoute?.().view === 'explore') section.classList.remove('hidden');
}
window.MentorShowcase = {
  observe: host => viewWhenNear(host, build),
  close: host => mounted.get(host)?.close?.(),
  feedback: (host, anchor) => viewWhenNear(host, buildFeedback, anchor)
};
})();
