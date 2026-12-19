import React from 'react';
import {content, fill} from '../content';
import {C, ease, FONT, norm, pt, rand} from '../theme';
import {Bubble, ChatRow, Headline, Icon, Phone, Stage, Stamp, useFilm} from '../ui';

/** wrap the given words in *stars* so Headline colours them */
export const star = (text: string, words: string[]) =>
  text
    .split(' ')
    .map((w) => (words.includes(norm(w)) ? `*${w}*` : w))
    .join(' ');

const unread = [3, 2, 5, 1, 4];
const times = ['11:21', '11:22', '11:22', '11:23', '11:24'];

// Scene 2: enquiries go unanswered, turn grey, and slide to the rival who replies instantly.
export const FearLoss: React.FC = () => {
  const {t, Q} = useFilm();
  const S = Q.S.fearLoss;
  const grey = pt(t, Q.lossGrey, Q.lossGrey + 0.8, ease.inOut);
  const rivalIn = pt(t, Q.lossSlide - 0.35, Q.lossSlide + 0.35, ease.out);
  const stamp = pt(t, Q.lossStamp, Q.lossStamp + 0.22, ease.in);
  const hit = t > Q.lossStamp && t < Q.lossStamp + 0.25 ? (rand(Math.floor(t * 30)) - 0.5) * 14 : 0;
  const ringOn = t > Q.ring && t < Q.ring + 1.6;
  const ringShake = ringOn ? Math.sin((t - Q.ring) * 70) * 4 * (1 - (t - Q.ring) / 1.6) : 0;
  const missed = t > Q.ring + 1.6;
  const inbox = content.demos.inbox;

  return (
    <>
      <Headline text={star(content.screen.fearLossTitle, ['order', 'gone'])} t={t} at={S.start + 0.3} accent={C.red} size={60} />
      <Stage>
        <div style={{position: 'absolute', inset: 0, transform: `translateX(${hit}px)`}}>
          {/* our phone */}
          <Phone w={410} h={740} name={content.client.shop} sub="WhatsApp" avatar={content.client.shop[0]} style={{left: 0, top: 0, transform: `translateX(${ringShake}px)`}} dim={0.25 * stamp}>
            {/* ringing / missed call banner */}
            {(ringOn || missed) && (
              <div style={{margin: '10px 12px', padding: '10px 12px', borderRadius: 14, background: C.panel2, display: 'flex', alignItems: 'center', gap: 10, opacity: pt(t, Q.ring, Q.ring + 0.2)}}>
                <div style={{width: 34, height: 34, borderRadius: 17, background: missed ? C.red : C.lime, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
                  <Icon name="phone" size={20} color={C.ink} />
                </div>
                <div style={{fontFamily: FONT}}>
                  <div style={{fontWeight: 600, fontSize: 16, color: C.text}}>{inbox[0].name}</div>
                  <div style={{fontWeight: 500, fontSize: 14, color: missed ? C.red : C.muted}}>{missed ? 'Missed call' : 'Calling...'}</div>
                </div>
              </div>
            )}
            {inbox.map((m, i) => {
              const p = pt(t, Q.lossRows[i], Q.lossRows[i] + 0.35, ease.out);
              const out = i < 3 ? pt(t, Q.lossSlide + i * 0.22, Q.lossSlide + i * 0.22 + 0.45, ease.in) : 0;
              return (
                <div key={i} style={{transform: `translateX(${out * 480}px)`, opacity: 1 - out * 0.9}}>
                  <ChatRow name={m.name} msg={m.msg} time={times[i]} unread={unread[i]} grey={grey} badgeColor={grey > 0.5 ? C.red : C.lime} p={p} />
                </div>
              );
            })}
            {grey > 0 && (
              <div style={{position: 'absolute', left: 0, right: 0, bottom: 26, display: 'flex', justifyContent: 'center', opacity: grey}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', borderRadius: 24, border: `2px solid ${C.red}`, color: C.red, fontFamily: FONT, fontWeight: 700, fontSize: 18}}>
                  <Icon name="clock" size={22} color={C.red} />
                  No reply yet
                </div>
              </div>
            )}
          </Phone>
          {/* the other wholesaler */}
          {rivalIn > 0 && (
            <Phone w={420} h={700} name={content.screen.fearLossRival} sub="online" avatarColor={C.text} style={{left: 480, top: 20, opacity: rivalIn, transform: `translateY(${(1 - rivalIn) * 80}px)`}}>
              <div style={{paddingTop: 14}}>
                {inbox.slice(0, 3).map((m, i) => {
                  const a = Q.lossSlide + 0.45 + i * 0.55;
                  return (
                    <React.Fragment key={i}>
                      <Bubble side="in" p={pt(t, a, a + 0.3, ease.back)} time={times[i]} size={17} maxW={280}>
                        <span style={{fontWeight: 600, color: C.muted, fontSize: 13, display: 'block'}}>{m.name}</span>
                        {m.msg}
                      </Bubble>
                      <Bubble side="out" p={pt(t, a + 0.3, a + 0.6, ease.back)} time={times[i]} ticks size={17} maxW={280}>
                        {m.rivalReply}
                      </Bubble>
                    </React.Fragment>
                  );
                })}
              </div>
            </Phone>
          )}
          {/* flying chats */}
          {[0, 1, 2].map((i) => {
            const a = Q.lossSlide + i * 0.22;
            const p = pt(t, a, a + 0.55, ease.inOut);
            if (p <= 0 || p >= 1) return null;
            return (
              <div key={i} style={{position: 'absolute', left: 40 + p * 470, top: 110 + i * 72 - Math.sin(p * Math.PI) * 60, padding: '8px 14px', borderRadius: 14, background: C.panel2, fontFamily: FONT, fontWeight: 600, fontSize: 16, color: C.text, opacity: Math.sin(p * Math.PI), whiteSpace: 'nowrap'}}>
                {inbox[i].msg}
              </div>
            );
          })}
          <Stamp text="ORDER LOST" p={stamp} color={C.red} size={68} rot={-12} style={{left: 22, top: 300}} />
        </div>
      </Stage>
    </>
  );
};

// Scene 3: four hidden problems of normal WhatsApp.
export const FearProblems: React.FC = () => {
  const {t, Q} = useFilm();
  const S = Q.S.fearProblems;
  return (
    <>
      <Headline text={star(content.screen.fearProblemsTitle, ['problem'])} t={t} at={S.start + 0.2} accent={C.red} size={66} />
      <Stage>
        {content.screen.fearProblems.map((txt, i) => {
          const a = Q.problemCards[i];
          const p = pt(t, a, a + 0.4, ease.out);
          const jit = t > a && t < a + 0.2 ? (rand(Math.floor(t * 30) + i) - 0.5) * 22 : 0;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: 0,
                top: i * 186,
                width: 900,
                height: 166,
                borderRadius: 22,
                background: C.panel,
                borderLeft: `10px solid ${C.red}`,
                display: 'flex',
                alignItems: 'center',
                gap: 26,
                padding: '0 34px',
                boxSizing: 'border-box',
                opacity: p,
                transform: `translateX(${(1 - p) * -120 + jit}px)`,
              }}
            >
              <div style={{width: 84, height: 84, borderRadius: 20, background: 'rgba(229,72,77,0.14)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0}}>
                <Icon name="warn" size={52} color={C.red} stroke={2.2} />
              </div>
              <div style={{fontFamily: FONT, fontWeight: 600, fontSize: 36, lineHeight: 1.2, color: C.text}}>{fill(txt)}</div>
            </div>
          );
        })}
      </Stage>
    </>
  );
};
