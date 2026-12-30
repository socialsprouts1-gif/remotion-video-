import React from 'react';
import {C, E, ease, FONT, inr, lerp, pt, S, wordAt} from './lib';
import {project, Shot} from './shots';
import {Abs, Bubble, Card, Chip, count, Dot, Logo, Phone, PHONE_H, PHONE_W, Pop, Rise, Speech, Stamp, Tap, Typing, WaButtons} from './ui';

type P = {t: number; shot: Shot};

/* ---------------- 0 · hook: 200 chats at once ---------------- */
export const Hook: React.FC<P> = ({t, shot}) => {
  const lekin = wordAt(0, 'Lekin');
  const head = project(shot.cam, [2.8, 2.0, 0.55]);
  const asks = ['Price?', 'Slot hai?', 'Address?', 'Kal 5 baje free?', 'Bridal package?', 'Facial kitna?', 'Open ho abhi?', 'Hair spa?'];
  const ring = asks.map((_, i) => {
    const a = -2.6 + (i / asks.length) * 5.2;
    return {x: head.x + Math.cos(a) * (230 + (i % 2) * 70), y: head.y - 120 + Math.sin(a) * 260 - (i % 3) * 30};
  });
  const n = count(t, 0.3, lekin - 0.2, 200, 3);
  return (
    <>
      {asks.map((q, i) => (
        <Speech key={q} t={t} at={0.25 + i * 0.32} out={lekin - 0.25 + i * 0.02} x={Math.min(1050 - (q.length * 21 + 44) / 2, Math.max(30 + (q.length * 21 + 44) / 2, ring[i].x))} y={Math.max(330, ring[i].y)} text={q} tail={ring[i].x > head.x ? 'l' : 'r'} size={38} />
      ))}
      <Abs x={540} y={1430} center>
        <Pop t={t} at={0.15} out={lekin - 0.2}>
          <Chip bg="#fff" fg={C.ink} size={44}>
            <span style={{background: C.wa, color: '#fff', borderRadius: 99, padding: '2px 18px', fontWeight: 850}}>{n}</span> unread chats
          </Chip>
        </Pop>
      </Abs>
      <Abs x={540} y={300} center>
        <Pop t={t} at={lekin + 0.1}>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 26}}>
            <Card w={640} pad={30} style={{display: 'flex', justifyContent: 'center'}}>
              <Logo size={64} />
            </Card>
            <Pop t={t} at={lekin + 0.55}>
              <Chip bg={C.green} size={40}>✓✓ 200 replies · 2 sec</Chip>
            </Pop>
          </div>
        </Pop>
      </Abs>
    </>
  );
};

/* ---------------- 1 · Priya texts at 11 pm ---------------- */
export const NightText: React.FC<P> = ({t, shot}) => {
  const ph = project(shot.cam, [0.55, 1.15, -1.25]);
  const at = wordAt(1, 'haircut');
  return (
    <>
      <Abs x={540} y={230} center>
        <Rise t={t} at={S(1) + 0.3}>
          <Chip bg="#1E2547" size={46}>🌙 11:02 PM · salon band hai</Chip>
        </Rise>
      </Abs>
      <Abs x={ph.x + 30} y={ph.y - 60} style={{transform: 'translate(-50%,-100%)'}}>
        <Pop t={t} at={wordAt(1, 'WhatsApp') - 0.2} origin="50% 100%">
          <div style={{background: C.waOut, borderRadius: 30, borderBottomRightRadius: 6, padding: '22px 28px', fontFamily: FONT, fontSize: 40, fontWeight: 650, boxShadow: '0 16px 36px rgba(0,0,0,0.3)', whiteSpace: 'nowrap', color: C.ink}}>
            Hi! {t > at - 0.3 ? 'Haircut kitne ka hai? 💇‍♀️' : <span style={{opacity: 0.5}}>typing…</span>}
          </div>
        </Pop>
      </Abs>
    </>
  );
};

/* ---------------- 2+3 · instant reply, list, book in chat ---------------- */
const SERV = [
  ['💇‍♀️', 'Haircut & styling', 499],
  ['✨', 'Facial (glow)', 899],
  ['💆‍♀️', 'Hair spa', 1199],
  ['💅', 'Manicure', 599],
] as const;

