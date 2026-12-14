#!/usr/bin/env python3
"""Synthesised (royalty-free) music + SFX for the motion edit, timed to src/timing.json and the
event times used in src/Main.tsx. Mixes the VO in and writes public/audio/track.wav."""
import os, wave, json
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SR = 44100
TM = json.load(open(f"{ROOT}/src/timing.json"))
S = TM["S"]; T = TM["total"]
N = int(T * SR)
rng = np.random.default_rng(7)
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

def mclick():
    t = t_(0.05); return hp(rng.standard_normal(len(t)), 0.6) * np.exp(-t * 400) * 0.8 + np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 300) * 0.5
def click(at): add(mclick(), at, 0.6); add(mclick(), at + 0.07, 0.35)
def typing(a, b, cps):
    tt = a
    while tt < b: add(keyclick(), tt + rng.uniform(-0.01, 0.01), 0.35 * rng.uniform(0.6, 1), pan=rng.uniform(-0.2, 0.2)); tt += 1 / cps

# ---------- music: dark pad intro, 100 bpm groove through the steps ----------
BPM = 100; beat = 60 / BPM
add(pad([50, 57, 62, 65, 69], S["step1"] + 0.3, 0.02), 0, 0.5)
g0 = 1.95; g1 = S["end"] - 0.1
chords = [[50, 57, 62, 65], [46, 53, 58, 62], [43, 50, 55, 58], [45, 52, 57, 61]]
k = 0; tt = g0
while tt < g1:
    bar = int((tt - g0) / (4 * beat)) % 4
    add(kick(50, 0.35), tt, 0.55 if k % 4 in (0, 2) else 0.0)
    if k % 4 in (1, 3): add(clap(), tt, 0.28)
    add(hat(), tt + beat / 2, 0.12, pan=0.3)
    if k % 4 == 0:
        add(bass(chords[bar][0] - 12, beat * 2), tt, 0.45)
        add(pad([m + 12 for m in chords[bar]], beat * 4, 0.03), tt, 0.25)
    k += 1; tt += beat

# ---------- intro ----------
for a in (0.2, 0.85, 1.0, 1.35): add(kick(62, 0.35), a, 0.5); add(pop(600 + a * 200), a, 0.3)
add(whoosh(0.5, 0.35), 1.65, 0.55)
for a in (2.4, 3.0, 3.65): add(pop(820), a, 0.35); add(pop(1200) * 0.5, a + 0.2, 0.2)
typing(4.3, 5.25, 30); click(5.3); add(ding(88), 5.4, 0.25)
# ---------- cards ----------
add(whoosh(0.5, 0.35), S["cards"] - 0.3, 0.5)
for i in range(4): add(whoosh(0.25, 0.5), S["cards"] + 0.05 + i * 0.09, 0.22, pan=-0.4 + i * 0.27)
for a in (0.25, 0.4, 0.55, 0.75): add(kick(64, 0.3), S["cards"] + a, 0.4)
add(riser(0.5), S["cards"] + 1.0, 0.35); add(whoosh(0.4, 0.5), S["cards"] + 1.45, 0.4)
add(snap(), S["cards"] + 1.95, 0.4)
# ---------- steps ----------
for key in ("step1", "step2", "step3", "step4"): add(whoosh(0.45, 0.35), S[key] - 0.2, 0.45); add(pop(500), S[key] + 0.1, 0.25)
s = S["step1"]; typing(s + 0.2, s + 0.8, 40); click(s + 2.55); add(pop(900), s + 2.65, 0.35); add(ding(86), s + 2.75, 0.22)
s = S["step2"]; typing(s + 0.2, s + 0.75, 40); typing(s + 1.2, s + 1.9, 14); click(s + 3.55); add(pop(1000), s + 3.6, 0.3)
click(s + 3.98); add(ding(88), s + 4.1, 0.24)
s = S["step3"]; typing(s + 0.2, s + 0.65, 40)
for i in range(4): click(s + 1.0 + i * 0.33); add(pop(700 + i * 120), s + 1.2 + i * 0.33, 0.25)
click(s + 3.45); add(ding(90), s + 3.55, 0.28)
s = S["step4"]; typing(s + 0.2, s + 0.7, 40); click(s + 1.85); add(pop(800), s + 2.05, 0.3)
add(impact(), s + 2.25, 0.55); add(snap(), s + 2.25, 0.35)
add(whoosh(0.35, 0.4), s + 2.75, 0.3)
typing(s + 3.05, s + 3.9, 40); add(pop(900), s + 3.95, 0.35); add(whoosh(0.3, 0.5), s + 4.15, 0.2)
add(ding(86), s + 4.95, 0.25); add(ding(93), s + 5.1, 0.2)
# ---------- end ----------
e = S["end"]
add(whoosh(0.6, 0.35), e - 0.45, 0.55); add(impact(), e, 0.6); add(riser(0.9), e + 0.05, 0.2)
add(pad([45, 57, 60, 64, 71], T - e, 0.05), e, 0.5); add(bass(33, 3), e, 0.45)
for a in (0.2, 0.95, 1.2, 2.5): add(kick(60, 0.3), e + a, 0.4); add(pop(700), e + a, 0.22)
add(impact(), e + 2.95, 0.5); add(pop(1100), e + 3.25, 0.3)

# ---------- VO: duck the bed, then lay the VO on top ----------
duck = np.ones(N); VO = np.zeros(N)
for l in TM["vo"]:
    with wave.open(f"{ROOT}/public/{l['file']}") as w:
        sr = w.getframerate(); v = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float64) / 32768
    if sr != SR: v = np.interp(np.arange(int(len(v) * SR / sr)) * sr / SR, np.arange(len(v)), v)
    a = int(l["at"] * SR); b = min(N, a + len(v)); VO[a:b] += v[: b - a]
    duck[max(0, a - 4000): b + 8000] = 0.4
duck = np.convolve(duck, np.ones(6000) / 6000, "same")
bed = np.stack([L, R], 1); bed = bed / np.abs(bed).max() * 0.6
x = bed * duck[:, None] + np.stack([VO, VO], 1) * 0.95
x = x * np.minimum(1, (T - np.arange(N) / SR) / 0.6)[:, None]
x = x / np.abs(x).max() * 0.89
with wave.open(f"{ROOT}/public/audio/track.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
print("wrote public/audio/track.wav", T, "s")
