// Writes build/cues.json: scene boundaries + every sound-effect hit, taken from the same cues the visuals use.
import fs from 'node:fs';
import {makeCues} from '../src/cues.ts';

const T = JSON.parse(fs.readFileSync(new URL('../src/timing.json', import.meta.url)));
const Q = makeCues(T);
const S = Q.S;
const sfx = [];
const add = (type, t, gain = 1) => sfx.push({type, t: Math.max(0, +t.toFixed(3)), gain});

Q.hookPings.forEach((t, i) => add('ping', t, 0.75 - i * 0.05));
add('whoosh', Q.hookBoard, 0.5);
add('thud', Q.hookBoard + 0.5, 0.45);
// fear: orders lost
add('glitch', S.fearLoss.start - 0.05, 0.8);
add('ring', Q.ring, 0.7);
Q.lossRows.forEach((t) => add('ping', t, 0.45));
[0, 1, 2].forEach((i) => add('swoosh', Q.lossSlide + i * 0.22, 0.45));
[0, 1, 2].forEach((i) => add('pop', Q.lossSlide + 0.75 + i * 0.55 + 0.3, 0.4));
add('thud', Q.lossStamp + 0.18, 1.0);
// fear: problems
add('glitch', S.fearProblems.start - 0.05, 0.8);
Q.problemCards.forEach((t) => add('glitchHit', t, 0.6));
// turn to benefits
add('riser', S.benefits.start - 0.9, 0.55);
add('whoosh', S.benefits.start - 0.4, 0.7);
add('impact', S.benefits.start, 0.7);
add('swoosh', Q.broadcastSend, 0.6);
Q.benefitStarts.slice(1).forEach((t) => add('whoosh', t - 0.15, 0.35));
// chatbot reply, menu tap, booking, tags
add('pop', Q.benefitStarts[1] + 1.05, 0.5);
add('ping', Q.benefitStarts[1] + 1.5, 0.4);
add('click', Q.benefitStarts[2] + 1.9, 0.6);
add('click', Q.benefitStarts[3] + 0.8, 0.5);
add('click', Q.benefitStarts[3] + 1.4, 0.5);
add('ping', Q.benefitStarts[3] + 1.9, 0.45);
[0, 1, 2, 3].forEach((i) => add('pop', Q.benefitStarts[5] + 0.5 + i * 0.35, 0.4));
// result / price / why / cta
add('whoosh', S.result.start - 0.15, 0.4);
add('swoosh', Q.resultAfter, 0.5);
add('whoosh', S.price.start - 0.15, 0.4);
Q.bars.forEach((t) => add('pop', t, 0.35));
add('pop', Q.barOurs, 0.5);
add('scratch', Q.strike, 0.6);
add('kaching', Q.stamp, 1.0);
add('thud', Q.stamp + 0.18, 0.6);
add('pop', Q.twoNumbers, 0.45);
add('whoosh', S.why.start - 0.15, 0.4);
Q.whyCards.forEach((t) => add('pop', t, 0.45));
add('whoosh', S.cta.start - 0.15, 0.4);
for (let t = S.cta.start + 0.2; t < Q.ctaButton - 0.2; t += 0.5) add('tick', t, 0.5);
add('thud', Q.ctaDiscount + 0.18, 1.0);
add('ping', Q.ctaOffer, 0.4);
add('impact', Q.ctaButton, 0.6);

fs.mkdirSync(new URL('../build/', import.meta.url), {recursive: true});
const out = {
  fps: T.fps,
  duration: T.frames / T.fps,
  scenes: Object.fromEntries(Object.entries(S).map(([k, v]) => [k, v])),
  sfx: sfx.sort((a, b) => a.t - b.t),
};
fs.writeFileSync(new URL('../build/cues.json', import.meta.url), JSON.stringify(out, null, 1));
console.log(`cues: ${sfx.length} sfx hits, ${out.duration.toFixed(2)} s`);
