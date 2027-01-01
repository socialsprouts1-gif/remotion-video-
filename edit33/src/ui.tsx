import React from 'react';
import {Img, staticFile} from 'remotion';
import {C, clamp, ease, FONT, LINES, lerp, pop, pt} from './lib';

/* ---------- generic ---------- */
export const Abs: React.FC<{x: number; y: number; w?: number; children: React.ReactNode; style?: React.CSSProperties; center?: boolean}> = ({x, y, w, children, style, center}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, transform: center ? 'translate(-50%,-50%)' : undefined, ...style}}>{children}</div>
);

/** pop-in wrapper: spring scale + fade, optional exit */
export const Pop: React.FC<{t: number; at: number; out?: number; children: React.ReactNode; origin?: string; style?: React.CSSProperties; from?: number}> = ({t, at, out, children, origin = '50% 50%', style, from = 0.4}) => {
  const k = pop(t, at, 10);
  const o = clamp((t - at) / 0.12) * (out !== undefined ? 1 - pt(t, out, out + 0.25) : 1);
  if (o <= 0) return null;
  const s = lerp(from, 1, k) * (out !== undefined ? lerp(1, 0.85, pt(t, out, out + 0.25)) : 1);
  return <div style={{transform: `scale(${s})`, transformOrigin: origin, opacity: o, ...style}}>{children}</div>;
};

/** rise + unblur in, blur out */
export const Rise: React.FC<{t: number; at: number; out?: number; dy?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({t, at, out, dy = 40, children, style}) => {
  const a = pt(t, at, at + 0.45, ease.out);
  const b = out !== undefined ? pt(t, out, out + 0.3, ease.in) : 0;
  if (a <= 0 || b >= 1) return null;
  return <div style={{opacity: a * (1 - b), transform: `translateY(${(1 - a) * dy - b * 20}px)`, filter: `blur(${(1 - a) * 10 + b * 10}px)`, ...style}}>{children}</div>;
};

export const Card: React.FC<{w: number; children: React.ReactNode; pad?: number; style?: React.CSSProperties; dark?: boolean}> = ({w, children, pad = 34, style, dark}) => (
  <div
    style={{
      width: w,
      padding: pad,
      borderRadius: 40,
      background: dark ? '#16130F' : '#FFFFFF',
      color: dark ? '#FFF4DC' : C.ink,
      boxShadow: '0 30px 70px rgba(80,50,10,0.25), 0 4px 14px rgba(80,50,10,0.12)',
      fontFamily: FONT,
      boxSizing: 'border-box',
      ...style,
    }}
  >
    {children}
  </div>
);

export const Chip: React.FC<{children: React.ReactNode; bg?: string; fg?: string; size?: number; style?: React.CSSProperties}> = ({children, bg = C.ink, fg = '#fff', size = 34, style}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 12,
      padding: `${size * 0.38}px ${size * 0.7}px`,
      borderRadius: 999,
      background: bg,
      color: fg,
      fontFamily: FONT,
      fontWeight: 750,
      fontSize: size,
      letterSpacing: -0.3,
      boxShadow: '0 12px 30px rgba(60,40,10,0.22)',
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);

export const Dot: React.FC<{c?: string; s?: number}> = ({c = C.green, s = 16}) => <span style={{width: s, height: s, borderRadius: 99, background: c, display: 'inline-block'}} />;

export const Logo: React.FC<{size: number; dark?: boolean}> = ({size, dark}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: size * 0.28, fontFamily: FONT}}>
    <Img src={staticFile('brand/nc-logo.png')} style={{width: size * 1.15, height: size * 1.15, objectFit: 'contain'}} />
    <div style={{fontSize: size, fontWeight: 850, letterSpacing: -size * 0.04, color: dark ? '#fff' : C.ink, whiteSpace: 'nowrap'}}>
      Neura <span style={{color: C.green}}>Chat</span>
    </div>
  </div>
);

/** finger tap: ring + press dot */
export const Tap: React.FC<{t: number; at: number; x: number; y: number}> = ({t, at, x, y}) => {
  const a = pt(t, at - 0.35, at, ease.out);
  const r = pt(t, at, at + 0.45, ease.out);
  const gone = pt(t, at + 0.35, at + 0.6);
  if (a <= 0 || gone >= 1) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: 'translate(-50%,-50%)', opacity: 1 - gone}}>
      <div style={{position: 'absolute', left: -60, top: -60, width: 120, height: 120, borderRadius: 99, border: `6px solid rgba(255,255,255,${0.9 * (1 - r)})`, transform: `scale(${0.4 + r * 1.1})`}} />
      <div style={{width: 64, height: 64, marginLeft: -32, marginTop: -32, borderRadius: 99, background: 'rgba(255,255,255,0.75)', boxShadow: '0 6px 20px rgba(0,0,0,0.3)', transform: `scale(${lerp(1.3, 1, a) * (t > at && t < at + 0.15 ? 0.82 : 1)})`}} />
    </div>
  );
};

