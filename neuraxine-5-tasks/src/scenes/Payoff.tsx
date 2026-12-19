import React from 'react';
import {AbsoluteFill, interpolateColors, useCurrentFrame} from 'remotion';
import {TASK_LOGOS, TEXT} from '../config';
import {Logo} from '../components/Logo';
import {LogoName} from '../components/logoPaths';
import {C, FONT} from '../theme';
import {BOUNCE, exitT, FIRM, lin, mix, sp} from '../anim';
import {Sfx} from '../components/Sfx';

/** 40–45s: cards shrink into circular nodes, connect left→right, a lime pulse runs the chain */
export const PAYOFF_DURATION = 150;
export const NODE_X = (i: number) => 140 + i * 200;
export const NODE_Y = 960;
export const NODE_D = 132;
const MORPH_AT = 18;
const LINES_AT = 36;
const PULSE_AT = 62;
const PULSE_END = 116;
const HEAD_AT = 72;

const pulseX = (f: number) => lin(f, PULSE_AT, PULSE_END, NODE_X(0), NODE_X(4));
const litAt = (i: number) => PULSE_AT + ((PULSE_END - PULSE_AT) * i) / 4;

/** card ↔ circle node. m: 0 = card, 1 = circle. lit: 0..1 lime ring. logoT: 0 = number, 1 = app logo */
export const Node: React.FC<{x: number; y: number; m: number; lit: number; label: string; rot?: number; cardW: number; cardH: number; numSize: number; opacity?: number; scale?: number; logo?: LogoName; logoT?: number}> = ({
  x,
  y,
  m,
  lit,
  label,
  rot = 0,
  cardW,
  cardH,
  numSize,
  opacity = 1,
  scale = 1,
  logo,
  logoT = 0,
}) => {
  const w = mix(cardW, NODE_D, m);
  const h = mix(cardH, NODE_D, m);
  return (
    <div
      style={{
        position: 'absolute',
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        borderRadius: mix(30, NODE_D / 2, m),
        background: interpolateColors(logoT, [0, 1], [C.surface, C.text]),
        border: `2px solid ${C.line}`,
        boxShadow: `0 0 0 ${8 * lit}px ${C.lime}, 0 24px 44px rgba(0,0,0,0.5)`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: mix(numSize, 60, m),
        fontWeight: 900,
        color: C.lime,
        letterSpacing: -2,
        transform: `rotate(${rot}deg) scale(${scale})`,
        opacity,
        fontFamily: FONT,
      }}
    >
      <span style={{opacity: 1 - logoT}}>{label}</span>
      {logo && (
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: logoT}}>
          <Logo name={logo} size={NODE_D * 0.5} />
        </div>
      )}
    </div>
  );
};

