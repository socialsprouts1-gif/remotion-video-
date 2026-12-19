import React from 'react';
import {Img, staticFile} from 'remotion';
import {content} from './content';
import {C, ease, FONT, pt, rand} from './theme';
import {Bubble, Chip, Headline, Icon, IconName, Phone, Stage, useFilm} from './ui';

const D = content.demos;
const TASKS = content.tasks;
const pad2 = (i: number) => String(i + 1).padStart(2, '0');

// ---------------------------------------------------------------- the task card (920 x 260 design size)
export const CARD_W = 920;
export const CARD_H = 260;

const CardBack: React.FC<{i: number}> = ({i}) => (
  <div style={{position: 'absolute', inset: 0, borderRadius: 30, background: C.panel, border: `3px solid ${C.line}`, overflow: 'hidden', backfaceVisibility: 'hidden'}}>
    <div style={{position: 'absolute', inset: 0, background: `repeating-linear-gradient(135deg, transparent 0 22px, #232323 22px 26px)`}} />
    <div style={{position: 'absolute', left: 36, top: 30, fontFamily: FONT, fontWeight: 800, fontSize: 30, color: C.muted, letterSpacing: '0.1em'}}>#{pad2(i)}</div>
    <div style={{position: 'absolute', right: 40, top: '50%', marginTop: -50, width: 100, height: 100, borderRadius: 50, border: `4px solid ${C.lime}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 56, color: C.lime}}>?</div>
  </div>
);

const CardFront: React.FC<{i: number}> = ({i}) => {
  const tk = TASKS[i];
  return (
    <div style={{position: 'absolute', inset: 0, borderRadius: 30, background: C.panel, border: `3px solid ${C.lime}`, transform: 'rotateY(180deg)', backfaceVisibility: 'hidden', display: 'flex', alignItems: 'center', gap: 30, padding: '0 40px', boxSizing: 'border-box'}}>
      <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 132, color: C.lime, lineHeight: 1, letterSpacing: '-0.04em'}}>{pad2(i)}</div>
      <div style={{flex: 1, minWidth: 0}}>
        <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 52, color: C.text, lineHeight: 1.08}}>{tk.title}</div>
        <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 28, color: C.muted, marginTop: 8}}>{tk.sub}</div>
      </div>
      <div style={{width: 96, height: 96, borderRadius: 26, background: C.lime, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
        <Icon name={tk.icon as IconName} size={56} color={C.ink} stroke={2.4} />
      </div>
    </div>
  );
};

/** card at centre (cx, cy) in frame pixels, scale s, flip 0 (back) → 1 (front) */
export const Card: React.FC<{i: number; cx: number; cy: number; s: number; flip?: number; rot?: number; opacity?: number; z?: number}> = ({i, cx, cy, s, flip = 0, rot = 0, opacity = 1, z = 0}) => (
  <div style={{position: 'absolute', left: cx - CARD_W / 2, top: cy - CARD_H / 2, width: CARD_W, height: CARD_H, transform: `perspective(2200px) scale(${s}) rotate(${rot}deg) rotateY(${flip * 180}deg)`, transformStyle: 'preserve-3d', opacity, zIndex: z}}>
    <CardBack i={i} />
    <CardFront i={i} />
  </div>
);

// ---------------------------------------------------------------- 1. hook: face-down deck + counter
export const Hook: React.FC = () => {
  const {t, Q} = useFilm();
  const S = Q.S.hook;
  const c = pt(t, Q.counter, Q.counter + 0.35, ease.back);
  return (
    <>
      <Headline text={content.screen.hookTitle} t={t} at={S.start + 0.15} size={76} />
      {[4, 3, 2, 1, 0].map((i) => {
        const p = pt(t, S.start + 0.05 + (4 - i) * 0.07, S.start + 0.5 + (4 - i) * 0.07, ease.out);
        return <Card key={i} i={i} cx={540 + (i - 2) * 6} cy={980 - i * 26 - (1 - p) * 500} s={0.92 - i * 0.03} rot={(rand(i) - 0.5) * 7} opacity={p} />;
      })}
      <div style={{position: 'absolute', left: 870, top: 760, width: 150, height: 150, borderRadius: 75, background: C.lime, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 96, color: C.ink, transform: `scale(${c}) rotate(${(1 - c) * -40}deg)`, zIndex: 10}}>5</div>
    </>
  );
};

// ---------------------------------------------------------------- 2. intro: "AI AGENT" pushed off, cards slide forward
export const Intro: React.FC = () => {
  const {t, Q} = useFilm();
  const S = Q.S.intro;
  const push = pt(t, Q.pushAI, Q.pushAI + 0.55, ease.in);
  const fwd = pt(t, Q.slideCards - 0.1, Q.slideCards + 0.6, ease.out);
  const blockIn = pt(t, S.start, S.start + 0.35, ease.back);
  return (
    <>
      <Headline text={content.screen.hookTitle} t={t} at={S.start - 1} size={76} />
      {[4, 3, 2, 1, 0].map((i) => {
        const fan = (i - 2) * fwd;
        return <Card key={i} i={i} cx={540 + fan * 14 + (i - 2) * 6 * (1 - fwd)} cy={1160 - 180 * fwd - i * (26 - 8 * fwd)} s={0.62 + 0.3 * fwd - i * 0.03} rot={(rand(i) - 0.5) * 7 * (1 - fwd) + fan * 2.5} opacity={0.55 + 0.45 * fwd} />;
      })}
      {push < 1 && (
        <div style={{position: 'absolute', left: 140, top: 700, width: 800, height: 330, borderRadius: 34, background: C.text, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, transform: `translateX(${push * 1300}px) rotate(${push * 18}deg) scale(${0.85 + 0.15 * blockIn})`, opacity: blockIn, zIndex: 10}}>
          <Icon name="bot" size={110} color={C.ink} stroke={2} />
          <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 104, color: C.ink, letterSpacing: '0.02em', lineHeight: 1}}>{content.screen.aiBlock}</div>
          <div style={{position: 'absolute', right: -20, top: -26, opacity: pt(t, Q.pushAI - 0.25, Q.pushAI)}}>
            <Chip size={30} bg={C.lime}>{content.screen.aiLater}</Chip>
          </div>
        </div>
      )}
    </>
  );
};

// ---------------------------------------------------------------- task scenes: shared flip + move-up
const useTaskCard = (i: number) => {
  const {t, Q} = useFilm();
  const f = Q.flips[i];
  const flip = pt(t, f - 0.15, f + 0.35, ease.inOut);
  const up = pt(t, f + 0.45, f + 0.9, ease.inOut);
  const pop = flip > 0.5 ? 1 + 0.06 * Math.sin(Math.PI * pt(t, f + 0.1, f + 0.45)) : 1;
  return {
    card: <Card i={i} cx={540} cy={960 - 540 * up} s={(0.92 + 0.08 * up) * pop} flip={flip} z={5} />,
    demoAt: f + 0.8,
  };
};

const Demo: React.FC<{at: number; children: React.ReactNode}> = ({at, children}) => {
  const {t} = useFilm();
  const p = pt(t, at - 0.1, at + 0.35, ease.out);
  return <Stage style={{opacity: p}}><div style={{position: 'absolute', inset: 0, transform: `translateY(${(1 - p) * 40}px)`}}>{children}</div></Stage>;
};

// 3. first reply
export const T1: React.FC = () => {
  const {t, Q} = useFilm();
  const {card, demoAt} = useTaskCard(0);
  const lead = pt(t, Q.leadIn, Q.leadIn + 0.3, ease.back);
  const seen = pt(t, Q.seenClock, Q.seenClock + 0.3);
  const rival = pt(t, Q.rival, Q.rival + 0.35, ease.back);
  const auto = pt(t, Q.autoReply, Q.autoReply + 0.2, ease.back);
  const gone = pt(t, Q.autoReply - 0.15, Q.autoReply + 0.2);
  // the clock runs 2 hours between "aapne" and "woh"
  const run = pt(t, Q.seenClock, Q.rival, (x) => x) * (1 - gone);
  const mins = Math.round(run * 122);
  const clock = `${10 + Math.floor((2 + mins) / 60)}:${String((2 + mins) % 60).padStart(2, '0')}`;
  return (
    <>
      {card}
      <Demo at={demoAt}>
        <Phone w={540} h={600} name={D.leadName} sub="WhatsApp" avatarColor={C.text} style={{left: 0, top: 0}}>
          <div style={{paddingTop: 18}}>
            <div style={{textAlign: 'center', marginBottom: 12}}><Chip bg={C.panel2} color={C.muted} size={14}>Today</Chip></div>
            <Bubble side="in" p={lead} time="10:02 AM" size={22} maxW={400}>{D.leadMsg}</Bubble>
            {auto > 0 ? (
              <Bubble side="out" p={auto} time="10:02 AM" ticks size={22} maxW={400}>{D.autoReply}</Bubble>
            ) : (
              <div style={{padding: '0 18px', opacity: seen, display: 'flex', alignItems: 'center', gap: 8, fontFamily: FONT, fontWeight: 600, fontSize: 18, color: C.muted}}>
                <Icon name="ticks" size={22} color={C.muted} /> Seen · no reply
              </div>
            )}
          </div>
          {auto > 0 && (
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 30, display: 'flex', justifyContent: 'center', opacity: auto}}>
              <Chip size={24}><Icon name="bolt" size={26} color={C.ink} />Auto-reply · 0 sec</Chip>
            </div>
          )}
        </Phone>
        {/* the clock that keeps spinning */}
        <div style={{position: 'absolute', left: 590, top: 10, width: 300, opacity: seen * (1 - gone), transform: `scale(${0.9 + 0.1 * seen})`}}>
          <svg width={220} height={220} viewBox="0 0 220 220" style={{display: 'block', margin: '0 auto'}}>
            <circle cx={110} cy={110} r={96} fill={C.panel} stroke={C.text} strokeWidth={8} />
            <line x1={110} y1={110} x2={110} y2={60} stroke={C.text} strokeWidth={9} strokeLinecap="round" transform={`rotate(${run * 60 + 60} 110 110)`} />
            <line x1={110} y1={110} x2={110} y2={34} stroke={C.lime} strokeWidth={6} strokeLinecap="round" transform={`rotate(${run * 720} 110 110)`} />
            <circle cx={110} cy={110} r={10} fill={C.lime} />
          </svg>
          <div style={{textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 52, color: C.text, marginTop: 8}}>{clock}</div>
          <div style={{textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 24, color: C.muted}}>still no reply...</div>
        </div>
        {/* the competitor gets there first */}
        <div style={{position: 'absolute', left: 570, top: 400, width: 330, borderRadius: 26, background: C.panel, border: `2px solid ${C.line}`, padding: 18, boxSizing: 'border-box', opacity: Math.min(1, rival * 2) * (1 - gone), transform: `translateX(${(1 - rival) * 80}px) rotate(${(1 - rival) * 6}deg)`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12}}>
            <div style={{width: 38, height: 38, borderRadius: 19, background: C.muted, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 18, color: C.ink}}>C</div>
            <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 21, color: C.text}}>{D.rivalName}</div>
          </div>
          <div style={{background: C.panel2, borderRadius: 14, padding: '10px 14px', fontFamily: FONT, fontWeight: 500, fontSize: 20, color: C.text, lineHeight: 1.3}}>
            {D.rivalMsg}
            <div style={{fontSize: 13, color: C.muted, textAlign: 'right', marginTop: 4}}>10:03 AM</div>
          </div>
          <div style={{marginTop: 12, fontFamily: FONT, fontWeight: 700, fontSize: 19, color: C.muted, textAlign: 'center'}}>Replied first. Got the lead.</div>
        </div>
      </Demo>
    </>
  );
};

// 4. appointment reminders
export const T2: React.FC = () => {
  const {t, Q} = useFilm();
  const {card, demoAt} = useTaskCard(1);
  const sched = pt(t, Q.scheduled, Q.scheduled + 0.45, ease.out);
  const ringT = Math.max(0, t - Q.rings);
  const calls = t > Q.rings ? Math.min(12, 1 + Math.floor(ringT / 0.22)) : 0;
  const names = ['Rahul', 'Sneha', 'Amit', 'Pooja', 'Karan', 'Neha'];
  return (
    <>
      {card}
      <Demo at={demoAt}>
        {/* the daily calling routine */}
        <div style={{position: 'absolute', inset: 0, opacity: 1 - sched, transform: `scale(${1 - 0.15 * sched})`}}>
          <div style={{position: 'absolute', left: 0, top: 40, width: 380, height: 380, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            {[0, 1, 2].map((k) => {
              const r = ((ringT * 1.6 + k / 3) % 1);
              return t > Q.rings ? <div key={k} style={{position: 'absolute', width: 200, height: 200, borderRadius: 100, border: `4px solid ${C.text}`, transform: `scale(${1 + r * 0.8})`, opacity: 0.6 * (1 - r)}} /> : null;
            })}
            <div style={{width: 200, height: 200, borderRadius: 100, background: C.text, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${t > Q.rings ? Math.sin(ringT * 40) * 12 : 0}deg)`}}>
              <Icon name="phone" size={100} color={C.ink} stroke={2.2} />
            </div>
          </div>
          <div style={{position: 'absolute', left: 0, top: 460, width: 380, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 56, color: C.text}}>Call #{Math.max(1, calls)}</div>
          <div style={{position: 'absolute', left: 0, top: 540, width: 380, textAlign: 'center', fontFamily: FONT, fontWeight: 600, fontSize: 26, color: C.muted}}>Roz. Har din.</div>
          <div style={{position: 'absolute', left: 420, top: 40, width: 480}}>
            {names.map((nm, i) => {
              const p = pt(t, Q.rings + i * 0.22, Q.rings + i * 0.22 + 0.25, ease.out);
              return (
                <div key={i} style={{height: 96, marginBottom: 14, borderRadius: 22, background: C.panel, display: 'flex', alignItems: 'center', gap: 16, padding: '0 22px', opacity: p, transform: `translateX(${(1 - p) * 40}px)`}}>
                  <Icon name="phone" size={34} color={C.muted} />
                  <div style={{fontFamily: FONT}}>
                    <div style={{fontWeight: 700, fontSize: 26, color: C.text}}>Calling {nm}...</div>
                    <div style={{fontWeight: 500, fontSize: 19, color: C.muted}}>"Kal aana hai na?"</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        {/* one scheduled message replaces all of it */}
        <div style={{position: 'absolute', left: 60, top: 70, width: 780, opacity: sched, transform: `translateY(${(1 - sched) * 60}px) scale(${0.9 + 0.1 * sched})`}}>
          <div style={{display: 'flex', justifyContent: 'center', marginBottom: 26}}>
            <div style={{width: 150, height: 150, borderRadius: 40, background: C.lime, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Icon name="clock" size={92} color={C.ink} stroke={2.2} />
            </div>
          </div>
          <div style={{borderRadius: 30, background: C.panel, border: `3px solid ${C.lime}`, padding: 30}}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18}}>
              <Chip size={22}>Scheduled · daily 6 PM</Chip>
              <span style={{fontFamily: FONT, fontWeight: 600, fontSize: 20, color: C.muted}}>to all bookings</span>
            </div>
            <div style={{background: C.bubbleOut, borderRadius: 18, padding: '18px 22px', fontFamily: FONT, fontWeight: 600, fontSize: 32, color: C.text, lineHeight: 1.3}}>{D.reminderMsg}</div>
            <div style={{display: 'flex', gap: 14, marginTop: 16}}>
              {['Haan, aaunga', 'Reschedule'].map((b, i) => (
                <div key={b} style={{flex: 1, height: 70, borderRadius: 16, background: i === 0 ? C.lime : C.panel2, color: i === 0 ? C.ink : C.lime, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 26}}>{b}</div>
              ))}
            </div>
          </div>
        </div>
      </Demo>
    </>
  );
};

// 5. payment reminders, with a shrugging bot
const Bot: React.FC<{shrug: number; t: number}> = ({shrug, t}) => {
  const bob = Math.sin(t * 3) * 4;
  const sh = shrug;
  // arms: idle hang down → shrug (forearms up, palms out)
  const upper = 60 - 110 * sh; // degrees from straight down
  const fore = -90 * sh;
  const arm = (side: 1 | -1) => (
    <g transform={`translate(${150 + side * 72} ${215 - 14 * sh}) scale(${side} 1) rotate(${-upper})`}>
      <line x1={0} y1={0} x2={0} y2={62} stroke={C.text} strokeWidth={16} strokeLinecap="round" />
      <g transform={`translate(0 62) rotate(${fore})`}>
        <line x1={0} y1={0} x2={0} y2={54} stroke={C.text} strokeWidth={16} strokeLinecap="round" />
        <circle cx={0} cy={62} r={14} fill={C.lime} />
      </g>
    </g>
  );
  return (
    <svg width={300} height={420} viewBox="0 0 300 420" style={{overflow: 'visible', transform: `translateY(${bob}px)`}}>
      {arm(1)}
      {arm(-1)}
      <rect x={82} y={200} width={136} height={150} rx={30} fill={C.panel} stroke={C.text} strokeWidth={8} />
      <rect x={118} y={250} width={64} height={18} rx={9} fill={C.lime} />
      <g transform={`translate(150 130) rotate(${-10 * sh}) translate(0 ${-12 * sh})`}>
        <line x1={0} y1={-70} x2={0} y2={-100} stroke={C.text} strokeWidth={7} />
        <circle cx={0} cy={-106} r={11} fill={C.lime} />
        <rect x={-88} y={-70} width={176} height={130} rx={34} fill={C.panel} stroke={C.text} strokeWidth={8} />
        {sh < 0.5 ? (
          <>
            <circle cx={-34} cy={-8} r={13} fill={C.lime} />
            <circle cx={34} cy={-8} r={13} fill={C.lime} />
          </>
        ) : (
          <>
            <path d="M-48 -2 L-34 -16 L-20 -2" fill="none" stroke={C.lime} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M20 -2 L34 -16 L48 -2" fill="none" stroke={C.lime} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
        <path d={sh < 0.5 ? 'M-24 28 L24 28' : 'M-26 22 Q0 40 26 22'} fill="none" stroke={C.text} strokeWidth={7} strokeLinecap="round" />
      </g>
    </svg>
  );
};

export const T3: React.FC = () => {
  const {t, Q} = useFilm();
  const {card, demoAt} = useTaskCard(2);
  const rupee = pt(t, Q.rupee, Q.rupee + 0.3, ease.back);
  const sw = t - Q.shrug;
  const shrug = sw < 0 ? 0 : sw < 0.25 ? ease.back(sw / 0.25) : sw < 1.3 ? 1 : 1 - pt(t, Q.shrug + 1.3, Q.shrug + 1.6);
  return (
    <>
      {card}
      <Demo at={demoAt}>
        <Phone w={520} h={560} name="Mehta Traders" sub="Pending: ₹ 4,500" avatarColor={C.text} style={{left: 0, top: 0}}>
          <div style={{paddingTop: 22}}>
            <div style={{textAlign: 'center', marginBottom: 14}}><Chip bg={C.panel2} color={C.muted} size={14}>Auto · due date +2 days</Chip></div>
            <Bubble side="out" p={rupee} time="10:00 AM" ticks size={23} maxW={420}>
              <div style={{display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8}}>
                <div style={{width: 44, height: 44, borderRadius: 22, background: C.lime, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 26, color: C.ink}}>₹</div>
                <span style={{fontWeight: 800, fontSize: 26}}>Payment reminder</span>
              </div>
              {D.paymentMsg}
            </Bubble>
            {rupee > 0 && (
              <div style={{display: 'flex', justifyContent: 'flex-end', padding: '0 14px', opacity: pt(t, Q.rupee + 0.3, Q.rupee + 0.6)}}>
                <div style={{width: 420, height: 64, borderRadius: 14, background: C.lime, color: C.ink, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 24}}>Pay now</div>
              </div>
            )}
          </div>
        </Phone>
        <div style={{position: 'absolute', left: 560, top: 60, width: 340, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
          <Bot shrug={shrug} t={t} />
          <div style={{marginTop: 20, opacity: pt(t, Q.shrug, Q.shrug + 0.3), transform: `scale(${0.8 + 0.2 * pt(t, Q.shrug, Q.shrug + 0.3, ease.back)})`}}>
            <Chip size={26} bg={C.panel2} color={C.text}>Awkward? Nahi.</Chip>
          </div>
        </div>
      </Demo>
    </>
  );
};

// 6. google review
export const T4: React.FC = () => {
  const {t, Q} = useFilm();
  const {card, demoAt} = useTaskCard(3);
  const paid = pt(t, Q.paid, Q.paid + 0.3, ease.back);
  const wait = pt(t, Q.paid + 0.35, Q.paid + 0.7);
  const link = pt(t, Q.reviewLink, Q.reviewLink + 0.3, ease.back);
  return (
    <>
      {card}
      <Demo at={demoAt}>
        <div style={{position: 'absolute', left: 60, top: 0, width: 780, height: 150, borderRadius: 28, background: C.panel, border: `3px solid ${C.lime}`, display: 'flex', alignItems: 'center', gap: 22, padding: '0 30px', boxSizing: 'border-box', opacity: Math.min(1, paid * 2), transform: `scale(${0.85 + 0.15 * paid})`}}>
          <div style={{width: 84, height: 84, borderRadius: 42, background: C.lime, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <Icon name="check" size={52} color={C.ink} stroke={3.2} />
          </div>
          <div style={{fontFamily: FONT}}>
            <div style={{fontWeight: 800, fontSize: 44, color: C.text}}>{D.paymentIn}</div>
            <div style={{fontWeight: 500, fontSize: 22, color: C.muted}}>Payment done</div>
          </div>
        </div>
        <div style={{position: 'absolute', left: 0, top: 168, width: 900, height: 110, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18, opacity: wait}}>
          <div style={{width: 4, height: 90, background: `linear-gradient(${C.lime}, ${C.line})`}} />
          <Chip size={26} bg={C.panel2} color={C.text}><Icon name="clock" size={28} color={C.lime} />+2 ghante</Chip>
        </div>
        <div style={{position: 'absolute', left: 60, top: 296, width: 780, borderRadius: 28, background: C.panel, padding: 26, boxSizing: 'border-box', opacity: Math.min(1, link * 2), transform: `translateY(${(1 - link) * 40}px)`}}>
          <div style={{background: C.bubbleOut, borderRadius: 18, padding: '18px 22px', fontFamily: FONT, fontWeight: 600, fontSize: 31, color: C.text, lineHeight: 1.3}}>
            {D.reviewMsg}
            <div style={{marginTop: 10, display: 'inline-flex', alignItems: 'center', gap: 10, color: C.lime, fontWeight: 700, fontSize: 27}}>
              <Icon name="star" size={28} color={C.lime} /> Google review link
            </div>
          </div>
        </div>
        <div style={{position: 'absolute', left: 0, top: 560, width: 900, display: 'flex', justifyContent: 'center', gap: 22}}>
          {[0, 1, 2, 3, 4].map((k) => {
            const s = pt(t, Q.stars + k * 0.16, Q.stars + k * 0.16 + 0.25, ease.back);
            return (
              <svg key={k} width={130} height={130} viewBox="0 0 24 24" style={{transform: `scale(${0.85 + 0.15 * s}) rotate(${(1 - s) * -30}deg)`}}>
                <path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.5 1.1 6.4L12 17.3l-5.8 3 1.1-6.4-4.7-4.5 6.5-.9z" fill={s > 0.1 ? C.lime : 'none'} stroke={s > 0.1 ? C.lime : C.line} strokeWidth={1.4} strokeLinejoin="round" opacity={0.35 + 0.65 * Math.max(s, 0.001)} />
              </svg>
            );
          })}
        </div>
      </Demo>
    </>
  );
};

// 7. daily sales report
export const T5: React.FC = () => {
  const {t, Q} = useFilm();
  const {card, demoAt} = useTaskCard(4);
  const xl = pt(t, Q.excel, Q.excel + 0.35, ease.back);
  const close = pt(t, Q.excelClose + 0.1, Q.excelClose + 0.55, ease.in);
  const nt = pt(t, Q.notif, Q.notif + 0.5, ease.out);
  const sm = D.summary;
  const bars = [0.45, 0.6, 0.5, 0.8, 0.7, 0.9, 1];
  return (
    <>
      {card}
      <Demo at={demoAt}>
        {close < 1 && (
          <div style={{position: 'absolute', left: 40, top: 40, width: 820, height: 560, borderRadius: 20, background: '#E9E9E6', overflow: 'hidden', opacity: Math.min(1, xl * 2) * (1 - close), transform: `scale(${(0.85 + 0.15 * xl) * (1 - 0.85 * close)})`, transformOrigin: '50% 50%'}}>
            <div style={{height: 56, background: C.panel2, display: 'flex', alignItems: 'center', padding: '0 18px', gap: 10}}>
              <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 22, color: C.text, flex: 1}}>{D.salesFile}</div>
              <span style={{fontFamily: FONT, fontWeight: 600, fontSize: 18, color: C.muted, marginRight: 12}}>11:48 PM</span>
              <div style={{width: 40, height: 40, borderRadius: 10, background: t > Q.excelClose ? C.lime : C.panel, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <Icon name="x" size={24} color={t > Q.excelClose ? C.ink : C.text} stroke={3} />
              </div>
            </div>
            <div style={{display: 'grid', gridTemplateColumns: '60px repeat(4, 1fr)'}}>
              {Array.from({length: 9 * 5}).map((_, k) => {
                const r = Math.floor(k / 5), c = k % 5;
                const head = r === 0;
                const txt = head ? ['', 'Date', 'Item', 'Qty', 'Amount'][c] : c === 0 ? String(r) : c === 1 ? `${r + 10}/12` : c === 2 ? ['Hair spa', 'Facial', 'Cut', 'Colour'][r % 4] : c === 3 ? String(1 + ((r * 7) % 5)) : `₹ ${(r * 1370) % 4000 + 600}`;
                return (
                  <div key={k} style={{height: 54, borderRight: '1px solid #CFCFCB', borderBottom: '1px solid #CFCFCB', background: head ? '#D7D7D2' : c === 0 ? '#DDDDD8' : '#F4F4F1', fontFamily: FONT, fontWeight: head ? 700 : 500, fontSize: 20, color: '#333', display: 'flex', alignItems: 'center', padding: '0 10px'}}>{txt}</div>
                );
              })}
            </div>
          </div>
        )}
        {/* morning notification */}
        <Phone w={620} h={740} header={false} style={{left: 140, top: 0, opacity: pt(t, Q.excelClose + 0.4, Q.excelClose + 0.8)}}>
          <div style={{position: 'absolute', inset: 0, padding: '60px 22px 0'}}>
            <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 92, color: C.text, textAlign: 'center', lineHeight: 1}}>9:00</div>
            <div style={{fontFamily: FONT, fontWeight: 500, fontSize: 20, color: C.muted, textAlign: 'center', marginBottom: 26}}>Good morning</div>
            <div style={{borderRadius: 24, background: C.panel, padding: 22, opacity: nt, transform: `translateY(${(nt - 1) * 140}px)`}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14}}>
                <div style={{width: 40, height: 40, borderRadius: 12, background: C.lime, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Icon name="chat" size={26} color={C.ink} stroke={2} /></div>
                <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 22, color: C.text, flex: 1}}>WhatsApp · {sm.title}</div>
                <span style={{fontFamily: FONT, fontSize: 16, color: C.muted}}>now</span>
              </div>
              <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 52, color: C.lime, lineHeight: 1.05}}>{sm.sales}</div>
              <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 24, color: C.text, marginTop: 6}}>{sm.orders} · {sm.top}</div>
              <div style={{display: 'flex', alignItems: 'flex-end', gap: 12, height: 110, marginTop: 16}}>
                {bars.map((b, k) => {
                  const g = pt(t, Q.notif + 0.4 + k * 0.06, Q.notif + 0.8 + k * 0.06, ease.out);
                  return <div key={k} style={{flex: 1, height: `${b * 100 * g}%`, borderRadius: 8, background: k === bars.length - 1 ? C.lime : '#4A4A4A'}} />;
                })}
              </div>
            </div>
          </div>
        </Phone>
      </Demo>
    </>
  );
};

// ---------------------------------------------------------------- payoff: cards join into one workflow
export const Payoff: React.FC = () => {
  const {t, Q} = useFilm();
  const S = Q.S.payoff;
  const join = pt(t, Q.chain, Q.chain + 0.7, ease.inOut);
  const NODE_W = 640, NODE_H = 112, GAP = 36;
  const x0 = (900 - NODE_W) / 2;
  const y = (i: number) => 20 + i * (NODE_H + GAP);
  // the pulse loops down the chain
  const pulseT = t - Q.pulse;
  const loop = pulseT > 0 ? (pulseT / 1.6) % 1 : -1;
  const pulseY = loop >= 0 ? y(0) + NODE_H / 2 + loop * (y(4) - y(0)) : -999;
  return (
    <>
      <Headline text={content.screen.payoffTitle} small={content.screen.payoffSmall} t={t} at={S.start + 0.15} size={84} />
      <Stage>
        {/* connectors */}
        <svg width={900} height={740} style={{position: 'absolute', inset: 0}}>
          {[0, 1, 2, 3].map((i) => {
            const p = pt(t, Q.chain + 0.5 + i * 0.1, Q.chain + 0.8 + i * 0.1);
            const ya = y(i) + NODE_H, yb = y(i + 1);
            return <line key={i} x1={450} y1={ya} x2={450} y2={ya + (yb - ya) * p} stroke={C.lime} strokeWidth={5} strokeLinecap="round" />;
          })}
          {loop >= 0 && <circle cx={450} cy={pulseY} r={16} fill={C.lime} />}
          {loop >= 0 && <circle cx={450} cy={pulseY} r={30} fill={C.lime} opacity={0.25} />}
        </svg>
        {TASKS.map((tk, i) => {
          // start scattered (where the cards were), end in the chain
          const sx = (rand(i * 3) - 0.5) * 500, sy = (rand(i * 5 + 1) - 0.5) * 400, sr = (rand(i) - 0.5) * 30;
          const lit = loop >= 0 && Math.abs(pulseY - (y(i) + NODE_H / 2)) < 60;
          const inP = pt(t, S.start + i * 0.06, S.start + 0.4 + i * 0.06, ease.out);
          return (
            <div key={i} style={{position: 'absolute', left: x0, top: y(i), width: NODE_W, height: NODE_H, borderRadius: 24, background: C.panel, border: `3px solid ${lit || join < 1 ? C.lime : C.line}`, display: 'flex', alignItems: 'center', gap: 20, padding: '0 22px', boxSizing: 'border-box', opacity: inP, transform: `translate(${sx * (1 - join)}px, ${sy * (1 - join)}px) rotate(${sr * (1 - join)}deg) scale(${lit ? 1.04 : 1})`}}>
              <div style={{width: 72, height: 72, borderRadius: 20, background: C.lime, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                <Icon name={tk.icon as IconName} size={42} color={C.ink} stroke={2.4} />
              </div>
              <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 32, color: C.text, flex: 1}}>{tk.title}</div>
              <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 28, color: C.muted}}>{pad2(i)}</div>
              {/* n8n-style handles */}
              <div style={{position: 'absolute', left: NODE_W / 2 - 9, top: -10, width: 14, height: 14, borderRadius: 7, background: C.base, border: `3px solid ${C.lime}`, opacity: i ? join : 0}} />
              <div style={{position: 'absolute', left: NODE_W / 2 - 9, bottom: -10, width: 14, height: 14, borderRadius: 7, background: C.base, border: `3px solid ${C.lime}`, opacity: i < 4 ? join : 0}} />
            </div>
          );
        })}
      </Stage>
    </>
  );
};

