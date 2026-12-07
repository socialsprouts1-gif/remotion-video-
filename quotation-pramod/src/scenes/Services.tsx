import React from 'react';
import {Audio, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {client, scenes} from '../content';
import {C, FONT, Headline, SceneFrame, T, card, fade, segF, useSp} from '../ui';
import {Icon} from '../icons';

const S = scenes.services;
const N = S.steps.length;
export const Services: React.FC = () => {
  const f = useCurrentFrame();
  const sp = useSp();
  let step = 0;
  for (let i = 0; i < N; i++) if (f >= segF('services', i) - 8) step = i;
  const at = i0(step);
  const k = sp(at, {damping: 18});
  const st = S.steps[step];
  return (
    <SceneFrame
      id="services"
      kicker={`${S.kicker} · 0${step + 1} / 0${N}`}
      headline={<Headline key={step} text={st.title} at={at + 2} />}
    >
      <Audio src={staticFile('audio/vo/services.wav')} />
      <div key={step} style={{position: 'absolute', inset: 0, opacity: Math.min(1, k * 1.4), transform: `translateX(${(1 - k) * 220}px)`}}>
        <div style={{position: 'absolute', left: 0, top: -10, fontFamily: FONT, fontWeight: 700, fontSize: 120, color: C.beige, letterSpacing: -4}}>0{step + 1}</div>
        <div style={{position: 'absolute', left: 0, top: 120, width: 900, height: 520}}>
          <Illus step={step} at={at} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 672, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 14}}>
          {st.chips.map((c, j) => {
            const kk = sp(at + 10 + j * 5);
            return (
              <div key={j} style={{background: j === 0 ? C.dark : C.white, color: j === 0 ? C.white : C.dark, border: `3px solid ${j === 0 ? C.dark : C.beige}`, borderRadius: 40, padding: '10px 26px', fontFamily: FONT, fontWeight: j === 0 ? 700 : 400, fontSize: 32, transform: `scale(${kk})`}}>
                {c}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 878, display: 'flex', gap: 12}}>
        {S.steps.map((_, i) => (
          <div key={i} style={{flex: 1, height: 12, borderRadius: 6, background: i <= step ? C.olive : C.beige}} />
        ))}
      </div>
    </SceneFrame>
  );
};
const i0 = (i: number) => segF('services', i) - 8;

const Illus: React.FC<{step: number; at: number}> = ({step, at}) => {
  const f = useCurrentFrame();
  const sp = useSp();
  const l = f - at;
  if (step === 0) {
    return (
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 60, height: '100%'}}>
        <div style={{display: 'flex', flexDirection: 'column', gap: 30}}>
          <Icon name="insta" size={150} sw={6} style={{transform: `scale(${sp(at + 4)})`}} />
          <Icon name="fb" size={150} sw={6} style={{transform: `scale(${sp(at + 9)})`}} />
        </div>
        <div style={{...card, padding: 20, display: 'grid', gridTemplateColumns: 'repeat(4, 100px)', gap: 14}}>
          {Array.from({length: 12}, (_, i) => (
            <div key={i} style={{width: 100, height: 100, borderRadius: 16, background: i % 3 === 1 ? C.olive : C.beige, transform: `scale(${sp(at + 12 + i * 3, {damping: 14})})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              {i % 3 === 1 && <svg width={34} height={34} viewBox="0 0 34 34"><path d="M10 6 l18 11 l-18 11 z" fill={C.white} /></svg>}
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (step === 1) {
    return (
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 60, height: '100%'}}>
        <div style={{position: 'relative'}}>
          <Icon name="camera" size={260} sw={5} style={{transform: `scale(${sp(at + 4)})`}} />
          <div style={{position: 'absolute', right: 10, top: 40, display: 'flex', alignItems: 'center', gap: 8, opacity: Math.floor(l / 12) % 2 ? 1 : 0.35}}>
            <div style={{width: 22, height: 22, borderRadius: 11, background: C.olive}} />
            <T size={26} w={700} color={C.olive}>REC</T>
          </div>
        </div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 92px)', gap: 14}}>
          {Array.from({length: 8}, (_, i) => (
            <div key={i} style={{width: 92, height: 160, borderRadius: 16, background: i % 2 ? C.beige : C.dark, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${sp(at + 14 + i * 4, {damping: 14})})`}}>
              <svg width={36} height={36} viewBox="0 0 34 34"><path d="M10 6 l18 11 l-18 11 z" fill={i % 2 ? C.dark : C.cream} /></svg>
            </div>
          ))}
        </div>
      </div>
    );
  }
  if (step === 2) {
    const leads = Math.min(12, Math.max(0, Math.floor((l - 20) / 8)));
    return (
      <div style={{position: 'relative', height: '100%'}}>
        <svg width={900} height={520} style={{position: 'absolute', inset: 0}}>
          <line x1={300} y1={250} x2={600} y2={250} stroke={C.olive} strokeWidth={6} strokeDasharray="10 14" strokeLinecap="round" />
          {[0, 1, 2].map((j) => {
            const q = (((l - 10) / 30 + j / 3) % 1 + 1) % 1;
            return l > 10 && <circle key={j} cx={300 + 300 * q} cy={250} r={14} fill={C.olive} />;
          })}
        </svg>
        <div style={{position: 'absolute', left: 60, top: 120, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, transform: `scale(${sp(at + 4)})`}}>
          <Icon name="megaphone" size={200} sw={5} />
          <T size={34} w={700}>Meta Ads</T>
        </div>
        <div style={{position: 'absolute', right: 60, top: 120, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, transform: `scale(${sp(at + 10)})`}}>
          <div style={{position: 'relative'}}>
            <Icon name="chat" size={200} sw={5} />
            <div style={{position: 'absolute', right: -16, top: -10, minWidth: 70, height: 70, borderRadius: 35, background: C.dark, color: C.white, fontFamily: FONT, fontWeight: 700, fontSize: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 12px'}}>+{leads}</div>
          </div>
          <T size={34} w={700}>WhatsApp</T>
        </div>
      </div>
    );
  }
  if (step === 3) {
    const typing = l > 26 && l < 44;
    return (
      <div style={{...card, position: 'absolute', left: 60, right: 60, top: 10, bottom: 10, background: C.cream, padding: 30, display: 'flex', flexDirection: 'column', gap: 18}}>
        <div style={{alignSelf: 'flex-start', maxWidth: 560, background: C.white, border: `3px solid ${C.beige}`, borderRadius: '28px 28px 28px 6px', padding: '16px 24px', transform: `scale(${sp(at + 6)})`, transformOrigin: 'left'}}>
          <T size={32}>{S.chat.customer}</T>
        </div>
        {typing && (
          <div style={{alignSelf: 'flex-end', background: C.olive, borderRadius: 24, padding: '18px 26px', display: 'flex', gap: 10}}>
            {[0, 1, 2].map((j) => <div key={j} style={{width: 14, height: 14, borderRadius: 7, background: C.cream, opacity: 0.4 + 0.6 * Math.abs(Math.sin((l + j * 4) / 5))}} />)}
          </div>
        )}
        {l >= 44 && (
          <div style={{alignSelf: 'flex-end', maxWidth: 600, background: C.olive, borderRadius: '28px 28px 6px 28px', padding: '16px 24px', transform: `scale(${sp(at + 44)})`, transformOrigin: 'right'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 12, background: 'rgba(255,255,255,0.16)', borderRadius: 14, padding: '8px 14px', marginBottom: 10}}>
              <Icon name="doc" size={40} color={C.white} fill={C.olive} sw={7} />
              <T size={26} w={700} color={C.white}>Catalogue.pdf</T>
            </div>
            <T size={30} color={C.white}>{S.chat.bot}</T>
          </div>
        )}
        <div style={{position: 'absolute', left: 30, bottom: 24, display: 'flex', alignItems: 'center', gap: 12, opacity: fade(f, at + 56, 10)}}>
          <Icon name="clock" size={44} sw={8} />
          <T size={28} w={700} color={C.olive}>{S.chat.note}</T>
        </div>
      </div>
    );
  }
  if (step === 4) {
    const bounce = Math.abs(Math.sin(l / 9)) * 18 * Math.max(0, 1 - l / 60);
    return (
      <div style={{position: 'absolute', left: 60, right: 60, top: 10, bottom: 10, borderRadius: 34, background: C.beige, overflow: 'hidden'}}>
        <svg width={780} height={500} style={{position: 'absolute', inset: 0}}>
          {[90, 230, 380].map((y) => <line key={y} x1={0} y1={y} x2={780} y2={y + 30} stroke={C.cream} strokeWidth={22} />)}
          {[170, 430, 640].map((x) => <line key={x} x1={x} y1={0} x2={x - 40} y2={500} stroke={C.cream} strokeWidth={22} />)}
        </svg>
        <div style={{position: 'absolute', left: 330, top: 40 - bounce, transform: `scale(${sp(at + 4)})`}}>
          <Icon name="pin" size={130} sw={6} color={C.dark} fill={C.olive} />
        </div>
        <div style={{...card, position: 'absolute', left: 140, right: 140, bottom: 34, padding: '18px 26px', transform: `translateY(${(1 - sp(at + 14)) * 200}px)`}}>
          <T size={32} w={700}>{client.listingName.split('·')[0].trim()}</T>
          <div style={{display: 'flex', gap: 6, marginTop: 8}}>
            {[0, 1, 2, 3, 4].map((j) => (
              <Icon key={j} name="star" size={44} sw={6} fill={l > 24 + j * 6 ? C.olive : C.cream} />
            ))}
          </div>
        </div>
      </div>
    );
  }
  // step 5: Google Ads – your listing rises above directories
  const rise = sp(at + 24, {damping: 18});
  const rows = [
    {t: client.listingName, tag: 'Ad', you: true},
    {t: scenes.problem.results[0].title, tag: 'Directory', you: false},
    {t: scenes.problem.results[1].title, tag: 'Directory', you: false},
  ];
  return (
    <div style={{position: 'relative', height: '100%'}}>
      <div style={{...card, position: 'absolute', left: 40, right: 40, top: 0, height: 96, borderRadius: 48, display: 'flex', alignItems: 'center', gap: 16, padding: '0 30px'}}>
        <Icon name="search" size={46} sw={9} fill={C.cream} />
        <T size={32}>{scenes.problem.searchQuery}</T>
      </div>
      {rows.map((r, i) => {
        const y = r.you ? interpolate(rise, [0, 1], [400, 124]) : 124 + i * 132 - (1 - rise) * 132;
        return (
          <div key={i} style={{...card, position: 'absolute', left: 40, right: 40, top: y, height: 114, padding: '14px 26px', borderColor: r.you ? C.olive : C.beige, borderWidth: r.you ? 5 : 3, opacity: r.you ? 1 : 0.6, zIndex: r.you ? 2 : 1}}>
            <span style={{background: r.you ? C.olive : C.beige, color: r.you ? C.white : C.dark, borderRadius: 10, padding: '2px 14px', fontFamily: FONT, fontWeight: 700, fontSize: 22}}>{r.tag}</span>
            <T size={32} w={700} style={{marginTop: 6}}>{r.t}</T>
          </div>
        );
      })}
    </div>
  );
};
