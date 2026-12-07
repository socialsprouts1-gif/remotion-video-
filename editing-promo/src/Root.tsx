import React from 'react';
import {Composition} from 'remotion';
import {SCENE_ORDER} from './content';
import {Main, SCENE_COMPONENTS, totalFrames} from './Main';
import {sceneFrames} from './ui';

const SIZES = [
  {tag: '9x16', width: 1080, height: 1920},
  {tag: '1x1', width: 1080, height: 1080},
  {tag: '16x9', width: 1920, height: 1080},
];
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
export const Root: React.FC = () => (
  <>
    {SIZES.map((s) => (
      <React.Fragment key={s.tag}>
        <Composition id={`Promo-${s.tag}`} component={Main} durationInFrames={totalFrames()} fps={30} width={s.width} height={s.height} />
        {SCENE_ORDER.map((id, i) => (
          <Composition key={id} id={`Scene${i + 1}-${cap(id)}-${s.tag}`} component={SCENE_COMPONENTS[id]} durationInFrames={sceneFrames(id)} fps={30} width={s.width} height={s.height} />
        ))}
      </React.Fragment>
    ))}
  </>
);
