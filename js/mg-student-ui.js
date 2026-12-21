(function(MG){
'use strict';
// Local Lucide paths, see assets/LICENSE-lucide.txt. No user input is inserted here.
const paths={
  "chevron-right": "\n  <path d=\"m9 18 6-6-6-6\" />\n",
  "bell": "\n  <path d=\"M10.268 21a2 2 0 0 0 3.464 0\" />\n  <path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\" />\n",
  "house": "\n  <path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\" />\n  <path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\" />\n",
  "compass": "\n  <circle cx=\"12\" cy=\"12\" r=\"10\" />\n  <path d=\"m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z\" />\n",
  "book-open": "\n  <path d=\"M12 5v16\" />\n  <path d=\"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z\" />\n",
  "calendar-days": "\n  <path d=\"M8 2v3\" />\n  <path d=\"M16 2v3\" />\n  <rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\" />\n  <path d=\"M3 9h18\" />\n  <path d=\"M8 13h.01\" />\n  <path d=\"M12 13h.01\" />\n  <path d=\"M16 13h.01\" />\n  <path d=\"M8 17h.01\" />\n  <path d=\"M12 17h.01\" />\n  <path d=\"M16 17h.01\" />\n",
  "circle-user-round": "\n  <path d=\"M17.925 20.056a6 6 0 0 0-11.851.001\" />\n  <circle cx=\"12\" cy=\"11\" r=\"4\" />\n  <circle cx=\"12\" cy=\"12\" r=\"10\" />\n",
  "calendar-plus": "\n  <path d=\"M16 18h6\" />\n  <path d=\"M16 2v3\" />\n  <path d=\"M19 15v6\" />\n  <path d=\"M21 11.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8.3\" />\n  <path d=\"M3 9h18\" />\n  <path d=\"M8 2v3\" />\n",
  "pencil-ruler": "\n  <path d=\"M13 7 8.7 2.7a2.41 2.41 0 0 0-3.4 0L2.7 5.3a2.41 2.41 0 0 0 0 3.4L7 13\" />\n  <path d=\"m8 6 2-2\" />\n  <path d=\"m18 16 2-2\" />\n  <path d=\"m17 11 4.3 4.3c.94.94.94 2.46 0 3.4l-2.6 2.6c-.94.94-2.46.94-3.4 0L11 17\" />\n  <path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" />\n  <path d=\"m15 5 4 4\" />\n",
  "file-user": "\n  <path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" />\n  <path d=\"M14 2v5a1 1 0 0 0 1 1h5\" />\n  <path d=\"M16 22a4 4 0 0 0-8 0\" />\n  <circle cx=\"12\" cy=\"15\" r=\"3\" />\n",
  "wallet": "\n  <path d=\"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1\" />\n  <path d=\"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4\" />\n",
  "video": "\n  <path d=\"m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5\" />\n  <rect x=\"2\" y=\"6\" width=\"14\" height=\"12\" rx=\"2\" />\n",
  "message-square": "\n  <path d=\"M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z\" />\n",
  "play": "\n  <path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\" />\n",
  "search": "\n  <path d=\"m21 21-4.34-4.34\" />\n  <circle cx=\"11\" cy=\"11\" r=\"8\" />\n",
  "check": "\n  <path d=\"M20 6 9 17l-5-5\" />\n",
  "plus": "\n  <path d=\"M5 12h14\" />\n  <path d=\"M12 5v14\" />\n",
  "calendar-check": "\n  <path d=\"M8 2v3\" />\n  <path d=\"M16 2v3\" />\n  <rect x=\"3\" y=\"3\" width=\"18\" height=\"18\" rx=\"2\" />\n  <path d=\"M3 9h18\" />\n  <path d=\"m9 15 2 2 4-4\" />\n",
  "pencil": "\n  <path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\" />\n  <path d=\"m15 5 4 4\" />\n",
  "languages": "\n  <path d=\"m5 8 6 6\" />\n  <path d=\"m4 14 6-6 2-3\" />\n  <path d=\"M2 5h12\" />\n  <path d=\"M7 2h1\" />\n  <path d=\"m22 22-5-10-5 10\" />\n  <path d=\"M14 18h6\" />\n",
  "circle-help": "\n  <circle cx=\"12\" cy=\"12\" r=\"10\" />\n  <path d=\"M9 9.5a3 2.5 0 0 1 6 0c0 2-2 2-3 3.5\" />\n  <path d=\"M12 17h.01\" />\n",
  "log-out": "\n  <path d=\"m16 17 5-5-5-5\" />\n  <path d=\"M21 12H9\" />\n  <path d=\"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4\" />\n",
  "arrow-right": "\n  <path d=\"M5 12h14\" />\n  <path d=\"m12 5 7 7-7 7\" />\n",
  "shield-check": "\n  <path d=\"M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z\" />\n  <path d=\"m9 12 2 2 4-4\" />\n",
  "user-round": "\n  <circle cx=\"12\" cy=\"8\" r=\"5\" />\n  <path d=\"M20 21a8 8 0 0 0-16 0\" />\n",
  "file-text": "\n  <path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" />\n  <path d=\"M14 2v5a1 1 0 0 0 1 1h5\" />\n  <path d=\"M10 9H8\" />\n  <path d=\"M16 13H8\" />\n  <path d=\"M16 17H8\" />\n",
  "panels-top-left": "\n  <rect width=\"18\" height=\"18\" x=\"3\" y=\"3\" rx=\"2\" />\n  <path d=\"M3 9h18\" />\n  <path d=\"M9 21V9\" />\n"
};
MG.studentIcon = name => {
  const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
  icon.setAttribute('viewBox','0 0 24 24');
  icon.setAttribute('aria-hidden','true');
  icon.setAttribute('class','su-icon');
  icon.innerHTML=paths[name] || paths['chevron-right'];
  return icon;
};
// A saved booking may be hidden during a language switch. Update its labels only.
// Keep the existing option values, selected slot, quote, text and booking state.
function bookingLabels(){
  const card=document.getElementById('fastBookingCard');
  if (!card || MG.state.isMentor || document.getElementById('fbPayNowBtn')?.getAttribute('aria-busy')==='true') return;
  const current=Number(card.querySelector('[data-fb-step]:not([hidden])')?.dataset.fbStep);
  const names=['Session details','Date and time','Review and pay'];
  if (!names[current-1]) return;
  const select=document.getElementById('fbTopicSelect');
  for (const item of select?.options || []) {
    const topic=MG.TOPICS?.find(t=>t.id===item.value);
    if (topic) item.textContent=MG.topicTitle?.(topic) || topic.title;
  }
  if (card.classList.contains('hidden')) {
    const title=document.getElementById('fbStepTitle');
    const next=document.getElementById('fbNextBtn');
    if (title) title.textContent=current+' / 3 · '+MG.launchText(names[current-1]);
    if (next && current!==3) next.textContent=MG.launchText(current===1?'Choose a time':'Review session');
  }
}
document.addEventListener('mentor-language-changed',bookingLabels,true);
function picker(){
  const step=document.querySelector('#otpStepPhone:not(.hidden)');
  const heading=document.getElementById('loginTitle');
  if (step && heading && MG.t) {
    if(window.MentorFB?.signInWithGoogle) MG.googleLoginLabels?.();
    else heading.textContent=MG.t('loginTitle');
  }
  if (heading && MG.t && document.querySelector('#otpStepCode:not(.hidden)')) heading.textContent=MG.t('otpTitle');
  for(const a of document.querySelectorAll('#app a[data-resume-standalone]')) a.href=MG.resumeBuilderDestination();

  for(const el of document.querySelectorAll('.su-language button')){
    el.setAttribute('aria-pressed',String(el.lang===document.documentElement.lang));
    el.parentElement.setAttribute('aria-label',document.documentElement.lang==='hi'?'भाषा':'Language');
  }
}
document.addEventListener('DOMContentLoaded',()=>{
  for(const el of document.querySelectorAll('.su-language button')){
    el.addEventListener('click',()=>{ if(el.lang!==document.documentElement.lang) window.MentorLocale.setLanguage(el.lang); });
  }
  picker();
});
document.addEventListener('mentor-language-changed',picker);
})(window.MG=window.MG||{});
