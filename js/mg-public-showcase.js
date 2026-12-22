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

// The same card renders the built-in story, the admin preview and the public feed.
const storyPath='mentor_v3/learnerStoriesV1';
const socials={
  website:[], youtube:['youtube.com','youtu.be'], facebook:['facebook.com','fb.com'],
  instagram:['instagram.com'], linkedin:['linkedin.com'], other:[]
};
const platforms={youtube:'YouTube',facebook:'Facebook',instagram:'Instagram',linkedin:'LinkedIn'};
const validPhoto=s=>typeof s==='string'&&s.length<=64000&&/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(s);
function storyUrl(key,input){
  const raw=String(input||'').trim();
  if(!raw||raw.length>400||/[\s\\\u0000-\u001f]/.test(raw)||!Object.hasOwn(socials,key))return '';
  let value=raw;
  if(key==='youtube'&&/^@[\w.-]{2,50}$/.test(raw))value='youtube.com/'+raw;
  if(['facebook','instagram'].includes(key)&&/^@?[\w.]{1,50}$/.test(raw)&&!raw.includes('.com'))value=socials[key][0]+'/'+raw.replace(/^@/,'');
  if(!/^https?:\/\//i.test(value))value='https://'+value;
  try{
    const url=new URL(value);
    if(!/^https?:$/.test(url.protocol)||url.username||url.password||url.port||
      !/^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,24}$/i.test(url.hostname))return '';
    if(socials[key].length&&(!socials[key].some(h=>url.hostname===h||url.hostname.endsWith('.'+h))||url.pathname==='/'))return '';
    url.protocol='https:';
    return url.href.length<=400?url.href:'';
  }catch{return ''}
}
function storyDate(value){
  if(typeof value!=='string'||!/^(?:\d{4}-)?\d{2}-\d{2}$/.test(value))return null;
  const full=value.length===5?'2000-'+value:value;
  const day=new Date(full+'T00:00:00Z');
  return Number.isFinite(+day)&&day.toISOString().slice(0,10)===full?day:null;
}
function sessionStory(row){
  const card=node('article',null,'ms-story');
  card.dataset.userCopy='';
  if(typeof row.image==='string'&&(feedbackImage.test(row.image)||validPhoto(row.image))){
    const portrait=node('img');
    portrait.alt='';portrait.loading='lazy';portrait.decoding='async';
    portrait.addEventListener('error',()=>portrait.remove(),{once:true});
    portrait.src=row.image;card.append(portrait);
  }
  const heading=node('div',null,'ms-story-heading');
  const author=node('strong',row.author,null,true);author.translate=false;heading.append(author);
  const day=storyDate(row.lastSession);
  if(day){
    const date=node('time');date.dateTime=row.lastSession;
    const opts={day:'numeric',timeZone:'UTC',...(row.lastSession.length===10?{year:'numeric'}:{})};
    const en='Last session · '+day.toLocaleDateString('en-IN',{...opts,month:'short'});
    const hi='पिछला सत्र · '+day.toLocaleDateString('hi-IN',{...opts,month:'long'});
    date.textContent=en;window.MentorLocale?.bindPair(date.firstChild,en,hi);heading.append(date);
  }
  const quote=node('blockquote',row.quote,null,true);
  quote.translate=false;quote.dir='auto';quote.lang=/[\u0900-\u097f]/.test(row.quote)?'hi':'en';
  const links=node('div',null,'ms-story-links');
  for(const key of Object.keys(socials)){
    const href=storyUrl(key,row[key]);if(!href)continue;
    const name=new URL(href).hostname.replace(/^www\./,'');
    const label=key==='youtube'&&row.youtube.startsWith('@')?row.youtube:platforms[key]||name;
    const a=key==='website'&&row.websiteVerified===false?node('span',label,null,true):link(label,href);
    a.classList.add(key==='website'?'ms-site':key==='youtube'?'ms-channel':'ms-social');
    if(key==='youtube'&&label.startsWith('@'))a.setAttribute('aria-label','YouTube '+label);
    links.append(a);
  }
  card.append(heading,quote);
  if(links.childElementCount)card.append(links);
  return card;
}
// A small, key-ordered public page. The private contact tree is never requested here.
async function storyPage(before=''){
  const config=window.MENTOR_FIREBASE_CONFIG;
  if(!window.mentorFirebaseConfigIsSafe?.(config))throw Error('Story feed unavailable');
  const url=new URL('/'+storyPath+'/published.json',config.databaseURL);
  url.searchParams.set('orderBy','"$key"');
  url.searchParams.set('limitToLast',before?'6':'5');
  if(before)url.searchParams.set('endAt',JSON.stringify(before));
  const res=await fetch(url,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8500)});
  if(!res.ok)throw Error('Story feed unavailable');
  const data=await res.json()||{};
  const keys=Object.keys(data).filter(k=>k!==before&&/^[-_0-9A-Za-z]{20}$/.test(k)).sort().reverse();
  const rows=keys.slice(0,4).map(id=>({id,row:data[id]})).filter(({row})=>
    row?.approved===true&&typeof row.author==='string'&&row.author.trim()&&row.author.length<=100&&
    typeof row.quote==='string'&&row.quote.trim()&&row.quote.length<=600);
  return {rows,next:keys.length>4?keys[3]:''};
}
let feedback;
const storyFeeds=new WeakMap();
async function buildFeedback(host){
  const feed={when:Date.now()};storyFeeds.set(host,feed);
  feedback ||= fetch('/assets/mentor-approved-feedback.json',{signal:AbortSignal.timeout(5000)})
    .then(r=>r.ok?r.json():null).catch(()=>null);
  const pending=storyPage().catch(()=>null);
  const data=await feedback;
  if(storyFeeds.get(host)!==feed)return;
  const fixed=node('div',null,'ms-grid'),live=node('div',null,'ms-grid');
  const controls=node('div',null,'ms-more');
  for(const row of (Array.isArray(data?.items)?data.items:[]).slice(0,8)){
    if(!['Mentor learner feedback','VKS Tech professional feedback'].includes(row.scope)||
       typeof row.quote!=='string'||!row.quote.trim()||row.quote.length>1600||
       typeof row.author!=='string'||row.author.length>100||typeof row.context!=='string'||row.context.length>160)continue;
    if(row.scope==='Mentor learner feedback'&&storyDate(row.lastSession)){
      fixed.append(sessionStory({...row,websiteVerified:row.websiteVerified===true}));continue;
    }
    const figure=node('figure',null,'ms-quote');
    const author=node('figcaption',[row.author,row.context].filter(Boolean).join(' · '),null,true);
    if(typeof row.image==='string'&&feedbackImage.test(row.image)){
      const img=node('img');img.src=row.image;img.alt='';img.loading='lazy';img.width=54;img.height=54;author.prepend(img);
    }
    figure.append(node('p',row.scope),node('blockquote',row.quote,null,true),author);fixed.append(figure);
  }
  const mount=()=>{
    host.replaceChildren(live,fixed,controls);
    const section=host.closest('section');if(section?.id==='testimonials')section.hidden=false;
  };
  if(!host.childElementCount&&fixed.childElementCount)mount();
  function add(page){
    if(storyFeeds.get(host)!==feed)return;
    for(const {row} of page.rows)live.append(sessionStory(row));
    controls.replaceChildren();
    if(page.next){
      const more=button('More learner stories',async()=>{
        more.disabled=true;
        try{add(await storyPage(page.next))}catch{more.disabled=false;more.textContent=text('Try again')}
      });
      controls.append(more);
    }
  }
  const page=await pending;
  if(storyFeeds.get(host)!==feed)return;
  if(!page&&host.querySelector('.ms-story'))return;
  if(page)add(page);
  if(live.childElementCount||fixed.childElementCount)mount();
  else host.replaceChildren(node('p','Completed a Mentor session? Tell us how it went.'),host.id==='landingTestimonials'?link('Share feedback','/enquiry'):button('Open your sessions',()=>window.MG?.openSessionBooking?.()));
}
window.MentorShowcase = {
  storyPath,storyUrl,sessionStory,storyPage,validPhoto,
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
  for(const host of document.querySelectorAll('#landingTestimonials,#mentorTestimonialsScroll')){
    const feed=storyFeeds.get(host);
    if(feed&&host.getClientRects().length&&Date.now()-feed.when>60000)void buildFeedback(host);
  }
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
