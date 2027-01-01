#!/usr/bin/env python3
"""Light, airy music bed + UI sound effects for the NeuraChat demo film.

Everything is synthesised here (no samples, no licences). Scene times come from
src/timeline.json; the SFX cue times below are the moments the picture reacts
(button presses, messages landing, title changes), in global seconds.

    python3 scripts/make_score.py   ->  public/audio/score.wav
"""
import json
import math
import os
import wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
TL = json.load(open(os.path.join(ROOT, "src", "timeline.json")))
DUR = TL["duration"]
SR = 44100
N = int(SR * DUR)
rng = np.random.default_rng(7)

dry = np.zeros((N, 2))
send = np.zeros((N, 2))


def tax(d):
    return np.arange(int(SR * d)) / SR


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def place(sig, t0, gain=1.0, pan=0.0, verb=0.25):
    i0 = int(t0 * SR)
    if i0 >= N or len(sig) == 0:
        return
    if i0 < 0:
        sig = sig[-i0:]
        i0 = 0
    sig = sig[: N - i0]
    l = math.cos((pan + 1) * math.pi / 4)
    r = math.sin((pan + 1) * math.pi / 4)
    dry[i0 : i0 + len(sig), 0] += sig * gain * l
    dry[i0 : i0 + len(sig), 1] += sig * gain * r
    send[i0 : i0 + len(sig), 0] += sig * gain * verb * l
    send[i0 : i0 + len(sig), 1] += sig * gain * verb * r


def env(n, a, d):
    """Attack (s) then exponential decay with time-constant d (s)."""
    t = np.arange(n) / SR
    e = np.exp(-t / d)
    na = max(1, int(a * SR))
    e[:na] *= np.linspace(0, 1, na)
    return e


# ---------------------------------------------------------------- instruments


def pluck(m, dur=0.9, bright=1.0):
    t = tax(dur)
    f = hz(m)
    s = np.sin(2 * np.pi * f * t) + 0.35 * bright * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.12) + 0.12 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t / 0.06)
    return s * env(len(t), 0.003, 0.28)


def pad(notes, dur):
    t = tax(dur)
    s = np.zeros(len(t))
    for m in notes:
        for det in (-0.07, 0.0, 0.07):
            f = hz(m + det)
            s += np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) + 0.25 * np.sin(2 * np.pi * 2 * f * t)
    a = min(0.9, dur / 3)
    e = np.minimum(1, t / a) * np.minimum(1, (dur - t) / a)
    return s * e / (len(notes) * 3)


def kick():
    t = tax(0.35)
    f = 48 + 70 * np.exp(-t / 0.03)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t / 0.11)


def hat():
    t = tax(0.06)
    s = rng.standard_normal(len(t))
    s = np.diff(s, prepend=0)
    return s * np.exp(-t / 0.014) * 0.5


def bass(m, dur):
    t = tax(dur)
    f = hz(m)
    s = np.sin(2 * np.pi * f * t) + 0.2 * np.sin(2 * np.pi * 2 * f * t)
    e = np.minimum(1, t / 0.01) * np.exp(-t / 0.5)
    return s * e


# ---------------------------------------------------------------- sfx


def whoosh(d=0.55, up=True):
    t = tax(d)
    s = rng.standard_normal(len(t))
    # sweep a one-pole low-pass across the noise
    cut = np.linspace(300, 3500, len(t)) if up else np.linspace(3500, 300, len(t))
    out = np.zeros(len(t))
    y = 0.0
    for i in range(len(t)):
        a = 1 - math.exp(-2 * math.pi * cut[i] / SR)
        y += a * (s[i] - y)
        out[i] = y
    e = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.6
    return out * e * 0.9


def click():
    t = tax(0.05)
    return (np.sin(2 * np.pi * 1900 * t) * 0.6 + rng.standard_normal(len(t)) * 0.25) * np.exp(-t / 0.007)


def tick():
    t = tax(0.03)
    return rng.standard_normal(len(t)) * np.exp(-t / 0.004) * 0.5 + np.sin(2 * np.pi * 3200 * t) * np.exp(-t / 0.003) * 0.3