export const BookingChat: React.FC<P> = ({t}) => {
  const t0 = S(2);
  const rise = pt(t, t0 - 0.1, t0 + 0.55, ease.out);
  const reply = wordAt(2, 'reply') - 0.1;
  const list = wordAt(2, 'Poori');
  const svc = [wordAt(2, 'Haircut'), wordAt(2, 'facial'), wordAt(2, 'spa'), wordAt(2, 'sab')];
  const ask = S(3) + 0.05;
  const date = wordAt(3, 'date');
  const slot = wordAt(3, 'slot');
  const conf = wordAt(3, 'confirm');
  const sat = t > date + 0.05;
  const five = t > slot + 0.05;
  const px = 540 - PHONE_W / 2;
  const py = lerp(1960, 300, rise);
  return (
    <>
      <Abs x={540} y={175} center>
        <Pop t={t} at={reply + 0.2} out={E(2) - 0.3}>
          <Chip bg={C.green} size={44}>⚡ Reply in 2 sec · 24×7</Chip>
        </Pop>
        <Pop t={t} at={wordAt(3, 'Na call')}>
          <div style={{display: 'flex', gap: 16}}>
            <Chip bg="#fff" fg={C.ink} size={40}>
              <s>📞 Call</s>
            </Chip>
            <Chip bg="#fff" fg={C.ink} size={40}>
              <s>⏳ Intezaar</s>
            </Chip>
          </div>
        </Pop>
      </Abs>
      <Abs x={px} y={py}>
        <Phone>
          <Bubble t={t} at={0} out>
            Hi! Haircut kitne ka hai? 💇‍♀️
          </Bubble>
          <Typing t={t} at={t0 + 0.1} until={reply} />
          <Bubble t={t} at={reply}>
            Namaste Priya! 👋 Ye rahi hamari services:
          </Bubble>
          {t > list && (
            <div style={{alignSelf: 'flex-start', width: 470}}>
              <Pop t={t} at={list} origin="0% 0%" from={0.7}>
                <div style={{background: '#fff', borderRadius: 26, padding: '14px 22px', boxShadow: '0 2px 3px rgba(0,0,0,0.08)'}}>
                  <div style={{fontSize: 23, fontWeight: 800, color: C.mute, padding: '6px 0 8px'}}>GLOW STUDIO · SERVICES</div>
                  {SERV.map(([ic, n, p], i) => {
                    const on = t > svc[i];
                    return (
                      <div key={n} style={{display: 'flex', alignItems: 'center', gap: 14, padding: '14px 4px', borderTop: '1px solid #eee', opacity: on ? 1 : 0.18, transform: `translateX(${on ? 0 : 20}px)`, background: i === 0 && on ? 'rgba(18,183,106,0.08)' : undefined, borderRadius: 12}}>
                        <span style={{fontSize: 34}}>{ic}</span>
                        <span style={{flex: 1, fontSize: 27, fontWeight: 700}}>{n}</span>
                        <span style={{fontSize: 27, fontWeight: 850, color: C.greenDeep}}>{inr(p)}</span>
                      </div>
                    );
                  })}
                </div>
              </Pop>
            </div>
          )}
          <WaButtons t={t} at={list + 0.6} labels={['📅 Book appointment', '💬 Talk to us']} active={t > ask - 0.3 ? 0 : -1} />
          <Bubble t={t} at={ask} w={470}>
            Kis din aana chahengi?
            <div style={{display: 'flex', gap: 10, marginTop: 14}}>
              {['Fri 3', 'Sat 4', 'Sun 5'].map((d, i) => (
                <div key={d} style={{flex: 1, textAlign: 'center', padding: '14px 0', borderRadius: 16, fontWeight: 800, fontSize: 25, background: i === 1 && sat ? C.green : '#F3F0EA', color: i === 1 && sat ? '#fff' : C.ink}}>
                  {d}
                </div>
              ))}
            </div>
          </Bubble>
          <Bubble t={t} at={date + 0.35} w={470}>
            Sat 4 Jan · free slots:
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginTop: 14}}>
              {['11:00', '1:30', '3:00', '5:00', '6:30', '7:30'].map((s, i) => (
                <div key={s} style={{textAlign: 'center', padding: '12px 0', borderRadius: 14, fontWeight: 800, fontSize: 24, background: i === 3 && five ? C.green : '#F3F0EA', color: i === 3 && five ? '#fff' : i === 2 ? '#bbb' : C.ink, textDecoration: i === 2 ? 'line-through' : undefined}}>
                  {s}
                </div>
              ))}
            </div>
          </Bubble>
          <Bubble t={t} at={conf} w={470}>
            <div style={{fontSize: 30, fontWeight: 850, color: C.greenDeep}}>✅ Booking confirmed!</div>
            <div style={{marginTop: 8, fontSize: 26, lineHeight: 1.5}}>
              💇‍♀️ Haircut & styling
              <br />📅 Sat 4 Jan · 5:00 PM
              <br />👩 Stylist: Neha
            </div>
          </Bubble>
        </Phone>
      </Abs>
      {/* taps (phone-relative coordinates) */}
      <Tap t={t} at={ask - 0.35} x={px + 256} y={py + 967} />
      <Tap t={t} at={date} x={px + 271} y={py + 1000} />
      <Tap t={t} at={slot} x={px + 124} y={py + 1003} />
    </>
  );
};

