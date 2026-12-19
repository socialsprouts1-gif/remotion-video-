import React from 'react';
import {AbsoluteFill, Easing, useCurrentFrame} from 'remotion';
import {TEXT} from '../config';
import {C, FONT} from '../theme';
import {exitT, FIRM, lin, sp} from '../anim';
import {DEMO_AT, TaskIntro} from '../components/TaskIntro';
import {ChatGlyph} from '../components/icons';
import {Sfx} from '../components/Sfx';

/** 33–40s: spreadsheet shrinks and closes; phone slides up; 9:00 AM summary notification drops in */
export const TASK5_DURATION = 210;
const SHEET_AT = DEMO_AT + 2;
const CLOSE_PRESS = 84;
const CLOSE_AT = 90;
const PHONE_AT = 104;
const NOTIF_AT = 134;

const PH_X = 290;
const PH_Y = 470;
const PH_W = 500;
const PH_H = 860;

/** render "Revenue: ₹[ ]" with the [ ] placeholder in lime */
const Row: React.FC<{text: string}> = ({text}) => {
  const parts = text.split(/(\[ ?\])/);
  return (
    <div style={{fontSize: 32, fontWeight: 700, color: C.text, padding: '10px 0', borderTop: `2px solid ${C.line}`}}>
      {parts.map((p, k) => (
        <span key={k} style={{color: /^\[ ?\]$/.test(p) ? C.lime : C.text}}>
          {p}
        </span>
      ))}
    </div>
  );
};

export const Task5Report: React.FC = () => {
  const f = useCurrentFrame();
  const t = TEXT.t5;
  const ex = exitT(f, TASK5_DURATION);
  const sheetIn = sp(f, SHEET_AT, FIRM);
  const close = lin(f, CLOSE_AT, CLOSE_AT + 12, 0, 1, Easing.in(Easing.back(1.8)));
  const phone = sp(f, PHONE_AT, FIRM);
  const notif = sp(f, NOTIF_AT, {damping: 12, stiffness: 200, mass: 0.75});
  const pressed = f >= CLOSE_PRESS;

  return (
    <AbsoluteFill style={{fontFamily: FONT, opacity: 1 - ex}}>
      <TaskIntro i={4} from="slide" />

      {/* spreadsheet window */}
      {close < 1 && (
        <div
          style={{
            position: 'absolute',
            left: 160,
            top: 560,
            width: 760,
            height: 600,
            borderRadius: 32,
            background: C.surface,
            overflow: 'hidden',
            opacity: sheetIn,
            transform: `translateY(${60 * (1 - sheetIn)}px) scale(${1 - close}) rotate(${-6 * close}deg)`,
          }}
        >
          <div style={{height: 76, display: 'flex', alignItems: 'center', padding: '0 28px', gap: 12, borderBottom: `2px solid ${C.line}`}}>
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: 13,
                background: pressed ? C.lime : C.sub,
                transform: `scale(${pressed ? 1.25 : 1})`,
              }}
            />
            {[0, 1].map((k) => (
              <div key={k} style={{width: 26, height: 26, borderRadius: 13, background: C.sub, opacity: 0.5}} />
            ))}
            <span style={{marginLeft: 14, fontSize: 30, fontWeight: 700, color: C.sub}}>{t.file}</span>
          </div>
          <div style={{padding: 24, display: 'grid', gridTemplateColumns: '60px repeat(5, 1fr)', gap: 8}}>
            {Array.from({length: 8 * 6}, (_, k) => {
              const r = Math.floor(k / 6);
              const c = k % 6;
              const head = r === 0 || c === 0;
              const w = 30 + ((k * 37) % 55);
              return (
                <div key={k} style={{height: 50, borderRadius: 8, background: head ? C.bg : 'rgba(17,17,17,0.55)', display: 'flex', alignItems: 'center', padding: '0 10px'}}>
                  {!head && <div style={{height: 10, width: `${w}%`, borderRadius: 5, background: C.sub, opacity: 0.45}} />}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* phone */}
      <div
        style={{
          position: 'absolute',
          left: PH_X,
          top: PH_Y,
          width: PH_W,
          height: PH_H,
          borderRadius: 70,
          background: C.surface,
          padding: 16,
          transform: `translateY(${900 * (1 - phone)}px)`,
        }}
      >
        <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 56, background: C.bg, overflow: 'hidden'}}>
          <div style={{position: 'absolute', top: 22, left: '50%', width: 120, height: 34, marginLeft: -60, borderRadius: 17, background: C.surface}} />
          <div style={{position: 'absolute', top: 110, left: 0, right: 0, textAlign: 'center', color: C.text}}>
            <span style={{fontSize: 150, fontWeight: 300, letterSpacing: -6}}>{t.clock}</span>
            <span style={{fontSize: 40, fontWeight: 700, color: C.sub, marginLeft: 8}}>{t.clockSuffix}</span>
          </div>

          {/* notification */}
          <div
            style={{
              position: 'absolute',
              left: 20,
              right: 20,
              top: 330,
              borderRadius: 34,
              background: C.surface,
              padding: '22px 26px 14px',
              transform: `translateY(${-420 * (1 - notif)}px)`,
              opacity: lin(f, NOTIF_AT, NOTIF_AT + 4),
            }}
          >
            <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
              <div style={{width: 44, height: 44, borderRadius: 12, background: C.lime, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <ChatGlyph size={28} />
              </div>
              <span style={{fontSize: 26, fontWeight: 700, color: C.sub, flex: 1}}>{t.notifApp}</span>
              <span style={{fontSize: 26, fontWeight: 700, color: C.sub}}>{t.notifTime}</span>
            </div>
            <div style={{fontSize: 36, fontWeight: 800, color: C.text, margin: '16px 0 10px'}}>{t.notifTitle}</div>
            {t.rows.map((r) => (
              <Row key={r} text={r} />
            ))}
          </div>
        </div>
      </div>

      <Sfx at={SHEET_AT} k="pop" volume={0.3} />
      <Sfx at={CLOSE_PRESS} k="tick" volume={0.4} />
      <Sfx at={NOTIF_AT} k="pop" volume={0.6} />
    </AbsoluteFill>
  );
};
