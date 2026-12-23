// IMG_4829 → 16:9 YouTube cut. Clean white motion-graphics look: the talking head (cut out) shares the
// frame with animated graphics, and two beats are graphics only. Scenes follow the spoken words:
//  S1  0.00–2.33  "So guys, I wanted to make this video for a long time"  person left + video card / calendar
//  S2  2.33–4.80  "but I couldn't find the time"                          graphics only: clock + task pile, NO TIME
//  S3  4.80–6.00  "I have automated the work"                             person right + automation flow
//  S4  6.00–7.00  (pause, "so")                                           graphics only: automation ON, tasks ticked
//  S5  7.00–end   "I am making this video"                                person centre, camera viewfinder
import React from 'react';
import {AbsoluteFill, Audio, Easing, interpolate, OffthreadVideo, spring, staticFile, useCurrentFrame} from 'remotion';

export const FRAMES = 260;
const FPS = 30;
const W = 1920, H = 1080;
// Minimal palette: Claude ivory / ink / clay orange, plus a muted sage for 'done' and a warm sand for quiet surfaces.
const INK = '#141413', MUTED = '#73726c', CLAY = '#d97757', CLAY2 = '#e8a48a', SAGE = '#788c5d', SAND = '#e8e6dc', BG = '#faf9f5';
const BLUE = CLAY, BLUE2 = CLAY2, ORANGE = CLAY, GREEN = SAGE;
const CUTS = [70, 144, 180, 210];

const fontCss = `
@font-face{font-family:Pop;font-weight:600;src:url(${staticFile('fonts/poppins-latin-600-normal.woff2')}) format('woff2');}
@font-face{font-family:Pop;font-weight:700;src:url(${staticFile('fonts/poppins-latin-700-normal.woff2')}) format('woff2');}
@font-face{font-family:Pop;font-weight:800;src:url(${staticFile('fonts/poppins-latin-800-normal.woff2')}) format('woff2');}
@font-face{font-family:Play;font-style:italic;font-weight:800;src:url(${staticFile('fonts/playfair-display-latin-800-italic.woff2')}) format('woff2');}
`;

const sp = (f: number, start: number, damping = 14, mass = 0.8) => spring({frame: f - start, fps: FPS, config: {damping, mass, stiffness: 140}});
const ease = (f: number, a: number, b: number) => interpolate(f, [a, b], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.22, 1, 0.36, 1)});
const shadow = '0 18px 50px rgba(20,22,28,0.12), 0 4px 12px rgba(20,22,28,0.06)';

// ---------- shared pieces ----------
const Canvas: React.FC<{tint?: string}> = ({tint}) => (
  <AbsoluteFill style={{background: BG}}>
    <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(20,22,28,0.10) 1.6px, transparent 1.6px)', backgroundSize: '38px 38px', opacity: 0.55}} />
    {tint && <AbsoluteFill style={{background: tint}} />}
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0) 55%, rgba(20,22,28,0.07) 100%)'}} />
  </AbsoluteFill>
);

// The cut-out talking head (person.webm is 1440x2560 with alpha). cx = where his body centre sits.
const Person: React.FC<{f: number; cx: number; h: number; top: number; enter: number}> = ({f, cx, h, top, enter}) => {
  const w = (h * 1440) / 2560;
  const p = sp(f, enter, 16);
  const push = 1 + 0.03 * ease(f, enter, enter + 90);
  return (
    <div style={{position: 'absolute', left: cx - w * 0.55, top: top + (1 - p) * 120, width: w, height: h, transform: `scale(${push})`, transformOrigin: '55% 30%', opacity: Math.min(1, p * 1.4)}}>
      <OffthreadVideo src={staticFile('clips/person.webm')} transparent muted style={{width: w, height: h, filter: 'drop-shadow(0 30px 40px rgba(20,22,28,0.22))'}} />
    </div>
  );
};

