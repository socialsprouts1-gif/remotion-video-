// "Bas bolo" — Neura Chat inside Claude, kinetic-type style (9:16).
export const theme = {
  lime: '#C2FF3D',
  black: '#070807',
  ink: '#0B0F0C',
  white: '#F4F7F1',
  grey: '#8A928B',
  green: '#13A84E',
  wa: '#25D366',
  claude: '#D97757',
};

/** scene starts (s) */
export const S = {
  hook: 0,
  nahi: 3.7,
  bolo: 7.7,
  d1: 9.9,
  d2: 13.7,
  d3: 17.5,
  no: 21.3,
  end: 24.4,
};

export const demos = [
  {
    ask: 'Customer ki chat padhni hai?',
    prompt: 'Rahul ka last message dikhao',
    tool: 'read_conversation',
    kind: 'chat' as const,
  },
  {
    ask: 'Offer bhejna hai?',
    prompt: 'Naye leads ko Diwali offer template bhejo',
    tool: 'send_template_message',
    kind: 'send' as const,
  },
  {
    ask: 'Chatbot banana hai?',
    prompt: 'Order status ke liye ek chatbot bana do',
    tool: 'create_chatbot',
    kind: 'bot' as const,
  },
];

export const vo = [
  {at: 0.2, max: 3.4, say: 'WhatsApp business chalane ke liye, das tabs kholne padte the.', tts: 'व्हाट्सऐप बिज़नेस चलाने के लिए, दस टैब्स खोलने पड़ते थे।'},
  {at: 3.85, max: 3.7, say: 'Ab nahi. Neura Chat ab Claude ke andar hai.', tts: 'अब नहीं। न्यूरा चैट अब क्लॉड के अंदर है।'},
  {at: 7.8, max: 2.0, say: 'Bas bolo, kaam ho jaata hai.', tts: 'बस बोलो, काम हो जाता है।'},
  {at: 10.0, max: 3.4, say: 'Customer ki chat padhni hai? Claude se bolo.', tts: 'कस्टमर की चैट पढ़नी है? क्लॉड से बोलो।'},
  {at: 13.8, max: 3.4, say: 'Offer bhejna hai? Bolo.', tts: 'ऑफ़र भेजना है? बोलो।'},
  {at: 17.6, max: 3.4, say: 'Chatbot banana hai? Bas bolo.', tts: 'चैटबॉट बनाना है? बस बोलो।'},
  {at: 21.4, max: 2.9, say: 'Na dashboard, na coding. Sirf Claude.', tts: 'ना डैशबोर्ड, ना कोडिंग। सिर्फ़ क्लॉड।'},
  {at: 24.5, max: 3.6, say: 'Neura Chat. Comment karo CLAUDE, setup link bhejenge.', tts: 'न्यूरा चैट। कमेंट करो क्लॉड, सेटअप लिंक भेजेंगे।'},
];
