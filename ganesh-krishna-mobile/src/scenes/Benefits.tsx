import React from 'react';
import {benefits, client, menuButtons, theme as T} from '../content';
import {abs, Bubble, ChatCol, Check, Chip, ease, F, lineAt, Phone, pop, slam} from '../lib';

type V = {t: number; dur: number};

// ---- a. broadcast fan-out ----
const Broadcast: React.FC<{t: number}> = ({t}) => {
  const n = 14;
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const a = Math.PI * (0.06 + (0.88 * i) / (n - 1));
        const x = 540 - Math.cos(a) * 420;
        const y = 760 - Math.sin(a) * 520;
        const at = 0.45 + i * 0.07;
        const k = ease(t, at, at + 0.35);
        const on = t > at + 0.35;
        return (
          <React.Fragment key={i}>
            <svg width={1080} height={900} style={{position: 'absolute', left: 0, top: 0}}>
              <line x1={540} y1={700} x2={540 + (x - 540) * k} y2={700 + (y - 700) * k} stroke={T.lime} strokeWidth={4} strokeDasharray="10 10" opacity={0.7} />
            </svg>
            <div style={abs(x - 34, y - 56, {width: 68, height: 112, borderRadius: 16, background: on ? T.lime : T.panel2, border: `4px solid ${on ? T.lime : '#3A3A3A'}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${on ? 1 + 0.15 * Math.max(0, 1 - (t - at - 0.35) * 4) : 1})`})}>
              {on ? <Check size={40} /> : null}
            </div>
          </React.Fragment>
        );
      })}
      <div style={abs(330, 590, {width: 420, padding: '22px 26px', borderRadius: 26, background: T.panel, border: `4px solid ${T.lime}`, boxSizing: 'border-box', transform: `scale(${pop(t, 0.05)})`})}>
        <div style={{fontFamily: F, fontWeight: 500, fontSize: 22, color: T.muted}}>Broadcast · All retailers</div>
        <div style={{fontFamily: F, fontWeight: 800, fontSize: 34, color: T.text}}>Aaj ka Price List</div>
        <div style={{fontFamily: F, fontWeight: 500, fontSize: 22, color: T.lime}}>+ New arrivals · Festival offer</div>
      </div>
    </>
  );
};

// ---- b. 24x7 chatbot ----
const PhoneArt: React.FC = () => (
  <div style={{height: 150, borderRadius: 14, background: '#2B3A2E', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10}}>
    <div style={{width: 64, height: 116, borderRadius: 12, background: '#111', border: `4px solid ${T.lime}`, boxSizing: 'border-box'}} />
    <div style={{width: 64, height: 116, borderRadius: 12, background: '#1C1C1C', border: '4px solid #555', boxSizing: 'border-box', marginLeft: -20, transform: 'rotate(10deg)'}} />
  </div>
);
const Chatbot: React.FC<{t: number}> = ({t}) => (
  <Phone x={250} y={64} w={580} h={780} title={client.shopShort} sub="Auto-reply · 24x7" avatar="KM">
    <ChatCol>
      <Bubble text="Redmi Note 14 stock hai?" time="2:14 AM" k={pop(t, 0.1, 0.3)} size={28} />
      {t > 0.5 && t < 0.95 ? <Bubble out text="typing…" k={1} size={26} time="2:14 AM" /> : null}
      {t >= 0.95 ? (
        <Bubble out text="" time="2:14 AM" ticks="#53BDEB" k={pop(t, 0.95, 0.35)} maxW={470} size={26}>
          <PhoneArt />
          <div style={{fontWeight: 800}}>Redmi Note 14 5G</div>
          <div style={{color: T.lime}}>In stock ✓ · Dealer rate: ₹16,850</div>
          <div style={{marginTop: 10, padding: '10px 0', textAlign: 'center', borderRadius: 12, background: 'rgba(255,255,255,0.08)', color: '#53BDEB', fontWeight: 800}}>Order karein</div>
        </Bubble>
      ) : null}
    </ChatCol>
  </Phone>
);

