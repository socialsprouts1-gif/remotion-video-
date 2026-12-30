import React from 'react';
import * as THREE from 'three';

type V3 = [number, number, number];

/* ---------- materials (cached by colour) ---------- */
const cache = new Map<string, THREE.Material>();
export const mat = (color: string, rough = 0.62, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => {
  const key = color + rough + JSON.stringify(extra);
  let m = cache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({color, roughness: rough, metalness: 0, ...extra});
    cache.set(key, m);
  }
  return m;
};
export const glow = (color: string, intensity = 1) => mat(color, 0.4, {emissive: new THREE.Color(color), emissiveIntensity: intensity});

/* ---------- primitives ---------- */
export const Box: React.FC<{p?: V3; s: V3; c: string; r?: V3; rough?: number; m?: THREE.Material; shadow?: boolean}> = ({p = [0, 0, 0], s, c, r = [0, 0, 0], rough, m, shadow = true}) => (
  <mesh position={p} rotation={r} material={m ?? mat(c, rough)} castShadow={shadow} receiveShadow>
    <boxGeometry args={s} />
  </mesh>
);
export const Cyl: React.FC<{p?: V3; rt: number; rb?: number; h: number; c: string; r?: V3; seg?: number; m?: THREE.Material}> = ({p = [0, 0, 0], rt, rb, h, c, r = [0, 0, 0], seg = 40, m}) => (
  <mesh position={p} rotation={r} material={m ?? mat(c)} castShadow receiveShadow>
    <cylinderGeometry args={[rt, rb ?? rt, h, seg]} />
  </mesh>
);
export const Ball: React.FC<{p?: V3; rad: number; c: string; s?: V3; m?: THREE.Material}> = ({p = [0, 0, 0], rad, c, s = [1, 1, 1], m}) => (
  <mesh position={p} scale={s} material={m ?? mat(c, 0.55)} castShadow receiveShadow>
    <sphereGeometry args={[rad, 32, 20]} />
  </mesh>
);
export const Caps: React.FC<{p?: V3; rad: number; len: number; c: string; r?: V3}> = ({p = [0, 0, 0], rad, len, c, r = [0, 0, 0]}) => (
  <mesh position={p} rotation={r} material={mat(c, 0.6)} castShadow receiveShadow>
    <capsuleGeometry args={[rad, len, 8, 20]} />
  </mesh>
);
/** rounded slab (extruded rounded rect), lying in XZ, height h */
const slabGeo = new Map<string, THREE.ExtrudeGeometry>();
export const Slab: React.FC<{p?: V3; w: number; d: number; h: number; rad: number; c: string; m?: THREE.Material; r?: V3}> = ({p = [0, 0, 0], w, d, h, rad, c, m, r = [0, 0, 0]}) => {
  const key = [w, d, h, rad].join('|');
  let g = slabGeo.get(key);
  if (!g) {
    const s = new THREE.Shape();
    const x = -w / 2, y = -d / 2;
    s.moveTo(x + rad, y);
    s.lineTo(x + w - rad, y);
    s.quadraticCurveTo(x + w, y, x + w, y + rad);
    s.lineTo(x + w, y + d - rad);
    s.quadraticCurveTo(x + w, y + d, x + w - rad, y + d);
    s.lineTo(x + rad, y + d);
    s.quadraticCurveTo(x, y + d, x, y + d - rad);
    s.lineTo(x, y + rad);
    s.quadraticCurveTo(x, y, x + rad, y);
    g = new THREE.ExtrudeGeometry(s, {depth: h, bevelEnabled: true, bevelSize: Math.min(0.04, rad * 0.3), bevelThickness: Math.min(0.04, h * 0.3), bevelSegments: 3, curveSegments: 10});
    g.rotateX(-Math.PI / 2);
    slabGeo.set(key, g);
  }
  return (
    <group position={p} rotation={r}>
      <mesh geometry={g} material={m ?? mat(c)} castShadow receiveShadow />
    </group>
  );
};

