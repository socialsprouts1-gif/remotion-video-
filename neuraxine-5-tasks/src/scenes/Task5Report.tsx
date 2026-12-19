import React from 'react';
import {AbsoluteFill, Easing, Img, staticFile, useCurrentFrame} from 'remotion';
import {PHOTOS, TEXT} from '../config';
import {Logo, LogoBadge} from '../components/Logo';
import {Phone} from '../components/Phone';
import {C, FONT} from '../theme';
import {exitT, FIRM, lin, mix, sp} from '../anim';
import {DEMO_AT, TaskIntro} from '../components/TaskIntro';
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
      {/* late-night desk behind the spreadsheet */}
      <AbsoluteFill style={{opacity: 0.55 * sheetIn * (1 - lin(f, CLOSE_AT, CLOSE_AT + 16))}}>
        <Img src={staticFile(PHOTOS.desk)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(14px) brightness(0.55)', transform: `scale(${mix(1.15, 1.05, lin(f, 0, 120))})`}} />
        <AbsoluteFill style={{background: 'rgba(17,17,17,0.35)'}} />
      </AbsoluteFill>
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
            boxShadow: '0 50px 90px rgba(0,0,0,0.6)',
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
            <div style={{marginLeft: 14}}>
              <Logo name="googlesheets" size={34} />
            </div>
            <span style={{fontSize: 30, fontWeight: 700, color: C.sub}}>{t.file}</span>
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

      {/* phone lock screen */}
      <Phone x={PH_X} y={PH_Y + 900 * (1 - phone)} w={PH_W} h={PH_H} time={t.clock} screenBg="#0E0F0C">
        <div style={{position: 'absolute', top: 96, left: 0, right: 0, textAlign: 'center', fontSize: 26, fontWeight: 600, color: C.sub}}>{t.date}</div>
        <div style={{position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center', color: C.text}}>
          <span style={{fontSize: 150, fontWeight: 300, letterSpacing: -6}}>{t.clock}</span>
          <span style={{fontSize: 40, fontWeight: 700, color: C.sub, marginLeft: 8}}>{t.clockSuffix}</span>
        </div>

        {/* notification */}
        <div
          style={{
            position: 'absolute',
            left: 18,
            right: 18,
            top: 330,
            borderRadius: 34,
            background: 'rgba(38,40,36,0.98)',
            padding: '20px 24px 16px',
            boxShadow: '0 24px 48px rgba(0,0,0,0.55)',
            transform: `translateY(${-420 * (1 - notif)}px)`,
            opacity: lin(f, NOTIF_AT, NOTIF_AT + 4),
          }}
        >
          <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
            <LogoBadge name="whatsapp" size={46} bg="#25D366" color="#FFFFFF" style={{boxShadow: 'none'}} />
            <span style={{fontSize: 24, fontWeight: 700, color: C.sub, flex: 1}}>{t.notifApp}</span>
            <span style={{fontSize: 24, fontWeight: 700, color: C.sub}}>{t.notifTime}</span>
          </div>
          <div style={{fontSize: 34, fontWeight: 800, color: C.text, margin: '14px 0 8px'}}>{t.notifTitle}</div>
          {t.rows.map((r) => (
            <Row key={r} text={r} />
          ))}
          <div style={{borderTop: `2px solid ${C.line}`, paddingTop: 12, marginTop: 2}}>
            <div style={{fontSize: 22, fontWeight: 700, color: C.sub, marginBottom: 8}}>{t.chartLabel}</div>
            <div style={{display: 'flex', alignItems: 'flex-end', gap: 10, height: 80}}>
              {[0.45, 0.6, 0.38, 0.72, 0.55, 0.8, 1].map((h, k) => {
                const g = lin(f, NOTIF_AT + 10 + k * 2, NOTIF_AT + 22 + k * 2);
                return <div key={k} style={{flex: 1, height: `${h * 100 * g}%`, borderRadius: 6, background: k === 6 ? C.lime : 'rgba(242,242,240,0.25)'}} />;
              })}
            </div>
          </div>
        </div>
      </Phone>

      <Sfx at={SHEET_AT} k="pop" volume={0.3} />
      <Sfx at={CLOSE_PRESS} k="tick" volume={0.4} />
      <Sfx at={NOTIF_AT} k="pop" volume={0.6} />
    </AbsoluteFill>
  );
};
