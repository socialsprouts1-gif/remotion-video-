import React, {createContext, useContext} from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {C, ease, FONT, norm, pt} from './theme';
import type {Cues, Timing} from './cues';
import type {SceneId} from './content';

// ---------------------------------------------------------------- shared context (timing + cues + absolute time)
export type Ctx = {T: Timing; Q: Cues; offset: number};
export const FilmCtx = createContext<Ctx | null>(null);
/** absolute film time in seconds, also when a scene is rendered on its own */
export const useFilm = () => {
  const ctx = useContext(FilmCtx)!;
  const frame = useCurrentFrame();
  return {...ctx, t: ctx.offset + frame / ctx.T.fps};
};

// ---------------------------------------------------------------- layout: 9:16 and 16:9
// 9:16 keeps the top 250px and bottom 350px clear (WhatsApp / Instagram UI).
export type Rect = {x: number; y: number; w: number; h: number};
export const STAGE_W = 900;
export const STAGE_H = 740;
export const useLayout = () => {
  const {width, height} = useVideoConfig();
  const portrait = height > width;
  if (portrait) {
    return {
      portrait,
      title: {x: 80, y: 270, w: 920, h: 300} as Rect,
      stage: {x: 90, y: 590, w: 900, h: 740} as Rect,
      caption: {x: 50, y: 1350, w: 980, h: 210} as Rect,
      titleSize: 64,
      captionSize: 60,
    };
  }
  return {
    portrait,
    title: {x: 110, y: 150, w: 800, h: 380} as Rect,
    stage: {x: 970, y: 150, w: 860, h: 780} as Rect,
    caption: {x: 110, y: 660, w: 800, h: 260} as Rect,
    titleSize: 64,
    captionSize: 54,
  };
};

/** Scene artwork is drawn on a fixed 900x740 board and scaled into the layout's stage rect. */
export const Stage: React.FC<{children: React.ReactNode; style?: React.CSSProperties}> = ({children, style}) => {
  const L = useLayout();
  const k = Math.min(L.stage.w / STAGE_W, L.stage.h / STAGE_H);
  const ox = L.stage.x + (L.stage.w - STAGE_W * k) / 2;
  const oy = L.stage.y + (L.stage.h - STAGE_H * k) / 2;
  return (
    <div style={{position: 'absolute', left: ox, top: oy, width: STAGE_W, height: STAGE_H, transform: `scale(${k})`, transformOrigin: '0 0', ...style}}>
      {children}
    </div>
  );
};

export const Box: React.FC<{r: Rect; children: React.ReactNode; style?: React.CSSProperties}> = ({r, children, style}) => (
  <div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, ...style}}>{children}</div>
);

export const Bg: React.FC = () => (
  <AbsoluteFill style={{background: C.base}}>
    <svg width="100%" height="100%" style={{position: 'absolute', inset: 0}}>
      <defs>
        <pattern id="dots" width="36" height="36" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.6" fill="#1B1B1B" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#dots)" />
    </svg>
  </AbsoluteFill>
);

// ---------------------------------------------------------------- headline in the title zone
/** Words revealed one by one; wrap a word in *stars* to colour it with `accent`. */
export const Headline: React.FC<{text: string; t: number; at: number; size?: number; accent?: string; color?: string; small?: string; smallColor?: string; align?: 'left' | 'center'; out?: number; r?: Rect}> = ({
  text, t, at, size, accent = C.lime, color = C.text, small, smallColor = C.muted, align, out, r,
}) => {
  const L = useLayout();
  const fs = size ?? L.titleSize;
  const al = align ?? (L.portrait ? 'center' : 'left');
  const o = out ? 1 - pt(t, out - 0.25, out, ease.in) : 1;
  const words = text.split(' ');
  return (
    <Box r={r ?? L.title} style={{display: 'flex', flexDirection: 'column', justifyContent: L.portrait ? 'center' : 'flex-start', alignItems: al === 'center' ? 'center' : 'flex-start', textAlign: al, opacity: o}}>
      {small && (
        <div style={{fontFamily: FONT, fontWeight: 600, fontSize: fs * 0.45, color: smallColor, letterSpacing: '0.04em', marginBottom: 10, opacity: pt(t, at - 0.1, at + 0.3), transform: `translateY(${(1 - pt(t, at - 0.1, at + 0.4)) * 20}px)`}}>
          {small}
        </div>
      )}
      <div style={{fontFamily: FONT, fontWeight: 800, fontSize: fs, lineHeight: 1.12, color, letterSpacing: '-0.01em'}}>
        {words.map((w, i) => {
          const p = pt(t, at + i * 0.06, at + i * 0.06 + 0.4, ease.out);
          const acc = w.startsWith('*') || w.endsWith('*') || w.includes('*');
          const clean = w.replaceAll('*', '');
          return (
            <span key={i} style={{display: 'inline-block', marginRight: fs * 0.26, opacity: p, transform: `translateY(${(1 - p) * fs * 0.4}px)`, color: acc ? accent : color}}>
              {clean}
            </span>
          );
        })}
      </div>
    </Box>
  );
};