export const Payoff: React.FC = () => {
  const f = useCurrentFrame();
  const ex = exitT(f, PAYOFF_DURATION, 10);
  const m = sp(f, MORPH_AT, FIRM);
  const px = pulseX(f);
  const head = sp(f, HEAD_AT);
  const headline = TEXT.payoff.headline;

  return (
    <AbsoluteFill style={{fontFamily: FONT}}>
      {/* connector lines */}
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        {[0, 1, 2, 3].map((i) => {
          const x0 = NODE_X(i) + NODE_D / 2 + 10;
          const x1 = NODE_X(i + 1) - NODE_D / 2 - 10;
          const d = lin(f, LINES_AT + i * 4, LINES_AT + i * 4 + 10);
          const xe = mix(x0, x1, d);
          const litE = Math.min(xe, Math.max(x0, px));
          return (
            <g key={i}>
              <line x1={x0} y1={NODE_Y} x2={xe} y2={NODE_Y} stroke={C.sub} strokeWidth={6} strokeLinecap="round" />
              {px > x0 && <line x1={x0} y1={NODE_Y} x2={litE} y2={NODE_Y} stroke={C.lime} strokeWidth={6} strokeLinecap="round" />}
            </g>
          );
        })}
        {/* ports */}
        {[0, 1, 2, 3, 4].map((i) =>
          [-1, 1].map((s) =>
            (i === 0 && s === -1) || (i === 4 && s === 1) ? null : (
              <circle key={`${i}${s}`} cx={NODE_X(i) + s * (NODE_D / 2 + 4)} cy={NODE_Y} r={9 * m} opacity={m} fill={C.bg} stroke={px >= NODE_X(i) ? C.lime : C.sub} strokeWidth={4} />
            ),
          ),
        )}
      </svg>

      {[0, 1, 2, 3, 4].map((i) => {
        const a = sp(f, i * 3, FIRM);
        const lit = sp(f, litAt(i), BOUNCE);
        const bump = 1 + 0.12 * Math.sin(Math.min(1, Math.max(0, (f - litAt(i)) / 10)) * Math.PI);
        return (
          <Node
            key={i}
            x={NODE_X(i)}
            y={NODE_Y + 50 * (1 - a)}
            m={m}
            lit={Math.min(1, lit)}
            label={String(i + 1)}
            logo={TASK_LOGOS[i]}
            logoT={lin(f, MORPH_AT + 6, MORPH_AT + 18)}
            cardW={160}
            cardH={220}
            numSize={110}
            opacity={Math.min(1, a * 1.5)}
            scale={bump}
          />
        );
      })}

      {/* travelling pulse */}
      {f >= PULSE_AT && f <= PULSE_END + 6 && (
        <div style={{position: 'absolute', left: px - 18, top: NODE_Y - 18, width: 36, height: 36, borderRadius: 18, background: C.lime, opacity: 1 - lin(f, PULSE_END, PULSE_END + 6)}} />
      )}

      {TEXT.payoff.nodeLabels.map((l, i) => (
        <div key={l} style={{position: 'absolute', left: NODE_X(i) - 90, width: 180, top: NODE_Y + 100, textAlign: 'center', fontSize: 24, fontWeight: 700, color: px >= NODE_X(i) ? C.text : C.sub, opacity: lin(f, LINES_AT + i * 3, LINES_AT + i * 3 + 10)}}>
          {l}
        </div>
      ))}
      <div
        style={{
          position: 'absolute',
          left: 540,
          top: NODE_Y - 150,
          transform: 'translateX(-50%)',
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '10px 22px',
          borderRadius: 30,
          border: `2px solid ${C.line}`,
          background: C.surface,
          opacity: lin(f, LINES_AT, LINES_AT + 12),
        }}
      >
        <Logo name="n8n" size={30} />
        <span style={{fontSize: 24, fontWeight: 800, color: C.text, letterSpacing: 1}}>{TEXT.payoff.builtWith}</span>
        <span style={{fontSize: 24, fontWeight: 800, color: C.lime}}>{f >= PULSE_END ? '● Active' : '○ Running'}</span>
      </div>

      <div
        style={{
          position: 'absolute',
          top: 470,
          left: 80,
          right: 80,
          textAlign: 'center',
          fontSize: 112,
          fontWeight: 900,
          letterSpacing: -3,
          lineHeight: 1.05,
          color: C.text,
          opacity: head * (1 - ex),
          transform: `translateY(${50 * (1 - head) - 40 * ex}px)`,
        }}
      >
        {(() => {
          // break after "=" so it reads "1 din =" / "1 workflow"
          const k = headline.indexOf('=');
          const lines = k > 0 ? [headline.slice(0, k).trim(), headline.slice(k + 1).trim()] : [headline];
          return lines.map((l, j) => (
            <div key={j} style={{whiteSpace: 'nowrap'}}>
              {l}
              {j === 0 && lines.length > 1 && <span style={{color: C.lime}}> =</span>}
            </div>
          ));
        })()}
      </div>

      <Sfx at={MORPH_AT} k="tick" volume={0.35} />
      {[0, 1, 2, 3, 4].map((i) => (
        <Sfx key={i} at={litAt(i)} k="pop" volume={0.3} />
      ))}
    </AbsoluteFill>
  );
};
