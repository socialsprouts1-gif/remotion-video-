import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, Easing, interpolate, staticFile} from 'remotion';
import timeline from './timeline.json';

export const FPS = 30;
export const TL = timeline;
export type Scene = (typeof timeline.scenes)[number];

export const K = {
  paper: '#07070B',
  paper2: 'rgba(255,255,255,0.035)',
  ink: '#F2F0FF',
  grey: '#7C7896',
  line: 'rgba(255,255,255,0.10)',
  orange: '#FF5A2A',
  pink: '#FF2E88',
  blue: '#7C5CFF',
  cyan: '#2EE6D6',
  dark: '#14121F',
};
export const GRAD = `linear-gradient(100deg, ${'#FF7A3D'} 0%, ${'#FF2E88'} 55%, ${'#8B5CFF'} 100%)`;
export const SANS = 'Inter, sans-serif';
export const MONO = '"Geist Mono", monospace';

let ready = false;
const P =
  typeof document === 'undefined'
    ? Promise.resolve()
    : Promise.all(
        [new FontFace('Inter', `url(${staticFile('fonts/Inter.ttf')})`, {weight: '100 900'}), new FontFace('Geist Mono', `url(${staticFile('fonts/GeistMono.ttf')})`, {weight: '100 900'})].map((f) =>
          f.load().then((ff) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(ff)),
        ),
      ).then(() => {
        ready = true;
      });
export const useFonts = () => {
  const [ok, setOk] = useState(ready);
  const [h] = useState(() => (ready ? null : delayRender('fonts')));
  useEffect(() => {
    P.then(() => {
      setOk(true);
      if (h !== null) continueRender(h);
    });
  }, [h]);
  return ok;
};

const cl = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const ease = (t: number, a: number, b: number, e = Easing.inOut(Easing.cubic)) => interpolate(t, [a, b], [0, 1], {...cl, easing: e});
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const abs = (x: number, y: number, st: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: x, top: y, ...st});
export const inOut = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
export const inC = (u: number) => u * u * u;
export const outC = (u: number) => 1 - Math.pow(1 - u, 3);
export const outBack = (u: number, s = 1.70158) => 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2);
/** scene-local loop phase 0..1, with the move taking `move` of the period and holding the rest */
export const loop = (t: number, period: number, delay = 0.25) => {
  const x = Math.max(0, t - delay) % period;
  return x / period;
};
