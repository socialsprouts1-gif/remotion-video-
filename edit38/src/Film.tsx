import React from 'react';
import {AbsoluteFill, Audio, Freeze, Img, OffthreadVideo, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
import edit from './edit.json';
import heads from './heads.json';

// A shot-for-shot copy of the reference's grammar:
// camera reframes (wide / medium / close) with the text living in camera space, typed small words with a
// cursor block, gold condensed words that grow or drop in letter by letter, white Inter stacks, curved text,
// a box that morphs into a star, wavy and swoosh lines, a halftone beam, a frosted band, flash cuts, logo glow.

const FONTS = `
@font-face{font-family:'Int';src:url(${staticFile('fonts/inter-latin-500-normal.woff2')}) format('woff2');font-weight:500;}
@font-face{font-family:'Int';src:url(${staticFile('fonts/inter-latin-700-normal.woff2')}) format('woff2');font-weight:700;}
@font-face{font-family:'Int';src:url(${staticFile('fonts/inter-latin-900-normal.woff2')}) format('woff2');font-weight:900;}
@font-face{font-family:'Ant';src:url(${staticFile('fonts/anton-latin-400-normal.woff2')}) format('woff2');font-weight:400;}
`;

const WORDS = edit.words;
const W = (i: number) => WORDS[i].s;
const VIDEO_END = edit.video;
const FPS = 30;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const outC = Easing.out(Easing.cubic);
const inOut = Easing.inOut(Easing.cubic);
const lin = (t: number, a: number, b: number, from = 0, to = 1, easing = outC) => interpolate(t, [a, b], [from, to], {...clamp, easing});

const GOLD = 'linear-gradient(180deg, #FFE36E 0%, #FFC21A 35%, #FFA000 70%, #FF8000 100%)';
const ORANGE = '#FFA21A';
const SOFT = 'drop-shadow(0 6px 16px rgba(0,0,0,0.35))';
let uid = 0;
const useUid = (p: string) => React.useMemo(() => `${p}${uid++}`, []);

// ---------------------------------------------------------------- camera segments (zoom keys are absolute zoom values)
type Seg = {on: number; off: number; keys: [number, number][]; flash?: boolean; blurBg?: [number, number]};
const SEGS: Seg[] = [
  {on: 0, off: 2.6, keys: [[0, 1.0], [1.2, 1.0], [2.6, 1.12]], blurBg: [0.1, 1.3]},
  {on: 2.6, off: 4.1, keys: [[2.6, 1.3], [3.25, 1.4], [4.1, 1.24]]},
  {on: 4.1, off: 5.68, keys: [[4.1, 1.0], [4.6, 1.0], [5.68, 1.18]], flash: true},
  {on: 5.68, off: 8.6, keys: [[5.68, 1.16], [6.3, 1.0], [7.6, 1.0], [8.6, 1.13]]},
  {on: 8.6, off: 10.5, keys: [[8.6, 1.3], [9.5, 1.42], [10.5, 1.45]]},
  {on: 10.5, off: 13.0, keys: [[10.5, 1.0], [11.8, 1.12], [12.4, 1.02], [13.0, 1.06]], flash: true},
  {on: 13.0, off: 14.0, keys: [[13.0, 1.4], [13.5, 1.52], [14.0, 1.5]]},
  {on: 14.0, off: 15.75, keys: [[14.0, 1.26], [14.8, 1.06], [15.75, 1.13]]},
  {on: 15.75, off: 18.2, keys: [[15.75, 1.0], [16.9, 1.15], [17.6, 1.15], [18.2, 1.25]], flash: true},
  {on: 18.2, off: 21.25, keys: [[18.2, 1.36], [19.5, 1.2], [20.3, 1.2], [21.25, 1.38]]},
  {on: 21.25, off: 23.25, keys: [[21.25, 1.0], [22.3, 1.13], [23.25, 1.02]], flash: true},
  {on: 23.25, off: 25.0, keys: [[23.25, 1.3], [24.1, 1.42], [25.0, 1.3]]},
  {on: 25.0, off: 26.0, keys: [[25.0, 1.0], [26.0, 1.13]], flash: true},
  {on: 26.0, off: 28.6, keys: [[26.0, 1.3], [27.2, 1.37], [27.6, 1.04], [28.6, 1.09]]},
  {on: 28.6, off: 30.4, keys: [[28.6, 1.45], [29.4, 1.56], [30.4, 1.42]], flash: true},
  {on: 30.4, off: 32.8, keys: [[30.4, 1.0], [31.8, 1.18], [32.8, 1.05]], flash: true},
  {on: 32.8, off: 34.7, keys: [[32.8, 1.3], [33.8, 1.43], [34.7, 1.3]]},
  {on: 34.7, off: 36.0, keys: [[34.7, 1.0], [36.0, 1.16]], flash: true},
  {on: 36.0, off: 36.75, keys: [[36.0, 1.5], [36.75, 1.6]]},
  {on: 36.75, off: 99, keys: [[36.75, 1.0], [38.0, 1.13], [39.0, 1.13], [40.1, 1.0]], flash: true},
];
const segAt = (t: number) => {
  let i = 0;
  while (i < SEGS.length - 1 && t >= SEGS[i + 1].on) i++;
  return i;
};
const zoomAt = (s: Seg, t: number) => {
  const k = s.keys;
  if (t <= k[0][0]) return k[0][1];
  for (let i = 0; i < k.length - 1; i++) if (t <= k[i + 1][0]) return interpolate(t, [k[i][0], k[i + 1][0]], [k[i][1], k[i + 1][1]], {...clamp, easing: inOut});
  return k[k.length - 1][1];
};
const originOf = (s: Seg) => {
  const h = (heads as number[][])[Math.min(Math.round((s.on + 0.3) * FPS), heads.length - 1)] ?? [500, 540];
  return [h[1], h[0] + 150];
};

// ---------------------------------------------------------------- elements (screen coordinates at the segment's first zoom)
type El = {seg: number; back?: boolean; until?: number} & (
  | {k: 'type'; w: number[]; x: number; y: number; size?: number; dir?: 'row' | 'col' | 'vert'; gap?: number}
  | {k: 'tower'; w: number[]; t: string[]; pos: [number, number, number][]}
  | {k: 'grow'; w: number; t: string; x: number; y: number; size: number; fromX: number; fromY: number}
  | {k: 'drop'; w: number; t: string; x: number; y: number; size: number; align?: 'left' | 'center'}
  | {k: 'arc'; w: number[]; t?: string[]; gold?: boolean; cx: number; cy: number; r: number; a0: number; a1: number; size: number; swing?: number; streak?: boolean}
  | {k: 'slab'; w: number; t: string; x: number; y: number; size: number}
  | {k: 'wave'; w: number; t: string; y: number; size: number}
  | {k: 'boxstar'; w: number; t: string; x: number; y: number; size: number; starAt: number; sx: number; sy: number}
  | {k: 'slide'; w: number; t: string; x: number; y: number; size: number; font?: 'Ant' | 'Int'; color?: string; from?: number}
  | {k: 'big'; w: number; t: string; x: number; y: number; size: number; outAt: number}
  | {k: 'beam'; w: number; x: number; y: number}
  | {k: 'band'; at: number; y: number; h: number}
  | {k: 'stack'; w: number[]; t: string[]; right: number; top: number; size: number}
);

const ELS: El[] = [
  // "Hi everyone, I am Vivek" over the blurred opener, then "founder of NEURAXINE"
  {seg: 0, k: 'tower', w: [0, 2, 4], t: ['hi everyone', 'i am', 'vivek'], pos: [[540, 640, 120], [540, 790, 150], [540, 960, 200]], until: 1.3},
  {seg: 0, k: 'type', w: [5, 6], x: 110, y: 150, size: 46},
  {seg: 0, k: 'drop', w: 7, t: 'NEURAXINE', x: 540, y: 540, size: 205, back: true},
  // "aaj ki DIGITAL era mein"
  {seg: 1, k: 'type', w: [8, 9], x: 110, y: 150, size: 46},
  {seg: 1, k: 'grow', w: 10, t: 'DIGITAL', x: 540, y: 355, size: 250, fromX: 170, fromY: 355, back: true},
  {seg: 1, k: 'arc', w: [11, 12], cx: 1300, cy: 2600, r: 1550, a0: 212, a1: 250, size: 150, swing: -14},
  // "apne customers ke saath WHATSAPP pe connected"
  {seg: 2, k: 'type', w: [15, 18], x: 110, y: 150, size: 46},
  {seg: 2, k: 'drop', w: 19, t: 'WHATSAPP', x: 540, y: 480, size: 220, back: true},
  {seg: 2, k: 'arc', w: [20, 21], cx: 1300, cy: 2600, r: 1550, a0: 212, a1: 250, size: 130, swing: -14},
  // "lekin PROBLEM yeh hai, har customer"
  {seg: 3, k: 'type', w: [23, 23], x: 110, y: 150, size: 46},
  {seg: 3, k: 'drop', w: 24, t: 'PROBLEM', x: 540, y: 470, size: 240, back: true},
  {seg: 3, k: 'type', w: [25, 26], x: 110, y: 640, size: 46},
  {seg: 3, k: 'stack', w: [27, 28], t: ['har', 'customer'], right: 1035, top: 1250, size: 150},
  // "ko time pe REPLY karna"
  {seg: 4, k: 'type', w: [29, 31], x: 110, y: 150, size: 46},
  {seg: 4, k: 'slab', w: 32, t: 'reply', x: 80, y: 190, size: 260},
  {seg: 4, k: 'boxstar', w: 33, t: 'KARNA', x: 300, y: 1250, size: 110, starAt: 10.1, sx: 860, sy: 1150},
  // "ENQUIRIES manage karna aur time to time"
  {seg: 5, k: 'slide', w: 34, t: 'ENQUIRIES', x: 50, y: 470, size: 200, from: -1, back: true},
  {seg: 5, k: 'slide', w: 35, t: 'manage', x: 1010, y: 1180, size: 80, font: 'Int', color: '#fff', from: 1},
  {seg: 5, k: 'type', w: [37, 40], x: 90, y: 1350, size: 46},
  {seg: 5, k: 'band', at: 12.7, y: 1150, h: 150},
  // "FOLLOW-UP karna bahut"
  {seg: 6, k: 'drop', w: 41, t: 'FOLLOW-UP', x: 560, y: 390, size: 210, back: true},
  {seg: 6, k: 'beam', w: 41, x: 360, y: 300},
  {seg: 6, k: 'type', w: [42, 43], x: 110, y: 1420, size: 46},
  // "time CONSUMING ho jaata hai"
  {seg: 7, k: 'slab', w: 44, t: 'time', x: 80, y: 170, size: 240},
  {seg: 7, k: 'big', w: 45, t: 'consuming', x: 60, y: 1330, size: 150, outAt: 15.6},
  // "isi problem ko SOLVE karne ke liye hum NEURAXINE mein"
  {seg: 8, k: 'type', w: [49, 51], x: 110, y: 150, size: 46},
  {seg: 8, k: 'drop', w: 52, t: 'SOLVE', x: 540, y: 440, size: 270, back: true},
  {seg: 8, k: 'arc', w: [57, 57], t: ['NEURAXINE'], gold: true, cx: 580, cy: 900, r: 300, a0: -150, a1: -30, size: 100, swing: 25, streak: true},
  // "WhatsApp AUTOMATION solutions build karte hain"
  {seg: 9, k: 'type', w: [59, 59], x: 110, y: 150, size: 46},
  {seg: 9, k: 'grow', w: 60, t: 'AUTOMATION', x: 540, y: 355, size: 220, fromX: 170, fromY: 355, back: true},
  {seg: 9, k: 'stack', w: [61, 62], t: ['solutions', 'build'], right: 1035, top: 1250, size: 150},
  // "taaki businesses apni"
  {seg: 10, k: 'type', w: [65, 65], x: 90, y: 110, size: 46},
  {seg: 10, k: 'slab', w: 66, t: 'businesses', x: 80, y: 170, size: 190},
  {seg: 10, k: 'type', w: [67, 67], x: 90, y: 1420, size: 46},
  // "customer COMMUNICATION"
  {seg: 11, k: 'type', w: [68, 68], x: 90, y: 1250, size: 46},
  {seg: 11, k: 'big', w: 69, t: 'communication', x: 60, y: 1330, size: 150, outAt: 24.9},
  // "AUTOMATE kar sakein"
  {seg: 12, k: 'drop', w: 70, t: 'AUTOMATE', x: 540, y: 470, size: 240, back: true},
  {seg: 12, k: 'type', w: [71, 72], x: 110, y: 1420, size: 46},
  // "aur missed OPPORTUNITIES ko reduce"
  {seg: 13, k: 'type', w: [73, 74], x: 110, y: 150, size: 46},
  {seg: 13, k: 'drop', w: 75, t: 'OPPORTUNITIES', x: 540, y: 370, size: 190, back: true},
  {seg: 13, k: 'boxstar', w: 77, t: 'REDUCE', x: 300, y: 1250, size: 110, starAt: 28.2, sx: 860, sy: 1150},
  // "hamara VISION simple hai"
  {seg: 14, k: 'type', w: [80, 80], x: 110, y: 140, size: 46},
  {seg: 14, k: 'drop', w: 81, t: 'VISION', x: 540, y: 330, size: 290, back: true},
  {seg: 14, k: 'wave', w: 82, t: 'simple hai', y: 1400, size: 120},
  // "smarter technology ke saath businesses ko GROW karna"
  {seg: 15, k: 'slab', w: 84, t: 'smarter', x: 80, y: 140, size: 200},
  {seg: 15, k: 'slab', w: 85, t: 'technology', x: 80, y: 330, size: 170},
  {seg: 15, k: 'arc', w: [90, 91], t: ['GROW KARNA'], gold: true, cx: 1300, cy: 2600, r: 1550, a0: 212, a1: 250, size: 150, swing: -14},
  // "we believe business GROWTH should be driven"
  {seg: 16, k: 'type', w: [92, 94], x: 110, y: 150, size: 46},
  {seg: 16, k: 'grow', w: 95, t: 'GROWTH', x: 540, y: 355, size: 260, fromX: 170, fromY: 355, back: true},
  {seg: 16, k: 'type', w: [96, 98], x: 110, y: 1400, size: 46},
  // "by SMART SYSTEMS"
  {seg: 17, k: 'type', w: [99, 99], x: 110, y: 150, size: 46},
  {seg: 17, k: 'stack', w: [100, 101], t: ['smart', 'systems'], right: 970, top: 1250, size: 170},
  // "not just more HARD WORK"
  {seg: 18, k: 'type', w: [102, 104], x: 110, y: 140, size: 46},
  {seg: 18, k: 'drop', w: 105, t: 'HARD WORK', x: 540, y: 310, size: 200, back: true},
  // "and follow NEURAXINE for more such content"
  {seg: 19, k: 'type', w: [107, 108], x: 110, y: 150, size: 46},
  {seg: 19, k: 'drop', w: 109, t: 'NEURAXINE', x: 540, y: 470, size: 205, back: true},
  {seg: 19, k: 'stack', w: [110, 111, 112, 113], t: ['for', 'more', 'such', 'content'], right: 960, top: 980, size: 150},
];

// ---------------------------------------------------------------- primitives
const emInter = (s: string) => [...s].reduce((a, c) => a + (/[mwMW]/.test(c) ? 0.86 : /[iljI'’.]/.test(c) ? 0.27 : /[tfr]/.test(c) ? 0.4 : /\s/.test(c) ? 0.26 : /[A-Z]/.test(c) ? 0.7 : 0.58) - 0.05, 0);
const emAnton = (s: string) => [...s].reduce((a, c) => a + (/[MW]/.test(c) ? 0.6 : /[I]/.test(c) ? 0.25 : /\s/.test(c) ? 0.2 : /[a-z]/.test(c) ? 0.42 : 0.47), 0);
const wtext = (i: number) => WORDS[i].w.replace(/[.,]/g, '');

// small words that type in, each preceded by a white cursor block
const Typed: React.FC<{t: number; e: Extract<El, {k: 'type'}>}> = ({t, e}) => {
  const size = e.size ?? 46;
  const ids = Array.from({length: e.w[1] - e.w[0] + 1}, (_, k) => e.w[0] + k);
  const dir = e.dir ?? 'row';
  const items = ids.map((i, k) => {
    const at = W(i);
    const block = t >= at - 0.1 && t < at;
    const on = t >= at;
    const txt = wtext(i).toLowerCase();
    const st: React.CSSProperties = {position: 'relative', display: 'inline-block', fontFamily: 'Int', fontWeight: 500, fontSize: size, lineHeight: 1, color: '#fff', filter: SOFT, whiteSpace: 'nowrap'};
    return (
      <span key={k} style={{...st, ...(dir === 'row' ? {} : {display: 'block', marginTop: k ? (e.gap ?? 52) - size : 0})}}>
        <span style={{opacity: on ? 1 : 0}}>{txt}</span>
        {block && <span style={{position: 'absolute', left: 0, top: size * 0.12, width: size * 0.95, height: size * 0.78, background: '#fff'}} />}
      </span>
    );
  });
  if (dir === 'vert')
    return (
      <div style={{position: 'absolute', left: e.x, top: e.y, transform: 'translate(-50%,-50%) rotate(-90deg)', display: 'flex', gap: size * 0.45}}>{items}</div>
    );
  if (dir === 'col') return <div style={{position: 'absolute', left: e.x, top: e.y}}>{items}</div>;
  return <div style={{position: 'absolute', left: e.x, top: e.y, width: e.gap || undefined, gap: e.gap ? undefined : size * 0.3, display: 'flex', justifyContent: ids.length > 1 ? 'space-between' : 'flex-start'}}>{items}</div>;
};

// tower of white words; each new word flies in from the lens and the earlier ones settle back
const Tower: React.FC<{t: number; e: Extract<El, {k: 'tower'}>; exitAt: number}> = ({t, e, exitAt}) => {
  const through = lin(t, exitAt - 0.16, exitAt, 0, 1, Easing.in(Easing.cubic));
  return (
    <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + through * 3.2}) rotate(-7deg)`, transformOrigin: '540px 480px', opacity: 1 - lin(t, exitAt - 0.06, exitAt, 0, 1, Easing.linear), filter: through > 0.01 ? `blur(${through * 22}px)` : undefined}}>
      {e.w.map((wi, k) => {
        const at = W(wi);
        if (t < at - 0.02) return null;
        const p = lin(t, at, at + 0.2);
        const later = e.w.slice(k + 1).filter((x) => t >= W(x)).length;
        const settle = 1 - 0.07 * later;
        const [x, y, size] = e.pos[k];
        const txt = e.t[k];
        const fs = Math.min(size, 900 / emInter(txt));
        return (
          <div key={k} style={{position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${(2.4 - 1.4 * p) * settle})`, opacity: Math.min(1, p * 2.5), filter: `blur(${(1 - p) * 16}px) ${SOFT}`, fontFamily: 'Int', fontWeight: 900, fontSize: fs, letterSpacing: '-0.06em', lineHeight: 0.9, color: '#fff', whiteSpace: 'nowrap'}}>
            {txt}
          </div>
        );
      })}
    </div>
  );
};

