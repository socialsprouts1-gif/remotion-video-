// Motion toolkit: a virtual camera with motion blur, punch-ins, screen shake, RGB split,
// particles, impact bursts, light sweeps and kinetic type.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ease, mix, prog, rand} from './anim';

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

// ── Camera ────────────────────────────────────────────────────────────────
export type CamKey = {at: number; s?: number; x?: number; y?: number; r?: number; rx?: number; ry?: number};
type CamV = {s: number; x: number; y: number; r: number; rx: number; ry: number};
const PROPS = ['s', 'x', 'y', 'r', 'rx', 'ry'] as const;
const DEF: CamV = {s: 1, x: 0, y: 0, r: 0, rx: 0, ry: 0};

/** Piecewise eased camera: each key holds its values until the next key. */
export const camAt = (f: number, keys: CamKey[]): CamV => {
  const out = {...DEF};
  for (const p of PROPS) {
    let last = DEF[p];
    const pts: [number, number][] = keys.map((k) => {
      if (k[p] !== undefined) last = k[p] as number;
      return [k.at, last];
    });
    if (f <= pts[0][0]) {
      out[p] = pts[0][1];
      continue;
    }
    let v = pts[pts.length - 1][1];
    for (let i = 0; i < pts.length - 1; i++) {
      const [a, va] = pts[i];
      const [b, vb] = pts[i + 1];
      if (f >= a && f <= b) {
        v = va + (vb - va) * (b === a ? 1 : ease.inOut((f - a) / (b - a)));
        break;
      }
    }
    out[p] = v;
  }
  return out;
};

export type Shake = {x: number; y: number; r: number};
export const shake = (f: number, at: number, amp = 16, dur = 14): Shake => {
  const t = f - at;
  if (t < 0 || t > dur) return {x: 0, y: 0, r: 0};
  const k = amp * Math.pow(1 - t / dur, 2);
  return {x: (rand(at * 7 + t) - 0.5) * 2 * k, y: (rand(at * 13 + t + 99) - 0.5) * 2 * k, r: (rand(at + t * 3 + 7) - 0.5) * k * 0.1};
};
export const addShakes = (...s: Shake[]): Shake => s.reduce((a, b) => ({x: a.x + b.x, y: a.y + b.y, r: a.r + b.r}), {x: 0, y: 0, r: 0});

/** A quick scale punch: rises in 3 frames, settles over `dur`. */
export const punch = (f: number, at: number, amt = 0.06, dur = 16) => {
  if (f < at) return 0;
  return amt * Math.min(1, (f - at) / 3) * (1 - prog(f, at + 3, dur, ease.out));
};
export const punches = (f: number, ats: number[], amt = 0.06, dur = 16) => ats.reduce((a, at) => a + punch(f, at, amt, dur), 0);

export const Cam: React.FC<{f: number; keys: CamKey[]; children: React.ReactNode; punch?: number; shake?: Shake; blur?: number; rgb?: number}> = ({f, keys, children, punch: pu = 0, shake: sh, blur = 1, rgb: rg = 0}) => {
  const a = camAt(f, keys);
  const b = camAt(f - 1, keys);
  const v = Math.abs(a.x - b.x) + Math.abs(a.y - b.y) + Math.abs(a.s - b.s) * 900 + (Math.abs(a.r - b.r) + Math.abs(a.rx - b.rx) + Math.abs(a.ry - b.ry)) * 18;
  const bl = Math.min(14, Math.max(0, v - 5) * 0.35) * blur;
  const s = sh ?? {x: 0, y: 0, r: 0};
  const filters = [bl > 0.4 ? `blur(${bl.toFixed(2)}px)` : '', rgbSplit(rg)].filter(Boolean).join(' ');
  return (
    <AbsoluteFill style={{perspective: 2200}}>
      <AbsoluteFill style={{transform: `translate(${a.x + s.x}px, ${a.y + s.y}px) scale(${a.s * (1 + pu)}) rotate(${a.r + s.r}deg) rotateX(${a.rx}deg) rotateY(${a.ry}deg)`, filter: filters || undefined}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

// ── Hits ──────────────────────────────────────────────────────────────────
/** Chromatic aberration as two tinted offset ghosts. */
// kept subtle: a clean, professional hit rather than a heavy glitch
export const rgbSplit = (k0: number) => {
  const k = k0 * 0.45;
  return k < 0.4 ? '' : `drop-shadow(${k.toFixed(1)}px 0 0 rgba(255,60,90,0.5)) drop-shadow(${(-k).toFixed(1)}px 0 0 rgba(60,200,255,0.5))`;
};
export const hit = (f: number, at: number, k = 12, dur = 10) => (f < at ? 0 : k * (1 - clamp01((f - at) / dur)));

export const Flash: React.FC<{f: number; at: number; dur?: number; color?: string; max?: number}> = ({f, at, dur = 6, color = '#fff', max = 0.85}) => {
  const t = f - at;
  if (t < 0 || t > dur) return null;
  return <AbsoluteFill style={{background: color, opacity: max * 0.55 * (1 - t / dur), mixBlendMode: 'screen', pointerEvents: 'none'}} />;
};

/** Shockwave ring + sparks radiating from a point. */
export const Burst: React.FC<{f: number; at: number; x: number; y: number; n?: number; r?: number; color?: string; ring?: boolean}> = ({f, at, x, y, n = 18, r = 420, color = '#F26A2E', ring = true}) => {
  const t = f - at;
  if (t < 0 || t > 28) return null;
  const p = ease.out(t / 28);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible'}}>
      {ring && <circle cx={x} cy={y} r={mix(p, 30, r * 1.25)} fill="none" stroke={color} strokeWidth={mix(p, 16, 1)} opacity={1 - p} />}
      {Array.from({length: n}).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + rand(at + i) * 0.4;
        const d = r * (0.5 + rand(at * 3 + i) * 0.6);
        const d0 = d * mix(p, 0.08, 0.75);
        const d1 = d * mix(p, 0.2, 1);
        return <line key={i} x1={x + Math.cos(a) * d0} y1={y + Math.sin(a) * d0} x2={x + Math.cos(a) * d1} y2={y + Math.sin(a) * d1} stroke={i % 3 ? '#fff' : color} strokeWidth={mix(p, 7, 1)} strokeLinecap="round" opacity={1 - p} />;
      })}
    </svg>
  );
};

