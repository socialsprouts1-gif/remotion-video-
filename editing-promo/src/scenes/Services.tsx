import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FootageSlot, scenes} from '../content';
import {C, FONT, Footage, Headline, Phone, SceneFrame, Sfx, T, Voice, panel, ramp, segF, useSp} from '../ui';
import {Icon} from '../icons';

const S = scenes.services;
const startOf = (k: number) => segF('services', k) - 6;
export const Services: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSp();
  let k = 0;
  for (let i = 0; i < S.items.length; i++) if (f >= startOf(i)) k = i;
  const at = startOf(k);
  const ent = sp(at, {damping: 18});
  const it = S.items[k];
  return (
    <SceneFrame id="services" headline={<Headline key={k} text={it.title} at={at + 2} kicker={`${S.kicker} · 0${k + 1}`} />}>
      <Voice id="services" />
      {S.items.map((_, i) => i > 0 && <Sfx key={i} at={startOf(i)} name={i % 2 ? 'whip' : 'swoosh'} />)}
      <div key={k} style={{position: 'absolute', inset: 0, opacity: Math.min(1, ent * 1.6), transform: `translateY(${(1 - ent) * 120}px) scale(${0.92 + 0.08 * ent})`}}>
        <div style={{position: 'absolute', left: 0, top: 0, width: 1000, height: 660}}>
          {k === 0 && <Motion at={at} />}
          {k === 1 && <TalkingHead at={at} />}
          {k === 2 && <Reels at={at} />}
          {k === 3 && <Promo at={at} />}
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 684, display: k === 1 ? 'none' : 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12}}>
          {it.tags.map((t, j) => (
            <div key={j} style={{...panel, borderRadius: 40, padding: '8px 22px', fontFamily: FONT, fontWeight: 500, fontSize: 26, color: C.text, transform: `scale(${sp(at + 12 + j * 4)})`}}>{t}</div>
          ))}
        </div>
      </div>
    </SceneFrame>
  );
};

