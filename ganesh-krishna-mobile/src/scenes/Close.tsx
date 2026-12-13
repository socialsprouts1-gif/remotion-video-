import React from 'react';
import {Easing} from 'remotion';
import {brand, competitors, pricing, showCompetitorNames, theme as T, whyCards} from '../content';
import {abs, Check, Chip, ease, F, lineAt, pop, rupee, slam, Stamp, WaIcon, wordAt} from '../lib';

type V = {t: number; dur: number};

// ---------------- 5. RESULT: before vs after ----------------
const Face: React.FC<{happy: boolean; size: number}> = ({happy, size}) => (
  <svg width={size} height={size} viewBox="0 0 40 40">
    <circle cx="20" cy="20" r="19" fill={happy ? T.lime : '#3A3A3A'} />
    <circle cx="14" cy="16" r="2.4" fill={happy ? T.base : T.muted} />
    <circle cx="26" cy="16" r="2.4" fill={happy ? T.base : T.muted} />
    <path d={happy ? 'M12 24 Q20 31 28 24' : 'M12 28 Q20 22 28 28'} fill="none" stroke={happy ? T.base : T.muted} strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);
export const ResultVisual: React.FC<V> = ({t}) => {
  const after = ease(t, 0.5, 0.9);
  const rows = ['Sharma Telecom', 'Gupta Mobiles', 'Walk-in enquiry', 'Shree Ram Comm.'];
  return (
    <>
      {/* BEFORE */}
      <div style={abs(30, 30, {width: 495, height: 840, borderRadius: 32, background: T.panel, padding: 28, boxSizing: 'border-box', opacity: 0.92})}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
          <div style={{fontFamily: F, fontWeight: 800, fontSize: 40, color: T.muted, letterSpacing: 2}}>BEFORE</div>
          <Face happy={false} size={74} />
        </div>
        {rows.map((r, i) => (
          <div key={r} style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 22, padding: '16px 18px', borderRadius: 18, background: '#262626', opacity: 0.75}}>
            <div style={{width: 48, height: 48, borderRadius: 24, background: '#3A3A3A'}} />
            <div style={{flex: 1, fontFamily: F, fontWeight: 500, fontSize: 25, color: T.muted}}>{r}</div>
            <div style={{width: 38, height: 38, borderRadius: 19, background: T.muted, color: T.base, fontFamily: F, fontWeight: 800, fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>!</div>
          </div>
        ))}
        <div style={{marginTop: 34, fontFamily: F, fontWeight: 800, fontSize: 32, color: T.muted, lineHeight: 1.3}}>
          Unread chats
          <br />
          Orders missed
          <br />
          Owner stressed
        </div>
      </div>
      {/* AFTER */}
      <div style={abs(555, 30, {width: 495, height: 840, borderRadius: 32, background: T.panel, border: `4px solid ${T.lime}`, padding: 26, boxSizing: 'border-box', clipPath: `inset(0 ${(1 - after) * 100}% 0 0 round 32px)`})}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
          <div style={{fontFamily: F, fontWeight: 800, fontSize: 40, color: T.lime, letterSpacing: 2}}>AFTER</div>
          <Face happy size={74} />
        </div>
        {rows.map((r, i) => (
          <div key={r} style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 22, padding: '16px 18px', borderRadius: 18, background: '#262626', transform: `scale(${pop(t, 0.9 + i * 0.12, 0.3)})`}}>
            <div style={{width: 48, height: 48, borderRadius: 24, background: T.lime}} />
            <div style={{flex: 1, fontFamily: F, fontWeight: 500, fontSize: 25, color: T.text}}>{r}</div>
            <div style={{width: 38, height: 38, borderRadius: 19, background: T.lime, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Check size={24} />
            </div>
          </div>
        ))}
        {/* orders flowing in */}
        <div style={{position: 'relative', height: 250, marginTop: 20, overflow: 'hidden'}}>
          {[0, 1, 2, 3, 4].map((i) => {
            const p = ((t - 1.2 - i * 0.5) / 2.2) % 1;
            if (t < 1.2 + i * 0.5) return null;
            return (
              <div key={i} style={abs(10 + (i % 2) * 190, 250 - p * 320, {padding: '12px 18px', borderRadius: 14, background: T.lime, color: T.base, fontFamily: F, fontWeight: 800, fontSize: 23, opacity: 1 - Math.max(0, p - 0.7) * 3})}>
                New order ✓
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

// ---------------- 6. PRICE comparison ----------------
export const PriceVisual: React.FC<V> = ({t}) => {
  const rows = [
    ...competitors.map((c, i) => ({label: showCompetitorNames ? c.name : `Platform ${String.fromCharCode(65 + i)}`, plan: c.plan, v: c.perYear, us: false})),
    {label: brand.product, plan: 'Your price', v: pricing.ourPrice, us: true},
  ];
  const max = Math.max(...rows.map((r) => r.v));
  const BAR = 560;
  const tStrike = wordAt('price', 1, 'par', lineAt('price', 1) + 1.5);
  const tStamp = wordAt('price', 1, 'sirf', tStrike + 0.8);
  const tTwo = lineAt('price', 2);
  const strike = ease(t, tStrike, tStrike + 0.35, Easing.out(Easing.cubic));
  const st = slam(t, tStamp, 0.22);
  return (
    <>
      <div style={abs(40, 0, {fontFamily: F, fontWeight: 500, fontSize: 24, color: T.muted})}>Cost per year (annual billing)</div>
      {rows.map((r, i) => {
        const a = 0.2 + i * 0.35 + (r.us ? 0.4 : 0);
        const k = ease(t, a, a + 0.7, Easing.out(Easing.cubic));
        const w = (BAR * r.v) / max; // width from the config price
        return (
          <div key={r.label} style={abs(40, 50 + i * 106, {width: 1000, height: 92, display: 'flex', alignItems: 'center'})}>
            <div style={{width: 250, fontFamily: F}}>
              <div style={{fontWeight: 800, fontSize: 32, color: r.us ? T.lime : T.text, lineHeight: 1.1}}>{r.label}</div>
              <div style={{fontWeight: 500, fontSize: 20, color: T.muted}}>{r.plan}</div>
            </div>
            <div style={{width: w * k, height: 64, borderRadius: 12, background: r.us ? T.lime : '#4A4A4A'}} />
            <div style={{marginLeft: 16, fontFamily: F, fontWeight: 800, fontSize: 30, color: r.us ? T.lime : T.text, opacity: ease(t, a + 0.5, a + 0.7), whiteSpace: 'nowrap'}}>{rupee(Math.round((r.v * k) / 100) * 100)}</div>
          </div>
        );
      })}
      {/* price tag */}
      <div style={abs(30, 510, {width: 470, height: 230, transform: `scale(${pop(t, lineAt('price', 1) - 0.1)}) rotate(-4deg)`, transformOrigin: 'center'})}>
        <div style={{position: 'absolute', inset: 0, background: T.panel, borderRadius: '24px 24px 24px 24px', clipPath: 'polygon(14% 0, 100% 0, 100% 100%, 14% 100%, 0 50%)'}} />
        <div style={abs(40, 112, {width: 26, height: 26, borderRadius: 13, background: T.base})} />
        <div style={abs(100, 30, {fontFamily: F, fontWeight: 500, fontSize: 26, color: T.muted})}>{brand.product} plan</div>
        <div style={abs(100, 70, {fontFamily: F, fontWeight: 800, fontSize: 84, color: strike > 0 ? T.muted : T.text, lineHeight: 1})}>{rupee(pricing.listPrice)}</div>
        <div style={abs(92, 112, {width: 340 * strike, height: 12, background: T.red, borderRadius: 6, transform: 'rotate(-8deg)', transformOrigin: 'left center'})} />
      </div>
      <Stamp text={`${rupee(pricing.ourPrice)} / year`} color={T.lime} k={st} x={790} y={590} rot={-8} size={58} />
      <Stamp text="DISCOUNT" color={T.lime} k={slam(t, tStamp + 0.35, 0.2)} x={800} y={705} rot={6} size={40} />
      <div style={abs(0, 790, {width: 1080, textAlign: 'center', opacity: ease(t, tTwo, tTwo + 0.3)})}>
        <Chip bg={T.panel} color={T.text} size={32}>
          2 numbers: just <span style={{color: T.lime}}>{rupee(pricing.twoNumbersPrice)} / year</span>
        </Chip>
      </div>
      <div style={abs(60, 870, {width: 960, textAlign: 'center', fontFamily: F, fontWeight: 500, fontSize: 19, lineHeight: 1.3, color: T.muted, opacity: ease(t, 1, 1.4)})}>{pricing.disclaimer}</div>
    </>
  );
};

// ---------------- 7. WHY ONLY US ----------------
const WhyIcon: React.FC<{i: number}> = ({i}) => (
  <svg width="62" height="62" viewBox="0 0 24 24" fill="none" stroke={T.base} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    {i === 0 ? <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3zM9 12l2 2 4-4" /> : i === 1 ? <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></> : i === 2 ? <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.5-.5-.5-2.5 2.5-2.5z" /> : <><path d="M4 5h16v11H8l-4 4V5z" /><path d="M8 10h8" /></>}
  </svg>
);
export const WhyVisual: React.FC<V> = ({t}) => {
  const keys = ['official', 'saal', 'setup', 'support'];
  return (
    <>
      {whyCards.map((c, i) => {
        const a = wordAt('why', 0, keys[i], 0.2 + i * 0.8) - 0.1;
        const k = pop(t, a, 0.35);
        return (
          <div key={c.title} style={abs(i % 2 ? 560 : 40, i < 2 ? 40 : 470, {width: 480, height: 400, borderRadius: 30, background: T.lime, padding: '38px 34px', boxSizing: 'border-box', transform: `scale(${k})`})}>
            <div style={{width: 100, height: 100, borderRadius: 26, background: 'rgba(17,17,17,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <WhyIcon i={i} />
            </div>
            <div style={{fontFamily: F, fontWeight: 800, fontSize: 40, lineHeight: 1.15, color: T.base, marginTop: 26}}>{c.title}</div>
            <div style={{fontFamily: F, fontWeight: 500, fontSize: 29, color: '#2E3A10', marginTop: 10}}>{c.body}</div>
          </div>
        );
      })}
    </>
  );
};

// ---------------- 8. URGENCY + CTA ----------------
export const CtaVisual: React.FC<V> = ({t}) => {
  const sec = Math.floor(t * 1);
  const ang = sec * 6 + Math.max(0, 1 - (t % 1) * 8) * -2;
  const flash = Math.floor(t * 2.5) % 2 === 0;
  const pulse = 1 + 0.05 * Math.sin(t * Math.PI * 2);
  return (
    <>
      {/* clock */}
      <div style={abs(50, 20, {transform: `scale(${pop(t, 0.05)})`})}>
        <svg width="330" height="330" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="46" fill={T.panel} stroke={T.lime} strokeWidth="4" />
          {Array.from({length: 12}, (_, i) => (
            <line key={i} x1="50" y1="9" x2="50" y2={i % 3 ? 14 : 17} stroke={T.muted} strokeWidth="2.4" transform={`rotate(${i * 30} 50 50)`} strokeLinecap="round" />
          ))}
          <line x1="50" y1="50" x2="50" y2="26" stroke={T.text} strokeWidth="4" strokeLinecap="round" transform={`rotate(${300 + t * 0.5} 50 50)`} />
          <line x1="50" y1="50" x2="50" y2="15" stroke={T.lime} strokeWidth="2.4" strokeLinecap="round" transform={`rotate(${ang} 50 50)`} />
          <circle cx="50" cy="50" r="4" fill={T.lime} />
        </svg>
      </div>
      {/* offer tag */}
      <div style={abs(430, 50, {width: 600, transform: `scale(${pop(t, 0.25)})`})}>
        <div style={{width: 'fit-content', padding: '8px 22px', borderRadius: 12, background: flash ? T.lime : T.panel, color: flash ? T.base : T.lime, fontFamily: F, fontWeight: 800, fontSize: 34, letterSpacing: 4}}>OFFER</div>
        <div style={{position: 'relative', marginTop: 14, fontFamily: F, fontWeight: 800, fontSize: 64, color: T.muted, display: 'inline-block'}}>
          {rupee(pricing.listPrice)}
          <div style={{position: 'absolute', left: -6, right: -6, top: '52%', height: 8, background: T.muted, borderRadius: 4, transform: 'rotate(-6deg)'}} />
        </div>
        <div style={{fontFamily: F, fontWeight: 800, fontSize: 92, lineHeight: 1, color: T.lime}}>
          {rupee(pricing.ourPrice)}
          <span style={{fontSize: 40, color: T.text}}> / year</span>
        </div>
      </div>
      {/* big WhatsApp button */}
      <div style={abs(90, 430, {width: 900, height: 170, borderRadius: 90, background: T.lime, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 26, transform: `scale(${pop(t, 0.6, 0.45) * pulse})`})}>
        <WaIcon size={96} color={T.lime} bg={T.base} />
        <span style={{fontFamily: F, fontWeight: 800, fontSize: 68, color: T.base}}>WhatsApp now</span>
      </div>
      <div style={abs(0, 640, {width: 1080, textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: 76, color: T.text, opacity: ease(t, 0.9, 1.2)})}>{brand.whatsapp}</div>
      <div style={abs(0, 750, {width: 1080, textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: 46, color: T.lime, opacity: ease(t, 1.1, 1.4)})}>{brand.website}</div>
      <div style={abs(0, 830, {width: 1080, textAlign: 'center', fontFamily: F, fontWeight: 500, fontSize: 24, color: T.muted, opacity: ease(t, 1.3, 1.6)})}>
        {brand.product} by {brand.maker} · Official WhatsApp Business API
      </div>
    </>
  );
};
