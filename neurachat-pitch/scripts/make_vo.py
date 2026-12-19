#!/usr/bin/env python3
"""Voiceover + word timing for every scene, then src/timing.json (scene lengths follow the voice).

  python3 scripts/make_vo.py            # engine from src/content.ts (voice.engine)
  python3 scripts/make_vo.py --engine edge        # Microsoft neural Hindi voice (needs speech.platform.bing.com)
  python3 scripts/make_vo.py --engine elevenlabs  # needs ELEVENLABS_API_KEY / network secret for api.elevenlabs.io
  python3 scripts/make_vo.py --engine files       # YOUR recordings: public/audio/vo/<scene>.wav (any rate)
  python3 scripts/make_vo.py --engine estimate    # silent placeholder, for layout work without a voice

Writes public/audio/vo/<scene>.wav (48 kHz mono), public/audio/vo.wav (whole film), src/timing.json.
Run `node scripts/export-content.mjs` first (npm run vo does both)."""
import argparse, asyncio, base64, json, os, re, subprocess, sys, wave
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SR = 48000
FPS = 30
C = json.load(open(os.path.join(ROOT, "build", "content.json")))
VO_DIR = os.path.join(ROOT, "public", "audio", "vo")
os.makedirs(VO_DIR, exist_ok=True)


def norm(w):
    return re.sub(r"[^\w]", "", w.lower())


def to_wav(src, dst):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-ac", "1", "-ar", str(SR), "-c:a", "pcm_s16le", dst], check=True)


def read(path):
    with wave.open(path) as w:
        return np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float32) / 32768


def write(path, x):
    with wave.open(path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())


def voiced_span(x):
    """first/last sample above the noise floor (trims silence the TTS or a recording leaves at the ends)."""
    win = int(SR * 0.02)
    e = np.array([np.sqrt(np.mean(x[i:i + win] ** 2)) for i in range(0, max(1, len(x) - win), win)])
    th = max(0.01, np.percentile(e, 95) * 0.06)
    idx = np.nonzero(e > th)[0]
    if not len(idx):
        return 0.0, len(x) / SR
    return max(0, idx[0] * win / SR - 0.03), min(len(x) / SR, (idx[-1] + 1) * win / SR + 0.06)


def proportional(words, t0, t1):
    """spread words over [t0,t1] by letter count, with a little extra time after punctuation."""
    wts = [max(2, len(norm(w))) + (3 if w[-1] in ",.?!" else 0) for w in words]
    tot = sum(wts); t = t0; out = []
    for w, k in zip(words, wts):
        d = (t1 - t0) * k / tot
        out.append((t, t + d * (0.8 if w[-1] in ",.?!" else 0.95)))
        t += d
    return out


# ---------------------------------------------------------------- engines
async def edge_scene(text, mp3):
    import edge_tts
    com = edge_tts.Communicate(text, C["voice"]["edgeVoice"], rate=C["voice"]["edgeRate"], boundary="WordBoundary", proxy=os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy"))
    bounds = []
    with open(mp3, "wb") as f:
        async for ch in com.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                bounds.append((ch["text"], ch["offset"] / 1e7, (ch["offset"] + ch["duration"]) / 1e7))
    return bounds


def map_bounds(tts_words, bounds):
    """match TTS word-boundary events to the tts tokens (a token may span several events)."""
    out = []; j = 0
    for tok in tts_words:
        target = norm(tok)
        if j >= len(bounds):
            return None
        s = bounds[j][1]; acc = norm(bounds[j][0]); e = bounds[j][2]; j += 1
        while acc != target and len(acc) < len(target) and j < len(bounds):
            acc += norm(bounds[j][0]); e = bounds[j][2]; j += 1
        out.append((s, e))
    return out


def eleven_scene(text, mp3):
    import urllib.request
    key = os.environ.get("ELEVENLABS_API_KEY", "dummy-key-the-proxy-replaces")
    vid = C["voice"]["elevenVoiceId"]
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{vid}/with-timestamps",
        data=json.dumps({"text": text, "model_id": "eleven_multilingual_v2",
                         "voice_settings": {"stability": 0.45, "similarity_boost": 0.8, "style": 0.35}}).encode(),
        headers={"xi-api-key": key, "Content-Type": "application/json"})
    r = json.load(urllib.request.urlopen(req))
    open(mp3, "wb").write(base64.b64decode(r["audio_base64"]))
    al = r["alignment"]
    chars, st, en = al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]
    # word spans from character spans
    out = []; i = 0; s = None
    for k, ch in enumerate(chars + [" "]):
        if ch.isspace():
            if s is not None:
                out.append((st[s], en[k - 1])); s = None
        elif s is None:
            s = k
    return out


