// Sound design on the story beats (files synthesised by scripts/make_sfx.py).
import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {AUDIO, SCENES, VIDEO} from './config';

type Cue = [frame: number, file: string, vol: number];
const at = (id: keyof typeof SCENES, f: number) => SCENES[id].from + f;

const CUES: Cue[] = [
  // hook: bubbles popping in, faster and faster
  ...Array.from({length: 16}).map((_, i): Cue => [at('hook', 2 + Math.round(i * 5.4)), 'pop', 0.18 + (i % 3) * 0.05]),
  [at('hook', 88), 'whoosh', 0.45],
  [at('shop', 0), 'impact', 0.35],
  ...Array.from({length: 7}).map((_, i): Cue => [at('shop', 18 + i * 15), 'tick', 0.3]),
  [at('shop', 50), 'pop', 0.4],
  [at('flood', 2), 'riser', 0.35],
  ...Array.from({length: 9}).map((_, i): Cue => [at('flood', 28 + i * 13), 'click', 0.55]),
  [at('clock', 4), 'whooshSoft', 0.45],
  ...Array.from({length: 8}).map((_, i): Cue => [at('clock', 12 + i * 12), 'tick', 0.45]),
  [at('miss', 8), 'shimmer', 0.3],
  ...Array.from({length: 8}).map((_, i): Cue => [at('miss', 34 + i * 7), 'pop', 0.15]),
  [at('miss', 96), 'impact', 0.55],
  [at('switch', 0), 'riser', 0.5],
  [at('switch', 6), 'whoosh', 0.55],
  [at('switch', 22), 'shimmer', 0.6],
  [at('sort', 34), 'whooshSoft', 0.5],
  ...Array.from({length: 7}).map((_, i): Cue => [at('sort', 38 + i * 11), 'tick', 0.35]),
  [at('sort', 128), 'riser', 0.4],
  [at('sort', 152), 'impact', 0.5],
  [at('crm', 4), 'whooshSoft', 0.4],
  [at('crm', 54), 'whooshSoft', 0.4],
  [at('crm', 96), 'whooshSoft', 0.4],
  [at('crm', 122), 'shimmer', 0.6],
  [at('crm', 122), 'pop', 0.6],
  [at('calm', 20), 'pop', 0.4],
  [at('calm', 34), 'pop', 0.4],
  [at('calm', 48), 'pop', 0.4],
  [at('payoff', 28), 'impact', 0.4],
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
