#!/usr/bin/env python3
"""Voice-over + timing.

  python3 scripts/build_vo.py <piper model dir>   -> TTS every line of src/content.ts (Hindi 'rohan' Piper voice),
                                                     writes public/audio/vo/<scene>.wav, voiceover-full.wav, src/timing.json
  python3 scripts/build_vo.py --from-recordings   -> keep the wav files in public/audio/vo/ (e.g. YOUR recordings,
                                                     one file per scene, same names) and only re-time scenes + subtitles.
Scene length = its audio length, so the video always follows the voice."""
import sys, os, io, wave, json, re, subprocess
import numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
C = json.loads(subprocess.check_output(["node", "scripts/dump-content.mjs"], cwd=ROOT))
SR_OUT, LEAD, GAP, TAIL = 22050, 0.45, 0.32, 0.75
VO = f"{ROOT}/public/audio/vo"; os.makedirs(VO, exist_ok=True)

def write(path, x, sr):
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
def read(path):
    with wave.open(path) as w:
        sr, ch, n = w.getframerate(), w.getnchannels(), w.getnframes(); x = np.frombuffer(w.readframes(n), dtype="<i2").astype(np.float32) / 32768
    return (x.reshape(-1, ch).mean(1) if ch > 1 else x), sr

timing = {"fps": 30, "scenes": []}
if sys.argv[1] != "--from-recordings":
    from piper import PiperVoice, SynthesisConfig
    MD = sys.argv[1]
    v = PiperVoice.load(f"{MD}/hi_IN-rohan-medium.onnx", config_path=f"{MD}/hi_IN-rohan-medium.onnx.json")
    SR = v.config.sample_rate
    def synth(text):
        b = io.BytesIO()
        with wave.open(b, "wb") as w: v.synthesize_wav(text, w, syn_config=SynthesisConfig(length_scale=0.92, noise_scale=0.6, noise_w_scale=0.7))
        b.seek(0)
        with wave.open(b) as w: x = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float32) / 32768
        e = np.convolve(np.abs(x), np.ones(400) / 400, "same"); idx = np.where(e > 0.012)[0]
        return x[max(0, idx[0] - 200): idx[-1] + 600]
    full = []
    for sid in C["order"]:
        segs, parts, t = [], [np.zeros(int(LEAD * SR), np.float32)], LEAD
        for i, s in enumerate(C["scenes"][sid]["vo"]):
            a = synth(s["tts"]); d = len(a) / SR
            parts.append(a); hold = max(d + GAP, s.get("min", 0)) if i < len(C["scenes"][sid]["vo"]) - 1 else max(d, s.get("min", 0))
            segs.append({"s": round(t, 3), "e": round(t + d, 3)})
            parts.append(np.zeros(int((hold - d) * SR), np.float32)); t += hold
        parts.append(np.zeros(int(TAIL * SR), np.float32))
        x = np.concatenate(parts); x = x / max(1e-6, np.abs(x).max()) * 0.89
        write(f"{VO}/{sid}.wav", x, SR); full.append(x)
        timing["scenes"].append({"id": sid, "dur": round(len(x) / SR, 3), "segs": segs})
    write(f"{ROOT}/public/audio/voiceover-full.wav", np.concatenate(full), SR)
else:
    for sid in C["order"]:
        x, sr = read(f"{VO}/{sid}.wav"); dur = len(x) / sr
        e = np.convolve(np.abs(x), np.ones(sr // 50) / (sr // 50), "same"); idx = np.where(e > 0.02 * e.max())[0]
        a, b = idx[0] / sr, idx[-1] / sr
        segs_c = C["scenes"][sid]["vo"]; w = np.array([len(s["say"]) + 8 for s in segs_c], float); edges = a + (b - a) * np.concatenate([[0], np.cumsum(w) / w.sum()])
        timing["scenes"].append({"id": sid, "dur": round(dur + 0.3, 3), "segs": [{"s": round(edges[i], 3), "e": round(edges[i + 1] - 0.1, 3)} for i in range(len(w))]})
tot = sum(s["dur"] for s in timing["scenes"]); timing["total"] = round(tot, 3)
json.dump(timing, open(f"{ROOT}/src/timing.json", "w"), indent=1)
for s in timing["scenes"]: print(f'{s["id"]:<11}{s["dur"]:6.2f}s')
print(f"TOTAL {tot:.2f}s")
