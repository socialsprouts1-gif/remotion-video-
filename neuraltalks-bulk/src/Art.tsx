// Flat illustrations, drawn as SVG: the customer at home, the store owner at the desk, the AI bot, small icons.
import React from 'react';
import {C, FONT} from './config';

type Mood = 'happy' | 'neutral' | 'sad';
const mouth = (m: Mood) => (m === 'happy' ? 'M91 90 Q100 99 109 90' : m === 'sad' ? 'M91 96 Q100 88 109 96' : 'M93 93 L107 93');

const Head: React.FC<{mood: Mood; blink: number; hair?: string}> = ({mood, blink, hair = C.hair}) => (
  <g>
    <rect x={90} y={96} width={20} height={18} fill={C.skin2} />
    <circle cx={100} cy={74} r={30} fill={C.skin} />
    <path d="M69 74 Q66 38 100 39 Q135 38 131 74 Q126 55 100 56 Q78 55 69 74 Z" fill={hair} />
    <g transform={`translate(0 78) scale(1 ${1 - blink * 0.9}) translate(0 -78)`}>
      <circle cx={89} cy={78} r={3.4} fill={C.ink} />
      <circle cx={111} cy={78} r={3.4} fill={C.ink} />
    </g>
    <path d={mouth(mood)} stroke={C.ink} strokeWidth={3} fill="none" strokeLinecap="round" />
  </g>
);

/** Customer on a sofa at night, holding a phone. 470×330 card. */
export const RoomCard: React.FC<{mood: Mood; blink: number; glow: number; gone?: number}> = ({mood, blink, glow, gone = 0}) => (
  <svg width={470} height={330} viewBox="0 0 470 330" style={{display: 'block'}}>
    <defs>
      <clipPath id="room">
        <rect width={470} height={330} rx={30} />
      </clipPath>
    </defs>
    <g clipPath="url(#room)">
      <rect width={470} height={330} fill={C.lav} />
      <rect y={262} width={470} height={68} fill="#E2DCF7" />
      {/* window */}
      <rect x={322} y={34} width={104} height={110} rx={12} fill="#2A2650" />
      <line x1={374} y1={34} x2={374} y2={144} stroke={C.lav} strokeWidth={5} />
      <line x1={322} y1={89} x2={426} y2={89} stroke={C.lav} strokeWidth={5} />
      <circle cx={400} cy={62} r={11} fill="#FFE9A8" />
      <circle cx={406} cy={58} r={9} fill="#2A2650" />
      <circle cx={344} cy={56} r={2} fill="#fff" />
      <circle cx={352} cy={118} r={2} fill="#fff" />
      <circle cx={404} cy={120} r={1.6} fill="#fff" />
      {/* clock */}
      <circle cx={70} cy={70} r={30} fill="#fff" stroke={C.ink} strokeWidth={4} />
      <line x1={70} y1={70} x2={70} y2={52} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
      <line x1={70} y1={70} x2={84} y2={76} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
      {/* plant */}
      <path d="M40 262 L48 226 L72 226 L80 262 Z" fill={C.coral} />
      <path d="M60 226 Q40 196 46 176 Q62 196 60 226 Q66 190 84 182 Q82 206 60 226" fill={C.green} />
      {/* lamp */}
      <line x1={420} y1={262} x2={420} y2={190} stroke={C.ink2} strokeWidth={4} />
      <path d="M404 190 L436 190 L428 168 L412 168 Z" fill="#FFC857" />
      {/* sofa */}
      <rect x={110} y={170} width={250} height={70} rx={26} fill={C.coral} />
      <rect x={96} y={198} width={278} height={62} rx={22} fill="#F26545" />
      <rect x={86} y={188} width={44} height={74} rx={18} fill={C.coral} />
      <rect x={340} y={188} width={44} height={74} rx={18} fill={C.coral} />
      <rect x={110} y={258} width={14} height={10} fill={C.ink2} />
      <rect x={346} y={258} width={14} height={10} fill={C.ink2} />
      {/* person */}
      <g transform="translate(135 40)" opacity={1 - gone}>
        <rect x={62} y={178} width={78} height={30} rx={14} fill="#2B2D42" />
        <rect x={64} y={196} width={22} height={50} rx={10} fill="#2B2D42" />
        <rect x={114} y={196} width={22} height={50} rx={10} fill="#2B2D42" />
        <rect x={56} y={110} width={88} height={88} rx={32} fill={C.ink} />
        <Head mood={mood} blink={blink} />
        <path d="M66 128 Q52 168 98 166" stroke={C.ink} strokeWidth={18} fill="none" strokeLinecap="round" />
        <path d="M134 128 Q150 160 124 160" stroke={C.ink} strokeWidth={18} fill="none" strokeLinecap="round" />
        <rect x={104} y={132} width={24} height={38} rx={5} fill={C.ink2} />
        <rect x={107} y={136} width={18} height={30} rx={3} fill={C.violet2} opacity={0.4 + glow * 0.6} />
        <circle cx={100} cy={166} r={8} fill={C.skin} />
        <circle cx={124} cy={160} r={8} fill={C.skin} />
      </g>
    </g>
  </svg>
);

