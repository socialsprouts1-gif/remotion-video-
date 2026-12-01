import React from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Img, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {ease, lerp, pt, rand} from './anim';
import edit from './edit.json';

// NeuraChat client testimonial — Naman, owner of Touch and Glow Salon.
// Motion-graphics cut: camera moves on his take, type set behind him on the big beats (real cut-out),
// Fluent 3D icons + real WhatsApp / NeuraChat logos, two 3D cutaways (inbox phone, real dashboard).
const FPS = 30;
const SPEECH = edit.speech;
const WORDS = edit.words as {w: string; s: number; e: number; i: number}[];
const W = (i: number) => WORDS[i].s;

const INK = '#101114';
const WA = '#25D366';
const WA_D = '#128C4A';
const SANS = 'InterV, "Liberation Sans", sans-serif';
const ANTON = 'Anton, Impact, sans-serif';

let loaded = false;
const loadFonts = () => {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  const h = delayRender('fonts');
  const fs = [
    new FontFace('InterV', `url(${staticFile('fonts/inter-var.woff2')}) format('woff2')`, {weight: '100 900'}),
    new FontFace('Anton', `url(${staticFile('fonts/anton.woff2')}) format('woff2')`),
  ];
  fs.forEach((f) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(f));
  Promise.all(fs.map((f) => f.load())).then(() => continueRender(h)).catch(() => continueRender(h));
};
loadFonts();

const m1 = (v: number) => Math.min(1, Math.max(0, v));
const decay = (t: number, at: number, d = 0.35) => (t < at ? 0 : Math.exp(-(t - at) / d));

// ------------------------------------------------------------------ timeline
const SHOTS: [number, number, number][] = [
  [0, 625, 925], [4.3, 620, 725], [8.33, 580, 850], [10.77, 620, 760], [14.07, 470, 925], [18.47, 525, 915],
  [23.87, 680, 900], [26.63, 600, 980], [29.73, 620, 955], [32.5, 600, 880], [34.87, 600, 920], [37.43, 670, 955], [41.53, 725, 905],
];
const ZOOM = [1.0, 1.0, 1.08, 1.0, 1.0, 1.06, 1.0, 1.0, 1.08, 1.0, 1.1, 1.0, 1.12];
const shotAt = (t: number) => {
  let k = 0;
  for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i][0] - 0.02) k = i;
  return k;
};
// full-screen cutaways (his voice continues underneath)
const INSERTS: [number, number][] = [[10.5, 14.07], [26.63, 29.73], [SPEECH - 0.05, 99]];
const inInsert = (t: number) => INSERTS.some(([a, b]) => t >= a && t < b);
// emphasis punches and slams
const PUNCH = [W(5), W(19), W(33), W(64), W(73), W(91), W(97), W(106), W(109), W(121), W(125)];
const SLAMS = [W(68), W(72)];
// frames that have a cut-out of him (scripts/matte.py)
const FG: [number, number][] = [[0, 130], [716, 800], [1123, 1247]];

type Geo = {left: number; top: number; w: number; h: number; tf: string; blur: number};
const camera = (t: number): Geo => {
  const k = shotAt(t);
  const [t0, fx, fy] = SHOTS[k];
  let z = ZOOM[k] * (1 + 0.025 * m1((t - t0) / 4));
  z *= 1 + PUNCH.reduce((s, at) => s + 0.045 * decay(t, at - 0.04, 0.3) * m1((t - at + 0.04) / 0.06), 0);
  // zoom-through into and out of the cutaways; open from a push
  let blur = 0;
  INSERTS.forEach(([a, b]) => {
    const o = pt(t, a - 0.3, a, ease.in);
    const i = 1 - pt(t, b, b + 0.45, ease.out);
    if (t >= a - 0.3 && t < a) {
      z *= 1 + 0.35 * o;
      blur = Math.max(blur, 14 * o);
    }
    if (t >= b && t < b + 0.45) {
      z *= 1 + 0.18 * i;
      blur = Math.max(blur, 12 * i);
    }
  });
  const open = 1 - pt(t, 0, 0.7, ease.out);
  z *= 1 + 0.3 * open;
  blur = Math.max(blur, 12 * open);
  const vw = 1080 * z, vh = 1920 * z;
  const left = Math.min(0, Math.max(1080 - vw, 540 - fx * z));
  const top = Math.min(0, Math.max(1920 - vh, 880 - fy * z));
  const sh = SLAMS.reduce((s, at) => s + decay(t, at, 0.18) * (t >= at ? 1 : 0), 0);
  const dx = Math.sin(t * 83) * 14 * sh, dy = Math.cos(t * 71) * 10 * sh;
  return {left: left + dx, top: top + dy, w: vw, h: vh, tf: `rotate(${Math.sin(t * 60) * 0.6 * sh}deg)`, blur};
};

const Footage: React.FC<{t: number; problem: number}> = ({t, problem}) => {
  const g = camera(t);
  return (
    <AbsoluteFill style={{overflow: 'hidden', transform: g.tf}}>
      <OffthreadVideo muted src={staticFile('clips/main.mp4')} style={{position: 'absolute', left: g.left, top: g.top, width: g.w, height: g.h,
        filter: `contrast(1.07) saturate(${1.05 - 0.6 * problem}) brightness(${1 - 0.1 * problem}) blur(${g.blur}px)`}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(248,246,242,0.5) 0%, rgba(248,246,242,0.15) 20%, transparent 32%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(6,8,8,0.62) 0%, transparent 30%)'}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse 85% 65% at 50% 46%, transparent 52%, rgba(${Math.round(90 * problem)},0,0,${0.3 + 0.2 * problem}) 100%)`}} />
    </AbsoluteFill>
  );
};

