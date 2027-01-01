import {continueRender, delayRender, staticFile} from 'remotion';
import timeline from './timeline.json';

export const W = 1080;
export const H = 1920;
export const FPS = 30;

export const C = {
  sun: '#F6B92B', // warm reel yellow
  sunDeep: '#E9A21A',
  cream: '#FFF4DC',
  peach: '#F7D9B8',
  ink: '#16130F',
  inkSoft: '#4B443B',
  mute: '#8C8378',
  green: '#12B76A', // NeuraChat / WhatsApp accent
  greenDeep: '#0B8F52',
  wa: '#25D366',
  waBg: '#EFE7DD',
  waOut: '#D9FDD3',
  white: '#FFFFFF',
  red: '#E5484D',
  line: 'rgba(22,19,15,0.10)',
};

export const FONT = 'InterV, Inter, system-ui, sans-serif';

const fontFace = new FontFace('InterV', `url(${staticFile('fonts/inter-var.woff2')}) format('woff2')`, {weight: '100 900'});
if (typeof document !== 'undefined') {
  const h = delayRender('font');
  (document.fonts as unknown as {add: (f: FontFace) => void}).add(fontFace);
  fontFace.load().then(() => continueRender(h)).catch(() => continueRender(h));
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
export const ease = {
  out: (x: number) => 1 - Math.pow(1 - x, 3),
  in: (x: number) => x * x * x,
  inOut: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  back: (x: number) => {
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  },
  soft: (x: number) => 1 - Math.pow(1 - x, 2),
};
/** progress of t through [a,b], eased */
export const pt = (t: number, a: number, b: number, e: (x: number) => number = ease.inOut) => e(clamp((t - a) / (b - a)));
/** damped spring pop 0→1 starting at a */
export const pop = (t: number, a: number, k = 9) => {
  const x = t - a;
  if (x <= 0) return 0;
  return 1 - Math.exp(-k * x * 0.9) * Math.cos(k * x * 1.15);
};

export type Line = {text: string; start: number; end: number; segs?: {c: number; s: number; e: number}[]};
export const TL = timeline as {duration: number; voice: boolean; lines: Line[]};
export const LINES = TL.lines;
/** start of scene i (= its line start), and the start of the next scene */
export const S = (i: number) => (i === 0 ? 0 : LINES[i].start - 0.12);
export const E = (i: number) => (i + 1 < LINES.length ? S(i + 1) : TL.duration);
/** which scene is on at time t */
export const sceneAt = (t: number) => {
  let k = 0;
  for (let i = 0; i < LINES.length; i++) if (t >= S(i)) k = i;
  return k;
};

/** global time of the moment the narrator reaches `word` (first match at/after `from`) in line i: uniform per character */
/** time a character of a line is spoken: inside the real speech segment when the voice gave segments */
export const charTime = (l: Line, idx: number) => {
  const g = l.segs;
  if (!g || !g.length) return l.start + (idx / l.text.length) * (l.end - l.start);
  let k = 0;
  while (k + 1 < g.length && idx >= g[k + 1].c) k++;
  const c1 = k + 1 < g.length ? g[k + 1].c - 1 : l.text.length;
  return g[k].s + clamp((idx - g[k].c) / Math.max(1, c1 - g[k].c), 0, 1) * (g[k].e - g[k].s);
};

export const wordAt = (i: number, word: string, nth = 0) => {
  const l = LINES[i];
  let p = -1;
  for (let k = 0; k <= nth; k++) p = l.text.toLowerCase().indexOf(word.toLowerCase(), p + 1);
  if (p < 0) return l.start;
  return charTime(l, p);
};

export const rnd = (s: number) => {
  const x = Math.sin(s * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
