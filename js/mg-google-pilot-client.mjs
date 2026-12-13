// Only loaded by the separate Student pilot page. Main Mentor remains untouched.
export function createGooglePilotClient({auth,call,googleLink,googleReauthenticate,signOut}) {
  const user=()=>auth.currentUser;
  const fault=code=>Object.assign(new Error(code),{code});
  let pending=false,verifiedUid=null,googleVerifiedUid=null;
  function same(uid){if(!uid||user()?.uid!==uid)throw fault('mentor/account-changed');}
  async function check(name,uid){
    same(uid);
    const result=await call(name);
    same(uid);
    if(result?.verified!==true)throw fault('mentor/pilot-unavailable');
    return result;
  }
  return {
    async verifyExistingPhone(){
      if(pending)throw fault('mentor/pilot-busy');
      const uid=user()?.uid;
      verifiedUid=null;googleVerifiedUid=null;pending=true;
      try{const result=await check('verifyStudentGooglePilotPhone',uid);verifiedUid=uid;return result;}finally{pending=false;}
    },
    linkGoogle(){
      if(pending)throw fault('mentor/pilot-busy');
      const current=user(),uid=current?.uid;
      if(!uid)throw fault('mentor/sign-in-first');
      if(verifiedUid!==uid)throw fault('mentor/pilot-unavailable');
      pending=true;
      try {
        return Promise.resolve(googleLink(current)).then(result=>{same(uid);if(result.user?.uid!==uid)throw fault('mentor/account-changed');return {uid};}).finally(()=>{pending=false;});
      } catch(error) { pending=false; throw error; }
    },
    reauthenticateGoogle(){
      if(pending)throw fault('mentor/pilot-busy');
      const current=user(),uid=current?.uid;
      if(!uid||verifiedUid!==uid||current.isAnonymous||!current.providerData?.some(p=>p.providerId==='google.com'))throw fault('mentor/pilot-unavailable');
      googleVerifiedUid=null;pending=true;
      try{
        return Promise.resolve(googleReauthenticate(current)).then(result=>{
          same(uid);if(result.user?.uid!==uid)throw fault('mentor/account-changed');
          googleVerifiedUid=uid;return {uid};
        }).finally(()=>{pending=false;});
      }catch(error){pending=false;throw error;}
    },
    async checkBookings(){
      const uid=user()?.uid;
      if(!uid||googleVerifiedUid!==uid)throw fault('mentor/pilot-unavailable');
      const {bookingCount}=await check('readStudentGooglePilotBookingCount',uid);
      if(!Number.isSafeInteger(bookingCount)||bookingCount<0)throw fault('mentor/invalid-response');
      return bookingCount;
    },
    signOut(){verifiedUid=null;googleVerifiedUid=null;return signOut();}
  };
}
