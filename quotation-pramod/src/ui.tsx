import React from 'react';
import {AbsoluteFill, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import timing from './timing.json';
import {scenes, SceneId} from './content';

// ---------- palette (flat, no neon) ----------
export const C = {cream: '#F4F1E6', dark: '#2C3122', olive: '#6B7446', beige: '#D8D2B8', white: '#FFFFFF'};
export const FONT = 'Poppins, sans-serif';

// ---------- fonts ----------
const fontHandle = delayRender('Poppins');
Promise.all(
  [
    ['400', 'poppins-latin-400-normal.woff2'],
    ['700', 'poppins-latin-700-normal.woff2'],
  ].map(([w, f]) => new FontFace('Poppins', `url(${staticFile('fonts/' + f)})`, {weight: w}).load().then((ff) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(ff))),
).then(() => continueRender(fontHandle));

// ---------- timing ----------
export const FPS = 30;
type SceneTiming = {id: string; dur: number; segs: {s: number; e: number}[]};
export const sceneTiming = (id: SceneId): SceneTiming => timing.scenes.find((s) => s.id === id) as SceneTiming;
export const sceneFrames = (id: SceneId) => Math.ceil(sceneTiming(id).dur * FPS);
/** start (in frames) of voice-over segment i of a scene */
export const segF = (id: SceneId, i: number) => Math.round(sceneTiming(id).segs[Math.min(i, sceneTiming(id).segs.length - 1)].s * FPS);
export const segEndF = (id: SceneId, i: number) => Math.round(sceneTiming(id).segs[i].e * FPS);

// ---------- motion helpers ----------
export const useSp = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return (at: number, cfg: {damping?: number; stiffness?: number; mass?: number} = {}) =>
    spring({frame: frame - at, fps, config: {damping: 16, stiffness: 120, mass: 0.8, ...cfg}});
};
export const fade = (f: number, a: number, d = 10) => interpolate(f, [a, a + d], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
export const useOrient = () => {
  const {width, height} = useVideoConfig();
  return {portrait: height >= width, width, height};
};

// ---------- headline with kinetic words; *word* = olive ----------
export const Kinetic: React.FC<{text: string; at?: number; size: number; color?: string; accent?: string; align?: 'center' | 'left'}> = ({
  text,
  at = 0,
  size,
  color = C.dark,
  accent = C.olive,
  align = 'center',
}) => {
  const sp = useSp();
  // groups: an *emphasised phrase* stays on one line; plain words wrap freely
  const groups: {ws: string[]; hi: boolean}[] = [];
  text.split(/(\*[^*]+\*)/).forEach((part) => {
    const hi = part.startsWith('*');
    const ws = part.replace(/\*/g, '').split(' ').filter(Boolean);
    if (hi) groups.push({ws, hi});
    else ws.forEach((w) => groups.push({ws: [w], hi}));
  });
  let n = 0;
  return (
    <div style={{fontFamily: FONT, fontWeight: 700, fontSize: size, lineHeight: 1.14, letterSpacing: -size * 0.02, color, textAlign: align, display: 'flex', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start', columnGap: size * 0.26}}>
      {groups.map((g, gi) => (
        <span key={gi} style={{whiteSpace: 'nowrap', display: 'inline-flex', columnGap: size * 0.26}}>
          {g.ws.map((w, wi) => {
            const k = sp(at + n++ * 3, {damping: 14, stiffness: 140});
            return (
              <span key={wi} style={{display: 'inline-block', color: g.hi ? accent : color, opacity: Math.min(1, k * 1.4), transform: `translateY(${(1 - k) * size * 0.55}px) scale(${0.9 + 0.1 * k})`}}>
                {w}
              </span>
            );
          })}
        </span>
      ))}
    </div>
  );
};

// ---------- background: flat cream + slow beige shapes ----------
export const Bg: React.FC<{dark?: boolean}> = ({dark}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const m = Math.max(width, height);
  const shape = dark ? 'rgba(107,116,70,0.28)' : 'rgba(216,210,184,0.45)';
  return (
    <AbsoluteFill style={{background: dark ? C.dark : C.cream, overflow: 'hidden'}}>
      <div style={{position: 'absolute', width: m * 0.7, height: m * 0.7, borderRadius: '50%', background: shape, left: -m * 0.28 + Math.sin(f / 90) * 20, top: -m * 0.25 + Math.cos(f / 110) * 18}} />
      <div style={{position: 'absolute', width: m * 0.5, height: m * 0.5, borderRadius: '50%', background: shape, right: -m * 0.22 + Math.cos(f / 100) * 20, bottom: -m * 0.18 + Math.sin(f / 80) * 16}} />
    </AbsoluteFill>
  );
};

// ---------- subtitles (simple English, synced to voice segments) ----------
export const Subtitles: React.FC<{id: SceneId; dark?: boolean}> = ({id, dark}) => {
  const f = useCurrentFrame();
  const {portrait, width} = useOrient();
  const t = f / FPS;
  const segs = sceneTiming(id).segs;
  const vo = scenes[id].vo;
  let idx = -1;
  segs.forEach((s, i) => {
    const next = segs[i + 1]?.s ?? Infinity;
    if (t >= s.s - 0.05 && t < Math.min(s.e + 0.6, next - 0.05)) idx = i;
  });
  if (idx < 0) return null;
  const s = segs[idx];
  const op = Math.min(fade(f, s.s * FPS - 2, 5), 1 - fade(f, Math.min(s.e + 0.6, (segs[idx + 1]?.s ?? 99) - 0.05) * FPS - 5, 5));
  const size = portrait ? 42 : 38;
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: portrait ? 150 : 54, pointerEvents: 'none'}}>
      <div
        style={{
          maxWidth: portrait ? width - 120 : 1400,
          background: dark ? C.cream : C.dark,
          color: dark ? C.dark : C.white,
          borderRadius: 22,
          padding: portrait ? '18px 30px' : '14px 30px',
          fontFamily: FONT,
          fontWeight: 400,
          fontSize: size,
          lineHeight: 1.3,
          textAlign: 'center',
          opacity: op,
          transform: `translateY(${(1 - op) * 12}px)`,
        }}
      >
        {vo[idx].sub}
      </div>
    </AbsoluteFill>
  );
};

