// "Raju ki chhooti train" — 1-minute cartoon story for Neuraxine. Every scene is timed from the voice (src/vo.json).
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {AGENCY, AUDIO, BRAND, LINES, SCENES, SceneId, TOTAL_FRAMES, VIDEO, Who, cue, isTalking, mouthAt, wordAt} from './config';
import {Character, CharProps, Kind} from './chars/Character';
import {Board, Clock, Office, Rain, RainBench, Road, Station, Stall, StallBack} from './world/World';
import {ease, mix, prog, rand, range} from './lib/anim';
import {loadFonts} from './lib/fonts';
import {SfxTrack} from './SfxTrack';

const fr = (s: number) => Math.round(s * VIDEO.fps);
const SANS = 'Inter, sans-serif';
const DISPLAY = '"Inter Display", Inter, sans-serif';

type Cam = {x: number; y: number; z: number};
const Stage: React.FC<{cam: Cam; shake?: number; children: React.ReactNode; h?: number}> = ({cam, shake = 0, children, h = 1920}) => {
  const frame = useCurrentFrame();
  const sx = shake ? Math.sin(frame * 2.7) * shake : 0;
  const sy = shake ? Math.cos(frame * 3.1) * shake : 0;
  return (
    <svg width={1080} height={h} viewBox={`0 0 1080 ${h}`} style={{position: 'absolute', inset: 0}}>
      <g transform={`translate(${540 + sx} ${h / 2 + sy}) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`}>{children}</g>
    </svg>
  );
};

const camAt = (f: number, keys: [number, Cam][], e = ease.inOut): Cam => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f1, c1] = keys[i];
    const [f0, c0] = keys[i - 1];
    if (f <= f1) {
      const p = e((f - f0) / Math.max(1, f1 - f0));
      return {x: mix(p, c0.x, c1.x), y: mix(p, c0.y, c1.y), z: mix(p, c0.z, c1.z)};
    }
  }
  return keys[keys.length - 1][1];
};

/** Character with lip sync from the voice track (speaker defaults to its own kind). */
const Actor: React.FC<Omit<CharProps, 'frame' | 'mouth'> & {from: number; voice?: Who}> = ({from, voice, ...p}) => {
  const frame = useCurrentFrame();
  const abs = frame + from;
  const who = voice ?? (p.kind === 'raju' || p.kind === 'gurmeet' ? (p.kind as Who) : null);
  const m = who ? mouthAt(who, abs) : 0;
  const talking = who ? isTalking(who, abs) : false;
  return <Character {...p} frame={frame} mouth={m} bob={(p.bob ?? 0) + (talking ? Math.abs(Math.sin(frame / 5)) * 2 : 0)} />;
};

const pop = (f: number, at: number, dur = 9) => {
  const p = prog(f, at, dur, ease.out);
  return {p, s: p < 1 ? 0.6 + p * 0.4 + Math.sin(p * Math.PI) * 0.14 : 1};
};
const S = (id: SceneId) => SCENES[id];

// ───────────────────────── scenes ─────────────────────────

const StationScene: React.FC = () => {
  const f = useCurrentFrame();
  const from = S('station').from;
  const walkEnd = fr(2.3);
  const w = prog(f, fr(0.5), walkEnd - fr(0.5), ease.soft);
  const rx = mix(w, -260, 560);
  const walking = f < walkEnd;
  const phoneUp = prog(f, walkEnd + 4, 10);
  const cam = camAt(f, [
    [0, {x: 540, y: 470, z: 2.3}],
    [fr(1.9), {x: 540, y: 1060, z: 1.0}],
    [S('station').dur, {x: 560, y: 1160, z: 1.12}],
  ]);
  const nod = f > walkEnd + 20 && f < walkEnd + 44 ? Math.sin((f - walkEnd - 20) / 24 * Math.PI * 2) * 6 : 0;
  return (
    <AbsoluteFill>
      <Stage cam={cam}>
        <Station time="day" frame={f} h={2} m={45} board={<Board x={540} y={520} line1="03:00 SAPNA EXP" line2="PF 1 · ON TIME" />} />
        <Actor kind="raju" from={from} x={rx} y={1760} scale={0.95} walk={walking ? f + 1 : 0} expr={f > walkEnd ? 'smile' : 'happy'} tilt={nod} look={f > walkEnd ? -0.6 : 0.4}
          prop={phoneUp > 0 ? {hand: 'r', kind: 'phone'} : undefined} armR={phoneUp > 0 ? [mix(phoneUp, 8, 26), mix(phoneUp, 6, -120)] : [8, 6]} armL={[10, 6]} />
      </Stage>
    </AbsoluteFill>
  );
};

