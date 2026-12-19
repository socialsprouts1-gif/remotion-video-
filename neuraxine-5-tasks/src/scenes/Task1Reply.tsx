import React from 'react';
import {AbsoluteFill, Easing, Img, staticFile, useCurrentFrame} from 'remotion';
import {PHOTOS, TEXT} from '../config';
import {C, FONT} from '../theme';
import {BOUNCE, exitT, FIRM, lin, sp} from '../anim';
import {DEMO_AT, TaskIntro} from '../components/TaskIntro';
import {Clock, Rewind} from '../components/icons';
import {Phone} from '../components/Phone';
import {Logo} from '../components/Logo';
import {Sfx} from '../components/Sfx';

/** 6–16s: lead asks price, nobody replies, competitor gets there first → rewind → instant auto-reply with product card */
export const TASK1_DURATION = 300;
const IN_AT = 66;
const SEEN_AT = 84;
const COMP_AT = 132;
const WIPE_AT = 170;
const WIPE_END = 194;
const REPLY_AT = 200;

const PX = 230;
const PY = 450;
const PW = 620;
const PH = 900;
const SW = PW - 28; // screen width

// WhatsApp dark-mode colours, for realism inside the phone
const WA = {bg: '#0B141A', bar: '#1F2C34', inB: '#202C33', outB: '#005C4B', text: '#E9EDEF', meta: '#8696A0', tick: '#53BDEB'};

