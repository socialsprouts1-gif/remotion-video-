import React from 'react';
import {C, E, ease, FONT, inr, lerp, pt, S, wordAt} from './lib';
import {project, Shot} from './shots';
import {ownerHead, SHOPS} from './three/town';
import {Abs, Bubble, Card, Chip, count, Dot, Logo, Phone, PHONE_W, Pop, Rise, Speech, Stamp, Tap, Typing, WaButtons} from './ui';

type P = {t: number; shot: Shot};

/** the chat phone rising from the bottom of frame */
const usePhoneY = (t: number, at: number, top = 300) => lerp(1960, top, pt(t, at - 0.1, at + 0.55, ease.out));
const PX = 540 - PHONE_W / 2;

/* ---------------- 0 · every business, buried in chats ---------------- */
const ASKS = [
  ['Menu bhejo?'],
  ['Goa package?'],
  ['Fees kitni?'],
  ['Membership?'],
  ['M size hai?', 'COD hai?'],
  ['Slot free?'],
  ['Appointment?', 'Dr. kab hain?'],
  ['2BHK budget?', 'Site visit?'],
];
export const Hook: React.FC<P> = ({t, shot}) => {
  const nc = wordAt(0, 'Neura');
  const n = count(t, 0.3, nc - 0.3, 2480, 12);
  return (
    <>
      {SHOPS.map((_, i) => {
        const h = project(shot.cam, ownerHead(i));
        return (
          <React.Fragment key={i}>
            {ASKS[i].map((q, k) => {
              const w = q.length * 20 + 44;
              const x = Math.min(1050 - w / 2, Math.max(30 + w / 2, h.x + (k ? 90 : -70)));
              return <Speech key={q} t={t} at={0.35 + i * 0.28 + k * 1.9} out={nc - 0.3} x={x} y={h.y - 20 - k * 78} text={q} tail={k ? 'l' : 'r'} size={34} />;
            })}
            <Abs x={h.x} y={h.y - 40} style={{transform: 'translate(-50%,-100%)'}}>
              <Pop t={t} at={nc + 0.25 + i * 0.08}>
                <Chip bg={C.green} size={30}>✓✓ Replied</Chip>
              </Pop>
            </Abs>
          </React.Fragment>
        );
      })}
      <Abs x={540} y={1420} center>
        <Pop t={t} at={0.15} out={nc - 0.2}>
          <Chip bg="#fff" fg={C.ink} size={44}>
            <span style={{background: C.wa, color: '#fff', borderRadius: 99, padding: '2px 18px', fontWeight: 850}}>{n.toLocaleString('en-IN')}</span> unread chats
          </Chip>
        </Pop>
      </Abs>
      <Abs x={540} y={230} center>
        <Pop t={t} at={nc}>
          <Card w={640} pad={30} style={{display: 'flex', justifyContent: 'center'}}>
            <Logo size={64} />
          </Card>
        </Pop>
      </Abs>
    </>
  );
};

