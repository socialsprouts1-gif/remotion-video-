import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Easing, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {brand, end, Line, spotlight, steps, swings, theme as T, Tone} from './content';
import voTiming from './vo.json';

export const FPS = 30;
export const DURATION = Math.round(voTiming.total * FPS);
const W = 1080;
const H = 1920;

// ---------------- fonts ----------------
const HEAD = 'Manrope, Inter, sans-serif';
const BODY = 'Inter, sans-serif';
const MONO = '"Geist Mono", monospace';
let fontsReady = false;
const fontPromise =
  typeof document === 'undefined'
    ? Promise.resolve()
    : Promise.all(
        [
          new FontFace('Manrope', `url(${staticFile('fonts/manrope-latin-wght-normal.woff2')})`, {weight: '200 800'}),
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
const textW = (text: string, font: string, tracking = 0, size = 100) => {
  if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d');
  measureCtx!.font = font;
  return measureCtx!.measureText(text).width + tracking * size * text.length;
};

// ---------------- helpers ----------------
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = (t: number, a: number, b: number, e = Easing.inOut(Easing.cubic)) => interpolate(t, [a, b], [0, 1], {...clamp, easing: e});
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const gradText: React.CSSProperties = {backgroundImage: T.grad, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'};
const toneStyle = (tone?: Tone): React.CSSProperties =>
  tone === 'grad' ? gradText : {color: tone === 'blue' ? T.blue : tone === 'cyan' ? T.cyan : tone === 'green' ? T.green : T.ink};
/** "*word*" → gradient runs */
const Rich: React.FC<{text: string; size: number; weight?: number}> = ({text, size, weight = 800}) => (
  <>
    {text.split(/(\*[^*]+\*)/).filter(Boolean).map((p, i) => (
      <span key={i} style={{fontFamily: HEAD, fontWeight: weight, fontSize: size, letterSpacing: -size * 0.03, ...(p.startsWith('*') ? gradText : {color: T.ink})}}>
        {p.replace(/\*/g, '')}
      </span>
    ))}
  </>
);

// ---------------- pendulum ----------------
const PIVOT = {x: 540, y: -338};
const LEN = 1418;
const AMP = Math.asin(528 / LEN);
const pend = (t: number) => {
  const th = -AMP * Math.cos(Math.PI * t);
  return {x: PIVOT.x + LEN * Math.sin(th), y: PIVOT.y + LEN * Math.cos(th)};
};
const APEX = {x: 540, y: 516};
const NODE_X = 144;
const NODES = [720, 1086, 1452];

const ball = (t: number): {x: number; y: number; s: number; o: number} => {
  if (t < 6) return {...pend(t), s: 1, o: 1};
  if (t < 6.4) {
    const k = ease(t, 6, 6.4, Easing.out(Easing.back(1.4)));
    const p0 = pend(6);
    const c = {x: 160, y: 520};
    const u = Math.min(1, k);
    const x = (1 - u) ** 2 * p0.x + 2 * (1 - u) * u * c.x + u * u * APEX.x;
    const y = (1 - u) ** 2 * p0.y + 2 * (1 - u) * u * c.y + u * u * APEX.y + (k - u) * -60;
    return {x, y, s: 1, o: 1};
  }
  if (t < 11) return {x: APEX.x + Math.sin(t * 2.1) * 2, y: APEX.y + Math.sin(t * 1.7) * 4, s: 1, o: 1};
  if (t < 13.5) {
    const k = ease(t, 11, 11.6, Easing.inOut(Easing.cubic));
    return {x: lerp(APEX.x, NODE_X, k), y: lerp(APEX.y, NODES[0], k) - Math.sin(Math.PI * k) * 60, s: 1, o: 1};
  }
  if (t < 15.5) return {x: NODE_X, y: lerp(NODES[0], NODES[1], ease(t, 13.5, 13.9, Easing.inOut(Easing.cubic))), s: 1, o: 1};
  if (t < 17.6) {
    const pulse = Math.sin(Math.PI * ease(t, 16.7, 17.2, Easing.linear)) * 0.35;
    return {x: NODE_X, y: lerp(NODES[1], NODES[2], ease(t, 15.5, 15.9, Easing.inOut(Easing.cubic))), s: 1 + pulse, o: 1};
  }
  if (t < 18.5) return {x: NODE_X, y: lerp(NODES[2], 2100, ease(t, 17.6, 18.0, Easing.in(Easing.cubic))), s: 1, o: t < 18 ? 1 : 0};
  const d = t - 18.5;
  const fallT = 0.32;
  let y;
  if (d < fallT) y = lerp(-60, 700, (d / fallT) ** 2);
  else {
    const b = d - fallT;
    y = 700 - Math.abs(Math.sin(b * 9)) * 90 * Math.exp(-b * 6);
  }
  return {x: 540, y, s: 1, o: 1};
};

const BALL_R = 28;
const Ball: React.FC<{t: number; dark: number}> = ({t, dark}) => {
  const b = ball(t);
  if (b.o <= 0) return null;
  const r = BALL_R * b.s;
  const ghosts = [1, 2, 3, 4, 5, 6].map((k) => ({...ball(t - k * 0.012), k}));
  const speed = Math.hypot(b.x - ghosts[2].x, b.y - ghosts[2].y);
  const glow = 40 + dark * 40;
  return (
    <>
      {speed > 6 &&
        ghosts.map((g) => (
          <div key={g.k} style={{position: 'absolute', left: g.x - r, top: g.y - r * 0.8, width: r * 2, height: r * 1.6, borderRadius: '50%', background: T.cyan2, opacity: 0.18 * (1 - g.k / 7) * Math.min(1, speed / 30), filter: 'blur(6px)'}} />
        ))}
      <div
        style={{
          position: 'absolute',
          left: b.x - r,
          top: b.y - r,
          width: r * 2,
          height: r * 2,
          borderRadius: '50%',
          background: 'radial-gradient(circle at 35% 30%, #F0FDFF 0%, #8DF0FF 22%, #22D3EE 45%, #0066FF 85%, #0047B8 100%)',
          boxShadow: `0 0 ${glow}px ${glow * 0.4}px rgba(34,211,238,${0.45 + dark * 0.3})`,
        }}
      />
    </>
  );
};

const Rope: React.FC<{t: number}> = ({t}) => {
  if (t >= 6.3) return null;
  if (t >= 6) {
    const k = ease(t, 6, 6.3, Easing.out(Easing.cubic));
    const p = pend(6);
    const mid = {x: lerp(p.x, PIVOT.x, 0.55 + k * 0.45), y: lerp(p.y, PIVOT.y, 0.55 + k * 0.45)};
    return (
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <line x1={PIVOT.x} y1={PIVOT.y} x2={mid.x} y2={mid.y} stroke="#64748B" strokeWidth={2.5} opacity={1 - k} />
      </svg>
    );
  }
  const b = pend(t);
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <line x1={PIVOT.x} y1={PIVOT.y} x2={b.x} y2={b.y} stroke="rgba(34,211,238,0.25)" strokeWidth={8} style={{filter: 'blur(4px)'}} />
      <line x1={PIVOT.x} y1={PIVOT.y} x2={b.x} y2={b.y} stroke={T.slate} strokeWidth={2.5} />
    </svg>
  );
};

// ---------------- backgrounds ----------------
const NET = Array.from({length: 34}, (_, i) => ({
  x: random(`x${i}`) * 1300 - 110,
  y: random(`y${i}`) * 2140 - 110,
  vx: (random(`vx${i}`) - 0.5) * 14,
  vy: (random(`vy${i}`) - 0.5) * 14,
  r: 2 + random(`r${i}`) * 4,
}));
/** the drifting "network" texture from the site hero */
const Network: React.FC<{t: number}> = ({t}) => {
  const pts = NET.map((p) => ({x: p.x + p.vx * t, y: p.y + p.vy * t, r: p.r}));
  const lines: React.ReactNode[] = [];
  for (let i = 0; i < pts.length; i++)
    for (let j = i + 1; j < pts.length; j++) {
      const d = Math.hypot(pts[i].x - pts[j].x, pts[i].y - pts[j].y);
      if (d < 420) lines.push(<line key={`${i}-${j}`} x1={pts[i].x} y1={pts[i].y} x2={pts[j].x} y2={pts[j].y} stroke="#22D3EE" strokeWidth={1.4} opacity={0.16 * (1 - d / 420)} />);
    }
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      {lines}
      {pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="#67E8F9" opacity={0.28} />
      ))}
    </svg>
  );
};
const Navy: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: T.navy}}>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 75% 45% at 50% 48%, rgba(0,102,255,0.20) 0%, rgba(0,102,255,0.06) 45%, rgba(0,0,0,0) 75%)'}} />
    <Network t={t} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(2,6,13,0.75) 100%)'}} />
  </AbsoluteFill>
);
const Dark: React.FC<{style?: React.CSSProperties}> = ({style}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 60% at 50% 40%, #0A1324 0%, ${T.deep} 60%, #000 100%)`, ...style}} />
);

