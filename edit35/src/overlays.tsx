import React from 'react';
import {C, E, ease, FONT, lerp, pt, S, wordAt} from './lib';
import {project, Shot} from './shots';
import {ownerHead, SHOPS} from './three/town';
import {Abs, Bubble, Card, Chip, count, Logo, Phone, PHONE_W, Pop, Rise, Speech, Stamp, Tap, WaButtons} from './ui';

type P = {t: number; shot: Shot};
const PX = 540 - PHONE_W / 2;
const usePhoneY = (t: number, at: number, top = 330) => lerp(1960, top, pt(t, at - 0.1, at + 0.55, ease.out));

/* ---------- shared: rule header + progress ---------- */
const RULES = ['Reply fast', 'Ready answers', 'Reminders', 'Follow-up', 'Tag customers'];
const RuleHead: React.FC<{t: number; n: number; icon: string}> = ({t, n, icon}) => {
  const t0 = S(n);
  return (
    <>
      <Abs x={540} y={70} center>
        <div style={{display: 'flex', gap: 10}}>
          {RULES.map((_, k) => (
            <div key={k} style={{width: 150, height: 12, borderRadius: 9, background: 'rgba(22,19,15,0.18)', overflow: 'hidden'}}>
              <div style={{height: '100%', width: `${k + 1 < n ? 100 : k + 1 === n ? pt(t, t0, E(n), ease.soft) * 100 : 0}%`, background: C.ink}} />
            </div>
          ))}
        </div>
      </Abs>
      <Abs x={540} y={185} center>
        <Rise t={t} at={t0 + 0.05}>
          <div style={{display: 'flex', alignItems: 'center', gap: 18, background: C.ink, color: '#fff', borderRadius: 999, padding: '14px 34px 14px 16px', fontFamily: FONT, boxShadow: '0 16px 36px rgba(0,0,0,0.28)', whiteSpace: 'nowrap'}}>
            <span style={{width: 76, height: 76, borderRadius: 99, background: C.sun, color: C.ink, display: 'grid', placeItems: 'center', fontSize: 44, fontWeight: 900}}>{n}</span>
            <span style={{fontSize: 50, fontWeight: 900, letterSpacing: -1.5}}>
              {icon} {RULES[n - 1]}
            </span>
          </div>
        </Rise>
      </Abs>
    </>
  );
};

/* ---------- 0 · hook: customers asking, nobody answering ---------- */
const ASKS = [['Menu bhejo?'], ['Goa package?'], ['Fees kitni?'], ['Membership?'], ['M size hai?', 'COD hai?'], ['Slot free?'], ['Appointment?', 'Dr. kab hain?'], ['2BHK budget?', 'Site visit?']];
export const Hook: React.FC<P> = ({t, shot}) => {
  const lekin = wordAt(0, 'Lekin');
  const chale = wordAt(0, 'chale');
  const kyun = wordAt(0, 'Kyun');
  const five = wordAt(0, '5 cheezein');
  return (
    <>
      {SHOPS.map((_, i) => {
        const h = project(shot.cam, ownerHead(i));
        return (
          <React.Fragment key={i}>
            {ASKS[i].map((q, k) => {
              const w = q.length * 20 + 44;
              const x = Math.min(1050 - w / 2, Math.max(30 + w / 2, h.x + (k ? 90 : -70)));
              return <Speech key={q} t={t} at={0.35 + i * 0.28 + k * 1.9} out={kyun - 0.2} x={x} y={h.y - 20 - k * 78} text={q} tail={k ? 'l' : 'r'} size={34} />;
            })}
            <Abs x={Math.min(960, Math.max(120, h.x))} y={h.y + 10} center>
              <Pop t={t} at={lekin + i * 0.1} out={kyun - 0.2}>
                {t > chale + i * 0.08 ? <Chip bg={C.red} size={26}>👋 Left</Chip> : <Chip bg="#fff" fg={C.mute} size={26}>⏳ No reply</Chip>}
              </Pop>
            </Abs>
          </React.Fragment>
        );
      })}
      <Abs x={540} y={1420} center>
        <Pop t={t} at={0.15} out={kyun - 0.2}>
          <Chip bg="#fff" fg={C.ink} size={44}>
            <span style={{background: C.wa, color: '#fff', borderRadius: 99, padding: '2px 18px', fontWeight: 850}}>{count(t, 0.3, lekin, 248).toLocaleString('en-IN')}</span> unread chats
          </Chip>
        </Pop>
      </Abs>
      <Abs x={540} y={330} center>
        <Pop t={t} at={kyun}>
          <Card w={900} pad={40} style={{textAlign: 'center'}}>
            <div style={{fontSize: 34, fontWeight: 800, color: C.mute}}>Har business ke liye</div>
            <div style={{fontSize: 96, fontWeight: 900, letterSpacing: -4, lineHeight: 1.05, marginTop: 6}}>
              <span style={{color: C.greenDeep}}>5</span> WhatsApp rules
            </div>
            <div style={{display: 'flex', justifyContent: 'center', gap: 12, marginTop: 20}}>
              {['⚡', '💬', '⏰', '🔁', '🏷️'].map((e, k) => (
                <Pop key={e} t={t} at={five + k * 0.12}>
                  <span style={{width: 84, height: 84, borderRadius: 24, background: '#F6F2EA', display: 'grid', placeItems: 'center', fontSize: 44}}>{e}</span>
                </Pop>
              ))}
            </div>
          </Card>
        </Pop>
      </Abs>
    </>
  );
};