/* ---------------- 4 · lands in the salon calendar ---------------- */
const STYL = ['Neha', 'Rohan', 'Simran'];
export const Calendar: React.FC<P> = ({t}) => {
  const land = wordAt(4, 'booking');
  const name = wordAt(4, 'stylist');
  const rows = ['3 PM', '4 PM', '5 PM', '6 PM'];
  const blocks = [
    {c: 0, r: 0, h: 1, n: 'Anu · Facial', col: '#FDE7B0'},
    {c: 1, r: 1, h: 2, n: 'Kabir · Beard', col: '#D8E6FF'},
    {c: 2, r: 0, h: 1, n: 'Zoya · Nails', col: '#FAD4DD'},
    {c: 2, r: 3, h: 1, n: 'Meera · Spa', col: '#FDE7B0'},
  ];
  const drop = pt(t, land, land + 0.45, ease.back);
  return (
    <>
      <Abs x={540} y={560} center>
        <Rise t={t} at={S(4) + 0.15}>
          <Card w={920} pad={30}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18}}>
              <div style={{fontSize: 40, fontWeight: 850, letterSpacing: -1}}>📅 Sat, 4 Jan</div>
              <Chip bg={C.green} size={26}>
                <Dot c="#fff" s={12} /> Live
              </Chip>
            </div>
            <div style={{display: 'grid', gridTemplateColumns: '110px 1fr 1fr 1fr', gap: 10}}>
              <div />
              {STYL.map((s, i) => (
                <div key={s} style={{fontSize: 26, fontWeight: 800, textAlign: 'center', padding: '8px 0', borderRadius: 12, background: i === 0 && t > name ? 'rgba(18,183,106,0.15)' : '#F6F2EA', color: i === 0 && t > name ? C.greenDeep : C.inkSoft}}>
                  {s}
                </div>
              ))}
            </div>
            <div style={{position: 'relative', marginTop: 10}}>
              {rows.map((r) => (
                <div key={r} style={{height: 96, borderTop: '1px solid #EFE9DF', display: 'flex', alignItems: 'flex-start', paddingTop: 6, fontSize: 22, fontWeight: 700, color: C.mute}}>
                  {r}
                </div>
              ))}
              {blocks.map((b) => (
                <div key={b.n} style={{position: 'absolute', left: 120 + b.c * 263, top: b.r * 96 + 8, width: 250, height: b.h * 96 - 14, borderRadius: 16, background: b.col, padding: '12px 16px', boxSizing: 'border-box', fontSize: 23, fontWeight: 750}}>
                  {b.n}
                </div>
              ))}
              {drop > 0 && (
                <div
                  style={{
                    position: 'absolute',
                    left: 120,
                    top: 2 * 96 + 8 - (1 - drop) * 140,
                    width: 250,
                    height: 96 - 14,
                    borderRadius: 16,
                    background: C.green,
                    color: '#fff',
                    padding: '10px 16px',
                    boxSizing: 'border-box',
                    fontSize: 23,
                    fontWeight: 800,
                    opacity: Math.min(1, drop * 2),
                    boxShadow: `0 0 0 ${6 + 6 * Math.sin(t * 6)}px rgba(18,183,106,0.25)`,
                  }}
                >
                  Priya · Haircut
                  <div style={{fontSize: 19, opacity: 0.85}}>via WhatsApp 🤖</div>
                </div>
              )}
            </div>
          </Card>
        </Rise>
      </Abs>
      <Abs x={540} y={1140} center>
        <Pop t={t} at={land + 0.1}>
          <Chip bg="#fff" fg={C.ink} size={38}>🔔 New booking · 5:00 PM · Neha</Chip>
        </Pop>
      </Abs>
    </>
  );
};

