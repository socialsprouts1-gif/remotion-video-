import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {TEXT} from '../config';
import {C, FONT} from '../theme';
import {FIRM, mix, sp} from '../anim';
import {Card, fanPose, lerpPose, stackPose} from '../components/Card';
import {Sfx} from '../components/Sfx';

/** 3–6s: "AI AGENT" block slides in, gets shoved off right; the five cards fan forward */
export const SETUP_DURATION = 90;
const PUSH_AT = 42;
const FAN_AT = 50;
const STAMP_AT = 22;

export const Setup: React.FC = () => {
  const f = useCurrentFrame();
  const inn = sp(f, 2, FIRM);
  const push = sp(f, PUSH_AT, {damping: 16, stiffness: 140, mass: 0.8});
  const nudge = sp(f, PUSH_AT - 6, {damping: 10, stiffness: 260, mass: 0.6}) - sp(f, PUSH_AT + 2, {damping: 14, stiffness: 200, mass: 0.7});
  const stamp = sp(f, STAMP_AT, {damping: 13, stiffness: 260, mass: 0.6});
  const fan = sp(f, FAN_AT, {damping: 14, stiffness: 150, mass: 0.85});

  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      <div
        style={{
          position: 'absolute',
          left: 160,
          top: 430,
          width: 760,
          height: 260,
          borderRadius: 64,
          background: C.surface,
          boxShadow: '0 40px 80px rgba(0,0,0,0.5)',
          border: `4px solid ${C.line}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 28,
          transform: `translateX(${-1000 * (1 - inn) + 1300 * push}px) rotate(${10 * push}deg)`,
        }}
      >
        <svg width={96} height={96} viewBox="0 0 48 48">
          <line x1="24" y1="5" x2="24" y2="12" stroke={C.lime} strokeWidth={3.5} strokeLinecap="round" />
          <circle cx="24" cy="5" r="3.5" fill={C.lime} />
          <rect x="7" y="12" width="34" height="26" rx="8" fill="none" stroke={C.text} strokeWidth={3.5} />
          <circle cx="18" cy="25" r="3.5" fill={C.lime} />
          <circle cx="30" cy="25" r="3.5" fill={C.lime} />
          <line x1="2" y1="22" x2="2" y2="30" stroke={C.text} strokeWidth={3.5} strokeLinecap="round" />
          <line x1="46" y1="22" x2="46" y2="30" stroke={C.text} strokeWidth={3.5} strokeLinecap="round" />
        </svg>
        <div style={{fontSize: 108, fontWeight: 900, color: C.text, letterSpacing: -3}}>{TEXT.setup.block}</div>
        <div
          style={{
            position: 'absolute',
            right: -30,
            top: -44,
            padding: '12px 26px',
            borderRadius: 14,
            border: `5px solid ${C.lime}`,
            color: C.lime,
            fontSize: 40,
            fontWeight: 900,
            letterSpacing: 4,
            background: C.bg,
            transform: `rotate(${-8 + 4 * (1 - stamp)}deg) scale(${mix(1.8, 1, stamp)})`,
            opacity: Math.min(1, stamp * 2),
          }}
        >
          {TEXT.setup.later}
        </div>
      </div>

      {[0, 1, 2, 3, 4].map((i) => {
        const p = lerpPose(stackPose(i), fanPose(i), fan);
        return <Card key={i} pose={{...p, x: p.x + 50 * nudge, y: p.y - 40 * nudge}} />;
      })}
      <Sfx at={STAMP_AT} k="tick" volume={0.5} />
      <Sfx at={PUSH_AT} k="pop" />
      <Sfx at={FAN_AT + 2} k="tick" volume={0.35} />
    </AbsoluteFill>
  );
};
