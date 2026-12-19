// Sound design on the beats (files synthesised by scripts/make_sfx.py). Kept low under the voice.
import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {AUDIO, SCENES, lineAt, wordAt} from './config';

type Cue = [frame: number, file: string, vol: number];
const at = (id: keyof typeof SCENES, f: number) => SCENES[id].from + f;

const W = wordAt;
const L = lineAt;
const CUES: Cue[] = [
  // transitions
  [at('poster', -6), 'whoosh', 0.5],
  [at('reach', 0), 'impact', 0.25],
  ...[0, 2, 4].map((k): Cue => [at('reach', k), 'tick', 0.3]),
  [at('trust', -6), 'whoosh', 0.45],
  [at('brand', -6), 'riser', 0.3],
  [at('brand', -2), 'whooshSoft', 0.45],
  [at('proof', -6), 'whoosh', 0.45],
  [at('services', -6), 'whoosh', 0.5],
  [at('problem', 0), 'impact', 0.25],
  ...[0, 2, 4].map((k): Cue => [at('problem', k), 'tick', 0.3]),
  [at('cta', -8), 'riser', 0.3],
  [at('cta', -4), 'whoosh', 0.4],
  // hook
  [at('hook', 0), 'whooshSoft', 0.35],
  [at('hook', 12), 'pop', 0.5],
  ...[8, 10, 12, 14, 16, 18].map((x): Cue => [at('hook', x), 'tick', 0.18]),
  [at('hook', W('hook', 0, 2) - 3), 'impact', 0.45],
  ...Array.from({length: 10}).map((_, i): Cue => [at('hook', W('hook', 0, 2) + 2 + Math.round(i * 1.6)), 'tick', 0.15]),
  [at('hook', W('hook', 0, 6)), 'impact', 0.65],
  ...Array.from({length: 6}).map((_, i): Cue => [at('hook', W('hook', 0, 6) + i * 3), 'click', 0.25]),
  [at('hook', L('hook', 1) + 2), 'riser', 0.25],
  // poster
  ...Array.from({length: 9}).map((_, i): Cue => [at('poster', W('poster', 0, 5) + 2 + i * 5), 'pop', 0.35]),
  [at('poster', W('poster', 0, 9) - 4), 'whooshSoft', 0.4],
  [at('poster', SCENES.poster.dur - 10), 'impact', 0.4],
  // reach
  [at('reach', W('reach', 0, 4) - 6), 'riser', 0.35],
  ...Array.from({length: 10}).map((_, i): Cue => [at('reach', W('reach', 0, 4) - 4 + i * 3), 'tick', 0.15]),
  [at('reach', W('reach', 0, 7) - 6), 'whoosh', 0.4],
  [at('reach', W('reach', 0, 8) + 2), 'impact', 0.65],
  // trust
  [at('trust', 2), 'pop', 0.4],
  [at('trust', W('trust', 0, 3) - 6), 'whooshSoft', 0.4],
  [at('trust', W('trust', 0, 3)), 'impact', 0.4],
  [at('trust', W('trust', 1, 4) - 6), 'whooshSoft', 0.4],
  [at('trust', W('trust', 1, 4)), 'impact', 0.45],
  [at('trust', W('trust', 1, 4) + 2), 'shimmer', 0.4],
  // brand
  [at('brand', 3), 'impact', 0.6],
  [at('brand', 5), 'shimmer', 0.55],
  [at('brand', W('brand', 0, 3) - 2), 'whooshSoft', 0.4],
  // proof
  [at('proof', W('proof', 0, 0)), 'impact', 0.5],
  ...Array.from({length: 12}).map((_, i): Cue => [at('proof', W('proof', 0, 3) - 2 + Math.round(i * 1.5)), 'tick', 0.15]),
  [at('proof', W('proof', 0, 3) + 4), 'impact', 0.6],
  // services
  [at('services', 2), 'whooshSoft', 0.35],
  [at('services', W('services', 0, 3)), 'click', 0.5],
  [at('services', W('services', 0, 3) + 4), 'click', 0.5],
  [at('services', L('services', 1) - 8), 'whoosh', 0.45],
  [at('services', L('services', 1) + 6), 'shimmer', 0.35],
  [at('services', L('services', 2) - 8), 'whoosh', 0.45],
  ...Array.from({length: 7}).map((_, i): Cue => [at('services', L('services', 2) + 6 + i * 3), 'pop', 0.18]),
  [at('services', L('services', 3) - 8), 'whoosh', 0.45],
  [at('services', L('services', 3) + 6), 'riser', 0.4],
  [at('services', W('services', 3, 4)), 'impact', 0.75],
  [at('services', W('services', 3, 4) + 2), 'whoosh', 0.45],
  // problem
  ...Array.from({length: 8}).map((_, i): Cue => [at('problem', 10 + i * 14), 'tick', 0.12]),
  [at('problem', W('problem', 0, 11)), 'click', 0.45],
  [at('problem', L('problem', 1) - 6), 'whooshSoft', 0.4],
  [at('problem', W('problem', 1, 3)), 'shimmer', 0.45],
  [at('problem', L('problem', 2) - 6), 'whoosh', 0.45],
  [at('problem', W('problem', 2, 1) + 2), 'impact', 0.7],
  // cta
  [at('cta', 2), 'whooshSoft', 0.35],
  [at('cta', W('cta', 0, 1) - 6), 'shimmer', 0.35],
  [at('cta', W('cta', 0, 1) + 12), 'click', 0.65],
  [at('cta', W('cta', 0, 1) + 13), 'pop', 0.45],
  [at('cta', SCENES.cta.dur - 36), 'shimmer', 0.35],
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
