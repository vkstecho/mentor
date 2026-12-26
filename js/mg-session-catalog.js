// Public session information. Account verification and charging stay with the existing booking flow.
const MG=window.MG, path='mentor_settings/app', key='sessionCatalogV1';
const host=document.getElementById('sessionCatalog');
const sheet=document.createElement('dialog');
sheet.className='sc';sheet.dataset.userCopy='';sheet.setAttribute('aria-labelledby','scTitle');
document.body.append(sheet);
const themes=[["AI & social media|AI और सोशल मीडिया","#5644b3","ai_models"],["Excel & PowerPoint|Excel और PowerPoint","#096e65","excel_ai"],["YouTube|YouTube","#ba3436","digital_marketing"],["AI video|AI वीडियो","#99501c","video_ai"]];
const defaults=[
  {
    "id": "social-bot",
    "theme": 0,
    "minutes": 60,
    "active": true,
    "title": "Build your social media AI bot|सोशल मीडिया के लिए AI बॉट बनाएँ",
    "summary": "Turn one idea into posts, captions and a short AI video for your channels.|एक आइडिया से अपने चैनलों के लिए पोस्ट, कैप्शन और छोटा AI वीडियो बनाएँ।",
    "steps": "Set up a bot with your brand voice and audience.\nDraft a week of posts and turn one into a video.\nReview each draft before scheduling or publishing.|ब्रांड की भाषा और दर्शकों के हिसाब से बॉट सेट करें।\nएक हफ़्ते की पोस्ट लिखें और एक पोस्ट से वीडियो बनाएँ।\nपोस्ट शेड्यूल या प्रकाशित करने से पहले जाँचें।",
    "prep": "Bring a sample post and the names of your platforms. Never share your passwords.|एक नमूना पोस्ट और प्लेटफ़ॉर्म के नाम लाएँ। पासवर्ड साझा न करें।",
    "videos": [
      {
        "label": "Make ChatGPT your Social Media Manager for FREE · AIPerksHub",
        "url": "https://www.youtube.com/watch?v=BZc8Lr40-aA"
      },
      {
        "label": "Create with Flow · Google",
        "url": "https://www.youtube.com/watch?v=oKjDeMtBZ4g"
      }
    ]
  },
  {
    "id": "production-ppt",
    "theme": 1,
    "minutes": 60,
    "active": true,
    "title": "Automate your production PPT|प्रोडक्शन की PPT ऑटोमेट करें",
    "summary": "Turn a daily Excel sheet into a reusable review deck for output, waste and OEE.|रोज़ की Excel शीट से उत्पादन, वेस्टेज और OEE की रिपोर्ट बनाना सीखें।",
    "steps": "Clean the shift report and map data to KPIs.\nLink charts and tables to PowerPoint.\nUpdate the figures and check the slides against the source.|शिफ्ट रिपोर्ट का डेटा साफ़ करके KPI से जोड़ें।\nचार्ट और टेबल को PowerPoint से जोड़ें।\nआँकड़े बदलें और स्लाइड का मिलान मूल डेटा से करें।",
    "prep": "Use a sample workbook without confidential factory data.|गोपनीय जानकारी हटाकर एक नमूना वर्कबुक लाएँ।",
    "videos": [
      {
        "label": "PPT में 100 किलो का फर्क! बॉस से पहले ChatGPT ने पकड़ा · VKS Tech",
        "url": "https://www.youtube.com/watch?v=-mSF1j8t0-8"
      },
      {
        "label": "Free AI Tools in Hindi · PPT, Excel & Office Tips · VKS Tech",
        "url": "https://www.youtube.com/playlist?list=PLSEcJbKyrWic"
      }
    ]
  },
  {
    "id": "youtube-setup",
    "theme": 2,
    "minutes": 30,
    "active": true,
    "title": "Set up your YouTube channel|अपना YouTube चैनल शुरू करें",
    "summary": "Choose your handle, set up your channel page and plan your first upload.|हैंडल चुनें, चैनल पेज तैयार करें और पहले वीडियो की योजना बनाएँ।",
    "steps": "Choose your channel topic, name and handle.\nAdd a banner, profile image and description.\nReview your upload settings and draft your first title.|चैनल का विषय, नाम और हैंडल चुनें।\nबैनर, प्रोफ़ाइल फ़ोटो और परिचय जोड़ें।\nअपलोड सेटिंग देखें और पहला शीर्षक लिखें।",
    "prep": "Have your Google account ready on your own device.|अपने डिवाइस पर Google खाते में साइन इन रखें।",
    "videos": [
      {
        "label": "How to Create a YouTube Channel & Customize It · YouTube Creators",
        "url": "https://www.youtube.com/watch?v=aKydtOXW8mI"
      }
    ]
  },
  {
    "id": "ai-video",
    "theme": 3,
    "minutes": 60,
    "active": true,
    "title": "Make an AI video in one hour|एक घंटे में AI वीडियो बनाना सीखें",
    "summary": "Go from a short script to a first cut with visuals, voice-over and subtitles.|स्क्रिप्ट, विज़ुअल, आवाज़ और सबटाइटल के साथ पहला ड्राफ़्ट बनाएँ।",
    "steps": "Write a 30-second script and break it into scenes.\nCreate visuals and record or generate a voice-over.\nEdit captions and export a vertical video.|30 सेकंड की स्क्रिप्ट को अलग-अलग दृश्यों में बाँटें।\nविज़ुअल बनाएँ और आवाज़ रिकॉर्ड या जनरेट करें।\nकैप्शन ठीक करें और वर्टिकल वीडियो एक्सपोर्ट करें।",
    "prep": "Bring a topic, your preferred language and a sample image you can use.|एक विषय, अपनी भाषा और इस्तेमाल की अनुमति वाली तस्वीर तैयार रखें।",
    "videos": [
      {
        "label": "Create with Flow | How to use Google’s AI Creative Studio · Google",
        "url": "https://www.youtube.com/watch?v=oKjDeMtBZ4g"
      }
    ]
  }
];
const art=[
'<path d="M21 36C55 5 111 17 119 66S71 105 34 99" stroke="#ac9eed" stroke-width="2" stroke-dasharray="4 4" fill="none"/><g transform="rotate(-7 66 68)"><rect x="26" y="46" width="82" height="57" rx="21" fill="#6154cd"/><path d="M67 46V32" stroke="#392f84" stroke-width="5"/><circle cx="67" cy="29" r="6" fill="#ffb147"/><rect x="26" y="40" width="82" height="56" rx="21" fill="#fff"/><rect x="35" y="50" width="64" height="34" rx="15" fill="#292953"/><path d="M51 64v6m31-6v6" stroke="#8beee2" stroke-width="6" stroke-linecap="round"/><path d="M62 70q5 5 10 0" stroke="#fff" stroke-width="2" fill="none"/></g><rect x="88" y="15" width="36" height="26" rx="8" fill="#f24d5c"/><path d="M102 21l11 7-11 7z" fill="white"/><path d="M12 85l28-8-10 25-6-10z" fill="#2d8ef1"/>',
'<g transform="rotate(-8 60 60)"><rect x="15" y="22" width="76" height="76" rx="9" fill="#16816b"/><path d="M29 43h50M29 57h50M29 71h50M29 85h50M46 34v50M63 34v50" stroke="#b2e4cd" stroke-width="3"/></g><g transform="rotate(6 81 67)"><rect x="47" y="42" width="80" height="66" rx="7" fill="#99c2b9"/><rect x="47" y="38" width="80" height="65" rx="7" fill="white"/><rect x="47" y="38" width="80" height="10" rx="4" fill="#23465c"/><path d="M62 88V77m14 11V69m14 19V57" stroke="#00a389" stroke-width="9"/><circle cx="109" cy="67" r="10" fill="#ff925a"/><path d="M109 55v12h12" fill="#ffd6a8"/></g>',
'<rect x="16" y="29" width="106" height="80" rx="12" fill="#e1a8a7"/><rect x="16" y="24" width="106" height="80" rx="12" fill="white"/><rect x="23" y="32" width="92" height="42" rx="6" fill="#ffd8cf"/><rect x="48" y="39" width="42" height="28" rx="8" fill="#ed2636"/><path d="M65 45l13 8-13 8z" fill="#fff"/><circle cx="34" cy="88" r="8" fill="#233d61"/><path d="M48 86h21m-21 6h13" stroke="#93a7be" stroke-width="3" stroke-linecap="round"/><rect x="80" y="82" width="34" height="12" rx="6" fill="#ed3841"/>',
'<g transform="rotate(-8 67 65)"><rect x="24" y="40" width="87" height="63" rx="8" fill="#20385e"/><path d="M24 50h87" stroke="#7393b8" stroke-width="3"/><path d="M59 60l23 13-23 14z" fill="#ffbd53"/><g transform="rotate(-10 23 40)"><rect x="23" y="25" width="88" height="17" rx="4" fill="#243e62"/><path d="M40 25L30 42m34-17L54 42m34-17L78 42m30-17L98 42" stroke="#f6f6f6" stroke-width="9"/></g></g><path d="M112 25q2 17 17 19-15 2-17 18-3-16-18-18 15-2 18-19M100 78q2 10 11 11-9 2-11 11-2-9-10-11 9-1 10-11" fill="#f18921"/>'];

