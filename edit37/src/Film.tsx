import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, Easing} from 'remotion';
import edit from './edit.json';
import {WHATSAPP, INSTAGRAM} from './icons';

// Reference grammar (agency promo style): punch-in camera on every cut, bold keywords that pop in
// tilted in 3D (yellow + white, extruded), some tucked behind the speaker, a navy kinetic-type scene,
// angled 3D video panels, a zoom-blur whip, and a clean white logo end card.

const FONTS = `
@font-face{font-family:'Int';src:url(${staticFile('fonts/inter-latin-700-normal.woff2')}) format('woff2');font-weight:700;}
@font-face{font-family:'Int';src:url(${staticFile('fonts/inter-latin-900-normal.woff2')}) format('woff2');font-weight:900;}
@font-face{font-family:'Ant';src:url(${staticFile('fonts/anton-latin-400-normal.woff2')}) format('woff2');font-weight:400;}
@font-face{font-family:'Pop';src:url(${staticFile('fonts/poppins-latin-900-normal.woff2')}) format('woff2');font-weight:900;}
`;

const FPS = 30;
const VIDEO_END = edit.video;
const FG_COUNT = 1204;
const W = (i: number) => edit.words[i].s;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lin = (t: number, a: number, b: number, from = 0, to = 1, easing = Easing.out(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], {...clamp, easing});

const YEL = '#FFE21C';
const NAVY = 'radial-gradient(120% 80% at 50% 38%, #2B2F9E 0%, #161A66 45%, #0A0C33 100%)';
const OX = 580, OY = 860; // camera origin: the speaker's face

// ---------------- camera ----------------
type Seg = {on: number; off: number; z?: [number, number][]; flash?: boolean; scene?: 'navy' | 'panels' | 'end'};
const SEGS: Seg[] = [
  {on: 0, off: 2.6, z: [[0, 1.0], [2.6, 1.07]]},
  {on: 2.6, off: 5.68, z: [[2.6, 1.28], [5.68, 1.34]], flash: true},
  {on: 5.68, off: 10.5, z: [[5.68, 1.0], [10.5, 1.05]], flash: true},
  {on: 10.5, off: 15.75, z: [[10.5, 1.32], [13.05, 1.32], [13.45, 1.18], [15.75, 1.21]]},
  {on: 15.75, off: 21.25, scene: 'navy', flash: true},
  {on: 21.25, off: 25.95, scene: 'panels'},
  {on: 25.95, off: 28.55, z: [[25.95, 1.15], [28.55, 1.2]]},
  {on: 28.55, off: 30.4, z: [[28.55, 1.42], [30.4, 1.46]]},
  {on: 30.4, off: 32.75, z: [[30.4, 1.0], [32.75, 1.05]], flash: true},
  {on: 32.75, off: 35.9, z: [[32.75, 1.26], [35.9, 1.3]]},
  {on: 35.9, off: 36.75, z: [[35.9, 1.5], [36.75, 1.53]]},
  {on: 36.75, off: VIDEO_END, z: [[36.75, 1.0], [VIDEO_END, 1.06]], flash: true},
  {on: VIDEO_END, off: 99, scene: 'end'},
];
const WHIP = 25.95;
const segAt = (t: number) => SEGS.find((s) => t >= s.on && t < s.off) ?? SEGS[SEGS.length - 1];
const zoomAt = (s: Seg, t: number) => {
  const k = s.z ?? [[s.on, 1], [s.off, 1.05]];
  const base = interpolate(t, k.map((x) => x[0]), k.map((x) => x[1]), {...clamp, easing: Easing.inOut(Easing.cubic)});
  return base + 0.07 * (1 - lin(t, s.on, s.on + 0.3, 0, 1, Easing.out(Easing.quad))); // punch settle
};

