import React from 'react';
import {C} from './ui';

/** Simple flat line icons (drawn here, no external logos). viewBox 0 0 100 100. */
export type IconName =
  | 'camera' | 'megaphone' | 'chat' | 'search' | 'upgrade' | 'factory' | 'truck' | 'check' | 'pin' | 'star'
  | 'bot' | 'doc' | 'insta' | 'fb' | 'growth' | 'user' | 'mail' | 'clock' | 'play';

export const Icon: React.FC<{name: IconName; size: number; color?: string; fill?: string; sw?: number; style?: React.CSSProperties}> = ({
  name,
  size,
  color = C.dark,
  fill = C.beige,
  sw = 6,
  style,
}) => {
  const p = {stroke: color, strokeWidth: sw, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const g: Record<IconName, React.ReactNode> = {
    camera: (
      <>
        <rect x="10" y="28" width="80" height="56" rx="12" fill={fill} {...p} />
        <path d="M34 28 l6 -10 h20 l6 10" {...p} />
        <circle cx="50" cy="56" r="15" fill={C.white} {...p} />
        <circle cx="76" cy="40" r="3" fill={color} stroke="none" />
      </>
    ),
    megaphone: (
      <>
        <path d="M14 42 h14 l40 -22 v60 l-40 -22 h-14 z" fill={fill} {...p} />
        <path d="M28 58 l6 24 h12 l-6 -24" {...p} />
        <path d="M80 38 q8 12 0 24" {...p} />
      </>
    ),
    chat: (
      <>
        <path d="M50 12 a38 38 0 1 1 -21 70 l-17 6 l6 -16 a38 38 0 0 1 32 -60 z" fill={fill} {...p} />
        <path d="M37 34 q-4 12 8 24 q12 12 22 6 l-6 -8 l-6 3 q-8 -4 -12 -12 l3 -6 z" fill={color} stroke={color} strokeWidth={2} strokeLinejoin="round" />
      </>
    ),
    search: (
      <>
        <circle cx="42" cy="42" r="26" fill={fill} {...p} />
        <path d="M61 61 l24 24" {...p} />
      </>
    ),
    upgrade: (
      <>
        <rect x="12" y="46" width="56" height="40" rx="8" fill={fill} {...p} />
        <circle cx="40" cy="66" r="9" {...p} />
        <path d="M76 70 v-50 m-14 14 l14 -14 l14 14" {...p} />
      </>
    ),
    factory: (
      <>
        <path d="M10 86 v-40 l22 14 v-14 l22 14 v-14 l22 14 v-38 h12 v64 z" fill={fill} {...p} />
        <rect x="22" y="70" width="10" height="10" fill={color} stroke="none" />
        <rect x="44" y="70" width="10" height="10" fill={color} stroke="none" />
        <rect x="66" y="70" width="10" height="10" fill={color} stroke="none" />
      </>
    ),
    truck: (
      <>
        <rect x="8" y="30" width="54" height="40" rx="5" fill={fill} {...p} />
        <path d="M62 44 h16 l12 14 v12 h-28 z" fill={C.white} {...p} />
        <circle cx="26" cy="76" r="8" fill={C.white} {...p} />
        <circle cx="74" cy="76" r="8" fill={C.white} {...p} />
      </>
    ),
    check: <path d="M22 52 l18 18 l38 -40" {...p} />,
    pin: (
      <>
        <path d="M50 92 c-18 -24 -30 -38 -30 -54 a30 30 0 0 1 60 0 c0 16 -12 30 -30 54 z" fill={fill} {...p} />
        <circle cx="50" cy="38" r="11" fill={C.white} {...p} />
      </>
    ),
    star: <path d="M50 10 l12 26 l28 3 l-21 19 l6 28 l-25 -14 l-25 14 l6 -28 l-21 -19 l28 -3 z" fill={fill} {...p} />,
    bot: (
      <>
        <rect x="16" y="30" width="68" height="54" rx="16" fill={fill} {...p} />
        <path d="M50 30 v-14" {...p} />
        <circle cx="50" cy="13" r="4" fill={color} stroke="none" />
        <circle cx="36" cy="56" r="6" fill={color} stroke="none" />
        <circle cx="64" cy="56" r="6" fill={color} stroke="none" />
        <path d="M40 72 h20" {...p} />
      </>
    ),
    doc: (
      <>
        <path d="M22 10 h40 l18 18 v62 h-58 z" fill={fill} {...p} />
        <path d="M34 46 h32 M34 60 h32 M34 74 h20" {...p} />
      </>
    ),
    insta: (
      <>
        <rect x="14" y="14" width="72" height="72" rx="22" fill={fill} {...p} />
        <circle cx="50" cy="50" r="16" {...p} />
        <circle cx="70" cy="30" r="4" fill={color} stroke="none" />
      </>
    ),
    fb: (
      <>
        <rect x="14" y="14" width="72" height="72" rx="18" fill={fill} {...p} />
        <path d="M58 86 v-34 h12 m-12 0 h-12 m12 0 v-10 q0 -10 10 -10 h6" {...p} />
      </>
    ),
    growth: (
      <>
        <path d="M12 84 h78" {...p} />
        <path d="M16 70 l22 -20 l16 12 l30 -34" {...p} />
        <path d="M68 28 h16 v16" {...p} />
      </>
    ),
    user: (
      <>
        <circle cx="50" cy="34" r="16" fill={fill} {...p} />
        <path d="M18 88 q0 -30 32 -30 q32 0 32 30" fill={fill} {...p} />
      </>
    ),
    mail: (
      <>
        <rect x="10" y="22" width="80" height="58" rx="10" fill={fill} {...p} />
        <path d="M14 28 l36 28 l36 -28" {...p} />
      </>
    ),
    clock: (
      <>
        <circle cx="50" cy="50" r="38" fill={fill} {...p} />
        <path d="M50 26 v24 l16 10" {...p} />
      </>
    ),
    play: (
      <>
        <rect x="12" y="20" width="76" height="60" rx="14" fill={fill} {...p} />
        <path d="M42 36 l22 14 l-22 14 z" fill={color} {...p} />
      </>
    ),
  };
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{overflow: 'visible', ...style}}>
      <g fill="none">{g[name]}</g>
    </svg>
  );
};

