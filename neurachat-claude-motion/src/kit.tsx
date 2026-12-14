// Shared look + motion helpers for the motion-principles edit.
import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, Easing, interpolate, staticFile} from 'remotion';
import timing from './timing.json';

export const FPS = 30;
export const TM = timing;
export const S = timing.S;

export const C = {
  board: '#0C2A22',
  board2: '#071B16',
  grid: 'rgba(120,220,180,0.09)',
  gridMajor: 'rgba(120,220,180,0.16)',
  lime: '#D4FF3A',
  purple: '#7B3BFF',
  purpleDeep: '#2C1487',
  blue: '#2148F5',
  sky1: '#2F7FE0',
  sky2: '#9CCBF7',
  win: '#C3C3C3',
  winDark: '#808080',
  navy: '#0B1F94',
  paper: '#FFFFFF',
  ink: '#111111',
  sub: '#5F6368',
  line: '#E2E2E2',
  wa: '#25D366',
  claude: '#D97757',
};

// ---------------- fonts ----------------
export const COND = 'Oswald, sans-serif';
export const SANS = 'Inter, sans-serif';
export const MONO = '"Geist Mono", monospace';
let ready = false;
const fontsP =
  typeof document === 'undefined'
    ? Promise.resolve()
    : Promise.all(
        [
          new FontFace('Oswald', `url(${staticFile('fonts/oswald-latin-500-normal.woff2')})`, {weight: '500'}),
          new FontFace('Oswald', `url(${staticFile('fonts/oswald-latin-700-normal.woff2')})`, {weight: '700'}),
          new FontFace('Inter', `url(${staticFile('fonts/Inter.ttf')})`, {weight: '100 900'}),
          new FontFace('Geist Mono', `url(${staticFile('fonts/GeistMono.ttf')})`, {weight: '100 900'}),
        ].map((f) => f.load().then((ff) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(ff))),
      ).then(() => {
        ready = true;
      });
export const useFonts = () => {
  const [ok, setOk] = useState(ready);
  const [h] = useState(() => (ready ? null : delayRender('fonts')));
  useEffect(() => {
    fontsP.then(() => {
      setOk(true);
      if (h !== null) continueRender(h);
    });
  }, [h]);
  return ok;
};

// ---------------- motion (principles live here) ----------------
const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
/** slow in / slow out */
export const ease = (t: number, a: number, b: number, e = Easing.inOut(Easing.cubic)) => interpolate(t, [a, b], [0, 1], {...cl, easing: e});
export const outE = (t: number, a: number, b: number) => ease(t, a, b, Easing.out(Easing.cubic));
/** overshoot: follow-through on arrival */
export const back = (t: number, a: number, d = 0.45, s = 1.8) => ease(t, a, a + d, Easing.out(Easing.back(s)));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** damped spring wobble 0→1 with settle (follow-through / overlapping action) */
export const spring = (t: number, a: number, f = 2.2, damp = 6) => {
  if (t <= a) return 0;
  const x = t - a;
  return 1 - Math.exp(-damp * x) * Math.cos(2 * Math.PI * f * x);
};
/** anticipation: small dip the opposite way before the move */
export const antic = (t: number, a: number, d = 0.5, dip = 0.18) => {
  if (t < a) return 0;
  const k = (t - a) / d;
  if (k < 0.3) return -dip * Math.sin((k / 0.3) * Math.PI * 0.5);
  return lerp(-dip, 1, Easing.out(Easing.back(1.6))(Math.min(1, (k - 0.3) / 0.7)));
};
/** squash & stretch scale pair for an impact at time a */
export const squash = (t: number, a: number, amt = 0.25) => {
  if (t < a || t > a + 0.45) return {sx: 1, sy: 1};
  const k = (t - a) / 0.45;
  const v = Math.exp(-k * 5) * Math.cos(k * Math.PI * 3) * amt;
  return {sx: 1 + v, sy: 1 - v};
};
/** point on a quadratic arc */
export const arc = (k: number, p0: [number, number], p1: [number, number], p2: [number, number]): [number, number] => {
  const u = 1 - k;
  return [u * u * p0[0] + 2 * u * k * p1[0] + k * k * p2[0], u * u * p0[1] + 2 * u * k * p1[1] + k * k * p2[1]];
};
/** defocus transition: blur + scale in, blur + scale out */
export const defocus = (t: number, a: number, b: number, d = 0.35): React.CSSProperties => {
  const i = ease(t, a, a + d);
  const o = ease(t, b - d, b);
  const blur = (1 - i) * 26 + o * 26;
  return {filter: blur > 0.2 ? `blur(${blur}px)` : undefined, opacity: Math.min(i * 1.6, 1 - o * 0.9), transform: `scale(${lerp(1.12, 1, i) * lerp(1, 0.94, o)})`};
};
export const typed = (s: string, t: number, a: number, cps = 22) => s.slice(0, Math.max(0, Math.floor((t - a) * cps)));
export const abs = (x: number, y: number, st: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: x, top: y, ...st});

