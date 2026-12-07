import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {scenes} from '../content';
import {C, FONT, Footage, Headline, Phone, SceneFrame, Sfx, T, Voice, ramp, segF, useSp} from '../ui';
import {Icon} from '../icons';

const S = scenes.hook;
// raw clip lives where the phone screen will be, so the explode lands inside the phone (match cut into scene 2)
const X = 320, Y = 0, W = 360, H = 640;
export const Hook: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSp();
  const freeze = segF('hook', 1);
  const cut = freeze + 12;
  const boom = segF('hook', 2);
  const ph = interpolate(Math.min(f, freeze), [0, freeze], [120, 470]);
  const split = sp(cut, {damping: 18});
  const ex = ramp(f, boom, 14, (t) => t * t);
  const polished = sp(boom + 2, {damping: 12, stiffness: 200});
  return (
    <SceneFrame id="hook" headline={<Headline text={S.headline} at={4} />}>
      <Voice id="hook" />
      <Sfx at={cut} name="cut" />
      <Sfx at={boom - 4} name="whoosh" />
      <Sfx at={boom + 2} name="pop" vol={1.2} />
      {/* raw clip: two halves that split at the cut, then explode */}
      {f < boom + 16 &&
        [0, 1].map((half) => {
          const dir = half ? 1 : -1;
          return (
            <div
              key={half}
              style={{
                position: 'absolute', left: X, top: Y, width: W, height: H, overflow: 'hidden', borderRadius: 26,
                clipPath: half ? 'inset(0 0 0 50%)' : 'inset(0 50% 0 0)',
                transform: `translateX(${dir * (split * 14 + ex * 520)}px) translateY(${ex * 140}px) rotate(${dir * ex * 28}deg)`,
                opacity: 1 - ex,
              }}
            >
              <Footage slot="raw" w={W} h={H} radius={26} figure grey={f > freeze ? 1 : 0.4} />
              {f >= freeze && f < cut && (
                <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18}}>
                  {[0, 1].map((k) => <div key={k} style={{width: 26, height: 96, borderRadius: 6, background: C.text, opacity: 0.9}} />)}
                </div>
              )}
            </div>
          );
        })}
      {/* blade drops at the playhead */}
      {f >= freeze && f < boom + 6 && (
        <div style={{position: 'absolute', left: ph - 40 + 20, top: interpolate(sp(freeze + 2, {damping: 20, stiffness: 300}), [0, 1], [-120, 560]), opacity: 1 - ramp(f, boom, 6)}}>
          <Icon name="blade" size={80} sw={6} />
        </div>
      )}
      {f >= cut && f < boom + 10 && (
        <div style={{position: 'absolute', left: X + W / 2 - 2, top: Y - 10, width: 4, height: H + 20, background: C.text, opacity: (1 - ramp(f, cut, 10)) * 0.9}} />
      )}
      {/* polished edit pops out inside a phone */}
      {f >= boom && (
        <div style={{position: 'absolute', left: X, top: Y, transform: `scale(${0.55 + 0.45 * polished})`, opacity: Math.min(1, polished * 2), transformOrigin: '50% 50%'}}>
          <Phone w={W}>
            <Footage slot="polished" w={W} h={W * 1.95} radius={0} label={false}>
              <div style={{position: 'absolute', top: 30, left: 18, right: 18, height: 5, borderRadius: 3, background: 'rgba(242,242,240,0.3)'}}>
                <div style={{width: `${ramp(f, boom, 60) * 100}%`, height: '100%', borderRadius: 3, background: C.text}} />
              </div>
              <div style={{position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center'}}>
                <T size={50} w={800} style={{letterSpacing: -1, transform: `scale(${sp(boom + 8, {damping: 10})})`}}>STOP</T>
                <T size={50} w={800} style={{letterSpacing: -1, transform: `scale(${sp(boom + 12, {damping: 10})})`}}>SCROLLING</T>
              </div>
            </Footage>
          </Phone>
        </div>
      )}
      {/* burst shards */}
      {f >= boom && f < boom + 30 &&
        Array.from({length: 14}, (_, i) => {
          const a = (i / 14) * Math.PI * 2;
          const r = ramp(f, boom, 24) * (260 + (i % 3) * 60);
          return <div key={i} style={{position: 'absolute', left: X + W / 2 + Math.cos(a) * r - 8, top: Y + H / 2 + Math.sin(a) * r - 8, width: 16, height: 16, borderRadius: 3, background: i % 5 === 0 ? C.accent : C.text, opacity: 1 - ramp(f, boom + 8, 20), transform: `rotate(${f * 12 + i * 30}deg)`}} />;
        })}
      {/* timeline */}
      <div style={{position: 'absolute', left: 0, top: 664, width: 1000, height: 92, borderRadius: 18, background: C.panel, border: '2px solid #2A2A2A', opacity: 1 - ramp(f, boom, 10), overflow: 'hidden'}}>
        {Array.from({length: 25}, (_, i) => <div key={i} style={{position: 'absolute', left: 20 + i * 40, top: 6, width: 2, height: i % 5 ? 8 : 14, background: C.muted}} />)}
        <div style={{position: 'absolute', left: 20, right: 20, top: 30, height: 48, borderRadius: 10, background: '#3A3A38', display: 'flex', alignItems: 'center', paddingLeft: 14}}>
          <span style={{fontFamily: FONT, fontWeight: 800, fontSize: 20, color: C.muted, letterSpacing: 2}}>RAW CLIP · 00:47</span>
        </div>
        {f >= cut && <div style={{position: 'absolute', left: ph - 3, top: 26, width: 6 + split * 14, height: 56, background: C.panel}} />}
        <div style={{position: 'absolute', left: ph - 2, top: 0, width: 4, height: 92, background: C.text}} />
        <div style={{position: 'absolute', left: ph - 12, top: 0, width: 24, height: 16, borderRadius: 4, background: C.text}} />
      </div>
    </SceneFrame>
  );
};
