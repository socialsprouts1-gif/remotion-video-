import React from 'react';
import {Composition} from 'remotion';
import {DURATION, FPS, Main} from './Main';

export const Root: React.FC = () => <Composition id="NeuraClaudeMotion" component={Main} durationInFrames={DURATION} fps={FPS} width={1080} height={1920} />;
