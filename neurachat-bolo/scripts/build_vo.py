#!/usr/bin/env python3
"""TTS the `vo` lines from src/content.ts with Piper (hi_IN-rohan-medium).
  python3 scripts/build_vo.py <piper model dir>
Writes public/audio/vo/line<i>.wav and src/vo.json ({total, lines:[{at, dur}]}).
Each line is sped up (length_scale) until it fits its `max` seconds."""
import sys, os, io, re, json, wave
import numpy as np
from piper import PiperVoice, SynthesisConfig

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
src = open(f"{ROOT}/src/content.ts", encoding="utf-8").read()
block = src[src.index("export const vo"):]
lines = [{"at": float(a), "max": float(m), "tts": t} for a, m, t in re.findall(r"at: ([\d.]+), max: ([\d.]+),.*?tts: '([^']+)'", block)]
MD = sys.argv[1]
v = PiperVoice.load(f"{MD}/hi_IN-rohan-medium.onnx", config_path=f"{MD}/hi_IN-rohan-medium.onnx.json")
SR = v.config.sample_rate

def synth(text, ls):
    b = io.BytesIO()
    with wave.open(b, "wb") as w: v.synthesize_wav(text, w, syn_config=SynthesisConfig(length_scale=ls, noise_scale=0.667, noise_w_scale=0.8))
    b.seek(0)
    with wave.open(b) as w: x = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float32) / 32768
    e = np.convolve(np.abs(x), np.ones(400) / 400, "same"); idx = np.where(e > 0.012)[0]
    return x[max(0, idx[0] - 200): idx[-1] + 600]

os.makedirs(f"{ROOT}/public/audio/vo", exist_ok=True)
out = []
for i, l in enumerate(lines):
    ls = 0.85
    x = synth(l["tts"], ls)
    if len(x) / SR > l["max"]:
        ls = max(0.62, ls * l["max"] / (len(x) / SR) * 0.98)
        x = synth(l["tts"], ls)
    x = x / np.abs(x).max() * 0.89
    with wave.open(f"{ROOT}/public/audio/vo/line{i}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
    out.append({"at": l["at"], "dur": round(len(x) / SR, 3), "sr": SR, "ls": round(ls, 3)})
    print(f"line{i}: {len(x)/SR:.2f}s (max {l['max']}) length_scale={ls:.2f}")
total = max(27.0, round(max(o["at"] + o["dur"] for o in out) + 1.2, 2))
json.dump({"total": total, "lines": out}, open(f"{ROOT}/src/vo.json", "w"), indent=1)
print("total", total)
