import React from 'react';
import {Easing, random} from 'remotion';
import {abs, BACK, Chars, ChatGlyph, Cursor, E, ease, EXPO, gradText, lerp, LIMEGRAD, Logo, MONO, path, SANS, START, T, Tag, win} from '../kit';

const Glass: React.FC<{style?: React.CSSProperties; children?: React.ReactNode; glow?: number}> = ({style, children, glow = 0}) => (
  <div
    style={{
      borderRadius: 32,
      background: 'linear-gradient(160deg, rgba(255,255,255,0.07), rgba(255,255,255,0.02))',
      border: `1.5px solid rgba(${glow > 0 ? '194,255,61' : '255,255,255'},${0.12 + glow * 0.5})`,
      boxShadow: `0 30px 60px rgba(0,0,0,0.5), 0 0 ${60 * glow}px rgba(194,255,61,${0.35 * glow}), inset 0 1px 0 rgba(255,255,255,0.1)`,
      ...style,
    }}
  >
    {children}
  </div>
);

// ---------------------------------------------------------------- architecture
export const Arch: React.FC<{t: number}> = ({t}) => {
  const s = START.auto;
  const nodes = [
    {at: E('arch1'), y: 520, title: 'Customer', sub: 'WhatsApp pe message karta hai', icon: <PhoneIcon />},
    {at: E('arch2'), y: 790, title: 'WhatsApp Cloud API', sub: 'Official business messaging', icon: <ChatGlyph size={74} />},
    {at: E('arch3'), y: 1060, title: 'NeuraChat', sub: 'Aapka sales flow, 24/7 chalu', icon: <Logo size={96} />, hero: true},
  ];
  const chips = ['Product', 'Name', 'Location', 'Payment', 'Confirm'];
  return (
    <>
      <div style={abs(80, 210)}>
        <Tag t={t - s}>AUTOPILOT</Tag>
        <div style={{height: 22}} />
        <Chars t={t} at={s + 0.05} text="Yeh sab hota hai" size={84} />
        <Chars t={t} at={s + 0.35} text="automatically." size={84} grad />
      </div>
      {/* rotating 24/7 ring behind the hero node */}
      <div style={abs(540 - 330, 1150 - 330, {width: 660, height: 660, opacity: ease(t, E('arch3'), E('arch3') + 0.8)})}>
        <svg width={660} height={660} style={{transform: `rotate(${t * 18}deg)`}}>
          <circle cx={330} cy={330} r={300} fill="none" stroke="rgba(194,255,61,0.18)" strokeWidth={2} strokeDasharray="4 14" />
          <circle cx={330} cy={330} r={260} fill="none" stroke="rgba(194,255,61,0.10)" strokeWidth={1.5} />
        </svg>
        <div style={abs(330 - 300 * Math.cos(t * 0.9) - 50, 330 - 300 * Math.sin(t * 0.9) - 24, {padding: '8px 18px', borderRadius: 20, background: T.lime, color: '#0B0F0C', fontFamily: MONO, fontWeight: 700, fontSize: 24})}>24/7</div>
      </div>
      {/* connectors with travelling pulses */}
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        {[0, 1].map((i) => {
          const y0 = nodes[i].y + 170;
          const y1 = nodes[i + 1].y;
          const k = ease(t, nodes[i + 1].at - 0.3, nodes[i + 1].at);
          return (
            <g key={i}>
              <line x1={540} x2={540} y1={y0} y2={lerp(y0, y1, k)} stroke="rgba(194,255,61,0.5)" strokeWidth={3} strokeDasharray="6 8" />
              {k >= 1
                ? [0, 0.5].map((o) => {
                    const u = (t * 1.2 + o) % 1;
                    return <circle key={o} cx={540} cy={lerp(y0, y1, u)} r={7} fill={T.lime} style={{filter: `drop-shadow(0 0 8px ${T.lime})`}} />;
                  })
                : null}
            </g>
          );
        })}
      </svg>
      {nodes.map((n) => {
        const k = ease(t, n.at, n.at + 0.6, BACK);
        const glow = n.hero ? ease(t, n.at, n.at + 0.6) * (0.7 + 0.3 * Math.sin(t * 4)) : 0;
        return (
          <Glass key={n.title} glow={glow} style={abs(170, n.y, {width: 740, height: 170, opacity: ease(t, n.at, n.at + 0.3), transform: `scale(${lerp(0.7, 1, k)})`, display: 'flex', alignItems: 'center', gap: 30, padding: '0 40px', boxSizing: 'border-box', background: n.hero ? 'linear-gradient(160deg, rgba(194,255,61,0.12), rgba(19,168,78,0.06))' : undefined})}>
            <div style={{width: 110, display: 'flex', justifyContent: 'center'}}>{n.icon}</div>
            <div>
              <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 42, color: T.ink, letterSpacing: -1}}>{n.title}</div>
              <div style={{fontFamily: SANS, fontSize: 26, color: T.sub, marginTop: 4}}>{n.sub}</div>
            </div>
          </Glass>
        );
      })}
      {/* chips flowing out of the hero node */}
      <div style={abs(0, 1300, {width: 1080, display: 'flex', justifyContent: 'center', gap: 14})}>
        {chips.map((c, i) => {
          const a = E('arch3') + 0.5 + i * 0.16;
          const k = ease(t, a, a + 0.5, BACK);
          return (
            <div key={c} style={{opacity: ease(t, a, a + 0.2), transform: `translateY(${(1 - k) * -60}px) scale(${lerp(0.6, 1, k)})`, padding: '12px 22px', borderRadius: 999, border: '1.5px solid rgba(194,255,61,0.45)', background: 'rgba(194,255,61,0.08)', fontFamily: SANS, fontWeight: 700, fontSize: 26, color: T.lime, whiteSpace: 'nowrap'}}>
              {c}
            </div>
          );
        })}
      </div>
    </>
  );
};
const PhoneIcon = () => (
  <svg width={64} height={92} viewBox="0 0 64 92">
    <rect x={3} y={3} width={58} height={86} rx={12} fill="none" stroke={T.ink} strokeWidth={5} />
    <rect x={22} y={10} width={20} height={5} rx={2.5} fill={T.ink} />
    <rect x={12} y={28} width={30} height={12} rx={6} fill={T.wa} />
    <rect x={22} y={46} width={30} height={12} rx={6} fill="#3A4A42" />
  </svg>
);

