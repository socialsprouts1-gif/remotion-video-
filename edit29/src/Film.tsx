import React from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Img, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {ease, lerp, pt, rand} from './anim';
import edit from './edit.json';

// "Claude Code free mein — 3 tareeke". Hinglish AI-tools reel.
// Camera moves on the take, type set behind him on three beats (real cut-out), real product logos
// (Claude Code, Claude, OpenCode, DeepSeek) + Fluent 3D icons, one full-screen cutaway (9 setups test).
const FPS = 30;
const SPEECH = edit.speech;
const WORDS = edit.words as {w: string; s: number; e: number; i: number}[];
const W = (i: number) => WORDS[i].s;

const INK = '#0C0B0A';
const PAPER = '#F5F1EA';
const ORANGE = '#D97757';
const ORANGE_L = '#F0A47E';
const BLUE = '#4D6BFE';
const GREEN = '#35D07F';
const RED = '#EF4444';
const SANS = 'InterV, "Liberation Sans", sans-serif';
const ANTON = 'Anton, Impact, sans-serif';
const MONO = 'JB, "DejaVu Sans Mono", monospace';

let loaded = false;
const loadFonts = () => {
  if (loaded || typeof document === 'undefined') return;
  loaded = true;
  const h = delayRender('fonts');
  const fs = [
    new FontFace('InterV', `url(${staticFile('fonts/inter-var.woff2')}) format('woff2')`, {weight: '100 900'}),
    new FontFace('Anton', `url(${staticFile('fonts/anton.woff2')}) format('woff2')`),
    new FontFace('JB', `url(${staticFile('fonts/jbmono-700.woff2')}) format('woff2')`, {weight: '700'}),
    new FontFace('JB', `url(${staticFile('fonts/jbmono-500.woff2')}) format('woff2')`, {weight: '500'}),
  ];
  fs.forEach((f) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(f));
  Promise.all(fs.map((f) => f.load())).then(() => continueRender(h)).catch(() => continueRender(h));
};
loadFonts();

const m1 = (v: number) => Math.min(1, Math.max(0, v));
const decay = (t: number, at: number, d = 0.35) => (t < at ? 0 : Math.exp(-(t - at) / d));

// ------------------------------------------------------------------ camera
const SHOTS: [number, number, number][] = [
  [0, 500, 1110], [3.67, 445, 1075], [8.13, 530, 1025], [12.7, 570, 1050], [17.8, 520, 1075], [26.3, 560, 1000],
  [31.13, 500, 1130], [34.77, 570, 1110], [37.73, 530, 1050], [41.47, 500, 975], [44.1, 530, 950], [46.77, 500, 1000],
];
const ZOOM = [1.0, 1.1, 1.0, 1.08, 1.0, 1.1, 1.0, 1.08, 1.12, 1.0, 1.1, 1.0];
const shotAt = (t: number) => {
  let k = 0;
  for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i][0] - 0.02) k = i;
  return k;
};
const INSERTS: [number, number][] = [[W(35) - 0.1, 12.7], [SPEECH - 0.05, 99]];
const inInsert = (t: number) => INSERTS.some(([a, b]) => t >= a && t < b);
const PUNCH = [W(10), W(24), W(47), W(64), W(78), W(92), W(105), W(117), W(122), W(141), W(157), W(169)];
const SLAMS = [W(60), W(105)];
const FG: [number, number][] = [[0, 110], [478, 534], [868, 934]];

type Geo = {left: number; top: number; w: number; h: number; tf: string; blur: number};
const camera = (t: number): Geo => {
  const k = shotAt(t);
  const [t0, fx, fy] = SHOTS[k];
  let z = ZOOM[k] * (1 + 0.025 * m1((t - t0) / 4));
  z *= 1 + PUNCH.reduce((s, at) => s + 0.045 * decay(t, at - 0.04, 0.3) * m1((t - at + 0.04) / 0.06), 0);
  let blur = 0;
  INSERTS.forEach(([a, b]) => {
    const o = pt(t, a - 0.3, a, ease.in);
    const i = 1 - pt(t, b, b + 0.45, ease.out);
    if (t >= a - 0.3 && t < a) {
      z *= 1 + 0.35 * o;
      blur = Math.max(blur, 14 * o);
    }
    if (t >= b && t < b + 0.45) {
      z *= 1 + 0.18 * i;
      blur = Math.max(blur, 12 * i);
    }
  });
  const open = 1 - pt(t, 0, 0.6, ease.out);
  z *= 1 + 0.28 * open;
  blur = Math.max(blur, 10 * open);
  const vw = 1080 * z, vh = 1920 * z;
  const left = Math.min(0, Math.max(1080 - vw, 540 - fx * z));
  const top = Math.min(0, Math.max(1920 - vh, 1000 - fy * z));
  const sh = SLAMS.reduce((s, at) => s + decay(t, at, 0.18) * (t >= at ? 1 : 0), 0);
  return {left: left + Math.sin(t * 83) * 14 * sh, top: top + Math.cos(t * 71) * 10 * sh, w: vw, h: vh, tf: `rotate(${Math.sin(t * 60) * 0.6 * sh}deg)`, blur};
};

