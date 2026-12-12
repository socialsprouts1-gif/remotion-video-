// The scenes. Each one is a pure function of its local frame `f`; beats are tied to the voice with lineAt().
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {AGENCY, BRAND, C, FONT, LEAD, SCENES, lineAt} from './config';
import {ease, mix, prog, rand} from './lib/anim';
import {Person} from './parts/People';
import {Chat, Line, Msg, PhoneFrame} from './parts/UI';

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const Logo: React.FC<{size: number; r?: number}> = ({size, r = 0.24}) => <Img src={staticFile(BRAND.logo)} style={{width: size, height: size, borderRadius: size * r, display: 'block'}} />;
const inr = (n: number) => n.toLocaleString('en-IN');

const Tag: React.FC<{children: React.ReactNode; color?: string; bg?: string; o?: number; style?: React.CSSProperties}> = ({children, color = C.teal, bg = 'rgba(34,64,107,0.1)', o = 1, style}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: 10, padding: '10px 20px', borderRadius: 999, background: bg, color, fontFamily: FONT.sans, fontWeight: 700, fontSize: 24, letterSpacing: 2, textTransform: 'uppercase', opacity: o, ...style}}>{children}</div>
);

/** A skyline of towers, drawn. */
const Skyline: React.FC<{w: number; h: number; tint?: string; lit?: number}> = ({w, h, tint = '#D9CBB6', lit = 0}) => (
  <svg width={w} height={h} viewBox="0 0 1000 500" preserveAspectRatio="none">
    {[
      [20, 220, 120], [150, 120, 150], [310, 260, 110], [430, 60, 170], [610, 200, 120], [740, 140, 140], [890, 260, 100],
    ].map(([x, y, bw], i) => (
      <g key={i}>
        <rect x={x} y={y} width={bw} height={500 - y} fill={tint} opacity={0.6 + (i % 3) * 0.13} />
        {Array.from({length: Math.floor((500 - y) / 40)}).map((_, r) =>
          Array.from({length: Math.floor(bw / 34)}).map((__, c) => (
            <rect key={`${r}-${c}`} x={x + 10 + c * 34} y={y + 16 + r * 40} width={18} height={20} rx={2} fill={rand(i * 31 + r * 7 + c) < lit ? '#FFD98A' : '#FFFFFF'} opacity={rand(i * 31 + r * 7 + c) < lit ? 0.95 : 0.35} />
          )),
        )}
      </g>
    ))}
  </svg>
);

const SOURCES: [string, string][] = [
  ['Facebook Ads', '#1877F2'],
  ['99acres', '#2E6BD8'],
  ['Website', '#22406B'],
  ['Instagram', '#D6297A'],
  ['MagicBricks', '#D8343A'],
  ['Google Ads', '#1E9E5A'],
];
const NAMES = ['Neha K.', 'Arjun M.', 'Priya S.', 'Kunal D.', 'Sana R.', 'Vivek T.', 'Meera J.', 'Rohit P.', 'Anjali B.', 'Farhan Q.', 'Ishita G.', 'Dev N.'];