/* ---------------- 5 · reminder, confirm, no-shows gone ---------------- */
export const Reminder: React.FC<P> = ({t}) => {
  const rem = S(5) + 0.35;
  const tap = wordAt(5, 'confirm');
  const ns = wordAt(5, 'No-show');
  const kh = wordAt(5, 'Khatam');
  const px = 540 - PHONE_W / 2;
  const rise = pt(t, S(5) + 0.6, S(5) + 1.2, ease.out);
  const py = lerp(1960, 330, rise) + lerp(0, 1500, pt(t, ns - 0.45, ns + 0.05, ease.in));
  return (
    <>
      <Abs x={540} y={200} center>
        <Rise t={t} at={rem}>
          <Chip bg={C.ink} size={42}>⏰ 1 din pehle · automatic</Chip>
        </Rise>
      </Abs>
      {rise > 0 && (
        <Abs x={px} y={py}>
          <Phone time="10:00">
            <Bubble t={t} at={0} time="Fri 10:00 AM" w={480}>
              <div style={{fontWeight: 850, fontSize: 28}}>⏰ Reminder</div>
              Hi Priya! Kal <b>5:00 PM</b> aapka <b>Haircut</b> appointment hai, Neha ke saath. 💇‍♀️
            </Bubble>
            <WaButtons t={t} at={0} labels={['✅ Confirm', '🔁 Reschedule']} active={t > tap ? 0 : -1} />
            <Bubble t={t} at={tap + 0.25} out time="10:01 AM">
              ✅ Confirm
            </Bubble>
            <Bubble t={t} at={tap + 0.8} time="10:01 AM">
              Done! Kal milte hain 😊
            </Bubble>
          </Phone>
        </Abs>
      )}
      <Tap t={t} at={tap} x={px + 256} y={py + 967} />
      <Abs x={540} y={820} center>
        <Pop t={t} at={ns - 0.1}>
          <div style={{position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <Card w={640} pad={30} style={{textAlign: 'center'}}>
              <div style={{fontSize: 30, fontWeight: 750, color: C.mute}}>No-shows this month</div>
              <div style={{fontSize: 110, fontWeight: 900, letterSpacing: -4, color: t > kh ? C.green : C.red}}>{t > kh ? 0 : count(t, ns, kh, 0, 18)}</div>
            </Card>
            <div style={{position: 'absolute', top: 40}}>
              <Stamp t={t} at={kh} text="KHATAM" color={C.red} size={96} />
            </div>
          </div>
        </Pop>
      </Abs>
    </>
  );
};

/* ---------------- 6 · tricky question → team inbox ---------------- */
export const Inbox: React.FC<P> = ({t}) => {
  const q = S(6) + 0.2;
  const hand = wordAt(6, 'Chat');
  const right = wordAt(6, 'sahi');
  const chats = [
    {n: 'Priya Sharma', m: 'Bridal mein mehendi add ho sakti hai?', tag: 'Bridal', on: true},
    {n: 'Ananya', m: 'Booked · Facial Sat 2 PM', tag: 'Bot ✓'},
    {n: 'Rahul K', m: 'Beard trim price?', tag: 'Bot ✓'},
    {n: 'Sana', m: 'Rescheduled to Sun', tag: 'Bot ✓'},
  ];
  return (
    <>
      <Abs x={540} y={330} center>
        <Pop t={t} at={q} out={hand + 0.1}>
          <div style={{display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start', width: 760}}>
            <div style={{alignSelf: 'flex-end', background: C.waOut, borderRadius: 28, borderTopRightRadius: 6, padding: '22px 28px', fontFamily: FONT, fontSize: 38, fontWeight: 650, boxShadow: '0 12px 30px rgba(0,0,0,0.2)'}}>Bridal package mein mehendi add ho sakti hai? 🤔</div>
            <Pop t={t} at={q + 0.9}>
              <div style={{background: '#fff', borderRadius: 28, borderTopLeftRadius: 6, padding: '22px 28px', fontFamily: FONT, fontSize: 36, fontWeight: 650, boxShadow: '0 12px 30px rgba(0,0,0,0.2)'}}>Main aapko team se connect karti hoon 🙋‍♀️</div>
            </Pop>
          </div>
        </Pop>
      </Abs>
      <Abs x={540} y={700} center>
        <Rise t={t} at={hand}>
          <Card w={940} pad={0} style={{overflow: 'hidden'}}>
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '26px 32px', background: '#16130F', color: '#fff'}}>
              <div style={{fontSize: 36, fontWeight: 850}}>💬 Team Inbox</div>
              <div style={{fontSize: 24, fontWeight: 700, opacity: 0.8}}>4 open · 3 by bot</div>
            </div>
            {chats.map((c, i) => (
              <div key={c.n} style={{display: 'flex', alignItems: 'center', gap: 20, padding: '22px 32px', borderTop: '1px solid #EFE9DF', background: c.on ? 'rgba(246,185,43,0.16)' : '#fff'}}>
                <div style={{width: 70, height: 70, borderRadius: 99, background: ['#F7A6B8', '#B8D8FF', '#C9F0D6', '#FDE7B0'][i], display: 'grid', placeItems: 'center', fontSize: 30, fontWeight: 850}}>{c.n[0]}</div>
                <div style={{flex: 1, minWidth: 0}}>
                  <div style={{fontSize: 30, fontWeight: 800}}>{c.n}</div>
                  <div style={{fontSize: 24, color: C.mute, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{c.m}</div>
                </div>
                {c.on ? (
                  t > right ? (
                    <Pop t={t} at={right}>
                      <Chip bg={C.green} size={26}>
                        👩 Assigned · Neha
                      </Chip>
                    </Pop>
                  ) : (
                    <Chip bg={C.sun} fg={C.ink} size={26}>
                      🙋 Needs human
                    </Chip>
                  )
                ) : (
                  <Chip bg="#F1EEE8" fg={C.inkSoft} size={24} style={{boxShadow: 'none'}}>
                    {c.tag}
                  </Chip>
                )}
              </div>
            ))}
          </Card>
        </Rise>
      </Abs>
    </>
  );
};

/* ---------------- 7 · pay by UPI in the chat ---------------- */
export const Payment: React.FC<P> = ({t}) => {
  const link = wordAt(7, 'payment');
  const upi = wordAt(7, 'UPI');
  const band = wordAt(7, 'bill');
  return (
    <Abs x={540} y={640} center>
      <Rise t={t} at={link - 0.2}>
        <div style={{position: 'relative'}}>
          <Card w={700} pad={36}>
            <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
              <div style={{width: 76, height: 76, borderRadius: 99, background: C.sun, display: 'grid', placeItems: 'center', fontWeight: 900, fontSize: 32}}>GS</div>
              <div>
                <div style={{fontSize: 32, fontWeight: 850}}>Glow Studio</div>
                <div style={{fontSize: 24, color: C.mute}}>Payment request</div>
              </div>
            </div>
            <div style={{marginTop: 26, fontSize: 28, color: C.inkSoft, display: 'flex', justifyContent: 'space-between'}}>
              <span>Haircut & styling · Neha</span>
              <span>{inr(499)}</span>
            </div>
            <div style={{marginTop: 10, fontSize: 84, fontWeight: 900, letterSpacing: -3}}>{inr(499)}</div>
            <div style={{display: 'flex', gap: 14, marginTop: 20}}>
              {['UPI', 'Card', 'Cash'].map((m, i) => (
                <div key={m} style={{flex: 1, textAlign: 'center', padding: '20px 0', borderRadius: 20, fontSize: 30, fontWeight: 850, background: i === 0 && t > upi ? C.green : '#F3F0EA', color: i === 0 && t > upi ? '#fff' : C.ink}}>
                  {m}
                </div>
              ))}
            </div>
            <div style={{marginTop: 18, padding: '22px 0', borderRadius: 22, textAlign: 'center', fontSize: 32, fontWeight: 850, background: t > band ? C.green : C.ink, color: '#fff'}}>{t > band ? '✓ Paid' : `Pay ${inr(499)}`}</div>
          </Card>
          <Tap t={t} at={upi} x={130} y={530} />
          <div style={{position: 'absolute', left: 140, top: 210}}>
            <Stamp t={t} at={band} text="PAID" color={C.green} size={130} rot={-10} />
          </div>
        </div>
      </Rise>
    </Abs>
  );
};

/* ---------------- 8 · festival campaign to every customer ---------------- */
const NAMES = ['Priya', 'Ananya', 'Riya', 'Sana', 'Meera', 'Zoya'];
export const Campaign: React.FC<P> = ({t}) => {
  const t0 = S(8);
  const click = wordAt(8, 'click');
  const naam = wordAt(8, 'naam');
  const padha = wordAt(8, 'padha');
  const book = wordAt(8, 'book');
  const live = wordAt(8, 'live');
  const ni = t < naam ? 0 : Math.floor((t - naam) * 3.2) % NAMES.length;
  const sent = t > click;
  return (
    <>
      <Abs x={540} y={130} center>
        <Rise t={t} at={t0 + 0.1}>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 76, letterSpacing: -3, color: C.ink, whiteSpace: 'nowrap'}}>Tyohaar aa raha hai? 🪔</div>
        </Rise>
      </Abs>
      <Abs x={540} y={sent ? lerp(640, 520, pt(t, padha - 0.5, padha)) : 640} center>
        <Rise t={t} at={t0 + 0.35}>
          <Card w={860} pad={32}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <div style={{fontSize: 34, fontWeight: 850}}>📣 Diwali Glow Offer</div>
              <Chip bg="#F3F0EA" fg={C.ink} size={24} style={{boxShadow: 'none'}}>
                👥 All customers · 1,240
              </Chip>
            </div>
            <div style={{marginTop: 22, background: C.waBg, borderRadius: 26, padding: 22}}>
              <div style={{background: '#fff', borderRadius: 22, overflow: 'hidden', width: 600}}>
                <div style={{height: 170, background: 'linear-gradient(135deg,#F6B92B,#E0603F)', display: 'grid', placeItems: 'center', fontSize: 64, fontWeight: 900, color: '#fff', letterSpacing: -2}}>20% OFF ✨</div>
                <div style={{padding: '18px 22px', fontSize: 28, lineHeight: 1.35}}>
                  Hi{' '}
                  <span style={{background: t > naam ? 'rgba(18,183,106,0.18)' : '#FFF1C9', color: C.greenDeep, fontWeight: 850, borderRadius: 8, padding: '0 8px'}}>{t > naam - 0.6 ? NAMES[ni] : '{{name}}'}</span>
                  ! Is Diwali har service par 20% off. Abhi book karo 👇
                </div>
                <div style={{borderTop: '1px solid #eee', padding: '16px 0', textAlign: 'center', fontSize: 27, fontWeight: 750, color: '#0A84C6'}}>📅 Book now</div>
              </div>
            </div>
            <div style={{marginTop: 22, padding: '22px 0', borderRadius: 22, textAlign: 'center', fontSize: 32, fontWeight: 850, background: sent ? C.green : C.ink, color: '#fff', transform: `scale(${t > click && t < click + 0.15 ? 0.95 : 1})`}}>
              {sent ? `✓ Sending… ${count(t, click, click + 1.6, 1240)}/1,240` : 'Send to 1,240 customers'}
            </div>
          </Card>
        </Rise>
      </Abs>
      <Tap t={t} at={click} x={540} y={1050} />
      <Abs x={540} y={1300} center>
        <Rise t={t} at={padha - 0.35}>
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, width: 880}}>
            {[
              ['Delivered', count(t, padha - 0.3, padha + 0.8, 1212), C.ink, padha - 0.3],
              ['Read', count(t, padha, padha + 1.0, 986), '#2E86DE', padha],
              ['Clicked', count(t, book - 0.4, book + 0.8, 312), C.sunDeep, book - 0.4],
              ['Booked', count(t, book, book + 1.2, 74), C.green, book],
            ].map(([l, v, col, at]) => (
              <Pop key={l as string} t={t} at={at as number}>
                <Card w={430} pad={26}>
                  <div style={{fontSize: 26, fontWeight: 750, color: C.mute}}>{l as string}</div>
                  <div style={{fontSize: 76, fontWeight: 900, letterSpacing: -3, color: col as string}}>{(v as number).toLocaleString('en-IN')}</div>
                </Card>
              </Pop>
            ))}
          </div>
        </Rise>
      </Abs>
      <Abs x={540} y={1110} center>
        <Pop t={t} at={live}>
          <Chip bg={C.green} size={34}>
            <Dot c="#fff" s={14} /> Live report
          </Chip>
        </Pop>
      </Abs>
    </>
  );
};