const Footage: React.FC<{t: number}> = ({t}) => {
  const g = camera(t);
  return (
    <AbsoluteFill style={{overflow: 'hidden', transform: g.tf}}>
      <OffthreadVideo muted src={staticFile('clips/main.mp4')} style={{position: 'absolute', left: g.left, top: g.top, width: g.w, height: g.h, filter: `contrast(1.08) saturate(1.02) brightness(0.96) blur(${g.blur}px)`}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,7,6,0.55) 0%, rgba(8,7,6,0.25) 26%, transparent 42%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(0deg, rgba(8,7,6,0.55) 0%, transparent 26%)'}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 65% at 50% 55%, transparent 55%, rgba(0,0,0,0.38) 100%)'}} />
    </AbsoluteFill>
  );
};
const Cutout: React.FC<{t: number; frame: number}> = ({t, frame}) => {
  if (!FG.some(([a, b]) => frame >= a && frame < b)) return null;
  const g = camera(t);
  return (
    <AbsoluteFill style={{overflow: 'hidden', transform: g.tf}}>
      <Img src={staticFile(`clips/fg/f${String(frame).padStart(4, '0')}.webp`)} style={{position: 'absolute', left: g.left, top: g.top, width: g.w, height: g.h, filter: `contrast(1.08) saturate(1.02) brightness(0.96) blur(${g.blur}px)`}} />
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ pieces
const Ico: React.FC<{n: string; s: number; style?: React.CSSProperties}> = ({n, s, style}) => (
  <Img src={staticFile(`icons/${n}.png`)} style={{width: s, height: s, objectFit: 'contain', ...style}} />
);
const Logo: React.FC<{n: string; h: number; white?: boolean; style?: React.CSSProperties}> = ({n, h, white, style}) => (
  <Img src={staticFile(`logos/${n}.svg`)} style={{height: h, width: 'auto', filter: white ? 'invert(1) brightness(2)' : undefined, ...style}} />
);
const Pop: React.FC<{t: number; at: number; out?: number; n: string; s: number; x: number; y: number; rot?: number; spin?: boolean}> = ({t, at, out = 99, n, s, x, y, rot = 0, spin}) => {
  if (t < at || t > out + 0.05) return null;
  const p = pt(t, at, at + 0.55, ease.out);
  const over = Math.sin(m1((t - at) / 0.5) * Math.PI) * 0.18;
  const o = pt(t, out - 0.3, out, ease.in);
  const fl = Math.sin((t - at) * 2.2 + x) * 8;
  return (
    <div style={{position: 'absolute', left: x - s / 2, top: y - s / 2, width: s, height: s, opacity: m1(p * 2) * (1 - o),
      transform: `translateY(${(1 - p) * 60 + fl}px) scale(${(0.3 + 0.7 * p + over) * (1 - 0.4 * o)}) rotate(${rot + (1 - p) * -25 + (spin ? (t - at) * 50 : Math.sin((t - at) * 1.7) * 4)}deg)`,
      filter: `drop-shadow(0 ${s * 0.12}px ${s * 0.12}px rgba(0,0,0,0.4))`}}>
      <Ico n={n} s={s} />
    </div>
  );
};
const enter = (t: number, a: number, b: number, dy = 30): React.CSSProperties => {
  const i = pt(t, a, a + 0.5);
  const o = pt(t, b - 0.3, b, ease.in);
  return {opacity: m1(i * 1.4) * (1 - o), transform: `translateY(${(1 - i) * dy - o * 16}px)`, filter: `blur(${(1 - i) * 8 + o * 6}px)`};
};
const glass: React.CSSProperties = {background: 'rgba(16,14,12,0.66)', backdropFilter: 'blur(20px) saturate(1.3)', WebkitBackdropFilter: 'blur(20px) saturate(1.3)', boxShadow: '0 24px 60px rgba(0,0,0,0.4), inset 0 0 0 1.5px rgba(255,255,255,0.12)'};
const Rise: React.FC<{t: number; at: number; text: string; style: React.CSSProperties; stagger?: number}> = ({t, at, text, style, stagger = 0.045}) => (
  <div style={{display: 'flex', overflow: 'hidden', ...style}}>
    {text.split('').map((c, i) => {
      const p = pt(t, at + i * stagger, at + i * stagger + 0.5, ease.out);
      return <span key={i} style={{display: 'inline-block', transform: `translateY(${(1 - p) * 105}%)`, whiteSpace: 'pre'}}>{c}</span>;
    })}
  </div>
);
const Tile: React.FC<{logo: string; s: number; white?: boolean; bg?: string}> = ({logo, s, white, bg = PAPER}) => (
  <div style={{width: s, height: s, borderRadius: s * 0.26, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 24px 50px rgba(0,0,0,0.4), inset 0 -6px 0 rgba(0,0,0,0.08)'}}>
    <Logo n={logo} h={s * 0.6} white={white} style={{maxWidth: s * 0.74, objectFit: 'contain'}} />
  </div>
);
const Num: React.FC<{t: number; at: number; n: string; color?: string}> = ({t, at, n, color = ORANGE}) => {
  const p = pt(t, at, at + 0.5);
  return <div style={{fontFamily: ANTON, fontSize: 150, lineHeight: 0.9, color, opacity: p, transform: `translateX(${(1 - p) * -40}px)`, textShadow: '0 10px 40px rgba(0,0,0,0.4)'}}>{n}</div>;
};
const Chip: React.FC<{t: number; at: number; icon?: string; children: React.ReactNode; color?: string}> = ({t, at, icon, children, color}) => {
  const p = pt(t, at, at + 0.45);
  return (
    <div style={{display: 'inline-flex', alignItems: 'center', gap: 12, padding: icon ? '10px 24px 10px 12px' : '12px 24px', borderRadius: 999, ...glass, background: color ?? glass.background, opacity: m1(p * 2), transform: `translateY(${(1 - p) * 24}px) scale(${lerp(0.8, 1, p)})`}}>
      {icon && <Ico n={icon} s={48} />}
      <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 32, color: 'white'}}>{children}</span>
    </div>
  );
};

// ------------------------------------------------------------------ A: hook
const HookBack: React.FC<{t: number}> = ({t}) => {
  const a = W(10) - 0.1, b = 3.7;
  if (t < a || t > b + 0.05) return null;
  const o = pt(t, b - 0.3, b, ease.in);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', opacity: 1 - o, transform: `scale(${1 + 0.05 * pt(t, a, b, (x) => x)})`}}>
      <Rise t={t} at={a} text="FREE" stagger={0.06} style={{fontFamily: ANTON, fontSize: 380, lineHeight: 1.05, color: ORANGE, textShadow: '0 20px 60px rgba(0,0,0,0.35)'}} />
    </div>
  );
};
const HookFront: React.FC<{t: number}> = ({t}) => {
  const b = 3.7;
  if (t > b + 0.05) return null;
  const strike = pt(t, W(10) - 0.05, W(10) + 0.3, ease.inOut);
  const months = Math.min(12, Math.floor(m1((t - W(4)) / 1.2) * 12));
  return (
    <>
      <div style={{position: 'absolute', left: 0, right: 0, top: 150, display: 'flex', justifyContent: 'center', ...enter(t, 0.15, b)}}>
        <div style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 26, padding: '24px 36px 24px 24px', borderRadius: 40, ...glass}}>
          <Tile logo="claudecode-color" s={130} bg={INK} />
          <div>
            <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 28, color: 'rgba(255,255,255,0.6)', letterSpacing: '0.08em'}}>CLAUDE CODE · SUBSCRIPTION</div>
            <div style={{display: 'flex', alignItems: 'baseline', gap: 12}}>
              <span style={{fontFamily: ANTON, fontSize: 104, color: 'white', lineHeight: 1}}>$20</span>
              <span style={{fontFamily: SANS, fontWeight: 600, fontSize: 36, color: 'rgba(255,255,255,0.7)'}}>/ month</span>
            </div>
            <div style={{display: 'flex', gap: 6, marginTop: 8}}>
              {Array.from({length: 12}, (_, i) => <div key={i} style={{width: 24, height: 10, borderRadius: 3, background: i < months ? ORANGE : 'rgba(255,255,255,0.15)'}} />)}
            </div>
          </div>
          <div style={{position: 'absolute', left: 20, right: 20, top: '52%', height: 8, borderRadius: 4, background: RED, transform: `scaleX(${strike}) rotate(-4deg)`, transformOrigin: 'left', boxShadow: '0 4px 16px rgba(239,68,68,0.6)'}} />
        </div>
      </div>
      <Pop t={t} at={W(6) - 0.1} out={b} n="money_wings" s={130} x={730} y={400} rot={10} />
    </>
  );
};