// dotted design-tool selection box with corner handles
const SelBox: React.FC<{o: number}> = ({o}) => {
  const hs = 12;
  const h = (l: string, tp: string): React.CSSProperties => ({position: 'absolute', left: l, top: tp, width: hs, height: hs, marginLeft: -hs / 2, marginTop: -hs / 2, background: '#fff'});
  return (
    <div style={{position: 'absolute', inset: '-6px -16px -4px -16px', border: '2px dashed rgba(255,255,255,0.85)', opacity: o}}>
      <div style={h('0%', '0%')} /><div style={h('100%', '0%')} /><div style={h('0%', '100%')} /><div style={h('100%', '100%')} />
    </div>
  );
};

// gold condensed word that starts tiny under the first small word and grows into place (EYES)
const Grow: React.FC<{t: number; e: Extract<El, {k: 'grow'}>}> = ({t, e}) => {
  const at = W(e.w);
  const size = Math.min(e.size, 940 / emAnton(e.t));
  const p = lin(t, at + 0.06, at + 0.4, 0, 1, Easing.inOut(Easing.cubic));
  const sc = 0.14 + 0.86 * p;
  const x = e.fromX + (e.x - e.fromX) * p, y = e.fromY + (e.y - e.fromY) * p;
  const drift = 1 + 0.03 * lin(t, at + 0.4, at + 2, 0, 1, Easing.linear);
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translateX(-50%) scale(${sc * drift})`, transformOrigin: '50% 0%'}}>
      <SelBox o={lin(t, at + 0.3, at + 0.42)} />
      <div style={{fontFamily: 'Ant', fontSize: size, lineHeight: 0.98, whiteSpace: 'nowrap', backgroundImage: GOLD, WebkitBackgroundClip: 'text', color: 'transparent', filter: 'drop-shadow(0 10px 22px rgba(0,0,0,0.35))', paddingTop: 6}}>{e.t}</div>
    </div>
  );
};

// gold letters that drop / tumble in one after another (RECOGNITION, BUSINESS, DM US, BRAND)
const Drop: React.FC<{t: number; e: Extract<El, {k: 'drop'}>}> = ({t, e}) => {
  const at = W(e.w);
  const size = Math.min(e.size, 960 / emAnton(e.t));
  const ch = [...e.t];
  const ax = (e.align ?? 'center') === 'center' ? '-50%' : '0%';
  const drift = 1 + 0.03 * lin(t, at + 0.5, at + 2.2, 0, 1, Easing.linear);
  return (
    <div style={{position: 'absolute', left: e.x, top: e.y, transform: `translateX(${ax}) scale(${drift})`, transformOrigin: '50% 50%', whiteSpace: 'nowrap', filter: 'drop-shadow(0 10px 22px rgba(0,0,0,0.35))'}}>
      {ch.map((c, i) => {
        const a = at + i * 0.045;
        const p = lin(t, a, a + 0.26, 0, 1, Easing.out(Easing.back(1.5)));
        const q = lin(t, a, a + 0.26);
        const rot = ((i * 37) % 70) - 35;
        return (
          <span key={i} style={{display: 'inline-block', fontFamily: 'Ant', fontSize: size, lineHeight: 1, backgroundImage: GOLD, WebkitBackgroundClip: 'text', color: 'transparent', transform: `translateY(${(1 - p) * -size * 0.9}px) rotate(${(1 - p) * rot}deg) scale(${0.6 + 0.4 * p})`, opacity: Math.min(1, q * 3), filter: `blur(${(1 - q) * 8}px)`, paddingTop: 4}}>
            {c}
          </span>
        );
      })}
    </div>
  );
};

// curved text on a circle, swinging into place
const Arc: React.FC<{t: number; e: Extract<El, {k: 'arc'}>}> = ({t, e}) => {
  const id = useUid('arc');
  const ws = e.t ?? Array.from({length: e.w[1] - e.w[0] + 1}, (_, k) => wtext(e.w[0] + k).toLowerCase());
  const {cx, cy, r, a0, a1} = e;
  const rad = (d: number) => (d * Math.PI) / 180;
  const pt = (d: number) => `${cx + r * Math.cos(rad(d))} ${cy + r * Math.sin(rad(d))}`;
  const d = `M ${pt(a0)} A ${r} ${r} 0 ${Math.abs(a1 - a0) > 180 ? 1 : 0} 1 ${pt(a1)}`;
  const at = W(e.w[0]);
  const p = lin(t, at - 0.04, at + 0.36);
  const swing = (1 - p) * (e.swing ?? 20);
  const blur = (1 - p) * 10;
  const streak = e.streak ? lin(t, at - 0.05, at + 0.3) : 0;
  const streakOut = e.streak ? 1 - lin(t, at + 0.3, at + 0.6) : 0;
  const R = r + 50;
  const ps = (dd: number) => `${cx + R * Math.cos(rad(dd))} ${cy + R * Math.sin(rad(dd))}`;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <defs>
        <path id={id} d={d} />
        <filter id={`${id}b`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={blur} /></filter>
      </defs>
      {e.streak && streakOut > 0 && (
        <path d={`M ${ps(a0 - 8)} A ${R} ${R} 0 0 1 ${ps(a1 + 8)}`} fill="none" stroke={ORANGE} strokeWidth={14} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - streak} opacity={streakOut} style={{filter: 'drop-shadow(0 0 10px rgba(255,150,30,0.9))'}} />
      )}
      <g transform={`rotate(${swing} ${cx} ${cy})`} filter={blur > 0.3 ? `url(#${id}b)` : undefined} opacity={Math.min(1, p * 3)} style={{filter: blur > 0.3 ? undefined : SOFT}}>
        <text fontFamily={e.gold ? 'Ant' : 'Int'} fontWeight={e.gold ? 400 : 900} fontSize={e.size} letterSpacing={e.gold ? '0.05em' : '-0.05em'}>
          <textPath href={`#${id}`} startOffset="50%" textAnchor="middle">
            {ws.map((w, i) => {
              const wi = e.w[0] + Math.min(i, e.w[1] - e.w[0]);
              return (
                <tspan key={i} fill={e.gold ? ORANGE : '#fff'} fillOpacity={t >= W(wi) - 0.04 ? 1 : 0}>
                  {w + (i < ws.length - 1 ? ' ' : '')}
                </tspan>
              );
            })}
          </textPath>
        </text>
      </g>
    </svg>
  );
};

