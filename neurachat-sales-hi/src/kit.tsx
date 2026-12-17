import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, Easing, Img, interpolate, staticFile} from 'remotion';
import timeline from './timeline.json';
import events from './events.json';

export const FPS = 30;
export const TL = timeline;
export type Scene = (typeof timeline.scenes)[number];
export const START: Record<string, number> = Object.fromEntries(TL.scenes.map((s) => [s.id, s.start]));
export const END: Record<string, number> = Object.fromEntries(TL.scenes.map((s) => [s.id, s.start + s.dur]));
/** absolute time (s) of a named event from events.json */
export const E = (k: keyof typeof events) => START[events[k][0] as string] + (events[k][1] as number);

export const T = {
  bg: '#050605',
  bg2: '#0B0F0C',
  lime: '#C2FF3D',
  limeDeep: '#86D61F',
  green: '#13A84E',
  wa: '#25D366',
  ink: '#F4F7F1',
  sub: '#9AA39C',
  dim: '#5E6660',
  line: 'rgba(255,255,255,0.09)',
  glass: 'rgba(255,255,255,0.045)',
  // in-app chat palette (generic dark messenger look)
  chatBg: '#0C1512',
  inB: '#1B2622',
  outB: '#0F5A45',
};
export const LIMEGRAD = 'linear-gradient(100deg, #E6FF8A 0%, #C2FF3D 45%, #3BE07A 100%)';
export const SANS = 'Inter, sans-serif';
export const MONO = '"Geist Mono", monospace';

let ready = false;
const P =
  typeof document === 'undefined'
    ? Promise.resolve()
    : Promise.all(
        [new FontFace('Inter', `url(${staticFile('fonts/Inter.ttf')})`, {weight: '100 900'}), new FontFace('Geist Mono', `url(${staticFile('fonts/GeistMono.ttf')})`, {weight: '100 900'})].map((f) =>
          f.load().then((ff) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(ff)),
        ),
      ).then(() => {
        ready = true;
      });
export const useFonts = () => {
  const [ok, setOk] = useState(ready);
  const [h] = useState(() => (ready ? null : delayRender('fonts')));
  useEffect(() => {
    P.then(() => {
      setOk(true);
      if (h !== null) continueRender(h);
    });
  }, [h]);
  return ok;
};

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const EXPO = Easing.out(Easing.exp);
export const BACK = Easing.out(Easing.back(1.6));
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (t: number, a: number, b: number, e = Easing.inOut(Easing.cubic)) => interpolate(t, [a, b], [0, 1], {...cl, easing: e});
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const abs = (x: number, y: number, st: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: x, top: y, ...st});
/** fade/slide window: 0 before a, ramps in over `inD`, holds, ramps out over `outD` ending at b */
export const win = (t: number, a: number, b: number, inD = 0.35, outD = 0.35) => Math.min(ease(t, a, a + inD, EXPO), 1 - ease(t, b - outD, b));
export const gradText = (g = LIMEGRAD): React.CSSProperties => ({backgroundImage: g, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'});

export const Logo: React.FC<{size: number; style?: React.CSSProperties}> = ({size, style}) => <Img src={staticFile('brand/nx.png')} style={{width: size, height: size * (590 / 810), ...style}} />;

/** generic green chat-bubble glyph (not a trademarked logo) */
export const ChatGlyph: React.FC<{size: number; c?: string}> = ({size, c = T.wa}) => (
  <svg width={size} height={size} viewBox="0 0 48 48">
    <path d="M24 5C13.5 5 5 12.9 5 22.6c0 5.2 2.5 9.9 6.4 13.1L9.8 43l7.6-3.9c2.1.6 4.3.9 6.6.9 10.5 0 19-7.9 19-17.6S34.5 5 24 5z" fill={c} />
    <circle cx="16" cy="23" r="2.6" fill="#06130C" />
    <circle cx="24" cy="23" r="2.6" fill="#06130C" />
    <circle cx="32" cy="23" r="2.6" fill="#06130C" />
  </svg>
);

/** pointer cursor with click ripple */
export const Cursor: React.FC<{x: number; y: number; t: number; clicks?: number[]; o?: number; scale?: number}> = ({x, y, t, clicks = [], o = 1, scale = 1}) => {
  const c = clicks.find((ct) => t >= ct - 0.08 && t < ct + 0.6);
  const press = c !== undefined ? 1 - 0.14 * Math.sin(Math.PI * clamp01((t - c + 0.08) / 0.24)) : 1;
  const rip = c !== undefined ? clamp01((t - c) / 0.55) : 0;
  return (
    <div style={abs(x, y, {width: 0, height: 0, opacity: o, zIndex: 50})}>
      {c !== undefined && t >= c ? (
        <div style={abs(-60 * scale * rip - 6, -60 * scale * rip - 6, {width: 12 + 120 * scale * rip, height: 12 + 120 * scale * rip, borderRadius: '50%', border: `${4 * (1 - rip)}px solid ${T.lime}`, opacity: 1 - rip, boxShadow: `0 0 30px ${T.lime}`})} />
      ) : null}
      <svg width={46 * scale} height={56 * scale} viewBox="0 0 46 56" style={{position: 'absolute', left: -4, top: -2, transform: `scale(${press})`, transformOrigin: '4px 2px', filter: 'drop-shadow(0 8px 14px rgba(0,0,0,0.55))'}}>
        <path d="M4 2 L4 44 L15 34 L23 52 L31 48 L23 31 L38 31 Z" fill="#fff" stroke="#0B0F0C" strokeWidth={3} strokeLinejoin="round" />
      </svg>
    </div>
  );
};

/** cursor path through keyframes [t, x, y] with eased moves */
export const path = (t: number, keys: [number, number, number][]): [number, number] => {
  if (t <= keys[0][0]) return [keys[0][1], keys[0][2]];
  for (let i = 1; i < keys.length; i++) {
    const [t1, x1, y1] = keys[i];
    const [t0, x0, y0] = keys[i - 1];
    if (t <= t1) {
      const k = Easing.inOut(Easing.cubic)(clamp01((t - t0) / (t1 - t0)));
      return [lerp(x0, x1, k), lerp(y0, y1, k)];
    }
  }
  const l = keys[keys.length - 1];
  return [l[1], l[2]];
};

/** hand-drawn ellipse that draws itself on */
export const Scribble: React.FC<{x: number; y: number; w: number; h: number; t: number; at: number; until?: number; c?: string; sw?: number}> = ({x, y, w, h, t, at, until = 1e9, c = T.lime, sw = 5}) => {
  const k = ease(t, at, at + 0.4, Easing.out(Easing.cubic));
  const o = 1 - ease(t, until - 0.15, until);
  if (k <= 0 || o <= 0) return null;
  const n = 64;
  const pts = Array.from({length: n + 1}, (_, i) => {
    const a = -Math.PI * 0.6 + (i / n) * Math.PI * 2.15;
    const wob = 1 + Math.sin(i * 0.7) * 0.025;
    return `${i ? 'L' : 'M'}${w / 2 + Math.cos(a) * (w / 2) * wob * (1 + i / n / 14)} ${h / 2 + Math.sin(a) * (h / 2) * wob}`;
  }).join(' ');
  return (
    <svg width={w + 40} height={h + 40} viewBox={`-20 -20 ${w + 40} ${h + 40}`} style={abs(x - 20, y - 20, {overflow: 'visible', pointerEvents: 'none', zIndex: 40, opacity: o})}>
      <path d={pts} fill="none" stroke={c} strokeWidth={sw} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} style={{filter: `drop-shadow(0 0 8px ${c})`}} />
    </svg>
  );
};

/** lime annotation pill with a leader dot */
export const Callout: React.FC<{t: number; a: number; b: number; x: number; y: number; text: string; side?: 'l' | 'r'}> = ({t, a, b, x, y, text, side = 'l'}) => {
  const k = win(t, a, b, 0.45, 0.3);
  if (k <= 0) return null;
  return (
    <div
      style={abs(x, y, {
        transform: `translate(${side === 'r' ? '-100%' : '0'}, 0) translateX(${(1 - k) * (side === 'r' ? 40 : -40)}px) scale(${lerp(0.9, 1, k)})`,
        transformOrigin: side === 'r' ? '100% 50%' : '0% 50%',
        opacity: k,
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '16px 26px',
        borderRadius: 999,
        background: 'rgba(12,18,14,0.82)',
        border: '1.5px solid rgba(194,255,61,0.55)',
        boxShadow: '0 18px 40px rgba(0,0,0,0.5), 0 0 30px rgba(194,255,61,0.18)',
        backdropFilter: 'blur(10px)',
        whiteSpace: 'nowrap',
        zIndex: 45,
      })}
    >
      <div style={{width: 12, height: 12, borderRadius: 6, background: T.lime, boxShadow: `0 0 12px ${T.lime}`}} />
      <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 30, color: T.ink, letterSpacing: -0.4}}>{text}</span>
    </div>
  );
};

