import React from 'react';
import {useCurrentFrame} from 'remotion';
import {scenes} from '../content';
import {C, Headline, SceneFrame, Sfx, T, Voice, panel, ramp, segF, useSp} from '../ui';
import {Icon, IconName} from '../icons';

const S = scenes.benefits;
export const Benefits: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSp();
  const ats = S.items.map((_, i) => segF('benefits', i) - 3);
  const cur = ats.filter((a) => f >= a).length - 1;
  return (
    <SceneFrame id="benefits" headline={<Headline text={S.headline} at={3} />}>
      <Voice id="benefits" />
      {ats.map((a, i) => <Sfx key={i} at={a + 2} name="pop" vol={0.9} />)}
      <div style={{position: 'absolute', inset: 0, perspective: 1400}}>
        {S.items.map((it, i) => {
          const k = sp(ats[i], {damping: 14});
          const chk = ramp(f, ats[i] + 8, 10);
          return (
            <div key={i} style={{...panel, position: 'absolute', left: 0, right: 0, top: i * 150, height: 134, display: 'flex', alignItems: 'center', gap: 26, padding: '0 30px', transform: `rotateX(${(1 - k) * -90}deg)`, transformOrigin: '50% 0%', opacity: Math.min(1, k * 2), overflow: 'hidden'}}>
              <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: 8, background: i === cur ? C.accent : 'transparent'}} />
              <div style={{width: 90, height: 90, borderRadius: 45, background: '#2A2A2A', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
                <Icon name={it.icon as IconName} size={50} sw={7} />
              </div>
              <div style={{flex: 1}}>
                <T size={40} w={800} style={{letterSpacing: -1}}>{it.title}</T>
                <T size={27} color={C.muted} style={{marginTop: 4}}>{it.text}</T>
              </div>
              <svg width={56} height={56} viewBox="0 0 100 100">
                <circle cx={50} cy={50} r={44} fill="none" stroke="#3A3A38" strokeWidth={7} />
                <path d="M28 52 l15 15 l30 -32" fill="none" stroke={C.text} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={80} strokeDashoffset={80 * (1 - chk)} />
              </svg>
            </div>
          );
        })}
      </div>
    </SceneFrame>
  );
};
