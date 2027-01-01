// The scenes. Each one is a pure function of its local frame `f`.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {BRAND, BUYER, C, FAQS, FONT, OWNER, SCENES} from './config';
import {ease, mix, prog, rand} from './lib/anim';
import {Person} from './parts/People';
import {Boutique} from './parts/Boutique';
import {Label, Line, PhoneFrame} from './parts/UI';

type Cam = {x: number; y: number; z: number};
const camAt = (f: number, keys: [number, Cam][], e = ease.inOut): Cam => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f1, c1] = keys[i];
    const [f0, c0] = keys[i - 1];
    if (f <= f1) {
      const p = e((f - f0) / Math.max(1, f1 - f0));
      return {x: mix(p, c0.x, c1.x), y: mix(p, c0.y, c1.y), z: mix(p, c0.z, c1.z)};
    }
  }
  return keys[keys.length - 1][1];
};
const World: React.FC<{cam: Cam; children: React.ReactNode; dx?: number}> = ({cam, children, dx = 0}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    <g transform={`translate(${540 + dx} 960) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`}>{children}</g>
  </svg>
);
const Top: React.FC<{children: React.ReactNode; top?: number}> = ({children, top = 200}) => <div style={{position: 'absolute', left: 80, right: 80, top}}>{children}</div>;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

const NAMES = ['Pooja', 'Ankit', 'Neha S.', 'Ritu', 'Kavya', 'Simran', 'Rahul', 'Megha', 'Isha', 'Tanvi', 'Aditi', 'Komal', 'Nisha', 'Divya', 'Sneha', 'Payal', 'Farah', 'Jyoti'];
const AV = ['#E9D8F8', '#F8E1C8', '#D5EEE4', '#F7D6D6', '#DCE6F8', '#F3EBC9'];
const REPLY = '₹1,499 · Free delivery · COD available';

/** A small chat bubble (incoming question). */
const Bubble: React.FC<{text: string; size?: number; style?: React.CSSProperties; gold?: boolean}> = ({text, size = 30, style, gold}) => (
  <div style={{display: 'inline-block', padding: `${size * 0.45}px ${size * 0.7}px`, borderRadius: `${size * 0.25}px ${size * 0.8}px ${size * 0.8}px ${size * 0.8}px`, background: gold ? '#FFF6E0' : '#fff', color: C.text, fontFamily: FONT.sans, fontWeight: 600, fontSize: size, whiteSpace: 'nowrap', boxShadow: gold ? `0 0 0 3px ${C.gold}, 0 18px 40px rgba(232,176,75,0.35)` : '0 14px 30px rgba(10,8,30,0.18)', ...style}}>
    {text}
  </div>
);

/** An inbox row. */
const Row: React.FC<{i: number; name?: string; msg?: string; gold?: boolean; unread?: number; dark?: boolean; size?: number}> = ({i, name, msg, gold, unread = 1, size = 1}) => (
  <div style={{height: 112 * size, display: 'flex', alignItems: 'center', gap: 18 * size, padding: `0 ${22 * size}px`, background: gold ? '#FFF6E0' : '#fff', borderBottom: '1px solid #EEE8E0', fontFamily: FONT.sans, boxShadow: gold ? `inset 0 0 0 3px ${C.gold}` : 'none'}}>
    <div style={{width: 66 * size, height: 66 * size, borderRadius: 66, background: gold ? C.gold : AV[i % AV.length], display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 26 * size, color: gold ? '#fff' : '#4B3C7A', flexShrink: 0}}>{(name ?? NAMES[i % NAMES.length])[0]}</div>
    <div style={{flex: 1, minWidth: 0}}>
      <div style={{fontWeight: 700, fontSize: 25 * size, color: '#17151F'}}>{name ?? NAMES[i % NAMES.length]}</div>
      <div style={{fontSize: 22 * size, color: gold ? '#7A5A1A' : '#6B6676', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontWeight: gold ? 600 : 500}}>{msg ?? FAQS[(i * 7) % FAQS.length]}</div>
    </div>
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6}}>
      <div style={{fontSize: 18 * size, color: C.green, fontWeight: 600}}>now</div>
      <div style={{minWidth: 32 * size, height: 32 * size, borderRadius: 32, background: C.green, color: '#fff', fontSize: 18 * size, fontWeight: 800, display: 'grid', placeItems: 'center', padding: '0 8px'}}>{unread}</div>
    </div>
  </div>
);

