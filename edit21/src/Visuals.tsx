// Motion graphics for IMG_4619: one visual per spoken phrase, in the lower half of the frame.
// Every visual is drawn in code (cards, phones, icons, counters) so it stays crisp and on-brand.
import React from 'react';
import {Img, interpolate, spring, staticFile} from 'remotion';

const FPS = 30;
const C = {
  ink: '#14161C',
  sub: '#6B7280',
  line: '#E6E8EE',
  card: 'rgba(255,255,255,0.97)',
  orange: '#FF6A1A',
  orange2: '#FFA43A',
  cyan: '#22B8FF',
  cyan2: '#7FF0FF',
  green: '#25D366',
  greenDark: '#128C7E',
  red: '#FF3B4E',
  lime: '#7BE04A',
  gold: '#FFC23A',
};
const font = 'Pop';

// ---------- animation helpers ----------
const sp = (lt: number, delay = 0, cfg = {damping: 14, stiffness: 170, mass: 0.7}) =>
  lt < delay ? 0 : spring({frame: (lt - delay) * FPS, fps: FPS, config: cfg});
const ramp = (lt: number, a: number, b: number) => interpolate(lt, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const pop = (p: number, y = 40): React.CSSProperties => ({opacity: Math.min(1, p * 1.6), transform: `translateY(${(1 - p) * y}px) scale(${0.85 + 0.15 * p})`});
const count = (lt: number, a: number, b: number, from: number, to: number) => Math.round(from + (to - from) * Easing(ramp(lt, a, b)));
const Easing = (x: number) => 1 - Math.pow(1 - x, 3);
const inr = (n: number) => '₹' + n.toLocaleString('en-IN');

// ---------- primitives ----------
const Card: React.FC<{w: number; h?: number; pad?: number; style?: React.CSSProperties; children?: React.ReactNode; dark?: boolean}> = ({w, h, pad = 28, style, children, dark}) => (
  <div style={{width: w, height: h, padding: pad, boxSizing: 'border-box', borderRadius: 34, background: dark ? 'rgba(18,20,28,0.92)' : C.card, boxShadow: '0 24px 60px rgba(0,0,0,0.35), 0 4px 12px rgba(0,0,0,0.18)', fontFamily: font, color: dark ? '#fff' : C.ink, position: 'relative', overflow: 'hidden', ...style}}>
    {children}
  </div>
);
const T: React.FC<{s: number; w?: number; c?: string; style?: React.CSSProperties; children: React.ReactNode}> = ({s, w = 700, c, style, children}) => (
  <div style={{fontFamily: font, fontSize: s, fontWeight: w, color: c, lineHeight: 1.15, letterSpacing: s > 40 ? -1 : 0, ...style}}>{children}</div>
);
const Pill: React.FC<{bg: string; c?: string; s?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({bg, c = '#fff', s = 24, children, style}) => (
  <span style={{display: 'inline-flex', alignItems: 'center', gap: 8, background: bg, color: c, fontFamily: font, fontWeight: 700, fontSize: s, padding: `${s * 0.3}px ${s * 0.7}px`, borderRadius: 999, ...style}}>{children}</span>
);

// ---------- icons (simple strokes, 24-unit viewBox) ----------
type IP = {s?: number; c?: string; w?: number};
const Svg: React.FC<IP & {children: React.ReactNode; fill?: string}> = ({s = 48, c = C.ink, w = 2, children, fill = 'none'}) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill={fill} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);
const I = {
  dumbbell: (p: IP) => <Svg {...p}><path d="M6 7v10M3.5 9.5v5M18 7v10M20.5 9.5v5M6 12h12" /></Svg>,
  megaphone: (p: IP) => <Svg {...p}><path d="M3 10v4h3l7 4V6L6 10H3z" /><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" /></Svg>,
  user: (p: IP) => <Svg {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></Svg>,
  clock: (p: IP) => <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg>,
  check: (p: IP) => <Svg {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></Svg>,
  bolt: (p: IP) => <Svg {...p}><path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" /></Svg>,
  chat: (p: IP) => <Svg {...p}><path d="M4 5h16v11H9l-5 4V5z" /></Svg>,
  phone: (p: IP) => <Svg {...p}><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2z" /></Svg>,
  calendar: (p: IP) => <Svg {...p}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></Svg>,
  gift: (p: IP) => <Svg {...p}><rect x="3" y="9" width="18" height="12" rx="1.5" /><path d="M2 9h20M12 9v12M12 9C9 9 7 7.5 7.5 5.5S11 5 12 9zM12 9c3 0 5-1.5 4.5-3.5S13 5 12 9z" /></Svg>,
  globe: (p: IP) => <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" /></Svg>,
  shield: (p: IP) => <Svg {...p}><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" /><path d="M8.5 12l2.5 2.5L16 9.5" /></Svg>,
  doc: (p: IP) => <Svg {...p}><path d="M6 2h8l5 5v15H6z" /><path d="M14 2v5h5M9 13h7M9 17h5" /></Svg>,
  pin: (p: IP) => <Svg {...p}><path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z" /><circle cx="12" cy="10" r="2.5" /></Svg>,
  rupee: (p: IP) => <Svg {...p}><path d="M7 4h11M7 9h11M7 4c6 0 7.5 2.5 7.5 5S12 14 7 14l8 7" /></Svg>,
  question: (p: IP) => <Svg {...p}><path d="M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4" /><circle cx="12" cy="18" r="0.6" fill={p.c} /></Svg>,
  inbox: (p: IP) => <Svg {...p}><path d="M3 13l3-8h12l3 8v6H3z" /><path d="M3 13h5l1.5 2.5h5L16 13h5" /></Svg>,
  flow: (p: IP) => <Svg {...p}><rect x="3" y="3" width="7" height="6" rx="1.5" /><rect x="14" y="15" width="7" height="6" rx="1.5" /><path d="M6.5 9v3.5a2 2 0 0 0 2 2h9V15" /></Svg>,
};
// Chat-app glyph (round bubble with a handset), drawn generically.
const ChatApp: React.FC<{s?: number}> = ({s = 64}) => (
  <div style={{width: s, height: s, borderRadius: s / 2, background: C.green, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 6px 16px rgba(37,211,102,0.45)'}}>
    <I.phone s={s * 0.52} c="#fff" w={2.2} />
  </div>
);
const Avatar: React.FC<{s?: number; hue: number; style?: React.CSSProperties}> = ({s = 72, hue, style}) => (
  <div style={{width: s, height: s, borderRadius: s / 2, background: `linear-gradient(160deg, hsl(${hue} 85% 66%), hsl(${hue + 25} 80% 48%))`, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden', border: '4px solid #fff', boxShadow: '0 6px 14px rgba(0,0,0,0.2)', ...style}}>
    <svg width={s * 0.78} height={s * 0.78} viewBox="0 0 24 24"><circle cx="12" cy="9" r="4.6" fill="rgba(255,255,255,0.92)" /><path d="M3 24c1.2-5 4.6-8 9-8s7.8 3 9 8z" fill="rgba(255,255,255,0.92)" /></svg>
  </div>
);
const Bubble: React.FC<{me?: boolean; children: React.ReactNode; p: number; time?: string; ticks?: boolean; s?: number}> = ({me, children, p, time, ticks, s = 27}) => (
  <div style={{alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: '82%', background: me ? '#DCF8C6' : '#fff', color: C.ink, borderRadius: 22, borderTopLeftRadius: me ? 22 : 6, borderTopRightRadius: me ? 6 : 22, padding: '12px 18px', fontFamily: font, fontWeight: 600, fontSize: s, lineHeight: 1.25, boxShadow: '0 2px 6px rgba(0,0,0,0.12)', transformOrigin: me ? '100% 0' : '0 0', ...pop(p, 20)}}>
    {children}
    {time && <div style={{fontSize: s * 0.6, color: C.sub, textAlign: 'right', marginTop: 2, fontWeight: 500}}>{time}{ticks && <span style={{color: '#34B7F1', marginLeft: 6}}>✓✓</span>}</div>}
  </div>
);
const Typing: React.FC<{lt: number; p: number}> = ({lt, p}) => (
  <div style={{alignSelf: 'flex-start', background: '#fff', borderRadius: 22, borderTopLeftRadius: 6, padding: '16px 20px', display: 'flex', gap: 8, ...pop(p, 10)}}>
    {[0, 1, 2].map((i) => <div key={i} style={{width: 12, height: 12, borderRadius: 6, background: '#9AA1AD', transform: `translateY(${Math.sin(lt * 9 - i * 0.9) * 4}px)`}} />)}
  </div>
);
// Phone with a chat app screen.
const Phone: React.FC<{title: string; sub?: string; children: React.ReactNode; h?: number; badge?: number}> = ({title, sub, children, h = 520, badge}) => (
  <div style={{width: 430, height: h, borderRadius: 52, background: '#111', padding: 12, boxSizing: 'border-box', boxShadow: '0 30px 70px rgba(0,0,0,0.45)', position: 'relative'}}>
    <div style={{width: '100%', height: '100%', borderRadius: 42, overflow: 'hidden', background: '#ECE5DD', display: 'flex', flexDirection: 'column'}}>
      <div style={{background: C.greenDark, color: '#fff', padding: '22px 22px 16px', display: 'flex', alignItems: 'center', gap: 14, fontFamily: font}}>
        <div style={{width: 50, height: 50, borderRadius: 25, background: 'rgba(255,255,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><I.dumbbell s={30} c="#fff" /></div>
        <div>
          <div style={{fontWeight: 700, fontSize: 25}}>{title}</div>
          {sub && <div style={{fontSize: 18, opacity: 0.85}}>{sub}</div>}
        </div>
      </div>
      <div style={{flex: 1, padding: 18, display: 'flex', flexDirection: 'column', gap: 12, justifyContent: 'flex-end'}}>{children}</div>
    </div>
    {badge !== undefined && badge > 0 && (
      <div style={{position: 'absolute', top: -14, right: -14, minWidth: 64, height: 64, borderRadius: 32, background: C.red, color: '#fff', fontFamily: font, fontWeight: 800, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 12px', boxShadow: '0 6px 16px rgba(255,59,78,0.5)', border: '4px solid #fff'}}>{badge}</div>
    )}
  </div>
);
const Row: React.FC<{gap?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({gap = 18, children, style}) => <div style={{display: 'flex', alignItems: 'center', gap, ...style}}>{children}</div>;
const Col: React.FC<{gap?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({gap = 14, children, style}) => <div style={{display: 'flex', flexDirection: 'column', gap, ...style}}>{children}</div>;
const IconTile: React.FC<{bg: string; children: React.ReactNode; s?: number}> = ({bg, children, s = 92}) => (
  <div style={{width: s, height: s, borderRadius: s * 0.3, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 22px rgba(0,0,0,0.22)'}}>{children}</div>
);
const grad = (a: string, b: string) => `linear-gradient(135deg, ${a}, ${b})`;

// ---------- the visuals, one per caption group ----------
type VP = {lt: number; dur: number};

const AdPost: React.FC<VP> = ({lt}) => {
  const p = sp(lt, 0);
  const m = sp(lt, 0.5);
  return (
    <Row gap={22} style={{alignItems: 'flex-end'}}>
      <Card w={560} pad={0} style={pop(p)}>
        <Row gap={14} style={{padding: '20px 22px'}}>
          <IconTile bg={grad(C.orange2, C.orange)} s={58}><I.dumbbell s={34} c="#fff" w={2.4} /></IconTile>
          <div><T s={26}>Your Gym</T><T s={19} w={500} c={C.sub}>Sponsored</T></div>
        </Row>
        <div style={{height: 230, background: grad('#FF8A3D', '#FF3D7F'), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, position: 'relative'}}>
          <div style={{transform: `rotate(${Math.sin(lt * 3) * 6}deg)`}}><I.dumbbell s={110} c="#fff" w={2.2} /></div>
          <T s={40} w={800} c="#fff">TRANSFORM 2027</T>
        </div>
        <Row style={{padding: '18px 22px', justifyContent: 'space-between'}}>
          <T s={22} w={600} c={C.sub}>yourgym.in</T>
          <Pill bg={C.cyan} s={24}>Join now</Pill>
        </Row>
      </Card>
      <div style={{...pop(m), marginBottom: 30}}>
        <IconTile bg={grad(C.cyan2, C.cyan)} s={120}><I.megaphone s={70} c="#fff" w={2.2} /></IconTile>
      </div>
    </Row>
  );
};

const Budget: React.FC<VP> = ({lt}) => {
  const p = sp(lt, 0);
  const bars = [0.35, 0.55, 0.75, 1];
  return (
    <Card w={720} style={pop(p)}>
      <Row style={{justifyContent: 'space-between'}}>
        <Row gap={14}><IconTile bg={grad(C.orange2, C.orange)} s={64}><I.rupee s={38} c="#fff" w={2.4} /></IconTile><T s={30}>Marketing budget</T></Row>
        <Pill bg="#FFF1E8" c={C.orange} s={24}>{inr(count(lt, 0.2, 1.4, 5000, 40000))}</Pill>
      </Row>
      <Row gap={26} style={{height: 210, alignItems: 'flex-end', marginTop: 24, paddingLeft: 12}}>
        {bars.map((b, i) => {
          const g = sp(lt, 0.15 + i * 0.15, {damping: 16, stiffness: 120, mass: 0.8});
          return <div key={i} style={{flex: 1, height: 200 * b * g, borderRadius: 16, background: grad(C.orange2, C.orange)}} />;
        })}
      </Row>
    </Card>
  );
};

const Leads: React.FC<VP> = ({lt}) => {
  const p = sp(lt, 0);
  return (
    <Card w={760} style={{...pop(p), textAlign: 'center'}}>
      <T s={28} w={600} c={C.sub}>New leads this week</T>
      <T s={110} w={800} c={C.cyan} style={{letterSpacing: -4}}>+{count(lt, 0.1, 1.2, 0, 128)}</T>
      <Row gap={-14} style={{justifyContent: 'center', marginTop: 8}}>
        {[200, 20, 280, 150, 330, 45, 100].map((h, i) => (
          <div key={i} style={{marginLeft: i ? -14 : 0, ...pop(sp(lt, 0.15 + i * 0.09), 30)}}><Avatar hue={h} s={82} /></div>
        ))}
      </Row>
    </Card>
  );
};

const Question: React.FC<VP> = ({lt}) => {
  const p = sp(lt, 0, {damping: 9, stiffness: 160, mass: 0.7});
  const ring = (lt * 0.9) % 1;
  return (
    <div style={{position: 'relative', width: 380, height: 380, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{position: 'absolute', width: 260 + ring * 160, height: 260 + ring * 160, borderRadius: '50%', border: `6px solid ${C.orange2}`, opacity: (1 - ring) * 0.7 * p}} />
      <div style={{width: 260, height: 260, borderRadius: 130, background: grad(C.orange2, C.orange), display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 24px 60px rgba(255,106,26,0.5)', transform: `scale(${p}) rotate(${Math.sin(lt * 4) * 8}deg)`}}>
        <I.question s={190} c="#fff" w={2.6} />
      </div>
    </div>
  );
};

const Whatsapp: React.FC<VP> = ({lt}) => {
  const p = sp(lt, 0);
  const msgs = ['Hi! Is the gym open on Sunday?', 'What are the monthly fees?', 'Do you have a free trial?'];
  return (
    <Row gap={24} style={pop(p)}>
      <Phone title="Gym Enquiries" sub="online" badge={Math.min(3, Math.floor(ramp(lt, 0.4, 2.2) * 3 + 0.001))}>
        {msgs.map((m, i) => <Bubble key={i} p={sp(lt, 0.4 + i * 0.6)} time={`9:${41 + i} am`}>{m}</Bubble>)}
      </Phone>
      <div style={pop(sp(lt, 0.2))}><ChatApp s={120} /></div>
    </Row>
  );
};

const Unread: React.FC<VP> = ({lt}) => {
  const p = sp(lt, 0);
  const n = count(lt, 0.1, 1.6, 3, 47);
  const shake = lt < 1.8 ? Math.sin(lt * 50) * 4 * (1 - ramp(lt, 1.4, 1.8)) : 0;
  return (
    <Card w={660} style={{...pop(p), display: 'flex', alignItems: 'center', gap: 34}}>
      <div style={{position: 'relative', transform: `translateX(${shake}px) rotate(${shake}deg)`}}>
        <ChatApp s={170} />
        <div style={{position: 'absolute', top: -16, right: -24, minWidth: 88, height: 88, borderRadius: 44, background: C.red, color: '#fff', fontFamily: font, fontWeight: 800, fontSize: 42, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '6px solid #fff', padding: '0 10px'}}>{n}</div>
      </div>
      <Col gap={6}>
        <T s={52} w={800}>{n} unread</T>
        <T s={30} w={600} c={C.sub}>enquiries waiting</T>
        <Pill bg="#FFE8EA" c={C.red} s={24} style={{alignSelf: 'flex-start', marginTop: 8}}>Can your team keep up?</Pill>
      </Col>
    </Card>
  );
};

const Funnel: React.FC<VP> = ({lt}) => {
  const p = sp(lt, 0);
  const tiers = [{w: 560, c: C.cyan2, t: 'Ads & reels'}, {w: 440, c: C.cyan, t: 'Enquiries'}, {w: 320, c: '#1B7FE0', t: 'New leads'}];
  return (
    <Col gap={10} style={{alignItems: 'center', ...pop(p)}}>
      {tiers.map((s, i) => {
        const g = sp(lt, 0.15 + i * 0.25);
        return (
          <div key={i} style={{width: s.w, height: 96, background: s.c, clipPath: 'polygon(0 0,100% 0,92% 100%,8% 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: g, transform: `scaleX(${0.6 + 0.4 * g})`}}>
            <T s={34} w={800} c="#fff">{s.t}</T>
          </div>
        );
      })}
      <Pill bg={C.lime} c={C.ink} s={30} style={{...pop(sp(lt, 1.0)), marginTop: 6}}>More leads</Pill>
    </Col>
  );
};

const SaveEnquiries: React.FC<VP> = ({lt}) => {
  const items = ['Fees enquiry', 'Trial request', 'Timings question'];
  const save = sp(lt, 1.4, {damping: 11, stiffness: 160, mass: 0.7});
  return (
    <Row gap={30}>
      <Col gap={14}>
        {items.map((t, i) => {
          const pin = sp(lt, i * 0.15);
          const fall = ramp(lt, 0.7 + i * 0.12, 1.3 + i * 0.12) * (1 - save);
          return (
            <div key={i} style={{...pop(pin), transform: `translateY(${fall * 90}px) rotate(${fall * (i - 1) * 14}deg)`, opacity: Math.min(pin, 1 - fall * 0.7)}}>
              <Card w={420} pad={20} style={{display: 'flex', alignItems: 'center', gap: 16}}>
                <I.chat s={42} c={C.greenDark} w={2.2} /><T s={28}>{t}</T>
                <Pill bg={save > 0.5 ? '#E6F9EE' : '#FFE8EA'} c={save > 0.5 ? C.greenDark : C.red} s={20} style={{marginLeft: 'auto'}}>{save > 0.5 ? 'Saved' : 'Lost?'}</Pill>
              </Card>
            </div>
          );
        })}
      </Col>
      <div style={{transform: `scale(${save})`, opacity: save}}>
        <IconTile bg={grad('#3FE08A', C.greenDark)} s={170}><I.shield s={110} c="#fff" w={2} /></IconTile>
      </div>
    </Row>
  );
};

const AskingFees: React.FC<VP> = ({lt}) => {
  const p = sp(lt, 0);
  return (
    <Row gap={24} style={pop(p)}>
      <Avatar hue={210} s={130} />
      <Col gap={14} style={{width: 560}}>
        {lt < 0.9 ? <Typing lt={lt} p={sp(lt, 0.1)} /> : <Bubble p={sp(lt, 0.9)} s={34} time="7:02 pm">Hi! How much is the gym membership?</Bubble>}
        <Bubble p={sp(lt, 1.7)} s={34} time="7:02 pm">And what are the fees for personal training?</Bubble>
      </Col>
    </Row>
  );
};

const Plans: React.FC<VP> = ({lt}) => {
  const plans = [{n: 'Monthly', pr: 1499}, {n: 'Quarterly', pr: 3999, hot: true}, {n: 'Yearly', pr: 11999}];
  const focus = Math.min(2, Math.floor(ramp(lt, 0.6, 2.0) * 3));
  return (
    <Row gap={18} style={{alignItems: 'flex-end'}}>
      {plans.map((pl, i) => {
        const p = sp(lt, i * 0.12);
        const on = i === focus;
        return (
          <div key={i} style={{...pop(p), transform: `${pop(p).transform} translateY(${on ? -22 : 0}px)`}}>
            <Card w={250} pad={24} style={{textAlign: 'center', border: on ? `5px solid ${C.cyan}` : '5px solid transparent'}}>
              {pl.hot && <Pill bg={C.orange} s={18} style={{marginBottom: 8}}>Popular</Pill>}
              <T s={28} c={C.sub} w={600}>{pl.n}</T>
              <T s={46} w={800}>{inr(pl.pr)}</T>
              <Col gap={6} style={{marginTop: 12, alignItems: 'center'}}>
                {['Gym access', 'Trainer'].map((f) => <Row key={f} gap={6}><I.check s={22} c={C.greenDark} w={3} /><T s={20} w={500} c={C.sub}>{f}</T></Row>)}
              </Col>
            </Card>
          </div>
        );
      })}
    </Row>
  );
};

const Decision: React.FC<VP> = ({lt}) => {
  const p = sp(lt, 0);
  const tick = sp(lt, 1.2, {damping: 10, stiffness: 200, mass: 0.6});
  return (
    <Card w={640} style={{...pop(p), display: 'flex', alignItems: 'center', gap: 30}}>
      <div style={{width: 130, height: 130, borderRadius: 30, border: `8px solid ${tick > 0.3 ? C.green : C.line}`, background: tick > 0.3 ? C.green : '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{transform: `scale(${tick})`}}><I.check s={100} c="#fff" w={3.4} /></div>
      </div>
      <Col gap={6}>
        <T s={30} w={600} c={C.sub}>Deciding which gym…</T>
        <T s={52} w={800}>{tick > 0.3 ? 'Ready to join!' : 'Join this gym?'}</T>
      </Col>
    </Card>
  );
};

const TeamBusy: React.FC<VP> = ({lt}) => (
  <Row gap={20}>
    {[30, 190, 320].map((h, i) => {
      const p = sp(lt, i * 0.15);
      const ring = Math.sin(lt * 40 + i) * 5 * (Math.sin(lt * 3 + i) > 0 ? 1 : 0);
      return (
        <Card key={i} w={230} pad={22} style={{...pop(p), textAlign: 'center'}}>
          <div style={{display: 'flex', justifyContent: 'center'}}><Avatar hue={h} s={100} /></div>
          <div style={{display: 'flex', justifyContent: 'center', margin: '12px 0', transform: `rotate(${ring}deg)`}}><I.phone s={44} c={C.red} w={2.2} /></div>
          <Pill bg={C.red} s={22}>Busy</Pill>
        </Card>
      );
    })}
  </Row>
);

const ReplyDelayed: React.FC<VP> = ({lt}) => {
  const p = sp(lt, 0);
  const hrs = count(lt, 0.4, 1.8, 0, 3);
  return (
    <Row gap={24} style={pop(p)}>
      <Col gap={14} style={{width: 520}}>
        <Bubble p={1} s={32} time="10:15 am">Hi, what are your membership fees?</Bubble>
        <Card w={520} pad={20} dark style={{display: 'flex', alignItems: 'center', gap: 16, ...pop(sp(lt, 0.4), 16)}}>
          <div style={{transform: `rotate(${lt * 200}deg)`}}><I.clock s={50} c={C.red} w={2.4} /></div>
          <T s={30} w={700}>No reply for {hrs}h</T>
        </Card>
      </Col>
    </Row>
  );
};

const FollowupMissed: React.FC<VP> = ({lt}) => {
  const p = sp(lt, 0);
  const strike = ramp(lt, 0.7, 1.1);
  return (
    <Card w={620} pad={0} style={pop(p)}>
      <Row style={{background: grad(C.orange2, C.orange), padding: '18px 26px', justifyContent: 'space-between'}}>
        <Row gap={12}><I.calendar s={40} c="#fff" w={2.4} /><T s={30} c="#fff">Follow-ups</T></Row>
        <T s={24} w={600} c="#fff">Tuesday</T>
      </Row>
      <Col gap={14} style={{padding: 26}}>
        {['Call Rahul about trial', 'Send plans to Priya'].map((t, i) => (
          <Row key={i} gap={14} style={{position: 'relative'}}>
            <div style={{width: 30, height: 30, borderRadius: 8, border: `4px solid ${C.line}`}} />
            <T s={30} w={600} c={strike > 0.5 ? C.sub : C.ink}>{t}</T>
            <div style={{position: 'absolute', left: 44, top: '50%', height: 4, width: `${strike * 380}px`, background: C.red}} />
          </Row>
        ))}
        <Pill bg="#FFE8EA" c={C.red} s={24} style={{alignSelf: 'flex-start', ...pop(sp(lt, 1.1), 10)}}>Missed</Pill>
      </Col>
    </Card>
  );
};

const PotentialMembers: React.FC<VP> = ({lt}) => (
  <Col gap={16} style={{alignItems: 'center'}}>
    <Row gap={16}>{[15, 200, 330, 90, 260].map((h, i) => <div key={i} style={pop(sp(lt, i * 0.1), 30)}><Avatar hue={h} s={118} /></div>)}</Row>
    <Pill bg="rgba(18,20,28,0.85)" s={30} style={pop(sp(lt, 0.5), 10)}>Potential members</Pill>
  </Col>
);

const OtherOptions: React.FC<VP> = ({lt}) => {
  const walk = ramp(lt, 0.3, 1.8);
  return (
    <Row gap={20} style={{width: 860, justifyContent: 'space-between'}}>
      <Row gap={-10}>
        {[15, 200, 330].map((h, i) => <div key={i} style={{marginLeft: i ? -14 : 0, transform: `translateX(${Easing(walk) * 220}px)`, opacity: 1 - walk * 0.6}}><Avatar hue={h} s={96} /></div>)}
      </Row>
      <Col gap={14}>
        {['Other gym', 'Other gym'].map((t, i) => (
          <Card key={i} w={300} pad={18} style={{display: 'flex', alignItems: 'center', gap: 12, ...pop(sp(lt, 0.1 + i * 0.15))}}>
            <I.pin s={44} c={C.red} w={2.2} /><T s={28}>{t}</T><T s={20} w={600} c={C.sub} style={{marginLeft: 'auto'}}>{i ? '1.2 km' : '800 m'}</T>
          </Card>
        ))}
      </Col>
    </Row>
  );
};

const AdSpend: React.FC<VP> = ({lt}) => {
  const p = sp(lt, 0);
  return (
    <Card w={700} dark style={{...pop(p), textAlign: 'center'}}>
      <Row gap={14} style={{justifyContent: 'center'}}><I.megaphone s={44} c={C.orange2} w={2.2} /><T s={30} w={600} c="#C9CED8">Spent on ads this month</T></Row>
      <T s={104} w={800} c={C.orange2} style={{letterSpacing: -3, marginTop: 6}}>{inr(count(lt, 0.1, 1.6, 0, 50000))}</T>
      <div style={{height: 14, borderRadius: 7, background: 'rgba(255,255,255,0.12)', marginTop: 14, overflow: 'hidden'}}>
        <div style={{height: '100%', width: `${ramp(lt, 0.1, 1.6) * 100}%`, background: grad(C.orange2, C.red)}} />
      </div>
    </Card>
  );
};

const Node: React.FC<{p: number; bg: string; icon: React.ReactNode; label: string}> = ({p, bg, icon, label}) => (
  <Col gap={10} style={{alignItems: 'center', ...pop(p)}}>
    <IconTile bg={bg} s={150}>{icon}</IconTile>
    <Pill bg="rgba(18,20,28,0.85)" s={24}>{label}</Pill>
  </Col>
);
const Dash: React.FC<{lt: number; p: number}> = ({lt, p}) => (
  <div style={{width: 90, height: 8, marginBottom: 50, borderRadius: 4, opacity: p, backgroundImage: `repeating-linear-gradient(90deg, #fff 0 16px, transparent 16px 28px)`, backgroundPosition: `${lt * 80}px 0`, filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.5))'}} />
);
const SystemFlow: React.FC<VP> = ({lt}) => (
  <Row gap={14}>
    <Node p={sp(lt, 0)} bg={grad('#3FE08A', C.greenDark)} icon={<I.chat s={84} c="#fff" w={2} />} label="Enquiries" />
    <Dash lt={lt} p={ramp(lt, 0.3, 0.5)} />
    <Node p={sp(lt, 0.4)} bg={grad(C.cyan2, C.cyan)} icon={<I.bolt s={84} c="#fff" w={2} />} label="Automation" />
    <Dash lt={lt} p={ramp(lt, 0.7, 0.9)} />
    <Node p={sp(lt, 0.8)} bg={grad(C.orange2, C.orange)} icon={<I.check s={84} c="#fff" w={2.6} />} label="Managed" />
  </Row>
);

const AutoReply: React.FC<VP> = ({lt}) => (
  <Row gap={24} style={pop(sp(lt, 0))}>
    <Phone title="Your Gym" sub="Auto-reply on" h={540}>
      <Bubble p={sp(lt, 0.2)} time="6:30 am">What are your gym timings?</Bubble>
      <Bubble me p={sp(lt, 0.8)} time="6:30 am" ticks>Hi! We're open 5 am to 11 pm, all 7 days. Want a free trial?</Bubble>
    </Phone>
    <Pill bg={C.ink} s={28} style={{...pop(sp(lt, 1.2)), alignSelf: 'center'}}><I.bolt s={30} c={C.gold} w={2.4} /> Replied in 2 sec</Pill>
  </Row>
);

const SharePlans: React.FC<VP> = ({lt}) => (
  <Phone title="Your Gym" sub="Auto-reply on" h={540}>
    <Bubble p={sp(lt, 0)} time="8:12 pm">Can you share plans and pricing?</Bubble>
    <div style={{alignSelf: 'flex-end', ...pop(sp(lt, 0.5), 20)}}>
      <div style={{background: '#DCF8C6', borderRadius: 22, borderTopRightRadius: 6, padding: 12, width: 320}}>
        <Row gap={12} style={{background: '#fff', borderRadius: 14, padding: 14}}>
          <I.doc s={46} c={C.red} w={2} />
          <Col gap={2}><T s={22}>Membership Plans.pdf</T><T s={17} w={500} c={C.sub}>2 pages · PDF</T></Col>
        </Row>
        <Col gap={4} style={{padding: '10px 6px 2px', fontFamily: font}}>
          {[['Monthly', 1499], ['Quarterly', 3999], ['Yearly', 11999]].map(([n, pr], i) => (
            <Row key={i} style={{justifyContent: 'space-between', ...pop(sp(lt, 0.8 + i * 0.15), 8)}}><T s={21} w={600}>{n}</T><T s={21} w={800}>{inr(pr as number)}</T></Row>
          ))}
        </Col>
      </div>
    </div>
  </Phone>
);

const InboxTags: React.FC<VP> = ({lt}) => {
  const rows = [{n: 'Rahul', m: 'Fees for 3 months?', tag: 'New', c: C.cyan}, {n: 'Priya', m: 'Booked a trial', tag: 'Hot', c: C.orange}, {n: 'Aman', m: 'Will visit Monday', tag: 'Follow-up', c: '#8B5CF6'}, {n: 'Sneha', m: 'Paid yearly plan', tag: 'Joined', c: C.greenDark}];
  return (
    <Card w={720} pad={22} style={pop(sp(lt, 0))}>
      <Row gap={12} style={{marginBottom: 10}}><I.inbox s={40} c={C.ink} w={2.2} /><T s={30}>Enquiries inbox</T></Row>
      <Col gap={10}>
        {rows.map((r, i) => (
          <Row key={i} gap={14} style={{padding: '10px 6px', borderTop: `2px solid ${C.line}`, ...pop(sp(lt, 0.2 + i * 0.18), 16)}}>
            <Avatar hue={(i * 83) % 360} s={58} />
            <Col gap={0}><T s={25}>{r.n}</T><T s={20} w={500} c={C.sub}>{r.m}</T></Col>
            <Pill bg={r.c} s={20} style={{marginLeft: 'auto'}}>{r.tag}</Pill>
          </Row>
        ))}
      </Col>
    </Card>
  );
};

const Workflow: React.FC<VP> = ({lt}) => {
  const steps = [{d: 'Day 1', t: 'Welcome message'}, {d: 'Day 3', t: 'Free trial reminder'}, {d: 'Day 7', t: 'Special joining offer'}];
  return (
    <Card w={640} style={pop(sp(lt, 0))}>
      <Row gap={12} style={{marginBottom: 14}}><I.flow s={40} c={C.cyan} w={2.2} /><T s={30}>Auto follow-up</T></Row>
      <Col gap={0}>
        {steps.map((s, i) => {
          const on = ramp(lt, 0.4 + i * 0.4, 0.6 + i * 0.4);
          return (
            <Row key={i} gap={18} style={{alignItems: 'stretch'}}>
              <Col gap={0} style={{alignItems: 'center', width: 44}}>
                <div style={{width: 40, height: 40, borderRadius: 20, background: on > 0.5 ? C.green : C.line, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{on > 0.5 && <I.check s={28} c="#fff" w={3.2} />}</div>
                {i < 2 && <div style={{width: 5, flex: 1, minHeight: 34, background: C.line}}><div style={{width: '100%', height: `${ramp(lt, 0.6 + i * 0.4, 0.8 + i * 0.4) * 100}%`, background: C.green}} /></div>}
              </Col>
              <Col gap={0} style={{paddingBottom: 14}}><T s={20} w={700} c={C.cyan}>{s.d}</T><T s={28} w={600}>{s.t}</T></Col>
            </Row>
          );
        })}
      </Col>
    </Card>
  );
};

const Kanban: React.FC<VP> = ({lt}) => {
  const move = ramp(lt, 0.6, 1.3);
  const cols = [{t: 'New', c: C.cyan}, {t: 'In talks', c: C.orange}, {t: 'Joined', c: C.greenDark}];
  return (
    <Card w={820} pad={22} style={pop(sp(lt, 0))}>
      <Row gap={14} style={{alignItems: 'flex-start', position: 'relative'}}>
        {cols.map((c, i) => (
          <Col key={i} gap={10} style={{flex: 1, background: '#F4F6FA', borderRadius: 20, padding: 14, minHeight: 300}}>
            <Row gap={8}><div style={{width: 14, height: 14, borderRadius: 7, background: c.c}} /><T s={24}>{c.t}</T></Row>
            {[0, 1].map((k) => (i === 2 && k === 1 ? null : (
              <div key={k} style={{background: '#fff', borderRadius: 14, padding: 12, boxShadow: '0 2px 6px rgba(0,0,0,0.08)', ...pop(sp(lt, 0.1 + i * 0.1 + k * 0.08), 10)}}>
                <Row gap={10}><Avatar hue={(i * 120 + k * 60) % 360} s={40} style={{border: '2px solid #fff'}} /><div style={{height: 10, width: 90, borderRadius: 5, background: C.line}} /></Row>
              </div>
            )))}
          </Col>
        ))}
        <div style={{position: 'absolute', left: 14 + Easing(move) * 532, top: 150 + Easing(move) * 60, width: 230, background: '#fff', borderRadius: 14, padding: 12, boxShadow: '0 12px 26px rgba(0,0,0,0.25)', transform: `rotate(${Math.sin(move * Math.PI) * 6}deg)`}}>
          <Row gap={10}><Avatar hue={150} s={40} style={{border: '2px solid #fff'}} /><T s={20}>Neha</T>{move > 0.95 && <I.check s={26} c={C.greenDark} w={3} />}</Row>
        </div>
      </Row>
    </Card>
  );
};

const Gift: React.FC<VP> = ({lt}) => {
  const p = sp(lt, 0, {damping: 10, stiffness: 150, mass: 0.7});
  const open = sp(lt, 0.7, {damping: 9, stiffness: 140, mass: 0.6});
  return (
    <div style={{position: 'relative', width: 520, height: 400, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      {[...Array(10)].map((_, i) => {
        const a = (i / 10) * Math.PI * 2;
        const r = open * 210;
        return <div key={i} style={{position: 'absolute', left: 260 + Math.cos(a) * r - 10, top: 180 + Math.sin(a) * r * 0.7 - 10, width: 20, height: 20, borderRadius: i % 2 ? 4 : 10, background: [C.gold, C.cyan, C.orange, C.lime][i % 4], opacity: open * (1 - ramp(lt, 1.6, 2.4)), transform: `rotate(${lt * 300 + i * 40}deg)`}} />;
      })}
      <div style={{transform: `scale(${p})`}}>
        <IconTile bg={grad('#FF5BA0', C.orange)} s={250}><div style={{transform: `translateY(${-open * 10}px) rotate(${-open * 8}deg)`}}><I.gift s={170} c="#fff" w={1.8} /></div></IconTile>
      </div>
      <Pill bg={C.ink} s={30} style={{position: 'absolute', bottom: -6, ...pop(sp(lt, 0.9), 14)}}>For gym owners</Pill>
    </div>
  );
};

const Deadline: React.FC<VP> = ({lt}) => {
  const p = sp(lt, 0);
  const flip = sp(lt, 0.9, {damping: 12, stiffness: 140, mass: 0.7});
  return (
    <Row gap={26} style={pop(p)}>
      <Card w={300} pad={0} style={{textAlign: 'center'}}>
        <div style={{background: C.red, padding: '14px 0'}}><T s={36} w={800} c="#fff">DEC</T></div>
        <div style={{perspective: 600}}><T s={150} w={800} style={{letterSpacing: -6, transform: `rotateX(${(1 - flip) * 80}deg)`}}>31</T></div>
        <T s={24} w={600} c={C.sub} style={{paddingBottom: 18}}>Last date</T>
      </Card>
      <Col gap={18}>
        <Card w={380} pad={22} style={{display: 'flex', alignItems: 'center', gap: 14, ...pop(sp(lt, 0.3))}}>
          <div style={{width: 70, height: 70, borderRadius: 18, background: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Img src={staticFile('brand/logo-alpha.png')} style={{width: 56}} /></div>
          <Col gap={0}><T s={28}>Neuraxine</T><T s={20} w={500} c={C.sub}>AI automation</T></Col>
        </Card>
        <Pill bg={C.cyan} s={30} style={{...pop(sp(lt, 0.6)), alignSelf: 'flex-start'}}><I.calendar s={30} c="#fff" w={2.4} /> Book first meeting</Pill>
      </Col>
    </Row>
  );
};

const FreeWebsite: React.FC<VP> = ({lt}) => {
  const p = sp(lt, 0);
  const stamp = sp(lt, 1.6, {damping: 9, stiffness: 220, mass: 0.6});
  return (
    <div style={{position: 'relative', ...pop(p)}}>
      <Card w={720} pad={0}>
        <Row gap={8} style={{padding: '14px 18px', background: '#F1F3F7'}}>
          {[C.red, C.gold, C.lime].map((c) => <div key={c} style={{width: 16, height: 16, borderRadius: 8, background: c}} />)}
          <div style={{marginLeft: 14, flex: 1, background: '#fff', borderRadius: 10, padding: '6px 14px', display: 'flex', alignItems: 'center', gap: 8}}><I.globe s={22} c={C.sub} w={2} /><T s={20} w={500} c={C.sub}>www.yourgym.in</T></div>
        </Row>
        <div style={{height: 260, background: grad('#1A1D29', '#3A2A5C'), padding: 30, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 10, position: 'relative', overflow: 'hidden'}}>
          <div style={{position: 'absolute', right: -20, top: 20, opacity: 0.25, transform: `rotate(${-20 + lt * 6}deg)`}}><I.dumbbell s={260} c="#fff" w={1.6} /></div>
          <T s={22} w={700} c={C.orange2} style={{...pop(sp(lt, 0.3), 10)}}>YOUR GYM</T>
          <T s={50} w={800} c="#fff" style={{...pop(sp(lt, 0.45), 14)}}>Stronger every day.</T>
          <Row gap={12} style={pop(sp(lt, 0.6), 10)}><Pill bg={C.orange} s={22}>Book free trial</Pill><Pill bg="rgba(255,255,255,0.15)" s={22}>View plans</Pill></Row>
        </div>
        <Row gap={14} style={{padding: 18}}>{['Plans', 'Trainers', 'Timings'].map((t, i) => <div key={t} style={{flex: 1, background: '#F4F6FA', borderRadius: 14, padding: '12px 0', textAlign: 'center', ...pop(sp(lt, 0.7 + i * 0.1), 10)}}><T s={22} w={600}>{t}</T></div>)}</Row>
      </Card>
      <div style={{position: 'absolute', right: -30, top: -40, transform: `rotate(-14deg) scale(${1.6 - 0.6 * stamp})`, opacity: stamp}}>
        <div style={{border: `8px solid ${C.lime}`, borderRadius: 22, padding: '8px 26px', background: 'rgba(18,20,28,0.9)'}}><T s={64} w={800} c={C.lime}>FREE</T></div>
      </div>
    </div>
  );
};

const CareSystem: React.FC<VP> = ({lt}) => {
  const p = sp(lt, 0);
  const chips = [{t: 'Replied', c: C.green}, {t: 'Followed up', c: C.cyan}, {t: 'Organised', c: C.orange}];
  return (
    <div style={{position: 'relative', width: 820, height: 440, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{transform: `scale(${p})`}}><IconTile bg={grad('#3FE08A', C.greenDark)} s={200}><I.chat s={120} c="#fff" w={1.8} /></IconTile></div>
      {chips.map((c, i) => {
        const a = lt * 0.9 + (i / 3) * Math.PI * 2;
        const q = sp(lt, 0.3 + i * 0.2);
        return (
          <div key={i} style={{position: 'absolute', left: 410 + Math.cos(a) * 300 - 110, top: 220 + Math.sin(a) * 150 - 30, opacity: q, transform: `scale(${q})`}}>
            <Pill bg={c.c} s={28}><I.check s={30} c="#fff" w={3} /> {c.t}</Pill>
          </div>
        );
      })}
    </div>
  );
};

// Index = caption group index (see scripts/build_words.py). null = no visual.
export const VISUALS: (React.FC<VP> | null)[] = [
  AdPost, Budget, Leads, Question, Whatsapp, Unread, Funnel, SaveEnquiries,
  AskingFees, Plans, Decision, TeamBusy, ReplyDelayed, FollowupMissed, PotentialMembers, OtherOptions,
  AdSpend, SystemFlow, AutoReply, SharePlans, InboxTags, Workflow, Kanban, Gift,
  Deadline, FreeWebsite, CareSystem, null,
];

// Wrapper: enter/exit, placed in the lower half (over his shirt), in front of him.
export const VisualLayer: React.FC<{idx: number; lt: number; dur: number}> = ({idx, lt, dur}) => {
  const V = VISUALS[idx];
  if (!V) return null;
  const out = interpolate(lt, [dur - 0.18, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const inn = ramp(lt, 0, 0.12);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1130, height: 560, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: Math.min(out, inn), transform: `scale(${0.96 + 0.04 * out})`}}>
      <V lt={lt} dur={dur} />
    </div>
  );
};
