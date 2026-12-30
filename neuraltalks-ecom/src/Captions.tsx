// Big centred captions: the whole line sits on screen, each word turns from pale to ink as it is spoken.
// Accent words (*word* in the script) are set in italic serif violet.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, FONT, SCENES, VIDEO, VO, weight, words} from './config';
import {ease, prog} from './lib/anim';

export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / VIDEO.fps;
  const idx = VO.findIndex((l, i) => t >= l.start - 0.12 && t < (VO[i + 1]?.start ?? l.start + l.dur + 1.2) - 0.12);
  if (idx < 0) return null;
  const line = VO[idx];
  const ws = words(line.text);
  const wt = ws.map((x) => weight(x.w));
  const sum = wt.reduce((a, b) => a + b, 0);
  const local = (t - line.start) / line.dur;
  const startF = Math.round(line.start * VIDEO.fps);
  const appear = prog(frame, startF - 4, 8, ease.out);
  const endF = SCENES.cta.from + SCENES.cta.dur;
  const out = 1 - prog(frame, endF - 10, 8);
  let acc = 0;
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: 1420, display: 'flex', justifyContent: 'center', opacity: appear * out, transform: `translateY(${(1 - appear) * 22}px)`}}>
      <div style={{textAlign: 'center', fontFamily: FONT.display, fontWeight: 800, fontSize: 64, lineHeight: 1.18, letterSpacing: -1}}>
        {ws.map((x, i) => {
          const s = acc / sum;
          acc += wt[i];
          const on = prog(local, s - 0.02, 0.06, ease.soft);
          const color = x.acc ? (on > 0.5 ? C.violet : '#C9C0F2') : on > 0.5 ? C.ink : C.ghost;
          return (
            <span key={i} style={{color, marginRight: '0.24em', display: 'inline-block', fontFamily: x.acc ? FONT.serif : undefined, fontStyle: x.acc ? 'italic' : undefined, fontWeight: x.acc ? 400 : 800, fontSize: x.acc ? 74 : 64, letterSpacing: x.acc ? 0 : -1, transform: `translateY(${(1 - on) * 4}px)`}}>
              {x.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};
