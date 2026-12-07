import React from 'react';
import {Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {scenes} from '../content';
import {C, Headline, SceneFrame, T, card, segF, useSp} from '../ui';

const S = scenes.results;
export const Results: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSp();
  return (
    <SceneFrame id="results" kicker={S.kicker} headline={<Headline text={S.headline} />}>
      <Audio src={staticFile('audio/vo/results.wav')} />
      {S.items.map((it, i) => {
        const at = segF('results', i + 1) - 4;
        const k = sp(at, {damping: 15});
        const draw = interpolate(f, [at + 6, at + 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <div key={i} style={{...card, position: 'absolute', left: 0, right: 0, top: 10 + i * 178, height: 158, display: 'flex', alignItems: 'center', gap: 28, padding: '0 34px', opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 50}px)`}}>
            <div style={{width: 96, height: 96, borderRadius: 48, background: C.olive, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${0.6 + 0.4 * sp(at + 4, {damping: 10})})`}}>
              <svg width={60} height={60} viewBox="0 0 100 100">
                <path d="M20 54 l20 20 l42 -46" fill="none" stroke={C.white} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={120} strokeDashoffset={120 * (1 - draw)} />
              </svg>
            </div>
            <T size={38} w={700} style={{lineHeight: 1.22}}>{it}</T>
          </div>
        );
      })}
    </SceneFrame>
  );
};
