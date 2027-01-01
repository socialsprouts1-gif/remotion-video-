#!/usr/bin/env python3
"""Narrator voiceover (Neural Talks, bulk WhatsApp marketing) with Kokoro (free, open-source TTS) -> public/audio/voiceover.mp3 + src/vo.json.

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
VOICE, SPEED = "hm_omega", 1.08

# (scene, Devanagari for the voice, Roman Hinglish for captions; *word* = accent word in the captions)
LINES = [
    ("hook", "एक मैसेज, और हज़ारों कस्टमर्स तक, एक साथ।", "Ek message, aur *hazaaron* customers tak, ek saath."),
    ("hook", "इसे कहते हैं, बल्क व्हाट्सऐप मार्केटिंग।", "Ise kehte hain *bulk WhatsApp* marketing."),
    ("scene", "दिवाली सेल आ रही है, और ओनर के पास, पाँच हज़ार कस्टमर्स के नंबर हैं।", "Diwali sale aa rahi hai, aur owner ke paas *5,000* customers ke number hain."),
    ("problem", "एक एक को मैसेज भेजेगा? पूरा दिन निकल जाएगा।", "Ek ek ko message bhejega? *Poora din* nikal jayega."),
    ("problem", "और पर्सनल नंबर से स्पैम किया, तो नंबर बैन।", "Aur personal number se spam kiya, toh number *ban*."),
    ("fix", "सही तरीका है, व्हाट्सऐप बिज़नेस ए पी आई, और अप्रूव्ड टेम्पलेट।", "Sahi tarika hai *WhatsApp Business API* aur approved template."),
    ("list", "पहले, सिर्फ़ उन कस्टमर्स की लिस्ट, जिन्होंने ऑप्ट इन किया है।", "Pehle, sirf un customers ki list jinhone *opt-in* kiya hai."),
    ("template", "फिर, हर कस्टमर के नाम के साथ, पर्सनल मैसेज, ऑफ़र और बटन के साथ।", "Phir har customer ke *naam* ke saath personal message, offer aur button ke saath."),
    ("send", "एक क्लिक, और मैसेज, सबको एक साथ।", "Ek *click*, aur message sabko ek saath."),
    ("track", "डिलीवर्ड, रीड, और क्लिक्स, सब लाइव डैशबोर्ड पर।", "Delivered, read aur clicks, sab *live dashboard* pe."),
    ("reply", "और जो रिप्लाई करे, उसे ए आई, तुरंत जवाब दे।", "Aur jo reply kare, use AI *turant* jawab de."),
    ("result", "एक मैसेज, हज़ारों कस्टमर्स, और नंबर भी सेफ़।", "Ek message, hazaaron customers, aur number bhi *safe*."),
    ("cta", "ये सेटअप चाहिए?", "Ye setup *chahiye*?"),
    ("cta", "कमेंट करो, बल्क, मैं पूरा प्रोसेस डी एम कर दूँगा।", "Comment karo *BULK*, main poora process DM kar dunga."),
    ("cta", "और फ़ॉलो करो, न्यूरल टॉक्स को।", "Aur follow karo *Neural Talks* ko."),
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