// condensed white slab word sliding in from the left with a horizontal blur ("about", "your")
const Slab: React.FC<{t: number; e: Extract<El, {k: 'slab'}>}> = ({t, e}) => {
  const id = useUid('sl');
  const at = W(e.w);
  const p = lin(t, at - 0.02, at + 0.22, 0, 1, Easing.out(Easing.poly(4)));
  const v = (1 - p) * (1 - p);
  const size = Math.min(e.size, 900 / emAnton(e.t));
  return (
    <>
      <svg width={0} height={0} style={{position: 'absolute'}}><filter id={id} x="-50%" y="-10%" width="200%" height="120%"><feGaussianBlur stdDeviation={`${v * 30} 0`} /></filter></svg>
      <div style={{position: 'absolute', left: e.x, top: e.y, transform: `translateX(${-(1 - p) * 700}px)`, fontFamily: 'Ant', fontSize: size, lineHeight: 0.92, color: '#fff', whiteSpace: 'nowrap', opacity: Math.min(1, p * 4), filter: v > 0.01 ? `url(#${id}) ${SOFT}` : SOFT}}>{e.t}</div>
    </>
  );
};

// glowing orange wavy line drawn left-to-right with a word riding on it ("until it actually stands out")
const Wave: React.FC<{t: number; e: Extract<El, {k: 'wave'}>}> = ({t, e}) => {
  const id = useUid('wv');
  const at = W(e.w);
  const y = e.y;
  const d = `M -80 ${y + 60} C 200 ${y + 140}, 380 ${y - 60}, 560 ${y + 10} S 900 ${y - 120}, 1160 ${y - 40}`;
  const dr = lin(t, at - 0.15, at + 0.45, 1, 0);
  const ride = lin(t, at - 0.05, at + 0.6, 0, 1, Easing.out(Easing.poly(4)));
  const flow = Math.sin((t - at) * 2) * 1.5;
  const size = Math.min(e.size, 760 / emInter(e.t));
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
      <defs><path id={id} d={d} /></defs>
      <path d={d} fill="none" stroke="#FF8A00" strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={dr} style={{filter: 'drop-shadow(0 0 14px rgba(255,140,20,1)) drop-shadow(0 0 30px rgba(255,120,0,0.7))'}} />
      <text fontFamily="Int" fontWeight={900} fontSize={size} letterSpacing="-0.05em" fill="#fff" opacity={Math.min(1, ride * 3)} style={{filter: SOFT}} dy={-22}>
        <textPath href={`#${id}`} startOffset={`${8 + 44 * ride + flow}%`} textAnchor="middle">{e.t}</textPath>
      </text>
    </svg>
  );
};

