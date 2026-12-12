import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Easing, Img, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {end, intro, prompt, S, steps, theme as T, title} from './content';
import voTiming from './vo.json';

export const FPS = 30;
export const DURATION = Math.round(voTiming.total * FPS);

// ---------------- fonts ----------------
const SANS = 'Inter, sans-serif';
const MONO = '"Geist Mono", monospace';
let fontsReady = false;
const fontPromise =
  typeof document === 'undefined'
    ? Promise.resolve()
    : Promise.all(
        [
          new FontFace('Geist Mono', `url(${staticFile('fonts/GeistMono.ttf')})`, {weight: '100 900'}),
          new FontFace('Inter', `url(${staticFile('fonts/Inter.ttf')})`, {weight: '100 900'}),
        ].map((f) => f.load().then((ff) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(ff))),
      ).then(() => {
        fontsReady = true;
      });
const useFonts = () => {
  const [ready, setReady] = useState(fontsReady);
  const [handle] = useState(() => (fontsReady ? null : delayRender('fonts')));
  useEffect(() => {
    fontPromise.then(() => {
      setReady(true);
      if (handle !== null) continueRender(handle);
    });
  }, [handle]);
  return ready;
};
let measureCtx: CanvasRenderingContext2D | null = null;
const textW = (text: string, size: number, weight = 800, tracking = -0.035) => {
  if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d');
  measureCtx!.font = `${weight} ${size}px Inter`;
  return measureCtx!.measureText(text).width + tracking * size * text.length;
};
const fit = (lines: string[], size: number, maxW: number, weight = 800) => Math.min(size, ...lines.map((l) => (size * maxW) / textW(l, size, weight)));

// ---------------- helpers ----------------
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = (t: number, a: number, b: number, e = Easing.inOut(Easing.cubic)) => interpolate(t, [a, b], [0, 1], {...clamp, easing: e});
const pop = (t: number, a: number, d = 0.45) => ease(t, a, a + d, Easing.out(Easing.back(1.7)));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
type Key = [number, number, number];
/** piecewise eased path through [time, x, y] keys */
const path = (t: number, keys: Key[]) => {
  if (t <= keys[0][0]) return {x: keys[0][1], y: keys[0][2]};
  for (let i = 1; i < keys.length; i++) {
    const [t1, x1, y1] = keys[i];
    const [t0, x0, y0] = keys[i - 1];
    if (t <= t1) {
      const k = ease(t, t0, t1);
      return {x: lerp(x0, x1, k), y: lerp(y0, y1, k)};
    }
  }
  const l = keys[keys.length - 1];
  return {x: l[1], y: l[2]};
};
const typed = (s: string, t: number, a: number, cps: number) => s.slice(0, Math.max(0, Math.min(s.length, Math.floor((t - a) * cps))));

// ---------------- brand bits ----------------
const RAYS = [40, 33, 42, 35, 39, 32, 41, 34, 38, 33, 42, 36];
/** generic warm sunburst mark used to stand for Claude */
const Burst: React.FC<{size: number; color?: string}> = ({size, color = '#fff'}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100">
    {RAYS.map((L, i) => (
      <path key={i} d={`M -3.4 -5 L 3.4 -5 L 1.7 ${-L} Q 0 ${-L - 2.6} -1.7 ${-L} Z`} transform={`rotate(${(i / RAYS.length) * 360 + (i % 2 ? 6 : 0)})`} fill={color} />
    ))}
    <circle r="8" fill={color} />
  </svg>
);
const ClaudeTile: React.FC<{size: number; style?: React.CSSProperties}> = ({size, style}) => (
  <div style={{width: size, height: size, borderRadius: size * 0.24, background: T.claude, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: `0 ${size * 0.08}px ${size * 0.3}px rgba(217,119,87,0.35)`, ...style}}>
    <Burst size={size * 0.72} />
  </div>
);
const NXTile: React.FC<{size: number; style?: React.CSSProperties; glow?: boolean}> = ({size, style, glow}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: size * 0.24,
      background: 'linear-gradient(160deg,#141a15,#050605)',
      border: `${Math.max(1, size * 0.012)}px solid rgba(194,255,61,0.35)`,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: glow ? `0 0 ${size * 0.5}px rgba(194,255,61,0.35)` : `0 ${size * 0.08}px ${size * 0.3}px rgba(0,0,0,0.25)`,
      ...style,
    }}
  >
    <Img src={staticFile('brand/nx.png')} style={{width: size * 0.78, height: size * 0.78, objectFit: 'contain'}} />
  </div>
);
const Wordmark: React.FC<{size: number; dark?: boolean}> = ({size, dark}) => (
  <span style={{fontFamily: SANS, fontWeight: 800, fontSize: size, letterSpacing: -size * 0.03, color: dark ? '#F4F7F1' : T.ink}}>
    Neura <span style={{color: dark ? T.lime : T.green}}>Chat</span>
  </span>
);
/** animated dotted link between two tiles */
const DotLink: React.FC<{w: number; t: number; show: number; color: string}> = ({w, t, show, color}) => {
  const n = Math.floor(w / 18);
  return (
    <div style={{position: 'relative', width: w, height: 12}}>
      {Array.from({length: n}, (_, i) => {
        const u = i / (n - 1);
        const vis = u <= show ? 1 : 0;
        const pulse = 0.35 + 0.65 * Math.max(0, Math.cos((u * 2 - ((t * 0.9) % 1) * 2) * Math.PI * 1.5)) ** 6;
        return <div key={i} style={{position: 'absolute', left: u * (w - 8), top: 2, width: 8, height: 8, borderRadius: 4, background: color, opacity: vis * pulse}} />;
      })}
    </div>
  );
};

