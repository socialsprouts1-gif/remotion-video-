import React from 'react';
import {AbsoluteFill, Audio, Easing, Sequence, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {SCENE_ORDER, SceneId, audioSettings} from './content';
import {C, OVERLAP, Sfx, SfxName, sceneFrames} from './ui';
import {Hook} from './scenes/Hook';
import {Problem} from './scenes/Problem';
import {Services} from './scenes/Services';
import {Benefits} from './scenes/Benefits';
import {Capabilities} from './scenes/Capabilities';
import {Revisions} from './scenes/Revisions';
import {Process} from './scenes/Process';
import {Cta} from './scenes/Cta';

export const SCENE_COMPONENTS: Record<SceneId, React.FC> = {hook: Hook, problem: Problem, services: Services, benefits: Benefits, capabilities: Capabilities, revisions: Revisions, process: Process, cta: Cta};

/** a different transition into each scene (index = incoming scene) */
type Tr = 'match' | 'whip' | 'circle' | 'blinds' | 'zoom' | 'flip' | 'diagonal';
const TRANSITIONS: Tr[] = ['match', 'whip', 'circle', 'blinds', 'zoom', 'flip', 'diagonal'];
const TR_SFX: Record<Tr, SfxName> = {match: 'swoosh', whip: 'whip', circle: 'whoosh', blinds: 'swoosh', zoom: 'riser', flip: 'whoosh', diagonal: 'whip'};

export const starts = () => {
  let t = 0;
  return SCENE_ORDER.map((id) => {
    const s = t;
    t += sceneFrames(id) - OVERLAP;
    return s;
  });
};
export const totalFrames = () => SCENE_ORDER.reduce((a, id) => a + sceneFrames(id), 0) - OVERLAP * (SCENE_ORDER.length - 1);

const ease = Easing.inOut(Easing.cubic);
/** wraps a scene and applies the entrance (from transition `inT`) and exit (to transition `outT`) */
const Wrap: React.FC<{dur: number; inT?: Tr; outT?: Tr; children: React.ReactNode}> = ({dur, inT, outT, children}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  let style: React.CSSProperties = {};
  const pin = inT ? interpolate(f, [0, OVERLAP], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease}) : 1;
  const pout = outT ? interpolate(f, [dur - OVERLAP, dur], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease}) : 0;
  if (inT && pin < 1) {
    const p = pin;
    if (inT === 'match') style = {opacity: p >= 0.5 ? 1 : 0, transform: `scale(${p >= 0.5 ? 1.06 - (p - 0.5) * 0.12 : 1})`};
    if (inT === 'whip') style = {transform: `translateX(${(1 - p) * 100}%)`, filter: `blur(${(1 - p) * 26}px)`};
    if (inT === 'circle') style = {clipPath: `circle(${p * 75}% at 50% 50%)`};
    if (inT === 'blinds') {
      const band = height / 8;
      const m = `repeating-linear-gradient(to bottom, #000 0px, #000 ${p * band}px, transparent ${p * band}px, transparent ${band}px)`;
      style = {WebkitMaskImage: m, maskImage: m};
    }
    if (inT === 'zoom') style = {transform: `scale(${0.55 + 0.45 * p})`, opacity: p};
    if (inT === 'flip') style = {transform: `perspective(${width * 2}px) rotateY(${p < 0.5 ? 90 : (1 - p) * 180}deg)`, opacity: p < 0.5 ? 0 : 1, backfaceVisibility: 'hidden'};
    if (inT === 'diagonal') {
      const a = p * 160;
      style = {clipPath: `polygon(0 0, ${a}% 0, ${a - 40}% 100%, 0 100%)`};
    }
  } else if (outT && pout > 0) {
    const p = pout;
    if (outT === 'match') style = {opacity: p < 0.5 ? 1 : 0};
    if (outT === 'whip') style = {transform: `translateX(${-p * 100}%)`, filter: `blur(${p * 26}px)`};
    if (outT === 'circle') style = {transform: `scale(${1 - 0.08 * p})`, filter: `brightness(${1 - 0.5 * p})`};
    if (outT === 'blinds') style = {filter: `brightness(${1 - 0.6 * p})`};
    if (outT === 'zoom') style = {transform: `scale(${1 + 1.4 * p})`, opacity: 1 - p};
    if (outT === 'flip') style = {transform: `perspective(${width * 2}px) rotateY(${p < 0.5 ? -p * 180 : -90}deg)`, opacity: p < 0.5 ? 1 : 0};
    if (outT === 'diagonal') style = {transform: `translateX(${-p * 12}%)`};
  }
  return <AbsoluteFill style={{...style, background: C.bg}}>{children}</AbsoluteFill>;
};

export const Main: React.FC = () => {
  const st = starts();
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {SCENE_ORDER.map((id, i) => {
        const Comp = SCENE_COMPONENTS[id];
        const dur = sceneFrames(id);
        return (
          <Sequence key={id} from={st[i]} durationInFrames={dur} name={id}>
            <Wrap dur={dur} inT={i > 0 ? TRANSITIONS[i - 1] : undefined} outT={i < SCENE_ORDER.length - 1 ? TRANSITIONS[i] : undefined}>
              <Comp />
            </Wrap>
          </Sequence>
        );
      })}
      {st.slice(1).map((s, i) => <Sfx key={i} at={s - 6} name={TR_SFX[TRANSITIONS[i]]} vol={0.9} />)}
      <Audio src={staticFile('audio/music.wav')} volume={audioSettings.musicVolume} />
    </AbsoluteFill>
  );
};
