// IMG_4920 → 16:9 YouTube video, "Muse, my AI employee" (5m15s). Every spoken beat has a motion graphic.
// The talking head is a Robust-Video-Matting cutout, framed so the laptop line stays below the frame
// (only the clean matte edge is ever on screen). Layouts per scene: L / R (person left/right, graphics on
// the other side), C (person centre, graphics around), G (graphics only, person slides out).
import React from 'react';
import {AbsoluteFill, Audio, interpolate, OffthreadVideo, staticFile, useCurrentFrame, Easing} from 'remotion';
import * as V2 from './scenes2';
import {BG, Bar, Bubble, CLAY, CLAY2, Card, Dots, FPS, H, Head, In, INK, Icon, Kicker, MUTED, MuseMark, PAPER, Pill, Row, SAGE, SAND, Sheen, Tile, W, ease, fontCss, shadow, shadowHi, sp} from './ui';

export const FRAMES = 9450;
type Lay = 'L' | 'R' | 'C' | 'G';
type Scene = {a: number; lay: Lay; ch: string; C: React.FC<{t: number}>};

// graphics columns
const GL = 1010; // left edge of the graphics column when the person is on the left
const GR = 110;  // left edge of the graphics column when the person is on the right
const COLW = 800;

const Abs: React.FC<{x: number; y: number; w?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({x, y, w, children, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, ...style}}>{children}</div>
);
const Txt: React.FC<{size?: number; color?: string; weight?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({size = 34, color = MUTED, weight = 600, children, style}) => (
  <div style={{fontFamily: 'Pop', fontWeight: weight, fontSize: size, color, lineHeight: 1.3, ...style}}>{children}</div>
);
const Stack: React.FC<{gap?: number; children: React.ReactNode}> = ({gap = 18, children}) => <div style={{display: 'flex', flexDirection: 'column', gap}}>{children}</div>;

// ---------------------------------------------------------------- scenes
const S_intro: React.FC<{t: number}> = ({t}) => {
  const spin = t * 220;
  return <Abs x={GL} y={250} w={COLW}>
    <In t={t} at={0.15}><Kicker>Long overdue</Kicker></In>
    <div style={{height: 26}} />
    <Head t={t} at={0.3} text="I wanted to make this video for a *long* time" size={78} width={800} />
    <div style={{height: 40}} />
    <In t={t} at={2.4} dy={30}>
      <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
        <div style={{width: 96, height: 96, borderRadius: '50%', background: PAPER, boxShadow: shadow, position: 'relative'}}>
          <svg width={96} height={96} viewBox="-48 -48 96 96"><circle r={38} fill="none" stroke={SAND} strokeWidth={6} />
            <line x1={0} y1={0} x2={0} y2={-26} stroke={INK} strokeWidth={6} strokeLinecap="round" transform={`rotate(${spin / 12})`} />
            <line x1={0} y1={0} x2={0} y2={-34} stroke={CLAY} strokeWidth={4} strokeLinecap="round" transform={`rotate(${spin})`} /><circle r={5} fill={INK} /></svg>
        </div>
        <Txt size={52} color={INK} weight={800}>but I never had the <span style={{color: CLAY}}>time.</span></Txt>
      </div>
    </In>
  </Abs>;
};

const S_automated: React.FC<{t: number}> = ({t}) => {
  const on = ease(t, 5.6, 6.0);
  return <Abs x={GR} y={260} w={COLW}>
    <In t={t} at={4.25}><Kicker>Today</Kicker></In>
    <div style={{height: 24}} />
    <Head t={t} at={4.4} text="I *automated* my work." size={92} width={800} />
    <div style={{height: 50}} />
    <In t={t} at={5.3}>
      <div style={{display: 'flex', alignItems: 'center', gap: 30}}>
        <div style={{width: 200, height: 104, borderRadius: 52, background: on > 0.5 ? SAGE : SAND, position: 'relative', boxShadow: `inset 0 4px 12px rgba(0,0,0,0.12), 0 16px 40px rgba(120,140,93,${0.35 * on})`}}>
          <div style={{position: 'absolute', top: 10, left: 10 + 96 * on, width: 84, height: 84, borderRadius: '50%', background: '#fff', boxShadow: '0 6px 16px rgba(0,0,0,0.18)'}} />
        </div>
        <div>
          <Txt size={30} weight={700}>Automation</Txt>
          <Txt size={56} weight={800} color={on > 0.5 ? SAGE : MUTED}>{on > 0.5 ? 'ON' : 'OFF'}</Txt>
        </div>
      </div>
    </In>
    <div style={{height: 40}} />
    <In t={t} at={6.4}><Txt size={38}>That's why I'm making this video.</Txt></In>
  </Abs>;
};

const S_tasks: React.FC<{t: number}> = ({t}) => {
  const items: [string, string, number][] = [['mail', 'Draft emails', 8.3], ['cal', 'Set meetings', 9.3], ['insta', 'Post on Instagram', 10.2], ['video', 'Edit videos', 11.2], ['megaphone', 'Ads for clients', 12.1]];
  const pos = [[260, 330], [1000, 300], [180, 560], [1060, 540], [620, 760]];
  return <AbsoluteFill>
    <Abs x={0} y={120} w={W} style={{textAlign: 'center'}}><In t={t} at={8.15}><Kicker>All of this</Kicker></In></Abs>
    {items.map(([k, l, at], i) => <Abs key={l} x={pos[i][0]} y={pos[i][1]}>
      <In t={t} at={at} dy={60} scale={0.85}><div style={{transform: `rotate(${(i % 2 ? 1.5 : -1.5) + Math.sin(t * 1.2 + i) * 0.6}deg) translateY(${Math.sin(t * 1.4 + i * 1.7) * 6}px)`}}><Row k={k} label={l} size={40} tone={i === 4 ? 'clay' : 'sand'} /></div></In>
    </Abs>)}
  </AbsoluteFill>;
};

const S_oneLine: React.FC<{t: number}> = ({t}) => {
  return <Abs x={GL} y={170} w={COLW}>
    <Head t={t} at={14.0} text="And I don't do it *myself.*" size={70} width={800} />
    <div style={{height: 40}} />
    <Stack gap={22}>
      <In t={t} at={15.9} dx={60}><Bubble me>Draft the client email and set tomorrow's meeting.</Bubble></In>
      <In t={t} at={16.9}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16}}><MuseMark s={58} t={t} />
          {t < 17.7 ? <Card style={{padding: '22px 28px'}}><Dots t={t} /></Card> : <Card style={{padding: '18px 26px'}}><Txt size={32} color={INK} weight={700}>On it. Both done ✓</Txt></Card>}
        </div>
      </In>
      <In t={t} at={18.3}><div style={{display: 'flex', gap: 14}}><Pill tone="sage"><Icon k="check" s={26} c="#fff" />Email drafted</Pill><Pill tone="sage"><Icon k="check" s={26} c="#fff" />Meeting set</Pill></div></In>
    </Stack>
  </Abs>;
};

const S_name: React.FC<{t: number}> = ({t}) => {
  const p = sp(t, 20.0, 12);
  const letters = 'MUSE'.split('');
  return <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
    <div style={{position: 'absolute', width: 900, height: 900, borderRadius: '50%', background: `radial-gradient(circle, rgba(217,119,87,0.18), transparent 65%)`, transform: `scale(${p})`}} />
    <In t={t} at={19.9} scale={0.6}><MuseMark s={150} t={t} /></In>
    <div style={{display: 'flex', marginTop: 30}}>
      {letters.map((c, i) => {
        const q = sp(t, 20.25 + i * 0.07, 12);
        return <span key={i} style={{fontFamily: 'Pop', fontWeight: 800, fontSize: 230, letterSpacing: 10, color: INK, lineHeight: 1, opacity: Math.min(1, q * 1.5), transform: `translateY(${(1 - q) * 120}px)`, display: 'inline-block'}}>{c}</span>;
      })}
    </div>
    <In t={t} at={20.8}><Pill tone="clay" size={34}>my AI employee</Pill></In>
  </AbsoluteFill>;
};

