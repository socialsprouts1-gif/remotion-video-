// One continuous stage: the customers (a grid of phones), the store, and (from THE RIGHT WAY) the AI bot stay on
// screen while the side panel and step label change with the narration. Everything is a function of global frame g.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {AudienceCard, Bot, IgDot, Mark, StoreCard, WaDot} from './Art';
import {C, FONT, LABEL, S, SCENE_IDS, SCENES, SceneId, lineAt, sceneAt, wordAt} from './config';
import {ease, mix, prog, rand} from './lib/anim';

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const blinkAt = (g: number, seed: number) => {
  const p = (g + seed * 37) % 97;
  return p < 4 ? Math.sin((p / 4) * Math.PI) : 0;
};
const win = (g: number, id: SceneId) => {
  const i = SCENE_IDS.indexOf(id);
  const nxt = SCENE_IDS[i + 1];
  const a = prog(g, S(id), 12, ease.out);
  const b = nxt ? prog(g, S(nxt), 8, ease.in) : 0;
  return a * (1 - b);
};
const shadow = '0 18px 50px rgba(40,30,90,0.10), 0 2px 6px rgba(40,30,90,0.06)';
const fmt = (n: number) => Math.round(n).toLocaleString('en-IN');

const Pill: React.FC<{text: string; tone?: 'violet' | 'ink' | 'green' | 'red'}> = ({text, tone = 'violet'}) => {
  const bg = {violet: C.violet, ink: C.ink, green: C.green, red: C.red}[tone];
  return <div style={{display: 'inline-block', padding: '10px 22px', borderRadius: 999, background: bg, color: '#fff', fontFamily: FONT.sans, fontWeight: 700, fontSize: 22, letterSpacing: 2.5}}>{text}</div>;
};
const pop = (g: number, at: number, d = 12) => {
  const p = prog(g, at, d, ease.out);
  return {opacity: clamp01(p * 2), transform: `translateY(${(1 - p) * 26}px) scale(${mix(p, 0.92, 1)})`};
};
const Ico: React.FC<{d: string; color?: string}> = ({d, color = C.violet}) => (
  <svg width={26} height={26} viewBox="0 0 24 24">
    <path d={d} fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const I = {
  check: 'M5 12l5 5 9-10',
  x: 'M6 6l12 12M18 6L6 18',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  warn: 'M12 3l10 18H2zM12 10v5M12 18v.5',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z M8.5 12l2.5 2.5 4.5-5',
  doc: 'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5',
  users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 11a3 3 0 1 0 0-6M22 21c0-3-2-5-5-5',
};
const Bubble: React.FC<{g: number; at: number; icon: React.ReactNode; title: string; sub?: string; tone?: string; strike?: number}> = ({g, at, icon, title, sub, tone, strike = 0}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '14px 18px', borderRadius: 20, background: '#fff', border: `2px solid ${tone ?? C.line}`, boxShadow: '0 6px 18px rgba(40,30,90,0.06)', ...pop(g, at)}}>
    <div style={{width: 46, height: 46, borderRadius: 14, background: C.lav, display: 'grid', placeItems: 'center', flexShrink: 0}}>{icon}</div>
    <div style={{position: 'relative'}}>
      <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 25, color: strike > 0.5 ? C.muted : C.ink}}>{title}</div>
      {sub && <div style={{fontFamily: FONT.sans, fontWeight: 500, fontSize: 19, color: C.muted, marginTop: 2}}>{sub}</div>}
      {strike > 0 && <div style={{position: 'absolute', left: 0, top: 17, height: 4, width: `${strike * 100}%`, background: C.red, borderRadius: 2}} />}
    </div>
  </div>
);
const Head: React.FC<{text: string}> = ({text}) => <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 19, letterSpacing: 2.5, color: C.muted, marginBottom: 16}}>{text}</div>;

const NAMES = ['Riya', 'Aman', 'Neha', 'Kabir', 'Sara'];

