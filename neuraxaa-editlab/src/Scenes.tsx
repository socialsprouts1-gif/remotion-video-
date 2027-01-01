// The scenes. Each is a pure function of its local frame `f`; beats are tied to the voice with lineAt()/wordAt().
// Every scene runs inside a virtual camera (Cam) with punch-ins, shake and motion blur on the beats.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {BRAND, C, FONT, SCENES, VIDEO, lineAt, wordAt} from './config';
import {ease, mix, prog, rand} from './lib/anim';
import {Burst, Cam, Chars, Dust, Flash, Rise, Sweep, addShakes, clamp01, hit, punches, rgbSplit, shake} from './lib/fx';
import {Person} from './parts/People';

/** Studio backdrop: near-black, faint perspective grid, drifting light leaks, dust. */
export const Backdrop: React.FC<{f: number; glow?: number; gx?: number; gy?: number; seed?: number}> = ({f, glow = 1, gx = 50, gy = 40, seed = 1}) => (
  <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
    <AbsoluteFill style={{perspective: 900}}>
      <div style={{position: 'absolute', left: -1000, right: -1000, top: 900, height: 1800, transform: 'rotateX(72deg)', transformOrigin: '50% 0', opacity: 0.55, backgroundImage: `linear-gradient(${C.line} 2px, transparent 2px), linear-gradient(90deg, ${C.line} 2px, transparent 2px)`, backgroundSize: '120px 120px', backgroundPosition: `0 ${(f * 3) % 120}px`, maskImage: 'linear-gradient(180deg, black, transparent 80%)', WebkitMaskImage: 'linear-gradient(180deg, black, transparent 80%)'}} />
    </AbsoluteFill>
    <AbsoluteFill style={{background: `radial-gradient(circle at ${gx + Math.sin(f / 60) * 6}% ${gy + Math.cos(f / 70) * 4}%, rgba(184,240,58,${0.16 * glow}) 0%, transparent 45%)`}} />
    <AbsoluteFill style={{background: `radial-gradient(circle at ${85 - Math.sin(f / 80) * 10}% ${12 + Math.cos(f / 90) * 5}%, rgba(108,140,255,0.10) 0%, transparent 35%)`}} />
    <Dust f={f} seed={seed} />
  </AbsoluteFill>
);

/** HUD over everything: viewfinder corners, REC + timecode, series tag. */
export const Hud: React.FC<{frame: number}> = ({frame}) => {
  const s = Math.floor(frame / VIDEO.fps);
  const tc = `00:00:${String(s).padStart(2, '0')}:${String(frame % VIDEO.fps).padStart(2, '0')}`;
  const corners: React.CSSProperties[] = [
    {left: 40, top: 40, borderLeftWidth: 3, borderTopWidth: 3},
    {right: 40, top: 40, borderRightWidth: 3, borderTopWidth: 3},
    {left: 40, bottom: 40, borderLeftWidth: 3, borderBottomWidth: 3},
    {right: 40, bottom: 40, borderRightWidth: 3, borderBottomWidth: 3},
  ];
  return (
    <AbsoluteFill style={{pointerEvents: 'none', fontFamily: FONT.sans}}>
      {corners.map((c, r) => (
        <div key={r} style={{position: 'absolute', width: 56, height: 56, borderColor: 'rgba(245,246,247,0.55)', borderStyle: 'solid', borderWidth: 0, ...c}} />
      ))}
      <div style={{position: 'absolute', left: 116, top: 66, display: 'flex', alignItems: 'center', gap: 12, fontSize: 22, fontWeight: 700, letterSpacing: 3, color: C.silver}}>
        <span style={{width: 14, height: 14, borderRadius: 14, background: C.red, opacity: Math.floor(frame / 15) % 2 ? 0.25 : 1}} /> REC <span style={{color: C.muted, fontWeight: 600, letterSpacing: 1}}>{tc}</span>
      </div>
      <div style={{position: 'absolute', right: 116, top: 66, fontSize: 22, fontWeight: 700, letterSpacing: 3, color: C.muted}}>
        EDIT LAB · <span style={{color: C.lime}}>EP.{BRAND.episode}</span>
      </div>
    </AbsoluteFill>
  );
};

/** A 9:16 "video frame". dull = the forgettable start; strong = the scroll-stopping one; thumb = filler footage. */
export const Frame9: React.FC<{v: 'dull' | 'strong' | 'thumb'; i?: number; f: number; w: number; text?: number; q?: number; id: string; style?: React.CSSProperties}> = ({v, i = 0, f, w, text = 0, q = 0, id, style}) => {
  const h = (w * 16) / 9;
  if (v === 'thumb') {
    const hue = [210, 30, 280, 160, 350, 50, 190][i % 7];
    return (
      <div style={{width: w, height: h, borderRadius: w * 0.08, overflow: 'hidden', background: `linear-gradient(160deg, hsl(${hue},22%,${30 + (i % 3) * 6}%), hsl(${hue},16%,14%))`, position: 'relative', ...style}}>
        <div style={{position: 'absolute', left: '50%', top: '42%', width: w * 0.26, height: w * 0.26, borderRadius: '50%', transform: 'translate(-50%,-50%)', background: `hsl(${hue},10%,58%)`, opacity: 0.6}} />
        <div style={{position: 'absolute', left: '50%', bottom: 0, width: w * 0.66, height: h * 0.34, borderRadius: `${w * 0.3}px ${w * 0.3}px 0 0`, transform: 'translateX(-50%)', background: `hsl(${hue},10%,48%)`, opacity: 0.6}} />
      </div>
    );
  }
  const strong = v === 'strong';
  return (
    <div style={{width: w, height: h, borderRadius: w * 0.07, overflow: 'hidden', position: 'relative', background: strong ? 'radial-gradient(circle at 50% 30%, #FF7A45 0%, #B8323A 45%, #2A0F2E 100%)' : 'linear-gradient(180deg, #3B3C42, #26272B)', ...style}}>
      <svg width={w} height={h} viewBox="0 0 360 640" style={{position: 'absolute', inset: 0, filter: strong ? 'none' : 'grayscale(0.7) brightness(0.75)'}}>
        {!strong && (
          <g>
            <rect x={0} y={420} width={360} height={220} fill="#2E2F34" />
            <rect x={40} y={120} width={90} height={140} rx={4} fill="#4A4B52" />
            <rect x={250} y={300} width={14} height={130} fill="#55565C" />
            <path d="M 225 300 L 290 300 L 280 270 L 235 270 Z" fill="#6A6B70" />
          </g>
        )}
        <Person kind="aarav" id={id} f={f} x={strong ? 180 : 150} y={strong ? 900 : 640} s={strong ? 0.92 : 0.42} expr={strong ? 'surprised' : 'neutral'} look={strong ? 0 : 0.6} armL={[8, 4]} armR={[8, 4]} breath />
      </svg>
      {strong && text > 0 && (
        <div style={{position: 'absolute', left: w * 0.07, right: w * 0.07, top: h * 0.07, fontFamily: FONT.display, fontWeight: 900, lineHeight: 0.95, letterSpacing: -1, color: '#fff', textShadow: '0 6px 24px rgba(0,0,0,0.4)'}}>
          <div style={{fontSize: w * 0.15, opacity: clamp01(text * 3), transform: `scale(${mix(clamp01(text * 2), 1.6, 1)})`, transformOrigin: '0 50%'}}>14 HOURS.</div>
          <div style={{position: 'relative', display: 'inline-block', fontSize: w * 0.15, marginTop: w * 0.02, opacity: clamp01(text * 2.5 - 0.6), transform: `scale(${mix(clamp01(text * 2 - 0.6), 1.6, 1)})`, transformOrigin: '0 50%'}}>
            <div style={{position: 'absolute', left: -w * 0.02, right: -w * 0.02, top: '8%', bottom: '2%', background: C.lime, transformOrigin: '0 50%', transform: `scaleX(${clamp01(text * 2 - 1)})`}} />
            <span style={{position: 'relative', color: text > 0.75 ? '#101010' : '#fff'}}>0 VIEWS.</span>
          </div>
        </div>
      )}
      {strong && q > 0 && (
        <div style={{position: 'absolute', left: w * 0.07, right: w * 0.07, bottom: h * 0.06, padding: `${w * 0.03}px ${w * 0.04}px`, borderRadius: w * 0.04, background: 'rgba(0,0,0,0.55)', color: '#fff', fontFamily: FONT.sans, fontWeight: 700, fontSize: w * 0.055, opacity: q, transform: `translateY(${(1 - q) * 20}px)`}}>
          So what went wrong <span style={{color: C.lime}}>in frame 1?</span>
        </div>
      )}
    </div>
  );
};