/** Store owner behind the desk: shelf of parcels, laptop with a chart, SALE tag. 500×380 card. */
export const StoreCard: React.FC<{mood: Mood; blink: number; typing: number; thumbs: number; sweat: number}> = ({mood, blink, typing, thumbs, sweat}) => {
  const jl = Math.sin(typing * 2.1) * 6 * (typing > 0 ? 1 : 0);
  const jr = Math.cos(typing * 2.7) * 6 * (typing > 0 ? 1 : 0);
  return (
    <svg width={500} height={380} viewBox="0 0 500 380" style={{display: 'block'}}>
      <defs>
        <clipPath id="store">
          <rect width={500} height={380} rx={30} />
        </clipPath>
      </defs>
      <g clipPath="url(#store)">
        <rect width={500} height={380} fill="#24223A" />
        <rect y={300} width={500} height={80} fill="#1B1A2C" />
        {/* shelf */}
        <rect x={30} y={70} width={120} height={200} rx={10} fill="#33304F" />
        {[0, 1, 2].map((r) => (
          <g key={r}>
            <rect x={30} y={130 + r * 62} width={120} height={6} fill="#4A4670" />
            <rect x={42} y={92 + r * 62} width={40} height={38} rx={4} fill={C.box} />
            <rect x={90} y={100 + r * 62} width={46} height={30} rx={4} fill="#D9A766" />
            <rect x={58} y={92 + r * 62} width={8} height={38} fill="#C9934F" />
          </g>
        ))}
        {/* SALE tag */}
        <g transform="translate(400 70) rotate(8)">
          <line x1={22} y1={-24} x2={22} y2={0} stroke="#8D88B5" strokeWidth={2} />
          <rect width={64} height={40} rx={6} fill={C.coral} />
          <text x={32} y={27} textAnchor="middle" fontFamily={FONT.display} fontWeight={800} fontSize={18} fill="#fff">
            SALE
          </text>
        </g>
        {/* person */}
        <g transform="translate(160 96)">
          <rect x={52} y={110} width={96} height={110} rx={34} fill={C.violet} />
          <Head mood={mood} blink={blink} />
          {sweat > 0 && <path d={`M138 ${58 + sweat * 22} q6 10 0 14 q-6 -4 0 -14`} fill="#8FD3FF" opacity={1 - sweat * 0.7} />}
          {thumbs > 0 ? (
            <g>
              <path d={`M140 128 Q170 ${120 - thumbs * 30} 160 ${92 - thumbs * 30}`} stroke={C.violet} strokeWidth={20} fill="none" strokeLinecap="round" />
              <circle cx={160} cy={86 - thumbs * 30} r={11} fill={C.skin} />
              <rect x={156} y={66 - thumbs * 30} width={8} height={16} rx={4} fill={C.skin} />
            </g>
          ) : (
            <path d={`M140 128 Q160 170 ${132 + jr} 196`} stroke={C.violet} strokeWidth={20} fill="none" strokeLinecap="round" />
          )}
          <path d={`M60 128 Q40 170 ${68 + jl} 196`} stroke={C.violet} strokeWidth={20} fill="none" strokeLinecap="round" />
        </g>
        {/* desk + laptop */}
        <rect x={150} y={286} width={280} height={18} rx={6} fill="#8D88B5" />
        <path d="M206 236 L330 236 L340 290 L196 290 Z" fill="#CFCBE6" />
        <rect x={214} y={182} width={108} height={66} rx={6} fill="#F6F3EE" />
        <polyline points="226,234 248,216 266,224 286,200 308,206" fill="none" stroke={C.coral} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
        {/* parcel on desk */}
        <rect x={350} y={240} width={56} height={46} rx={5} fill={C.box} />
        <rect x={372} y={240} width={10} height={46} fill="#C9934F" />
      </g>
    </svg>
  );
};