/* ---------------- 9 · owner at home, whole salon on a phone ---------------- */
export const Owner: React.FC<P> = ({t, shot}) => {
  const D = E(9) - S(9);
  const flip = S(9) + D * 0.5;
  const ph = project(shot.cam, [0.65, 1.15, -1.25]);
  if (t < flip) {
    return (
      <>
        <Abs x={540} y={210} center>
          <Rise t={t} at={S(9) + 0.2}>
            <Chip bg="#1E2547" size={44}>🏠 Ghar se · 9:40 PM</Chip>
          </Rise>
        </Abs>
        <Abs x={Math.min(760, ph.x + 200)} y={Math.max(520, ph.y - 360)} center>
          <Pop t={t} at={wordAt(9, 'aaj') - 0.4}>
            <Card w={520} pad={30}>
              <div style={{fontSize: 26, fontWeight: 750, color: C.mute}}>Aaj ki bookings</div>
              <div style={{fontSize: 110, fontWeight: 900, letterSpacing: -4}}>{count(t, wordAt(9, 'aaj') - 0.2, wordAt(9, 'aayin') + 0.3, 23)}</div>
              <div style={{display: 'flex', gap: 10, marginTop: 6}}>
                <Chip bg="rgba(18,183,106,0.14)" fg={C.greenDeep} size={24} style={{boxShadow: 'none'}}>
                  {inr(count(t, wordAt(9, 'aaj'), flip, 18450))} revenue
                </Chip>
              </div>
            </Card>
          </Pop>
        </Abs>
      </>
    );
  }
  const chips = [
    {x: 250, y: 560, txt: '💇 3 stylists busy', at: flip + 0.3},
    {x: 800, y: 700, txt: '📅 23 bookings aaj', at: flip + 0.55},
    {x: 300, y: 1260, txt: '🔔 Next: Priya · 5 PM', at: flip + 0.8},
    {x: 790, y: 1150, txt: `💰 ${inr(18450)}`, at: flip + 1.05},
  ];
  return (
    <>
      <Abs x={540} y={220} center>
        <Rise t={t} at={wordAt(9, 'Poora') - 0.1}>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 84, letterSpacing: -3, color: C.ink, textAlign: 'center', lineHeight: 1, whiteSpace: 'nowrap'}}>Poora salon.<br />Ek phone par.</div>
        </Rise>
      </Abs>
      {chips.map((c) => (
        <Abs key={c.txt} x={c.x} y={c.y} center>
          <Pop t={t} at={c.at}>
            <Chip bg="#fff" fg={C.ink} size={34}>{c.txt}</Chip>
          </Pop>
        </Abs>
      ))}
    </>
  );
};

