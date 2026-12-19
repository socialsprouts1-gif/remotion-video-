import React from 'react';
import {content, fill} from '../content';
import {C, ease, FONT, pt} from '../theme';
import {Box, Bubble, Chip, Icon, Phone, Stage, useFilm, useLayout} from '../ui';

const D = content.demos;

// ---------------------------------------------------------------- 1. broadcast fans out to retailer phones
const Broadcast: React.FC<{lt: number}> = ({lt}) => {
  const send = 0.7;
  const count = Math.round(D.broadcastCount * pt(lt, send, send + 1.4, ease.inOut));
  const pressed = lt > send && lt < send + 0.15;
  const n = D.retailers.length;
  return (
    <>
      <div style={{position: 'absolute', left: 0, top: 190, width: 330, height: 360, borderRadius: 26, background: C.panel, border: `3px solid ${C.lime}`, padding: 22, boxSizing: 'border-box'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
          <div style={{width: 46, height: 46, borderRadius: 23, background: C.lime, color: C.ink, fontFamily: FONT, fontWeight: 800, fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{content.client.shop[0]}</div>
          <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 21, color: C.text}}>{content.client.shop}</div>
        </div>
        <div style={{marginTop: 18, background: C.bubbleOut, borderRadius: 14, padding: '12px 14px', fontFamily: FONT, fontWeight: 600, fontSize: 21, color: C.text, lineHeight: 1.3}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6}}>
            <Icon name="doc" size={22} color={C.lime} />
            <span style={{fontSize: 14, color: C.lime}}>PDF · 2 pages</span>
          </div>
          {D.broadcastMessage}
        </div>
        <div style={{marginTop: 18, height: 62, borderRadius: 31, background: C.lime, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, transform: `scale(${pressed ? 0.94 : 1})`}}>
          <Icon name="send" size={26} color={C.ink} />
          <span style={{fontFamily: FONT, fontWeight: 800, fontSize: 22, color: C.ink}}>Send to all</span>
        </div>
        <div style={{marginTop: 16, fontFamily: FONT, fontWeight: 600, fontSize: 19, color: C.muted, textAlign: 'center'}}>
          Sent to <span style={{color: C.lime, fontWeight: 800}}>{count}</span> retailers
        </div>
      </div>
      <svg width={900} height={740} style={{position: 'absolute', inset: 0}}>
        {D.retailers.map((_, i) => {
          const y = 40 + i * 118 + 45;
          const p = pt(lt, send + i * 0.12, send + i * 0.12 + 0.45, ease.out);
          const d = `M330 370 C 430 370, 450 ${y}, 545 ${y}`;
          return <path key={i} d={d} fill="none" stroke={C.lime} strokeWidth={3} strokeDasharray="320" strokeDashoffset={320 * (1 - p)} opacity={0.85} />;
        })}
      </svg>
      {D.retailers.map((r, i) => {
        const p = pt(lt, send + i * 0.12 + 0.35, send + i * 0.12 + 0.7, ease.back);
        return (
          <div key={i} style={{position: 'absolute', left: 550, top: 40 + i * 118, width: 350, height: 92, borderRadius: 20, background: C.panel, border: `2px solid ${p > 0.5 ? C.lime : C.line}`, display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px', boxSizing: 'border-box', transform: `scale(${0.94 + 0.06 * p})`}}>
            <div style={{width: 18, height: 34, borderRadius: 5, border: `2.5px solid ${p > 0.5 ? C.lime : C.muted}`, flexShrink: 0}} />
            <div style={{minWidth: 0, flex: 1}}>
              <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 19, color: C.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{r}</div>
              <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 15, color: p > 0.5 ? C.lime : C.muted}}>{p > 0.5 ? 'Price list received' : 'Waiting...'}</div>
            </div>
            <div style={{opacity: p}}>
              <Icon name="ticks" size={26} color={C.lime} />
            </div>
          </div>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- 2. chatbot 24x7
const Typing: React.FC<{lt: number}> = ({lt}) => (
  <div style={{display: 'flex', padding: '0 14px', marginBottom: 10}}>
    <div style={{background: C.bubbleIn, borderRadius: 16, padding: '14px 16px', display: 'flex', gap: 6}}>
      {[0, 1, 2].map((i) => (
        <div key={i} style={{width: 9, height: 9, borderRadius: 5, background: C.muted, opacity: 0.4 + 0.6 * Math.abs(Math.sin(lt * 7 + i))}} />
      ))}
    </div>
  </div>
);

const Chatbot: React.FC<{lt: number}> = ({lt}) => {
  const q = pt(lt, 0.15, 0.45, ease.back);
  const typing = lt > 0.55 && lt < 1.05;
  const a = pt(lt, 1.05, 1.4, ease.back);
  const btn = pt(lt, 1.5, 1.8, ease.back);
  return (
    <>
      <Phone w={440} h={740} name={D.retailers[1]} sub="customer" avatarColor={C.text} style={{left: 0, top: 0}}>
        <div style={{paddingTop: 16}}>
          <div style={{textAlign: 'center', marginBottom: 12}}>
            <Chip bg={C.panel2} color={C.muted} size={13}>{D.chatbotTime}</Chip>
          </div>
          <Bubble side="in" p={q} time={D.chatbotTime} size={20}>
            {D.chatbotQuestion}
          </Bubble>
          {typing && <div style={{display: 'flex', justifyContent: 'flex-end'}}><Typing lt={lt} /></div>}
          {a > 0 && (
            <Bubble side="out" p={a} time={D.chatbotTime} ticks maxW={300} size={18}>
              <div style={{width: 268, height: 170, borderRadius: 10, background: C.panel2, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 10}}>
                <div style={{width: 64, height: 124, borderRadius: 14, border: `4px solid ${C.text}`, background: '#141414', position: 'relative'}}>
                  <div style={{position: 'absolute', left: 6, top: 6, width: 18, height: 18, borderRadius: 9, border: `3px solid ${C.muted}`}} />
                  <div style={{position: 'absolute', left: 8, right: 8, bottom: 10, height: 50, borderRadius: 6, background: C.lime, opacity: 0.85}} />
                </div>
              </div>
              <div style={{fontWeight: 700}}>{D.chatbotProduct}</div>
              <div style={{fontWeight: 800, fontSize: 24, color: C.lime}}>{D.chatbotPrice}</div>
              <div style={{fontSize: 15, color: C.muted}}>In stock · Same-day dispatch</div>
            </Bubble>
          )}
          {btn > 0 && (
            <div style={{display: 'flex', justifyContent: 'flex-end', padding: '0 14px', opacity: btn, transform: `scale(${0.9 + 0.1 * btn})`, transformOrigin: '100% 0'}}>
              <div style={{width: 300, height: 50, borderRadius: 12, background: C.lime, color: C.ink, fontFamily: FONT, fontWeight: 800, fontSize: 19, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8}}>
                <Icon name="check" size={22} color={C.ink} stroke={3} />
                Order karein
              </div>
            </div>
          )}
        </div>
      </Phone>
      <div style={{position: 'absolute', left: 490, top: 150, width: 410}}>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 92, color: C.text, lineHeight: 1, opacity: pt(lt, 0.1, 0.5)}}>{D.chatbotTime}</div>
        <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 28, color: C.muted, marginTop: 10, opacity: pt(lt, 0.3, 0.7)}}>Shop closed. Bot still selling.</div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 14, marginTop: 34, alignItems: 'flex-start'}}>
          <div style={{opacity: pt(lt, 1.1, 1.4), transform: `translateY(${(1 - pt(lt, 1.1, 1.4)) * 14}px)`}}>
            <Chip size={22}><Icon name="bot" size={24} color={C.ink} />Replied in 2 sec</Chip>
          </div>
          <div style={{opacity: pt(lt, 1.4, 1.7), transform: `translateY(${(1 - pt(lt, 1.4, 1.7)) * 14}px)`}}>
            <Chip size={22} bg={C.panel2} color={C.text}><Icon name="clock" size={24} color={C.lime} />24 x 7</Chip>
          </div>
        </div>
      </div>
    </>
  );
};

// ---------------------------------------------------------------- 3. chat menu flows
const Menu: React.FC<{lt: number}> = ({lt}) => {
  const tapAt = 1.9;
  return (
    <Phone w={480} h={740} name={content.client.shop} sub="Business account" avatar={content.client.shop[0]} style={{left: 210, top: 0}}>
      <div style={{paddingTop: 16}}>
        <Bubble side="out" p={pt(lt, 0.1, 0.4, ease.back)} time="4:05 PM" ticks size={20}>
          Hi
        </Bubble>
        <Bubble side="in" p={pt(lt, 0.4, 0.7, ease.back)} time="4:05 PM" size={19} maxW={380}>
          Namaste! {content.client.shop} mein swagat hai. Kya chahiye?
        </Bubble>
        <div style={{padding: '0 14px'}}>
          {D.menu.map((m, i) => {
            const p = pt(lt, 0.8 + i * 0.12, 1.1 + i * 0.12, ease.out);
            const tapped = i === 1 && lt > tapAt;
            return (
              <div
                key={i}
                style={{
                  height: 62,
                  marginBottom: 9,
                  borderRadius: 14,
                  background: tapped ? C.lime : C.bubbleIn,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 10,
                  fontFamily: FONT,
                  fontWeight: 700,
                  fontSize: 21,
                  color: tapped ? C.ink : C.lime,
                  opacity: p,
                  transform: `translateY(${(1 - p) * 20}px) scale(${tapped && lt < tapAt + 0.15 ? 0.96 : 1})`,
                }}
              >
                {fill(m)}
              </div>
            );
          })}
        </div>
        {/* finger tap */}
        {lt > tapAt - 0.4 && lt < tapAt + 0.5 && (
          <div style={{position: 'absolute', left: 300, top: 270 + 71, width: 46, height: 46, borderRadius: 23, border: `3px solid ${C.text}`, opacity: 1 - pt(lt, tapAt + 0.1, tapAt + 0.5), transform: `scale(${1 + pt(lt, tapAt, tapAt + 0.5) * 0.8})`}} />
        )}
      </div>
    </Phone>
  );
};

// ---------------------------------------------------------------- 4. visit booking
const Booking: React.FC<{lt: number}> = ({lt}) => {
  const dayPick = 0.8;
  const slotPick = 1.4;
  const conf = pt(lt, 1.9, 2.25, ease.back);
  const pick = 26;
  const slots = ['10:00 AM', '11:00 AM', '4:00 PM', '6:00 PM'];
  return (
    <>
      <div style={{position: 'absolute', left: 0, top: 30, width: 520, height: 540, borderRadius: 26, background: C.panel, padding: 26, boxSizing: 'border-box', opacity: pt(lt, 0, 0.3), transform: `translateY(${(1 - pt(lt, 0, 0.4)) * 30}px)`}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18}}>
          <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 30, color: C.text}}>December</div>
          <Icon name="calendar" size={34} color={C.lime} />
        </div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8}}>
          {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
            <div key={i} style={{fontFamily: FONT, fontWeight: 600, fontSize: 16, color: C.muted, textAlign: 'center'}}>{d}</div>
          ))}
          {Array.from({length: 35}).map((_, i) => {
            const day = i; // Dec 1 2026 is a Tuesday → index 1
            const valid = day >= 1 && day <= 31;
            const on = valid && day === pick && lt > dayPick;
            return (
              <div key={i} style={{height: 54, borderRadius: 27, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: on ? 800 : 500, fontSize: 19, color: on ? C.ink : valid ? C.text : 'transparent', background: on ? C.lime : 'transparent', transform: `scale(${on ? 1 + 0.15 * (1 - pt(lt, dayPick, dayPick + 0.3)) : 1})`}}>
                {valid ? day : ''}
              </div>
            );
          })}
        </div>
      </div>
      <div style={{position: 'absolute', left: 560, top: 30, width: 340}}>
        <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 22, color: C.muted, marginBottom: 14, opacity: pt(lt, dayPick, dayPick + 0.3)}}>Pick a time</div>
        {slots.map((s, i) => {
          const p = pt(lt, dayPick + 0.1 + i * 0.08, dayPick + 0.4 + i * 0.08, ease.out);
          const on = i === 1 && lt > slotPick;
          return (
            <div key={i} style={{height: 92, marginBottom: 14, borderRadius: 20, border: `3px solid ${on ? C.lime : C.line}`, background: on ? C.lime : C.panel, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 700, fontSize: 28, color: on ? C.ink : C.text, opacity: p, transform: `translateX(${(1 - p) * 40}px)`}}>
              {s}
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 0, top: 610, width: 900, height: 110, borderRadius: 24, background: C.bubbleOut, border: `3px solid ${C.lime}`, display: 'flex', alignItems: 'center', gap: 18, padding: '0 26px', boxSizing: 'border-box', opacity: conf, transform: `translateY(${(1 - conf) * 30}px)`}}>
        <div style={{width: 58, height: 58, borderRadius: 29, background: C.lime, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
          <Icon name="check" size={34} color={C.ink} stroke={3} />
        </div>
        <div style={{fontFamily: FONT}}>
          <div style={{fontWeight: 800, fontSize: 28, color: C.text}}>Visit booked: {D.bookingSlot}</div>
          <div style={{fontWeight: 500, fontSize: 19, color: C.muted}}>Reminder goes out automatically</div>
        </div>
      </div>
    </>
  );
};

// ---------------------------------------------------------------- 5. auto follow-ups
const FollowUps: React.FC<{lt: number}> = ({lt}) => {
  const items = [
    {to: D.retailers[4], label: 'Payment reminder', msg: D.followRetailer, when: 'Auto-sent · 10:00 AM', at: 0.2},
    {to: D.tags[1].name, label: 'Enquiry follow-up', msg: D.followCustomer, when: 'Auto-sent · 6:30 PM', at: 1.0},
  ];
  return (
    <>
      <div style={{position: 'absolute', left: 34, top: 40, width: 4, height: 640, background: C.line, borderRadius: 2}}>
        <div style={{width: 4, height: 640 * pt(lt, 0.1, 2.2, ease.inOut), background: C.lime, borderRadius: 2}} />
      </div>
      {items.map((it, i) => {
        const p = pt(lt, it.at, it.at + 0.45, ease.out);
        return (
          <div key={i} style={{position: 'absolute', left: 0, top: 40 + i * 340, width: 900, opacity: p, transform: `translateX(${(1 - p) * 60}px)`}}>
            <div style={{position: 'absolute', left: 18, top: 24, width: 36, height: 36, borderRadius: 18, background: C.lime, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Icon name="clock" size={22} color={C.ink} />
            </div>
            <div style={{marginLeft: 90, borderRadius: 24, background: C.panel, padding: '22px 26px', boxSizing: 'border-box'}}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <Chip size={17}>{it.label}</Chip>
                <span style={{fontFamily: FONT, fontWeight: 600, fontSize: 17, color: C.muted}}>{it.when}</span>
              </div>
              <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 24, color: C.text, margin: '16px 0 10px'}}>To: {it.to}</div>
              <div style={{background: C.bubbleOut, borderRadius: 16, padding: '14px 18px', fontFamily: FONT, fontWeight: 600, fontSize: 26, color: C.text, lineHeight: 1.3, display: 'flex', alignItems: 'flex-end', gap: 10, justifyContent: 'space-between'}}>
                <span>{it.msg}</span>
                <Icon name="ticks" size={26} color={C.lime} />
              </div>
            </div>
          </div>
        );
      })}
    </>
  );
};

// ---------------------------------------------------------------- 6. contact tagging
const tagStyle = (tag: string): {bg: string; color: string; border: string} =>
  tag === 'Hot lead' ? {bg: C.lime, color: C.ink, border: C.lime} : tag === 'Retailer' ? {bg: C.limeDark, color: C.lime, border: C.lime} : {bg: C.panel2, color: C.text, border: C.muted};

const Tagging: React.FC<{lt: number}> = ({lt}) => {
  const filters = ['All', 'Retailer', 'Walk-in', 'Hot lead'];
  return (
    <>
      <div style={{position: 'absolute', left: 0, top: 20, display: 'flex', gap: 12, opacity: pt(lt, 0, 0.3)}}>
        {filters.map((f, i) => (
          <Chip key={f} size={20} bg={i === 0 ? C.text : C.panel} color={i === 0 ? C.ink : C.muted}>{f}</Chip>
        ))}
      </div>
      {D.tags.map((c, i) => {
        const row = pt(lt, 0.1 + i * 0.1, 0.4 + i * 0.1, ease.out);
        const tp = pt(lt, 0.5 + i * 0.35, 0.8 + i * 0.35, ease.back);
        const s = tagStyle(c.tag);
        return (
          <div key={i} style={{position: 'absolute', left: 0, top: 110 + i * 150, width: 900, height: 128, borderRadius: 24, background: C.panel, display: 'flex', alignItems: 'center', gap: 20, padding: '0 26px', boxSizing: 'border-box', opacity: row, transform: `translateY(${(1 - row) * 20}px)`}}>
            <div style={{width: 70, height: 70, borderRadius: 35, background: C.panel2, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Icon name="user" size={38} color={C.text} />
            </div>
            <div style={{flex: 1, fontFamily: FONT, fontWeight: 700, fontSize: 30, color: C.text}}>{c.name}</div>
            <div style={{opacity: Math.min(1, tp * 2), transform: `scale(${tp}) rotate(${(1 - tp) * -10}deg)`}}>
              <span style={{display: 'inline-flex', alignItems: 'center', gap: 8, fontFamily: FONT, fontWeight: 800, fontSize: 24, color: s.color, background: s.bg, border: `2.5px solid ${s.border}`, borderRadius: 30, padding: '8px 20px'}}>
                <Icon name={c.tag === 'Hot lead' ? 'bolt' : 'tag'} size={24} color={s.color} />
                {c.tag}
              </span>
            </div>
          </div>
        );
      })}
    </>
  );
};

const DEMOS = [Broadcast, Chatbot, Menu, Booking, FollowUps, Tagging];

// ---------------------------------------------------------------- scene 4
export const Benefits: React.FC = () => {
  const {t, Q} = useFilm();
  const L = useLayout();
  const S = Q.S.benefits;
  const starts = Q.benefitStarts;
  const idx = Math.max(0, starts.filter((s) => t >= s - 0.15).length - 1);
  const names = D.benefitNames;
  const cur = names[idx];
  const sw = pt(t, starts[idx] - 0.15, starts[idx] + 0.3, ease.out);
  const intro = pt(t, S.start + 0.2, S.start + 0.6);

  return (
    <>
      <Box r={L.title} style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: L.portrait ? 'center' : 'flex-start', textAlign: L.portrait ? 'center' : 'left', opacity: intro}}>
        <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 30, color: C.muted, letterSpacing: '0.06em', marginBottom: 14}}>{fill(content.screen.benefitsTitle).toUpperCase()}</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 18, marginBottom: 16}}>
          <Chip size={26}>{String(idx + 1).padStart(2, '0')} / {String(names.length).padStart(2, '0')}</Chip>
        </div>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 68, lineHeight: 1.08, color: C.text, opacity: sw, transform: `translateY(${(1 - sw) * 30}px)`}}>{cur}</div>
        <div style={{display: 'flex', gap: 8, marginTop: 22, width: L.portrait ? 520 : 600}}>
          {names.map((_, i) => (
            <div key={i} style={{flex: 1, height: 8, borderRadius: 4, background: C.panel2, overflow: 'hidden'}}>
              <div style={{height: 8, width: `${i < idx ? 100 : i === idx ? 100 * pt(t, starts[i], starts[i + 1] ?? S.end, (x) => x) : 0}%`, background: C.lime}} />
            </div>
          ))}
        </div>
      </Box>
      <Stage>
        {DEMOS.map((Demo, i) => {
          const a = starts[i];
          const b = starts[i + 1] ?? S.end + 1;
          if (t < a - 0.3 || t > b + 0.3) return null;
          const o = pt(t, a - 0.2, a + 0.15) * (1 - pt(t, b - 0.2, b + 0.05));
          const y = (1 - pt(t, a - 0.2, a + 0.3, ease.out)) * 40 - pt(t, b - 0.2, b + 0.1, ease.in) * 40;
          return (
            <div key={i} style={{position: 'absolute', inset: 0, opacity: o, transform: `translateY(${y}px)`}}>
              <Demo lt={t - a} />
            </div>
          );
        })}
      </Stage>
    </>
  );
};
