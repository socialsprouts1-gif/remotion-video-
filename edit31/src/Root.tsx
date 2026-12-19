import React from 'react';
import {Composition} from 'remotion';
import {Film} from './Film';
import TL from './timeline.json';

export const RemotionRoot: React.FC = () => (
  <Composition id="Film" component={Film} durationInFrames={Math.round(TL.duration * TL.fps)} fps={TL.fps} width={1920} height={1080} />
);