// orange box that drops in, then rotates and turns into a star badge while sliding across ("Brand")
const starPts = (s: number) =>
  Array.from({length: 10}, (_, i) => {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rr = i % 2 ? s * 0.25 : s * 0.5;
    return `${s / 2 + rr * Math.cos(a)},${s / 2 + rr * Math.sin(a)}`;
  }).join(' ');
const BoxStar: React.FC<{t: number; e: Extract<El, {k: 'boxstar'}>}> = ({t, e}) => {
  const at = W(e.w);
  const sp = spring({frame: Math.round((t - at) * FPS), fps: FPS, config: {damping: 12, stiffness: 170, mass: 0.7}});
  const m = lin(t, e.starAt, e.starAt + 0.32, 0, 1, Easing.inOut(Easing.cubic));
  const x = e.x + (e.sx - e.x) * m, y = e.y + (e.sy - e.y) * m;
  const size = Math.min(e.size, 620 / emAnton(e.t));
  const S = size * 3.4;
  const spin = m * 360 + (1 - sp) * -20 + (t > e.starAt + 0.32 ? (t - e.starAt - 0.32) * 18 : 0);
  return (
    <div style={{position: 'absolute', left: x, top: y + (1 - sp) * -160, transform: `translate(-50%,-50%) scale(${(0.2 + 0.8 * sp) * (1 - 0.25 * m)})`}}>
      <div style={{position: 'relative', transform: `rotate(${-6 + spin}deg)`}}>
        <div style={{opacity: 1 - m, background: 'linear-gradient(160deg,#FFC23A,#FF9A0D 60%,#FF8400)', padding: `${size * 0.16}px ${size * 0.28}px ${size * 0.1}px`, fontFamily: 'Ant', fontSize: size, lineHeight: 1.05, color: '#fff', whiteSpace: 'nowrap', boxShadow: '0 0 40px rgba(255,150,30,0.6), 0 18px 40px rgba(0,0,0,0.3)'}}>{e.t}</div>
        {m > 0 && (
          <svg width={S} height={S} style={{position: 'absolute', left: '50%', top: '50%', marginLeft: -S / 2, marginTop: -S / 2, opacity: m, overflow: 'visible', filter: 'drop-shadow(0 0 24px rgba(255,150,30,0.8))'}}>
            <polygon points={starPts(S)} fill="#FFA41A" stroke="#FFD27A" strokeWidth={4} strokeLinejoin="round" />
            <text x={S / 2} y={S / 2 + size * 0.18} textAnchor="middle" fontFamily="Ant" fontSize={size * 0.5} fill="#fff" transform={`rotate(${-spin + 6 - 14} ${S / 2} ${S / 2})`}>{e.t}</text>
          </svg>
        )}
      </div>
    </div>
  );
};

