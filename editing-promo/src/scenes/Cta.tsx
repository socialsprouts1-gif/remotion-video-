import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FootageSlot, agency, scenes} from '../content';
import {C, FONT, Footage, Headline, Phone, SceneFrame, Sfx, T, Voice, panel, ramp, segF, useSp} from '../ui';
import {Icon} from '../icons';

const S = scenes.cta;
export const Cta: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSp();
  const btnAt = segF('cta', 1);
  const tap = btnAt + 26;
  const pulse = 1 + 0.045 * Math.sin((f - btnAt) / 5);
  const ring = ((f - btnAt) % 36) / 36;
  const cur = sp(tap - 14, {damping: 20});
  const grid: FootageSlot[] = ['polished', 'reel', 'product', 'reel2', 'adAfter', 'talkingHead'];
  return (
    <SceneFrame id="cta" headline={<Headline text={`*${agency.name}*`} at={4} kicker={S.kicker} />}>
      <Voice id="cta" />
      <Sfx at={btnAt} name="pop" />
      <Sfx at={tap} name="click" vol={1.5} />
      <div style={{position: 'absolute', left: 335, top: 0, transform: `translateY(${(1 - sp(2, {damping: 16})) * 300}px)`}}>
        <Phone w={330}>
          <div style={{padding: '64px 20px 0', display: 'flex', alignItems: 'center', gap: 14}}>
            <div style={{width: 76, height: 76, borderRadius: 38, background: C.text, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Icon name="play" size={34} color={C.bg} sw={4} />
            </div>
            <div style={{minWidth: 0}}>
              <T size={22} w={800} style={{whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{agency.name}</T>
              <T size={18} color={C.muted}>{agency.handle}</T>
            </div>
          </div>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4, padding: '20px 10px 0'}}>
            {grid.map((g, i) => (
              <div key={i} style={{transform: `scale(${sp(6 + i * 3)})`}}>
                <Footage slot={g} w={96} h={150} radius={8} label={false} />
              </div>
            ))}
          </div>
          <div style={{position: 'absolute', left: 18, right: 18, bottom: 42, height: 84}}>
            {f > btnAt && <div style={{position: 'absolute', inset: 0, borderRadius: 42, border: `4px solid ${C.accent}`, opacity: 1 - ring, transform: `scale(${1 + ring * 0.25})`}} />}
            <div style={{position: 'absolute', inset: 0, borderRadius: 42, background: C.accent, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, transform: `scale(${sp(btnAt - 4, {damping: 10}) * (f > btnAt ? pulse : 1) * (f > tap && f < tap + 6 ? 0.92 : 1)})`}}>
              <Icon name="chat" size={40} color={C.bg} sw={8} />
              <span style={{fontFamily: FONT, fontWeight: 800, fontSize: 25, color: C.bg, whiteSpace: 'nowrap'}}>{S.button}</span>
            </div>
          </div>
        </Phone>
      </div>
      <div style={{position: 'absolute', left: interpolate(cur, [0, 1], [900, 560]), top: interpolate(cur, [0, 1], [760, 560]), opacity: ramp(f, tap - 14, 6)}}>
        <Icon name="cursor" size={70} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 672, display: 'flex', justifyContent: 'center', gap: 16, opacity: ramp(f, 30, 10)}}>
        {[`DM ${agency.handle}`, `WhatsApp ${agency.phone}`].map((t) => (
          <div key={t} style={{...panel, borderRadius: 40, padding: '12px 26px', fontFamily: FONT, fontWeight: 800, fontSize: 30, color: C.text, whiteSpace: 'nowrap'}}>{t}</div>
        ))}
      </div>
    </SceneFrame>
  );
};
