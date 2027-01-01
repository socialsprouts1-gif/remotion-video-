// Editorial-style people, waist-up. Soft gradients, no outlines, small features: they read as illustrated, not generated.
// Local coordinates: origin at the bottom centre of the torso, head centre near (0, -555).
import React from 'react';
import {rand} from '../lib/anim';

export type Kind = 'aarav' | 'meera' | 'riya' | 'doc';
export type Expr = 'neutral' | 'smile' | 'sad' | 'focus' | 'surprised';
export type Arm = [shoulder: number, elbow: number];
export type Held = 'phone' | 'phoneEar' | 'mug' | 'none';

type Look = {skin: string; skinD: string; hair: string; cloth: string; clothD: string; inner: string};
const LOOK: Record<Kind, Look> = {
  aarav: {skin: '#C98E66', skinD: '#A8704D', hair: '#1B1715', cloth: '#26344F', clothD: '#1B263B', inner: '#F1EEE7'},
  meera: {skin: '#D6A27E', skinD: '#B6815F', hair: '#251B17', cloth: '#D6A043', clothD: '#B9852F', inner: '#E9C77A'},
  doc: {skin: '#C99372', skinD: '#A8714F', hair: '#1C1513', cloth: '#F6F8F9', clothD: '#D3DBE0', inner: '#2FA39A'},
  riya: {skin: '#C48A63', skinD: '#A2694A', hair: '#1E1614', cloth: '#2E6B66', clothD: '#1F4F4B', inner: '#E2A947'},
};

const SH_Y = -372;
const SH_X = 148;

const Phone: React.FC<{glow: number}> = ({glow}) => (
  <g transform="translate(0,-74)">
    <rect x={-34} y={-62} width={68} height={128} rx={14} fill="#121218" />
    <rect x={-29} y={-57} width={58} height={118} rx={10} fill={glow > 0 ? '#EAE6FF' : '#2A2A35'} opacity={glow > 0 ? 0.55 + glow * 0.45 : 1} />
    {glow > 0 && (
      <g opacity={glow}>
        <rect x={-23} y={-44} width={34} height={9} rx={4.5} fill="#fff" />
        <rect x={-12} y={-29} width={34} height={9} rx={4.5} fill="#CDEFD5" />
        <rect x={-23} y={-14} width={28} height={9} rx={4.5} fill="#fff" />
      </g>
    )}
  </g>
);

const Mug: React.FC<{f: number}> = ({f}) => (
  <g transform="translate(8,-46)">
    <rect x={-36} y={-50} width={72} height={86} rx={12} fill="#EDE6DA" />
    <rect x={-36} y={-50} width={72} height={16} rx={8} fill="#D8CDBB" />
    <path d="M 36 -30 q 30 0 30 24 q 0 24 -30 24" stroke="#EDE6DA" strokeWidth={10} fill="none" />
    <rect x={-20} y={-14} width={40} height={20} rx={4} fill={'#7C3AED'} opacity={0.85} />
    {[0, 1, 2].map((i) => {
      const t = ((f + i * 20) % 60) / 60;
      return <path key={i} d={`M ${-14 + i * 14} -60 q -10 -20 0 -40 q 10 -20 0 -40`} stroke="#fff" strokeWidth={5} fill="none" strokeLinecap="round" opacity={(1 - t) * 0.45} transform={`translate(0 ${-t * 30})`} />;
    })}
  </g>
);

const ArmShape: React.FC<{side: 1 | -1; arm: Arm; L: Look; held?: Held; holdSide?: 1 | -1; glow: number; f: number; id: string}> = ({side, arm, L, held, holdSide, glow, f, id}) => {
  const [a, b] = arm;
  return (
    <g transform={`translate(${-side * SH_X}, ${SH_Y}) rotate(${side * a})`}>
      <rect x={-31} y={-18} width={62} height={222} rx={31} fill={`url(#cl-${id})`} />
      <g transform={`translate(0, 196) rotate(${side * b})`}>
        <rect x={-28} y={-16} width={56} height={190} rx={28} fill={`url(#cl-${id})`} />
        <rect x={-27} y={150} width={54} height={18} rx={8} fill={L.inner} opacity={0.9} />
        <g transform="translate(0, 196)">
          <ellipse cx={0} cy={0} rx={27} ry={31} fill={L.skin} />
          <ellipse cx={side * 15} cy={-10} rx={10} ry={17} fill={L.skin} transform={`rotate(${-28 * side} ${side * 15} -10)`} />
          {holdSide === side && held === 'phone' && <Phone glow={glow} />}
          {holdSide === side && held === 'phoneEar' && <Phone glow={0} />}
          {holdSide === side && held === 'mug' && <Mug f={f} />}
        </g>
      </g>
    </g>
  );
};