// ---------------- text ----------------
type Line = [string, 'y' | 'w', number, ('ant' | 'pop')?];
type Tx = {at: number; out: number; x: number; y: number; rz?: number; ry?: number; rx?: number; lines: Line[]; back?: boolean};
const TX: Tx[] = [
  {at: 0.15, out: 1.28, x: 540, y: 330, rz: -6, ry: -14, lines: [["HI, I'M", 'w', 90, 'pop'], ['VIVEK', 'y', 200]]},
  {at: W(5), out: 2.55, x: 540, y: 640, lines: [['FOUNDER OF', 'w', 64, 'pop'], ['NEURAXINE', 'y', 215]], back: true},
  {at: W(10), out: 4.1, x: 540, y: 300, rz: -8, ry: 18, lines: [['DIGITAL', 'w', 110, 'pop'], ['ERA', 'y', 240]]},
  {at: W(21), out: 5.6, x: 540, y: 500, rz: -4, lines: [['CONNECTED', 'y', 130]]},
  {at: 5.95, out: 7.7, x: 540, y: 390, rz: -10, ry: -16, lines: [['LEKIN', 'w', 90, 'pop'], ['PROBLEM', 'y', 230]]},
  {at: W(27), out: 8.6, x: 540, y: 360, rz: 6, ry: 14, lines: [['HAR', 'w', 90, 'pop'], ['CUSTOMER', 'y', 190]]},
  {at: W(30), out: 10.4, x: 190, y: 990, rz: -90, lines: [['TIME PE', 'w', 76, 'pop'], ['REPLY', 'y', 180]]},
  {at: W(34), out: 12.3, x: 540, y: 330, rz: -7, ry: 16, lines: [['ENQUIRIES', 'y', 180], ['MANAGE', 'w', 96, 'pop']]},
  {at: W(38), out: 14.0, x: 540, y: 330, rz: 6, ry: -14, lines: [['TIME TO TIME', 'w', 72, 'pop'], ['FOLLOW-UP', 'y', 200]]},
  {at: W(44), out: 15.7, x: 540, y: 330, rz: -4, lines: [['TIME', 'y', 230], ['CONSUMING', 'w', 104, 'pop']]},
  // navy scene
  {at: 15.95, out: 17.65, x: 540, y: 330, rz: -6, ry: 10, lines: [['ISI PROBLEM KO', 'w', 74, 'pop'], ['SOLVE', 'y', 240]]},
  {at: W(57), out: 18.25, x: 540, y: 330, lines: [['NEURAXINE', 'y', 190]]},
  {at: W(60), out: 21.2, x: 540, y: 520, rz: -5, ry: 12, lines: [['AUTOMATION', 'y', 170], ['SOLUTIONS', 'w', 86, 'pop']]},
  // panels scene (text on the floor, like the reference)
  {at: 21.45, out: 23.2, x: 540, y: 1530, rx: 24, rz: -6, lines: [['TAAKI', 'w', 78, 'pop'], ['BUSINESSES', 'y', 130, 'pop']]},
  {at: W(68), out: 24.95, x: 540, y: 1530, rx: 24, rz: -6, lines: [['CUSTOMER', 'w', 96, 'pop'], ['COMMUNICATION', 'y', 100, 'pop']]},
  {at: W(70), out: 25.76, x: 540, y: 1530, rx: 24, rz: -6, lines: [['AUTOMATE', 'y', 200]]},
  {at: W(74), out: 27.35, x: 540, y: 340, rz: -8, ry: 16, lines: [['MISSED', 'w', 104, 'pop'], ['OPPORTUNITIES', 'y', 140]]},
  {at: W(77), out: 28.5, x: 540, y: 340, rz: 5, lines: [['REDUCE', 'y', 230]]},
  {at: W(80), out: 30.35, x: 540, y: 300, rz: -6, ry: -12, lines: [['HAMARA', 'w', 76, 'pop'], ['VISION', 'y', 240]]},
  {at: W(82), out: 30.35, x: 540, y: 545, rz: -6, lines: [['SIMPLE HAI', 'w', 64, 'pop']]},
  {at: W(84), out: 31.8, x: 540, y: 360, rz: -7, ry: 14, lines: [['SMARTER', 'w', 104, 'pop'], ['TECHNOLOGY', 'y', 165]]},
  {at: W(90), out: 32.7, x: 540, y: 645, lines: [['GROW', 'y', 340]], back: true},
  {at: W(94), out: 34.6, x: 540, y: 330, rz: 6, ry: -14, lines: [['BUSINESS', 'w', 104, 'pop'], ['GROWTH', 'y', 230]]},
  {at: W(100), out: 35.85, x: 540, y: 330, rz: -6, ry: 14, lines: [['SMART', 'y', 230], ['SYSTEMS', 'w', 110, 'pop']]},
  {at: W(102), out: 36.75, x: 540, y: 300, rz: -5, lines: [['NOT JUST', 'w', 84, 'pop'], ['HARD WORK', 'y', 180]]},
  {at: W(108), out: 39.95, x: 540, y: 360, rz: -6, ry: 12, lines: [['FOLLOW', 'w', 112, 'pop'], ['NEURAXINE', 'y', 205]]},
];

