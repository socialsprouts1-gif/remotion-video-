import React from 'react';
import {C, FONT, Reveal, Typed, prog, lerp, easeInOut, easeBack, count, fmt, clamp, useV} from './lib';
import {AppTile, Avatar, Badge, Bubble, Button, Card, CardHead, Enter, Field, Fit, Label, Logo, Phone, Title, Toggle, WaButtons, WaIcon, VCARD, VPHONE} from './ui';

type P = {t: number};

// ================================================================ 6 · inbox (12 s)

const CONTACTS = [
  {n: 'Priya Shah', m: "I booked for Saturday but didn't get…", tm: 'now', unread: true},
  {n: 'Rahul Mehta', m: 'Thanks, got it!', tm: '10:12'},
  {n: 'Anita Kapoor', m: 'Can I book for Sunday?', tm: '10:05', unread: true},
  {n: 'Karan Joshi', m: 'Price for 2 people?', tm: '9:48'},
  {n: 'Neha Singh', m: 'Order received, thank you', tm: '9:30'},
  {n: 'Vikram Das', m: 'Do you deliver?', tm: 'Yesterday'},
  {n: 'Meera Patel', m: 'See you tomorrow', tm: 'Yesterday'},
];

const REPLY = "Sorry Priya! You're confirmed for Sat, 10:30 AM. Sending it again now.";

