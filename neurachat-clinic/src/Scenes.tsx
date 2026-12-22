// The scenes. Each one is a pure function of its local frame `f`; beats are tied to the voice with lineAt().
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {BRAND, C, CLINIC, FONT, PATIENT, SCENES, lineAt} from './config';
import {ease, mix, prog, rand} from './lib/anim';
import {Person} from './parts/People';
import {Chat, Line, Msg, PhoneFrame} from './parts/UI';

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const Logo: React.FC<{size: number; r?: number}> = ({size, r = 0.24}) => <Img src={staticFile(BRAND.logo)} style={{width: size, height: size, borderRadius: size * r, display: 'block'}} />;

/** Small uppercase tag. */
const Tag: React.FC<{children: React.ReactNode; color?: string; bg?: string; o?: number; style?: React.CSSProperties}> = ({children, color = C.teal, bg = 'rgba(31,122,114,0.1)', o = 1, style}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: 10, padding: '10px 20px', borderRadius: 999, background: bg, color, fontFamily: FONT.sans, fontWeight: 700, fontSize: 24, letterSpacing: 2, textTransform: 'uppercase', opacity: o, ...style}}>{children}</div>
);

const Tooth: React.FC<{size: number; color?: string}> = ({size, color = '#fff'}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <path d="M 20 22 C 30 8 42 14 50 18 C 58 14 70 8 80 22 C 90 36 82 52 78 62 C 74 74 72 92 64 92 C 56 92 56 70 50 70 C 44 70 44 92 36 92 C 28 92 26 74 22 62 C 18 52 10 36 20 22 Z" fill={color} />
  </svg>
);

/** A patient avatar (head + shoulders). */
const Avatar: React.FC<{i: number; size: number}> = ({i, size}) => {
  const skin = ['#D6A27E', '#C48A63', '#E0B394', '#B57B57', '#CC9673'][i % 5];
  const cloth = ['#9FD3C7', '#F2B45A', '#C4B5FD', '#8FB8E8', '#F0A3A3', '#7FC8A9'][i % 6];
  const hair = ['#1E1614', '#3A2A22', '#151515', '#5A4032'][i % 4];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <circle cx={50} cy={50} r={50} fill="#fff" />
      <path d="M 14 100 Q 14 70 50 68 Q 86 70 86 100 Z" fill={cloth} />
      <circle cx={50} cy={42} r={19} fill={skin} />
      <path d={i % 2 ? 'M 31 40 Q 32 18 50 20 Q 68 18 69 40 Q 60 30 50 30 Q 40 30 31 40 Z' : 'M 30 46 Q 26 16 50 18 Q 74 16 70 46 L 66 34 Q 50 26 34 34 Z'} fill={hair} />
    </svg>
  );
};

