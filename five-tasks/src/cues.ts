// Every animation and SFX beat in absolute seconds, worked out from the voice timing.
import type {SceneId} from './content';

export type Timing = {
  fps: number;
  frames: number;
  scenes: {id: SceneId; from: number; frames: number; voStart: number; voDur: number}[];
  words: {w: string; s: number; e: number; scene: SceneId; hl: boolean}[];
};

const n = (w: string) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

export const makeCues = (T: Timing) => {
  const sc = (id: SceneId) => {
    const s = T.scenes.find((x) => x.id === id)!;
    return {start: s.from / T.fps, end: (s.from + s.frames) / T.fps, vo: s.voStart, voEnd: s.voStart + s.voDur};
  };
  /** start of the k-th word in a scene matching `w`; falls back to `fb` seconds after the line starts */
  const at = (id: SceneId, w: string, k = 0, fb = 0) => {
    const ws = T.words.filter((x) => x.scene === id && n(x.w) === n(w));
    return ws[k] ? ws[k].s : sc(id).vo + fb;
  };
  const S = Object.fromEntries((['hook', 'intro', 't1', 't2', 't3', 't4', 't5', 'payoff', 'cta'] as SceneId[]).map((id) => [id, sc(id)])) as Record<SceneId, ReturnType<typeof sc>>;
  return {
    S,
    counter: at('hook', '5', 0, 0.1),
    pushAI: at('intro', 'baad', 0, 1.0),
    slideCards: at('intro', 'pehle', 0, 2.0),
    flips: [S.t1.vo, S.t2.vo, S.t3.vo, S.t4.vo, S.t5.vo],
    // t1 first reply
    leadIn: at('t1', 'lead', 1, 2.7),
    seenClock: at('t1', 'aapne', 0, 3.4),
    rival: at('t1', 'woh', 0, 5.7),
    autoReply: at('t1', 'whatsapp', 0, 8.6),
    // t2 appointment reminders
    rings: at('t2', 'kal', 0, 2.5),
    scheduled: at('t2', 'insaan', 0, 4.0),
    // t3 payment reminders
    rupee: at('t3', 'udhaar', 0, 2.3),
    shrug: at('t3', 'bot', 0, 4.7),
    // t4 google review
    paid: at('t4', 'payment', 0, 2.1),
    reviewLink: at('t4', 'review', 1, 3.4),
    stars: at('t4', 'link', 0, 3.7),
    // t5 daily report
    excel: at('t5', 'raat', 0, 2.4),
    excelClose: at('t5', 'band', 0, 3.5),
    notif: at('t5', 'subah', 0, 4.4),
    // payoff + cta
    chain: at('payoff', 'inme', 0, 1.2),
    pulse: at('payoff', 'ek', 0, 3.9),
    fan: S.cta.start + 0.1,
    comment: at('cta', 'comment', 0, 2.7),
  };
};

export type Cues = ReturnType<typeof makeCues>;
