// Only loaded by the authenticated Mentor workspace. Authorization is also enforced by RTDB.
const lang=()=>window.MentorLocale?.language()==='hi';
function pair(el,value){
  const [en,hi]=value.split('|');
  el.replaceChildren(document.createTextNode(lang()&&hi?hi:en));
  if(hi)window.MentorLocale?.bindPair(el.firstChild,en,hi);
  return el;
}
function make(tag,cls='',caption=''){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  return caption?pair(el,caption):el;
}
function action(caption,fn,cls='mw-button'){
  const b=make('button',cls,caption);b.type='button';b.onclick=fn;return b;
}
const invalidPhoto='Choose a valid JPG, PNG or WebP under 10 MB.|10 MB से छोटी सही JPG, PNG या WebP फ़ोटो चुनें।';
async function portrait(file){
  if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>10*1024*1024)throw Error();
  const url=URL.createObjectURL(file);
  try{
    const source=new Image();source.src=url;await source.decode();
    const w=source.naturalWidth,h=source.naturalHeight;
    if(!w||!h||w*h>52000000)throw Error();
    const canvas=document.createElement('canvas');
    const scale=Math.min(1,540/w,630/h);
    const ctx=canvas.getContext('2d');
    for(const factor of [1,.78,.58,.42]){
      canvas.width=Math.max(1,Math.round(w*scale*factor));
      canvas.height=Math.max(1,Math.round(h*scale*factor));
      ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(source,0,0,canvas.width,canvas.height);
      const safe=canvas.toDataURL('image/jpeg',.84);
      if(window.MentorShowcase.validPhoto(safe))return safe;
    }
    throw Error();
  }finally{URL.revokeObjectURL(url)}
}
export function open(MG,body,owner){
  const ui=MG.workspaceUi,fb=window.MentorFB,stories=window.MentorShowcase;
  const user=fb?.auth?.currentUser;
  if(!owner?.admin||!ui.matches(owner)||MG.state.viewingAs||!user||user.isAnonymous||!stories)return;
  const root=fb.ref(fb.db,stories.storyPath),panel=make('section','story-admin');
  body.replaceChildren(panel);
  let disposed=false,editId='',rev=0,image='',photoTicket=0,loading=false,saving=false,listTick=0,editTick=0;
  const current=()=>!disposed&&panel.isConnected&&ui.matches(owner)&&user===fb.auth.currentUser&&!MG.state.viewingAs;
  const clear=()=>{disposed=true;photoTicket++;image='';panel.replaceChildren();window.removeEventListener('mentor-auth-changed',account);window.removeEventListener('online',recover);document.removeEventListener('visibilitychange',recover)};
  function account(){if(!current())clear()}
  ui.onClose(clear);window.addEventListener('mentor-auth-changed',account);
  const top=make('div','se-heading'),title=make('h2','','Add a learner story|नया अनुभव जोड़ें');
  const cancel=action('Cancel editing|बदलाव रद्द करें',()=>reset());cancel.hidden=true;
  top.append(title,cancel);
  const layout=make('div','se-layout'),form=make('form','se-form'),fields=make('fieldset','se-fields');
  form.autocomplete='off';
  const preview=make('aside','se-preview'),sample=make('div','se-sample');
  preview.append(make('h3','','Live preview|लाइव पूर्वावलोकन'),sample,make('p','se-help','Shown on Student Home and the public landing page above YouTube.|विद्यार्थी होम और सार्वजनिक होम पेज पर YouTube के ऊपर दिखेगा।'));
  layout.append(form,preview);
  const inputs={};
  function field(parent,key,label,kind='text',limit=400,hint=''){
    const wrap=make('label','se-field'),cap=make('span','',label);
    const input=make(kind==='textarea'?'textarea':'input');
    if(kind!=='textarea')input.type=kind;
    if(kind==='text'||kind==='email'||kind==='textarea')input.maxLength=limit;
    input.name=key;input.autocomplete='off';inputs[key]=input;
    if(hint)input.placeholder=hint;
    wrap.append(cap,input);parent.append(wrap);return input;
  }
  const author=field(fields,'author','Name or business name *|नाम या व्यवसाय का नाम *','text',100);
  author.required=true;
  const two=make('div','se-two');fields.append(two);
  const email=field(two,'email','Email · private, optional|ईमेल · निजी, वैकल्पिक','email',254);
  const date=field(two,'lastSession','Last session · optional|पिछला सत्र · वैकल्पिक','date');
  const now=new Date();date.max=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
  const quote=field(fields,'quote','Client’s short note *|क्लाइंट का छोटा संदेश *','textarea',600);
  quote.rows=4;quote.required=true;
  const counter=make('small','se-count');fields.append(counter);
  const upload=make('div','se-photo');fields.append(upload);
  const file=field(upload,'photo','Photo · optional|फ़ोटो · वैकल्पिक','file');
  file.accept='image/jpeg,image/png,image/webp';
  const remove=action('Remove photo|फ़ोटो हटाएँ',()=>{photoTicket++;image='';file.value='';file.setCustomValidity('');loading=false;update()});
  upload.append(remove);
  const photoHelp=make('small','se-help','JPG, PNG or WebP · up to 10 MB|JPG, PNG या WebP · अधिकतम 10 MB');
  fields.append(photoHelp);
  const links=make('details','se-links'),grid=make('div','se-two');
  links.append(make('summary','','Website and social links · optional|वेबसाइट और सोशल लिंक · वैकल्पिक'),grid);fields.append(links);
  const networks={
    website:['Website|वेबसाइट','example.com'],youtube:['YouTube','@channel'],
    facebook:['Facebook','facebook.com/page'],instagram:['Instagram','@username'],
    linkedin:['LinkedIn','linkedin.com/in/name'],other:['Other public link|अन्य सार्वजनिक लिंक','https://…']
  };
  for(const [k,[name,hint]] of Object.entries(networks)){
    const control=field(grid,k,name,'text',400,hint);control.inputMode='url';control.spellcheck=false;
  }
  const consent=make('label','se-consent'),ok=make('input');ok.type='checkbox';ok.required=true;
  consent.append(ok,make('span','','The client approved this note, photo and links for public display.|क्लाइंट ने यह संदेश, फ़ोटो और लिंक सार्वजनिक रूप से दिखाने की अनुमति दी है।'));
  const submit=make('button','mw-button mw-primary se-submit');submit.type='submit';
  const status=make('p','se-status');status.setAttribute('role','status');
  fields.append(consent,submit);form.append(fields,status);
  const library=make('section','se-library'),list=make('div','se-list'),message=make('p','se-help');
  library.append(make('h3','','Published stories|प्रकाशित अनुभव'),list,message);
  if(stories.bundledCards){
    library.append(make('h3','','Original story · Read only|मूल अनुभव · केवल पढ़ें'),stories.bundledCards());
  }
  panel.append(library,top,layout);
  function collect(){
    const row={author:author.value.trim(),quote:quote.value.trim()};
    if(image)row.image=image;
    if(date.value)row.lastSession=date.value;
    for(const key of Object.keys(networks)){
      const value=inputs[key].value.trim(),href=stories.storyUrl(key,value);
      const error=lang()?'इस प्लेटफ़ॉर्म का सही सार्वजनिक लिंक भरें।':'Enter a valid public link for this platform.';
      inputs[key].setCustomValidity(value&&!href?error:'');
      if(href)row[key]=key==='youtube'&&value.startsWith('@')?value:href;
    }
    return row;
  }
  function update(){
    if(!current())return;
    counter.textContent=quote.value.length+' / 600';
    const row=collect();
    author.setCustomValidity(author.value&&!row.author?(lang()?'नाम भरें।':'Enter a name.'):'');
    quote.setCustomValidity(quote.value&&!row.quote?(lang()?'संदेश भरें।':'Enter a note.'):'');
    if(!row.author)row.author=lang()?'नाम या व्यवसाय का नाम':'Name or business name';
    if(!row.quote)row.quote=lang()?'क्लाइंट का अनुभव यहाँ दिखेगा।':'The client’s story will appear here.';
    sample.replaceChildren(stories.sessionStory(row));
    remove.hidden=!image;submit.disabled=loading||saving;
    pair(submit,loading?'Preparing photo…|फ़ोटो तैयार हो रही है…':saving?'Saving…|सहेज रहे हैं…':editId?'Save changes|बदलाव सहेजें':'Publish story|अनुभव प्रकाशित करें');
  }
  form.oninput=e=>{if(e.target!==file){status.replaceChildren();update()}};
  form.addEventListener('invalid',e=>{if(links.contains(e.target))links.open=true},true);
  file.onchange=async()=>{
    const input=file.files?.[0];if(!input)return;
    const ticket=++photoTicket;loading=true;update();status.replaceChildren();file.setCustomValidity('');
    try{
      const next=await portrait(input);
      if(ticket===photoTicket&&current())image=next;
    }catch{
      if(ticket===photoTicket&&current()){file.value='';pair(status,invalidPhoto)}
    }finally{if(ticket===photoTicket&&current()){loading=false;update()}}
  };
  function reset(){
    editTick++;photoTicket++;form.reset();file.setCustomValidity('');
    editId='';rev=0;image='';loading=false;links.open=false;cancel.hidden=true;ok.checked=false;
    status.replaceChildren();pair(title,'Add a learner story|नया अनुभव जोड़ें');update();
  }
  function busy(active){
    saving=active;fields.disabled=active;cancel.disabled=active;library.inert=active;update();
  }
  form.onsubmit=async e=>{
    e.preventDefault();
    if(!current()||loading||saving)return;
    const row=collect();
    if(!ok.checked||!form.reportValidity())return;
    const editing=!!editId;busy(true);
    try{
      const id=editId||fb.storyKey(root).key;
      const publicRow={...row,rev:rev+1,approved:true,updatedAt:{'.sv':'timestamp'}};
      // Private contacts are a separate, unreadable sibling of the public feed.
      await fb.update(root,{['published/'+id]:publicRow,['contacts/'+id]:email.value.trim()||null});
      if(!current())return;
      stories.invalidateFeedback?.();reset();pair(status,editing?'Story updated.|अनुभव अपडेट हुआ।':'Story published.|अनुभव प्रकाशित हुआ।');
      void load();
    }catch{
      if(current())pair(status,'Could not publish. Check access and reopen the latest version before retrying.|प्रकाशित नहीं हुआ। अनुमति जाँचें और फिर से कोशिश करने से पहले नवीनतम प्रति खोलें।');
    }finally{if(current())busy(false)}
  };
  async function edit(id,row){
    if(!current()||saving)return;
    if((author.value||quote.value||image||email.value)&&!confirm(lang()?'मौजूदा बदलाव छोड़ें?':'Discard the current edits?'))return;
    const ticket=++editTick;busy(true);
    try{
      const contact=await fb.get(fb.ref(fb.db,stories.storyPath+'/contacts/'+id));
      if(ticket!==editTick||!current())return;
      reset();editId=id;rev=row.rev;image=row.image||'';cancel.hidden=false;
      pair(title,'Edit learner story|अनुभव में बदलाव करें');
      for(const key of ['author','lastSession','quote',...Object.keys(networks)])inputs[key].value=row[key]||'';
      email.value=contact.val()||'';links.open=Object.keys(networks).some(k=>row[k]);
      top.scrollIntoView({block:'start'});
    }catch{if(current())pair(message,'Could not load the private contact.|निजी संपर्क लोड नहीं हुआ।')}
    finally{if(current())busy(false)}
  }
  async function withdraw(id){
    if(!current()||saving||!confirm(lang()?'दोनों पेज से यह अनुभव और इसका निजी ईमेल हटाएँ?':'Remove this story from both pages and delete its private email?'))return;
    busy(true);
    try{
      await fb.update(root,{['published/'+id]:null,['contacts/'+id]:null});
      if(current()){stories.invalidateFeedback?.();if(editId===id)reset();await load();pair(status,'Story removed.|अनुभव हटा दिया गया।')}
    }catch{if(current())pair(message,'Could not remove the story.|अनुभव नहीं हटाया जा सका।')}
    finally{if(current())busy(false)}
  }
  let pendingPage=null;
  function recover(){
    if(pendingPage!==null&&current()&&!document.hidden&&navigator.onLine)void load(pendingPage);
  }
  window.addEventListener('online',recover);
  document.addEventListener('visibilitychange',recover);
  async function load(before=''){
    pendingPage=null;
    const ticket=++listTick;
    message.hidden=false;pair(message,'Loading…|लोड हो रहा है…');
    try{
      const page=await stories.storyPage(before);
      if(!current()||ticket!==listTick)return;
      if(!before)list.replaceChildren();
      message.replaceChildren();
      for(const {id,row} of page.rows){
        const entry=make('div','se-row'),name=make('strong');
        name.dataset.userCopy='';name.textContent=row.author;
        entry.append(name,action('Edit|बदलें',()=>edit(id,row)),action('Remove|हटाएँ',()=>withdraw(id),'mw-button se-delete'));
        list.append(entry);
      }
      message.hidden=!page.next;
      if(page.next)message.append(action('Show more|और दिखाएँ',()=>load(page.next)));
    }catch{
      if(current()&&ticket===listTick){
        pendingPage=before;
        pair(message,'Cannot reach the latest stories. We’ll retry when you reconnect.|नवीनतम अनुभव नहीं मिले। कनेक्शन लौटने पर फिर कोशिश होगी।');
        message.append(action('Try again|फिर कोशिश करें',()=>load(before)));
      }
    }
  }
  update();void load();
}
