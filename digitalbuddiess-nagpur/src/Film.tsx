// Assembles the scenes with motion transitions (glitch, zoom-through, whip pan, iris, vertical whip),
// the voice, music, sound effects, captions, HUD and the film finish.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {AUDIO, C, SCENES, SCENE_IDS, SceneId, TOTAL_FRAMES} from './config';
import {loadFonts} from './lib/fonts';
import {ease, mix, rand} from './lib/anim';
import {clamp01, rgbSplit} from './lib/fx';
import {Brand, Cta, Hook, Hud, Poster, Problem, Proof, Reach, Services, Trust} from './Scenes';
import {SfxTrack} from './SfxTrack';
import {Captions} from './Captions';
import {Finish} from './parts/UI';

const COMP: Record<SceneId, React.FC<{f: number}>> = {hook: Hook, poster: Poster, reach: Reach, trust: Trust, brand: Brand, proof: Proof, services: Services, problem: Problem, cta: Cta};
export type Trans = 'cut' | 'glitch' | 'zoom' | 'whip' | 'iris' | 'up';
export const TRANS_IN: Record<SceneId, Trans> = {hook: 'cut', poster: 'whip', reach: 'glitch', trust: 'zoom', brand: 'iris', proof: 'up', services: 'whip', problem: 'glitch', cta: 'zoom'};
export const XF = 10;
const IRIS_R = 1560; // clip-path circle % reference for 1080×1920

const Scene: React.FC<{id: SceneId}> = ({id}) => {
  const f = useCurrentFrame();
  const S = COMP[id];
  const dur = SCENES[id].dur;
  const nxt = SCENE_IDS[SCENE_IDS.indexOf(id) + 1];
  const tin = TRANS_IN[id];
  const tout: Trans = nxt ? TRANS_IN[nxt] : 'cut';
  const p = ease.inOut(clamp01(f / XF));
  const q = nxt ? ease.inOut(clamp01((f - dur) / XF)) : 0;
  const tf: string[] = [];
  const fl: string[] = [];
  let opacity = 1;
  let clip: string | undefined;
  let ring = 0;
  if (f < XF) {
    if (tin === 'zoom') {
      tf.push(`scale(${mix(p, 0.62, 1)})`);
      fl.push(`blur(${((1 - p) * 18).toFixed(1)}px)`);
      opacity *= clamp01(p * 1.6);
    } else if (tin === 'whip') {
      tf.push(`translateX(${(1 - p) * 1150}px)`);
      fl.push(`blur(${((1 - p) * 26).toFixed(1)}px)`);
    } else if (tin === 'up') {
      tf.push(`translateY(${(1 - p) * 2000}px)`);
      fl.push(`blur(${((1 - p) * 26).toFixed(1)}px)`);
    } else if (tin === 'iris') {
      clip = `circle(${(p * 105).toFixed(2)}% at 50% 50%)`;
      ring = p;
    } else if (tin === 'glitch' && f < 7) {
      tf.push(`translateX(${((rand(f * 31) - 0.5) * 120).toFixed(1)}px)`);
      fl.push(rgbSplit(22 * (1 - f / 7)));
      opacity *= f % 2 === 0 ? 1 : 0.5;
      clip = `inset(${(rand(f * 7) * 35).toFixed(1)}% 0 ${(rand(f * 11) * 35).toFixed(1)}% 0)`;
    }
  }
  if (q > 0) {
    if (tout === 'zoom') {
      tf.push(`scale(${mix(q, 1, 2.8)})`);
      fl.push(`blur(${(q * 20).toFixed(1)}px)`);
      opacity *= 1 - q * 0.7;
    } else if (tout === 'whip') {
      tf.push(`translateX(${-q * 1150}px)`);
      fl.push(`blur(${(q * 26).toFixed(1)}px)`);
    } else if (tout === 'up') {
      tf.push(`translateY(${-q * 1500}px)`);
      fl.push(`blur(${(q * 26).toFixed(1)}px)`);
    } else if (tout === 'iris') {
      tf.push(`scale(${mix(q, 1, 0.86)})`);
      fl.push(`brightness(${(1 - q * 0.6).toFixed(2)})`);
    }
  }
  const r = ring * 1.05 * IRIS_R;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{transform: tf.join(' ') || undefined, filter: fl.filter(Boolean).join(' ') || undefined, opacity, clipPath: clip}}>
        <S f={f} />
      </AbsoluteFill>
      {ring > 0 && ring < 1 && <div style={{position: 'absolute', left: 540 - r, top: 960 - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `${mix(ring, 18, 4)}px solid ${C.lime}`, boxShadow: `0 0 40px ${C.lime}`, opacity: 1 - ring * 0.5}} />}
    </AbsoluteFill>
  );
};

export const Film: React.FC = () => {
  React.useState(() => loadFonts());
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {SCENE_IDS.map((id) => (
        <Sequence key={id} from={SCENES[id].from} durationInFrames={SCENES[id].dur + (id === 'cta' ? 0 : XF)}>
          <Scene id={id} />
        </Sequence>
      ))}
      <Hud frame={f} />
      <Finish f={f} grain={0.06} vignette={0.3} />
      <Captions />
      <Audio src={staticFile(AUDIO.voice)} volume={AUDIO.voiceVolume} />
      <Audio src={staticFile(AUDIO.music)} volume={(x) => AUDIO.musicVolume * interpolate(x, [0, 10, TOTAL_FRAMES - 40, TOTAL_FRAMES], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
      <SfxTrack />
    </AbsoluteFill>
  );
};
