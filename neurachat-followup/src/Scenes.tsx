// The scenes. Each one is a pure function of its local frame `f`, so the rewind can replay them backwards.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {AGENT, BRAND, C, FONT, LEAD, RIVAL, SCENES} from './config';
import {ease, mix, prog, rand} from './lib/anim';
import {Person} from './parts/People';
import {LivingRoom, Office} from './parts/Rooms';
import {Chat, Label, Line, Msg, Notice, PhoneFrame} from './parts/UI';

type Cam = {x: number; y: number; z: number};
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
const World: React.FC<{cam: Cam; children: React.ReactNode}> = ({cam, children}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
    <g transform={`translate(540 960) scale(${cam.z}) translate(${-cam.x} ${-cam.y})`}>{children}</g>
  </svg>
);
const Top: React.FC<{children: React.ReactNode; top?: number}> = ({children, top = 210}) => <div style={{position: 'absolute', left: 80, right: 80, top}}>{children}</div>;
const Bottom: React.FC<{children: React.ReactNode; bottom?: number}> = ({children, bottom = 230}) => <div style={{position: 'absolute', left: 80, right: 80, bottom}}>{children}</div>;

const MEERA_MSG = 'Hi, Baner wala 2BHK abhi available hai?';

// 1 ─ Hook: the unanswered message on a phone in the dark.
export const Hook: React.FC<{f: number}> = ({f}) => {
  const drift = prog(f, 0, SCENES.hook.dur, ease.soft);
  const pulse = 0.5 + 0.5 * Math.sin(f / 7);
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 62%, #2B2350 0%, ${C.ink} 62%)`}}>
      <PhoneFrame x={540} y={mix(drift, 1290, 1240)} s={mix(drift, 0.9, 0.96)} r={mix(drift, -7, -4)}>
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(170deg, #2B2650, #120F22 70%)', fontFamily: FONT.sans}}>
          <div style={{position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center', color: '#EDE9FF'}}>
            <div style={{fontSize: 24, fontWeight: 600, opacity: 0.8}}>Tuesday, 14 October</div>
            <div style={{fontSize: 140, fontWeight: 500, letterSpacing: -4, marginTop: -4}}>9:47</div>
          </div>
          <div style={{position: 'absolute', left: 18, right: 18, top: 380}}>
            <div style={{transform: 'scale(0.5)', transformOrigin: '0 0', width: 768}}>
              <Notice f={f} at={8} title={LEAD.name} body={MEERA_MSG} time="9:47 PM" dark width={768} />
            </div>
          </div>
          <div style={{position: 'absolute', left: 30, right: 30, top: 380, height: 100, borderRadius: 24, boxShadow: `0 0 ${30 + pulse * 30}px rgba(167,139,250,${0.25 + pulse * 0.25})`, opacity: prog(f, 20, 10)}} />
        </div>
      </PhoneFrame>
      <Top top={260}>
        <Line text="Yeh deal competition se nahi gayi." f={f} at={6} color="#EDE9FF" size={68} />
        <div style={{height: 22}} />
        <Line text="Ek *reply* ki wajah se gayi." f={f} at={48} color="#EDE9FF" accent={C.lilac} size={84} />
      </Top>
    </AbsoluteFill>
  );
};

// 2 ─ 9:47 PM, Meera sends her question.
export const Night: React.FC<{f: number; rewind?: boolean}> = ({f}) => {
  const cam = camAt(f, [
    [0, {x: 540, y: 1060, z: 1.0}],
    [SCENES.night.dur, {x: 560, y: 1080, z: 1.1}],
  ]);
  const sent = prog(f, 44, 12);
  return (
    <AbsoluteFill style={{background: C.night}}>
      <World cam={cam}>
        <LivingRoom f={f} layer="back" />
        <Person kind="meera" id="mn" f={f} x={540} y={1580} s={1.08} held="phone" holdSide={-1} armR={[-12, -118]} armL={[8, 4]} lookDown={1} glow={1} expr="focus" rim="#F6B864" />
        <LivingRoom f={f} layer="front" />
      </World>
      <div style={{position: 'absolute', right: 70, top: 690, opacity: sent, transform: `translateY(${(1 - sent) * 30}px)`}}>
        <div style={{maxWidth: 560, padding: '20px 26px 14px', borderRadius: '26px 8px 26px 26px', background: '#D9FDD3', fontFamily: FONT.sans, fontSize: 32, lineHeight: 1.35, color: '#17151F', boxShadow: '0 20px 50px rgba(0,0,0,0.35)'}}>
          {MEERA_MSG}
          <div style={{fontSize: 21, color: '#6F8C76', textAlign: 'right', marginTop: 6}}>
            9:47 PM <span style={{color: '#8FA095', fontWeight: 700}}>✓✓</span>
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 80, top: 150}}>
        <Label f={f} at={4} color="#B9B2D8">
          9:47 PM · Tuesday
        </Label>
      </div>
      <Top top={210}>
        <div style={{textAlign: 'left'}}>
          <Line text="Meera ready thi." f={f} at={10} color="#F3EEE6" size={76} align="left" />
          <Line text="Bas ek *jawab* chahiye tha." f={f} at={64} color="#F3EEE6" accent={C.amber} size={76} align="left" />
        </div>
      </Top>
    </AbsoluteFill>
  );
};