const S_agenda: React.FC<{t: number}> = ({t}) => {
  const rows: [string, string, number, string?][] = [['spark', 'What Muse is', 22.0], ['rocket', 'How to start earning with it', 25.4, 'no coding needed'], ['rupee', '3 earning models', 32.6, 'you can start tomorrow']];
  return <Abs x={GR} y={170} w={COLW}>
    <In t={t} at={21.9}><Kicker>In this video</Kicker></In>
    <div style={{height: 34}} />
    <Stack gap={22}>
      {rows.map(([k, l, at, sub], i) => <In key={l} t={t} at={at} dx={-60}>
        <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
          <div style={{fontFamily: 'Pop', fontWeight: 800, fontSize: 64, color: i === 2 ? CLAY : SAND, width: 90}}>0{i + 1}</div>
          <div style={{flex: 1}}><Row k={k} label={l} sub={t > (i === 1 ? 30.1 : at + 0.6) ? sub : undefined} size={36} tone={i === 2 ? 'clay' : 'sand'} /></div>
        </div>
      </In>)}
    </Stack>
    <div style={{height: 34}} />
    <In t={t} at={30.6}><div style={{display: 'flex', alignItems: 'center', gap: 14}}><Icon k="eye" s={34} c={CLAY} /><Txt size={32} color={INK} weight={700}>Watch till the end</Txt></div></In>
  </Abs>;
};

const S_who: React.FC<{t: number}> = ({t}) => {
  const ppl: [string, string, number][] = [['store', 'Business owners', 37.0], ['user', 'Freelancers', 38.0], ['video', 'Creators', 38.7]];
  const tip = ease(t, 40.4, 41.4);
  return <AbsoluteFill>
    <Abs x={0} y={110} w={W} style={{textAlign: 'center'}}><In t={t} at={36.6}><Kicker>Same problem</Kicker></In></Abs>
    <div style={{position: 'absolute', top: 200, left: 0, right: 0, display: 'flex', justifyContent: 'center', gap: 40}}>
      {ppl.map(([k, l, at]) => <In key={l} t={t} at={at} dy={70}><Card style={{width: 360, padding: '40px 30px', textAlign: 'center'}}>
        <div style={{display: 'flex', justifyContent: 'center'}}><Tile k={k} s={110} tone="sand" /></div>
        <Txt size={38} color={INK} weight={800} style={{marginTop: 22}}>{l}</Txt>
      </Card></In>)}
    </div>
    <In t={t} at={40.2} style={{position: 'absolute', left: 560, top: 640, width: 800}}>
      <svg width={800} height={330} viewBox="0 0 800 330">
        <g transform={`rotate(${-9 * tip} 400 70)`}>
          <line x1={110} y1={70} x2={690} y2={70} stroke={INK} strokeWidth={10} strokeLinecap="round" />
          <rect x={30} y={90} width={200} height={100} rx={22} fill={CLAY} />
          <text x={130} y={152} textAnchor="middle" fontFamily="Pop" fontWeight={800} fontSize={34} fill="#fff">WORK</text>
          <rect x={590} y={90} width={160} height={80} rx={20} fill={SAND} />
          <text x={670} y={142} textAnchor="middle" fontFamily="Pop" fontWeight={800} fontSize={30} fill={INK}>TIME</text>
        </g>
        <path d="M400 70 L360 300 L440 300 Z" fill={INK} />
      </svg>
    </In>
  </AbsoluteFill>;
};

const S_grind: React.FC<{t: number}> = ({t}) => {
  const items: [string, string, number][] = [['insta', 'Post on Instagram', 42.4], ['mail', 'Check Gmail', 43.6], ['cal', 'Remember meetings', 44.4], ['users', 'Follow up customers', 47.0], ['rupee', 'Payment reminders', 48.3]];
  return <Abs x={GL} y={110} w={COLW}>
    <In t={t} at={42.25}><Kicker>Every single day</Kicker></In>
    <div style={{height: 26}} />
    <Stack gap={16}>{items.map(([k, l, at], i) => <In key={l} t={t} at={at} dx={80}><div style={{marginLeft: i * 18}}><Row k={k} label={l} size={34} /></div></In>)}</Stack>
  </Abs>;
};

