import React from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Img, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {ease, lerp, pt, rand, win} from './anim';
import edit from './edit.json';

// NeuraChat client testimonial — Naman, owner of Touch and Glow Salon.
// One continuous take. The speaker morphs between full frame and a floating card;
// above him the story is told with real WhatsApp-style UI and the real NeuraChat dashboard.
const FPS = 30;
const SPEECH = edit.speech;
const WORDS = edit.words as {w: string; s: number; e: number; i: number}[];
const W = (i: number) => WORDS[i].s;
const E = (i: number) => WORDS[i].e;

const INK = '#150F26';
const MUTED = '#5E5873';
const GREEN = '#14B86A';
const WA = '#25D366';
const VIOLET = '#7C3AED';
const VIOLET_L = '#A78BFA';
const GOLD = '#F5B400';
const SANS = 'InterV, "Liberation Sans", sans-serif';
const SERIF = 'Instrument, Georgia, serif';

let loaded = false;
const loadFonts = () => {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  const h = delayRender('fonts');
  const fs = [
    new FontFace('InterV', `url(${staticFile('fonts/inter-var.woff2')}) format('woff2')`, {weight: '100 900'}),
    new FontFace('Instrument', `url(${staticFile('fonts/instrument-serif-latin-400-normal.woff2')}) format('woff2')`, {style: 'normal'}),
    new FontFace('Instrument', `url(${staticFile('fonts/instrument-serif-latin-400-italic.woff2')}) format('woff2')`, {style: 'italic'}),
  ];
  fs.forEach((f) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(f));
  Promise.all(fs.map((f) => f.load())).then(() => continueRender(h)).catch(() => continueRender(h));
};
loadFonts();

const m1 = (v: number) => Math.min(1, Math.max(0, v));

// ------------------------------------------------------------------ camera
// camera angle changes in the source and where his face sits in each
const SHOTS: [number, number, number][] = [
  [0, 625, 925], [4.3, 620, 725], [8.33, 580, 850], [10.77, 620, 760], [14.07, 470, 925], [18.47, 525, 915],
  [23.87, 680, 900], [26.63, 600, 980], [29.73, 620, 955], [32.5, 600, 880], [34.87, 600, 920], [37.43, 670, 955], [41.53, 725, 905],
];
const shotAt = (t: number) => {
  let k = 0;
  for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i][0] - 0.02) k = i;
  return k;
};

type Lay = {x: number; y: number; w: number; h: number; r: number; z: number; ax: number; ay: number};
const FULL: Lay = {x: 0, y: 0, w: 1080, h: 1920, r: 0, z: 1, ax: 540, ay: 860};
const CARD: Lay = {x: 70, y: 905, w: 940, h: 950, r: 54, z: 0.92, ax: 470, ay: 330};
const END: Lay = {x: 390, y: 330, w: 300, h: 300, r: 150, z: 0.62, ax: 150, ay: 150};
// [start of move, target]; each move takes 0.6 s
const MOVES: [number, Lay][] = [
  [0, FULL],
  [10.45, CARD],
  [19.75, FULL],
  [23.78, CARD],
  [32.45, FULL],
  [SPEECH - 0.1, END],
];
const MOVE = 0.6;
const layAt = (t: number): {l: Lay; moving: number} => {
  let cur = MOVES[0][1];
  let moving = 0;
  for (let i = 1; i < MOVES.length; i++) {
    const [at, to] = MOVES[i];
    if (t < at) break;
    const p = pt(t, at, at + MOVE, ease.inOut);
    moving = p > 0 && p < 1 ? Math.sin(p * Math.PI) : 0;
    const from = cur;
    cur = {x: lerp(from.x, to.x, p), y: lerp(from.y, to.y, p), w: lerp(from.w, to.w, p), h: lerp(from.h, to.h, p), r: lerp(from.r, to.r, p), z: lerp(from.z, to.z, p), ax: lerp(from.ax, to.ax, p), ay: lerp(from.ay, to.ay, p)};
  }
  return {l: cur, moving};
};

// punch-ins on the camera changes while he is full frame (alternating, like a two-camera shoot)
const punch = (t: number) => {
  const k = shotAt(t);
  const base = [1.0, 1.1, 1.0, 1.08, 1.0, 1.06, 1.0, 1.0, 1.0, 1.1, 1.0, 1.04, 1.12][k];
  const intro = t < 1.2 ? lerp(1.22, 1, pt(t, 0, 1.2, ease.out)) : 1;
  const drift = 1 + 0.025 * m1((t - SHOTS[k][0]) / 4);
  return base * drift * intro;
};

const Speaker: React.FC<{t: number}> = ({t}) => {
  const {l, moving} = layAt(t);
  const k = shotAt(t);
  const fullness = m1((l.w - CARD.w) / (FULL.w - CARD.w));
  const z = l.z * lerp(1, punch(t), fullness);
  const vw = 1080 * z, vh = 1920 * z;
  const [, fx, fy] = SHOTS[k];
  const left = Math.min(0, Math.max(l.w - vw, l.ax - fx * z));
  const top = Math.min(0, Math.max(l.h - vh, l.ay - fy * z));
  const endFade = 1 - pt(t, SPEECH + 0.9, SPEECH + 1.3);
  const problem = win(t, 20.1, 23.8, 0.4, 0.4);
  return (
    <div style={{position: 'absolute', left: l.x, top: l.y, width: l.w, height: l.h, borderRadius: l.r, overflow: 'hidden', opacity: endFade,
      boxShadow: fullness < 1 ? `0 50px 110px rgba(40,16,90,${0.28 * (1 - fullness)}), 0 0 0 ${3 * (1 - fullness)}px rgba(255,255,255,0.9)` : undefined,
      transform: `scale(${1 - 0.015 * moving})`}}>
      <OffthreadVideo muted src={staticFile('clips/main.mp4')}
        style={{position: 'absolute', left, top, width: vw, height: vh, filter: `saturate(${1.06 - 0.35 * problem}) contrast(1.04) brightness(${1.02 - 0.08 * problem})`}} />
      {/* grade: warm skin, gentle top fall-off so type above his head always reads */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.18) 22%, rgba(255,255,255,0) 36%)', opacity: fullness}} />
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(10,6,24,0.55) 0%, rgba(10,6,24,0.0) 30%)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 60% at 50% 45%, transparent 60%, rgba(20,10,40,0.28) 100%)'}} />
    </div>
  );
};