// ── panel contents ───────────────────────────────────────────────────────────────────────────────────────
const Panels: React.FC<{g: number}> = ({g}) => {
  const items: [SceneId, React.ReactNode][] = [];
  const contacts = prog(g, S('scene') + 6, wordAt('scene', 0, 9) - S('scene'), ease.inOut);
  items.push([
    'scene',
    <div>
      <Head text="CONTACT LIST" />
      <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 64, color: C.ink, letterSpacing: -2}}>{fmt(contacts * 5000)}</div>
      <div style={{fontFamily: FONT.sans, fontWeight: 600, fontSize: 21, color: C.muted, marginBottom: 14}}>customers ke numbers</div>
      {NAMES.slice(0, 4).map((n, i) => (
        <div key={n} style={{display: 'flex', alignItems: 'center', gap: 12, padding: '8px 0', borderTop: `1px solid ${C.line}`, ...pop(g, S('scene') + 10 + i * 6)}}>
          <div style={{width: 34, height: 34, borderRadius: 17, background: C.lav, display: 'grid', placeItems: 'center', fontFamily: FONT.sans, fontWeight: 700, fontSize: 16, color: C.violet}}>{n[0]}</div>
          <div style={{fontFamily: FONT.sans, fontWeight: 600, fontSize: 22, color: C.ink}}>{n}</div>
          <div style={{marginLeft: 'auto', fontFamily: FONT.sans, fontWeight: 500, fontSize: 18, color: C.muted}}>+91 98•••••{20 + i * 13}</div>
        </div>
      ))}
    </div>,
  ]);
  // PROBLEM: manual is slow, spam gets banned
  const hrs = Math.min(14, (g - S('problem')) / 6);
  const ban = prog(g, wordAt('problem', 1, 7) - 2, 8, ease.out);
  items.push([
    'problem',
    <div style={{display: 'flex', flexDirection: 'column', gap: 14}}>
      <Head text="THE WRONG WAY" />
      <div style={{padding: '16px 20px', borderRadius: 20, background: '#FFF6EC', border: '2px solid #F5B75B', ...pop(g, S('problem') + 2)}}>
        <div style={{fontFamily: FONT.sans, fontWeight: 600, fontSize: 20, color: '#B0731C'}}>5,000 msgs, ek ek karke</div>
        <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 50, color: '#B0731C', letterSpacing: -1}}>{hrs.toFixed(0)} ghante+</div>
      </div>
      <div style={{position: 'relative', padding: '16px 20px', borderRadius: 20, background: '#FFF1F1', border: `2px solid ${C.red}`, ...pop(g, lineAt('problem', 1))}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
          <Ico d={I.warn} color={C.red} />
          <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 24, color: C.red}}>Personal number se blast</div>
        </div>
        <div style={{fontFamily: FONT.sans, fontWeight: 500, fontSize: 19, color: C.muted, marginTop: 4}}>Log report karte hain → number block</div>
        {ban > 0 && (
          <div style={{position: 'absolute', right: 18, top: -18, padding: '6px 16px', border: `4px solid ${C.red}`, borderRadius: 10, color: C.red, fontFamily: FONT.display, fontWeight: 900, fontSize: 34, letterSpacing: 3, background: '#fff', transform: `rotate(-10deg) scale(${mix(ban, 1.8, 1)})`, opacity: ban}}>BANNED</div>
        )}
      </div>
    </div>,
  ]);
  // THE RIGHT WAY
  items.push([
    'fix',
    <div style={{display: 'flex', flexDirection: 'column', gap: 14}}>
      <Head text="THE RIGHT WAY" />
      <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '16px 18px', borderRadius: 20, background: '#E9FBF0', border: `2px solid ${C.wa}`, ...pop(g, wordAt('fix', 0, 3))}}>
        <WaDot size={44} />
        <div>
          <div style={{fontFamily: FONT.sans, fontWeight: 800, fontSize: 25, color: C.ink}}>WhatsApp Business API</div>
          <div style={{fontFamily: FONT.sans, fontWeight: 500, fontSize: 19, color: C.muted}}>Official · verified business</div>
        </div>
      </div>
      <Bubble g={g} at={wordAt('fix', 0, 7)} icon={<Ico d={I.doc} />} title="Approved template" sub="Meta se pre-approved" />
      <Bubble g={g} at={wordAt('fix', 0, 7) + 10} icon={<Ico d={I.shield} color={C.green} />} title="Number safe" sub="Rules ke andar, no ban" />
    </div>,
  ]);
  // STEP 1: opt-in list
  const rows: [string, boolean][] = [['Riya', true], ['Aman', true], ['Unknown no.', false], ['Neha', true]];
  items.push([
    'list',
    <div>
      <Head text="AUDIENCE · OPT-IN ONLY" />
      {rows.map(([n, ok], i) => {
        const at = lineAt('list', 0) + 4 + i * 8;
        const judged = g >= wordAt('list', 0, 6) + i * 3;
        return (
          <div key={n} style={{display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', marginBottom: 10, borderRadius: 16, border: `2px solid ${judged ? (ok ? C.green : C.red) : C.line}`, background: judged && !ok ? '#FFF6F6' : '#fff', ...pop(g, at), opacity: (judged && !ok ? 0.6 : 1) * pop(g, at).opacity}}>
            <div style={{width: 36, height: 36, borderRadius: 18, background: C.lav, display: 'grid', placeItems: 'center', fontFamily: FONT.sans, fontWeight: 700, fontSize: 16, color: C.violet}}>{n[0]}</div>
            <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 23, color: C.ink, textDecoration: judged && !ok ? 'line-through' : undefined}}>{n}</div>
            <div style={{marginLeft: 'auto', fontFamily: FONT.sans, fontWeight: 700, fontSize: 18, color: ok ? C.green : C.red, opacity: judged ? 1 : 0}}>{ok ? 'Opted in ✓' : 'Skip ✗'}</div>
          </div>
        );
      })}
    </div>,
  ]);
  // STEP 2: personalised template
  const ni = Math.floor(Math.max(0, g - wordAt('template', 0, 3)) / 9) % NAMES.length;
  items.push([
    'template',
    <div>
      <Head text="TEMPLATE PREVIEW" />
      <div style={{borderRadius: 22, background: '#ECE5DD', padding: 16, ...pop(g, lineAt('template', 0))}}>
        <div style={{borderRadius: 16, background: '#fff', overflow: 'hidden', boxShadow: '0 2px 6px rgba(0,0,0,0.08)'}}>
          <div style={{height: 96, background: `linear-gradient(120deg, ${C.violet}, ${C.coral})`, display: 'grid', placeItems: 'center', fontFamily: FONT.display, fontWeight: 900, fontSize: 36, color: '#fff', letterSpacing: 1}}>DIWALI SALE 🪔</div>
          <div style={{padding: '14px 16px', fontFamily: FONT.sans, fontWeight: 600, fontSize: 23, color: C.ink, lineHeight: 1.35}}>
            Hi <span style={{background: C.lav, color: C.violet, padding: '0 8px', borderRadius: 8}}>{g >= wordAt('template', 0, 3) ? NAMES[ni] : '{{name}}'}</span> 👋 <br />
            Diwali sale live hai! <b>Flat 30% off</b> sirf Sunday tak.
          </div>
          <div style={{borderTop: `1px solid ${C.line}`, padding: '12px 0', textAlign: 'center', fontFamily: FONT.sans, fontWeight: 700, fontSize: 23, color: '#1C8DE0', ...pop(g, wordAt('template', 0, 11))}}>🛍️ Shop now</div>
        </div>
      </div>
    </div>,
  ]);
  // STEP 3: one click send
  const pressed = g >= wordAt('send', 0, 1);
  const pr = prog(g, wordAt('send', 0, 1) + 3, 34, ease.inOut);
  items.push([
    'send',
    <div>
      <Head text="BROADCAST" />
      <div style={{fontFamily: FONT.sans, fontWeight: 600, fontSize: 22, color: C.ink2}}>Diwali Sale · template ✓</div>
      <div style={{fontFamily: FONT.sans, fontWeight: 600, fontSize: 22, color: C.ink2, marginTop: 4}}>Audience: 4,812 opted-in</div>
      <div style={{marginTop: 22, padding: '20px 0', borderRadius: 18, textAlign: 'center', background: pressed ? C.green : C.violet, color: '#fff', fontFamily: FONT.display, fontWeight: 800, fontSize: 32, transform: `scale(${pressed && g < wordAt('send', 0, 1) + 5 ? 0.94 : 1})`, boxShadow: `0 10px 30px ${pressed ? 'rgba(31,175,107,0.35)' : 'rgba(91,63,228,0.35)'}`}}>
        {pr >= 1 ? 'Sent ✓' : pressed ? 'Sending…' : 'Send to all'}
      </div>
      <div style={{marginTop: 22, height: 16, borderRadius: 8, background: C.line, overflow: 'hidden'}}>
        <div style={{height: '100%', width: `${pr * 100}%`, background: C.green}} />
      </div>
      <div style={{marginTop: 10, fontFamily: FONT.display, fontWeight: 800, fontSize: 30, color: C.ink}}>
        {fmt(pr * 4812)} <span style={{fontFamily: FONT.sans, fontWeight: 600, fontSize: 20, color: C.muted}}>/ 4,812 sent</span>
      </div>
    </div>,
  ]);
  // STEP 4: live tracking (illustrative numbers)
  const bars: [string, number, string][] = [
    ['Delivered', 0.98, C.green],
    ['Read', 0.81, C.violet],
    ['Clicked', 0.23, C.coral],
  ];
  items.push([
    'track',
    <div>
      <Head text="LIVE DASHBOARD" />
      {bars.map(([k, v, col], i) => {
        const at = wordAt('track', 0, i * 2) - 2;
        const p = prog(g, at, 22, ease.out);
        return (
          <div key={k} style={{marginBottom: 20, ...pop(g, at)}}>
            <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: FONT.sans, fontWeight: 700, fontSize: 23, color: C.ink}}>
              <span>{k}</span>
              <span style={{color: col}}>{fmt(4812 * v * p)}</span>
            </div>
            <div style={{marginTop: 8, height: 18, borderRadius: 9, background: C.line, overflow: 'hidden'}}>
              <div style={{height: '100%', width: `${v * p * 100}%`, background: col, borderRadius: 9}} />
            </div>
          </div>
        );
      })}
      <div style={{fontFamily: FONT.sans, fontWeight: 500, fontSize: 16, color: C.muted}}>Example numbers</div>
    </div>,
  ]);
  // STEP 5: AI replies
  const typing = g > lineAt('reply', 0) + 12 && g < wordAt('reply', 0, 7);
  items.push([
    'reply',
    <div style={{display: 'flex', flexDirection: 'column', gap: 14}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 4}}>
        <WaDot size={34} />
        <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 24, color: C.ink}}>Riya</div>
        <div style={{marginLeft: 'auto', fontFamily: FONT.sans, fontWeight: 600, fontSize: 18, color: C.green}}>AI agent on</div>
      </div>
      <div style={{alignSelf: 'flex-start', maxWidth: 330, padding: '14px 18px', borderRadius: '20px 20px 20px 6px', background: '#F1EFF5', fontFamily: FONT.sans, fontWeight: 600, fontSize: 23, color: C.ink, ...pop(g, lineAt('reply', 0) + 2)}}>30% off kurte pe bhi hai?</div>
      {typing && (
        <div style={{alignSelf: 'flex-end', padding: '14px 20px', borderRadius: 20, background: '#DCF8C6', display: 'flex', gap: 6}}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{width: 10, height: 10, borderRadius: 5, background: '#5A8F4C', opacity: 0.4 + 0.6 * Math.abs(Math.sin((g + i * 5) / 5))}} />
          ))}
        </div>
      )}
      {g >= wordAt('reply', 0, 7) && (
        <div style={{alignSelf: 'flex-end', maxWidth: 340, padding: '14px 18px', borderRadius: '20px 20px 6px 20px', background: '#DCF8C6', fontFamily: FONT.sans, fontWeight: 600, fontSize: 23, color: C.ink, ...pop(g, wordAt('reply', 0, 7))}}>
          Haan ji! Saare kurte 30% off 🎉 Link: shop now →
          <div style={{fontSize: 16, color: '#5A8F4C', textAlign: 'right', marginTop: 4}}>AI · 2 sec</div>
        </div>
      )}
    </div>,
  ]);
  // RESULT
  items.push([
    'result',
    <div style={{display: 'flex', flexDirection: 'column', gap: 14}}>
      <Head text="RESULT" />
      <Bubble g={g} at={S('result') + 2} icon={<Ico d={I.users} />} title="Ek message → hazaaron" sub="Ek click mein" tone={C.green} />
      <Bubble g={g} at={wordAt('result', 0, 3)} icon={<Ico d={I.check} color={C.green} />} title="Har reply handled" sub="AI, 24×7" tone={C.green} />
      <Bubble g={g} at={wordAt('result', 0, 6)} icon={<Ico d={I.shield} color={C.green} />} title="Number safe" sub="Official API, opt-in only" tone={C.green} />
    </div>,
  ]);
  return (
    <>
      {items.map(([id, node]) => {
        const v = win(g, id);
        if (v <= 0.001) return null;
        return (
          <div key={id} style={{position: 'absolute', inset: 0, padding: 30, opacity: v, transform: `translateX(${(1 - prog(g, S(id), 14, ease.out)) * 40}px)`}}>
            {node}
          </div>
        );
      })}
    </>
  );
};