const charW = (f?: 'ant' | 'pop') => (f === 'pop' ? 0.74 : 0.46);
const fit = (l: Line) => Math.min(l[2], 940 / (l[0].length * charW(l[3])));
const extrude = (c: 'y' | 'w', n: number) => {
  const col = c === 'y' ? '#A88600' : '#8E8E96';
  const layers = Array.from({length: n}, (_, i) => `${(i + 1) * 0.8}px ${(i + 1)}px 0 ${col}`);
  return [...layers, '0 18px 34px rgba(0,0,0,0.5)', '0 0 28px rgba(0,0,0,0.35)'].join(',');
};

const TextPop: React.FC<{e: Tx; t: number}> = ({e, t}) => {
  if (t < e.at || t > e.out + 0.2) return null;
  const f = (t - e.at) * FPS;
  const k = lin(t, e.out, e.out + 0.17, 0, 1, Easing.in(Easing.quad));
  const s0 = spring({frame: f, fps: FPS, config: {damping: 12, stiffness: 170, mass: 0.7}});
  const drift = Math.sin(f / 20) * 4;
  return (
    <div style={{position: 'absolute', left: e.x, top: e.y + drift, transform: 'translate(-50%,-50%)', perspective: 1100, opacity: 1 - k, filter: k > 0 ? `blur(${k * 8}px)` : undefined}}>
      <div style={{transformStyle: 'preserve-3d', textAlign: 'center', whiteSpace: 'nowrap',
        transform: `rotateX(${e.rx ?? 0}deg) rotateY(${(e.ry ?? 0) + (1 - s0) * 45}deg) rotateZ(${(e.rz ?? 0) + Math.sin(f / 26) * 0.8}deg) scale(${(0.4 + 0.6 * s0) * (1 + 0.12 * k)})`}}>
        {e.lines.map((l, i) => {
          const s = spring({frame: f - i * 3, fps: FPS, config: {damping: 11, stiffness: 180, mass: 0.6}});
          const size = fit(l);
          return (
            <div key={i} style={{
              fontFamily: l[3] === 'pop' ? 'Pop' : 'Ant', fontWeight: l[3] === 'pop' ? 900 : 400, fontSize: size,
              lineHeight: l[3] === 'pop' ? 1.02 : 0.98, letterSpacing: l[3] === 'pop' ? '-0.02em' : '0.01em',
              color: l[1] === 'y' ? YEL : '#fff', textShadow: extrude(l[1], l[3] === 'pop' ? 4 : 7),
              opacity: Math.min(1, s * 1.5), transform: `translateY(${(1 - s) * 40}px) scale(${0.7 + 0.3 * s})`,
            }}>{l[0]}</div>
          );
        })}
      </div>
    </div>
  );
};

