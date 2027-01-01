import React from 'react';
import {Ball, Box, Chair, Cyl, Lamp, mat, Mirror, Person, Plant, SalonChair, Slab, glow} from './kit';
import {TextPlane} from './sets';

type V3 = [number, number, number];
export type Kind = 'boutique' | 'cafe' | 'clinic' | 'salon' | 'coaching';

export const SHOPS: {kind: Kind; at: V3; name: string; sub: string; wall: string; wain: string; owner: string}[] = [
  {kind: 'cafe', at: [-2.6, 0, -5], name: 'Chai Adda', sub: 'CAFÉ · SNACKS', wall: '#F7D9B8', wain: '#E0603F', owner: '#FFFFFF'},
  {kind: 'clinic', at: [2.6, 0, -5], name: 'Care Clinic', sub: 'DR. MEHTA', wall: '#D9F2E6', wain: '#12B76A', owner: '#FFFFFF'},
  {kind: 'boutique', at: [-2.6, 0, 0], name: 'Riwaaz', sub: 'KURTI · SAREE', wall: '#FAD4DD', wain: '#D6457A', owner: '#7C5CFF'},
  {kind: 'salon', at: [2.6, 0, 0], name: 'Glow Studio', sub: 'HAIR · SKIN', wall: '#F3CFA8', wain: '#F2B42A', owner: '#16130F'},
  {kind: 'coaching', at: [-2.6, 0, 5], name: 'Bright Minds', sub: 'COACHING', wall: '#D8E6FF', wain: '#2E86DE', owner: '#2E3440'},
];
/** the owner's head, in world space (for bubbles) */
export const ownerHead = (i: number): V3 => {
  const s = SHOPS[i].at;
  return [s[0] + 0.9, 2.1, s[2] - 0.3];
};

const Rack: React.FC<{p: V3}> = ({p}) => (
  <group position={p}>
    {[-0.8, 0.8].map((x) => (
      <Cyl key={x} p={[x, 0.75, 0]} rt={0.03} h={1.5} c="#3a3229" />
    ))}
    <Cyl p={[0, 1.5, 0]} rt={0.03} h={1.7} c="#3a3229" r={[0, 0, Math.PI / 2]} />
    {['#F2B42A', '#12B76A', '#E0603F', '#7C5CFF', '#2E86DE', '#F7A6B8'].map((c, i) => (
      <Slab key={c} p={[-0.65 + i * 0.26, 0.75, 0]} w={0.2} d={0.5} h={0.7} rad={0.06} c={c} r={[Math.PI / 2, 0, 0]} />
    ))}
  </group>
);