/** The cut-out of him, on the exact same camera, so anything between Footage and this sits behind him. */
const Cutout: React.FC<{t: number; frame: number}> = ({t, frame}) => {
  if (!FG.some(([a, b]) => frame >= a && frame < b)) return null;
  const g = camera(t);
  return (
    <AbsoluteFill style={{overflow: 'hidden', transform: g.tf}}>
      <Img src={staticFile(`clips/fg/f${String(frame).padStart(4, '0')}.webp`)} style={{position: 'absolute', left: g.left, top: g.top, width: g.w, height: g.h, filter: `contrast(1.07) saturate(1.05) blur(${g.blur}px)`}} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ pieces
const Ico: React.FC<{n: string; s: number; style?: React.CSSProperties}> = ({n, s, style}) => (
  <Img src={staticFile(n.endsWith('.svg') ? `icons/${n}` : `icons/${n}.png`)} style={{width: s, height: s, objectFit: 'contain', ...style}} />
);

/** A 3D icon that drops in on a spring-like curve, floats, and has a soft contact shadow. */
const Pop: React.FC<{t: number; at: number; out?: number; n: string; s: number; x: number; y: number; rot?: number; spin?: boolean}> = ({t, at, out = 99, n, s, x, y, rot = 0, spin}) => {
  if (t < at || t > out + 0.05) return null;
  const p = pt(t, at, at + 0.55, ease.out);
  const over = Math.sin(m1((t - at) / 0.5) * Math.PI) * 0.18;
  const o = pt(t, out - 0.3, out, ease.in);
  const fl = Math.sin((t - at) * 2.2 + x) * 8;
  return (
    <div style={{position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, opacity: m1(p * 2) * (1 - o),
      transform: `translateY(${(1 - p) * 60 + fl}px) scale(${(0.3 + 0.7 * p + over) * (1 - 0.4 * o)}) rotate(${rot + (1 - p) * -25 + (spin ? (t - at) * 40 : Math.sin((t - at) * 1.7) * 4)}deg)`,
      filter: `drop-shadow(0 ${s * 0.12}px ${s * 0.12}px rgba(0,0,0,0.28))`}}>
      <Ico n={n} s={s} />
    </div>
  );
};

const enter = (t: number, a: number, b: number, dy = 30): React.CSSProperties => {
  const i = pt(t, a, a + 0.5);
  const o = pt(t, b - 0.3, b, ease.in);
  return {opacity: m1(i * 1.4) * (1 - o), transform: `translateY(${(1 - i) * dy - o * 16}px)`, filter: `blur(${(1 - i) * 8 + o * 6}px)`};
};

const darkGlass: React.CSSProperties = {background: 'rgba(14,16,18,0.62)', backdropFilter: 'blur(18px) saturate(1.3)', WebkitBackdropFilter: 'blur(18px) saturate(1.3)', boxShadow: '0 24px 60px rgba(0,0,0,0.3), inset 0 0 0 1.5px rgba(255,255,255,0.12)'};
const lightGlass: React.CSSProperties = {background: 'rgba(255,255,255,0.8)', backdropFilter: 'blur(18px) saturate(1.3)', WebkitBackdropFilter: 'blur(18px) saturate(1.3)', boxShadow: '0 24px 60px rgba(0,0,0,0.16), inset 0 0 0 1.5px rgba(255,255,255,0.9)'};

/** Letters rise out of a mask one by one. */
const Rise: React.FC<{t: number; at: number; text: string; style: React.CSSProperties; stagger?: number}> = ({t, at, text, style, stagger = 0.045}) => (
  <div style={{display: 'flex', overflow: 'hidden', ...style}}>
    {text.split('').map((c, i) => {
      const p = pt(t, at + i * stagger, at + i * stagger + 0.5, ease.out);
      return <span key={i} style={{display: 'inline-block', transform: `translateY(${(1 - p) * 105}%)`, whiteSpace: 'pre'}}>{c}</span>;
    })}
  </div>
);

const Tile: React.FC<{logo: string; s: number; label?: string; dark?: boolean}> = ({logo, s, label, dark}) => (
  <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
    <div style={{width: s, height: s, borderRadius: s * 0.26, background: dark ? '#0E0F12' : 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 24px 50px rgba(0,0,0,0.25), inset 0 -6px 0 rgba(0,0,0,0.06)'}}>
      <Img src={staticFile(logo)} style={{width: s * 0.66, height: s * 0.66, objectFit: 'contain', borderRadius: s * 0.12}} />
    </div>
    {label && <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 28, color: INK}}>{label}</div>}
  </div>
);

// ------------------------------------------------------------------ A: hook (type behind him)
const HookBack: React.FC<{t: number}> = ({t}) => {
  if (t > 4.3) return null;
  const o = pt(t, 3.95, 4.3, ease.in);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 610, display: 'flex', justifyContent: 'center', opacity: 1 - o, transform: `scale(${1 + 0.04 * (t / 4)})`}}>
      <Rise t={t} at={0.25} text="REVIEW" style={{fontFamily: ANTON, fontSize: 330, lineHeight: 1.05, color: INK, letterSpacing: '0.01em'}} stagger={0.06} />
    </div>
  );
};
const HookFront: React.FC<{t: number}> = ({t}) => {
  if (t > 4.3) return null;
  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', gap: 6, ...enter(t, 0.5, 4.25)}}>
        {[0, 1, 2, 3, 4].map((i) => <Pop key={i} t={t} at={0.55 + i * 0.1} out={4.25} n="glowing_star" s={78} x={540 + (i - 2) * 92} y={0} />)}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 420, textAlign: 'center', ...enter(t, 0.9, 4.25, 20)}}>
        <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 36, letterSpacing: '0.04em', color: INK, padding: '10px 22px', borderRadius: 999, ...lightGlass}}>Touch and Glow Salon × NeuraChat</span>
      </div>
      <Pop t={t} at={0.15} out={1.6} n="waving_hand" s={140} x={860} y={720} rot={12} />
      <NameTag t={t} />
    </>
  );
};
const NameTag: React.FC<{t: number}> = ({t}) => {
  const a = W(5) - 0.15, b = 4.2;
  if (t < a || t > b) return null;
  const p = pt(t, a, a + 0.6);
  const o = pt(t, b - 0.3, b, ease.in);
  return (
    <div style={{position: 'absolute', left: 60, top: 1330, display: 'flex', alignItems: 'center', gap: 22, padding: '20px 34px 20px 20px', borderRadius: 34, ...darkGlass,
      opacity: 1 - o, clipPath: `inset(0 ${(1 - p) * 100}% 0 0 round 34px)`, transform: `translateX(${-o * 30}px)`}}>
      <div style={{width: 92, height: 92, borderRadius: 24, background: 'linear-gradient(135deg, #2A2D33, #15171A)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <Ico n="person_getting_haircut" s={66} style={{transform: `scale(${0.6 + 0.4 * pt(t, a + 0.2, a + 0.7)})`}} />
      </div>
      <div>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 50, letterSpacing: '-0.02em', color: 'white', lineHeight: 1}}>Naman</div>
        <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 27, color: 'rgba(255,255,255,0.72)', marginTop: 8}}>Owner · Touch and Glow Salon</div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ B: WhatsApp → NeuraChat, automation, experience
