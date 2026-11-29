(function (window, document) {
'use strict';
const hi = {
  'Opening Mentor…':'Mentor खुल रहा है…', 'Mentor could not start. Reload to try again.':'Mentor नहीं खुल सका। फिर से प्रयास करने के लिए पेज दोबारा लोड करें।',
  'Professional Education, Online Mentoring & Skill Development':'व्यावसायिक शिक्षा, ऑनलाइन मार्गदर्शन और कौशल विकास',
  'Mentor by VKS Tech provides personalized online learning sessions for students and working professionals in artificial intelligence, Microsoft Excel, career development, workplace productivity and flexible packaging technology.':
    'Mentor by VKS Tech छात्रों और कार्यरत पेशेवरों के लिए कृत्रिम बुद्धिमत्ता, Microsoft Excel, करियर विकास, कार्यस्थल उत्पादकता और फ्लेक्सिबल पैकेजिंग तकनीक में व्यक्तिगत ऑनलाइन सत्र प्रदान करता है।',
  'Choose your learning topic, session duration and an available appointment time, complete payment securely and attend your scheduled online learning session.':
    'सीखने का विषय, सत्र की अवधि और उपलब्ध समय चुनें, सुरक्षित भुगतान करें और तय समय पर ऑनलाइन सत्र में शामिल हों।',
  'Razorpay payment collection is exclusively for eligible online mentoring, professional education, skill development sessions and educational learning subscriptions.':
    'Razorpay से भुगतान केवल पात्र ऑनलाइन मार्गदर्शन, व्यावसायिक शिक्षा, कौशल विकास सत्रों और शैक्षिक सदस्यताओं के लिए लिया जाता है।',
  'VKS Tech is the legal seller for Mentor and an independent professional brand operated by an individual.':
    'Mentor के लिए कानूनी विक्रेता VKS Tech है। यह एक व्यक्ति द्वारा संचालित स्वतंत्र व्यावसायिक ब्रांड है।',
  'The operator’s designation is':'संचालक का पदनाम है',
  'Book a session':'सत्र बुक करें', 'Explore topics and free learning':'विषय और निःशुल्क सामग्री देखें',
  'Explore tracks':'सीखने के क्षेत्र देखें', 'Premium learning experience':'व्यावहारिक शिक्षण', 'See live pricing':'वर्तमान मूल्य देखें',
  'See live price':'वर्तमान मूल्य देखें', '15-minute starting price':'15 मिनट का शुरुआती मूल्य',
  'Excel, PowerPoint and workplace AI workflows':'Excel, PowerPoint और काम में AI का उपयोग',
  'Choose a session':'सत्र चुनें', 'Review your price':'मूल्य देखें', 'Check confirmation':'पुष्टि देखें', 'Join online':'ऑनलाइन जुड़ें',
  'Choose your track, duration and available time in IST.':'क्षेत्र, अवधि और भारतीय मानक समय में उपलब्ध समय चुनें।',
  'See the total before securely paying through Razorpay Checkout.':'Razorpay Checkout से सुरक्षित भुगतान करने से पहले कुल राशि देखें।',
  'After verification, the reservation awaits confirmation from the Mentor.':'भुगतान सत्यापन के बाद आरक्षित समय की पुष्टि की प्रतीक्षा करें।',
  'Open My Sessions for your meeting link and booking chat.':'मीटिंग लिंक और बुकिंग चैट के लिए मेरे सत्र खोलें।',
  'About Us':'हमारे बारे में', 'Services':'सेवाएँ', 'Session pricing':'सत्र का मूल्य', 'Learning subscriptions':'शिक्षण सदस्यताएँ',
  'Learning resources':'सीखने की सामग्री', 'Service delivery':'सेवा कैसे दी जाती है', 'Contact Us':'संपर्क करें',
  'Terms and Conditions':'नियम और शर्तें', 'Privacy Policy':'गोपनीयता नीति', 'Refund and Cancellation Policy':'धनवापसी और रद्दीकरण नीति',
  'Open Mentor':'Mentor खोलें', 'Mentor home':'Mentor का मुख्य पृष्ठ', 'Open app':'ऐप खोलें',
  'What you can learn':'आप क्या सीख सकते हैं', 'Career & AI':'करियर और AI', 'Flexible Packaging':'फ्लेक्सिबल पैकेजिंग',
  'One-to-one session pricing':'एकल सत्र के मूल्य', 'Current prices by track and duration':'क्षेत्र और अवधि के अनुसार वर्तमान मूल्य',
  'Duration':'अवधि', '15 min':'15 मिनट', '30 min':'30 मिनट', '1 hr':'1 घंटा', '3 hr':'3 घंटे', '5 hr':'5 घंटे',
  'Find an appointment':'सत्र का समय खोजें', 'Renewal and cancellation':'नवीनीकरण और रद्दीकरण',
  'How we deliver your session':'आपका सत्र कैसे होता है', 'When a refund is available':'धनवापसी कब मिल सकती है',
  'If the Mentor cannot deliver a booked session, we will offer a full refund or reschedule the session with your consent.':
    'यदि मेंटर बुक किया गया सत्र नहीं दे पाते हैं, तो हम पूरी राशि लौटाने का विकल्प देंगे या आपकी सहमति से सत्र का नया समय तय करेंगे।',
  'Verified duplicate payments are refundable.':'सत्यापित दोहरे भुगतानों की राशि लौटाई जा सकती है।',
  'Successful payments for services that were not delivered are eligible for a refund after verification.':
    'जिन सेवाओं के लिए भुगतान सफल रहा, लेकिन सेवा नहीं दी गई, उनके लिए सत्यापन के बाद धनवापसी की पात्रता है।',
  'Successfully completed sessions are generally non-refundable, subject to valid service complaints and applicable consumer rights.':
    'सफलतापूर्वक पूरे हुए सत्र सामान्यतः धनवापसी के पात्र नहीं होते। वैध सेवा शिकायतें और लागू उपभोक्ता अधिकार इस पर लागू होते हैं।',
  'Refund requests should normally be submitted within seven days of purchase. The eligibility conditions above and your statutory consumer rights apply.':
    'धनवापसी का अनुरोध सामान्यतः खरीद के सात दिनों के भीतर करें। ऊपर दी गई पात्रता की शर्तें और आपके वैधानिक उपभोक्ता अधिकार लागू होते हैं।',
  'This policy covers eligible online mentoring, professional education, skill development sessions and educational learning subscriptions.':
    'यह नीति पात्र ऑनलाइन मार्गदर्शन, व्यावसायिक शिक्षा, कौशल विकास सत्रों और शैक्षिक सदस्यताओं पर लागू होती है।',
  'How to request a refund':'धनवापसी का अनुरोध कैसे करें', 'Contact VKS Tech support':'VKS Tech सहायता से संपर्क करें',
  'Cancelling or changing a session':'सत्र रद्द करना या समय बदलना', 'Subscription renewal and access':'सदस्यता का नवीनीकरण और पहुँच',
  'For a question about an existing payment, contact support with the reference.':'किसी मौजूदा भुगतान के बारे में पूछने के लिए संदर्भ संख्या के साथ सहायता से संपर्क करें।',
  'Using Mentor':'Mentor का उपयोग', 'Pricing, booking and payment':'मूल्य, बुकिंग और भुगतान',
  'Access and service delivery':'पहुँच और सेवा का तरीका', 'Changes, cancellations and support':'बदलाव, रद्दीकरण और सहायता',
  'Information we collect':'हम कौन-सी जानकारी एकत्र करते हैं', 'How we use information':'हम जानकारी का उपयोग कैसे करते हैं',
  'Third-party services':'तृतीय-पक्ष सेवाएँ', 'Data storage and security':'डेटा भंडारण और सुरक्षा',
  'Data retention':'डेटा रखने की अवधि', 'Requests about your data':'आपके डेटा से जुड़े अनुरोध', 'Children':'बच्चे', 'Contact':'संपर्क',
  'Continue':'जारी रखें', 'Verify & Continue':'सत्यापित करें और जारी रखें', 'Enter 6-digit OTP':'6 अंकों का OTP डालें',
  'Resend OTP':'OTP फिर भेजें', 'Change mobile number':'मोबाइल नंबर बदलें', 'Link this guest session to a phone':'इस अतिथि सत्र को फ़ोन से जोड़ें',
  'Continue with existing phone account':'मौजूदा फ़ोन खाते से जारी रखें', 'Share Mentor app':'Mentor ऐप साझा करें',
  'Fast Booking':'त्वरित बुकिंग', 'Explore learning':'सीखने की सामग्री देखें', 'Book this topic':'यह विषय बुक करें',
  'Back to topics':'विषयों पर लौटें', '1. Session Duration':'1. सत्र की अवधि', '2. Select Area':'2. क्षेत्र चुनें',
  '3. Briefly describe your problem':'3. अपनी समस्या संक्षेप में बताएं', 'Confirm Slot & Pay Now':'समय की पुष्टि करें और भुगतान करें',
  '15 Minutes (Quick Doubt)':'15 मिनट (त्वरित सवाल)', '30 Minutes (Focused Problem Solving)':'30 मिनट (एक समस्या पर काम)',
  '1 Hour (Deep Learning)':'1 घंटा (विस्तृत अध्ययन)', '3 Hours (Intensive Learning)':'3 घंटे (गहन अभ्यास)',
  '5 Hours (Mastery Pack)':'5 घंटे (विस्तृत अभ्यास पैक)', 'Live price unavailable. Confirm the server price before paying.':'वर्तमान मूल्य उपलब्ध नहीं है। भुगतान से पहले सर्वर पर दिखाई गई राशि की पुष्टि करें।',
  'Select Session Date':'सत्र की तारीख चुनें', 'Select Available Time Slot':'उपलब्ध समय चुनें',
  'Choose an available time.':'उपलब्ध समय चुनें।', 'Checking availability…':'उपलब्धता जाँची जा रही है…',
  'Morning Sessions':'सुबह के सत्र', 'Afternoon Sessions':'दोपहर के सत्र', 'Night Sessions':'रात के सत्र',
  'No slots available on this date.':'इस तारीख को कोई समय उपलब्ध नहीं है।', 'Retry availability':'फिर से उपलब्धता जाँचें',
  'Mentor Dashboard':'मेंटर डैशबोर्ड', 'Welcome to Mentor':'Mentor में आपका स्वागत है', 'Your next appointment':'आपका अगला सत्र',
  'No upcoming appointment':'कोई आगामी सत्र नहीं है', 'Review bookings':'बुकिंग की समीक्षा करें', 'Manage availability':'उपलब्धता प्रबंधित करें',
  'Your learning workspace':'आपका शिक्षण कार्यक्षेत्र', 'Mentor workspace':'मेंटर कार्यक्षेत्र',
  'Open':'खोलें', 'Close':'बंद करें', 'Refresh':'फिर लोड करें', 'Open My Sessions':'मेरे सत्र खोलें', 'My sessions':'मेरे सत्र',
  'Find a booking':'बुकिंग खोजें', 'Upcoming':'आगामी', 'Completed':'पूर्ण', 'Cancelled or refunded':'रद्द या धनवापसी',
  'Awaiting outcome or rescheduling':'परिणाम या नया समय लंबित', 'Past appointment · awaiting outcome':'बीता सत्र · परिणाम लंबित',
  'Awaiting outcome':'परिणाम लंबित', 'Outcome needs review':'परिणाम की समीक्षा ज़रूरी', 'Awaiting Mentor approval':'मेंटर की पुष्टि लंबित',
  'Awaiting meeting link':'मीटिंग लिंक लंबित', 'Meeting link available':'मीटिंग लिंक उपलब्ध', 'Appointment confirmed':'समय की पुष्टि हुई',
  'Rescheduling requested':'नया समय प्रस्तावित', 'Record session outcome':'सत्र का परिणाम दर्ज करें',
  'Paid bookings awaiting approval':'पुष्टि की प्रतीक्षा में भुगतान वाली बुकिंग', 'Unpaid or still verifying':'भुगतान नहीं हुआ या सत्यापन लंबित',
  'Show more bookings':'और बुकिंग दिखाएं', 'No bookings here.':'इस श्रेणी में कोई बुकिंग नहीं है।',
  'Booking chat':'बुकिंग चैट', 'View conversation history':'बातचीत का इतिहास देखें',
  'Completed conversation · read-only':'पूर्ण सत्र की बातचीत · केवल पढ़ें', 'All chats':'सभी चैट',
  'Load older messages':'पुराने संदेश दिखाएं', 'Send':'भेजें', 'Copy':'कॉपी करें', 'Retry':'फिर प्रयास करें',
  'Connecting…':'जोड़ रहे हैं…', 'Connected':'जुड़ गया', 'Reconnecting…':'फिर जुड़ रहे हैं…',
  'Write a message…':'संदेश लिखें…', 'Message about this booking':'इस बुकिंग के लिए संदेश', 'Booking messages':'बुकिंग संदेश',
  'Check payment status':'भुगतान की स्थिति जाँचें', 'Retry this booking':'इसी बुकिंग के लिए फिर प्रयास करें',
  'Booking reference':'बुकिंग संदर्भ', 'View payment receipt':'भुगतान की रसीद देखें',
  'Payment authentication timed out.':'भुगतान सत्यापन के लिए निर्धारित समय समाप्त हो गया।',
  'Payment verified. Your booking is awaiting Mentor confirmation.':'भुगतान सत्यापित है। बुकिंग के लिए मेंटर की पुष्टि की प्रतीक्षा है।',
  'Payment verification is pending. Check the status before making another attempt.':'भुगतान का सत्यापन लंबित है। फिर से प्रयास करने से पहले स्थिति जाँचें।',
  'Checkout closed. Check the payment status before retrying.':'Checkout बंद हो गया। फिर प्रयास करने से पहले भुगतान की स्थिति जाँचें।',
  'Payment did not complete. Check its status or retry this booking with an enabled payment method.':
    'भुगतान पूरा नहीं हुआ। उसकी स्थिति जाँचें या उपलब्ध भुगतान विधि से इसी बुकिंग के लिए फिर प्रयास करें।',
  'Rates & Availability':'दरें और उपलब्धता', 'Profile & settings':'प्रोफ़ाइल और सेटिंग', 'View as Student':'छात्र की तरह देखें',
  'Eligible refund requests within 7 days. Terms apply.':'पात्र धनवापसी अनुरोध सामान्यतः 7 दिनों में करें। शर्तें लागू हैं।'
};
Object.assign(hi, {
  'Choose a learning topic, explore free modules, or book a one-to-one appointment.':'सीखने का विषय चुनें, निःशुल्क मॉड्यूल देखें या एकल सत्र बुक करें।',
  'Topic details':'विषय का विवरण', 'Welcome':'स्वागत है',
  'Your Mentor':'आपके मेंटर', 'Ask before booking':'बुकिंग से पहले पूछें',
  'Bring one practical question, a sample without confidential details, or a skill you would like to practise. Use the session to work through it with guidance.':'एक व्यावहारिक सवाल, गोपनीय जानकारी के बिना उदाहरण या वह कौशल लाएँ जिसका अभ्यास करना चाहते हैं। सत्र में मार्गदर्शन के साथ उस पर काम करें।',
  'Scheduled time in progress':'निर्धारित समय जारी है',
  'Use 15 minutes for one question, 30 minutes for one focused task, or 1 hour for detailed practice. The 3- and 5-hour packages use one continuous appointment.':
    'एक सवाल के लिए 15 मिनट, एक काम के लिए 30 मिनट या विस्तृत अभ्यास के लिए 1 घंटा चुनें। 3 और 5 घंटे के पैक एक ही लगातार सत्र में होते हैं।',
  'Add preparation notes (optional)':'तैयारी के लिए नोट जोड़ें (वैकल्पिक)', 'What would help the Mentor prepare?':'मेंटर को तैयारी के लिए क्या जानना चाहिए?',
  'Unavailable':'उपलब्ध नहीं', ' for ':' · ', ' day':' दिन', ' days':' दिन',
  'Online session prices are not available right now. Contact support for details.':'ऑनलाइन सत्रों के मूल्य अभी उपलब्ध नहीं हैं। सहायता से जानकारी लें।',
  'Live session prices could not be loaded. Check the price in the booking form or contact support before paying.':'वर्तमान सत्र मूल्य नहीं मिले। भुगतान से पहले बुकिंग फ़ॉर्म में राशि देखें या सहायता से संपर्क करें।',
  'Live subscription prices could not be loaded. Try reloading this page or contact support.':'वर्तमान सदस्यता मूल्य नहीं मिले। पेज फिर खोलें या सहायता से संपर्क करें।',
  'There are currently no learning subscriptions available for purchase.':'अभी खरीदने के लिए कोई शिक्षण सदस्यता उपलब्ध नहीं है।',
  'These plans are available to purchase after signing in.':'साइन इन करके ये योजनाएँ खरीद सकते हैं।',
  'Live subscription prices are loading.':'वर्तमान सदस्यता मूल्य लोड हो रहे हैं।',
  'Live session prices are loading. You can also review the price in the booking form before payment.':'वर्तमान सत्र मूल्य लोड हो रहे हैं। भुगतान से पहले बुकिंग फ़ॉर्म में भी राशि देख सकते हैं।',
  'Prices are in Indian rupees (INR). The amount for your topic and duration is shown before you pay. An offered package discount is included in the price below.':
    'मूल्य भारतीय रुपये (INR) में हैं। भुगतान से पहले आपके विषय और अवधि की राशि दिखाई जाती है। लागू पैकेज छूट नीचे के मूल्य में शामिल है।',
  'Eligible refund requests should normally be submitted within seven days of purchase.':'पात्र धनवापसी अनुरोध सामान्यतः खरीद के सात दिनों के भीतर करें।',
  'Read the refund conditions':'धनवापसी की शर्तें पढ़ें',
  'Refund requests should normally be submitted within seven days of purchase, subject to eligibility and statutory consumer rights.':
    'धनवापसी अनुरोध सामान्यतः खरीद के सात दिनों के भीतर करें। पात्रता और वैधानिक उपभोक्ता अधिकार लागू हैं।',
  'A paid appointment remains subject to payment verification and Mentor confirmation.':'भुगतान वाले सत्र के लिए भुगतान का सत्यापन और मेंटर की पुष्टि ज़रूरी है।',
  'You can browse public information and selected free modules before signing in. A verified mobile number is required to book paid learning, view private records and manage subscriptions. Keep sign-in codes private and only share files or information that you have permission to use.':
    'साइन इन से पहले सार्वजनिक जानकारी और चुनिंदा निःशुल्क मॉड्यूल देख सकते हैं। भुगतान वाला सत्र बुक करने, निजी रिकॉर्ड देखने और सदस्यताएँ प्रबंधित करने के लिए सत्यापित मोबाइल नंबर चाहिए। साइन इन कोड निजी रखें और सिर्फ वही फ़ाइलें या जानकारी साझा करें जिनके उपयोग की अनुमति है।',
  'Mentoring is educational guidance. Results depend on your circumstances, practice and implementation. Completion certificates, where available, record learning completion.':
    'मार्गदर्शन का उद्देश्य शिक्षा है। परिणाम आपकी परिस्थिति, अभ्यास और अमल पर निर्भर हैं। जहाँ उपलब्ध हो, प्रमाणपत्र अध्ययन पूरा होने का रिकॉर्ड है।',
  'See plan prices and renewal terms':'योजनाओं के मूल्य और नवीनीकरण की शर्तें देखें',
  'VKS Tech verifies each request. You can check':'VKS Tech हर अनुरोध का सत्यापन करता है। स्थिति देखने के लिए',
  'for recorded refund status or contact support for an update.':'देखें या जानकारी के लिए सहायता से संपर्क करें।',
  'with the booking or payment reference and a brief explanation. Use':'और बुकिंग या भुगतान के संदर्भ के साथ संक्षिप्त कारण बताएं।',
  'to find the reference and view the payment status. Keep card details, payment PINs and one-time codes private.':
    'में संदर्भ और भुगतान की स्थिति देखें। कार्ड विवरण, भुगतान PIN और एक बार इस्तेमाल होने वाले कोड निजी रखें।',
  'Your access continues until the end of the current paid period. For a question about an existing payment, contact support with the reference.':
    'पहुँच वर्तमान भुगतान अवधि के अंत तक बनी रहती है। किसी मौजूदा भुगतान के बारे में पूछने के लिए संदर्भ के साथ सहायता से संपर्क करें।',
  'Payments & receipts':'भुगतान और रसीदें', 'My Sessions':'मेरे सत्र', 'Cancel renewal':'नवीनीकरण रद्द करें',
  'Record the actual session outcome':'सत्र का वास्तविक परिणाम दर्ज करें', 'Outcome notes (optional)':'परिणाम के नोट (वैकल्पिक)',
  'Confirm delivered session':'सत्र पूरा किए जाने की पुष्टि करें', 'Reason for review':'समीक्षा का कारण', 'Save for review':'समीक्षा के लिए सहेजें',
  'Student did not attend':'छात्र उपस्थित नहीं हुआ', 'Mentor could not deliver':'मेंटर सत्र नहीं दे पाए', 'Other outcome':'अन्य परिणाम',
  'Resource title':'सामग्री का शीर्षक', 'HTTPS link':'HTTPS लिंक', 'Resource type':'सामग्री का प्रकार',
  'Note (optional)':'नोट (वैकल्पिक)', 'Publish resource':'सामग्री साझा करें', 'Resource shared with the student.':'सामग्री छात्र के साथ साझा की गई।',
  'No messages were exchanged.':'कोई संदेश साझा नहीं किया गया।', 'Start the conversation about this booking.':'इस बुकिंग के बारे में बातचीत शुरू करें।',
  'No active booking chats. Completed conversations are in My Sessions.':'कोई सक्रिय बुकिंग चैट नहीं है। पूर्ण सत्रों की बातचीत मेरे सत्र में देखें।',
  'Loading conversations…':'बातचीत लोड हो रही है…', 'Verified bookings':'सत्यापित बुकिंग',
  'No payments match these filters.':'इन फ़िल्टर से कोई भुगतान नहीं मिला।', 'Apply filters':'फ़िल्टर लागू करें',
  'Export filtered CSV':'फ़िल्टर किए गए रिकॉर्ड का CSV', 'Search':'खोजें', 'View receipt':'रसीद देखें',
  'Payment verified':'भुगतान सत्यापित', 'Verification pending':'सत्यापन लंबित', 'Failed / unpaid':'विफल / भुगतान नहीं हुआ',
  'Refund review':'धनवापसी की समीक्षा', 'Refunded':'धनवापसी हुई', 'Join session':'सत्र में जुड़ें',
  'Session completed':'सत्र पूरा हुआ', 'New learning resource':'नई शिक्षण सामग्री', 'Session outcome needs review':'सत्र के परिणाम की समीक्षा ज़रूरी',
  'No upcoming appointment':'कोई आगामी सत्र नहीं है', 'Loading appointments…':'सत्र लोड हो रहे हैं…',
  'Your appointments, conversations and learning paths in one place.':'आपके सत्र, बातचीत और सीखने के मार्ग एक जगह।',
  'Manage appointments, student conversations and payments.':'सत्र, छात्रों की बातचीत और भुगतान प्रबंधित करें।',
  'Prepare booking':'बुकिंग तैयार करें', 'Preparing booking…':'बुकिंग तैयार हो रही है…',
  'Creating secure payment order…':'सुरक्षित भुगतान ऑर्डर बन रहा है…', 'Opening Razorpay…':'Razorpay खुल रहा है…',
  'Verifying payment…':'भुगतान सत्यापित हो रहा है…', 'View session':'सत्र देखें', 'Open chat':'चैट खोलें'
});
Object.assign(hi,{
  'Learn to use AI and Microsoft Excel in your work, build practical workplace workflows, and develop career skills such as résumé writing and interview preparation.':
    'काम में AI और Microsoft Excel का उपयोग, काम की प्रक्रियाएँ बनाना और रिज़्यूमे तथा इंटरव्यू जैसी करियर क्षमताएँ सीखें।',
  'Study flexible packaging technology and learn methods for assessing capacity, yield, waste, cost and shop-floor performance.':
    'फ्लेक्सिबल पैकेजिंग तकनीक पढ़ें और क्षमता, यील्ड, बर्बादी, लागत और उत्पादन स्थल के प्रदर्शन को मापना सीखें।',
  'Selected self-paced learning modules are free. Paid sessions are taught one-to-one. A learning subscription covers the digital topics included in its plan.':
    'चुनिंदा मॉड्यूल अपने समय पर निःशुल्क सीख सकते हैं। भुगतान वाले सत्र एकल होते हैं। सदस्यता में योजना में दिए गए डिजिटल विषय शामिल हैं।',
  'Razorpay payment collection on Mentor is exclusively for eligible online mentoring, professional education, skill development sessions and educational learning subscriptions. Industrial consulting, customized Excel automation, software development and unrelated commercial services are outside this payment scope.':
    'Mentor पर Razorpay से भुगतान केवल पात्र ऑनलाइन मार्गदर्शन, व्यावसायिक शिक्षा, कौशल विकास सत्रों और शैक्षिक सदस्यताओं के लिए लिया जाता है। औद्योगिक परामर्श, कस्टम Excel ऑटोमेशन, सॉफ़्टवेयर विकास और अन्य व्यावसायिक सेवाएँ इसके दायरे से बाहर हैं।',
  'A verified purchase activates or extends access for the period shown on the plan. Renewals are made through a new checkout. To stop renewal, sign in and choose':
    'सत्यापित खरीद से योजना में दिखाई अवधि के लिए पहुँच शुरू होती है या बढ़ती है। नवीनीकरण के लिए नया भुगतान करना होता है। नवीनीकरण रोकने के लिए साइन इन करके यहाँ जाएँ:',
  'Payments & receipts → Learning subscriptions → Cancel renewal':'भुगतान और रसीदें → शिक्षण सदस्यताएँ → नवीनीकरण रद्द करें',
  '. Cancelling renewal stops future renewals and keeps access through the end of the current paid period.':
    '। नवीनीकरण रद्द करने से आगे नवीनीकरण रुकता है और वर्तमान भुगतान अवधि के अंत तक पहुँच बनी रहती है।',
  'Choose your topic, session duration and an available appointment time. Times are shown in IST.':
    'विषय, सत्र की अवधि और उपलब्ध समय चुनें। समय भारतीय मानक समय में दिखाए जाते हैं।',
  'Review the amount and complete Razorpay Checkout. After payment is verified, the reserved time awaits Mentor confirmation.':
    'राशि देखकर Razorpay Checkout से भुगतान करें। सत्यापन के बाद आरक्षित समय की पुष्टि मेंटर करेंगे।',
  'to check confirmation, chat with the Mentor and join once the meeting link is available.':
    'खोलें, पुष्टि देखें, मेंटर से बात करें और मीटिंग लिंक आने पर जुड़ें।',
  'Sessions and subscription content are delivered online. Where a session recording is made available, you can find it in your workspace.':
    'सत्र और सदस्यता की सामग्री ऑनलाइन मिलती हैं। कोई रिकॉर्डिंग उपलब्ध कराई गई हो तो उसे अपने कार्यक्षेत्र में देखें।',
  'Contact VKS Tech customer support for questions about booking, learning access, billing, cancellation or refunds.':
    'बुकिंग, पढ़ाई की पहुँच, बिल, रद्दीकरण या धनवापसी के सवालों के लिए VKS Tech ग्राहक सहायता से संपर्क करें।',
  'Review the':'भुगतान से पहले', 'current session prices':'सत्र के वर्तमान मूल्य',
  'and the final amount shown for your selected booking before you pay. Razorpay Checkout is used exclusively for eligible online mentoring, professional education, skill development sessions and educational learning subscriptions. A paid appointment remains subject to payment verification and Mentor confirmation.':
    'और चुनी गई बुकिंग की अंतिम राशि देखें। Razorpay Checkout का उपयोग केवल पात्र ऑनलाइन मार्गदर्शन, व्यावसायिक शिक्षा, कौशल विकास सत्रों और शैक्षिक सदस्यताओं के लिए होता है। भुगतान वाले सत्र के लिए भुगतान का सत्यापन और मेंटर की पुष्टि ज़रूरी है।',
  'If you think a payment went through but its status is unclear, check':'अगर भुगतान हुआ लगता है लेकिन स्थिति साफ़ नहीं है, तो',
  'or contact support with the reference before trying again.':'देखें या दोबारा प्रयास से पहले संदर्भ संख्या के साथ सहायता से संपर्क करें।',
  'After confirmation, check':'पुष्टि के बाद', 'for the appointment in IST and the meeting link when it is available. Learning subscriptions provide access to the topics included in the plan until the displayed expiry date.':
    'में भारतीय मानक समय में सत्र और उपलब्ध होने पर मीटिंग लिंक देखें। सदस्यता में दिए विषय दिखाए गए समाप्ति दिन तक उपलब्ध हैं।',
  'Refund requests should normally be submitted within seven days of purchase, subject to eligibility and statutory consumer rights. See the':
    'धनवापसी का अनुरोध सामान्यतः खरीद के सात दिनों में करें। पात्रता और वैधानिक उपभोक्ता अधिकार लागू हैं।',
  'for the conditions and how to request a review.':'में शर्तें और समीक्षा का अनुरोध करने का तरीका देखें।',
  'for how Mentor handles your information, or':'में जानकारी के उपयोग का तरीका देखें या',
  'contact VKS Tech support':'VKS Tech सहायता से संपर्क करें',
  'This policy explains how VKS Tech handles information when you use Mentor’s':'यह नीति बताती है कि Mentor की',
  'website':'वेबसाइट', ', installed web app or related Android app.':', इंस्टॉल किए गए वेब ऐप या संबंधित Android ऐप के उपयोग पर VKS Tech जानकारी कैसे संभालता है।',
  'Phone number':'फ़ोन नंबर', '— for login via OTP (Firebase Phone Authentication).':'— OTP से साइन इन के लिए (Firebase Phone Authentication)।',
  'Account, session and learning data':'खाता, सत्र और अध्ययन की जानकारी',
  'includes profile details you provide, appointment and learning activity, booking or topic chat, staff notes, and recordings where made available.':
    'में आपके दिए प्रोफ़ाइल विवरण, सत्र और अध्ययन की गतिविधि, बुकिंग या विषय चैट, स्टाफ़ के नोट और जहाँ उपलब्ध हों रिकॉर्डिंग शामिल हैं।',
  'Payment records':'भुगतान के रिकॉर्ड',
  'include amounts, transaction identifiers, verification and refund status, subscription history, and references you provide for historical payments or support.':
    'में राशि, लेनदेन संदर्भ, सत्यापन और धनवापसी की स्थिति, सदस्यता इतिहास और पुराने भुगतान या सहायता के लिए आपके दिए संदर्भ शामिल हैं।',
  'Technical data':'तकनीकी जानकारी', '— basic device/browser info, IP (via hosting/Firebase logs), and install status if you use the PWA or Android app.':
    '— डिवाइस और ब्राउज़र की बुनियादी जानकारी, IP (होस्टिंग या Firebase लॉग से) और PWA या Android ऐप इस्तेमाल करने पर इंस्टॉलेशन की स्थिति।',
  'Optional contact info':'वैकल्पिक संपर्क जानकारी', '— if you email or message us (name, email, WhatsApp).':
    '— यदि आप ईमेल या संदेश भेजते हैं (नाम, ईमेल, WhatsApp)।',
  'We do not sell your personal data. We do not require access to your contacts, camera, or files unless you choose to upload something yourself.':
    'हम आपका व्यक्तिगत डेटा नहीं बेचते। जब तक आप खुद कुछ अपलोड न करें, हमें आपके संपर्कों, कैमरे या फ़ाइलों तक पहुँच की ज़रूरत नहीं है।',
  'To create and secure your Mentor account (OTP login).':'आपका Mentor खाता बनाने और सुरक्षित रखने के लिए (OTP साइन इन)।',
  'To deliver mentorship features: catalogue, bookings, recordings, doubt chat, and admin tools for the mentor.':
    'विषय सूची, बुकिंग, रिकॉर्डिंग, सवालों की चैट और मेंटर के प्रबंधन टूल देने के लिए।',
  'To verify Razorpay payments, review historical claims and refunds, and provide eligible session or subscription access.':
    'Razorpay भुगतान सत्यापित करने, पुराने दावों और धनवापसी की समीक्षा करने तथा पात्र सत्र या सदस्यता तक पहुँच देने के लिए।',
  'To improve reliability, prevent abuse, and respond to support requests.':'विश्वसनीयता बढ़ाने, दुरुपयोग रोकने और सहायता अनुरोधों के जवाब के लिए।',
  'Razorpay handles payment instrument details for eligible online mentoring, professional education, skill development sessions and educational learning subscriptions. Mentor records order and payment references and the data needed to verify the transaction, issue receipts and track refunds. Checkout may receive your registered mobile number as a contact.':
    'Razorpay पात्र ऑनलाइन मार्गदर्शन, व्यावसायिक शिक्षा, कौशल विकास सत्रों और शैक्षिक सदस्यताओं के लिए भुगतान साधन की जानकारी संभालता है। Mentor लेनदेन सत्यापन, रसीद और धनवापसी स्थिति के लिए ज़रूरी ऑर्डर व भुगतान संदर्भ और डेटा रखता है। Checkout संपर्क के लिए आपका पंजीकृत मोबाइल नंबर पा सकता है।',
  'for login, database and storage.':'साइन इन, डेटाबेस और भंडारण के लिए।',
  'for eligible mentoring and learning payments.':'पात्र मार्गदर्शन और शिक्षण भुगतान के लिए।',
  'Hosting and delivery providers':'होस्टिंग और सेवा प्रदाता',
  'for our website, plus the meeting provider or WhatsApp when you choose to use those links.':
    'हमारी वेबसाइट के लिए, और यदि आप उनके लिंक इस्तेमाल करें तो मीटिंग प्रदाता या WhatsApp।',
  'These providers process data under their own privacy policies and applicable law.':'ये प्रदाता अपनी गोपनीयता नीतियों और लागू कानून के अनुसार डेटा संभालते हैं।',
  'We use HTTPS and access controls to restrict private Mentor records to the relevant account and authorized Mentor staff. Browser storage supports preferences, sign-in and remembered-device features.':
    'हम HTTPS और पहुँच नियंत्रण से निजी Mentor रिकॉर्ड संबंधित खाते और अधिकृत Mentor स्टाफ़ तक सीमित रखते हैं। ब्राउज़र भंडारण से पसंद, साइन इन और याद रखे गए उपकरण की सुविधाएँ चलती हैं।',
  'We keep account and mentorship data while your account is active and as needed for mentorship, legal, or dispute purposes. You may request deletion (see below).':
    'खाता सक्रिय रहने तक और मार्गदर्शन, कानूनी या विवाद संबंधी ज़रूरत के लिए खाता व मार्गदर्शन डेटा रखते हैं। हटाने का अनुरोध कर सकते हैं (नीचे देखें)।',
  'Subject to applicable law, you may request:':'लागू कानून के अनुसार, आप अनुरोध कर सकते हैं:',
  'Access to data we hold about you':'हमारे पास आपके बारे में रखे डेटा की पहुँच',
  'Correction of inaccurate data':'गलत डेटा में सुधार',
  'Deletion of your account and related data':'खाते और संबंधित डेटा को हटाना',
  'and identify your Mentor account. Support may need to verify your identity before acting on a request.':
    'पर ईमेल करें और अपना Mentor खाता बताएं। अनुरोध पर काम करने से पहले सहायता आपकी पहचान जाँच सकती है।',
  'Mentor is aimed at adults and working professionals. It is not directed at children under 13 (or under 16 where required). We do not knowingly collect data from children.':
    'Mentor वयस्कों और कार्यरत पेशेवरों के लिए है। यह 13 साल से कम बच्चों के लिए नहीं है, या जहाँ आवश्यक हो वहाँ 16 साल से कम बच्चों के लिए नहीं है। हम जानबूझकर बच्चों से डेटा नहीं लेते।',
  'to review your appointment and respond to a proposed time change. To request cancellation or a different time, contact support or use your booking chat when available. Include the booking reference and appointment time.':
    'में सत्र देखें और नए समय का जवाब दें। रद्द करने या समय बदलने के लिए सहायता से संपर्क करें या उपलब्ध हो तो बुकिंग चैट का उपयोग करें। बुकिंग संदर्भ और सत्र का समय बताएं।',
  'To stop future renewals, select':'आगे के नवीनीकरण रोकने के लिए',
  'in your Mentor account. Your access continues until the end of the current paid period. For a question about an existing payment, contact support with the reference.':
    'अपने Mentor खाते में चुनें। पहुँच वर्तमान भुगतान अवधि के अंत तक बनी रहती है। किसी मौजूदा भुगतान के बारे में पूछने के लिए संदर्भ के साथ सहायता से संपर्क करें।'
});

Object.assign(hi, {
  "Payments": "भुगतान",
  "Loading…": "लोड हो रहा है…",
  "Try again": "फिर प्रयास करें",
  "Your transactions and receipts": "आपके लेनदेन और रसीदें",
  "Verified transactions, booking attempts and historical claims": "सत्यापित लेनदेन, बुकिंग प्रयास और पुराने दावे",
  "Name, mobile or reference": "नाम, मोबाइल या संदर्भ",
  "All payment states": "भुगतान की सभी स्थितियाँ",
  "From (IST)": "से (IST)",
  "Through (IST)": "तक (IST)",
  "Status": "स्थिति",
  "Verified payments": "सत्यापित भुगतान",
  "Awaiting approval": "पुष्टि लंबित",
  "Previous": "पिछला",
  "Next": "अगला",
  "Unpaid": "बकाया",
  "Abandoned": "अधूरा छोड़ दिया",
  "Payment failed": "भुगतान विफल",
  "Refund requires review": "धनवापसी की समीक्षा ज़रूरी है",
  "Manual claim pending": "मैन्युअल दावे की समीक्षा लंबित",
  "Manual claim approved": "मैन्युअल दावा स्वीकृत",
  "Manual claim rejected": "मैन्युअल दावा अस्वीकृत",
  "Verified Razorpay": "सत्यापित Razorpay",
  "Razorpay attempt": "Razorpay भुगतान प्रयास",
  "Historical manual claim": "पुराना मैन्युअल दावा",
  "References": "संदर्भ",
  "Copied": "कॉपी हो गया",
  "Reconcile capture": "कैप्चर की स्थिति मिलाएँ",
  "Resolve review": "समीक्षा का परिणाम दर्ज करें",
  "Approve manual claim": "मैन्युअल दावा स्वीकार करें",
  "Reject manual claim": "मैन्युअल दावा अस्वीकार करें",
  "Subscriptions": "सदस्यताएँ",
  "No active subscription.": "कोई सक्रिय सदस्यता नहीं है।",
  "Renewal cancelled.": "नवीनीकरण रद्द हो गया।",
  "Cancel future renewal while keeping the current access period?": "मौजूदा पहुँच अवधि बनाए रखते हुए आगे का नवीनीकरण रद्द करें?",
  "Open booking": "बुकिंग खोलें",
  "Read-only view. You remain signed in as the Mentor.": "केवल पढ़ने का दृश्य। आप मेंटर के रूप में साइन इन हैं।",
  "Student mobile": "छात्र का मोबाइल नंबर",
  "Find student": "छात्र खोजें",
  "Exit Student View": "छात्र दृश्य बंद करें",
  "Student profile": "छात्र की प्रोफ़ाइल",
  "Booked sessions": "बुक किए गए सत्र",
  "No secure bookings.": "कोई सुरक्षित बुकिंग नहीं है।",
  "No payment records.": "भुगतान का कोई रिकॉर्ड नहीं है।",
  "Load older payments": "पुराने भुगतान देखें",
  "Enter the student’s registered mobile number.": "छात्र का पंजीकृत मोबाइल नंबर डालें।",
  "Your profile": "आपकी प्रोफ़ाइल",
  "Name": "नाम",
  "Your name": "आपका नाम",
  "Date of birth": "जन्मतिथि",
  "Education": "शिक्षा",
  "Profession": "पेशा",
  "— Select —": "— चुनें —",
  "Student": "छात्र",
  "Private": "निजी क्षेत्र",
  "Government": "सरकारी क्षेत्र",
  "Company name": "कंपनी का नाम",
  "Optional": "वैकल्पिक",
  "Email": "ईमेल",
  "Gallery": "गैलरी",
  "Camera / Selfie": "कैमरा / सेल्फ़ी",
  "Device security": "उपकरण की सुरक्षा",
  "Password & fingerprint work only on this device after first OTP login.": "पहली बार OTP से साइन इन करने के बाद पासवर्ड और फ़िंगरप्रिंट केवल इस उपकरण पर काम करते हैं।",
  "Change device password": "उपकरण का पासवर्ड बदलें",
  "New password (min 4)": "नया पासवर्ड (कम से कम 4 अक्षर)",
  "Confirm new password": "नए पासवर्ड की पुष्टि करें",
  "Update password": "पासवर्ड बदलें",
  "Fingerprint login": "फ़िंगरप्रिंट से साइन इन",
  "Enable": "चालू करें",
  "Disable": "बंद करें",
  "Save profile": "प्रोफ़ाइल सहेजें",
  "All fields are optional.": "सभी फ़ील्ड वैकल्पिक हैं।",
  "Enabled on this device": "इस उपकरण पर चालू है",
  "Not supported": "उपलब्ध नहीं है",
  "Not enabled": "चालू नहीं है",
  "Profile saved": "प्रोफ़ाइल सहेजी गई",
  "Profile saved. Photo is stored on this device only.": "प्रोफ़ाइल सहेजी गई। फ़ोटो केवल इसी उपकरण पर रखी गई है।",
  "Password min 4 characters": "पासवर्ड में कम से कम 4 अक्षर रखें",
  "Passwords do not match": "पासवर्ड मेल नहीं खाते",
  "Device password updated": "उपकरण का पासवर्ड बदल गया",
  "Fingerprint enabled": "फ़िंगरप्रिंट चालू हो गया",
  "Fingerprint setup failed": "फ़िंगरप्रिंट सेट नहीं हो सका",
  "Fingerprint disabled": "फ़िंगरप्रिंट बंद हो गया",
  "Add time off": "अवकाश जोड़ें",
  "Edit time off": "अवकाश बदलें",
  "From date": "शुरू होने की तारीख",
  "Through date": "आखिरी तारीख",
  "Full day": "पूरा दिन",
  "Start time (IST)": "शुरू होने का समय (IST)",
  "End time (IST)": "समाप्ति का समय (IST)",
  "Private reason (optional)": "निजी कारण (वैकल्पिक)",
  "Save time off": "अवकाश सहेजें",
  "Clear form": "फ़ॉर्म साफ़ करें",
  "Checkout hold (minutes)": "भुगतान के लिए आरक्षण (मिनट)",
  "Save hold duration": "आरक्षण की अवधि सहेजें",
  "Previous month": "पिछला महीना",
  "Next month": "अगला महीना",
  "Loading calendar…": "कैलेंडर लोड हो रहा है…",
  "Available": "उपलब्ध",
  "Partially booked": "आंशिक रूप से बुक",
  "Fully booked": "पूरा बुक",
  "Full day off": "पूरे दिन का अवकाश",
  "Partial time off": "दिन के कुछ समय का अवकाश",
  "Past date": "बीती तारीख",
  "Replacement proposed": "नया समय प्रस्तावित",
  "Open meeting link": "मीटिंग लिंक खोलें",
  "No appointments for this date.": "इस तारीख पर कोई सत्र नहीं है।",
  "Available working windows": "काम के लिए उपलब्ध समय",
  "No times for this duration.": "इस अवधि के लिए कोई समय उपलब्ध नहीं है।",
  "Availability could not load. Try again.": "उपलब्ध समय लोड नहीं हुए। फिर प्रयास करें।",
  "That time is no longer available. Choose another slot.": "यह समय अब उपलब्ध नहीं है। कोई और समय चुनें।",
  "Your slot hold expired. Choose an available time.": "अस्थायी आरक्षण की अवधि पूरी हुई। उपलब्ध समय चुनें।",
  "This slot is reserved while payment is resolved.": "भुगतान की स्थिति तय होने तक यह समय आरक्षित है।",
  "New paid booking": "भुगतान वाली नई बुकिंग",
  "Replacement accepted": "नया समय स्वीकार हुआ",
  "Replacement declined": "नया समय स्वीकार नहीं हुआ",
  "Booking cancelled": "बुकिंग रद्द हुई",
  "Payment refunded": "भुगतान की राशि लौटाई गई",
  "Booking update": "बुकिंग का अपडेट",
  "Mark all read": "सभी पढ़े हुए मानें",
  "Mark read": "पढ़ा हुआ मानें",
  "Open Payments": "भुगतान खोलें",
  "Show older notifications": "पुरानी सूचनाएँ दिखाएं",
  "Manage workspace": "कार्यक्षेत्र प्रबंधित करें",
  "Account and application preferences": "खाते और ऐप की प्राथमिकताएँ",
  "Light / dark theme": "हल्की / गहरी थीम",
  "Sign out": "साइन आउट",
  "View a student": "छात्र का दृश्य खोलें",
  "Learning and subscriptions": "शिक्षण और सदस्यताएँ",
  "Appointment to be arranged": "सत्र का समय तय होना है",
  "Payment period from (IST)": "भुगतान अवधि की शुरुआत (IST)",
  "Update totals": "कुल राशि अपडेट करें",
  "Paid appointments": "भुगतान वाले सत्र",
  "Past appointments": "बीते सत्र",
  "Verified paid bookings": "सत्यापित भुगतान वाली बुकिंग",
  "Unread messages": "बिना पढ़े संदेश",
  "Selected dates": "चुनी गई तारीखें",
  "Refunds to review": "समीक्षा के लिए धनवापसी",
  "Awaiting confirmation": "पुष्टि की प्रतीक्षा",
  "Paid bookings": "भुगतान वाली बुकिंग",
  "Receipts": "रसीदें",
  "View your history": "अपना इतिहास देखें",
  "You’re offline. Reconnect and try again.": "आप ऑफ़लाइन हैं। फिर से जुड़ें और प्रयास करें।",
  "Your sign-in expired. Verify your phone to continue.": "साइन इन की अवधि पूरी हुई। जारी रखने के लिए मोबाइल सत्यापित करें।",
  "The service is temporarily unavailable. Try again.": "सेवा अभी उपलब्ध नहीं है। फिर प्रयास करें।",
  "The request timed out. Try again.": "अनुरोध का समय समाप्त हो गया। फिर प्रयास करें।",
  "We couldn’t load this data. Try again.": "डेटा लोड नहीं हो सका। फिर प्रयास करें।",
  "Please describe your problem briefly before paying": "भुगतान से पहले अपनी समस्या संक्षेप में बताएं",
  "Select an available appointment before payment.": "भुगतान से पहले उपलब्ध सत्र का समय चुनें।",
  "Calculated Fee (Live Admin Rate)": "वर्तमान दर से निकला शुल्क"
});

Object.assign(hi, { Estimate:'अनुमान', 'package discount':'पैकेज छूट', 'Base rate':'मूल दर', hour:'घंटा' });

const bindings = new Set();
const known = new WeakMap();
const attributes = new Map();
const language = () => {
  try { return localStorage.getItem('mentor_lang') || document.documentElement.lang || 'en'; }
  catch { return document.documentElement.lang || 'en'; }
};
const text = value => language() === 'hi' && Object.hasOwn(hi,value) ? hi[value] : value;
function bind(node, original) {
  if (!node || !Object.hasOwn(hi, original)) return;
  if (known.has(node)) known.get(node).original = original;
  else {
    const binding = { node, original };
    known.set(node,binding);
    bindings.add(binding);
  }
  node.data = text(original);
}
function createLabel(label) {
  const node = document.createTextNode(label);
  bind(node,label);
  return node;
}
function attribute(element, name, original) {
  if (!element || !Object.hasOwn(hi, original)) return;
  if (!attributes.has(element)) attributes.set(element, new Map());
  attributes.get(element).set(name, original);
  element.setAttribute(name, text(original));
}
function scan(root) {
  for (const element of root.querySelectorAll('[placeholder],[aria-label],[title]')) {
    for (const name of ['placeholder','aria-label','title']) {
      if (!attributes.get(element)?.has(name)) attribute(element, name, element.getAttribute(name));
    }
  }
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.parentElement?.closest('script,style,noscript,input,textarea,[data-i18n]')) continue;
    const value = node.data.trim();
    if (!Object.hasOwn(hi,value) || known.has(node)) continue;
    const binding = { node, original:value, before:node.data.match(/^\s*/)[0], after:node.data.match(/\s*$/)[0] };
    known.set(node,binding);
    bindings.add(binding);
    node.data = binding.before + text(value) + binding.after;
  }
}
function apply() {
  for (const [element, labels] of attributes) {
    if (!element.isConnected) { attributes.delete(element); continue; }
    for (const [name, original] of labels) element.setAttribute(name, text(original));
  }
  for (const row of bindings) {
    if (!row.node.isConnected) { bindings.delete(row); continue; }
    row.node.data = (row.before || '') + text(row.original) + (row.after || '');
  }
}
window.MentorLocale = { text, label:createLabel, apply, language, bind, scan, attribute, supported:Object.keys(hi) };
window.MG = window.MG || {};
window.MG.launchText = text;
function start() {
  const standalone = document.body.classList.contains('public-info');
  const app = document.getElementById('mobilePrompt');
  if (!app) {
    for (const root of document.querySelectorAll('main,header,footer')) scan(root);
  } else {
    scan(app);
    document.querySelectorAll('[data-launch-text],#fastBookingCard,#pricingAdminModal').forEach(scan);
  }
  const sync = () => {
    const lang = language() === 'hi' ? 'hi' : 'en';
    if (standalone && ['en','hi'].includes(language()) && document.documentElement.lang !== lang) document.documentElement.lang = lang;
    apply();
    document.dispatchEvent(new Event('mentor-language-changed'));
  };
  if (standalone) {
    const header = document.querySelector('.public-header .public-wrap');
    const control = document.createElement('button');
    control.type = 'button';
    control.className = 'public-language';
    control.textContent = 'English / हिन्दी';
    control.addEventListener('click', () => {
      localStorage.setItem('mentor_lang',language() === 'hi' ? 'en' : 'hi');
      sync();
    });
    header?.append(control);
  }
  new MutationObserver(sync).observe(document.documentElement, { attributes:true, attributeFilter:['lang'] });
  window.addEventListener('storage', event => {
    if (event.key !== 'mentor_lang') return;
    window.MG.applyLang?.();
    if (!window.MG.applyLang && ['en','hi'].includes(language())) document.documentElement.lang = language();
    sync();
  });
  sync();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{ once:true });
else start();
})(window, document);
