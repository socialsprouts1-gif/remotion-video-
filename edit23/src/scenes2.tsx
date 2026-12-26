// v2 scenes: real logos, real footage, the Muse mascot and realistic app screens for every spoken beat.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BG, CLAY, CLAY2, H, Head, INK, In, Kicker, MUTED, PAPER, Pill, SAGE, SAND, W, ease, shadow, shadowHi, sp} from './ui';
import {Approve, Blinkit, Caret, Cursor, GBLUE, GCal, GmailDraft, LockScreen, Logo, LogoTile, MBLUE, Mascot, MuseApp, MuseAvatar, PaymentCard, Phone, Stock, Txt, WhatsAppChat, Win, Wordmark, Zomato, typed} from './kit';

const GL = 1010, GR = 110, COLW = 800;
type P = {t: number};
const Abs: React.FC<{x: number; y: number; w?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({x, y, w, children, style}) => <div style={{position: 'absolute', left: x, top: y, width: w, ...style}}>{children}</div>;
// show children only inside [a, b) with a soft in/out
const Win2: React.FC<{t: number; a: number; b: number; children: React.ReactNode; dy?: number; dx?: number}> = ({t, a, b, children, dy = 50, dx = 0}) => {
  if (t < a - 0.05 || t > b + 0.4) return null;
  const p = sp(t, a, 15); const o = 1 - ease(t, b, b + 0.35);
  return <div style={{position: 'absolute', inset: 0, opacity: Math.min(1, p * 1.4) * o, transform: `translate(${(1 - p) * dx}px, ${(1 - p) * dy - (1 - o) * 30}px)`, filter: o < 1 ? `blur(${(1 - o) * 8}px)` : undefined}}>{children}</div>;
};
const Check: React.FC<{s?: number; c?: string}> = ({s = 26, c = '#22c55e'}) => <div style={{width: s, height: s, borderRadius: s / 2, background: c, display: 'grid', placeItems: 'center', flexShrink: 0}}><svg width={s * 0.6} height={s * 0.6} viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" /></svg></div>;
const LRow: React.FC<{k: string; label: string; sub?: string; size?: number; done?: boolean; node?: React.ReactNode}> = ({k, label, sub, size = 32, done, node}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 20, background: PAPER, borderRadius: 24, padding: '16px 22px', boxShadow: shadow}}>
    {node ?? <LogoTile k={k} s={size * 2} />}
    <div style={{flex: 1}}><Txt size={size} weight={800}>{label}</Txt>{sub && <Txt size={size * 0.66} color={MUTED}>{sub}</Txt>}</div>
    {done && <Check s={size * 1.1} />}
  </div>
);