// ---------------- backgrounds ----------------
const DotWave: React.FC<{t: number; opacity: number}> = ({t, opacity}) => {
  const dots: React.ReactNode[] = [];
  for (let r = 0; r < 16; r++) {
    const z = r / 15;
    const y0 = 1330 + Math.pow(z, 1.5) * 600;
    const amp = 0.35 + 0.65 * z;
    for (let c = 0; c < 46; c++) {
      const u = c / 45 - 0.5;
      const x = 540 + u * 1080 * (0.7 + 1.3 * z);
      const y = y0 + Math.sin(u * 7 + t * 1.5 + r * 0.45) * 20 * amp + Math.sin(u * 3 - t * 0.8) * 26 * amp;
      const glow = 0.25 + 0.75 * Math.max(0, Math.sin(u * 5 - t * 1.2 + r * 0.3)) ** 2;
      dots.push(<circle key={`${r}-${c}`} cx={x} cy={y} r={1.2 + 2.6 * z} fill={T.lime} opacity={(0.15 + 0.6 * z) * glow} />);
    }
  }
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity}}>
      {dots}
    </svg>
  );
};
const Stars: React.FC<{t: number; opacity: number}> = ({t, opacity}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity}}>
    {Array.from({length: 70}, (_, i) => {
      const cx = random(`sx${i}`) * 1080;
      const cy = random(`sy${i}`) * 1100;
      const tw = 0.3 + 0.7 * Math.abs(Math.sin(t * (0.6 + random(`st${i}`)) + i));
      return <circle key={i} cx={cx} cy={cy} r={1 + random(`sr${i}`) * 1.6} fill="#DDE8D0" opacity={0.35 * tw} />;
    })}
  </svg>
);
const DarkBg: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: `radial-gradient(120% 70% at 50% 35%, ${T.dark2}, ${T.dark})`}}>
    <Stars t={t} opacity={1} />
    <DotWave t={t} opacity={1} />
    <div style={{position: 'absolute', left: 140, top: 240, width: 800, height: 800, borderRadius: 400, background: 'radial-gradient(circle, rgba(194,255,61,0.10), transparent 65%)'}} />
  </AbsoluteFill>
);
const LightBg: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: T.paper, overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: 520 + Math.sin(t * 0.4) * 60, top: -380 + Math.cos(t * 0.3) * 40, width: 1100, height: 1100, borderRadius: 550, background: 'radial-gradient(circle, rgba(194,255,61,0.42), rgba(194,255,61,0) 65%)'}} />
    <div style={{position: 'absolute', left: -520 + Math.cos(t * 0.35) * 50, top: 1050 + Math.sin(t * 0.3) * 60, width: 1200, height: 1200, borderRadius: 600, background: 'radial-gradient(circle, rgba(19,168,78,0.20), rgba(19,168,78,0) 65%)'}} />
    <div style={{position: 'absolute', left: -300, top: -300, width: 900, height: 900, borderRadius: 450, background: 'radial-gradient(circle, rgba(255,214,190,0.45), rgba(255,214,190,0) 65%)'}} />
  </AbsoluteFill>
);

// ---------------- cursor + click ----------------
const Cursor: React.FC<{x: number; y: number; t: number; clicks: number[]; show: number}> = ({x, y, t, clicks, show}) => {
  let press = 0;
  let ring: React.ReactNode = null;
  for (const c of clicks) {
    const d = t - c;
    if (d > -0.08 && d < 0.12) press = 1 - Math.abs(d - 0.02) / 0.1;
    if (d >= 0 && d < 0.5) {
      const k = d / 0.5;
      ring = <div style={{position: 'absolute', left: x - 30 - 30 * k, top: y - 30 - 30 * k, width: 60 + 60 * k, height: 60 + 60 * k, borderRadius: '50%', border: `4px solid ${T.green}`, opacity: 1 - k}} />;
    }
  }
  return (
    <>
      {ring}
      <svg width={52} height={60} viewBox="0 0 26 30" style={{position: 'absolute', left: x - 6, top: y - 4, opacity: show, transform: `scale(${1 - 0.15 * Math.max(0, press)})`, transformOrigin: '6px 4px', filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.3))'}}>
        <path d="M3 2 L3 24 L9 18.5 L13 27 L17 25.2 L13 17 L21 17 Z" fill="#111" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    </>
  );
};

