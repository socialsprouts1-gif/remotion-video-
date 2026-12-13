import React from 'react';
import {Easing, random} from 'remotion';
import {client, hookMessages, lossChats, problems, rivalName, theme as T} from '../content';
import {abs, Bubble, ChatCol, Chip, ease, F, lerp, lineAt, Phone, pop, slam, Stamp, WaIcon, wordAt} from '../lib';

type V = {t: number; dur: number};

// ---------------- 1. HOOK: shop board + phone lighting up ----------------
const Shelf: React.FC<{t: number}> = ({t}) => (
  <>
    {[0, 1, 2].map((row) => (
      <React.Fragment key={row}>
        <div style={abs(60, 380 + row * 120, {width: 960, height: 10, background: T.panel2, borderRadius: 4})} />
        {Array.from({length: 9}, (_, i) => {
          const w = 70 + random(`bw${row}${i}`) * 40;
          const x = 70 + i * 104 + random(`bx${row}${i}`) * 10;
          const h = 70 + random(`bh${row}${i}`) * 30;
          const lime = random(`bl${row}${i}`) > 0.78;
          const k = ease(t, 0.25 + (row * 9 + i) * 0.012, 0.5 + (row * 9 + i) * 0.012);
          return (
            <div key={i} style={abs(x, 380 + row * 120 - h * k, {width: w, height: h * k, background: lime ? T.lime : i % 2 ? '#2E2E2E' : '#262626', borderRadius: 6, border: lime ? 'none' : '2px solid #353535', boxSizing: 'border-box', overflow: 'hidden'})}>
              <div style={{margin: '10px auto 0', width: w * 0.44, height: h * 0.5, borderRadius: 6, border: `3px solid ${lime ? T.base : '#444'}`, boxSizing: 'border-box'}} />
            </div>
          );
        })}
      </React.Fragment>
    ))}
  </>
);
export const HookVisual: React.FC<V> = ({t}) => {
  const board = slam(t, 0.05, 0.45);
  const lit = ease(t, 0.85, 1.05);
  return (
    <>
      <div style={abs(110, 20 - (1 - board) * 260, {width: 860, height: 190, borderRadius: 24, background: T.panel, border: `4px solid ${T.lime}`, boxSizing: 'border-box', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'})}>
        <div style={{fontFamily: F, fontWeight: 800, fontSize: 88, lineHeight: 1, color: T.lime, letterSpacing: 2}}>{client.shop}</div>
        <div style={{fontFamily: F, fontWeight: 500, fontSize: 24, letterSpacing: 6, color: T.text, marginTop: 10, textTransform: 'uppercase'}}>{client.business}</div>
        {Array.from({length: 16}, (_, i) => (
          <div key={i} style={abs(30 + i * 52, -10, {width: 14, height: 14, borderRadius: 7, background: T.lime, opacity: 0.35 + 0.65 * (Math.floor(t * 4 + i) % 2)})} />
        ))}
      </div>
      <Shelf t={t} />
      <div style={abs(30, 690, {width: 1020, height: 210, borderRadius: '24px 24px 0 0', background: T.panel2, borderTop: `8px solid ${T.lime}`})} />
      {/* phone on the counter */}
      <div style={abs(340, 300, {width: 400, height: 560, borderRadius: 46, background: '#000', padding: 12, boxSizing: 'border-box', transform: `rotate(-3deg) translateY(${(1 - slam(t, 0.4, 0.4)) * 400}px)`})}>
        <div style={{position: 'relative', width: '100%', height: '100%', borderRadius: 36, overflow: 'hidden', background: lit > 0 ? T.waDark : '#050505'}}>
          <div style={{position: 'absolute', inset: 0, background: `rgba(198,244,50,${0.08 * lit})`}} />
          <div style={abs(0, 28, {width: '100%', textAlign: 'center', fontFamily: F, fontWeight: 800, fontSize: 64, color: T.text, opacity: lit})}>11:02</div>
          <div style={abs(16, 112, {right: 16, display: 'flex', flexDirection: 'column', gap: 7})}>
            {hookMessages.map((m, i) => {
              const k = pop(t, 1.0 + i * 0.22, 0.35);
              return (
                <div key={m} style={{transform: `translateY(${(1 - Math.min(1, k)) * -40}px) scale(${Math.max(0, k)})`, opacity: Math.min(1, k * 2), background: T.panel, borderRadius: 18, padding: '10px 14px', display: 'flex', gap: 12, alignItems: 'center'}}>
                  <WaIcon size={38} />
                  <div style={{minWidth: 0}}>
                    <div style={{fontFamily: F, fontWeight: 800, fontSize: 17, color: T.muted}}>WhatsApp · Retailer</div>
                    <div style={{fontFamily: F, fontWeight: 500, fontSize: 22, color: T.text, whiteSpace: 'nowrap'}}>{m}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div style={abs(700, 280, {transform: `scale(${pop(t, 2.2)})`, width: 92, height: 92, borderRadius: 46, background: T.lime, color: T.base, fontFamily: F, fontWeight: 800, fontSize: 48, display: 'flex', alignItems: 'center', justifyContent: 'center'})}>{hookMessages.length}</div>
    </>
  );
};

// ---------------- 2. FEAR: the daily loss ----------------
export const LossVisual: React.FC<V> = ({t}) => {
  const tGrey = lineAt('loss', 1);
  const tRate = lineAt('loss', 2);
  const tRival = lineAt('loss', 3);
  const tStamp = wordAt('loss', 3, 'order', tRival + 1.5);
  const slide = ease(t, tRival - 0.3, tRival + 0.3);
  const lx = lerp(305, 30, slide);
  const grey = ease(t, tGrey + 0.4, tGrey + 1.2);
  const unread = lossChats.filter((_, i) => t >= 0.3 + i * 0.45).length;
  const ring = t < 1.6 ? Math.sin(t * 60) * 4 * (1 - ease(t, 1.2, 1.6)) : 0;
  const minutes = Math.round(lerp(2, 47, ease(t, tGrey, tRate + 1.5)));
  return (
    <>
      <Phone x={lx} y={20} w={470} h={820} title={client.shopShort} sub={unread ? `${unread} unread` : 'online'} avatar="KM" style={{transform: `rotate(${ring}deg)`}}>
        <ChatCol>
          {lossChats.map((c, i) => {
            const a = 0.3 + i * 0.45;
            const k = pop(t, a, 0.35);
            const fly = ease(t, tRival + 0.5 + i * 0.25, tRival + 0.95 + i * 0.25, Easing.in(Easing.cubic));
            return t >= a ? <Bubble key={i} from={c.from} text={c.text} time="11:02" k={k} grey={grey} size={25} maxW={380} style={{transform: `scale(${k}) translateX(${fly * 560}px)`, opacity: (1 - fly) * (1 - grey * 0.45)}} /> : null;
          })}
        </ChatCol>
        {t > tGrey + 0.6 ? (
          <div style={abs(22, 600, {transform: `scale(${pop(t, tGrey + 0.6)})`})}>
            <Chip bg="rgba(229,72,77,0.15)" color={T.red} border={T.red} size={24}>
              {minutes} min · no reply
            </Chip>
          </div>
        ) : null}
      </Phone>
      {/* rate keeps changing */}
      {t > tRate && t < tRival + 0.2 ? (
        <div style={abs(790, 120, {transform: `scale(${pop(t, tRate)})`, transformOrigin: 'left top', width: 260})}>
          {['iPhone 15', 'Redmi 14', 'A55'].map((n, i) => {
            const up = Math.floor((t - tRate) * 3 + i) % 2 === 0;
            return (
              <div key={n} style={{marginBottom: 14, padding: '14px 18px', borderRadius: 18, background: T.panel, fontFamily: F}}>
                <div style={{fontWeight: 500, fontSize: 22, color: T.muted}}>{n} rate</div>
                <div style={{fontWeight: 800, fontSize: 32, color: T.red}}>{up ? '▲ changed' : '▼ changed'}</div>
              </div>
            );
          })}
        </div>
      ) : null}
      {/* the rival replies first */}
      {slide > 0 ? (
        <Phone x={lerp(1100, 580, slide)} y={20} w={470} h={820} title={rivalName} sub="replies in 1 min" avatar="DW" avatarBg={T.muted}>
          <ChatCol>
            {lossChats.map((c, i) => {
              const a = tRival + 0.95 + i * 0.25;
              if (t < a) return null;
              const k = pop(t, a, 0.3);
              const r = pop(t, a + 0.25, 0.3);
              return (
                <React.Fragment key={i}>
                  <Bubble from={c.from} text={c.text} k={k} size={21} maxW={360} />
                  {t >= a + 0.25 ? <Bubble out text="Rate list bhej di ✓" k={r} size={21} ticks="#53BDEB" time="11:02" /> : null}
                </React.Fragment>
              );
            }).slice(0, 3)}
          </ChatCol>
        </Phone>
      ) : null}
      <Stamp text="ORDER LOST" color={T.red} k={slam(t, tStamp, 0.22)} x={lx + 235} y={430} size={84} />
    </>
  );
};

// ---------------- 3. FEAR: the hidden problems ----------------
const ProbIcon: React.FC<{i: number}> = ({i}) => (
  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke={T.red} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    {i === 0 ? (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ) : i === 1 ? (
      <>
        <path d="M3 11v2l11 4V7L3 11z" />
        <path d="M14 9a4 4 0 0 1 0 6M7 14l1.5 5" />
      </>
    ) : i === 2 ? (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M5.6 5.6l12.8 12.8" />
      </>
    ) : (
      <>
        <path d="M7 5h10M7 9h10M7 5c4 0 6 1.5 6 4s-2 4-6 4l7 6" />
      </>
    )}
  </svg>
);
export const ProblemsVisual: React.FC<V> = ({t, dur}) => {
  const at = [lineAt('problems', 0) + 0.05, lineAt('problems', 1), lineAt('problems', 2), Math.min(dur - 1.4, lineAt('problems', 2) + 1.6)];
  return (
    <>
      {problems.map((p, i) => {
        const k = slam(t, at[i], 0.3);
        const jx = t - at[i] < 0.18 && t > at[i] ? Math.sin(t * 120) * 10 : 0;
        const x = i % 2 ? 560 : 40;
        const y = i < 2 ? 40 : 470;
        return (
          <div key={i} style={abs(x + jx, y + (1 - k) * 60, {width: 480, height: 400, opacity: k, borderRadius: 30, background: T.panel, borderLeft: `12px solid ${T.red}`, boxSizing: 'border-box', padding: '36px 34px'})}>
            <div style={{width: 96, height: 96, borderRadius: 24, background: 'rgba(229,72,77,0.13)', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
              <ProbIcon i={i} />
            </div>
            <div style={{fontFamily: F, fontWeight: 800, fontSize: 40, lineHeight: 1.15, color: T.text, marginTop: 26}}>{p.title}</div>
            <div style={{fontFamily: F, fontWeight: 500, fontSize: 27, lineHeight: 1.35, color: T.muted, marginTop: 12}}>{p.body}</div>
          </div>
        );
      })}
      {/* tiny ticking clock on card 1 */}
      <div style={abs(420, 70, {opacity: ease(t, at[0], at[0] + 0.3)})}>
        <svg width="70" height="70" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" fill="none" stroke={T.muted} strokeWidth="1.6" />
          <path d={`M12 12 L${12 + 7 * Math.sin(Math.floor(t) * 0.5236)} ${12 - 7 * Math.cos(Math.floor(t) * 0.5236)}`} stroke={T.red} strokeWidth="2" strokeLinecap="round" />
        </svg>
      </div>
    </>
  );
};
