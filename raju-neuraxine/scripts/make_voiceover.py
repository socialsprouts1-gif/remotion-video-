#!/usr/bin/env python3
"""Character voices with Kokoro (free, open-source TTS) → public/audio/voiceover.mp3 + src/vo.json.

Each line is spoken by one character. Lines are laid end to end with short pauses; the start, length,
speaker and a per-frame loudness envelope (for lip sync) of every line go into src/vo.json, which the
scenes read. Editing a line here and re-running re-times the whole video.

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
FPS = 30
LEAD = 0.5
GAP = 0.16    # pause between lines in the same scene
BREAK = 0.32  # pause at a scene change
TAIL = 0.6

# speaker → (kokoro voice, speed, pitch factor). Pitch is shifted by resampling so each character sounds different.
VOICES = {
    "vo": ("hm_omega", 1.1, 1.0),       # narrator
    "raju": ("hm_psi", 1.12, 1.1),      # Raju: quick and bright
    "bot": ("hf_beta", 1.08, 1.0),      # the WhatsApp reply (read aloud)
    "gurmeet": ("hm_omega", 1.0, 0.88), # driver: deep and warm
}

# (scene, speaker, Devanagari for the voice, Roman Hinglish for captions)
LINES = [
    ("station", "vo", "तीन बजे की ट्रेन थी। राजू पंद्रह मिनट पहले ही स्टेशन पहुँच गया।", "Teen baje ki train thi. Raju pandrah minute pehle hi station pahunch gaya."),
    ("announce", "vo", "तभी अनाउंसमेंट हुई, गाड़ी तीस मिनट लेट है।", "Tabhi announcement hui, gaadi tees minute late hai."),
    ("stall", "raju", "तीस मिनट? तब तक नाश्ता कर लेता हूँ।", "Tees minute? Tab tak nashta kar leta hoon."),
    ("clock", "vo", "गरम नाश्ता, हाथ में फोन... घड़ी देखी, तो तीन अट्ठाईस!", "Garam nashta, haath mein phone... ghadi dekhi, toh teen atthaees!"),
    ("missed", "raju", "अरे यार!", "Arre yaar!"),
    ("missed", "vo", "ट्रेन उसके सामने से निकल गई।", "Train uske saamne se nikal gayi."),
    ("calls", "vo", "राजू ने ट्रैवल एजेंसी वालों को कॉल लगाए। एक ने उठाया नहीं, एक बिज़ी, एक स्विच ऑफ।", "Raju ne travel agency walon ko call lagaye. Ek ne uthaya nahi, ek busy, ek switch off."),
    ("calls", "vo", "दस कॉल, कोई जवाब नहीं।", "Das call, koi jawab nahi."),
    ("ping", "vo", "तभी व्हाट्सऐप पर एक मैसेज आया।", "Tabhi WhatsApp par ek message aaya."),
    ("chat", "bot", "नमस्ते! अभी कॉल नहीं उठा पाए। आपको कहाँ जाना है?", "Namaste! Abhi call nahi utha paaye. Aapko kahan jaana hai?"),
    ("chat", "raju", "स्टेशन से गाँव, अभी। अर्जेंट है!", "Station se gaon, abhi. Urgent hai!"),
    ("chat", "bot", "गाड़ी अवेलेबल है। पिकअप लोकेशन भेज दीजिए।", "Gaadi available hai. Pickup location bhej dijiye."),
    ("taxi", "vo", "दस मिनट में गाड़ी आ गई।", "Das minute mein gaadi aa gayi."),
    ("taxi", "raju", "भैया, आपके ऑफिस वाले रिप्लाई बहुत फास्ट करते हैं!", "Bhaiya, aapke office wale reply bahut fast karte hain!"),
    ("twist", "gurmeet", "ऑफिस में तो अभी कोई है ही नहीं, सर!", "Office mein toh abhi koi hai hi nahi, sir!"),
    ("reveal", "vo", "तो फिर जवाब किसने दिया? न्यूरेक्सिन ने।", "Toh phir jawab kisne diya? Neuraxine ne."),
    ("cta", "vo", "आप बिज़ी हों, गाड़ी चला रहे हों, या सो रहे हों, कस्टमर को जवाब तुरंत मिलता है।", "Aap busy hon, gaadi chala rahe hon, ya so rahe hon, customer ko jawab turant milta hai."),
    ("cta", "vo", "ऐसे कस्टमर्स मिस मत करो। आज ही न्यूरेक्सिन से कॉन्टैक्ट करो।", "Aise customers miss mat karo. Aaj hi Neuraxine se contact karo."),
]

k = Kokoro(os.path.join(CACHE, "kokoro-v1.0.onnx"), os.path.join(CACHE, "voices-v1.0.bin"))


def pitch(audio, factor):
    """Shift pitch by `factor` while keeping the length (resample, then time-stretch back with ffmpeg atempo)."""
    if abs(factor - 1) < 1e-3:
        return audio
    tmp = os.path.join(HERE, "_p.wav")
    out = os.path.join(HERE, "_q.wav")
    sf.write(tmp, audio, SR)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-af",
                    f"asetrate={int(SR * factor)},aresample={SR},atempo={1 / factor:.5f}", out], check=True)
    a, _ = sf.read(out, dtype="float32")
    os.remove(tmp)
    os.remove(out)
    return a


clips = []
for scene, who, dev, roman in LINES:
    voice, speed, pf = VOICES[who]
    audio, _ = k.create(dev, voice=voice, speed=speed, lang="hi")
    idx = np.where(np.abs(audio) > 0.01)[0]
    if len(idx):
        audio = audio[max(0, idx[0] - 360): idx[-1] + 1200]
    audio = pitch(audio.astype(np.float32), pf)
    clips.append(audio / max(1e-6, np.abs(audio).max()))

t = LEAD
timeline = []
for i, (scene, who, dev, roman) in enumerate(LINES):
    if i > 0:
        t += GAP if LINES[i - 1][0] == scene else BREAK
    c = clips[i]
    d = len(c) / SR
    # per-frame loudness 0..1 for lip sync
    hop = SR // FPS
    env = [float(np.sqrt(np.mean(c[j: j + hop] ** 2))) if len(c[j: j + hop]) else 0.0 for j in range(0, len(c), hop)]
    m = max(env) or 1
    env = [round(min(1, (e / m) ** 0.7), 2) for e in env]
    timeline.append({"section": scene, "who": who, "start": round(t, 3), "dur": round(d, 3), "text": roman, "env": env})
    t += d
total = t + TAIL

track = np.zeros(int(total * SR) + SR, dtype=np.float32)
for c, item in zip(clips, timeline):
    s = int(item["start"] * SR)
    track[s: s + len(c)] += c * 0.85
wav = os.path.join(HERE, "..", "public", "audio", "voiceover.wav")
sf.write(wav, track, SR)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-af",
                "highpass=f=80,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,loudnorm=I=-16:TP=-1.5",
                "-ar", "44100", "-b:a", "192k", wav.replace(".wav", ".mp3")], check=True)
os.remove(wav)
with open(os.path.join(HERE, "..", "src", "vo.json"), "w") as f:
    json.dump({"total": round(total, 3), "lines": timeline}, f, ensure_ascii=False)
for it in timeline:
    print(f'{it["section"]:7}{it["who"]:5} {it["start"]:6.2f} +{it["dur"]:5.2f}  {it["text"][:60]}')
print(f"total {total:.2f}s → public/audio/voiceover.mp3, src/vo.json")