// 1 ─ Hook: the waiting room is full; the paper register is the problem.
export const Hook: React.FC<{f: number}> = ({f}) => {
  const b = lineAt('hook', 1);
  const book = prog(f, b - 6, 18, ease.out);
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 40%, #FFFFFF 0%, ${C.paper2} 75%)`}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center'}}>
        <Tag o={prog(f, 2, 12)}>
          <Tooth size={26} color={C.teal} /> {CLINIC.name}
        </Tag>
      </div>
      {Array.from({length: 36}).map((_, i) => {
        const c = i % 6;
        const r = Math.floor(i / 6);
        const at = 2 + (r * 6 + ((c * 7) % 6)) * 1.1;
        const p = prog(f, at, 14, ease.out);
        return (
          <div key={i} style={{position: 'absolute', left: 100 + c * 150, top: 360 + r * 150 + Math.sin(f / 20 + i) * 4, transform: `scale(${mix(p, 0.3, 1)})`, opacity: p * (1 - book * 0.6), filter: `drop-shadow(0 10px 18px rgba(20,40,40,0.14))`}}>
            <Avatar i={i} size={124} />
          </div>
        );
      })}
      {/* the old register */}
      <div style={{position: 'absolute', left: 140, top: mix(book, 2050, 760), width: 800, height: 700, transform: `rotate(${mix(book, 8, -4)}deg)`, borderRadius: 18, background: '#FBF6EA', boxShadow: '0 40px 90px rgba(20,30,30,0.3)', overflow: 'hidden', fontFamily: '"Archivo", sans-serif'}}>
        <div style={{height: 80, background: '#B33A3A', color: '#FBE9D6', display: 'flex', alignItems: 'center', padding: '0 30px', fontSize: 34, fontWeight: 800, letterSpacing: 3}}>APPOINTMENT REGISTER</div>
        {Array.from({length: 9}).map((_, i) => (
          <div key={i} style={{height: 64, borderBottom: '2px solid #E4D8BF', display: 'flex', alignItems: 'center', padding: '0 30px', gap: 20, position: 'relative'}}>
            <div style={{width: 90, color: '#9A8A6A', fontSize: 24}}>{10 + Math.floor(i / 2)}:{i % 2 ? '30' : '00'}</div>
            <div style={{height: 6, width: 200 + rand(i * 3) * 300, borderRadius: 6, background: '#4A5A8A', opacity: 0.55}} />
            {i % 3 === 1 && <div style={{position: 'absolute', left: 120, right: 120, top: 30, height: 5, background: C.lost, transform: `rotate(${-2 + rand(i) * 4}deg)`}} />}
            {i % 4 === 2 && <div style={{position: 'absolute', right: 40, color: C.lost, fontSize: 40, fontWeight: 900}}>?</div>}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** A desk phone, drawn. */
const DeskPhone: React.FC<{ring: number; f: number}> = ({ring, f}) => {
  const lift = ring * Math.abs(Math.sin(f * 1.4)) * 12;
  return (
    <svg width={520} height={420} viewBox="0 0 520 420">
      <path d="M 60 260 Q 70 180 160 170 L 360 170 Q 450 180 460 260 L 480 380 Q 482 404 456 404 L 64 404 Q 38 404 40 380 Z" fill="#1F2A33" />
      <rect x={170} y={230} width={180} height={130} rx={18} fill="#2E3B46" />
      {Array.from({length: 9}).map((_, i) => (
        <rect key={i} x={186 + (i % 3) * 56} y={244 + Math.floor(i / 3) * 38} width={44} height={28} rx={8} fill="#55687A" />
      ))}
      <g transform={`translate(0 ${-lift}) rotate(${ring * Math.sin(f * 1.9) * 3} 260 120)`}>
        <path d="M 40 120 Q 40 60 110 60 L 410 60 Q 480 60 480 120 L 480 150 Q 480 170 450 170 L 390 170 Q 370 170 370 150 L 370 130 L 150 130 L 150 150 Q 150 170 130 170 L 70 170 Q 40 170 40 150 Z" fill={C.teal} />
      </g>
    </svg>
  );
};

// 2 ─ Calls: the reception phone never stops; calls are missed.
export const Calls: React.FC<{f: number}> = ({f}) => {
  const b = lineAt('calls', 1);
  const missed = Math.round(mix(prog(f, b - 10, 60, ease.soft), 0, 12));
  const cards: [number, number][] = [
    [90, 430], [600, 440], [60, 680], [640, 700], [90, 1240], [620, 1200], [330, 1400],
  ];
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.mint}, #EAF5F2)`}}>
      {[0, 1, 2].map((i) => {
        const p = ((f + i * 12) % 36) / 36;
        return <div key={i} style={{position: 'absolute', left: 540, top: 930, width: 300 + p * 700, height: 300 + p * 700, transform: 'translate(-50%,-50%)', borderRadius: '50%', border: `4px solid ${C.teal2}`, opacity: (1 - p) * 0.5}} />;
      })}
      <div style={{position: 'absolute', left: 280, top: 730}}>
        <DeskPhone ring={1} f={f} />
      </div>
      {cards.map(([x, y], i) => {
        const at = 6 + i * 13;
        const p = prog(f, at, 12, ease.out);
        const miss = i !== 3 && f > b + i * 4;
        const mp = prog(f, b + i * 4, 8);
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, width: 380, opacity: p, transform: `translateY(${(1 - p) * 30}px) scale(${mix(p, 0.9, 1)})`, padding: '18px 22px', borderRadius: 26, background: '#fff', boxShadow: miss ? `0 0 0 ${3 * mp}px ${C.lost}, 0 18px 40px rgba(20,40,40,0.14)` : '0 18px 40px rgba(20,40,40,0.14)', display: 'flex', alignItems: 'center', gap: 16, fontFamily: FONT.sans}}>
            <div style={{width: 60, height: 60, borderRadius: 60, background: miss ? C.lost : i === 3 ? C.green : C.teal2, display: 'grid', placeItems: 'center'}}>
              <svg width={30} height={30} viewBox="0 0 24 24">
                <path fill="#fff" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z" />
              </svg>
            </div>
            <div>
              <div style={{fontSize: 24, fontWeight: 700, color: C.text}}>{miss ? 'Missed call' : i === 3 ? 'On call…' : 'Incoming call'}</div>
              <div style={{fontSize: 21, color: C.muted, marginTop: 2}}>+91 98•• ••• {String(312 + i * 97).slice(0, 3)}</div>
            </div>
          </div>
        );
      })}
      <div style={{position: 'absolute', right: 70, top: 200, textAlign: 'right', fontFamily: FONT.sans, opacity: prog(f, b - 10, 10)}}>
        <div style={{fontSize: 26, fontWeight: 700, letterSpacing: 3, color: C.lost}}>MISSED CALLS</div>
        <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 130, color: C.lost, lineHeight: 1}}>{missed}</div>
      </div>
      <div style={{position: 'absolute', left: 70, top: 220}}>
        <Tag o={prog(f, 2, 10)}>Reception · 11:20 AM</Tag>
      </div>
    </AbsoluteFill>
  );
};

