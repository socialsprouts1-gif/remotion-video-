// Sound design on the beats (files synthesised by scripts/make_sfx.py). Kept low under the voice.
import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {AUDIO, SCENES, VIDEO, lineAt} from './config';

type Cue = [frame: number, file: string, vol: number];
const at = (id: keyof typeof SCENES, f: number) => SCENES[id].from + f;

const CUES: Cue[] = [
  ...Array.from({length: 8}).map((_, i): Cue => [at('hook', 2 + i * 5), 'pop', 0.18]),
  [at('hook', lineAt('hook', 1) - 6), 'whoosh', 0.4],
  ...Array.from({length: 7}).map((_, i): Cue => [at('calls', 6 + i * 13), 'tick', 0.35]),
  [at('calls', lineAt('calls', 1)), 'impact', 0.3],
  [at('night', 26), 'pop', 0.4],
  [at('night', lineAt('night', 1) - 8), 'whooshSoft', 0.4],
  [at('night', lineAt('night', 1) + 10), 'click', 0.5],
  [at('night', lineAt('night', 2) + 34), 'pop', 0.4],
  ...[0, 1, 2, 3].map((i): Cue => [at('noshow', lineAt('noshow', 0) + 40 + i * 9), 'tick', 0.4]),
  [at('noshow', lineAt('noshow', 1) - 10), 'impact', 0.35],
  [at('switch', 0), 'riser', 0.4],
  [at('switch', 4), 'whoosh', 0.45],
  [at('switch', 16), 'shimmer', 0.5],
  [at('booking', lineAt('booking', 0) + 18), 'pop', 0.4],
  [at('booking', lineAt('booking', 0) + 44), 'pop', 0.4],
  [at('booking', lineAt('booking', 1) + 50), 'click', 0.6],
  [at('booking', lineAt('booking', 1) + 66), 'pop', 0.4],
  [at('booking', lineAt('booking', 1) + 80), 'shimmer', 0.45],
  [at('reminder', 18), 'whooshSoft', 0.35],
  [at('reminder', 48), 'whooshSoft', 0.35],
  [at('reminder', lineAt('reminder', 1) + 18), 'click', 0.6],
  [at('reminder', lineAt('reminder', 1) + 40), 'shimmer', 0.4],
  ...Array.from({length: 6}).map((_, i): Cue => [at('recall', 6 + i * 7), 'tick', 0.3]),
  [at('recall', 52), 'pop', 0.45],
  [at('crm', 0), 'whooshSoft', 0.4],
  [at('result', 4), 'riser', 0.3],
  [at('result', 30), 'pop', 0.35],
  [at('payoff', 6), 'shimmer', 0.35],
  [at('end', 8), 'shimmer', 0.45],
  [at('end', 30), 'pop', 0.4],
];

export const SfxTrack: React.FC = () => (
  <>
    {CUES.map(([f, file, v], i) => (
      <Sequence key={i} from={Math.max(0, f)} durationInFrames={VIDEO.fps * 3}>
        <Audio src={staticFile(`sfx/${file}.wav`)} volume={v * AUDIO.sfxVolume} />
      </Sequence>
    ))}
  </>
);
