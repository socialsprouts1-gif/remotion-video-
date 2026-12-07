import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {scenes} from '../content';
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
        <div style={{position: 'absolute', left: 0, right: 0, top: 684, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12}}>
          {it.tags.map((t, j) => (
            <div key={j} style={{...panel, borderRadius: 40, padding: '8px 22px', fontFamily: FONT, fontWeight: 500, fontSize: 26, color: C.text, transform: `scale(${sp(at + 12 + j * 4)})`}}>{t}</div>
          ))}
        </div>
      </div>
    </SceneFrame>
  );
};

/** 01 – motion graphics: 3D card flip, bar chart, kinetic letters */
const Motion: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const flip = interpolate(sp(at + 4, {damping: 14}), [0, 1], [180, 0]) + interpolate(sp(at + 80, {damping: 14}), [0, 1], [0, -180]);
  const bars = [0.35, 0.55, 0.48, 0.75, 1];
  const word = 'MOTION';
  return (
    <>
      <Sfx at={at + 80} name="swoosh" />
      <div style={{position: 'absolute', left: 20, top: 20, width: 400, height: 620, perspective: 1600}}>
        <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateY(${flip}deg)`}}>
          <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden'}}>
            <Footage slot="product" w={400} h={620} radius={30}>
              <div style={{position: 'absolute', left: 26, bottom: 30}}>
                <T size={22} w={800} color={C.muted} style={{letterSpacing: 3}}>PRODUCT PROMO</T>
                <T size={60} w={800} style={{letterSpacing: -2, lineHeight: 1}}>Launch<br />day.</T>
              </div>
            </Footage>
          </div>
          <div style={{...panel, position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)', padding: 30, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 16}}>
            <T size={22} w={800} color={C.muted} style={{letterSpacing: 3}}>EXPLAINER</T>
            {['Problem', 'Solution', 'Result'].map((s, i) => (
              <div key={s} style={{display: 'flex', alignItems: 'center', gap: 14}}>
                <div style={{width: 50, height: 50, borderRadius: 25, border: `4px solid ${C.text}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 24, color: C.text}}>{i + 1}</div>
                <T size={40} w={800}>{s}</T>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div style={{...panel, position: 'absolute', left: 450, top: 20, width: 530, height: 360, padding: 28}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
          <T size={22} w={800} color={C.muted} style={{letterSpacing: 3}}>GROWTH</T>
          <T size={54} w={800} style={{letterSpacing: -2}}>+{Math.round(240 * ramp(f, at + 8, 40))}%</T>
        </div>
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 22, height: 220, marginTop: 14}}>
          {bars.map((b, i) => (
            <div key={i} style={{flex: 1, height: `${b * 100 * sp(at + 8 + i * 5, {damping: 12})}%`, borderRadius: 12, background: i === bars.length - 1 ? C.accent : '#3A3A38'}} />
          ))}
        </div>
      </div>
      <div style={{...panel, position: 'absolute', left: 450, top: 400, width: 530, height: 240, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, perspective: 800, overflow: 'hidden'}}>
        {word.split('').map((ch, i) => {
          const kk = sp(at + 20 + i * 4, {damping: 11});
          return <span key={i} style={{fontFamily: FONT, fontWeight: 800, fontSize: 96, color: C.text, display: 'inline-block', transform: `rotateX(${(1 - kk) * 90}deg) translateY(${(1 - kk) * 40}px)`, opacity: Math.min(1, kk * 2)}}>{ch}</span>;
        })}
        <div style={{position: 'absolute', bottom: 34, left: 60, right: 60, height: 6, borderRadius: 3, background: C.text, transform: `scaleX(${ramp(f, at + 48, 16)})`, transformOrigin: 'left'}} />
      </div>
    </>
  );
};