/** The clinic front at night. */
const Storefront: React.FC<{f: number; shut: number; closed: number; dim: number}> = ({f, shut, closed, dim}) => {
  const flick = closed > 0 ? (Math.sin(f * 0.9) > -0.85 ? 1 : 0.4) : 0;
  return (
    <svg width={760} height={620} viewBox="0 0 760 620" style={{opacity: 1 - dim * 0.5}}>
      <rect x={20} y={60} width={720} height={560} rx={16} fill="#2A3346" />
      <rect x={60} y={100} width={640} height={110} rx={12} fill="#F4F7F6" />
      <g transform="translate(90 118) scale(0.74)">
        <path d="M 20 22 C 30 8 42 14 50 18 C 58 14 70 8 80 22 C 90 36 82 52 78 62 C 74 74 72 92 64 92 C 56 92 56 70 50 70 C 44 70 44 92 36 92 C 28 92 26 74 22 62 C 18 52 10 36 20 22 Z" fill={C.teal} />
      </g>
      <text x={185} y={172} fontFamily="Inter Display, Inter, sans-serif" fontWeight={800} fontSize={50} fill={C.teal}>
        Smile Care Dental
      </text>
      <rect x={90} y={250} width={580} height={370} fill="#FFE7B0" opacity={0.85} />
      <rect x={90} y={250} width={580} height={370} fill="#1A2030" opacity={0.25} />
      {/* shutter */}
      <g>
        <rect x={90} y={250} width={580} height={370 * shut} fill="#5E6B7E" />
        {Array.from({length: Math.floor(18 * shut)}).map((_, i) => (
          <rect key={i} x={90} y={250 + i * 20.5} width={580} height={3} fill="#46526A" />
        ))}
      </g>
      {/* CLOSED neon */}
      <g opacity={closed * flick}>
        <rect x={250} y={400} width={260} height={90} rx={16} fill="none" stroke="#FF5A5A" strokeWidth={6} />
        <text x={380} y={462} textAnchor="middle" fontFamily="Inter Display, Inter, sans-serif" fontWeight={900} fontSize={52} fill="#FF7A7A" letterSpacing={6}>
          CLOSED
        </text>
        <rect x={230} y={380} width={300} height={130} rx={30} fill="#FF5A5A" opacity={0.12} />
      </g>
    </svg>
  );
};