// 3 ─ Aarav is on another call; notifications pile up.
export const Busy: React.FC<{f: number}> = ({f}) => {
  const cam = camAt(f, [
    [0, {x: 520, y: 1080, z: 1.02}],
    [SCENES.busy.dur, {x: 500, y: 1100, z: 1.1}],
  ]);
  const notes = [
    ['Ravi (Kothrud)', 'Sir, rent kitna hai?'],
    ['Site team', 'Material kal aayega'],
    ['Priya S.', 'Brochure bhej do please'],
    [LEAD.name, MEERA_MSG],
    ['Builder group', '+14 messages'],
  ];
  const count = Math.round(mix(prog(f, 20, 70, ease.soft), 12, 37));
  const hi = prog(f, 86, 12);
  return (
    <AbsoluteFill style={{background: C.night}}>
      <World cam={cam}>
        <Office f={f} layer="back" />
        <Person kind="aarav" id="ab" f={f} x={290} y={1520} s={1.02} held="phoneEar" holdSide={1} armL={[150, 120]} armR={[8, 4]} look={0.6} expr="focus" tilt={-4} rim="#F6B864" />
        <Office f={f} layer="front" />
      </World>
      <div style={{position: 'absolute', right: 50, top: 760, width: 500, display: 'flex', flexDirection: 'column', gap: 14}}>
        {notes.map(([t, b], i) => {
          const at = 16 + i * 11;
          const p = prog(f, at, 10);
          const isLead = t === LEAD.name;
          return (
            <div key={t} style={{opacity: p * (isLead ? 1 : 1 - hi * 0.55), transform: `translateX(${(1 - p) * 60}px) scale(${isLead ? 1 + hi * 0.04 : 1})`, padding: '16px 20px', borderRadius: 22, background: 'rgba(38,36,58,0.86)', boxShadow: isLead ? `0 0 0 ${3 * hi}px ${C.lilac}, 0 16px 40px rgba(0,0,0,0.35)` : '0 16px 40px rgba(0,0,0,0.3)', fontFamily: FONT.sans}}>
              <div style={{fontSize: 22, fontWeight: 700, color: '#fff'}}>{t}</div>
              <div style={{fontSize: 21, color: '#C9C4DC', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{b}</div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', right: 50, top: 680, padding: '10px 20px', borderRadius: 999, background: C.lost, color: '#fff', fontFamily: FONT.sans, fontWeight: 800, fontSize: 28, opacity: prog(f, 14, 10)}}>{count} unread</div>
      <Top top={200}>
        <div style={{textAlign: 'left'}}>
          <Line text="Aarav doosre client ke saath busy tha." f={f} at={6} color="#F3EEE6" size={70} align="left" />
          <Line text="Unme se ek *ready-to-buy* tha." f={f} at={86} color="#F3EEE6" accent={C.lilac} size={70} align="left" />
        </div>
      </Top>
    </AbsoluteFill>
  );
};

// 4 ─ Days pass. Then someone else replies.
export const Wait: React.FC<{f: number}> = ({f}) => {
  const days = [
    [0, 'Din 1', 'Koi reply nahi.'],
    [46, 'Din 2', 'Ab bhi kuch nahi.'],
    [96, 'Din 3', ''],
  ] as const;
  const cur = [...days].reverse().find((d) => f >= d[0])!;
  const flip = prog(f, cur[0], 12);
  const rival = 104;
  const happy = f > rival + 24;
  const drop = happy ? 0 : Math.min(1, f / 90);
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 60%, #FBF7F0, ${C.paper} 60%, ${C.paper2})`}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <circle cx={540} cy={1240} r={420} fill="#E7DCCB" />
        <circle cx={540} cy={1240} r={420} fill="none" stroke="#D8CAB4" strokeWidth={2} strokeDasharray="4 14" transform={`rotate(${f * 0.6} 540 1240)`} />
        <Person kind="meera" id="mw" f={f} x={540} y={1760} s={1.05} held="phone" holdSide={-1} armR={[-12, -118]} armL={[8, 4]} lookDown={happy ? 0.6 : 1} expr={happy ? 'smile' : drop > 0.6 ? 'sad' : 'neutral'} drop={drop} glow={0.6} />
      </svg>
      <div style={{position: 'absolute', left: 0, right: 0, top: 230, textAlign: 'center', fontFamily: FONT.serif, color: C.text}}>
        <div style={{fontSize: 150, lineHeight: 1, opacity: flip, transform: `translateY(${(1 - flip) * 30}px)`, filter: `blur(${(1 - flip) * 6}px)`}}>{cur[1]}</div>
        <div style={{fontFamily: FONT.sans, fontSize: 34, color: C.muted, marginTop: 18, fontWeight: 500, opacity: flip, height: 40}}>{cur[2]}</div>
      </div>
      {/* her message, still unanswered */}
      <div style={{position: 'absolute', right: 70, top: 640, opacity: prog(f, 4, 10) * (1 - prog(f, rival - 6, 8))}}>
        <div style={{padding: '16px 22px 10px', borderRadius: '22px 6px 22px 22px', background: '#D9FDD3', fontFamily: FONT.sans, fontSize: 26, color: '#17151F', boxShadow: '0 14px 34px rgba(60,40,20,0.15)', maxWidth: 460}}>
          {MEERA_MSG}
          <div style={{fontSize: 18, color: '#6F8C76', textAlign: 'right', marginTop: 4}}>9:47 PM ✓✓</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 130, top: 560}}>
        <Notice f={f} at={rival} title={RIVAL.biz} body={`Hi ${LEAD.first}! 2BHK Baner available hai. Kal 11 baje site visit?`} time="10:02 AM" width={820} />
      </div>
      <Top top={410}>
        <Line text="*Kisi aur* ne reply kar diya." f={f} at={rival + 14} color={C.text} accent={C.lost} size={66} />
      </Top>
    </AbsoluteFill>
  );
};

// 5 ─ Aarav replies, too late.
export const Late: React.FC<{f: number}> = ({f}) => {
  const msgs: Msg[] = [
    {at: 0, from: 'them', text: MEERA_MSG, time: 'Tue 9:47 PM'},
    {at: 14, from: 'me', text: 'Hi Meera ji, sorry late reply! 2BHK abhi available hai 🙂', time: 'Fri 6:12 PM', ticks: 'read'},
    {at: 52, from: 'them', text: 'Thanks, par already finalise ho gaya 🙏', time: 'Fri 6:20 PM'},
  ];
  const fade = prog(f, 88, 24);
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 60%, #2A2740, ${C.ink} 70%)`}}>
      <div style={{position: 'absolute', inset: 0, filter: `saturate(${1 - fade * 0.8})`, opacity: 1 - fade * 0.35}}>
        <PhoneFrame x={540} y={1210} s={1.2} r={0}>
          <Chat f={f} title={LEAD.name} sub="last seen today" avatar="M" avatarBg="#FCE3D2" msgs={msgs} />
        </PhoneFrame>
      </div>
      <Top top={170}>
        <Line text="Leads khote nahi." f={f} at={62} color="#F3EEE6" size={84} />
        <div style={{height: 14}} />
        <Line text="*Bhool* jaate hain." f={f} at={80} color="#F3EEE6" accent={C.lost} size={84} />
      </Top>
    </AbsoluteFill>
  );
};

// 6 ─ Rewind to 9:47 PM.
export const Rewind: React.FC<{f: number}> = ({f}) => {
  const dur = SCENES.rewind.dur;
  const scrubEnd = 48;
  const p = Math.min(1, f / scrubEnd);
  // replay the earlier scenes backwards: late → wait → busy → night
  const seq: [React.FC<{f: number}>, number][] = [
    [Late, SCENES.late.dur],
    [Wait, SCENES.wait.dur],
    [Busy, SCENES.busy.dur],
    [Night, SCENES.night.dur],
  ];
  const seg = Math.min(3, Math.floor(p * 4));
  const local = p * 4 - seg;
  const [S, d] = seq[seg];
  const sf = Math.max(0, Math.round(d * (1 - local)) - 1);
  const clock = ['Fri 6:20 PM', 'Thu', 'Wed', 'Tue 9:47 PM'][seg];
  const card = prog(f, scrubEnd, 10);
  return (
    <AbsoluteFill style={{background: C.ink}}>
      {f < scrubEnd + 6 && (
        <AbsoluteFill style={{filter: `blur(${3 + Math.sin(f) * 1.5}px) saturate(0.6) contrast(1.1)`, transform: `translateX(${Math.sin(f * 1.3) * 10}px)`, opacity: 1 - card}}>
          <S f={sf} />
          {/* scan lines */}
          <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0 2px, transparent 2px 6px)'}} />
        </AbsoluteFill>
      )}
      {f < scrubEnd && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 860, textAlign: 'center', fontFamily: FONT.sans, color: '#fff'}}>
          <div style={{fontSize: 120, fontWeight: 800, letterSpacing: -6, opacity: 0.9}}>◀◀</div>
          <div style={{fontSize: 44, fontWeight: 700, marginTop: 6, fontVariantNumeric: 'tabular-nums'}}>{clock}</div>
        </div>
      )}
      <div style={{position: 'absolute', left: 80, right: 80, top: 780, opacity: card}}>
        <Line text="Same lead. Same raat." f={f} at={scrubEnd + 2} color="#F3EEE6" size={84} />
        <div style={{height: 18}} />
        <Line text="Bas is baar *Neura Chat* ke saath." f={f} at={scrubEnd + 14} color="#F3EEE6" accent={C.lilac} size={64} stagger={1.6} />
      </div>
      <div style={{display: 'none'}}>{dur}</div>
    </AbsoluteFill>
  );
};

