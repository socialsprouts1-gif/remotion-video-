// The scenes. Each is a pure function of its local frame `f`; beats are tied to the voice with lineAt()/wordAt().
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {BRAND, C, FONT, SCENES, VIDEO, lineAt, wordAt} from './config';
import {ease, mix, prog, rand} from './lib/anim';
import {Person} from './parts/People';

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** Studio backdrop: near-black, faint grid, a soft lime glow that drifts. */
export const Backdrop: React.FC<{f: number; glow?: number; gx?: number; gy?: number}> = ({f, glow = 1, gx = 50, gy = 40}) => (
  <AbsoluteFill style={{background: C.bg}}>
    <AbsoluteFill style={{opacity: 0.5, backgroundImage: `linear-gradient(${C.line} 1px, transparent 1px), linear-gradient(90deg, ${C.line} 1px, transparent 1px)`, backgroundSize: '90px 90px', backgroundPosition: `${(f * 0.4) % 90}px ${(f * 0.25) % 90}px`, maskImage: 'radial-gradient(ellipse at 50% 45%, black 20%, transparent 75%)', WebkitMaskImage: 'radial-gradient(ellipse at 50% 45%, black 20%, transparent 75%)'}} />
    <AbsoluteFill style={{background: `radial-gradient(circle at ${gx + Math.sin(f / 60) * 4}% ${gy + Math.cos(f / 70) * 3}%, rgba(184,240,58,${0.13 * glow}) 0%, transparent 45%)`}} />
  </AbsoluteFill>
);

