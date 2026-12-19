import React from 'react';
import {content, fill} from '../content';
import {C, ease, FONT, pt, rand} from '../theme';
import {Headline, Icon, Phone, Stage, useFilm} from '../ui';

// Scene 1: the shop board swings in, the counter phone lights up with 5 enquiries.
export const Hook: React.FC = () => {
  const {t, Q} = useFilm();
  const S = Q.S.hook;
  const k = t - Q.hookBoard;
  const drop = pt(t, Q.hookBoard, Q.hookBoard + 0.55, ease.out);
  const swing = k > 0 ? 7 * Math.exp(-k * 2.6) * Math.sin(k * 9) : 0;
  const push = 1 + 0.035 * pt(t, S.start, S.end, (x) => x);
  const lastPing = Q.hookPings.filter((p) => t >= p).pop() ?? -9;
  const shake = t - lastPing < 0.18 ? Math.sin((t - lastPing) * 120) * 3 : 0;
  const glow = Math.max(0, 1 - (t - lastPing) / 0.5);

  return (
    <>
      <Headline small={fill(content.screen.hookSmall)} text={`*${fill(content.screen.hookBig)}*`} t={t} at={S.start + 0.35} size={92} />
      <Stage>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`, transformOrigin: '50% 60%'}}>
          {/* shelves */}
          {[0, 1, 2].map((row) => (
            <div key={row} style={{position: 'absolute', left: 30, top: 200 + row * 118, width: 540, height: 108}}>
              <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 8, background: C.line, borderRadius: 4}} />
              {Array.from({length: 7}).map((_, i) => {
                const h = 54 + Math.round(rand(row * 10 + i) * 38);
                const w = 56 + Math.round(rand(row * 7 + i * 3) * 12);
                const p = pt(t, S.start + 0.25 + (row * 7 + i) * 0.025, S.start + 0.6 + (row * 7 + i) * 0.025, ease.back);
                const lime = (row * 7 + i) % 5 === 1;
                return (
                  <div
                    key={i}
                    style={{
                      position: 'absolute',
                      bottom: 8,
                      left: 8 + i * 76,
                      width: w,
                      height: h,
                      borderRadius: 6,
                      background: lime ? C.lime : i % 2 ? C.panel2 : '#242424',
                      border: `2px solid ${lime ? C.lime : C.line}`,
                      transform: `translateY(${(1 - p) * 30}px) scaleY(${p})`,
                      transformOrigin: '50% 100%',
                      opacity: p,
                    }}
                  >
                    <div style={{position: 'absolute', left: 8, right: 8, top: 10, height: 5, borderRadius: 3, background: lime ? C.ink : C.line}} />
                    <div style={{position: 'absolute', left: 8, width: 22, top: 22, height: 5, borderRadius: 3, background: lime ? C.ink : C.line}} />
                  </div>
                );
              })}
            </div>
          ))}
          {/* counter */}
          <div style={{position: 'absolute', left: 0, right: 0, top: 572, height: 168, background: C.panel, borderRadius: 18, borderTop: `6px solid ${C.panel2}`}}>
            <div style={{position: 'absolute', left: 30, top: 40, width: 120, height: 70, borderRadius: 10, background: C.panel2}} />
            <div style={{position: 'absolute', left: 170, top: 56, width: 86, height: 54, borderRadius: 10, background: C.panel2}} />
            <div style={{position: 'absolute', left: 36, top: 54, width: 60, height: 6, borderRadius: 3, background: C.lime}} />
          </div>
          {/* shop board */}
          <div
            style={{
              position: 'absolute',
              left: 30,
              top: 10,
              width: 540,
              height: 160,
              transform: `translateY(${(1 - drop) * -260}px) rotate(${swing}deg)`,
              transformOrigin: '50% -40px',
            }}
          >
            <div style={{position: 'absolute', left: 90, top: -40, width: 3, height: 44, background: C.line}} />
            <div style={{position: 'absolute', right: 90, top: -40, width: 3, height: 44, background: C.line}} />
            <div style={{position: 'absolute', inset: 0, background: C.panel, border: `4px solid ${C.lime}`, borderRadius: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
              <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 58, color: C.lime, letterSpacing: '0.04em', lineHeight: 1}}>{content.client.shopBoard}</div>
              <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 19, color: C.text, letterSpacing: '0.18em', marginTop: 12}}>{content.client.shopTagline}</div>
            </div>
          </div>
          {/* phone on the counter */}
          <Phone w={290} h={560} header={false} glow={glow} style={{left: 600, top: 40, transform: `translateX(${shake}px) rotate(${shake * 0.3}deg)`}}>
            <div style={{position: 'absolute', inset: 0, padding: '46px 14px 0'}}>
              <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 64, color: C.text, textAlign: 'center', lineHeight: 1}}>11:24</div>
              <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 15, color: C.muted, textAlign: 'center', marginBottom: 16}}>Saturday, 19 December</div>
              {content.demos.inbox.map((m, i) => {
                const p = pt(t, Q.hookPings[i], Q.hookPings[i] + 0.35, ease.back);
                return (
                  <div key={i} style={{display: 'flex', gap: 9, alignItems: 'center', background: C.panel, borderRadius: 14, padding: '8px 10px', marginBottom: 7, opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * -30}px) scale(${0.85 + 0.15 * p})`}}>
                    <div style={{width: 30, height: 30, borderRadius: 9, background: C.lime, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
                      <Icon name="chat" size={20} color={C.ink} stroke={2} />
                    </div>
                    <div style={{minWidth: 0}}>
                      <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 13, color: C.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{m.name}</div>
                      <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 12, color: C.muted, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{m.msg}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </Phone>
          {/* unread counter bubble */}
          {(() => {
            const n = Q.hookPings.filter((p) => t >= p).length;
            if (!n) return null;
            const p = pt(t, Q.hookPings[0], Q.hookPings[0] + 0.3, ease.back);
            return (
              <div style={{position: 'absolute', left: 852, top: 22, width: 54, height: 54, borderRadius: 27, background: C.lime, color: C.ink, fontFamily: FONT, fontWeight: 800, fontSize: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${p * (1 + glow * 0.15)})`}}>
                {n}
              </div>
            );
          })()}
        </div>
      </Stage>
    </>
  );
};