/** per-character rise / blur-in headline */
export const Chars: React.FC<{t: number; at: number; text: string; size: number; color?: string; grad?: boolean; stagger?: number; weight?: number; align?: 'left' | 'center'}> = ({t, at, text, size, color = T.ink, grad, stagger = 0.02, weight = 800, align = 'left'}) => {
  let ci = 0;
  return (
    <div style={{fontFamily: SANS, fontWeight: weight, fontSize: size, lineHeight: 1.02, letterSpacing: -size * 0.04, textAlign: align}}>
      {text.split('\n').map((ln, li) => (
        <div key={li} style={{whiteSpace: 'nowrap'}}>
          {ln.split('').map((ch, i) => {
            const my = ci++;
            const a = at + my * stagger;
            const k = ease(t, a, a + 0.6, EXPO);
            const blur = (1 - k) * 12;
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block',
                  whiteSpace: 'pre',
                  transform: `translateY(${(1 - k) * size * 0.6}px) rotate(${(1 - k) * 8}deg)`,
                  transformOrigin: '0% 100%',
                  opacity: k,
                  filter: grad ? `${blur > 0.3 ? `blur(${blur}px) ` : ''}drop-shadow(0 0 ${size * 0.15}px rgba(194,255,61,0.35))` : blur > 0.3 ? `blur(${blur}px)` : undefined,
                  ...(grad ? gradText() : {color}),
                }}
              >
                {ch}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export const Tag: React.FC<{t: number; at?: number; children: React.ReactNode; center?: boolean}> = ({t, at = 0, children, center}) => {
  const k = ease(t, at, at + 0.5, EXPO);
  return (
    <div style={{display: 'flex', alignItems: 'center', justifyContent: center ? 'center' : 'flex-start', gap: 16, fontFamily: MONO, fontSize: 24, letterSpacing: 5, color: T.sub, opacity: k}}>
      <div style={{width: 56 * k, height: 2, background: LIMEGRAD}} />
      <span style={{whiteSpace: 'nowrap'}}>{children}</span>
      {center ? <div style={{width: 56 * k, height: 2, background: LIMEGRAD}} /> : null}
    </div>
  );
};
