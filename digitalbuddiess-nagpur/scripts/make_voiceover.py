#!/usr/bin/env python3
"""Narrator voiceover (Digital Buddiess, Nagpur) with Kokoro (free, open-source TTS) -> public/audio/voiceover.mp3 + src/vo.json.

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
GAP = 0.1     # pause between lines in the same scene
BREAK = 0.24  # pause at a scene change
TAIL = 1.8
VOICE, SPEED = "hf_beta", 1.1

# (scene, Devanagari for the voice, Roman Hinglish for captions)
LINES = [
    ("hook", "नागपुर के नाइंटी परसेंट ब्रैंड्स, एक ही ग़लती कर रहे हैं,", "Nagpur ke 90% brands ek hi galti kar rahe hain,"),
    ("hook", "और उनको पता भी नहीं चल रहा।", "aur unko pata bhi nahi chal raha."),
    ("poster", "वो सोचते हैं, कि सिर्फ़ पोस्टर डाल देना ही मार्केटिंग है।", "Wo sochte hain ki sirf poster daal dena hi marketing hai."),
    ("reach", "लेकिन पोस्टर से सिर्फ़ रीच आती है, क्लाइंट नहीं।", "Lekin poster se sirf reach aati hai, client nahi."),
    ("trust", "क्लाइंट आता है ट्रस्ट से,", "Client aata hai trust se,"),
    ("trust", "और ट्रस्ट आता है स्टोरी से।", "aur trust aata hai story se."),
    ("brand", "इसीलिए डिजिटल बडीज़ अलग है।", "Isiliye Digital Buddiess alag hai."),
    ("proof", "छह साल से, सौ से ज़्यादा ब्रैंड्स के लिए,", "6 saal se, 100 se zyada brands ke liye,"),
    ("services", "हम सिर्फ़ ऐड्स नहीं चलाते।", "hum sirf ads nahi chalate."),
    ("services", "हम ब्रैंडिंग करते हैं,", "Hum branding karte hain,"),
    ("services", "परफ़ॉर्मेंस मार्केटिंग करते हैं,", "performance marketing karte hain,"),
    ("services", "और ए आई से उसको, टेन एक्स फ़ास्ट करते हैं।", "aur AI se usko 10x fast karte hain."),
    ("problem", "अगर आप नागपुर में हो, और आपका ब्रैंड अभी तक ऑनलाइन ग्रो नहीं कर रहा,", "Agar aap Nagpur mein ho aur aapka brand abhi tak online grow nahi kar raha,"),
    ("problem", "तो प्रॉब्लम आपके प्रोडक्ट में नहीं,", "toh problem aapke product mein nahi,"),
    ("problem", "आपकी प्रेज़ेंटेशन में है।", "aapki presentation mein hai."),
    ("cta", "इसीलिए, फ़ॉलो करो, डिजिटल बडीज़ को।", "Isliye follow karo Digital Buddiess ko."),
]

k = Kokoro(os.path.join(CACHE, "kokoro-v1.0.onnx"), os.path.join(CACHE, "voices-v1.0.bin"))
clips = []
for scene, dev, roman in LINES:
    audio, _ = k.create(dev, voice=VOICE, speed=SPEED, lang="hi")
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
