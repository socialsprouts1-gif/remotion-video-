import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, FONT, prog, easeInOut, easeBack, clamp, Reveal, useV} from './lib';

// ---------------------------------------------------------------- brand

export const Logo: React.FC<{size?: number; style?: React.CSSProperties}> = ({size = 64, style}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: size * 0.26, ...style}}>
    <Img
      src={staticFile('brand/nc-logo.png')}
      style={{width: size, height: size, borderRadius: size * 0.2, display: 'block', boxShadow: '0 6px 18px rgba(0,0,0,0.12)'}}
    />
    <div style={{fontFamily: FONT, fontWeight: 760, fontSize: size * 0.78, letterSpacing: -size * 0.025, color: C.ink, whiteSpace: 'nowrap'}}>
      Neura <span style={{color: C.green}}>Chat</span>
    </div>
  </div>
);

export const WaIcon: React.FC<{size?: number}> = ({size = 40}) => (
  <Img src={staticFile('brand/whatsapp-icon.svg')} style={{width: size, height: size, display: 'block'}} />
);

/** Section title, top left: caps line with a green underline that draws in. */
export const Title: React.FC<{t: number; items: {at: number; text: string}[]; out: number}> = ({t, items, out}) => {
  const v = useV();
  if (v) return <TitleV t={t} items={items} out={out} />;
  return (
  <div style={{position: 'absolute', left: 96, top: 78}}>
    {items.map((it, i) => {
      const next = items[i + 1]?.at ?? out;
      const u = prog(t, it.at + 0.25, 0.8, easeInOut);
      return (
        <Reveal key={i} t={t} at={it.at} out={next - 0.15} style={{position: 'absolute', left: 0, top: 0}}>
          <div style={{display: 'inline-block', position: 'relative', whiteSpace: 'nowrap'}}>
            <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 46, letterSpacing: -0.6, color: C.ink, textTransform: 'uppercase'}}>
              {it.text}
            </div>
            <div
              style={{
                position: 'absolute',
                left: 0,
                bottom: -12,
                height: 4,
                width: '100%',
                borderRadius: 2,
                background: C.green,
                transform: `scaleX(${u})`,
                transformOrigin: 'left',
              }}
            />
          </div>
        </Reveal>
      );
    })}
  </div>
  );
};

/** Vertical title: wraps inside the 1080 frame; the underline draws under every line. */
const TitleV: React.FC<{t: number; items: {at: number; text: string}[]; out: number}> = ({t, items, out}) => (
  <div style={{position: 'absolute', left: 72, top: 210, width: 936}}>
    {items.map((it, i) => {
      const next = items[i + 1]?.at ?? out;
      const u = prog(t, it.at + 0.25, 0.8, easeInOut);
      return (
        <Reveal key={i} t={t} at={it.at} out={next - 0.15} style={{position: 'absolute', left: 0, top: 0, width: '100%'}}>
          <div style={{fontFamily: FONT, fontWeight: 850, fontSize: 58, letterSpacing: -0.8, lineHeight: 1.45, color: C.ink, textTransform: 'uppercase'}}>
            <span
              style={{
                backgroundImage: `linear-gradient(${C.green}, ${C.green})`,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'left bottom',
                backgroundSize: `${u * 100}% 5px`,
                paddingBottom: 10,
                WebkitBoxDecorationBreak: 'clone',
                boxDecorationBreak: 'clone',
              }}
            >
              {it.text}
            </span>
          </div>
        </Reveal>
      );
    })}
  </div>
);

/** Shrink a fixed-size block to fit a width (used to fit wide UI into the vertical frame). */
export const Fit: React.FC<{w: number; h: number; to: number; children: React.ReactNode}> = ({w, h, to, children}) => {
  const s = Math.min(1, to / w);
  return (
    <div style={{width: w * s, height: h * s}}>
      <div style={{width: w, height: h, transform: `scale(${s})`, transformOrigin: 'top left'}}>{children}</div>
    </div>
  );
};

// ---------------------------------------------------------------- surfaces

export const Card: React.FC<{style?: React.CSSProperties; children?: React.ReactNode; pad?: number}> = ({style, children, pad = 28}) => (
  <div
    style={{
      background: C.card,
      borderRadius: 20,
      border: `1px solid ${C.line}`,
      boxShadow: '0 30px 70px rgba(30,40,30,0.08), 0 6px 18px rgba(30,40,30,0.05)',
      padding: pad,
      fontFamily: FONT,
      color: C.ink,
      ...style,
    }}
  >
    {children}
  </div>
);

