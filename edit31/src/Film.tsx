import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, FONT, FPS, prog, easeInOut, VertCtx} from './lib';
import {Logo} from './ui';
import {Hook, Meet, Campaigns, Schedule, Chatbots} from './scenes1';
import {Inbox, FollowUps, FaqShop, Analytics, Integrations, Words, EndCard} from './scenes2';
import TL from './timeline.json';

const SCENES: Record<string, React.FC<{t: number}>> = {
  hook: Hook,
  meet: Meet,
  campaigns: Campaigns,
  schedule: Schedule,
  chatbots: Chatbots,
  inbox: Inbox,
  followups: FollowUps,
  faq: FaqShop,
  analytics: Analytics,
  integrations: Integrations,
  words: Words,
  end: EndCard,
};

const Scene: React.FC<{id: string}> = ({id}) => {
  const f = useCurrentFrame();
  const S = SCENES[id];
  return <S t={f / FPS} />;
};

const fontCss = `@font-face{font-family:"InterV";src:url("${staticFile('fonts/inter-var.woff2')}") format("woff2");font-weight:100 900;font-display:block;}`;

export const Film: React.FC<{vertical?: boolean}> = ({vertical = false}) => {
  const v = vertical;
  const frame = useCurrentFrame();
  const t = frame / FPS;
  // soft green light drifting behind everything
  const gx = (v ? 700 : 1250) + Math.sin(t * 0.21) * (v ? 200 : 260);
  const gy = (v ? 900 : 470) + Math.cos(t * 0.17) * (v ? 260 : 140);
  const grid = prog(t, 15.6, 1.0, easeInOut) * (1 - prog(t, 77.6, 0.8, easeInOut));
  // the small wordmark in the corner, as in every feature shot
  const corner = (1 - prog(t, 7.9, 0.5)) + prog(t, 16.0, 0.6) * (1 - prog(t, 77.5, 0.5));
  return (
    <VertCtx.Provider value={v}>
    <AbsoluteFill style={{background: C.bg, fontFamily: FONT, color: C.ink, overflow: 'hidden'}}>
      <style>{fontCss}</style>
      <div
        style={{
          position: 'absolute',
          left: gx - 520,
          top: gy - 420,
          width: 1040,
          height: 840,
          background: 'radial-gradient(closest-side, rgba(143,209,79,0.26), rgba(143,209,79,0.08) 55%, rgba(143,209,79,0) 100%)',
          filter: 'blur(30px)',
        }}
      />
      <AbsoluteFill
        style={{
          opacity: grid * 0.6,
          backgroundImage: 'radial-gradient(#D6D9D1 1.3px, transparent 1.3px)',
          backgroundSize: '34px 34px',
        }}
      />
      {corner > 0.001 && (
        <div style={{position: 'absolute', right: v ? 72 : 96, top: v ? 96 : 72, opacity: corner}}>
          <Logo size={44} />
        </div>
      )}
      {TL.scenes.map((s) => (
        <Sequence key={s.id} from={Math.round(s.from * FPS)} durationInFrames={Math.round((s.to - s.from) * FPS)}>
          <Scene id={s.id} />
        </Sequence>
      ))}
      <Audio src={staticFile('audio/score.wav')} />
    </AbsoluteFill>
    </VertCtx.Provider>
  );
};
