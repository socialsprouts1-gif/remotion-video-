/**
 * ALL on-screen text and voice-over (subtitle) strings live here.
 * Subtitles are burned in exactly as written in each `vo`.
 */
export const TEXT = {
  brand: 'NEURAXINE',
  hudTitle: '5 TASKS · THIS WEEK',

  hook: {
    number: '5',
    headline: ['Is hafte yeh', '5 band karo'],
    vo: 'Yeh 5 kaam aap abhi bhi haath se kar rahe ho? Kyun?',
  },

  setup: {
    block: 'AI AGENT',
    later: 'BAAD MEIN',
    vo: 'Dekho, AI agent baad mein. Pehle yeh basic cheezein.',
  },

  /** label shown above each task title in the scene header */
  taskLabel: 'TASK',
  tasks: [
    {
      num: '01',
      title: 'First reply',
      vo: 'Ek. Naye lead ko pehla reply. Lead aaya, aapne do ghante baad reply kiya... woh tab tak kisi aur se baat kar chuka hai. WhatsApp pe auto-reply. Turant.',
    },
    {
      num: '02',
      title: 'Appointment reminders',
      vo: "Do. Appointment reminders. 'Kal aana hai na?' Yeh call roz koi insaan kyun kare?",
    },
    {
      num: '03',
      title: 'Payment reminders',
      vo: 'Teen. Payment reminders. Udhaar maangna awkward lagta hai. Bot ko nahi lagta.',
    },
    {
      num: '04',
      title: 'Review requests',
      vo: 'Chaar. Google review. Payment hua, do ghante baad review link. Bas.',
    },
    {
      num: '05',
      title: 'Daily sales report',
      vo: 'Paanch. Daily sales report. Raat ko Excel kholna band. Subah 9 baje, WhatsApp pe summary aa jaati hai.',
    },
  ],

  t1: {
    chatName: 'New lead',
    chatSub: 'online',
    day: 'Today',
    incoming: 'Price kya hai?',
    time: '10:42',
    seen: 'Seen',
    timerUnit: 'min',
    timerEnd: '2 ghante',
    competitorLabel: 'Competitor',
    competitor: 'Hi! Main abhi bata deta hoon',
    competitorTime: 'now',
    rewind: 'Rewind',
    productName: 'Classic Leather Tote',
    productPrice: '₹2,499',
    reply: 'Haan ji! Yeh raha price. Order karein?',
    replyButtons: ['Order now', 'Catalog'],
    replyMeta: 'Auto-reply · 0 sec',
  },

  t2: {
    ask: 'Kal aana hai na?',
    calMonth: 'DEC',
    calDay: '20',
    calWeekday: 'Friday',
    badge: 'Scheduled',
    clinic: 'Smile Dental Clinic',
    slot: 'Kal · 11:00 AM',
    rule: 'WhatsApp reminder · 6 PM',
  },

  t3: {
    shop: 'Kavya Boutique',
    shopSub: 'Business account',
    title: 'Payment reminder',
    amount: '₹2,400',
    due: 'due today · Invoice #1042',
    button: 'Pay ₹2,400',
    upiLabel: 'UPI',
    sent: 'Sent',
    robotChip: '0% awkward',
  },

  t4: {
    chip1: 'Payment received',
    delay: '+2 ghante',
    chip2: 'Review link sent',
    cafe: 'Brew & Bloom Café',
    cafeSub: 'Coffee shop · Indiranagar',
    rating: [4.6, 4.9],
    reviews: [311, 312],
    reviewsLabel: 'reviews',
    newReview: 'New 5-star review',
  },

  t5: {
    file: 'sales_report_dec',
    clock: '9:00',
    clockSuffix: 'AM',
    date: 'Saturday, 21 December',
    notifApp: 'WhatsApp',
    notifTime: '9:00 AM',
    notifTitle: 'Daily sales summary',
    rows: ['Orders: [ ]', 'Revenue: ₹[ ]', 'Pending: [ ]'],
    chartLabel: 'Last 7 days',
  },

  payoff: {
    headline: '1 din = 1 workflow',
    nodeLabels: ['WhatsApp', 'Calendar', 'Razorpay', 'Google', 'Sheets'],
    builtWith: 'n8n workflow',
    vo: 'Sach bataun toh? Inme se koi bhi rocket science nahi hai. Ek din, ek workflow.',
  },

  cta: {
    headline: 'Comment karo: 1, 2, 3, 4 ya 5 👇',
    commentsTitle: 'Comments',
    /** made-up handles; the number is which card hops */
    comments: [
      {handle: 'bloom.bakery', text: '2', color: '#E8A87C'},
      {handle: 'studio.nailart', text: '1', color: '#85C7DE'},
      {handle: 'fitwithmeera', text: '5', color: '#B8A1E3'},
    ],
    vo: 'Aap inme se kaunsa abhi bhi khud kar rahe ho? Comment mein number likho.',
  },
};

/** app logo shown on each task card / payoff node */
export const TASK_LOGOS = ['whatsapp', 'googlecalendar', 'razorpay', 'google', 'googlesheets'] as const;

/** photos in public/img (generated, no people) */
export const PHOTOS = {
  product: 'img/tote.png',
  clinic: 'img/clinic.png',
  boutique: 'img/boutique.png',
  cafe: 'img/cafe.png',
  desk: 'img/desk.png',
};

/**
 * Optional exact subtitle timing once your voice-over is recorded.
 * Key = scene id, value = start time (seconds, relative to the scene start)
 * of every word in that scene's `vo`. Leave a scene out to auto-spread its words.
 * Example: hook: [0.1, 0.3, 0.45, ...]
 */
export const VO_TIMINGS: Partial<Record<string, number[]>> = {};
