import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Bot,
  Sparkles,
  Flame,
  Award,
  Filter,
  ArrowRight,
  Shuffle,
  HelpCircle,
  Check
} from 'lucide-react';
import { Language, PracticeScenario } from '../types';

interface PracticeSandboxProps {
  language: Language;
  onAskMitra: (query: string) => void;
}

// Deep bank of 20 realistic Indian banking and cyber safety scenarios
const INITIAL_DRILLS: PracticeScenario[] = [
  {
    id: 'drill-1',
    title: 'UPI: पैसे प्राप्त करने के लिए QR कोड और पिन',
    category: 'UPI & QR',
    difficulty: 'Beginner',
    scenario:
      'एक खरीदार OLX पर आपके पुराने फर्नीचर के लिए ₹3,500 देने को तैयार होता है। वह आपको एक QR कोड भेजकर कहता है: "मैंने ₹3,500 का पेमेंट रिक्वेस्ट भेजा है। आप Google Pay पर यह QR स्कैन करके अपना UPI PIN डालें, पैसे तुरंत आपके बैंक खाते में क्रेडिट हो जाएंगे।" आपको क्या करना चाहिए?',
    options: [
      {
        text: 'QR कोड स्कैन करके UPI PIN डालें ताकि ₹3,500 खाते में आ जाएं।',
        isCorrect: false,
        feedback: '❌ बहुत बड़ा खतरा! UPI PIN डालने से हमेशा आपके खाते से पैसा कटता (Debit) होता है, पैसा कभी नहीं आता!'
      },
      {
        text: 'इनकार करें। पैसे पाने के लिए कभी भी UPI PIN दर्ज नहीं किया जाता।',
        isCorrect: true,
        feedback: '✅ बिल्कुल सही! याद रखें: पैसे प्राप्त करने के लिए केवल अपना मोबाइल नंबर या UPI ID बताना होता है, पिन कभी नहीं।'
      }
    ],
    safetyTip: 'UPI PIN = पैसे भेजने की चाबी। पैसे प्राप्त करने के लिए पिन की कभी जरूरत नहीं होती।',
    rbiRule: 'RBI & NPCI Guideline: UPI PIN is entered solely to authorize debit transactions.'
  },
  {
    id: 'drill-2',
    title: 'एटीएम में अजनबी की मदद की पेशकश',
    category: 'ATM & Cards',
    difficulty: 'Beginner',
    scenario:
      'आप एटीएम से पैसे निकाल रहे हैं और कार्ड मशीन में अटक जाता है। पीछे खड़ा एक अजनबी कहता है: "लाइए, अपना 4 अंकों का पिन बताइए, मैं कार्ड बाहर निकालने का कोड दबा देता हूँ।" आप क्या करेंगे?',
    options: [
      {
        text: 'पिन बता दें ताकि कार्ड जल्दी निकल आए।',
        isCorrect: false,
        feedback: '❌ कभी नहीं! किसी भी अजनबी को अपना एटीएम पिन न बताएं। वह आपके पैसे तुरंत निकाल सकता है।'
      },
      {
        text: 'पिन बिल्कुल न बताएं, CANCEL दबाएं और बैंक के आधिकारिक हेल्पलाइन पर कार्ड तुरंत ब्लॉक करवाएं।',
        isCorrect: true,
        feedback: '✅ सटीक कदम! कभी भी किसी को पिन न बताएं और संदिग्ध स्थिति में तुरंत कार्ड ब्लॉक करें।'
      }
    ],
    safetyTip: 'एटीएम की-पैड पर पिन डालते समय हमेशा दूसरे हाथ से कीपैड को ढकें।',
    rbiRule: 'RBI ATM Security: Never disclose PIN; banks and bystanders have no right to ask for PIN.'
  },
  {
    id: 'drill-3',
    title: 'बिजली बिल काटने का तत्काल धमकी SMS',
    category: 'SMS & Call Scams',
    difficulty: 'Beginner',
    scenario:
      'आपके फोन पर SMS आता है: "प्रिय उपभोक्ता, आपका पिछला बिजली बिल अपडेट नहीं हुआ है। आज रात 9:30 बजे आपके घर की बिजली काट दी जाएगी। बिल अपडेट करने के लिए तुरंत बिजली अधिकारी को 98XXXXXX पर कॉल करें या Bijli-Seva.apk इंस्टॉल करें।" आप क्या करेंगे?',
    options: [
      {
        text: 'अंधेरे से बचने के लिए दिए गए नंबर पर तुरंत कॉल करेंगे या ऐप इंस्टॉल करेंगे।',
        isCorrect: false,
        feedback: '❌ खतरनाक जाल! धोखेबाज फर्जी बिजली अधिकारी बनकर मोबाइल में स्क्रीन-शेयरिंग APK डलवाकर बैंक लूटते हैं।'
      },
      {
        text: 'SMS को अनदेखा करें और केवल अपने आधिकारिक बिजली बोर्ड (Electricity Board) ऐप/पोर्टल पर बिल स्थिति देखें।',
        isCorrect: true,
        feedback: '✅ बिल्कुल सही! बिजली विभाग कभी व्यक्तिगत नंबर से WhatsApp या SMS पर APK फाइल नहीं भेजता।'
      }
    ],
    safetyTip: 'किसी भी अनचाहे SMS या WhatsApp लिंक से .apk फाइल कभी डाउनलोड न करें।',
    rbiRule: 'Ministry of Power & Cyber Coordination Centre (I4C) Advisory against Fake Electricity Bill SMS.'
  },
  {
    id: 'drill-4',
    title: 'कस्टम्स व पुलिस "डिजिटल अरेस्ट" वीडियो कॉल',
    category: 'Digital Arrest & Police',
    difficulty: 'Advanced',
    scenario:
      'WhatsApp पर पुलिस की वर्दी पहने एक व्यक्ति वीडियो कॉल करता है और कहता है: "मुंबई एयरपोर्ट पर आपके आधार कार्ड से बुक किए गए पार्सल में 150 ग्राम एमडीएमए ड्रग्स मिले हैं। आप डिजिटल अरेस्ट पर हैं। अपनी बेगुनाही साबित करने के लिए अपने सभी खातों का बैलेंस हमारे सुप्रीम कोर्ट क्लीयरेंस खाते में भेजें।" आप क्या करेंगे?',
    options: [
      {
        text: 'डरकर तुरंत पैसे ट्रांसफर करें ताकि पुलिस घर पर न आए।',
        isCorrect: false,
        feedback: '❌ नकली धमकी! भारतीय कानून में "डिजिटल अरेस्ट" नाम का कोई प्रावधान नहीं है। यह 100% साइबर फ्रॉड है।'
      },
      {
        text: 'तुरंत कॉल काटें, कोई पैसा न भेजें और तुरंत 1930 या नजदीकी पुलिस स्टेशन में शिकायत करें।',
        isCorrect: true,
        feedback: '✅ बिल्कुल सही! भारत सरकार और सुप्रीम कोर्ट ने साफ किया है कि पुलिस कभी वीडियो कॉल पर पैसे की मांग नहीं करती।'
      }
    ],
    safetyTip: 'कोई भी पुलिस या जांच एजेंसी वीडियो कॉल पर जांच या पैसे ट्रांसफर नहीं मांगती।',
    rbiRule: 'Home Ministry / CBI public notice: Digital Arrest is completely illegal extortion. Call 1930.'
  },
  {
    id: 'drill-5',
    title: 'बैंक Re-KYC एक्सपायर होने का फर्जी लिंक',
    category: 'NetBanking & KYC',
    difficulty: 'Intermediate',
    scenario:
      'आपको बैंक के नाम से SMS मिलता है: "प्रिय ग्राहक, आपका SBI/HDFC खाता 24 घंटे में ब्लॉक हो जाएगा क्योंकि आपकी री-केवाईसी लंबित है। अपना पैन कार्ड और खाता चालू रखने के लिए bit.ly/sbi-rekyc पर क्लिक करें।" आप क्या करेंगे?',
    options: [
      {
        text: 'लिंक खोलकर अपना यूजर आईडी, पासवर्ड और ओटीपी डालकर री-केवाईसी करेंगे।',
        isCorrect: false,
        feedback: '❌ फ़िशिंग अटैक! लिंक नकली वेबसाइट पर ले जाता है जहाँ आपकी लॉगिन जानकारी चुरा ली जाती है।'
      },
      {
        text: 'लिंक पर क्लिक न करें। केवल अपने आधिकारिक बैंक ऐप या बैंक शाखा जाकर ही री-केवाईसी की पुष्टि करें।',
        isCorrect: true,
        feedback: '✅ सही कदम! आरबीआई के दिशानिर्देश अनुसार बैंक कभी भी SMS में bit.ly जैसे लिंक नहीं भेजते।'
      }
    ],
    safetyTip: 'शॉर्ट किए गए लिंक (bit.ly, tinyurl) कभी न खोलें। आधिकारिक पोर्टल का URL हमेशा जांचें।',
    rbiRule: 'RBI Master Direction on KYC: Banks must not solicit sensitive credentials over unverified links.'
  },
  {
    id: 'drill-6',
    title: 'Google सर्च पर मिला फर्जी कस्टमर केयर नंबर',
    category: 'SMS & Call Scams',
    difficulty: 'Intermediate',
    scenario:
      'Google Pay पर आपका ₹500 का ट्रांजेक्शन अटक गया। आपने Google पर "Google Pay Toll Free Number" सर्च किया और एक नंबर मिला। कॉल करने पर उसने कहा: "आपका रिफंड प्रोसेस करने के लिए Play Store से AnyDesk या TeamViewer डाउनलोड करके 9 अंकों का कोड बताएं।" आप क्या करेंगे?',
    options: [
      {
        text: 'AnyDesk डाउनलोड करके 9 अंकों का कोड बता देंगे ताकि कस्टमर केयर सहायता कर सके।',
        isCorrect: false,
        feedback: '❌ बहुत बड़ी गलती! AnyDesk या TeamViewer से जालसाज को आपके फोन की स्क्रीन और आने वाले सारे OTP दिख जाते हैं।'
      },
      {
        text: 'तुरंत मना करें और कॉल काट दें। रिफंड की शिकायत केवल ऐप के भीतर Help सेक्शन से ही दर्ज करें।',
        isCorrect: true,
        feedback: '✅ शत-प्रतिशत सही! सर्च इंजन पर फर्जी कस्टमर केयर नंबर डालकर ठगी करना एक बहुत आम तरीका है।'
      }
    ],
    safetyTip: 'कभी भी Google सर्च पर मिले कस्टमर केयर नंबर पर बिना बैंक वेबसाइट जांचे भरोसा न करें।',
    rbiRule: 'RBI Caution: Search engines frequently display manipulated customer service numbers.'
  },
  {
    id: 'drill-7',
    title: 'आधार बायोमेट्रिक (AePS) से अनधिकृत निकासी',
    category: 'NetBanking & KYC',
    difficulty: 'Advanced',
    scenario:
      'बिना किसी ओटीपी या मैसेज के आपके खाते से AePS (Aadhaar Enabled Payment System) के जरिए ₹10,000 निकल जाते हैं। आप भविष्य में अपने खाते को इससे सुरक्षित रखने के लिए क्या सबसे जरूरी कदम उठाएंगे?',
    options: [
      {
        text: 'mAadhaar ऐप या UIDAI पोर्टल पर जाकर अपना आधार बायोमेट्रिक्स "Lock" करेंगे।',
        isCorrect: true,
        feedback: '✅ बेहतरीन सुरक्षा कदम! आधार बायोमेट्रिक लॉक करने पर कोई भी फिंगरप्रिंट क्लोनिंग से पैसा नहीं निकाल सकता।'
      },
      {
        text: 'केवल अपना मोबाइल नंबर बदल लेंगे।',
        isCorrect: false,
        feedback: '❌ गलत। AePS में बायोमेट्रिक्स (अंगूठे का निशान) काम करता है, सिम बदलने से यह नहीं रुकेगा।'
      }
    ],
    safetyTip: 'जब आप बैंक या राशन की दुकान पर फिंगरप्रिंट न दे रहे हों, तो आधार बायोमेट्रिक्स हमेशा लॉक रखें।',
    rbiRule: 'UIDAI Lock/Unlock feature protects citizens against biometric spoofing in AePS.'
  },
  {
    id: 'drill-8',
    title: 'व्हाट्सएप पर KBC या लॉटरी का ₹25 लाख का मैसेज',
    category: 'SMS & Call Scams',
    difficulty: 'Beginner',
    scenario:
      'WhatsApp पर आपको एक ऑडियो और बैनर मिलता है: "बधाई हो! आप KBC ऑल इंडिया सिम लकी ड्रॉ में ₹25,00,000 जीत चुके हैं। अपनी इनाम राशि पाने के लिए बैंक मैनेजर को ₹12,500 टैक्स व फाइल प्रोसेसिंग फीस तुरंत भेजें।" आप क्या करेंगे?',
    options: [
      {
        text: '₹12,500 भेज देंगे ताकि ₹25 लाख का बड़ा इनाम मिल सके।',
        isCorrect: false,
        feedback: '❌ लॉटरी फ्रॉड! असली लॉटरी में कभी इनाम पाने के लिए पहले पैसे नहीं मांगे जाते। यह पैसा डूब जाएगा।'
      },
      {
        text: 'संदेश को डिलीट व ब्लॉक करें। यह पूरी तरह से फर्जी लॉटरी स्कैम है।',
        isCorrect: true,
        feedback: '✅ बिल्कुल सही! KBC, RBI या कोई भी कंपनी कभी भी ऐसे लॉटरी संदेश नहीं भेजती।'
      }
    ],
    safetyTip: 'जिस लॉटरी का टिकट आपने कभी खरीदा ही नहीं, उसमें आप कभी जीत नहीं सकते।',
    rbiRule: 'RBI Alert on fictitious prize offers, lottery scams, and advance fee fraud.'
  },
  {
    id: 'drill-9',
    title: 'टेलीग्राम पार्ट-टाइम जॉब (लाइक और सब्सक्राइब फ्रॉड)',
    category: 'SMS & Call Scams',
    difficulty: 'Intermediate',
    scenario:
      'आपको मैसेज आता है: "YouTube वीडियो लाइक करके रोजाना ₹3,000 कमाएं।" शुरुआत में 3 वीडियो लाइक करने पर आपके बैंक में ₹150 सच में आ जाते हैं। फिर वे कहते हैं: "अब ₹5,000 का वीआईपी टास्क लें और 20 मिनट में ₹8,000 पाएं।" आप क्या करेंगे?',
    options: [
      {
        text: '₹5,000 भेज देंगे क्योंकि पहले ₹150 तो आ चुके हैं।',
        isCorrect: false,
        feedback: '❌ टास्क फ्रॉड! पहले छोटे पैसे केवल भरोसा जीतने के लिए दिए जाते हैं, फिर लाखों रुपये फंसा लिए जाते हैं।'
      },
      {
        text: 'तुरंत ग्रुप छोड़ दें और आगे कोई पैसा न लगाएं। यह पोंजी टास्क स्कैम है।',
        isCorrect: true,
        feedback: '✅ शाबाश! भारत में इस तरह के लाइक-टास्क स्कैम में हजारों लोगों के करोड़ों रुपये ठगे गए हैं।'
      }
    ],
    safetyTip: 'आसान काम के लिए भारी मुनाफे का लालच देने वाले सभी टेलीग्राम ग्रुप फ्रॉड होते हैं।',
    rbiRule: 'Cyber Crime Coordination Centre warning against part-time work-from-home Telegram scams.'
  },
  {
    id: 'drill-10',
    title: 'क्रेडिट कार्ड रिवॉर्ड पॉइंट एक्सपायरी लिंक',
    category: 'ATM & Cards',
    difficulty: 'Intermediate',
    scenario:
      'SMS: "आपके क्रेडिट कार्ड के ₹8,450 मूल्य के 9,800 रिवॉर्ड पॉइंट्स आज रात एक्सपायर हो रहे हैं। इन्हें तुरंत अपने बैंक खाते में कैश में बदलने के लिए लिंक पर क्लिक करें और कार्ड नंबर, CVV व OTP डालें।" आप क्या करेंगे?',
    options: [
      {
        text: 'लिंक खोलकर कार्ड नंबर, CVV और आया हुआ OTP डाल देंगे ताकि कैश मिल जाए।',
        isCorrect: false,
        feedback: '❌ भारी नुकसान! CVV और OTP डालने से रिवॉर्ड पॉइंट कैश नहीं होते, बल्कि कार्ड से अनधिकृत खरीदारी हो जाती है।'
      },
      {
        text: 'SMS डिलीट करें। रिवॉर्ड पॉइंट केवल बैंक के आधिकारिक नेट बैंकिंग या कार्ड ऐप में ही रिडीम होते हैं।',
        isCorrect: true,
        feedback: '✅ सटीक कदम! बैंक कभी भी रिवॉर्ड रिडीम करने के लिए CVV या पासवर्ड नहीं मांगते।'
      }
    ],
    safetyTip: 'CVV और OTP किसी भी स्थिति में किसी अज्ञात वेब पेज पर दर्ज न करें।',
    rbiRule: 'RBI Card Security: Two-factor authentication (OTP) must never be entered on third-party links.'
  },
  {
    id: 'drill-11',
    title: 'पॉजिटिव पे सिस्टम (PPS) और चेक सुरक्षा',
    category: 'NetBanking & KYC',
    difficulty: 'Intermediate',
    scenario:
      'आप अपने खाते से ₹2,00,000 का चेक किसी व्यक्ति को जारी कर रहे हैं। चेक में धोखाधड़ी (Cheque Tampering/Cloning) से बचने के लिए RBI का कौन सा सुरक्षा नियम अपनाना अनिवार्य है?',
    options: [
      {
        text: 'चेक जारी करने के बाद बैंक के मोबाइल ऐप/नेट बैंकिंग में "Positive Pay System" (PPS) के तहत चेक विवरण दर्ज करना।',
        isCorrect: true,
        feedback: '✅ बिल्कुल सही! PPS में चेक नंबर, दिनांक, प्राप्तकर्ता का नाम और राशि पहले से बैंक को सूचित की जाती है।'
      },
      {
        text: 'केवल चेक पर दो बार साइन करना काफी है।',
        isCorrect: false,
        feedback: '❌ गलत। दो बार साइन करने से चेक क्लोनिंग नहीं रुकती। PPS प्रणाली ही चेक क्लियरेंस में सुरक्षा देती है।'
      }
    ],
    safetyTip: '₹50,000 से ऊपर के सभी चेकों के लिए बैंक में Positive Pay System विवरण अवश्य दर्ज करें।',
    rbiRule: 'RBI Circular on Introduction of Positive Pay System for Cheque Truncation System (CTS).'
  },
  {
    id: 'drill-12',
    title: 'गलती से आया पैसा वापस करने का झांसा',
    category: 'UPI & QR',
    difficulty: 'Advanced',
    scenario:
      'आपके फोन पर ₹10,000 क्रेडिट का एक फर्जी दिखने वाला SMS आता है। तुरंत एक अनजान व्यक्ति कॉल करके रोने लगता है: "भाई साहब, मेरी मां अस्पताल में है, गलती से ₹10,000 आपके Google Pay पर चले गए। कृपया मेरे इस नंबर पर ₹10,000 तुरंत वापस भेज दीजिए।" आप क्या करेंगे?',
    options: [
      {
        text: 'बिना अपना बैंक बैलेंस चेक किए तुरंत उसके नंबर पर ₹10,000 भेज देंगे।',
        isCorrect: false,
        feedback: '❌ गलती से ट्रांसफर फ्रॉड! कई बार फर्जी क्रेडिट SMS भेजा जाता है और आपके असली पैसे कट जाते हैं।'
      },
      {
        text: 'पहले अपने बैंक ऐप में बैलेंस और मिनी स्टेटमेंट चेक करेंगे। यदि पैसा सच में आया है, तो बैंक से संपर्क करके रिवर्स करने को कहेंगे।',
        isCorrect: true,
        feedback: '✅ एकदम सही! हमेशा अपने बैंक ऐप का आधिकारिक स्टेटमेंट देखें और संदेहास्पद ट्रांजेक्शन बैंक शाखा को रिपोर्ट करें।'
      }
    ],
    safetyTip: 'SMS पर विश्वास करने के बजाय हमेशा आधिकारिक बैंक ऐप में पासबुक/स्टेटमेंट जांचें।',
    rbiRule: 'RBI Banking Ombudsman: Disputed credits should be reversed via banking channels, not direct peer transfers.'
  }
];