const clock='<svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10" cy="10" r="8"/><path d="M10 5v5l3 2"/></svg>',play='<span class="play"><svg viewBox="0 0 10 10"><path d="M2 0L10 5 2 10Z" fill="white"/></svg></span>';
const pic=i=>'<div class="art"><svg aria-hidden="true" viewBox="0 0 138 128"><rect width="138" height="128" rx="20" fill="'+['#edeaff','#def6ef','#ffebe8','#fff1da'][i]+'"/>'+art[i]+'</svg></div>';

const durations=[15,30,60,120,180,300];
const $=id=>document.getElementById(id);
const hi=()=>window.MentorLocale?.language()==='hi';
const tr=v=>v.split('|')[hi()?1:0]||v.split('|')[0];
const money=amt=>Number.isSafeInteger(amt)&&amt>0?'₹'+amt.toLocaleString('en-IN'):'—';
const mins=d=>d+tr(' min| मिनट');
function el(tag,cls='',value){
  const e=document.createElement(tag);if(cls)e.className=cls;
  if(value!==undefined)e.textContent=value;
  return e;
}
function btn(label,click,cls='btn light'){
  const b=el('button',cls,tr(label));b.type='button';b.onclick=click;return b;
}
function graphic(markup){
  // Only the fixed artwork above is rendered as markup. Catalog fields are plain text.
  const t=el('template');t.innerHTML=markup;return t.content.firstElementChild;
}
function videoUrl(raw){
  try{
    const u=new URL(raw), h=u.hostname.replace(/^(www|m|music)\./,''), p=u.pathname.split('/');
    if(u.protocol!=='https:'||u.username||u.password||u.port||!['youtube.com','youtu.be'].includes(h))return '';
    const id=h==='youtu.be'?p[1]:p[1]==='watch'?u.searchParams.get('v'):['shorts','live','embed'].includes(p[1])?p[2]:'';
    const list=h==='youtube.com'&&p[1]==='playlist'?u.searchParams.get('list'):'';
    if(/^[a-zA-Z0-9_-]{11}$/.test(id||''))return 'https://www.youtube.com/watch?v='+id;
    if(/^[a-zA-Z0-9_-]{10,100}$/.test(list||''))return 'https://www.youtube.com/playlist?list='+list;
  }catch{}
  return '';
}
function parse(raw){
  if(raw==null)return {version:0,items:structuredClone(defaults)};
  const pair=(x,n)=>typeof x==='string'&&x.split('|').length===2&&x.split('|').every(v=>v.trim()&&v.length<=n);
  const ids=new Set();
  if(!Number.isSafeInteger(raw.version)||raw.version<1||!Array.isArray(raw.items)||!raw.items.length||raw.items.length>24)throw Error('catalog');
  const items=raw.items.map(v=>{
    if(!v||typeof v.id!=='string'||!/^[a-z0-9-]{3,48}$/.test(v.id)||ids.has(v.id)||typeof v.active!=='boolean'||
       ('feeINR' in v&&(!Number.isSafeInteger(v.feeINR)||v.feeINR<1||v.feeINR>1000000))||
       !Number.isInteger(v.theme)||!themes[v.theme]||!durations.includes(v.minutes)||!pair(v.title,100)||
       !pair(v.summary,240)||!pair(v.steps,900)||!pair(v.prep,250))throw Error('session');
    const videos=v.videos??[];
    if(!Array.isArray(videos)||videos.length>8||videos.some(a=>!a||!videoUrl(a.url)||typeof a.label!=='string'||!a.label.trim()||a.label.length>140))throw Error('links');
    ids.add(v.id);
    return {...v,videos:videos.map(a=>({label:a.label,url:videoUrl(a.url)}))};
  });
  return {version:raw.version,items};
}
let model, rates=new Map(), filter=0, request=0, adminUser=null, selected=null, mode='',busy=false;
function config(){
  const c=window.MENTOR_FIREBASE_CONFIG;
  if(!window.mentorFirebaseConfigIsSafe?.(c))throw Error('config');
  return c;
}
async function readSettings(){
  const url=new URL('/'+path+'.json',config().databaseURL);
  const r=await fetch(url,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(8000)});
  if(!r.ok)throw Error('settings');
  const value=await r.json();
  if(value!==null&&(!value||typeof value!=='object'||Array.isArray(value)))throw Error('settings');
  return value||{};
}
async function readRates(){
  const r=await fetch('https://asia-south1-'+config().projectId+'.cloudfunctions.net/getPublicLearningCatalog',
    {method:'POST',headers:{'Content-Type':'application/json'},body:'{"data":{}}',signal:AbortSignal.timeout(8500)});
  if(!r.ok)throw Error('rates');
  const data=(await r.json()).result;
  if(data?.currency!=='INR'||!Array.isArray(data.tracks?.career_ai))throw Error('rates');
  return new Map(data.tracks.career_ai.filter(a=>durations.includes(a.minutes)&&Number.isSafeInteger(a.amountPaise)&&
    a.amountPaise>=100&&a.amountPaise%100===0).map(a=>[a.minutes,a.amountPaise/100]));
}
const fee=(row,prices=rates)=>row.feeINR??prices.get(row.minutes);
function owner(){
  const ui=MG.workspaceUi,user=window.MentorFB?.auth?.currentUser;
  return !!(user&&user===adminUser&&!user.isAnonymous&&ui?.state.owner?.admin&&ui.matches(ui.state.owner)&&!MG.state.viewingAs);
}
function dismiss(){
  if(sheet.open)sheet.close();
  sheet.replaceChildren();adminUser=null;mode='';selected=null;
}
sheet.addEventListener('cancel',event=>{if(busy)event.preventDefault();else dismiss()});
window.addEventListener('mentor-auth-changed',()=>{if(adminUser&&!owner())dismiss()});
function frame(label){
  const head=el('div','panelHead nav'),title=el('h2','',tr(label));title.id='scTitle';title.style.fontSize='18px';
  const body=el('div','panelBody'),foot=el('div','panelFoot');
  const close=btn('×',dismiss,'close');close.setAttribute('aria-label',tr('Close|बंद करें'));
  head.append(title,close);sheet.replaceChildren(head,body,foot);
  if(!sheet.open)sheet.showModal();else close.focus();
  return {body,foot};
}
function tag(row){
  const [label,colour]=themes[row.theme],s=el('span','eyebrow');s.style.setProperty('--color',colour);
  s.append(el('span','dot'),tr(label));return s;
}
function price(row){
  const m=el('div','meta'),info=el('span','row');
  info.append(graphic(clock),mins(row.minutes)+tr(' · 1:1 online| · ऑनलाइन 1:1'));
  m.append(info,el('strong','',fee(row)?money(fee(row)):tr('Fee unavailable|शुल्क उपलब्ध नहीं')));return m;
}
function begin(row){
  if(!fee(row)||!row.active)return;
  dismiss();MG.clearCheckoutSelection?.();
  MG.navigate({view:'book',session:row.id,topic:themes[row.theme][2],track:'career_ai'});
}
function book(row,full=false){
  const b=btn((full?tr('Book 1:1|सत्र बुक करें')+' · '+money(fee(row)):tr('Book 1:1|सत्र बुक करें'))+' →',()=>begin(row),'btn green'+(full?' full':''));
  b.disabled=!fee(row)||!row.active;return b;
}
function lessons(row){
  const block=el('section');block.append(el('h3','',tr('Watch free on YouTube|YouTube पर मुफ़्त देखें')));
  for(const v of row.videos){
    const link=el('a','lesson');link.href=videoUrl(v.url);link.target='_blank';link.rel='noopener noreferrer';link.referrerPolicy='no-referrer';
    link.append(graphic(play),el('span','',v.label),'↗');block.append(link);
  }
  if(!row.videos.length)block.append(el('p','hint',tr('No videos added yet.|अभी कोई वीडियो नहीं जोड़ा गया है।')));
  return block;
}
function detail(row,watch=false){
  selected=row;mode=watch?'watch':'detail';
  const {body,foot}=frame(watch?'Free lessons|मुफ़्त पाठ':'Session details|सत्र की जानकारी');
  const head=el('div','row'),area=el('div');area.append(tag(row),el('h2','',tr(row.title)));head.append(graphic(pic(row.theme)),area);
  body.append(head);
  if(!watch){
    const how=el('section'),list=el('ul','guide');
    for(const s of tr(row.steps).split('\n').filter(Boolean)){
      const li=el('li');li.append(el('span','tick','✓'),s);list.append(li);
    }
    how.append(el('h3','',tr('What we’ll do together|हम साथ में क्या करेंगे')),list);
    const prep=el('section','box');prep.append(el('b','',tr('Before the session|सत्र से पहले')),el('p','',tr(row.prep)));
    body.append(el('p','',tr(row.summary)),how,prep);
  }
  if(row.videos.length)body.append(lessons(row));
  if(watch)body.append(btn('View session details|सत्र की जानकारी',()=>detail(row),'btn light full'));
  if(!adminUser&&!MG.workspaceUi?.state.owner?.admin)foot.append(price(row),book(row,true));
}
function card(row){
  const wrap=el('article','card'),b=btn('',()=>detail(row),'mainCard'),copy=el('span');
  copy.append(tag(row),el('span','topic',tr(row.title)),el('span','desc',tr(row.summary)),el('span','details',tr('View session|सत्र की जानकारी')+' →'));
  b.append(copy,graphic(pic(row.theme)));
  const foot=el('div','foot'),actions=el('div','actions');
  if(row.videos.length){
    const playBtn=btn('Watch free|मुफ़्त देखें',()=>detail(row,true));playBtn.prepend(graphic(play));actions.append(playBtn);
  }
  if(!MG.workspaceUi?.state.owner?.admin)actions.append(book(row));
  foot.append(price(row),actions);wrap.append(b,foot);return wrap;
}
function render(){
  const top=el('div','topline'),nav=el('div','nav'),chips=el('div','chips'),grid=el('div','grid');
  top.append(btn('← Home|← होम',()=>MG.navigate({view:'home'}),'textlink'));
  if(!MG.workspaceUi?.state.owner?.admin)top.append(btn('Book a custom session|अपना विषय चुनें',()=>MG.openFastBooking?MG.openFastBooking():MG.navigate({view:'book'}),'custom'));
  host.replaceChildren(top,el('h1','',tr('What do you want to learn?|आप क्या सीखना चाहते हैं?')),
    el('p','intro',tr('Watch a free lesson or book a private session to work on your own project.|मुफ़्त वीडियो देखें या अपने प्रोजेक्ट पर साथ काम करने के लिए व्यक्तिगत सत्र बुक करें।')));
  if(!model)return;
  const active=model.items.filter(s=>s.active);
  ['All sessions|सभी सत्र','Content & AI|कंटेंट और AI','Office automation|ऑफ़िस ऑटोमेशन'].forEach((title,i)=>{
    const c=btn(title,()=>{filter=i;render();host.querySelector('.chips .on')?.focus({preventScroll:true})},filter===i?'on':'');
    c.setAttribute('aria-pressed',String(filter===i));chips.append(c);
  });
  nav.append(chips);host.append(nav);
  for(const row of active)if(!filter||filter===(row.theme===1?2:1))grid.append(card(row));
  if(!grid.childElementCount)grid.append(el('p','box',tr('No sessions in this category yet.|इस श्रेणी में अभी कोई सत्र नहीं है।')));
  host.append(grid);
  if(active.some(row=>!fee(row)))host.append(btn('Try loading fees again|शुल्क फिर से देखें',()=>show(),'textlink'));
}
function wait(area){
  const status=el('p','box',tr('Loading sessions…|सत्र लोड हो रहे हैं…'));status.setAttribute('role','status');area.append(status);
}
function failure(area,retry){
  const status=el('p','box',tr('Could not load the latest sessions. |सत्र लोड नहीं हो पाए। '));
  status.append(btn('Try again|फिर कोशिश करें',retry,'textlink'));area.append(status);
}
async function fetchModel(){
  const [settings,prices]=await Promise.all([readSettings(),readRates().catch(()=>new Map())]);
  return {next:parse(settings[key]),prices};
}
export async function show(id){
  const run=++request;dismiss();model=null;filter=0;render();wait(host);
  try{
    const {next,prices}=await fetchModel();
    if(run!==request||MG.currentMentorRoute()?.view!=='coaching')return;
    model=next;rates=prices;render();
    const row=id&&model.items.find(r=>r.active&&r.id===id);
    if(row)detail(row);
  }catch{
    if(run===request){render();failure(host,()=>show(id))}
  }
}
export function leave(){request++;dismiss()}
export async function resolve(id){
  const {next,prices}=await fetchModel();
  const row=next.items.find(s=>s.active&&s.id===id);
  if(!row||!fee(row,prices))throw Error('not available');
  return {id,title:tr(row.title),localizedTitle:()=>tr(row.title),topic:themes[row.theme][2],duration:String(row.minutes/60),amount:fee(row,prices),version:next.version};
}
document.addEventListener('mentor-language-changed',()=>{
  if(model&&MG.currentMentorRoute()?.view==='coaching')render();
  if(sheet.open&&selected&&['watch','detail'].includes(mode))detail(selected,mode==='watch');
});
export async function manage(){
  const run=++request;
  adminUser=window.MentorFB?.auth?.currentUser;
  if(!owner()){dismiss();return}
  const {body}=frame('Manage 1:1 sessions|व्यक्तिगत सत्र प्रबंधित करें');wait(body);
  try{
    const {next,prices}=await fetchModel();if(run!==request||!owner()||!sheet.open)return;
    model=next;rates=prices;listAdmin();
  }catch{if(owner()&&sheet.open){body.replaceChildren();failure(body,manage)}}
}
function adminRates(){
  if(!owner())return;
  dismiss();MG.openPricingAdmin?.('rates');
}
function listAdmin(message=''){
  if(!owner())return;
  mode='list';selected=null;
  const {body,foot}=frame('Manage 1:1 sessions|व्यक्तिगत सत्र प्रबंधित करें');
  if(message){const status=el('p','status',message);status.setAttribute('role','status');body.append(status)}
  body.append(el('p','hint',tr('Edit a session to set its total fee. Sessions without a fixed fee use the shared rate.|हर सत्र का कुल शुल्क अलग रखने के लिए बदलें चुनें। तय शुल्क के बिना साझा दर लागू होगी।')),
    btn('Manage shared fees|साझा शुल्क बदलें',adminRates,'textlink'));
  model.items.forEach((row,i)=>{
    const box=el('section','box'),actions=el('div','row');
    box.append(el('b','',tr(row.title)),el('p','tiny',(row.active?tr('Published|प्रकाशित'):tr('Hidden|छिपा हुआ'))+' · '+mins(row.minutes)+' · '+money(fee(row))+' · '+(row.feeINR?tr('Fixed fee|तय शुल्क'):tr('Shared rate|साझा दर'))+' · '+row.videos.length+' '+tr(row.videos.length===1?'video|वीडियो':'videos|वीडियो')));
    const move=offset=>{
      const items=model.items.slice();items.splice(i,1);items.splice(i+offset,0,row);void save(items);
    };
    const toggle=btn(row.active?'Hide|छिपाएँ':'Publish|प्रकाशित करें',()=>{
      if(confirm(tr(row.active?'Hide this session from students?|विद्यार्थियों से यह सत्र छिपाएँ?':'Publish this session?|यह सत्र प्रकाशित करें?')))void save(model.items.map(r=>r===row?{...r,active:!row.active}:r));
    },'textlink');
    actions.append(btn('Edit|बदलें',()=>edit(row),'secondary'),toggle);
    for(const n of [-1,1]){
      if(!model.items[i+n])continue;
      const m=btn(n===-1?'↑':'↓',()=>move(n),'textlink');
      m.setAttribute('aria-label',tr(n===-1?'Move up|ऊपर करें':'Move down|नीचे करें')+' '+tr(row.title));actions.append(m);
    }
    box.append(actions);
    if(row.active){
      const share=new URL('/mentor.html',location.origin);
      share.searchParams.set('view','coaching');share.searchParams.set('session',row.id);
      const link=el('a','textlink',tr('Public session link ↗|सत्र का सार्वजनिक लिंक ↗'));
      link.href=share.href;link.target='_blank';link.rel='noopener noreferrer';box.append(link);
    }
    body.append(box);
  });
  if(model.items.length<24)foot.append(btn('+ Add session|+ नया सत्र जोड़ें',()=>edit(null),'btn green full'));
}
async function save(items){
  if(!owner()||busy)return;
  const user=adminUser,uid=user.uid;
  const body=sheet.querySelector('.panelBody'),foot=sheet.querySelector('.panelFoot');
  const status=el('p','status',tr('Saving…|सेव हो रहा है…'));status.setAttribute('role','status');
  foot.querySelector('.status')?.remove();foot.prepend(status);
  busy=true;body.inert=true;foot.inert=true;sheet.querySelector('.close').disabled=true;
  try{
    const next=parse({items,version:model.version+1});
    const settings=await readSettings();
    if(!owner()||user!==adminUser)return;
    if(parse(settings[key]).version!==model.version){
      status.textContent=tr('Catalog changed. Reopen it before editing.|सूची बदल गई है। फिर से खोलें।');return;
    }
    const result=await window.MentorFB.callSecure('setMentorSettings',{key,value:next},uid);
    if(!result?.ok||result.version!==next.version)throw Error('save');
    const stored=parse((await readSettings())[key]);
    if(stored.version!==next.version||stored.items.length!==next.items.length||stored.items.some((v,i)=>v.id!==next.items[i].id||v.minutes!==next.items[i].minutes||v.feeINR!==next.items[i].feeINR))throw Error('read back');
    if(!owner()||user!==adminUser)return;
    model=next;listAdmin(tr('Changes saved.|बदलाव सेव हो गए।'));
  }catch{
    status.textContent=tr('Could not save. Check access and reopen the catalog.|सेव नहीं हुआ। अनुमति जाँचें और सूची फिर से खोलें।');
    status.className='status hint err';
  }finally{busy=false;body.inert=false;foot.inert=false;const close=sheet.querySelector('.close');if(close)close.disabled=false}
}
function edit(row){
  if(!owner())return;mode='edit';
  const {body,foot}=frame(row?'Edit session|सत्र बदलें':'Add session|सत्र जोड़ें');
  const form=el('form');form.id='scEdit';form.autocomplete='off';body.append(form);
  const input=(parent,name,title,value,max=100,multi=false)=>{
    const l=el('label','label',title),f=el(multi?'textarea':'input');f.name=name;f.required=true;f.maxLength=max;f.value=value||'';
    if(multi)f.rows=3;
    f.oninput=()=>f.setCustomValidity('');l.append(f);parent.append(l);return f;
  };
  const select=(parent,title,values,current)=>{
    const l=el('label','label',tr(title)),s=el('select');
    for(const [v,label]of values)s.add(new Option(label,v));
    s.value=String(current);l.append(s);parent.append(l);return s;
  };
  const section=el('section','pair');form.append(section);
  const theme=select(section,'Topic & illustration|विषय और चित्र',themes.map(([name],i)=>[i,tr(name)]),row?.theme??0);
  const duration=select(section,'Duration|अवधि',durations.map(d=>[d,mins(d)]),row?.minutes||60);
  const pricing=el('section','box');form.append(pricing);
  const fixed=input(pricing,'feeINR',tr('Total session fee (₹)|सत्र का कुल शुल्क (₹)'),row?fee(row):'',7);
  fixed.inputMode='numeric';fixed.pattern='[1-9][0-9]{0,6}';fixed.placeholder=tr('Enter fee in rupees|रुपये में शुल्क लिखें');
  pricing.append(el('p','hint',tr('For this session only. Changing the duration keeps the same fee.|केवल इस सत्र के लिए। अवधि बदलने पर भी शुल्क यही रहेगा।')));
  const reset=btn('Use shared rate|साझा दर लगाएँ',()=>{
    fixed.value='';fixed.setCustomValidity('');fixed.disabled=true;fixed.required=false;preview();
  },'textlink');
  const set=btn('Set my own fee|अलग शुल्क रखें',()=>{
    duration.setCustomValidity('');fixed.disabled=false;fixed.required=true;fixed.value=String(row?.feeINR??rates.get(Number(duration.value))??'');preview();fixed.focus();
  },'textlink');
  const preview=()=>{
    set.hidden=!fixed.disabled;reset.hidden=fixed.disabled;
    const standard=rates.get(Number(duration.value));
    reset.disabled=!standard;
    if(fixed.disabled)fixed.value=String(standard??'');
    reset.textContent=tr('Use shared rate|साझा दर लगाएँ')+' · '+money(standard);
  };
  pricing.append(reset,set);duration.onchange=()=>{duration.setCustomValidity('');preview()};preview();
  const fields={};
  for(const [k,label,max]of [['title','Session title|सत्र का नाम',100],['summary','Short description|संक्षिप्त विवरण',240],['steps','What you’ll learn, one point per line|क्या सीखेंगे, हर बिंदु अलग पंक्ति में',900],['prep','Before the session|सत्र से पहले',250]]){
    const block=el('div','box');form.append(block);block.append(el('strong','',tr(label)));
    fields[k]=['English','हिन्दी'].map((l,i)=>input(block,k+i,l,row?.[k]?.split('|')[i],max,max>100));
  }
  const links=el('div'),add=btn('+ Add YouTube link|+ YouTube लिंक जोड़ें',()=>addLink(),'btn light full');
  form.append(el('h3','',tr('Free videos & playlists|मुफ़्त वीडियो और प्लेलिस्ट')),links,add);
  function addLink(v){
    if(links.children.length>=8)return;
    const line=el('div','box');links.append(line);
    input(line,'videoTitle',tr('Video title|वीडियो शीर्षक'),v?.label,140);
    const url=input(line,'videoUrl',tr('YouTube link|YouTube लिंक'),v?.url,500);url.type='url';url.placeholder='https://youtu.be/…';
    line.append(btn('Remove|हटाएँ',()=>{line.remove();add.hidden=false},'cancel'));
    add.hidden=links.children.length>=8;if(!v)line.querySelector('input').focus();
  }
  row?.videos.forEach(addLink);
  const active=select(form,'Visibility|दृश्यता',[['no',tr('Hidden|छिपा हुआ')],['yes',tr('Published|प्रकाशित')]],row?.active?'yes':'no');
  const buttons=el('div','actions'),submit=btn('Save changes|सेव करें',null,'btn green');
  submit.type='submit';submit.setAttribute('form',form.id);
  buttons.append(btn('Cancel|रद्द करें',()=>listAdmin()),submit);foot.append(buttons);
  function fail(f,msg){f.setCustomValidity(tr(msg));f.reportValidity();f.focus()}
  form.onsubmit=e=>{
    e.preventDefault();if(!owner()||busy)return;
    const data={id:row?.id||crypto.randomUUID(),theme:Number(theme.value),minutes:Number(duration.value),active:active.value==='yes',videos:[]};
    if(!fixed.disabled){
      const amount=Number(fixed.value.trim());
      if(!/^[1-9]\d{0,6}$/.test(fixed.value.trim())||amount>1000000)return fail(fixed,'Enter whole rupees from ₹1 to ₹10,00,000.|₹1 से ₹10,00,000 तक पूरे रुपये लिखें।');
      data.feeINR=amount;
    }else if(!rates.get(data.minutes))return fail(duration,'Set a fee for this duration.|इस अवधि का शुल्क भरें।');
    for(const [key,inputs]of Object.entries(fields)){
      for(const f of inputs)if(!f.value.trim()||f.value.includes('|'))return fail(f,'Enter text without a vertical bar.|सीधी खड़ी रेखा के बिना लिखें।');
      data[key]=inputs.map(f=>f.value.trim()).join('|');
    }
    for(const line of links.children){
      const [name,link]=line.querySelectorAll('input'),url=videoUrl(link.value);
      if(!name.value.trim())return fail(name,'Enter a title.|शीर्षक डालें।');
      if(!url||data.videos.some(v=>v.url===url))return fail(link,'Use a unique YouTube video or playlist URL.|सही और अलग YouTube लिंक डालें।');
      data.videos.push({label:name.value.trim(),url});
    }
    void save(row?model.items.map(r=>r===row?data:r):[...model.items,data]);
  };
}
