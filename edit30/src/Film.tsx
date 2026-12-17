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
const inOut = Easing.bezier(0.65, 0, 0.35, 1);

// ---------------------------------------------------------------- palette (textured fills like the reference)
const FILL = {
  orange:
    'radial-gradient(circle at 22% 35%, #FFC15A 0 10%, transparent 32%), radial-gradient(circle at 64% 72%, #FF3D00 0 12%, transparent 40%), radial-gradient(circle at 85% 25%, #FFB000 0 8%, transparent 30%), linear-gradient(100deg, #FF4A00, #FF8A1C 45%, #FF5200 75%, #FF9A2E)',
  blue:
    'radial-gradient(circle at 30% 30%, #9BEBFF 0 8%, transparent 30%), radial-gradient(circle at 75% 70%, #1E5BFF 0 12%, transparent 42%), linear-gradient(100deg, #19C8FF, #3EA2FF 50%, #2F6BFF)',
  green: 'radial-gradient(circle at 25% 40%, #C9FF6A 0 9%, transparent 30%), linear-gradient(100deg, #1FE05A, #6BFF3A 55%, #22D65E)',
  white: 'linear-gradient(180deg, #FFFFFF, #F1F4F8)',
  cyan: 'linear-gradient(100deg, #39E0FF, #1FB6FF 60%, #4FD8FF)',
};
const shadow = 'drop-shadow(0 8px 22px rgba(0,0,0,0.28)) drop-shadow(0 2px 3px rgba(0,0,0,0.25))';

// ---------------------------------------------------------------- groups + how each one leaves
const G1 = [W(0) - 0.05, W(3) - 0.04] as const; // leaves by zooming through the lens
const G2 = [W(3) - 0.02, W(7) - 0.06] as const; // leaves with a whip pan
const G3 = [W(7) - 0.02, 99] as const;
type Exit = 'zoom' | 'whip';
const lift = (t: number) => interpolate(t, [4.4, 4.85], [0, -385], {...clamp, easing: inOut});

