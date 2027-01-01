// Sound design on the story beats (files synthesised by scripts/make_sfx.py).
import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {AUDIO, SCENES, VIDEO} from './config';

type Cue = [frame: number, file: string, vol: number];
const at = (id: keyof typeof SCENES, f: number) => SCENES[id].from + f;

const CUES: Cue[] = [
  [at('hook', 8), 'pop', 0.55],
  [at('night', 44), 'whooshSoft', 0.5],
  [at('night', 50), 'tick', 0.5],
  ...[0, 1, 2, 3, 4].map((i): Cue => [at('busy', 16 + i * 11), 'pop', 0.3]),
  [at('busy', 86), 'shimmer', 0.35],
  [at('wait', 0), 'tick', 0.45],
  [at('wait', 46), 'tick', 0.45],
  [at('wait', 96), 'tick', 0.45],
  [at('wait', 104), 'pop', 0.7],
  [at('late', 14), 'whooshSoft', 0.4],
  [at('late', 52), 'pop', 0.55],
  [at('late', 62), 'impact', 0.45],
  [at('rewind', 0), 'riser', 0.6],
  [at('rewind', 48), 'impact', 0.55],
  [at('instant', 4), 'whooshSoft', 0.45],
  [at('instant', 34), 'pop', 0.7],
  [at('instant', 84), 'whooshSoft', 0.35],
  [at('instant', 106), 'pop', 0.5],
  [at('instant', 130), 'pop', 0.5],
  [at('instant', 166), 'click', 0.8],
  [at('instant', 184), 'whooshSoft', 0.35],
  [at('followup', 22), 'whoosh', 0.4],
  ...[0, 1, 2].map((i): Cue => [at('followup', 64 + i * 24), 'tick', 0.55]),
  [at('morning', 26), 'pop', 0.7],
  [at('morning', 92), 'whooshSoft', 0.45],
  [at('morning', 108), 'shimmer', 0.6],
  [at('end', 10), 'shimmer', 0.55],
  [at('end', 44), 'pop', 0.5],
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
