import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import edit from './edit.json';

// ---------------------------------------------------------------- fonts
const FONTS = `
@font-face{font-family:'PopX';src:url(${staticFile('fonts/poppins-latin-800-normal.woff2')}) format('woff2');font-weight:800;}
@font-face{font-family:'PopX';src:url(${staticFile('fonts/poppins-latin-900-normal.woff2')}) format('woff2');font-weight:900;}
@font-face{font-family:'PlayX';src:url(${staticFile('fonts/playfair-display-latin-900-italic.woff2')}) format('woff2');font-weight:900;font-style:italic;}
`;

const W = (i: number) => edit.words[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.22, 1, 0.36, 1);

// ---------------------------------------------------------------- palette (textured fills like the reference)
const FILL = {
  orange:
    'radial-gradient(circle at 22% 35%, #FFC15A 0 10%, transparent 32%), radial-gradient(circle at 64% 72%, #FF3D00 0 12%, transparent 40%), radial-gradient(circle at 85% 25%, #FFB000 0 8%, transparent 30%), linear-gradient(100deg, #FF4A00, #FF8A1C 45%, #FF5200 75%, #FF9A2E)',
  blue:
    'radial-gradient(circle at 30% 30%, #9BEBFF 0 8%, transparent 30%), radial-gradient(circle at 75% 70%, #1E5BFF 0 12%, transparent 42%), linear-gradient(100deg, #19C8FF, #3EA2FF 50%, #2F6BFF)',
  green:
    'radial-gradient(circle at 25% 40%, #C9FF6A 0 9%, transparent 30%), linear-gradient(100deg, #1FE05A, #6BFF3A 55%, #22D65E)',
  white: 'linear-gradient(180deg, #FFFFFF, #F1F4F8)',
  cyan: 'linear-gradient(100deg, #39E0FF, #1FB6FF 60%, #4FD8FF)',
};

const shadow = 'drop-shadow(0 8px 22px rgba(0,0,0,0.28)) drop-shadow(0 2px 3px rgba(0,0,0,0.25))';

type WordProps = {
  t: number;
  at: number;
  out: number;
  text: string;
  x: number; // anchor x (px)
  y: number; // top (px)
  size: number;
  fill: keyof typeof FILL;
  align?: 'left' | 'center' | 'right';
  serif?: boolean;
  weight?: number;
  kind?: 'pop' | 'slam' | 'letters' | 'rise';
  tilt?: number;
  track?: number;
};

// One kinetic word: in-animation keyed to the spoken word, quick blur-out at the group's end.
const Word: React.FC<WordProps> = ({t, at, out, text, x, y, size, fill, align = 'left', serif, weight = 900, kind = 'pop', tilt = 0, track = -0.045}) => {
  const {fps} = useVideoConfig();
  if (t < at - 0.02 || t > out + 0.2) return null;
  const f = Math.round((t - at) * fps);
  const sp = spring({frame: f, fps, config: {damping: 13, stiffness: 190, mass: 0.7}});
  const lin = interpolate(t, [at, at + 0.14], [0, 1], clamp);
  const ex = interpolate(t, [out, out + 0.14], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});

  let sc = 1, ty = 0, blur = 0, op = lin;
  if (kind === 'pop') { sc = 0.55 + 0.45 * sp; blur = (1 - lin) * 10; }
  if (kind === 'slam') { sc = interpolate(t, [at, at + 0.16], [2.1, 1], {...clamp, easing: ease}) * (1 + 0.04 * (1 - sp)); blur = (1 - lin) * 18; }
  if (kind === 'rise') { ty = (1 - sp) * size * 0.6; blur = (1 - lin) * 6; }
  sc *= 1 + ex * 0.18;
  blur += ex * 16;
  op *= 1 - ex;

  const tx = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0%';
  const base: React.CSSProperties = {
    position: 'absolute', left: x, top: y, whiteSpace: 'nowrap',
    fontFamily: serif ? 'PlayX' : 'PopX', fontStyle: serif ? 'italic' : 'normal', fontWeight: weight,
    fontSize: size, lineHeight: 1, letterSpacing: `${track}em`,
    transform: `translate(${tx}, ${ty}px) scale(${sc}) rotate(${tilt}deg)`, transformOrigin: align === 'center' ? '50% 60%' : align === 'right' ? '100% 60%' : '0% 60%',
    opacity: op, filter: `blur(${blur}px) ${shadow}`, paddingBottom: size * 0.12, paddingRight: size * 0.06,
  };
  const paint: React.CSSProperties = {backgroundImage: FILL[fill], WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', backgroundSize: '100% 100%'};

  if (kind === 'letters') {
    return (
      <div style={base}>
        {text.split('').map((ch, i) => {
          const fl = Math.round((t - at - i * 0.028) * fps);
          const s2 = spring({frame: fl, fps, config: {damping: 12, stiffness: 210, mass: 0.6}});
          const o2 = interpolate(fl, [0, 3], [0, 1], clamp);
          return (
            <span key={i} style={{display: 'inline-block', transform: `translateY(${(1 - s2) * size * 0.55}px) scale(${0.7 + 0.3 * s2})`, opacity: o2, ...paint, backgroundSize: `${text.length * 100}% 100%`, backgroundPosition: `${(i / Math.max(1, text.length - 1)) * 100}% 0`}}>
              {ch}
            </span>
          );
        })}
      </div>
    );
  }
  return <div style={{...base, ...paint}}>{text}</div>;
};

