import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {SCENE_ORDER, SceneId, audioSettings} from './content';
import {C, sceneFrames} from './ui';
import {Hook} from './scenes/Hook';
import {Problem} from './scenes/Problem';
import {Solution} from './scenes/Solution';
import {Audience} from './scenes/Audience';
import {Services} from './scenes/Services';
import {Results} from './scenes/Results';
import {Investment} from './scenes/Investment';
import {Cta} from './scenes/Cta';

export const SCENE_COMPONENTS: Record<SceneId, React.FC> = {hook: Hook, problem: Problem, solution: Solution, audience: Audience, services: Services, results: Results, investment: Investment, cta: Cta};
export const starts = () => {
  let t = 0;
  return SCENE_ORDER.map((id) => {
    const s = t;
    t += sceneFrames(id);
    return s;
  });
};
export const totalFrames = () => SCENE_ORDER.reduce((a, id) => a + sceneFrames(id), 0);

const WIPE = 20;
/** olive/dark-olive diagonal wipe that covers each cut */
const Wipes: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      {starts().slice(1).map((b, i) => {
        if (f < b - WIPE || f > b + WIPE) return null;
        const q = (lag: number) => interpolate(f, [b - WIPE / 2 + lag, b + WIPE / 2 + lag], [-1.5, 1.5], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
        return (
          <AbsoluteFill key={i} style={{overflow: 'hidden', pointerEvents: 'none'}}>
            <div style={{position: 'absolute', top: '-20%', height: '140%', left: 0, width: '150%', marginLeft: '-25%', background: C.dark, transform: `translateX(${q(-3) * 100}%) skewX(-14deg)`}} />
            <div style={{position: 'absolute', top: '-20%', height: '140%', left: 0, width: '150%', marginLeft: '-25%', background: C.olive, transform: `translateX(${q(0) * 100}%) skewX(-14deg)`}} />
          </AbsoluteFill>
        );
      })}
    </>
  );
};

export const Main: React.FC = () => {
  const st = starts();
  return (
    <AbsoluteFill style={{background: C.cream}}>
      {SCENE_ORDER.map((id, i) => {
        const Comp = SCENE_COMPONENTS[id];
        return (
          <Sequence key={id} from={st[i]} durationInFrames={sceneFrames(id)} name={id}>
            <Comp />
          </Sequence>
        );
      })}
      <Audio src={staticFile('audio/music.wav')} volume={audioSettings.musicVolume} />
      <Wipes />
    </AbsoluteFill>
  );
};
