import React from 'react';
import {C} from './ui';

export type IconName = 'eye' | 'crown' | 'clock' | 'chart' | 'calendar' | 'upload' | 'scissors' | 'send' | 'chat' | 'loop' | 'check' | 'heart' | 'play' | 'blade' | 'comment' | 'cursor';

/** flat line icons, viewBox 0 0 100 100 */
export const Icon: React.FC<{name: IconName; size: number; color?: string; sw?: number; style?: React.CSSProperties}> = ({name, size, color = C.text, sw = 7, style}) => {
  const p = {stroke: color, strokeWidth: sw, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const g: Record<IconName, React.ReactNode> = {
    eye: (
      <>
        <path d="M8 50 q42 -44 84 0 q-42 44 -84 0 z" {...p} />
        <circle cx="50" cy="50" r="13" fill={color} />
      </>
    ),
    crown: <path d="M14 76 l-4 -46 l22 18 l18 -28 l18 28 l22 -18 l-4 46 z" {...p} />,
    clock: (
      <>
        <circle cx="50" cy="50" r="38" {...p} />
        <path d="M50 28 v22 l15 10" {...p} />
      </>
    ),
    chart: (
      <>
        <path d="M12 86 h78" {...p} />
        <path d="M24 70 v-14 M44 70 v-28 M64 70 v-20 M84 70 v-44" {...p} strokeWidth={sw * 1.6} />
      </>
    ),
    calendar: (
      <>
        <rect x="12" y="20" width="76" height="68" rx="12" {...p} />
        <path d="M12 40 h76 M32 12 v16 M68 12 v16" {...p} />
        <path d="M36 62 l10 10 l18 -20" {...p} />
      </>
    ),
    upload: (
      <>
        <path d="M50 64 v-50 m-18 18 l18 -18 l18 18" {...p} />
        <path d="M14 62 v22 h72 v-22" {...p} />
      </>
    ),
    scissors: (
      <>
        <circle cx="28" cy="72" r="13" {...p} />
        <circle cx="72" cy="72" r="13" {...p} />
        <path d="M37 62 l45 -50 M63 62 l-45 -50" {...p} />
      </>
    ),
    send: <path d="M10 48 l80 -36 l-26 78 l-16 -30 z M48 60 l42 -48" {...p} />,
    chat: (
      <>
        <path d="M50 12 a38 38 0 1 1 -21 70 l-17 6 l6 -16 a38 38 0 0 1 32 -60 z" {...p} />
        <path d="M37 36 q-3 11 8 22 q11 11 21 6 l-5 -7 l-6 3 q-8 -4 -11 -11 l3 -6 z" fill={color} stroke={color} strokeWidth={2} />
      </>
    ),
    loop: (
      <>
        <path d="M78 40 a30 30 0 0 0 -54 -6" {...p} />
        <path d="M22 60 a30 30 0 0 0 54 6" {...p} />
        <path d="M22 18 v18 h18 M78 82 v-18 h-18" {...p} />
      </>
    ),
    check: <path d="M20 52 l20 20 l40 -44" {...p} />,
    heart: <path d="M50 86 c-30 -20 -42 -36 -42 -52 a20 20 0 0 1 42 -6 a20 20 0 0 1 42 6 c0 16 -12 32 -42 52 z" fill={color} {...p} />,
    play: <path d="M30 18 l50 32 l-50 32 z" fill={color} {...p} />,
    blade: (
      <>
        <path d="M30 10 h40 l-6 56 h-28 z" fill={C.panel} {...p} />
        <path d="M36 66 l14 26 l14 -26" fill={color} {...p} />
      </>
    ),
    comment: <path d="M14 18 h72 v48 h-40 l-18 16 v-16 h-14 z" {...p} />,
    cursor: <path d="M18 10 l58 34 l-26 6 l14 30 l-12 6 l-14 -30 l-20 18 z" fill={C.text} stroke={C.bg} strokeWidth={5} strokeLinejoin="round" />,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{overflow: 'visible', ...style}}>
      <g fill="none">{g[name]}</g>
    </svg>
  );
};