// ---------------- swing text ----------------
const LINE_Y = [888, 1032];
const FONT = (size: number) => `800 ${size}px Manrope`;
const pairSize = (pair: [Line, Line]) => {
  const base = 150;
  const widest = Math.max(...pair.map((l) => textW(l.text, FONT(base), -0.03, base)));
  return Math.min(base, (base * 960) / widest);
};
const Pair: React.FC<{pair: [Line, Line]; clip: string}> = ({pair, clip}) => {
  const size = pairSize(pair);
  return (
    <AbsoluteFill style={{clipPath: clip}}>
      {pair.map((l, i) => (
        <div key={i} style={{position: 'absolute', left: 0, right: 0, top: LINE_Y[i] - size * 0.58, textAlign: 'center'}}>
          <span style={{fontFamily: HEAD, fontWeight: 800, fontSize: size, lineHeight: 1.12, letterSpacing: -size * 0.03, whiteSpace: 'nowrap', ...toneStyle(l.tone)}}>{l.text}</span>
        </div>
      ))}
    </AbsoluteFill>
  );
};
const SwingText: React.FC<{t: number}> = ({t}) => {
  if (t >= 6.2) return null;
  const k = Math.min(swings.length - 1, Math.floor(Math.max(0, t)));
  const bx = pend(t).x;
  if (t >= swings.length) return <Pair pair={swings[swings.length - 1]} clip="none" />;
  const ltr = k % 2 === 0;
  const left = `inset(0 ${W - bx}px 0 0)`;
  const right = `inset(0 0 0 ${bx}px)`;
  return (
    <>
      {k > 0 && <Pair pair={swings[k - 1]} clip={ltr ? right : left} />}
      <Pair pair={swings[k]} clip={ltr ? left : right} />
    </>
  );
};
const DarkWipe: React.FC<{t: number}> = ({t}) => {
  if (t < 5 || t >= 6) return null;
  const bx = pend(t).x;
  const extra = interpolate(t, [5.55, 6], [0, 900], {...clamp, easing: Easing.in(Easing.quad)});
  const edge = (y: number) => bx + 40 + (y - 1080) * 0.42 - extra;
  return <Dark style={{clipPath: `polygon(${edge(0)}px 0, ${W + 2000}px 0, ${W + 2000}px ${H}px, ${edge(H)}px ${H}px)`}} />;
};