// 7 ─ The same question, answered in 3 seconds by Neura Chat's AI.
export const Instant: React.FC<{f: number}> = ({f}) => {
  const msgs: Msg[] = [
    {at: 4, from: 'me', text: MEERA_MSG, time: '9:47 PM', ticks: 'read'},
    {at: 34, from: 'them', ai: true, text: 'Hi Meera ji! 🙂 Haan, 3 units bache hain. Aapka budget kya hai?', time: '9:47 PM'},
    {at: 84, from: 'me', text: 'Around 85 lakh', time: '9:48 PM', ticks: 'read'},
    {at: 106, from: 'them', ai: true, card: 'brochure'},
    {at: 130, from: 'them', ai: true, text: 'Perfect budget ✨ Site visit kab rakhein?', time: '9:48 PM', slots: ['Sat 11 AM', 'Sun 5 PM'], picked: 0, pickAt: 166},
    {at: 184, from: 'me', text: 'Sat 11 perfect 👍', time: '9:49 PM', ticks: 'read'},
  ];
  const badge = prog(f, 38, 10);
  const enter = prog(f, 0, 20, ease.out);
  return (
    <AbsoluteFill style={{background: C.night}}>
      <AbsoluteFill style={{filter: 'blur(14px) brightness(0.7)', transform: 'scale(1.08)'}}>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          <LivingRoom f={f} layer="back" />
          <Person kind="meera" id="mi" f={f} x={540} y={1580} s={1.08} held="phone" holdSide={-1} armR={[-12, -118]} armL={[8, 4]} lookDown={1} glow={1} expr={f > 40 ? 'smile' : 'focus'} />
          <LivingRoom f={f} layer="front" />
        </svg>
      </AbsoluteFill>
      <PhoneFrame x={540} y={mix(enter, 1400, 1200)} s={1.22}>
        <Chat
          f={f}
          title={AGENT.biz}
          sub="online"
          avatar="A"
          avatarBg="#E4DDFB"
          msgs={msgs}
          typingAt={[14, 34]}
          header={<Img src={staticFile(BRAND.logo)} style={{width: 44, height: 44, borderRadius: 12}} />}
        />
      </PhoneFrame>
      <div style={{position: 'absolute', left: 0, right: 0, top: 500, display: 'flex', justifyContent: 'center', opacity: badge, transform: `translateY(${(1 - badge) * 16}px)`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12, padding: '12px 22px', borderRadius: 999, background: 'rgba(124,58,237,0.92)', color: '#fff', fontFamily: FONT.sans, fontWeight: 700, fontSize: 26, boxShadow: '0 14px 34px rgba(76,29,149,0.45)'}}>
          <span style={{width: 10, height: 10, borderRadius: 10, background: '#B9F6CA'}} /> AI ne reply kiya · 3 sec
        </div>
      </div>
      <Top top={250}>
        <Line text="*3 second* mein reply." f={f} at={30} color="#F3EEE6" accent={C.lilac} size={84} out={140} />
      </Top>
      <Top top={250}>
        <Line text="Visit bhi *khud* book." f={f} at={150} color="#F3EEE6" accent={C.lilac} size={84} />
      </Top>
    </AbsoluteFill>
  );
};

