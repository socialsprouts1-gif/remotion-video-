import React from 'react';
import {AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame} from 'remotion';
import {abs, clamp01, ease, FPS, inOut, K, lerp, loop, MONO, outBack, SANS, Scene, TL, useFonts} from './kit';
import {DEMOS, STAGE} from './scenes/Demos';

export {FPS};
export const DURATION = Math.round(TL.total * FPS);
const PRINCIPLES = TL.scenes.filter((s) => s.id.startsWith('p'));
const DARK = new Set(['diff', 'outro']);

// ---------------- type that slams in word by word ----------------
const Slam: React.FC<{t: number; at: number; text: string; size: number; color?: string; weight?: number; gap?: number; stagger?: number; style?: React.CSSProperties}> = ({t, at, text, size, color = K.ink, weight = 900, stagger = 0.06, style}) => (
  <div style={{display: 'flex', flexWrap: 'wrap', columnGap: size * 0.24, fontFamily: SANS, fontWeight: weight, fontSize: size, lineHeight: 0.98, letterSpacing: -size * 0.045, color, ...style}}>
    {text.split(' ').map((w, i) => {
      const k = ease(t, at + i * stagger, at + i * stagger + 0.32, Easing.out(Easing.exp));
      return (
        <span key={i} style={{display: 'inline-block', overflow: 'hidden', paddingBottom: size * 0.08}}>
          <span style={{display: 'inline-block', transform: `translateY(${(1 - k) * 105}%)`}}>{w}</span>
        </span>
      );
    })}
  </div>
);

