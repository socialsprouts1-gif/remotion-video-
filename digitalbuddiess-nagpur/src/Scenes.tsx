// Digital Buddiess (Nagpur): scenes. Each is a pure function of its local frame `f`; beats are tied to the
// voice with lineAt()/wordAt(). Every scene runs inside a virtual camera (Cam) with punch-ins, shake and motion blur.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BRAND, C, FONT, SCENES, lineAt, wordAt} from './config';
import {ease, mix, prog, rand} from './lib/anim';
import {Burst, Cam, Chars, Dust, Flash, Rise, Sweep, addShakes, clamp01, hit, punches, rgbSplit, shake} from './lib/fx';

const ACC = C.lime;
const accA = (a: number) => `rgba(242,106,46,${a})`;

/** Studio backdrop: ink-black, perspective grid floor, warm light leak, dust. */
export const Backdrop: React.FC<{f: number; glow?: number; gx?: number; gy?: number; seed?: number}> = ({f, glow = 1, gx = 50, gy = 40, seed = 1}) => (
  <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
    <AbsoluteFill style={{perspective: 900}}>
      <div style={{position: 'absolute', left: -1000, right: -1000, top: 950, height: 1800, transform: 'rotateX(72deg)', transformOrigin: '50% 0', opacity: 0.5, backgroundImage: `linear-gradient(${C.line} 2px, transparent 2px), linear-gradient(90deg, ${C.line} 2px, transparent 2px)`, backgroundSize: '120px 120px', backgroundPosition: `0 ${(f * 3) % 120}px`, maskImage: 'linear-gradient(180deg, black, transparent 80%)', WebkitMaskImage: 'linear-gradient(180deg, black, transparent 80%)'}} />
    </AbsoluteFill>
    <AbsoluteFill style={{background: `radial-gradient(circle at ${gx + Math.sin(f / 60) * 6}% ${gy + Math.cos(f / 70) * 4}%, ${accA(0.17 * glow)} 0%, transparent 45%)`}} />
    <AbsoluteFill style={{background: `radial-gradient(circle at ${15 + Math.sin(f / 80) * 10}% ${85 + Math.cos(f / 90) * 5}%, rgba(76,125,255,0.10) 0%, transparent 38%)`}} />
    <Dust f={f} seed={seed} />
  </AbsoluteFill>
);

/** The Digital Buddiess "D" mark: three concentric orange D strokes (recreated from the brand logo). */
export const DMark: React.FC<{size: number; draw?: number; color?: string}> = ({size, draw = 1, color = ACC}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    {['M8 6 H48 A44 44 0 0 1 48 94 H8 Z', 'M19 17 H48 A33 33 0 0 1 48 83 H19 Z', 'M30 28 H48 A22 22 0 0 1 48 72 H30 Z'].map((d, i) => (
      <path key={i} d={d} stroke={color} strokeWidth={5.5} fill="none" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - clamp01(draw * 1.6 - i * 0.3)} />
    ))}
  </svg>
);

/** Full lockup: D mark + DIGITAL / BUDDIESS + tagline. `dark` = black type (for white surfaces). */
export const Lockup: React.FC<{h: number; dark?: boolean; draw?: number; tag?: boolean}> = ({h, dark = false, draw = 1, tag = true}) => {
  const ink = dark ? '#111' : C.white;
  return (
    <div style={{display: 'flex', alignItems: 'center', gap: h * 0.16}}>
      <DMark size={h} draw={draw} />
      <div style={{fontFamily: FONT.wide, lineHeight: 0.92, opacity: clamp01(draw * 2 - 0.6)}}>
        <div style={{fontWeight: 800, fontSize: h * 0.36, letterSpacing: h * 0.012, color: ink}}>DIGITAL</div>
        <div style={{fontWeight: 800, fontSize: h * 0.36, letterSpacing: h * 0.012, color: ink}}>BUDDIESS</div>
        {tag && <div style={{fontWeight: 700, fontSize: h * 0.115, letterSpacing: h * 0.018, color: dark ? '#3A2A22' : ACC, marginTop: h * 0.05}}>{BRAND.tagline}</div>}
      </div>
    </div>
  );
};

/** Round avatar like the Instagram profile picture: white disc with the dark lockup. */
export const Avatar: React.FC<{size: number}> = ({size}) => (
  <div style={{width: size, height: size, borderRadius: size, background: '#fff', display: 'grid', placeItems: 'center'}}>
    <Lockup h={size * 0.26} dark />
  </div>
);

/** HUD over everything: corner brackets, brand tag, city tag. */
export const Hud: React.FC<{frame: number}> = ({frame}) => {
  const corners: React.CSSProperties[] = [
    {left: 40, top: 40, borderLeftWidth: 3, borderTopWidth: 3},
    {right: 40, top: 40, borderRightWidth: 3, borderTopWidth: 3},
    {left: 40, bottom: 40, borderLeftWidth: 3, borderBottomWidth: 3},
    {right: 40, bottom: 40, borderRightWidth: 3, borderBottomWidth: 3},
  ];
  return (
    <AbsoluteFill style={{pointerEvents: 'none', fontFamily: FONT.sans}}>
      {corners.map((c, r) => (
        <div key={r} style={{position: 'absolute', width: 56, height: 56, borderColor: 'rgba(247,246,243,0.5)', borderStyle: 'solid', borderWidth: 0, ...c}} />
      ))}
      <div style={{position: 'absolute', left: 116, display: 'flex', alignItems: 'center', gap: 12, fontSize: 22, fontWeight: 800, letterSpacing: 3, color: C.silver, top: 56}}>
        <Lockup h={46} tag={false} />
      </div>
      <div style={{position: 'absolute', right: 116, top: 66, fontSize: 22, fontWeight: 700, letterSpacing: 3, color: C.muted}}>
        NAGPUR · <span style={{color: ACC}}>MH</span>
      </div>
    </AbsoluteFill>
  );
};

const Pin: React.FC<{size: number; color?: string}> = ({size, color = ACC}) => (
  <svg width={size} height={size * 1.3} viewBox="0 0 40 52">
    <path d="M20 0 C31 0 40 9 40 20 C40 34 20 52 20 52 C20 52 0 34 0 20 C0 9 9 0 20 0 Z" fill={color} />
    <circle cx={20} cy={19} r={7.5} fill="#140A02" />
  </svg>
);

const Badge: React.FC<{ok: boolean; size: number}> = ({ok, size}) => (
  <div style={{width: size, height: size, borderRadius: size, background: ok ? C.good : C.red, display: 'grid', placeItems: 'center', color: '#0A0A0E', fontFamily: FONT.display, fontWeight: 900, fontSize: size * 0.6, boxShadow: `0 0 ${size * 0.5}px ${ok ? C.good : C.red}`}}>{ok ? '✓' : '✕'}</div>
);

// ── 1 · Hook ───────────────────────────────────────────────────────────────
// A pin drops on a 3-D map of Nagpur; "90%" slams in; ten storefronts rise off the map and nine flip red
// on "galti". On the second line a scanner sweeps them: 9/10, same mistake.
const SHOPS = ['Café', 'Salon', 'Boutique', 'Gym', 'Clinic', 'Bakery', 'Realty', 'Jewels', 'Studio', 'Classes'];
const SHOP_HUE = [24, 330, 280, 200, 160, 40, 210, 50, 0, 120];
const GOOD_SHOP = 7;

const Shop: React.FC<{i: number; w: number; h: number}> = ({i, w, h}) => {
  const hue = SHOP_HUE[i];
  return (
    <div style={{position: 'absolute', inset: 0, borderRadius: 18, overflow: 'hidden', background: C.panel, border: `1px solid ${C.line}`}}>
      <div style={{height: h * 0.2, backgroundImage: `repeating-linear-gradient(90deg, hsl(${hue},70%,55%) 0 ${w / 8}px, #F4EFE6 ${w / 8}px ${w / 4}px)`, borderBottomLeftRadius: 10, borderBottomRightRadius: 10}} />
      <div style={{position: 'absolute', left: w * 0.12, right: w * 0.12, top: h * 0.3, height: h * 0.32, borderRadius: 8, background: `linear-gradient(160deg, hsl(${hue},40%,32%), hsl(${hue},30%,18%))`}} />
      <div style={{position: 'absolute', left: '50%', bottom: h * 0.18, width: w * 0.22, height: h * 0.18, transform: 'translateX(-50%)', borderRadius: '6px 6px 0 0', background: '#2C2C35'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 10, textAlign: 'center', fontFamily: FONT.sans, fontWeight: 800, fontSize: 22, color: C.silver}}>{SHOPS[i]}</div>
    </div>
  );
};

