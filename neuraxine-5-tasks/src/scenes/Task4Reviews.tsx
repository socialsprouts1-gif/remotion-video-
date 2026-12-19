import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {PHOTOS, TEXT} from '../config';
import {C, FONT} from '../theme';
import {BOUNCE, exitT, FIRM, lin, sp} from '../anim';
import {DEMO_AT, TaskIntro} from '../components/TaskIntro';
import {Check, Star} from '../components/icons';
import {Logo, LogoBadge} from '../components/Logo';
import {LogoName} from '../components/logoPaths';
import {Sfx} from '../components/Sfx';

/** 28–33s: Payment received → (+2h) → Review link sent → Google review card, five stars fill one by one */
export const TASK4_DURATION = 150;
const CHIP1_AT = DEMO_AT;
const ARROW_AT = 62;
const CHIP2_AT = 74;
const CARD_AT = 84;
const STARS_AT = 96;
const STAR_GAP = 6;

const Chip: React.FC<{y: number; a: number; logo: LogoName; label: string}> = ({y, a, logo, label}) => (
  <div
    style={{
      position: 'absolute',
      left: 540,
      top: y,
      transform: `translate(-50%, -50%) translateX(${-60 * (1 - a)}px)`,
      opacity: a,
      display: 'flex',
      alignItems: 'center',
      gap: 18,
      padding: '16px 34px 16px 18px',
      borderRadius: 60,
      background: C.surface,
      whiteSpace: 'nowrap',
      boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
    }}
  >
    <LogoBadge name={logo} size={60} round style={{boxShadow: 'none'}} />
    <span style={{fontSize: 40, fontWeight: 800, color: C.text}}>{label}</span>
    <div style={{width: 40, height: 40, borderRadius: 20, background: C.lime, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <Check size={28} stroke={4} />
    </div>
  </div>
);

export const Task4Reviews: React.FC = () => {
  const f = useCurrentFrame();
  const t = TEXT.t4;
  const ex = exitT(f, TASK4_DURATION);
  const c1 = sp(f, CHIP1_AT, FIRM);
  const c2 = sp(f, CHIP2_AT, FIRM);
  const card = sp(f, CARD_AT, FIRM);
  const draw = lin(f, ARROW_AT, ARROW_AT + 10);
  const lbl = sp(f, ARROW_AT + 4);
  const lastStar = STARS_AT + 4 * STAR_GAP;
  const rating = lin(f, STARS_AT, lastStar + 6, t.rating[0], t.rating[1]);
  const reviews = f >= lastStar ? t.reviews[1] : t.reviews[0];
  const fresh = sp(f, lastStar + 6, BOUNCE);
  const y0 = 560;
  const y1 = 650;

  return (
    <AbsoluteFill style={{fontFamily: FONT, opacity: 1 - ex}}>
      <TaskIntro i={3} from="slide" />

      <Chip y={500} a={c1} logo="razorpay" label={t.chip1} />
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <line x1={540} y1={y0} x2={540} y2={y0 + (y1 - y0) * draw} stroke={C.sub} strokeWidth={5} strokeDasharray="2 12" strokeLinecap="round" />
      </svg>
      <div style={{position: 'absolute', left: 575, top: (y0 + y1) / 2, transform: `translate(${30 * (1 - lbl)}px, -50%)`, opacity: lbl, fontSize: 32, fontWeight: 800, color: C.lime}}>{t.delay}</div>
      <Chip y={712} a={c2} logo="whatsapp" label={t.chip2} />

      {/* Google review card */}
      <div
        style={{
          position: 'absolute',
          left: 90,
          right: 90,
          top: 820,
          borderRadius: 40,
          background: C.surface,
          overflow: 'hidden',
          opacity: card,
          transform: `translateY(${70 * (1 - card)}px)`,
          boxShadow: '0 40px 80px rgba(0,0,0,0.5)',
        }}
      >
        <div style={{display: 'flex', gap: 26, padding: 26}}>
          <Img src={staticFile(PHOTOS.cafe)} style={{width: 230, height: 230, borderRadius: 26, objectFit: 'cover'}} />
          <div style={{flex: 1, minWidth: 0}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
              <Logo name="google" size={30} />
              <span style={{fontSize: 24, fontWeight: 700, color: C.sub}}>Google</span>
            </div>
            <div style={{fontSize: 40, fontWeight: 800, color: C.text, marginTop: 8, lineHeight: 1.1}}>{t.cafe}</div>
            <div style={{fontSize: 24, fontWeight: 600, color: C.sub, marginTop: 4}}>{t.cafeSub}</div>
            <div style={{display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 14}}>
              <span style={{fontSize: 64, fontWeight: 900, color: C.text, letterSpacing: -2}}>{rating.toFixed(1)}</span>
              <span style={{fontSize: 26, fontWeight: 700, color: C.sub}}>
                ({reviews} {t.reviewsLabel})
              </span>
            </div>
          </div>
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', padding: '6px 40px 34px'}}>
          {[0, 1, 2, 3, 4].map((i) => (
            <Star key={i} size={116} fill={sp(f, STARS_AT + i * STAR_GAP, BOUNCE)} />
          ))}
        </div>
      </div>
      <div
        style={{
          position: 'absolute',
          right: 70,
          top: 806,
          transform: `scale(${fresh}) rotate(5deg)`,
          padding: '12px 24px',
          borderRadius: 26,
          background: C.lime,
          color: C.bg,
          fontSize: 28,
          fontWeight: 900,
          boxShadow: '0 14px 28px rgba(0,0,0,0.45)',
        }}
      >
        {t.newReview}
      </div>

      <Sfx at={CHIP1_AT} k="pop" volume={0.35} />
      <Sfx at={CHIP2_AT} k="pop" volume={0.35} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Sfx key={i} at={STARS_AT + i * STAR_GAP} k="pop" volume={0.4} />
      ))}
    </AbsoluteFill>
  );
};
