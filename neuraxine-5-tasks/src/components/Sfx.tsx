import React from 'react';
import {Audio, Sequence, staticFile} from 'remotion';

/** soft UI sound at a scene-relative frame. tick = card flip, pop = bubbles / stars */
export const Sfx: React.FC<{at: number; k: 'tick' | 'pop'; volume?: number}> = ({at, k, volume}) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={15} layout="none">
    <Audio src={staticFile(`sfx/${k}.wav`)} volume={volume ?? (k === 'tick' ? 0.55 : 0.45)} />
  </Sequence>
);
