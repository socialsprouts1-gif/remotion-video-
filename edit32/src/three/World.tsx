import React from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Shot} from '../shots';
import {Home, Salon, SalonState} from './sets';

const Rig: React.FC<{shot: Shot}> = ({shot}) => {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const {pos, target, fov} = shot.cam;
  camera.position.set(...pos);
  camera.up.set(0, 1, 0);
  camera.lookAt(...target);
  camera.fov = fov;
  camera.near = 0.05;
  camera.far = 200;
  camera.updateProjectionMatrix();
  return null;
};

export const World: React.FC<{shot: Shot; t: number; salon: Omit<SalonState, 't'>; homeNod?: number}> = ({shot, t, salon, homeNod}) => {
  const night = shot.set === 'home' && shot.night;
  return (
    <>
      <Rig shot={shot} />
      <hemisphereLight args={[night ? '#9fb2ff' : '#fff6e6', night ? '#3a2a1a' : '#e6b87a', night ? 0.55 : 1.25]} />
      <ambientLight intensity={night ? 0.25 : 0.45} color="#fff1dc" />
      <directionalLight
        position={[6, 12, 8]}
        intensity={night ? 0.6 : 1.9}
        color={night ? '#c9d4ff' : '#fff0d6'}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-bias={-0.0004}
        shadow-radius={6}
      />
      <directionalLight position={[-8, 5, 4]} intensity={night ? 0.2 : 0.5} color="#ffd9a6" />
      {shot.set === 'salon' && <Salon s={{t, ...salon}} />}
      {shot.set === 'home' && <Home s={{t, night: !!shot.night, who: shot.who ?? 'priya', nod: homeNod}} />}
    </>
  );
};
