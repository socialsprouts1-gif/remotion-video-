// One continuous stage, like a whiteboard explainer: the customer's room, the store, and (from THE FIX) the AI bot
// stay on screen while a side panel and the step label change with the narration. Everything is a function of
// the global frame g.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Bot, IgDot, Mark, RoomCard, StoreCard, Tee, WaDot} from './Art';
import {C, FONT, LABEL, S, SCENE_IDS, SCENES, SceneId, lineAt, sceneAt, wordAt} from './config';
import {ease, mix, prog, rand} from './lib/anim';

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const blinkAt = (g: number, seed: number) => {
  const p = (g + seed * 37) % 97;
  return p < 4 ? Math.sin((p / 4) * Math.PI) : 0;
};
/** Visible window for a scene's panel content: fades in at its start, out at the next scene. */
const win = (g: number, id: SceneId, lead = 0) => {
  const i = SCENE_IDS.indexOf(id);
  const nxt = SCENE_IDS[i + 1];
  const a = prog(g, S(id) + lead, 12, ease.out);
  const b = nxt ? prog(g, S(nxt), 8, ease.in) : 0;
  return a * (1 - b);
};
const shadow = '0 18px 50px rgba(40,30,90,0.10), 0 2px 6px rgba(40,30,90,0.06)';

const Pill: React.FC<{text: string; tone?: 'violet' | 'ink' | 'green' | 'red'}> = ({text, tone = 'violet'}) => {
  const bg = {violet: C.violet, ink: C.ink, green: C.green, red: C.red}[tone];
  return <div style={{display: 'inline-block', padding: '10px 22px', borderRadius: 999, background: bg, color: '#fff', fontFamily: FONT.sans, fontWeight: 700, fontSize: 22, letterSpacing: 2.5}}>{text}</div>;
};

const pop = (g: number, at: number, d = 12) => {
  const p = prog(g, at, d, ease.out);
  return {opacity: clamp01(p * 2), transform: `translateY(${(1 - p) * 26}px) scale(${mix(p, 0.92, 1)})`};
};

const Bubble: React.FC<{g: number; at: number; icon: React.ReactNode; title: string; sub?: string; tone?: string; strike?: number}> = ({g, at, icon, title, sub, tone, strike = 0}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '14px 18px', borderRadius: 20, background: '#fff', border: `2px solid ${tone ?? C.line}`, boxShadow: '0 6px 18px rgba(40,30,90,0.06)', ...pop(g, at)}}>
    <div style={{width: 46, height: 46, borderRadius: 14, background: C.lav, display: 'grid', placeItems: 'center', flexShrink: 0}}>{icon}</div>
    <div style={{position: 'relative'}}>
      <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 25, color: strike > 0.5 ? C.muted : C.ink}}>{title}</div>
      {sub && <div style={{fontFamily: FONT.sans, fontWeight: 500, fontSize: 20, color: C.muted, marginTop: 2}}>{sub}</div>}
      {strike > 0 && <div style={{position: 'absolute', left: 0, top: 18, height: 4, width: `${strike * 100}%`, background: C.red, borderRadius: 2}} />}
    </div>
  </div>
);

const Ico: React.FC<{d: string; color?: string}> = ({d, color = C.violet}) => (
  <svg width={26} height={26} viewBox="0 0 24 24">
    <path d={d} fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const I = {
  box: 'M3 7l9-4 9 4-9 4-9-4zM3 7v10l9 4 9-4V7M12 11v10',
  ruler: 'M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2',
  cash: 'M3 7h18v10H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  cart: 'M3 4h3l2 11h11l2-8H7M10 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM18 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2z',
  check: 'M5 12l5 5 9-10',
  x: 'M6 6l12 12M18 6L6 18',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
};

const PanelHead: React.FC<{text: string}> = ({text}) => <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 19, letterSpacing: 2.5, color: C.muted, marginBottom: 18}}>{text}</div>;

