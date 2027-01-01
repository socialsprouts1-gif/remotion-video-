import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {C, FPS, H, S, sceneAt, TL, W, LINES} from './lib';
import {shotAt} from './shots';
import {World} from './three/World';
import {sceneOverlay} from './overlays';
import {Captions} from './ui';
import {wordAt} from './lib';

const BOUNDS = LINES.map((_, i) => S(i)).slice(1);

export const Reel: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const i = sceneAt(t);
  const shot = shotAt(t);
  const flip8 = S(8) + (S(9) - S(8)) * 0.5;
  const whip = Math.max(0, ...[...BOUNDS, flip8].map((b) => 1 - Math.abs(t - b) / 0.2));
  const nc = wordAt(0, 'Neura');
  const town = {busy: i === 0, happy: t > nc, onPhone: i === 8};
  const bg =
    shot.set === 'home' && shot.night
      ? 'radial-gradient(120% 80% at 50% 40%, #3B3F74 0%, #1D1F3F 100%)'
      : i === 9 || i === 10
        ? `radial-gradient(110% 70% at 50% 40%, #FFF6DF 0%, ${C.sun} 100%)`
        : `radial-gradient(120% 80% at 50% 35%, #FFD66B 0%, ${C.sun} 55%, ${C.sunDeep} 100%)`;
  return (
    <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
      <AbsoluteFill style={{filter: `blur(${whip * 18}px)`, transform: `scale(${1 + whip * 0.07})`}}>
        {shot.set !== 'none' && (
          <AbsoluteFill style={{filter: shot.blur ? `blur(${shot.blur}px) brightness(0.92)` : undefined}}>
            <ThreeCanvas width={W} height={H} shadows gl={{antialias: true, alpha: true}} style={{position: 'absolute', inset: 0}}>
              <World shot={shot} t={t} town={town} homeNod={0} />
            </ThreeCanvas>
          </AbsoluteFill>
        )}
        {sceneOverlay(i, t, shot)}
      </AbsoluteFill>
      <Captions t={t} />
      <Audio src={staticFile('audio/score.wav')} />
      {TL.voice && (
        <Sequence from={Math.round(0.5 * FPS)} layout="none">
          <Audio src={staticFile('audio/voice.mp3')} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
