// Environments, drawn in SVG (1080×1920 world). Muted, layered, lit with soft gradients.
import React from 'react';
import {rand} from '../lib/anim';

/** Meera's living room at night: window with the city, floor lamp, sofa. `front` draws only the sofa front (over her). */
export const LivingRoom: React.FC<{f: number; layer: 'back' | 'front'; lamp?: number}> = ({f, layer, lamp = 1}) => {
  if (layer === 'front')
    return (
      <g>
        <rect x={60} y={1500} width={960} height={260} rx={70} fill="url(#sofaSeat)" />
        <rect x={20} y={1330} width={170} height={420} rx={80} fill="url(#sofaArm)" />
        <rect x={890} y={1330} width={170} height={420} rx={80} fill="url(#sofaArm)" />
        <rect x={0} y={1740} width={1080} height={200} fill="#14131F" />
        <ellipse cx={540} cy={1800} rx={620} ry={70} fill="#2A2740" opacity={0.6} />
      </g>
    );
  return (
    <g>
      <defs>
        <linearGradient id="nWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1B1A31" />
          <stop offset="1" stopColor="#272442" />
        </linearGradient>
        <linearGradient id="nSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1D2150" />
          <stop offset="1" stopColor="#4B3A6E" />
        </linearGradient>
        <radialGradient id="lampGlow" cx="0.22" cy="0.34" r="0.55">
          <stop offset="0" stopColor="#F6B864" stopOpacity={0.42} />
          <stop offset="1" stopColor="#F6B864" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="sofaBack" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#355861" />
          <stop offset="1" stopColor="#24404A" />
        </linearGradient>
        <linearGradient id="sofaSeat" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3D6570" />
          <stop offset="1" stopColor="#2A4851" />
        </linearGradient>
        <linearGradient id="sofaArm" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2B4A53" />
          <stop offset="1" stopColor="#3A616B" />
        </linearGradient>
      </defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill="url(#nWall)" />
      {/* window */}
      <rect x={600} y={400} width={420} height={600} rx={10} fill="#2F2C4C" />
      <rect x={616} y={416} width={388} height={568} rx={6} fill="url(#nSky)" />
      <circle cx={900} cy={500} r={34} fill="#F3E9D2" opacity={0.9} />
      <circle cx={900} cy={500} r={70} fill="#F3E9D2" opacity={0.08} />
      {Array.from({length: 9}).map((_, i) => {
        const bx = 616 + i * 44;
        const h = 140 + rand(i * 3.3) * 240;
        return (
          <g key={i}>
            <rect x={bx} y={984 - h} width={42} height={h} fill={i % 2 ? '#1A1A38' : '#202046'} />
            {Array.from({length: Math.floor(h / 34)}).map((__, k) => (rand(i * 17 + k) > 0.55 ? <rect key={k} x={bx + 8 + (k % 2) * 16} y={984 - h + 14 + k * 30} width={8} height={10} fill="#F2C36B" opacity={0.55 + 0.45 * Math.sin(f / 30 + i + k)} /> : null))}
          </g>
        );
      })}
      <rect x={806} y={416} width={8} height={568} fill="#2F2C4C" />
      <rect x={616} y={680} width={388} height={8} fill="#2F2C4C" />
      {/* art frame */}
      <rect x={190} y={560} width={260} height={330} rx={6} fill="#2E2B47" />
      <rect x={206} y={576} width={228} height={298} fill="#E7DED0" opacity={0.92} />
      <circle cx={320} cy={700} r={78} fill="#C8553D" opacity={0.75} />
      <path d="M 206 800 Q 320 730 434 800 L 434 874 L 206 874 Z" fill="#3D5A66" opacity={0.8} />
      {/* floor lamp */}
      <rect x={96} y={720} width={8} height={920} fill="#0F0E19" />
      <path d="M 40 600 L 160 600 L 186 720 L 14 720 Z" fill="#EBD8B5" />
      <rect x={-200} y={-200} width={1480} height={2400} fill="url(#lampGlow)" opacity={lamp} />
      {/* sofa back */}
      <rect x={40} y={1120} width={1000} height={440} rx={90} fill="url(#sofaBack)" />
      <rect x={130} y={1200} width={230} height={190} rx={50} fill="#C8553D" opacity={0.85} transform="rotate(-8 245 1295)" />
      {/* plant */}
      <g transform="translate(1000 1180)">
        {[-40, -10, 20, 50, -60, 70].map((a, i) => (
          <ellipse key={i} cx={Math.sin((a * Math.PI) / 180) * 90} cy={-120 - Math.cos((a * Math.PI) / 180) * 60} rx={30} ry={92} fill={i % 2 ? '#2F5A45' : '#3B6E53'} transform={`rotate(${a + Math.sin(f / 40 + i) * 2} ${Math.sin((a * Math.PI) / 180) * 90} ${-120 - Math.cos((a * Math.PI) / 180) * 60})`} />
        ))}
      </g>
    </g>
  );
};