// ------------------------------------------------------------------ backdrop (visible when he is in the card)
const Backdrop: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: 'linear-gradient(170deg, #FBFAFF 0%, #F1ECFF 45%, #E9FBF1 100%)'}}>
    <div style={{position: 'absolute', left: -200 + Math.sin(t * 0.3) * 60, top: -260, width: 900, height: 900, borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,58,237,0.20), transparent 65%)'}} />
    <div style={{position: 'absolute', right: -260 + Math.cos(t * 0.25) * 60, top: 380, width: 900, height: 900, borderRadius: '50%', background: 'radial-gradient(circle, rgba(37,211,102,0.20), transparent 65%)'}} />
    <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(21,15,38,0.10) 1.4px, transparent 1.6px)', backgroundSize: '36px 36px', backgroundPosition: `0 ${(t * 8) % 36}px`, maskImage: 'linear-gradient(180deg, black 0%, black 40%, transparent 70%)', WebkitMaskImage: 'linear-gradient(180deg, black 0%, black 40%, transparent 70%)'}} />
  </AbsoluteFill>
);

// ------------------------------------------------------------------ shared pieces
const Icon: React.FC<{n: string; s: number; style?: React.CSSProperties}> = ({n, s, style}) => (
  <Img src={staticFile(n.endsWith('.svg') ? `icons/${n}` : `icons/${n}.png`)} style={{width: s, height: s, objectFit: 'contain', ...style}} />
);

const Star: React.FC<{s: number; p: number}> = ({s, p}) => (
  <svg width={s} height={s} viewBox="0 0 24 24" style={{transform: `scale(${0.4 + 0.6 * ease.out(m1(p))}) rotate(${(1 - m1(p)) * -40}deg)`, opacity: m1(p * 2)}}>
    <defs>
      <linearGradient id="sg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFD84D" /><stop offset="1" stopColor="#F59E0B" /></linearGradient>
    </defs>
    <path d="M12 2.2l2.95 6.2 6.8.8-5 4.7 1.3 6.7L12 17.3l-6.05 3.3 1.3-6.7-5-4.7 6.8-.8z" fill="url(#sg)" />
  </svg>
);
const Stars: React.FC<{t: number; at: number; s: number; gap?: number}> = ({t, at, s, gap = 8}) => (
  <div style={{display: 'flex', gap}}>{[0, 1, 2, 3, 4].map((i) => <Star key={i} s={s} p={pt(t, at + i * 0.09, at + i * 0.09 + 0.45)} />)}</div>
);

const Check: React.FC<{s: number; p: number; color?: string}> = ({s, p, color = GREEN}) => (
  <svg width={s} height={s} viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="19" fill={color} opacity={m1(p * 3)} transform={`scale(${0.6 + 0.4 * ease.out(m1(p * 2))})`} style={{transformOrigin: '20px 20px'}} />
    <path d="M11 20.5l6 6 12-13" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="30" strokeDashoffset={30 * (1 - m1((p - 0.3) / 0.7))} />
  </svg>
);

const Kicker: React.FC<{text: string; color?: string; p: number}> = ({text, color = VIOLET, p}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: 12, padding: '10px 22px', borderRadius: 999, background: 'rgba(255,255,255,0.85)', boxShadow: '0 8px 24px rgba(40,16,90,0.10)', opacity: m1(p * 1.4), transform: `translateY(${(1 - p) * 20}px)`}}>
    <div style={{width: 10, height: 10, borderRadius: 5, background: color, boxShadow: `0 0 12px ${color}`}} />
    <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 24, letterSpacing: '0.18em', color: INK}}>{text}</span>
  </div>
);

const glass: React.CSSProperties = {background: 'rgba(255,255,255,0.78)', backdropFilter: 'blur(22px) saturate(1.4)', WebkitBackdropFilter: 'blur(22px) saturate(1.4)', boxShadow: '0 30px 80px rgba(40,16,90,0.18), inset 0 0 0 1.5px rgba(255,255,255,0.9)'};

/** Rise in with a soft blur, fall away the same way. */
const rise = (t: number, a: number, b: number, dy = 40): React.CSSProperties => {
  const i = pt(t, a, a + 0.55);
  const o = pt(t, b - 0.35, b, ease.in);
  return {opacity: m1(i * 1.3) * (1 - o), transform: `translateY(${(1 - i) * dy - o * 20}px) scale(${lerp(0.96, 1, i)})`, filter: `blur(${(1 - i) * 10 + o * 8}px)`};
};

// ------------------------------------------------------------------ scene 1: hook + who he is
const Hook: React.FC<{t: number}> = ({t}) => {
  const a = 0.05, b = 4.15;
  if (t > b + 0.1) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 120, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
      <div style={rise(t, a, b)}><Kicker text="CLIENT REVIEW" color={WA} p={pt(t, a, a + 0.5)} /></div>
      <div style={{...rise(t, a + 0.15, b), marginTop: 6}}><Stars t={t} at={0.3} s={62} /></div>
      <div style={{...rise(t, a + 0.35, b), textAlign: 'center', lineHeight: 0.95}}>
        <div style={{fontFamily: SERIF, fontSize: 118, color: INK, letterSpacing: '-0.01em'}}>Real salon.</div>
        <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 118, color: VIOLET}}>Real results.</div>
      </div>
    </div>
  );
};

