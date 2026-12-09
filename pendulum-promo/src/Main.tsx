import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Easing, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {brand, end, Line, spotlight, steps, swings, theme as T} from './content';

export const FPS = 30;
export const DURATION = 21 * FPS;
const W = 1080;
const H = 1920;

// ---------------- fonts ----------------
const GROTESK = 'Archivo, Inter, sans-serif';
const SERIF = '"Instrument Serif", serif';
const MONO = '"Geist Mono", monospace';
let fontsReady = false;
const fontPromise =
  typeof document === 'undefined'
    ? Promise.resolve()
    : Promise.all(
        [
          new FontFace('Archivo', `url(${staticFile('fonts/Archivo.ttf')})`, {weight: '100 900', stretch: '62% 125%'}),
          new FontFace('Instrument Serif', `url(${staticFile('fonts/instrument-serif-latin-400-italic.woff2')})`, {style: 'italic'}),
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
const toneColor = (tone?: string) => (tone === 'accent' ? T.accent : tone === 'blue' ? T.blue : T.ink);
/** "*word*" → orange italic serif runs */
const Rich: React.FC<{text: string; size: number; weight?: number; color?: string; serifScale?: number}> = ({text, size, weight = 800, color = T.ink, serifScale = 1.08}) => (
  <>
    {text.split(/(\*[^*]+\*)/).filter(Boolean).map((p, i) =>
      p.startsWith('*') ? (
        <span key={i} style={{fontFamily: SERIF, fontStyle: 'italic', fontWeight: 400, fontSize: size * serifScale, color: T.accent, letterSpacing: 0}}>
          {p.slice(1, -1)}
        </span>
      ) : (
        <span key={i} style={{fontFamily: GROTESK, fontWeight: weight, fontSize: size, color, letterSpacing: -size * 0.035}}>
          {p}
        </span>
      ),
    )}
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

/** where the ball is at time t (seconds) */
const ball = (t: number): {x: number; y: number; s: number; o: number} => {
  if (t < 6) return {...pend(t), s: 1, o: 1};
  if (t < 6.4) {
    // string snaps: ball flies up to the centre
    const k = ease(t, 6, 6.4, Easing.out(Easing.back(1.4)));
    const p0 = pend(6);
    const c = {x: 160, y: 520};
    const u = Math.min(1, k);
    const x = (1 - u) ** 2 * p0.x + 2 * (1 - u) * u * c.x + u * u * APEX.x + (k - u) * 0;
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
  // final drop + bounce
  const d = t - 18.5;
  const fallT = 0.32;
  let y;
  if (d < fallT) y = lerp(-60, 765, (d / fallT) ** 2);
  else {
    const b = d - fallT;
    y = 765 - Math.abs(Math.sin(b * 9)) * 90 * Math.exp(-b * 6);
  }
  return {x: 540, y, s: 1, o: 1};
};

const BALL_R = 28;
const Ball: React.FC<{t: number; dark: number}> = ({t, dark}) => {
  const b = ball(t);
  if (b.o <= 0) return null;
  const r = BALL_R * b.s;
  // motion-blur ghosts
  const ghosts = [1, 2, 3, 4, 5, 6].map((k) => ({...ball(t - k * 0.012), k}));
  const speed = Math.hypot(b.x - ghosts[2].x, b.y - ghosts[2].y);
  const glow = 30 + dark * 50;
  return (
    <>
      {/* contact shadow on the paper */}
      {dark < 0.5 && <div style={{position: 'absolute', left: b.x - r + 16, top: b.y - r + 22, width: r * 2, height: r * 2, borderRadius: '50%', background: 'rgba(60,40,20,0.22)', filter: 'blur(10px)', opacity: b.o}} />}
      {speed > 6 &&
        ghosts.map((g) => (
          <div key={g.k} style={{position: 'absolute', left: g.x - r, top: g.y - r * 0.8, width: r * 2, height: r * 1.6, borderRadius: '50%', background: T.accent, opacity: 0.16 * (1 - g.k / 7) * Math.min(1, speed / 30), filter: 'blur(6px)'}} />
        ))}
      <div
        style={{
          position: 'absolute',
          left: b.x - r,
          top: b.y - r,
          width: r * 2,
          height: r * 2,
          borderRadius: '50%',
          background: 'radial-gradient(circle at 35% 30%, #FFB27A 0%, #F86A2C 35%, #D9461A 75%, #B23410 100%)',
          boxShadow: `0 0 ${glow}px ${glow * 0.35}px rgba(248,100,40,${0.35 + dark * 0.35})`,
          opacity: b.o,
        }}
      />
    </>
  );
};

const Rope: React.FC<{t: number}> = ({t}) => {
  if (t >= 6.3) return null;
  if (t >= 6) {
    // snapped: the top half recoils upward and fades
    const k = ease(t, 6, 6.3, Easing.out(Easing.cubic));
    const p = pend(6);
    const mid = {x: lerp(p.x, PIVOT.x, 0.55 + k * 0.45), y: lerp(p.y, PIVOT.y, 0.55 + k * 0.45)};
    return (
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <line x1={PIVOT.x} y1={PIVOT.y} x2={mid.x} y2={mid.y} stroke="#5a5a5a" strokeWidth={2.5} opacity={1 - k} />
      </svg>
    );
  }
  const b = pend(t);
  return (
    <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
      <line x1={PIVOT.x + 30} y1={PIVOT.y} x2={b.x + 16} y2={b.y + 20} stroke="rgba(60,40,20,0.16)" strokeWidth={5} style={{filter: 'blur(3px)'}} />
      <line x1={PIVOT.x} y1={PIVOT.y} x2={b.x} y2={b.y} stroke={T.ink} strokeWidth={3} />
    </svg>
  );
};

// ---------------- backgrounds ----------------
const Paper: React.FC = () => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse 70% 52% at 50% 50%, ${T.cream} 0%, ${T.cream} 45%, ${T.creamEdge} 100%)`}} />
);
const Dark: React.FC<{style?: React.CSSProperties}> = ({style}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse 80% 60% at 50% 40%, #1c1d22 0%, ${T.dark} 55%, #0a0a0c 100%)`, ...style}} />
);

