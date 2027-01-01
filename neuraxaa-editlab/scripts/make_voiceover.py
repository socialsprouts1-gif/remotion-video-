#!/usr/bin/env python3
"""Narrator voiceover (Edit Lab ep. 1) with Kokoro (free, open-source TTS) -> public/audio/voiceover.mp3 + src/vo.json.

Lines are laid end to end with short pauses. Each line's scene, start and length go into src/vo.json;
src/config.ts builds the scene windows from it, so editing a line here and re-running re-times the video.

Run:  ~/.cache/kokoro/venv/bin/python scripts/make_voiceover.py
"""
import json
import os
import subprocess

import numpy as np
import soundfile as sf
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__))
CACHE = os.path.expanduser("~/.cache/kokoro")
SR = 24000
LEAD = 0.35
GAP = 0.1    # pause between lines in the same scene
BREAK = 0.26  # pause at a scene change
TAIL = 1.8
VOICE, SPEED = "am_michael", 1.14

# (scene, text for the voice, text for captions)
LINES = [
    ("hook", "Here's something most editors won't tell you...", "Here's something most editors won't tell you…"),
    ("hook", "Your best edit, might be completely useless.", "Your best edit might be completely useless."),
    ("truth", "Because viewers don't see your transitions, sound design, or crazy animations first.", "Because viewers don't see your transitions, sound design or crazy animations first."),
    ("frame", "They see one frame.", "They see ONE frame."),
    ("frame", "And that frame decides, whether they even give you a chance.", "And that frame decides whether they even give you a chance."),
    ("problem", "Yet creators spend hours editing the entire video,", "Yet creators spend hours editing the entire video…"),
    ("problem", "and barely five minutes, deciding how it should start.", "and barely 5 minutes deciding how it should start."),
    ("solution", "Try this instead.", "Try this instead:"),
    ("solution", "Start with the most interesting visual.", "Start with the most interesting visual."),
    ("solution", "Put your strongest statement on screen.", "Put your strongest statement on screen."),
    ("solution", "And create a question in the viewer's mind, that they want answered.", "And create a question in the viewer's mind that they want answered."),
    ("demo", "Same video.", "Same video."),
    ("demo", "Different first frame.", "Different first frame."),
    ("demo", "Completely different first impression.", "Completely different first impression."),
    ("cta", "This is episode one of The Scroll Stop Edit Lab, by Nuraxa.", "This is Episode 1 of The Scroll-Stop Edit Lab by Neuraxaa."),
    ("cta", "Follow for the next breakdown,", "Follow for the next breakdown,"),
    ("cta", "and comment what you struggle with most, when creating reels.", "and comment what you struggle with most when creating reels."),
]

k = Kokoro(os.path.join(CACHE, "kokoro-v1.0.onnx"), os.path.join(CACHE, "voices-v1.0.bin"))
clips = []
for scene, dev, roman in LINES:
    audio, _ = k.create(dev, voice=VOICE, speed=SPEED, lang="en-us")
    idx = np.where(np.abs(audio) > 0.01)[0]
    if len(idx):
        audio = audio[max(0, idx[0] - 240): idx[-1] + 1200]
    clips.append((scene, roman, audio.astype(np.float32)))

t = LEAD
parts = [np.zeros(int(LEAD * SR), dtype=np.float32)]
lines = []
prev = None
for scene, roman, a in clips:
    if prev is not None:
        gap = BREAK if scene != prev else GAP
        parts.append(np.zeros(int(gap * SR), dtype=np.float32))
        t += gap
    dur = len(a) / SR
    lines.append({"scene": scene, "start": round(t, 3), "dur": round(dur, 3), "text": roman})
    parts.append(a)
    t += dur
    prev = scene
parts.append(np.zeros(int(TAIL * SR), dtype=np.float32))
total = t + TAIL
mix = np.concatenate(parts)
wav = os.path.join(HERE, "..", "public", "audio", "voiceover.wav")
sf.write(wav, mix, SR)
mp3 = wav.replace(".wav", ".mp3")
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-af", "highpass=f=70,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5", "-ar", "44100", "-b:a", "192k", mp3], check=True)
os.remove(wav)
json.dump({"total": round(total, 3), "lines": lines}, open(os.path.join(HERE, "..", "src", "vo.json"), "w"), indent=1, ensure_ascii=False)
print(f"voiceover {total:.1f}s, {len(lines)} lines")