// ---------------------------------------------------------------- CTA: cards fan out with numbers, comment prompt, logo
export const Cta: React.FC = () => {
  const {t, Q} = useFilm();
  const S = Q.S.cta;
  const fan = pt(t, Q.fan, Q.fan + 0.7, ease.out);
  const cm = pt(t, Q.comment, Q.comment + 0.35, ease.back);
  const pulse = t > Q.comment + 0.4 ? 1 + 0.04 * Math.sin((t - Q.comment) * 7) : 1;
  return (
    <>
      <Img src={staticFile('brand/neuraxine.png')} style={{position: 'absolute', right: 56, top: 262, width: 120, opacity: pt(t, S.start + 0.2, S.start + 0.6)}} />
      <Headline text={content.screen.ctaTitle} t={t} at={S.start + 0.15} size={70} r={{x: 80, y: 380, w: 920, h: 190}} />
      <Stage>
        {TASKS.map((tk, i) => {
          const a = (i - 2) * 8 * fan;
          const cx = 450 + (i - 2) * 172 * fan;
          const cy = 330 + Math.abs(i - 2) * 22 * fan;
          return (
            <div key={i} style={{position: 'absolute', left: cx - 100, top: cy - 160, width: 200, height: 300, borderRadius: 26, background: C.panel, border: `3px solid ${C.lime}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, padding: 14, boxSizing: 'border-box', transform: `rotate(${a}deg)`, transformOrigin: '50% 100%', opacity: pt(t, S.start, S.start + 0.3)}}>
              <div style={{fontFamily: FONT, fontWeight: 800, fontSize: 120, color: C.lime, lineHeight: 1}}>{i + 1}</div>
              <div style={{fontFamily: FONT, fontWeight: 700, fontSize: 21, color: C.text, textAlign: 'center', lineHeight: 1.2}}>{tk.title}</div>
            </div>
          );
        })}
        <div style={{position: 'absolute', left: 0, top: 590, width: 900, display: 'flex', justifyContent: 'center', opacity: Math.min(1, cm * 2), transform: `scale(${(0.8 + 0.2 * cm) * pulse})`}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '22px 40px', borderRadius: 60, background: C.lime}}>
            <Icon name="chat" size={52} color={C.ink} stroke={2.2} />
            <span style={{fontFamily: FONT, fontWeight: 800, fontSize: 44, color: C.ink}}>{content.screen.ctaComment}</span>
          </div>
        </div>
      </Stage>
    </>
  );
};
