import React from 'react';
import {AbsoluteFill, Audio, Img, continueRender, delayRender, staticFile, useCurrentFrame} from 'remotion';
import {DUR, W, clamp01, ep, lerp, sp} from './ui';
import edit from './edit.json';

// ---------------------------------------------------------------------------------------
// NeuraChat explainer — after the "WhatsApp automation ka Day 06" reference:
// crumpled-paper background, heavy Montserrat captions built word by word
// (small dark words + big olive / black / bright-green keywords), and one clean
// white UI card per beat.
// ---------------------------------------------------------------------------------------
const MONT = 'Montserrat, Arial Black, sans-serif';
const OLIVE = '#56692A';
const OLIVE2 = '#76893A';
const BLACK = '#1C1C1A';
const GREEN = '#22B24C';
const DARK = '#2E2E2B';
const logo = (n: string) => staticFile(`logos/${n}.svg`);
const fl = (n: string) => staticFile(`fluent/${n}.png`);

const FontsLoad: React.FC = () => {
  const [h] = React.useState(() => delayRender('fonts'));
  React.useEffect(() => {
    const faces = [700, 800, 900].map((w) => new FontFace('Montserrat', `url(${staticFile(`fonts/montserrat-latin-${w}-normal.woff2`)})`, {weight: String(w)}));
    faces.push(new FontFace('Geist Mono', `url(${staticFile('fonts/GeistMono.ttf')})`, {weight: '100 900'}));
    faces.push(new FontFace('Instrument Serif', `url(${staticFile('fonts/instrument-serif-latin-400-normal.woff2')})`));
    Promise.all(faces.map((f) => f.load().then((ff) => (document as any).fonts.add(ff))))
      .catch(() => null)
      .finally(() => continueRender(h));
  }, [h]);
  return null;
};