const Integration: React.FC<{t: number}> = ({t}) => {
  const a = W(19) - 0.2, b = W(28) + 0.1;
  if (t < a || t > b + 0.05) return null;
  const l = pt(t, a, a + 0.6), r = pt(t, W(21) - 0.15, W(21) + 0.45);
  const link = pt(t, W(21) + 0.1, W(22) + 0.2, ease.inOut);
  const gear = pt(t, W(22) - 0.1, W(22) + 0.45);
  const o = pt(t, b - 0.3, b, ease.in);
  const tilt = (p: number, side: number) => `perspective(900px) rotateY(${(1 - p) * 70 * side + Math.sin(t * 1.3) * 6 * side}deg) translateY(${(1 - p) * 50 + Math.sin(t * 2 + side) * 6}px) scale(${0.7 + 0.3 * p})`;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 150, height: 360, opacity: 1 - o, filter: `blur(${o * 8}px)`}}>
      {/* the link with messages travelling along it */}
      <svg width="1080" height="360" style={{position: 'absolute', left: 0, top: 0}}>
        <path d="M 340 130 C 470 40, 610 40, 740 130" stroke="rgba(16,17,20,0.25)" strokeWidth="5" fill="none" strokeDasharray="12 12" strokeDashoffset={-t * 60} pathLength={1000} style={{opacity: link}} />
      </svg>
      {[0, 1, 2, 3].map((i) => {
        const u = ((t - W(21) - 0.3) * 0.7 + i / 4) % 1;
        if (t < W(21) + 0.3 || u < 0) return null;
        const x = lerp(340, 740, u), y = 130 - Math.sin(u * Math.PI) * 68;
        return <div key={i} style={{position: 'absolute', left: x - 22, top: y - 18, width: 44, height: 34, borderRadius: 12, background: WA, boxShadow: '0 6px 14px rgba(37,211,102,0.45)', opacity: link * Math.sin(u * Math.PI)}} />;
      })}
      <div style={{position: 'absolute', left: 340 - 110, top: 20, transform: tilt(r, 1), opacity: m1(r * 2)}}><Tile logo="icons/whatsapp-icon.svg" s={220} label="WhatsApp" /></div>
      <div style={{position: 'absolute', left: 740 - 110, top: 20, transform: tilt(l, -1), opacity: m1(l * 2)}}><Tile logo="brand/nc-logo.png" s={220} label="NeuraChat" dark /></div>
      <div style={{position: 'absolute', left: 540 - 60, top: 0, opacity: m1(gear * 2), transform: `scale(${0.4 + 0.6 * gear}) rotate(${t * 60}deg)`}}><Ico n="gear" s={120} /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 128, display: 'flex', justifyContent: 'center', opacity: gear, transform: `translateY(${(1 - gear) * 20}px)`}}>
        <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 28, letterSpacing: '0.12em', color: 'white', background: INK, padding: '8px 18px', borderRadius: 999}}>AUTOMATION</span>
      </div>
    </div>
  );
};
const Experience: React.FC<{t: number}> = ({t}) => {
  const a = W(28) + 0.05, b = 10.45;
  if (t < a || t > b + 0.05) return null;
  const score = lerp(0, 5, pt(t, W(33) - 0.1, W(33) + 0.9, ease.inOut));
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 190, display: 'flex', justifyContent: 'center', ...enter(t, a, b)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 28, padding: '26px 44px 26px 30px', borderRadius: 44, ...lightGlass}}>
        <Pop t={t} at={a + 0.1} n="thumbs_up" s={150} x={75} y={75} />
        <div style={{width: 150, height: 150}} />
        <div>
          <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 28, letterSpacing: '0.14em', color: 'rgba(16,17,20,0.55)'}}>EXPERIENCE</div>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 16}}>
            <span style={{fontFamily: ANTON, fontSize: 120, color: INK, lineHeight: 1}}>{score.toFixed(1)}</span>
            <div style={{display: 'flex', gap: 4}}>
              {[0, 1, 2, 3, 4].map((i) => {
                const p = m1(score - i);
                return <Ico key={i} n="glowing_star" s={46} style={{opacity: 0.25 + 0.75 * p, transform: `scale(${0.7 + 0.3 * p})`}} />;
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ C: cutaway — the daily inbox (3D phone)
const INBOX = [
  {n: 'Priya', c: '#F472B6', m: 'Kal 5 baje appointment milega?'},
  {n: 'Rohit', c: '#60A5FA', m: 'Hair spa ka price batao'},
  {n: 'Sneha', c: '#F59E0B', m: 'Sunday ko open ho?'},
  {n: 'Aman', c: '#34D399', m: 'Haircut slot free hai?'},
  {n: 'Neha', c: '#A78BFA', m: 'Bridal makeup details?'},
  {n: 'Karan', c: '#F87171', m: 'Location bhej do'},
  {n: 'Simran', c: '#22D3EE', m: 'Keratin kitne time ka?'},
  {n: 'Rahul', c: '#FB923C', m: 'Beard trim available?'},
];
const DarkStage: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 60% at 50% 38%, #0F2A1E 0%, #07110D 55%, #040806 100%)', overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: -600, right: -600, top: 1180, height: 1400, transform: 'perspective(700px) rotateX(72deg)', transformOrigin: '50% 0',
      backgroundImage: 'linear-gradient(rgba(37,211,102,0.22) 2px, transparent 2px), linear-gradient(90deg, rgba(37,211,102,0.22) 2px, transparent 2px)', backgroundSize: '120px 120px', backgroundPosition: `0 ${(t * 160) % 120}px`,
      maskImage: 'linear-gradient(180deg, transparent, black 30%, black 70%, transparent)', WebkitMaskImage: 'linear-gradient(180deg, transparent, black 30%, black 70%, transparent)'}} />
    {Array.from({length: 26}, (_, i) => (
      <div key={i} style={{position: 'absolute', left: rand(i) * 1080, top: ((rand(i + 40) * 1920 - t * (20 + rand(i + 7) * 50)) % 1920 + 1920) % 1920, width: 4, height: 4, borderRadius: 2, background: 'rgba(120,255,180,0.5)', opacity: 0.3 + 0.5 * rand(i + 3)}} />
    ))}
    {children}
  </AbsoluteFill>
);
const PhoneInbox: React.FC<{t: number}> = ({t}) => {
  const [a, b] = INSERTS[0];
  if (t < a - 0.05 || t > b + 0.05) return null;
  const i = pt(t, a, a + 0.35, ease.out);
  const o = pt(t, b - 0.3, b, ease.in);
  const ph = pt(t, a + 0.1, a + 1.0, ease.out);
  const arrivals = INBOX.map((_, k) => a + 0.45 + k * 0.32);
  const nArr = arrivals.filter((x) => t >= x).length;
  const unread = Math.round(arrivals.reduce((s, x) => s + m1((t - x) / 0.25), 0) * 3.4);
  return (
    <AbsoluteFill style={{opacity: m1(i * 1.5) * (1 - o), transform: `scale(${lerp(0.85, 1, i) * (1 + 0.25 * o)})`, filter: `blur(${(1 - i) * 10 + o * 12}px)`}}>
      <DarkStage t={t}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 120, textAlign: 'center'}}>
          <Rise t={t} at={a + 0.2} text="DAILY" style={{justifyContent: 'center', fontFamily: ANTON, fontSize: 190, lineHeight: 1.0, color: 'white'}} />
          <Rise t={t} at={a + 0.45} text="ENQUIRIES" style={{justifyContent: 'center', fontFamily: ANTON, fontSize: 150, lineHeight: 1.0, color: WA}} stagger={0.035} />
        </div>
        {/* phone */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 560, perspective: 1600, display: 'flex', justifyContent: 'center'}}>
          <div style={{width: 520, height: 1060, borderRadius: 76, background: 'linear-gradient(145deg, #3B3F45, #111317 40%, #2B2E33)', padding: 16, boxSizing: 'border-box',
            transform: `rotateX(${lerp(30, 14, ph)}deg) rotateY(${lerp(-40, -16, ph) + Math.sin(t * 0.8) * 3}deg) rotateZ(${lerp(-6, -3, ph)}deg) translateY(${(1 - ph) * 300}px)`,
            boxShadow: '0 80px 140px rgba(0,0,0,0.6), 0 0 120px rgba(37,211,102,0.18)'}}>
            <div style={{width: '100%', height: '100%', borderRadius: 62, background: '#0B141A', overflow: 'hidden', position: 'relative'}}>
              <div style={{height: 170, padding: '64px 30px 0', boxSizing: 'border-box', display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 40, color: 'white'}}>WhatsApp</span>
                <span style={{minWidth: 64, height: 44, borderRadius: 22, background: WA, color: '#0B141A', fontFamily: SANS, fontWeight: 800, fontSize: 26, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 12px', transform: `scale(${1 + 0.15 * decay(t, arrivals[Math.max(0, nArr - 1)], 0.15)})`}}>{unread}</span>
              </div>
              {INBOX.map((c, k) => {
                if (t < arrivals[k]) return null;
                const p = pt(t, arrivals[k], arrivals[k] + 0.35);
                const above = arrivals.reduce((s, x, j) => (j > k ? s + pt(t, x, x + 0.35, ease.inOut) : s), 0);
                return (
                  <div key={k} style={{position: 'absolute', left: 0, right: 0, top: 170 + above * 108 - (1 - p) * 60, height: 108, display: 'flex', alignItems: 'center', gap: 18, padding: '0 24px', opacity: m1(p * 2)}}>
                    <div style={{width: 70, height: 70, borderRadius: 35, background: c.c, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 30, color: 'white'}}>{c.n[0]}</div>
                    <div style={{flex: 1, minWidth: 0}}>
                      <div style={{display: 'flex', justifyContent: 'space-between'}}><span style={{fontFamily: SANS, fontWeight: 700, fontSize: 28, color: '#E9EDEF'}}>{c.n}</span><span style={{fontFamily: SANS, fontSize: 20, color: WA}}>now</span></div>
                      <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 4}}><span style={{fontFamily: SANS, fontSize: 23, color: '#8696A0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{c.m}</span>
                        <span style={{width: 30, height: 30, borderRadius: 15, background: WA, color: '#0B141A', fontFamily: SANS, fontWeight: 800, fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>{1 + (k % 3)}</span></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        {/* notifications flying off the phone towards camera */}
        <div style={{position: 'absolute', inset: 0, perspective: 1200, perspectiveOrigin: '50% 60%'}}>
          {INBOX.map((c, k) => {
            const at = arrivals[k] - 0.05;
            const p = pt(t, at, at + 1.6, (x) => x);
            if (p <= 0 || p >= 1) return null;
            const side = k % 2 ? 1 : -1;
            return (
              <div key={k} style={{position: 'absolute', left: 540 - 290, top: 1040, width: 580, display: 'flex', alignItems: 'center', gap: 16, padding: '18px 22px', borderRadius: 28, background: 'rgba(255,255,255,0.95)', boxShadow: '0 20px 50px rgba(0,0,0,0.4)',
                transform: `translate3d(${side * (120 + 220 * p)}px, ${-260 * p + rand(k) * 80}px, ${lerp(-300, 650, p)}px) rotateY(${-side * 14}deg) rotateZ(${side * 4}deg)`, opacity: m1(p * 6) * (1 - m1((p - 0.72) / 0.28))}}>
                <Ico n="whatsapp-icon.svg" s={54} />
                <div style={{flex: 1}}>
                  <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 24, color: INK}}>{c.n}</div>
                  <div style={{fontFamily: SANS, fontSize: 24, color: '#4B5563'}}>{c.m}</div>
                </div>
              </div>
            );
          })}
        </div>
      </DarkStage>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ D: categories
const CATS = [
  {n: 'calendar', l: 'Appointments', at: () => W(47) - 0.1},
  {n: 'nail_polish', l: 'Services info', at: () => W(52) - 0.1},
  {n: 'speech_balloon', l: 'General queries', at: () => W(58) - 0.1},
];
const Categories: React.FC<{t: number}> = ({t}) => {
  const a = 14.1, b = 19.8;
  if (t < a || t > b + 0.05) return null;
  let cur = -1;
  CATS.forEach((c, i) => {
    if (t >= c.at()) cur = i;
  });
  const o = pt(t, b - 0.3, b, ease.in);
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top: 170, display: 'flex', justifyContent: 'center', gap: 22, perspective: 1200, opacity: 1 - o, filter: `blur(${o * 8}px)`}}>
      {CATS.map((c, i) => {
        const p = pt(t, c.at() - 0.05, c.at() + 0.6);
        const on = cur === i;
        return (
          <div key={i} style={{width: 300, height: 330, borderRadius: 40, ...(on ? darkGlass : lightGlass), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18,
            opacity: m1(p * 2) * (on || cur < 0 ? 1 : 0.75), transform: `rotateY(${(1 - p) * 80}deg) translateY(${(1 - p) * 40}px) scale(${on ? 1.04 : 0.94})`}}>
            <div style={{transform: `translateY(${Math.sin(t * 2 + i) * 6}px) scale(${0.5 + 0.5 * p + (on ? 0.1 * decay(t, c.at() + 0.1, 0.3) : 0)})`, filter: 'drop-shadow(0 16px 18px rgba(0,0,0,0.3))'}}><Ico n={c.n} s={150} /></div>
            <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 32, color: on ? 'white' : INK, letterSpacing: '-0.01em'}}>{c.l}</div>
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ E: the problem
const NOTES = ['Appointment chahiye kal?', 'Price list bhejo', 'Are you open today?', 'Hair colour kitne ka?', 'Slot available hai?', 'Reply please!!'];
const Problem: React.FC<{t: number}> = ({t}) => {
  const a = 19.85, b = 23.85;
  if (t < a || t > b + 0.05) return null;
  const o = pt(t, b - 0.3, b, ease.in);
  const slam = pt(t, W(68) - 0.08, W(68) + 0.12, ease.out);
  const badge = Math.min(99, Math.round(lerp(3, 99, pt(t, a + 0.2, W(68), ease.in))));
  return (
    <AbsoluteFill style={{opacity: 1 - o}}>
      {/* WhatsApp with a runaway badge */}
      <div style={{position: 'absolute', left: 540 - 110, top: 150, opacity: m1(pt(t, a, a + 0.4) * 2) * (1 - 0.7 * slam), transform: `scale(${(0.6 + 0.4 * pt(t, a, a + 0.5)) * (1 - 0.3 * slam)}) rotate(${Math.sin(t * 40) * 2 * (1 - slam)}deg)`}}>
        <Tile logo="icons/whatsapp-icon.svg" s={220} />
        <div style={{position: 'absolute', right: -40, top: -30, minWidth: 110, height: 90, borderRadius: 45, background: '#EF4444', color: 'white', fontFamily: SANS, fontWeight: 800, fontSize: 46, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 16px', boxShadow: '0 10px 30px rgba(239,68,68,0.5)'}}>{badge >= 99 ? '99+' : badge}</div>
      </div>
      {NOTES.map((m, i) => {
        const at = a + 0.3 + i * 0.32;
        if (t < at) return null;
        const p = pt(t, at, at + 0.4);
        const side = i % 2 ? 1 : -1;
        return (
          <div key={i} style={{position: 'absolute', left: side > 0 ? 600 : 40, top: 140 + Math.floor(i / 2) * 120 + (i % 2) * 40, width: 440, display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px', borderRadius: 22, ...lightGlass,
            opacity: m1(p * 2) * (1 - slam * 0.85), transform: `translateX(${(1 - p) * side * 120}px) rotate(${side * 3}deg) scale(${1 - 0.15 * slam})`, filter: `blur(${slam * 6}px)`}}>
            <Ico n="whatsapp-icon.svg" s={44} />
            <span style={{fontFamily: SANS, fontWeight: 600, fontSize: 26, color: INK, whiteSpace: 'nowrap'}}>{m}</span>
          </div>
        );
      })}
      {/* TIME-CONSUMING slam */}
      {t >= W(68) - 0.08 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: m1(slam * 2), transform: `scale(${lerp(1.8, 1, slam)})`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
            <div style={{transform: `rotate(${Math.floor((t - W(68)) * 1.6) * 180 + pt(((t - W(68)) * 1.6) % 1, 0, 0.35) * 180}deg)`, filter: 'drop-shadow(0 16px 20px rgba(0,0,0,0.35))'}}><Ico n="hourglass_not_done" s={190} /></div>
            <div style={{fontFamily: ANTON, fontSize: 170, lineHeight: 0.92, color: INK}}>TIME<br /><span style={{color: '#DC2626'}}>WASTE</span></div>
          </div>
          <div style={{marginTop: 18, fontFamily: SANS, fontWeight: 700, fontSize: 34, color: INK, padding: '10px 24px', borderRadius: 999, ...lightGlass}}>Har message manually</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ F: “Lekin NeuraChat” (type behind him)
const TurnBack: React.FC<{t: number}> = ({t}) => {
  const a = W(73) - 0.12, b = 26.6;
  if (t < a || t > b + 0.05) return null;
  const o = pt(t, b - 0.3, b, ease.in);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 650, display: 'flex', justifyContent: 'center', opacity: 1 - o, transform: `scale(${1 + 0.05 * pt(t, a, b, (x) => x)})`}}>
      <Rise t={t} at={a} text="NEURACHAT" stagger={0.035} style={{fontFamily: ANTON, fontSize: 205, lineHeight: 1.05, background: `linear-gradient(180deg, ${WA} 0%, ${WA_D} 100%)`, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}} />
    </div>
  );
};
const TurnFront: React.FC<{t: number}> = ({t}) => {
  const a = W(72) - 0.1, b = 26.6;
  if (t < a || t > b + 0.05) return null;
  const flash = decay(t, W(72) - 0.05, 0.12) * (t >= W(72) - 0.05 ? 1 : 0);
  const lg = pt(t, W(73) - 0.1, W(73) + 0.6);
  const imp = pt(t, W(74) - 0.05, W(74) + 0.4);
  return (
    <>
      <AbsoluteFill style={{background: 'white', opacity: flash * 0.85}} />
      <div style={{position: 'absolute', left: 540 - 85, top: 360, perspective: 900, opacity: m1(lg * 2) * (1 - pt(t, b - 0.3, b, ease.in))}}>
        <div style={{transform: `rotateY(${(1 - lg) * 180 + Math.sin(t * 1.5) * 10}deg) translateY(${Math.sin(t * 2) * 6}px)`}}><Tile logo="brand/nc-logo.png" s={170} dark /></div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', opacity: imp * (1 - pt(t, b - 0.3, b, ease.in)), transform: `translateY(${(1 - imp) * 20}px)`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '10px 24px 10px 12px', borderRadius: 999, ...darkGlass}}>
          <Ico n="check_mark_button" s={44} />
          <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 30, color: 'white'}}>Implemented at the salon</span>
        </div>
      </div>
    </>
  );
};

// ------------------------------------------------------------------ G: cutaway — the real dashboard
const DashInsert: React.FC<{t: number}> = ({t}) => {
  const [a, b] = INSERTS[1];
  if (t < a - 0.05 || t > b + 0.05) return null;
  const i = pt(t, a, a + 0.35);
  const o = pt(t, b - 0.3, b, ease.in);
  const fly = pt(t, a, a + 2.2, ease.inOut);
  const DW = 980, DH = Math.round(DW * 1021 / 1650), s = DW / 1650;
  const zoom = lerp(1, 1.7, pt(t, a + 0.6, W(82), ease.inOut));
  const ring = pt(t, W(80) - 0.1, W(80) + 0.4);
  const chip = (at: number) => pt(t, at - 0.1, at + 0.45);
  return (
    <AbsoluteFill style={{opacity: m1(i * 1.5) * (1 - o), transform: `scale(${lerp(0.9, 1, i) * (1 + 0.2 * o)})`, filter: `blur(${(1 - i) * 10 + o * 12}px)`}}>
      <DarkStage t={t}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 20, ...enter(t, a + 0.1, b + 1)}}>
          <Img src={staticFile('brand/nc-logo.png')} style={{width: 76, height: 76, borderRadius: 18}} />
          <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 62, letterSpacing: '-0.03em', color: 'white'}}>NeuraChat</span>
          <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 24, letterSpacing: '0.14em', color: WA, padding: '8px 16px', borderRadius: 999, border: `2px solid ${WA}`}}>LIVE</span>
        </div>
        <div style={{position: 'absolute', left: (1080 - DW) / 2, top: 430, width: DW, perspective: 1800}}>
          <div style={{transform: `rotateX(${lerp(38, 6, fly)}deg) rotateY(${lerp(-24, 0, fly)}deg) rotateZ(${lerp(-6, 0, fly)}deg) translateY(${(1 - fly) * 200}px) translateZ(${lerp(-400, 0, fly)}px)`, transformOrigin: '50% 60%',
            borderRadius: 26, overflow: 'hidden', background: 'white', boxShadow: '0 70px 140px rgba(0,0,0,0.6), 0 0 100px rgba(37,211,102,0.2)'}}>
            <div style={{height: 48, background: '#F1F2F4', display: 'flex', alignItems: 'center', gap: 9, padding: '0 18px'}}>
              {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{width: 14, height: 14, borderRadius: 7, background: c}} />)}
            </div>
            <div style={{width: DW, height: DH * 0.82, overflow: 'hidden'}}>
              <div style={{position: 'relative', width: DW, transformOrigin: `${10 * s}px ${570 * s}px`, transform: `scale(${zoom})`}}>
                <Img src={staticFile('brand/dash.png')} style={{width: DW, display: 'block'}} />
                <div style={{position: 'absolute', left: 18 * s, top: 505 * s, width: 1610 * s, height: 132 * s, borderRadius: 8, boxShadow: `0 0 0 ${3 * ring}px ${WA}, 0 0 ${30 * ring}px rgba(37,211,102,0.5)`}} />
              </div>
            </div>
          </div>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1240, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, perspective: 1000}}>
          {[{l: 'Smooth', at: W(82), n: 'high_voltage'}, {l: 'Organised', at: W(84), n: 'card_index_dividers'}].map(({l, at, n}) => {
            const p = chip(at);
            return (
              <div key={l} style={{display: 'flex', alignItems: 'center', gap: 20, padding: '18px 40px 18px 22px', borderRadius: 999, background: 'white', boxShadow: '0 30px 60px rgba(0,0,0,0.45)', opacity: m1(p * 2), transform: `translateZ(${(1 - p) * 500}px) rotateX(${(1 - p) * -40}deg)`}}>
                <Ico n={n} s={70} />
                <span style={{fontFamily: ANTON, fontSize: 78, color: INK, letterSpacing: '0.01em'}}>{l.toUpperCase()}</span>
                <Ico n="check_mark_button" s={64} style={{transform: `scale(${pt(t, at + 0.15, at + 0.5)})`}} />
              </div>
            );
          })}
        </div>
      </DarkStage>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ H: automatic replies
