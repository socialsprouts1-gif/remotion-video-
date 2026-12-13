import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {brand, scenes as SC, theme as T} from './content';
import {abs, ease, F, FPS, pop, slam, TL, TLScene, useFonts} from './lib';
import {BenefitsVisual} from './scenes/Benefits';
import {CtaVisual, PriceVisual, ResultVisual, WhyVisual} from './scenes/Close';
import {HookVisual, LossVisual, ProblemsVisual} from './scenes/Open';
import {random} from 'remotion';

export type Layout = 'v' | 'h';
export const SIZE = {v: {w: 1080, h: 1920}, h: {w: 1920, h: 1080}};
const VISUALS: Record<string, React.FC<{t: number; dur: number}>> = {
  hook: HookVisual,
  loss: LossVisual,
  problems: ProblemsVisual,
  benefits: BenefitsVisual,
  result: ResultVisual,
  price: PriceVisual,
  why: WhyVisual,
  cta: CtaVisual,
};
// Layout boxes. 9:16 keeps the top 250px and bottom 350px clear (safe areas).
const BOX = {
  v: {head: {x: 60, y: 262, w: 960, size: 58}, vis: {x: 0, y: 470, s: 1}, cap: {x: 60, y: 1385, w: 960, size: 58}},
  h: {head: {x: 80, y: 150, w: 700, size: 62}, vis: {x: 820, y: 90, s: 1}, cap: {x: 80, y: 690, w: 700, size: 56}},
};

