/**
 * ALL on-screen text and voice-over (subtitle) strings live here.
 * Subtitles are burned in exactly as written in each `vo`.
 */
export const TEXT = {
  brand: 'NEURAXINE',

  hook: {
    number: '5',
    headline: ['Is hafte yeh', '5 band karo'],
    vo: 'Yeh 5 kaam aap abhi bhi haath se kar rahe ho? Kyun?',
  },

  setup: {
    block: 'AI AGENT',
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
    chatSub: 'WhatsApp',
    incoming: 'Price kya hai?',
    seen: 'Seen',
    timerUnit: 'min',
    timerEnd: '2 ghante',
    competitorLabel: 'Competitor',
    competitor: 'Hi! Main abhi bata deta hoon',
    rewind: 'Rewind',
    reply: '₹499 se shuru. Order karein?',
    replyMeta: 'Auto-reply · 0 sec',
  },

  t2: {
    ask: 'Kal aana hai na?',
    calMonth: 'DEC',
    calDay: '20',
    badge: 'Scheduled',
  },

  t3: {
    title: 'Payment reminder',
    amount: '₹2,400 · due today',
    button: 'Pay now',
    sent: 'Sent',
  },

  t4: {
    chip1: 'Payment received',
    delay: '+2 ghante',
    chip2: 'Review link sent',
  },

  t5: {
    file: 'sales_report.xlsx',
    clock: '9:00',
    clockSuffix: 'AM',
    notifApp: 'WhatsApp',
    notifTime: '9:00 AM',
    notifTitle: 'Daily sales summary',
    rows: ['Orders: [ ]', 'Revenue: ₹[ ]', 'Pending: [ ]'],
  },

  payoff: {
    headline: '1 din = 1 workflow',
    vo: 'Sach bataun toh? Inme se koi bhi rocket science nahi hai. Ek din, ek workflow.',
  },

  cta: {
    headline: 'Comment karo: 1, 2, 3, 4 ya 5 👇',
    vo: 'Aap inme se kaunsa abhi bhi khud kar rahe ho? Comment mein number likho.',
  },
};

/**
 * Optional exact subtitle timing once your voice-over is recorded.
 * Key = scene id, value = start time (seconds, relative to the scene start)
 * of every word in that scene's `vo`. Leave a scene out to auto-spread its words.
 * Example: hook: [0.1, 0.3, 0.45, ...]
 */
export const VO_TIMINGS: Partial<Record<string, number[]>> = {};
