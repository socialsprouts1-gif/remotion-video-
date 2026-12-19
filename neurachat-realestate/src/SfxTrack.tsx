// Sound design on the beats (files synthesised by scripts/make_sfx.py). Kept low under the voice.
import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {AUDIO, SCENES, VIDEO, lineAt} from './config';

type Cue = [frame: number, file: string, vol: number];
const at = (id: keyof typeof SCENES, f: number) => SCENES[id].from + f;

const CUES: Cue[] = [
  ...Array.from({length: 9}).map((_, i): Cue => [at('hook', 6 + Math.round(i * 8.4)), 'pop', 0.16]),
  [at('hook', lineAt('hook', 1) + 6), 'impact', 0.45],
  ...Array.from({length: 6}).map((_, i): Cue => [at('flood', 4 + i * 10), 'tick', 0.3]),
  [at('late', 14), 'pop', 0.4],
  [at('late', lineAt('late', 1) - 4), 'whoosh', 0.4],
  [at('late', lineAt('late', 1) + 30), 'pop', 0.35],
  ...[0, 1, 2].map((i): Cue => [at('late', lineAt('late', 2) + 10 + i * 10), 'tick', 0.4]),
  ...[0, 1, 2].map((i): Cue => [at('visits', 30 + i * 10), 'tick', 0.45]),
  [at('visits', 60), 'impact', 0.3],
  [at('switch', 0), 'riser', 0.4],
  [at('switch', 4), 'whoosh', 0.45],
  [at('switch', 16), 'shimmer', 0.5],
  [at('instant', lineAt('instant', 0) + 2), 'pop', 0.35],
  [at('instant', lineAt('instant', 0) + 26), 'pop', 0.35],
  [at('instant', lineAt('instant', 0) + 52), 'whooshSoft', 0.35],
  [at('instant', lineAt('instant', 1) + 34), 'click', 0.55],
  [at('instant', lineAt('instant', 1) + 86), 'click', 0.55],
  [at('instant', lineAt('instant', 1) + 94), 'shimmer', 0.45],
  [at('visit', 10), 'whooshSoft', 0.35],
  [at('visit', lineAt('visit', 1)), 'whooshSoft', 0.35],
  [at('visit', lineAt('visit', 1) + 30), 'click', 0.55],
  [at('visit', lineAt('visit', 1) + 44), 'whooshSoft', 0.35],
  ...[0, 1, 2, 3].map((i): Cue => [at('nurture', 4 + i * 16), 'pop', 0.3]),
  [at('crm', 26), 'whooshSoft', 0.4],
  [at('result', 6), 'riser', 0.3],
  [at('result', 40), 'pop', 0.35],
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
