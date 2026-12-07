import React from 'react';
import {useCurrentFrame} from 'remotion';
import {scenes} from '../content';
import {C, FONT, Headline, SceneFrame, Sfx, T, panel, ramp, useSp} from '../ui';
import {Icon, IconName} from '../icons';

const S = scenes.process;
export const Process: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSp();
  return (
    <SceneFrame id="process" headline={<Headline text={S.headline} at={2} />}>
      {S.steps.map((_, i) => <Sfx key={i} at={4 + i * 11} name="pop" />)}
      {S.steps.map((s, i) => {
        const k = sp(4 + i * 11, {damping: 12});
        return (
          <React.Fragment key={i}>
            <div style={{...panel, position: 'absolute', left: i * 350, top: 150, width: 300, height: 400, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 22, transform: `translateY(${(1 - k) * 160}px) scale(${0.8 + 0.2 * k})`, opacity: Math.min(1, k * 2)}}>
              <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 26, color: C.muted, letterSpacing: 4}}>0{i + 1}</div>
              <Icon name={s.icon as IconName} size={120} sw={7} />
              <T size={36} w={800} style={{textAlign: 'center', padding: '0 20px'}}>{s.text}</T>
            </div>
            {i < 2 && (
              <svg width={50} height={40} viewBox="0 0 50 40" style={{position: 'absolute', left: i * 350 + 300, top: 330, opacity: ramp(f, 10 + i * 11, 6)}}>
                <path d="M4 20 h38 m-12 -12 l12 12 l-12 12" fill="none" stroke={i === 1 ? C.accent : C.text} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </React.Fragment>
        );
      })}
    </SceneFrame>
  );
};