// 1 ─ Hook: ad money in, leads pour into the funnel, nothing comes out.
export const Hook: React.FC<{f: number}> = ({f}) => {
  const b = lineAt('hook', 1);
  const spend = Math.round(mix(prog(f, 4, b + 20, ease.soft), 0, 120000));
  const stamp = prog(f, b + 6, 12, ease.out);
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, #FFFFFF 0%, ${C.paper2} 80%)`}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 210, textAlign: 'center', fontFamily: FONT.sans, opacity: prog(f, 2, 10)}}>
        <div style={{fontSize: 26, fontWeight: 700, letterSpacing: 4, color: C.muted}}>IS MAHINE KA AD SPEND</div>
        <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 130, color: C.text, letterSpacing: -4}}>₹{inr(spend)}</div>
      </div>
      {/* funnel */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <path d="M 170 820 L 910 820 L 620 1220 L 620 1420 L 460 1420 L 460 1220 Z" fill="#fff" stroke="#D9CBB6" strokeWidth={6} />
        <path d="M 170 820 L 910 820" stroke={C.teal} strokeWidth={10} strokeLinecap="round" />
      </svg>
      {Array.from({length: 18}).map((_, i) => {
        const at = 6 + i * 4.2;
        const t = clamp01((f - at) / 26);
        if (t <= 0) return null;
        const [src, col] = SOURCES[i % SOURCES.length];
        const x0 = 120 + rand(i * 2.1) * 680;
        const x = mix(ease.inOut(t), x0, 440 + rand(i) * 40);
        const y = mix(ease.in(t), 560, 1150);
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, opacity: t < 0.85 ? 1 : (1 - t) / 0.15, transform: `scale(${mix(t, 1, 0.5)}) rotate(${(rand(i * 3) - 0.5) * 16}deg)`, padding: '12px 18px', borderRadius: 18, background: '#fff', boxShadow: '0 12px 28px rgba(30,30,50,0.16)', display: 'flex', alignItems: 'center', gap: 10, fontFamily: FONT.sans, fontWeight: 700, fontSize: 22, color: C.text, whiteSpace: 'nowrap'}}>
            <span style={{width: 14, height: 14, borderRadius: 14, background: col}} /> New lead · {src}
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1450, display: 'flex', justifyContent: 'center', opacity: stamp, transform: `scale(${mix(stamp, 1.4, 1)}) rotate(-3deg)`}}>
        <div style={{padding: '18px 34px', borderRadius: 16, border: `5px solid ${C.lost}`, color: C.lost, background: 'rgba(255,248,240,0.95)', fontFamily: FONT.display, fontWeight: 900, fontSize: 44, letterSpacing: 2}}>DEALS CLOSED: 1</div>
      </div>
    </AbsoluteFill>
  );
};

