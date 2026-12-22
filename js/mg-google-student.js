/* Google sign-in for Student free learning. Never establishes a phone or staff session. */
(function(MG) {
'use strict';
const id = x => document.getElementById(x);
const hi = () => document.documentElement.lang.toLowerCase().startsWith('hi');
const t = (en, hindi) => hi() ? hindi : en;
const set = (key,value) => { const node=id(key); if(node) node.textContent=value; };
const hide = (key,value) => id(key)?.classList.toggle('hidden',value);
let learner, changedView, exitBusy=false;

MG.googleLearnerSession = async () => {
  try {
    const bridge = window.MentorFB;
    const user = await bridge?.waitForAuth?.();
    if (!user?.uid || user.isAnonymous || !user.providerData?.some(p => p.providerId==='google.com')) return null;
    const result = await user.getIdTokenResult();
    if (result.signInProvider !== 'google.com' || result.claims?.email_verified !== true ||
        result.claims?.admin === true || MG.firebasePhone(user) === MG.MENTOR_MOBILE ||
        bridge.auth.currentUser?.uid !== user.uid) return null;
    return { uid:user.uid, name:(user.displayName || '').slice(0,100), email:(user.email || '').slice(0,160) };
  } catch { return null; }
};
MG.googleLoginLabels = () => {
  set('loginTitle',t('Sign in to Mentor','मेंटर में साइन इन करें'));
  set('loginSub',t('Use Google or your mobile number','Google या मोबाइल नंबर से साइन इन करें'));
  set('mentorGoogleLogin',t('Continue with Google','Google से जारी रखें'));
  set('mentorGoogleLoginHint',t('Google for free learning. Use mobile OTP for bookings or Mentor access.',
    'मुफ़्त सीखने के लिए Google चुनें। बुकिंग या मेंटर एक्सेस के लिए मोबाइल OTP का उपयोग करें।'));
};
MG.googleLoginProblem = error => {
  switch(error?.code) {
    case 'auth/popup-closed-by-user': return t('Google sign-in was cancelled. Try again.','Google साइन-इन रद्द हुआ। फिर से कोशिश करें।');
    case 'auth/popup-blocked': return t('Allow the Google pop-up or open Mentor in Chrome and try again.','Google पॉप-अप की अनुमति दें या Chrome में मेंटर खोलकर फिर प्रयास करें।');
    case 'auth/account-exists-with-different-credential':
    case 'auth/credential-already-in-use': return t('This Google account is associated with a different sign-in. Nothing was merged.','यह Google खाता दूसरे साइन-इन से जुड़ा है। कोई खाता मर्ज नहीं हुआ।');
    case 'mentor/sign-out-first': return t('Sign out before switching accounts.','खाता बदलने से पहले साइन आउट करें।');
    case 'mentor/auth-busy': return t('Wait for the current sign-in to finish, then try again.','मौजूदा साइन-इन पूरा होने के बाद फिर कोशिश करें।');
    default:return t('Could not sign in with Google. Try again or use mobile OTP.','Google से साइन इन नहीं हुआ। फिर कोशिश करें या मोबाइल OTP का उपयोग करें।');
  }
};
MG.showGoogleStudentView = function(view) {
  if (!learner || learner.uid !== MG.state.googleUid || learner.uid !== window.MentorFB?.auth?.currentUser?.uid) return;
  changedView=view;
  const account=view==='profile';
  const limited=!account;
  id('app').dataset.mentorView='google-student';
  ['sessionCatalog','mentorDashboard','mentorLearningCentre','mentorLesson','mentorDiscovery','catalogView','mentorLearningOverview',
    'vksYoutubeShowcase','mentorTestimonials','mentorFounder','fastBookingCard','mentorTopicDetail'].forEach(key=>hide(key,true));
  hide('mentorGoogleStudentHome',false);
  const panel = id('mentorGoogleStudentHome');
  panel?.setAttribute('aria-label',t('Student account','विद्यार्थी खाता'));
  hide('mentorGoogleAccount',account);
  set('mentorGoogleLanguage',t('Language','भाषा'));
  set('mentorGoogleStudentBadge',t('Student · Signed in with Google','विद्यार्थी · Google से साइन इन'));
  set('mentorGoogleStudentTitle',account?t('Google account','Google खाता'):
    t('Use your verified mobile for bookings and payments','बुकिंग और भुगतान के लिए सत्यापित मोबाइल इस्तेमाल करें'));
  set('mentorGoogleStudentDescription', limited
    ? t('Free learning stays available with Google. Existing sessions and payments are tied to your mobile account.','मुफ़्त सीखना Google से उपलब्ध है। आपके सत्र और भुगतान मोबाइल खाते से जुड़े हैं।')
    : t('Open free Excel, flexible packaging, Career and AI modules.','मुफ़्त Excel, फ्लेक्सिबल पैकेजिंग, करियर और AI मॉड्यूल खोलें।'));
  const own = id('mentorGoogleStudentAccount');
  if(own) { own.hidden=!account; own.textContent=account?(learner.email || learner.name):''; }
  set('mentorGoogleFree',t('Start Free Learning','मुफ़्त सीखना शुरू करें'));
  set('mentorGoogleAccount',t('Google account','Google खाता'));
  set('mentorGoogleMobile',t('Switch to mobile OTP','मोबाइल OTP पर जाएँ'));
  set('mentorGoogleLogout',t('Sign out','साइन आउट'));
};
MG.openGoogleStudent = session => {
  if (!session || window.MentorFB?.auth?.currentUser?.uid !== session.uid) return false;
  learner=session;
  MG.clearCheckoutSelection?.();
  MG.clearSecureUserLoads?.();
  MG.clearMentorWorkspace?.();
  MG.stopRealtime?.();
  MG.state.googleUid=session.uid;
  MG.state.mobile='';
  MG.state.authUid=null;
  MG.state.viewingAs=null;
  MG.state.isMentor=false;
  MG.state.currentTopicId=null;
  MG.state.data=MG.emptyUserData('');
  MG.state.data.profile={name:session.name || ''};
  set('mentorGoogleAvatar',Array.from((session.name || '').trim())[0]?.toUpperCase() || 'G');
  hide('mentorGoogleAvatar',false);
  MG.signedInMentorRoute?.();
  document.body.classList.add('mw-google-student','mw-workspace');
  MG.workspaceUi?.navigation?.();
  hide('mobilePrompt',true);
  id('mobilePrompt')?.classList.remove('flex');
  hide('app',false);
  id('mentorStartup')?.remove();
  MG.renderCatalog();
  MG.renderMentorRoute?.();
  return true;
};

async function leave(mobile) {
  if (exitBusy) return;
  exitBusy=true;
  MG.googleStudentLeaving=true;
  try {
    await window.MentorFB.auth.signOut();
    MG.clearSiteAuth();
    learner=null;
    let url = new URL(mobile ? './mentor.html' : './index.html',location.href);
    if (mobile && ['book','sessions'].includes(changedView)) url.searchParams.set('view',changedView);
    if(mobile&&changedView==='book'){
      const route=MG.currentMentorRoute?.();
      if(route?.session)url.searchParams.set('session',route.session);
      if(route?.topic)url.searchParams.set('topic',route.topic);
    }
    location.replace(url.href);
  } catch {
    MG.googleStudentLeaving=false;
    set('mentorGoogleStudentStatus',t('Could not sign out. Please try again.','साइन आउट नहीं हुआ। फिर कोशिश करें।'));
  } finally {exitBusy=false;}
}
document.addEventListener('DOMContentLoaded',() => {
  id('mentorGoogleFree')?.addEventListener('click',()=>MG.navigate({view:'explore',format:'free'}));
  id('mentorGoogleAccount')?.addEventListener('click',()=>MG.navigate({view:'profile'}));
  id('mentorGoogleAvatar')?.addEventListener('click',()=>MG.navigate({view:'profile'}));
  id('mentorGoogleMobile')?.addEventListener('click',()=>leave(true));
  id('mentorGoogleLogout')?.addEventListener('click',()=>leave(false));
  id('mentorGoogleLanguage')?.addEventListener('click',()=>MG.openLangPicker());
  document.addEventListener('mentor-language-changed',()=>{
    if(!id('mobilePrompt')?.classList.contains('hidden') && !id('otpStepPhone')?.classList.contains('hidden')) MG.googleLoginLabels();
    if(learner) {
      if(!id('mentorGoogleStudentHome')?.classList.contains('hidden')) MG.showGoogleStudentView(changedView);
    }
  });
});
})(window.MG);