def pop():
    t = tax(0.14)
    f = 620 + 900 * np.exp(-t / 0.02)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.045)


def thump():
    t = tax(0.5)
    f = 42 + 50 * np.exp(-t / 0.05)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16)


def shimmer(d=1.6):
    t = tax(d)
    s = np.zeros(len(t))
    for i, m in enumerate([84, 88, 91, 95, 96]):
        s += np.sin(2 * np.pi * hz(m) * t) * np.exp(-np.maximum(0, t - i * 0.06) / 0.5) * (t > i * 0.06)
    return s * 0.18


# ---------------------------------------------------------------- music

BPM = 100
BEAT = 60 / BPM
BAR = BEAT * 4
# I – vi – IV – V in C, voiced warm: Cmaj9, Am7, Fmaj7, G6
CHORDS = [
    ([60, 64, 67, 71, 74], 36, [72, 76, 79, 83]),
    ([57, 60, 64, 67, 71], 33, [69, 72, 76, 79]),
    ([53, 57, 60, 64, 67], 29, [69, 72, 77, 81]),
    ([55, 59, 62, 64, 69], 31, [67, 71, 74, 76]),
]

L = TL["lines"]
def S(i):
    return 0.0 if i == 0 else L[i]["start"] - 0.12
def W(i, word, nth=0):
    l = L[i]; txt = l["text"]; p = -1
    for _ in range(nth + 1):
        p = txt.lower().find(word.lower(), p + 1)
    if p < 0:
        return l["start"]
    g = l.get("segs") or []
    if not g:
        return l["start"] + p / len(txt) * (l["end"] - l["start"])
    k = 0
    while k + 1 < len(g) and p >= g[k + 1]["c"]:
        k += 1
    c1 = g[k + 1]["c"] - 1 if k + 1 < len(g) else len(txt)
    return g[k]["s"] + min(1, max(0, (p - g[k]["c"]) / max(1, c1 - g[k]["c"]))) * (g[k]["e"] - g[k]["s"])

beat_on = (W(0, "Neura"), S(9) + 0.2)  # drums + bass between these
end_fade = DUR - 2.0
VOICE = TL.get("voice", False)

t0 = 0.0
bar = 0
while t0 < DUR - 0.5:
    notes, root, arp = CHORDS[bar % 4]
    place(pad(notes, BAR + 0.6), t0, gain=0.16, verb=0.6)
    full = beat_on[0] <= t0 < beat_on[1]
    outro = t0 >= S(9)
    # arpeggio in 8ths, a little humanised
    pattern = [0, 2, 1, 3, 2, 1, 3, 2]
    for k in range(8):
        tt = t0 + k * BEAT / 2 + rng.uniform(-0.004, 0.004)
        if not full and not outro and k % 2:
            continue
        place(pluck(arp[pattern[k]] + (12 if k == 7 and bar % 2 else 0)), tt, gain=0.11 if full else 0.08, pan=(-0.35 if k % 2 else 0.35), verb=0.45)
    if full:
        for b in range(4):
            tb = t0 + b * BEAT
            if b in (0, 2):
                place(kick(), tb, gain=0.42, verb=0.03)
            place(hat(), tb + BEAT / 2, gain=0.16, pan=0.25, verb=0.1)
            if b in (1, 3):
                place(hat(), tb, gain=0.07, pan=-0.2, verb=0.1)
        place(bass(root, BEAT * 1.8), t0, gain=0.22, verb=0.02)
        place(bass(root, BEAT * 1.4), t0 + BEAT * 2.5, gain=0.16, verb=0.02)
    t0 += BAR
    bar += 1

# ---------------------------------------------------------------- cues (global s)

