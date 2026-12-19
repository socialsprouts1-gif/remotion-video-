import React from 'react';
import {competitorLabel, content, fill, money} from '../content';
import {C, ease, FONT, pt} from '../theme';
import {Headline, Icon, IconName, Stage, Stamp, useFilm} from '../ui';

const P = content.pricing;

// ---------------------------------------------------------------- scene 5: before / after
export const Result: React.FC = () => {
  const {t, Q} = useFilm();
  const S = Q.S.result;
  const before = pt(t, S.start + 0.1, S.start + 0.5, ease.out);
  const after = pt(t, Q.resultAfter, Q.resultAfter + 0.6, ease.inOut);
  const panel = (isAfter: boolean, p: number) => {
    const items = isAfter ? content.screen.resultAfterList : content.screen.resultBeforeList;
    const col = isAfter ? C.lime : C.muted;
    return (
      <div
        style={{
          position: 'absolute',
          left: isAfter ? 465 : 0,
          top: 0,
          width: 435,
          height: 740,
          borderRadius: 28,
          background: isAfter ? C.panel : '#181818',
          border: `3px solid ${isAfter ? C.lime : C.line}`,
          padding: 28,
          boxSizing: 'border-box',
          clipPath: isAfter ? `inset(0 ${(1 - p) * 100}% 0 0 round 28px)` : undefined,
          opacity: isAfter ? 1 : p,
          filter: isAfter ? undefined : 'grayscale(1)',
        }}
      >
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 36, color: col, marginBottom: 22}}>{fill(isAfter ? content.screen.resultAfter : content.screen.resultBefore)}</div>
        {/* mini chat list */}
        {[0, 1, 2].map((i) => (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: `1px solid ${C.panel2}`}}>
            <div style={{width: 40, height: 40, borderRadius: 20, background: C.panel2}} />
            <div style={{flex: 1}}>
              <div style={{width: 130 - i * 18, height: 10, borderRadius: 5, background: isAfter ? '#3A3A3A' : '#2E2E2E', marginBottom: 8}} />
              <div style={{width: 170 - i * 22, height: 8, borderRadius: 4, background: C.panel2}} />
            </div>
            {isAfter ? <Icon name="ticks" size={26} color={C.lime} /> : <div style={{width: 26, height: 26, borderRadius: 13, background: '#3A3A3A'}} />}
          </div>
        ))}
        <div style={{marginTop: 28}}>
          {items.map((txt, i) => {
            const ip = isAfter ? pt(t, Q.resultAfter + 0.35 + i * 0.2, Q.resultAfter + 0.65 + i * 0.2) : pt(t, S.start + 0.3 + i * 0.15, S.start + 0.6 + i * 0.15);
            return (
              <div key={i} style={{display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 22, opacity: ip, transform: `translateY(${(1 - ip) * 14}px)`}}>
                <div style={{width: 38, height: 38, borderRadius: 19, background: isAfter ? C.lime : C.panel2, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
                  <Icon name={isAfter ? 'check' : 'x'} size={22} color={isAfter ? C.ink : C.muted} stroke={3} />
                </div>
                <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 27, lineHeight: 1.22, color: isAfter ? C.text : C.muted}}>{txt}</div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };
  return (
    <>
      <Headline text={fill(content.screen.resultTitle)} t={t} at={S.start + 0.2} size={66} />
      <Stage>
        {panel(false, before)}
        {panel(true, after)}
      </Stage>
    </>
  );
};

// ---------------------------------------------------------------- scene 6: price comparison
export const Price: React.FC = () => {
  const {t, Q} = useFilm();
  const S = Q.S.price;
  const rows = [
    ...P.competitors.map((c, i) => ({label: competitorLabel(i), value: c.perYear, ours: false, at: Q.bars[i]})),
    {label: content.brand.product, value: P.ourPerYear, ours: true, at: Q.barOurs},
  ];
  const max = Math.max(...rows.map((r) => r.value));
  const BAR_MAX = 640; // px at the highest price; every width = value / max × BAR_MAX
  const strike = pt(t, Q.strike, Q.strike + 0.35, ease.inOut);
  const stamp = pt(t, Q.stamp, Q.stamp + 0.2, ease.in);
  const two = pt(t, Q.twoNumbers, Q.twoNumbers + 0.4, ease.out);
  const tag = pt(t, Q.strike - 0.6, Q.strike - 0.2, ease.out);

  return (
    <>
      <Headline text={content.screen.priceTitle} t={t} at={S.start + 0.2} size={66} />
      <Stage>
        {rows.map((r, i) => {
          const p = pt(t, r.at, r.at + 0.8, ease.out);
          const w = (r.value / max) * BAR_MAX * p;
          return (
            <div key={i} style={{position: 'absolute', left: 0, top: i * 92, width: 900, height: 84, opacity: pt(t, r.at - 0.1, r.at + 0.15)}}>
              <div style={{fontFamily: FONT, fontWeight: r.ours ? 800 : 600, fontSize: 22, color: r.ours ? C.lime : C.muted, marginBottom: 6}}>{r.label}</div>
              <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
                <div style={{width: w, height: 44, borderRadius: 10, background: r.ours ? C.lime : '#4A4A4A'}} />
                <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 30, color: r.ours ? C.lime : C.text}}>{money(Math.round((r.value * p) / 100) * 100)}</div>
              </div>
            </div>
          );
        })}
        {/* price tag: list price struck, offer stamped */}
        <div style={{position: 'absolute', left: 0, top: 400, width: 900, height: 200, opacity: tag, transform: `translateY(${(1 - tag) * 30}px)`}}>
          <div style={{position: 'absolute', left: 0, top: 0, width: 470, height: 190, borderRadius: 24, background: C.panel, border: `3px solid ${C.line}`}}>
            <div style={{position: 'absolute', left: 26, top: 22, fontFamily: FONT, fontWeight: 600, fontSize: 22, color: C.muted}}>{content.brand.product} · per year</div>
            <div style={{position: 'absolute', left: 26, top: 58, fontFamily: FONT, fontWeight: 800, fontSize: 84, color: stamp > 0 ? C.muted : C.text, lineHeight: 1.1}}>
              {money(P.ourListPerYear)}
              <div style={{position: 'absolute', left: -6, top: '52%', height: 9, width: `${strike * 104}%`, background: C.red, borderRadius: 5, transform: 'rotate(-6deg)'}} />
            </div>
          </div>
          <Stamp text={`${money(P.ourPerYear)} / year`} p={stamp} color={C.lime} size={56} rot={-7} fill style={{left: 370, top: 56}} />
        </div>
        <div style={{position: 'absolute', left: 0, top: 622, width: 900, fontFamily: FONT, fontWeight: 700, fontSize: 32, color: C.text, opacity: two, transform: `translateY(${(1 - two) * 20}px)`}}>
          2 numbers: just <span style={{color: C.lime, fontWeight: 800}}>{money(P.twoNumbersPerYear)} / year</span>
        </div>
        <div style={{position: 'absolute', left: 0, top: 680, width: 900, fontFamily: FONT, fontWeight: 500, fontSize: 17, lineHeight: 1.35, color: C.muted, opacity: pt(t, S.start + 0.6, S.start + 1.0)}}>{P.finePrint}</div>
      </Stage>
    </>
  );
};