// ------------------------------------------------------------------ B: car body + engine
const ENGINES = [
  {n: 'claude-color', c: 'Claude'},
  {n: 'deepseek-color', c: 'DeepSeek'},
  {n: 'opencode', c: 'Free models', white: true},
  {n: 'claude-color', c: 'Claude'},
];
const Car: React.FC<{t: number}> = ({t}) => {
  const a = W(14), b = W(35) - 0.1;
  if (t < a - 0.05 || t > b + 0.05) return null;
  const car = pt(t, W(18) - 0.15, W(18) + 0.5);
  const eng = pt(t, W(24) - 0.15, W(24) + 0.5);
  const swap = Math.max(0, t - W(32) + 0.1);
  const ei = Math.min(ENGINES.length - 1, Math.floor(swap / 0.42) % ENGINES.length);
  const sp = swap > 0 ? pt((swap % 0.42) / 0.42, 0, 0.5) : 1;
  const e = ENGINES[t >= W(32) - 0.1 ? ei : 0];
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 120, height: 600, ...enter(t, a, b)}}>
      {/* body */}
      <div style={{position: 'absolute', left: 60, top: 40, width: 470, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: m1(car * 2), transform: `translateX(${(1 - car) * -200}px)`}}>
        <div style={{transform: `translateY(${Math.sin(t * 8) * 2}px)`, filter: 'drop-shadow(0 30px 30px rgba(0,0,0,0.5))'}}><Ico n="racing_car" s={330} /></div>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: -10, padding: '10px 22px 10px 12px', borderRadius: 999, ...glass}}>
          <Logo n="claudecode-color" h={44} />
          <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 34, color: 'white'}}>= Body</span>
        </div>
      </div>
      {/* plus */}
      <div style={{position: 'absolute', left: 515, top: 170, fontFamily: ANTON, fontSize: 110, color: ORANGE, opacity: eng}}>+</div>
      {/* engine */}
      <div style={{position: 'absolute', left: 610, top: 60, width: 400, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: m1(eng * 2), transform: `translateX(${(1 - eng) * 200}px)`}}>
        <div style={{position: 'relative', width: 290, height: 290}}>
          <div style={{position: 'absolute', inset: 0, transform: `rotate(${t * 45}deg)`, filter: 'drop-shadow(0 20px 24px rgba(0,0,0,0.5))'}}><Ico n="gear" s={290} /></div>
          <div style={{position: 'absolute', left: 75, top: 75, width: 140, height: 140, borderRadius: 70, background: PAPER, display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 10px 30px rgba(0,0,0,0.4)', transform: `scale(${0.7 + 0.3 * sp}) rotateY(${(1 - sp) * 90}deg)`}}>
            <Logo n={e.n} h={84} white={false} style={{filter: e.white ? 'none' : undefined}} />
          </div>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 14, padding: '10px 24px', borderRadius: 999, background: ORANGE}}>
          <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 34, color: INK}}>Engine = AI model</span>
        </div>
      </div>
      {t >= W(32) - 0.1 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 520, display: 'flex', justifyContent: 'center', opacity: pt(t, W(32) - 0.1, W(32) + 0.3)}}>
          <span style={{fontFamily: MONO, fontWeight: 700, fontSize: 32, color: ORANGE_L, padding: '10px 22px', borderRadius: 14, background: 'rgba(12,11,10,0.75)'}}>{'> swap engine: '}{e.c}</span>
        </div>
      )}
    </div>
  );
};