export const Hook: React.FC<{f: number}> = ({f}) => {
  const p90 = wordAt('hook', 0, 2);
  const galti = wordAt('hook', 0, 6);
  const b1 = lineAt('hook', 1);
  const mapIn = prog(f, 0, 24, ease.out);
  const pin = prog(f, 4, 14, ease.out);
  const up = prog(f, p90 - 10, 16, ease.inOut);
  const n90 = prog(f, p90 - 3, 12, ease.out);
  const count = Math.round(mix(prog(f, p90 - 3, 18, ease.out), 0, 90));
  const scan = prog(f, b1 + 2, 34, ease.inOut);
  const TW = 168;
  const TH = 210;
  const roads = [
    'M -100 300 C 300 260 500 420 1700 340',
    'M 200 -50 C 260 400 420 700 380 1500',
    'M 1400 -50 C 1100 500 900 800 1000 1500',
    'M -100 900 C 400 820 900 980 1700 860',
    'M 600 -50 L 820 1500',
  ];
  return (
    <AbsoluteFill>
      <Backdrop f={f} gy={45} />
      <Cam f={f} keys={[{at: 0, s: 1.35, y: 140, r: -3}, {at: p90 - 8, s: 1, y: 0, r: 0}, {at: b1, s: 1.0}, {at: b1 + 60, s: 1.06}]} punch={punches(f, [p90], 0.08) + punches(f, [galti], 0.1, 18)} shake={shake(f, galti, 20, 16)} rgb={hit(f, galti, 12, 12)}>
        {/* 3-D map plane */}
        <div style={{position: 'absolute', inset: 0, perspective: 1000, opacity: mapIn}}>
          <div style={{position: 'absolute', left: -260, top: 640, width: 1600, height: 1500, transform: `rotateX(${mix(mapIn, 75, 62)}deg)`, transformOrigin: '50% 0', background: 'radial-gradient(circle at 50% 10%, #1C1C24, #0E0E13 60%)', borderRadius: 40}}>
            <svg width={1600} height={1500} style={{position: 'absolute', inset: 0}}>
              <path d="M -50 620 C 300 540 600 700 900 600 C 1200 500 1400 640 1700 580" stroke="rgba(76,125,255,0.35)" strokeWidth={36} fill="none" />
              {roads.map((d, i) => (
                <path key={i} d={d} stroke={i % 2 ? '#34343F' : '#3E3E4A'} strokeWidth={i === 4 ? 10 : 16} fill="none" strokeDasharray={2400} strokeDashoffset={2400 * (1 - prog(f, i * 3, 30, ease.out))} />
              ))}
              {Array.from({length: 40}).map((_, i) => (
                <rect key={i} x={rand(i) * 1600} y={rand(i + 50) * 1400} width={30 + rand(i + 9) * 60} height={30 + rand(i + 19) * 60} rx={6} fill="#1F1F28" opacity={prog(f, 6 + i * 0.4, 10)} />
              ))}
            </svg>
          </div>
        </div>
        {/* pin + city label (moves up when 90% lands) */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, transform: `translateY(${-up * 470}px) scale(${mix(up, 1, 0.6)})`, transformOrigin: '50% 40%', opacity: 1 - prog(f, p90 - 6, 8)}}>
          {[0, 1, 2].map((k) => {
            const t = ((f - 14 - k * 12) % 36) / 36;
            if (f < 14 + k * 12) return null;
            return <div key={k} style={{position: 'absolute', left: 540 - 140 * t - 20, top: 812 - 40 * t, width: 40 + 280 * t, height: 16 + 80 * t, borderRadius: '50%', border: `3px solid ${ACC}`, opacity: (1 - t) * (1 - up)}} />;
          })}
          <div style={{position: 'absolute', left: 540 - 45, top: 700, transform: `translateY(${(1 - pin) * -420}px) scale(${mix(pin, 0.6, 1)})`, filter: `drop-shadow(0 18px 24px ${accA(0.5)})`}}>
            <Pin size={90} />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 470, textAlign: 'center'}}>
            <Chars text="NAGPUR" f={f} at={8} stagger={2} style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 190, letterSpacing: -6, color: C.white}} />
          </div>
        </div>
        {/* 90% */}
        {f >= p90 - 4 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', transform: `scale(${mix(n90, 2.4, 1)})`, opacity: clamp01(n90 * 3), filter: rgbSplit(hit(f, p90, 12, 10)) || undefined}}>
            <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 330, letterSpacing: -14, lineHeight: 0.9, color: C.white, fontVariantNumeric: 'tabular-nums'}}>
              {count}
              <span style={{color: ACC}}>%</span>
            </div>
            <Rise f={f} at={galti - 2} style={{fontFamily: FONT.serif, fontStyle: 'italic', fontSize: 84, color: C.silver, marginTop: 4}}>
              brands · <span style={{color: C.red}}>ek hi galti</span>
            </Rise>
          </div>
        )}
        {/* storefront tiles */}
        <div style={{position: 'absolute', inset: 0, perspective: 1400}}>
          {SHOPS.map((_, i) => {
            const col = i % 5;
            const row = Math.floor(i / 5);
            const x = 84 + col * (TW + 18);
            const y = 940 + row * (TH + 22);
            const p = prog(f, p90 + 2 + i * 1.6, 16, ease.out);
            const good = i === GOOD_SHOP;
            const flip = good ? 0 : prog(f, galti + [3, 0, 5, 2, 7, 1, 4, 0, 6, 3][i] * 1.5, 12, ease.inOut);
            const pulse = !good && flip >= 1 ? 0.5 + 0.5 * Math.sin((f - galti) / 4 + i) : 0;
            const scanned = scan > 0 && scan * 1100 > x - 40;
            if (p <= 0) return null;
            return (
              <div key={i} style={{position: 'absolute', left: x, top: y, width: TW, height: TH, transformStyle: 'preserve-3d', transform: `translateY(${(1 - p) * 240}px) rotateX(${(1 - p) * -80}deg) scale(${good && f > galti ? 1 + 0.06 * prog(f, galti, 10) : 1})`, opacity: p}}>
                <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: `rotateY(${flip * 180}deg)`}}>
                  <Shop i={i} w={TW} h={TH} />
                  {good && f > galti && <div style={{position: 'absolute', inset: -6, borderRadius: 22, border: `4px solid ${C.good}`, boxShadow: `0 0 30px ${C.good}`, opacity: prog(f, galti, 10)}} />}
                  {good && f > galti && (
                    <div style={{position: 'absolute', right: -14, top: -14, transform: `scale(${prog(f, galti + 2, 10)})`}}>
                      <Badge ok size={46} />
                    </div>
                  )}
                </div>
                <div style={{position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: `rotateY(${flip * 180 - 180}deg)`, borderRadius: 18, background: `linear-gradient(160deg, #3A0E18, #1A0A0E)`, border: `3px solid ${C.red}`, boxShadow: `0 0 ${20 + pulse * 30}px rgba(255,51,85,${0.4 + pulse * 0.4})`, display: 'grid', placeItems: 'center', fontFamily: FONT.display}}>
                  <div style={{textAlign: 'center'}}>
                    <div style={{fontSize: 96, fontWeight: 900, color: C.red, lineHeight: 1}}>!</div>
                    <div style={{fontSize: 22, fontWeight: 800, letterSpacing: 3, color: '#FFB3C0', marginTop: 6}}>GALTI</div>
                  </div>
                </div>
                {scanned && <div style={{position: 'absolute', inset: 0, borderRadius: 18, background: accA(0.12 * (1 - prog(f, b1 + 40, 20)))}} />}
              </div>
            );
          })}
        </div>
        {/* scanner */}
        {scan > 0 && scan < 1 && <div style={{position: 'absolute', left: 60 + scan * 960, top: 910, width: 6, height: 500, background: ACC, boxShadow: `0 0 30px ${ACC}, 0 0 80px ${ACC}`}} />}
        {f >= b1 && (
          <div style={{position: 'absolute', left: 84, right: 84, top: 1420, display: 'flex', justifyContent: 'space-between', fontFamily: FONT.sans, fontSize: 24, fontWeight: 800, letterSpacing: 3, opacity: prog(f, b1, 8)}}>
            <span style={{color: C.muted}}>SCAN · NAGPUR</span>
            <span style={{color: C.red}}>{Math.min(9, Math.floor(scan * 10))}/10 · SAME MISTAKE</span>
          </div>
        )}
        <Burst f={f} at={galti} x={540} y={1170} color={C.red} r={520} n={22} />
      </Cam>
      <Flash f={f} at={galti} dur={4} max={0.45} />
    </AbsoluteFill>
  );
};