export type PersonProps = {
  kind: Kind;
  id: string; // unique per instance (gradient ids)
  f: number;
  x: number;
  y: number;
  s?: number;
  expr?: Expr;
  look?: number; // pupils -1..1
  lookDown?: number; // 0..1 eyes/head towards the phone
  tilt?: number;
  drop?: number; // 0..1 shoulders slump
  armL?: Arm; // arm on the viewer's left
  armR?: Arm;
  held?: Held;
  holdSide?: 1 | -1; // 1 = viewer's left hand
  glow?: number; // phone light on the face
  rim?: string; // rim light colour
  breath?: boolean;
};

export const Person: React.FC<PersonProps> = ({kind, id, f, x, y, s = 1, expr = 'neutral', look = 0, lookDown = 0, tilt = 0, drop = 0, armL = [6, 4], armR = [6, 4], held = 'none', holdSide = 1, glow = 0, rim, breath = true}) => {
  const L = LOOK[kind];
  const seed = kind === 'aarav' ? 1 : kind === 'meera' ? 2 : kind === 'riya' ? 3 : 4;
  const period = 96 + Math.floor(rand(seed) * 36);
  const ph = (f + seed * 23) % period;
  const blink = ph < 2 ? 1 - ph * 0.45 : ph < 4 ? 0.1 + (ph - 2) * 0.45 : 1;
  const br = breath ? Math.sin((f + seed * 11) / 26) * 3 : 0;
  const headT = tilt + Math.sin((f + seed * 7) / 40) * 1.1 + drop * 6;
  const dy = lookDown * 14 + drop * 22;
  const eyeRy = (expr === 'smile' ? 5.5 : expr === 'surprised' ? 10 : 8.5) * Math.max(0.08, blink) * (1 - lookDown * 0.35);
  const brow = expr === 'sad' ? 1 : expr === 'surprised' ? -1 : expr === 'focus' ? 0.4 : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <linearGradient id={`sk-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={L.skin} />
          <stop offset="1" stopColor={L.skinD} />
        </linearGradient>
        <linearGradient id={`cl-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={L.cloth} />
          <stop offset="1" stopColor={L.clothD} />
        </linearGradient>
        <radialGradient id={`gl-${id}`} cx="0.5" cy="0.85" r="0.7">
          <stop offset="0" stopColor="#D9D2FF" stopOpacity={0.55} />
          <stop offset="1" stopColor="#D9D2FF" stopOpacity={0} />
        </radialGradient>
      </defs>
      <g transform={`translate(0 ${-br + drop * 10})`}>
        {/* back hair */}
        {(kind === 'riya' || kind === 'doc') && <circle cx={0} cy={-650 + dy} r={44} fill={L.hair} />}
        {kind === 'meera' && <path d={`M -80 ${-560 + dy} C -88 ${-672 + dy} 88 ${-672 + dy} 80 ${-560 + dy} L 92 -400 Q 66 -380 40 -404 L -40 -404 Q -66 -380 -92 -400 Z`} fill={L.hair} />}
        {/* neck */}
        <path d={`M -26 ${-490 + dy} L 26 ${-490 + dy} L 30 -392 L -30 -392 Z`} fill={L.skinD} />
        {/* torso */}
        <path d={`M ${-178 + drop * 8} -330 Q ${-182 + drop * 8} ${-398 + drop * 14} -118 ${-408 + drop * 12} L -44 -420 Q 0 -404 44 -420 L 118 ${-408 + drop * 12} Q ${182 - drop * 8} ${-398 + drop * 14} ${178 - drop * 8} -330 L 196 0 L -196 0 Z`} fill={`url(#cl-${id})`} />
        {kind === 'aarav' ? (
          <g>
            {/* shirt + lapels */}
            <path d="M -44 -420 L 0 -300 L 44 -420 Q 0 -406 -44 -420 Z" fill={L.inner} />
            <path d="M -44 -420 L -6 -300 L -40 -250 L -86 -380 Z" fill="#30405F" />
            <path d="M 44 -420 L 6 -300 L 40 -250 L 86 -380 Z" fill="#30405F" />
            <path d="M -20 -424 L 0 -398 L 20 -424" stroke="#DCD8CF" strokeWidth={6} fill="none" />
            <rect x={70} y={-300} width={52} height={10} rx={3} fill="#1A2336" />
          </g>
        ) : kind === 'doc' ? (
          <g>
            <path d="M -44 -420 L 0 -330 L 44 -420 Q 0 -406 -44 -420 Z" fill={L.inner} />
            <path d="M -44 -420 L -2 -320 L -30 -40 L -110 -300 Z" fill="#E9EEF1" />
            <path d="M 44 -420 L 2 -320 L 30 -40 L 110 -300 Z" fill="#E9EEF1" />
            <path d="M -2 -320 L -30 -40 M 2 -320 L 30 -40" stroke="#C9D2D8" strokeWidth={3} />
            <rect x={64} y={-300} width={64} height={52} rx={6} fill="#E9EEF1" stroke="#C9D2D8" strokeWidth={3} />
            <rect x={78} y={-318} width={8} height={36} rx={3} fill="#2A6FDB" />
            <path d="M -60 -414 Q -92 -300 -52 -232 Q -20 -190 10 -230" stroke="#3A4450" strokeWidth={8} fill="none" strokeLinecap="round" />
            <path d="M 60 -414 Q 84 -340 70 -300" stroke="#3A4450" strokeWidth={8} fill="none" strokeLinecap="round" />
            <circle cx={14} cy={-232} r={16} fill="#B9C3CB" stroke="#3A4450" strokeWidth={5} />
          </g>
        ) : kind === 'riya' ? (
          <g>
            <path d="M -54 -418 Q 0 -344 54 -418" stroke={L.inner} strokeWidth={10} fill="none" strokeLinecap="round" />
            {Array.from({length: 7}).map((_, i) => (
              <circle key={i} cx={-42 + i * 14} cy={-394 + Math.abs(i - 3) * -8 + 20} r={4} fill={L.inner} opacity={0.9} />
            ))}
            <path d="M 150 -404 Q 60 -250 -10 0 L 60 0 Q 120 -230 186 -350 Z" fill={L.inner} opacity={0.92} />
            <path d="M 150 -404 Q 60 -250 -10 0" stroke="#C98E2F" strokeWidth={6} fill="none" />
          </g>
        ) : (
          <g>
            {/* ribbed neckline + texture */}
            <path d="M -50 -418 Q 0 -360 50 -418" stroke={L.inner} strokeWidth={18} fill="none" strokeLinecap="round" />
            {Array.from({length: 9}).map((_, i) => (
              <line key={i} x1={-150 + i * 37} y1={-330} x2={-160 + i * 40} y2={0} stroke={L.clothD} strokeWidth={4} opacity={0.35} />
            ))}
          </g>
        )}
        <ArmShape side={-1} arm={armR} L={L} held={held} holdSide={holdSide} glow={glow} f={f} id={id} />
        <ArmShape side={1} arm={armL} L={L} held={held} holdSide={holdSide} glow={glow} f={f} id={id} />
        {/* head */}
        <g transform={`translate(0 ${dy}) rotate(${headT} 0 -470)`}>
          <ellipse cx={-61} cy={-552} rx={13} ry={20} fill={L.skinD} />
          <ellipse cx={61} cy={-552} rx={13} ry={20} fill={L.skinD} />
          {kind !== 'aarav' && (
            <>
              <circle cx={-62} cy={-526} r={6} fill="#E3B54A" />
              <circle cx={62} cy={-526} r={6} fill="#E3B54A" />
            </>
          )}
          <path d="M -62 -560 C -64 -624 -32 -652 0 -652 C 32 -652 64 -624 62 -560 C 60 -506 32 -462 0 -460 C -32 -462 -60 -506 -62 -560 Z" fill={`url(#sk-${id})`} />
          {kind === 'aarav' && <path d="M -60 -548 C -56 -500 -28 -463 0 -462 C 28 -463 56 -500 60 -548 C 42 -520 22 -512 0 -512 C -22 -512 -42 -520 -60 -548 Z" fill={L.hair} opacity={0.2} />}
          {/* hair */}
          {kind === 'aarav' ? (
            <path d="M -66 -566 C -74 -650 -22 -680 12 -676 C 56 -672 78 -634 66 -566 C 62 -598 50 -620 18 -624 C -12 -628 -42 -618 -54 -594 C -58 -584 -62 -576 -66 -566 Z" fill={L.hair} />
          ) : kind === 'riya' || kind === 'doc' ? (
            <path d="M -66 -556 C -76 -650 -10 -676 0 -660 C 10 -676 76 -650 66 -556 C 58 -606 26 -626 0 -628 C -26 -626 -58 -606 -66 -556 Z" fill={L.hair} />
          ) : (
            <path d="M -66 -560 C -74 -656 40 -690 68 -590 C 70 -580 68 -570 66 -560 C 54 -612 10 -630 -14 -604 C -30 -586 -48 -574 -66 -560 Z" fill={L.hair} />
          )}
          {kind === 'riya' && <circle cx={0} cy={-596} r={4.5} fill="#B3322C" />}
          {/* brows */}
          <g stroke={L.hair} strokeWidth={5} strokeLinecap="round" fill="none">
            <path d={`M -38 ${-584 + brow * 2} Q -26 ${-590 - brow * 2} -13 ${-586 - brow * 5}`} />
            <path d={`M 38 ${-584 + brow * 2} Q 26 ${-590 - brow * 2} 13 ${-586 - brow * 5}`} />
          </g>
          {/* eyes */}
          {[-25, 25].map((ex) => (
            <ellipse key={ex} cx={ex + look * 4} cy={-561 + lookDown * 6} rx={6.5} ry={eyeRy} fill="#1B1716" />
          ))}
          {/* nose */}
          <path d="M 2 -556 Q -8 -532 -2 -526 Q 4 -523 9 -528" stroke={L.skinD} strokeWidth={3.5} fill="none" strokeLinecap="round" />
          {/* cheeks */}
          <ellipse cx={-36} cy={-524} rx={12} ry={7} fill="#E07A6A" opacity={expr === 'smile' ? 0.28 : 0.12} />
          <ellipse cx={36} cy={-524} rx={12} ry={7} fill="#E07A6A" opacity={expr === 'smile' ? 0.28 : 0.12} />
          {/* mouth */}
          {expr === 'smile' ? (
            <path d="M -16 -503 Q 0 -490 16 -503" stroke="#7A3A2E" strokeWidth={4.5} fill="none" strokeLinecap="round" />
          ) : expr === 'sad' ? (
            <path d="M -12 -496 Q 0 -504 12 -496" stroke="#7A3A2E" strokeWidth={4} fill="none" strokeLinecap="round" />
          ) : expr === 'surprised' ? (
            <ellipse cx={0} cy={-499} rx={6} ry={8} fill="#6B2E25" />
          ) : (
            <path d="M -10 -500 L 10 -500" stroke="#7A3A2E" strokeWidth={4} strokeLinecap="round" />
          )}
          {glow > 0 && <ellipse cx={0} cy={-520} rx={110} ry={120} fill={`url(#gl-${id})`} opacity={glow} />}
          {rim && <path d="M 56 -600 C 66 -570 64 -520 40 -480" stroke={rim} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.6} />}
        </g>
        {rim && <path d={`M 120 -406 Q 176 -398 178 -330 L 190 -120`} stroke={rim} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.45} />}
      </g>
    </g>
  );
};
