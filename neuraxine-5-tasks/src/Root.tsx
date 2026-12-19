import React from 'react';
import {Composition} from 'remotion';
import {HOOK_DURATION} from './scenes/Hook';
import {Cover, Main, TOTAL} from './Main';
import {FPS} from './anim';

export const Root: React.FC = () => (
  <>
    <Composition id="FiveTasks" component={Main} durationInFrames={TOTAL} fps={FPS} width={1080} height={1920} />
    <Composition id="Cover" component={Cover} durationInFrames={HOOK_DURATION} fps={FPS} width={1080} height={1920} />
  </>
);
