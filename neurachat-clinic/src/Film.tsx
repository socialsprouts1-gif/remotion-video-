// Assembles the scenes with short cross-dissolves, the voice, music bed, sound effects, captions and the film finish.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {AUDIO, SCENES, SCENE_IDS, SceneId, TOTAL_FRAMES} from './config';
import {loadFonts} from './lib/fonts';
import {Booking, Calls, Crm, End, Hook, Night, NoShow, Payoff, Recall, Reminders, Result, Switch} from './Scenes';
import {SfxTrack} from './SfxTrack';
import {Captions} from './Captions';
import {Finish} from './parts/UI';

const COMP: Record<SceneId, React.FC<{f: number}>> = {hook: Hook, calls: Calls, night: Night, noshow: NoShow, switch: Switch, booking: Booking, reminder: Reminders, recall: Recall, crm: Crm, result: Result, payoff: Payoff, end: End};
const XF = 8;

const Scene: React.FC<{id: SceneId}> = ({id}) => {
  const f = useCurrentFrame();
  const S = COMP[id];
  const hard = id === 'switch';
  const o = hard ? 1 : interpolate(f, [0, XF], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill style={{opacity: o}}>
      <S f={f} />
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
      <Finish f={f} grain={0.06} vignette={0.25} />
      <Captions />
      <Audio src={staticFile(AUDIO.voice)} volume={AUDIO.voiceVolume} />
      <Audio src={staticFile(AUDIO.music)} volume={(x) => AUDIO.musicVolume * interpolate(x, [0, 10, TOTAL_FRAMES - 40, TOTAL_FRAMES], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
      <SfxTrack />
    </AbsoluteFill>
  );
};
