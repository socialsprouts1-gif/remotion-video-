import {VO_TIMINGS} from '../config';
import {FPS} from '../anim';
import {SCENES, TOTAL} from '../scenes';

export type Word = {w: string; t0: number; t1: number};
export type Chunk = {words: Word[]; t0: number; t1: number};

const LEAD_IN = 5; // frames after a scene starts before its first word
const TAIL = 10; // frames before a scene ends that its last word should finish
const CTA_TAIL = 36; // leave the last ~second clear for the wordmark
const MAX_CHARS = 24;

/** absolute-frame word timings for every scene (auto-spread unless VO_TIMINGS gives exact starts) */
export const WORDS: Word[] = SCENES.flatMap((s) => {
  const words = s.vo.split(/\s+/).filter(Boolean);
  const a = s.start + LEAD_IN;
  const b = s.start + s.dur - (s.id === 'cta' ? CTA_TAIL : TAIL);
  const exact = VO_TIMINGS[s.id];
  let starts: number[];
  if (exact && exact.length === words.length) {
    starts = exact.map((t) => s.start + t * FPS);
  } else {
    const wt = words.map((w) => w.length + 2 + (/[.?!,…]$/.test(w) ? 4 : 0));
    const sum = wt.reduce((x, y) => x + y, 0);
    let c = 0;
    starts = wt.map((x) => {
      const st = a + ((b - a) * c) / sum;
      c += x;
      return st;
    });
  }
  return words.map((w, k) => ({w, t0: starts[k], t1: k + 1 < words.length ? starts[k + 1] : Math.min(b + 8, s.start + s.dur)}));
});

/** group words into short caption chunks; break on sentence punctuation or length */
export const CHUNKS: Chunk[] = (() => {
  const out: Chunk[] = [];
  let cur: Word[] = [];
  let len = 0;
  const flush = () => {
    if (cur.length) out.push({words: cur, t0: cur[0].t0, t1: cur[cur.length - 1].t1});
    cur = [];
    len = 0;
  };
  for (let k = 0; k < WORDS.length; k++) {
    const w = WORDS[k];
    const prev = cur[cur.length - 1];
    // never let a chunk span two scenes
    if (prev && w.t0 - prev.t1 > 2) flush();
    if (cur.length && len + 1 + w.w.length > MAX_CHARS) flush();
    cur.push(w);
    len += (cur.length > 1 ? 1 : 0) + w.w.length;
    if (/[.?!]$/.test(w.w) || /\.\.\.$/.test(w.w)) flush();
  }
  flush();
  return out;
})();

/** is a VO line active at frame f? (used for music ducking) */
export const voDistance = (f: number) => {
  let d = Infinity;
  for (const c of CHUNKS) {
    if (f >= c.t0 && f <= c.t1) return 0;
    d = Math.min(d, Math.abs(f - c.t0), Math.abs(f - c.t1));
  }
  return d;
};

export {TOTAL};