// ---------------------------------------------------------------- neon line icons (stroke draw-on)
const Draw: React.FC<{t: number; at: number; out: number; dur?: number; children: (len: number) => React.ReactNode}> = ({t, at, out, dur = 0.5, children}) => {
  if (t < at || t > out + 0.2) return null;
  const p = interpolate(t, [at, at + dur], [1, 0], {...clamp, easing: ease});
  const o = 1 - interpolate(t, [out, out + 0.15], [0, 1], clamp);
  return <g opacity={o}>{children(p)}</g>;
};

const NEON = '#3FD4FF';
const neon: React.SVGProps<SVGPathElement> = {fill: 'none', stroke: NEON, strokeWidth: 9, strokeLinecap: 'round', strokeLinejoin: 'round', pathLength: 1, strokeDasharray: 1};

const Sparkle: React.FC<{t: number; at: number; out: number; x: number; y: number; r?: number; rot?: number; col?: string}> = ({t, at, out, x, y, r = 46, rot = 0, col = NEON}) => {
  if (t < at || t > out + 0.2) return null;
  const p = interpolate(t, [at, at + 0.28], [0, 1], {...clamp, easing: ease});
  const o = interpolate(t, [at + 0.5, at + 0.9], [1, 0.85], clamp) * (1 - interpolate(t, [out, out + 0.15], [0, 1], clamp));
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={o}>
      {[0, 90, 180, 270].map((a) => (
        <line key={a} x1={0} y1={-r * 0.35 - p * r * 0.25} x2={0} y2={-r * 0.35 - p * r * 0.85} stroke={col} strokeWidth={8} strokeLinecap="round" transform={`rotate(${a})`} />
      ))}
    </g>
  );
};

// ---------------------------------------------------------------- light leak
const Leak: React.FC<{t: number; at: number; col: string; x: number; y: number; r?: number}> = ({t, at, col, x, y, r = 900}) => {
  const k = interpolate(t, [at - 0.05, at + 0.05, at + 0.7], [0, 1, 0], clamp);
  if (k <= 0) return null;
  return <AbsoluteFill style={{background: `radial-gradient(circle at ${x}px ${y}px, ${col} 0, transparent ${r}px)`, mixBlendMode: 'screen', opacity: k * 0.85}} />;
};

// ---------------------------------------------------------------- groups
const G1 = [W(0) - 0.05, W(3) - 0.04] as const;
const G2 = [W(3) - 0.02, W(7) - 0.06] as const;
const G3 = [W(7) - 0.02, 99] as const;
// after "customer" lands, lift it above his head as he walks into the lens
const lift = (t: number) => interpolate(t, [4.4, 4.85], [0, -385], {...clamp, easing: Easing.bezier(0.65, 0, 0.35, 1)});

const Back: React.FC<{t: number}> = ({t}) => (
  <>
    {/* G1: storefront outline + BUSINESS behind him */}
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <Draw t={t} at={W(1) - 0.05} out={G1[1]} dur={0.55}>
        {(p) => (
          <g transform="translate(540 760)" style={{filter: `drop-shadow(0 0 14px ${NEON})`}}>
            <path {...neon} strokeDashoffset={p} d="M-330 -230 L330 -230 L370 -120 L-370 -120 Z" />
            <path {...neon} strokeDashoffset={p} d="M-370 -120 q46 70 92 0 q46 70 92 0 q46 70 92 0 q46 70 92 0 q46 70 92 0 q46 70 92 0 q46 70 92 0 q46 70 92 0" />
            <path {...neon} strokeDashoffset={p} d="M-320 -60 L-320 300 M320 -60 L320 300 M-360 300 L360 300" />
          </g>
        )}
      </Draw>
      <Sparkle t={t} at={W(1) + 0.25} out={G1[1]} x={905} y={395} rot={8} />
      <Sparkle t={t} at={W(1) + 0.32} out={G1[1]} x={170} y={560} r={36} col="#FFFFFF" />

      {/* G2: two overlapping circles — "in common" */}
      <Draw t={t} at={W(3) + 0.02} out={G2[1]} dur={0.6}>
        {(p) => (
          <g style={{filter: 'drop-shadow(0 0 12px rgba(120,255,90,0.9))'}}>
            <circle cx={400} cy={700} r={290} fill="none" stroke="#7CFF4A" strokeWidth={8} pathLength={1} strokeDasharray={1} strokeDashoffset={p} transform="rotate(-90 400 700)" />
            <circle cx={680} cy={700} r={290} fill="none" stroke="#FFFFFF" strokeWidth={8} pathLength={1} strokeDasharray={1} strokeDashoffset={p} transform="rotate(90 680 700)" />
          </g>
        )}
      </Draw>

      {/* G3: frame + bursts around "customer" */}
      <Draw t={t} at={W(9) + 0.1} out={G3[1]} dur={0.6}>
        {(p) => (
          <g style={{filter: `drop-shadow(0 0 14px ${NEON})`}} transform={`translate(0 ${lift(t)})`}>
            <rect x={70} y={420} width={940} height={380} rx={40} fill="none" stroke="#FFFFFF" strokeOpacity={0.9} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={p} />
          </g>
        )}
      </Draw>
    </svg>

    <Word t={t} at={W(1)} out={G1[1]} text="BUSINESS" x={540} y={470} size={198} fill="orange" align="center" kind="letters" track={-0.05} />
    <Word t={t} at={W(3)} out={G2[1]} text="one" x={540} y={265} size={360} fill="white" align="center" kind="slam" track={-0.06} />
    <Word t={t} at={W(9)} out={G3[1]} text="customer" x={540} y={490 + lift(t)} size={204} fill="blue" align="center" kind="letters" track={-0.055} />
  </>
);

