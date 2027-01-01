// Sets for the Raju story: Sunehri Junction (platform, train, stall), the rainy bench,
// the agents' rooms, the empty travel office, the taxi. All SVG in a 1080×1920 world.
import React from 'react';
import {rand} from '../lib/anim';

export type Time = 'day' | 'gold' | 'dusk' | 'night';
const SKY: Record<Time, [string, string, string]> = {
  day: ['#8FD3F4', '#CFEFF7', '#FFE9C2'],
  gold: ['#F6B26B', '#FBD39A', '#FFE7C4'],
  dusk: ['#1C2E57', '#3D4F86', '#8A6F9E'],
  night: ['#0B1330', '#18244A', '#2C3561'],
};
const dark = (t: Time) => t === 'dusk' || t === 'night';

export const Sky: React.FC<{time: Time; id: string}> = ({time, id}) => {
  const [a, b, c] = SKY[time];
  return (
    <>
      <defs>
        <linearGradient id={`sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="0.6" stopColor={b} />
          <stop offset="1" stopColor={c} />
        </linearGradient>
      </defs>
      <rect x={-1200} y={-400} width={3600} height={1500} fill={`url(#sky-${id})`} />
      {time === 'day' && <circle cx={880} cy={220} r={70} fill="#FFF6D6" opacity={0.9} />}
      {time === 'gold' && <circle cx={860} cy={520} r={110} fill="#FFE3A3" opacity={0.95} />}
      {dark(time) && Array.from({length: 40}).map((_, i) => <circle key={i} cx={-600 + rand(i) * 2400} cy={rand(i * 3.3) * 600} r={1.5 + rand(i * 7) * 2} fill="#fff" opacity={0.5} />)}
    </>
  );
};

/** Clock face with hands at h:m. */
export const Clock: React.FC<{x: number; y: number; r: number; h: number; m: number; dark?: boolean}> = ({x, y, r, h, m, dark: d}) => {
  const ma = (m / 60) * 360;
  const ha = ((h % 12) / 12) * 360 + (m / 60) * 30;
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r + 10} fill="#6B4A2B" />
      <circle r={r} fill={d ? '#FFF1C9' : '#FFFBEF'} />
      {Array.from({length: 12}).map((_, i) => (
        <rect key={i} x={-2.5} y={-r + 6} width={5} height={i % 3 === 0 ? 14 : 8} fill="#3A2A1E" transform={`rotate(${i * 30})`} />
      ))}
      <rect x={-5} y={-r * 0.5} width={10} height={r * 0.55} rx={5} fill="#2A1E16" transform={`rotate(${ha})`} />
      <rect x={-3} y={-r * 0.78} width={6} height={r * 0.83} rx={3} fill="#2A1E16" transform={`rotate(${ma})`} />
      <circle r={7} fill="#C0392B" />
    </g>
  );
};

/** Opposite side of the tracks: sandstone station building, arches, clock tower, far platform. */
const FarStation: React.FC<{time: Time; h: number; m: number}> = ({time, h, m}) => {
  const d = dark(time);
  const stone = d ? '#5E5878' : time === 'gold' ? '#E9B97E' : '#EBCB98';
  const stoneShade = d ? '#4A4563' : time === 'gold' ? '#CF9A5E' : '#D3AF78';
  const win = d ? '#FFD37A' : '#6E4B36';
  return (
    <g>
      {/* trees behind */}
      {Array.from({length: 9}).map((_, i) => (
        <ellipse key={i} cx={-500 + i * 300} cy={760} rx={170} ry={120} fill={d ? '#1F2E44' : '#7FB36B'} opacity={0.9} />
      ))}
      {/* clock tower */}
      <rect x={430} y={360} width={220} height={520} fill={stone} />
      <rect x={430} y={360} width={30} height={520} fill={stoneShade} />
      <path d="M 410 372 L 540 250 L 670 372 Z" fill={d ? '#2F3550' : '#9E4B2F'} />
      <Clock x={540} y={480} r={70} h={h} m={m} dark={d} />
      {/* main building */}
      <rect x={-700} y={700} width={2500} height={330} fill={stone} />
      <rect x={-700} y={700} width={2500} height={26} fill={stoneShade} />
      {Array.from({length: 13}).map((_, i) => {
        const x = -640 + i * 190;
        return (
          <g key={i}>
            <path d={`M ${x} 1010 L ${x} 840 Q ${x + 60} 770 ${x + 120} 840 L ${x + 120} 1010 Z`} fill={d ? '#2B2840' : '#8E5A3C'} />
            <path d={`M ${x + 14} 1010 L ${x + 14} 850 Q ${x + 60} 792 ${x + 106} 850 L ${x + 106} 1010 Z`} fill={win} opacity={d ? 0.55 : 0.35} />
          </g>
        );
      })}
      {/* station name board */}
      <g transform="translate(540 740)">
        <rect x={-260} y={-34} width={520} height={68} rx={8} fill="#F5C518" stroke="#1E1E1E" strokeWidth={5} />
        <text x={0} y={-4} textAnchor="middle" fontFamily="Inter Display" fontWeight={900} fontSize={34} fill="#1E1E1E">SUNEHRI JN.</text>
        <text x={0} y={24} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={20} fill="#1E1E1E">सुनहरी जंक्शन</text>
      </g>
      {/* far platform */}
      <rect x={-700} y={1020} width={2500} height={60} fill={d ? '#4C4560' : '#C9885E'} />
      <rect x={-700} y={1020} width={2500} height={10} fill="#F2EEE6" opacity={0.8} />
    </g>
  );
};