/** caption pill: line split into 2-4 word chunks, current word highlighted */
export const Captions: React.FC<{t: number; y?: number}> = ({t, y = 1560}) => {
  const line = LINES.find((l) => t >= l.start - 0.05 && t <= l.end + 0.25);
  if (!line) return null;
  const words = line.text.split(' ');
  const total = line.text.length;
  let acc = 0;
  const ws = words.map((w) => {
    const s = line.start + (acc / total) * (line.end - line.start);
    acc += w.length + 1;
    const e = line.start + (acc / total) * (line.end - line.start);
    return {w, s, e};
  });
  // chunks: break after punctuation or every 3 words
  const chunks: (typeof ws)[] = [];
  let cur: typeof ws = [];
  ws.forEach((x) => {
    cur.push(x);
    if (/[.,?!:]$/.test(x.w) || cur.length >= 3) {
      chunks.push(cur);
      cur = [];
    }
  });
  if (cur.length) chunks.push(cur);
  const ch = chunks.find((c) => t < c[c.length - 1].e + 0.02) ?? chunks[chunks.length - 1];
  const k = pop(t, ch[0].s - 0.04, 16);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          transform: `scale(${lerp(0.85, 1, k)})`,
          padding: '14px 30px 16px',
          borderRadius: 22,
          background: 'rgba(18,15,12,0.92)',
          fontFamily: FONT,
          fontWeight: 800,
          fontSize: 54,
          letterSpacing: -1,
          color: '#fff',
          display: 'flex',
          gap: 14,
          boxShadow: '0 14px 40px rgba(0,0,0,0.3)',
        }}
      >
        {ch.map((x, i) => (
          <span key={i} style={{color: t >= x.s ? (t < x.e + 0.08 ? C.sun : '#fff') : 'rgba(255,255,255,0.55)'}}>
            {x.w.replace(/[,.:]$/, '')}
          </span>
        ))}
      </div>
    </div>
  );
};

/* ---------- WhatsApp phone ---------- */
export const PHONE_W = 600;
export const PHONE_H = 1200;
export const Phone: React.FC<{children: React.ReactNode; name?: string; sub?: string; scroll?: number; time?: string; av?: string; avBg?: string}> = ({children, name = 'Glow Studio', sub = 'online', scroll = 0, time = '11:02', av = 'GS', avBg = C.sun}) => (
  <div style={{width: PHONE_W, height: PHONE_H, borderRadius: 86, background: '#111', padding: 16, boxSizing: 'border-box', boxShadow: '0 50px 110px rgba(60,35,5,0.45)', fontFamily: FONT}}>
    <div style={{width: '100%', height: '100%', borderRadius: 72, overflow: 'hidden', background: C.waBg, position: 'relative'}}>
      <div style={{height: 64, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 46px 0', fontSize: 26, fontWeight: 700, background: '#fff'}}>
        <span>{time}</span>
        <span style={{width: 150, height: 40, borderRadius: 40, background: '#111', marginTop: -6}} />
        <span>5G ▮</span>
      </div>
      <div style={{height: 104, background: '#fff', display: 'flex', alignItems: 'center', gap: 18, padding: '0 26px', borderBottom: '1px solid #e8e2d8'}}>
        <span style={{fontSize: 34, color: C.greenDeep}}>‹</span>
        <div style={{width: 66, height: 66, borderRadius: 99, background: avBg, display: 'grid', placeItems: 'center', fontWeight: 850, fontSize: 28, color: '#fff'}}>{av}</div>
        <div>
          <div style={{fontSize: 30, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8}}>
            {name} <span style={{width: 26, height: 26, borderRadius: 99, background: C.wa, color: '#fff', fontSize: 17, display: 'grid', placeItems: 'center'}}>✓</span>
          </div>
          <div style={{fontSize: 22, color: C.green, fontWeight: 600}}>{sub}</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 168, bottom: 96, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: scroll, padding: '22px 20px', display: 'flex', flexDirection: 'column', gap: 14}}>{children}</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 96, background: '#F6F2EC', display: 'flex', alignItems: 'center', gap: 14, padding: '0 20px'}}>
        <div style={{flex: 1, height: 62, borderRadius: 40, background: '#fff', color: '#9a9389', fontSize: 24, display: 'flex', alignItems: 'center', padding: '0 24px'}}>Message</div>
        <div style={{width: 62, height: 62, borderRadius: 99, background: C.wa, display: 'grid', placeItems: 'center', color: '#fff', fontSize: 28}}>➤</div>
      </div>
    </div>
  </div>
);

