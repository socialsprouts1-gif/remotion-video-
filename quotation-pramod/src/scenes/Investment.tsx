import React from 'react';
import {Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {scenes} from '../content';
import {C, FONT, Headline, SceneFrame, T, card, fade, segF, useSp} from '../ui';

const S = scenes.investment;
export const Investment: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSp();
  const ats = [segF('investment', 0) - 4, segF('investment', 1) - 4, segF('investment', 1) + 50];
  const strikeAt = ats[0] + 16;
  const strike = interpolate(f, [strikeAt, strikeAt + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <SceneFrame id="investment" kicker={S.kicker} headline={<Headline text={S.headline} />}>
      <Audio src={staticFile('audio/vo/investment.wav')} />
      {S.items.map((it, i) => {
        const k = sp(ats[i], {damping: 15});
        return (
          <div key={i} style={{...card, position: 'absolute', left: 0, right: 0, top: i * 212, height: 192, padding: '22px 40px', opacity: Math.min(1, k * 1.5), transform: `translateX(${(1 - k) * -240}px)`, borderColor: i === 0 ? C.olive : C.beige, borderWidth: i === 0 ? 5 : 3}}>
            <T size={32} color={C.olive}>{it.label}</T>
            <div style={{display: 'flex', alignItems: 'baseline', gap: 22, marginTop: 4}}>
              {it.oldPrice && (
                <div style={{position: 'relative', fontFamily: FONT, fontWeight: 700, fontSize: interpolate(strike, [0, 1], [84, 50]), color: strike > 0 ? 'rgba(44,49,34,0.4)' : C.dark}}>
                  {it.oldPrice}
                  <div style={{position: 'absolute', left: -4, top: '52%', height: 6, borderRadius: 3, width: `${strike * 104}%`, background: C.olive}} />
                </div>
              )}
              {(!it.oldPrice || f > strikeAt + 8) && (
                <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 84, color: i === 0 ? C.olive : C.dark, letterSpacing: -2, transform: `scale(${it.oldPrice ? sp(strikeAt + 8, {damping: 11}) : 1})`, transformOrigin: 'left bottom'}}>{it.price}</div>
              )}
              {it.unit && <T size={36} color={C.olive}>{it.unit}</T>}
            </div>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 20, right: 20, top: 664, opacity: fade(f, segF('investment', 2) - 4, 12)}}>
        {S.notes.map((n, i) => (
          <T key={i} size={30} style={{textAlign: 'center', lineHeight: 1.35}}>{n}</T>
        ))}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 790, display: 'flex', justifyContent: 'center'}}>
        <div style={{background: C.dark, color: C.white, borderRadius: 40, padding: '12px 34px', fontFamily: FONT, fontWeight: 700, fontSize: 32, transform: `scale(${sp(segF('investment', 3) - 4)})`}}>{S.advance}</div>
      </div>
    </SceneFrame>
  );
};