// ------------------------------------------------------------------ C: cutaway — 9 setups × same 5 tasks
const Stage: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse 90% 60% at 50% 35%, #2A160E 0%, #120B08 55%, #070504 100%)', overflow: 'hidden'}}>
    <AbsoluteFill style={{backgroundImage: 'linear-gradient(rgba(217,119,87,0.10) 1.5px, transparent 1.5px), linear-gradient(90deg, rgba(217,119,87,0.10) 1.5px, transparent 1.5px)', backgroundSize: '60px 60px', backgroundPosition: `0 ${(t * 30) % 60}px`,
      maskImage: 'radial-gradient(ellipse 70% 60% at 50% 45%, black, transparent)', WebkitMaskImage: 'radial-gradient(ellipse 70% 60% at 50% 45%, black, transparent)'}} />
    {children}
  </AbsoluteFill>
);
const SETUPS = [
  ['claudecode-color', 'claude-color'], ['claudecode-color', 'deepseek-color'], ['opencode', 'deepseek-color'],
  ['opencode', 'claude-color'], ['claudecode-color', 'claude-color'], ['opencode', 'opencode'],
  ['claudecode-color', 'deepseek-color'], ['opencode', 'claude-color'], ['claudecode-color', 'opencode'],
];
const Tests: React.FC<{t: number}> = ({t}) => {
  const [a, b] = INSERTS[0];
  if (t < a - 0.05 || t > b + 0.05) return null;
  const i = pt(t, a, a + 0.35);
  const o = pt(t, b - 0.3, b, ease.in);
  const tasks = pt(t, W(42) - 0.1, W(44) + 0.3, ease.inOut);
  return (
    <AbsoluteFill style={{opacity: m1(i * 1.5) * (1 - o), transform: `scale(${lerp(0.88, 1, i) * (1 + 0.22 * o)})`, filter: `blur(${(1 - i) * 10 + o * 12}px)`}}>
      <Stage t={t}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 130, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24}}>
          <Pop t={t} at={a + 0.1} n="test_tube" s={130} x={65} y={65} rot={-12} />
          <div style={{width: 130}} />
          <div>
            <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 30, color: ORANGE_L}}>{'$ run benchmark'}</div>
            <div style={{display: 'flex', alignItems: 'baseline', gap: 18}}>
              <span style={{fontFamily: ANTON, fontSize: 170, color: 'white', lineHeight: 1}}>{Math.round(lerp(0, 9, pt(t, W(39) - 0.2, W(39) + 0.4)))}</span>
              <span style={{fontFamily: ANTON, fontSize: 96, color: ORANGE, lineHeight: 1}}>SETUPS</span>
            </div>
          </div>
        </div>
        <div style={{position: 'absolute', left: 90, right: 90, top: 470, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 22, perspective: 1400}}>
          {SETUPS.map((s, k) => {
            const at = a + 0.35 + k * 0.09;
            const p = pt(t, at, at + 0.5);
            const done = pt(t, W(42) + k * 0.06, W(42) + 0.35 + k * 0.06);
            return (
              <div key={k} style={{height: 250, borderRadius: 30, ...glass, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, opacity: m1(p * 2), transform: `rotateX(${(1 - p) * 70}deg) translateY(${(1 - p) * 40}px)`, position: 'relative'}}>
                <div style={{fontFamily: MONO, fontWeight: 500, fontSize: 22, color: 'rgba(255,255,255,0.45)', position: 'absolute', left: 18, top: 14}}>#{k + 1}</div>
                <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
                  <Logo n={s[0]} h={62} white={s[0] === 'opencode'} />
                  <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 30, color: 'rgba(255,255,255,0.4)'}}>+</span>
                  <Logo n={s[1]} h={62} white={s[1] === 'opencode'} />
                </div>
                <div style={{display: 'flex', gap: 6}}>
                  {[0, 1, 2, 3, 4].map((q) => <div key={q} style={{width: 26, height: 10, borderRadius: 3, background: done * 5 > q ? GREEN : 'rgba(255,255,255,0.14)'}} />)}
                </div>
              </div>
            );
          })}
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1330, display: 'flex', justifyContent: 'center', opacity: tasks, transform: `translateY(${(1 - tasks) * 30}px)`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '18px 36px 18px 20px', borderRadius: 999, background: ORANGE}}>
            <Ico n="check" s={70} />
            <span style={{fontFamily: ANTON, fontSize: 76, color: INK, letterSpacing: '0.01em'}}>SAME 5 TASKS EACH</span>
          </div>
        </div>
      </Stage>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ D: 3 ways + shock (type behind him)