const S_team: React.FC<{t: number}> = ({t}) => {
  const costs: [string, number, number][] = [['Salary', 54.4, 300], ['Training', 55.4, 190], ['Management', 56.4, 230]];
  let acc = 0;
  return <AbsoluteFill>
    <Abs x={150} y={200} w={760}>
      <Head t={t} at={50.4} text="The day ends." size={84} />
      <Head t={t} at={51.2} text="The *real* work doesn't." size={84} />
      <div style={{height: 40}} />
      <In t={t} at={52.9}><Txt size={40} color={INK} weight={700}>Hire a team for it?</Txt></In>
    </Abs>
    <Abs x={1150} y={160} w={560}>
      <Card style={{padding: 40}}>
        <Txt size={28} weight={700}>Monthly cost</Txt>
        <div style={{height: 520, position: 'relative', marginTop: 20}}>
          {costs.map(([l, at, hgt], i) => {
            const p = sp(t, at, 13);
            const bottom = acc; acc += hgt;
            return <div key={l} style={{position: 'absolute', left: 60, right: 60, bottom, height: hgt * Math.min(1, p), background: [CLAY, CLAY2, INK][i], borderRadius: 18, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', opacity: t >= at ? 1 : 0}}>
              <Txt size={34} color="#fff" weight={800}>{l}</Txt>
            </div>;
          })}
          {t > 57.3 && <div style={{position: 'absolute', top: -10, right: 10, opacity: ease(t, 57.3, 57.8)}}><Pill tone="ink" size={28}><Icon k="rupee" s={26} c="#fff" />adds up</Pill></div>}
        </div>
      </Card>
    </Abs>
  </AbsoluteFill>;
};

const S_question: React.FC<{t: number}> = ({t}) => (
  <Abs x={0} y={86} w={W} style={{textAlign: 'center'}}>
    <In t={t} at={59.4}><Kicker>So the question is</Kicker></In>
    <div style={{height: 20}} />
    <div style={{display: 'flex', justifyContent: 'center'}}><Head t={t} at={59.7} text="Can *one* AI handle all of it?" size={84} align="center" width={1500} /></div>
  </Abs>
);

const S_yes: React.FC<{t: number}> = ({t}) => (
  <Abs x={GR} y={230} w={COLW}>
    <In t={t} at={63.9}><Kicker>My answer</Kicker></In>
    <div style={{height: 10}} />
    <div style={{fontFamily: 'Pop', fontWeight: 800, fontSize: 200, color: CLAY, letterSpacing: -6, lineHeight: 1, transform: `scale(${0.6 + 0.4 * sp(t, 64.3, 10)})`, transformOrigin: 'left center', opacity: t > 64.2 ? 1 : 0}}>Yes.</div>
    <In t={t} at={65.5}><Txt size={44} color={INK} weight={800}>I'm the real proof.</Txt></In>
    <div style={{height: 40}} />
    <In t={t} at={67.2}><Card style={{padding: '24px 30px', display: 'flex', alignItems: 'center', gap: 22, width: 560}}><MuseMark s={76} t={t} />
      <div><Txt size={40} color={INK} weight={800}>Muse</Txt><Txt size={28}>Personal AI agent</Txt></div><Sheen t={t} at={67.6} /></Card></In>
  </Abs>
);

const S_demo: React.FC<{t: number}> = ({t}) => {
  const steps: [string, string, number][] = [['search', 'Opening Zomato', 77.4], ['food', 'Picking your usual', 78.3], ['check', 'Order placed', 79.3]];
  return <AbsoluteFill>
    <Abs x={150} y={200} w={640}>
      <In t={t} at={68.9}><Kicker>A real agent</Kicker></In>
      <div style={{height: 24}} />
      <Stack gap={16}>{([['bolt', 'Finishes whole tasks', 69.1], ['plug', 'Uses your tools', 69.8], ['chat', 'Reports back', 70.4]] as [string, string, number][]).map(([k, l, at]) => <In key={l} t={t} at={at} dx={-50}><Row k={k} label={l} size={36} /></In>)}</Stack>
    </Abs>
    <Abs x={960} y={120} w={780}>
      <In t={t} at={72.8} dy={80}><Card style={{padding: 34, height: 820, boxShadow: shadowHi}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16, paddingBottom: 22, borderBottom: `2px solid ${SAND}`}}><MuseMark s={56} t={t} /><Txt size={32} color={INK} weight={800}>Muse</Txt><div style={{flex: 1}} /><Pill tone="sage" size={20}>online</Pill></div>
        <div style={{height: 30}} />
        <Stack gap={22}>
          <In t={t} at={74.0} dx={60}><Bubble me>Order food for me</Bubble></In>
          {t > 75.0 && t < 77.4 && <Card style={{padding: '22px 28px', width: 120}}><Dots t={t} /></Card>}
          {steps.map(([k, l, at], i) => <In key={l} t={t} at={at}><Row k={k} label={l} size={32} done={i === 2} tone={i === 2 ? 'sage' : 'sand'} /></In>)}
        </Stack>
      </Card></In>
    </Abs>
  </AbsoluteFill>;
};

const S_connectors: React.FC<{t: number}> = ({t}) => {
  const n = Math.round(300 * ease(t, 80.4, 82.0));
  const ks = ['mail', 'cal', 'insta', 'video', 'chat', 'globe', 'bag', 'food', 'doc', 'chart', 'phone', 'link', 'bell', 'store', 'users', 'plane'];
  return <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
    {ks.map((k, i) => {
      const ring = i % 2 ? 430 : 330;
      const a = (i / ks.length) * Math.PI * 2 + t * (i % 2 ? 0.18 : -0.12);
      const p = sp(t, 80.5 + i * 0.05, 13);
      return <div key={k} style={{position: 'absolute', left: W / 2 + Math.cos(a) * ring * 1.35 * p - 42, top: H / 2 + Math.sin(a) * ring * 0.85 * p - 42, opacity: Math.min(1, p)}}><Tile k={k} s={84} tone={i % 5 === 0 ? 'clay' : 'paper'} /></div>;
    })}
    <div style={{textAlign: 'center'}}>
      <div style={{fontFamily: 'Pop', fontWeight: 800, fontSize: 220, color: INK, letterSpacing: -8, lineHeight: 1}}>{n}<span style={{color: CLAY}}>+</span></div>
      <In t={t} at={81.0}><Txt size={44} color={INK} weight={800}>connectors</Txt></In>
    </div>
  </AbsoluteFill>;
};

const S_doesnt: React.FC<{t: number}> = ({t}) => {
  const rows: [string, string, string, number, number][] = [['mail', 'Writes emails', 'Drafts them in your Gmail', 84.0, 86.1], ['cal', 'Talks about meetings', 'Creates the calendar event', 88.8, 89.9], ['link', '', 'Adds Meet link + reminders', 91.9, 91.9], ['video', 'Suggests captions', 'Edits videos & posts them', 95.1, 96.9]];
  return <Abs x={GL - 40} y={130} w={880}>
    <div style={{display: 'flex', gap: 20, marginBottom: 18}}>
      <In t={t} at={83.95}><div style={{width: 330}}><Kicker color={MUTED}>Doesn't just…</Kicker></div></In>
      <In t={t} at={86.0}><Kicker color={SAGE}>Actually does</Kicker></In>
    </div>
    <Stack gap={18}>{rows.map(([k, a, b, at1, at2]) => <div key={b} style={{display: 'flex', gap: 20, alignItems: 'center'}}>
      <div style={{width: 330}}>{a && <In t={t} at={at1} dx={-40}><div style={{padding: '22px 24px', borderRadius: 22, border: `2px dashed rgba(20,20,19,0.18)`, fontFamily: 'Pop', fontWeight: 700, fontSize: 28, color: MUTED, textDecoration: t > at2 + 0.3 ? 'line-through' : 'none'}}>{a}</div></In>}</div>
      <div style={{flex: 1}}><In t={t} at={at2} dx={60}><Row k={k} label={b} size={30} tone="clay" /></In></div>
    </div>)}</Stack>
  </Abs>;
};

const S_vs: React.FC<{t: number}> = ({t}) => {
  const w = ease(t, 101.4, 102.0);
  return <AbsoluteFill style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 60}}>
    <In t={t} at={100.0} dx={-80}><Card style={{width: 620, height: 560, padding: 50, opacity: 1 - 0.45 * w, transform: `scale(${1 - 0.06 * w})`}}>
      <Tile k="chat" s={110} /><Txt size={64} color={INK} weight={800} style={{marginTop: 30}}>Chatbot</Txt>
      <Txt size={36} style={{marginTop: 12}}>Talks. Suggests.<br />You still do the work.</Txt>
    </Card></In>
    <In t={t} at={100.6} scale={0.6}><Txt size={60} color={MUTED} weight={800}>vs</Txt></In>
    <In t={t} at={101.4} dx={80}><Card dark style={{width: 620, height: 560, padding: 50, transform: `scale(${1 + 0.05 * w})`, boxShadow: shadowHi}}>
      <MuseMark s={110} t={t} /><Txt size={64} color={BG} weight={800} style={{marginTop: 30}}>AI employee</Txt>
      <Txt size={36} color={CLAY2} style={{marginTop: 12}}>Opens your apps.<br />Finishes the job.</Txt><Sheen t={t} at={101.8} />
    </Card></In>
  </AbsoluteFill>;
};

const S_examples: React.FC<{t: number}> = ({t}) => (
  <>
    <Abs x={0} y={110} w={W} style={{textAlign: 'center'}}>
      <In t={t} at={103.0}><Kicker>Proof</Kicker></In>
      <div style={{height: 16}} />
      <div style={{display: 'flex', justifyContent: 'center'}}><Head t={t} at={103.2} text="My *real* examples" size={96} align="center" width={1400} /></div>
    </Abs>
    <Abs x={0} y={880} w={W} style={{textAlign: 'center'}}><In t={t} at={105.3}><Pill tone="ink" size={30}><MuseMark s={34} t={t} />All done with Muse</Pill></In></Abs>
  </>
);

const ExTag: React.FC<{t: number; at: number; n: number; label: string}> = ({t, at, n, label}) => (
  <In t={t} at={at}><div style={{display: 'flex', alignItems: 'center', gap: 16}}>
    <div style={{fontFamily: 'Pop', fontWeight: 800, fontSize: 30, color: '#fff', background: CLAY, borderRadius: 14, padding: '6px 16px'}}>Example {n}</div>
    <Txt size={40} color={INK} weight={800}>{label}</Txt>
  </div></In>
);

