import React from 'react';
import {Composition} from 'remotion';
import {Film} from './Film';
import TL from './timeline.json';

const frames = Math.round(TL.duration * TL.fps);

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="Film" component={Film} durationInFrames={frames} fps={TL.fps} width={1920} height={1080} defaultProps={{vertical: false}} />
    <Composition id="FilmVertical" component={Film} durationInFrames={frames} fps={TL.fps} width={1080} height={1920} defaultProps={{vertical: true}} />
  </>
);
