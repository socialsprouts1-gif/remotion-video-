#!/usr/bin/env python3
"""Voice-over + timing (scene lengths and word-by-word caption timings follow the audio).

  python3 scripts/build_vo.py <piper model dir>   TTS every line in src/content.ts -> public/audio/vo/<scene>.wav,
                                                   public/audio/voiceover-full.wav, src/timing.json
  python3 scripts/build_vo.py --from-recordings   keep the wavs in public/audio/vo/ (e.g. YOUR recording, one file per
                                                   scene, same names) and only re-time scenes + captions."""
import sys, os, io, wave, json, re, subprocess
import numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
C = json.loads(subprocess.check_output(["node", "scripts/dump-content.mjs"], cwd=ROOT))
LEAD, GAP, TAIL = 0.25, 0.14, 0.5
VO = f"{ROOT}/public/audio/vo"; os.makedirs(VO, exist_ok=True)

def write(path, x, sr):
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
def read(path):
    with wave.open(path) as w:
        sr, ch, n = w.getframerate(), w.getnchannels(), w.getnframes(); x = np.frombuffer(w.readframes(n), dtype="<i2").astype(np.float32) / 32768
    return (x.reshape(-1, ch).mean(1) if ch > 1 else x), sr
def words_for(say, s, e):
    ws = say.split(); wt = np.array([len(w.strip('.,?!:')) + 1.6 + (0.8 if re.search(r"[,.?!:]$", w) else 0) for w in ws])
    edges = s + (e - s) * np.concatenate([[0], np.cumsum(wt) / wt.sum()])
    return [{"w": w, "s": round(edges[i], 3), "e": round(edges[i + 1], 3)} for i, w in enumerate(ws)]

timing = {"fps": 30, "scenes": []}
if sys.argv[1] != "--from-recordings":
    from piper import PiperVoice, SynthesisConfig
    MD = sys.argv[1]
    v = PiperVoice.load(f"{MD}/hi_IN-rohan-medium.onnx", config_path=f"{MD}/hi_IN-rohan-medium.onnx.json")
    SR = v.config.sample_rate
    def synth(text):
        b = io.BytesIO()
        with wave.open(b, "wb") as w: v.synthesize_wav(text, w, syn_config=SynthesisConfig(length_scale=0.8, noise_scale=0.667, noise_w_scale=0.8))
        b.seek(0)
        with wave.open(b) as w: x = np.frombuffer(w.readframes(w.getnframes()), dtype="<i2").astype(np.float32) / 32768
        e = np.convolve(np.abs(x), np.ones(400) / 400, "same"); idx = np.where(e > 0.012)[0]
        return x[max(0, idx[0] - 200): idx[-1] + 600]
    full = []
    for sid in C["order"]:
        sc = C["scenes"][sid]; segs = []
        if not sc["vo"]:
            x = np.zeros(int(sc.get("silentDuration", 2.5) * SR), np.float32)
        else:
            parts, t = [np.zeros(int(LEAD * SR), np.float32)], LEAD
            for i, s in enumerate(sc["vo"]):
                a = synth(s["tts"]); d = len(a) / SR
                hold = max(d + (GAP if i < len(sc["vo"]) - 1 else 0), s.get("min", 0))
                segs.append({"s": round(t, 3), "e": round(t + d, 3), "words": words_for(s["say"], t, t + d)})
                parts += [a, np.zeros(int((hold - d) * SR), np.float32)]; t += hold
            parts.append(np.zeros(int(TAIL * SR), np.float32))
            x = np.concatenate(parts); x = x / np.abs(x).max() * 0.89
        write(f"{VO}/{sid}.wav", x, SR); full.append(x)
        timing["scenes"].append({"id": sid, "dur": round(len(x) / SR, 3), "segs": segs})
    write(f"{ROOT}/public/audio/voiceover-full.wav", np.concatenate(full), SR)
else:
    for sid in C["order"]:
        x, sr = read(f"{VO}/{sid}.wav"); dur = len(x) / sr; sc = C["scenes"][sid]; segs = []
        if sc["vo"]:
            e = np.convolve(np.abs(x), np.ones(sr // 50) / (sr // 50), "same"); idx = np.where(e > 0.02 * e.max())[0]
            a, b = idx[0] / sr, idx[-1] / sr
            w = np.array([len(s["say"]) + 6 for s in sc["vo"]], float); ed = a + (b - a) * np.concatenate([[0], np.cumsum(w) / w.sum()])
            for i, s in enumerate(sc["vo"]):
                segs.append({"s": round(ed[i], 3), "e": round(ed[i + 1] - 0.08, 3), "words": words_for(s["say"], ed[i], ed[i + 1] - 0.08)})
        timing["scenes"].append({"id": sid, "dur": round(dur + 0.2, 3), "segs": segs})
timing["overlap"] = 16  # frames each transition overlaps two scenes
timing["total"] = round(sum(s["dur"] for s in timing["scenes"]) - (len(timing["scenes"]) - 1) * 16 / 30, 3)
json.dump(timing, open(f"{ROOT}/src/timing.json", "w"))
for s in timing["scenes"]: print(f'{s["id"]:<13}{s["dur"]:6.2f}s')
print(f'video length {timing["total"]:.2f}s')