// ---------------- captions (word by word) ----------------
type Word = {w: string; hl: boolean; t0: number; t1: number};
const chunk = (ws: Word[]) => {
  const out: Word[][] = [];
  let cur: Word[] = [];
  for (const w of ws) {
    cur.push(w);
    if (cur.length >= 4 || /[,.?!]$/.test(w.w)) {
      out.push(cur);
      cur = [];
    }
  }
  if (cur.length) out.push(cur);
  // never leave a single word alone on screen
  for (let i = out.length - 1; i > 0; i--) if (out[i].length === 1 && out[i - 1].length < 5) out.splice(i - 1, 2, [...out[i - 1], ...out[i]]);
  return out;
};
const Captions: React.FC<{sc: TLScene; t: number; layout: Layout}> = ({sc, t, layout}) => {
  const fear = sc.mood === 'fear';
  const line = [...sc.lines].reverse().find((l) => t >= l.at - 0.05);
  if (!line || t > line.at + line.dur + 0.5) return null;
  const chunks = chunk(line.words as Word[]);
  const c = [...chunks].reverse().find((ch) => t >= ch[0].t0 - 0.05) ?? chunks[0];
  const b = BOX[layout].cap;
  return (
    <div style={abs(b.x, b.y, {width: b.w, display: 'flex', flexWrap: 'wrap', justifyContent: layout === 'v' ? 'center' : 'flex-start', gap: `0 ${b.size * 0.28}px`})}>
      {c.map((w, i) => {
        const k = pop(t, w.t0 - 0.04, 0.22);
        const on = t >= w.t0 - 0.04;
        return (
          <span key={i} style={{fontFamily: F, fontWeight: 800, fontSize: b.size, lineHeight: 1.2, color: w.hl ? (fear ? T.red : T.lime) : T.text, opacity: on ? 1 : 0.0, transform: `scale(${on ? Math.max(0.6, k) : 0.6})`, display: 'inline-block', textShadow: '0 3px 0 rgba(0,0,0,0.5)'}}>
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

// ---------------- one scene (used by the main sequence and by the per-scene compositions) ----------------
export const SceneView: React.FC<{sc: TLScene; t: number; layout: Layout}> = ({sc, t, layout}) => {
  const cfg = SC.find((s) => s.id === sc.id)!;
  const V = VISUALS[sc.id];
  const b = BOX[layout];
  const fear = sc.mood === 'fear';
  let hlOn = false;
  const words = cfg.headline.split(' ').map((tok) => {
    if (tok.startsWith('*')) hlOn = true;
    const w = {w: tok.replace(/\*/g, ''), hl: hlOn};
    if (tok.replace(/[,.?!]$/, '').endsWith('*')) hlOn = false;
    return w;
  });
  return (
    <AbsoluteFill style={{background: T.base}}>
      {layout === 'h' ? (
        <div style={abs(80, 60, {display: 'flex', alignItems: 'center', gap: 14})}>
          <Img src={staticFile('brand/nx.png')} style={{width: 64, height: 46, objectFit: 'contain'}} />
          <span style={{fontFamily: F, fontWeight: 800, fontSize: 30, color: T.text}}>
            Neura<span style={{color: T.lime}}>Chat</span>
          </span>
        </div>
      ) : null}
      <div style={abs(b.head.x, b.head.y, {width: b.head.w, textAlign: layout === 'v' ? 'center' : 'left', fontFamily: F, fontWeight: 800, fontSize: b.head.size, lineHeight: 1.15})}>
        {words.map((w, i) => {
          const k = slam(t, 0.05 + i * 0.05, 0.3);
          return (
            <span key={i} style={{display: 'inline-block', marginRight: b.head.size * 0.25, opacity: k, transform: `translateY(${(1 - k) * 30}px)`}}>
              <span style={{color: w.hl ? (fear ? T.red : T.lime) : T.text}}>{w.w}</span>
            </span>
          );
        })}
      </div>
      <div style={abs(b.vis.x, b.vis.y, {width: 1080, height: 900, transform: `scale(${b.vis.s})`, transformOrigin: 'left top'})}>
        <V t={t} dur={sc.dur} />
      </div>
      <Captions sc={sc} t={t + sc.start} layout={layout} />
    </AbsoluteFill>
  );
};

// ---------------- transitions ----------------
const Glitch: React.FC<{k: number; seed: number; w: number; h: number}> = ({k, seed, w, h}) => {
  if (k <= 0 || k >= 1) return null;
  const amt = Math.sin(k * Math.PI);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: 9}, (_, i) => {
        const y = random(`gy${seed}${i}${Math.floor(k * 8)}`) * h;
        const hh = 10 + random(`gh${seed}${i}`) * 70;
        const x = (random(`gx${seed}${i}${Math.floor(k * 8)}`) - 0.5) * 160 * amt;
        return <div key={i} style={abs(x, y, {width: w, height: hh, background: i % 3 === 0 ? T.red : i % 3 === 1 ? '#000' : 'rgba(229,72,77,0.35)', opacity: amt})} />;
      })}
    </AbsoluteFill>
  );
};
const LimeWipe: React.FC<{k: number; w: number; h: number}> = ({k, w, h}) => {
  if (k <= 0 || k >= 1) return null;
  // covers left→right in the first half, uncovers left→right in the second half
  const a = Math.min(1, k * 2);
  const b = Math.max(0, k * 2 - 1);
  return <div style={abs(b * (w + 400) - 400, 0, {width: (a - b) * (w + 400), height: h, background: T.lime, transform: 'skewX(-12deg)'})} />;
};

export const MainSequence: React.FC<{layout: Layout}> = ({layout}) => {
  const ready = useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const {w, h} = SIZE[layout];
  if (!ready) return <AbsoluteFill style={{background: T.base}} />;
  const idx = Math.max(0, TL.scenes.findIndex((s) => t >= s.start && t < s.start + s.dur));
  const sc = TL.scenes[idx] ?? TL.scenes[TL.scenes.length - 1];
  const lt = t - sc.start;
  const enter = ease(lt, 0, 0.3);
  // transition at the start of each scene
  let overlay: React.ReactNode = null;
  let shake = 0;
  if (sc.mood === 'fear' && lt < 0.35) {
    overlay = <Glitch k={lt / 0.35} seed={idx} w={w} h={h} />;
    shake = Math.sin(lt * 140) * 18 * (1 - lt / 0.35);
  }
  const limeK = sc.id === 'benefits' ? (lt + 0.25) / 0.6 : -1;
  const prev = TL.scenes[idx + 1];
  const intoBenefits = prev && prev.id === 'benefits' ? (t - (prev.start - 0.25)) / 0.6 : -1;
  return (
    <AbsoluteFill style={{background: T.base, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transform: `translateX(${shake}px) translateY(${sc.mood !== 'fear' && idx > 0 ? (1 - enter) * 40 : 0}px)`, opacity: sc.mood !== 'fear' && idx > 0 && sc.id !== 'benefits' ? enter : 1}}>
        <SceneView sc={sc} t={lt} layout={layout} />
      </div>
      {overlay}
      <LimeWipe k={limeK >= 0 ? limeK : intoBenefits} w={w} h={h} />
      <Audio src={staticFile('audio/bed.wav')} />
      <Audio src={staticFile('audio/voiceover.wav')} />
    </AbsoluteFill>
  );
};

/** single scene composition (silent preview of one scene, its own VO lines) */
export const SceneComp: React.FC<{id: string; layout: Layout}> = ({id, layout}) => {
  const ready = useFonts();
  const frame = useCurrentFrame();
  const sc = TL.scenes.find((s) => s.id === id)!;
  if (!ready) return <AbsoluteFill style={{background: T.base}} />;
  return (
    <AbsoluteFill>
      <SceneView sc={sc} t={frame / FPS} layout={layout} />
      {sc.lines.map((l, i) => (
        <Sequence key={i} from={Math.round((l.at - sc.start) * FPS)}>
          <Audio src={staticFile(l.file)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
export const DURATION = Math.round(TL.total * FPS);
void brand;
