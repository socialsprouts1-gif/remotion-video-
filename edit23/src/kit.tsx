// v2 kit: real brand logos, the Muse mascot + wordmark, stock-footage cards and realistic app screens.
import React from 'react';
import {Img, Loop, OffthreadVideo, Sequence, staticFile} from 'remotion';
import {CLAY, FPS, INK, MUTED, PAPER, SAGE, SAND, ease, shadow, shadowHi, sp} from './ui';

export const MBLUE = '#104ce4';
export const GBLUE = '#1a73e8';

// ---------------------------------------------------------------- brand
export const Logo: React.FC<{k: string; s?: number; style?: React.CSSProperties}> = ({k, s = 64, style}) => (
  <Img src={staticFile(`logos/${k}.svg`)} style={{width: s, height: s, objectFit: 'contain', display: 'block', ...style}} />
);
// app-icon style tile holding a logo
export const LogoTile: React.FC<{k: string; s?: number; bg?: string}> = ({k, s = 96, bg = '#fff'}) => (
  <div style={{width: s, height: s, borderRadius: s * 0.24, background: bg, boxShadow: shadow, display: 'grid', placeItems: 'center', flexShrink: 0}}>
    {k === 'blinkit' ? <Blinkit s={s * 0.8} /> : <Logo k={k} s={s * 0.58} />}
  </div>
);
// Blinkit has no logo pack entry: yellow tile with its wordmark
export const Blinkit: React.FC<{s?: number}> = ({s = 80}) => (
  <div style={{width: s, height: s, borderRadius: s * 0.22, background: '#f8cb46', display: 'grid', placeItems: 'center'}}>
    <span style={{fontFamily: 'Pop', fontWeight: 800, fontSize: s * 0.26, color: '#000', letterSpacing: -0.5}}>blink<span style={{color: '#0c831f'}}>it</span></span>
  </div>
);
export const Zomato: React.FC<{s?: number}> = ({s = 80}) => (
  <div style={{width: s, height: s, borderRadius: s * 0.22, background: '#e23744', display: 'grid', placeItems: 'center'}}>
    <span style={{fontFamily: 'Pop', fontWeight: 800, fontStyle: 'italic', fontSize: s * 0.25, color: '#fff', letterSpacing: -0.5}}>zomato</span>
  </div>
);

// the mascot: idles with a soft bounce, waves on cue, squash-and-stretch entrance
export const Mascot: React.FC<{t: number; at?: number; h?: number; wave?: boolean; style?: React.CSSProperties}> = ({t, at = -10, h = 400, wave, style}) => {
  const p = sp(t, at, 9, 0.9, 140);
  const bob = Math.sin(t * 3.1) * h * 0.012;
  const sq = 1 + Math.sin(t * 6.2) * 0.012;
  const tilt = wave ? Math.sin(t * 7) * 3 : Math.sin(t * 1.7) * 1.2;
  return <div style={{height: h, width: h * 0.904, transform: `translateY(${(1 - p) * h * 0.5 + bob}px) scale(${Math.min(1, p) * 1}, ${p > 0.98 ? sq : p}) rotate(${tilt}deg)`, transformOrigin: '50% 100%', opacity: Math.min(1, p * 2), ...style}}>
    <Img src={staticFile('brand/mascot.png')} style={{height: h, width: h * 0.904, objectFit: 'contain', filter: 'drop-shadow(0 24px 30px rgba(20,20,19,0.18))'}} />
  </div>;
};
// round avatar: mascot face crop
export const MuseAvatar: React.FC<{s?: number}> = ({s = 56}) => (
  <div style={{width: s, height: s, borderRadius: '50%', background: '#efe9df', overflow: 'hidden', position: 'relative', flexShrink: 0, boxShadow: '0 4px 10px rgba(0,0,0,0.10)'}}>
    <Img src={staticFile('brand/mascot.png')} style={{position: 'absolute', width: s * 2.2, left: -s * 0.42, top: -s * 0.05}} />
  </div>
);
export const Wordmark: React.FC<{h?: number}> = ({h = 80}) => <Img src={staticFile('brand/wordmark.png')} style={{height: h, display: 'block'}} />;

