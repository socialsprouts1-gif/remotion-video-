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
  for (let i = 0; i < 14; i++) c.push([14 + i * 9, 'tick', 0.35]);
  c.push([wordAt('hook', 0, 6), 'pop', 0.8]);
  [0, 1, 2].forEach((n) => c.push([lineAt('scene', n) - 4, 'pop', 0.8]));
  c.push([wordAt('problem', 0, 4), 'impact', 0.5], [wordAt('problem', 1, 6), 'click', 0.7]);
  c.push([lineAt('fix', 0), 'riser', 0.5], [lineAt('fix', 0) + 6, 'shimmer', 0.8], [wordAt('fix', 0, 6), 'pop', 0.7]);
  c.push([lineAt('reply', 0) + 2, 'pop', 0.7], [wordAt('reply', 0, 6), 'pop', 0.9]);
  [0, 1, 2, 3].forEach((i) => c.push([lineAt('order', 0) + 10 + i * 12, 'tick', 0.6]));
  c.push([lineAt('product', 0), 'pop', 0.7], [wordAt('product', 0, 3), 'click', 0.6], [wordAt('product', 0, 5), 'pop', 0.6]);
  c.push([wordAt('cart', 0, 3), 'tick', 0.6], [wordAt('cart', 0, 6) - 2, 'pop', 0.9]);
  [0, 1, 2].forEach((i) => c.push([lineAt('inbox', 0) + 2 + i * 9, 'pop', 0.6]));
  c.push([wordAt('result', 0, 3), 'click', 0.6], [wordAt('result', 0, 5), 'shimmer', 0.7]);
  for (let i = 0; i < 10; i++) c.push([wordAt('cta', 1, 1) - 6 + Math.floor(i * 2.2), 'tick', 0.3]);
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