/* ---------------- 1 · boutique: size, photo, price, pay ---------------- */
/* ---------------- 3 · clinic: book + reminder ---------------- */
/* ---------------- 2 · real estate: qualify, site visit, follow-up ---------------- */
export const Realty: React.FC<P> = ({t}) => {
  const t0 = S(2);
  const ad = wordAt(2, 'Ad');
  const bud = wordAt(2, 'budget');
  const loc = wordAt(2, 'location');
  const kab = wordAt(2, 'kab');
  const hot = wordAt(2, 'Hot');
  const visit = wordAt(2, 'visit');
  const fu = wordAt(2, 'follow-up');
  return (
    <>
      <Abs x={540} y={180} center>
        <Rise t={t} at={t0 + 0.1}>
          <Chip bg="#8B5A3C" size={44}>🏠 Real estate</Chip>
        </Rise>
      </Abs>
      <Abs x={540} y={560} center>
        <Rise t={t} at={ad - 0.2}>
          <Card w={920} pad={30}>
            <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
              <div style={{width: 76, height: 76, borderRadius: 99, background: '#B8D8FF', display: 'grid', placeItems: 'center', fontSize: 34, fontWeight: 900}}>A</div>
              <div style={{flex: 1}}>
                <div style={{fontSize: 32, fontWeight: 850}}>Amit Shah</div>
                <div style={{fontSize: 24, color: C.mute}}>New lead · from Facebook ad</div>
              </div>
              {t > hot - 0.1 ? (
                <Pop t={t} at={hot - 0.1}>
                  <Chip bg={C.red} size={28}>🔥 Hot lead · 88</Chip>
                </Pop>
              ) : (
                <Chip bg="#F1EEE8" fg={C.inkSoft} size={26} style={{boxShadow: 'none'}}>🤖 Qualifying…</Chip>
              )}
            </div>
            <div style={{marginTop: 22, display: 'flex', flexDirection: 'column', gap: 12}}>
              {[
                ['💰 Budget?', '₹70–80 Lakh', bud],
                ['📍 Location?', 'Andheri West', loc],
                ['🗓️ Kab lena hai?', '3 mahine mein', kab],
              ].map(([a, b, at]) => (
                <Pop key={a as string} t={t} at={at as number} from={0.8}>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#F6F2EA', borderRadius: 18, padding: '16px 22px', fontSize: 28}}>
                    <span style={{fontWeight: 700, color: C.inkSoft}}>{a as string}</span>
                    <span style={{fontWeight: 850}}>{b as string}</span>
                  </div>
                </Pop>
              ))}
            </div>
          </Card>
        </Rise>
      </Abs>
      <Abs x={540} y={1010} center>
        <Pop t={t} at={visit - 0.1}>
          <Card w={920} pad={26} style={{display: 'flex', alignItems: 'center', gap: 20}}>
            <span style={{fontSize: 56}}>🏢</span>
            <div style={{flex: 1}}>
              <div style={{fontSize: 30, fontWeight: 850, color: C.greenDeep}}>✅ Site visit booked</div>
              <div style={{fontSize: 25, color: C.inkSoft}}>Skyline Residency · 3 BHK · Sat 11:00 AM</div>
            </div>
          </Card>
        </Pop>
      </Abs>
      <Abs x={540} y={1260} center>
        <Rise t={t} at={fu - 0.3}>
          <Card w={920} pad={26}>
            <div style={{fontSize: 28, fontWeight: 850, marginBottom: 14}}>🔁 Auto follow-ups</div>
            <div style={{display: 'flex', gap: 14}}>
              {[
                ['Day 1', 'Brochure', fu - 0.1],
                ['Day 3', 'Floor plan', fu + 0.3],
                ['Day 7', 'Price offer', fu + 0.7],
              ].map(([d, l, at], k) => {
                const on = t > (at as number);
                return (
                  <div key={d as string} style={{flex: 1, borderRadius: 18, padding: '14px 18px', background: on ? 'rgba(18,183,106,0.12)' : '#F6F2EA', border: `3px solid ${on ? C.green : 'transparent'}`}}>
                    <div style={{fontSize: 24, fontWeight: 850, color: on ? C.greenDeep : C.mute}}>{d as string} {on ? (k < 2 ? '✓' : '⏳') : ''}</div>
                    <div style={{fontSize: 24, fontWeight: 700}}>{l as string}</div>
                  </div>
                );
              })}
            </div>
          </Card>
        </Rise>
      </Abs>
    </>
  );
};