/* ---------- 1 · reply speed ---------- */
export const Speed: React.FC<{t: number}> = ({t}) => {
  const hbr = wordAt(1, 'Harvard');
  const hour = wordAt(1, 'ek ghante');
  const saat = wordAt(1, 'saat');
  const der = wordAt(1, 'Der');
  const comp = wordAt(1, 'competitor');
  const k = pt(t, saat - 0.2, saat + 0.8, ease.out);
  return (
    <>
      <RuleHead t={t} n={1} icon="⚡" />
      <Abs x={540} y={640} center>
        <Rise t={t} at={hbr - 0.1}>
          <Card w={920} pad={34}>
            <div style={{fontSize: 26, fontWeight: 800, color: C.mute, letterSpacing: 1}}>📚 STUDY · HARVARD BUSINESS REVIEW</div>
            <div style={{fontSize: 34, fontWeight: 850, marginTop: 10, lineHeight: 1.25}}>Lead qualify hone ke chances</div>
            {[
              ['⚡ 1 ghante ke andar reply', 7, C.green, hour],
              ['🐢 1 ghante ke baad', 1, '#B9B2A6', hour + 0.5],
            ].map(([l, v, col, at]) => (
              <Pop key={l as string} t={t} at={at as number} from={0.8} origin="0% 50%">
                <div style={{marginTop: 22}}>
                  <div style={{fontSize: 28, fontWeight: 750, marginBottom: 10}}>{l as string}</div>
                  <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
                    <div style={{height: 56, borderRadius: 16, background: col as string, width: (v === 7 ? lerp(90, 700, k) : 100) as number}} />
                    <span style={{fontSize: 48, fontWeight: 900, color: v === 7 ? C.greenDeep : C.mute}}>{v === 7 ? `~${Math.max(1, Math.round(lerp(1, 7, k)))}×` : '1×'}</span>
                  </div>
                </div>
              </Pop>
            ))}
            <div style={{fontSize: 20, color: C.mute, marginTop: 22}}>Source: “The Short Life of Online Sales Leads”, HBR, 2011</div>
          </Card>
        </Rise>
      </Abs>
      <Abs x={540} y={1210} center>
        <Pop t={t} at={der - 0.05}>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16}}>
            <div style={{background: C.waOut, borderRadius: 26, borderTopRightRadius: 6, padding: '20px 28px', fontFamily: FONT, fontSize: 34, fontWeight: 650, boxShadow: '0 12px 30px rgba(0,0,0,0.2)'}}>Sorry, maine kahin aur se le liya 🙏</div>
            {t > comp && (
              <Pop t={t} at={comp}>
                <Chip bg={C.red} size={32}>❌ Lost to competitor</Chip>
              </Pop>
            )}
          </div>
        </Pop>
      </Abs>
    </>
  );
};

