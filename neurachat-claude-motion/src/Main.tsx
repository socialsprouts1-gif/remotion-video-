import React from 'react';
import {AbsoluteFill, Audio, Easing, staticFile, useCurrentFrame} from 'remotion';
import {abs, antic, arc, back, Board, C, COND, Cursor, defocus, ease, FPS, lerp, MONO, outE, PlayCard, S, SANS, Sky, spring, squash, TM, typed, useFonts} from './kit';

export {FPS};
export const DURATION = Math.round(TM.total * FPS);

const glow = (c = C.lime) => `0 0 18px ${c}88, 0 0 42px ${c}44`;

// ============================================================================
// Kinetic word: anticipation dip → rise with overshoot, stretch while moving
// ============================================================================
const KWord: React.FC<{t: number; at: number; children: React.ReactNode; size: number; color?: string; neon?: boolean; style?: React.CSSProperties}> = ({t, at, children, size, color = '#F4F4EE', neon, style}) => {
  const k = antic(t, at, 0.55, 0.12);
  if (t < at) return null;
  const v = Math.max(0, 1 - Math.abs(k - 0.5) * 2); // speed proxy → stretch
  return (
    <div
      style={{
        fontFamily: COND,
        fontWeight: 700,
        fontSize: size,
        lineHeight: 1,
        color,
        textTransform: 'uppercase',
        letterSpacing: 1,
        opacity: Math.min(1, (t - at) * 5),
        transform: `translateY(${(1 - k) * size * 0.9}px) scale(${1 - v * 0.08}, ${1 + v * 0.14})`,
        transformOrigin: 'center bottom',
        textShadow: neon ? glow(color) : '0 6px 20px rgba(0,0,0,0.45)',
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// ============================================================================
// Subtitles: small condensed words revealed one by one (reference style)
// ============================================================================
const Subs: React.FC<{t: number; onSky: boolean}> = ({t, onSky}) => {
  const li = [...TM.vo.keys()].reverse().find((i) => t >= TM.vo[i].at - 0.05);
  if (li === undefined) return null;
  const ln = TM.vo[li];
  if (t > ln.at + ln.dur + 0.35) return null;
  // word timings weighted by length
  let hl = false;
  const words = ln.say.split(' ').map((w) => {
    if (w.startsWith('*')) hl = true;
    const o = {w: w.replace(/\*/g, ''), hl};
    if (w.replace(/[.,!?]$/, '').endsWith('*') || w.endsWith('*')) hl = false;
    return o;
  });
  const tot = words.reduce((a, w) => a + w.w.length + 1, 0);
  let acc = 0;
  const tw = words.map((w) => {
    const t0 = ln.at + (acc / tot) * ln.dur * 0.95;
    acc += w.w.length + 1;
    return {...w, t0};
  });
  // chunks of up to 4 words, split on punctuation
  const chunks: (typeof tw)[] = [];
  let cur: typeof tw = [];
  for (const w of tw) {
    cur.push(w);
    if (cur.length >= 4 || /[.,!?]$/.test(w.w)) {
      chunks.push(cur);
      cur = [];
    }
  }
  if (cur.length) chunks.push(cur);
  const ch = [...chunks].reverse().find((c) => t >= c[0].t0 - 0.05) ?? chunks[0];
  return (
    <div style={abs(60, 1440, {width: 960, display: 'flex', justifyContent: 'center'})}>
     <div style={{display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '0 16px', maxWidth: 960, padding: onSky ? '6px 28px 12px' : 0, borderRadius: 20, background: onSky ? 'rgba(12,20,40,0.72)' : 'transparent'}}>
      {ch.map((w, i) => {
        const on = t >= w.t0 - 0.03;
        const k = back(t, w.t0 - 0.03, 0.28, 2.2);
        return (
          <span
            key={i}
            style={{
              fontFamily: COND,
              fontWeight: w.hl ? 700 : 500,
              fontSize: w.hl ? 62 : 54,
              color: w.hl ? C.lime : '#FFFFFF',
              opacity: on ? 1 : 0,
              display: 'inline-block',
              transform: `translateY(${(1 - k) * 26}px)`,
              textShadow: onSky ? 'none' : w.hl ? glow() : '0 3px 12px rgba(0,0,0,0.6)',
            }}
          >
            {w.w}
          </span>
        );
      })}
     </div>
    </div>
  );
};

// ============================================================================
// 1. INTRO — kinetic title, then the device card with tools + prompt
// ============================================================================
const Intro: React.FC<{t: number}> = ({t}) => {
  const T1 = 1.95; // cut to device card
  const titleOut = ease(t, T1 - 0.3, T1);
  const chips = [
    {label: 'Contacts', at: 2.4},
    {label: 'Templates', at: 3.0},
    {label: 'Chatbots', at: 3.65},
  ];
  const prompt = 'Sab VIP contacts ko naya offer bhejo';
  const sent = t > 5.3;
  return (
    <>
      {/* kinetic title */}
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6, filter: titleOut > 0 ? `blur(${titleOut * 24}px)` : undefined, opacity: 1 - titleOut, transform: `scale(${1 + titleOut * 0.15})`}}>
        <KWord t={t} at={0.2} size={168} color={C.lime} neon>
          Neura Chat
        </KWord>
        <div style={{display: 'flex', gap: 30, alignItems: 'flex-end'}}>
          <KWord t={t} at={0.85} size={120}>
            ab
          </KWord>
          <KWord t={t} at={1.0} size={150} color="#FFFFFF">
            Claude
          </KWord>
        </div>
        <KWord t={t} at={1.35} size={120} color="#BFC9C3">
          ke andar.
        </KWord>
      </div>
      {/* device card */}
      {t > T1 - 0.05 ? (
        <div style={{position: 'absolute', inset: 0, ...defocus(t, T1, 99)}}>
          {/* staging: card floats with a slow secondary bob */}
          <div style={abs(110, 420 + Math.sin(t * 1.6) * 8, {width: 860, height: 900, transform: `rotate(${lerp(-3, -1.2, outE(t, T1, T1 + 1))}deg)`})}>
            {/* blue speech tag */}
            <div style={abs(470, -86, {transform: `scale(${back(t, T1 + 0.5, 0.4)})`, transformOrigin: '30% 100%'})}>
              <div style={{background: C.blue, color: '#fff', fontFamily: SANS, fontWeight: 700, fontSize: 32, padding: '14px 28px', borderRadius: 999, boxShadow: '0 10px 30px rgba(33,72,245,0.5)', whiteSpace: 'nowrap'}}>Ek prompt se ✦</div>
              <div style={abs(60, 58, {width: 0, height: 0, borderLeft: '14px solid transparent', borderRight: '14px solid transparent', borderTop: `18px solid ${C.blue}`})} />
            </div>
            <div style={{position: 'absolute', inset: 0, borderRadius: 56, background: '#111513', padding: 22, boxSizing: 'border-box', boxShadow: '0 40px 90px rgba(0,0,0,0.6), inset 0 0 0 2px #2C3430'}}>
              <div style={abs(42, 26, {display: 'flex', alignItems: 'center', gap: 10, fontFamily: SANS, fontSize: 22, color: '#9FB0A8', fontWeight: 600})}>
                <div style={{width: 12, height: 12, borderRadius: 6, background: C.wa, boxShadow: `0 0 10px ${C.wa}`}} />
                Neura Chat × Claude
              </div>
              <div style={{position: 'absolute', left: 22, right: 22, top: 70, bottom: 22, borderRadius: 38, background: '#FAF9F5', overflow: 'hidden'}}>
                {/* generic assistant header */}
                <div style={{height: 96, borderBottom: `2px solid ${C.line}`, display: 'flex', alignItems: 'center', gap: 16, padding: '0 36px'}}>
                  <div style={{width: 46, height: 46, borderRadius: 23, background: C.claude}} />
                  <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 32, color: C.ink}}>Claude</div>
                  <div style={{flex: 1}} />
                  <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 22, color: '#1A7F43', background: '#E3F6EA', padding: '8px 16px', borderRadius: 999}}>Neura Chat connected</div>
                </div>
                <div style={{padding: '34px 36px'}}>
                  <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 26, color: C.sub, marginBottom: 20}}>Neura Chat tools</div>
                  <div style={{display: 'flex', flexDirection: 'column', gap: 18}}>
                    {chips.map((c) => {
                      const sq = squash(t, c.at + 0.18, 0.22);
                      const k = back(t, c.at, 0.4, 2);
                      if (t < c.at) return <div key={c.label} style={{height: 96}} />;
                      return (
                        <div key={c.label} style={{height: 96, borderRadius: 24, background: '#fff', border: `2px solid ${C.line}`, display: 'flex', alignItems: 'center', gap: 22, padding: '0 28px', boxShadow: '0 10px 24px rgba(0,0,0,0.06)', opacity: Math.min(1, k * 2), transform: `translateX(${(1 - k) * 120}px) scale(${sq.sx}, ${sq.sy})`}}>
                          <div style={{width: 52, height: 52, borderRadius: 14, background: C.purple, boxShadow: `0 0 16px ${C.purple}66`}} />
                          <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 36, color: C.ink}}>{c.label}</div>
                          <div style={{flex: 1}} />
                          <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 24, color: '#1A7F43'}}>ready</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
                {/* prompt box */}
                <div style={abs(30, 560, {width: 756, height: 130, borderRadius: 30, border: `3px solid ${t > 4.3 ? C.ink : C.line}`, background: '#fff', display: 'flex', alignItems: 'center', padding: '0 24px 0 30px', boxSizing: 'border-box', gap: 16})}>
                  <div style={{flex: 1, fontFamily: SANS, fontWeight: 500, fontSize: 32, color: sent ? '#B5B5B5' : C.ink}}>
                    {sent ? 'Reply…' : typed(prompt, t, 4.3, 30) || <span style={{color: '#B5B5B5'}}>Neura Chat se kuch bhi karwao…</span>}
                    {!sent && t > 4.3 && Math.floor(t * 3) % 2 === 0 ? <span style={{color: C.claude}}>|</span> : null}
                  </div>
                  <div style={{width: 76, height: 76, borderRadius: 22, background: C.claude, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${squash(t, 5.3, 0.3).sx})`}}>
                    <svg width={36} height={36} viewBox="0 0 24 24">
                      <path d="M12 19V5M5 12l7-7 7 7" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </div>
                </div>
                {sent ? (
                  <div style={abs(30, 720, {width: 756, display: 'flex', alignItems: 'center', gap: 14, fontFamily: SANS, fontWeight: 600, fontSize: 28, color: '#1A7F43', ...{opacity: ease(t, 5.35, 5.6)}})}>
                    <div style={{width: 18, height: 18, borderRadius: 9, background: C.wa}} /> 248 contacts ko bheja ja raha hai…
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
};

// ============================================================================
// 2. CARDS — "Bas 4 simple steps": a hand of cards fans in on arcs, one flips
// ============================================================================
const Cards: React.FC<{t: number}> = ({t}) => {
  const lt = t - S.cards;
  const pull = 1.45; // card leaves the fan
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={abs(0, 330, {width: 1080, textAlign: 'center'})}>
        <div style={{display: 'flex', justifyContent: 'center', gap: 26, alignItems: 'flex-end'}}>
          <KWord t={lt} at={0.25} size={130}>
            Bas
          </KWord>
          <KWord t={lt} at={0.4} size={200} color={C.lime} neon>
            4
          </KWord>
          <KWord t={lt} at={0.55} size={130}>
            simple
          </KWord>
        </div>
        <div style={{display: 'flex', justifyContent: 'center'}}>
          <KWord t={lt} at={0.75} size={170} color={C.lime} neon>
            steps
          </KWord>
        </div>
      </div>
      {/* fan of 4 cards */}
      {[0, 1, 2, 3].map((i) => {
        const at = 0.05 + i * 0.09;
        const k = back(lt, at, 0.6, 1.4);
        const rot = (i - 1.5) * 13 * k;
        const isPulled = i === 3;
        const pk = isPulled ? ease(lt, pull, pull + 0.6, Easing.inOut(Easing.cubic)) : 0;
        const [px, py] = arc(pk, [0, 0], [-260, -220], [-142, -330]);
        const flip = isPulled ? ease(lt, pull + 0.35, pull + 0.75) : 0;
        const showFace = flip > 0.5;
        const cardW = 230;
        return (
          <div
            key={i}
            style={abs(540 - cardW / 2 + (i - 1.5) * 95 + px * 1, 1070 + (1 - k) * 700 + Math.abs(i - 1.5) * 18 + py, {
              width: cardW,
              height: cardW * 1.42,
              transform: `rotate(${rot * (1 - pk)}deg) rotateY(${flip * 180}deg) scale(${1 + pk * 0.45})`,
              transformOrigin: isPulled && pk > 0 ? `50% ${lerp(120, 50, pk)}%` : '50% 120%',
              zIndex: isPulled ? 5 : i,
            })}
          >
            <PlayCard
              w={cardW}
              face={
                showFace ? (
                  <div style={{position: 'absolute', inset: 0, transform: 'scaleX(-1)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
                    <div style={abs(14, 10, {fontFamily: COND, fontWeight: 700, fontSize: 34, color: '#B3261E'})}>4</div>
                    <div style={{fontFamily: COND, fontWeight: 700, fontSize: 110, color: '#B3261E', lineHeight: 1}}>4</div>
                    <div style={{fontFamily: COND, fontWeight: 500, fontSize: 26, color: '#2A2A2A', textAlign: 'center', lineHeight: 1.1}}>
                      Steps to
                      <br />
                      connect
                    </div>
                  </div>
                ) : undefined
              }
            />
          </div>
        );
      })}
    </div>
  );
};

// ============================================================================
// 3. STEPS — retro setup window on a sky, one window per step
// ============================================================================
const Bevel = (up = true): React.CSSProperties => ({
  borderTop: `3px solid ${up ? '#fff' : C.winDark}`,
  borderLeft: `3px solid ${up ? '#fff' : C.winDark}`,
  borderRight: `3px solid ${up ? '#5A5A5A' : '#fff'}`,
  borderBottom: `3px solid ${up ? '#5A5A5A' : '#fff'}`,
});
const RetroWindow: React.FC<{n: number; title: string; t: number; children: React.ReactNode}> = ({n, title, t, children}) => {
  // follow-through: window lands and settles
  const s = spring(t, 0.0, 1.6, 7);
  return (
    <div style={abs(90, 320, {width: 900, height: 960, background: C.win, ...Bevel(), boxShadow: '0 40px 80px rgba(10,30,70,0.35)', transform: `translateY(${(1 - s) * 60}px)`})}>
      <div style={{height: 52, background: `linear-gradient(90deg, ${C.navy}, #2A52D8)`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: SANS, fontWeight: 700, fontSize: 26, position: 'relative'}}>
        Neura Chat Setup
        {[0, 1].map((i) => (
          <div key={i} style={abs(900 - 6 - (i + 1) * 44, 8, {width: 36, height: 32, background: C.win, ...Bevel(), boxSizing: 'border-box'})} />
        ))}
        <div style={abs(8, 8, {width: 36, height: 32, background: C.win, ...Bevel(), boxSizing: 'border-box'})} />
      </div>
      <div style={{height: 44, display: 'flex', alignItems: 'center', gap: 30, padding: '0 18px', fontFamily: SANS, fontSize: 24, color: '#111'}}>
        {['File', 'Edit', 'View', 'Tools', 'Help'].map((m) => (
          <span key={m}>
            <u>{m[0]}</u>
            {m.slice(1)}
          </span>
        ))}
      </div>
      <div style={{height: 40, margin: '0 10px', display: 'flex', alignItems: 'center', gap: 8}}>
        {Array.from({length: 7}, (_, i) => (
          <div key={i} style={{width: 34, height: 30, background: C.win, ...Bevel(), boxSizing: 'border-box'}} />
        ))}
        <div style={{flex: 1, height: 30, background: '#fff', ...Bevel(false), boxSizing: 'border-box', marginLeft: 10, fontFamily: MONO, fontSize: 18, display: 'flex', alignItems: 'center', paddingLeft: 10, color: '#333'}}>C:\NEURACHAT\STEP_{n}</div>
      </div>
      <div style={{position: 'absolute', left: 10, right: 10, top: 150, bottom: 10, background: '#fff', ...Bevel(false), overflow: 'hidden'}}>
        <div style={{height: 34, background: C.navy, color: '#fff', fontFamily: MONO, fontSize: 18, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>step_{n}.exe</div>
        <div style={{padding: '26px 40px 0'}}>
          <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 28, color: '#444'}}>({n}) Step {n} of 4</div>
          <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 56, color: '#111', lineHeight: 1.1, marginTop: 6, minHeight: 124}}>
            {typed(title, t, 0.2, 40)}
            {typed(title, t, 0.2, 40).length < title.length ? <span style={{opacity: 0.4}}>{title.slice(typed(title, t, 0.2, 40).length)}</span> : null}
          </div>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 230, bottom: 0}}>{children}</div>
      </div>
    </div>
  );
};

