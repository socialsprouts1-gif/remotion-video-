import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {PHOTOS, TEXT} from '../config';
import {Logo, LogoBadge} from '../components/Logo';
import {C, FONT} from '../theme';
import {BOUNCE, exitT, FIRM, lin, mix, sp} from '../anim';
import {DEMO_AT, TaskIntro} from '../components/TaskIntro';
import {Check, Handset} from '../components/icons';
import {Sfx} from '../components/Sfx';

/** 16–22s: phones ring and multiply 1 → 3 → 6, then collapse into one scheduled calendar */
export const TASK2_DURATION = 180;
const RINGS = [58, 80, 102];
const SLOTS: [number, number, number][] = [
  // x, y, ring index at which this phone appears
  [540, 880, 0],
  [290, 760, 1],
  [790, 760, 1],
  [290, 1020, 2],
  [790, 1020, 2],
  [540, 1150, 2],
];
const COLLAPSE_AT = 124;
const CAL_AT = 134;
const BADGE_AT = 146;
const EVENT_AT = 154;
const D = 170;

export const Task2Appointments: React.FC = () => {
  const f = useCurrentFrame();
  const t = TEXT.t2;
  const ex = exitT(f, TASK2_DURATION);
  const ask = sp(f, DEMO_AT + 2) * (1 - lin(f, COLLAPSE_AT - 4, COLLAPSE_AT + 6));
  const col = sp(f, COLLAPSE_AT, FIRM);
  const cal = sp(f, CAL_AT, BOUNCE);
  const badge = sp(f, BADGE_AT, BOUNCE);
  const ev = sp(f, EVENT_AT, FIRM);

  // shake envelope: every ring shakes every visible phone
  let shake = 0;
  let ringA = 0;
  for (const r of RINGS) {
    const d = f - r;
    if (d >= 0 && d < 18) {
      shake += Math.sin(d * 1.9) * 15 * (1 - d / 18);
      ringA = Math.max(ringA, 1 - d / 18);
    }
  }

  return (
    <AbsoluteFill style={{fontFamily: FONT, opacity: 1 - ex}}>
      <TaskIntro i={1} from="slide" />

      <div
        style={{
          position: 'absolute',
          left: 540,
          top: 540,
          transform: `translate(-50%, -50%) translateY(${40 * (1 - ask)}px)`,
          opacity: ask,
          padding: '22px 36px',
          borderRadius: '36px 36px 36px 10px',
          background: C.surface,
          fontSize: 50,
          fontWeight: 700,
          color: C.text,
          whiteSpace: 'nowrap',
        }}
      >
        {t.ask}
      </div>

      {f < CAL_AT + 10 &&
        SLOTS.map(([x, y, ring], k) => {
          const a = sp(f, RINGS[ring] - 2 + (k % 2) * 2, BOUNCE);
          const s = a * (1 - col);
          if (s <= 0.001) return null;
          return (
            <div
              key={k}
              style={{
                position: 'absolute',
                left: mix(x, 540, col) - D / 2,
                top: mix(y, 880, col) - D / 2,
                width: D,
                height: D,
                borderRadius: D / 2,
                background: C.surface,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${s}) rotate(${shake * (k % 2 ? -1 : 1)}deg)`,
              }}
            >
              <Handset size={84} />
              {/* ring arcs */}
              <svg width={70} height={70} viewBox="0 0 70 70" style={{position: 'absolute', right: -14, top: -14, opacity: ringA * (1 - col)}}>
                <path d="M30 12a28 28 0 0128 28" stroke={C.lime} strokeWidth={7} fill="none" strokeLinecap="round" />
                <path d="M28 28a12 12 0 0112 12" stroke={C.lime} strokeWidth={7} fill="none" strokeLinecap="round" />
              </svg>
            </div>
          );
        })}

      {/* calendar */}
      <div
        style={{
          position: 'absolute',
          left: 540 - 170,
          top: 860 - 190,
          width: 340,
          height: 360,
          borderRadius: 44,
          background: C.surface,
          overflow: 'hidden',
          transform: `scale(${cal})`,
          boxShadow: '0 40px 80px rgba(0,0,0,0.5)',
        }}
      >
        <div style={{height: 100, background: C.lime, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 50, fontWeight: 900, color: C.bg, letterSpacing: 6}}>
          {t.calMonth}
        </div>
        <div style={{height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 170, fontWeight: 900, color: C.text, letterSpacing: -6}}>
          {t.calDay}
        </div>
        {[100, 240].map((x) => (
          <div key={x} style={{position: 'absolute', top: -10, left: x - 8, width: 16, height: 40, borderRadius: 8, background: C.bg}} />
        ))}
        <div style={{position: 'absolute', bottom: 18, left: 0, right: 0, textAlign: 'center', fontSize: 28, fontWeight: 700, color: C.sub}}>{t.calWeekday}</div>
      </div>
      <div style={{position: 'absolute', left: 540 - 170 - 40, top: 860 - 190 - 40, transform: `scale(${cal}) rotate(-10deg)`}}>
        <LogoBadge name="googlecalendar" size={96} />
      </div>

      {/* the appointment it now handles */}
      <div
        style={{
          position: 'absolute',
          left: 110,
          right: 110,
          top: 1090,
          padding: 18,
          borderRadius: 34,
          background: C.surface,
          display: 'flex',
          alignItems: 'center',
          gap: 22,
          opacity: ev,
          transform: `translateY(${50 * (1 - ev)}px)`,
          boxShadow: '0 30px 60px rgba(0,0,0,0.45)',
        }}
      >
        <Img src={staticFile(PHOTOS.clinic)} style={{width: 150, height: 150, borderRadius: 22, objectFit: 'cover'}} />
        <div style={{flex: 1}}>
          <div style={{fontSize: 36, fontWeight: 800, color: C.text}}>{t.clinic}</div>
          <div style={{fontSize: 30, fontWeight: 700, color: C.lime, marginTop: 4}}>{t.slot}</div>
          <div style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 8}}>
            <Logo name="whatsapp" size={28} />
            <span style={{fontSize: 26, fontWeight: 600, color: C.sub}}>{t.rule}</span>
          </div>
        </div>
      </div>

      <div
        style={{
          position: 'absolute',
          left: 800,
          top: 915,
          transform: `translate(-50%, -50%) scale(${badge}) rotate(8deg)`,
          boxShadow: '0 16px 30px rgba(0,0,0,0.45)',
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '20px 40px 20px 30px',
          borderRadius: 60,
          background: C.lime,
          fontSize: 40,
          fontWeight: 800,
          color: C.bg,
        }}
      >
        <Check size={40} stroke={3.6} />
        {t.badge}
      </div>

      {RINGS.map((r) => (
        <Sfx key={r} at={r} k="pop" volume={0.3} />
      ))}
      <Sfx at={CAL_AT} k="pop" />
      <Sfx at={BADGE_AT} k="pop" volume={0.55} />
      <Sfx at={EVENT_AT} k="pop" volume={0.3} />
    </AbsoluteFill>
  );
};
