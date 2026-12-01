import React from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Img, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {ease, lerp, pt} from './anim';
import edit from './edit.json';

// NeuraChat client testimonial — Naman, owner of Touch and Glow Salon.
// Brand-film treatment: he carries the piece, full frame, graded like a documentary.
// Restrained editorial type above his head, the one real product screen, plain captions.
const FPS = 30;
const SPEECH = edit.speech;
const WORDS = edit.words as {w: string; s: number; e: number; i: number}[];
const W = (i: number) => WORDS[i].s;

const INK = '#16151A';
const GREY = 'rgba(22,21,26,0.55)';
const GREEN = '#1DAA61';
const SANS = 'InterV, "Liberation Sans", sans-serif';

let loaded = false;
const loadFonts = () => {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  const h = delayRender('fonts');
  const f = new FontFace('InterV', `url(${staticFile('fonts/inter-var.woff2')}) format('woff2')`, {weight: '100 900'});
  (document.fonts as unknown as {add: (f: FontFace) => void}).add(f);
  f.load().then(() => continueRender(h)).catch(() => continueRender(h));
};
loadFonts();

const m1 = (v: number) => Math.min(1, Math.max(0, v));

// camera changes in the source and where his face sits in each
const SHOTS: [number, number, number][] = [
  [0, 625, 925], [4.3, 620, 725], [8.33, 580, 850], [10.77, 620, 760], [14.07, 470, 925], [18.47, 525, 915],
  [23.87, 680, 900], [26.63, 600, 980], [29.73, 620, 955], [32.5, 600, 880], [34.87, 600, 920], [37.43, 670, 955], [41.53, 725, 905],
];
const shotAt = (t: number) => {
  let k = 0;
  for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i][0] - 0.02) k = i;
  return k;
};
// wide / tight alternation, like a two-camera interview
const ZOOM = [1.0, 1.12, 1.0, 1.1, 1.0, 1.08, 1.0, 1.12, 1.0, 1.1, 1.0, 1.06, 1.14];

const Speaker: React.FC<{t: number}> = ({t}) => {
  const k = shotAt(t);
  const [t0, fx, fy] = SHOTS[k];
  const z = ZOOM[k] * (1 + 0.02 * m1((t - t0) / 4)); // slow, almost invisible push
  const vw = 1080 * z, vh = 1920 * z;
  const left = Math.min(0, Math.max(1080 - vw, 540 - fx * z));
  const top = Math.min(0, Math.max(1920 - vh, 880 - fy * z));
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <OffthreadVideo muted src={staticFile('clips/main.mp4')} style={{position: 'absolute', left, top, width: vw, height: vh, filter: 'contrast(1.06) saturate(0.92) brightness(0.98) sepia(0.06)'}} />
      {/* soft top lift so ink type reads on the wall, gentle base and vignette */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(246,243,238,0.62) 0%, rgba(246,243,238,0.25) 22%, rgba(246,243,238,0) 34%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(8,8,10,0.6) 0%, rgba(8,8,10,0) 28%)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 70% at 50% 48%, transparent 55%, rgba(0,0,0,0.3) 100%)'}} />
    </AbsoluteFill>
  );
};

/** Gentle fade + 14px rise in, fade out. */
const show = (t: number, a: number, b: number): React.CSSProperties => {
  const i = pt(t, a, a + 0.5);
  const o = pt(t, b - 0.4, b, ease.in);
  return {opacity: i * (1 - o), transform: `translateY(${(1 - i) * 14}px)`};
};

const Label: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 24, letterSpacing: '0.2em', textTransform: 'uppercase', color: GREY}}>{children}</div>
);

const Block: React.FC<{t: number; a: number; b: number; children: React.ReactNode}> = ({t, a, b, children}) => {
  if (t < a - 0.05 || t > b + 0.05) return null;
  return <div style={{position: 'absolute', left: 76, right: 76, top: 150, ...show(t, a, b)}}>{children}</div>;
};

/** Lines that arrive as he says them; earlier ones step back. */
const Lines: React.FC<{t: number; items: {text: string; at: number}[]; size?: number; check?: boolean}> = ({t, items, size = 66, check}) => {
  let cur = -1;
  items.forEach((it, i) => {
    if (t >= it.at) cur = i;
  });
  return (
    <div style={{marginTop: 22}}>
      {items.map((it, i) => {
        const p = pt(t, it.at, it.at + 0.45);
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 20, height: size * 1.25, opacity: p * (i === cur || check ? 1 : 0.38), transform: `translateY(${(1 - p) * 12}px)`}}>
            {check && (
              <svg width={size * 0.62} height={size * 0.62} viewBox="0 0 24 24" style={{flexShrink: 0}}>
                <path d="M4 12.5l5 5L20 6.5" fill="none" stroke={GREEN} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="24" strokeDashoffset={24 * (1 - pt(t, it.at + 0.1, it.at + 0.5))} />
              </svg>
            )}
            <span style={{fontFamily: SANS, fontWeight: 600, fontSize: size, letterSpacing: '-0.03em', color: INK}}>{it.text}</span>
          </div>
        );
      })}
    </div>
  );
};