// 3 ─ Night: a patient messages at 10 PM; the clinic is shut; by morning he has booked elsewhere.
export const Night: React.FC<{f: number}> = ({f}) => {
  const b1 = lineAt('night', 1);
  const b2 = lineAt('night', 2);
  const shut = prog(f, b1 - 8, 22, ease.inOut);
  const closed = prog(f, b1 + 10, 6);
  const dawn = prog(f, b2, 40, ease.inOut);
  const note = prog(f, 26, 14, ease.out);
  const other = prog(f, b2 + 34, 16, ease.out);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${dawn > 0 ? `rgb(${mix(dawn, 20, 238)},${mix(dawn, 26, 214)},${mix(dawn, 43, 196)})` : C.night} 0%, ${C.night} 100%)`}}>
      {Array.from({length: 30}).map((_, i) => (
        <div key={i} style={{position: 'absolute', left: rand(i) * 1080, top: rand(i * 2.3) * 700, width: 3, height: 3, borderRadius: 3, background: '#fff', opacity: (0.3 + 0.5 * Math.abs(Math.sin(f / 20 + i))) * (1 - dawn)}} />
      ))}
      <div style={{position: 'absolute', left: 160, top: 250}}>
        <Storefront f={f} shut={shut} closed={closed} dim={other} />
      </div>
      <div style={{position: 'absolute', left: 80, top: 160}}>
        <Tag color="#E9E1FF" bg="rgba(255,255,255,0.1)" o={prog(f, 2, 10)}>
          {dawn > 0.5 ? 'Next morning · 9:00 AM' : 'Monday · 10:04 PM'}
        </Tag>
      </div>
      <PhoneFrame x={540} y={1230} s={0.7} r={-3}>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(170deg, #2B2650, #120F22 70%)', fontFamily: FONT.sans}}>
          <div style={{position: 'absolute', top: 110, left: 0, right: 0, textAlign: 'center', color: '#EDE9FF'}}>
            <div style={{fontSize: 24, fontWeight: 600, opacity: 0.8}}>Monday</div>
            <div style={{fontSize: 130, fontWeight: 500, letterSpacing: -4}}>{dawn > 0.5 ? '9:00' : '10:04'}</div>
          </div>
          <div style={{position: 'absolute', left: 16, right: 16, top: 360, padding: '18px 20px', borderRadius: 26, background: 'rgba(255,255,255,0.14)', color: '#fff', opacity: note * (1 - other * 0.6), transform: `translateY(${(1 - note) * -30}px)`, filter: `grayscale(${other})`}}>
            <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 22, fontWeight: 700}}>
              <span>You → {CLINIC.name}</span>
              <span style={{opacity: 0.6}}>10:04 PM</span>
            </div>
            <div style={{fontSize: 24, marginTop: 6, lineHeight: 1.3}}>Kal ka appointment mil sakta hai?</div>
            <div style={{fontSize: 18, marginTop: 8, color: '#A9A4BC'}}>✓ Sent · no reply</div>
          </div>
        </div>
      </PhoneFrame>
      {/* booked elsewhere */}
      <div style={{position: 'absolute', left: 120, right: 120, top: 1080, opacity: other, transform: `translateY(${(1 - other) * 40}px) scale(${mix(other, 0.94, 1)})`, padding: '26px 30px', borderRadius: 30, background: '#fff', boxShadow: '0 30px 70px rgba(0,0,0,0.35)', display: 'flex', gap: 20, alignItems: 'center', fontFamily: FONT.sans}}>
        <div style={{width: 76, height: 76, borderRadius: 76, background: C.green, display: 'grid', placeItems: 'center', color: '#fff', fontSize: 40, fontWeight: 900}}>✓</div>
        <div>
          <div style={{fontSize: 30, fontWeight: 800, color: C.text}}>City Dental Clinic</div>
          <div style={{fontSize: 24, color: C.muted, marginTop: 4}}>{PATIENT.first} ka appointment confirmed</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Dental chair, drawn. */
const Chair: React.FC<{size: number; light: number}> = ({size, light}) => (
  <svg width={size} height={size} viewBox="0 0 300 300">
    <ellipse cx={150} cy={60} rx={90} ry={50} fill="#FFF3C4" opacity={0.5 * light} />
    <path d="M 210 20 L 240 20 L 240 70" stroke="#9AA8B1" strokeWidth={8} fill="none" />
    <ellipse cx={210} cy={22} rx={30} ry={12} fill="#D5DEE3" />
    <path d="M 70 70 Q 60 60 70 50 L 100 50 Q 110 60 104 74 Z" fill={C.teal} />
    <path d="M 90 76 L 120 180 L 250 180 Q 262 180 262 192 L 262 204 Q 262 214 250 214 L 110 214 Q 96 214 92 202 L 64 90 Z" fill={C.teal} />
    <rect x={150} y={214} width={20} height={60} fill="#9AA8B1" />
    <rect x={100} y={268} width={120} height={16} rx={8} fill="#7D8A90" />
  </svg>
);

// 4 ─ No-show: booked slots turn into no-shows; the chair stays empty.
export const NoShow: React.FC<{f: number}> = ({f}) => {
  const b0 = lineAt('noshow', 0);
  const b1 = lineAt('noshow', 1);
  const slots = ['Anita S.', 'Vikram P.', 'Neha J.', 'Rahul K.', 'Sara M.', 'Imran A.', 'Pooja D.', 'Karan T.'];
  const noShow = [1, 3, 4, 6];
  const loss = Math.round(mix(prog(f, b1 - 10, 50, ease.soft), 0, 6000));
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <div style={{position: 'absolute', left: 70, right: 70, top: 300, height: 820, borderRadius: 36, background: '#fff', boxShadow: '0 30px 80px rgba(20,40,40,0.12)', fontFamily: FONT.sans, overflow: 'hidden', opacity: prog(f, 0, 12), transform: `translateY(${(1 - prog(f, 0, 14)) * 40}px)`}}>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '28px 34px'}}>
          <div style={{fontSize: 32, fontWeight: 800, color: C.text}}>Tuesday · Appointments</div>
          <div style={{fontSize: 22, fontWeight: 700, color: C.teal}}>{CLINIC.doctor}</div>
        </div>
        {slots.map((n, i) => {
          const ns = noShow.indexOf(i);
          const p = ns >= 0 ? prog(f, b0 + 40 + ns * 9, 10, ease.out) : 0;
          return (
            <div key={n} style={{display: 'flex', alignItems: 'center', height: 86, borderTop: '1px solid #EEF2F1', padding: '0 34px', gap: 24}}>
              <div style={{width: 110, fontSize: 24, color: C.muted, fontWeight: 600}}>{10 + Math.floor(i / 2)}:{i % 2 ? '30' : '00'}</div>
              <div style={{flex: 1, height: 62, borderRadius: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 22px', background: p > 0 ? `repeating-linear-gradient(135deg, rgba(224,97,74,${0.12 * p}) 0 14px, rgba(224,97,74,${0.04 * p}) 14px 28px)` : C.mint, border: `2px solid ${p > 0.5 ? C.lost : 'transparent'}`, opacity: prog(f, 4 + i * 2, 10)}}>
                <span style={{fontSize: 24, fontWeight: 700, color: p > 0.5 ? C.lost : C.teal, textDecoration: p > 0.5 ? 'line-through' : 'none'}}>{n}</span>
                {p > 0 && <span style={{fontSize: 20, fontWeight: 800, color: C.lost, letterSpacing: 2, opacity: p, transform: `scale(${mix(p, 1.4, 1)})`}}>NO-SHOW</span>}
              </div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 70, top: 1150, opacity: prog(f, b1 - 10, 14), transform: `translateY(${(1 - prog(f, b1 - 10, 14)) * 30}px)`}}>
        <Chair size={360} light={0.5 + 0.5 * Math.abs(Math.sin(f / 30))} />
      </div>
      <div style={{position: 'absolute', left: 470, top: 1210, fontFamily: FONT.sans, opacity: prog(f, b1 - 4, 12)}}>
        <div style={{fontSize: 24, fontWeight: 700, letterSpacing: 3, color: C.muted}}>AAJ KA NUKSAAN</div>
        <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 110, color: C.lost, letterSpacing: -3}}>₹{loss.toLocaleString('en-IN')}</div>
        <div style={{fontSize: 26, color: C.muted, fontWeight: 600}}>4 chairs khaali · 2 ghante waste</div>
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
      <div style={{position: 'absolute', left: 70, right: 70, top: 300, height: 820, borderRadius: 36, background: '#fff', filter: 'grayscale(1)', opacity: 0.6}} />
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

// 6 ─ Booking: WhatsApp "Hi" at 10 PM; the AI offers slots and books in two seconds.
export const Booking: React.FC<{f: number}> = ({f}) => {
  const b0 = lineAt('booking', 0);
  const b1 = lineAt('booking', 1);
  const pick = b1 + 50;
  const msgs: Msg[] = [
    {at: b0 + 18, from: 'me', text: 'Hi', time: '10:04 PM', ticks: 'read'},
    {at: b0 + 44, from: 'them', ai: true, text: `Namaste ${PATIENT.first}! Appointment kab chahiye? Ye slots free hain:`, time: '10:04 PM', slots: ['Kal 11:00', 'Kal 4:30', 'Sat 10:00'], picked: 0, pickAt: pick},
    {at: pick + 16, from: 'them', ai: true, text: `Done ✓ Kal 11:00 AM, ${CLINIC.doctor}. Reminder main bhej dunga.`, time: '10:04 PM'},
  ];
  const booked = prog(f, pick + 30, 12, ease.out);
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 30%, #F1ECFF 0%, ${C.mint} 80%)`}}>
      <div style={{position: 'absolute', left: 80, top: 200, display: 'flex', gap: 14}}>
        <Tag color="#4B3C7A" bg="rgba(124,58,237,0.12)" o={prog(f, 2, 10)}>
          ☾ 10:04 PM
        </Tag>
        <Tag color={C.green} bg="rgba(34,160,107,0.12)" o={prog(f, 8, 10)}>
          AI online
        </Tag>
      </div>
      <PhoneFrame x={540} y={1010} s={1.12}>
        <Chat f={f} title={CLINIC.name} sub="AI assistant · online" avatar="SC" avatarBg={C.mint} msgs={msgs} typingAt={[b0 + 26, b0 + 44]} />
      </PhoneFrame>
      <div style={{position: 'absolute', right: 60, top: 330, opacity: booked, transform: `scale(${mix(booked, 1.3, 1)}) rotate(-3deg)`, padding: '20px 30px', borderRadius: 26, background: C.green, color: '#fff', fontFamily: FONT.display, fontWeight: 900, fontSize: 42, boxShadow: '0 20px 50px rgba(34,160,107,0.4)'}}>
        Booked in 2 sec
      </div>
    </AbsoluteFill>
  );
};