/* ---------------- 10 · brand + feature stack ---------------- */
const FEATS = [
  ['🤖', 'AI chatbot', 'chatbot'],
  ['📅', 'Bookings', 'bookings'],
  ['⏰', 'Reminders', 'reminders'],
  ['📣', 'Campaigns', 'campaigns'],
  ['💬', 'Team inbox', 'inbox'],
] as const;
export const Brand: React.FC<{t: number}> = ({t}) => {
  const t0 = S(10);
  const code = wordAt(10, 'bina');
  return (
    <>
      <Abs x={540} y={300} center>
        <Pop t={t} at={t0 + 0.1}>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18}}>
            <Logo size={104} />
            <div style={{fontFamily: FONT, fontSize: 40, fontWeight: 700, color: C.inkSoft}}>WhatsApp, on autopilot.</div>
          </div>
        </Pop>
      </Abs>
      <Abs x={540} y={1000} center>
        <div style={{display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center'}}>
          {FEATS.map(([ic, l, w], i) => {
            const at = wordAt(10, w) - 0.15;
            const k = pt(t, at, at + 0.4, ease.back);
            if (k <= 0) return <div key={l} style={{height: 112}} />;
            return (
              <div key={l} style={{transform: `translateY(${(1 - k) * -120}px) rotate(${(1 - k) * (i % 2 ? 6 : -6)}deg)`, opacity: Math.min(1, k * 2)}}>
                <div style={{width: 700 - i * 0, height: 112, borderRadius: 30, background: i % 2 ? '#16130F' : '#fff', color: i % 2 ? '#fff' : C.ink, display: 'flex', alignItems: 'center', gap: 26, padding: '0 40px', boxSizing: 'border-box', fontFamily: FONT, fontSize: 48, fontWeight: 850, letterSpacing: -1.5, boxShadow: '0 16px 36px rgba(80,50,10,0.22)'}}>
                  <span style={{fontSize: 54}}>{ic}</span>
                  {l}
                  <span style={{marginLeft: 'auto', color: C.green, fontSize: 40}}>✓</span>
                </div>
              </div>
            );
          })}
        </div>
      </Abs>
      <Abs x={540} y={1395} center>
        <Pop t={t} at={code - 0.1}>
          <Stamp t={t} at={code} text="NO CODE" color={C.green} size={70} rot={-6} />
        </Pop>
      </Abs>
    </>
  );
};

