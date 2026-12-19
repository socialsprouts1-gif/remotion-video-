import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {TASK_LOGOS, TEXT} from '../config';
import {Logo} from '../components/Logo';
import {C, FONT} from '../theme';
import {exitT, FIRM, lin, mix, sp} from '../anim';
import {ArrowDown} from '../components/icons';
import {Sfx} from '../components/Sfx';
import {Node, NODE_X, NODE_Y} from './Payoff';

/** 45–50s: nodes fan back into five numbered cards; comment CTA; wordmark takes the last second (see Wordmark) */
export const CTA_DURATION = 150;
const FAN_AT = 2;
const HEAD_AT = 20;
const COMMENT_AT = 40;
const COMMENT_GAP = 14;
/** content clears before the wordmark grows to centre */
const CLEAR_AT = CTA_DURATION - 36;

const fanX = (i: number) => 540 + (i - 2) * 192;
const fanY = (i: number) => 1090 + (i - 2) ** 2 * 18;

/** split "Comment karo: 1, 2, 3, 4 ya 5 👇" into two lines and swap the emoji for a drawn arrow */
const parseCta = (s: string) => {
  const arrow = s.includes('👇');
  const clean = s.replace('👇', '').trim();
  const k = clean.indexOf(':');
  return {lines: k > 0 ? [clean.slice(0, k + 1), clean.slice(k + 1).trim()] : [clean], arrow};
};

export const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const fan = sp(f, FAN_AT, {damping: 14, stiffness: 150, mass: 0.85});
  const head = sp(f, HEAD_AT);
  const clear = exitT(f, CLEAR_AT + 10, 10);
  const {lines, arrow} = parseCta(TEXT.cta.headline);
  const bob = Math.sin(f / 5) * 10;

  return (
    <AbsoluteFill style={{fontFamily: FONT, opacity: 1 - clear}}>
      {[0, 1, 2, 3, 4].map((i) => {
        // a card hops when someone comments its number
        let hop = 0;
        TEXT.cta.comments.forEach((c, k) => {
          if (Number(c.text) !== i + 1) return;
          const hopT = (f - (COMMENT_AT + k * COMMENT_GAP + 4)) / 14;
          if (hopT > 0 && hopT < 1) hop = Math.sin(hopT * Math.PI) * 60;
        });
        return (
          <Node
            key={i}
            x={mix(NODE_X(i), fanX(i), fan)}
            y={mix(NODE_Y, fanY(i), fan) - hop}
            m={1 - fan}
            lit={1 - lin(f, FAN_AT, FAN_AT + 12)}
            label={String(i + 1)}
            logo={TASK_LOGOS[i]}
            logoT={1 - lin(f, FAN_AT + 2, FAN_AT + 12)}
            rot={(i - 2) * 6 * fan}
            cardW={180}
            cardH={256}
            numSize={150}
          />
        );
      })}

      <div style={{position: 'absolute', top: 200, left: 60, right: 60, textAlign: 'center'}}>
        {lines.map((l, k) => {
          const a = sp(f, HEAD_AT + k * 5);
          return (
            <div key={k} style={{fontSize: k === 0 ? 96 : 104, fontWeight: 900, letterSpacing: -3, lineHeight: 1.08, color: k === 0 ? C.text : C.lime, opacity: a, transform: `translateY(${50 * (1 - a)}px)`}}>
              {l}
            </div>
          );
        })}
        {arrow && (
          <div style={{display: 'flex', justifyContent: 'center', marginTop: 10, opacity: head, transform: `translateY(${bob}px)`}}>
            <ArrowDown size={100} />
          </div>
        )}
      </div>

      {/* comments panel */}
      <div
        style={{
          position: 'absolute',
          left: 110,
          right: 110,
          top: 600,
          padding: '18px 26px 10px',
          borderRadius: 32,
          background: C.surface,
          boxShadow: '0 30px 60px rgba(0,0,0,0.45)',
          opacity: lin(f, COMMENT_AT - 12, COMMENT_AT - 2),
          transform: `translateY(${30 * (1 - lin(f, COMMENT_AT - 12, COMMENT_AT))}px)`,
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8}}>
          <Logo name="instagram" size={30} />
          <span style={{fontSize: 26, fontWeight: 800, color: C.text}}>{TEXT.cta.commentsTitle}</span>
        </div>
        {TEXT.cta.comments.map((c, k) => {
          const a = sp(f, COMMENT_AT + k * COMMENT_GAP);
          return (
            <div key={c.handle} style={{display: 'flex', alignItems: 'center', gap: 16, padding: '10px 0', borderTop: `2px solid ${C.line}`, opacity: a, transform: `translateX(${40 * (1 - a)}px)`}}>
              <div style={{width: 52, height: 52, borderRadius: 26, background: c.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, fontWeight: 900, color: C.bg}}>
                {c.handle[0].toUpperCase()}
              </div>
              <span style={{fontSize: 26, fontWeight: 700, color: C.sub, flex: 1}}>{c.handle}</span>
              <span style={{fontSize: 44, fontWeight: 900, color: C.lime}}>{c.text}</span>
              <svg width={30} height={30} viewBox="0 0 24 24">
                <path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" stroke={C.sub} strokeWidth={2.2} fill="none" />
              </svg>
            </div>
          );
        })}
      </div>

      <Sfx at={FAN_AT + 4} k="tick" />
      {TEXT.cta.comments.map((c, k) => (
        <Sfx key={c.handle} at={COMMENT_AT + k * COMMENT_GAP} k="pop" volume={0.35} />
      ))}
    </AbsoluteFill>
  );
};
