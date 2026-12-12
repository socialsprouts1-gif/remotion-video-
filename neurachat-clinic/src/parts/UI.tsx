// Shared pieces: the editorial text lines, the phone + chat, film grain and vignette.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {BRAND, C, FONT} from '../config';
import {ease, prog, rand} from '../lib/anim';

/**
 * An editorial line: words rise out of a soft blur one after another.
 * Wrap a word in *asterisks* for the italic serif accent.
 */
export const Line: React.FC<{text: string; f: number; at: number; size?: number; color?: string; accent?: string; out?: number; align?: 'center' | 'left'; serif?: boolean; weight?: number; stagger?: number}> = ({
  text,
  f,
  at,
  size = 78,
  color = C.text,
  accent = C.purple,
  out,
  align = 'center',
  serif = true,
  weight = 400,
  stagger = 2.2,
}) => {
  const words = text.split(' ');
  // an accent can span several words: *Neura Chat*
  let inAcc = false;
  const accFlags = words.map((w) => {
    const startsHere = w.startsWith('*');
    if (startsHere) inAcc = true;
    const flag = inAcc;
    if (w.replace(/[.,!?]+$/, '').endsWith('*') && (w.length > 1 || !startsHere)) inAcc = false;
    return flag;
  });
  const o = out !== undefined ? 1 - prog(f, out, 10, ease.in) : 1;
  return (
    <div style={{textAlign: align, fontFamily: serif ? FONT.serif : FONT.sans, fontSize: size, lineHeight: 1.08, color, fontWeight: weight, letterSpacing: serif ? -0.5 : -0.4, opacity: o}}>
      {words.map((w, i) => {
        const acc = accFlags[i];
        const clean = w.replace(/\*/g, '');
        const p = prog(f, at + i * stagger, 16, ease.out);
        return (
          <span key={i} style={{display: 'inline-block', marginRight: '0.24em', opacity: p, transform: `translateY(${(1 - p) * 0.35}em)`, filter: `blur(${(1 - p) * 8}px)`, fontStyle: acc ? 'italic' : 'normal', color: acc ? accent : color}}>
            {clean}
          </span>
        );
      })}
    </div>
  );
};

/** Small caps label, e.g. a time stamp. */
export const Label: React.FC<{children: React.ReactNode; f: number; at: number; color?: string}> = ({children, f, at, color = C.muted}) => {
  const p = prog(f, at, 14);
  return <div style={{fontFamily: FONT.sans, fontWeight: 600, fontSize: 26, letterSpacing: 6, textTransform: 'uppercase', color, opacity: p, transform: `translateY(${(1 - p) * 10}px)`}}>{children}</div>;
};

export type Msg = {
  at: number; // frame it appears
  from: 'me' | 'them';
  text?: string;
  time?: string;
  ticks?: 'sent' | 'read' | 'none';
  ai?: boolean; // reply written by Neura Chat AI
  card?: 'brochure';
  slots?: string[];
  picked?: number; // slot index tapped
  pickAt?: number;
};

