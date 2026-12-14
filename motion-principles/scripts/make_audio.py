#!/usr/bin/env python3
"""Synthesised (royalty-free) music + SFX timed to src/timeline.json; mixes in the VO and
writes public/audio/track.wav."""
import os, wave, json
import numpy as np

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SR = 44100
TL = json.load(open(f"{ROOT}/src/timeline.json"))
T = TL["total"]; SC = {s["id"]: s for s in TL["scenes"]}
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


def pluck(m):
    t = t_(0.35); return (np.sin(2 * np.pi * hz(m) * t) + 0.3 * np.sin(4 * np.pi * hz(m) * t)) * np.exp(-t * 12)

# ---------- music: clean 104 bpm pulse, minor progression ----------
BPM = 104; beat = 60 / BPM
st = lambda i: SC[i]["start"]
add(pad([57, 64, 69, 72], st("diff") + 0.2, 0.02), 0, 0.45)
for k in range(int(st("diff") / beat)): add(tick(), k * beat, 0.12, pan=0.3 if k % 2 else -0.3)
chords = [[45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59], [40, 47, 52, 56]]
g0 = st("diff"); g1 = st("outro"); k = 0; tt = g0
while tt < g1:
    bar = int((tt - g0) / (4 * beat)) % 4
    if k % 4 in (0, 2): add(kick(48, 0.35), tt, 0.5)
    if k % 4 in (1, 3): add(clap(), tt, 0.22)
    add(hat(), tt + beat / 2, 0.1, pan=0.35); add(hat(), tt + beat * 0.75, 0.05, pan=-0.35)
    if k % 4 == 0:
        add(bass(chords[bar][0] - 12, beat * 1.5), tt, 0.42); add(bass(chords[bar][0] - 12, beat * 1.2), tt + beat * 2.5, 0.3)
        add(pad([m + 12 for m in chords[bar]], beat * 4, 0.025), tt, 0.22)
    for j, m in enumerate((0, 12) if k % 2 == 0 else (7, 3)):
        add(pluck(chords[bar][0] + 24 + m), tt + j * beat / 2, 0.09, pan=-0.25 if j else 0.25)
    k += 1; tt += beat
add(pad([45, 52, 57, 60, 64], T - g1, 0.04), g1, 0.5); add(bass(33, 3), g1, 0.4)

# ---------- cuts: whoosh into the slab wipe, tick on the cut ----------
for s in TL["scenes"][1:]:
    add(whoosh(0.4, 0.45), s["start"] - 0.25, 0.45); add(tick(), s["start"], 0.35)
add(impact(), st("diff") + 0.45, 0.6); add(riser(1.2), st("diff") + 1.2, 0.25)
for i in range(13): add(tick(), st("thirteen") + 0.15 + 1.15 * (i / 13) ** 0.6, 0.25)
add(ding(84), st("thirteen") + 1.3, 0.3)
for i in range(13): add(pop(900 + i * 40), st("thirteen") + 0.5 + i * 0.12, 0.15)
add(impact(), st("outro") + 0.55, 0.45)
for i in range(13): add(pop(700 + i * 50), st("outro") + 0.8 + i * 0.22, 0.22)

# ---------- demo-synced foley ----------
def every(sid, period, phases, fn, g, delay=0.35):
    s = SC[sid]; t0 = s["start"] + delay
    n = 0
    while True:
        for ph in phases:
            tt = t0 + (n + ph) * period
            if tt > s["start"] + s["dur"] - 0.1: return
            add(fn(), tt, g)
        n += 1
every("p2", 2.0, [0.38], lambda: whoosh(0.3, 0.6), 0.35)
every("p4", 1.6, [0.0, 0.5], lambda: kick(90, 0.15), 0.35)
every("p5", 2.4, [0.4], lambda: kick(70, 0.2), 0.3)
every("p7", 2.6, [0.15], lambda: pop(800), 0.3)
every("p11", 1.6, [0.0], lambda: kick(80, 0.25), 0.4)
every("p13", 1.8, [0.0], lambda: pop(1300), 0.25)
# ---------- VO: duck the bed, then lay the VO on top ----------
duck = np.ones(N); VO = np.zeros(N)
for i, s in enumerate(TL["scenes"]):
    with wave.open(f"{ROOT}/public/audio/vo/l{i:02d}.wav") as w:
        sr = w.getframerate(); v = np.frombuffer(w.readframes(w.getnframes()), "<i2").astype(np.float64) / 32768
    if sr != SR: v = np.interp(np.arange(int(len(v) * SR / sr)) * sr / SR, np.arange(len(v)), v)
    a = int(s["line"]["at"] * SR); b = min(N, a + len(v)); VO[a:b] += v[: b - a]
    duck[max(0, a - 4000): b + 8000] = 0.4
duck = np.convolve(duck, np.ones(6000) / 6000, "same")
bed = np.stack([L, R], 1); bed = bed / np.abs(bed).max() * 0.6
x = bed * duck[:, None] + np.stack([VO, VO], 1) * 0.95
x = x * np.minimum(1, (T - np.arange(N) / SR) / 0.6)[:, None]
x = x / np.abs(x).max() * 0.89
with wave.open(f"{ROOT}/public/audio/track.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
print("wrote public/audio/track.wav", T, "s")