// word sliding in from one side with blur, then holding (PRODUCTS / best / SERVICES)
const Slide: React.FC<{t: number; e: Extract<El, {k: 'slide'}>}> = ({t, e}) => {
  const at = W(e.w);
  const p = lin(t, at - 0.02, at + 0.28, 0, 1, Easing.out(Easing.poly(4)));
  const ant = (e.font ?? 'Ant') === 'Ant';
  const size = Math.min(e.size, 760 / (ant ? emAnton(e.t) : emInter(e.t)));
  const from = e.from ?? -1;
  const right = from > 0;
  return (
    <div style={{position: 'absolute', left: e.x, top: e.y, transform: `translateX(${right ? '-100%' : '0%'}) translateX(${(1 - p) * 500 * from}px)`, opacity: Math.min(1, p * 3), filter: `blur(${(1 - p) * 10}px) ${SOFT}`, fontFamily: ant ? 'Ant' : 'Int', fontWeight: ant ? 400 : 900, letterSpacing: ant ? '0' : '-0.05em', fontSize: size, lineHeight: 1, whiteSpace: 'nowrap', ...(e.color ? {color: e.color} : {backgroundImage: GOLD, WebkitBackgroundClip: 'text', color: 'transparent'})}}>
      {e.t}
    </div>
  );
};