const AutoReply: React.FC<{t: number}> = ({t}) => {
  const a = 29.85, b = 32.5;
  if (t < a || t > b + 0.05) return null;
  const q = pt(t, a, a + 0.4);
  const typing = t >= a + 0.45 && t < W(91) - 0.05;
  const r = pt(t, W(91) - 0.05, W(91) + 0.4);
  const o = pt(t, b - 0.3, b, ease.in);
  const bubble = (p: number, me: boolean): React.CSSProperties => ({alignSelf: me ? 'flex-end' : 'flex-start', opacity: m1(p * 2), transform: `translateY(${(1 - p) * 40}px) scale(${lerp(0.85, 1, p)})`, transformOrigin: me ? '100% 100%' : '0 100%'});
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 140, display: 'flex', flexDirection: 'column', gap: 16, opacity: 1 - o, filter: `blur(${o * 8}px)`}}>
      <div style={{...bubble(q, true), maxWidth: 640, padding: '20px 26px', borderRadius: 30, borderBottomRightRadius: 8, background: '#D9FDD3', boxShadow: '0 16px 40px rgba(0,0,0,0.18)', fontFamily: SANS, fontWeight: 500, fontSize: 34, color: INK}}>Hi! Hair spa ki details chahiye</div>
      {typing && (
        <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
          <Tile logo="brand/nc-logo.png" s={70} dark />
          <div style={{padding: '22px 26px', borderRadius: 30, borderBottomLeftRadius: 8, background: 'white', display: 'flex', gap: 9}}>
            {[0, 1, 2].map((i) => <div key={i} style={{width: 14, height: 14, borderRadius: 7, background: '#9CA3AF', transform: `translateY(${Math.sin(t * 14 - i) * 5}px)`}} />)}
          </div>
        </div>
      )}
      {t >= W(91) - 0.05 && (
        <div style={{...bubble(r, false), display: 'flex', alignItems: 'flex-end', gap: 14}}>
          <Tile logo="brand/nc-logo.png" s={70} dark />
          <div style={{maxWidth: 740, padding: '20px 26px', borderRadius: 30, borderBottomLeftRadius: 8, background: 'white', boxShadow: '0 16px 40px rgba(0,0,0,0.18)'}}>
            <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 32, color: INK, lineHeight: 1.3}}>Namaste! Touch and Glow mein swagat hai. Appointment book karein ya services dekhein?</div>
            <div style={{display: 'flex', gap: 10, marginTop: 14}}>
              {['Book slot', 'Services'].map((l, i) => (
                <span key={l} style={{fontFamily: SANS, fontWeight: 700, fontSize: 26, color: WA_D, padding: '10px 20px', borderRadius: 999, background: '#EAF8F0', opacity: pt(t, W(93) + i * 0.12, W(93) + 0.3 + i * 0.12)}}>{l}</span>
              ))}
            </div>
          </div>
        </div>
      )}
      <div style={{alignSelf: 'center', marginTop: 10, display: 'flex', alignItems: 'center', gap: 12, padding: '12px 26px 12px 14px', borderRadius: 999, background: INK, opacity: r, transform: `scale(${lerp(0.7, 1, r)})`}}>
        <Ico n="robot" s={50} />
        <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 32, color: 'white'}}>Automatic reply</span>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ I: what changed