/* ---------------- 11 · CTA ---------------- */
export const CTA: React.FC<{t: number}> = ({t}) => {
  const t0 = S(11);
  const tap = wordAt(11, 'aaj');
  const pin = wordAt(11, 'Link');
  return (
    <>
      <Abs x={540} y={330} center>
        <Pop t={t} at={t0}>
          <Logo size={86} />
        </Pop>
      </Abs>
      <Abs x={540} y={720} center>
        <Pop t={t} at={t0 + 0.2}>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 104, letterSpacing: -4, color: C.ink, textAlign: 'center', lineHeight: 1, whiteSpace: 'nowrap'}}>
            Demo book karo.
            <br />
            <span style={{color: C.greenDeep}}>Aaj hi.</span>
          </div>
        </Pop>
      </Abs>
      <Abs x={540} y={1020} center>
        <Pop t={t} at={t0 + 0.5}>
          <div style={{padding: '34px 80px', borderRadius: 999, background: t > tap ? C.green : C.ink, color: '#fff', fontFamily: FONT, fontSize: 52, fontWeight: 850, whiteSpace: 'nowrap', boxShadow: `0 20px 50px rgba(0,0,0,0.25), 0 0 0 ${10 + 8 * Math.sin(t * 5)}px rgba(18,183,106,0.25)`, transform: `scale(${t > tap && t < tap + 0.15 ? 0.94 : 1})`}}>
            {t > tap ? '✓ Demo booked' : '📅 Book free demo'}
          </div>
        </Pop>
      </Abs>
      <Tap t={t} at={tap} x={600} y={1030} />
      <Abs x={540} y={1300} center>
        <Rise t={t} at={pin - 0.1}>
          <Card w={820} pad={28}>
            <div style={{fontSize: 24, fontWeight: 750, color: C.mute}}>📌 Pinned comment</div>
            <div style={{display: 'flex', alignItems: 'center', gap: 18, marginTop: 14}}>
              <div style={{width: 64, height: 64, borderRadius: 99, background: C.ink, display: 'grid', placeItems: 'center', color: C.green, fontWeight: 900, fontSize: 26}}>NC</div>
              <div style={{fontSize: 30, fontWeight: 700}}>
                <b>neurachat</b> · Free demo yahan book karo 👉 <span style={{color: '#0A84C6'}}>link</span>
              </div>
            </div>
          </Card>
        </Rise>
      </Abs>
    </>
  );
};

export const sceneOverlay = (i: number, t: number, shot: Shot) => {
  switch (i) {
    case 0:
      return <Hook t={t} shot={shot} />;
    case 1:
      return <NightText t={t} shot={shot} />;
    case 2:
    case 3:
      return <BookingChat t={t} shot={shot} />;
    case 4:
      return <Calendar t={t} shot={shot} />;
    case 5:
      return <Reminder t={t} shot={shot} />;
    case 6:
      return <Inbox t={t} shot={shot} />;
    case 7:
      return <Payment t={t} shot={shot} />;
    case 8:
      return <Campaign t={t} shot={shot} />;
    case 9:
      return <Owner t={t} shot={shot} />;
    case 10:
      return <Brand t={t} />;
    default:
      return <CTA t={t} />;
  }
};