const AnnounceScene: React.FC = () => {
  const f = useCurrentFrame();
  const from = S('announce').from;
  const late = fr(wordAt('announce', 0, 'late') - 0.3);
  const flip = f < late ? 1 : Math.abs(Math.cos(Math.min(1, (f - late) / 8) * Math.PI));
  const flipped = f >= late + 4;
  const cam = camAt(f, [
    [0, {x: 540, y: 640, z: 1.5}],
    [late + 20, {x: 540, y: 640, z: 1.7}],
    [late + 40, {x: 540, y: 1000, z: 1.02}],
    [S('announce').dur, {x: 540, y: 1060, z: 1.08}],
  ]);
  const waves = Array.from({length: 3}).map((_, i) => ((f + i * 10) % 30) / 30);
  return (
    <AbsoluteFill>
      <Stage cam={cam}>
        <Station time="day" frame={f} h={2} m={48} board={<Board x={540} y={520} line1="03:00 SAPNA EXP" line2={flipped ? '30 MIN LATE' : 'PF 1 · ON TIME'} hot={flipped} flip={flip} />} />
        {/* loudspeaker on the pillar */}
        <g transform="translate(130 240)">
          <path d="M 0 0 L 90 -50 L 90 90 L 0 40 Z" fill="#D9D9D9" stroke="#555" strokeWidth={5} />
          <rect x={-30} y={-6} width={34} height={52} fill="#777" />
          {f < late + 20 && waves.map((t, i) => <path key={i} d={`M ${110 + t * 90} -40 Q ${140 + t * 110} 20 ${110 + t * 90} 80`} stroke="#fff" strokeWidth={8} fill="none" opacity={1 - t} strokeLinecap="round" />)}
        </g>
        <Actor kind="raju" from={from} x={540} y={1760} scale={0.95} expr={flipped ? 'happy' : 'neutral'} look={-0.2} tilt={-6}
          armL={flipped ? [40, -60] : [10, 6]} armR={flipped ? [40, -60] : [10, 6]} />
      </Stage>
    </AbsoluteFill>
  );
};

const StallScene: React.FC = () => {
  const f = useCurrentFrame();
  const from = S('stall').from;
  const flipAt = fr(1.2);
  const fp = prog(f, flipAt, fr(0.8), (x) => x);
  const cam = camAt(f, [
    [0, {x: 480, y: 1180, z: 1.0}],
    [S('stall').dur, {x: 500, y: 1160, z: 1.1}],
  ]);
  return (
    <AbsoluteFill>
      <Stage cam={cam}>
        <Station time="gold" frame={f} h={3} m={6} />
        <StallBack x={660} y={1560} />
        <Actor kind="pappu" from={from} x={660} y={1500} scale={0.78} noLegs expr="smile" look={-1} prop={{hand: 'l', kind: 'spatula'}} armL={[30 + Math.sin(f / 4) * 10, -100]} armR={[14, 8]} />
        <Stall x={660} y={1560} frame={f} />
        {/* flying samosa */}
        {fp > 0 && fp < 1 && (
          <g transform={`translate(${mix(fp, 560, 330)} ${1040 - Math.sin(fp * Math.PI) * 340}) rotate(${fp * 720})`}>
            <path d="M -36 20 L 0 -34 L 36 20 Q 0 30 -36 20 Z" fill="#E3A33C" stroke="#C47E22" strokeWidth={4} />
          </g>
        )}
        <Actor kind="raju" from={from} x={250} y={1900} scale={0.95} expr="happy" look={1} tilt={6}
          armL={[24, -110]} armR={fp >= 1 ? [30, -120] : [10, 6]} prop={fp >= 1 ? {hand: 'r', kind: 'samosa'} : undefined} />
        {/* smell swirl */}
        <path d={`M 540 1160 C 460 ${1080 + Math.sin(f / 6) * 20} 420 1120 360 1040`} stroke="#FFF3D6" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.6} />
      </Stage>
    </AbsoluteFill>
  );
};

const ClockScene: React.FC = () => {
  const f = useCurrentFrame();
  const from = S('clock').from;
  const hit = fr(wordAt('clock', 0, 'teen atthaees') - 0.05);
  const shocked = f >= hit;
  const tl = prog(f, 0, hit - 4, (x) => x);
  const minutes = Math.round(mix(tl, 8, 28));
  const cam = shocked
    ? camAt(f - hit, [[0, {x: 420, y: 1080, z: 1.4}], [6, {x: 360, y: 1020, z: 2.1}], [60, {x: 360, y: 1000, z: 2.2}]], ease.out)
    : {x: 480, y: 1170, z: 1.05};
  const rush = Array.from({length: 6});
  return (
    <AbsoluteFill>
      <Stage cam={cam} shake={shocked && f < hit + 14 ? (hit + 14 - f) * 0.8 : 0}>
        <Station time="gold" frame={f} h={3} m={minutes} />
        {/* commuters rushing past (time-lapse) */}
        {!shocked && rush.map((_, i) => {
          const x = ((f * 46 + i * 380) % 2200) - 600;
          return <rect key={i} x={x} y={1380 + (i % 3) * 30} width={90} height={300} rx={40} fill="#5A4E6E" opacity={0.35} />;
        })}
        <StallBack x={660} y={1560} />
        <Actor kind="pappu" from={from} x={660} y={1500} scale={0.78} noLegs expr={shocked ? 'shock' : 'smile'} look={-1} armL={[14, 8]} armR={[14, 8]} />
        <Stall x={660} y={1560} frame={f} />
        <Actor kind="raju" from={from} x={330} y={1900} scale={0.95} expr={shocked ? 'shock' : 'laugh'} look={shocked ? -1 : 0.5} sweat={shocked ? 1 : 0}
          prop={shocked ? undefined : {hand: 'r', kind: 'samosa'}} prop2={{hand: 'l', kind: 'phone'}}
          armR={shocked ? [60, -40] : [26 + Math.sin(f / 7) * 6, -124]} armL={[26, -118]} />
      </Stage>
      {/* station-clock card */}
      <ClockCard h={3} m={minutes} hot={shocked} at={0} />
    </AbsoluteFill>
  );
};

const ClockCard: React.FC<{h: number; m: number; hot: boolean; at: number}> = ({h, m, hot, at}) => {
  const f = useCurrentFrame();
  const p = pop(f, at);
  return (
    <div style={{position: 'absolute', right: 60, top: 470, transform: `scale(${p.s * (hot ? 1.15 : 1)})`, opacity: p.p, transformOrigin: 'right top'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, background: hot ? '#E5483C' : '#FFF6E2', padding: '16px 26px 16px 16px', borderRadius: 999, boxShadow: '0 14px 30px rgba(0,0,0,.25)'}}>
        <svg width={70} height={70} viewBox="-50 -50 100 100">
          <Clock x={0} y={0} r={38} h={h} m={m} />
        </svg>
        <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 60, color: hot ? '#fff' : '#2A1E16', letterSpacing: -1}}>
          {h}:{String(m).padStart(2, '0')}
        </div>
      </div>
    </div>
  );
};