// ---------------------------------------------------------------- stock footage
export const Clip: React.FC<{name: string; at: number; dur: number; len: number; w: number; h: number; r?: number; label?: string; from?: number; style?: React.CSSProperties}> = ({name, at, dur, len, w, h, r = 28, label, from = 0, style}) => (
  <div style={{width: w, height: h, borderRadius: r, overflow: 'hidden', position: 'relative', boxShadow: shadowHi, background: '#ddd', ...style}}>
    <Sequence from={Math.round(at * FPS)} durationInFrames={Math.round(dur * FPS)} layout="none">
      <Loop durationInFrames={Math.round((len - from) * FPS) - 2} layout="none">
        <OffthreadVideo src={staticFile(`stock/${name}.mp4`)} muted startFrom={Math.round(from * FPS)} style={{width: w, height: h, objectFit: 'cover'}} />
      </Loop>
    </Sequence>
    {label && <div style={{position: 'absolute', left: 18, bottom: 16, padding: '8px 16px', borderRadius: 12, background: 'rgba(20,20,19,0.72)', color: '#fff', fontFamily: 'Pop', fontWeight: 700, fontSize: Math.max(20, w / 18), backdropFilter: 'blur(6px)'}}>{label}</div>}
  </div>
);
export const LEN: Record<string, number> = {clinic: 6.08, creator: 14.4, freelancer: 38, gym: 15.7, management: 15.2, night: 13.2, owner: 20.5, pizza: 6.6, reel: 8.2, salon: 12.7, shop: 39.7, snack: 19, stressed: 12, team: 5.96, training: 11.9, travel: 18.4};
export const Stock: React.FC<{name: string; at: number; dur: number; w: number; h: number; r?: number; label?: string; from?: number; style?: React.CSSProperties}> = (p) => <Clip {...p} len={LEN[p.name]} />;

