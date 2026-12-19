import React from 'react';
import {useCurrentFrame} from 'remotion';
import {TASK_LOGOS, TEXT} from '../config';
import {C, FONT} from '../theme';
import {FIRM, lin, sp} from '../anim';
import {Card, CENTER_POSE, fanPose, HEADER_POSE, lerpPose, Pose, TaskFront} from './Card';
import {Sfx} from './Sfx';

/** frame (scene-relative) at which the task demo may start */
export const DEMO_AT = 52;
const FLIP_AT = 12;
const TO_HEADER_AT = 38;

/**
 * Card N enters (from the fan, or sliding in from the right), flips on Y to show
 * "0N · Title", then parks top-left as the scene header.
 */
export const TaskIntro: React.FC<{i: number; from: 'fan' | 'slide'}> = ({i, from}) => {
  const f = useCurrentFrame();
  const t = TEXT.tasks[i];
  const start: Pose = from === 'fan' ? fanPose(i) : {x: 1400, y: 880, rot: 16, scale: 1.1, rotY: 180};

  const enter = sp(f, 0, FIRM);
  let pose = lerpPose(start, CENTER_POSE, enter);
  const flip = sp(f, FLIP_AT, {damping: 11, stiffness: 150, mass: 0.85});
  const lift = Math.sin(lin(f, FLIP_AT, FLIP_AT + 16) * Math.PI);
  pose = {...pose, rotY: 180 * (1 - flip), scale: pose.scale * (1 + 0.07 * lift), y: pose.y - 30 * lift};
  const park = sp(f, TO_HEADER_AT, FIRM);
  pose = lerpPose(pose, HEADER_POSE, park);

  const head = sp(f, TO_HEADER_AT + 8);
  const others = lin(f, 0, 14);

  return (
    <>
      {from === 'fan' &&
        [0, 1, 2, 3, 4]
          .filter((j) => j !== i)
          .map((j) => {
            const p = fanPose(j);
            return <Card key={j} pose={{...p, y: p.y + 120 * others, opacity: 1 - others}} />;
          })}
      <Card pose={pose} front={<TaskFront num={t.num} title={t.title} logo={TASK_LOGOS[i]} />} />
      <div
        style={{
          position: 'absolute',
          left: 290,
          top: 300,
          width: 720,
          transform: `translate(${50 * (1 - head)}px, -50%)`,
          opacity: head,
          fontFamily: FONT,
        }}
      >
        <div style={{fontSize: 30, fontWeight: 800, color: C.lime, letterSpacing: 4, marginBottom: 6}}>
          {TEXT.taskLabel} {t.num}
        </div>
        <div style={{fontSize: 72, fontWeight: 800, color: C.text, lineHeight: 1.02, letterSpacing: -1.5}}>{t.title}</div>
      </div>
      <Sfx at={FLIP_AT + 2} k="tick" />
    </>
  );
};
