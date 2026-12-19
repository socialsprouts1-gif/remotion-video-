import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import timing from './timing.json';
import {makeCues, type Timing} from './cues';
import type {SceneId} from './content';
import {C, ease, pt} from './theme';
import {Bg, Captions, FilmCtx} from './ui';
import {Cta, Hook, Intro, Payoff, T1, T2, T3, T4, T5} from './scenes';

export const T = timing as unknown as Timing;
export const Q = makeCues(T);

const UI: Record<SceneId, React.FC> = {hook: Hook, intro: Intro, t1: T1, t2: T2, t3: T3, t4: T4, t5: T5, payoff: Payoff, cta: Cta};

export const SceneShell: React.FC<{id: SceneId; standalone?: boolean}> = ({id, standalone}) => {
  const s = T.scenes.find((x) => x.id === id)!;
  const local = useCurrentFrame() / T.fps;
  const dur = s.frames / T.fps;
  const Scene = UI[id];
  // hook → intro is one continuous shot; everything else fades very briefly
  const fin = standalone || id === 'intro' ? 1 : pt(local, 0, 0.15);
  const fout = standalone || id === 'hook' ? 1 : 1 - pt(local, dur - 0.12, dur, ease.in);
  return (
    <FilmCtx.Provider value={{T, Q, offset: s.from / T.fps}}>
      <AbsoluteFill>
        {standalone && <Bg />}
        <AbsoluteFill style={{opacity: fin * fout}}>
          <Scene />
          <Captions scene={id} accent={C.lime} />
        </AbsoluteFill>
      </AbsoluteFill>
    </FilmCtx.Provider>
  );
};

const Sweep: React.FC<{at: number; t: number}> = ({at, t}) => {
  const p = pt(t, at - 0.2, at + 0.25, ease.inOut);
  if (p <= 0 || p >= 1) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <div style={{position: 'absolute', top: 0, bottom: 0, left: `${-15 + p * 130}%`, width: 18, background: C.lime, transform: 'skewX(-12deg)'}} />
    </AbsoluteFill>
  );
};

const Transitions: React.FC = () => {
  const t = useCurrentFrame() / T.fps;
  return (
    <>
      {(['t1', 't2', 't3', 't4', 't5', 'payoff', 'cta'] as SceneId[]).map((id) => (
        <Sweep key={id} at={Q.S[id].start} t={t} />
      ))}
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