const inner = (w: number) => ({w: w * 0.92, h: w * 1.87});
const PhoneClip: React.FC<{slot: FootageSlot; w: number; at: number; x: number; y: number; rot?: number; delay?: number; label?: boolean; zoom?: number; children?: React.ReactNode}> = ({slot, w, at, x, y, rot = 0, delay = 0, label = true, zoom, children}) => {
  const sp = useSp();
  const k = sp(at + delay, {damping: 15});
  const {w: iw, h: ih} = inner(w);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translateY(${(1 - k) * 260}px) rotate(${rot * k}deg)`, opacity: Math.min(1, k * 2)}}>
      <Phone w={w}>
        <Footage slot={slot} w={iw} h={ih} radius={0} startAt={at} label={label} zoom={zoom}>
          {children}
        </Footage>
      </Phone>
    </div>
  );
};

/** 01 – motion graphics: three real motion-graphics reels fanned out */
const Motion: React.FC<{at: number}> = ({at}) => (
  <>
    <Sfx at={at + 6} name="swoosh" />
    <PhoneClip slot="mg2" w={260} at={at} x={30} y={80} rot={-8} delay={6} />
    <PhoneClip slot="mg3" w={260} at={at} x={710} y={80} rot={8} delay={10} />
    <PhoneClip slot="mg1" w={320} at={at} x={340} y={0} />
  </>
);

/** 02 – talking head: real talking-head edit with zoom punches, a B-roll cutaway and side tags */
const TalkingHead: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const l = f - at;
  const cuts = [14, 40, 66, 96];
  const ci = cuts.filter((c) => l >= c).length;
  const zoom = [1, 1.18, 1.05, 1.22, 1.08][ci];
  const broll = l >= 66 && l < 96;
  const tags = scenes.services.items[1].tags;
  const tagAt = [8, 34, 62, 88, 116];
  const W = 340, X = 330;
  const {w: iw, h: ih} = inner(W);
  const k = sp(at, {damping: 15});
  return (
    <>
      {cuts.map((c) => <Sfx key={c} at={at + c} name="click" vol={1.4} />)}
      <div style={{position: 'absolute', left: X, top: 0, transform: `translateY(${(1 - k) * 260}px)`, opacity: Math.min(1, k * 2)}}>
        <Phone w={W}>
          <Footage slot="talking1" w={iw} h={ih} radius={0} startAt={at} zoom={zoom} />
          {broll && (
            <div style={{position: 'absolute', inset: 0}}>
              <Footage slot="mg2" w={iw} h={ih} radius={0} startAt={at + 66} />
              <div style={{position: 'absolute', left: 14, top: 60, background: C.accent, color: C.bg, borderRadius: 8, padding: '2px 10px', fontFamily: FONT, fontWeight: 800, fontSize: 18}}>B-ROLL</div>
            </div>
          )}
          {f >= at + cuts[0] && f < at + cuts[0] + 3 && <div style={{position: 'absolute', inset: 0, background: C.text, opacity: 0.25}} />}
        </Phone>
      </div>
      {tags.map((t, i) => {
        const left = i % 2 === 0;
        const kk = sp(at + tagAt[i], {damping: 12, stiffness: 220});
        const y = 70 + i * 112;
        return (
          <div key={t} style={{position: 'absolute', top: y, ...(left ? {right: 1000 - X + 18} : {left: X + W + 18}), display: 'flex', alignItems: 'center', flexDirection: left ? 'row' : 'row-reverse', gap: 10, opacity: Math.min(1, kk * 2), transform: `translateX(${(1 - kk) * (left ? -60 : 60)}px)`}}>
            <div style={{...panel, borderRadius: 40, padding: '10px 22px', fontFamily: FONT, fontWeight: 800, fontSize: 30, color: C.text, whiteSpace: 'nowrap'}}>{t}</div>
            <div style={{width: 40 * kk, height: 4, background: C.text, borderRadius: 2}} />
            <div style={{width: 14, height: 14, borderRadius: 7, background: C.text}} />
          </div>
        );
      })}
    </>
  );
};

/** 03 – reels/shorts: two real reels, hearts, watch-time graph */
const Reels: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const l = f - at;
  const g = ramp(f, at + 14, 50);
  return (
    <>
      <PhoneClip slot="reel2" w={270} at={at} x={570} y={40} rot={7} delay={5} />
      <PhoneClip slot="reel1" w={330} at={at} x={190} y={0} rot={-4}>
        <div style={{position: 'absolute', top: 54, left: 14, right: 14, height: 5, borderRadius: 3, background: 'rgba(242,242,240,0.3)'}}>
          <div style={{width: `${ramp(f, at, 140, (t) => t) * 100}%`, height: '100%', borderRadius: 3, background: C.text}} />
        </div>
        {[0, 1, 2, 3, 4].map((i) => {
          const q = ((l - 20 - i * 12) % 60) / 60;
          if (l < 20 + i * 12) return null;
          return <div key={i} style={{position: 'absolute', right: 20 + (i % 2) * 16, bottom: 110 + q * 260, opacity: 1 - q, transform: `scale(${0.7 + q * 0.5})`}}><Icon name="heart" size={40} color={i === 2 ? C.accent : C.text} sw={4} /></div>;
        })}
      </PhoneClip>
      <div style={{...panel, position: 'absolute', left: 620, top: 470, width: 360, height: 180, padding: 22, transform: `translateY(${(1 - sp(at + 10)) * 200}px)`}}>
        <T size={22} w={800} color={C.muted} style={{letterSpacing: 3}}>WATCH TIME</T>
        <svg width={316} height={100} viewBox="0 0 316 100" style={{marginTop: 8}}>
          <path d="M0 92 L60 82 L120 74 L180 48 L240 36 L316 8" fill="none" stroke={C.accent} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={360} strokeDashoffset={360 * (1 - g)} />
        </svg>
      </div>
    </>
  );
};

/** 04 – promo & ads: real product promo + real ad creative */
const Promo: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const sp = useSp();
  return (
    <>
      <Sfx at={at + 6} name="swoosh" />
      <PhoneClip slot="product" w={320} at={at} x={130} y={10} rot={-5} />
      <PhoneClip slot="ad" w={320} at={at} x={550} y={10} rot={5} delay={8} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 300, display: 'flex', justifyContent: 'center', opacity: ramp(f, at + 30, 8)}}>
        <div style={{background: C.accent, color: C.bg, borderRadius: 40, padding: '12px 28px', fontFamily: FONT, fontWeight: 800, fontSize: 28, transform: `scale(${sp(at + 30, {damping: 9}) * (1 + 0.04 * Math.sin((f - at) / 5))})`, boxShadow: '0 10px 30px rgba(0,0,0,0.5)'}}>Converts</div>
      </div>
    </>
  );
};
