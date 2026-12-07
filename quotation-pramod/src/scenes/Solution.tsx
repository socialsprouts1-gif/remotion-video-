import React from 'react';
import {Audio, staticFile, useCurrentFrame} from 'remotion';
import {scenes} from '../content';
import {C, FONT, Headline, SceneFrame, T, fade, segF, segEndF, useSp} from '../ui';
import {Icon, IconName} from '../icons';

const S = scenes.solution;
const POS = [{x: 20, y: 40}, {x: 500, y: 40}, {x: 500, y: 530}, {x: 20, y: 530}];
const W = 380, H = 330;
export const Solution: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSp();
  let active = -1;
  for (let i = 0; i < 4; i++) if (f >= segF('solution', i + 1) - 4) active = i;
  const loopAll = f > segEndF('solution', 4) + 6;
  if (loopAll) active = Math.floor((f - segEndF('solution', 4)) / 8) % 4;
  // dot travelling around the loop
  const pts = [[210, 205], [690, 205], [690, 695], [210, 695]];
  const per = 480 * 4;
  const d = (((f - 10) * 9) % per + per) % per;
  const side = Math.floor(d / 480), q = (d % 480) / 480;
  const [x1, y1] = pts[side], [x2, y2] = pts[(side + 1) % 4];
  const loopOp = fade(f, segF('solution', 0) + 30, 15);
  return (
    <SceneFrame id="solution" kicker={S.kicker} headline={<Headline text={S.headline} />}>
      <Audio src={staticFile('audio/vo/solution.wav')} />
      <svg width={900} height={900} style={{position: 'absolute', inset: 0, opacity: loopOp}}>
        <rect x={210} y={205} width={480} height={490} fill="none" stroke={C.olive} strokeWidth={8} strokeDasharray="4 22" strokeLinecap="round" />
        {[[450, 205, 0], [690, 450, 90], [450, 695, 180], [210, 450, 270]].map(([x, y, r], i) => (
          <path key={i} d="M-14 -20 L10 0 L-14 20" transform={`translate(${x} ${y}) rotate(${r})`} fill="none" stroke={C.olive} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />
        ))}
        <circle cx={x1 + (x2 - x1) * q} cy={y1 + (y2 - y1) * q} r={16} fill={C.dark} />
      </svg>
      <div style={{position: 'absolute', left: 380, top: 380, width: 140, height: 140, borderRadius: 70, background: C.dark, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transform: `scale(${sp(segF('solution', 0) + 34)})`}}>
        <Icon name="growth" size={64} color={C.cream} sw={8} />
        <T size={22} w={700} color={C.cream}>{S.centerLabel}</T>
      </div>
      {S.blocks.map((b, i) => {
        const k = sp(segF('solution', 0) + 4 + i * 7);
        const on = active === i;
        const pop = on && !loopAll ? sp(segF('solution', i + 1) - 4, {damping: 12}) : 0;
        return (
          <div key={i} style={{position: 'absolute', left: POS[i].x, top: POS[i].y, width: W, height: H, borderRadius: 34, background: on ? C.olive : C.white, border: `4px solid ${on ? C.olive : C.beige}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, transform: `scale(${k * (1 + 0.05 * Math.sin(pop * Math.PI))})`, opacity: Math.min(1, k * 1.5)}}>
            <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 24, color: on ? C.beige : C.olive, letterSpacing: 3}}>0{i + 1}</div>
            <Icon name={b.icon as IconName} size={110} sw={6} color={on ? C.white : C.dark} fill={on ? C.olive : C.beige} />
            <T size={46} w={700} color={on ? C.white : C.dark}>{b.title}</T>
            <T size={30} color={on ? C.cream : C.olive}>{b.role}</T>
          </div>
        );
      })}
    </SceneFrame>
  );
};
