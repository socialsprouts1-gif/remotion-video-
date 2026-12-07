/**
 * ALL wording, prices and the voice-over script live here.
 * Edit text/prices freely; animation code reads everything from this file.
 *
 * Each voice-over segment has:
 *   say  – the Hinglish line (Roman script) – what you read if you record your own voice
 *   tts  – the same line in Devanagari, used only by the TTS generator (scripts/build_vo.py)
 *   sub  – the burned-in English subtitle for that line (keep it short: 2 lines max)
 *   min  – (optional) minimum seconds this line stays on screen
 *
 * After changing any `tts`/`say` text run:  npm run vo   (re-generates audio + timing)
 * After replacing the audio with your own recording run:  npm run timing
 * Use *asterisks* in headlines to colour a word in olive.
 */

export const brand = {
  name: 'Neuraxine',
  site: 'neuraxine.ai',
  phone: '+91 87675 12569',
  handle: '@neuraxine',
  founder: 'Vivek Borkar',
  founderRole: 'Founder',
};

export const client = {
  name: 'Pramod Vishwakarma',
  business: 'Dal Mill Machinery',
  /** how the client's own listing is labelled on the Google results mock-up */
  listingName: 'Your company · Dal Mill Machinery',
};

export const audioSettings = {
  /** background music volume under the voice (0–1) */
  musicVolume: 0.13,
  voiceVolume: 1,
};

export type Seg = {say: string; tts: string; sub: string; min?: number};

