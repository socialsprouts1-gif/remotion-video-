// Assembles the scenes with short cross-dissolves, the music bed, sound effects and the film finish.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {AUDIO, SCENES, SCENE_IDS, SceneId, TOTAL_FRAMES} from './config';
import {loadFonts} from './lib/fonts';
import {Busy, End, FollowUp, Hook, Instant, Late, Morning, Night, Payoff, Rewind, Wait} from './Scenes';
import {SfxTrack} from './SfxTrack';
import {Finish} from './parts/UI';

const COMP: Record<SceneId, React.FC<{f: number}>> = {hook: Hook, night: Night, busy: Busy, wait: Wait, late: Late, rewind: Rewind, instant: Instant, followup: FollowUp, morning: Morning, payoff: Payoff, end: End};
const XF = 8; // cross-dissolve frames

const Scene: React.FC<{id: SceneId}> = ({id}) => {
  const f = useCurrentFrame();
  const S = COMP[id];
  const dur = SCENES[id].dur;
  const hard = id === 'rewind' || id === 'instant'; // the rewind cuts in and out sharply
  const o = hard ? 1 : interpolate(f, [0, XF], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: o}}>
      <S f={f} />
      <div style={{display: 'none'}}>{dur}</div>
    </AbsoluteFill>
  );
};

export const Film: React.FC = () => {
  React.useState(() => loadFonts());
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {SCENE_IDS.map((id) => (
        <Sequence key={id} from={SCENES[id].from} durationInFrames={SCENES[id].dur + (id === 'end' ? 0 : XF)}>
          <Scene id={id} />
        </Sequence>
      ))}
      <Finish f={f} />
      <Audio src={staticFile(AUDIO.music)} volume={(x) => AUDIO.musicVolume * interpolate(x, [0, 10, TOTAL_FRAMES - 40, TOTAL_FRAMES], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
      <SfxTrack />
    </AbsoluteFill>
  );
};