/* ---------- toy person ---------- */
export type PersonProps = {
  p: V3;
  ry?: number;
  skin?: string;
  hair?: string;
  shirt: string;
  pants?: string;
  female?: boolean;
  bun?: boolean;
  apron?: string;
  sit?: number; // seat height when sitting
  armL?: number; // raise forward (rad)
  armR?: number;
  armLz?: number; // raise sideways
  armRz?: number;
  phone?: boolean; // phone in right hand
  walk?: number; // walk phase (rad); undefined = still
  look?: number; // head yaw
  nod?: number; // head pitch
  frown?: boolean;
  scale?: number;
  t?: number; // for idle breathing
};
export const Person: React.FC<PersonProps> = ({
  p, ry = 0, skin = '#E6B089', hair = '#241914', shirt, pants = '#2E3440', female = false, bun = false, apron,
  sit, armL = 0, armR = 0, armLz = 0, armRz = 0, phone = false, walk, look = 0, nod = 0, frown = false, scale = 1, t = 0,
}) => {
  const sitting = sit !== undefined;
  const hip = sitting ? sit! : 0.62;
  const breathe = Math.sin(t * 2.2) * 0.012;
  const sw = walk !== undefined ? Math.sin(walk) * 0.55 : 0;
  const bob = walk !== undefined ? Math.abs(Math.sin(walk)) * 0.04 : 0;
  return (
    <group position={p} rotation={[0, ry, 0]} scale={scale}>
      <group position={[0, bob, 0]}>
        {/* legs */}
        {sitting ? (
          <>
            {[-0.15, 0.15].map((x) => (
              <group key={x}>
                <Caps p={[x, hip + 0.02, 0.2]} rad={0.13} len={0.26} c={pants} r={[Math.PI / 2, 0, 0]} />
                <Caps p={[x, hip / 2, 0.38]} rad={0.12} len={Math.max(0.05, hip - 0.28)} c={pants} />
                <Ball p={[x, 0.06, 0.45]} rad={0.12} s={[1, 0.6, 1.4]} c="#1d1a17" />
              </group>
            ))}
          </>
        ) : (
          <>
            {[-0.15, 0.15].map((x, i) => (
              <group key={x} position={[x, hip, 0]} rotation={[(i ? -sw : sw), 0, 0]}>
                <Caps p={[0, -0.29, 0]} rad={0.13} len={0.34} c={pants} />
                <Ball p={[0, -0.6, 0.06]} rad={0.12} s={[1, 0.6, 1.4]} c="#1d1a17" />
              </group>
            ))}
          </>
        )}
        {/* torso */}
        <group position={[0, hip + 0.3 + breathe, 0]}>
          <Caps rad={0.33} len={0.3} c={shirt} />
          {apron && <Box p={[0, -0.05, 0.25]} s={[0.46, 0.5, 0.12]} c={apron} />}
        </group>
        {/* arms */}
        {[
          {x: -0.38, a: walk !== undefined ? -sw : armL, z: -armLz, k: 'l'},
          {x: 0.38, a: walk !== undefined ? sw : armR, z: armRz, k: 'r'},
        ].map(({x, a, z, k}) => (
          <group key={k} position={[x, hip + 0.52, 0]} rotation={[-a, 0, z + (x < 0 ? 0.08 : -0.08)]}>
            <Caps p={[0, -0.22, 0]} rad={0.1} len={0.3} c={shirt} />
            <Ball p={[0, -0.47, 0]} rad={0.1} c={skin} />
            {k === 'r' && phone && (
              <group position={[0, -0.52, 0.06]} rotation={[Math.PI / 2 - 0.2, 0, 0]}>
                <Box s={[0.2, 0.36, 0.035]} c="#1b1b1f" rough={0.3} />
                <Box p={[0, 0, 0.019]} s={[0.17, 0.32, 0.004]} c="#9fe7c2" m={glow('#bff3d6', 0.9)} shadow={false} />
              </group>
            )}
          </group>
        ))}
        {/* head */}
        <group position={[0, hip + 0.98 + breathe, 0]} rotation={[nod, look, 0]}>
          <Ball rad={0.43} c={skin} />
          {/* hair cap */}
          <mesh rotation={[-0.5, 0, 0]} material={mat(hair, 0.7)} castShadow>
            <sphereGeometry args={[0.455, 32, 16, 0, Math.PI * 2, 0, 1.45]} />
          </mesh>
          {female && (
            <>
              <Caps p={[0, -0.16, -0.22]} rad={0.3} len={0.3} c={hair} />
              {bun && <Ball p={[0, 0.42, -0.2]} rad={0.17} c={hair} />}
            </>
          )}
          {/* face */}
          {[-0.14, 0.14].map((x) => (
            <Ball key={x} p={[x, 0.0, 0.395]} rad={0.05} s={[1, 1.25, 0.6]} c="#141110" />
          ))}
          <mesh position={[0, frown ? -0.19 : -0.13, 0.405]} rotation={[0, 0, frown ? 0 : Math.PI]} material={mat('#5a2a22')}>
            <torusGeometry args={[0.07, 0.016, 8, 16, Math.PI]} />
          </mesh>
          {[-0.26, 0.26].map((x) => (
            <Ball key={x} p={[x, -0.1, 0.33]} rad={0.06} s={[1, 0.7, 0.4]} c="#F29C8F" />
          ))}
        </group>
      </group>
      {/* contact shadow */}
      <mesh position={[0, 0.005, sitting ? 0.2 : 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.5, 32]} />
        <meshBasicMaterial color="#000" transparent opacity={0.12} depthWrite={false} />
      </mesh>
    </group>
  );
};