const GAINS = [
  {n: 'robot', l: 'Auto replies', at: () => 32.6},
  {n: 'card_index_dividers', l: 'Enquiries handled', at: () => W(97) - 0.1},
  {n: 'chart_decreasing', l: 'Manual effort', at: () => W(102) - 0.1},
];
const Gains: React.FC<{t: number}> = ({t}) => {
  const a = 32.55, b = 37.4;
  if (t < a || t > b + 0.05) return null;
  const o = pt(t, b - 0.3, b, ease.in);
  const drop = pt(t, W(106) - 0.1, W(106) + 0.8, ease.inOut);
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 150, display: 'flex', flexDirection: 'column', gap: 18, opacity: 1 - o, filter: `blur(${o * 8}px)`, perspective: 1200}}>
      {GAINS.map((g, i) => {
        const p = pt(t, g.at(), g.at() + 0.6);
        const last = i === 2;
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 24, padding: '16px 30px 16px 16px', borderRadius: 34, ...lightGlass, opacity: m1(p * 2), transform: `rotateX(${(1 - p) * -80}deg) translateY(${(1 - p) * -30}px)`, transformOrigin: '50% 0'}}>
            <div style={{width: 120, height: 120, borderRadius: 28, background: 'linear-gradient(135deg, #EAF8F0, #D7F3E3)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Ico n={g.n} s={88} style={{transform: `scale(${0.5 + 0.5 * p}) rotate(${(1 - p) * -30}deg)`}} />
            </div>
            <div style={{flex: 1, fontFamily: SANS, fontWeight: 800, fontSize: 50, letterSpacing: '-0.025em', color: INK}}>{g.l}</div>
            {last ? (
              <div style={{display: 'flex', alignItems: 'flex-end', gap: 8, height: 90}}>
                {[1, 0.85, 0.7, 0.5, 0.32].map((h, k) => (
                  <div key={k} style={{width: 22, borderRadius: 6, height: 90 * lerp(1, h, drop), background: k === 4 ? WA : 'rgba(16,17,20,0.25)'}} />
                ))}
              </div>
            ) : (
              <Ico n="check_mark_button" s={74} style={{transform: `scale(${pt(t, g.at() + 0.2, g.at() + 0.6)})`}} />
            )}
          </div>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ J/K: verdict (type behind him), thank you
const OverallBack: React.FC<{t: number}> = ({t}) => {
  const a = W(109) - 0.1, b = 41.5;
  if (t < a || t > b + 0.05) return null;
  const o = pt(t, b - 0.3, b, ease.in);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', opacity: 1 - o, transform: `scale(${1 + 0.05 * pt(t, a, b, (x) => x)})`}}>
      <Rise t={t} at={a} text="OVERALL" stagger={0.05} style={{fontFamily: ANTON, fontSize: 290, lineHeight: 1.05, color: INK}} />
    </div>
  );
};
const OverallFront: React.FC<{t: number}> = ({t}) => {
  const a = W(110) - 0.1, b = 41.5;
  if (t < a || t > b + 0.05) return null;
  return (
    <>
      {[0, 1, 2, 3, 4].map((i) => {
        const ang = (-60 + i * 30) * Math.PI / 180;
        return <Pop key={i} t={t} at={a + i * 0.1} out={b} n="glowing_star" s={96} x={540 + Math.sin(ang) * 330} y={480 - Math.cos(ang) * 150} />;
      })}
      <div style={{position: 'absolute', left: 0, right: 0, top: 260, textAlign: 'center', ...enter(t, W(115) - 0.1, b, 20)}}>
        <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 34, color: INK, padding: '10px 24px', borderRadius: 999, ...lightGlass}}>Salon ke daily operations</span>
      </div>
    </>
  );
};
const Verdict: React.FC<{t: number}> = ({t}) => {
  const a = W(120) - 0.1, b = SPEECH - 0.1;
  if (t < a || t > b + 0.05) return null;
  const p = pt(t, W(121) - 0.1, W(121) + 0.5);
  const u = pt(t, W(122) + 0.1, W(122) + 0.7, ease.inOut);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 190, display: 'flex', flexDirection: 'column', alignItems: 'center', ...enter(t, a, b)}}>
      <Pop t={t} at={W(121) - 0.15} out={b} n="hundred_points" s={150} x={540} y={60} />
      <div style={{marginTop: 150, position: 'relative', opacity: p, transform: `scale(${lerp(1.3, 1, p)})`}}>
        <div style={{fontFamily: ANTON, fontSize: 150, lineHeight: 0.95, color: INK, textAlign: 'center'}}>HELPFUL<br /><span style={{color: WA_D}}>SOLUTION</span></div>
        <div style={{position: 'absolute', left: 0, bottom: -18, height: 12, borderRadius: 6, width: `${u * 100}%`, background: WA}} />
      </div>
      <Pop t={t} at={W(125) - 0.1} out={b} n="folded_hands" s={150} x={850} y={600} rot={-8} />
    </div>
  );
};