/** The chat as seen on one person's phone. Messages appear at their frame with a small rise. */
export const Chat: React.FC<{f: number; title: string; sub?: string; avatar: string; avatarBg?: string; msgs: Msg[]; typingAt?: [number, number]; header?: React.ReactNode; dark?: boolean}> = ({f, title, sub, avatar, avatarBg = '#E9E1F8', msgs, typingAt, header, dark}) => {
  const shown = msgs.filter((m) => f >= m.at);
  return (
    <div style={{position: 'absolute', inset: 0, background: dark ? '#0F1016' : '#EFEAE2', fontFamily: FONT.sans, overflow: 'hidden'}}>
      {/* subtle wallpaper pattern */}
      <div style={{position: 'absolute', inset: 0, opacity: dark ? 0.05 : 0.35, backgroundImage: 'radial-gradient(circle at 12px 12px, rgba(120,100,80,0.18) 2px, transparent 2.5px)', backgroundSize: '34px 34px'}} />
      <div style={{position: 'absolute', zIndex: 2, left: 0, right: 0, top: 0, height: 150, background: dark ? '#17181F' : '#fff', display: 'flex', alignItems: 'flex-end', padding: '0 26px 20px', gap: 16, borderBottom: '1px solid rgba(0,0,0,0.06)'}}>
        <div style={{width: 64, height: 64, borderRadius: 64, background: avatarBg, display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 26, color: '#4B3C7A'}}>{avatar}</div>
        <div style={{flex: 1}}>
          <div style={{fontWeight: 700, fontSize: 28, color: dark ? '#fff' : '#17151F'}}>{title}</div>
          {sub && <div style={{fontSize: 20, color: '#2E9E5B', fontWeight: 600, marginTop: 2}}>{sub}</div>}
        </div>
        {header}
      </div>
      <div style={{position: 'absolute', left: 22, right: 22, bottom: 36, display: 'flex', flexDirection: 'column', gap: 14}}>
        {shown.map((m, i) => {
          const p = prog(f, m.at, 10, ease.out);
          const me = m.from === 'me';
          return (
            <div key={i} style={{alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: '82%', opacity: p, transform: `translateY(${(1 - p) * 26}px) scale(${0.96 + p * 0.04})`, transformOrigin: me ? '100% 100%' : '0 100%'}}>
              {m.ai && (
                <div style={{display: 'flex', alignItems: 'center', gap: 8, fontSize: 17, fontWeight: 700, color: BRAND.violet, marginBottom: 6, justifyContent: me ? 'flex-end' : 'flex-start'}}>
                  <Img src={staticFile(BRAND.logo)} style={{width: 22, height: 22, borderRadius: 6}} /> Neura Chat AI
                </div>
              )}
              {m.card === 'brochure' ? (
                <div style={{width: 360, borderRadius: 18, background: me ? '#D9FDD3' : '#fff', padding: 8, boxShadow: '0 2px 6px rgba(0,0,0,0.06)'}}>
                  <Building />
                  <div style={{padding: '10px 8px 4px', fontSize: 21, fontWeight: 700, color: '#17151F'}}>2BHK · Baner, Pune</div>
                  <div style={{padding: '0 8px 6px', fontSize: 18, color: '#5C5868'}}>Floor plan + video tour · PDF</div>
                </div>
              ) : (
                <div style={{padding: '14px 18px 10px', borderRadius: me ? '20px 6px 20px 20px' : '6px 20px 20px 20px', background: me ? '#D9FDD3' : '#fff', fontSize: 24, lineHeight: 1.35, color: '#17151F', boxShadow: '0 2px 6px rgba(0,0,0,0.06)'}}>
                  {m.text}
                  <div style={{fontSize: 16, color: '#7B8B80', textAlign: 'right', marginTop: 4}}>
                    {m.time} {me && m.ticks !== 'none' && <span style={{color: m.ticks === 'read' ? '#3B9EF5' : '#9AA4A0', fontWeight: 700}}>✓✓</span>}
                  </div>
                </div>
              )}
              {m.slots && (
                <div style={{display: 'flex', gap: 10, marginTop: 10}}>
                  {m.slots.map((s, k) => {
                    const on = m.picked === k && m.pickAt !== undefined && f >= m.pickAt;
                    return (
                      <div key={s} style={{padding: '12px 16px', borderRadius: 14, background: on ? BRAND.purple : '#fff', color: on ? '#fff' : BRAND.violet, fontWeight: 700, fontSize: 19, border: `2px solid ${on ? BRAND.purple : '#E2D8FA'}`, transform: on ? `scale(${1 + 0.06 * Math.max(0, 1 - (f - m.pickAt!) / 6)})` : 'none'}}>
                        {s}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
        {typingAt && f >= typingAt[0] && f < typingAt[1] && (
          <div style={{alignSelf: 'flex-start', padding: '16px 20px', borderRadius: '6px 20px 20px 20px', background: '#fff', display: 'flex', gap: 7}}>
            {[0, 1, 2].map((i) => (
              <span key={i} style={{width: 11, height: 11, borderRadius: 11, background: '#8E8A99', opacity: 0.3 + 0.7 * Math.abs(Math.sin(f / 5 + i * 0.9))}} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/** Drawn building thumbnail for the brochure card. */
const Building: React.FC = () => (
  <svg width={344} height={190} viewBox="0 0 344 190" style={{borderRadius: 12, display: 'block'}}>
    <defs>
      <linearGradient id="bsky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#CFC2F5" />
        <stop offset="1" stopColor="#F6E8DA" />
      </linearGradient>
    </defs>
    <rect width={344} height={190} fill="url(#bsky)" />
    <circle cx={270} cy={50} r={22} fill="#FBD38D" />
    <rect x={70} y={30} width={140} height={160} fill="#E9E3DA" />
    <rect x={210} y={70} width={80} height={120} fill="#D9D0C3" />
    {Array.from({length: 6}).map((_, r) =>
      Array.from({length: 4}).map((__, c) => <rect key={`${r}${c}`} x={84 + c * 31} y={44 + r * 24} width={20} height={14} rx={2} fill={(r + c) % 3 ? '#9FB3D9' : '#F5D9A6'} />),
    )}
    {Array.from({length: 4}).map((_, r) => (
      <rect key={r} x={222} y={84 + r * 24} width={56} height={12} rx={2} fill="#A7B6D3" />
    ))}
    <rect x={0} y={176} width={344} height={14} fill="#B9C9A7" />
    <circle cx={40} cy={160} r={22} fill="#7FA36B" />
    <circle cx={310} cy={164} r={18} fill="#7FA36B" />
  </svg>
);

/** A modern phone, front view. Children fill the screen (420×900). */
export const PhoneFrame: React.FC<{children: React.ReactNode; x: number; y: number; s?: number; r?: number; shadow?: number}> = ({children, x, y, s = 1, r = 0, shadow = 1}) => (
  <div style={{position: 'absolute', left: x, top: y, width: 460, height: 940, transform: `translate(-50%, -50%) rotate(${r}deg) scale(${s})`, borderRadius: 74, background: 'linear-gradient(145deg, #3A3A44, #121218 60%)', padding: 20, boxShadow: `0 ${50 * shadow}px ${100 * shadow}px rgba(10,8,30,${0.38 * shadow}), inset 0 0 0 2px rgba(255,255,255,0.08)`}}>
    <div style={{position: 'relative', width: 420, height: 900, borderRadius: 56, overflow: 'hidden', background: '#000'}}>
      {children}
      <div style={{position: 'absolute', left: 150, top: 18, width: 120, height: 34, borderRadius: 20, background: '#000'}} />
    </div>
  </div>
);

/** Lock-screen notification, drawn as a glass card. */
export const Notice: React.FC<{f: number; at: number; title: string; body: string; icon?: 'wa' | 'logo'; time?: string; dark?: boolean; width?: number}> = ({f, at, title, body, icon = 'wa', time = 'now', dark, width = 820}) => {
  const p = prog(f, at, 12, ease.out);
  return (
    <div style={{width, padding: '22px 26px', borderRadius: 34, background: dark ? 'rgba(40,38,58,0.82)' : 'rgba(255,255,255,0.9)', backdropFilter: 'blur(12px)', boxShadow: '0 24px 60px rgba(20,10,50,0.22)', display: 'flex', gap: 20, alignItems: 'center', fontFamily: FONT.sans, opacity: p, transform: `translateY(${(1 - p) * -40}px) scale(${0.94 + p * 0.06})`}}>
      {icon === 'wa' ? (
        <div style={{width: 72, height: 72, borderRadius: 20, background: BRAND.wa, display: 'grid', placeItems: 'center', flexShrink: 0}}>
          <svg width={44} height={44} viewBox="0 0 24 24">
            <path fill="#fff" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2z" />
            <path fill={BRAND.wa} d="M8.8 7.5c.2-.4.4-.4.7-.4h.5c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.4.6-.4.4c-.1.2-.2.3 0 .6.6 1 1.4 1.8 2.4 2.4.3.2.5.1.6 0l.8-.9c.2-.2.4-.2.6-.1l1.8.9c.2.1.4.2.4.4 0 .3 0 1-.4 1.5-.4.5-1.4 1-2 1-.6 0-1.3.1-3.6-1-2.7-1.4-4.3-4.3-4.4-4.5-.1-.2-1-1.4-1-2.6 0-1.3.6-1.9.9-2.2z" />
          </svg>
        </div>
      ) : (
        <Img src={staticFile(BRAND.logo)} style={{width: 72, height: 72, borderRadius: 20, flexShrink: 0}} />
      )}
      <div style={{flex: 1, minWidth: 0}}>
        <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 28, fontWeight: 700, color: dark ? '#fff' : '#17151F'}}>
          <span>{title}</span>
          <span style={{fontSize: 22, fontWeight: 500, color: dark ? '#A9A4BC' : '#8A8496'}}>{time}</span>
        </div>
        <div style={{fontSize: 26, color: dark ? '#D9D5E8' : '#4A4658', marginTop: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{body}</div>
      </div>
    </div>
  );
};

/** Film grain (pre-rendered noise tile, jittered each frame) and a soft vignette. */
export const Finish: React.FC<{f: number; vignette?: number; grain?: number}> = ({f, vignette = 0.35, grain = 0.09}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(8,6,20,${vignette}) 100%)`}} />
    <AbsoluteFill style={{backgroundImage: `url(${staticFile('tex/grain.png')})`, backgroundSize: '512px 512px', backgroundPosition: `${Math.floor(rand(f) * 512)}px ${Math.floor(rand(f + 7) * 512)}px`, opacity: grain, mixBlendMode: 'overlay'}} />
  </AbsoluteFill>
);
