#!/usr/bin/env python3
"""Narrator voiceover with Kokoro (free, open-source TTS) -> public/audio/voiceover.mp3 + src/vo.json.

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
    ("hook", "क्लिनिक में पेशेंट्स की कमी नहीं है।", "Clinic mein patients ki kami nahi hai."),
    ("hook", "कमी है, सिस्टम की।", "Kami hai… system ki."),
    ("calls", "रिसेप्शन पे फ़ोन बजता रहता है।", "Reception pe phone bajta rehta hai."),
    ("calls", "एक कॉल उठाओ, तो तीन मिस हो जाती हैं।", "Ek call uthao, toh teen miss ho jaati hain."),
    ("night", "रात दस बजे, पेशेंट अपॉइंटमेंट के लिए मैसेज करता है।", "Raat das baje, patient appointment ke liye message karta hai."),
    ("night", "क्लिनिक बंद है।", "Clinic band hai."),
    ("night", "सुबह तक, वो दूसरे डॉक्टर के पास चला जाता है।", "Subah tak, woh doosre doctor ke paas chala jaata hai."),
    ("noshow", "और जो अपॉइंटमेंट बुक होती है, पेशेंट भूल जाता है।", "Aur jo appointment book hoti hai… patient bhool jaata hai."),
    ("noshow", "चेयर ख़ाली, डॉक्टर का टाइम वेस्ट।", "Chair khaali. Doctor ka time waste."),
    ("switch", "अब यही क्लिनिक, न्यूरा चैट के साथ।", "Ab yahi clinic… Neura Chat ke saath."),
    ("booking", "पेशेंट व्हाट्सऐप पे, हाय भेजता है।", "Patient WhatsApp pe “Hi” bhejta hai."),
    ("booking", "ए आई स्लॉट्स दिखाता है, और अपॉइंटमेंट, दो सेकंड में बुक। रात को भी।", "AI slots dikhata hai, aur appointment do second mein book. Raat ko bhi."),
    ("reminder", "एक दिन पहले रिमाइंडर। दो घंटे पहले, एक और।", "Ek din pehle reminder. Do ghante pehle, ek aur."),
    ("reminder", "पेशेंट एक टैप में, कन्फ़र्म या रीशेड्यूल करता है।", "Patient ek tap mein confirm ya reschedule karta hai."),
    ("recall", "और छह महीने बाद? चेक-अप का फ़ॉलो-अप, अपने आप।", "Aur chhe mahine baad? Check-up ka follow-up, apne aap."),
    ("crm", "हर पेशेंट की हिस्ट्री, एक जगह।", "Har patient ki history, ek jagah."),
    ("result", "फ़ोन कम बजता है। चेयर्स भरी रहती हैं।", "Phone kam bajta hai. Chairs bhari rehti hain."),
    ("payoff", "आप इलाज पे ध्यान दो।", "Aap ilaaj pe dhyaan do."),
    ("payoff", "अपॉइंटमेंट्स, न्यूरा चैट संभालेगा।", "Appointments… Neura Chat sambhalega."),
    ("end", "न्यूरा चैट। कमेंट करो, क्लिनिक। लिंक डी एम में मिलेगा।", "Neura Chat. Comment karo “CLINIC”, link DM mein milega."),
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