const Brackets: React.FC<{p: number; c?: string; pad?: number; size?: number}> = ({p, c = C.lime, pad = 14, size = 34}) => {
  const o = mix(p, 60, 0);
  const pos: React.CSSProperties[] = [
    {left: -pad - o, top: -pad - o, borderLeftWidth: 4, borderTopWidth: 4},
    {right: -pad - o, top: -pad - o, borderRightWidth: 4, borderTopWidth: 4},
    {left: -pad - o, bottom: -pad - o, borderLeftWidth: 4, borderBottomWidth: 4},
    {right: -pad - o, bottom: -pad - o, borderRightWidth: 4, borderBottomWidth: 4},
  ];
  return (
    <>
      {pos.map((s, k) => (
        <div key={k} style={{position: 'absolute', width: size, height: size, borderColor: c, borderStyle: 'solid', borderWidth: 0, opacity: p, ...s}} />
      ))}
    </>
  );
};

// ── 1 · Hook ───────────────────────────────────────────────────────────────
// A letterbox splits open on 3-D type, the camera dives through the "O" into a 3-D edit timeline,
// which gets hit with the USELESS stamp (flash, shake, RGB split, shockwave).
export const Hook: React.FC<{f: number}> = ({f}) => {
  const b1 = lineAt('hook', 1);
  const edit = wordAt('hook', 1, 2);
  const u = wordAt('hook', 1, 6);
  const line = prog(f, 0, 9, ease.out);
  const open = prog(f, 6, 16, ease.out);
  const reveal = prog(f, 28, 16, ease.inOut);
  const dive = prog(f, b1 - 14, 14, ease.in);
  const tl = prog(f, b1 - 4, 22, ease.out);
  const orbit = prog(f, b1 - 4, u - b1 + 4, ease.soft);
  const dead = prog(f, u, 8, ease.out);
  const flat = prog(f, u, 10, ease.out);
  const tracks = [
    {c: '#6C8CFF', n: 7},
    {c: '#B8F03A', n: 5},
    {c: '#FF8A4C', n: 6},
    {c: '#C084FC', n: 4},
  ];
  const ph = mix(prog(f, b1, u - b1, ease.inOut), 0.06, 0.82);
  const stampP = prog(f, u, 7, ease.out);
  return (
    <AbsoluteFill>
      <Backdrop f={f} gy={35} />
      <Cam
        f={f}
        keys={[{at: 0, s: 1.14, r: -2}, {at: b1 - 14, s: 1, r: 0}, {at: b1, s: 1}, {at: u - 2, s: 1.05, r: 1}, {at: u + 30, s: 1.0, r: 0}]}
        punch={punches(f, [edit], 0.05) + punches(f, [u], 0.12, 20)}
        shake={shake(f, u, 26, 18)}
        rgb={hit(f, u, 14, 12)}
      >
        {/* phase A: letterbox opens on 3-D type, then the camera dives through */}
        {dive < 1 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 560, height: 640, transform: `scale(${mix(dive, 1, 11)})`, transformOrigin: '33% 22%', opacity: 1 - prog(f, b1 - 5, 5), filter: dive > 0 ? `blur(${dive * 8}px)` : undefined}}>
            <div style={{position: 'absolute', inset: 0, clipPath: `inset(${(1 - open) * 50}% 0 ${(1 - open) * 50}% 0)`, padding: '40px 80px'}}>
              <Chars text="MOST" f={f} at={6} stagger={2} style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 220, lineHeight: 0.9, letterSpacing: -8, color: C.white}} />
              <Chars text="EDITORS" f={f} at={12} stagger={1.6} style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 220, lineHeight: 0.9, letterSpacing: -8, color: C.white}} />
              <div style={{position: 'relative', display: 'inline-block', marginTop: 30}}>
                <div style={{fontFamily: FONT.serif, fontStyle: 'italic', fontSize: 140, color: C.lime, lineHeight: 1, opacity: prog(f, 20, 6)}}>won’t tell you</div>
                <div style={{position: 'absolute', left: -12, right: -12, top: 12, bottom: 0, background: C.white, transformOrigin: '100% 50%', transform: `scaleX(${1 - reveal})`, opacity: prog(f, 18, 4)}} />
              </div>
            </div>
            {[0, 1].map((k) => (
              <div key={k} style={{position: 'absolute', left: 60, right: 60, top: 320 + (k ? 1 : -1) * open * 318, height: 4, background: C.lime, boxShadow: `0 0 24px ${C.lime}`, transform: `scaleX(${line})`, opacity: 1 - prog(f, 40, 20) * 0.7}} />
            ))}
          </div>
        )}
        {/* phase B: the 3-D timeline */}
        <div style={{position: 'absolute', inset: 0, perspective: 1600, opacity: tl}}>
          <div style={{position: 'absolute', left: 60, right: 60, top: 560, height: 720, transform: `translateZ(${mix(tl, -1200, 0)}px) rotateX(${mix(flat, mix(orbit, 34, 14), 0)}deg) rotateY(${mix(flat, mix(orbit, -22, 10), 0)}deg) rotateZ(${mix(flat, mix(orbit, -7, -2), 0)}deg)`, borderRadius: 28, background: C.panel, border: `1px solid ${C.line}`, boxShadow: `0 60px 140px rgba(0,0,0,0.7), 0 0 0 1px rgba(184,240,58,${0.25 * (1 - dead)})`, overflow: 'hidden', filter: `grayscale(${dead}) brightness(${1 - dead * 0.4})`, fontFamily: FONT.sans}}>
            <div style={{display: 'flex', justifyContent: 'space-between', padding: '26px 30px', fontSize: 24, fontWeight: 700, color: C.silver}}>
              <span>FINAL_EDIT_v12.mp4</span>
              <span style={{color: C.muted}}>Edit time 14:{String(32 + Math.floor(prog(f, b1, u - b1) * 27)).padStart(2, '0')}:08</span>
            </div>
            <div style={{height: 210, margin: '0 30px', borderRadius: 14, background: 'linear-gradient(120deg, #2B2140, #1A2A3A 60%, #3A2A1A)', position: 'relative', overflow: 'hidden'}}>
              {Array.from({length: 7}).map((_, i) => (
                <div key={i} style={{position: 'absolute', left: `${i * 15}%`, top: 0, bottom: 0, width: '14%', background: `hsl(${200 + i * 25}, 40%, ${24 + (i % 3) * 5}%)`, borderRight: '2px solid rgba(0,0,0,0.3)', transform: `scaleY(${prog(f, b1 + i * 2, 10, ease.out)})`}} />
              ))}
            </div>
            <div style={{position: 'relative', margin: '24px 30px 0'}}>
              {tracks.map((t, r) => (
                <div key={r} style={{position: 'relative', height: 74, marginBottom: 12, borderRadius: 10, background: '#1E1E24'}}>
                  {Array.from({length: t.n}).map((_, k) => {
                    const x = (k / t.n) * 100 + rand(r * 9 + k) * 3;
                    const wdt = (1 / t.n) * 100 - 2 - rand(r * 3 + k) * 4;
                    const p = prog(f, b1 + r * 3 + k * 1.5, 12, ease.out);
                    return (
                      <div key={k} style={{position: 'absolute', left: `${x}%`, width: `${wdt}%`, top: 8, bottom: 8, borderRadius: 8, background: t.c, opacity: 0.9 * p, transform: `scaleX(${p}) translateY(${(1 - p) * -30}px)`, transformOrigin: '0 50%'}}>
                        {r === 2 && (
                          <svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 40">
                            {Array.from({length: 20}).map((__, j) => {
                              const hh = 4 + Math.abs(Math.sin(f / 4 + j + k)) * 14;
                              return <rect key={j} x={j * 5} y={20 - hh} width={3} height={hh * 2} fill="rgba(0,0,0,0.35)" />;
                            })}
                          </svg>
                        )}
                        {r === 3 && <div style={{position: 'absolute', left: '40%', top: '50%', width: 14, height: 14, background: '#fff', transform: 'translate(-50%,-50%) rotate(45deg)'}} />}
                      </div>
                    );
                  })}
                </div>
              ))}
              <div style={{position: 'absolute', left: `${ph * 100}%`, top: -10, bottom: -10, width: 4, background: dead > 0 ? C.red : C.lime, boxShadow: `0 0 24px ${dead > 0 ? C.red : C.lime}`}} />
            </div>
          </div>
        </div>
        {/* the stamp */}
        {f >= u && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 820, textAlign: 'center', transform: `scale(${mix(stampP, 3.2, 1)}) rotate(${mix(stampP, -14, -6)}deg)`, opacity: clamp01(stampP * 3), filter: rgbSplit(hit(f, u, 16, 14)) || undefined}}>
            <span style={{display: 'inline-block', padding: '12px 44px', border: `12px solid ${C.red}`, borderRadius: 20, color: C.red, fontFamily: FONT.display, fontWeight: 900, fontSize: 160, letterSpacing: 4, background: 'rgba(9,9,11,0.6)', boxShadow: `0 0 80px rgba(255,77,61,${0.5 * (1 - prog(f, u, 30))})`}}>USELESS</span>
          </div>
        )}
        <Burst f={f} at={u + 2} x={540} y={920} color={C.red} r={520} n={22} />
      </Cam>
      <Flash f={f} at={u} dur={5} />
    </AbsoluteFill>
  );
};