// ---------------------------------------------------------------- captions (word by word, from the voice timing)
export const Captions: React.FC<{scene: SceneId; accent: string}> = ({scene, accent}) => {
  const {T, t} = useFilm();
  const L = useLayout();
  const ws = T.words.filter((w) => w.scene === scene);
  // phrases: break after punctuation or every 4 words
  const groups: (typeof ws)[] = [];
  let cur: typeof ws = [];
  ws.forEach((w) => {
    cur.push(w);
    if (/[,.?!]$/.test(w.w) || cur.length >= 4) {
      groups.push(cur);
      cur = [];
    }
  });
  if (cur.length) groups.push(cur);
  // never leave a single word on its own: merge it into the previous phrase
  for (let i = groups.length - 1; i > 0; i--) {
    if (groups[i].length === 1 && groups[i - 1].length <= 4) {
      groups[i - 1] = [...groups[i - 1], ...groups[i]];
      groups.splice(i, 1);
    }
  }
  const gi = groups.findIndex((g, i) => t >= g[0].s - 0.05 && (i === groups.length - 1 || t < groups[i + 1][0].s - 0.05));
  if (gi < 0) return null;
  const g = groups[gi];
  const last = groups[groups.length - 1];
  if (gi === groups.length - 1 && t > last[last.length - 1].e + 0.6) return null;
  return (
    <Box r={L.caption} style={{display: 'flex', alignItems: L.portrait ? 'center' : 'flex-start', justifyContent: L.portrait ? 'center' : 'flex-start', flexWrap: 'wrap', alignContent: 'center', textAlign: L.portrait ? 'center' : 'left'}}>
      {g.map((w, i) => {
        const p = pt(t, w.s - 0.04, w.s + 0.14, ease.out);
        const active = t >= w.s && t < w.e + 0.05;
        const hl = w.hl;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              margin: `0 ${L.captionSize * 0.14}px ${L.captionSize * 0.08}px`,
              fontFamily: FONT,
              fontWeight: 800,
              fontSize: L.captionSize,
              lineHeight: 1.15,
              color: hl ? accent : C.text,
              opacity: 0.25 + 0.75 * p,
              transform: `scale(${active ? 1.06 : 1}) translateY(${(1 - p) * 10}px)`,
              textShadow: '0 3px 0 rgba(0,0,0,0.55)',
            }}
          >
            {w.w.replace(/[,.]$/, '')}
          </span>
        );
      })}
    </Box>
  );
};

