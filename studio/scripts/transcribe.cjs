/**
 * Speech-to-text in its own process: decoding blocks the thread and needs 1-2 GB,
 * which are given back when this exits.
 *   node scripts/transcribe.cjs <turbo|small|base> <model folder> <16 kHz mono wav> <out.json> [language]
 * Writes [{ text, start, end, voiced: [[from, to], …] }] and prints "p <0..1>" as it goes.
 */
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const so = require("sherpa-onnx-node");

const [size, dir, wav, out, language = ""] = process.argv.slice(2);
const RATE = 16000;
const FRAME = 320; // 20 ms
const { samples } = so.readWave(wav, false);

// 1. where is somebody speaking?
const vad = new so.Vad({ sileroVad: { model: path.join(dir, "silero_vad.onnx"), threshold: 0.4, minSpeechDuration: 0.15, minSilenceDuration: 0.25, windowSize: 512, maxSpeechDuration: 14 }, sampleRate: RATE, numThreads: 1, debug: false }, 60);
const speech = [];
const drain = () => {
  for (; !vad.isEmpty(); vad.pop()) {
    const s = vad.front(false);
    speech.push([s.start, s.start + s.samples.length]);
  }
};
for (let i = 0; i + 512 <= samples.length; i += 512) {
  vad.acceptWaveform(samples.subarray(i, i + 512));
  drain();
}
vad.flush();
drain();

// 2. join neighbours into windows: more context reads better, Whisper's limit is 30 s
const windows = [];
for (const s of speech) {
  const w = windows[windows.length - 1];
  if (w && s[0] - w[1] < 0.5 * RATE && s[1] - w[0] < 20 * RATE) w[1] = s[1];
  else windows.push([...s]);
}

// 3. the parts of a window that are loud enough to be voice (words are placed on these)
function voiced(a, b) {
  const rms = [];
  for (let i = a; i < b; i += FRAME) {
    let e = 0;
    const end = Math.min(b, i + FRAME);
    for (let j = i; j < end; j++) e += samples[j] * samples[j];
    rms.push(Math.sqrt(e / (end - i)));
  }
  const loud = [...rms].sort((x, y) => x - y)[Math.floor(rms.length * 0.9)] || 0;
  const ranges = [];
  rms.forEach((v, i) => {
    if (v < loud * 0.08) return;
    const t = (a + i * FRAME) / RATE;
    const last = ranges[ranges.length - 1];
    if (last && t - last[1] < 0.07) last[1] = t + 0.02;
    else ranges.push([t, t + 0.02]);
  });
  return ranges.length ? ranges : [[a / RATE, b / RATE]];
}

const result = [];
if (windows.length) {
  const config = (lang) => ({
    featConfig: { sampleRate: RATE, featureDim: 80 },
    modelConfig: {
      whisper: { encoder: path.join(dir, `${size}-encoder.int8.onnx`), decoder: path.join(dir, `${size}-decoder.int8.onnx`), language: lang, task: "transcribe", tailPaddings: -1 },
      tokens: path.join(dir, `${size}-tokens.txt`),
      numThreads: Math.max(1, Math.min(4, os.availableParallelism() - 1)),
      provider: "cpu",
      debug: 0,
    },
  });
  const asr = new so.OfflineRecognizer(config(language));
  const decode = ([a, b]) => {
    const from = Math.max(0, a - 0.1 * RATE);
    const to = Math.min(samples.length, b + 0.15 * RATE);
    const stream = asr.createStream();
    stream.setOption("max_tokens_per_second", "30"); // the default cuts Hindi and other non-Latin text short
    stream.acceptWaveform({ sampleRate: RATE, samples: samples.slice(from, to) });
    asr.decode(stream);
    return asr.getResult(stream);
  };
  if (!language) {
    // one language per video, heard on its longest passage: short ones are often guessed wrong
    const heard = decode(windows.reduce((m, w) => (w[1] - w[0] > m[1] - m[0] ? w : m))).lang;
    // spoken Hindi and Urdu sound alike and the model often says Urdu: write Devanagari
    asr.setConfig(config(heard === "ur" ? "hi" : heard));
  }
  windows.forEach(([a, b], i) => {
    result.push({ text: decode([a, b]).text.trim(), start: a / RATE, end: b / RATE, voiced: voiced(a, b) });
    console.log(`p ${(i + 1) / windows.length}`);
  });
}
fs.writeFileSync(out, JSON.stringify(result));
