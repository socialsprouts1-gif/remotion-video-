#!/usr/bin/env python3
"""Narrator voiceover (real estate) with Kokoro (free, open-source TTS) -> public/audio/voiceover.mp3 + src/vo.json.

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
LEAD = 0.45
GAP = 0.16    # pause between lines in the same scene
BREAK = 0.42  # pause at a scene change
TAIL = 1.6
VOICE, SPEED = "hf_beta", 1.04

# (scene, Devanagari for the voice, Roman Hinglish for captions)
LINES = [
    ("hook", "ऐड्स पे पैसा लग रहा है। लीड्स आ रही हैं।", "Ads pe paisa lag raha hai. Leads aa rahi hain."),
    ("hook", "पर डील्स, क्लोज़ नहीं हो रहीं।", "Par deals… close nahi ho rahi."),
    ("flood", "हर दिन पचास नई लीड्स। सेल्स टीम सबको कॉल भी नहीं कर पाती।", "Har din pachaas nayi leads. Sales team sabko call bhi nahi kar paati."),
    ("late", "लीड ने रात ग्यारह बजे प्राइस पूछा।", "Lead ne raat gyaarah baje price poocha."),
    ("late", "रिप्लाई आया, अगले दिन दोपहर को।", "Reply aaya… agle din dopahar ko."),
    ("late", "तब तक, वो तीन और बिल्डर्स से बात कर चुका था।", "Tab tak, woh teen aur builders se baat kar chuka tha."),
    ("visits", "और जो साइट विज़िट बुक होती है, आधे लोग आते ही नहीं।", "Aur jo site visit book hoti hai… aadhe log aate hi nahi."),
    ("switch", "अब यही बिज़नेस, न्यूरा चैट के साथ।", "Ab yahi business… Neura Chat ke saath."),
    ("instant", "लीड आते ही, ए आई तुरंत व्हाट्सऐप पे रिप्लाई करता है। ब्रोशर, प्राइस, फ़्लोर प्लान, सब।", "Lead aate hi, AI turant WhatsApp pe reply karta hai. Brochure, price, floor plan, sab."),
    ("instant", "बजट और बी एच के पूछ के, सीरियस बायर को अलग कर देता है।", "Budget aur BHK poochh ke, serious buyer ko alag kar deta hai."),
    ("visit", "साइट विज़िट बुक, लोकेशन भी शेयर।", "Site visit book, location bhi share."),
    ("visit", "एक दिन पहले रिमाइंडर, एक घंटे पहले, एक और।", "Ek din pehle reminder. Ek ghante pehle, ek aur."),
    ("nurture", "और जो अभी रेडी नहीं है? उसे हर हफ़्ते नया अपडेट, अपने आप।", "Aur jo abhi ready nahi hai? Usse har hafte naya update, apne aap."),
    ("crm", "हर लीड का स्टेज, एक बोर्ड पे।", "Har lead ka stage, ek board pe."),
    ("result", "टीम सिर्फ़ हॉट लीड्स पे काम करती है। साइट विज़िट्स बढ़ती हैं।", "Team sirf hot leads pe kaam karti hai. Site visits badhti hain."),
    ("payoff", "आप डील्स क्लोज़ करो।", "Aap deals close karo."),
    ("payoff", "फ़ॉलो-अप्स, न्यूरा चैट संभालेगा।", "Follow-ups… Neura Chat sambhalega."),
    ("end", "न्यूरा चैट। कमेंट करो, प्रॉपर्टी। लिंक डी एम में मिलेगा।", "Neura Chat. Comment karo “PROPERTY”, link DM mein milega."),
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