/* ---------- 2 · ready answers ---------- */
export const Answers: React.FC<{t: number}> = ({t}) => {
  const t0 = S(2);
  const q1 = wordAt(2, 'Price kitna');
  const q2 = wordAt(2, 'timing kya');
  const q3 = wordAt(2, 'location kahan');
  const roz = wordAt(2, 'roz');
  const ready = wordAt(2, 'ready replies');
  const quick = wordAt(2, 'quick buttons');
  const py = usePhoneY(t, t0 + 0.2);
  return (
    <>
      <RuleHead t={t} n={2} icon="💬" />
      <Abs x={PX} y={py}>
        <Phone name="Chai Adda" av="CA" avBg="#E0603F" time="10:12">
          <Bubble t={t} at={q1} out time="10:12 AM">Price kitna hai?</Bubble>
          <Bubble t={t} at={q2} out time="10:12 AM">Timing kya hai?</Bubble>
          <Bubble t={t} at={q3} out time="10:13 AM">Location kahan hai?</Bubble>
          <Bubble t={t} at={ready} w={470} time="10:13 AM">
            Namaste! 👋 Aap kya jaanna chahenge?
          </Bubble>
          <WaButtons t={t} at={quick} labels={['💰 Price list', '🕒 Timing', '📍 Location']} active={t > quick + 1.0 ? 0 : -1} />
        </Phone>
      </Abs>
      <Abs x={830} y={py + 330} center>
        <Pop t={t} at={roz}>
          <div style={{transform: 'rotate(6deg)'}}>
            <Chip bg={C.sun} fg={C.ink} size={32}>🔁 Roz wahi sawaal</Chip>
          </div>
        </Pop>
      </Abs>
      <Tap t={t} at={quick + 1.0} x={PX + 256} y={py + 967} />
    </>
  );
};

/* ---------- 3 · reminders ---------- */
export const Reminder: React.FC<{t: number}> = ({t}) => {
  const t0 = S(3);
  const pehle = wordAt(3, 'ek din');
  const ns = wordAt(3, 'no-show');
  const kam = wordAt(3, 'kam');
  const py = usePhoneY(t, t0 + 0.2) + lerp(0, 1500, pt(t, ns - 0.5, ns, ease.in));
  return (
    <>
      <RuleHead t={t} n={3} icon="⏰" />
      <Abs x={PX} y={py}>
        <Phone name="Care Clinic" av="CC" avBg={C.green} time="10:30">
          <Bubble t={t} at={t0 + 0.5} w={470} time="Sat 4:10 PM">
            <div style={{fontSize: 29, fontWeight: 850, color: C.greenDeep}}>✅ Appointment booked</div>
            <div style={{fontSize: 25, marginTop: 6}}>Dr. Mehta · Mon 10:30 AM</div>
          </Bubble>
          <Bubble t={t} at={pehle} w={470} time="Sun 10:30 AM">
            <div style={{fontWeight: 850}}>⏰ Reminder</div>
            Kal 10:30 AM aapka appointment hai.
          </Bubble>
          <WaButtons t={t} at={pehle + 0.15} labels={['✅ Confirm', '🔁 Reschedule']} active={t > pehle + 1.0 ? 0 : -1} />
        </Phone>
      </Abs>
      <Abs x={540} y={800} center>
        <Pop t={t} at={ns - 0.05}>
          <Card w={760} pad={34}>
            <div style={{fontSize: 30, fontWeight: 800, color: C.mute}}>No-shows</div>
            <div style={{display: 'flex', alignItems: 'flex-end', gap: 50, height: 300, marginTop: 20, justifyContent: 'center'}}>
              {[
                ['Bina reminder', 1, C.red],
                ['Reminder ke saath', lerp(1, 0.35, pt(t, kam - 0.1, kam + 0.6, ease.out)), C.green],
              ].map(([l, v, col]) => (
                <div key={l as string} style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
                  <div style={{width: 150, height: 260 * (v as number), borderRadius: 18, background: col as string}} />
                  <div style={{fontSize: 24, fontWeight: 800}}>{l as string}</div>
                </div>
              ))}
            </div>
          </Card>
        </Pop>
      </Abs>
      <Abs x={540} y={1180} center>
        <Pop t={t} at={kam + 0.2}>
          <Chip bg={C.green} size={38}>📉 No-show kaafi kam</Chip>
        </Pop>
      </Abs>
    </>
  );
};

