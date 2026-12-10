#!/usr/bin/env python3
"""Synthesises the whole (royalty-free) soundtrack, synced to the animation timings in src/Main.tsx.
Writes public/audio/track.wav (21 s, stereo)."""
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

# ---------- 0–6 s: pendulum tick-tock ----------
for k in range(6):
    add(tick(), k, 0.55, pan=-0.35 if k % 2 == 0 else 0.35)
    add(kick(52, 0.35), k, 0.55)
    add(whoosh(0.55, 0.3), k + 0.5 - 0.275, 0.55, pan=0.3 if k % 2 == 0 else -0.3)  # ball crossing the text
add(pad([45, 52, 57, 64], 6.2, 0.02), 0, 0.5)
add(whoosh(0.9, 0.2), 5.15, 0.6)  # dark wipe
# ---------- 6–9.3 s: dark + spotlight ----------
add(snap(), 6.0, 0.7)
add(kick(40, 1.0), 6.0, 0.6)
t = t_(3.4); drone = (np.sin(2 * np.pi * 55 * t) + 0.5 * np.sin(2 * np.pi * 82.4 * t) + 0.2 * np.sin(2 * np.pi * 110.3 * t)) * np.minimum(1, t / 0.8) * np.minimum(1, (3.4 - t) / 0.2)
add(drone, 6.0, 0.35)
add(pop(260), 7.05, 0.6); add(kick(70, 0.3), 7.05, 0.36)  # light switches on
for k in range(3): add(whoosh(0.8, 0.08), 7.3 + k * 0.85, 0.35, pan=(-0.4, 0.4, -0.4)[k])
add(riser(1.0), 8.25, 0.55)
add(impact(), 9.25, 0.8)
# ---------- 9.25–21 s: groove (90 bpm) ----------
B = 60 / 90
start = 9.25
prog = [(45, [57, 60, 64, 67]), (41, [57, 60, 65, 69]), (48, [55, 60, 64, 67]), (43, [55, 59, 62, 67])]
n = 0
while start + n * B < 17.6:
    tb = start + n * B
    if n % 4 == 0:
        root, ch = prog[(n // 4) % 4]
        add(pad(ch, 4 * B + 0.3, 0.04), tb, 0.45)
        add(bass(root - 12, 4 * B), tb, 0.5)
    if n >= 2: add(kick(), tb, 0.55 if n % 2 == 0 else 0.4)
    if n >= 4 and n % 2 == 1: add(clap(), tb, 0.28)
    if n >= 2: add(hat(), tb + B / 2, 0.16)
    n += 1
# transitions + UI sounds
add(whoosh(0.6, 0.3), 10.85, 0.5)
for s0 in (11.45, 13.95, 15.95): add(pop(640), s0 - 0.05, 0.35); add(pop(900), s0 + 0.3, 0.25)
add(whoosh(0.45, 0.25), 13.4, 0.35); add(whoosh(0.45, 0.25), 15.4, 0.35)
def typing(a, b, cps):
    tt = a
    while tt < b: add(keyclick(), tt + rng.uniform(-0.01, 0.01), 0.35 * rng.uniform(0.6, 1), pan=rng.uniform(-0.2, 0.2)); tt += 1 / cps
typing(12.0, 12.6, 14)
add(ding(88), 12.9, 0.3)
typing(14.4, 15.4, 22)
for k in range(8): add(pop(500 + k * 120) * 0.6, 16.5 + k * 0.09, 0.2)
add(ding(91), 17.35, 0.35)
# ---------- end card ----------
add(whoosh(0.5, 0.35), 17.55, 0.5)
for k in range(6): add(whoosh(0.18, 0.4), 18.0 + k * 0.05, 0.08)
add(kick(60, 0.4), 18.82, 0.6); add(pop(300), 18.82, 0.3)
add(pop(420) * 0.4, 19.05, 0.4)
add(pop(800), 19.02, 0.35)
add(tick() * 0.6, 19.32, 0.3)
add(pad([45, 57, 60, 64, 71], T - 18.6, 0.05), 18.6, 0.55)
add(bass(33, 2.3), 18.82, 0.5)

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