const IconTransition: React.FC<{f: number}> = ({f}) => {
  const t = (f % 40) / 40;
  return (
    <svg width={120} height={120} viewBox="0 0 120 120">
      <rect x={14} y={24} width={92} height={72} rx={10} fill="#3A3F55" />
      <clipPath id="tw">
        <rect x={14} y={24} width={92 * t} height={72} rx={10} />
      </clipPath>
      <rect x={14} y={24} width={92} height={72} rx={10} fill="#6C8CFF" clipPath="url(#tw)" />
      <line x1={14 + 92 * t} y1={18} x2={14 + 92 * t} y2={102} stroke="#fff" strokeWidth={4} />
    </svg>
  );
};
const IconSound: React.FC<{f: number}> = ({f}) => (
  <svg width={120} height={120} viewBox="0 0 120 120">
    {Array.from({length: 11}).map((_, i) => {
      const hgt = 12 + Math.abs(Math.sin(f / 5 + i * 0.8)) * 70;
      return <rect key={i} x={10 + i * 9.5} y={60 - hgt / 2} width={6} height={hgt} rx={3} fill="#FF8A4C" />;
    })}
  </svg>
);
const IconAnim: React.FC<{f: number}> = ({f}) => {
  const t = (f % 50) / 50;
  const x = 14 + t * 92;
  const y = 96 - (1 - Math.pow(1 - t, 3)) * 72;
  return (
    <svg width={120} height={120} viewBox="0 0 120 120">
      <path d="M 14 96 C 50 96 60 24 106 24" stroke="#C084FC" strokeWidth={5} fill="none" />
      <rect x={8} y={90} width={12} height={12} fill="#fff" transform="rotate(45 14 96)" />
      <rect x={100} y={18} width={12} height={12} fill="#fff" transform="rotate(45 106 24)" />
      <circle cx={x} cy={y} r={8} fill="#C084FC" />
    </svg>
  );
};

