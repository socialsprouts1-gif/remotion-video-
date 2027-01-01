#!/usr/bin/env python3
"""Minimal piano score for the film, synthesised from scratch (no samples, no licensing) → public/audio/music.wav.

A soft felt-piano (additive partials, slight inharmonicity, hammer noise), a quiet pad and a convolution reverb.
It follows the beats in src/config.ts: gentle at night, sparse and low while she waits, a reverse swell into the
rewind, then warmer and moving once Neura Chat answers, resolving on the end card.
Run: python3 scripts/make_music.py
"""
import os
import re
import wave

import numpy as np

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
cfg = open(os.path.join(HERE, "..", "src", "config.ts")).read()
T = dict((k, float(v)) for k, v in re.findall(r"\['(\w+)', ([\d.]+)\]", cfg))
TOTAL = float(re.search(r"TOTAL = ([\d.]+)", cfg).group(1))
n = int(SR * (TOTAL + 0.5))
L = np.zeros(n)
R = np.zeros(n)
rng = np.random.default_rng(11)
BPM = 84
BEAT = 60 / BPM


def hz(m):
    return 440 * 2 ** ((m - 69) / 12)


def piano(m, dur=3.0, vel=0.6):
    f0 = hz(m)
    t = np.arange(int(SR * dur)) / SR
    y = np.zeros_like(t)
    for k in range(1, 9):
        fk = f0 * k * np.sqrt(1 + 0.0004 * k * k)
        if fk > 12000:
            break
        y += (1 / k ** 1.4) * np.sin(2 * np.pi * fk * t + rng.uniform(0, 6)) * np.exp(-t * (0.9 + 0.55 * k) * (0.6 + vel * 0.6))
    y *= np.minimum(1, t / 0.006)
    hammer = rng.normal(0, 1, len(t)) * np.exp(-t * 90) * 0.04
    y = (y + hammer) * vel
    # soft release at the end
    y[-2000:] *= np.linspace(1, 0, 2000)
    return y


def pad(ms, start, dur, g=0.05):
    t = np.arange(int(SR * dur)) / SR
    y = np.zeros_like(t)
    for m in ms:
        for d in (-0.08, 0.08):
            y += np.sin(2 * np.pi * hz(m) * (1 + d / 100) * t) + 0.3 * np.sin(2 * np.pi * hz(m) * 2 * t)
    env = np.minimum(1, t / 1.2) * np.minimum(1, (dur - t) / 1.2)
    add(y * env * g / len(ms), start, pan=0)


def add(sig, at, pan=0.0):
    s = int(at * SR)
    if s >= n or s + len(sig) <= 0:
        return
    if s < 0:
        sig = sig[-s:]
        s = 0
    e = min(n, s + len(sig))
    L[s:e] += sig[: e - s] * (1 - max(0, pan))
    R[s:e] += sig[: e - s] * (1 + min(0, pan))


def kick(at, g):
    t = np.arange(int(SR * 0.4)) / SR
    f = 50 + 60 * np.exp(-t * 35)
    add(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 10) * g, at)


def shaker(at, g):
    t = np.arange(int(SR * 0.08)) / SR
    x = np.diff(np.concatenate([[0], rng.uniform(-1, 1, len(t))]))
    add(x * np.exp(-t * 60) * g, at, pan=0.3)


def arp(chord, start, end, step, vel, octave_up=False):
    x = start
    i = 0
    pattern = [0, 1, 2, 1, 3, 1, 2, 1]
    while x < end - 0.05:
        idx = pattern[i % len(pattern)] % len(chord)
        m = chord[idx] + (12 if octave_up and i % 4 == 3 else 0)
        add(piano(m, 2.4, vel * (0.85 + 0.15 * (i % 4 == 0))), x, pan=(idx - 1.5) * 0.15)
        x += step
        i += 1


# chord voicings (MIDI)
Am = [57, 60, 64, 69]
F = [53, 57, 60, 65]
C_ = [48, 55, 60, 64]
G = [55, 59, 62, 67]
Em = [52, 55, 59, 64]
Dm = [50, 53, 57, 62]

# 1. hook: low pulse with a quickening arpeggio as the bubbles pile up
add(piano(45, 4, 0.5), 0.1)
pad([57, 64, 69], 0.0, T["shop"] + 0.6, 0.035)
x = 0.4
step = BEAT / 2
while x < T["shop"] - 0.1:
    add(piano([69, 72, 76, 72][int(x / step) % 4], 1.6, 0.22), x, pan=0.2)
    x += step
    step = max(BEAT / 4, step * 0.93)