/** HUD over everything: viewfinder corners, REC + timecode, series tag. */
export const Hud: React.FC<{frame: number}> = ({frame}) => {
  const s = Math.floor(frame / VIDEO.fps);
  const tc = `00:00:${String(s).padStart(2, '0')}:${String(frame % VIDEO.fps).padStart(2, '0')}`;
  const corner = (r: number) => (
    <div style={{position: 'absolute', width: 56, height: 56, borderColor: 'rgba(245,246,247,0.55)', borderStyle: 'solid', borderWidth: 0, ...[{left: 40, top: 40, borderLeftWidth: 3, borderTopWidth: 3}, {right: 40, top: 40, borderRightWidth: 3, borderTopWidth: 3}, {left: 40, bottom: 40, borderLeftWidth: 3, borderBottomWidth: 3}, {right: 40, bottom: 40, borderRightWidth: 3, borderBottomWidth: 3}][r]}} />
  );
  return (
    <AbsoluteFill style={{pointerEvents: 'none', fontFamily: FONT.sans}}>
      {[0, 1, 2, 3].map((r) => (
        <React.Fragment key={r}>{corner(r)}</React.Fragment>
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

/** A 9:16 "video frame" (360×640 units). dull = the forgettable start; strong = the scroll-stopping one. */
export const Frame9: React.FC<{v: 'dull' | 'strong' | 'thumb'; i?: number; f: number; w: number; text?: number; q?: number; id: string; style?: React.CSSProperties}> = ({v, i = 0, f, w, text = 0, q = 0, id, style}) => {
  const h = (w * 16) / 9;
  if (v === 'thumb') {
    const hue = [210, 30, 280, 160, 350, 50, 190][i % 7];
    return (
      <div style={{width: w, height: h, borderRadius: w * 0.08, overflow: 'hidden', background: `linear-gradient(160deg, hsl(${hue},18%,${30 + (i % 3) * 6}%), hsl(${hue},14%,14%))`, position: 'relative', ...style}}>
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
          <div style={{fontSize: w * 0.15, opacity: clamp01(text * 2), transform: `scale(${mix(clamp01(text * 2), 1.4, 1)})`, transformOrigin: '0 50%'}}>14 HOURS.</div>
          <div style={{position: 'relative', display: 'inline-block', fontSize: w * 0.15, marginTop: w * 0.02, opacity: clamp01(text * 2 - 0.6)}}>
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

// 1 ─ Hook: "what most editors won't tell you" → a beautiful timeline… stamped USELESS.
export const Hook: React.FC<{f: number}> = ({f}) => {
  const b1 = lineAt('hook', 1);
  const u = wordAt('hook', 1, 6);
  const outA = prog(f, b1 - 8, 12, ease.in);
  const tl = prog(f, b1 - 4, 18, ease.out);
  const dead = prog(f, u, 8, ease.out);
  const shake = dead > 0 && f < u + 10 ? Math.sin(f * 3.1) * 10 * (1 - (f - u) / 10) : 0;
  const reveal = prog(f, 30, 16, ease.inOut);
  const tracks = [
    {c: '#6C8CFF', n: 7},
    {c: '#B8F03A', n: 5},
    {c: '#FF8A4C', n: 6},
    {c: '#C084FC', n: 4},
  ];
  const ph = mix(prog(f, b1, u - b1, ease.inOut), 0.06, 0.82);
  return (
    <AbsoluteFill>
      <Backdrop f={f} gy={35} />
      {/* phase A: kinetic type */}
      <div style={{position: 'absolute', left: 80, right: 80, top: 560, opacity: 1 - outA, transform: `translateY(${-outA * 80}px) scale(${mix(prog(f, 0, b1, ease.soft), 1, 1.05)})`, transformOrigin: '0 50%'}}>
        {['MOST', 'EDITORS'].map((w, i) => {
          const p = prog(f, 2 + i * 6, 16, ease.out);
          return (
            <div key={w} style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 200, lineHeight: 0.9, letterSpacing: -8, color: C.white, opacity: p, transform: `translateY(${(1 - p) * 60}px)`, filter: `blur(${(1 - p) * 10}px)`}}>
              {w}
            </div>
          );
        })}
        <div style={{position: 'relative', display: 'inline-block', marginTop: 26}}>
          <div style={{fontFamily: FONT.serif, fontStyle: 'italic', fontSize: 130, color: C.lime, lineHeight: 1, opacity: prog(f, 14, 8)}}>won’t tell you</div>
          <div style={{position: 'absolute', left: -10, right: -10, top: 10, bottom: 0, background: C.white, transformOrigin: '100% 50%', transform: `scaleX(${1 - reveal})`, opacity: prog(f, 12, 4)}} />
        </div>
      </div>
      {/* phase B: the timeline */}
      <div style={{position: 'absolute', left: 60, right: 60, top: 520, height: 700, opacity: tl, transform: `translate(${shake}px, ${(1 - tl) * 80}px) rotate(${shake * 0.08}deg)`, borderRadius: 28, background: C.panel, border: `1px solid ${C.line}`, boxShadow: '0 40px 120px rgba(0,0,0,0.6)', overflow: 'hidden', filter: `grayscale(${dead}) brightness(${1 - dead * 0.35})`, fontFamily: FONT.sans}}>
        <div style={{display: 'flex', justifyContent: 'space-between', padding: '26px 30px', fontSize: 24, fontWeight: 700, color: C.silver}}>
          <span>FINAL_EDIT_v12.mp4</span>
          <span style={{color: C.muted}}>Edit time {14 + Math.floor(prog(f, b1, 60) * 2)}:{String(32 + Math.floor(f / 3) % 28).padStart(2, '0')}:08</span>
        </div>
        <div style={{height: 210, margin: '0 30px', borderRadius: 14, background: 'linear-gradient(120deg, #2B2140, #1A2A3A 60%, #3A2A1A)', position: 'relative', overflow: 'hidden'}}>
          {Array.from({length: 7}).map((_, i) => (
            <div key={i} style={{position: 'absolute', left: `${i * 15}%`, top: 0, bottom: 0, width: '14%', background: `hsl(${200 + i * 25}, 35%, ${22 + (i % 3) * 5}%)`, borderRight: '2px solid rgba(0,0,0,0.3)'}} />
          ))}
        </div>
        <div style={{position: 'relative', margin: '24px 30px 0'}}>
          {tracks.map((t, r) => (
            <div key={r} style={{position: 'relative', height: 74, marginBottom: 12, borderRadius: 10, background: '#1E1E24'}}>
              {Array.from({length: t.n}).map((_, k) => {
                const x = (k / t.n) * 100 + rand(r * 9 + k) * 3;
                const wdt = (1 / t.n) * 100 - 2 - rand(r * 3 + k) * 4;
                const p = prog(f, b1 + r * 3 + k * 1.5, 10, ease.out);
                return (
                  <div key={k} style={{position: 'absolute', left: `${x}%`, width: `${wdt}%`, top: 8, bottom: 8, borderRadius: 8, background: t.c, opacity: 0.85 * p, transform: `scaleX(${p})`, transformOrigin: '0 50%'}}>
                    {r === 2 && (
                      <svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 40">
                        {Array.from({length: 20}).map((__, j) => (
                          <rect key={j} x={j * 5} y={20 - (4 + rand(j + k * 20) * 14)} width={3} height={(4 + rand(j + k * 20) * 14) * 2} fill="rgba(0,0,0,0.35)" />
                        ))}
                      </svg>
                    )}
                    {r === 3 && <div style={{position: 'absolute', left: '40%', top: '50%', width: 14, height: 14, background: '#fff', transform: 'translate(-50%,-50%) rotate(45deg)'}} />}
                  </div>
                );
              })}
            </div>
          ))}
          <div style={{position: 'absolute', left: `${ph * 100}%`, top: -10, bottom: -10, width: 4, background: dead > 0 ? C.red : C.lime, boxShadow: `0 0 20px ${dead > 0 ? C.red : C.lime}`}} />
        </div>
      </div>
      {/* the stamp, with an RGB split as it lands */}
      {dead > 0 &&
        [
          ['rgba(255,77,61,0.7)', -1],
          ['rgba(80,220,255,0.6)', 1],
          [C.red, 0],
        ].map(([col, k], j) => (
          <div key={j} style={{position: 'absolute', left: 0, right: 0, top: 790, textAlign: 'center', transform: `translateX(${(k as number) * 16 * (1 - dead)}px) scale(${mix(dead, 1.6, 1)}) rotate(-6deg)`, opacity: k === 0 ? dead : (1 - dead) * 0.9}}>
            <span style={{display: 'inline-block', padding: '10px 40px', border: `10px solid ${col}`, borderRadius: 18, color: col as string, fontFamily: FONT.display, fontWeight: 900, fontSize: 150, letterSpacing: 4, background: k === 0 ? 'rgba(9,9,11,0.55)' : 'transparent'}}>USELESS</span>
          </div>
        ))}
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

// 2 ─ Truth: transitions, sound design, crazy animations… are not what they see first.
export const Truth: React.FC<{f: number}> = ({f}) => {
  const ats = [wordAt('truth', 0, 5), wordAt('truth', 0, 6), wordAt('truth', 0, 9)];
  const no = wordAt('truth', 0, 11);
  const cards = [
    {label: 'Transitions', sub: '42 custom wipes', Icon: IconTransition, c: '#6C8CFF'},
    {label: 'Sound design', sub: '118 SFX layers', Icon: IconSound, c: '#FF8A4C'},
    {label: 'Crazy animations', sub: '300+ keyframes', Icon: IconAnim, c: '#C084FC'},
  ];
  const strike = (i: number) => prog(f, no + i * 4, 10, ease.inOut);
  return (
    <AbsoluteFill>
      <Backdrop f={f} gy={50} />
      <div style={{position: 'absolute', left: 90, top: 230, fontFamily: FONT.sans, fontSize: 26, fontWeight: 700, letterSpacing: 5, color: C.muted, opacity: prog(f, 0, 10)}}>WHAT VIEWERS SEE FIRST</div>
      <div style={{position: 'absolute', left: 90, top: 280, fontFamily: FONT.display, fontWeight: 900, fontSize: 120, letterSpacing: -4, color: C.white, opacity: prog(f, no - 2, 10), transform: `translateY(${(1 - prog(f, no - 2, 14)) * 30}px)`}}>
        Not <span style={{fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 400, color: C.red}}>these.</span>
      </div>
      {cards.map((c, i) => {
        const p = prog(f, ats[i] - 4, 14, ease.out);
        const s = strike(i);
        return (
          <div key={c.label} style={{position: 'absolute', left: 90, right: 90, top: 520 + i * 270, height: 230, borderRadius: 32, background: C.panel, border: `1px solid ${C.line}`, display: 'flex', alignItems: 'center', gap: 34, padding: '0 40px', opacity: p * (1 - s * 0.55), transform: `translateX(${(1 - p) * 120}px) scale(${1 - s * 0.04})`, filter: `grayscale(${s})`, fontFamily: FONT.sans, boxShadow: `0 0 0 ${2 * p * (1 - s)}px ${c.c}33`}}>
            <c.Icon f={f} />
            <div>
              <div style={{fontFamily: FONT.display, fontWeight: 800, fontSize: 58, color: C.white, letterSpacing: -1}}>{c.label}</div>
              <div style={{fontSize: 26, color: C.muted, marginTop: 4}}>{c.sub}</div>
            </div>
            <div style={{position: 'absolute', left: 30, right: 30, top: '50%', height: 8, borderRadius: 8, background: C.red, transformOrigin: '0 50%', transform: `scaleX(${s}) rotate(-2deg)`}} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// 3 ─ Frame: the strip freezes on ONE frame; that frame decides.
export const FrameScene: React.FC<{f: number}> = ({f}) => {
  const one = wordAt('frame', 0, 2);
  const b1 = lineAt('frame', 1);
  const dec = wordAt('frame', 1, 3);
  // filmstrip position decelerates to a stop at "ONE"
  const stop = clamp01(f / one);
  const travel = (1 - Math.pow(1 - stop, 3)) * 2600;
  const lift = prog(f, one, 16, ease.out);
  const ring = clamp01((f - dec) / 50);
  const FW = 230;
  const gap = 30;
  const center = 9;
  return (
    <AbsoluteFill>
      <Backdrop f={f} gy={45} glow={0.6 + lift * 0.8} />
      {/* giant outline type behind */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', whiteSpace: 'nowrap', fontFamily: FONT.display, fontWeight: 900, fontSize: 210, letterSpacing: -6, color: 'transparent', WebkitTextStroke: `3px rgba(184,240,58,${0.35 * lift})`, transform: `scale(${mix(lift, 0.9, 1)})`}}>1&nbsp;&nbsp;FRAME</div>
      {/* sprocket strip */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 760, height: FW * 1.78 + 90, background: '#050506', opacity: 1 - lift * 0.6}}>
        {[0, 1].map((r) => (
          <div key={r} style={{position: 'absolute', left: 0, right: 0, top: r ? FW * 1.78 + 60 : 10, height: 22, backgroundImage: 'linear-gradient(90deg, #2A2A30 0 26px, transparent 26px 48px)', backgroundSize: '48px 22px', backgroundPosition: `${-travel % 48}px 0`}} />
        ))}
      </div>
      {Array.from({length: 14}).map((_, i) => {
        const x = 540 - FW / 2 + (i - center) * (FW + gap) + 2600 - travel;
        if (x < -FW - 40 || x > 1120) return null;
        const hero = i === center;
        const sc = hero ? mix(lift, 1, 1.75) : 1;
        const y = hero ? mix(lift, 805, 700) : 805;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, transform: `scale(${sc})`, transformOrigin: '50% 30%', opacity: hero ? 1 : 1 - lift * 0.75, filter: hero ? 'none' : `blur(${lift * 6}px)`, zIndex: hero ? 5 : 1}}>
            {hero ? <Frame9 v="dull" f={f} w={FW} id="fr-hero" /> : <Frame9 v="thumb" i={i} f={f} w={FW} id={`t${i}`} />}
            {hero && lift > 0 && (
              <>
                {[0, 1, 2, 3].map((k) => (
                  <div key={k} style={{position: 'absolute', width: 34, height: 34, borderColor: C.lime, borderStyle: 'solid', borderWidth: 0, opacity: lift, ...[{left: -14, top: -14, borderLeftWidth: 4, borderTopWidth: 4}, {right: -14, top: -14, borderRightWidth: 4, borderTopWidth: 4}, {left: -14, bottom: -14, borderLeftWidth: 4, borderBottomWidth: 4}, {right: -14, bottom: -14, borderRightWidth: 4, borderBottomWidth: 4}][k]}} />
                ))}
                <div style={{position: 'absolute', left: 0, right: 0, top: -48, textAlign: 'center', fontFamily: FONT.sans, fontSize: 14, fontWeight: 800, letterSpacing: 3, color: C.lime, opacity: lift}}>FRAME 001</div>
              </>
            )}
          </div>
        );
      })}
      {/* the decision timer */}
      {f >= dec - 4 && (
        <div style={{position: 'absolute', left: 540, top: 1440, transform: 'translate(-50%,-50%)', opacity: prog(f, dec - 4, 8), display: 'flex', alignItems: 'center', gap: 22, fontFamily: FONT.sans}}>
          <svg width={92} height={92} viewBox="0 0 92 92">
            <circle cx={46} cy={46} r={38} stroke={C.line} strokeWidth={8} fill="none" />
            <circle cx={46} cy={46} r={38} stroke={ring > 0.85 ? C.red : C.lime} strokeWidth={8} fill="none" strokeDasharray={239} strokeDashoffset={239 * (1 - ring)} transform="rotate(-90 46 46)" strokeLinecap="round" />
          </svg>
          <div>
            <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 64, color: C.white, lineHeight: 1}}>{(ring * 1.0).toFixed(1)}s</div>
            <div style={{fontSize: 22, fontWeight: 700, letterSpacing: 3, color: C.muted}}>TO DECIDE</div>
          </div>
        </div>
      )}
      <div style={{display: 'none'}}>{b1}</div>
    </AbsoluteFill>
  );
};

// 4 ─ Problem: hours on the middle, minutes on the start.
export const Problem: React.FC<{f: number}> = ({f}) => {
  const hrs = wordAt('problem', 0, 3);
  const b1 = lineAt('problem', 1);
  const five = wordAt('problem', 1, 2);
  const g1 = prog(f, hrs - 6, 50, ease.inOut);
  const g2 = prog(f, five - 2, 14, ease.out);
  const ratio = prog(f, five + 26, 14, ease.out);
  const mins = Math.round(mix(g1, 0, 400));
  return (
    <AbsoluteFill>
      <Backdrop f={f} gy={60} glow={0.5} />
      <div style={{position: 'absolute', left: 90, top: 300, fontFamily: FONT.sans, fontSize: 26, fontWeight: 700, letterSpacing: 5, color: C.muted, opacity: prog(f, 0, 10)}}>WHERE THE TIME GOES</div>
      {[
        {label: 'Editing the whole video', val: `${Math.floor(mins / 60)}h ${String(mins % 60).padStart(2, '0')}m`, w: 900 * g1, col: `linear-gradient(90deg, #3A3F55, #6C8CFF)`, at: 0, top: 420},
        {label: 'Deciding how it starts', val: `${Math.round(5 * g2)} min`, w: 12 * g2, col: C.lime, at: b1 - 6, top: 760},
      ].map((r) => (
        <div key={r.label} style={{position: 'absolute', left: 90, right: 90, top: r.top, opacity: prog(f, r.at, 10), fontFamily: FONT.sans}}>
          <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
            <span style={{fontSize: 34, fontWeight: 700, color: C.silver}}>{r.label}</span>
            <span style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 72, color: C.white}}>{r.val}</span>
          </div>
          <div style={{marginTop: 18, height: 110, borderRadius: 22, background: C.panel, border: `1px solid ${C.line}`, overflow: 'hidden'}}>
            <div style={{width: r.w, height: '100%', borderRadius: 22, background: r.col, boxShadow: r.col === C.lime ? `0 0 30px ${C.lime}` : 'none'}} />
          </div>
        </div>
      ))}
      <div style={{position: 'absolute', left: 90, right: 90, top: 1080, opacity: ratio, transform: `translateY(${(1 - ratio) * 30}px)`}}>
        <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 230, letterSpacing: -10, lineHeight: 0.9, color: C.white}}>
          80<span style={{color: C.red}}>×</span>
        </div>
        <div style={{fontFamily: FONT.serif, fontStyle: 'italic', fontSize: 62, color: C.silver, marginTop: 6}}>more time on the middle than the start.</div>
      </div>
    </AbsoluteFill>
  );
};

// 5 ─ Solution: build the first frame — visual, statement, question.
export const Solution: React.FC<{f: number}> = ({f}) => {
  const s1 = lineAt('solution', 1);
  const s2 = lineAt('solution', 2);
  const s3 = lineAt('solution', 3);
  const step = f < s1 ? 0 : f < s2 ? 1 : f < s3 ? 2 : 3;
  const head = prog(f, 0, 12, ease.out);
  // step 1: shuffle through dull thumbs, land on the strong visual
  const shuffleEnd = s1 + 30;
  const shuffling = f >= s1 && f < shuffleEnd;
  const landed = prog(f, shuffleEnd, 10, ease.out);
  const flash = f >= shuffleEnd && f < shuffleEnd + 8 ? 1 - (f - shuffleEnd) / 8 : 0;
  const text = clamp01((f - s2 - 4) / 26);
  const q = prog(f, s3 + 20, 14, ease.out);
  const qm = prog(f, s3 + 4, 18, ease.out);
  const CW = 470;
  const steps = ['Most interesting visual', 'Strongest statement', 'Open a question'];
  return (
    <AbsoluteFill>
      <Backdrop f={f} gx={62} gy={45} glow={0.5 + landed * 0.7} />
      <div style={{position: 'absolute', left: 80, top: 220, opacity: head, transform: `translateY(${(1 - head) * 30}px)`}}>
        <div style={{fontFamily: FONT.sans, fontSize: 26, fontWeight: 800, letterSpacing: 6, color: C.lime}}>TRY THIS INSTEAD</div>
        <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 92, letterSpacing: -3, color: C.white, lineHeight: 1}}>
          Build the <span style={{fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 400, color: C.lime}}>first frame.</span>
        </div>
      </div>
      {/* step rail */}
      {steps.map((t, i) => {
        const on = step === i + 1;
        const done = step > i + 1;
        const p = prog(f, [s1, s2, s3][i] - 6, 10);
        return (
          <div key={t} style={{position: 'absolute', left: 70, top: 620 + i * 210, width: 290, opacity: 0.35 + p * 0.65, fontFamily: FONT.sans}}>
            <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 64, color: on || done ? C.lime : C.muted, lineHeight: 1}}>0{i + 1}</div>
            <div style={{fontSize: 28, fontWeight: 700, color: on ? C.white : C.silver, marginTop: 6, lineHeight: 1.2}}>{t}</div>
            <div style={{marginTop: 12, height: 4, width: 220, background: C.line, borderRadius: 4}}>
              <div style={{height: 4, width: 220 * (done ? 1 : on ? clamp01((f - [s1, s2, s3][i]) / 50) : 0), background: C.lime, borderRadius: 4}} />
            </div>
          </div>
        );
      })}
      {/* the frame being built */}
      <div style={{position: 'absolute', left: 400, top: 520, width: CW, height: (CW * 16) / 9, borderRadius: CW * 0.07, boxShadow: `0 40px 120px rgba(0,0,0,0.6), 0 0 0 ${3 * landed}px ${C.lime}`, opacity: prog(f, 4, 14)}}>
        {f < s1 && <div style={{width: CW, height: (CW * 16) / 9, borderRadius: CW * 0.07, border: `3px dashed ${C.line}`, display: 'grid', placeItems: 'center', color: C.muted, fontFamily: FONT.sans, fontSize: 28, fontWeight: 700, letterSpacing: 4}}>FRAME 001</div>}
        {shuffling && <Frame9 v="thumb" i={Math.floor((f - s1) / 3)} f={f} w={CW} id="sh" />}
        {f >= shuffleEnd && <Frame9 v="strong" f={f} w={CW} id="sol" text={text} q={q} />}
        {flash > 0 && <div style={{position: 'absolute', inset: 0, borderRadius: CW * 0.07, background: '#fff', opacity: flash * 0.8}} />}
        {f >= shuffleEnd && (
          <div style={{position: 'absolute', right: 18, top: 18, padding: '8px 14px', borderRadius: 999, background: C.lime, color: '#101010', fontFamily: FONT.sans, fontWeight: 800, fontSize: 18, letterSpacing: 2, opacity: landed * (1 - prog(f, s2, 10))}}>SELECTED</div>
        )}
      </div>
      {/* the question mark */}
      {qm > 0 && (
        <div style={{position: 'absolute', left: 800, top: 420, fontFamily: FONT.display, fontWeight: 900, fontSize: 330, color: C.lime, opacity: qm, transform: `rotate(${mix(qm, -30, 8) + Math.sin(f / 12) * 3}deg) scale(${mix(qm, 0.4, 1)})`, textShadow: `0 0 60px rgba(184,240,58,0.5)`}}>?</div>
      )}
    </AbsoluteFill>
  );
};

// 6 ─ Demo: same video, different first frame.
export const Demo: React.FC<{f: number}> = ({f}) => {
  const d1 = lineAt('demo', 1);
  const d2 = lineAt('demo', 2);
  const swap = prog(f, d1 - 2, 10, ease.out);
  const swipe = prog(f, d2 + 4, 18, ease.in);
  const hold = prog(f, d2 + 8, 14, ease.out);
  const W = 400;
  const H = (W * 16) / 9;
  const play = clamp01((f - d2) / 50);
  return (
    <AbsoluteFill>
      <Backdrop f={f} gx={75} gy={50} glow={0.4 + hold} />
      {[0, 1].map((k) => {
        const x = k ? 590 : 90;
        const isB = k === 1;
        const gone = isB ? 0 : swipe;
        return (
          <div key={k} style={{position: 'absolute', left: x, top: 470, width: W}}>
            <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 56, color: isB ? C.lime : C.silver, marginBottom: 18, opacity: prog(f, 2 + k * 4, 10)}}>{isB ? 'B' : 'A'}</div>
            <div style={{position: 'relative', width: W, height: H, borderRadius: 34, overflow: 'hidden', background: C.panel, border: `1px solid ${C.line}`, boxShadow: isB ? `0 0 0 ${4 * hold}px ${C.lime}, 0 0 ${80 * hold}px rgba(184,240,58,0.35)` : 'none', transform: `translateY(${-gone * 700}px) rotate(${-gone * 6}deg)`, opacity: prog(f, 2 + k * 4, 12) * (1 - gone)}}>
              <div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', opacity: 1 - swap}}>
                <div style={{width: 110, height: 110, borderRadius: 110, background: 'rgba(255,255,255,0.08)', display: 'grid', placeItems: 'center'}}>
                  <div style={{width: 0, height: 0, borderTop: '24px solid transparent', borderBottom: '24px solid transparent', borderLeft: `38px solid ${C.silver}`, marginLeft: 10}} />
                </div>
              </div>
              {swap > 0 && (
                <div style={{position: 'absolute', inset: 0, opacity: swap, transform: `scale(${mix(swap, 1.08, 1)})`}}>
                  <Frame9 v={isB ? 'strong' : 'dull'} f={f} w={W} id={`demo${k}`} text={isB ? 1 : 0} q={0} />
                </div>
              )}
              <div style={{position: 'absolute', left: 20, right: 20, bottom: 20, height: 6, borderRadius: 6, background: 'rgba(255,255,255,0.2)'}}>
                <div style={{width: `${(isB ? play : 0.04) * 100}%`, height: 6, borderRadius: 6, background: isB ? C.lime : C.silver}} />
              </div>
            </div>
            <div style={{marginTop: 22, fontFamily: FONT.sans, fontWeight: 700, fontSize: 24, color: C.muted, opacity: 1 - swap}}>video.mp4 · 0:45</div>
          </div>
        );
      })}
      {/* outcomes */}
      <div style={{position: 'absolute', left: 90, top: 1020, width: 400, textAlign: 'center', opacity: prog(f, d2 + 16, 10), transform: `scale(${mix(prog(f, d2 + 16, 12), 1.3, 1)}) rotate(-4deg)`}}>
        <span style={{display: 'inline-block', padding: '14px 26px', border: `6px solid ${C.red}`, borderRadius: 16, color: C.red, fontFamily: FONT.display, fontWeight: 900, fontSize: 44, letterSpacing: 2}}>SKIPPED · 0.4s</span>
      </div>
      <div style={{position: 'absolute', left: 590, top: 1300, width: 400, textAlign: 'center', opacity: hold, transform: `translateY(${(1 - hold) * 20}px)`}}>
        <span style={{display: 'inline-block', padding: '14px 26px', borderRadius: 16, background: C.lime, color: '#101010', fontFamily: FONT.display, fontWeight: 900, fontSize: 40, letterSpacing: 1}}>WATCHED ✓</span>
      </div>
      <div style={{position: 'absolute', left: 80, right: 80, top: 230, fontFamily: FONT.display, fontWeight: 900, fontSize: 84, letterSpacing: -3, color: C.white, lineHeight: 1}}>
        <span style={{opacity: prog(f, 0, 10)}}>Same video.</span>{' '}
        <span style={{fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 400, color: C.lime, opacity: prog(f, d1, 10)}}>Different first frame.</span>
      </div>
    </AbsoluteFill>
  );
};

