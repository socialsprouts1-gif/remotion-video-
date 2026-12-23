// Shared look for the Muse video: Claude palette, springs, cards, icons, type.
import React from 'react';
import {Easing, interpolate, spring, staticFile} from 'remotion';

export const FPS = 30;
export const W = 1920, H = 1080;
export const INK = '#141413', MUTED = '#73726c', CLAY = '#d97757', CLAY2 = '#e8a48a', SAGE = '#788c5d', SAND = '#e8e6dc', BG = '#faf9f5', PAPER = '#ffffff';

export const fontCss = `
@font-face{font-family:Pop;font-weight:600;src:url(${staticFile('fonts/poppins-latin-600-normal.woff2')}) format('woff2');}
@font-face{font-family:Pop;font-weight:700;src:url(${staticFile('fonts/poppins-latin-700-normal.woff2')}) format('woff2');}
@font-face{font-family:Pop;font-weight:800;src:url(${staticFile('fonts/poppins-latin-800-normal.woff2')}) format('woff2');}
@font-face{font-family:Play;font-style:italic;font-weight:800;src:url(${staticFile('fonts/playfair-display-latin-800-italic.woff2')}) format('woff2');}
`;

// t = seconds. Springs/eases take times in seconds.
export const sp = (t: number, at: number, damping = 15, mass = 0.8, stiffness = 130) =>
  spring({frame: Math.round((t - at) * FPS), fps: FPS, config: {damping, mass, stiffness}});
export const ease = (t: number, a: number, b: number) =>
  interpolate(t, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.22, 1, 0.36, 1)});
export const shadow = '0 24px 60px rgba(20,20,19,0.10), 0 6px 16px rgba(20,20,19,0.06)';
export const shadowHi = '0 40px 90px rgba(20,20,19,0.16), 0 10px 24px rgba(20,20,19,0.08)';

// Element entrance: rises, unblurs, fades in at `at`; leaves at `out` (optional).
export const In: React.FC<{t: number; at: number; out?: number; dy?: number; dx?: number; scale?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({t, at, out, dy = 40, dx = 0, scale = 0.96, style, children}) => {
  const p = sp(t, at, 16);
  const o = out !== undefined ? ease(t, out, out + 0.35) : 0;
  const k = Math.min(1, p * 1.3) * (1 - o);
  if (t < at - 0.05 || k <= 0.001) return null;
  return <div style={{opacity: k, transform: `translate(${(1 - p) * dx}px, ${(1 - p) * dy - o * 30}px) scale(${scale + (1 - scale) * p})`, filter: `blur(${(1 - Math.min(1, p)) * 8 + o * 6}px)`, ...style}}>{children}</div>;
};

export const Kicker: React.FC<{children: React.ReactNode; color?: string}> = ({children, color = CLAY}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: 12, fontFamily: 'Pop', fontWeight: 700, fontSize: 26, letterSpacing: 4, textTransform: 'uppercase', color}}>
    <span style={{width: 34, height: 4, borderRadius: 2, background: color}} />{children}
  </div>
);