/* ---------- 4 · follow-up ---------- */
export const FollowUp: React.FC<{t: number}> = ({t}) => {
  const pehli = wordAt(4, 'pehli');
  const d1 = wordAt(4, 'Day 1');
  const d3 = wordAt(4, 'Day 3');
  const d7 = wordAt(4, 'Day 7');
  const plan = wordAt(4, 'plan');
  return (
    <>
      <RuleHead t={t} n={4} icon="🔁" />
      <Abs x={540} y={470} center>
        <Pop t={t} at={pehli - 0.2}>
          <div style={{display: 'flex', flexDirection: 'column', gap: 14, width: 800}}>
            <div style={{alignSelf: 'flex-end', background: C.waOut, borderRadius: 26, borderTopRightRadius: 6, padding: '18px 26px', fontFamily: FONT, fontSize: 34, fontWeight: 650, boxShadow: '0 12px 30px rgba(0,0,0,0.2)'}}>Theek hai, sochke batata hoon 🤔</div>
            <Chip bg="#fff" fg={C.mute} size={26} style={{alignSelf: 'center'}}>…aur phir kabhi wapas nahi aaya</Chip>
          </div>
        </Pop>
      </Abs>
      <Abs x={540} y={960} center>
        <Rise t={t} at={d1 - 0.35}>
          <Card w={940} pad={30}>
            <div style={{fontSize: 30, fontWeight: 850, marginBottom: 18}}>📋 Simple follow-up plan</div>
            {[
              ['Day 1', 'Thank you + details / brochure', d1],
              ['Day 3', 'Koi sawaal? Demo / visit offer', d3],
              ['Day 7', 'Last reminder + chhota offer', d7],
            ].map(([d, l, at]) => {
              const on = t > (at as number);
              return (
                <div key={d as string} style={{display: 'flex', alignItems: 'center', gap: 20, padding: '18px 20px', borderRadius: 20, marginTop: 12, background: on ? 'rgba(18,183,106,0.12)' : '#F6F2EA', border: `3px solid ${on ? C.green : 'transparent'}`, opacity: on ? 1 : 0.5}}>
                  <span style={{width: 120, fontSize: 32, fontWeight: 900, color: on ? C.greenDeep : C.mute}}>{d as string}</span>
                  <span style={{flex: 1, fontSize: 28, fontWeight: 700}}>{l as string}</span>
                  <span style={{fontSize: 34}}>{on ? '✅' : '⬜'}</span>
                </div>
              );
            })}
          </Card>
        </Rise>
      </Abs>
      <Abs x={540} y={1300} center>
        <Pop t={t} at={plan + 0.3}>
          <Chip bg={C.ink} size={36}>🧠 Koi lead bhoolo mat</Chip>
        </Pop>
      </Abs>
    </>
  );
};

