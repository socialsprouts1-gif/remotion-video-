import React from 'react';
import {Composition} from 'remotion';
import {Main, SceneShell, T} from './Main';

export const Root: React.FC = () => (
  <>
    <Composition id="Main9x16" component={Main} durationInFrames={T.frames} fps={T.fps} width={1080} height={1920} defaultProps={{audio: true}} />
    {T.scenes.map((s, i) => (
      <Composition key={s.id} id={`S${i + 1}-${s.id}`} component={SceneShell} durationInFrames={s.frames} fps={T.fps} width={1080} height={1920} defaultProps={{id: s.id, standalone: true}} />
    ))}
  </>
);