// huge white word that blasts in from the bottom-left and later drops out ("make sure")
const Big: React.FC<{t: number; e: Extract<El, {k: 'big'}>}> = ({t, e}) => {
  const id = useUid('bg');
  const at = W(e.w);
  const p = lin(t, at - 0.02, at + 0.3, 0, 1, Easing.out(Easing.poly(4)));
  const o = lin(t, e.outAt - 0.04, e.outAt + 0.14, 0, 1, Easing.in(Easing.cubic));
  const size = Math.min(e.size, 840 / emInter(e.t));
  const bx = (1 - p) * 28;
  if (t > e.outAt + 0.16) return null;
  return (
    <>
      <svg width={0} height={0} style={{position: 'absolute'}}><filter id={id} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={`${bx} ${o * 24}`} /></filter></svg>
      <div style={{position: 'absolute', left: e.x, top: e.y, transform: `translate(${-(1 - p) * 650}px, ${(1 - p) * 120 + o * 500}px) scale(${1.15 - 0.15 * p})`, transformOrigin: '0% 50%', opacity: Math.min(1, p * 3) * (1 - o * 0.6), filter: bx > 0.3 || o > 0.01 ? `url(#${id}) ${SOFT}` : SOFT, fontFamily: 'Int', fontWeight: 900, fontSize: size, letterSpacing: '-0.06em', lineHeight: 1, color: '#fff', whiteSpace: 'nowrap'}}>{e.t}</div>
    </>
  );
};

