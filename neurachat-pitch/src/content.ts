// =====================================================================================
//  EVERYTHING EDITABLE LIVES HERE. To make this video for another client, change this
//  file, then run:  npm run vo  →  npm run audio  →  npm run render
// =====================================================================================
//
//  Script lines:
//   - `say` is what the captions show (romanised Hinglish). {client} and {shop} are filled in below.
//   - `tts` is what the Hindi TTS voice reads: the same words in Devanagari (English words can stay
//     in English). Keep the SAME NUMBER OF WORDS as `say`, so each caption word lands on its spoken
//     word. ({clientTts} and {shopTts} are filled in too.) If you record your own voice, `tts` is unused.
//   - Words listed in `highlight` are drawn in the accent colour (red in the fear scenes).

export type SceneId = 'hook' | 'fearLoss' | 'fearProblems' | 'benefits' | 'result' | 'price' | 'why' | 'cta';

export const content = {
  client: {
    name: 'Ganesh ji', // how we address him (captions + on-screen)
    nameTts: 'गणेश जी',
    shop: 'Krishna Mobile', // shop name as spoken / in captions
    shopTts: 'कृष्णा मोबाइल',
    shopBoard: 'KRISHNA MOBILE', // the shop board in scene 1
    shopTagline: 'MOBILE & ELECTRONICS · WHOLESALE',
    contactAlias: 'Ganesh ji', // shown in the chat-menu button "Talk to ..."
  },

  brand: {
    product: 'NeuraChat',
    maker: 'Neuraxine',
    website: 'neurachat.in',
    whatsapp: '+91 87675 12569',
  },

  // ---------------------------------------------------------------- pricing (all numbers drive the visuals)
  pricing: {
    currency: '₹',
    showCompetitorNames: true, // false → "Platform A / B / C"
    competitors: [
      {name: 'WATI', plan: 'Growth', perYear: 26400},
      {name: 'Interakt', plan: 'Growth', perYear: 26400},
      {name: 'AiSensy', plan: 'Basic', perYear: 16200},
    ],
    ourPerYear: 8000, // the offer price
    ourListPerYear: 15000, // struck-through price
    twoNumbersPerYear: 10000,
    finePrint: 'Competitor prices as listed on their websites, Dec 2026, annual billing. WhatsApp message charges extra on all platforms.',
  },

  offer: {
    deadline: 'Offer valid till 31 December', // ← set the real deadline before sending
  },

  // ---------------------------------------------------------------- on-screen headlines
  screen: {
    hookSmall: '{client}, this is for',
    hookBig: '{shop}',
    fearLossTitle: 'Late reply = Order gone to another wholesaler',
    fearLossRival: 'Dusra Wholesaler',
    fearProblemsTitle: 'Normal WhatsApp ki problem',
    fearProblems: [
      'Price lists sent one by one, hours wasted daily',
      'Normal broadcast reaches only people who saved your number',
      'Bulk-sending from normal WhatsApp can get your number banned',
      'Follow-ups and payment reminders get forgotten',
    ],
    benefitsTitle: 'With {product}',
    resultTitle: 'Same shop. *Smarter* WhatsApp.', // *word* = accent colour
    resultBefore: 'Before',
    resultAfter: 'After {product}',
    resultBeforeList: ['Replies late, orders slip', 'Price list sent one by one', 'Follow-ups forgotten'],
    resultAfterList: ['Instant replies, 24x7', 'Broadcast in one click', 'Follow-ups on autopilot'],
    priceTitle: 'Yearly cost, compared',
    whyTitle: 'Why {product}?',
    why: [
      {icon: 'shield', text: 'Official Meta WhatsApp API, direct, no middleman'},
      {icon: 'calendar', text: 'Yearly price, not monthly'},
      {icon: 'wrench', text: 'Setup done by us, zero tech headache'},
      {icon: 'support', text: 'Indian support, Hindi / English'},
    ],
    ctaTitle: 'Special price for *{shop}*',
    ctaButton: 'WhatsApp now',
  },

  // the mini chat demos in the benefits scene (made-up names only)
  demos: {
    // the 5 enquiries that light up the phone (scene 1) and then go unanswered (scene 2)
    inbox: [
      {name: 'Shree Telecom', msg: 'iPhone 15 ka rate?', rivalReply: 'iPhone 15 128GB: ₹ 61,900. Stock ready.'},
      {name: 'Om Mobiles', msg: 'Redmi stock hai?', rivalReply: 'Haan ji, 40 pcs ready. Order bhejo.'},
      {name: 'Sai Communication', msg: 'Aaj ka price list bhejo', rivalReply: 'Ye lijiye aaj ki price list.'},
      {name: 'Raj Electronics', msg: 'Samsung A55 kitne ka?'},
      {name: 'New Star Mobile', msg: '20 piece chahiye, rate batao'},
    ],
    broadcastMessage: 'Aaj ka Price List + New Arrivals',
    broadcastCount: 248,
    retailers: ['Shree Telecom', 'Om Mobiles', 'Sai Communication', 'Jai Mata Di Mobile', 'Raj Electronics', 'New Star Mobile'],
    chatbotQuestion: 'Redmi Note 14 stock hai?',
    chatbotProduct: 'Redmi Note 14 5G',
    chatbotPrice: '₹ 15,499',
    chatbotTime: '2:14 AM',
    menu: ['New Stock', 'Price List', 'Place Order', 'Book Visit', 'Talk to {contact}'],
    bookingSlot: 'Sat, 11:00 AM',
    followRetailer: 'Payment reminder: ₹ 42,500 pending',
    followCustomer: 'Redmi Note 14 abhi bhi chahiye? Aaj special price!',
    tags: [
      {name: 'Vikas (Om Mobiles)', tag: 'Retailer'},
      {name: 'Anjali', tag: 'Walk-in'},
      {name: 'Rohit', tag: 'Hot lead'},
      {name: 'Sai Communication', tag: 'Retailer'},
    ],
    benefitNames: ['Offers & stock broadcast', 'Chatbot 24x7', 'Chat menu flows', 'Visit booking', 'Auto follow-ups', 'Contact tagging'],
  },

  // ---------------------------------------------------------------- voiceover script, scene by scene
  script: {
    hook: {
      say: '{client}, {shop} pe roz kitne WhatsApp message aate hain? Aur kitne ka reply time pe ho paata hai?',
      tts: '{clientTts}, {shopTts} पे रोज़ कितने WhatsApp मैसेज आते हैं? और कितने का रिप्लाई टाइम पे हो पाता है?',
    },
    fearLoss: {
      say: 'Shop pe rush hai, aap customer sambhal rahe ho, aur udhar retailer ka message pada hai. Mobile market mein rate roz badalta hai. Jo wholesaler pehle rate bhejta hai, order usi ko milta hai.',
      tts: 'शॉप पे रश है, आप कस्टमर संभाल रहे हो, और उधर रिटेलर का मैसेज पड़ा है। मोबाइल मार्केट में रेट रोज़ बदलता है। जो होलसेलर पहले रेट भेजता है, ऑर्डर उसी को मिलता है।',
    },
    fearProblems: {
      say: 'Ek-ek ko price list bhejna, ghante barbaad. Normal WhatsApp ka broadcast sabko pahunchta bhi nahi. Aur zyada bulk bheja toh number ban ka risk.',
      tts: 'एक-एक को प्राइस लिस्ट भेजना, घंटे बर्बाद। नॉर्मल WhatsApp का ब्रॉडकास्ट सबको पहुँचता भी नहीं। और ज़्यादा बल्क भेजा तो नंबर बैन का रिस्क।',
    },
    benefits: {
      say: 'NeuraChat ke saath ek click mein aaj ka price list aur offers sabhi retailers tak. Chatbot 24 ghante stock aur rate ka jawab dega. Menu se order, visit booking, sab WhatsApp pe. Follow-up automatic. Aap shop chalao, WhatsApp NeuraChat chalayega.',
      tts: 'न्यूराचैट के साथ एक क्लिक में आज का प्राइस लिस्ट और ऑफ़र्स सभी रिटेलर्स तक। चैटबॉट चौबीस घंटे स्टॉक और रेट का जवाब देगा। मेन्यू से ऑर्डर, विज़िट बुकिंग, सब WhatsApp पे। फ़ॉलो-अप ऑटोमैटिक। आप शॉप चलाओ, WhatsApp न्यूराचैट चलाएगा।',
    },
    result: {
      say: 'Har message ka reply, har offer har retailer tak, aur zyada orders, bina extra staff ke.',
      tts: 'हर मैसेज का रिप्लाई, हर ऑफ़र हर रिटेलर तक, और ज़्यादा ऑर्डर्स, बिना एक्स्ट्रा स्टाफ़ के।',
    },
    price: {
      say: 'Dusre platforms saal ka 16 se 26 hazaar lete hain. NeuraChat ka plan 15 hazaar ka hai, par aapke liye sirf 8 hazaar saal ka. Aur do number chahiye toh sirf 10 hazaar.',
      tts: 'दूसरे प्लेटफ़ॉर्म्स साल का सोलह से छब्बीस हज़ार लेते हैं। न्यूराचैट का प्लान पंद्रह हज़ार का है, पर आपके लिए सिर्फ़ आठ हज़ार साल का। और दो नंबर चाहिए तो सिर्फ़ दस हज़ार।',
    },
    why: {
      say: 'Official Meta API, saal ka price, setup hum karenge, aur support India mein.',
      tts: 'ऑफ़िशियल मेटा API, साल का प्राइस, सेटअप हम करेंगे, और सपोर्ट इंडिया में।',
    },
    cta: {
      say: '{client}, ye discount price limited time ke liye hai. Har din jo aap wait karte ho, ek aur order dusre wholesaler ke paas jaata hai. Aaj hi shuru karte hain. Abhi WhatsApp kijiye.',
      tts: '{clientTts}, ये डिस्काउंट प्राइस लिमिटेड टाइम के लिए है। हर दिन जो आप वेट करते हो, एक और ऑर्डर दूसरे होलसेलर के पास जाता है। आज ही शुरू करते हैं। अभी WhatsApp कीजिए।',
    },
  } as Record<SceneId, {say: string; tts: string}>,

  // caption words drawn in the accent colour (matched case-insensitively, punctuation ignored)
  highlight: [
    'ganesh', 'krishna', 'mobile', 'whatsapp', 'reply', 'rush', 'rate', 'order', 'wholesaler', 'barbaad', 'ban', 'risk',
    'neurachat', 'click', 'retailers', 'chatbot', '24', 'automatic', 'orders', 'staff', 'sirf', '8', '10', '16', '26',
    'official', 'meta', 'setup', 'india', 'discount', 'limited', 'abhi',
  ],

  // ---------------------------------------------------------------- voice + timing
  voice: {
    engine: 'edge' as 'edge' | 'elevenlabs' | 'files', // 'files' = use your own recordings in public/audio/vo/<scene>.wav
    edgeVoice: 'hi-IN-MadhurNeural',
    edgeRate: '+50%',
    elevenVoiceId: 'pNInz6obpgDQGcFmaJgB', // any ElevenLabs voice id; model eleven_multilingual_v2
    // seconds of breathing room before / after each scene's line
    padBefore: {hook: 0.3, fearLoss: 0.35, fearProblems: 0.25, benefits: 0.85, result: 0.3, price: 0.35, why: 0.25, cta: 0.35} as Record<SceneId, number>,
    padAfter: {hook: 0.35, fearLoss: 0.5, fearProblems: 0.9, benefits: 0.5, result: 0.35, price: 1.1, why: 0.3, cta: 1.9} as Record<SceneId, number>,
  },
};

export const SCENES: SceneId[] = ['hook', 'fearLoss', 'fearProblems', 'benefits', 'result', 'price', 'why', 'cta'];

/** Fill {client}, {shop}, {product}, {contact} placeholders. */
export const fill = (s: string) =>
  s
    .replaceAll('{clientTts}', content.client.nameTts)
    .replaceAll('{shopTts}', content.client.shopTts)
    .replaceAll('{client}', content.client.name)
    .replaceAll('{shop}', content.client.shop)
    .replaceAll('{product}', content.brand.product)
    .replaceAll('{contact}', content.client.contactAlias);

export const competitorLabel = (i: number) => {
  const c = content.pricing.competitors[i];
  return content.pricing.showCompetitorNames ? `${c.name} (${c.plan})` : `Platform ${String.fromCharCode(65 + i)}`;
};

export const money = (n: number) => content.pricing.currency + n.toLocaleString('en-IN');
