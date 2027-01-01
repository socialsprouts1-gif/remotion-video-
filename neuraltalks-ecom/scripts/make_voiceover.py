#!/usr/bin/env python3
"""Narrator voiceover (Neural Talks, e-commerce automation) with Kokoro (free, open-source TTS) -> public/audio/voiceover.mp3 + src/vo.json.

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
    ("hook", "एक ऑनलाइन स्टोर को रोज़, सौ से ज़्यादा, एक जैसे सवाल आते हैं।", "Ek online store ko roz 100 se zyada *same* sawaal aate hain."),
    ("hook", "और ओनर, हर एक का जवाब, ख़ुद देता है।", "Aur owner har ek ka jawab *khud* deta hai."),
    ("scene", "मेरा ऑर्डर कहाँ है?", "\"Mera *order* kahan hai?\""),
    ("scene", "ये साइज़ अवेलेबल है?", "\"Ye *size* available hai?\""),
    ("scene", "सी ओ डी मिलेगा क्या?", "\"*COD* milega kya?\""),
    ("problem", "रिप्लाई लेट हुआ, तो कस्टमर चला गया।", "Reply *late* hua, toh customer chala gaya."),
    ("problem", "कार्ट में प्रोडक्ट छोड़ा, तो सेल गई।", "Cart mein product chhoda, toh *sale* gayi."),
    ("fix", "अब सोचो, एक ए आई असिस्टेंट, जो व्हाट्सऐप पर, चौबीस घंटे काम करे।", "Ab socho, ek *AI assistant* jo WhatsApp pe 24 ghante kaam kare."),
    ("reply", "कस्टमर मैसेज करेगा, तो ए आई, तुरंत रिप्लाई करेगा।", "Customer message karega, toh AI *turant* reply karega."),
    ("order", "ऑर्डर आई डी से, लाइव स्टेटस बता देगा।", "Order ID se *live status* bata dega."),
    ("product", "कैटलॉग से, प्राइस, साइज़, और स्टॉक, शेयर करेगा।", "Catalogue se price, size aur *stock* share karega."),
    ("cart", "कार्ट छोड़ा? तो एक घंटे बाद, रिमाइंडर भेजेगा।", "Cart chhoda? Toh 1 ghante baad *reminder* bhejega."),
    ("inbox", "और हर चैट, एक ही इनबॉक्स में, सेव होगी।", "Aur har chat ek hi *inbox* mein save hogi."),
    ("result", "ओनर का काम कम, और रिप्लाई, सेकंड्स में।", "Owner ka kaam *kam*, aur reply *seconds* mein."),
    ("cta", "ये पूरा सिस्टम बनाना सीखना है?", "Ye pura system *banana* seekhna hai?"),
    ("cta", "कमेंट करो, ऑटोमेशन, मैं वर्कफ़्लो डी एम कर दूँगा।", "Comment karo *AUTOMATION*, main workflow DM kar dunga."),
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