# ---------------------------------------------------------------- main
ap = argparse.ArgumentParser()
ap.add_argument("--engine", default=C["voice"]["engine"])
args = ap.parse_args()
eng = args.engine
print("engine:", eng)

scenes, words, chunks = [], [], []
t = 0.0
for sid in C["scenes"]:
    say = C["script"][sid]["say"].split()
    tts = C["script"][sid]["tts"].split()
    wav = os.path.join(VO_DIR, f"{sid}.wav")
    spans = None
    if eng == "estimate":
        dur = sum(max(2, len(norm(w))) for w in say) / 13.5 + 0.12 * sum(w[-1] in ",.?!" for w in say)
        write(wav, np.zeros(int(dur * SR)))
        x = read(wav); a, b = 0.0, dur
    else:
        if eng in ("edge", "elevenlabs"):
            mp3 = os.path.join(ROOT, "build", f"vo_{sid}.mp3")
            if eng == "edge":
                bounds = asyncio.run(edge_scene(" ".join(tts), mp3))
                spans = map_bounds(tts, bounds) if len(tts) == len(say) else None
            else:
                ws = eleven_scene(" ".join(say), mp3)
                spans = ws if len(ws) == len(say) else None
            to_wav(mp3, wav)
        elif not os.path.exists(wav):
            sys.exit(f"missing recording: {wav}")
        else:
            tmp = wav + ".tmp.wav"; to_wav(wav, tmp); os.replace(tmp, wav)
        x = read(wav)
        a, b = voiced_span(x)
        x = x[int(a * SR):int(b * SR)]
        write(wav, x)
        if spans:
            spans = [(max(0.0, s - a), max(0.0, e - a)) for s, e in spans]
        dur = len(x) / SR
    if not spans:
        spans = proportional(say, 0.0, dur)
    pb, pa = C["voice"]["padBefore"][sid], C["voice"]["padAfter"][sid]
    start_f = round(t * FPS)
    vo_start = start_f / FPS + pb
    total = pb + dur + pa
    dur_f = round(total * FPS)
    scenes.append({"id": sid, "from": start_f, "frames": dur_f, "voStart": round(vo_start, 3), "voDur": round(dur, 3)})
    hl = set(C["highlight"])
    for w, (s, e) in zip(say, spans):
        words.append({"w": w, "s": round(vo_start + s, 3), "e": round(vo_start + e, 3), "scene": sid, "hl": norm(w) in hl})
    chunks.append((vo_start, x))
    t = (start_f + dur_f) / FPS

total_f = scenes[-1]["from"] + scenes[-1]["frames"]
full = np.zeros(int(total_f / FPS * SR) + SR)
for s, x in chunks:
    i = int(s * SR); full[i:i + len(x)] += x
write(os.path.join(ROOT, "public", "audio", "vo.wav"), full[: int(total_f / FPS * SR)])
json.dump({"fps": FPS, "frames": total_f, "engine": eng, "scenes": scenes, "words": words},
          open(os.path.join(ROOT, "src", "timing.json"), "w"), indent=1, ensure_ascii=False)
for s in scenes:
    print(f"{s['id']:13s} {s['from'] / FPS:6.2f}s  +{s['frames'] / FPS:5.2f}s  (voice {s['voDur']:.2f}s)")
print(f"total {total_f / FPS:.2f}s")