// ---------- scene layout: portrait = stacked, landscape = text left / visual right ----------
export const STAGE = 900;
export const SceneFrame: React.FC<{id: SceneId; headline: React.ReactNode; kicker?: React.ReactNode; dark?: boolean; children: React.ReactNode}> = ({
  id,
  headline,
  kicker,
  dark,
  children,
}) => {
  const {portrait} = useOrient();
  const f = useCurrentFrame();
  const kick = (
    <div style={{fontFamily: FONT, fontWeight: 700, fontSize: portrait ? 30 : 26, letterSpacing: 4, textTransform: 'uppercase', color: dark ? C.beige : C.olive, opacity: fade(f, 2, 12), display: 'flex', alignItems: 'center', gap: 14, justifyContent: portrait ? 'center' : 'flex-start'}}>
      <span style={{width: 34, height: 6, borderRadius: 3, background: dark ? C.beige : C.olive}} />
      {kicker}
    </div>
  );
  const scale = portrait ? 1 : 0.86;
  return (
    <AbsoluteFill>
      <Bg dark={dark} />
      {portrait ? (
        <>
          <div style={{position: 'absolute', top: 120, left: 70, right: 70, height: 470, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 26}}>
            {kick}
            {headline}
          </div>
          <div style={{position: 'absolute', top: 600, left: 90, width: STAGE, height: STAGE}}>{children}</div>
        </>
      ) : (
        <>
          <div style={{position: 'absolute', top: 70, left: 110, width: 760, height: 760, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 26}}>
            {kick}
            {headline}
          </div>
          <div style={{position: 'absolute', top: 56, left: 960, width: STAGE, height: STAGE, transform: `scale(${scale})`, transformOrigin: 'top left'}}>{children}</div>
        </>
      )}
      <Subtitles id={id} dark={dark} />
    </AbsoluteFill>
  );
};

/** headline sized for the current orientation */
export const Headline: React.FC<{text: string; at?: number; dark?: boolean}> = ({text, at = 4, dark}) => {
  const {portrait} = useOrient();
  return <Kinetic text={text} at={at} size={portrait ? 92 : 78} align={portrait ? 'center' : 'left'} color={dark ? C.cream : C.dark} accent={dark ? C.beige : C.olive} />;
};

// ---------- card ----------
export const card: React.CSSProperties = {background: C.white, borderRadius: 28, border: `3px solid ${C.beige}`, boxShadow: '0 10px 0 rgba(44,49,34,0.06)'};
export const T: React.FC<{size: number; w?: 400 | 700; color?: string; style?: React.CSSProperties; children: React.ReactNode}> = ({size, w = 400, color = C.dark, style, children}) => (
  <div style={{fontFamily: FONT, fontWeight: w, fontSize: size, color, lineHeight: 1.2, ...style}}>{children}</div>
);