/* ---------- 5 · tags ---------- */
export const Tags: React.FC<{t: number}> = ({t}) => {
  const naya = wordAt(5, 'Naya');
  const pur = wordAt(5, 'purana');
  const vip = wordAt(5, 'VIP');
  const offer = wordAt(5, 'offer');
  const block = wordAt(5, 'block');
  const rows = [
    {n: 'Rahul', tag: '🆕 Naya lead', c: '#2E86DE', at: naya, vip: false},
    {n: 'Priya', tag: '⭐ VIP', c: C.sunDeep, at: vip, vip: true},
    {n: 'Amit', tag: '🔁 Purana customer', c: C.greenDeep, at: pur, vip: false},
    {n: 'Sana', tag: '⭐ VIP', c: C.sunDeep, at: vip + 0.15, vip: true},
  ];
  const sent = t > offer;
  return (
    <>
      <RuleHead t={t} n={5} icon="🏷️" />
      <Abs x={540} y={660} center>
        <Rise t={t} at={S(5) + 0.3}>
          <Card w={940} pad={0} style={{overflow: 'hidden'}}>
            <div style={{padding: '24px 32px', background: C.ink, color: '#fff', fontSize: 32, fontWeight: 850}}>👥 Contacts</div>
            {rows.map((r) => {
              const hit = sent && r.vip;
              return (
                <div key={r.n} style={{display: 'flex', alignItems: 'center', gap: 20, padding: '22px 32px', borderTop: '1px solid #EFE9DF', background: hit ? 'rgba(246,185,43,0.18)' : '#fff', opacity: sent && !r.vip ? 0.4 : 1}}>
                  <div style={{width: 68, height: 68, borderRadius: 99, background: '#EDE7DC', display: 'grid', placeItems: 'center', fontSize: 30, fontWeight: 850}}>{r.n[0]}</div>
                  <div style={{flex: 1, fontSize: 32, fontWeight: 800}}>{r.n}</div>
                  {t > r.at && (
                    <Pop t={t} at={r.at}>
                      <Chip bg={r.c} size={26}>{r.tag}</Chip>
                    </Pop>
                  )}
                  {hit && (
                    <Pop t={t} at={offer + 0.2}>
                      <span style={{fontSize: 38}}>📩</span>
                    </Pop>
                  )}
                </div>
              );
            })}
          </Card>
        </Rise>
      </Abs>
      <Abs x={540} y={1080} center>
        <Pop t={t} at={offer}>
          <Chip bg={C.green} size={34}>🎯 Offer sirf VIP ko</Chip>
        </Pop>
      </Abs>
      <Abs x={540} y={1290} center>
        <Pop t={t} at={block - 0.1}>
          <Card w={820} pad={24} style={{display: 'flex', alignItems: 'center', gap: 18}}>
            <span style={{fontSize: 48}}>📢</span>
            <div style={{flex: 1, fontSize: 28, fontWeight: 750}}>Sabko har din offer bhejoge toh…</div>
            <Chip bg={C.red} size={28}>🚫 Blocked</Chip>
          </Card>
        </Pop>
      </Abs>
    </>
  );
};