export const Boutique: React.FC<P> = ({t}) => {
  const t0 = S(3);
  const ask = wordAt(3, 'Customer');
  const rep = wordAt(3, 'Bot') - 0.1;
  const size = wordAt(3, 'size', 1);
  const price = wordAt(3, 'price');
  const pay = wordAt(3, 'payment');
  const py = usePhoneY(t, t0 + 0.2);
  return (
    <>
      <Abs x={540} y={180} center>
        <Rise t={t} at={t0 + 0.1}>
          <Chip bg="#D6457A" size={44}>👗 Kapde ki dukaan</Chip>
        </Rise>
      </Abs>
      <Abs x={PX} y={py}>
        <Phone name="Riwaaz Boutique" av="R" avBg="#D6457A" time="4:15">
          <Bubble t={t} at={ask} out time="4:15 PM">
            Ye kurti M size mein hai? 👗
          </Bubble>
          <Typing t={t} at={ask + 0.3} until={rep} />
          {t > rep && (
            <div style={{alignSelf: 'flex-start', width: 470}}>
              <Pop t={t} at={rep} origin="0% 100%" from={0.7}>
                <div style={{background: '#fff', borderRadius: 26, overflow: 'hidden', boxShadow: '0 2px 3px rgba(0,0,0,0.08)'}}>
                  <div style={{height: 300, background: 'linear-gradient(160deg,#FAD4DD,#D6457A)', display: 'grid', placeItems: 'center', fontSize: 170}}>👗</div>
                  <div style={{padding: '16px 22px 18px'}}>
                    <div style={{fontSize: 29, fontWeight: 850}}>Cotton Anarkali Kurti</div>
                    <div style={{display: 'flex', gap: 10, marginTop: 12}}>
                      {['S', 'M', 'L', 'XL'].map((z) => (
                        <div key={z} style={{width: 66, textAlign: 'center', padding: '10px 0', borderRadius: 14, fontWeight: 850, fontSize: 24, background: z === 'M' && t > size ? C.green : '#F3F0EA', color: z === 'M' && t > size ? '#fff' : C.ink}}>
                          {z}
                        </div>
                      ))}
                    </div>
                    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, opacity: t > price ? 1 : 0.2}}>
                      <span style={{fontSize: 38, fontWeight: 900}}>{inr(1299)}</span>
                      <span style={{fontSize: 22, fontWeight: 800, color: C.greenDeep}}>● In stock · M</span>
                    </div>
                  </div>
                </div>
              </Pop>
            </div>
          )}
          <Bubble t={t} at={pay} w={470} time="4:15 PM">
            <div style={{fontWeight: 850}}>💳 Payment link</div>
            <div style={{marginTop: 10, padding: '16px 0', borderRadius: 16, textAlign: 'center', background: C.green, color: '#fff', fontWeight: 850}}>Pay {inr(1299)} · UPI</div>
          </Bubble>
        </Phone>
      </Abs>
    </>
  );
};

export const Clinic: React.FC<P> = ({t}) => {
  const t0 = S(1);
  const book = wordAt(1, 'book');
  const rem = wordAt(1, 'reminder');
  const kh = wordAt(1, 'Khatam');
  const ns = wordAt(1, 'No-show');
  const py = usePhoneY(t, t0 + 0.2) + lerp(0, 1500, pt(t, ns - 0.45, ns + 0.05, ease.in));
  return (
    <>
      <Abs x={540} y={180} center>
        <Rise t={t} at={t0 + 0.1}>
          <Chip bg={C.greenDeep} size={44}>🩺 Clinic · Doctor</Chip>
        </Rise>
      </Abs>
      <Abs x={PX} y={py}>
        <Phone name="Care Clinic" av="CC" avBg={C.green} time="9:05">
          <Bubble t={t} at={t0 + 0.4} w={470} time="9:05 AM">
            Dr. Mehta ke free slots, Mon 6 Jan:
            <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10, marginTop: 14}}>
              {['9:30', '10:30', '12:00'].map((s, k) => (
                <div key={s} style={{textAlign: 'center', padding: '12px 0', borderRadius: 14, fontWeight: 800, fontSize: 24, background: k === 1 && t > book ? C.green : '#F3F0EA', color: k === 1 && t > book ? '#fff' : C.ink}}>
                  {s}
                </div>
              ))}
            </div>
          </Bubble>
          <Bubble t={t} at={book + 0.35} w={470} time="9:05 AM">
            <div style={{fontSize: 29, fontWeight: 850, color: C.greenDeep}}>✅ Appointment booked</div>
            <div style={{fontSize: 25, lineHeight: 1.5, marginTop: 6}}>👨‍⚕️ Dr. Mehta · Mon 10:30 AM</div>
          </Bubble>
          <Bubble t={t} at={rem} w={470} time="Sun 10:30 AM">
            <div style={{fontWeight: 850}}>⏰ Reminder</div>
            Kal 10:30 AM aapka appointment hai.
          </Bubble>
          <WaButtons t={t} at={rem + 0.15} labels={['✅ Confirm', '🔁 Reschedule']} active={t > rem + 0.9 ? 0 : -1} />
        </Phone>
      </Abs>
      <Tap t={t} at={book} x={PX + 290} y={py + 1000 - 150} />
      <Abs x={540} y={820} center>
        <Pop t={t} at={ns - 0.1}>
          <div style={{position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <Card w={640} pad={30} style={{textAlign: 'center'}}>
              <div style={{fontSize: 30, fontWeight: 750, color: C.mute}}>No-shows this month</div>
              <div style={{fontSize: 110, fontWeight: 900, letterSpacing: -4, color: t > kh ? C.green : C.red}}>{t > kh ? 0 : 14}</div>
            </Card>
            <div style={{position: 'absolute', top: 40}}>
              <Stamp t={t} at={kh} text="KHATAM" color={C.red} size={96} />
            </div>
          </div>
        </Pop>
      </Abs>
      <Tap t={t} at={rem + 0.9} x={PX + 256} y={py + 967} />
    </>
  );
};