/** A WhatsApp-style reminder card. */
const Reminder: React.FC<{title: string; body: string; buttons?: string[]; tapped?: number; tapAt?: number; f: number}> = ({title, body, buttons, tapped, tapAt = 1e9, f}) => (
  <div style={{width: 700, padding: '22px 24px', borderRadius: 28, background: '#fff', boxShadow: '0 24px 60px rgba(20,40,40,0.14)', fontFamily: FONT.sans}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 12, fontSize: 21, fontWeight: 700, color: BRAND.violet}}>
      <Logo size={30} r={0.28} /> {CLINIC.name} · via Neura Chat
    </div>
    <div style={{fontSize: 27, fontWeight: 800, color: C.text, marginTop: 10}}>{title}</div>
    <div style={{fontSize: 23, color: '#56636A', marginTop: 4, lineHeight: 1.35}}>{body}</div>
    {buttons && (
      <div style={{display: 'flex', gap: 12, marginTop: 16}}>
        {buttons.map((b, i) => {
          const on = tapped === i && f >= tapAt;
          const ripple = clamp01((f - tapAt) / 14);
          return (
            <div key={b} style={{position: 'relative', flex: 1, textAlign: 'center', padding: '14px 0', borderRadius: 16, background: on ? C.green : '#F2F6F5', color: on ? '#fff' : C.teal, fontWeight: 800, fontSize: 23, overflow: 'hidden'}}>
              {on ? 'Confirmed ✓' : b}
              {tapped === i && f >= tapAt && ripple < 1 && <div style={{position: 'absolute', left: '50%', top: '50%', width: 300 * ripple, height: 300 * ripple, transform: 'translate(-50%,-50%)', borderRadius: '50%', background: 'rgba(255,255,255,0.4)', opacity: 1 - ripple}} />}
            </div>
          );
        })}
      </div>
    )}
  </div>
);

