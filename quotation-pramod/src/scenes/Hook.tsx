import React from 'react';
import {Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {scenes} from '../content';
import {C, FONT, Headline, SceneFrame, card, fade, segF, useSp} from '../ui';
import {DalMill, Gear, Icon} from '../icons';

const S = scenes.hook;
export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSp();
  const draw = interpolate(f, [2, 42], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const arrivals = S.enquiries.map((_, i) => segF('hook', 0) + 12 + i * 46);
  const n = arrivals.filter((a) => f >= a).length;
  const last = arrivals[Math.max(0, n - 1)];
  const buzz = n > 0 && f - last < 10 ? Math.sin((f - last) * 2.4) * 3.5 * (1 - (f - last) / 10) : 0;
  const phoneIn = sp(6, {damping: 18});
  return (
    <SceneFrame id="hook" kicker={S.kicker} headline={<Headline text={S.headline} at={segF('hook', 1)} />}>
      <Audio src={staticFile('audio/vo/hook.wav')} />
      {/* dal mill machine */}
      <div style={{position: 'absolute', left: -10, top: 300, opacity: fade(f, 0, 8)}}>
        <DalMill width={440} rot={f * 6} draw={draw} />
      </div>
      <div style={{position: 'absolute', left: 300, top: 190, opacity: fade(f, 30, 12)}}>
        <Gear size={110} rot={f * 4} />
      </div>
      <div style={{position: 'absolute', left: 230, top: 250, opacity: fade(f, 36, 12)}}>
        <Gear size={70} rot={-f * 6 + 20} fill={C.cream} />
      </div>
      {/* phone */}
      <div
        style={{
          position: 'absolute', left: 452, top: 40, width: 448, height: 820, borderRadius: 60, background: C.dark, padding: 16,
          transform: `translateY(${(1 - phoneIn) * 160}px) rotate(${buzz}deg)`, opacity: Math.min(1, phoneIn * 1.5),
        }}
      >
        <div style={{width: '100%', height: '100%', borderRadius: 46, background: C.cream, overflow: 'hidden', position: 'relative'}}>
          <div style={{height: 104, background: C.olive, display: 'flex', alignItems: 'center', gap: 14, padding: '18px 24px 0'}}>
            <Icon name="chat" size={52} color={C.white} fill={C.olive} sw={7} />
            <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 32, color: C.white, flex: 1}}>Enquiries</div>
            <div style={{minWidth: 50, height: 50, borderRadius: 25, background: C.cream, color: C.dark, fontFamily: FONT, fontWeight: 700, fontSize: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${n ? 1 + 0.25 * Math.max(0, 1 - (f - last) / 8) : 0})`}}>{n}</div>
          </div>
          {S.enquiries.map((e, i) => {
            if (f < arrivals[i]) return null;
            const pos = n - 1 - i;
            const k = sp(arrivals[i], {damping: 15, stiffness: 160});
            const y = 124 + pos * 166;
            return (
              <div key={i} style={{...card, position: 'absolute', left: 16, right: 16, top: y, height: 150, padding: '16px 18px', display: 'flex', gap: 14, alignItems: 'flex-start', transform: `translateY(${(1 - k) * -60}px) scale(${0.9 + 0.1 * k})`, opacity: Math.min(1, k * 1.6), transition: 'none'}}>
                <div style={{width: 58, height: 58, borderRadius: 29, background: C.beige, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
                  <Icon name="user" size={38} sw={7} fill={C.cream} />
                </div>
                <div>
                  <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 24, color: C.olive}}>{e.title}</div>
                  <div style={{fontFamily: FONT, fontWeight: 400, fontSize: 28, color: C.dark, lineHeight: 1.2}}>{e.text}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {/* buzz arcs */}
      {n > 0 && f - last < 14 && (
        <svg width={900} height={900} style={{position: 'absolute', left: 0, top: 0, opacity: 1 - (f - last) / 14}}>
          <path d="M436 300 q-18 40 0 80 M418 284 q-28 56 0 112" fill="none" stroke={C.olive} strokeWidth={6} strokeLinecap="round" />
        </svg>
      )}
    </SceneFrame>
  );
};
