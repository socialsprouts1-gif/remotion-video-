import React from 'react';
import {Easing} from 'remotion';
import {abs, BACK, Callout, Chars, ChatGlyph, clamp01, Cursor, E, ease, EXPO, lerp, Logo, MONO, path, SANS, Scribble, START, T, Tag, win} from '../kit';

// phone geometry (global px)
const PX = 240;
const PY = 250;
const PW = 600;
const PH = 1220;
const BZ = 16; // bezel
const SW = PW - BZ * 2;
const SH = PH - BZ * 2;
const HEAD = 160; // status + header
const INPUT = 96;
const AREA = SH - HEAD - INPUT; // visible chat height

type Msg = {id: string; at: number; side: 'in' | 'out'; h: number; body: (t: number) => React.ReactNode; w?: number};

const Bubble: React.FC<{side: 'in' | 'out'; w?: number; children: React.ReactNode; time?: string; pad?: number}> = ({side, w, children, time = '9:41', pad = 18}) => (
  <div
    style={{
      width: w,
      maxWidth: 440,
      padding: pad,
      paddingBottom: pad + 14,
      borderRadius: 26,
      borderTopLeftRadius: side === 'in' ? 6 : 26,
      borderTopRightRadius: side === 'out' ? 6 : 26,
      background: side === 'in' ? T.inB : T.outB,
      boxShadow: '0 6px 16px rgba(0,0,0,0.25)',
      position: 'relative',
      fontFamily: SANS,
      fontSize: 27,
      lineHeight: 1.32,
      color: '#EAF1EC',
      boxSizing: 'border-box',
    }}
  >
    {children}
    <div style={{position: 'absolute', right: 16, bottom: 8, fontSize: 17, color: 'rgba(234,241,236,0.55)', display: 'flex', gap: 6}}>
      {time}
      {side === 'out' ? <span style={{color: '#5BD1FF'}}>✓✓</span> : null}
    </div>
  </div>
);

const Btn: React.FC<{children: React.ReactNode; hot?: number}> = ({children, hot = 0}) => (
  <div style={{marginTop: 10, height: 64, borderRadius: 18, background: `rgba(194,255,61,${0.06 + hot * 0.22})`, border: `1.5px solid rgba(194,255,61,${0.18 + hot * 0.6})`, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontFamily: SANS, fontWeight: 700, fontSize: 26, color: T.lime}}>{children}</div>
);

/** CSS-only product shot: a perfume bottle on a soft backdrop */
const ProductShot: React.FC<{t: number; w: number; h: number}> = ({t, w, h}) => (
  <div style={{width: w, height: h, borderRadius: 18, overflow: 'hidden', position: 'relative', background: 'radial-gradient(120% 90% at 70% 20%, #FFE3D6 0%, #F7B7A8 45%, #C9737A 100%)'}}>
    {[0, 1, 2, 3, 4].map((i) => (
      <div key={i} style={abs([30, 300, 60, 330, 250][i], [210, 40, 60, 200, 230][i], {width: [80, 60, 46, 70, 54][i], height: [80, 60, 46, 70, 54][i], borderRadius: '50%', background: 'radial-gradient(circle at 35% 35%, #FFD0D6, #E0697E 60%, #A83A55)', opacity: 0.85, transform: `rotate(${i * 40 + t * 8}deg)`})} />
    ))}
    <div style={abs(w / 2 - 22, 52, {width: 44, height: 40, borderRadius: 8, background: 'linear-gradient(90deg,#B98A3E,#F3D58C,#B98A3E)'})} />
    <div style={abs(w / 2 - 14, 88, {width: 28, height: 18, background: 'linear-gradient(90deg,#d9c8c0,#fff,#d9c8c0)'})} />
    <div style={abs(w / 2 - 80, 104, {width: 160, height: 170, borderRadius: 28, background: 'linear-gradient(110deg, rgba(255,255,255,0.75) 0%, rgba(255,214,224,0.55) 40%, rgba(214,120,150,0.7) 100%)', border: '2px solid rgba(255,255,255,0.8)', boxShadow: '0 20px 40px rgba(120,30,60,0.35), inset 0 0 30px rgba(255,255,255,0.5)'})}>
      <div style={abs(30, 60, {width: 100, height: 54, borderRadius: 8, background: 'rgba(255,255,255,0.85)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'})}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 15, letterSpacing: 3, color: '#7A3043'}}>VELOUR</div>
        <div style={{fontFamily: SANS, fontSize: 11, letterSpacing: 2, color: '#A0566A'}}>ROSE OUD</div>
      </div>
      <div style={abs(-20, -10, {width: 40, height: 200, background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.7), transparent)', transform: `translateX(${((t * 60) % 260) - 40}px) rotate(14deg)`})} />
    </div>
  </div>
);