const Wordmark: React.FC<{size: number; color?: string}> = ({size, color = INK}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: size * 0.3}}>
    <Img src={staticFile('brand/nc-logo.png')} style={{width: size * 1.1, height: size * 1.1, borderRadius: size * 0.26}} />
    <span style={{fontFamily: SANS, fontWeight: 700, fontSize: size, letterSpacing: '-0.035em', color}}>NeuraChat</span>
  </div>
);

const NameTag: React.FC<{t: number}> = ({t}) => {
  const a = W(5) - 0.1, b = 4.2;
  if (t < a || t > b) return null;
  const line = pt(t, a, a + 0.7, ease.inOut);
  const o = pt(t, b - 0.4, b, ease.in);
  return (
    <div style={{position: 'absolute', left: 76, top: 1340, opacity: 1 - o}}>
      <div style={{width: 320 * line, height: 2, background: 'rgba(255,255,255,0.85)'}} />
      <div style={{marginTop: 16, overflow: 'hidden'}}>
        <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 52, letterSpacing: '-0.02em', color: 'white', transform: `translateY(${(1 - pt(t, a + 0.15, a + 0.7)) * 70}px)`}}>Naman</div>
      </div>
      <div style={{overflow: 'hidden'}}>
        <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 28, color: 'rgba(255,255,255,0.78)', marginTop: 4, transform: `translateY(${(1 - pt(t, a + 0.3, a + 0.85)) * 50}px)`}}>Owner, Touch and Glow Salon</div>
      </div>
    </div>
  );
};

// the real NeuraChat dashboard, shown flat like a screen insert, slow push onto the salon bot
const Screen: React.FC<{t: number}> = ({t}) => {
  const a = W(73) - 0.1, b = 29.6;
  if (t < a - 0.05 || t > b + 0.05) return null;
  const DW = 928, DH = 520;
  const s = DW / 1650;
  const push = lerp(1, 1.55, pt(t, a, b, ease.inOut));
  const mark = pt(t, W(80) - 0.2, W(80) + 0.5);
  return (
    <div style={{position: 'absolute', left: 76, top: 150, ...show(t, a, b)}}>
      <Label>NeuraChat dashboard</Label>
      <div style={{marginTop: 18, width: DW, height: DH, borderRadius: 14, overflow: 'hidden', background: 'white', boxShadow: '0 24px 60px rgba(0,0,0,0.22)'}}>
        <div style={{position: 'relative', width: DW, transformOrigin: `${10 * s}px ${570 * s}px`, transform: `scale(${push})`}}>
          <Img src={staticFile('brand/dash.png')} style={{width: DW, display: 'block'}} />
          <div style={{position: 'absolute', left: 18 * s, top: 505 * s, width: 1610 * s, height: 132 * s, borderRadius: 8, border: `2px solid rgba(29,170,97,${mark})`}} />
        </div>
      </div>
      <div style={{marginTop: 16, fontFamily: SANS, fontWeight: 500, fontSize: 26, color: GREY, opacity: mark}}>Salon &amp; Spa Enquiry and Appointment Bot — live</div>
    </div>
  );
};

// captions: one phrase at a time, plain white, no gimmicks
const CHUNKS: number[][] = (() => {
  const out: number[][] = [];
  let cur: number[] = [];
  let len = 0;
  WORDS.forEach((w, k) => {
    const gap = k > 0 ? w.s - WORDS[k - 1].e : 0;
    if (cur.length && (len + w.w.length > 26 || gap > 0.28)) {
      out.push(cur);
      cur = [];
      len = 0;
    }
    cur.push(k);
    len += w.w.length + 1;
    if (/[,.!?]$/.test(w.w) && len > 10) {
      out.push(cur);
      cur = [];
      len = 0;
    }
  });
  if (cur.length) out.push(cur);
  return out;
})();
const Captions: React.FC<{t: number}> = ({t}) => {
  if (t > SPEECH) return null;
  const ci = CHUNKS.findIndex((c, i) => {
    const s = WORDS[c[0]].s - 0.06;
    const nx = CHUNKS[i + 1];
    const e = nx ? Math.min(WORDS[nx[0]].s - 0.06, WORDS[c[c.length - 1]].e + 0.5) : WORDS[c[c.length - 1]].e + 0.4;
    return t >= s && t < e;
  });
  if (ci < 0) return null;
  const c = CHUNKS[ci];
  const s0 = WORDS[c[0]].s - 0.06;
  const p = pt(t, s0, s0 + 0.15, ease.soft);
  const text = c.map((k) => WORDS[k].w).join(' ').replace(/[,.]$/, '');
  return (
    <div style={{position: 'absolute', left: 80, right: 80, top: 1610, textAlign: 'center', opacity: p, fontFamily: SANS, fontWeight: 600, fontSize: 54, lineHeight: 1.2, letterSpacing: '-0.015em', color: 'white', textShadow: '0 2px 14px rgba(0,0,0,0.6)'}}>
      {text}
    </div>
  );
};