/** Rails between the platforms. */
const Tracks: React.FC<{time: Time}> = ({time}) => {
  const d = dark(time);
  return (
    <g>
      <rect x={-700} y={1080} width={2500} height={190} fill={d ? '#2A2838' : '#8C7D6E'} />
      {Array.from({length: 80}).map((_, i) => (
        <rect key={i} x={-700 + i * 34} y={1160 + (i % 2) * 4} width={22} height={70} rx={3} fill={d ? '#3B3547' : '#6E5A48'} />
      ))}
      {Array.from({length: 140}).map((_, i) => (
        <circle key={`s${i}`} cx={-700 + rand(i) * 2500} cy={1100 + rand(i * 2.2) * 160} r={3 + rand(i * 4) * 4} fill={d ? '#4B465A' : '#A8998A'} />
      ))}
      <rect x={-700} y={1170} width={2500} height={12} fill={d ? '#8C8FA6' : '#CFCFD4'} />
      <rect x={-700} y={1220} width={2500} height={12} fill={d ? '#8C8FA6' : '#CFCFD4'} />
    </g>
  );
};

/** Our platform: terracotta tiles, white safety line, the canopy above with green pillars and marigolds. */
const NearPlatform: React.FC<{time: Time; frame: number; board?: React.ReactNode}> = ({time, frame, board}) => {
  const d = dark(time);
  const tile = d ? '#6B4C4A' : time === 'gold' ? '#D9825A' : '#D98C64';
  return (
    <g>
      <rect x={-700} y={1262} width={2500} height={760} fill={tile} />
      {Array.from({length: 14}).map((_, r) =>
        Array.from({length: 30}).map((_, c) => (
          <rect key={`${r}-${c}`} x={-700 + c * 90 + (r % 2) * 45} y={1290 + r * 50} width={86} height={46} fill="#000" opacity={0.045 + rand(r * 31 + c) * 0.04} />
        )),
      )}
      <rect x={-700} y={1262} width={2500} height={18} fill="#E9DCCB" />
      <rect x={-700} y={1300} width={2500} height={12} fill="#FFFFFF" opacity={0.85} />
      {/* canopy */}
      <rect x={-700} y={-400} width={2500} height={470} fill={d ? '#1D2438' : '#2F6B55'} />
      <rect x={-700} y={60} width={2500} height={26} fill={d ? '#141A2A' : '#24523F'} />
      {Array.from({length: 18}).map((_, i) => (
        <g key={i} transform={`translate(${-660 + i * 150} 86)`}>
          <path d="M -40 0 Q 0 46 40 0" stroke="#F29A1E" strokeWidth={14} fill="none" strokeDasharray="12 6" />
          <circle cx={0} cy={52 + Math.sin((frame + i * 9) / 18) * 3} r={12} fill="#F5B21E" />
        </g>
      ))}
      {/* pillars */}
      {[-140, 1220].map((x) => (
        <g key={x}>
          <rect x={x - 38} y={60} width={76} height={1900} fill={d ? '#2C4A43' : '#5E9C84'} />
          <rect x={x - 38} y={60} width={20} height={1900} fill="#fff" opacity={0.12} />
          <rect x={x - 54} y={60} width={108} height={40} fill={d ? '#22382F' : '#4B8570'} />
        </g>
      ))}
      {board}
      {/* ceiling lamps */}
      {[240, 840].map((x) => (
        <g key={x}>
          <rect x={x - 90} y={150} width={180} height={18} rx={9} fill={d ? '#FFF4C8' : '#FDFBF3'} />
          {d && <ellipse cx={x} cy={300} rx={260} ry={160} fill="#FFE8A3" opacity={0.08} />}
        </g>
      ))}
    </g>
  );
};