const MapCard: React.FC<{t: number; at: number}> = ({t, at}) => {
  const pin = ease(t, at + 0.25, at + 0.7, BACK);
  return (
    <div style={{width: 400, height: 220, borderRadius: 16, overflow: 'hidden', position: 'relative', background: '#16201C'}}>
      <svg width={400} height={220} style={{position: 'absolute'}}>
        {[30, 90, 150, 200].map((y, i) => (
          <line key={`h${i}`} x1={0} x2={400} y1={y} y2={y + (i % 2 ? 14 : -10)} stroke="#25332D" strokeWidth={i === 1 ? 12 : 6} />
        ))}
        {[60, 170, 280, 350].map((x, i) => (
          <line key={`v${i}`} x1={x} x2={x + (i % 2 ? -20 : 16)} y1={0} y2={220} stroke="#25332D" strokeWidth={i === 2 ? 12 : 6} />
        ))}
        <path d="M0 175 C 120 140, 220 190, 400 120" stroke="#2F6B4F" strokeWidth={8} fill="none" opacity={0.6} />
      </svg>
      <div style={abs(200 - 60 * pin, 112 - 60 * pin, {width: 120 * pin, height: 120 * pin, borderRadius: '50%', background: 'rgba(194,255,61,0.16)', border: '2px solid rgba(194,255,61,0.4)'})} />
      <div style={abs(178, 52 - (1 - pin) * 60, {opacity: pin})}>
        <svg width={44} height={60} viewBox="0 0 44 60">
          <path d="M22 2C11 2 2 11 2 22c0 15 20 36 20 36s20-21 20-36C42 11 33 2 22 2z" fill={T.lime} stroke="#0B0F0C" strokeWidth={3} />
          <circle cx={22} cy={22} r={7} fill="#0B0F0C" />
        </svg>
      </div>
      <div style={abs(14, 178, {fontFamily: SANS, fontSize: 20, fontWeight: 600, color: '#CFE3D7'})}>Indiranagar, Bengaluru</div>
    </div>
  );
};

const Typing: React.FC<{t: number}> = ({t}) => (
  <div style={{display: 'flex', gap: 8, padding: '22px 26px', borderRadius: 26, borderTopLeftRadius: 6, background: T.inB, width: 'fit-content'}}>
    {[0, 1, 2].map((i) => (
      <div key={i} style={{width: 12, height: 12, borderRadius: 6, background: '#9FB3A9', opacity: 0.4 + 0.6 * Math.max(0, Math.sin(t * 9 - i * 0.9))}} />
    ))}
  </div>
);