// 1 ─ Hook: questions burst onto the screen from every depth, then collapse.
export const Hook: React.FC<{f: number}> = ({f}) => {
  const N = 46;
  const col = prog(f, 90, 18, ease.in);
  const count = Math.round(mix(prog(f, 4, 86, ease.soft), 1, 200));
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 48%, #2B2350 0%, ${C.ink} 70%)`, overflow: 'hidden'}}>
      {Array.from({length: N}).map((_, i) => {
        const d = rand(i * 1.9);
        const at = 2 + i * 1.85;
        const p = prog(f, at, 12, ease.out);
        if (p <= 0) return null;
        let x = 60 + rand(i * 3.1) * 960;
        let y = 120 + rand(i * 7.7) * 1700 - f * (0.5 + d * 1.6);
        // keep the centre clear for the line
        if (y > 760 && y < 1180) y += y < 970 ? -230 : 230;
        x = mix(col, x, 540);
        y = mix(col, y, 960);
        const s = (0.5 + d * 0.75) * (0.6 + 0.4 * p) * (1 - col * 0.7);
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${s}) rotate(${(rand(i * 5.3) - 0.5) * 10}deg)`, opacity: p * (1 - col) * (0.45 + d * 0.55), filter: `blur(${(1 - d) * 5}px)`, zIndex: Math.round(d * 10)}}>
            <Bubble text={FAQS[i % FAQS.length]} size={34} />
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 0, right: 0, top: 740, height: 460, background: 'radial-gradient(ellipse at 50% 50%, rgba(21,20,31,0.92) 0%, rgba(21,20,31,0.0) 70%)', zIndex: 20}} />
      <div style={{position: 'absolute', left: 60, right: 60, top: 790, zIndex: 21}}>
        <div style={{textAlign: 'center', marginBottom: 26}}>
          <span style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 28, letterSpacing: 4, color: C.lilac, opacity: prog(f, 4, 10)}}>+{count} MESSAGES</span>
        </div>
        <Line text="Din mein *200 baar…*" f={f} at={8} color="#F3EEE6" accent={C.amber} size={96} />
        <div style={{height: 10}} />
        <Line text="same sawaal." f={f} at={40} color="#F3EEE6" size={96} />
      </div>
    </AbsoluteFill>
  );
};

// 2 ─ Riya's boutique, 9 AM: the phone won't stop.
export const Shop: React.FC<{f: number}> = ({f}) => {
  const cam = camAt(f, [
    [0, {x: 520, y: 1020, z: 1.0}],
    [SCENES.shop.dur, {x: 470, y: 1080, z: 1.12}],
  ]);
  const buzz = prog(f, 16, 20) * (1 - prog(f, 120, 10));
  const jitter = Math.sin(f * 2.7) * 2.2 * buzz;
  const count = Math.round(3 + 245 * Math.pow(prog(f, 14, 104, ease.inOut), 1.6));
  const k = Math.max(0, Math.floor((f - 18) / 5));
  const slide = f >= 18 ? prog((f - 18) % 5, 0, 5, ease.out) : 0;
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <World cam={cam} dx={jitter}>
        <Boutique f={f} layer="back" />
        <Person kind="riya" id="rs" f={f} x={360} y={1580} s={1.1} held="phone" holdSide={-1} armR={[-12, -118]} armL={[8, 4]} lookDown={1} glow={1} expr={f > 84 ? 'surprised' : 'focus'} />
        <Boutique f={f} layer="front" />
      </World>
      {/* the notification stack */}
      <div style={{position: 'absolute', right: 46, top: 760, width: 450, height: 560, overflow: 'hidden', transform: `translateX(${jitter * 0.6}px)`}}>
        {f >= 18 &&
          Array.from({length: 6}).map((_, j) => {
            const idx = k - j;
            if (idx < 0) return null;
            const y = (j - 1 + slide) * 104;
            const o = j === 0 ? slide : 1 - (j - 1) * 0.16;
            return (
              <div key={idx} style={{position: 'absolute', left: 0, right: 0, top: y, opacity: o, transform: `scale(${1 - j * 0.03})`, padding: '14px 18px', borderRadius: 22, background: 'rgba(255,255,255,0.94)', boxShadow: '0 12px 30px rgba(40,20,10,0.16)', display: 'flex', gap: 14, alignItems: 'center', fontFamily: FONT.sans}}>
                <div style={{width: 52, height: 52, borderRadius: 14, background: BRAND.wa, display: 'grid', placeItems: 'center', color: '#fff', fontWeight: 800, fontSize: 22}}>{NAMES[idx % NAMES.length][0]}</div>
                <div style={{minWidth: 0}}>
                  <div style={{fontSize: 21, fontWeight: 700, color: '#17151F'}}>{NAMES[idx % NAMES.length]}</div>
                  <div style={{fontSize: 21, color: '#5C5868', whiteSpace: 'nowrap'}}>{FAQS[(idx * 5) % FAQS.length]}</div>
                </div>
              </div>
            );
          })}
      </div>
      <div style={{position: 'absolute', right: 46, top: 676, padding: '10px 22px', borderRadius: 999, background: C.lost, color: '#fff', fontFamily: FONT.display, fontWeight: 800, fontSize: 34, opacity: prog(f, 14, 10), transform: `scale(${1 + 0.06 * Math.abs(Math.sin(f / 3)) * buzz})`}}>{count} unread</div>
      <div style={{position: 'absolute', left: 80, top: 150}}>
        <Label f={f} at={2} color="#8E6646">
          {OWNER.biz} · 9:00 AM
        </Label>
      </div>
      <Top top={206}>
        <div style={{textAlign: 'left'}}>
          <Line text="Riya ka online boutique." f={f} at={6} size={72} align="left" />
          <Line text="Subah 9 baje: *248* messages." f={f} at={50} size={72} align="left" accent={C.lost} />
        </div>
      </Top>
    </AbsoluteFill>
  );
};

// 3 ─ The flood: the inbox scrolls faster and faster; the same reply is pasted again and again.
export const Flood: React.FC<{f: number}> = ({f}) => {
  const scroll = (x: number) => 26 * x + 0.32 * x * x;
  const off = scroll(f);
  const speed = scroll(f) - scroll(f - 1);
  const first = Math.floor(off / 112);
  const stamps = Array.from({length: 9}).map((_, i) => 28 + i * 13);
  const pasted = Math.round(mix(prog(f, 28, 110, ease.inOut), 1, 87));
  const keyOn = f >= 26 && Math.floor((f - 26) / 6.5) % 2;
  return (
    <AbsoluteFill style={{background: C.paper2}}>
      <AbsoluteFill style={{opacity: 0.4, backgroundImage: 'linear-gradient(#DCCFBD 1px, transparent 1px), linear-gradient(90deg, #DCCFBD 1px, transparent 1px)', backgroundSize: '60px 60px'}} />
      <PhoneFrame x={330} y={1150} s={1.02} r={-4}>
        <div style={{position: 'absolute', inset: 0, background: '#fff'}}>
          <div style={{position: 'absolute', zIndex: 2, top: 0, left: 0, right: 0, height: 130, background: BRAND.wa, color: '#fff', fontFamily: FONT.sans, fontWeight: 800, fontSize: 30, display: 'flex', alignItems: 'flex-end', padding: '0 26px 20px'}}>Chats</div>
          <div style={{position: 'absolute', top: 130 - (off % 112), left: 0, right: 0, filter: `blur(${Math.min(6, speed * 0.05)}px)`}}>
            {Array.from({length: 9}).map((_, j) => (
              <Row key={first + j} i={first + j} unread={1 + ((first + j) % 4)} />
            ))}
          </div>
        </div>
      </PhoneFrame>
      {/* pasted replies pile up */}
      {stamps.map((at, i) => {
        const p = prog(f, at, 7, ease.out);
        if (p <= 0) return null;
        const x = 600 + rand(i * 2.2) * 40;
        const y = 700 + i * 62;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, transform: `scale(${mix(p, 1.5, 1)}) rotate(${(rand(i * 4.4) - 0.5) * 8}deg)`, opacity: p, zIndex: i}}>
            <div style={{padding: '14px 18px', borderRadius: '18px 6px 18px 18px', background: '#D9FDD3', fontFamily: FONT.sans, fontSize: 19, fontWeight: 600, color: '#17151F', whiteSpace: 'nowrap', boxShadow: '0 10px 24px rgba(0,0,0,0.14)'}}>
              {REPLY} <span style={{color: '#3B9EF5'}}>✓✓</span>
            </div>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 620, right: 40, top: 1320, fontFamily: FONT.display, fontWeight: 900, fontSize: 150, color: C.lost, letterSpacing: -4, opacity: prog(f, 28, 10), lineHeight: 1}}>×{pasted}</div>
      <div style={{position: 'absolute', left: 630, top: 1490, display: 'flex', gap: 18, opacity: prog(f, 22, 10)}}>
        {['Ctrl C', 'Ctrl V'].map((k, i) => {
          const down = (keyOn ? 1 : 0) === i;
          return (
            <div key={k} style={{padding: '18px 24px', borderRadius: 18, background: '#fff', fontFamily: FONT.sans, fontWeight: 700, fontSize: 30, color: C.text, boxShadow: down ? '0 2px 0 #CFC4B4' : '0 10px 0 #CFC4B4', transform: `translateY(${down ? 8 : 0}px)`}}>
              {k}
            </div>
          );
        })}
      </div>
      <Top top={190}>
        <div style={{textAlign: 'left'}}>
          <Line text="Har message ka jawab…" f={f} at={4} size={74} align="left" />
          <Line text="*copy-paste.*" f={f} at={34} size={96} align="left" accent={C.lost} />
        </div>
      </Top>
    </AbsoluteFill>
  );
};

// 4 ─ The clock: four hours a day, gone.
export const Clock: React.FC<{f: number}> = ({f}) => {
  const cx = 540;
  const cy = 1120;
  const R = 300;
  const t = prog(f, 10, 96, ease.inOut);
  const hours = t * 4;
  const hA = ((9 + hours) / 12) * 360;
  const mA = hours * 360;
  const a0 = (9 / 12) * 360;
  const pt = (a: number, r: number) => [cx + Math.sin((a * Math.PI) / 180) * r, cy - Math.cos((a * Math.PI) / 180) * r];
  const [sx, sy] = pt(a0, R - 20);
  const [ex, ey] = pt(hA, R - 20);
  const large = hA - a0 > 180 ? 1 : 0;
  const appear = prog(f, 0, 18, ease.out);
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 58%, #2A2546 0%, ${C.ink} 70%)`}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: appear}}>
        <g transform={`translate(${cx} ${cy}) scale(${0.9 + appear * 0.1}) translate(${-cx} ${-cy})`}>
          {/* orbiting questions */}
          {Array.from({length: 10}).map((_, i) => {
            const a = i * 36 + f * 0.6;
            const [x, y] = pt(a, R + 120 + (i % 2) * 40);
            return <circle key={i} cx={x} cy={y} r={7 + (i % 3) * 3} fill={C.lilac} opacity={0.25 + (i % 3) * 0.12} />;
          })}
          <circle cx={cx} cy={cy} r={R + 18} fill="#1E1B33" />
          <circle cx={cx} cy={cy} r={R} fill="#F3EEE6" />
          {hours > 0.01 && <path d={`M ${cx} ${cy} L ${sx} ${sy} A ${R - 20} ${R - 20} 0 ${large} 1 ${ex} ${ey} Z`} fill={C.lost} opacity={0.28} />}
          {Array.from({length: 60}).map((_, i) => {
            const big = i % 5 === 0;
            const [x1, y1] = pt(i * 6, R - 16);
            const [x2, y2] = pt(i * 6, R - (big ? 50 : 30));
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1B1A24" strokeWidth={big ? 6 : 2} opacity={big ? 0.9 : 0.35} strokeLinecap="round" />;
          })}
          {/* hands */}
          {(() => {
            const [hx, hy] = pt(hA, R * 0.5);
            const [mx, my] = pt(mA, R * 0.78);
            return (
              <g strokeLinecap="round">
                <line x1={cx} y1={cy} x2={hx} y2={hy} stroke="#1B1A24" strokeWidth={16} />
                <line x1={cx} y1={cy} x2={mx} y2={my} stroke={C.lost} strokeWidth={8} />
                <circle cx={cx} cy={cy} r={16} fill="#1B1A24" />
              </g>
            );
          })()}
        </g>
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1480, textAlign: 'center', fontFamily: FONT.display, fontWeight: 900, fontSize: 120, color: '#F3EEE6', letterSpacing: -3, opacity: prog(f, 14, 10)}}>
        {hours.toFixed(1)} <span style={{fontFamily: FONT.serif, fontWeight: 400, fontStyle: 'italic', fontSize: 90, color: C.amber}}>ghante</span>
      </div>
      <Top top={220}>
        <Line text="Roz *4 ghante*" f={f} at={6} size={92} color="#F3EEE6" accent={C.amber} />
        <div style={{height: 8}} />
        <Line text="sirf same jawab dene mein." f={f} at={30} size={64} color="#CFC9E4" />
      </Top>
    </AbsoluteFill>
  );
};