flip8 = S(8) + (S(9) - S(8)) * 0.5
WHOOSH = [S(i) for i in range(1, len(L))] + [flip8]
lk = W(0, "Neura")
CLICK = [W(1, "book"), W(1, "reminder") + 0.9, W(6, "click"), W(10, "aaj")]
POP = [0.35 + i * 0.28 for i in range(8)] + [0.35 + i * 0.28 + 1.9 for i in (4, 6, 7)] + [lk + 0.25 + i * 0.08 for i in range(8)] + \
      [W(1, "book") + 0.35, W(1, "reminder"), W(1, "No-show") - 0.1,
       W(2, "budget"), W(2, "location"), W(2, "kab"), W(2, "Hot") - 0.1, W(2, "visit") - 0.1,
       W(2, "follow-up") - 0.1, W(2, "follow-up") + 0.3, W(2, "follow-up") + 0.7,
       W(3, "Bot") - 0.1, W(3, "size", 1), W(3, "payment"),
       W(4, "Coaching") - 0.1, W(4, "salon") - 0.1, W(4, "gym") - 0.1, W(4, "travel") - 0.1,
       W(4, "Admission"), W(4, "booking"), W(4, "membership"), W(4, "tour"), W(4, "Har") - 0.1,
       S(5) + 0.2, S(5) + 1.1, W(5, "sahi"),
       W(6, "padha") - 0.3, W(6, "padha"), W(6, "kharida") - 0.4, W(6, "kharida"),
       W(7, "Shopify") + 0.25, W(7, "Sheets") + 0.25, W(7, "Zapier") + 0.25, W(7, "connect") + 0.25, W(7, "connect") + 0.55, W(7, "already") + 0.25] + \
      [flip8 + 0.3 + i * 0.16 for i in range(8)] + [W(9, w) - 0.15 for w in ["chatbot", "campaigns", "CRM", "follow-ups"]]
THUMP = [lk, W(1, "Khatam"), W(9, "bina")]
SHIMMER = [lk + 0.1, S(9), W(10, "aaj")]
DING = [W(3, "Customer"), W(1, "reminder"), W(2, "Hot")]
TYPING = [(W(3, "Customer") + 0.3, W(3, "Bot") - 0.15, 20)]
for c in DING:
    place(shimmer(0.9), c, gain=0.45, verb=0.5)

for i, c in enumerate(WHOOSH):
    place(whoosh(0.5, up=i % 2 == 0), c - 0.15, gain=0.13, pan=rng.uniform(-0.3, 0.3), verb=0.35)
for c in CLICK:
    place(click(), c, gain=0.32, verb=0.15)
for c in POP:
    place(pop(), c, gain=0.2, pan=0.25, verb=0.2)
for c in THUMP:
    place(thump(), c, gain=0.55, verb=0.2)
for c in SHIMMER:
    place(shimmer(), c, gain=0.6, verb=0.6)
for a, b, rate in TYPING:
    tt = a
    while tt < b:
        place(tick(), tt, gain=0.16, pan=rng.uniform(-0.2, 0.2), verb=0.05)
        tt += 1 / rate * rng.uniform(0.7, 1.4)

# ---------------------------------------------------------------- reverb + master

def reverb(x):
    out = np.zeros_like(x)
    for d, g in [(0.029, 0.5), (0.037, 0.45), (0.041, 0.42), (0.053, 0.38), (0.067, 0.33), (0.079, 0.3)]:
        n = int(d * SR)
        y = np.zeros_like(x)
        # feedback comb, vectorised in blocks of n samples
        for s in range(0, len(x), n):
            blk = x[s : s + n].copy()
            if s - n >= 0:
                blk += g * 1.6 * y[s - n : s - n + len(blk)]
            y[s : s + len(blk)] = blk
        out += y
    return out / 6


mix = dry + reverb(send) * 0.6
t = np.arange(N) / SR
fade = np.clip((DUR - t) / (DUR - end_fade), 0, 1)
fade_in = np.clip(t / 0.3, 0, 1)
mix *= (fade * fade_in)[:, None]
peak = np.max(np.abs(mix))
mix = np.tanh(mix / peak * 1.1) * (0.55 if VOICE else 0.85)

out = os.path.join(ROOT, "public", "audio", "score.wav")
with wave.open(out, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((mix * 32767).astype(np.int16).tobytes())
print("wrote", out, f"{DUR}s")
