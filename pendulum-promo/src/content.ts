/**
 * Everything editable lives here. Re-render after changing anything.
 * Lines: keep each line short (≈ 12 characters) – they auto-shrink to fit the frame.
 * In `a`/`b` a line can be coloured with `tone`: 'ink' | 'accent' | 'blue'.
 * In italic-able strings, wrap words in *asterisks* to set them in the orange italic serif.
 */

export const brand = {
  handle: '@neuraxine',
  /** wordmark = name + italic suffix */
  name: 'neuraxine',
  suffix: 'studio',
};

export const theme = {
  cream: '#ECE6D3',
  creamEdge: '#D6CDB4',
  ink: '#131313',
  dark: '#121317',
  accent: '#EE5A24',
  blue: '#2B3FE0',
  muted: '#8C877A',
};

type Tone = 'ink' | 'accent' | 'blue';
export type Line = {text: string; tone?: Tone};

/** one pair of lines per pendulum swing (one swing = 1 second) */
export const swings: [Line, Line][] = [
  [{text: 'YOU SHOT'}, {text: 'THE VIDEO.'}],
  [{text: 'NOW SKIP'}, {text: 'THE EDITING.', tone: 'accent'}],
  [{text: 'NO TIMELINE.'}, {text: 'NO STRESS.'}],
  [{text: 'JUST ONE'}, {text: 'MESSAGE.', tone: 'blue'}],
  [{text: 'TO NEURAXINE'}, {text: 'STUDIO.', tone: 'accent'}],
];

/** revealed by the spotlight; the last line is the orange italic word */
export const spotlight = {lines: ['YOU SHOOT.', 'WE DO THE'], italic: 'editing.'};

export const steps = {
  title: 'how it *works*',
  items: [
    {label: 'STEP 01', title: 'Send *your footage*', kind: 'chip' as const, text: 'raw_clip.mp4', done: 'footage received'},
    {label: 'STEP 02', title: 'Share *your idea*', kind: 'prompt' as const, text: '“a 30s reel for my brand. bold captions, b-roll, sound on every cut.”'},
    {label: 'STEP 03', title: 'Get *the edit*', kind: 'progress' as const, text: 'final_reel.mp4', done: 'delivered'},
  ],
};

export const end = {
  /** pill text: before *word* after */
  pill: {before: 'DM', word: '“EDIT”', after: 'to get started'},
  footer: 'or WhatsApp +91 87675 12569',
};
