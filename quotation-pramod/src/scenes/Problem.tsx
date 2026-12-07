import React from 'react';
import {Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {client, scenes} from '../content';
import {C, FONT, Headline, SceneFrame, T, card, fade, segF, useSp} from '../ui';
import {Icon} from '../icons';

const S = scenes.problem;
export const Problem: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSp();
  const bAt = segF('problem', 2) - 6;
  const aOp = 1 - fade(f, bAt, 10);
  const typed = S.searchQuery.slice(0, Math.round(interpolate(f, [segF('problem', 0) + 2, segF('problem', 0) + 34], [0, S.searchQuery.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})));
  const resAt = segF('problem', 0) + 38;
  const click = segF('problem', 1) + 6;
  const ptr = sp(click - 12, {damping: 20});
  return (
    <SceneFrame id="problem" kicker={S.kicker} headline={<Headline text={S.headline} at={segF('problem', 2)} />}>
      <Audio src={staticFile('audio/vo/problem.wav')} />
      {/* phase A: search + directory results */}
      <div style={{position: 'absolute', inset: 0, opacity: aOp}}>
        <div style={{...card, position: 'absolute', left: 0, right: 0, top: 20, height: 120, borderRadius: 60, display: 'flex', alignItems: 'center', gap: 20, padding: '0 36px', opacity: fade(f, 0, 8)}}>
          <Icon name="search" size={56} sw={9} fill={C.cream} />
          <div style={{fontFamily: FONT, fontSize: 38, color: C.dark}}>
            {typed}
            <span style={{opacity: Math.floor(f / 8) % 2 ? 1 : 0, color: C.olive}}>|</span>
          </div>
        </div>
        {S.results.map((r, i) => {
          const k = sp(resAt + i * 6);
          const hot = i === 0 && f > click;
          return (
            <div key={i} style={{...card, position: 'absolute', left: 0, right: 0, top: 180 + i * 172, height: 150, padding: '20px 30px', borderColor: hot ? C.olive : C.beige, borderWidth: hot ? 5 : 3, opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * 40}px)`}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
                <span style={{background: C.beige, borderRadius: 10, padding: '2px 14px', fontFamily: FONT, fontWeight: 700, fontSize: 22, color: C.dark}}>{r.tag}</span>
                <T size={24} color={C.olive}>{r.url}</T>
              </div>
              <T size={36} w={700} style={{marginTop: 10}}>{r.title}</T>
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 0, right: 0, top: 712, height: 150, borderRadius: 28, border: `4px dashed ${C.beige}`, padding: '20px 30px', opacity: fade(f, resAt + 24, 12) * 0.9}}>
          <T size={34} w={700} color="rgba(44,49,34,0.45)">{client.listingName}</T>
          <div style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 8}}>
            <svg width={30} height={30} viewBox="0 0 30 30"><path d="M15 4 v20 m-8 -8 l8 8 l8 -8" fill="none" stroke={C.olive} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /></svg>
            <T size={28} color={C.olive}>{S.buriedLabel}</T>
          </div>
        </div>
        {/* pointer */}
        <svg width={70} height={70} viewBox="0 0 70 70" style={{position: 'absolute', left: interpolate(ptr, [0, 1], [780, 640]), top: interpolate(ptr, [0, 1], [860, 260]), opacity: fade(f, click - 12, 6)}}>
          <path d="M10 6 l44 26 l-20 4 l12 22 l-9 5 l-12 -22 l-15 14 z" fill={C.white} stroke={C.dark} strokeWidth={5} strokeLinejoin="round" />
        </svg>
      </div>
      {/* phase B: one lead split between 10 suppliers */}
      {f >= bAt && <Split at={bAt} />}
    </SceneFrame>
  );
};

const Split: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const boxes = Array.from({length: 10}, (_, i) => ({x: 10 + (i % 5) * 178, y: i < 5 ? 470 : 690}));
  const you = 7;
  const src = {x: 450, y: 170};
  const lines = fade(f, at + 14, 16);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: fade(f, at, 10)}}>
      <svg width={900} height={900} style={{position: 'absolute', inset: 0}}>
        {boxes.map((b, i) => {
          const tx = b.x + 75, ty = b.y;
          const q = ((f - at - 20 + i * 4) % 40) / 40;
          return (
            <g key={i} opacity={lines}>
              <line x1={src.x} y1={src.y} x2={src.x + (tx - src.x) * lines} y2={src.y + (ty - src.y) * lines} stroke={C.olive} strokeWidth={4} strokeDasharray="10 12" />
              {f > at + 20 && <circle cx={src.x + (tx - src.x) * q} cy={src.y + (ty - src.y) * q} r={9} fill={C.olive} />}
            </g>
          );
        })}
      </svg>
      <div style={{...card, position: 'absolute', left: 230, width: 440, top: 40, height: 130, display: 'flex', alignItems: 'center', gap: 20, padding: '0 30px', transform: `scale(${sp(at)})`}}>
        <Icon name="mail" size={70} sw={7} />
        <T size={36} w={700}>{scenes.problem.leadLabel}</T>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', opacity: fade(f, at + 30, 10)}}>
        <div style={{background: C.dark, color: C.white, fontFamily: FONT, fontWeight: 700, fontSize: 32, borderRadius: 40, padding: '12px 30px'}}>{scenes.problem.splitLabel}</div>
      </div>
      {boxes.map((b, i) => {
        const k = sp(at + 18 + i * 2);
        const me = i === you;
        return (
          <div key={i} style={{position: 'absolute', left: b.x, top: b.y, width: 150, height: 190, borderRadius: 24, background: me ? C.olive : C.white, border: `3px solid ${me ? C.olive : C.beige}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8, transform: `scale(${k})`}}>
            <Icon name="factory" size={74} sw={7} color={me ? C.white : C.dark} fill={me ? C.olive : C.beige} />
            <T size={24} w={700} color={me ? C.white : C.dark}>{me ? scenes.problem.youLabel : scenes.problem.supplierLabel}</T>
          </div>
        );
      })}
    </div>
  );
};