// ------------------------------------------------------------------ L: end card
const EndCard: React.FC<{t: number}> = ({t}) => {
  const a = INSERTS[2][0];
  if (t < a) return null;
  const i = pt(t, a, a + 0.4);
  const lg = pt(t, a + 0.2, a + 1.0);
  const tx = pt(t, a + 0.5, a + 1.1);
  const cta = pt(t, a + 0.9, a + 1.5);
  const pulse = 1 + 0.04 * Math.max(0, Math.sin((t - a - 1.6) * 5)) * (t > a + 1.6 ? 1 : 0);
  return (
    <AbsoluteFill style={{opacity: m1(i * 1.5), transform: `scale(${lerp(0.9, 1, i)})`, filter: `blur(${(1 - i) * 10}px)`}}>
      <DarkStage t={t}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 540, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div style={{perspective: 900, opacity: m1(lg * 2)}}>
            <div style={{transform: `rotateY(${(1 - lg) * 200 + Math.sin(t * 1.2) * 8}deg) scale(${0.6 + 0.4 * lg})`}}><Tile logo="brand/nc-logo.png" s={230} dark /></div>
          </div>
          <div style={{marginTop: 40, fontFamily: SANS, fontWeight: 800, fontSize: 116, letterSpacing: '-0.045em', color: 'white', opacity: tx, transform: `translateY(${(1 - tx) * 24}px)`}}>Neura<span style={{color: WA}}>Chat</span></div>
          <div style={{marginTop: 6, display: 'flex', alignItems: 'center', gap: 14, opacity: tx}}>
            <Ico n="whatsapp-icon.svg" s={44} />
            <span style={{fontFamily: SANS, fontWeight: 500, fontSize: 38, color: 'rgba(255,255,255,0.72)'}}>WhatsApp automation for your business</span>
          </div>
          <div style={{marginTop: 90, display: 'flex', alignItems: 'center', gap: 18, padding: '24px 46px 24px 26px', borderRadius: 999, background: WA, boxShadow: '0 24px 70px rgba(37,211,102,0.45)', opacity: m1(cta * 1.5), transform: `translateY(${(1 - cta) * 40}px) scale(${lerp(0.85, 1, cta) * pulse})`}}>
            <Ico n="speech_balloon" s={66} />
            <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 50, color: '#06110D'}}>Comment “DEMO”</span>
          </div>
          <div style={{marginTop: 22, fontFamily: SANS, fontWeight: 500, fontSize: 32, color: 'rgba(255,255,255,0.6)', opacity: cta}}>and we’ll set it up for your business</div>
        </div>
      </DarkStage>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ captions: phrase at a time, a green bar glides under the spoken word
