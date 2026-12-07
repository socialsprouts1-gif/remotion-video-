import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {agency, scenes} from '../content';
import {C, FONT, Footage, Headline, SceneFrame, Sfx, T, Voice, panel, ramp, segF, useSp} from '../ui';
import {Icon} from '../icons';

const S = scenes.revisions;
export const Revisions: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSp();
  const cAt = 10;
  const typed = S.comment.slice(0, Math.round(interpolate(f, [cAt + 8, cAt + 30], [0, S.comment.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})));
  const upd = segF('revisions', 1) + 6;
  const big = sp(upd, {damping: 10});
  const stampAt = segF('revisions', 1) + 44;
  const st = sp(stampAt, {damping: 11, stiffness: 260});
  const ver = f < upd ? 1 : f < stampAt - 10 ? 2 : 3;
  return (
    <SceneFrame id="revisions" headline={<Headline text={agency.revisionLine} at={3} />}>
      <Voice id="revisions" />
      <Sfx at={cAt} name="pop" />
      <Sfx at={upd} name="click" vol={1.3} />
      <Sfx at={stampAt} name="stamp" vol={1.4} />
      {/* edit preview */}
      <div style={{position: 'absolute', left: 30, top: 10, transform: `scale(${sp(0, {damping: 16})})`}}>
        <Footage slot="reel" w={420} h={640} radius={30} figure>
          <div style={{position: 'absolute', top: 70, left: 0, right: 0, textAlign: 'center'}}>
            <span style={{fontFamily: FONT, fontWeight: 800, fontSize: 40 + 44 * big, color: C.text, letterSpacing: -1, lineHeight: 1}}>{S.previewText}</span>
          </div>
          {f > upd - 2 && f < upd + 14 && <div style={{position: 'absolute', inset: 0, border: `6px solid ${C.text}`, borderRadius: 30, opacity: 1 - ramp(f, upd, 14)}} />}
        </Footage>
      </div>
      {/* client comment */}
      <div style={{...panel, position: 'absolute', left: 490, top: 40, width: 490, padding: '22px 26px', transform: `translateX(${(1 - sp(cAt)) * 400}px)`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
          <div style={{width: 52, height: 52, borderRadius: 26, background: '#3A3A38'}} />
          <T size={26} w={800} color={C.muted}>Client feedback</T>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 14}}>
          <Icon name="comment" size={40} sw={8} />
          <T size={36} w={800}>“{typed}{f < cAt + 32 && Math.floor(f / 6) % 2 ? '|' : ''}”</T>
        </div>
      </div>
      {/* revision loop */}
      <div style={{position: 'absolute', left: 520, top: 270, display: 'flex', alignItems: 'center', gap: 26, opacity: ramp(f, 30, 10)}}>
        <div style={{transform: `rotate(${f < stampAt ? f * 7 : stampAt * 7}deg)`}}>
          <Icon name="loop" size={130} sw={8} />
        </div>
        <div style={{display: 'flex', gap: 10}}>
          {[1, 2, 3].map((v) => (
            <div key={v} style={{width: 74, height: 74, borderRadius: 18, border: `4px solid ${v <= ver ? C.text : '#3A3A38'}`, background: v === ver ? C.text : 'transparent', color: v === ver ? C.bg : v < ver ? C.text : '#3A3A38', fontFamily: FONT, fontWeight: 800, fontSize: 28, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>v{v}</div>
          ))}
        </div>
      </div>
      {/* approved stamp */}
      {f >= stampAt - 2 && (
        <div style={{position: 'absolute', left: 6, top: 300, transform: `scale(${interpolate(st, [0, 1], [2.6, 1])}) rotate(-12deg)`, opacity: Math.min(1, st * 3)}}>
          <div style={{border: `8px solid ${C.approve}`, color: C.approve, background: 'rgba(17,17,17,0.82)', borderRadius: 22, padding: '8px 24px', fontFamily: FONT, fontWeight: 800, fontSize: 58, letterSpacing: 1, display: 'flex', alignItems: 'center', gap: 14}}>
            {S.approved}
            <Icon name="check" size={64} color={C.approve} sw={14} />
          </div>
        </div>
      )}
      <div style={{position: 'absolute', left: 520, top: 440, width: 460, opacity: ramp(f, stampAt + 6, 10)}}>
        <T size={30} color={C.muted}>Feedback in. Changes live. Until it's right.</T>
      </div>
    </SceneFrame>
  );
};