// ── 2 · Poster ─────────────────────────────────────────────────────────────
// A 3-D phone profile; offer posters fly in and slam into the grid one after another.
// "POSTER = MARKETING" builds above, and the "=" glitches to "≠" on the way out.
const POSTERS = [
  {t: '50% OFF', bg: '#E53935'},
  {t: 'NEW ARRIVAL', bg: '#1E88E5'},
  {t: 'DIWALI SALE', bg: '#F9A825'},
  {t: 'BUY 1 GET 1', bg: '#8E24AA'},
  {t: 'OPEN NOW', bg: '#43A047'},
  {t: 'FLAT 30%', bg: '#F4511E'},
  {t: 'HAPPY HOLI', bg: '#D81B60'},
  {t: 'BIG OFFER', bg: '#3949AB'},
  {t: 'LIMITED', bg: '#00897B'},
];

export const Poster: React.FC<{f: number}> = ({f}) => {
  const sirf = wordAt('poster', 0, 4);
  const posterW = wordAt('poster', 0, 5);
  const mk = wordAt('poster', 0, 9);
  const dur = SCENES.poster.dur;
  const neq = dur - 10;
  const PW = 560;
  const PH = 1000;
  const cell = (PW - 48) / 3;
  const tilt = prog(f, 0, dur, ease.soft);
  return (
    <AbsoluteFill>
      <Backdrop f={f} gx={50} gy={60} seed={2} />
      <Cam f={f} keys={[{at: 0, s: 1.1, r: 2}, {at: posterW, s: 1, r: 0}, {at: dur, s: 1.05}]} punch={punches(f, POSTERS.map((_, i) => posterW - 4 + i * 5 + 6), 0.018, 8) + punches(f, [neq], 0.06)} shake={shake(f, neq, 12, 10)} rgb={hit(f, neq, 12, 10)}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 210, display: 'flex', justifyContent: 'center', alignItems: 'baseline', gap: 26, fontFamily: FONT.display, fontWeight: 900, fontSize: 112, letterSpacing: -4, color: C.white}}>
          <Chars text="POSTER" f={f} at={sirf} stagger={1.6} />
          {f >= mk - 4 && <span style={{color: f >= neq ? C.red : ACC, opacity: prog(f, mk - 4, 6), transform: `scale(${mix(prog(f, mk - 4, 8), 1.8, 1)})`, display: 'inline-block'}}>{f >= neq ? '≠' : '='}</span>}
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center'}}>
          <Rise f={f} at={mk - 2} style={{fontFamily: FONT.serif, fontStyle: 'italic', fontSize: 104, color: ACC}}>
            marketing?
          </Rise>
        </div>
        <div style={{position: 'absolute', inset: 0, perspective: 1600}}>
          <div style={{position: 'absolute', left: 540 - PW / 2, top: 500, width: PW, height: PH, transformStyle: 'preserve-3d', transform: `rotateY(${mix(tilt, -20, -6)}deg) rotateX(${mix(tilt, 10, 4)}deg) translateY(${(1 - prog(f, 0, 16, ease.out)) * 300}px)`}}>
            <div style={{position: 'absolute', inset: 0, borderRadius: 60, background: '#0D0D12', border: '10px solid #26262E', boxShadow: '0 60px 140px rgba(0,0,0,0.7)'}} />
            <div style={{position: 'absolute', left: 24, right: 24, top: 50, display: 'flex', alignItems: 'center', gap: 18, fontFamily: FONT.sans}}>
              <div style={{width: 90, height: 90, borderRadius: 90, background: 'linear-gradient(135deg,#555,#333)', border: '3px solid #444'}} />
              <div>
                <div style={{fontWeight: 800, fontSize: 28, color: C.white}}>yourbrand.nagpur</div>
                <div style={{fontSize: 20, color: C.muted, marginTop: 4}}>9 posts · 312 followers</div>
              </div>
            </div>
            {POSTERS.map((p, i) => {
              const at = posterW - 4 + i * 5;
              const t = prog(f, at, 7, ease.out);
              if (f < at) return null;
              const col = i % 3;
              const row = Math.floor(i / 3);
              const ang = rand(i * 7) * Math.PI * 2;
              return (
                <div key={i} style={{position: 'absolute', left: 24 + col * (cell + 0), top: 190 + row * (cell + 0), width: cell - 6, height: cell - 6, borderRadius: 10, background: p.bg, display: 'grid', placeItems: 'center', textAlign: 'center', fontFamily: FONT.display, fontWeight: 900, fontSize: 30, lineHeight: 1, color: '#fff', padding: 10, transform: `translate(${Math.cos(ang) * 900 * (1 - t)}px, ${Math.sin(ang) * 900 * (1 - t)}px) scale(${mix(t, 2.8, 1)}) rotate(${(1 - t) * (rand(i) - 0.5) * 60}deg)`, boxShadow: t < 1 ? '0 30px 60px rgba(0,0,0,0.6)' : 'none', filter: t < 0.9 ? `blur(${(1 - t) * 6}px)` : undefined}}>
                  <div>
                    {p.t}
                    <div style={{fontSize: 14, fontWeight: 700, marginTop: 6, opacity: 0.8}}>SHOP NOW</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Cam>
    </AbsoluteFill>
  );
};

// ── 3 · Reach ──────────────────────────────────────────────────────────────
// A tilted insights dashboard: REACH rockets up with a drawn sparkline; CLIENTS stays flat at 0,
// and on "client nahi" the flatline pulses red and a 0 CLIENTS stamp slams.
export const Reach: React.FC<{f: number}> = ({f}) => {
  const rw = wordAt('reach', 0, 4);
  const cl = wordAt('reach', 0, 7);
  const nahi = wordAt('reach', 0, 8);
  const rp = prog(f, rw - 6, 36, ease.out);
  const reach = Math.round(mix(rp, 0, 24800));
  const sp = 'M 0 200 C 80 190 120 170 180 150 C 240 130 280 140 340 100 C 400 60 460 70 520 40 C 580 15 620 20 760 5';
  const stamp = prog(f, nahi + 2, 7, ease.out);
  const tilt = prog(f, 0, SCENES.reach.dur, ease.soft);
  return (
    <AbsoluteFill>
      <Backdrop f={f} gy={35} seed={3} />
      <Cam f={f} keys={[{at: 0, s: 1.12, y: 180}, {at: cl - 8, s: 1.12, y: 180}, {at: cl + 4, s: 1.08, y: -170}, {at: SCENES.reach.dur, s: 1.02, y: -60}]} punch={punches(f, [rw], 0.04) + punches(f, [nahi + 2], 0.09, 18)} shake={shake(f, nahi + 2, 18, 14)} rgb={hit(f, nahi + 2, 12, 10)}>
        <div style={{position: 'absolute', left: 90, top: 260, fontFamily: FONT.sans, fontSize: 24, fontWeight: 800, letterSpacing: 5, color: C.muted}}>
          <Rise f={f} at={2}>INSIGHTS · LAST 30 DAYS</Rise>
        </div>
        <div style={{position: 'absolute', inset: 0, perspective: 1600}}>
          <div style={{position: 'absolute', inset: 0, transform: `rotateX(${mix(tilt, 18, 8)}deg) rotateY(${mix(tilt, 14, 4)}deg)`, transformOrigin: '50% 50%'}}>
            {/* reach panel */}
            <div style={{position: 'absolute', left: 90, right: 90, top: 340, height: 470, borderRadius: 32, background: C.panel, border: `1px solid ${C.line}`, padding: 36, fontFamily: FONT.sans, boxShadow: `0 40px 100px rgba(0,0,0,0.5), 0 0 ${50 * rp}px ${accA(0.18)}`}}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <span style={{fontSize: 30, fontWeight: 800, letterSpacing: 4, color: C.silver}}>👁 REACH</span>
                <span style={{padding: '8px 16px', borderRadius: 12, background: accA(0.15), color: ACC, fontWeight: 800, fontSize: 24}}>▲ {Math.round(rp * 940)}%</span>
              </div>
              <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 150, color: C.white, letterSpacing: -5, fontVariantNumeric: 'tabular-nums', marginTop: 6}}>{reach.toLocaleString('en-IN')}</div>
              <svg width={760} height={210} viewBox="0 0 760 210" style={{position: 'absolute', left: 36, bottom: 24}}>
                <defs>
                  <linearGradient id="rg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor={ACC} stopOpacity={0.4} />
                    <stop offset="1" stopColor={ACC} stopOpacity={0} />
                  </linearGradient>
                  <clipPath id="rc">
                    <rect x={0} y={0} width={760 * rp} height={210} />
                  </clipPath>
                </defs>
                <path d={`${sp} L 760 210 L 0 210 Z`} fill="url(#rg)" clipPath="url(#rc)" />
                <path d={sp} stroke={ACC} strokeWidth={6} fill="none" clipPath="url(#rc)" style={{filter: `drop-shadow(0 0 8px ${ACC})`}} />
              </svg>
            </div>
            {/* clients panel */}
            <div style={{position: 'absolute', left: 90, right: 90, top: 860, height: 470, borderRadius: 32, background: C.panel, border: `1px solid ${f >= nahi ? C.red : C.line}`, padding: 36, fontFamily: FONT.sans, boxShadow: f >= nahi ? `0 0 ${40 + Math.sin(f / 3) * 15}px rgba(255,51,85,0.35)` : '0 40px 100px rgba(0,0,0,0.5)', opacity: prog(f, 4, 14)}}>
              <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
                <span style={{fontSize: 30, fontWeight: 800, letterSpacing: 4, color: C.silver}}>🤝 CLIENTS</span>
                <span style={{padding: '8px 16px', borderRadius: 12, background: 'rgba(255,51,85,0.15)', color: C.red, fontWeight: 800, fontSize: 24}}>— 0%</span>
              </div>
              <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 150, color: f >= nahi ? C.red : C.white, letterSpacing: -5, marginTop: 6, transform: `translateX(${f >= nahi && f < nahi + 12 ? Math.sin(f * 2.5) * 10 : 0}px)`}}>0</div>
              <svg width={760} height={210} viewBox="0 0 760 210" style={{position: 'absolute', left: 36, bottom: 24}}>
                <path d={`M 0 170 L ${760 * prog(f, 8, 50, ease.inOut)} 170`} stroke={f >= nahi ? C.red : C.muted} strokeWidth={6} fill="none" />
                {f >= nahi && <circle cx={760 * prog(f, 8, 50, ease.inOut)} cy={170} r={10 + Math.sin(f / 3) * 4} fill={C.red} />}
              </svg>
            </div>
          </div>
        </div>
        {f >= nahi + 2 && (
          <div style={{position: 'absolute', left: 0, right: 0, top: 1010, textAlign: 'center', transform: `scale(${mix(stamp, 3, 1)}) rotate(${mix(stamp, -14, -6)}deg)`, opacity: clamp01(stamp * 3), filter: rgbSplit(hit(f, nahi + 2, 14, 12)) || undefined}}>
            <span style={{display: 'inline-block', padding: '12px 40px', border: `10px solid ${C.red}`, borderRadius: 20, color: C.red, fontFamily: FONT.display, fontWeight: 900, fontSize: 110, letterSpacing: 3, background: 'rgba(10,10,14,0.7)'}}>CLIENT NAHI</span>
          </div>
        )}
        <Burst f={f} at={nahi + 2} x={540} y={1090} color={C.red} r={480} />
      </Cam>
    </AbsoluteFill>
  );
};