// 2 ─ Flood: fifty leads a day, most never called.
export const Flood: React.FC<{f: number}> = ({f}) => {
  const called = Math.round(mix(prog(f, 20, 90, ease.soft), 0, 14));
  const leads = Math.round(mix(prog(f, 4, 70, ease.soft), 0, 50));
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <div style={{position: 'absolute', left: 70, right: 70, top: 200, display: 'flex', gap: 20, fontFamily: FONT.sans}}>
        {[
          ['Aaj ki leads', leads, C.teal],
          ['Call hui', called, C.lost],
        ].map(([l, v, c]) => (
          <div key={l as string} style={{flex: 1, padding: '22px 26px', borderRadius: 26, background: '#fff', boxShadow: '0 16px 40px rgba(30,30,50,0.08)'}}>
            <div style={{fontSize: 22, fontWeight: 700, letterSpacing: 2, color: C.muted, textTransform: 'uppercase'}}>{l}</div>
            <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 96, color: c as string, lineHeight: 1}}>{v as number}</div>
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 70, right: 70, top: 470, borderRadius: 30, background: '#fff', boxShadow: '0 30px 80px rgba(30,30,50,0.1)', overflow: 'hidden', fontFamily: FONT.sans}}>
        {Array.from({length: 11}).map((_, i) => {
          const p = prog(f, 4 + i * 5, 10, ease.out);
          const done = i % 4 === 0 && f > 30 + i * 4;
          const [src, col] = SOURCES[(i * 5) % SOURCES.length];
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, height: 94, padding: '0 26px', borderBottom: '1px solid #F0EAE0', opacity: p, transform: `translateX(${(1 - p) * 60}px)`}}>
              <div style={{width: 56, height: 56, borderRadius: 56, background: '#EFE6D8', display: 'grid', placeItems: 'center', fontWeight: 800, color: C.teal, fontSize: 22}}>{NAMES[i][0]}</div>
              <div style={{flex: 1}}>
                <div style={{fontSize: 24, fontWeight: 700, color: C.text}}>{NAMES[i]}</div>
                <div style={{fontSize: 19, color: C.muted, display: 'flex', alignItems: 'center', gap: 8}}>
                  <span style={{width: 10, height: 10, borderRadius: 10, background: col}} /> {src} · {2 + (i % 3)}BHK
                </div>
              </div>
              <div style={{padding: '8px 16px', borderRadius: 999, fontSize: 19, fontWeight: 800, background: done ? 'rgba(34,160,107,0.12)' : 'rgba(224,97,74,0.12)', color: done ? C.green : C.lost}}>{done ? 'Called' : 'Not called'}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// 3 ─ Late: a price question at 11 PM, a reply at 2 PM next day; three other builders got there first.
export const Late: React.FC<{f: number}> = ({f}) => {
  const b1 = lineAt('late', 1);
  const b2 = lineAt('late', 2);
  const q = prog(f, 14, 12, ease.out);
  const day = prog(f, b1 - 4, 30, ease.inOut);
  const reply = prog(f, b1 + 30, 12, ease.out);
  const rivals = ['Urban Nest', 'Prime Homes', 'Lakeview Estates'];
  const bg = `rgb(${mix(day, 20, 246)},${mix(day, 26, 242)},${mix(day, 43, 236)})`;
  return (
    <AbsoluteFill style={{background: bg}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 960 - 400, opacity: 0.5}}>
        <Skyline w={1080} h={400} tint={day > 0.5 ? '#D9CBB6' : '#2C3550'} lit={1 - day} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 190, textAlign: 'center', fontFamily: FONT.display, fontWeight: 900, fontSize: 150, letterSpacing: -5, color: day > 0.5 ? C.text : '#EDE9FF'}}>
        {day < 0.5 ? '11:02' : '2:15'}
        <span style={{fontSize: 60, fontWeight: 800, marginLeft: 14}}>PM</span>
        <div style={{fontFamily: FONT.sans, fontSize: 28, fontWeight: 700, letterSpacing: 4, color: day > 0.5 ? C.lost : C.lilac, marginTop: -10}}>{day < 0.5 ? 'MONDAY RAAT' : 'AGLE DIN DOPAHAR'}</div>
      </div>
      <div style={{position: 'absolute', left: 70, top: 1000, maxWidth: 620, opacity: q, transform: `translateY(${(1 - q) * 30}px)`, padding: '22px 26px', borderRadius: '8px 28px 28px 28px', background: '#fff', boxShadow: '0 20px 50px rgba(0,0,0,0.25)', fontFamily: FONT.sans}}>
        <div style={{fontSize: 21, fontWeight: 800, color: C.teal}}>{LEAD.name}</div>
        <div style={{fontSize: 30, color: C.text, marginTop: 4}}>{AGENCY.project} 2BHK ka price kya hai?</div>
        <div style={{fontSize: 19, color: C.muted, textAlign: 'right', marginTop: 6}}>11:02 PM</div>
      </div>
      <div style={{position: 'absolute', right: 70, top: 1230, maxWidth: 560, opacity: reply, transform: `translateY(${(1 - reply) * 30}px)`, padding: '22px 26px', borderRadius: '28px 8px 28px 28px', background: '#D9FDD3', boxShadow: '0 20px 50px rgba(0,0,0,0.18)', fontFamily: FONT.sans}}>
        <div style={{fontSize: 30, color: C.text}}>Hi, price ₹78L se start hai…</div>
        <div style={{fontSize: 19, color: C.lost, textAlign: 'right', marginTop: 6, fontWeight: 700}}>Next day · 2:15 PM</div>
      </div>
      {rivals.map((r, i) => {
        const p = prog(f, b2 + 10 + i * 10, 12, ease.out);
        return (
          <div key={r} style={{position: 'absolute', left: 70 + i * 40, top: 1400 + i * 0, transform: `translate(${i * 290}px, ${(1 - p) * 30}px)`, opacity: p, padding: '14px 18px', borderRadius: 18, background: '#fff', border: `2px solid ${C.green}`, fontFamily: FONT.sans, fontSize: 20, fontWeight: 700, color: C.text, width: 230}}>
            {r}
            <div style={{fontSize: 17, color: C.green, marginTop: 2}}>Replied 11:0{3 + i} PM</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** A booked visit card. */
const VisitRow: React.FC<{name: string; time: string; p: number; ns: number}> = ({name, time, p, ns}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 20, height: 104, padding: '0 28px', borderBottom: '1px solid #F0EAE0', opacity: p}}>
    <div style={{width: 110, fontSize: 24, fontWeight: 700, color: C.muted}}>{time}</div>
    <div style={{flex: 1, height: 70, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 22px', background: ns > 0 ? `repeating-linear-gradient(135deg, rgba(224,97,74,${0.12 * ns}) 0 14px, rgba(224,97,74,${0.04 * ns}) 14px 28px)` : '#EEF2F8', border: `2px solid ${ns > 0.5 ? C.lost : 'transparent'}`}}>
      <span style={{fontSize: 25, fontWeight: 700, color: ns > 0.5 ? C.lost : C.teal, textDecoration: ns > 0.5 ? 'line-through' : 'none'}}>{name}</span>
      {ns > 0 && <span style={{fontSize: 20, fontWeight: 800, letterSpacing: 2, color: C.lost, opacity: ns, transform: `scale(${mix(ns, 1.4, 1)})`}}>NAHI AAYE</span>}
    </div>
  </div>
);

// 4 ─ Visits: half the booked site visits never show up.
export const Visits: React.FC<{f: number}> = ({f}) => {
  const rows = ['Arjun M.', 'Priya S.', 'Kunal D.', 'Sana R.', 'Vivek T.', 'Rohit P.'];
  const miss = [1, 2, 4];
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <div style={{position: 'absolute', left: 70, right: 70, top: 330, borderRadius: 34, background: '#fff', boxShadow: '0 30px 80px rgba(30,30,50,0.1)', overflow: 'hidden', fontFamily: FONT.sans, opacity: prog(f, 0, 12)}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '28px'}}>
          <div style={{fontSize: 32, fontWeight: 800, color: C.text}}>Saturday · Site visits</div>
          <div style={{fontSize: 22, fontWeight: 700, color: C.teal}}>{AGENCY.project}</div>
        </div>
        {rows.map((n, i) => {
          const k = miss.indexOf(i);
          return <VisitRow key={n} name={n} time={`${10 + i}:00`} p={prog(f, 2 + i * 2, 10)} ns={k >= 0 ? prog(f, 30 + k * 10, 10, ease.out) : 0} />;
        })}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1100, textAlign: 'center', fontFamily: FONT.sans, opacity: prog(f, 60, 12)}}>
        <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 120, color: C.lost, letterSpacing: -3}}>3 / 6</div>
        <div style={{fontSize: 28, fontWeight: 600, color: C.muted}}>visits khaali · poora Saturday waste</div>
      </div>
    </AbsoluteFill>
  );
};