/** Departure board hanging from the canopy. */
export const Board: React.FC<{x: number; y: number; line1: string; line2: string; hot?: boolean; flip?: number}> = ({x, y, line1, line2, hot, flip = 1}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-130} y={86 - y} width={8} height={y - 76} fill="#2A2A2A" />
    <rect x={122} y={86 - y} width={8} height={y - 76} fill="#2A2A2A" />
    <rect x={-300} y={-10} width={600} height={170} rx={14} fill="#141414" stroke="#3A3A3A" strokeWidth={6} />
    <text x={-270} y={62} fontFamily="Inter Display" fontWeight={900} fontSize={46} fill="#FFC94A">{line1}</text>
    <g transform={`translate(0 ${120}) scale(1 ${Math.max(0.05, flip)}) translate(0 ${-120})`}>
      <text x={-270} y={132} fontFamily="Inter Display" fontWeight={900} fontSize={46} fill={hot ? '#FF5A4E' : '#7CF0A0'}>{line2}</text>
    </g>
  </g>
);

/** A cream coach with a teal band. */
const Coach: React.FC<{x: number; y: number; n: string; last?: boolean; time: Time}> = ({x, y, n, last, time}) => {
  const d = dark(time);
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={0} y={0} width={760} height={440} rx={30} fill={d ? '#CFC6B4' : '#F4EBD7'} />
      <rect x={0} y={250} width={760} height={70} fill="#138C86" />
      <rect x={0} y={318} width={760} height={8} fill="#D4A63A" />
      <rect x={0} y={0} width={760} height={40} rx={20} fill="#D9CDB4" />
      {Array.from({length: 6}).map((_, i) => (
        <rect key={i} x={40 + i * 118} y={80} width={84} height={120} rx={12} fill={d ? '#FFD98A' : '#3E5A6E'} />
      ))}
      {Array.from({length: 6}).map((_, i) => (
        <g key={`b${i}`}>
          {Array.from({length: 4}).map((_, j) => (
            <rect key={j} x={40 + i * 118} y={86 + j * 30} width={84} height={6} fill="#1D2B36" opacity={0.6} />
          ))}
        </g>
      ))}
      <text x={380} y={296} textAnchor="middle" fontFamily="Inter Display" fontWeight={900} fontSize={34} fill="#F4EBD7">SAPNA EXPRESS · {n}</text>
      <circle cx={140} cy={440} r={40} fill="#2B2B2B" />
      <circle cx={620} cy={440} r={40} fill="#2B2B2B" />
      {last && (
        <g>
          <circle cx={30} cy={360} r={24} fill="#FF3B30" />
          <circle cx={30} cy={360} r={60} fill="#FF3B30" opacity={0.25} />
          <path d="M 12 120 L 48 120 L 30 150 Z" fill="#fff" opacity={0} />
          <rect x={6} y={390} width={50} height={20} fill="#fff" />
          <text x={31} y={407} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={16} fill="#C0392B">X</text>
        </g>
      )}
    </g>
  );
};

export const Train: React.FC<{offset: number; time: Time}> = ({offset, time}) => (
  <g>
    {/* engine on the left, coaches trailing right; offset moves the whole train left */}
    <g transform={`translate(${offset} 0)`}>
      <g transform="translate(-820 800)">
        <rect x={0} y={0} width={780} height={440} rx={60} fill="#0F5E5A" />
        <rect x={0} y={250} width={780} height={70} fill="#F4EBD7" />
        <rect x={60} y={70} width={200} height={140} rx={18} fill="#CFE8EE" />
        <circle cx={60} cy={330} r={30} fill="#FFE9A8" />
        <circle cx={60} cy={330} r={70} fill="#FFE9A8" opacity={0.3} />
        <circle cx={160} cy={440} r={40} fill="#2B2B2B" />
        <circle cx={620} cy={440} r={40} fill="#2B2B2B" />
      </g>
      {['S1', 'S2', 'S3', 'S4'].map((n, i) => (
        <Coach key={n} x={-20 + i * 790} y={800} n={n} last={i === 3} time={time} />
      ))}
    </g>
  </g>
);

