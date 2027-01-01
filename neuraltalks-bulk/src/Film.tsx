// Paper background, the stage, captions, voice, music and sound effects.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {AUDIO, C, S, SCENE_IDS, TOTAL_FRAMES, lineAt, wordAt} from './config';
import {loadFonts} from './lib/fonts';
import {Stage} from './Stage';
import {Captions} from './Captions';

type Cue = [frame: number, name: string, vol?: number];
const cues = (): Cue[] => {
  const c: Cue[] = [];
  SCENE_IDS.slice(1).forEach((id) => c.push([S(id) - 2, 'whooshSoft', 0.7]));
  c.push([8, 'pop', 0.8], [22, 'whoosh', 0.6]);
  for (let i = 0; i < 9; i++) c.push([40 + i * 4, 'tick', 0.3]);
  for (let i = 0; i < 4; i++) c.push([S('scene') + 10 + i * 6, 'pop', 0.5]);
  c.push([lineAt('problem', 1), 'pop', 0.7], [wordAt('problem', 1, 7) - 2, 'impact', 0.7]);
  c.push([lineAt('fix', 0), 'riser', 0.5], [lineAt('fix', 0) + 6, 'shimmer', 0.8], [wordAt('fix', 0, 7), 'pop', 0.7]);
  for (let i = 0; i < 4; i++) c.push([wordAt('list', 0, 6) + i * 3, 'tick', 0.6]);
  c.push([lineAt('template', 0), 'pop', 0.7], [wordAt('template', 0, 11), 'click', 0.6]);
  c.push([wordAt('send', 0, 1), 'click', 0.9], [wordAt('send', 0, 1) + 2, 'whoosh', 0.7], [wordAt('send', 0, 1) + 37, 'shimmer', 0.7]);
  for (let i = 0; i < 3; i++) c.push([wordAt('track', 0, i * 2) - 2, 'pop', 0.6]);
  c.push([lineAt('reply', 0) + 2, 'pop', 0.7], [wordAt('reply', 0, 7), 'pop', 0.9]);
  c.push([wordAt('result', 0, 6), 'shimmer', 0.7]);
  for (let i = 0; i < 4; i++) c.push([wordAt('cta', 1, 1) - 4 + i * 3, 'tick', 0.35]);
  c.push([wordAt('cta', 1, 3), 'click', 0.9], [wordAt('cta', 2, 2) + 4, 'click', 0.9], [wordAt('cta', 2, 2) + 5, 'shimmer', 0.6]);
  return c.filter(([f]) => f >= 0 && f < TOTAL_FRAMES);
};

export const Film: React.FC = () => {
  React.useState(() => loadFonts());
  const g = useCurrentFrame();
  const drift = 1 + 0.012 * Math.sin(g / 90);
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <AbsoluteFill style={{backgroundImage: `linear-gradient(${C.grid} 2px, transparent 2px), linear-gradient(90deg, ${C.grid} 2px, transparent 2px)`, backgroundSize: '60px 60px', backgroundPosition: '30px 30px'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, rgba(140,117,255,0.10), transparent 60%)'}} />
      <AbsoluteFill style={{transform: `scale(${drift})`}}>
        <Stage g={g} />
      </AbsoluteFill>
      <Captions />
      <Audio src={staticFile(AUDIO.voice)} volume={AUDIO.voiceVolume} />
      <Audio src={staticFile(AUDIO.music)} volume={(x) => AUDIO.musicVolume * interpolate(x, [0, 10, TOTAL_FRAMES - 40, TOTAL_FRAMES], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})} />
      {cues().map(([f, name, vol], i) => (
        <Sequence key={i} from={f} durationInFrames={60}>
          <Audio src={staticFile(`sfx/${name}.wav`)} volume={AUDIO.sfxVolume * (vol ?? 1)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