// 5 ─ Switch: a purple circle opens on Neura Chat.
export const Switch: React.FC<{f: number}> = ({f}) => {
  const r = mix(prog(f, 2, 26, ease.inOut), 0, 1250);
  const logo = prog(f, 14, 18, ease.out);
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <div style={{position: 'absolute', left: 70, right: 70, top: 330, height: 760, borderRadius: 34, background: '#fff', filter: 'grayscale(1)', opacity: 0.6}} />
      <AbsoluteFill style={{clipPath: `circle(${r}px at 540px 900px)`, background: `radial-gradient(circle at 50% 46%, #8B5CF6 0%, ${BRAND.violet} 40%, #2A1460 100%)`}}>
        {[0, 1, 2].map((i) => {
          const p = clamp01((f - 16 - i * 9) / 40);
          return <div key={i} style={{position: 'absolute', left: 540, top: 880, width: 240 + p * 900, height: 240 + p * 900, transform: 'translate(-50%,-50%)', borderRadius: '50%', border: '3px solid rgba(255,255,255,0.5)', opacity: (1 - p) * (p > 0 ? 1 : 0)}} />;
        })}
        <div style={{position: 'absolute', left: 540, top: 880, transform: `translate(-50%,-50%) scale(${0.6 + logo * 0.4})`, opacity: logo, boxShadow: '0 40px 100px rgba(20,0,60,0.5)', borderRadius: 54}}>
          <Logo size={230} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1060, textAlign: 'center', fontFamily: FONT.display, fontWeight: 800, fontSize: 96, color: '#fff', letterSpacing: -2, opacity: prog(f, 24, 14), transform: `translateY(${(1 - prog(f, 24, 14)) * 20}px)`}}>
          Neura <span style={{color: '#FDE68A'}}>Chat</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 6 ─ Instant: the AI replies at 11 PM with price + brochure, then qualifies budget and BHK.
