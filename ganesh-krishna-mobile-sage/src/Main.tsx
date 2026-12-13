import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {brand, sageCopy, scenes as SC, SceneId} from './content';
import {abs, ease, F, FPS, TL, TLScene, useFonts} from './lib';
import {benefitIndex, BenefitsVisual} from './scenes/Benefits';
import {CtaVisual, HookVisual, LossVisual, PriceVisual, ProblemsVisual, ResultVisual, WhyVisual} from './scenes/Story';
import {Backdrop, Eyebrow, T} from './ui';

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
// 9:16 keeps the top 250px and the bottom 350px clear (platform UI safe areas).
const BOX = {
  v: {eb: {x: 70, y: 268}, head: {x: 70, y: 312, w: 940, size: 78}, vis: {x: 0, y: 540, s: 1}, cap: {x: 60, bottom: 1920 - 1562, w: 960, size: 31}},
  h: {eb: {x: 90, y: 170}, head: {x: 90, y: 214, w: 700, size: 74}, vis: {x: 820, y: 110, s: 0.98}, cap: {x: 90, bottom: 80, w: 680, size: 29}},
};

// ---------------- headline copy per scene (benefits changes per demo) ----------------
const headFor = (id: SceneId, t: number) => {
  if (id === 'benefits') {
    const i = benefitIndex(t);
    return {key: `b${i}`, eyebrow: `${sageCopy.eyebrow.benefits} · 0${i + 1} / 06`, lines: sageCopy.benefitHeadlines[i], n: i + 1};
  }
  return {key: id, eyebrow: sageCopy.eyebrow[id], lines: sageCopy.headline[id], n: 0};
};

// ---------------- captions: one sentence at a time in a dark box ----------------
const Captions: React.FC<{sc: TLScene; t: number; layout: Layout; onDark: boolean}> = ({sc, t, layout, onDark}) => {
  const cfg = SC.find((s) => s.id === sc.id)!;
  const li = [...sc.lines.keys()].reverse().find((i) => t >= sc.lines[i].at - 0.08);
  if (li === undefined) return null;
  const line = sc.lines[li];
  if (t > line.at + line.dur + 0.6 && li === sc.lines.length - 1) return null;
  const k = ease(t, line.at - 0.08, line.at + 0.15);
  const b = BOX[layout].cap;
  const parts = cfg.lines[li].say.split(/(\*[^*]+\*)/).filter(Boolean);
  return (
    <div style={{position: 'absolute', left: b.x, bottom: b.bottom, width: b.w, display: 'flex', justifyContent: layout === 'v' ? 'center' : 'flex-start'}}>
      <div
        style={{
          maxWidth: b.w,
          padding: `${b.size * 0.6}px ${b.size * 0.95}px`,
          borderRadius: 22,
          background: onDark ? 'rgba(239,235,223,0.12)' : '#2B2F22',
          color: T.darkText,
          fontFamily: F,
          fontWeight: 500,
          fontSize: b.size,
          lineHeight: 1.38,
          textAlign: layout === 'v' ? 'center' : 'left',
          opacity: k,
          transform: `translateY(${(1 - k) * 14}px)`,
          boxShadow: onDark ? 'none' : '0 14px 30px rgba(43,47,34,0.25)',
        }}
      >
        {parts.map((p, i) => (
          <span key={i} style={p.startsWith('*') ? {color: '#D5E09F', fontWeight: 800} : undefined}>
            {p.replace(/\*/g, '')}
          </span>
        ))}
      </div>
    </div>
  );
};