const CHUNKS: number[][] = (() => {
  const out: number[][] = [];
  let cur: number[] = [];
  let len = 0;
  WORDS.forEach((w, k) => {
    const gap = k > 0 ? w.s - WORDS[k - 1].e : 0;
    if (cur.length && (len + w.w.length > 18 || cur.length >= 4 || gap > 0.28)) {
      out.push(cur);
      cur = [];
      len = 0;
    }
    cur.push(k);
    len += w.w.length + 1;
    if (/[,.!?]$/.test(w.w) && len > 8) {
      out.push(cur);
      cur = [];
      len = 0;
    }
  });
  if (cur.length) out.push(cur);
  return out;
})();
const Captions: React.FC<{t: number}> = ({t}) => {
  if (inInsert(t) || t > SPEECH) return null;
  const ci = CHUNKS.findIndex((c, i) => {
    const s = WORDS[c[0]].s - 0.06;
    const nx = CHUNKS[i + 1];
    const e = nx ? Math.min(WORDS[nx[0]].s - 0.06, WORDS[c[c.length - 1]].e + 0.5) : WORDS[c[c.length - 1]].e + 0.4;
    return t >= s && t < e;
  });
  if (ci < 0) return null;
  const c = CHUNKS[ci];
  const s0 = WORDS[c[0]].s - 0.06;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1600, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '4px 2px'}}>
      {c.map((k, j) => {
        const w = WORDS[k];
        const p = pt(t, s0 + j * 0.035, s0 + j * 0.035 + 0.25);
        const on = t >= w.s - 0.03 && t < (WORDS[k + 1]?.s ?? w.e + 0.3) - 0.03;
        const hp = pt(t, w.s - 0.05, w.s + 0.08);
        return (
          <span key={k} style={{position: 'relative', display: 'inline-block', padding: '2px 10px', opacity: p, transform: `translateY(${(1 - p) * 18}px)`,
            fontFamily: SANS, fontWeight: 800, fontSize: 62, letterSpacing: '-0.02em', color: on ? '#06110D' : 'white', textShadow: on ? 'none' : '0 3px 16px rgba(0,0,0,0.55)'}}>
            {on && <span style={{position: 'absolute', inset: '6px 0 4px', borderRadius: 14, background: WA, transform: `scaleX(${lerp(0.6, 1, hp)})`}} />}
            <span style={{position: 'relative'}}>{w.w.replace(/[,.]$/, '')}</span>
          </span>
        );
      })}
    </div>
  );
};