const Ticks: React.FC<{color: string}> = ({color}) => (
  <svg width={30} height={18} viewBox="0 0 30 18">
    <path d="M1 9.5l5 5L16 3.5M11 13l1.5 1.5L23 3.5" stroke={color} strokeWidth={2.6} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** faint doodle wallpaper */
const Wallpaper: React.FC = () => (
  <svg width={SW} height={PH} style={{position: 'absolute', left: 0, top: 0, opacity: 0.05}}>
    <defs>
      <pattern id="wp" width="120" height="120" patternUnits="userSpaceOnUse">
        <circle cx="20" cy="22" r="9" stroke="#fff" strokeWidth="2.5" fill="none" />
        <path d="M70 15l10 10M80 15L70 25" stroke="#fff" strokeWidth="2.5" />
        <rect x="35" y="65" width="18" height="14" rx="3" stroke="#fff" strokeWidth="2.5" fill="none" />
        <path d="M90 80q8-12 16 0" stroke="#fff" strokeWidth="2.5" fill="none" />
        <path d="M10 95l6 6 10-12" stroke="#fff" strokeWidth="2.5" fill="none" />
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#wp)" />
  </svg>
);

export const Task1Reply: React.FC = () => {
  const f = useCurrentFrame();
  const t = TEXT.t1;
  const ex = exitT(f, TASK1_DURATION);
  const phone = sp(f, DEMO_AT, FIRM);
  const inc = sp(f, IN_AT, BOUNCE);
  const seen = sp(f, SEEN_AT);
  const comp = sp(f, COMP_AT, {damping: 14, stiffness: 200, mass: 0.7});
  const reply = sp(f, REPLY_AT, {damping: 11, stiffness: 260, mass: 0.6});
  const meta = sp(f, REPLY_AT + 10, BOUNCE);

  const mins = Math.round(lin(f, SEEN_AT + 4, COMP_AT + 20, 0, 120, Easing.in(Easing.quad)));
  const timer = mins >= 120 ? t.timerEnd : `${mins} ${t.timerUnit}`;

  const wx = lin(f, WIPE_AT, WIPE_END, SW + 40, -60, Easing.inOut(Easing.cubic));
  const wiping = f >= WIPE_AT && f < WIPE_END + 4;
  const oldVisible = f < WIPE_END;

  return (
    <AbsoluteFill style={{fontFamily: FONT, opacity: 1 - ex}}>
      <TaskIntro i={0} from="fan" />

      <Phone x={PX} y={PY + 80 * (1 - phone)} w={PW} h={PH} screenBg={WA.bg} style={{opacity: phone}}>
        <Wallpaper />
        {/* chat header */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 170, background: WA.bar, display: 'flex', alignItems: 'flex-end', padding: '0 26px 22px', gap: 16}}>
          <svg width={30} height={30} viewBox="0 0 24 24">
            <path d="M15 5l-7 7 7 7" stroke={WA.text} strokeWidth={2.6} fill="none" strokeLinecap="round" />
          </svg>
          <div style={{width: 70, height: 70, borderRadius: 35, background: '#6B7C85', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 800, color: WA.text}}>N</div>
          <div style={{flex: 1}}>
            <div style={{fontSize: 32, fontWeight: 700, color: WA.text}}>{t.chatName}</div>
            <div style={{fontSize: 22, color: WA.meta}}>{t.chatSub}</div>
          </div>
          <Logo name="whatsapp" size={40} />
        </div>

        <div style={{position: 'absolute', top: 190, left: 0, right: 0, textAlign: 'center'}}>
          <span style={{padding: '6px 18px', borderRadius: 10, background: WA.bar, color: WA.meta, fontSize: 22, fontWeight: 600}}>{t.day}</span>
        </div>

        {/* incoming */}
        <div
          style={{
            position: 'absolute',
            left: 24,
            top: 250,
            padding: '16px 22px 12px',
            borderRadius: '6px 22px 22px 22px',
            background: WA.inB,
            color: WA.text,
            transformOrigin: 'left top',
            transform: `scale(${inc})`,
            display: 'flex',
            alignItems: 'flex-end',
            gap: 14,
          }}
        >
          <span style={{fontSize: 36, fontWeight: 500}}>{t.incoming}</span>
          <span style={{fontSize: 20, color: WA.meta}}>{t.time}</span>
        </div>

        {/* old timeline (erased by the rewind) */}
        {oldVisible && (
          <div style={{position: 'absolute', inset: 0, clipPath: wiping ? `inset(0 ${Math.max(0, SW - wx)}px 0 0)` : undefined}}>
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 360,
                display: 'flex',
                justifyContent: 'center',
                opacity: seen,
                transform: `translateY(${20 * (1 - seen)}px)`,
              }}
            >
              <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '10px 22px', borderRadius: 30, background: 'rgba(31,44,52,0.9)'}}>
                <Clock size={34} angle={(f - SEEN_AT) * 40} color={WA.meta} />
                <span style={{fontSize: 26, fontWeight: 700, color: WA.meta}}>{t.seen} ·</span>
                <span style={{fontSize: 26, fontWeight: 800, color: WA.text}}>{timer}</span>
              </div>
            </div>
            {/* competitor notification drops over the chat */}
            <div
              style={{
                position: 'absolute',
                left: 18,
                right: 18,
                top: 70,
                padding: '18px 22px',
                borderRadius: 30,
                background: 'rgba(52,58,62,0.97)',
                boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
                display: 'flex',
                gap: 16,
                alignItems: 'center',
                transform: `translateY(${-200 * (1 - comp)}px)`,
                opacity: Math.min(1, comp * 1.5),
              }}
            >
              <div style={{width: 62, height: 62, borderRadius: 16, background: '#7A7A7A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, fontWeight: 900, color: '#111'}}>C</div>
              <div style={{flex: 1, minWidth: 0}}>
                <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 24, fontWeight: 800, color: WA.text}}>
                  <span>{t.competitorLabel}</span>
                  <span style={{color: WA.meta, fontWeight: 600}}>{t.competitorTime}</span>
                </div>
                <div style={{fontSize: 26, color: '#D0D6DA', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{t.competitor}</div>
              </div>
            </div>
          </div>
        )}

        {/* rewind band */}
        {wiping && (
          <div style={{position: 'absolute', top: 0, bottom: 0, left: wx, width: 12, background: C.lime}}>
            <div
              style={{
                position: 'absolute',
                top: 430,
                left: -92,
                width: 196,
                height: 60,
                borderRadius: 30,
                background: C.lime,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
                fontSize: 28,
                fontWeight: 800,
                color: C.bg,
              }}
            >
              <Rewind size={28} />
              {t.rewind}
            </div>
          </div>
        )}

        {/* instant auto-reply with product card */}
        {f >= REPLY_AT && (
          <div style={{position: 'absolute', right: 24, top: 330, width: 410, transformOrigin: 'right top', transform: `scale(${reply})`}}>
            <div style={{padding: 8, borderRadius: '22px 6px 22px 22px', background: WA.outB}}>
              <div style={{borderRadius: 16, overflow: 'hidden', background: '#0A4A3D'}}>
                <Img src={staticFile(PHOTOS.product)} style={{width: '100%', height: 190, objectFit: 'cover', display: 'block'}} />
                <div style={{padding: '12px 16px'}}>
                  <div style={{fontSize: 26, fontWeight: 800, color: WA.text}}>{t.productName}</div>
                  <div style={{fontSize: 24, fontWeight: 700, color: C.lime}}>{t.productPrice}</div>
                </div>
              </div>
              <div style={{padding: '12px 12px 4px', fontSize: 28, color: WA.text, lineHeight: 1.25}}>{t.reply}</div>
              <div style={{display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 6, padding: '0 10px 4px'}}>
                <span style={{fontSize: 20, color: '#9FC3BA'}}>{t.time}</span>
                <Ticks color={f > REPLY_AT + 14 ? WA.tick : WA.meta} />
              </div>
            </div>
            <div style={{display: 'flex', gap: 8, marginTop: 6}}>
              {t.replyButtons.map((b) => (
                <div key={b} style={{flex: 1, padding: '14px 0', borderRadius: 16, background: WA.inB, textAlign: 'center', fontSize: 24, fontWeight: 700, color: WA.tick}}>
                  {b}
                </div>
              ))}
            </div>
          </div>
        )}
      </Phone>

      {/* lime speed badge outside the phone */}
      <div
        style={{
          position: 'absolute',
          left: 70,
          top: 1262,
          transform: `scale(${meta}) rotate(-5deg)`,
          padding: '16px 28px',
          borderRadius: 40,
          background: C.lime,
          color: C.bg,
          fontSize: 34,
          fontWeight: 900,
          boxShadow: '0 20px 40px rgba(0,0,0,0.45)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
        }}
      >
        <svg width={30} height={30} viewBox="0 0 24 24">
          <path d="M13 2L4 14h7l-1 8 9-12h-7z" fill={C.bg} />
        </svg>
        {t.replyMeta}
      </div>

      <Sfx at={IN_AT} k="pop" />
      <Sfx at={COMP_AT} k="pop" />
      <Sfx at={WIPE_AT} k="tick" volume={0.35} />
      <Sfx at={REPLY_AT} k="pop" volume={0.6} />
      <Sfx at={REPLY_AT + 10} k="tick" volume={0.35} />
    </AbsoluteFill>
  );
};