/** Aarav's desk. Night: lamp + laptop glow. Day: soft window light. `front` = desk top and things on it. */
export const Office: React.FC<{f: number; layer: 'back' | 'front'; day?: boolean}> = ({f, layer, day}) => {
  if (layer === 'front')
    return (
      <g>
        <defs>
          <linearGradient id="desk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={day ? '#B98B62' : '#4A372D'} />
            <stop offset="1" stopColor={day ? '#9C7250' : '#2E221C'} />
          </linearGradient>
        </defs>
        <rect x={-100} y={1430} width={1280} height={600} fill="url(#desk)" />
        <rect x={-100} y={1430} width={1280} height={14} fill={day ? '#D2A87F' : '#5C463A'} />
        {/* laptop (side-back view) */}
        <path d="M 700 1432 L 760 1200 L 1010 1200 L 980 1432 Z" fill={day ? '#C7CAD3' : '#8D91A0'} />
        <path d="M 680 1432 L 1000 1432 L 990 1450 L 690 1450 Z" fill={day ? '#AEB2BD' : '#6C7080'} />
        {!day && <ellipse cx={760} cy={1250} rx={140} ry={120} fill="#B9B3FF" opacity={0.12} />}
        {/* papers */}
        <rect x={80} y={1462} width={260} height={56} rx={4} fill="#EDE7DB" transform="rotate(-4 210 1490)" />
        <rect x={100} y={1448} width={250} height={48} rx={4} fill="#F6F1E7" transform="rotate(3 225 1472)" />
        <rect x={380} y={1470} width={170} height={20} rx={4} fill="#3A4D6E" opacity={0.8} />
      </g>
    );
  return (
    <g>
      <defs>
        <linearGradient id="oWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={day ? '#EFE6D8' : '#1C1E31'} />
          <stop offset="1" stopColor={day ? '#E4D7C4' : '#262840'} />
        </linearGradient>
        <radialGradient id="deskLamp" cx="0.85" cy="0.62" r="0.5">
          <stop offset="0" stopColor="#F6B864" stopOpacity={0.4} />
          <stop offset="1" stopColor="#F6B864" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="beam" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFF3D6" stopOpacity={0.7} />
          <stop offset="1" stopColor="#FFF3D6" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill="url(#oWall)" />
      {/* window left */}
      <rect x={60} y={480} width={380} height={560} rx={8} fill={day ? '#D9CCB8' : '#2C2E47'} />
      <rect x={74} y={494} width={352} height={532} rx={4} fill={day ? '#CFE1EE' : '#1F2350'} />
      {day ? <circle cx={330} cy={600} r={60} fill="#FFE7A8" opacity={0.9} /> : <circle cx={330} cy={580} r={26} fill="#F3E9D2" opacity={0.85} />}
      {Array.from({length: 8}).map((_, i) => {
        const h = 120 + rand(i * 5.1) * 220;
        return <rect key={i} x={74 + i * 44} y={1026 - h} width={42} height={h} fill={day ? (i % 2 ? '#A9BCCB' : '#B8C9D6') : i % 2 ? '#191B3A' : '#22254A'} />;
      })}
      <rect x={246} y={494} width={8} height={532} fill={day ? '#D9CCB8' : '#2C2E47'} />
      {/* shelf with books */}
      <rect x={560} y={760} width={420} height={14} rx={4} fill={day ? '#B98B62' : '#3A2E2A'} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={580 + i * 34} y={760 - (90 + (i % 3) * 18)} width={28} height={90 + (i % 3) * 18} rx={3} fill={['#C8553D', '#3D5A66', '#D6A043', '#6D5BA8', '#8A8496', '#2F5A45'][i]} opacity={day ? 0.9 : 0.6} />
      ))}
      <circle cx={900} cy={720} r={30} fill={day ? '#3B6E53' : '#2A4536'} />
      <rect x={880} y={720} width={40} height={40} rx={6} fill={day ? '#D8C6AE' : '#4A3D35'} />
      {/* desk lamp */}
      {!day && (
        <g>
          <path d="M 930 1430 L 930 1180 L 860 1110" stroke="#0F0E19" strokeWidth={10} fill="none" />
          <path d="M 800 1080 L 900 1080 L 880 1140 L 820 1140 Z" fill="#E9D3AE" transform="rotate(-20 860 1110)" />
          <rect x={-200} y={-200} width={1480} height={2400} fill="url(#deskLamp)" />
        </g>
      )}
      {day && <path d="M 80 480 L 440 480 L 1080 1500 L 560 1500 Z" fill="url(#beam)" opacity={0.5} />}
      {day &&
        Array.from({length: 14}).map((_, i) => (
          <circle key={i} cx={300 + rand(i) * 600 + Math.sin(f / 50 + i) * 20} cy={500 + rand(i * 3) * 800 - ((f * 0.4 + i * 40) % 200)} r={2 + rand(i * 7) * 2} fill="#FFF6DC" opacity={0.5} />
        ))}
    </g>
  );
};
