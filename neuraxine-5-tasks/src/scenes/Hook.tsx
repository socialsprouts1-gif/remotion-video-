import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {TASK_LOGOS, TEXT} from '../config';
import {LogoBadge} from '../components/Logo';
import {C, FONT} from '../theme';
import {BOUNCE, exitT, sp} from '../anim';
import {Card, stackPose} from '../components/Card';
import {Sfx} from '../components/Sfx';

/** 0–3s: five face-down cards, a lime "5" bounces in, headline */
export const HOOK_DURATION = 90;
const ORBIT: [number, number, number][] = [
  [175, 880, -8],
  [905, 860, 7],
  [150, 1180, 6],
  [930, 1205, -6],
  [540, 1345, 0],
];

export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const ex = exitT(f, HOOK_DURATION, 10);
  const num = sp(f, 12, BOUNCE);
  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      {[0, 1, 2, 3, 4].map((i) => {
        const a = sp(f, i * 3, {damping: 15, stiffness: 210, mass: 0.7});
        const p = stackPose(i);
        return <Card key={i} pose={{...p, y: p.y + 60 * (1 - a), opacity: Math.min(1, a * 1.6)}} />;
      })}

      <div style={{position: 'absolute', top: 190, left: 80, right: 80, textAlign: 'center', opacity: 1 - ex, transform: `translateY(${-40 * ex}px)`}}>
        {TEXT.hook.headline.map((line, k) => {
          const a = sp(f, 24 + k * 5);
          return (
            <div key={k} style={{fontSize: 108, fontWeight: 900, lineHeight: 1.02, letterSpacing: -3, color: C.text, opacity: a, transform: `translateY(${50 * (1 - a)}px)`}}>
              {line}
            </div>
          );
        })}
      </div>

      <div
        style={{
          position: 'absolute',
          left: 540,
          top: 640,
          transform: `translate(-50%, -50%) translateY(${-40 * ex}px) scale(${num})`,
          opacity: 1 - ex,
          fontSize: 250,
          fontWeight: 900,
          color: C.lime,
          lineHeight: 1,
          letterSpacing: -8,
        }}
      >
        {TEXT.hook.number}
      </div>
      {/* the five tools behind the five tasks, floating around the deck */}
      {ORBIT.map(([x, y, r], k) => {
        const a = sp(f, 30 + k * 4, BOUNCE);
        const bob = Math.sin((f + k * 11) / 9) * 8;
        return (
          <div key={k} style={{position: 'absolute', left: x - 55, top: y - 55 + bob, transform: `scale(${a}) rotate(${r}deg)`, opacity: Math.min(1, a) * (1 - ex)}}>
            <LogoBadge name={TASK_LOGOS[k]} size={110} />
          </div>
        );
      })}
      <Sfx at={12} k="pop" />
    </AbsoluteFill>
  );
};