// ---------------- spotlight ----------------
const SPOT_Y = [930, 1086];
const SpotText: React.FC<{t: number}> = ({t}) => {
  const base = 150;
  const size = Math.min(base, ...spotlight.lines.map((l) => (base * 960) / textW(l, FONT(base), -0.03, base)));
  const eSize = Math.min(120, (120 * 960) / textW(spotlight.emphasis, FONT(120), -0.03, 120));
  const out = ease(t, 11, 11.45, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill style={{opacity: 1 - out, filter: out ? `blur(${out * 14}px)` : undefined, transform: `translateY(${-out * 40}px)`}}>
      {spotlight.lines.map((l, i) => (
        <div key={i} style={{position: 'absolute', left: 0, right: 0, top: SPOT_Y[i] - size * 0.58, textAlign: 'center', fontFamily: HEAD, fontWeight: 800, fontSize: size, lineHeight: 1.12, letterSpacing: -size * 0.03, color: T.ink, whiteSpace: 'nowrap'}}>
          {l}
        </div>
      ))}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1262 - eSize * 0.6, textAlign: 'center'}}>
        <span style={{fontFamily: HEAD, fontWeight: 800, fontSize: eSize, lineHeight: 1.2, letterSpacing: -eSize * 0.03, whiteSpace: 'nowrap', ...gradText}}>{spotlight.emphasis}</span>
      </div>
    </AbsoluteFill>
  );
};
const Spotlight: React.FC<{t: number}> = ({t}) => {
  if (t < 7.05 || t >= 11.5) return null;
  const flood = ease(t, 9.0, 9.3, Easing.inOut(Easing.quad));
  const open = ease(t, 7.05, 7.35, Easing.out(Easing.cubic));
  const widen = ease(t, 8.75, 9.15, Easing.in(Easing.cubic));
  const w = open * 11 + widen * 70;
  const phi = 24 * Math.sin((2 * Math.PI * (t - 7.05)) / 1.7) * (1 - widen);
  const c = 180 - phi;
  const f = 1.2;
  const mask = `conic-gradient(from ${c - w}deg at ${APEX.x}px ${APEX.y + 8}px, transparent 0deg, black ${f}deg, black ${2 * w - f}deg, transparent ${2 * w}deg, transparent 360deg)`;
  const lit = (beam: boolean) => (
    <>
      <Navy t={t} />
      {beam && <AbsoluteFill style={{background: `radial-gradient(circle at ${APEX.x}px ${APEX.y}px, rgba(103,232,249,0.32) 0%, rgba(34,211,238,0.12) 35%, rgba(0,102,255,0.06) 100%)`, opacity: 1 - flood}} />}
      <SpotText t={t} />
    </>
  );
  return (
    <>
      <AbsoluteFill style={{WebkitMaskImage: mask, maskImage: mask}}>{lit(true)}</AbsoluteFill>
      {flood > 0 && <AbsoluteFill style={{opacity: flood}}>{lit(false)}</AbsoluteFill>}
    </>
  );
};
const BrandTag: React.FC<{t: number}> = ({t}) => {
  const k = ease(t, 9.55, 9.9, Easing.out(Easing.cubic)) * (1 - ease(t, 11, 11.3));
  if (k <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1545, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, opacity: k, transform: `translateY(${(1 - k) * 20}px)`}}>
      <div style={{width: 14, height: 14, borderRadius: 7, background: T.green, boxShadow: `0 0 14px ${T.green}`}} />
      <Wordmark size={40} />
    </div>
  );
};
const Wordmark: React.FC<{size: number}> = ({size}) => (
  <div style={{fontFamily: HEAD, fontWeight: 800, fontSize: size, letterSpacing: -size * 0.03, color: T.ink, transform: 'skewX(-9deg)', whiteSpace: 'nowrap'}}>
    {brand.parts[0]}
    <span style={gradText}>{brand.parts[1]}</span>
    {brand.parts[2]}
  </div>
);