// ── 2 · Truth ──────────────────────────────────────────────────────────────
// Cards fly into a 3-D stack on their words, get struck through, then drop away under a "NOT FIRST." slam.
export const Truth: React.FC<{f: number}> = ({f}) => {
  const ats = [wordAt('truth', 0, 5), wordAt('truth', 0, 6), wordAt('truth', 0, 9)];
  const no = wordAt('truth', 0, 11);
  const slam = no - 4;
  const cards = [
    {label: 'Transitions', sub: '42 custom wipes', Icon: IconTransition, c: '#6C8CFF'},
    {label: 'Sound design', sub: '118 SFX layers', Icon: IconSound, c: '#FF8A4C'},
    {label: 'Crazy animations', sub: '300+ keyframes', Icon: IconAnim, c: '#C084FC'},
  ];
  const orbit = prog(f, 0, no + 10, ease.soft);
  return (
    <AbsoluteFill>
      <Backdrop f={f} gy={50} seed={2} />
      <Cam f={f} keys={[{at: 0, s: 1.08, r: 2}, {at: ats[2] + 4, s: 1, r: 0}, {at: slam, s: 1.04}]} punch={punches(f, ats.map((a) => a - 2), 0.035) + punches(f, [slam], 0.1, 18)} shake={shake(f, slam, 20, 16)} rgb={hit(f, slam, 12, 10)}>
        <div style={{position: 'absolute', left: 90, top: 250, fontFamily: FONT.sans, fontSize: 26, fontWeight: 800, letterSpacing: 6, color: C.muted}}>
          <Rise f={f} at={2}>WHAT VIEWERS SEE FIRST</Rise>
        </div>
        <div style={{position: 'absolute', inset: 0, perspective: 1500}}>
          <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateX(${mix(orbit, 16, 6)}deg) rotateY(${mix(orbit, -24, -8)}deg)`}}>
            {cards.map((c, i) => {
              const p = prog(f, ats[i] - 5, 16, ease.out);
              const s = prog(f, no - 16 + i * 3, 8, ease.inOut);
              const fall = prog(f, slam - 2 + i * 2, 14, ease.in);
              return (
                <div key={c.label} style={{position: 'absolute', left: 90, right: 90, top: 470 + i * 270, height: 230, borderRadius: 32, background: C.panel, border: `1px solid ${C.line}`, display: 'flex', alignItems: 'center', gap: 34, padding: '0 40px', opacity: p * (1 - fall), transform: `translateX(${(1 - p) * 800}px) translateZ(${(1 - p) * -500 + i * 30}px) rotateY(${(1 - p) * -80}deg) translateY(${fall * 1300}px) rotateZ(${fall * (i % 2 ? 16 : -18)}deg) rotateX(${fall * 50}deg)`, filter: `grayscale(${s})`, fontFamily: FONT.sans, boxShadow: `0 30px 80px rgba(0,0,0,0.5), 0 0 0 ${2 * p * (1 - s)}px ${c.c}55`}}>
                  <c.Icon f={f} />
                  <div>
                    <div style={{fontFamily: FONT.display, fontWeight: 800, fontSize: 58, color: C.white, letterSpacing: -1}}>{c.label}</div>
                    <div style={{fontSize: 26, color: C.muted, marginTop: 4}}>{c.sub}</div>
                  </div>
                  <div style={{position: 'absolute', left: 30, right: 30, top: '50%', height: 9, borderRadius: 8, background: C.red, boxShadow: `0 0 20px ${C.red}`, transformOrigin: '0 50%', transform: `scaleX(${s}) rotate(-2deg)`}} />
                </div>
              );
            })}
          </div>
        </div>
        {f >= slam - 2 && (
          <div style={{position: 'absolute', left: 80, right: 80, top: 640, textAlign: 'center'}}>
            <Chars text="NOT" f={f} at={slam - 2} stagger={2} style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 300, letterSpacing: -12, lineHeight: 0.9, color: C.white}} />
            <Rise f={f} at={slam + 4} style={{fontFamily: FONT.serif, fontStyle: 'italic', fontSize: 220, color: C.red, lineHeight: 1}}>
              first.
            </Rise>
          </div>
        )}
        <Burst f={f} at={slam} x={540} y={820} color={C.red} r={480} />
      </Cam>
      <Flash f={f} at={slam} dur={4} max={0.5} />
    </AbsoluteFill>
  );
};

// ── 3 · One frame ──────────────────────────────────────────────────────────
// A 3-D filmstrip streaks past with motion blur, brakes hard on "ONE", swings flat to camera,
// and one frame lifts out. A perimeter timer then runs around it while the verdict needle drifts to SCROLL.
export const FrameScene: React.FC<{f: number}> = ({f}) => {
  const one = wordAt('frame', 0, 2);
  const dec = wordAt('frame', 1, 3);
  const chance = wordAt('frame', 1, 10);
  const travelAt = (x: number) => (1 - Math.pow(1 - clamp01(x / one), 3)) * 2600;
  const travel = travelAt(f);
  const speed = Math.abs(travel - travelAt(f - 1));
  const face = prog(f, one, 22, ease.inOut);
  const lift = prog(f, one, 18, ease.out);
  const ring = clamp01((f - dec) / 46);
  const verdict = prog(f, chance - 6, 16, ease.inOut);
  const FW = 230;
  const gap = 30;
  const center = 9;
  const heroW = FW * 1.75;
  const heroH = (heroW * 16) / 9;
  const per = 2 * (heroW + heroH);
  return (
    <AbsoluteFill>
      <Backdrop f={f} gy={45} glow={0.6 + lift * 0.8} seed={3} />
      <Cam f={f} keys={[{at: 0, s: 1.18, r: -4}, {at: one, s: 1, r: 0}, {at: dec, s: 1.0}, {at: dec + 50, s: 1.07}]} punch={punches(f, [one], 0.1, 18) + punches(f, [dec, chance], 0.04)} shake={shake(f, one, 14, 12)} rgb={hit(f, one, 10, 10)}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: FONT.display, fontWeight: 900, fontSize: 220, letterSpacing: -6, color: 'transparent', WebkitTextStroke: `3px rgba(184,240,58,${0.4 * lift})`, transform: `scale(${mix(lift, 0.7, 1)}) translateY(${(1 - lift) * 40}px)`}}>
          1&nbsp;&nbsp;FRAME
        </div>
        <div style={{position: 'absolute', inset: 0, perspective: 1300}}>
          <div style={{position: 'absolute', inset: 0, transformStyle: 'preserve-3d', transform: `rotateY(${mix(face, -34, 0)}deg) rotateX(${mix(face, 12, 0)}deg) translateZ(${mix(face, -200, 0)}px)`}}>
            <div style={{position: 'absolute', left: -400, right: -400, top: 760, height: FW * 1.78 + 90, background: '#050506', opacity: 1 - lift * 0.6, filter: speed > 4 ? `blur(${Math.min(10, speed * 0.12)}px)` : undefined}}>
              {[0, 1].map((r) => (
                <div key={r} style={{position: 'absolute', left: 0, right: 0, top: r ? FW * 1.78 + 60 : 10, height: 22, backgroundImage: 'linear-gradient(90deg, #2A2A30 0 26px, transparent 26px 48px)', backgroundSize: '48px 22px', backgroundPosition: `${-travel % 48}px 0`}} />
              ))}
            </div>
            {Array.from({length: 14}).map((_, i) => {
              const x = 540 - FW / 2 + (i - center) * (FW + gap) + 2600 - travel;
              if (x < -FW - 500 || x > 1500) return null;
              const hero = i === center;
              if (hero) return null;
              return (
                <div key={i} style={{position: 'absolute', left: x, top: 805, opacity: 1 - lift * 0.8, filter: `blur(${Math.min(12, speed * 0.14) + lift * 6}px)`}}>
                  <Frame9 v="thumb" i={i} f={f} w={FW} id={`t${i}`} />
                </div>
              );
            })}
            {/* hero frame */}
            <div style={{position: 'absolute', left: 540 - FW / 2 + 2600 - travel, top: mix(lift, 805, 690), width: FW, transform: `scale(${mix(lift, 1, 1.75)}) translateZ(${lift * 80}px)`, transformOrigin: '50% 30%', filter: speed > 4 ? `blur(${Math.min(12, speed * 0.14)}px)` : undefined, zIndex: 5}}>
              <Frame9 v="dull" f={f} w={FW} id="fr-hero" style={{boxShadow: `0 40px 100px rgba(0,0,0,0.7), 0 0 ${60 * lift}px rgba(184,240,58,${0.35 * lift})`}} />
              {lift > 0 && <Brackets p={lift} pad={10} size={26} />}
              {lift > 0 && <div style={{position: 'absolute', left: 0, right: 0, top: -40, textAlign: 'center', fontFamily: FONT.sans, fontSize: 13, fontWeight: 800, letterSpacing: 3, color: C.lime, opacity: lift}}>FRAME 001</div>}
            </div>
          </div>
        </div>
        {/* perimeter timer around the lifted frame */}
        {f >= dec - 2 && (
          <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
            <rect x={540 - heroW / 2 - 22} y={690 - 22 + (heroH - (FW * 16) / 9) * -0.3 * 0} width={heroW + 44} height={heroH + 44} rx={36} fill="none" stroke={ring > 0.8 ? C.red : C.lime} strokeWidth={6} strokeDasharray={per + 176} strokeDashoffset={(per + 176) * (1 - ring)} style={{filter: `drop-shadow(0 0 12px ${ring > 0.8 ? C.red : C.lime})`}} opacity={prog(f, dec - 2, 6)} />
          </svg>
        )}
        {f >= dec - 4 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 1460, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 40, fontFamily: FONT.sans, opacity: prog(f, dec - 4, 8)}}>
            <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 80, color: C.white, width: 200, textAlign: 'right', fontVariantNumeric: 'tabular-nums'}}>{(ring * 1.0).toFixed(1)}s</div>
            <div style={{position: 'relative', width: 460, height: 84, borderRadius: 84, background: C.panel, border: `1px solid ${C.line}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 34px', fontSize: 26, fontWeight: 800, letterSpacing: 4}}>
              <span style={{color: verdict > 0.5 ? C.red : C.muted, position: 'relative', zIndex: 2}}>SCROLL</span>
              <span style={{color: verdict > 0.5 ? C.muted : C.lime, position: 'relative', zIndex: 2}}>STAY</span>
              <div style={{position: 'absolute', top: 8, bottom: 8, width: 210, left: mix(verdict, 242, 8) + Math.sin(f / 3) * 30 * (1 - verdict) * clamp01((f - dec) / 6), borderRadius: 70, background: verdict > 0.5 ? 'rgba(255,77,61,0.22)' : 'rgba(184,240,58,0.18)', border: `2px solid ${verdict > 0.5 ? C.red : C.lime}`}} />
            </div>
          </div>
        )}
        <Burst f={f} at={one} x={540} y={960} r={560} n={26} />
      </Cam>
      <Flash f={f} at={one} dur={5} max={0.6} />
    </AbsoluteFill>
  );
};

