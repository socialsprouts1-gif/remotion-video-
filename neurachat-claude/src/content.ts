// All copy + timings for the Neura Chat x Claude connector reel (9:16).
export const theme = {
  dark: '#050605',
  dark2: '#0A0D0B',
  lime: '#C2FF3D',
  limeDeep: '#86D61F',
  green: '#13A84E',
  greenDark: '#0E7A3A',
  wa: '#25D366',
  claude: '#D97757', // warm orange for the generic Claude mark
  paper: '#F6F7F2',
  ink: '#0B0F0C',
  sub: '#5E6660',
  line: '#E3E6DF',
  card: '#FFFFFF',
};

/** Scene start times (seconds). Each VO line sits inside its scene. */
export const S = {
  intro: 0,
  flash: 5.7,
  title: 6.0,
  step1: 8.9,
  step2: 12.9,
  step3: 17.3,
  step4: 21.9,
  end: 28.2,
};

export const intro = {
  head: ['Neura Chat,', 'ab Claude', 'ke andar.'],
  sub: 'Contacts, chats, templates aur chatbots — sirf ek prompt se.',
};
export const title = {tag: 'MCP CONNECTOR', lines: ['Neura Chat ko Claude', 'se connect karo'], em: '4 simple steps mein.'};

export const steps = [
  {n: '01', title: ['Apna Neura Chat', 'link copy karo'], chips: ['Neura Chat', 'Integrations', 'Claude', 'Copy']},
  {n: '02', title: ['Claude mein', 'add karo'], chips: ['Settings', 'Add custom connector', 'Paste']},
  {n: '03', title: ['Choose karo Claude', 'kya kar sakta hai'], chips: ['Access level chuno', 'Allow']},
  {n: '04', title: ['Connector', 'on karo'], chips: ['+', 'Connectors', 'Neura Chat']},
];

export const prompt = 'Aaj ke naye leads ko Diwali offer template bhej do';

export const end = {
  line1: 'Ab koi bhi',
  line2: 'use kar sakta hai.',
  cta: 'Comment "CLAUDE"',
  ctaSub: 'Setup link DM mein bhejenge',
};

export const vo = [
  {at: 0.25, max: 5.2, say: 'Neura Chat ab Claude ke andar hai. Contacts, templates, chatbots, sab kuch ek prompt se.', tts: 'न्यूरा चैट अब क्लॉड के अंदर है। कॉन्टैक्ट्स, टेम्पलेट्स, चैटबॉट्स, सब कुछ एक प्रॉम्प्ट से।'},
  {at: 6.15, max: 2.6, say: 'Bas chaar simple steps mein connect karo.', tts: 'बस चार सिंपल स्टेप्स में कनेक्ट करो।'},
  {at: 9.0, max: 3.7, say: 'Pehla, Neura Chat se apna connector link copy karo.', tts: 'पहला, न्यूरा चैट से अपना कनेक्टर लिंक कॉपी करो।'},
  {at: 13.0, max: 4.1, say: 'Doosra, Claude mein custom connector add karo, aur link paste karo.', tts: 'दूसरा, क्लॉड में कस्टम कनेक्टर ऐड करो, और लिंक पेस्ट करो।'},
  {at: 17.4, max: 4.3, say: 'Teesra, choose karo Claude kya kya kar sakta hai, aur allow karo.', tts: 'तीसरा, चूज़ करो क्लॉड क्या क्या कर सकता है, और अलाउ करो।'},
  {at: 22.0, max: 5.8, say: 'Chautha, connector on karo. Bas! Ab Claude se seedha WhatsApp message bhejo.', tts: 'चौथा, कनेक्टर ऑन करो। बस! अब क्लॉड से सीधा व्हाट्सऐप मैसेज भेजो।'},
  {at: 28.35, max: 4.0, say: 'Neura Chat. Ab koi bhi use kar sakta hai. Comment karo, CLAUDE.', tts: 'न्यूरा चैट। अब कोई भी यूज़ कर सकता है। कमेंट करो, क्लॉड।'},
];