// ---- words ------------------------------------------------------------------------------
const WORDS = (edit.words as {w: string; line: number}[]).reduce<Record<number, string[]>>((a, w) => {
  (a[w.line] = a[w.line] || []).push(w.w);
  return a;
}, {});
type St = 'd' | 'O' | 'K' | 'G';
type Tok = [number, number, St?, string?];
const Word: React.FC<{t: number; tok: Tok; scale: number}> = ({t, tok, scale}) => {
  const [l, k, st = 'd', txt] = tok;
  const at = W(l, k) - 0.05;
  const p = ep(t, at, 0.3);
  const word = txt ?? WORDS[l][k].replace(/"/g, '');
  const big = st !== 'd';
  const color = st === 'O' ? OLIVE : st === 'K' ? BLACK : st === 'G' ? GREEN : DARK;
  const grad = st === 'O' ? `linear-gradient(180deg, ${OLIVE2}, ${OLIVE} 70%)` : st === 'G' ? 'linear-gradient(180deg, #3BD368, #1FA444 70%)' : undefined;
  return (
    <span
      style={{
        display: 'inline-block',
        fontFamily: MONT,
        fontWeight: big ? 900 : 800,
        fontSize: (big ? 104 : 54) * scale,
        lineHeight: 1.08,
        letterSpacing: big ? '-0.01em' : '-0.01em',
        textTransform: big ? 'uppercase' : 'none',
        color,
        backgroundImage: grad,
        WebkitBackgroundClip: grad ? 'text' : undefined,
        WebkitTextFillColor: grad ? 'transparent' : undefined,
        filter: `drop-shadow(0 6px 10px rgba(40,40,20,0.18)) blur(${(1 - p) * 6}px)`,
        opacity: p,
        transform: `translateY(${(1 - p) * 22}px) scale(${lerp(0.86, 1, p)})`,
        whiteSpace: 'pre',
      }}
    >
      {word}
    </span>
  );
};
const Caption: React.FC<{t: number; rows: Tok[][]; top: number; scale?: number}> = ({t, rows, top, scale = 1}) => (
  <div style={{position: 'absolute', left: 40, right: 40, top, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0}}>
    {rows.map((r, i) => {
      // estimate row width (Montserrat Black caps ~0.74em/char, ExtraBold lower ~0.6em/char) and shrink to fit
      const est = r.reduce((a, [l, k, st = 'd', txt]) => {
        const w = (txt ?? WORDS[l][k].replace(/"/g, '')).length;
        return a + (st === 'd' ? w * 54 * 0.6 : w * 104 * 0.74) * scale + 16 * scale;
      }, 0);
      const fit = Math.min(1, 960 / est);
      return (
        <div key={i} style={{display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 16 * scale * fit, flexWrap: 'nowrap'}}>
          {r.map((tok, j) => (
            <Word key={j} t={t} tok={tok} scale={scale * fit} />
          ))}
        </div>
      );
    })}
  </div>
);

// ---- card shell ---------------------------------------------------------------------------
const Card: React.FC<{t: number; at: number; top: number; w?: number; children: React.ReactNode; pad?: number}> = ({t, at, top, w = 900, children, pad = 28}) => {
  const p = ep(t, at, 0.4);
  const inner = ep(t, at + 0.15, 0.35);
  return (
    <div style={{position: 'absolute', left: (1080 - w) / 2, top, width: w, background: '#fff', borderRadius: 34, padding: pad, border: '2px solid rgba(30,40,20,0.07)', boxShadow: '0 24px 60px rgba(60,55,40,0.16), 0 4px 10px rgba(60,55,40,0.06)', opacity: p, transform: `translateY(${(1 - p) * 40}px) scale(${lerp(0.92, 1, sp(t, at, 1.1))})`}}>
      <div style={{opacity: inner, transform: `translateY(${(1 - inner) * 12}px)`}}>{children}</div>
    </div>
  );
};
const Mono: React.FC<{children: React.ReactNode; color?: string; size?: number}> = ({children, color = '#7B8070', size = 19}) => (
  <div style={{fontFamily: '"Geist Mono", monospace', fontWeight: 700, fontSize: size, letterSpacing: '0.12em', textTransform: 'uppercase', color}}>{children}</div>
);
const Bubble: React.FC<{me?: boolean; children: React.ReactNode; time: string; t: number; at: number}> = ({me, children, time, t, at}) => {
  const p = ep(t, at, 0.3);
  return (
    <div style={{display: 'flex', justifyContent: me ? 'flex-end' : 'flex-start', opacity: p, transform: `translateY(${(1 - p) * 16}px)`}}>
      <div style={{maxWidth: 720, background: me ? '#D3F5C8' : '#F3F2EE', border: me ? '2px solid #A6E3A0' : '2px solid #E6E4DD', borderRadius: 26, borderTopRightRadius: me ? 6 : 26, borderTopLeftRadius: me ? 26 : 6, padding: '16px 22px 10px', fontFamily: MONT, fontWeight: 700, fontSize: 31, lineHeight: 1.35, color: '#1F2A1C'}}>
        {children}
        <div style={{fontFamily: '"Geist Mono", monospace', fontSize: 17, color: '#7B8070', textAlign: 'right', marginTop: 6}}>
          {time} {me && <span style={{color: '#34B7F1'}}>✓✓</span>}
        </div>
      </div>
    </div>
  );
};
const ChatHead: React.FC<{name: string; sub: string; ic?: string}> = ({name, sub, ic = 'whatsapp'}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 14, marginBottom: 18}}>
    <div style={{width: 58, height: 58, borderRadius: 29, background: '#EEF5EA', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <Img src={logo(ic)} style={{width: 36, height: 36}} />
    </div>
    <div>
      <div style={{fontFamily: MONT, fontWeight: 800, fontSize: 28, color: BLACK}}>{name}</div>
      <div style={{fontFamily: '"Geist Mono", monospace', fontSize: 18, color: GREEN}}>{sub}</div>
    </div>
  </div>
);

// ---- beats --------------------------------------------------------------------------------
type Beat = {at: [number, number]; draw: (t: number) => React.ReactNode};
const CAP = 690;
const CARD = 1070;
const FlowStep: React.FC<{t: number; at: number; ic: string; isLogo?: boolean; top: string; sub: string; hot?: boolean}> = ({t, at, ic, isLogo, top, sub, hot}) => (
  <div style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, background: hot ? '#EAF8EE' : '#F7F6F2', border: `2px solid ${hot ? '#A6E3A0' : '#ECEAE3'}`, borderRadius: 22, padding: '18px 10px', opacity: ep(t, at, 0.25), transform: `translateY(${(1 - ep(t, at, 0.3)) * 18}px) scale(${t > at ? lerp(1.08, 1, ep(t, at, 0.35)) : 1})`}}>
    <Img src={isLogo ? logo(ic) : fl(ic)} style={{width: 64, height: 64}} />
    <Mono size={15}>{top}</Mono>
    <div style={{fontFamily: MONT, fontWeight: 800, fontSize: 24, color: BLACK, textAlign: 'center', lineHeight: 1.2}}>{sub}</div>
  </div>
);
const Arrow: React.FC<{t: number; at: number}> = ({t, at}) => <div style={{alignSelf: 'center', fontFamily: MONT, fontWeight: 900, fontSize: 40, color: OLIVE2, opacity: ep(t, at, 0.2)}}>→</div>;

const TOOLS: [string, string, string][] = [["whatsapp", "logo", "WhatsApp Business API"], ["n8n", "logo", "n8n"], ["brain", "fl", "AI model"], ["googlesheets", "logo", "Google Sheets"], ["razorpay", "logo", "Razorpay"]];
const ToolBox: React.FC<{t: number; n: number; at: number}> = ({t, n, at}) => (
  <div style={{display: 'flex', gap: 10}}>
    {TOOLS.map(([ic, kind, l], i) => {
      const on = i < n;
      const fresh = i === n - 1;
      const k = on ? (fresh ? ep(t, at, 0.3) : 1) : 0;
      return (
        <div key={l} style={{flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, background: on ? '#EAF8EE' : '#F7F6F2', border: `2px ${on ? 'solid' : 'dashed'} ${on ? '#A6E3A0' : '#DDDAD2'}`, borderRadius: 18, padding: '12px 4px', transform: `scale(${fresh ? lerp(1.15, 1, k) : 1})`}}>
          <Mono size={16} color={on ? GREEN : '#9AA39A'}>0{i + 1}</Mono>
          <div style={{width: 76, height: 76, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: on ? k : 0.25, filter: on ? 'none' : 'grayscale(1)'}}>
            <Img src={kind === 'logo' ? logo(ic) : fl(ic)} style={{width: 70, height: 70, objectFit: 'contain'}} />
          </div>
          <div style={{fontFamily: MONT, fontWeight: 800, fontSize: 18, color: on ? BLACK : '#9AA39A', textAlign: 'center', lineHeight: 1.15}}>{l}</div>
        </div>
      );
    })}
  </div>
);
const BEATS: Beat[] = [
  // title card: "Bhai aaj hai WHATSAPP AUTOMATION seekhne ka DAY 09!"
  {
    at: [0, 0],
    draw: (t) => {
      const p = ep(t, 0, 0.45);
      return (
        <div style={{position: 'absolute', left: 70, right: 70, top: 660, background: '#fff', borderRadius: 40, padding: '56px 30px 60px', boxShadow: '0 30px 70px rgba(60,55,40,0.18)', opacity: p, transform: `scale(${lerp(0.9, 1, sp(t, 0, 1.1))})`, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
          <Caption t={t} top={0} rows={[[[0, 0], [0, 1], [0, 2]]]} scale={1.05} />
          <div style={{height: 70}} />
          <div style={{display: 'flex', alignItems: 'center', gap: 16, opacity: ep(t, W(0, 3) - 0.1, 0.3), transform: `scale(${lerp(0.85, 1, ep(t, W(0, 3) - 0.1, 0.35))})`}}>
            <Img src={logo('whatsapp')} style={{width: 70, height: 70}} />
            <span style={{fontFamily: MONT, fontWeight: 900, fontSize: 116, letterSpacing: '-0.02em', backgroundImage: `linear-gradient(180deg, ${OLIVE2}, ${OLIVE} 70%)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', filter: 'drop-shadow(0 6px 10px rgba(40,40,20,0.18))'}}>WHATSAPP</span>
          </div>
          <div style={{fontFamily: MONT, fontWeight: 900, fontSize: 116, letterSpacing: '-0.02em', color: BLACK, lineHeight: 1, filter: 'drop-shadow(0 6px 10px rgba(40,40,20,0.18))', opacity: ep(t, W(0, 4) - 0.1, 0.3), transform: `translateY(${(1 - ep(t, W(0, 4) - 0.1, 0.3)) * 20}px)`}}>AUTOMATION</div>
          <div style={{display: 'flex', alignItems: 'center', gap: 18, marginTop: 10, opacity: ep(t, W(0, 5) - 0.05, 0.3)}}>
            <span style={{fontFamily: MONT, fontWeight: 800, fontSize: 46, color: DARK, whiteSpace: 'nowrap'}}>seekhne ka</span>
            <span style={{fontFamily: MONT, fontWeight: 900, fontSize: 104, color: BLACK, opacity: ep(t, W(0, 7) - 0.05, 0.25)}}>DAY</span>
            <span style={{fontFamily: MONT, fontWeight: 900, fontSize: 104, backgroundImage: `linear-gradient(180deg, ${OLIVE2}, ${OLIVE} 70%)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', opacity: ep(t, W(0, 8) - 0.05, 0.25), transform: `scale(${t > W(0, 8) ? lerp(1.3, 1, ep(t, W(0, 8), 0.35)) : 1})`, display: 'inline-block'}}>09!</span>
            <Img src={fl('fire')} style={{width: 96, height: 96, transform: `scale(${t > W(0, 8) ? sp(t, W(0, 8), 1.4) : 0})`}} />
          </div>
          <div style={{marginTop: 14, background: OLIVE, color: '#fff', borderRadius: 30, padding: '8px 26px', fontFamily: MONT, fontWeight: 900, fontSize: 30, opacity: ep(t, W(0, 9), 0.25), transform: `scale(${t > W(0, 9) ? sp(t, W(0, 9), 1.3) : 0.6})`}}>🎁 BONUS EPISODE</div>
        </div>
      );
    },
  },
  // most asked: how is this built? -> tools
  {
    at: [1, 0],
    draw: (t) => (
      <>
        <Caption t={t} top={CAP - 60} rows={[[[1, 0], [1, 1, 'O'], [1, 2, 'K'], [1, 3]], [[1, 4, 'd', '“yeh'], [1, 5], [1, 6, 'G'], [1, 7, 'G'], [1, 8, 'd', 'hai?”']], [[1, 9], [1, 10], [1, 11, 'O'], [1, 12], [1, 13]]]} />
        <Card t={t} at={W(1, 9) - 0.1} top={CARD + 110} w={900} pad={20}>
          <ToolBox t={t} n={0} at={0} />
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 12}}>
            <Img src={fl('hammer_and_wrench')} style={{width: 44, height: 44}} />
            <div style={{fontFamily: MONT, fontWeight: 900, fontSize: 28, color: BLACK}}>5 TOOLS = POORA SYSTEM</div>
          </div>
        </Card>
      </>
    ),
  },
  // 1: WhatsApp Business API, not the normal app
  {
    at: [2, 0],
    draw: (t) => (
      <>
        <Caption t={t} top={CAP - 130} rows={[[[2, 0], [2, 1, 'O'], [2, 2, 'K'], [2, 3, 'G']], [[2, 4], [2, 5], [2, 6, 'K'], [2, 7]], [[2, 8, 'O'], [2, 9, 'K'], [2, 10]], [[2, 11, 'G'], [2, 12, 'G'], [2, 13]], [[2, 14], [2, 15, 'K'], [2, 16, 'K'], [2, 17], [2, 18], [2, 19]]]} />
        <Card t={t} at={W(2, 1) - 0.1} top={CARD + 200} w={900} pad={20}>
          <ToolBox t={t} n={1} at={W(2, 1)} />
          <div style={{display: 'flex', gap: 10, marginTop: 12}}>
            <div style={{flex: 1, display: 'flex', alignItems: 'center', gap: 8, background: '#FDECEC', border: '2px solid #F5C2C2', borderRadius: 16, padding: '10px 12px', opacity: ep(t, W(2, 4), 0.25)}}>
              <Img src={fl('warning')} style={{width: 34, height: 34}} />
              <div style={{fontFamily: MONT, fontWeight: 800, fontSize: 19, color: BLACK}}>Normal app: ban risk</div>
            </div>
            <div style={{flex: 1, display: 'flex', alignItems: 'center', gap: 8, background: '#EAF8EE', border: '2px solid #A6E3A0', borderRadius: 16, padding: '10px 12px', opacity: ep(t, W(2, 11), 0.25)}}>
              <Img src={fl('check_mark_button')} style={{width: 34, height: 34}} />
              <div style={{fontFamily: MONT, fontWeight: 800, fontSize: 19, color: BLACK}}>Official API: safe</div>
            </div>
          </div>
        </Card>
      </>
    ),
  },
  // 2: n8n, the brain that connects all steps
  {
    at: [3, 0],
    draw: (t) => (
      <>
        <Caption t={t} top={CAP - 40} rows={[[[3, 0], [3, 1, 'O', 'N8N.']], [[3, 2], [3, 3, 'K'], [3, 4]], [[3, 5], [3, 6], [3, 7, 'G'], [3, 8], [3, 9, 'O'], [3, 10]]]} />
        <Card t={t} at={W(3, 1) - 0.1} top={CARD + 110} w={900} pad={20}>
          <ToolBox t={t} n={2} at={W(3, 1)} />
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 14, opacity: ep(t, W(3, 7), 0.25)}}>
            {['Trigger', 'AI', 'Sheet', 'Reply'].map((st, i) => (
              <React.Fragment key={st}>
                {i > 0 && <div style={{fontFamily: MONT, fontWeight: 900, fontSize: 26, color: OLIVE2}}>→</div>}
                <div style={{background: '#FBF7F1', border: '2px solid #EFE7DA', borderRadius: 14, padding: '8px 14px', fontFamily: MONT, fontWeight: 800, fontSize: 21, color: BLACK, opacity: ep(t, W(3, 7) + i * 0.15, 0.2)}}>{st}</div>
              </React.Fragment>
            ))}
          </div>
        </Card>
      </>
    ),
  },
  // 3: AI model for smart replies
  {
    at: [4, 0],
    draw: (t) => (
      <>
        <Caption t={t} top={CAP} rows={[[[4, 0], [4, 1, 'O'], [4, 2, 'K']], [[4, 3, 'G'], [4, 4, 'G'], [4, 5], [4, 6]]]} />
        <Card t={t} at={W(4, 1) - 0.1} top={CARD + 30} w={900} pad={20}>
          <ToolBox t={t} n={3} at={W(4, 1)} />
        </Card>
      </>
    ),
  },
  // 4: Google Sheets as simple CRM
  {
    at: [5, 0],
    draw: (t) => (
      <>
        <Caption t={t} top={CAP} rows={[[[5, 0], [5, 1, 'O'], [5, 2, 'K']], [[5, 3], [5, 4], [5, 5, 'G']]]} />
        <Card t={t} at={W(5, 1) - 0.1} top={CARD + 30} w={900} pad={20}>
          <ToolBox t={t} n={4} at={W(5, 1)} />
        </Card>
      </>
    ),
  },
  // 5: Razorpay-like gateway for payment links
  {
    at: [6, 0],
    draw: (t) => (
      <>
        <Caption t={t} top={CAP - 40} rows={[[[6, 0], [6, 1, 'O'], [6, 2]], [[6, 3, 'K'], [6, 4, 'K']], [[6, 5], [6, 6, 'G'], [6, 7], [6, 8]]]} />
        <Card t={t} at={W(6, 1) - 0.1} top={CARD + 90} w={900} pad={20}>
          <ToolBox t={t} n={5} at={W(6, 1)} />
        </Card>
      </>
    ),
  },
  // that's it: 5 tools, system ready
  {
    at: [7, 0],
    draw: (t) => (
      <>
        <Caption t={t} top={CAP} rows={[[[7, 0, 'O'], [7, 1], [7, 2, 'K'], [7, 3]], [[7, 4], [7, 5], [7, 6], [7, 7, 'O'], [7, 8, 'G']]]} />
        <Card t={t} at={W(7, 1) - 0.1} top={CARD + 30} w={900} pad={20}>
          <ToolBox t={t} n={5} at={-10} />
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 14, opacity: ep(t, W(7, 8), 0.3), transform: `scale(${t > W(7, 8) ? sp(t, W(7, 8), 1.3) : 0.6})`}}>
            <Img src={fl('check_mark_button')} style={{width: 48, height: 48}} />
            <div style={{fontFamily: MONT, fontWeight: 900, fontSize: 32, color: GREEN}}>SYSTEM READY</div>
          </div>
        </Card>
      </>
    ),
  },
  // CTA: comment SETUP, done-for-you
  {
    at: [8, 0],
    draw: (t) => {
      const typeAt = W(8, 6) - 0.25;
      const typed = 'SETUP'.slice(0, Math.round(clamp01((t - typeAt) / 0.4) * 5));
      return (
        <>
          <Caption t={t} top={CAP - 60} rows={[[[8, 0], [8, 1, 'O'], [8, 2, 'K'], [8, 3]], [[8, 4, 'K'], [8, 5], [8, 6, 'G', '‘SETUP’']], [[8, 7], [8, 8], [8, 9], [8, 10, 'O'], [8, 11, 'O']]]} />
          <Card t={t} at={W(8, 4) - 0.1} top={CARD + 110} w={860} pad={24}>
            <div style={{display: 'flex', alignItems: 'center', gap: 14, border: '2px solid #ECEAE3', borderRadius: 40, padding: '10px 12px 10px 20px'}}>
              <Img src={logo('instagram')} style={{width: 42, height: 42}} />
              <span style={{flex: 1, fontFamily: MONT, fontWeight: 800, fontSize: 30, color: typed ? '#0095F6' : '#A8A6A0'}}>{typed || 'Add a comment…'}</span>
              <div style={{width: 58, height: 58, borderRadius: 29, background: typed.length === 5 ? GREEN : '#0095F6', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26}}>➤</div>
            </div>
            <div style={{display: 'flex', justifyContent: 'center', marginTop: 16, opacity: ep(t, W(8, 10) - 0.1, 0.25), transform: `scale(${t > W(8, 10) - 0.1 ? sp(t, W(8, 10) - 0.1, 1.2) : 0.8})`}}>
              <div style={{background: OLIVE, color: '#fff', borderRadius: 40, padding: '16px 34px', fontFamily: MONT, fontWeight: 900, fontSize: 28}}>NEURAXINE AAPKE LIYE SETUP KAREGA</div>
            </div>
          </Card>
        </>
      );
    },
  },
  // finale: save, share, follow Neuraxine
  {
    at: [9, 0],
    draw: (t) => {
      const tap = W(9, 8) + 0.2;
      const done = t > tap;
      return (
        <>
          <Caption t={t} top={CAP - 40} rows={[[[9, 0, 'O'], [9, 1, 'K'], [9, 2]], [[9, 3, 'K'], [9, 4]], [[9, 5], [9, 6, 'G'], [9, 7]], [[9, 8, 'O', 'NEURAXINE!']]]} />
          <Card t={t} at={W(9, 5) - 0.1} top={CARD + 120} w={780} pad={24}>
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16}}>
              <Img src={fl('bell')} style={{width: 56, height: 56, transform: `rotate(${Math.sin(t * 14) * 12}deg)`}} />
              <div style={{background: done ? GREEN : OLIVE, color: '#fff', borderRadius: 40, padding: '14px 30px', fontFamily: MONT, fontWeight: 900, fontSize: 28, transform: `scale(${done ? lerp(0.88, 1, sp(t, tap, 1.3)) : 1})`}}>{done ? '✓ FOLLOWING NEURAXINE' : '+ FOLLOW NEURAXINE'}</div>
            </div>
            <div style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 16, background: '#FBF7F1', border: '2px solid #EFE7DA', borderRadius: 18, padding: '12px 18px', fontFamily: MONT, fontWeight: 800, fontSize: 22, color: BLACK}}>
              <span>📌</span> DAY 1–9 · POORI SERIES PROFILE PE
            </div>
          </Card>
        </>
      );
    },
  },
];

