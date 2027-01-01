import * as THREE from 'three';
import {E, ease, H, lerp, pt, S, sceneAt, W} from './lib';
import {SHOPS} from './three/town';

type V3 = [number, number, number];
export type Cam = {pos: V3; target: V3; fov: number};
export type Shot = {set: 'town' | 'home' | 'none'; cam: Cam; night?: boolean; who?: 'priya' | 'owner'; blur?: number};

const L3 = (a: V3, b: V3, p: number): V3 => [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)];
const LC = (a: Cam, b: Cam, p: number): Cam => ({pos: L3(a.pos, b.pos, p), target: L3(a.target, b.target, p), fov: lerp(a.fov, b.fov, p)});
const drift = (c: Cam, t: number, amt = 0.25): Cam => ({...c, pos: [c.pos[0] + Math.sin(t * 0.35) * amt, c.pos[1] + Math.sin(t * 0.27) * amt * 0.4, c.pos[2]]});

const TOWN_WIDE: Cam = {pos: [17, 29, 33], target: [-0.5, -0.8, 0.8], fov: 36};
const TOWN_HIGH: Cam = {pos: [14.5, 24, 27], target: [-0.6, -0.4, 0.5], fov: 36};
const HOME_MID: Cam = {pos: [4.2, 4.4, 9.5], target: [0, 0.8, -1.0], fov: 34};
const HOME_CLOSE: Cam = {pos: [1.8, 2.6, 4.4], target: [0.15, 1.1, -1.5], fov: 34};

/** camera looking into shop k from the front-right */
const shopCam = (k: number, near: boolean): Cam => {
  const [x, , z] = SHOPS[k].at;
  return near
    ? {pos: [x + 3.0, 3.6, z + 5.0], target: [x - 0.1, 1.0, z - 0.2], fov: 32}
    : {pos: [x + 5.2, 6.2, z + 8.6], target: [x, 0.9, z], fov: 32};
};
const SHOP_OF: Record<number, number> = {1: 6, 2: 7, 3: 4};

export const shotAt = (t: number): Shot => {
  const i = sceneAt(t);
  const u = t - S(i);
  const D = E(i) - S(i);
  if (i === 0) return {set: 'town', cam: drift(LC(TOWN_HIGH, TOWN_WIDE, pt(u, 0, D, ease.inOut)), t, 0.2)};
  if (SHOP_OF[i] !== undefined) {
    const k = SHOP_OF[i];
    return {set: 'town', cam: LC(shopCam(k, false), shopCam(k, true), pt(u, 0, D * 0.8, ease.inOut)), blur: pt(u, 1.3, 1.9) * 8};
  }
  if (i === 4) {
    // fly along the back half of the town: coaching, gym, travel, café
    const a: Cam = {pos: [9, 9, 4], target: [0, 0.5, -3.5], fov: 34};
    const b: Cam = {pos: [9, 9, -2], target: [0, 0.5, -8.5], fov: 34};
    return {set: 'town', cam: LC(a, b, pt(u, 0, D, ease.inOut)), blur: 3};
  }
  if (i === 5) return {set: 'town', cam: drift(TOWN_HIGH, t, 0.3), blur: 10};
  if (i === 8) {
    const flip = D * 0.5;
    if (u < flip) return {set: 'home', night: true, who: 'owner', cam: drift(LC(HOME_MID, HOME_CLOSE, pt(u, 0, flip, ease.soft)), t, 0.1)};
    return {set: 'town', cam: LC({pos: [17, 27, 31], target: [0, -0.6, 0.6], fov: 36}, {pos: [21, 36, 40], target: [0, -1.2, 0.8], fov: 36}, pt(u, flip, D, ease.out))};
  }
  return {set: 'none', cam: TOWN_WIDE};
};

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
