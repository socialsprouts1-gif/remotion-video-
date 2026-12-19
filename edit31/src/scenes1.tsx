import React from 'react';
import {C, FONT, Reveal, Typed, prog, lerp, easeInOut, count, fmt, clamp, useV} from './lib';
import {Avatar, Badge, Bubble, Button, Card, CardHead, Enter, Field, Fit, Label, Logo, Phone, PromoArt, Title, Toggle, WaButtons, Msg, VCARD, VPHONE} from './ui';

type P = {t: number};

// ================================================================ 1 · hook (8.5 s)

const PINGS = [
  {n: 'Rahul Mehta', m: 'Is this still available?'},
  {n: 'Anita Kapoor', m: "What's the price?"},
  {n: 'Karan Joshi', m: 'Can I book for Sunday?'},
  {n: 'Neha Singh', m: 'Hello?? Anyone there?'},
];

export const Hook: React.FC<P> = ({t}) => {
  const OUT = 7.8;
  const v = useV();
  return (
    <>
      <div style={{position: 'absolute', left: v ? 72 : 150, top: v ? 420 : 300, width: v ? 936 : undefined, fontFamily: FONT}}>
        <Reveal t={t} at={0.2} out={OUT}>
          <div style={{fontSize: 34, fontWeight: 800, color: C.green, letterSpacing: 1}}>SAY GOODBYE TO</div>
        </Reveal>
        <Reveal t={t} at={0.55} out={OUT} blur={22}>
          <div style={{fontSize: 132, fontWeight: 900, letterSpacing: -4, lineHeight: 1.0, color: C.ink, marginTop: 14}}>MANUAL</div>
        </Reveal>
        <Reveal t={t} at={1.0} out={OUT} blur={22}>
          <div style={{fontSize: 132, fontWeight: 900, letterSpacing: -4, lineHeight: 1.0, color: C.ink}}>REPLIES.</div>
        </Reveal>
        <Reveal t={t} at={3.6} out={OUT}>
          <div style={{fontSize: 34, fontWeight: 500, color: C.ink2, marginTop: 44}}>Your WhatsApp can answer on its own now.</div>
        </Reveal>
      </div>
      <Enter t={t} at={1.8} out={OUT} x={1180} y={250} w={560} vx={72} vy={1110} vw={936}>
        <Card pad={26}>
          <CardHead
            title="Unread chats"
            badge={
              <div style={{background: '#E5484D', color: '#fff', fontWeight: 800, fontSize: 18, borderRadius: 999, padding: '4px 14px'}}>{count(t, 2.0, 4.6, 148, 12)}</div>
            }
          />
          {PINGS.map((p, i) => {
            const at = 2.3 + i * 0.55;
            return (
              <Reveal key={p.n} t={t} at={at} dy={14} blur={8} dur={0.45}>
                <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '13px 0', borderTop: i ? `1px solid ${C.line}` : undefined}}>
                  <Avatar name={p.n} i={i} size={46} />
                  <div style={{flex: 1}}>
                    <div style={{fontSize: 19, fontWeight: 700}}>{p.n}</div>
                    <div style={{fontSize: 17, color: C.grey}}>{p.m}</div>
                  </div>
                  <div style={{width: 12, height: 12, borderRadius: 6, background: C.green}} />
                </div>
              </Reveal>
            );
          })}
        </Card>
      </Enter>
    </>
  );
};

// ================================================================ 2 · meet (7.5 s)