// ---------------------------------------------------------------- icons (simple flat SVG)
export type IconName = 'star' | 'chart' | 'check' | 'ticks' | 'clock' | 'shield' | 'calendar' | 'wrench' | 'support' | 'chat' | 'warn' | 'send' | 'user' | 'tag' | 'doc' | 'bolt' | 'x' | 'phone' | 'bot' | 'rupee';
export const Icon: React.FC<{name: IconName; size?: number; color?: string; stroke?: number}> = ({name, size = 32, color = C.text, stroke = 2.4}) => {
  const p = {fill: 'none', stroke: color, strokeWidth: stroke, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const paths: Record<IconName, React.ReactNode> = {
    check: <path d="M5 12.5l4.5 4.5L19 7.5" {...p} />,
    ticks: (
      <>
        <path d="M2 12.5l4.5 4.5L16 7.5" {...p} />
        <path d="M9 16.5l1 1L20 7.5" {...p} />
      </>
    ),
    clock: (
      <>
        <circle cx="12" cy="12" r="9" {...p} />
        <path d="M12 7v5l3.5 2" {...p} />
      </>
    ),
    shield: (
      <>
        <path d="M12 3l7.5 3v6c0 4.5-3.2 7.8-7.5 9-4.3-1.2-7.5-4.5-7.5-9V6z" {...p} />
        <path d="M8.5 12.2l2.5 2.5 4.6-4.9" {...p} />
      </>
    ),
    calendar: (
      <>
        <rect x="3.5" y="5" width="17" height="15.5" rx="2.5" {...p} />
        <path d="M3.5 10h17M8 3v4M16 3v4" {...p} />
      </>
    ),
    wrench: <path d="M14.5 6.5a4.5 4.5 0 015.6 5.6l-1.6-1.6-2.5.6-.6 2.5 1.6 1.6a4.5 4.5 0 01-5.6-5.6L5 18a1.8 1.8 0 01-2.5-2.5z" {...p} />,
    support: (
      <>
        <path d="M4 14v-2a8 8 0 0116 0v2" {...p} />
        <rect x="3" y="13" width="4" height="6" rx="1.5" {...p} />
        <rect x="17" y="13" width="4" height="6" rx="1.5" {...p} />
        <path d="M19 19c0 1.5-2 2.5-5 2.5" {...p} />
      </>
    ),
    chat: (
      <>
        <path d="M12 3.2a8.8 8.8 0 00-7.6 13.2L3.2 20.8l4.6-1.2A8.8 8.8 0 1012 3.2z" {...p} />
        <path d="M8.8 8.6c.3 2.8 2.9 5.6 6 6.4l1.3-1.4-1.9-1-.9.8c-1-.5-2-1.5-2.6-2.6l.8-.9-1-1.9z" fill={color} stroke="none" />
      </>
    ),
    warn: (
      <>
        <path d="M12 3.5l9.5 16.5h-19z" {...p} />
        <path d="M12 10v4.5M12 17.4v.1" {...p} />
      </>
    ),
    send: <path d="M4 12l16-8-6 16-2.5-6.5z M11.5 13.5L20 4" {...p} />,
    user: (
      <>
        <circle cx="12" cy="8" r="4" {...p} />
        <path d="M4.5 20.5c1.2-3.8 4-5.5 7.5-5.5s6.3 1.7 7.5 5.5" {...p} />
      </>
    ),
    tag: (
      <>
        <path d="M3.5 12.5V4.5h8l9 9-8 8z" {...p} />
        <circle cx="8" cy="9" r="1.4" fill={color} stroke="none" />
      </>
    ),
    doc: (
      <>
        <path d="M6 3h8l4 4v14H6z" {...p} />
        <path d="M14 3v4h4M9 12h6M9 16h6" {...p} />
      </>
    ),
    bolt: <path d="M13 2.5L4.5 13.5H11l-1 8 8.5-11H12z" {...p} />,
    x: <path d="M6 6l12 12M18 6L6 18" {...p} />,
    phone: <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" {...p} />,
    bot: (
      <>
        <rect x="4" y="8" width="16" height="11" rx="3" {...p} />
        <path d="M12 4v4M9 13v1M15 13v1" {...p} />
        <circle cx="12" cy="3.5" r="1" fill={color} stroke="none" />
      </>
    ),
    star: <path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6L3.2 9.6l6.1-.8z" {...p} />,
    chart: (
      <>
        <path d="M4 20h16" {...p} />
        <path d="M7 16v-4M12 16V7M17 16v-7" {...p} />
      </>
    ),
    rupee: <path d="M7 4h10M7 8.5h10M7 4c4.5 0 6.5 1.8 6.5 4.5S11 13 7.5 13L15 21" {...p} />,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block', flexShrink: 0}}>
      {paths[name]}
    </svg>
  );
};

// ---------------------------------------------------------------- phone + chat mockups
export const Phone: React.FC<{
  w: number;
  h: number;
  name?: string;
  sub?: string;
  avatar?: string;
  avatarColor?: string;
  children: React.ReactNode;
  glow?: number;
  dim?: number;
  header?: boolean;
  style?: React.CSSProperties;
}> = ({w, h, name, sub = 'online', avatar, avatarColor = C.lime, children, glow = 0, dim = 0, header = true, style}) => (
  <div style={{position: 'absolute', width: w, height: h, borderRadius: 46, background: '#0A0A0A', border: `3px solid ${glow > 0 ? `rgba(198,244,50,${0.35 + 0.65 * glow})` : '#2C2C2C'}`, padding: 12, boxSizing: 'border-box', ...style}}>
    <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 34, overflow: 'hidden', background: C.chatBg}}>
      {header && (
        <div style={{height: 82, background: C.panel, display: 'flex', alignItems: 'center', padding: '22px 18px 0', gap: 12, boxSizing: 'border-box'}}>
          <div style={{width: 42, height: 42, borderRadius: 21, background: avatarColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 19, color: C.ink}}>{avatar ?? (name ?? '?')[0]}</div>
          <div style={{minWidth: 0}}>
            <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 19, color: C.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{name}</div>
            <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 14, color: C.muted}}>{sub}</div>
          </div>
        </div>
      )}
      <div style={{position: 'absolute', left: '50%', top: 8, width: 90, height: 22, marginLeft: -45, borderRadius: 11, background: '#000'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: header ? 82 : 0, bottom: 0}}>{children}</div>
      {dim > 0 && <div style={{position: 'absolute', inset: 0, background: `rgba(17,17,17,${dim})`}} />}
    </div>
  </div>
);

