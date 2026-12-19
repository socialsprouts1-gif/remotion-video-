import React from 'react';
import {C} from '../theme';

export const Check: React.FC<{size?: number; color?: string; stroke?: number}> = ({size = 40, color = C.bg, stroke = 4}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M4.5 12.5l5 5L19.5 7" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Clock: React.FC<{size?: number; angle: number; color?: string}> = ({size = 44, angle, color = C.sub}) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
    <circle cx="24" cy="24" r="20" stroke={color} strokeWidth="4" />
    <line x1="24" y1="24" x2="24" y2="13" stroke={color} strokeWidth="4" strokeLinecap="round" transform={`rotate(${angle / 12} 24 24)`} />
    <line x1="24" y1="24" x2="24" y2="8" stroke={color} strokeWidth="3" strokeLinecap="round" transform={`rotate(${angle} 24 24)`} />
  </svg>
);

/** handset glyph (Material "call", Apache-2.0) */
export const Handset: React.FC<{size?: number; color?: string}> = ({size = 80, color = C.text}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path
      fill={color}
      d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"
    />
  </svg>
);

const starPts = (cx: number, cy: number, R: number, r: number) =>
  Array.from({length: 10}, (_, k) => {
    const a = -Math.PI / 2 + (k * Math.PI) / 5;
    const rad = k % 2 === 0 ? R : r;
    return `${cx + rad * Math.cos(a)},${cy + rad * Math.sin(a)}`;
  }).join(' ');

export const Star: React.FC<{size: number; fill: number}> = ({size, fill}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{overflow: 'visible'}}>
    <polygon points={starPts(50, 52, 46, 19)} fill="none" stroke={C.sub} strokeWidth={5} strokeLinejoin="round" />
    <g transform={`translate(50 52) scale(${fill}) translate(-50 -52)`}>
      <polygon points={starPts(50, 52, 46, 19)} fill={C.lime} stroke={C.lime} strokeWidth={5} strokeLinejoin="round" />
    </g>
  </svg>
);

export const Rewind: React.FC<{size?: number; color?: string}> = ({size = 36, color = C.bg}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M11.5 5v14L2.5 12zM21.5 5v14l-9-7z" fill={color} />
  </svg>
);

export const LinkIcon: React.FC<{size?: number; color?: string}> = ({size = 40, color = C.bg}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M10 14a4.5 4.5 0 006.4 0l3-3a4.5 4.5 0 00-6.4-6.4l-1.2 1.2" stroke={color} strokeWidth={2.6} strokeLinecap="round" />
    <path d="M14 10a4.5 4.5 0 00-6.4 0l-3 3a4.5 4.5 0 006.4 6.4l1.2-1.2" stroke={color} strokeWidth={2.6} strokeLinecap="round" />
  </svg>
);

export const ArrowDown: React.FC<{size?: number; color?: string}> = ({size = 90, color = C.lime}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <path d="M12 3v16M5 12.5l7 7 7-7" stroke={color} strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ChatGlyph: React.FC<{size?: number; color?: string}> = ({size = 30, color = C.bg}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M4 5h16a1 1 0 011 1v10a1 1 0 01-1 1H10l-5 4v-4H4a1 1 0 01-1-1V6a1 1 0 011-1z" fill={color} />
  </svg>
);