const NameTag: React.FC<{t: number}> = ({t}) => {
  const a = W(5) - 0.15, b = 4.2;
  const p = pt(t, a, a + 0.7);
  const o = pt(t, b - 0.35, b, ease.in);
  if (t < a || t > b) return null;
  const bar = pt(t, a + 0.1, a + 0.8);
  return (
    <div style={{position: 'absolute', left: 60, top: 1330, display: 'flex', alignItems: 'stretch', opacity: (1 - o), transform: `translateX(${(1 - p) * -60 - o * 30}px)`}}>
      <div style={{width: 8, borderRadius: 4, background: `linear-gradient(180deg, ${WA}, ${GREEN})`, transform: `scaleY(${bar})`, transformOrigin: 'top'}} />
      <div style={{...glass, marginLeft: 14, borderRadius: 26, padding: '20px 30px 22px', clipPath: `inset(0 ${(1 - p) * 100}% 0 0 round 26px)`, display: 'flex', alignItems: 'center', gap: 22}}>
        <div style={{width: 74, height: 74, borderRadius: 37, background: 'linear-gradient(135deg, #F4EEFF, #E6FAEF)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Icon n="scissors" s={46} /></div>
        <div>
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 50, color: INK, letterSpacing: '-0.02em', lineHeight: 1}}>Naman</div>
          <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 28, color: MUTED, marginTop: 8}}>Owner · Touch and Glow Salon</div>
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ scene 2: NeuraChat + WhatsApp automation
const Product: React.FC<{t: number}> = ({t}) => {
  const a = W(19) - 0.2, b = 10.45;
  if (t < a || t > b + 0.1) return null;
  const wa = pt(t, W(21) - 0.1, W(21) + 0.5);
  const auto = pt(t, W(22) - 0.05, W(22) + 0.5);
  const exp = pt(t, W(32) - 0.1, W(32) + 0.5);
  const sheen = ((t - a) * 0.5 % 1.4) * 100;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 110, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, ...rise(t, a, b, 60)}}>
      <div style={{...glass, borderRadius: 40, padding: '26px 44px 26px 30px', display: 'flex', alignItems: 'center', gap: 26, position: 'relative', overflow: 'hidden'}}>
        <Img src={staticFile('brand/nc-logo.png')} style={{width: 104, height: 104, borderRadius: 26}} />
        <div>
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 80, letterSpacing: '-0.035em', color: INK, lineHeight: 1}}>Neura<span style={{color: GREEN}}>Chat</span></div>
          <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 25, color: MUTED, letterSpacing: '0.12em', marginTop: 6}}>BUSINESS INBOX</div>
        </div>
        <div style={{position: 'absolute', inset: 0, background: `linear-gradient(110deg, transparent ${sheen - 25}%, rgba(255,255,255,0.7) ${sheen - 10}%, transparent ${sheen}%)`}} />
      </div>
      <div style={{display: 'flex', gap: 16, alignItems: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '14px 26px 14px 16px', borderRadius: 999, background: WA, boxShadow: '0 14px 34px rgba(37,211,102,0.35)', opacity: m1(wa * 1.5), transform: `translateY(${(1 - wa) * 30}px) scale(${lerp(0.8, 1, wa)})`}}>
          <div style={{width: 50, height: 50, borderRadius: 25, background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Icon n="whatsapp-icon.svg" s={36} /></div>
          <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 36, color: 'white'}}>WhatsApp</span>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '14px 26px', borderRadius: 999, background: INK, opacity: m1(auto * 1.5), transform: `translateY(${(1 - auto) * 30}px) scale(${lerp(0.8, 1, auto)})`}}>
          <Icon n="high_voltage" s={40} />
          <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 36, color: 'white'}}>Automation</span>
        </div>
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 18, marginTop: 4, padding: '14px 28px', borderRadius: 999, ...glass, opacity: m1(exp * 1.5), transform: `translateY(${(1 - exp) * 30}px)`}}>
        <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 30, color: INK}}>Experience</span>
        <Stars t={t} at={W(33) - 0.1} s={40} gap={4} />
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ scene 3: the daily enquiries inbox
const CHATS = [
  {n: 'Priya', c: '#F472B6', m: 'Kal 5 baje appointment mil sakta hai?', k: 0},
  {n: 'Rohit', c: '#60A5FA', m: 'Hair spa ka price kya hai?', k: 1},
  {n: 'Sneha', c: '#F59E0B', m: 'Sunday ko salon open hai?', k: 2},
  {n: 'Aman', c: '#34D399', m: 'Haircut ke liye slot free hai?', k: 0},
  {n: 'Neha', c: '#A78BFA', m: 'Bridal makeup ki details bhejo', k: 1},
  {n: 'Karan', c: '#F87171', m: 'Location share kar do please', k: 2},
  {n: 'Simran', c: '#22D3EE', m: 'Keratin mein kitna time lagta hai?', k: 1},
];
const CATS = [
  {label: 'Appointments', icon: 'calendar', at: () => W(47) - 0.1},
  {label: 'Services info', icon: 'sparkles', at: () => W(52) - 0.1},
  {label: 'General queries', icon: 'speech_balloon', at: () => W(58) - 0.1},
];
const ROW = 116;
const Inbox: React.FC<{t: number}> = ({t}) => {
  const a = 10.6, b = 19.9;
  if (t < a - 0.1 || t > b + 0.1) return null;
  const first = 10.95;
  const arrivals = CHATS.map((_, i) => first + i * 0.5 + (i > 3 ? 1.6 : 0));
  const n = arrivals.filter((x) => t >= x).length;
  let cat = -1;
  CATS.forEach((c, i) => {
    if (t >= c.at()) cat = i;
  });
  const unread = Math.round(arrivals.reduce((s, x) => s + m1((t - x) / 0.3), 0) * 3 + Math.max(0, t - W(46)) * 2.2);
  const box = rise(t, a, b, 50);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 70, ...box}}>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        <div>
          <Kicker text="DAILY ENQUIRIES" color={WA} p={pt(t, a, a + 0.5)} />
          <div style={{fontFamily: SERIF, fontSize: 84, color: INK, lineHeight: 1, marginTop: 14}}>Messages, <span style={{fontStyle: 'italic', color: VIOLET}}>all day.</span></div>
        </div>
        <div style={{width: 128, height: 128, borderRadius: 64, background: WA, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', boxShadow: '0 16px 40px rgba(37,211,102,0.4)', transform: `scale(${1 + 0.08 * Math.max(0, Math.sin((t - first) * 9)) * (n < CHATS.length ? 1 : 0)})`}}>
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 50, color: 'white', lineHeight: 1}}>{unread}</div>
          <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 18, color: 'white', opacity: 0.9}}>unread</div>
        </div>
      </div>
      {/* category chips */}
      <div style={{display: 'flex', gap: 12, marginTop: 22}}>
        {CATS.map((c, i) => {
          const p = pt(t, c.at() - 0.1, c.at() + 0.4);
          const on = cat === i;
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 10, padding: '12px 20px', borderRadius: 999, background: on ? INK : 'rgba(255,255,255,0.85)', boxShadow: on ? '0 12px 30px rgba(21,15,38,0.3)' : '0 6px 18px rgba(40,16,90,0.08)', opacity: 0.35 + 0.65 * m1(p * 1.5), transform: `scale(${on ? 1 + 0.06 * (1 - pt(t, c.at() + 0.15, c.at() + 0.6)) : 0.96})`}}>
              <Icon n={c.icon} s={34} />
              <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 28, color: on ? 'white' : INK}}>{c.label}</span>
            </div>
          );
        })}
      </div>
      {/* chat list: newest on top, older ones pushed down */}
      <div style={{position: 'relative', marginTop: 22, height: ROW * 4 + 10, borderRadius: 34, background: 'white', boxShadow: '0 30px 70px rgba(40,16,90,0.14)', overflow: 'hidden'}}>
        {CHATS.map((c, i) => {
          if (t < arrivals[i]) return null;
          const p = pt(t, arrivals[i], arrivals[i] + 0.5);
          // position: count how many newer messages have arrived after this one
          const above = arrivals.reduce((s, x, j) => (j > i ? s + pt(t, x, x + 0.5, ease.inOut) : s), 0);
          const y = above * ROW - (1 - p) * ROW * 0.6;
          const hi = cat >= 0 && c.k === cat;
          return (
            <div key={i} style={{position: 'absolute', left: 0, right: 0, top: y + 5, height: ROW, display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px', opacity: m1(p * 1.6), background: hi ? 'rgba(37,211,102,0.10)' : 'transparent', borderLeft: `6px solid ${hi ? WA : 'transparent'}`}}>
              <div style={{width: 76, height: 76, borderRadius: 38, background: c.c, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 34, color: 'white', flexShrink: 0}}>{c.n[0]}</div>
              <div style={{flex: 1, minWidth: 0, borderBottom: '1.5px solid #EEF0F2', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
                <div style={{display: 'flex', justifyContent: 'space-between'}}>
                  <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 32, color: INK}}>{c.n}</span>
                  <span style={{fontFamily: SANS, fontWeight: 600, fontSize: 22, color: GREEN}}>now</span>
                </div>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6}}>
                  <span style={{fontFamily: SANS, fontWeight: 500, fontSize: 27, color: MUTED, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{c.m}</span>
                  <span style={{minWidth: 36, height: 36, borderRadius: 18, background: WA, color: 'white', fontFamily: SANS, fontWeight: 800, fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', marginLeft: 12}}>{1 + (i % 3)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ scene 4: the problem — doing it all by hand
const NOTES = ['Appointment chahiye kal?', 'Price list bhejo', 'Are you open today?', 'Hair colour kitne ka hai?', 'Slot available hai?', 'Reply please!!', 'Facial ka rate?', 'Kab tak open ho?'];
const Problem: React.FC<{t: number}> = ({t}) => {
  const a = 19.95, b = 23.85;
  if (t < a || t > b + 0.1) return null;
  const tc = pt(t, W(68) - 0.15, W(68) + 0.4);
  const out = pt(t, b - 0.35, b, ease.in);
  return (
    <AbsoluteFill style={{opacity: 1 - out}}>
      {NOTES.map((m, i) => {
        const at = W(60) + i * 0.24;
        const p = pt(t, at, at + 0.45);
        if (t < at) return null;
        const x = 70 + rand(i + 3) * 300;
        const y = 120 + i * 62 + rand(i + 9) * 20;
        const rot = (rand(i + 1) - 0.5) * 8;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, width: 640, display: 'flex', alignItems: 'center', gap: 18, padding: '18px 22px', borderRadius: 26, background: 'rgba(255,255,255,0.92)', boxShadow: '0 16px 40px rgba(20,10,40,0.18)', transform: `translateY(${(1 - p) * -50}px) rotate(${rot}deg) scale(${1 - 0.1 * tc})`, opacity: m1(p * 2) * (1 - 0.65 * tc), filter: `blur(${tc * 5}px)`}}>
            <div style={{width: 54, height: 54, borderRadius: 14, background: WA, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Icon n="whatsapp-icon.svg" s={34} style={{filter: 'brightness(10)'}} /></div>
            <div style={{flex: 1}}>
              <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 24, color: INK}}>WhatsApp · Customer {i + 1}</div>
              <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 26, color: MUTED}}>{m}</div>
            </div>
          </div>
        );
      })}
      {/* manually */}
      <div style={{position: 'absolute', right: 70, top: 120, ...rise(t, W(64) - 0.1, W(68) - 0.1, 30)}}>
        <div style={{padding: '14px 26px', borderRadius: 999, background: INK, fontFamily: SANS, fontWeight: 800, fontSize: 34, color: 'white', display: 'flex', alignItems: 'center', gap: 12}}>
          <Icon n="card_index_dividers" s={38} /> Manually
        </div>
      </div>
      {/* time-consuming */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 210, display: 'flex', justifyContent: 'center', opacity: m1(tc * 1.4), transform: `scale(${lerp(0.85, 1, tc)})`}}>
        <div style={{...glass, borderRadius: 44, padding: '34px 54px', display: 'flex', alignItems: 'center', gap: 30}}>
          <div style={{transform: `rotate(${Math.floor((t - W(68)) * 2) * 180 + pt((t - W(68)) * 2 % 1, 0, 0.4) * 180}deg)`}}><Icon n="hourglass_not_done" s={120} /></div>
          <div>
            <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 26, letterSpacing: '0.16em', color: '#DC2626'}}>EVERY. SINGLE. DAY.</div>
            <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 104, color: INK, lineHeight: 0.95}}>Time-consuming</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ scene 5: NeuraChat in place — the real dashboard