// ── 4 · Problem ────────────────────────────────────────────────────────────
// Bars on a tilted 3-D board with a spinning clock behind; the camera dives into the 5-minute sliver,
// pulls back, and 80× slams in.
export const Problem: React.FC<{f: number}> = ({f}) => {
  const hrs = wordAt('problem', 0, 3);
  const b1 = lineAt('problem', 1);
  const five = wordAt('problem', 1, 2);
  const big = five + 30;
  const g1 = prog(f, hrs - 6, 54, ease.inOut);
  const g2 = prog(f, five - 2, 14, ease.out);
  const ratio = prog(f, big, 12, ease.out);
  const minsAt = (x: number) => mix(prog(x, hrs - 6, 54, ease.inOut), 0, 400);
  const mins = Math.round(minsAt(f));
  const tilt = prog(f, 0, b1, ease.soft);
  const spin = minsAt(f) * 6;
  return (
    <AbsoluteFill>
      <Backdrop f={f} gy={60} glow={0.5} seed={4} />
      <Cam
        f={f}
        keys={[{at: 0, s: 1.06}, {at: hrs, s: 1}, {at: five - 4, s: 1}, {at: five + 8, s: 1.5, x: 560, y: 60, r: -2}, {at: big - 6, s: 1.5, x: 560, y: 60, r: -2}, {at: big + 4, s: 1, x: 0, y: 0, r: 0}]}
        punch={punches(f, [hrs], 0.04) + punches(f, [big], 0.12, 18)}
        shake={addShakes(shake(f, big, 24, 16))}
        rgb={hit(f, big, 14, 12)}
      >
        {/* clock */}
        <svg width={900} height={900} viewBox="-450 -450 900 900" style={{position: 'absolute', left: 340, top: 120, opacity: 0.22 + g1 * 0.15}}>
          {Array.from({length: 60}).map((_, i) => (
            <line key={i} x1={0} y1={-400} x2={0} y2={i % 5 ? -380 : -350} stroke={i % 5 ? C.line : C.silver} strokeWidth={i % 5 ? 3 : 6} transform={`rotate(${i * 6})`} />
          ))}
          <line x1={0} y1={0} x2={0} y2={-330} stroke={C.lime} strokeWidth={8} strokeLinecap="round" transform={`rotate(${spin})`} style={{filter: `drop-shadow(0 0 10px ${C.lime})`}} />
          <line x1={0} y1={0} x2={0} y2={-220} stroke={C.white} strokeWidth={12} strokeLinecap="round" transform={`rotate(${spin / 12})`} />
          <circle r={14} fill={C.white} />
        </svg>
        <div style={{position: 'absolute', left: 90, top: 300, fontFamily: FONT.sans, fontSize: 26, fontWeight: 800, letterSpacing: 6, color: C.muted}}>
          <Rise f={f} at={2}>WHERE THE TIME GOES</Rise>
        </div>
        <div style={{position: 'absolute', inset: 0, perspective: 1600}}>
          <div style={{position: 'absolute', inset: 0, transform: `rotateX(${mix(tilt, 26, 6)}deg) rotateY(${mix(tilt, -16, -4)}deg)`, transformOrigin: '50% 40%'}}>
            {[
              {label: 'Editing the whole video', val: `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m`, w: 900 * g1, col: 'linear-gradient(90deg, #3A3F55, #6C8CFF)', at: 0, top: 420, blurV: Math.abs(minsAt(f) - minsAt(f - 1))},
              {label: 'Deciding how it starts', val: `${Math.round(5 * g2)} min`, w: 14 * g2, col: C.lime, at: b1 - 6, top: 760, blurV: 0},
            ].map((r) => {
              const p = prog(f, r.at, 14);
              return (
                <div key={r.label} style={{position: 'absolute', left: 90, right: 90, top: r.top, opacity: p, transform: `translateY(${(1 - p) * 60}px)`, fontFamily: FONT.sans}}>
                  <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
                    <span style={{fontSize: 34, fontWeight: 700, color: C.silver}}>{r.label}</span>
                    <span style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 76, color: C.white, fontVariantNumeric: 'tabular-nums', filter: r.blurV > 3 ? `blur(${Math.min(4, r.blurV * 0.2)}px)` : undefined}}>{r.val}</span>
                  </div>
                  <div style={{marginTop: 18, height: 110, borderRadius: 22, background: C.panel, border: `1px solid ${C.line}`, overflow: 'hidden', position: 'relative'}}>
                    <div style={{width: r.w, height: '100%', borderRadius: 22, background: r.col, boxShadow: r.col === C.lime ? `0 0 ${30 + Math.sin(f / 4) * 12}px ${C.lime}` : 'none'}} />
                    {r.col !== C.lime && <div style={{position: 'absolute', top: 0, bottom: 0, left: r.w - 120, width: 120, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.35))', opacity: g1 < 1 ? 1 : 0}} />}
                  </div>
                </div>
              );
            })}
            {/* magnifier ring on the sliver */}
            {f >= five && f < big && <div style={{position: 'absolute', left: 52, top: 832, width: 100, height: 100, borderRadius: 100, border: `4px solid ${C.lime}`, opacity: prog(f, five + 4, 8) * (1 - prog(f, big - 6, 6)), transform: `scale(${mix(prog(f, five + 4, 12), 2.2, 1)})`}} />}
          </div>
        </div>
        <div style={{position: 'absolute', left: 90, right: 90, top: 1060, opacity: clamp01(ratio * 3)}}>
          <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 280, letterSpacing: -12, lineHeight: 0.9, color: C.white, transform: `scale(${mix(ratio, 2.6, 1)})`, transformOrigin: '20% 60%'}}>
            80<span style={{color: C.red}}>×</span>
          </div>
          <Rise f={f} at={big + 6} style={{fontFamily: FONT.serif, fontStyle: 'italic', fontSize: 64, color: C.silver, marginTop: 8}}>
            more time on the middle than the start.
          </Rise>
        </div>
        <Burst f={f} at={big} x={330} y={1180} color={C.red} r={460} />
      </Cam>
      <Flash f={f} at={big} dur={4} max={0.45} />
    </AbsoluteFill>
  );
};