// halftone spotlight beam from the top-right corner onto the gold word
const Beam: React.FC<{t: number; e: Extract<El, {k: 'beam'}>}> = ({t, e}) => {
  const id = useUid('bm');
  const at = W(e.w) + 0.12;
  const p = lin(t, at, at + 0.35, 0, 1, Easing.out(Easing.poly(4)));
  if (p <= 0) return null;
  const sx = 1180, sy = -60;
  const tx = sx + (e.x - sx) * p, ty = sy + (e.y - sy) * p;
  const w0 = 260 * p, w1 = 40 * p;
  const ang = Math.atan2(ty - sy, tx - sx);
  const nx = -Math.sin(ang), ny = Math.cos(ang);
  const pts = `${sx + nx * w0},${sy + ny * w0} ${sx - nx * w0},${sy - ny * w0} ${tx - nx * w1},${ty - ny * w1} ${tx + nx * w1},${ty + ny * w1}`;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <pattern id={id} width={56} height={56} patternUnits="userSpaceOnUse" patternTransform={`rotate(${(ang * 180) / Math.PI})`}>
          <rect width={56} height={56} fill="#FFA21A" />
          <circle cx={28} cy={28} r={19} fill="#FFFFFF" />
        </pattern>
      </defs>
      <polygon points={pts} fill={`url(#${id})`} opacity={0.96} style={{filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.3))'}} />
    </svg>
  );
};

// frosted light-blue band that wipes across before the cut
const Band: React.FC<{t: number; e: Extract<El, {k: 'band'}>}> = ({t, e}) => {
  const p = lin(t, e.at, e.at + 0.22, 0, 1, Easing.out(Easing.poly(4)));
  if (p <= 0) return null;
  return (
    <div style={{position: 'absolute', left: 0, top: e.y, width: 1080 * p, height: e.h, backdropFilter: 'blur(14px) brightness(1.25) saturate(0.6)', background: 'linear-gradient(180deg, rgba(220,240,255,0.65), rgba(170,215,245,0.45) 50%, rgba(230,245,255,0.7))', boxShadow: '0 0 0 2px rgba(255,255,255,0.35)'}} />
  );
};

// white heavy stack that builds line by line, each line sliding in from the right ("let's get your brand rolling")
const Stack: React.FC<{t: number; e: Extract<El, {k: 'stack'}>}> = ({t, e}) => {
  const lh = e.size * 0.86;
  return (
    <>
      {e.t.map((txt, i) => {
        const at = W(e.w[i]);
        if (t < at - 0.02) return null;
        const p = lin(t, at - 0.02, at + 0.24, 0, 1, Easing.out(Easing.poly(4)));
        const size = Math.min(e.size, 960 / emInter(txt));
        return (
          <div key={i} style={{position: 'absolute', left: e.right, top: e.top + i * lh, transform: `translateX(-100%) translateX(${(1 - p) * 520}px)`, opacity: Math.min(1, p * 3), filter: `blur(${(1 - p) * 12}px) ${SOFT}`, fontFamily: 'Int', fontWeight: 900, fontSize: size, letterSpacing: '-0.065em', lineHeight: 0.86, color: '#fff', whiteSpace: 'nowrap'}}>
            {txt}
          </div>
        );
      })}
    </>
  );
};

const render = (t: number, e: El, i: number, exitAt: number) => {
  switch (e.k) {
    case 'type': return <Typed key={i} t={t} e={e} />;
    case 'tower': return <Tower key={i} t={t} e={e} exitAt={exitAt} />;
    case 'grow': return <Grow key={i} t={t} e={e} />;
    case 'drop': return <Drop key={i} t={t} e={e} />;
    case 'arc': return <Arc key={i} t={t} e={e} />;
    case 'slab': return <Slab key={i} t={t} e={e} />;
    case 'wave': return <Wave key={i} t={t} e={e} />;
    case 'boxstar': return <BoxStar key={i} t={t} e={e} />;
    case 'slide': return <Slide key={i} t={t} e={e} />;
    case 'big': return <Big key={i} t={t} e={e} />;
    case 'beam': return <Beam key={i} t={t} e={e} />;
    case 'band': return <Band key={i} t={t} e={e} />;
    case 'stack': return <Stack key={i} t={t} e={e} />;
  }
};
const firstAt = (e: El) => (e.k === 'band' ? e.at : W(Array.isArray(e.w) ? e.w[0] : e.w)) - 0.12;

