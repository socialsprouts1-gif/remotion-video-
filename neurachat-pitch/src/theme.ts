import {continueRender, delayRender, Easing, staticFile} from 'remotion';

// Neuraxine "Graphite and Lime"
export const C = {
  base: '#111111',
  panel: '#1F1F1F',
  panel2: '#2A2A2A',
  line: '#333333',
  lime: '#C6F432',
  limeDark: '#1E2A05',
  text: '#F2F2F0',
  muted: '#7A7A7A',
  red: '#E5484D', // fear / loss moments ONLY
  ink: '#111111',
  chatBg: '#161616',
  bubbleIn: '#262626',
  bubbleOut: '#2B3A0D',
};

export const FONT = 'Poppins, sans-serif';
export const FPS = 30;

let loaded = false;
if (!loaded && typeof document !== 'undefined') {
  loaded = true;
  const h = delayRender('fonts');
  const faces: FontFace[] = [];
  for (const w of [500, 600, 700, 800]) {
    faces.push(new FontFace('Poppins', `url(${staticFile(`fonts/poppins-latin-${w}-normal.woff2`)})`, {weight: String(w)}));
    faces.push(new FontFace('Poppins', `url(${staticFile(`fonts/poppins-latin-ext-${w}-normal.woff2`)})`, {weight: String(w), unicodeRange: 'U+0100-024F, U+20A0-20CF, U+2113, U+2C60-2C7F, U+A720-A7FF'}));
  }
  faces.forEach((f) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(f));
  Promise.all(faces.map((f) => f.load())).then(() => continueRender(h)).catch(() => continueRender(h));
}

export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.55, 0, 0.9, 0.3),
  back: Easing.bezier(0.34, 1.56, 0.64, 1),
};

/** 0→1 between t0 and t1 (seconds), eased. */
export const pt = (t: number, t0: number, t1: number, e: (x: number) => number = ease.out) =>
  t <= t0 ? 0 : t >= t1 ? 1 : e((t - t0) / (t1 - t0));

/** 0→1→0 window. */
export const win = (t: number, a: number, b: number, fin = 0.3, fout = 0.3) => pt(t, a, a + fin) * (1 - pt(t, b - fout, b, ease.in));

export const rand = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const norm = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