// Headline with per-word rise. Words wrapped in *stars* get the clay highlight.
export const Head: React.FC<{t: number; at: number; text: string; size?: number; color?: string; step?: number; width?: number; align?: 'left' | 'center'; serif?: boolean}> = ({t, at, text, size = 84, color = INK, step = 0.06, width, align = 'left', serif}) => {
  const words = text.split(' ');
  return (
    <div style={{width, textAlign: align, lineHeight: 1.06}}>
      {words.map((w, i) => {
        const hi = w.startsWith('*');
        const clean = w.replace(/\*/g, '');
        const p = sp(t, at + i * step, 14);
        if (t < at + i * step - 0.05) return <span key={i} style={{display: 'inline-block', fontSize: size, marginRight: size * 0.24, opacity: 0, fontFamily: 'Pop', fontWeight: 800}}>{clean}</span>;
        return <span key={i} style={{display: 'inline-block', position: 'relative', fontFamily: serif && hi ? 'Play' : 'Pop', fontStyle: serif && hi ? 'italic' : 'normal', fontWeight: 800, fontSize: size, letterSpacing: serif && hi ? 0 : -size * 0.028,
          color: hi ? CLAY : color, marginRight: size * 0.24, opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * size * 0.55}px) rotate(${(1 - p) * 4}deg)`, transformOrigin: 'left bottom'}}>
          {clean}
        </span>;
      })}
    </div>
  );
};

export const Card: React.FC<{style?: React.CSSProperties; children?: React.ReactNode; dark?: boolean}> = ({style, children, dark}) => (
  <div style={{background: dark ? INK : PAPER, color: dark ? BG : INK, borderRadius: 28, boxShadow: shadow, border: dark ? 'none' : '1px solid rgba(20,20,19,0.06)', overflow: 'hidden', position: 'relative', ...style}}>{children}</div>
);

// Light sweep across a card (premium sheen), once, starting at `at`.
export const Sheen: React.FC<{t: number; at: number}> = ({t, at}) => {
  const p = ease(t, at, at + 1.1);
  if (p <= 0 || p >= 1) return null;
  return <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: `linear-gradient(105deg, transparent ${p * 140 - 40}%, rgba(255,255,255,0.55) ${p * 140 - 25}%, transparent ${p * 140 - 10}%)`}} />;
};

const P = (d: string, sw = 2) => <path d={d} fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />;
export const ICONS: Record<string, React.ReactNode> = {
  mail: <>{P('M3 6h18v12H3z')}{P('M3 7l9 6 9-6')}</>,
  cal: <>{P('M4 5h16v15H4z')}{P('M16 3v4M8 3v4M4 10h16')}</>,
  insta: <>{P('M4 4h16v16H4z')}<circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth={2} /><circle cx="17" cy="7" r="1" fill="currentColor" /></>,
  video: <>{P('M3 6h13v12H3z')}{P('M16 10l5-3v10l-5-3')}</>,
  megaphone: <>{P('M3 10v4h4l8 5V5L7 10z')}{P('M18 9a4 4 0 010 6')}</>,
  clock: <>{P('M12 21a9 9 0 100-18 9 9 0 000 18z')}{P('M12 7v5l3 2')}</>,
  user: <>{P('M12 12a4 4 0 100-8 4 4 0 000 8z')}{P('M4 21a8 8 0 0116 0')}</>,
  users: <>{P('M9 11a4 4 0 100-8 4 4 0 000 8z')}{P('M2 21a7 7 0 0114 0')}{P('M16 3.5a4 4 0 010 7.5M22 21a7 7 0 00-4-6.3')}</>,
  bolt: P('M13 2L4 14h7l-1 8 9-12h-7z'),
  spark: P('M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z'),
  check: P('M5 12.5l4.5 4.5L19 7.5', 3),
  x: P('M6 6l12 12M18 6L6 18', 3),
  rupee: <>{P('M7 4h11M7 9h11M7 4c6 0 6 9 0 9h-1l9 8')}</>,
  bag: <>{P('M5 8h14l-1 13H6z')}{P('M9 8V6a3 3 0 016 0v2')}</>,
  globe: <>{P('M12 21a9 9 0 100-18 9 9 0 000 18z')}{P('M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18')}</>,
  chat: P('M21 12a8 8 0 01-11.6 7.1L4 20l1.1-4.6A8 8 0 1121 12z'),
  phone: P('M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2'),
  link: <>{P('M10 14a4 4 0 006 0l3-3a4 4 0 00-6-6l-1 1')}{P('M14 10a4 4 0 00-6 0l-3 3a4 4 0 006 6l1-1')}</>,
  bell: <>{P('M6 16V11a6 6 0 0112 0v5l2 2H4z')}{P('M10 21h4')}</>,
  doc: <>{P('M6 3h9l4 4v14H6z')}{P('M9 12h7M9 16h7M9 8h3')}</>,
  search: <>{P('M11 18a7 7 0 100-14 7 7 0 000 14z')}{P('M20 20l-4-4')}</>,
  chart: <>{P('M4 20V4M4 20h16')}{P('M8 16l4-5 3 3 5-7')}</>,
  shield: P('M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z'),
  warn: <>{P('M12 3l10 18H2z')}{P('M12 10v5M12 18v.5')}</>,
  heart: P('M12 20s-8-5-8-11a4.5 4.5 0 018-2.5A4.5 4.5 0 0120 9c0 6-8 11-8 11z'),
  plug: <>{P('M9 3v5M15 3v5M6 8h12v4a6 6 0 01-12 0z')}{P('M12 18v3')}</>,
  rocket: <>{P('M5 19c0-3 1-5 3-6l3 3c-1 2-3 3-6 3z')}{P('M9 13c2-6 6-9 11-10-1 5-4 9-10 11z')}{P('M14 8.5a1.5 1.5 0 103 0 1.5 1.5 0 00-3 0z')}</>,
  play: <path d="M8 5v14l11-7z" fill="currentColor" />,
  send: <>{P('M22 2L11 13')}{P('M22 2l-7 20-4-9-9-4z')}</>,
  edit: P('M4 20h4L20 8l-4-4L4 16z'),
  scissors: <>{P('M6 9a3 3 0 100-6 3 3 0 000 6zM6 21a3 3 0 100-6 3 3 0 000 6z')}{P('M20 4L8 16M14.5 14.5L20 20M8 8l4 4')}</>,
  food: <>{P('M4 11h16a8 8 0 01-16 0z')}{P('M8 7c0-2 2-2 2-4M12 7c0-2 2-2 2-4')}</>,
  store: <>{P('M3 9l2-5h14l2 5')}{P('M3 9h18v2a3 3 0 01-6 0 3 3 0 01-6 0 3 3 0 01-6 0z')}{P('M5 13v8h14v-8')}</>,
  gym: <>{P('M3 10v4M6 7v10M18 7v10M21 10v4M6 12h12')}</>,
  plane: P('M2 13l8-2 4-8 2 1-2 8 7 2-1 2-7-1-3 6h-2l1-6-7 1z'),
  scale: <>{P('M12 3v18M5 21h14M4 7h16')}{P('M4 7l-2 6a3 3 0 006 0zM20 7l-2 6a3 3 0 006 0z')}</>,
  star: P('M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z'),
  comment: <>{P('M4 5h16v11H9l-5 4z')}{P('M8 9h8M8 12h5')}</>,
  eye: <>{P('M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7z')}<circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" strokeWidth={2} /></>,
};
export const Icon: React.FC<{k: string; s?: number; c?: string}> = ({k, s = 32, c = INK}) => (
  <svg width={s} height={s} viewBox="0 0 24 24" style={{color: c, display: 'block'}}>{ICONS[k]}</svg>
);

// Rounded icon tile.
export const Tile: React.FC<{k: string; s?: number; tone?: 'clay' | 'ink' | 'sage' | 'sand' | 'paper'}> = ({k, s = 72, tone = 'sand'}) => {
  const bg = {clay: CLAY, ink: INK, sage: SAGE, sand: SAND, paper: PAPER}[tone];
  const fg = tone === 'sand' || tone === 'paper' ? INK : '#fff';
  return <div style={{width: s, height: s, borderRadius: s * 0.28, background: bg, display: 'grid', placeItems: 'center', flexShrink: 0, boxShadow: tone === 'paper' ? shadow : 'none'}}><Icon k={k} s={s * 0.5} c={fg} /></div>;
};

// A row item: icon tile + label (+ optional tick when `done`).
export const Row: React.FC<{k: string; label: string; done?: boolean; tone?: 'clay' | 'ink' | 'sage' | 'sand'; size?: number; sub?: string}> = ({k, label, done, tone = 'sand', size = 34, sub}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '18px 28px 18px 18px', background: PAPER, borderRadius: 24, boxShadow: shadow, border: '1px solid rgba(20,20,19,0.05)'}}>
    <Tile k={done ? 'check' : k} s={size * 2} tone={done ? 'sage' : tone} />
    <div style={{flex: 1}}>
      <div style={{fontFamily: 'Pop', fontWeight: 700, fontSize: size, color: INK, letterSpacing: -0.5, lineHeight: 1.15}}>{label}</div>
      {sub && <div style={{fontFamily: 'Pop', fontWeight: 600, fontSize: size * 0.62, color: MUTED, marginTop: 4}}>{sub}</div>}
    </div>
  </div>
);

export const Pill: React.FC<{children: React.ReactNode; tone?: 'clay' | 'ink' | 'sage' | 'sand'; size?: number}> = ({children, tone = 'sand', size = 26}) => {
  const bg = {clay: CLAY, ink: INK, sage: SAGE, sand: SAND}[tone];
  return <span style={{display: 'inline-flex', alignItems: 'center', gap: 10, padding: `${size * 0.35}px ${size * 0.8}px`, borderRadius: 999, background: bg, color: tone === 'sand' ? INK : '#fff', fontFamily: 'Pop', fontWeight: 700, fontSize: size}}>{children}</span>;
};

// Chat bubble (prompt from "me" or reply from Muse).
export const Bubble: React.FC<{me?: boolean; children: React.ReactNode; size?: number}> = ({me, children, size = 34}) => (
  <div style={{display: 'flex', justifyContent: me ? 'flex-end' : 'flex-start'}}>
    <div style={{maxWidth: 760, padding: '20px 28px', borderRadius: 30, borderBottomRightRadius: me ? 8 : 30, borderBottomLeftRadius: me ? 30 : 8,
      background: me ? INK : PAPER, color: me ? BG : INK, fontFamily: 'Pop', fontWeight: 600, fontSize: size, lineHeight: 1.3, boxShadow: shadow}}>{children}</div>
  </div>
);

// Typing dots.
export const Dots: React.FC<{t: number; c?: string}> = ({t, c = MUTED}) => (
  <div style={{display: 'flex', gap: 8}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 12, height: 12, borderRadius: 6, background: c, opacity: 0.35 + 0.65 * Math.max(0, Math.sin(t * 9 - i * 0.9))}} />)}</div>
);

// Muse avatar mark (abstract spark in a clay circle; not a real product logo).
export const MuseMark: React.FC<{s?: number; t?: number}> = ({s = 64, t = 0}) => (
  <div style={{width: s, height: s, borderRadius: '50%', background: `conic-gradient(from ${t * 40}deg, ${CLAY}, ${CLAY2}, ${CLAY})`, display: 'grid', placeItems: 'center', boxShadow: '0 10px 30px rgba(217,119,87,0.35)', flexShrink: 0}}>
    <Icon k="spark" s={s * 0.55} c="#fff" />
  </div>
);

// Checkbox progress bar.
export const Bar: React.FC<{p: number; w: number; tone?: string}> = ({p, w, tone = CLAY}) => (
  <div style={{width: w, height: 12, borderRadius: 6, background: SAND, overflow: 'hidden'}}><div style={{width: `${p * 100}%`, height: '100%', borderRadius: 6, background: tone}} /></div>
);
