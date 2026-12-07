#!/usr/bin/env python3
"""Synthesises (royalty-free) the background track and the SFX kit.
  public/audio/music.wav   upbeat 120 bpm loop-based track, length = video length (from src/timing.json)
  public/audio/sfx/*.wav   whoosh, whip, pop, click, cut, stamp, riser, swoosh"""
import os, json, wave
import numpy as np
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SR = 44100
rng = np.random.default_rng(7)
def save(path, x, st=False):
    x = np.asarray(x, np.float64); x = x / max(1e-9, np.abs(x).max()) * 0.85
    if not st: x = np.stack([x, x], 1)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes())
def t_(d): return np.arange(int(d * SR)) / SR
def lp(x, a):  # one-pole low-pass with per-sample coefficient array or scalar
    y = np.zeros_like(x); s = 0.0; a = np.broadcast_to(a, x.shape)
    for i in range(len(x)): s += a[i] * (x[i] - s); y[i] = s
    return y
# ---------- SFX ----------
S = f"{ROOT}/public/audio/sfx"; os.makedirs(S, exist_ok=True)
t = t_(0.55); n = rng.standard_normal(len(t)); env = np.sin(np.pi * np.clip(t / 0.55, 0, 1)) ** 2
save(f"{S}/whoosh.wav", lp(n, 0.02 + 0.25 * env) * env)
t = t_(0.28); n = rng.standard_normal(len(t)); env = np.exp(-((t - 0.09) / 0.06) ** 2)
save(f"{S}/whip.wav", (n - lp(n, 0.08)) * env)
t = t_(0.14); save(f"{S}/pop.wav", np.sin(2 * np.pi * (520 + 900 * np.exp(-t * 40)) * t) * np.exp(-t * 32))
t = t_(0.05); save(f"{S}/click.wav", (rng.standard_normal(len(t)) * np.exp(-t * 160) + np.sin(2 * np.pi * 2400 * t) * np.exp(-t * 90)))
t = t_(0.35); save(f"{S}/cut.wav", np.sin(2 * np.pi * 3100 * t) * np.exp(-t * 18) * 0.5 + rng.standard_normal(len(t)) * np.exp(-t * 60) + np.sin(2 * np.pi * 4700 * t) * np.exp(-t * 25) * 0.3)
t = t_(0.5); save(f"{S}/stamp.wav", np.sin(2 * np.pi * (60 + 90 * np.exp(-t * 25)) * t) * np.exp(-t * 7) + rng.standard_normal(len(t)) * np.exp(-t * 30) * 0.5)
t = t_(1.2); n = rng.standard_normal(len(t)); env = (t / 1.2) ** 2
save(f"{S}/riser.wav", (lp(n, 0.01 + 0.3 * env) * 0.6 + np.sin(2 * np.pi * (200 + 600 * (t / 1.2) ** 2) * t) * 0.2) * env)
t = t_(0.4); n = rng.standard_normal(len(t)); env = np.exp(-((t - 0.15) / 0.1) ** 2)
save(f"{S}/swoosh.wav", lp(n, 0.1) * env)
# ---------- music ----------
T = json.load(open(f"{ROOT}/src/timing.json")).get("total", 60) + 0.6
BPM = 120; beat = 60 / BPM; bar = 4 * beat
N = int(T * SR); L = np.zeros(N); R = np.zeros(N)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def add(x, t0, gl, gr=None):
    i = int(t0 * SR); j = min(N, i + len(x))
    if 0 <= i < N: L[i:j] += x[: j - i] * gl; R[i:j] += x[: j - i] * (gl if gr is None else gr)
def kick():
    t = t_(0.4); return np.sin(2 * np.pi * (45 + 110 * np.exp(-t * 35)) * t) * np.exp(-t * 7)
def clap():
    t = t_(0.25); n = rng.standard_normal(len(t)); return (n - lp(n, 0.2)) * (np.exp(-t * 25) + 0.5 * np.exp(-np.maximum(0, t - 0.012) * 30) * (t > 0.012))
def hat(o=False):
    t = t_(0.2 if o else 0.06); n = rng.standard_normal(len(t)); return (n - lp(n, 0.5)) * np.exp(-t * (18 if o else 80))
def saw(f, d):
    t = t_(d); return sum(np.sin(2 * np.pi * f * k * t) / k for k in range(1, 9))
def chord(ms, d):
    t = t_(d); x = sum(saw(hz(m) * (1 + dt), d) for m in ms for dt in (-0.003, 0.003)) / (2 * len(ms))
    return lp(x, 0.08) * np.minimum(1, t / 0.01) * np.exp(-t * 2.2)
def bass(m, d):
    t = t_(d); return lp(saw(hz(m), d), 0.05) * np.minimum(1, t / 0.005) * np.exp(-t * 4)
prog = [(45, [57, 60, 64, 67]), (41, [57, 60, 65, 69]), (48, [55, 60, 64, 67]), (43, [55, 59, 62, 67])]  # Am7 F C G
b = 0; t0 = 0.0
while t0 < T:
    root, ch = prog[b % 4]
    full = b >= 1
    for k in range(4):
        if full: add(kick(), t0 + k * beat, 0.9)
        if full and k in (1, 3): add(clap(), t0 + k * beat, 0.35, 0.3)
        add(hat(), t0 + k * beat + beat / 2, 0.16, 0.22)
        add(hat(), t0 + k * beat, 0.07, 0.05)
    for k in (0, 1.5, 2.5, 3.5):
        add(bass(root, beat * 0.9), t0 + k * beat, 0.55)
    for k in (0.5, 1.5, 2.25, 3, 3.5):
        add(chord(ch, beat * 0.8), t0 + k * beat, 0.32, 0.26)
    b += 1; t0 += bar
fade = np.ones(N); fo = int(1.2 * SR); fade[-fo:] = np.linspace(1, 0, fo)
save(f"{ROOT}/public/audio/music.wav", np.stack([L * fade, R * fade], 1), st=True)
print(f"music {T:.1f}s + sfx kit")