const Btn: React.FC<{children: React.ReactNode; press?: number; primary?: boolean; style?: React.CSSProperties}> = ({children, press = 0, primary, style}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', justifyContent: 'center', padding: '16px 34px', background: primary ? C.ink : C.win, color: primary ? '#fff' : '#111', fontFamily: SANS, fontWeight: 700, fontSize: 30, ...(primary ? {borderRadius: 14} : Bevel(press < 0.5)), transform: `scale(${1 - press * 0.08})`, ...style}}>{children}</div>
);
/** link shown only as blurred bars — never a real URL */
const BlurLink: React.FC<{k?: number}> = ({k = 1}) => (
  <div style={{display: 'flex', gap: 10, alignItems: 'center', filter: 'blur(5px)', opacity: k}}>
    {[120, 90, 160, 70, 110].map((w, i) => (
      <div key={i} style={{width: w, height: 22, borderRadius: 6, background: i % 2 ? '#7A8AA0' : '#4A5A70'}} />
    ))}
  </div>
);
/** cursor travelling on an arc with slow-in/slow-out, then pressing */
const useCursor = (t: number, from: [number, number], to: [number, number], a: number, b: number, lift = 160) => {
  const k = ease(t, a, b);
  const mid: [number, number] = [(from[0] + to[0]) / 2 + 60, Math.min(from[1], to[1]) - lift];
  return arc(k, from, mid, to);
};
const pressAt = (t: number, a: number) => (t >= a && t < a + 0.18 ? 1 : 0);

