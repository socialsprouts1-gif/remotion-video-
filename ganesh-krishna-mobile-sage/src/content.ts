// ============================================================================
//  ONE FILE TO EDIT PER CLIENT.
//  Change the client, shop, script, prices and contact details here, then run:
//    python3 scripts/build_vo.py <piper-model-dir>    (re-times everything to the new VO)
//    python3 scripts/make_audio.py                    (music + SFX bed)
//    npm run render:all
// ============================================================================

export const client = {
  name: 'Ganesh ji', // how the VO / screen addresses the owner
  shop: 'KRISHNA MOBILE', // shop board text (uppercase looks best on the board)
  shopShort: 'Krishna Mobile',
  business: 'Mobile & Electronics Wholesale',
  ownerTalkLabel: 'Talk to Ganesh ji', // last button in the chat-flow menu
};

export const brand = {
  product: 'NeuraChat',
  maker: 'Neuraxine',
  website: 'neurachat.in',
  whatsapp: '+91 87675 12569',
};

// ---------------------------------------------------------------------------
// Pricing. Bar widths in the comparison chart are computed from `perYear`.
// ---------------------------------------------------------------------------
export const showCompetitorNames = true; // false → "Platform A / B / C"
export const competitors = [
  {name: 'WATI', plan: 'Growth', perYear: 26400},
  {name: 'Interakt', plan: 'Growth', perYear: 26400},
  {name: 'AiSensy', plan: 'Basic', perYear: 16200},
];
export const pricing = {
  listPrice: 15000, // struck-through price
  ourPrice: 8000, // per year, 1 number
  twoNumbersPrice: 10000, // per year, 2 numbers
  disclaimer: 'Competitor prices as listed on their websites, Dec 2026, annual billing. WhatsApp message charges extra on all platforms.',
};
export const offer = {
  deadline: 'Offer valid till 20 December',
};

// ---------------------------------------------------------------------------
// Theme: Neuraxine "Graphite and Lime". Red is used ONLY in loss/fear moments.
// ---------------------------------------------------------------------------
export const theme = {
  base: '#111111',
  panel: '#1F1F1F',
  panel2: '#2A2A2A',
  lime: '#C6F432',
  text: '#F2F2F0',
  muted: '#7A7A7A',
  red: '#E5484D',
  wa: '#25D366',
  waDark: '#0B141A', // chat background inside phone mockups
  bubbleIn: '#1F2C34',
  bubbleOut: '#005C4B',
};

// Editorial "sage" theme (this cut). Rust is used only in the problem scenes.
export const sage = {
  base: '#EFEBDF', // cream page
  blob: '#E3DECB',
  panel: '#FBFAF6', // cards
  panel2: '#F4F1E7',
  line: '#D9D4C3',
  lime: '#5A6B34', // olive accent (named lime so shared helpers keep working)
  text: '#20241A',
  muted: '#73766A',
  red: '#A9472F', // muted rust: loss moments only
  wa: '#25D366',
  dark: '#2E3524', // end card
  darkText: '#EFEBDF',
  oliveSoft: '#CBD1B2',
  waDark: '#FBFAF6',
  bubbleIn: '#F1EEE4',
  bubbleOut: '#5A6B34',
};

// ---------------------------------------------------------------------------
// Script. Each scene = on-screen headline + voice-over lines.
//   say : caption text (Roman Hinglish). Wrap key words in *stars* to highlight.
//   tts : what the TTS engine reads (Devanagari reads best with the Hindi Piper
//         voice). If you record your own VO, `tts` is ignored.
//   minDur : the scene is never shorter than this (seconds); otherwise it is
//            timed to its voice-over.
// ---------------------------------------------------------------------------
export type Line = {say: string; tts: string};
export type SceneId = 'hook' | 'loss' | 'problems' | 'benefits' | 'result' | 'price' | 'why' | 'cta';
export type Scene = {id: SceneId; mood: 'hook' | 'fear' | 'up' | 'cta'; minDur: number; headline: string; lines: Line[]};