# 2. shop + flood + clock: busy minor eighths with a ticking shaker, getting denser
x = T["shop"]
prog_a = [Am, F, Dm, Em]
k = 0
while x < T["miss"] - 0.1:
    ch = prog_a[k % 4]
    end = min(T["miss"], x + BEAT * 4)
    dense = x >= T["flood"]
    arp(ch, x, end, BEAT / 4 if dense else BEAT / 2, 0.26 if dense else 0.3)
    add(piano(ch[0] - 12, 3, 0.4), x)
    b = x
    while b < end - 0.01:
        for s_ in range(4 if dense else 2):
            shaker(b + s_ * BEAT / (4 if dense else 2), 0.04)
        b += BEAT
    x = end
    k += 1
pad([57, 60, 64], T["shop"], T["miss"] - T["shop"], 0.03)

# 3. miss: sparse, low
x = T["miss"]
for ch in [Am, Em, F, Dm]:
    if x > T["switch"] - 0.5:
        break
    for j, m in enumerate(ch[:3]):
        add(piano(m, 3.5, 0.26), x + j * 0.07)
    add(piano(ch[0] - 12, 4, 0.36), x)
    x += BEAT * 2
pad([45, 52, 57], T["miss"], T["switch"] - T["miss"], 0.04)

# 4. switch: reversed swell into the reveal
sw = np.zeros(int(SR * 2.4))
for m in [60, 64, 67, 72, 76]:
    p = piano(m, 2.4, 0.4)
    sw[: len(p)] += p
sw = sw[::-1] * np.linspace(0.2, 1, len(sw))
add(sw * 0.8, T["switch"] - 2.2)
for j, m in enumerate([48, 55, 64, 67, 72]):
    add(piano(m, 4, 0.34), T["switch"] + 0.2 + j * 0.04)

# 5. sort -> calm: warm major groove with a soft kick
x = T["sort"]
prog_c = [C_, G, Am, F]
k = 0
while x < T["payoff"] - 0.05:
    ch = prog_c[k % 4]
    end = min(T["payoff"], x + BEAT * 4)
    lift = x >= T["crm"]
    arp([m + 12 for m in ch] if lift else ch, x, end, BEAT / 2, 0.3, octave_up=lift)
    add(piano(ch[0] - 12, 3, 0.42), x)
    b = x
    while b < end - 0.01:
        kick(b, 0.32 if lift else 0.24)
        for s_ in range(4):
            shaker(b + s_ * BEAT / 4, 0.05 if lift else 0.035)
        b += BEAT
    x = end
    k += 1
pad([60, 64, 67], T["sort"], T["payoff"] - T["sort"], 0.035)

# 6. payoff: piano alone
for j, m in enumerate([53, 60, 64, 69]):
    add(piano(m, 4, 0.32), T["payoff"] + 0.1 + j * 0.18)

# 7. end: resolve
for j, m in enumerate([48, 55, 62, 64, 67, 72]):
    add(piano(m, 5, 0.34), T["end"] + 0.05 + j * 0.05)
pad([48, 55, 64, 67], T["end"], TOTAL - T["end"] + 0.4, 0.04)

# reverb: convolution with a decaying noise tail
ir_len = int(SR * 2.6)
tt = np.arange(ir_len) / SR
ir_l = rng.normal(0, 1, ir_len) * np.exp(-tt * 2.6)
ir_r = rng.normal(0, 1, ir_len) * np.exp(-tt * 2.6)
ir_l[:300] *= np.linspace(0, 1, 300)
ir_r[:300] *= np.linspace(0, 1, 300)


def conv(x, ir):
    N = 1 << int(np.ceil(np.log2(len(x) + len(ir))))
    y = np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N)[: len(x)]
    return y / np.abs(ir).sum() * 18


wl = L + conv(L, ir_l) * 0.32
wr = R + conv(R, ir_r) * 0.32
fade = np.minimum(1, np.arange(n) / (SR * 0.3)) * np.clip((n - np.arange(n)) / (SR * 1.5), 0, 1)
st = np.stack([wl * fade, wr * fade], axis=1)
st = st / np.abs(st).max() * 0.7
pcm = (st * 32767).astype(np.int16)
path = os.path.join(HERE, "..", "public", "audio", "music.wav")
with wave.open(path, "wb") as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print(f"music {TOTAL:.1f}s → {path}")
