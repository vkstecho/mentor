(function(MG){
'use strict';
const lessons={
  excel_expert:{
    title:['Production yield in Excel','Excel में उत्पादन यील्ड'], meta:['Foundations · Operators, analysts and office teams · 20 minutes','बुनियादी स्तर · ऑपरेटर, विश्लेषक और कार्यालय टीमें · 20 मिनट'],
    objective:['Calculate weighted yield and build a shift PivotTable.','भारित यील्ड निकालें और शिफ़्ट की PivotTable बनाएँ।'],
    example:['A shift with 500 kg input and 450 kg accepted output has 90% yield. For several shifts, divide total good output by total input. Averaging percentages can mislead when shift inputs differ.','500 kg इनपुट और 450 kg अच्छे उत्पादन वाली शिफ़्ट की यील्ड 90% है। कई शिफ़्ट के लिए कुल अच्छा उत्पादन कुल इनपुट से भाग दें। अलग इनपुट होने पर प्रतिशत का साधारण औसत भ्रामक हो सकता है।'],
    prompt:['Enter the combined yield (%) to two decimal places. Edit the synthetic dataset to try another case.','संयुक्त यील्ड (%) दो दशमलव तक डालें। नया उदाहरण आज़माने के लिए अभ्यास डेटा बदलें।'], type:'yield'
  },
  timestudy:{
    title:['Measure a repeatable cycle','दोहराए जाने वाले चक्र का समय मापें'],meta:['Foundations · Operators and supervisors · 15 minutes','बुनियादी स्तर · ऑपरेटर और सुपरवाइज़र · 15 मिनट'],
    objective:['Estimate mean cycle time and theoretical hourly capacity.','औसत चक्र समय और सैद्धांतिक प्रति घंटा क्षमता निकालें।'],
    example:['For 20, 22, and 24 seconds, the average is 22 seconds. Theoretical cycles per hour are 3,600 ÷ 22, about 164. Real output also depends on interruptions and waste.','20, 22 और 24 सेकंड का औसत 22 सेकंड है। सैद्धांतिक क्षमता 3,600 ÷ 22 यानी लगभग 164 चक्र प्रति घंटा है। वास्तविक उत्पादन रुकावटों और नुकसान पर भी निर्भर करता है।'],
    prompt:['Enter the mean cycle time in seconds. You can time a safe desk task or edit the supplied observations.','औसत चक्र समय सेकंड में डालें। सुरक्षित डेस्क कार्य का समय मापें या दिए हुए आँकड़े बदलें।'],type:'time'
  },
  kpi:{
    title:['Read a production KPI dashboard','उत्पादन KPI डैशबोर्ड समझें'], meta:['Applied practice · Operations teams · 20 minutes','काम पर आधारित अभ्यास · संचालन टीमें · 20 मिनट'],
    objective:['Calculate Availability, Performance, Quality, and OEE and identify the weakest driver.','Availability, Performance, Quality और OEE निकालें और सबसे कम मान वाला घटक पहचानें।'],
    example:['Availability is run time divided by planned time. Performance compares ideal cycle time multiplied by total count with actual run time. Quality divides good count by total count. Multiply the three rates for OEE.','Availability में रन टाइम को नियोजित समय से भाग दें। Performance में आदर्श चक्र समय × कुल संख्या को वास्तविक रन टाइम से तुलना करें। Quality अच्छी संख्या ÷ कुल संख्या है। तीनों दरों का गुणनफल OEE है।'],
    prompt:['Adjust the sample and enter its OEE percentage to two decimal places.','अभ्यास डेटा बदलें और OEE प्रतिशत दो दशमलव तक लिखें।'],type:'kpi'
  },
  supskill:{
    title:['Write an accountable handover','स्पष्ट ज़िम्मेदारी वाला शिफ़्ट हैंडओवर लिखें'],meta:['Foundations · New supervisors · 12 minutes','बुनियादी स्तर · नए सुपरवाइज़र · 12 मिनट'],
    objective:['Communicate output, quality holds, and clear ownership of an open issue.','उत्पादन, गुणवत्ता होल्ड और खुले मुद्दे की स्पष्ट ज़िम्मेदारी बताएँ।'],
    example:['A shift ends with one lot on quality hold. State what is affected, where it is identified, the responsible role and when the next shift should check.','शिफ़्ट के अंत में एक लॉट गुणवत्ता होल्ड पर है। बताएं किस लॉट पर असर है, उसकी पहचान कहाँ है, ज़िम्मेदार भूमिका कौन सी है और अगली शिफ़्ट कब जाँच करे।'],
    prompt:['Which handover gives the next team a clear next action?','कौन सा हैंडओवर अगली टीम को स्पष्ट अगला कदम देता है?'],
    options:[['Release it so the next team can meet its target.','लक्ष्य पूरा करने के लिए लॉट जारी कर दें।'],['Record the hold, flag the batch and assign an owner to check the disposition.','होल्ड दर्ज करें, बैच चिन्हित करें और निर्णय जाँचने के लिए ज़िम्मेदार व्यक्ति तय करें।'],['Mention the issue verbally and leave the log blank.','मौखिक रूप से बताकर लॉग खाली छोड़ दें।']],
    correct:1,reason:['The next shift can verify the hold and follow up with its assigned owner.','अगली शिफ़्ट होल्ड जाँच सकती है और तय ज़िम्मेदार व्यक्ति से संपर्क कर सकती है।']
  },
  met_train:{
    title:['Read a metallising process observation','मेटलाइज़िंग प्रक्रिया का अवलोकन समझें'],meta:['Applied practice · Packaging teams · 15 minutes','काम पर आधारित अभ्यास · पैकेजिंग टीमें · 15 मिनट'],
    objective:['Separate verifiable observations from possible causes.','सत्यापित अवलोकन और संभावित कारण अलग करें।'],
    example:['Map the example as preparation, vacuum, deposition, and quality inspection. A low optical-density reading is an observation. An equipment diagnosis requires site procedures, controlled checks, and a qualified supervisor.','उदाहरण को तैयारी, वैक्यूम, डिपॉज़िशन और गुणवत्ता जाँच में बाँटें। ऑप्टिकल डेंसिटी कम होना एक अवलोकन है। उपकरण का निदान करने के लिए साइट की प्रक्रिया, नियंत्रित जाँच और योग्य सुपरवाइज़र चाहिए।'],
    diagram:[['Preparation','तैयारी'],['Vacuum','वैक्यूम'],['Deposition','डिपॉज़िशन'],['Inspect','जाँच']],
    prompt:['What is the appropriate first classroom-level response when an example shows lower optical density?','अभ्यास उदाहरण में ऑप्टिकल डेंसिटी कम दिखे तो पहला उचित कदम क्या है?'],
    options:[['Document the observed readings and raise them with the qualified process lead.','दिखे हुए मान दर्ज करें और योग्य प्रक्रिया प्रमुख को बताएं।'],['Assume the material is the cause.','मान लें कि कारण सामग्री ही है।'],['Report that the issue is resolved.','बताएं कि समस्या हल हो गई है।']],correct:0,
    reason:['An observation can be confirmed and escalated. An unverified cause or attempted machine change is a different decision.','अवलोकन की पुष्टि करके उसे आगे भेजा जा सकता है। बिना पुष्टि का कारण या मशीन बदलाव अलग निर्णय है।']
  },
  met_cost:{
    title:['Check conversion cost per kilogram','प्रति किलोग्राम रूपांतरण लागत जाँचें'],meta:['Applied practice · Packaging and costing teams · 15 minutes','काम पर आधारित अभ्यास · पैकेजिंग और लागत टीमें · 15 मिनट'],
    objective:['Use a consistent output denominator to assess a conversion-cost estimate.','रूपांतरण लागत का अनुमान लगाने के लिए आउटपुट की एक समान इकाई इस्तेमाल करें।'],
    example:['The synthetic example spends ₹4,400 on inputs and operating items. Divide that total by the equivalent good output, using the same output definition in each comparison. Open the existing Met Cost Pro calculator to explore the full equivalent-output method.','अभ्यास उदाहरण में सामग्री और संचालन मदों पर ₹4,400 खर्च हुए। कुल लागत को समतुल्य अच्छे उत्पादन से भाग दें। हर तुलना में आउटपुट की एक ही परिभाषा रखें। पूरी पद्धति के लिए Met Cost Pro कैलकुलेटर खोलें।'],
    diagram:[['Input components','इनपुट की मदें'],['Equivalent output','समतुल्य उत्पादन'],['Cost per kg','प्रति kg लागत']],
    prompt:['Enter the conversion cost per kilogram for the current sample.','मौजूदा उदाहरण की प्रति किलोग्राम रूपांतरण लागत डालें।'],type:'cost'
  },
  mr_skill:{
    title:['Explain a production gap clearly','उत्पादन का अंतर स्पष्ट करें'],meta:['Applied practice · Supervisors and reviewers · 13 minutes','काम पर आधारित अभ्यास · सुपरवाइज़र और समीक्षक · 13 मिनट'],
    objective:['Structure a short review around evidence, gap, and action.','कम शब्दों में प्रमाण, अंतर और अगला कदम देकर समीक्षा तैयार करें।'],
    example:['Plan 100 rolls, actual 94. The gap is six rolls. An example next action is to have the shift lead confirm logged downtime before the review.','लक्ष्य 100 रोल है, उत्पादन 94। अंतर छह रोल है। अगला कदम हो सकता है कि शिफ़्ट प्रमुख समीक्षा से पहले दर्ज डाउनटाइम की पुष्टि करें।'],
    diagram:[['Result','परिणाम'],['Gap','अंतर'],['Verification','पुष्टि'],['Owner and date','ज़िम्मेदार व्यक्ति और तारीख']],
    prompt:['Which update supports a decision?','कौन सी जानकारी निर्णय में मदद करती है?'],
    options:[['Output looked good this month.','इस महीने उत्पादन अच्छा लगा।'],['The team should work harder.','टीम को और मेहनत करनी चाहिए।'],['94 of 100 rolls, six below plan. Shift lead to verify downtime before the review.','100 में से 94 रोल, लक्ष्य से छह कम। शिफ़्ट प्रमुख समीक्षा से पहले डाउनटाइम जाँचें।']],correct:2,
    reason:['The board can see the gap and who will verify a possible driver.','समीक्षा टीम अंतर देख सकती है और जान सकती है कि संभावित कारण की पुष्टि कौन करेगा।']
  },
  'practice-ai':{
    title:['Compare two AI prompts','दो AI प्रॉम्प्ट की तुलना करें'],meta:['Foundations · Students and working professionals · 12 minutes','बुनियादी स्तर · छात्र और कामकाजी पेशेवर · 12 मिनट'],
    objective:['Write a prompt with a goal, a public input, and a verifiable output.','लक्ष्य, सार्वजनिक इनपुट और जाँचे जा सकने वाले आउटपुट वाला प्रॉम्प्ट लिखें।'],
    example:['Compare “summarise this” with “summarise the following public paragraph in three bullets for a new colleague. Use only facts in the paragraph.” Check each bullet against the paragraph.','“इसका सार बनाएं” की तुलना “इस सार्वजनिक अनुच्छेद को नए सहकर्मी के लिए तीन बिंदुओं में संक्षेप करें। केवल अनुच्छेद के तथ्य इस्तेमाल करें।” से करें। हर बिंदु स्रोत से जाँचें।'],
    draft:['Draft your improved prompt using a public example.','सार्वजनिक उदाहरण से अपना बेहतर प्रॉम्प्ट लिखें।'],
    prompt:['How should you verify an AI-written summary?','AI की बनाई समरी कैसे जाँचेंगे?'],
    options:[['Compare each claim against the source paragraph.','हर दावे को मूल अनुच्छेद से मिलाएँ।'],['Accept it if its writing sounds confident.','आत्मविश्वास वाला लेखन देखकर उसे सही मान लें।'],['Ask to make it longer.','उसे और लंबा करने को कहें।']],correct:0,
    reason:['Verification connects the output to evidence and catches added claims.','सत्यापन आउटपुट को प्रमाण से जोड़ता है और जोड़े गए दावे पकड़ता है।']
  },
  'practice-career':{
    title:['Improve a résumé example','रिज़्यूमे के उदाहरण को सुधारें'],meta:['Foundations · Students and job seekers · 12 minutes','बुनियादी स्तर · छात्र और नौकरी खोजने वाले · 12 मिनट'],
    objective:['Write a bullet with an action, context, and an honest result.','काम, संदर्भ और ईमानदार परिणाम के साथ एक रिज़्यूमे बिंदु लिखें।'],
    example:['Original synthetic example. “Helped with reports” becomes “Prepared a weekly summary from three source sheets and checked the totals with the team lead before circulation.”','एक अभ्यास उदाहरण। “रिपोर्ट में मदद की” को “तीन स्रोत शीट से साप्ताहिक सार तैयार किया और साझा करने से पहले टीम प्रमुख के साथ कुल जाँचे” में बदलें।'],
    draft:['Write a sample bullet you could explain in an interview.','ऐसा अभ्यास बिंदु लिखें जिसे इंटरव्यू में समझा सकें।'],
    prompt:['Which supporting result belongs in a résumé?','कौन सा परिणाम रिज़्यूमे में होना चाहिए?'],
    options:[['Any impressive percentage.','कोई भी प्रभावशाली प्रतिशत।'],['A specific result you can substantiate.','ऐसा स्पष्ट परिणाम जिसका आधार बता सकें।'],['A colleague’s work without attribution.','सहकर्मी के काम का श्रेय खुद लें।']],correct:1,
    reason:['A substantiated result is useful and easier to explain in a real interview.','आधार वाला परिणाम उपयोगी है और वास्तविक इंटरव्यू में समझाना आसान होता है।']
  },
  'practice-digital':{
    title:['Plan a useful first page','उपयोगी पहला वेब पेज बनाएँ'],meta:['Foundations · First-time builders · 10 minutes','बुनियादी स्तर · पहली बार बनाने वाले · 10 मिनट'],
    objective:['Choose one audience, one useful action, and supporting details.','एक पाठक समूह, एक उपयोगी क्रिया और उसकी ज़रूरी जानकारी चुनें।'],
    example:['For a sample workshop, give the outcome, date, and a clear enquiry action. A reader should understand the offer without guessing.','अभ्यास वर्कशॉप के लिए परिणाम, तारीख और सवाल पूछने का स्पष्ट रास्ता दें। पाठक को बिना अनुमान के ऑफ़र समझ आना चाहिए।'],
    draft:['Draft a heading and one main action.','एक शीर्षक और एक मुख्य क्रिया लिखें।'],
    prompt:['What belongs near the top of the page?','पेज के ऊपर कौन सी जानकारी होनी चाहिए?'],
    options:[['A long list of menus.','मेनू की लंबी सूची।'],['An unrelated promotion.','असंबंधित प्रचार।'],['The outcome and next action.','परिणाम और अगला कदम।']],correct:2,
    reason:['A clear outcome and action give the reader a reason to continue.','स्पष्ट परिणाम और कार्रवाई पाठक को आगे बढ़ने का कारण देती हैं।']
  },
  'practice-content':{
    title:['Plan a short learning video','सीखने का छोटा वीडियो प्लान करें'],meta:['Foundations · New education creators · 10 minutes','बुनियादी स्तर · नए शिक्षण निर्माता · 10 मिनट'],
    objective:['Outline one example and an activity for the viewer.','दर्शक के लिए एक उदाहरण और एक अभ्यास की रूपरेखा बनाएँ।'],
    example:['Open with a question. Demonstrate one concrete example. End by asking the viewer to try it with a different input.','शुरुआत एक सवाल से करें। एक ठोस उदाहरण दिखाएँ। आखिर में दर्शक से दूसरे इनपुट के साथ वही अभ्यास करने को कहें।'],
    draft:['Sketch your opening question, example and activity.','अपना शुरुआती सवाल, उदाहरण और अभ्यास लिखें।'],
    prompt:['Which ending best supports learning?','कौन सा अंत सीखने में सबसे ज़्यादा मदद करता है?'],
    options:[['A short exercise using the same idea in a new example.','उसी विचार पर नए उदाहरण वाला छोटा अभ्यास।'],['Repeat the introduction without an example.','उदाहरण के बिना परिचय दोहराएँ।'],['Add unrelated technical terms.','असंबंधित तकनीकी शब्द जोड़ें।']],correct:0,
    reason:['A new example asks the learner to apply the idea independently.','नया उदाहरण सीखने वाले को विचार खुद लागू करने का मौका देता है।']
  }
};
const ui={
  objective:['Learning objective','सीखने का लक्ष्य'],worked:['Worked example','हल किया हुआ उदाहरण'],activity:['Interactive practice','इंटरैक्टिव अभ्यास'],
  check:['Check my answer','मेरा जवाब जाँचें'],correct:['Correct.','सही।'],incorrect:['Review the example and try again.','उदाहरण पढ़ें और फिर कोशिश करें।'],
  save:['Save completion','पूरा होना सहेजें'],saved:['Activity complete','अभ्यास पूरा'],invalid:['Enter valid positive values and an answer.','मान्य धनात्मक मान और जवाब डालें।'],
  missing:['Add your original draft, then choose an answer.','अपना मसौदा लिखें, फिर एक जवाब चुनें।'],
  signIn:['Open learning workspace to save progress','प्रगति सहेजने के लिए शिक्षण कार्यक्षेत्र खोलें'],
  help:['Get one-to-one mentoring','एकल मार्गदर्शन लें'],download:['Download the Excel practice workbook','Excel अभ्यास वर्कबुक डाउनलोड करें'],
  pivot:['In Excel, select the sample range and use Insert → PivotTable. Put Machine and Shift in Rows. Put Input kg and Good kg in Values as sums. Calculate yield from the two sums.','Excel में अभ्यास रेंज चुनकर Insert → PivotTable खोलें। Machine और Shift को Rows में रखें। Input kg और Good kg को Values में Sum के रूप में रखें। दोनों कुल से यील्ड निकालें।'],
  start:['Start stopwatch','स्टॉपवॉच चालू करें'],stop:['Stop and add observation','रोकें और अवलोकन जोड़ें'],
  add:['Add observation','अवलोकन जोड़ें'],result:['Result','परिणाम'],answer:['Your answer','आपका जवाब'],
  facts:['Correct result','सही परिणाम'],modules:['Mentor learning resources','मेंटर शिक्षण संसाधन']
};
const language=()=>document.documentElement.lang==='hi' || window.MentorLocale?.language()==='hi' ? 1 : 0;
const tr=x=>Array.isArray(x)?x[language()]:ui[x]?.[language()] || x;
const el=(tag,s,cls)=>{const n=document.createElement(tag);if(s)n.textContent=tr(s);if(cls)n.className=cls;return n;};
const button=(label,action)=>{
  const control=el('button',label,'mil-button');control.type='button';control.addEventListener('click',action);return control;
};
const input=(host,label,value,min=0,step='any')=>{
  const box=el('label',label,'mil-input'), n=el('input');
  n.type='number';n.min=min;n.step=step;n.required=true;n.value=value;box.append(n);host.append(box);return n;
};
const valid=(n,min=0)=>n.value!=='' && Number.isFinite(n.valueAsNumber) && n.valueAsNumber>=min;
const display=n=>Number(n.toFixed(2)).toString();
const excelRows=[
  ['Line A','Morning',500,450],['Line A','Evening',300,276],['Line B','Morning',600,528],['Line B','Evening',400,366],['Line B','Night',200,180]
];

function numeric(form,type) {
  const host=el('div',null,'mil-grid'), summary=el('div',null,'mil-metrics');
  form.append(host,summary);
  let compute;
  if(type==='yield') {
    const inputs=excelRows.map(([line,shift,all,good])=>{
      const row=el('fieldset'); row.append(el('legend',line+' · '+shift));
      const a=input(row,['Input kg','इनपुट kg'],all,0.01), g=input(row,['Good kg','अच्छा उत्पादन kg'],good);
      host.append(row);return [a,g];
    });
    const resource=el('a','download','mil-button');resource.href='/assets/mentor-excel-practice.xlsx';resource.download='Mentor-Excel-Practice.xlsx';
    form.append(el('p','pivot'),resource);
    compute=()=>inputs.every(([a,g])=>valid(a,.01) && valid(g) && g.valueAsNumber<=a.valueAsNumber) ?
      inputs.reduce((n,[,g])=>n+g.valueAsNumber,0)/inputs.reduce((n,[a])=>n+a.valueAsNumber,0)*100 : null;
  } else if(type==='time') {
    const list=[];
    const add=value=>{if(list.length<20){list.push(input(host,[`Observation ${list.length+1} (s)`,`अवलोकन ${list.length+1} (सेकंड)`],value,.01));update();}};
    let began=null;
    const tool=el('div',null,'mil-tools');
    const stopwatch=button('start',()=>{
      if(began===null){began=performance.now();stopwatch.textContent=tr('stop');}
      else {add(Math.max(.01,Math.round((performance.now()-began)/10)/100));began=null;stopwatch.textContent=tr('start');}
    });
    tool.append(stopwatch,button('add',()=>add('')));
    form.append(tool);
    compute=()=>list.length>0 && list.every(x=>valid(x,.01)) ? list.reduce((a,b)=>a+b.valueAsNumber,0)/list.length : null;
    [20,22,24].forEach(add);
  } else if(type==='kpi') {
    const run=[[['Planned minutes','नियोजित मिनट'],480],[['Run minutes','रन मिनट'],420],[['Ideal cycle (seconds)','आदर्श चक्र (सेकंड)'],.9],
      [['Total count','कुल संख्या'],24000],[['Good count','अच्छी संख्या'],23700]].map(([l,v],i)=>input(host,l,v,i===4?0:.01));
    compute=()=>{
      if(!run.every((n,i)=>valid(n,i===4?0:.01))) return null;
      const [plan,actual,cycle,count,good]=run.map(n=>n.valueAsNumber);
      const performance=cycle*count/(actual*60);
      if(actual>plan || good>count || performance>1) return null;
      const stats=[actual/plan,performance,good/count];
      return {result:stats.reduce((x,y)=>x*y,100),stats};
    };
  } else {
    const amount=input(host,['Conversion cost (INR)','रूपांतरण लागत (INR)'],4400);
    const weight=input(host,['Equivalent output (kg)','समतुल्य उत्पादन (kg)'],800,.01);
    compute=()=>valid(amount) && valid(weight,.01) ? amount.valueAsNumber/weight.valueAsNumber : null;
  }
  function update() {
    if(type!=='kpi') return;
    const chart=compute();
    summary.replaceChildren();
    if(!chart) { summary.append(el('p','invalid')); return; }
    [['Availability','उपलब्धता'],['Performance','प्रदर्शन'],['Quality','गुणवत्ता']].forEach((key,i)=>{
      const row=el('div',null,'mil-meter'), bar=el('meter');bar.min=0;bar.max=100;bar.value=chart.stats[i]*100;
      bar.setAttribute('aria-label',tr(key));row.append(el('strong',key),bar,el('span',display(bar.value)+'%'));summary.append(row);
    });
  }
  form.addEventListener('input',update);update();
  const answer=input(form,ui.answer,'');
  return {
    check:()=>{
      const expected=compute(), value=expected?.result ?? expected;
      if(value==null || !valid(answer)) return {pass:false,message:'invalid'};
      let explanation=tr('facts')+' · '+display(value)+(type==='kpi'||type==='yield'?'%':'');
      if(type==='time') explanation+=' · '+display(3600/value)+(language()?' चक्र प्रति घंटा':' cycles per hour');
      return {pass:Math.abs(value-answer.valueAsNumber)<=.011,message:explanation};
    }
  };
}

MG.interactiveLessonMeta=id=>lessons[id] ? tr(lessons[id].meta) : '';
MG.renderInteractiveLesson=(host,id,{finish,completed,standalone}={})=>{
  const lesson=lessons[id];if(!lesson || !host) return false;
  host.replaceChildren();
  host.classList.add('mil-lesson');
  if (standalone) host.append(el('h2',lesson.title));
  host.append(el('p',lesson.meta,'mil-meta'),el('h3','objective'),el('p',lesson.objective),el('h3','worked'),el('p',lesson.example));
  if(lesson.diagram) {
    const diagram=el('ol',null,'mil-diagram');
    for(const step of lesson.diagram) diagram.append(el('li',step));
    host.append(diagram);
  }
  const form=el('form',null,'mil-form');
  form.append(el('h3','activity'),el('p',lesson.prompt));
  let check;
  if(lesson.type) check=numeric(form,lesson.type).check;
  else {
    let draft;
    if(lesson.draft) {
      const control=el('label',lesson.draft,'mil-input');draft=el('textarea');
      draft.maxLength=1000;control.append(draft);form.append(control);
    }
    const group=el('fieldset');group.append(el('legend','answer'));
    lesson.options.forEach((label,i)=>{
      const option=el('label',null,'mil-choice'), radio=el('input');
      radio.type='radio';radio.name='knowledge';radio.value=i;radio.required=true;
      option.append(radio,el('span',label));group.append(option);
    });
    form.append(group);
    check=()=>draft && draft.value.trim().length<10 ? {pass:false,message:'missing'} :
      {pass:Number(form.querySelector('input:checked')?.value)===lesson.correct,message:lesson.reason};
  }
  const submit=el('button','check','mil-button');submit.type='submit';
  const status=el('p',null,'mil-result');status.setAttribute('role','status');
  const actions=el('div',null,'mil-tools');actions.append(submit);
  let passed=false, save;
  if(finish && !completed) {
    save=button('save',async()=>{if(!passed)return;save.disabled=true;try{await finish();}finally{if(save.isConnected)save.disabled=!passed;}});
    save.disabled=true;actions.append(save);
  }
  form.addEventListener('input',()=>{passed=false;if(save)save.disabled=true;status.textContent='';});
  form.addEventListener('submit',event=>{
    event.preventDefault();
    const r=check();passed=r.pass;
    if(save)save.disabled=!passed;
    status.replaceChildren(el('strong',r.pass?'correct':'incorrect'),document.createTextNode(' '+tr(r.message)));
  });
  form.append(actions,status);host.append(form);
  if(standalone) {
    const link=el('a','signIn','mil-button');
    link.href='/mentor.html?view=lesson&lesson='+encodeURIComponent(id);
    const booking=el('a','help','mil-button');booking.href='/mentor.html?view=book&track='+ (id==='excel_expert'?'career_ai':'packaging');
    const options=el('div',null,'mil-tools');options.append(link);
    if (!host.hasAttribute('data-guidance-below')) options.append(booking);
    host.append(options);
  }
  return true;
};
function standalone() {
  for(const host of document.querySelectorAll('[data-mentor-practice]')) MG.renderInteractiveLesson(host,host.dataset.mentorPractice,{standalone:true});
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',standalone,{once:true});
else standalone();
document.addEventListener('mentor-language-changed',standalone);
new MutationObserver(standalone).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})(window.MG=window.MG || {});
