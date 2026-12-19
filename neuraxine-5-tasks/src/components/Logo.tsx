import React from 'react';
import {LOGOS, LogoName} from './logoPaths';

/** brand glyph in its own colour (or `color`) */
export const Logo: React.FC<{name: LogoName; size: number; color?: string}> = ({name, size, color}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block'}}>
    <path d={LOGOS[name].d} fill={color ?? LOGOS[name].hex} />
  </svg>
);

/** app-icon tile: rounded square or circle with the brand glyph */
export const LogoBadge: React.FC<{name: LogoName; size: number; round?: boolean; bg?: string; color?: string; style?: React.CSSProperties}> = ({
  name,
  size,
  round,
  bg = '#F2F2F0',
  color,
  style,
}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: round ? size / 2 : size * 0.26,
      background: bg,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      boxShadow: '0 10px 24px rgba(0,0,0,0.35)',
      ...style,
    }}
  >
    <Logo name={name} size={size * 0.58} color={color} />
  </div>
);