/* ---------------- 4 · many more businesses ---------------- */
const MORE = [
  {w: 'Coaching', ic: '🎓', n: 'Coaching', c: '#2E86DE', l: 'Admission inquiry', r: '✅ Demo class booked', x: -1},
  {w: 'salon', ic: '💇', n: 'Salon', c: '#F2B42A', l: 'Haircut kal 5 baje?', r: '✅ Slot booked · 5 PM', x: 1},
  {w: 'gym', ic: '🏋️', n: 'Gym', c: '#5B4BC4', l: 'Membership 3 din mein khatam', r: '🔁 Renew ₹1,499 · Paid', x: -1},
  {w: 'travel', ic: '✈️', n: 'Travel agency', c: '#0EA5C6', l: 'Goa package?', r: '📄 Brochure · ₹12,999', x: 1},
];
export const More: React.FC<{t: number}> = ({t}) => {
  const jawab = wordAt(4, 'Har');
  return (
    <>
      {MORE.map((m, i) => {
        const at = wordAt(4, m.w) - 0.1;
        const done = wordAt(4, ['Admission', 'booking', 'membership', 'tour'][i]);
        return (
          <Abs key={m.n} x={540 + m.x * 40} y={330 + i * 270} center>
            <Pop t={t} at={at} origin={m.x < 0 ? '0% 50%' : '100% 50%'}>
              <div style={{transform: `rotate(${m.x * 1.5}deg)`}}>
                <Card w={880} pad={26} style={{display: 'flex', alignItems: 'center', gap: 22}}>
                  <span style={{width: 96, height: 96, borderRadius: 28, background: m.c, display: 'grid', placeItems: 'center', fontSize: 54}}>{m.ic}</span>
                  <div style={{flex: 1, minWidth: 0}}>
                    <div style={{fontSize: 34, fontWeight: 900, letterSpacing: -1}}>{m.n}</div>
                    <div style={{fontSize: 25, color: C.mute, whiteSpace: 'nowrap'}}>💬 {m.l}</div>
                  </div>
                  {t > done ? (
                    <Pop t={t} at={done}>
                      <Chip bg={C.green} size={24}>{m.r}</Chip>
                    </Pop>
                  ) : (
                    <Chip bg="#F1EEE8" fg={C.mute} size={24} style={{boxShadow: 'none'}}>🤖 replying…</Chip>
                  )}
                </Card>
              </div>
            </Pop>
          </Abs>
        );
      })}
      <Abs x={540} y={1430} center>
        <Pop t={t} at={jawab - 0.1}>
          <Chip bg={C.ink} size={44}>
            …aur har business 🚀
          </Chip>
        </Pop>
      </Abs>
    </>
  );
};