// ── the stage ────────────────────────────────────────────────────────────────────────────────────────────
export const Stage: React.FC<{g: number}> = ({g}) => {
  const id = sceneAt(g);
  const cta = prog(g, S('cta'), 14, ease.inOut);
  const toSlot = prog(g, S('scene') - 6, 24, ease.inOut);
  const storeX = mix(toSlot, 290, 520);
  const storeY = mix(toSlot, 560, 950);
  const audIn = prog(g, S('scene') + 4, 20, ease.out);
  const panelIn = prog(g, S('scene') + 10, 18, ease.out);
  const stageOut = 1 - cta;

  const ownMood = g >= S('fix') ? 'happy' : g >= S('problem') ? 'sad' : 'neutral';
  const busy = g >= S('problem') && g < S('fix') ? g : 0;
  const thumbs = prog(g, S('result') + 6, 12, ease.out);
  const sweat = g >= S('problem') && g < S('fix') ? ((g - S('problem')) % 40) / 40 : 0;

  // audience phones: tick as the broadcast goes out
  const sent = g >= S('send') ? prog(g, wordAt('send', 0, 1) + 3, 34, ease.inOut) : 0;
  const skip = g >= wordAt('list', 0, 6) ? [3, 11] : [];

  const botIn = prog(g, lineAt('fix', 0) + 4, 16, ease.out);
  const botToSlot = prog(g, S('list') - 10, 22, ease.inOut);
  const bob = Math.sin(g / 9) * 6;
  const botX = mix(cta, mix(botToSlot, 320, 400), 170);
  const botY = mix(cta, mix(botToSlot, 640, 1010), 1000);
  const botS = mix(cta, mix(botToSlot, 1.35, 0.95), 1.05);
  const talk = Math.abs(Math.sin(g / 3)) * (g > lineAt('fix', 0) && g < S('list') ? 1 : 0);
  const ring = prog(g, wordAt('fix', 0, 3), 18, ease.out) * (1 - botToSlot);

  // hook: one message bursts into many
  const hookOut = prog(g, S('scene') - 6, 10);
  const burst = prog(g, 22, 30, ease.out);

  // broadcast packets from store to audience
  const flow = g >= wordAt('send', 0, 1) && g < S('result') + 30;
  const draw = prog(g, S('list') - 6, 20, ease.inOut);

  return (
    <AbsoluteFill>
      {/* hook title */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', opacity: 1 - hookOut}}>
        <div style={{fontFamily: FONT.serif, fontStyle: 'italic', fontSize: 96, color: C.violet, lineHeight: 1, ...pop(g, 4, 16)}}>1 message, 5,000 log</div>
        <div style={{fontFamily: FONT.sans, fontWeight: 600, fontSize: 28, color: C.ink2, marginTop: 14, ...pop(g, 12, 16)}}>bulk WhatsApp marketing, the safe way</div>
      </div>
      {/* hook burst: one bubble fans out to many phones */}
      {g < S('scene') + 4 && (
        <>
          <div style={{position: 'absolute', left: 540 - 150, top: 990, width: 300, textAlign: 'center', padding: '16px 18px', borderRadius: 20, background: '#DCF8C6', boxShadow: shadow, fontFamily: FONT.sans, fontWeight: 700, fontSize: 26, color: C.ink, opacity: (1 - burst) * (1 - hookOut), transform: `scale(${mix(burst, 1, 0.6)})`, ...(g < 22 ? pop(g, 8) : {})}}>Diwali Sale 🪔 30% off</div>
          {Array.from({length: 18}).map((_, i) => {
            const a = (i / 18) * Math.PI * 2 + rand(i) * 0.3;
            const r = mix(burst, 0, 330 + rand(i * 3) * 90);
            const x = 540 + Math.cos(a) * r;
            const y = 1020 + Math.sin(a) * r * 0.4;
            return (
              <div key={i} style={{position: 'absolute', left: x - 22, top: y - 36, width: 44, height: 72, borderRadius: 10, background: C.ink, opacity: burst * (1 - hookOut), border: '4px solid #1f1f28'}}>
                <div style={{position: 'absolute', inset: 5, borderRadius: 6, background: '#E7F8EF'}} />
                <div style={{position: 'absolute', right: -10, top: -10, width: 22, height: 22, borderRadius: 11, background: C.wa, opacity: prog(g, 40 + i * 2, 6)}} />
              </div>
            );
          })}
        </>
      )}

      <div style={{position: 'absolute', inset: 0, opacity: stageOut}}>
        {/* connectors: store → bot → audience */}
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <path d="M540 1090 C 515 1075, 505 1060, 490 1040" stroke={C.violet} strokeWidth={4} strokeDasharray="10 10" fill="none" opacity={draw} />
          <path d="M372 900 C 340 880, 310 870, 300 840" stroke={C.violet} strokeWidth={4} strokeDasharray="10 10" fill="none" opacity={draw} />
          {flow &&
            [0, 1, 2].map((k) => {
              const p = (((g - S('send')) / 30 + k / 3) % 1 + 1) % 1;
              const x = p < 0.5 ? mix(p * 2, 540, 490) : mix((p - 0.5) * 2, 372, 300);
              const y = p < 0.5 ? mix(p * 2, 1090, 1040) : mix((p - 0.5) * 2, 900, 840);
              return <circle key={k} cx={x} cy={y} r={9} fill={C.wa} />;
            })}
        </svg>

        {/* audience */}
        <div style={{position: 'absolute', left: 70, top: 440, opacity: audIn, transform: `translateX(${(1 - audIn) * -80}px)`}}>
          <div style={{borderRadius: 30, boxShadow: shadow}}>
            <AudienceCard sent={sent} pulse={((g % 40) / 40)} skip={skip} />
          </div>
          <div style={{position: 'absolute', left: 0, right: 0, top: 346, textAlign: 'center'}}>
            <Pill text="CUSTOMERS · 5,000" tone="ink" />
          </div>
        </div>

        {/* side panel */}
        <div style={{position: 'absolute', left: 580, top: 420, width: 440, height: 490, borderRadius: 30, background: C.card, boxShadow: shadow, overflow: 'hidden', opacity: panelIn, transform: `translateY(${(1 - panelIn) * 40}px)`}}>
          <Panels g={g} />
        </div>

        {/* store */}
        <div style={{position: 'absolute', left: storeX, top: storeY}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: -24, textAlign: 'center', zIndex: 2}}>
            <Pill text="YOUR BUSINESS" />
          </div>
          <div style={{borderRadius: 30, boxShadow: shadow, ...pop(g, 0, 14)}}>
            <StoreCard mood={ownMood as never} blink={blinkAt(g, 2)} typing={busy} thumbs={thumbs} sweat={sweat} />
          </div>
        </div>
      </div>

      {/* the AI bot */}
      {botIn > 0 && (
        <div style={{position: 'absolute', left: botX - 100, top: botY - 115 + bob, transform: `scale(${botS * mix(botIn, 0.2, 1)})`, opacity: clamp01(botIn * 2)}}>
          {ring > 0 && <div style={{position: 'absolute', left: -50, top: -40, width: 300, height: 300, borderRadius: 150, border: `4px dashed ${C.wa}`, transform: `rotate(${g * 1.5}deg) scale(${mix(ring, 0.6, 1)})`, opacity: ring}} />}
          <Bot blink={blinkAt(g, 3)} talk={talk} wave={prog(g, lineAt('cta', 2), 10) * (0.5 + 0.5 * Math.sin(g / 4))} />
          {botToSlot > 0.9 && cta < 0.1 && (
            <div style={{position: 'absolute', left: 0, right: 0, top: 236, textAlign: 'center'}}>
              <Pill text="AI AGENT" tone="green" />
            </div>
          )}
        </div>
      )}

      <CtaCards g={g} />
      <Top g={g} id={id} />
    </AbsoluteFill>
  );
};