const ThreeWays: React.FC<{t: number}> = ({t}) => {
  const a = W(45) - 0.1, b = W(57) - 0.1;
  if (t < a || t > b + 0.05) return null;
  const free = pt(t, W(52) - 0.1, W(52) + 0.35);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 140, display: 'flex', flexDirection: 'column', alignItems: 'center', ...enter(t, a, b)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
        <span style={{fontFamily: ANTON, fontSize: 230, color: ORANGE, lineHeight: 0.95}}>3</span>
        <div>
          <div style={{fontFamily: ANTON, fontSize: 100, color: 'white', lineHeight: 0.95}}>WAYS TO RUN</div>
          <div style={{display: 'flex', alignItems: 'center', gap: 14, marginTop: 8}}>
            <Logo n="claudecode-text" h={58} white />
            <span style={{fontFamily: ANTON, fontSize: 70, color: GREEN, opacity: free, transform: `scale(${lerp(1.6, 1, free)})`, display: 'inline-block'}}>FREE</span>
          </div>
        </div>
      </div>
      <div style={{display: 'flex', gap: 20, marginTop: 30}}>
        {['01', '02', '03'].map((n, i) => {
          const p = pt(t, W(47) + i * 0.12, W(47) + 0.45 + i * 0.12);
          return (
            <div key={n} style={{width: 180, height: 140, borderRadius: 28, ...glass, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: m1(p * 2), transform: `translateY(${(1 - p) * 40}px)`}}>
              <span style={{fontFamily: ANTON, fontSize: 60, color: ORANGE}}>{n}</span>
              <span style={{fontFamily: MONO, fontWeight: 700, fontSize: 30, color: 'rgba(255,255,255,0.5)'}}>???</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
const ShockBack: React.FC<{t: number}> = ({t}) => {
  const a = W(57) - 0.05, b = 17.8;
  if (t < a || t > b + 0.05) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', opacity: 1 - pt(t, b - 0.25, b, ease.in), transform: `scale(${1 + 0.05 * pt(t, a, b, (x) => x)})`}}>
      <Rise t={t} at={a} text="SHOCK" stagger={0.05} style={{fontFamily: ANTON, fontSize: 340, lineHeight: 1.05, color: 'white', textShadow: '0 20px 60px rgba(0,0,0,0.35)'}} />
    </div>
  );
};
const ShockFront: React.FC<{t: number}> = ({t}) => <Pop t={t} at={W(60) - 0.08} out={17.8} n="shock" s={160} x={700} y={330} rot={10} />;

// ------------------------------------------------------------------ E: 01 OpenCode
const Way1: React.FC<{t: number}> = ({t}) => {
  const a = W(63) - 0.1, b = 26.3;
  if (t < a || t > b + 0.05) return null;
  const score = pt(t, W(75) - 0.1, W(75) + 1.3, ease.inOut);
  const verdict = pt(t, W(86) - 0.1, W(86) + 0.4);
  const showScore = t >= W(74) - 0.1;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 120, ...enter(t, a, b)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 26}}>
        <Num t={t} at={a} n="01" />
        <div style={{opacity: pt(t, W(64) - 0.1, W(64) + 0.4), transform: `translateX(${(1 - pt(t, W(64) - 0.1, W(64) + 0.4)) * 40}px)`}}>
          <Logo n="opencode-text" h={84} white />
          <div style={{display: 'flex', gap: 12, marginTop: 14}}>
            <Chip t={t} at={W(66) - 0.1} icon="free">Free tool</Chip>
            <Chip t={t} at={W(71) - 0.1} icon="brain">Free models</Chip>
          </div>
        </div>
      </div>
      {showScore && (
        <div style={{marginTop: 30, padding: '26px 30px', borderRadius: 34, ...glass, opacity: pt(t, W(74) - 0.1, W(74) + 0.3)}}>
          <div style={{fontFamily: MONO, fontWeight: 700, fontSize: 26, color: ORANGE_L, marginBottom: 14}}>{'// my 5-task score'}</div>
          {[{l: 'opencode-text', w: 0.94, win: true}, {l: 'claudecode-text', w: 0.86}].map((r, i) => (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 18, height: 84}}>
              <div style={{width: 260, display: 'flex', alignItems: 'center'}}><Logo n={r.l} h={i ? 46 : 40} white /></div>
              <div style={{flex: 1, height: 30, borderRadius: 15, background: 'rgba(255,255,255,0.1)', overflow: 'hidden'}}>
                <div style={{width: `${r.w * score * 100}%`, height: '100%', borderRadius: 15, background: r.win ? `linear-gradient(90deg, ${GREEN}, #7CF2B0)` : 'rgba(255,255,255,0.45)'}} />
              </div>
              <div style={{width: 64, opacity: r.win ? verdict : 0, transform: `scale(${lerp(0.4, 1, verdict)})`}}>{r.win && <Ico n="trophy" s={64} />}</div>
            </div>
          ))}
        </div>
      )}
      <Pop t={t} at={W(78) - 0.08} out={W(81)} n="exploding" s={120} x={690} y={-10} />
    </div>
  );
};

// ------------------------------------------------------------------ F: 02 DeepSeek inside Claude Code; 97% behind him
const Way2: React.FC<{t: number}> = ({t}) => {
  const a = W(92) - 0.1, b = 31.15;
  if (t < a || t > b + 0.05) return null;
  const ds = pt(t, W(98) - 0.15, W(98) + 0.4);
  const acc = pt(t, W(104) - 0.1, W(106) + 0.2, ease.inOut);
  const R = 70, C = 2 * Math.PI * R;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 120, ...enter(t, a, b)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 26}}>
        <Num t={t} at={a} n="02" />
        <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
          <div style={{opacity: pt(t, W(94) - 0.1, W(94) + 0.4)}}><Tile logo="claudecode-color" s={130} bg={INK} /></div>
          <span style={{fontFamily: ANTON, fontSize: 80, color: 'white', opacity: ds}}>+</span>
          <div style={{opacity: m1(ds * 2), transform: `rotateY(${(1 - ds) * 90}deg) scale(${lerp(0.6, 1, ds)})`}}><Tile logo="deepseek-color" s={130} /></div>
        </div>
      </div>
      {t >= W(103) - 0.1 && (
        <div style={{position: 'absolute', right: 0, top: 0, opacity: pt(t, W(103) - 0.1, W(103) + 0.3)}}>
          <svg width="180" height="180" viewBox="0 0 180 180">
            <circle cx="90" cy="90" r={R} stroke="rgba(255,255,255,0.15)" strokeWidth="16" fill="none" />
            <circle cx="90" cy="90" r={R} stroke={BLUE} strokeWidth="16" fill="none" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - 0.97 * acc)} transform="rotate(-90 90 90)" />
            <text x="90" y="100" textAnchor="middle" fontFamily={MONO} fontWeight={700} fontSize="30" fill="white">{Math.round(97 * acc)}%</text>
          </svg>
          <div style={{textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 24, color: 'rgba(255,255,255,0.7)'}}>accuracy</div>
        </div>
      )}
    </div>
  );
};
const AccBack: React.FC<{t: number}> = ({t}) => {
  const a = W(105) - 0.08, b = 31.1;
  if (t < a || t > b + 0.05) return null;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 560, display: 'flex', justifyContent: 'center', opacity: 1 - pt(t, b - 0.25, b, ease.in), transform: `scale(${lerp(1.25, 1, pt(t, a, a + 0.25, ease.out)) + 0.04 * pt(t, a, b, (x) => x)})`}}>
      <div style={{fontFamily: ANTON, fontSize: 400, lineHeight: 1.05, color: BLUE, opacity: pt(t, a, a + 0.15), textShadow: '0 20px 60px rgba(0,0,0,0.35)'}}>97%</div>
    </div>
  );
};