// ── 5 · Solution ───────────────────────────────────────────────────────────
// The camera orbits an empty frame slot. Step 1: a 3-D cover-flow ring of clips spins and locks the best
// visual into the slot. Step 2: the statement slams on. Step 3: a 3-D "?" spins in and the curiosity meter fills.
export const Solution: React.FC<{f: number}> = ({f}) => {
  const s1 = lineAt('solution', 1);
  const s2 = lineAt('solution', 2);
  const s3 = lineAt('solution', 3);
  const step = f < s1 ? 0 : f < s2 ? 1 : f < s3 ? 2 : 3;
  const lock = s1 + 34;
  const spinT = clamp01((f - s1 + 6) / (lock - s1 + 6));
  const ringAngle = (1 - Math.pow(1 - spinT, 3)) * 720;
  const ringIn = prog(f, s1 - 6, 12, ease.out);
  const ringOut = prog(f, lock, 10, ease.in);
  const landed = prog(f, lock, 10, ease.out);
  const slam = s2 + 6;
  const text = clamp01((f - slam) / 22);
  const q = prog(f, s3 + 24, 14, ease.out);
  const qm = prog(f, s3 + 4, 22, ease.out);
  const meter = prog(f, s3 + 14, 40, ease.inOut);
  const CW = 470;
  const CH = (CW * 16) / 9;
  const steps = ['Most interesting visual', 'Strongest statement', 'Open a question'];
  const N = 10;
  return (
    <AbsoluteFill>
      <Backdrop f={f} gx={62} gy={45} glow={0.5 + landed * 0.7} seed={5} />
      <Cam
        f={f}
        keys={[{at: 0, s: 1.1, ry: 0}, {at: s1, s: 1, ry: -5}, {at: s2, s: 1.0, ry: 4, x: -20}, {at: s3, s: 1, ry: -3, x: 0}, {at: s3 + 80, s: 1.05, ry: 0}]}
        punch={punches(f, [lock], 0.06) + punches(f, [slam], 0.09, 18) + punches(f, [s3 + 4], 0.05)}
        shake={addShakes(shake(f, slam, 14, 12), shake(f, lock, 8, 10))}
        rgb={hit(f, slam, 10, 10)}
      >
        <div style={{position: 'absolute', left: 80, top: 220}}>
          <Rise f={f} at={0} style={{fontFamily: FONT.sans, fontSize: 26, fontWeight: 800, letterSpacing: 6, color: C.lime}}>
            TRY THIS INSTEAD
          </Rise>
          <div style={{display: 'flex', gap: 22, alignItems: 'baseline'}}>
            <Rise f={f} at={4} style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 96, letterSpacing: -3, color: C.white, lineHeight: 1}}>
              Build the
            </Rise>
            <Rise f={f} at={9} style={{fontFamily: FONT.serif, fontStyle: 'italic', fontSize: 104, color: C.lime, lineHeight: 1}}>
              first frame.
            </Rise>
          </div>
        </div>
        {/* step rail */}
        {steps.map((t, i) => {
          const at = [s1, s2, s3][i];
          const on = step === i + 1;
          const done = step > i + 1;
          const p = prog(f, at - 6, 12);
          return (
            <div key={t} style={{position: 'absolute', left: 70, top: 620 + i * 210, width: 290, fontFamily: FONT.sans, opacity: 0.3 + p * 0.7, transform: `translateX(${on ? 12 : 0}px)`}}>
              <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 68, color: on || done ? C.lime : C.muted, lineHeight: 1, textShadow: on ? `0 0 30px ${C.lime}` : undefined}}>0{i + 1}</div>
              <div style={{fontSize: 28, fontWeight: 700, color: on ? C.white : C.silver, marginTop: 6, lineHeight: 1.2}}>{t}</div>
              <div style={{marginTop: 12, height: 4, width: 220, background: C.line, borderRadius: 4}}>
                <div style={{height: 4, width: 220 * (done ? 1 : on ? clamp01((f - at) / 50) : 0), background: C.lime, borderRadius: 4, boxShadow: `0 0 10px ${C.lime}`}} />
              </div>
            </div>
          );
        })}
        {/* cover-flow ring */}
        {f >= s1 - 6 && ringOut < 1 && (
          <div style={{position: 'absolute', left: 635, top: 520 + CH / 2, perspective: 1400, opacity: ringIn * (1 - ringOut)}}>
            <div style={{position: 'absolute', transformStyle: 'preserve-3d', transform: `rotateX(-6deg) rotateY(${-ringAngle}deg)`}}>
              {Array.from({length: N}).map((_, i) => {
                const a = (i * 360) / N;
                const eff = ((a - ringAngle) % 360) * (Math.PI / 180);
                const front = Math.cos(eff);
                const sw = 210;
                return (
                  <div key={i} style={{position: 'absolute', left: -sw / 2, top: (-sw * 16) / 18, transform: `rotateY(${a}deg) translateZ(430px)`, opacity: 0.25 + 0.75 * Math.max(0, front), filter: `brightness(${0.5 + 0.5 * Math.max(0, front)}) blur(${spinT < 1 ? Math.min(5, (1 - spinT) * 8) : 0}px)`, backfaceVisibility: 'hidden'}}>
                    {i === 0 ? <Frame9 v="strong" f={f} w={sw} id="ring0" /> : <Frame9 v="thumb" i={i + 3} f={f} w={sw} id={`r${i}`} />}
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {/* the frame slot / built frame */}
        <div style={{position: 'absolute', left: 400, top: 520, width: CW, height: CH, borderRadius: CW * 0.07, opacity: prog(f, 4, 14)}}>
          {f < lock && <div style={{width: CW, height: CH, borderRadius: CW * 0.07, border: `3px dashed ${C.line}`, display: 'grid', placeItems: 'center', color: C.muted, fontFamily: FONT.sans, fontSize: 28, fontWeight: 700, letterSpacing: 4, opacity: 1 - ringIn * 0.6}}>FRAME 001</div>}
          {f >= lock && (
            <div style={{transform: `scale(${mix(landed, 0.45, 1)})`, filter: rgbSplit(hit(f, slam, 10, 10)) || undefined, boxShadow: `0 40px 120px rgba(0,0,0,0.6), 0 0 0 ${3 * landed}px ${C.lime}, 0 0 ${60 * landed}px rgba(184,240,58,0.3)`, borderRadius: CW * 0.07}}>
              <Frame9 v="strong" f={f} w={CW} id="sol" text={text} q={q} />
            </div>
          )}
          {f >= lock && <Brackets p={landed} pad={16} />}
          {f >= lock && (
            <div style={{position: 'absolute', right: 18, top: 18, padding: '8px 14px', borderRadius: 999, background: C.lime, color: '#101010', fontFamily: FONT.sans, fontWeight: 800, fontSize: 18, letterSpacing: 2, opacity: landed * (1 - prog(f, s2, 10))}}>LOCKED IN</div>
          )}
          {/* curiosity meter */}
          {f >= s3 && (
            <div style={{position: 'absolute', left: 0, right: 0, top: CH + 40, fontFamily: FONT.sans, opacity: prog(f, s3 + 10, 10)}}>
              <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 22, fontWeight: 800, letterSpacing: 4, color: C.muted}}>
                <span>CURIOSITY</span>
                <span style={{color: C.lime, fontVariantNumeric: 'tabular-nums'}}>{Math.round(meter * 94)}%</span>
              </div>
              <div style={{marginTop: 10, height: 14, borderRadius: 14, background: C.panel, border: `1px solid ${C.line}`}}>
                <div style={{width: `${meter * 94}%`, height: '100%', borderRadius: 14, background: `linear-gradient(90deg, ${C.lime2}, ${C.lime})`, boxShadow: `0 0 18px ${C.lime}`}} />
              </div>
            </div>
          )}
        </div>
        {/* the 3-D question mark */}
        {qm > 0 && (
          <div style={{position: 'absolute', left: 790, top: 380, perspective: 800}}>
            <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 340, color: C.lime, opacity: clamp01(qm * 2), transform: `rotateY(${mix(qm, 540, 0) + Math.sin(f / 14) * 12}deg) rotateZ(${8 + Math.sin(f / 18) * 4}deg) scale(${mix(qm, 0.3, 1)}) translateY(${Math.sin(f / 10) * 10}px)`, textShadow: '0 0 60px rgba(184,240,58,0.55)'}}>?</div>
          </div>
        )}
        <Burst f={f} at={lock} x={635} y={520 + CH / 2} r={420} n={16} />
        <Burst f={f} at={slam} x={635} y={640} r={360} n={14} color={C.white} ring={false} />
        <Sweep f={f} at={lock + 4} dur={20} o={0.25} />
      </Cam>
      <Flash f={f} at={lock} dur={4} max={0.4} />
    </AbsoluteFill>
  );
};