// ---------------------------------------------------------------- generic chrome
export const Txt: React.FC<{size?: number; color?: string; weight?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({size = 28, color = INK, weight = 600, children, style}) => (
  <div style={{fontFamily: 'Pop', fontWeight: weight, fontSize: size, color, lineHeight: 1.3, ...style}}>{children}</div>
);
export const Win: React.FC<{w: number; h: number; title?: React.ReactNode; children: React.ReactNode; url?: string; style?: React.CSSProperties; bar?: string}> = ({w, h, title, children, url, style, bar = '#f3f2ee'}) => (
  <div style={{width: w, height: h, borderRadius: 22, background: '#fff', overflow: 'hidden', boxShadow: shadowHi, display: 'flex', flexDirection: 'column', position: 'relative', ...style}}>
    <div style={{height: 50, background: bar, display: 'flex', alignItems: 'center', gap: 9, padding: '0 18px', flexShrink: 0, borderBottom: '1px solid rgba(0,0,0,0.06)'}}>
      {['#ff5f57', '#febc2e', '#28c840'].map((c) => <div key={c} style={{width: 13, height: 13, borderRadius: 7, background: c}} />)}
      {url ? <div style={{marginLeft: 18, flex: 1, height: 30, borderRadius: 9, background: '#fff', display: 'flex', alignItems: 'center', padding: '0 14px', fontFamily: 'Pop', fontSize: 16, color: MUTED}}>{url}</div> : <div style={{marginLeft: 14, fontFamily: 'Pop', fontWeight: 700, fontSize: 18, color: INK}}>{title}</div>}
    </div>
    <div style={{flex: 1, position: 'relative', overflow: 'hidden'}}>{children}</div>
  </div>
);
export const Phone: React.FC<{w?: number; children: React.ReactNode; style?: React.CSSProperties; dark?: boolean}> = ({w = 380, children, style, dark}) => {
  const h = w * 2.08;
  return <div style={{width: w, height: h, borderRadius: w * 0.14, background: '#111', padding: w * 0.03, boxShadow: '0 50px 100px rgba(20,20,19,0.28), 0 12px 24px rgba(20,20,19,0.12)', position: 'relative', flexShrink: 0, ...style}}>
    <div style={{width: '100%', height: '100%', borderRadius: w * 0.115, overflow: 'hidden', position: 'relative', background: dark ? '#000' : '#fff'}}>
      {children}
      <div style={{position: 'absolute', top: w * 0.03, left: '50%', width: w * 0.3, height: w * 0.08, marginLeft: -w * 0.15, borderRadius: w * 0.05, background: '#000', zIndex: 9}} />
    </div>
  </div>;
};
// mouse pointer that glides between points [t, x, y][] and clicks (ripple) at each stop
export const Cursor: React.FC<{t: number; path: [number, number, number][]; clicks?: number[]}> = ({t, path, clicks = []}) => {
  if (t < path[0][0] - 0.3 || t > path[path.length - 1][0] + 1.2) return null;
  let x = path[0][1], y = path[0][2];
  for (let i = 1; i < path.length; i++) {
    const [t1, x1, y1] = path[i], [t0, x0, y0] = path[i - 1];
    if (t >= t0) { const p = ease(t, t0 + (t1 - t0) * 0.15, t1); x = x0 + (x1 - x0) * p; y = y0 + (y1 - y0) * p; }
  }
  const c = clicks.find((ct) => t >= ct && t < ct + 0.5);
  const cp = c !== undefined ? (t - c) / 0.5 : 0;
  return <div style={{position: 'absolute', left: x, top: y, zIndex: 50, pointerEvents: 'none'}}>
    {c !== undefined && <div style={{position: 'absolute', left: -30 * cp, top: -30 * cp, width: 60 * cp, height: 60 * cp, borderRadius: '50%', border: `3px solid ${CLAY}`, opacity: 1 - cp}} />}
    <svg width={34} height={40} viewBox="0 0 17 20" style={{transform: `scale(${c !== undefined && cp < 0.3 ? 0.85 : 1})`, filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.3))'}}><path d="M1 1l14 9-6.5 1.2L12 18l-2.6 1.1L6 12.3 1 16.5z" fill="#fff" stroke="#111" strokeWidth={1.3} strokeLinejoin="round" /></svg>
  </div>;
};
// typewriter text
export const typed = (s: string, t: number, a: number, b: number) => s.slice(0, Math.floor(s.length * ease(t, a, b)));
export const Caret: React.FC<{t: number; c?: string}> = ({t, c = INK}) => <span style={{color: c, opacity: Math.floor(t * 2.5) % 2 ? 1 : 0, fontWeight: 400}}>|</span>;

// ---------------------------------------------------------------- Muse app
// chat window in the Muse style: wordmark header, spaces sidebar, mascot avatar, tool-call steps with real logos
export type MuseMsg = {at: number; me?: boolean; text?: string; steps?: [string, string, number][]; card?: React.ReactNode; typing?: number};
export const MuseApp: React.FC<{t: number; w: number; h: number; msgs: MuseMsg[]; space?: string; side?: boolean}> = ({t, w, h, msgs, space = 'Work', side = true}) => {
  const shown = msgs.filter((m) => t >= m.at - (m.typing ?? 0));
  return <div style={{width: w, height: h, borderRadius: 26, background: '#fff', overflow: 'hidden', boxShadow: shadowHi, display: 'flex', position: 'relative'}}>
    {side && <div style={{width: 230, background: '#f6f7fb', padding: '26px 18px', display: 'flex', flexDirection: 'column', gap: 10, flexShrink: 0, borderRight: '1px solid #eceef5'}}>
      <Wordmark h={44} />
      <div style={{height: 18}} />
      <Txt size={15} color={MUTED} weight={700} style={{letterSpacing: 1.5}}>SPACES</Txt>
      {['Work', 'Clients', 'Content', 'Personal'].map((s) => <div key={s} style={{padding: '10px 14px', borderRadius: 12, background: s === space ? '#e6ecfd' : 'transparent', fontFamily: 'Pop', fontWeight: 700, fontSize: 18, color: s === space ? MBLUE : INK}}>{s}</div>)}
      <div style={{flex: 1}} />
      <Txt size={15} color={MUTED} weight={700} style={{letterSpacing: 1.5}}>CONNECTED</Txt>
      <div style={{display: 'flex', flexWrap: 'wrap', gap: 8}}>{['google-gmail', 'google-calendar', 'instagram-icon', 'whatsapp-icon', 'google-drive', 'google-meet'].map((k) => <Logo key={k} k={k} s={26} />)}</div>
    </div>}
    <div style={{flex: 1, display: 'flex', flexDirection: 'column'}}>
      <div style={{height: 70, display: 'flex', alignItems: 'center', gap: 14, padding: '0 26px', borderBottom: '1px solid #eceef5'}}>
        <MuseAvatar s={44} /><Txt size={22} weight={800}>Muse</Txt><div style={{width: 9, height: 9, borderRadius: 5, background: '#22c55e'}} /><div style={{flex: 1}} /><Txt size={16} color={MUTED}>{space}</Txt>
      </div>
      <div style={{flex: 1, padding: '22px 26px', display: 'flex', flexDirection: 'column', gap: 16, justifyContent: 'flex-end', overflow: 'hidden'}}>
        {shown.map((m, i) => {
          const p = sp(t, m.at - (m.typing ?? 0), 16);
          const st: React.CSSProperties = {opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 24}px)`};
          if (m.me) return <div key={i} style={{...st, alignSelf: 'flex-end', maxWidth: '78%', background: MBLUE, color: '#fff', padding: '14px 20px', borderRadius: '22px 22px 6px 22px', fontFamily: 'Pop', fontWeight: 600, fontSize: 21, lineHeight: 1.35}}>{m.text}</div>;
          if (m.typing && t < m.at) return <div key={i} style={{...st, display: 'flex', gap: 10, alignItems: 'center'}}><MuseAvatar s={34} /><div style={{background: '#f1f3f9', borderRadius: 18, padding: '14px 18px', display: 'flex', gap: 6}}>{[0, 1, 2].map((d) => <div key={d} style={{width: 9, height: 9, borderRadius: 5, background: MUTED, opacity: 0.4 + 0.6 * Math.max(0, Math.sin(t * 8 - d))}} />)}</div></div>;
          return <div key={i} style={{...st, display: 'flex', gap: 10, alignItems: 'flex-start', maxWidth: '92%'}}>
            <MuseAvatar s={34} />
            <div style={{display: 'flex', flexDirection: 'column', gap: 10, flex: 1}}>
              {m.text && <div style={{background: '#f1f3f9', borderRadius: '6px 22px 22px 22px', padding: '14px 20px', fontFamily: 'Pop', fontWeight: 600, fontSize: 21, color: INK, lineHeight: 1.35}}>{m.text}</div>}
              {m.steps && <div style={{display: 'flex', flexDirection: 'column', gap: 8}}>{m.steps.filter((s) => t >= s[2]).map(([k, l, at2], j, arr) => {
                const done = j < arr.length - 1 || t > at2 + 0.9;
                return <div key={l} style={{display: 'flex', alignItems: 'center', gap: 12, background: '#fff', border: '1.5px solid #e6e8f0', borderRadius: 14, padding: '9px 14px', opacity: Math.min(1, (t - at2) * 4)}}>
                  {k === 'blinkit' ? <Blinkit s={28} /> : k === 'zomato' ? <Zomato s={28} /> : <Logo k={k} s={26} />}<Txt size={18} weight={600} style={{flex: 1}}>{l}</Txt>
                  {done ? <div style={{width: 24, height: 24, borderRadius: 12, background: '#22c55e', display: 'grid', placeItems: 'center'}}><svg width={14} height={14} viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" /></svg></div>
                    : <div style={{width: 22, height: 22, borderRadius: 11, border: `3px solid ${MBLUE}`, borderTopColor: 'transparent', transform: `rotate(${t * 520}deg)`}} />}
                </div>;
              })}</div>}
              {m.card}
            </div>
          </div>;
        })}
      </div>
      <div style={{margin: '0 22px 22px', height: 58, borderRadius: 18, border: '1.5px solid #e2e5ee', display: 'flex', alignItems: 'center', padding: '0 20px', gap: 12}}>
        <Txt size={18} color={MUTED} style={{flex: 1}}>Ask Muse to do anything…</Txt>
        <div style={{width: 38, height: 38, borderRadius: 12, background: MBLUE, display: 'grid', placeItems: 'center'}}><svg width={18} height={18} viewBox="0 0 24 24"><path d="M4 12h14M12 5l7 7-7 7" fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" /></svg></div>
      </div>
    </div>
  </div>;
};

// ---------------------------------------------------------------- Google apps
export const GmailDraft: React.FC<{t: number; at: number; w?: number; to: string; subject: string; body: string; dur?: number; send?: number}> = ({t, at, w = 760, to, subject, body, dur = 3, send}) => {
  const sent = send !== undefined && t > send;
  return <div style={{width: w, borderRadius: 20, background: '#fff', boxShadow: shadowHi, overflow: 'hidden'}}>
    <div style={{background: '#f2f6fc', padding: '14px 22px', display: 'flex', alignItems: 'center', gap: 12}}><Logo k="google-gmail" s={30} /><Txt size={19} weight={700}>New message</Txt><div style={{flex: 1}} /><Txt size={15} color={MUTED}>Draft saved</Txt></div>
    <div style={{padding: '6px 22px 22px'}}>
      {[['To', to], ['Subject', subject]].map(([a, b]) => <div key={a} style={{display: 'flex', gap: 14, padding: '12px 0', borderBottom: '1px solid #eceff3'}}><Txt size={18} color={MUTED} style={{width: 80}}>{a}</Txt><Txt size={18} weight={600}>{b}</Txt></div>)}
      <Txt size={20} weight={500} style={{marginTop: 16, minHeight: 130, whiteSpace: 'pre-wrap'}}>{typed(body, t, at, at + dur)}{t < at + dur + 0.5 && <Caret t={t} c={GBLUE} />}</Txt>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, marginTop: 14}}>
        <div style={{padding: '12px 30px', borderRadius: 22, background: sent ? '#22c55e' : GBLUE, color: '#fff', fontFamily: 'Pop', fontWeight: 700, fontSize: 18}}>{sent ? 'Sent ✓' : 'Send'}</div>
        <Txt size={16} color={MUTED}>Written by Muse · waiting for you</Txt>
      </div>
    </div>
  </div>;
};

// week-view Google Calendar; an event block is "drawn" in at `at`, Meet link attaches at `meet`
export const GCal: React.FC<{t: number; at: number; meet?: number; w?: number; h?: number; title: string; day?: number; startH?: number; err?: [number, number]}> = ({t, at, meet, w = 980, h = 620, title, day = 3, startH = 11, err}) => {
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI'];
  const hours = [8, 9, 10, 11, 12, 13, 14];
  const colW = (w - 90) / 5, rowH = (h - 150) / hours.length;
  const p = ease(t, at, at + 0.7);
  const wrong = err && t >= err[0] && t < err[1];
  const hh = wrong ? 23 : startH;
  const ey = 100 + (Math.min(hh, 13.1) - 8) * rowH;
  return <div style={{width: w, height: h, borderRadius: 22, background: '#fff', boxShadow: shadowHi, overflow: 'hidden', position: 'relative'}}>
    <div style={{height: 64, display: 'flex', alignItems: 'center', gap: 14, padding: '0 22px', borderBottom: '1px solid #e8eaed'}}><Logo k="google-calendar" s={36} /><Txt size={22} weight={600} color="#3c4043">Calendar</Txt><Txt size={20} color="#3c4043" style={{marginLeft: 30}}>Tomorrow</Txt></div>
    {days.map((d, i) => <div key={d} style={{position: 'absolute', left: 90 + i * colW, top: 70, width: colW, textAlign: 'center'}}><Txt size={14} color={i === day ? GBLUE : '#70757a'} weight={700}>{d}</Txt></div>)}
    {hours.map((hr, i) => <React.Fragment key={hr}><div style={{position: 'absolute', left: 20, top: 100 + i * rowH - 9}}><Txt size={13} color="#70757a">{hr > 12 ? hr - 12 : hr} {hr >= 12 ? 'PM' : 'AM'}</Txt></div><div style={{position: 'absolute', left: 90, right: 0, top: 100 + i * rowH, height: 1, background: '#eceff1'}} /></React.Fragment>)}
    {days.map((_, i) => <div key={i} style={{position: 'absolute', left: 90 + i * colW, top: 100, bottom: 0, width: 1, background: '#eceff1'}} />)}
    {/* other events */}
    {[[0, 9, 'Team sync', '#33b679'], [1, 12, 'Lunch · client', '#f4511e'], [4, 10, 'Content shoot', '#8e24aa'], [2, 13, 'Invoices', '#039be5']].map(([d, hr, l, c]) => <div key={String(l)} style={{position: 'absolute', left: 90 + (d as number) * colW + 6, top: 100 + ((hr as number) - 8) * rowH + 4, width: colW - 12, height: rowH - 8, borderRadius: 8, background: c as string, opacity: 0.85, padding: '6px 10px'}}><Txt size={14} color="#fff" weight={600}>{l}</Txt></div>)}
    {t > at && <div style={{position: 'absolute', left: 90 + day * colW + 6, top: ey + 4, width: colW - 12, height: (rowH - 8) * p + 2 * rowH * p * 0.5, borderRadius: 10, background: wrong ? '#d93025' : GBLUE, boxShadow: '0 10px 24px rgba(26,115,232,0.35)', padding: '8px 12px', overflow: 'hidden', transform: `scale(${0.9 + 0.1 * p})`, transformOrigin: 'top left'}}>
      <Txt size={16} color="#fff" weight={700}>{title}</Txt>
      <Txt size={13} color="#e8f0fe">{wrong ? '11:00 PM ⚠' : '11:00 AM – 12:00 PM'}</Txt>
      {meet !== undefined && t > meet && <div style={{display: 'flex', alignItems: 'center', gap: 6, marginTop: 6, opacity: ease(t, meet, meet + 0.4)}}><div style={{background: '#fff', borderRadius: 6, padding: '2px 5px'}}><Logo k="google-meet" s={16} /></div><Txt size={12} color="#fff" weight={700}>meet.google.com/xvd-kqpr-ehz</Txt></div>}
    </div>}
  </div>;
};

// phone lock screen with notifications sliding in
export type Notif = {at: number; app: string; title: string; body: string; icon: React.ReactNode};
export const LockScreen: React.FC<{t: number; notifs: Notif[]; time?: string; w?: number}> = ({t, notifs, time = '10:30', w = 380}) => (
  <Phone w={w} dark>
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(170deg, #2b3a67, #1a1d2e 55%, #3b2330)'}} />
    <div style={{position: 'absolute', top: w * 0.2, width: '100%', textAlign: 'center'}}><Txt size={w * 0.05} color="rgba(255,255,255,0.8)" weight={600}>Thursday, 26 December</Txt><Txt size={w * 0.22} color="#fff" weight={700} style={{lineHeight: 1}}>{time}</Txt></div>
    <div style={{position: 'absolute', top: w * 0.72, left: w * 0.04, right: w * 0.04, display: 'flex', flexDirection: 'column', gap: 10}}>
      {notifs.filter((n) => t >= n.at).reverse().map((n) => {
        const p = sp(t, n.at, 14);
        return <div key={n.title} style={{background: 'rgba(245,245,247,0.86)', borderRadius: 20, padding: '12px 14px', display: 'flex', gap: 10, transform: `translateY(${(1 - p) * -60}px) scale(${0.9 + 0.1 * p})`, opacity: Math.min(1, p * 1.5)}}>
          <div style={{width: w * 0.1, height: w * 0.1, borderRadius: 9, overflow: 'hidden', flexShrink: 0, display: 'grid', placeItems: 'center', background: '#fff'}}>{n.icon}</div>
          <div style={{flex: 1, minWidth: 0}}><div style={{display: 'flex'}}><Txt size={w * 0.036} color="#555" weight={700} style={{flex: 1}}>{n.app.toUpperCase()}</Txt><Txt size={w * 0.034} color="#777">now</Txt></div>
            <Txt size={w * 0.042} weight={700}>{n.title}</Txt><Txt size={w * 0.038} color="#333" weight={500}>{n.body}</Txt></div>
        </div>;
      })}
    </div>
  </Phone>
);

// UPI payment-collected card
export const PaymentCard: React.FC<{t: number; at: number; amount: string; from: string}> = ({t, at, amount, from}) => {
  const p = sp(t, at, 12);
  return <div style={{width: 440, borderRadius: 26, background: '#fff', boxShadow: shadowHi, padding: 28, transform: `scale(${0.8 + 0.2 * Math.min(1, p)})`, opacity: Math.min(1, p * 1.5)}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 12}}><Logo k="google-pay-icon" s={40} /><Txt size={22} weight={700}>Payment received</Txt></div>
    <Txt size={64} weight={800} style={{marginTop: 14, letterSpacing: -2}}>{amount}</Txt>
    <Txt size={20} color={MUTED}>from {from} · via UPI</Txt>
    <div style={{marginTop: 16, display: 'flex', alignItems: 'center', gap: 10}}><div style={{width: 30, height: 30, borderRadius: 15, background: '#22c55e', display: 'grid', placeItems: 'center'}}><svg width={16} height={16} viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" /></svg></div><Txt size={18} color="#16a34a" weight={700}>Collected after Muse's reminder</Txt></div>
  </div>;
};

export const WhatsAppChat: React.FC<{t: number; w?: number; msgs: {at: number; me?: boolean; text: string}[]; name: string}> = ({t, w = 380, msgs, name}) => (
  <Phone w={w}>
    <div style={{position: 'absolute', inset: 0, background: '#efe7de'}} />
    <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: w * 0.27, background: '#075e54', display: 'flex', alignItems: 'flex-end', padding: `0 ${w * 0.05}px ${w * 0.04}px`, gap: 10}}>
      <div style={{width: w * 0.1, height: w * 0.1, borderRadius: '50%', background: '#d9d9d9'}} /><div><Txt size={w * 0.048} color="#fff" weight={700}>{name}</Txt><Txt size={w * 0.034} color="#cfe9e5">online</Txt></div>
    </div>
    <div style={{position: 'absolute', top: w * 0.32, left: w * 0.04, right: w * 0.04, display: 'flex', flexDirection: 'column', gap: 8}}>
      {msgs.filter((m) => t >= m.at).map((m) => <div key={m.text} style={{alignSelf: m.me ? 'flex-end' : 'flex-start', maxWidth: '82%', background: m.me ? '#dcf8c6' : '#fff', borderRadius: 12, padding: '8px 12px', boxShadow: '0 1px 1px rgba(0,0,0,0.1)', opacity: Math.min(1, (t - m.at) * 4)}}><Txt size={w * 0.04} weight={500}>{m.text}</Txt></div>)}
    </div>
  </Phone>
);

// approval sheet
export const Approve: React.FC<{t: number; at: number; ok: number; icon: React.ReactNode; title: string; sub: string; w?: number}> = ({t, at, ok, icon, title, sub, w = 620}) => {
  const p = sp(t, at, 15); const done = t > ok;
  return <div style={{width: w, borderRadius: 24, background: '#fff', boxShadow: shadowHi, padding: 24, display: 'flex', alignItems: 'center', gap: 18, opacity: Math.min(1, p * 1.4), transform: `translateY(${(1 - p) * 40}px)`}}>
    {icon}<div style={{flex: 1}}><Txt size={24} weight={800}>{title}</Txt><Txt size={18} color={MUTED}>{sub}</Txt></div>
    {done ? <div style={{padding: '12px 22px', borderRadius: 14, background: SAGE, color: '#fff', fontFamily: 'Pop', fontWeight: 800, fontSize: 19, transform: `scale(${1 + 0.1 * Math.max(0, 1 - (t - ok) * 4)})`}}>Approved ✓</div>
      : <div style={{display: 'flex', gap: 8}}><div style={{padding: '12px 18px', borderRadius: 14, background: SAND, fontFamily: 'Pop', fontWeight: 700, fontSize: 18}}>Edit</div><div style={{padding: '12px 18px', borderRadius: 14, background: INK, color: '#fff', fontFamily: 'Pop', fontWeight: 700, fontSize: 18}}>Approve</div></div>}
  </div>;
};
void PAPER; void sp;