// ------------------------------------------------------------------ G: the bill — ₹5 for all five tasks
const Receipt: React.FC<{t: number}> = ({t}) => {
  const a = W(110) - 0.1, b = 34.77;
  if (t < a || t > b + 0.05) return null;
  const print = pt(t, a, W(115) + 0.2, ease.inOut);
  const tot = pt(t, W(116) - 0.1, W(118) + 0.2, ease.out);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 110, display: 'flex', justifyContent: 'center', ...enter(t, a, b)}}>
      <div style={{position: 'relative', width: 480, height: 120 + 380 * print, overflow: 'hidden', borderRadius: '24px 24px 0 0', background: PAPER, boxShadow: '0 40px 80px rgba(0,0,0,0.45)', transform: 'rotate(-2deg)'}}>
        <div style={{padding: '26px 34px'}}>
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
            <span style={{fontFamily: MONO, fontWeight: 700, fontSize: 28, color: INK}}>API BILL</span>
            <Logo n="deepseek-color" h={44} />
          </div>
          <div style={{borderTop: `3px dashed rgba(12,11,10,0.3)`, margin: '18px 0 10px'}} />
          {['Task 1', 'Task 2', 'Task 3', 'Task 4', 'Task 5'].map((l, i) => (
            <div key={l} style={{display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontWeight: 500, fontSize: 28, color: INK, height: 46, alignItems: 'center', opacity: m1(print * 6 - i)}}>
              <span>{l}</span><Ico n="check" s={32} />
            </div>
          ))}
          <div style={{borderTop: `3px dashed rgba(12,11,10,0.3)`, margin: '10px 0 12px'}} />
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', opacity: tot}}>
            <span style={{fontFamily: MONO, fontWeight: 700, fontSize: 32, color: INK}}>TOTAL</span>
            <span style={{fontFamily: ANTON, fontSize: 110, color: INK, lineHeight: 1, transform: `scale(${lerp(1.5, 1, tot)})`, display: 'inline-block'}}>₹5</span>
          </div>
        </div>
      </div>
      <Pop t={t} at={W(117) - 0.1} out={b} n="coin" s={110} x={700} y={330} spin />
    </div>
  );
};

// ------------------------------------------------------------------ H: 03 local model, bugs
const Way3: React.FC<{t: number}> = ({t}) => {
  const a = W(121) - 0.1, b = 41.45;
  if (t < a || t > b + 0.05) return null;
  const lap = pt(t, W(125) - 0.15, W(125) + 0.5);
  const lines = ['$ download model', '$ run local --offline', '> ready · offline · ₹0'];
  const lack = pt(t, W(135) - 0.1, W(137) + 0.3, ease.inOut);
  const bugsOn = t >= W(141) - 0.1;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 120, ...enter(t, a, b)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 26}}>
        <Num t={t} at={a} n="03" />
        <div style={{fontFamily: ANTON, fontSize: 96, color: 'white', lineHeight: 1, opacity: pt(t, W(127) - 0.1, W(127) + 0.3)}}>LOCAL MODEL</div>
      </div>
      <div style={{position: 'relative', marginTop: 20, display: 'flex', alignItems: 'center', gap: 24}}>
        <div style={{opacity: m1(lap * 2), transform: `translateY(${(1 - lap) * 40}px) scale(${lerp(0.7, 1, lap)})`, filter: 'drop-shadow(0 24px 30px rgba(0,0,0,0.5))'}}><Ico n="laptop" s={220} /></div>
        <div style={{flex: 1, borderRadius: 22, background: 'rgba(10,9,8,0.85)', padding: '20px 24px', boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.1)', opacity: lap, position: 'relative', overflow: 'hidden'}}>
          {lines.map((l, i) => {
            const st = W(127) + i * 0.5;
            const n = Math.floor(m1((t - st) / 0.45) * l.length);
            return <div key={i} style={{fontFamily: MONO, fontWeight: 500, fontSize: 26, color: i === 2 ? GREEN : 'rgba(255,255,255,0.85)', height: 40}}>{l.slice(0, n)}{t > st && n < l.length ? '▌' : ''}</div>;
          })}
          {/* accuracy meter */}
          <div style={{marginTop: 10, display: 'flex', alignItems: 'center', gap: 14, opacity: pt(t, W(135) - 0.2, W(135) + 0.2)}}>
            <span style={{fontFamily: MONO, fontWeight: 700, fontSize: 24, color: 'rgba(255,255,255,0.6)'}}>accuracy</span>
            <div style={{flex: 1, height: 18, borderRadius: 9, background: 'rgba(255,255,255,0.1)', overflow: 'hidden'}}>
              <div style={{width: `${lerp(92, 58, lack)}%`, height: '100%', borderRadius: 9, background: lack > 0.5 ? `linear-gradient(90deg, ${RED}, #F59E0B)` : GREEN}} />
            </div>
          </div>
        </div>
      </div>
      {bugsOn && [0, 1, 2, 3].map((k) => {
        const st = W(141) - 0.1 + k * 0.16;
        const p = pt(t, st, st + 0.4);
        const x = 300 + k * 150 + Math.sin((t - st) * 3 + k) * 30;
        const y = 300 + (k % 2) * 90 + Math.cos((t - st) * 2.5 + k) * 20;
        return <div key={k} style={{position: 'absolute', left: x, top: y, opacity: p, transform: `scale(${p}) rotate(${(t - st) * 60 + k * 70}deg)`, filter: 'drop-shadow(0 8px 10px rgba(0,0,0,0.5))'}}><Ico n="bug" s={86} /></div>;
      })}
      <Pop t={t} at={W(141) - 0.05} out={b} n="warning" s={84} x={735} y={200} />
    </div>
  );
};

