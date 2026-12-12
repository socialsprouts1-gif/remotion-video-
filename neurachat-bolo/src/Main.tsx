import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, Easing, Img, interpolate, random, staticFile, useCurrentFrame} from 'remotion';
import {demos, S, theme as T} from './content';
import voTiming from './vo.json';

export const FPS = 30;
export const DURATION = Math.round(voTiming.total * FPS);

// ---------------- fonts ----------------
const SANS = 'Inter, sans-serif';
const MONO = '"Geist Mono", monospace';
let fontsReady = false;
const fontPromise =
  typeof document === 'undefined'
    ? Promise.resolve()
    : Promise.all(
        [
          new FontFace('Archivo', `url(${staticFile('fonts/Archivo.ttf')})`, {weight: '100 900', stretch: '62% 125%'}),
          new FontFace('Geist Mono', `url(${staticFile('fonts/GeistMono.ttf')})`, {weight: '100 900'}),
          new FontFace('Inter', `url(${staticFile('fonts/Inter.ttf')})`, {weight: '100 900'}),
        ].map((f) => f.load().then((ff) => (document.fonts as unknown as {add: (f: FontFace) => void}).add(ff))),
      ).then(() => {
        fontsReady = true;
      });
const useFonts = () => {
  const [ready, setReady] = useState(fontsReady);
  const [handle] = useState(() => (fontsReady ? null : delayRender('fonts')));
  useEffect(() => {
    fontPromise.then(() => {
      setReady(true);
      if (handle !== null) continueRender(handle);
    });
  }, [handle]);
  return ready;
};
let measureEl: HTMLSpanElement | null = null;
/** measure condensed display text with a real DOM span (font-stretch aware) */
const bigW = (text: string, size: number) => {
  if (!measureEl) {
    measureEl = document.createElement('span');
    Object.assign(measureEl.style, {position: 'absolute', visibility: 'hidden', whiteSpace: 'nowrap', fontFamily: 'Archivo', fontWeight: '900', fontStretch: '62%', textTransform: 'uppercase', letterSpacing: '-0.01em'});
    document.body.appendChild(measureEl);
  }
  measureEl.style.fontSize = `${size}px`;
  measureEl.textContent = text;
  return measureEl.getBoundingClientRect().width;
};
const fitBig = (lines: string[], maxW: number, maxSize = 400) => Math.min(maxSize, ...lines.map((l) => (100 * maxW) / bigW(l, 100)));

