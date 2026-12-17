import React from 'react';
import {Easing} from 'remotion';
import {abs, BACK, Callout, Cursor, E, ease, EXPO, lerp, Logo, MONO, path, SANS, START, T, win} from '../kit';

// window geometry (global)
const WX = 40;
const WY = 230;
const WW = 1000;
const WH = 1300;
const BAR = 64;
const SIDE = 200;
const CW = WW - SIDE; // content width
const TOOL = 140; // builder toolbar height inside content
// canvas origin in global coords
const CX0 = WX + SIDE;
const CY0 = WY + BAR + TOOL;

type Node = {id: string; at: number; x: number; y: number; h: number; title: string; sub: string; icon: string; from?: number};
const NODES: Node[] = [
  {id: 'trig', at: E('n_trig'), x: 30, y: 40, h: 130, title: 'Trigger', sub: 'Every incoming message', icon: '⚡'},
  {id: 'prod', at: E('n_prod'), x: 430, y: 40, h: 280, title: 'Product card', sub: 'Rose Oud · ₹499', icon: '▣', from: 1},
  {id: 'ask', at: E('n_ask'), x: 430, y: 390, h: 130, title: 'Ask & Wait', sub: 'Save reply as {name}', icon: '?', from: 2},
  {id: 'loc', at: E('n_loc'), x: 30, y: 390, h: 130, title: 'Location', sub: 'Request delivery pin', icon: '◉', from: 3},
  {id: 'pay', at: E('n_pay'), x: 30, y: 600, h: 130, title: 'Payment', sub: '₹499 · UPI, cards', icon: '₹', from: 4},
  {id: 'conf', at: E('n_conf'), x: 430, y: 600, h: 130, title: 'Message', sub: 'Order confirmed ✓', icon: '✉', from: 0},
];
const NW = 340;
const EDGES: [number, number, number, number, number][] = [
  // [targetIndex, x0, y0, x1, y1] in canvas coords
  [1, 370, 105, 430, 105],
  [2, 600, 320, 600, 390],
  [3, 430, 455, 370, 455],
  [4, 200, 520, 200, 600],
  [5, 370, 665, 430, 665],
];
const PALETTE = ['Message', 'Product', 'Ask & Wait', 'Location', 'Payment', 'Condition'];
const PAL_ICON = ['✉', '▣', '?', '◉', '₹', '⑂'];
const palPos = (i: number): [number, number] => [WX + 40 + 70, WY + BAR + 130 + i * 76 + 28];
const NAV = ['Inbox', 'Contacts', 'Campaigns', 'Chat Flows', 'Leads', 'Settings'];
const navPos = (i: number): [number, number] => [WX + 110, WY + BAR + 130 + i * 76 + 28];

const ROWS = [
  ['Ananya Rao', 'Bengaluru', 'Rose Oud', '₹499', 'Paid'],
  ['Kabir Mehta', 'Pune', 'Amber Musk', '₹649', 'Paid'],
  ['Isha Verma', 'Jaipur', 'Rose Oud', '₹499', 'Pending'],
  ['Rohan Das', 'Kolkata', 'Citrus Noir', '₹549', 'Paid'],
  ['Meera Iyer', 'Chennai', 'Rose Oud × 2', '₹998', 'Paid'],
  ['Arjun Nair', 'Kochi', 'Amber Musk', '₹649', 'Paid'],
  ['Sana Khan', 'Lucknow', 'Rose Oud', '₹499', 'Paid'],
  ['Dev Malhotra', 'Delhi', 'Citrus Noir', '₹549', 'Paid'],
];
const ROW0 = WY + BAR + 330; // first row top (global)
const RH = 92;
const EXPORT_XY: [number, number] = [WX + SIDE + 690, WY + BAR + 58];
const DEPLOY_XY: [number, number] = [WX + SIDE + 695, WY + BAR + 70];