const Step1: React.FC<{t: number}> = ({t}) => {
  const click = 2.55;
  const [cx, cy] = useCursor(t, [760, 760], [700, 300], 1.6, 2.4);
  const toast = back(t, click + 0.1, 0.45, 2.2);
  return (
    <>
      <div style={abs(40, 20, {width: 800, ...rise(t, 0.45)})}>
        <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 26, color: '#555'}}>Neura Chat › Integrations</div>
        <div style={{marginTop: 16, padding: 26, ...Bevel(false), background: '#F4F4F4'}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
            <div style={{width: 54, height: 54, borderRadius: 27, background: C.claude}} />
            <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 34}}>Claude connector</div>
          </div>
          <div style={{marginTop: 22, display: 'flex', alignItems: 'center', gap: 18}}>
            <div style={{flex: 1, height: 74, background: '#fff', ...Bevel(false), display: 'flex', alignItems: 'center', paddingLeft: 18, overflow: 'hidden'}}>
              <BlurLink />
            </div>
            <Btn press={pressAt(t, click)}>Copy</Btn>
          </div>
        </div>
      </div>
      {t > click ? (
        <div style={abs(230, 420, {transform: `scale(${toast})`, opacity: Math.min(1, toast * 2)})}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, background: C.ink, color: '#fff', padding: '22px 36px', borderRadius: 18, fontFamily: SANS, fontWeight: 700, fontSize: 34, boxShadow: '0 20px 40px rgba(0,0,0,0.3)'}}>
            <span style={{color: C.lime}}>✓</span> Link copied
          </div>
        </div>
      ) : null}
      {t > 1.4 ? <Cursor x={cx} y={cy} press={pressAt(t, click)} /> : null}
    </>
  );
};

