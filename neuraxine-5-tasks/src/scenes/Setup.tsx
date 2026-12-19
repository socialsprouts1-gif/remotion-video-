import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {TEXT} from '../config';
import {C, FONT} from '../theme';
import {FIRM, sp} from '../anim';
import {Card, fanPose, lerpPose, stackPose} from '../components/Card';
import {Sfx} from '../components/Sfx';

/** 3–6s: "AI AGENT" block slides in, gets shoved off right; the five cards fan forward */
export const SETUP_DURATION = 90;
const PUSH_AT = 42;
const FAN_AT = 50;

export const Setup: React.FC = () => {
  const f = useCurrentFrame();
  const inn = sp(f, 2, FIRM);
  const push = sp(f, PUSH_AT, {damping: 16, stiffness: 140, mass: 0.8});
  const nudge = sp(f, PUSH_AT - 6, {damping: 10, stiffness: 260, mass: 0.6}) - sp(f, PUSH_AT + 2, {damping: 14, stiffness: 200, mass: 0.7});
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
          border: `4px solid ${C.line}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 28,
          transform: `translateX(${-1000 * (1 - inn) + 1300 * push}px) rotate(${10 * push}deg)`,
        }}
      >
        <div style={{width: 34, height: 34, borderRadius: 17, background: C.lime}} />
        <div style={{fontSize: 112, fontWeight: 900, color: C.text, letterSpacing: -3}}>{TEXT.setup.block}</div>
      </div>

      {[0, 1, 2, 3, 4].map((i) => {
        const p = lerpPose(stackPose(i), fanPose(i), fan);
        return <Card key={i} pose={{...p, x: p.x + 50 * nudge, y: p.y - 40 * nudge}} />;
      })}
      <Sfx at={PUSH_AT} k="pop" />
      <Sfx at={FAN_AT + 2} k="tick" volume={0.35} />
    </AbsoluteFill>
  );
};
