#!/usr/bin/env python3
"""Voice-over + timeline builder.

  python3 scripts/build_vo.py <piper-model-dir>     synthesise every line with Piper (hi_IN-rohan-medium)
  python3 scripts/build_vo.py --measure             keep the WAVs already in public/audio/vo/ (e.g. your own
                                                    recordings, named s<scene>_l<line>.wav) and just re-time

Writes public/audio/vo/s*_l*.wav, public/audio/voiceover.wav (the whole VO on one track) and
src/timeline.json (scene starts/durations + per-word caption timings). Scenes are timed to the VO."""
import sys, os, io, re, json, wave, subprocess
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
C = json.loads(subprocess.check_output(["node", f"{ROOT}/scripts/dump-content.mjs"], cwd=ROOT))
VO = f"{ROOT}/public/audio/vo"
os.makedirs(VO, exist_ok=True)
SR = 22050
MEASURE = "--measure" in sys.argv

def read(fn):
    with wave.open(fn) as w:
        sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float32) / 32768
        if w.getnchannels() == 2: x = x.reshape(-1, 2).mean(1)
    if sr != SR: x = np.interp(np.arange(int(len(x) * SR / sr)) * sr / SR, np.arange(len(x)), x)
    return x

def trim(x):
    e = np.convolve(np.abs(x), np.ones(400) / 400, "same"); idx = np.where(e > 0.012)[0]
    return x[max(0, idx[0] - 200): idx[-1] + 600] if len(idx) else x

if not MEASURE:
    from piper import PiperVoice, SynthesisConfig
    MD = sys.argv[1]
    voice = PiperVoice.load(f"{MD}/hi_IN-rohan-medium.onnx", config_path=f"{MD}/hi_IN-rohan-medium.onnx.json")
    SR = voice.config.sample_rate
    def synth(text, ls=0.72):
        b = io.BytesIO()
        with wave.open(b, "wb") as w: voice.synthesize_wav(text, w, syn_config=SynthesisConfig(length_scale=ls, noise_scale=0.6, noise_w_scale=0.75))
        b.seek(0); return read(b)

def words_of(say):
    out, hl = [], False
    for tok in say.split():
        start = tok.startswith("*"); end = tok.rstrip(".,?!").endswith("*")
        if start: hl = True
        out.append({"w": tok.replace("*", ""), "hl": hl})
        if end: hl = False
    return out

GAP, LEAD, TAIL = 0.14, 0.15, 0.35
t = 0.0
full = []
scenes = []
for si, sc in enumerate(C["scenes"]):
    start = t
    cur = start + (0.1 if si == 0 else LEAD)
    lines = []
    for li, ln in enumerate(sc["lines"]):
        fn = f"{VO}/s{si}_l{li}.wav"
        if MEASURE: x = trim(read(fn))
        else: x = trim(synth(ln["tts"]))
        x = x / (np.abs(x).max() + 1e-9) * 0.89
        with wave.open(fn, "wb") as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
        d = len(x) / SR
        ws = words_of(ln["say"])
        wt = [len(w["w"]) + 2 + (3 if re.search(r"[,.?!]$", w["w"]) else 0) for w in ws]
        tot = sum(wt); acc = 0.0
        for w, k in zip(ws, wt):
            w["t0"] = round(cur + d * 0.04 + acc / tot * d * 0.92, 3); acc += k
            w["t1"] = round(cur + d * 0.04 + acc / tot * d * 0.92, 3)
        lines.append({"file": f"audio/vo/s{si}_l{li}.wav", "at": round(cur, 3), "dur": round(d, 3), "words": ws})
        full.append((cur, x))
        print(f"{sc['id']:9s} line{li}: {d:.2f}s")
        cur += d + GAP
    dur = max(sc["minDur"], cur - GAP + TAIL - start)
    scenes.append({"id": sc["id"], "mood": sc["mood"], "start": round(start, 3), "dur": round(dur, 3), "lines": lines})
    t = start + dur
total = round(t, 3)
N = int(total * SR) + 1
y = np.zeros(N)
for at, x in full:
    a = int(at * SR); y[a:a + len(x)] += x[: N - a]
with wave.open(f"{ROOT}/public/audio/voiceover.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y, -1, 1) * 32767).astype("<i2").tobytes())
json.dump({"total": total, "scenes": scenes}, open(f"{ROOT}/src/timeline.json", "w"), indent=1)
for s in scenes: print(f"  {s['id']:9s} {s['start']:6.2f}  +{s['dur']:.2f}")
print("total", total)