/** 02 – talking head: jump-cut zoom punches, captions, split-screen B-roll, scrubber */
const TalkingHead: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const l = f - at;
  const cuts = [18, 48, 78, 108];
  const words = ['TIGHT CUTS', 'ZOOMS', 'B-ROLL', 'CAPTIONS'];
  const ci = cuts.filter((c) => l >= c).length;
  const zoom = [1, 1.2, 1.06, 1.25, 1.1][ci];
  const broll = sp(at + 70, {damping: 16}) - sp(at + 112, {damping: 16});
  const ph = interpolate(l, [0, 150], [30, 950], {extrapolateRight: 'clamp'});
  return (
    <>
      {cuts.map((c) => <Sfx key={c} at={at + c} name="click" vol={1.4} />)}
      <div style={{position: 'absolute', left: 20, top: 0, width: 960, height: 540, borderRadius: 28, overflow: 'hidden', background: C.panel}}>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${zoom})`, transformOrigin: '50% 40%'}}>
          <Footage slot="talkingHead" w={960} h={540} radius={0} figure />
        </div>
        <div style={{position: 'absolute', top: 0, bottom: 0, right: 0, width: 480, transform: `translateX(${(1 - broll) * 100}%)`, borderLeft: `6px solid ${C.bg}`}}>
          <Footage slot="broll" w={480} h={540} radius={0} />
        </div>
        {ci > 0 && (
          <div key={ci} style={{position: 'absolute', left: 0, right: 0, bottom: 44, display: 'flex', justifyContent: 'center', transform: `scale(${sp(at + cuts[ci - 1], {damping: 10, stiffness: 260})})`}}>
            <span style={{fontFamily: FONT, fontWeight: 800, fontSize: 56, color: C.bg, background: C.text, borderRadius: 14, padding: '4px 20px'}}>{words[ci - 1]}</span>
          </div>
        )}
      </div>
      {/* timeline scrubber */}
      <div style={{...panel, position: 'absolute', left: 20, top: 560, width: 960, height: 96, borderRadius: 18, overflow: 'hidden'}}>
        {[0, ...cuts.map((c) => c * 6.2)].map((x, i, arr) => {
          const x2 = arr[i + 1] ?? 960;
          const vis = i === 0 || l >= cuts[i - 1];
          return vis ? <div key={i} style={{position: 'absolute', left: 20 + x * 0.96, width: Math.max(0, (x2 - x) * 0.96 - 6), top: 18, height: 34, borderRadius: 8, background: i % 2 ? '#4A4A48' : '#3A3A38'}} /> : null;
        })}
        <div style={{position: 'absolute', left: 20 + 70 * 6.2 * 0.96, width: 42 * 6.2 * 0.96, top: 58, height: 26, borderRadius: 6, background: '#2F3B3D', opacity: broll > 0.1 ? 1 : 0.3}} />
        <div style={{position: 'absolute', left: ph, top: 0, width: 4, height: 96, background: C.text}} />
      </div>
    </>
  );
};

/** 03 – reels/shorts: two phones, hook text, hearts, watch-time graph */
const Reels: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const l = f - at;
  const g = ramp(f, at + 14, 50);
  return (
    <>
      <div style={{position: 'absolute', left: 560, top: 50, transform: `rotate(${8 - 4 * sp(at, {damping: 20})}deg) translateX(${(1 - sp(at + 4)) * 200}px)`}}>
        <Phone w={260}>
          <Footage slot="reel2" w={250} h={500} radius={0} />
        </Phone>
      </div>
      <div style={{position: 'absolute', left: 190, top: 0, transform: `rotate(-4deg)`}}>
        <Phone w={330}>
          <Footage slot="reel" w={318} h={630} radius={0} figure>
            <div style={{position: 'absolute', top: 26, left: 14, right: 14, height: 5, borderRadius: 3, background: 'rgba(242,242,240,0.3)'}}>
              <div style={{width: `${ramp(f, at, 120, (t) => t) * 100}%`, height: '100%', borderRadius: 3, background: C.text}} />
            </div>
            <div style={{position: 'absolute', top: 90, left: 0, right: 0, textAlign: 'center'}}>
              {['WAIT', 'FOR IT'].map((w, i) => (
                <div key={w} style={{fontFamily: FONT, fontWeight: 800, fontSize: 54, color: C.text, lineHeight: 1, transform: `scale(${sp(at + 8 + i * 6, {damping: 9, stiffness: 240})})`}}>{w}</div>
              ))}
            </div>
            {[0, 1, 2, 3, 4].map((i) => {
              const q = ((l - 20 - i * 12) % 60) / 60;
              if (l < 20 + i * 12) return null;
              return <div key={i} style={{position: 'absolute', right: 24 + (i % 2) * 18, bottom: 120 + q * 260, opacity: 1 - q, transform: `scale(${0.7 + q * 0.5})`}}><Icon name="heart" size={40} color={i === 2 ? C.accent : C.text} sw={4} /></div>;
            })}
          </Footage>
        </Phone>
      </div>
      <div style={{...panel, position: 'absolute', left: 620, top: 450, width: 360, height: 190, padding: 22, transform: `translateY(${(1 - sp(at + 10)) * 200}px)`}}>
        <T size={22} w={800} color={C.muted} style={{letterSpacing: 3}}>WATCH TIME</T>
        <svg width={316} height={110} viewBox="0 0 316 110" style={{marginTop: 8}}>
          <path d="M0 100 L60 88 L120 80 L180 52 L240 40 L316 8" fill="none" stroke={C.accent} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={360} strokeDashoffset={360 * (1 - g)} />
        </svg>
      </div>
    </>
  );
};

/** 04 – promo & ads: before/after wipe + CTA */
const Promo: React.FC<{at: number}> = ({at}) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const wipe = interpolate(f, [at + 10, at + 46, at + 70, at + 92], [960, 140, 140, 480], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <>
      <Sfx at={at + 10} name="swoosh" />
      <div style={{position: 'absolute', left: 20, top: 20, width: 960, height: 540, borderRadius: 28, overflow: 'hidden'}}>
        <Footage slot="adBefore" w={960} h={540} radius={0} label={false}>
          <div style={{position: 'absolute', left: 40, top: 200}}>
            <T size={40} color="#D8D8D4">sale on now</T>
          </div>
        </Footage>
        <div style={{position: 'absolute', inset: 0, clipPath: `inset(0 0 0 ${wipe}px)`}}>
          <Footage slot="adAfter" w={960} h={540} radius={0} label={false}>
            <div style={{position: 'absolute', left: 520, top: 130, width: 400}}>
              <T size={24} w={800} color={C.text} style={{letterSpacing: 4, opacity: 0.8}}>NEW LAUNCH</T>
              <T size={84} w={800} style={{letterSpacing: -3, lineHeight: 0.95}}>Made to<br />convert.</T>
              <div style={{display: 'inline-block', marginTop: 22, background: C.accent, color: C.bg, borderRadius: 40, padding: '12px 30px', fontFamily: FONT, fontWeight: 800, fontSize: 28, transform: `scale(${1 + 0.05 * Math.sin((f - at) / 5)})`}}>Shop now</div>
            </div>
          </Footage>
        </div>
        <div style={{position: 'absolute', top: 0, bottom: 0, left: wipe - 3, width: 6, background: C.text}} />
        <div style={{position: 'absolute', top: 240, left: wipe - 30, width: 60, height: 60, borderRadius: 30, background: C.text, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <svg width={36} height={20} viewBox="0 0 36 20"><path d="M10 2 l-8 8 l8 8 M26 2 l8 8 l-8 8" fill="none" stroke={C.bg} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
        <Tag x={20} text="BEFORE" />
        <Tag x={840} text="AFTER" />
      </div>
      <div style={{...panel, position: 'absolute', left: 20, top: 580, height: 70, display: 'flex', alignItems: 'center', gap: 12, padding: '0 24px', borderRadius: 40, transform: `scale(${sp(at + 30)})`, transformOrigin: 'left'}}>
        <Icon name="chart" size={36} sw={8} />
        <T size={26} w={800}>Meta ad creative · 9:16 · 1:1 · 16:9</T>
      </div>
    </>
  );
};
const Tag: React.FC<{x: number; text: string}> = ({x, text}) => (
  <div style={{position: 'absolute', left: x, top: 20, background: 'rgba(17,17,17,0.7)', borderRadius: 10, padding: '4px 14px', fontFamily: FONT, fontWeight: 800, fontSize: 22, color: C.text, letterSpacing: 2}}>{text}</div>
);
