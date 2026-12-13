import React from 'react';
import {Composition, Folder} from 'remotion';
import {DURATION, MainSequence, SceneComp} from './Main';
import {FPS, TL} from './lib';

export const Root: React.FC = () => (
  <>
    <Composition id="Main-9x16" component={MainSequence} defaultProps={{layout: 'v' as const}} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />
    <Composition id="Main-16x9" component={MainSequence} defaultProps={{layout: 'h' as const}} durationInFrames={DURATION} fps={FPS} width={1920} height={1080} />
    <Folder name="Scenes">
      {TL.scenes.map((s, i) => (
        <Composition key={s.id} id={`Scene${i + 1}-${s.id}`} component={SceneComp} defaultProps={{id: s.id, layout: 'v' as const}} durationInFrames={Math.round(s.dur * FPS)} fps={FPS} width={1080} height={1920} />
      ))}
    </Folder>
  </>
);
