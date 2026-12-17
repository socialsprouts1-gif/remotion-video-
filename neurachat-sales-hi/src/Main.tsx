import React from 'react';
import {AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame} from 'remotion';
import {abs, ease, EXPO, FPS, gradText, lerp, SANS, START, T, TL, useFonts} from './kit';
import {App} from './scenes/App';
import {Arch, End, How, NoCode} from './scenes/Bits';
import {Story} from './scenes/Story';

export {FPS};
export const DURATION = Math.round(TL.total * FPS);

const SECTIONS: {id: string; from: number; C: React.FC<{t: number}>; hue: [string, string]}[] = [
  {id: 'story', from: 0, C: Story, hue: ['#1E7A3C', '#C2FF3D']},
  {id: 'arch', from: START.auto, C: Arch, hue: ['#C2FF3D', '#13A84E']},
  {id: 'how', from: START.how, C: How, hue: ['#13A84E', '#2EE6A8']},
  {id: 'app', from: START.b1, C: App, hue: ['#1E7A3C', '#C2FF3D']},
  {id: 'nocode', from: START.nocode, C: NoCode, hue: ['#FF5C4D', '#C2FF3D']},
  {id: 'end', from: START.end, C: End, hue: ['#C2FF3D', '#25D366']},
];
const NO_CAPTIONS = new Set(['nocode', 'end']);

const Atmos: React.FC<{t: number; a: string; b: string}> = ({t, a, b}) => (
  <>
    <div style={abs(-350 + Math.sin(t * 0.3) * 120, -250 + Math.cos(t * 0.25) * 90, {width: 1100, height: 1100, borderRadius: '50%', background: `radial-gradient(circle, ${a}40 0%, ${a}00 65%)`})} />
    <div style={abs(350 + Math.cos(t * 0.28) * 130, 1050 + Math.sin(t * 0.21) * 110, {width: 1150, height: 1150, borderRadius: '50%', background: `radial-gradient(circle, ${b}2E 0%, ${b}00 65%)`})} />
  </>
);
const Grid: React.FC<{t: number}> = ({t}) => (
  <div style={{position: 'absolute', inset: -80, backgroundImage: 'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)', backgroundSize: '80px 80px', transform: `translateY(${(t * 12) % 80}px)`, maskImage: 'radial-gradient(70% 60% at 50% 45%, black, transparent)', WebkitMaskImage: 'radial-gradient(70% 60% at 50% 45%, black, transparent)'}} />
);
const Grain: React.FC<{f: number}> = ({f}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: 0.08, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
    <filter id="g">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 9} />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="100%" height="100%" filter="url(#g)" />
  </svg>
);

const Captions: React.FC<{t: number}> = ({t}) => {
  const sc = [...TL.scenes].reverse().find((s) => t >= s.start) ?? TL.scenes[0];
  if (NO_CAPTIONS.has(sc.id)) return null;
  const ws = sc.line.words;
  if (t < ws[0].t0 - 0.05 || t > sc.line.at + sc.line.dur + 0.35) return null;
  const chunks: (typeof ws)[] = [];
  let cur: typeof ws = [];
  for (const w of ws) {
    cur.push(w);
    if (cur.length >= 5 || /[.,?!]$/.test(w.w)) {
      chunks.push(cur);
      cur = [];
    }
  }
  if (cur.length) chunks.push(cur);
  for (let i = chunks.length - 1; i > 0; i--) if (chunks[i].length <= 2 && chunks[i - 1].length < 5) chunks.splice(i - 1, 2, [...chunks[i - 1], ...chunks[i]]);
  const ch = [...chunks].reverse().find((c) => t >= c[0].t0 - 0.05) ?? chunks[0];
  return (
    <div style={abs(60, 1650, {width: 960, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 14})}>
      {ch.map((w, i) => {
        const k = ease(t, w.t0 - 0.06, w.t0 + 0.2, EXPO);
        return (
          <span key={i} style={{display: 'inline-block', fontFamily: SANS, fontWeight: 800, fontSize: 54, letterSpacing: -1, lineHeight: 1.18, opacity: lerp(0.15, 1, k), transform: `translateY(${(1 - k) * 16}px)`, filter: k < 0.98 ? `blur(${(1 - k) * 7}px)` : undefined, textShadow: w.hl ? undefined : '0 4px 20px rgba(0,0,0,0.8)', ...(w.hl ? gradText() : {color: T.ink})}}>
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

export const Main: React.FC = () => {
  const ok = useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (!ok) return <AbsoluteFill style={{background: T.bg}} />;
  const idx = Math.max(0, SECTIONS.findIndex((s, i) => t >= s.from && (i === SECTIONS.length - 1 || t < SECTIONS[i + 1].from)));
  const sec = SECTIONS[idx];
  const lt = t - sec.from;
  const X = 0.45;
  const prev = idx > 0 && lt < X ? SECTIONS[idx - 1] : null;
  const k = ease(lt, 0, X, Easing.inOut(Easing.cubic));
  const sk = prev ? lt / X : -1;
  const pushIn = (s: number) => 1 + 0.02 * Math.min(1, (t - s) / 8);
  return (
    <AbsoluteFill style={{background: T.bg, overflow: 'hidden'}}>
      <Grid t={t} />
      <div style={{position: 'absolute', inset: 0, opacity: prev ? k : 1}}>
        <Atmos t={t} a={sec.hue[0]} b={sec.hue[1]} />
      </div>
      {prev ? (
        <div style={{position: 'absolute', inset: 0, opacity: 1 - k}}>
          <Atmos t={t} a={prev.hue[0]} b={prev.hue[1]} />
        </div>
      ) : null}
      {prev ? (
        <div style={{position: 'absolute', inset: 0, opacity: 1 - k, transform: `scale(${lerp(pushIn(prev.from), 1.3, k)})`, filter: `blur(${k * 20}px)`}}>
          <prev.C t={t} />
        </div>
      ) : null}
      <div style={{position: 'absolute', inset: 0, opacity: prev ? k : 1, transform: `scale(${prev ? lerp(0.88, 1, k) : pushIn(sec.from)})`, filter: prev && k < 0.98 ? `blur(${(1 - k) * 16}px)` : undefined}}>
        <sec.C t={t} />
      </div>
      <Captions t={t} />
      {sk > 0 && sk < 1 ? <div style={abs(-600 + sk * 2300, -200, {width: 240, height: 2400, transform: 'rotate(18deg)', background: 'linear-gradient(90deg, transparent, rgba(220,255,160,0.5), transparent)', mixBlendMode: 'screen', filter: 'blur(10px)'})} /> : null}
      <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(120% 90% at 50% 45%, transparent 55%, rgba(0,0,0,0.7) 100%)', pointerEvents: 'none'}} />
      <Grain f={frame} />
      <Audio src={staticFile('audio/track.wav')} />
    </AbsoluteFill>
  );
};
