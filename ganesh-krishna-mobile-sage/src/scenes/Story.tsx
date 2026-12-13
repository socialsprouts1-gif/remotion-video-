// Scenes 1-3 and 5-8 in the editorial sage style. Every visual lives in a 1080 x 880 box.
import React from 'react';
import {brand, client, competitors, hookMessages, offer, pricing, problems, rivalName, sageCopy, showCompetitorNames, whyCards} from '../content';
import {abs, ease, F, lerp, lineAt, pop, rupee, wordAt} from '../lib';
import {Card, CheckDot, Icon, LinePhone, Msg, Pill, popIn, rise, T} from '../ui';

type V = {t: number; dur: number};
const sub = (s: number) => ({fontFamily: F, fontWeight: 500, fontSize: s, color: T.muted});
const strong = (s: number, color = T.text) => ({fontFamily: F, fontWeight: 800, fontSize: s, color, lineHeight: 1.15});

// ============================ 1. HOOK ============================
const ShopArt: React.FC<{t: number}> = ({t}) => {
  const k = ease(t, 0.15, 0.9);
  const dash = 1400;
  return (
    <div style={abs(40, 140, {width: 470, height: 600})}>
      <svg width={470} height={600} viewBox="0 0 470 600" style={{position: 'absolute', left: 0, top: 0}}>
        <g fill="none" stroke={T.text} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} strokeDashoffset={dash * (1 - k)}>
          {/* awning */}
          <path d="M20 190 L60 110 H410 L450 190" />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <path key={i} d={`M${20 + i * 71.6} 190 q35.8 40 71.6 0`} />
          ))}
          {/* walls + counter */}
          <path d="M45 230 V560 H425 V230" />
          <path d="M90 560 V360 H380 V560" />
          <path d="M90 420 H380" />
          {/* phones on the shelf */}
          {[0, 1, 2, 3].map((i) => (
            <rect key={i} x={115 + i * 66} y={300} width={40} height={60} rx={8} />
          ))}
        </g>
      </svg>
      {/* shop board */}
      <div style={abs(55, 0, {width: 360, height: 92, borderRadius: 18, background: T.lime, display: 'flex', alignItems: 'center', justifyContent: 'center', ...popIn(t, 0.25, 0.45)})}>
        <span style={{...strong(38, T.darkText), letterSpacing: 2}}>{client.shop}</span>
      </div>
      <div style={abs(55, 600 - 20, {width: 360, textAlign: 'center', ...sub(24), ...rise(t, 0.9)})}>{client.business}</div>
    </div>
  );
};
export const HookVisual: React.FC<V> = ({t}) => {
  const times = hookMessages.map((_, i) => 0.9 + i * 0.42);
  const n = times.filter((x) => t >= x).length;
  const late = ease(t, lineAt('hook', 1), lineAt('hook', 1) + 0.5);
  return (
    <>
      <ShopArt t={t} />
      <div style={{...abs(0, 0), ...rise(t, 0.4, 0.5)}}>
        <LinePhone x={560} y={60} w={460} h={780} title="Enquiries" sub="WhatsApp · today" badge={n}>
          <div style={{position: 'absolute', left: 22, right: 22, top: 20, display: 'flex', flexDirection: 'column', gap: 12}}>
            {hookMessages.map((m, i) => {
              const k = pop(t, times[i], 0.35);
              if (k <= 0) return null;
              const replied = i < 1;
              return (
                <div key={m} style={{display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderRadius: 18, background: T.panel2, border: `2px solid ${T.line}`, opacity: Math.min(1, k * 2), transform: `translateX(${(1 - k) * 60}px)`}}>
                  <div style={{width: 46, height: 46, borderRadius: 23, background: T.oliveSoft, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                    <Icon name="user" size={28} color={T.lime} w={2} />
                  </div>
                  <div style={{flex: 1, minWidth: 0}}>
                    <div style={{...strong(22), fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{m}</div>
                    <div style={sub(17)}>Retailer · {11 + i}:0{i} AM</div>
                  </div>
                  <div style={{...sub(16), color: replied ? T.lime : late > 0.5 ? T.text : T.muted, fontWeight: 800}}>{replied ? 'Replied' : late > 0.5 ? 'No reply' : 'New'}</div>
                </div>
              );
            })}
          </div>
        </LinePhone>
      </div>
    </>
  );
};

// ============================ 2. LOSS (tree) ============================
const Branch: React.FC<{x1: number; y1: number; x2: number; y2: number; k: number; color?: string; dashed?: boolean}> = ({x1, y1, x2, y2, k, color = T.text, dashed}) => {
  const my = (y1 + y2) / 2;
  const d = `M${x1} ${y1} V${my} H${x2} V${y2}`;
  const len = Math.abs(y2 - y1) + Math.abs(x2 - x1);
  return (
    <svg width={1080} height={880} style={{position: 'absolute', left: 0, top: 0}}>
      <path d={d} fill="none" stroke={color} strokeWidth={3} strokeDasharray={dashed ? '10 10' : `${len}`} strokeDashoffset={dashed ? 0 : len * (1 - k)} opacity={dashed ? k : 1} />
    </svg>
  );
};
export const LossVisual: React.FC<V> = ({t}) => {
  const l1 = lineAt('loss', 1);
  const l2 = lineAt('loss', 2);
  const l3 = lineAt('loss', 3);
  const tOrder = wordAt('loss', 3, 'order');
  // reply timer on "You" keeps counting
  const waitMin = Math.floor(Math.max(0, t - 1) * 4.2);
  const rates = [68900, 68400, 69100, 68700];
  const ri = Math.min(rates.length - 1, Math.max(0, Math.floor((t - l2) / 0.55)));
  const rivalOn = t >= l3 + 0.4;
  const lost = t >= tOrder + 0.2;
  return (
    <>
      {/* top node */}
      <Card x={290} y={20} w={500} pad={22} style={{...rise(t, 0.15)}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
          <Icon name="store" size={40} color={T.lime} w={2} />
          <div>
            <div style={sub(20)}>1 retailer enquiry</div>
            <div style={strong(30)}>"iPhone 15 ka rate?"</div>
          </div>
        </div>
        <div style={{marginTop: 12, display: 'flex', gap: 10, alignItems: 'center', opacity: ease(t, l2, l2 + 0.3)}}>
          <Pill size={20}>Today's rate</Pill>
          <span style={strong(28, T.lime)}>{rupee(rates[ri])}</span>
          <span style={{...sub(18)}}>changes daily</span>
        </div>
      </Card>
      <Branch x1={540} y1={200} x2={270} y2={330} k={ease(t, 0.7, 1.2)} />
      <Branch x1={540} y1={200} x2={810} y2={330} k={ease(t, 0.8, 1.3)} />
      {/* You */}
      <Card x={40} y={330} w={460} h={250} style={{...rise(t, 1.1), opacity: (lost ? 0.6 : 1) * ease(t, 1.1, 1.5)}}>
        <div style={sub(20)}>You · {client.shopShort}</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 10}}>
          <Icon name="clock" size={54} color={t > l1 ? T.red : T.text} w={1.8} />
          <div>
            <div style={strong(30)}>Counter pe rush</div>
            <div style={{...sub(22), color: t > l1 ? T.red : T.muted}}>Message pending · {waitMin} min</div>
          </div>
        </div>
        {lost ? (
          <div style={{marginTop: 16, ...popIn(t, tOrder + 0.2)}}>
            <Pill size={20} style={{borderColor: T.red, color: T.red, fontWeight: 800}}>Order missed</Pill>
          </div>
        ) : null}
      </Card>
      {/* rival */}
      <Card x={580} y={330} w={460} h={250} on={rivalOn ? 1 : 0} style={{...rise(t, 1.2)}}>
        <div style={{...sub(20), color: rivalOn ? T.oliveSoft : T.muted}}>{rivalName}</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 10}}>
          {rivalOn ? <CheckDot size={54} color={T.darkText} /> : <Icon name="clock" size={54} color={T.text} />}
          <div>
            <div style={strong(30, rivalOn ? T.darkText : T.text)}>{rivalOn ? 'Rate sent' : 'Waiting…'}</div>
            <div style={{...sub(22), color: rivalOn ? T.oliveSoft : T.muted}}>{rivalOn ? 'Replied in 1 min' : '—'}</div>
          </div>
        </div>
      </Card>
      {/* order goes to rival */}
      <Branch x1={810} y1={580} x2={540} y2={700} k={ease(t, tOrder, tOrder + 0.4)} color={T.red} />
      <Card x={240} y={700} w={600} pad={22} style={{...rise(t, tOrder + 0.3), borderColor: T.red}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16}}>
          <span style={strong(34)}>Order</span>
          <svg width={60} height={24} viewBox="0 0 60 24">
            <path d="M2 12h52M44 3l10 9-10 9" fill="none" stroke={T.red} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span style={strong(34, T.red)}>{rivalName}</span>
        </div>
      </Card>
    </>
  );
};