/** Gear (rotates) */
export const Gear: React.FC<{size: number; rot: number; color?: string; fill?: string}> = ({size, rot, color = C.dark, fill = C.beige}) => {
  const teeth = 8;
  let d = '';
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i / (teeth * 2)) * Math.PI * 2;
    const r1 = i % 2 ? 34 : 44;
    const a2 = ((i + 1) / (teeth * 2)) * Math.PI * 2;
    d += `${i === 0 ? 'M' : 'L'}${50 + r1 * Math.cos(a)} ${50 + r1 * Math.sin(a)} L${50 + r1 * Math.cos(a2)} ${50 + r1 * Math.sin(a2)} `;
  }
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{transform: `rotate(${rot}deg)`, overflow: 'visible'}}>
      <path d={d + 'Z'} fill={fill} stroke={color} strokeWidth={5} strokeLinejoin="round" />
      <circle cx="50" cy="50" r="12" fill={C.white} stroke={color} strokeWidth={5} />
    </svg>
  );
};

/** Line illustration of a dal mill machine: hopper → roller drum → outlet chute, motor + belt on a stand. viewBox 0 0 400 320 */
export const DalMill: React.FC<{width: number; rot: number; draw?: number}> = ({width, rot, draw = 1}) => {
  const p = {stroke: C.dark, strokeWidth: 7, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const len = 2400;
  const dash = {strokeDasharray: len, strokeDashoffset: len * (1 - draw)};
  const fillOp = Math.max(0, draw * 2 - 1);
  const cx = 300, cy = 128;
  return (
    <svg width={width} height={(width * 320) / 400} viewBox="0 0 400 320" style={{overflow: 'visible'}} fill="none">
      {/* stand */}
      <path d="M70 186 v104 M330 186 v104 M70 250 h260 M40 290 h70 M290 290 h70" {...p} style={dash} />
      {/* hopper */}
      <path d="M70 20 h120 l-34 64 h-52 z" fill={C.beige} fillOpacity={fillOp} {...p} style={dash} />
      {/* grain in hopper */}
      {[0, 1, 2, 3, 4].map((i) => (
        <circle key={i} cx={96 + i * 17} cy={40 + (i % 2) * 8} r={6} fill={C.olive} opacity={fillOp} />
      ))}
      {/* roller drum */}
      <rect x="50" y="84" width="300" height="102" rx="51" fill={C.white} fillOpacity={fillOp} {...p} style={dash} />
      <path d="M110 92 v86 M170 92 v86 M230 92 v86" {...p} strokeWidth={4} opacity={0.5} style={dash} />
      {/* outlet chute */}
      <path d="M120 186 l-30 52 h44 l20 -52" fill={C.beige} fillOpacity={fillOp} {...p} style={dash} />
      {/* motor + belt */}
      <rect x="200" y="206" width="96" height="40" rx="10" fill={C.olive} fillOpacity={fillOp} {...p} style={dash} />
      <path d={`M300 226 L${cx + 26} ${cy + 18} M270 210 L${cx - 22} ${cy + 26}`} {...p} strokeWidth={5} style={dash} />
      {/* drum pulley (rotates) */}
      <g transform={`rotate(${rot} ${cx} ${cy})`} opacity={fillOp}>
        <circle cx={cx} cy={cy} r={30} fill={C.beige} {...p} />
        <path d={`M${cx - 30} ${cy} h60 M${cx} ${cy - 30} v60`} {...p} strokeWidth={5} />
      </g>
    </svg>
  );
};