const S_meeting: React.FC<{t: number}> = ({t}) => (
  <Abs x={GR} y={90} w={COLW}>
    <ExTag t={t} at={107.1} n={1} label="Meetings" />
    <div style={{height: 26}} />
    <In t={t} at={108.6} dx={60}><Bubble me size={30}>Meeting tomorrow 11 AM on WhatsApp automation</Bubble></In>
    <div style={{height: 22}} />
    <In t={t} at={111.6} dy={60}><Card style={{padding: 30, display: 'flex', gap: 24, boxShadow: shadowHi}}>
      <div style={{width: 120, borderRadius: 20, overflow: 'hidden', textAlign: 'center', background: SAND}}><div style={{background: CLAY, color: '#fff', fontFamily: 'Pop', fontWeight: 800, fontSize: 22, padding: 6}}>TOMORROW</div><Txt size={44} color={INK} weight={800} style={{padding: '10px 0'}}>11:00</Txt></div>
      <div style={{flex: 1}}>
        <Txt size={32} color={INK} weight={800}>WhatsApp Automation</Txt>
        <Txt size={24}>Calendar event · 1 hour</Txt>
        {t > 113.7 && <div style={{marginTop: 14, opacity: ease(t, 113.7, 114.1)}}><Pill tone="sand" size={22}><Icon k="link" s={22} />Meet link added</Pill></div>}
      </div><Sheen t={t} at={112.0} />
    </Card></In>
    <div style={{height: 22}} />
    <In t={t} at={115.9} dx={-60}><Card dark style={{padding: '22px 28px', display: 'flex', gap: 18, alignItems: 'center'}}><Tile k="bell" s={64} tone="clay" />
      <div><Txt size={28} color={BG} weight={800}>Reminder · 30 min before</Txt><Txt size={22} color={CLAY2}>+ preparation note attached</Txt></div></Card></In>
    <div style={{height: 22}} />
    <In t={t} at={118.4}><div style={{display: 'flex', gap: 12, flexWrap: 'wrap'}}>{['Agenda', 'Client goals', 'Pricing', 'Next steps'].map((x, i) => <In key={x} t={t} at={118.6 + i * 0.25}><Pill tone="sage" size={24}><Icon k="check" s={22} c="#fff" />{x}</Pill></In>)}</div></In>
  </Abs>
);

const S_email: React.FC<{t: number}> = ({t}) => {
  const body = 'Hi Rahul, a quick reminder that invoice #142 is due this Friday. Sharing the payment link below. Thank you!';
  const n = Math.floor(body.length * ease(t, 126.2, 129.6));
  const pulse = t > 131.0 ? 1 + 0.04 * Math.sin((t - 131) * 7) : 1;
  return <AbsoluteFill>
    <Abs x={150} y={220} w={620}>
      <ExTag t={t} at={123.2} n={2} label="Payment reminder" />
      <div style={{height: 34}} />
      <Head t={t} at={125.8} text="Muse drafts it in Gmail." size={68} />
      <div style={{height: 30}} />
      <Head t={t} at={130.9} text="Sending is *my* call." size={68} />
    </Abs>
    <Abs x={880} y={150} w={880}>
      <In t={t} at={125.6} dy={80}><Card style={{padding: 0, boxShadow: shadowHi}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '20px 30px', background: SAND}}><Icon k="mail" s={30} /><Txt size={26} color={INK} weight={800}>Draft · Gmail</Txt></div>
        <div style={{padding: '24px 30px'}}>
          {[['To', 'client@company.com'], ['Subject', 'Payment reminder · Invoice #142']].map(([a, b]) => <div key={a} style={{display: 'flex', gap: 16, padding: '10px 0', borderBottom: `1px solid ${SAND}`}}><Txt size={24} style={{width: 120}}>{a}</Txt><Txt size={24} color={INK} weight={700}>{b}</Txt></div>)}
          <Txt size={28} color={INK} style={{marginTop: 22, minHeight: 150}}>{body.slice(0, n)}<span style={{opacity: Math.floor(t * 3) % 2 ? 1 : 0, color: CLAY}}>|</span></Txt>
          <div style={{display: 'flex', gap: 16, marginTop: 20}}>
            <div style={{padding: '16px 34px', borderRadius: 16, background: CLAY, color: '#fff', fontFamily: 'Pop', fontWeight: 800, fontSize: 26, transform: `scale(${pulse})`, boxShadow: t > 131 ? '0 12px 30px rgba(217,119,87,0.45)' : 'none'}}>Send</div>
            <div style={{padding: '16px 34px', borderRadius: 16, background: SAND, color: INK, fontFamily: 'Pop', fontWeight: 700, fontSize: 26}}>Edit</div>
          </div>
        </div>
      </Card></In>
    </Abs>
  </AbsoluteFill>;
};

const S_insta: React.FC<{t: number}> = ({t}) => {
  const edit = ease(t, 137.8, 138.6);
  return <Abs x={GL - 30} y={90} w={860}>
    <ExTag t={t} at={133.9} n={3} label="Instagram" />
    <div style={{height: 30}} />
    <div style={{display: 'flex', alignItems: 'center', gap: 30}}>
      <In t={t} at={135.3}><Card style={{width: 230, height: 400, background: '#cfccc2', display: 'grid', placeItems: 'center'}}><Icon k="video" s={70} c={MUTED} /><Txt size={22} style={{position: 'absolute', bottom: 18, width: '100%', textAlign: 'center'}}>raw_clip.mov</Txt></Card></In>
      <In t={t} at={136.8} scale={0.5}><svg width={80} height={40}><path d="M0 20h66M52 6l16 14-16 14" fill="none" stroke={CLAY} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" /></svg></In>
      <In t={t} at={137.6} dy={80}><Card dark style={{width: 270, height: 480, padding: 14, boxShadow: shadowHi}}>
        <div style={{height: '100%', borderRadius: 20, background: `linear-gradient(160deg, ${CLAY2}, ${CLAY} 60%, #8f4a33)`, position: 'relative', overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: 20, right: 20, top: 40, fontFamily: 'Pop', fontWeight: 800, fontSize: 30, color: '#fff', lineHeight: 1.1, opacity: edit}}>5 tasks I <span style={{background: INK, padding: '0 6px', borderRadius: 6}}>automated</span></div>
          <div style={{position: 'absolute', left: 18, right: 18, bottom: 90, height: 10, borderRadius: 5, background: 'rgba(255,255,255,0.3)'}}><div style={{width: `${(t * 30) % 100}%`, height: '100%', borderRadius: 5, background: '#fff'}} /></div>
          <div style={{position: 'absolute', left: 20, bottom: 30, display: 'flex', gap: 10}}><Icon k="heart" s={30} c="#fff" /><Icon k="comment" s={30} c="#fff" /><Icon k="send" s={30} c="#fff" /></div>
          <Sheen t={t} at={138.2} />
        </div>
      </Card></In>
      <Stack gap={14}>{([['Captions', 139.0], ['Motion graphics', 139.5], ['Cover frame', 142.6], ['Thumbnail', 143.6]] as [string, number][]).map(([l, at]) => <In key={l} t={t} at={at} dx={40}><Pill tone="sage" size={24}><Icon k="check" s={22} c="#fff" />{l}</Pill></In>)}</Stack>
    </div>
    <div style={{height: 30}} />
    <In t={t} at={144.6}><div style={{display: 'flex', alignItems: 'center', gap: 14}}><Icon k="clock" s={36} c={CLAY} /><Txt size={34} color={INK} weight={800}>Delivered within an hour</Txt></div></In>
  </Abs>;
};

const S_food: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <Abs x={170} y={240} w={700}>
      <ExTag t={t} at={147.7} n={4} label="Late-night craving" />
      <div style={{height: 40}} />
      <In t={t} at={148.0} scale={0.7}><svg width={180} height={180} viewBox="0 0 100 100"><path d="M62 10a40 40 0 1028 52A32 32 0 0162 10z" fill={INK} /><circle cx={80} cy={22} r={3} fill={CLAY} /><circle cx={90} cy={40} r={2} fill={CLAY} /></svg></In>
      <div style={{height: 20}} />
      <Txt size={38} color={INK} weight={700}>11:47 PM. Didn't want to get up.</Txt>
    </Abs>
    <Abs x={960} y={200} w={760}>
      <Stack gap={24}>
        <In t={t} at={150.4} dx={60}><Bubble me>Order it for me</Bubble></In>
        <In t={t} at={152.4} dy={70}><Card style={{padding: 34, boxShadow: shadowHi}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20}}><Tile k="bag" s={86} tone="sage" /><div><Txt size={24} weight={700}>Blinkit</Txt><Txt size={40} color={INK} weight={800}>Order placed ✓</Txt></div></div>
          <div style={{height: 24}} /><Bar p={ease(t, 153, 155)} w={690} tone={SAGE} />
          <Txt size={24} style={{marginTop: 12}}>Arriving in 12 minutes</Txt><Sheen t={t} at={152.9} />
        </Card></In>
      </Stack>
    </Abs>
  </AbsoluteFill>
);