const Dashboard: React.FC<{t: number}> = ({t}) => {
  const a = 23.85, b = 29.75;
  if (t < a - 0.1 || t > b + 0.1) return null;
  const p = pt(t, W(74) - 0.2, W(74) + 1.0);
  const out = pt(t, b - 0.35, b, ease.in);
  const ring = pt(t, W(80) - 0.3, W(80) + 0.4);
  const sm = pt(t, W(82) - 0.1, W(82) + 0.45);
  const og = pt(t, W(84) - 0.1, W(84) + 0.45);
  const DW = 900, DH = Math.round(DW * 1021 / 1650);
  const s = DW / 1650;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 60, opacity: 1 - out, transform: `translateY(${-out * 30}px)`, filter: `blur(${out * 8}px)`}}>
      <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, ...rise(t, a, b + 1)}}>
        <Img src={staticFile('brand/nc-logo.png')} style={{width: 70, height: 70, borderRadius: 18}} />
        <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 58, letterSpacing: '-0.03em', color: INK}}>Neura<span style={{color: GREEN}}>Chat</span></span>
        <span style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 58, color: MUTED}}>implemented</span>
      </div>
      <div style={{position: 'relative', margin: '28px auto 0', width: DW, perspective: 1600}}>
        <div style={{transform: `rotateX(${lerp(18, 4, p)}deg) rotateY(${lerp(-14, 0, p) + Math.sin(t * 0.6) * 1.2}deg) translateY(${(1 - p) * 120}px) scale(${lerp(0.88, 1, p)})`, opacity: m1(p * 2), transformOrigin: '50% 100%', borderRadius: 26, overflow: 'hidden', background: 'white', boxShadow: '0 50px 110px rgba(40,16,90,0.28), 0 0 0 1.5px rgba(21,15,38,0.06)'}}>
          {/* browser chrome */}
          <div style={{height: 46, background: '#F3F2F7', display: 'flex', alignItems: 'center', gap: 9, padding: '0 18px'}}>
            {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => <div key={c} style={{width: 14, height: 14, borderRadius: 7, background: c}} />)}
            <div style={{marginLeft: 18, flex: 1, height: 28, borderRadius: 8, background: 'white', fontFamily: SANS, fontSize: 17, color: MUTED, display: 'flex', alignItems: 'center', paddingLeft: 14}}>NeuraChat · Chatbots</div>
          </div>
          <div style={{position: 'relative', width: DW, height: DH, transformOrigin: `${10 * s}px ${570 * s}px`, transform: `scale(${lerp(1, 1.6, pt(t, W(78) - 0.2, W(80) + 0.2, ease.inOut))})`}}>
            <Img src={staticFile('brand/dash.png')} style={{width: DW, height: DH, display: 'block'}} />
            {/* the salon bot lights up */}
            <div style={{position: 'absolute', left: 22 * s, top: 500 * s, width: 1606 * s, height: 140 * s, borderRadius: 14, boxShadow: `0 0 0 ${4 * ring}px ${GREEN}, 0 0 ${40 * ring}px rgba(20,184,106,0.5)`, background: `rgba(20,184,106,${0.06 * ring})`}} />
            <div style={{position: 'absolute', left: 0, top: 0, width: DW, height: DH, background: `linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,${0.5 * ring}) 0%)`, maskImage: `linear-gradient(180deg, black ${(500 * s / DH) * 100}%, transparent ${(500 * s / DH) * 100}%, transparent ${((640 * s) / DH) * 100}%, black ${((640 * s) / DH) * 100}%)`, WebkitMaskImage: `linear-gradient(180deg, black ${(500 * s / DH) * 100}%, transparent ${(500 * s / DH) * 100}%, transparent ${((640 * s) / DH) * 100}%, black ${((640 * s) / DH) * 100}%)`}} />
          </div>
        </div>
        {/* result chips */}
        <div style={{position: 'absolute', left: 0, right: 0, bottom: -44, display: 'flex', justifyContent: 'center', gap: 18}}>
          {[{l: 'Smooth', p: sm}, {l: 'Organised', p: og}].map(({l, p: q}) => (
            <div key={l} style={{display: 'flex', alignItems: 'center', gap: 14, padding: '14px 30px 14px 16px', borderRadius: 999, background: INK, boxShadow: '0 18px 40px rgba(21,15,38,0.35)', opacity: m1(q * 1.5), transform: `translateY(${(1 - q) * 40}px) scale(${lerp(0.8, 1, q)})`}}>
              <Check s={50} p={q} />
              <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 40, color: 'white'}}>{l}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ scene 6: automatic reply, live
const Bubble: React.FC<{me?: boolean; p: number; children: React.ReactNode; w?: number}> = ({me, p, children, w}) => (
  <div style={{alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: w ?? 680, padding: '18px 24px 20px', borderRadius: 26, borderTopRightRadius: me ? 8 : 26, borderTopLeftRadius: me ? 26 : 8, background: me ? '#D9FDD3' : 'white', boxShadow: '0 4px 10px rgba(0,0,0,0.06)', opacity: m1(p * 2), transform: `translateY(${(1 - p) * 30}px) scale(${lerp(0.9, 1, p)})`, transformOrigin: me ? '100% 0' : '0 0'}}>{children}</div>
);
const AutoReply: React.FC<{t: number}> = ({t}) => {
  const a = 29.6, b = 32.55;
  if (t < a - 0.1 || t > b + 0.1) return null;
  const q = pt(t, a + 0.05, a + 0.5);
  const typing = t > W(89) && t < W(91) - 0.05;
  const r = pt(t, W(91) - 0.05, W(91) + 0.45);
  const btn = (i: number) => pt(t, W(93) - 0.1 + i * 0.12, W(93) + 0.35 + i * 0.12);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 60, ...rise(t, a, b, 50)}}>
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18}}>
        <Kicker text="AUTOMATIC REPLIES" color={WA} p={pt(t, a, a + 0.5)} />
        <div style={{display: 'flex', alignItems: 'center', gap: 10, padding: '10px 20px', borderRadius: 999, background: INK, opacity: m1(r * 1.5)}}>
          <Icon n="high_voltage" s={30} />
          <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 26, color: 'white'}}>Replied in 2 sec</span>
        </div>
      </div>
      <div style={{borderRadius: 36, overflow: 'hidden', boxShadow: '0 30px 70px rgba(40,16,90,0.18)'}}>
        <div style={{height: 104, background: '#F7F7F7', display: 'flex', alignItems: 'center', gap: 18, padding: '0 26px', borderBottom: '1px solid #E5E5E5'}}>
          <div style={{width: 66, height: 66, borderRadius: 33, background: 'linear-gradient(135deg, #F9A8D4, #C084FC)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Icon n="scissors" s={40} /></div>
          <div>
            <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 32, color: INK}}>Touch and Glow Salon</div>
            <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 22, color: typing ? GREEN : MUTED}}>{typing ? 'typing…' : 'online'}</div>
          </div>
        </div>
        <div style={{height: 520, background: '#EFE7DD', padding: '26px 26px', display: 'flex', flexDirection: 'column', gap: 16}}>
          <Bubble me p={q}><span style={{fontFamily: SANS, fontSize: 31, color: INK}}>Hi! Hair spa ke baare mein info chahiye</span></Bubble>
          {typing && (
            <div style={{alignSelf: 'flex-start', padding: '20px 26px', borderRadius: 26, borderTopLeftRadius: 8, background: 'white', display: 'flex', gap: 8}}>
              {[0, 1, 2].map((i) => <div key={i} style={{width: 14, height: 14, borderRadius: 7, background: '#9CA3AF', transform: `translateY(${Math.sin(t * 12 - i) * 5}px)`}} />)}
            </div>
          )}
          {t >= W(91) - 0.05 && (
            <Bubble p={r} w={760}>
              <div style={{fontFamily: SANS, fontSize: 31, color: INK, lineHeight: 1.3}}>Namaste! 👋 Touch and Glow mein aapka swagat hai. Aap kya karna chahenge?</div>
              <div style={{display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, justifyContent: 'flex-end'}}>
                <span style={{fontFamily: SANS, fontSize: 19, color: MUTED}}>Auto-reply · NeuraChat</span>
              </div>
            </Bubble>
          )}
          <div style={{display: 'flex', flexDirection: 'column', gap: 10, width: 760}}>
            {['📅  Book Appointment', '✨  Services & Prices', '📍  Location & Timings'].map((l, i) => (
              <div key={l} style={{padding: '16px 0', borderRadius: 20, background: 'white', textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 29, color: '#0A8F5A', opacity: m1(btn(i) * 2), transform: `translateY(${(1 - btn(i)) * 20}px)`}}>{l}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ scene 7: what changed
const GAINS = [
  {l: 'Automatic replies', sub: '24×7 on WhatsApp', at: () => 32.75, icon: 'robot'},
  {l: 'Enquiries handled', sub: 'efficiently, every time', at: () => W(97) - 0.1, icon: 'card_index_dividers'},
  {l: 'Manual effort', sub: 'kaafi reduce', at: () => W(102) - 0.1, icon: 'stopwatch', down: true},
];
const Gains: React.FC<{t: number}> = ({t}) => {
  const a = 32.6, b = 37.55;
  if (t < a || t > b + 0.1) return null;
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: 110, ...rise(t, a, b, 60)}}>
      <div style={{...glass, borderRadius: 44, padding: '30px 36px 18px'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 10}}>
          <Img src={staticFile('brand/nc-logo.png')} style={{width: 46, height: 46, borderRadius: 12}} />
          <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 26, letterSpacing: '0.16em', color: MUTED}}>AFTER NEURACHAT</span>
        </div>
        {GAINS.map((g, i) => {
          const p = pt(t, g.at(), g.at() + 0.6);
          const bar = pt(t, W(106) - 0.1, W(106) + 0.7, ease.inOut);
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 24, padding: '20px 0', borderTop: i ? '1.5px solid rgba(21,15,38,0.08)' : undefined, opacity: m1(p * 1.6), transform: `translateX(${(1 - p) * 50}px)`}}>
              <div style={{width: 84, height: 84, borderRadius: 24, background: 'linear-gradient(135deg, #F4EEFF, #E6FAEF)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Icon n={g.icon} s={54} /></div>
              <div style={{flex: 1}}>
                <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 44, color: INK, letterSpacing: '-0.02em'}}>{g.l}</div>
                {g.down ? (
                  <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 8}}>
                    <div style={{width: 300, height: 14, borderRadius: 7, background: 'rgba(21,15,38,0.08)', overflow: 'hidden'}}>
                      <div style={{width: `${lerp(100, 28, bar)}%`, height: '100%', borderRadius: 7, background: `linear-gradient(90deg, ${GREEN}, ${WA})`}} />
                    </div>
                    <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 26, color: GREEN}}>{g.sub}</span>
                  </div>
                ) : (
                  <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 34, color: MUTED}}>{g.sub}</div>
                )}
              </div>
              {g.down ? (
                <div style={{width: 64, height: 64, borderRadius: 32, background: GREEN, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: m1(bar * 2), transform: `scale(${lerp(0.5, 1, bar)})`}}>
                  <svg width="34" height="34" viewBox="0 0 24 24"><path d="M12 4v15M5 12l7 7 7-7" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </div>
              ) : (
                <Check s={64} p={pt(t, g.at() + 0.15, g.at() + 0.75)} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ scene 8: the verdict
const Verdict: React.FC<{t: number}> = ({t}) => {
  const a = W(109) - 0.1, b = SPEECH + 0.1;
  if (t < a || t > b + 0.1) return null;
  const l1 = pt(t, W(114) - 0.1, W(114) + 0.5);
  const l2 = pt(t, W(121) - 0.1, W(121) + 0.6);
  const sig = pt(t, W(124) - 0.1, W(124) + 0.5);
  const under = pt(t, W(122) + 0.1, W(122) + 0.9, ease.inOut);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 100, display: 'flex', flexDirection: 'column', alignItems: 'center', ...rise(t, a, b, 40)}}>
      <Kicker text="OVERALL" color={GOLD} p={pt(t, a, a + 0.5)} />
      <div style={{marginTop: 20}}><Stars t={t} at={W(110)} s={70} /></div>
      <div style={{marginTop: 18, textAlign: 'center', lineHeight: 1}}>
        <div style={{fontFamily: SERIF, fontSize: 74, color: INK, opacity: m1(l1 * 1.5), transform: `translateY(${(1 - l1) * 24}px)`, filter: `blur(${(1 - l1) * 8}px)`}}>“Salon ke daily operations ke liye</div>
        <div style={{position: 'relative', display: 'inline-block', fontFamily: SERIF, fontStyle: 'italic', fontSize: 112, color: VIOLET, marginTop: 6, opacity: m1(l2 * 1.5), transform: `translateY(${(1 - l2) * 24}px)`, filter: `blur(${(1 - l2) * 8}px)`}}>
          ek helpful solution.”
          <svg style={{position: 'absolute', left: 0, bottom: -16, width: '100%', height: 30}} viewBox="0 0 400 30" preserveAspectRatio="none">
            <path d="M5 20 C 100 6, 260 6, 395 16" stroke={WA} strokeWidth="6" fill="none" strokeLinecap="round" strokeDasharray="420" strokeDashoffset={420 * (1 - under)} />
          </svg>
        </div>
      </div>
      <div style={{marginTop: 34, fontFamily: SANS, fontWeight: 600, fontSize: 30, color: INK, opacity: sig, transform: `translateY(${(1 - sig) * 16}px)`, padding: '10px 24px', borderRadius: 999, background: 'rgba(255,255,255,0.8)'}}>— Naman, Owner · Touch and Glow Salon</div>
    </div>
  );
};

