import React from 'react';
import {Audio, staticFile} from 'remotion';
import {scenes} from '../content';
import {C, Headline, SceneFrame, T, card, segF, useSp} from '../ui';
import {Icon, IconName} from '../icons';

const S = scenes.audience;
export const Audience: React.FC = () => {
  const sp = useSp();
  return (
    <SceneFrame id="audience" kicker={S.kicker} headline={<Headline text={S.headline} />}>
      <Audio src={staticFile('audio/vo/audience.wav')} />
      {S.cards.map((c, i) => {
        const k = sp(segF('audience', i) - 4, {damping: 15});
        return (
          <div key={i} style={{...card, position: 'absolute', left: 0, right: 0, top: 20 + i * 300, height: 270, display: 'flex', alignItems: 'center', gap: 34, padding: '0 40px', opacity: Math.min(1, k * 1.5), transform: `translateX(${(1 - k) * 260}px)`}}>
            <div style={{width: 180, height: 180, borderRadius: 90, background: C.cream, border: `3px solid ${C.beige}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
              <Icon name={c.icon as IconName} size={112} sw={6} />
            </div>
            <div>
              <T size={44} w={700}>{c.title}</T>
              <T size={31} color={C.olive} style={{marginTop: 8, lineHeight: 1.3}}>{c.text}</T>
            </div>
          </div>
        );
      })}
    </SceneFrame>
  );
};