// ---------------- brand icons ----------------
const AppIcon: React.FC<{kind: 'wa' | 'ig'; size: number}> = ({kind, size}) => (
  <div style={{width: size, height: size, borderRadius: size * 0.24, display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: kind === 'wa' ? 'linear-gradient(180deg,#5CF27F 0%,#25D366 55%,#14A84A 100%)'
      : 'radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)',
    boxShadow: `0 ${size * 0.08}px ${size * 0.2}px rgba(0,0,0,0.45), inset 0 ${size * 0.03}px 0 rgba(255,255,255,0.45)`}}>
    <svg viewBox="0 0 24 24" width={size * 0.6} height={size * 0.6}><path d={kind === 'wa' ? WHATSAPP : INSTAGRAM} fill="#fff" /></svg>
  </div>
);
const IconPop: React.FC<{t: number; at: number; out: number; x: number; y: number; size: number}> = ({t, at, out, x, y, size}) => {
  if (t < at || t > out + 0.2) return null;
  const f = (t - at) * FPS;
  const s = spring({frame: f, fps: FPS, config: {damping: 10, stiffness: 160, mass: 0.7}});
  const k = lin(t, out, out + 0.17, 0, 1, Easing.in(Easing.quad));
  return (
    <div style={{position: 'absolute', left: x, top: y + Math.sin(f / 18) * 6, transform: 'translate(-50%,-50%)', perspective: 900, opacity: 1 - k}}>
      <div style={{transform: `rotateY(${(1 - s) * -70 + Math.sin(f / 22) * 8}deg) rotateZ(${-6 + (1 - s) * 20}deg) scale(${(0.3 + 0.7 * s) * (1 + 0.15 * k)})`}}>
        <AppIcon kind="wa" size={size} />
      </div>
    </div>
  );
};

// ---------------- scenes ----------------
const Video: React.FC<{hi?: boolean}> = ({hi = true}) => (
  <OffthreadVideo src={staticFile(hi ? 'clips/main_hi.mp4' : 'clips/main.mp4')} muted style={{width: 1080, height: 1920, display: 'block'}} />
);
const Fg: React.FC<{frame: number}> = ({frame}) => (
  frame < FG_COUNT ? <Img src={staticFile(`clips/fg/f${String(frame).padStart(4, '0')}.webp`)} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}} /> : null
);
const Cam: React.FC<{z: number; children: React.ReactNode}> = ({z, children}) => (
  <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: `${OX}px ${OY}px`}}>{children}</div>
);

const ROW = 'WHATSAPP AUTOMATION  •  ';
const Kinetic: React.FC<{t: number; on: number}> = ({t, on}) => {
  const f = (t - on) * FPS;
  return (
    <div style={{position: 'absolute', left: -600, right: -600, top: 820, height: 1500, perspective: 1200}}>
      <div style={{transform: 'rotateX(48deg) rotateZ(-12deg)', transformOrigin: '50% 0%'}}>
        {Array.from({length: 8}, (_, i) => {
          const dir = i % 2 ? 1 : -1;
          const x = ((f * 4.5 * dir + i * 310) % 1400) - 1400;
          return (
            <div key={i} style={{fontFamily: 'Ant', fontSize: 170, lineHeight: 1.05, whiteSpace: 'nowrap', transform: `translateX(${x}px)`,
              color: i % 2 ? 'rgba(255,255,255,0.10)' : 'transparent', WebkitTextStroke: i % 2 ? undefined : `2.5px ${YEL}`,
              opacity: lin(t, on + i * 0.04, on + 0.4 + i * 0.04)}}>{ROW.repeat(8)}</div>
          );
        })}
      </div>
    </div>
  );
};