// ---------------------------------------------------------------- scene 7: why us
export const Why: React.FC = () => {
  const {t, Q} = useFilm();
  const S = Q.S.why;
  return (
    <>
      <Headline text={fill(content.screen.whyTitle).replace(content.brand.product, `*${content.brand.product}*`)} t={t} at={S.start + 0.15} size={72} />
      <Stage>
        {content.screen.why.map((c, i) => {
          const p = pt(t, Q.whyCards[i] - 0.1, Q.whyCards[i] + 0.35, ease.back);
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: (i % 2) * 465,
                top: Math.floor(i / 2) * 380,
                width: 435,
                height: 360,
                borderRadius: 30,
                background: C.lime,
                padding: 32,
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                opacity: Math.min(1, p * 2),
                transform: `scale(${0.8 + 0.2 * p}) translateY(${(1 - p) * 30}px)`,
              }}
            >
              <div style={{width: 84, height: 84, borderRadius: 22, background: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <Icon name={c.icon as IconName} size={50} color={C.lime} stroke={2.2} />
              </div>
              <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 33, lineHeight: 1.2, color: C.ink}}>{fill(c.text)}</div>
            </div>
          );
        })}
      </Stage>
    </>
  );
};

// ---------------------------------------------------------------- scene 8: urgency + CTA
export const Cta: React.FC = () => {
  const {t, Q} = useFilm();
  const S = Q.S.cta;
  const tagIn = pt(t, S.start + 0.2, S.start + 0.6, ease.out);
  const disc = pt(t, Q.ctaDiscount, Q.ctaDiscount + 0.2, ease.in);
  const offerOn = t > Q.ctaOffer;
  const blink = offerOn ? (Math.floor((t - Q.ctaOffer) * 3) % 2 === 0 ? 1 : 0.35) : 0;
  const btnIn = pt(t, S.start + 0.8, S.start + 1.3, ease.back);
  const pulseT = Math.max(0, t - Q.ctaButton);
  const pulse = t > Q.ctaButton ? 1 + 0.05 * Math.sin(pulseT * 6.5) : 1;
  const ring = t > Q.ctaButton ? (pulseT * 0.9) % 1 : 0;
  // ticking clock: second hand jumps once a second
  const sec = Math.floor((t - S.start) * 2) / 2;
  const handAngle = sec * 30;

  return (
    <>
      <Headline text={fill(content.screen.ctaTitle)} t={t} at={S.start + 0.15} size={66} />
      <Stage>
        {/* clock */}
        <div style={{position: 'absolute', left: 0, top: 10, width: 240, height: 240, opacity: tagIn}}>
          <svg width={240} height={240} viewBox="0 0 240 240">
            <circle cx={120} cy={120} r={104} fill={C.panel} stroke={C.text} strokeWidth={8} />
            {Array.from({length: 12}).map((_, i) => {
              const a = (i / 12) * Math.PI * 2;
              return <line key={i} x1={120 + Math.sin(a) * 84} y1={120 - Math.cos(a) * 84} x2={120 + Math.sin(a) * 94} y2={120 - Math.cos(a) * 94} stroke={C.muted} strokeWidth={i % 3 === 0 ? 6 : 3} strokeLinecap="round" />;
            })}
            <line x1={120} y1={120} x2={120} y2={62} stroke={C.text} strokeWidth={8} strokeLinecap="round" transform="rotate(300 120 120)" />
            <line x1={120} y1={132} x2={120} y2={36} stroke={C.lime} strokeWidth={5} strokeLinecap="round" transform={`rotate(${handAngle} 120 120)`} />
            <circle cx={120} cy={120} r={10} fill={C.lime} />
          </svg>
        </div>
        {/* offer tag */}
        <div style={{position: 'absolute', left: 280, top: 20, width: 620, height: 220, borderRadius: 26, background: C.panel, border: `3px solid ${C.lime}`, opacity: tagIn, transform: `translateX(${(1 - tagIn) * 60}px)`}}>
          <div style={{position: 'absolute', left: 28, top: 26, fontFamily: FONT, fontWeight: 700, fontSize: 40, color: C.muted}}>
            {money(P.ourListPerYear)}
            <div style={{position: 'absolute', left: -4, right: -4, top: '50%', height: 5, background: C.muted, borderRadius: 3}} />
          </div>
          <div style={{position: 'absolute', left: 28, top: 82, fontFamily: FONT, fontWeight: 800, fontSize: 86, color: C.lime, lineHeight: 1.1}}>
            {money(P.ourPerYear)}
            <span style={{fontSize: 34, color: C.text}}> / year</span>
          </div>
          <div style={{position: 'absolute', right: 24, top: 24, padding: '8px 18px', borderRadius: 12, background: C.lime, color: C.ink, fontFamily: FONT, fontWeight: 800, fontSize: 28, letterSpacing: '0.08em', opacity: blink}}>OFFER</div>
        </div>
        <Stamp text="DISCOUNT" p={disc} color={C.lime} size={40} rot={-8} fill style={{left: 640, top: 196}} />
        {/* deadline */}
        <div style={{position: 'absolute', left: 0, top: 290, width: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontFamily: FONT, fontWeight: 700, fontSize: 36, color: C.text, opacity: pt(t, Q.ctaOffer, Q.ctaOffer + 0.4)}}>
          <Icon name="calendar" size={40} color={C.lime} />
          {content.offer.deadline}
        </div>
        {/* WhatsApp button */}
        <div style={{position: 'absolute', left: 70, top: 390, width: 760, height: 128, opacity: Math.min(1, btnIn * 2), transform: `scale(${(0.8 + 0.2 * btnIn) * pulse})`}}>
          {ring > 0 && <div style={{position: 'absolute', inset: 0, borderRadius: 64, border: `4px solid ${C.lime}`, transform: `scale(${1 + ring * 0.18}, ${1 + ring * 0.5})`, opacity: 1 - ring}} />}
          <div style={{position: 'absolute', inset: 0, borderRadius: 64, background: C.lime, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18}}>
            <Icon name="chat" size={60} color={C.ink} stroke={2.4} />
            <span style={{fontFamily: FONT, fontWeight: 800, fontSize: 52, color: C.ink}}>{content.screen.ctaButton}</span>
          </div>
        </div>
        <div style={{position: 'absolute', left: 0, top: 560, width: 900, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 56, color: C.text, opacity: pt(t, S.start + 1.1, S.start + 1.5)}}>{content.brand.whatsapp}</div>
        <div style={{position: 'absolute', left: 0, top: 640, width: 900, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 36, color: C.lime, opacity: pt(t, S.start + 1.3, S.start + 1.7)}}>
          {content.brand.website}
          <span style={{color: C.muted, fontWeight: 500, fontSize: 24}}> · by {content.brand.maker}</span>
        </div>
      </Stage>
    </>
  );
};
