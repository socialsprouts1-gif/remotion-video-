import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';

/** faint dot grid behind everything */
export const DotGrid: React.FC = () => (
  <AbsoluteFill
    style={{
      backgroundImage: 'radial-gradient(rgba(242,242,240,0.07) 1.6px, transparent 1.8px)',
      backgroundSize: '44px 44px',
      backgroundPosition: '22px 22px',
    }}
  />
);

/** moving film grain on top of everything (subtle, kills the "rendered" look) */
export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  const ox = (f * 73) % 256;
  const oy = (f * 151) % 256;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: 0.055, mixBlendMode: 'screen'}}>
      <div style={{position: 'absolute', inset: -256, transform: `translate(${ox}px, ${oy}px)`, backgroundImage: `url(${staticFile('img/grain.png')})`, backgroundSize: '256px 256px'}} />
      {/* preload */}
      <Img src={staticFile('img/grain.png')} style={{width: 1, height: 1, opacity: 0}} />
    </AbsoluteFill>
  );
};
