import React from 'react';
import {FONT} from '../theme';

/** realistic phone frame with status bar + island; children fill the screen */
export const Phone: React.FC<{x: number; y: number; w: number; h: number; time?: string; screenBg?: string; style?: React.CSSProperties; children?: React.ReactNode}> = ({
  x,
  y,
  w,
  h,
  time = '10:42',
  screenBg = '#0B141A',
  style,
  children,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: w,
      height: h,
      borderRadius: 78,
      background: '#0A0A0A',
      border: '3px solid #2C2C2C',
      padding: 14,
      boxShadow: '0 50px 90px rgba(0,0,0,0.55), inset 0 0 0 2px #151515',
      fontFamily: FONT,
      ...style,
    }}
  >
    <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 64, background: screenBg, overflow: 'hidden'}}>
      {children}
      {/* status bar */}
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 58, display: 'flex', alignItems: 'center', padding: '0 44px', color: '#F2F2F0', fontSize: 24, fontWeight: 700}}>
        <span style={{flex: 1}}>{time}</span>
        <svg width={92} height={22} viewBox="0 0 92 22">
          {[0, 1, 2, 3].map((k) => (
            <rect key={k} x={k * 8} y={16 - k * 4} width={5} height={6 + k * 4} rx={1.5} fill="#F2F2F0" />
          ))}
          <path d="M44 9a14 14 0 0118 0M47 13a9 9 0 0112 0M50.5 17a3.5 3.5 0 015 0" stroke="#F2F2F0" strokeWidth={2.6} fill="none" strokeLinecap="round" />
          <rect x={64} y={4} width={24} height={14} rx={4} stroke="#F2F2F0" strokeWidth={2} fill="none" />
          <rect x={66.5} y={6.5} width={16} height={9} rx={2} fill="#F2F2F0" />
          <rect x={89} y={8} width={2.5} height={6} rx={1} fill="#F2F2F0" />
        </svg>
      </div>
      <div style={{position: 'absolute', top: 14, left: '50%', width: 130, height: 36, marginLeft: -65, borderRadius: 18, background: '#000'}} />
    </div>
  </div>
);