// ---------------- helpers ----------------
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = (t: number, a: number, b: number, e = Easing.inOut(Easing.cubic)) => interpolate(t, [a, b], [0, 1], {...clamp, easing: e});
const pop = (t: number, a: number, d = 0.4) => ease(t, a, a + d, Easing.out(Easing.back(1.8)));
const slam = (t: number, a: number, d = 0.22) => ease(t, a, a + d, Easing.out(Easing.exp));
const typed = (s: string, t: number, a: number, cps: number) => s.slice(0, Math.max(0, Math.min(s.length, Math.floor((t - a) * cps))));
const abs = (x: number, y: number, extra: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: x, top: y, ...extra});
const Big: React.FC<{size: number; color: string; style?: React.CSSProperties; children: React.ReactNode}> = ({size, color, style, children}) => (
  <div style={{fontFamily: 'Archivo', fontWeight: 900, fontStretch: '62%', textTransform: 'uppercase', fontSize: size, lineHeight: 0.86, letterSpacing: '-0.01em', color, whiteSpace: 'nowrap', ...style}}>{children}</div>
);
const BigLines: React.FC<{lines: string[]; color: string; t: number; at: number; gap?: number; top: number; maxW?: number; size?: number; stagger?: number}> = ({lines, color, t, at, top, maxW = 960, size, stagger = 0.12}) => {
  const s = size ?? fitBig(lines, maxW);
  return (
    <div style={{position: 'absolute', left: 0, top, width: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      {lines.map((l, i) => {
        const k = slam(t, at + i * stagger);
        return (
          <Big key={i} size={s} color={color} style={{transform: `translateY(${(1 - k) * 120}px) scale(${1 + (1 - k) * 0.25})`, opacity: k > 0 ? 1 : 0}}>
            {l}
          </Big>
        );
      })}
    </div>
  );
};

// ---------------- brand ----------------
const RAYS = [40, 33, 42, 35, 39, 32, 41, 34, 38, 33, 42, 36];
const Burst: React.FC<{size: number; color?: string}> = ({size, color = '#fff'}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100">
    {RAYS.map((L, i) => (
      <path key={i} d={`M -3.4 -5 L 3.4 -5 L 1.7 ${-L} Q 0 ${-L - 2.6} -1.7 ${-L} Z`} transform={`rotate(${(i / RAYS.length) * 360 + (i % 2 ? 6 : 0)})`} fill={color} />
    ))}
    <circle r="8" fill={color} />
  </svg>
);
const ClaudeTile: React.FC<{size: number; style?: React.CSSProperties}> = ({size, style}) => (
  <div style={{width: size, height: size, borderRadius: size * 0.24, background: T.claude, display: 'flex', alignItems: 'center', justifyContent: 'center', ...style}}>
    <Burst size={size * 0.72} />
  </div>
);
const NXTile: React.FC<{size: number; style?: React.CSSProperties}> = ({size, style}) => (
  <div style={{width: size, height: size, borderRadius: size * 0.24, background: 'linear-gradient(160deg,#151b16,#050605)', border: `${Math.max(1, size * 0.012)}px solid rgba(194,255,61,0.4)`, display: 'flex', alignItems: 'center', justifyContent: 'center', ...style}}>
    <Img src={staticFile('brand/nx.png')} style={{width: size * 0.78, height: size * 0.78, objectFit: 'contain'}} />
  </div>
);

// ---------------- chrome ----------------
const Grain: React.FC<{t: number}> = ({t}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.09, mixBlendMode: 'overlay', pointerEvents: 'none'}}>
    <filter id="g">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={Math.floor(t * 12) % 50} />
    </filter>
    <rect width="1080" height="1920" filter="url(#g)" />
  </svg>
);
const Hud: React.FC<{t: number; color: string}> = ({t, color}) => {
  const sec = Math.floor(t);
  const st: React.CSSProperties = {fontFamily: MONO, fontSize: 22, letterSpacing: 3, color, opacity: 0.75};
  const scene = [S.nahi, S.bolo, S.d1, S.d2, S.d3, S.no, S.end].filter((x) => t >= x).length + 1;
  return (
    <>
      <div style={abs(60, 64, st)}>NEURA CHAT × CLAUDE</div>
      <div style={abs(860, 64, {...st, width: 160, textAlign: 'right'})}>
        <span style={{color: Math.floor(t * 2) % 2 ? color : 'transparent'}}>●</span> 00:{String(sec).padStart(2, '0')}
      </div>
      <div style={abs(60, 1830, st)}>MCP CONNECTOR</div>
      <div style={abs(860, 1830, {...st, width: 160, textAlign: 'right'})}>{String(scene).padStart(2, '0')}/08</div>
    </>
  );
};

