// Scene 4: "What NeuraChat does · 0N / 06". One demo per benefit, aligned to the VO.
import React from 'react';
import {benefits, client, menuButtons} from '../content';
import {abs, ease, F, lineAt, rupee} from '../lib';
import {Card, CheckDot, Icon, LinePhone, Msg, Pill, popIn, rise, T} from '../ui';

/** start time (scene-local s) of each benefit segment, aligned to the VO lines */
export const benefitStarts = () => {
  const l = [0, 1, 2, 3, 4].map((i) => lineAt('benefits', i));
  return [0.3, l[1], l[2], (l[2] + l[3]) / 2, l[3], l[4]];
};
export const benefitIndex = (t: number) => Math.max(0, benefitStarts().filter((s) => t >= s - 0.05).length - 1);

const strong = (s: number, color = T.text) => ({fontFamily: F, fontWeight: 800, fontSize: s, color, lineHeight: 1.15});
const sub = (s: number) => ({fontFamily: F, fontWeight: 500, fontSize: s, color: T.muted});

// a. broadcast
const Broadcast: React.FC<{t: number}> = ({t}) => {
  const n = 12;
  return (
    <>
      <Card x={300} y={30} w={480} pad={24} on={1} style={popIn(t, 0.05)}>
        <div style={{...sub(20), color: T.oliveSoft}}>Broadcast · All retailers</div>
        <div style={strong(34, T.darkText)}>Aaj ka Price List</div>
        <div style={{...sub(20), color: T.oliveSoft}}>+ New arrivals · Festival offer</div>
      </Card>
      <svg width={1080} height={700} style={{position: 'absolute', left: 0, top: 0}}>
        {Array.from({length: n}, (_, i) => {
          const col = i % 4;
          const row = Math.floor(i / 4);
          const x = 195 + col * 230;
          const y = 300 + row * 150;
          const k = ease(t, 0.35 + i * 0.05, 0.7 + i * 0.05);
          return <line key={i} x1={540} y1={200} x2={540 + (x - 540) * k} y2={200 + (y - 200) * k} stroke={T.lime} strokeWidth={2} strokeDasharray="6 8" opacity={0.6} />;
        })}
      </svg>
      {Array.from({length: n}, (_, i) => {
        const col = i % 4;
        const row = Math.floor(i / 4);
        const x = 195 + col * 230;
        const y = 300 + row * 150;
        const on = t > 0.7 + i * 0.05;
        return (
          <div key={i} style={abs(x - 95, y - 45, {width: 190, height: 90, borderRadius: 18, background: T.panel, border: `2px solid ${on ? T.lime : T.line}`, display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', boxSizing: 'border-box', ...popIn(t, 0.2 + i * 0.03)})}>
            <CheckDot size={36} on={on} />
            <span style={{...strong(20), fontWeight: 500}}>Retailer {i + 1}</span>
          </div>
        );
      })}
    </>
  );
};

// b. chatbot
const Chatbot: React.FC<{t: number}> = ({t}) => (
  <LinePhone x={290} y={0} w={500} h={740} title={client.shopShort} sub="Auto-reply · 24x7">
    <div style={{position: 'absolute', left: 22, right: 22, top: 22, display: 'flex', flexDirection: 'column', gap: 14}}>
      <div style={popIn(t, 0.1, 0.3)}>
        <Msg time="2:14 AM">Redmi Note 14 stock hai?</Msg>
      </div>
      {t > 0.5 && t < 0.9 ? <Msg out>typing…</Msg> : null}
      {t >= 0.9 ? (
        <div style={{alignSelf: 'flex-end', ...popIn(t, 0.9, 0.35)}}>
          <Msg out time="2:14 AM · auto" maxW={420}>
            <div style={{fontWeight: 800}}>Redmi Note 14 5G</div>
            <div>In stock ✓ · Dealer rate {rupee(16850)}</div>
            <div style={{marginTop: 10, padding: '8px 0', textAlign: 'center', borderRadius: 12, background: 'rgba(239,235,223,0.18)', fontWeight: 800}}>Order karein</div>
          </Msg>
        </div>
      ) : null}
    </div>
  </LinePhone>
);

// c. menu
const Menu: React.FC<{t: number}> = ({t}) => (
  <LinePhone x={290} y={0} w={500} h={740} title={client.shopShort} sub="Chat menu">
    <div style={{position: 'absolute', left: 22, right: 22, top: 22, display: 'flex', flexDirection: 'column', gap: 10}}>
      <div style={popIn(t, 0.05, 0.3)}>
        <Msg maxW={440}>Namaste! {client.shopShort} mein swagat hai. Kya chahiye?</Msg>
      </div>
      {menuButtons.map((b, i) => {
        const tap = i === 2 && t > 1.0;
        return (
          <div key={b} style={{...popIn(t, 0.2 + i * 0.08, 0.25), padding: '14px 0', borderRadius: 16, textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: 25, background: tap ? T.lime : T.panel, color: tap ? T.darkText : T.lime, border: `2px solid ${tap ? T.lime : T.line}`}}>
            {b}
          </div>
        );
      })}
    </div>
  </LinePhone>
);

// d. booking
const Booking: React.FC<{t: number}> = ({t}) => {
  const slots = ['10:00', '11:30', '1:00', '3:30', '5:00', '6:30'];
  const pick = t > 0.8;
  return (
    <Card x={190} y={20} w={700} pad={34} style={popIn(t, 0.05)}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
        <Icon name="calendar" size={52} color={T.lime} />
        <div>
          <div style={strong(32)}>Book a slot</div>
          <div style={sub(20)}>Shop visit · demo · repair</div>
        </div>
      </div>
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14, marginTop: 26}}>
        {slots.map((s, i) => {
          const on = pick && i === 3;
          return (
            <div key={s} style={{...popIn(t, 0.15 + i * 0.05, 0.25), padding: '18px 0', textAlign: 'center', borderRadius: 16, border: `2px solid ${on ? T.lime : T.line}`, background: on ? T.lime : T.panel2, ...strong(28, on ? T.darkText : T.text)}}>
              {s}
            </div>
          );
        })}
      </div>
      <div style={{marginTop: 24, display: 'flex', alignItems: 'center', gap: 14, opacity: ease(t, 1.0, 1.25)}}>
        <CheckDot size={44} />
        <div style={strong(26)}>Booked · Sat 3:30 PM · reminder set</div>
      </div>
    </Card>
  );
};

// e. reminders
const Reminders: React.FC<{t: number}> = ({t}) => {
  const rows = [
    {who: 'Sharma Telecom', what: `Payment due · ${rupee(42500)}`, icon: 'rupee'},
    {who: 'Gupta Mobiles', what: 'Follow-up · new stock', icon: 'repeat'},
    {who: 'Shree Ram Comm.', what: `Payment due · ${rupee(18200)}`, icon: 'rupee'},
  ];
  return (
    <div style={abs(110, 20, {width: 860, display: 'flex', flexDirection: 'column', gap: 18})}>
      {rows.map((r, i) => {
        const at = 0.1 + i * 0.3;
        const sent = t > at + 0.55;
        return (
          <div key={r.who} style={rise(t, at, 0.35)}>
            <Card pad={24} style={{display: 'flex', alignItems: 'center', gap: 20}}>
              <div style={{width: 72, height: 72, borderRadius: 20, background: T.panel2, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <Icon name={r.icon} size={42} color={T.lime} />
              </div>
              <div style={{flex: 1}}>
                <div style={strong(28)}>{r.who}</div>
                <div style={sub(22)}>{r.what}</div>
              </div>
              <Pill size={20} on={sent} style={{fontWeight: 800}}>
                {sent ? 'Sent ✓' : 'Scheduled'}
              </Pill>
            </Card>
          </div>
        );
      })}
      <div style={{...sub(22), textAlign: 'center', opacity: ease(t, 1.1, 1.4)}}>Automatic · no one has to remember</div>
    </div>
  );
};

// f. tags
const Tags: React.FC<{t: number}> = ({t}) => {
  const rows = [
    {who: 'Sharma Telecom', tags: ['Retailer', 'Delhi', 'iPhone']},
    {who: 'Gupta Mobiles', tags: ['Retailer', 'Redmi', 'VIP']},
    {who: 'Walk-in customer', tags: ['Repair', 'Follow-up']},
  ];
  return (
    <div style={abs(110, 20, {width: 860, display: 'flex', flexDirection: 'column', gap: 18})}>
      {rows.map((r, i) => (
        <div key={r.who} style={rise(t, 0.1 + i * 0.2, 0.35)}>
          <Card pad={24} style={{display: 'flex', alignItems: 'center', gap: 20}}>
            <div style={{width: 64, height: 64, borderRadius: 32, background: T.oliveSoft, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Icon name="user" size={36} color={T.lime} w={2} />
            </div>
            <div style={{flex: 1}}>
              <div style={strong(28)}>{r.who}</div>
              <div style={{display: 'flex', gap: 10, marginTop: 10}}>
                {r.tags.map((g, j) => (
                  <div key={g} style={popIn(t, 0.4 + i * 0.2 + j * 0.1, 0.25)}>
                    <Pill size={18} on={j === 0}>
                      <Icon name="tag" size={18} color={j === 0 ? T.darkText : T.lime} w={2.2} /> {g}
                    </Pill>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      ))}
      <div style={{...sub(22), textAlign: 'center', opacity: ease(t, 1.0, 1.3)}}>Right message, right person</div>
    </div>
  );
};

const DEMOS = [Broadcast, Chatbot, Menu, Booking, Reminders, Tags];
const ICONS = ['megaphone', 'bot', 'menu', 'calendar', 'repeat', 'tag'];

export const BenefitsVisual: React.FC<{t: number; dur: number}> = ({t, dur}) => {
  const starts = benefitStarts();
  const i = benefitIndex(t);
  const lt = t - starts[i];
  const end = i < 5 ? starts[i + 1] : dur;
  const out = ease(t, end - 0.2, end);
  const D = DEMOS[i];
  return (
    <>
      <div key={i} style={{position: 'absolute', inset: 0, opacity: 1 - out, transform: `translateX(${-out * 40}px)`}}>
        <D t={lt} />
      </div>
      {/* chip row */}
      <div style={abs(60, 760, {width: 960, display: 'flex', alignItems: 'center', gap: 14})}>
        <div key={`c${i}`} style={popIn(lt, 0.2)}>
          <Pill size={22} on style={{fontWeight: 800}}>
            <Icon name={ICONS[i]} size={24} color={T.darkText} w={2} /> {benefits[i].label}
          </Pill>
        </div>
        <div key={`d${i}`} style={popIn(lt, 0.3)}>
          <Pill size={22}>{benefits[i].note}</Pill>
        </div>
      </div>
      {/* progress segments */}
      <div style={abs(60, 845, {width: 960, display: 'flex', gap: 10})}>
        {benefits.map((b, j) => {
          const e = j < 5 ? starts[j + 1] : dur;
          const fill = j < i ? 1 : j > i ? 0 : Math.min(1, Math.max(0, (t - starts[j]) / (e - starts[j])));
          return (
            <div key={b.key} style={{flex: 1, height: 8, borderRadius: 4, background: T.line, overflow: 'hidden'}}>
              <div style={{width: `${fill * 100}%`, height: '100%', background: T.lime}} />
            </div>
          );
        })}
      </div>
    </>
  );
};