// ---- paper background ---------------------------------------------------------------------
const Paper: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: '#ECEAE5', overflow: 'hidden'}}>
    <svg width="1080" height="1920" style={{position: 'absolute', inset: 0, transform: `scale(${1.04 + Math.sin(t * 0.2) * 0.01})`}}>
      <filter id="paper" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.0035 0.005" numOctaves="5" seed="7" result="n" />
        <feDiffuseLighting in="n" lightingColor="#F4F2EE" surfaceScale="2.2" result="l">
          <feDistantLight azimuth="235" elevation="58" />
        </feDiffuseLighting>
      </filter>
      <rect width="1080" height="1920" filter="url(#paper)" />
    </svg>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(255,255,255,0.35), transparent 70%)'}} />
    <AbsoluteFill style={{opacity: 0.35, backgroundImage: 'radial-gradient(rgba(60,50,40,0.25) 1px, transparent 1.4px)', backgroundSize: '9px 11px'}} />
  </AbsoluteFill>
);

// ---- film -------------------------------------------------------------------------------
const STARTS = BEATS.map((b, i) => (i === 0 ? 0 : W(b.at[0], b.at[1]) - 0.12));
export const Film: React.FC<{withMusic?: boolean}> = ({withMusic = true}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  let i = 0;
  STARTS.forEach((s, k) => {
    if (t >= s) i = k;
  });
  const next = STARTS[i + 1] ?? DUR + 1;
  const out = 1 - clamp01((t - (next - 0.12)) / 0.12);
  const fade = 1 - clamp01((t - (DUR - 0.3)) / 0.3);
  return (
    <AbsoluteFill>
      <FontsLoad />
      <Paper t={t} />
      <AbsoluteFill style={{opacity: out * fade, transform: `scale(${lerp(1, 0.97, 1 - out)})`}}>{BEATS[i].draw(t)}</AbsoluteFill>
      {withMusic ? <Audio src={staticFile('audio/mix.wav')} /> : <Audio src={staticFile('audio/vo.wav')} />}
    </AbsoluteFill>
  );
};
