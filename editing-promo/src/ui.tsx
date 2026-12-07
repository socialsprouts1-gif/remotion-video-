import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import timing from './timing.json';
import {FootageSlot, SceneId, audioSettings, footage, scenes, theme} from './content';

export const C = theme;
export const FONT = 'Poppins, sans-serif';
export const FPS = 30;

// ---------- fonts (ExtraBold 800 headings, Medium 500 body) ----------
const fontHandle = delayRender('Poppins');
Promise.all(
  [
    ['500', 'poppins-latin-500-normal.woff2'],
    ['800', 'poppins-latin-800-normal.woff2'],
  ].map(([w, f]) =>
    new FontFace('Poppins', `url(${staticFile('fonts/' + f)})`, {weight: w}).load().then((ff) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(ff)),
  ),
).then(() => continueRender(fontHandle));

// ---------- timing ----------
type Word = {w: string; s: number; e: number};
type SceneTiming = {id: string; dur: number; segs: {s: number; e: number; words: Word[]}[]};
export const sceneTiming = (id: SceneId) => timing.scenes.find((s) => s.id === id) as SceneTiming;
export const sceneFrames = (id: SceneId) => Math.ceil(sceneTiming(id).dur * FPS);
export const OVERLAP = timing.overlap;
/** frame where voice segment i starts / ends */
export const segF = (id: SceneId, i: number) => Math.round(sceneTiming(id).segs[i].s * FPS);
export const segEndF = (id: SceneId, i: number) => Math.round(sceneTiming(id).segs[i].e * FPS);
/** frame where word `w` (0-based) of segment i is spoken */
export const wordF = (id: SceneId, i: number, w: number) => Math.round(sceneTiming(id).segs[i].words[w].s * FPS);

