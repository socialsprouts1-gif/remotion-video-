import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {TEXT} from '../config';
import {C, FONT} from '../theme';
import {exitT, FIRM, lin, mix, sp} from '../anim';
import {ArrowDown} from '../components/icons';
import {Sfx} from '../components/Sfx';
import {Node, NODE_X, NODE_Y} from './Payoff';

/** 45–50s: nodes fan back into five numbered cards; comment CTA; wordmark takes the last second (see Wordmark) */
export const CTA_DURATION = 150;
const FAN_AT = 2;
const HEAD_AT = 20;
const HOP_AT = 46;
const HOP_GAP = 7;
/** content clears before the wordmark grows to centre */
const CLEAR_AT = CTA_DURATION - 36;

const fanX = (i: number) => 540 + (i - 2) * 192;
const fanY = (i: number) => 1010 + (i - 2) ** 2 * 18;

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
        const hopT = (f - (HOP_AT + i * HOP_GAP)) / 12;
        const hop = hopT > 0 && hopT < 1 ? Math.sin(hopT * Math.PI) * 46 : 0;
        return (
          <Node
            key={i}
            x={mix(NODE_X(i), fanX(i), fan)}
            y={mix(NODE_Y, fanY(i), fan) - hop}
            m={1 - fan}
            lit={1 - lin(f, FAN_AT, FAN_AT + 12)}
            label={String(i + 1)}
            rot={(i - 2) * 6 * fan}
            cardW={180}
            cardH={256}
            numSize={150}
          />
        );
      })}

      <div style={{position: 'absolute', top: 360, left: 60, right: 60, textAlign: 'center'}}>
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

      <Sfx at={FAN_AT + 4} k="tick" />
      {[0, 1, 2, 3, 4].map((i) => (
        <Sfx key={i} at={HOP_AT + i * HOP_GAP} k="pop" volume={0.25} />
      ))}
    </AbsoluteFill>
  );
};