const Step2: React.FC<{t: number}> = ({t}) => {
  const paste = 3.55;
  const add = 3.98;
  const [cx, cy] = useCursor(t, [620, 260], [430, 365], 2.6, 3.3, 90);
  const [cx2, cy2] = useCursor(t, [430, 365], [680, 520], 3.6, 3.95, 60);
  const done = t > add + 0.1;
  return (
    <>
      <div style={abs(40, 10, {width: 800, ...rise(t, 0.4)})}>
        <div style={{fontFamily: SANS, fontWeight: 800, fontSize: 34}}>Add custom connector</div>
        <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 24, color: '#666', marginTop: 20}}>Name</div>
        <div style={{height: 70, marginTop: 8, background: '#fff', ...Bevel(false), display: 'flex', alignItems: 'center', padding: '0 18px', fontFamily: SANS, fontSize: 32}}>{typed('Neura Chat', t, 1.2, 14)}</div>
        <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 24, color: '#666', marginTop: 20}}>Connector URL</div>
        <div style={{height: 70, marginTop: 8, background: t > paste && t < paste + 0.12 ? '#FFF7B0' : '#fff', ...Bevel(false), display: 'flex', alignItems: 'center', padding: '0 18px', overflow: 'hidden'}}>{t > paste ? <BlurLink k={ease(t, paste, paste + 0.15)} /> : null}</div>
        <div style={{display: 'flex', justifyContent: 'flex-end', marginTop: 24}}>
          <Btn primary press={pressAt(t, add)}>
            Add
          </Btn>
        </div>
      </div>
      {t > paste - 0.05 && t < paste + 0.8 ? (
        <div style={abs(520, 300, {...{opacity: 1 - ease(t, paste + 0.5, paste + 0.8)}, transform: `scale(${back(t, paste - 0.05, 0.3, 2.5)})`})}>
          <div style={{background: C.ink, color: C.lime, fontFamily: MONO, fontWeight: 700, fontSize: 30, padding: '10px 22px', borderRadius: 12}}>Ctrl + V</div>
        </div>
      ) : null}
      {done ? (
        <div style={abs(40, 560, {width: 800, ...rise(t, add + 0.1, 0.4)})}>
          <div style={{display: 'flex', alignItems: 'center', gap: 18, padding: '20px 24px', background: '#EEF9F1', border: '2px solid #9ED9B1', borderRadius: 16}}>
            <div style={{width: 46, height: 46, borderRadius: 23, background: C.wa, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 28}}>✓</div>
            <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 32}}>Neura Chat added</div>
          </div>
        </div>
      ) : null}
      {t > 2.5 ? t < 3.6 ? <Cursor x={cx} y={cy} /> : <Cursor x={cx2} y={cy2} press={pressAt(t, add)} /> : null}
    </>
  );
};