const buildMsgs = (): Msg[] => {
  const tapYes = E('tapYes');
  return [
    {id: 'hi', at: E('m_hi'), side: 'out', h: 118, body: () => <Bubble side="out">Hi! Is the Rose Oud perfume available?</Bubble>},
    {
      id: 'prod',
      at: E('m_prod'),
      side: 'in',
      h: 556,
      body: (t) => (
        <Bubble side="in" w={440} pad={12}>
          <ProductShot t={t} w={416} h={300} />
          <div style={{padding: '14px 8px 0'}}>
            <div style={{fontWeight: 800, fontSize: 28}}>Velour Rose Oud · 50 ml</div>
            <div style={{fontSize: 23, color: '#B9C7BF', marginTop: 4}}>Long-lasting floral oud, made in small batches.</div>
            <div style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 10}}>
              <span style={{padding: '4px 12px', borderRadius: 10, background: T.lime, color: '#0B0F0C', fontWeight: 800, fontSize: 20}}>40% OFF</span>
              <span style={{fontWeight: 800, fontSize: 30}}>₹499</span>
              <span style={{fontSize: 22, color: '#7F9188', textDecoration: 'line-through'}}>₹829</span>
            </div>
          </div>
        </Bubble>
      ),
    },
    {
      id: 'ask',
      at: E('m_ask'),
      side: 'in',
      h: 240,
      body: (t) => (
        <Bubble side="in" w={440}>
          Would you like to buy it today?
          <Btn hot={ease(t, tapYes - 0.05, tapYes + 0.1) * (1 - ease(t, tapYes + 0.8, tapYes + 1.2))}>Yes, buy now</Btn>
          <Btn>Not now</Btn>
        </Bubble>
      ),
    },
    {id: 'yes', at: E('m_yes'), side: 'out', h: 92, body: () => <Bubble side="out">Yes, buy now</Bubble>},
    {id: 'nameq', at: E('m_name_q'), side: 'in', h: 118, body: () => <Bubble side="in">Great choice! May I have your name?</Bubble>},
    {id: 'name', at: E('m_name'), side: 'out', h: 92, body: () => <Bubble side="out">Ananya Rao</Bubble>},
    {
      id: 'locq',
      at: E('m_loc_q'),
      side: 'in',
      h: 196,
      body: () => (
        <Bubble side="in" w={440}>
          Please share your delivery location.
          <Btn>◉ Send location</Btn>
        </Bubble>
      ),
    },
    {
      id: 'loc',
      at: E('m_loc'),
      side: 'out',
      h: 262,
      body: (t) => (
        <Bubble side="out" pad={10}>
          <MapCard t={t} at={E('m_loc')} />
        </Bubble>
      ),
    },
    {
      id: 'pay',
      at: E('m_pay'),
      side: 'in',
      h: 262,
      body: (t) => (
        <Bubble side="in" w={440}>
          <div style={{fontSize: 22, letterSpacing: 2, color: '#9FB3A9', fontFamily: MONO}}>ORDER #NC-2041</div>
          <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 6}}>
            <span>Rose Oud × 1</span>
            <b>₹499</b>
          </div>
          <Btn hot={ease(t, E('tapPay') - 0.05, E('tapPay') + 0.1)}>Pay ₹499 securely</Btn>
        </Bubble>
      ),
    },
    {
      id: 'conf',
      at: E('m_conf'),
      side: 'in',
      h: 196,
      body: () => (
        <Bubble side="in" w={440}>
          <div style={{display: 'flex', alignItems: 'center', gap: 10, fontWeight: 800, color: T.lime}}>
            <span style={{width: 30, height: 30, borderRadius: 15, background: T.lime, color: '#0B0F0C', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 20}}>✓</span>
            Payment received
          </div>
          <div style={{marginTop: 6}}>Order #NC-2041 is confirmed and ships tomorrow. Thank you, Ananya!</div>
        </Bubble>
      ),
    },
  ];
};
const MSGS = buildMsgs();
const GAP = 18;

