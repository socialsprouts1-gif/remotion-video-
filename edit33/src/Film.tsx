import React from 'react';
import {AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import edit from './edit.json';
import heads from './heads.json';

// ---------------------------------------------------------------- fonts (Inter for the white type, Anton for the gold condensed heroes)
const FONTS = `
@font-face{font-family:'Int';src:url(${staticFile('fonts/inter-latin-500-normal.woff2')}) format('woff2');font-weight:500;}
@font-face{font-family:'Int';src:url(${staticFile('fonts/inter-latin-700-normal.woff2')}) format('woff2');font-weight:700;}
@font-face{font-family:'Int';src:url(${staticFile('fonts/inter-latin-900-normal.woff2')}) format('woff2');font-weight:900;}
@font-face{font-family:'Ant';src:url(${staticFile('fonts/anton-latin-400-normal.woff2')}) format('woff2');font-weight:400;}
`;

const WORDS = edit.words;
const W = (i: number) => WORDS[i].s;
const VIDEO_END = edit.video;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const outQ = Easing.out(Easing.cubic);
const word = (i: number) => WORDS[i].w.replace(/[.,]/g, '');
const words = (a: number, b: number) => Array.from({length: b - a + 1}, (_, k) => word(a + k));

const GOLD = 'linear-gradient(180deg, #FFE48A 0%, #FFC21A 38%, #FF9A00 72%, #FF7A00 100%)';
const GOLD_SOLID = '#FFA31A';
const SOFT = 'drop-shadow(0 6px 18px rgba(0,0,0,0.35))';

// ---------------------------------------------------------------- element specs
type El =
  | {k: 'small'; w: number[]; y: number; x0: number; x1: number; size?: number; gold?: number[]; vertical?: {x: number}}
  | {k: 'flip'; w: number[]; t?: string; y: number; x?: number; size: number; align?: 'center' | 'left' | 'right'}
  | {k: 'hero'; w: number; t: string; y: number; x?: number; size: number; back?: boolean}
  | {k: 'arc'; w: number[]; t?: string[]; gold?: number[]; cx: number; cy: number; r: number; size: number; under?: boolean}
  | {k: 'swoosh'; w: number[]; t?: string; y: number; size: number; rise?: number}
  | {k: 'tag'; w: number; t: string; x: number; y: number; size: number; rot: number; star?: boolean};
type Group = {on: number; off: number; zoom: number; dir: 1 | -1; els: El[]};

const G: Group[] = [
  {on: W(0) - 0.06, off: W(3) - 0.08, zoom: 1.0, dir: -1, els: [
    {k: 'small', w: [0, 0], y: 150, x0: 130, x1: 600},
    {k: 'small', w: [2, 2], y: 150, x0: 760, x1: 950},
    {k: 'hero', w: 1, t: 'BUSINESS', y: 185, size: 250, back: true},
  ]},
  {on: W(3) - 0.06, off: W(7) - 0.08, zoom: 1.1, dir: 1, els: [
    {k: 'flip', w: [3, 3], y: 70, size: 190},
    {k: 'flip', w: [4, 4], y: 245, size: 190},
    {k: 'arc', w: [5, 6], gold: [6], cx: 540, cy: 560, r: 420, size: 104, under: true},
  ]},
  {on: W(7) - 0.06, off: W(10) - 0.08, zoom: 1.0, dir: -1, els: [
    {k: 'arc', w: [7, 8], cx: 558, cy: 720, r: 270, size: 60},
    {k: 'tag', w: 9, t: 'CUSTOMER', x: 540, y: 190, size: 150, rot: -5},
  ]},
  {on: W(10) - 0.06, off: W(14) - 0.08, zoom: 1.08, dir: 1, els: [
    {k: 'flip', w: [10, 11], y: 90, size: 116},
    {k: 'flip', w: [12, 12], y: 225, size: 150},
    {k: 'hero', w: 13, t: 'ATTENTION', y: 395, size: 225, back: true},
  ]},
  {on: W(14) - 0.06, off: W(20) - 0.1, zoom: 1.0, dir: -1, els: [
    {k: 'arc', w: [14, 16], gold: [16], cx: 554, cy: 660, r: 330, size: 66},
    {k: 'small', w: [17, 18], y: 1215, x0: 230, x1: 850, size: 50},
    {k: 'tag', w: 19, t: 'OPPORTUNITY', x: 540, y: 1300, size: 140, rot: -4, star: true},
  ]},
  {on: W(20) - 0.06, off: W(25) - 0.08, zoom: 1.0, dir: 1, els: [
    {k: 'small', w: [20, 22], y: 140, x0: 140, x1: 940},
    {k: 'flip', w: [23, 23], y: 215, size: 170},
    {k: 'swoosh', w: [24, 24], y: 560, size: 112, rise: 300},
  ]},
  {on: W(25) - 0.06, off: W(26) - 0.1, zoom: 1.12, dir: -1, els: [
    {k: 'hero', w: 25, t: 'SMARTER', y: 300, size: 290, back: true},
  ]},
  {on: W(26) - 0.06, off: W(31) - 0.08, zoom: 1.0, dir: 1, els: [
    {k: 'small', w: [26, 28], y: 120, x0: 170, x1: 910},
    {k: 'hero', w: 29, t: 'FOUNDER', y: 160, size: 235, back: true},
    {k: 'small', w: [30, 30], y: 560, x0: 0, x1: 0, size: 64, vertical: {x: 125}},
  ]},
  {on: W(31) - 0.06, off: 99, zoom: 1.04, dir: -1, els: [
    {k: 'arc', w: [31, 31], t: ['NEURAXINE'], gold: [31], cx: 440, cy: 640, r: 330, size: 84},
    {k: 'flip', w: [32, 33], t: 'your AI', y: 1120, size: 130},
    {k: 'swoosh', w: [34, 35], y: 1420, size: 92, rise: 260},
  ]},
];

// ---------------------------------------------------------------- shared timing helpers
const appear = (t: number, at: number, d = 0.22) => interpolate(t, [at, at + d], [0, 1], {...clamp, easing: outQ});
// group exit: everything slides off sideways with a horizontal blur, like the reference
const exitOf = (t: number, g: Group) => interpolate(t, [g.off - 0.16, g.off], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});