export const Station: React.FC<{time: Time; frame: number; h: number; m: number; train?: number | null; board?: React.ReactNode}> = ({time, frame, h, m, train = null, board}) => (
  <g>
    <Sky time={time} id={`st-${time}`} />
    <FarStation time={time} h={h} m={m} />
    <Tracks time={time} />
    {train !== null && <Train offset={train} time={time} />}
    <NearPlatform time={time} frame={frame} board={board} />
    {time === 'gold' && <rect x={-1200} y={-400} width={3600} height={2600} fill="#FFB347" opacity={0.1} />}
  </g>
);

/** Pappu's nashta stall counter (foreground). */
export const StallBack: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    {/* back shelf */}
    <rect x={-420} y={-760} width={840} height={60} fill="#8A4B2A" />
    {Array.from({length: 6}).map((_, i) => (
      <rect key={i} x={-380 + i * 130} y={-820} width={70} height={60} rx={8} fill={['#E74C3C', '#F1C40F', '#2ECC71', '#E67E22', '#9B59B6', '#1ABC9C'][i]} />
    ))}
    {/* chalk board */}
    <g transform="translate(250 -560)">
      <rect x={-130} y={-80} width={260} height={150} rx={10} fill="#2E3B32" stroke="#8A5A32" strokeWidth={10} />
      <text x={0} y={-24} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill="#F4F1E6">Garam samosa,</text>
      <text x={0} y={14} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill="#F4F1E6">thanda dimaag</text>
      <text x={0} y={50} textAnchor="middle" fontFamily="Inter" fontWeight={700} fontSize={22} fill="#F5C518">₹20</text>
    </g>
  </g>
);

export const Stall: React.FC<{x: number; y: number; frame: number}> = ({x, y, frame}) => (
  <g transform={`translate(${x} ${y})`}>
    {/* counter */}
    <rect x={-460} y={-240} width={920} height={60} rx={10} fill="#B5651D" />
    <rect x={-440} y={-180} width={880} height={300} fill="#C77A34" />
        {Array.from({length: 7}).map((_, i) => (
      <rect key={i} x={-440 + i * 126} y={-180} width={8} height={300} fill="#A3612A" />
    ))}
    <text x={0} y={-80} textAnchor="middle" fontFamily="Inter Display" fontWeight={900} fontSize={54} fill="#FFF1D0">PAPPU NASHTA</text>
    {/* kadhai + steam */}
    <g transform="translate(-240 -250)">
      <ellipse cx={0} cy={0} rx={150} ry={40} fill="#6B4A2B" />
      <ellipse cx={0} cy={-6} rx={130} ry={28} fill="#E0A73A" />
      {Array.from({length: 7}).map((_, i) => (
        <circle key={i} cx={-100 + rand(i) * 200} cy={-6 + rand(i * 2) * 12} r={6 + ((frame + i * 7) % 12) * 0.6} fill="#F7D27A" opacity={0.7} />
      ))}
      {Array.from({length: 4}).map((_, i) => {
        const t = ((frame + i * 18) % 72) / 72;
        return <ellipse key={`st${i}`} cx={-60 + i * 40 + Math.sin(t * 6 + i) * 20} cy={-40 - t * 260} rx={30 + t * 30} ry={20 + t * 20} fill="#FFFFFF" opacity={(1 - t) * 0.35} />;
      })}
    </g>
    {/* samosa tray */}
    <g transform="translate(120 -262)">
      <ellipse cx={0} cy={10} rx={150} ry={30} fill="#D8D8D8" />
      {Array.from({length: 7}).map((_, i) => (
        <path key={i} d={`M ${-110 + (i % 4) * 70} ${4 - Math.floor(i / 4) * 26} l 30 -46 l 30 46 q -30 10 -60 0 Z`} fill="#E3A33C" stroke="#C47E22" strokeWidth={3} />
      ))}
    </g>
  </g>
);