export const CardHead: React.FC<{title: string; badge?: React.ReactNode}> = ({title, badge}) => (
  <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22}}>
    <div style={{fontWeight: 720, fontSize: 24, letterSpacing: -0.3}}>{title}</div>
    {badge}
  </div>
);

export const Badge: React.FC<{children: React.ReactNode; tone?: 'green' | 'grey' | 'dark'}> = ({children, tone = 'green'}) => {
  const s =
    tone === 'green'
      ? {background: C.greenSoft, color: C.greenDeep}
      : tone === 'dark'
        ? {background: C.ink, color: '#fff'}
        : {background: C.field, color: C.grey};
  return (
    <div style={{...s, fontSize: 15, fontWeight: 650, padding: '6px 12px', borderRadius: 999, whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 6}}>
      {children}
    </div>
  );
};

export const Label: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{fontSize: 13, fontWeight: 700, letterSpacing: 1.4, color: C.grey, textTransform: 'uppercase', marginBottom: 8}}>{children}</div>
);

export const Field: React.FC<{children?: React.ReactNode; style?: React.CSSProperties; hi?: number}> = ({children, style, hi = 0}) => (
  <div
    style={{
      background: hi > 0 ? `rgba(18,183,106,${0.06 + hi * 0.1})` : C.field,
      border: `1.5px solid ${hi > 0 ? `rgba(18,183,106,${hi * 0.6})` : 'transparent'}`,
      borderRadius: 12,
      padding: '14px 18px',
      fontSize: 19,
      fontWeight: 520,
      minHeight: 24,
      color: C.ink,
      display: 'flex',
      alignItems: 'center',
      ...style,
    }}
  >
    {children}
  </div>
);

/** Primary button; `press` is the time it gets clicked (a squash + ring). */
export const Button: React.FC<{t: number; press?: number; children: React.ReactNode; ghost?: boolean; dark?: boolean; style?: React.CSSProperties}> = ({
  t,
  press,
  children,
  ghost,
  dark,
  style,
}) => {
  let sc = 1;
  let ring = 0;
  if (press !== undefined && t >= press) {
    const k = clamp((t - press) / 0.35);
    sc = 1 - Math.sin(k * Math.PI) * 0.07;
    ring = clamp((t - press) / 0.6);
  }
  const bg = ghost ? 'transparent' : dark ? C.ink : C.green;
  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 8,
        background: bg,
        color: ghost ? C.ink2 : '#fff',
        fontWeight: 680,
        fontSize: 18,
        padding: '13px 22px',
        borderRadius: 12,
        transform: `scale(${sc})`,
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {children}
      {ring > 0 && ring < 1 && (
        <div
          style={{
            position: 'absolute',
            inset: -4 - ring * 14,
            borderRadius: 16 + ring * 10,
            border: `2px solid rgba(18,183,106,${(1 - ring) * 0.7})`,
          }}
        />
      )}
    </div>
  );
};

export const Toggle: React.FC<{on: number}> = ({on}) => (
  <div style={{width: 48, height: 28, borderRadius: 14, background: on > 0.5 ? C.green : '#D9DBD5', position: 'relative', flexShrink: 0}}>
    <div style={{position: 'absolute', top: 3, left: 3 + on * 20, width: 22, height: 22, borderRadius: 11, background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.2)'}} />
  </div>
);

const AV_COLORS = ['#1F2A24', '#5B6B60', '#12B76A', '#7C8A80', '#2E3A33', '#93A196', '#0A8F51'];
export const Avatar: React.FC<{name: string; size?: number; i?: number}> = ({name, size = 44, i = 0}) => {
  const ini = name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2);
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        background: AV_COLORS[i % AV_COLORS.length],
        color: '#fff',
        fontSize: size * 0.36,
        fontWeight: 700,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      {ini}
    </div>
  );
};

/** A card that rises in with blur and leaves the same way. */
export const Enter: React.FC<{
  t: number;
  at: number;
  out?: number;
  x: number;
  y: number;
  w?: number;
  /** position and width in the vertical cut */
  vx?: number;
  vy?: number;
  vw?: number;
  children: React.ReactNode;
  dy?: number;
}> = ({t, at, out, x, y, w, vx, vy, vw, children, dy = 40}) => {
  const v = useV();
  return (
    <Reveal
      t={t}
      at={at}
      out={out}
      dy={dy}
      blur={18}
      dur={0.85}
      style={{position: 'absolute', left: v ? (vx ?? x) : x, top: v ? (vy ?? y) : y, width: v ? (vw ?? w) : w}}
    >
      {children}
    </Reveal>
  );
};

