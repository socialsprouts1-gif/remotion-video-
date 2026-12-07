/**
 * EVERYTHING editable lives here: agency details, accent colour, headlines, script, captions, footage slots.
 *
 * Voice-over segments:
 *   say – the Hinglish line as spoken (also used for the word-by-word captions)
 *   tts – the same line in Devanagari, read by the TTS generator only
 *   min – optional minimum seconds the line holds on screen
 *
 * After editing say/tts:          npm run vo        (re-generates voice + timing + music)
 * After dropping in YOUR recording: npm run timing  (one wav per scene in public/audio/vo/, same names)
 * In headlines, wrap a word in *asterisks* to colour it with the accent.
 */

export const agency = {
  name: '[AGENCY NAME]',
  handle: '[@HANDLE]',
  phone: '+91 87675 12569',
  /** the revision promise shown in scene 6 (use *word* for accent) */
  revisionLine: "Revisions included until you're *happy*",
};

export const theme = {
  bg: '#111111',
  panel: '#1F1F1F',
  text: '#F2F2F0',
  muted: '#7A7A7A',
  /** the one accent colour – used sparingly */
  accent: '#FF7A1A',
  /** colour of the "Approved" stamp only */
  approve: '#3FA34D',
};

export const audioSettings = {musicVolume: 0.16, sfxVolume: 0.55};

/**
 * Footage slots. Every block is a placeholder image in public/footage/.
 * To use a real clip: put it in public/footage/, change `src` (mp4/mov/webm/png/jpg) and set placeholder: false.
 */
export const footage = {
  raw: {src: 'footage/raw-clip.png', label: 'RAW CLIP', placeholder: true},
  polished: {src: 'footage/polished-edit.png', label: 'POLISHED EDIT', placeholder: true},
  feed1: {src: 'footage/feed-1.png', label: 'POST', placeholder: true},
  feed2: {src: 'footage/feed-2.png', label: 'POST', placeholder: true},
  feed3: {src: 'footage/feed-3.png', label: 'POST', placeholder: true},
  talkingHead: {src: 'footage/talking-head.png', label: 'TALKING HEAD', placeholder: true},
  broll: {src: 'footage/b-roll.png', label: 'B-ROLL', placeholder: true},
  reel: {src: 'footage/reel-clip.png', label: 'REEL CLIP', placeholder: true},
  reel2: {src: 'footage/reel-clip-2.png', label: 'REEL CLIP', placeholder: true},
  adBefore: {src: 'footage/ad-before.png', label: 'BEFORE', placeholder: true},
  adAfter: {src: 'footage/ad-after.png', label: 'AFTER', placeholder: true},
  product: {src: 'footage/product.png', label: 'PRODUCT', placeholder: true},
};
export type FootageSlot = keyof typeof footage;

export type Seg = {say: string; tts: string; min?: number};

