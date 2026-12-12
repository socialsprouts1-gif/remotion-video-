#!/usr/bin/env python3
"""Synthesises the whole (royalty-free) soundtrack, synced to the animation timings in src/Main.tsx.
Writes public/audio/track.wav (stereo, length from src/vo.json)."""
import os, wave, json
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SR = 44100
VOJ = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "src", "vo.json")))
T = VOJ["total"]
N = int(T * SR)
rng = np.random.default_rng(11)
L = np.zeros(N); R = np.zeros(N)


def t_(d): return np.arange(int(d * SR)) / SR
def lp(x, a):
    y = np.zeros_like(x); s = 0.0; a = np.broadcast_to(a, x.shape)
    for i in range(len(x)): s += a[i] * (x[i] - s); y[i] = s
    return y
def hp(x, a): return x - lp(x, a)
def add(x, t0, g=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= N: return
    if i < 0: x = x[-i:]; i = 0
    j = min(N, i + len(x))
    L[i:j] += x[: j - i] * g * (1 - max(0, pan)); R[i:j] += x[: j - i] * g * (1 + min(0, pan))
hz = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---------- instruments ----------
def tick():  # woodblock clack
    t = t_(0.12); return (np.sin(2 * np.pi * 1850 * t) * 0.6 + np.sin(2 * np.pi * 920 * t)) * np.exp(-t * 55) + hp(rng.standard_normal(len(t)), 0.4) * np.exp(-t * 300) * 0.4
def whoosh(d=0.6, bright=0.25):
    t = t_(d); n = rng.standard_normal(len(t)); env = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 2
    return lp(n, 0.015 + bright * env) * env
def kick(f=48, d=0.45):
    t = t_(d); return np.sin(2 * np.pi * (f + 120 * np.exp(-t * 32)) * t) * np.exp(-t * 6.5)
def hat(o=False):
    t = t_(0.18 if o else 0.05); return hp(rng.standard_normal(len(t)), 0.55) * np.exp(-t * (20 if o else 90))
def clap():
    t = t_(0.22); n = rng.standard_normal(len(t)); return hp(n, 0.25) * (np.exp(-t * 28) + 0.6 * np.exp(-np.maximum(0, t - 0.014) * 30) * (t > 0.014))
def pop(f=700):
    t = t_(0.14); return np.sin(2 * np.pi * (f + 900 * np.exp(-t * 45)) * t) * np.exp(-t * 30)
def keyclick():
    t = t_(0.03); return hp(rng.standard_normal(len(t)), 0.5) * np.exp(-t * 260) + np.sin(2 * np.pi * 3200 * t) * np.exp(-t * 200) * 0.3
def ding(m=88):
    t = t_(1.0); return sum(np.sin(2 * np.pi * hz(m) * k * t) * a for k, a in ((1, 1), (2.76, 0.3), (5.4, 0.12))) * np.exp(-t * 5)
def pad(ms, d, cut=0.03):
    t = t_(d); x = sum(np.sin(2 * np.pi * hz(m) * (1 + dt) * t) + 0.3 * np.sin(4 * np.pi * hz(m) * (1 + dt) * t) for m in ms for dt in (-0.002, 0.002))
    env = np.minimum(1, t / 0.4) * np.minimum(1, (d - t) / 0.6)
    return lp(x / (2 * len(ms)), cut) * env
def bass(m, d):
    t = t_(d); x = np.sin(2 * np.pi * hz(m) * t) + 0.35 * np.sin(4 * np.pi * hz(m) * t)
    return x * np.minimum(1, t / 0.01) * np.exp(-t * 3)
def snap():
    t = t_(0.5)
    return (np.sin(2 * np.pi * (1400 * np.exp(-t * 18) + 220) * t) * np.exp(-t * 14) * 0.6 + hp(rng.standard_normal(len(t)), 0.3) * np.exp(-t * 70))
def impact():
    t = t_(2.2); n = rng.standard_normal(len(t))
    return kick(38, 2.2) * 1.3 + lp(n, 0.12) * np.exp(-t * 2.5) * 0.5 + np.sin(2 * np.pi * 55 * t) * np.exp(-t * 1.5) * 0.4
def riser(d):
    t = t_(d); n = rng.standard_normal(len(t)); env = (t / d) ** 2.2
    return (lp(n, 0.01 + 0.35 * env) * 0.7 + np.sin(2 * np.pi * (180 + 700 * (t / d) ** 2) * t) * 0.15) * env

import re
_c = open(f"{ROOT}/src/content.ts", encoding="utf-8").read()
S = {k: float(v) for k, v in re.findall(r"(\w+): ([\d.]+),", _c[_c.index("export const S"):_c.index("};", _c.index("export const S"))])}
def mclick():
    t = t_(0.05); return hp(rng.standard_normal(len(t)), 0.6) * np.exp(-t * 400) * 0.8 + np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 300) * 0.5
def click(at): add(mclick(), at, 0.6); add(mclick(), at + 0.07, 0.35)
def typing(a, b, cps):
    tt = a
    while tt < b: add(keyclick(), tt + rng.uniform(-0.01, 0.01), 0.35 * rng.uniform(0.6, 1), pan=rng.uniform(-0.2, 0.2)); tt += 1 / cps