const Toggle: React.FC<{on: number; at: number; t: number; size?: number}> = ({on, at, t, size = 1}) => {
  // knob stretches while travelling, squashes on arrival
  const v = Math.max(0, 1 - Math.abs(on - 0.5) * 2);
  const sq = squash(t, at + 0.22, 0.25);
  return (
    <div style={{width: 96 * size, height: 52 * size, borderRadius: 26 * size, background: on > 0.5 ? C.wa : '#C9C9C9', position: 'relative', flexShrink: 0}}>
      <div style={abs(6 * size + on * 44 * size - v * 6 * size, 6 * size, {width: (40 + v * 14) * size, height: 40 * size, borderRadius: 20 * size, background: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,0.3)', transform: `scale(${sq.sx}, ${sq.sy})`})} />
    </div>
  );
};

const Step3: React.FC<{t: number}> = ({t}) => {
  const rows = ['Contacts dekhna', 'WhatsApp message bhejna', 'Templates use karna', 'Chatbot banana'];
  const allow = 3.45;
  const [cx, cy] = useCursor(t, [760, 720], [660, 640], 2.7, 3.35, 80);
  return (
    <>
      <div style={abs(40, 0, {width: 800})}>
        {rows.map((r, i) => {
          const at = 1.0 + i * 0.33;
          const on = ease(t, at, at + 0.22);
          return (
            <div key={r} style={{display: 'flex', alignItems: 'center', gap: 20, padding: '20px 4px', borderBottom: `2px solid ${C.line}`, ...rise(t, 0.35 + i * 0.08, 0.35)}}>
              <div style={{flex: 1, fontFamily: SANS, fontWeight: 700, fontSize: 34, color: '#111'}}>{r}</div>
              <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 22, color: on > 0.5 ? '#1A7F43' : '#999', width: 110}}>{on > 0.5 ? 'Allowed' : 'Off'}</div>
              <Toggle on={on} at={at} t={t} />
            </div>
          );
        })}
        <div style={{display: 'flex', justifyContent: 'flex-end', marginTop: 30}}>
          <Btn primary press={pressAt(t, allow)} style={{background: t > allow ? '#1A7F43' : C.ink}}>
            {t > allow ? '✓ Allowed' : 'Allow'}
          </Btn>
        </div>
      </div>
      {t > 2.6 ? <Cursor x={cx} y={cy} press={pressAt(t, allow)} /> : null}
    </>
  );
};