const MissedScene: React.FC = () => {
  const f = useCurrentFrame();
  const from = S('missed').from;
  const dur = S('missed').dur;
  const runA = fr(cue('missed', 0, 'end'));
  const runB = fr(cue('missed', 1) + 1.0);
  const r = prog(f, runA, runB - runA, ease.soft);
  const rx = mix(r, 920, 380);
  const running = f > runA && f < runB;
  const train = mix(prog(f, 0, dur, (x) => x * x * 0.6 + x * 0.4), -1200, -3900);
  const stopped = f >= runB;
  const cam = camAt(f, [
    [0, {x: 700, y: 1200, z: 1.0}],
    [runB, {x: 460, y: 1200, z: 1.05}],
    [dur, {x: 420, y: 1300, z: 1.2}],
  ]);
  return (
    <AbsoluteFill>
      <Stage cam={cam}>
        <Station time="gold" frame={f} h={3} m={29} train={train} />
        <Actor kind="raju" from={from} x={rx} y={1760} scale={0.95} walk={running ? f : 0} run lean={running ? -8 : 0}
          expr={stopped ? 'sad' : 'shock'} look={-1} sweat={running ? 1 : 0}
          armL={stopped ? [4, 4] : running ? [30, -40] : [70, -30]} armR={stopped ? [4, 4] : running ? [30, -40] : [70, -30]} />
        {/* dust behind his feet */}
        {running && [0, 1, 2].map((i) => <circle key={i} cx={rx + 80 + i * 40} cy={1750 - i * 6} r={20 + i * 8} fill="#E9C9A0" opacity={0.4 - i * 0.1} />)}
      </Stage>
    </AbsoluteFill>
  );
};

/** Three agents who don't answer, each in their own little room. */
const AgentRoom: React.FC<{kind: 'ghanshyam' | 'vicky' | 'bunty'; frame: number}> = ({kind, frame}) => {
  const bg = kind === 'ghanshyam' ? '#F3D9A8' : kind === 'vicky' ? '#CFE0F5' : '#3A1E3E';
  return (
    <g>
      <rect x={-200} y={0} width={1480} height={960} fill={bg} />
      {kind === 'ghanshyam' && (
        <g>
          <rect x={-200} y={640} width={1480} height={320} fill="#D8B27A" />
          <g transform={`translate(540 90) rotate(${frame * 25})`}>
            {[0, 120, 240].map((a) => <ellipse key={a} cx={0} cy={-70} rx={26} ry={70} fill="#5E9C84" transform={`rotate(${a})`} />)}
          </g>
          <circle cx={540} cy={90} r={16} fill="#2E4F44" />
          <rect x={330} y={600} width={420} height={40} rx={10} fill="#3C7DD9" />
        </g>
      )}
      {kind === 'vicky' && (
        <g>
          <rect x={-200} y={660} width={1480} height={300} fill="#9DB7D9" />
          <rect x={150} y={640} width={780} height={30} rx={8} fill="#6B4A2B" />
          {[0, 1, 2].map((i) => <rect key={i} x={760 + i * 40} y={200 + i * 60} width={120} height={80} rx={10} fill="#fff" opacity={0.6} />)}
        </g>
      )}
      {kind === 'bunty' && (
        <g>
          {Array.from({length: 30}).map((_, i) => (
            <circle key={i} cx={(i * 47) % 1200 - 60} cy={60 + Math.sin(i) * 30} r={10} fill={['#FFD23F', '#FF6B9D', '#6BCBFF'][i % 3]} opacity={0.5 + 0.5 * Math.sin(frame / 4 + i)} />
          ))}
          <path d="M -200 60 Q 540 160 1280 60" stroke="#FFD23F" strokeWidth={4} fill="none" />
        </g>
      )}
      <Character kind={kind} frame={frame} x={540} y={kind === 'bunty' ? 1120 : 1180} scale={kind === 'bunty' ? 0.95 : 1.0} noLegs
        expr={kind === 'ghanshyam' ? 'sleep' : kind === 'vicky' ? 'neutral' : 'laugh'}
        mouth={kind === 'vicky' ? Math.abs(Math.sin(frame / 3)) * 0.7 : 0}
        tilt={kind === 'ghanshyam' ? 12 : kind === 'bunty' ? Math.sin(frame / 5) * 10 : -6}
        bob={kind === 'bunty' ? Math.abs(Math.sin(frame / 5)) * 30 : 0}
        prop={kind === 'vicky' ? {hand: 'l', kind: 'phone'} : undefined}
        prop2={kind === 'vicky' ? {hand: 'r', kind: 'phone'} : undefined}
        armL={kind === 'vicky' ? [26, -126] : kind === 'bunty' ? [120 + Math.sin(frame / 5) * 20, -40] : [6, 4]}
        armR={kind === 'vicky' ? [26, -126] : kind === 'bunty' ? [120 - Math.sin(frame / 5) * 20, -40] : [6, 4]} />
      {/* phone status bubble */}
      <g transform="translate(850 250)">
        <rect x={-130} y={-50} width={260} height={100} rx={24} fill="#fff" stroke="#1E1E1E" strokeWidth={4} />
        {kind === 'ghanshyam' && <text x={0} y={16} textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={40} fill="#E5483C">📵 ZZZ</text>}
        {kind === 'vicky' && <text x={0} y={16} textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={40} fill="#E5483C">BUSY</text>}
        {kind === 'bunty' && (
          <g>
            <rect x={-70} y={-24} width={120} height={48} rx={8} fill="none" stroke="#E5483C" strokeWidth={6} />
            <rect x={52} y={-10} width={12} height={20} rx={3} fill="#E5483C" />
            <text x={-10} y={14} textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={30} fill="#E5483C">0%</text>
          </g>
        )}
      </g>
    </g>
  );
};

