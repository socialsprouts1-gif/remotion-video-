/**
 * Everything editable lives here. Re-render after changing anything.
 * Lines auto-shrink to fit the frame, so keep each line short (≈ 12 characters).
 * `tone` per line: 'ink' (white) | 'grad' (blue→cyan gradient) | 'blue' | 'cyan' | 'green' (WhatsApp).
 * In titles, wrap words in *asterisks* to set them in the blue→cyan gradient.
 */

export const brand = {
  /** top-left corner tag */
  handle: 'softintelltech.com',
  /** wordmark: Soft + Intell (gradient italic) + Tech */
  parts: ['Soft', 'Intell', 'Tech'] as const,
  tagline: 'SMART SOLUTIONS. INTELLIGENT FUTURE.',
};

/** taken from softintelltech.com */
export const theme = {
  navy: '#071120', // page background
  navy2: '#0A192F', // panels / cards
  deep: '#02060D', // blackout scene
  ink: '#FFFFFF',
  muted: '#94A3B8',
  slate: '#CBD5E1',
  blue: '#0066FF', // primary buttons
  cyan: '#22D3EE',
  cyan2: '#00D2FF',
  green: '#25D366', // WhatsApp
  grad: 'linear-gradient(90deg, #3B82F6 0%, #60A5FA 30%, #67E8F9 60%, #3B82F6 100%)',
  line: '#1E3A5F',
};

export type Tone = 'ink' | 'grad' | 'blue' | 'cyan' | 'green';
export type Line = {text: string; tone?: Tone};

/** one pair of lines per pendulum swing (one swing = 1 second) */
export const swings: [Line, Line][] = [
  [{text: 'AGAR AAPKA'}, {text: 'CLINIC HAI,'}],
  [{text: 'REPLY LATE?'}, {text: 'PATIENT GAYA.', tone: 'cyan'}],
  [{text: 'NO BOOKING.'}, {text: 'NO FOLLOW-UP.'}],
  [{text: 'SIRF EK'}, {text: 'AUTOMATION.', tone: 'green'}],
  [{text: 'WHATSAPP PE'}, {text: '24/7.', tone: 'grad'}],
];

/** revealed by the spotlight; the last line is the gradient line */
export const spotlight = {lines: ['AAPKE CLINIC', 'KA WHATSAPP'], emphasis: 'hum handle karte hain.'};

export const steps = {
  title: '3 simple *steps*',
  items: [
    {label: 'STEP 01', title: 'Connect *WhatsApp*', kind: 'chip' as const, text: 'clinic number', done: 'WhatsApp connected'},
    {label: 'STEP 02', title: 'Patient *message kare*', kind: 'prompt' as const, text: '“Hi, kal 11 baje Dr. Sharma ka appointment mil sakta hai?”'},
    {label: 'STEP 03', title: 'Auto *booking*', kind: 'progress' as const, text: 'booking slot…', done: 'Kal 11:00 AM confirmed'},
  ],
};

export const end = {
  /** pill text: before *word* after */
  pill: {before: 'Get a', word: 'Free', after: 'Consultation →'},
  footer: 'softintelltech.com',
};
