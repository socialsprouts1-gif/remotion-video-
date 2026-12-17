#!/usr/bin/env python3
"""Synthesise every line with Piper (hi_IN-priyamvada-medium), time scenes to the VO,
write src/timeline.json and public/audio/voiceover.wav.
  python3 scripts/build_vo.py <piper-model-dir>"""
import sys, io, os, json, wave, re
import numpy as np
from piper import PiperVoice, SynthesisConfig
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
MD = sys.argv[1]
v = PiperVoice.load(f"{MD}/hi_IN-priyamvada-medium.onnx", config_path=f"{MD}/hi_IN-priyamvada-medium.onnx.json")
SR = v.config.sample_rate
lines = json.load(open(f"{ROOT}/scripts/script.json"))
LEAD, TAIL = 0.22, 0.4
def synth(text):
    b = io.BytesIO()
    with wave.open(b, "wb") as w: v.synthesize_wav(text, w, syn_config=SynthesisConfig(length_scale=0.86, noise_scale=0.55, noise_w_scale=0.7))
    b.seek(0)
    with wave.open(b) as w: x = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float64) / 32768
    e = np.convolve(np.abs(x), np.ones(300) / 300, "same"); idx = np.where(e > 0.01)[0]
    return x[max(0, idx[0] - 150): idx[-1] + 500]
def words(say, at, dur):
    out, hl = [], False
    toks = say.split()
    weights = [len(t.replace("*", "")) + 2 + (4 if re.search(r"[.,?!]\*?$", t) else 0) for t in toks]
    tot = sum(weights); acc = 0
    for t, wgt in zip(toks, weights):
        if t.startswith("*"): hl = True
        out.append({"w": t.replace("*", ""), "hl": hl, "t0": round(at + acc / tot * dur, 3)})
        acc += wgt
        if re.search(r"\*[.,?!]?$", t): hl = False
    return out
t = 0.0; scenes = []; chunks = []
for i, l in enumerate(lines):
    x = synth(l.get("tts", l["say"]).replace("*", "")); d = len(x) / SR
    os.makedirs(f"{ROOT}/public/audio/vo", exist_ok=True)
    with wave.open(f"{ROOT}/public/audio/vo/l{i:02d}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
    at = t + LEAD; dur = max(l["min"], LEAD + d + TAIL)
    scenes.append({"id": l["id"], "title": l.get("title", ""), "start": round(t, 3), "dur": round(dur, 3),
                   "line": {"at": round(at, 3), "dur": round(d, 3), "say": l["say"], "words": words(l["say"], at, d)}})
    chunks.append((at, x)); t += dur
T = round(t + 0.6, 3)
out = np.zeros(int(T * SR))
for at, x in chunks: a = int(at * SR); out[a:a + len(x)] += x
with wave.open(f"{ROOT}/public/audio/voiceover.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype("<i2").tobytes())
json.dump({"total": T, "scenes": scenes}, open(f"{ROOT}/src/timeline.json", "w"), indent=1)
print("total", T); [print(s["id"], s["start"], s["dur"], s["line"]["dur"]) for s in scenes]