// 8 ─ CRM card + automatic follow-ups.
export const FollowUp: React.FC<{f: number}> = ({f}) => {
  const cols = ['New', 'Interested', 'Visit booked'];
  const move = prog(f, 22, 26, ease.inOut);
  const colX = (i: number) => 80 + i * 316;
  const cardX = mix(move, colX(0), colX(2));
  const steps = [
    ['Din 1', 'Floor plan + video tour bheja'],
    ['Din 2', 'Site visit reminder'],
    ['Din 4', '“Koi aur sawal?” follow-up'],
  ];
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, #FBF8F3, ${C.paper})`, fontFamily: FONT.sans}}>
      <Top top={200}>
        <Line text="Follow-up *khud* hota hai." f={f} at={4} size={84} />
      </Top>
      {/* pipeline */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 470}}>
        {cols.map((c, i) => (
          <div key={c} style={{position: 'absolute', left: colX(i), top: 0, width: 292, height: 330, borderRadius: 26, background: i === 2 ? '#F1EBFF' : '#EFE9E0', border: `2px solid ${i === 2 ? '#DCCFFB' : '#E4DCCF'}`, opacity: prog(f, 2 + i * 4, 12)}}>
            <div style={{padding: '18px 20px', fontSize: 22, fontWeight: 700, color: i === 2 ? BRAND.violet : C.muted, letterSpacing: 1, textTransform: 'uppercase'}}>{c}</div>
          </div>
        ))}
        <div style={{position: 'absolute', left: cardX + 10, top: 76, width: 272, padding: '18px 18px', borderRadius: 20, background: '#fff', boxShadow: `0 ${18 + Math.sin(move * Math.PI) * 20}px 40px rgba(40,20,80,${0.12 + Math.sin(move * Math.PI) * 0.1})`, transform: `rotate(${Math.sin(move * Math.PI) * -4}deg)`, opacity: prog(f, 8, 10)}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
            <div style={{width: 48, height: 48, borderRadius: 48, background: '#FCE3D2', display: 'grid', placeItems: 'center', fontWeight: 800, color: '#8A4B1E', fontSize: 22}}>M</div>
            <div>
              <div style={{fontWeight: 800, fontSize: 23, color: C.text}}>{LEAD.name}</div>
              <div style={{fontSize: 18, color: C.muted}}>2BHK Baner · ₹85L</div>
            </div>
          </div>
          <div style={{display: 'flex', gap: 8, marginTop: 14}}>
            <span style={{padding: '6px 12px', borderRadius: 10, background: '#FDE8E3', color: C.lost, fontWeight: 800, fontSize: 17}}>HOT</span>
            <span style={{padding: '6px 12px', borderRadius: 10, background: '#EEE7FF', color: BRAND.violet, fontWeight: 700, fontSize: 17, opacity: move > 0.95 ? 1 : 0}}>Sat 11 AM</span>
          </div>
        </div>
      </div>
      {/* follow-up timeline */}
      <div style={{position: 'absolute', left: 120, right: 80, top: 930}}>
        <div style={{position: 'absolute', left: 27, top: 30, width: 4, height: mix(prog(f, 50, 80, ease.soft), 0, 560), background: `linear-gradient(${BRAND.purple}, ${C.lilac})`, borderRadius: 4}} />
        {steps.map(([d, t], i) => {
          const at = 54 + i * 24;
          const p = prog(f, at, 12);
          const done = prog(f, at + 10, 8);
          return (
            <div key={d} style={{position: 'relative', display: 'flex', alignItems: 'center', gap: 30, marginBottom: 70, opacity: p, transform: `translateX(${(1 - p) * 30}px)`}}>
              <div style={{width: 58, height: 58, borderRadius: 58, background: done > 0.5 ? BRAND.purple : '#fff', border: `3px solid ${BRAND.purple}`, display: 'grid', placeItems: 'center', color: '#fff', fontSize: 30, fontWeight: 800, transform: `scale(${1 + Math.sin(done * Math.PI) * 0.15})`}}>{done > 0.5 ? '✓' : ''}</div>
              <div style={{padding: '22px 28px', borderRadius: 22, background: '#fff', boxShadow: '0 14px 34px rgba(40,20,80,0.08)', flex: 1}}>
                <div style={{fontSize: 20, fontWeight: 700, color: BRAND.violet, letterSpacing: 2, textTransform: 'uppercase'}}>{d} · automatic</div>
                <div style={{fontSize: 30, fontWeight: 600, color: C.text, marginTop: 4}}>{t}</div>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// 9 ─ Morning: the visit is booked while Aarav had his coffee. Then the keys.
export const Morning: React.FC<{f: number}> = ({f}) => {
  const keysAt = 92;
  const cam = camAt(f, [
    [0, {x: 540, y: 1100, z: 1.0}],
    [keysAt, {x: 520, y: 1080, z: 1.08}],
  ]);
  if (f >= keysAt) return <Keys f={f - keysAt} />;
  return (
    <AbsoluteFill style={{background: C.paper}}>
      <World cam={cam}>
        <Office f={f} layer="back" day />
        <Person kind="aarav" id="am" f={f} x={460} y={1540} s={1.02} held="mug" holdSide={-1} armR={[-14, -112]} armL={[8, 4]} expr={f > 36 ? 'smile' : 'neutral'} look={f > 30 ? 1 : 0} lookDown={f > 30 ? 0.3 : 0} />
        <Office f={f} layer="front" day />
      </World>
      <div style={{position: 'absolute', left: 130, top: 640}}>
        <Notice f={f} at={26} icon="logo" title="Neura Chat · Visit booked" body={`${LEAD.name} · Sat 11:00 AM · 2BHK Baner`} time="7:58 AM" width={820} />
      </div>
      <Top top={150}>
        <Line text="Aarav so raha tha." f={f} at={2} size={76} />
        <Line text="*Neura Chat* follow-up kar raha tha." f={f} at={40} size={64} stagger={1.6} />
      </Top>
    </AbsoluteFill>
  );
};

const Keys: React.FC<{f: number}> = ({f}) => {
  const reach = prog(f, 0, 22, ease.out);
  const swing = Math.sin(f / 6) * 6 * (1 - prog(f, 10, 40));
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 50%, #FFF8EA, ${C.paper} 70%)`}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <g transform="translate(540 960) scale(1.35) translate(-540 -960)">
          {/* Meera's hand from the right: sleeve, cuff, open palm facing up */}
          <g transform={`translate(${mix(reach, 1300, 860)} 1070)`}>
            <rect x={60} y={-78} width={560} height={156} rx={72} fill="#D6A043" />
            <rect x={40} y={-74} width={40} height={148} rx={16} fill="#E9C77A" />
            <path d="M 50 -56 C 10 -70 -60 -62 -110 -40 C -140 -26 -150 20 -120 40 C -80 62 0 66 50 52 Z" fill="#D6A27E" />
            {[-46, -22, 2, 24].map((dy, i) => (
              <rect key={i} x={-232 + i * 10} y={dy - 2} width={140 - i * 8} height={26} rx={13} fill={i % 2 ? '#CF9A76' : '#D6A27E'} />
            ))}
            <rect x={-70} y={-86} width={96} height={30} rx={15} fill="#D6A27E" transform="rotate(-24 -22 -71)" />
            <path d="M -110 -10 Q -40 4 30 -6" stroke="#B6815F" strokeWidth={3} fill="none" opacity={0.6} />
          </g>
          {/* Aarav's hand from the left: navy sleeve, white cuff, fingers pinching the key ring */}
          <g transform={`translate(${mix(reach, -220, 250)} 860)`}>
            <rect x={-600} y={-80} width={560} height={160} rx={74} fill="#26344F" />
            <rect x={-70} y={-76} width={40} height={152} rx={16} fill="#F1EEE7" />
            <path d="M -40 -62 C 20 -78 110 -70 150 -40 C 176 -20 172 30 140 48 C 90 70 10 70 -40 56 Z" fill="#C98E66" />
            {[-30, -4, 22].map((dy, i) => (
              <rect key={i} x={120 - i * 6} y={dy} width={86 - i * 10} height={28} rx={14} fill={i % 2 ? '#BE845C' : '#C98E66'} />
            ))}
            <rect x={110} y={-70} width={110} height={30} rx={15} fill="#C98E66" transform="rotate(14 165 -55)" />
            {/* keys hanging from the fingertips */}
            <g transform={`translate(206 -26) rotate(${swing})`}>
              <circle cx={0} cy={44} r={36} fill="none" stroke="#B8BCC6" strokeWidth={9} />
              <path d="M -11 76 L -11 226 L 11 226 L 11 200 L 28 200 L 28 182 L 11 182 L 11 162 L 24 162 L 24 144 L 11 144 L 11 76 Z" fill="#CDD1DA" />
              <circle cx={0} cy={94} r={20} fill="#CDD1DA" />
              <circle cx={0} cy={94} r={7} fill="#9EA3AF" />
              <g transform="translate(-74 112) rotate(-6)">
                <path d="M 0 34 L 46 -8 L 92 34 L 92 104 L 0 104 Z" fill={BRAND.purple} />
                <rect x={34} y={62} width={24} height={42} rx={4} fill="#EDE7FF" />
                <circle cx={46} cy={20} r={6} fill="#EDE7FF" />
              </g>
            </g>
          </g>
        </g>
        {Array.from({length: 14}).map((_, i) => {
          const p = prog(f, 18 + i, 30);
          const a = (i / 14) * Math.PI * 2;
          return <circle key={i} cx={560 + Math.cos(a) * (60 + p * 260)} cy={980 + Math.sin(a) * (60 + p * 260)} r={6 * (1 - p)} fill={i % 2 ? BRAND.purple : C.amber} opacity={p > 0 ? 1 : 0} />;
        })}
      </svg>
      <Bottom bottom={360}>
        <Line text="Deal *closed.*" f={f} at={16} size={110} />
      </Bottom>
    </AbsoluteFill>
  );
};

// 10 ─ The line to remember.
export const Payoff: React.FC<{f: number}> = ({f}) => (
  <AbsoluteFill style={{background: C.paper, justifyContent: 'center'}}>
    <div style={{position: 'absolute', left: 60, right: 60, top: 720}}>
      <Line text="Follow-ups aapki *memory* pe nahi," f={f} at={4} size={70} stagger={2} />
      <div style={{height: 18}} />
      <Line text="*system* pe chalne chahiye." f={f} at={30} size={70} stagger={2} />
    </div>
    <div style={{position: 'absolute', left: 540 - mix(prog(f, 40, 30), 0, 160), width: mix(prog(f, 40, 30), 0, 320), top: 1100, height: 3, background: BRAND.purple}} />
  </AbsoluteFill>
);

// 11 ─ End card.
export const End: React.FC<{f: number}> = ({f}) => {
  const logo = prog(f, 0, 22, ease.out);
  const sweep = prog(f, 10, 26, ease.inOut);
  const cta = prog(f, 44, 14);
  return (
    <AbsoluteFill style={{background: `radial-gradient(circle at 50% 38%, #2A2150, ${C.ink} 65%)`, alignItems: 'center', fontFamily: FONT.sans}}>
      <div style={{position: 'absolute', top: 470, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{position: 'relative', width: 200, height: 200, borderRadius: 46, overflow: 'hidden', transform: `scale(${0.86 + logo * 0.14})`, opacity: logo, boxShadow: '0 30px 80px rgba(124,58,237,0.35)'}}>
          <Img src={staticFile(BRAND.logo)} style={{width: 200, height: 200}} />
          <div style={{position: 'absolute', top: -40, bottom: -40, width: 70, left: mix(sweep, -120, 260), background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)', transform: 'rotate(18deg)'}} />
        </div>
        <div style={{marginTop: 46, fontFamily: FONT.display, fontWeight: 800, fontSize: 120, letterSpacing: -3, color: '#fff', opacity: prog(f, 12, 16), transform: `translateY(${(1 - prog(f, 12, 16)) * 20}px)`}}>
          Neura <span style={{color: C.lilac}}>Chat</span>
        </div>
        <div style={{marginTop: 16, fontSize: 34, color: '#B9B2D8', fontWeight: 500, letterSpacing: 1, opacity: prog(f, 24, 14)}}>AI replies · Auto follow-ups · Built-in CRM</div>
        <div style={{marginTop: 110, padding: '28px 50px', borderRadius: 999, background: '#fff', color: C.ink, textAlign: 'center', opacity: cta, transform: `scale(${0.9 + cta * 0.1})`, boxShadow: `0 0 0 ${10 + Math.sin(f / 7) * 4}px rgba(196,181,253,${0.16 * cta})`}}>
          <div style={{fontSize: 46, fontWeight: 800}}>
            Comment <span style={{color: BRAND.violet}}>“{BRAND.keyword}”</span>
          </div>
          <div style={{fontSize: 26, color: C.muted, marginTop: 4, fontWeight: 500}}>Link DM mein milega</div>
        </div>
      </div>
      <div style={{display: 'none'}}>{rand(0)}</div>
    </AbsoluteFill>
  );
};
