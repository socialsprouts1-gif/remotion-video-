import React from 'react';
import {Easing} from 'remotion';
import {abs, BACK, Callout, Cursor, E, ease, EXPO, lerp, Logo, MONO, path, SANS, START, T} from '../kit';

// Light NeuraChat panel styling, modelled on the real chatbot builder.
const L = {
  board: '#F3F4EF',
  card: '#FFFFFF',
  ink: '#16181A',
  sub: '#6B7069',
  faint: '#9AA097',
  line: '#E4E6E0',
  field: '#F6F7F3',
  side: '#17191A',
  green: '#22C55E',
  greenDeep: '#16A34A',
};

// window geometry (global)
const WX = 40;
const WY = 230;
const WW = 1000;
const WH = 1300;
const CHROME = 56;
const SIDE_FULL = 270;
const RAIL = 72;
const PAL = 260; // "Add a step" panel
const HDR = 104;

type Node = {id: string; at: number; x: number; y: number; h: number; kind: 'trigger' | 'button' | 'ask' | 'text'; title: string; from: number};
const NW = 300;
const NODES: Node[] = [
  {id: 'trig', at: E('n_trig'), x: 26, y: 28, h: 196, kind: 'trigger', title: 'On Message', from: 0},
  {id: 'prod', at: E('n_prod'), x: 346, y: 28, h: 304, kind: 'button', title: 'Send Button Message', from: 2},
  {id: 'ask', at: E('n_ask'), x: 346, y: 366, h: 226, kind: 'ask', title: 'Ask Question', from: 4},
  {id: 'loc', at: E('n_loc'), x: 26, y: 366, h: 226, kind: 'ask', title: 'Ask Question', from: 4},
  {id: 'pay', at: E('n_pay'), x: 26, y: 628, h: 150, kind: 'text', title: 'Send Text Message', from: 1},
  {id: 'conf', at: E('n_conf'), x: 346, y: 628, h: 150, kind: 'text', title: 'Send Text Message', from: 1},
];
const EDGES: [number, number, number, number, number][] = [
  [1, 326, 120, 346, 120],
  [2, 496, 332, 496, 366],
  [3, 346, 480, 326, 480],
  [4, 176, 592, 176, 628],
  [5, 326, 703, 346, 703],
];
const STEPS = [
  {name: 'On Message', desc: 'Starts the flow on a keyword', icon: '⚡', tone: '#DCFCE7', ic: L.greenDeep},
  {name: 'Send Text Message', desc: 'Sends a plain text message', icon: '▤', tone: '#DCFCE7', ic: L.greenDeep},
  {name: 'Send Button Message', desc: 'Up to three quick replies', icon: '▣', tone: '#E0E7FF', ic: '#4F46E5'},
  {name: 'Send List Message', desc: 'A menu of up to ten rows', icon: '☰', tone: '#EDE9FE', ic: '#7C3AED'},
  {name: 'Ask Question', desc: 'Waits and saves the answer', icon: '?', tone: '#FEF3C7', ic: '#B45309'},
];
const NAV = [
  ['▦', 'Gallery'],
  ['⌁', 'Integrations'],
  ['✳', 'Connect to Claude'],
  ['◎', 'Connections'],
  ['◫', 'Instagram'],
  ['?', 'FAQ Bot'],
  ['◰', 'Chatbot'],
  ['✦', 'AI Assistant'],
];
const navPos = (i: number): [number, number] => [WX + 120, WY + CHROME + 177 + i * 70];
const palX = (rail: number) => WX + rail;
const palPos = (i: number): [number, number] => [palX(RAIL) + PAL / 2, WY + CHROME + 260 + i * 128];
const canvasOrigin = (): [number, number] => [WX + RAIL + PAL, WY + CHROME + HDR];
const NEW_BOT: [number, number] = [WX + 873, WY + CHROME + 124];
const LIVE_XY: [number, number] = [WX + RAIL + PAL + 248, WY + CHROME + 52];
const SAVE_XY: [number, number] = [WX + WW - 66, WY + CHROME + 52];

const ROWS = [
  ['Ananya Rao', 'Indiranagar, Bengaluru', 'Rose Oud', 'Paid'],
  ['Kabir Mehta', 'Kothrud, Pune', 'Amber Musk', 'Paid'],
  ['Isha Verma', 'C-Scheme, Jaipur', 'Rose Oud', 'Pending'],
  ['Rohan Das', 'Salt Lake, Kolkata', 'Citrus Noir', 'Paid'],
  ['Meera Iyer', 'Adyar, Chennai', 'Rose Oud × 2', 'Paid'],
  ['Arjun Nair', 'Kakkanad, Kochi', 'Amber Musk', 'Paid'],
  ['Sana Khan', 'Hazratganj, Lucknow', 'Rose Oud', 'Paid'],
  ['Dev Malhotra', 'Saket, Delhi', 'Citrus Noir', 'Paid'],
];
const ROW0 = WY + CHROME + 300;
const RH = 100;