// ── 6 · Demo ───────────────────────────────────────────────────────────────
// Two angled 3-D phones play the same video; their screens card-flip to different first frames;
// A is flicked away (SKIPPED), B swings to center with glow, rising hearts and a ticking view count.
export const Demo: React.FC<{f: number}> = ({f}) => {
  const d1 = lineAt('demo', 1);
  const d2 = lineAt('demo', 2);
  const swipe = prog(f, d2 + 2, 16, ease.in);
  const win = prog(f, d2 + 8, 22, ease.inOut);
  const hold = prog(f, d2 + 14, 14, ease.out);
  const W = 400;
  const H = (W * 16) / 9;
  const play = clamp01((f - d2) / 60);
  const views = Math.round(mix(prog(f, d2 + 14, 40, ease.out), 0, 48200));
  return (
    <AbsoluteFill>
      <Backdrop f={f} gx={50} gy={50} glow={0.4 + hold} seed={6} />
      <Cam f={f} keys={[{at: 0, s: 1.1}, {at: d1, s: 1}, {at: d2, s: 1}, {at: d2 + 30, s: 1.04}]} punch={punches(f, [d1], 0.05) + punches(f, [d2 + 18], 0.06)} shake={shake(f, d2 + 18, 10, 10)}>
        <div style={{position: 'absolute', left: 80, right: 80, top: 230, fontFamily: FONT.display, fontWeight: 900, fontSize: 88, letterSpacing: -3, color: C.white, lineHeight: 1}}>
          <Rise f={f} at={2}>Same video.</Rise>
          <Rise f={f} at={d1 - 2} style={{fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 400, color: C.lime, fontSize: 96}}>
            Different first frame.
          </Rise>
        </div>
        <div style={{position: 'absolute', inset: 0, perspective: 1800}}>
          {[0, 1].map((k) => {
            const isB = k === 1;
            const enter = prog(f, 2 + k * 5, 18, ease.out);
            const flip = prog(f, d1 - 2 + k * 5, 16, ease.inOut);
            const x0 = k ? 590 : 90;
            const x = isB ? mix(win, x0, 340) : x0;
            const ry = isB ? mix(win, -16, 0) : 16;
            const sc = isB ? mix(win, 1, 1.1) : 1;
            const gone = isB ? 0 : swipe;
            const face = (front: boolean): React.CSSProperties => ({position: 'absolute', inset: 0, borderRadius: 34, overflow: 'hidden', backfaceVisibility: 'hidden', transform: `rotateY(${front ? flip * 180 : flip * 180 - 180}deg)`});
            return (
              <div key={k} style={{position: 'absolute', left: x, top: 540, width: W, height: H, transformStyle: 'preserve-3d', transform: `translateY(${(1 - enter) * 600 - gone * 1500}px) rotateY(${ry}deg) rotateZ(${-gone * 14}deg) scale(${sc})`, opacity: enter, filter: !isB ? `grayscale(${swipe})` : undefined}}>
                <div style={face(true)}>
                  <div style={{position: 'absolute', inset: 0, background: C.panel, border: `1px solid ${C.line}`, borderRadius: 34, display: 'grid', placeItems: 'center'}}>
                    <div style={{width: 110, height: 110, borderRadius: 110, background: 'rgba(255,255,255,0.08)', display: 'grid', placeItems: 'center'}}>
                      <div style={{width: 0, height: 0, borderTop: '24px solid transparent', borderBottom: '24px solid transparent', borderLeft: `38px solid ${C.silver}`, marginLeft: 10}} />
                    </div>
                    <div style={{position: 'absolute', bottom: 40, fontFamily: FONT.sans, fontWeight: 700, fontSize: 24, color: C.muted}}>video.mp4 · 0:45</div>
                  </div>
                </div>
                <div style={{...face(false), boxShadow: isB ? `0 0 0 ${4 * hold}px ${C.lime}, 0 0 ${90 * hold}px rgba(184,240,58,0.4)` : 'none'}}>
                  <Frame9 v={isB ? 'strong' : 'dull'} f={f} w={W} id={`demo${k}`} text={isB ? 1 : 0} />
                  <div style={{position: 'absolute', left: 20, right: 20, bottom: 20, height: 6, borderRadius: 6, background: 'rgba(255,255,255,0.2)'}}>
                    <div style={{width: `${(isB ? play : 0.04) * 100}%`, height: 6, borderRadius: 6, background: isB ? C.lime : C.silver}} />
                  </div>
                </div>
                <div style={{position: 'absolute', left: -6, top: -70, fontFamily: FONT.display, fontWeight: 900, fontSize: 52, color: isB ? C.lime : C.silver, opacity: 1 - win * (isB ? 1 : 0)}}>{isB ? 'B' : 'A'}</div>
              </div>
            );
          })}
        </div>
        {/* hearts rising off B */}
        {hold > 0 &&
          Array.from({length: 14}).map((_, i) => {
            const t = (f - d2 - 14 - i * 3) / 40;
            if (t < 0 || t > 1) return null;
            const x = 560 + (rand(i * 5) - 0.5) * 380 + Math.sin(t * 6 + i) * 30;
            const y = 1300 - t * 700;
            return (
              <div key={i} style={{position: 'absolute', left: x, top: y, fontSize: 40 + rand(i) * 30, color: i % 3 ? C.red : C.lime, opacity: 1 - t, transform: `scale(${mix(Math.min(1, t * 5), 0.2, 1)})`}}>
                ♥
              </div>
            );
          })}
        <div style={{position: 'absolute', left: 90, top: 1050, width: 420, textAlign: 'center', opacity: clamp01(prog(f, d2 + 12, 8) * 2), transform: `scale(${mix(prog(f, d2 + 12, 8), 2.4, 1)}) rotate(-6deg)`, filter: rgbSplit(hit(f, d2 + 12, 10, 10)) || undefined}}>
          <span style={{display: 'inline-block', padding: '14px 26px', border: `7px solid ${C.red}`, borderRadius: 16, color: C.red, fontFamily: FONT.display, fontWeight: 900, fontSize: 46, letterSpacing: 2, background: 'rgba(9,9,11,0.6)'}}>SKIPPED · 0.4s</span>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1420, display: 'flex', justifyContent: 'center', gap: 20, opacity: hold, transform: `translateY(${(1 - hold) * 30}px)`, fontFamily: FONT.display, fontWeight: 900}}>
          <span style={{padding: '14px 26px', borderRadius: 16, background: C.lime, color: '#101010', fontSize: 40}}>WATCHED ✓</span>
          <span style={{padding: '14px 26px', borderRadius: 16, background: C.panel, border: `1px solid ${C.line}`, color: C.white, fontSize: 40, fontVariantNumeric: 'tabular-nums'}}>▶ {views.toLocaleString('en-US')}</span>
        </div>
        <Sweep f={f} at={d2 + 14} dur={22} o={0.25} />
      </Cam>
    </AbsoluteFill>
  );
};