const ChatScreen: React.FC<{t: number}> = ({t}) => {
  // typing indicator shows 0.7s before each bot message
  const nextBot = MSGS.find((m) => m.side === 'in' && t < m.at && t > m.at - 0.75);
  const typingK = nextBot ? ease(t, nextBot.at - 0.75, nextBot.at - 0.55, EXPO) : 0;
  let used = 0;
  for (const m of MSGS) used += (m.h + GAP) * ease(t, m.at, m.at + 0.35, EXPO);
  used += 80 * typingK;
  const scroll = Math.max(0, used - AREA + 30);
  // payment sheet
  const sheet = ease(t, E('sheet'), E('sheet') + 0.45, EXPO) * (1 - ease(t, E('paid') + 0.55, E('paid') + 0.95, Easing.in(Easing.cubic)));
  const paidK = ease(t, E('paid'), E('paid') + 0.35, BACK);
  return (
    <div style={{position: 'absolute', inset: 0, background: T.chatBg, overflow: 'hidden'}}>
      {/* subtle doodle pattern */}
      <div style={{position: 'absolute', inset: 0, opacity: 0.07, backgroundImage: 'radial-gradient(circle at 20px 20px, #9fe 1.5px, transparent 2px)', backgroundSize: '44px 44px'}} />
      {/* header */}
      <div style={abs(0, 0, {width: SW, height: HEAD, background: '#101A16', borderBottom: '1px solid rgba(255,255,255,0.06)'})}>
        <div style={abs(36, 16, {fontFamily: SANS, fontWeight: 700, fontSize: 22, color: '#DCE6E0'})}>9:41</div>
        <div style={abs(SW - 110, 20, {display: 'flex', gap: 6})}>
          {[10, 14, 18].map((h) => (
            <div key={h} style={{width: 6, height: h, marginTop: 18 - h, borderRadius: 2, background: '#DCE6E0'}} />
          ))}
          <div style={{width: 34, height: 16, borderRadius: 5, border: '2px solid #DCE6E0', marginLeft: 8}} />
        </div>
        <div style={abs(22, 82, {fontFamily: SANS, fontSize: 40, color: '#DCE6E0'})}>‹</div>
        <div style={abs(62, 70, {width: 64, height: 64, borderRadius: 32, background: 'radial-gradient(circle at 35% 30%, #FFD0D6, #C9737A)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 900, fontSize: 26, color: '#5A1E2E'})}>V</div>
        <div style={abs(142, 72, {fontFamily: SANS})}>
          <div style={{display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, fontSize: 28, color: '#EAF1EC'}}>
            Velour Perfumes
            <span style={{width: 24, height: 24, borderRadius: 12, background: T.wa, color: '#06130C', fontSize: 15, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900}}>✓</span>
          </div>
          <div style={{fontSize: 20, color: T.lime, marginTop: 2}}>{nextBot ? 'typing…' : 'Business account · replies instantly'}</div>
        </div>
      </div>
      {/* messages */}
      <div style={abs(0, HEAD, {width: SW, height: AREA, overflow: 'hidden'})}>
        <div style={{position: 'absolute', left: 0, top: 18, width: SW, transform: `translateY(${-scroll}px)`}}>
          {MSGS.map((m) => {
            const k = ease(t, m.at, m.at + 0.35, EXPO);
            if (k <= 0) return null;
            const pop = ease(t, m.at, m.at + 0.45, BACK);
            return (
              <div key={m.id} style={{height: (m.h + GAP) * k, display: 'flex', justifyContent: m.side === 'in' ? 'flex-start' : 'flex-end', padding: '0 22px'}}>
                <div style={{transform: `scale(${lerp(0.6, 1, pop)}) translateY(${(1 - k) * 20}px)`, transformOrigin: m.side === 'in' ? '0% 0%' : '100% 0%', opacity: k}}>{m.body(t)}</div>
              </div>
            );
          })}
          {typingK > 0 ? (
            <div style={{height: 80 * typingK, padding: '0 22px', opacity: typingK}}>
              <Typing t={t} />
            </div>
          ) : null}
        </div>
      </div>
      {/* input bar */}
      <div style={abs(0, SH - INPUT, {width: SW, height: INPUT, background: '#101A16', display: 'flex', alignItems: 'center', gap: 14, padding: '0 18px', boxSizing: 'border-box'})}>
        <div style={{flex: 1, height: 62, borderRadius: 31, background: '#1B2622', fontFamily: SANS, fontSize: 24, color: '#6F827A', display: 'flex', alignItems: 'center', paddingLeft: 26}}>Message</div>
        <div style={{width: 62, height: 62, borderRadius: 31, background: T.green, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <svg width={26} height={26} viewBox="0 0 24 24">
            <path d="M3 20 L21 12 L3 4 L3 10 L15 12 L3 14 Z" fill="#fff" />
          </svg>
        </div>
      </div>
      {/* payment sheet */}
      {sheet > 0 ? (
        <>
          <div style={{position: 'absolute', inset: 0, background: `rgba(0,0,0,${0.5 * sheet})`}} />
          <div style={abs(0, SH - 520 * sheet, {width: SW, height: 540, borderRadius: '36px 36px 0 0', background: '#F6F7F2', padding: '28px 36px', boxSizing: 'border-box', fontFamily: SANS, color: '#0B0F0C'})}>
            <div style={{width: 70, height: 7, borderRadius: 4, background: '#D5D8CF', margin: '0 auto 24px'}} />
            <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
              <div style={{width: 56, height: 56, borderRadius: 14, background: 'radial-gradient(circle at 35% 30%, #FFD0D6, #C9737A)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, color: '#5A1E2E', fontSize: 24}}>V</div>
              <div>
                <div style={{fontWeight: 800, fontSize: 26}}>Velour Perfumes</div>
                <div style={{fontSize: 20, color: '#5E6660'}}>Order #NC-2041</div>
              </div>
            </div>
            <div style={{marginTop: 30, fontSize: 22, color: '#5E6660'}}>Amount to pay</div>
            <div style={{fontWeight: 900, fontSize: 76, letterSpacing: -3}}>₹499</div>
            <div style={{marginTop: 20, display: 'flex', gap: 12}}>
              {['UPI', 'Card', 'Netbanking'].map((p, i) => (
                <div key={p} style={{padding: '10px 20px', borderRadius: 14, border: `2px solid ${i === 0 ? T.green : '#E3E6DF'}`, fontWeight: 700, fontSize: 21, color: i === 0 ? T.green : '#5E6660'}}>{p}</div>
              ))}
            </div>
            <div style={{marginTop: 30, height: 84, borderRadius: 22, background: paidK > 0 ? T.green : '#0B0F0C', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, fontWeight: 800, fontSize: 28}}>
              {paidK > 0 ? (
                <>
                  <span style={{transform: `scale(${paidK})`, width: 40, height: 40, borderRadius: 20, background: '#fff', color: T.green, display: 'inline-flex', alignItems: 'center', justifyContent: 'center'}}>✓</span>
                  Payment successful
                </>
              ) : (
                <>
                  <span style={{width: 30, height: 30, borderRadius: 15, border: '4px solid rgba(255,255,255,0.3)', borderTopColor: '#fff', transform: `rotate(${t * 720}deg)`}} />
                  Processing…
                </>
              )}
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
};

/** hook + live chat demo (hook, chat1-3) */
export const Story: React.FC<{t: number}> = ({t}) => {
  const enter = ease(t, E('phoneIn'), E('phoneIn') + 0.9, EXPO);
  const headOut = ease(t, E('phoneIn') - 0.1, E('phoneIn') + 0.6);
  const sway = Math.sin(t * 0.6) * 5;
  const py = lerp(1900, PY, enter);
  // cursor taps: Yes (inside "ask" bubble) and Pay button
  const tapYes = E('tapYes');
  const tapPay = E('tapPay');
  const [cx, cy] = path(t, [
    [tapYes - 1.0, 1100, 1500],
    [tapYes - 0.1, 486, 1176],
    [tapYes + 0.6, 600, 1300],
    [tapPay - 0.9, 980, 1500],
    [tapPay - 0.1, 486, 1192],
    [tapPay + 0.6, 1100, 1700],
  ]);
  const curO = win(t, tapYes - 1.0, tapYes + 0.7, 0.25, 0.25) + win(t, tapPay - 0.9, tapPay + 0.6, 0.25, 0.25);
  return (
    <>
      {/* hook headline */}
      {headOut < 1 ? (
        <div style={abs(0, 520 - headOut * 220, {width: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 1 - headOut, filter: headOut > 0 ? `blur(${headOut * 10}px)` : undefined})}>
          <div style={{display: 'flex', alignItems: 'center', gap: 26, marginBottom: 46, opacity: ease(t, 0.05, 0.5), transform: `scale(${lerp(0.7, 1, ease(t, 0.05, 0.7, BACK))})`}}>
            <ChatGlyph size={104} />
            <div style={{width: 60, height: 3, background: LIMELINE}} />
            <Logo size={150} />
          </div>
          <Tag t={t} at={0.1} center>
            WHATSAPP BUSINESS · AUTOMATED
          </Tag>
          <div style={{height: 34}} />
          <Chars t={t} at={0.25} text="Your WhatsApp" size={120} align="center" />
          <Chars t={t} at={0.55} text="can sell for you." size={120} grad align="center" />
        </div>
      ) : null}
      {/* phone */}
      {enter > 0 ? (
        <div style={{position: 'absolute', inset: 0, perspective: 2600}}>
          <div style={abs(PX + 40, py + PH - 40, {width: PW - 80, height: 120, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(194,255,61,0.35), transparent)', filter: 'blur(30px)'})} />
          <div
            style={abs(PX, py, {
              width: PW,
              height: PH,
              borderRadius: 84,
              background: 'linear-gradient(145deg, #2A302C 0%, #0E110F 40%, #1C211E 100%)',
              boxShadow: '0 60px 120px rgba(0,0,0,0.7), inset 0 0 0 2px rgba(255,255,255,0.12), 0 0 0 1px rgba(0,0,0,0.8)',
              transform: `rotateY(${sway}deg) rotateX(${(1 - enter) * 30 + 3}deg)`,
              transformStyle: 'preserve-3d',
            })}
          >
            <div style={abs(BZ, BZ, {width: SW, height: SH, borderRadius: 68, overflow: 'hidden'})}>
              <ChatScreen t={t} />
            </div>
            <div style={abs(PW / 2 - 70, BZ + 14, {width: 140, height: 38, borderRadius: 19, background: '#000'})} />
            {/* glass reflection */}
            <div style={{position: 'absolute', inset: 0, borderRadius: 84, background: `linear-gradient(${115 + sway * 3}deg, transparent 35%, rgba(255,255,255,0.07) 45%, transparent 55%)`, pointerEvents: 'none'}} />
          </div>
        </div>
      ) : null}
      {/* annotations */}
      <Scribble x={292} y={1146} w={414} h={80} t={t} at={tapYes - 0.15} until={E('m_yes') + 0.05} />
      <Scribble x={292} y={1160} w={414} h={80} t={t} at={E('tapPay') - 0.45} until={E('sheet') + 0.1} />
      <Callout t={t} a={E('m_prod') + 0.4} b={E('m_ask') + 0.4} x={60} y={1498} text="Product shared instantly" />
      <Callout t={t} a={tapYes + 0.2} b={START.chat2 + 0.4} x={1020} y={1498} text="One tap to buy" side="r" />
      <Callout t={t} a={E('m_name') + 0.1} b={E('m_loc_q') + 0.3} x={60} y={1498} text="Name captured" />
      <Callout t={t} a={E('m_loc') + 0.4} b={E('m_pay') + 0.2} x={1020} y={1498} text="Location collected" side="r" />
      <Callout t={t} a={E('m_pay') + 0.25} b={E('tapPay') + 0.1} x={60} y={1498} text="Payment link sent" />
      <Callout t={t} a={E('paid') + 0.1} b={E('m_conf') + 0.2} x={1020} y={1498} text="Paid in seconds" side="r" />
      <Callout t={t} a={E('m_conf') + 0.35} b={START.auto + 0.1} x={60} y={1498} text="Confirmed automatically" />
      {curO > 0 ? <Cursor x={cx} y={cy} t={t} clicks={[tapYes, tapPay]} o={Math.min(1, curO)} scale={1.3} /> : null}
    </>
  );
};
const LIMELINE = 'linear-gradient(90deg, rgba(37,211,102,0.2), #C2FF3D, rgba(194,255,61,0.2))';
export const _unused = clamp01;
