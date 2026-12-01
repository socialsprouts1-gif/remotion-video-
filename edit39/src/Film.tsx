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

const DAYS: [string, string][] = [["waving_hand", "Welcome + save"], ["brain", "AI replies"], ["spiral_calendar", "Booking"], ["repeat_button", "Follow-ups"], ["megaphone", "Broadcast"], ["credit_card", "Payments"], ["star", "Reviews"]];
const Track: React.FC<{t: number; lit: number[]; at: number}> = ({t, lit, at}) => (
  <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10}}>
    {DAYS.map(([ic, l], i) => {
      const on = lit.includes(i);
      const k = on ? ep(t, at + lit.indexOf(i) * 0.25, 0.3) : 0;
      return (
        <div key={l} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, background: on && k > 0.5 ? '#EAF8EE' : '#F7F6F2', border: `2px solid ${on && k > 0.5 ? '#A6E3A0' : '#ECEAE3'}`, borderRadius: 18, padding: '10px 4px', opacity: 0.4 + 0.6 * (on ? k : 0), transform: `scale(${on ? lerp(1.12, 1, k) : 0.96})`}}>
          <Mono size={13} color={on ? GREEN : '#9AA39A'}>Day {i + 1}</Mono>
          <Img src={fl(ic)} style={{width: 50, height: 50, filter: on ? 'none' : 'grayscale(1)'}} />
          <div style={{fontFamily: MONT, fontWeight: 800, fontSize: 17, color: BLACK, textAlign: 'center'}}>{l}</div>
        </div>
      );
    })}
  </div>
);
const BEATS: Beat[] = [
  // title card: "Bhai aaj hai WHATSAPP AUTOMATION seekhne ka DAY 08!"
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
            <span style={{fontFamily: MONT, fontWeight: 900, fontSize: 104, backgroundImage: `linear-gradient(180deg, ${OLIVE2}, ${OLIVE} 70%)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', opacity: ep(t, W(0, 8) - 0.05, 0.25), transform: `scale(${t > W(0, 8) ? lerp(1.3, 1, ep(t, W(0, 8), 0.35)) : 1})`, display: 'inline-block'}}>08!</span>
            <Img src={fl('fire')} style={{width: 96, height: 96, transform: `scale(${t > W(0, 8) ? sp(t, W(0, 8), 1.4) : 0})`}} />
          </div>
        </div>
      );
    },
  },
  // 7 days, 7 automations -> one system
  {
    at: [1, 0],
    draw: (t) => (
      <>
        <Caption t={t} top={CAP - 110} rows={[[[1, 0, 'O'], [1, 1, 'O'], [1, 2], [1, 3]], [[1, 4, 'G'], [1, 5, 'K'], [1, 6]], [[1, 7], [1, 8], [1, 9, 'O'], [1, 10, 'K']], [[1, 11], [1, 12]]]} />
        <Card t={t} at={W(1, 0) - 0.1} top={CARD + 90} w={900} pad={20}>
          <Track t={t} lit={[0, 1, 2, 3, 4, 5, 6]} at={W(1, 4)} />
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 14, opacity: ep(t, W(1, 9), 0.3)}}>
            <Img src={fl('gear')} style={{width: 48, height: 48, transform: `rotate(${t * 80}deg)`}} />
            <div style={{fontFamily: MONT, fontWeight: 900, fontSize: 30, color: BLACK}}>= 1 SYSTEM</div>
          </div>
        </Card>
      </>
    ),
  },
  // one customer's full journey
  {
    at: [2, 0],
    draw: (t) => (
      <>
        <Caption t={t} top={CAP + 20} rows={[[[2, 0], [2, 1], [2, 2, 'K'], [2, 3]], [[2, 4, 'O'], [2, 5, 'G']]]} />
        <Card t={t} at={W(2, 2) - 0.1} top={CARD + 20} w={760}>
          <ChatHead name="Priya (New customer)" sub="WhatsApp · journey starts" />
          <div style={{display: 'flex', alignItems: 'center', gap: 10, opacity: ep(t, W(2, 4), 0.3)}}>
            {DAYS.map(([ic], i) => (
              <React.Fragment key={i}>
                {i > 0 && <div style={{flex: 1, height: 4, borderRadius: 2, background: '#DCE6DE'}} />}
                <Img src={fl(ic)} style={{width: 40, height: 40}} />
              </React.Fragment>
            ))}
          </div>
        </Card>
      </>
    ),
  },
  // Hi -> welcome -> lead saved
  {
    at: [3, 0],
    draw: (t) => (
      <>
        <Caption t={t} top={CAP - 60} rows={[[[3, 0], [3, 1], [3, 2, 'O', '“HI”'], [3, 3]], [[3, 4, 'G'], [3, 5, 'K'], [3, 6]], [[3, 7], [3, 8, 'O'], [3, 9, 'G', 'SAVE.']]]} />
        <Card t={t} at={W(3, 0) - 0.1} top={CARD + 90} w={900} pad={20}>
          <Track t={t} lit={[0]} at={W(3, 4)} />
          <div style={{height: 12}} />
          <Bubble t={t} at={W(3, 2)} time="9:15 AM">Hi</Bubble>
          <div style={{height: 8}} />
          <Bubble t={t} at={W(3, 4)} me time="9:15 AM">Namaste Priya! 🙏 Welcome. Kaise help karein?</Bubble>
        </Card>
      </>
    ),
  },
  // asked a question -> AI answered
  {
    at: [4, 0],
    draw: (t) => (
      <>
        <Caption t={t} top={CAP - 20} rows={[[[4, 0, 'O'], [4, 1]], [[4, 2], [4, 3, 'G'], [4, 4], [4, 5, 'K'], [4, 6]]]} />
        <Card t={t} at={W(4, 0) - 0.1} top={CARD + 40} w={900} pad={20}>
          <Track t={t} lit={[0, 1]} at={W(4, 3) - 0.3} />
          <div style={{height: 12}} />
          <Bubble t={t} at={W(4, 0)} time="9:16 AM">Sunday open ho? Facial rate?</Bubble>
          <div style={{height: 8}} />
          <Bubble t={t} at={W(4, 5)} me time="9:16 AM">Ji haan, 10–6 open 🙂 Facial ₹800 se.</Bubble>
        </Card>
      </>
    ),
  },
  // slot booked, reminder, payment link
  {
    at: [5, 0],
    draw: (t) => (
      <>
        <Caption t={t} top={CAP - 110} rows={[[[5, 0, 'O'], [5, 1, 'K'], [5, 2]], [[5, 3, 'G'], [5, 4]], [[5, 5], [5, 6, 'O'], [5, 7, 'O']], [[5, 8], [5, 9, 'G']]]} />
        <Card t={t} at={W(5, 0) - 0.1} top={CARD + 130} w={900} pad={20}>
          <Track t={t} lit={[0, 1, 2, 5]} at={W(5, 0) - 0.6} />
          <div style={{display: 'flex', gap: 10, marginTop: 12}}>
            {[['spiral_calendar', 'Sat 4 PM ✓', W(5, 1)], ['bell', 'Reminder ✓', W(5, 3)], ['credit_card', '₹1,499 Paid ✓', W(5, 9)]].map(([ic, l, a]) => (
              <div key={l as string} style={{flex: 1, display: 'flex', alignItems: 'center', gap: 8, background: '#EAF8EE', border: '2px solid #A6E3A0', borderRadius: 16, padding: '10px 10px', opacity: ep(t, a as number, 0.25), transform: `scale(${t > (a as number) ? lerp(1.1, 1, ep(t, a as number, 0.3)) : 1})`}}>
                <Img src={fl(ic as string)} style={{width: 36, height: 36}} />
                <div style={{fontFamily: MONT, fontWeight: 800, fontSize: 19, color: BLACK}}>{l}</div>
              </div>
            ))}
          </div>
        </Card>
      </>
    ),
  },
  // after service: review link, broadcast, follow-up
  {
    at: [6, 0],
    draw: (t) => (
      <>
        <Caption t={t} top={CAP - 110} rows={[[[6, 0], [6, 1], [6, 2]], [[6, 3, 'O'], [6, 4], [6, 5, 'K']], [[6, 6], [6, 7], [6, 8, 'O'], [6, 9], [6, 10, 'G']], [[6, 11], [6, 12], [6, 13, 'K'], [6, 14]], [[6, 15], [6, 16, 'G']]]} />
        <Card t={t} at={W(6, 0) - 0.1} top={CARD + 180} w={900} pad={20}>
          <Track t={t} lit={[0, 1, 2, 5, 6, 4, 3]} at={W(6, 0) - 1.4} />
        </Card>
      </>
    ),
  },
  // you didn't send a single message yourself
  {
    at: [7, 0],
    draw: (t) => (
      <>
        <Caption t={t} top={CAP + 20} rows={[[[7, 0], [7, 1], [7, 2, 'O'], [7, 3, 'O'], [7, 4, 'K']], [[7, 5, 'K'], [7, 6, 'G'], [7, 7]]]} />
        <Card t={t} at={W(7, 1) - 0.1} top={CARD + 20} w={780}>
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 18}}>
            <Img src={fl('sleeping_face')} style={{width: 90, height: 90}} />
            <div>
              <Mono>Messages sent by you</Mono>
              <div style={{fontFamily: MONT, fontWeight: 900, fontSize: 64, color: GREEN, lineHeight: 1}}>0</div>
            </div>
          </div>
        </Card>
      </>
    ),
  },
  // this is real WhatsApp automation, business on 24 hours
  {
    at: [8, 0],
    draw: (t) => (
      <>
        <Caption t={t} top={CAP - 60} rows={[[[8, 0], [8, 1], [8, 2, 'O']], [[8, 3, 'K'], [8, 4, 'G']], [[8, 5], [8, 6, 'K']], [[8, 7, 'O', '24'], [8, 8, 'O'], [8, 9, 'G']]]} />
        <Card t={t} at={W(8, 5) - 0.1} top={CARD + 150} w={760}>
          <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16}}>
            <Img src={logo('whatsapp')} style={{width: 80, height: 80}} />
            <div style={{fontFamily: MONT, fontWeight: 900, fontSize: 44, color: BLACK}}>24/7 ON</div>
            <div style={{width: 22, height: 22, borderRadius: 11, background: GREEN, boxShadow: `0 0 ${10 + Math.sin(t * 6) * 6}px ${GREEN}`}} />
          </div>
        </Card>
      </>
    ),
  },
  // CTA: comment GUIDE
  {
    at: [9, 0],
    draw: (t) => {
      const typeAt = W(9, 7) - 0.25;
      const typed = 'GUIDE'.slice(0, Math.round(clamp01((t - typeAt) / 0.4) * 5));
      return (
        <>
          <Caption t={t} top={CAP - 60} rows={[[[9, 0], [9, 1, 'O'], [9, 2, 'K']], [[9, 3, 'O'], [9, 4]], [[9, 5, 'K'], [9, 6], [9, 7, 'G', '‘GUIDE’']]]} />
          <Card t={t} at={W(9, 1) - 0.1} top={CARD + 40} w={860} pad={24}>
            <div style={{display: 'flex', alignItems: 'center', gap: 14, background: '#FBF7F1', border: '2px solid #EFE7DA', borderRadius: 20, padding: '14px 18px'}}>
              <Img src={fl('page_facing_up')} style={{width: 56, height: 56}} />
              <div style={{fontFamily: MONT, fontWeight: 800, fontSize: 25, color: BLACK, lineHeight: 1.25}}>Full system guide: Day 1–7 setup in one place</div>
            </div>
            <div style={{display: 'flex', alignItems: 'center', gap: 14, border: '2px solid #ECEAE3', borderRadius: 40, padding: '10px 12px 10px 20px', marginTop: 14, opacity: ep(t, W(9, 5) - 0.1, 0.25)}}>
              <Img src={logo('instagram')} style={{width: 42, height: 42}} />
              <span style={{flex: 1, fontFamily: MONT, fontWeight: 800, fontSize: 30, color: typed ? '#0095F6' : '#A8A6A0'}}>{typed || 'Add a comment…'}</span>
              <div style={{width: 58, height: 58, borderRadius: 29, background: typed.length === 5 ? GREEN : '#0095F6', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26}}>➤</div>
            </div>
            <div style={{display: 'flex', justifyContent: 'center', marginTop: 16, opacity: ep(t, W(9, 8) - 0.1, 0.25), transform: `scale(${t > W(9, 8) - 0.1 ? sp(t, W(9, 8) - 0.1, 1.2) : 0.8})`}}>
              <div style={{background: OLIVE, color: '#fff', borderRadius: 40, padding: '16px 34px', fontFamily: MONT, fontWeight: 900, fontSize: 28}}>MAIN DM MEIN GUIDE SEND KAR DUNGA</div>
            </div>
          </Card>
        </>
      );
    },
  },
  // finale: save, share, follow Neuraxine
  {
    at: [10, 0],
    draw: (t) => {
      const tap = W(10, 8) + 0.2;
      const done = t > tap;
      return (
        <>
          <Caption t={t} top={CAP - 40} rows={[[[10, 0, 'O'], [10, 1, 'K'], [10, 2]], [[10, 3, 'K'], [10, 4]], [[10, 5], [10, 6, 'G'], [10, 7]], [[10, 8, 'O', 'NEURAXINE!']]]} />
          <Card t={t} at={W(10, 5) - 0.1} top={CARD + 120} w={780} pad={24}>
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16}}>
              <Img src={fl('bell')} style={{width: 56, height: 56, transform: `rotate(${Math.sin(t * 14) * 12}deg)`}} />
              <div style={{background: done ? GREEN : OLIVE, color: '#fff', borderRadius: 40, padding: '14px 30px', fontFamily: MONT, fontWeight: 900, fontSize: 28, transform: `scale(${done ? lerp(0.88, 1, sp(t, tap, 1.3)) : 1})`}}>{done ? '✓ FOLLOWING NEURAXINE' : '+ FOLLOW NEURAXINE'}</div>
            </div>
            <div style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 16, background: '#FBF7F1', border: '2px solid #EFE7DA', borderRadius: 18, padding: '12px 18px', fontFamily: MONT, fontWeight: 800, fontSize: 22, color: BLACK}}>
              <span>📌</span> SERIES COMPLETE · DAY 1–8 PROFILE PE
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