export const Bubble: React.FC<{t: number; at: number; out?: boolean; children: React.ReactNode; time?: string; w?: number}> = ({t, at, out, children, time = '11:02 PM', w}) => {
  if (t < at) return null;
  return (
    <div style={{alignSelf: out ? 'flex-end' : 'flex-start', maxWidth: w ?? 440, width: w}}>
      <Pop t={t} at={at} origin={out ? '100% 100%' : '0% 100%'} from={0.6}>
        <div
          style={{
            background: out ? C.waOut : '#fff',
            borderRadius: 26,
            borderTopRightRadius: out ? 6 : 26,
            borderTopLeftRadius: out ? 26 : 6,
            padding: '16px 20px 10px',
            fontSize: 27,
            lineHeight: 1.3,
            color: C.ink,
            boxShadow: '0 2px 3px rgba(0,0,0,0.08)',
          }}
        >
          {children}
          <div style={{textAlign: 'right', fontSize: 18, color: '#8a857c', marginTop: 4}}>
            {time} {out && <span style={{color: '#34B7F1'}}>✓✓</span>}
          </div>
        </div>
      </Pop>
    </div>
  );
};

export const Typing: React.FC<{t: number; at: number; until: number}> = ({t, at, until}) => {
  if (t < at || t >= until) return null;
  return (
    <div style={{alignSelf: 'flex-start', background: '#fff', borderRadius: 26, borderTopLeftRadius: 6, padding: '18px 24px', display: 'flex', gap: 8}}>
      {[0, 1, 2].map((i) => (
        <span key={i} style={{width: 13, height: 13, borderRadius: 99, background: '#9b958b', opacity: 0.4 + 0.6 * Math.abs(Math.sin(t * 7 - i * 0.7))}} />
      ))}
    </div>
  );
};

/** WhatsApp reply buttons under a bubble */
export const WaButtons: React.FC<{labels: string[]; active?: number; t: number; at: number}> = ({labels, active = -1, t, at}) => {
  if (t < at) return null;
  return (
    <div style={{alignSelf: 'flex-start', width: 440, display: 'flex', flexDirection: 'column', gap: 6, marginTop: -8}}>
      {labels.map((l, i) => (
        <Pop key={l} t={t} at={at + i * 0.08} from={0.7}>
          <div style={{background: i === active ? '#E7F8EE' : '#fff', borderRadius: 18, padding: '16px 0', textAlign: 'center', fontSize: 26, fontWeight: 700, color: '#0A84C6'}}>{l}</div>
        </Pop>
      ))}
    </div>
  );
};

/** speech bubble over the 3D world */
export const Speech: React.FC<{t: number; at: number; out?: number; x: number; y: number; text: string; tail?: 'l' | 'r'; size?: number}> = ({t, at, out, x, y, text, tail = 'l', size = 40}) => (
  <Abs x={x} y={y} style={{transform: 'translate(-50%,-100%)'}}>
    <Pop t={t} at={at} out={out} origin={tail === 'l' ? '10% 100%' : '90% 100%'}>
      <div style={{position: 'relative', background: '#fff', borderRadius: 26, padding: `${size * 0.32}px ${size * 0.55}px`, fontFamily: FONT, fontWeight: 800, fontSize: size, color: C.ink, boxShadow: '0 14px 30px rgba(60,35,5,0.25)', whiteSpace: 'nowrap'}}>
        {text}
        <div style={{position: 'absolute', bottom: -14, [tail === 'l' ? 'left' : 'right']: 26, width: 0, height: 0, borderLeft: '14px solid transparent', borderRight: '14px solid transparent', borderTop: '18px solid #fff'}} />
      </div>
    </Pop>
  </Abs>
);

export const Stamp: React.FC<{t: number; at: number; text: string; color?: string; rot?: number; size?: number}> = ({t, at, text, color = C.green, rot = -12, size = 120}) => {
  if (t < at) return null;
  const k = pt(t, at, at + 0.18, ease.in);
  return (
    <div
      style={{
        transform: `rotate(${rot}deg) scale(${lerp(2.4, 1, k)})`,
        opacity: k,
        border: `${size * 0.08}px solid ${color}`,
        color,
        borderRadius: size * 0.2,
        padding: `${size * 0.06}px ${size * 0.25}px`,
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: size,
        letterSpacing: 2,
        background: 'rgba(255,255,255,0.85)',
        display: 'inline-block',
      }}
    >
      {text}
    </div>
  );
};

export const count = (t: number, a: number, b: number, to: number, from = 0) => Math.round(lerp(from, to, pt(t, a, b, ease.out)));