const Shop: React.FC<{i: number; t: number; busy: boolean; happy: boolean}> = ({i, t, busy, happy}) => {
  const s = SHOPS[i];
  const k = s.kind;
  return (
    <group position={s.at}>
      {/* floor + walls */}
      <Slab p={[0, -0.02, 0]} w={4.4} d={4.4} h={0.14} rad={0.25} c="#FFF1DA" />
      <Box p={[0, 1.25, -2.05]} s={[4.4, 2.5, 0.16]} c={s.wall} />
      <Box p={[0, 0.35, -1.95]} s={[4.4, 0.7, 0.05]} c={s.wain} />
      <Box p={[-2.15, 1.25, 0]} s={[0.16, 2.5, 4.4]} c={s.wall} />
      <Box p={[-2.08, 0.35, 0]} s={[0.05, 0.7, 4.4]} c={s.wain} />
      {/* awning sign */}
      <Box p={[0, 2.75, -1.95]} s={[4.5, 0.55, 0.3]} c={s.wain} />
      <TextPlane p={[0.2, 2.75, -1.79]} w={2.8} h={0.46} text={s.name} sub={s.sub} bg={s.wain} fg="#FFFFFF" accent="#FFF4DC" />
      {/* counter + owner */}
      <Slab p={[0.9, 0, 0.75]} w={1.7} d={0.6} h={0.95} rad={0.18} c="#2B2420" />
      <Slab p={[0.9, 0.95, 0.75]} w={1.85} d={0.72} h={0.06} rad={0.2} c={s.wain} />
      <Person p={[0.9, 0, 0.05]} shirt={s.owner} apron={k === 'cafe' ? '#E0603F' : undefined} female={k === 'boutique' || k === 'salon'} bun={k === 'salon'}
        armR={busy ? 1.0 + Math.sin(t * 8 + i) * 0.15 : 0.3} armL={0.2} phone={busy} frown={busy && !happy} look={busy && !happy ? Math.sin(t * 3 + i * 2) * 0.5 : 0} t={t + i} />
      {/* kind props */}
      {k === 'boutique' && (
        <>
          <Rack p={[-0.9, 0, -1.45]} />
          <Person p={[-1.35, 0, 0.6]} shirt="#F2B42A" female t={t} />
          <Person p={[0.9, 0, 1.55]} ry={Math.PI} shirt="#12B76A" female armR={0.9} phone t={t + 2} />
          {[0, 1, 2].map((n) => (
            <Box key={n} p={[0.45, 1.03 + n * 0.08, 0.75]} s={[0.45, 0.08, 0.35]} c={['#D6457A', '#F2B42A', '#2E86DE'][n]} />
          ))}
        </>
      )}
      {k === 'cafe' && (
        <>
          {[[-1.1, -0.9], [-0.9, 1.0]].map(([x, z], n) => (
            <group key={n}>
              <Cyl p={[x, 0.72, z]} rt={0.45} h={0.06} c="#FFFFFF" />
              <Cyl p={[x, 0.36, z]} rt={0.05} h={0.72} c="#3a3229" />
              <Chair p={[x - 0.7, 0, z]} ry={Math.PI / 2} c="#F2B42A" />
              <Person p={[x - 0.7, 0, z]} ry={Math.PI / 2} sit={0.5} shirt={n ? '#2E86DE' : '#7C5CFF'} female={!!n} armR={0.8} phone={!n} t={t + n} />
              <Cyl p={[x + 0.1, 0.82, z]} rt={0.07} h={0.14} c="#FFFFFF" />
            </group>
          ))}
          <Box p={[1.35, 1.2, 0.7]} s={[0.4, 0.45, 0.35]} c="#9aa0a6" />
          <Lamp p={[-1, 2.1, 0]} />
        </>
      )}
      {k === 'clinic' && (
        <>
          <Box p={[-1.2, 0.42, -1.2]} s={[1.0, 0.18, 1.7]} c="#FFFFFF" />
          <Box p={[-1.2, 0.2, -1.2]} s={[0.9, 0.4, 1.5]} c="#9CC9B5" />
          <Slab p={[-1.2, 0.51, -1.75]} w={0.7} d={0.35} h={0.12} rad={0.1} c="#D9F2E6" />
          <Box p={[-2.05, 1.7, -0.3]} s={[0.04, 0.5, 0.16]} c="#12B76A" r={[0, 0, 0]} />
          <Box p={[-2.05, 1.7, -0.3]} s={[0.04, 0.16, 0.5]} c="#12B76A" />
          <Chair p={[-1.1, 0, 1.2]} ry={Math.PI / 2} c="#12B76A" />
          <Person p={[-1.1, 0, 1.2]} ry={Math.PI / 2} sit={0.5} shirt="#F2B42A" armR={0.8} phone t={t + 4} />
          <Plant p={[1.8, 0, -1.6]} s={0.6} />
        </>
      )}
      {k === 'salon' && (
        <>
          <Mirror p={[-0.9, 1.5, -1.95]} />
          <SalonChair p={[-0.9, 0, -0.9]} ry={Math.PI} />
          <Person p={[-0.9, 0, -0.95]} ry={Math.PI} sit={0.56} shirt="#F7A6B8" female t={t} />
          <Cyl p={[-0.9, 0.98, -0.95]} rt={0.3} rb={0.55} h={0.8} c="#1F1F24" />
          <Person p={[-0.2, 0, -0.75]} ry={-Math.PI / 2 - 0.35} shirt="#12B76A" female bun armL={1.0} armR={1.2 + Math.sin(t * 5) * 0.12} t={t + 1} />
        </>
      )}
      {k === 'coaching' && (
        <>
          <TextPlane p={[-0.7, 1.55, -1.95]} w={1.9} h={0.95} text="Batch 2027" sub="Admissions open" bg="#FFFFFF" fg="#16130F" accent="#2E86DE" />
          {[-1.4, -0.3].map((x, n) => (
            <group key={x}>
              <Box p={[x, 0.6, 0.2]} s={[0.8, 0.06, 0.5]} c="#C99A6B" />
              <Cyl p={[x, 0.3, 0.2]} rt={0.04} h={0.6} c="#3a3229" />
              <Chair p={[x, 0, 0.85]} ry={Math.PI} c="#2E86DE" />
              <Person p={[x, 0, 0.85]} ry={Math.PI} sit={0.5} shirt={n ? '#F2B42A' : '#E0603F'} female={!!n} t={t + n * 2} armL={0.6} armR={0.6} />
            </group>
          ))}
        </>
      )}
    </group>
  );
};