// ---------------- swing text (wiped in by the ball) ----------------
const LINE_Y = [888, 1032];
const SWING_FONT = (size: number) => `900 ${size}px Archivo`;
const pairSize = (pair: [Line, Line]) => {
  const base = 150;
  const widest = Math.max(...pair.map((l) => textW(l.text, SWING_FONT(base), -0.035, base)));
  return Math.min(base, (base * 960) / widest);
};
const Pair: React.FC<{pair: [Line, Line]; clip: string}> = ({pair, clip}) => {
  const size = pairSize(pair);
  return (
    <AbsoluteFill style={{clipPath: clip}}>
      {pair.map((l, i) => (
        <div key={i} style={{position: 'absolute', left: 0, right: 0, top: LINE_Y[i] - size * 0.56, textAlign: 'center', fontFamily: GROTESK, fontWeight: 900, fontSize: size, lineHeight: 1.1, letterSpacing: -size * 0.035, color: toneColor(l.tone), whiteSpace: 'nowrap'}}>
          {l.text}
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

/** the dark diagonal that follows the ball on the last swing */
const DarkWipe: React.FC<{t: number}> = ({t}) => {
  if (t < 5) return null;
  if (t >= 6) return null;
  const bx = pend(t).x;
  const extra = interpolate(t, [5.55, 6], [0, 900], {...clamp, easing: Easing.in(Easing.quad)});
  const edge = (y: number) => bx + 40 + (y - 1080) * 0.42 - extra;
  return <Dark style={{clipPath: `polygon(${edge(0)}px 0, ${W + 2000}px 0, ${W + 2000}px ${H}px, ${edge(H)}px ${H}px)`}} />;
};

// ---------------- spotlight reveal ----------------
const SPOT_Y = [936, 1092];
const SpotText: React.FC<{t: number}> = ({t}) => {
  const base = 150;
  const size = Math.min(base, ...spotlight.lines.map((l) => (base * 960) / textW(l, SWING_FONT(base), -0.035, base)));
  const out = ease(t, 11, 11.45, Easing.in(Easing.cubic));
  return (
    <AbsoluteFill style={{opacity: 1 - out, filter: out ? `blur(${out * 14}px)` : undefined, transform: `translateY(${-out * 40}px)`}}>
      {spotlight.lines.map((l, i) => (
        <div key={i} style={{position: 'absolute', left: 0, right: 0, top: SPOT_Y[i] - size * 0.56, textAlign: 'center', fontFamily: GROTESK, fontWeight: 900, fontSize: size, lineHeight: 1.1, letterSpacing: -size * 0.035, color: T.ink, whiteSpace: 'nowrap'}}>
          {l}
        </div>
      ))}
      <div style={{position: 'absolute', left: 0, right: 0, top: 1280 - 125, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 210, lineHeight: 1.1, color: T.accent}}>{spotlight.italic}</div>
    </AbsoluteFill>
  );
};
const Spotlight: React.FC<{t: number}> = ({t}) => {
  if (t < 7.05 || t >= 11.5) return null;
  const flood = ease(t, 9.0, 9.3, Easing.inOut(Easing.quad));
  const open = ease(t, 7.05, 7.35, Easing.out(Easing.cubic));
  const widen = ease(t, 8.75, 9.15, Easing.in(Easing.cubic));
  const w = open * 11 + widen * 70; // half-angle (deg)
  const phi = 24 * Math.sin((2 * Math.PI * (t - 7.05)) / 1.7) * (1 - widen);
  const c = 180 - phi;
  const f = 1.2;
  const mask = `conic-gradient(from ${c - w}deg at ${APEX.x}px ${APEX.y + 8}px, transparent 0deg, black ${f}deg, black ${2 * w - f}deg, transparent ${2 * w}deg, transparent 360deg)`;
  const lit = (
    <>
      <Paper />
      <AbsoluteFill style={{background: `radial-gradient(circle at ${APEX.x}px ${APEX.y}px, rgba(255,250,235,0.35) 0%, rgba(0,0,0,0) 30%, rgba(20,15,5,0.35) 100%)`, opacity: 1 - flood}} />
      <SpotText t={t} />
    </>
  );
  return (
    <>
      <AbsoluteFill style={{WebkitMaskImage: mask, maskImage: mask}}>{lit}</AbsoluteFill>
      {flood > 0 && <AbsoluteFill style={{opacity: flood}}>{lit}</AbsoluteFill>}
    </>
  );
};

/** the small brand tag under the spotlight line */
const BrandTag: React.FC<{t: number}> = ({t}) => {
  const k = ease(t, 9.55, 9.9, Easing.out(Easing.cubic)) * (1 - ease(t, 11, 11.3));
  if (k <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1545, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 14, opacity: k, transform: `translateY(${(1 - k) * 20}px)`}}>
      <div style={{width: 14, height: 14, borderRadius: 7, background: T.accent}} />
      <div style={{fontFamily: GROTESK, fontWeight: 800, fontSize: 40, letterSpacing: -1, color: T.ink}}>
        {brand.name}
        <span style={{color: T.accent}}> {brand.suffix}</span>
      </div>
    </div>
  );
};

// ---------------- how it works ----------------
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
  const trackTop = NODES[0];
  const trackBot = NODES[2];
  const fill = t > 11.6 ? Math.min(trackBot, by) : trackTop;
  const trackK = ease(t, 11.2, 11.7, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill style={{opacity: 1 - outK, filter: outK ? `blur(${outK * 10}px)` : undefined}}>
      <Reveal k={titleK} style={{position: 'absolute', left: 84, top: 372}}>
        <div style={{lineHeight: 1.1, whiteSpace: 'nowrap'}}>
          <Rich text={steps.title} size={104} weight={800} serifScale={1.12} />
        </div>
      </Reveal>
      {/* timeline */}
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <line x1={NODE_X} y1={trackTop} x2={NODE_X} y2={lerp(trackTop, trackBot, trackK)} stroke="#C9C0A6" strokeWidth={3} />
        <line x1={NODE_X} y1={trackTop} x2={NODE_X} y2={fill} stroke={T.accent} strokeWidth={4} />
        {NODES.map((y, i) => (
          <circle key={i} cx={NODE_X} cy={y} r={11} fill={T.cream} stroke={by >= y - 2 && t > 11.6 ? T.accent : '#C9C0A6'} strokeWidth={3} opacity={ease(t, 11.3 + i * 0.12, 11.5 + i * 0.12)} />
        ))}
      </svg>
      {steps.items.map((s, i) => {
        const s0 = STEP_START[i];
        if (t < s0 - 0.25) return null;
        const k = ease(t, s0 - 0.2, s0 + 0.2, Easing.out(Easing.cubic));
        const dim = i < 2 ? ease(t, i === 0 ? 13.5 : 15.5, i === 0 ? 13.8 : 15.8) : 0;
        const y = NODES[i];
        return (
          <div key={i} style={{position: 'absolute', left: 228, top: y - 74, width: 800, opacity: 1 - dim * 0.6}}>
            <Reveal k={k}>
              <div style={{fontFamily: MONO, fontWeight: 600, fontSize: 26, letterSpacing: 3, color: T.accent}}>{s.label}</div>
            </Reveal>
            <Reveal k={ease(t, s0 - 0.12, s0 + 0.28, Easing.out(Easing.cubic))} style={{marginTop: -6}}>
              <div style={{lineHeight: 1.12, whiteSpace: 'nowrap'}}>
                <Rich text={s.title} size={74} weight={800} serifScale={1.1} />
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
const Check: React.FC<{color?: string}> = ({color = T.accent}) => <span style={{color, marginRight: 14}}>✓</span>;
const StepBox: React.FC<{t: number; s0: number; item: (typeof steps.items)[number]}> = ({t, s0, item}) => {
  const appear = ease(t, s0 + 0.15, s0 + 0.4, Easing.out(Easing.back(1.6)));
  if (appear <= 0) return null;
  const darkOn = t > s0 + 0.5;
  if (item.kind === 'chip') {
    const done = t > s0 + 1.45;
    const typed = type(item.text, t, s0 + 0.55, 18);
    const label = done ? (
      <>
        <Check />
        {item.done}
      </>
    ) : (
      <>
        {typed}
        <span style={{opacity: Math.floor(t * 4) % 2 ? 1 : 0}}>▍</span>
      </>
    );
    return (
      <div style={{display: 'inline-flex', alignItems: 'center', height: 74, minWidth: 110, padding: '0 28px', borderRadius: 12, background: darkOn ? T.ink : '#8E887A', transform: `scale(${appear})`, transformOrigin: 'left center', fontFamily: MONO, fontSize: 30, color: '#F2EEE2', whiteSpace: 'nowrap'}}>
        {darkOn ? label : null}
      </div>
    );
  }
  if (item.kind === 'prompt') {
    const typed = type(item.text, t, s0 + 0.45, 62);
    return (
      <div style={{width: 780, minHeight: 74, padding: '20px 28px', boxSizing: 'border-box', borderRadius: 14, background: '#FBF9F3', boxShadow: '0 10px 30px rgba(80,60,20,0.12)', transform: `scale(${appear})`, transformOrigin: 'left center', fontFamily: 'Inter, sans-serif', fontWeight: 600, fontSize: 32, lineHeight: 1.35, color: T.ink}}>
        {typed}
        {typed.length < item.text.length && <span style={{opacity: Math.floor(t * 4) % 2 ? 1 : 0}}>▍</span>}
      </div>
    );
  }
  const p = ease(t, s0 + 0.55, s0 + 1.25, Easing.inOut(Easing.quad));
  const done = t > s0 + 1.4;
  return (
    <div style={{position: 'relative', width: 780, height: 84, borderRadius: 12, overflow: 'hidden', background: darkOn ? T.ink : '#8E887A', transform: `scale(${appear})`, transformOrigin: 'left center', fontFamily: MONO, fontSize: 30, color: '#F2EEE2'}}>
      {darkOn && (
        <>
          <div style={{position: 'absolute', left: 28, top: 20}}>{item.text}</div>
          <div style={{position: 'absolute', right: 28, top: 20, color: done ? T.accent : '#F2EEE2'}}>{done ? <><Check />{item.done}</> : `${Math.round(p * 100)}%`}</div>
          <div style={{position: 'absolute', left: 0, bottom: 0, height: 8, width: `${p * 100}%`, background: done ? '#F2EEE2' : T.accent}} />
        </>
      )}
    </div>
  );
};

// ---------------- end card ----------------
const EndCard: React.FC<{t: number}> = ({t}) => {
  if (t < 17.95) return null;
  const size = 150;
  const full = `${brand.name} ${brand.suffix}`;
  const wMark = textW(brand.name, `800 ${size}px Archivo`, -0.04, size) + textW(' ' + brand.suffix, `italic 400 ${size * 1.1}px "Instrument Serif"`, 0, size);
  const fit = Math.min(1, 900 / wMark);
  const letters = full.split('');
  const pillK = ease(t, 19.0, 19.35, Easing.out(Easing.back(1.8)));
  const arrowK = ease(t, 19.3, 19.6, Easing.out(Easing.cubic));
  const footK = ease(t, 19.45, 19.8, Easing.out(Easing.cubic));
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', left: 0, right: 0, top: 915 - size * fit * 0.62, display: 'flex', justifyContent: 'center', overflow: 'hidden', paddingBottom: 30}}>
        {letters.map((ch, i) => {
          const serif = i > brand.name.length;
          const k = ease(t, 18.0 + i * 0.022, 18.35 + i * 0.022, Easing.out(Easing.cubic));
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                whiteSpace: 'pre',
                transform: `translateY(${(1 - k) * 120}%)`,
                fontFamily: serif ? SERIF : GROTESK,
                fontStyle: serif ? 'italic' : 'normal',
                fontWeight: serif ? 400 : 800,
                fontSize: (serif ? size * 1.1 : size) * fit,
                letterSpacing: serif ? 0 : -size * fit * 0.04,
                color: serif ? T.accent : T.ink,
                lineHeight: 1.15,
              }}
            >
              {ch === ' ' ? ' ' : ch}
            </span>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1131 - 66, display: 'flex', justifyContent: 'center'}}>
        <div style={{height: 132, padding: '0 54px', borderRadius: 66, background: T.ink, display: 'flex', alignItems: 'center', gap: 18, transform: `scale(${pillK})`, opacity: Math.min(1, pillK * 3), whiteSpace: 'nowrap'}}>
          <span style={{fontFamily: GROTESK, fontWeight: 700, fontSize: 42, color: '#F2EEE2'}}>{end.pill.before}</span>
          <span style={{fontFamily: SERIF, fontStyle: 'italic', fontSize: 78, color: T.accent, lineHeight: 1}}>{end.pill.word}</span>
          <span style={{fontFamily: GROTESK, fontWeight: 700, fontSize: 42, color: '#F2EEE2'}}>{end.pill.after}</span>
        </div>
      </div>
      <svg width={70} height={90} viewBox="0 0 70 90" style={{position: 'absolute', left: 505, top: 1240 + Math.sin(t * 5) * 6 * arrowK, opacity: arrowK}}>
        <path d="M35 6 V80 M10 56 L35 82 L60 56" fill="none" stroke={T.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1360, textAlign: 'center', fontFamily: MONO, fontSize: 30, color: '#6F6A5E', opacity: footK, transform: `translateY(${(1 - footK) * 14}px)`}}>{end.footer}</div>
    </AbsoluteFill>
  );
};
/** soft orange halo behind the ball on the light scenes */
const Halo: React.FC<{t: number}> = ({t}) => {
  const k = ease(t, 9.15, 9.6) * (1 - ease(t, 10.9, 11.2)) + ease(t, 18.7, 19.1);
  if (k <= 0) return null;
  const b = ball(t);
  return <div style={{position: 'absolute', left: b.x - 260, top: b.y - 260, width: 520, height: 520, borderRadius: '50%', background: 'radial-gradient(circle, rgba(248,120,60,0.30) 0%, rgba(248,120,60,0.10) 40%, rgba(248,120,60,0) 70%)', opacity: k}} />;
};

// ---------------- main ----------------
export const Main: React.FC = () => {
  const ready = useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (!ready) return <AbsoluteFill style={{background: T.cream}} />;
  const darkness = t < 6 ? 0 : t < 9.3 ? 1 - ease(t, 9.0, 9.3) : 0;
  return (
    <AbsoluteFill style={{background: T.cream, overflow: 'hidden'}}>
      <Paper />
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
      <div style={{position: 'absolute', left: 78, top: 112, fontFamily: MONO, fontSize: 28, color: darkness > 0.5 ? '#5C5C62' : T.muted}}>{brand.handle}</div>
      <Audio src={staticFile('audio/track.wav')} />
    </AbsoluteFill>
  );
};