// ── panel contents per scene ─────────────────────────────────────────────────────────────────────────────
const Panels: React.FC<{g: number}> = ({g}) => {
  const items: [SceneId, React.ReactNode][] = [];
  // THE SCENE: three questions arrive with the voice
  items.push([
    'scene',
    <div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
      <PanelHead text="NEW MESSAGES" />
      <Bubble g={g} at={lineAt('scene', 0) - 4} icon={<Ico d={I.box} />} title="Mera order kahan hai?" sub="Order status" />
      <Bubble g={g} at={lineAt('scene', 1) - 4} icon={<Ico d={I.ruler} />} title="Ye size available hai?" sub="Product query" />
      <Bubble g={g} at={lineAt('scene', 2) - 4} icon={<Ico d={I.cash} />} title="COD milega kya?" sub="Payment" />
    </div>,
  ]);
  // PROBLEM: late reply timer, lost customer, lost cart
  const late = Math.min(192, Math.max(0, (g - S('problem')) * 2.4));
  items.push([
    'problem',
    <div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
      <PanelHead text="WHAT IT COSTS" />
      <div style={{padding: '18px 20px', borderRadius: 20, background: '#FFF1F1', border: `2px solid ${C.red}`, ...pop(g, S('problem') + 2)}}>
        <div style={{fontFamily: FONT.sans, fontWeight: 600, fontSize: 20, color: C.red}}>Reply bheja after</div>
        <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 52, color: C.red, letterSpacing: -1}}>
          {Math.floor(late / 60)}h {String(Math.floor(late % 60)).padStart(2, '0')}m
        </div>
      </div>
      <Bubble g={g} at={wordAt('problem', 0, 4)} icon={<Ico d={I.x} color={C.red} />} title="Customer chala gaya" sub="No reply, no sale" tone={C.red} />
      <Bubble g={g} at={lineAt('problem', 1) + 4} icon={<Ico d={I.cart} color={C.red} />} title="Cart abandoned" sub="₹1,499 ka order adhoora" tone={C.red} strike={prog(g, wordAt('problem', 1, 6), 10)} />
    </div>,
  ]);
  // THE FIX: what the assistant is
  const feats: [string, string][] = [
    ['24×7 online', 'Raat ke 2 baje bhi reply'],
    ['WhatsApp pe', 'Jahan customer already hai'],
    ['Hinglish samjhe', 'Natural, human jaisa reply'],
  ];
  items.push([
    'fix',
    <div style={{display: 'flex', flexDirection: 'column', gap: 14}}>
      <PanelHead text="AI ASSISTANT" />
      {feats.map(([t, sub], i) => (
        <Bubble key={t} g={g} at={wordAt('fix', 0, 4) + i * 8} icon={<Ico d={I.check} color={C.green} />} title={t} sub={sub} />
      ))}
    </div>,
  ]);
  // STEP 1: WhatsApp auto reply
  const typing = g > lineAt('reply', 0) + 10 && g < wordAt('reply', 0, 6);
  items.push([
    'reply',
    <div style={{display: 'flex', flexDirection: 'column', gap: 14}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6}}>
        <WaDot size={34} />
        <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 24, color: C.ink}}>WhatsApp</div>
        <div style={{marginLeft: 'auto', fontFamily: FONT.sans, fontWeight: 600, fontSize: 18, color: C.green}}>● online 24×7</div>
      </div>
      <div style={{alignSelf: 'flex-start', maxWidth: 330, padding: '14px 18px', borderRadius: '20px 20px 20px 6px', background: '#F1EFF5', fontFamily: FONT.sans, fontWeight: 600, fontSize: 24, color: C.ink, ...pop(g, lineAt('reply', 0) + 2)}}>Hi! Ye kurta M size mein hai?</div>
      {typing && (
        <div style={{alignSelf: 'flex-end', padding: '14px 20px', borderRadius: 20, background: '#DCF8C6', display: 'flex', gap: 6}}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{width: 10, height: 10, borderRadius: 5, background: '#5A8F4C', opacity: 0.4 + 0.6 * Math.abs(Math.sin((g + i * 5) / 5))}} />
          ))}
        </div>
      )}
      {g >= wordAt('reply', 0, 6) && (
        <div style={{alignSelf: 'flex-end', maxWidth: 340, padding: '14px 18px', borderRadius: '20px 20px 6px 20px', background: '#DCF8C6', fontFamily: FONT.sans, fontWeight: 600, fontSize: 24, color: C.ink, ...pop(g, wordAt('reply', 0, 6))}}>
          Haan ji! M available hai ✅ <br />₹1,499 · COD bhi milega
          <div style={{fontSize: 16, color: '#5A8F4C', textAlign: 'right', marginTop: 4}}>2 sec mein reply · AI</div>
        </div>
      )}
    </div>,
  ]);
  // STEP 2: order status
  const st = [
    ['Order placed', 'Order #NT4821'],
    ['Packed', 'Warehouse'],
    ['Shipped', 'In transit'],
    ['Delivery kal tak', 'Tracking link bheja'],
  ];
  items.push([
    'order',
    <div>
      <PanelHead text="ORDER STATUS · LIVE" />
      {st.map(([t, sub], i) => {
        const at = lineAt('order', 0) + 4 + i * 12;
        const done = g >= at + 6;
        const last = i === st.length - 1;
        return (
          <div key={t} style={{display: 'flex', gap: 18, ...pop(g, at)}}>
            <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
              <div style={{width: 36, height: 36, borderRadius: 18, background: done ? (last ? C.violet : C.green) : C.line, display: 'grid', placeItems: 'center', boxShadow: last && done ? `0 0 0 ${6 + 4 * Math.sin(g / 5)}px ${C.lav}` : undefined}}>
                <Ico d={I.check} color="#fff" />
              </div>
              {!last && <div style={{width: 4, height: 40, background: done ? C.green : C.line}} />}
            </div>
            <div>
              <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 26, color: C.ink, marginTop: 2}}>{t}</div>
              <div style={{fontFamily: FONT.sans, fontWeight: 500, fontSize: 19, color: C.muted}}>{sub}</div>
            </div>
          </div>
        );
      })}
    </div>,
  ]);
  // STEP 3: catalogue card
  const sizes = ['S', 'M', 'L', 'XL'];
  items.push([
    'product',
    <div>
      <PanelHead text="FROM YOUR CATALOGUE" />
      <div style={{display: 'flex', gap: 18, alignItems: 'center', ...pop(g, lineAt('product', 0))}}>
        <div style={{width: 120, height: 120, borderRadius: 22, background: C.lav, display: 'grid', placeItems: 'center'}}>
          <Tee size={96} />
        </div>
        <div>
          <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 26, color: C.ink}}>Classic Kurta</div>
          <div style={{fontFamily: FONT.display, fontWeight: 900, fontSize: 44, color: C.violet, letterSpacing: -1, ...pop(g, wordAt('product', 0, 2))}}>₹1,499</div>
        </div>
      </div>
      <div style={{display: 'flex', gap: 12, marginTop: 22, ...pop(g, wordAt('product', 0, 3))}}>
        {sizes.map((s) => (
          <div key={s} style={{width: 64, height: 54, borderRadius: 14, display: 'grid', placeItems: 'center', fontFamily: FONT.sans, fontWeight: 700, fontSize: 24, background: s === 'M' ? C.violet : '#fff', color: s === 'M' ? '#fff' : C.ink, border: `2px solid ${s === 'M' ? C.violet : C.line}`}}>
            {s}
          </div>
        ))}
      </div>
      <div style={{marginTop: 20, display: 'inline-flex', alignItems: 'center', gap: 10, padding: '10px 18px', borderRadius: 999, background: '#E7F8EF', color: C.green, fontFamily: FONT.sans, fontWeight: 700, fontSize: 22, ...pop(g, wordAt('product', 0, 5))}}>● In stock · 12 left</div>
    </div>,
  ]);
  // STEP 4: cart recovery
  const hr = prog(g, wordAt('cart', 0, 3), 26, ease.inOut);
  items.push([
    'cart',
    <div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
      <PanelHead text="ABANDONED CART" />
      <Bubble g={g} at={lineAt('cart', 0)} icon={<Ico d={I.cart} />} title="Classic Kurta · M" sub="Checkout pe ruk gaya" />
      <div style={{display: 'flex', alignItems: 'center', gap: 14, ...pop(g, wordAt('cart', 0, 2))}}>
        <div style={{width: 46, height: 46, borderRadius: 23, border: `3px solid ${C.violet}`, position: 'relative'}}>
          <div style={{position: 'absolute', left: 19, top: 6, width: 3, height: 16, background: C.violet, transformOrigin: '50% 100%', transform: `rotate(${hr * 360}deg)`}} />
        </div>
        <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 26, color: C.violet}}>1 ghante baad…</div>
      </div>
      {g >= wordAt('cart', 0, 6) - 2 && (
        <div style={{padding: '16px 18px', borderRadius: '20px 20px 6px 20px', background: '#DCF8C6', fontFamily: FONT.sans, fontWeight: 600, fontSize: 23, color: C.ink, ...pop(g, wordAt('cart', 0, 6) - 2)}}>
          Aapka kurta wait kar raha hai 🛒 <br />
          <span style={{color: C.violet}}>Order complete karein →</span>
        </div>
      )}
    </div>,
  ]);
  // STEP 5: one inbox
  const rows: [React.ReactNode, string, string][] = [
    [<WaDot size={34} />, 'WhatsApp', 'Riya · Order #NT4821'],
    [<IgDot size={34} />, 'Instagram DM', 'Aman · Size query'],
    [<Ico d={I.bolt} />, 'Website chat', 'Neha · COD?'],
  ];
  items.push([
    'inbox',
    <div>
      <PanelHead text="SHARED INBOX" />
      <div style={{display: 'flex', flexDirection: 'column', gap: 12}}>
        {rows.map(([ic, t, sub], i) => {
          const at = lineAt('inbox', 0) + 2 + i * 9;
          return (
            <div key={t} style={{display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px', borderRadius: 18, background: '#fff', border: `2px solid ${C.line}`, ...pop(g, at)}}>
              <div style={{width: 34, display: 'grid', placeItems: 'center'}}>{ic}</div>
              <div>
                <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 24, color: C.ink}}>{t}</div>
                <div style={{fontFamily: FONT.sans, fontWeight: 500, fontSize: 18, color: C.muted}}>{sub}</div>
              </div>
              <div style={{marginLeft: 'auto', fontFamily: FONT.sans, fontWeight: 700, fontSize: 18, color: C.green, opacity: prog(g, wordAt('inbox', 0, 7) + i * 4, 8)}}>Saved ✓</div>
            </div>
          );
        })}
      </div>
    </div>,
  ]);
  // RESULT
  items.push([
    'result',
    <div style={{display: 'flex', flexDirection: 'column', gap: 14}}>
      <PanelHead text="BEFORE → AFTER" />
      <Bubble g={g} at={S('result') + 2} icon={<Ico d={I.x} color={C.red} />} title="Har reply manually" strike={prog(g, wordAt('result', 0, 3), 10)} />
      <Bubble g={g} at={S('result') + 8} icon={<Ico d={I.x} color={C.red} />} title="Cart follow-up bhoolna" strike={prog(g, wordAt('result', 0, 3) + 6, 10)} />
      <Bubble g={g} at={wordAt('result', 0, 5)} icon={<Ico d={I.check} color={C.green} />} title="Reply seconds mein" sub="24×7, har channel" tone={C.green} />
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
  // store card: big and centred during the hook, then to its slot
  const toSlot = prog(g, S('scene') - 6, 24, ease.inOut);
  const storeX = mix(toSlot, 290, 520);
  const storeY = mix(toSlot, 560, 950);
  const storeS = mix(toSlot, 1, 1);
  const roomIn = prog(g, S('scene') + 4, 20, ease.out);
  const panelIn = prog(g, S('scene') + 10, 18, ease.out);
  const stageOut = 1 - cta;

  // moods
  const happy = g >= S('reply');
  const custMood = g >= S('problem') && g < S('reply') ? 'sad' : happy ? 'happy' : 'neutral';
  const ownMood = g >= S('reply') ? 'happy' : g >= S('problem') ? 'sad' : 'neutral';
  const busy = g < S('fix') ? g : 0;
  const thumbs = prog(g, S('result') + 6, 12, ease.out);
  const sweat = g >= S('scene') && g < S('fix') ? ((g - S('scene')) % 40) / 40 : 0;
  const custGone = prog(g, wordAt('problem', 0, 4), 10) * (1 - prog(g, S('fix'), 10));

  // bot
  const botIn = prog(g, lineAt('fix', 0) + 4, 16, ease.out);
  const botToSlot = prog(g, S('reply') - 10, 22, ease.inOut);
  const botCta = cta;
  const bob = Math.sin(g / 9) * 6;
  const botX = mix(botCta, mix(botToSlot, 320, 400), 170);
  const botY = mix(botCta, mix(botToSlot, 640, 1010), 1000);
  const botS = mix(botCta, mix(botToSlot, 1.35, 0.95), 1.05);
  const talk = Math.abs(Math.sin(g / 3)) * (g > lineAt('fix', 0) && g < S('reply') ? 1 : 0);
  const ring = prog(g, wordAt('fix', 0, 6), 18, ease.out) * (1 - botToSlot);

  // hook: messages pouring into the store
  const hookCount = Math.round(mix(prog(g, 6, wordAt('hook', 0, 6) - 6, ease.inOut), 0, 100));
  const hookOut = prog(g, S('scene') - 6, 10);

  // connector packet
  const flow = g >= S('reply') && g < S('cta') ? 1 : 0;
  const draw = prog(g, S('reply') - 6, 20, ease.inOut);
  const pkt = ((g - S('reply')) % 45) / 45;

  return (
    <AbsoluteFill>
      {/* hook title */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', opacity: 1 - hookOut}}>
        <div style={{fontFamily: FONT.serif, fontStyle: 'italic', fontSize: 92, color: C.violet, lineHeight: 1, ...pop(g, 4, 16)}}>WhatsApp Automation</div>
        <div style={{fontFamily: FONT.sans, fontWeight: 600, fontSize: 28, color: C.ink2, marginTop: 14, ...pop(g, 12, 16)}}>for online stores</div>
      </div>

      {/* hook message storm */}
      {g < S('scene') + 4 &&
        Array.from({length: 14}).map((_, i) => {
          const at = 14 + i * 9;
          const p = prog(g, at, 22, ease.inOut);
          if (p <= 0 || p >= 1) return null;
          const sx = 120 + rand(i * 3.1) * 840;
          const sy = 1180 + rand(i * 7.7) * 160;
          const x = mix(p, sx, 540);
          const y = mix(p, sy, 760);
          const q = ['Order kahan hai?', 'Size M hai?', 'COD?', 'Price?', 'Return policy?', 'Delivery kab?'][i % 6];
          return (
            <div key={i} style={{position: 'absolute', left: x - 110, top: y - 28, width: 220, textAlign: 'center', padding: '10px 14px', borderRadius: 18, background: '#fff', boxShadow: shadow, fontFamily: FONT.sans, fontWeight: 700, fontSize: 22, color: C.ink, opacity: (1 - p) * 1.4, transform: `scale(${mix(p, 1, 0.4)})`}}>
              {q}
            </div>
          );
        })}

      <div style={{position: 'absolute', inset: 0, opacity: stageOut}}>
        {/* connectors */}
        <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
          <path d="M300 840 C 310 870, 340 880, 372 900" stroke={C.violet} strokeWidth={4} strokeDasharray="10 10" fill="none" pathLength={1} strokeDashoffset={0} opacity={draw} />
          <path d="M490 1040 C 505 1060, 515 1075, 540 1090" stroke={C.violet} strokeWidth={4} strokeDasharray="10 10" fill="none" opacity={draw} />
          {flow > 0 && (
            <circle cx={pkt < 0.5 ? mix(pkt * 2, 300, 372) : mix((pkt - 0.5) * 2, 490, 540)} cy={pkt < 0.5 ? mix(pkt * 2, 840, 900) : mix((pkt - 0.5) * 2, 1040, 1090)} r={9} fill={C.coral} />
          )}
        </svg>

        {/* customer room */}
        <div style={{position: 'absolute', left: 70, top: 440, opacity: roomIn, transform: `translateX(${(1 - roomIn) * -80}px)`}}>
          <div style={{borderRadius: 30, boxShadow: shadow}}>
            <RoomCard mood={custMood} blink={blinkAt(g, 1)} glow={0.5 + 0.5 * Math.sin(g / 6)} gone={custGone} />
          </div>
          {custGone > 0.05 && (
            <div style={{position: 'absolute', left: 160, top: 120, padding: '10px 18px', borderRadius: 14, background: C.red, color: '#fff', fontFamily: FONT.sans, fontWeight: 700, fontSize: 22, opacity: custGone}}>Customer left 👋</div>
          )}
          <div style={{position: 'absolute', left: 0, right: 0, top: 346, textAlign: 'center'}}>
            <Pill text="CUSTOMER" tone="ink" />
          </div>
        </div>

        {/* side panel */}
        <div style={{position: 'absolute', left: 580, top: 420, width: 440, height: 490, borderRadius: 30, background: C.card, boxShadow: shadow, overflow: 'hidden', opacity: panelIn, transform: `translateY(${(1 - panelIn) * 40}px)`}}>
          <Panels g={g} />
        </div>

        {/* store */}
        <div style={{position: 'absolute', left: storeX, top: storeY, transform: `scale(${storeS})`, transformOrigin: '0 0'}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: -24, textAlign: 'center', zIndex: 2}}>
            <Pill text="YOUR ONLINE STORE" />
          </div>
          <div style={{borderRadius: 30, boxShadow: shadow, ...pop(g, 0, 14)}}>
            <StoreCard mood={ownMood as never} blink={blinkAt(g, 2)} typing={busy} thumbs={thumbs} sweat={sweat} />
          </div>
          {/* hook counter */}
          <div style={{position: 'absolute', right: -40, top: -70, opacity: 1 - hookOut, transform: `scale(${1 + 0.08 * Math.sin(g / 3) * (g < 100 ? 1 : 0)})`}}>
            <div style={{minWidth: 120, padding: '12px 18px', borderRadius: 999, background: C.red, color: '#fff', textAlign: 'center', fontFamily: FONT.display, fontWeight: 900, fontSize: 38}}>{hookCount >= 100 ? '100+' : hookCount}</div>
            <div style={{textAlign: 'center', fontFamily: FONT.sans, fontWeight: 700, fontSize: 20, color: C.ink2, marginTop: 6}}>msgs / day</div>
          </div>
          {/* "khud" stamp on hook line 2 */}
          {g < S('scene') && (
            <div style={{position: 'absolute', left: 70, top: 400, display: 'flex', gap: 10, alignItems: 'center', ...pop(g, wordAt('hook', 1, 4) - 4)}}>
              <div style={{padding: '12px 20px', borderRadius: 16, background: C.ink, color: '#fff', fontFamily: FONT.sans, fontWeight: 700, fontSize: 26}}>Sab reply manually ✍️</div>
            </div>
          )}
        </div>
      </div>

      {/* the AI bot */}
      {botIn > 0 && (
        <div style={{position: 'absolute', left: botX - 100, top: botY - 115 + bob, transform: `scale(${botS * mix(botIn, 0.2, 1)})`, opacity: clamp01(botIn * 2)}}>
          {ring > 0 && (
            <div style={{position: 'absolute', left: 100 - 150, top: 110 - 150, width: 300, height: 300, borderRadius: 150, border: `4px dashed ${C.violet2}`, transform: `rotate(${g * 1.5}deg) scale(${mix(ring, 0.6, 1)})`, opacity: ring}} />
          )}
          {ring > 0 && (
            <div style={{position: 'absolute', left: 190, top: -10, padding: '8px 14px', borderRadius: 999, background: C.ink, color: '#fff', fontFamily: FONT.display, fontWeight: 800, fontSize: 24, opacity: ring, whiteSpace: 'nowrap'}}>24×7</div>
          )}
          <Bot blink={blinkAt(g, 3)} talk={talk} wave={prog(g, lineAt('cta', 2), 10) * (0.5 + 0.5 * Math.sin(g / 4))} />
          {botToSlot > 0.9 && botCta < 0.1 && (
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

// ── CTA: comment "AUTOMATION", then follow ──────────────────────────────────────────────────────────────
const CtaCards: React.FC<{g: number}> = ({g}) => {
  if (g < S('cta') - 2) return null;
  const card = prog(g, S('cta') + 6, 16, ease.out);
  const word = 'AUTOMATION';
  const t0 = wordAt('cta', 1, 1) - 6;
  const n = Math.max(0, Math.min(word.length, Math.floor((g - t0) / 2.2)));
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
              <div style={{fontFamily: FONT.sans, fontWeight: 500, fontSize: 20, color: C.muted}}>Pura WhatsApp automation workflow 👇</div>
            </div>
          </div>
          <div style={{marginTop: 26, display: 'flex', alignItems: 'center', gap: 14, padding: '16px 20px', borderRadius: 18, border: `2px solid ${n > 0 && !posted ? C.violet : C.line}`}}>
            <IgDot size={34} />
            <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 30, color: n ? C.ink : C.muted, letterSpacing: 1}}>
              {posted ? 'Add a comment…' : n ? word.slice(0, n) : 'Add a comment…'}
              {!posted && n > 0 && <span style={{opacity: Math.floor(g / 8) % 2 ? 1 : 0, color: C.violet}}>|</span>}
            </div>
            <div style={{marginLeft: 'auto', fontFamily: FONT.sans, fontWeight: 700, fontSize: 26, color: n === word.length ? C.violet : C.ghost, transform: `scale(${posted && g < wordAt('cta', 1, 3) + 5 ? 0.9 : 1})`}}>Post</div>
          </div>
          {posted && (
            <div style={{marginTop: 18, display: 'flex', alignItems: 'center', gap: 14, ...pop(g, wordAt('cta', 1, 3))}}>
              <div style={{width: 46, height: 46, borderRadius: 23, background: C.peach, display: 'grid', placeItems: 'center', fontFamily: FONT.sans, fontWeight: 700, fontSize: 20, color: C.coral}}>you</div>
              <div style={{fontFamily: FONT.sans, fontWeight: 700, fontSize: 30, color: C.ink}}>AUTOMATION</div>
              <div style={{marginLeft: 'auto', padding: '8px 14px', borderRadius: 999, background: C.lav, fontFamily: FONT.sans, fontWeight: 700, fontSize: 18, color: C.violet, ...pop(g, wordAt('cta', 1, 5))}}>Workflow sent in DM ✓</div>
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
            <div style={{marginLeft: 'auto', padding: '16px 26px', borderRadius: 16, background: followed ? '#34324A' : C.violet, color: '#fff', fontFamily: FONT.sans, fontWeight: 700, fontSize: 26, transform: `scale(${followed && g < wordAt('cta', 2, 2) + 9 ? 0.92 : 1})`}}>
              {followed ? 'Following ✓' : 'Follow'}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// ── top bar + step label ─────────────────────────────────────────────────────────────────────────────────
const Top: React.FC<{g: number; id: SceneId}> = ({g, id}) => {
  const p = prog(g, SCENES[id].from, 12, ease.out);
  const steps = ['reply', 'order', 'product', 'cart', 'inbox'] as SceneId[];
  const si = steps.indexOf(id);
  return (
    <>
      <div style={{position: 'absolute', left: 64, top: 80, display: 'flex', alignItems: 'center', gap: 14}}>
        <Mark size={48} />
        <div style={{fontFamily: FONT.display, fontWeight: 800, fontSize: 28, color: C.ink, letterSpacing: 0.5}}>Neural Talks</div>
      </div>
      <div style={{position: 'absolute', right: 64, top: 92, fontFamily: FONT.sans, fontWeight: 700, fontSize: 20, letterSpacing: 2.5, color: C.muted}}>AI AUTOMATION</div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 210, textAlign: 'center', opacity: p, transform: `translateY(${(1 - p) * 18}px)`}}>
        <Pill text={LABEL[id]} tone={id === 'problem' ? 'red' : id === 'result' ? 'green' : 'violet'} />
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
