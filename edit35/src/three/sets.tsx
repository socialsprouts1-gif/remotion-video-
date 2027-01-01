import React, {useMemo} from 'react';
import * as THREE from 'three';
import {Ball, Box, Cat, Chair, Cyl, Lamp, mat, Mirror, Person, Plant, SalonChair, Slab, Window, glow} from './kit';

type V3 = [number, number, number];

/** flat sign with canvas-drawn text */
export const TextPlane: React.FC<{p: V3; w: number; h: number; text: string; sub?: string; bg?: string; fg?: string; accent?: string; r?: V3}> = ({p, w, h, text, sub, bg = '#16130F', fg = '#FFF4DC', accent = '#F6B92B', r = [0, 0, 0]}) => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1024;
    c.height = Math.round((1024 * h) / w);
    const g = c.getContext('2d')!;
    g.fillStyle = bg;
    g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = fg;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    const fs = Math.min(c.height * (sub ? 0.42 : 0.55), 220);
    g.font = `800 ${fs}px InterV, Inter, sans-serif`;
    g.fillText(text, c.width / 2, c.height * (sub ? 0.42 : 0.5));
    if (sub) {
      g.fillStyle = accent;
      g.font = `700 ${fs * 0.42}px InterV, Inter, sans-serif`;
      g.fillText(sub, c.width / 2, c.height * 0.76);
    }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [w, h, text, sub, bg, fg, accent]);
  return (
    <mesh position={p} rotation={r}>
      <planeGeometry args={[w, h]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
};

const WALL = '#F7D9B8';
const WAIN = '#F2B42A';
const FLOOR = '#FFF1DA';

/** the diorama base every set stands on */
export const Base: React.FC<{w: number; d: number; floor?: string}> = ({w, d, floor = FLOOR}) => (
  <group>
    <Slab p={[0, -0.5, 0]} w={w} d={d} h={0.5} rad={0.35} c="#E9A21A" />
    <Box p={[0, 0.01, 0]} s={[w - 0.2, 0.02, d - 0.2]} c={floor} />
    {/* tile lines */}
    {Array.from({length: Math.floor(w / 1.2)}, (_, i) => (
      <Box key={'x' + i} p={[-w / 2 + 0.6 + i * 1.2, 0.025, 0]} s={[0.015, 0.004, d - 0.2]} c="#EAD9BD" shadow={false} />
    ))}
    {Array.from({length: Math.floor(d / 1.2)}, (_, i) => (
      <Box key={'z' + i} p={[0, 0.025, -d / 2 + 0.6 + i * 1.2]} s={[w - 0.2, 0.004, 0.015]} c="#EAD9BD" shadow={false} />
    ))}
  </group>
);

export type SalonState = {
  t: number;
  // receptionist
  recArmR?: number;
  recLook?: number;
  recFrown?: boolean;
  recPhone?: boolean;
  // the customer in the station chair (Priya) visible?
  priyaChair?: boolean;
  priyaDone?: number; // 0..1 haircut done glow
  // waiting customers
  waiting?: boolean;
  tabletGlow?: number;
  onPhone?: boolean; // sits on top of a giant phone (end shot)
};

/** Glow Studio salon: back wall with three mirror stations, reception desk front-right, waiting sofa left */
export const Salon: React.FC<{s: SalonState}> = ({s}) => {
  const {t} = s;
  return (
    <group>
      <Base w={10} d={8} />
      {/* walls */}
      <Box p={[0, 1.9, -3.9]} s={[10, 3.8, 0.2]} c={WALL} />
      <Box p={[0, 0.45, -3.78]} s={[10, 0.9, 0.06]} c={WAIN} />
      <Box p={[-4.9, 1.9, 0]} s={[0.2, 3.8, 8]} c="#F3CFA8" />
      <Box p={[-4.78, 0.45, 0]} s={[0.06, 0.9, 8]} c={WAIN} />
      <Window p={[-4.77, 2.2, 0.6]} ry={Math.PI / 2} w={2} h={1.5} />
      <TextPlane p={[2.3, 3.05, -3.78]} w={2.9} h={0.8} text="Glow Studio" sub="HAIR · SKIN · NAILS" />
      {/* stations */}
      {[-3.2, -1.4, 0.4].map((x, i) => (
        <group key={x}>
          <Mirror p={[x, 1.85, -3.76]} />
          <Box p={[x, 0.95, -3.45]} s={[1.3, 0.08, 0.5]} c="#FFF7EA" />
          <Box p={[x, 0.5, -3.55]} s={[1.2, 0.9, 0.3]} c="#E9C9A6" />
          <SalonChair p={[x, 0, -2.4]} ry={Math.PI} />
          {/* bottles */}
          {[0, 1, 2].map((k) => (
            <Cyl key={k} p={[x - 0.35 + k * 0.18, 1.08, -3.42]} rt={0.05} h={0.2} c={['#12B76A', '#E5484D', '#5B8DEF'][(k + i) % 3]} />
          ))}
        </group>
      ))}
      {/* stylist + client at station 2 */}
      {s.priyaChair ? (
        <>
          <Person p={[-1.4, 0, -2.45]} ry={Math.PI} sit={0.56} shirt="#F2F2F2" female t={t} />
          {/* cape */}
          <Cyl p={[-1.4, 0.98, -2.45]} rt={0.3} rb={0.55} h={0.8} c="#1F1F24" />
          <Person p={[-0.65, 0, -2.25]} ry={-Math.PI / 2 - 0.35} shirt="#12B76A" female bun armL={1.0} armR={1.2 + Math.sin(t * 5) * 0.12} t={t} />
        </>
      ) : (
        <>
          <Person p={[-1.4, 0, -2.45]} ry={Math.PI} sit={0.56} shirt="#B8D8FF" t={t} />
          <Cyl p={[-1.4, 0.98, -2.45]} rt={0.3} rb={0.55} h={0.8} c="#1F1F24" />
          <Person p={[-1.4, 0, -1.6]} ry={Math.PI} shirt="#12B76A" female bun armL={1.0} armR={1.2 + Math.sin(t * 5) * 0.12} t={t} />
        </>
      )}
      <Person p={[0.4, 0, -2.45]} ry={Math.PI} sit={0.56} shirt="#F7A6B8" female t={t + 1} />
      <Cyl p={[0.4, 0.98, -2.45]} rt={0.3} rb={0.55} h={0.8} c="#1F1F24" />
      <Person p={[0.4, 0, -1.6]} ry={Math.PI} shirt="#12B76A" armR={1.1 + Math.sin(t * 4 + 1) * 0.1} armL={0.9} t={t + 2} />

      {/* reception desk, front right */}
      <group position={[2.6, 0, 1.4]}>
        <Slab p={[0, 0, 0]} w={2.6} d={0.9} h={1.05} rad={0.3} c="#F2B42A" />
        <Slab p={[0, 1.05, -0.05]} w={2.8} d={1.05} h={0.08} rad={0.32} c="#2B2420" />
        <TextPlane p={[0, 0.6, 0.47]} w={1.6} h={0.42} text="Glow Studio" bg="#F2B42A" fg="#16130F" />
        {/* tablet */}
        <group position={[-0.6, 1.2, 0]} rotation={[-1.0, 0.35, 0]}>
          <Box s={[0.7, 0.5, 0.04]} c="#1a1a1d" rough={0.3} />
          <Box p={[0, 0, 0.022]} s={[0.64, 0.44, 0.004]} c="#e8fff2" m={glow('#DFFBEA', 0.5 + 1.2 * (s.tabletGlow ?? 0))} shadow={false} />
        </group>
        {/* bell + plant */}
        <Plant p={[1.05, 1.13, -0.1]} s={0.35} />
        {/* receptionist (stands behind the desk, faces camera) */}
        <Person p={[0.2, 0, -0.85]} shirt="#16130F" female bun armR={s.recArmR ?? 0.25} armL={0.2} phone={s.recPhone} look={s.recLook ?? 0} frown={s.recFrown} t={t} />
      </group>

      {/* waiting sofa, front left */}
      <group position={[-3.2, 0, 1.6]} rotation={[0, Math.PI / 2, 0]}>
        <Slab p={[0, 0.15, 0]} w={2.4} d={0.9} h={0.3} rad={0.2} c="#E0603F" />
        <Slab p={[0, 0.45, -0.32]} w={2.4} d={0.3} h={0.6} rad={0.12} c="#D5532F" />
        {s.waiting !== false && (
          <>
            <Person p={[-0.5, 0, -0.05]} sit={0.5} shirt="#7C5CFF" female armR={0.9} phone t={t + 3} nod={0.25} />
            <Person p={[0.55, 0, -0.05]} sit={0.5} shirt="#2E86DE" armR={0.9} phone t={t + 5} nod={0.25} />
          </>
        )}
      </group>
      <Plant p={[-4.3, 0, -3.3]} s={0.9} />
      <Plant p={[4.3, 0, -3.3]} s={0.8} />
      {[-2.3, 0.4, 3].map((x) => (
        <Lamp key={x} p={[x, 3.5, -0.6]} />
      ))}
      {s.onPhone && (
        <group>
          <Slab p={[0, -1.2, 0.6]} w={13} d={17} h={0.6} rad={1.6} c="#151518" />
          <Slab p={[0, -0.62, 0.6]} w={12.2} d={16.2} h={0.05} rad={1.3} c="#ffffff" m={mat('#FFF8EA', 0.7)} />
        </group>
      )}
    </group>
  );
};

export type HomeState = {
  t: number;
  night: boolean;
  who: 'priya' | 'owner';
  nod?: number;
};

/** a small living room: sofa against the back wall, window, floor lamp, coffee table */
export const Home: React.FC<{s: HomeState}> = ({s}) => {
  const {t, night} = s;
  return (
    <group>
      <Base w={7} d={6} floor={night ? '#E9D3B4' : '#FFF1DA'} />
      <Box p={[0, 1.8, -2.9]} s={[7, 3.6, 0.2]} c={night ? '#2E6F68' : '#3E8C83'} />
      <Box p={[-3.4, 1.8, 0]} s={[0.2, 3.6, 6]} c={night ? '#E5B784' : '#F3CFA8'} />
      <Window p={[1.6, 2.2, -2.78]} w={1.9} h={1.5} night={night} />
      {/* rug */}
      <Slab p={[0.2, 0.03, 0.6]} w={3.6} d={2.4} h={0.02} rad={1.1} c="#F2B42A" />
      {/* sofa */}
      <group position={[-0.2, 0, -1.9]}>
        <Slab p={[0, 0.15, 0]} w={3.2} d={1.0} h={0.32} rad={0.22} c="#F28C38" />
        <Slab p={[0, 0.47, -0.35]} w={3.2} d={0.32} h={0.75} rad={0.14} c="#E77B26" />
        {[-1.55, 1.55].map((x) => (
          <Slab key={x} p={[x, 0.15, 0]} w={0.3} d={1.0} h={0.62} rad={0.12} c="#E77B26" />
        ))}
        <Slab p={[-1.05, 0.48, -0.08]} w={0.6} d={0.5} h={0.25} rad={0.12} c="#FFF4DC" r={[0.3, 0, 0]} />
      </group>
      {s.who === 'priya' ? (
        <Person p={[0.15, 0, -1.68]} sit={0.5} shirt="#F7A6B8" pants="#4A5BD4" female armR={1.05} armL={0.7} phone t={t} nod={0.32 + (s.nod ?? 0)} look={-0.1} />
      ) : (
        <>
          <Person p={[0.25, 0, -1.68]} sit={0.5} shirt="#FFFFFF" pants="#30343C" armR={1.05} armL={0.6} phone t={t} nod={0.3 + (s.nod ?? 0)} />
          <Cat p={[-0.95, 0.47, -1.85]} t={t} />
        </>
      )}
      {/* coffee table */}
      <Cyl p={[0.4, 0.42, 0.55]} rt={0.75} h={0.07} c="#8B5A3C" />
      <Cyl p={[0.4, 0.2, 0.55]} rt={0.08} h={0.4} c="#6B4430" />
      <Cyl p={[0.65, 0.53, 0.5]} rt={0.09} h={0.16} c="#FFFFFF" />
      <Slab p={[0.15, 0.46, 0.65]} w={0.5} d={0.36} h={0.04} rad={0.05} c="#12B76A" />
      {/* floor lamp */}
      <group position={[-2.6, 0, -2.2]}>
        <Cyl p={[0, 0.03, 0]} rt={0.25} h={0.06} c="#222" />
        <Cyl p={[0, 0.9, 0]} rt={0.025} h={1.8} c="#222" />
        <Cyl p={[0, 1.9, 0]} rt={0.18} rb={0.32} h={0.4} c="#FFF4DC" m={glow('#FFE3A3', night ? 0.9 : 0.15)} />
      </group>
      {night && <pointLight position={[-2.6, 1.9, -1.9]} intensity={6} distance={6} decay={2} color="#FFC46B" />}
      <Plant p={[2.8, 0, -2.3]} s={0.85} />
      <Chair p={[2.4, 0, 1.2]} ry={-2.4} c="#F2B42A" />
      <Ball p={[2.4, 0.56, 1.2]} rad={0.001} c="#000" />
    </group>
  );
};
