import React from 'react';
import {Composition} from 'remotion';
import {Reel} from './Reel';
import {FPS, H, TL, W} from './lib';

export const RemotionRoot: React.FC = () => (
  <Composition id="Reel" component={Reel} durationInFrames={Math.round(TL.duration * FPS)} fps={FPS} width={W} height={H} />
);
