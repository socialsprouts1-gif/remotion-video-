import React from 'react';
import {AbsoluteFill, Audio, Easing, random, staticFile, useCurrentFrame} from 'remotion';
import {abs, clamp01, ease, FPS, GRAD, inOut, K, lerp, loop, MONO, outBack, SANS, Scene, TL, useFonts} from './kit';
import {DEMOS, STAGE} from './scenes/Demos';

export {FPS};
export const DURATION = Math.round(TL.total * FPS);
const PRINCIPLES = TL.scenes.filter((s) => s.id.startsWith('p'));
const EXPO = Easing.out(Easing.exp);

// per-scene ambient light colours (background orbs)
const HUES: Record<string, [string, string]> = {
  smooth: ['#FF5A2A', '#8B5CFF'],
  linear: ['#3A3A48', '#24242E'],
  diff: ['#FF2E88', '#FF7A3D'],
  thirteen: ['#8B5CFF', '#2EE6D6'],
  outro: ['#FF7A3D', '#FF2E88'],
};
const PH: [string, string][] = [
  ['#FF5A2A', '#7C5CFF'],
  ['#FF2E88', '#FF7A3D'],
  ['#2EE6D6', '#7C5CFF'],
  ['#FF7A3D', '#FF2E88'],
  ['#7C5CFF', '#2EE6D6'],
  ['#FF2E88', '#7C5CFF'],
];
const hueOf = (id: string) => HUES[id] ?? PH[(Number(id.slice(1)) - 1) % PH.length];

// ============================================================================
// atmosphere: drifting light orbs, film grain, vignette
// ============================================================================
const Atmos: React.FC<{t: number; a: string; b: string}> = ({t, a, b}) => (
  <>
    <div style={abs(-300 + Math.sin(t * 0.35) * 120, -200 + Math.cos(t * 0.27) * 100, {width: 1100, height: 1100, borderRadius: '50%', background: `radial-gradient(circle, ${a}55 0%, ${a}00 65%)`})} />
    <div style={abs(300 + Math.cos(t * 0.3) * 140, 1000 + Math.sin(t * 0.22) * 120, {width: 1200, height: 1200, borderRadius: '50%', background: `radial-gradient(circle, ${b}44 0%, ${b}00 65%)`})} />
  </>
);
const Grain: React.FC<{f: number}> = ({f}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: 0.09, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
    <filter id="g">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 9} />
      <feColorMatrix type="saturate" values="0" />
    </filter>
    <rect width="100%" height="100%" filter="url(#g)" />
  </svg>
);
const Vignette = () => <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(120% 90% at 50% 45%, transparent 55%, rgba(0,0,0,0.75) 100%)', pointerEvents: 'none'}} />;