// ------------------------------------------------------------------ I: honest take
const Honest: React.FC<{t: number}> = ({t}) => {
  const a = W(144) - 0.1, b = 46.75;
  if (t < a || t > b + 0.05) return null;
  const paid = pt(t, W(149) - 0.1, W(149) + 0.4);
  const tight = pt(t, W(157) - 0.1, W(157) + 0.4);
  const free = pt(t, W(161) - 0.1, W(161) + 0.4);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 130, display: 'flex', flexDirection: 'column', gap: 20, ...enter(t, a, b)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '20px 30px 20px 20px', borderRadius: 34, ...glass, opacity: m1(paid * 2), transform: `translateX(${(1 - paid) * -60}px)`}}>
        <Tile logo="claude-color" s={110} />
        <div style={{flex: 1}}>
          <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 26, color: 'rgba(255,255,255,0.6)'}}>Sach bataun…</div>
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 44, color: 'white', letterSpacing: '-0.02em'}}>I still pay for Claude</div>
        </div>
        <Ico n="card" s={90} />
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 22, padding: '20px 30px 20px 20px', borderRadius: 34, ...glass, opacity: m1(tight * 2), transform: `translateX(${(1 - tight) * 60}px)`}}>
        <div style={{width: 110, height: 110, borderRadius: 28, background: 'rgba(255,255,255,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Ico n="money_bag" s={84} /></div>
        <div style={{flex: 1}}>
          <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 26, color: 'rgba(255,255,255,0.6)'}}>Budget tight?</div>
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 44, color: 'white', letterSpacing: '-0.02em'}}>Free bhi kaam karega</div>
        </div>
        <div style={{opacity: free, transform: `scale(${lerp(0.3, 1, free)}) rotate(${(1 - free) * -40}deg)`}}><Ico n="check" s={90} /></div>
      </div>
    </div>
  );
};

