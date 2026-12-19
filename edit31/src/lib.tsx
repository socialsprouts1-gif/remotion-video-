import React from 'react';

export const FPS = 30;
export const W = 1920;
export const H = 1080;

// Look: warm off-white paper, NeuraChat's app green, near-black type.
export const C = {
  bg: '#F3F3EE',
  ink: '#121614',
  ink2: '#3B423E',
  grey: '#7A817C',
  grey2: '#A9AFAA',
  line: '#E6E7E1',
  field: '#F1F2EE',
  card: '#FFFFFF',
  green: '#12B76A',
  greenDeep: '#0A8F51',
  greenSoft: '#DDF5E7',
  greenTint: '#EFFAF3',
  lime: '#8FD14F',
  waBg: '#EFE7DC',
  waOut: '#D9FDD3',
  amber: '#F5A524',
};

/** true while rendering the 1080×1920 vertical cut; scenes pick their layout from it. */
export const VertCtx = React.createContext(false);
export const useV = () => React.useContext(VertCtx);
/** Pick the horizontal or the vertical value. */
export const hv = <T,>(v: boolean, h: T, vert: T) => (v ? vert : h);

export const FONT ='"InterV", Inter, system-ui, sans-serif';

export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3);
export const easeOutQuint = (x: number) => 1 - Math.pow(1 - x, 5);
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const easeBack = (x: number) => {
  const c1 = 1.4;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};

/** Progress 0→1 of a move that starts at `start` (s) and lasts `dur` (s). */
export const prog = (t: number, start: number, dur = 0.6, e: (x: number) => number = easeOut) =>
  e(clamp((t - start) / dur));

export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;

/** Blur-and-rise entrance, blur-and-lift exit — the film's one transition. */
export const Reveal: React.FC<{
  t: number;
  at: number;
  out?: number;
  dy?: number;
  blur?: number;
  dur?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({t, at, out, dy = 18, blur = 14, dur = 0.7, style, children}) => {
  const i = prog(t, at, dur);
  const o = out === undefined ? 0 : prog(t, out, 0.5, easeInOut);
  if (i <= 0 || o >= 1) return null;
  const b = (1 - i) * blur + o * blur;
  return (
    <div
      style={{
        opacity: i * (1 - o),
        filter: b > 0.05 ? `blur(${b}px)` : undefined,
        transform: `translateY(${(1 - i) * dy - o * dy * 0.6}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Characters typed out from `at` at `cps` chars per second, with a caret while typing. */
export const Typed: React.FC<{t: number; at: number; text: string; cps?: number; caret?: boolean}> = ({
  t,
  at,
  text,
  cps = 22,
  caret = true,
}) => {
  const n = Math.floor(clamp((t - at) * cps, 0, text.length));
  const typing = t >= at && n < text.length + 2 && t < at + text.length / cps + 0.6;
  const blink = Math.floor(t * 2.4) % 2 === 0;
  return (
    <>
      {text.slice(0, n)}
      {caret && typing && (
        <span style={{display: 'inline-block', width: 2, height: '1.05em', background: C.ink, marginLeft: 1, verticalAlign: '-0.15em', opacity: blink ? 1 : 0.15}} />
      )}
    </>
  );
};

/** Deterministic pseudo-random. */
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Count up a number between two times. */
export const count = (t: number, at: number, dur: number, to: number, from = 0) =>
  Math.round(lerp(from, to, prog(t, at, dur, easeOutQuint)));

export const fmt = (n: number) => n.toLocaleString('en-IN');
