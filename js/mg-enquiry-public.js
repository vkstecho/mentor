(() => {
'use strict';
const dictionary = {
  title:['Ask a learning question','सीखने से जुड़ा सवाल पूछें'],
  intro:['Tell us what you want to learn. Mentor can suggest a relevant topic or a one-to-one session.','बताइए आप क्या सीखना चाहते हैं। मेंटर संबंधित विषय या एकल सत्र सुझा सकते हैं।'],
  adults:['This enquiry is for adults aged 18 or older. A parent or guardian can enquire using their own details. Please leave out any child’s personal information.','यह फ़ॉर्म 18 साल या उससे अधिक उम्र के लोगों के लिए है। माता-पिता या अभिभावक अपनी जानकारी देकर सवाल पूछ सकते हैं। बच्चे की व्यक्तिगत जानकारी शामिल न करें।'],
  required:['Your enquiry','आपका सवाल'], optional:['More about you (optional)','अपने बारे में और जानकारी (वैकल्पिक)'],
  technical:['Technical details (optional)','तकनीकी जानकारी (वैकल्पिक)'], consent:['Consent','सहमति'],
  name:['Full name','पूरा नाम'], mobile:['Mobile number','मोबाइल नंबर'], language:['Preferred language','पसंदीदा भाषा'],
  area:['Learning area','सीखने का क्षेत्र'], problem:['Problem description','समस्या का विवरण'],
  company:['Company name','कंपनी का नाम'], department:['Department','विभाग'], designation:['Designation','पद'],
  education:['Highest education','उच्चतम शिक्षा'], experience:['Experience','अनुभव'], email:['Email','ईमेल'],
  outcome:['Desired learning outcome','सीखने का लक्ष्य'], contactMethod:['Preferred contact method','संपर्क का पसंदीदा तरीका'],
  career_ai:['Career & AI','करियर और AI'], packaging:['Flexible Packaging','फ्लेक्सिबल पैकेजिंग'],
  select:['Choose an option','एक विकल्प चुनें'], process:['Process','प्रक्रिया'], section:['Process section','प्रक्रिया का भाग'],
  machineType:['Machine type','मशीन का प्रकार'], category:['Problem category','समस्या का प्रकार'], thickness:['Product thickness','उत्पाद की मोटाई'],
  frequency:['How often does this happen?','यह समस्या कितनी बार होती है?'], started:['When did it start?','समस्या कब शुरू हुई?'],
  changes:['Recent process or material changes','प्रक्रिया या सामग्री में हाल के बदलाव'],
  attempted:['Troubleshooting already attempted','समस्या हल करने के लिए अब तक क्या किया?'],
  desiredOutcome:['Desired technical learning outcome','तकनीकी सीखने का लक्ष्य'],
  subject:['Learning subject','सीखने का विषय'], currentTools:['Tools you use','आप कौन से टूल इस्तेमाल करते हैं?'], currentSkill:['Current skill level','मौजूदा कौशल स्तर'],
  safe:['Describe the learning question without sharing confidential production data, passwords, or payment details. Follow your site’s safety procedures and seek qualified supervision for machine work.','गोपनीय उत्पादन डेटा, पासवर्ड या भुगतान विवरण साझा न करें। मशीन पर काम करते समय कार्यस्थल के सुरक्षा नियमों का पालन करें और योग्य पर्यवेक्षण लें।'],
  adult:['I am 18 years or older.','मेरी उम्र 18 साल या उससे अधिक है।'],
  processingConsent:['I agree that Mentor may store this enquiry and contact me about it.','मैं सहमत हूँ कि मेंटर मेरा सवाल सहेज सकते हैं और इसके बारे में मुझसे संपर्क कर सकते हैं।'],
  marketingConsent:['I would also like to receive promotional updates (optional).','मैं प्रचार से जुड़ी जानकारी भी पाना चाहता या चाहती हूँ (वैकल्पिक)।'],
  retention:['Enquiries expire after at most one year. Closed enquiries expire within 180 days or earlier. You can contact support about access or removal.','सवाल अधिकतम एक साल तक सक्रिय रहते हैं। बंद सवाल 180 दिन के भीतर समाप्त हो जाते हैं। जानकारी देखने या हटाने के लिए सहायता से संपर्क करें।'],
  privacy:['Privacy policy','गोपनीयता नीति'], contact:['Contact Mentor','मेंटर से संपर्क करें'], listen:['Read instruction','निर्देश सुनें'],
  mic:['Microphone','माइक्रोफ़ोन'], guide:['Speak Your Details','बोलकर जानकारी दें'],
  voiceConsent:['My browser may send speech to its speech recognition service. I agree to use it for this draft.','मेरा ब्राउज़र आवाज़ पहचानने के लिए अपनी सेवा को ऑडियो भेज सकता है। मैं इस मसौदे के लिए इसकी सहमति देता या देती हूँ।'],
  voiceNote:['Mentor does not store raw audio. Review the transcript before applying it. You can type at any time.','मेंटर मूल ऑडियो नहीं सहेजता। लिखी गई बात फ़ॉर्म में डालने से पहले पढ़ लें। आप कभी भी टाइप कर सकते हैं।'],
  typed:['Microphone unavailable in this browser. Please type your answer.','इस ब्राउज़र में माइक्रोफ़ोन उपलब्ध नहीं है। जवाब टाइप करें।'],
  speechIssue:['The microphone or speech service did not respond. Try again or type your answer.','माइक्रोफ़ोन या आवाज़ पहचान सेवा उपलब्ध नहीं थी। फिर कोशिश करें या जवाब टाइप करें।'],
  ttsIssue:['Speech playback is unavailable in this browser. The instruction is shown beside the field.','इस ब्राउज़र में निर्देश सुनाने की सुविधा उपलब्ध नहीं है। निर्देश फ़ील्ड के पास लिखा है।'],
  voiceRequired:['Confirm speech consent before using the microphone.','माइक्रोफ़ोन इस्तेमाल करने से पहले आवाज़ पहचान की सहमति दें।'],
  start:['Start microphone','माइक्रोफ़ोन चालू करें'], review:['Review or type your answer','अपना जवाब जाँचें या टाइप करें'],
  apply:['Apply answer','जवाब फ़ॉर्म में डालें'], skip:['Skip field','फ़ील्ड छोड़ें'], done:['Close','बंद करें'], listening:['Listening…','सुन रहे हैं…'],
  submit:['Send enquiry','सवाल भेजें'], sending:['Sending your enquiry…','आपका सवाल भेजा जा रहा है…'],
  error:['Your enquiry could not be sent. Check the fields and try again.','सवाल भेजा नहीं जा सका। फ़ील्ड जाँचें और फिर कोशिश करें।'],
  retry:['Too many requests. Please wait before trying again.','बहुत से अनुरोध भेजे गए हैं। फिर कोशिश करने से पहले इंतज़ार करें।'],
  received:['Enquiry received','आपका सवाल मिल गया'], ref:['Enquiry reference','सवाल का संदर्भ'],
  link:['Sign in and link to my account','साइन इन करके मेरे खाते से जोड़ें'],
  linkNote:['Keep this private link. Linking requires verification of the same mobile number.','यह निजी लिंक सुरक्षित रखें। जोड़ने के लिए उसी मोबाइल नंबर की पुष्टि ज़रूरी है।'],
  copyLink:['Copy private link','निजी लिंक कॉपी करें'], copied:['Private link copied','निजी लिंक कॉपी हो गया'],
  phoneInvalid:['Enter a 10-digit Indian mobile number.','10 अंकों का भारतीय मोबाइल नंबर डालें।']
};
const choices = {
  language:[['en','English'],['hi','हिन्दी']],
  area:[['career_ai','career_ai'],['packaging','packaging']],
  contactMethod:[['WhatsApp','WhatsApp'],['Phone','Phone','फ़ोन'],['Email','Email','ईमेल']],
  process:['BOPP','BOPET','CPP','Metallising','Other'].map(x=>[x,x,({Metallising:'मेटलाइज़िंग',Other:'अन्य'})[x]]),
  subject:['Excel','PowerPoint','ChatGPT','Automation','Career development','Other'].map(x=>[x,x,({Automation:'ऑटोमेशन','Career development':'करियर विकास',Other:'अन्य'})[x]])
};
const sharedKeys=['company','department','designation','education','experience','email','outcome','contactMethod'];
const config = window.MENTOR_FIREBASE_CONFIG;
const host=document.getElementById('enquiryForm'), status=document.getElementById('enquiryStatus'), receipt=document.getElementById('enquiryReceipt');
const langHost=document.getElementById('enquiryLanguage');
const fields=new Map();
const queuedDraft = {};
const node = (tag,text,cls) => {
  const el=document.createElement(tag);
  if (text) el.textContent=text;
  if (cls) el.className=cls;
  return el;
};
let lang='en', speech=null, result=null, submission;
try { lang=/^hi(?:[-_]in)?$/i.test(localStorage.getItem('mentor_lang') || '') ? 'hi' : 'en'; } catch {}
const t = id => dictionary[id]?.[Number(lang==='hi')] || id;
const button = (key, action, cls) => {
  const item = node('button',t(key),cls);
  item.type='button';
  if (action) item.addEventListener('click',action);
  return item;
};
function speak(key) {
  if (!window.speechSynthesis || typeof SpeechSynthesisUtterance!=='function') {
    status.textContent=t('ttsIssue'); return;
  }
  const prompt = new SpeechSynthesisUtterance(t(key));
  prompt.lang=lang==='hi'?'hi-IN':'en-IN';
  prompt.onerror=()=>{ status.textContent=t('ttsIssue'); };
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(prompt);
}
function voice(keys) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) { status.textContent=t('typed'); fields.get(keys[0])?.focus(); return; }
  let at=0, current;
  const dialog=node('dialog'), heading=node('h2'), transcript=node('textarea');
  const review=node('label',t('review')); transcript.id='voiceTranscript'; review.htmlFor=transcript.id;
  const consent=node('label',null,'enq-check'), allowed=node('input'); allowed.type='checkbox';
  consent.append(allowed,document.createTextNode(t('voiceConsent')));
  const note=node('p',t('voiceNote'),'enq-note'), voiceStatus=node('p'); voiceStatus.setAttribute('role','status');
  const controls=node('div',null,'enq-actions');
  const start=button('start',()=>{
    if (!allowed.checked) { voiceStatus.textContent=t('voiceRequired'); return; }
    if (speech) return;
    try {
      const recognition=new Recognition();
      recognition.lang=lang==='hi'?'hi-IN':'en-IN';
      recognition.interimResults=false;
      recognition.maxAlternatives=1;
      const target=current;
      recognition.onresult=event=>{
        if (dialog.open && current===target) transcript.value=event.results[0][0].transcript;
      };
      recognition.onerror=event=>{
        if (!dialog.open) return;
        voiceStatus.textContent=['not-allowed','service-not-allowed'].includes(event.error) ?
          bilingual('Microphone permission was denied. You can type instead.','माइक्रोफ़ोन की अनुमति नहीं मिली। आप टाइप कर सकते हैं।') : t('speechIssue');
      };
      recognition.onend=()=>{ if (speech===recognition) speech=null; start.disabled=false; if (voiceStatus.textContent===t('listening')) voiceStatus.textContent=''; };
      speech=recognition;
      start.disabled=true;
      voiceStatus.textContent=t('listening');
      recognition.start();
    } catch { speech=null; start.disabled=false; voiceStatus.textContent=t('speechIssue'); }
  });
  const next = () => {
    if (speech) { speech.abort(); speech=null; }
    if (at===keys.length) { dialog.close(); return; }
    current=keys[at++];
    heading.textContent=t(current.split('.').at(-1));
    transcript.value=fields.get(current)?.value || '';
    voiceStatus.textContent='';
    read.setAttribute('aria-label',t('listen')+' · '+t(current.split('.').at(-1)));
  };
  const read=button('listen',()=>speak(current.split('.').at(-1)));
  const apply=button('apply',()=>{
    const target=fields.get(current);
    if (!target) { next(); return; }
    let value=transcript.value;
    if (current==='mobile') {
      value=value.replace(/[०-९]/g,d=>String(d.charCodeAt(0)-0x0966)).replace(/[\s-]/g,'');
      if (!/^(?:\+91)?[6-9]\d{9}$/.test(value)) { voiceStatus.textContent=t('phoneInvalid'); return; }
    }
    target.value=value.slice(0,target.maxLength>0?target.maxLength:1500);
    next();
  },'enq-primary');
  controls.append(read,start,apply,button('skip',next),button('done',()=>dialog.close()));
  dialog.addEventListener('close',()=>{ if (speech) { speech.abort(); speech=null; } dialog.remove(); });
  dialog.setAttribute('aria-label',t('guide'));
  dialog.append(heading,note,consent,voiceStatus,review,transcript,controls);
  document.body.append(dialog);
  next();
  dialog.showModal();
}
function field(id,options={}) {
  const {kind='text',required=false,technical=false,max=160,auto=''}=options;
  const key=technical?'technical.'+id:id;
  const box=node('div',null,'enq-field'+(kind==='textarea'||kind==='checkbox'?' enq-wide':''));
  const label=node('label',t(id)+(required?' *':''));
  const input=node(choices[id]?'select':kind==='textarea'?'textarea':'input');
  if (input.tagName==='INPUT') input.type=kind;
  input.id='enquiry-'+key;
  input.required=required;
  label.htmlFor=input.id;
  if (input.tagName==='INPUT' || kind==='textarea') {
    input.maxLength=max;
    if (auto) input.autocomplete=auto;
  }
  if (choices[id]) {
    if (id!=='language') input.append(new Option(t('select'),''));
    choices[id].forEach(([value,name,hi])=>input.append(new Option(hi && lang==='hi'?hi:t(name),value)));
  }
  if (kind==='checkbox') input.checked=queuedDraft[key]===true;
  else if (queuedDraft[key]!=null) input.value=queuedDraft[key];
  else if (id==='language') input.value=lang;
  if (kind==='tel') {
    input.inputMode='tel'; input.pattern='(?:\\+91)?[6-9][0-9]{9}'; input.title=t('phoneInvalid');
  }
  fields.set(key,input);
  const toolbox=node('details',null,'enq-voice-tools');
  const caption=node('summary',bilingual('Voice','आवाज़'));
  caption.setAttribute('aria-label',bilingual('Voice options for ','इसके लिए आवाज़ के विकल्प: ')+t(id));
  const tools=node('div',null,'enq-tools');
  toolbox.append(caption,tools);
  const play=button('listen',()=>speak(id)); play.textContent='▶'; play.setAttribute('aria-label',t('listen')+' · '+t(id));
  tools.append(play);
  if (['text','tel','email','textarea'].includes(kind) && !choices[id]) {
    const talk=button('mic',()=>voice([key])); talk.textContent='🎙'; talk.setAttribute('aria-label',t('mic')+' · '+t(id));
    tools.append(talk);
  }
  if (kind==='checkbox') {
    const labelled=node('div',null,'enq-check'); labelled.append(input,label); box.append(labelled,toolbox);
  } else {
    const heading=node('div',null,'enq-field-title'); heading.append(label,toolbox); box.append(heading,input);
  }
  return box;
}
const fieldOptions = key => ({
  email:{kind:'email',max:254,auto:'email'}, company:{max:254,auto:'organization'},
  designation:{max:254,auto:'organization-title'}, outcome:{kind:'textarea',max:500}
})[key] || {max:254};
function drawTechnical(details, area) {
  for (const key of fields.keys()) if (key.startsWith('technical.')) fields.delete(key);
  details.replaceChildren(node('summary',t('technical')));
  details.hidden=!area;
  if (!area) return;
  const list=area==='packaging'?['process','section','machineType','category','thickness','frequency','started','changes','attempted','desiredOutcome']:
    ['subject','currentTools','currentSkill','desiredOutcome'];
  const grid=node('div',null,'enq-grid');
  for (const id of list) grid.append(field(id,{technical:true,kind:['changes','attempted','desiredOutcome'].includes(id)?'textarea':'text',
    max:{section:150,machineType:150,category:150,thickness:60,frequency:100,started:120,changes:500,attempted:650,desiredOutcome:500,currentTools:130,currentSkill:130}[id] || 150}));
  details.append(grid);
}
function getSource() {
  const query=new URLSearchParams(location.search);
  const raw=(query.get('source') || query.get('utm_source') || 'direct').toLowerCase();
  const source=({fb:'facebook',ig:'instagram',wa:'whatsapp'})[raw] || raw;
  return ['direct','landing','home','whatsapp','facebook','instagram'].includes(source)?source:'other';
}
function showReceipt() {
  receipt.replaceChildren();
  receipt.hidden=!result;
  if (!result) return;
  const url=new URL('/mentor.html',location.origin);
  url.hash='enquiry-claim='+encodeURIComponent(result.claim);
  const link=node('a',t('link'),'enq-action enq-primary');
  link.href=url.href;
  receipt.append(node('h2',t('received')),node('p',t('ref')+' · '+result.id),node('p',t('linkNote')),link);
  if (navigator.clipboard) receipt.append(button('copyLink',async()=>{
    try { await navigator.clipboard.writeText(url.href); status.textContent=t('copied'); } catch {}
  }));
}
let enquiryStep=1;
const bilingual=(english,hindi)=>lang==='hi'?hindi:english;

