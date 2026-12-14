// One live demo per principle. Each runs on a loop phase u (0..1) inside a 960 x 600 stage,
// and exposes the curve(s) it uses so the graph editor underneath can plot them.
import React from 'react';
import {abs, clamp01, inC, inOut, K, lerp, MONO, outBack, outC, SANS} from '../kit';

export type Curve = {f: (u: number) => number; c: string; label: string};
export type Demo = {period: number; curves: Curve[]; Stage: React.FC<{u: number; t: number}>};
const W = 960;
const H = 600;
const FLOOR = 500;

const Ball: React.FC<{x: number; y: number; r?: number; sx?: number; sy?: number; c?: string; o?: number; rot?: number}> = ({x, y, r = 46, sx = 1, sy = 1, c = K.orange, o = 1, rot = 0}) => (
  <div
    style={abs(x - r, y - r, {
      width: r * 2,
      height: r * 2,
      borderRadius: '50%',
      background: `radial-gradient(circle at 34% 28%, rgba(255,255,255,0.85) 0%, ${c} 26%, ${c} 55%, rgba(0,0,0,0.55) 120%)`,
      boxShadow: o > 0.5 ? `0 0 ${r * 0.9}px ${c}AA, 0 0 ${r * 2.2}px ${c}55` : undefined,
      opacity: o,
      transform: `rotate(${rot}deg) scale(${sx}, ${sy})`,
      transformOrigin: '50% 100%',
    })}
  />
);
const Label: React.FC<{x: number; y: number; children: React.ReactNode; c?: string}> = ({x, y, children, c = K.grey}) => <div style={abs(x, y, {fontFamily: MONO, fontSize: 22, letterSpacing: 2, color: c, textTransform: 'uppercase', whiteSpace: 'nowrap'})}>{children}</div>;
const Floor: React.FC<{y?: number}> = ({y = FLOOR}) => <div style={abs(40, y, {width: W - 80, height: 2, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.55), transparent)'})} />;
const seg = (u: number, a: number, b: number) => clamp01((u - a) / (b - a));

// ---------- 01 timing & spacing ----------
const tsE = (u: number) => inOut(seg(u, 0.05, 0.75));
const tsL = (u: number) => seg(u, 0.05, 0.75);
const p1: Demo = {
  period: 2.0,
  curves: [
    {f: tsL, c: K.grey, label: 'even'},
    {f: tsE, c: K.orange, label: 'varied'},
  ],
  Stage: ({u}) => (
    <>
      {[
        {y: 170, f: tsL, c: K.grey, l: 'Even spacing'},
        {y: 420, f: tsE, c: K.orange, l: 'Varied spacing'},
      ].map((r) => (
        <React.Fragment key={r.l}>
          <Label x={60} y={r.y - 120}>
            {r.l}
          </Label>
          {Array.from({length: 9}, (_, i) => (
            <div key={i} style={abs(lerp(110, 850, r.f(0.05 + (0.7 * i) / 8)) - 3, r.y + 62, {width: 6, height: 26, background: r.c, opacity: 0.6})} />
          ))}
          {Array.from({length: 9}, (_, i) => (
            <Ball key={i} x={lerp(110, 850, r.f(0.05 + (0.7 * i) / 8))} y={r.y} r={34} c={r.c} o={0.12} />
          ))}
          <Ball x={lerp(110, 850, r.f(u))} y={r.y} r={40} c={r.c === K.grey ? K.ink : K.orange} />
        </React.Fragment>
      ))}
    </>
  ),
};

// ---------- 02 anticipation ----------
const anF = (u: number) => (u < 0.38 ? -0.14 * Math.sin((seg(u, 0.05, 0.38) * Math.PI) / 2) : lerp(-0.14, 1, outC(seg(u, 0.38, 0.62))));
const p2: Demo = {
  period: 2.0,
  curves: [{f: anF, c: K.orange, label: 'x'}],
  Stage: ({u}) => {
    const x = lerp(220, 820, anF(u));
    const wind = u > 0.05 && u < 0.38 ? Math.sin((seg(u, 0.05, 0.38) * Math.PI) / 2) : u < 0.45 ? 1 - seg(u, 0.38, 0.45) : 0;
    const speed = u > 0.38 && u < 0.55 ? Math.sin(seg(u, 0.38, 0.55) * Math.PI) : 0;
    return (
      <>
        <Floor />
        <div style={abs(220 - 2, 120, {width: 4, height: 380, background: K.line})} />
        <Label x={232} y={120}>
          start
        </Label>
        {u > 0.08 && u < 0.4 ? (
          <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
            <path d={`M ${x - 70} ${FLOOR - 56} h -60`} stroke={K.orange} strokeWidth={6} strokeLinecap="round" opacity={wind} />
            <path d={`M ${x - 70} ${FLOOR - 26} h -40`} stroke={K.orange} strokeWidth={6} strokeLinecap="round" opacity={wind} />
          </svg>
        ) : null}
        {speed > 0.1
          ? [1, 2, 3].map((i) => <Ball key={i} x={x - i * 70 * speed} y={FLOOR - 50} r={50} o={0.16 / i} />)
          : null}
        <Ball x={x} y={FLOOR - 50} r={50} sx={1 + wind * 0.22 + speed * 0.3} sy={1 - wind * 0.18 - speed * 0.15} />
        <Label x={60} y={40} c={u < 0.38 ? K.orange : K.grey}>
          {u < 0.38 ? '1 · wind up' : '2 · action'}
        </Label>
      </>
    );
  },
};

// ---------- 03 ease in & ease out ----------
const lanes3 = [
  {l: 'Linear', f: (u: number) => seg(u, 0.05, 0.75), c: K.grey},
  {l: 'Ease in', f: (u: number) => inC(seg(u, 0.05, 0.75)), c: K.cyan},
  {l: 'Ease out', f: (u: number) => outC(seg(u, 0.05, 0.75)), c: K.orange},
];
const p3: Demo = {
  period: 2.0,
  curves: lanes3.map((l) => ({f: l.f, c: l.c, label: l.l})),
  Stage: ({u}) => (
    <>
      {lanes3.map((l, i) => {
        const y = 110 + i * 180;
        return (
          <React.Fragment key={l.l}>
            <Label x={60} y={y - 70} c={l.c}>
              {l.l}
            </Label>
            <div style={abs(60, y + 46, {width: 840, height: 2, background: K.line})} />
            <div style={abs(lerp(60, 820, l.f(u)), y - 34, {width: 80, height: 80, background: l.c, borderRadius: 16, boxShadow: `0 0 30px ${l.c}99`})} />
          </React.Fragment>
        );
      })}
    </>
  ),
};

// ---------- 04 squash & stretch ----------
const bounceH = (u: number) => Math.abs(Math.sin(Math.PI * u * 2));
const p4: Demo = {
  period: 1.6,
  curves: [{f: (u) => bounceH(u), c: K.orange, label: 'height'}],
  Stage: ({u}) => {
    const h = bounceH(u);
    const y = FLOOR - h * 360;
    const v = Math.abs(Math.cos(Math.PI * u * 2));
    const contact = h < 0.08 ? 1 - h / 0.08 : 0;
    const sy = contact > 0 ? 1 - 0.42 * contact : 1 + 0.32 * v * (h < 0.9 ? 1 : 0);
    const sx = 1 / sy;
    const x = 480 + Math.sin(u * Math.PI * 2) * 0;
    return (
      <>
        <Floor />
        <div style={abs(x - 70 * (1.2 - h * 0.6), FLOOR + 8, {width: 140 * (1.2 - h * 0.6), height: 16, borderRadius: '50%', background: 'rgba(0,0,0,0.12)'})} />
        <Ball x={x} y={y} r={56} sx={sx} sy={sy} />
        <Label x={60} y={40} c={contact > 0 ? K.orange : K.grey}>
          {contact > 0 ? 'squash' : v > 0.5 ? 'stretch' : 'normal'}
        </Label>
      </>
    );
  },
};

// ---------- 05 follow through ----------
const ftMove = (u: number) => outC(seg(u, 0.05, 0.4));
const ftAngle = (u: number) => {
  if (u < 0.4) return -0.6 * Math.sin(seg(u, 0.05, 0.4) * Math.PI * 0.5);
  const x = (u - 0.4) * 2.2;
  return 0.9 * Math.exp(-3.2 * x) * Math.sin(2 * Math.PI * 1.6 * x + 0.3) - 0.6 * Math.exp(-12 * x);
};
const p5: Demo = {
  period: 2.4,
  curves: [
    {f: ftMove, c: K.ink, label: 'body'},
    {f: (u) => 0.5 + ftAngle(u) * 0.5, c: K.orange, label: 'antenna'},
  ],
  Stage: ({u}) => {
    const x = lerp(150, 620, ftMove(u));
    const a = ftAngle(u) * 45;
    return (
      <>
        <Floor />
        <div style={abs(x, FLOOR - 160, {width: 200, height: 160, background: 'linear-gradient(160deg, #3A3656, #1C1A2C)', border: '2px solid rgba(255,255,255,0.18)', borderRadius: 22})} />
        <div style={abs(x + 100, FLOOR - 160, {width: 0, height: 0, transform: `rotate(${a}deg)`})}>
          <div style={abs(-4, -170, {width: 8, height: 170, background: K.orange, borderRadius: 4})} />
          <Ball x={0} y={-180} r={30} />
        </div>
        <Label x={60} y={40} c={u > 0.4 ? K.orange : K.grey}>
          {u > 0.4 ? 'body stopped · antenna keeps going' : 'body moving'}
        </Label>
      </>
    );
  },
};

// ---------- 06 arcs ----------
const arcK = (u: number) => inOut(seg(u, 0.05, 0.75));
const arcP = (k: number): [number, number] => [lerp(120, 840, k), FLOOR - 40 - Math.sin(Math.PI * k) * 340];
const p6: Demo = {
  period: 2.0,
  curves: [{f: (u) => Math.sin(Math.PI * arcK(u)), c: K.orange, label: 'height'}],
  Stage: ({u}) => {
    const [x, y] = arcP(arcK(u));
    const path = Array.from({length: 41}, (_, i) => arcP(i / 40)).map(([a, b], i) => `${i ? 'L' : 'M'}${a} ${b}`).join(' ');
    return (
      <>
        <Floor />
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          <path d={`M120 ${FLOOR - 40} L840 ${FLOOR - 40}`} stroke={K.grey} strokeWidth={3} strokeDasharray="8 10" />
          <path d={path} fill="none" stroke={K.orange} strokeWidth={4} strokeDasharray="4 12" strokeLinecap="round" />
        </svg>
        <Label x={380} y={FLOOR - 30}>
          straight = robotic
        </Label>
        <Label x={410} y={90} c={K.orange}>
          arc = natural
        </Label>
        {[0.06, 0.12, 0.18].map((d, i) => {
          const [gx, gy] = arcP(arcK(Math.max(0, u - d)));
          return <Ball key={i} x={gx} y={gy} r={40} o={0.18 - i * 0.05} />;
        })}
        <Ball x={x} y={y} r={40} />
      </>
    );
  },
};

// ---------- 07 staging ----------
const stF = (u: number) => outBack(seg(u, 0.15, 0.4), 2.2) * (1 - inOut(seg(u, 0.85, 0.98)));
const p7: Demo = {
  period: 2.6,
  curves: [{f: stF, c: K.orange, label: 'focus'}],
  Stage: ({u}) => {
    const k = stF(u);
    return (
      <>
        {Array.from({length: 15}, (_, i) => {
          const col = i % 5;
          const row = Math.floor(i / 5);
          const hero = i === 7;
          const x = 140 + col * 170;
          const y = 130 + row * 170;
          return <Ball key={i} x={x} y={y} r={hero ? 40 * (1 + k * 1.1) : 40} c={hero ? K.orange : '#5A5675'} o={hero ? 1 : 1 - clamp01(k) * 0.82} />;
        })}
        <div style={abs(480 - 150, 300 - 150, {width: 300, height: 300, borderRadius: '50%', border: `3px dashed ${K.orange}`, opacity: clamp01(k), transform: `scale(${0.7 + 0.3 * clamp01(k)})`})} />
      </>
    );
  },
};

// ---------- 08 straight ahead & pose to pose ----------
const wave8 = (k: number): [number, number] => [lerp(80, 880, k), 150 + Math.sin(k * Math.PI * 3) * 70];
const keys = [0, 0.5, 1];
const p2pF = (u: number) => inOut(seg(u, 0.4, 0.92));
const p8: Demo = {
  period: 3.0,
  curves: [
    {f: (u) => seg(u, 0.05, 0.9), c: K.grey, label: 'straight'},
    {f: p2pF, c: K.orange, label: 'pose'},
  ],
  Stage: ({u}) => {
    const sa = seg(u, 0.05, 0.9);
    const pts = Array.from({length: 61}, (_, i) => wave8((i / 60) * sa));
    const pp = p2pF(u);
    return (
      <>
        <Label x={60} y={24}>
          Straight ahead
        </Label>
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
          <path d={pts.map(([a, b], i) => `${i ? 'L' : 'M'}${a} ${b}`).join(' ')} fill="none" stroke={K.ink} strokeWidth={5} strokeLinecap="round" />
          <line x1={40} y1={300} x2={920} y2={300} stroke={K.line} strokeWidth={2} />
          {keys.map((kk, i) => {
            const [x, y] = wave8(kk);
            const on = seg(u, 0.05 + i * 0.1, 0.12 + i * 0.1);
            return <rect key={i} x={x - 18} y={y + 290 - 18} width={36} height={36} fill={K.orange} transform={`rotate(45 ${x} ${y + 290})`} opacity={on} />;
          })}
          {u > 0.4
            ? Array.from({length: 9}, (_, i) => {
                const kk = (i + 1) / 10;
                if (kk > pp) return null;
                const [x, y] = wave8(kk);
                return <circle key={i} cx={x} cy={y + 290} r={10} fill={K.orange} opacity={0.3} />;
              })
            : null}
        </svg>
        <Ball x={wave8(sa)[0]} y={wave8(sa)[1]} r={26} c={K.ink} />
        <Label x={60} y={324} c={K.orange}>
          {u < 0.4 ? 'Pose to pose · keys first' : 'Pose to pose · in-betweens'}
        </Label>
        <Ball x={wave8(pp)[0]} y={wave8(pp)[1] + 290} r={26} />
      </>
    );
  },
};

// ---------- 09 secondary action ----------
const hop = (u: number) => Math.abs(Math.sin(u * Math.PI * 3));
const p9: Demo = {
  period: 2.4,
  curves: [
    {f: hop, c: K.ink, label: 'hop'},
    {f: (u) => 0.5 + 0.4 * Math.sin(u * Math.PI * 6 - 1.2), c: K.orange, label: 'arms'},
  ],
  Stage: ({u}) => {
    const h = hop(u);
    const x = lerp(200, 760, inOut(u < 0.5 ? u * 2 : 2 - u * 2));
    const dir = u < 0.5 ? 1 : -1;
    const y = FLOOR - 150 - h * 120;
    const arm = Math.sin(u * Math.PI * 6 - 1.2) * 35;
    const blink = (u > 0.3 && u < 0.33) || (u > 0.78 && u < 0.81);
    const land = h < 0.1;
    return (
      <>
        <Floor />
        {land
          ? [-1, 1].map((s) => <Ball key={s} x={x + s * 90} y={FLOOR - 14} r={14} c={K.grey} o={0.5} />)
          : null}
        <div style={abs(x - 75, y, {width: 150, height: 150, background: `radial-gradient(circle at 35% 25%, #FF9A6E, ${K.orange} 45%, #C8331A)`, borderRadius: 34, boxShadow: `0 0 50px ${K.orange}77`})}>
          {[-1, 1].map((s) => (
            <div key={s} style={abs(75 + s * 70 - 4, 60, {width: 8, height: 80, background: K.ink, borderRadius: 4, transformOrigin: '50% 0', transform: `rotate(${s * (20 + arm)}deg)`})} />
          ))}
          {[-1, 1].map((s) => (
            <div key={`e${s}`} style={abs(75 + s * 30 - 13 + dir * 10, 40, {width: 26, height: blink ? 4 : 30, background: K.dark, borderRadius: 13, marginTop: blink ? 13 : 0})} />
          ))}
        </div>
        <Label x={60} y={40}>
          primary: hop
        </Label>
        <Label x={60} y={74} c={K.orange}>
          secondary: arms · eyes · dust
        </Label>
      </>
    );
  },
};

// ---------- 10 slow in & slow out ----------
const p10F = (u: number) => inOut(seg(u, 0.05, 0.8));
const p10: Demo = {
  period: 2.2,
  curves: [{f: p10F, c: K.orange, label: 'transform'}],
  Stage: ({u}) => {
    const k = p10F(u);
    return (
      <>
        <div style={abs(80, 470, {width: 800, height: 3, background: K.ink})} />
        {Array.from({length: 15}, (_, i) => {
          const tx = lerp(80, 880, inOut(i / 14));
          return <div key={i} style={abs(tx - 2, 446, {width: 4, height: 50, background: i === 0 || i === 14 ? K.ink : K.orange})} />;
        })}
        <Label x={80} y={510}>
          slow
        </Label>
        <Label x={440} y={510}>
          fast
        </Label>
        <Label x={820} y={510}>
          slow
        </Label>
        <div style={abs(lerp(80, 880, k) - 80, 150, {width: 160, height: 160, background: `linear-gradient(135deg, #FF8A4D, ${K.pink})`, boxShadow: `0 0 50px ${K.pink}88`, borderRadius: lerp(4, 80, k), transform: `rotate(${k * 180}deg) scale(${lerp(0.8, 1.25, k)})`})} />
      </>
    );
  },
};

// ---------- 11 exaggeration ----------
const p11: Demo = {
  period: 1.6,
  curves: [
    {f: (u) => 0.3 * Math.abs(Math.sin(Math.PI * u)), c: K.grey, label: 'real'},
    {f: (u) => Math.abs(Math.sin(Math.PI * u)), c: K.orange, label: 'exaggerated'},
  ],
  Stage: ({u}) => {
    const h = Math.abs(Math.sin(Math.PI * u));
    const v = Math.abs(Math.cos(Math.PI * u));
    const cont = h < 0.1 ? 1 - h / 0.1 : 0;
    const big = {sy: cont > 0 ? 1 - 0.55 * cont : 1 + 0.5 * v, sx: 0};
    big.sx = 1 / big.sy;
    const sm = {sy: cont > 0 ? 1 - 0.1 * cont : 1 + 0.06 * v};
    return (
      <>
        <Floor />
        <div style={abs(480, 80, {width: 2, height: 420, background: K.line})} />
        <Label x={60} y={40}>
          realistic
        </Label>
        <Label x={520} y={40} c={K.orange}>
          exaggerated
        </Label>
        <Ball x={260} y={FLOOR - h * 110} r={44} c={K.ink} sx={1 / sm.sy} sy={sm.sy} />
        <Ball x={700} y={FLOOR - h * 380} r={44} sx={big.sx} sy={big.sy} />
      </>
    );
  },
};

// ---------- 12 solid form ----------
const p12: Demo = {
  period: 4,
  curves: [{f: (u) => u, c: K.orange, label: 'rotation'}],
  Stage: ({u}) => {
    const S = 220;
    const ry = u * 360;
    const faces: [string, string][] = [
      [`translateZ(${S / 2}px)`, '#FF4A1C'],
      [`rotateY(180deg) translateZ(${S / 2}px)`, '#C8330F'],
      [`rotateY(90deg) translateZ(${S / 2}px)`, '#E23E14'],
      [`rotateY(-90deg) translateZ(${S / 2}px)`, '#B02C0B'],
      [`rotateX(90deg) translateZ(${S / 2}px)`, '#FF8A66'],
      [`rotateX(-90deg) translateZ(${S / 2}px)`, '#8F240A'],
    ];
    return (
      <>
        <div style={abs(0, 300, {width: W, height: 300, perspective: 700, overflow: 'hidden'})}>
          <div style={{position: 'absolute', left: -300, right: -300, top: 0, height: 700, transform: 'rotateX(70deg)', transformOrigin: '50% 0', backgroundImage: `linear-gradient(${K.line} 2px, transparent 2px), linear-gradient(90deg, ${K.line} 2px, transparent 2px)`, backgroundSize: '80px 80px'}} />
        </div>
        <div style={abs(480 - S / 2, 230 - S / 2, {width: S, height: S, perspective: 900})}>
          <div style={{position: 'relative', width: S, height: S, transformStyle: 'preserve-3d', transform: `rotateX(-22deg) rotateY(${ry}deg)`}}>
            {faces.map(([tr, c], i) => (
              <div key={i} style={{position: 'absolute', width: S, height: S, background: c, border: '2px solid rgba(255,255,255,0.35)', boxSizing: 'border-box', transform: tr}} />
            ))}
          </div>
        </div>
        <div style={abs(480 - 130, 470, {width: 260, height: 26, borderRadius: '50%', background: 'rgba(0,0,0,0.14)'})} />
        <Label x={60} y={40}>
          same volume · any angle
        </Label>
      </>
    );
  },
};

// ---------- 13 appeal ----------
const p13: Demo = {
  period: 1.8,
  curves: [{f: (u) => Math.abs(Math.sin(Math.PI * u)), c: K.orange, label: 'bounce'}],
  Stage: ({u, t}) => {
    const h = Math.abs(Math.sin(Math.PI * u));
    const cont = h < 0.12 ? 1 - h / 0.12 : 0;
    const sy = cont > 0 ? 1 - 0.25 * cont : 1 + 0.12 * Math.abs(Math.cos(Math.PI * u));
    const y = FLOOR - h * 200;
    const blink = Math.floor(t * 10) % 31 === 0;
    return (
      <>
        <Floor />
        {[
          [240, 150, 0],
          [720, 120, 0.3],
          [780, 300, 0.6],
          [190, 330, 0.9],
        ].map(([x, yy, ph], i) => {
          const s = Math.max(0, Math.sin((u + ph) * Math.PI * 2));
          return (
            <svg key={i} width={60} height={60} viewBox="-10 -10 20 20" style={abs(x - 30, yy - 30, {transform: `scale(${s}) rotate(${u * 180}deg)`})}>
              <path d="M0 -9 Q1.5 -1.5 9 0 Q1.5 1.5 0 9 Q-1.5 1.5 -9 0 Q-1.5 -1.5 0 -9Z" fill={K.orange} />
            </svg>
          );
        })}
        <div style={abs(480 - 120, y - 200, {width: 240, height: 200, background: `radial-gradient(circle at 35% 25%, #FFB08E, ${K.orange} 45%, #D2381C)`, boxShadow: `0 0 60px ${K.orange}88`, borderRadius: '120px 120px 90px 90px', transform: `scale(${1 / sy}, ${sy})`, transformOrigin: '50% 100%'})}>
          {[-1, 1].map((s) => (
            <div key={s} style={abs(120 + s * 50 - 24, 60, {width: 48, height: blink ? 6 : 56, borderRadius: 24, background: K.dark, marginTop: blink ? 25 : 0})}>
              {!blink ? <div style={abs(10, 8, {width: 16, height: 16, borderRadius: 8, background: '#fff'})} /> : null}
            </div>
          ))}
          <div style={abs(120 - 30, 132, {width: 60, height: 30, borderBottom: `8px solid ${K.dark}`, borderRadius: '0 0 30px 30px', boxSizing: 'border-box'})} />
          {[-1, 1].map((s) => (
            <div key={`c${s}`} style={abs(120 + s * 85 - 16, 128, {width: 32, height: 18, borderRadius: 9, background: '#FF9A7A'})} />
          ))}
        </div>
      </>
    );
  },
};

export const DEMOS: Record<string, Demo> = {p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11, p12, p13};
export const STAGE = {W, H};
void SANS;