export const Instant: React.FC<{f: number}> = ({f}) => {
  const b0 = lineAt('instant', 0);
  const b1 = lineAt('instant', 1);
  const p1 = b1 + 34;
  const msgs: Msg[] = [
    {at: b0 + 2, from: 'me', text: `${AGENCY.project} 2BHK price?`, time: '11:02 PM', ticks: 'read'},
    {at: b0 + 26, from: 'them', ai: true, text: `Hi ${LEAD.first}! 2BHK ₹78L se, 3BHK ₹1.05Cr se. Brochure + floor plan:`, time: '11:02 PM'},
    {at: b0 + 52, from: 'them', card: 'brochure'},
    {at: b1 + 4, from: 'them', ai: true, text: 'Aapka budget kitna hai?', time: '11:03 PM', slots: ['60–80L', '80L–1Cr', '1Cr+'], picked: 1, pickAt: p1},
    {at: p1 + 20, from: 'them', ai: true, text: 'Perfect. Site visit is Saturday?', time: '11:03 PM', slots: ['Sat 11 AM', 'Sun 4 PM'], picked: 0, pickAt: p1 + 52},
  ];
  const hot = prog(f, p1 + 60, 12, ease.out);
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 30%, #F1ECFF 0%, ${C.paper2} 80%)`}}>
      <div style={{position: 'absolute', left: 80, top: 200, display: 'flex', gap: 14}}>
        <Tag color="#4B3C7A" bg="rgba(124,58,237,0.12)" o={prog(f, 2, 10)}>☾ 11:02 PM</Tag>
        <Tag color={C.green} bg="rgba(34,160,107,0.12)" o={prog(f, 8, 10)}>Reply in 3 sec</Tag>
      </div>
      <PhoneFrame x={540} y={1010} s={1.12}>
        <Chat f={f} title={AGENCY.name} sub="AI assistant · online" avatar="SR" avatarBg="#E6ECF7" msgs={msgs} typingAt={[b0 + 10, b0 + 26]} />
      </PhoneFrame>
      <div style={{position: 'absolute', right: 60, top: 330, opacity: hot, transform: `scale(${mix(hot, 1.4, 1)}) rotate(-3deg)`, padding: '16px 28px', borderRadius: 22, background: C.amber, color: '#2A1D05', fontFamily: FONT.display, fontWeight: 900, fontSize: 40, letterSpacing: 2, boxShadow: '0 20px 50px rgba(242,180,90,0.45)'}}>
        HOT LEAD
      </div>
    </AbsoluteFill>
  );
};

/** A WhatsApp-style reminder card. */
const Reminder: React.FC<{title: string; body: string; buttons?: string[]; tapped?: number; tapAt?: number; f: number; map?: boolean}> = ({title, body, buttons, tapped, tapAt = 1e9, f, map}) => (
  <div style={{width: 700, padding: '22px 24px', borderRadius: 28, background: '#fff', boxShadow: '0 24px 60px rgba(30,30,50,0.14)', fontFamily: FONT.sans}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 12, fontSize: 21, fontWeight: 700, color: BRAND.violet}}>
      <Logo size={30} r={0.28} /> {AGENCY.name} · via Neura Chat
    </div>
    <div style={{fontSize: 27, fontWeight: 800, color: C.text, marginTop: 10}}>{title}</div>
    <div style={{fontSize: 23, color: '#56636A', marginTop: 4, lineHeight: 1.35}}>{body}</div>
    {map && (
      <svg width={652} height={150} style={{marginTop: 14, borderRadius: 16, display: 'block'}}>
        <rect width={652} height={150} fill="#E8EEF3" />
        <path d="M 0 100 L 652 60 M 200 0 L 260 150 M 420 0 L 470 150" stroke="#fff" strokeWidth={14} />
        <path d="M 0 100 L 652 60" stroke="#F2D27A" strokeWidth={6} />
        <circle cx={330} cy={66} r={20} fill={C.lost} />
        <circle cx={330} cy={66} r={7} fill="#fff" />
      </svg>
    )}
    {buttons && (
      <div style={{display: 'flex', gap: 12, marginTop: 16}}>
        {buttons.map((b, i) => {
          const on = tapped === i && f >= tapAt;
          return (
            <div key={b} style={{flex: 1, textAlign: 'center', padding: '14px 0', borderRadius: 16, background: on ? C.green : '#F2F4F8', color: on ? '#fff' : C.teal, fontWeight: 800, fontSize: 23}}>
              {on ? 'Aa raha hoon ✓' : b}
            </div>
          );
        })}
      </div>
    )}
  </div>
);