// ---------------- scenes ----------------
const TABS = ['Inbox', 'Contacts', 'Templates', 'Campaigns', 'Chatbots', 'Excel sheet', 'WhatsApp Web', 'Reports', 'Settings', 'Notes'];
const Hook: React.FC<{t: number}> = ({t}) => {
  const shown = TABS.filter((_, i) => t >= 0.35 + i * 0.27).length;
  const shake = ease(t, 2.6, 3.7, Easing.in(Easing.quad)) * 10;
  const sx = Math.sin(t * 71) * shake;
  const sy = Math.cos(t * 63) * shake;
  return (
    <AbsoluteFill style={{background: T.black, transform: `translate(${sx}px,${sy}px)`}}>
      <div style={abs(0, 250, {width: 1080, textAlign: 'center', fontFamily: MONO, fontSize: 34, letterSpacing: 6, color: T.grey, opacity: ease(t, 0.1, 0.4)})}>WHATSAPP BUSINESS CHALANA =</div>
      {TABS.slice(0, shown).map((name, i) => {
        const a = 0.35 + i * 0.27;
        const k = slam(t, a, 0.25);
        const x = 90 + random(`tx${i}`) * 520;
        const y = 420 + random(`ty${i}`) * 1100;
        const r = (random(`tr${i}`) - 0.5) * 18;
        return (
          <div key={name} style={abs(x, y, {transform: `rotate(${r}deg) scale(${1.4 - 0.4 * k})`, opacity: k * 0.9, padding: '22px 34px 22px 26px', borderRadius: '18px 18px 6px 6px', background: i % 3 === 0 ? T.lime : '#fff', boxShadow: '0 20px 40px rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', gap: 16, fontFamily: SANS, fontWeight: 700, fontSize: 36, color: T.ink})}>
            <div style={{width: 22, height: 22, borderRadius: 6, background: i % 2 ? T.green : T.ink}} />
            {name}
            <span style={{marginLeft: 10, color: '#888', fontWeight: 400}}>×</span>
          </div>
        );
      })}
      <div style={{position: 'absolute', left: 0, top: 640, width: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center', filter: 'drop-shadow(0 0 30px rgba(0,0,0,0.9))'}}>
        <Big size={560} color={T.lime} style={{transform: `scale(${1 + 0.06 * Math.max(0, 1 - ((t - 0.35) % 0.27) / 0.12)})`}}>
          {Math.max(1, shown)}
        </Big>
        <Big size={200} color="#fff">TABS.</Big>
      </div>
    </AbsoluteFill>
  );
};
const Nahi: React.FC<{t: number}> = ({t}) => {
  const lt = t - S.nahi;
  if (lt < 1.25) {
    return (
      <AbsoluteFill style={{background: T.lime}}>
        <BigLines lines={['AB', 'NAHI.']} color={T.ink} t={t} at={S.nahi} top={430} stagger={0.32} />
      </AbsoluteFill>
    );
  }
  const k1 = slam(lt, 1.25, 0.35);
  const x = (1 - k1) * 700;
  const xs = pop(lt, 1.55);
  return (
    <AbsoluteFill style={{background: T.black}}>
      <div style={abs(0, 330, {width: 1080, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 40})}>
        <NXTile size={230} style={{transform: `translateX(${-x}px) rotate(${-(1 - k1) * 30}deg)`}} />
        <div style={{fontFamily: SANS, fontWeight: 300, fontSize: 110, color: T.white, transform: `scale(${xs})`}}>×</div>
        <ClaudeTile size={230} style={{transform: `translateX(${x}px) rotate(${(1 - k1) * 30}deg)`}} />
      </div>
      <BigLines lines={['NEURA CHAT']} color={T.lime} t={t} at={S.nahi + 1.65} top={700} />
      <BigLines lines={['CLAUDE KE', 'ANDAR.']} color={T.white} t={t} at={S.nahi + 2.05} top={940} maxW={760} stagger={0.18} />
    </AbsoluteFill>
  );
};
const Bolo: React.FC<{t: number}> = ({t}) => {
  const lt = t - S.bolo;
  return (
    <AbsoluteFill style={{background: T.lime}}>
      <BigLines lines={['BAS', 'BOLO.']} color={T.ink} t={t} at={S.bolo} top={360} stagger={0.38} />
      <div style={abs(140, 1480, {width: 800, height: 220, display: 'flex', alignItems: 'center', justifyContent: 'space-between'})}>
        {Array.from({length: 32}, (_, i) => {
          const h = 20 + 180 * Math.abs(Math.sin(lt * 9 + i * 0.7) * Math.sin(lt * 4.3 + i * 0.31)) * ease(lt, 0.1, 0.4) * (lt < 1.95 ? 1 : 0.15);
          return <div key={i} style={{width: 14, height: h, borderRadius: 7, background: T.ink}} />;
        })}
      </div>
    </AbsoluteFill>
  );
};

// ---------------- demos ----------------
const Check: React.FC<{size: number; color?: string}> = ({size, color = '#fff'}) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke={color} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const ResultChat: React.FC<{lt: number}> = ({lt}) => (
  <div style={{width: 900, borderRadius: 34, background: '#0F1A14', border: '2px solid #1F3328', overflow: 'hidden'}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 20, padding: '24px 30px', background: '#13251B'}}>
      <div style={{width: 70, height: 70, borderRadius: 35, background: '#2F6B4A', color: '#fff', fontFamily: SANS, fontWeight: 800, fontSize: 34, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>R</div>
      <div>
        <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 34, color: T.white}}>Rahul</div>
        <div style={{fontFamily: SANS, fontSize: 22, color: '#7FA08C'}}>WhatsApp · customer</div>
      </div>
    </div>
    <div style={{padding: 30, display: 'flex', flexDirection: 'column', gap: 18}}>
      {[
        {me: false, s: 'Bhaiya mera order kab tak aayega?', tm: '10:42', at: 0},
        {me: true, s: 'Kal tak deliver ho jayega 🙂', tm: '10:44', at: 0.25},
        {me: false, s: 'Ok thank you!', tm: '10:45', at: 0.5},
      ].map((b, i) => {
        const k = pop(lt, b.at, 0.35);
        return (
          <div key={i} style={{alignSelf: b.me ? 'flex-end' : 'flex-start', maxWidth: 640, transform: `scale(${k})`, transformOrigin: b.me ? 'right center' : 'left center', padding: '18px 24px', borderRadius: 22, background: b.me ? '#1E5C3A' : '#1B2A22', fontFamily: SANS, fontSize: 32, color: T.white}}>
            {b.s}
            <span style={{fontSize: 20, color: '#8FB8A0', marginLeft: 14}}>
              {b.tm} {b.me ? '✓✓' : ''}
            </span>
          </div>
        );
      })}
    </div>
  </div>
);
const ResultSend: React.FC<{lt: number}> = ({lt}) => (
  <div style={{width: 900, display: 'flex', flexDirection: 'column', gap: 18}}>
    <div style={{borderRadius: 30, background: '#0F1A14', border: '2px solid #1F3328', padding: '28px 32px', transform: `scale(${pop(lt, 0, 0.35)})`}}>
      <div style={{fontFamily: MONO, fontSize: 22, letterSpacing: 3, color: '#7FA08C'}}>TEMPLATE · diwali_offer</div>
      <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 40, color: T.white, marginTop: 12}}>Diwali Offer 🎉 Aaj sab par 20% off!</div>
    </div>
    {['Priya', 'Aman', 'Neha'].map((n, i) => {
      const k = pop(lt, 0.25 + i * 0.18, 0.3);
      const ok = lt > 0.45 + i * 0.18;
      return (
        <div key={n} style={{display: 'flex', alignItems: 'center', gap: 22, padding: '18px 28px', borderRadius: 22, background: '#121614', border: `2px solid ${ok ? T.green : '#232A25'}`, transform: `translateX(${(1 - k) * 200}px)`, opacity: Math.min(1, k)}}>
          <div style={{width: 56, height: 56, borderRadius: 28, background: '#26302A', color: T.white, fontFamily: SANS, fontWeight: 700, fontSize: 26, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>{n[0]}</div>
          <div style={{flex: 1, fontFamily: SANS, fontWeight: 600, fontSize: 32, color: T.white}}>
            {n} <span style={{color: T.grey, fontWeight: 400, fontSize: 24}}>· new lead</span>
          </div>
          <div style={{fontFamily: SANS, fontWeight: 700, fontSize: 26, color: ok ? T.lime : T.grey}}>{ok ? 'Sent ✓✓' : '…'}</div>
        </div>
      );
    })}
  </div>
);
const ResultBot: React.FC<{lt: number}> = ({lt}) => {
  const nodes = ['“Order status?”', 'Order ID poocho', 'Status bhejo'];
  return (
    <div style={{width: 900, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      {nodes.map((n, i) => {
        const k = pop(lt, i * 0.2, 0.3);
        return (
          <React.Fragment key={n}>
            {i > 0 ? <div style={{width: 6, height: 50 * ease(lt, i * 0.2 - 0.1, i * 0.2 + 0.05), background: T.lime}} /> : null}
            <div style={{transform: `scale(${k})`, padding: '24px 40px', borderRadius: 24, background: i === 0 ? T.lime : '#121614', border: `2px solid ${T.lime}`, fontFamily: SANS, fontWeight: 700, fontSize: 36, color: i === 0 ? T.ink : T.white, minWidth: 420, textAlign: 'center'}}>
              {n}
            </div>
          </React.Fragment>
        );
      })}
      <div style={{marginTop: 34, transform: `scale(${pop(lt, 0.75, 0.35)})`, display: 'flex', alignItems: 'center', gap: 14, padding: '14px 28px', borderRadius: 40, background: T.wa, fontFamily: SANS, fontWeight: 800, fontSize: 32, color: '#05200F'}}>
        <Check size={30} color="#05200F" /> Chatbot live
      </div>
    </div>
  );
};
const Demo: React.FC<{t: number; i: number}> = ({t, i}) => {
  const s = [S.d1, S.d2, S.d3][i];
  const lt = t - s;
  const d = demos[i];
  const askLines = d.ask.toUpperCase().split(' ').length > 3 ? [d.ask.split(' ').slice(0, 2).join(' '), d.ask.split(' ').slice(2).join(' ')] : [d.ask];
  const txt = typed(d.prompt, lt, 0.55, 34);
  const sent = lt >= 0.55 + d.prompt.length / 34 + 0.1;
  const sendAt = 0.55 + d.prompt.length / 34 + 0.1;
  const toolOk = lt >= sendAt + 0.45;
  const resAt = sendAt + 0.5;
  return (
    <AbsoluteFill style={{background: T.black}}>
      <div style={abs(-40, 1320, {opacity: 0.08})}>
        <Big size={760} color={T.lime}>
          {`0${i + 1}`}
        </Big>
      </div>
      <BigLines lines={askLines} color={T.lime} t={t} at={s} top={170} maxW={940} size={Math.min(190, fitBig(askLines, 940))} stagger={0.1} />
      <div style={abs(70, 600, {width: 940, minHeight: 150, borderRadius: 36, background: '#fff', padding: '30px 34px', boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 26, transform: `translateY(${(1 - slam(lt, 0.25, 0.3)) * 300}px) scale(${sent && lt < sendAt + 0.12 ? 0.97 : 1})`})}>
        <ClaudeTile size={84} style={{flexShrink: 0}} />
        <div style={{flex: 1, fontFamily: SANS, fontWeight: 600, fontSize: 40, lineHeight: 1.25, color: txt ? T.ink : '#A3A8A0'}}>
          {txt || 'Claude se poochho…'}
          {!sent && lt > 0.5 && Math.floor(lt * 4) % 2 === 0 ? <span style={{display: 'inline-block', width: 4, height: 42, background: T.ink, marginLeft: 4, verticalAlign: 'middle'}} /> : null}
        </div>
      </div>
      {sent ? (
        <div style={abs(70, 800, {transform: `scale(${pop(lt, sendAt, 0.3)})`, transformOrigin: 'left center', display: 'flex', alignItems: 'center', gap: 16, padding: '16px 26px', borderRadius: 20, background: '#141A16', border: `2px solid ${toolOk ? T.lime : '#2A332D'}`})}>
          {toolOk ? (
            <div style={{width: 38, height: 38, borderRadius: 19, background: T.lime, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <Check size={24} color={T.ink} />
            </div>
          ) : (
            <div style={{width: 38, height: 38, borderRadius: 19, border: '5px solid #2A332D', borderTopColor: T.lime, transform: `rotate(${lt * 900}deg)`, boxSizing: 'border-box'}} />
          )}
          <NXTile size={44} />
          <span style={{fontFamily: SANS, fontWeight: 700, fontSize: 30, color: T.white}}>Neura Chat</span>
          <span style={{fontFamily: MONO, fontSize: 28, color: T.lime}}>{d.tool}</span>
        </div>
      ) : null}
      {lt >= resAt ? (
        <div style={abs(90, 930, {width: 900})}>
          {d.kind === 'chat' ? <ResultChat lt={lt - resAt} /> : d.kind === 'send' ? <ResultSend lt={lt - resAt} /> : <ResultBot lt={lt - resAt} />}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

// ---------------- "na dashboard, na coding" ----------------
const No: React.FC<{t: number}> = ({t}) => {
  const lt = t - S.no;
  if (lt < 1.75) {
    const lines = ['NA DASHBOARD', 'NA CODING'];
    const size = fitBig(lines, 940);
    return (
      <AbsoluteFill style={{background: T.lime}}>
        <div style={{position: 'absolute', top: 560, left: 0, width: 1080, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 40}}>
          {lines.map((l, i) => {
            const k = slam(t, S.no + i * 0.6);
            const strike = ease(lt, 0.35 + i * 0.6, 0.55 + i * 0.6, Easing.out(Easing.cubic));
            return (
              <div key={l} style={{position: 'relative', opacity: k > 0 ? 1 : 0, transform: `translateY(${(1 - k) * 100}px)`}}>
                <Big size={size} color={T.ink}>
                  {l}
                </Big>
                <div style={{position: 'absolute', left: -20, top: '46%', height: 26, width: `calc(${strike * 100}% + ${strike * 40}px)`, background: T.ink, transform: 'rotate(-3deg)', transformOrigin: 'left'}} />
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{background: T.black}}>
      <BigLines lines={['SIRF']} color={T.white} t={t} at={S.no + 1.75} top={520} size={300} />
      <BigLines lines={['CLAUDE.']} color={T.claude} t={t} at={S.no + 1.95} top={800} />
      <div style={abs(470, 1380, {transform: `scale(${pop(lt, 2.2)}) rotate(${lt * 40}deg)`})}>
        <Burst size={140} color={T.claude} />
      </div>
    </AbsoluteFill>
  );
};

// ---------------- end ----------------
const End: React.FC<{t: number}> = ({t}) => {
  const lt = t - S.end;
  const fade = ease(t, voTiming.total - 0.45, voTiming.total);
  return (
    <AbsoluteFill style={{background: T.black}}>
      <AbsoluteFill style={{opacity: 1 - fade}}>
        <div style={abs(0, 300, {width: 1080, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 36})}>
          <NXTile size={180} style={{transform: `scale(${pop(lt, 0.05)})`}} />
          <div style={{fontFamily: SANS, fontWeight: 300, fontSize: 90, color: T.white, opacity: ease(lt, 0.2, 0.4)}}>×</div>
          <ClaudeTile size={180} style={{transform: `scale(${pop(lt, 0.25)})`}} />
        </div>
        <BigLines lines={['NEURA', 'CHAT']} color={T.lime} t={t} at={S.end + 0.35} top={590} stagger={0.14} maxW={900} />
        <div style={abs(80, 1330, {width: 920, transform: `scale(${pop(lt, 1.2, 0.45)})`, background: T.lime, borderRadius: 30, padding: '34px 0', textAlign: 'center'})}>
          <Big size={110} color={T.ink}>
            COMMENT “CLAUDE”
          </Big>
        </div>
        <div style={abs(0, 1530, {width: 1080, textAlign: 'center', fontFamily: SANS, fontWeight: 500, fontSize: 38, color: '#AEB6AF', opacity: ease(lt, 1.5, 1.9)})}>Setup link DM mein bhejenge</div>
        <div style={abs(0, 1690, {width: 1080, textAlign: 'center', fontFamily: MONO, fontSize: 24, letterSpacing: 4, color: T.grey, opacity: ease(lt, 1.8, 2.2)})}>BY NEURAXINE</div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------- main ----------------
const flashAt = [S.nahi, S.d1, S.d2, S.d3, S.no, S.end];
export const Main: React.FC = () => {
  const ready = useFonts();
  const frame = useCurrentFrame();
  const t = frame / FPS;
  if (!ready) return <AbsoluteFill style={{background: T.black}} />;
  let scene: React.ReactNode;
  let hud = T.white;
  if (t < S.nahi) scene = <Hook t={t} />;
  else if (t < S.bolo) {
    scene = <Nahi t={t} />;
    hud = t - S.nahi < 1.25 ? T.ink : T.white;
  } else if (t < S.d1) {
    scene = <Bolo t={t} />;
    hud = T.ink;
  } else if (t < S.d2) scene = <Demo t={t} i={0} />;
  else if (t < S.d3) scene = <Demo t={t} i={1} />;
  else if (t < S.no) scene = <Demo t={t} i={2} />;
  else if (t < S.end) {
    scene = <No t={t} />;
    hud = t - S.no < 1.75 ? T.ink : T.white;
  } else scene = <End t={t} />;
  const flash = flashAt.some((f) => frame >= Math.round(f * FPS) && frame < Math.round(f * FPS) + 2);
  return (
    <AbsoluteFill style={{background: T.black}}>
      {scene}
      <Hud t={t} color={hud} />
      <Grain t={t} />
      {flash ? <AbsoluteFill style={{background: T.lime}} /> : null}
      <Audio src={staticFile('audio/track.wav')} />
    </AbsoluteFill>
  );
};