const EndCard: React.FC<{t: number}> = ({t}) => {
  const a = SPEECH - 0.15;
  if (t < a) return null;
  const bg = pt(t, a, a + 0.8, ease.inOut);
  const l = pt(t, a + 0.5, a + 1.2);
  const c = pt(t, a + 0.9, a + 1.6);
  return (
    <AbsoluteFill style={{background: `rgba(14,14,16,${bg})`, alignItems: 'center', justifyContent: 'center'}}>
      <div style={{opacity: l, transform: `translateY(${(1 - l) * 16}px)`}}><Wordmark size={96} color="white" /></div>
      <div style={{marginTop: 26, fontFamily: SANS, fontWeight: 500, fontSize: 36, color: 'rgba(255,255,255,0.65)', opacity: l}}>WhatsApp automation for your business</div>
      <div style={{marginTop: 90, textAlign: 'center', opacity: c, transform: `translateY(${(1 - c) * 14}px)`}}>
        <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 32, color: 'rgba(255,255,255,0.6)'}}>Want this for your business?</div>
        <div style={{marginTop: 14, fontFamily: SANS, fontWeight: 700, fontSize: 64, letterSpacing: '-0.02em', color: 'white'}}>Comment <span style={{color: '#3DDC84'}}>DEMO</span></div>
      </div>
    </AbsoluteFill>
  );
};

const Grain: React.FC<{frame: number}> = ({frame}) => (
  <AbsoluteFill style={{opacity: 0.07, mixBlendMode: 'overlay', backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${frame % 8}'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`}} />
);

export const Film: React.FC<{withMusic?: boolean}> = ({withMusic = true}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const fadeIn = 1 - pt(t, 0, 0.25);
  return (
    <AbsoluteFill style={{background: '#0E0E10', overflow: 'hidden'}}>
      <Speaker t={t} />

      {/* opening line */}
      <Block t={t} a={0.15} b={4.15}>
        <Label>Client story</Label>
        <div style={{marginTop: 18, fontFamily: SANS, fontWeight: 600, fontSize: 66, lineHeight: 1.08, letterSpacing: '-0.035em', color: INK}}>What a salon owner says<br />about NeuraChat</div>
      </Block>
      <NameTag t={t} />

      {/* the product */}
      <Block t={t} a={W(19) - 0.15} b={10.35}>
        <Wordmark size={60} />
        <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 22, opacity: pt(t, W(21) - 0.1, W(21) + 0.4)}}>
          <Img src={staticFile('icons/whatsapp-icon.svg')} style={{width: 40, height: 40}} />
          <span style={{fontFamily: SANS, fontWeight: 500, fontSize: 38, color: GREY}}>WhatsApp automation</span>
        </div>
      </Block>

      {/* what comes in every day */}
      <Block t={t} a={10.8} b={19.85}>
        <Label>Every day at the salon</Label>
        <Lines t={t} items={[
          {text: 'Appointments', at: W(47) - 0.05},
          {text: 'Service information', at: W(52) - 0.05},
          {text: 'General enquiries', at: W(58) - 0.05},
        ]} />
      </Block>

      {/* before */}
      <Block t={t} a={20.05} b={23.8}>
        <Label>Before</Label>
        <Lines t={t} items={[
          {text: 'Every message, manually', at: W(64) - 0.1},
          {text: 'Time-consuming', at: W(68) - 0.05},
        ]} />
      </Block>

      <Screen t={t} />

      {/* after */}
      <Block t={t} a={W(88) - 0.1} b={37.35}>
        <Label>After NeuraChat</Label>
        <Lines check t={t} size={60} items={[
          {text: 'Automatic replies', at: W(91) - 0.05},
          {text: 'Enquiries handled', at: W(97) - 0.05},
          {text: 'Less manual work', at: W(102) - 0.05},
        ]} />
      </Block>

      <Captions t={t} />
      <EndCard t={t} />
      <AbsoluteFill style={{background: '#000', opacity: fadeIn}} />
      <Grain frame={frame} />
      <Audio src={staticFile('audio/voice.wav')} />
      {withMusic && <Audio src={staticFile('audio/score.wav')} volume={0.45} />}
    </AbsoluteFill>
  );
};