const Front: React.FC<{t: number}> = ({t}) => (
  <>
    {/* G1 */}
    <Word t={t} at={W(0)} out={G1[1]} text="every" x={150} y={330} size={120} fill="white" kind="rise" weight={800} />
    <Word t={t} at={W(2)} out={G1[1]} text="has" x={930} y={700} size={118} fill="cyan" align="right" kind="pop" weight={800} />

    {/* G2 */}
    <Word t={t} at={W(4)} out={G2[1]} text="thing" x={540} y={640} size={210} fill="green" align="center" kind="pop" />
    <Word t={t} at={W(5)} out={G2[1]} text="in" x={150} y={905} size={96} fill="white" kind="rise" weight={800} />
    <Word t={t} at={W(6)} out={G2[1]} text="common" x={265} y={860} size={190} fill="cyan" serif kind="rise" track={-0.03} />

    {/* G3 */}
    <Word t={t} at={W(7)} out={4.3} text="that" x={200} y={300} size={118} fill="white" kind="rise" weight={800} />
    <Word t={t} at={W(8)} out={4.3} text="is" x={505} y={300} size={118} fill="cyan" kind="pop" weight={800} />
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <Sparkle t={t} at={W(9) + 0.12} out={G3[1]} x={985} y={410 + lift(t)} r={52} rot={10} />
      <Sparkle t={t} at={W(9) + 0.2} out={G3[1]} x={95} y={815 + lift(t)} r={40} col="#FF8A1C" rot={-6} />
    </svg>
  </>
);

// ---------------------------------------------------------------- film
export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;

  // camera: slow push, punch-ins on group hits, short shake on "customer"
  const punch = (at: number, amt: number) => {
    const f = Math.round((t - at) * fps);
    if (f < 0) return 0;
    return amt * Math.exp(-f / 7) * (1 - Math.exp(-f / 1.2));
  };
  const zoom = 1.03 + t * 0.008 + punch(W(1), 0.035) + punch(W(3), 0.03) + punch(W(9), 0.06);
  const sh = Math.max(0, 1 - (t - W(9)) / 0.3) * (t >= W(9) ? 1 : 0);
  const sx = Math.sin(t * 93) * 9 * sh, sy = Math.cos(t * 71) * 7 * sh;
  const cam: React.CSSProperties = {transform: `translate(${sx}px, ${sy}px) scale(${zoom})`, transformOrigin: '50% 38%'};

  const fg = staticFile(`clips/fg/f${String(Math.min(frame, edit.frames - 1)).padStart(4, '0')}.webp`);

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <style>{FONTS}</style>
      <AbsoluteFill style={cam}>
        <OffthreadVideo src={staticFile('clips/main.mp4')} muted style={{width: 1080, height: 1920, filter: 'contrast(1.07) saturate(1.12) brightness(1.02)'}} />
        <Back t={t} />
        <Img src={fg} style={{position: 'absolute', inset: 0, width: 1080, height: 1920, filter: 'contrast(1.07) saturate(1.12) brightness(1.02)'}} />
        <Front t={t} />
      </AbsoluteFill>

      <Leak t={t} at={W(1)} col="rgba(255,120,30,0.75)" x={1000} y={260} />
      <Leak t={t} at={W(3)} col="rgba(140,255,120,0.45)" x={80} y={300} r={700} />
      <Leak t={t} at={W(9)} col="rgba(40,120,255,0.8)" x={1080} y={900} r={1000} />

      {/* vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.35) 100%)', pointerEvents: 'none'}} />

      <Audio src={staticFile('audio/voice.wav')} />
      <Audio src={staticFile('audio/score.wav')} volume={0.55} />
    </AbsoluteFill>
  );
};