const S_audit: React.FC<{t: number}> = ({t}) => {
  const scan = ((t - 157) % 2.2) / 2.2;
  const fixes: [string, string, string, number][] = [['High', 'Slow homepage on mobile', CLAY, 159.4], ['High', 'No WhatsApp button', CLAY, 160.1], ['Med', 'Missing meta descriptions', CLAY2, 160.8], ['Low', 'Compress hero images', SAND, 161.5]];
  return <Abs x={GR} y={90} w={COLW}>
    <ExTag t={t} at={155.3} n={5} label="Website audit" />
    <div style={{height: 26}} />
    <In t={t} at={156.9} dy={60}><Card style={{height: 230, boxShadow: shadowHi}}>
      <div style={{display: 'flex', gap: 8, padding: '14px 18px', background: SAND}}>{[0, 1, 2].map((i) => <div key={i} style={{width: 14, height: 14, borderRadius: 7, background: i === 0 ? CLAY : 'rgba(20,20,19,0.2)'}} />)}<div style={{marginLeft: 16, flex: 1, height: 14, borderRadius: 7, background: '#fff'}} /></div>
      <div style={{padding: 22}}>{[0.9, 0.7, 0.8, 0.5].map((w, i) => <div key={i} style={{width: `${w * 100}%`, height: 16, borderRadius: 8, background: SAND, marginBottom: 14}} />)}</div>
      {t > 157 && t < 163 && <div style={{position: 'absolute', left: 0, right: 0, top: 50 + scan * 170, height: 4, background: CLAY, boxShadow: `0 0 24px ${CLAY}`}} />}
    </Card></In>
    <div style={{height: 20}} />
    <In t={t} at={159.2}><Txt size={26} color={INK} weight={800} style={{marginBottom: 12}}>Prioritised fix list</Txt></In>
    <Stack gap={12}>{fixes.map(([pr, l, c, at]) => <In key={l} t={t} at={at} dx={-40}><div style={{display: 'flex', alignItems: 'center', gap: 16, background: PAPER, borderRadius: 18, padding: '12px 18px', boxShadow: shadow}}>
      <div style={{width: 74, textAlign: 'center', borderRadius: 10, padding: '4px 0', background: c, color: c === SAND ? INK : '#fff', fontFamily: 'Pop', fontWeight: 800, fontSize: 20}}>{pr}</div><Txt size={26} color={INK} weight={700}>{l}</Txt></div></In>)}</Stack>
    <div style={{height: 18}} />
    <In t={t} at={163.3}><Txt size={30} color={INK} weight={700}>Consultants charge good money for this.</Txt></In>
  </Abs>;
};

const S_many: React.FC<{t: number}> = ({t}) => {
  const ks = ['mail', 'cal', 'insta', 'video', 'chat', 'doc', 'chart', 'bell', 'bag', 'globe', 'users', 'rupee', 'phone', 'search', 'edit', 'send', 'food', 'store'];
  return <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
    <div style={{display: 'grid', gridTemplateColumns: 'repeat(9, 110px)', gap: 26, marginBottom: 60}}>
      {ks.map((k, i) => { const p = sp(t, 166.5 + i * 0.07, 12); return <div key={k} style={{transform: `scale(${p}) translateY(${Math.sin(t * 2 + i) * 4}px)`, opacity: Math.min(1, p)}}><Tile k={k} s={110} tone={i % 6 === 2 ? 'clay' : 'paper'} /></div>; })}
    </div>
    <Head t={t} at={166.6} text="So many tasks you can *automate*" size={76} align="center" width={1500} />
    <div style={{height: 20}} />
    <In t={t} at={169.6}><Txt size={36}>And I haven't used its full potential yet.</Txt></In>
  </AbsoluteFill>;
};

const S_clear: React.FC<{t: number}> = ({t}) => {
  const strike = ease(t, 175.0, 175.6);
  const asks: [string, string, number][] = [['send', 'Send this email?', 181.0], ['insta', 'Publish this post?', 183.2], ['doc', 'Send the quotation?', 185.5]];
  return <Abs x={GL} y={90} w={COLW}>
    <In t={t} at={171.9}><Kicker>Let me be clear</Kicker></In>
    <div style={{height: 20}} />
    <In t={t} at={173.1}><div style={{position: 'relative', display: 'inline-block'}}><Txt size={50} color={MUTED} weight={800}>Sleep and get paid</Txt>
      <div style={{position: 'absolute', left: -6, top: '52%', height: 8, width: `${strike * 104}%`, background: CLAY, borderRadius: 4}} /></div></In>
    <div style={{height: 14}} />
    <In t={t} at={177.0}><Txt size={44} color={INK} weight={800}>Repetitive work: automated.<br /><span style={{color: CLAY}}>Decisions: still yours.</span></Txt></In>
    <div style={{height: 26}} />
    <Stack gap={14}>{asks.map(([k, l, at]) => {
      const ok = t > at + 1.0;
      return <In key={l} t={t} at={at} dx={60}><div style={{display: 'flex', alignItems: 'center', gap: 18, background: PAPER, borderRadius: 22, padding: '14px 18px', boxShadow: shadow}}>
        <Tile k={k} s={60} /><Txt size={30} color={INK} weight={700} style={{flex: 1}}>{l}</Txt>
        <div style={{padding: '10px 22px', borderRadius: 14, background: ok ? SAGE : SAND, color: ok ? '#fff' : INK, fontFamily: 'Pop', fontWeight: 800, fontSize: 22, display: 'flex', gap: 8, alignItems: 'center', transform: `scale(${ok ? 1 + 0.08 * Math.max(0, 1 - (t - at - 1) * 4) : 1})`}}>{ok && <Icon k="check" s={20} c="#fff" />}{ok ? 'Approved' : 'Approve'}</div>
      </div></In>;
    })}</Stack>
    <div style={{height: 22}} />
    <In t={t} at={187.9}><Pill tone="ink" size={28}>Saves your time. Doesn't take your place.</Pill></In>
  </Abs>;
};

const S_outcomes: React.FC<{t: number}> = ({t}) => {
  const o: [string, string, number][] = [['users', 'Bring in clients', 190.2], ['rocket', 'Build products', 191.6], ['chat', 'Get more enquiries', 193.0]];
  return <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
    <div style={{display: 'flex', gap: 34}}>{o.map(([k, l, at]) => <In key={l} t={t} at={at} dy={70}><Card style={{width: 420, padding: '40px 34px'}}><Tile k={k} s={96} tone="sand" /><Txt size={40} color={INK} weight={800} style={{marginTop: 24}}>{l}</Txt></Card></In>)}</div>
    <div style={{height: 70}} />
    <Head t={t} at={195.1} text="This is where *earning* begins." size={80} align="center" width={1500} serif />
  </AbsoluteFill>;
};