const Step4: React.FC<{t: number}> = ({t}) => {
  const tog = 1.85;
  const swap = 2.95;
  const [cx, cy] = useCursor(t, [500, 700], [730, 205], 0.9, 1.75, 120);
  const out = ease(t, swap - 0.25, swap);
  const prompt = 'Rahul ko naya offer WhatsApp karo';
  const sendAt = 3.95;
  const tool = 4.15;
  const delivered = 4.95;
  return (
    <>
      {/* connectors menu */}
      {t < swap ? (
        <div style={abs(40, 0, {width: 800, opacity: 1 - out, filter: out > 0 ? `blur(${out * 14}px)` : undefined})}>
          <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 26, color: '#555', marginBottom: 14}}>+ › Connectors</div>
          {['Google Drive', 'Neura Chat', 'Calendar'].map((r, i) => {
            const main = i === 1;
            const on = main ? ease(t, tog, tog + 0.22) : i === 0 ? 1 : 0;
            return (
              <div key={r} style={{display: 'flex', alignItems: 'center', gap: 20, padding: '22px 22px', marginBottom: 12, background: main ? '#F3F0FF' : '#F6F6F6', border: `2px solid ${main ? C.purple : C.line}`, borderRadius: 16, ...rise(t, 0.3 + i * 0.1, 0.35)}}>
                <div style={{width: 48, height: 48, borderRadius: 12, background: main ? C.purple : '#BBB'}} />
                <div style={{flex: 1, fontFamily: SANS, fontWeight: 700, fontSize: 34}}>{r}</div>
                <Toggle on={on} at={main ? tog : -9} t={t} />
              </div>
            );
          })}
        </div>
      ) : null}
      {t > 0.8 && t < swap ? <Cursor x={cx} y={cy} press={pressAt(t, tog)} /> : null}
      {/* exaggeration: BAS! */}
      {t > 2.25 && t < 3.3 ? (
        <div style={abs(250, 255, {transform: `rotate(-8deg) scale(${back(t, 2.25, 0.35, 3) * (1 - ease(t, 3.0, 3.3) * 0.3)})`, opacity: 1 - ease(t, 3.0, 3.3), zIndex: 20})}>
          <div style={{fontFamily: COND, fontWeight: 700, fontSize: 230, color: C.ink, background: C.lime, padding: '0 46px', lineHeight: 1.15, borderRadius: 24, boxShadow: '0 20px 0 #111'}}>BAS!</div>
        </div>
      ) : null}
      {/* chat */}
      {t > swap ? (
        <div style={abs(30, 0, {width: 820, height: 640, ...defocus(t, swap, 99, 0.3)})}>
          <div style={{display: 'flex', flexDirection: 'column', gap: 20}}>
            {t > sendAt ? (
              <div style={{alignSelf: 'flex-end', maxWidth: 600, background: '#EDEBE4', borderRadius: '26px 26px 6px 26px', padding: '20px 26px', fontFamily: SANS, fontWeight: 500, fontSize: 32, transform: `scale(${back(t, sendAt, 0.35)})`, transformOrigin: 'right bottom'}}>{prompt}</div>
            ) : null}
            {t > tool ? (
              <div style={{alignSelf: 'flex-start', width: 640, border: `2px solid ${C.line}`, borderRadius: 18, padding: '18px 22px', ...rise(t, tool, 0.3)}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 14, fontFamily: MONO, fontSize: 24, color: '#444'}}>
                  <div style={{width: 28, height: 28, borderRadius: 8, background: C.purple}} />
                  Neura Chat · send_whatsapp_message
                  <div style={{flex: 1}} />
                  {t < delivered ? (
                    <div style={{width: 26, height: 26, borderRadius: 13, border: '4px solid #DDD', borderTopColor: C.purple, transform: `rotate(${t * 720}deg)`}} />
                  ) : (
                    <span style={{color: '#1A7F43', fontWeight: 700}}>done</span>
                  )}
                </div>
              </div>
            ) : null}
            {t > delivered ? (
              <div style={{alignSelf: 'flex-start', ...rise(t, delivered, 0.35)}}>
                <div style={{fontFamily: SANS, fontWeight: 600, fontSize: 24, color: C.sub, marginBottom: 10}}>WhatsApp → Rahul</div>
                <div style={{background: '#D9FDD3', borderRadius: '6px 26px 26px 26px', padding: '18px 24px', maxWidth: 600, fontFamily: SANS, fontSize: 30, boxShadow: '0 4px 10px rgba(0,0,0,0.08)'}}>
                  Namaste Rahul ji! Aapke liye aaj ka special offer hai
                  <div style={{textAlign: 'right', fontSize: 22, color: '#667781', marginTop: 4}}>
                    11:02 <span style={{color: '#53BDEB', fontWeight: 800}}>✓✓</span>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
          <div style={abs(0, 470, {width: 820, height: 100, border: `3px solid ${t > 3.0 && t < sendAt ? C.ink : C.line}`, borderRadius: 26, display: 'flex', alignItems: 'center', padding: '0 20px 0 26px', boxSizing: 'border-box'})}>
            <div style={{flex: 1, fontFamily: SANS, fontSize: 30, color: t > sendAt ? '#AAA' : '#111'}}>{t > sendAt ? 'Reply…' : typed(prompt, t, 3.05, 40)}</div>
            <div style={{width: 64, height: 64, borderRadius: 18, background: C.claude, transform: `scale(${squash(t, sendAt, 0.3).sx})`}} />
          </div>
        </div>
      ) : null}
    </>
  );
};
const rise = (t: number, at: number, d = 0.4): React.CSSProperties => {
  const k = back(t, at, d, 1.4);
  return {opacity: Math.min(1, Math.max(0, (t - at) / d) * 1.5), transform: `translateY(${(1 - k) * 40}px)`};
};