// 5 ─ The real buyer sinks under the flood.
export const Miss: React.FC<{f: number}> = ({f}) => {
  const enter = prog(f, 6, 14, ease.out);
  // new rows arrive above her, one every 5 frames from f=34
  const pushes = (x: number) => (x < 34 ? 0 : Math.floor((x - 34) / 5) + prog((x - 34) % 5, 0, 5, ease.out));
  const n = pushes(f);
  const RH = 112 * 1.05;
  const y = n * RH;
  const grey = clamp01(n / 9);
  const lost = prog(f, 96, 14, ease.out);
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <div style={{position: 'absolute', left: 70, right: 70, top: 560, bottom: 0, overflow: 'hidden', borderRadius: '36px 36px 0 0', background: '#fff', boxShadow: '0 30px 80px rgba(40,20,10,0.14)'}}>
        {Array.from({length: Math.ceil(n) + 1}).map((_, j) => {
          const idx = Math.ceil(n) - j;
          if (idx <= 0) return null;
          const yy = y - idx * RH;
          return (
            <div key={`n${idx}`} style={{position: 'absolute', left: 0, right: 0, top: yy}}>
              <Row i={idx + 3} size={1.05} />
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 0, right: 0, top: y, opacity: enter * (1 - grey * 0.55), filter: `grayscale(${grey})`, transform: `translateX(${(1 - enter) * 80}px)`}}>
          <Row i={0} name={BUYER.name} msg={BUYER.msg} gold size={1.05} />
        </div>
        {Array.from({length: 14}).map((_, j) => (
          <div key={`o${j}`} style={{position: 'absolute', left: 0, right: 0, top: y + (j + 1) * RH, opacity: enter}}>
            <Row i={j + 40} size={1.05} />
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1640, display: 'flex', justifyContent: 'center', opacity: lost, transform: `scale(${mix(lost, 1.3, 1)}) rotate(-3deg)`}}>
        <div style={{padding: '18px 34px', borderRadius: 16, border: `5px solid ${C.lost}`, color: C.lost, background: 'rgba(255,248,240,0.94)', fontFamily: FONT.display, fontWeight: 900, fontSize: 46, letterSpacing: 2}}>₹7,450 ORDER · GAYA</div>
      </div>
      <Top top={220}>
        <Line text="Aur asli buyer…" f={f} at={8} size={76} />
        <div style={{height: 6}} />
        <Line text="*bheed* mein kho gaya." f={f} at={44} size={76} accent={C.lost} />
      </Top>
    </AbsoluteFill>
  );
};

// 6 ─ Switch: everything freezes, a purple circle opens on Neura Chat.
export const Switch: React.FC<{f: number}> = ({f}) => {
  const r = mix(prog(f, 4, 30, ease.inOut), 0, 1250);
  const logo = prog(f, 18, 18, ease.out);
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <div style={{position: 'absolute', left: 70, right: 70, top: 300, filter: 'grayscale(1)', opacity: 0.5}}>
        {Array.from({length: 14}).map((_, j) => (
          <Row key={j} i={j + 9} />
        ))}
      </div>
      <AbsoluteFill style={{clipPath: `circle(${r}px at 540px 900px)`, background: `radial-gradient(circle at 50% 46%, #8B5CF6 0%, ${BRAND.violet} 40%, #2A1460 100%)`}}>
        {[0, 1, 2].map((i) => {
          const p = clamp01((f - 20 - i * 9) / 40);
          return <div key={i} style={{position: 'absolute', left: 540, top: 860, width: 240 + p * 900, height: 240 + p * 900, transform: 'translate(-50%,-50%)', borderRadius: '50%', border: '3px solid rgba(255,255,255,0.5)', opacity: (1 - p) * (p > 0 ? 1 : 0)}} />;
        })}
        <div style={{position: 'absolute', left: 540, top: 860, transform: `translate(-50%,-50%) scale(${0.6 + logo * 0.4})`, opacity: logo, width: 230, height: 230, borderRadius: 54, overflow: 'hidden', boxShadow: '0 40px 100px rgba(20,0,60,0.5)'}}>
          <Img src={staticFile(BRAND.logo)} style={{width: 230, height: 230}} />
        </div>
        <div style={{position: 'absolute', left: 60, right: 60, top: 1080}}>
          <Line text="Same messages." f={f} at={24} size={66} color="#E9E1FF" />
          <div style={{height: 10}} />
          <Line text="Ab *Neura Chat* ke saath." f={f} at={38} size={84} color="#fff" accent="#FDE68A" />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// 7 ─ Sort: an AI scan answers every question; the real buyer rises out of the grid.
const GRID = {cols: 3, rows: 7, x0: 70, y0: 560, w: 313, h: 112};
const HOT = 10;
export const Sort: React.FC<{f: number}> = ({f}) => {
  const B0 = 34;
  const B1 = 112;
  const beamY = mix(clamp01((f - B0) / (B1 - B0)), GRID.y0 - 40, GRID.y0 + GRID.rows * GRID.h + 30);
  const answered = Math.round(248 * clamp01((f - B0) / (B1 - B0)));
  const lift = prog(f, 128, 26, ease.inOut);
  const tag = prog(f, 152, 12, ease.out);
  const orb = {x: 540, y: 1600};
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 80%, #3B2380 0%, ${C.night} 62%)`, fontFamily: FONT.sans}}>
      {Array.from({length: GRID.cols * GRID.rows}).map((_, i) => {
        const c = i % GRID.cols;
        const r = Math.floor(i / GRID.cols);
        const cx = GRID.x0 + c * GRID.w + GRID.w / 2;
        const cy = GRID.y0 + r * GRID.h + GRID.h / 2;
        const inP = prog(f, i * 1.1, 14, ease.out);
        const hot = i === HOT;
        const ans = clamp01((beamY - cy) / 40);
        const aAt = B0 + ((cy - (GRID.y0 - 40)) / (GRID.rows * GRID.h + 70)) * (B1 - B0);
        const pt = clamp01((f - aAt) / 18);
        const x = hot ? mix(lift, cx, 540) : cx;
        const y = hot ? mix(lift, cy, 1130) : cy;
        const s = hot ? mix(lift, 1, 1.7) : 1;
        const dim = hot ? 1 : 1 - lift * 0.7;
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: x, top: y + (1 - inP) * 60, transform: `translate(-50%,-50%) scale(${s * (0.8 + 0.2 * inP)})`, opacity: inP * dim, zIndex: hot ? 10 : 1}}>
              <div style={{position: 'relative', width: 280, padding: '14px 18px', borderRadius: 20, background: hot ? '#FFF6E0' : '#fff', boxShadow: hot ? `0 0 0 3px ${C.gold}, 0 0 ${40 * lift}px rgba(232,176,75,${0.6 * lift})` : `0 0 0 ${3 * ans}px ${C.green}`}}>
                <div style={{fontSize: 22, fontWeight: 700, color: C.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{hot ? '5 kurtis, aaj order' : FAQS[i % FAQS.length]}</div>
                <div style={{fontSize: 16, fontWeight: 600, color: hot ? '#9A6B12' : BRAND.violet, marginTop: 4, opacity: ans, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{hot ? 'AI: Bilkul! Sizes bhejiye ✓' : `AI: ${REPLY}`}</div>
                <div style={{position: 'absolute', right: -10, top: -10, width: 34, height: 34, borderRadius: 34, background: C.green, color: '#fff', display: 'grid', placeItems: 'center', fontSize: 20, fontWeight: 900, transform: `scale(${prog(f, aAt, 8, ease.out)})`}}>✓</div>
              </div>
            </div>
            {pt > 0 && pt < 1 && (
              <div style={{position: 'absolute', left: mix(ease.inOut(pt), cx, orb.x), top: mix(ease.inOut(pt), cy, orb.y), width: 12, height: 12, borderRadius: 12, background: C.lilac, boxShadow: `0 0 16px ${C.lilac}`, opacity: 1 - pt * 0.5, transform: 'translate(-50%,-50%)'}} />
            )}
          </React.Fragment>
        );
      })}
      {/* scan beam */}
      {f >= B0 - 4 && f <= B1 + 6 && (
        <div style={{position: 'absolute', left: 30, right: 30, top: beamY - 3, height: 6, borderRadius: 6, background: `linear-gradient(90deg, transparent, ${C.lilac}, #fff, ${C.lilac}, transparent)`, boxShadow: `0 0 40px 10px rgba(167,139,250,0.45)`}} />
      )}
      {/* AI core */}
      <div style={{position: 'absolute', left: orb.x, top: orb.y, transform: 'translate(-50%,-50%)', opacity: prog(f, 8, 14) * (1 - lift * 0.6)}}>
        {[0, 1].map((i) => {
          const p = ((f + i * 20) % 40) / 40;
          return <div key={i} style={{position: 'absolute', left: '50%', top: '50%', width: 150 + p * 160, height: 150 + p * 160, transform: 'translate(-50%,-50%)', borderRadius: '50%', border: `2px solid ${C.lilac}`, opacity: 1 - p}} />;
        })}
        <Img src={staticFile(BRAND.logo)} style={{width: 140, height: 140, borderRadius: 34, display: 'block', boxShadow: '0 0 60px rgba(167,139,250,0.6)'}} />
      </div>
      {/* hot lead tag */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1300, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: tag, transform: `translateY(${(1 - tag) * 20}px)`}}>
        <div style={{padding: '12px 30px', borderRadius: 999, background: C.gold, color: '#2A1D05', fontFamily: FONT.display, fontWeight: 900, fontSize: 36, letterSpacing: 3}}>HOT LEAD</div>
        <div style={{color: '#F3EEE6', fontSize: 30, fontWeight: 600}}>{BUYER.name} · ₹7,450</div>
      </div>
      <div style={{position: 'absolute', left: 80, top: 440, display: 'flex', gap: 28, fontFamily: FONT.sans, opacity: prog(f, B0, 10) * (1 - lift)}}>
        <div style={{fontSize: 28, fontWeight: 700, color: '#fff'}}>
          Answered <span style={{color: C.green}}>{answered}</span>/248
        </div>
        <div style={{fontSize: 28, fontWeight: 600, color: C.lilac}}>Avg reply: 3 sec</div>
      </div>
      <Top top={190}>
        <div style={{textAlign: 'left'}}>
          <Line text="AI har sawaal ka jawab deta hai." f={f} at={4} size={62} color="#F3EEE6" align="left" />
          <Line text="*24×7.* Bina ruke." f={f} at={30} size={62} color="#F3EEE6" accent={C.lilac} align="left" />
        </div>
      </Top>
    </AbsoluteFill>
  );
};

// 8 ─ CRM: the buyer card moves across the board to "Order".
const BOARD = {l: 50, t: 520, w: 980, h: 1060};
const COLW = (BOARD.w - 60 - 40) / 3;
const colX = (c: number) => BOARD.l + 30 + c * (COLW + 20);
const slotY = (s: number) => BOARD.t + 190 + s * 170;
const CardBox: React.FC<{name: string; item: string; amt: string; gold?: boolean; paid?: number; lift?: number}> = ({name, item, amt, gold, paid = 0, lift = 0}) => (
  <div style={{width: COLW, height: 150, borderRadius: 20, background: gold ? '#FFF6E0' : '#FBF8F3', border: `2px solid ${gold ? C.gold : '#EDE5D8'}`, padding: '16px 18px', boxSizing: 'border-box', fontFamily: FONT.sans, boxShadow: `0 ${6 + lift * 30}px ${14 + lift * 40}px rgba(40,20,10,${0.08 + lift * 0.14})`, position: 'relative'}}>
    <div style={{fontSize: 23, fontWeight: 700, color: C.text}}>{name}</div>
    <div style={{fontSize: 19, color: '#6B6676', marginTop: 4}}>{item}</div>
    <div style={{fontSize: 22, fontWeight: 800, color: gold ? '#9A6B12' : C.text, marginTop: 10}}>{amt}</div>
    {paid > 0 && (
      <div style={{position: 'absolute', right: 12, bottom: 14, padding: '6px 12px', borderRadius: 999, background: C.green, color: '#fff', fontSize: 17, fontWeight: 800, transform: `scale(${mix(paid, 1.4, 1)})`, opacity: paid}}>PAID</div>
    )}
  </div>
);
export const Crm: React.FC<{f: number}> = ({f}) => {
  const board = prog(f, 0, 18, ease.out);
  const m1 = prog(f, 54, 24, ease.inOut);
  const m2 = prog(f, 96, 24, ease.inOut);
  const paid = prog(f, 122, 10, ease.out);
  const lift = Math.sin(Math.PI * m1) + Math.sin(Math.PI * m2);
  const hx = m2 > 0 ? mix(m2, colX(1), colX(2)) : mix(m1, colX(0), colX(1));
  const hy = slotY(0) - lift * 24;
  const sanaIn = prog(f, 26, 14, ease.out);
  const rev = Math.round(mix(prog(f, 10, 50, ease.soft), 0, 30950) + mix(prog(f, 122, 24, ease.out), 0, 7450));
  const others: [number, number, string, string, string][] = [
    [0, 1, 'Pooja', 'Price?', '—'],
    [0, 2, 'Rahul', 'COD hai?', '—'],
    [1, 0, 'Kavya', '2 sarees · M', '₹3,200'],
    [1, 1, 'Isha', 'Lehenga · L', '₹6,800'],
    [2, 0, 'Megha', '3 kurtis', '₹4,350'],
    [2, 1, 'Tanvi', 'Dupatta set', '₹1,900'],
  ];
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <div style={{position: 'absolute', left: BOARD.l, top: BOARD.t, width: BOARD.w, height: BOARD.h, borderRadius: 40, background: '#fff', boxShadow: '0 40px 100px rgba(40,20,10,0.14)', opacity: board, transform: `translateY(${(1 - board) * 60}px)`, fontFamily: FONT.sans}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '30px 34px 0'}}>
          <Img src={staticFile(BRAND.logo)} style={{width: 52, height: 52, borderRadius: 14}} />
          <div style={{fontWeight: 800, fontSize: 32, color: C.text, flex: 1}}>Neura Chat CRM</div>
          <div style={{padding: '8px 18px', borderRadius: 999, background: '#F1ECFB', color: BRAND.violet, fontWeight: 700, fontSize: 22}}>Today</div>
        </div>
        {['New lead', 'Interested', 'Order ✓'].map((t, c) => (
          <div key={t} style={{position: 'absolute', left: colX(c) - BOARD.l, top: 120, width: COLW, display: 'flex', alignItems: 'center', gap: 10, fontWeight: 700, fontSize: 24, color: '#5C5868'}}>
            <span style={{width: 14, height: 14, borderRadius: 14, background: [C.lilac, C.amber, C.green][c]}} />
            {t}
          </div>
        ))}
        {[0, 1].map((c) => (
          <div key={c} style={{position: 'absolute', left: colX(c) - BOARD.l + COLW + 9, top: 120, width: 2, bottom: 40, background: '#F1EBE2'}} />
        ))}
      </div>
      {others.map(([c, s, n, it, a], i) => {
        const p = prog(f, 8 + i * 4, 14, ease.out);
        // New column shifts up when Sana leaves; Interested shifts down when she arrives and back up when she leaves.
        const shift = c === 0 ? -m1 : c === 1 ? m1 - m2 : m2;
        return (
          <div key={n} style={{position: 'absolute', left: colX(c), top: slotY(s + shift) + (1 - p) * 40, opacity: p}}>
            <CardBox name={n} item={it} amt={a} />
          </div>
        );
      })}
      <div style={{position: 'absolute', left: hx, top: hy + (1 - sanaIn) * 40, opacity: sanaIn, transform: `rotate(${lift * 3}deg) scale(${1 + lift * 0.05})`, zIndex: 5}}>
        <CardBox name={BUYER.name} item="5 kurtis · wedding" amt="₹7,450" gold paid={paid} lift={lift} />
      </div>
      {/* sparkle burst on paid */}
      {f >= 122 &&
        Array.from({length: 14}).map((_, i) => {
          const p = clamp01((f - 122) / 22);
          const a = (i / 14) * Math.PI * 2;
          const d = ease.out(p) * (110 + (i % 3) * 30);
          return <div key={i} style={{position: 'absolute', left: colX(2) + COLW / 2 + Math.cos(a) * d, top: slotY(0) + 75 + Math.sin(a) * d, width: 10, height: 10, borderRadius: 10, background: [C.gold, C.green, C.lilac][i % 3], opacity: 1 - p, transform: 'translate(-50%,-50%)'}} />;
        })}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1630, textAlign: 'center', fontFamily: FONT.sans, opacity: prog(f, 10, 12)}}>
        <div style={{fontSize: 26, fontWeight: 600, color: C.muted, letterSpacing: 3}}>AAJ KE ORDERS</div>
        <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 104, color: C.text, letterSpacing: -3}}>₹{rev.toLocaleString('en-IN')}</div>
      </div>
      <Top top={200}>
        <div style={{textAlign: 'left'}}>
          <Line text="Asli buyers seedha *aap tak.*" f={f} at={4} size={70} align="left" />
          <Line text="Lead se order tak, ek board pe." f={f} at={40} size={52} color={C.muted} align="left" />
        </div>
      </Top>
    </AbsoluteFill>
  );
};