# ---------- intro (dark) ----------
add(pad([57, 64, 69, 71, 76], S["flash"] + 0.3, 0.025), 0, 0.55)
t = t_(S["flash"]); add(np.sin(2 * np.pi * 55 * t) * np.minimum(1, t / 1.0) * 0.6, 0, 0.35)
add(pop(520), 0.2, 0.45); add(kick(60, 0.4), 0.2, 0.4)
add(pop(700), 0.45, 0.45); add(kick(64, 0.4), 0.45, 0.35)
for k in range(8): add(pop(1200 + k * 90) * 0.5, 0.7 + k * 0.075, 0.18, pan=-0.5 + k / 7)
for k in range(3): add(whoosh(0.6, 0.3), 0.85 + k * 0.28, 0.35, pan=(-0.3, 0.3, 0)[k])
add(ding(84), 2.3, 0.18)
add(riser(1.6), S["flash"] - 1.6, 0.6)
add(impact(), S["flash"], 0.75); add(snap(), S["flash"], 0.35)

# ---------- groove (100 bpm) ----------
B = 60 / 100
prog = [(45, [57, 60, 64, 67]), (41, [57, 60, 65, 69]), (48, [55, 60, 64, 67]), (43, [55, 59, 62, 67])]
n = 0; start = S["flash"]
while start + n * B < S["end"] - 0.3:
    tb = start + n * B
    if n % 4 == 0:
        root, ch = prog[(n // 4) % 4]
        add(pad(ch, 4 * B + 0.3, 0.04), tb, 0.4)
        add(bass(root - 12, 4 * B), tb, 0.45)
    if n >= 4: add(kick(), tb, 0.5 if n % 2 == 0 else 0.36)
    if n >= 8 and n % 2 == 1: add(clap(), tb, 0.22)
    if n >= 2: add(hat(), tb + B / 2, 0.13)
    n += 1

# ---------- title ----------
add(pop(640), S["title"] + 0.15, 0.35)
for i in range(4): add(pop(600 + i * 150), S["title"] + 1.4 + i * 0.36, 0.3)

# ---------- steps ----------
CHIP_AT = [[0.25, 0.55, 0.85, 1.7], [0.3, 1.55, 2.85], [1.3, 2.2], [0.95, 1.55, 2.05]]
for i, key in enumerate(["step1", "step2", "step3", "step4"]):
    s = S[key]
    add(whoosh(0.55, 0.3), s - 0.25, 0.5, pan=0.3)
    for c in CHIP_AT[i]: add(pop(820) * 0.7, s + c + 0.02, 0.22)
s = S["step1"]; click(s + 1.7); add(ding(88), s + 1.8, 0.28)
s = S["step2"]
for c in (1.05, 1.55, 2.75, 3.5): click(s + c)
typing(s + 1.9, s + 2.4, 20); add(whoosh(0.3, 0.4), s + 2.85, 0.2); add(ding(86), s + 3.75, 0.25)
s = S["step3"]
for c in (1.3, 2.2): click(s + c)
for k in range(14): add(pop(500 + rng.uniform(0, 900)) * 0.5, s + 2.25 + k * 0.04, 0.16, pan=rng.uniform(-0.6, 0.6))
add(ding(88), s + 2.4, 0.32); add(ding(95), s + 2.55, 0.22)
for k in range(6): add(pop(900 + k * 80) * 0.5, s + 2.8 + k * 0.1, 0.15)
s = S["step4"]
for c in (0.95, 2.05, 4.15): click(s + c)
add(pop(1000) * 0.6, s + 2.1, 0.25); add(pop(760), s + 2.6, 0.25)
typing(s + 2.8, s + 3.9, 45)
add(whoosh(0.4, 0.35), s + 4.15, 0.3)
add(ding(86), s + 4.7, 0.22); add(ding(91), s + 5.15, 0.26)

# ---------- end ----------
add(whoosh(0.6, 0.35), S["end"] - 0.55, 0.55)
add(impact(), S["end"], 0.7)
add(pop(520), S["end"] + 0.15, 0.4); add(pop(700), S["end"] + 0.35, 0.4)
add(kick(58, 0.5), S["end"] + 1.5, 0.5); add(pop(880), S["end"] + 1.5, 0.35)
add(pad([45, 57, 60, 64, 71], T - S["end"], 0.05), S["end"], 0.55)
add(bass(33, 2.5), S["end"], 0.5)

# ---------- voice-over: duck the bed, then lay the VO on top ----------
duck = np.ones(N)
VO = np.zeros(N)
for i, l in enumerate(VOJ["lines"]):
    with wave.open(f"{ROOT}/public/audio/vo/line{i}.wav") as w:
        sr = w.getframerate(); v = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float64) / 32768
    if sr != SR: v = np.interp(np.arange(int(len(v) * SR / sr)) * sr / SR, np.arange(len(v)), v)
    a = int(l["at"] * SR); b = min(N, a + len(v)); VO[a:b] += v[: b - a]
    duck[max(0, a - 4000): b + 8000] = 0.38
duck = np.convolve(duck, np.ones(6000) / 6000, "same")
bed = np.stack([L, R], 1); bed = bed / np.abs(bed).max() * 0.6
x = bed * duck[:, None] + np.stack([VO, VO], 1) * 0.95
fade = np.minimum(1, (T - np.arange(N) / SR) / 0.6)[:, None]
x = x * fade
x = x / np.abs(x).max() * 0.89
os.makedirs(f"{ROOT}/public/audio", exist_ok=True)
with wave.open(f"{ROOT}/public/audio/track.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
print("wrote public/audio/track.wav", T, "s")