const Park: React.FC<{t: number}> = ({t}) => (
  <group position={[2.6, 0, 5]}>
    <Slab p={[0, -0.02, 0]} w={4.4} d={4.4} h={0.14} rad={0.25} c="#7DC98F" />
    <Plant p={[-1.2, 0, -1.2]} s={1.6} />
    <Plant p={[1.3, 0, 1.2]} s={1.2} />
    <Box p={[0.6, 0.35, -1.0]} s={[1.4, 0.08, 0.45]} c="#C99A6B" />
    <Box p={[0.6, 0.6, -1.2]} s={[1.4, 0.4, 0.06]} c="#C99A6B" />
    <Person p={[0.4, 0, -0.95]} sit={0.38} shirt="#F7A6B8" female armR={0.9} phone t={t + 7} />
    <Cyl p={[-1.4, 1.1, 1.3]} rt={0.04} h={2.2} c="#2b2b2e" />
    <Ball p={[-1.4, 2.25, 1.3]} rad={0.16} c="#fff" m={glow('#FFF3C9', 1.2)} />
  </group>
);

export const Town: React.FC<{t: number; busy: boolean; happy: boolean; onPhone?: boolean}> = ({t, busy, happy, onPhone}) => (
  <group>
    {/* block: road slab + crossing stripes */}
    <Slab p={[0, -0.55, 0]} w={11.6} d={16.4} h={0.5} rad={0.6} c="#E9A21A" />
    <Box p={[0, -0.06, 0]} s={[11.2, 0.04, 16]} c="#5B5B63" />
    {[-2.5, 2.5].map((z) => [-4, -2, 0, 2, 4].map((x) => <Box key={`${z}${x}`} p={[x, -0.03, z]} s={[1.0, 0.02, 0.16]} c="#F4F1EA" shadow={false} />))}
    <Box p={[0, -0.03, 0]} s={[0.16, 0.02, 15]} c="#F4F1EA" shadow={false} />
    {SHOPS.map((_, i) => (
      <Shop key={i} i={i} t={t} busy={busy} happy={happy} />
    ))}
    <Park t={t} />
    {onPhone && (
      <group>
        <Slab p={[0, -1.25, 0]} w={14.5} d={19.5} h={0.6} rad={1.8} c="#151518" />
        <Slab p={[0, -0.67, 0]} w={13.7} d={18.7} h={0.05} rad={1.5} c="#ffffff" m={mat('#FFF8EA', 0.7)} />
      </group>
    )}
  </group>
);