export const scenes: Scene[] = [
  {
    id: 'hook',
    mood: 'hook',
    minDur: 5,
    headline: `${client.name}, this is for *${client.shopShort}*`,
    lines: [
      {say: `${client.name}, *${client.shopShort}* pe roz kitne *WhatsApp message* aate hain?`, tts: 'गणेश जी, कृष्णा मोबाइल पे रोज़ कितने व्हाट्सऐप मैसेज आते हैं?'},
      {say: 'Aur kitne ka reply *time pe* ho paata hai?', tts: 'और कितने का रिप्लाई टाइम पे हो पाता है?'},
    ],
  },
  {
    id: 'loss',
    mood: 'fear',
    minDur: 11,
    headline: 'Late reply = *Order gone* to another wholesaler',
    lines: [
      {say: 'Shop pe *rush* hai, aap customer sambhal rahe ho,', tts: 'शॉप पे रश है, आप कस्टमर संभाल रहे हो,'},
      {say: 'aur udhar *retailer ka message* pada hai.', tts: 'और उधर रिटेलर का मैसेज पड़ा है।'},
      {say: 'Mobile market mein *rate roz badalta* hai.', tts: 'मोबाइल मार्केट में रेट रोज़ बदलता है।'},
      {say: 'Jo wholesaler *pehle rate* bhejta hai, *order usi ko* milta hai.', tts: 'जो होलसेलर पहले रेट भेजता है, ऑर्डर उसी को मिलता है।'},
    ],
  },
  {
    id: 'problems',
    mood: 'fear',
    minDur: 8,
    headline: 'What normal WhatsApp is *costing you*',
    lines: [
      {say: 'Ek-ek ko price list bhejna, *ghante barbaad*.', tts: 'एक-एक को प्राइस लिस्ट भेजना, घंटे बर्बाद।'},
      {say: 'Normal WhatsApp ka broadcast *sabko pahunchta bhi nahi*.', tts: 'नॉर्मल व्हाट्सऐप का ब्रॉडकास्ट सबको पहुँचता भी नहीं।'},
      {say: 'Aur zyada bulk bheja toh *number ban* ka risk.', tts: 'और ज़्यादा बल्क भेजा तो नंबर बैन का रिस्क।'},
    ],
  },
  {
    id: 'benefits',
    mood: 'up',
    minDur: 17,
    headline: `With *${brand.product}*, WhatsApp runs itself`,
    lines: [
      {say: `*${brand.product}* ke saath ek click mein aaj ka *price list aur offers* sabhi retailers tak.`, tts: 'न्यूराचैट के साथ एक क्लिक में आज का प्राइस लिस्ट और ऑफ़र्स सभी रिटेलर्स तक।'},
      {say: '*Chatbot 24 ghante* stock aur rate ka jawab dega.', tts: 'चैटबॉट चौबीस घंटे स्टॉक और रेट का जवाब देगा।'},
      {say: 'Menu se *order, booking, repair*, sab WhatsApp pe.', tts: 'मेन्यू से ऑर्डर, बुकिंग, रिपेयर, सब व्हाट्सऐप पे।'},
      {say: '*Payment reminder* aur *follow-up* automatic.', tts: 'पेमेंट रिमाइंडर और फ़ॉलो-अप ऑटोमैटिक।'},
      {say: `Aap shop chalao, WhatsApp *${brand.product} chalayega*.`, tts: 'आप शॉप चलाओ, व्हाट्सऐप न्यूराचैट चलाएगा।'},
    ],
  },
  {
    id: 'result',
    mood: 'up',
    minDur: 5,
    headline: 'Before vs *After*',
    lines: [
      {say: 'Har message ka reply, har offer *har retailer tak*,', tts: 'हर मैसेज का रिप्लाई, हर ऑफ़र हर रिटेलर तक,'},
      {say: 'aur *zyada orders*, bina extra staff ke.', tts: 'और ज़्यादा ऑर्डर्स, बिना एक्स्ट्रा स्टाफ़ के।'},
    ],
  },
  {
    id: 'price',
    mood: 'up',
    minDur: 10,
    headline: 'Yearly cost, *compared*',
    lines: [
      {say: 'Dusre platforms saal ka *16 se 26 hazaar* lete hain.', tts: 'दूसरे प्लेटफ़ॉर्म्स साल का सोलह से छब्बीस हज़ार लेते हैं।'},
      {say: `${brand.product} ka plan 15 hazaar ka hai, par aapke liye *sirf 8 hazaar* saal ka.`, tts: 'न्यूराचैट का प्लान पंद्रह हज़ार का है, पर आपके लिए सिर्फ़ आठ हज़ार साल का।'},
      {say: 'Aur do number chahiye toh *sirf 10 hazaar*.', tts: 'और दो नंबर चाहिए तो सिर्फ़ दस हज़ार।'},
    ],
  },
  {
    id: 'why',
    mood: 'up',
    minDur: 5,
    headline: `Why *${brand.product}*`,
    lines: [{say: '*Official Meta API*, saal ka price, *setup hum karenge*, aur support India mein.', tts: 'ऑफ़िशियल मेटा ए पी आई, साल का प्राइस, सेटअप हम करेंगे, और सपोर्ट इंडिया में।'}],
  },
  {
    id: 'cta',
    mood: 'cta',
    minDur: 7,
    headline: offer.deadline,
    lines: [
      {say: `${client.name}, ye *discount price* limited time ke liye hai.`, tts: 'गणेश जी, ये डिस्काउंट प्राइस लिमिटेड टाइम के लिए है।'},
      {say: 'Har din jo aap wait karte ho, ek aur order *dusre wholesaler* ke paas jaata hai.', tts: 'हर दिन जो आप वेट करते हो, एक और ऑर्डर दूसरे होलसेलर के पास जाता है।'},
      {say: 'Aaj hi shuru karte hain. *Abhi WhatsApp kijiye.*', tts: 'आज ही शुरू करते हैं। अभी व्हाट्सऐप कीजिए।'},
    ],
  },
];

