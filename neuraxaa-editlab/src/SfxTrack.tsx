// Sound design on the beats (files synthesised by scripts/make_sfx.py). Kept low under the voice.
import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {AUDIO, SCENES, lineAt, wordAt} from './config';

type Cue = [frame: number, file: string, vol: number];
const at = (id: keyof typeof SCENES, f: number) => SCENES[id].from + f;

const CUES: Cue[] = [
  // transitions
  [at('truth', 0), 'impact', 0.25],
  ...[0, 2, 4].map((k): Cue => [at('truth', k), 'tick', 0.3]),
  [at('frame', -6), 'whoosh', 0.45],
  [at('problem', -6), 'whoosh', 0.5],
  [at('solution', -4), 'whooshSoft', 0.45],
  [at('demo', -6), 'whoosh', 0.45],
  [at('cta', -8), 'riser', 0.35],
  [at('cta', -4), 'whoosh', 0.4],
  // hook
  [at('hook', 0), 'whooshSoft', 0.4],
  ...[6, 8, 10, 12].map((x): Cue => [at('hook', x), 'tick', 0.22]),
  [at('hook', 28), 'whooshSoft', 0.3],
  [at('hook', lineAt('hook', 1) - 16), 'riser', 0.35],
  [at('hook', lineAt('hook', 1) - 4), 'whoosh', 0.5],
  ...Array.from({length: 6}).map((_, i): Cue => [at('hook', lineAt('hook', 1) + 2 + i * 4), 'tick', 0.2]),
  [at('hook', wordAt('hook', 1, 6)), 'impact', 0.7],
  // truth
  ...[5, 6, 9].map((w): Cue => [at('truth', wordAt('truth', 0, w) - 5), 'whooshSoft', 0.4]),
  ...[0, 1, 2].map((i): Cue => [at('truth', wordAt('truth', 0, 11) - 16 + i * 3), 'click', 0.4]),
  [at('truth', wordAt('truth', 0, 11) - 4), 'impact', 0.6],
  // frame
  [at('frame', 0), 'riser', 0.3],
  [at('frame', wordAt('frame', 0, 2)), 'impact', 0.55],
  [at('frame', wordAt('frame', 0, 2) + 2), 'shimmer', 0.35],
  ...Array.from({length: 5}).map((_, i): Cue => [at('frame', wordAt('frame', 1, 3) + i * 9), 'tick', 0.3]),
  [at('frame', wordAt('frame', 1, 10) - 6), 'whooshSoft', 0.35],
  // problem
  [at('problem', wordAt('problem', 0, 3) - 6), 'riser', 0.3],
  ...Array.from({length: 10}).map((_, i): Cue => [at('problem', wordAt('problem', 0, 3) + i * 5), 'tick', 0.15]),
  [at('problem', wordAt('problem', 1, 2) - 4), 'whoosh', 0.4],
  [at('problem', wordAt('problem', 1, 2) + 8), 'pop', 0.4],
  [at('problem', wordAt('problem', 1, 2) + 24), 'whoosh', 0.4],
  [at('problem', wordAt('problem', 1, 2) + 30), 'impact', 0.6],
  // solution
  [at('solution', lineAt('solution', 1) - 6), 'whoosh', 0.35],
  ...Array.from({length: 11}).map((_, i): Cue => [at('solution', lineAt('solution', 1) + Math.round(i * i * 0.28)), 'tick', 0.2]),
  [at('solution', lineAt('solution', 1) + 34), 'impact', 0.4],
  [at('solution', lineAt('solution', 1) + 36), 'shimmer', 0.45],
  [at('solution', lineAt('solution', 2) + 6), 'impact', 0.5],
  [at('solution', lineAt('solution', 3) + 4), 'whooshSoft', 0.45],
  [at('solution', lineAt('solution', 3) + 26), 'pop', 0.35],
  // demo
  [at('demo', 2), 'whooshSoft', 0.35],
  [at('demo', lineAt('demo', 1) - 2), 'whooshSoft', 0.45],
  [at('demo', lineAt('demo', 1) + 3), 'whooshSoft', 0.4],
  [at('demo', lineAt('demo', 2) + 2), 'whoosh', 0.5],
  [at('demo', lineAt('demo', 2) + 12), 'impact', 0.45],
  [at('demo', lineAt('demo', 2) + 14), 'shimmer', 0.45],
  ...Array.from({length: 5}).map((_, i): Cue => [at('demo', lineAt('demo', 2) + 18 + i * 6), 'pop', 0.18]),
  // cta
  [at('cta', 2), 'impact', 0.35],
  [at('cta', 12), 'shimmer', 0.4],
  [at('cta', 44), 'shimmer', 0.3],
  [at('cta', lineAt('cta', 1) - 2), 'whooshSoft', 0.35],
  [at('cta', lineAt('cta', 1) + 18), 'click', 0.65],
  [at('cta', lineAt('cta', 1) + 19), 'pop', 0.4],
  [at('cta', lineAt('cta', 2)), 'whooshSoft', 0.4],
  ...Array.from({length: 12}).map((_, i): Cue => [at('cta', lineAt('cta', 2) + 12 + i * 5), 'tick', 0.12]),
];

export const SfxTrack: React.FC = () => (
  <>
    {CUES.map(([from, file, vol], i) => (
      <Sequence key={i} from={Math.max(0, from)} durationInFrames={90}>
        <Audio src={staticFile(`sfx/${file}.wav`)} volume={vol * AUDIO.sfxVolume} />
      </Sequence>
    ))}
  </>
);
