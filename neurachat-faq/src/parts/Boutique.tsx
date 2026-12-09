// Riya's boutique, drawn in SVG (1080×1920 world). Warm daylight, a rack of kurtis that sway, folded fabric, an arched mirror.
import React from 'react';
import {rand} from '../lib/anim';

const KURTI = ['#C8553D', '#2E6B66', '#E8B04B', '#6D5BA8', '#D98C9B', '#3D5A66', '#B9852F', '#8E4F6B'];

const Kurti: React.FC<{x: number; y: number; c: string; f: number; i: number}> = ({x, y, c, f, i}) => {
  const sway = Math.sin(f / 34 + i * 1.3) * 2.2;
  return (
    <g transform={`rotate(${sway} ${x} ${y})`}>
      <path d={`M ${x - 14} ${y} q 14 -18 28 0`} stroke="#6B5B4B" strokeWidth={4} fill="none" />
      <path d={`M ${x - 46} ${y + 10} L ${x + 46} ${y + 10} L ${x + 62} ${y + 70} L ${x + 44} ${y + 76} L ${x + 50} ${y + 250} L ${x - 50} ${y + 250} L ${x - 44} ${y + 76} L ${x - 62} ${y + 70} Z`} fill={c} />
      <path d={`M ${x - 18} ${y + 10} Q ${x} ${y + 40} ${x + 18} ${y + 10}`} stroke="#F3E2B8" strokeWidth={4} fill="none" opacity={0.85} />
      {Array.from({length: 4}).map((_, k) => (
        <circle key={k} cx={x - 30 + k * 20} cy={y + 230} r={3.5} fill="#F3E2B8" opacity={0.8} />
      ))}
      <rect x={x - 50} y={y + 120} width={100} height={130} fill="#000" opacity={0.06} />
    </g>
  );
};

export const Boutique: React.FC<{f: number; layer: 'back' | 'front'; warm?: number}> = ({f, layer, warm = 1}) => {
  if (layer === 'front')
    return (
      <g>
        <defs>
          <linearGradient id="counter" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#B88A63" />
            <stop offset="1" stopColor="#8E6646" />
          </linearGradient>
        </defs>
        <rect x={-120} y={1450} width={1320} height={600} fill="url(#counter)" />
        <rect x={-120} y={1450} width={1320} height={16} fill="#D3A981" />
        {Array.from({length: 9}).map((_, i) => (
          <rect key={i} x={-120 + i * 150} y={1466} width={2} height={600} fill="#7C5A3F" opacity={0.35} />
        ))}
        {/* shopping bag */}
        <g transform="translate(860 1300)">
          <path d="M -30 0 q 30 -70 60 0" stroke="#2E6B66" strokeWidth={8} fill="none" />
          <rect x={-70} y={0} width={140} height={152} rx={8} fill="#F1E7D8" />
          <rect x={-70} y={0} width={140} height={22} fill="#2E6B66" />
          <text x={0} y={92} textAnchor="middle" fontFamily="Instrument Serif, serif" fontSize={40} fill="#2E6B66">R</text>
        </g>
        {/* folded fabric stack */}
        {['#C8553D', '#E8B04B', '#2E6B66', '#D98C9B'].map((c, i) => (
          <rect key={c} x={90 + (i % 2) * 6} y={1404 - i * 26} width={200} height={26} rx={8} fill={c} />
        ))}
      </g>
    );
  return (
    <g>
      <defs>
        <linearGradient id="bWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F1E6D6" />
          <stop offset="1" stopColor="#E3D2BD" />
        </linearGradient>
        <radialGradient id="bSun" cx="0.75" cy="0.25" r="0.7">
          <stop offset="0" stopColor="#FFE6B0" stopOpacity={0.55 * warm} />
          <stop offset="1" stopColor="#FFE6B0" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="mirror" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#DDE6EA" />
          <stop offset="1" stopColor="#B9C6CF" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill="url(#bWall)" />
      {/* wainscot */}
      <rect x={-200} y={1180} width={1480} height={300} fill="#D9C4A9" />
      {Array.from({length: 10}).map((_, i) => (
        <rect key={i} x={-160 + i * 150} y={1210} width={110} height={220} rx={6} fill="none" stroke="#C8B193" strokeWidth={4} />
      ))}
      {/* arched mirror */}
      <path d="M 700 1180 L 700 620 A 150 150 0 0 1 1000 620 L 1000 1180 Z" fill="#B88A63" />
      <path d="M 716 1170 L 716 622 A 134 134 0 0 1 984 622 L 984 1170 Z" fill="url(#mirror)" />
      <path d="M 760 700 L 840 620" stroke="#fff" strokeWidth={10} opacity={0.5} strokeLinecap="round" />
      <path d="M 770 760 L 900 630" stroke="#fff" strokeWidth={5} opacity={0.35} strokeLinecap="round" />
      {/* rack */}
      <rect x={60} y={560} width={560} height={10} rx={5} fill="#6B5B4B" />
      <rect x={60} y={560} width={10} height={620} fill="#6B5B4B" />
      <rect x={610} y={560} width={10} height={620} fill="#6B5B4B" />
      {KURTI.slice(0, 6).map((c, i) => (
        <Kurti key={i} x={120 + i * 86} y={568} c={c} f={f} i={i} />
      ))}
      {/* pendant lamps */}
      {[300, 840].map((x, i) => (
        <g key={x}>
          <line x1={x} y1={-200} x2={x} y2={300} stroke="#5B4B3B" strokeWidth={3} />
          <path d={`M ${x - 60} 360 Q ${x} 270 ${x + 60} 360 Z`} fill={i ? '#2E6B66' : '#C8553D'} />
          <ellipse cx={x} cy={362} rx={40} ry={8} fill="#FFF2CF" />
          <ellipse cx={x} cy={420} rx={160} ry={110} fill="#FFE6B0" opacity={0.18 * warm} />
        </g>
      ))}
      {/* plant */}
      <g transform="translate(1020 1180)">
        <rect x={-46} y={-10} width={92} height={110} rx={14} fill="#C8B193" />
        {[-40, -14, 12, 38, -60, 60].map((a, i) => {
          const cx = Math.sin((a * Math.PI) / 180) * 80;
          const cy = -110 - Math.cos((a * Math.PI) / 180) * 50;
          return <ellipse key={i} cx={cx} cy={cy} rx={26} ry={86} fill={i % 2 ? '#2F5A45' : '#3B6E53'} transform={`rotate(${a + Math.sin(f / 40 + i) * 2} ${cx} ${cy})`} />;
        })}
      </g>
      <rect x={-200} y={-200} width={1480} height={2400} fill="url(#bSun)" />
      {/* dust in the light */}
      {Array.from({length: 16}).map((_, i) => (
        <circle key={i} cx={200 + rand(i) * 760 + Math.sin(f / 50 + i) * 18} cy={300 + rand(i * 3) * 900 - ((f * 0.35 + i * 50) % 220)} r={2 + rand(i * 7) * 2} fill="#FFF6DC" opacity={0.55} />
      ))}
    </g>
  );
};