// 7 ─ CTA: Episode 01 of The Scroll-Stop Edit Lab, by Neuraxaa. Follow + comment.
export const Cta: React.FC<{f: number}> = ({f}) => {
  const c1 = lineAt('cta', 1);
  const c2 = lineAt('cta', 2);
  const tap = c1 + 18;
  const following = f >= tap;
  const comment = prog(f, c2, 14, ease.out);
  const typed = 'Hooks. My reels get skipped in 2 seconds…';
  const chars = Math.floor(clamp01((f - c2 - 10) / 60) * typed.length);
  const t = (n: number) => prog(f, n, 16, ease.out);
  return (
    <AbsoluteFill>
      <Backdrop f={f} gy={30} glow={1.2} />
      <div style={{position: 'absolute', left: 80, right: 80, top: 260}}>
        <div style={{display: 'inline-flex', alignItems: 'center', gap: 12, padding: '12px 24px', borderRadius: 999, border: `2px solid ${C.lime}`, color: C.lime, fontFamily: FONT.sans, fontWeight: 800, fontSize: 26, letterSpacing: 5, opacity: t(2)}}>EPISODE {BRAND.episode}</div>
        <div style={{marginTop: 40, fontFamily: FONT.display, fontWeight: 900, fontSize: 150, letterSpacing: -6, lineHeight: 0.9, color: C.white}}>
          {['The', 'Scroll-Stop'].map((w, i) => (
            <div key={w} style={{opacity: t(6 + i * 6), transform: `translateY(${(1 - t(6 + i * 6)) * 50}px)`, filter: `blur(${(1 - t(6 + i * 6)) * 10}px)`}}>{w}</div>
          ))}
          <div style={{fontFamily: FONT.serif, fontStyle: 'italic', fontWeight: 400, color: C.lime, fontSize: 170, letterSpacing: -3, opacity: t(18), transform: `translateY(${(1 - t(18)) * 50}px)`}}>Edit Lab</div>
        </div>
        <div style={{marginTop: 36, display: 'flex', alignItems: 'center', gap: 18, opacity: t(34)}}>
          <Img src={staticFile(BRAND.logo)} style={{width: 76, height: 76, borderRadius: 18}} />
          <div style={{fontFamily: FONT.sans, fontWeight: 600, fontSize: 34, color: C.silver}}>
            by <span style={{fontWeight: 800, color: C.white}}>{BRAND.name}</span>
          </div>
        </div>
      </div>
      {/* follow */}
      <div style={{position: 'absolute', left: 80, top: 1180, display: 'flex', gap: 20, alignItems: 'center', opacity: prog(f, c1 - 4, 10), transform: `translateY(${(1 - prog(f, c1 - 4, 12)) * 30}px)`}}>
        <div style={{padding: '24px 54px', borderRadius: 999, background: following ? C.panel : C.lime, border: `2px solid ${following ? C.lime : C.lime}`, color: following ? C.lime : '#101010', fontFamily: FONT.display, fontWeight: 900, fontSize: 46, transform: `scale(${f >= tap && f < tap + 6 ? 0.94 : 1})`}}>{following ? 'Following ✓' : 'Follow'}</div>
        <div style={{fontFamily: FONT.sans, fontSize: 28, fontWeight: 600, color: C.muted}}>for Episode 02</div>
        {f > tap - 12 && f < tap + 14 && <div style={{position: 'absolute', left: 150, top: 30, width: 70, height: 70, borderRadius: 70, background: 'rgba(255,255,255,0.3)', border: '3px solid #fff', transform: `scale(${f >= tap ? 0.8 : 1})`, opacity: 1 - prog(f, tap + 2, 12)}} />}
      </div>
      {/* comment */}
      <div style={{position: 'absolute', left: 80, right: 80, top: 1370, opacity: comment, transform: `translateY(${(1 - comment) * 40}px)`, padding: '28px 30px', borderRadius: 30, background: C.panel, border: `1px solid ${C.line}`, fontFamily: FONT.sans}}>
        <div style={{fontSize: 24, fontWeight: 700, letterSpacing: 3, color: C.muted}}>COMMENT · WHAT DO YOU STRUGGLE WITH?</div>
        <div style={{marginTop: 14, fontSize: 36, fontWeight: 600, color: C.white, minHeight: 50}}>
          {typed.slice(0, chars)}
          <span style={{display: 'inline-block', width: 3, height: 38, background: C.lime, marginLeft: 4, verticalAlign: 'middle', opacity: Math.floor(f / 8) % 2}} />
        </div>
      </div>
      <div style={{display: 'none'}}>{SCENES.cta.dur}</div>
    </AbsoluteFill>
  );
};