// 7 ─ Reminders: a timeline from booking to visit, with two automatic reminders and a one-tap confirm.
export const Reminders: React.FC<{f: number}> = ({f}) => {
  const b1 = lineAt('reminder', 1);
  const nodes = [
    {y: 330, at: 2, label: 'Booked', sub: 'Mon · 10:04 PM'},
    {y: 640, at: 14, label: '1 din pehle', sub: 'Mon → Tue'},
    {y: 1060, at: 44, label: '2 ghante pehle', sub: 'Tue · 9:00 AM'},
    {y: 1420, at: b1 + 40, label: 'Visit ✓', sub: 'Tue · 11:00 AM'},
  ];
  const lineH = mix(prog(f, 0, b1 + 40, ease.inOut), 0, nodes[3].y - nodes[0].y);
  const tapAt = b1 + 18;
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <div style={{position: 'absolute', left: 128, top: nodes[0].y + 20, width: 6, height: nodes[3].y - nodes[0].y, borderRadius: 6, background: '#DCE6E3'}} />
      <div style={{position: 'absolute', left: 128, top: nodes[0].y + 20, width: 6, height: lineH, borderRadius: 6, background: `linear-gradient(${C.teal2}, ${BRAND.purple})`}} />
      {nodes.map((n, i) => {
        const p = prog(f, n.at, 12, ease.out);
        const last = i === 3;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: 131, top: n.y + 20, width: 44, height: 44, transform: `translate(-50%,-50%) scale(${p})`, borderRadius: 44, background: last ? C.green : '#fff', border: `6px solid ${last ? C.green : i === 0 ? C.teal2 : BRAND.purple}`, display: 'grid', placeItems: 'center', color: '#fff', fontWeight: 900, fontSize: 22}}>{last ? '✓' : ''}</div>
            <div style={{position: 'absolute', left: 190, top: n.y - 4, fontFamily: FONT.sans, opacity: p}}>
              <span style={{fontSize: 30, fontWeight: 800, color: last ? C.green : C.text}}>{n.label}</span>
              <span style={{fontSize: 22, color: C.muted, marginLeft: 14}}>{n.sub}</span>
            </div>
          </React.Fragment>
        );
      })}
      {[
        {top: 700, at: 18, title: 'Kal 11:00 AM appointment hai', body: `${CLINIC.doctor} ke saath. Aa rahe hain?`, buttons: ['Confirm', 'Reschedule'], tapped: 0},
        {top: 1120, at: 48, title: '2 ghante mein appointment', body: 'Baner Road clinic · Map dekhne ke liye tap karein'},
      ].map((c, i) => {
        const p = prog(f, c.at, 14, ease.out);
        return (
          <div key={i} style={{position: 'absolute', left: 190, top: c.top, opacity: p, transform: `translateX(${(1 - p) * 80}px)`}}>
            <Reminder f={f} title={c.title} body={c.body} buttons={c.buttons} tapped={c.tapped} tapAt={tapAt} />
          </div>
        );
      })}
      {/* finger tap */}
      {f > tapAt - 14 && f < tapAt + 16 && (
        <div style={{position: 'absolute', left: 340, top: 900 + (1 - prog(f, tapAt - 14, 14, ease.out)) * 120, width: 70, height: 70, borderRadius: 70, background: 'rgba(124,58,237,0.25)', border: `3px solid ${BRAND.purple}`, transform: `scale(${f >= tapAt ? 0.8 : 1})`, opacity: 1 - prog(f, tapAt + 4, 12)}} />
      )}
    </AbsoluteFill>
  );
};

