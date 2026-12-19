import React from 'react';
import {useCurrentFrame} from 'remotion';
import {TEXT} from '../config';
import {C, FONT} from '../theme';
import {mix, sp} from '../anim';

/**
 * Small lime wordmark bottom-right; grows to centre during the last second.
 * To use the real logo, replace the text <div> with <Img src={staticFile('logo.png')} style={{height: 34}} />.
 */
export const Wordmark: React.FC<{total: number}> = ({total}) => {
  const f = useCurrentFrame();
  const g = sp(f, total - 30, {damping: 15, stiffness: 140, mass: 0.85});
  const x = mix(912, 540, g);
  const y = mix(1816, 960, g);
  const s = mix(1, 3.4, g);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${s})`,
        fontFamily: FONT,
        fontSize: 30,
        fontWeight: 900,
        letterSpacing: 5,
        color: C.lime,
        whiteSpace: 'nowrap',
      }}
    >
      {TEXT.brand}
    </div>
  );
};