export const Bubble: React.FC<{side: 'in' | 'out'; p?: number; time?: string; ticks?: boolean; children: React.ReactNode; maxW?: number; size?: number; style?: React.CSSProperties}> = ({side, p = 1, time, ticks, children, maxW = 300, size = 19, style}) => (
  <div style={{display: 'flex', justifyContent: side === 'in' ? 'flex-start' : 'flex-end', padding: '0 14px', marginBottom: 10, opacity: p, transform: `translateY(${(1 - p) * 24}px) scale(${0.92 + 0.08 * p})`, transformOrigin: side === 'in' ? '0 100%' : '100% 100%', ...style}}>
    <div style={{maxWidth: maxW, background: side === 'in' ? C.bubbleIn : C.bubbleOut, borderRadius: 16, borderTopLeftRadius: side === 'in' ? 4 : 16, borderTopRightRadius: side === 'out' ? 4 : 16, padding: '10px 14px 8px', fontFamily: FONT, fontWeight: 500, fontSize: size, color: C.text, lineHeight: 1.32}}>
      {children}
      {time && (
        <div style={{display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 4, marginTop: 3, fontSize: 12, color: C.muted}}>
          {time}
          {ticks && <Icon name="ticks" size={16} color={C.lime} stroke={2.6} />}
        </div>
      )}
    </div>
  </div>
);

/** A chat-list row (WhatsApp style) with unread badge. */
export const ChatRow: React.FC<{name: string; msg: string; time: string; unread?: number; grey?: number; tick?: boolean; badgeColor?: string; p?: number; style?: React.CSSProperties}> = ({name, msg, time, unread = 0, grey = 0, tick, badgeColor = C.lime, p = 1, style}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', borderBottom: `1px solid ${C.panel2}`, opacity: p * (1 - 0.55 * grey), transform: `translateX(${(1 - p) * 60}px)`, filter: `grayscale(${grey})`, ...style}}>
    <div style={{width: 46, height: 46, borderRadius: 23, background: C.panel2, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 18, color: C.text, flexShrink: 0}}>{name[0]}</div>
    <div style={{flex: 1, minWidth: 0}}>
      <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: FONT}}>
        <span style={{fontWeight: 600, fontSize: 18, color: C.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{name}</span>
        <span style={{fontWeight: 500, fontSize: 13, color: unread ? badgeColor : C.muted, marginLeft: 6, flexShrink: 0}}>{time}</span>
      </div>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginTop: 2}}>
        <span style={{display: 'flex', alignItems: 'center', gap: 4, fontFamily: FONT, fontWeight: 500, fontSize: 16, color: C.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
          {tick && <Icon name="ticks" size={16} color={C.lime} stroke={2.6} />}
          {msg}
        </span>
        {unread > 0 && (
          <span style={{minWidth: 26, height: 26, borderRadius: 13, background: badgeColor, color: C.ink, fontFamily: FONT, fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 7px', flexShrink: 0}}>{unread}</span>
        )}
      </div>
    </div>
  </div>
);

/** Stamp that slams in. */
export const Stamp: React.FC<{text: string; p: number; color: string; size?: number; rot?: number; style?: React.CSSProperties; fill?: boolean}> = ({text, p, color, size = 70, rot = -8, style, fill}) => {
  if (p <= 0) return null;
  const s = 1 + (1 - p) * 0.9;
  return (
    <div
      style={{
        position: 'absolute',
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: size,
        letterSpacing: '0.04em',
        color: fill ? C.ink : color,
        background: fill ? color : 'transparent',
        border: `${size * 0.09}px solid ${color}`,
        borderRadius: size * 0.18,
        padding: `${size * 0.08}px ${size * 0.3}px`,
        transform: `rotate(${rot}deg) scale(${s})`,
        opacity: Math.min(1, p * 3),
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {text}
    </div>
  );
};

export const Chip: React.FC<{children: React.ReactNode; color?: string; bg?: string; size?: number; style?: React.CSSProperties}> = ({children, color = C.ink, bg = C.lime, size = 18, style}) => (
  <span style={{display: 'inline-flex', alignItems: 'center', gap: 6, fontFamily: FONT, fontWeight: 700, fontSize: size, color, background: bg, borderRadius: size, padding: `${size * 0.3}px ${size * 0.75}px`, whiteSpace: 'nowrap', ...style}}>{children}</span>
);

export {norm};
