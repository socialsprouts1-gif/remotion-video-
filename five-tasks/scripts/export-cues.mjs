// build/cues.json: scene boundaries + every SFX hit, from the same cues the visuals use.
import fs from 'node:fs';
import {makeCues} from '../src/cues.ts';

const T = JSON.parse(fs.readFileSync(new URL('../src/timing.json', import.meta.url)));
const Q = makeCues(T);
const S = Q.S;
const sfx = [];
const add = (type, t, gain = 1, pitch) => sfx.push({type, t: Math.max(0, +t.toFixed(3)), gain, ...(pitch ? {pitch} : {})});

[0, 1, 2, 3, 4].forEach((i) => add('flip', S.hook.start + 0.1 + i * 0.07, 0.35));
add('impact', Q.counter, 0.55);
add('pop', Q.counter, 0.6);
add('whoosh', Q.pushAI, 0.8);
add('swoosh', Q.slideCards, 0.5);
Q.flips.forEach((f) => { add('flip', f - 0.1, 0.8); add('pop', f + 0.25, 0.4); add('swoosh', f + 0.5, 0.35); });
['t1', 't2', 't3', 't4', 't5', 'payoff', 'cta'].forEach((id) => add('whoosh', S[id].start - 0.15, 0.3));
// t1
add('ping', Q.leadIn, 0.6);
for (let t = Q.seenClock; t < Q.rival; t += 0.25) add('tick', t, 0.45);
add('pop', Q.rival, 0.55);
add('ping', Q.rival + 0.05, 0.45);
add('impact', Q.autoReply, 0.4);
add('ping', Q.autoReply + 0.02, 0.7);
// t2
for (let t = Q.rings; t < Q.scheduled - 0.2; t += 0.75) add('ring', t, 0.45);
add('swoosh', Q.scheduled, 0.6);
add('ping', Q.scheduled + 0.3, 0.55);
// t3
add('swoosh', Q.rupee, 0.5);
add('ping', Q.rupee + 0.15, 0.5);
add('boing', Q.shrug, 0.6);
// t4
add('ding', Q.paid, 0.8);
add('ping', Q.reviewLink, 0.5);
[0, 1, 2, 3, 4].forEach((k) => add('star', Q.stars + k * 0.16, 0.5, 1 + k * 0.12));
// t5
add('pop', Q.excel, 0.5);
add('click', Q.excelClose, 0.8);
add('swoosh', Q.excelClose + 0.15, 0.5);
add('ping', Q.notif, 0.7);
// payoff + cta
add('riser', Q.chain - 0.6, 0.4);
add('swoosh', Q.chain, 0.6);
[0, 1, 2, 3].forEach((i) => add('click', Q.chain + 0.5 + i * 0.1, 0.35));
add('impact', Q.pulse, 0.6);
[0, 1, 2, 3, 4].forEach((i) => add('flip', Q.fan + i * 0.08, 0.4));
add('pop', Q.comment, 0.6);
add('ping', Q.comment + 0.05, 0.5);

const out = {fps: T.fps, duration: T.frames / T.fps, scenes: S, sfx: sfx.sort((a, b) => a.t - b.t)};
fs.mkdirSync(new URL('../build/', import.meta.url), {recursive: true});
fs.writeFileSync(new URL('../build/cues.json', import.meta.url), JSON.stringify(out, null, 1));
console.log(`cues: ${sfx.length} sfx hits, ${out.duration.toFixed(2)} s`);