const CallsScene: React.FC = () => {
  const f = useCurrentFrame();
  const from = S('calls').from;
  const t1 = fr(wordAt('calls', 0, 'ek ne'));
  const t2 = fr(wordAt('calls', 0, 'ek busy'));
  const t3 = fr(wordAt('calls', 0, 'ek switch'));
  const tGrid = fr(cue('calls', 1) - 0.15);
  const which: 'ghanshyam' | 'vicky' | 'bunty' | null = f >= tGrid ? null : f >= t3 ? 'bunty' : f >= t2 ? 'vicky' : f >= t1 ? 'ghanshyam' : null;
  const lastSwitch = f >= t3 ? t3 : f >= t2 ? t2 : t1;
  const slide = range(f, [lastSwitch, lastSwitch + 8], [1080, 0]);
  const split = prog(f, t1 - 8, 10);
  const expr = f < t2 ? 'worried' : 'sad';
  return (
    <AbsoluteFill style={{background: '#0B1330'}}>
      {/* top: Raju on the rainy platform, phone to his ear */}
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: mix(split, 1920, 960), overflow: 'hidden'}}>
        <Stage cam={{x: 540, y: 1240, z: mix(split, 1.0, 1.25)}} h={1920}>
          <RainBench frame={f} />
          <Actor kind="raju" from={from} x={420} y={1880} scale={0.95} noLegs expr={expr} look={0.6} tilt={-4} prop={{hand: 'r', kind: 'phone'}} armR={[16, -150]} armL={[8, 4]} />
          <Rain frame={f} />
        </Stage>
      </div>
      {/* bottom: whoever he is calling */}
      {which && (
        <div style={{position: 'absolute', left: 0, top: 960, width: 1080, height: 960, overflow: 'hidden', borderTop: '10px solid #FFF6E2'}}>
          <svg width={1080} height={960} viewBox="0 0 1080 960" style={{transform: `translateX(${slide}px)`}}>
            <AgentRoom kind={which} frame={f} />
          </svg>
        </div>
      )}
      {/* grid of ten missed calls */}
      {f >= tGrid && (
        <div style={{position: 'absolute', left: 40, top: 1000, width: 1000, display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 16}}>
          {Array.from({length: 10}).map((_, i) => {
            const at = tGrid + i * 3;
            const p = pop(f, at, 7);
            const x = pop(f, at + 8, 6);
            return (
              <div key={i} style={{height: 380, borderRadius: 26, background: ['#2E4A6B', '#4B3A62', '#2F5B4E', '#5B3A3A', '#3A4A5B'][i % 5], transform: `scale(${p.s})`, opacity: p.p, position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <svg width={90} height={90} viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" fill="#CFE3FF" opacity={0.6} /></svg>
                <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${1.6 - x.p * 0.6}) rotate(-12deg)`, opacity: x.p}}>
                  <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 150, color: '#FF4B3E', textShadow: '0 6px 0 rgba(0,0,0,.3)'}}>✕</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {f >= tGrid && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 1830, textAlign: 'center', fontFamily: DISPLAY, fontWeight: 900, fontSize: 52, color: '#FFF6E2', opacity: prog(f, tGrid + 30, 8)}}>
          10 calls · 0 jawab
        </div>
      )}
    </AbsoluteFill>
  );
};

const PingScene: React.FC = () => {
  const f = useCurrentFrame();
  const from = S('ping').from;
  const ting = fr(wordAt('ping', 0, 'message') - 0.1);
  const lit = f >= ting;
  const g = prog(f, ting, 6);
  const cam = lit ? camAt(f - ting, [[0, {x: 600, y: 1340, z: 1.2}], [8, {x: 700, y: 1440, z: 1.6}]], ease.out) : camAt(f, [[0, {x: 540, y: 1300, z: 1.05}], [ting, {x: 560, y: 1320, z: 1.2}]]);
  return (
    <AbsoluteFill>
      <Stage cam={cam}>
        <RainBench frame={f} glow={g} />
        <Actor kind="raju" from={from} x={430} y={1880} scale={0.95} noLegs expr={lit ? 'shock' : 'sad'} look={lit ? 1 : 0} tilt={lit ? 8 : -10} armL={[4, 4]} armR={[4, 4]} />
        {/* phone on the bench */}
        <g transform={`translate(780 1508) rotate(${lit ? Math.sin(f * 2) * 3 : 0})`}>
          <rect x={-70} y={-24} width={140} height={44} rx={12} fill="#1F2230" />
          {lit && (
            <>
              <ellipse cx={0} cy={-10} rx={200} ry={90} fill="#3DFFB0" opacity={0.25 * g} />
              <rect x={-64} y={-18} width={128} height={32} rx={8} fill="#DFFFF0" />
              <circle cx={-44} cy={-2} r={10} fill="#25D366" />
              <rect x={-26} y={-8} width={80} height={12} rx={6} fill="#1FAF6B" />
            </>
          )}
        </g>
        {lit && (
          <g transform="translate(780 1380)" opacity={pop(f, ting).p}>
            <text textAnchor="middle" fontFamily={DISPLAY} fontWeight={900} fontSize={70} fill="#DFFFF0" transform={`scale(${pop(f, ting).s})`}>TING!</text>
          </g>
        )}
        <Rain frame={f} opacity={0.35} />
      </Stage>
    </AbsoluteFill>
  );
};

/** Full-screen chat, rebuilt (no WhatsApp branding). */
const ChatScene: React.FC = () => {
  const f = useCurrentFrame();
  const from = S('chat').from;
  const b1 = fr(cue('chat', 0));
  const b2 = fr(cue('chat', 1));
  const b3 = fr(cue('chat', 2));
  const pin = fr(cue('chat', 2, 'end') - 0.2);
  const typing = (at: number) => f >= at - 12 && f < at;
  const Bubble: React.FC<{at: number; me?: boolean; children: React.ReactNode; fast?: boolean}> = ({at, me, children, fast}) => {
    const p = pop(f, at, 8);
    if (f < at) return null;
    return (
      <div style={{alignSelf: me ? 'flex-end' : 'flex-start', maxWidth: 720, transform: `scale(${p.s}) translateY(${(1 - p.p) * 30}px)`, transformOrigin: me ? 'right bottom' : 'left bottom', opacity: p.p}}>
        <div style={{background: me ? '#D9FDD3' : '#fff', borderRadius: me ? '28px 6px 28px 28px' : '6px 28px 28px 28px', padding: '22px 28px 14px', boxShadow: '0 3px 6px rgba(0,0,0,.12)', fontFamily: SANS, fontWeight: 500, fontSize: 40, lineHeight: 1.32, color: '#111'}}>
          {children}
          <div style={{textAlign: 'right', fontSize: 24, color: '#8A8A8A', marginTop: 4}}>
            6:4{me ? 6 : 5} {me && <span style={{color: '#53BDEB', fontWeight: 700}}>✓✓</span>}
          </div>
        </div>
        {fast && <div style={{marginTop: 10, display: 'inline-block', background: '#0E3B3A', color: BRAND.lime2, fontFamily: DISPLAY, fontWeight: 800, fontSize: 28, padding: '8px 18px', borderRadius: 999}}>⚡ replied in 2 sec</div>}
      </div>
    );
  };
  const enter = prog(f, 0, 12);
  return (
    <AbsoluteFill style={{background: '#0B1330'}}>
      <div style={{position: 'absolute', inset: 0, background: '#EFE7DE', transform: `scale(${mix(enter, 0.3, 1)})`, borderRadius: mix(enter, 80, 0), overflow: 'hidden'}}>
        <div style={{position: 'absolute', inset: 0, opacity: 0.35, backgroundImage: 'radial-gradient(#d8cdbf 2px, transparent 2.2px)', backgroundSize: '36px 36px'}} />
        {/* header */}
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 330, background: '#F7F7F7', borderBottom: '2px solid #E2E2E2', display: 'flex', alignItems: 'flex-end', padding: '0 44px 34px', gap: 24}}>
          <div style={{fontSize: 60, color: '#0A84C6', marginBottom: 10}}>‹</div>
          <div style={{width: 96, height: 96, borderRadius: 48, background: '#E9B949', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: DISPLAY, fontWeight: 900, fontSize: 40}}>ST</div>
          <div>
            <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 44, color: '#111'}}>{AGENCY}</div>
            <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 28, color: typing(b1) || typing(b3) ? '#1FAF6B' : '#7A7A7A'}}>{typing(b1) || typing(b3) ? 'typing…' : 'online'}</div>
          </div>
        </div>
        {/* messages */}
        <div style={{position: 'absolute', left: 44, right: 44, top: 380, display: 'flex', flexDirection: 'column', gap: 30}}>
          <Bubble at={b1} fast>Namaste! 🙏 Abhi call nahi utha paaye. Aapko kahan jaana hai?</Bubble>
          <Bubble at={b2} me>Station se gaon, abhi. Urgent hai!</Bubble>
          <Bubble at={b3} fast>Gaadi available hai 🚕 Pickup location bhej dijiye.</Bubble>
          {f >= pin && (
            <div style={{alignSelf: 'flex-end', transform: `scale(${pop(f, pin).s})`, transformOrigin: 'right bottom'}}>
              <div style={{background: '#D9FDD3', borderRadius: '28px 6px 28px 28px', padding: 14, boxShadow: '0 3px 6px rgba(0,0,0,.12)'}}>
                <div style={{width: 420, height: 200, borderRadius: 18, background: 'linear-gradient(135deg,#CFE8C6,#A9D4E8)', position: 'relative', overflow: 'hidden'}}>
                  <div style={{position: 'absolute', left: 0, right: 0, top: 96, height: 14, background: '#fff', opacity: 0.8}} />
                  <div style={{position: 'absolute', left: 190, top: 0, bottom: 0, width: 14, background: '#fff', opacity: 0.8}} />
                  <div style={{position: 'absolute', left: 170, top: 30 + Math.max(0, 1 - prog(f, pin + 4, 10)) * -60, fontSize: 80}}>📍</div>
                </div>
                <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 30, padding: '10px 8px 2px', color: '#111'}}>Live location · Sunehri Jn.</div>
              </div>
            </div>
          )}
          {(typing(b1) || typing(b3)) && (
            <div style={{alignSelf: 'flex-start', background: '#fff', borderRadius: 28, padding: '22px 30px', display: 'flex', gap: 10}}>
              {[0, 1, 2].map((i) => <div key={i} style={{width: 16, height: 16, borderRadius: 8, background: '#9A9A9A', opacity: 0.4 + 0.6 * Math.abs(Math.sin((f + i * 4) / 4))}} />)}
            </div>
          )}
        </div>
      </div>
      {/* Raju's face reacting, bottom corner */}
      <div style={{position: 'absolute', right: 40, bottom: 330, width: 300, height: 300, borderRadius: 150, overflow: 'hidden', border: '8px solid #fff', boxShadow: '0 14px 30px rgba(0,0,0,.3)', background: '#3D4F86', opacity: enter}}>
        <svg width={300} height={300} viewBox="-150 -1050 300 300">
          <Actor kind="raju" from={from} x={0} y={-60} scale={1.0} noLegs expr={f >= b3 ? 'happy' : f >= b1 ? 'smile' : 'shock'} look={-0.5} />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

const TaxiScene: React.FC = () => {
  const f = useCurrentFrame();
  const from = S('taxi').from;
  const inside = fr(cue('taxi', 1) - 0.25);
  if (f < inside) {
    const a = prog(f, 0, fr(1.4), ease.out);
    const carX = mix(a, 1700, 620);
    return (
      <AbsoluteFill>
        <Stage cam={{x: 540, y: 1300, z: 1.0}}>
          <Road frame={f} carX={carX} />
          <Actor kind="raju" from={from} x={170} y={1700} scale={0.8} expr={a > 0.8 ? 'happy' : 'smile'} look={1} armL={a > 0.8 ? [150, -30] : [8, 6]} armR={[8, 6]} />
          {/* water spray from the tyres */}
          {a > 0.5 && a < 1 && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={carX - 260 - i * 40} cy={1500 - Math.sin((a - 0.5) * 6 + i) * 60} r={8} fill="#BFD6FF" opacity={0.6} />)}
          <Rain frame={f} opacity={0.5} />
        </Stage>
        <TenMin f={f} />
      </AbsoluteFill>
    );
  }
  return <CarInterior f={f} from={from} phase="compliment" local={f - inside} />;
};

const TenMin: React.FC<{f: number}> = ({f}) => (
  <div style={{position: 'absolute', right: 60, top: 470, transform: `scale(${pop(f, 6).s})`, transformOrigin: 'right top', opacity: pop(f, 6).p}}>
    <div style={{background: '#FFF6E2', borderRadius: 999, padding: '18px 34px', fontFamily: DISPLAY, fontWeight: 900, fontSize: 56, color: '#2A1E16', boxShadow: '0 14px 30px rgba(0,0,0,.3)'}}>⏱ 10 min</div>
  </div>
);

const CarInterior: React.FC<{f: number; from: number; phase: 'compliment' | 'twist'; local: number}> = ({f, from, phase, local}) => {
  const sweep = ((f * 14) % 1800) - 400;
  const laugh = phase === 'twist';
  const confused = laugh && local > fr(1.0);
  return (
    <AbsoluteFill style={{background: '#121A30'}}>
      <Stage cam={{x: 540, y: 1100, z: 1.0}} shake={laugh ? 2 : 0}>
        {/* rear window with rain + moving street lights */}
        <rect x={-100} y={300} width={1280} height={700} rx={60} fill="#1D2A4A" />
        <ellipse cx={sweep} cy={500} rx={180} ry={120} fill="#FFD98A" opacity={0.25} />
        <ellipse cx={sweep - 900} cy={560} rx={140} ry={90} fill="#FF9A6B" opacity={0.18} />
        {Array.from({length: 20}).map((_, i) => <circle key={i} cx={rand(i) * 1080} cy={340 + rand(i * 3) * 600} r={4 + rand(i * 5) * 5} fill="#CFE3FF" opacity={0.35} />)}
        {/* seats */}
        <rect x={-100} y={1000} width={1280} height={1000} fill="#2A2F3E" />
        {/* Raju in the back seat (right), leaning forward */}
        <Actor kind="raju" from={from} x={760} y={1880} scale={1.05} noLegs lean={laugh ? 0 : -6}
          expr={confused ? 'confused' : laugh ? 'smile' : 'happy'} look={-1} tilt={confused ? 10 : 0}
          prop={laugh ? undefined : {hand: 'r', kind: 'phoneGlow'}} armR={laugh ? [8, 6] : [30, -110]} armL={[8, 6]} />
        {/* front seat back + Gurmeet driving (left) */}
        <rect x={-120} y={1240} width={620} height={760} rx={60} fill="#3A4152" />
        <Actor kind="gurmeet" from={from} x={250} y={1900} scale={1.0} noLegs expr={laugh ? 'laugh' : 'smile'} look={0.8} tilt={laugh ? Math.sin(f / 3) * 6 : 0}
          bob={laugh ? Math.abs(Math.sin(f / 3)) * 18 : 0} armL={[10, 6]} armR={[40, -70]} />
        {/* steering wheel + dashboard garland */}
        <circle cx={300} cy={1620} r={170} fill="none" stroke="#1A1D26" strokeWidth={34} />
        <path d="M -100 1800 Q 300 1740 700 1800" stroke="#F29A1E" strokeWidth={22} strokeDasharray="16 8" fill="none" />
        {confused && <text x={860} y={800} fontFamily={DISPLAY} fontWeight={900} fontSize={200} fill="#FFF6E2" opacity={pop(local, fr(1.0)).p}>?</text>}
      </Stage>
    </AbsoluteFill>
  );
};

const TwistScene: React.FC = () => {
  const f = useCurrentFrame();
  const from = S('twist').from;
  const flashA = fr(1.0);
  const flashB = fr(2.3);
  return (
    <AbsoluteFill>
      <CarInterior f={f + 200} from={from - 200} phase="twist" local={f} />
      {/* flash: the office is empty */}
      {f >= flashA && f < flashB && (
        <div style={{position: 'absolute', left: 130, top: 480, width: 820, height: 760, background: '#fff', padding: 18, transform: `rotate(-4deg) scale(${pop(f, flashA).s})`, boxShadow: '0 24px 50px rgba(0,0,0,.5)'}}>
          <svg width={784} height={640} viewBox="90 350 900 740" style={{filter: 'saturate(0.6)'}}>
            <Office frame={f} ring={false} name={AGENCY} />
          </svg>
          <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 44, textAlign: 'center', color: '#2A1E16', marginTop: 14}}>Office: khaali 🐈</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const RevealScene: React.FC = () => {
  const f = useCurrentFrame();
  const at = fr(wordAt('reveal', 0, 'neuraxine') - 0.1);
  const q = f < at;
  const lp = pop(f, at, 12);
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 45%, #14403E 0%, #081615 70%)', alignItems: 'center', justifyContent: 'center'}}>
      {Array.from({length: 40}).map((_, i) => {
        const a = rand(i) * Math.PI * 2;
        const r0 = 700 - (q ? 0 : prog(f, at - 6, 14) * 600);
        return <div key={i} style={{position: 'absolute', left: 540 + Math.cos(a + f / 60) * r0 * (0.5 + rand(i * 2)), top: 900 + Math.sin(a + f / 60) * r0 * (0.5 + rand(i * 2)), width: 10, height: 10, borderRadius: 5, background: BRAND.lime2, opacity: 0.6}} />;
      })}
      {q ? (
        <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 420, color: '#FFF6E2', transform: `scale(${pop(f, 4).s})`, opacity: pop(f, 4).p}}>?</div>
      ) : (
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${lp.s})`, opacity: lp.p}}>
          <div style={{width: 420, height: 420, borderRadius: 90, overflow: 'hidden', boxShadow: `0 0 120px rgba(183,235,31,.35)`}}>
            <Img src={staticFile(BRAND.logo)} style={{width: 420, height: 420}} />
          </div>
          <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 110, color: '#fff', marginTop: 40, letterSpacing: -2}}>
            Neura<span style={{color: BRAND.lime2}}>xine</span>
          </div>
          <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 40, color: '#CFE8E0', marginTop: 10}}>WhatsApp par 24×7 AI reply</div>
        </div>
      )}
    </AbsoluteFill>
  );
};