/* ---------------- 5 · team inbox across businesses ---------------- */
export const Inbox: React.FC<P> = ({t}) => {
  const q = S(5) + 0.2;
  const hand = wordAt(5, 'Chat');
  const right = wordAt(5, 'sahi');
  const chats = [
    {n: 'Priya · Glow Studio', m: 'Bridal package customize ho sakta hai?', on: true, c: '#F7A6B8'},
    {n: 'Ananya · Riwaaz', m: 'Paid ₹1,299 · order confirmed', c: '#FAD4DD'},
    {n: 'Amit · Skyline Homes', m: 'Site visit Sat 11 AM booked', c: '#FDE7B0'},
    {n: 'Sana · Care Clinic', m: 'Appointment confirmed', c: '#C9F0D6'},
  ];
  return (
    <>
      <Abs x={540} y={330} center>
        <Pop t={t} at={q} out={hand + 0.1}>
          <div style={{display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start', width: 780}}>
            <div style={{alignSelf: 'flex-end', background: C.waOut, borderRadius: 28, borderTopRightRadius: 6, padding: '22px 28px', fontFamily: FONT, fontSize: 38, fontWeight: 650, boxShadow: '0 12px 30px rgba(0,0,0,0.2)'}}>Bridal package customize ho sakta hai? 🤔</div>
            <Pop t={t} at={q + 0.9}>
              <div style={{background: '#fff', borderRadius: 28, borderTopLeftRadius: 6, padding: '22px 28px', fontFamily: FONT, fontSize: 36, fontWeight: 650, boxShadow: '0 12px 30px rgba(0,0,0,0.2)'}}>Main aapko team se connect karti hoon 🙋‍♀️</div>
            </Pop>
          </div>
        </Pop>
      </Abs>
      <Abs x={540} y={720} center>
        <Rise t={t} at={hand}>
          <Card w={960} pad={0} style={{overflow: 'hidden'}}>
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '26px 32px', background: '#16130F', color: '#fff'}}>
              <div style={{fontSize: 36, fontWeight: 850}}>💬 Team Inbox</div>
              <div style={{fontSize: 24, fontWeight: 700, opacity: 0.8}}>1 needs you · 3 by bot</div>
            </div>
            {chats.map((c) => (
              <div key={c.n} style={{display: 'flex', alignItems: 'center', gap: 20, padding: '22px 32px', borderTop: '1px solid #EFE9DF', background: c.on ? 'rgba(246,185,43,0.16)' : '#fff'}}>
                <div style={{width: 70, height: 70, borderRadius: 99, background: c.c, display: 'grid', placeItems: 'center', fontSize: 30, fontWeight: 850}}>{c.n[0]}</div>
                <div style={{flex: 1, minWidth: 0}}>
                  <div style={{fontSize: 29, fontWeight: 800}}>{c.n}</div>
                  <div style={{fontSize: 24, color: C.mute, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{c.m}</div>
                </div>
                {c.on ? (
                  t > right ? (
                    <Pop t={t} at={right}>
                      <Chip bg={C.green} size={26}>👩 Assigned · Neha</Chip>
                    </Pop>
                  ) : (
                    <Chip bg={C.sun} fg={C.ink} size={26}>🙋 Needs human</Chip>
                  )
                ) : (
                  <Chip bg="#F1EEE8" fg={C.inkSoft} size={24} style={{boxShadow: 'none'}}>Bot ✓</Chip>
                )}
              </div>
            ))}
          </Card>
        </Rise>
      </Abs>
    </>
  );
};

/* ---------------- 6 · campaign to thousands ---------------- */
const NAMES = ['Priya', 'Rahul', 'Ananya', 'Kabir', 'Sana', 'Meera'];
export const Campaign: React.FC<P> = ({t}) => {
  const t0 = S(6);
  const click = wordAt(6, 'click');
  const naam = wordAt(6, 'naam');
  const padha = wordAt(6, 'padha');
  const bought = wordAt(6, 'kharida');
  const live = wordAt(6, 'live');
  const ni = t < naam ? 0 : Math.floor((t - naam) * 3.2) % NAMES.length;
  const sent = t > click;
  return (
    <>
      <Abs x={540} y={130} center>
        <Rise t={t} at={t0 + 0.1}>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 80, letterSpacing: -3, color: C.ink, whiteSpace: 'nowrap'}}>Offer bhejna hai? 🎉</div>
        </Rise>
      </Abs>
      <Abs x={540} y={sent ? lerp(640, 520, pt(t, padha - 0.5, padha)) : 640} center>
        <Rise t={t} at={t0 + 0.35}>
          <Card w={860} pad={32}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
              <div style={{fontSize: 34, fontWeight: 850}}>📣 New Year Sale</div>
              <Chip bg="#F3F0EA" fg={C.ink} size={24} style={{boxShadow: 'none'}}>👥 All customers · 5,400</Chip>
            </div>
            <div style={{marginTop: 22, background: C.waBg, borderRadius: 26, padding: 22}}>
              <div style={{background: '#fff', borderRadius: 22, overflow: 'hidden', width: 600}}>
                <div style={{height: 170, background: 'linear-gradient(135deg,#12B76A,#0B8F52)', display: 'grid', placeItems: 'center', fontSize: 64, fontWeight: 900, color: '#fff', letterSpacing: -2}}>30% OFF 🎉</div>
                <div style={{padding: '18px 22px', fontSize: 28, lineHeight: 1.35}}>
                  Hi{' '}
                  <span style={{background: t > naam ? 'rgba(18,183,106,0.18)' : '#FFF1C9', color: C.greenDeep, fontWeight: 850, borderRadius: 8, padding: '0 8px'}}>{t > naam - 0.6 ? NAMES[ni] : '{{name}}'}</span>
                  ! New Year sale shuru. Sirf 3 din 👇
                </div>
                <div style={{borderTop: '1px solid #eee', padding: '16px 0', textAlign: 'center', fontSize: 27, fontWeight: 750, color: '#0A84C6'}}>🛍️ Shop now</div>
              </div>
            </div>
            <div style={{marginTop: 22, padding: '22px 0', borderRadius: 22, textAlign: 'center', fontSize: 32, fontWeight: 850, background: sent ? C.green : C.ink, color: '#fff', transform: `scale(${t > click && t < click + 0.15 ? 0.95 : 1})`}}>
              {sent ? `✓ Sending… ${count(t, click, click + 1.6, 5400).toLocaleString('en-IN')}/5,400` : 'Send to 5,400 customers'}
            </div>
          </Card>
        </Rise>
      </Abs>
      <Tap t={t} at={click} x={540} y={1050} />
      <Abs x={540} y={1300} center>
        <Rise t={t} at={padha - 0.35}>
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, width: 880}}>
            {[
              ['Delivered', count(t, padha - 0.3, padha + 0.8, 5312), C.ink, padha - 0.3],
              ['Read', count(t, padha, padha + 1.0, 4480), '#2E86DE', padha],
              ['Clicked', count(t, bought - 0.4, bought + 0.8, 1260), C.sunDeep, bought - 0.4],
              ['Purchased', count(t, bought, bought + 1.2, 342), C.green, bought],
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

/* ---------------- 7 · integrations ---------------- */
const TOOLS = [
  {n: 'Shopify', c: '#95BF47', ic: '🛍️', w: 'Shopify', x: 250, y: 560},
  {n: 'Google Sheets', c: '#0F9D58', ic: '📊', w: 'Sheets', x: 830, y: 560},
  {n: 'Zapier', c: '#FF4A00', ic: '⚡', w: 'Zapier', x: 220, y: 1200},
  {n: 'n8n', c: '#EA4B71', ic: '🔗', w: 'connect', x: 860, y: 1200},
  {n: 'Webhooks', c: '#5B5B63', ic: '🪝', w: 'connect', x: 540, y: 1380},
  {n: 'Your CRM', c: '#2E86DE', ic: '👥', w: 'already', x: 540, y: 420},
];
export const Integrations: React.FC<{t: number}> = ({t}) => {
  const cx = 540, cy = 880;
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {TOOLS.map((o) => {
          const at = wordAt(7, o.w) + (o.w === 'connect' ? (o.n === 'Webhooks' ? 0.3 : 0) : 0);
          const k = pt(t, at, at + 0.5, ease.out);
          if (k <= 0) return null;
          const x2 = lerp(cx, o.x, k), y2 = lerp(cy, o.y, k);
          const f = ((t * 0.9) % 1);
          return (
            <g key={o.n}>
              <line x1={cx} y1={cy} x2={x2} y2={y2} stroke={C.ink} strokeOpacity={0.35} strokeWidth={6} strokeDasharray="4 16" strokeLinecap="round" />
              {k >= 1 && <circle cx={lerp(o.x, cx, f)} cy={lerp(o.y, cy, f)} r={11} fill={C.green} />}
            </g>
          );
        })}
      </svg>
      <Abs x={cx} y={cy} center>
        <Pop t={t} at={S(7)}>
          <Card w={380} pad={34} style={{display: 'flex', justifyContent: 'center', borderRadius: 60}}>
            <Logo size={52} />
          </Card>
        </Pop>
      </Abs>
      {TOOLS.map((o) => {
        const at = wordAt(7, o.w) + (o.n === 'Webhooks' ? 0.3 : 0) + 0.25;
        return (
          <Abs key={o.n} x={o.x} y={o.y} center>
            <Pop t={t} at={at}>
              <Chip bg="#fff" fg={C.ink} size={38}>
                <span style={{width: 56, height: 56, borderRadius: 16, background: o.c, display: 'grid', placeItems: 'center', fontSize: 30}}>{o.ic}</span>
                {o.n}
              </Chip>
            </Pop>
          </Abs>
        );
      })}
      <Abs x={540} y={200} center>
        <Rise t={t} at={wordAt(7, 'connect') + 0.3}>
          <Chip bg={C.green} size={44}>🔌 Sab connect</Chip>
        </Rise>
      </Abs>
    </>
  );
};

/* ---------------- 8 · the owner, then the whole town on a phone ---------------- */
const SHOP_STATS = ['☕ 42 orders', '✈️ 9 packages', '🎓 31 leads', '🏋️ 12 renewals', '👗 ₹12,400 sales', '💇 23 bookings', '🩺 18 appointments', '🏠 7 site visits'];
export const Owner: React.FC<P> = ({t, shot}) => {
  const D = E(8) - S(8);
  const flip = S(8) + D * 0.5;
  if (t < flip) {
    const ph = project(shot.cam, [0.65, 1.15, -1.25]);
    const at = wordAt(8, 'poora') - 0.2;
    return (
      <>
        <Abs x={540} y={210} center>
          <Rise t={t} at={S(8) + 0.2}>
            <Chip bg="#1E2547" size={44}>🏠 Ghar se · 9:40 PM</Chip>
          </Rise>
        </Abs>
        <Abs x={Math.min(760, ph.x + 200)} y={Math.max(560, ph.y - 380)} center>
          <Pop t={t} at={at}>
            <Card w={560} pad={30}>
              <div style={{fontSize: 26, fontWeight: 750, color: C.mute}}>Aaj</div>
              {[
                ['💬 Chats', 1248],
                ['🔥 Leads', 86],
                ['💰 Sales', 42300],
              ].map(([l, v]) => (
                <div key={l as string} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 8}}>
                  <span style={{fontSize: 30, fontWeight: 750}}>{l as string}</span>
                  <span style={{fontSize: 52, fontWeight: 900, letterSpacing: -2}}>{l === '💰 Sales' ? inr(count(t, at, flip, v as number)) : count(t, at, flip, v as number).toLocaleString('en-IN')}</span>
                </div>
              ))}
            </Card>
          </Pop>
        </Abs>
      </>
    );
  }
  return (
    <>
      <Abs x={540} y={210} center>
        <Rise t={t} at={flip}>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 80, letterSpacing: -3, color: C.ink, textAlign: 'center', lineHeight: 1, whiteSpace: 'nowrap'}}>
            Poora business.
            <br />
            Ek phone par.
          </div>
        </Rise>
      </Abs>
      {SHOPS.map((s, i) => {
        const p = project(shot.cam, [s.at[0], 3.3, s.at[2]]);
        return (
          <Abs key={i} x={Math.min(900, Math.max(180, p.x))} y={p.y} center>
            <Pop t={t} at={flip + 0.3 + i * 0.16}>
              <Chip bg="#fff" fg={C.ink} size={32}>{SHOP_STATS[i]}</Chip>
            </Pop>
          </Abs>
        );
      })}
    </>
  );
};

