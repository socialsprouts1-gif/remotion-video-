import React from 'react';
import {Audio, staticFile, useCurrentFrame} from 'remotion';
import {brand, scenes} from '../content';
import {C, FONT, Headline, SceneFrame, T, fade, segF, useSp} from '../ui';
import {Icon} from '../icons';

const S = scenes.cta;
export const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSp();
  const bAt = segF('cta', 0) + 20;
  const pulse = f > bAt + 10 ? 1 + 0.035 * Math.sin((f - bAt) / 6) : 1;
  const ring = ((f - bAt) % 40) / 40;
  return (
    <SceneFrame id="cta" kicker={S.kicker} headline={<Headline text={S.headline} dark />} dark>
      <Audio src={staticFile('audio/vo/cta.wav')} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 60, textAlign: 'center', transform: `scale(${sp(4, {damping: 14})})`}}>
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 132, color: C.cream, letterSpacing: -4}}>
          {brand.name}
          <span style={{color: C.olive}}>.</span>
        </div>
      </div>
      <div style={{position: 'absolute', left: 70, right: 70, top: 300, height: 170}}>
        {f > bAt + 10 && (
          <div style={{position: 'absolute', inset: 0, borderRadius: 90, border: `5px solid ${C.beige}`, opacity: 1 - ring, transform: `scale(${1 + ring * 0.18})`}} />
        )}
        <div style={{position: 'absolute', inset: 0, borderRadius: 90, background: C.olive, display: 'flex', alignItems: 'center', gap: 26, padding: '0 44px', transform: `scale(${sp(bAt, {damping: 12}) * pulse})`}}>
          <Icon name="chat" size={100} color={C.white} fill={C.olive} sw={6} />
          <div>
            <T size={28} color={C.cream}>{S.button}</T>
            <T size={52} w={700} color={C.white} style={{letterSpacing: -1}}>{brand.phone}</T>
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 540, textAlign: 'center', opacity: fade(f, bAt + 16, 12)}}>
        <T size={42} w={700} color={C.cream}>{brand.site}  ·  {brand.handle}</T>
        <T size={32} color={C.beige} style={{marginTop: 18}}>{brand.founder} · {brand.founderRole}</T>
      </div>
    </SceneFrame>
  );
};