// ---------- motion ----------
export const useSp = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (at: number, cfg: {damping?: number; stiffness?: number; mass?: number} = {}) =>
    spring({frame: frame - at, fps, config: {damping: 15, stiffness: 160, mass: 0.7, ...cfg}});
};
export const ramp = (f: number, a: number, d: number, ease = Easing.out(Easing.cubic)) =>
  interpolate(f, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

export type Fmt = '9x16' | '1x1' | '16x9';
export const useFmt = (): Fmt => {
  const {width, height} = useVideoConfig();
  return height > width ? '9x16' : height === width ? '1x1' : '16x9';
};

// ---------- text ----------
export const T: React.FC<{size: number; w?: 500 | 800; color?: string; style?: React.CSSProperties; children: React.ReactNode}> = ({size, w = 500, color = C.text, style, children}) => (
  <div style={{fontFamily: FONT, fontWeight: w, fontSize: size, color, lineHeight: 1.15, ...style}}>{children}</div>
);

/** Kinetic headline: words rise in with a spring; *phrase* = accent colour, kept on one line */
export const Kinetic: React.FC<{text: string; at?: number; size: number; align?: 'center' | 'left'; color?: string}> = ({text, at = 0, size, align = 'center', color = C.text}) => {
  const sp = useSp();
  const groups: {ws: string[]; hi: boolean}[] = [];
  text.split(/(\*[^*]+\*)/).forEach((part) => {
    const hi = part.startsWith('*');
    const ws = part.replace(/\*/g, '').split(' ').filter(Boolean);
    if (hi) groups.push({ws, hi});
    else ws.forEach((w) => groups.push({ws: [w], hi}));
  });
  let n = 0;
  return (
    <div style={{fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.08, letterSpacing: -size * 0.03, display: 'flex', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start', columnGap: size * 0.24, textAlign: align}}>
      {groups.map((g, gi) => (
        <span key={gi} style={{whiteSpace: 'nowrap', display: 'inline-flex', columnGap: size * 0.24}}>
          {g.ws.map((w, wi) => {
            const k = sp(at + n++ * 2.5, {damping: 13, stiffness: 180});
            return (
              <span key={wi} style={{display: 'inline-block', color: g.hi ? C.accent : color, opacity: Math.min(1, k * 1.5), transform: `translateY(${(1 - k) * size * 0.7}px) rotate(${(1 - k) * 6}deg)`}}>
                {w}
              </span>
            );
          })}
        </span>
      ))}
    </div>
  );
};

// ---------- background ----------
export const Bg: React.FC = () => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      {/* subtle moving grid = "editor canvas" feel */}
      <div
        style={{
          position: 'absolute', inset: -80, opacity: 0.5,
          backgroundImage: `linear-gradient(${C.panel} 2px, transparent 2px), linear-gradient(90deg, ${C.panel} 2px, transparent 2px)`,
          backgroundSize: '80px 80px', transform: `translate(${(f * 0.6) % 80}px, ${(f * 0.4) % 80}px)`,
        }}
      />
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at 50% 45%, transparent 30%, ${C.bg} ${Math.max(width, height) > 1500 ? 85 : 80}%)`}} />
    </AbsoluteFill>
  );
};

// ---------- word-by-word captions (Reels style) ----------
export const Captions: React.FC<{id: SceneId}> = ({id}) => {
  const f = useCurrentFrame();
  const fmt = useFmt();
  const sp = useSp();
  const t = f / FPS;
  const groups: Word[][] = [];
  sceneTiming(id).segs.forEach((seg) => {
    let cur: Word[] = [];
    seg.words.forEach((w, i) => {
      cur.push(w);
      const brk = /[,.?!:]$/.test(w.w) || cur.length === 3 || i === seg.words.length - 1;
      if (brk) {
        groups.push(cur);
        cur = [];
      }
    });
  });
  const gi = groups.findIndex((g, i) => t >= g[0].s - 0.04 && t < Math.min(g[g.length - 1].e + 0.3, groups[i + 1]?.[0].s ?? 1e9));
  if (gi < 0) return null;
  const g = groups[gi];
  const size = fmt === '9x16' ? 70 : fmt === '1x1' ? 54 : 56;
  const pos: React.CSSProperties =
    fmt === '9x16' ? {top: 1352, height: 214} : fmt === '1x1' ? {top: 830, height: 200} : {top: 860, height: 190};
  const k = sp(Math.round(g[0].s * FPS) - 1, {damping: 12, stiffness: 260});
  return (
    <div style={{position: 'absolute', left: 50, right: 50, ...pos, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none'}}>
      <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '6px 14px', transform: `scale(${0.85 + 0.15 * k})`, opacity: Math.min(1, k * 2)}}>
        {g.map((w, i) => {
          const on = t >= w.s - 0.03 && (t < w.e || i === g.length - 1);
          return (
            <span
              key={i}
              style={{
                fontFamily: FONT, fontWeight: 800, fontSize: size, textTransform: 'uppercase', letterSpacing: -1,
                color: on ? C.bg : C.text, background: on ? C.text : 'transparent', borderRadius: 14, padding: '2px 14px',
                textShadow: on ? 'none' : '0 4px 0 rgba(0,0,0,0.6)', transform: `scale(${on ? 1.06 : 1})`,
              }}
            >
              {w.w.replace(/\.\.\.$/, '…')}
            </span>
          );
        })}
      </div>
    </div>
  );
};

// ---------- layout ----------
export const STAGE_W = 1000;
export const STAGE_H = 760;
/** Stage = 1000x760 design box, placed + scaled per format. Headline sits above (9:16, 1:1) or left (16:9). */
export const SceneFrame: React.FC<{id: SceneId; headline?: React.ReactNode; children: React.ReactNode; noBg?: boolean}> = ({id, headline, children, noBg}) => {
  const fmt = useFmt();
  const L =
    fmt === '9x16'
      ? {hd: {top: 250, left: 60, right: 60, height: 280}, st: {top: 578, left: 40, scale: 1}}
      : fmt === '1x1'
        ? {hd: {top: 34, left: 60, right: 60, height: 190}, st: {top: 236, left: 170, scale: 0.74}}
        : {hd: {top: 80, left: 90, width: 700, height: 740}, st: {top: 70, left: 850, scale: 1}};
  return (
    <AbsoluteFill>
      {!noBg && <Bg />}
      {headline && <div style={{position: 'absolute', ...L.hd, display: 'flex', flexDirection: 'column', justifyContent: fmt === '9x16' ? 'flex-end' : 'center', gap: 18}}>{headline}</div>}
      <div style={{position: 'absolute', top: L.st.top, left: L.st.left, width: STAGE_W, height: STAGE_H, transform: `scale(${L.st.scale})`, transformOrigin: 'top left'}}>{children}</div>
      <Captions id={id} />
    </AbsoluteFill>
  );
};
export const Headline: React.FC<{text: string; at?: number; kicker?: string}> = ({text, at = 3, kicker}) => {
  const fmt = useFmt();
  const f = useCurrentFrame();
  const size = fmt === '9x16' ? 92 : fmt === '1x1' ? 74 : 86;
  return (
    <>
      {kicker && (
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: fmt === '16x9' ? 26 : 28, letterSpacing: 5, textTransform: 'uppercase', color: C.muted, textAlign: fmt === '16x9' ? 'left' : 'center', opacity: ramp(f, 0, 10)}}>{kicker}</div>
      )}
      <Kinetic text={text} at={at} size={size} align={fmt === '16x9' ? 'left' : 'center'} />
    </>
  );
};

// ---------- footage slot (real clips from public/footage) ----------
export const Footage: React.FC<{
  slot: FootageSlot; w: number; h: number; radius?: number; style?: React.CSSProperties; children?: React.ReactNode;
  /** 0–1: desaturate + flatten (used for the "boring raw clip") */ grey?: number;
  /** show the slot's label as a small tag */ label?: boolean;
  /** frame (in the parent scene) where playback starts – clip plays from its first frame there */ startAt?: number;
  /** extra zoom on the picture (for zoom punches) */ zoom?: number;
}> = ({slot, w, h, radius = 24, style, children, grey = 0, label = false, startAt = 0, zoom = 1}) => {
  const fs = footage[slot];
  const isVideo = /\.(mp4|mov|webm)$/i.test(fs.src);
  const media: React.CSSProperties = {
    position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${zoom})`,
    filter: grey ? `grayscale(${grey}) contrast(${1 - grey * 0.35}) brightness(${1 - grey * 0.1})` : undefined,
  };
  return (
    <div style={{position: 'relative', width: w, height: h, borderRadius: radius, overflow: 'hidden', background: C.panel, ...style}}>
      {isVideo ? (
        <Sequence from={Math.round(startAt)} layout="none">
          <OffthreadVideo src={staticFile(fs.src)} muted style={media} />
        </Sequence>
      ) : (
        <Img src={staticFile(fs.src)} style={media} />
      )}
      {label && (
        <div style={{position: 'absolute', left: 14, top: 14, display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(17,17,17,0.72)', borderRadius: 10, padding: '4px 12px'}}>
          <div style={{width: 9, height: 9, borderRadius: 5, background: C.accent}} />
          <span style={{fontFamily: FONT, fontWeight: 800, fontSize: Math.max(16, Math.min(22, w / 14)), color: C.text, letterSpacing: 1}}>{fs.label}</span>
        </div>
      )}
      {children}
    </div>
  );
};

// ---------- phone mockup ----------
export const Phone: React.FC<{w: number; style?: React.CSSProperties; children: React.ReactNode}> = ({w, style, children}) => {
  const h = w * 1.95;
  const b = w * 0.04;
  return (
    <div style={{position: 'relative', width: w, height: h, borderRadius: w * 0.14, background: '#000', padding: b, boxShadow: `0 0 0 3px ${C.panel}, 0 30px 60px rgba(0,0,0,0.5)`, ...style}}>
      <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: w * 0.11, overflow: 'hidden', background: C.panel}}>{children}</div>
      <div style={{position: 'absolute', top: b + 10, left: '50%', width: w * 0.28, height: w * 0.07, marginLeft: -w * 0.14, borderRadius: 20, background: '#000'}} />
    </div>
  );
};

// ---------- sound effect at a frame ----------
export type SfxName = 'whoosh' | 'whip' | 'pop' | 'click' | 'cut' | 'stamp' | 'riser' | 'swoosh';
export const Sfx: React.FC<{at: number; name: SfxName; vol?: number}> = ({at, name, vol = 1}) => (
  <Sequence from={Math.max(0, Math.round(at))} durationInFrames={45} layout="none">
    <Audio src={staticFile(`audio/sfx/${name}.wav`)} volume={audioSettings.sfxVolume * vol} />
  </Sequence>
);
export const Voice: React.FC<{id: SceneId}> = ({id}) => (scenes[id].vo.length ? <Audio src={staticFile(`audio/vo/${id}.wav`)} /> : null);

export const panel: React.CSSProperties = {background: C.panel, borderRadius: 28, border: '2px solid #2A2A2A'};