// ---------------------------------------------------------------------------
// Visual copy used inside the scenes
// ---------------------------------------------------------------------------
export const hookMessages = ['iPhone 15 ka rate?', 'Redmi stock hai?', 'Kal ka price list bhejo', 'Samsung A55 available?', 'Charger 100 pc chahiye'];
export const lossChats = [
  {from: 'Sharma Telecom', text: 'iPhone 15 ka rate?'},
  {from: 'Gupta Mobiles', text: 'Redmi stock hai?'},
  {from: 'Shree Ram Comm.', text: 'Kal ka price list bhejo'},
  {from: 'New Retailer', text: 'Vivo Y-series rate?'},
];
export const rivalName = 'Dusra Wholesaler';
export const problems = [
  {title: 'Price list ek-ek ko', body: 'Hours wasted every single day'},
  {title: 'Broadcast reach limited', body: 'Only people who saved your number · max 256 per list'},
  {title: 'Number ban risk', body: 'Bulk-sending from normal WhatsApp can get you banned'},
  {title: 'Payment reminders missed', body: 'Retailer dues forgotten'},
];
export const benefits = [
  {key: 'broadcast', label: 'Offers & new stock broadcast', note: 'Official API · no ban risk'},
  {key: 'chatbot', label: 'Chatbot 24x7', note: 'Stock + rate, instantly'},
  {key: 'menu', label: 'Chat flows', note: 'Menu buttons, no typing'},
  {key: 'booking', label: 'Booking in WhatsApp', note: 'Visit · demo · repair slot'},
  {key: 'reminders', label: 'Reminders & follow-ups', note: 'Automatic'},
  {key: 'tags', label: 'Contact tagging', note: 'Right message, right person'},
] as const;
export const menuButtons = ['New Stock', 'Price List', 'Place Order', 'Service / Repair', client.ownerTalkLabel];
export const whyCards = [
  {title: 'Official Meta WhatsApp API', body: 'Direct, no middleman'},
  {title: 'Yearly price', body: 'Not monthly'},
  {title: 'Setup done by us', body: 'Zero tech headache'},
  {title: 'Indian support', body: 'Hindi / English'},
];

// ---------------------------------------------------------------------------
// Copy for the editorial "sage" cut: eyebrow + 2-line headline per scene
// (second line is olive). Benefit headlines follow `benefits` order.
// ---------------------------------------------------------------------------
export const sageCopy = {
  eyebrow: {
    hook: `FOR ${client.name.toUpperCase()}`,
    loss: 'THE PROBLEM TODAY',
    problems: 'THE PROBLEM TODAY',
    benefits: `WHAT ${brand.product.toUpperCase()} DOES`,
    result: 'THE RESULT',
    price: 'YOUR INVESTMENT',
    why: `WHY ${brand.product.toUpperCase()}`,
    cta: "LET'S START",
  } as Record<SceneId, string>,
  headline: {
    hook: [`${client.name}, this is`, `for ${client.shopShort}`],
    loss: ['Late reply =', 'order gone'],
    problems: ['Normal WhatsApp', 'is costing you'],
    benefits: ['', ''],
    result: ['What you', 'get'],
    price: ['Far cheaper,', 'yearly price'],
    why: ['Why', brand.product],
    cta: ["Let's grow", `${client.shopShort}.`],
  } as Record<SceneId, [string, string]>,
  benefitHeadlines: [
    ['Offers &', 'new stock broadcast'],
    ['Chatbot', '24x7 replies'],
    ['Chat', 'menu flows'],
    ['Booking', 'inside WhatsApp'],
    ['Reminders &', 'follow-ups'],
    ['Contact', 'tagging'],
  ] as [string, string][],
  results: ['Every message answered', 'Every offer reaches every retailer', 'More orders from the same contacts', 'No extra staff needed', 'Official API, number stays safe'],
};
