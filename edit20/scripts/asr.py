#!/usr/bin/env python3
"""Whisper word timings → work/asr.json  [{w, s, e}]"""
import json, os, sys
from faster_whisper import WhisperModel
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
size = sys.argv[1] if len(sys.argv) > 1 else "small"
m = WhisperModel(size, device="cpu", compute_type="int8")
from scipy.io import wavfile
sr, pcm = wavfile.read(os.path.join(ROOT, "work", "asr16.wav"))
audio = pcm.astype("float32") / 32768.0
segs, info = m.transcribe(audio, language="en", word_timestamps=True, beam_size=5,
                          initial_prompt="Neuraxine is an AI automation agency. Internet, smartphone, AI.")
out = []
for s in segs:
    for w in s.words:
        out.append({"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)})
    print(f"[{s.start:6.2f}-{s.end:6.2f}] {s.text}")
json.dump(out, open(os.path.join(ROOT, "work", f"asr_{size}.json"), "w"), ensure_ascii=False, indent=0)