export const Meet: React.FC<P> = ({t}) => {
  const v = useV();
  const up = prog(t, 3.3, 0.9, easeInOut);
  const logoY = v ? lerp(720, 330, up) : lerp(380, 150, up);
  const logoS = lerp(1, 0.72, up);
  const branch = prog(t, 3.9, 0.8, easeInOut);
  const cx = 960;
  const cards = [
    {x: 380, title: 'AI Chatbots'},
    {x: 960, title: 'Bulk Campaigns'},
    {x: 1540, title: 'CRM Built-in'},
  ];
  return (
    <>
      <Reveal t={t} at={0.15} out={7.0} blur={24} style={{position: 'absolute', left: 0, right: 0, top: logoY, display: 'flex', justifyContent: 'center'}}>
        <div style={{transform: `scale(${logoS})`}}>
          <Logo size={120} />
        </div>
      </Reveal>
      <div style={{position: 'absolute', left: 0, right: 0, top: v ? 900 : 560, textAlign: 'center', fontFamily: FONT}}>
        <Reveal t={t} at={0.9} out={3.0}>
          <div style={{fontSize: 60, fontWeight: 850, letterSpacing: -1, color: C.ink}}>MEET NEURA CHAT.</div>
        </Reveal>
        <Reveal t={t} at={1.5} out={3.0}>
          <div style={{fontSize: 28, color: C.grey, marginTop: 14}}>AI-powered WhatsApp automation for your business.</div>
        </Reveal>
        <div style={{display: 'flex', justifyContent: 'center', gap: 16, marginTop: 34}}>
          {cards.map((c, i) => (
            <Reveal key={c.title} t={t} at={1.9 + i * 0.2} out={3.0} dy={10}>
              <Badge tone="grey">
                <span style={{color: C.green}}>●</span> <span style={{color: C.ink2, fontSize: 18}}>{c.title}</span>
              </Badge>
            </Reveal>
          ))}
        </div>
      </div>

      {/* branches from the logo to the three pillars */}
      {v && (
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <path d="M 540 470 L 540 1100" fill="none" stroke="#C9CEC6" strokeWidth={2} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - branch} opacity={1 - prog(t, 7.0, 0.5)} />
        </svg>
      )}
      <svg width={1920} height={1080} style={{position: 'absolute', inset: 0, display: v ? 'none' : undefined}}>
        {cards.map((c, i) => {
          const d = `M ${cx} 300 L ${cx} 360 Q ${cx} 400 ${cx + (c.x - cx) * 0.2} 400 L ${c.x - Math.sign(c.x - cx) * 40} 400 Q ${c.x} 400 ${c.x} 440 L ${c.x} 470`;
          const dd = c.x === cx ? `M ${cx} 300 L ${cx} 470` : d;
          const o = 1 - prog(t, 7.0, 0.5);
          return (
            <path key={i} d={dd} fill="none" stroke="#C9CEC6" strokeWidth={2} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - branch} opacity={o} />
          );
        })}
      </svg>

      <Enter t={t} at={4.3} out={7.0} x={380 - 250} y={480} w={500} vx={190} vy={540} vw={700}>
        <Card pad={22}>
          <Badge>🤖 AI Chatbot</Badge>
          <div style={{marginTop: 18, display: 'flex', flexDirection: 'column', gap: 10, fontSize: 17}}>
            <div style={{alignSelf: 'flex-end', background: C.waOut, borderRadius: 12, padding: '9px 14px'}}>Do you have a slot today?</div>
            <Reveal t={t} at={5.0} dy={8} blur={6} dur={0.4}>
              <div style={{background: C.field, borderRadius: 12, padding: '9px 14px', width: 'fit-content'}}>Yes! 4:30 PM is free. Book it?</div>
            </Reveal>
          </div>
        </Card>
      </Enter>
      <Enter t={t} at={4.45} out={7.0} x={960 - 250} y={480} w={500} vx={190} vy={800} vw={700}>
        <Card pad={22}>
          <Badge>📣 Campaign</Badge>
          <div style={{marginTop: 18, fontSize: 18, fontWeight: 650}}>Diwali Offer</div>
          <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 16, color: C.grey, marginTop: 8}}>
            <span>Sent</span>
            <span style={{color: C.ink, fontWeight: 700}}>{fmt(count(t, 4.8, 1.8, 1240))}</span>
          </div>
          <div style={{height: 10, borderRadius: 5, background: C.field, marginTop: 8, overflow: 'hidden'}}>
            <div style={{height: '100%', width: `${prog(t, 4.8, 1.8) * 100}%`, background: C.green, borderRadius: 5}} />
          </div>
        </Card>
      </Enter>
      <Enter t={t} at={4.6} out={7.0} x={1540 - 250} y={480} w={500} vx={190} vy={1060} vw={700}>
        <Card pad={22}>
          <Badge>👥 Leads</Badge>
          <div style={{marginTop: 14}}>
            {[
              ['Priya Shah', 'Hot'],
              ['Rahul Mehta', 'New'],
            ].map(([n, s], i) => (
              <div key={n} style={{display: 'flex', alignItems: 'center', gap: 12, padding: '7px 0'}}>
                <Avatar name={n} i={i} size={34} />
                <div style={{flex: 1, fontSize: 17, fontWeight: 600}}>{n}</div>
                <Badge tone={i === 0 ? 'green' : 'grey'}>{s}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </Enter>
      <Reveal t={t} at={5.2} out={7.0} style={{position: 'absolute', left: 0, right: 0, top: v ? 1340 : 790, textAlign: 'center'}}>
        <div style={{fontFamily: FONT, fontSize: 26, color: C.grey}}>One platform for your entire WhatsApp business.</div>
      </Reveal>
    </>
  );
};

// ================================================================ 3 · campaigns (12 s)

const PERSONAL = 'Hi {{name}}, our Diwali sale is live. Get 20% off all week.';

const promoMsg = (t: number, at: number, hiAt: number): Msg => ({
  at,
  from: 'biz',
  wide: true,
  node: (
    <Bubble pad={5}>
      <PromoArt w={262} h={176} />
      <div style={{padding: '8px 6px 0'}}>
        Hi{' '}
        <b style={{color: t > hiAt ? C.greenDeep : C.ink, background: t > hiAt ? C.greenSoft : 'transparent', borderRadius: 4, padding: '0 2px'}}>Priya</b>, our Diwali
        sale is live. Get 20% off all week.
      </div>
    </Bubble>
  ),
});

const SEGMENTS = [
  {n: 'Hot leads', c: 312, who: ['Priya Shah', 'Anita Kapoor', 'Karan Joshi']},
  {n: 'New enquiries', c: 245, who: ['Rahul Mehta', 'Neha Singh', 'Vikram Das']},
  {n: 'Repeat customers', c: 402, who: ['Meera Patel', 'Arjun Rao', 'Sana Khan']},
];

export const Campaigns: React.FC<P> = ({t}) => {
  const seg = t >= 8.1;
  const hiName = prog(t, 4.8, 0.4) * (1 - prog(t, 6.6, 0.4));
  return (
    <>
      <Title
        t={t}
        out={11.4}
        items={[
          {at: 0.2, text: 'Create and send campaigns.'},
          {at: 4.5, text: 'Send personalised messages.'},
          {at: 7.0, text: 'Target the right customers.'},
          {at: 9.5, text: 'Build approved templates.'},
        ]}
      />
      <Enter t={t} at={0.4} out={9.3} x={230} y={290} w={660} {...VCARD}>
        <Card>
          <CardHead title="New campaign" badge={<Badge>WhatsApp</Badge>} />
          <Label>Campaign name</Label>
          <Field>
            <Typed t={t} at={1.0} text="Diwali Offer" cps={14} />
          </Field>
          <div style={{height: 18}} />
          <Label>Message</Label>
          <Field style={{lineHeight: 1.4, alignItems: 'flex-start'}}>
            <div>
              {t < 1.9 ? (
                <Typed t={t} at={1.9} text={PERSONAL} />
              ) : (
                <>
                  Hi{' '}
                  <span
                    style={{
                      color: C.greenDeep,
                      fontWeight: 700,
                      background: `rgba(18,183,106,${0.1 + hiName * 0.25})`,
                      borderRadius: 6,
                      padding: '1px 5px',
                      boxShadow: hiName > 0 ? `0 0 0 ${hiName * 3}px rgba(18,183,106,0.25)` : undefined,
                    }}
                  >
                    {'{{name}}'}
                  </span>
                  <Typed t={t} at={1.9} text=", our Diwali sale is live. Get 20% off all week." cps={45} />
                </>
              )}
            </div>
          </Field>
          <div style={{height: 18}} />
          <Label>Audience</Label>
          <Field hi={seg ? 1 - prog(t, 9.0, 0.5) * 0.4 : 0} style={{justifyContent: 'space-between'}}>
            <span>{seg ? 'Hot leads' : 'All contacts'}</span>
            <span style={{fontWeight: 700}}>{seg ? '312' : '1,240'}</span>
          </Field>
          <div style={{display: 'flex', gap: 12, marginTop: 24, alignItems: 'center'}}>
            <Button t={t} press={3.2}>
              Send campaign
            </Button>
            <Button t={t} ghost>
              Schedule
            </Button>
          </div>
        </Card>
      </Enter>

      {/* the customer's phone */}
      <Enter t={t} at={0.6} out={6.8} x={1340} y={250} {...VPHONE}>
        <Phone t={t} msgs={[{at: 0.8, from: 'day', node: 'Today'}, promoMsg(t, 3.6, 4.8), {at: 3.75, from: 'biz', node: <WaButtons items={['Book now', 'Visit website', 'Call us']} />}]} />
      </Enter>

      {/* segments */}
      <Enter t={t} at={7.1} out={9.3} x={1000} y={290} w={640} vx={72} vy={1130} vw={936}>
        <Card>
          <CardHead title="Lead segments" badge={<Badge tone="grey">1,240 contacts</Badge>} />
          {SEGMENTS.map((s, i) => {
            const on = i === 0 && t >= 7.9;
            const k = i === 0 ? prog(t, 7.9, 0.35) : 0;
            return (
              <div
                key={s.n}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 14,
                  padding: '16px 18px',
                  borderRadius: 14,
                  marginBottom: 10,
                  background: on ? `rgba(18,183,106,${0.12 * k + 0.02})` : C.field,
                  border: `1.5px solid ${on ? `rgba(18,183,106,${0.6 * k})` : 'transparent'}`,
                }}
              >
                <div style={{flex: 1}}>
                  <div style={{fontSize: 20, fontWeight: 700}}>{s.n}</div>
                  <div style={{fontSize: 15, color: C.grey}}>{s.c} contacts</div>
                </div>
                <div style={{display: 'flex'}}>
                  {s.who.map((w, j) => (
                    <div key={w} style={{marginLeft: j ? -10 : 0, border: '2px solid #fff', borderRadius: 20}}>
                      <Avatar name={w} i={i * 3 + j} size={34} />
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </Card>
      </Enter>

      {/* template builder + preview */}
      <Enter t={t} at={9.7} out={11.4} x={230} y={290} w={660} {...VCARD}>
        <Card>
          <CardHead title="New template" badge={<Badge>Pending → Approved</Badge>} />
          <div style={{display: 'flex', gap: 8, marginBottom: 18}}>
            {['Marketing', 'Utility', 'Authentication'].map((s, i) => (
              <div key={s} style={{fontSize: 15, fontWeight: 650, padding: '7px 14px', borderRadius: 8, background: i === 0 ? C.ink : C.field, color: i === 0 ? '#fff' : C.grey}}>
                {s}
              </div>
            ))}
          </div>
          <Label>Header</Label>
          <Field>🖼 Image</Field>
          <div style={{height: 14}} />
          <Label>Body</Label>
          <Field>Hi {'{{1}}'}, our Diwali sale is live. Get 20% off all week.</Field>
          <div style={{height: 14}} />
          <Label>Buttons</Label>
          {['Book now', 'Visit website', 'Call us'].map((b, i) => (
            <Reveal key={b} t={t} at={10.2 + i * 0.18} dy={8} blur={6} dur={0.4}>
              <Field style={{marginBottom: 8, fontSize: 17}}>{b}</Field>
            </Reveal>
          ))}
        </Card>
      </Enter>
      <Enter t={t} at={9.9} out={11.4} x={1340} y={250} {...VPHONE}>
        <Phone
          t={t}
          msgs={[
            {at: 10.1, from: 'day', node: 'Today'},
            promoMsg(t, 10.5, 0),
            {at: 10.65, from: 'biz', node: <WaButtons items={['Book now', 'Visit website', 'Call us']} />},
          ]}
        />
      </Enter>
    </>
  );
};

// ================================================================ 4 · schedule (4 s)

export const Schedule: React.FC<P> = ({t}) => {
  const days = Array.from({length: 30}, (_, i) => i + 1);
  const lead = 6; // Nov 2026 starts on a Sunday → Mon-first grid offset
  const pick = t >= 1.1;
  const slot = t >= 1.7;
  return (
    <>
      <Title t={t} out={3.5} items={[{at: 0.2, text: 'Schedule it for the right moment.'}]} />
      <Enter t={t} at={0.3} out={3.5} x={230} y={270} w={660} {...VCARD}>
        <Card>
          <CardHead title="Schedule campaign" badge={<Badge>Diwali Offer</Badge>} />
          <div style={{fontSize: 14, fontWeight: 700, letterSpacing: 1.4, color: C.grey, marginBottom: 10}}>NOVEMBER 2026</div>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 4, textAlign: 'center'}}>
            {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => (
              <div key={i} style={{fontSize: 13, color: C.grey2, fontWeight: 700, padding: 4}}>
                {d}
              </div>
            ))}
            {Array.from({length: lead}).map((_, i) => (
              <div key={'b' + i} />
            ))}
            {days.map((d) => {
              const on = d === 14 && pick;
              const k = on ? prog(t, 1.1, 0.3) : 0;
              return (
                <div key={d} style={{display: 'flex', justifyContent: 'center', padding: 3}}>
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 20,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: 17,
                      fontWeight: on ? 800 : 520,
                      background: on ? C.green : 'transparent',
                      color: on ? '#fff' : C.ink2,
                      transform: `scale(${on ? 0.8 + 0.2 * k : 1})`,
                    }}
                  >
                    {d}
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{display: 'flex', gap: 10, marginTop: 14}}>
            {['9:00 AM', '10:00 AM', '6:00 PM'].map((s, i) => (
              <div
                key={s}
                style={{
                  fontSize: 16,
                  fontWeight: 650,
                  padding: '9px 16px',
                  borderRadius: 10,
                  background: i === 1 && slot ? C.ink : C.field,
                  color: i === 1 && slot ? '#fff' : C.ink2,
                }}
              >
                {s}
              </div>
            ))}
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 20}}>
            <Button t={t} press={2.2}>
              Schedule campaign
            </Button>
            <Reveal t={t} at={2.45} dy={6} blur={6} dur={0.4}>
              <Badge tone="dark">✓ Scheduled for 14 Nov, 10:00 AM</Badge>
            </Reveal>
          </div>
        </Card>
      </Enter>
      <Enter t={t} at={0.45} out={3.5} x={1340} y={250} {...VPHONE}>
        <Phone
          t={t}
          msgs={[
            {at: -2, from: 'biz', node: <Bubble>Your order #4480 has been delivered. Thank you for shopping with us!</Bubble>},
            {at: -2, from: 'me', node: <Bubble me>Got it, thank you!</Bubble>},
            {at: 2.7, from: 'day', node: 'Sat, 14 Nov · 10:00 AM'},
            {...promoMsg(t, 2.9, 99)},
          ]}
        />
      </Enter>
    </>
  );
};

// ================================================================ 5 · chatbots (10 s)

const Node: React.FC<{t: number; at: number; x: number; y: number; w?: number; title: string; tone?: string; children?: React.ReactNode}> = ({
  t,
  at,
  x,
  y,
  w = 230,
  title,
  tone = C.green,
  children,
}) => (
  <Reveal t={t} at={at} dy={14} blur={10} dur={0.5} style={{position: 'absolute', left: x, top: y, width: w}}>
    <div style={{background: '#fff', border: `1px solid ${C.line}`, borderRadius: 14, boxShadow: '0 10px 24px rgba(30,40,30,0.08)', padding: 14, fontFamily: FONT}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, fontWeight: 750, marginBottom: 8}}>
        <span style={{width: 9, height: 9, borderRadius: 5, background: tone}} />
        {title}
      </div>
      <div style={{fontSize: 14, color: C.ink2, display: 'flex', flexDirection: 'column', gap: 6}}>{children}</div>
    </div>
  </Reveal>
);

const Pill: React.FC<{children: React.ReactNode; on?: boolean}> = ({children, on}) => (
  <div style={{background: on ? C.greenSoft : C.field, borderRadius: 8, padding: '6px 10px', fontSize: 13.5, fontWeight: 600, color: on ? C.greenDeep : C.ink2}}>{children}</div>
);

export const Chatbots: React.FC<P> = ({t}) => {
  const v = useV();
  const dim = prog(t, 4.6, 0.4) * (1 - prog(t, 6.6, 0.3));
  const edge = (at: number) => 1 - prog(t, at, 0.6, easeInOut);
  const pdf = (
    <div style={{display: 'flex', alignItems: 'center', gap: 8, background: '#F6F3EE', borderRadius: 8, padding: 8}}>
      <div style={{background: '#E5484D', color: '#fff', fontSize: 10, fontWeight: 800, borderRadius: 4, padding: '6px 5px'}}>PDF</div>
      <div>
        <div style={{fontWeight: 650}}>price-list.pdf</div>
        <div style={{fontSize: 11, color: C.grey}}>2 pages</div>
      </div>
    </div>
  );
  return (
    <>
      <Title
        t={t}
        out={9.4}
        items={[
          {at: 0.2, text: 'Build chatbots without code.'},
          {at: 4.6, text: 'Or let AI build one for you.'},
          {at: 7.0, text: 'Book appointments on WhatsApp.'},
        ]}
      />
      <Enter t={t} at={0.3} out={6.8} x={150} y={250} w={1110} {...VCARD}>
        <Fit w={1110} h={640} to={v ? 936 : 1110}>
        <div
          style={{
            position: 'relative',
            height: 640,
            borderRadius: 22,
            background: '#FBFBF8',
            backgroundImage: 'radial-gradient(#DADDD5 1.2px, transparent 1.2px)',
            backgroundSize: '22px 22px',
            border: `1px solid ${C.line}`,
            boxShadow: '0 30px 70px rgba(30,40,30,0.08)',
            overflow: 'hidden',
            fontFamily: FONT,
          }}
        >
          {/* palette */}
          <div style={{position: 'absolute', left: 22, top: 22, display: 'flex', flexDirection: 'column', gap: 8}}>
            {['Message', 'Question', 'Buttons', 'Delay', 'Hand-off'].map((s, i) => (
              <Reveal key={s} t={t} at={0.6 + i * 0.08} dy={6} blur={4} dur={0.35}>
                <div style={{background: '#fff', border: `1px solid ${C.line}`, borderRadius: 10, padding: '9px 14px', fontSize: 15, fontWeight: 600, width: 120}}>
                  <span style={{color: C.green}}>●</span> {s}
                </div>
              </Reveal>
            ))}
          </div>
          <svg width={1110} height={640} style={{position: 'absolute', inset: 0}}>
            {[
              {d: 'M 420 330 C 470 330, 450 260, 500 260', at: 1.3},
              {d: 'M 730 250 C 780 250, 770 140, 820 140', at: 2.0},
              {d: 'M 730 330 C 780 330, 770 430, 820 430', at: 2.4},
            ].map((e, i) => (
              <path key={i} d={e.d} fill="none" stroke="#9FD8B9" strokeWidth={2.5} pathLength={1} strokeDasharray={1} strokeDashoffset={edge(e.at)} />
            ))}
          </svg>
          <Node t={t} at={0.9} x={190} y={280} title="Start">
            When someone says
            <Pill on>hi</Pill>
          </Node>
          <Node t={t} at={1.5} x={500} y={190} title="Question">
            What do you need?
            <Pill>Book appointment</Pill>
            <Pill on={t > 3.9 && t < 7}>Price list</Pill>
            <Pill>Talk to the team</Pill>
          </Node>
          <Node t={t} at={2.2} x={820} y={70} w={250} title="Send message">
            Here's our price list
            {pdf}
          </Node>
          <Node t={t} at={2.6} x={820} y={380} w={250} title="Hand-off" tone={C.amber}>
            Connecting you to the team.
          </Node>
          <div style={{position: 'absolute', inset: 0, background: `rgba(243,243,238,${dim * 0.7})`, filter: undefined}} />
        </div>
        </Fit>
      </Enter>

      {/* Build with AI */}
      <Enter t={t} at={4.75} out={6.8} x={380} y={420} w={660} vx={122} vy={560} vw={836}>
        <Card style={{boxShadow: '0 40px 100px rgba(30,40,30,0.18)'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 10, fontSize: 22, fontWeight: 750, marginBottom: 16}}>
            <span style={{color: C.green}}>✦</span> Build with AI
          </div>
          <Field style={{minHeight: 56, lineHeight: 1.4}}>
            <Typed t={t} at={5.0} text="A salon bot that shares prices and books appointments" cps={34} />
          </Field>
          <div style={{display: 'flex', justifyContent: 'flex-end', marginTop: 16}}>
            <Button t={t} press={6.5} dark>
              ✦ Generate bot
            </Button>
          </div>
        </Card>
      </Enter>

      {/* appointment */}
      <Enter t={t} at={7.1} out={9.4} x={230} y={290} w={640} {...VCARD}>
        <Card>
          <CardHead title="Book an appointment" badge={<Badge>Appointments</Badge>} />
          <Label>Service</Label>
          <Field>Haircut & styling</Field>
          <div style={{height: 14}} />
          <Label>Date</Label>
          <Field>Sat, 15 Nov</Field>
          <div style={{height: 14}} />
          <Label>Slot</Label>
          <div style={{display: 'flex', gap: 10}}>
            {['10:30 AM', '12:00 PM', '4:30 PM'].map((s, i) => (
              <div key={s} style={{fontSize: 17, fontWeight: 650, padding: '10px 16px', borderRadius: 10, background: i === 0 && t > 7.8 ? C.ink : C.field, color: i === 0 && t > 7.8 ? '#fff' : C.ink2}}>
                {s}
              </div>
            ))}
          </div>
          <div style={{marginTop: 22}}>
            <Button t={t} press={8.3}>
              Confirm booking
            </Button>
          </div>
        </Card>
      </Enter>

      <Enter t={t} at={1.0} out={9.4} x={1380} y={250} {...VPHONE}>
        <Phone
          t={t}
          msgs={[
            {at: 1.2, from: 'day', node: 'Today'},
            {at: 2.9, from: 'me', node: <Bubble me>hi</Bubble>},
            {at: 3.3, from: 'biz', node: <Bubble>Hi! 👋 What do you need?</Bubble>},
            {at: 3.4, from: 'biz', node: <WaButtons t={t} hi={1} hiAt={3.9} items={['Book appointment', 'Price list', 'Talk to the team']} />},
            {at: 4.1, from: 'me', node: <Bubble me>Price list</Bubble>},
            {at: 4.4, from: 'biz', node: <Bubble pad={6}>{pdf}</Bubble>},
            {at: 7.3, from: 'me', node: <Bubble me>Book appointment</Bubble>},
            {
              at: 8.6,
              from: 'biz',
              node: (
                <Bubble>
                  ✅ <b>Booked!</b> Haircut & styling
                  <br />
                  Sat, 15 Nov · 10:30 AM. See you soon!
                </Bubble>
              ),
            },
          ]}
        />
      </Enter>
    </>
  );
};

export {clamp};