// ---------------- headline: eyebrow + 2 lines, second line olive, masked rise ----------------
const Headline: React.FC<{sc: TLScene; t: number; layout: Layout; dark: boolean}> = ({sc, t, layout, dark}) => {
  const h = headFor(sc.id as SceneId, t);
  const b = BOX[layout];
  // local time since this headline appeared (benefits swaps headline per demo)
  let since = t;
  if (sc.id === 'benefits') {
    for (let x = t; x > 0; x -= 1 / FPS) {
      if (headFor('benefits', x).key !== h.key) break;
      since = t - x;
    }
  }
  const lineStyle = (i: number): React.CSSProperties => {
    const k = ease(since, 0.08 + i * 0.12, 0.6 + i * 0.12);
    return {display: 'block', transform: `translateY(${(1 - k) * 105}%)`};
  };
  const c1 = dark ? T.darkText : T.text;
  const c2 = dark ? T.oliveSoft : T.lime;
  return (
    <>
      <div style={abs(b.eb.x, b.eb.y)}>
        <Eyebrow key={h.key} text={h.eyebrow} k={ease(since, 0, 0.4)} size={layout === 'v' ? 24 : 22} color={c2} />
      </div>
      <div style={abs(b.head.x, b.head.y, {width: b.head.w, fontFamily: F, fontWeight: 800, fontSize: b.head.size, lineHeight: 1.12, letterSpacing: -1.5})}>
        {h.lines.map((ln, i) => (
          <div key={h.key + i} style={{overflow: 'hidden', paddingBottom: 6}}>
            <span style={{...lineStyle(i), color: i === 0 ? c1 : c2}}>{ln}</span>
          </div>
        ))}
      </div>
      {h.n > 0 ? (
        <div key={`n${h.key}`} style={abs(layout === 'v' ? 760 : 560, layout === 'v' ? 250 : 120, {fontFamily: F, fontWeight: 800, fontSize: layout === 'v' ? 250 : 200, color: T.text, opacity: 0.07 * ease(since, 0, 0.4), letterSpacing: -10})}>0{h.n}</div>
      ) : null}
    </>
  );
};

// ---------------- one scene ----------------
export const SceneView: React.FC<{sc: TLScene; t: number; layout: Layout; bg?: boolean}> = ({sc, t, layout, bg = true}) => {
  const V = VISUALS[sc.id];
  const b = BOX[layout];
  const {w, h} = SIZE[layout];
  const dark = sc.id === 'cta';
  return (
    <AbsoluteFill>
      {bg ? <Backdrop t={t + sc.start} w={w} h={h} dark={dark ? 1 : 0} /> : null}
      {layout === 'h' ? (
        <div style={abs(90, 70, {display: 'flex', alignItems: 'center', gap: 12})}>
          <Img src={staticFile('brand/nx.png')} style={{width: 52, height: 38, objectFit: 'contain'}} />
          <span style={{fontFamily: F, fontWeight: 800, fontSize: 26, color: dark ? T.darkText : T.text}}>
            {brand.product}
            <span style={{color: dark ? T.oliveSoft : T.lime}}>.</span>
          </span>
        </div>
      ) : null}
      <Headline sc={sc} t={t} layout={layout} dark={dark} />
      <div style={abs(b.vis.x, b.vis.y, {width: 1080, height: 880, transform: `scale(${b.vis.s})`, transformOrigin: 'left top'})}>
        <V t={t} dur={sc.dur} />
      </div>
      <Captions sc={sc} t={t + sc.start} layout={layout} onDark={dark} />
    </AbsoluteFill>
  );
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
  // outgoing scene stays briefly under a soft cross-slide
  const X = 0.4;
  const prev = idx > 0 && lt < X ? TL.scenes[idx - 1] : null;
  const k = ease(lt, 0, X);
  const isCta = sc.id === 'cta';
  // CTA: dark circle grows from the bottom centre
  const r = isCta ? ease(lt, 0, 0.7) * Math.hypot(w, h) : 0;
  return (
    <AbsoluteFill style={{background: T.base, overflow: 'hidden'}}>
      <Backdrop t={t} w={w} h={h} />
      {prev ? (
        <div style={{position: 'absolute', inset: 0, opacity: isCta ? 1 : 1 - k, transform: `translateY(${-k * 40}px)`}}>
          <SceneView sc={prev} t={lt + prev.dur} layout={layout} bg={false} />
        </div>
      ) : null}
      {isCta ? <div style={abs(w / 2 - r, h - r, {width: r * 2, height: r * 2, borderRadius: '50%', background: T.dark})} /> : null}
      <div style={{position: 'absolute', inset: 0, opacity: idx === 0 ? 1 : isCta ? ease(lt, 0.3, 0.7) : k, transform: `translateY(${idx === 0 || isCta ? 0 : (1 - k) * 50}px)`}}>
        <SceneView sc={sc} t={lt} layout={layout} bg={false} />
      </div>
      <Audio src={staticFile('audio/bed.wav')} />
      <Audio src={staticFile('audio/voiceover.wav')} />
    </AbsoluteFill>
  );
};

/** single scene composition (preview of one scene with its own VO lines) */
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