/** Vertical-cut slots: the UI card on top, the phone below it. */
export const VCARD = {vx: 72, vy: 430, vw: 936};
export const VPHONE = {vx: 365, vy: 1090};

// ---------------------------------------------------------------- phone

export type Msg = {at: number; from: 'biz' | 'me' | 'day'; node: React.ReactNode; wide?: boolean};

export const Phone: React.FC<{t: number; msgs: Msg[]; name?: string; scale?: number; footer?: React.ReactNode}> = ({
  t,
  msgs,
  name = 'Aura Salon & Spa',
  scale: scaleIn,
}) => {
  const v = useV();
  const scale = scaleIn ?? (v ? 1.03 : 1);
  return (
  <div style={{width: 340 * scale, height: 700 * scale}}>
    <div
      style={{
        width: 340,
        height: 700,
        transform: `scale(${scale})`,
        transformOrigin: 'top left',
        borderRadius: 52,
        background: '#141615',
        padding: 11,
        boxShadow: '0 40px 90px rgba(20,30,20,0.22), 0 10px 26px rgba(20,30,20,0.12)',
        fontFamily: FONT,
      }}
    >
      <div style={{width: '100%', height: '100%', borderRadius: 42, overflow: 'hidden', background: C.waBg, position: 'relative', display: 'flex', flexDirection: 'column'}}>
        {/* status bar */}
        <div style={{height: 44, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 26px', fontSize: 14, fontWeight: 700}}>
          <span>10:00</span>
          <div style={{width: 96, height: 26, borderRadius: 13, background: '#141615'}} />
          <span style={{letterSpacing: 1}}>●●●</span>
        </div>
        {/* chat header */}
        <div style={{background: '#fff', padding: '8px 14px 12px', display: 'flex', alignItems: 'center', gap: 10, borderBottom: '1px solid #ECEBE6'}}>
          <span style={{fontSize: 20, color: C.ink2}}>‹</span>
          <div style={{width: 36, height: 36, borderRadius: 18, background: 'linear-gradient(135deg,#C9E9D5,#86C9A0)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 800, fontSize: 15}}>A</div>
          <div style={{flex: 1}}>
            <div style={{fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4}}>
              {name}
              <span style={{display: 'inline-flex', width: 14, height: 14, borderRadius: 7, background: C.green, color: '#fff', fontSize: 9, alignItems: 'center', justifyContent: 'center'}}>✓</span>
            </div>
            <div style={{fontSize: 11.5, color: C.grey}}>Business account</div>
          </div>
        </div>
        {/* messages, newest at the bottom */}
        <div style={{flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: '10px 10px 6px', gap: 0, overflow: 'hidden'}}>
          {msgs.map((m, i) => {
            const p = prog(t, m.at, 0.45);
            if (p <= 0) return null;
            const pop = easeBack(clamp((t - m.at) / 0.4));
            const align = m.from === 'me' ? 'flex-end' : m.from === 'day' ? 'center' : 'flex-start';
            return (
              <div key={i} style={{maxHeight: p * 520, overflow: 'visible', display: 'flex', justifyContent: align, marginTop: 6 * p}}>
                <div
                  style={{
                    transform: `scale(${0.85 + 0.15 * pop})`,
                    transformOrigin: m.from === 'me' ? 'bottom right' : 'bottom left',
                    opacity: p,
                    maxWidth: m.wide ? '92%' : '80%',
                  }}
                >
                  {m.from === 'day' ? (
                    <div style={{fontSize: 11, background: '#fff', borderRadius: 8, padding: '4px 10px', color: C.grey, fontWeight: 600}}>{m.node}</div>
                  ) : (
                    m.node
                  )}
                </div>
              </div>
            );
          })}
        </div>
        {/* composer */}
        <div style={{height: 54, display: 'flex', alignItems: 'center', gap: 8, padding: '0 10px 6px'}}>
          <div style={{flex: 1, height: 38, borderRadius: 19, background: '#fff', fontSize: 13, color: C.grey2, display: 'flex', alignItems: 'center', padding: '0 14px'}}>Message</div>
          <div style={{width: 38, height: 38, borderRadius: 19, background: C.green}} />
        </div>
      </div>
    </div>
  </div>
  );
};

export const Bubble: React.FC<{me?: boolean; children: React.ReactNode; time?: string; pad?: number}> = ({me, children, time = '10:00', pad = 10}) => (
  <div
    style={{
      background: me ? C.waOut : '#fff',
      borderRadius: 12,
      borderTopLeftRadius: me ? 12 : 3,
      borderTopRightRadius: me ? 3 : 12,
      padding: pad,
      fontSize: 13.5,
      lineHeight: 1.38,
      color: C.ink,
      boxShadow: '0 1px 1px rgba(0,0,0,0.06)',
    }}
  >
    {children}
    <div style={{fontSize: 10, color: C.grey, textAlign: 'right', marginTop: 2}}>
      {time}
      {me ? ' ✓✓' : ''}
    </div>
  </div>
);

/** WhatsApp quick-reply / CTA buttons that hang under a business bubble. */
export const WaButtons: React.FC<{items: string[]; hi?: number; hiAt?: number; t?: number}> = ({items, hi = -1, hiAt = 0, t = 0}) => (
  <div style={{display: 'flex', flexDirection: 'column', gap: 3, marginTop: 3, width: 240}}>
    {items.map((s, i) => {
      const on = i === hi && t >= hiAt;
      return (
        <div
          key={s}
          style={{
            background: on ? C.greenSoft : '#fff',
            borderRadius: 10,
            padding: '8px 10px',
            textAlign: 'center',
            fontSize: 13,
            fontWeight: 650,
            color: '#0E8A5F',
            boxShadow: '0 1px 1px rgba(0,0,0,0.06)',
          }}
        >
          {s}
        </div>
      );
    })}
  </div>
);

/** The campaign's hero image, drawn — not a stock photo. */
export const PromoArt: React.FC<{w?: number; h?: number; title?: string; big?: string; small?: string}> = ({
  w = 250,
  h = 170,
  title = 'Diwali Glow Sale',
  big = '20%',
  small = 'OFF all week',
}) => (
  <div
    style={{
      width: w,
      height: h,
      borderRadius: 10,
      position: 'relative',
      overflow: 'hidden',
      background: 'linear-gradient(140deg,#F7EBD3 0%,#EED9B6 55%,#D9C29A 100%)',
      fontFamily: FONT,
    }}
  >
    <div style={{position: 'absolute', right: -30, top: -30, width: h * 0.95, height: h * 0.95, borderRadius: '50%', background: 'radial-gradient(circle,#FFF6D8 0%,rgba(255,246,216,0) 70%)'}} />
    <div style={{position: 'absolute', right: w * 0.08, bottom: 0, width: w * 0.26, height: h * 0.62, borderRadius: '40% 40% 6px 6px', background: 'linear-gradient(180deg,#2F6B4F,#1D4A35)'}} />
    <div style={{position: 'absolute', right: w * 0.3, bottom: 0, width: w * 0.16, height: h * 0.42, borderRadius: '30% 30% 4px 4px', background: 'linear-gradient(180deg,#C79A5B,#A57A3F)'}} />
    <div style={{position: 'absolute', right: w * 0.17, top: h * 0.12, width: 16, height: 16, borderRadius: 8, background: '#FFC94D', boxShadow: '0 0 18px 6px rgba(255,201,77,0.55)'}} />
    <div style={{position: 'absolute', left: w * 0.07, top: h * 0.12}}>
      <div style={{fontSize: h * 0.085, fontWeight: 700, color: '#5B4421'}}>{title}</div>
      <div style={{fontSize: h * 0.3, fontWeight: 900, color: '#1D4A35', letterSpacing: -2, lineHeight: 1}}>{big}</div>
      <div style={{fontSize: h * 0.085, fontWeight: 800, color: '#1D4A35'}}>{small}</div>
    </div>
  </div>
);

/** Small coloured app tile with a glyph, for integration nodes and channel chips. */
export const AppTile: React.FC<{bg: string; fg?: string; glyph: React.ReactNode; size?: number}> = ({bg, fg = '#fff', glyph, size = 40}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.26,
      background: bg,
      color: fg,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: 900,
      fontSize: size * 0.5,
      fontFamily: FONT,
      flexShrink: 0,
    }}
  >
    {glyph}
  </div>
);