// ---------------- scene: intro (dark) ----------------
const Intro: React.FC<{t: number}> = ({t}) => {
  if (t > S.flash + 0.2) return null;
  const push = 1 + ease(t, 0, S.flash, Easing.linear) * 0.05 + ease(t, S.flash - 0.35, S.flash + 0.15, Easing.in(Easing.cubic)) * 0.5;
  const a = pop(t, 0.2);
  const b = pop(t, 0.45);
  const link = ease(t, 0.7, 1.3);
  const heads = intro.head;
  const hs = fit(heads, 118, 940);
  return (
    <AbsoluteFill>
      <DarkBg t={t} />
      <AbsoluteFill style={{transform: `scale(${push})`, transformOrigin: '540px 760px'}}>
        <div style={{position: 'absolute', top: 430, left: 0, width: 1080, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 34}}>
          <NXTile size={200} glow style={{transform: `scale(${a})`, opacity: Math.min(1, a)}} />
          <DotLink w={230} t={t} show={link} color={T.lime} />
          <ClaudeTile size={200} style={{transform: `scale(${b})`, opacity: Math.min(1, b)}} />
        </div>
        <div style={{position: 'absolute', top: 760, left: 0, width: 1080, textAlign: 'center'}}>
          {heads.map((l, i) => {
            const k = ease(t, 1.0 + i * 0.28, 1.6 + i * 0.28, Easing.out(Easing.cubic));
            const parts = i === 0 ? [{s: 'Neura Chat', c: T.lime}, {s: ',', c: '#F4F7F1'}] : i === 1 ? [{s: 'ab ', c: '#F4F7F1'}, {s: 'Claude', c: T.claude}] : [{s: l, c: '#F4F7F1'}];
            return (
              <div key={i} style={{fontFamily: SANS, fontWeight: 800, fontSize: hs, lineHeight: 1.08, letterSpacing: -hs * 0.035, opacity: k, transform: `translateY(${(1 - k) * 60}px)`, filter: `blur(${(1 - k) * 12}px)`}}>
                {parts.map((p, j) => (
                  <span key={j} style={{color: p.c}}>
                    {p.s}
                  </span>
                ))}
              </div>
            );
          })}
        </div>
        <div style={{position: 'absolute', top: 1180, left: 90, width: 900, textAlign: 'center', fontFamily: SANS, fontWeight: 500, fontSize: 40, lineHeight: 1.35, color: '#AEB6AF', opacity: ease(t, 2.3, 2.9), transform: `translateY(${(1 - ease(t, 2.3, 2.9)) * 24}px)`}}>
          {intro.sub.split(' — ').map((l, i) => (
            <div key={i}>{i ? l : `${l} —`}</div>
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------- title scene ----------------
const STEP_T = [S.step1, S.step2, S.step3, S.step4, S.end];
const Progress: React.FC<{t: number}> = ({t}) => {
  if (t < S.step1 - 0.2 || t > S.end) return null;
  const o = ease(t, S.step1 - 0.2, S.step1 + 0.2) * (1 - ease(t, S.end - 0.3, S.end));
  return (
    <div style={{position: 'absolute', left: 96, top: 176, display: 'flex', gap: 14, opacity: o}}>
      {[0, 1, 2, 3].map((i) => {
        const f = ease(t, STEP_T[i], STEP_T[i] + 0.6);
        return (
          <div key={i} style={{width: 96, height: 8, borderRadius: 4, background: 'rgba(11,15,12,0.12)', overflow: 'hidden'}}>
            <div style={{width: `${f * 100}%`, height: '100%', background: T.green, borderRadius: 4}} />
          </div>
        );
      })}
    </div>
  );
};
const Title: React.FC<{t: number}> = ({t}) => {
  if (t < S.title - 0.1 || t > S.step1) return null;
  const lt = t - S.title;
  const out = ease(t, S.step1 - 0.35, S.step1);
  const size = fit(title.lines, 96, 900);
  const bar = ease(lt, 1.4, 2.5);
  return (
    <AbsoluteFill style={{opacity: 1 - out, transform: `translateY(${-out * 60}px)`}}>
      <div style={{position: 'absolute', top: 600, left: 0, width: 1080, display: 'flex', justifyContent: 'center'}}>
        <div style={{transform: `scale(${pop(lt, 0.15)})`, padding: '14px 30px', borderRadius: 40, background: '#fff', border: `2px solid ${T.line}`, fontFamily: MONO, fontSize: 26, letterSpacing: 4, color: T.greenDark, display: 'flex', alignItems: 'center', gap: 14, boxShadow: '0 8px 24px rgba(0,0,0,0.06)'}}>
          <div style={{width: 14, height: 14, borderRadius: 7, background: T.wa}} />
          {title.tag}
        </div>
      </div>
      <div style={{position: 'absolute', top: 730, left: 0, width: 1080, textAlign: 'center'}}>
        {[...title.lines, title.em].map((l, i) => {
          const k = ease(lt, 0.3 + i * 0.16, 0.85 + i * 0.16, Easing.out(Easing.cubic));
          return (
            <div key={i} style={{fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.1, letterSpacing: -size * 0.035, color: i === 2 ? T.green : T.ink, opacity: k, transform: `translateY(${(1 - k) * 50}px)`, filter: `blur(${(1 - k) * 10}px)`}}>
              {l}
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', top: 1140, left: 240, width: 600, height: 40}}>
        <div style={{position: 'absolute', top: 18, left: 20, width: 560, height: 4, background: 'rgba(11,15,12,0.1)', borderRadius: 2}} />
        <div style={{position: 'absolute', top: 18, left: 20, width: 560 * bar, height: 4, background: T.green, borderRadius: 2}} />
        {[0, 1, 2, 3].map((i) => {
          const on = bar >= i / 3 - 0.001;
          const s = pop(lt, 1.4 + i * 0.36, 0.35);
          return (
            <div key={i} style={{position: 'absolute', left: (i * 560) / 3, top: 0, width: 40, height: 40, borderRadius: 20, background: on ? T.green : '#fff', border: `3px solid ${on ? T.green : T.line}`, transform: `scale(${0.6 + 0.4 * Math.min(1.2, s)})`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 18, color: on ? '#fff' : T.sub}}>
              {i + 1}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------------- step text ----------------
const CHIP_AT = [
  [0.25, 0.55, 0.85, 1.7],
  [0.3, 1.55, 2.85],
  [1.3, 2.2],
  [0.95, 1.55, 2.05],
];
const StepText: React.FC<{t: number; i: number}> = ({t, i}) => {
  const s = STEP_T[i];
  const e = STEP_T[i + 1];
  if (t < s - 0.05 || t > e) return null;
  const lt = t - s;
  const out = ease(t, e - 0.3, e);
  const st = steps[i];
  const size = fit(st.title, 84, 880);
  const nk = ease(lt, 0, 0.55, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{opacity: 1 - out, transform: `translateY(${-out * 50}px)`}}>
      <div style={{position: 'absolute', left: 84, top: 206, height: 200, overflow: 'hidden'}}>
        <div style={{fontFamily: SANS, fontWeight: 200, fontSize: 200, lineHeight: 1, letterSpacing: -10, color: T.green, transform: `translateY(${(1 - nk) * 210}px)`}}>{st.n}</div>
      </div>
      <div style={{position: 'absolute', left: 96, top: 420}}>
        {st.title.map((l, k) => {
          const a = ease(lt, 0.12 + k * 0.1, 0.62 + k * 0.1, Easing.out(Easing.cubic));
          return (
            <div key={k} style={{fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.06, letterSpacing: -size * 0.035, color: T.ink, opacity: a, transform: `translateY(${(1 - a) * 40}px)`, filter: `blur(${(1 - a) * 10}px)`}}>
              {l}
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 96, top: 628, width: 900, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12}}>
        {st.chips.map((c, k) => {
          const p = pop(lt, 0.35 + k * 0.08, 0.35);
          const on = lt >= CHIP_AT[i][k];
          const flash = ease(lt, CHIP_AT[i][k], CHIP_AT[i][k] + 0.2, Easing.out(Easing.quad));
          return (
            <React.Fragment key={k}>
              {k > 0 ? <span style={{fontFamily: SANS, fontSize: 26, color: '#9AA29C', opacity: Math.min(1, p)}}>→</span> : null}
              <div
                style={{
                  padding: '12px 22px',
                  borderRadius: 14,
                  fontFamily: SANS,
                  fontWeight: 600,
                  fontSize: 26,
                  background: on ? T.ink : '#fff',
                  color: on ? '#fff' : T.ink,
                  border: `2px solid ${on ? T.ink : T.line}`,
                  transform: `scale(${Math.max(0, p) * (on ? 1 + 0.08 * Math.sin(flash * Math.PI) : 1)})`,
                  boxShadow: '0 6px 16px rgba(0,0,0,0.05)',
                }}
              >
                {c}
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------------- card wrapper ----------------
const CardWrap: React.FC<{t: number; i: number; w: number; h: number; cy?: number; children: React.ReactNode}> = ({t, i, w, h, cy = 1330, children}) => {
  const s = STEP_T[i];
  const e = STEP_T[i + 1];
  if (t < s - 0.05 || t > e) return null;
  const inn = ease(t, s + 0.05, s + 0.65, Easing.out(Easing.cubic));
  const out = ease(t, e - 0.35, e, Easing.in(Easing.cubic));
  const tx = (1 - inn) * 760 - out * 760;
  const ry = -24 * (1 - inn) - 7 + out * 26 + Math.sin(t * 0.9) * 1.5;
  const rx = 5 + Math.cos(t * 0.8) * 1.2;
  const fy = Math.sin(t * 1.3) * 8;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, perspective: 2200, perspectiveOrigin: `540px ${cy}px`}}>
      <div style={{position: 'absolute', left: 540 - w / 2, top: cy - h / 2 + fy, width: w, height: h, transform: `translateX(${tx}px) rotateY(${ry}deg) rotateX(${rx}deg)`, opacity: Math.min(1, inn * 1.4) * (1 - out)}}>{children}</div>
    </div>
  );
};
const cardBox: React.CSSProperties = {position: 'absolute', inset: 0, background: T.card, borderRadius: 34, boxShadow: '0 40px 90px rgba(20,30,20,0.18), 0 6px 18px rgba(20,30,20,0.08)', border: '1px solid rgba(11,15,12,0.06)', overflow: 'hidden'};
const BlurURL: React.FC<{size: number}> = ({size}) => (
  <span style={{fontFamily: MONO, fontSize: size, color: T.ink, filter: 'blur(9px)', whiteSpace: 'nowrap'}}>https://mcp.neura-chat.app/k/7Hq2xLw9TzP4</span>
);
const abs = (x: number, y: number, extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: x, top: y, ...extra});

// ---------------- card 1: copy link ----------------
const Card1: React.FC<{t: number}> = ({t}) => {
  const lt = t - S.step1;
  const cur = path(lt, [
    [0.5, 980, 680],
    [1.5, 806, 452],
  ]);
  const copied = lt >= 1.7;
  const toast = pop(lt, 1.8, 0.4);
  return (
    <CardWrap t={t} i={0} w={900} h={560} cy={1250}>
      <div style={cardBox}>
        <NXTile size={66} style={abs(44, 34)} />
        <div style={abs(128, 34)}>
          <Wordmark size={36} />
        </div>
        <div style={abs(130, 80, {fontFamily: MONO, fontSize: 15, letterSpacing: 3, color: T.sub})}>BUSINESS INBOX</div>
        <div style={abs(500, 52, {fontFamily: SANS, fontSize: 22, color: T.sub})}>
          Integrations › App Store › <b style={{color: T.ink}}>Claude</b>
        </div>
        <div style={abs(0, 132, {width: 900, height: 2, background: T.line})} />
        <ClaudeTile size={110} style={abs(44, 172)} />
        <div style={abs(178, 170, {fontFamily: SANS, fontWeight: 800, fontSize: 50, letterSpacing: -1.5, color: T.ink, display: 'flex', alignItems: 'center', gap: 16})}>
          Claude
          <span style={{fontSize: 18, fontWeight: 700, letterSpacing: 0, padding: '6px 14px', borderRadius: 10, background: '#FDE8DF', color: '#B4532F'}}>New</span>
        </div>
        <div style={abs(178, 236, {width: 680, fontFamily: SANS, fontSize: 23, lineHeight: 1.4, color: T.sub})}>Claude se chat karke contacts, templates, chatbots aur messages manage karo.</div>
        <div style={abs(44, 352, {fontFamily: MONO, fontSize: 17, letterSpacing: 3, color: T.sub})}>MCP SERVER URL</div>
        <div style={abs(44, 388, {width: 812, height: 100, borderRadius: 18, background: copied ? '#EAF7EE' : '#F2F4EF', border: `2px solid ${copied ? T.green : T.line}`, overflow: 'hidden'})}>
          <div style={abs(28, 32)}>
            <BlurURL size={28} />
          </div>
          <div style={abs(724, 16, {width: 68, height: 68, borderRadius: 14, background: '#fff', border: `2px solid ${T.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center'})}>
            {copied ? (
              <svg width="34" height="34" viewBox="0 0 24 24">
                <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke={T.green} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke={T.ink} strokeWidth="2">
                <rect x="8" y="8" width="12" height="12" rx="2.5" />
                <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
              </svg>
            )}
          </div>
        </div>
      </div>
      <div style={abs(560, -40, {transform: `scale(${toast})`, opacity: Math.min(1, toast * 2), padding: '16px 26px', borderRadius: 18, background: T.ink, color: '#fff', fontFamily: SANS, fontWeight: 700, fontSize: 28, display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 16px 40px rgba(0,0,0,0.3)'})}>
        <div style={{width: 34, height: 34, borderRadius: 17, background: T.wa, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <svg width="22" height="22" viewBox="0 0 24 24">
            <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        Link copied
      </div>
      <Cursor x={cur.x} y={cur.y} t={lt} clicks={[1.7]} show={ease(lt, 0.45, 0.65)} />
    </CardWrap>
  );
};

// ---------------- card 2: add custom connector ----------------
const Skeleton: React.FC<{y: number}> = ({y}) => (
  <div style={abs(260, y, {width: 650, height: 70, display: 'flex', alignItems: 'center', gap: 18})}>
    <div style={{width: 48, height: 48, borderRadius: 12, background: '#ECEAE3'}} />
    <div>
      <div style={{width: 220, height: 14, borderRadius: 7, background: '#E6E3DB', marginBottom: 10}} />
      <div style={{width: 330, height: 12, borderRadius: 6, background: '#F0EEE8'}} />
    </div>
  </div>
);
const Card2: React.FC<{t: number}> = ({t}) => {
  const lt = t - S.step2;
  const cur = path(lt, [
    [0.4, 700, 760],
    [1.0, 846, 120],
    [1.2, 846, 120],
    [1.5, 790, 236],
    [1.9, 790, 236],
    [2.4, 520, 312],
    [2.75, 520, 426],
    [3.0, 520, 426],
    [3.4, 704, 552],
  ]);
  const dd = ease(lt, 1.1, 1.25) * (1 - ease(lt, 1.55, 1.65));
  const dlg = pop(lt, 1.6, 0.4) * (1 - ease(lt, 3.6, 3.8));
  const added = ease(lt, 3.75, 4.05, Easing.out(Easing.cubic));
  const name = typed('Neura Chat', lt, 1.9, 20);
  const pasted = lt >= 2.85;
  const pasteFlash = 1 - ease(lt, 2.85, 3.3);
  const nav = ['General', 'Account', 'Privacy', 'Billing', 'Connectors', 'Capabilities'];
  return (
    <CardWrap t={t} i={1} w={940} h={720} cy={1270}>
      <div style={{...cardBox, background: '#FAF9F5'}}>
        <div style={abs(0, 0, {width: 940, height: 56, background: '#EFEDE6', borderBottom: '1px solid #E2DFD6'})}>
          {['#F26B5E', '#F5BF4F', '#5FC454'].map((c, k) => (
            <div key={k} style={abs(24 + k * 28, 20, {width: 16, height: 16, borderRadius: 8, background: c})} />
          ))}
          <div style={abs(0, 15, {width: 940, textAlign: 'center', fontFamily: SANS, fontSize: 20, fontWeight: 600, color: '#77736A'})}>Claude</div>
        </div>
        {nav.map((n, k) => (
          <div key={n} style={abs(18, 84 + k * 54, {width: 200, padding: '10px 18px', borderRadius: 12, background: n === 'Connectors' ? '#E9E6DD' : 'transparent', fontFamily: SANS, fontSize: 23, fontWeight: n === 'Connectors' ? 700 : 500, color: n === 'Connectors' ? T.ink : '#6E6A61'})}>
            {n}
          </div>
        ))}
        <div style={abs(236, 56, {width: 1, height: 664, background: '#E2DFD6'})} />
        <div style={abs(262, 84, {fontFamily: SANS, fontWeight: 800, fontSize: 36, color: T.ink, letterSpacing: -1})}>Connectors</div>
        <div style={abs(262, 136, {fontFamily: SANS, fontSize: 21, color: '#77736A'})}>Claude ko apne tools se connect karo.</div>
        <div style={abs(790, 92, {width: 112, height: 52, borderRadius: 12, background: T.ink, color: '#fff', fontFamily: SANS, fontWeight: 700, fontSize: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, transform: `scale(${lt > 1.0 && lt < 1.15 ? 0.94 : 1})`})}>Add ▾</div>
        <div style={abs(262, 196, {width: 640, height: 90 * added, overflow: 'hidden', opacity: added})}>
          <div style={{display: 'flex', alignItems: 'center', gap: 18, height: 86, padding: '0 6px', borderRadius: 16, background: '#fff', border: `2px solid ${T.green}`}}>
            <NXTile size={56} />
            <div style={{flex: 1}}>
              <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 25, color: T.ink}}>Neura Chat</div>
              <div style={{fontFamily: SANS, fontSize: 18, color: '#77736A'}}>Custom connector</div>
            </div>
            <div style={{marginRight: 14, padding: '8px 16px', borderRadius: 20, background: '#E3F5E9', color: T.greenDark, fontFamily: SANS, fontWeight: 700, fontSize: 19}}>● Connected</div>
          </div>
        </div>
        {[0, 1, 2, 3].map((k) => (
          <Skeleton key={k} y={210 + k * 92 + added * 96} />
        ))}
        <div style={abs(640, 150, {width: 270, borderRadius: 16, background: '#fff', border: '1px solid #E2DFD6', boxShadow: '0 18px 40px rgba(0,0,0,0.12)', opacity: dd, transform: `translateY(${(1 - dd) * -10}px)`, overflow: 'hidden'})}>
          {['Browse connectors', 'Add custom connector'].map((m, k) => (
            <div key={m} style={{height: 56, display: 'flex', alignItems: 'center', padding: '0 18px', fontFamily: SANS, fontSize: 21, fontWeight: 600, color: T.ink, background: k === 1 && lt > 1.4 ? '#F1EFE9' : '#fff'}}>
              {m}
            </div>
          ))}
        </div>
        {dlg > 0.001 ? (
          <>
            <div style={abs(0, 0, {width: 940, height: 720, background: 'rgba(20,18,14,0.28)', opacity: Math.min(1, dlg)})} />
            <div style={abs(150, 130, {width: 640, height: 470, borderRadius: 24, background: '#fff', boxShadow: '0 30px 70px rgba(0,0,0,0.25)', transform: `scale(${0.85 + 0.15 * dlg})`, opacity: Math.min(1, dlg * 1.5)})}>
              <div style={abs(36, 30, {fontFamily: SANS, fontWeight: 800, fontSize: 30, color: T.ink, letterSpacing: -0.6})}>Add custom connector</div>
              <div style={abs(584, 30, {fontFamily: SANS, fontSize: 28, color: '#9A968D'})}>×</div>
              <div style={abs(36, 104, {fontFamily: SANS, fontWeight: 600, fontSize: 20, color: '#6E6A61'})}>Name</div>
              <div style={abs(36, 140, {width: 568, height: 64, borderRadius: 14, border: `2px solid ${lt > 1.85 && lt < 2.7 ? T.ink : '#E2DFD6'}`, display: 'flex', alignItems: 'center', padding: '0 18px', fontFamily: SANS, fontSize: 24, color: T.ink, boxSizing: 'border-box'})}>
                {name}
                {lt > 1.85 && lt < 2.7 && Math.floor(lt * 3) % 2 === 0 ? <span style={{width: 2, height: 28, background: T.ink, marginLeft: 2}} /> : null}
              </div>
              <div style={abs(36, 222, {fontFamily: SANS, fontWeight: 600, fontSize: 20, color: '#6E6A61'})}>Remote MCP server URL</div>
              <div style={abs(36, 258, {width: 568, height: 64, borderRadius: 14, border: `2px solid ${lt > 2.75 ? T.ink : '#E2DFD6'}`, background: pasted ? `rgba(19,168,78,${0.14 * pasteFlash})` : '#fff', overflow: 'hidden', boxSizing: 'border-box'})}>
                {pasted ? (
                  <div style={abs(18, 15)}>
                    <BlurURL size={24} />
                  </div>
                ) : (
                  <div style={abs(18, 16, {fontFamily: MONO, fontSize: 22, color: '#B5B1A8'})}>https://…</div>
                )}
              </div>
              <div style={abs(36, 338, {fontFamily: SANS, fontSize: 18, color: '#9A968D'})}>Sirf trusted connectors hi add karo.</div>
              <div style={abs(380, 392, {width: 104, height: 52, borderRadius: 12, border: '2px solid #E2DFD6', fontFamily: SANS, fontWeight: 600, fontSize: 21, color: T.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box'})}>Cancel</div>
              <div style={abs(496, 392, {width: 108, height: 52, borderRadius: 12, background: T.ink, color: '#fff', fontFamily: SANS, fontWeight: 700, fontSize: 21, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${lt > 3.45 && lt < 3.6 ? 0.93 : 1})`})}>Add</div>
            </div>
          </>
        ) : null}
      </div>
      <Cursor x={cur.x} y={cur.y} t={lt} clicks={[1.05, 1.55, 2.75, 3.5]} show={ease(lt, 0.35, 0.55)} />
    </CardWrap>
  );
};

// ---------------- card 3: permissions ----------------
const Confetti: React.FC<{t: number; x: number; y: number}> = ({t, x, y}) => {
  if (t < 0 || t > 2.2) return null;
  const cols = [T.lime, T.green, T.claude, T.wa, '#FFD23F', T.ink];
  return (
    <>
      {Array.from({length: 80}, (_, i) => {
        const a = -Math.PI / 2 + (random(`ca${i}`) - 0.5) * 2.4;
        const v = 700 + random(`cv${i}`) * 900;
        const px = x + Math.cos(a) * v * t;
        const py = y + Math.sin(a) * v * t + 900 * t * t;
        const rot = (random(`cr${i}`) - 0.5) * 1400 * t;
        const w = 10 + random(`cw${i}`) * 10;
        return <div key={i} style={abs(px, py, {width: w, height: w * 0.5, background: cols[i % cols.length], transform: `rotate(${rot}deg) rotateX(${rot * 1.4}deg)`, opacity: 1 - ease(t, 1.4, 2.2), borderRadius: 2})} />;
      })}
    </>
  );
};
const Card3: React.FC<{t: number}> = ({t}) => {
  const lt = t - S.step3;
  const cur = path(lt, [
    [0.45, 760, 1060],
    [1.2, 560, 776],
    [1.5, 560, 776],
    [2.1, 430, 906],
  ]);
  const sel = lt >= 1.3 ? 2 : 0;
  const done = ease(lt, 2.35, 2.75, Easing.out(Easing.cubic));
  const tools = ['list_contacts', 'send_whatsapp_message', 'send_template_message', 'create_chatbot', 'draft_template', 'list_campaigns'];
  const opts = [
    ['View only', 'Contacts, chats aur campaigns dekh sakta hai'],
    ['View & edit', 'Contacts, templates aur chatbots edit kar sakta hai'],
    ['View, edit & send', 'Messages bhi bhej sakta hai — har send se pehle confirm'],
  ];
  return (
    <CardWrap t={t} i={2} w={700} h={980} cy={1320}>
      <div style={cardBox}>
        <div style={{position: 'absolute', inset: 0, opacity: 1 - done}}>
          <ClaudeTile size={92} style={abs(214, 46)} />
          <div style={abs(318, 88)}>
            <DotLink w={64} t={t} show={1} color="#B9BFB6" />
          </div>
          <NXTile size={92} style={abs(394, 46)} />
          <div style={abs(40, 166, {width: 620, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 38, lineHeight: 1.2, letterSpacing: -0.8, color: T.ink})}>
            Claude wants to use your
            <br />
            Neura Chat account
          </div>
          <div style={abs(40, 268, {width: 620, textAlign: 'center', fontFamily: SANS, fontSize: 21, color: T.sub})}>Signed in · Neura Chat workspace</div>
          <div style={abs(40, 326, {fontFamily: MONO, fontSize: 16, letterSpacing: 3, color: T.sub})}>WORKSPACE</div>
          <div style={abs(40, 356, {width: 620, height: 74, borderRadius: 16, border: `2px solid ${T.line}`, background: '#F7F8F4', display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', boxSizing: 'border-box'})}>
            <div style={{width: 30, height: 30, borderRadius: 8, background: T.green, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <svg width="20" height="20" viewBox="0 0 24 24">
                <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 25, color: T.ink}}>My Business</span>
          </div>
          <div style={abs(40, 464, {fontFamily: MONO, fontSize: 16, letterSpacing: 3, color: T.sub})}>CLAUDE KYA KAR SAKTA HAI</div>
          {opts.map(([h, d], k) => {
            const on = sel === k;
            return (
              <div key={k} style={abs(40, 496 + k * 110, {width: 620, height: 98, borderRadius: 16, border: `2px solid ${on ? T.green : T.line}`, background: on ? '#EEF8F1' : '#fff', display: 'flex', alignItems: 'center', gap: 18, padding: '0 22px', boxSizing: 'border-box'})}>
                <div style={{width: 28, height: 28, borderRadius: 14, border: `3px solid ${on ? T.green : '#C9CEC6'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
                  {on ? <div style={{width: 14, height: 14, borderRadius: 7, background: T.green}} /> : null}
                </div>
                <div>
                  <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 24, color: T.ink}}>{h}</div>
                  <div style={{fontFamily: SANS, fontSize: 18, color: T.sub, marginTop: 4}}>{d}</div>
                </div>
              </div>
            );
          })}
          <div style={abs(40, 852, {width: 620, height: 86, borderRadius: 18, background: T.greenDark, color: '#fff', fontFamily: SANS, fontWeight: 700, fontSize: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${lt > 2.15 && lt < 2.3 ? 0.96 : 1})`})}>Allow access</div>
        </div>
        {done > 0 ? (
          <div style={{position: 'absolute', inset: 0, opacity: done}}>
            <div style={abs(275, 190, {width: 150, height: 150, borderRadius: 75, background: T.wa, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${pop(lt, 2.4, 0.5)})`, boxShadow: '0 20px 50px rgba(37,211,102,0.45)'})}>
              <svg width="90" height="90" viewBox="0 0 24 24">
                <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="24" strokeDashoffset={24 * (1 - ease(lt, 2.6, 2.95))} />
              </svg>
            </div>
            <div style={abs(0, 390, {width: 700, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 60, letterSpacing: -2, color: T.ink})}>Connected</div>
            <div style={abs(60, 476, {width: 580, textAlign: 'center', fontFamily: SANS, fontSize: 26, lineHeight: 1.35, color: T.sub})}>Claude ab Neura Chat use kar sakta hai.</div>
            <div style={abs(50, 580, {width: 600, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12})}>
              {tools.map((tl, k) => {
                const p = pop(lt, 2.8 + k * 0.1, 0.35);
                return (
                  <div key={tl} style={{transform: `scale(${p})`, padding: '10px 16px', borderRadius: 12, background: '#F2F4EF', border: `2px solid ${T.line}`, fontFamily: MONO, fontSize: 20, color: T.greenDark}}>
                    {tl}
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
      <Confetti t={lt - 2.25} x={350} y={880} />
      <Cursor x={cur.x} y={cur.y} t={lt} clicks={[1.3, 2.2]} show={ease(lt, 0.4, 0.6) * (1 - ease(lt, 2.4, 2.6))} />
    </CardWrap>
  );
};

// ---------------- card 4: switch it on + use it ----------------
const Toggle: React.FC<{on: number}> = ({on}) => (
  <div style={{width: 70, height: 40, borderRadius: 20, background: on > 0.5 ? T.green : '#D6D9D2', position: 'relative'}}>
    <div style={{position: 'absolute', top: 4, left: 4 + 30 * on, width: 32, height: 32, borderRadius: 16, background: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,0.2)'}} />
  </div>
);
const ToolPill: React.FC<{lt: number; a: number; done: number; name: string; y: number}> = ({lt, a, done, name, y}) => {
  const p = pop(lt, a, 0.35);
  if (lt < a) return null;
  const ok = lt >= done;
  return (
    <div style={abs(80, y, {transform: `scale(${p})`, transformOrigin: 'left center', display: 'flex', alignItems: 'center', gap: 14, padding: '14px 22px', borderRadius: 16, background: '#fff', border: `2px solid ${ok ? T.green : T.line}`, fontFamily: SANS, fontSize: 24, color: T.ink, boxShadow: '0 10px 24px rgba(0,0,0,0.06)'})}>
      {ok ? (
        <div style={{width: 30, height: 30, borderRadius: 15, background: T.wa, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <svg width="18" height="18" viewBox="0 0 24 24">
            <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      ) : (
        <div style={{width: 30, height: 30, borderRadius: 15, border: `4px solid ${T.line}`, borderTopColor: T.green, transform: `rotate(${lt * 720}deg)`, boxSizing: 'border-box'}} />
      )}
      <NXTile size={34} />
      <b>Neura Chat</b>
      <span style={{fontFamily: MONO, fontSize: 21, color: T.sub}}>{name}</span>
    </div>
  );
};
const Card4: React.FC<{t: number}> = ({t}) => {
  const lt = t - S.step4;
  const cur = path(lt, [
    [0.35, 520, 600],
    [0.9, 66, 196],
    [1.1, 66, 196],
    [1.45, 200, 432],
    [1.6, 200, 432],
    [2.0, 804, 486],
    [2.6, 804, 486],
    [4.05, 860, 196],
  ]);
  const menu = ease(lt, 1.0, 1.15) * (1 - ease(lt, 2.45, 2.6));
  const sub = ease(lt, 1.5, 1.65) * (1 - ease(lt, 2.45, 2.6));
  const tog = ease(lt, 2.05, 2.25);
  const chip = pop(lt, 2.6, 0.4);
  const txt = typed(prompt, lt, 2.8, 45);
  const sent = lt >= 4.15;
  const replyText = 'Ho gaya ✓ Aaj ke naye leads ko "Diwali Offer" template bhej diya.';
  const reply = typed(replyText, lt, 5.15, 110);
  return (
    <CardWrap t={t} i={3} w={920} h={620} cy={1250}>
      <div style={abs(0, 0, {width: 920, height: 250, borderRadius: 32, background: '#fff', boxShadow: '0 30px 70px rgba(20,30,20,0.15), 0 4px 14px rgba(20,30,20,0.06)', border: '1px solid rgba(11,15,12,0.06)'})}>
        <div style={abs(40, 44, {width: 840, fontFamily: SANS, fontSize: 32, lineHeight: 1.3, color: sent ? '#B5B9B2' : txt ? T.ink : '#A3A8A0'})}>
          {sent ? 'Reply to Claude…' : txt || 'How can I help you today?'}
          {!sent && lt > 2.8 && Math.floor(lt * 3) % 2 === 0 ? <span style={{display: 'inline-block', width: 3, height: 34, background: T.ink, marginLeft: 3, verticalAlign: 'middle'}} /> : null}
        </div>
        <div style={abs(32, 160, {width: 64, height: 64, borderRadius: 32, border: `2px solid ${T.line}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontSize: 38, color: T.ink, background: menu > 0.5 ? '#F2F4EF' : '#fff'})}>+</div>
        {chip > 0.001 ? (
          <div style={abs(112, 164, {transform: `scale(${chip})`, transformOrigin: 'left center', display: 'flex', alignItems: 'center', gap: 10, padding: '6px 18px 6px 8px', borderRadius: 30, background: '#EEF8F1', border: `2px solid ${T.green}`, fontFamily: SANS, fontWeight: 700, fontSize: 22, color: T.greenDark})}>
            <NXTile size={42} />
            Neura Chat
          </div>
        ) : null}
        <div style={abs(824, 160, {width: 64, height: 64, borderRadius: 18, background: T.claude, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: txt.length > 0 ? 1 : 0.45, transform: `scale(${lt > 4.1 && lt < 4.25 ? 0.9 : 1})`})}>
          <svg width="30" height="30" viewBox="0 0 24 24">
            <path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" fill="none" stroke="#fff" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      {menu > 0.001 ? (
        <div style={abs(24, 270, {width: 380, borderRadius: 20, background: '#fff', border: '1px solid #E3E6DF', boxShadow: '0 20px 44px rgba(0,0,0,0.12)', padding: '16px 0', opacity: menu, transform: `translateY(${(1 - menu) * -12}px)`})}>
          {['Upload files', 'Skills', 'Connectors'].map((m, k) => (
            <div key={m} style={{height: 58, display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', fontFamily: SANS, fontSize: 25, fontWeight: 500, color: T.ink, background: k === 2 && lt > 1.4 ? '#F1F3EE' : 'transparent'}}>
              {m}
              {k === 2 ? <span style={{color: T.sub}}>›</span> : null}
            </div>
          ))}
        </div>
      ) : null}
      {sub > 0.001 ? (
        <div style={abs(420, 380, {width: 460, borderRadius: 20, background: '#fff', border: '1px solid #E3E6DF', boxShadow: '0 20px 44px rgba(0,0,0,0.14)', padding: '16px 0', opacity: sub, transform: `translateX(${(1 - sub) * -14}px)`})}>
          <div style={{height: 58, display: 'flex', alignItems: 'center', padding: '0 24px', fontFamily: SANS, fontSize: 24, color: T.sub}}>Browse connectors</div>
          <div style={{height: 58, display: 'flex', alignItems: 'center', gap: 14, padding: '0 24px', fontFamily: SANS, fontSize: 25, fontWeight: 700, color: T.ink, background: '#F6F8F3'}}>
            <NXTile size={38} />
            <span style={{flex: 1}}>Neura Chat</span>
            <Toggle on={tog} />
          </div>
          <div style={{height: 58, display: 'flex', alignItems: 'center', padding: '0 24px', fontFamily: SANS, fontSize: 24, color: T.sub}}>Manage connectors</div>
        </div>
      ) : null}
      {sent ? (
        <>
          <div style={abs(14, 292, {opacity: ease(lt, 4.2, 4.4)})}>
            <Burst size={50} color={T.claude} />
          </div>
          <ToolPill lt={lt} a={4.3} done={4.7} name="list_contacts" y={286} />
          <ToolPill lt={lt} a={4.75} done={5.15} name="send_template_message" y={370} />
          <div style={abs(80, 466, {width: 820, fontFamily: SANS, fontSize: 30, lineHeight: 1.35, fontWeight: 500, color: T.ink})}>{reply}</div>
        </>
      ) : null}
      <Cursor x={cur.x} y={cur.y} t={lt} clicks={[0.95, 2.05, 4.15]} show={ease(lt, 0.3, 0.5) * (1 - ease(lt, 4.35, 4.55))} />
    </CardWrap>
  );
};

// ---------------- end card ----------------
const End: React.FC<{t: number}> = ({t}) => {
  if (t < S.end - 0.45) return null;
  const lt = t - S.end;
  const r = ease(t, S.end - 0.45, S.end + 0.1, Easing.in(Easing.cubic)) * 1500;
  const a = pop(lt, 0.15);
  const b = pop(lt, 0.35);
  const l1 = ease(lt, 0.55, 1.1, Easing.out(Easing.cubic));
  const l2 = ease(lt, 0.8, 1.35, Easing.out(Easing.cubic));
  const size = fit([end.line1, end.line2], 116, 940);
  const cta = pop(lt, 1.5, 0.5);
  const fadeOut = ease(t, voTiming.total - 0.5, voTiming.total);
  return (
    <AbsoluteFill style={{clipPath: `circle(${r}px at 540px 1300px)`}}>
      <DarkBg t={t} />
      <AbsoluteFill style={{opacity: 1 - fadeOut}}>
        <div style={{position: 'absolute', top: 360, left: 0, width: 1080, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 30}}>
          <NXTile size={170} glow style={{transform: `scale(${a})`}} />
          <DotLink w={170} t={t} show={ease(lt, 0.4, 0.8)} color={T.lime} />
          <ClaudeTile size={170} style={{transform: `scale(${b})`}} />
        </div>
        <div style={{position: 'absolute', top: 660, left: 0, width: 1080, textAlign: 'center', fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.08, letterSpacing: -size * 0.035}}>
          <div style={{color: '#F4F7F1', opacity: l1, transform: `translateY(${(1 - l1) * 50}px)`, filter: `blur(${(1 - l1) * 10}px)`}}>{end.line1}</div>
          <div style={{color: T.lime, opacity: l2, transform: `translateY(${(1 - l2) * 50}px)`, filter: `blur(${(1 - l2) * 10}px)`}}>{end.line2}</div>
        </div>
        <div style={{position: 'absolute', top: 1010, left: 0, width: 1080, display: 'flex', justifyContent: 'center'}}>
          <div style={{transform: `scale(${cta})`, padding: '26px 52px', borderRadius: 60, background: T.lime, color: T.dark, fontFamily: SANS, fontWeight: 800, fontSize: 52, letterSpacing: -1, boxShadow: `0 0 ${50 + 20 * Math.sin(t * 4)}px rgba(194,255,61,0.45)`}}>{end.cta}</div>
        </div>
        <div style={{position: 'absolute', top: 1150, left: 0, width: 1080, textAlign: 'center', fontFamily: SANS, fontWeight: 500, fontSize: 36, color: '#AEB6AF', opacity: ease(lt, 1.8, 2.2)}}>{end.ctaSub}</div>
        <div style={{position: 'absolute', top: 1760, left: 0, width: 1080, textAlign: 'center', opacity: ease(lt, 2.0, 2.5)}}>
          <Wordmark size={40} dark />
          <span style={{fontFamily: SANS, fontSize: 26, color: '#7E877F', marginLeft: 16}}>by Neuraxine</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------- main ----------------
export const Main: React.FC = () => {
  const ready = useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (!ready) return <AbsoluteFill style={{background: T.dark}} />;
  const flash = interpolate(t, [S.flash - 0.12, S.flash + 0.08, S.flash + 0.45], [0, 1, 0], clamp);
  return (
    <AbsoluteFill style={{background: T.paper}}>
      {t >= S.flash ? <LightBg t={t} /> : null}
      <Title t={t} />
      <Progress t={t} />
      {[0, 1, 2, 3].map((i) => (
        <StepText key={i} t={t} i={i} />
      ))}
      <Card1 t={t} />
      <Card2 t={t} />
      <Card3 t={t} />
      <Card4 t={t} />
      <Intro t={t} />
      <End t={t} />
      <AbsoluteFill style={{background: '#fff', opacity: flash, pointerEvents: 'none'}} />
      <Audio src={staticFile('audio/track.wav')} />
    </AbsoluteFill>
  );
};