// ------------------------------------------------------------------ end card
const EndCard: React.FC<{t: number}> = ({t}) => {
  const a = SPEECH - 0.1;
  if (t < a) return null;
  const bg = pt(t, a, a + 0.7, ease.inOut);
  const logo = pt(t, a + 0.35, a + 1.0);
  const tag = pt(t, a + 0.6, a + 1.2);
  const cta = pt(t, a + 0.9, a + 1.5);
  const pulse = 1 + 0.035 * Math.max(0, Math.sin((t - a - 1.6) * 5)) * (t > a + 1.6 ? 1 : 0);
  return (
    <AbsoluteFill style={{opacity: bg}}>
      <Backdrop t={t} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 690, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 26, opacity: m1(logo * 1.5), transform: `translateY(${(1 - logo) * 40}px) scale(${lerp(0.9, 1, logo)})`}}>
          <Img src={staticFile('brand/nc-logo.png')} style={{width: 130, height: 130, borderRadius: 32, boxShadow: '0 20px 50px rgba(21,15,38,0.25)'}} />
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 120, letterSpacing: '-0.04em', color: INK}}>Neura<span style={{color: GREEN}}>Chat</span></div>
        </div>
        <div style={{marginTop: 26, textAlign: 'center', opacity: tag, transform: `translateY(${(1 - tag) * 30}px)`}}>
          <div style={{fontFamily: SERIF, fontSize: 64, color: INK, lineHeight: 1.05}}>WhatsApp automation</div>
          <div style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 64, color: VIOLET, lineHeight: 1.05}}>for salons &amp; local businesses</div>
        </div>
        <div style={{marginTop: 60, display: 'flex', alignItems: 'center', gap: 18, padding: '24px 44px 24px 26px', borderRadius: 999, background: WA, boxShadow: '0 24px 60px rgba(37,211,102,0.45)', opacity: m1(cta * 1.5), transform: `translateY(${(1 - cta) * 40}px) scale(${lerp(0.85, 1, cta) * pulse})`}}>
          <div style={{width: 74, height: 74, borderRadius: 37, background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Icon n="whatsapp-icon.svg" s={50} /></div>
          <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 48, color: 'white'}}>Comment “DEMO”</span>
        </div>
        <div style={{marginTop: 22, fontFamily: SANS, fontWeight: 600, fontSize: 32, color: MUTED, opacity: cta}}>for a free demo for your business</div>
        <div style={{marginTop: 90, display: 'flex', alignItems: 'center', gap: 18, padding: '16px 30px', borderRadius: 999, ...glass, opacity: pt(t, a + 1.2, a + 1.8)}}>
          <Stars t={t} at={a + 1.2} s={36} gap={4} />
          <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 28, color: INK}}>Loved by Touch and Glow Salon</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ captions