/** The AI bot: rounded head, screen face, antenna, WhatsApp chest badge. 200×230. */
export const Bot: React.FC<{blink: number; talk: number; wave?: number}> = ({blink, talk, wave = 0}) => (
  <svg width={200} height={230} viewBox="0 0 200 230" style={{display: 'block', overflow: 'visible'}}>
    <ellipse cx={100} cy={222} rx={56} ry={8} fill="rgba(22,22,29,0.12)" />
    <line x1={100} y1={38} x2={100} y2={14} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
    <circle cx={100} cy={12} r={9} fill={C.coral} />
    <rect x={18} y={66} width={18} height={40} rx={9} fill={C.violet} />
    <rect x={164} y={66} width={18} height={40} rx={9} fill={C.violet} />
    <rect x={30} y={36} width={140} height={104} rx={42} fill="#fff" stroke={C.ink} strokeWidth={5} />
    <rect x={50} y={56} width={100} height={64} rx={26} fill={C.ink} />
    <g transform={`translate(0 84) scale(1 ${1 - blink * 0.9}) translate(0 -84)`}>
      <rect x={72} y={74} width={14} height={20} rx={7} fill="#7CF5D2" />
      <rect x={114} y={74} width={14} height={20} rx={7} fill="#7CF5D2" />
    </g>
    <path d={`M86 104 Q100 ${108 + talk * 8} 114 104`} stroke="#7CF5D2" strokeWidth={4} fill="none" strokeLinecap="round" />
    <rect x={62} y={148} width={76} height={62} rx={22} fill={C.violet} />
    <circle cx={100} cy={179} r={19} fill={C.wa} />
    <path d="M91 186 l2 -6 a10 10 0 1 1 4 4 z" fill="none" stroke="#fff" strokeWidth={3} strokeLinejoin="round" />
    <path d={`M62 160 Q${36 - wave * 6} ${150 - wave * 40} ${30 - wave * 4} ${140 - wave * 50}`} stroke={C.violet} strokeWidth={14} fill="none" strokeLinecap="round" />
    <path d="M138 160 Q160 178 158 196" stroke={C.violet} strokeWidth={14} fill="none" strokeLinecap="round" />
  </svg>
);

/** Neural Talks mark: violet tile with three linked nodes. */
export const Mark: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 40 40" style={{display: 'block'}}>
    <rect width={40} height={40} rx={11} fill={C.violet} />
    <line x1={12} y1={27} x2={20} y2={13} stroke="#fff" strokeWidth={2.4} />
    <line x1={20} y1={13} x2={28} y2={27} stroke="#fff" strokeWidth={2.4} />
    <line x1={12} y1={27} x2={28} y2={27} stroke="#fff" strokeWidth={2.4} opacity={0.6} />
    <circle cx={20} cy={13} r={4.2} fill="#fff" />
    <circle cx={12} cy={27} r={4.2} fill="#fff" />
    <circle cx={28} cy={27} r={4.2} fill={C.coral} />
  </svg>
);