// ---------------- backgrounds ----------------
export const Board: React.FC<{t: number}> = ({t}) => (
  <div style={{position: 'absolute', inset: 0, background: `radial-gradient(120% 80% at 50% 40%, ${C.board} 0%, ${C.board2} 100%)`, overflow: 'hidden'}}>
    <div
      style={{
        position: 'absolute',
        inset: -200,
        backgroundImage: `linear-gradient(${C.gridMajor} 2px, transparent 2px), linear-gradient(90deg, ${C.gridMajor} 2px, transparent 2px), linear-gradient(${C.grid} 1px, transparent 1px), linear-gradient(90deg, ${C.grid} 1px, transparent 1px)`,
        backgroundSize: '200px 200px, 200px 200px, 40px 40px, 40px 40px',
        transform: `translateY(${(t * 6) % 40}px)`,
      }}
    />
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      {[520, 760, 1000].map((r) => (
        <circle key={r} cx={540} cy={2050} r={r} fill="none" stroke="rgba(120,220,180,0.10)" strokeWidth={2} strokeDasharray="4 14" />
      ))}
      {[15, 30, 45, 60, 75].map((a) => {
        const rad = (a * Math.PI) / 180;
        return (
          <text key={a} x={540 - Math.cos(rad) * 1000} y={2050 - Math.sin(rad) * 1000} fill="rgba(120,220,180,0.18)" fontFamily={COND} fontSize={26}>
            {a}°
          </text>
        );
      })}
    </svg>
    <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(90% 70% at 50% 45%, transparent 55%, rgba(0,0,0,0.55) 100%)'}} />
  </div>
);

export const Sky: React.FC<{t: number}> = ({t}) => (
  <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${C.sky1} 0%, ${C.sky2} 78%)`, overflow: 'hidden'}}>
    {[
      {x: 80, y: 210, s: 1},
      {x: 640, y: 120, s: 0.8},
      {x: 760, y: 1240, s: 1.2},
      {x: -60, y: 1100, s: 0.9},
    ].map((c, i) => (
      <div key={i} style={abs(((c.x + t * (8 + i * 3) + 300) % 1500) - 300, c.y, {transform: `scale(${c.s})`, transformOrigin: 'left top'})}>
        {[
          [0, 40, 150, 70],
          [70, 0, 160, 110],
          [180, 30, 150, 80],
        ].map(([x, y, w, h], j) => (
          <div key={j} style={abs(x, y, {width: w, height: h, borderRadius: h, background: 'rgba(255,255,255,0.9)'})} />
        ))}
      </div>
    ))}
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      <path d="M0 1600 Q 260 1480 540 1560 T 1080 1530 V1920 H0Z" fill="#6DB35A" />
      <path d="M0 1700 Q 300 1620 620 1690 T 1080 1660 V1920 H0Z" fill="#4E9A43" />
      {Array.from({length: 14}, (_, i) => {
        const x = 30 + i * 78 + (i % 3) * 12;
        const h = 150 + ((i * 37) % 90);
        const y = 1640 + ((i * 23) % 40);
        return <path key={i} d={`M${x} ${y - h} L${x - 40} ${y} H${x + 40}Z`} fill={i % 2 ? '#2F6B34' : '#285C2D'} />;
      })}
    </svg>
  </div>
);

// ---------------- props ----------------
export const Cursor: React.FC<{x: number; y: number; press?: number}> = ({x, y, press = 0}) => (
  <svg width={60} height={70} viewBox="0 0 24 28" style={abs(x - 6, y - 4, {transform: `scale(${1 - press * 0.18})`, transformOrigin: '6px 4px', filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.35))'})}>
    <path d="M3 2 L3 22 L8.5 17 L12 25 L15.5 23.5 L12 16 L19.5 16 Z" fill="#fff" stroke="#111" strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);

/** purple playing card (original design) */
export const PlayCard: React.FC<{w?: number; face?: React.ReactNode; style?: React.CSSProperties}> = ({w = 200, face, style}) => {
  const h = w * 1.42;
  return (
    <div style={{width: w, height: h, borderRadius: w * 0.09, boxSizing: 'border-box', position: 'absolute', ...style}}>
      {face ? (
        <div style={{position: 'absolute', inset: 0, borderRadius: w * 0.09, background: '#FBF6EA', border: `${w * 0.03}px solid #E7DFC9`, boxShadow: '0 20px 40px rgba(0,0,0,0.4)', overflow: 'hidden'}}>{face}</div>
      ) : (
        <div style={{position: 'absolute', inset: 0, borderRadius: w * 0.09, background: C.purpleDeep, border: `${w * 0.035}px solid #A77BFF`, boxShadow: `0 0 ${w * 0.15}px rgba(140,90,255,0.65), 0 20px 40px rgba(0,0,0,0.45)`}}>
          <svg width="100%" height="100%" viewBox="0 0 100 142" preserveAspectRatio="none">
            <rect x={9} y={9} width={82} height={124} rx={6} fill="none" stroke="#8E63FF" strokeWidth={1.6} />
            <rect x={15} y={15} width={70} height={112} rx={4} fill="none" stroke="#6A3BE8" strokeWidth={1} />
            <path d="M50 30 L72 71 L50 112 L28 71Z" fill="none" stroke="#B794FF" strokeWidth={1.6} />
            <path d="M50 46 L63 71 L50 96 L37 71Z" fill="#5A2AD8" stroke="#B794FF" strokeWidth={1} />
            {[22, 120].map((y) => [22, 78].map((x) => <circle key={`${x}${y}`} cx={x} cy={y} r={3} fill="#B794FF" />))}
          </svg>
        </div>
      )}
    </div>
  );
};