let uid = 0;
const useId = (p: string) => React.useMemo(() => `${p}${uid++}`, []);

// rough advance (em) for width fitting
const emInter = (s: string) => [...s].reduce((a, c) => a + (/[mwMW]/.test(c) ? 0.86 : /[iljI'’.]/.test(c) ? 0.27 : /[tfr]/.test(c) ? 0.4 : /\s/.test(c) ? 0.26 : /[A-Z]/.test(c) ? 0.7 : 0.58) - 0.04, 0);
const emAnton = (s: string) => [...s].reduce((a, c) => a + (/[MW]/.test(c) ? 0.62 : /[I]/.test(c) ? 0.24 : 0.47), 0);

// ---------------------------------------------------------------- small spaced words ("look   into   your")
const Small: React.FC<{t: number; e: Extract<El, {k: 'small'}>}> = ({t, e}) => {
  const ws = words(e.w[0], e.w[1]);
  const size = e.size ?? 46;
  if (e.vertical) {
    const p = appear(t, W(e.w[0]), 0.15);
    return (
      <div style={{position: 'absolute', left: e.vertical.x, top: e.y, transform: `translate(-50%, -50%) rotate(-90deg) translateY(${(1 - p) * 14}px)`, opacity: p, fontFamily: 'Int', fontWeight: 700, fontSize: size, lineHeight: 1, color: '#fff', filter: SOFT, whiteSpace: 'nowrap'}}>{ws.join(' ')}</div>
    );
  }
  return (
    <div style={{position: 'absolute', left: e.x0, width: e.x1 - e.x0, top: e.y, display: 'flex', justifyContent: ws.length > 1 ? 'space-between' : 'flex-start'}}>
      {ws.map((w, i) => {
        const p = appear(t, W(e.w[0] + i), 0.12);
        const g = e.gold?.includes(e.w[0] + i);
        return <span key={i} style={{fontFamily: 'Int', fontWeight: 700, fontSize: size, lineHeight: 1, color: g ? GOLD_SOLID : '#fff', opacity: p, transform: `translateY(${(1 - p) * 12}px) scale(${0.9 + 0.1 * p})`, display: 'inline-block', filter: SOFT}}>{w.toLowerCase()}</span>;
      })}
    </div>
  );
};

// ---------------------------------------------------------------- white heavy words that roll in (3D flip + blur)
const Flip: React.FC<{t: number; e: Extract<El, {k: 'flip'}>}> = ({t, e}) => {
  const at = W(e.w[0]);
  const text = (e.t ?? words(e.w[0], e.w[1]).join(' ')).toLowerCase();
  const size = Math.min(e.size, 900 / Math.max(1, emInter(text)));
  const p = interpolate(t, [at, at + 0.3], [0, 1], clamp);
  const k = Easing.out(Easing.back(1.4))(p);
  const blur = (1 - outQ(p)) * 14;
  const float = Math.sin((t - at) * 1.3) * 4;
  const x = e.x ?? 540;
  const ax = (e.align ?? 'center') === 'center' ? '-50%' : e.align === 'right' ? '-100%' : '0%';
  return (
    <div style={{position: 'absolute', left: x, top: e.y + float, perspective: 900}}>
      <div style={{transform: `translateX(${ax}) translateY(${(1 - k) * -50}px) rotateX(${(1 - k) * 85}deg) scale(${0.8 + 0.2 * k})`, transformOrigin: '50% 100%', opacity: Math.min(1, p * 4), filter: `blur(${blur}px) ${SOFT}`, fontFamily: 'Int', fontWeight: 900, fontSize: size, lineHeight: 0.95, letterSpacing: '-0.055em', color: '#fff', whiteSpace: 'nowrap'}}>
        {text}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- gold condensed hero with a dotted "selection box"
const Hero: React.FC<{t: number; e: Extract<El, {k: 'hero'}>}> = ({t, e}) => {
  const at = W(e.w);
  const size = Math.min(e.size, 900 / emAnton(e.t));
  const p = appear(t, at, 0.34);
  const rise = interpolate(t, [at, at + 0.34], [0.55, 1], {...clamp, easing: Easing.out(Easing.back(1.2))});
  const box = appear(t, at + 0.12, 0.18);
  const drift = 1 + 0.035 * interpolate(t, [at, at + 2], [0, 1], clamp);
  const x = e.x ?? 540;
  const hs = 12;
  const handle = (l: string, tp: string): React.CSSProperties => ({position: 'absolute', left: l, top: tp, width: hs, height: hs, marginLeft: -hs / 2, marginTop: -hs / 2, background: '#fff', borderRadius: 2});
  return (
    <div style={{position: 'absolute', left: x, top: e.y, transform: `translateX(-50%) scale(${drift})`, transformOrigin: '50% 50%'}}>
      <div style={{position: 'absolute', inset: '-4px -18px -10px -18px', border: '3px dashed rgba(255,255,255,0.9)', opacity: box, transform: `scale(${1.08 - 0.08 * box})`}}>
        <div style={handle('0%', '0%')} /><div style={handle('100%', '0%')} /><div style={handle('0%', '100%')} /><div style={handle('100%', '100%')} />
      </div>
      <div style={{fontFamily: 'Ant', fontSize: size, lineHeight: 1.0, whiteSpace: 'nowrap', backgroundImage: GOLD, WebkitBackgroundClip: 'text', color: 'transparent', clipPath: `inset(${(1 - p) * 100}% 0 0 0)`, transform: `scaleY(${rise})`, transformOrigin: '50% 100%', filter: 'drop-shadow(0 10px 24px rgba(0,0,0,0.35))', paddingTop: 4}}>
        {e.t}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------- text on a circular arc around the head
const Arc: React.FC<{t: number; e: Extract<El, {k: 'arc'}>}> = ({t, e}) => {
  const id = useId('arc');
  const ws = e.t ?? words(e.w[0], e.w[1]);
  const {cx, cy, r} = e;
  const span = 85;
  const rad = (d: number) => (d * Math.PI) / 180;
  const pt = (d: number) => `${cx + r * Math.cos(rad(d))} ${cy + r * Math.sin(rad(d))}`;
  // over the head: left -> top -> right (clockwise); under: left -> bottom -> right (counter-clockwise, a smile)
  const d = e.under ? `M ${pt(90 + span)} A ${r} ${r} 0 0 0 ${pt(90 - span)}` : `M ${pt(-90 - span)} A ${r} ${r} 0 0 1 ${pt(-90 + span)}`;
  const at0 = W(e.w[0]);
  const spin = interpolate(t, [at0, at0 + 0.45], [e.under ? -10 : 10, 0], {...clamp, easing: outQ});
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <defs><path id={id} d={d} /></defs>
      <g transform={`rotate(${spin} ${cx} ${cy})`} style={{filter: SOFT}}>
        <text fontFamily={e.gold?.length && ws.length === 1 ? 'Ant' : 'Int'} fontWeight={e.gold?.length && ws.length === 1 ? 400 : 700} fontSize={e.size} letterSpacing={ws.length === 1 ? '0.04em' : '-0.02em'}>
          <textPath href={`#${id}`} startOffset="50%" textAnchor="middle">
            {ws.map((w, i) => {
              const wi = e.w[0] + Math.min(i, e.w[1] - e.w[0]);
              const p = appear(t, W(wi), 0.14);
              const g = e.gold?.includes(wi);
              return (
                <tspan key={i} fill={g ? GOLD_SOLID : '#fff'} fillOpacity={p}>
                  {(ws.length === 1 ? w : w.toLowerCase()) + (i < ws.length - 1 ? ' ' : '')}
                </tspan>
              );
            })}
          </textPath>
        </text>
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------- orange swoosh line with the word riding on it
const Swoosh: React.FC<{t: number; e: Extract<El, {k: 'swoosh'}>}> = ({t, e}) => {
  const id = useId('sw');
  const at = W(e.w[0]);
  const text = (e.t ?? words(e.w[0], e.w[1]).join(' ')).toLowerCase();
  const rise = e.rise ?? 280;
  const y = e.y;
  const line = `M -120 ${y + rise} C 260 ${y + rise * 0.55}, 640 ${y + rise * 0.05}, 1220 ${y - rise * 0.55}`;
  const ride = `M -120 ${y + rise - 26} C 260 ${y + rise * 0.55 - 26}, 640 ${y + rise * 0.05 - 26}, 1220 ${y - rise * 0.55 - 26}`;
  const draw = interpolate(t, [at - 0.08, at + 0.32], [1, 0], {...clamp, easing: outQ});
  const slide = interpolate(t, [at, at + 0.42], [0, 1], {...clamp, easing: outQ});
  const size = Math.min(e.size, 1000 / Math.max(1, emInter(text)));
  const blur = (1 - slide) * 10;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <defs>
        <path id={id} d={ride} />
        <linearGradient id={`${id}g`} x1="0" x2="1"><stop offset="0" stopColor="#FF7A00" /><stop offset="0.6" stopColor="#FFA31A" /><stop offset="1" stopColor="#FFD05A" /></linearGradient>
        <filter id={`${id}b`} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation={`${blur} ${blur * 0.2}`} /></filter>
      </defs>
      <path d={line} fill="none" stroke={`url(#${id}g)`} strokeWidth={13} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={draw} style={{filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.3))'}} />
      <g filter={blur > 0.3 ? `url(#${id}b)` : undefined} style={{filter: blur > 0.3 ? undefined : SOFT}}>
        <text fontFamily="Int" fontWeight={900} fontSize={size} letterSpacing="-0.05em" fill="#fff" opacity={Math.min(1, slide * 3)}>
          <textPath href={`#${id}`} startOffset={`${12 + 38 * slide}%`} textAnchor="middle">{text}</textPath>
        </text>
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------- orange tag box (+ optional star badge)
const Star: React.FC<{size: number}> = ({size}) => {
  const pts = Array.from({length: 20}, (_, i) => {
    const a = (i / 20) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? size * 0.36 : size * 0.5;
    return `${size / 2 + rr * Math.cos(a)},${size / 2 + rr * Math.sin(a)}`;
  }).join(' ');
  return <svg width={size} height={size}><polygon points={pts} fill="#FFB21F" stroke="#fff" strokeWidth={4} strokeLinejoin="round" /></svg>;
};
const Tag: React.FC<{t: number; e: Extract<El, {k: 'tag'}>}> = ({t, e}) => {
  const {fps} = useVideoConfig();
  const at = W(e.w);
  const sp = spring({frame: Math.round((t - at) * fps), fps, config: {damping: 13, stiffness: 190, mass: 0.7}});
  if (t < at) return null;
  const size = Math.min(e.size, 760 / emAnton(e.t));
  const sp2 = spring({frame: Math.round((t - at - 0.18) * fps), fps, config: {damping: 10, stiffness: 160, mass: 0.6}});
  const float = Math.sin((t - at) * 1.4) * 5;
  return (
    <div style={{position: 'absolute', left: e.x, top: e.y + float, transform: `translateX(-50%) rotate(${e.rot + (1 - sp) * -14}deg) scale(${sp})`, transformOrigin: '50% 50%'}}>
      <div style={{background: 'linear-gradient(160deg,#FFC23A,#FF9A0D 60%,#FF8400)', borderRadius: 18, padding: `${size * 0.1}px ${size * 0.22}px ${size * 0.06}px`, boxShadow: '0 18px 40px rgba(0,0,0,0.35), inset 0 2px 0 rgba(255,255,255,0.35)', fontFamily: 'Ant', fontSize: size, lineHeight: 1.05, color: '#fff', whiteSpace: 'nowrap'}}>
        {e.t}
      </div>
      {e.star && (
        <div style={{position: 'absolute', right: -size * 0.55, top: -size * 0.75, transform: `scale(${sp2}) rotate(${(t - at) * 30}deg)`}}>
          <Star size={size * 1.1} />
        </div>
      )}
    </div>
  );
};

// ---------------------------------------------------------------- a group: back layer (behind him) or front layer
const GroupLayer: React.FC<{t: number; g: Group; layer: 'back' | 'front'}> = ({t, g, layer}) => {
  if (t < g.on - 0.05 || t > g.off + 0.02) return null;
  const ex = exitOf(t, g);
  const shown = g.els.filter((e) => (e.k === 'hero' && e.back ? 'back' : 'front') === layer);
  if (!shown.length) return null;
  return (
    <AbsoluteFill style={{transform: `translateX(${ex * 1250 * g.dir}px) scaleX(${1 + ex * 0.3})`, filter: ex > 0.01 ? `blur(${ex * 18}px)` : undefined}}>
      {shown.map((e, i) => {
        const first = Array.isArray(e.w) ? e.w[0] : e.w;
        if (t < W(first) - 0.03) return null;
        if (e.k === 'small') return <Small key={i} t={t} e={e} />;
        if (e.k === 'flip') return <Flip key={i} t={t} e={e} />;
        if (e.k === 'hero') return <Hero key={i} t={t} e={e} />;
        if (e.k === 'arc') return <Arc key={i} t={t} e={e} />;
        if (e.k === 'swoosh') return <Swoosh key={i} t={t} e={e} />;
        return <Tag key={i} t={t} e={e} />;
      })}
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- end card: logo glow reveal on black
const EndCard: React.FC<{t: number}> = ({t}) => {
  const a = VIDEO_END;
  if (t < a - 0.3) return null;
  const dark = interpolate(t, [a - 0.3, a + 0.25], [0, 1], {...clamp, easing: Easing.inOut(Easing.sin)});
  const l = appear(t, a + 0.15, 0.6);
  const glow = interpolate(t, [a + 0.15, a + 0.5, a + 1.4], [0, 1, 0.35], clamp);
  const n = appear(t, a + 0.45, 0.4);
  const tg = appear(t, a + 0.75, 0.35);
  const cta = appear(t, a + 1.05, 0.35);
  return (
    <AbsoluteFill style={{background: `rgba(0,0,0,${dark})`, alignItems: 'center', justifyContent: 'center'}}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', marginTop: -80}}>
        <Img src={staticFile('brand/nc-logo.png')} style={{width: 300, height: 300, opacity: l, transform: `scale(${0.82 + 0.18 * l})`, filter: `blur(${(1 - l) * 18}px) drop-shadow(0 0 ${40 * glow}px rgba(255,190,90,${0.9 * glow})) brightness(${1 + glow * 0.5})`}} />
        <div style={{marginTop: 10, fontFamily: 'Ant', fontSize: 150, letterSpacing: '0.04em', lineHeight: 1, color: '#fff', opacity: n, transform: `translateY(${(1 - n) * 30}px)`, filter: `blur(${(1 - n) * 10}px) drop-shadow(0 0 ${30 * glow}px rgba(255,170,60,0.6))`}}>NEURAXINE</div>
        <div style={{marginTop: 26, fontFamily: 'Int', fontWeight: 700, fontSize: 46, letterSpacing: '0.08em', color: '#fff', opacity: tg, transform: `translateY(${(1 - tg) * 20}px)`}}>
          AUTOMATE. <span style={{color: GOLD_SOLID}}>CONNECT.</span> GROW.
        </div>
        <div style={{marginTop: 70, padding: '24px 52px', borderRadius: 999, background: 'linear-gradient(160deg,#FFC23A,#FF8A00)', fontFamily: 'Int', fontWeight: 900, fontSize: 54, letterSpacing: '-0.03em', color: '#1A0E00', opacity: cta, transform: `scale(${0.85 + 0.15 * cta})`, boxShadow: '0 16px 40px rgba(255,150,30,0.35)'}}>
          Comment “DEMO”
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- film
export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const lastFrame = Math.round(VIDEO_END * fps) - 1;
  const vf = Math.min(frame, lastFrame);

  // camera: punch-in reframes per group centred on his face (like the reference's jump zooms) + a slow push
  let gi = 0;
  while (gi < G.length - 1 && t >= G[gi + 1].on) gi++;
  const g = G[gi];
  const prev = gi > 0 ? G[gi - 1].zoom : g.zoom;
  const z0 = interpolate(t, [g.on, g.on + 0.1], [prev, g.zoom], {...clamp, easing: outQ});
  const zoom = z0 * (1 + 0.025 * interpolate(t, [g.on, Math.min(g.off, VIDEO_END)], [0, 1], clamp));
  const h = (heads as number[][])[Math.min(vf, heads.length - 1)] ?? [500, 540];
  const hg = (heads as number[][])[Math.min(Math.round((g.on + 0.3) * fps), heads.length - 1)] ?? h;
  const ox = hg[1], oy = hg[0] + 140;
  const cam: React.CSSProperties = {transform: `scale(${zoom})`, transformOrigin: `${ox}px ${oy}px`};

  const grade = 'contrast(1.06) saturate(1.05) brightness(1.0)';
  const fg = staticFile(`clips/fg/f${String(vf).padStart(4, '0')}.webp`);
  const video = <OffthreadVideo src={staticFile('clips/main.mp4')} muted style={{width: 1080, height: 1920, filter: grade}} />;
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <style>{FONTS}</style>
      <AbsoluteFill style={cam}>{frame > lastFrame ? <Freeze frame={lastFrame}>{video}</Freeze> : video}</AbsoluteFill>
      {G.map((gg, i) => <GroupLayer key={i} t={t} g={gg} layer="back" />)}
      <AbsoluteFill style={cam}><Img src={fg} style={{position: 'absolute', inset: 0, width: 1080, height: 1920, filter: grade}} /></AbsoluteFill>
      {G.map((gg, i) => <GroupLayer key={i} t={t} g={gg} layer="front" />)}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 60%, rgba(0,0,0,0.3) 100%)'}} />
      <EndCard t={t} />
      <Audio src={staticFile('audio/voice.wav')} />
      <Audio src={staticFile('audio/score.wav')} volume={0.5} />
    </AbsoluteFill>
  );
};