// ---------------- steps ----------------
const Reveal: React.FC<{k: number; children: React.ReactNode; style?: React.CSSProperties}> = ({k, children, style}) => (
  <div style={{overflow: 'hidden', paddingBottom: 12, ...style}}>
    <div style={{transform: `translateY(${(1 - k) * 110}%)`, opacity: Math.min(1, k * 2)}}>{children}</div>
  </div>
);
const STEP_START = [11.45, 13.95, 15.95];
const Steps: React.FC<{t: number}> = ({t}) => {
  if (t < 11.1 || t > 18.1) return null;
  const outK = ease(t, 17.6, 18.0, Easing.in(Easing.cubic));
  const titleK = ease(t, 11.15, 11.55, Easing.out(Easing.cubic));
  const by = ball(t).y;
  const fill = t > 11.6 ? Math.min(NODES[2], by) : NODES[0];
  const trackK = ease(t, 11.2, 11.7, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{opacity: 1 - outK, filter: outK ? `blur(${outK * 10}px)` : undefined}}>
      <Reveal k={titleK} style={{position: 'absolute', left: 84, top: 372}}>
        <div style={{lineHeight: 1.15, whiteSpace: 'nowrap'}}>
          <Rich text={steps.title} size={100} />
        </div>
      </Reveal>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <line x1={NODE_X} y1={NODES[0]} x2={NODE_X} y2={lerp(NODES[0], NODES[2], trackK)} stroke={T.line} strokeWidth={3} />
        <line x1={NODE_X} y1={NODES[0]} x2={NODE_X} y2={fill} stroke={T.cyan} strokeWidth={4} />
        {NODES.map((y, i) => (
          <circle key={i} cx={NODE_X} cy={y} r={11} fill={T.navy} stroke={by >= y - 2 && t > 11.6 ? T.cyan : T.line} strokeWidth={3} opacity={ease(t, 11.3 + i * 0.12, 11.5 + i * 0.12)} />
        ))}
      </svg>
      {steps.items.map((s, i) => {
        const s0 = STEP_START[i];
        if (t < s0 - 0.25) return null;
        const k = ease(t, s0 - 0.2, s0 + 0.2, Easing.out(Easing.cubic));
        const dim = i < 2 ? ease(t, i === 0 ? 13.5 : 15.5, i === 0 ? 13.8 : 15.8) : 0;
        return (
          <div key={i} style={{position: 'absolute', left: 228, top: NODES[i] - 74, width: 800, opacity: 1 - dim * 0.6}}>
            <Reveal k={k}>
              <div style={{fontFamily: MONO, fontWeight: 600, fontSize: 26, letterSpacing: 3, color: T.cyan}}>{s.label}</div>
            </Reveal>
            <Reveal k={ease(t, s0 - 0.12, s0 + 0.28, Easing.out(Easing.cubic))} style={{marginTop: -6}}>
              <div style={{lineHeight: 1.15, whiteSpace: 'nowrap'}}>
                <Rich text={s.title} size={Math.min(70, (70 * 800) / textW(s.title.replace(/\*/g, ''), FONT(70), -0.03, 70))} />
              </div>
            </Reveal>
            <div style={{marginTop: 10}}>
              <StepBox t={t} s0={s0} item={s} />
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
const type = (text: string, t: number, a: number, cps: number) => text.slice(0, Math.max(0, Math.floor((t - a) * cps)));
const Check: React.FC<{color?: string}> = ({color = T.green}) => <span style={{color, marginRight: 14}}>✓</span>;
const box = (on: boolean): React.CSSProperties => ({background: on ? T.navy2 : '#13233D', border: `2px solid ${on ? '#1E4D8C' : T.line}`, boxShadow: on ? '0 0 30px rgba(0,102,255,0.18)' : undefined});
const StepBox: React.FC<{t: number; s0: number; item: (typeof steps.items)[number]}> = ({t, s0, item}) => {
  const appear = ease(t, s0 + 0.15, s0 + 0.4, Easing.out(Easing.back(1.6)));
  if (appear <= 0) return null;
  const on = t > s0 + 0.5;
  if (item.kind === 'chip') {
    const done = t > s0 + 1.45;
    const typed = type(item.text, t, s0 + 0.55, 18);
    return (
      <div style={{display: 'inline-flex', alignItems: 'center', height: 74, minWidth: 110, padding: '0 28px', borderRadius: 12, ...box(on), transform: `scale(${appear})`, transformOrigin: 'left center', fontFamily: MONO, fontSize: 30, color: T.slate, whiteSpace: 'nowrap'}}>
        {on &&
          (done ? (
            <>
              <Check />
              {item.done}
            </>
          ) : (
            <>
              {typed}
              <span style={{opacity: Math.floor(t * 4) % 2 ? 1 : 0}}>▍</span>
            </>
          ))}
      </div>
    );
  }
  if (item.kind === 'prompt') {
    const typed = type(item.text, t, s0 + 0.45, 52);
    return (
      <div style={{position: 'relative', width: 780, minHeight: 74, padding: '20px 28px 34px', boxSizing: 'border-box', borderRadius: '6px 22px 22px 22px', background: '#FFFFFF', boxShadow: '0 12px 34px rgba(0,0,0,0.35)', transform: `scale(${appear})`, transformOrigin: 'left top', fontFamily: BODY, fontWeight: 600, fontSize: 32, lineHeight: 1.35, color: T.navy}}>
        {typed}
        {typed.length < item.text.length && <span style={{opacity: Math.floor(t * 4) % 2 ? 1 : 0}}>▍</span>}
        <div style={{position: 'absolute', right: 20, bottom: 8, fontFamily: BODY, fontWeight: 500, fontSize: 20, color: '#64748B'}}>9:41 PM</div>
      </div>
    );
  }
  const p = ease(t, s0 + 0.55, s0 + 1.25, Easing.inOut(Easing.quad));
  const done = t > s0 + 1.4;
  return (
    <div style={{position: 'relative', width: 780, height: 84, borderRadius: 12, overflow: 'hidden', ...box(on), boxSizing: 'border-box', transform: `scale(${appear})`, transformOrigin: 'left center', fontFamily: MONO, fontSize: 30, color: T.slate}}>
      {on && (
        <>
          <div style={{position: 'absolute', left: 26, top: 19, color: done ? T.green : T.slate}}>{done ? <><Check />{item.done}</> : item.text}</div>
          {!done && <div style={{position: 'absolute', right: 26, top: 19}}>{`${Math.round(p * 100)}%`}</div>}
          <div style={{position: 'absolute', left: 0, bottom: 0, height: 8, width: `${p * 100}%`, backgroundImage: done ? undefined : T.grad, background: done ? T.green : undefined}} />
        </>
      )}
    </div>
  );
};

// ---------------- end card ----------------
const EndCard: React.FC<{t: number}> = ({t}) => {
  if (t < 17.95) return null;
  const size = 150;
  const fit = Math.min(1, 900 / textW(brand.parts.join(''), FONT(size), -0.03, size));
  const pillK = ease(t, 19.0, 19.35, Easing.out(Easing.back(1.8)));
  const tagK = ease(t, 18.45, 18.8, Easing.out(Easing.cubic));
  const arrowK = ease(t, 19.3, 19.6, Easing.out(Easing.cubic));
  const footK = ease(t, 19.45, 19.8, Easing.out(Easing.cubic));
  const letters: {ch: string; part: number}[] = [];
  brand.parts.forEach((p, part) => p.split('').forEach((ch) => letters.push({ch, part})));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, top: 860 - size * fit * 0.62, display: 'flex', justifyContent: 'center', overflow: 'hidden', paddingBottom: 30}}>
        <div style={{display: 'flex', transform: 'skewX(-9deg)'}}>
          {letters.map((l, i) => {
            const k = ease(t, 18.0 + i * 0.022, 18.35 + i * 0.022, Easing.out(Easing.cubic));
            return (
              <span key={i} style={{display: 'inline-block', transform: `translateY(${(1 - k) * 120}%)`, fontFamily: HEAD, fontWeight: 800, fontSize: size * fit, letterSpacing: -size * fit * 0.03, lineHeight: 1.15, ...(l.part === 1 ? {color: i % 2 ? '#3B9BFF' : '#2F8BFF'} : {color: T.ink})}}>
                {l.ch}
              </span>
            );
          })}
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 962, textAlign: 'center', fontFamily: MONO, fontWeight: 600, fontSize: 24, letterSpacing: 5, color: T.slate, opacity: tagK}}>{brand.tagline}</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1131 - 60, display: 'flex', justifyContent: 'center'}}>
        <div style={{height: 120, padding: '0 54px', borderRadius: 18, background: T.blue, boxShadow: '0 0 50px rgba(0,102,255,0.55)', display: 'flex', alignItems: 'center', gap: 14, transform: `scale(${pillK})`, opacity: Math.min(1, pillK * 3), whiteSpace: 'nowrap', fontFamily: BODY, fontSize: 44, color: '#FFFFFF'}}>
          <span style={{fontWeight: 600}}>{end.pill.before}</span>
          <span style={{fontWeight: 800, textDecoration: 'underline', textDecorationColor: T.cyan, textUnderlineOffset: 8, textDecorationThickness: 4}}>{end.pill.word}</span>
          <span style={{fontWeight: 600}}>{end.pill.after}</span>
        </div>
      </div>
      <svg width={70} height={90} viewBox="0 0 70 90" style={{position: 'absolute', left: 505, top: 1240 + Math.sin(t * 5) * 6 * arrowK, opacity: arrowK}}>
        <path d="M35 6 V80 M10 56 L35 82 L60 56" fill="none" stroke={T.cyan} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1360, textAlign: 'center', fontFamily: MONO, fontSize: 32, color: T.slate, opacity: footK, transform: `translateY(${(1 - footK) * 14}px)`}}>{end.footer}</div>
    </AbsoluteFill>
  );
};
const Halo: React.FC<{t: number}> = ({t}) => {
  const k = ease(t, 9.15, 9.6) * (1 - ease(t, 10.9, 11.2)) + ease(t, 18.7, 19.1);
  if (k <= 0) return null;
  const b = ball(t);
  return <div style={{position: 'absolute', left: b.x - 260, top: b.y - 260, width: 520, height: 520, borderRadius: '50%', background: 'radial-gradient(circle, rgba(34,211,238,0.30) 0%, rgba(0,102,255,0.12) 40%, rgba(0,102,255,0) 70%)', opacity: k}} />;
};

// ---------------- main ----------------
export const Main: React.FC = () => {
  const ready = useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (!ready) return <AbsoluteFill style={{background: T.navy}} />;
  const darkness = t < 6 ? 0 : t < 9.3 ? 1 - ease(t, 9.0, 9.3) : 0;
  return (
    <AbsoluteFill style={{background: T.navy, overflow: 'hidden'}}>
      <Navy t={t} />
      <SwingText t={t} />
      <Rope t={t} />
      <DarkWipe t={t} />
      {t >= 6 && t < 9.35 && <Dark />}
      <Spotlight t={t} />
      <BrandTag t={t} />
      <Steps t={t} />
      <EndCard t={t} />
      <Halo t={t} />
      <Ball t={t} dark={darkness} />
      <div style={{position: 'absolute', left: 78, top: 112, fontFamily: MONO, fontSize: 28, color: darkness > 0.5 ? '#3B4A60' : T.muted}}>{brand.handle}</div>
      <Audio src={staticFile('audio/track.wav')} />
    </AbsoluteFill>
  );
};