const Field: React.FC<{label: string; children: React.ReactNode; mono?: boolean}> = ({label, children, mono}) => (
  <div style={{marginTop: 10}}>
    <div style={{fontSize: 15, color: L.faint, fontWeight: 600}}>{label}</div>
    <div style={{marginTop: 5, padding: '9px 12px', borderRadius: 10, background: L.field, border: `1px solid ${L.line}`, fontSize: 17, color: L.ink, fontFamily: mono ? MONO : SANS, lineHeight: 1.3}}>{children}</div>
  </div>
);

const NodeCard: React.FC<{n: Node; t: number; live: number}> = ({n, t, live}) => {
  const k = ease(t, n.at, n.at + 0.5, BACK);
  const o = ease(t, n.at, n.at + 0.12);
  if (o <= 0) return null;
  const fresh = 1 - ease(t, n.at + 0.3, n.at + 1.4);
  const dark = n.kind === 'trigger';
  const st = STEPS[n.from];
  return (
    <div
      style={abs(n.x, n.y, {
        width: NW,
        height: n.h,
        borderRadius: 18,
        background: dark ? '#1B211E' : L.card,
        border: `1.5px solid ${fresh > 0.05 ? `rgba(34,197,94,${0.3 + fresh * 0.7})` : dark ? '#2A332E' : L.line}`,
        boxShadow: `0 14px 30px rgba(20,30,20,0.12), 0 0 ${36 * fresh + 18 * live}px rgba(34,197,94,${0.35 * fresh + 0.2 * live})`,
        transform: `scale(${lerp(0.75, 1, k)})`,
        opacity: o,
        overflow: 'hidden',
        fontFamily: SANS,
      })}
    >
      <div style={{height: 52, display: 'flex', alignItems: 'center', gap: 10, padding: '0 14px', borderBottom: `1px solid ${dark ? '#2A332E' : L.line}`}}>
        <div style={{width: 32, height: 32, borderRadius: 9, background: dark ? 'rgba(34,197,94,0.18)' : st.tone, color: dark ? L.green : st.ic, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, fontWeight: 800}}>{st.icon}</div>
        <div style={{fontWeight: 700, fontSize: 18, color: dark ? '#F2F5F1' : L.ink}}>{n.title}</div>
        <div style={{marginLeft: 'auto', display: 'flex', gap: 8, color: dark ? '#5C6660' : '#B9BDB5', fontSize: 15}}>
          {live > 0 ? <span style={{width: 10, height: 10, borderRadius: 5, background: L.green, opacity: live, boxShadow: `0 0 8px ${L.green}`, marginTop: 3}} /> : <span>⧉ ⌫</span>}
        </div>
      </div>
      <div style={{padding: '4px 14px'}}>
        {n.kind === 'trigger' ? (
          <>
            <div style={{fontSize: 15, color: '#7C8780', fontWeight: 600, marginTop: 10}}>Keywords</div>
            <div style={{display: 'flex', flexWrap: 'wrap', gap: 7, marginTop: 8}}>
              {['hi', 'hello', 'perfume', 'price', 'order', 'rose oud'].map((kw, i) => {
                const a = n.at + 0.25 + i * 0.1;
                const kk = ease(t, a, a + 0.3, BACK);
                return (
                  <span key={kw} style={{padding: '5px 10px', borderRadius: 8, background: 'rgba(34,197,94,0.14)', border: '1px solid rgba(34,197,94,0.35)', color: '#6EE7A0', fontSize: 15, fontWeight: 600, transform: `scale(${kk})`, opacity: kk}}>
                    {kw} ×
                  </span>
                );
              })}
            </div>
            <div style={{marginTop: 12, padding: '8px 12px', borderRadius: 10, background: '#141916', border: '1px solid #2A332E', fontSize: 15, color: '#5C6660'}}>Add keyword…</div>
          </>
        ) : null}
        {n.kind === 'button' ? (
          <>
            <div style={{marginTop: 10, height: 74, borderRadius: 10, background: 'radial-gradient(120% 90% at 70% 20%, #FFE3D6 0%, #F7B7A8 45%, #C9737A 100%)', display: 'flex', alignItems: 'center', gap: 12, paddingLeft: 14}}>
              <div style={{width: 30, height: 44, borderRadius: 7, background: 'linear-gradient(110deg, rgba(255,255,255,0.85), rgba(214,120,150,0.8))', border: '2px solid #fff'}} />
              <span style={{fontWeight: 800, fontSize: 16, color: '#5A1E2E'}}>Rose Oud · 40% OFF</span>
            </div>
            <Field label="Body text">Rose Oud, now just ₹499. Order today?</Field>
            <div style={{fontSize: 15, color: L.faint, fontWeight: 600, marginTop: 10}}>Buttons</div>
            <div style={{display: 'flex', gap: 8, marginTop: 6}}>
              {['Buy now', 'Not now'].map((b, i) => {
                const a = START.b2 + 2.6 + i * 0.25;
                const bk = ease(t, a, a + 0.35, BACK);
                return (
                  <div key={b} style={{flex: 1, padding: '8px 0', textAlign: 'center', borderRadius: 9, border: `1.5px solid ${i === 0 ? L.green : L.line}`, background: i === 0 ? 'rgba(34,197,94,0.1)' : L.field, color: i === 0 ? L.greenDeep : L.sub, fontWeight: 700, fontSize: 16, transform: `scale(${bk})`, opacity: bk}}>
                    {b}
                  </div>
                );
              })}
            </div>
          </>
        ) : null}
        {n.kind === 'ask' ? (
          <>
            <Field label="Question">{n.id === 'ask' ? 'May I have your name?' : 'Please share your delivery address.'}</Field>
            <Field label="Save answer as" mono>
              <span style={{color: '#B9BDB5'}}>{'{{ '}</span>
              {n.id === 'ask' ? 'customer_name' : 'delivery_address'}
              <span style={{color: '#B9BDB5'}}>{' }}'}</span>
            </Field>
          </>
        ) : null}
        {n.kind === 'text' ? <Field label="Message">{n.id === 'pay' ? 'Pay here: pay.velour.in/NC2041' : 'Order confirmed! Ships tomorrow. Thanks {{customer_name}}'}</Field> : null}
      </div>
    </div>
  );
};

