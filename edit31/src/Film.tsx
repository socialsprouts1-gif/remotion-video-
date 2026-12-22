import React from 'react';
import {AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import edit from './edit.json';
import groupsRaw from './groups.json';
import heads from './heads.json';

// ---------------------------------------------------------------- fonts
const FONTS = `
@font-face{font-family:'PopX';src:url(${staticFile('fonts/poppins-latin-800-normal.woff2')}) format('woff2');font-weight:800;}
@font-face{font-family:'PopX';src:url(${staticFile('fonts/poppins-latin-900-normal.woff2')}) format('woff2');font-weight:900;}
@font-face{font-family:'PlayX';src:url(${staticFile('fonts/playfair-display-latin-900-italic.woff2')}) format('woff2');font-weight:900;font-style:italic;}
`;

const WORDS = edit.words;
const W = (i: number) => WORDS[i].s;
const VIDEO_END = edit.video;
const CUTS = [3.47, 6.7, 11.57, 16.63, 20.37, 24.53, 25.57, 27.37, 33.33, 36.77];
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

// ---------------------------------------------------------------- palette (textured fills like the reference)
const FILL = {
  orange:
    'radial-gradient(circle at 22% 35%, #FFC15A 0 10%, transparent 32%), radial-gradient(circle at 64% 72%, #FF3D00 0 12%, transparent 40%), radial-gradient(circle at 85% 25%, #FFB000 0 8%, transparent 30%), linear-gradient(100deg, #FF4A00, #FF8A1C 45%, #FF5200 75%, #FF9A2E)',
  red: 'radial-gradient(circle at 30% 35%, #FF8A5C 0 9%, transparent 30%), linear-gradient(100deg, #FF2D2D, #FF5A1F 55%, #E8102A)',
  blue:
    'radial-gradient(circle at 30% 30%, #9BEBFF 0 8%, transparent 30%), radial-gradient(circle at 75% 70%, #1E5BFF 0 12%, transparent 42%), linear-gradient(100deg, #19C8FF, #3EA2FF 50%, #2F6BFF)',
  green: 'radial-gradient(circle at 25% 40%, #C9FF6A 0 9%, transparent 30%), linear-gradient(100deg, #1FE05A, #6BFF3A 55%, #22D65E)',
  white: 'linear-gradient(180deg, #FFFFFF, #EEF2F7)',
  cyan: 'linear-gradient(100deg, #39E0FF, #1FB6FF 60%, #4FD8FF)',
};
type Fill = keyof typeof FILL;
const shadow = 'drop-shadow(0 8px 22px rgba(0,0,0,0.32)) drop-shadow(0 2px 3px rgba(0,0,0,0.3))';

// ---------------------------------------------------------------- group spec
type Exit = 'zoom' | 'whip' | 'none';
type Row = {w: number[]; t?: string; slot: 'top' | 'hero' | 'chest' | 'chest2'; x?: 'l' | 'c' | 'r'; z: number; f: string; back?: boolean; k?: string; serif?: boolean; dy?: number; from?: number; delay?: number};
type IconSpec = {src: string; w: number; x: 'l' | 'c' | 'r'; y: 'top' | 'mid' | 'low'; z?: number};
type Group = {s: number; e: number; exit: string; hero: number; draw?: string; rows: Row[]; icons?: IconSpec[]};
const GROUPS = groupsRaw as Group[];

const KEEP = /^(WhatsApp|NeuraChat|NEURAXINE|DEAL|MISS|WAIT|CONVERT|PROBLEM|BUSINESS)$/;
const rowText = (r: Row) => {
  if (r.t) return r.t;
  const s = WORDS.slice(r.w[0], r.w[1] + 1).map((w) => w.w.replace(/[.,]/g, '')).join(' ');
  return KEEP.test(s) ? s : s.toLowerCase();
};

// timing of each group: on at its first word, off just before the next group
const groupTimes = GROUPS.map((g, i) => {
  const on = W(g.s) - 0.06;
  const next = GROUPS[i + 1];
  const off = next ? W(next.s) - 0.1 : 99;
  return {on, off};
});

// head top (px) per frame from the cut-out; layout reads it once per group so text stays put
const headTop = (frame: number) => {
  const h = (heads as number[][])[Math.min(frame, heads.length - 1)];
  return h ? h[0] : 520;
};
const groupH = (gi: number) => {
  const f = Math.round((groupTimes[gi].on + 0.25) * 30);
  return Math.max(430, Math.min(780, headTop(f)));
};
const slotY = (slot: Row['slot'], H: number) => ({top: H - 310, hero: H - 170, chest: H + 300, chest2: H + 470}[slot]);

// shared in/hold/out motion for words and icons
const motion = (t: number, at: number, out: number, exit: Exit, fps: number) => {
  const sp = spring({frame: Math.round((t - at) * fps), fps, config: {damping: 11, stiffness: 230, mass: 0.6}});
  const lin = interpolate(t, [at, at + 0.1], [0, 1], clamp);
  const ex = exit === 'none' ? 0 : interpolate(t, [out - 0.06, out + 0.12], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const drift = 1 + 0.04 * interpolate(t, [at, at + 1.6], [0, 1], clamp);
  return {sp, lin, ex, drift, exSc: 1, exX: exit === 'none' ? 0 : ex * 1400 * (exit === 'whip' ? -1 : 1), exBlur: ex * 12, fade: 1 - (exit === 'none' ? 0 : interpolate(t, [out, out + 0.12], [0, 1], clamp))};
};

// rough advance widths (em) for Poppins Black / Playfair Black Italic, tracking included
const textEm = (s: string, serif: boolean) => {
  let w = 0;
  for (const c of s) {
    let a = 0.6;
    if (/[A-Z]/.test(c)) a = /[MW]/.test(c) ? 0.98 : /[I]/.test(c) ? 0.32 : 0.74;
    else if (/[mw]/.test(c)) a = 0.9;
    else if (/[ijl]/.test(c)) a = 0.3;
    else if (/[tfr]/.test(c)) a = 0.44;
    else if (/[0-9]/.test(c)) a = 0.64;
    else if (/\s|\u00a0/.test(c)) a = 0.28;
    else if (/[-&]/.test(c)) a = 0.5;
    w += (serif ? a * 0.82 : a) - (serif ? 0.02 : 0.05);
  }
  return w + 0.06;
};

// ---------------------------------------------------------------- a kinetic word (reference style)
// Words don't pop — they shoot in sideways in 3-5 frames with a horizontal motion-blur streak, overshoot a hair,
// then hold still. On the group change everything is swept out sideways by the colour streak.
let mbId = 0;
const Word: React.FC<{t: number; at: number; out: number; exit: Exit; text: string; x: number; y: number; size: number; fill: Fill; align: 'left' | 'center' | 'right'; serif?: boolean; kind: string; from: number}> = ({t, at, out, exit, text, x, y, size, fill, align, serif, kind, from}) => {
  const {fps} = useVideoConfig();
  const id = React.useMemo(() => `mb${mbId++}`, []);
  if (t < at - 0.02 || t > out + 0.2) return null;
  const maxW = align === 'center' ? 800 : 680;
  size = Math.min(size, maxW / Math.max(1, textEm(text, !!serif)));
  const hero = kind === 'hero';
  const dur = hero ? 0.2 : 0.13;
  const p = interpolate(t, [at, at + dur], [0, 1], clamp);
  const e = Easing.out(Easing.cubic)(p);
  const settle = spring({frame: Math.round((t - at - dur) * fps), fps, config: {damping: 14, stiffness: 320, mass: 0.5}});
  const travel = hero ? 1500 : 950;
  let tx = (1 - e) * travel * from + (p >= 1 ? (1 - settle) * -24 * from : 0);
  // speed of this frame -> streak length
  const vIn = p < 1 ? (travel * 3) / (dur * fps) * (1 - p) * (1 - p) : 0;
  let sx = 1 + Math.min(0.9, vIn / 900);
  let sc = hero ? interpolate(t, [at, at + dur], [1.25, 1], clamp) : 1;
  sc *= 1 + 0.025 * interpolate(t, [at, at + 1.6], [0, 1], clamp);
  // exit: sweep sideways with the streak
  let vOut = 0, op = interpolate(t, [at, at + 0.04], [0, 1], clamp);
  if (exit !== 'none') {
    const q = interpolate(t, [out - 0.04, out + 0.12], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
    tx += q * 1500 * (exit === 'whip' ? -1 : 1);
    vOut = q > 0 && q < 1 ? 260 * q : 0;
    sx += Math.min(0.8, vOut / 300);
    op *= 1 - interpolate(t, [out + 0.06, out + 0.14], [0, 1], clamp);
  }
  const blurX = Math.min(60, vIn * 0.22 + vOut * 0.25);
  const ax = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0%';
  const base: React.CSSProperties = {
    position: 'absolute', left: x, top: y, whiteSpace: 'nowrap',
    fontFamily: serif ? 'PlayX' : 'PopX', fontStyle: serif ? 'italic' : 'normal', fontWeight: 900,
    fontSize: size, lineHeight: 1, letterSpacing: serif ? '-0.02em' : '-0.05em',
    transform: `translate(calc(${ax} + ${tx}px), 0) scale(${sc * sx}, ${sc})`,
    transformOrigin: align === 'center' ? '50% 60%' : align === 'right' ? '100% 60%' : '0% 60%',
    opacity: op, filter: blurX > 0.5 ? `url(#${id}) ${shadow}` : shadow, paddingBottom: size * 0.14, paddingRight: size * 0.06,
  };
  const paint: React.CSSProperties = {backgroundImage: FILL[fill], WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'};
  return (
    <>
      {blurX > 0.5 && (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id={id} x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation={`${blurX} 0.6`} /></filter>
        </svg>
      )}
      <div style={{...base, ...paint}}>{text}</div>
    </>
  );
};

// ---------------------------------------------------------------- colour speed-streak that swipes across on each group change
const STREAK: Record<string, [string, string]> = {orange: ['#FF6A00', '#FFC15A'], red: ['#FF2D2D', '#FF9A5C'], blue: ['#1E7BFF', '#9BEBFF'], green: ['#22D65E', '#C9FF6A'], white: ['#FFFFFF', '#9BD8FF'], cyan: ['#19C8FF', '#FFFFFF']};
const Streak: React.FC<{t: number; at: number; y: number; col: string; dir: number; seed: number}> = ({t, at, y, col, dir, seed}) => {
  const d = 0.26;
  if (t < at - 0.02 || t > at + d + 0.05) return null;
  const p = interpolate(t, [at, at + d], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const [c1, c2] = STREAK[col] ?? STREAK.orange;
  const head = -500 + p * 2100;
  const len = 900 * Math.sin(Math.PI * Math.min(1, p * 1.1)) + 120;
  const g = `sg${seed}`;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id={g} x1="0" x2="1">
          <stop offset="0" stopColor={c1} stopOpacity={0} />
          <stop offset="0.55" stopColor={c1} stopOpacity={0.95} />
          <stop offset="0.85" stopColor={c2} />
          <stop offset="1" stopColor="#FFFFFF" />
        </linearGradient>
        <filter id={`${g}f`} x="-20%" y="-100%" width="140%" height="300%"><feGaussianBlur stdDeviation="14 3" /></filter>
      </defs>
      <g transform={`translate(${dir > 0 ? 0 : 1080} ${y}) scale(${dir} 1) rotate(-8)`} filter={`url(#${g}f)`}>
        <path d={`M${head - len} -6 L${head} -70 Q${head + 60} 0 ${head} 70 L${head - len} 6 Z`} fill={`url(#${g})`} />
        <path d={`M${head - len * 0.8} 60 L${head - 40} 40 L${head - 60} 95 Z`} fill={c2} opacity={0.8} />
        <path d={`M${head - len * 0.7} -80 L${head - 60} -60 L${head - 80} -30 Z`} fill="#FFFFFF" opacity={0.7} />
      </g>
    </svg>
  );
};

// ---------------------------------------------------------------- real 3D icons / logos
const iconSrc = (s: string) => staticFile(s.startsWith('../') ? s.slice(3) : `icons/${s.includes('.') ? s : s + '.png'}`);
const Icon: React.FC<{t: number; at: number; out: number; exit: Exit; src: string; x: number; y: number; size: number; seed: number}> = ({t, at, out, exit, src, x, y, size, seed}) => {
  const {fps} = useVideoConfig();
  if (t < at - 0.02 || t > out + 0.2) return null;
  const m = motion(t, at, out, exit, fps);
  const bob = Math.sin((t - at) * 3.2 + seed) * 12;
  const sway = Math.sin((t - at) * 2.4 + seed) * 6;
  const tilt = (seed % 2 ? 1 : -1) * 9;
  const sc = m.sp * m.exSc * (1 + 0.04 * Math.sin((t - at) * 5 + seed));
  const tile = src.includes('brand');
  return (
    <Img src={iconSrc(src)} style={{position: 'absolute', left: x - size / 2, top: y - size / 2 + bob, width: size, height: size, borderRadius: tile ? size * 0.24 : 0,
      boxShadow: tile ? '0 0 0 3px rgba(255,255,255,0.25), 0 20px 40px rgba(0,0,0,0.45)' : undefined,
      transform: `translateX(${m.exX}px) scale(${sc}) rotate(${tilt + (1 - m.sp) * -70 + sway}deg)`, opacity: m.lin * m.fade,
      filter: `blur(${m.exBlur + (1 - m.lin) * 8}px) ${tile ? '' : 'drop-shadow(0 22px 26px rgba(0,0,0,0.38))'}`}} />
  );
};

// ---------------------------------------------------------------- neon line drawings (stroke draw-on)
const NEON = '#3FD4FF';
const Neon: React.FC<{t: number; at: number; out: number; exit: Exit; kind: string; H: number}> = ({t, at, out, exit, kind, H}) => {
  const {fps} = useVideoConfig();
  if (t < at || t > out + 0.2) return null;
  const m = motion(t, at, out, exit, fps);
  const p = interpolate(t, [at, at + 0.5], [1, 0], {...clamp, easing: ease});
  const cy = H + 20;
  const st = {fill: 'none', stroke: NEON, strokeWidth: 9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, pathLength: 1, strokeDasharray: 1, strokeDashoffset: p};
  let body: React.ReactNode = null;
  if (kind === 'house') body = <g transform={`translate(540 ${cy})`}><path {...st} d="M-380 -60 L0 -400 L380 -60 M-310 -120 L-310 330 L310 330 L310 -120 M210 -250 L210 -380 L280 -380 L280 -190" /></g>;
  if (kind === 'store') body = <g transform={`translate(540 ${cy + 60})`}><path {...st} d="M-330 -230 L330 -230 L370 -120 L-370 -120 Z" /><path {...st} d="M-370 -120 q46 70 92 0 q46 70 92 0 q46 70 92 0 q46 70 92 0 q46 70 92 0 q46 70 92 0 q46 70 92 0 q46 70 92 0" /><path {...st} d="M-320 -60 L-320 300 M320 -60 L320 300 M-360 300 L360 300" /></g>;
  if (kind === 'bubble') body = <g transform={`translate(540 ${cy})`}><path {...st} d="M-400 -330 L400 -330 Q440 -330 440 -290 L440 120 Q440 160 400 160 L-180 160 L-300 280 L-280 160 L-400 160 Q-440 160 -440 120 L-440 -290 Q-440 -330 -400 -330 Z" /></g>;
  if (kind === 'frame') body = <rect {...st} x={60} y={H - 260} width={960} height={420} rx={40} stroke="#FFFFFF" strokeWidth={5} />;
  if (kind === 'circles')
    body = (
      <g style={{filter: 'drop-shadow(0 0 12px rgba(120,255,90,0.9))'}}>
        <g transform={`rotate(${(t - at) * 25} 400 ${cy})`}><circle cx={400} cy={cy} r={290} {...st} stroke="#7CFF4A" transform={`rotate(-90 400 ${cy})`} /></g>
        <g transform={`rotate(${-(t - at) * 25} 680 ${cy})`}><circle cx={680} cy={cy} r={290} {...st} stroke="#FFFFFF" transform={`rotate(90 680 ${cy})`} /></g>
      </g>
    );
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <g opacity={m.fade} transform={`translate(${m.exX} 0) translate(540 ${cy}) scale(${m.drift * m.exSc}) translate(-540 ${-cy})`} style={{filter: `drop-shadow(0 0 14px ${NEON})`}}>{body}</g>
    </svg>
  );
};

const Burst: React.FC<{t: number; at: number; y: number; col: string}> = ({t, at, y, col}) => {
  const p = interpolate(t, [at, at + 0.45], [0, 1], {...clamp, easing: ease});
  if (t < at || p >= 1) return null;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <g transform={`translate(540 ${y})`} opacity={1 - p}>
        {Array.from({length: 16}, (_, i) => {
          const a = (i / 16) * Math.PI * 2 + 0.2;
          const r0 = 200 + p * 420, r1 = r0 + 90 + (i % 3) * 60;
          return <line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1} stroke={col} strokeWidth={10 - p * 6} strokeLinecap="round" />;
        })}
      </g>
    </svg>
  );
};

const Leak: React.FC<{t: number; at: number; col: string; x: number; y: number; r?: number}> = ({t, at, col, x, y, r = 900}) => {
  const k = interpolate(t, [at - 0.25, at + 0.2, at + 1.2], [0, 1, 0], {...clamp, easing: Easing.inOut(Easing.sin)});
  if (k <= 0) return null;
  return <AbsoluteFill style={{background: `radial-gradient(circle at ${x}px ${y}px, ${col} 0, transparent ${r}px)`, mixBlendMode: 'screen', opacity: k * 0.45}} />;
};

const BURST_COL: Record<string, string> = {orange: 'rgba(255,140,40,0.9)', red: 'rgba(255,70,50,0.9)', blue: 'rgba(80,170,255,0.9)', green: 'rgba(110,255,90,0.9)', white: 'rgba(255,255,255,0.85)', cyan: 'rgba(80,220,255,0.9)'};
const LEAK_COL: Record<string, string> = {orange: 'rgba(255,120,30,0.7)', red: 'rgba(255,40,40,0.65)', blue: 'rgba(40,120,255,0.7)', green: 'rgba(120,255,110,0.45)', white: 'rgba(255,220,180,0.45)', cyan: 'rgba(40,200,255,0.6)'};

// ---------------------------------------------------------------- one group: split into the layer behind him and the layer in front
const GroupLayer: React.FC<{t: number; gi: number; layer: 'back' | 'front'}> = ({t, gi, layer}) => {
  const g = GROUPS[gi];
  const {on, off} = groupTimes[gi];
  if (t < on - 0.05 || t > off + 0.3) return null;
  // in close-ups push the whole block down so the top line never touches the frame edge
  const H0 = groupH(gi);
  const minTop = Math.min(...g.rows.map((r) => slotY(r.slot, H0) + (r.dy ?? 0)));
  const H = H0 + Math.max(0, 160 - minTop);
  const exit = g.exit as Exit;
  const heroRow = g.rows.find((r) => r.back);
  return (
    <>
      {layer === 'back' && g.draw && <Neon t={t} at={W(g.hero) - 0.05} out={off} exit={exit} kind={g.draw} H={H} />}
      {layer === 'front' && exit !== 'none' && <Streak t={t} at={off - 0.1} y={H + 60} col={heroRow?.f ?? 'orange'} dir={exit === 'whip' ? -1 : 1} seed={gi} />}
      {g.rows.map((r, i) => {
        if (!!r.back !== (layer === 'back')) return null;
        const text = rowText(r);
        const xa = r.x ?? 'c';
        const x = xa === 'l' ? 110 : xa === 'r' ? 970 : 540;
        const align = xa === 'l' ? 'left' : xa === 'r' ? 'right' : 'center';
        const kind = r.back ? 'hero' : 'slide';
        return <Word key={i} t={t} at={W(r.w[0]) + (r.delay ?? 0)} out={off} exit={exit} text={text} x={x} y={slotY(r.slot, H) + (r.dy ?? 0)} size={r.z} fill={r.f as Fill} align={align} serif={r.serif} kind={kind} from={r.from ?? ((i + gi) % 2 ? 1 : -1)} />;
      })}
      {layer === 'front' &&
        (g.icons ?? []).map((ic, i) => {
          const x = ic.x === 'l' ? 165 : ic.x === 'r' ? 915 : 540;
          const yy = ic.y === 'top' && H < 560 && ic.x !== 'c' ? 'mid' : ic.y;
          const y = yy === 'top' ? H - 420 : yy === 'mid' ? H + 120 : H + 560;
          return <Icon key={i} t={t} at={W(ic.w) + 0.06 + i * 0.1} out={off} exit={exit} src={ic.src} x={x} y={Math.max(130, y)} size={ic.z ?? 200} seed={gi * 3 + i} />;
        })}
    </>
  );
};

// ---------------------------------------------------------------- end card (after the footage ends)
const EndCard: React.FC<{t: number}> = ({t}) => {
  const {fps} = useVideoConfig();
  const a = VIDEO_END;
  if (t < a) return null;
  const k = interpolate(t, [a, a + 0.35], [0, 1], {...clamp, easing: ease});
  const sp = (d: number) => spring({frame: Math.round((t - a - d) * fps), fps, config: {damping: 12, stiffness: 200, mass: 0.6}});
  const pill = sp(0.55);
  const tap = interpolate(t, [a + 1.25, a + 1.35, a + 1.5], [1, 0.92, 1], clamp);
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <AbsoluteFill style={{background: 'rgba(6,10,18,0.62)', opacity: k}} />
      <div style={{position: 'absolute', top: 560, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: k}}>
        <Img src={staticFile('brand/nc-logo.png')} style={{width: 230, height: 230, borderRadius: 56, boxShadow: '0 0 0 3px rgba(255,255,255,0.22), 0 30px 60px rgba(0,0,0,0.5)', transform: `scale(${sp(0)}) rotate(${(1 - sp(0)) * -40}deg)`}} />
        <div style={{marginTop: 50, fontFamily: 'PopX', fontWeight: 900, fontSize: 150, letterSpacing: '-0.05em', lineHeight: 1, backgroundImage: FILL.white, WebkitBackgroundClip: 'text', color: 'transparent', transform: `translateY(${(1 - sp(0.15)) * 80}px)`, opacity: sp(0.15)}}>NEURAXINE</div>
        <div style={{marginTop: 26, display: 'flex', gap: 26, fontFamily: 'PopX', fontWeight: 800, fontSize: 62}}>
          {(['automate', 'connect', 'grow'] as const).map((w, i) => (
            <span key={w} style={{backgroundImage: FILL[(['cyan', 'orange', 'green'] as Fill[])[i]], WebkitBackgroundClip: 'text', color: 'transparent', transform: `translateY(${(1 - sp(0.3 + i * 0.08)) * 50}px)`, opacity: sp(0.3 + i * 0.08), display: 'inline-block'}}>{w}</span>
          ))}
        </div>
        <div style={{marginTop: 90, padding: '30px 56px', borderRadius: 999, background: 'linear-gradient(100deg,#1FE05A,#6BFF3A)', color: '#06210F', fontFamily: 'PopX', fontWeight: 900, fontSize: 64, letterSpacing: '-0.03em', transform: `scale(${pill * tap})`, boxShadow: '0 20px 50px rgba(60,255,120,0.35)'}}>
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

  // camera like the reference: slow push-in per shot + constant handheld wobble,
  // and a hard shake hit every time a group changes (streak swipe) or a hero word lands.
  const bounds = [0, ...CUTS, VIDEO_END, 99];
  let si = 0;
  while (si < bounds.length - 2 && t >= bounds[si + 1]) si++;
  const s0 = bounds[si], s1 = Math.min(bounds[si + 1], VIDEO_END + 2.3);
  const p = Math.min(1, Math.max(0, (t - s0) / Math.max(0.5, s1 - s0)));
  let zoom = 1.08 + 0.05 * p;
  const tt = Math.min(t, VIDEO_END + 0.4);
  let sx = Math.sin(tt * 2.1) * 7 + Math.sin(tt * 5.3 + 1) * 3.5 + Math.sin(tt * 11.7 + 2) * 1.2;
  let sy = Math.sin(tt * 1.7 + 3) * 6 + Math.sin(tt * 4.6) * 3 + Math.sin(tt * 13.1 + 1) * 1.0;
  let rot = Math.sin(tt * 1.3 + 0.5) * 0.35 + Math.sin(tt * 3.9) * 0.15;
  const hits: [number, number][] = [];
  GROUPS.forEach((g, i) => {
    hits.push([W(g.hero), i === GROUPS.length - 1 ? 1.2 : 1]);
    if (g.exit !== 'none' && GROUPS[i + 1]) hits.push([groupTimes[i].off - 0.02, 1.3]);
  });
  for (const [at, amp] of hits) {
    const d = t - at;
    if (d < 0 || d > 0.45) continue;
    const k = amp * Math.exp(-d / 0.09);
    sx += Math.sin(d * 78 + at) * 34 * k;
    sy += Math.sin(d * 63 + at * 2 + 1) * 26 * k;
    rot += Math.sin(d * 55 + at) * 1.1 * k;
    zoom += 0.05 * k;
  }
  if (t > VIDEO_END) zoom = 1.08 + 0.04 * Easing.inOut(Easing.sin)(Math.min(1, (t - VIDEO_END) / 2.2));
  const endBlur = t > VIDEO_END ? interpolate(t, [VIDEO_END, VIDEO_END + 0.5], [0, 16], {...clamp, easing: Easing.inOut(Easing.sin)}) : 0;
  const cam: React.CSSProperties = {transform: `translate(${sx}px, ${sy}px) rotate(${rot}deg) scale(${zoom})`, transformOrigin: '50% 40%', filter: endBlur > 0.3 ? `blur(${endBlur}px)` : undefined};

  const grade = 'contrast(1.07) saturate(1.12) brightness(1.02)';
  const fg = staticFile(`clips/fg/f${String(vf).padStart(4, '0')}.webp`);
  const flash = 0;

  const video = <OffthreadVideo src={staticFile('clips/main.mp4')} muted style={{width: 1080, height: 1920, filter: grade}} />;
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <style>{FONTS}</style>
      <AbsoluteFill style={cam}>
        {frame > lastFrame ? <Freeze frame={lastFrame}>{video}</Freeze> : video}
        {GROUPS.map((_, gi) => <GroupLayer key={gi} t={t} gi={gi} layer="back" />)}
        <Img src={fg} style={{position: 'absolute', inset: 0, width: 1080, height: 1920, filter: grade}} />
        {GROUPS.map((_, gi) => <GroupLayer key={gi} t={t} gi={gi} layer="front" />)}
      </AbsoluteFill>

      <Leak t={t} at={0.05} col="rgba(255,170,60,0.6)" x={1080} y={0} r={1100} />
      {GROUPS.map((g, i) => {
        const hr = g.rows.find((r) => r.back);
        return <Leak key={i} t={t} at={W(g.hero)} col={LEAK_COL[hr?.f ?? 'white']} x={i % 2 ? 1080 : 0} y={i % 3 ? 300 : 900} />;
      })}
      <AbsoluteFill style={{backgroundColor: '#fff', opacity: flash}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.35) 100%)'}} />
      <EndCard t={t} />

      <Audio src={staticFile('audio/voice.wav')} />
      <Audio src={staticFile('audio/score.wav')} volume={0.5} />
    </AbsoluteFill>
  );
};