// ── 4 · Trust ──────────────────────────────────────────────────────────────
// The camera climbs a chain: CLIENT ← TRUST ← STORY. Each link draws in on its word,
// then the camera pulls back and energy flows down the chain.
const IconClient: React.FC = () => (
  <svg width={110} height={110} viewBox="0 0 24 24">
    <circle cx={12} cy={8} r={4.2} fill={C.white} />
    <path d="M3.5 21 C4 15.5 8 13.5 12 13.5 C16 13.5 20 15.5 20.5 21 Z" fill={C.white} />
  </svg>
);
const IconTrust: React.FC = () => (
  <svg width={110} height={110} viewBox="0 0 24 24">
    <path d="M12 2 L20 5 V11 C20 16.5 16.5 20.5 12 22 C7.5 20.5 4 16.5 4 11 V5 Z" fill="#140A02" />
    <path d="M8 12 L11 15 L16.5 9" stroke={C.white} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const IconStory: React.FC = () => (
  <svg width={110} height={110} viewBox="0 0 24 24">
    <rect x={3} y={4} width={18} height={16} rx={3} fill="#140A02" />
    <path d="M10 8.5 L15.5 12 L10 15.5 Z" fill={C.white} />
  </svg>
);

export const Trust: React.FC<{f: number}> = ({f}) => {
  const tw = wordAt('trust', 0, 3);
  const sw = wordAt('trust', 1, 4);
  const NODES = [
    {y: 1250, label: 'CLIENT', at: 2, Icon: IconClient, fill: C.panel, ring: C.white},
    {y: 880, label: 'TRUST', at: tw - 4, Icon: IconTrust, fill: ACC, ring: ACC},
    {y: 510, label: 'STORY', at: sw - 4, Icon: IconStory, fill: C.lime2, ring: C.lime2},
  ];
  const back = prog(f, sw + 10, 18, ease.inOut);
  const NX = 330;
  return (
    <AbsoluteFill>
      <Backdrop f={f} gy={50} seed={4} glow={0.6 + back * 0.6} />
      <Cam
        f={f}
        keys={[{at: 0, s: 1.15, y: -333}, {at: tw - 8, s: 1.15, y: -333}, {at: tw + 4, s: 1.1, y: 88}, {at: sw - 8, s: 1.1, y: 88}, {at: sw + 4, s: 1.1, y: 495}, {at: sw + 10, s: 1.1, y: 495}, {at: sw + 28, s: 0.9, y: 0}]}
        punch={punches(f, [tw, sw], 0.07, 16)}
        shake={addShakes(shake(f, tw, 10, 10), shake(f, sw, 10, 10))}
      >
        {/* connectors */}
        {[0, 1].map((k) => {
          const a = NODES[k];
          const b = NODES[k + 1];
          const p = prog(f, b.at, 12, ease.out);
          const top = b.y + 120;
          const h = a.y - b.y - 240;
          return (
            <div key={k} style={{position: 'absolute', left: NX - 3, top, width: 6, height: h, transformOrigin: '50% 100%', transform: `scaleY(${p})`, background: `linear-gradient(180deg, ${b.ring}, ${a.ring})`, borderRadius: 6, boxShadow: `0 0 16px ${accA(0.6)}`}}>
              {p >= 1 &&
                [0, 1, 2].map((j) => {
                  const t = ((f + j * 10) % 30) / 30;
                  return <div key={j} style={{position: 'absolute', left: -7, top: t * h - 10, width: 20, height: 20, borderRadius: 20, background: '#fff', boxShadow: `0 0 18px ${ACC}`, opacity: Math.sin(t * Math.PI)}} />;
                })}
              <div style={{position: 'absolute', left: 34, top: h / 2 - 24, fontFamily: FONT.serif, fontStyle: 'italic', fontSize: 44, color: C.silver, whiteSpace: 'nowrap', opacity: p}}>se aata hai ↓</div>
            </div>
          );
        })}
        {NODES.map((n) => {
          const p = prog(f, n.at, 16, ease.out);
          if (p <= 0) return null;
          return (
            <div key={n.label} style={{position: 'absolute', left: NX - 120, top: n.y - 120, width: 240, height: 240, perspective: 800}}>
              <div style={{width: 240, height: 240, borderRadius: 240, background: n.fill, border: `5px solid ${n.ring}`, display: 'grid', placeItems: 'center', transform: `rotateY(${(1 - p) * 180}deg) scale(${mix(p, 0.3, 1)})`, opacity: clamp01(p * 2), boxShadow: `0 0 ${60 * p}px ${n.ring === C.white ? 'rgba(255,255,255,0.25)' : accA(0.55)}`}}>
                <n.Icon />
              </div>
              {[0, 1].map((k) => {
                const t = ((f - n.at - k * 15) % 30) / 30;
                return f > n.at ? <div key={k} style={{position: 'absolute', inset: -40 * t, borderRadius: '50%', border: `2px solid ${n.ring}`, opacity: (1 - t) * 0.6}} /> : null;
              })}
              <div style={{position: 'absolute', left: 270, top: 76, fontFamily: FONT.display, fontWeight: 900, fontSize: 88, letterSpacing: -3, color: n.label === 'CLIENT' ? C.white : n.ring, whiteSpace: 'nowrap'}}>
                <Chars text={n.label} f={f} at={n.at + 2} stagger={1.5} />
              </div>
            </div>
          );
        })}
        <Burst f={f} at={tw} x={NX} y={880} r={360} n={14} />
        <Burst f={f} at={sw} x={NX} y={510} r={360} n={14} color={C.lime2} />
      </Cam>
    </AbsoluteFill>
  );
};

// ── 5 · Brand ──────────────────────────────────────────────────────────────
// Iris opens; the three D strokes draw on over slow light rays, the wordmark and tagline settle,
// then "alag hai." rises underneath.
export const Brand: React.FC<{f: number}> = ({f}) => {
  const al = wordAt('brand', 0, 3);
  const draw = prog(f, 2, 22, ease.inOut);
  const lp = prog(f, 2, 18, ease.out);
  return (
    <AbsoluteFill>
      <Backdrop f={f} gy={40} glow={1.4} seed={5} />
      <Cam f={f} keys={[{at: 0, s: 1.12}, {at: 26, s: 1}, {at: SCENES.brand.dur, s: 1.03}]} punch={punches(f, [al], 0.035)}>
        <div style={{position: 'absolute', left: 540 - 700, top: 760 - 700, width: 1400, height: 1400, borderRadius: '50%', background: `repeating-conic-gradient(from ${f * 0.8}deg, ${accA(0.1)} 0deg 5deg, transparent 5deg 20deg)`, maskImage: 'radial-gradient(circle, black 10%, transparent 60%)', WebkitMaskImage: 'radial-gradient(circle, black 10%, transparent 60%)', opacity: lp}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 600, display: 'flex', justifyContent: 'center', transform: `scale(${mix(lp, 0.86, 1)})`}}>
          <Lockup h={300} draw={draw} />
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 1010, textAlign: 'center'}}>
          <Rise f={f} at={al - 2} style={{fontFamily: FONT.serif, fontStyle: 'italic', fontSize: 150, color: ACC}}>
            alag hai.
          </Rise>
        </div>
        <Sweep f={f} at={20} dur={24} o={0.22} />
      </Cam>
    </AbsoluteFill>
  );
};