const Edge: React.FC<{t: number; at: number; e: [number, number, number, number, number]; live: number}> = ({t, at, e, live}) => {
  const [, x0, y0, x1, y1] = e;
  const k = ease(t, at - 0.25, at + 0.35, Easing.out(Easing.cubic));
  if (k <= 0) return null;
  const horiz = Math.abs(y1 - y0) < 5;
  const d = horiz ? `M${x0} ${y0} C ${(x0 + x1) / 2} ${y0}, ${(x0 + x1) / 2} ${y1}, ${x1} ${y1}` : `M${x0} ${y0} C ${x0} ${(y0 + y1) / 2}, ${x1} ${(y0 + y1) / 2}, ${x1} ${y1}`;
  return (
    <g>
      <path d={d} fill="none" stroke={L.green} strokeWidth={3.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
      {live > 0 ? <path d={d} fill="none" stroke="#86EFAC" strokeWidth={5} strokeDasharray="0.12 0.88" pathLength={1} strokeDashoffset={-((t * 1.3) % 1)} opacity={live} strokeLinecap="round" /> : null}
      <circle cx={x1} cy={y1} r={6} fill="#fff" stroke={L.green} strokeWidth={3} opacity={k} />
      <circle cx={x0} cy={y0} r={6} fill={L.green} opacity={k} />
    </g>
  );
};

export const App: React.FC<{t: number}> = ({t}) => {
  const s = START.b1;
  const leadsAt = START.leads;
  const inLeads = t >= leadsAt;
  const enter = ease(t, s - 0.1, s + 0.7, EXPO);
  const navBot = E('navBot');
  const newBot = E('newBot');
  const live = ease(t, E('live'), E('live') + 0.5);
  const saved = t > E('save');
  // sidebar width: full → rail while building → full again for contacts
  const railK = ease(t, newBot + 0.1, newBot + 0.6, EXPO) * (1 - ease(t, leadsAt, leadsAt + 0.5, EXPO));
  const sideW = lerp(SIDE_FULL, RAIL, railK);
  const builder = !inLeads && t > newBot + 0.1 ? ease(t, newBot + 0.1, newBot + 0.6, EXPO) : 0;
  const swap = ease(t, leadsAt, leadsAt + 0.5, EXPO);
  const navActive = inLeads ? -1 : t > navBot ? 6 : 0;

  // cursor
  const [ox, oy] = canvasOrigin();
  const keys: [number, number, number][] = [
    [s, 700, 1100],
    [navBot - 0.05, ...navPos(6)],
    [newBot - 0.05, ...NEW_BOT],
  ];
  for (const n of NODES) {
    keys.push([n.at - 0.8, ...palPos(n.from)]);
    keys.push([n.at, ox + n.x + 110, oy + n.y + 40]);
  }
  keys.push([E('goLive') - 0.05, ...LIVE_XY]);
  keys.push([E('save') - 0.05, ...SAVE_XY]);
  keys.push([leadsAt + 0.4, SAVE_XY[0] - 200, SAVE_XY[1] + 600]);
  keys.push([E('rowClick') - 0.05, WX + SIDE_FULL + 240, ROW0 + RH / 2 - 6]);
  keys.push([END_T, WX + SIDE_FULL + 120, ROW0 + 500]);
  keys.sort((a, b) => a[0] - b[0]);
  const [cx, cy] = path(t, keys);
  const clicks = [navBot, newBot, ...NODES.map((n) => n.at - 0.8), E('goLive'), E('save'), E('rowClick')];
  const drag = !inLeads ? NODES.find((n) => t > n.at - 0.8 && t < n.at) : undefined;

  const steps = [
    {at: s, n: '01', label: 'Trigger · On Message'},
    {at: START.b2, n: '02', label: 'Product + Buy button'},
    {at: START.b3, n: '03', label: 'Details + payment link'},
    {at: START.b4, n: '04', label: 'Connect & Live'},
    {at: leadsAt, n: '✓', label: 'Auto-saved to Contacts'},
    {at: START.track, n: '✓', label: 'Every customer, in one place'},
  ];
  const cur = [...steps].reverse().find((x) => t >= x.at) ?? steps[0];
  const ci = steps.indexOf(cur);
  const sk = ease(t, cur.at, cur.at + 0.45, EXPO);
  const nodesShown = NODES.filter((n) => t > n.at).length;
  const drawer = ease(t, E('rowClick') + 0.1, E('rowClick') + 0.55, EXPO);
  const count = (to: number, a: number) => Math.round(to * ease(t, leadsAt + a, leadsAt + a + 1.4, Easing.out(Easing.cubic)));

  return (
    <>
      {/* step pill */}
      <div style={abs(WX, 128, {display: 'flex', alignItems: 'center', gap: 18, opacity: enter})}>
        <div style={{height: 64, padding: '0 28px 0 12px', borderRadius: 32, background: 'rgba(194,255,61,0.1)', border: '1.5px solid rgba(194,255,61,0.4)', display: 'flex', alignItems: 'center', gap: 16}}>
          <div style={{width: 44, height: 44, borderRadius: 22, background: T.lime, color: '#0B0F0C', fontFamily: MONO, fontWeight: 800, fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{cur.n}</div>
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 30, color: T.ink, transform: `translateY(${(1 - sk) * 30}px)`, opacity: sk, whiteSpace: 'nowrap'}}>{cur.label}</div>
        </div>
        <div style={{display: 'flex', gap: 8}}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{width: 40, height: 6, borderRadius: 3, background: i < ci ? 'rgba(194,255,61,0.55)' : i === ci ? T.lime : 'rgba(255,255,255,0.14)', boxShadow: i === ci ? `0 0 12px ${T.lime}` : undefined}} />
          ))}
        </div>
      </div>

      {/* browser window */}
      <div style={abs(WX, WY + (1 - enter) * 400, {width: WW, height: WH, borderRadius: 30, overflow: 'hidden', background: '#E9EBE5', boxShadow: '0 50px 120px rgba(0,0,0,0.7), 0 0 0 1.5px rgba(255,255,255,0.14)', opacity: enter, transform: `perspective(2400px) rotateX(${(1 - enter) * 16}deg)`, fontFamily: SANS})}>
        <div style={abs(0, 0, {width: WW, height: CHROME, background: '#2B2D30', display: 'flex', alignItems: 'center', gap: 10, padding: '0 22px', boxSizing: 'border-box'})}>
          {['#F26B5E', '#F5BF4F', '#5FC454'].map((c) => (
            <div key={c} style={{width: 14, height: 14, borderRadius: 7, background: c}} />
          ))}
          <div style={{marginLeft: 18, width: 560, height: 36, borderRadius: 18, background: '#1E2022', display: 'flex', alignItems: 'center', paddingLeft: 18, fontSize: 19, color: '#C9CCC6'}}>neurachat.in/{inLeads ? 'contacts' : t > newBot ? 'chatbot/velour-sales' : 'chatbot'}</div>
        </div>

        {/* dark sidebar */}
        <div style={abs(10, CHROME + 10, {width: sideW - 14, height: WH - CHROME - 20, borderRadius: 22, background: L.side, overflow: 'hidden'})}>
          <div style={abs(railK > 0.5 ? 10 : 18, 22, {display: 'flex', alignItems: 'center', gap: 10})}>
            <div style={{width: 40, height: 40, borderRadius: 10, background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Logo size={30} />
            </div>
            <div style={{opacity: 1 - railK, whiteSpace: 'nowrap'}}>
              <div style={{fontWeight: 800, fontSize: 21, color: '#fff'}}>
                Neura <span style={{color: T.lime}}>Chat</span>
              </div>
              <div style={{fontFamily: MONO, fontSize: 11, letterSpacing: 2, color: '#7A807A'}}>BUSINESS INBOX</div>
            </div>
          </div>
          <div style={abs(22, 108, {fontFamily: MONO, fontSize: 12, letterSpacing: 2.5, color: '#6B716B', opacity: 1 - railK, whiteSpace: 'nowrap'})}>CHANNELS AND BOTS</div>
          {NAV.map(([ic, n], i) => (
            <div key={n} style={abs(railK > 0.5 ? 8 : 10, 140 + i * 70, {width: sideW - 34, height: 54, borderRadius: 14, background: navActive === i ? 'rgba(194,255,61,0.12)' : 'transparent', display: 'flex', alignItems: 'center', gap: 14, paddingLeft: 14, boxSizing: 'border-box', whiteSpace: 'nowrap', overflow: 'hidden'})}>
              <span style={{width: 24, textAlign: 'center', fontSize: 20, color: navActive === i ? T.lime : '#A5ABA5'}}>{ic}</span>
              <span style={{fontSize: 20, fontWeight: navActive === i ? 700 : 500, color: navActive === i ? T.lime : '#D6DAD5', opacity: 1 - railK}}>{n}</span>
            </div>
          ))}
        </div>

        {/* bots list (before builder) */}
        {!inLeads && builder < 1 ? (
          <div style={abs(SIDE_FULL + 10, CHROME + 10, {width: WW - SIDE_FULL - 20, height: WH - CHROME - 20, borderRadius: 22, background: '#fff', opacity: 1 - builder, padding: 32, boxSizing: 'border-box'})}>
            <div style={{fontFamily: MONO, fontSize: 16, letterSpacing: 3, color: L.faint}}>VELOUR PERFUMES</div>
            <div style={{display: 'flex', alignItems: 'center', marginTop: 34}}>
              <div style={{fontWeight: 800, fontSize: 36, color: L.ink}}>{t > navBot ? 'Chatbots' : 'Gallery'}</div>
              <div style={{marginLeft: 'auto', padding: '14px 24px', borderRadius: 16, background: L.green, color: '#fff', fontWeight: 800, fontSize: 21, transform: `scale(${t > newBot - 0.05 && t < newBot + 0.15 ? 0.94 : 1})`, opacity: ease(t, navBot, navBot + 0.3)}}>+ New bot</div>
            </div>
            {t > navBot
              ? ['FAQ Bot', 'Diwali offers', 'Order status'].map((b, i) => {
                  const a = navBot + 0.15 + i * 0.1;
                  const k = ease(t, a, a + 0.4, EXPO);
                  return (
                    <div key={b} style={{marginTop: 18, padding: 22, borderRadius: 18, border: `1px solid ${L.line}`, display: 'flex', alignItems: 'center', gap: 16, opacity: k, transform: `translateY(${(1 - k) * 20}px)`}}>
                      <div style={{width: 46, height: 46, borderRadius: 12, background: '#E0E7FF', color: '#4F46E5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800}}>◰</div>
                      <div>
                        <div style={{fontWeight: 700, fontSize: 22, color: L.ink}}>{b}</div>
                        <div style={{fontSize: 17, color: L.sub}}>{12 + i * 7} nodes · Live</div>
                      </div>
                    </div>
                  );
                })
              : null}
          </div>
        ) : null}

        {/* builder */}
        {builder > 0 ? (
          <div style={{position: 'absolute', inset: 0, opacity: builder * (1 - swap)}}>
            {/* Add a step panel */}
            <div style={abs(RAIL + 2, CHROME + 10, {width: PAL - 12, height: WH - CHROME - 20, borderRadius: 22, background: '#fff', padding: '24px 16px', boxSizing: 'border-box', transform: `translateX(${(1 - builder) * -40}px)`})}>
              <div style={{fontWeight: 800, fontSize: 26, color: L.ink}}>Add a step</div>
              <div style={{marginTop: 14, height: 46, borderRadius: 23, background: L.field, border: `1px solid ${L.line}`, display: 'flex', alignItems: 'center', paddingLeft: 16, fontSize: 17, color: L.faint}}>⌕ Search steps</div>
              <div style={{display: 'flex', flexWrap: 'wrap', gap: 7, marginTop: 14}}>
                {['All', 'Send', 'Ask'].map((c, i) => (
                  <span key={c} style={{padding: '6px 10px', borderRadius: 14, background: i === 0 ? L.ink : L.field, color: i === 0 ? '#fff' : L.sub, fontSize: 14, fontWeight: 600}}>{c}</span>
                ))}
              </div>
              {STEPS.map((st, i) => {
                const hot = drag && drag.from === i ? 1 : 0;
                return (
                  <div key={st.name} style={abs(16, 194 + i * 128, {width: PAL - 44, height: 112, borderRadius: 16, border: `1.5px solid ${hot ? L.green : L.line}`, background: hot ? 'rgba(34,197,94,0.06)' : '#fff', padding: 12, boxSizing: 'border-box', display: 'flex', gap: 12})}>
                    <div style={{width: 40, height: 40, borderRadius: 11, background: st.tone, color: st.ic, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 19, fontWeight: 800, flexShrink: 0}}>{st.icon}</div>
                    <div>
                      <div style={{fontWeight: 700, fontSize: 18, color: L.ink, lineHeight: 1.15}}>{st.name}</div>
                      <div style={{fontSize: 15, color: L.sub, marginTop: 4, lineHeight: 1.25}}>{st.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
            {/* header row */}
            <div style={abs(RAIL + PAL, CHROME, {width: WW - RAIL - PAL, height: HDR, display: 'flex', alignItems: 'center', gap: 12, padding: '0 16px 0 10px', boxSizing: 'border-box'})}>
              <div style={{padding: '10px 14px', borderRadius: 12, background: '#fff', border: `1px solid ${L.line}`, fontWeight: 700, fontSize: 20, color: L.ink, whiteSpace: 'nowrap'}}>Velour Sales Bot</div>
              <div style={{width: 52, height: 30, borderRadius: 15, background: live > 0 ? L.green : '#D5D8D0', position: 'relative'}}>
                <div style={{position: 'absolute', top: 3, left: lerp(3, 25, live), width: 24, height: 24, borderRadius: 12, background: '#fff', boxShadow: '0 2px 4px rgba(0,0,0,0.2)'}} />
              </div>
              <div style={{fontSize: 18, fontWeight: 600, color: live > 0 ? L.greenDeep : L.sub, whiteSpace: 'nowrap'}}>{live > 0 ? 'Live' : 'Draft'}</div>
              <div style={{marginLeft: 'auto', fontSize: 16, color: L.faint, whiteSpace: 'nowrap'}}>
                {nodesShown} {nodesShown === 1 ? 'node' : 'nodes'} · {Math.max(0, nodesShown - 1)} {nodesShown === 2 ? 'connection' : 'connections'}
              </div>
              <div style={{padding: '12px 20px', borderRadius: 16, background: L.green, color: '#fff', fontWeight: 800, fontSize: 20, whiteSpace: 'nowrap', transform: `scale(${t > E('save') && t < E('save') + 0.18 ? 0.94 : 1})`, boxShadow: saved ? '0 0 20px rgba(34,197,94,0.6)' : undefined}}>{saved ? '✓ Saved' : 'Save'}</div>
            </div>
            {/* board */}
            <div style={abs(RAIL + PAL, CHROME + HDR, {width: WW - RAIL - PAL - 10, height: WH - CHROME - HDR - 10, borderRadius: 20, background: L.board, backgroundImage: 'radial-gradient(#D3D6CE 1.4px, transparent 1.4px)', backgroundSize: '24px 24px', overflow: 'hidden'})}>
              <svg width={700} height={1100} style={{position: 'absolute', left: 0, top: 0}}>
                {EDGES.map((e) => (
                  <Edge key={e[0]} t={t} at={NODES[e[0]].at} e={e} live={live} />
                ))}
              </svg>
              {NODES.map((n) => (
                <NodeCard key={n.id} n={n} t={t} live={live} />
              ))}
              {live > 0 ? (
                <div style={abs(26, 812, {width: 620, height: 118, borderRadius: 22, background: '#fff', border: `1.5px solid ${L.green}`, boxShadow: '0 20px 40px rgba(34,197,94,0.2)', display: 'flex', alignItems: 'center', gap: 20, padding: '0 26px', boxSizing: 'border-box', opacity: live, transform: `translateY(${(1 - ease(t, E('live'), E('live') + 0.6, BACK)) * 40}px)`})}>
                  <div style={{width: 58, height: 58, borderRadius: 29, background: L.green, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, color: '#fff', fontWeight: 900, boxShadow: `0 0 ${18 + 8 * Math.sin(t * 6)}px ${L.green}`}}>✓</div>
                  <div>
                    <div style={{fontWeight: 900, fontSize: 30, color: L.ink}}>Your bot is live</div>
                    <div style={{fontSize: 19, color: L.sub, marginTop: 4}}>Taking orders on WhatsApp, 24/7</div>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}

        {/* contacts */}
        {inLeads ? (
          <div style={abs(SIDE_FULL + 10, CHROME + 10, {width: WW - SIDE_FULL - 20, height: WH - CHROME - 20, borderRadius: 22, background: '#fff', opacity: swap, transform: `translateX(${(1 - swap) * 60}px)`, overflow: 'hidden'})}>
            <div style={abs(30, 30, {fontWeight: 800, fontSize: 34, color: L.ink})}>Contacts</div>
            <div style={abs(30, 78, {fontSize: 18, color: L.sub})}>Answers auto-saved by your chatbot</div>
            {[
              ['Contacts', `${count(128, 0.3)}`],
              ['New today', `${count(24, 0.3)}`],
              ['Paid', `${count(96, 0.3)}%`],
            ].map(([k, v], i) => {
              const a = ease(t, leadsAt + 0.2 + i * 0.1, leadsAt + 0.7 + i * 0.1, EXPO);
              return (
                <div key={k} style={abs(30 + i * 225, 126, {width: 210, height: 120, borderRadius: 18, background: i === 2 ? 'rgba(34,197,94,0.08)' : L.field, border: `1px solid ${i === 2 ? 'rgba(34,197,94,0.4)' : L.line}`, padding: 18, boxSizing: 'border-box', opacity: a, transform: `translateY(${(1 - a) * 24}px)`})}>
                  <div style={{fontSize: 17, color: L.sub}}>{k}</div>
                  <div style={{fontWeight: 900, fontSize: 40, color: i === 2 ? L.greenDeep : L.ink, letterSpacing: -1, marginTop: 6}}>{v}</div>
                </div>
              );
            })}
            <div style={abs(30, 268, {width: 660, display: 'flex', fontFamily: MONO, fontSize: 13, letterSpacing: 2, color: L.faint})}>
              <span style={{width: 270}}>CUSTOMER_NAME</span>
              <span style={{width: 200}}>DELIVERY_ADDRESS</span>
              <span>ORDER</span>
            </div>
            {ROWS.map((r, i) => {
              const a = leadsAt + 0.5 + i * 0.16;
              const k = ease(t, a, a + 0.45, EXPO);
              const sel = i === 0 && drawer > 0;
              const fresh = i === 0 ? 1 - ease(t, a + 0.6, a + 2) : 0;
              return (
                <div key={r[0]} style={abs(18, ROW0 - WY - CHROME - 10 + i * RH, {width: 680, height: RH - 12, borderRadius: 16, background: sel ? 'rgba(34,197,94,0.08)' : `rgba(34,197,94,${0.1 * fresh})`, border: `1px solid ${sel ? L.green : L.line}`, display: 'flex', alignItems: 'center', padding: '0 12px', boxSizing: 'border-box', opacity: k, transform: `translateY(${(1 - k) * 36}px)`})}>
                  <div style={{width: 258, display: 'flex', alignItems: 'center', gap: 12}}>
                    <div style={{width: 44, height: 44, borderRadius: 22, background: `hsl(${(i * 47) % 360}, 55%, 88%)`, color: `hsl(${(i * 47) % 360}, 45%, 30%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 19}}>{r[0][0]}</div>
                    <div style={{fontWeight: 700, fontSize: 21, color: L.ink}}>{r[0]}</div>
                  </div>
                  <div style={{width: 200, fontSize: 17, color: L.sub, lineHeight: 1.2}}>{r[1]}</div>
                  <div style={{fontSize: 17, color: L.ink}}>{r[2]}</div>
                  <div style={{marginLeft: 'auto', padding: '5px 12px', borderRadius: 9, fontSize: 16, fontWeight: 800, background: r[3] === 'Paid' ? 'rgba(34,197,94,0.12)' : 'rgba(245,158,11,0.14)', color: r[3] === 'Paid' ? L.greenDeep : '#B45309'}}>{r[3]}</div>
                </div>
              );
            })}
            {drawer > 0 ? (
              <div style={abs(WW - SIDE_FULL - 20 - 410 * drawer, 0, {width: 410, height: WH - CHROME - 20, background: '#fff', borderLeft: `1px solid ${L.line}`, boxShadow: '-24px 0 50px rgba(0,0,0,0.12)', padding: 28, boxSizing: 'border-box'})}>
                <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
                  <div style={{width: 60, height: 60, borderRadius: 30, background: 'hsl(0,55%,88%)', color: 'hsl(0,45%,30%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 26}}>A</div>
                  <div>
                    <div style={{fontWeight: 900, fontSize: 28, color: L.ink}}>Ananya Rao</div>
                    <div style={{fontSize: 17, color: L.sub}}>+91 98••• ••120 · WhatsApp</div>
                  </div>
                </div>
                <div style={{marginTop: 24, fontFamily: MONO, fontSize: 13, letterSpacing: 2, color: L.faint}}>SAVED ANSWERS</div>
                {[
                  ['customer_name', 'Ananya Rao'],
                  ['delivery_address', 'Indiranagar, Bengaluru'],
                  ['order', 'Rose Oud × 1 · ₹499'],
                  ['payment', 'Paid'],
                ].map(([k, v], i) => {
                  const a = E('rowClick') + 0.35 + i * 0.15;
                  const kk = ease(t, a, a + 0.3, EXPO);
                  return (
                    <div key={k} style={{marginTop: 12, padding: '10px 14px', borderRadius: 12, background: L.field, border: `1px solid ${L.line}`, opacity: kk, transform: `translateX(${(1 - kk) * 20}px)`}}>
                      <div style={{fontFamily: MONO, fontSize: 14, color: L.faint}}>{`{{ ${k} }}`}</div>
                      <div style={{fontSize: 19, fontWeight: 700, color: k === 'payment' ? L.greenDeep : L.ink, marginTop: 2}}>{v}</div>
                    </div>
                  );
                })}
                <div style={{marginTop: 22, fontFamily: MONO, fontSize: 13, letterSpacing: 2, color: L.faint}}>CHAT</div>
                {['Viewed product', 'Tapped Buy now', 'Payment received'].map((st, i) => {
                  const a = E('rowClick') + 1.0 + i * 0.15;
                  const kk = ease(t, a, a + 0.3, EXPO);
                  return (
                    <div key={st} style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 12, opacity: kk}}>
                      <div style={{width: 20, height: 20, borderRadius: 10, background: L.green, color: '#fff', fontSize: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900}}>✓</div>
                      <span style={{fontSize: 18, color: L.ink}}>{st}</span>
                      <span style={{marginLeft: 'auto', fontFamily: MONO, fontSize: 14, color: L.faint}}>9:4{1 + i}</span>
                    </div>
                  );
                })}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* ghost step while dragging */}
      {drag
        ? (() => {
            const k = Math.max(0, Math.min(1, (t - (drag.at - 0.8)) / 0.8));
            const [sx, sy] = palPos(drag.from);
            const tx = ox + drag.x + 110;
            const ty = oy + drag.y + 40;
            const e = Easing.inOut(Easing.cubic)(k);
            const st = STEPS[drag.from];
            return (
              <div style={abs(lerp(sx, tx, e) - 120, lerp(sy, ty, e) - 30, {width: 260, height: 60, borderRadius: 14, background: '#fff', border: `2px solid ${L.green}`, boxShadow: '0 20px 40px rgba(0,0,0,0.35), 0 0 24px rgba(34,197,94,0.5)', display: 'flex', alignItems: 'center', gap: 10, paddingLeft: 12, boxSizing: 'border-box', fontFamily: SANS, fontWeight: 800, fontSize: 18, color: L.ink, transform: `rotate(${-4 * Math.sin(Math.PI * k)}deg) scale(${1 + 0.06 * Math.sin(Math.PI * k)})`, zIndex: 30, whiteSpace: 'nowrap'})}>
                <span style={{width: 32, height: 32, borderRadius: 9, background: st.tone, color: st.ic, display: 'inline-flex', alignItems: 'center', justifyContent: 'center'}}>{st.icon}</span>
                {st.name}
              </div>
            );
          })()
        : null}

      <Callout t={t} a={E('n_trig') + 0.5} b={START.b2 + 0.3} x={1020} y={1556} text="Starts on your keywords" side="r" />
      <Callout t={t} a={START.b2 + 2.6} b={START.b3 + 0.3} x={1020} y={1556} text="Capture purchase intent" side="r" />
      <Callout t={t} a={E('n_loc') + 0.2} b={START.b4 + 0.4} x={1020} y={1556} text="Answers saved automatically" side="r" />
      <Callout t={t} a={START.leads + 1.6} b={START.track + 0.4} x={1020} y={1556} text="Every order auto-saved" side="r" />
      <Cursor x={cx} y={cy} t={t} clicks={clicks} o={ease(t, s, s + 0.5)} scale={1.2} />
    </>
  );
};
const END_T = START.nocode + 0.4;
