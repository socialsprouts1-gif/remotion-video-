import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import timing from './timing.json';
import {makeCues, type Timing} from './cues';
import {content, type SceneId} from './content';
import {C, ease, FONT, pt, rand} from './theme';
import {Bg, Captions, FilmCtx, sceneHl} from './ui';
import {Hook} from './scenes/Hook';
import {FearLoss, FearProblems} from './scenes/Fear';
import {Benefits} from './scenes/Benefits';
import {Cta, Price, Result, Why} from './scenes/Closing';

export const T = timing as unknown as Timing;
export const Q = makeCues(T);

const SCENE_UI: Record<SceneId, React.FC> = {
  hook: Hook,
  fearLoss: FearLoss,
  fearProblems: FearProblems,
  benefits: Benefits,
  result: Result,
  price: Price,
  why: Why,
  cta: Cta,
};

/** One scene with its captions. Used inside the main film and as a stand-alone composition. */
export const SceneShell: React.FC<{id: SceneId; standalone?: boolean}> = ({id, standalone}) => {
  const s = T.scenes.find((x) => x.id === id)!;
  const frame = useCurrentFrame();
  const UI = SCENE_UI[id];
  const local = frame / T.fps;
  const dur = s.frames / T.fps;
  const o = standalone ? 1 : pt(local, 0, 0.18) * (1 - pt(local, dur - 0.14, dur, ease.in));
  return (
    <FilmCtx.Provider value={{T, Q, offset: s.from / T.fps}}>
      <AbsoluteFill>
        {standalone && <Bg />}
        <AbsoluteFill style={{opacity: o}}>
          <UI />
          <Captions scene={id} accent={sceneHl(id)} />
        </AbsoluteFill>
      </AbsoluteFill>
    </FilmCtx.Provider>
  );
};

// ---------------------------------------------------------------- mood transitions
const Glitch: React.FC<{at: number; t: number}> = ({at, t}) => {
  if (t < at - 0.18 || t > at + 0.24) return null;
  const f = Math.floor(t * 30);
  const flash = 1 - Math.abs(t - at) / 0.24;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <AbsoluteFill style={{background: C.red, opacity: 0.12 * flash}} />
      {Array.from({length: 8}).map((_, i) => {
        const y = rand(f * 13 + i) * 100;
        const h = 0.6 + rand(f * 7 + i) * 5;
        const x = (rand(f * 3 + i) - 0.5) * 18;
        return <div key={i} style={{position: 'absolute', left: `${x}%`, top: `${y}%`, width: '100%', height: `${h}%`, background: i % 3 === 0 ? C.red : C.base, opacity: 0.85}} />;
      })}
    </AbsoluteFill>
  );
};

const LimeWipe: React.FC<{at: number; t: number}> = ({at, t}) => {
  if (t < at - 0.45 || t > at + 0.7) return null;
  const inP = pt(t, at - 0.45, at, ease.inOut);
  const outP = pt(t, at + 0.2, at + 0.65, ease.inOut);
  const top = (1 - inP) * 100;
  const bottom = outP * 100;
  const word = pt(t, at - 0.15, at + 0.1, ease.out) * (1 - pt(t, at + 0.15, at + 0.35));
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: `${top}%`, bottom: `${bottom}%`, background: C.lime, overflow: 'hidden'}} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: word}}>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 130, color: C.ink, letterSpacing: '-0.02em', transform: `scale(${0.9 + 0.1 * word})`}}>{content.brand.product}</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Sweep: React.FC<{at: number; t: number}> = ({at, t}) => {
  const p = pt(t, at - 0.2, at + 0.3, ease.inOut);
  if (p <= 0 || p >= 1) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top: 0, bottom: 0, left: `${-10 + p * 120}%`, width: 16, background: C.lime, transform: 'skewX(-12deg)'}} />
    </AbsoluteFill>
  );
};

const Transitions: React.FC = () => {
  const t = useCurrentFrame() / T.fps;
  const S = Q.S;
  return (
    <>
      <Glitch at={S.fearLoss.start} t={t} />
      <Glitch at={S.fearProblems.start} t={t} />
      <LimeWipe at={S.benefits.start} t={t} />
      <Sweep at={S.result.start} t={t} />
      <Sweep at={S.price.start} t={t} />
      <Sweep at={S.why.start} t={t} />
      <Sweep at={S.cta.start} t={t} />
    </>
  );
};

export const Main: React.FC<{audio?: boolean}> = ({audio = true}) => (
  <AbsoluteFill style={{background: C.base}}>
    <Bg />
    {T.scenes.map((s) => (
      <Sequence key={s.id} from={s.from} durationInFrames={s.frames} name={s.id}>
        <SceneShell id={s.id} />
      </Sequence>
    ))}
    <Transitions />
    {audio && (
      <>
        <Audio src={staticFile('audio/vo.wav')} />
        <Audio src={staticFile('audio/music.wav')} />
        <Audio src={staticFile('audio/sfx.wav')} />
      </>
    )}
  </AbsoluteFill>
);
