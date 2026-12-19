import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, FONT} from '../theme';
import {sp} from '../anim';
import {CHUNKS} from './subtitleTiming';

/** burned-in VO subtitles, lower third, current word in lime */
export const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  const chunk = CHUNKS.find((c) => f >= c.t0 && f < c.t1);
  if (!chunk) return null;
  const a = sp(f, chunk.t0, {damping: 18, stiffness: 240, mass: 0.6});
  return (
    <div
      style={{
        position: 'absolute',
        left: 80,
        right: 80,
        top: 1420,
        textAlign: 'center',
        fontFamily: FONT,
        fontSize: 56,
        fontWeight: 800,
        lineHeight: 1.18,
        letterSpacing: -0.5,
        opacity: a,
        transform: `translateY(${16 * (1 - a)}px)`,
      }}
    >
      {chunk.words.map((w, k) => {
        const now = f >= w.t0 && f < w.t1;
        const said = f >= w.t1;
        return (
          <span key={k} style={{color: now ? C.lime : said ? C.text : C.sub}}>
            {w.w}
            {k < chunk.words.length - 1 ? ' ' : ''}
          </span>
        );
      })}
    </div>
  );
};