export const scenes = {
  hook: {
    kicker: 'For Pramod ji',
    headline: 'More buyers. *Direct to you.*',
    enquiries: [
      {title: 'New enquiry', text: 'Dal mill machine price?'},
      {title: 'New enquiry', text: 'Need a complete dal mill plant'},
      {title: 'New enquiry', text: 'Please send your catalogue'},
      {title: 'New enquiry', text: 'Can I visit your factory?'},
    ],
    vo: [
      {
        say: 'Pramod ji, socho agar har roz naye dal mill owners aapko khud WhatsApp pe message karein...',
        tts: 'प्रमोद जी, सोचो, अगर हर रोज़ नए दाल मिल ओनर्स, आपको खुद व्हाट्सऐप पे मैसेज करें,',
        sub: 'Pramod ji, imagine new dal mill owners messaging you on WhatsApp every day…',
      },
      {
        say: 'machine ke baare mein poochne ke liye.',
        tts: 'मशीन के बारे में पूछने के लिए।',
        sub: '…asking about your machines.',
        min: 2.4,
      },
    ] as Seg[],
  },

  problem: {
    kicker: 'The problem today',
    headline: 'Shared leads = *more competition*',
    searchQuery: 'dal mill machine manufacturer',
    results: [
      {tag: 'Directory', title: 'Dal Mill Machine – Get Best Price', url: 'b2b-directory.com'},
      {tag: 'Directory', title: 'Top 50 Dal Mill Machine Suppliers', url: 'trade-listings.in'},
      {tag: 'Directory', title: 'Dal Mill Plant – Compare Sellers', url: 'supplier-hub.com'},
    ],
    buriedLabel: 'buried below',
    leadLabel: '1 buyer enquiry',
    splitLabel: 'Same lead → 10 suppliers',
    youLabel: 'You',
    supplierLabel: 'Supplier',
    vo: [
      {say: 'Aaj buyer Google pe search karta hai,', tts: 'आज बायर, गूगल पे सर्च करता है,', sub: 'Today, a buyer searches on Google…'},
      {say: 'aur IndiaMART pe pahunch jaata hai,', tts: 'और इंडिया मार्ट पे पहुँच जाता है,', sub: '…and lands on IndiaMART.'},
      {
        say: 'jahan wahi lead 10 aur suppliers ko bhi jaati hai.',
        tts: 'जहाँ वही लीड, दस और सप्लायर्स को भी जाती है।',
        sub: 'There, the same lead also goes to 10 other suppliers.',
        min: 3.6,
      },
    ] as Seg[],
  },

  solution: {
    kicker: 'The solution',
    headline: 'One *connected* growth system',
    centerLabel: 'Growth',
    blocks: [
      {title: 'Content', role: 'builds trust', icon: 'camera'},
      {title: 'Ads', role: 'brings enquiries', icon: 'megaphone'},
      {title: 'WhatsApp', role: 'converts buyers', icon: 'chat'},
      {title: 'Google', role: 'top visibility', icon: 'search'},
    ],
    vo: [
      {say: 'Hum aapke liye ek complete growth system banayenge.', tts: 'हम आपके लिए, एक कम्प्लीट ग्रोथ सिस्टम बनाएंगे।', sub: 'We will build a complete growth system for you.'},
      {say: 'Content trust banata hai,', tts: 'कंटेंट, ट्रस्ट बनाता है,', sub: 'Content builds trust.'},
      {say: 'ads enquiries laate hain,', tts: 'ऐड्स, इन्क्वायरीज़ लाते हैं,', sub: 'Ads bring enquiries.'},
      {say: 'WhatsApp automation unhe convert karta hai,', tts: 'व्हाट्सऐप ऑटोमेशन, उन्हें कन्वर्ट करता है,', sub: 'WhatsApp automation turns them into buyers.'},
      {
        say: 'aur Google pe aap IndiaMART se upar dikhte ho.',
        tts: 'और गूगल पे, आप इंडिया मार्ट से ऊपर दिखते हो।',
        sub: 'And on Google, you show up above IndiaMART.',
        min: 3,
      },
    ] as Seg[],
  },

  audience: {
    kicker: 'Who we will reach',
    headline: 'The right *buyers*',
    cards: [
      {title: 'Existing dal mill owners', text: 'Upgrade, expand capacity, replace old machines', icon: 'upgrade'},
      {title: 'New dal mill builders', text: 'Entrepreneurs, farmers and investors', icon: 'factory'},
      {title: 'Traders, FPOs & processors', text: 'Pulse traders, wholesalers, FPOs, agro-processing units', icon: 'truck'},
    ],
    vo: [
      {say: 'Hum target karenge existing dal mill owners ko,', tts: 'हम टारगेट करेंगे, एग्ज़िस्टिंग दाल मिल ओनर्स को,', sub: 'We will reach existing dal mill owners,'},
      {say: 'un logon ko jo naya dal mill lagana chahte hain,', tts: 'उन लोगों को, जो नया दाल मिल लगाना चाहते हैं,', sub: 'people who want to build a new dal mill,'},
      {
        say: 'aur pulse traders, FPOs aur processing units ko.',
        tts: 'और पल्स ट्रेडर्स, एफ़ पी ओज़, और प्रोसेसिंग यूनिट्स को।',
        sub: 'and pulse traders, FPOs and processing units.',
        min: 3.4,
      },
    ] as Seg[],
  },

  services: {
    kicker: 'What we do',
    steps: [
      {title: 'Social media *page management*', chips: ['Instagram + Facebook', '12 posts a month']},
      {title: 'Shoot & *video editing*', chips: ['1 shoot day', '8 reels a month', 'Your machines & installations']},
      {title: '*Meta Ads*', chips: ['Leads straight to your WhatsApp']},
      {title: 'WhatsApp *automation*', chips: ['NeuraChat', 'Instant 24x7 reply', 'Catalogue', 'Lead qualification', 'Follow-ups']},
      {title: 'Google *Business Profile*', chips: ['Setup', 'Reviews', 'Maps ranking']},
      {title: '*Google Ads*', chips: ['Appear at the top', 'Above IndiaMART']},
    ],
    chat: {customer: 'Price for a dal mill machine?', bot: 'Here is our catalogue. Which capacity do you need?', note: 'Replied instantly · 24x7'},
    vo: [
      {say: 'Aapka page hum manage karenge...', tts: 'आपका पेज, हम मैनेज करेंगे।', sub: 'We will manage your page.', min: 3.8},
      {say: 'aapki factory aur installations ka shoot aur reels...', tts: 'आपकी फ़ैक्ट्री और इंस्टॉलेशन्स का शूट, और रील्स।', sub: 'A shoot and reels of your factory and installations.', min: 3.8},
      {say: 'Meta ads se leads seedha WhatsApp pe...', tts: 'मेटा ऐड्स से, लीड्स सीधा व्हाट्सऐप पे।', sub: 'Meta Ads send leads straight to your WhatsApp.', min: 3.8},
      {
        say: 'WhatsApp automation turant reply karega, din ho ya raat...',
        tts: 'व्हाट्सऐप ऑटोमेशन, तुरंत रिप्लाई करेगा, दिन हो या रात।',
        sub: 'WhatsApp automation replies instantly, day or night.',
        min: 4.2,
      },
      {say: 'Google profile setup aur ranking...', tts: 'गूगल प्रोफ़ाइल, सेटअप और रैंकिंग।', sub: 'Google profile setup and ranking.', min: 3.8},
      {say: 'aur Google Ads se aap IndiaMART se upar.', tts: 'और गूगल ऐड्स से, आप इंडिया मार्ट से ऊपर।', sub: 'And with Google Ads, you appear above IndiaMART.', min: 3.8},
    ] as Seg[],
  },

  results: {
    kicker: 'The result',
    headline: 'What you *get*',
    items: [
      'Steady flow of enquiries every month',
      'Better-quality, pre-qualified leads',
      'Top of Google, above IndiaMART',
      'A trusted, recognised brand in the dal mill industry',
      'More factory visits, demo calls and orders',
    ],
    vo: [
      {say: 'Result?', tts: 'रिज़ल्ट?', sub: 'The result?'},
      {say: 'Har mahine regular enquiries,', tts: 'हर महीने, रेगुलर इन्क्वायरीज़,', sub: 'Regular enquiries every month,'},
      {say: 'behtar quality leads,', tts: 'बेहतर क्वालिटी लीड्स,', sub: 'better-quality leads,'},
      {say: 'Google pe top visibility,', tts: 'गूगल पे टॉप विज़िबिलिटी,', sub: 'top visibility on Google,'},
      {say: 'aur ek strong brand,', tts: 'और एक स्ट्रॉन्ग ब्रैंड,', sub: 'and a strong brand…'},
      {say: 'jisse zyada orders close honge.', tts: 'जिससे ज़्यादा ऑर्डर्स क्लोज़ होंगे।', sub: '…that closes more orders.', min: 2.6},
    ] as Seg[],
  },

  investment: {
    kicker: 'Your investment',
    headline: 'Simple, *clear* pricing',
    items: [
      {label: 'One-time complete setup', oldPrice: '₹12,000', price: '₹10,000', unit: ''},
      {label: 'Monthly marketing', price: '₹38,000', unit: '/ month'},
      {label: 'NeuraChat licence', price: '₹8,000', unit: '/ year'},
    ],
    notes: [
      'Meta ad budget ₹10,000–₹20,000/month, paid directly by you to Meta. GST extra.',
    ],
    advance: '50% advance to start',
    vo: [
      {say: 'Complete setup sirf dus hazaar mein.', tts: 'कम्प्लीट सेटअप, सिर्फ़ दस हज़ार में।', sub: 'Complete setup for just ₹10,000.', min: 3.2},
      {say: 'Monthly marketing adtees hazaar rupaye mahina.', tts: 'मंथली मार्केटिंग, अड़तीस हज़ार रुपये महीना।', sub: 'Monthly marketing: ₹38,000 a month.', min: 3.6},
      {say: 'Ad budget aap directly Meta ko dete ho,', tts: 'ऐड बजट, आप डायरेक्टली मेटा को देते हो,', sub: 'You pay the ad budget directly to Meta,'},
      {say: 'poora control aapke paas.', tts: 'पूरा कंट्रोल आपके पास।', sub: 'so the full control stays with you.', min: 2.8},
    ] as Seg[],
  },

  cta: {
    kicker: "Let's start",
    headline: "Let's grow your *Dal Mill* business.",
    button: 'Chat on WhatsApp',
    vo: [
      {
        say: 'Pramod ji, chaliye aapke business ko next level pe le jaate hain.',
        tts: 'प्रमोद जी, चलिए, आपके बिज़नेस को नेक्स्ट लेवल पे ले जाते हैं।',
        sub: "Pramod ji, let's take your business to the next level.",
      },
      {say: 'Hum week one se kaam shuru kar sakte hain.', tts: 'हम वीक वन से, काम शुरू कर सकते हैं।', sub: 'We can start work from week one.', min: 4.5},
    ] as Seg[],
  },
};

export type SceneId = keyof typeof scenes;
export const SCENE_ORDER: SceneId[] = ['hook', 'problem', 'solution', 'audience', 'services', 'results', 'investment', 'cta'];
