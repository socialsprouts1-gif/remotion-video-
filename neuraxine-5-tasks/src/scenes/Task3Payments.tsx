import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {PHOTOS, TEXT} from '../config';
import {Logo, LogoBadge} from '../components/Logo';
import {C, FONT} from '../theme';
import {BOUNCE, exitT, FIRM, lin, mix, sp} from '../anim';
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
  const chip = sp(f, SHRUG_AT + 8, BOUNCE);
  const by = mix(1180, 640, send) + 60 * (1 - inn);

  return (
    <AbsoluteFill style={{fontFamily: FONT, opacity: 1 - ex}}>
      <TaskIntro i={2} from="slide" />

      <div style={{position: 'absolute', left: 540, top: by, transform: `translate(-50%, -50%) scale(${mix(1, 0.92, send)})`, opacity: inn}}>
        <div style={{width: 800, borderRadius: '44px 44px 12px 44px', background: C.surface, overflow: 'hidden', boxShadow: '0 40px 80px rgba(0,0,0,0.5)'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '22px 30px', borderBottom: `2px solid ${C.line}`}}>
            <Img src={staticFile(PHOTOS.boutique)} style={{width: 76, height: 76, borderRadius: 38, objectFit: 'cover'}} />
            <div style={{flex: 1}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: 34, fontWeight: 800, color: C.text}}>
                {t.shop}
                <div style={{width: 30, height: 30, borderRadius: 15, background: C.lime, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <Check size={22} stroke={4} />
                </div>
              </div>
              <div style={{fontSize: 24, fontWeight: 600, color: C.sub}}>{t.shopSub}</div>
            </div>
            <Logo name="whatsapp" size={44} />
          </div>
          <div style={{padding: '24px 30px 28px'}}>
            <div style={{fontSize: 28, fontWeight: 800, letterSpacing: 3, color: C.sub}}>{t.title.toUpperCase()}</div>
            <div style={{display: 'flex', alignItems: 'baseline', gap: 18, marginTop: 6}}>
              <span style={{fontSize: 96, fontWeight: 900, color: C.text, letterSpacing: -3}}>{t.amount}</span>
            </div>
            <div style={{fontSize: 30, fontWeight: 600, color: C.sub}}>{t.due}</div>
            <div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 24}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '16px 30px', borderRadius: 40, background: C.lime, fontSize: 32, fontWeight: 900, color: C.bg}}>
                <Logo name="razorpay" size={30} color={C.bg} />
                {t.button}
              </div>
              <span style={{fontSize: 24, fontWeight: 800, color: C.sub, letterSpacing: 2, marginLeft: 6}}>{t.upiLabel}</span>
              {(['googlepay', 'phonepe', 'paytm'] as const).map((n) => (
                <LogoBadge key={n} name={n} size={58} round style={{boxShadow: 'none'}} />
              ))}
            </div>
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
      <div
        style={{
          position: 'absolute',
          left: 760,
          top: 985,
          transform: `translate(-50%, -50%) scale(${chip}) rotate(6deg)`,
          padding: '14px 26px',
          borderRadius: 30,
          background: C.lime,
          color: C.bg,
          fontSize: 34,
          fontWeight: 900,
          boxShadow: '0 16px 30px rgba(0,0,0,0.45)',
          whiteSpace: 'nowrap',
        }}
      >
        {t.robotChip}
      </div>

      <Sfx at={IN_AT} k="pop" volume={0.35} />
      <Sfx at={SEND_AT} k="pop" />
      <Sfx at={SHRUG_AT} k="tick" volume={0.3} />
    </AbsoluteFill>
  );
};
