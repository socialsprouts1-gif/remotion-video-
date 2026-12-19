import React from 'react';
import {useCurrentFrame} from 'remotion';
import {TEXT} from '../config';
import {C, FONT} from '../theme';
import {lin} from '../anim';
import {SCENES} from '../scenes';

/** top progress: 5 segments that fill as each task plays, plus a "02 / 05" counter */
export const Hud: React.FC = () => {
  const f = useCurrentFrame();
  const tasks = SCENES.filter((s) => s.id.startsWith('task'));
  const first = SCENES.find((s) => s.id === 'setup')!;
  const end = SCENES.find((s) => s.id === 'payoff')!;
  const vis = lin(f, first.start + 20, first.start + 34) * (1 - lin(f, end.start - 4, end.start + 8));
  if (vis <= 0) return null;
  const cur = tasks.findIndex((s) => f >= s.start && f < s.start + s.dur);
  return (
    <div style={{position: 'absolute', top: 96, left: 80, right: 80, opacity: vis, fontFamily: FONT}}>
      <div style={{display: 'flex', gap: 10}}>
        {tasks.map((s, k) => {
          const p = lin(f, s.start, s.start + s.dur);
          return (
            <div key={s.id} style={{flex: 1, height: 6, borderRadius: 3, background: 'rgba(242,242,240,0.12)', overflow: 'hidden'}}>
              <div style={{width: `${p * 100}%`, height: '100%', background: k === cur ? C.lime : C.text, opacity: k === cur ? 1 : 0.55}} />
            </div>
          );
        })}
      </div>
      <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 14, fontSize: 22, fontWeight: 800, letterSpacing: 3, color: C.sub}}>
        <span>{TEXT.hudTitle}</span>
        <span>
          <span style={{color: cur >= 0 ? C.lime : C.sub}}>{cur >= 0 ? String(cur + 1).padStart(2, '0') : '00'}</span> / 05
        </span>
      </div>
    </div>
  );
};
