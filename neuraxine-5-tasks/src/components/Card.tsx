import React from 'react';
import {C, FONT} from '../theme';
import {mix} from '../anim';
import {LogoBadge} from './Logo';
import {LogoName} from './logoPaths';

export const CARD_W = 320;
export const CARD_H = 440;

/** position (centre), z-rotation, scale and Y-flip (0 = face up, 180 = face down) */
export type Pose = {x: number; y: number; rot: number; scale: number; rotY: number; opacity?: number};

export const lerpPose = (a: Pose, b: Pose, t: number): Pose => ({
  x: mix(a.x, b.x, t),
  y: mix(a.y, b.y, t),
  rot: mix(a.rot, b.rot, t),
  scale: mix(a.scale, b.scale, t),
  rotY: mix(a.rotY, b.rotY, t),
  opacity: mix(a.opacity ?? 1, b.opacity ?? 1, t),
});

/** face-down stack used by the hook and setup */
export const stackPose = (i: number): Pose => ({
  x: 540 + [-12, 9, -5, 11, 0][i],
  y: 1040 - i * 8,
  rot: [-8, 6, -3, 7, 0][i],
  scale: 1,
  rotY: 180,
});

/** fanned-out row (end of setup, start of task 1) */
export const fanPose = (i: number): Pose => ({
  x: 540 + (i - 2) * 175,
  y: 1010 + (i - 2) ** 2 * 20,
  rot: (i - 2) * 9,
  scale: 0.78,
  rotY: 180,
});

export const CENTER_POSE: Pose = {x: 540, y: 880, rot: 0, scale: 1.15, rotY: 180};
export const HEADER_POSE: Pose = {x: 172, y: 300, rot: -4, scale: 0.42, rotY: 0};

const face: React.CSSProperties = {
  position: 'absolute',
  inset: 0,
  borderRadius: 32,
  background: C.surface,
  border: `2px solid ${C.line}`,
  backfaceVisibility: 'hidden',
  WebkitBackfaceVisibility: 'hidden',
  overflow: 'hidden',
  fontFamily: FONT,
};

export const CardBack: React.FC = () => (
  <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <div style={{width: 104, height: 104, borderRadius: 52, border: `9px solid ${C.lime}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{width: 22, height: 22, borderRadius: 11, background: C.lime}} />
    </div>
    {[
      [26, 26],
      [CARD_W - 40, 26],
      [26, CARD_H - 40],
      [CARD_W - 40, CARD_H - 40],
    ].map(([l, t], k) => (
      <div key={k} style={{position: 'absolute', left: l, top: t, width: 12, height: 12, borderRadius: 6, background: C.sub, opacity: 0.5}} />
    ))}
  </div>
);

export const TaskFront: React.FC<{num: string; title: string; logo?: LogoName}> = ({num, title, logo}) => (
  <div style={{position: 'absolute', inset: 0, padding: 30, display: 'flex', flexDirection: 'column'}}>
    {logo && <LogoBadge name={logo} size={78} style={{position: 'absolute', right: 26, top: 30, boxShadow: 'none'}} />}
    <div style={{fontSize: 132, fontWeight: 900, color: C.lime, letterSpacing: -6, lineHeight: 1}}>{num}</div>
    <div style={{flex: 1}} />
    <div style={{width: 60, height: 10, borderRadius: 5, background: C.lime, marginBottom: 20}} />
    <div style={{fontSize: 38, fontWeight: 800, color: C.text, lineHeight: 1.08, letterSpacing: -0.5}}>{title}</div>
  </div>
);

export const Card: React.FC<{pose: Pose; front?: React.ReactNode}> = ({pose, front}) => {
  const {x, y, rot, scale, rotY, opacity = 1} = pose;
  return (
    <div
      style={{
        position: 'absolute',
        left: x - CARD_W / 2,
        top: y - CARD_H / 2,
        width: CARD_W,
        height: CARD_H,
        transform: `rotate(${rot}deg) scale(${scale})`,
        opacity,
        perspective: 1400,
        filter: 'drop-shadow(0 26px 36px rgba(0,0,0,0.5))',
      }}
    >
      <div style={{position: 'relative', width: '100%', height: '100%', transformStyle: 'preserve-3d', transform: `rotateY(${rotY}deg)`}}>
        <div style={face}>{front}</div>
        <div style={{...face, transform: 'rotateY(180deg)'}}>
          <CardBack />
        </div>
      </div>
    </div>
  );
};