// ---------------------------------------------------------------- 8.1 tasks — real app logos
export const S_tasks: React.FC<P> = ({t}) => {
  const items: [string, string, number, number, number][] = [['google-gmail', 'Draft emails', 8.3, 230, 300], ['google-calendar', 'Set meetings', 9.3, 1050, 260], ['instagram-icon', 'Post on Instagram', 10.2, 160, 600], ['youtube-icon', 'Edit videos', 11.2, 1110, 560], ['meta-icon', 'Ads for clients', 12.1, 640, 790]];
  return <AbsoluteFill>
    <Abs x={0} y={110} w={W} style={{textAlign: 'center'}}><In t={t} at={8.15}><Kicker>All of this</Kicker></In></Abs>
    {items.map(([k, l, at, x, y], i) => <Abs key={l} x={x} y={y}>
      <In t={t} at={at} dy={70} scale={0.8}><div style={{transform: `rotate(${(i % 2 ? 1.6 : -1.6) + Math.sin(t * 1.2 + i) * 0.7}deg) translateY(${Math.sin(t * 1.4 + i * 1.7) * 7}px)`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 22, background: PAPER, borderRadius: 28, padding: '20px 32px 20px 20px', boxShadow: shadowHi}}><LogoTile k={k} s={92} /><Txt size={42} weight={800}>{l}</Txt></div>
      </div></In>
    </Abs>)}
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 13.8 one line → Muse does it
export const S_oneLine: React.FC<P> = ({t}) => (
  <Abs x={GL - 20} y={120} w={860}>
    <Head t={t} at={14.0} text="I don't do it *myself.*" size={64} width={860} />
    <div style={{height: 26}} />
    <In t={t} at={15.6} dy={60}><MuseApp t={t} w={860} h={640} side={false} msgs={[
      {at: 15.9, me: true, text: 'Draft the client email and set tomorrow’s meeting'},
      {at: 16.9, typing: 0.6, steps: [['google-gmail', 'Writing draft in Gmail', 16.9], ['google-calendar', 'Creating calendar event', 17.5]], text: 'On it. Both done ✓'},
    ]} /></In>
  </Abs>
);

// ---------------------------------------------------------------- 19.8 name reveal: the mascot
export const S_name: React.FC<P> = ({t}) => {
  const p = sp(t, 19.95, 12);
  return <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
    <div style={{position: 'absolute', width: 1100, height: 1100, borderRadius: '50%', background: 'radial-gradient(circle, rgba(16,76,228,0.10), transparent 62%)', transform: `scale(${p})`}} />
    <div style={{display: 'flex', alignItems: 'center', gap: 70}}>
      <Mascot t={t} at={19.85} h={640} wave />
      <div>
        <div style={{transform: `translateY(${(1 - sp(t, 20.3, 12)) * 80}px)`, opacity: Math.min(1, sp(t, 20.3, 12) * 1.5)}}><Wordmark h={230} /></div>
        <div style={{height: 26}} />
        <In t={t} at={20.8}><Pill tone="ink" size={36}>my AI employee</Pill></In>
      </div>
    </div>
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 36.5 real people, same problem
export const S_who: React.FC<P> = ({t}) => {
  const ppl: [string, string, number, number][] = [['owner', 'Business owner', 37.0, 2], ['freelancer', 'Freelancer', 38.0, 4], ['creator', 'Creator', 38.7, 0]];
  const up = ease(t, 40.1, 40.8);
  const tip = ease(t, 40.6, 41.6);
  return <AbsoluteFill>
    <Abs x={0} y={100} w={W} style={{textAlign: 'center'}}><In t={t} at={36.6}><Kicker>Same problem</Kicker></In></Abs>
    <div style={{position: 'absolute', top: 170 - up * 20, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 34, transform: `scale(${1 - up * 0.22})`, transformOrigin: '50% 0%'}}>
      {ppl.map(([n, l, at, from]) => <In key={l} t={t} at={at} dy={90} scale={0.9}><Stock name={n} at={36.4} dur={6.5} from={from} w={540} h={600} r={32} label={l} /></In>)}
    </div>
    <In t={t} at={40.3} style={{position: 'absolute', left: 560, top: 680, width: 800}}>
      <svg width={800} height={330} viewBox="0 0 800 330">
        <g transform={`rotate(${-10 * tip} 400 70)`}>
          <line x1={110} y1={70} x2={690} y2={70} stroke={INK} strokeWidth={10} strokeLinecap="round" />
          <rect x={20} y={90} width={220} height={110} rx={24} fill={CLAY} />
          <text x={130} y={157} textAnchor="middle" fontFamily="Pop" fontWeight={800} fontSize={36} fill="#fff">WORK</text>
          <rect x={590} y={90} width={160} height={80} rx={20} fill={SAND} />
          <text x={670} y={142} textAnchor="middle" fontFamily="Pop" fontWeight={800} fontSize={30} fill={INK}>TIME</text>
        </g>
        <path d="M400 70 L360 300 L440 300 Z" fill={INK} />
      </svg>
    </In>
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 42.15 daily grind — real logos
export const S_grind: React.FC<P> = ({t}) => {
  const items: [string, string, string, number][] = [['instagram-icon', 'Post on Instagram', 'again today', 42.4], ['google-gmail', 'Check Gmail', '47 unread', 43.6], ['google-calendar', 'Remember meetings', '3 today', 44.4], ['whatsapp-icon', 'Follow up customers', '12 pending replies', 47.0], ['google-pay-icon', 'Payment reminders', '₹68,500 due', 48.3]];
  return <Abs x={GL} y={90} w={COLW}>
    <In t={t} at={42.25}><Kicker>Every single day</Kicker></In>
    <div style={{height: 24}} />
    <div style={{display: 'flex', flexDirection: 'column', gap: 14}}>{items.map(([k, l, sub, at], i) => <In key={l} t={t} at={at} dx={90}><div style={{marginLeft: i * 16}}><LRow k={k} label={l} sub={sub} size={30} /></div></In>)}</div>
  </Abs>;
};

// ---------------------------------------------------------------- 50.3 getting paid, then team costs organised
export const S_team: React.FC<P> = ({t}) => {
  const pend: [string, string][] = [['Sharma Traders', '₹25,000'], ['Glow Salon', '₹18,500'], ['FitZone Gym', '₹25,000']];
  const costs: [string, string, string, number, string][] = [['team', 'Salary', 'every month', 54.4, '₹45,000'], ['training', 'Training', 'every new hire', 55.4, '₹15,000'], ['management', 'Management', 'hours of your own time', 56.4, '10 hrs/wk']];
  return <AbsoluteFill>
    <Win2 t={t} a={50.3} b={52.8}>
      <Abs x={150} y={250} w={720}>
        <Head t={t} at={50.4} text="The day ends." size={80} />
        <Head t={t} at={51.1} text="Still not *paid.*" size={80} />
      </Abs>
      <Abs x={1000} y={170} w={700}>
        <In t={t} at={50.6} dy={70}><div style={{borderRadius: 26, background: '#fff', boxShadow: shadowHi, padding: 30}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 12}}><Logo k="google-pay-icon" s={40} /><Txt size={26} weight={800}>Payments to collect</Txt></div>
          <div style={{height: 14}} />
          {pend.map(([n, a], i) => <In key={n} t={t} at={50.9 + i * 0.3}><div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '16px 0', borderBottom: i < 2 ? `1px solid ${SAND}` : 'none'}}>
            <div style={{width: 48, height: 48, borderRadius: 24, background: SAND, display: 'grid', placeItems: 'center', fontFamily: 'Pop', fontWeight: 800, fontSize: 20}}>{n[0]}</div>
            <Txt size={24} weight={700} style={{flex: 1}}>{n}</Txt><Txt size={24} weight={800}>{a}</Txt>
            <div style={{padding: '6px 14px', borderRadius: 10, background: '#fdecea', color: '#d93025', fontFamily: 'Pop', fontWeight: 800, fontSize: 16}}>OVERDUE</div>
          </div></In>)}
        </div></In>
      </Abs>
    </Win2>
    <Win2 t={t} a={52.8} b={99}>
      <Abs x={0} y={110} w={W} style={{textAlign: 'center'}}><Head t={t} at={52.9} text="Hire a team? Then *costs* add up" size={64} align="center" width={1700} /></Abs>
      <div style={{position: 'absolute', top: 270, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 34}}>
        {costs.map(([clip, l, sub, at, amt]) => <In key={l} t={t} at={at} dy={90}><div style={{width: 520, borderRadius: 32, background: '#fff', boxShadow: shadowHi, overflow: 'hidden'}}>
          <Stock name={clip} at={52.8} dur={7} w={520} h={340} r={0} />
          <div style={{padding: '22px 28px'}}><div style={{display: 'flex', alignItems: 'baseline'}}><Txt size={36} weight={800} style={{flex: 1}}>{l}</Txt><Txt size={30} weight={800} color={CLAY}>{amt}</Txt></div><Txt size={22} color={MUTED}>{sub}</Txt></div>
        </div></In>)}
      </div>
      <Abs x={0} y={900} w={W} style={{textAlign: 'center'}}><In t={t} at={57.4}><Pill tone="ink" size={30}>= ₹60,000+ every month, before any profit</Pill></In></Abs>
    </Win2>
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 63.8 yes + Muse card
export const S_yes: React.FC<P> = ({t}) => (
  <Abs x={GR} y={210} w={COLW}>
    <In t={t} at={63.9}><Kicker>My answer</Kicker></In>
    <div style={{fontFamily: 'Pop', fontWeight: 800, fontSize: 210, color: CLAY, letterSpacing: -6, lineHeight: 1, transform: `scale(${0.6 + 0.4 * sp(t, 64.3, 10)})`, transformOrigin: 'left center', opacity: t > 64.2 ? 1 : 0}}>Yes.</div>
    <In t={t} at={65.5}><Txt size={44} weight={800}>I'm the real proof.</Txt></In>
    <div style={{height: 40}} />
    <In t={t} at={67.1} dy={60}><div style={{display: 'flex', alignItems: 'center', gap: 26, background: '#fff', borderRadius: 30, padding: '20px 34px 20px 20px', boxShadow: shadowHi, width: 640}}>
      <div style={{width: 150, height: 150, borderRadius: 26, background: '#eef2fd', display: 'grid', placeItems: 'end center', overflow: 'hidden'}}><Mascot t={t} at={67.2} h={150} /></div>
      <div><Wordmark h={70} /><Txt size={28} color={MUTED} style={{marginTop: 6}}>Personal AI agent</Txt></div>
    </div></In>
  </Abs>
);

// ---------------------------------------------------------------- 68.8 ChatGPT gives answers, Muse finishes tasks
export const S_chatgpt: React.FC<P> = ({t}) => {
  const w = ease(t, 70.0, 70.6);
  return <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 50}}>
    <In t={t} at={68.9} dx={-80}><div style={{width: 640, height: 600, borderRadius: 34, background: '#fff', boxShadow: shadow, padding: 46, opacity: 1 - 0.4 * w, transform: `scale(${1 - 0.05 * w})`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18}}><Logo k="openai-icon" s={70} /><Txt size={48} weight={800}>ChatGPT</Txt></div>
      <Txt size={26} color={MUTED} style={{marginTop: 8}}>and tools like it</Txt>
      <div style={{marginTop: 34, background: '#f4f4f4', borderRadius: 20, padding: 24}}><Txt size={24} weight={500} color="#333">"Here are 5 tips to write a payment reminder email…"</Txt></div>
      <div style={{marginTop: 30, display: 'flex', alignItems: 'center', gap: 14}}><Txt size={40} weight={800}>→ Answers</Txt></div>
    </div></In>
    <In t={t} at={69.6} scale={0.6}><Txt size={56} color={MUTED} weight={800}>vs</Txt></In>
    <In t={t} at={70.0} dx={80}><div style={{width: 640, height: 600, borderRadius: 34, background: INK, boxShadow: shadowHi, padding: 46, transform: `scale(${1 + 0.04 * w})`, position: 'relative', overflow: 'hidden'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18}}><MuseAvatar s={74} /><div style={{background: '#fff', borderRadius: 14, padding: '6px 14px'}}><Wordmark h={50} /></div></div>
      <div style={{marginTop: 40, display: 'flex', flexDirection: 'column', gap: 12}}>{([['google-gmail', 'Opened Gmail'], ['google-docs', 'Wrote the reminder'], ['google-calendar', 'Set follow-up']] as [string, string][]).map(([k, l], i) => <In key={l} t={t} at={70.4 + i * 0.35}><div style={{display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(255,255,255,0.08)', borderRadius: 16, padding: '12px 16px'}}><Logo k={k} s={32} /><Txt size={24} color={BG} weight={600} style={{flex: 1}}>{l}</Txt><Check s={26} /></div></In>)}</div>
      <div style={{marginTop: 28}}><Txt size={40} color={CLAY2} weight={800}>→ Complete tasks</Txt></div>
    </div></In>
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 73.9 order food → Zomato
const ZomatoScreen: React.FC<P & {at: number}> = ({t, at}) => {
  const placed = t > at + 2.0;
  return <Phone w={400}>
    <div style={{position: 'absolute', inset: 0, background: '#fff'}} />
    <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 150, background: '#e23744', padding: '60px 22px 0', display: 'flex', alignItems: 'center', gap: 12}}><Logo k="zomato" s={40} style={{filter: 'brightness(0) invert(1)'}} /><Txt size={30} color="#fff" weight={800} style={{fontStyle: 'italic'}}>zomato</Txt></div>
    <div style={{position: 'absolute', top: 166, left: 18, right: 18}}>
      <Stock name="pizza" at={73.9} dur={6.6} w={364} h={220} r={18} />
      <Txt size={24} weight={800} style={{marginTop: 14}}>La Pino'z Pizza</Txt>
      <Txt size={17} color={MUTED}>Margherita · Large · Extra cheese</Txt>
      <div style={{display: 'flex', alignItems: 'center', marginTop: 10}}><div style={{background: '#24963f', color: '#fff', borderRadius: 8, padding: '2px 8px', fontFamily: 'Pop', fontWeight: 800, fontSize: 16}}>4.3 ★</div><Txt size={17} color={MUTED} style={{marginLeft: 10}}>25–30 min</Txt></div>
      <div style={{marginTop: 26, borderRadius: 18, padding: 18, background: placed ? '#e8f5ec' : '#fff5f6', border: `2px solid ${placed ? '#24963f' : '#e23744'}`}}>
        {placed ? <><div style={{display: 'flex', alignItems: 'center', gap: 10}}><Check s={30} c="#24963f" /><Txt size={24} weight={800} color="#24963f">Order placed</Txt></div><Txt size={17} color={MUTED} style={{marginTop: 6}}>Paid ₹349 · Arriving in 28 min</Txt><div style={{marginTop: 12, height: 8, borderRadius: 4, background: '#cfe9d7'}}><div style={{width: `${20 + 60 * ease(t, at + 2, at + 6)}%`, height: '100%', borderRadius: 4, background: '#24963f'}} /></div></>
          : <div style={{display: 'flex', alignItems: 'center'}}><Txt size={22} weight={800} style={{flex: 1}}>₹349</Txt><div style={{background: '#e23744', color: '#fff', borderRadius: 12, padding: '10px 20px', fontFamily: 'Pop', fontWeight: 800, fontSize: 18}}>Place order</div></div>}
      </div>
    </div>
  </Phone>;
};
export const S_zomato: React.FC<P> = ({t}) => (
  <AbsoluteFill>
    <Abs x={120} y={140}><In t={t} at={73.9} dy={60}><MuseApp t={t} w={1000} h={800} space="Personal" msgs={[
      {at: 74.1, me: true, text: 'Order food for me'},
      {at: 75.2, typing: 0.6, text: 'Ordering your usual from Zomato 🍕', steps: [['zomato', 'Opening Zomato', 77.4], ['zomato', 'Picking your usual: Margherita, Large', 78.2], ['google-pay-icon', 'Paying ₹349 & placing order', 79.0]]},
    ]} /></In></Abs>
    <Abs x={1260} y={70}><In t={t} at={77.3} dx={120}><ZomatoScreen t={t} at={77.4} /></In></Abs>
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 80.35 300+ connectors, real logos in depth
const CONN = ['google-gmail', 'google-calendar', 'instagram-icon', 'whatsapp-icon', 'google-drive', 'google-meet', 'slack-icon', 'notion-icon', 'youtube-icon', 'facebook', 'linkedin-icon', 'shopify', 'stripe', 'paypal', 'figma', 'zoom-icon', 'trello', 'hubspot', 'salesforce', 'dropbox', 'github-icon', 'spotify-icon', 'airbnb-icon', 'telegram', 'discord-icon', 'asana-icon', 'jira', 'microsoft-teams', 'google-pay-icon', 'google-maps', 'google-analytics', 'wordpress-icon', 'airtable', 'zapier-icon', 'calendly-icon', 'google-sheets', 'google-docs', 'tiktok-icon', 'pinterest', 'mailchimp-freddie', 'webflow', 'clickup', 'miro-icon', 'loom-icon', 'twilio-icon', 'zendesk-icon', 'quickbooks', 'zomato', 'blinkit', 'swiggy', 'razorpay', 'paytm', 'phonepe'];
export const S_connectors: React.FC<P> = ({t}) => {
  const n = Math.round(300 * ease(t, 80.5, 82.2));
  return <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
    {CONN.map((k, i) => {
      const depth = (i * 0.618) % 1; // 0 far … 1 near
      const ang = i * 2.399 + (t - 80.35) * (0.05 + depth * 0.06);
      const rad = 360 + ((i * 37) % 9) * 40;
      const p = sp(t, 80.45 + (i % 18) * 0.04, 14);
      const s = 56 + depth * 70;
      const x = W / 2 + Math.cos(ang) * rad * 1.5 * Math.min(1.2, p);
      const y = H / 2 + Math.sin(ang) * rad * 0.82 * Math.min(1.2, p);
      const bg = ['zomato', 'swiggy', 'razorpay', 'paytm', 'phonepe'].includes(k);
      return <div key={k} style={{position: 'absolute', left: x - s / 2, top: y - s / 2, opacity: Math.min(1, p) * (0.45 + 0.55 * depth), filter: depth < 0.3 ? `blur(${(0.3 - depth) * 8}px)` : undefined, zIndex: Math.round(depth * 10)}}>
        {k === 'blinkit' ? <Blinkit s={s} /> : k === 'zomato' ? <Zomato s={s} /> : <div style={{width: s, height: s, borderRadius: s * 0.24, background: '#fff', boxShadow: shadow, display: 'grid', placeItems: 'center'}}><Logo k={k} s={s * 0.58} style={bg ? undefined : undefined} /></div>}
      </div>;
    })}
    <div style={{textAlign: 'center', zIndex: 20, background: 'radial-gradient(circle, rgba(250,249,245,0.95) 40%, rgba(250,249,245,0) 70%)', padding: '60px 120px'}}>
      <div style={{fontFamily: 'Pop', fontWeight: 800, fontSize: 230, color: INK, letterSpacing: -8, lineHeight: 1}}>{n}<span style={{color: CLAY}}>+</span></div>
      <In t={t} at={81.0}><Txt size={46} weight={800}>apps Muse can use</Txt></In>
    </div>
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 83.9 doesn't just… actually does (live apps)
const IGEdit: React.FC<P & {at: number; post: number; w?: number}> = ({t, at, post, w = 860}) => {
  const ph = ease(t, at, post);
  const posted = t > post;
  return <div style={{display: 'flex', gap: 26, alignItems: 'flex-start'}}>
    <Phone w={290}>
      <Stock name="reel" at={at - 1} dur={12} w={290 * 0.94} h={290 * 2.08 * 0.955} r={0} />
      <div style={{position: 'absolute', left: 14, right: 14, top: 120, textAlign: 'center', fontFamily: 'Pop', fontWeight: 800, fontSize: 26, color: '#fff', textShadow: '0 3px 10px rgba(0,0,0,0.6)', opacity: ease(t, at + 0.8, at + 1.1)}}>{typed('5 tasks I automated', t, at + 0.8, at + 1.8)}</div>
      {posted && <div style={{position: 'absolute', left: 12, right: 12, top: 60, background: 'rgba(255,255,255,0.95)', borderRadius: 16, padding: '10px 12px', display: 'flex', gap: 8, alignItems: 'center', transform: `translateY(${(1 - sp(t, post, 14)) * -80}px)`}}><Logo k="instagram-icon" s={28} /><Txt size={15} weight={700}>Your reel is live · 1,284 views</Txt></div>}
    </Phone>
    <div style={{flex: 1, borderRadius: 22, background: '#1d1d1f', padding: 22, boxShadow: shadowHi}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 10}}><Logo k="instagram-icon" s={28} /><Txt size={18} color="#fff" weight={700}>Editing · reel_final.mp4</Txt><div style={{flex: 1}} /><div style={{padding: '6px 14px', borderRadius: 10, background: posted ? '#22c55e' : '#3a3a3c', color: '#fff', fontFamily: 'Pop', fontWeight: 800, fontSize: 15}}>{posted ? 'Posted ✓' : 'Rendering…'}</div></div>
      {[['Video', '#5e5ce6', [0, 0.32, 0.62]], ['Captions', CLAY, [0.05, 0.3, 0.55, 0.8]], ['Motion', '#30d158', [0.12, 0.5]], ['Music', '#ff9f0a', [0]]].map(([l, c, xs], ri) => <div key={String(l)} style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 14}}>
        <Txt size={14} color="#a1a1a6" weight={700} style={{width: 74}}>{l as string}</Txt>
        <div style={{flex: 1, height: 34, position: 'relative', background: '#2c2c2e', borderRadius: 8}}>
          {(xs as number[]).map((x, j) => { const vis = ease(t, at + 0.3 + ri * 0.25 + j * 0.2, at + 0.6 + ri * 0.25 + j * 0.2); return <div key={j} style={{position: 'absolute', left: `${x * 100}%`, width: `${(ri === 3 ? 100 : ri === 1 ? 20 : 28) * vis}%`, top: 3, bottom: 3, borderRadius: 6, background: c as string, opacity: 0.9}} />; })}
        </div>
      </div>)}
      <div style={{position: 'relative', height: 8, marginTop: 12, marginLeft: 84}}><div style={{position: 'absolute', left: `${ph * 100}%`, top: -168, width: 3, height: 176, background: '#fff', borderRadius: 2}} /></div>
    </div>
  </div>;
};
export const S_doesnt: React.FC<P> = ({t}) => {
  const head = (a: number, b: number, no: string, yes: string, at2: number) => <Win2 t={t} a={a} b={b} dy={30}>
    <Abs x={GL - 40} y={96} w={880}><div style={{display: 'flex', alignItems: 'center', gap: 16}}>
      <div style={{position: 'relative'}}><Txt size={32} color={MUTED} weight={700}>{no}</Txt><div style={{position: 'absolute', left: -4, right: -4, top: '52%', height: 5, background: CLAY, borderRadius: 3, transform: `scaleX(${ease(t, at2, at2 + 0.4)})`, transformOrigin: 'left'}} /></div>
    </div><In t={t} at={at2}><Txt size={46} weight={800} style={{marginTop: 6}}>{yes}</Txt></In></Abs>
  </Win2>;
  return <AbsoluteFill>
    {head(83.9, 88.7, 'Doesn’t just write emails', 'Drafts them in your Gmail', 86.0)}
    <Win2 t={t} a={84.6} b={88.7}><Abs x={GL - 40} y={290}><GmailDraft t={t} at={86.1} w={860} to="client@sharmatraders.in" subject="Proposal for WhatsApp automation" body={'Hi Mr. Sharma,\nAs discussed, sharing the proposal for your WhatsApp automation setup. Happy to walk you through it tomorrow.'} dur={2.4} /></Abs></Win2>
    {head(88.7, 94.9, 'Doesn’t just talk about meetings', 'Creates the event + Meet link', 89.8)}
    <Win2 t={t} a={89.0} b={94.9}><Abs x={GL - 40} y={290}><GCal t={t} at={89.9} meet={91.9} w={860} h={560} title="WhatsApp Automation · Client" /></Abs>
      <Abs x={1560} y={560}><In t={t} at={92.4} dx={80}><LockScreen t={t} w={280} time="10:30" notifs={[{at: 92.7, app: 'Calendar', title: 'WhatsApp Automation', body: 'in 30 min · Join with Google Meet', icon: <Logo k="google-calendar" s={24} />}]} /></In></Abs></Win2>
    {head(94.9, 99.9, 'Doesn’t just suggest captions', 'Edits the video & posts it', 96.8)}
    <Win2 t={t} a={95.2} b={99.9}><Abs x={GL - 40} y={290} w={880}><IGEdit t={t} at={96.0} post={98.6} /></Abs></Win2>
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 99.9 chatbot vs AI employee
export const S_vs: React.FC<P> = ({t}) => {
  const w = ease(t, 101.2, 101.8);
  return <AbsoluteFill style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 50}}>
    <In t={t} at={100.0} dx={-80}><div style={{opacity: 1 - 0.4 * w, transform: `scale(${1 - 0.05 * w})`}}>
      <Txt size={44} weight={800} style={{marginBottom: 16}}>Chatbot <span style={{color: MUTED, fontWeight: 600}}>talks</span></Txt>
      <Win w={700} h={560} title={<span style={{display: 'flex', alignItems: 'center', gap: 10}}><Logo k="openai-icon" s={22} />Chatbot</span>}>
        <div style={{padding: 26, display: 'flex', flexDirection: 'column', gap: 16}}>
          <div style={{alignSelf: 'flex-end', background: '#f0f0f0', borderRadius: 18, padding: '12px 18px'}}><Txt size={20} weight={500}>Set a meeting with Sharma ji tomorrow</Txt></div>
          <div style={{background: '#fff', padding: '4px 0'}}><Txt size={20} weight={500} color="#333">{typed('Sure! Here’s how you can set it up: 1. Open Google Calendar 2. Click “Create” 3. Add a title and time 4. Add a Google Meet link 5. Invite Sharma ji…', t, 100.4, 102.4)}</Txt></div>
          <Txt size={18} color="#d93025" weight={700}>You still do all the clicks.</Txt>
        </div>
      </Win>
    </div></In>
    <In t={t} at={101.2} dx={80}><div style={{transform: `scale(${1 + 0.03 * w})`}}>
      <Txt size={44} weight={800} style={{marginBottom: 16}}>AI employee <span style={{color: MBLUE}}>does</span></Txt>
      <MuseApp t={t} w={700} h={560} side={false} msgs={[{at: 101.3, me: true, text: 'Set a meeting with Sharma ji tomorrow'}, {at: 101.6, steps: [['google-calendar', 'Event created · 11 AM', 101.6], ['google-meet', 'Meet link added', 101.9], ['google-gmail', 'Invite sent to Sharma ji', 102.2]]}]} />
    </div></In>
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 102.95 examples intro (centre)
export const S_examples: React.FC<P> = ({t}) => (
  <>
    <Abs x={0} y={100} w={W} style={{textAlign: 'center'}}>
      <In t={t} at={103.0}><Kicker>Proof</Kicker></In>
      <div style={{display: 'flex', justifyContent: 'center'}}><Head t={t} at={103.2} text="My *real* examples" size={92} align="center" width={1400} /></div>
    </Abs>
    <Abs x={0} y={890} w={W}><In t={t} at={105.3}><div style={{display: 'flex', justifyContent: 'center'}}><div style={{display: 'flex', alignItems: 'center', gap: 14, background: '#fff', borderRadius: 22, padding: '12px 26px 12px 14px', boxShadow: shadowHi}}><MuseAvatar s={54} /><Txt size={28} weight={700}>All made with</Txt><Wordmark h={44} /></div></div></In></Abs>
  </>
);
const ExTag: React.FC<P & {at: number; n: number; label: string; logo?: React.ReactNode}> = ({t, at, n, label, logo}) => (
  <In t={t} at={at}><div style={{display: 'flex', alignItems: 'center', gap: 16, whiteSpace: 'nowrap'}}>
    <div style={{fontFamily: 'Pop', fontWeight: 800, fontSize: 28, color: '#fff', background: CLAY, borderRadius: 14, padding: '6px 16px'}}>Example {n}</div>
    {logo}<Txt size={40} weight={800}>{label}</Txt>
  </div></In>
);

// ---------------------------------------------------------------- 107 example 1: meetings
export const S_meeting: React.FC<P> = ({t}) => (
  <AbsoluteFill>
    <Abs x={GR} y={118} w={COLW}><ExTag t={t} at={107.1} n={1} label="Meetings" logo={<Logo k="google-calendar" s={44} />} /></Abs>
    <Win2 t={t} a={108.4} b={111.4}><Abs x={GR} y={220}><MuseApp t={t} w={810} h={460} side={false} msgs={[{at: 108.6, me: true, text: 'Meeting tomorrow 11 AM on WhatsApp Automation'}, {at: 109.7, typing: 0.5, steps: [['google-calendar', 'Creating event', 109.8], ['google-meet', 'Adding Meet link', 110.4]]}]} /></Abs></Win2>
    <Win2 t={t} a={111.4} b={118.3}><Abs x={GR} y={220}><GCal t={t} at={111.6} meet={113.7} w={810} h={560} title="WhatsApp Automation" /></Abs>
      <Abs x={GR + 520} y={300}><In t={t} at={114.6} dx={90}><LockScreen t={t} w={300} time="10:30" notifs={[
        {at: 115.0, app: 'Calendar', title: 'WhatsApp Automation', body: '11:00 AM · in 30 min · Google Meet', icon: <Logo k="google-calendar" s={26} />},
        {at: 116.0, app: 'Muse', title: 'Your prep note is ready', body: 'Agenda, client goals & pricing', icon: <MuseAvatar s={30} />},
      ]} /></In></Abs></Win2>
    <Win2 t={t} a={118.3} b={123.0}><Abs x={GR} y={230} w={810}><div style={{borderRadius: 28, background: '#fff', boxShadow: shadowHi, padding: 34}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14}}><MuseAvatar s={50} /><Txt size={30} weight={800}>Talking points · WhatsApp Automation</Txt></div>
      <div style={{height: 18}} />
      {['Client’s goal: reply to every lead in 5 min', 'Show auto follow-up + reminders demo', 'Pricing: setup fee + monthly support', 'Next step: send proposal same day'].map((x, i) => <In key={x} t={t} at={118.6 + i * 0.45}><div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '12px 0', borderBottom: i < 3 ? `1px solid ${SAND}` : 'none'}}><Check s={30} c={SAGE} /><Txt size={25} weight={600}>{x}</Txt></div></In>)}
      <In t={t} at={120.8}><Txt size={22} color={MUTED} style={{marginTop: 14}}>Walk in prepared, without preparing.</Txt></In>
    </div></Abs></Win2>
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 123.1 example 2: payment reminder → Gmail draft → paid
export const S_email: React.FC<P> = ({t}) => (
  <AbsoluteFill>
    <Abs x={150} y={150} w={640}>
      <ExTag t={t} at={123.2} n={2} label="Payment reminder" logo={<Logo k="google-gmail" s={44} />} />
      <div style={{height: 26}} />
      <In t={t} at={123.6} dy={50}><MuseApp t={t} w={640} h={440} side={false} msgs={[{at: 123.8, me: true, text: 'Send Rahul a payment reminder for invoice #142'}, {at: 125.0, typing: 0.5, steps: [['google-gmail', 'Draft ready in Gmail', 125.6]]}]} /></In>
      <div style={{height: 24}} />
      <Head t={t} at={130.9} text="Sending is *my* call." size={54} />
    </Abs>
    <Abs x={880} y={150}><In t={t} at={125.6} dy={80}><GmailDraft t={t} at={126.1} w={900} to="rahul@brightinteriors.in" subject="Gentle reminder · Invoice #142" body={'Hi Rahul,\nHope you’re doing well. A quick reminder that invoice #142 for ₹25,000 is due this Friday. Payment link below. Thank you!'} dur={3.6} send={132.0} /></In>
      <Cursor t={t} path={[[130.6, 600, 560], [131.6, 70, 452]]} clicks={[131.9]} /></Abs>
    <Abs x={1330} y={600}>{t > 132.3 && <PaymentCard t={t} at={132.4} amount="₹25,000" from="Rahul" />}</Abs>
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 133.8 example 3: Instagram, live edit
export const S_insta: React.FC<P> = ({t}) => (
  <Abs x={GL - 40} y={84} w={880}>
    <ExTag t={t} at={133.9} n={3} label="Instagram" logo={<Logo k="instagram-icon" s={44} />} />
    <div style={{height: 24}} />
    <In t={t} at={134.6} dy={50}><div style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20}}><div style={{background: MBLUE, color: '#fff', borderRadius: '20px 20px 6px 20px', padding: '12px 20px', fontFamily: 'Pop', fontWeight: 600, fontSize: 22}}>Here’s my raw video. Edit it.</div><Txt size={18} color={MUTED}>raw_clip.mov · 2:14</Txt></div></In>
    <In t={t} at={137.5} dy={60}><IGEdit t={t} at={137.8} post={144.8} /></In>
    <div style={{display: 'flex', gap: 12, marginTop: 20, flexWrap: 'wrap'}}>{([['Captions', 139.0], ['Motion graphics', 139.6], ['Cover frame', 142.4], ['Thumbnail', 143.4], ['Updated me in 1 hour', 145.3]] as [string, number][]).map(([l, at]) => <In key={l} t={t} at={at} scale={0.7}><Pill tone={l.startsWith('Updated') ? 'ink' : 'sage'} size={22}>{!l.startsWith('Updated') && '✓ '}{l}</Pill></In>)}</div>
  </Abs>
);