const S_results: React.FC<{t: number}> = ({t}) => {
  const g = (at: number) => ease(t, at, at + 1.2);
  return <Abs x={GR} y={150} w={COLW}>
    <In t={t} at={197.0}><Kicker>First, understand this</Kicker></In>
    <div style={{height: 20}} />
    <Head t={t} at={200.2} text="Muse doesn't pay you." size={64} />
    <Head t={t} at={201.4} text="Clients pay for *results.*" size={64} />
    <div style={{height: 40}} />
    <div style={{display: 'flex', gap: 24}}>
      {([['bolt', 'Speed', 203.7], ['chart', 'Capacity', 204.5]] as [string, string, number][]).map(([k, l, at]) => <In key={l} t={t} at={at}><Card style={{width: 330, padding: 28}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14}}><Tile k={k} s={60} tone="clay" /><Txt size={32} color={INK} weight={800}>{l}</Txt></div>
        <div style={{height: 22}} /><Bar p={0.25 + 0.7 * g(at + 0.2)} w={270} /><Txt size={22} style={{marginTop: 8}}>{Math.round(100 + 200 * g(at + 0.2))}%</Txt>
      </Card></In>)}
    </div>
    <div style={{height: 30}} />
    <In t={t} at={205.9}><Txt size={34} color={INK} weight={700}>Better service. In less time.</Txt></In>
  </Abs>;
};

const ModelHead: React.FC<{t: number; at: number; n: number; title: string; x: number; y: number; w?: number}> = ({t, at, n, title, x, y, w = 800}) => (
  <Abs x={x} y={y} w={w}>
    <In t={t} at={at}><div style={{display: 'flex', alignItems: 'flex-end', gap: 22}}>
      <div style={{fontFamily: 'Pop', fontWeight: 800, fontSize: 150, lineHeight: 0.8, color: CLAY, letterSpacing: -6}}>0{n}</div>
      <Kicker color={MUTED}>Earning model</Kicker>
    </div></In>
    <div style={{height: 22}} />
    <Head t={t} at={at + 0.2} text={title} size={62} width={w} />
  </Abs>
);

const S_model1: React.FC<{t: number}> = ({t}) => {
  const biz: [string, string, number][] = [['scissors', 'Salons', 215.6], ['heart', 'Clinics', 216.2], ['gym', 'Gyms', 216.8], ['plane', 'Travel agencies', 217.3]];
  const flow: [string, string][] = [['chat', 'Enquiry'], ['bolt', 'Auto follow-up'], ['bell', 'Reminder']];
  const f = ease(t, 218.6, 220.0);
  return <AbsoluteFill>
    <ModelHead t={t} at={209.6} n={1} title="Automation setup for local businesses" x={150} y={140} w={760} />
    <Abs x={150} y={560} w={760}><In t={t} at={214.3}><Txt size={30}>Thousands of businesses in your city.</Txt></In>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 20}}>{biz.map(([k, l, at]) => <In key={l} t={t} at={at} scale={0.7}><Pill tone="sand" size={28}><Icon k={k} s={28} />{l}</Pill></In>)}</div>
    </Abs>
    <Abs x={1010} y={190} w={760}>
      <In t={t} at={218.4}><Card style={{padding: 36}}>
        <Txt size={26} weight={700}>You set up</Txt>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 26, position: 'relative'}}>
          <div style={{position: 'absolute', left: 50, right: 50, top: 44, height: 6, background: SAND, borderRadius: 3}}><div style={{width: `${f * 100}%`, height: '100%', background: CLAY, borderRadius: 3}} /></div>
          {flow.map(([k, l], i) => <div key={l} style={{textAlign: 'center', width: 190, zIndex: 1}}><div style={{display: 'flex', justifyContent: 'center'}}><Tile k={k} s={92} tone={f > i / 2 ? 'clay' : 'paper'} /></div><Txt size={24} color={INK} weight={700} style={{marginTop: 10}}>{l}</Txt></div>)}
        </div>
      </Card></In>
      <div style={{height: 26}} />
      <In t={t} at={220.9}><Card dark style={{padding: '26px 32px', display: 'flex', alignItems: 'center', gap: 20}}><Tile k="rupee" s={70} tone="clay" /><Txt size={36} color={BG} weight={800}>Charge a setup fee</Txt></Card></In>
      <div style={{height: 20}} />
      <In t={t} at={223.7}><Row k="search" label="Understand their needs first" size={30} /></In>
    </Abs>
  </AbsoluteFill>;
};

const S_model2: React.FC<{t: number}> = ({t}) => {
  const items: [string, string, number][] = [['scissors', 'Edit videos', 232.0], ['doc', 'Write captions', 233.4], ['megaphone', 'Creative ads', 234.4], ['cal', 'Content calendar', 236.4]];
  return <>
    <ModelHead t={t} at={226.2} n={2} title="Content & social media system" x={GL} y={100} />
    <Abs x={GL} y={440} w={COLW}>
      <In t={t} at={228.3}><Txt size={32} color={INK} weight={700}>Everyone has to post. <span style={{color: CLAY}}>No one has time.</span></Txt></In>
      <div style={{height: 24}} />
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16}}>{items.map(([k, l, at]) => <In key={l} t={t} at={at} scale={0.85}><Row k={k} label={l} size={28} /></In>)}</div>
    </Abs>
  </>;
};

const S_model3: React.FC<{t: number}> = ({t}) => {
  const tg: [string, string, number][] = [['globe', 'Website', 241.7], ['insta', 'Instagram profile', 242.6], ['chat', 'WhatsApp process', 243.7]];
  const rep: [string, number][] = [['What is wrong', 246.6], ['What to fix', 247.4], ['How much it will help', 248.5]];
  return <AbsoluteFill>
    <ModelHead t={t} at={239.3} n={3} title="Audit & report service" x={150} y={140} w={760} />
    <Abs x={150} y={480} w={760}><Stack gap={14}>{tg.map(([k, l, at]) => <In key={l} t={t} at={at} dx={-50}><Row k={k} label={l} size={30} /></In>)}</Stack></Abs>
    <Abs x={1010} y={150} w={740}>
      <In t={t} at={245.6} dy={70}><Card style={{padding: 36, boxShadow: shadowHi}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 16}}><Tile k="doc" s={70} tone="clay" /><Txt size={36} color={INK} weight={800}>Clear report</Txt></div>
        <div style={{height: 18}} />
        <Stack gap={12}>{rep.map(([l, at]) => <In key={l} t={t} at={at}><div style={{display: 'flex', alignItems: 'center', gap: 14}}><Icon k="check" s={30} c={SAGE} /><Txt size={30} color={INK} weight={700}>{l}</Txt></div></In>)}</Stack>
        <Sheen t={t} at={246} />
      </Card></In>
      <div style={{height: 28}} />
      <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
        <In t={t} at={249.7}><Pill tone="sand" size={28}>Audit: free / low price</Pill></In>
        <In t={t} at={251.6} scale={0.5}><svg width={60} height={30}><path d="M0 15h48M38 4l12 11-12 11" fill="none" stroke={CLAY} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" /></svg></In>
        <In t={t} at={252.4}><Pill tone="clay" size={28}>Then charge to fix</Pill></In>
      </div>
      <div style={{height: 20}} />
      <In t={t} at={254.1}><Txt size={28}>I use this model in my own business.</Txt></In>
    </Abs>
  </AbsoluteFill>;
};

const S_sellResults: React.FC<{t: number}> = ({t}) => {
  const r: [string, string, number][] = [['users', 'More leads', 261.0], ['bolt', 'Faster replies', 261.8], ['clock', 'Less manual work', 262.6]];
  return <>
    <Abs x={0} y={110} w={W} style={{textAlign: 'center'}}>
      <In t={t} at={256.9}><Kicker>All three models</Kicker></In>
      <div style={{height: 18}} />
      <div style={{display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 40}}>
        <In t={t} at={258.6}><div style={{position: 'relative'}}><Txt size={64} color={MUTED} weight={800}>Not the tool</Txt><div style={{position: 'absolute', left: -6, right: -6, top: '52%', height: 7, background: INK, borderRadius: 4, transform: `scaleX(${ease(t, 259.3, 259.8)})`, transformOrigin: 'left'}} /></div></In>
        <In t={t} at={259.8}><Txt size={72} color={CLAY} weight={800}>Results.</Txt></In>
      </div>
    </Abs>
    <Abs x={0} y={890} w={W}><div style={{display: 'flex', justifyContent: 'center', gap: 20}}>{r.map(([k, l, at]) => <In key={l} t={t} at={at}><Pill tone="ink" size={32}><Icon k={k} s={30} c="#fff" />{l}</Pill></In>)}</div></Abs>
  </>;
};