// ---------------- captions ----------------
const Captions: React.FC<{sc: Scene; t: number; dark: boolean}> = ({sc, t, dark}) => {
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
    <div style={abs(60, 1450, {width: 960, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: 14})}>
      {ch.map((w, i) => {
        const on = t >= w.t0 - 0.03;
        return (
          <span key={i} style={{fontFamily: SANS, fontWeight: 800, fontSize: 54, letterSpacing: -1, lineHeight: 1.15, color: w.hl ? K.orange : dark ? K.paper : K.ink, opacity: on ? 1 : 0.18}}>
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

// ---------------- graph editor panel ----------------
const Graph: React.FC<{id: string; u: number; t: number}> = ({id, u, t}) => {
  const d = DEMOS[id];
  const W = 960;
  const H = 170;
  const lo = -0.25;
  const hi = 1.15;
  const Y = (v: number) => H - 26 - ((v - lo) / (hi - lo)) * (H - 46);
  const X = (x: number) => 20 + x * (W - 40);
  const reveal = ease(t, 0.25, 0.9);
  return (
    <div style={abs(60, 1230, {width: W, height: H, background: K.paper2, border: `3px solid ${K.ink}`, boxSizing: 'border-box', overflow: 'hidden'})}>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        {[0, 0.25, 0.5, 0.75, 1].map((g) => (
          <line key={g} x1={X(g)} x2={X(g)} y1={0} y2={H} stroke={K.line} strokeWidth={1.5} />
        ))}
        <line x1={0} x2={W} y1={Y(0)} y2={Y(0)} stroke={K.line} strokeWidth={1.5} />
        <line x1={0} x2={W} y1={Y(1)} y2={Y(1)} stroke={K.line} strokeWidth={1.5} />
        {d.curves.map((c, ci) => {
          const n = 120;
          const pts = Array.from({length: Math.floor(n * reveal) + 1}, (_, i) => `${i ? 'L' : 'M'}${X(i / n)} ${Y(c.f(i / n))}`).join(' ');
          return <path key={ci} d={pts} fill="none" stroke={c.c} strokeWidth={4} strokeLinejoin="round" />;
        })}
        <line x1={X(u)} x2={X(u)} y1={0} y2={H} stroke={K.ink} strokeWidth={2} />
        {d.curves.map((c, ci) => (
          <circle key={ci} cx={X(u)} cy={Y(c.f(u))} r={8} fill={c.c} stroke={K.paper2} strokeWidth={3} />
        ))}
      </svg>
      <div style={abs(14, 8, {fontFamily: MONO, fontSize: 17, letterSpacing: 2, color: K.grey})}>GRAPH · VALUE / TIME</div>
      <div style={abs(0, 8, {right: 14, left: 'auto', display: 'flex', gap: 18, fontFamily: MONO, fontSize: 17, letterSpacing: 1})}>
        {d.curves.map((c) => (
          <span key={c.label} style={{color: c.c}}>■ {c.label}</span>
        ))}
      </div>
    </div>
  );
};

// ---------------- principle scene ----------------
const Principle: React.FC<{sc: Scene; t: number}> = ({sc, t}) => {
  const idx = PRINCIPLES.findIndex((p) => p.id === sc.id);
  const d = DEMOS[sc.id];
  const u = loop(t, d.period, 0.35);
  const n = String(idx + 1).padStart(2, '0');
  const stageK = ease(t, 0.05, 0.4, Easing.out(Easing.exp));
  return (
    <>
      <div style={abs(60, 262, {width: 960, display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 24, letterSpacing: 3, color: K.ink})}>
        <span>PRINCIPLE</span>
        <span>
          <span style={{color: K.orange}}>{n}</span> / 13
        </span>
      </div>
      <div style={abs(60, 304, {width: 960, display: 'flex', gap: 6})}>
        {PRINCIPLES.map((p, i) => (
          <div key={p.id} style={{flex: 1, height: 8, background: i < idx ? K.ink : i === idx ? K.orange : K.line, transform: i === idx ? `scaleY(${lerp(0.3, 1, outBack(clamp01(t / 0.35)))})` : undefined}} />
        ))}
      </div>
      <div style={abs(52, 350, {width: 980, height: 240, display: 'flex', alignItems: 'flex-end'})}>
        <Slam t={t} at={0.02} text={sc.title} size={sc.title.length > 18 ? 92 : 108} />
      </div>
      <div style={abs(60, 610, {width: STAGE.W, height: STAGE.H, background: K.paper2, border: `3px solid ${K.ink}`, boxSizing: 'border-box', overflow: 'hidden', clipPath: `inset(0 0 ${(1 - stageK) * 100}% 0)`})}>
        <div style={{position: 'absolute', inset: 0, backgroundImage: `linear-gradient(${K.line}88 1px, transparent 1px), linear-gradient(90deg, ${K.line}88 1px, transparent 1px)`, backgroundSize: '40px 40px'}} />
        <div style={{position: 'absolute', left: -3, top: -3}}>
          <d.Stage u={u} t={t} />
        </div>
      </div>
      <Graph id={sc.id} u={u} t={t} />
    </>
  );
};

// ---------------- intro / outro scenes ----------------
const Smooth: React.FC<{t: number}> = ({t}) => {
  const u = (Math.max(0, t - 0.6) % 2.2) / 2.2;
  const k = inOut(clamp01(u / 0.8));
  const x = lerp(150, 930, k);
  const y = 1270 - Math.sin(Math.PI * k) * 330;
  return (
    <>
      <div style={abs(60, 262, {fontFamily: MONO, fontSize: 24, letterSpacing: 3, color: K.grey})}>EVER WONDERED WHY SOME ANIMATIONS FEEL</div>
      <div style={abs(52, 330, {width: 980})}>
        <Slam t={t} at={0.15} text="Smooth" size={230} color={K.orange} />
        <Slam t={t} at={0.45} text="& professional?" size={124} />
      </div>
      {[0.05, 0.1, 0.15, 0.2].map((d, i) => {
        const kk = inOut(clamp01((u - d) / 0.8));
        return <div key={i} style={abs(lerp(150, 930, kk) - 60, 1270 - Math.sin(Math.PI * kk) * 330 - 60, {width: 120, height: 120, borderRadius: 60, background: K.orange, opacity: 0.14 - i * 0.03})} />;
      })}
      <div style={abs(x - 60, y - 60, {width: 120, height: 120, borderRadius: 60, background: K.orange})} />
      <div style={abs(60, 1330, {width: 960, height: 3, background: K.ink})} />
    </>
  );
};
const Linear: React.FC<{t: number}> = ({t}) => {
  const u = (Math.max(0, t - 0.4) % 1.6) / 1.6;
  const x = lerp(120, 840, clamp01(u / 0.6));
  return (
    <>
      <div style={abs(60, 262, {fontFamily: MONO, fontSize: 24, letterSpacing: 3, color: K.grey})}>WHILE OTHERS JUST LOOK LIKE</div>
      <div style={abs(52, 330, {width: 980})}>
        <Slam t={t} at={0.1} text="Objects moving on a screen." size={150} color={K.grey} />
      </div>
      <div style={abs(x, 1150, {width: 120, height: 120, background: K.grey})} />
      <div style={abs(60, 1270, {width: 960, height: 3, background: K.grey})} />
      <div style={abs(60, 1300, {fontFamily: MONO, fontSize: 22, letterSpacing: 2, color: K.grey})}>LINEAR · NO EASING · NO LIFE</div>
    </>
  );
};
const Diff: React.FC<{t: number}> = ({t}) => (
  <>
    <div style={abs(60, 560, {fontFamily: MONO, fontSize: 30, letterSpacing: 4, color: K.grey, opacity: ease(t, 0.1, 0.3)})}>THE DIFFERENCE IS</div>
    <div style={abs(52, 620, {width: 980})}>
      <Slam t={t} at={0.45} text="Animation" size={190} color={K.paper} />
      <Slam t={t} at={0.6} text="principles." size={190} color={K.orange} />
    </div>
  </>
);
const Thirteen: React.FC<{t: number}> = ({t}) => {
  const n = Math.min(13, Math.max(1, Math.floor(ease(t, 0.15, 1.3, Easing.out(Easing.cubic)) * 13)));
  return (
    <>
      <div style={abs(60, 262, {fontFamily: MONO, fontSize: 24, letterSpacing: 3, color: K.grey})}>EVERY MOTION DESIGNER SHOULD UNDERSTAND</div>
      <div style={abs(40, 270, {fontFamily: SANS, fontWeight: 900, fontSize: 420, letterSpacing: -24, color: K.orange, lineHeight: 1})}>{String(n).padStart(2, '0')}</div>
      <div style={abs(620, 380, {width: 420})}>
        <Slam t={t} at={0.3} text="principles" size={72} />
      </div>
      <div style={abs(60, 760, {width: 960, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 24px'})}>
        {PRINCIPLES.map((p, i) => {
          const k = ease(t, 0.5 + i * 0.12, 0.75 + i * 0.12, Easing.out(Easing.exp));
          return (
            <div key={p.id} style={{display: 'flex', gap: 14, alignItems: 'baseline', borderTop: `2px solid ${K.ink}`, paddingTop: 8, opacity: k, transform: `translateX(${(1 - k) * 40}px)`}}>
              <span style={{fontFamily: MONO, fontSize: 22, color: K.orange}}>{String(i + 1).padStart(2, '0')}</span>
              <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: -0.5, color: K.ink, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{p.title}</span>
            </div>
          );
        })}
      </div>
    </>
  );
};
const Outro: React.FC<{t: number}> = ({t}) => {
  // a ball hops across the 13 tiles on arcs
  const hopT = Math.max(0, t - 0.8) / 0.22;
  const i = Math.min(12, Math.floor(hopT));
  const f = Math.min(1, hopT - i);
  const tile = (j: number): [number, number] => [60 + (j % 5) * 192 + 86, 1010 + Math.floor(j / 5) * 112];
  const [x0, y0] = tile(i);
  const [x1, y1] = tile(Math.min(12, i + 1));
  const bx = lerp(x0, x1, inOut(f));
  const by = lerp(y0, y1, f) - Math.sin(Math.PI * f) * 80 - 40;
  return (
    <>
      <div style={abs(60, 262, {fontFamily: MONO, fontSize: 24, letterSpacing: 3, color: K.grey})}>NOW IT'S YOUR TURN</div>
      <div style={abs(52, 330, {width: 980})}>
        <Slam t={t} at={0.15} text="Put these principles" size={128} color={K.paper} />
        <Slam t={t} at={0.55} text="into motion." size={150} color={K.orange} />
      </div>
      {PRINCIPLES.map((p, j) => {
        const [x, y] = tile(j);
        const lit = hopT >= j;
        return (
          <div key={p.id} style={abs(x - 86, y - 40, {width: 172, height: 80, border: `2px solid ${lit ? K.orange : '#444'}`, background: lit ? 'rgba(255,74,28,0.12)' : 'transparent', fontFamily: MONO, fontSize: 26, color: lit ? K.orange : '#666', display: 'flex', alignItems: 'center', justifyContent: 'center'})}>
            {String(j + 1).padStart(2, '0')}
          </div>
        );
      })}
      {t > 0.8 ? <div style={abs(bx - 24, by - 24, {width: 48, height: 48, borderRadius: 24, background: K.orange})} /> : null}
    </>
  );
};
const INTRO: Record<string, React.FC<{t: number}>> = {smooth: Smooth, linear: Linear, diff: Diff, thirteen: Thirteen, outro: Outro};

// ---------------- main ----------------
export const Main: React.FC = () => {
  const ok = useFonts();
  const t = useCurrentFrame() / FPS;
  if (!ok) return <AbsoluteFill style={{background: K.paper}} />;
  const idx = Math.max(0, TL.scenes.findIndex((s) => t >= s.start && t < s.start + s.dur));
  const sc = TL.scenes[idx] ?? TL.scenes[TL.scenes.length - 1];
  const lt = t - sc.start;
  const dark = DARK.has(sc.id);
  const C = INTRO[sc.id];
  // slab wipe: a skewed orange bar sweeps over every cut
  const near = TL.scenes.map((s) => s.start).filter((s) => s > 0).find((s) => Math.abs(t - s) < 0.2);
  const wk = near !== undefined ? (t - (near - 0.2)) / 0.4 : -1;
  return (
    <AbsoluteFill style={{background: dark ? K.ink : K.paper, overflow: 'hidden'}}>
      {C ? <C t={lt} /> : <Principle sc={sc} t={lt} />}
      <Captions sc={sc} t={t} dark={dark} />
      {wk > 0 && wk < 1 ? (
        <div style={abs(-200, lerp(-2400, 2200, Easing.inOut(Easing.quad)(wk)), {width: 1480, height: 2200, background: K.orange, transform: 'skewY(-12deg)'})} />
      ) : null}
      <Audio src={staticFile('audio/track.wav')} />
    </AbsoluteFill>
  );
};
