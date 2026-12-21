import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, OffthreadVideo, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import data from './data.json';
import head from './head.json';
import {VisualLayer} from './Visuals';

export const FPS = 30;
export const FRAMES = head.frames;
const W = 1080;
const H = 1920;

const fontCss = `
@font-face{font-family:Pop;font-weight:600;src:url(${staticFile('fonts/poppins-latin-600-normal.woff2')}) format('woff2');}
@font-face{font-family:Pop;font-weight:700;src:url(${staticFile('fonts/poppins-latin-700-normal.woff2')}) format('woff2');}
@font-face{font-family:Pop;font-weight:800;src:url(${staticFile('fonts/poppins-latin-800-normal.woff2')}) format('woff2');}
@font-face{font-family:Play;font-style:italic;font-weight:800;src:url(${staticFile('fonts/playfair-display-latin-800-italic.woff2')}) format('woff2');}
`;

type Tok = {t: string; s: number; e: number; size: string; color: string};
type Group = {place: string; lines: Tok[][]};
const groups = (data as {groups: Group[]}).groups;

// Colours: fills are soft vertical gradients so the type doesn't look flat.
const FILL: Record<string, [string, string]> = {
  w: ['#FFFFFF', '#E9ECF2'],
  o: ['#FFA43A', '#FF5E1A'],
  c: ['#7FF0FF', '#22B8FF'],
  l: ['#D9FF6B', '#62E04A'],
  y: ['#FFE48A', '#FFC23A'],
};

// Type scale — kept well under the reference (indoor, tight framing).
const SIZE: Record<string, {px: number; font: string; weight: number; ls: number; k: number}> = {
  s: {px: 46, font: 'Pop', weight: 700, ls: -0.5, k: 0.6},
  b: {px: 76, font: 'Pop', weight: 800, ls: -1.5, k: 0.66},
  B: {px: 128, font: 'Pop', weight: 800, ls: -3.5, k: 0.66},
  i: {px: 69, font: 'Play', weight: 800, ls: -0.5, k: 0.52},
  I: {px: 94, font: 'Play', weight: 800, ls: -0.5, k: 0.52},
};
const MAX_LINE = 920;
const lineWidth = (l: Tok[]) => l.filter((w) => w.t).reduce((a, w) => a + w.t.length * SIZE[w.size].px * SIZE[w.size].k, 0) + (l.length - 1) * 16;

// Group timing ----------------------------------------------------------------
const firstStart = (g: Group) => g.lines[0][0].s;
const lastEnd = (g: Group) => {
  const l = g.lines[g.lines.length - 1];
  return l[l.length - 1].e;
};
const spans = groups.map((g, i) => {
  const start = firstStart(g) - 0.08;
  const nextStart = i + 1 < groups.length ? firstStart(groups[i + 1]) - 0.1 : FRAMES / FPS + 1;
  const end = Math.min(nextStart, lastEnd(g) + 1.1);
  return {start, end};
});

// Reframe: punch-in level changes on beats (group starts), quick ease, plus a slow push.
const LEVELS = [1.0, 1.34, 1.14, 1.48, 1.22, 1.4];
const levelAt = (t: number) => {
  let idx = 0;
  for (let i = 0; i < groups.length; i++) if (t >= spans[i].start) idx = i;
  return {idx, from: idx === 0 ? LEVELS[0] : LEVELS[(idx - 1) % LEVELS.length], to: LEVELS[idx % LEVELS.length], t0: spans[idx].start};
};

const reframeAt = (frame: number) => {
  const t = frame / FPS;
  const {idx, from, to, t0} = levelAt(t);
  const k = interpolate(t - t0, [0, 0.3], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.2, 0.8, 0.2, 1)});
  const groupEnd = idx + 1 < groups.length ? spans[idx + 1].start : FRAMES / FPS;
  const push = interpolate(t, [t0, groupEnd], [0, 0.025], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  // End card eases back out to the full frame.
  const endOut = groups[idx].place === 'end' ? interpolate(t - t0, [0, 0.6], [0, 1], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)}) : 0;
  const base = from + (to - from) * k;
  const s = (base + push) * (1 - endOut) + 1.03 * endOut;
  const h = head.head[Math.min(frame, head.head.length - 1)];
  // Keep her face at a fixed screen point; clamp so the plate always covers the frame.
  const px = W / 2;
  const py = H * 0.42;
  const tx = Math.min(0, Math.max(W - s * W, px - s * h[0]));
  const ty = Math.min(0, Math.max(H - s * H, py - s * h[1]));
  return {s, tx, ty, h};
};

// Text height estimate for a group (px).
const groupHeight = (g: Group) => g.lines.reduce((a, l) => a + Math.max(...l.map((w) => SIZE[w.size].px)) * Math.min(1, MAX_LINE / lineWidth(l)) * 0.95, 0);

// Per group: where it sits and whether it goes behind her. Decided once at the group start so it never flips mid-phrase.
const layout = groups.map((g, i) => {
  // Highest point her head reaches while this phrase is on screen (after the punch-in settles).
  let headTop = Infinity;
  const f0 = Math.round((spans[i].start + 0.3) * FPS);
  const f1 = Math.max(f0, Math.min(FRAMES - 1, Math.round(spans[i].end * FPS)));
  for (let f = f0; f <= f1; f += 3) {
    const {s, ty, h} = reframeAt(f);
    headTop = Math.min(headTop, ty + s * h[1] - 240 * s);
  }
  const gh = groupHeight(g);
  if (g.place === 'top') {
    const top = Math.max(180, Math.min(420, headTop - gh - 10));
    // Behind her only when the hair would cover a small part of the type.
    const overlap = top + gh - headTop;
    return {top, behind: overlap < 0};
  }
  if (g.place === 'low') return {top: 1330, behind: false};
  return {top: 1420, behind: false};
});