// 7 ─ Visit: booked, location shared, reminders a day and an hour before.
export const Visit: React.FC<{f: number}> = ({f}) => {
  const b1 = lineAt('visit', 1);
  const nodes = [
    {y: 300, at: 2, label: 'Visit booked', sub: 'Sat · 11:00 AM'},
    {y: 830, at: b1 - 4, label: '1 din pehle', sub: 'Fri · 11:00 AM'},
    {y: 1180, at: b1 + 40, label: '1 ghanta pehle', sub: 'Sat · 10:00 AM'},
  ];
  const lineH = mix(prog(f, 0, b1 + 50, ease.inOut), 0, nodes[2].y - nodes[0].y);
  const tapAt = b1 + 30;
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <div style={{position: 'absolute', left: 128, top: nodes[0].y + 20, width: 6, height: nodes[2].y - nodes[0].y, borderRadius: 6, background: '#E3DACB'}} />
      <div style={{position: 'absolute', left: 128, top: nodes[0].y + 20, width: 6, height: lineH, borderRadius: 6, background: `linear-gradient(${C.teal2}, ${BRAND.purple})`}} />
      {nodes.map((n, i) => {
        const p = prog(f, n.at, 12, ease.out);
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: 131, top: n.y + 20, width: 44, height: 44, transform: `translate(-50%,-50%) scale(${p})`, borderRadius: 44, background: '#fff', border: `6px solid ${i === 0 ? C.teal2 : BRAND.purple}`}} />
            <div style={{position: 'absolute', left: 190, top: n.y - 4, fontFamily: FONT.sans, opacity: p}}>
              <span style={{fontSize: 30, fontWeight: 800, color: C.text}}>{n.label}</span>
              <span style={{fontSize: 22, color: C.muted, marginLeft: 14}}>{n.sub}</span>
            </div>
          </React.Fragment>
        );
      })}
      {[
        {top: 370, at: 10, title: `${AGENCY.project}, ${AGENCY.place}`, body: 'Site visit confirmed · Location:', map: true},
        {top: 900, at: b1, title: 'Kal 11 AM site visit hai', body: `${AGENCY.agent} aapka wait karenge.`, buttons: ['Confirm', 'Reschedule'], tapped: 0},
        {top: 1250, at: b1 + 44, title: '1 ghante mein visit', body: 'Parking gate 2 · tap for directions'},
      ].map((c, i) => {
        const p = prog(f, c.at, 14, ease.out);
        return (
          <div key={i} style={{position: 'absolute', left: 190, top: c.top, opacity: p, transform: `translateX(${(1 - p) * 80}px)`}}>
            <Reminder f={f} title={c.title} body={c.body} buttons={c.buttons} tapped={c.tapped} tapAt={tapAt} map={c.map} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// 8 ─ Nurture: weekly updates go to the not-ready leads by themselves.
export const Nurture: React.FC<{f: number}> = ({f}) => {
  const cards: [string, string, string][] = [
    ['Week 1', 'Naya tower launch', 'Tower C · 3BHK east-facing'],
    ['Week 2', 'Weekend offer', 'Booking pe free modular kitchen'],
    ['Week 3', 'Construction update', 'Slab 14 done · video tour'],
    ['Week 4', 'Ready to visit?', 'Is Saturday slot book karein?'],
  ];
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.paper2}, ${C.paper})`}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 220, textAlign: 'center'}}>
        <Tag color={BRAND.violet} bg="rgba(124,58,237,0.12)" o={prog(f, 2, 10)}>Auto follow-up · har hafte</Tag>
      </div>
      {cards.map(([w, t, b], i) => {
        const at = 4 + i * 16;
        const p = prog(f, at, 16, ease.out);
        const settled = clamp01((f - at - 16) / 30);
        const y = 400 + i * 250;
        return (
          <div key={w} style={{position: 'absolute', left: 120, right: 120, top: y + (1 - p) * 80, opacity: p, transform: `rotate(${(i % 2 ? 1 : -1) * 1.5 * (1 - settled)}deg)`, padding: '26px 30px', borderRadius: 30, background: '#fff', boxShadow: '0 24px 60px rgba(30,30,50,0.12)', display: 'flex', gap: 22, alignItems: 'center', fontFamily: FONT.sans}}>
            <div style={{width: 110, height: 110, borderRadius: 24, background: i === 3 ? C.amber : '#EEF2F8', display: 'grid', placeItems: 'center', fontFamily: FONT.display, fontWeight: 900, fontSize: 26, color: i === 3 ? '#2A1D05' : C.teal, textAlign: 'center', lineHeight: 1.1}}>{w.replace(' ', '\n')}</div>
            <div>
              <div style={{fontSize: 30, fontWeight: 800, color: C.text}}>{t}</div>
              <div style={{fontSize: 23, color: C.muted, marginTop: 4}}>{b}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// 9 ─ CRM: every lead's stage on one board.
export const Crm: React.FC<{f: number}> = ({f}) => {
  const cols = ['New', 'Qualified', 'Site visit', 'Booked'];
  const W = 228;
  const move = prog(f, 26, 22, ease.inOut);
  const cards: [number, number, string][] = [
    [0, 0, 'Dev N.'], [0, 1, 'Ishita G.'], [1, 1, 'Farhan Q.'], [2, 0, 'Arjun M.'], [3, 0, 'Priya S.'],
  ];
  const cx = (c: number) => 60 + c * (W + 16);
  const cy = (s: number) => 560 + s * 150;
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <div style={{position: 'absolute', left: 40, right: 40, top: 360, height: 1000, borderRadius: 36, background: '#fff', boxShadow: '0 30px 80px rgba(30,30,50,0.1)', opacity: prog(f, 0, 10)}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '28px 30px 0', fontFamily: FONT.sans}}>
          <Logo size={46} r={0.28} />
          <div style={{fontSize: 30, fontWeight: 800, color: C.text}}>Leads pipeline</div>
        </div>
      </div>
      {cols.map((c, i) => (
        <div key={c} style={{position: 'absolute', left: cx(i), top: 490, width: W, fontFamily: FONT.sans, fontWeight: 700, fontSize: 22, color: '#56636A', opacity: prog(f, 2 + i * 2, 8)}}>
          <span style={{display: 'inline-block', width: 12, height: 12, borderRadius: 12, marginRight: 8, background: [C.lilac, C.teal2, C.amber, C.green][i]}} />
          {c}
        </div>
      ))}
      {cards.map(([c, s, n], i) => {
        const shift = c === 2 ? move : 0;
        return (
          <div key={n} style={{position: 'absolute', left: cx(c), top: cy(s + shift) + (1 - prog(f, 4 + i * 2, 10)) * 30, width: W, height: 130, borderRadius: 18, background: '#FAF7F2', border: '2px solid #EFE7DA', padding: '14px 16px', boxSizing: 'border-box', fontFamily: FONT.sans, opacity: prog(f, 4 + i * 2, 10)}}>
            <div style={{fontSize: 22, fontWeight: 700, color: C.text}}>{n}</div>
            <div style={{fontSize: 18, color: C.muted, marginTop: 4}}>{2 + (i % 2)}BHK · {['FB', '99acres', 'Web', 'IG', 'Google'][i]}</div>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: mix(move, cx(1), cx(2)), top: cy(0) - Math.sin(Math.PI * move) * 24, width: W, height: 130, borderRadius: 18, background: '#FFF6E0', border: `2px solid ${C.amber}`, padding: '14px 16px', boxSizing: 'border-box', fontFamily: FONT.sans, transform: `rotate(${Math.sin(Math.PI * move) * 3}deg)`, boxShadow: `0 ${10 + Math.sin(Math.PI * move) * 30}px 40px rgba(30,30,50,0.16)`, opacity: prog(f, 6, 10)}}>
        <div style={{fontSize: 22, fontWeight: 800, color: C.text}}>{LEAD.name}</div>
        <div style={{fontSize: 18, color: '#9A6B12', marginTop: 4, fontWeight: 700}}>HOT · 80L–1Cr</div>
      </div>
    </AbsoluteFill>
  );
};

// 10 ─ Result: site visits climb week on week.
export const Result: React.FC<{f: number}> = ({f}) => {
  const bars = [6, 8, 13, 17, 22, 26];
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <div style={{position: 'absolute', left: 70, right: 70, top: 300, height: 900, borderRadius: 36, background: '#fff', boxShadow: '0 30px 80px rgba(30,30,50,0.1)', padding: 36, boxSizing: 'border-box', fontFamily: FONT.sans}}>
        <div style={{fontSize: 30, fontWeight: 800, color: C.text}}>Site visits · har hafte</div>
        <div style={{position: 'absolute', left: 50, right: 50, bottom: 80, height: 640, display: 'flex', alignItems: 'flex-end', gap: 26}}>
          {bars.map((v, i) => {
            const p = prog(f, 6 + i * 6, 22, ease.out);
            return (
              <div key={i} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}>
                <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 34, color: i === bars.length - 1 ? BRAND.violet : C.text, opacity: p}}>{Math.round(v * p)}</div>
                <div style={{width: '100%', height: (v / 26) * 520 * p, borderRadius: 16, background: i < 2 ? '#D9CBB6' : `linear-gradient(180deg, ${BRAND.purple}, ${C.teal2})`}} />
              </div>
            );
          })}
        </div>
        <div style={{position: 'absolute', left: 50, right: 50, bottom: 30, display: 'flex', gap: 26, fontSize: 20, color: C.muted, fontWeight: 600}}>
          {bars.map((_, i) => (
            <div key={i} style={{flex: 1, textAlign: 'center'}}>W{i + 1}</div>
          ))}
        </div>
      </div>
      <div style={{position: 'absolute', left: 70, right: 70, top: 1240, display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap'}}>
        {['Hot leads pehle', '24×7 replies', 'Auto follow-ups'].map((t, i) => (
          <Tag key={t} color={[C.green, C.teal, BRAND.violet][i]} bg={['rgba(34,160,107,0.12)', 'rgba(34,64,107,0.1)', 'rgba(124,58,237,0.12)'][i]} o={prog(f, 40 + i * 8, 10)}>
            {t}
          </Tag>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// 11 ─ Payoff: the agent, free to close.
export const Payoff: React.FC<{f: number}> = ({f}) => {
  const b1 = lineAt('payoff', 1);
  const z = mix(prog(f, 0, SCENES.payoff.dur, ease.soft), 1.0, 1.05);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, #FFFFFF 0%, ${C.paper2} 100%)`}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 820}}>
        <Skyline w={1080} h={560} tint="#D9CBB6" />
      </div>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(540 960) scale(${z}) translate(-540 -1000)`}>
          <Person kind="aarav" id="ap" f={f} x={540} y={1960} s={1.25} expr="smile" armL={[8, 4]} armR={[8, 4]} look={0.2} />
        </g>
      </svg>
      <div style={{position: 'absolute', left: 70, right: 70, top: 250}}>
        <Line text="Aap *deals* close karo." f={f} at={6} size={92} accent={C.teal2} />
        <div style={{height: 18}} />
        <Line text="Follow-ups, *Neura Chat* sambhalega." f={f} at={b1} size={66} accent={BRAND.purple} />
      </div>
    </AbsoluteFill>
  );
};

// 12 ─ End card.
export const End: React.FC<{f: number}> = ({f}) => {
  const logo = prog(f, 0, 22, ease.out);
  const sweep = prog(f, 10, 26, ease.inOut);
  const cta = prog(f, 30, 14);
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 38%, #2A2150, ${C.ink} 65%)`, alignItems: 'center', fontFamily: FONT.sans}}>
      <div style={{position: 'absolute', top: 470, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{position: 'relative', width: 200, height: 200, borderRadius: 46, overflow: 'hidden', transform: `scale(${0.86 + logo * 0.14})`, opacity: logo, boxShadow: '0 30px 80px rgba(124,58,237,0.35)'}}>
          <Img src={staticFile(BRAND.logo)} style={{width: 200, height: 200}} />
          <div style={{position: 'absolute', top: -40, bottom: -40, width: 70, left: mix(sweep, -120, 260), background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)', transform: 'rotate(18deg)'}} />
        </div>
        <div style={{marginTop: 46, fontFamily: FONT.display, fontWeight: 800, fontSize: 120, letterSpacing: -3, color: '#fff', opacity: prog(f, 8, 16), transform: `translateY(${(1 - prog(f, 8, 16)) * 20}px)`}}>
          Neura <span style={{color: C.lilac}}>Chat</span>
        </div>
        <div style={{marginTop: 16, fontSize: 34, color: '#B9B2D8', fontWeight: 500, letterSpacing: 1, opacity: prog(f, 18, 14)}}>AI replies · Site visit booking · Lead CRM</div>
        <div style={{marginTop: 110, padding: '28px 50px', borderRadius: 999, background: '#fff', color: C.ink, textAlign: 'center', opacity: cta, transform: `scale(${0.9 + cta * 0.1})`, boxShadow: `0 0 0 ${10 + Math.sin(f / 7) * 4}px rgba(196,181,253,${0.16 * cta})`}}>
          <div style={{fontSize: 46, fontWeight: 800}}>
            Comment <span style={{color: BRAND.violet}}>“{BRAND.keyword}”</span>
          </div>
          <div style={{fontSize: 26, color: C.muted, marginTop: 4, fontWeight: 500}}>Link DM mein milega</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
