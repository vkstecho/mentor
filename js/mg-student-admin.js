(function(MG){
'use strict';
const api=(name,data={})=>window.MentorFB.callSecure(name,data,window.MentorFB.auth.currentUser?.uid);
const text=s=>window.MentorLocale?.text(s) || s;
const el=(tag,value,cls)=>{
  const item=document.createElement(tag); if(value) item.textContent=text(value); if(cls) item.className=cls; return item;
};
const raw=(tag,value,cls)=>{ const item=el(tag,null,cls); item.textContent=value ?? ''; return item; };
const button=(label,action,primary=false)=>{
  const item=el('button',label,'mw-button'+(primary?' mw-primary':'')); item.type='button'; item.addEventListener('click',action); return item;
};
const date=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'});
const ist=value=>value ? date.format(Number(value))+' IST' : text('Unknown');
const states=['New','Contacted','Need More Information','Session Recommended','Booked','Closed'];
const download=(filename,base64,type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')=>{
  const url=URL.createObjectURL(new Blob([Uint8Array.from(atob(base64),c=>c.charCodeAt(0))],{type}));
  const anchor=el('a'); anchor.href=url; anchor.download=filename; anchor.click();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
};
function field(host,title,{kind='text',values=[],defaultValue='',required=false,max=254}={}) {
  const label=el('label',title,'mw-field');
  const control=el(values.length?'select':kind==='textarea'?'textarea':'input');
  if (control.tagName==='INPUT') control.type=kind;
  if (control.tagName==='SELECT') values.forEach(option=>{
    const [value,caption]=Array.isArray(option)?option:[option,option];
    control.append(new Option(text(caption),value));
  });
  else control.maxLength=max;
  control.required=required;
  control.value=defaultValue ?? '';
  label.append(control); host.append(label);
  return control;
}
function details(host,rows) {
  const out=el('dl',null,'ml-admin-details');
  for (const [key,value] of rows) if (value!=null && value!=='') out.append(el('dt',key),raw('dd',value));
  host.append(out);
}
function line(title,subtitle,action) {
  const row=el('article',null,'mw-card ml-card');
  row.append(raw('h3',title),raw('p',subtitle)); if(action) row.append(action);
  return row;
}
function publicShare(host) {
  const menu=el('details',null,'mw-share-menu');
  menu.append(el('summary','Share enquiry','mw-button'));
  const actions=el('div',null,'mw-actions');
  const whatsapp=el('a','WhatsApp','mw-button');
  whatsapp.href='https://wa.me/?text='+encodeURIComponent(new URL('/enquiry?source=whatsapp',location.origin).href);
  whatsapp.target='_blank'; whatsapp.rel='noopener noreferrer';
  actions.append(whatsapp,button('Copy link',async()=>{
    try {
      await navigator.clipboard.writeText(new URL('/enquiry',location.origin).href);
      menu.open=false;
      announce(host,'Enquiry link copied.');
    } catch { announce(host,'Copy was unavailable. Open the enquiry page to copy its address.'); }
  }));
  const open=el('a','Open enquiry page','mw-button'); open.href='/enquiry';
  actions.append(open); menu.append(actions); host.append(menu);
}
function announce(host,message) {
  let status=host.querySelector('[data-student-admin-status]');
  if(!status){ status=el('p'); status.dataset.studentAdminStatus=''; status.setAttribute('role','status'); host.append(status); }
  status.textContent=text(message);
}
function valued(form) { return Object.fromEntries(Object.entries(form).map(([name,control])=>[name,control.value])); }
let panelToken=0;
MG.openStudentsEnquiries = (initialId='',section='')=>{
  const ui=MG.workspaceUi;
  if (!ui?.state.owner?.admin || MG.state.viewingAs) return;
  const owner=ui.state.owner.uid;
  const body=ui.openPanel('students','Students & Enquiries','Student learning, bookings and follow-up');
  if(!body) return;
  const tabs=el('div',null,'mw-actions'), page=el('div',null,'ml-stack');
  body.append(tabs,page);
  const signed=()=>ui.state.owner?.uid===owner && ui.state.owner.admin && !MG.state.viewingAs;
  let tabRequest=0;
  const requestCurrent=()=>{ const token=++tabRequest, sequence=++panelToken; return ()=>signed() && token===tabRequest && sequence===panelToken && page.isConnected; };
  const run=async (fn,host=page)=>{
    try { await fn(); }
    catch(error){ if(signed() && host.isConnected) announce(host,MG.workspaceUi?.message?.(error) || 'This request could not be completed.'); }
  };
  tabs.append(button('Students',()=>students()),button('Enquiries',()=>enquiries()),button('Learning content',()=>content()));
  publicShare(tabs);
  ui.onClose(()=>{++panelToken;});

  function students() {
    requestCurrent(); page.replaceChildren(el('h2','Student directory'));
    const form=el('form',null,'ml-admin-form'), rows=el('div',null,'ml-grid'), status=el('div');
    status.setAttribute('role','status');
    const search=field(form,'Search name, mobile, company or designation',{kind:'search',max:120});
    const advanced=el('details',null,'mw-directory-filters');
    advanced.append(el('summary','Advanced filters'));
    form.append(advanced);
    const fields={
      search,
      language:field(advanced,'Preferred language',{values:[['','All'],['en','English'],['hi','हिन्दी']]}),
      interest:field(advanced,'Learning interest',{values:[['','All'],['ai','AI and ChatGPT'],['office','Excel and PowerPoint'],
        ['packaging','Flexible Packaging'],['career','Career Growth'],['digital','Digital Skills'],['content','Content Creation'],['career_ai','Career & AI']]}),
      from:field(advanced,'Registration from (IST)',{kind:'date'}),
      through:field(advanced,'Registration through (IST)',{kind:'date'})
    };
    const submit=el('button','Search students','mw-button mw-primary'); submit.type='submit';
    form.append(submit);
    const paging=el('div',null,'mw-actions');
    const previous=button('Previous page',()=>load(pageNumber-1));
    const more=button('Next page',()=>load(pageNumber+1));
    previous.hidden=more.hidden=true;
    paging.append(previous,more);
    const stats=el('section',null,'mw-card');
    const figures=el('div');
    figures.setAttribute('aria-live','polite');
    const statsButton=button('Load student statistics',async()=>{
      statsButton.disabled=true;
      figures.replaceChildren(el('p','Loading statistics…'));
      try {
        const result=await api('listStudentDirectory',{mode:'statistics'});
        if (signed() && stats.isConnected) renderStatistics(result);
      } catch(error) {
        if (signed() && stats.isConnected) figures.replaceChildren(el('p',ui.message(error)));
      } finally { statsButton.disabled=false; }
    });
    function renderStatistics(result) {
      const counts=result.counts;
      const value=n=>Number.isSafeInteger(n) && n>=0 ? n.toLocaleString('en-IN') : text('Unavailable within the read limit');
      figures.replaceChildren(el('p','Statistics cover all registered students and are independent of search filters.'));
      details(figures,[
        ['Registered students',value(counts.registered)],
        ['Registered in the last 30 days',value(counts.recentlyRegistered)],
        ['Active in the last 30 days',value(counts.recentlyActive)],
        [result.paidScope==='export'?'Students with verified paid sessions':'Students with verified payments in the booking queue',value(counts.paid)]
      ]);
      if (Object.values(counts).some(count=>count===null)) {
        figures.append(el('p','Export Excel to see the full directory statistics.'));
      }
    }
    stats.append(statsButton,figures);
    const exportButton=button('Export Excel',()=>run(async()=>{
      exportButton.disabled=true;
      try {
        const result=await api('exportStudentDirectory');
        if(signed() && page.contains(exportButton)) {
          download(result.filename,result.base64);
          if (result.statistics) renderStatistics(result.statistics);
        }
      } finally { exportButton.disabled=false; }
    }));
    page.append(form,exportButton,stats,status,rows,paging);
    let cursors=[''], pageNumber=0, filters=valued(fields);
    async function load(index) {
      if (typeof cursors[index]!=='string') return;
      const current=requestCurrent();
      submit.disabled=previous.disabled=more.disabled=true;
      rows.classList.add('mentor-directory-load');
      rows.setAttribute('aria-busy','true');
      status.setAttribute('role','status');
      status.replaceChildren(el('p',index?'Loading directory page…':'Loading students…','mw-skeleton-text'));
      try {
        const response=await api('listStudentDirectory',{...filters,cursor:cursors[index],limit:30});
        if(!current()) return;
        pageNumber=index;
        cursors=cursors.slice(0,index+1);
        if (response.next) cursors.push(response.next);
        const found=response.rows.length;
        rows.replaceChildren(...response.rows.map(row=>line(row.name || text(row.recordType==='legacy'?'Legacy record':'Registered student'),
          [row.recordType==='legacy'?text('Legacy record'):null,row.mobile,row.company,row.designation].filter(Boolean).join(' · '),
          button('Student details',()=>studentDetail(row)))));
        previous.hidden=index===0;
        more.hidden=!response.next;
        more.textContent=text(found?'Next page':'Continue searching');
        status.replaceChildren(
          raw('p',text('Page')+' '+(index+1)+' · '+found+' '+text('matches on this page')),
          el('p',response.next
            ? (found?'More records are available.':'No matches in the records checked so far on this page. Continue searching.')
            : (index===0 && !found?'No students match these filters.':'End of results for these filters.'))
        );
      } catch(error) {
        if(current()) status.replaceChildren(el('p',ui.message?.(error) || 'Could not load the student directory.'),button('Try again',()=>load(index)));
      } finally {
        if(current()) {
          submit.disabled=previous.disabled=more.disabled=false;
          rows.setAttribute("aria-busy","false");
        }
      }
    }
    form.addEventListener('submit',e=>{
      e.preventDefault();
      filters=valued(fields); cursors=['']; pageNumber=0;
      previous.hidden=more.hidden=true; rows.replaceChildren();
      void load(0);
    });
    void load(0);
  }
  function studentDetail(row) {
    const current=requestCurrent();
    const loading=el('p','Loading student details…','mw-skeleton-text');
    page.replaceChildren(button('Back to Students',students),el('h2','Student details'),loading);
    run(async()=>{
      const student=await api('getStudentDirectoryDetail',{uid:row.id,...(row.recordType==='legacy'?{legacyPhone:row.mobile}:{})});
      if(!current()) return;
      loading.remove();
      page.append(raw('h3',student.name || student.id));
      details(page,[['Mobile number',student.mobile],['Email',student.email],['Company name',student.company],['Department',student.department],
        ['Designation',student.designation],['Highest education',student.education],['Experience',student.experience],
        ['Registered',ist(student.registeredAt)],['First login',ist(student.firstLoginAt)],['First observed login',ist(student.firstObservedLoginAt)],
        ['Last login',ist(student.lastLoginAt)],['Last active',ist(student.activeAt)],['Preferred language',student.language],
        ['Learning interest',student.interests.join(', ')],['Completed modules',student.modules.join(', ')],
        ['Verified paid sessions',student.paid],['Verified payment total',new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR'}).format(student.verifiedAmount)]]);
      page.append(el('h3','Booking history'),...student.history.map(row=>line(row.topic || row.id,[ist(row.startsAt),row.status,row.paymentStatus].filter(Boolean).join(' · '),
        button('Open booking',()=>MG.openSessionBooking(row.id)))),el('h3','Enquiry and follow-up history'),
        ...student.enquiries.map(row=>line(row.id,row.status,button('Open enquiry',()=>enquiries(row.id)))));
      if(!student.history.length && !student.enquiries.length) page.append(el('p','There is no recorded booking or enquiry history.'));
    }).finally(()=>{ if(current() && loading.isConnected) loading.replaceWith(button('Try again',()=>studentDetail(row))); });
  }
  function enquiries(selected='') {
    requestCurrent(); page.replaceChildren(el('h2','Enquiry inbox'));
    const header=el('div',null,'mw-actions'), rows=el('div',null,'ml-stack'), detail=el('section',null,'ml-stack');
    const filter=field(header,'Enquiry status',{values:[['','All'],...states]});
    let cursor=null;
    const more=button('Next page',()=>load(cursor)); more.hidden=true;
    const purge=button('Purge expired enquiries',()=>run(async()=>{
      if(!window.confirm(text('Permanently remove expired enquiries?'))) return;
      const result=await api('purgeExpiredMentorEnquiries');
      if(signed() && page.contains(purge)) announce(page,text('Expired enquiries removed')+' · '+result.count);
    }));
    header.append(purge);
    page.append(header, rows,more,detail);
    const load=(after='')=>{
      const current=requestCurrent(); more.disabled=true;
      run(async()=>{
        const response=await api('listMentorEnquiries',{cursor:after,status:filter.value,...(selected?{id:selected}:{})});
        if(!current()) return;
        more.disabled=false; cursor=response.next; more.hidden=!cursor;
        rows.replaceChildren(...response.rows.map(row=>line(row.name+' · '+row.status,[row.id,ist(row.createdAt),row.acquisitionSource].join(' · '),
          button('Open enquiry',()=>editEnquiry(row,detail)))));
        const match=selected && response.rows.find(row=>row.id===selected);
        if(match) editEnquiry(match,detail);
        if(!response.rows.length) rows.append(el('p','There are no enquiries in this view.'));
      });
    };
    filter.addEventListener('change',()=>{ selected=''; detail.replaceChildren(); load(); });
    load();
  }
  function editEnquiry(row,host) {
    host.replaceChildren(raw('h3',row.id));
    details(host,[['Full name',row.name],['Mobile number',row.mobile],['Email',row.email],['Company name',row.company],['Department',row.department],
      ['Designation',row.designation],['Highest education',row.education],['Experience',row.experience],['Learning area',row.area],
      ['Problem description',row.problem],['Desired learning outcome',row.outcome],['Preferred contact method',row.contactMethod],
      ['Acquisition source',row.acquisitionSource],['Preferred language',row.language],
      ...Object.entries(row.technical || {}).map(([key,value])=>[key,value])]);
    const notes=Object.values(row.notes || {}).sort((a,b)=>b.at-a.at);
    host.append(el('h4','Follow-up notes'),...notes.map(item=>line(ist(item.at),item.note)));
    const summary=el('details');
    summary.append(el('summary','AI-ready summary (redacted)'),raw('pre',JSON.stringify({learningArea:row.area,language:row.language,
      subject:row.technical?.subject || row.technical?.process || '',status:row.status,
      recommendedTopic:row.recommendation?.topicId || null,duration:row.recommendation?.hours || null},null,2)));
    const form=el('form',null,'ml-admin-form');
    const state=field(form,'Enquiry status',{values:states,defaultValue:row.status});
    const follow=field(form,'Add follow-up note',{kind:'textarea',max:1500});
    const topic=field(form,'Recommended learning topic',{values:[['','Choose a topic'],...(MG.TOPICS || []).filter(row=>MG.topicForNewBooking?.(row.id)!==false).map(row=>[row.id,MG.topicTitle?.(row)||row.title])]});
    const duration=field(form,'Suggested duration',{values:[.25,.5,1,3,5].map(hours=>[String(hours),MG.formatBookingDuration(hours)])});
    const date=field(form,'Available slots date (IST)',{kind:'date',defaultValue:new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata'}).format(Date.now())});
    const proposed=new Set(), slots=el('div',null,'mw-actions'), saved=el('p');
    const picked=()=>{saved.textContent=[...proposed].map(ist).join(' · ');};
    form.append(button('Look up available slots',()=>run(async()=>{
      const result=await api('getAppointmentAvailability',{date:date.value,hours:Number(duration.value),asAdmin:true});
      if(!host.contains(form)) return;
      slots.replaceChildren(...result.groups.flatMap(group=>group.slots).filter(slot=>slot.available).map(slot=>{
        const control=button(ist(slot.startsAt),()=>{
          if(proposed.has(slot.startsAt)) proposed.delete(slot.startsAt);
          else if(proposed.size<5) proposed.add(slot.startsAt);
          control.setAttribute('aria-pressed',String(proposed.has(slot.startsAt))); picked();
        }); control.setAttribute('aria-pressed',String(proposed.has(slot.startsAt))); return control;
      }));
      if(!slots.childElementCount) slots.append(el('p','No slots available on this date.'));
    },host)),slots,saved);
    duration.addEventListener('change',()=>{proposed.clear(); picked(); slots.replaceChildren();});
    const save=el('button','Save enquiry follow-up','mw-button mw-primary'); save.type='submit';
    form.append(save);
    host.append(summary,form);
    form.addEventListener('submit',e=>{
      e.preventDefault(); save.disabled=true;
      run(async()=>{
        try{
          const result=await api('updateMentorEnquiry',{id:row.id,status:state.value,note:follow.value,
            topicId:topic.value,hours:Number(duration.value),slots:[...proposed]});
          if(!signed() || !host.contains(form)) return;
          editEnquiry(result.row,host);
          announce(host,'Enquiry updated.');
          if(result.recommendationToken) {
            const url=new URL('/mentor.html',location.origin);
            url.hash='enquiry-recommendation='+encodeURIComponent(result.recommendationToken);
            const link=el('input'); link.value=url.href; link.readOnly=true; link.setAttribute('aria-label',text('Private recommendation link'));
            host.append(link,button('Copy private recommendation link',async()=>{
              try { await navigator.clipboard.writeText(url.href); announce(host,'Private link copied.'); } catch {link.select();}
            }));
          }
        } finally {save.disabled=false;}
      },host);
    });
  }
  function content() {
    const current=requestCurrent(); page.replaceChildren(el('h2','Learning content'));
    const list=el('div',null,'ml-grid'), editor=el('div'); page.append(button('Add learning resource',()=>editContent({},editor,content)),list,editor);
    run(async()=>{
      const {rows}=await api('listMentorLearningContent');
      if(!current()) return;
      list.replaceChildren(...rows.map(row=>line(row.title,[row.kind,row.state,row.audience,row.topicId].join(' · '),
        button('Edit',()=>editContent(row,editor,content)))));
    });
  }
  function editContent(row,host,reload) {
    host.replaceChildren();
    const form=el('form',null,'ml-admin-form'), fields={
      title:field(form,'Resource title',{required:true,max:120,defaultValue:row.title}),
      topicId:field(form,'Learning topic',{values:[['','Choose a topic'],...(MG.TOPICS || []).map(topic=>[topic.id,MG.topicTitle?.(topic)||topic.title])],required:true,defaultValue:row.topicId}),
      kind:field(form,'Resource type',{values:['notes','video','download','practice'],defaultValue:row.kind || 'notes'}),
      language:field(form,'Language',{values:[['en','English'],['hi','हिन्दी']],defaultValue:row.language || 'en'}),
      audience:field(form,'Resource access',{values:['free','paid'],defaultValue:row.audience || 'free'}),
      state:field(form,'Publication state',{values:['draft','published'],defaultValue:row.state || 'draft'}),
      url:field(form,'HTTPS resource URL',{kind:'url',max:800,defaultValue:row.url}),
      content:field(form,'Lesson notes or practice',{kind:'textarea',max:6000,defaultValue:row.content})
    };
    const attachment=field(form,'Plain text download (.txt, up to 64 KiB)',{kind:'file'}); attachment.accept='.txt,text/plain';
    const save=el('button','Save resource','mw-button mw-primary'); save.type='submit';
    form.append(save); host.append(form);
    form.addEventListener('submit',e=>{
      e.preventDefault(); save.disabled=true;
      run(async()=>{
        try {
          const file=attachment.files[0], data={...valued(fields),id:row.id || null};
          if(file){
            if(file.size>65536 || !/\.txt$/i.test(file.name)) throw new Error(text('Choose a plain text file up to 64 KiB.'));
            const bytes=new Uint8Array(await file.arrayBuffer());
            data.attachment={name:file.name,base64:btoa(Array.from(bytes,b=>String.fromCharCode(b)).join(''))};
          }
          await api('saveMentorLearningContent',data);
          if(signed() && host.contains(form)) reload();
        } finally {save.disabled=false;}
      },host);
    });
  }
  if(initialId || section==='enquiries') enquiries(initialId);
  else if(section==='content') content();
  else students();
};

const linkKey='mentor-pending-enquiry';
const capture=/^#enquiry-(claim|recommendation)=(enq_\d{13}_[0-9a-f]{16}\.[A-Za-z0-9_-]{32})$/.exec(location.hash);
if(capture) {
  try{ sessionStorage.setItem(linkKey,JSON.stringify({kind:capture[1],token:capture[2]})); }catch{}
  history.replaceState(history.state,'',location.pathname+location.search);
}
let pendingFor='', lastActivity=0, trackingOwner='', recommendation;
MG.consumeEnquiryLink=async (uid)=>{
  if(!uid || pendingFor || MG.state.viewingAs || MG.state.isMentor) return;
  let link;
  try { link=JSON.parse(sessionStorage.getItem(linkKey) || 'null'); } catch {}
  if(!link) return;
  pendingFor=uid;
  try {
    if(link.kind==='recommendation') {
      const row=await api('getEnquiryRecommendation',{token:link.token});
      if(window.MentorFB.auth.currentUser?.uid!==uid) return;
      recommendation={...row,uid};
      MG.navigate({view:'book',topic:row.topicId});
      MG.applyEnquiryRecommendation();
    } else {
      await api('claimMentorEnquiry',{token:link.token});
      if(window.MentorFB.auth.currentUser?.uid!==uid) return;
      MG.showToast?.(text('Enquiry linked to your verified account.'));
    }
    sessionStorage.removeItem(linkKey);
  } catch(error) {
    if(window.MentorFB.auth.currentUser?.uid!==uid) return;
    MG.showToast?.(text('The enquiry link could not be verified for this account.'));
    if(['functions/not-found','functions/permission-denied','functions/invalid-argument'].includes(error.code)) sessionStorage.removeItem(linkKey);
  } finally {pendingFor='';}
};
MG.applyEnquiryRecommendation=()=>{
  const row=recommendation, duration=document.getElementById('fbDurationSelect'), card=document.getElementById('fastBookingCard');
  if(!row || row.uid!==window.MentorFB?.auth?.currentUser?.uid || !duration || card?.classList.contains('hidden')) return;
  duration.value=String(row.hours);
  duration.dispatchEvent(new Event('change'));
  if(row.slots.length) {
    const note=el('p','Mentor suggested these times. Check current availability and select an appointment.','mw-card');
    note.append(raw('span',' '+row.slots.map(ist).join(' · ')));
    document.getElementById('mentorEnquirySuggestions')?.remove();
    note.id='mentorEnquirySuggestions'; card.prepend(note);
  }
  recommendation=null;
};
MG.recordLearningActivity=async (force=false)=>{
  const user=window.MentorFB?.auth?.currentUser;
  if(!user || user.isAnonymous || MG.state.isMentor || MG.state.viewingAs || !MG.workspaceUi?.state.owner || document.visibilityState==='hidden') return;
  const now=Date.now();
  if(user.uid===trackingOwner && now-lastActivity < (force?30000:300000)) return;
  lastActivity=now; trackingOwner=user.uid;
  try { await api('recordStudentActivity',{language:document.documentElement.lang==='hi'?'hi':'en',interests:MG.activityLearningInterests?.() || []}); }
  catch { if(trackingOwner===user.uid) lastActivity=now-240000; }
};
document.addEventListener('visibilitychange',()=>void MG.recordLearningActivity());
document.addEventListener('pointerdown',()=>void MG.recordLearningActivity(),{passive:true});
document.addEventListener('mentor-language-changed',()=>void MG.recordLearningActivity(true));

function approvedVideo(url) {
  try {
    const parsed = new URL(url);
    let id;
    if (parsed.hostname === 'youtu.be') id=parsed.pathname.split('/')[1];
    else if (['www.youtube.com','youtube.com','www.youtube-nocookie.com'].includes(parsed.hostname)) {
      id=parsed.searchParams.get('v') || (/^\/(?:embed|shorts)\/([^/]+)$/.exec(parsed.pathname) || [])[1];
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id || '') ? id : '';
  } catch { return ''; }
}

MG.renderPublishedLearningContent = (host,topicId)=>{
  if(!host || !topicId) return;
  const endpoint=()=>{
    const config=window.MENTOR_FIREBASE_CONFIG;
    if(!window.mentorFirebaseConfigIsSafe?.(config)) throw new Error();
    return 'https://asia-south1-'+config.projectId.trim().toLowerCase()+'.cloudfunctions.net/';
  };
  const uid=window.MentorFB?.auth?.currentUser?.uid;
  const paid=!!uid && !window.MentorFB.auth.currentUser.isAnonymous && !MG.state.isMentor && !MG.state.viewingAs;
  const call=async (name,data)=>{
    if(paid) return api(name,{...data,paid:true});
    const response=await fetch(endpoint()+name,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({data}),signal:AbortSignal.timeout(10000)});
    if(!response.ok) throw new Error();
    return (await response.json()).result;
  };
  call('getPublishedMentorLearningContent',{topicId}).then(({rows})=>{
    if(!host.isConnected || window.MentorFB?.auth?.currentUser?.uid!==uid) return;
    const visible=rows.filter(row=>row.language===(document.documentElement.lang==='hi'?'hi':'en'));
    if(!visible.length) return;
    host.replaceChildren(el('h3','Mentor learning resources'));
    for(const row of visible){
      const card=line(row.title,row.content);
      const video=row.kind==='video' ? approvedVideo(row.url) : '';
      if(video) card.append(button('Play approved video',event=>{
        const player=el('iframe',null,'ml-video');
        player.title=row.title; player.src='https://www.youtube-nocookie.com/embed/'+video;
        player.allowFullscreen=true; player.referrerPolicy='strict-origin-when-cross-origin';
        event.currentTarget.replaceWith(player);
      }));
      if(row.url && /^https:\/\//i.test(row.url)) {
        const link=el('a',row.kind==='video'?'Open approved video':'Open resource','mw-button');
        link.href=row.url; link.target='_blank'; link.rel='noopener noreferrer'; card.append(link);
      }
      if(row.hasAttachment) card.append(button('Download',async()=>{
        try { const file=await call('getMentorLearningDownload',{id:row.id}); download(file.filename,file.base64,'text/plain;charset=utf-8'); }
        catch {announce(card,'This resource is unavailable.');}
      }));
      host.append(card);
    }
  }).catch(()=>{});
};
})(window.MG=window.MG || {});