// Soft coloured disc behind the person so he never floats on flat white.
const Halo: React.FC<{f: number; cx: number; cy: number; r: number; enter: number; color?: string}> = ({f, cx, cy, r, enter, color = BLUE}) => {
  const p = sp(f, enter, 18);
  return <div style={{position: 'absolute', left: cx - r, top: cy - r, width: r * 2, height: r * 2, borderRadius: '50%', transform: `scale(${p})`,
    background: `radial-gradient(circle at 35% 30%, ${BLUE2}, ${color} 70%)`, boxShadow: '0 40px 90px rgba(217,119,87,0.28)'}} />;
};

const Word: React.FC<{f: number; at: number; children: React.ReactNode; size: number; color?: string; italic?: boolean; weight?: number; style?: React.CSSProperties}> = ({f, at, children, size, color = INK, italic, weight = 800, style}) => {
  const p = sp(f, at, 13);
  return <span style={{display: 'inline-block', fontFamily: italic ? 'Play' : 'Pop', fontStyle: italic ? 'italic' : 'normal', fontWeight: weight, fontSize: size, color, letterSpacing: italic ? 0 : -size * 0.03,
    lineHeight: 1.02, opacity: Math.min(1, p * 1.5), transform: `translateY(${(1 - p) * size * 0.5}px)`, marginRight: size * 0.24, ...style}}>{children}</span>;
};

const Marker: React.FC<{f: number; at: number; children: React.ReactNode; color?: string}> = ({f, at, children, color = 'rgba(217,119,87,0.22)'}) => {
  const p = ease(f, at, at + 10);
  return <span style={{position: 'relative', display: 'inline-block'}}>
    <span style={{position: 'absolute', left: -8, right: -8, bottom: '8%', height: '42%', background: color, borderRadius: 8, transform: `scaleX(${p})`, transformOrigin: 'left'}} />
    <span style={{position: 'relative'}}>{children}</span>
  </span>;
};

const Card: React.FC<{x: number; y: number; w: number; h: number; style?: React.CSSProperties; children?: React.ReactNode}> = ({x, y, w, h, style, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, background: '#fff', borderRadius: 26, boxShadow: shadow, overflow: 'hidden', ...style}}>{children}</div>
);

const Icon: React.FC<{k: string; s: number; c: string}> = ({k, s, c}) => {
  const st = {fill: 'none', stroke: c, strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
  const d: Record<string, React.ReactNode> = {
    phone: <path {...st} d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2" />,
    cut: <g {...st}><circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12" /></g>,
    send: <g {...st}><path d="M22 2L11 13" /><path d="M22 2l-7 20-4-9-9-4z" /></g>,
    chat: <path {...st} d="M21 12a8 8 0 01-11.6 7.1L4 20l1.1-4.6A8 8 0 1121 12z" />,
    chart: <g {...st}><path d="M3 3v18h18" /><path d="M7 15l4-4 3 3 5-6" /></g>,
    cal: <g {...st}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 10h18" /></g>,
    inbox: <g {...st}><path d="M22 12h-6l-2 3h-4l-2-3H2" /><path d="M5.5 5h13L22 12v6a2 2 0 01-2 2H4a2 2 0 01-2-2v-6z" /></g>,
    spark: <path {...st} d="M12 2l2.4 6.8L21 11l-6.6 2.2L12 20l-2.4-6.8L3 11l6.6-2.2z" />,
    check: <path {...st} strokeWidth={3} d="M5 12.5l4.5 4.5L19 7.5" />,
    play: <path fill={c} d="M8 5v14l11-7z" />,
  };
  return <svg width={s} height={s} viewBox="0 0 24 24">{d[k]}</svg>;
};

const TASKS: [string, string, string][] = [['Client calls', 'phone', INK], ['Editing', 'cut', INK], ['Posting', 'send', INK], ['Replies', 'chat', INK], ['Reports', 'chart', INK], ['Meetings', 'cal', INK]];
const TaskChip: React.FC<{label: string; icon: string; color: string; done?: number}> = ({label, icon, color, done = 0}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '16px 26px 16px 16px', background: '#fff', borderRadius: 20, boxShadow: shadow, whiteSpace: 'nowrap'}}>
    <div style={{width: 52, height: 52, borderRadius: 14, background: done > 0.5 ? GREEN : color + '1f', display: 'grid', placeItems: 'center'}}>
      <Icon k={done > 0.5 ? 'check' : icon} s={30} c={done > 0.5 ? '#fff' : color} />
    </div>
    <span style={{fontFamily: 'Pop', fontWeight: 700, fontSize: 30, color: INK, textDecoration: done > 0.5 ? 'line-through' : 'none', textDecorationColor: GREEN, textDecorationThickness: 3}}>{label}</span>
  </div>
);