/* ---------------- 9 · brand ---------------- */
const FEATS = [
  ['🤖', 'AI chatbot', 'chatbot'],
  ['📣', 'Campaigns', 'campaigns'],
  ['👥', 'CRM', 'CRM'],
  ['🔁', 'Follow-ups', 'follow-ups'],
] as const;
export const Brand: React.FC<{t: number}> = ({t}) => {
  const t0 = S(9);
  const har = wordAt(9, 'Har');
  const code = wordAt(9, 'bina');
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
      <Abs x={540} y={900} center>
        <div style={{display: 'flex', flexDirection: 'column', gap: 18, alignItems: 'center'}}>
          {FEATS.map(([ic, l, w], i) => {
            const at = wordAt(9, w) - 0.15;
            const k = pt(t, at, at + 0.4, ease.back);
            if (k <= 0) return <div key={l} style={{height: 112}} />;
            return (
              <div key={l} style={{transform: `translateY(${(1 - k) * -120}px) rotate(${(1 - k) * (i % 2 ? 6 : -6)}deg)`, opacity: Math.min(1, k * 2)}}>
                <div style={{width: 700, height: 112, borderRadius: 30, background: i % 2 ? '#16130F' : '#fff', color: i % 2 ? '#fff' : C.ink, display: 'flex', alignItems: 'center', gap: 26, padding: '0 40px', boxSizing: 'border-box', fontFamily: FONT, fontSize: 48, fontWeight: 850, letterSpacing: -1.5, boxShadow: '0 16px 36px rgba(80,50,10,0.22)'}}>
                  <span style={{fontSize: 54}}>{ic}</span>
                  {l}
                  <span style={{marginLeft: 'auto', color: C.green, fontSize: 40}}>✓</span>
                </div>
              </div>
            );
          })}
        </div>
      </Abs>
      <Abs x={540} y={1260} center>
        <Pop t={t} at={har - 0.1}>
          <div style={{display: 'flex', gap: 14}}>
            {['🩺', '🏠', '👗', '🎓', '💇', '🏋️', '✈️'].map((e) => (
              <span key={e} style={{width: 84, height: 84, borderRadius: 24, background: '#fff', display: 'grid', placeItems: 'center', fontSize: 46, boxShadow: '0 10px 24px rgba(80,50,10,0.18)'}}>{e}</span>
            ))}
          </div>
        </Pop>
      </Abs>
      <Abs x={540} y={1420} center>
        <Stamp t={t} at={code} text="NO CODE" color={C.green} size={70} rot={-6} />
      </Abs>
    </>
  );
};

/* ---------------- 10 · CTA ---------------- */
export const CTA: React.FC<{t: number}> = ({t}) => {
  const t0 = S(10);
  const tap = wordAt(10, 'aaj');
  const pin = wordAt(10, 'Link');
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
      return <Clinic t={t} shot={shot} />;
    case 2:
      return <Realty t={t} shot={shot} />;
    case 3:
      return <Boutique t={t} shot={shot} />;
    case 4:
      return <More t={t} />;
    case 5:
      return <Inbox t={t} shot={shot} />;
    case 6:
      return <Campaign t={t} shot={shot} />;
    case 7:
      return <Integrations t={t} />;
    case 8:
      return <Owner t={t} shot={shot} />;
    case 9:
      return <Brand t={t} />;
    default:
      return <CTA t={t} />;
  }
};