// ── CTA: comment "BULK", then follow ────────────────────────────────────────────────────────────────────
const CtaCards: React.FC<{g: number}> = ({g}) => {
  if (g < S('cta') - 2) return null;
  const card = prog(g, S('cta') + 6, 16, ease.out);
  const word = 'BULK';
  const t0 = wordAt('cta', 1, 1) - 4;
  const n = Math.max(0, Math.min(word.length, Math.floor((g - t0) / 3)));
  const posted = g >= wordAt('cta', 1, 3);
  const follow = prog(g, lineAt('cta', 2) - 4, 16, ease.out);
  const followed = g >= wordAt('cta', 2, 2) + 4;
  return (
    <>
      <div style={{position: 'absolute', left: 80, right: 80, top: 420, opacity: card, transform: `translateY(${(1 - card) * 60}px)`}}>
        <div style={{borderRadius: 30, background: '#fff', boxShadow: shadow, padding: 30}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
            <Mark size={56} />
            <div>
              <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 28, color: C.ink}}>Neural Talks</div>
              <div style={{fontFamily: FONT.sans, fontWeight: 500, fontSize: 20, color: C.muted}}>Bulk WhatsApp ka poora setup 👇</div>
            </div>
          </div>
          <div style={{marginTop: 26, display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px', borderRadius: 18, border: `2px solid ${n > 0 && !posted ? C.violet : C.line}`}}>
            <IgDot size={34} />
            <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 30, color: n && !posted ? C.ink : C.muted, letterSpacing: 1}}>
              {posted || !n ? 'Add a comment…' : word.slice(0, n)}
              {!posted && n > 0 && <span style={{opacity: Math.floor(g / 8) % 2 ? 1 : 0, color: C.violet}}>|</span>}
            </div>
            <div style={{marginLeft: 'auto', fontFamily: FONT.sans, fontWeight: 700, fontSize: 26, color: n === word.length ? C.violet : C.ghost}}>Post</div>
          </div>
          {posted && (
            <div style={{marginTop: 18, display: 'flex', alignItems: 'center', gap: 14, ...pop(g, wordAt('cta', 1, 3))}}>
              <div style={{width: 46, height: 46, borderRadius: 23, background: C.peach, display: 'grid', placeItems: 'center', fontFamily: FONT.sans, fontWeight: 700, fontSize: 20, color: C.coral}}>you</div>
              <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 30, color: C.ink}}>BULK</div>
              <div style={{marginLeft: 'auto', padding: '8px 14px', borderRadius: 999, background: C.lav, fontFamily: FONT.sans, fontWeight: 700, fontSize: 18, color: C.violet, ...pop(g, wordAt('cta', 1, 5))}}>Process sent in DM ✓</div>
            </div>
          )}
        </div>
      </div>
      {follow > 0 && (
        <div style={{position: 'absolute', left: 300, right: 80, top: 790, opacity: follow, transform: `translateY(${(1 - follow) * 50}px)`}}>
          <div style={{borderRadius: 30, background: C.ink, padding: '26px 30px', display: 'flex', alignItems: 'center', gap: 18, boxShadow: shadow}}>
            <Mark size={70} />
            <div>
              <div style={{fontFamily: FONT.display, fontWeight: 800, fontSize: 36, color: '#fff'}}>Neural Talks</div>
              <div style={{fontFamily: FONT.sans, fontWeight: 500, fontSize: 20, color: '#B9B4CC'}}>AI · automation · business</div>
            </div>
            <div style={{marginLeft: 'auto', padding: '16px 26px', borderRadius: 16, background: followed ? '#34324A' : C.violet, color: '#fff', fontFamily: FONT.sans, fontWeight: 700, fontSize: 26}}>{followed ? 'Following ✓' : 'Follow'}</div>
          </div>
        </div>
      )}
    </>
  );
};