// ── 6 · Proof ──────────────────────────────────────────────────────────────
// A 3-D tunnel of client brand tiles rushes past while "6+ saal" and "100+ brands" count up and slam.
export const Proof: React.FC<{f: number}> = ({f}) => {
  const w6 = wordAt('proof', 0, 0);
  const w100 = wordAt('proof', 0, 3);
  const six = prog(f, w6, 12, ease.out);
  const hund = prog(f, w100 - 2, 18, ease.out);
  const n100 = Math.round(mix(hund, 0, 100));
  return (
    <AbsoluteFill>
      <Backdrop f={f} gy={50} seed={6} />
      <div style={{position: 'absolute', left: 540, top: 960, perspective: 800}}>
        <div style={{position: 'absolute', transformStyle: 'preserve-3d'}}>
          {Array.from({length: 48}).map((_, i) => {
            const a = rand(i * 3) * Math.PI * 2;
            const R = 620 + rand(i * 5) * 260;
            const z = ((rand(i * 7) * 2600 + f * 34) % 2600) - 2300;
            const o = clamp01((z + 2300) / 600) * clamp01((300 - z) / 300);
            const hue = Math.round(rand(i * 11) * 360);
            const ini = SHOPS[i % SHOPS.length];
            return (
              <div key={i} style={{position: 'absolute', left: -80, top: -80, width: 160, height: 160, borderRadius: 34, background: `linear-gradient(135deg, hsl(${hue},55%,45%), hsl(${hue},45%,25%))`, display: 'grid', placeItems: 'center', fontFamily: FONT.sans, fontWeight: 800, fontSize: 28, color: 'rgba(255,255,255,0.92)', transform: `translate3d(${Math.cos(a) * R}px, ${Math.sin(a) * R}px, ${z}px)`, opacity: o * 0.85}}>
                {ini}
              </div>
            );
          })}
        </div>
      </div>
      <Cam f={f} keys={[{at: 0, s: 1.1}, {at: w100, s: 1}, {at: SCENES.proof.dur, s: 1.05}]} punch={punches(f, [w6, w100 + 4], 0.08, 16)} shake={addShakes(shake(f, w6, 12, 10), shake(f, w100 + 4, 16, 12))} rgb={hit(f, w100 + 4, 10, 10)}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 380, textAlign: 'center', opacity: clamp01(six * 3), transform: `scale(${mix(six, 2.4, 1)})`}}>
          <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 300, letterSpacing: -12, lineHeight: 0.9, color: C.white}}>
            6<span style={{color: ACC}}>+</span>
          </div>
          <div style={{fontFamily: FONT.serif, fontStyle: 'italic', fontSize: 86, color: C.silver}}>saal se</div>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 860, textAlign: 'center', opacity: clamp01(hund * 3), transform: `scale(${mix(prog(f, w100 - 2, 8), 2.4, 1)})`}}>
          <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 300, letterSpacing: -12, lineHeight: 0.9, color: C.white, fontVariantNumeric: 'tabular-nums'}}>
            {n100}
            <span style={{color: ACC}}>+</span>
          </div>
          <div style={{fontFamily: FONT.serif, fontStyle: 'italic', fontSize: 86, color: C.silver}}>brands ke liye</div>
        </div>
        <Burst f={f} at={w100 + 4} x={540} y={1000} r={500} n={20} />
      </Cam>
    </AbsoluteFill>
  );
};

// ── 7 · Services ───────────────────────────────────────────────────────────
// A 3-D cover-flow of cards: an ad gets crossed out ("sirf ads nahi"), then BRANDING, PERFORMANCE
// MARKETING and AI swing in on their lines; "10x" slams with speed streaks.
const Card: React.FC<{children: React.ReactNode; border?: string}> = ({children, border = C.line}) => (
  <div style={{position: 'absolute', inset: 0, borderRadius: 40, background: `linear-gradient(170deg, ${C.bg2}, ${C.panel})`, border: `2px solid ${border}`, boxShadow: '0 60px 140px rgba(0,0,0,0.6)', overflow: 'hidden', fontFamily: FONT.sans}}>{children}</div>
);
const CardHead: React.FC<{n: string; title: string; color?: string}> = ({n, title, color = ACC}) => (
  <div style={{position: 'absolute', left: 44, top: 40, right: 44}}>
    <div style={{fontSize: 24, fontWeight: 800, letterSpacing: 5, color}}>{n}</div>
    <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 68, letterSpacing: -2, color: C.white, lineHeight: 1, marginTop: 8}}>{title}</div>
  </div>
);