// ============================================================================
// kinetic type
// ============================================================================
/** per-character rise with rotation + blur-to-sharp, then a one-time light shimmer */
const Chars: React.FC<{t: number; at: number; text: string; size: number; color?: string; grad?: boolean; stagger?: number; weight?: number; track?: number; float?: boolean}> = ({t, at, text, size, color = K.ink, grad, stagger = 0.022, weight = 900, track, float}) => {
  const lines = text.split('\n');
  let ci = 0;
  return (
    <div style={{fontFamily: SANS, fontWeight: weight, fontSize: size, lineHeight: 0.96, letterSpacing: track ?? -size * 0.05}}>
      {lines.map((ln, li) => (
        <div key={li} style={{whiteSpace: 'nowrap'}}>
          {ln.split('').map((ch, i) => {
            const my = ci++;
            const a = at + my * stagger;
            const k = ease(t, a, a + 0.55, EXPO);
            const blur = (1 - k) * 14;
            const wob = float ? Math.sin(t * 2.2 + my * 0.55) * size * 0.035 : 0;
            const shimmer = clamp01((t - (at + 0.35) - my * 0.012) / 0.5);
            return (
              <span key={i} style={{display: 'inline-block', overflow: 'visible', whiteSpace: 'pre'}}>
                <span
                  style={{
                    display: 'inline-block',
                    transform: `translateY(${(1 - k) * size * 0.7 + wob}px) rotate(${(1 - k) * 12}deg) scale(${lerp(0.7, 1, k)})`,
                    transformOrigin: '0% 100%',
                    opacity: k,
                    filter: grad ? `${blur > 0.3 ? `blur(${blur}px) ` : ''}drop-shadow(0 0 ${size * 0.12}px rgba(255,46,136,0.45))` : blur > 0.3 ? `blur(${blur}px)` : undefined,
                    ...(grad
                      ? {backgroundImage: GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'}
                      : {color, textShadow: shimmer > 0 && shimmer < 1 ? `0 0 ${size * 0.3 * Math.sin(shimmer * Math.PI)}px rgba(255,255,255,${0.8 * Math.sin(shimmer * Math.PI)})` : undefined}),
                  }}
                >
                  {ch}
                </span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
/** giant outlined number with mask reveal + parallax */
const GhostNum: React.FC<{t: number; n: string; x: number; y: number; size: number}> = ({t, n, x, y, size}) => {
  const k = ease(t, 0, 0.9, EXPO);
  return (
    <div style={abs(x + (1 - k) * 160 - t * 10, y, {fontFamily: SANS, fontWeight: 900, fontSize: size, lineHeight: 1, letterSpacing: -size * 0.06, color: 'transparent', WebkitTextStroke: '2px rgba(255,255,255,0.16)', clipPath: `inset(0 ${(1 - k) * 100}% 0 0)`})}>{n}</div>
  );
};
const Tag: React.FC<{t: number; at?: number; children: React.ReactNode; c?: string}> = ({t, at = 0, children, c = K.grey}) => {
  const k = ease(t, at, at + 0.5, EXPO);
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 16, fontFamily: MONO, fontSize: 24, letterSpacing: 5, color: c, opacity: k}}>
      <div style={{width: 60 * k, height: 2, background: GRAD}} />
      <span style={{whiteSpace: 'nowrap'}}>{children}</span>
    </div>
  );
};

// ============================================================================
// captions: blur-in words, highlight words in gradient
// ============================================================================
const Captions: React.FC<{sc: Scene; t: number}> = ({sc, t}) => {
  const ws = sc.line.words;
  const chunks: (typeof ws)[] = [];
  let cur: typeof ws = [];
  for (const w of ws) {
    cur.push(w);
    if (cur.length >= 4 || /[.,?!]$/.test(w.w)) {
      chunks.push(cur);
      cur = [];
    }
  }
  if (cur.length) chunks.push(cur);
  for (let i = chunks.length - 1; i > 0; i--) if (chunks[i].length === 1 && chunks[i - 1].length < 5) chunks.splice(i - 1, 2, [...chunks[i - 1], ...chunks[i]]);
  if (t < ws[0].t0 - 0.05 || t > sc.line.at + sc.line.dur + 0.3) return null;
  const ch = [...chunks].reverse().find((c) => t >= c[0].t0 - 0.05) ?? chunks[0];
  return (
    <div style={abs(60, 1455, {width: 960, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 14})}>
      {ch.map((w, i) => {
        const k = ease(t, w.t0 - 0.06, w.t0 + 0.22, EXPO);
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              fontFamily: SANS,
              fontWeight: 800,
              fontSize: 52,
              letterSpacing: -1,
              lineHeight: 1.18,
              opacity: lerp(0.12, 1, k),
              transform: `translateY(${(1 - k) * 18}px)`,
              filter: k < 0.98 ? `blur(${(1 - k) * 8}px)` : undefined,
              ...(w.hl ? {backgroundImage: GRAD, WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent'} : {color: K.ink}),
            }}
          >
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

// ============================================================================
// graph HUD
// ============================================================================
const Graph: React.FC<{id: string; u: number; t: number}> = ({id, u, t}) => {
  const d = DEMOS[id];
  const W = 960;
  const H = 170;
  const lo = -0.25;
  const hi = 1.15;
  const Y = (v: number) => H - 26 - ((v - lo) / (hi - lo)) * (H - 46);
  const X = (x: number) => 20 + x * (W - 40);
  const reveal = ease(t, 0.35, 1.1, Easing.inOut(Easing.cubic));
  const k = ease(t, 0.2, 0.7, EXPO);
  return (
    <div style={abs(60, 1235, {width: W, height: H, borderRadius: 28, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.12)', overflow: 'hidden', opacity: k, transform: `translateY(${(1 - k) * 40}px)`})}>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        {[0.25, 0.5, 0.75].map((g) => (
          <line key={g} x1={X(g)} x2={X(g)} y1={0} y2={H} stroke="rgba(255,255,255,0.06)" strokeWidth={1.5} />
        ))}
        {d.curves.map((c, ci) => {
          const n = 120;
          const pts = Array.from({length: Math.floor(n * reveal) + 1}, (_, i) => `${i ? 'L' : 'M'}${X(i / n)} ${Y(c.f(i / n))}`).join(' ');
          return <path key={ci} d={pts} fill="none" stroke={c.c} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" filter="url(#glow)" />;
        })}
        <line x1={X(u)} x2={X(u)} y1={0} y2={H} stroke="rgba(255,255,255,0.5)" strokeWidth={2} />
        {d.curves.map((c, ci) => (
          <circle key={ci} cx={X(u)} cy={Y(c.f(u))} r={9} fill="#fff" stroke={c.c} strokeWidth={4} filter="url(#glow)" />
        ))}
      </svg>
      <div style={abs(22, 12, {fontFamily: MONO, fontSize: 16, letterSpacing: 3, color: K.grey})}>VALUE / TIME</div>
      <div style={abs(0, 12, {right: 22, left: 'auto', display: 'flex', gap: 18, fontFamily: MONO, fontSize: 16, letterSpacing: 1})}>
        {d.curves.map((c) => (
          <span key={c.label} style={{color: c.c}}>● {c.label}</span>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// principle scene
// ============================================================================
const splitTitle = (s: string) => {
  if (s.length <= 14) return s;
  const words = s.split(' ');
  let best = s;
  let bestD = 99;
  for (let i = 1; i < words.length; i++) {
    const a = words.slice(0, i).join(' ');
    const b = words.slice(i).join(' ');
    const d = Math.abs(a.length - b.length);
    if (d < bestD) {
      bestD = d;
      best = `${a}\n${b}`;
    }
  }
  return best;
};
const Principle: React.FC<{sc: Scene; t: number}> = ({sc, t}) => {
  const idx = PRINCIPLES.findIndex((p) => p.id === sc.id);
  const d = DEMOS[sc.id];
  const u = loop(t, d.period, 0.45);
  const n = String(idx + 1).padStart(2, '0');
  const title = splitTitle(sc.title);
  const long = title.split('\n').some((l) => l.length > 14);
  const st = ease(t, 0.15, 0.75, EXPO);
  return (
    <>
      <GhostNum t={t} n={n} x={520} y={150} size={470} />
      <div style={abs(60, 262, {width: 960, display: 'flex', justifyContent: 'space-between', alignItems: 'center'})}>
        <Tag t={t}>PRINCIPLE</Tag>
        <div style={{fontFamily: MONO, fontSize: 24, letterSpacing: 4, color: K.ink, opacity: ease(t, 0.1, 0.5)}}>
          <span style={{backgroundImage: GRAD, WebkitBackgroundClip: 'text', color: 'transparent'}}>{n}</span> / 13
        </div>
      </div>
      <div style={abs(60, 306, {width: 960, display: 'flex', gap: 6})}>
        {PRINCIPLES.map((p, i) => (
          <div key={p.id} style={{flex: 1, height: 5, borderRadius: 3, background: i < idx ? 'rgba(255,255,255,0.55)' : i === idx ? GRAD : 'rgba(255,255,255,0.12)', boxShadow: i === idx ? '0 0 14px rgba(255,46,136,0.8)' : undefined, transform: i === idx ? `scaleX(${outBack(clamp01(t / 0.4))})` : undefined}} />
        ))}
      </div>
      <div style={abs(56, 340, {width: 980, height: 250, display: 'flex', alignItems: 'flex-end'})}>
        <Chars t={t} at={0.05} text={title} size={long ? 92 : title.includes('\n') ? 104 : 124} />
      </div>
      {/* glass stage with a soft accent glow */}
      <div style={abs(60, 616, {width: STAGE.W, height: STAGE.H, borderRadius: 40, background: 'rgba(255,255,255,0.035)', border: '1px solid rgba(255,255,255,0.12)', overflow: 'hidden', boxShadow: '0 40px 80px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.12)', opacity: st, transform: `perspective(1600px) rotateX(${(1 - st) * 18}deg) translateY(${(1 - st) * 80}px) scale(${lerp(0.92, 1, st)})`, transformOrigin: '50% 100%'})}>
        <div style={{position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)', backgroundSize: '48px 48px', maskImage: 'radial-gradient(circle at 50% 50%, black 30%, transparent 85%)', WebkitMaskImage: 'radial-gradient(circle at 50% 50%, black 30%, transparent 85%)'}} />
        <div style={{position: 'absolute', inset: 0}}>
          <d.Stage u={u} t={t} />
        </div>
      </div>
      <Graph id={sc.id} u={u} t={t} />
    </>
  );
};

// ============================================================================
// intro scenes
// ============================================================================
const Orb: React.FC<{x: number; y: number; r: number; o?: number; c?: string}> = ({x, y, r, o = 1, c = K.orange}) => (
  <div style={abs(x - r, y - r, {width: r * 2, height: r * 2, borderRadius: '50%', opacity: o, background: `radial-gradient(circle at 34% 28%, #fff 0%, ${c} 28%, ${K.pink} 70%, #4a0f2e 115%)`, boxShadow: o > 0.5 ? `0 0 ${r}px ${c}cc, 0 0 ${r * 3}px ${K.pink}66` : undefined})} />
);
const Smooth: React.FC<{t: number}> = ({t}) => {
  const P = (k: number): [number, number] => [lerp(110, 970, k), 1290 - Math.sin(Math.PI * k) * 400];
  const u = (Math.max(0, t - 0.5) % 2.4) / 2.4;
  const k = inOut(clamp01(u / 0.85));
  const path = Array.from({length: 61}, (_, i) => P((i / 60) * k)).map(([a, b], i) => `${i ? 'L' : 'M'}${a} ${b}`).join(' ');
  const [x, y] = P(k);
  return (
    <>
      <div style={abs(60, 262)}>
        <Tag t={t}>EVER WONDERED WHY SOME ANIMATIONS FEEL</Tag>
      </div>
      <div style={abs(50, 330)}>
        <Chars t={t} at={0.1} text="Smooth" size={270} grad float stagger={0.04} />
      </div>
      <div style={abs(60, 620)}>
        <Chars t={t} at={0.45} text={'& professional?'} size={120} />
      </div>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <defs>
          <linearGradient id="tr" x1="0" x2="1">
            <stop offset="0" stopColor="#FF7A3D" stopOpacity={0} />
            <stop offset="1" stopColor="#FF2E88" />
          </linearGradient>
          <filter id="gl">
            <feGaussianBlur stdDeviation="8" />
          </filter>
        </defs>
        <path d={path} fill="none" stroke="url(#tr)" strokeWidth={22} strokeLinecap="round" filter="url(#gl)" opacity={0.9} />
        <path d={path} fill="none" stroke="url(#tr)" strokeWidth={6} strokeLinecap="round" />
      </svg>
      <Orb x={x} y={y} r={58} />
      <div style={abs(60, 1350, {width: 960, height: 2, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)'})} />
    </>
  );
};
const Linear: React.FC<{t: number}> = ({t}) => {
  // deliberately stiff: stepped at 8 fps, no easing, no glow
  const ts = Math.floor(t * 8) / 8;
  const text = 'Objects moving\non a screen.';
  const shown = Math.floor(Math.max(0, ts - 0.1) * 22);
  const u = (Math.max(0, ts - 0.4) % 1.6) / 1.6;
  const x = lerp(110, 850, clamp01(u / 0.6));
  return (
    <div style={{filter: 'grayscale(1)'}}>
      <div style={abs(60, 262, {fontFamily: MONO, fontSize: 24, letterSpacing: 5, color: K.grey})}>WHILE OTHERS JUST LOOK LIKE</div>
      <div style={abs(60, 340, {fontFamily: SANS, fontWeight: 900, fontSize: 140, lineHeight: 0.98, letterSpacing: -6, color: '#5E5B70', whiteSpace: 'pre'})}>
        {text.slice(0, shown)}
        <span style={{color: K.grey, opacity: Math.floor(t * 3) % 2}}>▌</span>
      </div>
      <div style={abs(x, 1140, {width: 120, height: 120, background: '#4A4858'})} />
      <div style={abs(60, 1262, {width: 960, height: 2, background: '#3A3846'})} />
      <div style={abs(60, 1290, {fontFamily: MONO, fontSize: 22, letterSpacing: 3, color: K.grey})}>LINEAR · 8 FPS · NO EASING</div>
    </div>
  );
};
const Diff: React.FC<{t: number}> = ({t}) => {
  const burst = ease(t, 0.35, 1.2, EXPO);
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, opacity: (1 - burst * 0.6) * (t > 0.35 ? 1 : 0)}}>
        {Array.from({length: 36}, (_, i) => {
          const a = (i / 36) * Math.PI * 2;
          const r0 = lerp(80, 500, burst) + random(`r${i}`) * 80;
          const r1 = r0 + 200 + random(`l${i}`) * 400 * burst;
          return <line key={i} x1={540 + Math.cos(a) * r0} y1={900 + Math.sin(a) * r0} x2={540 + Math.cos(a) * r1} y2={900 + Math.sin(a) * r1} stroke={i % 2 ? K.pink : K.orange} strokeWidth={3} strokeLinecap="round" opacity={0.5} />;
        })}
      </svg>
      <div style={abs(0, 600, {width: 1080, display: 'flex', justifyContent: 'center'})}>
        <Tag t={t} at={0.05} c={K.ink}>
          THE DIFFERENCE IS
        </Tag>
      </div>
      <div style={abs(0, 690, {width: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${lerp(1.25, 1, ease(t, 0.35, 0.9, EXPO))})`})}>
        <Chars t={t} at={0.35} text="Animation" size={196} stagger={0.03} />
        <Chars t={t} at={0.55} text="principles." size={196} grad stagger={0.03} />
      </div>
    </>
  );
};
const Thirteen: React.FC<{t: number}> = ({t}) => {
  const cnt = Math.min(13, Math.max(1, Math.floor(ease(t, 0.15, 1.3, Easing.out(Easing.cubic)) * 13)));
  const flip = (t * 13) % 1;
  return (
    <>
      <div style={abs(60, 262)}>
        <Tag t={t}>EVERY MOTION DESIGNER SHOULD UNDERSTAND</Tag>
      </div>
      {/* ring of 13 nodes */}
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <circle cx={540} cy={700} r={330} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={2} />
        {Array.from({length: 13}, (_, i) => {
          const a = -Math.PI / 2 + (i / 13) * Math.PI * 2 + t * 0.25;
          const on = i < cnt;
          return <circle key={i} cx={540 + Math.cos(a) * 330} cy={700 + Math.sin(a) * 330} r={on ? 14 : 8} fill={on ? (i % 2 ? K.pink : K.orange) : 'rgba(255,255,255,0.2)'} style={{filter: on ? `drop-shadow(0 0 10px ${K.pink})` : undefined}} />;
        })}
      </svg>
      <div style={abs(0, 470, {width: 1080, textAlign: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 400, lineHeight: 1, letterSpacing: -24, backgroundImage: GRAD, WebkitBackgroundClip: 'text', color: 'transparent', transform: `perspective(900px) rotateX(${t < 1.3 ? (1 - flip) * 25 : 0}deg)`, filter: 'drop-shadow(0 0 40px rgba(255,46,136,0.5))'})}>{String(cnt).padStart(2, '0')}</div>
      <div style={abs(0, 905, {width: 1080, display: 'flex', justifyContent: 'center'})}>
        <Chars t={t} at={0.5} text="principles" size={64} weight={700} track={6} />
      </div>
      {/* names marquee */}
      <div style={abs(0, 1110, {width: 1080, height: 300, overflow: 'hidden', maskImage: 'linear-gradient(90deg, transparent, black 15%, black 85%, transparent)', WebkitMaskImage: 'linear-gradient(90deg, transparent, black 15%, black 85%, transparent)'})}>
        {[0, 1, 2].map((row) => (
          <div key={row} style={abs(-((t * (180 + row * 70) + row * 400) % 1800), row * 96, {display: 'flex', gap: 40, whiteSpace: 'nowrap', fontFamily: SANS, fontWeight: 800, fontSize: 60, letterSpacing: -2, color: row === 1 ? 'transparent' : 'rgba(255,255,255,0.85)', WebkitTextStroke: row === 1 ? '1.5px rgba(255,255,255,0.5)' : undefined, opacity: ease(t, 0.6 + row * 0.15, 1.1 + row * 0.15)})}>
            {[...PRINCIPLES, ...PRINCIPLES, ...PRINCIPLES].map((p, i) => (
              <span key={i}>
                {p.title}
                <span style={{color: K.pink, marginLeft: 40}}>✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </>
  );
};
const Outro: React.FC<{t: number}> = ({t}) => {
  const hopT = Math.max(0, t - 0.9) / 0.2;
  const i = Math.min(12, Math.floor(hopT));
  const f = Math.min(1, hopT - i);
  const dot = (j: number): [number, number] => [100 + j * 73, 1180];
  const [x0] = dot(i);
  const [x1] = dot(Math.min(12, i + 1));
  const bx = lerp(x0, x1, inOut(f));
  const by = 1180 - Math.sin(Math.PI * f) * 90;
  const fin = t > 0.9 + 12 * 0.2;
  const burst = ease(t, 0.9 + 12 * 0.2, 0.9 + 12 * 0.2 + 1, EXPO);
  return (
    <>
      <div style={abs(60, 262)}>
        <Tag t={t}>NOW IT'S YOUR TURN</Tag>
      </div>
      <div style={abs(56, 330)}>
        <Chars t={t} at={0.1} text={'Put these\nprinciples'} size={150} />
      </div>
      <div style={abs(56, 650)}>
        <Chars t={t} at={0.5} text={'into motion.'} size={150} grad float stagger={0.035} />
      </div>
      {Array.from({length: 13}, (_, j) => {
        const [x, y] = dot(j);
        const lit = hopT >= j;
        return <div key={j} style={abs(x - 10, y + 40, {width: 20, height: 20, borderRadius: 10, background: lit ? GRAD : 'rgba(255,255,255,0.15)', boxShadow: lit ? `0 0 18px ${K.pink}` : undefined})} />;
      })}
      {t > 0.9 ? <Orb x={bx} y={by} r={34} /> : null}
      {fin
        ? Array.from({length: 28}, (_, j) => {
            const a = random(`a${j}`) * Math.PI * 2;
            const d = burst * (120 + random(`d${j}`) * 260);
            return <div key={j} style={abs(dot(12)[0] + Math.cos(a) * d - 5, 1180 + Math.sin(a) * d - 5, {width: 10, height: 10, borderRadius: 5, background: j % 2 ? K.pink : K.orange, opacity: 1 - burst, boxShadow: `0 0 12px ${K.pink}`})} />;
          })
        : null}
    </>
  );
};
const INTRO: Record<string, React.FC<{t: number}>> = {smooth: Smooth, linear: Linear, diff: Diff, thirteen: Thirteen, outro: Outro};

const SceneBody: React.FC<{sc: Scene; t: number}> = ({sc, t}) => {
  const C = INTRO[sc.id];
  // slow camera push across every scene
  const push = lerp(1, 1.035, clamp01(t / sc.dur));
  return <div style={{position: 'absolute', inset: 0, transform: `scale(${push})`}}>{C ? <C t={t} /> : <Principle sc={sc} t={t} />}</div>;
};

// ============================================================================
export const Main: React.FC = () => {
  const ok = useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (!ok) return <AbsoluteFill style={{background: K.paper}} />;
  const idx = Math.max(0, TL.scenes.findIndex((s) => t >= s.start && t < s.start + s.dur));
  const sc = TL.scenes[idx] ?? TL.scenes[TL.scenes.length - 1];
  const lt = t - sc.start;
  const X = 0.42; // zoom-through transition length
  const prev = idx > 0 && lt < X ? TL.scenes[idx - 1] : null;
  const k = ease(lt, 0, X, Easing.inOut(Easing.cubic));
  const [ha, hb] = hueOf(sc.id);
  const [pa, pb] = prev ? hueOf(prev.id) : [ha, hb];
  // light streak across each cut
  const sk = prev ? lt / X : -1;
  return (
    <AbsoluteFill style={{background: K.paper, overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, opacity: prev ? k : 1}}>
        <Atmos t={t} a={ha} b={hb} />
      </div>
      {prev ? (
        <div style={{position: 'absolute', inset: 0, opacity: 1 - k}}>
          <Atmos t={t} a={pa} b={pb} />
        </div>
      ) : null}
      {prev ? (
        <div style={{position: 'absolute', inset: 0, opacity: 1 - k, transform: `scale(${lerp(1, 1.35, k)})`, filter: `blur(${k * 22}px)`}}>
          <SceneBody sc={prev} t={lt + prev.dur} />
        </div>
      ) : null}
      <div style={{position: 'absolute', inset: 0, opacity: prev ? k : 1, transform: prev ? `scale(${lerp(0.86, 1, k)})` : undefined, filter: prev && k < 0.98 ? `blur(${(1 - k) * 18}px)` : undefined}}>
        <SceneBody sc={sc} t={lt} />
      </div>
      <Captions sc={sc} t={t} />
      {sk > 0 && sk < 1 ? (
        <div style={abs(-600 + sk * 2300, -200, {width: 260, height: 2400, transform: 'rotate(18deg)', background: 'linear-gradient(90deg, transparent, rgba(255,200,230,0.0), rgba(255,240,250,0.55), rgba(255,200,230,0.0), transparent)', mixBlendMode: 'screen', filter: 'blur(8px)'})} />
      ) : null}
      <Vignette />
      <Grain f={frame} />
      <Audio src={staticFile('audio/track.wav')} />
    </AbsoluteFill>
  );
};
