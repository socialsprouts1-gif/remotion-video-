import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, Easing, interpolate, staticFile} from 'remotion';
import {theme as T} from './content';
import timeline from './timeline.json';

export const FPS = 30;
export const TL = timeline;
export type TLScene = (typeof timeline.scenes)[number];
export const sceneOf = (id: string) => TL.scenes.find((s) => s.id === id)!;

// ---------------- fonts ----------------
export const F = 'Poppins, sans-serif';
let fontsReady = false;
const fontPromise =
  typeof document === 'undefined'
    ? Promise.resolve()
    : Promise.all(
        [
          new FontFace('Poppins', `url(${staticFile('fonts/poppins-latin-500-normal.woff2')})`, {weight: '500'}),
          new FontFace('Poppins', `url(${staticFile('fonts/poppins-latin-800-normal.woff2')})`, {weight: '800'}),
          new FontFace('Poppins', `url(${staticFile('fonts/poppins-devanagari-500-normal.woff2')})`, {weight: '500', unicodeRange: 'U+20B9'}),
          new FontFace('Poppins', `url(${staticFile('fonts/poppins-devanagari-800-normal.woff2')})`, {weight: '800', unicodeRange: 'U+20B9'}),
        ].map((f) => f.load().then((ff) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(ff))),
      ).then(() => {
        fontsReady = true;
      });
export const useFonts = () => {
  const [ready, setReady] = useState(fontsReady);
  const [handle] = useState(() => (fontsReady ? null : delayRender('fonts')));
  useEffect(() => {
    fontPromise.then(() => {
      setReady(true);
      if (handle !== null) continueRender(handle);
    });
  }, [handle]);
  return ready;
};

// ---------------- motion helpers ----------------
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const ease = (t: number, a: number, b: number, e = Easing.inOut(Easing.cubic)) => interpolate(t, [a, b], [0, 1], {...clamp, easing: e});
export const pop = (t: number, a: number, d = 0.4) => ease(t, a, a + d, Easing.out(Easing.back(1.7)));
export const slam = (t: number, a: number, d = 0.25) => ease(t, a, a + d, Easing.out(Easing.exp));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const abs = (x: number, y: number, extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: x, top: y, ...extra});
export const rupee = (n: number) => '₹' + n.toLocaleString('en-IN');

/** local time (s) at which a word containing `needle` starts in line `li` of scene `id` */
export const wordAt = (id: string, li: number, needle: string, fallback = 0) => {
  const s = sceneOf(id);
  const ln = s.lines[li];
  if (!ln) return fallback;
  const w = ln.words.find((x) => x.w.toLowerCase().includes(needle.toLowerCase()));
  return (w ? w.t0 : ln.at) - s.start;
};
export const lineAt = (id: string, li: number) => {
  const s = sceneOf(id);
  return (s.lines[li]?.at ?? s.start) - s.start;
};

// ---------------- rich text: *highlight* ----------------
export const Rich: React.FC<{text: string; color?: string; hl?: string}> = ({text, color = T.text, hl = T.lime}) => (
  <>
    {text.split(/(\*[^*]+\*)/).filter(Boolean).map((p, i) => (
      <span key={i} style={{color: p.startsWith('*') ? hl : color}}>
        {p.replace(/\*/g, '')}
      </span>
    ))}
  </>
);

