import {Easing, interpolate, spring} from 'remotion';

export const FPS = 30;
export const sec = (s: number) => Math.round(s * FPS);

type Cfg = {damping: number; stiffness: number; mass: number};
/** snappy spring with a slight overshoot */
export const SNAP: Cfg = {damping: 12, stiffness: 190, mass: 0.75};
/** firmer, almost no overshoot */
export const FIRM: Cfg = {damping: 18, stiffness: 170, mass: 0.8};
/** bouncy pop */
export const BOUNCE: Cfg = {damping: 9, stiffness: 210, mass: 0.7};

export const sp = (f: number, at: number, config: Cfg = SNAP) => spring({frame: f - at, fps: FPS, config});

export const lin = (f: number, a: number, b: number, o0 = 0, o1 = 1, easing?: (t: number) => number) =>
  interpolate(f, [a, b], [o0, o1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing});

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

/** 0 → 1 over the last `n` frames of a scene */
export const exitT = (f: number, dur: number, n = 8) => lin(f, dur - n, dur, 0, 1, Easing.in(Easing.cubic));