const Edge: React.FC<{t: number; at: number; e: [number, number, number, number, number]; live: number}> = ({t, at, e, live}) => {
  const [, x0, y0, x1, y1] = e;
  const k = ease(t, at - 0.25, at + 0.35, Easing.out(Easing.cubic));
  if (k <= 0) return null;
  const horiz = Math.abs(y1 - y0) < 5;
  const d = horiz ? `M${x0} ${y0} C ${(x0 + x1) / 2} ${y0}, ${(x0 + x1) / 2} ${y1}, ${x1} ${y1}` : `M${x0} ${y0} C ${x0} ${(y0 + y1) / 2}, ${x1} ${(y0 + y1) / 2}, ${x1} ${y1}`;
  return (
    <g>
      <path d={d} fill="none" stroke={T.lime} strokeWidth={4} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} opacity={0.85} style={{filter: `drop-shadow(0 0 6px ${T.lime})`}} />
      {live > 0 ? <path d={d} fill="none" stroke="#fff" strokeWidth={4} strokeDasharray="0.08 0.92" pathLength={1} strokeDashoffset={-((t * 1.3) % 1)} opacity={live} strokeLinecap="round" /> : null}
      <circle cx={x1} cy={y1} r={7} fill={T.bg} stroke={T.lime} strokeWidth={3} opacity={k} />
      <circle cx={x0} cy={y0} r={7} fill={T.lime} opacity={k} />
    </g>
  );
};

const NodeCard: React.FC<{n: Node; t: number; live: number}> = ({n, t, live}) => {
  const k = ease(t, n.at, n.at + 0.5, BACK);
  const o = ease(t, n.at, n.at + 0.12);
  if (o <= 0) return null;
  const fresh = 1 - ease(t, n.at + 0.3, n.at + 1.4);
  return (
    <div
      style={abs(n.x, n.y, {
        width: NW,
        height: n.h,
        borderRadius: 22,
        background: 'linear-gradient(160deg, #18201C, #111714)',
        border: `1.5px solid rgba(194,255,61,${0.18 + fresh * 0.6 + live * 0.2})`,
        boxShadow: `0 20px 40px rgba(0,0,0,0.45), 0 0 ${40 * fresh + 20 * live}px rgba(194,255,61,${0.3 * fresh + 0.15 * live})`,
        transform: `scale(${lerp(0.75, 1, k)})`,
        opacity: o,
        padding: 20,
        boxSizing: 'border-box',
        fontFamily: SANS,
      })}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
        <div style={{width: 48, height: 48, borderRadius: 14, background: n.id === 'trig' ? T.lime : 'rgba(194,255,61,0.12)', color: n.id === 'trig' ? '#0B0F0C' : T.lime, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 800}}>{n.icon}</div>
        <div>
          <div style={{fontWeight: 800, fontSize: 27, color: T.ink}}>{n.title}</div>
          <div style={{fontSize: 21, color: T.sub, marginTop: 2}}>{n.sub}</div>
        </div>
        {live > 0 ? <div style={{marginLeft: 'auto', width: 12, height: 12, borderRadius: 6, background: T.lime, opacity: live, boxShadow: `0 0 10px ${T.lime}`}} /> : null}
      </div>
      {n.id === 'prod' ? (
        <>
          <div style={{marginTop: 14, height: 80, borderRadius: 14, background: 'radial-gradient(120% 90% at 70% 20%, #FFE3D6 0%, #F7B7A8 45%, #C9737A 100%)', display: 'flex', alignItems: 'center', paddingLeft: 18, gap: 12}}>
            <div style={{width: 34, height: 50, borderRadius: 8, background: 'linear-gradient(110deg, rgba(255,255,255,0.8), rgba(214,120,150,0.8))', border: '2px solid #fff'}} />
            <span style={{fontWeight: 800, fontSize: 20, color: '#5A1E2E'}}>40% OFF</span>
          </div>
          {['Buy now', 'Not now'].map((c, i) => {
            const ck = ease(t, START.b2 + 1.6 + i * 0.25, START.b2 + 1.9 + i * 0.25, EXPO);
            return (
              <div key={c} style={{marginTop: 10, height: 40, borderRadius: 10, border: '1px solid rgba(255,255,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 14px', fontSize: 20, color: i === 0 ? T.lime : T.sub, fontWeight: 700, opacity: ck, transform: `translateX(${(1 - ck) * 20}px)`}}>
                {c}
                <span style={{width: 10, height: 10, borderRadius: 5, background: i === 0 ? T.lime : '#3A4A42'}} />
              </div>
            );
          })}
        </>
      ) : null}
    </div>
  );
};