/* ---------- props ---------- */
export const Plant: React.FC<{p: V3; s?: number}> = ({p, s = 1}) => (
  <group position={p} scale={s}>
    <Cyl p={[0, 0.25, 0]} rt={0.28} rb={0.2} h={0.5} c="#D9774A" />
    <Ball p={[0, 0.75, 0]} rad={0.32} c="#3F9B5A" />
    <Ball p={[0.22, 0.95, 0.05]} rad={0.24} c="#4DB06A" />
    <Ball p={[-0.2, 1.0, -0.05]} rad={0.26} c="#358A4E" />
    <Ball p={[0.02, 1.22, 0]} rad={0.2} c="#52B871" />
  </group>
);

export const Lamp: React.FC<{p: V3; on?: number}> = ({p, on = 1}) => (
  <group position={p}>
    <Cyl p={[0, 0.9, 0]} rt={0.012} h={1.8} c="#222" />
    <mesh position={[0, 0, 0]} material={mat('#F2B42A', 0.45)} castShadow>
      <coneGeometry args={[0.38, 0.32, 32, 1, true]} />
    </mesh>
    <Ball p={[0, -0.12, 0]} rad={0.1} c="#fff" m={glow('#FFE7A8', 1.6 * on)} />
  </group>
);

export const Chair: React.FC<{p: V3; ry?: number; c?: string}> = ({p, ry = 0, c = '#F2B42A'}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box p={[0, 0.46, 0]} s={[0.62, 0.1, 0.6]} c={c} />
    <Box p={[0, 0.85, -0.27]} s={[0.62, 0.7, 0.08]} c={c} />
    {[[-0.26, -0.24], [0.26, -0.24], [-0.26, 0.24], [0.26, 0.24]].map(([x, z]) => (
      <Cyl key={`${x}${z}`} p={[x, 0.22, z]} rt={0.03} h={0.44} c="#3a3229" />
    ))}
  </group>
);