/* ---------- 6 · warning ---------- */
export const Warning: React.FC<{t: number}> = ({t}) => {
  const t0 = S(6);
  const bulk = wordAt(6, 'bulk');
  const ban = wordAt(6, 'ban');
  const api = wordAt(6, 'official');
  return (
    <>
      <Abs x={540} y={250} center>
        <Stamp t={t} at={t0 + 0.15} text="⚠️ WARNING" color={C.red} size={110} rot={-4} />
      </Abs>
      <Abs x={540} y={700} center>
        <Rise t={t} at={bulk - 0.3}>
          <Card w={920} pad={34} style={{border: `5px solid ${C.red}`}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
              <span style={{fontSize: 90}}>📱</span>
              <div style={{flex: 1}}>
                <div style={{fontSize: 38, fontWeight: 900}}>Normal WhatsApp number</div>
                <div style={{fontSize: 30, fontWeight: 700, color: C.inkSoft, marginTop: 6}}>+ hazaaron ko bulk message</div>
              </div>
            </div>
            {t > ban && (
              <Pop t={t} at={ban}>
                <div style={{marginTop: 22, padding: '18px 0', borderRadius: 18, textAlign: 'center', background: C.red, color: '#fff', fontSize: 38, fontWeight: 900}}>🚫 Number ban ho sakta hai</div>
              </Pop>
            )}
          </Card>
        </Rise>
      </Abs>
      <Abs x={540} y={1170} center>
        <Rise t={t} at={api - 0.1}>
          <Card w={920} pad={34} style={{border: `5px solid ${C.green}`}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
              <span style={{fontSize: 80}}>✅</span>
              <div style={{flex: 1}}>
                <div style={{fontSize: 38, fontWeight: 900}}>Official WhatsApp Business API</div>
                <div style={{fontSize: 28, fontWeight: 700, color: C.inkSoft, marginTop: 6}}>Approved templates · bulk ke liye sahi tareeka</div>
              </div>
            </div>
          </Card>
        </Rise>
      </Abs>
    </>
  );
};

/* ---------- 7 · recap checklist ---------- */
export const Recap: React.FC<{t: number}> = ({t}) => {
  const save = wordAt(7, 'save');
  const items: [string, string, string][] = [
    ['⚡', 'Fast reply', 'Fast'],
    ['💬', 'Ready jawab', 'ready'],
    ['⏰', 'Reminder', 'reminder'],
    ['🔁', 'Follow-up', 'follow-up'],
    ['🏷️', 'Sahi customer, sahi message', 'sahi customer'],
  ];
  return (
    <>
      <Abs x={540} y={230} center>
        <Pop t={t} at={S(7) + 0.1}>
          <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
            <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 84, letterSpacing: -3, color: C.ink, whiteSpace: 'nowrap'}}>Yaad rakho 📝</div>
          </div>
        </Pop>
      </Abs>
      <Abs x={540} y={350} center>
        <Pop t={t} at={save}>
          <Chip bg="#fff" fg={C.ink} size={34}>🔖 Save karo, kaam aayega</Chip>
        </Pop>
      </Abs>
      <Abs x={540} y={870} center>
        <div style={{display: 'flex', flexDirection: 'column', gap: 18}}>
          {items.map(([ic, l, w], k) => {
            const at = wordAt(7, w) - 0.1;
            const on = t > at;
            return (
              <Pop key={l} t={t} at={S(7) + 0.3 + k * 0.08} from={0.8}>
                <div style={{width: 860, height: 118, borderRadius: 30, background: on ? '#fff' : 'rgba(255,255,255,0.45)', display: 'flex', alignItems: 'center', gap: 24, padding: '0 34px', boxSizing: 'border-box', fontFamily: FONT, boxShadow: on ? '0 16px 36px rgba(80,50,10,0.2)' : 'none'}}>
                  <span style={{fontSize: 52}}>{ic}</span>
                  <span style={{flex: 1, fontSize: 44, fontWeight: 850, letterSpacing: -1.2, color: on ? C.ink : C.mute}}>{l}</span>
                  <span style={{width: 64, height: 64, borderRadius: 18, display: 'grid', placeItems: 'center', fontSize: 40, fontWeight: 900, background: on ? C.green : 'rgba(22,19,15,0.08)', color: '#fff', transform: `scale(${on ? lerp(1.4, 1, pt(t, at, at + 0.25)) : 1})`}}>{on ? '✓' : ''}</span>
                </div>
              </Pop>
            );
          })}
        </div>
      </Abs>
    </>
  );
};

/* ---------- 8 · it is hard by hand → automated ---------- */
const AUTO = ['⚡ Auto-reply', '💬 Quick replies', '🔁 Follow-ups', '🏋️ Renewals', '⚡ Auto-reply', '🏷️ Tags', '⏰ Reminders', '🔁 Follow-ups'];
export const Automate: React.FC<P> = ({t, shot}) => {
  const D = E(8) - S(8);
  const flip = S(8) + D * 0.5;
  if (t < flip) {
    const at = S(8) + 0.3;
    return (
      <>
        <Abs x={540} y={230} center>
          <Rise t={t} at={at}>
            <Chip bg="#1E2547" size={44}>😮‍💨 Roz haath se? Mushkil.</Chip>
          </Rise>
        </Abs>
        <Abs x={760} y={640} center>
          <Pop t={t} at={at + 0.4}>
            <Card w={520} pad={28}>
              {[
                ['💬 Reply karna', 124],
                ['⏰ Reminders', 18],
                ['🔁 Follow-ups', 32],
              ].map(([l, v]) => (
                <div key={l as string} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 6}}>
                  <span style={{fontSize: 28, fontWeight: 750}}>{l as string}</span>
                  <span style={{fontSize: 48, fontWeight: 900, letterSpacing: -2, color: C.red}}>{count(t, at + 0.4, flip, v as number)}</span>
                </div>
              ))}
            </Card>
          </Pop>
        </Abs>
      </>
    );
  }
  return (
    <>
      <Abs x={540} y={210} center>
        <Rise t={t} at={flip}>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 78, letterSpacing: -3, color: C.ink, textAlign: 'center', lineHeight: 1.02, whiteSpace: 'nowrap'}}>
            Poora system,
            <br />
            <span style={{color: C.greenDeep}}>automatic.</span>
          </div>
        </Rise>
      </Abs>
      {SHOPS.map((s, i) => {
        const p = project(shot.cam, [s.at[0], 3.3, s.at[2]]);
        return (
          <Abs key={i} x={Math.min(900, Math.max(180, p.x))} y={p.y} center>
            <Pop t={t} at={flip + 0.3 + i * 0.16}>
              <Chip bg="#fff" fg={C.ink} size={30}>{AUTO[i]}</Chip>
            </Pop>
          </Abs>
        );
      })}
    </>
  );
};