// 9 ─ Calm: Riya with her chai; the numbers float around her.
export const Calm: React.FC<{f: number}> = ({f}) => {
  const cam = camAt(f, [
    [0, {x: 540, y: 1040, z: 1.02}],
    [SCENES.calm.dur, {x: 540, y: 1080, z: 1.1}],
  ]);
  const stats: [number, number, number, string, number][] = [
    [70, 700, 20, 'AI replies today', 248],
    [700, 820, 34, 'Hot leads', 12],
    [70, 1010, 48, 'Pending chats', 0],
  ];
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <World cam={cam}>
        <Boutique f={f} layer="back" warm={1.3} />
        <Person kind="riya" id="rc" f={f} x={540} y={1580} s={1.1} held="mug" holdSide={-1} armR={[-12, -118]} armL={[8, 4]} expr="smile" look={0.3} tilt={3} />
        <Boutique f={f} layer="front" />
      </World>
      {stats.map(([x, y, at, label, val], i) => {
        const p = prog(f, at, 18, ease.out);
        const n = Math.round(mix(prog(f, at, 40, ease.soft), val === 0 ? 37 : 0, val));
        return (
          <div key={label} style={{position: 'absolute', left: x, top: y + Math.sin(f / 26 + i * 2) * 10 + (1 - p) * 40, width: 300, padding: '22px 26px', borderRadius: 28, background: 'rgba(255,255,255,0.72)', backdropFilter: 'blur(14px)', boxShadow: '0 24px 60px rgba(40,20,10,0.16)', opacity: p, filter: `blur(${(1 - p) * 8}px)`, fontFamily: FONT.sans}}>
            <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 70, color: val === 0 ? C.green : BRAND.violet, lineHeight: 1}}>{n}</div>
            <div style={{fontSize: 24, fontWeight: 600, color: '#5C5868', marginTop: 6}}>{label}</div>
          </div>
        );
      })}
      <Top top={200}>
        <Line text="Riya ab sirf" f={f} at={6} size={76} />
        <Line text="*orders* dekhti hai." f={f} at={26} size={96} accent={C.teal} />
      </Top>
    </AbsoluteFill>
  );
};