// 8 ─ Recall: six months flip by; the check-up follow-up goes out by itself.
export const Recall: React.FC<{f: number}> = ({f}) => {
  const months = ['JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  const t = prog(f, 4, 44, ease.inOut) * (months.length - 1);
  const idx = Math.min(months.length - 1, Math.floor(t));
  const flip = t - idx;
  const card = prog(f, 52, 16, ease.out);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${C.mint}, ${C.paper})`}}>
      <div style={{position: 'absolute', left: 290, top: 320, width: 500, height: 520, perspective: 1200}}>
        <div style={{position: 'absolute', inset: 0, borderRadius: 40, background: '#fff', boxShadow: '0 30px 70px rgba(20,40,40,0.15)', overflow: 'hidden', fontFamily: FONT.sans}}>
          <div style={{height: 130, background: C.teal}} />
          <div style={{position: 'absolute', top: 160, left: 0, right: 0, textAlign: 'center', fontFamily: FONT.display, fontWeight: 900, fontSize: 170, color: C.text, letterSpacing: -4}}>{months[Math.min(months.length - 1, idx + (flip > 0.5 ? 1 : 0))]}</div>
          <div style={{position: 'absolute', bottom: 50, left: 0, right: 0, textAlign: 'center', fontSize: 30, fontWeight: 700, color: C.muted}}>+{Math.round(t)} mahine</div>
        </div>
        {flip > 0 && idx < months.length - 1 && <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 260, borderRadius: '40px 40px 0 0', background: `linear-gradient(180deg, ${C.teal} 0 130px, #fff 130px)`, transformOrigin: '50% 100%', transform: `rotateX(${flip * 180}deg)`, opacity: flip < 0.5 ? 1 : 0, boxShadow: '0 10px 30px rgba(0,0,0,0.12)'}} />}
      </div>
      <div style={{position: 'absolute', left: 190, top: 960, opacity: card, transform: `translateY(${(1 - card) * 60}px)`}}>
        <Reminder f={f} title={`Hi ${PATIENT.first}, 6 mahine ho gaye!`} body="Regular check-up ka time. Slot book karein?" buttons={['Mon 10:00', 'Wed 5:00']} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 220, textAlign: 'center'}}>
        <Tag color={BRAND.violet} bg="rgba(124,58,237,0.12)" o={prog(f, 2, 10)}>
          Auto follow-up
        </Tag>
      </div>
    </AbsoluteFill>
  );
};