export const scenes = {
  hook: {
    headline: 'Great content. Boring edit = *Scroll.*',
    vo: [
      {say: 'Aapka content accha hai...', tts: 'आपका कंटेंट अच्छा है,'},
      {say: 'par edit boring hai?', tts: 'पर एडिट बोरिंग है?'},
      {say: 'Isliye log scroll kar dete hain.', tts: 'इसलिए लोग स्क्रॉल कर देते हैं।', min: 1.8},
    ] as Seg[],
  },
  problem: {
    headline: 'No hook in 3 sec = *no views*',
    views: '312 views',
    graphLabel: 'Retention',
    gone: 'Views gone',
    vo: [
      {say: 'Pehle 3 second mein attention nahi pakda,', tts: 'पहले तीन सेकंड में, अटेंशन नहीं पकड़ा,'},
      {say: 'toh views gaye.', tts: 'तो व्यूज़ गए।', min: 1.3},
    ] as Seg[],
  },
  services: {
    kicker: 'What we edit',
    items: [
      {title: 'Motion *graphics*', tags: ['Explainers', 'Product & SaaS promos', 'Data & text animation']},
      {title: 'Talking-head *edits*', tags: ['Jump cuts', 'Zoom punches', 'B-roll', 'Captions', 'Sound design']},
      {title: 'Reels & *Shorts*', tags: ['Hooks', 'Pacing', 'Trending styles', 'Retention-first']},
      {title: 'Promo & *ad videos*', tags: ['Brand promos', 'Launch videos', 'Meta ad creatives']},
    ],
    vo: [
      {say: 'Motion graphics videos, explainers, product promos, jo brand ko premium dikhate hain.', tts: 'मोशन ग्राफ़िक्स वीडियोज़, एक्सप्लेनर्स, प्रोडक्ट प्रोमोज़, जो ब्रैंड को प्रीमियम दिखाते हैं।', min: 5},
      {say: 'Talking head videos: tight cuts, zooms, B-roll, captions, sab kuch.', tts: 'टॉकिंग हेड वीडियोज़, टाइट कट्स, ज़ूम्स, बी रोल, कैप्शन्स, सब कुछ।', min: 4.5},
      {say: 'Reels aur Shorts, retention ke liye edit kiye hue.', tts: 'रील्स और शॉर्ट्स, रिटेंशन के लिए एडिट किए हुए।', min: 4},
      {say: 'Aur promotional aur ad videos jo actually convert karte hain.', tts: 'और प्रोमोशनल और ऐड वीडियोज़, जो एक्चुअली कन्वर्ट करते हैं।', min: 4.3},
    ] as Seg[],
  },
  benefits: {
    headline: 'What *you* get',
    items: [
      {icon: 'eye', title: 'More views & watch time', text: 'Hooks and pacing built for retention'},
      {icon: 'crown', title: 'A premium brand look', text: 'Consistent, professional style'},
      {icon: 'clock', title: 'Your time saved', text: 'You shoot, we handle the rest'},
      {icon: 'chart', title: 'More leads & sales', text: 'Made to convert, not just look good'},
      {icon: 'calendar', title: 'Consistent posting', text: 'Reliable delivery, never miss a week'},
    ],
    vo: [
      {say: 'Aapko milega zyada watch time,', tts: 'आपको मिलेगा, ज़्यादा वॉच टाइम,'},
      {say: 'premium brand look,', tts: 'प्रीमियम ब्रैंड लुक,'},
      {say: 'aapka time bachega,', tts: 'आपका टाइम बचेगा,'},
      {say: 'aur aisi videos jo leads aur sales laayein.', tts: 'और ऐसी वीडियोज़, जो लीड्स और सेल्स लाएं।'},
      {say: 'Aap bas shoot karo, baaki hum sambhalenge.', tts: 'आप बस शूट करो, बाकी हम संभालेंगे।', min: 2.6},
    ] as Seg[],
  },
  capabilities: {
    headline: 'Everything. *One place.*',
    items: [
      'Motion graphics',
      'Remotion / code animation',
      'Kinetic typography',
      'Talking-head editing',
      'Captions · Hindi / English / Hinglish',
      'Sound design',
      'Colour correction',
      'B-roll & stock sourcing',
      'Thumbnails',
      'Ad creatives',
      '9:16 · 1:1 · 16:9 delivery',
      'Fast turnaround',
    ],
    vo: [
      {say: 'Motion graphics se lekar captions, sound design, colour, thumbnails aur ad creatives tak,', tts: 'मोशन ग्राफ़िक्स से लेकर, कैप्शन्स, साउंड डिज़ाइन, कलर, थंबनेल्स, और ऐड क्रिएटिव्स तक,'},
      {say: 'sab ek jagah.', tts: 'सब एक जगह।', min: 1.2},
    ] as Seg[],
  },
  revisions: {
    comment: 'make the text bigger',
    previewText: 'NEW DROP',
    approved: 'Approved',
    vo: [
      {say: 'Aur haan, revisions ki tension mat lo.', tts: 'और हाँ, रिविज़न्स की टेंशन मत लो।'},
      {say: 'Jab tak aap khush nahi, hum revise karte rahenge.', tts: 'जब तक आप खुश नहीं, हम रिवाइज़ करते रहेंगे।', min: 2.9},
    ] as Seg[],
  },
  process: {
    headline: 'Simple *process*',
    steps: [
      {icon: 'upload', text: 'Send footage'},
      {icon: 'scissors', text: 'We edit'},
      {icon: 'send', text: 'You approve & post'},
    ],
    /** no voice-over in this scene; it holds for this many seconds */
    silentDuration: 2.3,
    vo: [] as Seg[],
  },
  cta: {
    kicker: 'Your next video',
    button: 'DM / WhatsApp',
    vo: [
      {say: 'Apni next video humein bhejo.', tts: 'अपनी नेक्स्ट वीडियो, हमें भेजो।'},
      {say: 'DM karo ya WhatsApp karo, abhi.', tts: 'डी एम करो, या व्हाट्सऐप करो, अभी।', min: 3},
    ] as Seg[],
  },
};

export type SceneId = keyof typeof scenes;
export const SCENE_ORDER: SceneId[] = ['hook', 'problem', 'services', 'benefits', 'capabilities', 'revisions', 'process', 'cta'];