// ── top bar + step label ─────────────────────────────────────────────────────────────────────────────────
const Top: React.FC<{g: number; id: SceneId}> = ({g, id}) => {
  const p = prog(g, SCENES[id].from, 12, ease.out);
  const steps = ['list', 'template', 'send', 'track', 'reply'] as SceneId[];
  const si = steps.indexOf(id);
  return (
    <>
      <div style={{position: 'absolute', left: 64, top: 80, display: 'flex', alignItems: 'center', gap: 14}}>
        <Mark size={48} />
        <div style={{fontFamily: FONT.display, fontWeight: 800, fontSize: 28, color: C.ink, letterSpacing: 0.5}}>Neural Talks</div>
      </div>
      <div style={{position: 'absolute', right: 64, top: 92, fontFamily: FONT.sans, fontWeight: 700, fontSize: 20, letterSpacing: 2.5, color: C.muted}}>WHATSAPP MARKETING</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 210, textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * 18}px)`}}>
        <Pill text={LABEL[id]} tone={id === 'problem' ? 'red' : id === 'result' || id === 'fix' ? 'green' : 'violet'} />
      </div>
      {si >= 0 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 290, display: 'flex', justifyContent: 'center', gap: 10}}>
          {steps.map((s, i) => (
            <div key={s} style={{width: i === si ? 46 : 14, height: 14, borderRadius: 7, background: i <= si ? C.violet : C.ghost}} />
          ))}
        </div>
      )}
    </>
  );
};