// ---------------- icons ----------------
export const Check: React.FC<{size: number; color?: string; w?: number}> = ({size, color = T.base, w = 3.2}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const Ticks: React.FC<{color: string; size?: number}> = ({color, size = 22}) => (
  <svg width={size * 1.4} height={size} viewBox="0 0 34 24">
    <path d="M2 13l5 5L18 6M14 16l2 2L28 6" fill="none" stroke={color} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
export const WaIcon: React.FC<{size: number; color?: string; bg?: string}> = ({size, color = '#fff', bg = T.wa}) => (
  <svg width={size} height={size} viewBox="0 0 32 32">
    <circle cx="16" cy="16" r="16" fill={bg} />
    <path d="M16 6.5a9.4 9.4 0 0 0-8.1 14.2L6.6 25.4l4.8-1.3A9.4 9.4 0 1 0 16 6.5z" fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    <path d="M12.6 11.6c.3-.6.6-.6.9-.6h.6c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.5.7c-.1.2-.2.3 0 .6.6 1 1.6 2 2.7 2.6.3.2.5.1.6 0l.7-.8c.2-.2.4-.2.6-.1l1.9.9c.3.1.4.3.4.5 0 .6-.3 1.6-1.6 2-1.2.4-2.8 0-4.8-1.3-2.3-1.5-3.6-3.7-3.9-4.6-.3-1-.2-2.2.6-2.9z" fill={color} />
  </svg>
);

// ---------------- phone mockup + chat ----------------
export const Phone: React.FC<{
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  sub?: string;
  avatar?: string;
  avatarBg?: string;
  style?: React.CSSProperties;
  dim?: number;
  children?: React.ReactNode;
}> = ({x, y, w, h, title, sub = 'online', avatar, avatarBg = T.lime, style, dim = 0, children}) => (
  <div style={abs(x, y, {width: w, height: h, borderRadius: 54, background: '#000', padding: 14, boxSizing: 'border-box', boxShadow: '0 30px 60px rgba(0,0,0,0.45)', ...style})}>
    <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 42, overflow: 'hidden', background: T.waDark}}>
      <div style={{height: 110, background: T.panel, display: 'flex', alignItems: 'center', gap: 16, padding: '28px 22px 0', boxSizing: 'border-box'}}>
        <div style={{width: 58, height: 58, borderRadius: 29, background: avatarBg, color: T.base, fontFamily: F, fontWeight: 800, fontSize: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{avatar ?? title[0]}</div>
        <div style={{minWidth: 0}}>
          <div style={{fontFamily: F, fontWeight: 800, fontSize: 27, color: T.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{title}</div>
          <div style={{fontFamily: F, fontWeight: 500, fontSize: 19, color: T.muted}}>{sub}</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, top: 110, right: 0, bottom: 0}}>{children}</div>
      {dim > 0 ? <div style={{position: 'absolute', inset: 0, background: `rgba(17,17,17,${dim})`}} /> : null}
    </div>
  </div>
);
export const Bubble: React.FC<{
  out?: boolean;
  text: React.ReactNode;
  time?: string;
  from?: string;
  k?: number;
  grey?: number;
  ticks?: string;
  maxW?: number;
  size?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({out, text, time = '11:02', from, k = 1, grey = 0, ticks, maxW = 400, size = 26, style, children}) => (
  <div
    style={{
      alignSelf: out ? 'flex-end' : 'flex-start',
      maxWidth: maxW,
      transform: `scale(${k})`,
      transformOrigin: out ? 'right bottom' : 'left bottom',
      opacity: Math.min(1, k * 1.5) * (1 - grey * 0.45),
      filter: `grayscale(${grey})`,
      padding: '12px 18px',
      borderRadius: out ? '20px 6px 20px 20px' : '6px 20px 20px 20px',
      background: out ? T.bubbleOut : T.bubbleIn,
      fontFamily: F,
      fontWeight: 500,
      fontSize: size,
      lineHeight: 1.3,
      color: T.text,
      ...style,
    }}
  >
    {from ? <div style={{fontWeight: 800, fontSize: size * 0.72, color: T.lime, marginBottom: 2}}>{from}</div> : null}
    {text}
    {children}
    <div style={{display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 6, fontSize: size * 0.62, color: 'rgba(242,242,240,0.6)', marginTop: 2}}>
      {time}
      {ticks ? <Ticks color={ticks} size={size * 0.62} /> : null}
    </div>
  </div>
);
export const ChatCol: React.FC<{children: React.ReactNode; gap?: number; pad?: number}> = ({children, gap = 14, pad = 22}) => (
  <div style={{position: 'absolute', left: pad, right: pad, top: 24, display: 'flex', flexDirection: 'column', gap}}>{children}</div>
);
export const Chip: React.FC<{children: React.ReactNode; bg?: string; color?: string; border?: string; size?: number; style?: React.CSSProperties}> = ({children, bg = T.panel, color = T.text, border, size = 26, style}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: 10, padding: `${size * 0.4}px ${size * 0.8}px`, borderRadius: 999, background: bg, color, border: border ? `3px solid ${border}` : undefined, fontFamily: F, fontWeight: 800, fontSize: size, whiteSpace: 'nowrap', ...style}}>{children}</div>
);
export const Stamp: React.FC<{text: string; color: string; k: number; x: number; y: number; rot?: number; size?: number}> = ({text, color, k, x, y, rot = -12, size = 80}) =>
  k <= 0 ? null : (
    <div style={abs(x, y, {transform: `translate(-50%,-50%) rotate(${rot}deg) scale(${lerp(2.4, 1, Math.min(1, k))})`, opacity: Math.min(1, k * 3), border: `${size * 0.09}px solid ${color}`, borderRadius: size * 0.2, padding: `${size * 0.12}px ${size * 0.35}px`, color, fontFamily: F, fontWeight: 800, fontSize: size, letterSpacing: size * 0.04, whiteSpace: 'nowrap', background: 'rgba(17,17,17,0.85)'})}>{text}</div>
  );