// shared in/hold/out motion for words and icons
const motion = (t: number, at: number, out: number, exit: Exit, fps: number) => {
  const f = Math.round((t - at) * fps);
  const sp = spring({frame: f, fps, config: {damping: 11, stiffness: 230, mass: 0.6}});
  const lin = interpolate(t, [at, at + 0.1], [0, 1], clamp);
  const ex = interpolate(t, [out - 0.06, out + 0.12], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const drift = 1 + 0.045 * interpolate(t, [at, at + 1.4], [0, 1], clamp);
  return {sp, lin, ex, drift, exSc: exit === 'zoom' ? 1 + ex * 1.4 : 1, exX: exit === 'whip' ? -ex * 1300 : 0, exBlur: ex * (exit === 'zoom' ? 22 : 14)};
};

type WordProps = {
  t: number; at: number; out: number; exit: Exit;
  text: string; x: number; y: number; size: number; fill: keyof typeof FILL;
  align?: 'left' | 'center' | 'right'; serif?: boolean; weight?: number;
  kind?: 'pop' | 'slam' | 'letters' | 'fly'; from?: -1 | 1; track?: number;
};

const Word: React.FC<WordProps> = ({t, at, out, exit, text, x, y, size, fill, align = 'left', serif, weight = 900, kind = 'pop', from = -1, track = -0.045}) => {
  const {fps} = useVideoConfig();
  if (t < at - 0.02 || t > out + 0.2) return null;
  const m = motion(t, at, out, exit, fps);
  let sc = 1, tx = 0, sx = 1, blur = 0, rot = 0;
  if (kind === 'pop') { sc = 0.3 + 0.7 * m.sp; blur = (1 - m.lin) * 10; rot = (1 - m.sp) * -8 * from; }
  if (kind === 'slam') { sc = interpolate(t, [at, at + 0.13], [2.6, 1], {...clamp, easing: ease}) * (1 + 0.06 * (1 - m.sp)); blur = (1 - m.lin) * 20; }
  if (kind === 'fly') { const p = interpolate(t, [at, at + 0.2], [0, 1], {...clamp, easing: ease}); tx = (1 - p) * 760 * from; sx = 1 + (1 - p) * 0.9; blur = (1 - p) * 14; }
  sc *= m.drift * m.exSc;
  blur += m.exBlur;
  const op = (kind === 'letters' ? 1 : m.lin) * (1 - interpolate(t, [out, out + 0.12], [0, 1], clamp));

  const ax = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0%';
  const base: React.CSSProperties = {
    position: 'absolute', left: x, top: y, whiteSpace: 'nowrap',
    fontFamily: serif ? 'PlayX' : 'PopX', fontStyle: serif ? 'italic' : 'normal', fontWeight: weight,
    fontSize: size, lineHeight: 1, letterSpacing: `${track}em`,
    transform: `translate(calc(${ax} + ${tx + m.exX}px), 0) scale(${sc * sx}, ${sc}) rotate(${rot}deg)`,
    transformOrigin: align === 'center' ? '50% 60%' : align === 'right' ? '100% 60%' : '0% 60%',
    opacity: op, filter: `blur(${blur}px) ${shadow}`, paddingBottom: size * 0.12, paddingRight: size * 0.06,
  };
  const paint: React.CSSProperties = {backgroundImage: FILL[fill], WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'};

  if (kind === 'letters') {
    // every letter slams down from big + blurred, staggered — then gets a tiny bounce
    return (
      <div style={base}>
        {text.split('').map((ch, i) => {
          const a = at + i * 0.03;
          const p = interpolate(t, [a, a + 0.12], [0, 1], {...clamp, easing: ease});
          const s2 = spring({frame: Math.round((t - a) * fps), fps, config: {damping: 9, stiffness: 260, mass: 0.5}});
          return (
            <span key={i} style={{display: 'inline-block', transform: `translateY(${(1 - s2) * -size * 0.35}px) scale(${interpolate(p, [0, 1], [2.4, 1])})`, opacity: p, filter: `blur(${(1 - p) * 12}px)`, ...paint, backgroundSize: `${text.length * 100}% 100%`, backgroundPosition: `${(i / Math.max(1, text.length - 1)) * 100}% 0`}}>
              {ch}
            </span>
          );
        })}
      </div>
    );
  }
  return <div style={{...base, ...paint}}>{text}</div>;
};

// ---------------------------------------------------------------- real 3D icons (Fluent): spring in with a spin, bob while held
const Icon: React.FC<{t: number; at: number; out: number; exit: Exit; src: string; x: number; y: number; size: number; tilt?: number; seed?: number}> = ({t, at, out, exit, src, x, y, size, tilt = 0, seed = 0}) => {
  const {fps} = useVideoConfig();
  if (t < at - 0.02 || t > out + 0.2) return null;
  const m = motion(t, at, out, exit, fps);
  const bob = Math.sin((t - at) * 3.2 + seed) * 14;
  const sway = Math.sin((t - at) * 2.4 + seed) * 6;
  const sc = m.sp * m.exSc * (1 + 0.04 * Math.sin((t - at) * 5 + seed));
  const rot = tilt + (1 - m.sp) * -70 + sway;
  return (
    <Img src={staticFile(`icons/${src}.png`)} style={{position: 'absolute', left: x - size / 2, top: y - size / 2 + bob, width: size, height: size,
      transform: `translateX(${m.exX}px) scale(${sc}) rotate(${rot}deg)`, opacity: m.lin * (1 - interpolate(t, [out, out + 0.12], [0, 1], clamp)),
      filter: `blur(${m.exBlur + (1 - m.lin) * 8}px) drop-shadow(0 22px 26px rgba(0,0,0,0.35))`}} />
  );
};

// ---------------------------------------------------------------- neon line work
const Draw: React.FC<{t: number; at: number; out: number; exit: Exit; dur?: number; children: (len: number) => React.ReactNode; cx?: number; cy?: number}> = ({t, at, out, exit, dur = 0.45, children, cx = 540, cy = 760}) => {
  const {fps} = useVideoConfig();
  if (t < at || t > out + 0.2) return null;
  const m = motion(t, at, out, exit, fps);
  const p = interpolate(t, [at, at + dur], [1, 0], {...clamp, easing: ease});
  return <g opacity={1 - interpolate(t, [out, out + 0.12], [0, 1], clamp)} transform={`translate(${m.exX} 0) translate(${cx} ${cy}) scale(${m.drift * m.exSc}) translate(${-cx} ${-cy})`}>{children(p)}</g>;
};
const NEON = '#3FD4FF';
const neon: React.SVGProps<SVGPathElement> = {fill: 'none', stroke: NEON, strokeWidth: 9, strokeLinecap: 'round', strokeLinejoin: 'round', pathLength: 1, strokeDasharray: 1};

const Sparkle: React.FC<{t: number; at: number; out: number; x: number; y: number; r?: number; rot?: number; col?: string}> = ({t, at, out, x, y, r = 46, rot = 0, col = NEON}) => {
  if (t < at || t > out + 0.2) return null;
  const p = interpolate(t, [at, at + 0.22], [0, 1], {...clamp, easing: ease});
  const tw = 0.85 + 0.15 * Math.sin((t - at) * 14);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot + (t - at) * 40}) scale(${tw})`} opacity={1 - interpolate(t, [out, out + 0.12], [0, 1], clamp)}>
      {[0, 90, 180, 270].map((a) => (
        <line key={a} x1={0} y1={-r * 0.35 - p * r * 0.25} x2={0} y2={-r * 0.35 - p * r * 0.85} stroke={col} strokeWidth={8} strokeLinecap="round" transform={`rotate(${a})`} />
      ))}
    </g>
  );
};

// radial speed-line burst behind a hero word
const Burst: React.FC<{t: number; at: number; x: number; y: number; col: string}> = ({t, at, x, y, col}) => {
  const p = interpolate(t, [at, at + 0.45], [0, 1], {...clamp, easing: ease});
  if (t < at || p >= 1) return null;
  return (
    <g transform={`translate(${x} ${y})`} opacity={1 - p}>
      {Array.from({length: 16}, (_, i) => {
        const a = (i / 16) * Math.PI * 2 + 0.2;
        const r0 = 180 + p * 420, r1 = r0 + 90 + (i % 3) * 60;
        return <line key={i} x1={Math.cos(a) * r0} y1={Math.sin(a) * r0} x2={Math.cos(a) * r1} y2={Math.sin(a) * r1} stroke={col} strokeWidth={10 - p * 6} strokeLinecap="round" />;
      })}
    </g>
  );
};

const Leak: React.FC<{t: number; at: number; col: string; x: number; y: number; r?: number}> = ({t, at, col, x, y, r = 900}) => {
  const k = interpolate(t, [at - 0.05, at + 0.05, at + 0.7], [0, 1, 0], clamp);
  if (k <= 0) return null;
  return <AbsoluteFill style={{background: `radial-gradient(circle at ${x}px ${y}px, ${col} 0, transparent ${r}px)`, mixBlendMode: 'screen', opacity: k * 0.85}} />;
};

// ---------------------------------------------------------------- layers
const Back: React.FC<{t: number}> = ({t}) => (
  <>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <Draw t={t} at={W(1) - 0.05} out={G1[1]} exit="zoom">
        {(p) => (
          <g transform="translate(540 760)" style={{filter: `drop-shadow(0 0 14px ${NEON})`}}>
            <path {...neon} strokeDashoffset={p} d="M-330 -230 L330 -230 L370 -120 L-370 -120 Z" />
            <path {...neon} strokeDashoffset={p} d="M-370 -120 q46 70 92 0 q46 70 92 0 q46 70 92 0 q46 70 92 0 q46 70 92 0 q46 70 92 0 q46 70 92 0 q46 70 92 0" />
            <path {...neon} strokeDashoffset={p} d="M-320 -60 L-320 300 M320 -60 L320 300 M-360 300 L360 300" />
          </g>
        )}
      </Draw>
      <Draw t={t} at={W(3) + 0.02} out={G2[1]} exit="whip" cy={700}>
        {(p) => (
          <g style={{filter: 'drop-shadow(0 0 12px rgba(120,255,90,0.9))'}}>
            <g transform={`rotate(${(t - W(3)) * 25} 400 700)`}><circle cx={400} cy={700} r={290} fill="none" stroke="#7CFF4A" strokeWidth={8} pathLength={1} strokeDasharray={1} strokeDashoffset={p} transform="rotate(-90 400 700)" /></g>
            <g transform={`rotate(${-(t - W(3)) * 25} 680 700)`}><circle cx={680} cy={700} r={290} fill="none" stroke="#FFFFFF" strokeWidth={8} pathLength={1} strokeDasharray={1} strokeDashoffset={p} transform="rotate(90 680 700)" /></g>
          </g>
        )}
      </Draw>
      <Burst t={t} at={W(9)} x={540} y={600} col="rgba(80,200,255,0.9)" />
      <Draw t={t} at={W(9) + 0.1} out={G3[1]} exit="zoom" dur={0.5} cy={610}>
        {(p) => (
          <g style={{filter: `drop-shadow(0 0 14px ${NEON})`}} transform={`translate(0 ${lift(t)})`}>
            <rect x={70} y={430} width={940} height={370} rx={40} fill="none" stroke="#FFFFFF" strokeOpacity={0.9} strokeWidth={5} pathLength={1} strokeDasharray={1} strokeDashoffset={p} />
          </g>
        )}
      </Draw>
    </svg>

    <Word t={t} at={W(1)} out={G1[1]} exit="zoom" text="BUSINESS" x={540} y={470} size={198} fill="orange" align="center" kind="letters" track={-0.05} />
    <Word t={t} at={W(3)} out={G2[1]} exit="whip" text="one" x={540} y={265} size={360} fill="white" align="center" kind="slam" track={-0.06} />
    <Word t={t} at={W(9)} out={G3[1]} exit="zoom" text="customer" x={540} y={490 + lift(t)} size={204} fill="blue" align="center" kind="letters" track={-0.055} />
  </>
);

const Front: React.FC<{t: number}> = ({t}) => (
  <>
    {/* G1 */}
    <Word t={t} at={W(0)} out={G1[1]} exit="zoom" text="every" x={150} y={330} size={120} fill="white" kind="fly" from={-1} weight={800} />
    <Word t={t} at={W(2)} out={G1[1]} exit="zoom" text="has" x={930} y={700} size={118} fill="cyan" align="right" kind="pop" from={1} weight={800} />
    <Icon t={t} at={W(1) + 0.05} out={G1[1]} exit="zoom" src="building" x={890} y={300} size={210} tilt={8} seed={1} />
    <Icon t={t} at={W(1) + 0.2} out={G1[1]} exit="zoom" src="briefcase" x={170} y={1040} size={200} tilt={-10} seed={2} />

    {/* G2 */}
    <Word t={t} at={W(4)} out={G2[1]} exit="whip" text="thing" x={540} y={640} size={210} fill="green" align="center" kind="pop" />
    <Word t={t} at={W(5)} out={G2[1]} exit="whip" text="in" x={150} y={905} size={96} fill="white" kind="fly" from={-1} weight={800} />
    <Word t={t} at={W(6)} out={G2[1]} exit="whip" text="common" x={265} y={860} size={190} fill="cyan" serif kind="fly" from={1} track={-0.03} />
    <Icon t={t} at={W(6) + 0.05} out={G2[1]} exit="whip" src="handshake" x={880} y={1150} size={220} tilt={-6} seed={3} />
    <Icon t={t} at={W(3) + 0.12} out={G2[1]} exit="whip" src="star" x={150} y={330} size={150} tilt={-12} seed={4} />

    {/* G3 */}
    <Word t={t} at={W(7)} out={4.3} exit="zoom" text="that" x={200} y={300} size={118} fill="white" kind="fly" from={1} weight={800} />
    <Word t={t} at={W(8)} out={4.3} exit="zoom" text="is" x={505} y={300} size={118} fill="cyan" kind="pop" weight={800} />
    <Icon t={t} at={W(9) + 0.12} out={G3[1]} exit="zoom" src="bags" x={150} y={1060 + lift(t) * 0.4} size={210} tilt={-12} seed={5} />
    <Icon t={t} at={W(9) + 0.22} out={G3[1]} exit="zoom" src="heart" x={930} y={1000 + lift(t) * 0.4} size={170} tilt={12} seed={6} />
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

  // camera: zoom-in intro, a kick on every word, bigger hits on hero words, whips between groups
  const punch = (at: number, amt: number) => {
    const f = (t - at) * fps;
    if (f < 0) return 0;
    return amt * Math.exp(-f / 6) * (1 - Math.exp(-f / 1.1));
  };
  const intro = interpolate(t, [0, 0.5], [1, 0], {...clamp, easing: ease});
  let zoom = 1.04 + t * 0.01 + intro * 0.3;
  let rot = -intro * 4;
  edit.words.forEach((w, i) => { zoom += punch(w.s, [1, 3, 9].includes(i) ? 0 : 0.018); rot += punch(w.s, i % 2 ? 0.8 : -0.8); });
  zoom += punch(W(1), 0.05) + punch(W(3), 0.06) + punch(W(9), 0.09);
  const bump = (at: number) => interpolate(t, [at - 0.09, at, at + 0.1], [0, 1, 0], clamp);
  const z1 = bump(G1[1] + 0.03), w2 = bump(G2[1] + 0.03);
  zoom += z1 * 0.12 + w2 * 0.14;
  rot += z1 * 2.5 - w2 * 3;
  const wx = -w2 * 90;
  const camBlur = intro * 14 + z1 * 10 + w2 * 12;
  const sh = t >= W(9) ? Math.max(0, 1 - (t - W(9)) / 0.32) : 0;
  const sx = Math.sin(t * 93) * 12 * sh + wx, sy = Math.cos(t * 71) * 9 * sh;
  const cam: React.CSSProperties = {transform: `translate(${sx}px, ${sy}px) scale(${zoom}) rotate(${rot}deg)`, transformOrigin: '50% 40%', filter: camBlur > 0.3 ? `blur(${camBlur}px)` : undefined};

  const grade = 'contrast(1.07) saturate(1.12) brightness(1.02)';
  const fg = staticFile(`clips/fg/f${String(Math.min(frame, edit.frames - 1)).padStart(4, '0')}.webp`);
  const flash = Math.max(interpolate(t, [G1[1] + 0.02, G1[1] + 0.05, G1[1] + 0.16], [0, 0.45, 0], clamp), interpolate(t, [W(9) - 0.01, W(9) + 0.02, W(9) + 0.14], [0, 0.35, 0], clamp));

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <style>{FONTS}</style>
      <AbsoluteFill style={cam}>
        <OffthreadVideo src={staticFile('clips/main.mp4')} muted style={{width: 1080, height: 1920, filter: grade}} />
        <Back t={t} />
        <Img src={fg} style={{position: 'absolute', inset: 0, width: 1080, height: 1920, filter: grade}} />
        <Front t={t} />
      </AbsoluteFill>

      <Leak t={t} at={0.05} col="rgba(255,170,60,0.6)" x={1080} y={0} r={1100} />
      <Leak t={t} at={W(1)} col="rgba(255,120,30,0.75)" x={1000} y={260} />
      <Leak t={t} at={W(3)} col="rgba(140,255,120,0.45)" x={80} y={300} r={700} />
      <Leak t={t} at={W(9)} col="rgba(40,120,255,0.8)" x={1080} y={900} r={1000} />
      <AbsoluteFill style={{backgroundColor: '#fff', opacity: flash}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.35) 100%)'}} />

      <Audio src={staticFile('audio/voice.wav')} />
      <Audio src={staticFile('audio/score.wav')} volume={0.55} />
    </AbsoluteFill>
  );
};
