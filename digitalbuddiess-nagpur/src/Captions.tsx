// Word-by-word captions for the narrator, timed from src/vo.json. Hidden on scenes that already show the line big.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, FONT, SCENES, VIDEO, VO} from './config';
import {ease, prog} from './lib/anim';

const HIDE = new Set<string>([]);

export const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / VIDEO.fps;
  const line = VO.find((l) => t >= l.start - 0.05 && t < l.start + l.dur + 0.25);
  if (!line || HIDE.has(line.scene)) return null;
  const words = line.text.split(' ');
  // spread the line's time over its words, weighted by length
  const w = words.map((x) => Math.max(2, x.replace(/[^\p{L}\p{N}]/gu, '').length) + 1.5);
  const sum = w.reduce((a, b) => a + b, 0);
  const local = (t - line.start) / line.dur;
  let acc = 0;
  const startF = Math.round(line.start * VIDEO.fps);
  const appear = prog(frame, startF - 2, 6, ease.out);
  const sceneEnd = SCENES[line.scene].from + SCENES[line.scene].dur;
  const out = 1 - prog(frame, sceneEnd - 4, 4);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, bottom: 190, display: 'flex', justifyContent: 'center', opacity: appear * out, transform: `translateY(${(1 - appear) * 16}px)`}}>
      <div style={{maxWidth: 940, padding: '20px 30px', borderRadius: 28, background: 'rgba(12,12,14,0.78)', border: '1px solid rgba(255,255,255,0.08)', backdropFilter: 'blur(10px)', textAlign: 'center', fontFamily: FONT.sans, fontWeight: 700, fontSize: 46, lineHeight: 1.25, letterSpacing: -0.3}}>
        {words.map((x, i) => {
          const s = acc / sum;
          acc += w[i];
          const active = local >= s && local < acc / sum;
          const past = local >= acc / sum;
          return (
            <span key={i} style={{color: active ? C.lime : '#fff', opacity: active || past ? 1 : 0.5, marginRight: '0.26em', display: 'inline-block', transform: `scale(${active ? 1.06 : 1})`}}>
              {x}
            </span>
          );
        })}
      </div>
    </div>
  );
};
