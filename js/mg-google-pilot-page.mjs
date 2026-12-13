import {initializeApp,getApps} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js';
import {getAuth, onAuthStateChanged, GoogleAuthProvider, linkWithPopup, reauthenticateWithPopup, signOut} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js';
import {getFunctions,httpsCallable} from 'https://www.gstatic.com/firebasejs/10.12.0/firebase-functions.js';
import {createGooglePilotClient} from './mg-google-pilot-client.mjs';

const el=id=>document.getElementById(id);
const actions=['verify','link','google','check','out'];
const tell=text=>{el('feedback').textContent=text;};
const problem=code=>{
 if(code==='auth/popup-closed-by-user')return 'Google sign-in was cancelled. You can try again.';
 if(code==='auth/popup-blocked')return 'Google sign-in was blocked. Open this page in Chrome and try again.';
 if(code==='auth/user-mismatch')return 'Choose the Google account already linked to this Student test account.';
 if(code==='auth/credential-already-in-use'||code==='auth/account-exists-with-different-credential')
   return 'This Google account belongs to a different sign-in. Nothing was merged.';
 return 'This test isn’t available for the current account or session. No booking or payment was made.';
};
async function init(){
 const config=window.MENTOR_FIREBASE_CONFIG;
 if(location.origin!=='https://mentor.vkstech.com'||config?.projectId!=='mentor-vkstech'||
    !window.mentorFirebaseConfigIsSafe?.(config)||getApps().length)throw Error('Pilot origin not approved');
 const app=initializeApp(config),auth=getAuth(app),functions=getFunctions(app,'asia-south1');
 const provider=()=>new GoogleAuthProvider();
 const flow=createGooglePilotClient({auth,call:async name=>(await httpsCallable(functions,name)({})).data,
  googleLink:u=>linkWithPopup(u,provider()),googleReauthenticate:u=>reauthenticateWithPopup(u,provider()),signOut:()=>signOut(auth)});
 let reviewedUid=null,googleReviewedUid=null,busy=false,lastUid=null,promptText='';
 function draw(){
  const u=auth.currentUser,uid=u&&!u.isAnonymous?u.uid:null;
  if(lastUid!==uid){reviewedUid=null;googleReviewedUid=null;promptText='';lastUid=uid;}
  const linked=u?.providerData?.some(x=>x.providerId==='google.com');
  const phone=u?.providerData?.some(x=>x.providerId==='phone');
  el('pilot-id-box').hidden=!(uid&&phone);
  if(!uid||!phone)el('pilot-id-box').open=false;
  el('pilot-id').textContent=uid&&phone?uid:'';
  const visible={verify:uid&&phone&&reviewedUid!==uid,link:uid&&reviewedUid===uid&&!linked,google:uid&&reviewedUid===uid&&linked&&googleReviewedUid!==uid,check:uid&&googleReviewedUid===uid,out:!!uid};
  for(const k of actions){el(k).hidden=!visible[k];el(k).disabled=busy;}
  tell(promptText||(!uid?'Sign in to your approved Student test account with your mobile in Mentor, then return here. This page cannot create accounts.':
    'Use only your Student test account. Check access here without opening checkout.'));
 }
 function act(id,job){
  el(id).addEventListener('click',async()=>{
   if(busy||el(id).hidden)return;
   busy=true;draw();
   try{const result=await job();busy=false;draw();if(result){promptText=result;tell(result);}}
   catch(e){busy=false;draw();promptText=problem(e?.code);tell(promptText);}
  });
 }
 act('verify',async()=>{await flow.verifyExistingPhone();reviewedUid=auth.currentUser?.uid;googleReviewedUid=null;return 'Mobile sign-in verified for this check.';});
 act('link',async()=>{await flow.linkGoogle();return 'Google linked to this Student account. Confirm the same Google account to check access.';});
 act('google',async()=>{await flow.reauthenticateGoogle();googleReviewedUid=auth.currentUser?.uid;return 'Google confirmed. Check access to your existing bookings.';});
 act('check',async()=>{const count=await flow.checkBookings();return 'Booking access verified. Existing bookings: '+count+'. Nothing was booked or paid.';});
 act('out',async()=>{await flow.signOut();return 'Signed out. Return after signing in to your Student test account in Mentor.';});
 onAuthStateChanged(auth,draw,()=>tell('Could not read the Mentor session.'));
}
init().catch(()=>tell('This sign-in check is not available on this page.'));
