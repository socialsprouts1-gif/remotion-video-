import React from 'react';
import {Audio, getStaticFiles, interpolate, staticFile} from 'remotion';
import {voDistance} from './subtitleTiming';

const has = (name: string) => getStaticFiles().some((f) => f.name === name);

const DUCKED = 0.1; // −20 dB under the voice-over
const OPEN = 0.25; // between lines
const NO_VO = 0.4; // music level when no vo.mp3 is present
const RAMP = 8; // frames

/** public/vo.mp3 and public/music.mp3 are picked up automatically when present */
export const AudioLayer: React.FC<{total: number}> = ({total}) => {
  const vo = has('vo.mp3');
  const music = has('music.mp3');
  return (
    <>
      {vo && <Audio src={staticFile('vo.mp3')} />}
      {music && (
        <Audio
          src={staticFile('music.mp3')}
          loop
          volume={(f) => {
            const fade = interpolate(f, [0, 10, total - 24, total], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
            if (!vo) return NO_VO * fade;
            const d = voDistance(f);
            return (DUCKED + (OPEN - DUCKED) * Math.min(1, d / RAMP)) * fade;
          }}
        />
      )}
    </>
  );
};