// ------------------------------------------------------------------ J: CTA
const Cta: React.FC<{t: number}> = ({t}) => {
  const a = W(167) - 0.15, b = SPEECH;
  if (t < a || t > b + 0.05) return null;
  const word = 'DETAILS';
  const n = Math.floor(m1((t - W(169) + 0.15) / 0.5) * word.length);
  const sent = pt(t, W(169) + 0.45, W(169) + 0.75);
  const dm = pt(t, W(174) - 0.1, W(174) + 0.4);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 140, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22, ...enter(t, a, b + 1)}}>
      <div style={{width: '100%', display: 'flex', alignItems: 'center', gap: 18, padding: '18px 18px 18px 26px', borderRadius: 999, background: PAPER, boxShadow: '0 24px 60px rgba(0,0,0,0.4)'}}>
        <Ico n="speech" s={64} />
        <span style={{flex: 1, fontFamily: SANS, fontWeight: 800, fontSize: 60, color: INK, letterSpacing: '0.02em'}}>{word.slice(0, n)}<span style={{opacity: n < word.length && Math.floor(t * 4) % 2 ? 1 : 0}}>|</span></span>
        <div style={{width: 96, height: 96, borderRadius: 48, background: sent > 0.5 ? GREEN : ORANGE, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1 + 0.2 * decay(t, W(169) + 0.45, 0.2)})`}}>
          <svg width="46" height="46" viewBox="0 0 24 24"><path d={sent > 0.5 ? 'M4 12.5l5 5L20 6.5' : 'M4 12h14M13 6l6 6-6 6'} stroke={INK} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </div>
      <div style={{display: 'flex', gap: 18}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '14px 28px 14px 14px', borderRadius: 999, ...glass, opacity: m1(dm * 2), transform: `translateY(${(1 - dm) * 30}px)`}}>
          <Ico n="envelope" s={56} />
          <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 32, color: 'white'}}>Full setup in DM</span>
        </div>
      </div>
      <YtSubscribe t={t} at={W(182) - 0.15} click={W(183) + 0.1} />
    </div>
  );
};


/** YouTube-style subscribe row: red button gets clicked, turns to "Subscribed", bell rings. */
const YtSubscribe: React.FC<{t: number; at: number; click: number; big?: boolean}> = ({t, at, click, big}) => {
  const p = pt(t, at, at + 0.45);
  const done = t >= click;
  const cur = pt(t, at + 0.1, click, ease.inOut);
  const k = big ? 1.25 : 1;
  return (
    <div style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 22 * k, padding: `${16 * k}px ${20 * k}px ${16 * k}px ${22 * k}px`, borderRadius: 999, background: 'rgba(16,14,12,0.78)', boxShadow: '0 24px 60px rgba(0,0,0,0.45), inset 0 0 0 1.5px rgba(255,255,255,0.12)',
      opacity: m1(p * 2), transform: `translateY(${(1 - p) * 40}px) scale(${lerp(0.85, 1, p)})`}}>
      <Logo n="youtube" h={52 * k} />
      <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 34 * k, color: 'white', letterSpacing: '-0.01em'}}>Neura Talks</div>
      <div style={{display: 'flex', alignItems: 'center', gap: 10, padding: `${14 * k}px ${30 * k}px`, borderRadius: 999, background: done ? 'rgba(255,255,255,0.16)' : '#FF0000', transform: `scale(${1 - 0.08 * decay(t, click, 0.12) * (done ? 1 : 0)})`}}>
        <span style={{fontFamily: SANS, fontWeight: 800, fontSize: 30 * k, color: 'white', letterSpacing: done ? '0' : '0.04em'}}>{done ? 'Subscribed' : 'SUBSCRIBE'}</span>
      </div>
      <div style={{width: 64 * k, height: 64 * k, opacity: done ? 1 : 0.35, transform: `rotate(${done ? Math.sin((t - click) * 30) * 22 * Math.exp(-(t - click) / 0.5) : 0}deg)`, transformOrigin: '50% 10%'}}><Ico n="bell" s={64 * k} /></div>
      {/* pointer that taps the button */}
      {t < click + 0.6 && (
        <svg width={56 * k} height={56 * k} viewBox="0 0 24 24" style={{position: 'absolute', left: lerp(160, 330, cur) * k + 200 * k, top: lerp(120, 48, cur) * k, opacity: m1(cur * 3) * (1 - pt(t, click + 0.2, click + 0.6)), transform: `scale(${1 - 0.15 * decay(t, click, 0.1) * (done ? 1 : 0)})`, filter: 'drop-shadow(0 6px 8px rgba(0,0,0,0.5))'}}>
          <path d="M5 2l14 10-6.2 1.2 3.6 7.2-2.8 1.4-3.6-7.2L5 19z" fill="white" stroke="#111" strokeWidth="1.2" strokeLinejoin="round" />
        </svg>
      )}
    </div>
  );
};

const EndCard: React.FC<{t: number}> = ({t}) => {
  const a = INSERTS[1][0];
  if (t < a) return null;
  const i = pt(t, a, a + 0.4);
  const c = pt(t, a + 0.3, a + 0.9);
  return (
    <AbsoluteFill style={{opacity: m1(i * 1.5), transform: `scale(${lerp(0.9, 1, i)})`, filter: `blur(${(1 - i) * 10}px)`}}>
      <Stage t={t}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 520, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <div style={{display: 'flex', gap: 20, opacity: c}}>
            {['claudecode-color', 'opencode', 'deepseek-color'].map((l, k) => <div key={l} style={{transform: `translateY(${(1 - pt(t, a + 0.2 + k * 0.1, a + 0.7 + k * 0.1)) * 40}px)`}}><Tile logo={l} s={130} white={l === 'opencode'} bg={l === 'opencode' ? INK : l === 'claudecode-color' ? INK : PAPER} /></div>)}
          </div>
          <div style={{marginTop: 46, fontFamily: SANS, fontWeight: 600, fontSize: 40, color: 'rgba(255,255,255,0.7)', opacity: c}}>Pura free setup chahiye?</div>
          <div style={{marginTop: 10, fontFamily: ANTON, fontSize: 150, color: 'white', lineHeight: 1, opacity: c, transform: `scale(${lerp(1.2, 1, c)})`}}>COMMENT</div>
          <div style={{marginTop: 10, padding: '10px 40px', borderRadius: 24, background: ORANGE, fontFamily: ANTON, fontSize: 130, color: INK, lineHeight: 1.05, opacity: c, transform: `scale(${(lerp(0.8, 1, c)) * (1 + 0.04 * Math.max(0, Math.sin((t - a - 1) * 5)))})`}}>DETAILS</div>
          <div style={{marginTop: 60}}><YtSubscribe t={t} at={a + 0.6} click={a + 1.3} big /></div>
        </div>
      </Stage>
    </AbsoluteFill>
  );
};

// ------------------------------------------------------------------ captions in a dark pill; orange bar under the spoken word
const CHUNKS: number[][] = (() => {
  const out: number[][] = [];
  let cur: number[] = [];
  let len = 0;
  WORDS.forEach((w, k) => {
    const gap = k > 0 ? w.s - WORDS[k - 1].e : 0;
    if (cur.length && (len + w.w.length > 18 || cur.length >= 4 || gap > 0.28)) {
      out.push(cur);
      cur = [];
      len = 0;
    }
    cur.push(k);
    len += w.w.length + 1;
    if (/[,.!?]$/.test(w.w) && len > 8) {
      out.push(cur);
      cur = [];
      len = 0;
    }
  });
  if (cur.length) out.push(cur);
  return out;
})();
const Captions: React.FC<{t: number}> = ({t}) => {
  if (inInsert(t) || t > SPEECH) return null;
  const ci = CHUNKS.findIndex((c, i) => {
    const s = WORDS[c[0]].s - 0.06;
    const nx = CHUNKS[i + 1];
    const e = nx ? Math.min(WORDS[nx[0]].s - 0.06, WORDS[c[c.length - 1]].e + 0.5) : WORDS[c[c.length - 1]].e + 0.4;
    return t >= s && t < e;
  });
  if (ci < 0) return null;
  const c = CHUNKS[ci];
  const s0 = WORDS[c[0]].s - 0.06;
  const pin = pt(t, s0, s0 + 0.18);
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 1610, display: 'flex', justifyContent: 'center'}}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 2px', padding: '10px 18px', borderRadius: 26, background: 'rgba(10,9,8,0.72)', backdropFilter: 'blur(10px)', WebkitBackdropFilter: 'blur(10px)', opacity: pin, transform: `scale(${lerp(0.94, 1, pin)})`}}>
        {c.map((k) => {
          const w = WORDS[k];
          const on = t >= w.s - 0.03 && t < (WORDS[k + 1]?.s ?? w.e + 0.3) - 0.03;
          const hp = pt(t, w.s - 0.05, w.s + 0.08);
          return (
            <span key={k} style={{position: 'relative', display: 'inline-block', padding: '0 10px', fontFamily: SANS, fontWeight: 800, fontSize: 58, letterSpacing: '-0.02em', color: on ? INK : 'white'}}>
              {on && <span style={{position: 'absolute', inset: '6px 0 4px', borderRadius: 12, background: ORANGE, transform: `scaleX(${lerp(0.6, 1, hp)})`}} />}
              <span style={{position: 'relative'}}>{w.w.replace(/[,.?]$/, '')}</span>
            </span>
          );
        })}
      </div>
    </div>
  );
};

const Grain: React.FC<{frame: number}> = ({frame}) => (
  <AbsoluteFill style={{opacity: 0.06, mixBlendMode: 'overlay', backgroundImage: `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${frame % 8}'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`}} />
);

export const Film: React.FC<{withMusic?: boolean}> = ({withMusic = true}) => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <AbsoluteFill style={{background: INK, overflow: 'hidden'}}>
      <Footage t={t} />
      <HookBack t={t} />
      <ShockBack t={t} />
      <AccBack t={t} />
      <Cutout t={t} frame={frame} />
      <Car t={t} />
      <div style={{position: 'absolute', left: 0, top: 0, width: 864, height: 1536, transform: 'scale(1.25)', transformOrigin: '0 0'}}>
      <HookFront t={t} />
      <ThreeWays t={t} />
      <ShockFront t={t} />
      <Way1 t={t} />
      <Way2 t={t} />
      <Receipt t={t} />
      <Way3 t={t} />
      <Honest t={t} />
      <Cta t={t} />
      </div>
      <Captions t={t} />
      <Tests t={t} />
      <EndCard t={t} />
      <Grain frame={frame} />
      <Audio src={staticFile('audio/voice.wav')} />
      {withMusic && <Audio src={staticFile('audio/score.wav')} volume={0.5} />}
    </AbsoluteFill>
  );
};