export const Services: React.FC<{f: number}> = ({f}) => {
  const l = [0, 1, 2, 3].map((n) => lineAt('services', n));
  const nahi = wordAt('services', 0, 3);
  const ten = wordAt('services', 3, 4);
  const cur = prog(f, l[1] - 8, 14, ease.inOut) + prog(f, l[2] - 8, 14, ease.inOut) + prog(f, l[3] - 8, 14, ease.inOut);
  const cross = prog(f, nahi, 10, ease.out);
  const CW = 660;
  const CH = 880;
  const ten10 = prog(f, ten - 2, 8, ease.out);
  const gauge = prog(f, l[3] + 6, (ten - l[3]) + 2, ease.inOut);
  const cards = [
    // 0 · just ads
    <Card key="ads" border={cross > 0 ? C.red : C.line}>
      <CardHead n="SIRF" title="Ads chalana" color={C.muted} />
      <div style={{position: 'absolute', left: 44, right: 44, top: 220, borderRadius: 24, background: '#101015', border: `1px solid ${C.line}`, padding: 22, filter: `grayscale(${cross})`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
          <div style={{width: 56, height: 56, borderRadius: 56, background: '#444'}} />
          <div>
            <div style={{color: C.white, fontWeight: 800, fontSize: 24}}>yourbrand</div>
            <div style={{color: C.muted, fontSize: 18}}>Sponsored</div>
          </div>
        </div>
        <div style={{marginTop: 18, height: 300, borderRadius: 16, background: 'linear-gradient(135deg,#E53935,#8E24AA)', display: 'grid', placeItems: 'center', fontFamily: FONT.display, fontWeight: 900, fontSize: 64, color: '#fff'}}>SALE 50%</div>
        <div style={{marginTop: 16, padding: '14px 0', borderRadius: 12, background: '#2A2A33', textAlign: 'center', color: C.white, fontWeight: 800, fontSize: 24}}>Shop now</div>
      </div>
      <svg width={CW} height={CH} style={{position: 'absolute', inset: 0}}>
        <line x1={110} y1={250} x2={110 + 440 * cross} y2={250 + 560 * cross} stroke={C.red} strokeWidth={18} strokeLinecap="round" />
        <line x1={550} y1={250} x2={550 - 440 * prog(f, nahi + 4, 10)} y2={250 + 560 * prog(f, nahi + 4, 10)} stroke={C.red} strokeWidth={18} strokeLinecap="round" />
      </svg>
    </Card>,
    // 1 · branding
    <Card key="brand" border={ACC}>
      <CardHead n="01" title="Branding" />
      <svg width={CW} height={420} viewBox="0 0 660 420" style={{position: 'absolute', left: 0, top: 220}}>
        {[
          <circle key="c" cx={230} cy={180} r={120} />,
          <rect key="r" x={300} y={70} width={210} height={210} rx={40} />,
          <line key="l" x1={60} y1={330} x2={600} y2={330} />,
        ].map((el, i) =>
          React.cloneElement(el, {stroke: i === 1 ? ACC : C.silver, strokeWidth: 5, fill: 'none', strokeDasharray: 1400, strokeDashoffset: 1400 * (1 - prog(f, l[1] + i * 6, 26, ease.inOut))}),
        )}
        <text x={230} y={205} textAnchor="middle" fontFamily="Instrument Serif" fontStyle="italic" fontSize={110} fill={C.white} opacity={prog(f, l[1] + 18, 10)}>
          Aa
        </text>
      </svg>
      <div style={{position: 'absolute', left: 44, right: 44, bottom: 50, display: 'flex', gap: 16}}>
        {[ACC, C.lime2, '#140A02', C.white].map((c, i) => {
          const p = prog(f, l[1] + 20 + i * 4, 10, ease.out);
          return <div key={i} style={{flex: 1, height: 110, borderRadius: 20, background: c, border: `1px solid ${C.line}`, transform: `translateY(${(1 - p) * 60}px) scale(${mix(p, 0.6, 1)})`, opacity: p}} />;
        })}
      </div>
    </Card>,
    // 2 · performance marketing
    <Card key="perf" border={ACC}>
      <CardHead n="02" title="Performance marketing" />
      <div style={{position: 'absolute', left: 44, right: 44, top: 290, display: 'flex', gap: 16}}>
        {[
          {k: 'META + GOOGLE', v: 'Ads'},
          {k: 'TRACKED', v: 'Leads ↑'},
        ].map((m) => (
          <div key={m.k} style={{flex: 1, padding: '18px 22px', borderRadius: 20, background: C.bg2, border: `1px solid ${C.line}`}}>
            <div style={{fontSize: 20, fontWeight: 800, letterSpacing: 3, color: C.muted}}>{m.k}</div>
            <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 64, color: C.white, fontVariantNumeric: 'tabular-nums'}}>{m.v}</div>
          </div>
        ))}
      </div>
      <div style={{position: 'absolute', left: 44, right: 44, bottom: 50, height: 340, display: 'flex', alignItems: 'flex-end', gap: 16}}>
        {[0.25, 0.35, 0.3, 0.5, 0.62, 0.8, 1].map((h, i) => {
          const p = prog(f, l[2] + 4 + i * 3, 16, ease.out);
          return <div key={i} style={{flex: 1, height: `${h * 100 * p}%`, borderRadius: 12, background: i === 6 ? ACC : `linear-gradient(180deg, ${accA(0.7)}, ${accA(0.2)})`, boxShadow: i === 6 ? `0 0 30px ${ACC}` : undefined}} />;
        })}
      </div>
    </Card>,
    // 3 · AI 10x
    <Card key="ai" border={ACC}>
      <CardHead n="03" title="AI se 10x fast" />
      <svg width={CW} height={520} viewBox="-330 -300 660 520" style={{position: 'absolute', left: 0, top: 260}}>
        <path d="M -230 0 A 230 230 0 0 1 230 0" stroke={C.line} strokeWidth={28} fill="none" strokeLinecap="round" />
        <path d="M -230 0 A 230 230 0 0 1 230 0" stroke={ACC} strokeWidth={28} fill="none" strokeLinecap="round" strokeDasharray={723} strokeDashoffset={723 * (1 - gauge)} style={{filter: `drop-shadow(0 0 12px ${ACC})`}} />
        {Array.from({length: 10}).map((_, i) => {
          const a = Math.PI + (i / 9) * Math.PI;
          return <text key={i} x={Math.cos(a) * 170} y={Math.sin(a) * 170 + 8} textAnchor="middle" fontFamily="Inter" fontWeight={800} fontSize={22} fill={i / 9 <= gauge ? C.white : C.muted}>{i + 1}x</text>;
        })}
        <line x1={0} y1={0} x2={Math.cos(Math.PI + gauge * Math.PI) * 200} y2={Math.sin(Math.PI + gauge * Math.PI) * 200} stroke={C.white} strokeWidth={10} strokeLinecap="round" />
        <circle r={22} fill={ACC} />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 60, textAlign: 'center', fontFamily: FONT.display, fontWeight: 900, fontSize: 40, letterSpacing: 4, color: ACC}}>AI POWERED</div>
    </Card>,
  ];
  return (
    <AbsoluteFill>
      <Backdrop f={f} gy={45} seed={7} glow={0.6 + ten10 * 0.8} />
      <Cam f={f} keys={[{at: 0, s: 1.06}, {at: l[1], s: 1}, {at: l[3], s: 1.02}, {at: ten, s: 1.0}, {at: SCENES.services.dur, s: 1.06}]} punch={punches(f, [nahi, l[1], l[2], l[3]], 0.04) + punches(f, [ten], 0.12, 20)} shake={addShakes(shake(f, nahi, 10, 10), shake(f, ten, 24, 18))} rgb={hit(f, ten, 14, 12)}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', fontFamily: FONT.sans, fontSize: 28, fontWeight: 800, letterSpacing: 6}}>
          {f < l[1] - 4 ? (
            <Rise f={f} at={2} style={{color: C.muted}}>
              HUM SIRF ADS NAHI CHALATE
            </Rise>
          ) : (
            <Rise f={f} at={l[1] - 4} style={{color: ACC}}>
              DIGITAL BUDDIESS KARTE HAIN
            </Rise>
          )}
        </div>
        <div style={{position: 'absolute', inset: 0, perspective: 1800}}>
          {cards.map((card, i) => {
            const off = i - cur;
            const a = Math.abs(off);
            const enter = i === 0 ? prog(f, 0, 16, ease.out) : 1;
            return (
              <div key={i} style={{position: 'absolute', left: 540 - CW / 2, top: 360, width: CW, height: CH, transform: `translateX(${off * 720}px) translateZ(${-a * 520}px) rotateY(${-off * 42}deg) translateY(${(1 - enter) * 600}px)`, opacity: clamp01(1.5 - a * 0.7) * enter, zIndex: 10 - Math.round(a * 2), filter: a > 0.5 ? `brightness(${1 - Math.min(0.5, a * 0.35)})` : undefined}}>
                {card}
              </div>
            );
          })}
        </div>
        {/* step dots */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 1290, display: 'flex', justifyContent: 'center', gap: 14}}>
          {[1, 2, 3].map((i) => (
            <div key={i} style={{width: Math.round(cur) === i ? 60 : 16, height: 16, borderRadius: 16, background: cur >= i - 0.5 ? ACC : C.line}} />
          ))}
        </div>
        {/* 10x slam with speed streaks */}
        {f >= ten - 2 && (
          <>
            {Array.from({length: 22}).map((_, i) => {
              const y = 300 + rand(i * 3) * 1200;
              const x = (((rand(i) * 2400 - (f - ten) * 90) % 2400) + 2400) % 2400 - 600;
              return <div key={i} style={{position: 'absolute', left: x, top: y, width: 200 + rand(i * 5) * 400, height: 4 + rand(i) * 4, borderRadius: 4, background: i % 3 ? 'rgba(255,255,255,0.5)' : ACC, opacity: 0.7 * ten10}} />;
            })}
            <div style={{position: 'absolute', left: 0, right: 0, top: 600, textAlign: 'center', fontFamily: FONT.display, fontWeight: 900, fontSize: 420, letterSpacing: -20, lineHeight: 1, color: C.white, transform: `scale(${mix(ten10, 2.8, 1)}) skewX(-8deg)`, opacity: clamp01(ten10 * 3), textShadow: `0 0 80px ${accA(0.7)}, 14px 0 0 ${accA(0.8)}`, filter: rgbSplit(hit(f, ten, 16, 12)) || undefined}}>
              10<span style={{color: ACC}}>x</span>
            </div>
          </>
        )}
        <Burst f={f} at={ten} x={540} y={820} r={600} n={26} />
      </Cam>
      <Flash f={f} at={ten} dur={5} max={0.5} />
    </AbsoluteFill>
  );
};

