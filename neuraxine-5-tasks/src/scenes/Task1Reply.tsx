import React from 'react';
import {AbsoluteFill, Easing, useCurrentFrame} from 'remotion';
import {TEXT} from '../config';
import {C, FONT} from '../theme';
import {BOUNCE, exitT, FIRM, lin, sp} from '../anim';
import {DEMO_AT, TaskIntro} from '../components/TaskIntro';
import {Check, Clock, Rewind} from '../components/icons';
import {Sfx} from '../components/Sfx';

/** 6–16s: lead waits, competitor answers first → rewind → instant lime auto-reply */
export const TASK1_DURATION = 300;
const IN_AT = 64;
const SEEN_AT = 82;
const COMP_AT = 130;
const WIPE_AT = 168;
const WIPE_END = 192;
const REPLY_AT = 200;

const PX = 90;
const PY = 480;
const PW = 900;
const PH = 820;

export const Task1Reply: React.FC = () => {
  const f = useCurrentFrame();
  const t = TEXT.t1;
  const ex = exitT(f, TASK1_DURATION);
  const panel = sp(f, DEMO_AT, FIRM);
  const inc = sp(f, IN_AT, BOUNCE);
  const seen = sp(f, SEEN_AT);
  const comp = sp(f, COMP_AT, BOUNCE);
  const reply = sp(f, REPLY_AT, {damping: 10, stiffness: 260, mass: 0.6});
  const meta = sp(f, REPLY_AT + 8);

  // waiting timer: 0 → 120 min
  const mins = Math.round(lin(f, SEEN_AT + 4, COMP_AT + 20, 0, 120, Easing.in(Easing.quad)));
  const timer = mins >= 120 ? t.timerEnd : `${mins} ${t.timerUnit}`;

  // rewind wipe sweeps right → left across the panel
  const wx = lin(f, WIPE_AT, WIPE_END, PW + 40, -60, Easing.inOut(Easing.cubic));
  const wiping = f >= WIPE_AT && f < WIPE_END + 4;
  const oldVisible = f < WIPE_END;

  return (
    <AbsoluteFill style={{fontFamily: FONT, opacity: 1 - ex}}>
      <TaskIntro i={0} from="fan" />

      <div
        style={{
          position: 'absolute',
          left: PX,
          top: PY,
          width: PW,
          height: PH,
          borderRadius: 44,
          background: C.surface,
          overflow: 'hidden',
          opacity: panel,
          transform: `translateY(${60 * (1 - panel)}px)`,
        }}
      >
        {/* chat header */}
        <div style={{position: 'absolute', left: 36, top: 30, display: 'flex', alignItems: 'center', gap: 22}}>
          <div style={{width: 76, height: 76, borderRadius: 38, background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36, fontWeight: 800, color: C.sub}}>
            L
          </div>
          <div>
            <div style={{fontSize: 40, fontWeight: 800, color: C.text}}>{t.chatName}</div>
            <div style={{fontSize: 28, fontWeight: 600, color: C.sub}}>{t.chatSub}</div>
          </div>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 136, height: 2, background: C.line}} />

        {/* incoming */}
        <div
          style={{
            position: 'absolute',
            left: 40,
            top: 180,
            padding: '24px 34px',
            borderRadius: '36px 36px 36px 10px',
            background: C.bg,
            fontSize: 50,
            fontWeight: 700,
            color: C.text,
            transformOrigin: 'left bottom',
            transform: `scale(${inc})`,
          }}
        >
          {t.incoming}
        </div>

        {/* old timeline: seen + waiting + competitor — erased by the rewind wipe */}
        {oldVisible && (
          <div style={{position: 'absolute', inset: 0, clipPath: wiping ? `inset(0 ${Math.max(0, PW - wx)}px 0 0)` : undefined}}>
            <div style={{position: 'absolute', left: 44, top: 300, display: 'flex', alignItems: 'center', gap: 14, opacity: seen, transform: `translateY(${20 * (1 - seen)}px)`}}>
              <Clock size={46} angle={(f - SEEN_AT) * 40} color={C.sub} />
              <span style={{fontSize: 34, fontWeight: 700, color: C.sub}}>{t.seen}</span>
              <span style={{fontSize: 34, fontWeight: 700, color: C.sub}}>·</span>
              <span style={{fontSize: 34, fontWeight: 800, color: C.text}}>{timer}</span>
            </div>
            <div style={{position: 'absolute', right: 40, top: 400, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 10}}>
              <div style={{fontSize: 28, fontWeight: 800, color: C.sub, letterSpacing: 2, opacity: comp}}>{t.competitorLabel.toUpperCase()}</div>
              <div
                style={{
                  padding: '24px 34px',
                  maxWidth: 620,
                  borderRadius: '36px 36px 10px 36px',
                  background: C.sub,
                  fontSize: 46,
                  fontWeight: 700,
                  color: C.bg,
                  transformOrigin: 'right bottom',
                  transform: `scale(${comp})`,
                }}
              >
                {t.competitor}
              </div>
            </div>
          </div>
        )}

        {/* rewind band */}
        {wiping && (
          <div style={{position: 'absolute', top: 150, bottom: 0, left: wx, width: 14, background: C.lime}}>
            <div
              style={{
                position: 'absolute',
                top: 270,
                left: -96,
                width: 200,
                height: 64,
                borderRadius: 32,
                background: C.lime,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                fontSize: 30,
                fontWeight: 800,
                color: C.bg,
              }}
            >
              <Rewind size={30} />
              {t.rewind}
            </div>
          </div>
        )}

        {/* instant auto-reply */}
        {f >= REPLY_AT && (
          <div style={{position: 'absolute', right: 40, top: 330, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 16}}>
            <div
              style={{
                padding: '26px 34px',
                maxWidth: 680,
                borderRadius: '36px 36px 10px 36px',
                background: C.lime,
                fontSize: 50,
                fontWeight: 800,
                color: C.bg,
                display: 'flex',
                alignItems: 'flex-end',
                gap: 18,
                transformOrigin: 'right bottom',
                transform: `scale(${reply})`,
              }}
            >
              <span>{t.reply}</span>
              <Check size={44} stroke={3.4} />
            </div>
            <div style={{fontSize: 32, fontWeight: 800, color: C.lime, opacity: meta, transform: `translateY(${20 * (1 - meta)}px)`}}>{t.replyMeta}</div>
          </div>
        )}
      </div>

      <Sfx at={IN_AT} k="pop" />
      <Sfx at={COMP_AT} k="pop" />
      <Sfx at={WIPE_AT} k="tick" volume={0.35} />
      <Sfx at={REPLY_AT} k="pop" volume={0.6} />
    </AbsoluteFill>
  );
};