// ---------- S1: "So guys, I wanted to make this video for a long time" ----------
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const S1: React.FC<{f: number}> = ({f}) => {
  const g = 1 - ease(f, 28, 36);           // "So guys" headline leaves
  const c = sp(f, 32, 15);                  // video card arrives
  const m = Math.min(11, Math.max(0, Math.floor((f - 40) / 2.4)));
  return (
    <AbsoluteFill>
      <Canvas />
      <Halo f={f} cx={560} cy={560} r={330} enter={0} />
      <Person f={f} cx={560} h={1260} top={150} enter={0} />
      <div style={{position: 'absolute', left: 1000, top: 330, opacity: g, transform: `translateX(${(1 - g) * -40}px)`}}>
        <div><Word f={f} at={2} size={170}>So</Word><Word f={f} at={8} size={170} color={BLUE}>guys,</Word></div>
        <div style={{marginTop: 10}}><Word f={f} at={16} size={44} color={MUTED} weight={600}>quick story…</Word></div>
      </div>
      {f >= 30 && (
        <div style={{position: 'absolute', left: 1010, top: 175, opacity: Math.min(1, c * 1.4), transform: `translateY(${(1 - c) * 80}px) rotate(${(1 - c) * 3}deg)`}}>
          <div style={{fontFamily: 'Pop', fontWeight: 700, fontSize: 36, color: MUTED, marginBottom: 18}}>I wanted to make <span style={{color: INK}}>this video</span></div>
          <Card x={0} y={70} w={720} h={405} style={{position: 'relative', left: 0, top: 0, background: 'linear-gradient(135deg,#141413,#2a2924)'}}>
            <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 70% 30%, rgba(217,119,87,0.35), transparent 60%)'}} />
            <div style={{position: 'absolute', left: 310, top: 150, width: 100, height: 100, borderRadius: '50%', background: '#fff', display: 'grid', placeItems: 'center', transform: `scale(${1 + 0.06 * Math.sin(f / 4)})`}}><Icon k="play" s={48} c={INK} /></div>
            <div style={{position: 'absolute', left: 28, top: 24, padding: '6px 16px', borderRadius: 10, background: ORANGE, color: '#fff', fontFamily: 'Pop', fontWeight: 800, fontSize: 24, letterSpacing: 1}}>DRAFT</div>
            <div style={{position: 'absolute', left: 28, right: 28, bottom: 30, height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.18)'}}>
              <div style={{width: `${6 + 4 * ease(f, 40, 70)}%`, height: '100%', borderRadius: 5, background: ORANGE}} />
            </div>
          </Card>
          <div style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 34}}>
            <div style={{width: 120, height: 120, borderRadius: 22, background: '#fff', boxShadow: shadow, overflow: 'hidden', textAlign: 'center'}}>
              <div style={{height: 34, background: ORANGE}} />
              <div style={{fontFamily: 'Pop', fontWeight: 800, fontSize: 40, color: INK, marginTop: 14}}>{f < 40 ? MONTHS[0] : MONTHS[m]}</div>
            </div>
            <div style={{fontFamily: 'Pop', fontWeight: 800, fontSize: 64, color: INK, letterSpacing: -2, opacity: ease(f, 40, 48)}}>
              for a <Marker f={f} at={46} color="rgba(217,119,87,0.22)">long time</Marker>
            </div>
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- S2: "but I couldn't find the time" (graphics only) ----------
const S2: React.FC<{f: number}> = ({f}) => {
  const t = f - 70;
  const clock = sp(f, 70, 14);
  const speed = interpolate(t, [0, 30, 70], [4, 14, 26], {extrapolateRight: 'clamp'});
  const ang = t * speed * 0.6;
  const stamp = sp(f, 103, 9, 0.7);
  const shake = f >= 103 && f < 113 ? Math.sin(f * 2.7) * (113 - f) * 1.2 : 0;
  const pos: [number, number][] = [[260, 200], [1660, 190], [230, 540], [1690, 520], [330, 930], [1590, 920]];
  return (
    <AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.4}px)`}}>
      <Canvas tint="rgba(217,119,87,0.04)" />
      {TASKS.map(([label, icon, color], i) => {
        const p = sp(f, 74 + i * 5, 12);
        const [x, y] = pos[i];
        const wob = Math.sin((f + i * 9) / 5) * 4;
        return <div key={label} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${p}) rotate(${(i % 2 ? 4 : -4) + wob * 0.3}deg)`, opacity: Math.min(1, p * 1.5)}}>
          <TaskChip label={label} icon={icon} color={color} />
        </div>;
      })}
      <div style={{position: 'absolute', left: 960 - 230, top: 470 - 230, width: 460, height: 460, borderRadius: '50%', background: '#fff', boxShadow: '0 30px 80px rgba(20,22,28,0.16)', transform: `scale(${clock})`}}>
        <svg width={460} height={460} viewBox="-230 -230 460 460">
          <circle r={200} fill="none" stroke="#e8e6dc" strokeWidth={14} />
          <circle r={200} fill="none" stroke={ORANGE} strokeWidth={14} strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 200 * ease(f, 72, 140)} 9999`} transform="rotate(-90)" />
          {Array.from({length: 12}).map((_, i) => <line key={i} x1={0} y1={-170} x2={0} y2={i % 3 ? -158 : -148} stroke={INK} strokeWidth={i % 3 ? 4 : 7} strokeLinecap="round" transform={`rotate(${i * 30})`} />)}
          <line x1={0} y1={18} x2={0} y2={-105} stroke={INK} strokeWidth={12} strokeLinecap="round" transform={`rotate(${ang / 12})`} />
          <line x1={0} y1={24} x2={0} y2={-150} stroke={ORANGE} strokeWidth={7} strokeLinecap="round" transform={`rotate(${ang})`} />
          <circle r={14} fill={INK} />
        </svg>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 795, textAlign: 'center'}}>
        <Word f={f} at={80} size={58} color={MUTED} weight={700}>but I couldn't</Word>
        <Word f={f} at={92} size={58} color={INK}>find the time</Word>
      </div>
      {f >= 101 && (
        <div style={{position: 'absolute', left: 960, top: 470, transform: `translate(-50%,-50%) rotate(-9deg) scale(${2.2 - 1.2 * stamp})`, opacity: Math.min(1, stamp * 2)}}>
          <div style={{border: `10px solid ${ORANGE}`, borderRadius: 24, padding: '6px 34px', background: 'rgba(255,255,255,0.92)', fontFamily: 'Pop', fontWeight: 800, fontSize: 130, color: ORANGE, letterSpacing: 2, boxShadow: '0 20px 60px rgba(217,119,87,0.3)'}}>NO TIME</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

// ---------- S3: "I have automated the work" (person right + flow) ----------
const S3: React.FC<{f: number}> = ({f}) => {
  const nodes: [string, string, string][] = [['Task', 'inbox', ORANGE], ['AI agent', 'spark', BLUE], ['Done', 'check', GREEN]];
  const xs = [130, 430, 730], y = 640;
  const line = ease(f, 152, 172);
  const dot = ((f - 160) % 24) / 24;
  return (
    <AbsoluteFill>
      <Canvas tint="rgba(232,230,220,0.35)" />
      <Halo f={f} cx={1430} cy={560} r={330} enter={144} />
      <Person f={f} cx={1430} h={1260} top={150} enter={144} />
      <div style={{position: 'absolute', left: 120, top: 200}}>
        <div><Word f={f} at={146} size={52} color={MUTED} weight={700}>I have</Word></div>
        <div><Word f={f} at={150} size={140} color={BLUE}><Marker f={f} at={156}>automated</Marker></Word></div>
        <div><Word f={f} at={158} size={74}>the work</Word></div>
      </div>
      <svg width={1000} height={300} style={{position: 'absolute', left: 0, top: y - 150}}>
        <line x1={xs[0] + 70} y1={150} x2={xs[0] + 70 + (xs[2] - xs[0]) * line} y2={150} stroke={BLUE} strokeWidth={6} strokeDasharray="14 12" strokeDashoffset={-f * 3} strokeLinecap="round" />
        {f >= 160 && <circle cx={xs[0] + 70 + (xs[2] - xs[0]) * dot} cy={150} r={13} fill={BLUE} opacity={0.9} />}
      </svg>
      {nodes.map(([label, icon, color], i) => {
        const p = sp(f, 152 + i * 6, 12);
        const lit = f >= 158 + i * 8;
        return <div key={label} style={{position: 'absolute', left: xs[i], top: y - 70, width: 140, textAlign: 'center', transform: `scale(${p})`}}>
          <div style={{width: 140, height: 140, borderRadius: 34, background: lit ? color : '#fff', boxShadow: lit ? `0 20px 50px ${color}66` : shadow, display: 'grid', placeItems: 'center'}}>
            <Icon k={icon} s={70} c={lit ? '#fff' : color} />
          </div>
          <div style={{fontFamily: 'Pop', fontWeight: 700, fontSize: 30, color: INK, marginTop: 16}}>{label}</div>
        </div>;
      })}
    </AbsoluteFill>
  );
};

// ---------- S4: beat after "so" (graphics only): automation ON, every task ticked ----------
const S4: React.FC<{f: number}> = ({f}) => {
  const on = ease(f, 184, 192);
  const panel = sp(f, 180, 15);
  return (
    <AbsoluteFill>
      <Canvas tint={`rgba(120,140,93,${0.05 * on})`} />
      <div style={{position: 'absolute', left: 200, top: 300, transform: `scale(${panel})`, transformOrigin: 'left center'}}>
        <div style={{fontFamily: 'Pop', fontWeight: 700, fontSize: 46, color: MUTED, marginBottom: 26}}>Automation</div>
        <div style={{width: 380, height: 190, borderRadius: 95, background: on > 0.5 ? GREEN : SAND, boxShadow: `inset 0 6px 16px rgba(0,0,0,0.12), 0 20px 60px rgba(120,140,93,${0.4 * on})`, position: 'relative'}}>
          <div style={{position: 'absolute', top: 15, left: 15 + 190 * on, width: 160, height: 160, borderRadius: '50%', background: '#fff', boxShadow: '0 8px 20px rgba(0,0,0,0.18)'}} />
        </div>
        <div style={{fontFamily: 'Pop', fontWeight: 800, fontSize: 150, color: on > 0.5 ? GREEN : '#c9c6ba', letterSpacing: -4, marginTop: 20}}>{on > 0.5 ? 'ON' : 'OFF'}</div>
      </div>
      <div style={{position: 'absolute', left: 1000, top: 170, display: 'flex', flexDirection: 'column', gap: 22}}>
        {TASKS.map(([label, icon, color], i) => {
          const p = sp(f, 181 + i * 2, 14);
          return <div key={label} style={{transform: `translateX(${(1 - p) * 300}px)`, opacity: p}}>
            <TaskChip label={label} icon={icon} color={color} done={f >= 190 + i * 2 ? 1 : 0} />
          </div>;
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------- S5: "so I am making this video" (person centre, camera viewfinder) ----------
const S5: React.FC<{f: number}> = ({f}) => {
  const vf = ease(f, 210, 222);
  const sec = Math.floor((f - 210) / FPS);
  const fr = (f - 210) % FPS;
  const corner = (rot: number, x: number, y: number) => <div style={{position: 'absolute', left: x, top: y, width: 90, height: 90, borderTop: '8px solid #fff', borderLeft: '8px solid #fff', borderRadius: '14px 0 0 0', transform: `rotate(${rot}deg)`, opacity: vf, filter: 'drop-shadow(0 2px 6px rgba(0,0,0,0.35))'}} />;
  const inset = 70 + (1 - vf) * 60;
  return (
    <AbsoluteFill>
      <Canvas tint="rgba(232,230,220,0.35)" />
      <Halo f={f} cx={960} cy={600} r={380} enter={208} />
      <Person f={f} cx={960} h={1380} top={110} enter={208} />
      {corner(0, inset, inset)}{corner(90, W - inset - 90, inset)}{corner(270, inset, H - inset - 90)}{corner(180, W - inset - 90, H - inset - 90)}
      <div style={{position: 'absolute', left: inset + 40, top: inset + 30, display: 'flex', alignItems: 'center', gap: 14, opacity: vf, padding: '8px 18px', borderRadius: 12, background: 'rgba(20,22,28,0.55)'}}>
        <div style={{width: 22, height: 22, borderRadius: '50%', background: '#d97757', opacity: Math.floor(f / 12) % 2 ? 0.35 : 1}} />
        <span style={{fontFamily: 'Pop', fontWeight: 800, fontSize: 30, color: '#fff', letterSpacing: 2}}>REC</span>
      </div>
      <div style={{position: 'absolute', right: inset + 40, top: inset + 30, opacity: vf, padding: '8px 18px', borderRadius: 12, background: 'rgba(20,22,28,0.55)', fontFamily: 'Pop', fontWeight: 700, fontSize: 28, color: '#fff', letterSpacing: 1}}>
        00:00:{String(sec).padStart(2, '0')}:{String(fr).padStart(2, '0')}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 120, textAlign: 'center'}}>
        <div style={{display: 'inline-block', padding: '18px 40px 22px', borderRadius: 28, background: 'rgba(255,255,255,0.94)', boxShadow: shadow, opacity: ease(f, 212, 218)}}>
          <Word f={f} at={213} size={64} color={MUTED} weight={700}>So I'm</Word>
          <Word f={f} at={229} size={64}>making</Word>
          <Word f={f} at={232} size={64} color={BLUE} style={{marginRight: 0}}><Marker f={f} at={236}>this video</Marker></Word>
        </div>
      </div>
    </AbsoluteFill>
  );
};

// Blue diagonal wipe that hides each cut.
const Wipe: React.FC<{f: number}> = ({f}) => {
  return <>{CUTS.map((c) => {
    const p = interpolate(f, [c - 7, c + 7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.7, 0, 0.3, 1)});
    if (p <= 0 || p >= 1) return null;
    const x = -W * 1.4 + p * W * 2.8;
    return <div key={c} style={{position: 'absolute', top: -200, left: x, width: W * 1.1, height: H + 400, transform: 'skewX(-14deg)'}}>
      <div style={{position: 'absolute', inset: 0, background: BLUE}} />
      <div style={{position: 'absolute', top: 0, bottom: 0, left: -70, width: 70, background: INK}} />
    </div>;
  })}</>;
};

export const Film: React.FC = () => {
  const f = useCurrentFrame();
  const scene = f < CUTS[0] ? 0 : f < CUTS[1] ? 1 : f < CUTS[2] ? 2 : f < CUTS[3] ? 3 : 4;
  const S = [S1, S2, S3, S4, S5][scene];
  return (
    <AbsoluteFill style={{background: BG}}>
      <style>{fontCss}</style>
      <S f={f} />
      <Wipe f={f} />
      <Audio src={staticFile('audio/voice.wav')} />
    </AbsoluteFill>
  );
};
