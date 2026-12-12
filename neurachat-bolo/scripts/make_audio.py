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

# ---------- hook: tabs piling up ----------
for i in range(10):
    tb = 0.35 + i * 0.27
    add(kick(70 + i * 4, 0.25), tb, 0.35 + i * 0.02); add(pop(500 + i * 70), tb, 0.3, pan=rng.uniform(-0.5, 0.5)); add(tick() * 0.5, tb, 0.25)
add(riser(1.5), S["nahi"] - 1.5, 0.6)
t = t_(S["nahi"]); add(np.sin(2 * np.pi * 49 * t) * np.minimum(1, t / 0.5) * 0.5, 0, 0.3)
# ---------- drop: 120 bpm ----------
B = 0.5
prog = [(45, [57, 60, 64, 67]), (41, [57, 60, 65, 69]), (48, [55, 60, 64, 67]), (43, [55, 59, 62, 67])]
n = 0; start = S["nahi"]
while start + n * B < S["end"] - 0.05:
    tb = start + n * B
    if n % 8 == 0:
        root, ch = prog[(n // 8) % 4]
        add(pad(ch, 8 * B + 0.3, 0.05), tb, 0.35)
    if n % 2 == 0: add(bass(root - 12, 2 * B), tb, 0.5)
    add(kick(), tb, 0.6)
    if n % 2 == 1: add(clap(), tb, 0.3)
    add(hat(), tb + B / 2, 0.16); add(hat(), tb + B / 4, 0.07)
    n += 1
# scene hits
for h in (S["nahi"], S["nahi"] + 0.32, S["nahi"] + 1.25, S["bolo"], S["bolo"] + 0.38, S["d1"], S["d2"], S["d3"], S["no"], S["no"] + 1.75):
    add(impact() * 0.5, h, 0.45); add(snap(), h, 0.25)
add(whoosh(0.4, 0.4), S["nahi"] + 1.0, 0.5)
add(pop(400), S["nahi"] + 1.55, 0.4); add(pop(600), S["nahi"] + 1.65, 0.3)
# demos
prompts = [p for p in re.findall(r"prompt: '([^']+)'", _c)]
for i, key in enumerate(["d1", "d2", "d3"]):
    s = S[key]; L_ = len(prompts[i])
    add(whoosh(0.35, 0.4), s + 0.2, 0.35)
    typing(s + 0.55, s + 0.55 + L_ / 34, 34)
    send = s + 0.55 + L_ / 34 + 0.1
    add(whoosh(0.3, 0.45), send, 0.3); add(pop(900), send, 0.3)
    add(ding(88), send + 0.45, 0.25)
    for k in range(3): add(pop(700 + k * 150) * 0.7, send + 0.5 + k * 0.2, 0.25)
# strikes
for k in range(2): add(whoosh(0.25, 0.5), S["no"] + 0.35 + k * 0.6, 0.5); add(clap(), S["no"] + 0.45 + k * 0.6, 0.3)
# end
add(impact(), S["end"], 0.7)
add(pop(500), S["end"] + 0.05, 0.4); add(pop(700), S["end"] + 0.25, 0.4)
add(kick(58, 0.5), S["end"] + 1.2, 0.5); add(pop(880), S["end"] + 1.2, 0.35)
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
