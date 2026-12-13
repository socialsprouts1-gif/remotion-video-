// Editorial "sage" building blocks: cards, line-art icons, phone outline, eyebrow, chips.
import React from 'react';
import {sage as T} from './content';
import {abs, ease, F, pop} from './lib';

export {T};
export const SERIF_TRACK = 6; // eyebrow letter spacing

export const Card: React.FC<{
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  on?: number; // 0..1 olive fill
  pad?: number;
  r?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({x, y, w, h, on = 0, pad = 26, r = 26, style, children}) => (
  <div
    style={{
      ...(x !== undefined ? abs(x, y ?? 0) : {position: 'relative'}),
      width: w,
      height: h,
      boxSizing: 'border-box',
      padding: pad,
      borderRadius: r,
      background: on > 0.5 ? T.lime : T.panel,
      border: `2px solid ${on > 0.5 ? T.lime : T.line}`,
      boxShadow: on > 0.5 ? '0 18px 40px rgba(90,107,52,0.28)' : '0 10px 30px rgba(70,64,40,0.07)',
      color: on > 0.5 ? T.darkText : T.text,
      fontFamily: F,
      ...style,
    }}
  >
    {children}
  </div>
);

/** appear: fade + rise */
export const rise = (t: number, at: number, d = 0.45): React.CSSProperties => {
  const k = ease(t, at, at + d);
  return {opacity: k, transform: `translateY(${(1 - k) * 34}px)`};
};
export const popIn = (t: number, at: number, d = 0.4): React.CSSProperties => {
  const k = pop(t, at, d);
  return {opacity: Math.min(1, k * 2), transform: `scale(${0.7 + 0.3 * k})`};
};

export const Eyebrow: React.FC<{text: string; k: number; size?: number; color?: string}> = ({text, k, size = 24, color = T.lime}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 14, fontFamily: F, fontWeight: 800, fontSize: size, letterSpacing: SERIF_TRACK, color, opacity: k}}>
    <div style={{width: 38 * k, height: 3, background: color}} />
    <span style={{whiteSpace: 'nowrap'}}>{text}</span>
  </div>
);

export const Pill: React.FC<{children: React.ReactNode; on?: boolean; size?: number; style?: React.CSSProperties}> = ({children, on, size = 24, style}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      padding: `${size * 0.45}px ${size * 0.9}px`,
      borderRadius: 999,
      background: on ? T.lime : T.panel,
      border: `2px solid ${on ? T.lime : T.line}`,
      color: on ? T.darkText : T.text,
      fontFamily: F,
      fontWeight: 500,
      fontSize: size,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);