// ── 8 · Problem ────────────────────────────────────────────────────────────
// A follower graph flatlines ("grow nahi kar raha"); then PRODUCT gets a green tick and PRESENTATION
// gets the red cross slammed on it, with a target ring locking onto it.
export const Problem: React.FC<{f: number}> = ({f}) => {
  const l1 = lineAt('problem', 1);
  const l2 = lineAt('problem', 2);
  const grow = wordAt('problem', 0, 11);
  const prodW = wordAt('problem', 1, 3);
  const presW = wordAt('problem', 2, 1);
  const draw = prog(f, 6, grow - 6, ease.inOut);
  const stuck = f >= grow;
  const followers = 1204 + Math.round(draw * 3);
  const pts = Array.from({length: 40}).map((_, i) => `${(i / 39) * 820},${150 - Math.sin(i * 1.7) * 6 - rand(i) * 8}`);
  const pp = prog(f, l1 - 6, 16, ease.out);
  const xp = prog(f, l2 - 6, 16, ease.out);
  const tick = prog(f, prodW, 10, ease.out);
  const cross = prog(f, presW + 2, 8, ease.out);
  return (
    <AbsoluteFill>
      <Backdrop f={f} gy={40} seed={8} />
      <Cam f={f} keys={[{at: 0, s: 1.12, y: 200}, {at: l1 - 8, s: 1.08, y: 160}, {at: l1 + 6, s: 1.06, y: -200, x: 190}, {at: l2 - 6, s: 1.06, y: -200, x: 190}, {at: l2 + 6, s: 1.06, y: -200, x: -190}, {at: presW + 30, s: 1, y: -60, x: 0}]} punch={punches(f, [grow], 0.05) + punches(f, [prodW], 0.05) + punches(f, [presW + 2], 0.1, 18)} shake={addShakes(shake(f, grow, 8, 10), shake(f, presW + 2, 20, 16))} rgb={hit(f, presW + 2, 12, 10)}>
        {/* graph card */}
        <div style={{position: 'absolute', left: 90, right: 90, top: 300, height: 600, borderRadius: 36, background: C.panel, border: `1px solid ${stuck ? C.red : C.line}`, padding: 40, fontFamily: FONT.sans, opacity: prog(f, 0, 12), boxShadow: stuck ? '0 0 40px rgba(255,51,85,0.25)' : '0 40px 100px rgba(0,0,0,0.5)'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 12, fontSize: 26, fontWeight: 800, letterSpacing: 3, color: C.muted}}>
            <Pin size={28} /> YOUR BRAND · NAGPUR
          </div>
          <div style={{display: 'flex', alignItems: 'baseline', gap: 20, marginTop: 14}}>
            <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 130, color: C.white, letterSpacing: -4, fontVariantNumeric: 'tabular-nums'}}>{followers.toLocaleString('en-IN')}</div>
            <div style={{fontSize: 30, fontWeight: 700, color: C.muted}}>followers</div>
          </div>
          <svg width={820} height={220} style={{position: 'absolute', left: 40, bottom: 40}}>
            <defs>
              <clipPath id="gc">
                <rect x={0} y={0} width={820 * draw} height={220} />
              </clipPath>
            </defs>
            <polyline points={pts.join(' ')} stroke={stuck ? C.red : C.silver} strokeWidth={6} fill="none" clipPath="url(#gc)" />
          </svg>
          {stuck && (
            <div style={{position: 'absolute', right: 40, top: 40, padding: '12px 22px', borderRadius: 14, background: 'rgba(255,51,85,0.15)', color: C.red, fontWeight: 900, fontSize: 30, letterSpacing: 2, transform: `scale(${mix(prog(f, grow, 8), 1.8, 1)})`}}>
              +0.2% · STUCK
            </div>
          )}
        </div>
        {/* product */}
        <div style={{position: 'absolute', left: 90, top: 980, width: 430, height: 470, borderRadius: 36, background: C.panel, border: `2px solid ${tick > 0 ? C.good : C.line}`, opacity: pp, transform: `translateY(${(1 - pp) * 120}px) rotateY(${(1 - pp) * 50}deg)`, fontFamily: FONT.sans, boxShadow: tick > 0 ? `0 0 40px rgba(46,230,166,0.25)` : undefined}}>
          <svg width={220} height={220} viewBox="0 0 100 100" style={{position: 'absolute', left: 105, top: 60}}>
            <path d="M50 10 L88 30 L50 50 L12 30 Z" fill="#FFC48A" />
            <path d="M12 30 L50 50 L50 92 L12 72 Z" fill={ACC} />
            <path d="M88 30 L50 50 L50 92 L88 72 Z" fill="#C2540A" />
          </svg>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 50, textAlign: 'center'}}>
            <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 56, color: C.white}}>Product</div>
            <div style={{fontSize: 26, fontWeight: 700, color: C.good, marginTop: 6, opacity: tick}}>bilkul sahi hai</div>
          </div>
          {tick > 0 && (
            <div style={{position: 'absolute', right: -20, top: -20, transform: `scale(${mix(tick, 2, 1)})`, opacity: tick}}>
              <Badge ok size={86} />
            </div>
          )}
        </div>
        {/* presentation */}
        <div style={{position: 'absolute', left: 560, top: 980, width: 430, height: 470, borderRadius: 36, background: C.panel, border: `2px solid ${cross > 0 ? C.red : C.line}`, opacity: xp, transform: `translateY(${(1 - xp) * 120}px) rotateY(${(1 - xp) * -50}deg)`, fontFamily: FONT.sans, boxShadow: cross > 0 ? `0 0 ${40 + Math.sin(f / 3) * 15}px rgba(255,51,85,0.35)` : undefined}}>
          <div style={{position: 'absolute', left: 110, top: 50, width: 210, height: 250, borderRadius: 10, background: 'linear-gradient(180deg,#6A6A70,#3E3E44)', transform: 'rotate(-6deg)', display: 'grid', placeItems: 'center', fontFamily: 'Georgia, serif', fontSize: 34, color: '#ddd', textAlign: 'center', filter: 'blur(0.6px)'}}>
            SALE
            <br />
            <span style={{fontSize: 20}}>contact now!!</span>
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, bottom: 50, textAlign: 'center'}}>
            <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 52, color: C.white}}>Presentation</div>
            <div style={{fontSize: 26, fontWeight: 800, color: C.red, marginTop: 6, opacity: cross}}>problem yahan hai</div>
          </div>
          {cross > 0 && (
            <div style={{position: 'absolute', right: -20, top: -20, transform: `scale(${mix(cross, 2.4, 1)})`, opacity: cross, filter: rgbSplit(hit(f, presW + 2, 10, 10)) || undefined}}>
              <Badge ok={false} size={86} />
            </div>
          )}
          {cross >= 1 && <div style={{position: 'absolute', inset: -30 - Math.sin(f / 5) * 8, borderRadius: 50, border: `3px dashed ${C.red}`, opacity: 0.7}} />}
        </div>
        <Burst f={f} at={presW + 2} x={775} y={1215} color={C.red} r={420} />
        <Burst f={f} at={prodW} x={305} y={1215} color={C.good} r={300} n={12} ring={false} />
      </Cam>
      <Flash f={f} at={presW + 2} dur={4} max={0.35} />
    </AbsoluteFill>
  );
};