// 9 ─ CRM: the patient's whole history on one card.
export const Crm: React.FC<{f: number}> = ({f}) => {
  const p = prog(f, 0, 16, ease.out);
  const rows: [string, string][] = [
    ['12 Jun', 'Cleaning + check-up'],
    ['03 Feb', 'Filling · tooth 26'],
    ['18 Sep', 'Consultation'],
  ];
  return (
    <AbsoluteFill style={{background: C.paper}}>
      {[2, 1].map((k) => (
        <div key={k} style={{position: 'absolute', left: 110 + k * 20, right: 110 - k * 20, top: 400 - k * 40, height: 960, borderRadius: 40, background: '#fff', opacity: 0.5 * p, transform: `rotate(${k * 3 * p}deg)`, boxShadow: '0 20px 50px rgba(20,40,40,0.08)'}} />
      ))}
      <div style={{position: 'absolute', left: 110, right: 110, top: 400, height: 960, borderRadius: 40, background: '#fff', boxShadow: '0 40px 90px rgba(20,40,40,0.16)', padding: 44, boxSizing: 'border-box', fontFamily: FONT.sans, opacity: p, transform: `translateY(${(1 - p) * 80}px) scale(${mix(p, 0.95, 1)})`}}>
        <div style={{display: 'flex', gap: 26, alignItems: 'center'}}>
          <Avatar i={3} size={130} />
          <div>
            <div style={{fontSize: 44, fontWeight: 800, color: C.text}}>{PATIENT.name}</div>
            <div style={{fontSize: 24, color: C.muted, marginTop: 4}}>+91 98•• ••• 412 · Since 2023</div>
          </div>
        </div>
        <div style={{display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 32}}>
          {['Regular patient', 'Next due: Dec', 'Prefers mornings'].map((t, i) => (
            <div key={t} style={{padding: '10px 18px', borderRadius: 999, background: [C.mint, '#F1ECFB', '#FFF3DA'][i], color: [C.teal, BRAND.violet, '#9A6B12'][i], fontWeight: 700, fontSize: 22, opacity: prog(f, 8 + i * 4, 10)}}>{t}</div>
          ))}
        </div>
        <div style={{fontSize: 22, fontWeight: 700, letterSpacing: 3, color: C.muted, marginTop: 40}}>VISIT HISTORY</div>
        {rows.map(([d, t], i) => (
          <div key={d} style={{display: 'flex', alignItems: 'center', gap: 20, padding: '22px 0', borderBottom: '1px solid #EEF2F1', opacity: prog(f, 14 + i * 5, 10), transform: `translateX(${(1 - prog(f, 14 + i * 5, 12)) * 40}px)`}}>
            <div style={{width: 14, height: 14, borderRadius: 14, background: C.teal2}} />
            <div style={{width: 130, fontSize: 24, fontWeight: 700, color: C.text}}>{d}</div>
            <div style={{fontSize: 24, color: '#56636A'}}>{t}</div>
          </div>
        ))}
        <div style={{display: 'flex', gap: 14, marginTop: 30}}>
          {['WhatsApp chat', 'Reports', 'Bills'].map((t) => (
            <div key={t} style={{flex: 1, textAlign: 'center', padding: '16px 0', borderRadius: 18, background: '#F4F7F6', fontWeight: 700, fontSize: 22, color: C.teal}}>{t}</div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// 10 ─ Result: the week fills up.
export const Result: React.FC<{f: number}> = ({f}) => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <div style={{position: 'absolute', left: 70, right: 70, top: 330, height: 900, borderRadius: 36, background: '#fff', boxShadow: '0 30px 80px rgba(20,40,40,0.12)', padding: '30px 30px', boxSizing: 'border-box', fontFamily: FONT.sans}}>
        <div style={{fontSize: 30, fontWeight: 800, color: C.text, marginBottom: 20}}>Is hafte ka schedule</div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 12}}>
          {days.map((d) => (
            <div key={d} style={{textAlign: 'center', fontSize: 22, fontWeight: 700, color: C.muted}}>{d}</div>
          ))}
          {Array.from({length: 35}).map((_, i) => {
            const c = i % 5;
            const r = Math.floor(i / 5);
            const p = prog(f, 4 + (c + r) * 2.4, 10, ease.out);
            return <div key={i} style={{height: 92, borderRadius: 16, background: `linear-gradient(135deg, ${C.teal2}, ${C.teal})`, opacity: 0.15 + p * 0.85, transform: `scale(${mix(p, 0.6, 1)})`}} />;
          })}
        </div>
      </div>
      <div style={{position: 'absolute', left: 70, right: 70, top: 1270, display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap'}}>
        {['Chairs full', 'Kam phone calls', 'Auto reminders'].map((t, i) => (
          <Tag key={t} color={[C.green, C.teal, BRAND.violet][i]} bg={['rgba(34,160,107,0.12)', 'rgba(31,122,114,0.1)', 'rgba(124,58,237,0.12)'][i]} o={prog(f, 30 + i * 8, 10)} style={{transform: `translateY(${(1 - prog(f, 30 + i * 8, 12)) * 20}px)`}}>
            {t}
          </Tag>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// 11 ─ Payoff: the doctor, finally free to treat.
export const Payoff: React.FC<{f: number}> = ({f}) => {
  const b1 = lineAt('payoff', 1);
  const cam = {x: 540, y: mix(prog(f, 0, SCENES.payoff.dur, ease.soft), 1100, 1140), z: mix(prog(f, 0, SCENES.payoff.dur, ease.soft), 1.0, 1.06)};
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 60%, #FFFFFF 0%, ${C.mint} 70%)`}}>
      <div style={{position: 'absolute', left: 540, top: 1150, transform: 'translate(-50%,-50%)', opacity: 0.35}}>
        <Tooth size={900} color="#fff" />
      </div>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <g transform={`translate(540 960) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`}>
          <Person kind="doc" id="dp" f={f} x={540} y={1960} s={1.25} expr="smile" armL={[8, 4]} armR={[8, 4]} look={0.2} />
        </g>
      </svg>
      <div style={{position: 'absolute', left: 70, right: 70, top: 250}}>
        <Line text="Aap *ilaaj* pe dhyaan do." f={f} at={6} size={88} accent={C.teal} />
        <div style={{height: 18}} />
        <Line text="Appointments, *Neura Chat* sambhalega." f={f} at={b1} size={64} accent={BRAND.purple} />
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
        <div style={{marginTop: 16, fontSize: 34, color: '#B9B2D8', fontWeight: 500, letterSpacing: 1, opacity: prog(f, 18, 14)}}>AI booking · Auto reminders · Patient CRM</div>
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
