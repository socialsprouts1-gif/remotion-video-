import React from 'react';
import {useCurrentFrame} from 'remotion';
import {scenes} from '../content';
import {C, FONT, Headline, SceneFrame, Sfx, Voice, segF, useSp} from '../ui';

const S = scenes.capabilities;
const COLS = 3, TW = 320, TH = 172, G = 20;
export const Capabilities: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSp();
  const every = Math.max(4, Math.floor((segF('capabilities', 1) - 20) / S.items.length));
  const squeeze = sp(segF('capabilities', 1), {damping: 12});
  return (
    <SceneFrame id="capabilities" headline={<Headline text={S.headline} at={3} />}>
      <Voice id="capabilities" />
      {S.items.map((_, i) => <Sfx key={i} at={8 + i * every} name="click" vol={0.9} />)}
      <Sfx at={segF('capabilities', 1)} name="pop" vol={1.2} />
      <div style={{position: 'absolute', inset: 0, transform: `scale(${1 - 0.04 * squeeze + 0.04 * squeeze * squeeze})`}}>
        {S.items.map((txt, i) => {
          const at = 8 + i * every;
          const k = sp(at, {damping: 11, stiffness: 220});
          const col = i % COLS, row = Math.floor(i / COLS);
          const filled = (col + row) % 2 === 0;
          const hero = i === 1;
          const float = Math.sin((f + i * 13) / 18) * 3;
          return (
            <div
              key={i}
              style={{
                position: 'absolute', left: col * (TW + G), top: row * (TH + G) + float, width: TW, height: TH, borderRadius: 24,
                background: filled ? '#1F1F1F' : 'transparent', border: `3px solid ${hero ? C.accent : filled ? '#2A2A2A' : '#3A3A38'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 18, textAlign: 'center',
                transform: `scale(${k}) rotate(${(1 - k) * (i % 2 ? 10 : -10)}deg)`, opacity: Math.min(1, k * 2),
              }}
            >
              <span style={{fontFamily: FONT, fontWeight: 800, fontSize: txt.length > 22 ? 28 : 32, lineHeight: 1.15, color: C.text, letterSpacing: -0.5}}>{txt}</span>
            </div>
          );
        })}
      </div>
    </SceneFrame>
  );
};