/* ---------- 9 · the ask ---------- */
export const Ask: React.FC<{t: number}> = ({t}) => {
  const t0 = S(9);
  const com = wordAt(9, 'comment');
  const wa = wordAt(9, 'WhatsApp');
  return (
    <>
      <Abs x={540} y={420} center>
        <Pop t={t} at={t0 + 0.05}>
          <div style={{fontFamily: FONT, fontWeight: 900, fontSize: 92, letterSpacing: -4, color: C.ink, textAlign: 'center', lineHeight: 1.02, whiteSpace: 'nowrap'}}>
            Aapke business
            <br />
            ke liye bhi
            <br />
            <span style={{color: C.greenDeep}}>chahiye?</span>
          </div>
        </Pop>
      </Abs>
      <Abs x={540} y={860} center>
        <Pop t={t} at={com - 0.1}>
          <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20}}>
            <div style={{padding: '30px 70px', borderRadius: 999, background: C.ink, color: '#fff', fontFamily: FONT, fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: '0 20px 50px rgba(0,0,0,0.25)'}}>💬 Comment kijiye</div>
            <Card w={760} pad={22} style={{display: 'flex', alignItems: 'center', gap: 16}}>
              <div style={{width: 58, height: 58, borderRadius: 99, background: '#B8D8FF', display: 'grid', placeItems: 'center', fontSize: 26, fontWeight: 900}}>R</div>
              <div style={{fontSize: 30, fontWeight: 700}}>
                <b>rahul_clinic</b> Mujhe bhi chahiye 🙋‍♂️
              </div>
              <span style={{marginLeft: 'auto', fontSize: 30}}>❤️</span>
            </Card>
          </div>
        </Pop>
      </Abs>
      <Abs x={540} y={1130} center>
        <Pop t={t} at={wa - 0.1}>
          <div style={{fontFamily: FONT, fontSize: 36, fontWeight: 800, color: C.inkSoft, textAlign: 'center', marginBottom: 14}}>ya phir</div>
        </Pop>
      </Abs>
      <Abs x={540} y={1250} center>
        <Pop t={t} at={wa}>
          <div style={{padding: '30px 70px', borderRadius: 999, background: C.wa, color: '#fff', fontFamily: FONT, fontSize: 54, fontWeight: 900, whiteSpace: 'nowrap', boxShadow: `0 20px 50px rgba(0,0,0,0.25), 0 0 0 ${10 + 8 * Math.sin(t * 5)}px rgba(37,211,102,0.25)`}}>🟢 WhatsApp kijiye</div>
        </Pop>
      </Abs>
      <Tap t={t} at={wa + 0.6} x={600} y={1260} />
      <Abs x={540} y={1440} center>
        <Pop t={t} at={wa + 0.5}>
          <div style={{opacity: 0.85}}>
            <Logo size={44} />
          </div>
        </Pop>
      </Abs>
    </>
  );
};

export const sceneOverlay = (i: number, t: number, shot: Shot) => {
  switch (i) {
    case 0:
      return <Hook t={t} shot={shot} />;
    case 1:
      return <Speed t={t} />;
    case 2:
      return <Answers t={t} />;
    case 3:
      return <Reminder t={t} />;
    case 4:
      return <FollowUp t={t} />;
    case 5:
      return <Tags t={t} />;
    case 6:
      return <Warning t={t} />;
    case 7:
      return <Recap t={t} />;
    case 8:
      return <Automate t={t} shot={shot} />;
    default:
      return <Ask t={t} />;
  }
};