// ============================ 3. PROBLEMS ============================
const PROB_ICONS = ['list', 'signal', 'ban', 'bell'];
export const ProblemsVisual: React.FC<V> = ({t}) => {
  const at = [lineAt('problems', 0), lineAt('problems', 1), lineAt('problems', 2), lineAt('problems', 2) + 1.3];
  const cur = at.filter((a) => t >= a).length - 1;
  return (
    <div style={abs(60, 20, {width: 960, display: 'flex', flexDirection: 'column', gap: 22})}>
      {problems.map((p, i) => {
        const on = i === cur;
        return (
          <div key={p.title} style={{...rise(t, at[i])}}>
            <Card pad={26} style={{display: 'flex', alignItems: 'center', gap: 24, borderColor: on ? T.red : T.line, borderLeft: `10px solid ${on ? T.red : T.line}`}}>
              <div style={{width: 84, height: 84, borderRadius: 22, background: on ? 'rgba(169,71,47,0.10)' : T.panel2, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
                <Icon name={PROB_ICONS[i]} size={50} color={on ? T.red : T.muted} w={1.8} />
              </div>
              <div style={{flex: 1}}>
                <div style={strong(36)}>{p.title}</div>
                <div style={{...sub(24), marginTop: 4}}>{p.body}</div>
              </div>
              <div style={{...strong(64, on ? T.red : T.line), opacity: 0.9}}>0{i + 1}</div>
            </Card>
          </div>
        );
      })}
    </div>
  );
};

// ============================ 5. RESULT ============================
export const ResultVisual: React.FC<V> = ({t}) => {
  const items = sageCopy.results;
  const at = items.map((_, i) => 0.3 + i * 0.75);
  return (
    <div style={abs(60, 10, {width: 960, display: 'flex', flexDirection: 'column', gap: 18})}>
      {items.map((s, i) => {
        const on = t >= at[i] + 0.25;
        return (
          <div key={s} style={rise(t, at[i])}>
            <Card pad={26} style={{display: 'flex', alignItems: 'center', gap: 22}}>
              <div style={{transform: `scale(${on ? pop(t, at[i] + 0.25, 0.35) : 1})`}}>
                <CheckDot size={56} on={on} />
              </div>
              <div style={strong(34)}>{s}</div>
            </Card>
          </div>
        );
      })}
    </div>
  );
};

// ============================ 6. PRICE ============================
export const PriceVisual: React.FC<V> = ({t}) => {
  const max = Math.max(...competitors.map((c) => c.perYear), pricing.listPrice);
  const BAR = 520;
  const l1 = lineAt('price', 1);
  const tStrike = wordAt('price', 1, '15');
  const tSirf = wordAt('price', 1, 'sirf');
  const l2 = lineAt('price', 2);
  const strikeK = ease(t, tStrike + 0.3, tStrike + 0.7);
  const ourK = ease(t, tSirf, tSirf + 0.6);
  const barOur = lerp(pricing.listPrice, pricing.ourPrice, ourK);
  return (
    <div style={abs(60, 0, {width: 960})}>
      <div style={{display: 'flex', flexDirection: 'column', gap: 14}}>
        {competitors.map((c, i) => {
          const at = 0.3 + i * 0.5;
          const k = ease(t, at + 0.2, at + 0.9);
          return (
            <div key={c.name} style={rise(t, at)}>
              <Card pad={22} style={{display: 'flex', alignItems: 'center', gap: 20}}>
                <div style={{width: 250}}>
                  <div style={strong(28)}>{showCompetitorNames ? c.name : `Platform ${'ABC'[i]}`}</div>
                  <div style={sub(19)}>{c.plan} plan · yearly</div>
                </div>
                <div style={{flex: 1, height: 14, borderRadius: 7, background: T.panel2}}>
                  <div style={{width: (BAR * c.perYear * k) / max, height: 14, borderRadius: 7, background: T.muted}} />
                </div>
                <div style={{...strong(30), width: 150, textAlign: 'right'}}>{rupee(c.perYear)}</div>
              </Card>
            </div>
          );
        })}
        {/* NeuraChat */}
        <div style={rise(t, l1)}>
          <Card pad={24} on={ourK > 0.5 ? 1 : 0} style={{display: 'flex', alignItems: 'center', gap: 20}}>
            <div style={{width: 250}}>
              <div style={strong(32, ourK > 0.5 ? T.darkText : T.lime)}>{brand.product}</div>
              <div style={{...sub(19), color: ourK > 0.5 ? T.oliveSoft : T.muted}}>1 number · yearly</div>
            </div>
            <div style={{flex: 1, height: 14, borderRadius: 7, background: ourK > 0.5 ? 'rgba(239,235,223,0.25)' : T.panel2}}>
              <div style={{width: (BAR * barOur * ease(t, l1 + 0.2, l1 + 0.8)) / max, height: 14, borderRadius: 7, background: ourK > 0.5 ? T.darkText : T.lime}} />
            </div>
            <div style={{width: 150, textAlign: 'right', position: 'relative'}}>
              <div style={{...strong(ourK > 0.5 ? 24 : 30, ourK > 0.5 ? T.oliveSoft : T.text), position: 'relative', display: 'inline-block'}}>
                {rupee(pricing.listPrice)}
                <div style={abs(-4, '52%' as unknown as number, {height: 3, width: `calc(${strikeK * 100}% + 8px)`, background: ourK > 0.5 ? T.darkText : T.text})} />
              </div>
              {ourK > 0.5 ? <div style={{...strong(36, T.darkText), ...popIn(t, tSirf + 0.3)}}>{rupee(pricing.ourPrice)}</div> : null}
            </div>
          </Card>
        </div>
      </div>
      {/* offer row */}
      <div style={{display: 'flex', gap: 16, marginTop: 22, alignItems: 'center'}}>
        <div style={popIn(t, tSirf + 0.5)}>
          <Pill size={26} on style={{fontWeight: 800}}>
            Your price · {rupee(pricing.ourPrice)} / year
          </Pill>
        </div>
        <div style={popIn(t, l2 + 0.2)}>
          <Pill size={26} style={{fontWeight: 800}}>
            2 numbers · {rupee(pricing.twoNumbersPrice)} / year
          </Pill>
        </div>
      </div>
      <div style={{...sub(18), marginTop: 22, lineHeight: 1.4, opacity: ease(t, 1.2, 1.8)}}>{pricing.disclaimer}</div>
      {/* discount stamp */}
      {t > tSirf + 0.4 ? (
        <div style={abs(720, 700, {whiteSpace: 'nowrap', transform: `rotate(-6deg) scale(${lerp(1.8, 1, Math.min(1, pop(t, tSirf + 0.4, 0.35)))})`, opacity: Math.min(1, (t - tSirf - 0.4) * 6), border: `5px solid ${T.lime}`, borderRadius: 14, padding: '6px 18px', ...strong(40, T.lime), letterSpacing: 3, background: T.base})}>
          {Math.round((1 - pricing.ourPrice / pricing.listPrice) * 100)}% OFF
        </div>
      ) : null}
    </div>
  );
};

// ============================ 7. WHY (2x2) ============================
const WHY_ICONS = ['shield', 'calendar', 'wrench', 'support'];
export const WhyVisual: React.FC<V> = ({t}) => {
  const hits = [wordAt('why', 0, 'official'), wordAt('why', 0, 'saal'), wordAt('why', 0, 'setup'), wordAt('why', 0, 'support')];
  const cur = hits.filter((h) => t >= h).length - 1;
  return (
    <div style={abs(60, 10, {width: 960})}>
      <div style={{...sub(24), marginBottom: 18, ...rise(t, 0.1)}}>One connected system, set up for {client.shopShort}</div>
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22}}>
        {whyCards.map((c, i) => {
          const on = i === cur;
          return (
            <div key={c.title} style={popIn(t, 0.15 + i * 0.12)}>
              <Card h={300} on={on ? 1 : 0} pad={30} style={{display: 'flex', flexDirection: 'column', justifyContent: 'space-between'}}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
                  <Icon name={WHY_ICONS[i]} size={64} color={on ? T.darkText : T.lime} w={1.6} />
                  <span style={strong(28, on ? T.oliveSoft : T.line)}>0{i + 1}</span>
                </div>
                <div>
                  <div style={strong(34, on ? T.darkText : T.text)}>{c.title}</div>
                  <div style={{...sub(22), color: on ? T.oliveSoft : T.muted, marginTop: 6}}>{c.body}</div>
                </div>
              </Card>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ============================ 8. CTA (dark end card) ============================
export const CtaVisual: React.FC<V> = ({t}) => {
  const l2 = lineAt('cta', 2);
  return (
    <div style={abs(60, 0, {width: 960})}>
      <div style={{...rise(t, 0.4)}}>
        <div style={{...strong(130, T.darkText), letterSpacing: -3}}>
          {brand.product}
          <span style={{color: T.oliveSoft}}>.</span>
        </div>
        <div style={{...sub(28), color: T.oliveSoft, marginTop: 6}}>WhatsApp automation for {client.shopShort} · by {brand.maker}</div>
      </div>
      <div style={{marginTop: 50, display: 'flex', flexDirection: 'column', gap: 18}}>
        <div style={{...rise(t, 1.0), display: 'flex', alignItems: 'center', gap: 18, padding: '24px 30px', borderRadius: 24, border: `2px solid rgba(239,235,223,0.25)`}}>
          <div style={{...strong(48, T.darkText)}}>{rupee(pricing.ourPrice)}</div>
          <div style={{...sub(24), color: T.oliveSoft}}>
            / year <span style={{textDecoration: 'line-through', marginLeft: 8}}>{rupee(pricing.listPrice)}</span>
          </div>
          <div style={{flex: 1}} />
          <div style={{...strong(24, T.darkText), padding: '10px 20px', borderRadius: 999, background: 'rgba(239,235,223,0.14)'}}>{offer.deadline}</div>
        </div>
      </div>
      <div style={{marginTop: 50, ...popIn(t, l2, 0.5)}}>
        <div style={{display: 'inline-flex', alignItems: 'center', gap: 20, padding: '24px 40px 24px 26px', borderRadius: 999, background: T.darkText, transform: `scale(${1 + 0.03 * Math.sin(Math.max(0, t - l2 - 0.5) * 6)})`}}>
          <div style={{width: 70, height: 70, borderRadius: 35, background: T.wa, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <svg width={42} height={42} viewBox="0 0 32 32">
              <path d="M16 5.5a10.4 10.4 0 0 0-9 15.6L5.6 26.4l5.4-1.4A10.4 10.4 0 1 0 16 5.5z" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinejoin="round" />
              <path d="M12.6 11.6c.3-.6.6-.6.9-.6h.6c.2 0 .4 0 .6.5l.8 1.9c.1.2.1.4 0 .6l-.5.7c-.1.2-.2.3 0 .6.6 1 1.6 2 2.7 2.6.3.2.5.1.6 0l.7-.8c.2-.2.4-.2.6-.1l1.9.9c.3.1.4.3.4.5 0 .6-.3 1.6-1.6 2-1.2.4-2.8 0-4.8-1.3-2.3-1.5-3.6-3.7-3.9-4.6-.3-1-.2-2.2.6-2.9z" fill="#fff" />
            </svg>
          </div>
          <div>
            <div style={sub(22)}>WhatsApp now</div>
            <div style={strong(50, T.dark)}>{brand.whatsapp}</div>
          </div>
        </div>
      </div>
      <div style={{...sub(26), color: T.oliveSoft, marginTop: 34, ...rise(t, l2 + 0.4)}}>
        {brand.website} · by {brand.maker}
      </div>
    </div>
  );
};