// ---------------------------------------------------------------- end card: logo glow reveal
const EndCard: React.FC<{t: number}> = ({t}) => {
  const a = VIDEO_END;
  if (t < a - 0.12) return null;
  const black = lin(t, a - 0.12, a + 0.05, 0, 1, Easing.linear);
  const p = lin(t, a + 0.05, a + 0.9, 0, 1, Easing.out(Easing.cubic));
  const glow = interpolate(t, [a + 0.05, a + 0.35, a + 1.3], [1, 1, 0.25], clamp);
  const warm = lin(t, a + 0.4, a + 1.0);
  const l1 = lin(t, a + 0.75, a + 1.05), l2 = lin(t, a + 1.0, a + 1.3), cta = lin(t, a + 1.35, a + 1.7);
  const nm = lin(t, a + 0.55, a + 0.85);
  return (
    <AbsoluteFill style={{background: `rgba(0,0,0,${black})`}}>
      <div style={{position: 'absolute', left: 540, top: 820, transform: `translate(-50%,-50%) scale(${2.6 - 1.6 * p})`, opacity: Math.min(1, p * 3)}}>
        <Img src={staticFile('brand/nx-alpha.png')} style={{width: 400, height: 291, filter: `blur(${(1 - p) * 14}px) brightness(${1 + glow * 1.6}) drop-shadow(0 0 ${50 * glow}px rgba(255,${Math.round(200 - 60 * warm)},${Math.round(200 - 140 * warm)},${glow}))`}} />
      </div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 990, textAlign: 'center', fontFamily: 'Ant', fontSize: 120, letterSpacing: '0.05em', color: '#fff', opacity: nm, filter: `blur(${(1 - nm) * 8}px) drop-shadow(0 0 ${24 * glow}px rgba(255,170,60,0.7))`}}>NEURAXINE</div>
      <div style={{position: 'absolute', left: 0, width: 1080, top: 1150, textAlign: 'center', fontFamily: 'Int', fontWeight: 700, fontSize: 40, letterSpacing: '0.04em', lineHeight: 1.3, color: '#fff'}}>
        <div style={{opacity: l1}}>AUTOMATE. <span style={{color: ORANGE}}>CONNECT.</span></div>
        <div style={{opacity: l2}}>GROW <span style={{color: ORANGE}}>WITH AI.</span></div>
      </div>
      <div style={{position: 'absolute', left: 540, top: 1330, transform: `translateX(-50%) scale(${0.85 + 0.15 * cta})`, opacity: cta, padding: '20px 46px', borderRadius: 999, background: 'linear-gradient(160deg,#FFC23A,#FF8A00)', fontFamily: 'Int', fontWeight: 900, fontSize: 46, letterSpacing: '-0.03em', color: '#1A0E00', whiteSpace: 'nowrap'}}>Follow for more</div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- film
export const Film: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const lastFrame = Math.round(VIDEO_END * fps) - 1;
  const vf = Math.min(frame, lastFrame);

  const si = segAt(t);
  const s = SEGS[si];
  const z0 = zoomAt(s, t);
  // punch-in on every cut that settles over ~0.3 s, and a slight tilt that follows the zoom
  const punch = si === 0 ? 1 : 1 + 0.07 * (1 - lin(t, s.on, s.on + 0.3, 0, 1, Easing.out(Easing.quad)));
  const z = z0 * punch;
  const tilt = (z0 - s.keys[0][1]) * 5 * (si % 2 ? 1 : -1) + (punch - 1) * (si % 2 ? -14 : 14);
  const zb = s.keys[0][1];
  const [ox, oy] = originOf(s);
  // flash cut: white pop + zoom blur on the first frames of the new shot
  const fl = s.flash ? 1 - lin(t, s.on, s.on + 0.2, 0, 1, Easing.out(Easing.quad)) : 0;
  const bgBlur = s.blurBg ? Math.min(lin(t, s.blurBg[0], s.blurBg[0] + 0.12), 1 - lin(t, s.blurBg[1] - 0.12, s.blurBg[1])) * 12 : 0;
  const blurF = bgBlur + fl * 18;
  const cam: React.CSSProperties = {transform: `rotate(${tilt}deg) scale(${z * (1 + fl * 0.12) * (1 + 0.035 * Math.abs(tilt))})`, transformOrigin: `${ox}px ${oy}px`, filter: blurF > 0.3 ? `blur(${blurF}px)` : undefined};
  // text lives in camera space: it was laid out at the segment's first zoom and follows every zoom after that
  const textCam: React.CSSProperties = {transform: `rotate(${tilt}deg) scale(${1 + (z / zb - 1) * 0.6})`, transformOrigin: `${ox}px ${oy}px`};

  const grade = 'contrast(1.03)';
  const fg = staticFile(`clips/fg/f${String(vf).padStart(4, '0')}.webp`);
  const video = <OffthreadVideo src={staticFile('clips/main_hi.mp4')} muted style={{width: 1080, height: 1920, filter: grade}} />;
  const mine = ELS.filter((e) => e.seg === si && t >= firstAt(e) && t < (e.until ?? s.off));

  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <style>{FONTS}</style>
      <AbsoluteFill style={cam}>{frame > lastFrame ? <Freeze frame={lastFrame}>{video}</Freeze> : video}</AbsoluteFill>
      <AbsoluteFill style={textCam}>{mine.filter((e) => e.back).map((e, i) => render(t, e, i, s.off))}</AbsoluteFill>
      <AbsoluteFill style={{...cam, display: mine.some((e) => e.back) ? undefined : 'none'}}>
        <Img src={fg} style={{position: 'absolute', inset: 0, width: 1080, height: 1920, filter: grade}} />
      </AbsoluteFill>
      <AbsoluteFill style={textCam}>{mine.filter((e) => !e.back).map((e, i) => render(t, e, 100 + i, s.off))}</AbsoluteFill>
      <AbsoluteFill style={{backgroundColor: '#fff', opacity: fl * 0.85}} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, transparent 60%, rgba(0,0,0,0.28) 100%)'}} />
      <EndCard t={t} />
      <Audio src={staticFile('audio/voice.wav')} />
      <Audio src={staticFile('audio/score.wav')} volume={(f) => 0.45 * interpolate(f, [0, 10, 1250, 1270], [0, 1, 1, 0], clamp)} />
    </AbsoluteFill>
  );
};