const Navy: React.FC<{t: number; frame: number; s: Seg}> = ({t, frame, s}) => {
  const z = 1.0 + 0.05 * lin(t, s.on, s.off, 0, 1, Easing.inOut(Easing.sin));
  return (
    <AbsoluteFill style={{background: NAVY}}>
      <Kinetic t={t} on={s.on} />
      <div style={{position: 'absolute', left: OX - 520, top: 520, width: 1040, height: 1040, borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(120,110,255,0.55) 0%, rgba(80,60,220,0.18) 45%, rgba(0,0,0,0) 70%)'}} />
      <div style={{position: 'absolute', inset: 0, WebkitMaskImage: 'linear-gradient(90deg, transparent 0px, #000 150px, #000 900px, transparent 1050px)'}}>
        <Cam z={z}><Fg frame={frame} /></Cam>
      </div>
    </AbsoluteFill>
  );
};

const Panel: React.FC<{x: number; ry: number; delay: number; t: number; on: number; inner: number; ox: number}> = ({x, ry, delay, t, on, inner, ox}) => {
  const p = lin(t, on + delay, on + delay + 0.55, 0, 1, Easing.out(Easing.back(1.1)));
  const drift = lin(t, on, on + 4.7, 0, 1, Easing.linear);
  return (
    <div style={{position: 'absolute', left: x - 235, top: 330, width: 470, height: 900, perspective: 1500}}>
      <div style={{width: '100%', height: '100%', borderRadius: 26, overflow: 'hidden', border: '3px solid rgba(255,255,255,0.85)',
        boxShadow: '0 40px 80px rgba(0,0,0,0.6), 0 0 60px rgba(120,110,255,0.35)', opacity: p,
        transform: `translateZ(${(1 - p) * -600}px) translateY(${(1 - p) * 120}px) rotateY(${ry + (1 - drift) * ry * 0.3}deg)`}}>
        <div style={{position: 'absolute', left: -305 + ox, top: -470, width: 1080, height: 1920, transform: `scale(${inner})`, transformOrigin: `${OX}px ${OY}px`}}>
          <Sequence from={Math.round(on * FPS)} layout="none">
            <OffthreadVideo startFrom={Math.round(on * FPS)} src={staticFile('clips/main.mp4')} muted style={{width: 1080, height: 1920}} />
          </Sequence>
        </div>
      </div>
      {/* floor reflection */}
      <div style={{position: 'absolute', left: 0, top: 910, width: '100%', height: 160, borderRadius: 26, opacity: p * 0.25,
        background: 'linear-gradient(180deg, rgba(160,150,255,0.6), rgba(0,0,0,0))', transform: `rotateY(${ry}deg)`}} />
    </div>
  );
};
const Panels: React.FC<{t: number; s: Seg}> = ({t, s}) => (
  <AbsoluteFill style={{background: NAVY}}>
    <div style={{position: 'absolute', left: 0, right: 0, top: 1240, bottom: 0, background: 'linear-gradient(180deg, rgba(40,44,150,0.0), rgba(30,34,120,0.6))'}} />
    <Panel x={292} ry={26} delay={0} t={t} on={s.on} inner={1.0} ox={0} />
    <Panel x={790} ry={-26} delay={0.18} t={t} on={s.on} inner={1.55} ox={-40} />
  </AbsoluteFill>
);

const FollowPill: React.FC<{t: number; at: number; out: number; tap: number}> = ({t, at, out, tap}) => {
  if (t < at || t > out + 0.2) return null;
  const f = (t - at) * FPS;
  const s = spring({frame: f, fps: FPS, config: {damping: 13, stiffness: 150, mass: 0.8}});
  const k = lin(t, out, out + 0.17);
  const pressed = t >= tap;
  const press = 1 - 0.1 * Math.sin(Math.PI * lin(t, tap - 0.08, tap + 0.14, 0, 1, Easing.linear));
  return (
    <div style={{position: 'absolute', left: 540, top: 1500, transform: `translate(-50%,-50%) translateY(${(1 - s) * 160}px) scale(${0.8 + 0.2 * s})`, opacity: Math.min(1, s * 1.4) * (1 - k)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 26, padding: '22px 26px 22px 22px', borderRadius: 40, background: 'rgba(255,255,255,0.97)',
        boxShadow: '0 24px 60px rgba(0,0,0,0.45)'}}>
        <AppIcon kind="ig" size={96} />
        <div style={{fontFamily: 'Int', fontWeight: 900, fontSize: 46, color: '#111', letterSpacing: '-0.01em'}}>Neuraxine</div>
        <div style={{transform: `scale(${press})`, padding: '18px 38px', borderRadius: 22, fontFamily: 'Int', fontWeight: 700, fontSize: 38,
          background: pressed ? '#EFEFEF' : '#0095F6', color: pressed ? '#111' : '#fff'}}>{pressed ? 'Following' : 'Follow'}</div>
      </div>
    </div>
  );
};

const EndCard: React.FC<{t: number; on: number}> = ({t, on}) => {
  const f = (t - on) * FPS;
  const s = spring({frame: f - 3, fps: FPS, config: {damping: 13, stiffness: 120, mass: 0.9}});
  const w = spring({frame: f - 12, fps: FPS, config: {damping: 16, stiffness: 120}});
  const sweep = lin(t, on + 0.35, on + 1.2, -1, 1.4, Easing.inOut(Easing.cubic));
  return (
    <AbsoluteFill style={{background: 'radial-gradient(90% 60% at 50% 45%, #FFFFFF 0%, #F1F2F6 100%)', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{position: 'relative', width: 340, height: 340, borderRadius: 82, overflow: 'hidden', transform: `scale(${0.55 + 0.45 * s}) rotate(${(1 - s) * -12}deg)`, opacity: Math.min(1, s * 1.6),
        boxShadow: '0 30px 70px rgba(20,24,80,0.35), 0 0 80px rgba(140,220,40,0.25)'}}>
        <Img src={staticFile('brand/nx-tile.png')} style={{width: '100%', height: '100%', transform: 'scale(1.5)'}} />
        <div style={{position: 'absolute', top: 0, bottom: 0, width: 140, left: `${sweep * 100}%`, transform: 'skewX(-18deg)',
          background: 'linear-gradient(90deg, rgba(255,255,255,0), rgba(255,255,255,0.35), rgba(255,255,255,0))'}} />
      </div>
      <div style={{marginTop: 60, fontFamily: 'Pop', fontWeight: 900, fontSize: 112, letterSpacing: '0.04em', color: '#0E1030',
        opacity: w, transform: `translateY(${(1 - w) * 40}px)`}}>NEURA<span style={{color: '#7BC40F'}}>X</span>INE</div>
      <div style={{marginTop: 18, fontFamily: 'Int', fontWeight: 700, fontSize: 34, letterSpacing: '0.32em', color: '#6A6E85',
        opacity: lin(t, on + 0.7, on + 1.1)}}>AI AUTOMATION AGENCY</div>
    </AbsoluteFill>
  );
};

// ---------------- film ----------------
export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const s = segAt(t);
  const anyBack = TX.some((e) => e.back && t >= e.at && t <= e.out + 0.2);
  const z = s.scene ? 1 : zoomAt(s, t);

  // zoom-blur whip into the shot after the panels scene
  const wd = (t - WHIP) * FPS;
  const whip = Math.abs(wd) < 5 ? 1 - Math.abs(wd) / 5 : 0;
  const flash = s.flash ? 1 - lin(t, s.on, s.on + 0.2, 0, 1, Easing.out(Easing.quad)) : 0;
  const endFade = lin(t, VIDEO_END - 0.12, VIDEO_END + 0.1, 0, 1, Easing.linear) * (1 - lin(t, VIDEO_END + 0.1, VIDEO_END + 0.3));

  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <style>{FONTS}</style>
      <AbsoluteFill style={{filter: whip > 0 ? `blur(${whip * 16}px)` : undefined, transform: whip > 0 ? `scale(${1 + whip * 0.12}) translateY(${(wd < 0 ? -1 : 1) * whip * 70}px)` : undefined}}>
        {s.scene === 'navy' && <Navy t={t} frame={frame} s={s} />}
        {s.scene === 'panels' && <Panels t={t} s={s} />}
        {s.scene === 'end' && <EndCard t={t} on={s.on} />}
        {!s.scene && (
          <>
            <Cam z={z}><Video /></Cam>
            <AbsoluteFill style={{background: 'radial-gradient(120% 75% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)'}} />
          </>
        )}
        {/* words tucked behind the speaker */}
        {TX.filter((e) => e.back).map((e, i) => <TextPop key={`b${i}`} e={e} t={t} />)}
        {anyBack && !s.scene && <Cam z={z}><Fg frame={frame} /></Cam>}
        {TX.filter((e) => !e.back).map((e, i) => <TextPop key={`f${i}`} e={e} t={t} />)}
        <IconPop t={t} at={W(19)} out={5.6} x={540} y={250} size={210} />
        <IconPop t={t} at={W(59)} out={21.2} x={540} y={215} size={190} />
        <FollowPill t={t} at={W(109)} out={39.95} tap={38.35} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: '#fff', opacity: Math.max(flash * 0.55, endFade), pointerEvents: 'none'}} />
      <Audio src={staticFile('audio/voice.wav')} />
      <Audio src={staticFile('audio/score.wav')} volume={(f) => 0.16 * interpolate(f, [0, 10, (VIDEO_END - 0.5) * FPS, (VIDEO_END + 2.2) * FPS], [0, 1, 1, 0], clamp)} />
    </AbsoluteFill>
  );
};
