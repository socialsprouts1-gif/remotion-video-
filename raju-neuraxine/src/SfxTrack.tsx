// Sound effects placed on the story beats (files synthesised by scripts/make_sfx.py).
import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';
import {AUDIO, SCENES, SECTION_IDS, VIDEO, cue, wordAt} from './config';

const fr = (s: number) => Math.round(s * VIDEO.fps);
type Cue = [frame: number, file: string, vol: number];

const cues = (): Cue[] => {
  const at = (id: keyof typeof SCENES, s: number) => SCENES[id].from + fr(s);
  const list: Cue[] = [];
  SECTION_IDS.slice(1).forEach((id) => list.push([SCENES[id].from - 3, id === 'reveal' || id === 'missed' ? 'whoosh' : 'whooshSoft', 0.5]));
  list.push([at('announce', wordAt('announce', 0, 'late') - 0.3), 'tick', 0.8]);
  list.push([at('announce', wordAt('announce', 0, 'late') - 0.1), 'impact', 0.5]);
  list.push([at('stall', 1.2), 'whooshSoft', 0.6]);
  list.push([at('stall', 2.0), 'pop', 0.7]);
  for (let i = 0; i < 8; i++) list.push([at('clock', 0.3 + i * 0.45), 'tick', 0.35]);
  list.push([at('clock', wordAt('clock', 0, 'teen atthaees') - 0.05), 'impact', 0.95]);
  list.push([at('missed', 0), 'riser', 0.5]);
  list.push([at('missed', cue('missed', 1) + 1.0), 'impact', 0.5]);
  for (const w of ['ek ne', 'ek busy', 'ek switch']) list.push([at('calls', wordAt('calls', 0, w)), 'whooshSoft', 0.6]);
  for (let i = 0; i < 10; i++) list.push([at('calls', cue('calls', 1) - 0.15 + (i * 3 + 8) / 30), 'click', 0.45]);
  list.push([at('ping', wordAt('ping', 0, 'message') - 0.1), 'shimmer', 0.9]);
  list.push([at('ping', wordAt('ping', 0, 'message') - 0.1), 'pop', 0.9]);
  for (let i = 0; i < 3; i++) list.push([at('chat', cue('chat', i)), 'pop', 0.7]);
  list.push([at('chat', cue('chat', 2, 'end') - 0.2), 'pop', 0.7]);
  list.push([at('taxi', 0.2), 'whoosh', 0.7]);
  list.push([at('twist', 1.0), 'impact', 0.6]);
  list.push([at('reveal', 0), 'riser', 0.6]);
  list.push([at('reveal', wordAt('reveal', 0, 'neuraxine') - 0.1), 'impact', 0.8]);
  list.push([at('reveal', wordAt('reveal', 0, 'neuraxine') - 0.05), 'shimmer', 0.9]);
  for (const w of ['busy', 'gaadi', 'so rahe']) list.push([at('cta', wordAt('cta', 0, w)), 'whooshSoft', 0.5]);
  for (let i = 0; i < 3; i++) list.push([at('cta', wordAt('cta', 0, 'customer') + i * 0.13), 'pop', 0.5]);
  list.push([at('cta', cue('cta', 1) - 0.15), 'shimmer', 0.7]);
  return list;
};

export const SfxTrack: React.FC = () => (
  <>
    {cues().map(([f, file, v], i) => (
      <Sequence key={i} from={Math.max(0, f)} durationInFrames={VIDEO.fps * 3}>
        <Audio src={staticFile(`sfx/${file}.wav`)} volume={v * AUDIO.sfxVolume} />
      </Sequence>
    ))}
  </>
);