/** Blue-hour bench with a lamp and rain. */
export const RainBench: React.FC<{frame: number; glow?: number}> = ({frame, glow = 0}) => (
  <g>
    <Sky time="dusk" id="rb" />
    <FarStation time="dusk" h={6} m={30} />
    <Tracks time="dusk" />
    <NearPlatform time="dusk" frame={frame} board={<Board x={540} y={520} line1="NEXT TRAIN" line2="06:00 AM" hot />} />
    {/* bench */}
    <g transform="translate(540 1560)">
      <rect x={-380} y={-240} width={760} height={40} rx={10} fill="#4A6B5E" />
      <rect x={-380} y={-180} width={760} height={40} rx={10} fill="#4A6B5E" />
      <rect x={-400} y={-40} width={800} height={50} rx={10} fill="#57796B" />
      <rect x={-360} y={0} width={24} height={200} fill="#2E3B36" />
      <rect x={336} y={0} width={24} height={200} fill="#2E3B36" />
    </g>
    {glow > 0 && <ellipse cx={760} cy={1500} rx={300} ry={200} fill="#3DFFB0" opacity={glow * 0.25} />}
  </g>
);

export const Rain: React.FC<{frame: number; n?: number; opacity?: number; speed?: number}> = ({frame, n = 90, opacity = 0.5, speed = 38}) => (
  <g opacity={opacity}>
    {Array.from({length: n}).map((_, i) => {
      const x = rand(i) * 1300 - 110;
      const y = ((rand(i * 3.7) * 2100 + frame * speed) % 2100) - 100;
      return <line key={i} x1={x} y1={y} x2={x - 10} y2={y + 46} stroke="#CFE3FF" strokeWidth={2.5} strokeLinecap="round" />;
    })}
  </g>
);

/** The empty travel office after hours: shutter half down, desk lamp, sleeping cat, ringing phone. */
export const Office: React.FC<{frame: number; ring: boolean; name: string}> = ({frame, ring, name}) => {
  const j = ring ? Math.sin(frame * 2.2) * 5 : 0;
  return (
    <g>
      <rect x={-600} y={-400} width={2400} height={2800} fill="#10202A" />
      <rect x={90} y={360} width={900} height={1000} fill="#1B3340" />
      <g transform="translate(540 420)">
        <rect x={-300} y={-60} width={600} height={90} rx={10} fill="#E9B949" />
        <text x={0} y={2} textAnchor="middle" fontFamily="Inter Display" fontWeight={900} fontSize={50} fill="#1E1E1E">{name.toUpperCase()}</text>
      </g>
      {/* half shutter */}
      {Array.from({length: 12}).map((_, i) => (
        <rect key={i} x={90} y={520 + i * 34} width={900} height={30} fill="#5D6B73" />
      ))}
      <rect x={90} y={930} width={900} height={24} fill="#3F4A50" />
      {/* inside: desk in lamp light */}
      <ellipse cx={560} cy={1180} rx={360} ry={150} fill="#FFD27A" opacity={0.18} />
      <rect x={200} y={1160} width={700} height={40} rx={8} fill="#7A4E2D" />
      <rect x={230} y={1200} width={30} height={160} fill="#5B3A22" />
      <rect x={840} y={1200} width={30} height={160} fill="#5B3A22" />
      {/* lamp */}
      <path d="M 820 1160 L 800 1040 L 740 1000" stroke="#333" strokeWidth={10} fill="none" />
      <path d="M 700 990 L 780 990 L 760 950 L 720 950 Z" fill="#E9B949" />
      {/* phone */}
      <g transform={`translate(${380 + j} 1140)`}>
        <rect x={-60} y={-16} width={120} height={30} rx={8} fill="#1E1E1E" />
        <path d="M -70 -20 Q -70 -60 -40 -60 L 40 -60 Q 70 -60 70 -20 L 50 -20 Q 50 -40 30 -40 L -30 -40 Q -50 -40 -50 -20 Z" fill="#2C2C2C" />
        {ring && (
          <g stroke="#FFE08A" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.5 + Math.sin(frame) * 0.5}>
            <path d="M -90 -70 Q -110 -40 -90 -10" />
            <path d="M 90 -70 Q 110 -40 90 -10" />
          </g>
        )}
      </g>
      {/* ginger cat asleep on the desk */}
      <g transform="translate(640 1150)">
        <ellipse cx={0} cy={-30} rx={90} ry={44 + Math.sin(frame / 14) * 3} fill="#E58A3A" />
        <circle cx={70} cy={-50} r={36} fill="#E58A3A" />
        <path d="M 46 -78 L 56 -108 L 72 -82 Z M 80 -82 L 98 -106 L 100 -74 Z" fill="#E58A3A" />
        <path d="M 58 -52 q 8 5 16 0 M 82 -52 q 8 5 16 0" stroke="#5A2E10" strokeWidth={4} fill="none" strokeLinecap="round" />
        {[-50, -20, 10].map((x) => (
          <path key={x} d={`M ${x} -70 q 10 20 0 40`} stroke="#C46A22" strokeWidth={8} fill="none" />
        ))}
        <path d="M -90 -20 Q -150 -30 -130 -80" stroke="#E58A3A" strokeWidth={18} fill="none" strokeLinecap="round" />
        <text x={110} y={-110} fontFamily="Inter Display" fontWeight={900} fontSize={34} fill="#CFE3FF" opacity={0.7}>z</text>
        <text x={135} y={-145} fontFamily="Inter Display" fontWeight={900} fontSize={26} fill="#CFE3FF" opacity={0.5}>z</text>
      </g>
    </g>
  );
};

