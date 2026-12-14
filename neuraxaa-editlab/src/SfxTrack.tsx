// Sound design on the beats (files synthesised by scripts/make_sfx.py). Kept low under the voice.
import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {AUDIO, SCENES, lineAt, wordAt} from './config';

type Cue = [frame: number, file: string, vol: number];
const at = (id: keyof typeof SCENES, f: number) => SCENES[id].from + f;

const CUES: Cue[] = [
  [at('hook', 2), 'whooshSoft', 0.4],
  [at('hook', 8), 'whooshSoft', 0.3],
  [at('hook', 30), 'tick', 0.35],
  [at('hook', lineAt('hook', 1) - 8), 'whoosh', 0.4],
  ...Array.from({length: 6}).map((_, i): Cue => [at('hook', lineAt('hook', 1) + 2 + i * 4), 'tick', 0.2]),
  [at('hook', wordAt('hook', 1, 6)), 'impact', 0.6],
  ...[5, 6, 9].map((w): Cue => [at('truth', wordAt('truth', 0, w) - 4), 'whooshSoft', 0.35]),
  ...[0, 1, 2].map((i): Cue => [at('truth', wordAt('truth', 0, 11) + i * 4), 'click', 0.4]),
  [at('frame', 0), 'riser', 0.35],
  [at('frame', wordAt('frame', 0, 2)), 'impact', 0.45],
  [at('frame', wordAt('frame', 0, 2) + 2), 'shimmer', 0.35],
  [at('frame', wordAt('frame', 1, 3)), 'tick', 0.4],
  [at('problem', wordAt('problem', 0, 3) - 6), 'riser', 0.25],
  [at('problem', wordAt('problem', 1, 2)), 'pop', 0.4],
  [at('problem', wordAt('problem', 1, 2) + 26), 'impact', 0.4],
  [at('solution', 2), 'whoosh', 0.4],
  ...Array.from({length: 10}).map((_, i): Cue => [at('solution', lineAt('solution', 1) + i * 3), 'tick', 0.18]),
  [at('solution', lineAt('solution', 1) + 30), 'shimmer', 0.45],
  [at('solution', lineAt('solution', 2) + 4), 'impact', 0.4],
  [at('solution', lineAt('solution', 3) + 4), 'pop', 0.4],
  [at('demo', 2), 'whooshSoft', 0.35],
  [at('demo', lineAt('demo', 1) - 2), 'whoosh', 0.4],
  [at('demo', lineAt('demo', 2) + 4), 'whoosh', 0.45],
  [at('demo', lineAt('demo', 2) + 16), 'impact', 0.35],
  [at('demo', lineAt('demo', 2) + 10), 'shimmer', 0.45],
  [at('cta', 4), 'riser', 0.3],
  [at('cta', 18), 'shimmer', 0.45],
  [at('cta', lineAt('cta', 1) + 18), 'click', 0.6],
  [at('cta', lineAt('cta', 2)), 'pop', 0.4],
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