// one phrase at a time, the spoken word lit; keywords set in serif italic
const KEY = new Set(['NeuraChat', 'WhatsApp', 'automation', 'experience', 'enquiries', 'appointments', 'services', 'manually', 'time-consuming', 'smooth', 'organised', 'automatic', 'replies', 'efficiently', 'reduce', 'helpful', 'solution', 'Naman', 'Touch', 'Glow', 'Salon']);
const clean = (w: string) => w.replace(/[^\w-]/g, '');
const CHUNKS: number[][] = (() => {
  const out: number[][] = [];
  let cur: number[] = [];
  let len = 0;
  WORDS.forEach((w, k) => {
    const gap = k > 0 ? w.s - WORDS[k - 1].e : 0;
    if (cur.length && (len + w.w.length > 20 || cur.length >= 4 || gap > 0.28)) {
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
  if (t > SPEECH - 0.05) return null;
  const ci = CHUNKS.findIndex((c, i) => {
    const s = WORDS[c[0]].s - 0.08;
    const nx = CHUNKS[i + 1];
    const e = nx ? Math.min(WORDS[nx[0]].s - 0.08, WORDS[c[c.length - 1]].e + 0.6) : WORDS[c[c.length - 1]].e + 0.5;
    return t >= s && t < e;
  });
  if (ci < 0) return null;
  const c = CHUNKS[ci];
  const s0 = WORDS[c[0]].s - 0.08;
  const {l} = layAt(t);
  const fullness = m1((l.w - CARD.w) / (FULL.w - CARD.w));
  const y = lerp(CARD.y + CARD.h - 190, 1560, fullness);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: y, display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 20px', alignItems: 'baseline'}}>
      {c.map((k, j) => {
        const w = WORDS[k];
        const p = pt(t, s0 + j * 0.04, s0 + j * 0.04 + 0.35);
        const on = t >= w.s - 0.04;
        const key = KEY.has(clean(w.w));
        const active = t >= w.s - 0.04 && t < w.e + 0.05;
        return (
          <span key={k} style={{position: 'relative', display: 'inline-block', opacity: m1(p * 1.4) * (on ? 1 : 0.55), transform: `translateY(${(1 - p) * 26}px) scale(${active ? 1.06 : 1})`, filter: `blur(${(1 - p) * 6}px)`,
            fontFamily: key ? SERIF : SANS, fontStyle: key ? 'italic' : 'normal', fontWeight: key ? 400 : 800, fontSize: key ? 84 : 62, letterSpacing: key ? '0' : '-0.02em', lineHeight: 1.15,
            color: key && on ? '#7CF2B0' : 'white', textShadow: '0 4px 22px rgba(0,0,0,0.55), 0 1px 3px rgba(0,0,0,0.5)'}}>
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

// ------------------------------------------------------------------ transitions: a light sweep on the big changes
const Sweep: React.FC<{t: number}> = ({t}) => {
  const hits = [10.45, 19.75, 23.78, 32.45];
  return (
    <>
      {hits.map((h) => {
        const p = pt(t, h - 0.05, h + 0.55, ease.inOut);
        if (p <= 0 || p >= 1) return null;
        return <div key={h} style={{position: 'absolute', left: lerp(-700, 1300, p), top: -400, width: 380, height: 2800, transform: 'rotate(16deg)', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.55), rgba(167,139,250,0.35), transparent)', filter: 'blur(10px)'}} />;
      })}
    </>
  );
};

const Grain: React.FC<{frame: number}> = ({frame}) => (
  <AbsoluteFill style={{opacity: 0.06, mixBlendMode: 'overlay', backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${frame % 8}'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`}} />
);

export const Film: React.FC<{withMusic?: boolean}> = ({withMusic = true}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <AbsoluteFill style={{background: '#F4F1FB', overflow: 'hidden'}}>
      <Backdrop t={t} />
      <Speaker t={t} />
      <Hook t={t} />
      <NameTag t={t} />
      <Product t={t} />
      <Inbox t={t} />
      <Problem t={t} />
      <Dashboard t={t} />
      <AutoReply t={t} />
      <Gains t={t} />
      <Verdict t={t} />
      <Captions t={t} />
      <EndCard t={t} />
      <Sweep t={t} />
      <Grain frame={frame} />
      <Audio src={staticFile('audio/voice.wav')} />
      {withMusic && <Audio src={staticFile('audio/score.wav')} volume={0.5} />}
    </AbsoluteFill>
  );
};
