(function (MG) {
'use strict';
const strings = {
  "en": {
    "loginNewStudent": "New here? Verify your number to create a student profile.",
    "studentSetupTitle": "Complete your profile",
    "studentSetupSub": "Mobile verified. What should your mentor call you?",
    "studentFullName": "Full name",
    "studentCompany": "Company name (optional)",
    "studentCompanyHint": "Studying or looking for work? Leave this blank.",
    "studentDeviceOption": "Set up a password or fingerprint on this device",
    "studentLoading": "Mobile verified. Checking your profile…",
    "studentSave": "Save and continue",
    "studentRetry": "Try again",
    "studentLater": "Finish later in Profile",
    "studentNameRequired": "Enter your full name.",
    "studentSaving": "Saving your profile…",
    "studentLoadFailed": "Your phone is verified. We couldn’t load your profile. Check your connection and try again.",
    "studentSaveFailed": "We couldn’t confirm the save. Check your connection and try again.",
    "appSubtitle": "One-to-One Guidance",
    "payments": "Payments",
    "playStore": "Play Store · Android",
    "ios": "iPhone / iPad",
    "windows": "Windows / Desktop",
    "loginTitle": "Login with Mobile OTP",
    "welcomeBack": "Welcome back",
    "rememberDevice": "Remember this device",
    "sessionUnlocked": "Session unlocked — you can open your topic now",
    "loginSub": "Enter mobile number to continue",
    "mobileLabel": "10-digit Mobile Number",
    "sendOtp": "Send OTP",
    "continueBtn": "Continue",
    "otpTitle": "Enter OTP",
    "otpSub": "OTP sent to your mobile",
    "verifyOtp": "Verify OTP",
    "installApp": "Install Mentor app",
    "shareApp": "Share Mentor app",
    "installHint": "Install for home-screen access · OTP login after install",
    "addNameTitle": "Add your name",
    "addNameBody": "Show your name in the header instead of mobile number.",
    "addNameBtn": "Add name",
    "addNameLater": "Later",
    "freeBadge": "Free",
    "paidBadge": "Paid 1:1",
    "openModule": "Open module",
    "openCalculator": "Open calculator",
    "completed": "Completed",
    "markComplete": "Mark complete",
    "certificate": "Certificate",
    "payPending": "Pending review",
    "payApproved": "Approved",
    "payRejected": "Rejected",
    "payNextPending": "Mentor will confirm shortly",
    "payNextApproved": "Topic unlocked",
    "loadingPayments": "Loading payments…",
    "noPayments": "No payments yet",
    "privacy": "Privacy",
    "playSoon": "Play Store (coming soon)",
    "signedIn": "Signed in",
    "bookPaid": "Book paid 1:1",
    "starterModule": "Free starter module",
    "offlineRetry": "You appear offline. Tap to retry.",
    "myOwnView": "— My own view (Mentor) —",
    "loadingStudents": "Loading students…",
    "backToPaths": "Back to paths",
    "recordings": "Recordings",
    "noRecordings": "No recordings yet. Flow: Book hours → Pay → Mentor approves → Session → Recording appears here.",
    "noMessages": "No messages yet. Log your practice or ask a doubt.",
    "sessionChecklist": "Session checklist",
    "chatPlaceholder": "Log progress, ask doubt, share homework…",
    "sendChat": "Send",
    "recordingAdded": "Recording added",
    "bookingTitle": "Book 1:1 session",
    "hoursLabel": "Hours",
    "slotLabel": "Preferred slot",
    "topicFocus": "Topic focus",
    "payNow": "Pay Now via Razorpay",
    "payHint": "Pay Now notifies the Mentor automatically. No UTR required.",
    "attachPayId": "Attach Payment ID (optional)",
    "paymentHistory": "Payment & Session History",
    "personalWorkspace": "Personal workspace",
    "selectRecording": "Select a recording below to watch",
    "bookMore": "Book more hours",
    "chooseTrack": "Choose track",
    "programTopic": "Program / Topic",
    "packageLabel": "Package",
    "hour1": "1 Hour",
    "hours3": "3 Hours",
    "hours5": "5 Hours",
    "off5": "~5% off",
    "off10": "~10% off",
    "totalLabel": "Total",
    "payAfterHint": "After paying, Mentor is notified automatically. Payment ID is optional.",
    "share": "Share",
    "choosePath": "Choose your path",
    "choosePathSub": "Free modules inside · book paid 1:1 · recordings & doubt chat",
    "packaging": "Flexible Packaging",
    "packagingTag": "Free modules and paid 1-to-1 sessions",
    "packagingDesc": "Open free plant modules and calculators. Book paid 1:1 only when you need help on real plant problems (capacity, yield, metalliser, 5S, cost/sqm).",
    "packagingOpen": "Explore Packaging",
    "career": "Career & AI Guidance",
    "careerTag": "Paid 1-to-1 sessions",
    "careerDesc": "Gemini, Claude, Grok, ChatGPT, Excel+AI, freelancing, ITR, resume, personal finance and more — one-to-one.",
    "careerOpen": "Explore Career & AI",
    "logout": "Logout",
    "language": "Language",
    "english": "English",
    "hindi": "Hindi",
    "done": "Done",
    "closeApp": "Close Mentor app?",
    "runningInstalled": "Running as installed Mentor app.",
    "shareTitle": "Share App",
    "choosePlatform": "Choose platform",
    "cancel": "Cancel",
    "systemShare": "System share…",
    "viewAsStudent": "View as Student:",
    "selectStudent": "— Select student mobile —",
    "refreshList": "Refresh List",
    "login": "Login",
    "start": "Start free modules",
    "twoTracks": "Two value tracks",
    "pack": "Flexible Packaging",
    "how": "How booking works",
    "free": "Free modules",
    "ready": "Ready for a focused hour?",
    "go": "Go to Mentor app"
  },
  "hi": {
    "loginNewStudent": "पहली बार आए हैं? छात्र प्रोफ़ाइल बनाने के लिए अपना नंबर सत्यापित करें।",
    "studentSetupTitle": "अपनी प्रोफ़ाइल पूरी करें",
    "studentSetupSub": "मोबाइल सत्यापित हो गया है। आपके मेंटर आपको किस नाम से बुलाएँ?",
    "studentFullName": "पूरा नाम",
    "studentCompany": "कंपनी का नाम (वैकल्पिक)",
    "studentCompanyHint": "पढ़ाई कर रहे हैं या नौकरी ढूँढ रहे हैं? इसे खाली छोड़ सकते हैं।",
    "studentDeviceOption": "इस डिवाइस पर पासवर्ड या फ़िंगरप्रिंट सेट करें",
    "studentLoading": "मोबाइल सत्यापित हो गया है। प्रोफ़ाइल की जाँच हो रही है…",
    "studentSave": "सेव करके आगे बढ़ें",
    "studentRetry": "फिर कोशिश करें",
    "studentLater": "प्रोफ़ाइल बाद में पूरी करें",
    "studentNameRequired": "अपना पूरा नाम लिखें।",
    "studentSaving": "आपकी प्रोफ़ाइल सेव हो रही है…",
    "studentLoadFailed": "आपका मोबाइल सत्यापित है। प्रोफ़ाइल लोड नहीं हुई। इंटरनेट कनेक्शन जाँचकर फिर कोशिश करें।",
    "studentSaveFailed": "प्रोफ़ाइल सेव होने की पुष्टि नहीं हुई। इंटरनेट कनेक्शन जाँचकर फिर कोशिश करें।",
    "appSubtitle": "एक-से-एक मार्गदर्शन",
    "payments": "भुगतान",
    "playStore": "Play Store · Android",
    "ios": "iPhone / iPad",
    "windows": "Windows / Desktop",
    "loginTitle": "मोबाइल OTP से लॉगिन",
    "welcomeBack": "वापस स्वागत है",
    "rememberDevice": "इस डिवाइस को याद रखें",
    "sessionUnlocked": "सत्र अनलॉक — अब अपना टॉपिक खोल सकते हैं",
    "loginSub": "जारी रखने के लिए मोबाइल नंबर डालें",
    "mobileLabel": "10 अंकों का मोबाइल नंबर",
    "sendOtp": "OTP भेजें",
    "continueBtn": "आगे बढ़ें",
    "otpTitle": "OTP डालें",
    "otpSub": "OTP आपके मोबाइल पर भेजा गया",
    "verifyOtp": "OTP सत्यापित करें",
    "installApp": "Mentor ऐप इंस्टॉल करें",
    "shareApp": "Mentor ऐप साझा करें",
    "installHint": "होम स्क्रीन के लिए इंस्टॉल करें · बाद में OTP लॉगिन",
    "addNameTitle": "अपना नाम जोड़ें",
    "addNameBody": "हेडर पर मोबाइल की जगह आपका नाम दिखेगा।",
    "addNameBtn": "नाम जोड़ें",
    "addNameLater": "बाद में",
    "freeBadge": "मुफ़्त",
    "paidBadge": "पेड 1:1",
    "openModule": "मॉड्यूल खोलें",
    "openCalculator": "कैलकुलेटर खोलें",
    "completed": "पूर्ण",
    "markComplete": "पूर्ण चिह्नित करें",
    "certificate": "प्रमाणपत्र",
    "payPending": "समीक्षा में",
    "payApproved": "स्वीकृत",
    "payRejected": "अस्वीकृत",
    "payNextPending": "मेंटर जल्द पुष्टि करेंगे",
    "payNextApproved": "टॉपिक अनलॉक",
    "loadingPayments": "भुगतान लोड हो रहे हैं…",
    "noPayments": "अभी कोई भुगतान नहीं",
    "privacy": "गोपनीयता",
    "playSoon": "Play Store (जल्द)",
    "signedIn": "साइन इन",
    "bookPaid": "पेड 1:1 बुक करें",
    "starterModule": "मुफ़्त स्टार्टर मॉड्यूल",
    "offlineRetry": "आप ऑफ़लाइन लगते हैं। पुनः प्रयास करें।",
    "myOwnView": "— मेरा अपना व्यू (Mentor) —",
    "loadingStudents": "विद्यार्थी लोड हो रहे हैं…",
    "backToPaths": "पथ पर वापस",
    "recordings": "रिकॉर्डिंग",
    "noRecordings": "अभी कोई रिकॉर्डिंग नहीं। क्रम: घंटे बुक करें → भुगतान → मेंटर स्वीकृति → सत्र → फिर रिकॉर्डिंग यहाँ।",
    "noMessages": "अभी कोई संदेश नहीं। अभ्यास लिखें या डाउट पूछें।",
    "sessionChecklist": "सत्र चेकलिस्ट",
    "chatPlaceholder": "प्रगति लिखें, डाउट पूछें…",
    "sendChat": "भेजें",
    "recordingAdded": "रिकॉर्डिंग जोड़ी गई",
    "bookingTitle": "1:1 सत्र बुक करें",
    "hoursLabel": "घंटे",
    "slotLabel": "पसंदीदा स्लॉट",
    "topicFocus": "टॉपिक फोकस",
    "payNow": "Razorpay से अभी भुगतान करें",
    "payHint": "भुगतान से मेंटर को सूचना मिलती है। UTR ज़रूरी नहीं।",
    "attachPayId": "Payment ID जोड़ें (वैकल्पिक)",
    "paymentHistory": "भुगतान और सत्र इतिहास",
    "personalWorkspace": "व्यक्तिगत वर्कस्पेस",
    "selectRecording": "देखने के लिए रिकॉर्डिंग चुनें",
    "bookMore": "और घंटे बुक करें",
    "chooseTrack": "ट्रैक चुनें",
    "programTopic": "प्रोग्राम / टॉपिक",
    "packageLabel": "पैकेज",
    "hour1": "1 घंटा",
    "hours3": "3 घंटे",
    "hours5": "5 घंटे",
    "off5": "~5% छूट",
    "off10": "~10% छूट",
    "totalLabel": "कुल",
    "payAfterHint": "भुगतान के बाद मेंटर को सूचना मिलती है। Payment ID वैकल्पिक है।",
    "share": "साझा करें",
    "choosePath": "अपना पथ चुनें",
    "choosePathSub": "अंदर मुफ़्त मॉड्यूल · पेड 1:1 बुक करें · रिकॉर्डिंग और डाउट चैट",
    "packaging": "फ्लेक्सिबल पैकेजिंग",
    "packagingTag": "निःशुल्क मॉड्यूल और सशुल्क एकल सत्र",
    "packagingDesc": "मुफ़्त प्लांट मॉड्यूल और कैलकुलेटर खोलें। असली प्लांट समस्या (कैपेसिटी, यील्ड, मेटलाइज़र, 5S, कॉस्ट/sqm) पर मदद चाहिए तब पेड 1:1 बुक करें।",
    "packagingOpen": "पैकेजिंग देखें",
    "career": "करियर और AI गाइडेंस",
    "careerTag": "सशुल्क एकल सत्र",
    "careerDesc": "Gemini, Claude, Grok, ChatGPT, Excel+AI, फ्रीलांसिंग, ITR, रिज़्यूमे, पर्सनल फाइनेंस आदि — एक-से-एक सत्र।",
    "careerOpen": "करियर और AI देखें",
    "logout": "लॉगआउट",
    "language": "भाषा",
    "english": "English",
    "hindi": "हिंदी",
    "done": "हो गया",
    "closeApp": "Mentor ऐप बंद करें?",
    "runningInstalled": "Mentor ऐप इंस्टॉल मोड में चल रहा है।",
    "shareTitle": "ऐप साझा करें",
    "choosePlatform": "प्लेटफ़ॉर्म चुनें",
    "cancel": "रद्द",
    "systemShare": "सिस्टम शेयर…",
    "viewAsStudent": "विद्यार्थी के रूप में देखें:",
    "selectStudent": "— विद्यार्थी मोबाइल चुनें —",
    "refreshList": "सूची ताज़ा करें",
    "login": "लॉगिन",
    "start": "मुफ़्त मॉड्यूल शुरू करें",
    "twoTracks": "दो वैल्यू ट्रैक",
    "pack": "फ्लेक्सिबल पैकेजिंग",
    "how": "बुकिंग कैसे होती है",
    "free": "मुफ़्त मॉड्यूल",
    "ready": "एक केंद्रित घंटे के लिए तैयार?",
    "go": "Mentor ऐप पर जाएँ"
  }
};
const language = () => window.MentorLocale?.language() || (document.documentElement.lang === 'hi' ? 'hi' : 'en');

MG.t = key => strings[language()][key] ?? strings.en[key] ?? key;
MG.L = (hi, en) => language() === 'hi' ? hi : en;
MG.PRIMARY_LANGS = ['en', 'hi'];

function render() {
  for (const el of document.querySelectorAll('[data-i18n]')) {
    const key = el.dataset.i18n;
    if (!key) continue;
    const value = MG.t(key);
    if (['INPUT','TEXTAREA'].includes(el.tagName)) el.placeholder = value;
    else if (el.textContent !== value) el.textContent = value;
  }
  for (const id of ['mentorLangBtn', 'mentorLandingLang']) {
    const button = document.getElementById(id);
    if (!button) continue;
    const label = button.querySelector('[data-lang-label]') || button;
    label.textContent = language() === 'hi' ? 'हिन्दी' : 'EN';
    button.setAttribute('aria-label', MG.L('भाषा बदलें', 'Change language'));
  }
}

MG.applyLang = function () {
  const current = language();
  if (document.documentElement.lang !== current) document.documentElement.lang = current;
  render();
};

MG.openLangPicker = () => {
  const active = document.getElementById('mentorLanguagePanel');
  if (active?.open) return;
  const dialog = document.createElement('dialog');
  dialog.id = 'mentorLanguagePanel';
  dialog.className = 'mentor-language-panel';
  const heading = document.createElement('h2');
  heading.id = 'mentorLanguageHeading';
  heading.textContent = MG.L('भाषा चुनें', 'Choose language');
  dialog.setAttribute('aria-labelledby',heading.id);
  const choices = document.createElement('div');
  choices.className = 'mentor-language-options';
  for (const [code,text] of [['en','English'],['hi','हिन्दी']]) {
    const choice = document.createElement('button');
    choice.type = 'button';
    choice.dataset.lang = code;
    choice.lang = code;
    choice.textContent = text;
    choice.setAttribute('aria-pressed', String(language() === code));
    choice.onclick = () => {
      window.MentorLocale?.setLanguage(code);
      MG.applyLang();
      dialog.close();
    };
    choices.append(choice);
  }
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = MG.L('बंद करें', 'Close');
  close.onclick = () => dialog.close();
  dialog.append(heading,choices,close);
  document.body.append(dialog);
  const opener = document.activeElement;
  dialog.addEventListener('close', () => {
    dialog.remove();
    if (opener?.isConnected) opener.focus();
  },{ once:true });
  dialog.showModal();
};
window.openMentorLangPicker = MG.openLangPicker;
window.mentorLandingToggleLang = () => window.MentorLocale?.setLanguage(language() === 'hi' ? 'en' : 'hi');
function startup() {
  const landing = document.getElementById('mentorLandingLang');
  if (landing) landing.onclick = window.mentorLandingToggleLang;
  const app = document.getElementById('mentorLangBtn');
  if (app) app.onclick = MG.openLangPicker;
  MG.applyLang();
}
document.addEventListener('mentor-language-changed',render);
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',startup,{once:true});
else startup();
})(window.MG = window.MG || {});