export const WaDot: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block'}}>
    <circle cx={12} cy={12} r={12} fill={C.wa} />
    <path d="M7.5 16.8 l0.9 -2.8 a5 5 0 1 1 2 2 z" fill="none" stroke="#fff" strokeWidth={1.6} strokeLinejoin="round" />
  </svg>
);

export const IgDot: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 24 24" style={{display: 'block'}}>
    <defs>
      <linearGradient id="ig" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stopColor="#FEDA75" />
        <stop offset="0.5" stopColor="#D62976" />
        <stop offset="1" stopColor="#4F5BD5" />
      </linearGradient>
    </defs>
    <rect width={24} height={24} rx={7} fill="url(#ig)" />
    <rect x={6} y={6} width={12} height={12} rx={4} fill="none" stroke="#fff" strokeWidth={1.8} />
    <circle cx={12} cy={12} r={3} fill="none" stroke="#fff" strokeWidth={1.8} />
  </svg>
);

export const Tee: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 100 100" style={{display: 'block'}}>
    <path d="M32 14 L18 22 L6 40 L20 48 L26 40 L26 88 L74 88 L74 40 L80 48 L94 40 L82 22 L68 14 Q60 24 50 24 Q40 24 32 14 Z" fill={C.violet} />
    <path d="M40 16 Q50 26 60 16" stroke="#fff" strokeWidth={3} fill="none" opacity={0.6} />
  </svg>
);

/** The audience: a grid of customers' phones that tick green as the broadcast lands. 470×330 card. */
export const AudienceCard: React.FC<{sent: number; pulse: number; skip?: number[]}> = ({sent, pulse, skip = []}) => {
  const cols = 5;
  const rows = 3;
  const tones = ['#FFB8A3', '#C9BEFF', '#A8E6CF', '#FFD58A', '#9AD0FF'];
  return (
    <svg width={470} height={330} viewBox="0 0 470 330" style={{display: 'block'}}>
      <rect width={470} height={330} rx={30} fill={C.lav} />
      {Array.from({length: cols * rows}).map((_, i) => {
        const cx = 60 + (i % cols) * 87;
        const cy = 62 + Math.floor(i / cols) * 100;
        const order = ((i * 7) % (cols * rows)) / (cols * rows);
        const isSkip = skip.includes(i);
        const got = !isSkip && sent > order;
        const bounce = got ? Math.max(0, 1 - (sent - order) * 12) : 0;
        return (
          <g key={i} transform={`translate(${cx} ${cy - bounce * 8})`} opacity={isSkip ? 0.3 : 1}>
            <rect x={-26} y={-40} width={52} height={84} rx={10} fill={C.ink} />
            <rect x={-21} y={-33} width={42} height={66} rx={6} fill={got ? '#E7F8EF' : '#fff'} />
            <circle cx={0} cy={-12} r={10} fill={tones[i % tones.length]} />
            <rect x={-12} y={2} width={24} height={14} rx={7} fill={tones[i % tones.length]} />
            {!got && !isSkip && <circle cx={0} cy={-12} r={10 + pulse * 6} fill="none" stroke={C.violet2} strokeWidth={2} opacity={(1 - pulse) * 0.6} />}
            {got && (
              <g transform="translate(16 -36)">
                <circle r={13} fill={C.wa} />
                <path d="M-6 0 l4 4 l8 -8" stroke="#fff" strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            )}
            {isSkip && <path d="M-18 -26 L18 30 M18 -26 L-18 30" stroke={C.red} strokeWidth={4} strokeLinecap="round" />}
          </g>
        );
      })}
    </svg>
  );
};
