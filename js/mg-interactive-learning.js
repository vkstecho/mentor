// The practice studio runs locally. Only the existing completion action can write to Mentor.
(function(MG){
'use strict';
const names={excel_expert:'Excel Expert',supskill:'SupSkill',timestudy:'Time Study',met_train:'Met Train Pro',mr_skill:'MR Skill',kpi:'KPI Dashboard',met_cost:'Met Cost Pro'};
const levels=['Beginner|शुरुआती','Intermediate|मध्यम','Advanced|उन्नत'];
const hi=()=>document.documentElement.lang==='hi';
function t(s){const a=String(s).split('|');return (hi()?a[1]:a[0])||a[0];}
const round=(x,d=2)=>Math.round((x+Number.EPSILON*Math.max(1,Math.abs(x)))*10**d)/10**d;
const fmt=(x,d=2)=>round(x,d).toFixed(d);
const qty=(name,value,min=0,whole=false)=>({name,value,min,whole});
const task=(title,concept,example,fields,question,unit,solve,hint,steps,more={})=>({title,concept,example,fields,question,unit,solve,hint,steps,digits:2,...more});
const choice=(title,concept,example,question,options,correct,hint,reason,extra={})=>({title,concept,example,question,options,correct,hint,reason,...extra});
const count=(label,n)=>qty(label,n,1,true);
const inputKg='Input (kg)|इनपुट (kg)',goodKg='Good output (kg)|अच्छा उत्पादन (kg)',plan='Plan|लक्ष्य',actual='Actual|वास्तविक',positive=.01;
const part=(a,b)=>a/b*100;
const shifts=['A · Morning|A · सुबह','A · Evening|A · शाम','B · Morning|B · सुबह','B · Evening|B · शाम','B · Night|B · रात'];
const source=[[500,450],[300,276],[600,528],[400,366],[200,180]];
const pairFields=()=>source.flatMap(([a,b],i)=>[qty(shifts[i],a,positive),qty(goodKg,b)]);
const pairsOk=v=>v.every((x,i)=>i%2===0||x<=v[i-1]);
const sum=(arr,i)=>arr.reduce((s,x,k)=>k%2===i?s+x:s,0);
const excel=[
 task('Calculate shift yield|शिफ़्ट की यील्ड निकालें','Divide good output by input. Format the ratio as a percentage in Excel.|अच्छे उत्पादन को इनपुट से भाग दें। Excel में प्रतिशत फ़ॉर्मैट चुनें।','240 good kg from 300 kg gives 80%.|300 kg में से 240 kg अच्छा उत्पादन यानी 80%।',[qty(inputKg,650,positive),qty(goodKg,598)],'What is the good yield?|अच्छे उत्पादन की यील्ड कितनी है?','%',([a,b])=>part(b,a),'In the workbook, column C is input and D is good output.|वर्कबुक में C इनपुट है और D अच्छा उत्पादन है।',([a,b])=>'=D2/C2  ·  '+b+' ÷ '+a+' × 100',{valid:pairsOk}),
 choice('Protect a formula|फ़ॉर्मूला सुरक्षित बनाएँ','A shift with no input has no measurable yield. The report should show a blank.|बिना इनपुट वाली शिफ़्ट की यील्ड नहीं माप सकते। यह सेल खाली रखें।','IF(test, value if true, value if false) chooses one result.|IF में पहले शर्त, फिर सही और गलत होने पर मिलने वाले परिणाम लिखें।','C2 is input and D2 is good kg. Which formula leaves zero-input rows blank?|C2 इनपुट और D2 अच्छा उत्पादन है। शून्य इनपुट पर कौन सा फ़ॉर्मूला सेल खाली रखेगा?',['=D2/C2','=IF(C2=0,"",D2/C2)','=IF(D2=0,"",C2/D2)'],1,'Test the denominator before division.|भाग देने से पहले हर की जाँच करें।','Check C2 first. If it is zero, return empty text. Otherwise calculate D2/C2.|पहले C2 जाँचें। शून्य होने पर खाली टेक्स्ट दें, अन्यथा D2/C2 निकालें।'),
 task('Group shifts by machine|मशीन के अनुसार शिफ़्ट जोड़ें','Use the workbook’s Shift Data sheet. Select A1:D6, Insert → PivotTable, put Machine in Rows and sum Good kg in Values.|वर्कबुक की Shift Data शीट में A1:D6 चुनें। Insert → PivotTable में Machine को Rows में और Good kg को Values में Sum रखें।','Two accepted lots of 70 and 85 kg total 155 kg.|70 और 85 kg के दो स्वीकृत लॉट का कुल 155 kg है।',[],'What is the Line B subtotal in the supplied workbook?|दी गई वर्कबुक में Line B का कुल अच्छा उत्पादन कितना है?','kg',()=>1074,'Include all three shifts on Line B. You can also use SUMIF.|Line B की तीनों शिफ़्ट लें। SUMIF भी इस्तेमाल कर सकते हैं।',()=>'=SUMIF(A2:A6,"Line B",D2:D6) → 528 + 366 + 180',{table:true}),
 task('Find the rejection rate|रिजेक्शन दर निकालें','Compare rejected kg with all input kg, including the rejected portion.|रिजेक्ट हुए kg की तुलना कुल इनपुट से करें।','8 kg out of 400 kg is 2%.|400 में से 8 kg यानी 2%।',[qty(inputKg,1250,positive),qty(goodKg,1205)],'What percentage was rejected if all loss was rejection?|यदि सारा अंतर रिजेक्शन है तो कितने प्रतिशत रिजेक्ट हुआ?','%',([a,b])=>part(a-b,a),'Subtract good kg before dividing.|पहले अच्छे उत्पादन को कुल इनपुट से घटाएँ।',([a,b])=>'('+a+' − '+b+') ÷ '+a+' × 100',{valid:pairsOk}),
 task('Weight all five shifts|पाँच शिफ़्ट की भारित यील्ड','For unequal shifts, divide the totals. A simple average gives every shift the same weight.|अलग इनपुट वाली शिफ़्ट के लिए दोनों कुल का अनुपात लें। साधारण औसत में हर शिफ़्ट का भार एक जैसा होता है।','90/100 and 150/200 combine to 240/300 = 80%.|90/100 और 150/200 को मिलाने पर 240/300 = 80%।',pairFields(),'What is the combined yield?|कुल भारित यील्ड कितनी है?','%',v=>part(sum(v,1),sum(v,0)),'Use SUM for each column, then divide.|दोनों कॉलम अलग-अलग SUM करें, फिर भाग दें।',v=>'=SUM(D2:D6)/SUM(C2:C6) → '+sum(v,1)+' ÷ '+sum(v,0)+' × 100',{pairs:true,valid:pairsOk}),
 task('Close the yield gap|यील्ड का अंतर भरें','For a fixed input, multiply the target yield by total input and subtract current good kg.|तय इनपुट को लक्ष्य यील्ड से गुणा करके मौजूदा अच्छा उत्पादन घटाएँ।','For 100 kg at 85% target with 81 good kg, the gap is 4 kg.|100 kg इनपुट, 85% लक्ष्य और 81 kg अच्छे उत्पादन पर अंतर 4 kg है।',[qty(inputKg,2000,positive),qty(goodKg,1800),qty('Target (%)|लक्ष्य (%)',92)],'How many more good kg would meet the target? Enter zero if met.|लक्ष्य के लिए और कितने अच्छे kg चाहिए? लक्ष्य पूरा है तो शून्य डालें।','kg',([a,b,c])=>Math.max(0,a*c/100-b),'Use MAX to avoid a negative shortfall.|ऋणात्मक कमी से बचने के लिए MAX लगाएँ।',([a,b,c])=>'MAX(0, '+a+' × '+c+'% − '+b+')',{valid:([a,b,c])=>b<=a&&c<=100})
];
const total=a=>a.reduce((s,x)=>s+x,0),mean=a=>total(a)/a.length;
const time=[
 task('Time a repeatable task|दोहराए जाने वाले काम का समय','Use the stopwatch on a simple desk task or edit the sample readings. Each reading represents one cycle.|मेज़ पर किए जाने वाले सरल काम का समय लें या नमूना बदलें। एक रीडिंग एक चक्र है।','A 12 s and a 16 s cycle average 14 s.|12 और 16 सेकंड का औसत 14 सेकंड है।',[20,22,24].map(x=>qty('',x,positive)),'What is the mean cycle time?|औसत चक्र समय कितना है?','s',mean,'Divide the sum by the number of readings.|रीडिंग का योग उनकी संख्या से भाग दें।',a=>'('+a.join(' + ')+') ÷ '+a.length,{timer:true}),
 task('Estimate hourly capacity|प्रति घंटा क्षमता','Hourly capacity assumes uninterrupted work at a steady cycle time.|इस अनुमान में काम लगातार एक ही गति से चलता है।','A 60 s cycle gives 60 cycles per hour.|60 सेकंड में एक चक्र यानी 60 चक्र प्रति घंटा।',[qty('Mean seconds per cycle|प्रति चक्र औसत सेकंड',22,positive)],'Theoretical cycles per hour?|सैद्धांतिक रूप से एक घंटे में कितने चक्र होंगे?','cycles/h|चक्र/घंटा',([s])=>3600/s,'One hour has 3,600 seconds.|एक घंटे में 3,600 सेकंड होते हैं।',([s])=>'3,600 ÷ '+s),
 task('Adjust for pace|कार्य गति समायोजित करें','Normal time uses a supplied performance rating relative to 100%.|सामान्य समय के लिए 100% के सापेक्ष दी गई गति रेटिंग लें।','10 seconds rated 110% gives 11 seconds.|10 सेकंड और 110% रेटिंग पर 11 सेकंड।',[qty('Observed seconds|मापे गए सेकंड',24,positive),qty('Rating (%)|रेटिंग (%)',95,positive)],'Normal cycle time?|सामान्य चक्र समय कितना होगा?','s',([s,r])=>s*r/100,'Multiply by the rating as a ratio.|रेटिंग को अनुपात में बदलकर गुणा करें।',([s,r])=>s+' × '+r+' ÷ 100'),
 task('Apply a time allowance|समय भत्ता जोड़ें','Here allowance is a share of total standard time. This differs from an add-on to normal time.|इस उदाहरण में भत्ता कुल मानक समय का हिस्सा है। इसे सामान्य समय पर अलग से जोड़ने की विधि अलग है।','At 20% allowance, 8 normal seconds represent 80% of 10 seconds.|20% भत्ते में 8 सामान्य सेकंड, 10 सेकंड के 80% हैं।',[qty('Normal seconds|सामान्य सेकंड',22.8,positive),qty('Allowance (%)|भत्ता (%)',12)],'What is the standard time?|मानक समय कितना है?','s',([s,r])=>s/(1-r/100),'Divide by the fraction available for work.|उपलब्ध काम के अंश से भाग दें।',([s,r])=>s+' ÷ (1 − '+r+'/100)',{valid:v=>v[1]<100}),
 task('Find the bottleneck|बाधा पहचानें','Stations run in parallel on successive pieces. The slowest station sets steady throughput, one piece per cycle.|हर स्टेशन अलग पीस पर साथ काम करता है। सबसे धीमा स्टेशन स्थिर गति तय करता है।','With 10 s and 15 s stations, the steady interval is 15 s.|10 और 15 सेकंड के स्टेशनों में अंतराल 15 सेकंड है।',['A','B','C'].map((x,i)=>qty(x+' (s)',[16,25,20][i],positive)),'Steady output per hour?|स्थिर गति पर प्रति घंटा उत्पादन कितना है?','pcs/h|पीस/घंटा',v=>3600/Math.max(...v),'Use the maximum, not the sum.|सबसे बड़ा समय लें।',v=>'3,600 ÷ max('+v.join(', ')+')'),
 task('Plan a complete shift|पूरी शिफ़्ट की योजना','Subtract breaks once, convert minutes to seconds and count whole cycles only.|ब्रेक एक बार घटाएँ। मिनट से सेकंड बनाकर सिर्फ़ पूरे चक्र गिनें।','101 available seconds at 10 seconds per cycle allow 10 full cycles.|101 सेकंड में 10 सेकंड वाले 10 चक्र पूरे होते हैं।',[qty('Shift (min)|शिफ़्ट (मिनट)',480,positive),qty('Breaks (min)|ब्रेक (मिनट)',35),qty('Cycle (s)|चक्र (सेकंड)',28,positive)],'How many complete cycles fit?|कितने पूरे चक्र संभव हैं?','cycles|चक्र',([a,b,c])=>Math.floor((a-b)*60/c),'Round down after division.|भाग देने के बाद नीचे की पूर्ण संख्या लें।',([a,b,c])=>'⌊('+a+' − '+b+') × 60 ÷ '+c+'⌋',{digits:0,valid:v=>v[0]>=v[1]})
];
const rate=(title,concept,example,a,b,q,hint,more={})=>task(title,concept,example,[a,b],q,'%',([x,y])=>part(y,x),hint,([x,y])=>y+' ÷ '+x+' × 100',{valid:([x,y])=>y<=x,...more});
const planned=qty('Planned minutes|नियोजित मिनट',480,positive),run=qty('Run minutes|उत्पादन के मिनट',420,positive),ideal=qty('Ideal cycle (s)|आदर्श चक्र (सेकंड)',.9,positive),pieces=count('Total pieces|कुल पीस',24000),good=qty('Good pieces|अच्छे पीस',23700,0,true);
const kpi=[
 rate('Track availability|उपलब्धता मापें','Availability measures how much planned production time was spent running.|उपलब्धता बताती है कि नियोजित उत्पादन समय में मशीन कितनी देर चली।','45 minutes running out of 60 gives 75%.|60 में से 45 मिनट चलने पर 75%।',planned,run,'What is availability?|उपलब्धता कितनी है?','Divide run minutes by planned minutes.|चलने के मिनट को नियोजित मिनट से भाग दें।'),
 rate('Check quality|गुणवत्ता जाँचें','Quality is the share of all counted pieces that pass inspection.|कुल पीस में से जाँच में पास होने का प्रतिशत निकालें।','98 accepted out of 100 gives 98%.|100 में से 98 पास यानी 98%।',pieces,good,'What is the quality rate?|गुणवत्ता दर कितनी है?','Use the good count as numerator.|अंश में अच्छे पीस रखें।'),
 task('Compare cycle speeds|चक्र गति की तुलना','Performance compares the ideal time for all pieces with actual run time.|सभी पीस के आदर्श समय की तुलना वास्तविक रन टाइम से करें।','480 ideal seconds in a 600 s run gives 80%.|600 सेकंड में 480 आदर्श सेकंड यानी 80%।',[run,ideal,pieces],'What is performance?|प्रदर्शन कितना है?','%',([r,i,n])=>part(i*n,60*r),'Convert run time to seconds.|रन टाइम सेकंड में बदलें।',([r,i,n])=>i+' × '+n+' ÷ ('+r+' × 60) × 100',{valid:([r,i,n])=>i*n<=60*r}),
 choice('Read the loss pattern|नुकसान का पैटर्न पढ़ें','The smallest OEE factor has the largest relative gap to 100%.|OEE के सबसे छोटे घटक का 100% से अंतर सबसे अधिक है।','At 92%, 97% and 88%, the last factor has the largest gap.|92%, 97% और 88% में आखिरी का अंतर सबसे बड़ा है।','Availability 96%, performance 81%, quality 99%. Which factor has the largest gap?|उपलब्धता 96%, प्रदर्शन 81%, गुणवत्ता 99%। सबसे बड़ा अंतर कहाँ है?',['Quality|गुणवत्ता','Availability|उपलब्धता','Performance|प्रदर्शन'],2,'Compare each percentage with 100.|हर प्रतिशत को 100 से घटाएँ।','Performance has a 19 percentage-point gap. Investigate speed losses with recorded evidence.|प्रदर्शन में 19 प्रतिशत अंक का अंतर है। दर्ज आँकड़ों से गति का नुकसान जाँचें।'),
 task('Calculate shift OEE|शिफ़्ट का OEE निकालें','Multiply availability, performance and quality as ratios. Round only the final percentage.|उपलब्धता, प्रदर्शन और गुणवत्ता के अनुपात गुणा करें। सिर्फ़ अंतिम प्रतिशत को राउंड करें।','0.9 × 0.8 × 0.95 × 100 = 68.40%.|0.9 × 0.8 × 0.95 × 100 = 68.40%।',[planned,run,ideal,pieces,good],'What is the overall OEE?|कुल OEE कितना है?','%',([p,r,i,n,g])=>part(i*g,p*60),'Use full precision. The middle terms cancel, leaving ideal good time divided by planned time.|पूरी सटीकता रखें। सरल करने पर अच्छे उत्पादन का आदर्श समय ÷ नियोजित समय मिलता है।',([p,r,i,n,g])=>'('+r+'/'+p+') × ('+i+'×'+n+'/('+r+'×60)) × ('+g+'/'+n+') × 100',{meters:true,valid:([p,r,i,n,g])=>r<=p&&g<=n&&i*n<=r*60}),
 task('Combine unequal shifts|अलग अवधि की शिफ़्ट जोड़ें','Weight each OEE by planned minutes. Both shifts use the same reporting basis.|हर शिफ़्ट के OEE को उसके नियोजित मिनट के अनुसार भार दें। दोनों की गणना का आधार समान है।','One hour at 60% and two at 90% give 80% combined.|एक घंटा 60% और दो घंटे 90% पर कुल 80%।',[qty('A (min)',480,positive),qty('A OEE (%)',75),qty('B (min)',360,positive),qty('B OEE (%)',84)],'Combined OEE?|संयुक्त OEE कितना है?','%',([a,b,c,d])=>(a*b+c*d)/(a+c),'Sum the two weighted contributions before dividing.|पहले दोनों भारित योगदान जोड़ें।',([a,b,c,d])=>'('+a+'×'+b+' + '+c+'×'+d+') ÷ ('+a+' + '+c+')',{valid:([a,b,c,d])=>b<=100&&d<=100})
];
const amounts=qty('Conversion cost (₹)|रूपांतरण लागत (₹)',4400),eq=qty('Equivalent kg|समतुल्य kg',800,positive);
const costs=[
 task('Calculate conversion cost|रूपांतरण लागत निकालें','Use the same definition of equivalent output in every comparison.|हर तुलना में समतुल्य उत्पादन का आधार एक जैसा रखें।','₹600 for 100 equivalent kg costs ₹6/kg.|100 समतुल्य kg पर ₹600 का खर्च यानी ₹6/kg।',[amounts,eq],'Conversion cost per equivalent kg?|प्रति समतुल्य kg लागत कितनी है?','₹/kg',([c,w])=>c/w,'Divide total conversion cost by equivalent output.|कुल रूपांतरण लागत को समतुल्य उत्पादन से भाग दें।',([c,w])=>'₹'+c+' ÷ '+w+' kg'),
 task('Read the electricity bill|बिजली का बिल पढ़ें','Energy charge equals units used times tariff. Ignore fixed charges here.|इस उदाहरण में स्थिर शुल्क छोड़कर यूनिट और दर का गुणा करें।','50 kWh at ₹8 costs ₹400.|50 kWh का ₹8 की दर से खर्च ₹400 है।',[qty('Energy (kWh)|ऊर्जा (kWh)',380),qty('Tariff (₹/kWh)|दर (₹/kWh)',7.5)],'What is the energy charge?|ऊर्जा शुल्क कितना है?','₹',([a,b])=>a*b,'Use the variable tariff only.|केवल प्रति यूनिट दर लें।',([a,b])=>a+' × '+b),
 task('Compare film thickness|फ़िल्म की मोटाई की तुलना','For equal density and area, equivalent mass scales with reference thickness divided by actual thickness.|समान घनत्व और क्षेत्रफल पर समतुल्य भार के लिए संदर्भ मोटाई को वास्तविक मोटाई से भाग दें।','100 kg of 20 µm film equals 60 kg on a 12 µm basis.|20 µm की 100 kg फ़िल्म, 12 µm आधार पर 60 kg है।',[qty('Actual kg|वास्तविक kg',750,positive),qty('Actual µm|वास्तविक µm',15,positive),qty('Reference µm|संदर्भ µm',12,positive)],'Equivalent output?|समतुल्य उत्पादन कितना है?','kg',([a,b,c])=>a*c/b,'A thinner reference uses less mass at the same area.|समान क्षेत्रफल पर कम मोटाई की फ़िल्म का भार कम होता है।',([a,b,c])=>a+' × '+c+' ÷ '+b),
 task('Spread three costs|तीन लागतों को बाँटें','Allocate all three costs over the same accepted output.|तीनों लागत एक ही स्वीकृत उत्पादन पर बाँटें।','₹200 + ₹300 over 100 kg gives ₹5/kg.|100 kg पर ₹200 + ₹300 यानी ₹5/kg।',[qty('Power (₹)|बिजली (₹)',2100),qty('Wire (₹)|तार (₹)',1250),qty('Other (₹)|अन्य (₹)',450),eq],'Total per equivalent kg?|प्रति समतुल्य kg कुल लागत कितनी है?','₹/kg',([a,b,c,d])=>(a+b+c)/d,'Add before division.|भाग देने से पहले जोड़ें।',([a,b,c,d])=>'('+a+' + '+b+' + '+c+') ÷ '+d),
 task('Account for scrap recovery|स्क्रैप की वसूली जोड़ें','Subtract scrap resale proceeds once. Allocate net cost over accepted kg.|स्क्रैप बिक्री की राशि एक बार घटाकर शुद्ध लागत को अच्छे kg पर बाँटें।','₹900 less ₹100 over 100 good kg gives ₹8/kg.|₹900 में से ₹100 घटाकर 100 अच्छे kg पर ₹8/kg।',[qty('Gross cost (₹)|सकल लागत (₹)',6500),qty('Scrap kg|स्क्रैप kg',25),qty('Resale (₹/kg)|बिक्री (₹/kg)',20),qty(goodKg,960,positive)],'Net cost per good kg?|अच्छे उत्पादन की प्रति kg शुद्ध लागत कितनी है?','₹/kg',([a,b,c,d])=>(a-b*c)/d,'Compute recovery as scrap kg × resale rate.|वसूली = स्क्रैप kg × बिक्री दर।',([a,b,c,d])=>'('+a+' − '+b+' × '+c+') ÷ '+d,{valid:([a,b,c])=>a>=b*c}),
 task('Meet a cost ceiling|लागत सीमा का लक्ष्य','A fixed monthly expense plus variable cost per kg must fit within the unit cost ceiling.|मासिक स्थिर खर्च का प्रति kg हिस्सा और परिवर्तनीय लागत मिलकर सीमा के अंदर होने चाहिए।','₹100 fixed with ₹2/kg available for fixed costs needs 50 kg.|₹100 स्थिर खर्च के लिए ₹2/kg उपलब्ध हो तो 50 kg चाहिए।',[qty('Fixed (₹)|स्थिर खर्च (₹)',12500,positive),qty('Variable (₹/kg)|परिवर्तनीय (₹/kg)',4.25),qty('Ceiling (₹/kg)|सीमा (₹/kg)',7.25,positive)],'Minimum whole kg needed?|कम से कम कितने पूरे kg चाहिए?','kg',([a,b,c])=>Math.ceil(a/(c-b)),'Divide fixed cost by the gap and round up.|स्थिर खर्च को दोनों दरों के अंतर से भाग देकर ऊपर की पूर्ण संख्या लें।',([a,b,c])=>'⌈'+a+' ÷ ('+c+' − '+b+')⌉',{digits:0,valid:([a,b,c])=>c>b})
];
// Structured case work checks each decision. Personal notes are never scored or sent.
const brief=(title,concept,example,question,parts,hint,reason,note)=>({title,concept,example,question,parts,hint,reason,note});
const field=(name,correct,...options)=>({name,correct,options});
const owner='Owner|ज़िम्मेदार',due='Follow-up|अगली जाँच',measure='Evidence|प्रमाण';
const supervisor=[
 choice('Hand over a hold|होल्ड की सूचना दें','Record the lot, status, owner and next check.|लॉट, स्थिति, ज़िम्मेदार और अगली जाँच लिखें।','Lot K2 awaits QA review at noon.|लॉट K2 की दोपहर में QA समीक्षा बाकी है।','Lot H7 is on hold. QA will review at 14:00. Which note can the next shift use?|लॉट H7 होल्ड पर है। QA दोपहर 2 बजे समीक्षा करेगा। अगली शिफ़्ट के लिए कौन सा नोट उपयोगी है?',['Some material pending.|कुछ माल बाकी है।','H7 on hold · QA review at 14:00.|H7 होल्ड पर है · 14:00 बजे QA समीक्षा।','H7 cleared for dispatch.|H7 भेजने की मंज़ूरी मिल गई।'],1,'Include a traceable lot and a next action.|पहचान योग्य लॉट और अगला कदम शामिल करें।','Only the second note keeps the status and review time accurate.|दूसरे नोट में स्थिति और समीक्षा का समय दोनों सही हैं।'),
 task('Report a staffing gap|टीम की कमी बताएँ','A staffing report separates required headcount from actual attendance.|टीम रिपोर्ट में ज़रूरी और उपस्थित लोगों की संख्या अलग रखें।','10 needed and 8 present means 2 short.|10 चाहिए और 8 उपस्थित यानी 2 की कमी।',[count('Required|ज़रूरत',18),qty('Present|उपस्थित',15,0,true)],'How many people short?|कितने लोग कम हैं?','people|लोग',([a,b])=>Math.max(a-b,0),'Report zero if coverage is sufficient.|पर्याप्त लोग हैं तो शून्य लिखें।',([a,b])=>'max(0, '+a+' − '+b+')',{digits:0}),
 brief('Prepare a shift note|शिफ़्ट नोट तैयार करें','Keep open items visible at handover.|बाकी काम हैंडओवर में स्पष्ट रखें।','Issue → owner → next check|समस्या → ज़िम्मेदार → अगली जाँच','QA owns lot F6 on hold. The next check is at 18:30. Build the note.|लॉट F6 होल्ड पर है। QA ज़िम्मेदार है। अगली जाँच 18:30 पर है। नोट बनाएँ।',[field('Status|स्थिति',1,'F6 released|F6 जारी','F6 on hold|F6 होल्ड पर'),field(owner,0,'QA','Dispatch|डिस्पैच'),field(due,1,'Tomorrow|कल','18:30')],'Use the shift record exactly.|शिफ़्ट का रिकॉर्ड ज्यों का त्यों लें।','F6 stays on hold with QA until the recorded check at 18:30.|F6 होल्ड पर है। QA को 18:30 बजे जाँच करनी है।','Write your own handover note|अपना हैंडओवर नोट लिखें'),
 choice('Escalate a delay|देरी की सूचना दें','Reliable escalation names the time, effect and known facts.|देरी की सूचना में समय, असर और पक्के तथ्य लिखें।','Waiting since 09:20, one lot delayed, reason under review.|09:20 से प्रतीक्षा, एक लॉट देर से, कारण की जाँच जारी।','A stop lasted 12 minutes and delayed 90 kg. The cause is unknown. What should you log?|12 मिनट की रुकावट से 90 kg में देरी हुई। कारण पता नहीं है। क्या दर्ज करेंगे?',['Operator error|ऑपरेटर की गलती','No impact|कोई असर नहीं','12 min · 90 kg delayed · cause pending|12 मिनट · 90 kg में देरी · कारण की जाँच बाकी'],2,'Separate measured facts from assumptions.|मापे तथ्य और अनुमान अलग रखें।','State duration and effect. Leave the cause open until checked.|अवधि और असर लिखें। पुष्टि तक कारण खुला रखें।'),
 task('Plan the remaining hours|बचे घंटों की योजना','An output gap divided by remaining hours gives a planning rate.|बचा उत्पादन बचे घंटों से भाग देकर योजना दर निकालें।','150 kg remaining over 3 hours requires 50 kg/h.|3 घंटे में 150 kg के लिए 50 kg/h चाहिए।',[qty('Plan kg|लक्ष्य kg',2400),qty('Done kg|पूरा kg',1620),qty('Hours left|बचे घंटे',2.5,positive)],'Required average for the remaining time?|बाकी समय की आवश्यक औसत दर कितनी है?','kg/h',([a,b,c])=>Math.max(0,a-b)/c,'Subtract finished output first.|पहले पूरा उत्पादन घटाएँ।',([a,b,c])=>'max(0, '+a+' − '+b+') ÷ '+c),
 brief('Close the action loop|कार्रवाई की पुष्टि करें','Close an item only when the agreed evidence is available.|तय प्रमाण मिलने पर ही काम पूरा मानें।','Task sent ≠ result verified.|काम भेजना और परिणाम की पुष्टि अलग हैं।','Three labels were unreadable. Stores replaced them. QA must verify all three by 16:00. No review yet.|तीन लेबल पढ़ने योग्य नहीं थे। स्टोर ने बदले। QA को 16:00 तक तीनों जाँचने हैं। अभी जाँच नहीं हुई।',[field('State|स्थिति',0,'Awaiting check|जाँच बाकी','Closed|पूरा'),field(owner,1,'Stores|स्टोर','QA'),field(measure,1,'Order sent|ऑर्डर भेजा','3 checks recorded by 16:00|16:00 तक तीनों जाँच दर्ज')],'Distinguish the repair from independent verification.|सुधार और उसकी अलग जाँच में फ़र्क रखें।','Leave the item open for the QA record of all three checks.|तीनों जाँच का QA रिकॉर्ड मिलने तक काम खुला रखें।','Draft a follow-up message|फ़ॉलो-अप संदेश लिखें')
];
const metallising=[
 choice('Log an OD observation|OD का अवलोकन दर्ज करें','A measured value is evidence. A cause needs verification.|मापा मान प्रमाण है। कारण की पुष्टि करनी होती है।','Batch T4 · OD 2.1 · reading logged.|बैच T4 · OD 2.1 · रीडिंग दर्ज।','A sample has lower optical density than expected. Which training note is factual?|एक नमूने की ऑप्टिकल डेंसिटी अपेक्षा से कम है। कौन सा नोट तथ्य पर आधारित है?',['Sample ID, reading and time recorded for review.|समीक्षा के लिए नमूना ID, रीडिंग और समय दर्ज हैं।','The sensor failed.|सेंसर खराब है।','Material is definitely defective.|माल निश्चित रूप से खराब है।'],0,'Which statement can the log confirm?|लॉग से किस बात की पुष्टि हो सकती है?','Record observations for qualified review. A reading alone cannot establish the cause.|प्रशिक्षित व्यक्ति की समीक्षा के लिए अवलोकन दर्ज करें। एक रीडिंग कारण साबित नहीं करती।'),
 task('Read the OD spread|OD का फैलाव देखें','Range is the highest minus the lowest reading. These are classroom values.|परास सबसे बड़ी और सबसे छोटी रीडिंग का अंतर है। ये केवल अभ्यास के मान हैं।','1.90 to 2.00 spans 0.10.|1.90 से 2.00 का अंतर 0.10 है।',['Left|बायाँ','Centre|बीच','Right|दायाँ'].map((x,i)=>qty(x,[2.04,1.96,2.08][i])),'What is the OD range?|OD का परास कितना है?','OD',v=>Math.max(...v)-Math.min(...v),'Find both extremes first.|पहले दोनों छोर के मान निकालें।',v=>Math.max(...v)+' − '+Math.min(...v)),
 brief('Trace a sample|नमूने की पहचान करें','Keep roll, location and time together.|रोल, स्थान और समय साथ दर्ज करें।','R3 · centre · 09:15|R3 · बीच · 09:15','The training log reports a visible streak on the left of roll R8 at 10:40. Rebuild the entry.|लॉग में 10:40 पर रोल R8 की बाईं ओर लकीर दिखी। रिकॉर्ड बनाएँ।',[field('Roll|रोल',1,'R3','R8'),field('Position|स्थान',0,'Left|बायाँ','Centre|बीच'),field('Time|समय',1,'09:15','10:40')],'Match all three fields to this sample.|तीनों फ़ील्ड इसी नमूने से मिलाएँ।','R8 · left · 10:40 distinguishes this observation from the example.|R8 · बायाँ · 10:40 इस अवलोकन की सही पहचान है।'),
 rate('Quantify sampled defects|नमूने की दोष दर','The sample defect rate describes inspected pieces only.|नमूने की दोष दर सिर्फ़ जाँचे गए पीस की है।','2 flagged in 50 gives 4%.|50 में 2 चिह्नित यानी 4%।',count('Inspected|जाँचे गए',320),qty('Flagged|चिह्नित',8,0,true),'Flagged share of the sample?|नमूने में चिह्नित पीस कितने प्रतिशत हैं?','Divide flagged pieces by inspected pieces.|चिह्नित पीस को जाँचे गए पीस से भाग दें।'),
 task('Compare sample windows|दो नमूनों की तुलना','To pool unequal samples, divide total flagged pieces by total inspected.|अलग आकार के नमूनों में कुल चिह्नित पीस को कुल जाँचे गए पीस से भाग दें।','1/20 and 2/80 together give 3/100.|1/20 और 2/80 मिलाकर 3/100 होते हैं।',[count('A · inspected|A · जाँचे',120),qty('A · flagged|A · चिह्नित',6,0,true),count('B · inspected|B · जाँचे',380),qty('B · flagged|B · चिह्नित',4,0,true)],'Combined flagged rate?|संयुक्त दोष दर कितनी है?','%',([a,b,c,d])=>part(b+d,a+c),'Pool counts before finding the rate.|दर निकालने से पहले गिनती जोड़ें।',([a,b,c,d])=>'('+b+' + '+d+') ÷ ('+a+' + '+c+') × 100',{valid:([a,b,c,d])=>b<=a&&d<=c}),
 brief('Write a quality review|गुणवत्ता समीक्षा लिखें','Separate evidence, uncertainty and the review owner.|प्रमाण, अनिश्चितता और समीक्षा की ज़िम्मेदारी अलग रखें।','Sample result → open question → review owner|नमूना परिणाम → बाकी सवाल → समीक्षक','Two records disagree for roll M9. QA owns the review. No cause is verified. Prepare the escalation.|रोल M9 के दो रिकॉर्ड मेल नहीं खाते। QA जाँच करेगा। कारण की पुष्टि बाकी है। सूचना तैयार करें।',[field(measure,0,'M9 values disagree|M9 के मान अलग हैं','Confirmed failure|खराबी तय है'),field('Cause|कारण',1,'Instrument fault|उपकरण दोष','Unverified|पुष्टि बाकी'),field(owner,0,'QA','Customer|ग्राहक')],'Do not infer a machine fault from inconsistent records.|रिकॉर्ड में अंतर से मशीन की खराबी तय न करें।','Send both records to QA with their IDs. Keep the cause unconfirmed.|दोनों रिकॉर्ड ID सहित QA को दें। कारण की पुष्टि बाकी रखें।','Draft an evidence note|प्रमाण का नोट लिखें')
];
const review=[
 task('Report the gap|लक्ष्य से अंतर बताएँ','A shortfall is the positive difference between plan and actual.|लक्ष्य में से वास्तविक उत्पादन घटाएँ। कमी न हो तो शून्य लें।','Plan 40 and actual 35 leaves a gap of 5.|40 के लक्ष्य पर 35 बने तो 5 की कमी है।',[count(plan,100),qty(actual,94,0,true)],'Shortfall in rolls?|कितने रोल कम बने?','rolls|रोल',([a,b])=>Math.max(0,a-b),'Subtract actual from plan.|लक्ष्य से वास्तविक संख्या घटाएँ।',([a,b])=>'max(0, '+a+' − '+b+')',{digits:0}),
 choice('Lead with a decision|निर्णय की बात पहले रखें','An effective review names the result, gap and next owner.|प्रभावी समीक्षा में परिणाम, अंतर और अगली ज़िम्मेदारी होती है।','Achieved 95/100. Shift lead to review losses.|100 में से 95 बने। शिफ़्ट प्रमुख नुकसान जाँचेंगे।','The plan was 200 rolls and output was 186. Which opening is actionable?|लक्ष्य 200 रोल और उत्पादन 186 है। कौन सी शुरुआत कार्रवाई योग्य है?',['Work harder.|और मेहनत करें।','186 of 200, short by 14. Lead to review downtime today.|200 में से 186 बने, 14 कम। प्रमुख आज डाउनटाइम जाँचेंगे।','A strong month.|अच्छा महीना रहा।'],1,'Look for numbers and an assigned next step.|आँकड़े और तय अगला कदम देखें।','A quantified gap and a named review action support a decision.|संख्या में अंतर और तय समीक्षा से निर्णय लेना आसान है।'),
 task('Measure plan attainment|लक्ष्य की प्राप्ति मापें','Actual production can exceed the plan, so attainment may exceed 100%.|उत्पादन लक्ष्य से अधिक हो तो प्राप्ति 100% से ऊपर हो सकती है।','110 units for a 100-unit plan gives 110%.|100 के लक्ष्य पर 110 इकाइयाँ यानी 110%।',[count(plan,840),qty(actual,882,0,true)],'Plan attainment?|लक्ष्य कितने प्रतिशत पूरा हुआ?','%',([a,b])=>part(b,a),'Use the plan as denominator.|हर में लक्ष्य रखें।',([a,b])=>b+' ÷ '+a+' × 100'),
 brief('Own an action|कार्रवाई की ज़िम्मेदारी','Assign one measurable deliverable and deadline.|मापने योग्य काम और समय सीमा तय करें।','Quality team · inspect returned samples · Tuesday|गुणवत्ता टीम · लौटे नमूने जाँचे · मंगलवार','Planning agreed to reconcile 12 orders by Friday. Prepare the action tracker.|प्लानिंग टीम शुक्रवार तक 12 ऑर्डर मिलाएगी। कार्रवाई रिकॉर्ड बनाएँ।',[field(owner,1,'Sales|बिक्री','Planning|प्लानिंग'),field('Deliverable|काम',0,'Reconcile 12 orders|12 ऑर्डर मिलाना','Discuss orders|चर्चा करना'),field(due,1,'Next month|अगले महीने','Friday|शुक्रवार')],'Choose the exact commitment.|तय काम ही चुनें।','Planning must reconcile all 12 orders by Friday.|प्लानिंग को शुक्रवार तक सभी 12 ऑर्डर मिलाने हैं।','Write a slide headline|स्लाइड का शीर्षक लिखें'),
 task('Explain a rate change|दर का बदलाव समझाएँ','A drop between percentages can be expressed in percentage points.|दो प्रतिशत का सीधा अंतर प्रतिशत अंक में लिखें।','From 8% to 5% is a drop of 3 percentage points.|8% से 5% की गिरावट 3 प्रतिशत अंक है।',[qty('Prior rejection (%)|पहले रिजेक्शन (%)',4.8),qty('Current rejection (%)|अब रिजेक्शन (%)',3.1)],'Decrease in percentage points?|कितने प्रतिशत अंक की कमी हुई?','pp|प्रतिशत अंक',([a,b])=>a-b,'Subtract the new rate directly.|सीधे नई दर घटाएँ।',([a,b])=>a+' − '+b,{valid:([a,b])=>b<=a&&a<=100}),
 brief('Prepare a management brief|मैनेजमेंट के लिए सारांश','Report the outcome before asking for a decision. Separate suspected drivers from verified causes.|निर्णय माँगने से पहले परिणाम दें। संभावित कारणों को पुष्ट कारणों से अलग रखें।','Gap → evidence → decision|अंतर → प्रमाण → निर्णय','Plan 500 t, actual 465 t. Maintenance is reviewing downtime. Management must approve review time by Tuesday.|लक्ष्य 500 टन, वास्तविक 465 टन। मेंटेनेंस डाउनटाइम जाँच रहा है। मंगलवार तक समीक्षा समय की मंज़ूरी लेनी है।',[field('Gap|अंतर',0,'35 t','45 t'),field(measure,1,'Cause proven|कारण तय','Downtime under review|डाउनटाइम की जाँच जारी'),field('Request|अनुरोध',0,'Approve review time by Tuesday|मंगलवार तक समीक्षा समय मंज़ूर करें','Buy equipment|उपकरण खरीदें')],'Check the subtraction and the requested decision.|अंतर और माँगा गया निर्णय जाँचें।','Output is 35 t below plan. The cause is under review. Request approval for review time by Tuesday.|उत्पादन लक्ष्य से 35 टन कम है। कारण की जाँच चल रही है। मंगलवार तक समीक्षा समय की मंज़ूरी माँगें।','Write a three-line summary|तीन पंक्तियों में सारांश लिखें')
];
const courses={excel_expert:excel,timestudy:time,kpi,met_cost:costs,supskill:supervisor,met_train:metallising,mr_skill:review};

const node=(tag,text,cls)=>{
 const n=document.createElement(tag);
 if(text!=null)n.textContent=t(text);
 if(cls)n.className=cls;
 return n;
};
const btn=(text,fn,cls='ps-secondary')=>{
 const b=node('button',text,cls); b.type='button';b.addEventListener('click',fn);return b;
};
const link=(text,url,cls)=>{const a=node('a',text,cls);a.href=url;return a;};
function localLink(base) {
 const url=new URL(base,location.origin);
 for(const [k,v] of new URLSearchParams(location.search))if(/^utm_(source|medium|campaign|term|content|id)$/.test(k)&&v.length<=120)url.searchParams.set(k,v);
 return url.href;
}
const active=(n,yes)=>{n.setAttribute('aria-pressed',String(yes));return n;};
const levelsText='3 levels · 6 challenges|3 स्तर · 6 अभ्यास';
MG.studioMeta=id=>Object.hasOwn(courses,id)?t(levelsText):'';
const sessions=new WeakMap();
function studio(host,id,{prior,owner,finish,completed,standalone=false}={}){
 const course=courses[id];
 if(!Array.isArray(course))return false;
 const key=owner?'mentor-practice-v1:'+encodeURIComponent(owner)+':'+id:null;
 const state=(prior&&sessions.get(prior))||{pos:0,done:[],drafts:[]};
 if(key&&!state.loaded){
   try{const a=JSON.parse(localStorage.getItem(key));if(Array.isArray(a))state.done=[...new Set(a.filter(i=>Number.isInteger(i)&&!!course[i]))];}catch{}
   state.pos=course.findIndex((_,i)=>!state.done.includes(i));if(state.pos<0)state.pos=0;
   state.loaded=true;
 }
 const store=()=>{if(key)try{localStorage.setItem(key,JSON.stringify(state.done));}catch{}};
 const go=i=>{state.pos=i;paint();host.scrollIntoView({block:'start'});host.querySelector('.ps-task').focus({preventScroll:true});};
 host.classList.add('ps','mil-lesson');host.setAttribute('data-user-copy','');
 function paint(){
  const i=state.pos,c=course[i],level=Math.floor(i/2),digits=c.digits??2;
  const d=state.drafts[i]??={values:(c.fields||[]).map(x=>String(x.value)),picks:[],answer:'',note:'',tries:0};
  host.replaceChildren();
  const hero=node('div',null,'ps-hero'),top=node('div',null,'ps-row'),progress=node('div',null,'ps-track');
  top.append(node('strong',standalone?'Your progress|आपकी प्रगति':names[id]),node('span',state.done.length+' / 6 '+t('solved|हल किए')));
  course.forEach((x,k)=>progress.append(node('i',null,state.done.includes(k)?'ps-pass':k===i?'ps-now':'')));
  hero.append(top,progress);host.append(hero);
  const tabs=node('div',null,'ps-tabs');
  levels.forEach((text,j)=>tabs.append(active(btn(text,()=>go(j*2)),level===j)));
  const nums=node('div',null,'ps-numbers');
  course.forEach((x,k)=>{
   const b=active(btn((state.done.includes(k)?'✓ ':'')+(k+1),()=>go(k)),k===i);
   b.title=t(x.title);b.setAttribute('aria-label',(k+1)+' · '+t(x.title)+(state.done.includes(k)?t(' · Solved| · हल किया'):''));nums.append(b);
  });
  host.append(tabs,nums);
  const title=node('h2',c.title,'ps-task');title.tabIndex=-1;host.append(title,node('p',c.concept,'ps-description'));
  const example=node('details',null,'ps-example');example.open=!!d.example;
  example.append(node('summary','Worked example|हल किया हुआ उदाहरण'),node('p',c.example));
  example.ontoggle=()=>{if(example.isConnected)d.example=example.open};host.append(example);
  if(id==='excel_expert'){
    const a=link('↓  Excel workbook|↓  Excel वर्कबुक','/assets/mentor-excel-practice.xlsx','ps-file');
    a.download='Mentor-Excel-Practice.xlsx';host.append(a);
  }
  const form=node('form',null,'mil-form');sessions.set(form,state);form.noValidate=true;
  const result=node('div',null,'mil-result'),end=node('div',null,'ps-actions'),help=node('div',null,'ps-hint');
  result.setAttribute('role','status');result.setAttribute('aria-live','polite');
  const invalidate=()=>{
   if(d.pass||state.done.includes(i)){state.done=state.done.filter(k=>k!==i);store();
     progress.children[i].className='ps-now';top.lastChild.textContent=state.done.length+' / 6 '+t('solved|हल किए');
     nums.children[i].textContent=i+1;nums.children[i].setAttribute('aria-label',(i+1)+' · '+t(c.title));}
   d.pass=false;d.status='';d.solution=false;result.replaceChildren();end.replaceChildren();
  };
  if(c.table){
   const table=node('table',null,'ps-table'),row=table.insertRow();
   ['Line / shift|लाइन / शिफ़्ट',inputKg,goodKg].forEach(x=>row.append(node('th',x)));
   source.forEach(([a,b],j)=>{const r=table.insertRow();[shifts[j],a,b].forEach(x=>r.append(node('td',x)))});form.append(table);
  }
  const values=()=>d.values.map(Number);
  const valid=()=>d.values.every((x,j)=>{
    const f=c.timer?{min:positive}:c.fields[j];
    return x.trim()!==''&&Number.isFinite(+x)&&+x>=f.min&&+x<=1e10&&(!f.whole||Number.isInteger(+x));
  })&&(!c.valid||c.valid(values()));
  if(c.fields?.length){
    const grid=node('div',null,'ps-grid');form.append(grid);
    const meter=node('div',null,'ps-meters');
    const chart=()=>{
      if(!c.meters)return;
      meter.replaceChildren();if(!valid())return;
      const [p,r,s,n,g]=values();
      [r/p,s*n/(60*r),g/n].forEach((ratio,j)=>{
        const line=node('div'),bar=node('meter');bar.min=0;bar.max=1;bar.value=ratio;
        const label=t(['Availability|उपलब्धता','Performance|प्रदर्शन','Quality|गुणवत्ता'][j]);
        bar.setAttribute('aria-label',label);line.append(node('span',label),bar,node('b',fmt(100*ratio)+'%'));meter.append(line);
      });
    };
    if(c.pairs)grid.classList.add('ps-pairs');
    d.values.forEach((val,j)=>{
     const f=c.timer?qty(t('Reading|रीडिंग')+' '+(j+1)+' (s)',val,positive):c.fields[j];
     const label=node('label',c.pairs&&j%2===0?t(f.name)+' · '+t(inputKg):f.name);
     const field=node('input');field.type='number';field.inputMode=f.whole?'numeric':'decimal';field.min=f.min;field.step=f.whole?'1':'any';field.value=val;
     field.addEventListener('input',()=>{d.values[j]=field.value;invalidate();chart()});
     label.append(field);grid.append(label);
    });
    if(c.meters){form.append(meter);chart();}
    if(c.timer){
      const tools=node('div',null,'ps-actions');
      function change(value){
        invalidate();
        if(value===null)d.values.pop();else d.values.push(value);
        paint();
        const list=host.querySelectorAll('.ps-grid input');
        if(value==='')list[list.length-1].focus();
      }
      const clock=btn(d.began!=null?'Stop & add reading|रोकें और रीडिंग जोड़ें':'Start stopwatch|स्टॉपवॉच चालू करें',()=>{
        if(d.began==null){invalidate();d.began=performance.now();paint();}
        else{const elapsed=Math.max(.01,round((performance.now()-d.began)/1000));delete d.began;change(String(elapsed));}
      });
      clock.disabled=d.values.length>=20;
      const add=btn('+ Add reading|+ रीडिंग जोड़ें',()=>change(''));add.disabled=clock.disabled||d.began!=null;
      const remove=btn('Remove last|अंतिम हटाएँ',()=>change(null));remove.disabled=d.values.length<2||d.began!=null;
      tools.append(clock,add,remove);form.append(tools);
      if(d.began!=null){
        const elapsed=node('output',null,'ps-clock');
        elapsed.setAttribute('aria-live','off');form.append(elapsed);
        const tick=()=>{if(!elapsed.isConnected||d.began==null)return;elapsed.textContent='● '+((performance.now()-d.began)/1000).toFixed(1)+' '+t('seconds|सेकंड');setTimeout(tick,100)};
        setTimeout(tick,0);
      }
    }
  }
  form.append(node('h3',c.question));
  if(c.solve){
    const label=node('label',digits?'Answer · round to two decimal places|उत्तर · दो दशमलव तक लिखें':'Answer · whole number|उत्तर · पूर्ण संख्या','ps-answer');
    const wrap=node('span'),n=node('input');n.type='number';n.inputMode=digits?'decimal':'numeric';n.min=0;n.step='any';n.value=d.answer;
    n.oninput=()=>{d.answer=n.value;invalidate()};wrap.append(n,node('b',c.unit));label.append(wrap);form.append(label);
  }else if(c.parts){
    for(const [j,part] of c.parts.entries()){
      const label=node('label',part.name,'ps-select'),select=node('select');select.append(new Option(t('Choose…|चुनें…'),''));
      part.options.forEach((x,k)=>select.append(new Option(t(x),k)));select.value=d.picks[j]??'';
      select.onchange=()=>{d.picks[j]=select.value;invalidate()};label.append(select);form.append(label);
    }
    if(c.note){
      const label=node('label',t(c.note)+t(' · optional, ungraded| · वैकल्पिक, अंक नहीं मिलेंगे'),'ps-select'),area=node('textarea');area.rows=2;area.maxLength=600;area.value=d.note;
      area.oninput=()=>d.note=area.value;label.append(area);form.append(label);
    }
  }else{
    c.options.forEach((text,j)=>{
      const label=node('label',null,'ps-option'),r=node('input');r.type='radio';r.name='knowledge';r.value=j;r.checked=d.pick===j;
      r.onchange=()=>{d.pick=j;invalidate()};label.append(r,node('span',text));form.append(label);
    });
  }
  const tools=node('div',null,'ps-actions');
  const submit=node('button','Check answer|उत्तर जाँचें','ps-primary');submit.type='submit';
  const hint=btn('Hint|संकेत',()=>{d.hint=!d.hint;showHint()});
  function showHint(){help.hidden=!d.hint;help.textContent=t(c.hint);hint.setAttribute('aria-expanded',String(!!d.hint))}
  showHint();tools.append(submit,hint);
  function solution(){
    if(!c.solve)return t(c.reason);
    const v=values(),value=c.solve(v);
    let s=c.steps(v)+' = '+fmt(value,digits)+' '+t(c.unit);
    if(c.timer)s+=' · '+fmt(3600/value)+' '+t('cycles per hour|चक्र प्रति घंटा');
    return s;
  }
  function showResult(){
   end.replaceChildren();result.replaceChildren();result.className='mil-result';
   if(!d.status)return;
   result.classList.add(d.pass?'ps-ok':'ps-bad');
   if(d.status==='missing'){result.append(node('strong','Complete all answers. Use non-negative numbers.|सभी उत्तर भरें। शून्य या धनात्मक संख्या लिखें।'));return}
   if(d.status==='invalid'){result.append(node('strong',c.meters?'Check times, whole counts and units. Run time cannot exceed plan, good pieces cannot exceed total, and ideal time cannot exceed run time.|समय, पूर्ण संख्या और इकाइयाँ जाँचें। रन टाइम योजना से, अच्छे पीस कुल से और आदर्श समय रन टाइम से अधिक नहीं हो सकते।':'Check the sample values, units and totals. Use positive denominators and whole counts.|नमूने के मान, इकाइयाँ और कुल जाँचें। हर धनात्मक और गिनती पूर्ण संख्या में रखें।'));return}
   if(d.status==='running'){result.append(node('strong','Stop the timer first.|पहले स्टॉपवॉच रोकें।'));return}
   result.append(node('strong',d.pass?'Correct|सही उत्तर':'Try again|फिर कोशिश करें'));
   if(d.pass||d.solution)result.append(node('p',solution()));
   if(!d.pass){
     if(!d.solution)end.append(btn('Show solution|हल देखें',()=>{d.solution=true;showResult()}));
     return;
   }
   if(state.done.length===course.length){
    result.append(node('p','All six challenges solved.|सभी छह अभ्यास हल हो गए।'));
    if(finish&&!completed){
      const save=btn('Save completion|प्रगति सहेजें',async()=>{
        if(!d.pass||state.done.length!==6||state.saving)return;
        state.saving=true;save.disabled=true;
        try{await finish()}finally{state.saving=false;save.disabled=false}
      },'ps-primary');end.append(save);
    }
   }else{
    const next=course.findIndex((_,k)=>k>i&&!state.done.includes(k));
    end.append(btn('Next challenge →|अगला अभ्यास →',()=>go(next>=0?next:course.findIndex((_,k)=>!state.done.includes(k))),'ps-primary'));
   }
  }
  form.onsubmit=e=>{
   e.preventDefault();d.pass=false;d.solution=false;
   if(d.began!=null)d.status='running';
   else if(c.solve&&!valid())d.status='invalid';
   else if(c.solve?(!d.answer.trim()||!Number.isFinite(+d.answer)||+d.answer<0):c.parts?c.parts.some((_,k)=>!d.picks[k]):d.pick==null)d.status='missing';
   else{
    d.pass=c.solve?+d.answer===round(c.solve(values()),digits):c.parts?c.parts.every((x,k)=>Number(d.picks[k])===x.correct):d.pick===c.correct;
    d.status='checked';d.tries++;
    if(!d.pass){d.hint=true;showHint()}
    else{
      if(!state.done.includes(i))state.done.push(i);
      store();
      progress.children[i].className='ps-pass';top.lastChild.textContent=state.done.length+' / 6 '+t('solved|हल किए');
      nums.children[i].textContent='✓ '+(i+1);
      nums.children[i].setAttribute('aria-label',(i+1)+' · '+t(c.title)+t(' · Solved| · हल किया'));
    }
   }
   showResult();result.scrollIntoView({block:'nearest'});
  };
  form.append(tools,help,result,end);host.append(form);showResult();
  const foot=node('div',null,'ps-foot');
  foot.append(btn('Reset this task|यह अभ्यास रीसेट करें',()=>{invalidate();delete state.drafts[i];go(i)}));
  if(standalone)foot.append(link('Student Home ↗|विद्यार्थी होम ↗',localLink('/mentor.html?view=home'),'ps-link'));
  host.append(foot);
  if(standalone)host.append(node('small','Practice here is free. For saved progress, start from Student Home.|यहाँ अभ्यास मुफ़्त है। प्रगति सहेजने के लिए विद्यार्थी होम से शुरू करें।','ps-tip'));
  else if(owner&&!completed)host.append(node('small','Solve all six to save module completion. Checkmarks stay on this device.|मॉड्यूल पूरा सहेजने के लिए सभी छह हल करें। सही के निशान इसी डिवाइस पर रहते हैं।','ps-tip'));
 }
 paint();return true;
}
MG.renderStudio=studio;

function attach(){
 const host=document.querySelector('[data-mentor-practice]');
 if(!host)return;
 const id=host.dataset.mentorPractice,mt=id==='met_train',page=document.body,main=mt?document.getElementById('body'):document.querySelector('main');
 if(!main||!Object.hasOwn(courses,id))return;
 page.classList.add('ps-page');
 const legacy=page.querySelector('header');if(legacy)legacy.hidden=true;
 const bar=node('div',null,'ps-bar');bar.setAttribute('role','banner');
 const home=link('',localLink(new URLSearchParams(location.search).get('learnFrom')==='student'?'/mentor.html?view=home':'/#modules'),'ps-brand');
 const logo=node('img');logo.src='/assets/mentor-icon.jpg';logo.width=logo.height=38;logo.alt='';
 const brand=node('span'),back=node('small');brand.append(node('b','Mentor · VKS Tech'),back);home.append(logo,brand);
 const languages=node('div',null,'ps-lang');
 for(const lang of ['en','hi']){
  const b=btn(lang==='en'?'EN':'हिं',()=>{
   if(mt)window.setLang(lang,true);else window.MentorLocale.setLanguage(lang);
  });
  b.lang=lang;b.setAttribute('aria-label',lang==='en'?'English':'हिन्दी');languages.append(b);
 }
 bar.append(home,languages);page.prepend(bar);
 const dock=node('div',null,'ps-dock'),start=link('','#practice','ps-jump'),reference=link('','#concepts','ps-read');
 dock.append(start,reference);
 const header=node('div',null,'ps-lead'),intro=node('div'),kicker=node('span'),name=node('h1',names[id]),art=node('div',null,'ps-art');
 const sprite=['excel_expert','supskill','timestudy','met_train','mr_skill','kpi','met_cost'].indexOf(id);
 art.style.backgroundPosition=(sprite%3*50)+'% '+(Math.floor(sprite/3)*50)+'%';
 intro.append(kicker,name);header.append(intro,art);
 const panel=node('div',null,'ps-panel');host.id='practice';panel.append(header,dock,host);
 if(mt)bar.after(panel);else main.before(panel);
 let last;
 function refresh(){
   const lang=document.documentElement.lang;if(last===lang)return;last=lang;
   for(const b of languages.children)active(b,b.lang===lang);
   back.textContent=t('← Back to Home|← होम पर जाएँ');
   kicker.textContent=t('FREE LEARNING|मुफ़्त सीखें');
   start.textContent=t('Start free practice ↓|मुफ़्त अभ्यास शुरू करें ↓');
   reference.textContent=t('Full lessons ↗|पूरे पाठ ↗');
   studio(host,id,{standalone:true,prior:host.querySelector('.mil-form')});
 }
 refresh();
 new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 function locate(){
   const hash=location.hash;
   const reading=hash==='#concepts'||(mt&&hash&&!['#practice','#excel-practice','#answer-checker','#worked-example'].includes(hash));
   if(mt){page.classList.toggle('ps-reading',!!reading);if(reading)document.getElementById('content').scrollTop=0}
   if(hash==='#worked-example')host.querySelector('details').open=true;
   const target=reading?main:hash==='#answer-checker'?host.querySelector('form'):hash?host:null;
   if(target)requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
 }
 const again=link('','#practice','ps-back');
 function backText(){again.textContent=t('← Practice|← अभ्यास')}
 backText();new MutationObserver(backText).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
 if(mt)bar.insertBefore(again,languages);else main.prepend(again);
 for(const a of [start,reference,again])a.addEventListener('click',()=>{if(location.hash===a.hash)locate()});
 window.addEventListener('hashchange',locate);locate();
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',attach,{once:true});else attach();
})(window.MG=window.MG||{});
(function(MG){
'use strict';
const lessons={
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
MG.interactiveLessonMeta=id=>lessons[id] ? tr(lessons[id].meta) : MG.studioMeta(id);
MG.renderInteractiveLesson=(host,id,options={})=>{
  if(MG.renderStudio(host,id,options))return true;
  const {finish,completed}=options;
  const lesson=lessons[id];if(!lesson || !host) return false;
  host.replaceChildren();
  host.classList.add('mil-lesson');

  host.append(el('p',lesson.meta,'mil-meta'),el('h3','objective'),el('p',lesson.objective),el('h3','worked'),el('p',lesson.example));
  if(lesson.diagram) {
    const diagram=el('ol',null,'mil-diagram');
    for(const step of lesson.diagram) diagram.append(el('li',step));
    host.append(diagram);
  }
  const form=el('form',null,'mil-form');
  form.append(el('h3','activity'),el('p',lesson.prompt));
  let check;
  {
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
  return true;
};
})(window.MG=window.MG || {});