/** A diagonal light band sweeping across. */
export const Sweep: React.FC<{f: number; at: number; dur?: number; width?: number; o?: number}> = ({f, at, dur = 26, width = 260, o = 0.35}) => {
  const t = f - at;
  if (t < 0 || t > dur) return null;
  const x = mix(ease.inOut(t / dur), -1600, 1600);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden', mixBlendMode: 'screen'}}>
      <div style={{position: 'absolute', left: 540 - width / 2, top: -600, width, height: 3100, transform: `translateX(${x}px) rotate(22deg)`, background: `linear-gradient(90deg, transparent, rgba(255,255,255,${o}), transparent)`}} />
    </AbsoluteFill>
  );
};

/** Drifting dust motes with depth. */
export const Dust: React.FC<{f: number; n?: number; color?: string; seed?: number; speed?: number}> = ({f, n = 36, color = '#F26A2E', seed = 1, speed = 1}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    {Array.from({length: n}).map((_, i) => {
      const z = 0.25 + rand(seed * 100 + i) * 0.75;
      const x = rand(seed * 200 + i) * 1080 + Math.sin((f + i * 40) / 90) * 30 * z;
      const y = ((((rand(seed * 300 + i) * 2100 - f * speed * (0.5 + z * 1.5)) % 2100) + 2100) % 2100) - 90;
      const s = 2 + z * 5;
      const lime = i % 3 === 0;
      return <div key={i} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: s, background: lime ? color : 'rgba(245,246,247,0.6)', opacity: 0.12 + z * 0.4, filter: z < 0.5 ? 'blur(1.5px)' : undefined, boxShadow: lime ? `0 0 ${10 * z}px ${color}` : undefined}} />;
    })}
  </AbsoluteFill>
);

// ── Type ──────────────────────────────────────────────────────────────────
/** A line that rises out of a mask. */
export const Rise: React.FC<{f: number; at: number; dur?: number; children: React.ReactNode; style?: React.CSSProperties; out?: number}> = ({f, at, dur = 16, children, style, out}) => {
  const p = prog(f, at, dur, ease.out);
  const o = out !== undefined ? prog(f, out, 12, ease.in) : 0;
  return (
    <div style={{overflow: 'hidden', paddingBottom: '0.12em', marginBottom: '-0.12em', ...style}}>
      <div style={{transform: `translateY(${(1 - p) * 115 - o * 115}%) rotate(${(1 - p) * 5}deg)`, transformOrigin: '0 100%'}}>{children}</div>
    </div>
  );
};

/** Per-character 3-D flip-in. */
export const Chars: React.FC<{text: string; f: number; at: number; stagger?: number; style?: React.CSSProperties; dur?: number}> = ({text, f, at, stagger = 1.6, style, dur = 18}) => (
  <div style={{perspective: 900, whiteSpace: 'nowrap', ...style}}>
    {[...text].map((ch, i) => {
      const p = prog(f, at + i * stagger, dur, ease.out);
      return (
        <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', opacity: clamp01(p * 1.8), transform: `translateY(${(1 - p) * 0.35}em) rotateX(${(1 - p) * -100}deg) scale(${mix(p, 1.25, 1)})`, transformOrigin: '50% 100% -0.2em', filter: p < 0.7 ? `blur(${(1 - p) * 6}px)` : undefined}}>
          {ch}
        </span>
      );
    })}
  </div>
);

/** Rolling counter with vertical motion blur while it moves fast. */
export const motionBlurY = (f: number, val: (f: number) => number, k = 0.5) => {
  const v = Math.abs(val(f) - val(f - 1));
  return v > 0.01 ? `blur(${Math.min(6, v * k).toFixed(2)}px)` : undefined;
};