export const Inbox: React.FC<P> = ({t}) => {
  const v = useV();
  const shift = prog(t, 6.2, 0.8, easeInOut);
  const assigned = t >= 3.5;
  const sent = t >= 5.4;
  return (
    <>
      <Title
        t={t}
        out={11.4}
        items={[
          {at: 0.2, text: 'One inbox for every conversation.'},
          {at: 3.2, text: 'Assign chats to your team.'},
          {at: 6.2, text: "See every lead's details."},
          {at: 9.0, text: 'Keep every conversation in context.'},
        ]}
      />
      <Enter t={t} at={0.35} out={11.4} x={lerp(230, 110, shift)} y={250} w={1100} {...VCARD}>
        <Fit w={1100} h={700} to={v ? 936 : 1100}>
        <Card pad={0} style={{display: 'flex', height: 700, overflow: 'hidden'}}>
          {/* list */}
          <div style={{width: 400, borderRight: `1px solid ${C.line}`, padding: '22px 0'}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 22px 14px'}}>
              <div style={{fontSize: 23, fontWeight: 750}}>Inbox</div>
              <Badge>3 new</Badge>
            </div>
            {CONTACTS.map((c, i) => (
              <Reveal key={c.n} t={t} at={0.6 + i * 0.09} dy={8} blur={5} dur={0.4}>
                <div
                  style={{
                    display: 'flex',
                    gap: 12,
                    alignItems: 'center',
                    padding: '12px 22px',
                    background: i === 0 && t > 1.2 ? C.greenTint : 'transparent',
                    borderLeft: `3px solid ${i === 0 && t > 1.2 ? C.green : 'transparent'}`,
                  }}
                >
                  <Avatar name={c.n} i={i} size={44} />
                  <div style={{flex: 1, minWidth: 0}}>
                    <div style={{fontSize: 17, fontWeight: 700}}>{c.n}</div>
                    <div style={{fontSize: 14.5, color: C.grey, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{c.m}</div>
                  </div>
                  <div style={{textAlign: 'right'}}>
                    <div style={{fontSize: 12, color: C.grey2}}>{c.tm}</div>
                    {c.unread && <div style={{width: 10, height: 10, borderRadius: 5, background: C.green, marginLeft: 'auto', marginTop: 6}} />}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
          {/* chat */}
          <div style={{flex: 1, display: 'flex', flexDirection: 'column'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '18px 22px', borderBottom: `1px solid ${C.line}`}}>
              <Avatar name="Priya Shah" size={42} />
              <div style={{flex: 1}}>
                <div style={{fontSize: 18, fontWeight: 720}}>Priya Shah</div>
                <div style={{fontSize: 13.5, color: C.grey}}>WhatsApp · +91 98••• ••140</div>
              </div>
              {assigned && (
                <div style={{transform: `scale(${easeBack(clamp((t - 3.5) / 0.4))})`}}>
                  <Badge tone="dark">
                    <Avatar name="Riya K" size={22} i={2} /> Assigned to Riya
                  </Badge>
                </div>
              )}
            </div>
            <div style={{flex: 1, padding: 22, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 12, background: '#FCFCFA'}}>
              <Reveal t={t} at={1.5} dy={10} blur={6} dur={0.4}>
                <div style={{background: C.field, borderRadius: 14, borderTopLeftRadius: 4, padding: '12px 16px', fontSize: 17, maxWidth: 420}}>
                  I booked for Saturday but didn't get a confirmation.
                </div>
              </Reveal>
              {sent && (
                <Reveal t={t} at={5.4} dy={10} blur={6} dur={0.4} style={{alignSelf: 'flex-end'}}>
                  <div style={{background: C.greenSoft, borderRadius: 14, borderTopRightRadius: 4, padding: '12px 16px', fontSize: 17, maxWidth: 440}}>{REPLY}</div>
                </Reveal>
              )}
              <Reveal t={t} at={6.0} dy={10} blur={6} dur={0.4}>
                <div style={{background: C.field, borderRadius: 14, borderTopLeftRadius: 4, padding: '12px 16px', fontSize: 17, width: 'fit-content'}}>Got it, thank you! 🙏</div>
              </Reveal>
            </div>
            <div style={{display: 'flex', gap: 10, padding: 16, borderTop: `1px solid ${C.line}`}}>
              <Field style={{flex: 1, fontSize: 16, color: !sent && t > 3.9 ? C.ink : C.grey2}}>
                {!sent && t > 3.9 ? <Typed t={t} at={3.95} text={REPLY} cps={60} /> : 'Type a reply'}
              </Field>
              <Button t={t} press={5.3} style={{padding: '13px 18px'}}>
                ➤
              </Button>
            </div>
          </div>
        </Card>
        </Fit>
      </Enter>

      {/* lead profile */}
      <Enter t={t} at={6.5} out={11.4} x={1250} y={250} w={540} vx={72} vy={1080} vw={936}>
        <Card style={{height: v ? undefined : 700, boxSizing: 'border-box'}}>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, marginBottom: 20}}>
            <Avatar name="Priya Shah" size={74} />
            <div style={{fontSize: 24, fontWeight: 760}}>Priya Shah</div>
            <div style={{fontSize: 15, color: C.grey}}>+91 98••• ••140</div>
          </div>
          {[
            ['City', 'Jaipur'],
            ['Lead stage', <Badge key="s">🔥 Hot</Badge>],
            ['Source', 'Click-to-WhatsApp ad'],
            ['Tags', 'haircut · repeat'],
          ].map(([k, v], i) => (
            <Reveal key={String(k)} t={t} at={6.9 + i * 0.12} dy={6} blur={4} dur={0.35}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 17, padding: '9px 0', borderBottom: `1px solid ${C.line}`}}>
                <span style={{color: C.grey}}>{k}</span>
                <span style={{fontWeight: 650}}>{v}</span>
              </div>
            </Reveal>
          ))}
          <Reveal t={t} at={9.2} dy={14} blur={10}>
            <div style={{marginTop: 22}}>
              <Label>History</Label>
              <div style={{background: C.field, borderRadius: 12, padding: 14, marginBottom: 10}}>
                <div style={{fontSize: 16, fontWeight: 700}}>Appointment · Sat 15 Nov, 10:30 AM</div>
                <div style={{fontSize: 14, color: C.greenDeep, fontWeight: 650, marginTop: 4}}>Confirmed</div>
              </div>
              <div style={{background: C.field, borderRadius: 12, padding: 14}}>
                <div style={{fontSize: 16, fontWeight: 700}}>Order #4521 · Hair spa kit</div>
                <div style={{fontSize: 14, color: C.grey, marginTop: 4}}>Delivered · 12 Nov</div>
              </div>
            </div>
          </Reveal>
        </Card>
      </Enter>
    </>
  );
};

// ================================================================ 7 · follow-ups & reminders (6 s)

const DRIP = [
  ['Day 0', 'Welcome message'],
  ['Day 1', 'Price list & offers'],
  ['Day 3', 'Still interested? 10% off'],
  ['Day 7', 'Friendly check-in'],
];

export const FollowUps: React.FC<P> = ({t}) => {
  const line = prog(t, 0.9, 2.0, easeInOut);
  return (
    <>
      <Title
        t={t}
        out={5.4}
        items={[
          {at: 0.2, text: 'Follow up automatically.'},
          {at: 3.1, text: 'Send reminders on time.'},
        ]}
      />
      <Enter t={t} at={0.3} out={2.9} x={230} y={290} w={700} {...VCARD}>
        <Card>
          <CardHead
            title="Drip campaign"
            badge={
              <div style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: 16, color: C.grey}}>
                New enquiries <Toggle on={prog(t, 0.6, 0.3)} />
              </div>
            }
          />
          <div style={{position: 'relative', paddingLeft: 40}}>
            <div style={{position: 'absolute', left: 13, top: 14, bottom: 14, width: 3, background: C.line, borderRadius: 2}} />
            <div style={{position: 'absolute', left: 13, top: 14, height: `calc(${line * 100}% - ${line * 28}px)`, width: 3, background: C.green, borderRadius: 2}} />
            {DRIP.map(([d, m], i) => {
              const done = line >= i / (DRIP.length - 1) - 0.001;
              return (
                <Reveal key={d} t={t} at={0.6 + i * 0.15} dy={8} blur={6} dur={0.4}>
                  <div style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 16, padding: '12px 0'}}>
                    <div
                      style={{
                        position: 'absolute',
                        left: -36,
                        width: 22,
                        height: 22,
                        borderRadius: 11,
                        background: done ? C.green : '#fff',
                        border: `3px solid ${done ? C.green : C.line}`,
                        boxSizing: 'border-box',
                      }}
                    />
                    <div style={{width: 80, fontSize: 16, fontWeight: 750, color: C.greenDeep}}>{d}</div>
                    <Field style={{flex: 1, fontSize: 18}}>{m}</Field>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </Card>
      </Enter>
      <Enter t={t} at={3.2} out={5.4} x={230} y={290} w={700} {...VCARD}>
        <Card>
          <CardHead title="Reminders" badge={<Badge>3 active</Badge>} />
          {[
            ['Appointment reminder', '24 hours before'],
            ['Payment reminder', 'On the due date'],
            ['Feedback request', '2 hours after the visit'],
          ].map(([a, b], i) => (
            <Reveal key={a} t={t} at={3.4 + i * 0.12} dy={8} blur={6} dur={0.4}>
              <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '16px 0', borderTop: i ? `1px solid ${C.line}` : undefined}}>
                <div style={{width: 44, height: 44, borderRadius: 12, background: C.greenSoft, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22}}>
                  {['⏰', '💳', '⭐'][i]}
                </div>
                <div style={{flex: 1}}>
                  <div style={{fontSize: 19, fontWeight: 700}}>{a}</div>
                  <div style={{fontSize: 15.5, color: C.grey}}>{b}</div>
                </div>
                <Toggle on={1} />
              </div>
            </Reveal>
          ))}
        </Card>
      </Enter>
      <Enter t={t} at={0.5} out={5.4} x={1340} y={250} {...VPHONE}>
        <Phone
          t={t}
          msgs={[
            {at: 0.7, from: 'day', node: 'Mon'},
            {at: 0.9, from: 'biz', node: <Bubble>Welcome to Aura Salon! 💚 How can we help?</Bubble>},
            {at: 1.5, from: 'day', node: 'Tue'},
            {at: 1.7, from: 'biz', node: <Bubble>Here's our price list and this week's offers ✨</Bubble>},
            {at: 2.3, from: 'day', node: 'Thu'},
            {at: 2.5, from: 'biz', node: <Bubble>Still interested? Here's 10% off your first visit.</Bubble>},
            {at: 3.5, from: 'day', node: 'Fri'},
            {
              at: 3.7,
              from: 'biz',
              node: (
                <Bubble>
                  ⏰ Reminder: your appointment is <b>tomorrow at 10:30 AM</b>. Reply 1 to confirm.
                </Bubble>
              ),
            },
            {at: 4.4, from: 'me', node: <Bubble me>1</Bubble>},
            {at: 4.75, from: 'biz', node: <Bubble>Confirmed ✅ See you tomorrow!</Bubble>},
          ]}
        />
      </Enter>
    </>
  );
};

// ================================================================ 8 · FAQ bot & commerce (6 s)

const PRODUCTS = [
  {n: 'Hair spa kit', p: '₹1,499', c: ['#2F6B4F', '#E9DCC4']},
  {n: 'Argan oil', p: '₹899', c: ['#C79A5B', '#F4EBDC']},
  {n: 'Repair shampoo', p: '₹549', c: ['#1D4A35', '#E3EEE6']},
  {n: 'Shine serum', p: '₹699', c: ['#B9824A', '#F6EEDF']},
];

const Product: React.FC<{c: string[]; h?: number}> = ({c, h = 110}) => (
  <div style={{height: h, borderRadius: 10, background: c[1], display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 6, overflow: 'hidden'}}>
    <div style={{width: h * 0.26, height: h * 0.62, borderRadius: '30% 30% 4px 4px', background: c[0]}} />
    <div style={{width: h * 0.18, height: h * 0.42, borderRadius: '30% 30% 4px 4px', background: c[0], opacity: 0.6}} />
  </div>
);

export const FaqShop: React.FC<P> = ({t}) => (
  <>
    <Title
      t={t}
      out={5.4}
      items={[
        {at: 0.2, text: 'Answer FAQs instantly.'},
        {at: 3.1, text: 'Sell right inside WhatsApp.'},
      ]}
    />
    <Enter t={t} at={0.3} out={2.9} x={230} y={290} w={700} {...VCARD}>
      <Card>
        <CardHead title="FAQ Bot" badge={<Badge>On</Badge>} />
        {[
          [['timing', 'hours', 'open'], "We're open 10 AM – 8 PM, all 7 days."],
          [['address', 'location'], 'Shop 12, MI Road, Jaipur. 📍'],
          [['price', 'rates'], "Here's our price list 📄"],
        ].map(([keys, ans], i) => (
          <Reveal key={i} t={t} at={0.55 + i * 0.15} dy={8} blur={6} dur={0.4}>
            <div style={{padding: '14px 0', borderTop: i ? `1px solid ${C.line}` : undefined}}>
              <div style={{display: 'flex', gap: 8, marginBottom: 10}}>
                <span style={{fontSize: 14, color: C.grey, fontWeight: 700, letterSpacing: 1, alignSelf: 'center', marginRight: 4}}>IF ASKED</span>
                {(keys as string[]).map((k) => (
                  <Badge key={k} tone={i === 0 && t > 0.9 && t < 1.6 ? 'green' : 'grey'}>
                    {k}
                  </Badge>
                ))}
              </div>
              <Field style={{fontSize: 18}}>{ans as string}</Field>
            </div>
          </Reveal>
        ))}
      </Card>
    </Enter>
    <Enter t={t} at={3.2} out={5.4} x={230} y={290} w={700} {...VCARD}>
      <Card>
        <CardHead title="Catalog" badge={<Badge>Commerce</Badge>} />
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14}}>
          {PRODUCTS.map((p, i) => (
            <Reveal key={p.n} t={t} at={3.4 + i * 0.1} dy={10} blur={6} dur={0.4}>
              <div style={{background: C.field, borderRadius: 14, padding: 10, outline: i === 0 && t > 3.9 ? `2.5px solid ${C.green}` : undefined}}>
                <Product c={p.c} />
                <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 17, fontWeight: 650, padding: '10px 4px 2px'}}>
                  <span>{p.n}</span>
                  <span>{p.p}</span>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Card>
    </Enter>
    <Enter t={t} at={0.45} out={5.4} x={1340} y={250} {...VPHONE}>
      <Phone
        t={t}
        msgs={[
          {at: 0.6, from: 'day', node: 'Today'},
          {at: 0.9, from: 'me', node: <Bubble me>what are your timings?</Bubble>},
          {at: 1.3, from: 'biz', node: <Bubble>We're open 10 AM – 8 PM, all 7 days.</Bubble>},
          {at: 1.9, from: 'me', node: <Bubble me>where is the shop?</Bubble>},
          {at: 2.3, from: 'biz', node: <Bubble>Shop 12, MI Road, Jaipur. 📍</Bubble>},
          {
            at: 3.8,
            from: 'biz',
            wide: true,
            node: (
              <Bubble pad={5}>
                <Product c={PRODUCTS[0].c} h={130} />
                <div style={{padding: '8px 6px 0'}}>
                  <b>Hair spa kit</b> · ₹1,499
                </div>
              </Bubble>
            ),
          },
          {at: 3.95, from: 'biz', node: <WaButtons t={t} hi={0} hiAt={4.4} items={['Pay ₹1,499']} />},
          {at: 4.8, from: 'biz', node: <Bubble>Payment received ✅ Order #4521 confirmed.</Bubble>},
        ]}
      />
    </Enter>
  </>
);

// ================================================================ 9 · analytics (6 s)

const BARS: [string, number, string][] = [
  ['Sent', 1240, C.ink],
  ['Delivered', 1198, '#5E6762'],
  ['Read', 1016, C.lime],
  ['Clicked', 342, C.greenDeep],
];

export const Analytics: React.FC<P> = ({t}) => {
  const draw = prog(t, 1.6, 1.8, easeInOut);
  const pts = (k: number) =>
    Array.from({length: 12}, (_, i) => {
      const x = (i / 11) * 700;
      const y = 150 - (i / 11) * 110 * k - Math.sin(i * 1.7 + k * 3) * 8;
      return `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(' ');
  return (
    <>
      <Title t={t} out={5.4} items={[{at: 0.2, text: 'Track campaign performance.'}]} />
      <Enter t={t} at={0.3} out={5.4} x={200} y={250} w={860} {...VCARD}>
        <Card>
          <CardHead title="Diwali Offer" badge={<Badge tone="grey">Campaign report</Badge>} />
          {BARS.map(([n, v, col], i) => {
            const p = prog(t, 0.7 + i * 0.12, 1.2);
            return (
              <div key={n} style={{display: 'flex', alignItems: 'center', gap: 16, marginBottom: 14}}>
                <div style={{width: 110, fontSize: 18, fontWeight: 600}}>{n}</div>
                <div style={{flex: 1, height: 14, borderRadius: 7, background: C.field}}>
                  <div style={{height: '100%', width: `${(v / 1240) * 100 * p}%`, borderRadius: 7, background: col}} />
                </div>
                <div style={{width: 70, textAlign: 'right', fontSize: 18, fontWeight: 750}}>{fmt(Math.round(v * p))}</div>
              </div>
            );
          })}
          <div style={{background: C.field, borderRadius: 14, padding: 18, marginTop: 10}}>
            <div style={{fontSize: 15, color: C.grey, fontWeight: 650, marginBottom: 6}}>Replies over 7 days</div>
            <svg width={700} height={170}>
              {[1, 0.72, 0.45].map((k, i) => (
                <path
                  key={i}
                  d={pts(k)}
                  fill="none"
                  stroke={[C.ink, C.green, C.lime][i]}
                  strokeWidth={3}
                  strokeLinecap="round"
                  pathLength={1}
                  strokeDasharray={1}
                  strokeDashoffset={1 - draw}
                />
              ))}
            </svg>
          </div>
        </Card>
      </Enter>
      <Enter t={t} at={2.2} out={5.4} x={1110} y={250} w={600} vx={72} vy={1150} vw={936}>
        <Card>
          <CardHead title="This month" badge={<Badge tone="grey">November</Badge>} />
          {[
            ['Leads captured', `+${fmt(count(t, 2.5, 2.0, 1248))}`],
            ['Appointments booked', fmt(count(t, 2.7, 2.0, 386))],
            ['Orders on WhatsApp', fmt(count(t, 2.9, 2.0, 892))],
          ].map(([k, v], i) => (
            <Reveal key={k} t={t} at={2.4 + i * 0.15} dy={8} blur={6} dur={0.4}>
              <div style={{padding: '16px 0', borderTop: i ? `1px solid ${C.line}` : undefined}}>
                <div style={{fontSize: 16, color: C.grey}}>{k}</div>
                <div style={{fontSize: 46, fontWeight: 850, letterSpacing: -1}}>{v}</div>
              </div>
            </Reveal>
          ))}
        </Card>
      </Enter>
    </>
  );
};

// ================================================================ 10 · integrations (6 s)

const TOOLS = [
  {n: 'Shopify', bg: '#95BF47', g: 'S', x: 330, y: 340},
  {n: 'Google Sheets', bg: '#0F9D58', g: '▦', x: 250, y: 560},
  {n: 'Zapier', bg: '#FF4F00', g: '✱', x: 330, y: 780},
  {n: 'Slack', bg: '#4A154B', g: '#', x: 620, y: 900},
  {n: 'Make', bg: '#6D00CC', g: 'M', x: 1590, y: 340},
  {n: 'n8n', bg: '#EA4B71', g: 'n', x: 1670, y: 560},
  {n: 'Webhooks', bg: C.ink, g: '⟲', x: 1590, y: 780},
  {n: 'REST API', bg: '#2563EB', g: '</>', x: 1300, y: 900},
];

const TOOLS_V: [number, number][] = [
  [420, 560], [420, 760], [420, 1300], [420, 1500],
  [660, 560], [660, 760], [660, 1300], [660, 1500],
];

export const Integrations: React.FC<P> = ({t}) => {
  const v = useV();
  const hx = v ? 540 : 960;
  const hy = v ? 1030 : 580;
  const tools = TOOLS.map((n, i) => (v ? {...n, x: TOOLS_V[i][0], y: TOOLS_V[i][1]} : n));
  return (
    <>
      <Title t={t} out={5.4} items={[{at: 0.2, text: 'Connect your business tools.'}]} />
      <svg width={v ? 1080 : 1920} height={v ? 1920 : 1080} style={{position: 'absolute', inset: 0}}>
        {tools.map((n, i) => {
          const draw = prog(t, 0.8 + i * 0.07, 0.9, easeInOut);
          const o = 1 - prog(t, 5.4, 0.5);
          const mx = (hx + n.x) / 2;
          const my = (hy + n.y) / 2;
          // control points: sideways in the wide frame, up/down in the tall one
          const c1 = v ? {x: hx, y: my} : {x: mx, y: hy};
          const c2 = v ? {x: n.x, y: my} : {x: mx, y: n.y};
          const d = `M ${hx} ${hy} C ${c1.x} ${c1.y}, ${c2.x} ${c2.y}, ${n.x} ${n.y}`;
          // a pulse that travels out along the curve after it is drawn
          const k = ((t - 2.0 - i * 0.23) / 1.3) % 1;
          const show = t > 2.0 + i * 0.23 && k >= 0;
          const bx = (s: number) => {
            const u = 1 - s;
            return {
              x: u * u * u * hx + 3 * u * u * s * c1.x + 3 * u * s * s * c2.x + s * s * s * n.x,
              y: u * u * u * hy + 3 * u * u * s * c1.y + 3 * u * s * s * c2.y + s * s * s * n.y,
            };
          };
          const b = bx(k);
          return (
            <g key={n.n} opacity={o}>
              <path d={d} fill="none" stroke="#C9CEC6" strokeWidth={2} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - draw} />
              {show && <circle cx={b.x} cy={b.y} r={5} fill={C.green} opacity={Math.sin(k * Math.PI)} />}
            </g>
          );
        })}
      </svg>
      <Reveal t={t} at={0.3} out={5.4} blur={16} style={{position: 'absolute', left: hx - 170, top: hy - 60}}>
        <div style={{width: 340, height: 120, background: '#fff', borderRadius: 28, boxShadow: '0 30px 70px rgba(30,40,30,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${C.line}`}}>
          <Logo size={52} />
        </div>
      </Reveal>
      {tools.map((n, i) => {
        const p = easeBack(clamp((t - 1.2 - i * 0.07) / 0.45));
        const o = 1 - prog(t, 5.4, 0.5);
        if (t < 1.2 + i * 0.07) return null;
        const left = n.x < hx;
        return (
          <div
            key={n.n}
            style={{
              position: 'absolute',
              left: n.x,
              top: n.y,
              transform: `translate(${left ? '-100%' : '0'}, -50%) scale(${p})`,
              transformOrigin: left ? 'right center' : 'left center',
              opacity: o * clamp(p * 2),
            }}
          >
            <div style={{display: 'flex', alignItems: 'center', gap: 12, background: '#fff', borderRadius: 16, padding: '12px 20px 12px 12px', boxShadow: '0 14px 30px rgba(30,40,30,0.08)', border: `1px solid ${C.line}`, fontFamily: FONT}}>
              <AppTile bg={n.bg} glyph={n.g} size={40} />
              <span style={{fontSize: 20, fontWeight: 700, whiteSpace: 'nowrap'}}>{n.n}</span>
            </div>
          </div>
        );
      })}
    </>
  );
};

// ================================================================ 11 · rolling words (7 s)

const WORDS = ['AI CHATBOTS.', 'BULK CAMPAIGNS.', 'CRM BUILT-IN.', 'AUTO FOLLOW-UPS.', 'NO CODE NEEDED.'];

export const Words: React.FC<P> = ({t}) => {
  const v = useV();
  // focus steps from word to word with a short ease each time
  let f = 0;
  for (let i = 1; i < WORDS.length; i++) f += prog(t, 0.5 + i * 1.05, 0.45, easeInOut);
  const out = prog(t, 6.3, 0.6, easeInOut);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {WORDS.map((w, i) => {
        const d = i - f;
        const ad = Math.abs(d);
        const intro = prog(t, 0.1 + i * 0.12, 0.7);
        const op = clamp(1 - ad * 0.68) * intro * (1 - out);
        if (op <= 0.001) return null;
        return (
          <div
            key={w}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: (v ? 960 : 540) + d * 96 - 46,
              textAlign: 'center',
              fontFamily: FONT,
              fontSize: 78,
              fontWeight: 850,
              letterSpacing: -1.5,
              color: C.ink,
              opacity: op,
              filter: `blur(${ad * 3 + (1 - intro) * 12 + out * 12}px)`,
              transform: `scale(${1 - ad * 0.08})`,
            }}
          >
            {w}
          </div>
        );
      })}
    </div>
  );
};

// ================================================================ 12 · end card (6 s)

export const EndCard: React.FC<P> = ({t}) => (
  <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT}}>
    <Reveal t={t} at={0.2} blur={24}>
      <Logo size={120} />
    </Reveal>
    <Reveal t={t} at={0.9} style={{marginTop: 48, textAlign: 'center'}}>
      <div style={{fontSize: 64, fontWeight: 880, letterSpacing: -1.5, lineHeight: 1.08}}>
        TURN WHATSAPP INTO
        <br />
        YOUR <span style={{color: C.green}}>SALES MACHINE.</span>
      </div>
    </Reveal>
    <Reveal t={t} at={1.6} style={{marginTop: 30}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, fontSize: 24, color: C.grey}}>
        <WaIcon size={36} /> AI-powered WhatsApp automation. No code required.
      </div>
    </Reveal>
    <Reveal t={t} at={2.1} style={{marginTop: 38}}>
      <div style={{background: C.green, color: '#fff', fontSize: 26, fontWeight: 800, letterSpacing: 0.5, padding: '18px 44px', borderRadius: 999, boxShadow: '0 16px 40px rgba(18,183,106,0.35)'}}>
        BOOK A DEMO
      </div>
    </Reveal>
  </div>
);

export {lerp, Label, Button};