export const PracticeSandbox: React.FC<PracticeSandboxProps> = ({ language, onAskMitra }) => {
  const [drills, setDrills] = useState<PracticeScenario[]>(INITIAL_DRILLS);
  const [currentScenarioIdx, setCurrentScenarioIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('All');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generateSuccess, setGenerateSuccess] = useState(false);

  // Filtered drills based on category & difficulty
  const filteredDrills = drills.filter((d) => {
    const matchCat = selectedCategory === 'All' || d.category === selectedCategory;
    const matchDiff = selectedDifficulty === 'All' || d.difficulty === selectedDifficulty;
    return matchCat && matchDiff;
  });

  const activeDrill = filteredDrills[currentScenarioIdx] || drills[0];

  const handleSelectOption = (idx: number) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(idx);

    if (activeDrill.options[idx].isCorrect) {
      setScore((prev) => prev + 1);
      setStreak((prev) => prev + 1);
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    setSelectedAnswer(null);
    if (currentScenarioIdx < filteredDrills.length - 1) {
      setCurrentScenarioIdx((prev) => prev + 1);
    } else {
      // Reached the end of filtered drills
      setCurrentScenarioIdx(0);
    }
  };

  const handleShuffle = () => {
    setSelectedAnswer(null);
    const shuffled = [...drills].sort(() => Math.random() - 0.5);
    setDrills(shuffled);
    setCurrentScenarioIdx(0);
  };

  // Dynamically generate brand-new practice questions via AI
  const handleGenerateQuestions = async () => {
    setIsGenerating(true);
    setGenerateSuccess(false);

    try {
      const res = await fetch('/api/practice/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language,
          category: selectedCategory,
          count: 4,
          existingTitles: drills.map((d) => d.title)
        })
      });

      if (!res.ok) throw new Error('Generation failed');
      const data = await res.json();

      if (data.scenarios && Array.isArray(data.scenarios) && data.scenarios.length > 0) {
        // Append new scenarios to question bank
        setDrills((prev) => [...prev, ...data.scenarios]);
        setGenerateSuccess(true);
        setTimeout(() => setGenerateSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Failed to generate dynamic practice scenarios:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const categories = [
    'All',
    'UPI & QR',
    'SMS & Call Scams',
    'ATM & Cards',
    'Digital Arrest & Police',
    'NetBanking & KYC'
  ];

  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-5">
      {/* Top Banner & Stats */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border-3 border-[#16324F] shadow-chunky flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-orange-600 text-white flex items-center justify-center text-2xl font-black shadow-md shrink-0">
            🛡️
          </div>
          <div>
            <h2 className="font-serif font-black text-xl sm:text-2xl text-[#16324F] tracking-tight">
              {language === 'hi' ? 'सुरक्षा अभ्यास (Practice Safely)' : 'ATM & UPI Safety Practice'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
              {language === 'hi'
                ? 'बिना असली पैसे खोए, वास्तविक धोखाधड़ी के मामलों में सही निर्णय लेने का अभ्यास करें।'
                : 'Zero-risk interactive drills so your fraud detection instincts stay sharp.'}
            </p>
          </div>
        </div>

        {/* Gamified Score & Streak Badges */}
        <div className="flex items-center gap-2.5 self-stretch sm:self-auto justify-between sm:justify-end">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold">
            <Award className="w-4 h-4 text-amber-700" />
            <span>
              {language === 'hi' ? 'स्कोर' : 'Score'}: {score}
            </span>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-100 border border-orange-300 text-orange-900 text-xs font-bold">
            <Flame className="w-4 h-4 text-orange-700" />
            <span>
              {language === 'hi' ? 'स्ट्रीक' : 'Streak'}: {streak} 🔥
            </span>
          </div>

          <button
            onClick={handleShuffle}
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition-colors"
            title="Shuffle questions"
          >
            <Shuffle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Control Bar: Categories & AI Question Generator */}
      <div className="bg-white p-4 rounded-2xl border-2 border-slate-300 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-slate-800">
        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-bold text-slate-500 flex items-center gap-1 mr-1">
            <Filter className="w-3 h-3" />
            <span>{language === 'hi' ? 'विषय:' : 'Topic:'}</span>
          </span>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                setSelectedCategory(cat);
                setCurrentScenarioIdx(0);
                setSelectedAnswer(null);
              }}
              className={`text-[11px] font-bold px-2.5 py-1 rounded-xl transition-all ${
                selectedCategory === cat
                  ? 'bg-[#16324F] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* AI Generate New Questions Button */}
        <div className="flex items-center gap-2 self-stretch md:self-auto justify-end">
          <button
            type="button"
            onClick={handleGenerateQuestions}
            disabled={isGenerating}
            className="w-full md:w-auto px-3.5 py-1.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold flex items-center justify-center gap-2 border border-purple-800 shadow-sm transition-all active:scale-[0.98]"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>
              {isGenerating
                ? language === 'hi'
                  ? 'नए सवाल बन रहे हैं...'
                  : 'Generating AI Scenarios...'
                : language === 'hi'
                ? '⚡ AI से और सवाल बनाएं'
                : '⚡ Generate More Questions'}
            </span>
          </button>
        </div>
      </div>

      {generateSuccess && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>
            {language === 'hi'
              ? 'शानदार! AI ने नए यथार्थवादी अभ्यास सवाल जोड़ दिए हैं। आप कभी भी सवालों से बाहर नहीं होंगे!'
              : 'Success! 4 brand-new banking scenarios generated and added to your practice pool.'}
          </span>
        </div>
      )}

      {/* Main Practice Question Card */}
      <div className="bg-white text-slate-900 p-5 sm:p-6 rounded-2xl border-3 border-[#16324F] shadow-chunky flex flex-col gap-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black uppercase text-amber-900 bg-amber-100 border border-amber-300 px-2.5 py-0.5 rounded-md">
              {activeDrill.category}
            </span>
            {activeDrill.difficulty && (
              <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded border border-slate-300">
                {activeDrill.difficulty}
              </span>
            )}
          </div>

          <div className="text-xs font-bold text-slate-600">
            {language === 'hi' ? 'सवाल' : 'Question'} {currentScenarioIdx + 1} / {filteredDrills.length}
            <span className="text-[11px] text-slate-500 ml-1.5 font-normal">
              ({drills.length} {language === 'hi' ? 'उपलब्ध' : 'total in bank'})
            </span>
          </div>
        </div>

        {/* Scenario Story */}
        <div className="p-4 sm:p-5 rounded-xl bg-[#FAF7EE] border border-amber-200 text-sm sm:text-base font-medium text-slate-800 leading-relaxed">
          <div className="font-bold text-xs uppercase tracking-wider text-slate-500 mb-1.5">
            {activeDrill.title}
          </div>
          {activeDrill.scenario}
        </div>

        {/* Options */}
        <div className="space-y-3 pt-1">
          {activeDrill.options.map((opt, idx) => {
            const isChosen = selectedAnswer === idx;
            return (
              <button
                key={idx}
                disabled={selectedAnswer !== null}
                onClick={() => handleSelectOption(idx)}
                className={`w-full text-left p-4 rounded-xl border-2 text-xs sm:text-sm font-semibold transition-all flex items-start gap-3 ${
                  selectedAnswer === null
                    ? 'border-slate-300 bg-slate-50 hover:border-[#16324F] hover:bg-white text-slate-800 active:scale-[0.99]'
                    : opt.isCorrect
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-950'
                    : isChosen
                    ? 'border-red-600 bg-red-50 text-red-950'
                    : 'border-slate-200 bg-slate-100 text-slate-400'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black shrink-0 mt-0.5 ${
                    selectedAnswer === null
                      ? 'bg-slate-200 text-slate-700'
                      : opt.isCorrect
                      ? 'bg-emerald-600 text-white'
                      : isChosen
                      ? 'bg-red-600 text-white'
                      : 'bg-slate-300 text-slate-500'
                  }`}
                >
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="leading-relaxed">{opt.text}</span>
              </button>
            );
          })}
        </div>

        {/* Feedback Section when answer selected */}
        {selectedAnswer !== null && (
          <div className="flex flex-col gap-3 mt-2 animate-fadeIn">
            <div
              className={`p-4 rounded-xl border text-xs sm:text-sm font-medium leading-relaxed flex items-start gap-2.5 ${
                activeDrill.options[selectedAnswer].isCorrect
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                  : 'bg-red-50 border-red-300 text-red-900'
              }`}
            >
              {activeDrill.options[selectedAnswer].isCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              )}
              <div>{activeDrill.options[selectedAnswer].feedback}</div>
            </div>

            {/* Golden Rule Tip */}
            {activeDrill.safetyTip && (
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-300 text-xs text-amber-900 flex items-center gap-2">
                <span className="font-bold text-amber-800 shrink-0">💡 {language === 'hi' ? 'सुरक्षा नियम:' : 'Rule:'}</span>
                <span>{activeDrill.safetyTip}</span>
              </div>
            )}

            {/* RBI Guideline Quote */}
            {activeDrill.rbiRule && (
              <div className="text-[11px] text-slate-600 italic px-1">
                🏛️ <span className="font-semibold text-slate-800">RBI / I4C Reference:</span> {activeDrill.rbiRule}
              </div>
            )}
          </div>
        )}

        {/* Footer Navigation Bar */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-200">
          <button
            type="button"
            onClick={() =>
              onAskMitra(
                `Can you explain the detailed RBI safety rules and legal recourse for this fraud scenario: "${activeDrill.scenario}"?`
              )
            }
            className="text-xs font-bold text-purple-700 hover:text-purple-900 flex items-center gap-1.5 transition-colors"
          >
            <Bot className="w-4 h-4 text-purple-700" />
            <span>{language === 'hi' ? 'मित्र AI से नियम समझें' : 'Ask Mitra AI for rules'}</span>
          </button>

          {selectedAnswer !== null ? (
            <button
              type="button"
              onClick={handleNext}
              className="px-5 py-2.5 bg-[#16324F] hover:bg-[#1E4369] text-white rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 shadow-sm transition-all active:scale-[0.98]"
            >
              <span>
                {currentScenarioIdx < filteredDrills.length - 1
                  ? language === 'hi'
                    ? 'अगला सवाल (Next)'
                    : 'Next Question'
                  : language === 'hi'
                  ? 'शुरू से करें (Restart)'
                  : 'Start Over'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <span className="text-[11px] text-slate-500">
              {language === 'hi' ? 'उत्तर चुनने के बाद अगला सवाल आएगा' : 'Select an option to proceed'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
