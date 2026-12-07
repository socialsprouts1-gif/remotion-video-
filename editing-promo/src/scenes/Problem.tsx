import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FootageSlot, scenes} from '../content';
import {C, Footage, Headline, Phone, SceneFrame, Sfx, T, Voice, panel, ramp, segF, useSp} from '../ui';
import {Icon} from '../icons';

const S = scenes.problem;
const X = 320, W = 360;
export const Problem: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSp();
  const PH = W * 1.95 - W * 0.08;
  const scroll = f * 34; // fast thumb-scroll
  const feed: FootageSlot[] = ['feed1', 'feed2', 'feed3'];
  const views = Math.round(interpolate(f, [6, 26], [0, 312], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const g = ramp(f, 18, 50, (t) => t);
  const dropAt = segF('problem', 1);
  return (
    <SceneFrame id="problem" headline={<Headline text={S.headline} at={4} />}>
      <Voice id="problem" />
      <Sfx at={dropAt} name="swoosh" />
      <div style={{position: 'absolute', left: X, top: 0}}>
        <Phone w={W}>
          {Array.from({length: 40}, (_, i) => {
            const y = i * PH - scroll;
            if (y < -PH || y > PH) return null;
            return (
              <div key={i} style={{position: 'absolute', left: 0, top: y, width: '100%', height: PH}}>
                <Footage slot={feed[i % 3]} w={W - W * 0.08} h={PH} radius={0} label={false} figure={i % 2 === 0} />
                <div style={{position: 'absolute', right: 14, bottom: 90, display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center'}}>
                  <Icon name="heart" size={34} color={C.text} sw={6} />
                  <Icon name="comment" size={34} sw={7} />
                  <Icon name="send" size={34} sw={7} />
                </div>
                <div style={{position: 'absolute', left: 16, bottom: 34, width: 150, height: 14, borderRadius: 7, background: 'rgba(242,242,240,0.45)'}} />
              </div>
            );
          })}
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(transparent 70%, rgba(0,0,0,0.35))'}} />
        </Phone>
      </div>
      {/* thumb swipe hint */}
      <div style={{position: 'absolute', left: X + W / 2 - 30, top: 520 - ((f * 34) % 240), opacity: 0.55}}>
        <div style={{width: 60, height: 60, borderRadius: 30, border: `5px solid ${C.text}`}} />
      </div>
      {/* views stuck */}
      <div style={{...panel, position: 'absolute', left: 0, top: 70, width: 290, padding: '24px 26px', transform: `translateX(${(1 - sp(6)) * -300}px) rotate(-3deg)`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
          <Icon name="eye" size={40} color={C.muted} sw={8} />
          <T size={24} w={800} color={C.muted} style={{letterSpacing: 2}}>VIEWS</T>
        </div>
        <T size={64} w={800} style={{marginTop: 6, letterSpacing: -2}}>{views}</T>
        <T size={22} color={C.muted}>stuck since posting</T>
      </div>
      {/* retention dropping */}
      <div style={{...panel, position: 'absolute', left: 600, top: 380, width: 400, height: 300, padding: 24, transform: `translateX(${(1 - sp(12)) * 320}px) rotate(2deg)`}}>
        <T size={24} w={800} color={C.muted} style={{letterSpacing: 2}}>{S.graphLabel.toUpperCase()}</T>
        <svg width={352} height={200} viewBox="0 0 352 200" style={{marginTop: 14, overflow: 'visible'}}>
          <line x1={70} y1={0} x2={70} y2={200} stroke={C.muted} strokeWidth={3} strokeDasharray="6 8" />
          <text x={78} y={196} fill={C.muted} fontFamily="Poppins" fontWeight={800} fontSize={22}>3s</text>
          <path d="M0 16 L50 22 L74 120 L120 168 L352 182" fill="none" stroke={C.accent} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={520} strokeDashoffset={520 * (1 - g)} />
        </svg>
      </div>
      {f > dropAt && (
        <div style={{position: 'absolute', left: 630, top: 300, transform: `scale(${sp(dropAt, {damping: 9})})`}}>
          <T size={52} w={800} color={C.text} style={{whiteSpace: "nowrap"}}>{S.gone}</T>
        </div>
      )}
    </SceneFrame>
  );
};