// ---- c. menu chat flow ----
const Menu: React.FC<{t: number}> = ({t}) => (
  <Phone x={250} y={64} w={580} h={780} title={client.shopShort} sub="Chat menu" avatar="KM">
    <ChatCol gap={10}>
      <Bubble out text={`Namaste! ${client.shopShort} mein swagat hai. Kya chahiye?`} k={pop(t, 0.05, 0.3)} size={26} maxW={460} />
      {menuButtons.map((b, i) => {
        const k = pop(t, 0.25 + i * 0.09, 0.25);
        const tap = i === 2 && t > 1.15;
        return (
          <div key={b} style={{alignSelf: 'flex-end', width: 460, transform: `scale(${k * (tap && t < 1.3 ? 0.95 : 1)})`, padding: '15px 0', borderRadius: 16, background: tap ? T.lime : T.bubbleOut, color: tap ? T.base : '#9EE8FF', textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: 27}}>
            {b}
          </div>
        );
      })}
    </ChatCol>
  </Phone>
);

// ---- d. booking ----
const Booking: React.FC<{t: number}> = ({t}) => {
  const slots = ['Kal 11:00', '12:30', '4:00'];
  const picked = t > 0.85;
  return (
    <Phone x={250} y={64} w={580} h={780} title={client.shopShort} sub="Booking" avatar="KM">
      <ChatCol>
        <Bubble text="Repair ke liye kab aa sakta hoon?" k={pop(t, 0.05, 0.3)} size={27} />
        {t > 0.3 ? (
          <Bubble out text="Slot chuniye:" k={pop(t, 0.3, 0.25)} size={27} maxW={470}>
            <div style={{display: 'flex', gap: 10, marginTop: 10}}>
              {slots.map((s, i) => (
                <div key={s} style={{padding: '10px 14px', borderRadius: 12, background: picked && i === 1 ? T.lime : 'rgba(255,255,255,0.1)', color: picked && i === 1 ? T.base : T.text, fontWeight: 800, fontSize: 23}}>
                  {s}
                </div>
              ))}
            </div>
          </Bubble>
        ) : null}
        {t > 1.05 ? (
          <div style={{alignSelf: 'center', transform: `scale(${pop(t, 1.05)})`, marginTop: 20, padding: '24px 30px', borderRadius: 24, background: T.panel, border: `4px solid ${T.lime}`, display: 'flex', alignItems: 'center', gap: 18}}>
            <div style={{width: 60, height: 60, borderRadius: 30, background: T.lime, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Check size={38} />
            </div>
            <div style={{fontFamily: F}}>
              <div style={{fontWeight: 800, fontSize: 30, color: T.text}}>Repair slot booked</div>
              <div style={{fontWeight: 500, fontSize: 24, color: T.muted}}>Kal · 12:30 · {client.shopShort}</div>
            </div>
          </div>
        ) : null}
      </ChatCol>
    </Phone>
  );
};

// ---- e. reminders & follow-ups ----
const Auto: React.FC = () => <span style={{marginLeft: 8, padding: '2px 10px', borderRadius: 8, background: T.lime, color: T.base, fontWeight: 800, fontSize: 18}}>AUTO</span>;
const Reminders: React.FC<{t: number}> = ({t}) => (
  <Phone x={250} y={64} w={580} h={780} title="Sharma Telecom" sub="Retailer" avatar="ST" avatarBg="#3A3A3A">
    <ChatCol>
      <Bubble out time="10:00" ticks="#53BDEB" k={pop(t, 0.1, 0.3)} size={26} maxW={480} text={<>Namaste Sharma ji, pichhle order ka payment pending hai. Aaj clear kar dijiye. <Auto /></>} />
      <Bubble text="Ji, aaj bhej deta hoon." k={pop(t, 0.8, 0.3)} size={26} time="10:06" />
      {t > 1.35 ? (
        <Bubble out time="10:30" ticks="#53BDEB" k={pop(t, 1.35, 0.3)} size={26} maxW={480} text={<>Follow-up: aapne iPhone 15 ka rate poocha tha, aaj stock aa gaya hai. <Auto /></>} />
      ) : null}
    </ChatCol>
  </Phone>
);

// ---- f. contact tagging ----
const Tags: React.FC<{t: number}> = ({t}) => {
  const rows = [
    {n: 'Sharma Telecom', tag: 'Retailer'},
    {n: 'Rohit (walk-in)', tag: 'Walk-in'},
    {n: 'Gupta Mobiles', tag: 'Retailer'},
    {n: 'Neha', tag: 'Hot lead'},
    {n: 'Shree Ram Comm.', tag: 'Retailer'},
  ];
  const filter = t > 1.5;
  return (
    <div style={abs(140, 70, {width: 800, borderRadius: 30, background: T.panel, padding: 28, boxSizing: 'border-box'})}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18}}>
        <div style={{fontFamily: F, fontWeight: 800, fontSize: 32, color: T.text}}>Contacts</div>
        <div style={{opacity: ease(t, 1.4, 1.6)}}>
          <Chip bg={T.lime} color={T.base} size={22}>
            Send to: Retailer
          </Chip>
        </div>
      </div>
      {rows.map((r, i) => {
        const k = pop(t, 0.3 + i * 0.15, 0.3);
        const sel = filter && r.tag === 'Retailer';
        const st = r.tag === 'Retailer' ? {bg: T.lime, c: T.base, b: undefined} : r.tag === 'Hot lead' ? {bg: 'transparent', c: T.lime, b: T.lime} : {bg: '#3A3A3A', c: T.text, b: undefined};
        return (
          <div key={r.n} style={{display: 'flex', alignItems: 'center', gap: 18, padding: '16px 18px', borderRadius: 18, marginBottom: 10, background: sel ? 'rgba(198,244,50,0.12)' : '#262626', border: `3px solid ${sel ? T.lime : 'transparent'}`, opacity: filter && !sel ? 0.4 : 1}}>
            <div style={{width: 58, height: 58, borderRadius: 29, background: '#3A3A3A', color: T.text, fontFamily: F, fontWeight: 800, fontSize: 24, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{r.n[0]}</div>
            <div style={{flex: 1, fontFamily: F, fontWeight: 800, fontSize: 29, color: T.text}}>{r.n}</div>
            <div style={{transform: `scale(${k})`}}>
              <Chip bg={st.bg} color={st.c} border={st.b} size={22}>
                {r.tag}
              </Chip>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const BenefitsVisual: React.FC<V> = ({t, dur}) => {
  // demo starts follow the voice-over: broadcast | chatbot | menu + booking | reminders | tags
  const l = [0, 1, 2, 3, 4].map((k) => lineAt('benefits', k));
  const starts = [0.3, l[1], l[2], (l[2] + l[3]) / 2, l[3], l[4]];
  let i = 0;
  for (let k = 0; k < starts.length; k++) if (t >= starts[k]) i = k;
  const lt = t - starts[i];
  const seg = (starts[i + 1] ?? dur) - starts[i];
  const b = benefits[i];
  const k = slam(lt, 0, 0.3);
  const out = ease(lt, seg - 0.2, seg);
  const demo = {broadcast: Broadcast, chatbot: Chatbot, menu: Menu, booking: Booking, reminders: Reminders, tags: Tags}[b.key];
  return (
    <>
      <div style={abs(0, -6, {width: 1080, display: 'flex', justifyContent: 'center', gap: 14, alignItems: 'center', transform: `translateY(${(1 - k) * -30}px)`, opacity: k})}>
        <Chip bg={T.lime} color={T.base} size={28}>
          {i + 1}/{benefits.length}
        </Chip>
        <Chip bg={T.panel} color={T.text} size={28}>
          {b.label}
        </Chip>
      </div>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 900, opacity: (i === benefits.length - 1 ? 1 : 1 - out) * Math.min(1, k * 1.5), transform: `translateX(${(1 - k) * 80 - out * 80}px)`}}>
        {React.createElement(demo, {t: lt})}
      </div>
      <div style={abs(0, 860, {width: 1080, textAlign: 'center', fontFamily: F, fontWeight: 500, fontSize: 26, color: T.lime, opacity: k})}>{b.note}</div>
    </>
  );
};