/** salon styling chair: hydraulic base, padded seat */
export const SalonChair: React.FC<{p: V3; ry?: number}> = ({p, ry = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Cyl p={[0, 0.03, 0]} rt={0.38} h={0.06} c="#2b2b2e" />
    <Cyl p={[0, 0.25, 0]} rt={0.06} h={0.4} c="#9aa0a6" />
    <Slab p={[0, 0.42, 0]} w={0.8} d={0.72} h={0.16} rad={0.18} c="#1F1F24" />
    <Slab p={[0, 0.6, -0.38]} w={0.8} d={0.16} h={0.7} rad={0.07} c="#1F1F24" r={[Math.PI / 2, 0, 0]} />
    {[-0.42, 0.42].map((x) => (
      <Box key={x} p={[x, 0.75, 0]} s={[0.1, 0.08, 0.6]} c="#1F1F24" />
    ))}
  </group>
);

export const Mirror: React.FC<{p: V3}> = ({p}) => (
  <group position={p}>
    <Slab w={1.1} d={1.6} h={0.06} rad={0.5} c="#F2B42A" r={[Math.PI / 2, 0, 0]} />
    <Slab p={[0, 0, 0.05]} w={0.94} d={1.44} h={0.03} rad={0.44} c="#cfe6ef" m={mat('#d7ecf3', 0.12, {metalness: 0.3})} r={[Math.PI / 2, 0, 0]} />
    {[-0.62, 0.62].map((x) => (
      <Ball key={x} p={[x, 0.2, 0.06]} rad={0.07} c="#fff" m={glow('#FFF3C9', 1.3)} />
    ))}
  </group>
);

export const Window: React.FC<{p: V3; w?: number; h?: number; night?: boolean; ry?: number}> = ({p, w = 1.6, h = 1.5, night = false, ry = 0}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Box s={[w, h, 0.04]} c={night ? '#1C2547' : '#BFE3F2'} m={night ? glow('#1E2A55', 0.6) : glow('#CDEBF7', 0.35)} shadow={false} />
    <Box p={[0, 0, 0.04]} s={[w + 0.14, 0.08, 0.08]} c="#FFF7EA" />
    <Box p={[0, h / 2, 0.04]} s={[w + 0.14, 0.08, 0.08]} c="#FFF7EA" />
    <Box p={[0, -h / 2, 0.04]} s={[w + 0.14, 0.08, 0.08]} c="#FFF7EA" />
    <Box p={[0, 0, 0.04]} s={[0.08, h, 0.08]} c="#FFF7EA" />
    <Box p={[-w / 2, 0, 0.04]} s={[0.08, h, 0.08]} c="#FFF7EA" />
    <Box p={[w / 2, 0, 0.04]} s={[0.08, h, 0.08]} c="#FFF7EA" />
    {night && <Ball p={[w * 0.22, h * 0.22, 0.03]} rad={0.16} c="#fff" m={glow('#FFF6D8', 1.4)} />}
    {night &&
      [0, 1, 2, 3, 4, 5].map((i) => (
        <Ball key={i} p={[-w / 2 + 0.2 + ((i * 0.37) % (w - 0.3)), -h / 2 + 0.25 + ((i * 0.53) % (h - 0.4)), 0.03]} rad={0.018} c="#fff" m={glow('#ffffff', 1.5)} />
      ))}
  </group>
);

export const Phone3D: React.FC<{p: V3; r?: V3; s?: number; screen?: string}> = ({p, r = [0, 0, 0], s = 1, screen = '#e9fff3'}) => (
  <group position={p} rotation={r} scale={s}>
    <Slab w={1} d={2.05} h={0.1} rad={0.16} c="#151518" r={[Math.PI / 2, 0, 0]} />
    <Slab p={[0, 0, 0.11]} w={0.9} d={1.94} h={0.01} rad={0.12} c={screen} m={glow(screen, 0.5)} r={[Math.PI / 2, 0, 0]} />
  </group>
);

export const Cat: React.FC<{p: V3; ry?: number; t: number}> = ({p, ry = 0, t}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <Ball p={[0, 0.22, 0]} rad={0.3} s={[1.35, 0.85, 1]} c="#E58A3A" />
    <Ball p={[0.38, 0.38 + Math.sin(t * 1.3) * 0.01, 0]} rad={0.2} c="#E58A3A" />
    {[-0.09, 0.09].map((z) => (
      <mesh key={z} position={[0.4, 0.58, z]} material={mat('#D2772C')}>
        <coneGeometry args={[0.06, 0.12, 12]} />
      </mesh>
    ))}
    <Caps p={[-0.42, 0.18, 0.1]} rad={0.05} len={0.36} c="#D2772C" r={[0.2, 0.6, 1.3 + Math.sin(t * 2) * 0.15]} />
    {[-0.07, 0.07].map((z) => (
      <Ball key={z} p={[0.56, 0.4, z]} rad={0.022} c="#1b1b1b" />
    ))}
  </group>
);