function draw() {
  for (const [key,input] of fields) queuedDraft[key]=input.type==='checkbox'?input.checked:input.value;
  fields.clear();
  document.documentElement.lang=lang;
  document.title=t('title')+' | Mentor by VKS Tech';
  document.querySelectorAll('[data-copy]').forEach(item=>item.textContent=t(item.dataset.copy));
  langHost.replaceChildren(...choices.language.map(([value,name])=>{
    const control=button(name,()=>{
      lang=value;
      try { localStorage.setItem('mentor_lang',lang); } catch {}
      draw();
    });
    control.setAttribute('aria-pressed',String(value===lang));
    return control;
  }));
  status.textContent='';
  host.replaceChildren();
  if (result) { showReceipt(); return; }
  const form=node('form'), main=node('fieldset'), grid=node('div',null,'enq-grid');
  const guide=node('details',null,'enq-guide');
  guide.append(node('summary',bilingual('Voice input help','आवाज़ से भरने की मदद')),button('guide',()=>voice(['name','mobile','problem'])));
  main.append(node('legend',t('required')),node('p',t('safe'),'enq-note'),grid,guide);
  for (const [id,options] of [['name',{required:true,max:100,auto:'name'}],['mobile',{kind:'tel',required:true,max:13,auto:'tel'}],
    ['language',{required:true}],['area',{required:true}],['problem',{kind:'textarea',required:true,max:1500}]]) grid.append(field(id,options));
  const optional=node('details'), other=node('div',null,'enq-grid');
  optional.append(node('summary',t('optional')),other);
  sharedKeys.forEach(key=>other.append(field(key,fieldOptions(key))));
  const details=node('details');
  drawTechnical(details,fields.get('area').value);
  fields.get('area').addEventListener('change',()=>{ for(const [key,input] of fields) if(key.startsWith('technical.')) queuedDraft[key]=input.value; drawTechnical(details,fields.get('area').value); });
  const consent=node('fieldset'), prefs=node('div',null,'enq-grid');
  consent.append(node('legend',t('consent')),prefs,node('p',t('retention'),'enq-note'));
  prefs.append(field('adult',{kind:'checkbox',required:true}),field('processingConsent',{kind:'checkbox',required:true}),field('marketingConsent',{kind:'checkbox'}));
  const trap=node('input'); trap.className='enq-trap'; trap.tabIndex=-1; trap.setAttribute('aria-hidden','true'); trap.autocomplete='off';
  const submit=button('submit',null,'enq-primary'); submit.type='submit';
  const stage=node('p',null,'enq-step');
  const review=node('div',null,'enq-review');
  const controls=node('div',null,'enq-step-actions');
  const back=node('button',bilingual('Back','पीछे')); back.type='button';
  const next=node('button',bilingual('Review and consent','जानकारी देखें और सहमति दें'),'enq-primary'); next.type='button';
  const optionalContent=node('details');
  optionalContent.append(node('summary',bilingual('Add more information (optional)','और जानकारी जोड़ें (वैकल्पिक)')),details,optional);
  review.append(optionalContent,consent,controls);
  controls.append(back,submit);
  main.append(next);
  form.append(stage,main,review,trap);
  host.append(form);
  function showStep(step, focus=true) {
    enquiryStep=step;
    main.hidden=step===2;
    review.hidden=step===1;
    for (const key of ['adult','processingConsent']) fields.get(key).required=step===2;
    stage.textContent=step===1 ? bilingual('1 of 2 · Your question','1 / 2 · आपका सवाल') :
      bilingual('2 of 2 · Review and consent','2 / 2 · जानकारी और सहमति');
    if (focus) { stage.tabIndex=-1; stage.focus(); }
  }
  function proceed() {
    const required=[...main.querySelectorAll('[required]')];
    if (required.some(input=>!input.reportValidity())) return;
    showStep(2);
  }
  next.addEventListener('click',proceed);
  back.addEventListener('click',()=>showStep(1));
  showStep(enquiryStep,false);
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if (enquiryStep===1) { proceed(); return; }
    const data={technical:{},acquisitionSource:getSource(),website:trap.value};
    for (const [key,input] of fields) {
      if (key.startsWith('technical.')) data.technical[key.slice(10)]=input.value;
      else data[key]=input.type==='checkbox'?input.checked:input.value;
    }
    submit.disabled=true;
    status.textContent=t('sending');
    try {
      if (!window.mentorFirebaseConfigIsSafe?.(config)) throw new Error();
      const serialized=JSON.stringify(data);
      if (submission?.serialized!==serialized) {
        const hex=Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>n.toString(16).padStart(2,'0')).join('');
        const bytes=crypto.getRandomValues(new Uint8Array(24));
        const proof=btoa(Array.from(bytes,n=>String.fromCharCode(n)).join('')).replaceAll('+','-').replaceAll('/','_');
        submission={serialized,id:'enq_'+Date.now()+'_'+hex,proof};
      }
      const endpoint='https://asia-south1-'+config.projectId.trim().toLowerCase()+'.cloudfunctions.net/submitPublicEnquiry';
      const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({data:{...data,submissionId:submission.id,submissionProof:submission.proof}}),signal:AbortSignal.timeout(15000)});
      const answer=await response.json();
      if (response.status===429 || answer.error?.status==='RESOURCE_EXHAUSTED') { status.textContent=t('retry'); return; }
      if (!response.ok || !answer.result?.id || !answer.result?.claim) throw new Error();
      result=answer.result;
      for (const key of Object.keys(queuedDraft)) delete queuedDraft[key];
      fields.clear();
      draw();
      receipt.scrollIntoView({block:'start'});
    } catch { status.textContent=t('error'); }
    finally { submit.disabled=false; }
  });
}
draw();
})();
