// "5 tasks to automate": listicle reel for Neuraxine (AI educator persona).
// Everything editable lives here. Each script line has:
//   say: what the captions show (Hinglish, roman script)
//   tts: what the voice engine reads (Devanagari + English words), with the SAME number of words as `say`
//        so each caption word lines up with its spoken word.
// Words in `highlight` (lower-case, punctuation removed) are drawn in lime.

export type SceneId = 'hook' | 'intro' | 't1' | 't2' | 't3' | 't4' | 't5' | 'payoff' | 'cta';
export const SCENES: SceneId[] = ['hook', 'intro', 't1', 't2', 't3', 't4', 't5', 'payoff', 'cta'];

export const content = {
  brand: {name: 'Neuraxine'},

  screen: {
    hookTitle: 'Is hafte yeh *5* band karo',
    aiBlock: 'AI AGENT',
    aiLater: 'baad mein',
    payoffTitle: 'Ek din. Ek *workflow*.',
    payoffSmall: 'Koi rocket science nahi',
    ctaTitle: 'Kaunsa abhi bhi *khud* kar rahe ho?',
    ctaComment: 'Comment mein number likho',
  },

  // the 5 cards (front face)
  tasks: [
    {title: 'First reply', sub: 'Naye lead ko turant jawab', icon: 'chat'},
    {title: 'Appointment reminders', sub: '"Kal aana hai na?"', icon: 'calendar'},
    {title: 'Payment reminders', sub: 'Udhaar, bina awkwardness', icon: 'rupee'},
    {title: 'Google review', sub: 'Payment ke 2 ghante baad', icon: 'star'},
    {title: 'Daily sales report', sub: 'Subah 9 baje WhatsApp pe', icon: 'chart'},
  ],

  // made-up demo content
  demos: {
    leadName: 'Priya (New lead)',
    leadMsg: 'Hi, aapka package kitne ka hai?',
    rivalName: 'Competitor',
    rivalMsg: 'Namaste! Ye rahi price list aur offers.',
    autoReply: 'Namaste Priya! Price list ye rahi. Kab baat karein?',
    reminderMsg: 'Reminder: Kal 11:00 AM appointment hai. Confirm karein?',
    paymentMsg: 'Namaste! ₹ 4,500 pending hai. Pay link: upi/pay',
    paymentIn: '₹ 1,200 received',
    reviewMsg: 'Kaisa laga? 30 sec mein review dijiye',
    salesFile: 'sales_final_v3.xlsx',
    summary: {title: 'Daily Sales Summary', sales: '₹ 48,200', orders: '32 orders', top: 'Top: Hair spa'},
  },

  script: {
    hook: {
      say: 'Yeh 5 kaam aap abhi bhi haath se kar rahe ho? Kyun?',
      tts: 'ये 5 काम आप अभी भी हाथ से कर रहे हो? क्यों?',
    },
    intro: {
      say: 'Dekho, AI agent baad mein. Pehle yeh basic cheezein.',
      tts: 'देखो, AI एजेंट बाद में। पहले ये बेसिक चीज़ें।',
    },
    t1: {
      say: 'Ek. Naye lead ko pehla reply. Lead aaya, aapne do ghante baad reply kiya... woh tab tak kisi aur se baat kar chuka hai. WhatsApp pe auto-reply. Turant.',
      tts: 'एक। नए लीड को पहला रिप्लाई। लीड आया, आपने दो घंटे बाद रिप्लाई किया... वो तब तक किसी और से बात कर चुका है। WhatsApp पे ऑटो-रिप्लाई। तुरंत।',
    },
    t2: {
      say: "Do. Appointment reminders. 'Kal aana hai na?' Yeh call roz koi insaan kyun kare?",
      tts: "दो। अपॉइंटमेंट रिमाइंडर्स। 'कल आना है ना?' ये कॉल रोज़ कोई इंसान क्यों करे?",
    },
    t3: {
      say: 'Teen. Payment reminders. Udhaar maangna awkward lagta hai. Bot ko nahi lagta.',
      tts: 'तीन। पेमेंट रिमाइंडर्स। उधार माँगना ऑकवर्ड लगता है। बॉट को नहीं लगता।',
    },
    t4: {
      say: 'Chaar. Google review. Payment hua, do ghante baad review link. Bas.',
      tts: 'चार। गूगल रिव्यू। पेमेंट हुआ, दो घंटे बाद रिव्यू लिंक। बस।',
    },
    t5: {
      say: 'Paanch. Daily sales report. Raat ko Excel kholna band. Subah 9 baje, WhatsApp pe summary aa jaati hai.',
      tts: 'पाँच। डेली सेल्स रिपोर्ट। रात को एक्सेल खोलना बंद। सुबह 9 बजे, WhatsApp पे समरी आ जाती है।',
    },
    payoff: {
      say: 'Sach bataun toh? Inme se koi bhi rocket science nahi hai. Ek din, ek workflow.',
      tts: 'सच बताऊँ तो? इनमें से कोई भी रॉकेट साइंस नहीं है। एक दिन, एक वर्कफ़्लो।',
    },
    cta: {
      say: 'Aap inme se kaunsa abhi bhi khud kar rahe ho? Comment mein number likho.',
      tts: 'आप इनमें से कौनसा अभी भी खुद कर रहे हो? कमेंट में नंबर लिखो।',
    },
  } as Record<SceneId, {say: string; tts: string}>,

  highlight: [
    '5', 'haath', 'kyun', 'ai', 'agent', 'basic', 'ek', 'lead', 'reply', 'ghante', 'autoreply', 'turant',
    'do', 'appointment', 'reminders', 'insaan', 'teen', 'payment', 'udhaar', 'bot', 'chaar', 'google', 'review', 'link', 'bas',
    'paanch', 'daily', 'sales', 'report', 'excel', '9', 'summary', 'rocket', 'science', 'workflow', 'khud', 'comment', 'number',
  ],

  voice: {
    engine: 'edge', // 'edge' | 'elevenlabs' | 'files' | 'estimate'
    edgeVoice: 'hi-IN-MadhurNeural',
    edgeRate: '+45%',
    elevenVoiceId: 'pNInz6obpgDQGcFmaJgB',
    padBefore: {hook: 0.25, intro: 0.2, t1: 0.25, t2: 0.25, t3: 0.25, t4: 0.25, t5: 0.25, payoff: 0.3, cta: 0.3} as Record<SceneId, number>,
    padAfter: {hook: 0.3, intro: 0.25, t1: 0.35, t2: 0.35, t3: 0.35, t4: 0.4, t5: 0.4, payoff: 0.4, cta: 1.8} as Record<SceneId, number>,
  },
};

export const fill = (s: string) => s;