// ---------------------------------------------------------------- 147.6 example 4: late night → Blinkit
const BlinkitScreen: React.FC<P & {at: number}> = ({t, at}) => {
  const items: [string, string, string][] = [['🥔', 'Lay’s Magic Masala', '₹20'], ['🥤', 'Coca-Cola 750 ml', '₹40'], ['🍫', 'Dairy Milk Silk', '₹90']];
  const placed = t > at + 1.6;
  return <Phone w={400}>
    <div style={{position: 'absolute', inset: 0, background: '#fff'}} />
    <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 170, background: '#f8cb46', padding: '58px 22px 0'}}>
      <Txt size={30} weight={800}>blink<span style={{color: '#0c831f'}}>it</span></Txt><Txt size={18} weight={700}>Delivery in 10 minutes</Txt>
    </div>
    <div style={{position: 'absolute', top: 186, left: 18, right: 18}}>
      {items.map(([e, n, p], i) => <div key={n} style={{display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid #f0f0f0', opacity: Math.min(1, (t - (at - 1.2 + i * 0.3)) * 4)}}>
        <div style={{width: 56, height: 56, borderRadius: 12, background: '#f6f6f6', display: 'grid', placeItems: 'center', fontSize: 30}}>{e}</div><Txt size={19} weight={700} style={{flex: 1}}>{n}</Txt><Txt size={19} weight={800}>{p}</Txt></div>)}
      <div style={{marginTop: 22, borderRadius: 18, padding: 18, background: placed ? '#0c831f' : '#f8cb46'}}>
        {placed ? <><div style={{display: 'flex', alignItems: 'center', gap: 10}}><Check s={30} c="#fff" /><Txt size={24} weight={800} color="#fff">Order placed!</Txt></div><Txt size={17} color="#e6f4ea" style={{marginTop: 4}}>Arriving in 9 minutes · ₹150</Txt></>
          : <div style={{display: 'flex', alignItems: 'center'}}><Txt size={22} weight={800} style={{flex: 1}}>₹150</Txt><Txt size={20} weight={800}>Place order →</Txt></div>}
      </div>
    </div>
  </Phone>;
};
export const S_food: React.FC<P> = ({t}) => (
  <AbsoluteFill>
    <Abs x={150} y={150}><ExTag t={t} at={147.7} n={4} label="Late-night craving" logo={<Blinkit s={50} />} /></Abs>
    <Abs x={150} y={250}><In t={t} at={148.0} dy={60}><div style={{position: 'relative'}}><Stock name="night" at={147.6} dur={8} w={820} h={560} r={34} />
      <div style={{position: 'absolute', left: 26, top: 22, background: 'rgba(20,20,19,0.7)', borderRadius: 14, padding: '8px 18px'}}><Txt size={34} color="#fff" weight={800}>11:47 PM 🌙</Txt></div>
      <div style={{position: 'absolute', right: 26, bottom: 26}}><In t={t} at={150.4} dx={40}><div style={{display: 'flex', alignItems: 'center', gap: 10, background: '#fff', borderRadius: 22, padding: '10px 18px 10px 10px', boxShadow: shadowHi}}><MuseAvatar s={44} /><div style={{background: MBLUE, color: '#fff', borderRadius: 16, padding: '8px 16px', fontFamily: 'Pop', fontWeight: 700, fontSize: 22}}>Order it for me</div></div></In></div>
    </div></In></Abs>
    <Abs x={1180} y={90}><In t={t} at={151.6} dx={120}><BlinkitScreen t={t} at={152.6} /></In></Abs>
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 155.2 example 5: website audit
const Gauge: React.FC<{v: number; label: string; c: string; s?: number}> = ({v, label, c, s = 120}) => {
  const r = s / 2 - 10, L = 2 * Math.PI * r;
  return <div style={{textAlign: 'center'}}><svg width={s} height={s}><circle cx={s / 2} cy={s / 2} r={r} fill="none" stroke="#eee" strokeWidth={10} /><circle cx={s / 2} cy={s / 2} r={r} fill="none" stroke={c} strokeWidth={10} strokeDasharray={`${L * v / 100} ${L}`} strokeLinecap="round" transform={`rotate(-90 ${s / 2} ${s / 2})`} /><text x={s / 2} y={s / 2 + 12} textAnchor="middle" fontFamily="Pop" fontWeight={800} fontSize={s * 0.28} fill={INK}>{Math.round(v)}</text></svg><Txt size={18} color={MUTED} weight={700}>{label}</Txt></div>;
};
export const S_audit: React.FC<P> = ({t}) => {
  const scan = ((t - 157) % 1.8) / 1.8;
  const g = (x: number) => x * ease(t, 158.4, 159.4);
  const fixes: [string, string, string, number][] = [['High', 'Homepage takes 6.2s on mobile', '#d93025', 159.6], ['High', 'No WhatsApp / call button', '#d93025', 160.3], ['Med', 'Missing meta descriptions (14 pages)', '#f29900', 161.0], ['Low', 'Hero images not compressed', '#1e8e3e', 161.7]];
  return <AbsoluteFill>
    <Abs x={GR} y={112}><ExTag t={t} at={155.3} n={5} label="Website audit" logo={<Logo k="chrome" s={44} />} /></Abs>
    <Abs x={GR} y={190}><In t={t} at={156.8} dy={60}><Win w={810} h={420} url="glowsalon.in">
      <div style={{padding: 24, display: 'flex', gap: 22}}>
        <div style={{flex: 1}}><div style={{height: 150, borderRadius: 14, background: 'linear-gradient(120deg, #f6d5c8, #e8a48a)', position: 'relative'}}>{t > 159.6 && <div style={{position: 'absolute', inset: -6, border: '4px solid #d93025', borderRadius: 18, opacity: ease(t, 159.6, 159.9)}} />}</div>
          <div style={{height: 16, width: '70%', borderRadius: 8, background: '#eee', marginTop: 16}} /><div style={{height: 16, width: '90%', borderRadius: 8, background: '#eee', marginTop: 10}} /><div style={{height: 16, width: '50%', borderRadius: 8, background: '#eee', marginTop: 10}} /></div>
        <div style={{width: 300, display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center', opacity: ease(t, 158.3, 158.6)}}><Gauge v={g(41)} label="Mobile" c="#d93025" s={130} /><Gauge v={g(62)} label="SEO" c="#f29900" s={130} /><Gauge v={g(78)} label="Access." c="#1e8e3e" s={130} /></div>
      </div>
      {t > 157 && t < 159.5 && <div style={{position: 'absolute', left: 0, right: 0, top: scan * 360, height: 4, background: MBLUE, boxShadow: `0 0 26px ${MBLUE}`}} />}
      <div style={{position: 'absolute', right: 16, bottom: 14, display: 'flex', alignItems: 'center', gap: 8, background: '#fff', borderRadius: 12, padding: '6px 12px', boxShadow: shadow}}><MuseAvatar s={28} /><Txt size={15} weight={700}>{t < 159.3 ? 'Muse is browsing 23 pages…' : 'Audit complete'}</Txt></div>
    </Win></In></Abs>
    <Abs x={GR} y={630} w={810}>
      <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>{fixes.map(([pr, l, c, at]) => <In key={l} t={t} at={at} dx={-50}><div style={{display: 'flex', alignItems: 'center', gap: 14, background: PAPER, borderRadius: 18, padding: '12px 18px', boxShadow: shadow}}>
        <div style={{width: 70, textAlign: 'center', borderRadius: 10, padding: '4px 0', background: c, color: '#fff', fontFamily: 'Pop', fontWeight: 800, fontSize: 18}}>{pr}</div><Txt size={24} weight={700}>{l}</Txt></div></In>)}</div>
      <In t={t} at={163.3}><Txt size={26} weight={700} style={{marginTop: 14}}>Consultants charge good money for this.</Txt></In>
    </Abs>
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 166.3 what else you can automate
export const S_many: React.FC<P> = ({t}) => {
  const tasks: [string, string][] = [['whatsapp-icon', 'Reply to new leads'], ['instagram-icon', 'Daily Instagram post'], ['google-gmail', 'Invoice follow-ups'], ['google-meet', 'Meeting notes'], ['google-sheets', 'Lead list in Sheets'], ['google-calendar', 'Book appointments'], ['google-maps', 'Google review replies'], ['meta-icon', 'Ad creatives'], ['youtube-icon', 'Shorts from long videos'], ['google-docs', 'Quotations & proposals'], ['google-analytics', 'Weekly report'], ['google-drive', 'Organise client files']];
  return <AbsoluteFill>
    <Abs x={0} y={90} w={W} style={{textAlign: 'center'}}><div style={{display: 'flex', justifyContent: 'center'}}><Head t={t} at={166.5} text="So many tasks you can *automate*" size={70} align="center" width={1600} /></div></Abs>
    <div style={{position: 'absolute', top: 240, left: 130, right: 130, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 22}}>
      {tasks.map(([k, l], i) => { const p = sp(t, 166.7 + i * 0.13, 13); return <div key={l} style={{opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 50 + Math.sin(t * 1.6 + i) * 3}px) scale(${0.9 + 0.1 * Math.min(1, p)})`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, background: PAPER, borderRadius: 22, padding: '18px 20px', boxShadow: shadow}}><LogoTile k={k} s={66} /><Txt size={24} weight={700}>{l}</Txt></div></div>; })}
    </div>
    <Abs x={0} y={880} w={W} style={{textAlign: 'center'}}><In t={t} at={169.6}><div style={{display: 'inline-flex', alignItems: 'center', gap: 14}}><MuseAvatar s={50} /><Txt size={32} color={MUTED} weight={700}>And I haven't used its full potential yet.</Txt></div></In></Abs>
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 171.8 you still approve
export const S_clear: React.FC<P> = ({t}) => {
  const strike = ease(t, 175.0, 175.6);
  return <Abs x={GL - 20} y={84} w={840}>
    <In t={t} at={171.9}><Kicker>Let me be clear</Kicker></In>
    <div style={{height: 16}} />
    <In t={t} at={173.1}><div style={{position: 'relative', display: 'inline-block'}}><Txt size={48} color={MUTED} weight={800}>Sleep and get paid 😴</Txt><div style={{position: 'absolute', left: -6, top: '52%', height: 8, width: `${strike * 104}%`, background: CLAY, borderRadius: 4}} /></div></In>
    <In t={t} at={177.0}><Txt size={42} weight={800} style={{marginTop: 10}}>Repetitive work: automated.<br /><span style={{color: CLAY}}>Decisions: still yours.</span></Txt></In>
    <div style={{height: 24}} />
    <div style={{display: 'flex', flexDirection: 'column', gap: 14}}>
      <Approve t={t} at={181.0} ok={182.2} w={820} icon={<LogoTile k="google-gmail" s={70} />} title="Send this email?" sub="Reminder to Rahul · Invoice #142" />
      {t > 183.1 && <Approve t={t} at={183.2} ok={184.4} w={820} icon={<LogoTile k="instagram-icon" s={70} />} title="Publish this reel?" sub="“5 tasks I automated” · 9:00 PM" />}
      {t > 185.4 && <Approve t={t} at={185.5} ok={186.8} w={820} icon={<LogoTile k="google-docs" s={70} />} title="Send the quotation?" sub="FitZone Gym · WhatsApp setup" />}
    </div>
    <div style={{height: 20}} />
    <In t={t} at={187.9}><Pill tone="ink" size={28}>Saves your time. Doesn't take your place.</Pill></In>
  </Abs>;
};

// ---------------------------------------------------------------- 209.5 model 1: local businesses, real footage
const ModelHead: React.FC<P & {at: number; n: number; title: string; x: number; y: number; w?: number; size?: number}> = ({t, at, n, title, x, y, w = 800, size = 60}) => (
  <Abs x={x} y={y} w={w}>
    <In t={t} at={at}><div style={{display: 'flex', alignItems: 'flex-end', gap: 22}}><div style={{fontFamily: 'Pop', fontWeight: 800, fontSize: 140, lineHeight: 0.8, color: CLAY, letterSpacing: -6}}>0{n}</div><Kicker color={MUTED}>Earning model</Kicker></div></In>
    <div style={{height: 20}} />
    <Head t={t} at={at + 0.2} text={title} size={size} width={w} />
  </Abs>
);
export const S_model1: React.FC<P> = ({t}) => {
  const biz: [string, string, number][] = [['salon', 'Salons', 215.6], ['clinic', 'Clinics', 216.2], ['gym', 'Gyms', 216.8], ['travel', 'Travel agencies', 217.3]];
  const shrink = ease(t, 218.2, 219.0);
  return <AbsoluteFill>
    <Win2 t={t} a={209.5} b={215.4}><ModelHead t={t} at={209.6} n={1} title="Automation setup for local businesses" x={150} y={250} w={1000} size={76} />
      <Abs x={150} y={700}><In t={t} at={214.3}><Txt size={34} color={MUTED} weight={700}>Thousands of businesses in your city.</Txt></In></Abs>
      <Abs x={1180} y={180}><In t={t} at={210.4} dx={80}><Mascot t={t} at={210.4} h={620} /></In></Abs></Win2>
    <Win2 t={t} a={215.4} b={999} dy={0}>
      <div style={{position: 'absolute', left: 150 - shrink * 40, top: 150, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22 - shrink * 6, transform: `scale(${1 - shrink * 0.48})`, transformOrigin: '0 0'}}>
        {biz.map(([n, l, at]) => <In key={l} t={t} at={at} scale={0.85}><Stock name={n} at={215.2} dur={11} w={790} h={380} r={28} label={l} /></In>)}
      </div>
      <Abs x={150} y={600}>{shrink > 0 && <div style={{opacity: shrink}}><Txt size={30} weight={800}>Set up for them:</Txt><Txt size={26} color={MUTED} weight={600}>auto follow-ups · appointment reminders</Txt></div>}</Abs>
      <Abs x={1000} y={130}><In t={t} at={218.4} dx={100}><WhatsAppChat t={t} w={330} name="Glow Salon" msgs={[{at: 218.8, text: 'Hi, how much for a haircut + spa?'}, {at: 219.4, me: true, text: 'Hi Priya! Haircut + spa is ₹1,499. Want to book?'}, {at: 220.0, text: 'Yes, tomorrow 4 PM'}, {at: 220.6, me: true, text: 'Booked ✓ I’ll remind you an hour before 😊'}]} /></In></Abs>
      <Abs x={1390} y={260} w={420}>
        <In t={t} at={220.9} dx={60}><div style={{background: INK, borderRadius: 24, padding: 26}}><Txt size={22} color={CLAY2} weight={700}>You charge</Txt><Txt size={40} color={BG} weight={800}>Setup fee</Txt><Txt size={22} color="#cfcdc4" weight={600}>+ monthly support</Txt></div></In>
        <div style={{height: 16}} />
        <In t={t} at={223.7} dx={60}><div style={{background: '#fff', borderRadius: 24, padding: 24, boxShadow: shadow}}><Txt size={24} weight={800}>First, understand what the client needs</Txt></div></In>
      </Abs>
    </Win2>
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 226 model 2: content system
export const S_model2: React.FC<P> = ({t}) => {
  const days = Array.from({length: 28}, (_, i) => i);
  const posts: Record<number, [string, string]> = {1: ['instagram-icon', 'Reel'], 3: ['youtube-icon', 'Short'], 5: ['instagram-icon', 'Carousel'], 8: ['facebook', 'Offer'], 10: ['instagram-icon', 'Reel'], 12: ['linkedin-icon', 'Post'], 15: ['instagram-icon', 'Reel'], 17: ['youtube-icon', 'Short'], 19: ['meta-icon', 'Ad'], 22: ['instagram-icon', 'Story'], 24: ['instagram-icon', 'Reel'], 26: ['youtube-icon', 'Short']};
  const chips: [string, string, number][] = [['youtube-icon', 'Edit videos', 232.0], ['instagram-icon', 'Write captions', 233.4], ['meta-icon', 'Creative ads', 234.4], ['google-calendar', 'Content calendar', 236.4]];
  return <>
    <ModelHead t={t} at={226.2} n={2} title="Content & social media system" x={GL - 20} y={84} w={840} size={52} />
    <Abs x={GL - 20} y={360} w={840}><In t={t} at={228.3}><Txt size={28} weight={700}>Everyone has to post. <span style={{color: CLAY}}>No one has time.</span></Txt></In>
      <div style={{display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap'}}>{chips.map(([k, l, at]) => <In key={l} t={t} at={at} scale={0.7}><div style={{display: 'flex', alignItems: 'center', gap: 10, background: '#fff', borderRadius: 16, padding: '10px 16px', boxShadow: shadow}}><Logo k={k} s={28} /><Txt size={21} weight={700}>{l}</Txt></div></In>)}</div>
    </Abs>
    <Abs x={GL - 20} y={540}><In t={t} at={231.6} dy={60}><div style={{width: 840, borderRadius: 24, background: '#fff', boxShadow: shadowHi, padding: 20}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10}}><Logo k="google-calendar" s={28} /><Txt size={20} weight={800}>Content calendar · January</Txt><div style={{flex: 1}} /><MuseAvatar s={30} /><Txt size={15} color={MUTED}>planned by Muse</Txt></div>
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 6}}>{days.map((d) => { const post = posts[d]; const vis = post ? ease(t, 236.4 + (d / 28) * 1.4, 236.7 + (d / 28) * 1.4) : 0; return <div key={d} style={{height: 62, borderRadius: 10, background: '#f7f6f2', padding: 6, position: 'relative'}}><Txt size={12} color={MUTED}>{d + 1}</Txt>
        {post && <div style={{position: 'absolute', left: 4, right: 4, bottom: 4, display: 'flex', alignItems: 'center', gap: 4, background: '#fff', borderRadius: 7, padding: '3px 5px', boxShadow: '0 2px 6px rgba(0,0,0,0.08)', opacity: vis, transform: `scale(${0.6 + 0.4 * vis})`}}><Logo k={post[0]} s={14} /><Txt size={11} weight={700}>{post[1]}</Txt></div>}</div>; })}</div>
    </div></In></Abs>
  </>;
};

// ---------------------------------------------------------------- 239.2 model 3: audit website, Instagram, WhatsApp
const Issue: React.FC<{x: number; y: number; t: number; at: number; n: number}> = ({x, y, t, at, n}) => t > at ? <div style={{position: 'absolute', left: x, top: y, width: 34, height: 34, borderRadius: 17, background: '#d93025', color: '#fff', display: 'grid', placeItems: 'center', fontFamily: 'Pop', fontWeight: 800, fontSize: 18, transform: `scale(${sp(t, at, 10)})`, boxShadow: '0 4px 10px rgba(217,48,37,0.4)', zIndex: 5}}>{n}</div> : null;
export const S_model3: React.FC<P> = ({t}) => {
  const rep: [string, number][] = [['What’s wrong', 246.6], ['What to fix', 247.4], ['How much it will help', 248.5]];
  const toReport = ease(t, 245.3, 246.0);
  return <AbsoluteFill>
    <ModelHead t={t} at={239.3} n={3} title="Audit & report service" x={150} y={118} w={900} size={60} />
    <div style={{position: 'absolute', left: 150, top: 340, display: 'flex', gap: 26, transform: `scale(${1 - 0.4 * toReport})`, transformOrigin: '0 0'}}>
      <In t={t} at={241.7} dy={60}><div style={{position: 'relative'}}><Win w={520} h={400} url="sharmatraders.in"><div style={{padding: 18}}><div style={{height: 130, borderRadius: 12, background: 'linear-gradient(120deg,#dfe7f7,#b9c9ee)'}} />{[0.8, 0.6, 0.9, 0.5].map((w, i) => <div key={i} style={{height: 14, width: `${w * 100}%`, borderRadius: 7, background: '#eee', marginTop: 12}} />)}</div></Win><Issue x={480} y={70} t={t} at={242.3} n={1} /><Issue x={30} y={230} t={t} at={242.6} n={2} /><Txt size={26} weight={800} style={{marginTop: 12}}>Website</Txt></div></In>
      <In t={t} at={242.6} dy={60}><div style={{position: 'relative'}}><Phone w={250}><div style={{padding: '50px 14px 0'}}><div style={{display: 'flex', alignItems: 'center', gap: 10}}><div style={{width: 60, height: 60, borderRadius: 30, background: 'conic-gradient(#feda75,#d62976,#4f5bd5,#feda75)', padding: 3}}><div style={{width: '100%', height: '100%', borderRadius: '50%', background: '#e8e6dc'}} /></div><div><Txt size={15} weight={800}>glowsalon.akola</Txt><Txt size={12} color={MUTED}>212 posts · 1.8k</Txt></div></div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 3, marginTop: 14}}>{Array.from({length: 12}, (_, i) => <div key={i} style={{aspectRatio: '1', background: ['#e8a48a', '#d9c7b8', '#cfccc2', '#f1d4c7'][i % 4]}} />)}</div></div></Phone>
        <Issue x={210} y={60} t={t} at={243.0} n={3} /><Issue x={20} y={300} t={t} at={243.3} n={4} /><div style={{display: 'flex', alignItems: 'center', gap: 8, marginTop: 12}}><Logo k="instagram-icon" s={28} /><Txt size={26} weight={800}>Profile</Txt></div></div></In>
      <In t={t} at={243.7} dy={60}><div style={{position: 'relative'}}><WhatsAppChat t={t} w={250} name="FitZone Gym" msgs={[{at: 243.8, text: 'Hi, membership price?'}, {at: 244.3, text: 'Hello??'}, {at: 244.8, me: true, text: 'Sorry, saw this now'}]} /><Issue x={210} y={140} t={t} at={244.6} n={5} /><div style={{display: 'flex', alignItems: 'center', gap: 8, marginTop: 12}}><Logo k="whatsapp-icon" s={28} /><Txt size={26} weight={800}>WhatsApp process</Txt></div></div></In>
    </div>
    <Abs x={1000} y={330} w={760}>
      <In t={t} at={245.6} dy={70}><div style={{borderRadius: 28, background: '#fff', boxShadow: shadowHi, padding: 34}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14}}><Logo k="google-docs" s={48} /><div><Txt size={30} weight={800}>Audit report · FitZone Gym</Txt><Txt size={18} color={MUTED}>prepared with Muse</Txt></div></div>
        <div style={{height: 14}} />
        {rep.map(([l, at], i) => <In key={l} t={t} at={at}><div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '12px 0', borderBottom: i < 2 ? `1px solid ${SAND}` : 'none'}}><Check s={30} c={SAGE} /><Txt size={26} weight={700}>{l}</Txt></div></In>)}
      </div></In>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, marginTop: 24}}>
        <In t={t} at={249.7}><Pill tone="sand" size={26}>Audit: free / low price</Pill></In>
        <In t={t} at={251.6} scale={0.5}><svg width={56} height={30}><path d="M0 15h44M34 4l12 11-12 11" fill="none" stroke={CLAY} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /></svg></In>
        <In t={t} at={252.4}><Pill tone="clay" size={26}>Then charge to fix</Pill></In>
      </div>
      <In t={t} at={254.1}><Txt size={26} color={MUTED} weight={700} style={{marginTop: 18}}>I use this model in my own business.</Txt></In>
    </Abs>
  </AbsoluteFill>;
};

// ---------------------------------------------------------------- 264.1 reality check, shown for real
export const S_truth: React.FC<P> = ({t}) => (
  <AbsoluteFill>
    <Abs x={GR} y={110} w={COLW}><In t={t} at={264.2}><Kicker>Reality check</Kicker></In><Head t={t} at={264.4} text="No false hopes." size={62} /></Abs>
    {/* 1 — Muse makes a mistake: wrong time, caught on review */}
    <Win2 t={t} a={267.0} b={271.0}><Abs x={GR} y={260} w={810}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14}}><div style={{background: '#d93025', color: '#fff', borderRadius: 12, padding: '6px 14px', fontFamily: 'Pop', fontWeight: 800, fontSize: 22}}>⚠ Muse can make mistakes</div></div>
      <GCal t={t} at={267.1} w={810} h={470} title="Client call · Sharma ji" err={[267.1, 269.6]} />
      {t > 267.6 && t < 269.6 && <div style={{position: 'absolute', left: 470, top: 300, background: '#fff', borderRadius: 16, padding: '12px 18px', boxShadow: shadowHi, border: '2px solid #d93025'}}><Txt size={20} weight={800} color="#d93025">11 PM? You said 11 AM.</Txt></div>}
      {t > 269.6 && <div style={{position: 'absolute', left: 470, top: 300, background: '#fff', borderRadius: 16, padding: '12px 18px', boxShadow: shadowHi, border: '2px solid #1e8e3e', display: 'flex', gap: 10, alignItems: 'center'}}><Check s={26} c="#1e8e3e" /><Txt size={20} weight={800} color="#1e8e3e">Checked & fixed: 11 AM</Txt></div>}
      <In t={t} at={268.8}><Txt size={28} weight={800} style={{marginTop: 16}}>Always check the important work.</Txt></In>
    </Abs></Win2>
    {/* 2 — approval step */}
    <Win2 t={t} a={271.0} b={272.8}><Abs x={GR} y={300} w={810}>
      <Txt size={40} weight={800} style={{marginBottom: 18}}>So build an <span style={{color: CLAY}}>approval step</span></Txt>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18}}>{['Muse drafts', 'You review', 'Then it goes out'].map((x, i) => <React.Fragment key={x}><In t={t} at={271.2 + i * 0.3}><Pill tone={i === 1 ? 'clay' : 'sand'} size={24}>{x}</Pill></In>{i < 2 && <Txt size={28} color={MUTED}>→</Txt>}</React.Fragment>)}</div>
      <Approve t={t} at={271.3} ok={272.3} w={810} icon={<LogoTile k="google-gmail" s={70} />} title="Send proposal to Sharma ji?" sub="Drafted by Muse · needs your OK" />
    </Abs></Win2>
    {/* 3 — connectors by country */}
    <Win2 t={t} a={272.8} b={277.9}><Abs x={GR} y={280} w={810}>
      <div style={{borderRadius: 28, background: '#fff', boxShadow: shadowHi, padding: 30}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14}}><MuseAvatar s={44} /><Txt size={28} weight={800}>Connectors</Txt><div style={{flex: 1}} /><Txt size={20} color={MUTED} weight={700}>🌐 Region: India</Txt></div>
        {([['google-gmail', 'Gmail', true], ['google-calendar', 'Google Calendar', true], ['whatsapp-icon', 'WhatsApp Business', false], ['zomato', 'Zomato', true], ['stripe', 'Stripe', false]] as [string, string, boolean][]).map(([k, l, ok], i) => <In key={l} t={t} at={273.0 + i * 0.25}><div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '12px 0', borderBottom: i < 4 ? `1px solid ${SAND}` : 'none', opacity: ok ? 1 : 0.75}}>
          {k === 'zomato' ? <Zomato s={40} /> : <Logo k={k} s={40} style={{filter: ok ? undefined : 'grayscale(1)'}} />}<Txt size={24} weight={700} style={{flex: 1}}>{l}</Txt>
          {ok ? <div style={{padding: '6px 14px', borderRadius: 10, background: '#e6f4ea', color: '#1e8e3e', fontFamily: 'Pop', fontWeight: 800, fontSize: 17}}>Connected</div> : <div style={{padding: '6px 14px', borderRadius: 10, background: '#fdecea', color: '#d93025', fontFamily: 'Pop', fontWeight: 800, fontSize: 17}}>Not available in your region</div>}
        </div></In>)}
      </div>
      <In t={t} at={275.3}><Txt size={28} weight={800} style={{marginTop: 18}}>Check first. <span style={{color: CLAY}}>Then promise the client.</span></Txt></In>
    </Abs></Win2>
    {/* 4 — the tool is for everyone */}
    <Win2 t={t} a={277.9} b={999}><Abs x={GR} y={300} w={810}>
      <Txt size={40} weight={800}>The tool is for <span style={{color: MUTED}}>everyone.</span></Txt>
      <Txt size={30} color={MUTED} weight={600} style={{marginTop: 6}}>What sets you apart:</Txt>
      <div style={{display: 'flex', gap: 16, marginTop: 24}}>{([['🤝', 'Clients', 279.6], ['🛡️', 'Trust', 280.6], ['⭐', 'Service', 281.6]] as [string, string, number][]).map(([e, l, at]) => <In key={l} t={t} at={at} dy={60}><div style={{width: 250, borderRadius: 26, background: '#fff', boxShadow: shadowHi, padding: '30px 20px', textAlign: 'center'}}><div style={{fontSize: 60}}>{e}</div><Txt size={34} weight={800} style={{marginTop: 8}}>{l}</Txt></div></In>)}</div>
    </Abs></Win2>
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 283.4 patience (with the mascot)
export const S_patience: React.FC<P> = ({t}) => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 60}}>
      <Mascot t={t} at={283.5} h={480} />
      <div style={{width: 1050}}>
        <In t={t} at={283.5} scale={0.7}><div style={{fontFamily: 'Play', fontStyle: 'italic', fontWeight: 800, fontSize: 180, color: CLAY, lineHeight: 0.6, height: 90}}>“</div></In>
        <Head t={t} at={283.7} text="Understand the truth, start, and stay *patient.*" size={76} width={1050} serif step={0.09} />
        <In t={t} at={286.0}><Txt size={36} color={MUTED} weight={700} style={{marginTop: 20}}>That's who wins.</Txt></In>
      </div>
    </div>
  </AbsoluteFill>
);

// ---------------------------------------------------------------- 287.7 summary, properly
export const S_summary: React.FC<P> = ({t}) => {
  const flip = t > 296.6;
  const hrs = Math.round(12 * ease(t, 292.4, 293.6));
  return <Abs x={GL - 20} y={84} w={840}>
    <In t={t} at={287.8}><Kicker>{flip ? 'Start today' : 'Quick summary'}</Kicker></In>
    <div style={{height: 20}} />
    {!flip && <div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
      <In t={t} at={289.4} dx={70} out={296.2}><LRow k="" label="Automated my repetitive tasks" sub="with Muse" size={30} done={t > 290.4} node={<div style={{display: 'flex'}}>{['google-gmail', 'google-calendar', 'instagram-icon'].map((k, i) => <div key={k} style={{marginLeft: i ? -18 : 0}}><LogoTile k={k} s={60} /></div>)}</div>} /></In>
      <In t={t} at={292.2} dx={70} out={296.2}><LRow k="" label={`Saved ${hrs}+ hours a week`} sub="time back for real work" size={30} done={t > 293.6} node={<div style={{width: 64, height: 64, borderRadius: 16, background: SAND, display: 'grid', placeItems: 'center', fontSize: 34}}>⏱️</div>} /></In>
      <In t={t} at={294.6} dx={70} out={296.2}><LRow k="google-pay-icon" label="Put it to work for earning" sub="clients pay for results" size={30} done={t > 295.6} /></In>
    </div>}
    {flip && <div style={{display: 'flex', flexDirection: 'column', gap: 18}}>
      <In t={t} at={296.8}><Txt size={44} weight={800}>You can start <span style={{color: CLAY}}>today.</span></Txt></In>
      <In t={t} at={298.7} dx={70}><div style={{background: PAPER, borderRadius: 28, padding: 26, boxShadow: shadowHi}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18}}><div style={{width: 70, height: 70, borderRadius: 20, background: CLAY, color: '#fff', fontFamily: 'Pop', fontWeight: 800, fontSize: 40, display: 'grid', placeItems: 'center'}}>1</div><Txt size={34} weight={800}>Automate your own work</Txt></div>
        <div style={{display: 'flex', gap: 12, marginTop: 16, marginLeft: 88}}>{([['google-meet', 'Meetings', 300.4], ['google-gmail', 'Email', 300.8], ['instagram-icon', 'Content', 301.2]] as [string, string, number][]).map(([k, l, at]) => <In key={l} t={t} at={at} scale={0.7}><div style={{display: 'flex', alignItems: 'center', gap: 8, background: '#f6f5f0', borderRadius: 14, padding: '8px 14px'}}><Logo k={k} s={26} /><Txt size={20} weight={700}>{l}</Txt></div></In>)}</div>
      </div></In>
      <In t={t} at={301.9} dx={70}><div style={{background: PAPER, borderRadius: 28, padding: 26, boxShadow: shadowHi, display: 'flex', alignItems: 'center', gap: 18}}>
        <div style={{width: 70, height: 70, borderRadius: 20, background: INK, color: '#fff', fontFamily: 'Pop', fontWeight: 800, fontSize: 40, display: 'grid', placeItems: 'center'}}>2</div>
        <div style={{flex: 1}}><Txt size={34} weight={800}>Offer it to a local business</Txt><Txt size={22} color={MUTED}>your first paying client</Txt></div>
        <Stock name="salon" at={301.5} dur={3} w={170} h={110} r={16} from={4} />
      </div></In>
    </div>}
  </Abs>;
};

// ---------------------------------------------------------------- 304 CTA: comments + mascot waves bye
export const S_cta: React.FC<P> = ({t}) => {
  const q = 'Which work will you automate?';
  return <>
    <Abs x={70} y={260} w={540}>
      <In t={t} at={304.2} dy={60}><div style={{borderRadius: 26, background: '#fff', boxShadow: shadowHi, padding: 26}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12}}><Logo k="youtube-icon" s={40} /><Txt size={24} weight={800}>Comments</Txt></div>
        <div style={{display: 'flex', gap: 12, marginTop: 18}}><div style={{width: 46, height: 46, borderRadius: 23, background: CLAY2, flexShrink: 0}} /><div style={{flex: 1, borderBottom: `2px solid ${INK}`, paddingBottom: 8}}><Txt size={24} weight={600}>{typed(q, t, 304.8, 306.4)}<Caret t={t} c={CLAY} /></Txt></div></div>
        {[['Rohit', 'Instagram posting 🙌', 306.8], ['Sneha', 'Client follow-ups!', 307.3]].map(([n, c, at]) => <In key={String(n)} t={t} at={at as number}><div style={{display: 'flex', gap: 12, marginTop: 16}}><div style={{width: 40, height: 40, borderRadius: 20, background: SAND, display: 'grid', placeItems: 'center', fontFamily: 'Pop', fontWeight: 800}}>{String(n)[0]}</div><div><Txt size={16} color={MUTED} weight={700}>@{String(n).toLowerCase()}</Txt><Txt size={20} weight={600}>{c}</Txt></div></div></In>)}
      </div></In>
      <In t={t} at={307.8}><Txt size={30} weight={800} style={{marginTop: 22}}>I read every comment. <span style={{color: CLAY}}>Not my AI.</span></Txt></In>
    </Abs>
    <Abs x={1330} y={250} w={520}>
      <In t={t} at={310.2} dx={60}><div style={{background: INK, borderRadius: 28, padding: 30}}>
        <Txt size={34} color={BG} weight={800}>Want a deep-dive on one model?</Txt>
        <Txt size={24} color={CLAY2} style={{marginTop: 8}}>Tell me in the comments.</Txt>
      </div></In>
      <div style={{display: 'flex', justifyContent: 'center', marginTop: 20}}>{t > 311 && <Mascot t={t} at={311.0} h={340} wave />}</div>
    </Abs>
  </>;
};
void GBLUE; void Win; void W; void H;