// ---------------------------------------------------------------- how-to intro (browser login)
export const How: React.FC<{t: number}> = ({t}) => {
  const s = START.how;
  const url = 'neurachat.in';
  const ty = E('typeUrl');
  const shown = Math.floor(Math.max(0, Math.min(1, (t - ty) / 0.9)) * url.length);
  const win_ = ease(t, E('browser'), E('browser') + 0.8, EXPO);
  const login = E('login');
  const [cx, cy] = path(t, [
    [login - 1.0, 980, 1600],
    [login - 0.1, 560, 1300],
    [login + 1, 640, 1400],
  ]);
  return (
    <>
      <div style={abs(80, 220)}>
        <Tag t={t - s}>MINUTES MEIN BANAO</Tag>
        <div style={{height: 22}} />
        <Chars t={t} at={s + 0.05} text="Ab dekho, ise" size={96} />
        <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
          <Chars t={t} at={s + 0.3} text="kaise banate hain" size={96} />
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 10, opacity: ease(t, s + 0.6, s + 1.1), transform: `translateX(${(1 - ease(t, s + 0.6, s + 1.2, EXPO)) * -60}px)`}}>
          <Logo size={120} />
          <span style={{fontFamily: SANS, fontWeight: 900, fontSize: 104, letterSpacing: -4, ...gradText()}}>NeuraChat</span>
        </div>
      </div>
      <div style={abs(70, lerp(1900, 820, win_), {width: 940, height: 640, borderRadius: 28, overflow: 'hidden', background: '#0E1311', border: '1.5px solid rgba(255,255,255,0.12)', boxShadow: '0 40px 100px rgba(0,0,0,0.6)', transform: `perspective(2000px) rotateX(${(1 - win_) * 20}deg)`})}>
        <div style={{height: 70, background: '#151B18', display: 'flex', alignItems: 'center', gap: 12, padding: '0 24px'}}>
          {['#F26B5E', '#F5BF4F', '#5FC454'].map((c) => (
            <div key={c} style={{width: 16, height: 16, borderRadius: 8, background: c}} />
          ))}
          <div style={{marginLeft: 20, flex: 1, height: 44, borderRadius: 22, background: '#0B0F0C', display: 'flex', alignItems: 'center', gap: 10, paddingLeft: 22, fontFamily: MONO, fontSize: 24, color: T.ink}}>
            <span style={{color: T.green}}>●</span>
            {url.slice(0, shown)}
            <span style={{width: 2, height: 26, background: T.lime, opacity: t < ty + 1.2 && Math.floor(t * 3) % 2 ? 1 : 0}} />
          </div>
        </div>
        <div style={{position: 'relative', height: 570, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(60% 70% at 50% 40%, rgba(194,255,61,0.10), transparent)'}}>
          <div style={{width: 480, padding: 40, borderRadius: 24, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', opacity: ease(t, ty + 0.9, ty + 1.3), transform: `translateY(${(1 - ease(t, ty + 0.9, ty + 1.4, EXPO)) * 30}px)`}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
              <Logo size={60} />
              <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 32, color: T.ink}}>Welcome back</span>
            </div>
            {['you@business.com', '••••••••••'].map((p) => (
              <div key={p} style={{marginTop: 20, height: 60, borderRadius: 14, background: '#0B0F0C', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', paddingLeft: 20, fontFamily: SANS, fontSize: 22, color: T.sub}}>{p}</div>
            ))}
            <div style={{marginTop: 24, height: 66, borderRadius: 16, background: t > login ? T.limeDeep : T.lime, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 26, color: '#0B0F0C', transform: `scale(${t > login && t < login + 0.2 ? 0.96 : 1})`}}>Log in →</div>
          </div>
        </div>
      </div>
      {win(t, login - 1, login + 1, 0.25, 0.3) > 0 ? <Cursor x={cx} y={cy} t={t} clicks={[login]} o={win(t, login - 1, login + 1, 0.25, 0.3)} scale={1.2} /> : null}
    </>
  );
};

// ---------------------------------------------------------------- no-code
export const NoCode: React.FC<{t: number}> = ({t}) => {
  const strike = (a: number) => ease(t, a + 0.35, a + 0.7, EXPO);
  const Line: React.FC<{at: number; text: string}> = ({at, text}) => (
    <div style={{position: 'relative', display: 'inline-block', transform: `scale(${lerp(1.6, 1, ease(t, at, at + 0.4, EXPO))})`, opacity: ease(t, at, at + 0.15), transformOrigin: '0% 50%'}}>
      <span style={{fontFamily: SANS, fontWeight: 900, fontSize: 104, letterSpacing: -4, color: T.ink}}>{text}</span>
      <div style={abs(-6, 62, {height: 10, width: `${strike(at) * 104}%`, borderRadius: 5, background: '#FF5C4D', boxShadow: '0 0 20px rgba(255,92,77,0.7)'})} />
    </div>
  );
  // drag demo
  const d = E('drop3');
  const [gx, gy] = path(t, [
    [d - 1.2, 190, 1260],
    [d, 640, 1260],
  ]);
  const dropped = t >= d;
  const pop = ease(t, d, d + 0.4, BACK);
  return (
    <>
      <div style={abs(80, 300)}>
        <Line at={E('nc1')} text="Na coding." />
        <div style={{height: 30}} />
        <Line at={E('nc2')} text="Na manual" />
        <div style={{opacity: ease(t, E('nc2') + 0.1, E('nc2') + 0.3), fontFamily: SANS, fontWeight: 900, fontSize: 104, letterSpacing: -4, color: T.ink, position: 'relative', display: 'inline-block', marginTop: 4}}>
          follow-ups.
          <div style={abs(-6, 62, {height: 10, width: `${ease(t, E('nc2') + 0.5, E('nc2') + 0.85, EXPO) * 104}%`, borderRadius: 5, background: '#FF5C4D', boxShadow: '0 0 20px rgba(255,92,77,0.7)'})} />
        </div>
        <div style={{height: 60}} />
        <Chars t={t} at={E('nc3')} text={'Bas drag, drop'} size={112} />
        <Chars t={t} at={E('nc3') + 0.3} text={'& automate.'} size={112} grad />
      </div>
      {/* mini drag-and-drop */}
      <div style={{opacity: ease(t, E('nc3') + 0.2, E('nc3') + 0.6)}}>
        <div style={abs(80, 1190, {width: 220, padding: 20, borderRadius: 22, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', fontFamily: SANS, fontSize: 24, color: T.sub})}>
          {['Message', 'Payment', 'Location'].map((b, i) => (
            <div key={b} style={{padding: '12px 16px', borderRadius: 12, marginTop: i ? 10 : 0, background: i === 1 ? 'rgba(194,255,61,0.1)' : 'transparent', color: i === 1 ? T.lime : T.sub, fontWeight: 600}}>{b}</div>
          ))}
        </div>
        <div style={abs(520, 1210, {width: 420, height: 130, borderRadius: 22, border: `2.5px dashed rgba(194,255,61,${dropped ? 0 : 0.5})`, boxSizing: 'border-box'})} />
        <div
          style={abs(dropped ? 520 : gx - 100, dropped ? 1210 : gy - 40, {
            width: dropped ? 420 : 280,
            height: dropped ? 130 : 84,
            borderRadius: 22,
            background: dropped ? 'linear-gradient(160deg, rgba(194,255,61,0.18), rgba(19,168,78,0.08))' : 'rgba(194,255,61,0.2)',
            border: `2px solid ${T.lime}`,
            boxShadow: `0 20px 40px rgba(0,0,0,0.5), 0 0 ${dropped ? 40 * (1 - pop * 0.5) : 20}px rgba(194,255,61,0.5)`,
            transform: `scale(${dropped ? lerp(1.12, 1, pop) : 1.04}) rotate(${dropped ? 0 : -3}deg)`,
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            padding: '0 26px',
            boxSizing: 'border-box',
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: 30,
            color: T.ink,
            opacity: ease(t, d - 1.3, d - 1.1),
          })}
        >
          <span style={{width: 48, height: 48, borderRadius: 12, background: T.lime, color: '#0B0F0C', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 28}}>₹</span>
          Payment
          {dropped ? <span style={{marginLeft: 'auto', fontSize: 22, color: T.lime, opacity: pop}}>✓ Jud gaya</span> : null}
        </div>
        {t < d + 0.5 ? <Cursor x={dropped ? 760 : gx + 60} y={dropped ? 1290 : gy + 10} t={t} clicks={[d - 1.2]} o={win(t, d - 1.3, d + 0.5, 0.2, 0.3)} scale={1.1} /> : null}
      </div>
    </>
  );
};

// ---------------------------------------------------------------- end card
export const End: React.FC<{t: number}> = ({t}) => {
  const s = START.end;
  const hit = E('endHit');
  const lk = ease(t, hit - 0.1, hit + 0.6, BACK);
  const sweep = ((t - hit) % 3) / 1.2;
  return (
    <>
      {/* burst */}
      {Array.from({length: 26}, (_, i) => {
        const a = (i / 26) * Math.PI * 2 + random(`a${i}`) * 0.2;
        const k = ease(t, hit, hit + 1.4, EXPO);
        const r = 120 + k * (260 + random(`r${i}`) * 220);
        return <div key={i} style={abs(540 + Math.cos(a) * r - 4, 440 + Math.sin(a) * r - 4, {width: 8, height: 8, borderRadius: 4, background: i % 3 ? T.lime : T.wa, opacity: (1 - k) * (t > hit ? 1 : 0), boxShadow: `0 0 12px ${T.lime}`})} />;
      })}
      <div style={abs(540 - 210, 440 - 160, {width: 420, height: 320, transform: `scale(${lk})`, opacity: ease(t, hit - 0.1, hit + 0.2), filter: 'drop-shadow(0 0 50px rgba(194,255,61,0.45))', overflow: 'hidden'})}>
        <Logo size={420} />
        {sweep > 0 && sweep < 1 ? <div style={abs(-200 + sweep * 800, -60, {width: 90, height: 440, transform: 'rotate(20deg)', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.6), transparent)', mixBlendMode: 'overlay'})} /> : null}
      </div>
      <div style={abs(0, 700, {width: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center'})}>
        <Chars t={t} at={s + 0.45} text="Apni WhatsApp sales" size={90} align="center" />
        <Chars t={t} at={s + 0.7} text="automate karo." size={90} grad align="center" />
        <div style={{marginTop: 34, fontFamily: SANS, fontSize: 36, color: T.sub, opacity: ease(t, s + 1.2, s + 1.7)}}>Pehle message se payment confirmation tak.</div>
        <div style={{marginTop: 40, display: 'flex', gap: 16, opacity: ease(t, s + 1.5, s + 2.0)}}>
          {['No coding', 'No manual follow-ups', 'Minutes mein live'].map((c) => (
            <div key={c} style={{padding: '12px 22px', borderRadius: 999, border: '1.5px solid rgba(255,255,255,0.16)', fontFamily: SANS, fontWeight: 600, fontSize: 25, color: T.ink, whiteSpace: 'nowrap'}}>
              <span style={{color: T.lime}}>✓ </span>
              {c}
            </div>
          ))}
        </div>
        <div style={{marginTop: 80, position: 'relative', overflow: 'hidden', borderRadius: 999, padding: '32px 64px', background: LIMEGRAD, fontFamily: SANS, fontWeight: 900, fontSize: 44, color: '#0B0F0C', letterSpacing: -1, boxShadow: '0 20px 60px rgba(194,255,61,0.35)', opacity: ease(t, s + 1.9, s + 2.3), transform: `scale(${lerp(0.8, 1, ease(t, s + 1.9, s + 2.5, BACK)) * (1 + 0.02 * Math.sin(t * 5))})`}}>
          Shuru karo · neurachat.in →
          <div style={abs(-200 + (((t - s) * 0.8) % 1.4) * 1000, -20, {width: 80, height: 160, transform: 'rotate(20deg)', background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.7), transparent)'})} />
        </div>
      </div>
    </>
  );
};
export const _e = Easing;
