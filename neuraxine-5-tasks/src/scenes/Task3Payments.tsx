import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {TEXT} from '../config';
import {C, FONT} from '../theme';
import {exitT, FIRM, lin, mix, sp} from '../anim';
import {DEMO_AT, TaskIntro} from '../components/TaskIntro';
import {Check} from '../components/icons';
import {Sfx} from '../components/Sfx';

/** 22–28s: a ₹ reminder bubble sends out; a geometric robot shrugs */
export const TASK3_DURATION = 180;
const IN_AT = DEMO_AT + 4;
const SEND_AT = 84;
const ROBOT_AT = 104;
const SHRUG_AT = 120;
const SHRUG_END = 160;

const deg = (d: number) => (d * Math.PI) / 180;

/** simple geometric robot; s = shrug amount 0..1 */
const Robot: React.FC<{s: number}> = ({s}) => {
  const arm = (side: 1 | -1) => {
    const sx = 150 - side * 72;
    const sy = 232 - 10 * s;
    // angles measured for the left arm, mirrored for the right
    const up = mix(115, 168, s);
    const fore = mix(100, 255, s);
    const a1 = side === 1 ? deg(up) : deg(180 - up);
    const a2 = side === 1 ? deg(fore) : deg(180 - fore);
    const ex = sx + 62 * Math.cos(a1);
    const ey = sy + 62 * Math.sin(a1);
    const hx = ex + 56 * Math.cos(a2);
    const hy = ey + 56 * Math.sin(a2);
    return (
      <g key={side}>
        <polyline points={`${sx},${sy} ${ex},${ey} ${hx},${hy}`} fill="none" stroke={C.text} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={hx} cy={hy} r={13} fill={C.lime} />
      </g>
    );
  };
  const eyeH = mix(30, 8, s);
  return (
    <svg width={300} height={360} viewBox="0 0 300 360" style={{overflow: 'visible'}}>
      <g transform={`translate(0 ${-10 * s}) rotate(${-8 * s} 150 190)`}>
        <line x1="150" y1="44" x2="150" y2="78" stroke={C.text} strokeWidth={8} strokeLinecap="round" />
        <circle cx="150" cy="36" r="14" fill={C.lime} />
        <rect x="60" y="76" width="180" height="128" rx="30" fill={C.surface} stroke={C.text} strokeWidth={8} />
        <rect x="102" y={130 - eyeH / 2} width="26" height={eyeH} rx="10" fill={C.lime} />
        <rect x="172" y={130 - eyeH / 2} width="26" height={eyeH} rx="10" fill={C.lime} />
        <path d={`M120 ${172 + 4 * s} Q150 ${172 - 6 * s} 180 ${172 + 4 * s}`} stroke={C.text} strokeWidth={7} fill="none" strokeLinecap="round" />
      </g>
      {arm(1)}
      {arm(-1)}
      <rect x="84" y={218 - 10 * s} width="132" height="112" rx="26" fill={C.surface} stroke={C.text} strokeWidth={8} />
      <circle cx="150" cy={274 - 10 * s} r="14" fill={C.lime} />
    </svg>
  );
};

export const Task3Payments: React.FC = () => {
  const f = useCurrentFrame();
  const t = TEXT.t3;
  const ex = exitT(f, TASK3_DURATION);
  const inn = sp(f, IN_AT, FIRM);
  const send = sp(f, SEND_AT, {damping: 14, stiffness: 200, mass: 0.7});
  const sent = sp(f, SEND_AT + 8);
  const robot = sp(f, ROBOT_AT, FIRM);
  const shrug = sp(f, SHRUG_AT, {damping: 10, stiffness: 200, mass: 0.7}) - sp(f, SHRUG_END, FIRM);
  const by = mix(1180, 640, send) + 60 * (1 - inn);

  return (
    <AbsoluteFill style={{fontFamily: FONT, opacity: 1 - ex}}>
      <TaskIntro i={2} from="slide" />

      <div style={{position: 'absolute', left: 540, top: by, transform: `translate(-50%, -50%) scale(${mix(1, 0.92, send)})`, opacity: inn}}>
        <div style={{width: 780, padding: 34, borderRadius: '44px 44px 12px 44px', background: C.surface, display: 'flex', gap: 30, alignItems: 'center'}}>
          <div style={{width: 120, height: 120, borderRadius: 60, background: C.lime, flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 72, fontWeight: 900, color: C.bg}}>
            ₹
          </div>
          <div style={{flex: 1}}>
            <div style={{fontSize: 48, fontWeight: 800, color: C.text}}>{t.title}</div>
            <div style={{fontSize: 38, fontWeight: 600, color: C.sub, marginTop: 4}}>{t.amount}</div>
            <div style={{display: 'inline-block', marginTop: 18, padding: '10px 28px', borderRadius: 40, border: `4px solid ${C.lime}`, fontSize: 32, fontWeight: 800, color: C.lime}}>{t.button}</div>
          </div>
        </div>
        <div style={{display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 4, marginTop: 14, opacity: sent, transform: `translateY(${16 * (1 - sent)}px)`}}>
          <Check size={36} color={C.lime} stroke={3.4} />
          <div style={{marginLeft: -22}}>
            <Check size={36} color={C.lime} stroke={3.4} />
          </div>
          <span style={{fontSize: 32, fontWeight: 800, color: C.lime, marginLeft: 6}}>{t.sent}</span>
        </div>
      </div>

      <div style={{position: 'absolute', left: 540, top: 1080, transform: `translate(-50%, -50%) translateY(${60 * (1 - robot)}px)`, opacity: robot * lin(f, ROBOT_AT, ROBOT_AT + 1)}}>
        <Robot s={Math.max(0, shrug)} />
      </div>

      <Sfx at={IN_AT} k="pop" volume={0.35} />
      <Sfx at={SEND_AT} k="pop" />
      <Sfx at={SHRUG_AT} k="tick" volume={0.3} />
    </AbsoluteFill>
  );
};