// ── 7 · CTA ────────────────────────────────────────────────────────────────
// Giant outlined "01" drifts behind 3-D flip-in title type; logo catches a light sweep;
// a cursor taps Follow (ripple + burst); the comment types itself.
export const Cta: React.FC<{f: number}> = ({f}) => {
  const c1 = lineAt('cta', 1);
  const c2 = lineAt('cta', 2);
  const tap = c1 + 18;
  const following = f >= tap;
  const comment = prog(f, c2, 14, ease.out);
  const typed = 'Hooks. My reels get skipped in 2 seconds…';
  const chars = Math.floor(clamp01((f - c2 - 10) / 60) * typed.length);
  const cur = prog(f, tap - 22, 20, ease.inOut);
  const btn = {x: 80 + 160, y: 1180 + 50};
  const cx = mix(cur, 900, btn.x);
  const cy = mix(cur, 1700, btn.y);
  return (
    <AbsoluteFill>
      <Backdrop f={f} gy={30} glow={1.2} seed={7} />
      <Cam f={f} keys={[{at: 0, s: 1.12, r: -2}, {at: 40, s: 1, r: 0}, {at: SCENES.cta.dur, s: 1.06}]} punch={punches(f, [tap], 0.04) + punches(f, [22], 0.05)} shake={shake(f, 22, 8, 10)}>
        <div style={{position: 'absolute', right: -60, top: 120, fontFamily: FONT.display, fontWeight: 900, fontSize: 900, letterSpacing: -40, color: 'transparent', WebkitTextStroke: `3px rgba(184,240,58,${0.22 * prog(f, 0, 20)})`, transform: `translateY(${-f * 0.4}px) rotate(${-6 + f * 0.01}deg)`, lineHeight: 1}}>01</div>
        <div style={{position: 'absolute', left: 80, right: 80, top: 250}}>
          <div style={{display: 'inline-flex', alignItems: 'center', gap: 12, padding: '12px 24px', borderRadius: 999, border: `2px solid ${C.lime}`, color: C.lime, fontFamily: FONT.sans, fontWeight: 800, fontSize: 26, letterSpacing: 5, opacity: prog(f, 2, 10), transform: `scale(${mix(prog(f, 2, 12), 1.4, 1)})`, transformOrigin: '0 50%'}}>
            <span style={{width: 10, height: 10, borderRadius: 10, background: C.lime, boxShadow: `0 0 12px ${C.lime}`}} /> EPISODE {BRAND.episode}
          </div>
          <div style={{marginTop: 40, fontFamily: FONT.display, fontWeight: 900, fontSize: 156, letterSpacing: -6, lineHeight: 0.92, color: C.white}}>
            <Chars text="The" f={f} at={6} stagger={2} />
            <Chars text="Scroll-Stop" f={f} at={12} stagger={1.3} />
            <Rise f={f} at={22} style={{fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 400, color: C.lime, fontSize: 176, letterSpacing: -3}}>
              Edit Lab
            </Rise>
          </div>
          <div style={{position: 'relative', marginTop: 36, display: 'inline-flex', alignItems: 'center', gap: 18, opacity: prog(f, 34, 12), transform: `translateX(${(1 - prog(f, 34, 16)) * -40}px)`, overflow: 'hidden', padding: '8px 20px 8px 8px', borderRadius: 24}}>
            <Img src={staticFile(BRAND.logo)} style={{width: 76, height: 76, borderRadius: 18}} />
            <div style={{fontFamily: FONT.sans, fontWeight: 600, fontSize: 34, color: C.silver}}>
              by <span style={{fontWeight: 800, color: C.white}}>{BRAND.name}</span>
            </div>
            <div style={{position: 'absolute', top: -20, bottom: -20, width: 80, left: mix(prog(f, 44, 20, ease.inOut), -120, 520), background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)', transform: 'skewX(-20deg)'}} />
          </div>
        </div>
        {/* follow */}
        <div style={{position: 'absolute', left: 80, top: 1180, display: 'flex', gap: 20, alignItems: 'center', opacity: prog(f, c1 - 4, 10), transform: `translateY(${(1 - prog(f, c1 - 4, 14)) * 40}px)`}}>
          <div style={{position: 'relative', padding: '24px 54px', borderRadius: 999, background: following ? C.panel : C.lime, border: `2px solid ${C.lime}`, color: following ? C.lime : '#101010', fontFamily: FONT.display, fontWeight: 900, fontSize: 46, transform: `scale(${f >= tap && f < tap + 5 ? 0.92 : 1})`, boxShadow: following ? `0 0 ${40 * (1 - prog(f, tap, 30))}px ${C.lime}` : `0 0 30px rgba(184,240,58,0.4)`}}>{following ? 'Following ✓' : 'Follow'}</div>
          <div style={{fontFamily: FONT.sans, fontSize: 28, fontWeight: 600, color: C.muted}}>for Episode 02</div>
        </div>
        {f >= tap && f < tap + 20 && <div style={{position: 'absolute', left: btn.x - 100, top: btn.y - 100, width: 200, height: 200, borderRadius: 200, border: `4px solid ${C.lime}`, transform: `scale(${mix(prog(f, tap, 20), 0.3, 2)})`, opacity: 1 - prog(f, tap, 20)}} />}
        <Burst f={f} at={tap} x={btn.x} y={btn.y} r={260} n={14} ring={false} />
        {/* cursor */}
        {f >= tap - 22 && f < tap + 24 && (
          <svg width={70} height={70} viewBox="0 0 24 24" style={{position: 'absolute', left: cx, top: cy, opacity: 1 - prog(f, tap + 10, 12), transform: `scale(${f >= tap && f < tap + 4 ? 0.85 : 1})`, filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.6))'}}>
            <path d="M3 2 L3 19 L8 14.5 L11.5 22 L14.5 20.6 L11 13.2 L18 13.2 Z" fill="#fff" stroke="#111" strokeWidth={1.2} />
          </svg>
        )}
        {/* comment */}
        <div style={{position: 'absolute', left: 80, right: 80, top: 1370, opacity: comment, transform: `translateY(${(1 - comment) * 50}px) rotateX(${(1 - comment) * 30}deg)`, padding: '28px 30px', borderRadius: 30, background: C.panel, border: `1px solid ${C.line}`, fontFamily: FONT.sans}}>
          <div style={{fontSize: 24, fontWeight: 700, letterSpacing: 3, color: C.muted}}>COMMENT · WHAT DO YOU STRUGGLE WITH?</div>
          <div style={{marginTop: 14, fontSize: 36, fontWeight: 600, color: C.white, minHeight: 50}}>
            {typed.slice(0, chars)}
            <span style={{display: 'inline-block', width: 3, height: 38, background: C.lime, marginLeft: 4, verticalAlign: 'middle', opacity: Math.floor(f / 8) % 2}} />
          </div>
        </div>
        <Sweep f={f} at={SCENES.cta.dur - 40} dur={30} o={0.3} width={400} />
      </Cam>
    </AbsoluteFill>
  );
};