// Kinetic text ----------------------------------------------------------------

const Word: React.FC<{w: Tok; scale: number; t: number}> = ({w, scale, t}) => {
  const {fps} = useVideoConfig();
  const st = SIZE[w.size];
  const local = (t - (w.s - 0.06)) * fps;
  if (local < 0) return <span style={{opacity: 0, fontFamily: st.font, fontWeight: st.weight, fontStyle: st.font === 'Play' ? 'italic' : 'normal', fontSize: st.px * scale, letterSpacing: st.ls * scale, lineHeight: 0.92}}>{w.t}</span>;
  const p = spring({frame: local, fps, config: {damping: 13, stiffness: 190, mass: 0.6}});
  const big = w.size === 'B' || w.size === 'I';
  const [c1, c2] = FILL[w.color] ?? FILL.w;
  return (
    <span
      style={{
        display: 'inline-block',
        fontFamily: st.font,
        fontWeight: st.weight,
        fontStyle: st.font === 'Play' ? 'italic' : 'normal',
        fontSize: st.px * scale,
        letterSpacing: st.ls * scale,
        lineHeight: 0.92,
        paddingRight: st.font === 'Play' ? 6 * scale : 0,
        paddingTop: '0.08em',
        paddingBottom: '0.22em',
        marginBottom: '-0.22em',
        marginTop: '-0.08em',
        backgroundImage: `linear-gradient(180deg, ${c1} 15%, ${c2} 95%)`,
        WebkitBackgroundClip: 'text',
        backgroundClip: 'text',
        color: 'transparent',
        opacity: interpolate(local, [0, 3], [0, 1], {extrapolateRight: 'clamp'}),
        transform: `translateY(${(1 - p) * (big ? 34 : 18)}px) scale(${0.72 + 0.28 * p})`,
        transformOrigin: '50% 80%',
      }}
    >
      {w.t}
    </span>
  );
};

const GroupView: React.FC<{g: Group; span: {start: number; end: number}; t: number; top: number}> = ({g, span, t, top}) => {
  const out = interpolate(t, [span.end - 0.14, span.end], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const outScale = interpolate(out, [0, 1], [0.94, 1]);
  const drift = interpolate(t, [span.start, span.end], [0, -10]);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: out, transform: `translateY(${drift}px) scale(${outScale})`, filter: g.place === 'low' || g.place === 'end'
        ? 'drop-shadow(0 0 3px rgba(0,0,0,0.85)) drop-shadow(0 0 14px rgba(0,0,0,0.7)) drop-shadow(0 6px 22px rgba(0,0,0,0.55))'
        : 'drop-shadow(0 6px 18px rgba(0,0,0,0.45)) drop-shadow(0 2px 3px rgba(0,0,0,0.35))'}}>
      {g.lines.map((l, li) => {
        const scale = Math.min(1, MAX_LINE / lineWidth(l));
        return (
          <div key={li} style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 16 * scale, marginTop: li === 0 ? 0 : -6}}>
            {l.filter((w) => w.t).map((w, wi) => <Word key={wi} w={w} scale={scale} t={t} />)}
          </div>
        );
      })}
    </div>
  );
};

const Captions: React.FC<{layer: 'behind' | 'front'}> = ({layer}) => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill>
      {groups.map((g, i) => {
        if ((layer === 'behind') !== layout[i].behind) return null;
        const sp = spans[i];
        if (t < sp.start || t > sp.end) return null;
        return <GroupView key={i} g={g} span={sp} t={t} top={layout[i].top} />;
      })}
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const g = groups[groups.length - 1];
  const t0 = Math.round((g.lines[0][0].s - 0.1) * fps);
  if (frame < t0) return null;
  const p = spring({frame: frame - t0, fps, config: {damping: 16, stiffness: 120}});
  const shade = interpolate(frame - t0, [0, 14], [0, 0.42], {extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `linear-gradient(180deg, rgba(10,8,20,0) 35%, rgba(10,8,20,${shade}) 70%)`}} />
      <Img src={staticFile('brand/logo-alpha.png')} style={{position: 'absolute', left: W / 2 - 90, top: 1225, width: 170, opacity: p, transform: `translateY(${(1 - p) * 30}px) scale(${0.8 + 0.2 * p})`, filter: 'drop-shadow(0 6px 16px rgba(0,0,0,0.5))'}} />
    </AbsoluteFill>
  );
};

// Motion graphics: each phrase's visual holds until the next phrase starts (no flicker between short phrases).
const Graphics: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let i = -1;
  for (let k = 0; k < groups.length; k++) if (t >= spans[k].start) i = k;
  if (i < 0) return null;
  const start = spans[i].start;
  const end = i + 1 < groups.length ? spans[i + 1].start : FRAMES / FPS;
  return <VisualLayer key={i} idx={i} lt={t - start} dur={end - start} />;
};

export const Film: React.FC = () => {
  const {s, tx, ty} = reframeAt(useCurrentFrame());
  const camera: React.CSSProperties = {transform: `translate(${tx}px, ${ty}px) scale(${s})`, transformOrigin: '0 0'};
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <style>{fontCss}</style>
      <AbsoluteFill style={camera}>
        <OffthreadVideo src={staticFile('clips/main.mp4')} muted style={{width: W, height: H}} />
      </AbsoluteFill>
      <Captions layer="behind" />
      <AbsoluteFill style={camera}>
        <OffthreadVideo src={staticFile('clips/person.webm')} transparent muted style={{width: W, height: H}} />
      </AbsoluteFill>
      <Graphics />
      <EndCard />
      <Captions layer="front" />
      <Audio src={staticFile('audio/voice.wav')} />
    </AbsoluteFill>
  );
};
