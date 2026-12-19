import React from 'react';
import {Composition} from 'remotion';
import {Main, SceneShell, T} from './Main';
import type {SceneId} from './content';

const names: Record<SceneId, string> = {
  hook: 'S1-Hook',
  fearLoss: 'S2-FearOrdersLost',
  fearProblems: 'S3-FearProblems',
  benefits: 'S4-Benefits',
  result: 'S5-Result',
  price: 'S6-Price',
  why: 'S7-WhyUs',
  cta: 'S8-CTA',
};

export const Root: React.FC = () => (
  <>
    <Composition id="Main9x16" component={Main} durationInFrames={T.frames} fps={T.fps} width={1080} height={1920} defaultProps={{audio: true}} />
    <Composition id="Main16x9" component={Main} durationInFrames={T.frames} fps={T.fps} width={1920} height={1080} defaultProps={{audio: true}} />
    {T.scenes.map((s) => (
      <Composition key={s.id} id={names[s.id]} component={SceneShell} durationInFrames={s.frames} fps={T.fps} width={1080} height={1920} defaultProps={{id: s.id, standalone: true}} />
    ))}
  </>
);
