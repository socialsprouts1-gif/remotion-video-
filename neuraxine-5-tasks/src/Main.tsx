import React from 'react';
import {AbsoluteFill, Series} from 'remotion';
import {C} from './theme';
import {useFonts} from './fonts';
import {SCENES, TOTAL} from './scenes';
import {Hook} from './scenes/Hook';
import {Subtitles} from './components/Subtitles';
import {Wordmark} from './components/Wordmark';
import {AudioLayer} from './components/AudioLayer';
import {DotGrid, Grain} from './components/Atmos';
import {Hud} from './components/Hud';

export {TOTAL};

export const Main: React.FC = () => {
  const ok = useFonts();
  if (!ok) return null;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <DotGrid />
      <Series>
        {SCENES.map(({id, C: Scene, dur}) => (
          <Series.Sequence key={id} durationInFrames={dur} name={id}>
            <Scene />
          </Series.Sequence>
        ))}
      </Series>
      <Hud />
      <Subtitles />
      <Wordmark total={TOTAL} />
      <Grain />
      <AudioLayer total={TOTAL} />
    </AbsoluteFill>
  );
};

/** Instagram cover: the hook without subtitles; render frame COVER_FRAME as cover.png */
export const COVER_FRAME = 72;
export const Cover: React.FC = () => {
  const ok = useFonts();
  if (!ok) return null;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      <DotGrid />
      <Hook />
      <Wordmark total={1e9} />
      <Grain />
    </AbsoluteFill>
  );
};
