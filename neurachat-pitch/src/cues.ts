// Every animation beat, in absolute seconds, worked out from the voice timing.
// The visuals AND the sound effects (scripts/make_audio.py reads build/cues.json) use these same numbers.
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
  const words = (id: SceneId) => T.words.filter((w) => w.scene === id);
  /** start time of the k-th word in a scene that matches `w` (falls back to `fb` seconds into the line). */
  const at = (id: SceneId, w: string, k = 0, fb = 0) => {
    const ws = words(id).filter((x) => n(x.w) === n(w));
    return ws[k] ? ws[k].s : sc(id).vo + fb;
  };
  const end = (id: SceneId, w: string, k = 0, fb = 0) => {
    const ws = words(id).filter((x) => n(x.w) === n(w));
    return ws[k] ? ws[k].e : sc(id).vo + fb;
  };
  const S = {
    hook: sc('hook'), fearLoss: sc('fearLoss'), fearProblems: sc('fearProblems'), benefits: sc('benefits'),
    result: sc('result'), price: sc('price'), why: sc('why'), cta: sc('cta'),
  };

  const hookPings = [0, 1, 2, 3, 4].map((i) => S.hook.start + 1.15 + i * 0.22);
  const fl = S.fearLoss;
  const lossRows = [at('fearLoss', 'retailer', 0, 2.2), at('fearLoss', 'message', 0, 2.8), at('fearLoss', 'mobile', 0, 3.6), at('fearLoss', 'market', 0, 4.0), at('fearLoss', 'rate', 0, 4.5)];
  const benefitStarts = [
    at('benefits', 'ek', 0, 0.8),
    at('benefits', 'chatbot', 0, 5.5),
    at('benefits', 'menu', 0, 9.5),
    at('benefits', 'visit', 0, 11.0),
    at('benefits', 'follow-up', 0, 12.8),
    at('benefits', 'aap', 0, 14.2),
  ];
  return {
    S,
    // 1. hook
    hookBoard: S.hook.start + 0.15,
    hookPings,
    // 2. fear: orders lost
    ring: fl.start + 0.2,
    lossRows,
    lossGrey: at('fearLoss', 'badalta', 0, 5.2),
    lossSlide: at('fearLoss', 'jo', 0, 6.4),
    lossStamp: at('fearLoss', 'order', 0, 9.0),
    // 3. fear: hidden problems
    problemCards: [at('fearProblems', 'ek-ek', 0, 0), at('fearProblems', 'normal', 0, 2.8), at('fearProblems', 'bulk', 0, 5.6), end('fearProblems', 'risk', 0, 7.5) + 0.15],
    // 4. benefits
    turn: S.benefits.start,
    benefitStarts,
    broadcastSend: benefitStarts[0] + 0.7,
    // 5. result
    resultAfter: S.result.vo + 0.2,
    // 6. price
    bars: [0, 1, 2].map((i) => S.price.vo + 0.1 + i * 0.35),
    barOurs: at('price', 'neurachat', 0, 3.2),
    strike: at('price', '15', 0, 4.2) + 0.25,
    stamp: at('price', '8', 0, 6.2),
    twoNumbers: at('price', 'do', 0, 8.0),
    // 7. why
    whyCards: [at('why', 'official', 0, 0), at('why', 'saal', 0, 1.0), at('why', 'setup', 0, 2.0), at('why', 'support', 0, 3.0)],
    // 8. cta
    ctaDiscount: at('cta', 'discount', 0, 0.8),
    ctaOffer: at('cta', 'limited', 0, 1.6),
    ctaButton: at('cta', 'abhi', 0, 9.0),
  };
};

export type Cues = ReturnType<typeof makeCues>;