// ── 9 · CTA ────────────────────────────────────────────────────────────────
// The real Instagram profile, rebuilt as a clean card: avatar in the story ring, handle + verified tick,
// bio, "6+ Years | 100+ Brands", services; a cursor taps Follow.
const Verified: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M12 1.5 L14.6 3.6 L17.9 3.2 L18.9 6.4 L21.8 8 L20.9 11.2 L22.3 14.2 L19.6 16.1 L19.2 19.4 L15.9 19.8 L14 22.5 L12 21.2 L10 22.5 L8.1 19.8 L4.8 19.4 L4.4 16.1 L1.7 14.2 L3.1 11.2 L2.2 8 L5.1 6.4 L6.1 3.2 L9.4 3.6 Z" fill="#3897F0" />
    <path d="M8 12.2 L10.8 15 L16.2 9.4" stroke="#fff" strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Cta: React.FC<{f: number}> = ({f}) => {
  const fw = wordAt('cta', 0, 1);
  const tap = fw + 12;
  const following = f >= tap;
  const cardIn = prog(f, 0, 18, ease.out);
  const cur = prog(f, tap - 22, 20, ease.inOut);
  const btn = {x: 300, y: 1140};
  const cx = mix(cur, 900, btn.x + 30);
  const cy = mix(cur, 1720, btn.y + 10);
  const chips = ['Branding', 'Performance Marketing', 'AI Solutions', 'Web'];
  return (
    <AbsoluteFill>
      <Backdrop f={f} gy={35} glow={1.1} seed={9} />
      <Cam f={f} keys={[{at: 0, s: 1.08}, {at: 24, s: 1}, {at: SCENES.cta.dur, s: 1.04}]} punch={punches(f, [tap], 0.03)}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 280, textAlign: 'center'}}>
          <Rise f={f} at={fw - 8} style={{fontFamily: FONT.sans, fontSize: 30, fontWeight: 800, letterSpacing: 8, color: ACC}}>
            FOLLOW KARO
          </Rise>
        </div>
        <div style={{position: 'absolute', left: 70, right: 70, top: 360, height: 900, borderRadius: 44, background: '#0E0E12', border: `1px solid ${C.line}`, boxShadow: `0 60px 140px rgba(0,0,0,0.65), 0 0 ${following ? 70 : 0}px ${accA(0.22)}`, transform: `translateY(${(1 - cardIn) * 300}px)`, opacity: cardIn, fontFamily: FONT.sans, overflow: 'hidden'}}>
          {/* header */}
          <div style={{position: 'absolute', left: 50, top: 50, display: 'flex', alignItems: 'center', gap: 12}}>
            <span style={{fontWeight: 800, fontSize: 38, color: C.white}}>{BRAND.handle}</span>
            <Verified size={34} />
          </div>
          {/* avatar + name */}
          <div style={{position: 'absolute', left: 50, top: 140, width: 250, height: 250}}>
            <div style={{position: 'absolute', inset: 0, borderRadius: 250, background: `conic-gradient(from ${f * 2}deg, #FEDA75, #FA7E1E, #D62976, #962FBF, #FEDA75)`}} />
            <div style={{position: 'absolute', inset: 9, borderRadius: 250, background: '#0E0E12', display: 'grid', placeItems: 'center'}}>
              <Avatar size={214} />
            </div>
          </div>
          <div style={{position: 'absolute', left: 340, top: 175, right: 40}}>
            <div style={{fontWeight: 800, fontSize: 36, color: C.white, lineHeight: 1.2}}>Digital Buddiess</div>
            <div style={{fontWeight: 600, fontSize: 28, color: C.silver, lineHeight: 1.3, marginTop: 6}}>Agency &amp; Institute · Nagpur</div>
            <div style={{fontWeight: 600, fontSize: 24, color: C.muted, marginTop: 12}}>Advertising / Marketing</div>
          </div>
          {/* bio */}
          <div style={{position: 'absolute', left: 50, right: 50, top: 440}}>
            {[
              ['Helping Brands To Grow Online', C.white, 8],
              ['6+ Years | 100+ Brands 🔥', C.white, 14],
            ].map(([t, c, at]) => {
              const p = prog(f, at as number, 14, ease.out);
              return (
                <div key={t as string} style={{fontSize: 40, fontWeight: 700, color: c as string, lineHeight: 1.35, opacity: p, transform: `translateY(${(1 - p) * 20}px)`}}>
                  {t}
                </div>
              );
            })}
            <div style={{display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 26}}>
              {chips.map((c, i) => {
                const p = prog(f, 20 + i * 4, 12, ease.out);
                return (
                  <div key={c} style={{padding: '12px 22px', borderRadius: 999, border: `2px solid ${accA(0.6)}`, color: C.white, fontSize: 26, fontWeight: 700, opacity: p, transform: `scale(${mix(p, 0.8, 1)})`}}>
                    {c}
                  </div>
                );
              })}
            </div>
          </div>
          {/* buttons */}
          <div style={{position: 'absolute', left: 50, right: 50, top: 730, display: 'flex', gap: 16}}>
            <div style={{flex: 1.2, height: 100, borderRadius: 22, background: following ? '#2A2A30' : ACC, display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 34, color: following ? C.white : '#fff', transform: `scale(${f >= tap && f < tap + 5 ? 0.95 : 1})`, boxShadow: following ? 'none' : `0 0 40px ${accA(0.45)}`}}>
              {following ? 'Following ✓' : 'Follow'}
            </div>
            <div style={{flex: 1, height: 100, borderRadius: 22, background: '#2A2A30', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 32, color: C.white}}>Message</div>
            <div style={{flex: 1, height: 100, borderRadius: 22, background: '#2A2A30', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: 32, color: C.white}}>WhatsApp</div>
          </div>
        </div>
        {f >= tap && f < tap + 20 && <div style={{position: 'absolute', left: btn.x - 110, top: btn.y - 110, width: 220, height: 220, borderRadius: 220, border: `4px solid ${ACC}`, transform: `scale(${mix(prog(f, tap, 20), 0.3, 2)})`, opacity: 1 - prog(f, tap, 20)}} />}
        {f >= tap - 22 && f < tap + 26 && (
          <svg width={74} height={74} viewBox="0 0 24 24" style={{position: 'absolute', left: cx, top: cy, opacity: 1 - prog(f, tap + 12, 12), transform: `scale(${f >= tap && f < tap + 4 ? 0.85 : 1})`, filter: 'drop-shadow(0 6px 12px rgba(0,0,0,0.6))'}}>
            <path d="M3 2 L3 19 L8 14.5 L11.5 22 L14.5 20.6 L11 13.2 L18 13.2 Z" fill="#fff" stroke="#111" strokeWidth={1.2} />
          </svg>
        )}
        <Sweep f={f} at={SCENES.cta.dur - 36} dur={30} o={0.2} width={400} />
      </Cam>
    </AbsoluteFill>
  );
};