export const App: React.FC<{t: number}> = ({t}) => {
  const s = START.b1;
  const leadsAt = START.leads;
  const inLeads = t >= leadsAt;
  const enter = ease(t, s - 0.1, s + 0.7, EXPO);
  const live = ease(t, E('live'), E('live') + 0.5);
  const newFlow = E('newFlow');
  const palette = !inLeads && t > newFlow + 0.25 ? ease(t, newFlow + 0.25, newFlow + 0.7, EXPO) : 0;
  const navActive = inLeads ? 4 : t > E('navFlows') ? 3 : 0;
  const swap = ease(t, leadsAt, leadsAt + 0.5, EXPO);

  // ---------- cursor choreography ----------
  const keys: [number, number, number][] = [
    [s + 0.0, 700, 1000],
    [E('navFlows') - 0.05, ...navPos(3)],
    [newFlow - 0.05, CX0 + CW / 2 - 40, WY + BAR + 640],
  ];
  for (const n of NODES) {
    if (n.from === undefined) continue;
    keys.push([n.at - 0.8, ...palPos(n.from)]);
    keys.push([n.at, CX0 + n.x + 120, CY0 + n.y + 50]);
  }
  keys.push([E('deploy') - 0.05, ...DEPLOY_XY]);
  keys.push([leadsAt + 0.2, DEPLOY_XY[0] - 160, DEPLOY_XY[1] + 500]);
  keys.push([E('rowClick') - 0.05, WX + SIDE + 300, ROW0 + RH / 2]);
  keys.push([E('export') - 0.7, WX + SIDE + 300, ROW0 + RH / 2 + 40]);
  keys.push([E('export') - 0.05, ...EXPORT_XY]);
  keys.push([END_T, EXPORT_XY[0] - 120, EXPORT_XY[1] + 300]);
  keys.sort((a, b) => a[0] - b[0]);
  const [cx, cy] = path(t, keys);
  const clicks = [E('navFlows'), newFlow, ...NODES.filter((n) => n.from !== undefined).map((n) => n.at - 0.8), E('deploy'), E('rowClick'), E('export')];
  // ghost block being dragged
  const drag = NODES.find((n) => n.from !== undefined && t > n.at - 0.8 && t < n.at);

  // step pill
  const steps = [
    {at: s, n: '01', label: 'Trigger'},
    {at: START.b2, n: '02', label: 'Product & intent'},
    {at: START.b3, n: '03', label: 'Collect details'},
    {at: START.b4, n: '04', label: 'Connect & deploy'},
    {at: leadsAt, n: '✓', label: 'Leads dashboard'},
    {at: START.track, n: '✓', label: 'Track & export'},
  ];
  const cur = [...steps].reverse().find((x) => t >= x.at) ?? steps[0];
  const ci = steps.indexOf(cur);
  const sk = ease(t, cur.at, cur.at + 0.45, EXPO);

  // leads helpers
  const lt = t - leadsAt;
  const count = (to: number, a: number) => Math.round(to * ease(t, leadsAt + a, leadsAt + a + 1.4, Easing.out(Easing.cubic)));
  const drawer = ease(t, E('rowClick') + 0.1, E('rowClick') + 0.55, EXPO) * (1 - ease(t, E('export') - 0.65, E('export') - 0.3));
  const exp = E('export');
  const toast = win(t, E('toast'), END_T + 1, 0.45, 0.2);

  return (
    <>
      {/* step pill */}
      <div style={abs(WX, 128, {display: 'flex', alignItems: 'center', gap: 18, opacity: enter})}>
        <div style={{height: 64, padding: '0 28px 0 12px', borderRadius: 32, background: 'rgba(194,255,61,0.1)', border: '1.5px solid rgba(194,255,61,0.4)', display: 'flex', alignItems: 'center', gap: 16, overflow: 'hidden'}}>
          <div style={{width: 44, height: 44, borderRadius: 22, background: T.lime, color: '#0B0F0C', fontFamily: MONO, fontWeight: 800, fontSize: 20, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{cur.n}</div>
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 30, color: T.ink, transform: `translateY(${(1 - sk) * 30}px)`, opacity: sk, whiteSpace: 'nowrap'}}>{cur.label}</div>
        </div>
        <div style={{display: 'flex', gap: 8}}>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} style={{width: 46, height: 6, borderRadius: 3, background: i < ci ? 'rgba(194,255,61,0.55)' : i === ci ? T.lime : 'rgba(255,255,255,0.14)', boxShadow: i === ci ? `0 0 12px ${T.lime}` : undefined}} />
          ))}
        </div>
      </div>

      {/* browser window */}
      <div style={abs(WX, WY + (1 - enter) * 400, {width: WW, height: WH, borderRadius: 30, overflow: 'hidden', background: '#0C110F', border: '1.5px solid rgba(255,255,255,0.12)', boxShadow: '0 50px 120px rgba(0,0,0,0.7)', opacity: enter, transform: `perspective(2400px) rotateX(${(1 - enter) * 16}deg)`})}>
        {/* title bar */}
        <div style={abs(0, 0, {width: WW, height: BAR, background: '#141A17', display: 'flex', alignItems: 'center', gap: 10, padding: '0 22px', boxSizing: 'border-box'})}>
          {['#F26B5E', '#F5BF4F', '#5FC454'].map((c) => (
            <div key={c} style={{width: 14, height: 14, borderRadius: 7, background: c}} />
          ))}
          <div style={{marginLeft: 18, width: 520, height: 38, borderRadius: 19, background: '#0B0F0C', display: 'flex', alignItems: 'center', paddingLeft: 18, fontFamily: MONO, fontSize: 20, color: T.sub}}>
            <span style={{color: T.green, marginRight: 10}}>●</span>app.neurachat.in/{inLeads ? 'leads' : 'flows'}
          </div>
        </div>
        {/* sidebar */}
        <div style={abs(0, BAR, {width: SIDE, height: WH - BAR, background: '#0F1512', borderRight: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden'})}>
          <div style={abs(22, 28, {display: 'flex', alignItems: 'center', gap: 10})}>
            <Logo size={44} />
            <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 19, color: T.ink}}>NeuraChat</span>
          </div>
          {/* nav */}
          <div style={{position: 'absolute', left: 0, top: 0, width: SIDE, transform: `translateX(${-palette * SIDE}px)`, opacity: 1 - palette}}>
            {NAV.map((n, i) => (
              <div key={n} style={abs(14, 130 + i * 76, {width: SIDE - 28, height: 58, borderRadius: 14, background: navActive === i ? 'rgba(194,255,61,0.12)' : 'transparent', display: 'flex', alignItems: 'center', paddingLeft: 18, boxSizing: 'border-box', fontFamily: SANS, fontWeight: navActive === i ? 800 : 500, fontSize: 22, color: navActive === i ? T.lime : T.sub})}>
                {n}
              </div>
            ))}
          </div>
          {/* block palette */}
          {palette > 0 ? (
            <div style={{position: 'absolute', left: 0, top: 0, width: SIDE, transform: `translateX(${(1 - palette) * SIDE}px)`}}>
              <div style={abs(24, 100, {fontFamily: MONO, fontSize: 16, letterSpacing: 3, color: T.dim})}>BLOCKS</div>
              {PALETTE.map((p, i) => {
                const hot = drag && drag.from === i ? 1 : 0;
                return (
                  <div key={p} style={abs(14, 130 + i * 76, {width: SIDE - 28, height: 58, borderRadius: 14, border: `1px solid rgba(255,255,255,${0.08 + hot * 0.3})`, background: hot ? 'rgba(194,255,61,0.1)' : 'rgba(255,255,255,0.02)', display: 'flex', alignItems: 'center', gap: 10, paddingLeft: 14, boxSizing: 'border-box', fontFamily: SANS, fontWeight: 600, fontSize: 21, color: hot ? T.lime : T.ink})}>
                    <span style={{color: T.lime, width: 22, textAlign: 'center'}}>{PAL_ICON[i]}</span>
                    {p}
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* ---------------- builder content ---------------- */}
        <div style={abs(SIDE, BAR, {width: CW, height: WH - BAR, opacity: 1 - swap, transform: `translateX(${-swap * 80}px)`})}>
          <div style={abs(0, 0, {width: CW, height: TOOL, borderBottom: '1px solid rgba(255,255,255,0.07)'})}>
            <div style={abs(32, 30, {fontFamily: SANS, fontWeight: 800, fontSize: 34, color: T.ink})}>{t > newFlow ? 'Velour · Sales flow' : 'Chat Flows'}</div>
            <div style={abs(32, 84, {display: 'flex', alignItems: 'center', gap: 10, fontFamily: SANS, fontSize: 21, color: live > 0 ? T.lime : T.sub})}>
              <span style={{width: 10, height: 10, borderRadius: 5, background: live > 0 ? T.lime : T.dim, boxShadow: live > 0 ? `0 0 10px ${T.lime}` : undefined}} />
              {live > 0 ? 'Live · replying 24/7' : t > newFlow ? 'Draft · autosaved' : '0 flows'}
            </div>
            {t > newFlow ? (
              <div style={abs(DEPLOY_XY[0] - CX0 - 85, 44, {width: 170, height: 52, borderRadius: 14, background: live > 0 ? T.green : T.lime, color: live > 0 ? '#fff' : '#0B0F0C', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 23, transform: `scale(${t > E('deploy') && t < E('deploy') + 0.2 ? 0.94 : 1})`})}>{live > 0 ? '✓ Deployed' : 'Deploy'}</div>
            ) : null}
          </div>
          {/* canvas */}
          <div style={abs(0, TOOL, {width: CW, height: WH - BAR - TOOL, backgroundImage: 'radial-gradient(rgba(255,255,255,0.09) 1.5px, transparent 1.5px)', backgroundSize: '30px 30px', overflow: 'hidden'})}>
            {t < newFlow + 0.4 ? (
              <div style={abs(0, 380, {width: CW, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 1 - ease(t, newFlow, newFlow + 0.4)})}>
                <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 30, color: T.ink}}>Start a new chat flow</div>
                <div style={{fontFamily: SANS, fontSize: 22, color: T.sub, marginTop: 8}}>Drag blocks, connect them, deploy.</div>
                <div style={{marginTop: 30, height: 64, padding: '0 34px', borderRadius: 16, background: T.lime, display: 'flex', alignItems: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 25, color: '#0B0F0C', transform: `scale(${t > newFlow - 0.05 ? 0.95 : 1})`}}>+ New flow</div>
              </div>
            ) : null}
            <svg width={CW} height={1100} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
              {EDGES.map((e) => (
                <Edge key={e[0]} t={t} at={NODES[e[0]].at} e={e} live={live} />
              ))}
            </svg>
            {NODES.map((n) => (
              <NodeCard key={n.id} n={n} t={t} live={live} />
            ))}
            {/* live banner */}
            {live > 0 ? (
              <div style={abs(30, 800, {width: 740, height: 120, borderRadius: 24, background: 'linear-gradient(100deg, rgba(194,255,61,0.16), rgba(19,168,78,0.1))', border: '1.5px solid rgba(194,255,61,0.5)', display: 'flex', alignItems: 'center', gap: 22, padding: '0 30px', boxSizing: 'border-box', opacity: live, transform: `translateY(${(1 - ease(t, E('live'), E('live') + 0.6, BACK)) * 40}px)`})}>
                <div style={{width: 60, height: 60, borderRadius: 30, background: T.lime, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, color: '#0B0F0C', fontWeight: 900, boxShadow: `0 0 ${20 + 10 * Math.sin(t * 6)}px ${T.lime}`}}>✓</div>
                <div>
                  <div style={{fontFamily: SANS, fontWeight: 900, fontSize: 34, color: T.ink}}>Your automation is live</div>
                  <div style={{fontFamily: SANS, fontSize: 22, color: T.sub, marginTop: 4}}>Selling on WhatsApp, around the clock.</div>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {/* ---------------- leads content ---------------- */}
        {inLeads ? (
          <div style={abs(SIDE, BAR, {width: CW, height: WH - BAR, opacity: swap, transform: `translateX(${(1 - swap) * 80}px)`, overflow: 'hidden', fontFamily: SANS})}>
            <div style={abs(32, 28, {fontWeight: 800, fontSize: 40, color: T.ink})}>Leads</div>
            <div style={abs(32, 82, {fontSize: 21, color: T.sub})}>Velour Perfumes · synced from WhatsApp</div>
            <div style={abs(EXPORT_XY[0] - CX0 - 90, 30, {width: 180, height: 56, borderRadius: 14, border: `1.5px solid ${t > exp ? T.lime : 'rgba(255,255,255,0.2)'}`, background: t > exp ? 'rgba(194,255,61,0.12)' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontWeight: 700, fontSize: 22, color: t > exp ? T.lime : T.ink, transform: `scale(${t > exp && t < exp + 0.2 ? 0.94 : 1})`})}>
              {t > exp && t < E('toast') ? <span style={{width: 22, height: 22, borderRadius: 11, border: '3px solid rgba(194,255,61,0.3)', borderTopColor: T.lime, transform: `rotate(${t * 720}deg)`}} /> : <span>↓</span>}
              {t > E('toast') ? 'Exported' : 'Export'}
            </div>
            {/* stats */}
            {[
              ['Orders', `${count(128, 0.3)}`],
              ['Revenue', `₹${count(63872, 0.3).toLocaleString('en-IN')}`],
              ['Paid', `${count(96, 0.3)}%`],
            ].map(([k, v], i) => {
              const a = ease(t, leadsAt + 0.2 + i * 0.1, leadsAt + 0.7 + i * 0.1, EXPO);
              return (
                <div key={k} style={abs(32 + i * 250, 140, {width: 232, height: 150, borderRadius: 22, background: i === 1 ? 'linear-gradient(160deg, rgba(194,255,61,0.14), rgba(19,168,78,0.06))' : 'rgba(255,255,255,0.04)', border: `1px solid ${i === 1 ? 'rgba(194,255,61,0.4)' : 'rgba(255,255,255,0.08)'}`, padding: 22, boxSizing: 'border-box', opacity: a, transform: `translateY(${(1 - a) * 30}px)`})}>
                  <div style={{fontSize: 20, color: T.sub}}>{k}</div>
                  <div style={{fontWeight: 900, fontSize: 44, color: i === 1 ? T.lime : T.ink, letterSpacing: -1.5, marginTop: 10}}>{v}</div>
                </div>
              );
            })}
            {/* table */}
            <div style={abs(32, 316, {width: 736, display: 'flex', fontFamily: MONO, fontSize: 16, letterSpacing: 2, color: T.dim})}>
              <span style={{width: 300}}>CUSTOMER</span>
              <span style={{width: 200}}>ORDER</span>
              <span style={{width: 110}}>AMOUNT</span>
              <span>STATUS</span>
            </div>
            {ROWS.map((r, i) => {
              const a = leadsAt + 0.5 + i * 0.16;
              const k = ease(t, a, a + 0.45, EXPO);
              const sel = i === 0 && t > E('rowClick') && drawer > 0;
              const fresh = i === 0 ? 1 - ease(t, a + 0.6, a + 2) : 0;
              return (
                <div key={r[0]} style={abs(20, ROW0 - WY - BAR + i * RH, {width: 760, height: RH - 10, borderRadius: 16, background: sel ? 'rgba(194,255,61,0.1)' : `rgba(194,255,61,${0.08 * fresh})`, border: `1px solid ${sel ? 'rgba(194,255,61,0.4)' : 'rgba(255,255,255,0.05)'}`, display: 'flex', alignItems: 'center', padding: '0 12px', boxSizing: 'border-box', opacity: k, transform: `translateY(${(1 - k) * 40}px)`})}>
                  <div style={{width: 300, display: 'flex', alignItems: 'center', gap: 14}}>
                    <div style={{width: 46, height: 46, borderRadius: 23, background: `hsl(${(i * 47) % 360}, 35%, 30%)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 20, color: T.ink}}>{r[0][0]}</div>
                    <div>
                      <div style={{fontWeight: 700, fontSize: 23, color: T.ink}}>{r[0]}</div>
                      <div style={{fontSize: 18, color: T.sub}}>{r[1]}</div>
                    </div>
                  </div>
                  <div style={{width: 200, fontSize: 21, color: T.ink}}>{r[2]}</div>
                  <div style={{width: 110, fontSize: 22, fontWeight: 700, color: T.ink}}>{r[3]}</div>
                  <div style={{padding: '6px 14px', borderRadius: 10, fontSize: 18, fontWeight: 800, background: r[4] === 'Paid' ? 'rgba(194,255,61,0.14)' : 'rgba(245,191,79,0.14)', color: r[4] === 'Paid' ? T.lime : '#F5BF4F'}}>{r[4]}</div>
                </div>
              );
            })}
            {/* order drawer */}
            {drawer > 0 ? (
              <div style={abs(CW - 440 * drawer, 0, {width: 440, height: WH - BAR, background: '#121A16', borderLeft: '1px solid rgba(194,255,61,0.3)', boxShadow: '-30px 0 60px rgba(0,0,0,0.5)', padding: 30, boxSizing: 'border-box'})}>
                <div style={{fontFamily: MONO, fontSize: 18, letterSpacing: 2, color: T.sub}}>ORDER #NC-2041</div>
                <div style={{fontWeight: 900, fontSize: 36, color: T.ink, marginTop: 8}}>Ananya Rao</div>
                <div style={{fontSize: 21, color: T.sub, marginTop: 4}}>+91 98••• ••120 · Indiranagar, Bengaluru</div>
                <div style={{marginTop: 22, padding: 20, borderRadius: 18, background: 'rgba(255,255,255,0.04)'}}>
                  {[
                    ['Item', 'Rose Oud × 1'],
                    ['Amount', '₹499'],
                    ['Payment', 'UPI · Paid'],
                    ['Payment ID', 'pay_NC8fK2Lq'],
                  ].map(([k, v]) => (
                    <div key={k} style={{display: 'flex', justifyContent: 'space-between', marginTop: 8, fontSize: 21}}>
                      <span style={{color: T.sub}}>{k}</span>
                      <span style={{color: k === 'Payment' ? T.lime : T.ink, fontWeight: 700, fontFamily: k === 'Payment ID' ? MONO : SANS}}>{v}</span>
                    </div>
                  ))}
                </div>
                <div style={{marginTop: 26, fontFamily: MONO, fontSize: 16, letterSpacing: 2, color: T.dim}}>TIMELINE</div>
                {['Product viewed', 'Tapped Buy now', 'Shared name & location', 'Paid ₹499', 'Confirmation sent'].map((st, i) => {
                  const a = E('rowClick') + 0.4 + i * 0.18;
                  const k = ease(t, a, a + 0.3, EXPO);
                  return (
                    <div key={st} style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 16, opacity: k, transform: `translateX(${(1 - k) * 20}px)`}}>
                      <div style={{width: 22, height: 22, borderRadius: 11, background: T.lime, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, color: '#0B0F0C', fontWeight: 900}}>✓</div>
                      <span style={{fontSize: 22, color: T.ink}}>{st}</span>
                      <span style={{marginLeft: 'auto', fontFamily: MONO, fontSize: 17, color: T.dim}}>9:4{1 + i}</span>
                    </div>
                  );
                })}
              </div>
            ) : null}
            {/* export toast */}
            {toast > 0 ? (
              <div style={abs(CW / 2 - 300, WH - BAR - 150 + (1 - toast) * 40, {width: 600, height: 96, borderRadius: 24, background: '#F6F7F2', display: 'flex', alignItems: 'center', gap: 18, padding: '0 26px', boxSizing: 'border-box', opacity: toast, boxShadow: '0 20px 50px rgba(0,0,0,0.5)'})}>
                <div style={{width: 50, height: 50, borderRadius: 25, background: T.green, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 900}}>✓</div>
                <div>
                  <div style={{fontWeight: 800, fontSize: 25, color: '#0B0F0C'}}>customers.csv exported</div>
                  <div style={{fontSize: 19, color: '#5E6660'}}>128 rows · names, locations, orders, payments</div>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>

      {/* ghost block while dragging */}
      {drag ? (
        (() => {
          const k = clampK(t, drag.at - 0.8, drag.at);
          const [sx, sy] = palPos(drag.from!);
          const tx = CX0 + drag.x + 120;
          const ty = CY0 + drag.y + 50;
          const e = Easing.inOut(Easing.cubic)(k);
          return (
            <div style={abs(lerp(sx, tx, e) - 120, lerp(sy, ty, e) - 30, {width: 240, height: 60, borderRadius: 14, background: 'rgba(194,255,61,0.22)', border: `2px solid ${T.lime}`, boxShadow: `0 20px 40px rgba(0,0,0,0.5), 0 0 24px rgba(194,255,61,0.5)`, display: 'flex', alignItems: 'center', gap: 10, paddingLeft: 16, boxSizing: 'border-box', fontFamily: SANS, fontWeight: 800, fontSize: 22, color: T.ink, transform: `rotate(${-4 * Math.sin(Math.PI * k)}deg) scale(${1 + 0.06 * Math.sin(Math.PI * k)})`, zIndex: 30})}>
              <span style={{color: T.lime}}>{PAL_ICON[drag.from!]}</span>
              {PALETTE[drag.from!]}
            </div>
          );
        })()
      ) : null}

      {/* callouts */}
      <Callout t={t} a={E('n_trig') + 0.3} b={START.b2 + 0.3} x={1020} y={1556} text="Trigger: every incoming message" side="r" />
      <Callout t={t} a={START.b2 + 1.6} b={START.b3 + 0.3} x={1020} y={1556} text="Capture purchase intent" side="r" />
      <Callout t={t} a={E('n_pay') + 0.4} b={START.b4 + 0.4} x={1020} y={1556} text="Collect customer details" side="r" />
      <Callout t={t} a={START.leads + 1.6} b={START.track + 0.2} x={1020} y={1556} text="Every order saved automatically" side="r" />
      <Cursor x={cx} y={cy} t={t} clicks={clicks} o={ease(t, s, s + 0.5)} scale={1.2} />
    </>
  );
};
const END_T = START.nocode + 0.4;
const clampK = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