const STEPS = [
  {n: 1, key: 'step1', end: 'step2', title: 'Connector link copy karo', C: Step1},
  {n: 2, key: 'step2', end: 'step3', title: 'Claude mein add karo', C: Step2},
  {n: 3, key: 'step3', end: 'step4', title: 'Access allow karo', C: Step3},
  {n: 4, key: 'step4', end: 'end', title: 'Connector ON karo', C: Step4},
] as const;

const Steps: React.FC<{t: number}> = ({t}) => (
  <>
    {STEPS.map((st) => {
      const a = S[st.key];
      const b = S[st.end];
      if (t < a - 0.01 || t > b + 0.01) return null;
      const lt = t - a;
      return (
        <div key={st.n} style={{position: 'absolute', inset: 0, ...defocus(t, a, b, 0.3)}}>
          <RetroWindow n={st.n} title={st.title} t={lt}>
            <st.C t={lt} />
          </RetroWindow>
        </div>
      );
    })}
  </>
);

// ============================================================================
// 4. END — neon stroke, cards spread, CTA
// ============================================================================
const End: React.FC<{t: number}> = ({t}) => {
  const lt = t - S.end;
  const draw = ease(lt, 0.05, 0.9, Easing.inOut(Easing.cubic));
  const len = 2600;
  const cta = 2.95;
  return (
    <>
      <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <path d="M -60 420 C 300 300, 700 120, 1140 -40" fill="none" stroke={C.lime} strokeWidth={54} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} style={{filter: `drop-shadow(0 0 22px ${C.lime})`}} />
        <path d="M 1140 1500 C 900 1580, 780 1760, 800 1990" fill="none" stroke={C.lime} strokeWidth={54} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - ease(lt, 0.3, 1.1))} style={{filter: `drop-shadow(0 0 22px ${C.lime})`}} />
      </svg>
      {/* cards spread in a row behind the type (secondary action) */}
      {[0, 1, 2, 3].map((i) => {
        const k = back(lt, 0.15 + i * 0.07, 0.55, 1.6);
        return (
          <div key={i} style={abs(lerp(420, 120 + i * 180, k), 880 + Math.sin(lt * 2 + i) * 6, {opacity: 0.35 * Math.min(1, k * 2), filter: 'blur(3px)', transform: `rotate(${(i - 1.5) * 4}deg)`})}>
            <PlayCard w={200} />
          </div>
        );
      })}
      <div style={abs(110, 640, {width: 860})}>
        <KWord t={lt} at={0.2} size={110} style={{textAlign: 'left'}}>
          Neura Chat.
        </KWord>
        <div style={{height: 14}} />
        <KWord t={lt} at={0.95} size={78} color="#CFD8D3" style={{textAlign: 'left'}}>
          Ab koi bhi
        </KWord>
        <KWord t={lt} at={1.2} size={78} color="#CFD8D3" style={{textAlign: 'left'}}>
          use kar sakta hai.
        </KWord>
      </div>
      <div style={abs(110, 1060, {width: 860})}>
        <KWord t={lt} at={cta - 0.45} size={90} style={{textAlign: 'left'}}>
          Comment karo
        </KWord>
        <div style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 6}}>
          <KWord t={lt} at={cta} size={200} color={C.lime} neon style={{textAlign: 'left'}}>
            Claude
          </KWord>
          {lt > cta + 0.3 ? (
            <div style={{transform: `scale(${back(lt, cta + 0.3, 0.4, 2.4)}) rotate(-6deg)`, background: '#fff', color: C.ink, fontFamily: SANS, fontWeight: 700, fontSize: 28, padding: '14px 22px', borderRadius: '22px 22px 22px 6px', whiteSpace: 'nowrap', boxShadow: '0 12px 30px rgba(0,0,0,0.4)'}}>Setup link DM mein</div>
          ) : null}
        </div>
      </div>
    </>
  );
};