export const CheckDot: React.FC<{size?: number; on?: boolean; color?: string}> = ({size = 44, on = true, color = T.lime}) => (
  <div style={{width: size, height: size, borderRadius: size / 2, background: on ? color : 'transparent', border: on ? 'none' : `2px solid ${T.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
    {on ? (
      <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 24 24">
        <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke={T.darkText} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ) : null}
  </div>
);

// ---------------- line icons (24x24 grid, stroke only) ----------------
const P: Record<string, string> = {
  list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
  clock: 'M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  signal: 'M5 12a7 7 0 0 1 14 0M8 12a4 4 0 0 1 8 0M12 12v8M2 9a12 12 0 0 1 20 0',
  ban: 'M5.6 5.6l12.8 12.8M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4',
  megaphone: 'M3 10v4h3l7 4V6L6 10zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12',
  bot: 'M5 9h14v10H5zM12 5v4M9 13h.01M15 13h.01M9 16h6M12 3h.01',
  menu: 'M4 5h16v4H4zM4 11h16v4H4zM4 17h10v3H4z',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',
  repeat: 'M17 2l3 3-3 3M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3M20 13v2a4 4 0 0 1-4 4H4',
  tag: 'M3 12V4h8l10 10-8 8zM7.5 8h.01',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
  rupee: 'M7 5h10M7 9h10M7 5c6 0 6 8 0 8l7 7',
  wrench: 'M14.7 6.3a4 4 0 0 0-5.4 5.1L4 16.7 7.3 20l5.3-5.3a4 4 0 0 0 5.1-5.4l-2.4 2.4-2.6-.7-.7-2.6z',
  support: 'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v5H4zM17 14h3v5h-3z',
  user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  store: 'M3 9l2-5h14l2 5M3 9h18M3 9c0 2 4 2 4 0 0 2 5 2 5 0 0 2 5 2 5 0 0 2 4 2 4 0M5 11v9h14v-9M10 20v-5h4v5',
};
export const Icon: React.FC<{name: keyof typeof P | string; size?: number; color?: string; w?: number}> = ({name, size = 40, color = T.text, w = 1.8}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{flexShrink: 0}}>
    <path d={P[name]} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** line-art phone outline with a plain header */
export const LinePhone: React.FC<{x: number; y: number; w: number; h: number; title: string; sub?: string; badge?: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, h, title, sub, badge, style, children}) => (
  <div style={abs(x, y, {width: w, height: h, borderRadius: 52, border: `4px solid ${T.text}`, background: T.panel, boxSizing: 'border-box', overflow: 'hidden', ...style})}>
    <div style={{position: 'absolute', left: '50%', top: 14, width: 110, height: 10, borderRadius: 5, background: T.text, transform: 'translateX(-50%)'}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 40, height: 84, borderBottom: `2px solid ${T.line}`, display: 'flex', alignItems: 'center', padding: '0 28px', gap: 14, boxSizing: 'border-box'}}>
      <div style={{flex: 1, minWidth: 0}}>
        <div style={{fontFamily: F, fontWeight: 800, fontSize: 30, color: T.text, whiteSpace: 'nowrap'}}>{title}</div>
        {sub ? <div style={{fontFamily: F, fontWeight: 500, fontSize: 18, color: T.muted}}>{sub}</div> : null}
      </div>
      {badge !== undefined && badge > 0 ? (
        <div style={{minWidth: 46, height: 46, borderRadius: 23, padding: '0 10px', boxSizing: 'border-box', background: T.lime, color: T.darkText, fontFamily: F, fontWeight: 800, fontSize: 24, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{badge}</div>
      ) : null}
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 126, bottom: 0}}>{children}</div>
  </div>
);

/** chat bubble in the editorial style */
export const Msg: React.FC<{out?: boolean; children: React.ReactNode; time?: string; style?: React.CSSProperties; size?: number; maxW?: number}> = ({out, children, time, style, size = 25, maxW = 400}) => (
  <div
    style={{
      alignSelf: out ? 'flex-end' : 'flex-start',
      maxWidth: maxW,
      padding: '12px 18px',
      borderRadius: out ? '22px 6px 22px 22px' : '6px 22px 22px 22px',
      background: out ? T.lime : T.panel2,
      border: out ? 'none' : `2px solid ${T.line}`,
      color: out ? T.darkText : T.text,
      fontFamily: F,
      fontWeight: 500,
      fontSize: size,
      lineHeight: 1.3,
      ...style,
    }}
  >
    {children}
    {time ? <div style={{fontSize: size * 0.6, opacity: 0.65, textAlign: 'right', marginTop: 2}}>{time}</div> : null}
  </div>
);

/** soft cream background with drifting circles */
export const Backdrop: React.FC<{t: number; w: number; h: number; dark?: number}> = ({t, w, h, dark = 0}) => {
  const v = h > w;
  const c = [
    {x: v ? 860 : 1600, y: v ? 380 : 180, r: v ? 520 : 560},
    {x: v ? 120 : 260, y: v ? 1500 : 980, r: v ? 460 : 420},
  ];
  return (
    <div style={{position: 'absolute', inset: 0, background: T.base, overflow: 'hidden'}}>
      {c.map((o, i) => (
        <div key={i} style={abs(o.x - o.r + Math.sin(t * 0.25 + i * 2) * 30, o.y - o.r + Math.cos(t * 0.2 + i) * 24, {width: o.r * 2, height: o.r * 2, borderRadius: '50%', background: T.blob})} />
      ))}
      {dark > 0 ? <div style={{position: 'absolute', inset: 0, background: T.dark, opacity: dark}} /> : null}
    </div>
  );
};