/** Night road with the taxi. */
export const Road: React.FC<{frame: number; carX: number}> = ({frame, carX}) => (
  <g>
    <Sky time="night" id="road" />
    {Array.from({length: 7}).map((_, i) => (
      <g key={i}>
        <rect x={-300 + i * 260} y={600 + rand(i) * 120} width={200} height={600} fill="#1A2444" />
        {Array.from({length: 8}).map((_, j) => (
          <rect key={j} x={-280 + i * 260 + (j % 3) * 60} y={640 + rand(i) * 120 + Math.floor(j / 3) * 90} width={36} height={50} fill="#FFD98A" opacity={rand(i * 9 + j) > 0.4 ? 0.7 : 0.1} />
        ))}
      </g>
    ))}
    <rect x={-600} y={1200} width={2400} height={900} fill="#1C1F2B" />
    {Array.from({length: 12}).map((_, i) => (
      <rect key={i} x={-600 + i * 220} y={1480} width={120} height={16} rx={8} fill="#E9E4C9" opacity={0.6} />
    ))}
    {/* puddle reflections */}
    {Array.from({length: 6}).map((_, i) => (
      <ellipse key={`p${i}`} cx={rand(i) * 1080} cy={1600 + rand(i * 2) * 240} rx={140} ry={20} fill="#FFD98A" opacity={0.12} />
    ))}
    <Taxi x={carX} y={1500} frame={frame} />
  </g>
);

export const Taxi: React.FC<{x: number; y: number; frame: number}> = ({x, y, frame}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={20} rx={420} ry={30} fill="#000" opacity={0.4} />
    <path d="M -400 -20 L -380 -160 Q -300 -180 -220 -180 L -140 -300 Q -40 -330 140 -320 L 260 -190 Q 360 -180 400 -140 L 410 -20 Z" fill="#F4F4F2" />
    <path d="M -120 -280 L -30 -300 L -30 -200 L -200 -190 Z" fill="#2E3F55" />
    <path d="M 0 -302 L 130 -296 L 220 -196 L 0 -200 Z" fill="#2E3F55" />
    <rect x={-400} y={-110} width={810} height={22} fill="#E9B949" />
    <text x={20} y={-118} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={26} fill="#1E1E1E">SAFAR TRAVELS</text>
    <circle cx={-250} cy={-20} r={62} fill="#1E1E1E" />
    <circle cx={-250} cy={-20} r={26} fill="#9AA0A8" />
    <circle cx={250} cy={-20} r={62} fill="#1E1E1E" />
    <circle cx={250} cy={-20} r={26} fill="#9AA0A8" />
    {/* headlight beam */}
    <ellipse cx={-400} cy={-80} rx={22} ry={16} fill="#FFF4C2" />
    <path d="M -410 -90 L -1100 -260 L -1100 120 Z" fill="#FFF4C2" opacity={0.16} />
    <rect x={392} y={-100} width={18} height={30} fill="#FF3B30" />
  </g>
);