const CtaScene: React.FC = () => {
  const f = useCurrentFrame();
  const from = S('cta').from;
  const endAt = fr(cue('cta', 1) - 0.15);
  if (f < endAt) {
    const beats: [Kind, string, string, number][] = [
      ['vicky', 'Busy ho', '#CFE0F5', fr(wordAt('cta', 0, 'busy'))],
      ['gurmeet', 'Gaadi chala rahe ho', '#F3E3C4', fr(wordAt('cta', 0, 'gaadi'))],
      ['ghanshyam', 'So rahe ho', '#D9D2F0', fr(wordAt('cta', 0, 'so rahe'))],
    ];
    const reply = fr(wordAt('cta', 0, 'customer'));
    return (
      <AbsoluteFill style={{background: '#0B1A1A', padding: '500px 50px 0'}}>
        {beats.map(([k, label, bg, at], i) => {
          const p = pop(f, at, 9);
          const rp = pop(f, Math.max(at + 14, reply + i * 4), 8);
          return (
            <div key={k} style={{height: 360, marginBottom: 26, borderRadius: 40, background: bg, position: 'relative', overflow: 'hidden', transform: `translateX(${(1 - p.p) * (i % 2 ? 1 : -1) * 900}px)`, opacity: p.p}}>
              <svg width={380} height={360} viewBox="-300 -1100 600 570" style={{position: 'absolute', left: 0, top: 0}}>
                <Character kind={k} frame={f} x={0} y={-40} scale={1} noLegs expr={k === 'ghanshyam' ? 'sleep' : 'smile'} tilt={k === 'ghanshyam' ? 12 : 0}
                  mouth={k === 'vicky' ? Math.abs(Math.sin(f / 3)) * 0.6 : 0} prop={k === 'vicky' ? {hand: 'r', kind: 'phone'} : undefined} armR={k === 'vicky' ? [26, -126] : [8, 6]} />
              </svg>
              <div style={{position: 'absolute', left: 400, top: 60, fontFamily: DISPLAY, fontWeight: 900, fontSize: 50, color: '#1E1E1E'}}>{label}…</div>
              <div style={{position: 'absolute', left: 400, top: 150, right: 30, transform: `scale(${rp.s})`, transformOrigin: 'left center', opacity: rp.p}}>
                <div style={{background: '#D9FDD3', borderRadius: '6px 26px 26px 26px', padding: '18px 24px', fontFamily: SANS, fontWeight: 600, fontSize: 34, color: '#111', boxShadow: '0 3px 6px rgba(0,0,0,.12)'}}>
                  Customer ko jawab mil gaya ✓✓
                </div>
                <div style={{marginTop: 10, display: 'inline-block', background: '#0E3B3A', color: BRAND.lime2, fontFamily: DISPLAY, fontWeight: 800, fontSize: 26, padding: '6px 16px', borderRadius: 999}}>⚡ turant · by Neuraxine</div>
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
    );
  }
  const l = f - endAt;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(circle at 50% 40%, #14403E 0%, #081615 75%)', alignItems: 'center'}}>
      <div style={{marginTop: 440, display: 'flex', alignItems: 'center', gap: 26, opacity: pop(l, 0).p, transform: `scale(${pop(l, 0).s})`}}>
        <Img src={staticFile(BRAND.logo)} style={{width: 150, height: 150, borderRadius: 34}} />
        <div style={{fontFamily: DISPLAY, fontWeight: 900, fontSize: 96, color: '#fff', letterSpacing: -2}}>
          Neura<span style={{color: BRAND.lime2}}>xine</span>
        </div>
      </div>
      <div style={{marginTop: 60, fontFamily: DISPLAY, fontWeight: 900, fontSize: 84, lineHeight: 1.05, color: '#fff', textAlign: 'center', opacity: pop(l, 8).p, transform: `translateY(${(1 - pop(l, 8).p) * 40}px)`}}>
        Customers
        <br />
        <span style={{color: BRAND.lime2}}>miss mat karo.</span>
      </div>
      {/* Raju, happy now */}
      <svg width={1080} height={700} viewBox="-540 -1100 1080 1120" style={{marginTop: 0, opacity: pop(l, 14).p}}>
        <Actor kind="raju" from={from} x={0} y={0} scale={1.0} expr="happy" voice="vo" armR={[150, -30 + Math.sin(f / 4) * 20]} armL={[8, 6]} />
      </svg>
      <div style={{position: 'absolute', left: 80, right: 80, bottom: 300, height: 130, borderRadius: 999, background: BRAND.lime, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 20, fontFamily: DISPLAY, fontWeight: 900, fontSize: 50, color: '#0A0C05', opacity: pop(l, 22).p, transform: `scale(${pop(l, 22).s})`}}>
        Aaj hi contact karo → {BRAND.site}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 230, textAlign: 'center', fontFamily: SANS, fontWeight: 600, fontSize: 36, color: '#CFE8E0', opacity: pop(l, 28).p}}>
        {BRAND.handle}
      </div>
    </AbsoluteFill>
  );
};

// ───────────────────────── captions (railway-ticket cards) ─────────────────────────

const ACCENT = new Set(['pandrah', 'late', 'nashta', 'atthaees', 'yaar', 'nikal', 'jawab', 'whatsapp', 'kahan', 'urgent', 'location', 'fast', 'koi', 'neuraxine', 'turant', 'miss']);
const clean = (w: string) => w.toLowerCase().replace(/[^a-z]/g, '');

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / VIDEO.fps;
  const line = LINES.find((l) => t >= l.start - 0.05 && t < l.start + l.dur + 0.25);
  if (!line) return null;
  const scene = line.section as SceneId;
  if (scene === 'reveal' || scene === 'chat' || (scene === 'cta' && LINES.indexOf(line) === LINES.length - 1 && t > line.start + 0.2)) return null;
  const words = line.text.split(' ');
  const total = line.text.length;
  let acc = 0;
  const lf = frame - fr(line.start);
  const p = pop(lf, 0, 7);
  const speaker = line.who === 'raju' ? 'RAJU' : line.who === 'gurmeet' ? 'DRIVER' : line.who === 'bot' ? AGENCY.toUpperCase() : null;
  return (
    <div style={{position: 'absolute', left: 50, right: 50, top: 170, display: 'flex', justifyContent: 'center'}}>
      <div style={{position: 'relative', background: '#FFF6E2', borderRadius: 18, padding: '26px 40px 26px', maxWidth: 940, transform: `scale(${p.s}) rotate(-1deg)`, opacity: p.p, boxShadow: '0 14px 30px rgba(0,0,0,.28)', borderLeft: '14px dashed #E9D9B8'}}>
        {speaker && (
          <div style={{position: 'absolute', top: -26, left: 30, background: line.who === 'bot' ? '#1FAF6B' : '#E5483C', color: '#fff', fontFamily: DISPLAY, fontWeight: 900, fontSize: 26, padding: '6px 16px', borderRadius: 8, letterSpacing: 2}}>{speaker}</div>
        )}
        <div style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 54, lineHeight: 1.18, color: '#2A1E16', textAlign: 'center'}}>
          {words.map((w, i) => {
            const at = line.start + (acc / total) * line.dur;
            acc += w.length + 1;
            const spoken = t >= at - 0.03;
            const accent = ACCENT.has(clean(w));
            const sp = pop(frame, fr(at), 5);
            return (
              <span key={i} style={{display: 'inline-block', marginRight: 14, color: accent ? '#D7352B' : spoken ? '#2A1E16' : '#CDBFA6', transform: accent && spoken ? `scale(${sp.s}) rotate(-3deg)` : undefined, fontWeight: accent ? 900 : 800}}>
                {w}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const SCENE_COMPONENTS: Record<SceneId, React.FC> = {
  station: StationScene,
  announce: AnnounceScene,
  stall: StallScene,
  clock: ClockScene,
  missed: MissedScene,
  calls: CallsScene,
  ping: PingScene,
  chat: ChatScene,
  taxi: TaxiScene,
  twist: TwistScene,
  reveal: RevealScene,
  cta: CtaScene,
};

export const Film: React.FC = () => {
  loadFonts();
  return (
    <AbsoluteFill style={{background: '#0B1330'}}>
      {(Object.keys(SCENE_COMPONENTS) as SceneId[]).map((id) => {
        const C = SCENE_COMPONENTS[id];
        return (
          <Sequence key={id} from={SCENES[id].from} durationInFrames={SCENES[id].dur}>
            <C />
          </Sequence>
        );
      })}
      <Captions />
      <Audio src={staticFile(AUDIO.voiceover)} />
      {AUDIO.music && <Audio src={staticFile(AUDIO.music)} volume={AUDIO.musicVolume} />}
      <SfxTrack />
      <Sequence from={TOTAL_FRAMES - 1}>
        <></>
      </Sequence>
    </AbsoluteFill>
  );
};
