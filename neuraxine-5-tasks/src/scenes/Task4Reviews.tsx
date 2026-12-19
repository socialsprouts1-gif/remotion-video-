import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {TEXT} from '../config';
import {C, FONT} from '../theme';
import {BOUNCE, exitT, FIRM, lin, sp} from '../anim';
import {DEMO_AT, TaskIntro} from '../components/TaskIntro';
import {Check, LinkIcon, Star} from '../components/icons';
import {Sfx} from '../components/Sfx';

/** 28–33s: Payment received → (+2h) → Review link sent → five stars fill one by one */
export const TASK4_DURATION = 150;
const CHIP1_AT = DEMO_AT;
const ARROW_AT = 64;
const CHIP2_AT = 80;
const STARS_AT = 96;
const STAR_GAP = 6;

const Chip: React.FC<{y: number; a: number; icon: React.ReactNode; label: string}> = ({y, a, icon, label}) => (
  <div
    style={{
      position: 'absolute',
      left: 540,
      top: y,
      transform: `translate(-50%, -50%) translateX(${-60 * (1 - a)}px)`,
      opacity: a,
      display: 'flex',
      alignItems: 'center',
      gap: 22,
      padding: '24px 44px 24px 26px',
      borderRadius: 80,
      background: C.surface,
      whiteSpace: 'nowrap',
    }}
  >
    <div style={{width: 72, height: 72, borderRadius: 36, background: C.lime, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{icon}</div>
    <span style={{fontSize: 50, fontWeight: 800, color: C.text}}>{label}</span>
  </div>
);

export const Task4Reviews: React.FC = () => {
  const f = useCurrentFrame();
  const t = TEXT.t4;
  const ex = exitT(f, TASK4_DURATION);
  const c1 = sp(f, CHIP1_AT, FIRM);
  const c2 = sp(f, CHIP2_AT, FIRM);
  const draw = lin(f, ARROW_AT, ARROW_AT + 14);
  const lbl = sp(f, ARROW_AT + 6);
  const y0 = 660;
  const y1 = 790;

  return (
    <AbsoluteFill style={{fontFamily: FONT, opacity: 1 - ex}}>
      <TaskIntro i={3} from="slide" />

      <Chip y={570} a={c1} icon={<Check size={44} stroke={3.6} />} label={t.chip1} />

      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={540} y1={y0} x2={540} y2={y0 + (y1 - y0) * draw} stroke={C.sub} strokeWidth={6} strokeLinecap="round" />
        {draw >= 1 && <path d={`M520 ${y1 - 22} L540 ${y1} L560 ${y1 - 22}`} stroke={C.sub} strokeWidth={6} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      </svg>
      <div style={{position: 'absolute', left: 580, top: (y0 + y1) / 2, transform: `translate(${30 * (1 - lbl)}px, -50%)`, opacity: lbl, fontSize: 36, fontWeight: 800, color: C.lime}}>{t.delay}</div>

      <Chip y={880} a={c2} icon={<LinkIcon size={42} />} label={t.chip2} />

      {[0, 1, 2, 3, 4].map((i) => {
        const at = STARS_AT + i * STAR_GAP;
        const show = sp(f, STARS_AT - 10 + i * 2, FIRM);
        const fill = sp(f, at, BOUNCE);
        return (
          <div key={i} style={{position: 'absolute', left: 540 + (i - 2) * 168 - 65, top: 1090 - 65, opacity: show, transform: `translateY(${30 * (1 - show)}px)`}}>
            <Star size={130} fill={fill} />
          </div>
        );
      })}

      <Sfx at={CHIP1_AT} k="pop" volume={0.35} />
      <Sfx at={CHIP2_AT} k="pop" volume={0.35} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Sfx key={i} at={STARS_AT + i * STAR_GAP} k="pop" volume={0.4} />
      ))}
    </AbsoluteFill>
  );
};
