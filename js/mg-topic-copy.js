(function (MG) {
'use strict';
const hold = new Set(['itr_tax','govt_schemes','personal_finance']);
const trackCopy = {
  pack_capacity: ['Packaging process', 'Capacity and bottleneck calculations', 'Bring approximate line speeds and shift hours. Work through what limits output and how to check the estimate.',
    'पैकेजिंग प्रक्रिया', 'क्षमता और बाधा की गणना', 'लाइन गति और शिफ्ट समय का अनुमान लाएँ। उत्पादन की सीमा पहचानें और गणना की जाँच करना सीखें।'],
  pack_yield: ['Packaging process', 'Yield and waste measurement', 'Bring a material balance or a sample yield report without company details. Identify losses and compare how to track them.',
    'पैकेजिंग प्रक्रिया', 'यील्ड और बर्बादी का मापन', 'कंपनी के विवरण के बिना सामग्री संतुलन या यील्ड रिपोर्ट का नमूना लाएँ। नुकसान पहचानें और उसे मापने के तरीके देखें।'],
  pack_metalliser: ['Packaging process', 'Metalliser operation and boat life', 'Discuss operating conditions, defects and measurement logs with a sample. Review what to observe before changing settings.',
    'पैकेजिंग प्रक्रिया', 'मेटलाइज़र संचालन और बोट लाइफ़', 'उदाहरण से संचालन, दोष और मापन रिकॉर्ड पर चर्चा करें। सेटिंग बदलने से पहले क्या देखना है, समझें।'],
  pack_5s_manpower: ['Packaging operations', '5S, staffing and shift planning', 'Bring an anonymized shift outline or a workstation example. Build a practice roster or review a 5S checklist.',
    'पैकेजिंग संचालन', '5S, स्टाफ़िंग और शिफ्ट योजना', 'पहचान-रहित शिफ्ट या कार्यस्थल का उदाहरण लाएँ। अभ्यास के लिए रोस्टर बनाएं या 5S सूची देखें।'],
  pack_cost_troubleshoot: ['Packaging operations', 'Cost per square metre and process troubleshooting', 'Bring the inputs for a sample material or cost calculation. Learn to check units, utilisation and likely causes of variation.',
    'पैकेजिंग संचालन', 'प्रति वर्ग मीटर लागत और प्रक्रिया की जाँच', 'सामग्री या लागत गणना का उदाहरण लाएँ। इकाइयों, उपयोग और बदलाव के संभावित कारणों की जाँच करें।'],
  ai_models: ['AI at work', 'Practical prompting with ChatGPT and other AI tools', 'Bring an everyday task without confidential content. Test prompts, compare answers and learn how to check them.',
    'काम में AI', 'ChatGPT और अन्य AI टूल के लिए उपयोगी प्रॉम्प्ट', 'गोपनीय जानकारी के बिना अपना रोज़ का कोई काम लाएँ। प्रॉम्प्ट आज़माएं, जवाबों की तुलना करें और उन्हें जाँचें।'],
  career_ai: ['AI at work', 'Workplace AI workflows', 'Bring a draft workflow or recurring admin task. Practise breaking it into steps and reviewing the AI output.',
    'काम में AI', 'कार्यस्थल के AI वर्कफ़्लो', 'कोई मौजूदा प्रक्रिया या बार-बार होने वाला काम लाएँ। चरणों में बाँटना और AI के जवाब जाँचना सीखें।'],
  excel_ai: ['Excel, PowerPoint and reporting', 'Excel, PowerPoint and reporting practice', 'Bring an anonymized spreadsheet, a slide outline or a reporting question. Practise a formula, a chart or a clearer slide with Mentor guidance.',
    'Excel, PowerPoint और रिपोर्टिंग', 'Excel, PowerPoint और रिपोर्टिंग का अभ्यास', 'पहचान-रहित शीट, स्लाइड की रूपरेखा या रिपोर्टिंग का सवाल लाएँ। फ़ॉर्मूला, चार्ट या स्पष्ट स्लाइड का अभ्यास करें।'],
  digital_marketing: ['Content and digital business', 'Digital marketing fundamentals', 'Bring an example audience and campaign goal. Work through channel choices, simple measurement and an experiment you can run yourself.',
    'कंटेंट और डिजिटल व्यवसाय', 'डिजिटल मार्केटिंग की बुनियाद', 'दर्शकों और लक्ष्य का उदाहरण लाएँ। चैनल, मापन और अपने स्तर पर करने योग्य प्रयोग समझें।'],
  video_ai: ['Content and digital business', 'AI-assisted video planning', 'Bring a video idea and intended audience. Practise a script outline, a shot list or how to review generated media.',
    'कंटेंट और डिजिटल व्यवसाय', 'AI की मदद से वीडियो योजना', 'वीडियो का विचार और दर्शक बताएं। स्क्रिप्ट, शॉट सूची या तैयार मीडिया जाँचने का अभ्यास करें।'],
  adsense_ai: ['Content and digital business', 'Monetization concepts for video and blogs', 'Review platform terms and common reporting concepts with a sample. Discuss effort, uncertainty and what you can measure.',
    'कंटेंट और डिजिटल व्यवसाय', 'वीडियो और ब्लॉग की मुद्रीकरण अवधारणाएँ', 'उदाहरण से प्लेटफ़ॉर्म नियम और रिपोर्टिंग समझें। मेहनत, अनिश्चितता और मापने योग्य बातों पर चर्चा करें।'],
  own_website: ['Content and digital business', 'Plan your own website', 'Bring your site goal and content outline. Practise structuring a page or compare tools you can use to build it yourself.',
    'कंटेंट और डिजिटल व्यवसाय', 'अपनी वेबसाइट की योजना', 'वेबसाइट का लक्ष्य और सामग्री की रूपरेखा लाएँ। पेज की संरचना बनाएं या अपने लिए उपयोगी टूल की तुलना करें।'],
  first_app: ['Computer and app skills', 'Plan and prototype a first app', 'Bring a simple app idea and one user journey. Work through requirements or sketch a small prototype as a learning exercise.',
    'कंप्यूटर और ऐप कौशल', 'पहले ऐप की योजना और प्रोटोटाइप', 'एक सरल ऐप का विचार और एक उपयोगकर्ता की ज़रूरत लाएँ। आवश्यकताएँ लिखें या अभ्यास के लिए छोटा प्रोटोटाइप बनाएं।'],
  freelancing: ['Career and interviews', 'Freelancing basics and portfolio practice', 'Bring a draft profile or two example projects. Practise describing your work, scoping an inquiry or preparing a sample proposal.',
    'करियर और इंटरव्यू', 'फ़्रीलांसिंग और पोर्टफ़ोलियो का अभ्यास', 'प्रोफ़ाइल का मसौदा या दो परियोजना उदाहरण लाएँ। अपना काम समझाने या नमूना प्रस्ताव बनाने का अभ्यास करें।'],
  local_customers: ['Content and digital business', 'Local business discovery and messaging', 'Bring an example listing or draft message. Learn how to present business information and choose practical ways to follow up.',
    'कंटेंट और डिजिटल व्यवसाय', 'स्थानीय व्यवसाय की खोज और संदेश', 'लिस्टिंग का उदाहरण या संदेश का मसौदा लाएँ। सही जानकारी दिखाना और आगे की बातचीत के तरीके सीखें।'],
  computer_fix: ['Computer and app skills', 'Computer troubleshooting basics', 'Bring an error message without private details. Practise identifying the symptoms and planning safe diagnostic steps.',
    'कंप्यूटर और ऐप कौशल', 'कंप्यूटर की समस्या पहचानने की बुनियाद', 'निजी जानकारी हटाकर त्रुटि संदेश लाएँ। लक्षण पहचानें और सुरक्षित जाँच की योजना बनाएं।'],
  resume_interview: ['Career and interviews', 'Résumé and interview preparation', 'Bring an anonymized résumé or a job description. Practise improving one section or answering a sample interview question.',
    'करियर और इंटरव्यू', 'रिज़्यूमे और इंटरव्यू की तैयारी', 'पहचान-रहित रिज़्यूमे या नौकरी का विवरण लाएँ। एक भाग सुधारें या नमूना सवाल का उत्तर देने का अभ्यास करें।']
};
const copy = (topic,index, fallback) => trackCopy[topic.id]?.[index + (window.MentorLocale?.language() === 'hi' ? 3 : 0)] || fallback;
MG.topicTitle = topic => copy(topic,1,topic.title);
MG.topicSummary = topic => copy(topic,2,topic.hook);
const packagingGroups = {
  pack_capacity:'Production calculations', pack_yield:'Production calculations',
  pack_metalliser:'Process knowledge', pack_5s_manpower:'Operational management',
  pack_cost_troubleshoot:'Costing and troubleshooting'
};
MG.topicGroup = topic => packagingGroups[topic.id]
  ? MG.launchText?.(packagingGroups[topic.id]) || packagingGroups[topic.id] : copy(topic,0,'');
MG.topicForNewBooking = id => !hold.has(id);
})(window.MG = window.MG || {});
