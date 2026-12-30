import * as THREE from 'three';
import {E, ease, H, lerp, pt, S, sceneAt, W} from './lib';

type V3 = [number, number, number];
export type Cam = {pos: V3; target: V3; fov: number};
export type Shot = {set: 'salon' | 'home' | 'none'; cam: Cam; night?: boolean; who?: 'priya' | 'owner'; blur?: number};

const L3 = (a: V3, b: V3, p: number): V3 => [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)];
const LC = (a: Cam, b: Cam, p: number): Cam => ({pos: L3(a.pos, b.pos, p), target: L3(a.target, b.target, p), fov: lerp(a.fov, b.fov, p)});

/** slow drift so no shot is ever frozen */
const drift = (c: Cam, t: number, amt = 0.25): Cam => ({...c, pos: [c.pos[0] + Math.sin(t * 0.35) * amt, c.pos[1] + Math.sin(t * 0.27) * amt * 0.4, c.pos[2]]});

const SAL_WIDE: Cam = {pos: [14, 13.5, 19], target: [0, 0.2, -0.2], fov: 34};
const REC_CLOSE: Cam = {pos: [4.4, 3.0, 7.6], target: [2.8, 1.45, 0.5], fov: 32};
const HOME_MID: Cam = {pos: [4.2, 4.4, 9.5], target: [0, 0.8, -1.0], fov: 34};
const HOME_CLOSE: Cam = {pos: [1.8, 2.6, 4.4], target: [0.15, 1.1, -1.5], fov: 34};

export const shotAt = (t: number): Shot => {
  const i = sceneAt(t);
  const u = t - S(i);
  const D = E(i) - S(i);
  switch (i) {
    case 0: {
      // close on a swamped receptionist, then pull back to the whole salon
      const p = pt(u, 1.2, D * 0.62, ease.inOut);
      return {set: 'salon', cam: drift(LC(REC_CLOSE, SAL_WIDE, p), t, 0.15)};
    }
    case 1:
      return {set: 'home', night: true, who: 'priya', cam: drift(LC(HOME_MID, HOME_CLOSE, pt(u, 0, D, ease.inOut)), t, 0.1)};
    case 2:
    case 3:
      return {set: 'home', night: true, who: 'priya', cam: drift(HOME_CLOSE, t, 0.08), blur: 14};
    case 4: {
      const a: Cam = {pos: [6.5, 4.8, 7.5], target: [2.2, 1.0, 1.0], fov: 32};
      const b: Cam = {pos: [3.6, 2.9, 3.6], target: [2.0, 1.15, 1.35], fov: 30};
      return {set: 'salon', cam: LC(a, b, pt(u, 0, D * 0.7, ease.inOut))};
    }
    case 5:
      return {set: 'home', night: false, who: 'priya', cam: drift(LC(HOME_MID, HOME_CLOSE, pt(u, 0, D, ease.soft)), t, 0.1), blur: u > 0.9 ? 10 * pt(u, 0.9, 1.5) : 0};
    case 6: {
      const a: Cam = {pos: [-1.5, 3.2, 6.8], target: [2.6, 1.3, 0.6], fov: 30};
      const b: Cam = {pos: [0.8, 2.6, 4.6], target: [2.8, 1.5, 0.6], fov: 28};
      return {set: 'salon', cam: LC(a, b, pt(u, 0, D, ease.inOut)), blur: 6};
    }
    case 7: {
      const a: Cam = {pos: [3.8, 6.4, 3.4], target: [-1.3, 0.7, -2.3], fov: 34};
      const b: Cam = {pos: [3.0, 5.6, 2.4], target: [-1.3, 0.8, -2.4], fov: 32};
      return {set: 'salon', cam: LC(a, b, pt(u, 0, D, ease.inOut))};
    }
    case 8:
      return {set: 'none', cam: SAL_WIDE};
    case 9: {
      // owner at home at night, then the whole salon sitting on a phone
      const k = pt(u, D * 0.5, D * 0.5 + 0.01, ease.inOut);
      if (k < 1) return {set: 'home', night: true, who: 'owner', cam: drift(LC(HOME_MID, HOME_CLOSE, pt(u, 0, D * 0.5, ease.soft)), t, 0.1)};
      const a: Cam = {pos: [12, 14, 17], target: [0, 0, 0.3], fov: 36};
      const b: Cam = {pos: [15, 22, 24], target: [0, -0.6, 0.6], fov: 36};
      return {set: 'salon', cam: LC(a, b, pt(u, D * 0.5, D, ease.out))};
    }
    default:
      return {set: 'none', cam: SAL_WIDE};
  }
};

/** project a world point through a shot's camera to frame pixels */
const _cam = new THREE.PerspectiveCamera(30, W / H, 0.05, 200);
const _v = new THREE.Vector3();
export const project = (cam: Cam, p: V3) => {
  _cam.fov = cam.fov;
  _cam.aspect = W / H;
  _cam.position.set(...cam.pos);
  _cam.up.set(0, 1, 0);
  _cam.lookAt(...cam.target);
  _cam.updateProjectionMatrix();
  _cam.updateMatrixWorld();
  _v.set(...p).project(_cam);
  return {x: ((_v.x + 1) / 2) * W, y: ((1 - _v.y) / 2) * H};
};