// 10 ─ The line to remember.
export const Payoff: React.FC<{f: number}> = ({f}) => {
  const u = prog(f, 44, 26, ease.inOut);
  return (
    <AbsoluteFill style={{background: C.paper}}>
      {Array.from({length: 12}).map((_, i) => (
        <div key={i} style={{position: 'absolute', left: rand(i * 2.7) * 980, top: 200 + rand(i * 5.1) * 1500 - f * (0.4 + rand(i) * 0.8), opacity: 0.12, filter: 'blur(3px)'}}>
          <Bubble text={FAQS[i % FAQS.length]} size={26} />
        </div>
      ))}
      <div style={{position: 'absolute', left: 60, right: 60, top: 700}}>
        <Line text="Sawaal *AI* sambhale." f={f} at={4} size={92} stagger={3} />
        <div style={{height: 20}} />
        <Line text="*Sales* aap." f={f} at={28} size={150} stagger={4} accent={BRAND.purple} />
      </div>
      <div style={{position: 'absolute', left: 540 - mix(u, 0, 220), width: mix(u, 0, 440), top: 1110, height: 5, borderRadius: 5, background: BRAND.purple}} />
    </AbsoluteFill>
  );
};

// 11 ─ End card.
export const End: React.FC<{f: number}> = ({f}) => {
  const logo = prog(f, 0, 22, ease.out);
  const sweep = prog(f, 10, 26, ease.inOut);
  const cta = prog(f, 44, 14);
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 38%, #2A2150, ${C.ink} 65%)`, alignItems: 'center', fontFamily: FONT.sans}}>
      <div style={{position: 'absolute', top: 470, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{position: 'relative', width: 200, height: 200, borderRadius: 46, overflow: 'hidden', transform: `scale(${0.86 + logo * 0.14})`, opacity: logo, boxShadow: '0 30px 80px rgba(124,58,237,0.35)'}}>
          <Img src={staticFile(BRAND.logo)} style={{width: 200, height: 200}} />
          <div style={{position: 'absolute', top: -40, bottom: -40, width: 70, left: mix(sweep, -120, 260), background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)', transform: 'rotate(18deg)'}} />
        </div>
        <div style={{marginTop: 46, fontFamily: FONT.display, fontWeight: 800, fontSize: 120, letterSpacing: -3, color: '#fff', opacity: prog(f, 12, 16), transform: `translateY(${(1 - prog(f, 12, 16)) * 20}px)`}}>
          Neura <span style={{color: C.lilac}}>Chat</span>
        </div>
        <div style={{marginTop: 16, fontSize: 34, color: '#B9B2D8', fontWeight: 500, letterSpacing: 1, opacity: prog(f, 24, 14)}}>AI replies · Auto follow-ups · Built-in CRM</div>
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