// ============================================================================
export const Main: React.FC = () => {
  const ok = useFonts();
  const t = useCurrentFrame() / FPS;
  if (!ok) return <AbsoluteFill style={{background: C.board2}} />;
  const onSky = t >= S.step1 && t < S.end;
  // board ↔ sky blends are hidden under the defocus transitions
  const skyK = ease(t, S.step1 - 0.15, S.step1 + 0.2) * (1 - ease(t, S.end - 0.2, S.end + 0.15));
  return (
    <AbsoluteFill style={{background: C.board2, overflow: 'hidden'}}>
      <Board t={t} />
      {skyK > 0 ? (
        <div style={{position: 'absolute', inset: 0, opacity: skyK, filter: skyK < 1 ? `blur(${(1 - skyK) * 20}px)` : undefined}}>
          <Sky t={t} />
        </div>
      ) : null}
      {t < S.cards + 0.05 ? (
        <div style={{position: 'absolute', inset: 0, ...defocus(t, -1, S.cards, 0.35)}}>
          <Intro t={t} />
        </div>
      ) : null}
      {t >= S.cards - 0.05 && t < S.step1 + 0.05 ? (
        <div style={{position: 'absolute', inset: 0, ...defocus(t, S.cards, S.step1, 0.3)}}>
          <Cards t={t} />
        </div>
      ) : null}
      <Steps t={t} />
      {t >= S.end - 0.05 ? (
        <div style={{position: 'absolute', inset: 0, ...defocus(t, S.end, 99, 0.3)}}>
          <End t={t} />
        </div>
      ) : null}
      <Subs t={t} onSky={onSky} />
      <Audio src={staticFile('audio/track.wav')} />
    </AbsoluteFill>
  );
};