const S_truth: React.FC<{t: number}> = ({t}) => {
  const cards: [string, string, string, number, number][] = [
    ['warn', 'Muse can make mistakes', 'Always check important work', 267.1, 271.0],
    ['shield', 'Build an approval step', 'Nothing goes out unchecked', 271.1, 272.8],
    ['plug', 'Not every connector works everywhere', 'Check before you promise a client', 272.9, 277.9],
    ['heart', 'The tool is for everyone', 'Clients, trust and service set you apart', 278.0, 999],
  ];
  return <Abs x={GR} y={110} w={COLW}>
    <In t={t} at={264.2}><Kicker>Reality check</Kicker></In>
    <div style={{height: 18}} />
    <Head t={t} at={264.4} text="No false hopes." size={70} />
    <div style={{height: 34}} />
    <div style={{position: 'relative', height: 560}}>
      {cards.map(([k, a, b, at, out], i) => {
        const p = sp(t, at, 15);
        const done = t > out ? ease(t, out, out + 0.5) : 0;
        if (t < at - 0.05) return null;
        const y = i * 120 * 0 + (1 - p) * 80;
        return <div key={a} style={{position: 'absolute', left: 0, right: 0, top: Math.min(i, 3) * 128 + y, opacity: Math.min(1, p * 1.3), transform: `scale(${1 - 0.03 * done})`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20, background: done > 0.5 ? '#f3f1ea' : PAPER, borderRadius: 24, padding: '18px 22px', boxShadow: shadow}}>
            <Tile k={done > 0.5 ? 'check' : k} s={70} tone={done > 0.5 ? 'sage' : i === 0 || i === 2 ? 'clay' : 'ink'} />
            <div><Txt size={30} color={INK} weight={800}>{a}</Txt><Txt size={24}>{b}</Txt></div>
          </div>
        </div>;
      })}
    </div>
  </Abs>;
};

const S_patience: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
    <In t={t} at={283.5} scale={0.7}><div style={{fontFamily: 'Play', fontStyle: 'italic', fontWeight: 800, fontSize: 200, color: CLAY, lineHeight: 0.6, height: 110}}>“</div></In>
    <Head t={t} at={283.7} text="Understand the truth, start, and stay *patient.*" size={84} align="center" width={1500} serif step={0.09} />
    <div style={{height: 30}} />
    <In t={t} at={286.0}><Txt size={36}>That's who wins.</Txt></In>
  </AbsoluteFill>
);

const S_summary: React.FC<{t: number}> = ({t}) => {
  const did: [string, string, number][] = [['bolt', 'Automated my repetitive tasks', 289.4], ['clock', 'Saved hours of time', 292.2], ['rupee', 'Put it to work for earning', 294.6]];
  const doo: [string, string, string, number][] = [['1', 'Automate your own work', 'meetings · email · content', 298.7], ['2', 'Offer it to a local business', 'that is your first client', 301.9]];
  const flip = t > 296.6;
  return <Abs x={GL} y={110} w={COLW}>
    <In t={t} at={287.8}><Kicker>{flip ? 'Start today' : 'Quick summary'}</Kicker></In>
    <div style={{height: 26}} />
    {!flip && <Stack gap={16}>{did.map(([k, l, at]) => <In key={l} t={t} at={at} dx={70} out={296.2}><Row k={k} label={l} size={34} done={t > at + 0.8} /></In>)}</Stack>}
    {flip && <Stack gap={20}>{doo.map(([n, l, sub, at]) => <In key={l} t={t} at={at} dx={70}><div style={{display: 'flex', alignItems: 'center', gap: 22, background: PAPER, borderRadius: 26, padding: 24, boxShadow: shadow}}>
      <div style={{width: 84, height: 84, borderRadius: 24, background: CLAY, color: '#fff', fontFamily: 'Pop', fontWeight: 800, fontSize: 46, display: 'grid', placeItems: 'center'}}>{n}</div>
      <div><Txt size={36} color={INK} weight={800}>{l}</Txt><Txt size={26}>{sub}</Txt></div></div></In>)}</Stack>}
    {flip && <div style={{marginTop: 30}}><In t={t} at={296.8}><Txt size={36} color={INK} weight={800}>You can start <span style={{color: CLAY}}>today.</span></Txt></In></div>}
  </Abs>;
};

const S_cta: React.FC<{t: number}> = ({t}) => {
  const typed = 'Which work will you automate?';
  const n = Math.floor(typed.length * ease(t, 304.8, 306.6));
  return <>
    <Abs x={70} y={300} w={520}>
      <In t={t} at={304.2} dy={60}><Card style={{padding: 30, boxShadow: shadowHi}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14}}><Tile k="comment" s={60} tone="clay" /><Txt size={28} color={INK} weight={800}>Comments</Txt></div>
        <div style={{marginTop: 20, padding: '18px 22px', borderRadius: 18, background: SAND}}><Txt size={30} color={INK} weight={700}>{typed.slice(0, n)}<span style={{color: CLAY, opacity: Math.floor(t * 3) % 2}}>|</span></Txt></div>
        <Sheen t={t} at={306.8} />
      </Card></In>
      <div style={{height: 24}} />
      <In t={t} at={307.8}><Txt size={32} color={INK} weight={800}>I read every comment.<br /><span style={{color: CLAY}}>Not my AI.</span></Txt></In>
    </Abs>
    <Abs x={1350} y={360} w={500}>
      <In t={t} at={310.2} dx={60}><Card dark style={{padding: 32}}>
        <Tile k="video" s={70} tone="clay" />
        <Txt size={34} color={BG} weight={800} style={{marginTop: 18}}>Want a deep-dive on one model?</Txt>
        <Txt size={26} color={CLAY2} style={{marginTop: 8}}>Tell me in the comments.</Txt>
      </Card></In>
    </Abs>
  </>;
};

// ---------------------------------------------------------------- timeline
const SCENES: Scene[] = [
  {a: 0.0, lay: 'L', ch: 'Intro', C: S_intro},
  {a: 4.1, lay: 'R', ch: 'Intro', C: S_automated},
  {a: 8.1, lay: 'G', ch: 'Intro', C: V2.S_tasks},
  {a: 13.8, lay: 'L', ch: 'Intro', C: V2.S_oneLine},
  {a: 19.8, lay: 'G', ch: 'Intro', C: V2.S_name},
  {a: 21.85, lay: 'R', ch: 'Intro', C: S_agenda},
  {a: 36.5, lay: 'G', ch: 'The problem', C: V2.S_who},
  {a: 42.15, lay: 'L', ch: 'The problem', C: V2.S_grind},
  {a: 50.3, lay: 'G', ch: 'The problem', C: V2.S_team},
  {a: 59.3, lay: 'C', ch: 'The problem', C: S_question},
  {a: 63.8, lay: 'R', ch: 'What is Muse', C: V2.S_yes},
  {a: 68.8, lay: 'G', ch: 'What is Muse', C: V2.S_chatgpt},
  {a: 73.9, lay: 'G', ch: 'What is Muse', C: V2.S_zomato},
  {a: 80.35, lay: 'G', ch: 'What is Muse', C: V2.S_connectors},
  {a: 83.9, lay: 'L', ch: 'What is Muse', C: V2.S_doesnt},
  {a: 99.9, lay: 'G', ch: 'What is Muse', C: V2.S_vs},
  {a: 102.95, lay: 'C', ch: 'Real examples', C: V2.S_examples},
  {a: 107.0, lay: 'R', ch: 'Real examples', C: V2.S_meeting},
  {a: 123.1, lay: 'G', ch: 'Real examples', C: V2.S_email},
  {a: 133.8, lay: 'L', ch: 'Real examples', C: V2.S_insta},
  {a: 147.6, lay: 'G', ch: 'Real examples', C: V2.S_food},
  {a: 155.2, lay: 'R', ch: 'Real examples', C: V2.S_audit},
  {a: 166.3, lay: 'G', ch: 'Real examples', C: V2.S_many},
  {a: 171.8, lay: 'L', ch: 'How it really works', C: V2.S_clear},
  {a: 190.0, lay: 'G', ch: 'How it really works', C: S_outcomes},
  {a: 196.9, lay: 'R', ch: 'How to earn', C: S_results},
  {a: 209.5, lay: 'G', ch: '3 earning models', C: V2.S_model1},
  {a: 226.0, lay: 'L', ch: '3 earning models', C: V2.S_model2},
  {a: 239.2, lay: 'G', ch: '3 earning models', C: V2.S_model3},
  {a: 256.7, lay: 'C', ch: '3 earning models', C: S_sellResults},
  {a: 264.1, lay: 'R', ch: 'Reality check', C: V2.S_truth},
  {a: 283.4, lay: 'G', ch: 'Reality check', C: V2.S_patience},
  {a: 287.7, lay: 'L', ch: 'Summary', C: V2.S_summary},
  {a: 304.0, lay: 'C', ch: 'Your turn', C: V2.S_cta},
];
const END = FRAMES / FPS;