const Grain: React.FC<{frame: number}> = ({frame}) => (
  <AbsoluteFill style={{opacity: 0.06, mixBlendMode: 'overlay', backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${frame % 8}'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`}} />
);

export const Film: React.FC<{withMusic?: boolean}> = ({withMusic = true}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const problem = pt(t, 20.0, 20.6) * (1 - pt(t, W(72) - 0.1, W(72) + 0.1));
  return (
    <AbsoluteFill style={{background: '#07110D', overflow: 'hidden'}}>
      <Footage t={t} problem={problem} />
      {/* behind him */}
      <HookBack t={t} />
      <TurnBack t={t} />
      <OverallBack t={t} />
      <Cutout t={t} frame={frame} />
      {/* in front */}
      <HookFront t={t} />
      <Integration t={t} />
      <Experience t={t} />
      <Categories t={t} />
      <Problem t={t} />
      <TurnFront t={t} />
      <AutoReply t={t} />
      <Gains t={t} />
      <OverallFront t={t} />
      <Verdict t={t} />
      <Captions t={t} />
      <PhoneInbox t={t} />
      <DashInsert t={t} />
      <EndCard t={t} />
      <Grain frame={frame} />
      <Audio src={staticFile('audio/voice.wav')} />
      {withMusic && <Audio src={staticFile('audio/score.wav')} volume={0.5} />}
    </AbsoluteFill>
  );
};