// person framing (person.webm is 1080x1920; the laptop lid starts at ≥ 72% of its height)
const PH = 1600, PW = PH * 1080 / 1920, PTOP = 1092 - 0.722 * PH;
const CX: Record<Lay, number> = {L: 520, R: 1400, C: 960, G: 960};

const personState = (t: number) => {
  let i = 0;
  for (let k = 0; k < SCENES.length; k++) if (t >= SCENES[k].a) i = k;
  const cur = SCENES[i], prev = SCENES[Math.max(0, i - 1)];
  const p = i === 0 ? 1 : ease(t, cur.a - 0.1, cur.a + 0.6);
  const vis = (l: Lay) => (l === 'G' ? 0 : 1);
  // leaving to G: slide toward the nearer edge; arriving from G: come from the side we are going to
  const off = (l: Lay, other: Lay) => (l === 'G' ? (CX[other] < 960 ? -700 : CX[other] > 960 ? 2620 : 960) : CX[l]);
  const x0 = off(prev.lay, cur.lay), x1 = off(cur.lay, prev.lay);
  const cx = x0 + (x1 - x0) * p;
  const v = vis(prev.lay) + (vis(cur.lay) - vis(prev.lay)) * p;
  const sc = (cur.lay === 'C' ? 1.0 : 1) * (0.94 + 0.06 * v);
  return {cx, v, sc, i};
};

const Backdrop: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: BG}}>
    <AbsoluteFill style={{backgroundImage: 'radial-gradient(rgba(20,20,19,0.09) 1.5px, transparent 1.5px)', backgroundSize: '40px 40px', backgroundPosition: `${(t * 6) % 40}px ${(t * 3) % 40}px`, opacity: 0.6}} />
    <div style={{position: 'absolute', width: 900, height: 900, borderRadius: '50%', left: 1300 + Math.sin(t * 0.13) * 120, top: -450 + Math.cos(t * 0.11) * 80, background: 'radial-gradient(circle, rgba(217,119,87,0.10), transparent 65%)'}} />
    <div style={{position: 'absolute', width: 1000, height: 1000, borderRadius: '50%', left: -400 + Math.cos(t * 0.09) * 140, top: 500 + Math.sin(t * 0.12) * 90, background: 'radial-gradient(circle, rgba(232,230,220,0.9), transparent 65%)'}} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(255,255,255,0) 60%, rgba(20,20,19,0.06) 100%)'}} />
  </AbsoluteFill>
);

const PUNCH = [21.55, 64.25, 67.3, 105.3, 176.9, 201.4, 259.8, 296.7, 307.8];
const Person: React.FC<{t: number}> = ({t}) => {
  const {cx, v, sc, i} = personState(t);
  if (v <= 0.001) return null;
  const hs = SCENES[i].lay === 'C' ? 0.84 : 1;
  const breathe = 1 + 0.012 * Math.sin(t * 0.35);
  const punch = PUNCH.reduce((z, at) => z + 0.065 * ease(t, at, at + 0.22) * (1 - ease(t, at + 2.4, at + 3.0)), 0);
  return <>
    <div style={{position: 'absolute', left: cx - 400, top: 230, width: 800, height: 800, borderRadius: '50%', opacity: v,
      background: `radial-gradient(circle at 35% 30%, ${CLAY2}, ${CLAY} 72%)`, transform: `scale(${(0.7 + 0.3 * v) * breathe * hs})`, boxShadow: '0 50px 120px rgba(217,119,87,0.30)'}} />
    <div style={{position: 'absolute', left: cx - PW * 0.5, top: PTOP + (1 - v) * 60, width: PW, height: PH, opacity: Math.min(1, v * 1.5), transform: `scale(${sc * breathe * (1 + punch)})`, transformOrigin: '50% 28%'}}>
      <OffthreadVideo src={staticFile('clips/person.webm')} transparent muted style={{width: PW, height: PH, filter: 'drop-shadow(0 30px 40px rgba(20,20,19,0.20))'}} />
    </div>
  </>;
};

const Graphics: React.FC<{t: number}> = ({t}) => {
  const out: React.ReactNode[] = [];
  SCENES.forEach((s, i) => {
    const b = i + 1 < SCENES.length ? SCENES[i + 1].a : END + 1;
    if (t < s.a - 0.05 || t > b + 0.45) return;
    const o = 1 - ease(t, b - 0.05, b + 0.4);
    const C = s.C;
    const push = 1 + 0.025 * Math.min(1, Math.max(0, (t - s.a) / Math.max(1, b - s.a)));
    out.push(<AbsoluteFill key={i} style={{opacity: o, filter: o < 1 ? `blur(${(1 - o) * 10}px)` : undefined, transform: `translateY(${(1 - o) * -30}px) scale(${push})`}}><C t={t} /></AbsoluteFill>);
  });
  return <>{out}</>;
};

// Chapter tag (top-left) that swaps with a little slide when the chapter changes.
const Chapter: React.FC<{t: number}> = ({t}) => {
  const {i} = personState(t);
  const ch = SCENES[i].ch;
  let start = 0;
  for (let k = i; k >= 0; k--) { if (SCENES[k].ch !== ch) break; start = SCENES[k].a; }
  const p = sp(t, start + 0.2, 16);
  const n = Array.from(new Set(SCENES.map((s) => s.ch))).indexOf(ch) + 1;
  return <div style={{position: 'absolute', left: 60, top: 46, display: 'flex', alignItems: 'center', gap: 14, opacity: Math.min(1, p), transform: `translateX(${(1 - p) * -30}px)`}}>
    <div style={{fontFamily: 'Pop', fontWeight: 800, fontSize: 20, color: '#fff', background: INK, borderRadius: 10, padding: '4px 12px'}}>{String(n).padStart(2, '0')}</div>
    <div style={{fontFamily: 'Pop', fontWeight: 700, fontSize: 22, color: INK, letterSpacing: 1}}>{ch}</div>
  </div>;
};

const Progress: React.FC<{t: number}> = ({t}) => (
  <div style={{position: 'absolute', left: 0, bottom: 0, height: 6, width: `${(t / END) * 100}%`, background: CLAY, opacity: 0.85}} />
);

export const Film: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: BG}}>
      <style>{fontCss}</style>
      <Backdrop t={t} />
      <Person t={t} />
      <Graphics t={t} />
      <Chapter t={t} />
      <Progress t={t} />
      <Audio src={staticFile('audio/voice.wav')} />
    </AbsoluteFill>
  );
};
// silence unused-import lint for helpers kept for later tweaks
void interpolate; void Easing; void H;
